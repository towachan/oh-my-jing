#!/usr/bin/env node
// Inline theme.config.js into client.js without external dependencies.
// Usage: node scripts/build-client.mjs [--check]
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import themeConfig from '../theme.config.js'
import { validateThemeConfig } from '../src/themes/schema.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const clientPath = join(root, 'client.js')
const START = '    // @theme-config:start'
const END = '    // @theme-config:end'

function validate(config) {
  try { validateThemeConfig(config) } catch (error) {
    throw new Error(`theme.config.js: ${error instanceof Error ? error.message : String(error)}`)
  }
}

function serialize(config) {
  return JSON.stringify(config, null, 2)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

async function main() {
  const checkOnly = process.argv.includes('--check')
  validate(themeConfig)
  const raw = await readFile(clientPath, 'utf8')
  const source = raw.replace(/\r\n?/g, '\n')
  const lines = source.split('\n')
  const startLines = lines.map((line, index) => line === START ? index : -1).filter((index) => index >= 0)
  const endLines = lines.map((line, index) => line === END ? index : -1).filter((index) => index >= 0)
  if (startLines.length !== 1 || endLines.length !== 1) {
    console.error(`build-client: expected exactly one "${START}" and "${END}" line marker (found ${startLines.length}/${endLines.length})`)
    process.exit(1)
  }
  const start = startLines[0]
  const end = endLines[0]
  if (end < start) {
    console.error('build-client: theme-config end marker appears before start marker')
    process.exit(1)
  }
  const blockLines = [START, `    const THEME_CONFIG = ${serialize(themeConfig)};`, END]
  const next = [...lines.slice(0, start), ...blockLines, ...lines.slice(end + 1)].join('\n')
  if (next === raw) {
    console.log('build-client: client.js is already in sync')
    return
  }
  if (checkOnly) {
    console.error('build-client: client.js is out of sync with theme.config.js; run "node scripts/build-client.mjs"')
    process.exit(1)
  }
  await writeFile(clientPath, next, 'utf8')
  console.log('build-client: inlined theme.config.js into client.js')
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()
export { validate }
