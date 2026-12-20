import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  ConflictEntry,
  HistoryResponse,
  InventoryItem,
  LocalState,
  PlanResponse,
  ResolutionChoice,
  StatusResponse,
  SyncCategory,
  SyncRecord,
  SyncResponse,
  SyncSettings,
  TestDestinationResponse,
} from '../core/types.js'
import { dictionaries, NS } from './i18n.js'
import { ensureStyles } from './styles.js'

export const name = 'dsh-sync-helper'
export const inject = ['slots', 'locale']

type Translate = (key: string, params?: Record<string, string | number>) => string

const API = '/dsh-sync-helper'

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { credentials: 'same-origin', headers: { accept: 'application/json' } })
  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    /* non-JSON */
  }
  if (!res.ok) {
    const message = (data as { error?: string } | null)?.error ?? `HTTP ${res.status}`
    throw new Error(message)
  }
  return data as T
}

async function postJson<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json', 'x-dsh-sync-helper': '1', accept: 'application/json' },
    body: JSON.stringify(body),
  })
  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    /* non-JSON */
  }
  if (!res.ok) {
    const message = (data as { error?: string } | null)?.error ?? `HTTP ${res.status}`
    throw new Error(message)
  }
  return data as T
}

const CATEGORY_KEYS: SyncCategory[] = ['plugins', 'skills', 'skillState', 'mcp', 'agents', 'settings', 'memory', 'pluginData', 'credentials']

function formatTime(iso: string | undefined | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString(undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

/* ------------------------------------------------------------------ */
/* Icons (inline SVG, stroke inherits currentColor)                    */
/* ------------------------------------------------------------------ */

type IconName = 'sync' | 'folder' | 'branch' | 'key' | 'clock' | 'alert' | 'check' | 'x' | 'plus' | 'trash' | 'package' | 'bolt' | 'lock' | 'unlock' | 'refresh' | 'cloud' | 'spark'

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (name) {
    case 'sync':
      return (
        <svg {...common}>
          <path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4" />
          <path d="M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4" />
        </svg>
      )
    case 'refresh':
      return (
        <svg {...common}>
          <path d="M21 12a9 9 0 1 1-2.64-6.36" />
          <path d="M21 3v6h-6" />
        </svg>
      )
    case 'folder':
      return (
        <svg {...common}>
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
        </svg>
      )
    case 'branch':
      return (
        <svg {...common}>
          <circle cx="6" cy="5" r="2.2" />
          <circle cx="6" cy="19" r="2.2" />
          <circle cx="18" cy="9" r="2.2" />
          <path d="M6 7.2v9.6M18 11.2c0 3-3 3.6-6 3.8-3 .2-6 .6-6 1.8" />
        </svg>
      )
    case 'key':
      return (
        <svg {...common}>
          <circle cx="8" cy="15" r="4" />
          <path d="m11 12 9-9M17 6l3 3M14 9l2 2" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.2 2" />
        </svg>
      )
    case 'alert':
      return (
        <svg {...common}>
          <path d="M12 3.5 2.8 19.5h18.4Z" />
          <path d="M12 9.5v4.5M12 17h.01" />
        </svg>
      )
    case 'check':
      return (
        <svg {...common}>
          <path d="m4.5 12.5 5 5 10-11" />
        </svg>
      )
    case 'x':
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      )
    case 'trash':
      return (
        <svg {...common}>
          <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" />
        </svg>
      )
    case 'package':
      return (
        <svg {...common}>
          <path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9Z" />
          <path d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9" />
        </svg>
      )
    case 'bolt':
      return (
        <svg {...common}>
          <path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12Z" />
        </svg>
      )
    case 'lock':
      return (
        <svg {...common}>
          <rect x="4.5" y="10.5" width="15" height="10" rx="2.2" />
          <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5" />
        </svg>
      )
    case 'unlock':
      return (
        <svg {...common}>
          <rect x="4.5" y="10.5" width="15" height="10" rx="2.2" />
          <path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7M12 14.5v2.5" />
        </svg>
      )
    case 'cloud':
      return (
        <svg {...common}>
          <path d="M7 18.5a4.5 4.5 0 0 1-.8-8.93A6 6 0 0 1 17.8 8.6 4.75 4.75 0 0 1 17 18.5Z" />
        </svg>
      )
    case 'spark':
    default:
      return (
        <svg {...common}>
          <path d="M12 3.5 14 9l5.5 2-5.5 2-2 5.5-2-5.5L4.5 11 10 9Z" />
          <path d="M19 16.5 19.8 19l2.5.8-2.5.8L19 23l-.8-2.4-2.5-.8 2.5-.8Z" />
        </svg>
      )
  }
}

function SyncMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7.5 9.2A5.6 5.6 0 0 1 17 7.4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M17.4 3.9v3.9h-3.9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.5 14.8A5.6 5.6 0 0 1 7 16.6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M6.6 20.1v-3.9h3.9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="1.7" fill="currentColor" />
    </svg>
  )
}

function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (next: boolean) => void; label: React.ReactNode; disabled?: boolean }) {
  return (
    <label className="sh-switch" style={disabled ? { opacity: 0.6 } : undefined}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="sh-switch-track" />
      <span>{label}</span>
    </label>
  )
}

/* ------------------------------------------------------------------ */
/* Plan modal                                                          */
/* ------------------------------------------------------------------ */

function choicesForConflict(c: ConflictEntry): ResolutionChoice[] {
  switch (c.kind) {
    case 'first-connect-different':
    case 'both-modified':
    case 'local-only-different':
      return c.category === 'skill' ? ['local', 'remote', 'both'] : ['local', 'remote']
    case 'local-missing-remote-modified':
      return ['restore', 'remove-remote']
    case 'local-modified-remote-removed':
      return ['local', 'remove-local', 'keep-local-only']
    default:
      return []
  }
}

const LOCAL_ONLY_FROM_REMOTE_REMOVED = (id: string, category: string): ResolutionChoice[] =>
  category === 'skill' || id.startsWith('skill:') ? ['local', 'remove-local', 'keep-local-only'] : ['local', 'remove-local']

interface PlanModalProps {
  tr: Translate
  plan: PlanResponse | null
  loading: boolean
  error: string | null
  labelOf: (id: string) => string
  onClose: () => void
  onReload: () => void
  onSynced: () => void
}

function PlanModal({ tr, plan, loading, error, labelOf, onClose, onReload, onSynced }: PlanModalProps) {
  const [resolutions, setResolutions] = useState<Record<string, ResolutionChoice>>({})
  const [keepLocal, setKeepLocal] = useState<Set<string>>(new Set())
  const [syncing, setSyncing] = useState(false)
  const [result, setResult] = useState<SyncResponse | null>(null)

  useEffect(() => {
    setResolutions({})
    setKeepLocal(new Set())
    setResult(null)
  }, [plan?.revisionAtPlan, plan?.firstConnect])

  const choose = (id: string, choice: ResolutionChoice): void => {
    setResolutions((prev) => {
      const next = { ...prev }
      if (next[id] === choice) delete next[id]
      else next[id] = choice
      return next
    })
  }

  const runSync = async (): Promise<void> => {
    setSyncing(true)
    try {
      const res = await postJson<SyncResponse>('/sync', {
        resolutions,
        firstConnectKeepLocal: [...keepLocal],
      })
      setResult(res)
      onSynced()
    } catch (err) {
      setResult({ ok: false, error: (err as Error).message })
    } finally {
      setSyncing(false)
    }
  }

  const p = plan?.plan
  const summary = plan?.summary
  const firstConnectEmpty = Boolean(plan?.firstConnect && p && p.push.length > 0 && p.pull.length === 0 && (p.conflicts.length === 0))

  const pendingCount = p
    ? Object.keys(resolutions).length + p.both.filter((id) => resolutions[id] === 'both').length
    : 0
  const changes = p ? p.push.length + p.pull.length + p.removeLocal.length + p.removeRemote.length + keepLocal.size + p.both.filter((id) => resolutions[id] === 'both').length : 0

  const listOf = (ids: string[], limit = 60) => (
    <div className="sh-list sh-scroll">
      {ids.slice(0, limit).map((id) => (
        <div className="sh-list-item" key={id}>
          <span className="sh-chip" data-cat={id.split(':')[0] === 'skillstate' ? 'skillState' : id.split(':')[0] === 'data' ? 'data' : id.split(':')[0] === 'plugin' ? 'plugins' : id.split(':')[0] === 'skill' ? 'skills' : id.split(':')[0] === 'credential' ? 'credentials' : id.split(':')[0]}>
            {id.split(':')[0]}
          </span>
          <span className="sh-item-name" title={id}>{labelOf(id)}</span>
        </div>
      ))}
      {ids.length > limit ? <div className="sh-list-item"><span className="sh-muted">+{ids.length - limit}</span></div> : null}
    </div>
  )

  return (
    <div className="sh-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && !syncing) onClose() }}>
      <div className="sh-modal" role="dialog" aria-modal="true">
        <div className="sh-modal-head">
          <div className="sh-modal-title"><span className="sh-ico"><Icon name="sync" size={18} /></span>{tr('plan.title')}</div>
          <button className="sh-btn sh-btn-ghost sh-btn-sm" onClick={onClose} disabled={syncing} aria-label={tr('btn.close')}><Icon name="x" size={15} /></button>
        </div>
        <div className="sh-modal-body">
          {result ? (
            <SyncResult tr={tr} result={result} onClose={onClose} />
          ) : loading ? (
            <div className="sh-empty"><span className="sh-spinner" /> {tr('plan.loading')}</div>
          ) : error ? (
            <div className="sh-inline-note" data-tone="danger"><Icon name="alert" size={15} /> <span>{error}</span></div>
          ) : !plan || !p || !summary ? (
            <div className="sh-empty">{tr('common.error')}</div>
          ) : (
            <>
              {plan.firstConnect ? (
                <div className="sh-inline-note"><Icon name="spark" size={15} /><span>{firstConnectEmpty ? `${tr('plan.firstConnectEmpty').replace('n', String(p.push.length))}` : tr('plan.firstConnectExisting')}</span></div>
              ) : null}
              <div className="sh-stat-grid">
                <div className="sh-stat" data-tone="brand"><div className="sh-stat-num">{summary.push + p.both.length}</div><div className="sh-stat-label">{tr('plan.summary.push')}</div></div>
                <div className="sh-stat" data-tone="ok"><div className="sh-stat-num">{summary.pull}</div><div className="sh-stat-label">{tr('plan.summary.pull')}</div></div>
                <div className="sh-stat" data-tone={summary.conflicts > 0 ? 'danger' : undefined}><div className="sh-stat-num">{summary.conflicts}</div><div className="sh-stat-label">{tr('plan.summary.conflicts')}</div></div>
                <div className="sh-stat" data-tone={summary.firstConnectCandidates > 0 ? 'warn' : undefined}><div className="sh-stat-num">{summary.firstConnectCandidates}</div><div className="sh-stat-label">{tr('plan.summary.candidates')}</div></div>
                <div className="sh-stat"><div className="sh-stat-num">{summary.localMissing}</div><div className="sh-stat-label">{tr('plan.summary.localMissing')}</div></div>
                <div className="sh-stat"><div className="sh-stat-num">{summary.remoteRemoved}</div><div className="sh-stat-label">{tr('plan.summary.remoteRemoved')}</div></div>
                <div className="sh-stat"><div className="sh-stat-num">{summary.inSync}</div><div className="sh-stat-label">{tr('plan.summary.inSync')}</div></div>
              </div>

              {p.conflicts.length > 0 ? (
                <div>
                  <h4 className="sh-section-title"><span className="sh-ico" style={{ color: 'var(--sh-danger)' }}><Icon name="alert" size={14} /></span>{tr('plan.conflicts')}</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {p.conflicts.map((c) => (
                      <div className="sh-conflict" key={c.id}>
                        <div className="sh-conflict-top">
                          <span className="sh-chip" data-cat={c.category === 'skill' ? 'skills' : c.category === 'skillState' ? 'skillState' : c.category === 'plugin' ? 'plugins' : c.category === 'data' ? 'data' : c.category === 'credentials' ? 'credentials' : c.category === 'mcp' ? 'mcp' : c.category === 'agent' ? 'agent' : 'setting'}>{c.category}</span>
                          <span className="sh-conflict-name">{c.name}</span>
                          <span className="sh-pill" data-tone="warn">{tr(`kind.${c.kind}`)}</span>
                        </div>
                        <div className="sh-row sh-muted" style={{ gap: 14 }}>
                          {c.localHash ? <span className="sh-mono">{tr('plan.conflictLocal')}: {c.localHash.slice(0, 10)}</span> : null}
                          {c.remoteHash ? <span className="sh-mono">{tr('plan.conflictRemote')}: {c.remoteHash.slice(0, 10)}</span> : null}
                        </div>
                        <div className="sh-choice-row">
                          {choicesForConflict(c).map((choice) => (
                            <button key={choice} className="sh-choice" data-selected={resolutions[c.id] === choice} onClick={() => choose(c.id, choice)}>{tr(`choice.${choice}`)}</button>
                          ))}
                        </div>
                        {resolutions[c.id] === 'both' ? <span className="sh-muted">{tr('choice.both')}: {tr('plan.conflictLocal')} → {c.name}-local-{(c.localHash ?? '').slice(0, 6)}</span> : null}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {p.firstConnectCandidates.length > 0 ? (
                <div>
                  <h4 className="sh-section-title"><span className="sh-ico" style={{ color: 'var(--sh-warn)' }}><Icon name="spark" size={14} /></span>{tr('plan.candidates')}</h4>
                  <div className="sh-list sh-scroll">
                    {p.firstConnectCandidates.map((id) => (
                      <div className="sh-list-item" key={id}>
                        <input className="sh-checkbox" type="checkbox" checked={keepLocal.has(id)} onChange={(e) => {
                          setKeepLocal((prev) => {
                            const next = new Set(prev)
                            if (e.target.checked) next.add(id)
                            else next.delete(id)
                            return next
                          })
                        }} />
                        <span className="sh-item-name sh-grow" title={id}>{labelOf(id)}</span>
                        <span className="sh-muted">{tr('plan.candidateAdd')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {p.localMissing.length > 0 ? (
                <div>
                  <h4 className="sh-section-title">{tr('plan.missing')}</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {p.localMissing.map((id) => (
                      <div className="sh-list" key={id}>
                        <div className="sh-list-item" style={{ flexWrap: 'wrap' }}>
                          <span className="sh-item-name sh-grow" title={id}>{labelOf(id)}</span>
                          <div className="sh-choice-row">
                            {(['restore', 'remove-remote'] as ResolutionChoice[]).map((choice) => (
                              <button key={choice} className="sh-choice" data-selected={resolutions[id] === choice} onClick={() => choose(id, choice)}>{tr(`choice.${choice}`)}</button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {p.remoteRemoved.length > 0 ? (
                <div>
                  <h4 className="sh-section-title">{tr('plan.removed')}</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {p.remoteRemoved.map((id) => (
                      <div className="sh-list" key={id}>
                        <div className="sh-list-item" style={{ flexWrap: 'wrap' }}>
                          <span className="sh-item-name sh-grow" title={id}>{labelOf(id)}</span>
                          <div className="sh-choice-row">
                            {LOCAL_ONLY_FROM_REMOTE_REMOVED(id, '').map((choice) => (
                              <button key={choice} className="sh-choice" data-selected={resolutions[id] === choice} onClick={() => choose(id, choice)}>{tr(`choice.${choice}`)}</button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {p.pendingUnlock.length > 0 ? (
                <div className="sh-inline-note" data-tone="warn"><Icon name="lock" size={15} /><span>{tr('plan.pendingUnlock')}: {p.pendingUnlock.map(labelOf).join(', ')}</span></div>
              ) : null}

              {p.push.length > 0 ? (
                <details open={p.push.length <= 8}>
                  <summary>{tr('plan.pushList')} · {p.push.length}</summary>
                  <div style={{ marginTop: 8 }}>{listOf(p.push)}</div>
                </details>
              ) : null}
              {p.pull.length > 0 ? (
                <details open={p.pull.length <= 8}>
                  <summary>{tr('plan.pullList')} · {p.pull.length}</summary>
                  <div style={{ marginTop: 8 }}>{listOf(p.pull)}</div>
                </details>
              ) : null}
              {changes === 0 && p.conflicts.length === 0 && p.localMissing.length === 0 && p.remoteRemoved.length === 0 && p.pendingUnlock.length === 0 ? (
                <div className="sh-inline-note"><Icon name="check" size={15} /><span>{tr('plan.noChanges')}</span></div>
              ) : null}
            </>
          )}
        </div>
        <div className="sh-modal-foot">
          {result ? (
            <>
              <button className="sh-btn sh-btn-ghost" onClick={onReload} disabled={syncing}>{tr('btn.refresh')}</button>
              <button className="sh-btn sh-btn-primary" onClick={onClose}>{tr('btn.close')}</button>
            </>
          ) : (
            <>
              <span className="sh-muted sh-grow" style={{ textAlign: 'left' }}>{tr('footer.text')}</span>
              <button className="sh-btn sh-btn-ghost" onClick={onClose} disabled={syncing}>{tr('btn.cancel')}</button>
              <button className="sh-btn sh-btn-ghost" onClick={onReload} disabled={syncing || loading}><Icon name="refresh" size={14} />{tr('btn.refresh')}</button>
              <button className="sh-btn sh-btn-primary" onClick={runSync} disabled={syncing || loading || !p}>
                {syncing ? <><span className="sh-spinner" /> {tr('plan.syncing')}</> : <><Icon name="sync" size={15} />{tr('btn.confirmSync')}</>}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function SyncResult({ tr, result, onClose }: { tr: Translate; result: SyncResponse; onClose: () => void }) {
  const tone = result.ok ? (result.manual && result.manual.length > 0 ? 'warn' : undefined) : 'danger'
  return (
    <>
      <div className="sh-result-banner" data-tone={tone}>
        <span className="sh-ico" style={{ marginTop: 1 }}><Icon name={result.ok ? 'check' : 'alert'} size={18} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="sh-result-title">{result.ok ? (result.manual && result.manual.length > 0 ? tr('plan.syncPartial') : tr('plan.syncDone')) : tr('plan.syncFailed')}</div>
          {result.ok ? <div className="sh-muted">{tr('plan.resultCounts', { pushed: result.pushed?.length ?? 0, pulled: result.pulled?.length ?? 0 })} · r{result.revision ?? 0}</div> : null}
          {result.error ? <div className="sh-muted" style={{ color: 'var(--sh-danger)', marginTop: 3 }}>{result.error}</div> : null}
        </div>
      </div>
      {result.needsRestart ? <div className="sh-inline-note" data-tone="warn"><Icon name="bolt" size={15} /><span>{tr('plan.needsRestart')}</span></div> : null}
      {result.manual && result.manual.length > 0 ? (
        <div>
          <h4 className="sh-section-title">{tr('plan.manualTitle')} · {result.manual.length}</h4>
          <div className="sh-list">
            {result.manual.map((m, i) => (
              <div className="sh-list-item" key={`${m.id}-${i}`} style={{ alignItems: 'flex-start' }}>
                <span className="sh-ico" style={{ color: 'var(--sh-warn)', marginTop: 2 }}><Icon name="alert" size={14} /></span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="sh-item-name">{m.name}</div>
                  <div className="sh-item-sub" style={{ whiteSpace: 'normal' }}>{tr(`plan.reason.${m.reason}`)}</div>
                  {m.hint ? <div className="sh-muted sh-mono" style={{ whiteSpace: 'pre-wrap', marginTop: 3, wordBreak: 'break-word' }}>{m.hint}</div> : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {result.plan && result.plan.conflicts.length > 0 ? (
        <div className="sh-inline-note" data-tone="warn"><Icon name="alert" size={15} /><span>{tr('status.conflicts')} · {result.plan.conflicts.map((c) => c.name).join(', ')}</span></div>
      ) : null}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Main panel                                                          */
/* ------------------------------------------------------------------ */

function makeTr(t: Translate): Translate {
  return (key, params) => {
    let text = ''
    try {
      text = t(key)
    } catch {
      text = ''
    }
    if (!text || text === key) text = (dictionaries.zh as Record<string, string>)[key] ?? key
    if (params) for (const [k, v] of Object.entries(params)) text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v))
    return text
  }
}

function SyncPanel({ t }: { t: Translate }) {
  const tr = useMemo(() => makeTr(t), [t])

  const [status, setStatus] = useState<StatusResponse | null>(null)
  const [settings, setSettings] = useState<SyncSettings | null>(null)
  const settingsRef = useRef<SyncSettings | null>(null)
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [history, setHistory] = useState<SyncRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [fatal, setFatal] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [plan, setPlan] = useState<PlanResponse | null>(null)
  const [planError, setPlanError] = useState<string | null>(null)
  const [planLoading, setPlanLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)

  // Destination editor state
  const [destType, setDestType] = useState<'folder' | 'git'>('folder')
  const [folderPath, setFolderPath] = useState('')
  const [gitUrl, setGitUrl] = useState('')
  const [gitBranch, setGitBranch] = useState('')
  const [testResult, setTestResult] = useState<TestDestinationResponse | null>(null)
  const destInited = useRef(false)

  // Workspace roots / daily time inputs
  const [rootInput, setRootInput] = useState('')
  const [timeInput, setTimeInput] = useState('')
  const [itemFilter, setItemFilter] = useState<string>('all')

  // Vault
  const [vaultPass, setVaultPass] = useState('')
  const [vaultError, setVaultError] = useState<string | null>(null)
  const [vaultBusy, setVaultBusy] = useState(false)

  const saveChain = useRef<Promise<unknown>>(Promise.resolve())
  const loadPlanRef = useRef<() => Promise<void>>(async () => undefined)

  const flash = (msg: string): void => {
    setToast(msg)
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2200)
  }

  const loadPlan = useCallback(async (): Promise<void> => {
    const cur = settingsRef.current
    if (!cur || !cur.destination) {
      setPlan(null)
      setPlanError(null)
      return
    }
    setPlanLoading(true)
    try {
      const res = await getJson<PlanResponse & { ok: boolean; error?: string }>('/plan')
      if (res.ok) {
        setPlan(res)
        setPlanError(null)
      } else {
        setPlan(null)
        setPlanError(res.error ?? 'preview failed')
      }
    } catch (err) {
      setPlan(null)
      setPlanError((err as Error).message)
    } finally {
      setPlanLoading(false)
    }
  }, [])
  loadPlanRef.current = loadPlan

  const refresh = useCallback(async (): Promise<void> => {
    try {
      const [st, inv, hist] = await Promise.all([
        getJson<StatusResponse>('/status'),
        getJson<{ ok: true; items: InventoryItem[] }>('/inventory'),
        getJson<HistoryResponse>('/history'),
      ])
      setStatus(st)
      setSettings((prev) => {
        settingsRef.current = st.settings
        return st.settings
      })
      setInventory(inv.items ?? [])
      setHistory(hist.history ?? [])
      setFatal(null)
      if (!destInited.current) {
        destInited.current = true
        const d = st.settings.destination
        if (d?.type === 'folder') {
          setDestType('folder')
          setFolderPath(d.path)
        } else if (d?.type === 'git') {
          setDestType('git')
          setGitUrl(d.url)
          setGitBranch(d.branch ?? '')
        }
      }
      void loadPlanRef.current()
    } catch (err) {
      setFatal((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const patchSettings = (mutator: (s: SyncSettings) => SyncSettings): void => {
    const cur = settingsRef.current
    if (!cur) return
    const next = mutator(cur)
    settingsRef.current = next
    setSettings(next)
    setTestResult(null)
    saveChain.current = saveChain.current.then(async () => {
      try {
        const payload = settingsRef.current
        if (!payload) return
        await postJson('/settings', { settings: payload })
        const st = await getJson<StatusResponse>('/status')
        // Only adopt the server echo when no newer local edit happened meanwhile.
        if (settingsRef.current === payload) {
          settingsRef.current = st.settings
          setSettings(st.settings)
        }
        setStatus((prev) => (prev ? { ...prev, settings: settingsRef.current ?? prev.settings, profiles: st.profiles, state: st.state } : st))
        void loadPlanRef.current()
      } catch (err) {
        setPlanError((err as Error).message)
        flash((err as Error).message)
      }
    })
  }

  const syncNow = (): void => {
    setModalOpen(true)
    void loadPlan()
  }

  const testDestination = async (): Promise<void> => {
    const destination = destType === 'folder' ? { type: 'folder' as const, path: folderPath.trim() } : { type: 'git' as const, url: gitUrl.trim(), branch: gitBranch.trim() || undefined }
    if (destination.type === 'folder' && !destination.path) return
    if (destination.type === 'git' && !destination.url) return
    setBusy('test')
    setTestResult(null)
    try {
      const res = await postJson<TestDestinationResponse>('/destination/test', { destination })
      setTestResult(res)
    } catch (err) {
      setTestResult({ ok: false, error: (err as Error).message, probe: { reachable: false, label: '', error: (err as Error).message } })
    } finally {
      setBusy(null)
    }
  }

  const saveDestination = async (): Promise<void> => {
    const destination = destType === 'folder' ? { type: 'folder' as const, path: folderPath.trim() } : { type: 'git' as const, url: gitUrl.trim(), branch: gitBranch.trim() || undefined }
    if (destination.type === 'folder' && !destination.path) return
    if (destination.type === 'git' && !destination.url) return
    patchSettings((s) => ({ ...s, destination }))
    setBusy('save')
    try {
      await saveChain.current
      flash(tr('btn.saved'))
      void refresh()
    } finally {
      setBusy(null)
    }
  }

  const toggleLocalOnly = async (item: InventoryItem): Promise<void> => {
    try {
      await postJson('/items/update', { id: item.id, localOnly: !item.localOnly })
      await refresh()
    } catch (err) {
      flash((err as Error).message)
    }
  }

  const unlockVault = async (): Promise<void> => {
    if (!vaultPass) return
    setVaultBusy(true)
    setVaultError(null)
    try {
      const res = await postJson<{ ok: boolean; error?: string }>('/vault/unlock', { passphrase: vaultPass })
      if (!res.ok) {
        setVaultError(res.error ?? tr('vault.wrong'))
      } else {
        setVaultPass('')
        flash(tr('vault.statusUnlocked'))
        await refresh()
      }
    } catch (err) {
      setVaultError((err as Error).message)
    } finally {
      setVaultBusy(false)
    }
  }

  const lockVault = async (): Promise<void> => {
    setVaultBusy(true)
    try {
      await postJson('/vault/lock', {})
      await refresh()
    } catch (err) {
      setVaultError((err as Error).message)
    } finally {
      setVaultBusy(false)
    }
  }

  const addRoot = (): void => {
    const value = rootInput.trim()
    if (!value || !settings) return
    if (settings.workspaceRoots.includes(value)) return
    patchSettings((s) => ({ ...s, workspaceRoots: [...s.workspaceRoots, value] }))
    setRootInput('')
  }

  const addTime = (): void => {
    const value = timeInput.trim()
    if (!/^\d{1,2}:\d{2}$/.test(value)) return
    const [h, m] = value.split(':').map(Number)
    if (h > 23 || m > 59) return
    const normalized = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    if (settings?.autoSync.dailyTimes.includes(normalized)) return
    patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, dailyTimes: [...s.autoSync.dailyTimes, normalized].sort() } }))
    setTimeInput('')
  }

  const catOn = (cat: SyncCategory): boolean => settings?.categories[cat] === true

  const filteredItems = useMemo(() => {
    if (itemFilter === 'all') return inventory
    if (itemFilter === 'localOnly') return inventory.filter((i) => i.localOnly)
    const prefix = itemFilter === 'skills' ? 'skill:' : itemFilter === 'plugins' ? 'plugin:' : itemFilter === 'settings' ? 'setting:' : `${itemFilter}:`
    return inventory.filter((i) => i.id.startsWith(prefix) || (itemFilter === 'data' && i.id.startsWith('data:')) || (itemFilter === 'skills' && i.id.startsWith('skill:')))
  }, [inventory, itemFilter])

  const labelOf = useCallback(
    (id: string): string => {
      const inv = inventory.find((i) => i.id === id)
      if (inv) return inv.name
      const planItem =
        plan?.plan.conflicts.find((c) => c.id === id) ??
        null
      if (planItem) return planItem.name
      if (id.startsWith('skill:user:')) return id.slice('skill:user:'.length)
      if (id.startsWith('skillstate:')) return id.slice('skillstate:'.length)
      if (id.startsWith('credentials:')) return 'vault'
      const parts = id.split(':')
      return parts[parts.length - 1] || id
    },
    [inventory, plan],
  )

  const modalPlan = modalOpen ? plan : null
  const last = status?.state.lastSync
  const running = status?.state.running === true
  const hasDest = Boolean(settings?.destination)
  const conflictsCount = status?.state.lastSync?.conflicts ?? 0
  const hasError = status?.state.lastError

  let statusText = tr('status.notConfigured')
  let statusTone: 'ok' | 'warn' | 'danger' | 'idle' | 'running' = 'idle'
  if (running) {
    statusText = tr('status.syncing')
    statusTone = 'running'
  } else if (status?.state.pendingUnlock) {
    statusText = tr('vault.statusLocked')
    statusTone = 'warn'
  } else if (hasError) {
    statusText = tr('status.error')
    statusTone = 'danger'
  } else if (planError) {
    statusText = planError
    statusTone = 'warn'
  } else if (hasDest) {
    statusText = conflictsCount > 0 || (plan && plan.plan.conflicts.length > 0) ? tr('status.conflicts') : tr('status.ready')
    statusTone = statusText === tr('status.conflicts') ? 'warn' : 'ok'
  }

  const vaultEnabled = settings?.categories.credentials === true && settings?.credentials.enabled === true
  const vaultUnlocked = status?.state.vault?.unlocked === true

  return (
    <div className="sh-root">
      <div className="sh-hero">
        <div className="sh-hero-top">
          <div className="sh-hero-logo"><SyncMark size={26} /></div>
          <div>
            <h1 className="sh-hero-title">{tr('hero.title')}</h1>
            <span className="sh-hero-badge"><Icon name="spark" size={11} />{tr('hero.badge')}</span>
          </div>
        </div>
        <p className="sh-hero-sub">{tr('hero.subtitle')}</p>
        <div className="sh-hero-actions">
          <button className="sh-btn sh-btn-primary" onClick={syncNow} disabled={running || busy === 'test' || loading}>
            <Icon name="sync" size={15} />{tr('btn.syncNow')}
          </button>
          <button className="sh-btn sh-btn-ghost" onClick={() => void refresh()} disabled={loading}>
            <Icon name="refresh" size={14} />{tr('btn.refresh')}
          </button>
          <span className="sh-hero-status"><span className="sh-dot" data-tone={statusTone} />{statusText}</span>
          <span className="sh-hero-meta">
            {tr('status.lastSync')}: {last ? `${formatTime(last.at)} · ${tr(`history.summary.${last.summaryKey ?? (last.ok ? 'synced' : 'failed')}`)}` : tr('status.never')}
            {status ? ` · ${status.device.name}` : ''}
          </span>
        </div>
      </div>

      {fatal ? <div className="sh-inline-note" data-tone="danger"><Icon name="alert" size={15} /><span>{fatal}</span></div> : null}
      {toast ? <div className="sh-inline-note"><Icon name="check" size={15} /><span>{toast}</span></div> : null}

      {/* Destination */}
      <section className="sh-card">
        <div className="sh-card-head">
          <h2 className="sh-card-title"><span className="sh-ico"><Icon name="cloud" size={17} /></span>{tr('section.destination.title')}</h2>
          {hasDest ? <span className="sh-pill" data-tone="info">{settings?.destination?.type === 'git' ? 'Git' : 'Folder'}</span> : null}
        </div>
        <p className="sh-desc">{tr('section.destination.desc')}</p>
        <div className="sh-row" style={{ marginBottom: 10 }}>
          <button className="sh-btn sh-btn-sm" data-selected={destType === 'folder'} onClick={() => { setDestType('folder'); setTestResult(null) }}>
            <Icon name="folder" size={14} />{tr('dest.type.folder')}
          </button>
          <button className="sh-btn sh-btn-sm" data-selected={destType === 'git'} onClick={() => { setDestType('git'); setTestResult(null) }}>
            <Icon name="branch" size={14} />{tr('dest.type.git')}
          </button>
        </div>
        {destType === 'folder' ? (
          <>
            <label className="sh-label">{tr('dest.folder.label')}</label>
            <input className="sh-input sh-mono" value={folderPath} onChange={(e) => { setFolderPath(e.target.value); setTestResult(null) }} placeholder={tr('dest.folder.placeholder')} spellCheck={false} />
            <p className="sh-desc" style={{ marginTop: 7 }}>{tr('dest.folder.hint')}</p>
          </>
        ) : (
          <>
            <div className="sh-row sh-row-top" style={{ marginBottom: 9 }}>
              <div className="sh-field" style={{ flexBasis: 380 }}>
                <label className="sh-label">{tr('dest.git.url')}</label>
                <input className="sh-input sh-mono" value={gitUrl} onChange={(e) => { setGitUrl(e.target.value); setTestResult(null) }} placeholder={tr('dest.git.urlPlaceholder')} spellCheck={false} />
              </div>
              <div className="sh-field" style={{ flex: '0 1 220px' }}>
                <label className="sh-label">{tr('dest.git.branch')}</label>
                <input className="sh-input sh-mono" value={gitBranch} onChange={(e) => { setGitBranch(e.target.value); setTestResult(null) }} placeholder="main" spellCheck={false} />
              </div>
            </div>
            <p className="sh-desc" style={{ marginTop: 0 }}>{tr('dest.git.hint')}</p>
          </>
        )}
        <div className="sh-row">
          <button className="sh-btn sh-btn-primary" onClick={() => void saveDestination()} disabled={busy === 'save' || !hasDest && false || (destType === 'folder' ? !folderPath.trim() : !gitUrl.trim())}>
            <Icon name="check" size={14} />{busy === 'save' ? tr('btn.saved') : tr('btn.save')}
          </button>
          <button className="sh-btn" onClick={() => void testDestination()} disabled={busy === 'test' || (destType === 'folder' ? !folderPath.trim() : !gitUrl.trim())}>
            {busy === 'test' ? <><span className="sh-spinner" /> {tr('btn.testing')}</> : <><Icon name="bolt" size={14} />{tr('btn.test')}</>}
          </button>
          {testResult ? (
            testResult.ok && testResult.probe ? (
              <span className="sh-pill" data-tone={testResult.probe.reachable ? 'ok' : 'danger'}>
                {testResult.probe.reachable ? (testResult.probe.empty ? tr('dest.emptySpace') : tr('dest.existingSpace', { items: testResult.probe.items ?? 0, rev: testResult.probe.revision ?? 0, time: formatTime(testResult.probe.updatedAt) })) : `${tr('dest.testFail')}: ${testResult.probe.error ?? ''}`}
              </span>
            ) : (
              <span className="sh-pill" data-tone="danger">{tr('dest.testFail')}: {testResult.error ?? testResult.probe?.error ?? ''}</span>
            )
          ) : null}
        </div>
      </section>

      {/* Content */}
      <section className="sh-card">
        <h2 className="sh-card-title"><span className="sh-ico"><Icon name="package" size={17} /></span>{tr('section.content.title')}</h2>
        <p className="sh-desc">{tr('section.content.desc')}</p>

        <div style={{ marginBottom: 13 }}>
          <label className="sh-label">{tr('content.profiles')} <span className="sh-muted" style={{ fontWeight: 400 }}>· {tr('content.activeNote')}</span></label>
          <div className="sh-row">
            {status?.profiles.map((p) => {
              const isActive = p === status.dsh.activeProfile
              const checked = isActive || (settings?.profiles.includes(p) ?? false)
              return (
                <label key={p} className="sh-switch" style={{ padding: '4px 9px', borderRadius: 9, border: '1px solid var(--sh-line)', background: checked ? 'color-mix(in srgb, var(--sh-brand) 8%, transparent)' : 'transparent' }}>
                  <input type="checkbox" checked={checked} disabled={isActive} onChange={(e) => patchSettings((s) => ({ ...s, profiles: e.target.checked ? [...new Set([...s.profiles, p])] : s.profiles.filter((x) => x !== p) }))} />
                  <span className="sh-switch-track" style={{ transform: 'scale(0.86)' }} />
                  <span className="sh-mono">{p}</span>
                  {isActive ? <span className="sh-chip" data-cat="setting">{status.dsh.activeProfile === p ? 'active' : ''}</span> : null}
                </label>
              )
            })}
            {!status?.profiles.length ? <span className="sh-muted">{tr('content.noProfiles')}</span> : null}
          </div>
        </div>

        <div className="sh-grid2" style={{ marginBottom: 14 }}>
          {CATEGORY_KEYS.map((cat) => (
            <label key={cat} className="sh-cat" data-on={catOn(cat)}>
              <input type="checkbox" checked={catOn(cat)} onChange={(e) => patchSettings((s) => ({ ...s, categories: { ...s.categories, [cat]: e.target.checked } }))} />
              <div style={{ minWidth: 0 }}>
                <div className="sh-cat-title"><span className="sh-chip" data-cat={cat}>{cat === 'pluginData' ? 'data' : cat === 'skillState' ? 'state' : cat === 'agents' ? 'agent' : cat === 'settings' ? 'setting' : cat}</span>{tr(`cat.${cat}`)}</div>
                <div className="sh-cat-desc">{tr(`cat.${cat}.desc`)}</div>
              </div>
            </label>
          ))}
        </div>

        <div style={{ marginBottom: 13 }}>
          <label className="sh-label">{tr('content.workspaceRoots')}</label>
          <div className="sh-row" style={{ marginBottom: 6 }}>
            {settings?.workspaceRoots.map((root) => (
              <span className="sh-chip-input sh-mono" key={root}>
                {root}
                <button className="sh-chip-x" onClick={() => patchSettings((s) => ({ ...s, workspaceRoots: s.workspaceRoots.filter((r) => r !== root) }))} aria-label={tr('btn.remove')}>×</button>
              </span>
            ))}
          </div>
          <div className="sh-row">
            <input className="sh-input sh-mono sh-grow" value={rootInput} onChange={(e) => setRootInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addRoot() }} placeholder={tr('content.workspaceRoots.placeholder')} spellCheck={false} />
            <button className="sh-btn" onClick={addRoot} disabled={!rootInput.trim()}><Icon name="plus" size={14} />{tr('btn.add')}</button>
          </div>
          <p className="sh-desc" style={{ marginTop: 6, marginBottom: 0 }}>{tr('content.workspaceRoots.hint')}</p>
        </div>

        <details open>
          <summary>{tr('content.items')} · {inventory.length}</summary>
          <p className="sh-desc" style={{ marginTop: 8 }}>{tr('content.itemsHint')}</p>
          {vaultEnabled && !vaultUnlocked ? <div className="sh-inline-note" data-tone="warn" style={{ marginBottom: 8 }}><Icon name="lock" size={14} /><span>{tr('content.unlockFirst')}</span></div> : null}
          <div className="sh-row" style={{ marginBottom: 8 }}>
            {[
              ['all', tr('content.filterAll')],
              ['plugins', tr('cat.plugins')],
              ['skills', tr('cat.skills')],
              ['mcp', tr('cat.mcp')],
              ['settings', tr('cat.settings')],
              ['data', tr('cat.memory') + ' / ' + tr('cat.pluginData')],
              ['credentials', tr('cat.credentials')],
              ['localOnly', tr('content.localOnlyShort')],
            ].map(([key, label]) => (
              <button key={key} className="sh-btn sh-btn-sm" data-selected={itemFilter === key} onClick={() => setItemFilter(key)}>{label}</button>
            ))}
          </div>
          {filteredItems.length === 0 ? (
            <div className="sh-empty">{tr('content.itemsEmpty')}</div>
          ) : (
            <div className="sh-list sh-scroll">
              {filteredItems.map((item) => (
                <div className="sh-list-item" key={item.id}>
                  <span className="sh-chip" data-cat={item.category === 'data' ? 'data' : item.category === 'agent' ? 'agent' : item.category === 'setting' ? 'setting' : item.category === 'skillState' ? 'skillState' : item.category === 'plugin' ? 'plugins' : item.category === 'skill' ? 'skills' : item.category === 'credentials' ? 'credentials' : 'mcp'}>
                    {item.category === 'plugin' ? 'plugin' : item.category === 'skill' ? 'skill' : item.category === 'skillState' ? 'state' : item.category === 'setting' ? 'setting' : item.category === 'agent' ? 'agent' : item.category === 'data' ? (item.meta.source === 'memory' ? 'memory' : 'data') : item.category}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="sh-item-name" title={item.id}>{item.name}</div>
                    <div className="sh-item-sub" title={item.originPath ?? item.id}>
                      {String(item.meta.source ?? '')}{item.meta.version ? ` · v${String(item.meta.version)}` : ''}{item.meta.description ? ` · ${String(item.meta.description)}` : ''}{item.meta.machineBound ? ' · machine-bound' : ''}
                    </div>
                  </div>
                  <button className="sh-btn sh-btn-sm" data-selected={item.localOnly} onClick={() => void toggleLocalOnly(item)} title={tr('content.localOnlyHint') ?? tr('content.localOnly')}>
                    {item.localOnly ? tr('content.localOnly') : tr('content.localOnlyShort')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </details>
      </section>

      {/* Auto sync */}
      <section className="sh-card">
        <h2 className="sh-card-title"><span className="sh-ico"><Icon name="clock" size={17} /></span>{tr('section.auto.title')}</h2>
        <p className="sh-desc">{tr('section.auto.desc')}</p>
        <div className="sh-row" style={{ marginBottom: 12 }}>
          <Switch checked={settings?.autoSync.enabled ?? false} onChange={(v) => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, enabled: v } }))} label={<strong>{tr('auto.enabled')}</strong>} />
          {status?.state.nextRunAt ? <span className="sh-pill" data-tone="info"><Icon name="clock" size={12} />{tr('auto.nextRun', { time: formatTime(status.state.nextRunAt) })}</span> : <span className="sh-pill" data-tone="muted">{tr('auto.never')}</span>}
        </div>
        <div className="sh-row sh-row-top" style={{ marginBottom: 12 }}>
          <div className="sh-field" style={{ flex: '0 1 210px' }}>
            <label className="sh-label">{tr('auto.every')}</label>
            <input className="sh-input" type="number" min={0} max={1440} value={settings?.autoSync.everyMinutes ?? ''} placeholder="30" onChange={(e) => {
              const raw = e.target.value.trim()
              const n = raw === '' ? null : Math.max(0, Math.min(1440, Math.floor(Number(raw))))
              patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, everyMinutes: n === 0 ? null : n } }))
            }} />
            <div className="sh-muted" style={{ marginTop: 4 }}>{tr('auto.everyHint')}</div>
          </div>
          <div className="sh-field" style={{ flex: '1 1 340px' }}>
            <label className="sh-label">{tr('auto.daily')}</label>
            <div className="sh-row" style={{ marginBottom: 6 }}>
              {settings?.autoSync.dailyTimes.map((tm) => (
                <span className="sh-chip-input sh-mono" key={tm}>
                  {tm}
                  <button className="sh-chip-x" onClick={() => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, dailyTimes: s.autoSync.dailyTimes.filter((x) => x !== tm) } }))} aria-label={tr('btn.remove')}>×</button>
                </span>
              ))}
              {!settings?.autoSync.dailyTimes.length ? <span className="sh-muted">{tr('common.none')}</span> : null}
            </div>
            <div className="sh-row">
              <input className="sh-input sh-mono" style={{ width: 110 }} type="time" value={timeInput} onChange={(e) => setTimeInput(e.target.value)} />
              <button className="sh-btn sh-btn-sm" onClick={addTime} disabled={!timeInput}><Icon name="plus" size={13} />{tr('auto.addTime')}</button>
              <span className="sh-muted">{tr('auto.dailyHint')}</span>
            </div>
          </div>
        </div>
        <div className="sh-row" style={{ gap: 18, marginBottom: 10 }}>
          <Switch checked={settings?.autoSync.onStartup ?? true} onChange={(v) => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, onStartup: v } }))} label={tr('auto.startup')} />
          <Switch checked={settings?.autoSync.onExit ?? true} onChange={(v) => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, onExit: v } }))} label={tr('auto.exit')} />
        </div>
        <Switch checked={settings?.autoSync.autoApplyLowRisk ?? true} onChange={(v) => patchSettings((s) => ({ ...s, autoSync: { ...s.autoSync, autoApplyLowRisk: v } }))} label={tr('auto.lowRisk')} />
        <p className="sh-desc" style={{ marginTop: 6, marginBottom: 0 }}>{tr('auto.lowRiskHint')}</p>
      </section>

      {/* Vault */}
      <section className="sh-card">
        <div className="sh-card-head">
          <h2 className="sh-card-title"><span className="sh-ico"><Icon name={vaultUnlocked ? 'unlock' : 'lock'} size={17} /></span>{tr('vault.title')}</h2>
          <span className="sh-pill" data-tone={vaultUnlocked ? 'ok' : vaultEnabled ? 'warn' : 'muted'}>{vaultEnabled ? (vaultUnlocked ? tr('vault.statusUnlocked') : tr('vault.statusLocked')) : tr('common.off')}</span>
        </div>
        <p className="sh-desc">{tr('vault.desc')}</p>
        {!vaultEnabled ? (
          <div className="sh-inline-note"><Icon name="key" size={15} /><span>{tr('vault.disabledHint')}</span></div>
        ) : vaultUnlocked ? (
          <div className="sh-row">
            <span className="sh-pill" data-tone="ok"><Icon name="unlock" size={12} />{tr('vault.statusUnlocked')}</span>
            <button className="sh-btn" onClick={() => void lockVault()} disabled={vaultBusy}><Icon name="lock" size={14} />{tr('btn.lock')}</button>
          </div>
        ) : (
          <>
            <div className="sh-row">
              <input className="sh-input sh-grow" style={{ maxWidth: 340 }} type="password" autoComplete="off" value={vaultPass} onChange={(e) => { setVaultPass(e.target.value); setVaultError(null) }} onKeyDown={(e) => { if (e.key === 'Enter') void unlockVault() }} placeholder={tr('vault.passphrasePlaceholder')} />
              <button className="sh-btn sh-btn-primary" onClick={() => void unlockVault()} disabled={vaultBusy || !vaultPass}>
                {vaultBusy ? <span className="sh-spinner" /> : <Icon name="unlock" size={14} />}{tr('btn.unlock')}
              </button>
            </div>
            {vaultError ? <div className="sh-muted" style={{ color: 'var(--sh-danger)', marginTop: 6 }}>{vaultError === 'wrong passphrase' ? tr('vault.wrong') : vaultError}</div> : null}
          </>
        )}
        <p className="sh-desc" style={{ marginTop: 9, marginBottom: 0 }}>{tr('vault.sessionHint')}</p>
      </section>

      {/* History */}
      <section className="sh-card">
        <h2 className="sh-card-title"><span className="sh-ico"><Icon name="clock" size={17} /></span>{tr('history.title')}</h2>
        <div style={{ height: 10 }} />
        {history.length === 0 ? (
          <div className="sh-empty">{tr('history.empty')}</div>
        ) : (
          <div className="sh-list">
            {[...history].reverse().slice(0, 12).map((rec) => {
              const tone = rec.ok ? (rec.summaryKey === 'conflicts' || rec.summaryKey === 'manual' ? 'warn' : 'ok') : 'danger'
              return (
                <div className="sh-list-item" key={rec.id} style={{ flexWrap: 'wrap' }}>
                  <span className="sh-pill" data-tone={tone}>{rec.ok ? tr('common.on') : tr('common.off')}</span>
                  <span className="sh-item-name">{tr(`history.summary.${rec.summaryKey ?? (rec.ok ? 'synced' : 'failed')}`)}</span>
                  <span className="sh-muted">{tr(`trigger.${rec.trigger}`)} · {formatTime(rec.at)}</span>
                  <span className="sh-grow" />
                  {rec.pushed > 0 ? <span className="sh-chip">{tr('history.pushed', { n: rec.pushed })}</span> : null}
                  {rec.pulled > 0 ? <span className="sh-chip">{tr('history.pulled', { n: rec.pulled })}</span> : null}
                  {rec.conflicts > 0 ? <span className="sh-pill" data-tone="warn">{tr('history.conflicts', { n: rec.conflicts })}</span> : null}
                  {rec.revision ? <span className="sh-muted sh-mono">r{rec.revision}</span> : null}
                  {rec.error ? <span className="sh-muted" style={{ color: 'var(--sh-danger)', width: '100%', whiteSpace: 'normal' }}>{rec.error}</span> : null}
                </div>
              )
            })}
          </div>
        )}
      </section>

      <p className="sh-footer">{tr('footer.text')}</p>

      {modalOpen ? (
        <PlanModal
          tr={tr}
          plan={modalPlan}
          loading={planLoading}
          error={planError}
          labelOf={labelOf}
          onClose={() => setModalOpen(false)}
          onReload={() => void loadPlan()}
          onSynced={() => void refresh()}
        />
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Plugin entry                                                        */
/* ------------------------------------------------------------------ */

export function apply(ctx: any): void {
  ensureStyles()
  ctx.effect(() => ctx.locale.register(NS, dictionaries), 'dsh-sync-helper: dictionaries')
  const t: Translate = ctx.locale.bind(NS)
  ctx.effect(
    () =>
      ctx.slots.inject('settings.section', () =>
        ctx.slots.register(
          {
            name: 'settings.section',
            id: 'dsh-sync-helper',
            order: 22,
            label: () => t('entry.label'),
            locale: NS,
            inject: () => ({ t }),
          },
          (props: { t?: Translate }) => <SyncPanel t={props?.t ?? t} />,
        ),
      ),
    'dsh-sync-helper: settings section',
  )
  ctx.effect(
    () =>
      ctx.slots.inject('settings.section.icon', () =>
        ctx.slots.register({ name: 'settings.section.icon', id: 'dsh-sync-helper', order: 22, inject: () => ({}) }, ({ size = 16 }: { size?: number }) => (
          <span style={{ display: 'inline-flex' }}><SyncMark size={size} /></span>
        )),
      ),
    'dsh-sync-helper: settings icon',
  )
}

export { SyncPanel, SyncMark }
