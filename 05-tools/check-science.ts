/**
 * 05-tools/check-science.ts
 * 鸟类学科学底线校验工具：
 * 1) 物种学名 / 中文名 / IUCN 与 taxonomy.json 严格核对；
 * 2) 食性白名单校验（杜绝森林落果/面包等失真食性）；
 * 3) 正文与解析禁忌表述扫描（跳过题库干扰选项）；
 * 4) 艺术调性红线：离别/死亡结局禁止使用 playful pixel 渲染模式。
 */

import { loadPack } from '../03-backend/core/loader.ts';

const ALLOWED_DIETS = new Set([
  'tundra_insect_larvae',
  'crustacean',
  'polychaete',
  'intertidal_biofilm',
  'bivalve',
  'mollusc',
  'small_fish',
  'amphipod',
  'marine_invertebrates',
  'bird_chicks_and_eggs',
  'lemmings',
  'kleptoparasitism',
  'carcasses',
]);

const BANNED_SCIENCE_PHRASES: readonly { readonly re: RegExp; readonly reason: string }[] = [
  { re: /全球唯一长着勺子|全世界唯一长着勺子/g, reason: '琵鹭/琵嘴鸭亦具勺状喙，应精确表述为“唯一具铲状喙的鹬科鸟类”' },
  { re: /(?<!误写成|并非|不是)往返\s*8[,，]?000\s*公里/g, reason: '勺嘴鹬 8,000 公里为单程距离，年往返约 16,000 公里' },
  { re: /落果|坚果|喂面包/g, reason: '勺嘴鹬为湿生/潮间带底栖动物与生物膜食性，禁写落果/坚果/面包' },
  { re: /11[,，]?000\s*公里/g, reason: '斑尾塍鹬已刷新 13,560 公里（11 天 1 小时）吉尼斯纪录' },
  { re: /雌雄异色|只有雄鸟.*繁殖羽/g, reason: '勺嘴鹬雌雄繁殖羽同型，不存在雌雄显著异色' },
];

const pack = loadPack('sbs-eaaf');
const errors: string[] = [];

// 1. 物种分类与 IUCN 核对
for (const bird of Object.values(pack.birds)) {
  const taxon = pack.taxonomy[bird.id];
  if (!taxon) {
    errors.push(`[taxonomy] 鸟种 "${bird.id}" 未录入 global/taxonomy.json 白名单`);
    continue;
  }
  if (bird.cnName !== taxon.cnName) {
    errors.push(`[taxonomy] "${bird.id}" 中文名不一致: "${bird.cnName}" vs "${taxon.cnName}"`);
  }
  if (bird.latinName !== taxon.latinName) {
    errors.push(`[taxonomy] "${bird.id}" 拉丁学名不一致: "${bird.latinName}" vs "${taxon.latinName}"`);
  }
  if (bird.iucn !== taxon.iucn) {
    errors.push(`[taxonomy] "${bird.id}" IUCN 受威胁等级不一致: "${bird.iucn}" vs "${taxon.iucn}"`);
  }
  for (const d of bird.diet) {
    if (!ALLOWED_DIETS.has(d)) {
      errors.push(`[diet] 鸟种 "${bird.id}" 包含白名单外食性: "${d}"`);
    }
  }
}

for (const place of Object.values(pack.places)) {
  for (const f of place.foods) {
    if (!ALLOWED_DIETS.has(f)) {
      errors.push(`[diet] 地点 "${place.id}" 包含白名单外食物: "${f}"`);
    }
  }
}

// 2. 正文禁忌科学错误扫描（不扫描题库错误干扰项 options，避免误报）
const checkedTexts: { readonly label: string; readonly text: string }[] = [];

for (const place of Object.values(pack.places)) {
  for (const frame of place.intro) {
    checkedTexts.push({ label: `Place(${place.id}).Intro(${frame.title})`, text: `${frame.title} ${frame.text}` });
    for (const hs of frame.hotspots) {
      checkedTexts.push({ label: `Hotspot(${hs.id})`, text: `${hs.detailTitle} ${hs.detailBody}` });
    }
  }
}
for (const story of Object.values(pack.stories)) {
  checkedTexts.push({
    label: `Story(${story.id})`,
    text: `${story.title} ${story.body} ${story.footnote ?? ''} ${story.card?.conclusion ?? ''} ${story.card?.action ?? ''}`,
  });
  for (const c of story.choices) {
    checkedTexts.push({ label: `Story(${story.id}).Choice(${c.id})`, text: `${c.label} ${c.outcome}` });
  }
}
for (const quiz of Object.values(pack.quizzes)) {
  checkedTexts.push({ label: `Quiz(${quiz.id}).explain`, text: `${quiz.stem} ${quiz.explain} ${quiz.tip ?? ''}` });
}
for (const bird of Object.values(pack.birds)) {
  checkedTexts.push({ label: `Bird(${bird.id})`, text: `${bird.traits.join(' ')} ${bird.coldFact}` });
}
for (const ending of Object.values(pack.endings)) {
  checkedTexts.push({ label: `Ending(${ending.id})`, text: `${ending.title} ${ending.epilogue} ${ending.hope}` });
  // 3. 艺术调性红线：离别/死亡结局不得采用像素画风
  if (ending.tone === 'mortality' && ending.visual.mode === 'pixel') {
    errors.push(`[art-rule] 离别结局 "${ending.id}" 不允许使用 pixel 风格，必须保持 storybook 庄重氛围`);
  }
}

for (const item of checkedTexts) {
  for (const rule of BANNED_SCIENCE_PHRASES) {
    rule.re.lastIndex = 0;
    if (rule.re.test(item.text)) {
      errors.push(`[science] ${item.label} 命中科学红线 (${rule.reason})`);
    }
  }
}

if (errors.length > 0) {
  console.error(`❌ check-science 失败，共发现 ${errors.length} 处科学或调性红线问题：`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `✅ check-science 通过：${Object.keys(pack.birds).length} 物种分类/IUCN/食性零偏差、` +
  `${checkedTexts.length} 段科普文案零硬伤、画风红线全部合规！`,
);
