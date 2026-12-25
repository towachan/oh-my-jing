import { execFile } from 'node:child_process'

/** Run one read-only helper asynchronously; never block the DSH event loop. */
export function runCommand(command, args, { timeout = 5000, maxBuffer = 2 * 1024 * 1024, signal, env } = {}) {
  return new Promise((resolve) => {
    let settled = false
    const finish = (result) => {
      if (settled) return
      settled = true
      resolve(result)
    }
    try {
      execFile(command, args, {
        timeout,
        maxBuffer,
        encoding: 'utf8',
        killSignal: 'SIGKILL',
        signal,
        env: env ?? process.env,
        windowsHide: true,
      }, (error, stdout, stderr) => {
        finish({
          ok: error === null || error === undefined,
          stdout: typeof stdout === 'string' ? stdout : '',
          stderr: typeof stderr === 'string' ? stderr : '',
          error: error ?? null,
        })
      })
    } catch (error) {
      finish({ ok: false, stdout: '', stderr: '', error })
    }
  })
}
