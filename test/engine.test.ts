import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { packTarGz, collectDirectoryEntries } from '../src/core/tar.js'
import type { LocalState } from '../src/core/types.js'
import { SyncEngine } from '../src/server/engine.js'
import { writeVaultCache } from '../src/server/vault.js'
import { StateStore } from '../src/server/state.js'
import { sha256Hex } from '../src/core/canonical.js'
import { collectSecretFiles, encryptVault, vaultPlaintext } from '../src/server/vault.js'

const cleanup: string[] = []
afterEach(() => {
  for (const dir of cleanup.splice(0)) rmSync(dir, { recursive: true, force: true })
})

interface Machine {
  home: string
  dsh: string
  engine: SyncEngine
  store: StateStore
  passphrase: () => string | null
}

function makeMachine(name: string): Machine {
  const root = mkdtempSync(join(tmpdir(), `dsh-sync-${name}-`))
  cleanup.push(root)
  const home = join(root, 'home')
  const dsh = join(home, '.dsh')
  mkdirSync(join(dsh, 'profiles', 'desktop'), { recursive: true })
  mkdirSync(join(dsh, 'skills'), { recursive: true })
  writeFileSync(
    join(dsh, 'profiles', 'desktop', 'package.json'),
    JSON.stringify({ name: 'dsh-profile-desktop', private: true, dsh: { profile: { bundles: [] } } }, null, 2),
  )
  writeFileSync(join(dsh, 'profiles', 'desktop', 'cordis.patch.yml'), '# empty patch\n')
  const dataDir = join(dsh, 'data', 'dsh-sync-helper')
  const store = new StateStore(dataDir)
  let pass: string | null = null
  const engine = new SyncEngine({
    pathCtx: { dshHome: dsh, home },
    stateStore: store,
    activeProfile: 'desktop',
    cli: null,
    getPassphrase: () => pass,
  })
  return {
    home,
    dsh,
    engine,
    store,
    passphrase: () => pass,
    setPassphrase: (value: string | null) => {
      pass = value
    },
  } as Machine & { setPassphrase: (v: string | null) => void }
}

function update(machine: Machine, mutator: (state: LocalState) => void): void {
  const state = machine.store.load()
  mutator(state)
  machine.store.save(state)
}

function makeSkill(dsh: string, name: string, body: string): void {
  const dir = join(dsh, 'skills', name)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'SKILL.md'), `---\nname: ${name}\ndescription: Test skill ${name}\n---\n\n${body}\n`)
}

describe('SyncEngine end-to-end', () => {
  let space: string
  let a: Machine
  let b: Machine

  beforeEach(() => {
    space = mkdtempSync(join(tmpdir(), 'dsh-sync-space-'))
    cleanup.push(space)
    a = makeMachine('a') as Machine & { setPassphrase: (v: string | null) => void }
    b = makeMachine('b') as Machine & { setPassphrase: (v: string | null) => void }
  })

  it('first machine seeds an empty space and the second machine converges on it', async () => {
    makeSkill(a.dsh, 'alpha', 'alpha body')
    makeSkill(b.dsh, 'beta', 'beta body')
    writeFileSync(join(a.dsh, 'profiles', 'desktop', 'cordis.patch.yml'), `- id: agent-default-model\n  name: '@deepseek-ai/dsh-agent-default-model'\n  config:\n    provider: opencode-go\n    model: deepseek-v4.1-flash\n`)
    for (const m of [a, b]) update(m, (s) => (s.settings.destination = { type: 'folder', path: space }))

    const first = await a.engine.sync({ trigger: 'manual' })
    expect(first.ok, first.error).toBe(true)
    // A's skills, default model and skill-state items are published.
    expect(first.pushed).toContain('skill:user:alpha')
    expect(first.pushed?.some((id) => id.startsWith('setting:desktop:'))).toBe(true)

    const planB = await b.engine.preview()
    expect(planB.firstConnect).toBe(true)
    expect(planB.plan.pull).toContain('skill:user:alpha')
    expect(planB.plan.firstConnectCandidates).toContain('skill:user:beta')

    const pulled = await b.engine.sync({ trigger: 'manual' })
    expect(pulled.ok, pulled.error).toBe(true)
    expect(existsSync(join(b.dsh, 'skills', 'alpha', 'SKILL.md'))).toBe(true)
    expect(readFileSync(join(b.dsh, 'skills', 'alpha', 'SKILL.md'), 'utf8')).toContain('alpha body')
    // beta was not opted in, so it is neither pushed nor deleted.
    expect(existsSync(join(b.dsh, 'skills', 'beta', 'SKILL.md'))).toBe(true)
    expect(pulled.pushed).not.toContain('skill:user:beta')

    // Second run is a no-op: restored files hash identically and nothing bounces back.
    const again = await b.engine.sync({ trigger: 'manual' })
    expect(again.ok, again.error).toBe(true)
    expect(again.pushed).toEqual([])
    expect(again.pulled).toEqual([])
    expect((await a.engine.preview()).plan.push).toEqual([])
  })

  it('opts a first-connect local-only item into the space and pushes it', async () => {
    makeSkill(a.dsh, 'alpha', 'alpha body')
    makeSkill(b.dsh, 'beta', 'beta body')
    for (const m of [a, b]) update(m, (s) => (s.settings.destination = { type: 'folder', path: space }))
    await a.engine.sync({ trigger: 'manual' })
    const res = await b.engine.sync({ trigger: 'manual', firstConnectKeepLocal: ['skill:user:beta'] })
    expect(res.ok, res.error).toBe(true)
    expect(res.pushed).toContain('skill:user:beta')
    const planA = await a.engine.preview()
    expect(planA.plan.pull).toContain('skill:user:beta')
  })

  it('reports a both-modified conflict and keeps both skill versions when asked', async () => {
    makeSkill(a.dsh, 'alpha', 'base body')
    for (const m of [a, b]) update(m, (s) => (s.settings.destination = { type: 'folder', path: space }))
    expect((await a.engine.sync({ trigger: 'manual' })).ok).toBe(true)
    expect((await b.engine.sync({ trigger: 'manual' })).ok).toBe(true)

    makeSkill(a.dsh, 'alpha', 'version from A')
    makeSkill(b.dsh, 'alpha', 'version from B')
    expect((await a.engine.sync({ trigger: 'manual' })).ok).toBe(true)

    const preview = await b.engine.preview()
    const conflict = preview.plan.conflicts.find((c) => c.id === 'skill:user:alpha')
    expect(conflict?.kind).toBe('both-modified')

    // Unresolved: nothing is overwritten.
    const blocked = await b.engine.sync({ trigger: 'manual' })
    expect(blocked.ok).toBe(true)
    expect(blocked.plan?.conflicts.map((c) => c.id)).toContain('skill:user:alpha')
    expect(readFileSync(join(b.dsh, 'skills', 'alpha', 'SKILL.md'), 'utf8')).toContain('version from B')

    const resolved = await b.engine.sync({ trigger: 'manual', resolutions: { 'skill:user:alpha': 'both' } })
    expect(resolved.ok, resolved.error).toBe(true)
    expect(readFileSync(join(b.dsh, 'skills', 'alpha', 'SKILL.md'), 'utf8')).toContain('version from A')
    const siblings = resolved.pushed?.filter((id) => id.startsWith('skill:user:alpha-local-')) ?? []
    expect(siblings).toHaveLength(1)
    const siblingName = siblings[0].split(':').pop() as string
    expect(readFileSync(join(b.dsh, 'skills', siblingName, 'SKILL.md'), 'utf8')).toContain('version from B')

    // Machine A already holds the remote version; it only pulls the sibling copy.
    const planA = await a.engine.preview()
    expect(planA.plan.pull).toContain(siblings[0])
    await a.engine.sync({ trigger: 'manual' })
    expect(readFileSync(join(a.dsh, 'skills', 'alpha', 'SKILL.md'), 'utf8')).toContain('version from A')
    expect(readFileSync(join(a.dsh, 'skills', siblingName, 'SKILL.md'), 'utf8')).toContain('version from B')

    // Everything settles afterwards.
    const settled = await b.engine.sync({ trigger: 'manual' })
    expect(settled.pushed).toEqual([])
    expect(settled.pulled).toEqual([])
  })

  it('never propagates deletion silently: local-missing and remote-removed are reported, then resolved explicitly', async () => {
    makeSkill(a.dsh, 'keep', 'k')
    makeSkill(a.dsh, 'gone', 'g')
    for (const m of [a, b]) update(m, (s) => (s.settings.destination = { type: 'folder', path: space }))
    await a.engine.sync({ trigger: 'manual' })
    await b.engine.sync({ trigger: 'manual' })

    // B deletes its local copy of "keep".
    rmSync(join(b.dsh, 'skills', 'keep'), { recursive: true, force: true })
    const plan1 = await b.engine.preview()
    expect(plan1.plan.localMissing).toContain('skill:user:keep')
    expect(plan1.plan.pull).not.toContain('skill:user:keep')
    // Preview never restores or removes anything.
    expect(existsSync(join(b.dsh, 'skills', 'keep'))).toBe(false)
    const removeRemote = await b.engine.sync({ trigger: 'manual', resolutions: { 'skill:user:keep': 'remove-remote' } })
    expect(removeRemote.ok, removeRemote.error).toBe(true)
    expect(removeRemote.plan?.removeRemote).toContain('skill:user:keep')

    // A deletes its local copy of "gone" while the space still has it -> A reports local-missing.
    rmSync(join(a.dsh, 'skills', 'gone'), { recursive: true, force: true })
    const planA = await a.engine.preview()
    expect(planA.plan.localMissing).toContain('skill:user:gone')
    expect(planA.plan.pull).not.toContain('skill:user:gone')

    // "keep" was removed from the space by B; A still has it locally and unchanged -> remoteRemoved.
    const plan2 = await a.engine.preview()
    expect(plan2.plan.remoteRemoved).toContain('skill:user:keep')
    expect(existsSync(join(a.dsh, 'skills', 'keep'))).toBe(true)
  })

  it('syncs MCP rows with portable paths and applies them on the other machine', async () => {
    const patch = `- id: mcp-browse\n  name: '@deepseek-ai/dsh-mcp-client'\n  config:\n    serverName: browse\n    transport: stdio\n    command: '${a.home}/.local/bin/browse.exe'\n    args:\n      - mcp\n- id: agent-default-model\n  name: '@deepseek-ai/dsh-agent-default-model'\n  config:\n    provider: opencode-go\n    model: deepseek-v4.1-flash\n    reasoningEffort: high\n`
    writeFileSync(join(a.dsh, 'profiles', 'desktop', 'cordis.patch.yml'), patch)
    for (const m of [a, b]) update(m, (s) => (s.settings.destination = { type: 'folder', path: space }))
    await a.engine.sync({ trigger: 'manual' })
    const res = await b.engine.sync({ trigger: 'manual' })
    expect(res.ok, res.error).toBe(true)
    const bPatch = readFileSync(join(b.dsh, 'profiles', 'desktop', 'cordis.patch.yml'), 'utf8')
    expect(bPatch).not.toContain(a.home)
    expect(bPatch).toContain(b.home)
    expect(bPatch).toContain('mcp-browse')
    expect(bPatch).toContain('deepseek-v4.1-flash')
  })

  it('keeps the credentials vault locked until the passphrase is supplied on a new machine', async () => {
    const secret = 'sk-test-0123456789'
    writeFileSync(join(a.dsh, '.credentials.yaml'), `version: 1\nrecords:\n  test-key:\n    kind: api-key\n    ref: TEST_KEY\n    value: ${secret}\n`)
    // Encrypt with the same flow the scanner uses so A's cached envelope is deterministic.
    const files = collectSecretFiles({ dshHome: a.dsh, home: a.home })
    const envelope = encryptVault(vaultPlaintext(files), 'correct horse battery staple')
    const dataDir = join(a.dsh, 'data', 'dsh-sync-helper')
    writeVaultCache(dataDir, sha256Hex(vaultPlaintext(files)), envelope)
    const setPassA = (a as unknown as { setPassphrase: (v: string | null) => void }).setPassphrase
    for (const m of [a, b]) {
      update(m, (s) => {
        s.settings.destination = { type: 'folder', path: space }
        s.settings.categories.credentials = true
        s.settings.credentials.enabled = true
      })
    }
    setPassA('correct horse battery staple')
    const resA = await a.engine.sync({ trigger: 'manual' })
    expect(resA.ok, resA.error).toBe(true)
    expect(resA.pushed).toContain('credentials:vault')

    // B has no passphrase yet: item stays pending, nothing is written.
    const planB = await b.engine.preview()
    expect(planB.plan.pendingUnlock).toContain('credentials:vault')
    expect(planB.plan.pull).not.toContain('credentials:vault')
    const resB = await b.engine.sync({ trigger: 'manual' })
    expect(resB.pulled).not.toContain('credentials:vault')
    expect(existsSync(join(b.dsh, '.credentials.yaml'))).toBe(false)

    const setPassB = (b as unknown as { setPassphrase: (v: string | null) => void }).setPassphrase
    setPassB('wrong passphrase')
    const wrong = await b.engine.sync({ trigger: 'manual' })
    expect(wrong.pulled ?? []).not.toContain('credentials:vault')
    expect(wrong.ok).toBe(false)

    setPassB('correct horse battery staple')
    const good = await b.engine.sync({ trigger: 'manual' })
    expect(good.ok, good.error).toBe(true)
    expect(good.pulled).toContain('credentials:vault')
    expect(readFileSync(join(b.dsh, '.credentials.yaml'), 'utf8')).toContain(secret)

    // Re-scan reuses the cached ciphertext: no further push.
    const settled = await b.engine.sync({ trigger: 'manual' })
    expect(settled.pushed).toEqual([])
    expect(settled.pulled).toEqual([])
  })
})
