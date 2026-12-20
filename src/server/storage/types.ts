import type { SnapshotHead, SpaceManifest } from '../../core/types.js'

export type StorageErrorCode =
  | 'DEST_NOT_FOUND'
  | 'DEST_LOCKED'
  | 'STALE_REVISION'
  | 'CORRUPT_SPACE'
  | 'AUTH'
  | 'NETWORK'
  | 'INVALID_DEST'
  | 'GIT_MISSING'
  | 'IO'

export class StorageError extends Error {
  constructor(
    readonly code: StorageErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'StorageError'
  }
}

export interface CommitObject {
  hash: string
  bytes: Buffer
}

export interface CommitInput {
  /** Revision the caller planned against; null means "the space must be empty". */
  expectedRevision: number | null
  /** New head (revision must already be expectedRevision + 1 or 1 for a new space). */
  head: SnapshotHead
  /** Objects to store (all objects referenced by head must be present after this commit). */
  objects: CommitObject[]
  /** Created when the space is initialised; must be supplied for the first commit. */
  manifest?: SpaceManifest
  message: string
}

export interface CommitResult {
  revision: number
  head: SnapshotHead
}

export interface StorageAdapter {
  readonly kind: 'folder' | 'git'
  /** Human-readable, credential-free destination description. */
  readonly label: string
  readManifest(): Promise<SpaceManifest | null>
  readHead(): Promise<SnapshotHead | null>
  readObject(hash: string): Promise<Buffer | null>
  commit(input: CommitInput): Promise<CommitResult>
  /** Refresh remote state (git fetch); no-op for folders. */
  refresh?(): Promise<void>
}

export function validateManifest(value: unknown): SpaceManifest {
  const raw = value as Partial<SpaceManifest> | null
  if (!raw || typeof raw !== 'object' || raw.kind !== 'dsh-sync-space' || raw.format !== 1 || typeof raw.spaceId !== 'string' || !raw.spaceId) {
    throw new StorageError('CORRUPT_SPACE', 'sync space manifest is missing or invalid')
  }
  return raw as SpaceManifest
}

export function validateHead(value: unknown): SnapshotHead {
  const raw = value as Partial<SnapshotHead> | null
  if (
    !raw ||
    typeof raw !== 'object' ||
    raw.kind !== 'dsh-sync-head' ||
    raw.format !== 1 ||
    typeof raw.spaceId !== 'string' ||
    typeof raw.revision !== 'number' ||
    !Number.isInteger(raw.revision) ||
    raw.revision < 1 ||
    !Array.isArray(raw.items)
  ) {
    throw new StorageError('CORRUPT_SPACE', 'sync head is missing or invalid')
  }
  for (const item of raw.items) validateHeadItem(item)
  return raw as SnapshotHead
}

export function validateHeadItem(item: unknown): void {
  const raw = item as Record<string, unknown> | null
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || typeof raw.hash !== 'string' || !/^[a-f0-9]{64}$/.test(raw.hash)) {
    throw new StorageError('CORRUPT_SPACE', 'sync head contains an invalid item')
  }
  const blob = raw.blob as Record<string, unknown> | undefined
  if (!blob || typeof blob.hash !== 'string' || typeof blob.size !== 'number') {
    throw new StorageError('CORRUPT_SPACE', 'sync head item has an invalid blob reference')
  }
  if (typeof raw.category !== 'string' || typeof raw.name !== 'string') {
    throw new StorageError('CORRUPT_SPACE', 'sync head item is missing category or name')
  }
}
