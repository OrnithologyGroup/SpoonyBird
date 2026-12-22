import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import type { GameEvent } from '../../src/types/index.ts';
import { createGameAPI, MemoryStorage } from '../../src/game/index.ts';

describe('src/game Station 1 end-to-end flows', () => {
  it('runs adult female golden path: intro hotspots -> SUB-S6 -> GAME-01/02 -> Quiz insight -> LOC-03 ending', async () => {
    let clock = 1_735_689_600_000;
    const events: GameEvent[] = [];
    const api = createGameAPI({ storage: new MemoryStorage(), now: () => (clock += 1000) });
    api.onEvent((e) => events.push(e));
    await api.init();

    assert.equal(api.getView('home').needsIdentitySetup, true);

    const startRes = await api.dispatch({
      type: 'START_RUN',
      packId: 'sbs-eaaf',
      sex: 'female',
      age: 'adult',
    });
    assert.equal(startRes.ok, true);

    // 4-frame intro active at frame 0
    let home = api.getView('home');
    assert.equal(home.place?.id, 'LOC-01');
    assert.equal(home.stats.maxFat, 108);
    assert.equal(home.activeIntro?.frameIndex, 0);

    // Advance to frame 1 (nature) and test idempotent hotspot
    await api.dispatch({ type: 'NEXT_INTRO' });
    const curiosityBefore = api.getView('home').stats.curiosity;
    await api.dispatch({ type: 'INSPECT_HOTSPOT', hotspotId: 'hs_loc1_water' });
    await api.dispatch({ type: 'INSPECT_HOTSPOT', hotspotId: 'hs_loc1_water' }); // duplicate
    assert.equal(api.getView('home').stats.curiosity, curiosityBefore + 5);

    // Frame 2 (culture) hotspot unlocks SUB-S6 micro entry
    await api.dispatch({ type: 'NEXT_INTRO' });
    await api.dispatch({ type: 'INSPECT_HOTSPOT', hotspotId: 'hs_loc1_camp' });

    // Frame 3 (birds) hotspot unlocks red_necked_stint
    await api.dispatch({ type: 'NEXT_INTRO' });
    await api.dispatch({ type: 'INSPECT_HOTSPOT', hotspotId: 'hs_loc1_stint' });
    assert.equal(api.getView('atlas').birds.find((b) => b.bird.id === 'red_necked_stint')?.unlocked, true);

    // Finish intro
    await api.dispatch({ type: 'NEXT_INTRO' });
    assert.equal(api.getView('home').activeIntro, null);

    // Enter SUB-S6 micro scene and meet Abai
    assert.equal(api.getView('home').microEntries[0]?.unlocked, true);
    assert.equal((await api.dispatch({ type: 'ENTER_MICRO', microPlaceId: 'SUB-S6' })).ok, true);
    await api.dispatch({ type: 'NEXT_INTRO', skip: true });
    assert.equal((await api.dispatch({ type: 'OPEN_STORY', storyId: 'sub_s6_abai_meet' })).ok, true);
    assert.equal((await api.dispatch({ type: 'PICK_CHOICE', storyId: 'sub_s6_abai_meet', choiceId: 'promise_abai' })).ok, true);
    // Chained directly to sub_s6_fledge_lesson, and badge_two_flags_start unlocked
    assert.equal(api.getView('home').activeStory?.id, 'sub_s6_fledge_lesson');
    assert.equal(api.getView('cabin').badges.find((b) => b.id === 'badge_two_flags_start')?.unlocked, true);
    // Graduate back to LOC-01
    assert.equal((await api.dispatch({ type: 'PICK_CHOICE', storyId: 'sub_s6_fledge_lesson', choiceId: 'graduate_to_tundra' })).ok, true);
    assert.equal(api.getView('home').place?.id, 'LOC-01');

    // Main 1-1 -> GAME-01 (S)
    assert.equal((await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m1_forage' })).ok, true);
    assert.equal((await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st1_m1_forage', choiceId: 'launch_game01' })).ok, true);
    assert.equal(
      (await api.dispatch({ type: 'FINISH_MINIGAME', result: { miniGameId: 'GAME-01', grade: 'S', score: 40 } })).ok,
      true,
    );
    assert.equal(api.getView('cabin').badges.find((b) => b.id === 'badge_mud_master')?.unlocked, true);

    // Main 1-2 -> GAME-02 (S) with custom flag code K4
    assert.equal((await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m2_banding' })).ok, true);
    assert.equal((await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st1_m2_banding', choiceId: 'launch_game02' })).ok, true);
    assert.equal(
      (await api.dispatch({
        type: 'FINISH_MINIGAME',
        result: { miniGameId: 'GAME-02', grade: 'S', score: 96, chosenFlagCode: 'K4' },
      })).ok,
      true,
    );
    home = api.getView('home');
    assert.equal(home.identity?.flagColor, 'lime_green');
    assert.equal(home.identity?.flagCode, 'K4');
    assert.equal(api.getView('cabin').badges.find((b) => b.id === 'badge_calm_bird')?.unlocked, true);

    // Answer quiz q_s1_02 to unlock insight_tailwind
    assert.equal((await api.dispatch({ type: 'ANSWER_QUIZ', quizId: 'q_s1_02', answer: 'B' })).ok, true);
    assert.ok(api.getView('home').unlockedInsights.includes('insight_tailwind'));

    // Main 1-3 -> golden [鸟类学直觉] choice
    assert.equal((await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m3_wind_depart' })).ok, true);
    const m3Choices = api.getView('home').activeStory?.choices ?? [];
    assert.ok(m3Choices.some((c) => c.id === 'opt_insight_tailwind' && c.style === 'insight'));
    assert.equal((await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st1_m3_wind_depart', choiceId: 'opt_insight_tailwind' })).ok, true);
    assert.equal(api.getView('cabin').badges.find((b) => b.id === 'badge_insight_scholar')?.unlocked, true);

    // Depart to LOC-03 Yalu Jiang without drift
    assert.equal(api.getView('home').canDepart, true);
    const travelRes = await api.dispatch({ type: 'TRAVEL', routeId: 'route_chukotka_to_yalu' });
    assert.equal(travelRes.ok, true);
    assert.equal(api.getView('home').place?.id, 'LOC-03');
    assert.equal(api.getView('map').distanceKm, 3200);
    const yaluTransit = api.getView('home').activeStory;
    if (yaluTransit?.id.startsWith('tr_')) {
      await api.dispatch({
        type: 'PICK_CHOICE',
        storyId: yaluTransit.id,
        choiceId: yaluTransit.choices[0].id,
      });
    }
    assert.equal(api.getView('home').activeStory?.id, 'st2_preview_arrival');

    // Finish demo ending END-DEMO-01
    assert.equal((await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st2_preview_arrival', choiceId: 'finish_demo_yalu' })).ok, true);
    assert.equal(api.getView('home').resolvedEnding?.id, 'END-DEMO-01');
    assert.equal(api.getView('cabin').endingsUnlocked, 1);
    assert.ok(events.some((e) => e.type === 'RUN_ENDED' && e.ending.id === 'END-DEMO-01'));
  });

  it('enforces Headstarting white-flag rules and unlocks unique white-flag banding recheck', async () => {
    const api = createGameAPI({ storage: new MemoryStorage(), now: () => 1_735_689_600_000 });
    await api.init();

    // Adult cannot choose headstarted
    const bad = await api.dispatch({
      type: 'START_RUN',
      packId: 'sbs-eaaf',
      sex: 'male',
      age: 'adult',
      headstarted: true,
    });
    assert.equal(bad.ok, false);
    assert.equal(bad.errorCode, 'HEADSTART_REQUIRES_JUVENILE');

    // Juvenile white-flag starts in SUB-S6
    const ok = await api.dispatch({
      type: 'START_RUN',
      packId: 'sbs-eaaf',
      sex: 'male',
      age: 'juvenile',
      headstarted: true,
      flagCode: 'W8',
    });
    assert.equal(ok.ok, true);
    const h = api.getView('home');
    assert.equal(h.place?.id, 'SUB-S6');
    assert.equal(h.identity?.flagColor, 'white');
    assert.equal(h.identity?.flagCode, 'W8');
    assert.equal(h.plumage, 'juvenile');

    // Graduate to LOC-01
    await api.dispatch({ type: 'NEXT_INTRO', skip: true });
    await api.dispatch({ type: 'OPEN_STORY', storyId: 'sub_s6_fledge_lesson' });
    await api.dispatch({ type: 'PICK_CHOICE', storyId: 'sub_s6_fledge_lesson', choiceId: 'graduate_to_tundra' });
    assert.equal(api.getView('home').place?.id, 'LOC-01');
    await api.dispatch({ type: 'NEXT_INTRO', skip: true });

    // In st1_m2_banding, white-flag juvenile sees white_flag_recheck instead of launch_game02
    await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m2_banding' });
    const choices = api.getView('home').activeStory?.choices ?? [];
    assert.equal(choices.length, 1);
    assert.equal(choices[0].id, 'white_flag_recheck');
    await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st1_m2_banding', choiceId: 'white_flag_recheck' });

    // Complete m1 + m3 -> badge_white_flag_grad auto-unlocks
    await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m1_forage' });
    await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st1_m1_forage', choiceId: 'quick_peck' });
    await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m3_wind_depart' });
    await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st1_m3_wind_depart', choiceId: 'opt_join_flock' });
    assert.equal(api.getView('cabin').badges.find((b) => b.id === 'badge_white_flag_grad')?.unlocked, true);
  });

  it('triggers fog drift to Sakhalin (LOC-13), End 26 mortality ending, silver feather & MetaState persistence across RESET_RUN', async () => {
    const api = createGameAPI({ storage: new MemoryStorage(), now: () => 1_735_689_600_000 });
    await api.init();

    await api.dispatch({ type: 'START_RUN', packId: 'sbs-eaaf', sex: 'male', age: 'juvenile' });
    await api.dispatch({ type: 'NEXT_INTRO', skip: true });

    // Complete m1 quick peck, m2 GAME-02 B, m3 fog rush
    await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m1_forage' });
    await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st1_m1_forage', choiceId: 'quick_peck' });
    await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m2_banding' });
    await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st1_m2_banding', choiceId: 'launch_game02' });
    await api.dispatch({ type: 'FINISH_MINIGAME', result: { miniGameId: 'GAME-02', grade: 'B', score: 55 } });
    await api.dispatch({ type: 'OPEN_STORY', storyId: 'st1_m3_wind_depart' });
    await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st1_m3_wind_depart', choiceId: 'opt_solo_fog_rush' });

    // Even picking main route drifts to LOC-13 because rush_solo_fog is true!
    const mapViewBefore = api.getView('map');
    const mainRouteOpt = mapViewBefore.outboundOptions.find((o) => o.routeId === 'route_chukotka_to_yalu');
    assert.ok(mainRouteOpt?.driftWarning, 'Should warn player about fog drift');

    await api.dispatch({ type: 'TRAVEL', routeId: 'route_chukotka_to_yalu' });
    assert.equal(api.getView('home').place?.id, 'LOC-13');
    const sakhalinTransit = api.getView('home').activeStory;
    if (sakhalinTransit?.id.startsWith('tr_')) {
      await api.dispatch({
        type: 'PICK_CHOICE',
        storyId: sakhalinTransit.id,
        choiceId: sakhalinTransit.choices[0].id,
      });
    }
    assert.equal(api.getView('home').activeStory?.id, 'st_s9_preview_arrival');

    // Trigger End 26 mortality ending
    await api.dispatch({ type: 'PICK_CHOICE', storyId: 'st_s9_preview_arrival', choiceId: 's9_lost_in_fog' });
    assert.equal(api.getView('home').resolvedEnding?.id, 'End 26');
    assert.equal(api.getView('cabin').badges.find((b) => b.id === 'badge_tide_remembers')?.unlocked, true);
    assert.equal(api.getView('map').nodes.find((n) => n.id === 'LOC-13')?.hasSilverFeather, true);

    // RESET_RUN clears RunState but keeps MetaState intact
    await api.dispatch({ type: 'RESET_RUN' });
    assert.equal(api.getView('home').needsIdentitySetup, true);
    assert.equal(api.getView('cabin').endings.find((e) => e.id === 'End 26')?.unlocked, true);
    assert.equal(api.getView('cabin').badges.find((b) => b.id === 'badge_tide_remembers')?.unlocked, true);
  });

  it('enforces daily quiz reward quota and tide/forage/fat conversion constraints', async () => {
    let clock = 1_735_689_600_000;
    const api = createGameAPI({ storage: new MemoryStorage(), now: () => clock });
    await api.init();
    await api.dispatch({ type: 'START_RUN', packId: 'sbs-eaaf', sex: 'male', age: 'adult' });
    await api.dispatch({ type: 'NEXT_INTRO', skip: true });

    const foodStart = api.getView('home').stats.food;
    // 3 rewarded quizzes (+6 each = +18), 4th gives 0 food
    await api.dispatch({ type: 'ANSWER_QUIZ', quizId: 'q_s1_01', answer: 'A' });
    await api.dispatch({ type: 'ANSWER_QUIZ', quizId: 'q_s1_02', answer: 'B' });
    await api.dispatch({ type: 'ANSWER_QUIZ', quizId: 'q_s1_03', answer: 'B' });
    await api.dispatch({ type: 'ANSWER_QUIZ', quizId: 'q_s1_04', answer: 'A' });
    assert.equal(api.getView('home').stats.food, foodStart + 18);
    assert.equal(api.getView('quiz').rewardedToday, 3);

    // Next day resets daily quota
    clock += 24 * 60 * 60 * 1000;
    await api.dispatch({ type: 'ANSWER_QUIZ', quizId: 'q_s1_05', answer: true });
    assert.equal(api.getView('home').stats.food, foodStart + 24);
    assert.equal(api.getView('quiz').rewardedToday, 1);

    // High tide blocks forage tap
    await api.dispatch({ type: 'TOGGLE_TIDE' });
    const highTap = await api.dispatch({ type: 'FORAGE_TAP' });
    assert.equal(highTap.ok, false);
    assert.equal(highTap.errorCode, 'HIGH_TIDE_NO_FORAGE');

    // Low tide allows forage & food-to-fat conversion
    await api.dispatch({ type: 'TOGGLE_TIDE' });
    assert.equal((await api.dispatch({ type: 'FORAGE_TAP' })).ok, true);
    const fatBefore = api.getView('home').stats.fat;
    assert.equal((await api.dispatch({ type: 'CONVERT_FOOD_TO_FAT', foodAmount: 10 })).ok, true);
    assert.equal(api.getView('home').stats.fat, fatBefore + 15);
  });
});
