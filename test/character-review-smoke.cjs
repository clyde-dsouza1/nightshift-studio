const { _electron } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), artifacts = path.join(root, 'designs/character-review');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nightshift-character-review-'));
const env = { ...process.env, NIGHTSHIFT_PREVIEW_DATA: profile, NIGHTSHIFT_DESIGN: path.join(artifacts, 'index.html') };
delete env.ELECTRON_RUN_AS_NODE;
(async () => {
  const app = await _electron.launch({ args: [path.join(root, 'test/reina-preview-entry.cjs')], env });
  const checks = [];
  try {
    const page = await app.firstWindow(), errors = [], remoteRequests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (/^https?:/.test(request.url())) remoteRequests.push(request.url()); });
    const loaded = () => page.waitForFunction(() => [...document.querySelectorAll('.art-sheet img')].every(img => img.complete && img.naturalWidth > 0));
    await page.locator('#character-title').waitFor();
    await page.evaluate(() => document.fonts.ready); await loaded();
    assert.ok(await page.evaluate(() => document.fonts.check('500 28px Bricolage') && document.fonts.check('400 14px "DM Sans"'))); checks.push('Local fonts and original/candidate artwork load');
    assert.equal(await page.title(), 'Nightshift — Portrait review');
    for (const id of ['aki', 'hana', 'nagi', 'reina']) {
      await page.locator(`[data-character="${id}"]`).click(); await loaded();
      assert.ok((await page.locator('#original').getAttribute('src')).endsWith(`${id}-portrait.png`));
      assert.ok((await page.locator('#candidate').getAttribute('src')).endsWith(`${id}-candidate.png`));
      assert.ok((await page.locator('#direction').textContent()).length > 100);
      await page.getByText('Revise further', { exact: true }).click();
      await page.locator('#notes').fill(`Keep ${id}'s ink. Give the hands room.`);
    }
    assert.match(await page.locator('#progress').textContent(), /4 of 4/); checks.push('All four pairs, specific art direction, independent preferences and notes');
    await page.reload(); await loaded();
    await page.locator('[data-character="reina"]').click();
    assert.equal(await page.locator('#notes').inputValue(), "Keep reina's ink. Give the hands room.");
    assert.equal(await page.locator('input[name="preference"][value="revise"]').isChecked(), true); checks.push('Review data survives reload in isolated profile');
    await page.locator('#clear-character').click(); assert.equal(await page.locator('#notes').inputValue(), '');
    await page.locator('#undo').click(); assert.equal(await page.locator('#notes').inputValue(), "Keep reina's ink. Give the hands room.");
    await page.locator('#reset').click(); assert.match(await page.locator('#progress').textContent(), /0 of 4/);
    await page.locator('#undo').click(); assert.match(await page.locator('#progress').textContent(), /4 of 4/); checks.push('Clear and reset both restore through Undo');
    await page.locator('input[name="preference"][value="candidate"]').focus(); await page.keyboard.press('Space');
    assert.equal(await page.locator('input[name="preference"][value="candidate"]').isChecked(), true);
    await page.keyboard.press('ArrowRight'); assert.equal(await page.locator('input[name="preference"][value="original"]').isChecked(), true);
    await page.getByText('Revise further', { exact: true }).click(); checks.push('Native preference radios work with Space and arrow keys');
    const exported = path.join(profile, 'review.md');
    await app.evaluate(({ session }, target) => session.defaultSession.once('will-download', (_, item) => item.setSavePath(target)), exported);
    await page.locator('#export').click();
    await page.waitForFunction(() => document.querySelector('#save-status').textContent === 'Review notes exported');
    for (let tries = 0; tries < 30 && !fs.existsSync(exported); tries++) await page.waitForTimeout(100);
    const markdown = fs.readFileSync(exported, 'utf8');
    assert.match(markdown, /## Reina/); assert.match(markdown, /Keep reina's ink/); assert.match(markdown, /do not approve or install/); checks.push('Markdown export contains decisions, notes and no promotion claim');
    await page.locator('#candidate-open').focus(); await page.keyboard.press('Enter');
    assert.equal(await page.locator('#art-dialog').evaluate(el => el.open), true);
    assert.match(await page.locator('#dialog-title').textContent(), /Reina \/ New gesture/);
    await page.keyboard.press('Escape'); assert.equal(await page.locator('#art-dialog').evaluate(el => el.open), false);
    assert.equal(await page.locator('#candidate-open').evaluate(el => el === document.activeElement), true); checks.push('Keyboard enlargement, Escape and focus return');
    await page.getByText('On the desk', { exact: true }).click();
    assert.ok((await page.locator('#art-pair').getAttribute('class')).includes('desk'));
    assert.equal(await page.locator('#candidate').evaluate(img => getComputedStyle(img).mixBlendMode), 'screen');
    await page.locator('#crop').check(); assert.ok((await page.locator('#art-pair').getAttribute('class')).includes('crop'));
    await page.screenshot({ path: path.join(artifacts, 'review-desk-reina.png'), fullPage: true }); checks.push('Undertow monochrome tint and approximate app crop');
    await page.locator('#crop').uncheck(); await page.getByText('On paper', { exact: true }).click();
    await page.locator('[data-character="aki"]').click(); await loaded();
    await page.screenshot({ path: path.join(artifacts, 'review-desktop.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[data-character="hana"]').click(); await loaded();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({ path: path.join(artifacts, 'review-mobile.png'), fullPage: true });
    for (const width of [320, 600, 900, 1200]) {
      await page.setViewportSize({ width, height: 844 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `No overflow at ${width}px: ${await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => el.getBoundingClientRect().right > innerWidth).map(el => el.id || el.className || el.tagName).join(', '))}`);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await page.locator('#candidate').evaluate(img => getComputedStyle(img).transitionDuration), '0s');
    assert.deepEqual(errors, []); assert.deepEqual(remoteRequests, []); checks.push('320–1480px responsive geometry, reduced motion, no page errors or network requests');
    fs.writeFileSync(path.join(artifacts, 'verification.json'), JSON.stringify({ passed: true, checks, screenshots: ['review-desktop.png', 'review-desk-reina.png', 'review-mobile.png'], isolatedProfile: true }, null, 2) + '\n');
    console.log(`PASS: ${checks.length} portrait review checks\n${checks.map(c => '- ' + c).join('\n')}`);
  } finally { await app.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
