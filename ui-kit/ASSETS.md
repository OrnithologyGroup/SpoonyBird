# 素材台账 · ASSETS.md

所有对外交付的位图素材登记在此。**没登记 = 不能用**（AGENTS.md C11：版权可溯源）。

## 规矩

1. 一条素材一行，写清来源、日期、尺寸、体积。
2 . 同一套素材必须**同源同风格**——明信片六张同一模型同一套提示词模板，只换场景描述。
3. 边框、圆角、阴影**不烧进图片**，一律由 CSS 加。这样换边框不用重出图。
4. 单张超过 300KB 必须压缩；超过 500KB 直接退回重压。
5. 生成图一律放在 `raw/` 子目录留档，`postcards/` 下只放处理过的交付版。

## 明信片（P2-T5）

| 文件 | 站点 | 尺寸 | 体积 | 来源 | 生成日期 |
|---|---|---|---|---|---|
| `postcards/01-chukotka.jpg` | ① 楚科奇苔原 | 820×1024 | 184KB | AI 生成 · seedream 5.5 | 2026-11-30 |
| `postcards/02-yalu.jpg` | ② 鸭绿江口 | 820×1024 | 181KB | AI 生成 · seedream 5.5 | 2026-11-30 |
| `postcards/03-tiaozini.jpg` | ③ 条子泥 | 820×1024 | 211KB | AI 生成 · seedream 5.5 | 2026-11-30 |
| `postcards/04-huanan.jpg` | ④ 华南 | 820×1024 | 226KB | AI 生成 · seedream 5.5 | 2026-11-30 |
| `postcards/05-thaigulf.jpg` | ⑤ 泰国湾 | 820×1024 | 163KB | AI 生成 · seedream 5.5 | 2026-11-30 |
| `postcards/06-mottama.jpg` | ⑥ 莫塔马湾 | 820×1024 | 179KB | AI 生成 · seedream 5.5 | 2026-11-30 |

**共用风格锁**（六张唯一允许的差异是「画面」那一段）：

```
扁平矢量插画风格的游戏明信片，厚实的暖棕描边，配色限定米白、锈红、沙黄、灰绿、海青，
轻微纸纹颗粒，绘本感，无文字无水印。画面：{场景}。竖版构图，天空占上三分之一。
```

**处理流程**：`raw/*.png` → `_dev/make_postcards.py`（居中裁 4:5 → 820×1024 → JPEG q86 → 去元数据）→ `postcards/*.jpg`。

**替换方法**：换图只换 `postcards/0X-*.jpg`，文件名与 4:5 比例不变，界面不会跳版。
**版权说明**：本组为课程作业内部使用，由 AI 生成，不含第三方素材；如对外发布需在游戏内标注「插画由 AI 生成」。

## 矢量素材（可无限缩放，不计入体积预算）

| 文件 | 用途 | 规格 |
|---|---|---|
| `svg/quill-master.svg` | 小勺母版 | 200×200，部件 id 锁定 |
| `svg/quill-{fly,eat,trapped}.svg` | 三动作 | 由母版派生 |
| `svg/scenes/{chukotka,yalu,tiaozini}.svg` | 三站场景 | 390×700，三层可独立替换 |
| `svg/map.svg` | 南迁之路卷轴 | 390×700，六站三态 |
| `svg/icons/*.svg` | 15 个图标 | 24×24，描边 2，无文字 |

## 待补

- 图鉴六鸟插画（P3）：格式同明信片，1:1，另开一节登记
- 徽章 6 枚（P3）
- 音效与 BGM（若 W5 有余量）

---

## v0.5 新增素材（2026-11-30）

### scenes/ 三站场景背景（AI 整张）
| 文件 | 站点 | 尺寸 | 大小 |
|---|---|---|---|
| `scenes/01-chukotka.jpg` | 楚科奇苔原 | 780×1387 | 169 KB |
| `scenes/02-tiaozini.jpg` | 条子泥沙洲 | 780×1387 | 161 KB |
| `scenes/03-yalu.jpg` | 鸭绿江口 | 780×1387 | 218 KB |

- 生成：seedream 5.5，提示词见下；原图 `scenes/bg-0N-*-raw.png` 保留可重切
- 版权：AI 生成，团队自有，无第三方素材
- 替换：同名覆盖即可，保持 9:16 与「中央留白」

**提示词模板（改站只改括号里的词）**
> 竖屏 9:16 扁平卡通插画，儿童科普绘本风格，画面里没有任何文字。〔站点气候与时段〕，
> 天空〔色板〕，〔太阳位置与形态〕，〔云〕；中景〔地形〕；
> 前景大面积〔地面材质与颜色〕，点缀〔植被与动物道具〕；
> 画面底部一条〔水带〕。全部饱和平涂，没有黑色描边，边缘圆润手绘感，
> 构图留出中间空白给角色站立。

### svg/birds/silhouette.svg
未解锁鸟种的通用剪影（120×120）。图鉴里所有空槽都用它，
满足「未解锁不画问号、给剪影」。换具体鸟种：复制此文件改 path。

### 角色母版
`svg/quill-master.svg` v6 —— 梨形蛋身 + 锈红大帽 + 竖垂勺喙。
派生：`quill-fly.svg` / `quill-eat.svg` / `quill-trapped.svg`（同部件 id）。

## v0.5 收尾增补（P2 完成态）
| 资产 | 路径 | 来源 / 改法 |
| --- | --- | --- |
| 飞行 / 进食侧视 v4 | `svg/quill-fly.svg` `svg/quill-eat.svg` | 手绘矢量，母版同族色与描边 2.6；eat 的 `g-ground` 整组可删 |
| 导师老塍立绘 | `svg/tutor-chen.svg` | 手绘矢量；部件 g-shadow/g-leg/g-body/g-belly/g-cap/g-cheek/g-eye/g-glasses/g-bill；眼镜可整组删 |
| 分鸟种剪影 ×4 | `svg/birds/great_knot.svg` 等 | `_dev/make_birds.py` 参数化生成，改 REGISTRY 重跑；通用占位仍为 `silhouette.svg` |
| 冷知识卡样式 | `screens/_shell.css` `.quiz-tip` | 文案键 `quiz.tip`，图标复用 `icons/quiz.svg` |
| 收尾补丁脚本 | `_dev/patch_quiz.py` `_dev/make_birds.py` | 批量改 HTML/CSS 一律走 Python，勿在 PowerShell 拼引号替换 |
版权：以上全部自绘矢量，无外部素材；AI 背景三张见上表 v0.5 节。

- `UI提案/` 参考图：仅本地风格锚点，不入仓库（gitignore 忽略）；仓库内风格依据以 `AGENTS.md` 附录 A 为准。
