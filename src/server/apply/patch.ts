import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { dump, load } from 'js-yaml'
import { profileDir, type PathContext } from '../paths.js'
import { isRecord } from '../scan/util.js'

export interface RowPayload {
  rowId: string
  rowName?: string | null
  profile: string
  config: Record<string, unknown>
  disabled?: boolean
}

export interface RowEditor {
  has(profile: string, rowId: string): Promise<boolean>
  upsert(row: RowPayload): Promise<void>
  remove(profile: string, rowId: string): Promise<void>
}

export class PatchEditError extends Error {}

type PatchEntry = Record<string, unknown>

function findRow(entries: PatchEntry[], rowId: string): { entry: PatchEntry; insert: PatchEntry[] | null } | null {
  for (const entry of entries) {
    if (Array.isArray(entry.insert)) {
      for (const inner of entry.insert) {
        if (isRecord(inner) && inner.id === rowId) return { entry: inner, insert: entry.insert as PatchEntry[] }
      }
    } else if (entry.id === rowId) {
      return { entry, insert: null }
    }
  }
  return null
}

/**
 * Fallback row editor that edits a profile's cordis.patch.yml directly with
 * js-yaml. It is used for inactive profiles and in headless environments where
 * the host `configEditor` service is not available. Note: it does not preserve
 * comments or `!!js` expressions in the target file.
 */
export class DirectPatchEditor implements RowEditor {
  constructor(
    private readonly pathCtx: PathContext,
    private readonly issues?: { push: (message: string) => void },
  ) {}

  private file(profile: string): string {
    return join(profileDir(this.pathCtx, profile), 'cordis.patch.yml')
  }

  private read(profile: string): PatchEntry[] {
    const file = this.file(profile)
    if (!existsSync(file)) return []
    const text = readFileSync(file, 'utf8')
    if (!text.trim()) return []
    let parsed: unknown
    try {
      parsed = load(text)
    } catch (error) {
      throw new PatchEditError(`cannot parse ${file}: ${(error as Error).message}`)
    }
    if (parsed === null || parsed === undefined) return []
    if (!Array.isArray(parsed)) throw new PatchEditError(`${file} is not a YAML list`)
    return parsed as PatchEntry[]
  }

  private write(profile: string, entries: PatchEntry[]): void {
    const file = this.file(profile)
    mkdirSync(dirname(file), { recursive: true })
    const body = dump(entries, { lineWidth: -1, noRefs: true, quotingType: '"' })
    const header = '# Edited by dsh-sync-helper. The host configEditor preserves comments; this file was rewritten in headless mode.\n'
    writeFileSync(file, header + body, { encoding: 'utf8', mode: 0o600 })
  }

  async has(profile: string, rowId: string): Promise<boolean> {
    return findRow(this.read(profile), rowId) !== null
  }

  async upsert(row: RowPayload): Promise<void> {
    const entries = this.read(row.profile)
    const found = findRow(entries, row.rowId)
    if (found) {
      found.entry.config = row.config
      if (row.rowName && !found.entry.name) found.entry.name = row.rowName
      if (row.disabled === true) found.entry.disabled = true
      else delete found.entry.disabled
      this.write(row.profile, entries)
      return
    }
    const newRow: PatchEntry = { id: row.rowId, config: row.config }
    if (row.rowName) newRow.name = row.rowName
    if (row.disabled === true) newRow.disabled = true
    const last = entries[entries.length - 1]
    if (last && Array.isArray(last.insert) && Object.keys(last).every((k) => k === 'insert')) {
      ;(last.insert as PatchEntry[]).push(newRow)
    } else {
      entries.push({ insert: [newRow] })
    }
    this.write(row.profile, entries)
  }

  async remove(profile: string, rowId: string): Promise<void> {
    const entries = this.read(profile)
    const next: PatchEntry[] = []
    for (const entry of entries) {
      if (Array.isArray(entry.insert)) {
        const filtered = (entry.insert as PatchEntry[]).filter((inner) => !(isRecord(inner) && inner.id === rowId))
        if (filtered.length > 0) next.push({ ...entry, insert: filtered })
      } else if (entry.id !== rowId) {
        next.push(entry)
      }
    }
    if (next.length !== entries.length || JSON.stringify(next) !== JSON.stringify(entries)) this.write(profile, next)
  }
}
