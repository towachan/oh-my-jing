/** Per-lane artifact directory: isolated when E2E_LANE is set by the runner. */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const REPO_ROOT = path.resolve(ROOT, '..', '..')
export const E2E_ROOT = path.join(REPO_ROOT, '.dsh', 'tmp', 'e2e')
export const artifactDir = process.env.E2E_LANE
  ? path.join(E2E_ROOT, 'lanes', process.env.E2E_LANE, 'shots')
  : path.join(E2E_ROOT, 'shots')
