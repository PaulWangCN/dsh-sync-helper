import { afterEach, describe, expect, it } from 'vitest'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { StateStore, defaultState, destinationKey, normalizeDestination, normalizeState } from '../src/server/state.js'
import { fromPortablePath, mapStringsDeep, resolvePathContext, toPortablePath } from '../src/server/paths.js'
import type { LocalState } from '../src/core/types.js'

const dirs: string[] = []
function tmp(): string {
  const dir = mkdtempSync(join(tmpdir(), 'sh-state-'))
  dirs.push(dir)
  return dir
}
afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true })
})

describe('state', () => {
  it('starts with safe defaults and persists atomically', () => {
    const dir = join(tmp(), 'data')
    const store = new StateStore(dir, () => new Date('2026-01-02T03:04:05.000Z'))
    const s = store.update((st) => {
      st.settings.autoSync.enabled = true
      st.settings.destination = { type: 'folder', path: 'D:/sync' }
    })
    expect(s.settings.autoSync).toMatchObject({ enabled: true, everyMinutes: 30, dailyTimes: [], onStartup: true, onExit: true, autoApplyLowRisk: true })
    expect(s.settings.offline).toEqual({ folderEmbed: true, gitEmbed: false })
    expect(readdirSync(dir).filter((f) => f.endsWith('.tmp'))).toEqual([])
    const again = new StateStore(dir).load()
    expect(again.settings.autoSync.enabled).toBe(true)
    expect(again.settings.destination).toEqual({ type: 'folder', path: 'D:/sync' })
    expect(again.deviceId).toMatch(/[0-9a-f-]{36}/)
  })

  it('recovers from corrupt state by keeping a backup', () => {
    const dir = join(tmp(), 'data')
    const store = new StateStore(dir)
    store.load()
    writeFileSync(join(dir, 'state.json'), '{oops')
    const fresh = new StateStore(dir).load()
    expect(fresh.history).toEqual([])
    expect(readdirSync(dir).some((f) => f.startsWith('state.json.corrupt-'))).toBe(true)
    const backup = readdirSync(dir).find((f) => f.startsWith('state.json.corrupt-'))!
    expect(readFileSync(join(dir, backup), 'utf8')).toBe('{oops')
  })

  it('normalises hostile and incomplete state', () => {
    const hostile = {
      settings: {
        categories: { settings: false, bogus: false },
        profiles: ['desktop', 'desktop', 123, '../evil'],
        workspaceRoots: ['/a', '/a', 5],
        autoSync: { enabled: 'yes', everyMinutes: -4, dailyTimes: ['25:00', '08:30', '08:30', 'bad', '7:05'], autoApplyLowRisk: false },
        destination: { type: 'git', url: ' https://example.com/a.git ', branch: ' main ' },
        offline: { gitEmbed: true },
      },
      prefs: {
        'skill:x': { localOnly: true, fieldOverrides: { 'a': 1, 'b': null, 'c': { nested: [1, undefined, 'x'] } } },
        '../bad': { localOnly: true },
        'mcp:x': { fieldOverrides: { args: ['$HOME/x'] } },
      },
      baseline: { destinationKey: 'k', spaceId: 's', revision: 3, syncedAt: 't', items: { a: 'hash1', b: 5 } },
      history: Array.from({ length: 100 }, (_, i) => ({ id: `r${i}`, at: 't', trigger: 'manual', ok: true, pushed: 0, pulled: 0, conflicts: 0, skipped: 0 })),
    }
    const s = normalizeState(hostile as unknown as Partial<LocalState>)
    expect(s.settings.categories).toEqual({ settings: false, plugins: true, skills: true, skillState: true, mcp: true, agents: true, memory: false, pluginData: false, credentials: false })
    expect(s.settings.profiles).toEqual(['desktop'])
    expect(s.settings.workspaceRoots).toEqual(['/a'])
    expect(s.settings.autoSync).toMatchObject({ enabled: false, everyMinutes: null, dailyTimes: ['07:05', '08:30'], autoApplyLowRisk: false })
    expect(s.settings.destination).toEqual({ type: 'git', url: 'https://example.com/a.git', branch: 'main' })
    expect(s.settings.offline).toEqual({ folderEmbed: true, gitEmbed: true })
    expect(s.prefs['skill:x']?.fieldOverrides).toEqual({ a: 1, b: null, c: { nested: [1, null, 'x'] } })
    expect(s.prefs['../bad']).toBeUndefined()
    expect(s.baseline?.items).toEqual({ a: 'hash1' })
    expect(s.history).toHaveLength(60)
    expect(normalizeState(null).history).toEqual([])
    // credentials category cannot be enabled without vault enabled
    const vaultOff = normalizeState({ settings: { categories: { credentials: true } } } as unknown as Partial<LocalState>)
    expect(vaultOff.settings.categories.credentials).toBe(false)
  })

  it('normalises destinations and keys', () => {
    expect(normalizeDestination({ type: 'folder', path: '  D:\\Sync\\ ' })).toEqual({ type: 'folder', path: 'D:/Sync' })
    expect(normalizeDestination({ type: 'folder', path: '' })).toBeNull()
    expect(normalizeDestination({ type: 'git', url: 'https://x/y.git', branch: '', path: '../up' })).toEqual({ type: 'git', url: 'https://x/y.git' })
    expect(normalizeDestination({ type: 'gist', url: 'x' })).toBeNull()
    expect(normalizeDestination({ type: 'git', url: 'https://x/y.git', path: ' team//space/ ' })).toEqual({ type: 'git', url: 'https://x/y.git', path: 'team/space' })
    expect(destinationKey({ type: 'folder', path: 'D:/Sync/' })).toBe(destinationKey({ type: 'folder', path: 'd:\\sync' }))
    expect(destinationKey({ type: 'git', url: 'https://x/y.git' })).not.toBe(destinationKey({ type: 'git', url: 'https://x/y.git', branch: 'dev' }))
    expect(destinationKey({ type: 'git', url: 'https://x/y.git' })).toBe(destinationKey({ type: 'git', url: 'https://x/y.git', branch: 'main', path: '' }))
  })

  it('keeps history newest first and caps it', () => {
    const store = new StateStore(join(tmp(), 'data'), () => new Date('2026-01-01T00:00:00.000Z'))
    for (let i = 0; i < 70; i++) {
      store.appendHistory({ id: `r${i}`, at: `t${i}`, trigger: 'manual', ok: true, pushed: 0, pulled: 0, conflicts: 0, skipped: 0 })
    }
    const s = store.load()
    expect(s.history).toHaveLength(60)
    expect(s.history[0]!.id).toBe('r69')
    expect(s.history[59]!.id).toBe('r10')
    expect(defaultState('d', 'n', '2026-01-01T00:00:00.000Z').baseline).toBeUndefined()
    expect(existsSync(join(tmp(), 'data', 'state.json'))).toBe(false)
  })
})

describe('paths', () => {
  const ctx = { dshHome: resolve('/tmp/sh-home/.dsh'), home: resolve('/tmp/sh-home') }

  it('round-trips portable placeholders', () => {
    expect(toPortablePath(join(ctx.dshHome, 'skills', 'x'), ctx)).toBe('$DSH_HOME/skills/x')
    expect(toPortablePath(join(ctx.home, 'projects', 'a'), ctx)).toBe('$HOME/projects/a')
    expect(toPortablePath(ctx.dshHome.replace(/\\/g, '/') + '/mcp.json', ctx)).toBe('$DSH_HOME/mcp.json')
    expect(toPortablePath(join(ctx.dshHome, 'mcp.json').replace(/\\/g, '\\\\'), ctx)).toBe('$DSH_HOME/mcp.json')
    expect(toPortablePath('D:\\other\\x', ctx)).toBe('D:/other/x')
    expect(fromPortablePath('$DSH_HOME/skills/x', ctx)).toBe(join(ctx.dshHome, 'skills', 'x'))
    expect(fromPortablePath('$HOME/projects/a', ctx)).toBe(join(ctx.home, 'projects', 'a'))
    expect(fromPortablePath('${DSH_HOME}/skills/x', ctx)).toBe(join(ctx.dshHome, 'skills', 'x'))
    expect(fromPortablePath(join(ctx.dshHome, 'skills', 'x'), ctx)).toBe(join(ctx.dshHome, 'skills', 'x'))
    expect(fromPortablePath('relative/x', ctx)).toBe('relative/x')
    expect(toPortablePath(fromPortablePath('$HOME/a/b', ctx), ctx)).toBe('$HOME/a/b')
  })

  it('maps strings deeply without touching non-strings', () => {
    const out = mapStringsDeep({ a: ['$HOME/x', 1, null, { b: '$DSH_HOME/y' }] }, (v) => fromPortablePath(v, ctx))
    expect(out).toEqual({ a: [join(ctx.home, 'x'), 1, null, { b: join(ctx.dshHome, 'y') }] })
  })

  it('resolves defaults from env', () => {
    const c = resolvePathContext({ DSH_HOME: '', HOME: '' })
    expect(c.home).toBe(resolvePathContext({}).home)
    expect(c.dshHome).toBe(resolvePathContext({}).dshHome)
    expect(c.dshHome.endsWith(join('', '.dsh'))).toBe(true)
    const explicit = resolvePathContext({ DSH_HOME: resolve('/tmp/custom-dsh'), HOME: resolve('/tmp/custom-home') })
    expect(explicit).toEqual({ dshHome: resolve('/tmp/custom-dsh'), home: resolve('/tmp/custom-home') })
  })
})
