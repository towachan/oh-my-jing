/** Per-lane artifact directory: isolated when E2E_LANE is set by the runner. */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const artifactDir = process.env.E2E_LANE
  ? path.join(ROOT, '.dsh', 'tmp', 'e2e', 'lanes', process.env.E2E_LANE, 'shots')
  : path.join(ROOT, '.dsh', 'tmp', 'e2e', 'shots')
