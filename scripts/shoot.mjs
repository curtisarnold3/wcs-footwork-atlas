// Usage: node scripts/shoot.mjs <url-path> <out.png> [selector] [width] [height] [scale] [js]
import { chromium } from '@playwright/test';
const [, , path = '/', out = 'shot.png', selector = '', w = '1280', h = '900', scale = '2', js = ''] = process.argv;
const base = process.env.BASE ?? 'http://localhost:5193';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +scale });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(base + path, { waitUntil: 'networkidle' });
if (js) await page.evaluate(js);
await page.waitForTimeout(400);
if (selector) await (await page.$(selector)).screenshot({ path: out });
else await page.screenshot({ path: out, fullPage: true });
if (errors.length) console.log('ERRORS:', errors.join('\n'));
await browser.close();
