/**
 * 05-tools/check-story.ts
 * 剧情与地理图谱可达性检测（BFS）：排查孤立站点、不可达剧情、死路与不可达结局。
 */

import { loadPack } from '../03-backend/core/loader.ts';

const pack = loadPack('sbs-eaaf');
const errors: string[] = [];

const visitedPlaces = new Set<string>();
const visitedStories = new Set<string>();
const visitedMiniGames = new Set<string>();
const reachedEndings = new Set<string>();

const placeQueue: string[] = [
  pack.manifest.startPlaceId,
  pack.manifest.headstartStartPlaceId,
];

function visitStory(storyId: string): void {
  if (visitedStories.has(storyId)) return;
  const story = pack.stories[storyId];
  if (!story) {
    errors.push(`发现悬空剧情引用: "${storyId}"`);
    return;
  }
  visitedStories.add(storyId);

  for (const choice of story.choices) {
    for (const eff of choice.effects) {
      if ('moveTo' in eff && !visitedPlaces.has(eff.moveTo)) {
        placeQueue.push(eff.moveTo);
      }
      if ('endRun' in eff) {
        reachedEndings.add(eff.endRun);
      }
    }
    if (choice.miniGameId) {
      const mg = pack.minigames[choice.miniGameId];
      if (mg) {
        visitedMiniGames.add(mg.id);
        for (const o of mg.outcomes) {
          for (const eff of o.effects) {
            if ('moveTo' in eff && !visitedPlaces.has(eff.moveTo)) {
              placeQueue.push(eff.moveTo);
            }
            if ('endRun' in eff) {
              reachedEndings.add(eff.endRun);
            }
          }
          if (o.nextStoryId) visitStory(o.nextStoryId);
        }
      }
    }
    if (choice.nextStoryId) {
      visitStory(choice.nextStoryId);
    }
  }
}

while (placeQueue.length > 0) {
  const pid = placeQueue.shift()!;
  if (visitedPlaces.has(pid)) continue;
  const place = pack.places[pid];
  if (!place) {
    errors.push(`发现悬空地点引用: "${pid}"`);
    continue;
  }
  visitedPlaces.add(pid);

  // 关联微场景
  for (const candidate of Object.values(pack.places)) {
    if (candidate.kind === 'micro' && candidate.parentId === pid && !visitedPlaces.has(candidate.id)) {
      placeQueue.push(candidate.id);
    }
  }
  if (place.parentId && !visitedPlaces.has(place.parentId)) {
    placeQueue.push(place.parentId);
  }

  // 站内剧情可由地点进入。途中事件必须有可到达该站的航线。
  visitStory(place.entryStoryId);
  for (const sid of [...place.mainStoryIds, ...place.branchStoryIds]) {
    visitStory(sid);
  }

  // 出站航线与偏航边
  for (const route of place.routes) {
    if (!visitedPlaces.has(route.to)) placeQueue.push(route.to);
    if (route.driftTo && !visitedPlaces.has(route.driftTo)) placeQueue.push(route.driftTo);
    for (const story of Object.values(pack.stories)) {
      if (story.role === 'transit' && (story.placeId === route.to || story.placeId === route.driftTo)) {
        visitStory(story.id);
      }
    }
    if (route.transitStoryId) {
      const pinned = pack.stories[route.transitStoryId];
      if (pinned?.role !== 'transit' || (pinned.placeId !== route.to && pinned.placeId !== route.driftTo)) {
        errors.push(`航线 ${route.id} 的指定途中事件无效或地点不匹配: ${route.transitStoryId}`);
      }
    }
  }
}

for (const pid of Object.keys(pack.places)) {
  if (!visitedPlaces.has(pid)) errors.push(`不可达地点: "${pid}"`);
}
for (const sid of Object.keys(pack.stories)) {
  if (!visitedStories.has(sid)) errors.push(`不可达剧情: "${sid}"`);
}
for (const mid of Object.keys(pack.minigames)) {
  if (!visitedMiniGames.has(mid)) errors.push(`不可达小挑战: "${mid}"`);
}
for (const eid of Object.keys(pack.endings)) {
  if (!reachedEndings.has(eid)) errors.push(`不可达结局: "${eid}"`);
}

if (errors.length > 0) {
  console.error(`❌ check-story 失败，共发现 ${errors.length} 处可达性问题：`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `✅ check-story 通过：图谱全连通（${visitedPlaces.size}/${Object.keys(pack.places).length} 地点、` +
  `${visitedStories.size}/${Object.keys(pack.stories).length} 剧情、` +
  `${visitedMiniGames.size}/${Object.keys(pack.minigames).length} 小挑战、` +
  `${reachedEndings.size}/${Object.keys(pack.endings).length} 结局全部可达）！`,
);
