// Renders og.png (the design.brignano.io share image) from scripts/og.html.
// Run: node scripts/make-og.mjs (needs Playwright with Chromium; the output is
// committed, so the site keeps no build step). Issue 230.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(new URL('og.html', import.meta.url).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: fileURLToPath(new URL('../og.png', import.meta.url)) });
await browser.close();
