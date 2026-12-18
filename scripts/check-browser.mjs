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
    assert.equal(await page.locator('.service h3').last().innerText(), 'ML Engineer');
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator(".tile-award strong").innerText(), "Top Performer");
    assert.equal(await page.locator('.project-card').count(), 5);
    assert.equal(await page.evaluate(() => document.fonts.check('500 20px Manrope')), true);
  });
  await page.screenshot({ path: 'test-results/desktop-dark.png', fullPage: true });
  await page.screenshot({ path: 'test-results/desktop-hero.png' });
  await a11y('Dark theme WCAG A/AA scan');

  await check('Hero disciplines change the artwork without enabling motion', async () => {
    assert.equal(await page.getByRole('button', { name: 'Play animation', exact: true }).count(), 1);
    const initial = await page.locator('#neural-canvas').evaluate(canvas => canvas.toDataURL());
    assert.equal(await page.locator('.field-project').getAttribute('data-project'), 'ai-mentor');
    assert.equal(await page.locator('#field-title').innerText(), 'Voice');
    assert.equal(await page.getByRole('button', { name: 'Voice', exact: true }).getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: 'Vision', exact: true }).click();
    assert.notEqual(initial, await page.locator('#neural-canvas').evaluate(canvas => canvas.toDataURL()));
    await page.getByRole('button', { name: 'Language', exact: true }).click();
  });
  await check('Hero examples and shareable transcript', async () => {
    const field = page.locator('.field-project');
    for (const [mode, name] of [['Voice', 'AI Mentor'], ['Vision', 'AI Tutor'], ['Language', 'Tamil STT']]) {
      await page.getByRole('button', {name:mode, exact:true}).click();
      await field.click();
      assert.equal(await page.locator('#project-dialog-title').innerText(), name);
      if (name !== 'Tamil STT') await page.keyboard.press('Escape');
    }
    await page.getByRole('button', {name:'English', exact:true}).click();
    assert.match(await page.locator('.utterance').innerText(), /tomorrow/);
    await page.getByRole('button', {name:'Romanized'}).click();
    assert.match(await page.locator('.utterance').innerText(), /Naalaikku/);
    await page.locator('.copy-case').click();
    await page.getByText('Copied', {exact:true}).waitFor({timeout:3000});
    const shared = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(new URL(shared).searchParams.get('project'), 'stt-tamil');
    await page.keyboard.press('Escape');
    const reader = await context.newPage();
    try {
      await reader.goto(shared);
      assert.equal(await reader.locator('dialog[open] h2').innerText(), 'Tamil STT');
      await reader.keyboard.press('Escape');
      await reader.waitForURL(url => !url.searchParams.has('project'));
    } finally { await reader.close(); }
  });
  await check('Animation toggle plays and pauses', async () => {
    await page.getByRole('button', { name: 'Play animation', exact: true }).click();
    await page.getByRole('button', { name: 'Pause animation', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'Play animation', exact: true }).count(), 1);
  });

  await check('Practice choices give distinct feedback', async () => {
    const notes = new Set();
    for (const choice of await page.locator('[data-reply]').all()) {
      await choice.click();
      assert.equal(await choice.getAttribute('aria-pressed'), 'true');
      notes.add(await page.locator('.coach').textContent());
    }
    assert.equal(notes.size, 3);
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
  await page.setViewportSize({ width: 889, height: 753 });
  await page.locator('#work').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await page.screenshot({ path: 'test-results/work-light.png' });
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

  for (const width of [360, 390, 662, 768, 889, 1024, 1440, 1920]) {
    await check(`No horizontal overflow at ${width}px`, async () => {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(120);
      const layout = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth, overflow: [...document.querySelectorAll('main *,header,footer')].filter(el => getComputedStyle(el).position !== 'absolute' && el.getBoundingClientRect().right > innerWidth + 1).slice(0, 10).map(el => el.className) }));
      assert.ok(layout.document <= width, JSON.stringify(layout));
      if (width === 889) for (const id of ["about", "work"]) await page.locator("#" + id).screenshot({ path: "test-results/" + id + "-tablet.png" });
      if (width === 662) for (const id of ["work", "services"]) await page.locator("#" + id).screenshot({ path: "test-results/" + id + ".png" });
      if ([390, 768].includes(width)) await page.screenshot({ path: `test-results/${width === 390 ? 'mobile' : 'tablet'}.png`, fullPage: true });
      if (width === 390) await page.screenshot({ path: 'test-results/mobile-hero.png' });
    });
  }

  await check('Tamil STT at the annotated viewport', async () => {
    await page.setViewportSize({ width: 662, height: 753 });
    await page.getByRole('button', { name: 'Explore Tamil STT' }).click();
    const dialog = page.locator('#project-dialog');
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth && el.scrollTop === 0));
    await page.screenshot({ path: 'test-results/tamil-case.png' });
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.scrollTo(0, 0));
  });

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
  await social.emulateMedia({ reducedMotion: 'reduce' });
  await social.evaluate(() => document.documentElement.dataset.theme = 'dark');
  await social.addStyleTag({ content: '.site-header, .credentials, .art-controls, .art-caption, .hero-cta, main>.section, footer {display:none!important} #home{height:630px;padding:0}.art-stage{inset:0}.hero-description{font-size:22px}' });
  await social.evaluate(() => document.fonts.ready);
  await social.waitForFunction(() => document.querySelector('#neural-canvas').height >= 630);
  await social.screenshot({ path: 'test-results/social-preview.png' });
  await social.close();

  console.log(JSON.stringify({ baseURL, checks: results, passed: results.length - failures.length, failed: failures.length }, null, 2));
  if (failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
