import { gunzipSync, gzipSync } from 'node:zlib'
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'

/**
 * A small, dependency-free ustar/PAX tar writer and reader. It exists so the
 * plugin can pack skill directories and plugin tarballs on any OS without
 * shelling out to `tar`, whose flags and availability differ between Windows,
 * macOS and Linux. Only regular files and directories are supported;
 * symlinks are intentionally rejected on read (a sync space is untrusted
 * input and must never be able to plant a link that escapes the target dir).
 */

const BLOCK = 512

export interface TarEntry {
  /** POSIX relative path, e.g. "skills/archify/SKILL.md". */
  path: string
  type?: 'file' | 'dir'
  data?: Buffer
  mode?: number
  mtime?: number
}

export class TarError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TarError'
  }
}

export function normalizeTarPath(input: string): string {
  if (typeof input !== 'string' || input.length === 0) throw new TarError('empty archive path')
  if (input.includes('\0')) throw new TarError('archive path contains NUL')
  const replaced = input.replace(/\\/g, '/')
  if (replaced.startsWith('/') || /^[a-zA-Z]:/.test(replaced)) throw new TarError(`absolute archive path rejected: ${input}`)
  const parts: string[] = []
  for (const part of replaced.split('/')) {
    if (part === '' || part === '.') continue
    if (part === '..') throw new TarError(`path traversal rejected: ${input}`)
    parts.push(part)
  }
  if (parts.length === 0) throw new TarError(`archive path resolves to root: ${input}`)
  return parts.join('/')
}

function writeOctal(buf: Buffer, offset: number, length: number, value: number): void {
  const text = Math.max(0, Math.floor(value)).toString(8).padStart(length - 1, '0').slice(-(length - 1))
  buf.write(text, offset, length - 1, 'ascii')
  buf[offset + length - 1] = 0
}

function readString(buf: Buffer, offset: number, length: number): string {
  const slice = buf.subarray(offset, offset + length)
  const end = slice.indexOf(0)
  return slice.subarray(0, end === -1 ? slice.length : end).toString('utf8')
}

function readOctal(buf: Buffer, offset: number, length: number): number {
  const text = readString(buf, offset, length).trim()
  if (text === '') return 0
  if (!/^[0-7]+$/.test(text)) {
    // GNU base-256 encoding (high bit set) for very large values.
    if (buf[offset] & 0x80) {
      let value = 0
      for (let i = 1; i < length; i++) value = value * 256 + buf[offset + i]
      return value
    }
    throw new TarError(`invalid octal field: ${text}`)
  }
  return parseInt(text, 8)
}

function buildHeader(name: string, prefix: string, size: number, mode: number, mtime: number, typeflag: string): Buffer {
  const header = Buffer.alloc(BLOCK, 0)
  header.write(name, 0, 100, 'utf8')
  writeOctal(header, 100, 8, mode)
  writeOctal(header, 108, 8, 0)
  writeOctal(header, 116, 8, 0)
  writeOctal(header, 124, 12, size)
  writeOctal(header, 136, 12, Math.floor(mtime))
  header.fill(0x20, 148, 156)
  header.write(typeflag, 156, 1, 'ascii')
  header.write('ustar\0', 257, 6, 'binary')
  header.write('00', 263, 2, 'ascii')
  header.write(prefix, 345, 155, 'utf8')
  let sum = 0
  for (let i = 0; i < BLOCK; i++) sum += header[i]
  const chk = sum.toString(8).padStart(6, '0')
  header.write(chk, 148, 6, 'ascii')
  header[154] = 0
  header[155] = 0x20
  return header
}

function padSize(size: number): number {
  return Math.ceil(size / BLOCK) * BLOCK
}

function paxRecord(key: string, value: string): string {
  const body = ` ${key}=${value}\n`
  const bodyBytes = Buffer.byteLength(body, 'utf8')
  let total = bodyBytes + String(bodyBytes).length
  while (String(total).length + bodyBytes !== total) total = String(total).length + bodyBytes
  return `${total}${body}`
}

function splitUstarPath(path: string): { name: string; prefix: string } | null {
  if (Buffer.byteLength(path, 'utf8') <= 100) return { name: path, prefix: '' }
  for (let i = path.length - 1; i > 0; i--) {
    if (path[i] !== '/') continue
    const prefix = path.slice(0, i)
    const name = path.slice(i + 1)
    if (Buffer.byteLength(prefix, 'utf8') <= 155 && Buffer.byteLength(name, 'utf8') <= 100) return { name, prefix }
  }
  return null
}

export function createTar(entries: TarEntry[], options: { mtime?: number } = {}): Buffer {
  const chunks: Buffer[] = []
  const seen = new Set<string>()
  const normalized: TarEntry[] = []
  const addParents = (path: string, mtime: number): void => {
    const parts = path.split('/')
    for (let i = 1; i < parts.length; i++) {
      const dir = parts.slice(0, i).join('/')
      if (seen.has(dir)) continue
      seen.add(dir)
      normalized.push({ path: dir, type: 'dir', mode: 0o755, mtime })
    }
  }
  for (const entry of entries) {
    const path = normalizeTarPath(entry.path)
    const mtime = entry.mtime ?? options.mtime ?? Math.floor(Date.now() / 1000)
    addParents(path, mtime)
    if (seen.has(path)) {
      // Explicit later entries replace the placeholder parent (unlikely but deterministic).
      const idx = normalized.findIndex((e) => e.path === path)
      if (idx >= 0) normalized.splice(idx, 1)
    }
    seen.add(path)
    normalized.push({ ...entry, path, mtime })
  }
  for (const entry of normalized) {
    const isDir = entry.type === 'dir'
    const data = isDir ? Buffer.alloc(0) : (entry.data ?? Buffer.alloc(0))
    if (!isDir && data.length > 0o77777777777) throw new TarError(`file too large for tar: ${entry.path}`)
    const mode = entry.mode ?? (isDir ? 0o755 : 0o644)
    const path = entry.path
    const nonAscii = /[^\x20-\x7e]/.test(path)
    const split = nonAscii ? null : splitUstarPath(path)
    if (!split || nonAscii) {
      // PAX extended header carries the full UTF-8 path.
      const pax = Buffer.from(paxRecord('path', path), 'utf8')
      chunks.push(buildHeader('PaxHeaders/', '', pax.length, 0o644, entry.mtime ?? 0, 'x'))
      chunks.push(pax)
      const padding = padSize(pax.length) - pax.length
      if (padding > 0) chunks.push(Buffer.alloc(padding, 0))
      chunks.push(buildHeader(path.slice(-100), '', data.length, mode, entry.mtime ?? 0, isDir ? '5' : '0'))
    } else {
      chunks.push(buildHeader(split.name, split.prefix, data.length, mode, entry.mtime ?? 0, isDir ? '5' : '0'))
    }
    if (!isDir && data.length > 0) {
      chunks.push(data)
      const padding = padSize(data.length) - data.length
      if (padding > 0) chunks.push(Buffer.alloc(padding, 0))
    }
  }
  chunks.push(Buffer.alloc(BLOCK * 2, 0))
  return Buffer.concat(chunks)
}

export interface ParsedTarEntry {
  path: string
  type: 'file' | 'dir'
  mode: number
  mtime: number
  data: Buffer
}

export interface TarReadOptions {
  maxEntries?: number
  maxTotalSize?: number
}

export function parseTar(buffer: Buffer, options: TarReadOptions = {}): ParsedTarEntry[] {
  const maxEntries = options.maxEntries ?? 20_000
  const maxTotalSize = options.maxTotalSize ?? 512 * 1024 * 1024
  if (!Buffer.isBuffer(buffer)) throw new TarError('tar input must be a Buffer')
  const out: ParsedTarEntry[] = []
  let offset = 0
  let nextPaxPath: string | null = null
  let totalSize = 0
  let zeroBlocks = 0
  while (offset + BLOCK <= buffer.length) {
    const header = buffer.subarray(offset, offset + BLOCK)
    offset += BLOCK
    if (header.every((byte) => byte === 0)) {
      zeroBlocks++
      if (zeroBlocks >= 2) break
      continue
    }
    zeroBlocks = 0
    const storedChecksum = readOctal(header, 148, 8)
    let sum = 0
    for (let i = 0; i < BLOCK; i++) sum += i >= 148 && i < 156 ? 0x20 : header[i]
    if (sum !== storedChecksum) throw new TarError(`tar header checksum mismatch at offset ${offset - BLOCK}`)
    const typeflag = String.fromCharCode(header[156] || 0x30)
    const size = readOctal(header, 124, 12)
    if (!Number.isSafeInteger(size) || size < 0) throw new TarError('invalid tar entry size')
    if (offset + size > buffer.length) throw new TarError('truncated tar archive')
    const data = buffer.subarray(offset, offset + size)
    offset += padSize(size)
    const mode = readOctal(header, 100, 8)
    const mtime = readOctal(header, 136, 12)
    if (typeflag === 'x' || typeflag === 'g') {
      const pax = data.toString('utf8')
      if (typeflag === 'x') {
        const match = /(?:^|\n)\d+ path=([^\n]*)\n/.exec(pax)
        if (match) nextPaxPath = match[1]
      }
      continue
    }
    if (typeflag === 'L') {
      nextPaxPath = data.toString('utf8').replace(/\0+$/, '')
      continue
    }
    if (typeflag === 'K') continue
    if (typeflag !== '0' && typeflag !== '\0' && typeflag !== '5') {
      throw new TarError(`unsupported tar entry type "${typeflag}" (symlinks and special files are rejected)`)
    }
    const name = readString(header, 0, 100)
    const prefix = readString(header, 345, 155)
    const rawPath = nextPaxPath ?? (prefix ? `${prefix}/${name}` : name)
    nextPaxPath = null
    const path = normalizeTarPath(rawPath.replace(/\/+$/, ''))
    const type = typeflag === '5' ? 'dir' : 'file'
    if (type === 'file') {
      totalSize += data.length
      if (totalSize > maxTotalSize) throw new TarError(`tar archive exceeds size limit (${maxTotalSize} bytes)`)
    }
    if (out.length >= maxEntries) throw new TarError(`tar archive exceeds entry limit (${maxEntries})`)
    out.push({ path, type, mode: mode & 0o777, mtime, data: type === 'file' ? Buffer.from(data) : Buffer.alloc(0) })
  }
  return out
}

export function packTarGz(entries: TarEntry[], options: { mtime?: number; level?: number } = {}): Buffer {
  const tar = createTar(entries, { mtime: options.mtime })
  return options.level === undefined ? gzipSync(tar) : gzipSync(tar, { level: options.level })
}

export function unpackTarGz(buffer: Buffer, options: TarReadOptions = {}): ParsedTarEntry[] {
  let tar: Buffer
  try {
    tar = gunzipSync(buffer, { maxOutputLength: options.maxTotalSize ? options.maxTotalSize + 16 * 1024 * 1024 : undefined })
  } catch (error) {
    throw new TarError(`cannot decompress archive: ${(error as Error).message}`)
  }
  return parseTar(tar, options)
}

/**
 * Recursively reads a directory into tar entries. Paths in the archive are
 * prefixed with `base` (e.g. the skill folder name). Symlinks are skipped and
 * reported through `onSkip`; node_modules-style heavy directories can be
 * excluded with `exclude`.
 */
export function collectDirectoryEntries(
  dir: string,
  base: string,
  options: {
    exclude?: (relativePath: string, name: string) => boolean
    onSkip?: (relativePath: string, reason: string) => void
  } = {},
): TarEntry[] {
  const entries: TarEntry[] = []
  const root = resolve(dir)
  const walk = (current: string): void => {
    let names: string[]
    try {
      names = readdirSync(current)
    } catch (error) {
      options.onSkip?.(relative(root, current).replace(/\\/g, '/') || '.', (error as Error).message)
      return
    }
    for (const name of names.sort()) {
      const abs = join(current, name)
      const rel = relative(root, abs).replace(/\\/g, '/')
      if (options.exclude?.(rel, name)) continue
      let stat
      try {
        stat = lstatSync(abs)
      } catch (error) {
        options.onSkip?.(rel, (error as Error).message)
        continue
      }
      if (stat.isSymbolicLink()) {
        options.onSkip?.(rel, 'symlink skipped')
        continue
      }
      if (stat.isDirectory()) {
        // Fixed mtime keeps archives content-addressed: re-scanning the same
        // files (or files restored on another machine) must yield the same hash.
        entries.push({ path: `${base}/${rel}`, type: 'dir', mode: 0o755, mtime: 0 })
        walk(abs)
      } else if (stat.isFile()) {
        if (stat.size > 128 * 1024 * 1024) {
          options.onSkip?.(rel, 'file larger than 128 MB skipped')
          continue
        }
        entries.push({
          path: `${base}/${rel}`,
          type: 'file',
          data: readFileSync(abs),
          mode: stat.mode & 0o111 ? 0o755 : 0o644,
          mtime: 0,
        })
      } else {
        options.onSkip?.(rel, 'special file skipped')
      }
    }
  }
  walk(root)
  return entries
}

/**
 * Extracts tar entries below `destDir`, refusing any path that would resolve
 * outside it. Returns nothing; throws TarError on the first unsafe entry.
 */
export function extractTarToDir(entries: ParsedTarEntry[], destDir: string): void {
  const root = resolve(destDir)
  if (!existsSync(root)) mkdirSync(root, { recursive: true })
  for (const entry of entries) {
    const path = normalizeTarPath(entry.path)
    const target = resolve(root, ...path.split('/'))
    const rel = relative(root, target)
    if (rel === '' || rel.startsWith('..') || rel.includes(`..${sep}`) || /^[a-zA-Z]:/.test(rel)) {
      throw new TarError(`refusing to extract outside destination: ${entry.path}`)
    }
    if (entry.type === 'dir') {
      mkdirSync(target, { recursive: true })
      continue
    }
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, entry.data)
    if (process.platform !== 'win32') {
      try {
        chmodSync(target, entry.mode & 0o777 || 0o644)
      } catch {
        /* best effort on filesystems without exec bits */
      }
    }
  }
}
