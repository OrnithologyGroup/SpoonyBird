/**
 * src/game/modules/story.ts
 * 故事卡片（Storylet）开启、条件校验、选项结算与链式剧情流转。
 */

import type {
  Badge,
  Bird,
  ContentPack,
  Ending,
  MetaState,
  Ref,
  RunState,
  SaveData,
} from '../../types/index.ts';
import { applyEffects, evalCondition } from '../core/rules.ts';
import { evaluateAutoBadges, resolveEnding, type ModuleError } from './run.ts';

function appendUnique(list: readonly string[], item: string): readonly string[] {
  return list.includes(item) ? list : [...list, item];
}

export function recordReadCitations(meta: MetaState, refs: readonly Ref[]): MetaState {
  let readCitations = meta.readCitations;
  for (const ref of refs) {
    readCitations = appendUnique(readCitations, ref.citationId);
  }
  return readCitations === meta.readCitations ? meta : { ...meta, readCitations };
}

export interface OpenStoryResult {
  readonly ok: true;
  readonly state: SaveData;
  readonly storyId: string;
}

export function hasPendingTransit(run: RunState, pack: ContentPack): boolean {
  return Boolean(run.flags.paused_transit_story || (run.activeStoryId && pack.stories[run.activeStoryId]?.role === 'transit'));
}

export function openStory(
  state: SaveData,
  pack: ContentPack,
  storyId: string,
  now: number,
): OpenStoryResult | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '请先选择身份开启迁徙。' };
  }
  if (run.endingId) {
    return { ok: false, errorCode: 'RUN_ALREADY_ENDED', error: '本局迁徙已归档，请开启新的迁徙。' };
  }
  const story = pack.stories[storyId];
  if (!story) {
    return { ok: false, errorCode: 'UNKNOWN_STORY', error: `未找到剧情节点：${storyId}` };
  }
  if (story.placeId !== run.placeId) {
    return { ok: false, errorCode: 'WRONG_PLACE', error: `当前位于 ${run.placeId}，无法打开 ${story.placeId} 的剧情。` };
  }
  if (story.role !== 'transit' && (hasPendingTransit(run, pack) || run.introFrameIndex !== null)) {
    return { ok: false, errorCode: 'STORY_LOCKED', error: '先看完途中的故事。' };
  }
  // 途中事件只能从航线抽取或从暂退处恢复，不能反复手动开启领奖。
  if (story.role === 'transit' && run.flags.paused_transit_story !== storyId) {
    return { ok: false, errorCode: 'STORY_LOCKED', error: '这段途中事件尚未触发或已结束。' };
  }
  if (!story.repeatable && run.completedStories.includes(storyId)) {
    return { ok: false, errorCode: 'STORY_COMPLETED', error: '该剧情节点本局已完成。' };
  }
  if (story.when && !evalCondition(story.when, state)) {
    return { ok: false, errorCode: 'STORY_LOCKED', error: '尚未满足该剧情的触发条件。' };
  }

  const nextMeta = recordReadCitations(state.meta, story.refs);

  return {
    ok: true,
    storyId,
    state: {
      ...state,
      savedAt: now,
      meta: nextMeta,
      run: {
        ...run,
        updatedAt: now,
        activeStoryId: storyId,
        flags: story.role === 'transit' ? { ...run.flags, paused_transit_story: false } : run.flags,
        introFrameIndex: null,
      },
    },
  };
}

export function closeStory(state: SaveData, pack: ContentPack, now: number): SaveData {
  if (!state.run || state.run.activeStoryId === null) return state;
  const story = pack.stories[state.run.activeStoryId];
  return {
    ...state,
    savedAt: now,
    run: {
      ...state.run,
      updatedAt: now,
      flags: story?.role === 'transit'
        ? { ...state.run.flags, paused_transit_story: story.id }
        : state.run.flags,
      activeStoryId: null,
    },
  };
}

export interface PickChoiceResult {
  readonly ok: true;
  readonly state: SaveData;
  readonly outcomeText: string;
  readonly statDeltas: Readonly<Record<string, number>>;
  readonly unlockedBirds: readonly Bird[];
  readonly unlockedBadges: readonly Badge[];
  readonly unlockedInsights: readonly string[];
  readonly launchMiniGameId: string | null;
  readonly chainedStoryId: string | null;
  readonly openedIntroPlaceId: string | null;
  readonly resolvedEnding: Ending | null;
}

export function pickChoice(
  state: SaveData,
  pack: ContentPack,
  storyId: string,
  choiceId: string,
  now: number,
): PickChoiceResult | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  if (run.endingId) {
    return { ok: false, errorCode: 'RUN_ALREADY_ENDED', error: '本局迁徙已结束。' };
  }
  if (run.activeStoryId !== storyId) {
    return { ok: false, errorCode: 'STORY_NOT_ACTIVE', error: '当前未打开对应剧情。' };
  }

  const story = pack.stories[storyId];
  if (!story) {
    return { ok: false, errorCode: 'UNKNOWN_STORY', error: `未找到剧情：${storyId}` };
  }
  const choice = story.choices.find((c) => c.id === choiceId);
  if (!choice) {
    return { ok: false, errorCode: 'UNKNOWN_CHOICE', error: `未找到选项：${choiceId}` };
  }
  if (choice.visibleWhen && !evalCondition(choice.visibleWhen, state)) {
    return { ok: false, errorCode: 'CHOICE_HIDDEN', error: '该选项当前不可见。' };
  }
  if (choice.enabledWhen && !evalCondition(choice.enabledWhen, state)) {
    return { ok: false, errorCode: 'CHOICE_DISABLED', error: choice.lockHint ?? '该选项条件未满足。' };
  }

  const applied = applyEffects(choice.effects, state, pack, now);
  let nextState = applied.state;
  const unlockedBadges: Badge[] = applied.unlockedBadges
    .map((id) => pack.badges[id])
    .filter((b): b is Badge => Boolean(b));
  const unlockedBirds: Bird[] = applied.unlockedBirds
    .map((id) => pack.birds[id])
    .filter((b): b is Bird => Boolean(b));

  let launchMiniGameId: string | null = null;
  let chainedStoryId: string | null = null;
  let openedIntroPlaceId: string | null = null;
  let resolvedEndingObj: Ending | null = null;

  if (choice.miniGameId) {
    // 派发小挑战：先关闭弹窗，暂不标记剧情完成，待小挑战结算后由 minigame 模块标记
    launchMiniGameId = choice.miniGameId;
    if (nextState.run) {
      nextState = {
        ...nextState,
        run: {
          ...nextState.run,
          activeStoryId: null,
        },
      };
    }
  } else {
    // 常规分支选项：标记已完成（非重复节点）
    if (nextState.run && !story.repeatable) {
      nextState = {
        ...nextState,
        run: {
          ...nextState.run,
          completedStories: appendUnique(nextState.run.completedStories, storyId),
        },
      };
    }

    if (applied.endedId) {
      const ended = resolveEnding(nextState, pack, applied.endedId, now);
      if (!ended.ok) return ended;
      nextState = ended.state;
      resolvedEndingObj = ended.ending;
      unlockedBadges.push(...ended.newlyUnlockedBadges);
    } else if (choice.nextStoryId && pack.stories[choice.nextStoryId] && nextState.run) {
      const nextStory = pack.stories[choice.nextStoryId];
      chainedStoryId = nextStory.id;
      nextState = {
        ...nextState,
        meta: recordReadCitations(nextState.meta, nextStory.refs),
        run: {
          ...nextState.run,
          activeStoryId: nextStory.id,
          introFrameIndex: null,
        },
      };
    } else if (nextState.run) {
      let nextIntroIdx: number | null = null;
      if (applied.movedTo || story.role === 'transit') {
        const destPlace = pack.places[nextState.run.placeId];
        if (destPlace && destPlace.intro.length > 0 && !nextState.run.seenIntros.includes(destPlace.id)) {
          nextIntroIdx = 0;
          openedIntroPlaceId = destPlace.id;
        }
      }
      nextState = {
        ...nextState,
        run: {
          ...nextState.run,
          activeStoryId: null,
          introFrameIndex: nextIntroIdx,
        },
      };
    }
  }

  const autoBadges = evaluateAutoBadges(nextState, pack);
  nextState = autoBadges.state;
  unlockedBadges.push(...autoBadges.newlyUnlockedBadges);

  return {
    ok: true,
    state: nextState,
    outcomeText: choice.outcome,
    statDeltas: applied.statDeltas,
    unlockedBirds,
    unlockedBadges,
    unlockedInsights: applied.unlockedInsights,
    launchMiniGameId,
    chainedStoryId,
    openedIntroPlaceId,
    resolvedEnding: resolvedEndingObj,
  };
}
