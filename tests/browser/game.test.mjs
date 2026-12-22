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
  return page.evaluate(() => JSON.parse(localStorage.getItem('spoony_bird_save_v3')));
}

async function finishTour(page, count = 8) {
  const save = await readSave(page);
  for (let i = 0; i < count; i++) {
    await page.waitForSelector('dialog[open] #tour-title');
    assert.equal(await page.locator('#tour-close, #tour-skip').count(), 0);
    assert.equal(await page.locator('#tour-next').innerText(), i === count - 1 ? '开始探索' : '下一步');
    if (i > 0) assert.equal(await page.innerText('#tour-prev'), '上一步');
    const card = await page.locator('.tour-card').boundingBox();
    const light = await page.locator('.tour-light').boundingBox();
    assert.ok(light.width > 10 && light.height > 10);
    assert.ok(card.x + card.width <= light.x || light.x + light.width <= card.x ||
      card.y + card.height <= light.y || light.y + light.height <= card.y);
    assert.ok(await page.locator('#world-viewport').evaluate(el => el.inert));
    await page.click('#tour-next');
  }
  assert.equal(await page.locator('dialog[open]').count(), 0);
  assert.deepEqual(await readSave(page), save);
}

test('调查箭头和红签同属一个按钮，原位翻看四镜且只结算一次', async (t) => {
  const page = await newPage(t);
  await page.goto(url);
  await page.click('#welcome-start');
  await page.click('#start-run-btn');
  const initial = (await readSave(page)).run.stats;
  const world = await page.waitForSelector('#living-world');
  for (let i = 0; i < 4; i++) {
    const pin = await page.waitForSelector('.hotspot-pin');
    for (const [width, height] of [[320, 568], [568, 320], [1280, 720]]) {
      await page.setViewportSize({ width, height });
      assert.ok(await pin.evaluate(el => {
        const stage = el.parentElement.getBoundingClientRect();
        const arrow = el.querySelector('.investigate').getBoundingClientRect();
        const button = el.getBoundingClientRect();
        const label = el.querySelector('span');
        return arrow.top >= stage.top && button.left > stage.left && button.right < stage.right &&
          getComputedStyle(label).whiteSpace === 'nowrap' && el.scrollWidth <= el.clientWidth + 1;
      }));
    }
    const sheet = await page.waitForSelector('.intro-sheet');
    const before = await sheet.boundingBox();
    await page.click('.investigate');
    await page.waitForSelector('.intro-note[aria-hidden=false]');
    assert.equal(await page.locator('.investigate').count(), 0);
    assert.deepEqual(await sheet.boundingBox(), before);
    assert.ok(await world.evaluate(el => el.isConnected));
    const save = await readSave(page);
    assert.equal(save.run.inspectedHotspots.length, i + 1);
    await pin.click();
    if (i === 3) assert.match(await page.innerText('#intro-feedback'), /红颈滨鹬/);
    await page.click('#intro-back');
    await page.keyboard.press('Enter');
    assert.equal(await pin.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(await readSave(page), save);
    await page.click('#intro-next');
  }
  await finishTour(page);
  const { run } = await readSave(page);
  assert.equal(run.stats.curiosity, initial.curiosity + 5);
  assert.equal(run.stats.trust, initial.trust + 4);
  await page.click('#open-journal-seal');
  await page.click('#j-replay-intro');
  await page.click('#intro-next');
  assert.equal(await page.locator('.investigate').count(), 0);
  await page.click('.hotspot-pin');
  assert.deepEqual((await readSave(page)).run.stats, run.stats);
});

test('手账切页保留装订和焦点，重复点页签保留输入，啄虫无需切换潮位', async (t) => {
  const page = await newPage(t);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(url + '?demo=station1_post_banding');
  const before = (await readSave(page)).run.stats.food;
  await page.click('#prop-forage-puddle');
  assert.ok((await readSave(page)).run.stats.food > before);
  await page.click('#open-journal-seal');
  const book = await page.waitForSelector('.field-book');
  const bounds = await book.boundingBox();
  for (const tab of ['atlas', 'cabin', 'journey', 'archive']) {
    const button = await page.waitForSelector(`[data-jtab=${tab}]`);
    await button.click();
    assert.equal(await button.getAttribute('aria-current'), 'page');
    assert.ok(await button.evaluate(el => document.activeElement === el));
    assert.deepEqual(await book.boundingBox(), bounds);
    assert.ok(await book.evaluate(el => el.scrollWidth <= el.clientWidth));
  }
  await page.click('details:has(#save-json-box) summary');
  await page.fill('#save-json-box', '未导入的存档');
  await page.click('[data-jtab=archive]');
  assert.equal(await page.inputValue('#save-json-box'), '未导入的存档');
});

test('首页、观察羽色、身份选择、课堂、图鉴和刷新续玩', async (t) => {
  const page = await newPage(t);
  await page.addInitScript(() => {
    localStorage.setItem('spoony_bird_onboarding_v2', 'seen');
    localStorage.setItem('spoony_bird_save_v2', JSON.stringify({ version: 2 }));
  });
  await page.goto(url);
  assert.equal(await page.locator('.cover small').evaluate(el => getComputedStyle(el).textShadow), 'none');
  await page.click('#welcome-start');
  const link = await page.getAttribute('a[href*="rig-showcase"]', 'href');
  await page.goto(new URL(link, url).href);
  await page.waitForSelector('#rig-studio .studio-grid');
  await page.click('[data-val="juvenile"]');
  await page.click('[data-pick-view="portrait_front"]');
  await page.click('#toggle-flip');
  await page.fill('#flag-code-input', '');
  await page.keyboard.type('c3');
  assert.equal(await page.inputValue('#flag-code-input'), 'C3');
  assert.equal(await page.textContent('.main-stage [data-part="leg-flag"] text'), 'C3');
  await page.fill('#flag-code-input', 'A');
  await page.locator('#flag-code-input').blur();
  assert.equal(await page.inputValue('#flag-code-input'), 'C3');
  await page.click('[data-key="flagColor"][data-val=""]');
  assert.equal(await page.locator('.main-stage [data-part="leg-flag"]').count(), 0);
  assert.doesNotMatch(await page.innerText('.main-stage'), /脚旗/);
  await page.click('.back-link');
  await page.click('[data-age="juvenile"]');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  await finishTour(page);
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
  assert.equal(await page.locator('.bird-card .ink-stamp').count(), 10);
  const bird = page.locator('#journal-tab-body img').first();
  await bird.evaluate((image) => image.decode());
  const save = await readSave(page);
  assert.equal(save.run.identity.age, 'juvenile');
  assert.equal(save.meta.quizStats.q_s1_01.correct, 1);
});

test('观察羽色在窄屏和宽屏都能加载三种景色', async (t) => {
  const page = await newPage(t);
  await page.goto(url + 'art/rig-showcase.html');
  for (const [width, height] of [[360, 640], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    const filters = new Set();
    for (const scene of ['tundra', 'mist', 'dusk']) {
      await page.click(`[data-key="bg"][data-val="${scene}"]`);
      const stage = page.locator(`.main-stage[data-bg="${scene}"]`);
      filters.add(await stage.evaluate(async (el) => {
        const style = getComputedStyle(el, '::before');
        const image = new Image();
        image.src = style.backgroundImage.slice(5, -2);
        await image.decode();
        return style.filter;
      }));
    }
    assert.equal(filters.size, 3);
  }
});

test('从新存档完成觅食和环志，保留所选脚旗', async (t) => {
  const page = await newPage(t);
  await page.clock.install();
  await page.goto(url);
  await page.click('#welcome-start');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  await finishTour(page);
  await page.click('#prop-forage-puddle');
  await page.click('[data-choice="launch_game01"]');
  await page.waitForSelector('#px-time');
  assert.match(await page.innerText('.pixel-targets'), /S ≥ 34.*A ≥ 22.*B ≥ 12/);
  const duration = await page.innerText('#px-time');
  await page.clock.runFor(3_000);
  assert.equal(await page.innerText('#px-time'), duration);
  await page.click('#px-start');
  await page.clock.runFor(23_000);
  await page.waitForSelector('#prop-banding-tent.next-target');
  await page.click('#prop-banding-tent');
  await page.click('[data-choice="launch_game02"]');
  for (let round = 0; round < 4; round++) await page.click('#rh-tap');
  await page.setViewportSize({ width: 568, height: 320 });
  const code = await page.waitForSelector('[data-flag-code="C2"]');
  assert.ok(await page.locator('.flag-sheet').evaluate(el => el.scrollHeight <= el.clientHeight));
  await code.click();
  await code.click();
  assert.equal(await code.getAttribute('aria-pressed'), 'true');
  assert.equal(await page.innerText('#rh-confirm-flag'), '戴上 C2');
  assert.equal(await page.textContent('.paper-sheet [data-part="leg-flag"] text'), 'C2');
  await page.click('#rh-confirm-flag');
  await page.reload();
  const { run } = await readSave(page);
  assert.equal(run.flags.st1_m1_done, true);
  assert.equal(run.flags.st1_m2_done, true);
  assert.equal(run.identity.flagCode, 'C2');
  await page.waitForSelector('#prop-sky-flock.next-target');
  await page.click('#prop-sky-flock');
  await page.click('[data-choice="opt_join_flock"]');
  await page.waitForSelector('#open-map-seal.ready-glow');
});

test('手机横屏的物件与标签均可点击，回望保留剧情和两条图鉴消息', async (t) => {
  const page = await newPage(t);
  await page.goto(url);
  await page.click('#welcome-start');
  await page.click('[data-age="juvenile"]');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  await finishTour(page);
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

test('每次新建都要完成引导，刷新续看，完成后不重复弹出', async (t) => {
  const page = await newPage(t);
  await page.goto(url);
  await page.click('#welcome-start');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  await finishTour(page);
  await page.click('#open-journal-seal');
  assert.equal(await page.locator('#j-toggle-tide').count(), 0);
  await page.click('[data-jtab="archive"]');
  await page.click('details:has(#reset-current) summary');
  await page.click('#reset-current');
  await page.click('#start-run-btn');
  for (let i = 0; i < 4; i++) await page.click('#intro-next');
  await page.waitForSelector('#tour-title');
  await page.keyboard.press('Escape');
  await page.mouse.click(8, 8);
  assert.equal(await page.locator('dialog[open]').count(), 1);
  for (const [width, height] of [[768, 1024], [1024, 768], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => {
      const light = document.querySelector('.tour-light').getBoundingClientRect();
      const stats = document.querySelector('.vital-strip').getBoundingClientRect();
      return Math.abs(light.left - stats.left + 5) < 1 && Math.abs(light.top - stats.top + 5) < 1;
    });
  }
  await page.click('#tour-next');
  await page.reload();
  assert.match(await page.innerText('#tour-title'), /浅水洼/);
  await page.click('#tour-prev');
  await finishTour(page);
  await page.reload();
  await page.waitForSelector('#prop-forage-puddle');
  assert.equal(await page.locator('dialog[open]').count(), 0);
});

test('演示链接只执行一次，刷新时保留引导页码和其他网址参数', async (t) => {
  const page = await newPage(t);
  await page.goto(url + '?demo=setup&lang=zh#intro');
  await page.click('#start-run-btn');
  assert.equal(page.url(), url + '?lang=zh#intro');
  await page.click('#intro-skip');
  await page.click('#tour-next');
  await page.reload();
  assert.match(await page.innerText('#tour-title'), /浅水洼/);
  await page.goto(url + '?demo=station1_ready');
  await page.waitForSelector('#prop-forage-puddle');
  assert.equal(page.url(), url);
  await page.reload();
  await page.waitForSelector('#prop-forage-puddle');
  assert.equal(await page.locator('dialog[open]').count(), 0);
});

test('窄屏白旗开局分营地和苔原两段引导，手账可随时重看', async (t) => {
  const page = await newPage(t);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(url);
  await page.click('#welcome-start');
  await page.click('[data-age="juvenile"]');
  await page.click('#toggle-headstart');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  assert.match(await page.innerText('#tour-title'), /阿白/);
  await finishTour(page, 2);
  await page.reload();
  await page.click('#open-journal-seal');
  await page.click('#j-replay-guide');
  await page.click('#tour-next');
  assert.match(await page.innerText('#tour-title'), /飞出营地/);
  await page.click('#tour-prev');
  await page.click('#tour-close');
  await page.click('#prop-abai');
  await page.click('[data-choice="promise_abai"]');
  await page.click('[data-choice="graduate_to_tundra"]');
  await page.click('#intro-skip');
  await finishTour(page);
  assert.match(await page.innerText('#prop-banding-tent'), /复测/);
  await page.click('#prop-forage-puddle');
  await page.click('[data-choice="quick_peck"]');
  await page.click('#prop-banding-tent');
  await page.click('[data-choice="white_flag_recheck"]');
  assert.match(await page.innerText('#prop-banding-tent'), /已复测/);
  assert.equal((await readSave(page)).run.identity.flagCode, 'W3');
});

test('桌面端宽屏可直接探索、翻阅笔记和选航线', async (t) => {
  const page = await newPage(t);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(url);
  await page.click('#welcome-start');
  await page.click('#start-run-btn');
  await page.click('#intro-skip');
  await finishTour(page);
  assert.ok((await page.locator('#living-world').boundingBox()).width > 960);
  await page.click('#place-guide-btn');
  assert.match(await page.innerText('.bottom-whisper'), /浅水洼/);
  await page.click('#prop-forage-puddle.next-target');
  const flip = await page.waitForSelector('#story-flip');
  await flip.click();
  await page.waitForSelector('.grid-notebook-panel li');
  assert.equal(await page.isVisible('#story-front'), false);
  await flip.click();
  assert.equal(await page.isVisible('#story-front'), true);
  await page.click('[data-choice="quick_peck"]');
  await page.click('#place-guide-btn');
  assert.match(await page.innerText('.bottom-whisper'), /环志/);
  await page.click('#open-map-seal');
  const map = await page.locator('.eaaf-map-frame').boundingBox();
  const routes = await page.locator('.map-routes').boundingBox();
  assert.ok(routes.x >= map.x + map.width);
  assert.ok(routes.y + routes.height <= 720);
});

for (const [choice, route, finish, ending, direct] of [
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

for (const winterAt of ['雷州半岛', '莫塔马湾']) test(`沿海挑战、救护放归与${winterAt}越冬`, async (t) => {
  const page = await newPage(t);
  await page.clock.install();
  await page.goto(url + '?demo=station1_post_banding');
  const click = s => page.click(s);
  const choice = id => click(`[data-choice="${id}"]`);
  const go = async id => {
    for (let i = 0; i < 20 && await page.isVisible('#coast-refuel'); i++) {
      if ((await readSave(page)).run.stats.food < 6) await click('#prop-forage-puddle');
      else { await click('#coast-refuel'); await click('#quick-convert-fat'); }
    }
    await click('#open-map-seal');
    await click(`[data-travel="${id}"]`);
    if (await page.isVisible('.story-sheet')) await page.locator('[data-choice]').first().click();
    for (let i = 0; i < 4; i++) {
      await click('[data-hs]');
      await click('#intro-next');
    }
  };
  const visit = async id => { await click('#prop-arrival-beacon'); await choice(id); };
  const play = async (id, seconds) => {
    await visit('play');
    assert.equal(await page.getAttribute('.coast-sheet', 'data-game'), id);
    if (id === 'GAME-03') {
      await click('#coast-leave');
      await page.reload();
      await visit('play');
    }
    await click('#coast-start');
    const box = await page.locator('.coast-sheet canvas').boundingBox();
    const tap = (x, y) => page.mouse.click(box.x + x / 300 * box.width, box.y + y / 400 * box.height);
    if (id === 'GAME-06') {
      for (const i of [36, 30, 24, 25, 26, 20, 14, 8, 9, 10, 4, 5]) {
        await tap((i % 6 + .5) * 50, (Math.floor(i / 6) + .5) * 50);
      }
    } else {
      if (id === 'GAME-04') {
        await page.keyboard.press('ArrowLeft');
        assert.match(await page.innerText('.coast-prompt'), /方向键/);
        await page.keyboard.press('Enter');
        assert.match(await page.innerText('.coast-score'), /贝壳 1/);
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('Space');
        assert.match(await page.innerText('.coast-score'), /贝壳 2/);
        await tap(90, 33);
        assert.match(await page.innerText('.coast-prompt'), /点贝壳/);
        assert.match(await page.innerText('.coast-score'), /贝壳 3/);
      }
      // 只加速浏览器时钟，操作和结算始终走正式入口。
      for (let i = 0; i < (seconds + 1) * 4 && await page.isVisible('.coast-sheet'); i++) {
        await page.clock.fastForward(250);
      }
    }
    await page.waitForSelector('.coast-sheet', { state: 'detached' });
    assert.ok((await readSave(page)).run.completedGames[id]);
  };
  await click('#prop-sky-flock');
  await choice('opt_join_flock');
  await go('route_chukotka_to_yalu');
  await visit('sweep');
  await play('GAME-03', 25);
  await play('GAME-04', 30);
  await go('yalu_south');
  await page.setViewportSize({ width: 568, height: 320 });
  await play('GAME-05', 25);
  await visit('rest');
  await visit('look');
  await visit('leave');
  await page.setViewportSize({ width: 1280, height: 720 });
  await play('GAME-06');
  await visit('molt');
  await play('GAME-07', 22);
  await go('tiaozini_south');
  await play('GAME-08', 30);
  assert.equal((await readSave(page)).run.placeId, 'SUB-S5');
  await visit('quiet');
  await visit('wing');
  await visit('wild');
  await page.setViewportSize({ width: 568, height: 320 });
  await click('#prop-arrival-beacon');
  for (const button of await page.locator('.story-choices button').all()) {
    assert.ok(await button.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.bottom - 4));
    }));
  }
  await choice('different');
  if (winterAt === '莫塔马湾') {
    await visit('south');
    await go('leizhou_south');
    await visit('play');
    await click('#coast-leave');
    await page.reload();
    await visit('play');
    await click('#coast-start');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    assert.match(await page.innerText('.coast-score'), /卤虫 1/);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Space');
    for (let i = 0; i < 125 && await page.isVisible('.coast-sheet'); i++) await page.clock.fastForward(250);
    assert.equal((await readSave(page)).run.completedGames['GAME-09'], 'A');
    await visit('run');
    await visit('rest');
    await page.setViewportSize({ width: 390, height: 844 });
    await go('thai_west');
    await visit('flock');
    await visit('high');
    await click('#coast-start');
    const canvas = page.locator('.coast-sheet canvas');
    await canvas.hover();
    await page.mouse.down();
    for (let i = 0; i < 110 && await page.isVisible('.coast-sheet'); i++) {
      await page.clock.fastForward(250);
      if (await page.isVisible('.coast-score') && (await page.innerText('.coast-score')).includes('松开鸣叫')) {
        await page.mouse.up();
        if (await canvas.isVisible()) await page.mouse.down();
      }
    }
    const save = await readSave(page);
    assert.equal(save.run.completedGames['GAME-10'], 'S');
    assert.equal(save.run.distanceKm, 8000);
    assert.ok(save.meta.birds.includes('dowitcher'));
    await page.reload();
  }
  await visit('winter');
  await page.waitForSelector('#ending-new-run');
  const { run, meta } = await readSave(page);
  assert.equal(run.endingId, winterAt === '莫塔马湾' ? 'End 01' : 'End 02');
  assert.ok(meta.birds.includes('black_faced_spoonbill'));
  assert.equal(run.plumage, 'non_breeding');
});
