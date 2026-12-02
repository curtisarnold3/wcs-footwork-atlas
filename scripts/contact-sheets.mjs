// Renders /patterns/:id/contact for every pattern into contact-sheets/<id>[-role].png
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const base = process.env.BASE ?? 'http://localhost:5193';
const ids = process.argv.slice(2);
const out = 'contact-sheets';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1.5 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
let list = ids;
if (!list.length) {
  await page.goto(base + '/patterns', { waitUntil: 'networkidle' });
  list = await page.$$eval('.pattern-card .card-link', (as) => as.map((a) => a.getAttribute('href').split('/').pop()));
}
for (const id of list) {
  for (const q of (process.env.ROLES ?? 'combined').split(',')) {
    await page.goto(`${base}/patterns/${id}/contact?role=${q}${process.env.O ? '&o=' + process.env.O : ''}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${out}/${id}${q === 'combined' ? '' : '-' + q}${process.env.O ? '-' + process.env.O : ''}.png`, fullPage: true });
  }
}
console.log('shot', list.join(', '));
if (errors.length) console.log('ERRORS', errors);
await browser.close();
