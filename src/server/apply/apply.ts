import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { shortHash } from '../../core/canonical.js'
import { extractTarToDir, unpackTarGz, type ParsedTarEntry } from '../../core/tar.js'
import type { ItemMeta, SnapshotItem } from '../../core/types.js'
import { fromPortablePath, toPortablePath, type PathContext } from '../paths.js'
import { SKILL_HUB_FILE, SKILL_TAR_BASE, localSkillPath, skillDescriptionFromText, sourceIdentity } from '../scan/skills.js'
import type { PluginDescriptor } from '../scan/plugins.js'
import { isRecord, makeJsonItem, readJsonFile, readTextIfExists } from '../scan/util.js'
import { decryptVaultFiles, vaultPlaintext, writeVaultCache, type VaultEnvelope } from '../vault.js'
import { sha256Hex } from '../../core/canonical.js'
import { tail, type DshCli } from './cli.js'
import type { RowEditor } from './patch.js'

export interface ManualStep {
  id: string
  name: string
  reason: string
  hint?: string
}

export type ApplyOutcome = { status: 'applied' } | { status: 'manual'; reason: string; hint?: string } | { status: 'error'; message: string }

export interface ApplyOptions {
  pathCtx: PathContext
  /** Plugin data directory (stateDir); managed extracted plugins live below it. */
  dataDir: string
  profiles: string[]
  activeProfile: string
  workspaceRoots: string[]
  rowEditor: RowEditor
  cli: DshCli | null
  passphrase?: string | null
  now?: () => Date
}

const TAR_LIMITS = { maxEntries: 60_000, maxTotalSize: 1024 * 1024 * 1024 }

function makeStaging(parent: string): string {
  mkdirSync(parent, { recursive: true })
  const staging = join(parent, `.dsh-sync-tmp-${process.pid}-${randomBytes(4).toString('hex')}`)
  mkdirSync(staging, { recursive: true })
  return staging
}

/** Extracts `bytes` under a staging folder on the same volume, then swaps it into `targetDir`. */
function replaceDirectory(bytes: Buffer, targetDir: string, baseName: string): void {
  let entries: ParsedTarEntry[]
  try {
    entries = unpackTarGz(bytes, TAR_LIMITS)
  } catch (error) {
    throw new Error(`archive is invalid: ${(error as Error).message}`)
  }
  if (entries.length === 0) throw new Error('archive is empty')
  if (!entries.some((e) => e.path === `${baseName}/` || e.path === baseName || e.path.startsWith(`${baseName}/`))) {
    throw new Error(`archive does not contain the expected folder "${baseName}"`)
  }
  const parent = dirname(targetDir)
  mkdirSync(parent, { recursive: true })
  const staging = makeStaging(parent)
  const backup = join(parent, `.dsh-sync-old-${process.pid}-${randomBytes(4).toString('hex')}`)
  let movedOld = false
  try {
    extractTarToDir(entries, staging)
    const staged = join(staging, baseName)
    if (!existsSync(staged)) throw new Error(`archive is missing "${baseName}"`)
    if (existsSync(targetDir)) {
      renameSync(targetDir, backup)
      movedOld = true
    }
    renameSync(staged, targetDir)
    if (movedOld) rmSync(backup, { recursive: true, force: true })
  } catch (error) {
    if (movedOld && !existsSync(targetDir) && existsSync(backup)) {
      try {
        renameSync(backup, targetDir)
      } catch {
        /* best effort rollback */
      }
    }
    throw error
  } finally {
    rmSync(staging, { recursive: true, force: true })
  }
}

function portableRootKey(portableRoot: string): string {
  return shortHash(portableRoot, 8)
}

export function resolveWorkspaceSkillRoot(opts: Pick<ApplyOptions, 'pathCtx' | 'workspaceRoots'>, meta: ItemMeta): string | null {
  const portable = typeof meta.workspaceRoot === 'string' ? meta.workspaceRoot : null
  if (!portable) return null
  const key = portableRootKey(portable)
  for (const rootRaw of opts.workspaceRoots) {
    const root = resolve(rootRaw)
    if (portableRootKey(toPortablePath(root, opts.pathCtx)) === key) return root
  }
  return null
}

function parseJsonBytes(bytes: Buffer, what: string): unknown {
  try {
    return JSON.parse(bytes.toString('utf8'))
  } catch (error) {
    throw new Error(`${what} payload is not valid JSON: ${(error as Error).message}`)
  }
}

function extractPlugin(descriptor: PluginDescriptor, tarball: Buffer | undefined, opts: ApplyOptions): { ok: true; spec: string } | { ok: false; reason: string; hint?: string } {
  if (descriptor.source === 'npm' || descriptor.source === 'git') {
    if (!descriptor.spec) return { ok: false, reason: 'invalid-plugin-descriptor', hint: 'the plugin item has no install spec' }
    return { ok: true, spec: descriptor.spec }
  }
  if (!tarball) return { ok: false, reason: 'missing-tarball', hint: 'the embedded plugin tarball is missing from the sync space' }
  if (descriptor.builtFor && descriptor.builtFor !== `${process.platform}-${process.arch}`) {
    // The tarball is plain JS/TS content; only native binaries are a real problem. Record a hint through the caller.
  }
  const safeName = descriptor.name.replace(/[^A-Za-z0-9._-]+/g, '_')
  const parent = join(opts.dataDir, 'plugins', descriptor.profile, `${safeName}-${shortHash(descriptor.tarball?.hash ?? '', 10)}`)
  const pluginDir = join(parent, descriptor.name)
  if (!existsSync(join(pluginDir, 'package.json'))) {
    try {
      const entries = unpackTarGz(tarball, TAR_LIMITS)
      if (!entries.some((e) => e.path === `${descriptor.name}/package.json`)) return { ok: false, reason: 'invalid-plugin-tarball', hint: 'the embedded plugin archive has no package.json' }
      mkdirSync(parent, { recursive: true })
      extractTarToDir(entries, parent)
    } catch (error) {
      return { ok: false, reason: 'invalid-plugin-tarball', hint: (error as Error).message }
    }
  }
  return { ok: true, spec: `file:${pluginDir.replace(/\\/g, '/')}` }
}

export async function applyPulledItem(item: SnapshotItem, bytes: Buffer, aux: Record<string, Buffer>, opts: ApplyOptions): Promise<ApplyOutcome> {
  const now = opts.now ?? (() => new Date())
  try {
    switch (item.category) {
      case 'skill': {
        if (item.id.startsWith('skill:user:')) {
          const target = join(opts.pathCtx.dshHome, 'skills', item.name)
          replaceDirectory(bytes, target, SKILL_TAR_BASE)
          return { status: 'applied' }
        }
        if (item.id.startsWith('skill:workspace:')) {
          const root = resolveWorkspaceSkillRoot(opts, item.meta)
          if (!root) {
            return { status: 'manual', reason: 'workspace-missing', hint: `Add the workspace folder for "${String(item.meta.workspaceRoot ?? '')}" in Sync Helper settings, then sync again.` }
          }
          const target = join(root, '.dsh', 'skills', item.name)
          replaceDirectory(bytes, target, SKILL_TAR_BASE)
          return { status: 'applied' }
        }
        return { status: 'manual', reason: 'unknown-skill-scope' }
      }
      case 'skillState': {
        const value = parseJsonBytes(bytes, 'skill state')
        if (!isRecord(value) || typeof value.name !== 'string') return { status: 'error', message: 'skill state payload is invalid' }
        return applySkillState(value, opts)
      }
      case 'mcp':
      case 'agent':
      case 'setting': {
        const value = parseJsonBytes(bytes, 'profile row')
        if (!isRecord(value) || typeof value.rowId !== 'string' || !isRecord(value.config)) return { status: 'error', message: 'profile row payload is invalid' }
        const profile = typeof value.profile === 'string' ? value.profile : item.meta.source
        if (!profile || !opts.profiles.includes(profile)) {
          return { status: 'manual', reason: 'profile-missing', hint: `Profile "${profile ?? ''}" does not exist on this computer yet. Create it (or sync it from the other computer) and sync again.` }
        }
        const ported = mapFromPortable(value.config, opts.pathCtx)
        await opts.rowEditor.upsert({
          rowId: value.rowId,
          rowName: typeof value.rowName === 'string' ? value.rowName : null,
          profile,
          config: ported,
          disabled: value.disabled === true,
        })
        return { status: 'applied' }
      }
      case 'plugin': {
        const descriptor = parseJsonBytes(bytes, 'plugin descriptor') as PluginDescriptor
        if (!isRecord(descriptor) || typeof descriptor.name !== 'string' || typeof descriptor.profile !== 'string') return { status: 'error', message: 'plugin descriptor is invalid' }
        if (!opts.profiles.includes(descriptor.profile)) {
          return { status: 'manual', reason: 'profile-missing', hint: `Profile "${descriptor.profile}" does not exist on this computer yet.` }
        }
        const extracted = extractPlugin(descriptor, descriptor.tarball ? aux[descriptor.tarball.hash] : undefined, opts)
        if (!extracted.ok) return { status: 'manual', reason: extracted.reason, hint: extracted.hint }
        if (!opts.cli) {
          return { status: 'manual', reason: 'cli-missing', hint: `Install it manually: dsh plugin --profile ${descriptor.profile} add ${extracted.spec}` }
        }
        const result = await opts.cli.runner(['plugin', '--profile', descriptor.profile, 'add', extracted.spec])
        if (result.code !== 0) {
          return { status: 'manual', reason: 'plugin-install-failed', hint: `${extracted.spec}: ${tail(result.stderr || result.stdout)}` }
        }
        return { status: 'applied' }
      }
      case 'data': {
        if (item.meta.source === 'memory' || item.id === 'memory:user') {
          replaceDirectory(bytes, join(opts.pathCtx.dshHome, 'memory'), 'memory')
          return { status: 'applied' }
        }
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(item.name)) return { status: 'error', message: 'plugin data folder name is unsafe' }
        replaceDirectory(bytes, join(opts.pathCtx.dshHome, 'data', item.name), item.name)
        return { status: 'applied' }
      }
      case 'credentials': {
        if (!opts.passphrase) return { status: 'manual', reason: 'vault-locked', hint: 'Enter the vault passphrase, then sync again.' }
        const envelope = parseJsonBytes(bytes, 'vault')
        const files = decryptVaultFiles(envelope, opts.passphrase)
        for (const file of files) {
          const target = join(opts.pathCtx.dshHome, ...file.path.split('/'))
          mkdirSync(dirname(target), { recursive: true })
          const temp = `${target}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
          writeFileSync(temp, file.content, { encoding: 'utf8', mode: 0o600 })
          renameSync(temp, target)
        }
        // Remember which ciphertext produced these files so this machine's next
        // scan reuses the remote envelope instead of re-encrypting (unstable hash).
        try {
          writeVaultCache(opts.dataDir, sha256Hex(vaultPlaintext(files)), envelope as VaultEnvelope)
        } catch {
          /* cache is an optimisation only */
        }
        return { status: 'applied' }
      }
      default:
        return { status: 'manual', reason: 'unsupported-category' }
    }
  } catch (error) {
    return { status: 'error', message: (error as Error).message }
  }
  void now
}

function mapFromPortable(value: unknown, ctx: PathContext): Record<string, unknown> {
  const walk = (input: unknown): unknown => {
    if (typeof input === 'string') return fromPortablePath(input, ctx)
    if (Array.isArray(input)) return input.map(walk)
    if (isRecord(input)) {
      const out: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(input)) out[k] = walk(v)
      return out
    }
    return input
  }
  const mapped = walk(value)
  return isRecord(mapped) ? mapped : {}
}

function applySkillState(value: Record<string, unknown>, opts: ApplyOptions): ApplyOutcome {
  const name = value.name as string
  const file = join(opts.pathCtx.dshHome, SKILL_HUB_FILE)
  let hub: Record<string, unknown>
  if (existsSync(file)) {
    const parsed = readJsonFile(file)
    if (!isRecord(parsed)) return { status: 'manual', reason: 'sidecar-unreadable', hint: 'dsh-skill-hub.json exists but cannot be parsed; fix it and sync again.' }
    hub = parsed
  } else {
    hub = { version: 4, disabled: [], config: {}, tags: [], sources: [], invocationOverrides: [], skillStats: {}, marketSources: [], marketStats: {} }
  }
  const now = opts.now ?? (() => new Date())
  const disabled = Array.isArray(hub.disabled) ? (hub.disabled as unknown[]).filter(isRecord) : []
  const existingIndex = disabled.findIndex((entry) => entry.name === name)
  if (value.disabled === true) {
    if (existingIndex === -1) {
      const local = localSkillPath(opts.pathCtx, name)
      disabled.push({ name, description: local.description, path: local.path, root: local.root, disabledAt: typeof value.disabledAt === 'number' ? value.disabledAt : now().getTime() })
    }
  } else if (existingIndex !== -1) {
    disabled.splice(existingIndex, 1)
  }
  hub.disabled = disabled

  const wantedTags = new Set(Array.isArray(value.tags) ? value.tags.filter((t): t is string => typeof t === 'string') : [])
  const definitions = isRecord(value.definitions) ? value.definitions : {}
  const tagsArray: unknown[] = Array.isArray(hub.tags) ? hub.tags : (hub.tags = [] as unknown[])
  for (const definition of Array.isArray(definitions.tags) ? definitions.tags : []) {
    if (!isRecord(definition) || typeof definition.name !== 'string') continue
    if (!tagsArray.some((tag) => isRecord(tag) && tag.name === definition.name)) {
      tagsArray.push(JSON.parse(JSON.stringify(definition)) as unknown)
    }
  }
  for (const tagName of wantedTags) {
    if (!tagsArray.some((tag) => isRecord(tag) && tag.name === tagName)) tagsArray.push({ name: tagName, skillNames: [] })
  }
  if (Array.isArray(hub.tags)) {
    for (const tag of hub.tags) {
      if (!isRecord(tag) || typeof tag.name !== 'string') continue
      const names: string[] = Array.isArray(tag.skillNames) ? tag.skillNames.filter((n): n is string => typeof n === 'string') : []
      const has = names.includes(name)
      if (wantedTags.has(tag.name) && !has) names.push(name)
      else if (!wantedTags.has(tag.name) && has) names.splice(names.indexOf(name), 1)
      tag.skillNames = names
    }
  }
  const wantedSources = new Set(Array.isArray(value.sources) ? value.sources.filter((s): s is string => typeof s === 'string') : [])
  const sourcesArray: unknown[] = Array.isArray(hub.sources) ? hub.sources : (hub.sources = [] as unknown[])
  for (const definition of Array.isArray(definitions.sources) ? definitions.sources : []) {
    if (!isRecord(definition) || typeof definition.repo !== 'string') continue
    const id = sourceIdentity(definition)
    if (!sourcesArray.some((source) => isRecord(source) && sourceIdentity(source) === id)) {
      sourcesArray.push(JSON.parse(JSON.stringify(definition)) as unknown)
    }
  }
  if (Array.isArray(hub.sources)) {
    for (const source of hub.sources) {
      if (!isRecord(source) || typeof source.repo !== 'string' || !Array.isArray(source.skills)) continue
      const id = `${source.repo}@${typeof source.ref === 'string' ? source.ref : ''}`
      const names: string[] = source.skills.filter((n): n is string => typeof n === 'string')
      const has = names.includes(name)
      if (wantedSources.has(id) && !has) names.push(name)
      else if (!wantedSources.has(id) && has) names.splice(names.indexOf(name), 1)
      source.skills = names
    }
  }
  mkdirSync(dirname(file), { recursive: true })
  const temp = `${file}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  writeFileSync(temp, `${JSON.stringify(hub, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  renameSync(temp, file)
  return { status: 'applied' }
}

export async function removeLocalItem(item: SnapshotItem, opts: ApplyOptions): Promise<ApplyOutcome> {
  try {
    switch (item.category) {
      case 'skill': {
        if (item.id.startsWith('skill:user:')) {
          rmSync(join(opts.pathCtx.dshHome, 'skills', item.name), { recursive: true, force: true })
          return { status: 'applied' }
        }
        if (item.id.startsWith('skill:workspace:')) {
          const root = resolveWorkspaceSkillRoot(opts, item.meta)
          if (!root) return { status: 'manual', reason: 'workspace-missing' }
          rmSync(join(root, '.dsh', 'skills', item.name), { recursive: true, force: true })
          return { status: 'applied' }
        }
        return { status: 'manual', reason: 'unknown-skill-scope' }
      }
      case 'data': {
        if (item.meta.source === 'memory' || item.id === 'memory:user') {
          rmSync(join(opts.pathCtx.dshHome, 'memory'), { recursive: true, force: true })
          return { status: 'applied' }
        }
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(item.name)) return { status: 'error', message: 'plugin data folder name is unsafe' }
        rmSync(join(opts.pathCtx.dshHome, 'data', item.name), { recursive: true, force: true })
        return { status: 'applied' }
      }
      case 'plugin': {
        const profile = typeof item.meta.profile === 'string' ? item.meta.profile : item.id.split(':')[1]
        if (!opts.cli) return { status: 'manual', reason: 'cli-missing', hint: `Remove it manually: dsh plugin --profile ${profile} remove ${item.name}` }
        const result = await opts.cli.runner(['plugin', '--profile', profile, 'remove', item.name])
        if (result.code !== 0) return { status: 'manual', reason: 'plugin-remove-failed', hint: tail(result.stderr || result.stdout) }
        return { status: 'applied' }
      }
      case 'mcp':
      case 'agent':
      case 'setting': {
        const parts = item.id.split(':')
        const profile = parts[1]
        const rowId = parts.slice(2).join(':')
        if (!profile || !rowId) return { status: 'error', message: 'cannot derive row identity' }
        await opts.rowEditor.remove(profile, rowId)
        return { status: 'applied' }
      }
      default:
        return { status: 'manual', reason: 'cannot-remove' }
    }
  } catch (error) {
    return { status: 'error', message: (error as Error).message }
  }
}
