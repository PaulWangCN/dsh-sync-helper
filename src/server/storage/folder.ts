import { createHash } from 'node:crypto'
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync,
  writeSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import type { SnapshotHead, SpaceManifest } from '../../core/types.js'
import {
  StorageError,
  validateHead,
  validateManifest,
  type CommitInput,
  type CommitResult,
  type StorageAdapter,
} from './types.js'

const LOCK_NAME = '.dsh-sync.lock'
const LOCK_STALE_MS = 120_000
const SNAPSHOT_KEEP = 30

export interface FolderStorageOptions {
  /** Injectable clock for tests. */
  now?: () => Date
}

/**
 * Sync space stored in an ordinary folder: a U disk, a network share, or the
 * local directory of a cloud drive (OneDrive / iCloud / 坚果云 / Dropbox ...).
 * The folder is fully self-describing and can be copied with any file manager.
 *
 * Layout:
 *   dsh-sync.json            space manifest (spaceId, createdAt)
 *   head.json                current snapshot head (revision, items[])
 *   objects/<ab>/<sha256>    content-addressed blobs (immutable)
 *   snapshots/<revision>.json  last N heads, for history / debugging
 */
export class FolderStorage implements StorageAdapter {
  readonly kind = 'folder' as const
  readonly label: string
  private readonly root: string
  private readonly now: () => Date

  constructor(
    readonly folderPath: string,
    options: FolderStorageOptions = {},
  ) {
    this.root = resolve(folderPath)
    this.now = options.now ?? (() => new Date())
    this.label = `folder:${this.root}`
  }

  async readManifest(): Promise<SpaceManifest | null> {
    const file = join(this.root, 'dsh-sync.json')
    if (!existsSync(file)) return null
    return validateManifest(this.readJson(file, 'manifest'))
  }

  async readHead(): Promise<SnapshotHead | null> {
    const file = join(this.root, 'head.json')
    if (!existsSync(file)) return null
    return validateHead(this.readJson(file, 'head'))
  }

  async readObject(hash: string): Promise<Buffer | null> {
    if (!/^[a-f0-9]{64}$/.test(hash)) throw new StorageError('CORRUPT_SPACE', 'invalid object hash')
    const file = join(this.root, 'objects', hash.slice(0, 2), hash)
    if (!existsSync(file)) return null
    return readFileSync(file)
  }

  async commit(input: CommitInput): Promise<CommitResult> {
    const { head } = input
    if (head.items.length > 20_000) throw new StorageError('IO', 'snapshot has too many items')
    mkdirSync(this.root, { recursive: true })
    const release = this.acquireLock()
    try {
      const manifest = await this.readManifest()
      const current = await this.readHead()

      if (current === null) {
        if (input.expectedRevision !== null) {
          throw new StorageError('STALE_REVISION', 'sync space was removed or reset since the last sync')
        }
        if (!input.manifest) throw new StorageError('CORRUPT_SPACE', 'manifest required to initialise a sync space')
        if (head.revision !== 1) throw new StorageError('CORRUPT_SPACE', 'first commit must have revision 1')
      } else {
        if (manifest === null) throw new StorageError('CORRUPT_SPACE', 'sync space has a head but no manifest')
        if (head.spaceId !== manifest.spaceId) throw new StorageError('CORRUPT_SPACE', 'head spaceId does not match manifest')
        if (input.expectedRevision === null) {
          // The caller thought the space was empty, but somebody initialised it meanwhile.
          throw new StorageError('STALE_REVISION', 'sync space was initialised by another computer')
        }
        if (current.revision !== input.expectedRevision) {
          throw new StorageError('STALE_REVISION', `remote revision is ${current.revision}, expected ${input.expectedRevision}`)
        }
        if (head.revision !== current.revision + 1) throw new StorageError('CORRUPT_SPACE', 'new revision must increment by one')
      }

      for (const object of input.objects) {
        this.writeObject(object.hash, object.bytes)
      }

      // Persist the previous head as a numbered snapshot before moving forward.
      if (current && current.revision !== head.revision) {
        this.writeSnapshot(current)
      }
      this.writeSnapshot(head)
      this.writeJsonAtomic(join(this.root, 'dsh-sync.json'), input.manifest ?? manifest)
      // head.json is the commit point: write it last, atomically.
      this.writeJsonAtomic(join(this.root, 'head.json'), head)
      this.pruneSnapshots(head.revision)
      return { revision: head.revision, head }
    } finally {
      release()
    }
  }

  private readJson(file: string, what: string): unknown {
    let text: string
    try {
      text = readFileSync(file, 'utf8')
    } catch (error) {
      throw new StorageError('IO', `cannot read sync ${what}: ${(error as Error).message}`)
    }
    try {
      return JSON.parse(text)
    } catch {
      throw new StorageError('CORRUPT_SPACE', `sync ${what} is not valid JSON`)
    }
  }

  private writeObject(hash: string, bytes: Buffer): void {
    if (createHash('sha256').update(bytes).digest('hex') !== hash) {
      throw new StorageError('IO', `object ${hash.slice(0, 12)} does not match its hash`)
    }
    const dir = join(this.root, 'objects', hash.slice(0, 2))
    const target = join(dir, hash)
    if (existsSync(target)) return
    mkdirSync(dir, { recursive: true })
    writeJsonBytesAtomic(target, bytes)
  }

  private writeSnapshot(head: SnapshotHead): void {
    const dir = join(this.root, 'snapshots')
    mkdirSync(dir, { recursive: true })
    const target = join(dir, `${String(head.revision).padStart(6, '0')}.json`)
    try {
      this.writeJsonAtomic(target, head)
    } catch {
      // History snapshots are a convenience; never fail a commit because of them.
    }
  }

  private pruneSnapshots(currentRevision: number): void {
    try {
      const dir = join(this.root, 'snapshots')
      for (let rev = 1; rev <= currentRevision - SNAPSHOT_KEEP; rev++) {
        rmSync(join(dir, `${String(rev).padStart(6, '0')}.json`), { force: true })
      }
    } catch {
      /* best effort */
    }
  }

  private writeJsonAtomic(file: string, value: unknown): void {
    mkdirSync(dirname(file), { recursive: true })
    writeJsonBytesAtomic(file, Buffer.from(JSON.stringify(value, null, 2), 'utf8'))
  }

  private acquireLock(): () => void {
    const lock = join(this.root, LOCK_NAME)
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const fd = openSync(lock, 'wx', 0o600)
        try {
          writeSync(fd, JSON.stringify({ pid: process.pid, at: this.now().toISOString() }))
        } finally {
          closeSync(fd)
        }
        let released = false
        return () => {
          if (released) return
          released = true
          try {
            unlinkSync(lock)
          } catch {
            /* already gone */
          }
        }
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') {
          throw new StorageError('IO', `cannot lock sync folder: ${(error as Error).message}`)
        }
        try {
          const now = this.now().getTime()
          let lockedAt = Number.NaN
          try {
            const parsed = JSON.parse(readFileSync(lock, 'utf8')) as { at?: unknown }
            lockedAt = typeof parsed.at === 'number' ? parsed.at : typeof parsed.at === 'string' ? Date.parse(parsed.at) : Number.NaN
          } catch {
            /* an unreadable lock falls back to its mtime */
          }
          const age = Number.isFinite(lockedAt) ? now - lockedAt : now - statSync(lock).mtimeMs
          if (age > LOCK_STALE_MS) {
            rmSync(lock, { force: true })
            continue
          }
        } catch {
          continue
        }
        throw new StorageError('DEST_LOCKED', 'another sync is writing to this folder right now')
      }
    }
    throw new StorageError('DEST_LOCKED', 'cannot acquire sync folder lock')
  }
}

function writeJsonBytesAtomic(file: string, bytes: Buffer): void {
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`
  try {
    writeFileSync(temp, bytes, { mode: 0o644, flag: 'wx' })
    // Windows rename over an existing file works in Node (MoveFileEx replace).
    renameSync(temp, file)
  } catch (error) {
    try {
      rmSync(temp, { force: true })
    } catch {
      /* ignore */
    }
    throw new StorageError('IO', `cannot write ${file}: ${(error as Error).message}`)
  }
}
