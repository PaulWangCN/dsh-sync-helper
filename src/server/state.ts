import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync, existsSync, copyFileSync } from 'node:fs'
import { randomBytes, randomUUID } from 'node:crypto'
import { hostname } from 'node:os'
import { join } from 'node:path'
import {
  FORMAT_VERSION,
  SYNC_CATEGORIES,
  defaultSettings,
  defaultState,
  type LocalState,
  type SyncCategory,
  type SyncSettings,
  type ItemPrefs,
  type SyncRecord,
  type Baseline,
} from '../core/types.js'

export const HISTORY_LIMIT = 60

/**
 * Reads/writes the single local state file. Writes are atomic (temp file +
 * rename) and 0600 because the file records destinations, baselines and local
 * preferences. It never contains credentials or passphrases.
 */
export class StateStore {
  readonly file: string
  private cache: LocalState | null = null

  constructor(
    readonly dir: string,
    private readonly now: () => Date = () => new Date(),
  ) {
    this.file = join(dir, 'state.json')
  }

  load(): LocalState {
    if (this.cache) return this.cache
    mkdirSync(this.dir, { recursive: true, mode: 0o700 })
    let raw: string | null = null
    try {
      raw = readFileSync(this.file, 'utf8')
    } catch {
      raw = null
    }
    if (raw === null) {
      const state = defaultState(randomUUID(), hostname() || 'computer', this.now().toISOString())
      this.cache = state
      this.persist(state)
      return state
    }
    try {
      const parsed = JSON.parse(raw) as Partial<LocalState>
      if (!parsed || typeof parsed !== 'object' || parsed.format !== FORMAT_VERSION) throw new Error('unsupported state format')
      this.cache = normalizeState(parsed, this.now)
      return this.cache
    } catch (error) {
      // Keep the unreadable file for the user; start fresh rather than crash the host.
      const backup = `${this.file}.corrupt-${this.now().getTime()}.bak`
      try {
        copyFileSync(this.file, backup)
      } catch {
        /* ignore */
      }
      const state = defaultState(randomUUID(), hostname() || 'computer', this.now().toISOString())
      this.cache = state
      this.persist(state)
      return state
    }
  }

  save(state: LocalState): void {
    this.cache = state
    this.persist(state)
  }

  update(mutator: (state: LocalState) => void): LocalState {
    const state = this.load()
    mutator(state)
    this.save(state)
    return state
  }

  invalidate(): void {
    this.cache = null
  }

  private persist(state: LocalState): void {
    mkdirSync(this.dir, { recursive: true, mode: 0o700 })
    const temp = `${this.file}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`
    const text = JSON.stringify(state, null, 2)
    try {
      writeFileSync(temp, text, { encoding: 'utf8', mode: 0o600, flag: 'wx' })
      renameSync(temp, this.file)
    } catch (error) {
      try {
        rmSync(temp, { force: true })
      } catch {
        /* ignore */
      }
      throw error
    }
  }

  appendHistory(record: SyncRecord): void {
    const state = this.load()
    state.history = [record, ...state.history].slice(0, HISTORY_LIMIT)
    this.save(state)
  }
}

/** Coerces a persisted (possibly older / hand-edited) state into valid shape. */
export function normalizeState(input: Partial<LocalState> | null | undefined, now: () => Date = () => new Date()): LocalState {
  if (input === null || typeof input !== 'object') input = {}
  const defaults = defaultSettings()
  const settingsIn = (input.settings ?? {}) as Partial<SyncSettings>
  const categoriesIn = (settingsIn.categories ?? {}) as Record<string, unknown>
  const credentialsIn = (settingsIn.credentials ?? {}) as Partial<SyncSettings['credentials']>
  const vaultEnabled = credentialsIn.enabled === true && categoriesIn.credentials === true
  const categories = {} as Record<SyncCategory, boolean>
  for (const category of SYNC_CATEGORIES) {
    categories[category] = typeof categoriesIn[category] === 'boolean' ? (categoriesIn[category] as boolean) : defaults.categories[category]
  }
  // Credentials are only ever enabled through the explicit vault switch.
  categories.credentials = vaultEnabled

  const autoIn = (typeof settingsIn.autoSync === 'object' && settingsIn.autoSync ? settingsIn.autoSync : {}) as Partial<SyncSettings['autoSync']>
  const dailyTimes = Array.isArray(autoIn.dailyTimes)
    ? [...new Set(autoIn.dailyTimes.map(normalizeClockTime).filter((t): t is string => t !== null))].sort()
    : [...defaults.autoSync.dailyTimes]
  const autoSync: SyncSettings['autoSync'] = {
    enabled: typeof autoIn.enabled === 'boolean' ? autoIn.enabled : defaults.autoSync.enabled,
    everyMinutes:
      typeof autoIn.everyMinutes === 'number' && Number.isFinite(autoIn.everyMinutes) && autoIn.everyMinutes >= 1 && autoIn.everyMinutes <= 1440
        ? Math.round(autoIn.everyMinutes)
        : null,
    dailyTimes,
    onStartup: typeof autoIn.onStartup === 'boolean' ? autoIn.onStartup : defaults.autoSync.onStartup,
    onExit: typeof autoIn.onExit === 'boolean' ? autoIn.onExit : defaults.autoSync.onExit,
    autoApplyLowRisk: typeof autoIn.autoApplyLowRisk === 'boolean' ? autoIn.autoApplyLowRisk : defaults.autoSync.autoApplyLowRisk,
  }
  const offlineIn = (typeof settingsIn.offline === 'object' && settingsIn.offline ? settingsIn.offline : {}) as Partial<SyncSettings['offline']>
  const offline: SyncSettings['offline'] = {
    folderEmbed: typeof offlineIn.folderEmbed === 'boolean' ? offlineIn.folderEmbed : defaults.offline.folderEmbed,
    gitEmbed: typeof offlineIn.gitEmbed === 'boolean' ? offlineIn.gitEmbed : defaults.offline.gitEmbed,
  }
  const settings: SyncSettings = {
    destination: normalizeDestination(settingsIn.destination),
    profiles: Array.isArray(settingsIn.profiles)
      ? [...new Set(settingsIn.profiles.filter((p): p is string => typeof p === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(p)))]
      : [],
    categories,
    workspaceRoots: Array.isArray(settingsIn.workspaceRoots)
      ? [...new Set(settingsIn.workspaceRoots.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).map((p) => p.trim()))]
      : [],
    autoSync,
    offline,
    credentials: { enabled: vaultEnabled },
    language: settingsIn.language === 'zh' || settingsIn.language === 'en' ? settingsIn.language : 'auto',
  }

  const prefs: Record<string, ItemPrefs> = {}
  if (input.prefs && typeof input.prefs === 'object') {
    for (const [id, value] of Object.entries(input.prefs)) {
      if (!value || typeof value !== 'object' || !isValidItemId(id)) continue
      const entry: ItemPrefs = {}
      if (value.localOnly === true) entry.localOnly = true
      if (value.fieldOverrides && typeof value.fieldOverrides === 'object' && !Array.isArray(value.fieldOverrides)) {
        const cleaned = cleanJson(value.fieldOverrides) as Record<string, unknown>
        if (cleaned && Object.keys(cleaned).length > 0) entry.fieldOverrides = cleaned
      }
      if (Object.keys(entry).length > 0) prefs[id] = entry
    }
  }

  let baseline: Baseline | undefined
  if (input.baseline && typeof input.baseline === 'object' && input.baseline.items && typeof input.baseline.items === 'object') {
    baseline = {
      destinationKey: String(input.baseline.destinationKey ?? ''),
      spaceId: String(input.baseline.spaceId ?? ''),
      revision: Number(input.baseline.revision ?? 0),
      syncedAt: String(input.baseline.syncedAt ?? ''),
      items: Object.fromEntries(
        Object.entries(input.baseline.items).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length > 0 && entry[1].length <= 128),
      ),
    }
  }

  const history = Array.isArray(input.history) ? input.history.filter(isRecordLike).slice(0, HISTORY_LIMIT) : []

  return {
    format: FORMAT_VERSION,
    deviceId: typeof input.deviceId === 'string' && input.deviceId ? input.deviceId : randomUUID(),
    deviceName: typeof input.deviceName === 'string' && input.deviceName ? input.deviceName : hostname() || 'computer',
    createdAt: typeof input.createdAt === 'string' ? input.createdAt : now().toISOString(),
    settings,
    prefs,
    ...(baseline ? { baseline } : {}),
    history,
  }
}

function normalizeClockTime(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const match = /^(\d{1,2}):([0-5]\d)$/.exec(value.trim())
  if (!match) return null
  const hour = Number(match[1])
  if (hour > 23) return null
  return `${String(hour).padStart(2, '0')}:${match[2]}`
}

function isValidItemId(id: string): boolean {
  if (typeof id !== 'string' || id.length === 0 || id.length > 400) return false
  if (id.includes('..') || /[\u0000-\u001f]/.test(id)) return false
  return /^[a-z][a-z0-9-]*:./.test(id)
}

/** Makes a value strictly JSON-clean: undefined array slots become null, undefined keys disappear. */
function cleanJson(value: unknown): unknown {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (Array.isArray(value)) return value.map((entry) => {
    const cleaned = cleanJson(entry)
    return cleaned === undefined ? null : cleaned
  })
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      const cleaned = cleanJson(entry)
      if (cleaned !== undefined) out[key] = cleaned
    }
    return out
  }
  return undefined
}

function isRecordLike(value: unknown): value is SyncRecord {
  return !!value && typeof value === 'object' && typeof (value as SyncRecord).id === 'string' && typeof (value as SyncRecord).at === 'string'
}

export function normalizeDestination(value: unknown): SyncSettings['destination'] {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (raw.type === 'folder' && typeof raw.path === 'string' && raw.path.trim() !== '') {
    let path = raw.path.trim().replace(/\\/g, '/').replace(/\/{2,}/g, '/')
    if (path.length > 3 && path.endsWith('/')) path = path.replace(/\/+$/, '')
    return { type: 'folder', path }
  }
  if (raw.type === 'git' && typeof raw.url === 'string' && raw.url.trim() !== '') {
    const branch = typeof raw.branch === 'string' && raw.branch.trim() ? raw.branch.trim() : undefined
    const rawSegments = typeof raw.path === 'string' ? raw.path.trim().replace(/\\/g, '/').split('/') : []
    // A path that tries to escape the repository is discarded entirely.
    const segments = rawSegments.includes('..') ? [] : rawSegments.filter((part) => part !== '' && part !== '.')
    const path = segments.length > 0 ? segments.join('/') : undefined
    return { type: 'git', url: raw.url.trim(), ...(branch ? { branch } : {}), ...(path ? { path } : {}) }
  }
  return null
}

export function destinationKey(destination: SyncSettings['destination']): string {
  if (!destination) return ''
  if (destination.type === 'folder') return `folder:${resolveLoose(destination.path)}`
  return `git:${destination.url}#${destination.branch ?? 'main'}#${destination.path ?? ''}`
}

function resolveLoose(path: string): string {
  return path.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
}

export { existsSync, defaultState, defaultSettings }
