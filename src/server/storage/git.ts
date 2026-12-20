import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import type { Destination, SnapshotHead, SpaceManifest } from '../../core/types.js'
import { shortHash } from '../../core/canonical.js'
import {
  StorageError,
  validateHead,
  validateManifest,
  type CommitInput,
  type CommitResult,
  type StorageAdapter,
} from './types.js'

export interface GitStorageOptions {
  /** Directory that holds per-destination clones (inside the plugin data dir). */
  cacheRoot: string
  gitBin?: string
  timeoutMs?: number
  now?: () => Date
}

interface GitResult {
  code: number
  stdout: string
  stderr: string
}

const SNAPSHOT_KEEP = 30

/**
 * Git-backed sync space: any private Git repository (GitHub, Gitee, GitLab,
 * self-hosted). Authentication is delegated to the user's normal git setup
 * (credential manager, SSH agent, `gh auth` helper ...); the plugin never
 * stores Git tokens itself.
 */
export class GitStorage implements StorageAdapter {
  readonly kind = 'git' as const
  readonly label: string
  readonly cacheDir: string
  private readonly url: string
  private readonly pathPrefix: string
  private readonly gitBin: string
  private readonly timeoutMs: number
  private readonly now: () => Date
  private branch: string | undefined
  private cloned = false
  private queue: Promise<unknown> = Promise.resolve()

  constructor(
    destination: Extract<Destination, { type: 'git' }>,
    options: GitStorageOptions,
  ) {
    this.url = destination.url
    this.pathPrefix = normalizePrefix(destination.path)
    this.branch = destination.branch?.trim() || undefined
    this.gitBin = options.gitBin ?? process.env.DSH_SYNC_GIT_BIN ?? 'git'
    this.timeoutMs = options.timeoutMs ?? 180_000
    this.now = options.now ?? (() => new Date())
    this.cacheDir = join(options.cacheRoot, shortHash(`${sanitizeUrl(this.url)}#${this.pathPrefix}`, 20))
    this.label = `git:${sanitizeUrl(this.url)}${this.branch ? `#${this.branch}` : ''}${this.pathPrefix ? `${this.branch ? '/' : '#'}${this.pathPrefix}` : ''}`
  }

  private enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.queue.then(fn, fn)
    this.queue = run.then(
      () => undefined,
      () => undefined,
    )
    return run
  }

  refresh(): Promise<void> {
    return this.enqueue(async () => {
      await this.prepare()
    })
  }

  readManifest(): Promise<SpaceManifest | null> {
    return this.enqueue(async () => {
      await this.prepare()
      return this.readManifestSync()
    })
  }

  readHead(): Promise<SnapshotHead | null> {
    return this.enqueue(async () => {
      await this.prepare()
      return this.readHeadSync()
    })
  }

  readObject(hash: string): Promise<Buffer | null> {
    return this.enqueue(async () => {
      if (!/^[a-f0-9]{64}$/.test(hash)) throw new StorageError('CORRUPT_SPACE', 'invalid object hash')
      await this.prepare()
      const file = join(this.workRoot(), 'objects', hash.slice(0, 2), hash)
      if (!existsSync(file)) return null
      return readFileSync(file)
    })
  }

  commit(input: CommitInput): Promise<CommitResult> {
    return this.enqueue(async () => {
      await this.prepare()
      const { head } = input
      const manifest = this.readManifestSync()
      const current = this.readHeadSync()

      if (current === null) {
        if (input.expectedRevision !== null) throw new StorageError('STALE_REVISION', 'sync space was removed or reset since the last sync')
        if (!input.manifest) throw new StorageError('CORRUPT_SPACE', 'manifest required to initialise a sync space')
        if (head.revision !== 1) throw new StorageError('CORRUPT_SPACE', 'first commit must have revision 1')
      } else {
        if (manifest === null) throw new StorageError('CORRUPT_SPACE', 'sync space has a head but no manifest')
        if (head.spaceId !== manifest.spaceId) throw new StorageError('CORRUPT_SPACE', 'head spaceId does not match manifest')
        if (input.expectedRevision === null) throw new StorageError('STALE_REVISION', 'sync space was initialised by another computer')
        if (current.revision !== input.expectedRevision) {
          throw new StorageError('STALE_REVISION', `remote revision is ${current.revision}, expected ${input.expectedRevision}`)
        }
        if (head.revision !== current.revision + 1) throw new StorageError('CORRUPT_SPACE', 'new revision must increment by one')
      }

      const root = this.workRoot()
      for (const object of input.objects) {
        if (createHash('sha256').update(object.bytes).digest('hex') !== object.hash) {
          throw new StorageError('IO', `object ${object.hash.slice(0, 12)} does not match its hash`)
        }
        const target = join(root, 'objects', object.hash.slice(0, 2), object.hash)
        if (existsSync(target)) continue
        mkdirSync(dirname(target), { recursive: true })
        writeFileSync(target, object.bytes)
      }
      if (current && current.revision !== head.revision) this.writeSnapshot(current)
      this.writeSnapshot(head)
      this.writeJson(join(root, 'dsh-sync.json'), input.manifest ?? manifest)
      this.writeJson(join(root, 'head.json'), head)
      this.pruneSnapshots(head.revision)

      const rel = this.pathPrefix || '.'
      await this.git(['add', '-A', '--', rel], { cwd: this.cacheDir })
      const status = await this.git(['status', '--porcelain', '--', rel], { cwd: this.cacheDir })
      if (status.stdout.trim() === '') {
        if (current) return { revision: current.revision, head: current }
        throw new StorageError('IO', 'nothing to commit for the initial sync space')
      }
      const identity = await this.identityArgs()
      await this.git([...identity, 'commit', '--quiet', '-m', input.message], { cwd: this.cacheDir })
      const branch = await this.resolveBranch()
      try {
        await this.git(['push', '--quiet', 'origin', `HEAD:refs/heads/${branch}`], { cwd: this.cacheDir })
      } catch (error) {
        const message = (error as Error).message ?? ''
        if (/rejected|non-fast-forward|fetch first|failed to push some refs/i.test(message)) {
          throw new StorageError('STALE_REVISION', 'the remote branch changed while syncing; please sync again')
        }
        throw error
      }
      return { revision: head.revision, head }
    })
  }

  /* ---------------------------------------------------------------- */

  private workRoot(): string {
    return this.pathPrefix ? join(this.cacheDir, ...this.pathPrefix.split('/')) : this.cacheDir
  }

  private readManifestSync(): SpaceManifest | null {
    const file = join(this.workRoot(), 'dsh-sync.json')
    if (!existsSync(file)) return null
    return validateManifest(parseJson(readFileSync(file, 'utf8'), 'manifest'))
  }

  private readHeadSync(): SnapshotHead | null {
    const file = join(this.workRoot(), 'head.json')
    if (!existsSync(file)) return null
    return validateHead(parseJson(readFileSync(file, 'utf8'), 'head'))
  }

  private writeJson(file: string, value: unknown): void {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
  }

  private writeSnapshot(head: SnapshotHead): void {
    try {
      const dir = join(this.workRoot(), 'snapshots')
      mkdirSync(dir, { recursive: true })
      this.writeJson(join(dir, `${String(head.revision).padStart(6, '0')}.json`), head)
    } catch {
      /* history is best effort */
    }
  }

  private pruneSnapshots(currentRevision: number): void {
    try {
      const dir = join(this.workRoot(), 'snapshots')
      for (const name of readdirSync(dir)) {
        const match = /^(\d{6})\.json$/.exec(name)
        if (!match) continue
        if (Number(match[1]) <= currentRevision - SNAPSHOT_KEEP) rmSync(join(dir, name), { force: true })
      }
    } catch {
      /* ignore */
    }
  }

  /** Clones/fetches and leaves the working tree exactly at origin/<branch>. */
  private async prepare(): Promise<void> {
    mkdirSync(dirname(this.cacheDir), { recursive: true })
    if (!existsSync(join(this.cacheDir, '.git'))) {
      rmSync(this.cacheDir, { recursive: true, force: true })
      await this.git(['clone', '--no-checkout', '--quiet', '--', this.url, this.cacheDir], { cwd: dirname(this.cacheDir) })
      this.cloned = true
    }
    // A previous run may have left a lock behind; git only holds locks briefly.
    await this.git(['fetch', '--prune', '--quiet', '--', 'origin'], { cwd: this.cacheDir })
    const branch = await this.resolveBranch()
    const remoteRef = `refs/remotes/origin/${branch}`
    const hasRemote = await this.hasRef(remoteRef)
    if (hasRemote) {
      await this.git(['checkout', '-B', branch, '--quiet'], { cwd: this.cacheDir })
      await this.git(['reset', '--hard', '--quiet', remoteRef], { cwd: this.cacheDir })
      await this.git(['clean', '-fd', '--quiet'], { cwd: this.cacheDir })
    } else {
      const hasLocal = await this.hasRef(`refs/heads/${branch}`)
      const headOk = await this.hasCommit()
      if (!headOk || hasLocal) {
        // Remote branch does not exist: start from an empty orphan tree.
        const tmp = `sh-orphan-${Date.now()}`
        await this.git(['checkout', '--quiet', '--orphan', tmp], { cwd: this.cacheDir })
        try {
          await this.git(['rm', '-rf', '--cached', '--quiet', '--ignore-unmatch', '.'], { cwd: this.cacheDir })
        } catch {
          /* empty index */
        }
        await this.git(['clean', '-fd', '--quiet'], { cwd: this.cacheDir })
        await this.git(['branch', '-M', '--quiet', tmp, branch], { cwd: this.cacheDir })
        await this.git(['checkout', '-B', branch, '--quiet'], { cwd: this.cacheDir })
      }
      // Already on an unborn branch with an empty index: nothing to do.
    }
  }

  private async hasRef(ref: string): Promise<boolean> {
    const result = await this.git(['show-ref', '--verify', '--quiet', ref], { cwd: this.cacheDir, allowFail: true })
    return result.code === 0
  }

  private async hasCommit(): Promise<boolean> {
    const result = await this.git(['rev-parse', '--verify', '--quiet', 'HEAD'], { cwd: this.cacheDir, allowFail: true })
    return result.code === 0
  }

  private async resolveBranch(): Promise<string> {
    if (this.branch) return this.branch
    // 1. origin/HEAD -> refs/remotes/origin/<branch> (set by clone or remote set-head).
    const sym = await this.git(['symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD'], { cwd: this.cacheDir, allowFail: true })
    if (sym.code === 0 && sym.stdout.trim()) {
      this.branch = sym.stdout.trim().replace(/^origin\//, '')
      return this.branch
    }
    // 2. ls-remote --symref origin HEAD (works for empty repositories on GitHub).
    const ls = await this.git(['ls-remote', '--symref', 'origin', 'HEAD'], { cwd: this.cacheDir, allowFail: true })
    const match = /^ref:\s+refs\/heads\/(\S+)\s+HEAD/m.exec(ls.stdout)
    if (ls.code === 0 && match) {
      this.branch = match[1]
      return this.branch
    }
    // 3. Fall back to the single existing branch or "main".
    const branches = await this.git(['for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin'], { cwd: this.cacheDir, allowFail: true })
    const names = branches.stdout
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && line !== 'origin' && line !== 'origin/HEAD')
      .map((line) => line.replace(/^origin\//, ''))
    this.branch = names.length === 1 ? names[0] : 'main'
    return this.branch
  }

  private async identityArgs(): Promise<string[]> {
    const args: string[] = []
    const name = await this.git(['config', '--get', 'user.name'], { cwd: this.cacheDir, allowFail: true })
    const email = await this.git(['config', '--get', 'user.email'], { cwd: this.cacheDir, allowFail: true })
    if (!name.stdout.trim()) args.push('-c', 'user.name=DSH Sync Helper')
    if (!email.stdout.trim()) args.push('-c', 'user.email=dsh-sync-helper@users.noreply.github.com')
    return args
  }

  private git(args: string[], options: { cwd: string; allowFail?: boolean }): Promise<GitResult> {
    return new Promise((resolvePromise, reject) => {
      let child
      try {
        child = spawn(this.gitBin, args, {
          cwd: options.cwd,
          env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0', LC_ALL: 'C', LANG: 'C' },
          stdio: ['ignore', 'pipe', 'pipe'],
          windowsHide: true,
        })
      } catch (error) {
        reject(mapGitSpawnError(error, args))
        return
      }
      let stdout = ''
      let stderr = ''
      let settled = false
      const timer = setTimeout(() => {
        if (settled) return
        settled = true
        try {
          child?.kill()
        } catch {
          /* ignore */
        }
        reject(new StorageError('NETWORK', `git ${args[0]} timed out after ${Math.round(this.timeoutMs / 1000)}s`))
      }, this.timeoutMs)
      child.stdout?.on('data', (chunk: Buffer) => {
        stdout += chunk.toString('utf8')
      })
      child.stderr?.on('data', (chunk: Buffer) => {
        stderr += chunk.toString('utf8')
      })
      child.on('error', (error) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(mapGitSpawnError(error, args))
      })
      child.on('close', (code) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        const result: GitResult = { code: code ?? 1, stdout, stderr }
        if (result.code === 0 || options.allowFail) resolvePromise(result)
        else reject(mapGitFailure(args, sanitizeOutput(`${stderr}\n${stdout}`, this.url)))
      })
    })
  }
}

function parseJson(text: string, what: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    throw new StorageError('CORRUPT_SPACE', `sync ${what} is not valid JSON`)
  }
}

function normalizePrefix(input: string | undefined): string {
  if (!input) return ''
  const parts = input.replace(/\\/g, '/').split('/').filter((part) => part && part !== '.')
  if (parts.some((part) => part === '..')) throw new StorageError('INVALID_DEST', 'destination path must stay inside the repository')
  return parts.join('/')
}

/** Removes embedded credentials from URLs before they reach labels, logs or state. */
export function sanitizeUrl(url: string): string {
  try {
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(url)) {
      const parsed = new URL(url)
      if (parsed.username || parsed.password) {
        parsed.username = ''
        parsed.password = ''
        return parsed.toString().replace(/\/$/, '')
      }
    }
  } catch {
    /* not a hierarchical URL; return as-is */
  }
  return url
}

function sanitizeOutput(text: string, url: string): string {
  let out = text
  const cleaned = sanitizeUrl(url)
  if (cleaned !== url) out = out.split(url).join(cleaned)
  // Generic credential stripping: https://user:token@host -> https://host
  out = out.replace(/([a-zA-Z][a-zA-Z0-9+.-]*:\/\/)[^/\s@]+@/g, '$1')
  return out.trim().slice(0, 2000)
}

function mapGitSpawnError(error: unknown, args: string[]): StorageError {
  const code = (error as NodeJS.ErrnoException).code
  if (code === 'ENOENT') return new StorageError('GIT_MISSING', 'git executable was not found; please install Git and make sure it is on PATH')
  return new StorageError('IO', `cannot run git ${args[0]}: ${(error as Error).message}`)
}

function mapGitFailure(args: string[], output: string): StorageError {
  if (/could not read Username|Authentication failed|Repository not found|Permission denied \(publickey\)|HTTP Basic: Access denied|returned error: 40[13]|Invalid username or (token|password)|Support for password authentication was removed/i.test(output)) {
    return new StorageError('AUTH', `git authentication failed: ${output}`)
  }
  if (/Could not resolve host|Unable to access|Connection (was )?reset|timed out|RPC failed|Failed to connect|Could not read from remote repository|TLS|SSL|network/i.test(output)) {
    return new StorageError('NETWORK', `git network error: ${output}`)
  }
  if (/rejected|non-fast-forward|fetch first/i.test(output)) {
    return new StorageError('STALE_REVISION', `git push was rejected: ${output}`)
  }
  return new StorageError('IO', `git ${args[0]} failed: ${output}`)
}
