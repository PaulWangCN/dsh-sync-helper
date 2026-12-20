import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { collectDirectoryEntries, packTarGz } from '../../core/tar.js'
import type { LocalItem, ScanIssue, ScanResult } from '../../core/types.js'
import type { PathContext } from '../paths.js'
import { SELF_PLUGIN_NAME } from './plugins.js'
import { makeBlobItem } from './util.js'

export function scanMemory(options: { pathCtx: PathContext }): ScanResult {
  const items: LocalItem[] = []
  const issues: ScanIssue[] = []
  const dir = join(options.pathCtx.dshHome, 'memory')
  if (!existsSync(dir)) return { items, issues }
  try {
    const entries = collectDirectoryEntries(dir, 'memory', {
      exclude: (_rel, n) => n === '.DS_Store' || n === 'Thumbs.db' || n === '.tmp',
    })
    const bytes = packTarGz(entries, { level: 6 })
    items.push(
      makeBlobItem({
        id: 'memory:user',
        category: 'data',
        name: 'memory',
        meta: { scope: 'user', source: 'memory', description: 'DSH global memory' },
        bytes,
        originPath: dir,
      }),
    )
  } catch (error) {
    issues.push({ category: 'memory', itemId: 'memory:user', message: (error as Error).message })
  }
  return { items, issues }
}

export function scanPluginData(options: { pathCtx: PathContext }): ScanResult {
  const items: LocalItem[] = []
  const issues: ScanIssue[] = []
  const root = join(options.pathCtx.dshHome, 'data')
  if (!existsSync(root)) return { items, issues }
  let names: string[] = []
  try {
    names = readdirSync(root, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('.') && d.name !== SELF_PLUGIN_NAME)
      .map((d) => d.name)
      .sort()
  } catch (error) {
    issues.push({ category: 'pluginData', message: (error as Error).message })
    return { items, issues }
  }
  for (const name of names) {
    const dir = join(root, name)
    try {
      const entries = collectDirectoryEntries(dir, name, {
        exclude: (_rel, n) => n === 'node_modules' || n === '.git' || n === '.DS_Store' || n === 'Thumbs.db',
      })
      const bytes = packTarGz(entries, { level: 6 })
      items.push(
        makeBlobItem({
          id: `data:${name}`,
          category: 'data',
          name,
          meta: { scope: 'user', source: 'plugin-data', machineBound: true },
          bytes,
          originPath: dir,
        }),
      )
    } catch (error) {
      issues.push({ category: 'pluginData', itemId: `data:${name}`, message: (error as Error).message })
    }
  }
  return { items, issues }
}
