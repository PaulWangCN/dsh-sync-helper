import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

export interface CliResult {
  code: number
  stdout: string
  stderr: string
}

export type CliRunner = (args: string[], options?: { timeoutMs?: number }) => Promise<CliResult>

export interface DshCli {
  runner: CliRunner
  /** Human-readable description of how the CLI was located (for diagnostics only). */
  source: string
}

/**
 * Locates the DSH CLI the same way a user would run it. Never stores or logs
 * credentials; git/npm authentication is delegated to the user's own setup.
 */
export function resolveDshCli(env: NodeJS.ProcessEnv = process.env): DshCli | null {
  const override = env.DSH_SYNC_DSH_BIN?.trim()
  if (override && existsSync(override)) {
    return { runner: makeRunner(override), source: 'DSH_SYNC_DSH_BIN' }
  }
  const resources = (process as NodeJS.Process & { resourcesPath?: string }).resourcesPath
  if (resources) {
    const candidate = join(resources, 'runtime', 'cli', 'bin', process.platform === 'win32' ? 'dsh.cmd' : 'dsh')
    if (existsSync(candidate)) return { runner: makeRunner(candidate), source: 'resources' }
  }
  const installDir = env.DSH_INSTALL_DIR?.trim()
  if (installDir) {
    for (const rel of [
      ['runtime', 'cli', 'bin', process.platform === 'win32' ? 'dsh.cmd' : 'dsh'],
      ['resources', 'runtime', 'cli', 'bin', process.platform === 'win32' ? 'dsh.cmd' : 'dsh'],
    ]) {
      const candidate = join(installDir, ...rel)
      if (existsSync(candidate)) return { runner: makeRunner(candidate), source: 'DSH_INSTALL_DIR' }
    }
  }
  // Last resort: rely on PATH. A missing binary surfaces as ENOENT -> code 127.
  return { runner: makeRunner(process.platform === 'win32' ? 'dsh.cmd' : 'dsh'), source: 'PATH' }
}

function makeRunner(bin: string): CliRunner {
  return (args, options = {}) =>
    new Promise<CliResult>((resolvePromise) => {
      const timeoutMs = options.timeoutMs ?? 300_000
      const isWindowsScript = process.platform === 'win32' && /\.(cmd|bat)$/i.test(bin)
      const child = isWindowsScript
        ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', [quoteWin(bin), ...args.map(quoteWin)].join(' ')], { windowsHide: true, env: process.env })
        : spawn(bin, args, { windowsHide: true, env: process.env })
      let stdout = ''
      let stderr = ''
      let settled = false
      const finish = (result: CliResult): void => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolvePromise(result)
      }
      const timer = setTimeout(() => {
        try {
          child.kill()
        } catch {
          /* ignore */
        }
        finish({ code: 124, stdout, stderr: `${stderr}\ncommand timed out after ${timeoutMs} ms` })
      }, timeoutMs)
      child.stdout?.on('data', (chunk: Buffer) => {
        if (stdout.length < 200_000) stdout += chunk.toString('utf8')
      })
      child.stderr?.on('data', (chunk: Buffer) => {
        if (stderr.length < 200_000) stderr += chunk.toString('utf8')
      })
      child.on('error', (error) => finish({ code: 127, stdout, stderr: `${stderr}\n${error.message}` }))
      child.on('close', (code) => finish({ code: code ?? 1, stdout, stderr }))
    })
}

function quoteWin(value: string): string {
  if (!/[\s"&|<>^()]/.test(value)) return value
  return `"${value.replace(/"/g, '\\"')}"`
}

export function tail(text: string, length = 400): string {
  const trimmed = text.trim()
  return trimmed.length > length ? `…${trimmed.slice(trimmed.length - length)}` : trimmed
}
