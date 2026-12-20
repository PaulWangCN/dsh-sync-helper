import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { sha256Hex } from '../core/canonical.js'
import { load } from 'js-yaml'
import type { LocalItem, ScanIssue, ScanResult } from '../core/types.js'
import type { PathContext } from './paths.js'
import { isRecord, makeJsonItem } from './scan/util.js'

export class VaultError extends Error {
  constructor(
    readonly code: 'BAD_PASSPHRASE' | 'CORRUPT_VAULT' | 'LOCKED',
    message: string,
  ) {
    super(message)
    this.name = 'VaultError'
  }
}

export interface VaultEnvelope {
  v: 1
  alg: 'aes-256-gcm'
  kdf: { name: 'scrypt'; salt: string; N: number; r: number; p: number }
  iv: string
  tag: string
  data: string
}

export interface SecretFile {
  /** Slash-separated path relative to $DSH_HOME. */
  path: string
  content: string
}

const SCRYPT_N = 1 << 15
const SCRYPT_R = 8
const SCRYPT_P = 1
const KEY_BYTES = 32

export function encryptVault(plain: Buffer, passphrase: string): VaultEnvelope {
  if (typeof passphrase !== 'string' || passphrase.length === 0) throw new VaultError('LOCKED', 'passphrase is empty')
  const salt = randomBytes(16)
  const key = scryptSync(passphrase, salt, KEY_BYTES, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: 256 * 1024 * 1024 })
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const data = Buffer.concat([cipher.update(plain), cipher.final()])
  const tag = cipher.getAuthTag()
  return {
    v: 1,
    alg: 'aes-256-gcm',
    kdf: { name: 'scrypt', salt: salt.toString('base64'), N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P },
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    data: data.toString('base64'),
  }
}

export function decryptVault(envelope: unknown, passphrase: string): Buffer {
  const env = envelope as Partial<VaultEnvelope> | null
  if (
    !env ||
    typeof env !== 'object' ||
    env.v !== 1 ||
    env.alg !== 'aes-256-gcm' ||
    !env.kdf ||
    env.kdf.name !== 'scrypt' ||
    typeof env.kdf.salt !== 'string' ||
    typeof env.iv !== 'string' ||
    typeof env.tag !== 'string' ||
    typeof env.data !== 'string'
  ) {
    throw new VaultError('CORRUPT_VAULT', 'vault envelope is invalid')
  }
  const N = Number(env.kdf.N)
  const r = Number(env.kdf.r)
  const p = Number(env.kdf.p)
  if (!Number.isInteger(N) || N < 1024 || N > 1 << 20 || r < 1 || r > 32 || p < 1 || p > 16) {
    throw new VaultError('CORRUPT_VAULT', 'vault KDF parameters are out of range')
  }
  if (typeof passphrase !== 'string' || passphrase.length === 0) throw new VaultError('LOCKED', 'passphrase is empty')
  const salt = Buffer.from(env.kdf.salt, 'base64')
  const iv = Buffer.from(env.iv, 'base64')
  const tag = Buffer.from(env.tag, 'base64')
  if (salt.length !== 16 || iv.length !== 12 || tag.length !== 16) throw new VaultError('CORRUPT_VAULT', 'vault envelope has invalid field sizes')
  const key = scryptSync(passphrase, salt, KEY_BYTES, { N, r, p, maxmem: 512 * 1024 * 1024 })
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, iv)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(Buffer.from(env.data, 'base64')), decipher.final()])
  } catch {
    throw new VaultError('BAD_PASSPHRASE', 'cannot decrypt vault: wrong passphrase or damaged data')
  }
}

const SENSITIVE_KEY = /(secret|token|password|passwd|api[_-]?key|credential|authorization|private[_-]?key)/i

export function hasSensitiveKeys(value: unknown, depth = 0): boolean {
  if (depth > 8) return false
  if (Array.isArray(value)) return value.some((v) => hasSensitiveKeys(v, depth + 1))
  if (!isRecord(value)) return false
  for (const [key, inner] of Object.entries(value)) {
    if (SENSITIVE_KEY.test(key)) {
      if (typeof inner === 'string' ? inner.length > 0 : inner !== null && inner !== undefined && (!isRecord(inner) || Object.keys(inner).length > 0)) return true
    }
    if (isRecord(inner) || Array.isArray(inner)) {
      if (hasSensitiveKeys(inner, depth + 1)) return true
    }
  }
  return false
}

/**
 * Collects only secret material that is safe to move between machines:
 * API-key records from .credentials.yaml (never grants / login sessions / device
 * records) and config files that embed credentials. Everything is opaque text
 * and gets encrypted before it leaves memory.
 */
export function collectSecretFiles(pathCtx: PathContext): SecretFile[] {
  const files: SecretFile[] = []
  const home = pathCtx.dshHome

  const credFile = join(home, '.credentials.yaml')
  if (existsSync(credFile)) {
    try {
      const parsed = load(readFileSync(credFile, 'utf8')) as { version?: unknown; records?: unknown } | null
      if (isRecord(parsed) && isRecord(parsed.records)) {
        const records: Record<string, unknown> = {}
        for (const [name, record] of Object.entries(parsed.records)) {
          if (isRecord(record) && record.kind === 'api-key') records[name] = record
        }
        if (Object.keys(records).length > 0) {
          const out: Record<string, unknown> = { version: parsed.version ?? 1, records }
          files.push({ path: '.credentials.yaml', content: dumpYaml(out) })
        }
      }
    } catch {
      /* unreadable credentials file: do not guess */
    }
  }

  for (const name of ['lark-mcp.config.json', ...safeRootConfigNames(home)]) {
    if (files.some((f) => f.path === name)) continue
    if (name === 'dsh-sync-helper.config.json') continue
    const file = join(home, name)
    if (!existsSync(file)) continue
    try {
      const text = readFileSync(file, 'utf8')
      let parsed: unknown
      try {
        parsed = JSON.parse(text)
      } catch {
        parsed = null
      }
      if (name === 'lark-mcp.config.json' || (parsed !== null && hasSensitiveKeys(parsed))) {
        files.push({ path: name, content: text })
      }
    } catch {
      /* ignore unreadable config */
    }
  }
  return files
}

function safeRootConfigNames(home: string): string[] {
  try {
    return readdirSync(home, { withFileTypes: true })
      .filter((d) => d.isFile() && /\.config\.json$/i.test(d.name) && d.name !== 'lark-mcp.config.json')
      .map((d) => d.name)
      .sort()
  } catch {
    return []
  }
}

function dumpYaml(value: unknown): string {
  // JSON is valid YAML 1.2; DSH reads .credentials.yaml with js-yaml, so JSON is safe and dependency-free.
  return `${JSON.stringify(value, null, 2)}\n`
}

export const VAULT_CACHE_FILE = 'vault-cache.json'

export function vaultPlaintext(files: SecretFile[]): Buffer {
  return Buffer.from(JSON.stringify({ v: 1, kind: 'dsh-sync-secrets', files }), 'utf8')
}

interface VaultCache {
  plainHash: string
  envelope: VaultEnvelope
}

export function readVaultCache(dataDir: string): VaultCache | null {
  try {
    const parsed = JSON.parse(readFileSync(join(dataDir, VAULT_CACHE_FILE), 'utf8')) as Partial<VaultCache>
    if (parsed && typeof parsed.plainHash === 'string' && parsed.envelope && typeof parsed.envelope === 'object') return parsed as VaultCache
  } catch {
    /* no cache yet */
  }
  return null
}

export function writeVaultCache(dataDir: string, plainHash: string, envelope: VaultEnvelope): void {
  try {
    mkdirSync(dataDir, { recursive: true, mode: 0o700 })
    const temp = join(dataDir, `${VAULT_CACHE_FILE}.${process.pid}.tmp`)
    // The cache only holds ciphertext (never the passphrase or plaintext).
    writeFileSync(temp, JSON.stringify({ plainHash, envelope }), { encoding: 'utf8', mode: 0o600 })
    renameSync(temp, join(dataDir, VAULT_CACHE_FILE))
  } catch {
    try {
      rmSync(join(dataDir, `${VAULT_CACHE_FILE}.${process.pid}.tmp`), { force: true })
    } catch {
      /* ignore */
    }
    /* cache is an optimisation only */
  }
}

export function scanVault(options: { pathCtx: PathContext; enabled: boolean; passphrase?: string | null; dataDir?: string }): ScanResult {
  const items: LocalItem[] = []
  const issues: ScanIssue[] = []
  if (!options.enabled) return { items, issues }
  const files = collectSecretFiles(options.pathCtx)
  if (files.length === 0) return { items, issues }
  if (!options.passphrase) {
    issues.push({ category: 'credentials', itemId: 'credentials:vault', message: 'vault is locked: a passphrase is required to encrypt credentials' })
    return { items, issues }
  }
  const plain = vaultPlaintext(files)
  const plainHash = sha256Hex(plain)
  // Reuse the previous ciphertext when the secret files have not changed so the
  // item hash stays stable between scans (otherwise every scan would look like a local change).
  let envelope: VaultEnvelope | null = null
  if (options.dataDir) {
    const cached = readVaultCache(options.dataDir)
    if (cached && cached.plainHash === plainHash) {
      try {
        decryptVault(cached.envelope, options.passphrase)
        envelope = cached.envelope
      } catch {
        envelope = null
      }
    }
  }
  if (!envelope) {
    envelope = encryptVault(plain, options.passphrase)
    if (options.dataDir) writeVaultCache(options.dataDir, plainHash, envelope)
  }
  items.push(
    makeJsonItem({
      id: 'credentials:vault',
      category: 'credentials',
      name: 'vault',
      meta: { source: 'vault', scope: 'user', encrypted: true, alg: 'aes-256-gcm', kdf: 'scrypt', fileCount: files.length, files: files.map((f) => f.path) },
      value: envelope,
    }),
  )
  return { items, issues }
}

export function decryptVaultFiles(envelope: unknown, passphrase: string): SecretFile[] {
  const plain = decryptVault(envelope, passphrase)
  let parsed: unknown
  try {
    parsed = JSON.parse(plain.toString('utf8'))
  } catch {
    throw new VaultError('CORRUPT_VAULT', 'vault payload is not valid JSON')
  }
  if (!isRecord(parsed) || parsed.v !== 1 || parsed.kind !== 'dsh-sync-secrets' || !Array.isArray(parsed.files)) {
    throw new VaultError('CORRUPT_VAULT', 'vault payload has an unsupported shape')
  }
  const files: SecretFile[] = []
  for (const raw of parsed.files) {
    if (!isRecord(raw) || typeof raw.path !== 'string' || typeof raw.content !== 'string') throw new VaultError('CORRUPT_VAULT', 'vault payload contains an invalid file entry')
    if (raw.path.includes('..') || raw.path.startsWith('/') || raw.path.includes('\\') || raw.path.includes(':')) throw new VaultError('CORRUPT_VAULT', 'vault payload contains an unsafe path')
    files.push({ path: raw.path, content: raw.content })
  }
  return files
}
