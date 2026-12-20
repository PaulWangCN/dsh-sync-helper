import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { load } from 'js-yaml'
import { canonicalJson, sha256Hex } from '../../core/canonical.js'
import type { ItemCategory, ItemMeta, LocalItem, SyncCategory } from '../../core/types.js'

export class ScanContextError extends Error {}

export function sha256(bytes: Buffer | string): string {
  return createHash('sha256').update(bytes).digest('hex')
}

export function readTextIfExists(file: string): string | null {
  try {
    if (!existsSync(file)) return null
    return readFileSync(file, 'utf8')
  } catch {
    return null
  }
}

export function readJsonFile(file: string): unknown | null {
  const text = readTextIfExists(file)
  if (text === null) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function makeJsonItem(input: {
  id: string
  category: ItemCategory
  name: string
  meta: ItemMeta
  value: unknown
  originPath?: string
}): LocalItem {
  const bytes = Buffer.from(canonicalJson(input.value), 'utf8')
  const hash = sha256Hex(bytes)
  return {
    id: input.id,
    category: input.category,
    name: input.name,
    hash,
    blob: { hash, size: bytes.length },
    meta: input.meta,
    bytes,
    json: input.value,
    originPath: input.originPath,
  }
}

export function makeBlobItem(input: {
  id: string
  category: ItemCategory
  name: string
  meta: ItemMeta
  bytes: Buffer
  originPath?: string
}): LocalItem {
  const hash = sha256(input.bytes)
  return {
    id: input.id,
    category: input.category,
    name: input.name,
    hash,
    blob: { hash, size: input.bytes.length },
    meta: input.meta,
    bytes: input.bytes,
    originPath: input.originPath,
  }
}

/** Top-level plus inserted rows of a profile cordis.patch.yml. */
export interface PatchRows {
  top: Record<string, unknown>[]
  inserted: Record<string, unknown>[]
  parseError?: string
}

export function readPatchRows(file: string): PatchRows {
  const text = readTextIfExists(file)
  if (text === null) return { top: [], inserted: [] }
  let parsed: unknown
  try {
    parsed = load(text)
  } catch (error) {
    return { top: [], inserted: [], parseError: (error as Error).message }
  }
  const top: Record<string, unknown>[] = []
  const inserted: Record<string, unknown>[] = []
  if (!Array.isArray(parsed)) return { top, inserted }
  for (const row of parsed) {
    if (!isRecord(row)) continue
    if (Array.isArray(row.insert)) {
      for (const inner of row.insert) if (isRecord(inner)) inserted.push(inner)
      // some patches combine an id override with an insert list; keep the rest as a row when it has an id
      if (typeof row.id !== 'string') continue
    }
    if (typeof row.id === 'string') top.push(row)
  }
  return { top, inserted }
}

export function rowConfig(row: Record<string, unknown>): Record<string, unknown> | null {
  return isRecord(row.config) ? row.config : null
}

export function rowLabel(row: Record<string, unknown>): string {
  const id = typeof row.id === 'string' ? row.id : '(row)'
  return id
}

export type RowKind = 'mcp' | 'agent' | 'setting' | 'skip'

/** Rows that hold account / login / device state and must never be synced. */
const BLOCKED_SETTING_IDS = new Set(['ui-settings-account', 'client-remote-connection', 'client-connection'])

export function classifyRow(row: Record<string, unknown>): RowKind {
  const id = typeof row.id === 'string' ? row.id : ''
  const name = typeof row.name === 'string' ? row.name : ''
  const config = rowConfig(row)
  if (BLOCKED_SETTING_IDS.has(id)) return 'skip'
  if (!config) return 'skip'
  if (isRecord(config) && typeof config.serverName === 'string' && typeof config.transport === 'string') return 'mcp'
  if (name === '@deepseek-ai/dsh-mcp-client') return 'mcp'
  if (/agent[-_]?preset/i.test(name) || /^agent[-_]?preset/i.test(id) || (id.startsWith('agent-') && id !== 'agent-default-model' && !name.includes('default-model'))) {
    if (id !== 'agent-default-model') return 'agent'
  }
  return 'setting'
}

export function isMachineBoundCommand(command: unknown): boolean {
  if (typeof command !== 'string') return false
  return /\.(exe|cmd|bat|ps1)$/i.test(command.trim()) || /^[a-zA-Z]:[\\/]/.test(command)
}

export function asScanCategory(category: SyncCategory): SyncCategory {
  return category
}
