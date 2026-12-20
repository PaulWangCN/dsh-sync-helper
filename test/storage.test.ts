import { afterEach, describe, expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { FolderStorage } from '../src/server/storage/folder.js'
import { GitStorage, sanitizeUrl } from '../src/server/storage/git.js'
import { StorageError } from '../src/server/storage/types.js'
import type { SnapshotHead, SpaceManifest } from '../src/core/types.js'
import { sha256Hex } from '../src/core/canonical.js'

const dirs: string[] = []
function tmp(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix))
  dirs.push(dir)
  return dir
}
afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true })
})

const manifest: SpaceManifest = { format: 1, kind: 'dsh-sync-space', spaceId: 'space-test', createdAt: '2026-01-01T00:00:00.000Z' }

function head(revision: number, devices: string[], label: string): SnapshotHead {
  const bytes = Buffer.from(`payload-${label}`, 'utf8')
  const hash = sha256Hex(bytes)
  return {
    format: 1,
    kind: 'dsh-sync-head',
    spaceId: 'space-test',
    revision,
    updatedAt: `2026-01-01T00:0${revision}:00.000Z`,
    updatedBy: 'device-a',
    generator: 'dsh-sync-helper/0.1.0',
    items: [
      {
        id: 'setting:agent-default-model',
        category: 'setting',
        name: 'agent-default-model',
        hash,
        blob: { hash, size: bytes.length },
        meta: { devices },
      },
    ],
  }
}

function objectFor(revision: number, label: string) {
  const bytes = Buffer.from(`payload-${label}`, 'utf8')
  return { hash: sha256Hex(bytes), bytes }
}

describe('FolderStorage', () => {
  it('creates a space, commits revisions and enforces optimistic concurrency', async () => {
    const folder = join(tmp('sh-folder-'), 'space')
    const s = new FolderStorage(folder)
    expect(await s.readManifest()).toBeNull()
    expect(await s.readHead()).toBeNull()
    const o1 = objectFor(1, 'one')
    const r1 = await s.commit({ expectedRevision: null, head: head(1, ['d1'], 'one'), objects: [o1], manifest, message: 'init' })
    expect(r1.revision).toBe(1)
    expect((await s.readManifest())?.spaceId).toBe('space-test')
    expect((await s.readHead())?.revision).toBe(1)
    expect((await s.readObject(o1.hash))?.toString()).toBe('payload-one')
    expect(await s.readObject('0'.repeat(64))).toBeNull()
    expect(existsSync(join(folder, 'snapshots', '000001.json'))).toBe(true)

    const o2 = objectFor(2, 'two')
    const r2 = await s.commit({ expectedRevision: 1, head: head(2, ['d1', 'd2'], 'two'), objects: [o2], message: 'second' })
    expect(r2.revision).toBe(2)
    expect(existsSync(join(folder, 'snapshots', '000002.json'))).toBe(true)

    await expect(s.commit({ expectedRevision: 1, head: head(2, ['d1'], 'stale'), objects: [], message: 'stale' })).rejects.toMatchObject({ code: 'STALE_REVISION' })
    await expect(s.commit({ expectedRevision: null, head: head(3, ['d1'], 'again'), objects: [], message: 'x' })).rejects.toMatchObject({ code: 'STALE_REVISION' })
    // committing without a manifest on an empty space is invalid
    const other = new FolderStorage(join(tmp('sh-folder-'), 'other'))
    await expect(other.commit({ expectedRevision: null, head: head(1, ['d1'], 'one'), objects: [], message: 'x' })).rejects.toMatchObject({ code: 'CORRUPT_SPACE' })
  })

  it('recovers from a stale lock and reports corrupt state', async () => {
    const folder = join(tmp('sh-folder-'), 'space')
    mkdirSync(folder, { recursive: true })
    const lock = join(folder, '.dsh-sync.lock')
    writeFileSync(lock, JSON.stringify({ pid: 999999, at: 0 }))
    const s = new FolderStorage(folder)
    const o = objectFor(1, 'one')
    const res = await s.commit({ expectedRevision: null, head: head(1, ['d1'], 'one'), objects: [o], manifest, message: 'init' })
    expect(res.revision).toBe(1)
    expect(existsSync(lock)).toBe(false)

    writeFileSync(join(folder, 'head.json'), '{not json')
    await expect(s.readHead()).rejects.toBeInstanceOf(StorageError)
    await expect(s.readHead()).rejects.toMatchObject({ code: 'CORRUPT_SPACE' })
  })
})

function gitAvailable(): boolean {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

describe.skipIf(!gitAvailable())('GitStorage', () => {
  function seedBare(): string {
    const base = tmp('sh-git-')
    const work = join(base, 'work')
    mkdirSync(work, { recursive: true })
    const git = (args: string[], cwd = work) => execFileSync('git', args, { cwd, stdio: 'ignore', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })
    git(['init', '-q', '-b', 'master'])
    git(['config', 'user.name', 'tester'])
    git(['config', 'user.email', 'tester@example.com'])
    writeFileSync(join(work, 'README.md'), 'seed\n')
    git(['add', '.'])
    git(['commit', '-q', '-m', 'seed'])
    const bare = join(base, 'remote.git')
    git(['clone', '--bare', '-q', work, bare], base)
    return bare
  }

  it('initialises an empty remote, pushes revisions and enforces concurrency across clones', async () => {
    const bare = seedBare()
    const cacheRoot = tmp('sh-cache-')
    const a = new GitStorage({ type: 'git', url: bare }, { cacheRoot })
    expect(await a.readHead()).toBeNull()
    const o1 = objectFor(1, 'one')
    const r1 = await a.commit({ expectedRevision: null, head: head(1, ['d1'], 'one'), objects: [o1], manifest, message: 'init' })
    expect(r1.revision).toBe(1)
    const label = a.label
    expect(label).toContain('git:')

    const b = new GitStorage({ type: 'git', url: bare, branch: 'master' }, { cacheRoot })
    expect((await b.readHead())?.revision).toBe(1)
    expect((await b.readObject(o1.hash))?.toString()).toBe('payload-one')
    const o2 = objectFor(2, 'two')
    const r2 = await b.commit({ expectedRevision: 1, head: head(2, ['d1', 'd2'], 'two'), objects: [o2], message: 'second' })
    expect(r2.revision).toBe(2)

    await expect(a.commit({ expectedRevision: 1, head: head(2, ['d1'], 'stale'), objects: [], message: 'stale' })).rejects.toMatchObject({ code: 'STALE_REVISION' })
    expect((await a.readHead())?.revision).toBe(2)
    expect((await a.readObject(o2.hash))?.toString()).toBe('payload-two')

    const log = execFileSync('git', ['log', '--oneline', 'master'], { cwd: bare, encoding: 'utf8' })
    expect(log).toContain('init')
    expect(log).toContain('second')
    expect(log.trim().split('\n')).toHaveLength(3)
    // the remote contains only sync artifacts
    const files = execFileSync('git', ['ls-tree', '-r', '--name-only', 'master'], { cwd: bare, encoding: 'utf8' }).split('\n').filter(Boolean)
    expect(files).toContain('dsh-sync.json')
    expect(files).toContain('head.json')
    expect(files.some((f) => f.startsWith('objects/') && f.endsWith(o2.hash))).toBe(true)
    expect(files.some((f) => f.includes('work'))).toBe(false)
  })

  it('supports a path prefix inside the sync repository and masks credentials in labels', async () => {
    const bare = seedBare()
    const cacheRoot = tmp('sh-cache-')
    const s = new GitStorage({ type: 'git', url: 'https://user:secret@example.com/x.git', path: 'team/space', branch: 'dev' }, { cacheRoot })
    expect(s.label).not.toContain('secret')
    expect(s.label).toBe('git:https://example.com/x.git#dev/team/space')
    const prefixed = new GitStorage({ type: 'git', url: bare, path: 'team/space', branch: 'master' }, { cacheRoot })
    const o = objectFor(1, 'one')
    await prefixed.commit({ expectedRevision: null, head: head(1, ['d1'], 'one'), objects: [o], manifest, message: 'init' })
    const files = execFileSync('git', ['ls-tree', '-r', '--name-only', 'master'], { cwd: bare, encoding: 'utf8' }).split('\n').filter(Boolean)
    expect(files).toContain('team/space/head.json')
    expect(files).toContain('README.md')
    expect((await prefixed.readHead())?.revision).toBe(1)
  })

  it('maps missing repository failures to a storage error', async () => {
    const cacheRoot = tmp('sh-cache-')
    const s = new GitStorage({ type: 'git', url: join(tmp('sh-git-'), 'does-not-exist.git') }, { cacheRoot, timeoutMs: 30000 })
    await expect(s.readHead()).rejects.toMatchObject({ code: 'NETWORK' })
  })

  it('sanitizes urls', () => {
    expect(sanitizeUrl('https://token@github.com/a/b.git')).toBe('https://github.com/a/b.git')
    expect(sanitizeUrl('git@github.com:a/b.git')).toBe('git@github.com:a/b.git')
    const raw = readFileSync(join(process.cwd(), 'src/server/storage/git.ts'), 'utf8')
    expect(raw).toContain('GIT_TERMINAL_PROMPT')
  })
})
