/**
 * 05-tools/check-data.ts
 * 静态数据完整性与引文闭环校验工具。
 */

import type { Effect, Ref } from '../01-types/index.ts';
import { loadPack } from '../03-backend/core/loader.ts';

const errors: string[] = [];

function assertCond(ok: boolean, msg: string): void {
  if (!ok) errors.push(msg);
}

const pack = loadPack('sbs-eaaf');

// 1. 校验 facts.json 引文闭环
for (const [key, fact] of Object.entries(pack.facts)) {
  assertCond(
    Boolean(pack.citations[fact.citationId]),
    `[facts] "${key}" 引用了不存在的 citationId: "${fact.citationId}"`,
  );
}

// 2. 校验全局无残留未解析 {{fact.*}} 模板
const rawDump = JSON.stringify({
  places: pack.places,
  stories: pack.stories,
  minigames: pack.minigames,
  quizzes: pack.quizzes,
  birds: pack.birds,
  endings: pack.endings,
  badges: pack.badges,
});
const unresolved = rawDump.match(/\{\{fact\.[^}]+\}\}/g);
assertCond(!unresolved, `[facts] 存在未解析的事实占位符: ${unresolved?.join(', ') ?? ''}`);

// 3. 通用 refs 校验函数
function checkRefs(entityLabel: string, refs: readonly Ref[]): void {
  assertCond(refs.length > 0, `[refs] ${entityLabel} 缺少权威参考文献挂载`);
  for (const r of refs) {
    assertCond(
      Boolean(pack.citations[r.citationId]),
      `[refs] ${entityLabel} 引用了不存在的 citationId: "${r.citationId}"`,
    );
  }
}

function checkEffects(owner: string, effects: readonly Effect[]): void {
  for (const eff of effects) {
    if ('unlock' in eff) {
      if (eff.unlock === 'bird') {
        assertCond(Boolean(pack.birds[eff.id]), `[effect] ${owner} 解锁了不存在的鸟种: "${eff.id}"`);
      } else if (eff.unlock === 'badge') {
        assertCond(Boolean(pack.badges[eff.id]), `[effect] ${owner} 解锁了不存在的成就: "${eff.id}"`);
      }
    } else if ('moveTo' in eff) {
      assertCond(Boolean(pack.places[eff.moveTo]), `[effect] ${owner} moveTo 了不存在的地点: "${eff.moveTo}"`);
    } else if ('endRun' in eff) {
      assertCond(Boolean(pack.endings[eff.endRun]), `[effect] ${owner} endRun 了不存在的结局: "${eff.endRun}"`);
    }
  }
}

// 4. 校验 Places
for (const place of Object.values(pack.places)) {
  checkRefs(`Place(${place.id})`, place.refs);
  assertCond(Boolean(pack.stories[place.entryStoryId]), `[place] ${place.id} entryStoryId 不存在: "${place.entryStoryId}"`);
  for (const sid of [...place.mainStoryIds, ...place.branchStoryIds]) {
    assertCond(Boolean(pack.stories[sid]), `[place] ${place.id} 引用了不存在的剧情: "${sid}"`);
  }
  for (const bid of place.birdIds) {
    assertCond(Boolean(pack.birds[bid]), `[place] ${place.id} 引用了不存在的鸟种: "${bid}"`);
  }
  for (const route of place.routes) {
    assertCond(Boolean(pack.places[route.to]), `[route] ${route.id} 目标地点不存在: "${route.to}"`);
    if (route.driftTo) {
      assertCond(Boolean(pack.places[route.driftTo]), `[route] ${route.id} 偏航地点不存在: "${route.driftTo}"`);
    }
    checkEffects(`Route(${route.id})`, route.costs);
  }
  for (const frame of place.intro) {
    for (const hs of frame.hotspots) {
      if (hs.effects) checkEffects(`Hotspot(${hs.id})`, hs.effects);
    }
  }
}

// 5. 校验 Stories
for (const story of Object.values(pack.stories)) {
  checkRefs(`Story(${story.id})`, story.refs);
  assertCond(Boolean(pack.places[story.placeId]), `[story] ${story.id} placeId 不存在: "${story.placeId}"`);
  assertCond(story.choices.length > 0, `[story] ${story.id} 至少需要 1 个选项`);
  for (const choice of story.choices) {
    checkEffects(`Story(${story.id}).Choice(${choice.id})`, choice.effects);
    if (choice.miniGameId) {
      assertCond(Boolean(pack.minigames[choice.miniGameId]), `[choice] ${story.id}/${choice.id} 引用不存在的小挑战: "${choice.miniGameId}"`);
    }
    if (choice.nextStoryId) {
      assertCond(Boolean(pack.stories[choice.nextStoryId]), `[choice] ${story.id}/${choice.id} nextStoryId 不存在: "${choice.nextStoryId}"`);
    }
  }
}

// 6. 校验 MiniGames
for (const mg of Object.values(pack.minigames)) {
  checkRefs(`MiniGame(${mg.id})`, mg.refs);
  assertCond(Boolean(pack.places[mg.placeId]), `[minigame] ${mg.id} placeId 不存在: "${mg.placeId}"`);
  for (const o of mg.outcomes) {
    checkEffects(`MiniGame(${mg.id}).Outcome(${o.grade})`, o.effects);
    if (o.nextStoryId) {
      assertCond(Boolean(pack.stories[o.nextStoryId]), `[minigame] ${mg.id} nextStoryId 不存在: "${o.nextStoryId}"`);
    }
  }
}

// 7. 校验 Birds / Quizzes / Endings
for (const bird of Object.values(pack.birds)) checkRefs(`Bird(${bird.id})`, bird.refs);
for (const quiz of Object.values(pack.quizzes)) checkRefs(`Quiz(${quiz.id})`, quiz.refs);
for (const ending of Object.values(pack.endings)) checkRefs(`Ending(${ending.id})`, ending.refs);

if (errors.length > 0) {
  console.error(`❌ check-data 失败，共发现 ${errors.length} 处问题：`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `✅ check-data 通过：` +
  `${Object.keys(pack.places).length} 地点、` +
  `${Object.keys(pack.stories).length} 剧情、` +
  `${Object.keys(pack.minigames).length} 小挑战、` +
  `${Object.keys(pack.quizzes).length} 题、` +
  `${Object.keys(pack.birds).length} 鸟种、` +
  `${Object.keys(pack.endings).length} 结局、` +
  `${Object.keys(pack.citations).length} 权威引文全部校验闭环！`,
);
