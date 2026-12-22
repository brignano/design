// image-viewer-check.mjs — drive image-viewer.mjs in a browser (ADR-0027).
//
//   node scripts/image-viewer-check.mjs <base-url>
//
// Opens previews/image-viewer.html on a laptop and on a phone and does what a
// reader does: press, zoom, drag, pinch, close. Run in CI beside
// render-check.mjs; needs playwright or playwright-core, and CHROME_PATH for an
// installed Chrome. Safari's gesture events have no Chrome equivalent, so a
// trackpad pinch there is checked by hand.

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('playwright-core'); } })();

const base = (process.argv[2] || '').replace(/\/$/, '');
if (!base) {
  console.error('usage: node scripts/image-viewer-check.mjs <base-url>');
  process.exit(2);
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

async function open(options) {
  const context = await browser.newContext(options);
  await context.route(/googletagmanager|google-analytics|cloudflareinsights/, (r) => r.abort());
  const page = await context.newPage();
  await page.goto(`${base}/previews/image-viewer.html`, { waitUntil: 'load' });
  const img = page.locator('img.zoomable').first();
  await img.scrollIntoViewIfNeeded();
  const viewer = page.locator('body > dialog.image-viewer');
  // The picture's box and the stage's, as the reader sees them.
  const box = () => viewer.locator('.image-viewer-stage > img').boundingBox();
  const stage = () => viewer.locator('.image-viewer-stage').boundingBox();
  return { context, page, img, viewer, box, stage };
}
const near = (a, b, what, by = 2) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} is not ${b}`);
const settle = () => new Promise((r) => setTimeout(r, 400)); // past the double-click window

try {
  {
    const { context, page, img, viewer, box, stage } = await open({ viewport: { width: 1280, height: 800 } });
    assert.equal(await viewer.count(), 0, 'nothing is built until a picture opens');
    await img.click();
    assert.ok(await viewer.isVisible(), 'pressing the picture opens it');
    const s = await stage();
    const whole = await box();
    assert.ok(whole.x >= s.x && whole.x + whole.width <= s.x + s.width, 'the whole picture shows first');

    // Zoom about the pointer: the point under it stays put.
    const px = 300, py = whole.y + whole.height / 2;
    const u = (px - whole.x) / whole.width;
    await page.mouse.move(px, py);
    for (let i = 0; i < 6; i++) await page.mouse.wheel(0, -100);
    await settle();
    let b = await box();
    assert.ok(b.width > whole.width * 1.5, 'scrolling up zooms in');
    near(b.x + u * b.width, px, 'the point under the pointer stays still');

    await page.mouse.down();
    await page.mouse.move(px - 100, py, { steps: 4 });
    await page.mouse.up();
    near((await box()).x, b.x - 100, 'dragging moves the picture');
    assert.ok(await viewer.isVisible(), 'a drag does not close it');
    await settle();

    await page.keyboard.press('0');
    near((await box()).width, whole.width, '0 fits it');
    await page.keyboard.press('+');
    assert.ok((await box()).width > whole.width, '+ zooms in');
    await viewer.getByRole('button', { name: 'Fit' }).click();
    near((await box()).width, whole.width, 'Fit fits it');
    for (let i = 0; i < 5; i++) await page.keyboard.press('-');
    near((await box()).width, whole.width, 'it never gets smaller than whole');

    await page.mouse.dblclick(px, py);
    assert.ok((await box()).width > whole.width * 1.5, 'a double click zooms in');
    await settle();
    await page.mouse.dblclick(px, py);
    near((await box()).width, whole.width, 'a second one shows it whole');
    await settle();

    await page.mouse.click(px, s.y + s.height - 8);
    assert.ok(!(await viewer.isVisible()), 'a press outside the picture closes it');
    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '', 'the page scrolls again');

    const enlarge = page.getByRole('button', { name: 'Enlarge: One request, end to end' }).first();
    await enlarge.press('Enter');
    assert.ok(await viewer.isVisible(), 'the button opens it from the keyboard');
    await page.keyboard.press('Escape');
    assert.ok(!(await viewer.isVisible()), 'Esc closes it');
    assert.ok(await enlarge.evaluate((el) => el === document.activeElement), 'focus goes back to the button');

    // A double click on the page's picture opens it once, wherever the second half lands.
    const spot = await img.boundingBox();
    await page.mouse.dblclick(spot.x + 40, spot.y + 8);
    assert.ok(await viewer.isVisible(), 'a double click on the page leaves it open');
    await page.keyboard.press('Escape');

    // Links: one to the picture's own file opens the viewer, any other is left alone.
    const links = await page.evaluate(async () => {
      const { zoomable } = await import('/image-viewer.mjs');
      const main = document.querySelector('.figure').parentElement;
      main.insertAdjacentHTML('beforeend', '<a id="file" href="_image-viewer-demo.svg"><img src="_image-viewer-demo.svg" alt="a"></a><a id="away" href="dialogs.html"><img src="_image-viewer-demo.svg" alt="b"></a>');
      const added = [...document.querySelectorAll('#file img, #away img')];
      zoomable(added);
      zoomable(added);
      return ['file', 'away'].map((id) => {
        let n = 0;
        for (let el = document.getElementById(id).nextElementSibling; el?.matches('.zoomable-open'); el = el.nextElementSibling) n++;
        return n;
      });
    });
    assert.deepEqual(links, [1, 0], 'one button for the picture link, none for a link elsewhere');
    await context.close();
  }

  {
    const { context, page, img, viewer, box, stage } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await img.tap();
    assert.ok(await viewer.isVisible(), 'a tap opens it');
    const first = await box();
    const s = await stage();
    assert.ok(first.width > s.width * 2, 'a wide picture opens at a readable size on a phone');
    await settle();

    const cdp = await context.newCDPSession(page);
    const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
    const y = Math.round(first.y + first.height / 2);
    await touch('touchStart', [[150, y], [240, y]]);
    for (let i = 1; i <= 5; i++) await touch('touchMove', [[150 - 9 * i, y], [240 + 9 * i, y]]);
    await touch('touchEnd', []);
    near((await box()).width / first.width, 2, 'spreading two fingers to twice the distance doubles it', 0.1);
    assert.equal(await page.evaluate(() => visualViewport.scale), 1, 'the page itself does not zoom');
    assert.ok(await viewer.isVisible(), 'a pinch does not close it');

    const close = await viewer.getByRole('button', { name: 'Close' }).boundingBox();
    assert.ok(close.width >= 44 && close.height >= 44, 'Close is a 44px target');
    await viewer.getByRole('button', { name: 'Fit' }).tap();
    assert.ok((await box()).width <= s.width, 'Fit shows the whole picture');
    await viewer.getByRole('button', { name: 'Close' }).tap();
    assert.ok(!(await viewer.isVisible()), 'Close closes it');
    await context.close();
  }
  console.log('image viewer: every check passed');
} finally {
  await browser.close();
}
