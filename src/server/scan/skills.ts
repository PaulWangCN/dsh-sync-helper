import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { collectDirectoryEntries, packTarGz } from '../../core/tar.js'
import { shortHash } from '../../core/canonical.js'
import type { LocalItem, ScanIssue, ScanResult } from '../../core/types.js'
import { toPortablePath, type PathContext } from '../paths.js'
import { isRecord, makeBlobItem, makeJsonItem, readJsonFile, readTextIfExists } from './util.js'

export interface SkillsScanOptions {
  pathCtx: PathContext
  workspaceRoots: string[]
}

export function skillDescription(skillDir: string): string | undefined {
  const text = readTextIfExists(join(skillDir, 'SKILL.md'))
  return text ? skillDescriptionFromText(text) : undefined
}

function listSkillDirs(root: string): string[] {
  if (!existsSync(root)) return []
  try {
    return readdirSync(root, { withFileTypes: true })
      .filter((d) => !d.name.startsWith('.') && (d.isDirectory() || d.isSymbolicLink()))
      .filter((d) => {
        try {
          return statSync(join(root, d.name, 'SKILL.md')).isFile()
        } catch {
          return false
        }
      })
      .map((d) => d.name)
      .sort()
  } catch {
    return []
  }
}

export function scanSkills(options: SkillsScanOptions): ScanResult {
  const items: LocalItem[] = []
  const issues: ScanIssue[] = []
  const userRoot = join(options.pathCtx.dshHome, 'skills')

  for (const name of listSkillDirs(userRoot)) {
    const dir = join(userRoot, name)
    try {
      const entries = collectDirectoryEntries(dir, SKILL_TAR_BASE, {
        exclude: (_rel, n) => n === 'node_modules' || n === '.git' || n === '.DS_Store' || n === 'Thumbs.db',
      })
      const bytes = packTarGz(entries, { level: 6 })
      items.push(
        makeBlobItem({
          id: `skill:user:${name}`,
          category: 'skill',
          name,
          meta: { scope: 'user', skillScope: 'user', description: skillDescription(dir), platform: process.platform },
          bytes,
          originPath: dir,
        }),
      )
    } catch (error) {
      issues.push({ category: 'skills', itemId: `skill:user:${name}`, message: (error as Error).message })
    }
  }

  for (const rootRaw of options.workspaceRoots) {
    const root = resolve(rootRaw)
    const skillRoot = join(root, '.dsh', 'skills')
    if (!existsSync(skillRoot)) continue
    const portableRoot = toPortablePath(root, options.pathCtx)
    const key = shortHash(portableRoot, 8)
    for (const name of listSkillDirs(skillRoot)) {
      const dir = join(skillRoot, name)
      try {
        const entries = collectDirectoryEntries(dir, SKILL_TAR_BASE, {
          exclude: (_rel, n) => n === 'node_modules' || n === '.git' || n === '.DS_Store' || n === 'Thumbs.db',
        })
        const bytes = packTarGz(entries, { level: 6 })
        items.push(
          makeBlobItem({
            id: `skill:workspace:${key}:${name}`,
            category: 'skill',
            name,
            meta: { scope: 'workspace', skillScope: 'workspace', workspaceRoot: portableRoot, description: skillDescription(dir), platform: process.platform },
            bytes,
            originPath: dir,
          }),
        )
      } catch (error) {
        issues.push({ category: 'skills', itemId: `skill:workspace:${key}:${name}`, message: (error as Error).message })
      }
    }
  }
  items.sort((a, b) => a.id.localeCompare(b.id))
  return { items, issues }
}

/** Every skill archive uses this constant root folder, so the content hash does not depend on the skill's directory name (renames / "keep both" siblings stay stable). */
export const SKILL_TAR_BASE = 'skill'
export const SKILL_HUB_FILE = 'dsh-skill-hub.json'

export interface SkillStateValue {
  kind: 'skillState'
  name: string
  disabled: boolean
  disabledAt?: number
  tags: string[]
  sources: string[]
  /**
   * Full definitions of the tags / sources this skill belongs to, so a brand
   * new machine (without dsh-skill-hub.json) can rebuild them losslessly.
   */
  definitions?: { tags: Record<string, unknown>[]; sources: Record<string, unknown>[] }
}

export function sourceIdentity(source: Record<string, unknown>): string {
  return `${typeof source.repo === 'string' ? source.repo : ''}@${typeof source.ref === 'string' ? source.ref : ''}`
}

export function collectSkillDefinitions(hub: Record<string, unknown>, name: string): { tags: Record<string, unknown>[]; sources: Record<string, unknown>[] } {
  const tags: Record<string, unknown>[] = []
  const sources: Record<string, unknown>[] = []
  if (Array.isArray(hub.tags)) {
    for (const tag of hub.tags) {
      if (isRecord(tag) && typeof tag.name === 'string' && Array.isArray(tag.skillNames) && tag.skillNames.includes(name)) {
        tags.push(JSON.parse(JSON.stringify(tag)) as Record<string, unknown>)
      }
    }
  }
  if (Array.isArray(hub.sources)) {
    for (const source of hub.sources) {
      if (isRecord(source) && typeof source.repo === 'string' && Array.isArray(source.skills) && source.skills.includes(name)) {
        sources.push(JSON.parse(JSON.stringify(source)) as Record<string, unknown>)
      }
    }
  }
  return { tags, sources }
}

export function hubSkillState(hub: unknown): Map<string, { disabled: boolean; disabledAt?: number; tags: string[]; sources: string[] }> {
  const map = new Map<string, { disabled: boolean; disabledAt?: number; tags: string[]; sources: string[] }>()
  if (!isRecord(hub)) return map
  const ensure = (name: string) => {
    let entry = map.get(name)
    if (!entry) {
      entry = { disabled: false, tags: [], sources: [] }
      map.set(name, entry)
    }
    return entry
  }
  if (Array.isArray(hub.disabled)) {
    for (const raw of hub.disabled) {
      if (!isRecord(raw) || typeof raw.name !== 'string' || !raw.name) continue
      const entry = ensure(raw.name)
      entry.disabled = true
      if (typeof raw.disabledAt === 'number') entry.disabledAt = raw.disabledAt
    }
  }
  if (Array.isArray(hub.tags)) {
    for (const tag of hub.tags) {
      if (!isRecord(tag) || typeof tag.name !== 'string' || !Array.isArray(tag.skillNames)) continue
      for (const name of tag.skillNames) {
        if (typeof name === 'string' && name) ensure(name).tags.push(tag.name)
      }
    }
  }
  if (Array.isArray(hub.sources)) {
    for (const source of hub.sources) {
      if (!isRecord(source) || typeof source.repo !== 'string' || !Array.isArray(source.skills)) continue
      const id = `${source.repo}@${typeof source.ref === 'string' ? source.ref : ''}`
      for (const name of source.skills) {
        if (typeof name === 'string' && name) ensure(name).sources.push(id)
      }
    }
  }
  for (const entry of map.values()) {
    entry.tags = [...new Set(entry.tags)].sort()
    entry.sources = [...new Set(entry.sources)].sort()
  }
  return map
}

/**
 * Per-skill enable/disable, tag membership and source membership, keyed by
 * skill name rather than by local path.
 */
export function scanSkillState(options: { pathCtx: PathContext }): ScanResult {
  const items: LocalItem[] = []
  const issues: ScanIssue[] = []
  const file = join(options.pathCtx.dshHome, SKILL_HUB_FILE)
  if (!existsSync(file)) return { items, issues }
  const hub = readJsonFile(file)
  if (!isRecord(hub)) {
    issues.push({ category: 'skillState', message: 'dsh-skill-hub.json is unreadable; skill enable state was skipped' })
    return { items, issues }
  }
  const states = hubSkillState(hub)
  const userRoot = join(options.pathCtx.dshHome, 'skills')
  for (const name of listSkillDirs(userRoot)) {
    if (!states.has(name)) states.set(name, { disabled: false, tags: [], sources: [] })
  }
  for (const name of [...states.keys()].sort()) {
    const state = states.get(name)!
    const value: SkillStateValue = {
      kind: 'skillState',
      name,
      disabled: state.disabled,
      tags: state.tags,
      sources: state.sources,
    }
    if (state.disabled && state.disabledAt !== undefined) value.disabledAt = state.disabledAt
    const definitions = collectSkillDefinitions(hub, name)
    if (definitions.tags.length > 0 || definitions.sources.length > 0) value.definitions = definitions
    items.push(
      makeJsonItem({
        id: `skillstate:${name}`,
        category: 'skillState',
        name,
        meta: { source: 'skill-hub', scope: 'user', disabled: state.disabled },
        value,
        originPath: file,
      }),
    )
  }
  return { items, issues }
}

export function localSkillPath(pathCtx: PathContext, name: string): { path: string; root: string; description: string } {
  const dir = join(pathCtx.dshHome, 'skills', name)
  return {
    path: join(dir, 'SKILL.md'),
    root: 'user-dsh',
    description: skillDescription(dir) ?? '',
  }
}

export function skillDescriptionFromText(text: string): string | undefined {
  if (!text.startsWith('---')) return undefined
  const end = text.indexOf('\n---', 3)
  const front = end === -1 ? text.slice(0, 2000) : text.slice(0, end)
  const match = /^description:\s*(.+)$/m.exec(front)
  if (!match) return undefined
  const raw = match[1].trim().replace(/^["']|["']$/g, '')
  return raw.length > 160 ? `${raw.slice(0, 157)}…` : raw
}
