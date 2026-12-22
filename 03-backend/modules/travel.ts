/**
 * 03-backend/modules/travel.ts
 * 地点导航引擎：到站短片（四镜/三镜 + 幂等热点探索）、微场景进出、
 * 站间迁徙（含顺风门控与浓雾/幼鸟偏航判定）、日常滩涂啄食/转脂与潮汐切换。
 */

import type {
  Badge,
  Bird,
  ContentPack,
  IntroHotspot,
  Route,
  SaveData,
  Story,
} from '../../01-types/index.ts';
import { applyEffects, clampStat, evalCondition, getMaxFatForIdentity } from '../core/rules.ts';
import { evaluateAutoBadges, type ModuleError } from './run.ts';
import { recordReadCitations } from './story.ts';

function appendUnique(list: readonly string[], item: string): readonly string[] {
  return list.includes(item) ? list : [...list, item];
}

export function openIntro(
  state: SaveData,
  pack: ContentPack,
  placeId: string | undefined,
  now: number,
): { readonly ok: true; readonly state: SaveData; readonly placeId: string } | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  const targetId = placeId ?? run.placeId;
  if (targetId !== run.placeId) {
    return { ok: false, errorCode: 'WRONG_PLACE', error: '只能回看当前所在地的风物短片。' };
  }
  const place = pack.places[targetId];
  if (!place || place.intro.length === 0) {
    return { ok: false, errorCode: 'NO_INTRO', error: '该地点暂无到站交互短片。' };
  }

  return {
    ok: true,
    placeId: targetId,
    state: {
      ...state,
      savedAt: now,
      meta: recordReadCitations(state.meta, place.refs),
      run: {
        ...run,
        updatedAt: now,
        introFrameIndex: 0,
        activeStoryId: null,
      },
    },
  };
}

export interface InspectHotspotResult {
  readonly ok: true;
  readonly state: SaveData;
  readonly hotspot: IntroHotspot;
  readonly firstInspect: boolean;
  readonly unlockedBirds: readonly Bird[];
  readonly unlockedBadges: readonly Badge[];
}

export function inspectHotspot(
  state: SaveData,
  pack: ContentPack,
  hotspotId: string,
  now: number,
): InspectHotspotResult | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  if (run.introFrameIndex === null) {
    return { ok: false, errorCode: 'INTRO_NOT_OPEN', error: '当前未处于到站短片播放状态。' };
  }
  const place = pack.places[run.placeId];
  const frame = place?.intro[run.introFrameIndex];
  const hotspot = frame?.hotspots.find((h) => h.id === hotspotId);
  if (!hotspot) {
    return { ok: false, errorCode: 'UNKNOWN_HOTSPOT', error: `当前镜头中未找到热点：${hotspotId}` };
  }

  // 幂等保护：重复点击同一热点不重复叠加属性奖励
  if (run.inspectedHotspots.includes(hotspotId)) {
    return {
      ok: true,
      state,
      hotspot,
      firstInspect: false,
      unlockedBirds: [],
      unlockedBadges: [],
    };
  }

  let nextState: SaveData = {
    ...state,
    savedAt: now,
    run: {
      ...run,
      updatedAt: now,
      inspectedHotspots: [...run.inspectedHotspots, hotspotId],
    },
  };

  const unlockedBirds: Bird[] = [];
  const unlockedBadges: Badge[] = [];

  if (hotspot.effects && hotspot.effects.length > 0) {
    const applied = applyEffects(hotspot.effects, nextState, pack, now);
    nextState = applied.state;
    unlockedBirds.push(
      ...applied.unlockedBirds
        .map((id) => pack.birds[id])
        .filter((b): b is Bird => Boolean(b)),
    );
    unlockedBadges.push(
      ...applied.unlockedBadges
        .map((id) => pack.badges[id])
        .filter((b): b is Badge => Boolean(b)),
    );
  }

  const autoBadges = evaluateAutoBadges(nextState, pack);
  nextState = autoBadges.state;
  unlockedBadges.push(...autoBadges.newlyUnlockedBadges);

  return {
    ok: true,
    state: nextState,
    hotspot,
    firstInspect: true,
    unlockedBirds,
    unlockedBadges,
  };
}

export function nextIntro(
  state: SaveData,
  pack: ContentPack,
  skip: boolean | undefined,
  now: number,
): { readonly ok: true; readonly state: SaveData; readonly finished: boolean } | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  if (run.introFrameIndex === null) {
    return { ok: false, errorCode: 'INTRO_NOT_OPEN', error: '当前未播放到站短片。' };
  }
  const place = pack.places[run.placeId];
  if (!place) {
    return { ok: false, errorCode: 'UNKNOWN_PLACE', error: '当前地点不存在。' };
  }

  const nextIdx = run.introFrameIndex + 1;
  const finished = Boolean(skip) || nextIdx >= place.intro.length;

  return {
    ok: true,
    finished,
    state: {
      ...state,
      savedAt: now,
      meta: recordReadCitations(state.meta, place.refs),
      run: {
        ...run,
        updatedAt: now,
        introFrameIndex: finished ? null : nextIdx,
        seenIntros: finished ? appendUnique(run.seenIntros, place.id) : run.seenIntros,
      },
    },
  };
}

export function isMicroUnlocked(state: SaveData, microPlaceId: string): boolean {
  const run = state.run;
  if (!run) return false;
  if (run.visitedPlaces.includes(microPlaceId)) return true;
  if (microPlaceId === 'SUB-S6') {
    return (
      run.identity.flagColor === 'white' ||
      Boolean(run.flags.unlocked_sub_s6) ||
      Boolean(run.flags.noticed_camp_in_intro)
    );
  }
  return Boolean(run.flags[`unlocked_${microPlaceId.toLowerCase()}`]);
}

export function enterMicro(
  state: SaveData,
  pack: ContentPack,
  microPlaceId: string,
  now: number,
): { readonly ok: true; readonly state: SaveData; readonly openedIntroPlaceId: string | null } | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  if (run.endingId) {
    return { ok: false, errorCode: 'RUN_ALREADY_ENDED', error: '本局迁徙已结束。' };
  }
  const micro = pack.places[microPlaceId];
  if (!micro || micro.kind !== 'micro') {
    return { ok: false, errorCode: 'NOT_A_MICRO', error: `无效的微场景：${microPlaceId}` };
  }
  if (micro.parentId !== run.placeId) {
    return { ok: false, errorCode: 'WRONG_PARENT_PLACE', error: '只能从所属主站进入该微场景。' };
  }
  if (!isMicroUnlocked(state, microPlaceId)) {
    return { ok: false, errorCode: 'MICRO_LOCKED', error: '尚未发现该微场景入口（可在短片或支线剧情中探索发现）。' };
  }

  const openIntroNow = micro.intro.length > 0 && !run.seenIntros.includes(microPlaceId);

  return {
    ok: true,
    openedIntroPlaceId: openIntroNow ? microPlaceId : null,
    state: {
      ...state,
      savedAt: now,
      meta: {
        ...recordReadCitations(state.meta, micro.refs),
        places: appendUnique(state.meta.places, microPlaceId),
      },
      run: {
        ...run,
        updatedAt: now,
        placeId: microPlaceId,
        activeStoryId: null,
        introFrameIndex: openIntroNow ? 0 : null,
        visitedPlaces: appendUnique(run.visitedPlaces, microPlaceId),
      },
    },
  };
}

export function leaveMicro(
  state: SaveData,
  pack: ContentPack,
  now: number,
): { readonly ok: true; readonly state: SaveData; readonly openedIntroPlaceId: string | null } | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  const current = pack.places[run.placeId];
  if (!current || current.kind !== 'micro' || !current.parentId) {
    return { ok: false, errorCode: 'NOT_IN_MICRO', error: '当前不在站内微场景中。' };
  }
  const parent = pack.places[current.parentId];
  if (!parent) {
    return { ok: false, errorCode: 'MISSING_PARENT', error: `找不到父级主站：${current.parentId}` };
  }

  const openParentIntro = parent.intro.length > 0 && !run.seenIntros.includes(parent.id);

  return {
    ok: true,
    openedIntroPlaceId: openParentIntro ? parent.id : null,
    state: {
      ...state,
      savedAt: now,
      meta: {
        ...state.meta,
        places: appendUnique(state.meta.places, parent.id),
      },
      run: {
        ...run,
        updatedAt: now,
        placeId: parent.id,
        activeStoryId: null,
        introFrameIndex: openParentIntro ? 0 : null,
        visitedPlaces: appendUnique(run.visitedPlaces, parent.id),
      },
    },
  };
}

const TRANSIT_TONE_WEIGHT: Readonly<Record<Story['tone'], number>> = {
  nature: 30,
  crisis: 25,
  warm: 25,
  mystery: 20,
};

function stableRoll(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 10000;
}

export interface TransitEventPlan {
  readonly storyId: string | null;
  readonly flags: Readonly<Record<string, boolean | number | string>>;
}

/** 旅程事件由后端确定性抽取：85% 基础触发率，连续两段空白后第三段保底，危机不连续。 */
export function planTransitEvent(
  state: SaveData,
  pack: ContentPack,
  route: Route,
  destId: string,
): TransitEventPlan {
  const run = state.run;
  if (!run) return { storyId: null, flags: {} };
  const segmentCount = typeof run.flags.travel_segments === 'number' ? run.flags.travel_segments : 0;
  const emptySegments = typeof run.flags.segments_without_event === 'number'
    ? run.flags.segments_without_event
    : 0;
  const eligible = Object.values(pack.stories).filter((story) =>
    story.role === 'transit' &&
    story.placeId === destId &&
    (story.repeatable || !run.completedStories.includes(story.id)) &&
    (!story.when || evalCondition(story.when, state)),
  );
  const pinned = route.transitStoryId
    ? eligible.find((story) => story.id === route.transitStoryId)
    : undefined;
  const roll = stableRoll(`${run.runId}|${route.id}|${segmentCount}`);
  const shouldTrigger = Boolean(pinned) || (eligible.length > 0 && (emptySegments >= 2 || roll < 8500));
  const crisisAllowed = run.flags.last_event_crisis !== true;
  const pool = eligible.filter((story) => crisisAllowed || story.tone !== 'crisis');

  let selected: Story | undefined = pinned;
  if (!selected && shouldTrigger && pool.length > 0) {
    const categoryRoll = stableRoll(`${run.runId}|${route.id}|${segmentCount}|category`);
    const availableTones = (Object.keys(TRANSIT_TONE_WEIGHT) as Story['tone'][])
      .filter((tone) => pool.some((story) => story.tone === tone));
    const totalWeight = availableTones.reduce((sum, tone) => sum + TRANSIT_TONE_WEIGHT[tone], 0);
    let cursor = (categoryRoll / 10000) * totalWeight;
    let tone = availableTones[0];
    for (const candidateTone of availableTones) {
      cursor -= TRANSIT_TONE_WEIGHT[candidateTone];
      if (cursor < 0) {
        tone = candidateTone;
        break;
      }
    }
    const stories = pool.filter((story) => story.tone === tone);
    selected = stories[stableRoll(`${run.runId}|${route.id}|${segmentCount}|story`) % stories.length];
  }

  const triggered = Boolean(selected);
  return {
    storyId: selected?.id ?? null,
    flags: {
      travel_segments: segmentCount + 1,
      segments_without_event: triggered ? 0 : emptySegments + 1,
      last_event_crisis: triggered ? selected?.tone === 'crisis' : false,
    },
  };
}

export interface TravelResult {
  readonly ok: true;
  readonly state: SaveData;
  readonly fromName: string;
  readonly toName: string;
  readonly km: number;
  readonly drifted: boolean;
  readonly driftReason?: string;
  readonly openedIntroPlaceId: string | null;
  readonly openedStoryId: string | null;
  readonly unlockedBadges: readonly Badge[];
}

export function travelRoute(
  state: SaveData,
  pack: ContentPack,
  routeId: string,
  now: number,
): TravelResult | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  if (run.endingId) {
    return { ok: false, errorCode: 'RUN_ALREADY_ENDED', error: '本局迁徙已结束。' };
  }
  const currentPlace = pack.places[run.placeId];
  if (!currentPlace) {
    return { ok: false, errorCode: 'UNKNOWN_PLACE', error: '当前地点不存在。' };
  }

  const route = currentPlace.routes.find((r) => r.id === routeId);
  if (!route) {
    return { ok: false, errorCode: 'UNKNOWN_ROUTE', error: `当前地点没有航线：${routeId}` };
  }
  if (route.season !== 'both' && route.season !== run.season) {
    return { ok: false, errorCode: 'WRONG_SEASON', error: '该航线与当前迁徙季节不符。' };
  }
  if (route.when && !evalCondition(route.when, state)) {
    return { ok: false, errorCode: 'ROUTE_LOCKED', error: '尚未满足该航线的起飞条件（请先完成本站主线与体脂储备）。' };
  }

  const drifted = Boolean(route.driftWhen && route.driftTo && evalCondition(route.driftWhen, state));
  const destId = drifted && route.driftTo ? route.driftTo : route.to;
  const destPlace = pack.places[destId];
  if (!destPlace) {
    return { ok: false, errorCode: 'UNKNOWN_DEST', error: `目的地点不存在：${destId}` };
  }

  // 先执行航线消耗算子
  const applied = applyEffects(route.costs, state, pack, now);
  let nextState = applied.state;
  if (!nextState.run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '状态异常。' };
  }

  let nextFlags = drifted
    ? { ...nextState.run.flags, disoriented: true }
    : nextState.run.flags;

  const extraMemory = drifted && route.driftReason
    ? [{ placeId: destId, text: `【偏航警告】${route.driftReason}`, at: now }]
    : [];

  let openedIntroPlaceId: string | null = null;
  let openedStoryId: string | null = null;

  if (destPlace.intro.length > 0 && !nextState.run.seenIntros.includes(destId)) {
    openedIntroPlaceId = destId;
  } else {
    const transitPlan = planTransitEvent(nextState, pack, route, destId);
    nextFlags = { ...nextFlags, ...transitPlan.flags };
    openedStoryId = transitPlan.storyId ?? (
      destPlace.entryStoryId && pack.stories[destPlace.entryStoryId]
        ? destPlace.entryStoryId
        : null
    );
  }

  let nextMeta = {
    ...recordReadCitations(nextState.meta, destPlace.refs),
    places: appendUnique(nextState.meta.places, destId),
  };
  if (openedStoryId && pack.stories[openedStoryId]) {
    nextMeta = recordReadCitations(nextMeta, pack.stories[openedStoryId].refs);
  }

  nextState = {
    ...nextState,
    savedAt: now,
    meta: nextMeta,
    run: {
      ...nextState.run,
      updatedAt: now,
      placeId: destId,
      distanceKm: nextState.run.distanceKm + route.km,
      flags: nextFlags,
      visitedPlaces: appendUnique(nextState.run.visitedPlaces, destId),
      memories: [...nextState.run.memories, ...extraMemory],
      introFrameIndex: openedIntroPlaceId ? 0 : null,
      activeStoryId: openedStoryId,
    },
  };

  const badgeCheck = evaluateAutoBadges(nextState, pack);
  nextState = badgeCheck.state;

  return {
    ok: true,
    state: nextState,
    fromName: currentPlace.name,
    toName: destPlace.name,
    km: route.km,
    drifted,
    driftReason: drifted ? route.driftReason : undefined,
    openedIntroPlaceId,
    openedStoryId,
    unlockedBadges: badgeCheck.newlyUnlockedBadges,
  };
}

export function forageTap(
  state: SaveData,
  pack: ContentPack,
  now: number,
): { readonly ok: true; readonly state: SaveData; readonly gainedFood: number } | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  if (run.endingId) {
    return { ok: false, errorCode: 'RUN_ALREADY_ENDED', error: '本局迁徙已结束。' };
  }
  if (run.tide !== 'low') {
    return { ok: false, errorCode: 'HIGH_TIDE_NO_FORAGE', error: '涨潮淹没了浅水泥滩，退潮后再来扫食吧！' };
  }

  const prev = run.stats.food ?? 0;
  const next = clampStat('food', prev + pack.balance.forageFoodPerTap, run.identity, pack.balance);
  const gainedFood = next - prev;

  return {
    ok: true,
    gainedFood,
    state: {
      ...state,
      savedAt: now,
      run: {
        ...run,
        updatedAt: now,
        stats: { ...run.stats, food: next },
      },
    },
  };
}

export function convertFoodToFat(
  state: SaveData,
  pack: ContentPack,
  foodAmount: number,
  now: number,
): { readonly ok: true; readonly state: SaveData; readonly spentFood: number; readonly gainedFat: number } | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  if (run.endingId) {
    return { ok: false, errorCode: 'RUN_ALREADY_ENDED', error: '本局迁徙已结束。' };
  }
  const amount = Math.floor(foodAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, errorCode: 'INVALID_AMOUNT', error: '转化的食物数量必须为正整数。' };
  }
  const currentFood = run.stats.food ?? 0;
  if (currentFood < amount) {
    return { ok: false, errorCode: 'NOT_ENOUGH_FOOD', error: `食物不足（当前 ${currentFood}，需要 ${amount}）。` };
  }
  const currentFat = run.stats.fat ?? 0;
  const maxFat = getMaxFatForIdentity(run.identity, pack.balance);
  if (currentFat >= maxFat) {
    return { ok: false, errorCode: 'FAT_ALREADY_FULL', error: `体脂已达到当前身份上限（${maxFat}），无需继续转化！` };
  }

  const rawGain = Math.max(1, Math.round(amount * pack.balance.foodToFatRatio));
  const nextFat = clampStat('fat', currentFat + rawGain, run.identity, pack.balance);
  const nextFood = clampStat('food', currentFood - amount, run.identity, pack.balance);

  return {
    ok: true,
    spentFood: currentFood - nextFood,
    gainedFat: nextFat - currentFat,
    state: {
      ...state,
      savedAt: now,
      run: {
        ...run,
        updatedAt: now,
        stats: {
          ...run.stats,
          food: nextFood,
          fat: nextFat,
        },
      },
    },
  };
}

export function toggleTide(
  state: SaveData,
  now: number,
): { readonly ok: true; readonly state: SaveData; readonly tide: 'low' | 'high' } | ModuleError {
  const run = state.run;
  if (!run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  const nextTide = run.tide === 'low' ? 'high' : 'low';
  return {
    ok: true,
    tide: nextTide,
    state: {
      ...state,
      savedAt: now,
      run: {
        ...run,
        updatedAt: now,
        tide: nextTide,
      },
    },
  };
}
