/**
 * Browser selection for e2e lanes. Defaults to Chromium; set
 * E2E_BROWSER=webkit to run the same test with Playwright WebKit.
 */
import { chromium, webkit } from './node_modules/playwright/index.mjs'

const requested = (process.env.E2E_BROWSER || 'chromium').toLowerCase()
export const browserName = requested === 'webkit' ? 'webkit' : 'chromium'
const browserType = browserName === 'webkit' ? webkit : chromium
export const launchBrowser = () => browserType.launch()
export const launchOptions = () => browserName === 'webkit' ? { browserName } : {}
