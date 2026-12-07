/**
 * 03-backend/modules/run.ts
 * 单局生命周期管理：开局（四重性别×年龄身份 + 白旗人工孵育选项）、
 * 自动成就扫描、唯一结局封存与跨局 Meta 保留、演示预设生成。
 */

import type {
  AgeClass,
  Badge,
  ContentPack,
  Ending,
  FlagValue,
  Identity,
  RunState,
  SaveData,
  Sex,
} from '../../01-types/index.ts';
import { evalCondition } from '../core/rules.ts';

export interface StartRunParams {
  readonly packId: string;
  readonly sex: Sex;
  readonly age: AgeClass;
  readonly headstarted?: boolean;
  readonly flagCode?: string;
}

export interface StartRunResult {
  readonly ok: true;
  readonly state: SaveData;
  readonly openedIntroPlaceId: string | null;
}

export interface ModuleError {
  readonly ok: false;
  readonly errorCode: string;
  readonly error: string;
}

function appendUnique(list: readonly string[], item: string): readonly string[] {
  return list.includes(item) ? list : [...list, item];
}

function isValidFlagCode(code: string | undefined): code is string {
  return typeof code === 'string' && /^[A-Z0-9]{2}$/.test(code);
}

function buildOriginMemory(identity: Identity, headstarted: boolean): string {
  if (headstarted) {
    return `在楚科奇 Headstarting 孵育营地破壳长大，戴上白色脚旗 ${identity.flagCode ?? 'W3'}，等待满 17 日龄放飞极地天空。`;
  }
  if (identity.age === 'adult' && identity.sex === 'female') {
    return '【雌性成鸟】产卵并共同孵育后，在雏鸟出壳第 5 天将宝宝托付给伴侣，率先踏上恢复体能的南迁长路。';
  }
  if (identity.age === 'adult' && identity.sex === 'male') {
    return '【雄性成鸟】独自完成 15–20 天极地育雏值班，目送四雏独立后，抓紧追赶前往黄海的换羽窗口。';
  }
  return '【当年幼鸟】没有亲鸟领路，仅凭基因里刻下的南方矢量直觉，准备迎接人生第一次八千里迁徙。';
}

export function startRun(
  state: SaveData,
  pack: ContentPack,
  params: StartRunParams,
  now: number,
): StartRunResult | ModuleError {
  if (params.packId !== pack.manifest.id) {
    return { ok: false, errorCode: 'UNKNOWN_PACK', error: `未找到剧本包：${params.packId}` };
  }
  if (params.headstarted && params.age !== 'juvenile') {
    return {
      ok: false,
      errorCode: 'HEADSTART_REQUIRES_JUVENILE',
      error: '科学约束：Headstarting 人工孵育白旗放归仅适用于当年幼鸟（1CY），成鸟无法选择人工孵育开局。',
    };
  }

  const presetKey = `${params.age}_${params.sex}`;
  const preset = pack.balance.identityPresets[presetKey];
  if (!preset) {
    return { ok: false, errorCode: 'INVALID_IDENTITY', error: `无效的身份配置：${presetKey}` };
  }

  const isHeadstarted = Boolean(params.headstarted && params.age === 'juvenile');
  const startPlaceId = isHeadstarted
    ? pack.manifest.headstartStartPlaceId
    : pack.manifest.startPlaceId;
  const startPlace = pack.places[startPlaceId];
  if (!startPlace) {
    return { ok: false, errorCode: 'MISSING_START_PLACE', error: `起点场景不存在：${startPlaceId}` };
  }

  const identity: Identity = {
    sex: params.sex,
    age: params.age,
    flagColor: isHeadstarted ? 'white' : null,
    flagCode: isHeadstarted ? (isValidFlagCode(params.flagCode) ? params.flagCode : 'W3') : null,
  };

  const initialFlags: Record<string, FlagValue> = isHeadstarted
    ? { unlocked_sub_s6: true, headstarted_origin: true }
    : {};

  const initialStats: Record<string, number> = { ...preset.initialStats };
  if (isHeadstarted) {
    // 人工孵育放归个体早期在营地内食物充足，对人类科研人员的信任度略高
    initialStats.trust = Math.min(100, (initialStats.trust ?? 10) + 12);
    initialStats.health = Math.min(100, (initialStats.health ?? 85) + 4);
  }

  const runNumber = state.meta.totalRuns + 1;
  const hasIntro = startPlace.intro.length > 0;

  const run: RunState = {
    runId: `run_${now}_${runNumber}`,
    packId: pack.manifest.id,
    startedAt: now,
    updatedAt: now,
    season: 'autumn',
    placeId: startPlaceId,
    plumage: preset.initialPlumage,
    tide: 'low',
    distanceKm: 0,
    identity,
    activeStoryId: null,
    completedStories: [],
    completedGames: {},
    introFrameIndex: hasIntro ? 0 : null,
    seenIntros: [],
    inspectedHotspots: [],
    stats: initialStats,
    flags: initialFlags,
    visitedPlaces: [startPlaceId],
    memories: [
      {
        placeId: startPlaceId,
        text: buildOriginMemory(identity, isHeadstarted),
        at: now,
      },
    ],
    endingId: null,
  };

  const nextMeta = {
    ...state.meta,
    totalRuns: runNumber,
    birds: appendUnique(state.meta.birds, pack.manifest.protagonistBirdId),
    places: appendUnique(state.meta.places, startPlaceId),
  };

  return {
    ok: true,
    state: {
      ...state,
      savedAt: now,
      meta: nextMeta,
      run,
    },
    openedIntroPlaceId: hasIntro ? startPlaceId : null,
  };
}

/** 扫描所有带 when 条件的自动成就，返回更新后的 SaveData 与新解锁列表 */
export function evaluateAutoBadges(
  state: SaveData,
  pack: ContentPack,
): { readonly state: SaveData; readonly newlyUnlockedBadges: readonly Badge[] } {
  let meta = state.meta;
  const unlocked: Badge[] = [];

  for (const badge of Object.values(pack.badges)) {
    if (!badge.when) continue;
    if (meta.badges.includes(badge.id)) continue;
    if (evalCondition(badge.when, { ...state, meta })) {
      meta = { ...meta, badges: [...meta.badges, badge.id] };
      unlocked.push(badge);
    }
  }

  if (unlocked.length === 0) {
    return { state, newlyUnlockedBadges: [] };
  }
  return {
    state: { ...state, meta },
    newlyUnlockedBadges: unlocked,
  };
}

/** 结算唯一结局：封存本局 RunState，永久铭刻至 MetaState，并重新扫描反思类成就 */
export function resolveEnding(
  state: SaveData,
  pack: ContentPack,
  endingId: string,
  now: number,
):
  | { readonly ok: true; readonly state: SaveData; readonly ending: Ending; readonly newlyUnlockedBadges: readonly Badge[] }
  | ModuleError {
  if (!state.run) {
    return { ok: false, errorCode: 'NO_ACTIVE_RUN', error: '当前没有进行中的迁徙。' };
  }
  const ending = pack.endings[endingId];
  if (!ending) {
    return { ok: false, errorCode: 'UNKNOWN_ENDING', error: `未找到结局定义：${endingId}` };
  }

  const prevRec = state.meta.endings[endingId];
  const nextEndings = {
    ...state.meta.endings,
    [endingId]: {
      firstAt: prevRec ? prevRec.firstAt : now,
      count: prevRec ? prevRec.count + 1 : 1,
      lastPlaceId: state.run.placeId,
    },
  };

  const nextRun: RunState = {
    ...state.run,
    updatedAt: now,
    activeStoryId: null,
    introFrameIndex: null,
    endingId,
    memories: [
      ...state.run.memories,
      {
        placeId: state.run.placeId,
        text: `【结局归档 · ${ending.code}】${ending.title}`,
        at: now,
      },
    ],
  };

  const settledState: SaveData = {
    ...state,
    savedAt: now,
    meta: { ...state.meta, endings: nextEndings },
    run: nextRun,
  };

  const badgeCheck = evaluateAutoBadges(settledState, pack);
  return {
    ok: true,
    state: badgeCheck.state,
    ending,
    newlyUnlockedBadges: badgeCheck.newlyUnlockedBadges,
  };
}

/** 结束当前单局回到选鸟开局页（永久保留 MetaState） */
export function resetRun(state: SaveData, now: number): SaveData {
  return {
    ...state,
    savedAt: now,
    run: null,
  };
}

/** 生成演示预设存档（不破坏已有 Meta 收藏） */
export function buildDemoPreset(
  state: SaveData,
  pack: ContentPack,
  preset: 'station1_ready' | 'station1_post_banding',
  now: number,
): SaveData {
  const started = startRun(
    state,
    pack,
    { packId: pack.manifest.id, sex: 'female', age: 'adult', headstarted: false },
    now,
  );
  if (!started.ok || !started.state.run) return state;

  const baseRun = started.state.run;

  if (preset === 'station1_ready') {
    return {
      ...started.state,
      savedAt: now,
      run: {
        ...baseRun,
        introFrameIndex: null,
        seenIntros: ['LOC-01'],
      },
    };
  }

  // station1_post_banding: 已完成主 1-1 与主 1-2（亮绿脚旗 E7），可直接体验起飞分支与偏航！
  const postRun: RunState = {
    ...baseRun,
    introFrameIndex: null,
    seenIntros: ['LOC-01'],
    identity: {
      ...baseRun.identity,
      flagColor: 'lime_green',
      flagCode: 'E7',
    },
    completedStories: ['st1_m1_forage', 'st1_m2_banding'],
    completedGames: { 'GAME-01': 'A', 'GAME-02': 'S' },
    stats: {
      ...baseRun.stats,
      fat: 86,
      health: 96,
      forageSkill: 94,
      trust: 32,
      food: 33,
    },
    flags: {
      st1_m1_done: true,
      st1_m2_done: true,
      game02_perfect: true,
      noticed_camp_in_intro: true,
      unlocked_sub_s6: true,
    },
    memories: [
      ...baseRun.memories,
      { placeId: 'LOC-01', text: '在楚科奇浅水洼饱餐一顿，攒足启程体脂。', at: now },
      { placeId: 'LOC-01', text: '从容配合林博士环志，戴上亮绿色脚旗 E7！', at: now },
    ],
  };

  const nextMeta = {
    ...started.state.meta,
    postcards: appendUnique(started.state.meta.postcards, 'pc_chukotka'),
    badges: appendUnique(started.state.meta.badges, 'badge_calm_bird'),
  };

  return {
    ...started.state,
    savedAt: now,
    meta: nextMeta,
    run: postRun,
  };
}
