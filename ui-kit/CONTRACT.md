# CONTRACT.md · 组件契约（P0-T4）

> `AGENTS.md` §5 的展开版。A 与 B 的唯一接口文档，改动必须双方同步。
> 原则：**B 只渲染 props + 抛事件，A 拥有全部业务判断。**

---

## 正式游戏的界面边界

[正式游戏入口](../src/main.ts)管理场景、弹层和操作引导。场景右上角的地图、手账及场景中的老塍分别打开地图、手账和课堂。手账包含旅途、图鉴、小屋和档案。窄屏与桌面横屏共用同一组交互对象，布局由 [app.css](../src/ui/styles/app.css) 控制。弹层打开时，背景场景暂停接收输入。同一操作产生的剧情回应、成绩和解锁通知在 `UPDATED` 时一起显示。新弹层随操作打开时，反馈跟随对应的纸页。

[开局引导](../src/ui/overlays/onboarding.ts)在每次新旅程的到站短片后使用全屏模态遮罩，高亮目标与真实场景物件对齐。只有从手账重看时才能提前退出。翻页、重看和恢复引导进度均由界面管理，不派发游戏动作。

楚科奇短片用单行红签和「调查」箭头标记未读笔记。同一镜头保留场景和焦点，只在首次点击时派发 `INSPECT_HOTSPOT`。手账页签只替换正文，重复点击保留滚动位置与输入。`Visual.tide` 只控制水面，首餐后点浅水洼直接派发 `FORAGE_TAP`。

[南迁上篇](../src/ui/screens/home.ts)用 `TaskPinView.marker` 和 `prop` 显示短签与道具。手账按 `HomeView.canReplayIntro` 显示重看入口。场景按 `canReturnFromMicro` 显示自由返回入口。沿海挑战先展示预览，按“开始挑战”启动，暂离派发 `CANCEL_MINIGAME`，结算只派发一次 `FINISH_MINIGAME`。赶海支持方向键选格，空格或回车与点按共用落脚判定。`ForageGrid.steps` 指定步数上限。`Visual.mode` 选择绘本或像素绘制。玩家是小勺，界面叙事使用“你”，按钮采用简短动作。

盐田 `ForageGrid` 的 `storm` 模式保留方向键选格和点按。气压计不接受落脚。盐田失败时上报 `MiniGameResult.failure`，游戏层按实际失误和全局状态结算。巡护船 `RhythmBalance.patrol` 支持指针、空格、回车的按住与松开。取消手势不计鸣叫。两项挑战沿用预览、暂离与单次结算协议。

以下保留早期五屏原型的接口记录。正式游戏按 [GameAPI](../src/types/bridge.ts) 接收视图、发送动作，使用场景入口，无常驻底栏。

## 1. 根级结构

```
App
├─ <HudBar>          常驻，除 modal 外不遮挡
├─ <slot name="home">      当前站点场景 + 小勺 + 食物浮泡
├─ <slot name="traveling"> 飞行转场（覆盖全屏）
├─ <slot name="event">     <EventModal>
├─ <BottomNav>       四入口，顺序固定
└─ <ToastLayer>
```

任何时刻只有一个 slot 可见。切换由 A 的状态机决定，B 不做判断。

---

## 2. 组件 props

### HudBar
| prop | 类型 | 说明 |
|---|---|---|
| `food` | number | 食物数量，只显示不计算 |
| `foodIcon` | `'shrimp'\|'clam'` | 引擎按当前站给 |
| `onSettings` | fn | 抛事件 |

### SceneSlot
| prop | 类型 | 说明 |
|---|---|---|
| `stationId` | `1..6` | 决定场景与 accent 色 |
| `layers` | `{sky,far,near}` | 三层 SVG 资源 id；缺省用纯色降级 |
| `tide` | `'high'\|'low'` | 潮汐态，只影响水面动画 |
| `isAnimating` | boolean | 动画中禁止点击收菜 |

### Quill（小勺）
| prop | 类型 | 说明 |
|---|---|---|
| `pose` | `'idle'\|'fly'\|'eat'\|'trapped'` | 对应四个派生 SVG |
| `onPoseEnd` | fn | 一次性动作播完回调（如 eat） |

### BottomNav
| prop | 类型 | 说明 |
|---|---|---|
| `active` | `'home'\|'map'\|'cabin'\|'quiz'\|'atlas'\|null` | 主页为 null |
| `items` | `[{key,label,icon,href}]` | 顺序固定：depart / birding / quiz / cabin |

### EventModal
| prop | 类型 | 说明 |
|---|---|---|
| `type` | `'nature'\|'crisis'\|'warm'\|'egg'` | 决定图标与描边色 |
| `iconKey` | string | 图标资源 key |
| `title` / `body` | string | 正文 3—5 句 |
| `card` | `{conclusion,action}` \| null | 知识卡，结论 ≤40 字 |
| `onClose` | fn | 关闭后由 A 结算 |

### QuestionCard
| prop | 类型 | 说明 |
|---|---|---|
| `index` / `total` | number | 今日第几题 / 共几题 |
| `stem` | string | 题干 |
| `options` | `[{key:'A'..'D', text}]` | 固定四选一 |
| `picked` | `'A'..'D'\|null` | 已选 |
| `answer` | `'A'..'D'` | 正确答案（仅在 picked 非空后揭示） |
| `explain` | string | 解析 |
| `onPick(key)` / `onNext()` | fn | 抛事件 |

### AtlasGrid / PostcardWall / BadgeShelf
| prop | 类型 | 说明 |
|---|---|---|
| `items` | `[{id,name,art,unlocked}]` | `art` 为 SVG 或 png 路径 |
| `emptyStyle` | `'silhouette'` | 固定值，禁止问号占位（N6） |

---

## 3. 事件（B 抛，A 听）

| 事件 | 时机 | 负载 |
|---|---|---|
| `harvest:collect` | 点击滩涂 | `{count}` |
| `travel:start` | 点"出发" | `{from,to}` |
| `anim:end` | 飞行/收菜/弹窗动画结束 | `{name}` |
| `quiz:pick` | 选答案 | `{key}` |
| `quiz:next` | 下一题 | `{}` |
| `modal:close` | 关闭事件弹窗 | `{id}` |
| `nav:go` | 点导航 | `{key}` |

**硬约束**：B 不得读存档、不得算收益、不得判断资源是否足够。所有按钮的可用状态由 A 通过 `disabled` 传入。

---

## 4. B 需要 A 提供的数据（JSON 字段）

| 文件 | B 用到的字段 |
|---|---|
| `stations.json` | `id, name, accentKey, sceneId, unlocked, cost` |
| `events.json` | `id, type, stationId, iconKey, title, body, card{conclusion,action}` |
| `questions.json` | `id, stem, options[4], answer, explain, tag` |
| `birds.json` | `id, name, stationIds[], silhouette, coldFact` |
| `logs.json` | `id, stationId, title, body, postcardId` |
| `state.json` | `food, stationId, unlockedStations[], collected[], answeredToday` |

字段缺失时：B 输出 `OPEN:` 提问，**不得自造字段**（会污染 A 的 schema）。

---

## 5. 资源命名（B 交付物）

```
svg/quill-master.svg          母版
svg/quill-{idle,fly,eat,trapped}.svg
svg/scenes/{chukotka,yalu,tiaozini}.svg   三层 group: g-sky / g-far / g-near
svg/icons/{shrimp,clam,tide,wind,feather,book,gear,...}.svg
svg/map.svg
postcards/{stationId}-{slug}.png
```
