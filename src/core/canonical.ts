import { createHash } from 'node:crypto'

/**
 * Deterministic JSON serialisation: object keys are sorted, array order is
 * preserved and `undefined` members are dropped. Two semantically identical
 * values always produce the same bytes, which is what lets us compare
 * "has anything changed?" without reading the previous document.
 */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortValue(value))
}

function sortValue(value: unknown): unknown {
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) {
    return value.map((entry) => (entry === undefined ? null : sortValue(entry)))
  }
  if (value instanceof Date) return value.toISOString()
  if (Buffer.isBuffer(value) || ArrayBuffer.isView(value)) {
    const view = value as ArrayBufferView
    return Buffer.from(view.buffer, view.byteOffset, view.byteLength).toString('base64')
  }
  const record = value as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(record).sort()) {
    const entry = record[key]
    if (entry === undefined || typeof entry === 'function' || typeof entry === 'symbol') continue
    out[key] = sortValue(entry)
  }
  return out
}

export function sha256Hex(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex')
}

export const HASH_PATTERN = /^[a-f0-9]{64}$/

export function isHashLike(value: unknown): value is string {
  return typeof value === 'string' && HASH_PATTERN.test(value)
}

/** Stable, filesystem-safe short digest used for cache directory names. */
export function shortHash(value: string, length = 12): string {
  return sha256Hex(value).slice(0, length)
}

export function deepClone<T>(value: T): T {
  return value === undefined ? value : (JSON.parse(JSON.stringify(value)) as T)
}

/** Structural equality on canonical forms. */
export function canonicalEqual(a: unknown, b: unknown): boolean {
  return canonicalJson(a) === canonicalJson(b)
}

/**
 * Recursively replaces every object key listed in `drop` with undefined so it
 * vanishes from canonical output. Used to redact secrets / volatile fields.
 */
export function omitKeysDeep(value: unknown, drop: (key: string, path: string[]) => boolean, path: string[] = []): unknown {
  if (Array.isArray(value)) return value.map((entry) => omitKeysDeep(entry, drop, path))
  if (value === null || typeof value !== 'object') return value
  const out: Record<string, unknown> = {}
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (drop(key, [...path, key])) continue
    out[key] = omitKeysDeep(entry, drop, [...path, key])
  }
  return out
}
