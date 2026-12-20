import { join } from 'node:path'
import type { LocalItem, ScanIssue, ScanResult } from '../../core/types.js'
import { mapStringsDeep, profileDir, toPortablePath, type PathContext } from '../paths.js'
import { classifyRow, isMachineBoundCommand, makeJsonItem, readPatchRows, rowConfig } from './util.js'

export interface RowsScanOptions {
  pathCtx: PathContext
  profiles: string[]
}

/**
 * Scans profile patch rows: MCP servers, agent presets and general settings.
 * Values are stored with portable placeholders ($HOME / $DSH_HOME) so that the
 * sync space never contains machine-specific absolute paths.
 */
export function scanRows(options: RowsScanOptions): ScanResult {
  const items: LocalItem[] = []
  const issues: ScanIssue[] = []
  for (const profile of options.profiles) {
    const file = join(profileDir(options.pathCtx, profile), 'cordis.patch.yml')
    const rows = readPatchRows(file)
    if (rows.parseError) {
      issues.push({ category: 'settings', message: `cannot parse profile patch for ${profile}: ${rows.parseError}` })
      continue
    }
    const seen = new Set<string>()
    for (const row of [...rows.inserted, ...rows.top]) {
      const rowId = typeof row.id === 'string' ? row.id : ''
      if (!rowId || seen.has(rowId)) continue
      seen.add(rowId)
      const kind = classifyRow(row)
      if (kind === 'skip') continue
      const config = rowConfig(row)
      if (!config) continue
      const ported = mapStringsDeep(config, (s) => toPortablePath(s, options.pathCtx)) as Record<string, unknown>
      const rowName = typeof row.name === 'string' ? row.name : undefined
      const value: Record<string, unknown> = {
        rowId,
        rowName: rowName ?? null,
        profile,
        config: ported,
      }
      if (row.disabled === true) value.disabled = true
      const prefix = kind === 'mcp' ? 'mcp' : kind === 'agent' ? 'agent' : 'setting'
      const displayName = kind === 'mcp' && typeof ported.serverName === 'string' ? ported.serverName : rowId
      items.push(
        makeJsonItem({
          id: `${prefix}:${profile}:${rowId}`,
          category: kind,
          name: displayName,
          meta: {
            scope: 'profile',
            source: profile,
            version: rowName,
            transport: typeof ported.transport === 'string' ? ported.transport : undefined,
            machineBound: kind === 'mcp' ? isMachineBoundCommand(ported.command) : false,
          },
          value,
          originPath: file,
        }),
      )
    }
  }
  return { items, issues }
}
