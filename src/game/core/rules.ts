/**
 * src/game/core/rules.ts
 * 通用规则求值器与纯函数状态变更引擎。
 * 严格遵循不可变更新：任何求值与效果执行绝不原地修改输入 SaveData。
 */

import type {
  BalanceConfig,
  CompareOp,
  Condition,
  ContentPack,
  Effect,
  FlagValue,
  Identity,
  MetaState,
  RunState,
  SaveData,
} from '../../types/index.ts';

export function getIdentityPresetKey(identity: Pick<Identity, 'sex' | 'age'>): string {
  return `${identity.age}_${identity.sex}`;
}

export function getMaxFatForIdentity(identity: Pick<Identity, 'sex' | 'age'>, balance: BalanceConfig): number {
  const preset = balance.identityPresets[getIdentityPresetKey(identity)];
  if (preset) return preset.maxFatCap;
  return balance.statCaps.fat?.max ?? 100;
}

export function getAgilityModForIdentity(identity: Pick<Identity, 'sex' | 'age'>, balance: BalanceConfig): number {
  const preset = balance.identityPresets[getIdentityPresetKey(identity)];
  return preset ? preset.agilityMod : 1.0;
}

export function clampStat(
  statKey: string,
  rawValue: number,
  identity: Pick<Identity, 'sex' | 'age'>,
  balance: BalanceConfig,
): number {
  const rounded = Math.round(rawValue);
  const cap = balance.statCaps[statKey];
  if (!cap) return rounded;
  const max = statKey === 'fat' ? getMaxFatForIdentity(identity, balance) : cap.max;
  if (rounded < cap.min) return cap.min;
  if (rounded > max) return max;
  return rounded;
}

function compareNumbers(actual: number, op: CompareOp, expected: number): boolean {
  switch (op) {
    case '==': return actual === expected;
    case '!=': return actual !== expected;
    case '>':  return actual > expected;
    case '>=': return actual >= expected;
    case '<':  return actual < expected;
    case '<=': return actual <= expected;
  }
}

function compareFlagValues(actual: FlagValue | undefined, op: CompareOp, expected: FlagValue | undefined): boolean {
  if (op === '==') return actual === expected;
  if (op === '!=') return actual !== expected;
  if (typeof actual === 'number' && typeof expected === 'number') {
    return compareNumbers(actual, op, expected);
  }
  return false;
}

/** 求值上位 Condition 条件树 */
export function evalCondition(cond: Condition, state: SaveData): boolean {
  if ('all' in cond) {
    return cond.all.every((sub) => evalCondition(sub, state));
  }
  if ('any' in cond) {
    return cond.any.some((sub) => evalCondition(sub, state));
  }
  if ('not' in cond) {
    return !evalCondition(cond.not, state);
  }
  if ('stat' in cond) {
    if (!state.run) return false;
    const actual = state.run.stats[cond.stat] ?? 0;
    return compareNumbers(actual, cond.op, cond.value);
  }
  if ('flag' in cond) {
    if (!state.run) return false;
    const actual = state.run.flags[cond.flag];
    if (cond.op === undefined) {
      return Boolean(actual);
    }
    return compareFlagValues(actual, cond.op, cond.value);
  }
  if ('identity' in cond) {
    if (!state.run) return false;
    const id = state.run.identity;
    if (cond.identity === 'sex') return id.sex === cond.is;
    if (cond.identity === 'age') return id.age === cond.is;
    if (cond.identity === 'flagColor') return (id.flagColor ?? 'none') === cond.is;
    return false;
  }
  if ('place' in cond) {
    return state.run?.placeId === cond.place;
  }
  if ('season' in cond) {
    return state.run?.season === cond.season;
  }
  if ('insight' in cond) {
    return state.meta.insights.includes(cond.insight);
  }
  if ('meta' in cond) {
    switch (cond.meta) {
      case 'ending':
        return Object.prototype.hasOwnProperty.call(state.meta.endings, cond.has);
      case 'badge':
        return state.meta.badges.includes(cond.has);
      case 'bird':
        return state.meta.birds.includes(cond.has);
      case 'place':
        return state.meta.places.includes(cond.has);
    }
  }
  return false;
}

export interface ApplyEffectsResult {
  readonly state: SaveData;
  readonly statDeltas: Readonly<Record<string, number>>;
  readonly unlockedBirds: readonly string[];
  readonly unlockedBadges: readonly string[];
  readonly unlockedPostcards: readonly string[];
  readonly unlockedInsights: readonly string[];
  readonly movedTo: string | null;
  readonly endedId: string | null;
}

function appendUnique(list: readonly string[], item: string): readonly string[] {
  return list.includes(item) ? list : [...list, item];
}

/** 顺序执行一组 Effect 算子，返回全新 SaveData 与完整变更摘要 */
export function applyEffects(
  effects: readonly Effect[],
  state: SaveData,
  pack: ContentPack,
  now: number,
): ApplyEffectsResult {
  let meta: MetaState = state.meta;
  let run: RunState | null = state.run;

  const statDeltas: Record<string, number> = {};
  const unlockedBirds: string[] = [];
  const unlockedBadges: string[] = [];
  const unlockedPostcards: string[] = [];
  const unlockedInsights: string[] = [];
  let movedTo: string | null = null;
  let endedId: string | null = null;

  for (const eff of effects) {
    if ('addStat' in eff) {
      if (!run) continue;
      const prev = run.stats[eff.addStat] ?? 0;
      const next = clampStat(eff.addStat, prev + eff.by, run.identity, pack.balance);
      const diff = next - prev;
      if (diff !== 0) {
        statDeltas[eff.addStat] = (statDeltas[eff.addStat] ?? 0) + diff;
      }
      run = {
        ...run,
        updatedAt: now,
        stats: { ...run.stats, [eff.addStat]: next },
      };
      continue;
    }

    if ('setStat' in eff) {
      if (!run) continue;
      const prev = run.stats[eff.setStat] ?? 0;
      const next = clampStat(eff.setStat, eff.to, run.identity, pack.balance);
      const diff = next - prev;
      if (diff !== 0) {
        statDeltas[eff.setStat] = (statDeltas[eff.setStat] ?? 0) + diff;
      }
      run = {
        ...run,
        updatedAt: now,
        stats: { ...run.stats, [eff.setStat]: next },
      };
      continue;
    }

    if ('setFlag' in eff) {
      if (!run) continue;
      run = {
        ...run,
        updatedAt: now,
        flags: { ...run.flags, [eff.setFlag]: eff.to },
      };
      continue;
    }

    if ('setLegFlag' in eff) {
      if (!run) continue;
      run = {
        ...run,
        updatedAt: now,
        identity: {
          ...run.identity,
          flagColor: eff.setLegFlag.color,
          flagCode: eff.setLegFlag.code ?? run.identity.flagCode,
        },
      };
      continue;
    }

    if ('setPlumage' in eff) {
      if (!run) continue;
      run = {
        ...run,
        updatedAt: now,
        plumage: eff.setPlumage,
      };
      continue;
    }

    if ('unlock' in eff) {
      switch (eff.unlock) {
        case 'bird':
          if (!meta.birds.includes(eff.id)) {
            meta = { ...meta, birds: [...meta.birds, eff.id] };
            unlockedBirds.push(eff.id);
          }
          break;
        case 'badge':
          if (!meta.badges.includes(eff.id)) {
            meta = { ...meta, badges: [...meta.badges, eff.id] };
            unlockedBadges.push(eff.id);
          }
          break;
        case 'postcard':
          if (!meta.postcards.includes(eff.id)) {
            meta = { ...meta, postcards: [...meta.postcards, eff.id] };
            unlockedPostcards.push(eff.id);
          }
          break;
        case 'insight':
          if (!meta.insights.includes(eff.id)) {
            meta = { ...meta, insights: [...meta.insights, eff.id] };
            unlockedInsights.push(eff.id);
          }
          break;
      }
      continue;
    }

    if ('moveTo' in eff) {
      if (!run) continue;
      const targetPlace = pack.places[eff.moveTo];
      if (!targetPlace) continue;
      movedTo = eff.moveTo;
      run = {
        ...run,
        updatedAt: now,
        placeId: eff.moveTo,
        season: eff.season ?? run.season,
        visitedPlaces: appendUnique(run.visitedPlaces, eff.moveTo),
      };
      meta = {
        ...meta,
        places: appendUnique(meta.places, eff.moveTo),
        readCitations: targetPlace.refs.reduce<readonly string[]>(
          (ids, ref) => appendUnique(ids, ref.citationId), meta.readCitations,
        ),
      };
      continue;
    }

    if ('log' in eff) {
      if (!run) continue;
      run = {
        ...run,
        updatedAt: now,
        memories: [
          ...run.memories,
          { placeId: run.placeId, text: eff.log, at: now },
        ],
      };
      continue;
    }

    if ('endRun' in eff) {
      if (!run) continue;
      endedId = eff.endRun;
      continue;
    }
  }

  return {
    state: {
      ...state,
      savedAt: now,
      meta,
      run,
    },
    statDeltas,
    unlockedBirds,
    unlockedBadges,
    unlockedPostcards,
    unlockedInsights,
    movedTo,
    endedId,
  };
}
