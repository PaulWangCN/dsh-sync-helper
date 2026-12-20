import { describe, expect, it } from 'vitest'
import { computePlan, itemMap, resolutionsFor, resolutionsForPending, siblingSkillId } from '../src/core/merge.js'
import { canonicalJson, sha256Hex } from '../src/core/canonical.js'
import type { ItemCategory, SnapshotItem, SyncPlanInput } from '../src/core/types.js'

function h(value: string): string {
  return sha256Hex(value)
}

function remoteItem(id: string, hash: string, category: ItemCategory = 'setting'): SnapshotItem {
  return { id, category, name: id, hash, blob: { hash, size: 10 }, meta: {} }
}

function localItem(id: string, hash: string, category: ItemCategory = 'setting') {
  return { id, hash, category, name: id }
}

function plan(input: Partial<SyncPlanInput> & Pick<SyncPlanInput, 'local' | 'remote'>) {
  return computePlan({ firstConnect: !('base' in input) || input.base === undefined, ...input })
}

describe('computePlan — first connect', () => {
  it('pulls remote-only items, reports differences as conflicts and never pushes local-only by default', () => {
    const p = plan({
      local: { a: localItem('a', h('a1')), b: localItem('b', h('b1')), c: localItem('c', h('c1')), only: localItem('only', h('o')) },
      remote: { a: remoteItem('a', h('a1')), b: remoteItem('b', h('b2')), c: remoteItem('c', h('c2')) },
    })
    expect(p.firstConnect).toBe(true)
    expect(p.inSync).toEqual(['a'])
    expect(p.pull).toEqual([])
    expect(p.push).toEqual([])
    expect(p.conflicts.map((c) => c.id)).toEqual(['b', 'c'])
    expect(p.conflicts.every((c) => c.kind === 'first-connect-different' && c.firstConnect)).toBe(true)
    expect(p.firstConnectCandidates).toEqual(['only'])
  })

  it('honours keepLocal, explicit resolutions and remote-only pulls', () => {
    const p = plan({
      local: { b: localItem('b', h('b1')), c: localItem('c', h('c1')), only: localItem('only', h('o')) },
      remote: { b: remoteItem('b', h('b2')), c: remoteItem('c', h('c2')), fresh: remoteItem('fresh', h('f')) },
      firstConnectKeepLocal: ['only', 'b'],
      resolutions: { c: 'both' },
    })
    expect(p.push.sort()).toEqual(['b', 'only'])
    expect(p.pull).toEqual(['fresh'])
    expect(p.both).toEqual(['c'])
    expect(p.conflicts).toEqual([])
  })

  it('treats an empty space as "push everything" when base is absent', () => {
    const p = plan({ local: { a: localItem('a', h('a1')) }, remote: {}, base: undefined, firstConnect: true })
    expect(p.firstConnect).toBe(true)
    // Even the first machine must explicitly confirm? No: with an empty remote the caller passes keepLocal for all.
    expect(p.firstConnectCandidates).toEqual(['a'])
    const p2 = plan({ local: { a: localItem('a', h('a1')) }, remote: {}, firstConnectKeepLocal: ['a'], firstConnect: true })
    expect(p2.push).toEqual(['a'])
  })
})

describe('computePlan — three-way', () => {
  const base = { s: h('s1'), p: h('p1'), gone: h('g1'), rem: h('r1'), both: h('b1') }

  it('pushes local-only changes and pulls remote-only changes', () => {
    const p = plan({
      base,
      local: { s: localItem('s', h('s2')), p: localItem('p', h('p1')), gone: localItem('gone', h('g1')), rem: localItem('rem', h('r1')), both: localItem('both', h('b1')) },
      remote: { s: remoteItem('s', h('s1')), p: remoteItem('p', h('p2')), gone: remoteItem('gone', h('g1')), rem: remoteItem('rem', h('r1')), both: remoteItem('both', h('b1')) },
    })
    expect(p.push).toEqual(['s'])
    expect(p.pull).toEqual(['p'])
    expect(p.conflicts).toEqual([])
    expect(p.inSync.sort()).toEqual(['both', 'gone', 'rem'])
    expect(p.firstConnect).toBe(false)
  })

  it('reports both-modified as conflict and resolves local / remote / both', () => {
    const input = {
      base,
      local: { s: localItem('s', h('s3')), p: localItem('p', h('p1')), gone: localItem('gone', h('g1')), rem: localItem('rem', h('r1')), both: localItem('both', h('b3'), 'skill' as ItemCategory) },
      remote: { s: remoteItem('s', h('s9')), p: remoteItem('p', h('p1')), gone: remoteItem('gone', h('g1')), rem: remoteItem('rem', h('r1')), both: remoteItem('both', h('b9'), 'skill') },
    }
    const pending = plan(input)
    expect(pending.conflicts.map((c) => [c.id, c.kind])).toEqual([['both', 'both-modified'], ['s', 'both-modified']])
    expect(plan({ ...input, resolutions: { s: 'local', both: 'remote' } })).toMatchObject({ push: ['s'], pull: ['both'], both: [] })
    const bothPlan = plan({ ...input, resolutions: { s: 'remote', both: 'both' } })
    expect(bothPlan.pull).toEqual(['s'])
    expect(bothPlan.both).toEqual(['both'])
    // "both" is not offered for non-skill items — it stays a conflict.
    const nonSkill = plan({ ...input, resolutions: { s: 'both', both: 'remote' } })
    expect(nonSkill.conflicts.map((c) => c.id)).toEqual(['s'])
  })

  it('never propagates deletions automatically', () => {
    const p = plan({
      base,
      local: { p: localItem('p', h('p1')), gone: localItem('gone', h('g1')), both: localItem('both', h('b1')) },
      remote: { s: remoteItem('s', h('s1')), p: remoteItem('p', h('p1')), rem: remoteItem('rem', h('r2')), both: remoteItem('both', h('b1')) },
    })
    expect(p.localMissing).toEqual(['s'])
    expect(p.pull).toEqual([])
    expect(p.removeRemote).toEqual([])
    expect(p.conflicts.map((c) => [c.id, c.kind])).toEqual([['rem', 'local-missing-remote-modified']])
  })

  it('applies explicit choices for localMissing and remoteRemoved', () => {
    const base2 = { miss: h('m1'), gone: h('g1'), edited: h('e1'), dropped: h('d1') }
    const input = {
      base: base2,
      local: { gone: localItem('gone', h('g1')), edited: localItem('edited', h('e2')), dropped: localItem('dropped', h('d2')) },
      remote: { miss: remoteItem('miss', h('m1')), edited: remoteItem('edited', h('e1')) },
    }
    const pending = plan(input)
    expect(pending.localMissing).toEqual(['miss'])
    expect(pending.remoteRemoved).toEqual(['gone'])
    expect(pending.push).toEqual(['edited'])
    expect(pending.conflicts.map((c) => [c.id, c.kind])).toEqual([['dropped', 'local-modified-remote-removed']])

    const restored = plan({ ...input, resolutions: { miss: 'restore', gone: 'local', dropped: 'remove-local' } })
    expect(restored.pull).toEqual(['miss'])
    expect(restored.push.sort()).toEqual(['edited', 'gone'])
    expect(restored.removeLocal).toEqual(['dropped'])

    const removed = plan({ ...input, resolutions: { miss: 'remove-remote', gone: 'remove-local', dropped: 'keep-local-only' } })
    expect(removed.removeRemote).toEqual(['miss'])
    expect(removed.removeLocal).toEqual(['gone'])
    expect(removed.dropBaseline).toEqual(['dropped'])
    expect(removed.push).toEqual(['edited'])
  })

  it('handles new items on either side after the baseline', () => {
    const p = plan({
      base: {},
      local: { newLocal: localItem('newLocal', h('n1')) },
      remote: { newRemote: remoteItem('newRemote', h('n2')) },
    })
    expect(p.push).toEqual(['newLocal'])
    expect(p.pull).toEqual(['newRemote'])
    expect(p.conflicts).toEqual([])
  })

  it('skips ignored items and credential items pending unlock without touching baseline lists', () => {
    const p = plan({
      base: { ignored: h('i1'), vault: h('v1') },
      local: { ignored: localItem('ignored', h('i2')), vault: localItem('vault', h('v1')) },
      remote: { ignored: remoteItem('ignored', h('i9')), vault: remoteItem('vault', h('v2')) },
      ignored: ['ignored'],
      pendingUnlock: ['vault'],
    })
    expect(p.ignored).toEqual(['ignored'])
    expect(p.pendingUnlock).toEqual(['vault'])
    expect(p.push).toEqual([])
    expect(p.pull).toEqual([])
    expect(p.conflicts).toEqual([])
  })

  it('exposes resolution options and sibling ids', () => {
    expect(resolutionsFor('both-modified', 'skill')).toEqual(['local', 'remote', 'both'])
    expect(resolutionsFor('both-modified', 'mcp')).toEqual(['local', 'remote'])
    expect(resolutionsFor('local-modified-remote-removed', 'skill')).toEqual(['local', 'remove-local', 'keep-local-only'])
    expect(resolutionsForPending('local-missing')).toEqual(['restore', 'remove-remote'])
    expect(resolutionsForPending('remote-removed')).toEqual(['local', 'remove-local', 'keep-local-only'])
    expect(siblingSkillId('skill:user:archify', 'abcdef123456')).toBe('skill:user:archify-local-abcdef')
    expect(siblingSkillId('skill:workspace:proj:archify', 'abcdef123456')).toBe('skill:workspace:proj:archify-local-abcdef')
    expect(siblingSkillId('mcp:foo', 'abcdef123456')).toBeNull()
  })

  it('builds item maps', () => {
    expect(Object.keys(itemMap([remoteItem('x', h('x'))]))).toEqual(['x'])
  })
})

describe('canonical', () => {
  it('produces identical output regardless of key order', () => {
    expect(canonicalJson({ b: 1, a: { d: 2, c: [3, { z: 1, y: 2 }] } })).toBe(canonicalJson({ a: { c: [3, { y: 2, z: 1 }], d: 2 }, b: 1 }))
    expect(canonicalJson({ a: undefined, b: 1 })).toBe('{"b":1}')
  })
})
