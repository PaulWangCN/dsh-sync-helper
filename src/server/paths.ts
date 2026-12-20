import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

export interface PathContext {
  /** $DSH_HOME (defaults to ~/.dsh). */
  dshHome: string
  /** The platform user's home directory ($HOME / %USERPROFILE%). */
  home: string
}

export function resolveDshHome(env: NodeJS.ProcessEnv = process.env): string {
  const explicit = env.DSH_HOME?.trim()
  return resolve(explicit && explicit.length > 0 ? explicit : join(homedir(), '.dsh'))
}

export function resolvePathContext(env: NodeJS.ProcessEnv = process.env): PathContext {
  const home = env.HOME?.trim() || env.USERPROFILE?.trim() || homedir()
  return { dshHome: resolveDshHome(env), home: resolve(home) }
}

/** Plugin-private persistent data lives here (never inside the installed package). */
export function pluginDataDir(ctx: PathContext): string {
  return join(ctx.dshHome, 'data', 'dsh-sync-helper')
}

export function profilesDir(ctx: PathContext): string {
  return join(ctx.dshHome, 'profiles')
}

export function profileDir(ctx: PathContext, profile: string): string {
  return join(profilesDir(ctx), profile)
}

/**
 * Replaces machine-specific absolute paths with placeholders so that configs
 * travel safely between computers. Both slash styles are handled because on
 * Windows configs may contain `C:\Users\x\.dsh` or `C:/Users/x/.dsh`.
 *
 * Only path *values* should be passed here, never arbitrary file content.
 */
export function toPortablePath(value: string, ctx: PathContext): string {
  if (typeof value !== 'string' || value.length === 0) return value
  let out = value
  const variants: Array<{ path: string; token: string }> = [
    { path: ctx.dshHome, token: '$DSH_HOME' },
    { path: ctx.home, token: '$HOME' },
  ]
  for (const { path: abs, token } of variants) {
    for (const form of pathVariants(abs)) {
      if (form.length < 2) continue
      if (out.includes(form)) out = out.split(form).join(token)
    }
  }
  // Portable paths always use forward slashes (also collapses escaped `\\` separators).
  return out.replace(/\\+/g, '/')
}

export function fromPortablePath(value: string, ctx: PathContext): string {
  if (typeof value !== 'string' || value.length === 0) return value
  let out = value
  let changed = false
  const replace = (input: string, name: string, replacement: string): string => {
    const next = replaceToken(input, name, replacement)
    if (next !== input) changed = true
    return next
  }
  out = replace(out, 'DSH_HOME', ctx.dshHome)
  out = replace(out, 'HOME', ctx.home)
  // Bare `~` segments are also portable.
  if (out === '~') {
    out = ctx.home
    changed = true
  } else if (out.startsWith('~/') || out.startsWith('~\\')) {
    out = join(ctx.home, out.slice(2))
    changed = true
  }
  if (!changed) return out
  // Native separators for the current machine.
  return process.platform === 'win32' ? out.replace(/\//g, '\\') : out.replace(/\\/g, '/')
}

function replaceToken(value: string, name: string, replacement: string): string {
  const patterns = [`\${${name}}`, `$${name}`]
  let out = value
  for (const token of patterns) {
    if (!out.includes(token)) continue
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    // Boundary check so `$HOME` never matches the tail of `$DSH_HOME`.
    out = out.replace(new RegExp(`${escaped}(?![A-Za-z0-9_])`, 'g'), () => replacement)
  }
  return out
}

function pathVariants(abs: string): string[] {
  const forward = abs.replace(/\\/g, '/')
  const back = abs.replace(/\//g, '\\')
  const escapedForward = forward.replace(/\\/g, '\\\\')
  const escapedBack = back.replace(/\\/g, '\\\\')
  return [...new Set([abs, forward, back, escapedForward, escapedBack])].filter(Boolean)
}

/** Recursively maps every string in a JSON value through `fn`. */
export function mapStringsDeep(value: unknown, fn: (input: string) => string): unknown {
  if (typeof value === 'string') return fn(value)
  if (Array.isArray(value)) return value.map((entry) => mapStringsDeep(entry, fn))
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) out[key] = mapStringsDeep(entry, fn)
    return out
  }
  return value
}
