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
  assert.match(await page.innerText('.quiz-reward'), /食物/);
  await page.click('.sources summary');
  await page.waitForSelector('.sources p');
  const insight = await page.innerText('.quiz-sheet > .quiz-insight');
  await page.click('#quiz-next-btn');
  await page.click('.quiz-insights summary');
  assert.equal(await page.innerText('.quiz-insights p'), insight);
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
  assert.match(await page.innerText('.pixel-targets'), /S ≥ 34.*A ≥ 22.*B ≥ 12/);
  await page.clock.runFor(23_000);
  await page.waitForSelector('#prop-banding-tent.next-target');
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
  await page.waitForSelector('#prop-sky-flock.next-target');
  await page.click('#prop-sky-flock');
  await page.click('[data-choice="opt_join_flock"]');
  assert.match(await page.innerText('.trip-tip'), /地图/);
});

test('手机横屏的物件与标签均可点击，回望保留剧情和两条图鉴消息', async (t) => {
  const page = await newPage(t);
  await page.goto(url);
  await page.click('#welcome-skip');
  await page.click('[data-age="juvenile"]');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  for (const [width, height] of [[844, 390], [667, 375]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction((w) => window.innerWidth === w, width);
    const missed = await page.locator('button.world-prop, button.world-prop .prop-whisper-tag').evaluateAll((targets) =>
      targets.filter((el) => {
        const box = el.getBoundingClientRect();
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return hit?.closest('button') !== el.closest('button');
      }).map((el) => el.closest('button').id));
    assert.deepEqual(missed, []);
  }
  await page.click('#prop-willow .prop-whisper-tag');
  await page.click('[data-choice="echo_juvenile"]');
  const feedback = await page.locator('#toast-stack .whisper-toast').allTextContents();
  assert.match(feedback[0], /西南方/);
  assert.match(feedback[1], /红颈滨鹬/);
  assert.match(feedback[2], /长尾贼鸥/);
  await page.click('#prop-forage-puddle .prop-whisper-tag');
  await page.click('[data-choice="launch_game01"]');
  await page.waitForSelector('.pixel-targets');
  assert.ok(await page.locator('.pixel-modal').evaluate((panel) => panel.scrollHeight <= panel.clientHeight));
});

test('首局直接重选身份，第二局刷新前后都不再显示引导', async (t) => {
  const page = await newPage(t);
  await page.goto(url);
  await page.click('#welcome-skip');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  await page.waitForSelector('.trip-tip');
  await page.click('#open-journal-seal');
  await page.click('#j-toggle-tide');
  await page.waitForSelector('.field-book .whisper-group');
  await page.click('[data-jtab="archive"]');
  await page.click('details:has(#reset-current) summary');
  await page.click('#reset-current');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  assert.equal(await page.locator('.trip-tip').count(), 0);
  await page.reload();
  await page.waitForSelector('#prop-forage-puddle');
  assert.equal(await page.locator('.trip-tip').count(), 0);
});

test('窄屏白旗开局可跳过指引，手账可重看', async (t) => {
  const page = await newPage(t);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(url);
  await page.click('#welcome-skip');
  await page.click('[data-age="juvenile"]');
  await page.click('#toggle-headstart');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  assert.match(await page.innerText('.trip-tip'), /阿白/);
  await page.click('#skip-tip');
  await page.reload();
  await page.waitForSelector('#prop-abai');
  assert.equal(await page.locator('.trip-tip').count(), 0);
  await page.click('#open-journal-seal');
  await page.click('#j-replay-guide');
  await page.click('#tour-next');
  assert.match(await page.innerText('#tour-title'), /阿白/);
  await page.click('#tour-skip');
  await page.click('#prop-abai');
  await page.waitForSelector('[data-choice="promise_abai"]');
});

test('桌面端宽屏可直接探索、翻阅笔记和选航线', async (t) => {
  const page = await newPage(t);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(url);
  await page.click('#welcome-skip');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  assert.ok((await page.locator('#living-world').boundingBox()).width > 960);
  assert.match(await page.innerText('.trip-tip'), /浅水洼/);
  await page.click('#prop-forage-puddle.next-target');
  await page.click('#story-flip');
  await page.waitForSelector('.grid-notebook-panel li');
  await page.click('#story-flip');
  await page.click('[data-choice="quick_peck"]');
  assert.match(await page.innerText('.trip-tip'), /环志/);
  await page.click('#open-map-seal');
  const map = await page.locator('.eaaf-map-frame').boundingBox();
  const routes = await page.locator('.map-routes').boundingBox();
  assert.ok(routes.x >= map.x + map.width);
  assert.ok(routes.y + routes.height <= 720);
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
    await page.waitForSelector('.story-sheet .whisper-group');
    if (direct) {
      await page.click('#story-flip');
      await page.click('#story-flip');
      assert.ok(await page.isVisible('.story-sheet .whisper-group'));
    }
    const storyTitle = page.locator('#overlay-root .sheet-title');
    const beforeClose = await storyTitle.innerText();
    await page.click('#story-close');
    // Use the normal URL so a reload does not re-apply the demo preset.
    await page.goto(url);
    await page.click('#place-guide-btn');
    assert.match(await page.innerText('.bottom-whisper'), /继续旅程/);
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
