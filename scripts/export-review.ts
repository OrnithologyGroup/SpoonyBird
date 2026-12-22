/**
 * scripts/export-review.ts
 * 一键导出面向鸟类学授课教师的《科学内容审查总表》（docs/design/scientific_review_sheet.md）。
 */

import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPack } from '../src/game/core/loader.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, '../docs/design/scientific_review_sheet.md');

const pack = loadPack('sbs-eaaf');
const lines: string[] = [];

lines.push(`# 《小勺，一路向南》鸟类学科学内容审查总表`);
lines.push('');
lines.push(`> 本文档由 \`scripts/export-review.ts\` 自动从 \`src/data/\` 权威数据包导出，便于课程教师审阅所有核心数据、分类学命名、科普文案与 T1–T3 参考文献。`);
lines.push('');

lines.push('## 1. 全局锁定科学事实常量（`facts.json`）');
lines.push('');
lines.push('| 键名 | 权威口径 | 数据年份 | 对应引文 |');
lines.push('| :--- | :--- | :---: | :--- |');
for (const [k, f] of Object.entries(pack.facts)) {
  lines.push(`| \`${k}\` | ${f.value} | ${f.asOfYear} | \`${f.citationId}\` |`);
}
lines.push('');

lines.push('## 2. 物种分类与生态档案（`birds.json` × `taxonomy.json`）');
lines.push('');
lines.push('| 编号 | 中文名 | 拉丁学名 | IUCN | 食性标签 | 核心辨识与冷知识 | 引文 |');
lines.push('| :--- | :--- | :--- | :---: | :--- | :--- | :--- |');
for (const b of Object.values(pack.birds)) {
  const refs = b.refs.map((r) => `\`${r.citationId}\``).join(', ');
  lines.push(`| ${b.catalogNo} | ${b.cnName} | *${b.latinName}* | ${b.iucn} | ${b.diet.join(', ')} | ${b.coldFact} | ${refs} |`);
}
lines.push('');

lines.push('## 3. 站点风物与交互短片（`places.json`）');
lines.push('');
for (const p of Object.values(pack.places)) {
  lines.push(`### ${p.id} · ${p.name}（${p.enName}）`);
  lines.push(`- 定位：${p.subtitle}（坐标 ${p.coord[0]}°N, ${p.coord[1]}°E）`);
  lines.push(`- 引文：${p.refs.map((r) => `\`${r.citationId}\`${r.note ? `（${r.note}）` : ''}`).join('；')}`);
  for (const frame of p.intro) {
    lines.push(`  - [${frame.theme}] **${frame.title}**：${frame.text}`);
    for (const pin of frame.hotspots) lines.push(`    - **${pin.detailTitle}**：${pin.detailBody}`);
  }
  lines.push('');
}

lines.push('## 4. 剧情科普脚注与知识卡片（`stories`）');
lines.push('');
for (const s of Object.values(pack.stories)) {
  lines.push(`### ${s.id} · ${s.title}`);
  if (s.footnote) lines.push(`- **学术脚注**：${s.footnote}`);
  if (s.card) {
    lines.push(`- **科普结论**：${s.card.conclusion}`);
    lines.push(`- **公众行动**：${s.card.action}`);
  }
  lines.push(`- **引文**：${s.refs.map((r) => `\`${r.citationId}\``).join(', ')}`);
  lines.push('');
}

lines.push('## 5. 老塍小课堂题库核查（`quizzes`）');
lines.push('');
for (const q of Object.values(pack.quizzes)) {
  const ans = q.format.kind === 'boolean' ? (q.format.answer ? '正确' : '错误') : q.format.answer;
  lines.push(`- **${q.id}（${q.topicLabel}）**：${q.stem}`);
  lines.push(`  - 正确答案：**${ans}**；解析：${q.explain}`);
  lines.push(`  - 引文：${q.refs.map((r) => `\`${r.citationId}\``).join(', ')}`);
}
lines.push('');

lines.push('## 6. 参考文献清单（`citations.json`）');
lines.push('');
for (const c of Object.values(pack.citations)) {
  lines.push(`- \`[${c.tier}] ${c.id}\`：${c.authors} (${c.year}). *${c.title}*. ${c.publisher}.${c.url ? ` ${c.url}` : ''}`);
}
lines.push('');

writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`✅ export-review 完成：已生成审查总表 ${outPath}`);
