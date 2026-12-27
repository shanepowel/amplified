// Exercise the draft only. Never launch an email client or send a message.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      baseURL: process.env.PREVIEW_URL || 'http://localhost:4321',
      viewport: { width, height: 900 }, reducedMotion: 'reduce'
    });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
    const topic = page.locator('#about'), message = page.locator('#message');
    await page.goto('/how-we-work/map-your-ai/');
    await page.locator('[data-checks] label').first().click();
    await page.locator('[data-discuss]').click();
    await topic.waitFor();
    assert.equal(await topic.inputValue(), 'Map your AI');
    assert.match(await message.inputValue(), /AI tools/);
    await page.locator('[value=copy]').click();
    assert(await page.locator('[data-errors]').isVisible());
    await page.fill('#name','Preview');
    await page.fill('#email','preview@example.com');
    await page.locator('[value=copy]').click();
    assert.match(await page.locator('[data-fallback]').inputValue(), /AI tools[\s\S]+Preview/);
    await topic.selectOption('Amplified Jobs');
    assert.equal(await message.inputValue(), '');
    await message.fill('Keep this question');
    await topic.selectOption('Amplified Control');
    assert.equal(await message.inputValue(), 'Keep this question');
    await page.goto('/store/control/');
    await page.locator('a[href*="request=demo"]').first().click();
    assert.match(await message.inputValue(), /demonstration of Amplified Control/);
    await page.goto('/store/connect/');
    await page.locator('a[href*="request=updates"]').first().click();
    assert.match(await message.inputValue(), /when Amplified Connect/);
    await page.goto('/workspace/?product=jobs');
    await page.locator('[data-product-talk]:visible').click();
    assert.equal(await topic.inputValue(), 'Amplified Jobs');
    assert.match(await page.locator('[data-prompt-text]').innerText(), /invoice/);
    await page.goto('/work/elsevier/');
    await page.locator('.close a[href*="contact"]').first().click();
    assert.match(await topic.inputValue(),/Elsevier/);
    await page.goto('/contact/?about=My%20shortlist&products=control,jobs,unknown');
    assert.match(await message.inputValue(), /Amplified Control and Amplified Jobs/);
    assert.deepEqual(errors, []);
    await page.close();
    console.log('Conversation checks passed at', width);
  }
} finally {
  await browser.close();
}
