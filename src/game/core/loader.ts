/**
 * src/game/core/loader.ts
 * 静态内容包加载器：读取 src/data/ 全局科学基准与剧本包 JSON，
 * 自动插值 {{fact.xxx}} / {{fact.xxx.short}} 并构建只读索引。
 * 零 DOM 依赖，同时兼容 Vite 浏览器构建与 Node 22 原生 TS 运行。
 */

import type {
  Badge,
  BalanceConfig,
  Bird,
  Citation,
  ContentPack,
  Ending,
  FactEntry,
  MiniGame,
  PackManifest,
  Place,
  Quiz,
  Story,
  TaxonEntry,
} from '../../types/index.ts';

import rawCitations from '../../data/global/citations.json' with { type: 'json' };
import rawFacts from '../../data/global/facts.json' with { type: 'json' };
import rawTaxonomy from '../../data/global/taxonomy.json' with { type: 'json' };
import rawBalance from '../../data/global/balance.json' with { type: 'json' };

import rawManifest from '../../data/packs/sbs-eaaf/pack.json' with { type: 'json' };
import rawPlaces from '../../data/packs/sbs-eaaf/places.json' with { type: 'json' };
import rawBirds from '../../data/packs/sbs-eaaf/birds.json' with { type: 'json' };
import rawMiniGames from '../../data/packs/sbs-eaaf/minigames.json' with { type: 'json' };
import rawStoriesAutumn from '../../data/packs/sbs-eaaf/stories/autumn.json' with { type: 'json' };
import rawStoriesBranches from '../../data/packs/sbs-eaaf/stories/branches.json' with { type: 'json' };
import rawWinter from '../../data/packs/sbs-eaaf/stories/winter.json' with { type: 'json' };
import rawSouthbound from '../../data/packs/sbs-eaaf/stories/southbound.json' with { type: 'json' };
import rawCoastQuizzes from '../../data/packs/sbs-eaaf/quizzes/coast.json' with { type: 'json' };
import rawStoriesTransit from '../../data/packs/sbs-eaaf/stories/transit.json' with { type: 'json' };
import rawEndings from '../../data/packs/sbs-eaaf/endings.json' with { type: 'json' };
import rawBadges from '../../data/packs/sbs-eaaf/badges.json' with { type: 'json' };
import rawQuizzesStation1 from '../../data/packs/sbs-eaaf/quizzes/station1.json' with { type: 'json' };

const FACT_TOKEN_RE = /\{\{fact\.([a-zA-Z0-9_]+)(\.short)?\}\}/g;

/** 将字符串中的 {{fact.key}} 与 {{fact.key.short}} 替换为 facts.json 权威数值 */
export function interpolateText(text: string, facts: Readonly<Record<string, FactEntry>>): string {
  if (!text.includes('{{fact.')) return text;
  return text.replace(FACT_TOKEN_RE, (full, key: string, shortSuffix?: string) => {
    const entry = facts[key];
    if (!entry) return full;
    if (shortSuffix && entry.shortValue) return entry.shortValue;
    return entry.value;
  });
}

/** 深层递归插值任意 JSON 结构中的字符串字段 */
function interpolateDeep<T>(value: T, facts: Readonly<Record<string, FactEntry>>): T {
  if (typeof value === 'string') {
    return interpolateText(value, facts) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => interpolateDeep(item, facts)) as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = interpolateDeep(v, facts);
    }
    return out as T;
  }
  return value;
}

/** 将带唯一 id 的数组索引为保持顺序的不可变字典 */
function indexById<T extends { readonly id: string }>(items: readonly T[], label: string): Readonly<Record<string, T>> {
  const map: Record<string, T> = {};
  for (const item of items) {
    if (Object.prototype.hasOwnProperty.call(map, item.id)) {
      throw new Error(`[loader] Duplicate ${label} id detected: "${item.id}"`);
    }
    map[item.id] = item;
  }
  return map;
}

let cachedSbsPack: ContentPack | null = null;

/** 加载指定剧本包（默认 sbs-eaaf），返回已完成事实插值的不可变 ContentPack */
export function loadPack(packId = 'sbs-eaaf'): ContentPack {
  if (packId !== 'sbs-eaaf') {
    throw new Error(`[loader] Unknown content pack: "${packId}"`);
  }
  if (cachedSbsPack) return cachedSbsPack;

  const facts = rawFacts as unknown as Readonly<Record<string, FactEntry>>;
  const citations = rawCitations as unknown as Readonly<Record<string, Citation>>;
  const taxonomy = rawTaxonomy as unknown as Readonly<Record<string, TaxonEntry>>;
  const balance = rawBalance as unknown as BalanceConfig;
  const manifest = rawManifest as unknown as PackManifest;

  const placesArr = interpolateDeep(rawPlaces as unknown as readonly Place[], facts);
  const birdsArr = interpolateDeep(rawBirds as unknown as readonly Bird[], facts);
  const miniGamesArr = interpolateDeep(rawMiniGames as unknown as readonly MiniGame[], facts);
  const storiesArr = interpolateDeep(
    [
      ...(rawStoriesAutumn as unknown as readonly Story[]),
      ...(rawStoriesBranches as unknown as readonly Story[]),
      ...(rawSouthbound as unknown as readonly Story[]),
      ...(rawWinter as unknown as readonly Story[]),
      ...(rawStoriesTransit as unknown as readonly Story[]),
    ],
    facts,
  );
  const endingsArr = interpolateDeep(rawEndings as unknown as readonly Ending[], facts);
  const badgesArr = interpolateDeep(rawBadges as unknown as readonly Badge[], facts);
  const quizzesArr = interpolateDeep([...rawQuizzesStation1, ...rawCoastQuizzes] as unknown as readonly Quiz[], facts);

  cachedSbsPack = {
    manifest,
    citations,
    facts,
    taxonomy,
    balance,
    places: indexById(placesArr, 'place'),
    stories: indexById(storiesArr, 'story'),
    minigames: indexById(miniGamesArr, 'minigame'),
    quizzes: indexById(quizzesArr, 'quiz'),
    birds: indexById(birdsArr, 'bird'),
    endings: indexById(endingsArr, 'ending'),
    badges: indexById(badgesArr, 'badge'),
  };

  return cachedSbsPack;
}
