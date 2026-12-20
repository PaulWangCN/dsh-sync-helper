/**
 * Shared data model for Sync Helper. Everything in this file is plain JSON so
 * it can live in local state, in the sync space, and in HTTP responses.
 */

export const FORMAT_VERSION = 1 as const

/** Categories shown in the "what to sync" checklist. */
export type SyncCategory =
  | 'plugins'
  | 'skills'
  | 'skillState'
  | 'mcp'
  | 'agents'
  | 'settings'
  | 'memory'
  | 'pluginData'
  | 'credentials'

export const SYNC_CATEGORIES: SyncCategory[] = [
  'plugins',
  'skills',
  'skillState',
  'mcp',
  'agents',
  'settings',
  'memory',
  'pluginData',
  'credentials',
]

/** Categories that default to ON for a new installation. */
export const DEFAULT_ON_CATEGORIES: SyncCategory[] = [
  'plugins',
  'skills',
  'skillState',
  'mcp',
  'agents',
  'settings',
]

/** High-level item category stored on every snapshot item. */
export type ItemCategory = 'plugin' | 'skill' | 'skillState' | 'mcp' | 'agent' | 'setting' | 'data' | 'credentials'

export interface BlobRef {
  hash: string
  size: number
}

/**
 * Informational metadata. Never used for machine-bound decisions except where
 * explicitly documented (e.g. `platform`, `source`).
 */
export interface ItemMeta {
  source?: string
  version?: string
  scope?: 'user' | 'profile' | 'workspace' | 'machine'
  description?: string
  /** Informational: platforms this item was produced on. */
  platform?: string
  /** True when the item is tied to a path/executable on one machine. */
  machineBound?: boolean
  /** For MCP servers: the transport kind, so the UI can render a badge. */
  transport?: string
  /** For skills: 'user' | 'workspace'. */
  skillScope?: string
  [key: string]: unknown
}

export interface SnapshotItem {
  id: string
  category: ItemCategory
  name: string
  /** sha256 of the primary blob; identical to blob.hash. */
  hash: string
  blob: BlobRef
  meta: ItemMeta
}

export interface SnapshotHead {
  format: typeof FORMAT_VERSION
  kind: 'dsh-sync-head'
  spaceId: string
  revision: number
  updatedAt: string
  updatedBy: string
  generator: string
  items: SnapshotItem[]
}

/** Manifest written once at the root of a sync space. */
export interface SpaceManifest {
  format: typeof FORMAT_VERSION
  kind: 'dsh-sync-space'
  spaceId: string
  createdAt: string
  createdBy?: string
  app?: string
}

/** A local, scanned item, including its bytes so the engine can push it. */
export interface LocalItem extends SnapshotItem {
  bytes: Buffer
  /** Auxiliary content-addressed objects referenced by the item JSON (e.g. embedded plugin tarballs). */
  extraObjects?: CommitObject[]
  /** Parsed canonical JSON content for JSON items (used for field overrides). */
  json?: unknown
  /** Local absolute path, for display only. Never persisted to the space. */
  originPath?: string
}

export interface CommitObject {
  hash: string
  bytes: Buffer
}

/** Result of scanning one category. Scanners must never throw for one bad item. */
export interface ScanIssue {
  category: SyncCategory
  itemId?: string
  message: string
}

export interface ScanResult {
  items: LocalItem[]
  issues: ScanIssue[]
}

export type Destination =
  | { type: 'folder'; path: string }
  | { type: 'git'; url: string; branch?: string; path?: string }

export interface AutoSyncSettings {
  enabled: boolean
  everyMinutes: number | null
  dailyTimes: string[]
  onStartup: boolean
  /** Best-effort sync on DSH shutdown; only quick, non-interactive work. */
  onExit: boolean
  autoApplyLowRisk: boolean
}

export interface SyncSettings {
  destination: Destination | null
  /** Profile names selected for sync (the active profile is always included). */
  profiles: string[]
  categories: Record<SyncCategory, boolean>
  /** Workspace roots whose `.dsh/skills` should be synced (optional). */
  workspaceRoots: string[]
  autoSync: AutoSyncSettings
  offline: { folderEmbed: boolean; gitEmbed: boolean }
  credentials: { enabled: boolean }
  language: 'auto' | 'zh' | 'en'
}

export function defaultSettings(): SyncSettings {
  const categories = {} as Record<SyncCategory, boolean>
  for (const category of SYNC_CATEGORIES) categories[category] = DEFAULT_ON_CATEGORIES.includes(category)
  return {
    destination: null,
    profiles: [],
    categories,
    workspaceRoots: [],
    autoSync: {
      enabled: false,
      everyMinutes: 30,
      dailyTimes: [],
      onStartup: true,
      onExit: true,
      autoApplyLowRisk: true,
    },
    offline: { folderEmbed: true, gitEmbed: false },
    credentials: { enabled: false },
    language: 'auto',
  }
}

/** Per-item local preferences. Never synced. */
export interface ItemPrefs {
  /** Only on this machine: never pushed, never overwritten. */
  localOnly?: boolean
  /**
   * Machine-bound field values kept locally:
   * - MCP items: command, args, env, cwd
   * - setting:default-model: provider, model (reasoningEffort is shared)
   */
  fieldOverrides?: Record<string, unknown>
}

export interface Baseline {
  /** Identifies destination + space; a change resets the baseline. */
  destinationKey: string
  spaceId: string
  revision: number
  syncedAt: string
  /** itemId -> hash of the content both sides agreed on. */
  items: Record<string, string>
}

export type SyncTrigger = 'manual' | 'auto' | 'startup' | 'exit' | 'resume'

export interface SyncRecord {
  id: string
  at: string
  trigger: SyncTrigger
  ok: boolean
  /** One-line human readable summary key; UI localises it. */
  summaryKey?: string
  pushed: number
  pulled: number
  conflicts: number
  skipped: number
  error?: string
  destinationLabel?: string
  revision?: number
}

export interface LocalState {
  format: typeof FORMAT_VERSION
  deviceId: string
  deviceName: string
  createdAt: string
  settings: SyncSettings
  prefs: Record<string, ItemPrefs>
  baseline?: Baseline
  history: SyncRecord[]
}

export function defaultState(deviceId: string, deviceName: string, now: string): LocalState {
  return {
    format: FORMAT_VERSION,
    deviceId,
    deviceName,
    createdAt: now,
    settings: defaultSettings(),
    prefs: {},
    history: [],
  }
}

/* ------------------------------------------------------------------ */
/* Merge / plan                                                        */
/* ------------------------------------------------------------------ */

export type ConflictKind =
  | 'both-modified'
  | 'local-missing-remote-modified'
  | 'local-modified-remote-removed'
  | 'local-only-different'
  | 'first-connect-different'
  | 'pending-unlock'

export interface ConflictEntry {
  id: string
  name: string
  category: ItemCategory
  kind: ConflictKind
  localHash?: string
  remoteHash?: string
  baseHash?: string
  /** True when this conflict exists only because the machine is new to the space. */
  firstConnect?: boolean
}

/** User decision for a conflict / missing item. */
export type ResolutionChoice =
  | 'local' // keep local, push it (for removed-remote: re-add local)
  | 'remote' // take remote, overwrite local
  | 'both' // keep both: remote version applied locally, local version saved under a coexisting id
  | 'restore' // local missing: pull remote again
  | 'remove-local' // remote removed: delete local copy
  | 'remove-remote' // local missing: remove from space
  | 'keep-local-only' // remote removed & local modified: stop syncing this item, keep local

export interface MergePlan {
  /** Actions the engine will perform, already resolved. */
  push: string[]
  pull: string[]
  /** Items whose local content will be removed because the user chose to propagate a delete. */
  removeLocal: string[]
  /** Items removed from the space because the user chose "remove from space". */
  removeRemote: string[]
  /** Conflicts resolved with "keep both": remote is applied at the original id and the local copy is preserved under a new skill id. */
  both: string[]
  /** Ids whose baseline entry must be dropped (item switched to "this machine only"). */
  dropBaseline: string[]
  /** Conflicts still waiting for a decision. */
  conflicts: ConflictEntry[]
  /** Local exists, remote missing, baseline present (no conflict; informational). */
  localOnly: string[]
  /** Local missing, remote exists (not modified per baseline). */
  localMissing: string[]
  /** Remote removed since baseline, local unchanged. */
  remoteRemoved: string[]
  /** First connect: local-only items not yet chosen to be kept. */
  firstConnectCandidates: string[]
  /** Ids that are identical on both sides. */
  inSync: string[]
  /** Ids ignored due to localOnly / disabled category. */
  ignored: string[]
  /** Items that are pending credential unlock. */
  pendingUnlock: string[]
  firstConnect: boolean
}

export interface SyncPlanInput {
  local: Record<string, { hash: string; category: ItemCategory; name: string }>
  remote: Record<string, SnapshotItem>
  base?: Record<string, string>
  firstConnect: boolean
  /** Item ids the user explicitly chose to keep local and add to the space on first connect. */
  firstConnectKeepLocal?: string[]
  /** Item ids marked localOnly or belonging to a disabled category. */
  ignored?: string[]
  /** Resolutions for conflicts detected in this plan, keyed by item id. */
  resolutions?: Record<string, ResolutionChoice>
  /** Credential item pending unlock: must never be auto-pulled. */
  pendingUnlock?: string[]
}

export interface PlanSummary {
  push: number
  pull: number
  conflicts: number
  localMissing: number
  remoteRemoved: number
  firstConnectCandidates: number
  inSync: number
}

export function summarizePlan(plan: MergePlan): PlanSummary {
  return {
    push: plan.push.length,
    pull: plan.pull.length,
    conflicts: plan.conflicts.length,
    localMissing: plan.localMissing.length,
    remoteRemoved: plan.remoteRemoved.length,
    firstConnectCandidates: plan.firstConnectCandidates.length,
    inSync: plan.inSync.length,
  }
}

/* ------------------------------------------------------------------ */
/* API shapes                                                          */
/* ------------------------------------------------------------------ */

export interface StatusResponse {
  ok: true
  version: string
  device: { id: string; name: string; platform: string }
  dsh: { home: string; activeProfile: string }
  profiles: string[]
  settings: SyncSettings
  state: {
    hasBaseline: boolean
    baseline?: { spaceId: string; revision: number; syncedAt: string; destinationKey: string }
    lastSync?: SyncRecord
    running: boolean
    nextRunAt?: string | null
    lastError?: string | null
    pendingUnlock?: boolean
    vault?: { exists: boolean; unlocked: boolean }
  }
  space?: {
    reachable: boolean
    empty?: boolean
    spaceId?: string
    revision?: number
    updatedAt?: string
    updatedBy?: string
    itemCount?: number
    destinationLabel?: string
    error?: string
  }
  items?: InventoryItem[]
  generatedAt: string
}

export interface InventoryItem {
  id: string
  category: ItemCategory
  name: string
  hash: string
  size: number
  meta: ItemMeta
  localOnly: boolean
  fieldOverrides: Record<string, unknown>
  origin?: 'local' | 'remote' | 'both'
  localHash?: string
  remoteHash?: string
  originPath?: string
}

export interface PlanResponse {
  ok: true
  plan: MergePlan
  summary: PlanSummary
  details: {
    /** Human-friendly descriptions for conflicts, keyed by item id. */
    conflicts: Record<string, { local?: string; remote?: string }>
  }
  space?: { spaceId?: string; revision?: number; updatedAt?: string }
  firstConnect: boolean
  revisionAtPlan: number | null
}

export interface SyncResponse {
  ok: boolean
  plan?: MergePlan
  summary?: PlanSummary
  pushed?: string[]
  pulled?: string[]
  /** Items that could not be applied automatically and need a manual step. */
  manual?: { id: string; name: string; reason: string; hint?: string }[]
  revision?: number
  error?: string
  code?: string
  needsRestart?: boolean
  record?: SyncRecord
}

export interface HistoryResponse {
  ok: true
  history: SyncRecord[]
}

export interface TestDestinationResponse {
  ok: boolean
  probe?: {
    reachable: boolean
    empty?: boolean
    spaceId?: string
    revision?: number
    items?: number
    updatedAt?: string
    label: string
    exists?: boolean
    branch?: string
    error?: string
  }
  error?: string
}
