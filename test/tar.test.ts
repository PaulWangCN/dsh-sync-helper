import { describe, expect, it } from 'vitest'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  TarError,
  collectDirectoryEntries,
  createTar,
  extractTarToDir,
  normalizeTarPath,
  packTarGz,
  parseTar,
  unpackTarGz,
} from '../src/core/tar.js'

describe('tar', () => {
  it('round-trips nested, binary, unicode and very long paths', () => {
    const longDir = Array.from({ length: 8 }, (_, i) => `segment-${i}-${'x'.repeat(12)}`).join('/')
    const entries = [
      { path: 'skill/SKILL.md', data: Buffer.from('# 技能\n中文内容', 'utf8'), mode: 0o644 },
      { path: 'skill/bin/run.sh', data: Buffer.from('#!/bin/sh\necho hi\n'), mode: 0o755 },
      { path: 'skill/assets/blob.bin', data: Buffer.from([0, 1, 2, 255, 254, 10, 0]) },
      { path: `skill/${longDir}/deep.txt`, data: Buffer.from('deep') },
      { path: 'skill/空 目录', type: 'dir' as const },
      { path: 'skill/中文目录/说明.txt', data: Buffer.from('说明') },
    ]
    const tar = createTar(entries)
    const parsed = parseTar(tar)
    const files = parsed.filter((e) => e.type === 'file')
    expect(files.map((f) => f.path).sort()).toEqual(
      ['skill/SKILL.md', 'skill/bin/run.sh', 'skill/assets/blob.bin', `skill/${longDir}/deep.txt`, 'skill/中文目录/说明.txt'].sort(),
    )
    expect(files.find((f) => f.path === 'skill/SKILL.md')!.data.toString('utf8')).toBe('# 技能\n中文内容')
    expect(files.find((f) => f.path === 'skill/bin/run.sh')!.mode).toBe(0o755)
    expect(files.find((f) => f.path === 'skill/assets/blob.bin')!.data).toEqual(Buffer.from([0, 1, 2, 255, 254, 10, 0]))
    expect(parsed.some((e) => e.type === 'dir' && e.path === 'skill/空 目录')).toBe(true)
    expect(parsed.some((e) => e.type === 'dir' && e.path === 'skill/中文目录')).toBe(true)

    const gz = packTarGz(entries)
    const unpacked = unpackTarGz(gz)
    expect(unpacked.filter((e) => e.type === 'file')).toHaveLength(5)
  })

  it('rejects absolute and traversal paths in both directions', () => {
    for (const bad of ['/etc/passwd', '../evil', 'a/../../b', '..\\evil', 'C:/Windows/x', '', 'a/..']) {
      expect(() => normalizeTarPath(bad), bad).toThrow(TarError)
    }
    expect(() => createTar([{ path: '../escape.txt', data: Buffer.from('x') }])).toThrow(TarError)
    expect(() => normalizeTarPath('a\\b\\c.txt')).not.toThrow()
    expect(normalizeTarPath('a\\b\\c.txt')).toBe('a/b/c.txt')
  })

  it('rejects symlink entries on read', () => {
    const tar = createTar([{ path: 'link', data: Buffer.from('x') }])
    // Flip typeflag of the first header to '2' (symlink) and recompute the checksum.
    tar[156] = '2'.charCodeAt(0)
    for (let i = 148; i < 156; i++) tar[i] = 0x20
    let sum = 0
    for (let i = 0; i < 512; i++) sum += tar[i]
    tar.write(sum.toString(8).padStart(6, '0'), 148, 6, 'ascii')
    tar[154] = 0
    tar[155] = 0x20
    expect(() => parseTar(tar)).toThrow(/unsupported tar entry type/)
  })

  it('rejects a corrupt header checksum and truncated archives', () => {
    const tar = createTar([{ path: 'a.txt', data: Buffer.alloc(100, 65) }])
    const corrupt = Buffer.from(tar)
    corrupt[10] ^= 0xff
    expect(() => parseTar(corrupt)).toThrow(/checksum/)
    expect(() => parseTar(tar.subarray(0, 600))).toThrow(/truncated/)
  })

  it('extracts below the destination directory', () => {
    const root = mkdtempSync(join(tmpdir(), 'sh-tar-'))
    try {
      const entries = parseTar(createTar([{ path: 'pkg/a/b.txt', data: Buffer.from('hello') }, { path: 'pkg/bin.sh', data: Buffer.from('x'), mode: 0o755 }]))
      extractTarToDir(entries, root)
      expect(readFileSync(join(root, 'pkg', 'a', 'b.txt'), 'utf8')).toBe('hello')
      expect(readFileSync(join(root, 'pkg', 'bin.sh'), 'utf8')).toBe('x')
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('collects a directory with exclusions and prefixes', () => {
    const root = mkdtempSync(join(tmpdir(), 'sh-collect-'))
    try {
      mkdirSync(join(root, 'src'), { recursive: true })
      mkdirSync(join(root, 'node_modules', 'x'), { recursive: true })
      writeFileSync(join(root, 'SKILL.md'), 'hello')
      writeFileSync(join(root, 'src', 'index.ts'), 'export {}')
      writeFileSync(join(root, 'node_modules', 'x', 'index.js'), 'x')
      const entries = collectDirectoryEntries(root, 'my-skill', { exclude: (_rel, name) => name === 'node_modules' })
      const paths = entries.map((e) => e.path)
      expect(paths).toContain('my-skill/SKILL.md')
      expect(paths).toContain('my-skill/src/index.ts')
      expect(paths.some((p) => p.includes('node_modules'))).toBe(false)
      const parsed = unpackTarGz(packTarGz(entries))
      expect(parsed.find((e) => e.path === 'my-skill/src/index.ts')!.data.toString()).toBe('export {}')
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})
