/**
 * src/game/modules/minigame.ts
 * 小挑战生命周期与结算模块：
 * 1) 启动时根据身份基因、体脂疲劳与已解锁知识直觉注入权威参数修正；
 * 2) 结算时校验活跃挑战、匹配 S/A/B/F 档位、挂载脚旗编码并更新单局与成就状态。
 */

import type {
  Badge,
  Bird,
  ChallengeGrade,
  ContentPack,
  Effect,
  Ending,
  MiniGame,
  MiniGameResult,
  RunState,
  SaveData,
} from '../../types/index.ts';
import { applyEffects, evalCondition, getAgilityModForIdentity } from '../core/rules.ts';
import { evaluateAutoBadges, resolveEnding, type ModuleError } from './run.ts';
import { hasPendingTransit, recordReadCitations } from './story.ts';

const GRADE_RANK: Readonly<Record<ChallengeGrade, number>> = {
  F: 0,
  B: 1,
  A: 2,
  S: 3,
};

function appendUnique(list: readonly string[], item: string): readonly string[] {
  return list.includes(item) ? list : [...list, item];
}

export interface StartMiniGameSuccess {
  readonly ok: true;
  readonly miniGame: MiniGame;
  readonly modifiers: Readonly<Record<string, number | boolean>>;
  readonly insightActive: boolean;
  readonly flagCodePool: readonly string[];
}

function checkMiniGame(
  state: SaveData,
  pack: ContentPack,
  miniGameId: string,
): { readonly ok: true; readonly miniGame: MiniGame; readonly run: RunState } | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  if (run.endingId) {
    return { ok: false, errorCode: 'RUN_ALREADY_ENDED', error: '本局迁徙已结束。' };
  }
  const miniGame = pack.minigames[miniGameId];
  if (!miniGame) {
    return { ok: false, errorCode: 'UNKNOWN_MINIGAME', error: `未找到小挑战：${miniGameId}` };
  }
  if (miniGame.placeId !== run.placeId) {
    return { ok: false, errorCode: 'WRONG_PLACE', error: `当前位于 ${run.placeId}，无法启动 ${miniGame.placeId} 的挑战。` };
  }

  const available = Object.values(pack.stories).some((story) =>
    story.placeId === run.placeId && (story.repeatable || !run.completedStories.includes(story.id)) &&
    (!story.when || evalCondition(story.when, state)) && story.choices.some((choice) =>
      choice.miniGameId === miniGameId && (!choice.visibleWhen || evalCondition(choice.visibleWhen, state)) &&
      (!choice.enabledWhen || evalCondition(choice.enabledWhen, state))));
  if (!available || run.introFrameIndex !== null || hasPendingTransit(run, pack)) {
    return { ok: false, errorCode: 'MINIGAME_LOCKED', error: '现在无法开始这项挑战。' };
  }

  return { ok: true, miniGame, run };
}

export function startMiniGame(
  state: SaveData,
  pack: ContentPack,
  miniGameId: string,
): StartMiniGameSuccess | ModuleError {
  const checked = checkMiniGame(state, pack, miniGameId);
  if (!checked.ok) return checked;
  const { run, miniGame } = checked;
  const insightActive = Boolean(
    miniGame.insightId && state.meta.insights.includes(miniGame.insightId),
  );
  const agilityMod = getAgilityModForIdentity(run.identity, pack.balance);
  const fatiguePenalty = (run.stats.fat ?? 0) < 20;

  const modifiers: Record<string, number | boolean> = {
    agilityMod,
    fatiguePenalty,
    flockPreview: run.stats.flock >= 30 ? 0.3 : 0,
    alertScale: run.identity.age === 'juvenile' ? 1.15 : 1,
    walkerSpeed: run.identity.sex === 'female' ? 1.12 : 1,
    shellInterval: run.identity.sex === 'female' ? 0.8 : 1,
    extraSteps: run.identity.sex === 'female' ? 2 : 0,
    windScale: run.stats.fat < 30 ? 1.25 : 1,
    rangerSpeed: run.stats.trust >= 25 ? 1.25 : 1,
    glareScale: (run.stats.nav >= 70 ? 0.55 : 1) * (run.identity.age === 'juvenile' ? 1.2 : 1),
    scanRadiusMod: run.identity.age === 'juvenile' ? 0.85 : 1.0,
    calmZoneBonus: run.identity.flagColor === 'white' ? 0.25 : 0,
  };

  for (const outcome of miniGame.outcomes) {
    if (outcome.failure) modifiers[outcome.failure] = !outcome.when || evalCondition(outcome.when, state);
  }
  if (miniGame.config.engine === 'RhythmBalance' && miniGame.config.patrol) {
    modifiers.attention = run.stats.trust >= 35 ? miniGame.config.targetScore[2] : 0;
    modifiers.lowPass = Boolean(run.flags.low_pass);
  }
  if (miniGame.config.engine === 'ForageGrid' && insightActive) {
    modifiers.rippleExtendSec = 0.7;
  }
  if (miniGame.config.engine === 'RhythmBalance' && insightActive) {
    modifiers.calmZoneBonus = Number(modifiers.calmZoneBonus) + 0.25;
  }

  return {
    ok: true,
    miniGame,
    modifiers,
    insightActive,
    flagCodePool: pack.manifest.flagCodePool,
  };
}

export interface FinishMiniGameSuccess {
  readonly ok: true;
  readonly state: SaveData;
  readonly miniGameId: string;
  readonly grade: ChallengeGrade;
  readonly feedback: string;
  readonly statDeltas: Readonly<Record<string, number>>;
  readonly unlockedBirds: readonly Bird[];
  readonly unlockedBadges: readonly Badge[];
  readonly chainedStoryId: string | null;
  readonly resolvedEnding: Ending | null;
}

function resolveChosenFlagCode(requested: string | undefined, pool: readonly string[]): string {
  if (requested && /^[A-Z0-9]{2}$/.test(requested)) {
    return requested;
  }
  return pool[0] ?? 'E7';
}

export function finishMiniGame(
  state: SaveData,
  pack: ContentPack,
  activeMiniGameId: string | null,
  result: MiniGameResult,
  now: number,
): FinishMiniGameSuccess | ModuleError {
  if (activeMiniGameId !== result.miniGameId) {
    return {
      ok: false,
      errorCode: 'MINIGAME_NOT_ACTIVE',
      error: `挑战未处于进行状态：期望 ${String(activeMiniGameId)}，收到 ${result.miniGameId}`,
    };
  }
  const checked = checkMiniGame(state, pack, result.miniGameId);
  if (!checked.ok) return checked;
  const { miniGame, run } = checked;
  const outcome = miniGame.outcomes.find(
    (o) => o.grade === result.grade && o.failure === result.failure && (!o.when || evalCondition(o.when, state)),
  );
  if (!outcome) {
    return { ok: false, errorCode: 'NO_MATCHING_OUTCOME', error: `未配置 ${result.grade} 档位的结算结果。` };
  }

  const extraEffects: Effect[] = [];
  if (
    miniGame.config.engine === 'RhythmBalance' &&
    miniGame.config.allowFlagCodePick &&
    run.identity.flagColor !== 'white'
  ) {
    const code = resolveChosenFlagCode(result.chosenFlagCode, pack.manifest.flagCodePool);
    extraEffects.push({ setLegFlag: { color: 'lime_green', code } });
  }

  const applied = applyEffects([...extraEffects, ...outcome.effects], state, pack, now);
  let nextState = applied.state;

  const unlockedBirds: Bird[] = applied.unlockedBirds
    .map((id) => pack.birds[id])
    .filter((b): b is Bird => Boolean(b));
  const unlockedBadges: Badge[] = applied.unlockedBadges
    .map((id) => pack.badges[id])
    .filter((b): b is Badge => Boolean(b));

  // 记录历史最佳评级，并将触发该小挑战的主线 Story 标记为已完成
  if (nextState.run) {
    const prevGrade = nextState.run.completedGames[miniGame.id];
    const bestGrade =
      prevGrade && GRADE_RANK[prevGrade] > GRADE_RANK[result.grade]
        ? prevGrade
        : result.grade;

    let completedStories = nextState.run.completedStories;
    for (const story of Object.values(pack.stories)) {
      if (story.placeId !== miniGame.placeId || story.repeatable) continue;
      if (story.choices.some((c) => c.miniGameId === miniGame.id)) {
        completedStories = appendUnique(completedStories, story.id);
      }
    }

    nextState = {
      ...nextState,
      meta: recordReadCitations(nextState.meta, miniGame.refs),
      run: {
        ...nextState.run,
        completedGames: {
          ...nextState.run.completedGames,
          [miniGame.id]: bestGrade,
        },
        completedStories,
      },
    };
  }

  let resolvedEndingObj: Ending | null = null;
  let chainedStoryId: string | null = null;

  if (applied.endedId) {
    const ended = resolveEnding(nextState, pack, applied.endedId, now);
    if (!ended.ok) return ended;
    nextState = ended.state;
    resolvedEndingObj = ended.ending;
    unlockedBadges.push(...ended.newlyUnlockedBadges);
  } else if (outcome.nextStoryId && pack.stories[outcome.nextStoryId] && nextState.run) {
    const nextStory = pack.stories[outcome.nextStoryId];
    chainedStoryId = nextStory.id;
    nextState = {
      ...nextState,
      meta: recordReadCitations(nextState.meta, nextStory.refs),
      run: {
        ...nextState.run,
        activeStoryId: nextStory.id,
      },
    };
  }

  const autoBadges = evaluateAutoBadges(nextState, pack);
  nextState = autoBadges.state;
  unlockedBadges.push(...autoBadges.newlyUnlockedBadges);

  return {
    ok: true,
    state: nextState,
    miniGameId: miniGame.id,
    grade: result.grade,
    feedback: outcome.feedback,
    statDeltas: applied.statDeltas,
    unlockedBirds,
    unlockedBadges,
    chainedStoryId,
    resolvedEnding: resolvedEndingObj,
  };
}
