# 小勺，一路向南 · 前端原型（B 岗）

竖屏网页游戏原型，390×844。无框架、无构建，纯 HTML + CSS + 一个 `_app.js`。
内容：勺嘴鹬沿东亚—澳大利西亚迁飞区南迁，六站、收菜、答题、图鉴、明信片。

---

## 1. 怎么跑

**双击 `serve.bat`**（需要装了 Python）。它会：

1. 在本目录起一个静态服务器 `http://127.0.0.1:8765`；
2. 自动打开主页 `screens/01-home.html`。

关掉那个黑窗口就是关服务器。

> 为什么不直接双击 html：`file://` 下部分浏览器（含 Chrome 的隐私模式）会禁用
> `localStorage`，存档（食物 / 明信片 / 图鉴）会静默失效。走 http 一定正常。

没装 Python 的话，任何静态服务器都行，例如 `npx serve .`，根目录必须是本目录
（因为页面里写的是 `../svg/…`、`../scenes/…` 这种相对路径）。

---

## 2. 五个屏

| 文件 | 屏 | 主要交互 |
|---|---|---|
| `screens/01-home.html` | 收菜主页 | 点滩涂/气泡收菜、四态角色、设置抽屉 |
| `screens/02-map.html` | 迁飞地图 | 六站进度、出发扣食物 |
| `screens/03-cabin.html` | 小屋 | 明信片墙、徽章架、图鉴计数 |
| `screens/04-quiz.html` | 老塍的小课堂 | 每日三题、判对错、解锁图鉴 |
| `screens/05-atlas.html` | 滩涂图鉴 | 12 种鸟、筛选、出门观鸟 |

`_template.html` 是空白屏骨架，加新屏时复制它。

---

## 3. 目录

```
ui-kit/
├─ serve.bat              本地预览（双击）
├─ tokens.css             颜色 / 字号 / 间距 / 圆角 / 阴影 / 动效曲线
├─ screens/
│  ├─ _shell.css          版式与组件（按编号分节，正文有注释）
│  ├─ _app.js             数据 + 状态 + 时序（唯一 JS）
│  └─ 01…05-*.html        五屏
├─ svg/
│  ├─ quill-*.svg         小勺四态（生成物，勿手改）
│  ├─ tutor-chen.svg      老塍
│  ├─ icons/*.svg         15 个界面图标
│  └─ birds/*.svg         图鉴标本插画（4 + 7 + 剪影兜底）
├─ scenes/*.jpg           六站场景 780×1387
├─ postcards/*.jpg        六张明信片 4:5
├─ preview/*.png          交差用的对照图
└─ _dev/*.py              资产生成器与补丁脚本（产物都在上面几处）
```

---

## 4. 怎么换东西（都不动结构）

**颜色 / 线宽 / 字号** → `tokens.css`。描边粗细、纸面色阶、站点色全在里面。
**场景图** → 直接替换 `scenes/01…06-*.jpg`，尺寸保持 780×1387。
**明信片** → 替换 `postcards/*.jpg`，4:5。
**图标** → `svg/icons/*.svg`，统一 24×24 视框、`currentColor` 不上色（双色填充版）。
**小勺四态** → 改 `_dev/make_quill.py` 的 `BODY / BILL / CAP_WAVE` 或 `STATES`，跑一遍：
```powershell
python ui-kit\_dev\make_quill.py
```
四个 `quill-*.svg` 会一起更新，脸不会各画各的。
**图鉴鸟** → 改 `_dev/make_bird_art.py` 的 `SPECIES`，跑：
```powershell
python ui-kit\_dev\make_bird_art.py
```
**图标** → `_dev/make_icons.py`，同理。

> 硬性工艺参数见 `AGENTS.md` 附录 A9（描边 1.4/2.2、角色 2.4、图标 1.6）。
> 别把描边加粗回去，会退回“儿童贴纸”那种观感。

---

## 5. 数据都在这五张表里（`screens/_app.js` 顶部）

| 表 | 管什么 |
|---|---|
| `STATIONS` | 六个站点：站号、中英文名、场景图、明信片、缩略语 |
| `FEED` | 三种食物气泡的图标与落点（百分比，相对场景盒） |
| `CONFIG` | 数值：起始食物、收菜范围、各动作时长、观鸟/出发花费、存档键 |
| `QUIZ` | 题库：题干、四选项、正确答案 key、解析、冷知识、答对解锁哪只鸟 |
| `BIRDS` | 图鉴 12 种：编号、中名、拉丁名、插画、出现站点 `st[]` |
| `BADGES` | 六枚徽章，每枚一个 `test(state)` 判定函数 |

改名、加题、加鸟、调数值，只动这些表，页面会自动跟着变。

---

## 6. 对外 API（`window.App`）

```js
App.state                  // 当前状态（只读用）
App.setQuill(name, ms)     // idle / eat / fly / trapped
App.collect(el?)           // 收一次菜
App.setStation(n)          // 换站（带 fly 过渡）
App.depart(url, n)         // 出发：先扣食物再跳
App.answer(key)            // 答题判定
App.unlock(id)             // 解锁图鉴
App.reset()                // 清存档
```

存档键 `spoonbill.state.v1`，存食物、站点、已解锁图鉴、今日答题进度、累计收菜、已弹过的徽章。

---

## 7. 联调地址（截图 / 验收用，不用手点）

| URL | 效果 |
|---|---|
| `01-home.html?station=4` | 直接落在第 4 站 |
| `01-home.html?quill=trapped` | 直接看受困态，4 秒后回 idle |
| `01-home.html?settings=1` | 直接拉开设置抽屉 |
| `02-map.html?station=3` | 看 2 done / 1 current / 3 locked 的地图 |
| `02-map.html?station=3&depart=4&dry=1` | 只跑扣费逻辑不跳页，结果写在 dock 文案里 |
| `04-quiz.html?pick=A` | 自动按 A 判一次 |
| `05-atlas.html?unlock=all` | 全图鉴解锁（只影响本页） |
| `05-atlas.html?filter=here` | 直接落到「本站」筛选 |
| `05-atlas.html?birding=1` | 自动点一次出门观鸟 |
| 键盘 `1–6` / `空格` / `T` / `Esc` | 换站 / 收菜 / 事件态 / 关抽屉 |

---

## 8. 还没做的（B 能做的都做完了，剩下需要别岗拍板）

1. **受困态的触发条件**：`quill-trapped.svg` 和动画都好了，但“什么时候被网缠住”属于玩法设计，
   现在只有 `?quill=trapped` 和键盘 `T` 两个联调入口，没有正式触发点。
2. **音效**：没有音频素材，`_app.js` 里也没留音频钩子。
3. **第 6 站之后**：现在是终点，到达后没有结算/通关页。
4. **内容量**：题库 7 题、图鉴 12 种、明信片 6 张。加内容只需改表，不用改代码。
5. **真机适配**：按 390×844 设计，`.phone` 高度是 `min(844px, 100vh - 56px)`；
   更窄的屏（<360）没专门压过版式。

---

## 9. 重新生成对照图

```powershell
# 五屏总览（先按 AGENTS.md 的命令截 fin-01..05.png 到 %TEMP%）
python ui-kit\_dev\make_sheet.py
# 新增三站场景
python ui-kit\_dev\make_scene_sheet.py
# P4 交互四连图（先截 p4-*.png 到 %TEMP%）
python ui-kit\_dev\make_p4_sheet.py
```
