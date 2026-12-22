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
  await page.waitForSelector('#journal-tab-body img');
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('spoony_bird_save_v1')));
  assert.equal(save.run.identity.age, 'juvenile');
  assert.equal(save.meta.quizStats.q_s1_01.correct, 1);
});

for (const [choice, route, finish, ending] of [
  ['opt_join_flock', 'route_chukotka_to_yalu', 'finish_demo_yalu', 'END-DEMO-01'],
  ['opt_solo_fog_rush', 'route_chukotka_to_sakhalin', 's9_lost_in_fog', 'End 26'],
]) {
  test(`环志后启程、暂退、恢复与结局 ${ending}`, async (t) => {
    const page = await newPage(t);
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
    if (!(await finishButton.count())) await page.locator('[data-choice]').first().click();
    await finishButton.click();
    await page.waitForSelector('#ending-new-run');
    const savedEnding = await page.evaluate(() => JSON.parse(localStorage.getItem('spoony_bird_save_v1')).run.endingId);
    assert.equal(savedEnding, ending);
  });
}
