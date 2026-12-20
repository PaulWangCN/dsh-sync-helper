import { existsSync, lstatSync, readdirSync, realpathSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { packTarGz, collectDirectoryEntries } from '../../core/tar.js'
import { sha256Hex } from '../../core/canonical.js'
import type { BlobRef, LocalItem, ScanIssue, ScanResult } from '../../core/types.js'
import { profileDir, type PathContext } from '../paths.js'
import { isRecord, readJsonFile, readPatchRows, sha256 } from './util.js'

export const SELF_PLUGIN_NAME = 'dsh-sync-helper'

export interface PluginsScanOptions {
  pathCtx: PathContext
  profiles: string[]
  /** Current platform tag recorded in descriptors; defaults to `${process.platform}-${process.arch}`. */
  platformTag?: string
}

export type PluginSource = 'npm' | 'git' | 'local'

export interface PluginDescriptor {
  kind: 'plugin'
  profile: string
  name: string
  version: string
  source: PluginSource
  /** npm: name@version, git: original git spec. Absent for local plugins (the tarball is embedded). */
  spec?: string
  enabled: boolean
  /** Present for local plugins: content-addressed tarball stored as an auxiliary object. */
  tarball?: BlobRef
  /** Platform the embedded tarball was built on (informational). */
  builtFor?: string
}

export function currentPlatformTag(): string {
  return `${process.platform}-${process.arch}`
}

const EXCLUDED_DIRS = new Set(['node_modules', '.git', '.tmp', 'coverage', '.vitest', '.cache', '.turbo', '.parcel-cache', '.idea', '.vscode'])

export function shouldExcludeFromPackage(relativePath: string, name: string): boolean {
  if (EXCLUDED_DIRS.has(name)) return true
  if (relativePath === '.DS_Store' || name === 'Thumbs.db') return true
  if (/\.log$/i.test(name) && !relativePath.includes('/')) return true
  return false
}

function classifySpec(spec: string, name: string): { source: PluginSource; normalized: string; version: string } {
  const s = spec.trim()
  if (/^(github:|git\+|git:|git@|ssh:\/\/)/.test(s) || /^https?:\/\/.+\.git(#|$)/.test(s)) {
    return { source: 'git', normalized: s, version: '' }
  }
  if (s.startsWith('npm:')) {
    const rest = s.slice(4)
    return { source: 'npm', normalized: rest, version: rest.startsWith(name + '@') ? rest.slice(name.length + 1) : rest }
  }
  return { source: 'npm', normalized: `${name}@${s}`, version: s }
}

export function scanPlugins(options: PluginsScanOptions): ScanResult {
  const items: LocalItem[] = []
  const issues: ScanIssue[] = []
  const platformTag = options.platformTag ?? currentPlatformTag()

  for (const profile of options.profiles) {
    const dir = profileDir(options.pathCtx, profile)
    const pkgFile = join(dir, 'package.json')
    const pkg = readJsonFile(pkgFile)
    if (!isRecord(pkg)) {
      issues.push({ category: 'plugins', message: `profile ${profile} has no readable package.json` })
      continue
    }
    const deps = isRecord(pkg.dependencies) ? pkg.dependencies : {}
    const dshSection = isRecord(pkg.dsh) ? pkg.dsh : {}
    const profileSection = isRecord(dshSection.profile) ? dshSection.profile : {}
    const bundles = Array.isArray(profileSection.bundles) ? profileSection.bundles.filter((b): b is string => typeof b === 'string') : []
    const patchRows = readPatchRows(join(dir, 'cordis.patch.yml'))
    const patchNames = new Set<string>()
    for (const row of [...patchRows.top, ...patchRows.inserted]) {
      if (typeof row.name === 'string') patchNames.add(row.name)
    }

    const listed = new Set<string>()
    for (const [name, rawSpec] of Object.entries(deps)) {
      if (name === SELF_PLUGIN_NAME || typeof rawSpec !== 'string') continue
      listed.add(name)
      try {
        const item = buildPluginItem({ profile, name, spec: rawSpec, dir, bundles, patchNames, platformTag, issues })
        if (item) items.push(item)
      } catch (error) {
        issues.push({ category: 'plugins', itemId: `plugin:${profile}:${name}`, message: (error as Error).message })
      }
    }

    // Unlisted linked plugins (junctions in node_modules that are not in dependencies).
    const nodeModules = join(dir, 'node_modules')
    if (existsSync(nodeModules)) {
      let names: string[] = []
      try {
        names = readdirSync(nodeModules)
      } catch {
        names = []
      }
      for (const entry of names.sort()) {
        if (entry.startsWith('.') || entry === 'bin') continue
        const candidates: string[] = []
        if (entry.startsWith('@')) {
          try {
            for (const child of readdirSync(join(nodeModules, entry)).sort()) candidates.push(`${entry}/${child}`)
          } catch {
            /* ignore */
          }
        } else {
          candidates.push(entry)
        }
        for (const name of candidates) {
          if (listed.has(name) || name === SELF_PLUGIN_NAME) continue
          const linkPath = join(nodeModules, ...name.split('/'))
          try {
            if (!lstatSync(linkPath).isSymbolicLink()) continue
            const target = realpathSync(linkPath)
            const targetPkg = readJsonFile(join(target, 'package.json'))
            if (!isRecord(targetPkg)) continue
            const item = buildPluginItem({ profile, name, spec: `link:${target}`, dir, bundles, patchNames, platformTag, issues, forceEnabled: patchNames.has(name) || bundles.includes(name) })
            if (item) items.push(item)
          } catch {
            /* unreadable link: ignore */
          }
        }
      }
    }
  }
  items.sort((a, b) => a.id.localeCompare(b.id))
  return { items, issues }
}

function buildPluginItem(args: {
  profile: string
  name: string
  spec: string
  dir: string
  bundles: string[]
  patchNames: Set<string>
  platformTag: string
  issues: ScanIssue[]
  forceEnabled?: boolean
}): LocalItem | null {
  const { profile, name, spec, dir, bundles, platformTag, issues } = args
  const enabled = args.forceEnabled ?? bundles.includes(name)
  const originPath = join(dir, 'package.json')
  const nodesDir = join(dir, 'node_modules', ...name.split('/'))
  const installedPkg = readJsonFile(join(nodesDir, 'package.json'))
  const installedVersion = isRecord(installedPkg) && typeof installedPkg.version === 'string' ? installedPkg.version : ''

  if (spec.startsWith('link:') || spec.startsWith('file:')) {
    const rawTarget = spec.slice(spec.indexOf(':') + 1).trim()
    let target: string | null = null
    const direct = resolve(dir, rawTarget)
    if (existsSync(join(direct, 'package.json'))) target = direct
    if (!target) {
      try {
        const real = realpathSync(nodesDir)
        if (existsSync(join(real, 'package.json'))) target = real
      } catch {
        /* not installed */
      }
    }
    if (!target) {
      issues.push({ category: 'plugins', itemId: `plugin:${profile}:${name}`, message: `local plugin ${name} was not found at its link target on this machine` })
      return null
    }
    const realDir = realpathSync(target)
    const pkg = readJsonFile(join(realDir, 'package.json'))
    const version = isRecord(pkg) && typeof pkg.version === 'string' ? pkg.version : '0.0.0'
    const entries = collectDirectoryEntries(realDir, name, {
      exclude: shouldExcludeFromPackage,
      onSkip: (relativePath, reason) => {
        if (reason !== 'symlink skipped') issues.push({ category: 'plugins', itemId: `plugin:${profile}:${name}`, message: `packaging ${name}: skipped ${relativePath} (${reason})` })
      },
    })
    if (!entries.some((e) => e.path === `${name}/package.json`)) {
      issues.push({ category: 'plugins', itemId: `plugin:${profile}:${name}`, message: `local plugin ${name} has no package.json` })
      return null
    }
    const tarBytes = packTarGz(entries, { level: 6 })
    const tarHash = sha256(tarBytes)
    const descriptor: PluginDescriptor = {
      kind: 'plugin',
      profile,
      name,
      version,
      source: 'local',
      enabled,
      tarball: { hash: tarHash, size: tarBytes.length },
      builtFor: platformTag,
    }
    const bytes = Buffer.from(JSON.stringify(descriptor), 'utf8')
    const hash = sha256Hex(bytes)
    return {
      id: `plugin:${profile}:${name}`,
      category: 'plugin',
      name,
      hash,
      blob: { hash, size: bytes.length },
      meta: {
        source: 'local',
        version,
        scope: 'profile',
        profile,
        platform: platformTag,
        machineBound: false,
        origin: 'link',
        tarballSize: tarBytes.length,
      },
      bytes,
      json: descriptor,
      extraObjects: [{ hash: tarHash, bytes: tarBytes }],
      originPath,
    }
  }

  const classified = classifySpec(spec, name)
  const descriptor: PluginDescriptor = {
    kind: 'plugin',
    profile,
    name,
    version: installedVersion || classified.version,
    source: classified.source,
    spec: classified.normalized,
    enabled,
  }
  const bytes = Buffer.from(JSON.stringify(descriptor), 'utf8')
  const hash = sha256Hex(bytes)
  return {
    id: `plugin:${profile}:${name}`,
    category: 'plugin',
    name,
    hash,
    blob: { hash, size: bytes.length },
    meta: {
      source: classified.source,
      version: descriptor.version,
      scope: 'profile',
      profile,
      platform: platformTag,
      machineBound: false,
    },
    bytes,
    json: descriptor,
    originPath,
  }
}
