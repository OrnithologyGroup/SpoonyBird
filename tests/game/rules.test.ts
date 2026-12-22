import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  applyEffects,
  clampStat,
  createInitialSave,
  evalCondition,
  getMaxFatForIdentity,
  loadPack,
} from '../../src/game/index.ts';
import { startRun } from '../../src/game/modules/run.ts';

describe('src/game core: loader & rules', () => {
  const pack = loadPack('sbs-eaaf');
  const NOW = 1_735_689_600_000; // 2025-01-01T00:00:00.000Z

  it('interpolates all {{fact.*}} tokens across loaded content pack', () => {
    const serialized = JSON.stringify({
      places: pack.places,
      stories: pack.stories,
      minigames: pack.minigames,
      quizzes: pack.quizzes,
      birds: pack.birds,
      endings: pack.endings,
      badges: pack.badges,
    });
    assert.equal(serialized.includes('{{fact.'), false, 'No raw {{fact.*}} placeholder should remain');
    assert.ok(pack.places['LOC-01'].intro[0].text.includes('8,000'), 'Should interpolate one-way km fact');
    assert.ok(pack.places['LOC-01'].intro[3].text.includes('443'), 'Should interpolate mature population fact');
  });

  it('enforces biological sex-dimorphic maxFatCap when clamping fat', () => {
    const fAdult = { sex: 'female' as const, age: 'adult' as const };
    const mAdult = { sex: 'male' as const, age: 'adult' as const };
    const fJuv = { sex: 'female' as const, age: 'juvenile' as const };

    assert.equal(getMaxFatForIdentity(fAdult, pack.balance), 108);
    assert.equal(getMaxFatForIdentity(mAdult, pack.balance), 100);
    assert.equal(getMaxFatForIdentity(fJuv, pack.balance), 104);

    assert.equal(clampStat('fat', 150, fAdult, pack.balance), 108);
    assert.equal(clampStat('fat', 150, mAdult, pack.balance), 100);
    assert.equal(clampStat('fat', -20, mAdult, pack.balance), 0);
  });

  it('evaluates full Condition tree accurately and keeps state immutable during applyEffects', () => {
    const base = createInitialSave(NOW);
    const started = startRun(
      base,
      pack,
      { packId: 'sbs-eaaf', sex: 'female', age: 'adult' },
      NOW,
    );
    assert.equal(started.ok, true);
    if (!started.ok) return;

    const beforeSnapshot = JSON.stringify(started.state);

    const applied = applyEffects(
      [
        { addStat: 'fat', by: 60 },
        { setFlag: 'quest_abai', to: 1 },
        { setLegFlag: { color: 'lime_green', code: 'E7' } },
        { unlock: 'bird', id: 'dunlin' },
        { unlock: 'bird', id: 'dunlin' }, // duplicate ignored
        { unlock: 'insight', id: 'insight_tailwind' },
        { log: '测试记忆条目' },
      ],
      started.state,
      pack,
      NOW + 1000,
    );

    // Original state strictly unchanged
    assert.equal(JSON.stringify(started.state), beforeSnapshot);

    // Clamped at female adult cap 108 (65 + 60 = 125 -> 108, delta = +43)
    assert.equal(applied.state.run?.stats.fat, 108);
    assert.equal(applied.statDeltas.fat, 43);
    assert.deepEqual(applied.unlockedBirds, ['dunlin']);
    assert.deepEqual(applied.unlockedInsights, ['insight_tailwind']);

    // Condition tree checks
    assert.equal(evalCondition({ stat: 'fat', op: '==', value: 108 }, applied.state), true);
    assert.equal(evalCondition({ flag: 'quest_abai', op: '>=', value: 1 }, applied.state), true);
    assert.equal(evalCondition({ flag: 'quest_abai' }, applied.state), true);
    assert.equal(evalCondition({ identity: 'sex', is: 'female' }, applied.state), true);
    assert.equal(evalCondition({ identity: 'flagColor', is: 'lime_green' }, applied.state), true);
    assert.equal(evalCondition({ place: 'LOC-01' }, applied.state), true);
    assert.equal(evalCondition({ season: 'autumn' }, applied.state), true);
    assert.equal(evalCondition({ insight: 'insight_tailwind' }, applied.state), true);
    assert.equal(evalCondition({ meta: 'bird', has: 'dunlin' }, applied.state), true);
    assert.equal(
      evalCondition(
        {
          all: [
            { any: [{ stat: 'fat', op: '>', value: 105 }, { stat: 'health', op: '<', value: 10 }] },
            { not: { identity: 'age', is: 'juvenile' } },
          ],
        },
        applied.state,
      ),
      true,
    );
  });
});
