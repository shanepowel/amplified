// Run after building and starting the preview. Use a fresh browser context, never a signed-in profile.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      baseURL: process.env.PREVIEW_URL || 'http://localhost:4321',
      viewport: { width, height: 900 }, reducedMotion: 'reduce'
    });
    const failures = [];
    page.on('pageerror', error => failures.push(error.message));
    page.on('request', req => {
      if (/^(?:.*\.)?embernest\.tech$/.test(new URL(req.url()).hostname)) failures.push('Unexpected live platform request');
    });
    const click = selector => page.locator(selector).click();
    const expectValue = async (selector, expected) => {
      await page.locator('body[data-ready]').waitFor();
      assert.equal(await page.locator(selector).innerText(), expected);
    };
    await page.goto('/');
    await click('#d-t1');
    await page.locator('[data-row]').first().click();
    await page.locator('[data-bill]').first().click();
    await click('#d-p1 a[href^="/workspace/"]');
    await expectValue('#prepared', '£2,140');
    await click('[data-route=overview]');
    await expectValue('#unbilled', '£1,250');
    await click('[data-task=control]');
    await click('#approve');
    await page.reload();
    await expectValue('#decision', 'Approved in demo');
    await page.goto('/store/shortlist/?p=jobs,answers');
    await click('[data-workspace]');
    await expectValue('#reviews', '0');
    assert.equal(await page.locator('[data-saved]:visible').count(), 2);
    await click('[data-saved=answers]');
    await click('#question1');
    await click('[data-route=overview]');
    await expectValue('#explored', '1');
    await click('#reset');
    await click('#clear');
    await expectValue('#unbilled', '£3,390');
    assert.equal(await page.locator('[data-saved]:visible').count(), 2);
    assert.deepEqual(failures, []);
    console.log('Sample workspace passed at', width);
    await page.close();
  }
} finally {
  await browser.close();
}
