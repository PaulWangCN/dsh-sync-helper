import type { ScanResult, SyncCategory, SyncSettings } from '../../core/types.js'
import type { PathContext } from '../paths.js'
import { scanMemory, scanPluginData } from './data.js'
import { scanPlugins } from './plugins.js'
import { scanRows } from './rows.js'
import { scanSkillState, scanSkills } from './skills.js'
import { scanVault } from '../vault.js'

export interface ScanOptions {
  pathCtx: PathContext
  profiles: string[]
  settings: Pick<SyncSettings, 'categories' | 'workspaceRoots' | 'credentials'>
  /** Session-only passphrase; never persisted. */
  passphrase?: string | null
  /** Plugin data directory (used for the encrypted vault cache). */
  dataDir?: string
}

export interface ScanAllResult extends ScanResult {
  counts: Record<SyncCategory, number>
}

export function emptyCounts(): Record<SyncCategory, number> {
  return { plugins: 0, skills: 0, skillState: 0, mcp: 0, agents: 0, settings: 0, memory: 0, pluginData: 0, credentials: 0 }
}

/**
 * Scans every category that is cheap to read. Category checkboxes are applied
 * by the engine, so the inventory can still show disabled categories. The
 * credentials vault is only built when both the category and the vault toggle
 * are on and a passphrase is available in memory.
 */
export function scanLocal(options: ScanOptions): ScanAllResult {
  const items: ScanResult['items'] = []
  const issues: ScanResult['issues'] = []
  const counts = emptyCounts()

  const collect = (result: ScanResult): void => {
    items.push(...result.items)
    issues.push(...result.issues)
    for (const issue of result.issues) {
      // issues are attached to the category, counts only track items
      void issue
    }
  }

  collect(scanPlugins({ pathCtx: options.pathCtx, profiles: options.profiles }))
  collect(scanSkills({ pathCtx: options.pathCtx, workspaceRoots: options.settings.workspaceRoots }))
  if (options.settings.categories.skillState) collect(scanSkillState({ pathCtx: options.pathCtx }))
  collect(scanRows({ pathCtx: options.pathCtx, profiles: options.profiles }))
  collect(scanMemory({ pathCtx: options.pathCtx }))
  collect(scanPluginData({ pathCtx: options.pathCtx }))
  const vaultEnabled = options.settings.categories.credentials && options.settings.credentials.enabled
  collect(scanVault({ pathCtx: options.pathCtx, enabled: vaultEnabled, passphrase: options.passphrase ?? null, dataDir: options.dataDir }))

  for (const item of items) {
    const category: SyncCategory =
      item.category === 'plugin'
        ? 'plugins'
        : item.category === 'skill'
          ? 'skills'
          : item.category === 'skillState'
            ? 'skillState'
            : item.category === 'mcp'
              ? 'mcp'
              : item.category === 'agent'
                ? 'agents'
                : item.category === 'setting'
                  ? 'settings'
                  : item.category === 'credentials'
                    ? 'credentials'
                    : item.meta.source === 'memory'
                      ? 'memory'
                      : 'pluginData'
    counts[category] += 1
  }
  return { items, issues, counts }
}
