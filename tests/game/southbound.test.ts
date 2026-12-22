import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameAPI, createInitialSave, loadPack, MemoryStorage } from '../../src/game/index.ts';
import { openStory, pickChoice } from '../../src/game/modules/story.ts';
import { convertFoodToFat, forageTap } from '../../src/game/modules/travel.ts';
import { buildHomeView } from '../../src/game/modules/views.ts';
import { startRun } from '../../src/game/modules/run.ts';
import { finishMiniGame, startMiniGame } from '../../src/game/modules/minigame.ts';
import { createRound, cell } from '../../src/minigames/coast-round.ts';
import type { Action, AgeClass, ChallengeGrade } from '../../src/types/index.ts';

const pack = loadPack();
const now = 1735689600000;
function ready(id: string, age: AgeClass, stats: Record<string, number> = {}, insights: string[] = []) {
  const first = startRun(createInitialSave(now), pack, { age, sex: 'male', packId: pack.manifest.id }, now);
  assert.ok(first.ok && first.state.run);
  const run = first.state.run;
  const placeId = pack.minigames[id].placeId;
  return { ...first.state, meta: { ...first.state.meta, insights }, run: {
    ...run, placeId, introFrameIndex: null, stats: { ...run.stats, ...stats },
    flags: { fed_yalu: true, evaded: true, landed: true, feather_ready: true, feast: true },
  } };
}

function settle(id: string, state: ReturnType<typeof ready>, grade: ChallengeGrade = 'F') {
  const result = finishMiniGame(state, pack, id, { miniGameId: id, grade, score: 0 }, now);
  assert.ok(result.ok);
  return result.state;
}

test('沿海挑战的最高档都能用实际操作取得，重复结算不发奖', () => {
  for (const id of ['GAME-03', 'GAME-04', 'GAME-05', 'GAME-06', 'GAME-07', 'GAME-08', 'GAME-09', 'GAME-10']) {
    const state = ready(id, 'adult');
    const start = startMiniGame(state, pack, id);
    assert.ok(start.ok);
    const round = createRound(pack.minigames[id], start.modifiers, start.insightActive);
    const path = [36, 30, 24, 25, 26, 20, 14, 8, 9, 10, 4, 5];
    for (let i = 0; i < 2000 && !round.snapshot().result; i++) {
      const f = round.snapshot();
      if (f.flock) round.tap(f.center, 0);
      if (f.lane) round.tap(f.obstacle.gap, 0);
      if (f.calls && f.light.lit) round.tap(150, 205);
      if (f.salt && i % 20 === 0) {
        const target = cell(f.warning ? 0 : [...f.shrimp][0] ?? 0, f.cols, f.rows);
        round.tap(target.x, target.y);
      }
      if (f.patrol) {
        round.tap(150, 120);
        if (f.signal.lit && !f.signal.called) round.release();
      }
      if (f.steps) {
        const to = cell(path[i], f.cols, f.rows);
        round.tap(to.x, to.y);
      }
      if (f.shells && i % 10 === 0) {
        const target = [...f.food].map(k => cell(k, f.cols, f.rows))
          .find(p => f.walkers.every(w => Math.hypot(w.x - p.x, w.y - p.y) > f.alert + 24));
        round.tap(target?.x ?? 150, target?.y ?? 380);
      }
      round.tick(1 / 60);
    }
    assert.equal(round.snapshot().result?.grade, 'S', id);
    assert.equal(startMiniGame(settle(id, state, 'S'), pack, id).ok, false);
  }
});

test('成鸟提前起飞进入 End 18，换羽后可觅食补足体脂', () => {
  const afterMaze = settle('GAME-06', ready('GAME-06', 'adult', { fat: 0, food: 0 }), 'B');
  const feather = openStory(afterMaze, pack, 'feather', now);
  assert.ok(feather.ok);
  const rush = pickChoice(feather.state, pack, 'feather', 'rush', now);
  assert.ok(rush.ok);
  assert.equal(rush.state.run?.endingId, 'End 18');
  const wait = pickChoice(feather.state, pack, 'feather', 'molt', now);
  assert.ok(wait.ok);
  assert.equal(wait.state.run?.plumage, 'non_breeding');
  const net = finishMiniGame(wait.state, pack, 'GAME-07', { miniGameId: 'GAME-07', grade: 'S', score: 3 }, now);
  assert.ok(net.ok);
  let state = net.state;
  assert.equal(buildHomeView(state, pack).canDepart, false);
  for (let i = 0; i < 12 && !buildHomeView(state, pack).canDepart; i++) {
    const food = forageTap(state, pack, now);
    assert.ok(food.ok);
    state = food.state;
    if (state.run!.stats.food >= 6) {
      const meal = convertFoodToFat(state, pack, 6, now);
      assert.ok(meal.ok);
      state = meal.state;
    }
  }
  assert.equal(buildHomeView(state, pack).canDepart, true);
});

test('旁白和旅程回顾用第二人称，选项不把玩家写成旁观者', () => {
  assert.match(pack.places['LOC-01'].intro[0].text, /你是小勺/);
  for (const story of Object.values(pack.stories)) {
    const lines = [story.body, ...story.choices.flatMap(c => [c.label, c.outcome])];
    for (const line of lines) assert.doesNotMatch((line ?? '').replace(/“[^”]*”/g, ''), /我|咱|帮小勺|与小勺告别|陪小勺/);
  }
  for (const quiz of Object.values(pack.quizzes)) assert.doesNotMatch(quiz.stem, /为了拍清脚旗，你|课件/);
  for (const place of Object.values(pack.places)) for (const frame of place.intro) assert.doesNotMatch(frame.text, /我|咱/);
  for (const game of Object.values(pack.minigames)) for (const outcome of game.outcomes) assert.doesNotMatch(outcome.feedback, /我|咱/);
  for (const ending of Object.values(pack.endings)) assert.doesNotMatch(ending.epilogue, /我|咱/);
});

test('720 高地只向约好再见的小勺展示阿白重逢选项', () => {
  for (const promised of [false, true]) {
    const run = startRun(createInitialSave(now), pack, {
      age: 'juvenile', sex: 'female', headstarted: true, packId: pack.manifest.id,
    }, now);
    assert.ok(run.ok && run.state.run);
    const camp = openStory({ ...run.state, run: { ...run.state.run, introFrameIndex: null } }, pack, 'sub_s6_abai_meet', now);
    assert.ok(camp.ok);
    const reply = pickChoice(camp.state, pack, 'sub_s6_abai_meet', promised ? 'promise_abai' : 'return_tundra_now', now);
    assert.ok(reply.ok && reply.state.run);
    const roost = ready('GAME-05', 'juvenile');
    const friend = openStory({ ...roost, run: { ...roost.run, placeId: 'SUB-S4',
      flags: { ...reply.state.run.flags, rested: true },
    } }, pack, 'roost_friend', now);
    assert.ok(friend.ok);
    const options = buildHomeView(friend.state, pack).activeStory?.choices.map(c => c.id);
    assert.deepEqual(options, promised ? ['abai', 'look'] : ['look']);
    assert.equal(pickChoice(friend.state, pack, 'roost_friend', 'abai', now).ok, promised);
  }
});

test('危险阈值和救护分流按体脂、健康、年龄、信任与直觉裁决', () => {
  const lose = (num: number, stats: Record<string, number>, age: AgeClass = 'adult', skills: string[] = []) => {
    const id = `GAME-0${num}`;
    return settle(id, ready(id, age, stats, skills)).run!;
  };
  assert.equal(lose(3, {}, 'juvenile').endingId, 'End 23');
  assert.equal(lose(3, { health: 26 }).stats.health, 4);
  assert.equal(lose(5, { fat: 15 }).endingId, 'End 17');
  assert.equal(lose(5, { fat: 16 }).placeId, 'SUB-S4');
  assert.equal(lose(7, { health: 30 }).endingId, 'End 20');
  assert.equal(lose(7, { health: 31 }).stats.health, 1);
  for (const health of [1, 10, 11, 12]) {
    const arrival = settle('GAME-08', ready('GAME-08', 'adult', { health }), 'A').run!;
    assert.equal(arrival.stats.health, Math.max(1, health - 10));
    assert.equal(arrival.flags.night_done, true);
  }
  assert.equal(lose(8, { health: 35, trust: 29 }).endingId, 'End 19');
  assert.equal(lose(8, { health: 35, trust: 30 }).placeId, 'SUB-S5');
  assert.equal(lose(8, { health: 35, trust: 15 }, 'adult', ['insight_rescue']).flags.balcony, true);
  assert.equal(lose(8, { health: 35, trust: 14 }, 'adult', ['insight_rescue']).endingId, 'End 19');
});

test('幼鸟从苔原飞抵莫塔马湾，首秋保留飞羽，课堂解锁绕网，沿海继续南飞', async () => {
  const api = createGameAPI({ storage: new MemoryStorage(), now: () => now });
  await api.init();
  const send = async (action: Action) => assert.ok((await api.dispatch(action)).ok, JSON.stringify(action));
  const home = () => api.getView('home');
  const choose = async (storyId: string, choiceId: string) => {
    await send({ type: 'OPEN_STORY', storyId });
    await send({ type: 'PICK_CHOICE', storyId, choiceId });
  };
  const game = async (miniGameId: string) => {
    await send({ type: 'START_MINIGAME', miniGameId });
    await send({ type: 'FINISH_MINIGAME', result: { miniGameId, grade: 'S', score: 100 } });
  };
  const skip = () => send({ type: 'NEXT_INTRO', skip: true });
  await send({ type: 'START_RUN', packId: pack.manifest.id, age: 'juvenile', sex: 'male' });
  await skip();
  await game('GAME-01');
  await game('GAME-02');
  await choose('st1_m3_wind_depart', 'opt_join_flock');
  await send({ type: 'TRAVEL', routeId: 'route_chukotka_to_yalu' });
  const transit = home().activeStory;
  if (transit) await send({ type: 'PICK_CHOICE', storyId: transit.id, choiceId: transit.choices[0].id });
  await skip();
  assert.equal((await api.dispatch({ type: 'START_MINIGAME', miniGameId: 'GAME-04' })).ok, false);
  await choose('yalu_meal', 'sweep');
  await send({ type: 'START_MINIGAME', miniGameId: 'GAME-03' });
  await send({ type: 'CANCEL_MINIGAME' });
  assert.equal((await api.dispatch({ type: 'FINISH_MINIGAME', result: { miniGameId: 'GAME-03', grade: 'S', score: 99 } })).ok, false);
  await game('GAME-03'); await game('GAME-04');
  await send({ type: 'TRAVEL', routeId: 'yalu_south' });
  await skip();
  for (const name of ['roost', 'mud', 'net']) {
    const question = api.getView('quiz').question!;
    assert.equal(question.id, 'q_coast_' + name);
    await send({ type: 'ANSWER_QUIZ', quizId: question.id, answer: true });
  }
  await game('GAME-05');
  assert.equal(home().canReturnFromMicro, false);
  assert.equal((await api.dispatch({ type: 'LEAVE_MICRO' })).ok, false);
  await choose('roost_land', 'rest'); await choose('roost_friend', 'look'); await choose('roost_leave', 'leave');
  await game('GAME-06');
  assert.equal(home().plumage, 'juvenile');
  await send({ type: 'OPEN_STORY', storyId: 'feather' });
  assert.deepEqual(home().activeStory?.choices.map(c => c.id), ['practice']);
  await send({ type: 'PICK_CHOICE', storyId: 'feather', choiceId: 'practice' });
  await choose('mist_net', 'avoid');
  await send({ type: 'TRAVEL', routeId: 'tiaozini_south' });
  await skip();
  await game('GAME-08');
  await choose('spoon', 'same'); await choose('winter', 'south');
  assert.equal(home().resolvedEnding, null);
  await send({ type: 'TRAVEL', routeId: 'leizhou_south' });
  await skip();
  assert.equal((await api.dispatch({ type: 'TRAVEL', routeId: 'thai_west' })).ok, false);
  await game('GAME-09');
  await choose('orange_flag', 'probe');
  await choose('monsoon', 'rest');
  await send({ type: 'TRAVEL', routeId: 'thai_west' });
  await skip();
  await choose('mud_feast', 'flock');
  await game('GAME-10');
  await choose('winter_home', 'summer');
  assert.equal(home().resolvedEnding?.id, 'End 16');
  assert.equal(api.getView('map').distanceKm, 8000);
  assert.ok(api.getView('cabin').postcards.every(p => p.unlocked));
});

test('泰国湾按实际失误分流，气压计不算误踩，低健康也能从盐堤恢复', () => {
  const id = 'GAME-09';
  const state = ready(id, 'juvenile', { nav: 34, fat: 5, health: 1 });
  const tired = { ...state, run: { ...state.run, flags: { ...state.run.flags, stressed: true } } };
  for (const exhausted of [true, false]) {
    const start = startMiniGame(tired, pack, id);
    assert.ok(start.ok);
    const round = createRound(start.miniGame, start.modifiers, false);
    round.tap(187, 47);
    assert.equal(round.snapshot().hits, 0);
    round.tap(110, 150);
    round.tick(1);
    if (exhausted) round.tap(110, 150);
    else for (let i = 0; i < 30; i++) round.tick(1);
    const result = round.snapshot().result;
    assert.ok(result);
    const end = finishMiniGame(tired, pack, id, result, now);
    assert.ok(end.ok);
    assert.equal(end.resolvedEnding?.id, exhausted ? 'End 25' : 'End 26');
    assert.ok(end.state.meta.badges.includes('badge_tide_remembers'));
    if (exhausted) assert.equal(finishMiniGame(state, pack, id, result, now).ok, false);
  }
  for (const eat of [true, false]) {
    const round = createRound(pack.minigames[id], {}, false);
    if (eat) round.tap(110, 50);
    round.tap(37, 50);
    for (let i = 0; i < 30; i++) round.tick(1);
    assert.equal(round.snapshot().result?.grade, eat ? 'A' : 'B');
  }
  assert.equal(settle(id, state, 'B').run?.stats.health, 1);
});

test('鸣警每艘船只能响应一次，取消不鸣叫，贴网失手按信任值救护', () => {
  const id = 'GAME-10';
  const state = ready(id, 'adult', { trust: 35 });
  const start = startMiniGame(state, pack, id);
  assert.ok(start.ok);
  const boat = createRound(start.miniGame, start.modifiers, false);
  boat.tap(150, 100); boat.release(); // 提前松开
  boat.tap(150, 100); boat.tick(5.5); boat.release(true);
  assert.equal(boat.snapshot().attention, 30);
  for (let i = 0; i < 3; i++) { boat.tap(150, 100); boat.release(); }
  assert.equal(boat.snapshot().attention, 65);
  boat.tap(150, 100); boat.tick(8.3); boat.release();
  assert.equal(boat.snapshot().result?.grade, 'A');
  const miss = createRound(start.miniGame, {}, false);
  miss.tap(150, 100); miss.tick(25);
  assert.equal(miss.snapshot().result?.grade, 'B');
  const low = createRound(start.miniGame, { lowPass: true }, false);
  low.tick(2.1);
  assert.equal(low.snapshot().result?.grade, 'F');
  assert.equal(settle(id, ready(id, 'adult', { trust: 24 })).run?.endingId, 'End 20');
  const saved = settle(id, ready(id, 'adult', { trust: 25 })).run!;
  assert.equal(saved.flags.bay_safe, true);
  assert.equal(saved.flags.boat_help, undefined);
});
