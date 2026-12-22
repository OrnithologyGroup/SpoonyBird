import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import type { RunState, SaveData } from '../../01-types/index.ts';
import { createInitialSave, loadPack } from '../index.ts';
import { answerQuiz, selectNextQuiz } from '../modules/quiz.ts';
import { startRun } from '../modules/run.ts';
import { planTransitEvent } from '../modules/travel.ts';

const NOW = 1_735_689_600_000;
const pack = loadPack('sbs-eaaf');

function correctAnswer(quizId: string): string | boolean {
  const quiz = pack.quizzes[quizId];
  assert.ok(quiz);
  return quiz.format.answer;
}

function makeRunState(runId: string): SaveData {
  const started = startRun(
    createInitialSave(NOW),
    pack,
    { packId: 'sbs-eaaf', sex: 'female', age: 'adult' },
    NOW,
  );
  assert.equal(started.ok, true);
  if (!started.ok || !started.state.run) throw new Error('测试开局失败');
  const run: RunState = { ...started.state.run, runId, introFrameIndex: null };
  return { ...started.state, run };
}

describe('扩充后的课堂与旅程事件', () => {
  it('56 道题按未作答优先全部轮换，且重开课堂不跳题', () => {
    let state = createInitialSave(NOW);
    const seen: string[] = [];
    for (let i = 0; i < 56; i += 1) {
      const first = selectNextQuiz(state, pack, NOW);
      const reopened = selectNextQuiz(state, pack, NOW);
      assert.ok(first);
      assert.equal(reopened?.id, first.id);
      seen.push(first.id);
      const answered = answerQuiz(state, pack, first.id, correctAnswer(first.id), NOW + i * 1000);
      assert.equal(answered.ok, true);
      if (!answered.ok) throw new Error('答题失败');
      state = answered.state;
    }
    assert.equal(new Set(seen).size, 56);
    assert.ok(seen.includes('q_s1_07'));
    assert.ok(seen.includes('q_s1_56'));
  });

  it('已答完旧六题的存档立即进入新增第 7 题', () => {
    const base = createInitialSave(NOW);
    const quizStats = Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [
        `q_s1_0${i + 1}`,
        { attempts: 1, correct: 1, nextReviewAt: NOW + 100000 },
      ]),
    );
    const state: SaveData = {
      ...base,
      meta: { ...base.meta, quizStats },
    };
    assert.equal(selectNextQuiz(state, pack, NOW)?.id, 'q_s1_07');
  });

  it('连续两段空白后第三段必出事件，且危机不会连续', () => {
    const route = pack.places['LOC-01'].routes.find((r) => r.id === 'route_chukotka_to_yalu');
    assert.ok(route);
    const guaranteedBase = makeRunState('guaranteed_event');
    const guaranteed = planTransitEvent({
      ...guaranteedBase,
      run: guaranteedBase.run
        ? {
            ...guaranteedBase.run,
            flags: { ...guaranteedBase.run.flags, segments_without_event: 2 },
          }
        : null,
    }, pack, route, 'LOC-03');
    assert.ok(guaranteed.storyId);
    assert.equal(guaranteed.flags.segments_without_event, 0);

    const crisisBase = makeRunState('no_back_to_back_crisis');
    const afterCrisis = planTransitEvent({
      ...crisisBase,
      run: crisisBase.run
        ? {
            ...crisisBase.run,
            flags: {
              ...crisisBase.run.flags,
              segments_without_event: 2,
              last_event_crisis: true,
            },
          }
        : null,
    }, pack, route, 'LOC-03');
    assert.ok(afterCrisis.storyId);
    assert.notEqual(pack.stories[afterCrisis.storyId].tone, 'crisis');
  });

  it('大量确定性种子下四类事件均可出现，基础触发保持高频', () => {
    const route = pack.places['LOC-01'].routes.find((r) => r.id === 'route_chukotka_to_yalu');
    assert.ok(route);
    const tones = new Set<string>();
    let triggered = 0;
    for (let i = 0; i < 200; i += 1) {
      const plan = planTransitEvent(makeRunState(`seed_${i}`), pack, route, 'LOC-03');
      if (plan.storyId) {
        triggered += 1;
        tones.add(pack.stories[plan.storyId].tone);
      }
    }
    assert.equal(tones.size, 4);
    assert.ok(triggered >= 155 && triggered <= 190, `实际触发 ${triggered}/200`);
  });
});
