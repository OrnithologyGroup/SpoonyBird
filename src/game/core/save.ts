/**
 * src/game/core/save.ts
 * 双层存档（MetaState + RunState）的持久化适配器、严格结构校验与版本迁移。
 * 纯逻辑运行，浏览器外自动降级为 MemoryStorage。
 */

import type { MetaState, RunState, SaveData } from '../../types/index.ts';

export const SAVE_VERSION = 1;
export const DEFAULT_STORAGE_KEY = 'spoony_bird_save_v1';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class MemoryStorage implements StorageAdapter {
  private readonly map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) ?? null) : null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

export function createBrowserStorage(): StorageAdapter {
  try {
    const ls = (globalThis as { localStorage?: StorageAdapter }).localStorage;
    if (ls && typeof ls.getItem === 'function' && typeof ls.setItem === 'function') {
      const probeKey = '__spoony_probe__';
      ls.setItem(probeKey, '1');
      ls.removeItem(probeKey);
      return ls;
    }
  } catch {
    // 隐私模式或无 DOM 环境下平滑降级
  }
  return new MemoryStorage();
}

export function formatDateKey(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

export function createEmptyMeta(now: number): MetaState {
  return {
    totalRuns: 0,
    endings: {},
    badges: [],
    birds: ['sbs'],
    postcards: [],
    places: [],
    insights: [],
    quizStats: {},
    dailyQuiz: {
      date: formatDateKey(now),
      rewarded: 0,
      streak: 0,
      totalFoodEarned: 0,
    },
    readCitations: [],
  };
}

export function createInitialSave(now: number): SaveData {
  return {
    version: SAVE_VERSION,
    savedAt: now,
    meta: createEmptyMeta(now),
    run: null,
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((item) => typeof item === 'string');
}

function validateMeta(raw: unknown): raw is MetaState {
  if (!isPlainObject(raw)) return false;
  if (typeof raw.totalRuns !== 'number' || !Number.isFinite(raw.totalRuns) || raw.totalRuns < 0) return false;
  if (!isPlainObject(raw.endings)) return false;
  if (!isStringArray(raw.badges)) return false;
  if (!isStringArray(raw.birds)) return false;
  if (!isStringArray(raw.postcards)) return false;
  if (!isStringArray(raw.places)) return false;
  if (!isStringArray(raw.insights)) return false;
  if (!isPlainObject(raw.quizStats)) return false;
  if (!isPlainObject(raw.dailyQuiz)) return false;
  if (
    typeof raw.dailyQuiz.date !== 'string' ||
    typeof raw.dailyQuiz.rewarded !== 'number' ||
    typeof raw.dailyQuiz.streak !== 'number' ||
    typeof raw.dailyQuiz.totalFoodEarned !== 'number'
  ) {
    return false;
  }
  if (!isStringArray(raw.readCitations)) return false;
  return true;
}

function validateRun(raw: unknown): raw is RunState {
  if (!isPlainObject(raw)) return false;
  if (typeof raw.runId !== 'string' || typeof raw.packId !== 'string') return false;
  if (typeof raw.startedAt !== 'number' || typeof raw.updatedAt !== 'number') return false;
  if (raw.season !== 'autumn' && raw.season !== 'spring') return false;
  if (typeof raw.placeId !== 'string') return false;
  if (
    raw.plumage !== 'breeding' &&
    raw.plumage !== 'molting' &&
    raw.plumage !== 'non_breeding' &&
    raw.plumage !== 'juvenile'
  ) {
    return false;
  }
  if (typeof raw.distanceKm !== 'number') return false;
  if (!isPlainObject(raw.identity)) return false;
  if (raw.identity.sex !== 'female' && raw.identity.sex !== 'male') return false;
  if (raw.identity.age !== 'adult' && raw.identity.age !== 'juvenile') return false;
  if (
    raw.identity.flagColor !== null &&
    raw.identity.flagColor !== 'lime_green' &&
    raw.identity.flagColor !== 'white' &&
    raw.identity.flagColor !== 'yellow' &&
    raw.identity.flagColor !== 'orange'
  ) {
    return false;
  }
  if (raw.identity.flagCode !== null && typeof raw.identity.flagCode !== 'string') return false;
  if (raw.activeStoryId !== null && typeof raw.activeStoryId !== 'string') return false;
  if (!isStringArray(raw.completedStories)) return false;
  if (!isPlainObject(raw.completedGames)) return false;
  if (raw.introFrameIndex !== null && typeof raw.introFrameIndex !== 'number') return false;
  if (!isStringArray(raw.seenIntros)) return false;
  if (!isStringArray(raw.inspectedHotspots)) return false;
  if (!isPlainObject(raw.stats)) return false;
  if (!isPlainObject(raw.flags)) return false;
  if (!isStringArray(raw.visitedPlaces)) return false;
  if (!Array.isArray(raw.memories)) return false;
  if (raw.endingId !== null && typeof raw.endingId !== 'string') return false;
  return true;
}

export function validateSaveData(
  raw: unknown,
): { readonly ok: true; readonly data: SaveData } | { readonly ok: false; readonly error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: '存档根节点必须为 JSON 对象。' };
  }
  if (typeof raw.version !== 'number' || raw.version < 1 || raw.version > SAVE_VERSION) {
    return { ok: false, error: `不支持的存档版本：${String(raw.version)}。` };
  }
  if (typeof raw.savedAt !== 'number' || !Number.isFinite(raw.savedAt)) {
    return { ok: false, error: '存档缺少有效的 savedAt 时间戳。' };
  }
  if (!validateMeta(raw.meta)) {
    return { ok: false, error: '存档中的跨局档案损坏或不完整。' };
  }
  if (raw.run !== null && !validateRun(raw.run)) {
    return { ok: false, error: '存档中的本局进度损坏或不完整。' };
  }
  return { ok: true, data: raw as unknown as SaveData };
}

export function migrateSave(data: SaveData): SaveData {
  // 原鸭绿江口试玩终点已成为第二站。保留旅程数值，从新短片接上。
  const run = data.run;
  if (run?.placeId === 'LOC-03' && (run.endingId === 'END-DEMO-01' || run.activeStoryId === 'st2_preview_arrival')) {
    return { ...data, run: { ...run, activeStoryId: null, endingId: null, introFrameIndex: 0 } };
  }
  return data.version === SAVE_VERSION ? data : { ...data, version: SAVE_VERSION };
}

export function parseSaveJson(
  rawJson: string,
): { readonly ok: true; readonly data: SaveData } | { readonly ok: false; readonly error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: '存档不是合法的 JSON 文本。' };
  }
  const checked = validateSaveData(parsed);
  if (!checked.ok) return checked;
  return { ok: true, data: migrateSave(checked.data) };
}

export function serializeSave(data: SaveData): string {
  return JSON.stringify(data, null, 2);
}
