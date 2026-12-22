import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import type { GameEvent } from '../../src/types/index.ts';
import { createGameAPI, MemoryStorage } from '../../src/game/index.ts';

describe('src/game minigame modifiers & validation', () => {
  it('injects identity & insight modifiers and rejects unstarted challenge submission', async () => {
    const events: GameEvent[] = [];
    const api = createGameAPI({ storage: new MemoryStorage(), now: () => 1_735_689_600_000 });
    api.onEvent((e) => events.push(e));
    await api.init();

    await api.dispatch({ type: 'START_RUN', packId: 'sbs-eaaf', sex: 'male', age: 'juvenile' });
    await api.dispatch({ type: 'NEXT_INTRO', skip: true });

    // Forged finish before start must fail
    const forged = await api.dispatch({
      type: 'FINISH_MINIGAME',
      result: { miniGameId: 'GAME-01', grade: 'S', score: 99 },
    });
    assert.equal(forged.ok, false);
    assert.equal(forged.errorCode, 'MINIGAME_NOT_ACTIVE');

    // Unlock tactile bill insight via quiz
    await api.dispatch({ type: 'ANSWER_QUIZ', quizId: 'q_s1_01', answer: 'A' });

    // Start GAME-01 directly and check OPEN_MINIGAME modifiers
    const started = await api.dispatch({ type: 'START_MINIGAME', miniGameId: 'GAME-01' });
    assert.equal(started.ok, true);

    const openEv = [...events].reverse().find((e) => e.type === 'OPEN_MINIGAME');
    assert.ok(openEv && openEv.type === 'OPEN_MINIGAME');
    assert.equal(openEv.insightActive, true);
    assert.equal(openEv.modifiers.scanRadiusMod, 0.85);
    assert.equal(openEv.modifiers.rippleExtendSec, 0.7);
    assert.equal(openEv.miniGame.visual.mode, 'pixel');

    // Finish with S grade -> settles and marks st1_m1_forage completed
    const done = await api.dispatch({
      type: 'FINISH_MINIGAME',
      result: { miniGameId: 'GAME-01', grade: 'S', score: 38 },
    });
    assert.equal(done.ok, true);
    assert.equal(api.getView('home').tasks.find((t) => t.storyId === 'st1_m1_forage')?.completed, true);
  });
});
