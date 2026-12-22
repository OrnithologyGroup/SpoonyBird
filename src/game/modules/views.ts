/**
 * src/game/modules/views.ts
 * 纯函数五屏 ViewModel 投影器：将 (SaveData, ContentPack) 投影为前端可直接渲染的只读视图，
 * 保证前端不含任何业务判断、条件求值或数值公式。
 */

import type {
  ActiveStoryView,
  AtlasView,
  CabinView,
  ChoiceView,
  Citation,
  ContentPack,
  HomeView,
  MapNodeView,
  MapRouteOptionView,
  MapView,
  Place,
  QuizView,
  Ref,
  SaveData,
  TaskPinView,
  Visual,
} from '../../types/index.ts';
import { evalCondition, getMaxFatForIdentity } from '../core/rules.ts';
import { selectNextQuiz, syncDailyQuizDate } from './quiz.ts';
import { hasPendingTransit } from './story.ts';
import { isMicroUnlocked } from './travel.ts';

const POSTCARD_CATALOG: readonly { readonly id: string; readonly placeName: string }[] = [
  { id: 'pc_chukotka', placeName: '楚科奇苔原 · 梅内皮尔吉诺砂嘴' },
  { id: 'pc_yalu', placeName: '辽宁鸭绿江口 · 黄海鸟浪' },
  { id: 'pc_tiaozini', placeName: '江苏条子泥 · 高潮位栖息地' },
  { id: 'pc_huanan', placeName: '广东雷州半岛 · 越冬海湾' },
  { id: 'pc_thai', placeName: '泰国湾 · 晒盐人家' },
  { id: 'pc_mottama', placeName: '莫塔马湾 · 暖冬潮声' },
];

function resolveCitations(refs: readonly Ref[], pack: ContentPack): readonly Citation[] {
  const seen = new Set<string>();
  const out: Citation[] = [];
  for (const r of refs) {
    if (seen.has(r.citationId)) continue;
    const cit = pack.citations[r.citationId];
    if (cit) {
      seen.add(r.citationId);
      out.push(cit);
    }
  }
  return out;
}

function buildActiveStoryView(state: SaveData, pack: ContentPack): ActiveStoryView | null {
  const run = state.run;
  if (!run || !run.activeStoryId) return null;
  const story = pack.stories[run.activeStoryId];
  if (!story) return null;

  const choices: ChoiceView[] = [];
  for (const c of story.choices) {
    if (c.visibleWhen && !evalCondition(c.visibleWhen, state)) continue;
    const enabled = !c.enabledWhen || evalCondition(c.enabledWhen, state);
    const mg = c.miniGameId ? pack.minigames[c.miniGameId] : undefined;
    choices.push({
      id: c.id,
      label: c.label,
      style: c.style ?? 'normal',
      enabled,
      lockHint: enabled ? undefined : (c.lockHint ?? '条件尚未满足'),
      launchesMiniGame: mg
        ? { id: mg.id, title: mg.title, mode: mg.visual.mode ?? 'storybook' }
        : undefined,
    });
  }

  return {
    id: story.id,
    tone: story.tone,
    title: story.title,
    body: story.body,
    footnote: story.footnote,
    visual: story.visual,
    choices,
    card: story.card,
    citations: resolveCitations(story.refs, pack),
  };
}

function buildDepartHint(state: SaveData, place: Place): { readonly canDepart: boolean; readonly hint: string } {
  const run = state.run;
  if (!run) return { canDepart: false, hint: '尚未开启迁徙' };
  if (run.endingId) return { canDepart: false, hint: '本局迁徙已归档' };
  if (place.kind === 'micro') {
    return { canDepart: false, hint: place.id === 'SUB-S6' ? '先飞回苔原，再启程南下。' : '先完成这里的故事。' };
  }
  if (place.routes.length === 0) {
    return { canDepart: false, hint: '跟着金色箭头继续旅程。' };
  }

  const seasonRoutes = place.routes.filter((r) => r.season === 'both' || r.season === run.season);
  const openRoutes = seasonRoutes.filter((r) => !r.when || evalCondition(r.when, state));
  if (openRoutes.length > 0) {
    return {
      canDepart: true,
      hint: `已整装待发！可前往航线图选择「${openRoutes[0].label}」。`,
    };
  }

  if (place.id !== 'LOC-01') {
    const pending = place.mainStoryIds.some((id) => !run.completedStories.includes(id));
    return { canDepart: false, hint: pending ? '跟着金色箭头完成本站的探索。' : '点浅水洼觅食，再点左上角贝壳补充体脂。' };
  }
  const missing: string[] = [];
  if (!run.flags.st1_m1_done) missing.push('觅食');
  if (!run.flags.st1_m2_done) missing.push(run.identity.flagColor === 'white' ? '复测体重' : '环志');
  if (!run.flags.st1_m3_done) missing.push('找鸟群选出发时间');
  if ((run.stats.fat ?? 0) < 45) missing.push('体脂储备 ≥ 45');

  return {
    canDepart: false,
    hint: missing.length > 0
      ? `还差${missing.join('、')}`
      : '尚未满足出站起飞条件。',
  };
}

export function buildHomeView(state: SaveData, pack: ContentPack): HomeView {
  const run = state.run;
  if (!run) {
    return {
      hasActiveRun: false,
      needsIdentitySetup: true,
      place: null,
      season: 'autumn',
      identity: null,
      plumage: 'breeding',
      stats: {
        fat: 0,
        maxFat: 100,
        health: 0,
        food: 0,
        primaryProgressLabel: '觅食技巧',
        primaryProgressValue: 0,
        flock: 0,
        trust: 0,
        curiosity: 0,
        nav: 0,
      },
      visual: { mode: 'storybook', scene: 'loc_chukotka', pose: 'idle', weather: 'clear', tide: 'low' },
      activeIntro: null,
      activeStory: null,
      tasks: [],
      microEntries: [],
      canReplayIntro: false,
      canReturnFromMicro: false,
      canDepart: false,
      departHint: '请选择性别、年龄与出身开启南迁之旅。',
      resolvedEnding: null,
      memories: [],
      unlockedInsights: state.meta.insights,
    };
  }

  const place = pack.places[run.placeId] ?? null;
  const maxFat = getMaxFatForIdentity(run.identity, pack.balance);
  const activeIntroFrame =
    place && run.introFrameIndex !== null && place.intro[run.introFrameIndex]
      ? {
          placeName: place.name,
          frameIndex: run.introFrameIndex,
          totalFrames: place.intro.length,
          frame: place.intro[run.introFrameIndex],
          inspectedIds: run.inspectedHotspots,
        }
      : null;

  const activeStory = buildActiveStoryView(state, pack);

  const tasks: TaskPinView[] = [];
  if (place && !run.endingId) {
    // 暂退的途中事件优先于到站剧情，沿用“继续旅程”入口。
    const pausedId = run.flags.paused_transit_story;
    const paused = typeof pausedId === 'string' ? pack.stories[pausedId] : undefined;
    if (paused?.role === 'transit' && paused.placeId === place.id) {
      tasks.push({ storyId: paused.id, title: paused.title, role: 'branch', completed: false, locked: false });
    }
    const orderedIds: readonly { readonly id: string; readonly role: 'main' | 'branch' }[] = [
      ...place.mainStoryIds.map((id) => ({ id, role: 'main' as const })),
      ...place.branchStoryIds.map((id) => ({ id, role: 'branch' as const })),
    ];
    for (const item of orderedIds) {
      const story = pack.stories[item.id];
      if (!story) continue;
      const completed = !story.repeatable && run.completedStories.includes(story.id);
      const locked = Boolean(paused || (story.when && !evalCondition(story.when, state)));
      const mgChoice = story.choices.find((c) => Boolean(c.miniGameId));
      const mg = mgChoice?.miniGameId ? pack.minigames[mgChoice.miniGameId] : undefined;
      tasks.push({
        storyId: story.id,
        marker: story.marker,
        prop: story.visual.prop,
        title: story.title,
        role: item.role,
        completed,
        locked,
        miniGameMode: mg ? (mg.visual.mode ?? 'storybook') : undefined,
      });
    }
  }

  const microEntries = place
    ? Object.values(pack.places)
        .filter((p) => p.id === 'SUB-S6' && p.parentId === place.id)
        .map((m) => ({
          id: m.id,
          name: m.name,
          unlocked: isMicroUnlocked(state, m.id),
        }))
    : [];

  const depart = place ? buildDepartHint(state, place) : { canDepart: false, hint: '' };
  const resolvedEnding = run.endingId ? (pack.endings[run.endingId] ?? null) : null;

  const visual: Visual =
    resolvedEnding?.visual ??
    activeStory?.visual ??
    activeIntroFrame?.frame.visual ??
    place?.visual ??
    { mode: 'storybook', scene: 'loc_chukotka', pose: 'idle', weather: 'clear' };

  const showMolt = run.identity.age === 'adult' && (run.stats.molt ?? 0) > 0;
  const primaryProgressLabel = showMolt
    ? '换羽进度'
    : (run.identity.age === 'juvenile' ? '觅食成长' : '觅食熟练');
  const primaryProgressValue = showMolt
    ? (run.stats.molt ?? 0)
    : (run.stats.forageSkill ?? 0);

  return {
    hasActiveRun: true,
    needsIdentitySetup: false,
    place,
    season: run.season,
    identity: run.identity,
    plumage: run.plumage,
    stats: {
      fat: run.stats.fat ?? 0,
      maxFat,
      health: run.stats.health ?? 0,
      food: run.stats.food ?? 0,
      primaryProgressLabel,
      primaryProgressValue,
      flock: run.stats.flock ?? 0,
      trust: run.stats.trust ?? 0,
      curiosity: run.stats.curiosity ?? 0,
      nav: run.stats.nav ?? 0,
    },
    visual,
    activeIntro: activeIntroFrame,
    activeStory,
    tasks,
    microEntries,
    canReplayIntro: Boolean(place?.intro.length) && !hasPendingTransit(run, pack),
    canReturnFromMicro: place?.id === 'SUB-S6',
    canDepart: depart.canDepart,
    departHint: depart.hint,
    resolvedEnding,
    memories: run.memories.map((m) => ({ placeId: m.placeId, text: m.text })),
    unlockedInsights: state.meta.insights,
  };
}

export function buildMapView(state: SaveData, pack: ContentPack): MapView {
  const run = state.run;
  const currentPlace = run ? pack.places[run.placeId] : undefined;
  const sortedPlaces = Object.values(pack.places).sort((a, b) => a.order - b.order);

  // 统计哪些地点在跨局历史中触发过离别结局（银色羽毛纪念印记）
  const mortalityPlaces = new Set<string>();
  for (const [endingId, record] of Object.entries(state.meta.endings)) {
    const ending = pack.endings[endingId];
    if (ending?.tone === 'mortality') {
      mortalityPlaces.add(record.lastPlaceId);
    }
  }

  const reachableIds = new Set<string>();
  if (currentPlace && run && !run.endingId) {
    for (const r of currentPlace.routes) {
      if (r.season !== 'both' && r.season !== run.season) continue;
      if (!r.when || evalCondition(r.when, state)) {
        reachableIds.add(r.to);
        if (r.driftTo && r.driftWhen && evalCondition(r.driftWhen, state)) {
          reachableIds.add(r.driftTo);
        }
      }
    }
    for (const p of sortedPlaces) {
      if (p.kind === 'micro' && p.parentId === currentPlace.id && isMicroUnlocked(state, p.id)) {
        reachableIds.add(p.id);
      }
    }
  }

  const nodes: MapNodeView[] = sortedPlaces.map((p) => {
    let nodeState: MapNodeView['state'] = 'locked';
    if (run && (run.placeId === p.id || currentPlace?.parentId === p.id)) {
      nodeState = 'current';
    } else if (run && run.visitedPlaces.includes(p.id)) {
      nodeState = 'done';
    } else if (reachableIds.has(p.id)) {
      nodeState = 'available';
    }
    return {
      id: p.id,
      name: p.name,
      enName: p.enName,
      kind: p.kind,
      parentId: p.parentId,
      mapPos: p.mapPos,
      state: nodeState,
      implemented: pack.manifest.implementedPlaceIds.includes(p.id),
      badges: p.badges,
      hasSilverFeather: mortalityPlaces.has(p.id),
    };
  });

  const edges: { readonly from: string; readonly to: string; readonly style: 'main' | 'branch' | 'drift'; readonly traversed: boolean }[] = [];
  const edgeKeys = new Set<string>();
  for (const p of sortedPlaces) {
    for (const r of p.routes) {
      const k = `${p.id}->${r.to}:${r.style}`;
      if (!edgeKeys.has(k)) {
        edgeKeys.add(k);
        edges.push({
          from: p.id,
          to: r.to,
          style: r.style,
          traversed: Boolean(run && run.visitedPlaces.includes(p.id) && run.visitedPlaces.includes(r.to)),
        });
      }
      if (r.driftTo) {
        const dk = `${p.id}->${r.driftTo}:drift`;
        if (!edgeKeys.has(dk)) {
          edgeKeys.add(dk);
          edges.push({
            from: p.id,
            to: r.driftTo,
            style: 'drift',
            traversed: Boolean(run && run.visitedPlaces.includes(p.id) && run.visitedPlaces.includes(r.driftTo)),
          });
        }
      }
    }
  }

  const outboundOptions: MapRouteOptionView[] = [];
  if (currentPlace && run && !run.endingId) {
    for (const r of currentPlace.routes) {
      if (r.season !== 'both' && r.season !== run.season) continue;
      const dest = pack.places[r.to];
      if (!dest) continue;
      const enabled = !r.when || evalCondition(r.when, state);
      const willDrift = Boolean(r.driftWhen && r.driftTo && evalCondition(r.driftWhen, state));

      let disabledReason: string | undefined;
      if (!enabled) {
        if (r.style === 'branch') {
          disabledReason = '独自穿雾时开放';
        } else {
          disabledReason = buildDepartHint(state, currentPlace).hint;
        }
      }

      outboundOptions.push({
        routeId: r.id,
        toPlaceId: r.to,
        toName: dest.name,
        label: r.label,
        style: r.style,
        km: r.km,
        implemented: pack.manifest.implementedPlaceIds.includes(r.to),
        enabled,
        disabledReason,
        driftWarning: willDrift ? (r.driftReason ?? '当前气象与导航条件下存在偏航风险！') : undefined,
      });
    }
  }

  return {
    currentPlaceName: currentPlace?.name ?? '尚未出发',
    distanceKm: run?.distanceKm ?? 0,
    season: run?.season ?? 'autumn',
    nodes,
    edges,
    outboundOptions,
  };
}

export function buildCabinView(state: SaveData, pack: ContentPack): CabinView {
  const allEndings = Object.values(pack.endings).sort((a, b) => a.priority - b.priority);
  const endings = allEndings.map((e) => {
    const rec = state.meta.endings[e.id];
    const unlocked = Boolean(rec);
    return {
      id: e.id,
      code: e.code,
      title: unlocked ? e.title : '？？？',
      tone: e.tone,
      unlocked,
      count: rec?.count ?? 0,
      epilogue: unlocked ? e.epilogue : undefined,
      hope: unlocked ? e.hope : undefined,
    };
  });

  const allBadges = Object.values(pack.badges);
  const badges = allBadges.map((b) => {
    const unlocked = state.meta.badges.includes(b.id);
    return {
      id: b.id,
      category: b.category,
      title: unlocked || !b.secret ? b.title : '隐藏成就',
      desc: unlocked || !b.secret ? b.desc : '在特定分支、身份或挑战中悄然触发。',
      unlocked,
      secret: Boolean(b.secret),
    };
  });

  const postcards = POSTCARD_CATALOG.map((pc) => ({
    id: pc.id,
    placeName: pc.placeName,
    unlocked: state.meta.postcards.includes(pc.id),
  }));

  const allBirds = Object.values(pack.birds);

  return {
    totalRuns: state.meta.totalRuns,
    endingsUnlocked: endings.filter((e) => e.unlocked).length,
    endingsTotal: endings.length,
    endings,
    badgesUnlocked: badges.filter((b) => b.unlocked).length,
    badgesTotal: badges.length,
    badges,
    postcards,
    birdsCount: {
      unlocked: allBirds.filter((b) => state.meta.birds.includes(b.id)).length,
      total: allBirds.length,
    },
    citations: Object.values(pack.citations),
  };
}

export function buildQuizView(state: SaveData, pack: ContentPack, now: number): QuizView {
  const syncedMeta = syncDailyQuizDate(state.meta, now);
  const syncedState: SaveData = { ...state, meta: syncedMeta };
  const nextQ = selectNextQuiz(syncedState, pack, now);

  const allQuizzes = Object.values(pack.quizzes);
  const insightLabelMap = new Map<string, string>();
  for (const q of allQuizzes) {
    if (q.grantsInsight) {
      insightLabelMap.set(q.grantsInsight, q.insightLabel ?? q.grantsInsight);
    }
  }

  const masteredCount = allQuizzes.filter((q) => (syncedMeta.quizStats[q.id]?.correct ?? 0) > 0).length;

  return {
    date: syncedMeta.dailyQuiz.date,
    rewardedToday: syncedMeta.dailyQuiz.rewarded,
    dailyLimit: pack.balance.dailyRewardedQuizLimit,
    streak: syncedMeta.dailyQuiz.streak,
    totalFoodEarned: syncedMeta.dailyQuiz.totalFoodEarned,
    question: nextQ ? { ...nextQ, citations: resolveCitations(nextQ.refs, pack) } : null,
    totalQuestions: allQuizzes.length,
    masteredCount,
    unlockedInsights: syncedMeta.insights.map((id) => ({
      id,
      label: insightLabelMap.get(id) ?? id,
    })),
  };
}

export function buildAtlasView(state: SaveData, pack: ContentPack): AtlasView {
  const currentPlaceId = state.run?.placeId ?? null;
  const allBirds = Object.values(pack.birds);

  const birds = allBirds.map((bird) => ({
    bird,
    unlocked: state.meta.birds.includes(bird.id),
    atCurrentPlace: Boolean(currentPlaceId && bird.placeIds.includes(currentPlaceId)),
    citations: resolveCitations(bird.refs, pack),
  }));

  return {
    unlockedCount: birds.filter((b) => b.unlocked).length,
    totalCount: birds.length,
    currentPlaceId,
    birds,
  };
}
