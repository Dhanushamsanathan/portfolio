import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const baseURL = process.env.PORTFOLIO_URL || 'http://127.0.0.1:5173';
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage();
const errors = [];
const failures = [];
const results = [];
page.on('pageerror', error => errors.push(error.message));
page.on('response', response => { if (response.url().startsWith(baseURL) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
await mkdir('test-results', { recursive: true });

async function check(name, callback) {
  try { await callback(); results.push({ name, status: 'pass' }); }
  catch (error) { failures.push({ name, error: error.message }); results.push({ name, status: 'fail', error: error.message }); }
}

async function a11y(name) {
  await check(name, async () => {
    const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    assert.deepEqual(report.violations.map(violation => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) })), []);
  });
}

try {
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await check('Homepage content and local fonts', async () => {
    assert.match(await page.title(), /Dhanush Amsanathan/);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('.project-card').count(), 5);
    assert.equal(await page.evaluate(() => document.fonts.check('500 20px Manrope')), true);
  });
  await page.screenshot({ path: 'test-results/desktop-dark.png', fullPage: true });
  await page.screenshot({ path: 'test-results/desktop-hero.png' });
  await a11y('Dark theme WCAG A/AA scan');

  await check('Hero disciplines change the artwork without enabling motion', async () => {
    assert.equal(await page.getByRole('button', { name: 'Play animation', exact: true }).count(), 1);
    const initial = await page.locator('#neural-canvas').evaluate(canvas => canvas.toDataURL());
    await page.getByRole('button', { name: 'Voice', exact: true }).click();
    assert.equal(await page.locator('#field-title').innerText(), 'Voice');
    assert.equal(await page.getByRole('button', { name: 'Voice', exact: true }).getAttribute('aria-pressed'), 'true');
    assert.notEqual(initial, await page.locator('#neural-canvas').evaluate(canvas => canvas.toDataURL()));
    await page.getByRole('button', { name: 'Language', exact: true }).click();
  });
  await check('Animation toggle plays and pauses', async () => {
    await page.getByRole('button', { name: 'Play animation', exact: true }).click();
    await page.getByRole('button', { name: 'Pause animation', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'Play animation', exact: true }).count(), 1);
  });

  await check('All five case studies open, close, and restore focus', async () => {
    for (const name of ['AI Mentor', 'AI Tutor', 'AI Analysis', 'Voice Call Bot', 'Tamil STT']) {
      const trigger = page.getByRole('button', { name: `Explore ${name}`, exact: true });
      await trigger.click();
      assert.equal(await page.locator('#project-dialog').evaluate(dialog => dialog.open), true);
      assert.equal(await page.locator('#project-dialog-title').innerText(), name);
      assert.equal(await page.locator('#project-dialog .case-section').count(), 3);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#project-dialog').evaluate(dialog => dialog.open), false);
      assert.equal(await trigger.evaluate(element => element === document.activeElement), true);
    }
  });
  await page.getByRole('button', { name: 'Explore AI Mentor', exact: true }).click();
  await page.screenshot({ path: 'test-results/project-dialog.png' });
  await a11y('Project dialog WCAG A/AA scan');
  await check('Case-study navigation moves between projects and preserves dismissal', async () => {
    await page.getByRole('button', { name: 'Next project, AI Tutor', exact: true }).click();
    assert.equal(await page.locator('#project-dialog-title').innerText(), 'AI Tutor');
    assert.equal(await page.locator('#dialog-position').innerText(), '02 / 05');
    assert.equal(await page.locator('#project-dialog-title').evaluate(element => element === document.activeElement), true);
    await page.getByRole('button', { name: 'Previous project, AI Mentor', exact: true }).click();
    assert.equal(await page.locator('#project-dialog-title').innerText(), 'AI Mentor');
    await page.getByRole('button', { name: 'Previous project, Tamil STT', exact: true }).click();
    assert.equal(await page.locator('#project-dialog-title').innerText(), 'Tamil STT');
  });
  await page.keyboard.press('Escape');

  await check('Theme preference survives reload', async () => {
    await page.getByRole('button', { name: 'Switch to light theme', exact: true }).click();
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: 'test-results/desktop-light.png', fullPage: true });
  });
  await a11y('Light theme WCAG A/AA scan');
  await page.getByRole('button', { name: 'Switch to dark theme', exact: true }).click();

  await check('Email copy writes the correct address', async () => {
    await page.getByRole('button', { name: 'Copy email address', exact: true }).click();
    await page.locator('.toast.is-visible').waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'dhanushamsanathan@gmail.com');
    assert.match(await page.locator('.toast').innerText(), /copied/);
    await page.locator('.toast').waitFor({ state: 'hidden' });
  });
  await check('Resume download returns a real PDF', async () => {
    const response = await context.request.get(`${baseURL}/Dhanush-Resume.pdf`);
    assert.equal(response.status(), 200);
    assert.equal((await response.body()).subarray(0, 4).toString(), '%PDF');
  });
  await check('All navigation anchors resolve', async () => {
    const missing = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(link => link.hash).filter(hash => hash.length < 2 || !document.getElementById(hash.slice(1))));
    assert.deepEqual(missing, []);
  });

  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await check(`No horizontal overflow at ${width}px`, async () => {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(120);
      const layout = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth, overflow: [...document.querySelectorAll('main *,header,footer')].filter(el => getComputedStyle(el).position !== 'absolute' && el.getBoundingClientRect().right > innerWidth + 1).slice(0, 10).map(el => el.className) }));
      assert.ok(layout.document <= width, JSON.stringify(layout));
      if ([390, 768].includes(width)) await page.screenshot({ path: `test-results/${width === 390 ? 'mobile' : 'tablet'}.png`, fullPage: true });
      if (width === 390) await page.screenshot({ path: 'test-results/mobile-hero.png' });
    });
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await check('Mobile navigation opens, selects a section, and closes', async () => {
    await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
    assert.equal(await page.locator('#mobile-nav').evaluate(nav => nav.inert), false);
    await page.locator('#mobile-nav').getByRole('link', { name: 'Work', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'Open navigation', exact: true }).getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#mobile-nav').evaluate(nav => nav.inert), true);
    await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('button', { name: 'Open navigation', exact: true }).getAttribute('aria-expanded'), 'false');
  });
  await a11y('Mobile WCAG A/AA scan');
  await check('Mobile projects and case study fit the viewport', async () => {
    assert.equal(await page.locator('.project-card').count(), 5);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole('button', { name: 'Explore Tamil STT', exact: true }).click();
    assert.equal(await page.locator('#project-dialog-title').innerText(), 'Tamil STT');
    assert.ok(await page.locator('#project-dialog').evaluate(dialog => dialog.scrollWidth <= dialog.clientWidth));
    await page.screenshot({ path: 'test-results/mobile-case-study.png' });
  });
  await a11y('Mobile case study WCAG A/AA scan');
  await page.keyboard.press('Escape');
  const noJsPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await check('Core content and contact work without JavaScript', async () => {
    await noJsPage.goto(baseURL);
    assert.equal(await noJsPage.locator('h1').isVisible(), true);
    assert.equal(await noJsPage.locator('.noscript-projects').isVisible(), true);
    assert.equal(await noJsPage.locator('.email-row a').getAttribute('href'), 'mailto:dhanushamsanathan@gmail.com');
    assert.ok(await noJsPage.locator('a[download]').count() > 0);
  });
  await noJsPage.close();

  await check('No browser errors or failed local resources', async () => assert.deepEqual(errors, []));

  // Export an original social image in the site's own type.
  const social = await context.newPage();
  await social.setViewportSize({ width: 1200, height: 630 });
  await social.goto(baseURL, { waitUntil: 'networkidle' });
  await social.setContent(`<html><head><style>@font-face{font-family:Manrope;src:url('${baseURL}/fonts/manrope-latin.woff2')}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#0e0f0d;color:#ededea;font-family:Manrope,sans-serif;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between}.brand{font-size:30px;font-weight:700;letter-spacing:-1px}.brand span{color:#c8f27a}h1{font-size:76px;font-weight:600;letter-spacing:-3px;line-height:1.05;margin:0}h1 span{color:#9b9e96}.foot{display:flex;justify-content:space-between;font-size:20px;color:#9b9e96}</style></head><body><div class="brand">dhanush<span>.</span></div><h1>Hi, I’m Dhanush.<br><span>I build AI that works<br>in the real world.</span></h1><div class="foot"><span>AI/ML Engineer & Freelance Developer</span><span>Chennai, India</span></div></body></html>`);
  await social.evaluate(() => document.fonts.ready);
  await social.screenshot({ path: 'test-results/social-preview.png' });
  await social.close();

  console.log(JSON.stringify({ baseURL, checks: results, passed: results.length - failures.length, failed: failures.length }, null, 2));
  if (failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
