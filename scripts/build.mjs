/**
 * Build script for dsh-sync-helper.
 *
 *  - `lib/index.js`  — HOST half, plain ESM loaded by the DSH host process (node builtins external).
 *  - `lib/client.js` — BROWSER half, CommonJS wrapped in `window.__ModuleLoader__.load({ id, factory })`
 *                      exactly like the official plugins; React comes from the shell's loader.
 */
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const libDir = path.join(root, 'lib')
const tmpDir = path.join(root, '.tmp')
const PACKAGE_NAME = 'dsh-sync-helper'
const CLIENT_EXTERNALS = ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client']

async function buildHost() {
  await build({
    absWorkingDir: root,
    entryPoints: ['src/server/index.ts'],
    outfile: path.join(libDir, 'index.js'),
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    sourcemap: true,
    logLevel: 'warning',
    external: ['node:*'],
    banner: { js: "import { createRequire as __dshSyncCreateRequire } from 'node:module'; const require = __dshSyncCreateRequire(import.meta.url);" },
  })
}

async function buildClient() {
  const outfile = path.join(tmpDir, 'client.cjs')
  await build({
    absWorkingDir: root,
    entryPoints: ['src/client/index.tsx'],
    outfile,
    bundle: true,
    platform: 'browser',
    format: 'cjs',
    target: 'es2020',
    jsx: 'automatic',
    sourcemap: false,
    logLevel: 'warning',
    external: CLIENT_EXTERNALS,
    legalComments: 'none',
  })
  const body = await readFile(outfile, 'utf8')
  const wrapped =
    `window.__ModuleLoader__.load({\n` +
    `\tid: ${JSON.stringify(PACKAGE_NAME)},\n` +
    `\tfactory: (require) => {\n` +
    `\t\tvar module = { exports: {} };\n` +
    `\t\tvar exports = module.exports;\n` +
    body.replace(/^"use strict";\n?/, '') +
    `\n\t\treturn module.exports;\n` +
    `\t}\n` +
    `});\n`
  await writeFile(path.join(libDir, 'client.js'), wrapped, 'utf8')
}

await rm(libDir, { recursive: true, force: true })
await mkdir(libDir, { recursive: true })
await mkdir(tmpDir, { recursive: true })
await buildHost()
await buildClient()
await rm(tmpDir, { recursive: true, force: true })
console.log(`built ${PACKAGE_NAME}: lib/index.js + lib/client.js`)
