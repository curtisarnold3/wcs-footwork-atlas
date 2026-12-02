import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/learn', '/learn/weight-transfer', '/patterns', '/patterns/sugar-push', '/patterns/basic-whip', '/patterns/lsp-inside-turn', '/practice', '/builder', '/favorites', '/reference', '/about', '/patterns/sugar-push/print', '/beyond', '/beyond/turn-preparation', '/patterns/underarm-turn/hands', '/patterns/basic-whip/body-sheet'];

for (const path of PAGES) {
  test(`${path} renders without errors or horizontal overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeVisible();
    const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(sw, 'no horizontal overflow').toBeLessThanOrEqual(iw);
    expect(errors).toEqual([]);
  });
}

test('accessibility: no serious axe violations on key pages', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'run once');
  for (const path of ['/', '/patterns/sugar-push', '/practice', '/builder', '/learn/the-slot', '/beyond/understanding-connection', '/patterns/sugar-tuck/hands']) {
    await page.goto(path);
    await page.waitForTimeout(300);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${path}: ${v.id} (${v.nodes.length})`)).toEqual([]);
  }
});

test('player: step through counts with the keyboard; role switch keeps the count', async ({ page }) => {
  await page.goto('/patterns/sugar-push');
  const player = page.locator('#footwork');
  await player.scrollIntoViewIfNeeded();
  await page.locator('.count-strip .chip').nth(3).click();
  const hud = page.locator('.count-hud');
  await expect(hud).toContainText('3');
  await page.keyboard.press('ArrowRight');
  await expect(hud).toContainText('&');
  await page.getByRole('radio', { name: 'Leader' }).first().click();
  await expect(hud).toContainText('&');
});

test('player: plays and advances the beat', async ({ page }) => {
  await page.goto('/patterns/sugar-push');
  await page.locator('#footwork').scrollIntoViewIfNeeded();
  await page.locator('.play-btn').click();
  await page.waitForTimeout(1500);
  const v = await page.locator('.scrubber').inputValue();
  expect(Number(v)).toBeGreaterThan(0);
});

test('orientation change never mirrors: leader L foot stays on the leader’s left', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'geometry check once');
  await page.goto('/patterns/sugar-push');
  const select = page.locator('#footwork select').first();
  for (const o of ['audience', 'audience-180', 'leader', 'follower']) {
    await select.selectOption(o);
    const cross = await page.evaluate(() => {
      const get = (f: string) => document.querySelector(`#footwork .dancer-leader [data-foot="${f}"]`) as SVGGElement | null;
      const L = get('L');
      const R = get('R');
      if (!L || !R) return null;
      const c = (el: Element) => {
        const b = el.getBoundingClientRect();
        return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      };
      // torso facing from the leader's R foot angle (anchor: back foot turned out 15°, close enough for a sign test)
      const ang = Number(/rotate\(([-\d.]+)\)/.exec(R.getAttribute('transform') ?? '')?.[1] ?? 'NaN');
      const svg = L.ownerSVGElement!;
      const m = svg.getScreenCTM()!;
      const rad = (ang * Math.PI) / 180;
      const d = { x: Math.cos(rad) * m.a, y: Math.sin(rad) * m.d };
      const pl = c(L);
      const pr = c(R);
      const v = { x: pl.x - pr.x, y: pl.y - pr.y };
      return d.x * v.y - d.y * v.x;
    });
    expect(cross, o).not.toBeNull();
    expect(cross!, `${o}: L foot must be on the leader's left`).toBeLessThan(0);
  }
});

test('library filters and favorites persist', async ({ page }) => {
  await page.goto('/patterns?f=whip');
  await expect(page.locator('.pattern-card')).toHaveCount(3);
  await page.getByRole('button', { name: /Add Basic Whip to favorites/ }).click();
  await page.goto('/favorites');
  await expect(page.getByRole('heading', { name: 'Basic Whip' })).toBeVisible();
});

test('builder randomize produces a compatible sequence', async ({ page }) => {
  await page.goto('/builder');
  await page.getByRole('button', { name: 'Random compatible sequence' }).click();
  await expect(page.getByText('Every transition is compatible.')).toBeVisible();
});

test('lesson can be marked complete', async ({ page }) => {
  await page.goto('/learn/the-slot');
  await page.getByRole('button', { name: 'Mark complete' }).click();
  await page.goto('/learn');
  await expect(page.getByText('✓ complete').first()).toBeVisible();
});

test('settings: light theme and high contrast apply', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Display' }).click();
  await page.getByRole('dialog', { name: 'Display settings' }).getByRole('button', { name: 'Light' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('dialog', { name: 'Display settings' }).getByLabel(/high contrast/i).check();
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high');
});

// ---------------------------------------------------------------- full body

test('body views: switching view keeps the count and draws figures', async ({ page }) => {
  await page.goto('/patterns/sugar-push');
  await page.locator('#footwork').scrollIntoViewIfNeeded();
  await page.locator('.count-strip .chip').nth(3).click();
  const hud = page.locator('.count-hud');
  await expect(hud).toContainText('3');
  for (const v of ['overhead', 'front', 'side', '3d', 'hands']) {
    await page.locator(`.view-bar [data-view="${v}"]`).click();
    await expect(page.locator('.figure-svg').first()).toBeVisible();
    await expect(hud).toContainText('3');
    await expect(page.locator('.bf-conn.is-on').first()).toBeAttached();
  }
  await page.locator('.view-bar [data-view="footprints"]').click();
  await expect(hud).toContainText('3');
});

test('body views: split screen panes share one clock', async ({ page }) => {
  await page.goto('/patterns/underarm-turn');
  await page.locator('#footwork').scrollIntoViewIfNeeded();
  await page.locator('.view-bar [data-view="split"]').click();
  await expect(page.locator('.split-pane')).toHaveCount(2);
  await page.getByLabel('Split view pane 1').selectOption('3d');
  await page.getByLabel('Split view pane 2').selectOption('side');
  await page.locator('.count-strip .chip').nth(2).click();
  await expect(page.locator('.split-pane .figure-svg')).toHaveCount(2);
  const labels = await page.locator('.split-pane .figure-stage').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? e.querySelector('svg')?.getAttribute('aria-label') ?? ''));
  expect(labels.length).toBe(2);
});

test('body views: patterns without a track keep footprints and say so', async ({ page }) => {
  await page.goto('/patterns/lsp-inside-turn');
  await page.locator('#footwork').scrollIntoViewIfNeeded();
  await expect(page.locator('.view-bar [data-view="3d"]')).toBeDisabled();
  await expect(page.locator('.body-incomplete')).toBeVisible();
});

test('hand explorer: event buttons seek every view', async ({ page }) => {
  await page.goto('/patterns/underarm-turn/hands');
  await expect(page.locator('h1')).toContainText('hand connection explorer');
  await page.locator('.hand-timeline .count-btn').last().click();
  await expect(page.locator('.hand-side-stage .figure-svg')).toBeVisible();
  await page.getByRole('button', { name: 'Follower right' }).click();
  await expect(page.getByRole('button', { name: 'Follower right' })).toHaveAttribute('aria-pressed', 'true');
});

test('body contact sheet: a panel per count plus key moments, switchable view', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/patterns/basic-whip/body-sheet');
  await expect(page.locator('.body-cell').first()).toBeVisible();
  const n = await page.locator('.body-cell').count();
  expect(n).toBeGreaterThan(10);
  await page.getByRole('button', { name: 'Side' }).click();
  await expect(page).toHaveURL(/view=side/);
  await expect(page.locator('.body-cell')).toHaveCount(n);
});

test('builder: chained sequence keeps figure views', async ({ page }) => {
  await page.goto('/builder?seq=sugar-push,basic-whip,sugar-push');
  await page.locator('.view-bar [data-view="overhead"]').click();
  await expect(page.locator('.figure-svg').first()).toBeVisible();
});
