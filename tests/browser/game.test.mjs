import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

// Exercise the built site under a subpath, with a fresh browser context per run.
let server;
let browser;
let url;
before(async () => {
  server = await preview({
    base: '/SpoonyBird/',
    preview: { host: '127.0.0.1', port: 0, open: false },
  });
  url = server.resolvedUrls.local[0];
  browser = await chromium.launch({ channel: 'chrome' });
});

after(async () => {
  await browser?.close();
  await server?.close();
});

async function newPage(t) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(`${res.status()} ${res.url()}`);
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  return page;
}

function readSave(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('spoony_bird_save_v1')));
}

test('首页、标本台、身份选择、课堂、图鉴和刷新续玩', async (t) => {
  const page = await newPage(t);
  await page.goto(url);
  await page.click('#welcome-skip');
  const link = await page.getAttribute('a[href*="rig-showcase"]', 'href');
  await page.goto(new URL(link, url).href);
  await page.waitForSelector('#rig-studio .studio-grid');
  await page.click('.back-link');
  await page.click('[data-age="juvenile"]');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  await page.waitForSelector('[data-plumage="juvenile"]');
  await page.click('#prop-tutor-chen');
  await page.click('[data-opt="A"]');
  await page.waitForSelector('#quiz-next-btn');
  await page.click('#quiz-close');
  await page.reload();
  await page.click('#open-journal-seal');
  await page.click('[data-jtab="atlas"]');
  const bird = page.locator('#journal-tab-body img').first();
  await bird.evaluate((image) => image.decode());
  const save = await readSave(page);
  assert.equal(save.run.identity.age, 'juvenile');
  assert.equal(save.meta.quizStats.q_s1_01.correct, 1);
});

test('从新存档完成觅食和环志，保留所选脚旗', async (t) => {
  const page = await newPage(t);
  await page.clock.install();
  await page.goto(url);
  await page.click('#welcome-skip');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  await page.click('#prop-forage-puddle');
  await page.click('[data-choice="launch_game01"]');
  await page.waitForSelector('#px-time');
  await page.clock.runFor(23_000);
  await page.click('#prop-banding-tent');
  await page.click('[data-choice="launch_game02"]');
  for (let round = 0; round < 4; round++) await page.click('#rh-tap');
  await page.click('[data-flag-code="C2"]');
  await page.click('#rh-confirm-flag');
  await page.reload();
  const { run } = await readSave(page);
  assert.equal(run.flags.st1_m1_done, true);
  assert.equal(run.flags.st1_m2_done, true);
  assert.equal(run.identity.flagCode, 'C2');
});

for (const [choice, route, finish, ending, direct] of [
  ['opt_join_flock', 'route_chukotka_to_yalu', 'finish_demo_yalu', 'END-DEMO-01', false],
  ['opt_solo_fog_rush', 'route_chukotka_to_sakhalin', 's9_lost_in_fog', 'End 26', true],
  ['opt_solo_fog_rush', 'route_chukotka_to_sakhalin', 's9_push_through', 'END-DEMO-02', false],
]) {
  test(`环志后启程、暂退、恢复与结局 ${ending}`, async (t) => {
    const page = await newPage(t);
    // Run IDs use the start time. Pin it to exercise both direct and eventful journeys.
    await page.clock.setFixedTime(new Date(direct ? '2026-10-02' : '2026-10-01'));
    await page.goto(url + '?demo=station1_post_banding');
    await page.click('#prop-sky-flock');
    await page.click(`[data-choice="${choice}"]`);
    await page.click('#open-map-seal');
    await page.click(`[data-travel="${route}"]`);
    const storyTitle = page.locator('#overlay-root .sheet-title');
    const beforeClose = await storyTitle.innerText();
    await page.click('#story-close');
    // Use the normal URL so a reload does not re-apply the demo preset.
    await page.goto(url);
    await page.click('#prop-arrival-beacon');
    assert.equal(await storyTitle.innerText(), beforeClose);
    const finishButton = page.locator(`[data-choice="${finish}"]`);
    assert.equal(await finishButton.count(), direct ? 1 : 0);
    if (!direct) await page.locator('[data-choice]').first().click();
    await finishButton.click();
    await page.waitForSelector('#ending-new-run');
    assert.equal((await readSave(page)).run.endingId, ending);
  });
}
