import type { ConflictEntry, MergePlan, ResolutionChoice, SnapshotItem, SyncPlanInput } from './types.js'

/**
 * Pure three-way merge planner. It decides *what* should happen for every item
 * but never touches the disk: the engine executes the returned plan and is
 * responsible for re-checking the remote revision before committing.
 *
 * Model
 * -----
 * For each item id we know up to three hashes:
 *   local   - what this machine has scanned right now
 *   remote  - what the sync space currently holds
 *   base    - what both sides agreed on at the previous successful sync
 *
 * Rules (see README "冲突规则"):
 *   - only local changed  -> push
 *   - only remote changed -> pull
 *   - both changed alike  -> in sync
 *   - both changed apart  -> conflict, never silently overwritten
 *   - local deleted       -> listed as "missing", never pushed or pulled automatically
 *   - remote removed      -> listed as "removed", never deletes local files automatically
 *   - new on one side     -> new local items are pushed; new remote items are pulled
 *   - first connect       -> remote is the reference; local-only items wait for opt-in
 */
export function computePlan(input: SyncPlanInput): MergePlan {
  const local = input.local
  const remote = input.remote
  const base = input.base
  const firstConnect = input.firstConnect || !base
  const ignoredSet = new Set(input.ignored ?? [])
  const pendingUnlockSet = new Set(input.pendingUnlock ?? [])
  const resolutions = input.resolutions ?? {}
  const keepLocal = new Set(input.firstConnectKeepLocal ?? [])

  const plan: MergePlan = {
    push: [],
    pull: [],
    removeLocal: [],
    removeRemote: [],
    both: [],
    dropBaseline: [],
    conflicts: [],
    localOnly: [],
    localMissing: [],
    remoteRemoved: [],
    firstConnectCandidates: [],
    inSync: [],
    ignored: [],
    pendingUnlock: [],
    firstConnect,
  }

  const ids = new Set<string>([...Object.keys(local), ...Object.keys(remote), ...Object.keys(base ?? {})])
  const sorted = [...ids].sort()

  const conflict = (
    id: string,
    kind: ConflictEntry['kind'],
    hashes: { localHash?: string; remoteHash?: string; baseHash?: string },
  ): ConflictEntry => {
    const entry = local[id] ?? remote[id]
    return {
      id,
      name: entry?.name ?? id,
      category: entry?.category ?? 'setting',
      kind,
      ...hashes,
      ...(kind === 'first-connect-different' ? { firstConnect: true } : {}),
    }
  }

  for (const id of sorted) {
    const l = local[id]
    const r = remote[id]
    const b = base ? base[id] : undefined

    if (ignoredSet.has(id)) {
      plan.ignored.push(id)
      continue
    }
    if (pendingUnlockSet.has(id) && r && l?.hash !== r.hash) {
      plan.pendingUnlock.push(id)
      continue
    }

    if (firstConnect) {
      // No baseline yet.
      if (r && !l) {
        plan.pull.push(id)
      } else if (r && l) {
        if (l.hash === r.hash) {
          plan.inSync.push(id)
          continue
        }
        const choice = resolutions[id] ?? (keepLocal.has(id) ? 'local' : undefined)
        if (choice === 'local') plan.push.push(id)
        else if (choice === 'remote') plan.pull.push(id)
        else if (choice === 'both') plan.both.push(id)
        else plan.conflicts.push(conflict(id, 'first-connect-different', { localHash: l.hash, remoteHash: r.hash }))
      } else if (l && !r) {
        if (keepLocal.has(id) || resolutions[id] === 'local') plan.push.push(id)
        else plan.firstConnectCandidates.push(id)
      }
      continue
    }

    // We have a baseline for this destination + space.
    if (l && r) {
      if (l.hash === r.hash) {
        plan.inSync.push(id)
        continue
      }
      if (b === undefined) {
        // Both sides added an item with the same id independently.
        applyConflictResolution(plan, conflict(id, 'both-modified', { localHash: l.hash, remoteHash: r.hash }), resolutions[id])
        continue
      }
      const localChanged = l.hash !== b
      const remoteChanged = r.hash !== b
      if (remoteChanged && !localChanged) {
        plan.pull.push(id)
      } else if (localChanged && !remoteChanged) {
        plan.push.push(id)
      } else if (localChanged && remoteChanged) {
        applyConflictResolution(plan, conflict(id, 'both-modified', { localHash: l.hash, remoteHash: r.hash, baseHash: b }), resolutions[id])
      } else {
        // Both equal to base would have been caught by hash equality above.
        plan.inSync.push(id)
      }
      continue
    }

    if (l && !r) {
      if (b === undefined) {
        // New local item created after the baseline: normal push.
        plan.push.push(id)
        continue
      }
      if (b === l.hash) {
        // Remote side removed the item explicitly; local unchanged.
        const choice = resolutions[id]
        if (choice === 'local') plan.push.push(id)
        else if (choice === 'remove-local') plan.removeLocal.push(id)
        else if (choice === 'keep-local-only') plan.dropBaseline.push(id)
        else plan.remoteRemoved.push(id)
        continue
      }
      // Remote removed while local modified.
      applyConflictResolution(
        plan,
        conflict(id, 'local-modified-remote-removed', { localHash: l.hash, baseHash: b }),
        resolutions[id],
      )
      continue
    }

    if (!l && r) {
      if (b === undefined) {
        // New remote item added after baseline: pull it.
        plan.pull.push(id)
        continue
      }
      if (b === r.hash) {
        // Local deleted; remote unchanged. Never auto-delete or auto-restore.
        const choice = resolutions[id]
        if (choice === 'remote' || choice === 'restore') plan.pull.push(id)
        else if (choice === 'remove-remote') plan.removeRemote.push(id)
        else plan.localMissing.push(id)
        continue
      }
      // Local deleted while remote modified.
      applyConflictResolution(
        plan,
        conflict(id, 'local-missing-remote-modified', { remoteHash: r.hash, baseHash: b }),
        resolutions[id],
      )
      continue
    }
    // Both missing: drop stale baseline entry (handled by engine when saving baseline).
  }

  return plan
}

function applyConflictResolution(plan: MergePlan, entry: ConflictEntry, choice: ResolutionChoice | undefined): void {
  if (!choice) {
    plan.conflicts.push(entry)
    return
  }
  switch (choice) {
    case 'local':
      plan.push.push(entry.id)
      return
    case 'remote':
    case 'restore':
      plan.pull.push(entry.id)
      return
    case 'remove-local':
      plan.removeLocal.push(entry.id)
      return
    case 'remove-remote':
      plan.removeRemote.push(entry.id)
      return
    case 'keep-local-only':
      plan.dropBaseline.push(entry.id)
      return
    case 'both':
      if (entry.category === 'skill' && entry.kind !== 'local-modified-remote-removed') {
        plan.both.push(entry.id)
        return
      }
      // "both" is only meaningful for skill files; elsewhere fall back to conflict.
      plan.conflicts.push(entry)
      return
    default:
      plan.conflicts.push(entry)
  }
}

/**
 * Deterministic sibling id used by "keep both": the local skill copy is moved
 * to `<name>-local-<hash6>` and re-added to the space under this id.
 */
export function siblingSkillId(id: string, localHash: string): string | null {
  if (!id.startsWith('skill:')) return null
  const idx = id.lastIndexOf(':')
  if (idx <= 'skill:'.length) return null
  const prefix = id.slice(0, idx)
  const name = id.slice(idx + 1)
  return `${prefix}:${name}-local-${localHash.slice(0, 6)}`
}

/** Valid resolution choices offered for a given conflict kind / category. */
export function resolutionsFor(kind: ConflictEntry['kind'], category: string): ResolutionChoice[] {
  switch (kind) {
    case 'both-modified':
    case 'first-connect-different':
      return category === 'skill' ? ['local', 'remote', 'both'] : ['local', 'remote']
    case 'local-missing-remote-modified':
      return ['remote', 'remove-remote']
    case 'local-modified-remote-removed':
      return ['local', 'remove-local', 'keep-local-only']
    case 'local-only-different':
      return ['local', 'remote']
    default:
      return []
  }
}

/** Valid resolutions for an item listed as localMissing or remoteRemoved. */
export function resolutionsForPending(kind: 'local-missing' | 'remote-removed'): ResolutionChoice[] {
  return kind === 'local-missing' ? ['restore', 'remove-remote'] : ['local', 'remove-local', 'keep-local-only']
}

export function itemMap(items: SnapshotItem[]): Record<string, SnapshotItem> {
  const out: Record<string, SnapshotItem> = {}
  for (const item of items) out[item.id] = item
  return out
}
