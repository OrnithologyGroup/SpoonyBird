# 小勺，一路向南

[在线游玩](https://ornithologygroup.github.io/SpoonyBird/)

《鸟类学导论》课程小组制作的迁徙科普网页游戏。你是小勺，一只从楚科奇出发的勺嘴鹬。跟随鸟群飞到鸭绿江口，在条子泥等潮退、找食物，再穿过夜色飞向雷州半岛。独自穿雾可能偏航到萨哈林岛。

目前开放南迁上篇的前 4 个主站、8 项挑战和 8 段途中事件。旅途中可以解锁 7 种鸟类的图鉴，跟老塍挑战 63 道题。到雷州半岛后可以留下越冬，或随鸟群继续南飞，本章在这里结束。

## 本地运行

推荐使用 [Node.js 24](https://nodejs.org/)。在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的地址，默认是 [http://localhost:5173/](http://localhost:5173/)。Windows 用户安装 Node.js 后也可以双击 `启动游戏.bat`。

## 开始游玩

1. 点「开始迁徙」选择你的年龄和性别。选幼鸟后可以打开「人工孵育」，从白旗幼鸟的营地出发。
2. 在楚科奇短片里，点「调查」箭头或红签翻开笔记。每处调查只记一次，随时可以回看旁白。
3. 读完「迁徙手记」，跟着金色箭头去浅水洼。选「扫水觅食」，看清涟漪和石头后点「开始觅食」。沿着涟漪拖动，捉虫虾，避开石头。以后再点水洼就能啄虫，点贝壳吃东西补体脂。
4. 到帐篷找林博士。两圈重合时点「稳住心跳」，完成四轮后选脚旗。如果你已戴白旗，只需复测。点鸟群决定出发时间，再到地图上选航线。
5. 还可以去矮柳旁回望、到营地找阿白、跟老塍答题。手账的「旅途」页可以查看足迹、重看短片和玩法，「图鉴」收录遇见的鸟，「小屋」收藏徽章和结局。
6. 在鸭绿江口跟紧鸟浪，避开赶海的脚步。在条子泥找 720 高地落脚，穿过草丛。成鸟要等新飞羽长齐，幼鸟可以跟老塍练扫食。到了雷州半岛，沿暗处避开风机和玻璃。

浏览器会在本地自动保存进度。南迁上篇使用第 2 版存档，旧试玩版玩家需要开始新旅程。换设备前，可在「手账 → 档案 → 存档备份与恢复」复制存档，再到新设备导入。

## 开发

游戏使用 TypeScript、原生 DOM 和 SVG，全部逻辑在浏览器中运行。Vite 从 [index.html](index.html) 加载 [src/main.ts](src/main.ts)。「观察羽色」的入口是 [art/rig-showcase.html](art/rig-showcase.html)。

| 想改什么 | 从哪里开始 |
| --- | --- |
| 剧情、题库、图鉴、航线 | [src/data/packs/sbs-eaaf](src/data/packs/sbs-eaaf/) |
| 科学事实、引文和数值平衡 | [src/data/global](src/data/global/) |
| 迁徙规则、结算和存档 | [src/game](src/game/) · [共享类型](src/types/) |
| 界面和小游戏 | [src/ui](src/ui/) · [src/minigames](src/minigames/) |
| 场景渲染、插画和样式 | [src/assets](src/assets/) · [ui-kit](ui-kit/) |
| 检查脚本和测试 | [scripts](scripts/) · [tests](tests/) |

## 测试与构建

```sh
npm run check         # 校验数据引用、剧情连通性和科普规则
npm test              # 单元测试与游戏流程测试
npm run build         # TypeScript 类型检查并生成 dist/
npm run test:browser  # 用本机 Google Chrome 测试构建产物
npm run preview       # 本地试玩生产版本
```

[CI](.github/workflows/ci.yml) 在面向 `main` 的拉取请求和 `main` 的新提交上自动运行前四项检查。只有 `main` 通过全部检查后，才会将经过浏览器测试的 `dist/` 发布到 GitHub Pages。

更多信息见[使用与协作指南](docs/使用与协作指南.md)、[游戏设计文档](docs/)、[历史文案索引](docs/游戏文案总索引.md)和[素材来源与许可](ui-kit/ASSETS.md)。
