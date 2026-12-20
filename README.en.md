# DSH Sync Helper · dsh-sync-helper

> **Switch computers — your DeepSeek Harness setup comes with you.**
> One click to sync your plugins, skills, MCP servers, models and settings. Sessions and private data are never synced by default.

[![License: MIT](https://img.shields.io/badge/license-MIT-2ea44f.svg)](LICENSE)
[![DSH Plugin](https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f46e5.svg)](https://github.com/PaulWangCN/dsh-sync-helper)
[![Node](https://img.shields.io/badge/node-%E2%89%A520-339933.svg)](package.json)

[中文](README.md) · **English**

---

## What is this plugin for?

You tuned DSH on your home computer: installed a bunch of plugins, collected dozens of skills, configured MCP servers and picked your default model. On the office computer, you start from zero.

**DSH Sync Helper** turns your configured DSH environment into a **sync space** that lives in a **Git repository** or in a **USB drive / cloud-synced folder / NAS folder**. On the new computer, install this plugin, point it at the same location and press **Sync now** — your environment is back.

```
this computer ~/.dsh                    sync space (Git repo / folder)                   new computer ~/.dsh
┌──────────────────┐   scan & pack    ┌──────────────────────────┐   preview & apply   ┌──────────────────┐
│ plugins  skills   │ ───────────────▶ │ head.json  snapshots/    │ ──────────────────▶ │ plugins  skills   │
│ MCP  models  etc. │ ◀─────────────── │ objects/  dsh-sync.json  │ ◀────────────────── │ MCP  models  etc. │
└──────────────────┘  pull & 3-way     └──────────────────────────┘    push local edits └──────────────────┘
```

Open **Settings → Sync Helper**. The whole UI is bilingual (Chinese first, English included).

---

## What gets synced

| Category | What is synced | Default |
| --- | --- | --- |
| Installed plugins | Name + source + **exact version**, reinstalled on the new machine from the inventory. Local development plugins are packed as plugin artefacts, so they do not depend on paths from the old machine. | ✅ |
| Skill files | User-level `~/.dsh/skills` plus `.dsh/skills` in the workspaces you select | ✅ |
| Skill on/off state | Enabled / disabled state, tag groups and source groups from Skill Hub (mapped by skill identity, no absolute paths) | ✅ |
| MCP servers | MCP connection rows in your profile; `$HOME` / `$DSH_HOME` are normalised to placeholders | ✅ |
| Agent presets | Custom agent preset configuration | ✅ |
| Models & general settings | Default model, provider references, theme, etc. (only the env var *names* for API keys, never the secrets) | ✅ |
| Global memory | Long-term memory in `~/.dsh/memory` | ⬜ off by default |
| Plugin private data | Per-plugin data directories under `~/.dsh/data/<plugin>` | ⬜ off by default |
| Encrypted credentials vault (experimental) | **Service credentials** such as API keys from `.credentials.yaml`, encrypted with your passphrase | ⬜ off by default |

**Never synced**: sessions and messages, attachments, logs, caches, runtimes, backups, machine identifiers, login state / device tokens / browser sessions, and this plugin's own data directory.

---

## Three ways to sync

| Destination | Good for | Notes |
| --- | --- | --- |
| **Git repository** | Several computers, history | Recommended: a **private** GitHub repo, or any self-hosted Git. Authentication is delegated to your local Git credential manager or SSH key — the plugin never stores Git tokens. |
| **Local folder / USB drive** | Fully offline, portable | A sync space is just ordinary files; copy it around freely. |
| **Cloud-synced folder** | You already use OneDrive / Dropbox / iCloud / Nutstore | Point at the local folder your cloud client syncs. |

The destination is **per-computer local configuration** and is never written into the sync space.

---

## Installation

Requirements: DeepSeek Harness ≥ `0.3.0-rc.4` (this plugin is developed and verified on it), Node.js ≥ 20.

**Install from GitHub** (requires `git` on the machine to reach GitHub):

```bash
dsh plugin --profile desktop add github:PaulWangCN/dsh-sync-helper
```

**Or clone and install locally** (handy when hacking on it):

```bash
git clone https://github.com/PaulWangCN/dsh-sync-helper.git
dsh plugin --profile desktop add file:<absolute path to the clone>
```

Restart DSH afterwards (or wait for hot reload) and open **Settings → Sync Helper**.

> Prebuilt `lib/` is committed, so installing through Git needs no build step. A `file:` install copies the package into the profile; after editing the source run `npm run build` and reinstall (or copy `lib/`).

---

## Quick start

1. Install the plugin on the first computer and open **Settings → Sync Helper**.
2. **Destination**: enter your private Git repository URL (e.g. `https://github.com/<you>/dsh-env-sync.git`), or pick a local / USB / cloud-synced folder, then press **Test connection**.
3. **Content**: tick the categories and profiles you want (the active profile is always included), then **Save settings**.
4. Press **Sync now** → review the **preview** (n items to upload) → **Confirm sync**. The baseline is created and the sync is recorded in history.
5. On the second computer: install the plugin → enter the **same destination** → **Sync now** → review → done. Existing sync-space items are adopted by default; items that only exist locally are added only if you tick them.

From then on, change a skill, MCP row, setting or plugin on either machine and press **Sync now**. If both sides changed the same item, it shows up as a conflict for you to resolve.

---

## Automatic sync

In the **Auto sync** section you can configure:

- **Enable** (off by default; once enabled, every 30 minutes by default)
- **Interval**: every N minutes
- **Daily times**: 24-hour `HH:MM`, any number of them
- **Catch up once after DSH starts**, **best-effort sync before DSH exits** (both on by default)
- **Auto-apply low-risk changes** (on by default)

Rules:

- Runs only from a background timer **while DSH is running**. No system scheduled task is installed; if DSH is closed, the next launch catches up.
- **The first sync on every computer is always confirmed manually.** Auto sync starts only after a baseline exists.
- Auto sync **only auto-applies low-risk changes**: skill files/state, MCP and settings. **Installing / upgrading / uninstalling plugins, overwriting a local skill with the same name, and any conflict** always wait for a manual sync.
- With "auto-apply low-risk changes" turned off, auto sync only inspects and writes nothing.
- Auto sync always compares against the remote first and never blindly overwrites.

---

## Conflicts, deletions and "local only"

Changes are tracked per **item** (one skill, one plugin, one MCP server, one setting…) against the hash recorded at the last sync, giving real two-way merging:

| Situation | Behaviour |
| --- | --- |
| Only local changed | Upload the new version |
| Only remote changed | Pull it |
| Both changed identically | Already in sync |
| Both changed differently | **Conflict**: "Keep local & upload" / "Use remote" / "Keep both". Nothing is overwritten before you choose |
| First time joining an existing sync space | Sync-space items are adopted; local-only items are not added unless you tick "Add to sync space" in the preview |
| Missing locally, still present remotely | **Neither restored nor removed automatically** — choose "Restore remote version" or "Remove from sync space" |
| Removed remotely but modified locally | Conflict — you decide |
| You deleted something locally | **Deletions never propagate automatically**; only an explicit "Remove from sync space" does |

- Any item can be marked **Local only** under "Local items": never uploaded, never overwritten by the remote. Handy for machine-specific MCP commands.
- Steps that need manual attention (missing profile, missing workspace root, `dsh` CLI not found, plugin install failed…) are listed with a reason and never abort the rest of the sync.

---

## Cross-platform & offline

- **Windows ↔ macOS**: inside a sync space only platform-neutral relative paths (forward slashes) and `$HOME` / `$DSH_HOME` placeholders are stored — no drive letters, no backslashes.
- **Platform-specific content** (Windows `.exe` MCP commands, junctions, local toolchains) is detected as needing local confirmation/configuration on the new machine; Windows paths are never forced onto macOS.
- **Local development plugins** (`link:` / `file:` / junction) are packed into a plugin artefact (without `node_modules`) and installed from that on the new machine — no dependency on `D:\...` paths.
- **npm / Git plugins** are recorded as `name@exact-version` / `git URL + commit` and reinstalled with `dsh plugin add`, which needs network.
- **Offline**: a folder destination needs no network at all; skills, MCP, settings, skill state and local plugins restore offline. **Reinstalling npm / Git plugins needs network** — carrying a complete dependency closure offline is not part of this release.
- In Git mode every sync is a new commit; in folder mode `head.json` is replaced atomically.

---

## Security & privacy

- **Environment only, never data**: sessions, attachments, logs, caches, backups, runtimes, memory and plugin private data are out of scope by default.
- **No secrets by default**: only env-var names / credential references are synced. Use a **private** repository for your personal environment; skill text and configs may contain personal information.
- **Encrypted credentials vault (optional, off by default)**:
  - Collected from `~/.dsh/.credentials.yaml` and `*.config.json` files in the root of `~/.dsh` that contain sensitive keys (secret / token / password / apiKey …). Login tokens, device identifiers and browser sessions are never collected.
  - Encryption: **scrypt** (N=32768, r=8, p=1) derives a 256-bit key, **AES-256-GCM** encrypts and authenticates; the ciphertext is a self-describing JSON envelope.
  - The passphrase lives only in the current DSH process memory — **never written to disk, the sync space or logs**; forgotten on exit. While locked, the vault shows "pending unlock" and does not block other items.
- **Git auth**: your local Git credential manager or SSH key. The plugin stores no Git tokens.
- **Auditable**: a sync space is ordinary files + JSON (`dsh-sync.json`, `head.json`, `snapshots/`, `objects/`); object keys are SHA-256 content hashes.
- **No silent destruction**: overwrites, deletions and removals always require your explicit choice.

> ⚠️ Keep the Git repository holding your personal environment **private**. If it is public, anyone can clone it and read the skills and configs you synced.

---

## Inside a sync space

```
<destination>/
├── dsh-sync.json          # { kind: "dsh-sync-space", format: 1, spaceId, createdAt, ... }
├── head.json              # { kind: "dsh-sync-head", format: 1, spaceId, revision, items: [{ id, category, name, hash, blob, meta, ... }] }
├── snapshots/<rev>.json   # full snapshot per revision (history & restore)
└── objects/<first 2 hex>/<sha256>  # sharded content-addressed objects (JSON or binary)
```

- Item IDs look like `plugin:<profile>:<name>`, `skill:user:<skill>`, `skillstate:<skill>`, `mcp:<id>`, `setting:<id>`, `memory:user`.
- Local state (baseline, history, settings) is stored in `~/.dsh/data/dsh-sync-helper/state.json` — per computer, never synced.
- In Git mode the space is simply the root of the repository's `main` branch (or the branch you choose).

---

## Development

```bash
npm install
npm run build       # build lib/index.js (host) and lib/client.js (settings page)
npm run typecheck   # tsc --noEmit
npm test            # vitest: unit tests + engine / real Git storage integration tests
npm run check       # typecheck + test + build
```

Layout:

```
src/
  core/          pure logic: canonical hashing, tar, three-way merge
  server/        host side: apply(ctx), HTTP routes, sync engine, storage adapters, scanners, appliers, vault
    scan/        collect environment items from ~/.dsh and profiles
    apply/       apply remote items back to this machine
    storage/     folder (atomic files) / git (real git subprocess)
  client/        React settings page (slots.settings.section), i18n, styles
scripts/build.mjs  esbuild bundles host & client (client wrapped for __ModuleLoader__)
test/            vitest suites (incl. local bare Git repo and temp DSH_HOME integration tests)
```

Debugging tip — run a second, isolated DSH web host without touching your live environment:

```powershell
$env:DSH_HOME='D:\dsh-scratch'; dsh web --no-open --port 54799
# the first-launch log prints a tokenised URL; exchange the token for a cookie and call /dsh-sync-helper/*
```

---

## Compatibility & known limitations

- Developed on **DSH 0.3.0-rc.4 / Windows**, with real two-host end-to-end verification (folder and Git destinations, push/restore of skills/MCP/settings, steady state, edit propagation, auto-sync trigger).
- Depends on DSH host internals (profile `cordis.patch.yml`, `package.json`, `dsh-skill-hub.json`, `ctx.settings` / `configEditor`); a DSH upgrade may require adaptation.
- Does not back up sessions, attachments, caches or model weights — it is an **environment** sync tool, not a full backup.
- Auto sync relies on a timer while DSH runs; no system-level scheduled task.
- Encrypted vault only collects the two locations described above; keys stored elsewhere or managed privately by other plugins are not collected.
- Offline reinstall of npm / Git plugins is not implemented; those need network on the target machine.

---

## License

[MIT](LICENSE) © PaulWangCN
