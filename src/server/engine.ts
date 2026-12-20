import { randomUUID } from 'node:crypto'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { sha256Hex } from '../core/canonical.js'
import { computePlan, siblingSkillId } from '../core/merge.js'
import {
  FORMAT_VERSION,
  summarizePlan,
  type Baseline,
  type ItemCategory,
  type ItemPrefs,
  type LocalItem,
  type LocalState,
  type MergePlan,
  type PlanResponse,
  type ResolutionChoice,
  type SnapshotHead,
  type SnapshotItem,
  type SpaceManifest,
  type SyncCategory,
  type SyncRecord,
  type SyncResponse,
  type SyncSettings,
  type SyncTrigger,
  type TestDestinationResponse,
} from '../core/types.js'
import { applyPulledItem, removeLocalItem, type ApplyOptions, type ManualStep } from './apply/apply.js'
import { resolveDshCli, type DshCli } from './apply/cli.js'
import { DirectPatchEditor, type RowEditor } from './apply/patch.js'
import { fromPortablePath, type PathContext } from './paths.js'
import { scanLocal, type ScanAllResult } from './scan/index.js'
import { destinationKey, HISTORY_LIMIT, type StateStore } from './state.js'
import { FolderStorage } from './storage/folder.js'
import { GitStorage, sanitizeUrl } from './storage/git.js'
import { StorageError, type StorageAdapter } from './storage/types.js'

export const PLUGIN_VERSION = '0.1.0'
export const APP_ID = `dsh-sync-helper/${PLUGIN_VERSION}`

const SYNC_CATEGORY_OF: Record<ItemCategory, SyncCategory> = {
  plugin: 'plugins',
  skill: 'skills',
  skillState: 'skillState',
  mcp: 'mcp',
  agent: 'agents',
  setting: 'settings',
  data: 'pluginData',
  credentials: 'credentials',
}

export function syncCategoryOf(category: ItemCategory, item?: Pick<SnapshotItem, 'meta'>): SyncCategory {
  if (category === 'data' && item && (item.meta.source === 'memory' || item.meta.source === undefined)) return 'memory'
  return SYNC_CATEGORY_OF[category]
}

export interface EngineOptions {
  pathCtx: PathContext
  stateStore: StateStore
  activeProfile?: string
  /** Injectable row editor; defaults to direct YAML editing of profile cordis.patch.yml files. */
  rowEditor?: RowEditor
  /** Injectable CLI runner; `null` disables plugin installs (manual steps instead). Undefined resolves the installed DSH CLI. */
  cli?: DshCli | null
  /** Session-only passphrase provider (never persisted). */
  getPassphrase?: () => string | null
  now?: () => Date
}

export interface SyncRequestOptions {
  trigger?: SyncTrigger
  resolutions?: Record<string, ResolutionChoice>
  firstConnectKeepLocal?: string[]
  passphrase?: string | null
  /** Background sync: only apply low-risk changes; plugin installs/upgrades wait for a manual sync. */
  lowRiskOnly?: boolean
}

interface Prepared {
  manifest: SpaceManifest | null
  head: SnapshotHead | null
  scan: ScanAllResult
  plan: MergePlan
  localById: Record<string, LocalItem>
  remoteById: Record<string, SnapshotItem>
  profiles: string[]
  firstConnect: boolean
  isEmptySpace: boolean
  key: string
}

function isProfileScoped(item: Pick<SnapshotItem, 'meta'>): boolean {
  return item.meta.scope === 'profile' && typeof item.meta.profile === 'string'
}

function snapshotOf(item: LocalItem): SnapshotItem {
  const { bytes: _bytes, extraObjects: _extra, json: _json, originPath: _origin, ...rest } = item
  return rest
}

export function describeDestination(dest: SyncSettings['destination']): string | undefined {
  if (!dest) return undefined
  if (dest.type === 'folder') return dest.path
  return sanitizeUrl(dest.url) + (dest.branch ? ` (${dest.branch})` : '')
}

export class SyncEngine {
  readonly pathCtx: PathContext
  readonly stateStore: StateStore
  readonly activeProfile: string
  private readonly rowEditor: RowEditor
  private readonly cli: DshCli | null | undefined
  private readonly getPassphrase?: () => string | null
  private readonly now: () => Date
  private chain: Promise<unknown> = Promise.resolve()
  running = false

  constructor(options: EngineOptions) {
    this.pathCtx = options.pathCtx
    this.stateStore = options.stateStore
    this.activeProfile = options.activeProfile ?? process.env.DSH_PROFILE?.trim() ?? 'desktop'
    this.rowEditor = options.rowEditor ?? new DirectPatchEditor(options.pathCtx)
    this.cli = options.cli
    this.getPassphrase = options.getPassphrase
    this.now = options.now ?? (() => new Date())
  }

  /* ---------------------------------------------------------------- */
  /* Environment helpers                                              */
  /* ---------------------------------------------------------------- */

  listProfiles(): string[] {
    const root = join(this.pathCtx.dshHome, 'profiles')
    try {
      return readdirSync(root, { withFileTypes: true })
        .filter((d) => d.isDirectory() && existsSync(join(root, d.name, 'package.json')))
        .map((d) => d.name)
        .sort()
    } catch {
      return []
    }
  }

  effectiveProfiles(settings: SyncSettings): string[] {
    const existing = this.listProfiles()
    const selected = settings.profiles.filter((p) => existing.includes(p))
    const out: string[] = []
    if (existing.includes(this.activeProfile)) out.push(this.activeProfile)
    for (const p of selected) if (!out.includes(p)) out.push(p)
    if (out.length === 0) out.push(...existing.slice(0, 1))
    return out
  }

  resolveFolderInput(raw: string): string {
    const trimmed = raw.trim()
    if (trimmed === '~') return homedir()
    if (trimmed.startsWith('~/') || trimmed.startsWith('~\\')) return join(homedir(), trimmed.slice(2))
    if (trimmed.startsWith('$HOME') || trimmed.startsWith('$DSH_HOME') || trimmed.startsWith('${')) return fromPortablePath(trimmed, this.pathCtx)
    return resolve(trimmed)
  }

  openStorage(dest: NonNullable<SyncSettings['destination']>): StorageAdapter {
    if (dest.type === 'folder') return new FolderStorage(this.resolveFolderInput(dest.path), { now: this.now })
    if (dest.type === 'git') {
      if (!dest.url || !dest.url.trim()) throw new StorageError('INVALID_DEST', 'git destination requires a repository URL')
      return new GitStorage(dest, { cacheRoot: join(this.stateStore.dir, 'git-cache'), now: this.now })
    }
    throw new StorageError('INVALID_DEST', 'unknown destination type')
  }

  scanLocal(state: LocalState, profiles: string[], passphrase?: string | null): ScanAllResult {
    return scanLocal({
      pathCtx: this.pathCtx,
      profiles,
      settings: state.settings,
      passphrase: passphrase ?? this.getPassphrase?.() ?? null,
      dataDir: this.stateStore.dir,
    })
  }

  private applyOptions(state: LocalState, profiles: string[], passphrase?: string | null): ApplyOptions {
    return {
      pathCtx: this.pathCtx,
      dataDir: this.stateStore.dir,
      profiles,
      activeProfile: this.activeProfile,
      workspaceRoots: state.settings.workspaceRoots,
      rowEditor: this.rowEditor,
      cli: this.cli === undefined ? resolveDshCli() : this.cli,
      passphrase: passphrase ?? this.getPassphrase?.() ?? null,
      now: this.now,
    }
  }

  /* ---------------------------------------------------------------- */
  /* Planning                                                         */
  /* ---------------------------------------------------------------- */

  private async prepare(
    state: LocalState,
    storage: StorageAdapter,
    manifest: SpaceManifest | null,
    head: SnapshotHead | null,
    opts: SyncRequestOptions,
  ): Promise<Prepared> {
    const settings = state.settings
    const key = destinationKey(settings.destination)
    const base: Baseline | undefined =
      state.baseline && state.baseline.destinationKey === key && head && state.baseline.spaceId === head.spaceId ? state.baseline : undefined
    const profiles = this.effectiveProfiles(settings)
    const scan = this.scanLocal(state, profiles, opts.passphrase)
    const prefs: Record<string, ItemPrefs> = state.prefs ?? {}

    const localById: Record<string, LocalItem> = {}
    const ignored = new Set<string>()
    for (const item of scan.items) {
      const enabled = settings.categories[syncCategoryOf(item.category, item)] === true
      if (!enabled || prefs[item.id]?.localOnly) {
        ignored.add(item.id)
        continue
      }
      localById[item.id] = item
    }

    const remoteById: Record<string, SnapshotItem> = {}
    for (const item of head?.items ?? []) {
      const enabled = settings.categories[syncCategoryOf(item.category, item)] === true
      const profileOk = !isProfileScoped(item) || profiles.includes(String(item.meta.profile))
      if (!enabled || prefs[item.id]?.localOnly || !profileOk) {
        ignored.add(item.id)
        continue
      }
      remoteById[item.id] = item
    }

    const baseMap = base?.items
    const baseForPlan: Record<string, string> | undefined = baseMap ? { ...baseMap } : undefined
    if (baseForPlan) {
      for (const id of Object.keys(baseForPlan)) {
        if (!localById[id] && !remoteById[id]) {
          // Excluded (category off / localOnly / foreign profile) or deleted on both sides.
          const excludedOrLocalOnly = ignored.has(id)
          if (excludedOrLocalOnly) {
            ignored.add(id)
          } else {
            // Deleted on both sides: the stale baseline entry is simply dropped later.
            ignored.add(id)
          }
        }
      }
    }

    const vaultEnabled = settings.categories.credentials === true && settings.credentials.enabled === true
    const passphrase = opts.passphrase ?? this.getPassphrase?.() ?? null
    const pendingUnlock: string[] = []
    if (vaultEnabled && !passphrase) {
      for (const item of head?.items ?? []) {
        if (item.category === 'credentials' && remoteById[item.id]) pendingUnlock.push(item.id)
      }
    }

    const firstConnect = !base
    const isEmptySpace = head === null
    const keepLocal = isEmptySpace ? Object.keys(localById) : (opts.firstConnectKeepLocal ?? [])
    const plan = computePlan({
      local: Object.fromEntries(Object.values(localById).map((i) => [i.id, { hash: i.hash, category: i.category, name: i.name }])),
      remote: remoteById,
      base: baseForPlan,
      firstConnect,
      firstConnectKeepLocal: keepLocal,
      ignored: [...ignored],
      resolutions: opts.resolutions ?? {},
      pendingUnlock,
    })
    return { manifest, head, scan, plan, localById, remoteById, profiles, firstConnect, isEmptySpace, key }
  }

  private conflictDetails(plan: MergePlan): Record<string, { local?: string; remote?: string }> {
    const out: Record<string, { local?: string; remote?: string }> = {}
    for (const c of plan.conflicts) {
      out[c.id] = {
        ...(c.localHash ? { local: `${c.localHash.slice(0, 12)}` } : {}),
        ...(c.remoteHash ? { remote: `${c.remoteHash.slice(0, 12)}` } : {}),
      }
    }
    return out
  }

  async preview(opts: { passphrase?: string | null } = {}): Promise<PlanResponse> {
    const state = this.stateStore.load()
    const dest = state.settings.destination
    if (!dest) throw new StorageError('INVALID_DEST', 'No sync destination configured')
    const storage = this.openStorage(dest)
    await storage.refresh?.()
    const manifest = await storage.readManifest()
    const head = await storage.readHead()
    if ((manifest && !head) || (!manifest && head)) throw new StorageError('CORRUPT_SPACE', 'sync space is incomplete (manifest/head mismatch)')
    const prepared = await this.prepare(state, storage, manifest, head, { passphrase: opts.passphrase })
    return {
      ok: true,
      plan: prepared.plan,
      summary: summarizePlan(prepared.plan),
      details: { conflicts: this.conflictDetails(prepared.plan) },
      space: head ? { spaceId: head.spaceId, revision: head.revision, updatedAt: head.updatedAt } : undefined,
      firstConnect: prepared.firstConnect,
      revisionAtPlan: head?.revision ?? null,
    }
  }

  async testDestination(dest: NonNullable<SyncSettings['destination']>): Promise<TestDestinationResponse> {
    let label = describeDestination(dest) ?? ''
    try {
      const storage = this.openStorage(dest)
      label = dest.type === 'folder' ? this.resolveFolderInput(dest.path) : sanitizeUrl(dest.url)
      try {
        await storage.refresh?.()
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        return { ok: false, error: message, probe: { reachable: false, label, error: message } }
      }
      const manifest = await storage.readManifest()
      const head = await storage.readHead()
      if ((manifest && !head) || (!manifest && head)) {
        const message = 'sync space is incomplete (manifest/head mismatch)'
        return { ok: false, error: message, probe: { reachable: true, label, error: message } }
      }
      const exists = dest.type === 'folder' ? existsSync(this.resolveFolderInput(dest.path)) : true
      return {
        ok: true,
        probe: {
          reachable: true,
          empty: head === null,
          spaceId: head?.spaceId ?? manifest?.spaceId,
          revision: head?.revision,
          items: head?.items.length ?? 0,
          updatedAt: head?.updatedAt,
          label,
          exists,
          branch: dest.type === 'git' ? (dest.branch ?? 'main') : undefined,
        },
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      return { ok: false, error: message, probe: { reachable: false, label, error: message } }
    }
  }

  /* ---------------------------------------------------------------- */
  /* Sync                                                             */
  /* ---------------------------------------------------------------- */

  sync(opts: SyncRequestOptions = {}): Promise<SyncResponse> {
    const run = this.chain.then(
      () => this.doSync(opts),
      () => this.doSync(opts),
    )
    this.chain = run.catch(() => undefined)
    return run
  }

  private async doSync(opts: SyncRequestOptions): Promise<SyncResponse> {
    this.running = true
    const trigger: SyncTrigger = opts.trigger ?? 'manual'
    const state = this.stateStore.load()
    const dest = state.settings.destination
    const destLabel = describeDestination(dest)

    const saveRecord = (rec: Omit<SyncRecord, 'id' | 'at' | 'trigger' | 'destinationLabel'> & { destinationLabel?: string }): SyncRecord => {
      const record: SyncRecord = {
        id: randomUUID(),
        at: this.now().toISOString(),
        trigger,
        destinationLabel: destLabel,
        ...rec,
      }
      state.history.push(record)
      if (state.history.length > HISTORY_LIMIT) state.history = state.history.slice(-HISTORY_LIMIT)
      this.stateStore.save(state)
      return record
    }

    const fail = (code: string, error: string, extra: Partial<SyncResponse> = {}): SyncResponse => {
      const record = saveRecord({ ok: false, error, code: undefined, summaryKey: 'failed', pushed: 0, pulled: 0, conflicts: 0, skipped: 0 } as never)
      // `code` is not part of SyncRecord; keep it on the response only.
      void record
      return { ok: false, code, error, ...extra }
    }

    if (!dest) return fail('NO_DESTINATION', 'No sync destination configured')
    const key = destinationKey(dest)

    try {
      const storage = this.openStorage(dest)
      await storage.refresh?.()
      const manifest = await storage.readManifest()
      const head = await storage.readHead()
      if ((manifest && !head) || (!manifest && head)) throw new StorageError('CORRUPT_SPACE', 'sync space is incomplete (manifest/head mismatch)')
      const prepared = await this.prepare(state, storage, manifest, head, opts)
      const { plan, localById, remoteById, profiles, firstConnect } = prepared
      const summary = summarizePlan(plan)
      const applyOpts = this.applyOptions(state, profiles, opts.passphrase)

      const pulledIds: string[] = []
      const pushedIds: string[] = []
      const manual: ManualStep[] = []
      const errors: string[] = []
      let needsRestart = false

      const pullOne = async (id: string): Promise<boolean> => {
        const item = remoteById[id]
        if (!item) return false
        try {
          if (opts.lowRiskOnly && item.category === 'plugin') {
            manual.push({ id, name: item.name, reason: 'auto-needs-confirmation', hint: 'Installing or upgrading a plugin needs confirmation — run a manual sync.' })
            return false
          }
          const bytes = await storage.readObject(item.blob.hash)
          if (!bytes) {
            errors.push(`${id}: object ${item.blob.hash.slice(0, 12)}… is missing from the sync space`)
            return false
          }
          if (sha256Hex(bytes) !== item.blob.hash) {
            errors.push(`${id}: object content does not match its hash`)
            return false
          }
          const aux: Record<string, Buffer> = {}
          if (item.category === 'plugin') {
            try {
              const descriptor = JSON.parse(bytes.toString('utf8')) as { tarball?: { hash?: string } }
              const tHash = descriptor?.tarball?.hash
              if (typeof tHash === 'string' && tHash) {
                const tar = await storage.readObject(tHash)
                if (tar) aux[tHash] = tar
                else errors.push(`${id}: embedded plugin archive is missing from the sync space`)
              }
            } catch {
              /* applyPulledItem reports malformed descriptors */
            }
          }
          // Machine-bound field overrides: keep this machine's values for the listed config keys.
          let bytesToApply = bytes
          const overrides = state.prefs[id]?.fieldOverrides
          if (overrides && Object.keys(overrides).length > 0 && (item.category === 'mcp' || item.category === 'agent' || item.category === 'setting')) {
            try {
              const obj = JSON.parse(bytes.toString('utf8')) as { config?: Record<string, unknown> }
              if (obj && typeof obj === 'object' && obj.config && typeof obj.config === 'object') {
                const merged = { ...obj.config }
                for (const [key, value] of Object.entries(overrides)) merged[key] = value
                obj.config = merged
                bytesToApply = Buffer.from(JSON.stringify(obj), 'utf8')
              }
            } catch {
              /* fall back to the synced content */
            }
          }
          const outcome = await applyPulledItem(item, bytesToApply, aux, applyOpts)
          if (outcome.status === 'applied') {
            pulledIds.push(id)
            if (item.category === 'plugin' || item.category === 'skillState') needsRestart = true
            return true
          }
          if (outcome.status === 'manual') {
            manual.push({ id, name: item.name, reason: outcome.reason, hint: outcome.hint })
          } else {
            errors.push(`${id}: ${outcome.message}`)
          }
        } catch (error) {
          errors.push(`${id}: ${(error as Error).message}`)
        }
        return false
      }

      // 1. Pull remote changes (remote-only, remote-modified, restored, conflict resolved to remote).
      for (const id of plan.pull) await pullOne(id)

      // 2. "Keep both" conflicts: materialise the local copy under its sibling name first;
      //    only apply the remote version when the local copy is safely on disk.
      const siblingItems: Record<string, SnapshotItem> = {}
      for (const id of plan.both) {
        const local = localById[id]
        const rid = local ? siblingSkillId(id, local.hash) : null
        if (!local || !rid) {
          errors.push(`${id}: cannot keep both versions (not a skill or missing local copy)`)
          continue
        }
        const siblingName = `${local.name}-local-${local.hash.slice(0, 6)}`
        const sibling: SnapshotItem = {
          id: rid,
          category: local.category,
          name: siblingName,
          hash: local.hash,
          blob: { hash: local.hash, size: local.bytes.length },
          meta: { ...local.meta, siblingOf: id },
        }
        try {
          const outcome = await applyPulledItem(sibling, local.bytes, {}, applyOpts)
          if (outcome.status !== 'applied') {
            const why = outcome.status === 'manual' ? outcome.reason : outcome.message
            manual.push({ id, name: local.name, reason: 'keep-both-failed', hint: `Could not save the local copy as ${siblingName}: ${why}` })
            continue
          }
          siblingItems[id] = sibling
          const remoteOk = await pullOne(id)
          if (!remoteOk) {
            // Remote apply failed after the sibling was written; the local copy is safe under its sibling name.
            manual.push({ id, name: local.name, reason: 'keep-both-partial', hint: `The local copy was saved as ${siblingName}; the remote version was not applied.` })
          }
        } catch (error) {
          manual.push({ id, name: local.name, reason: 'keep-both-failed', hint: (error as Error).message })
        }
      }

      // 3. Propagated deletions chosen explicitly by the user.
      const removedLocalIds: string[] = []
      for (const id of plan.removeLocal) {
        const item = localById[id] ?? remoteById[id]
        if (!item) continue
        const outcome = await removeLocalItem(item, applyOpts)
        if (outcome.status === 'applied') removedLocalIds.push(id)
        else if (outcome.status === 'manual') manual.push({ id, name: item.name, reason: outcome.reason, hint: outcome.hint })
        else errors.push(`${id}: ${outcome.message}`)
      }

      // 4. Build the next snapshot head.
      const items = new Map<string, SnapshotItem>()
      for (const item of head?.items ?? []) items.set(item.id, item)
      const objects: { hash: string; bytes: Buffer }[] = []
      const addObject = (bytes: Buffer, hash: string): void => {
        if (!objects.some((o) => o.hash === hash)) objects.push({ hash, bytes })
      }

      for (const id of plan.push) {
        const local = localById[id]
        if (!local) continue
        items.set(id, snapshotOf(local))
        addObject(local.bytes, local.hash)
        for (const extra of local.extraObjects ?? []) addObject(extra.bytes, extra.hash)
        pushedIds.push(id)
      }
      for (const sibling of Object.values(siblingItems)) {
        items.set(sibling.id, sibling)
        const local = localById[sibling.meta.siblingOf as string]
        if (local) {
          addObject(local.bytes, local.hash)
          for (const extra of local.extraObjects ?? []) addObject(extra.bytes, extra.hash)
        }
        pushedIds.push(sibling.id)
      }
      for (const id of plan.removeRemote) {
        items.delete(id)
        pushedIds.push(`${id} (removed from space)`)
      }

      const mutated = plan.push.length > 0 || plan.removeRemote.length > 0 || Object.keys(siblingItems).length > 0
      let finalHead: SnapshotHead | null = head
      if (mutated) {
        const nowIso = this.now().toISOString()
        const spaceId = head?.spaceId ?? randomUUID()
        const nextHead: SnapshotHead = {
          format: FORMAT_VERSION,
          kind: 'dsh-sync-head',
          spaceId,
          revision: (head?.revision ?? 0) + 1,
          updatedAt: nowIso,
          updatedBy: state.deviceName,
          generator: APP_ID,
          items: [...items.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
        }
        const newManifest: SpaceManifest | undefined = head
          ? undefined
          : { format: FORMAT_VERSION, kind: 'dsh-sync-space', spaceId, createdAt: nowIso, createdBy: state.deviceName, app: APP_ID }
        try {
          const committed = await storage.commit({
            expectedRevision: head?.revision ?? null,
            head: nextHead,
            objects,
            manifest: newManifest,
            message: `sync: pull ${pulledIds.length}, push ${plan.push.length + Object.keys(siblingItems).length}, remove ${plan.removeRemote.length}`,
          })
          finalHead = committed.head
        } catch (error) {
          const code = error instanceof StorageError ? error.code : 'COMMIT_FAILED'
          const message =
            code === 'STALE_REVISION'
              ? 'The sync space was updated by another computer. Preview again to merge the new changes.'
              : (error as Error).message
          const record = saveRecord({ ok: false, error: message, summaryKey: 'failed', pushed: 0, pulled: pulledIds.length, conflicts: plan.conflicts.length, skipped: manual.length, revision: head?.revision })
          return { ok: false, code, error: message, plan, summary, pushed: [], pulled: pulledIds, manual, revision: head?.revision, record }
        }
      }

      // 5. Update the local baseline.
      const nowIso = this.now().toISOString()
      const baseItems: Record<string, string> = { ...(state.baseline && state.baseline.destinationKey === key ? state.baseline.items : {}) }
      // If the space was replaced (different spaceId), never carry stale entries from another space.
      const sameSpace = state.baseline && state.baseline.destinationKey === key && finalHead && state.baseline.spaceId === finalHead.spaceId
      const baseOut: Record<string, string> = sameSpace ? baseItems : {}
      for (const id of plan.pull) {
        if (pulledIds.includes(id)) baseOut[id] = remoteById[id].hash
      }
      for (const id of plan.both) {
        const sib = siblingItems[id]
        const r = remoteById[id]
        if (sib && pulledIds.includes(id) && r) {
          baseOut[id] = r.hash
          baseOut[sib.id] = sib.hash
        }
      }
      for (const id of plan.push) {
        if (pushedIds.includes(id)) baseOut[id] = localById[id].hash
      }
      for (const id of plan.removeRemote) delete baseOut[id]
      for (const id of plan.dropBaseline) delete baseOut[id]
      for (const id of removedLocalIds) delete baseOut[id]
      for (const id of plan.inSync) {
        const l = localById[id]
        if (l) baseOut[id] = l.hash
      }
      // Prune baseline entries that are no longer present anywhere and were not kept for missing/conflict tracking.
      if (finalHead) {
        const headIds = new Set(finalHead.items.map((i) => i.id))
        for (const id of Object.keys(baseOut)) {
          if (headIds.has(id)) continue
          // Remote removed since baseline, local unchanged (or conflict) -> keep tracking.
          const tracked = plan.remoteRemoved.includes(id) || plan.conflicts.some((c) => c.id === id)
          if (!tracked && !plan.ignored.includes(id)) delete baseOut[id]
        }
      }

      let baseline: Baseline | undefined
      if (finalHead) {
        baseline = {
          destinationKey: key,
          spaceId: finalHead.spaceId,
          revision: finalHead.revision,
          syncedAt: nowIso,
          items: baseOut,
        }
        state.baseline = baseline
      }

      // First connect to an existing space: local-only items the user did not opt in
      // stay on this machine. They are remembered as "this machine only" so the next
      // sync does not silently push them; the user can still opt them in from the item list.
      if (prepared.firstConnect && !prepared.isEmptySpace) {
        for (const id of plan.firstConnectCandidates) {
          if ((opts.firstConnectKeepLocal ?? []).includes(id)) continue
          state.prefs[id] = { ...(state.prefs[id] ?? {}), localOnly: true }
        }
      }

      const ok = errors.length === 0
      const skipped = plan.firstConnectCandidates.length + plan.localMissing.length + plan.remoteRemoved.length + plan.pendingUnlock.length
      const summaryKey = !ok ? 'partial' : plan.conflicts.length > 0 ? 'conflicts' : manual.length > 0 ? 'manual' : pushedIds.length + pulledIds.length === 0 ? 'up-to-date' : 'synced'
      const record: SyncRecord = {
        id: randomUUID(),
        at: nowIso,
        trigger,
        ok,
        summaryKey,
        pushed: pushedIds.length,
        pulled: pulledIds.length,
        conflicts: plan.conflicts.length,
        skipped,
        destinationLabel: destLabel,
        revision: finalHead?.revision ?? 0,
        ...(ok ? {} : { error: errors.join('; ') }),
      }
      state.history.push(record)
      if (state.history.length > HISTORY_LIMIT) state.history = state.history.slice(-HISTORY_LIMIT)
      this.stateStore.save(state)

      return {
        ok,
        plan,
        summary,
        pushed: pushedIds,
        pulled: pulledIds,
        manual,
        revision: finalHead?.revision ?? 0,
        ...(ok ? {} : { error: errors.join('; '), code: 'PARTIAL' }),
        needsRestart,
        record,
      }
    } catch (error) {
      const code = error instanceof StorageError ? error.code : 'SYNC_FAILED'
      const message = error instanceof Error ? error.message : String(error)
      return fail(code, message)
    } finally {
      this.running = false
    }
  }
}
