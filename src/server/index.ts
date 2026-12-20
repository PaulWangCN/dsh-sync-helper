import { existsSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import type { InventoryItem, LocalState, SyncTrigger, TestDestinationResponse } from '../core/types.js'
import { decryptVault, readVaultCache, collectSecretFiles, type VaultEnvelope } from './vault.js'
import { describeDestination, PLUGIN_VERSION, SyncEngine } from './engine.js'
import { resolvePathContext, type PathContext } from './paths.js'
import { scanLocal } from './scan/index.js'
import { normalizeDestination, normalizeState, StateStore } from './state.js'
import type { ResolutionChoice } from '../core/types.js'

export const name = 'dsh-sync-helper'
export const inject = [] as string[]

const ROUTE_BASE = '/dsh-sync-helper'
const MAX_BODY = 64 * 1024
const CSRF_HEADER = 'x-dsh-sync-helper'

interface RouteContext {
  inject?(services: string[], callback: (scope: { webServer: { register(route: unknown): () => void }; effect(callback: () => () => void, label?: string): void }) => void): void
  effect(callback: () => () => void, label?: string): void
  get?(name: string): unknown
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  const text = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.end(text)
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolveBody, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(new Error('request body is too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8').trim()
      if (!text) {
        resolveBody({})
        return
      }
      try {
        const parsed = JSON.parse(text) as unknown
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) resolveBody(parsed as Record<string, unknown>)
        else reject(new Error('request body must be a JSON object'))
      } catch {
        reject(new Error('request body is not valid JSON'))
      }
    })
    req.on('error', reject)
  })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hostOf(url: string | undefined): string | null {
  if (!url) return null
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return null
  }
}

/**
 * Defence in depth on top of the host's own route authorisation: only loopback
 * Host headers and same-origin browser requests are accepted, and every write
 * must carry our custom header (which cross-origin forms cannot set).
 */
function allowed(req: IncomingMessage, write: boolean): boolean {
  const host = (req.headers.host ?? '').toLowerCase()
  const hostname = host.replace(/:\d+$/, '')
  if (!['127.0.0.1', 'localhost', '[::1]', '::1'].includes(hostname)) return false
  const remote = req.socket.remoteAddress ?? ''
  if (remote && !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remote)) return false
  const site = String(req.headers['sec-fetch-site'] ?? '')
  if (site === 'cross-site') return false
  const origin = hostOf(req.headers.origin as string | undefined)
  if (origin && origin !== hostname.replace(/^\[|\]$/g, '') && origin !== 'localhost') return false
  if (write) {
    if (String(req.headers[CSRF_HEADER] ?? '') !== '1') return false
    const type = String(req.headers['content-type'] ?? '')
    if (!type.toLowerCase().includes('application/json')) return false
  }
  return true
}

interface ServerState {
  pathCtx: PathContext
  store: StateStore
  engine: SyncEngine
  activeProfile: string
  passphrase: string | null
  lastAutoAttemptAt: string | null
  timer: ReturnType<typeof setInterval> | null
}

function effectiveProfilesList(engine: SyncEngine): { profiles: string[]; settings: LocalState['settings'] } {
  const state = engine.stateStore.load()
  return { profiles: engine.effectiveProfiles(state.settings), settings: state.settings }
}

function buildInventory(st: ServerState): InventoryItem[] {
  const state = st.store.load()
  const profiles = st.engine.effectiveProfiles(state.settings)
  const scan = st.engine.scanLocal(state, profiles)
  return scan.items
    .map((item) => ({
      id: item.id,
      category: item.category,
      name: item.name,
      hash: item.hash,
      size: item.bytes.length,
      meta: item.meta,
      localOnly: state.prefs[item.id]?.localOnly === true,
      fieldOverrides: state.prefs[item.id]?.fieldOverrides ?? {},
      origin: 'local' as const,
      localHash: item.hash,
      originPath: item.originPath,
    }))
    .sort((a, b) => (a.category === b.category ? a.name.localeCompare(b.name) : a.category.localeCompare(b.category)))
}

function computeNextRun(state: LocalState, now: Date, lastAttemptAt: string | null): string | null {
  const auto = state.settings.autoSync
  if (!auto.enabled || !state.settings.destination) return null
  const candidates: number[] = []
  const last = lastAttemptAt ? Date.parse(lastAttemptAt) : NaN
  if (auto.everyMinutes && auto.everyMinutes >= 1) {
    const base = Number.isFinite(last) ? last : now.getTime()
    candidates.push(base + auto.everyMinutes * 60_000)
  }
  for (const time of auto.dailyTimes) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(time)
    if (!m) continue
    const next = new Date(now)
    next.setHours(Number(m[1]), Number(m[2]), 0, 0)
    if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1)
    // If a daily slot already ran in the last 2 minutes, aim for the next day's slot.
    if (Number.isFinite(last) && last >= next.getTime() - 2 * 60_000 && last <= next.getTime() + 60_000) next.setDate(next.getDate() + 1)
    candidates.push(next.getTime())
  }
  if (candidates.length === 0) return null
  return new Date(Math.min(...candidates)).toISOString()
}

function autoDue(state: LocalState, now: Date, lastAttemptAt: string | null): boolean {
  const auto = state.settings.autoSync
  if (!auto.enabled || !state.settings.destination) return false
  const last = lastAttemptAt ? Date.parse(lastAttemptAt) : NaN
  const nowMs = now.getTime()
  if (auto.everyMinutes && auto.everyMinutes >= 1) {
    if (!Number.isFinite(last) || nowMs - last >= auto.everyMinutes * 60_000) return true
  }
  for (const time of auto.dailyTimes) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(time)
    if (!m) continue
    const slot = new Date(now)
    slot.setHours(Number(m[1]), Number(m[2]), 0, 0)
    // Fire when we are inside the scheduled minute (or up to 2 minutes late after a sleep).
    if (nowMs >= slot.getTime() && nowMs <= slot.getTime() + 2 * 60_000) {
      if (!Number.isFinite(last) || last < slot.getTime()) return true
    }
  }
  return false
}

export function apply(ctx: unknown, _config: unknown = {}): void {
  const host = ctx as RouteContext & { on?: (event: string, cb: () => void) => void }
  const pathCtx = resolvePathContext()
  let activeProfile = process.env.DSH_PROFILE?.trim() || 'desktop'
  try {
    const profileCtx = host.get?.('profileContext') as { profile?: string; name?: string; id?: string } | undefined
    if (profileCtx) activeProfile = profileCtx.profile ?? profileCtx.name ?? profileCtx.id ?? activeProfile
  } catch {
    /* optional host service */
  }
  const dataDir = join(pathCtx.dshHome, 'data', 'dsh-sync-helper')
  const store = new StateStore(dataDir)
  const engine = new SyncEngine({
    pathCtx,
    stateStore: store,
    activeProfile,
    getPassphrase: () => st.passphrase,
  })

  const st: ServerState = {
    pathCtx,
    store,
    engine,
    activeProfile,
    passphrase: null,
    lastAutoAttemptAt: null,
    timer: null,
  }

  // ------------------------------------------------------------------
  // Auto sync loop (only while DSH / this plugin is running)
  // ------------------------------------------------------------------
  const runAuto = async (trigger: SyncTrigger): Promise<void> => {
    const state = st.store.load()
    if (!state.settings.autoSync.enabled || !state.settings.destination) return
    if (engine.running) return
    if (!state.baseline) return // first sync of a machine is always explicit
    if (!state.settings.autoSync.autoApplyLowRisk) return // auto sync disabled until the user allows low-risk auto apply
    st.lastAutoAttemptAt = new Date().toISOString()
    try {
      await engine.sync({ trigger, lowRiskOnly: true })
    } catch {
      /* recorded in history */
    }
  }
  const tick = (): void => {
    const state = st.store.load()
    if (autoDue(state, new Date(), st.lastAutoAttemptAt)) void runAuto('auto')
  }

  // ------------------------------------------------------------------
  // Routes
  // ------------------------------------------------------------------
  type Handler = (input: { body: Record<string, unknown>; url: URL; req: IncomingMessage; res: ServerResponse }) => Promise<unknown> | unknown

  const buildRoute = (method: 'GET' | 'POST', path: string, handler: Handler): unknown => {
    return {
      kind: 'exact',
      path: `${ROUTE_BASE}${path}`,
      handler: async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
        const write = method === 'POST'
        try {
          if (!allowed(req, write)) {
            sendJson(res, 403, { ok: false, error: 'forbidden' })
            return
          }
          if ((req.method ?? 'GET').toUpperCase() !== method) {
            res.setHeader('allow', method)
            sendJson(res, 405, { ok: false, error: 'method not allowed' })
            return
          }
          const url = new URL(req.url ?? '/', 'http://127.0.0.1')
          let body: Record<string, unknown> = {}
          if (write) {
            try {
              body = await readJsonBody(req)
            } catch (error) {
              sendJson(res, 400, { ok: false, error: (error as Error).message })
              return
            }
          }
          const result = await handler({ body, url, req, res })
          if (!res.writableEnded) sendJson(res, 200, result)
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error)
          const code = (error as { code?: string }).code ?? 'INTERNAL'
          if (!res.writableEnded) sendJson(res, code === 'CORRUPT_SPACE' || code === 'INVALID_DEST' ? 400 : 500, { ok: false, code, error: message })
        }
      },
    }
  }

  const routes: unknown[] = []
  const add = (method: 'GET' | 'POST', path: string, handler: Handler): void => {
    routes.push(buildRoute(method, path, handler))
  }

  add('GET', '/status', async () => {
    const state = st.store.load()
    const { profiles } = effectiveProfilesList(engine)
    const vaultEnabled = state.settings.categories.credentials === true && state.settings.credentials.enabled === true
    const lastSync = state.history.length > 0 ? state.history[state.history.length - 1] : undefined
    const localHasSecrets = collectSecretFiles(pathCtx).length > 0
    const pendingUnlock = vaultEnabled && st.passphrase === null && localHasSecrets && state.baseline !== undefined
    const status = {
      ok: true as const,
      version: PLUGIN_VERSION,
      device: { id: state.deviceId, name: state.deviceName, platform: `${process.platform}-${process.arch}` },
      dsh: { home: pathCtx.dshHome, activeProfile },
      profiles,
      settings: state.settings,
      state: {
        hasBaseline: Boolean(state.baseline),
        ...(state.baseline ? { baseline: { spaceId: state.baseline.spaceId, revision: state.baseline.revision, syncedAt: state.baseline.syncedAt, destinationKey: state.baseline.destinationKey } } : {}),
        ...(lastSync ? { lastSync } : {}),
        running: engine.running,
        nextRunAt: computeNextRun(state, new Date(), st.lastAutoAttemptAt),
        lastError: lastSync && !lastSync.ok ? (lastSync.error ?? null) : null,
        pendingUnlock,
        vault: { exists: vaultEnabled, unlocked: st.passphrase !== null },
      },
      generatedAt: new Date().toISOString(),
    }
    return status
  })

  add('GET', '/inventory', () => {
    const state = st.store.load()
    const { profiles } = effectiveProfilesList(engine)
    const scan = scanLocal({ pathCtx, profiles, settings: state.settings, passphrase: st.passphrase, dataDir })
    const items = buildInventory(st)
    return { ok: true, items, counts: scan.counts, issues: scan.issues }
  })

  add('GET', '/history', () => {
    const state = st.store.load()
    return { ok: true, history: state.history }
  })

  add('POST', '/settings', ({ body }) => {
    const current = st.store.load()
    const next = normalizeState({ ...current, settings: { ...current.settings, ...(isRecord(body.settings) ? body.settings : body) } as LocalState['settings'] }, () => new Date())
    next.deviceId = current.deviceId
    next.deviceName = current.deviceName
    next.createdAt = current.createdAt
    next.baseline = current.baseline
    next.prefs = current.prefs
    // Keep the baseline valid only if the destination and space still match.
    st.store.save(next)
    return { ok: true, settings: next.settings }
  })

  add('POST', '/destination/test', async ({ body }) => {
    const destination = normalizeDestination(body.destination)
    if (!destination) return { ok: false, error: 'invalid destination' } satisfies TestDestinationResponse
    return engine.testDestination(destination)
  })

  add('GET', '/plan', async () => {
    try {
      return await engine.preview({ passphrase: st.passphrase })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      const code = (error as { code?: string }).code ?? 'PREVIEW_FAILED'
      return { ok: false, code, error: message }
    }
  })

  add('POST', '/sync', async ({ body }) => {
    const trigger: SyncTrigger = body.trigger === 'auto' ? 'auto' : 'manual'
    const resolutions: Record<string, ResolutionChoice> = {}
    if (isRecord(body.resolutions)) {
      const allowedChoices = ['local', 'remote', 'both', 'restore', 'remove-local', 'remove-remote', 'keep-local-only']
      for (const [id, choice] of Object.entries(body.resolutions)) {
        if (typeof choice === 'string' && allowedChoices.includes(choice)) resolutions[id] = choice as ResolutionChoice
      }
    }
    const keepLocal = Array.isArray(body.firstConnectKeepLocal) ? body.firstConnectKeepLocal.filter((v): v is string => typeof v === 'string') : undefined
    return engine.sync({ trigger, resolutions, firstConnectKeepLocal: keepLocal, passphrase: st.passphrase })
  })

  add('POST', '/items/update', ({ body }) => {
    const id = typeof body.id === 'string' ? body.id : ''
    if (!id || id.length > 512) return { ok: false, error: 'invalid item id' }
    const state = st.store.load()
    const prefs = { ...(state.prefs[id] ?? {}) }
    if (typeof body.localOnly === 'boolean') {
      if (body.localOnly) prefs.localOnly = true
      else delete prefs.localOnly
    }
    if (isRecord(body.fieldOverrides)) prefs.fieldOverrides = body.fieldOverrides
    else if (body.fieldOverrides === null) delete prefs.fieldOverrides
    if (Object.keys(prefs).length === 0) delete state.prefs[id]
    else state.prefs[id] = prefs
    st.store.save(state)
    return { ok: true, prefs: state.prefs[id] ?? {} }
  })

  add('POST', '/vault/unlock', async ({ body }) => {
    const passphrase = typeof body.passphrase === 'string' ? body.passphrase : ''
    if (!passphrase) return { ok: false, error: 'passphrase is required' }
    // If we already have a cached envelope, verify the passphrase against it before remembering it.
    const cached = readVaultCache(dataDir)
    if (cached) {
      try {
        decryptVault(cached.envelope as VaultEnvelope, passphrase)
      } catch {
        await new Promise((r) => setTimeout(r, 400))
        return { ok: false, error: 'wrong passphrase' }
      }
    }
    st.passphrase = passphrase
    return { ok: true, unlocked: true }
  })

  add('POST', '/vault/lock', () => {
    st.passphrase = null
    return { ok: true, unlocked: false }
  })

  add('POST', '/device', ({ body }) => {
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : ''
    if (!name) return { ok: false, error: 'device name is required' }
    const state = st.store.load()
    state.deviceName = name
    st.store.save(state)
    return { ok: true, name }
  })

  add('POST', '/auto/run', async () => {
    const state = st.store.load()
    if (!state.settings.autoSync.enabled) return { ok: false, error: 'auto sync is disabled' }
    await runAuto('auto')
    const after = st.store.load()
    const last = after.history[after.history.length - 1]
    return { ok: true, record: last }
  })

  // Register routes on the host web server once the optional service is ready,
  // and dispose them when the plugin unloads. Accessing ctx.webServer outside an
  // injected scope throws in cordis, so the registration must live in inject().
  if (typeof host.inject === 'function') {
    host.inject(['webServer'], (scope) => {
      scope.effect(() => {
        const disposers = routes.map((route) => scope.webServer.register(route))
        return () => {
          for (const dispose of disposers) {
            try {
              dispose()
            } catch {
              /* already disposed */
            }
          }
        }
      }, 'dsh-sync-helper: routes')
    })
  }

  // Scheduler lifecycle.
  host.effect(() => {
    const startup = setTimeout(() => {
      const state = st.store.load()
      if (state.settings.autoSync.enabled && state.settings.autoSync.onStartup) void runAuto('startup')
    }, 6000)
    st.timer = setInterval(tick, 20_000)
    if (typeof (st.timer as { unref?: () => void }).unref === 'function') (st.timer as { unref: () => void }).unref()
    return () => {
      clearTimeout(startup)
      if (st.timer) clearInterval(st.timer)
      st.timer = null
      const state = st.store.load()
      if (state.settings.autoSync.enabled && state.settings.autoSync.onExit && state.baseline) {
        void engine.sync({ trigger: 'exit', lowRiskOnly: true }).catch(() => undefined)
      }
    }
  }, 'dsh-sync-helper: scheduler')
}
