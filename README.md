# 小勺，一路向南

《鸟类学导论》课程小组制作的迁徙科普网页游戏。你会收到一只勺嘴鹬从楚科奇苔原寄来的日志，陪它在浅水洼觅食、接受环志，再根据风向和体力决定何时南飞。

当前可玩到第一章结局。跟随鸟群可抵达鸭绿江口，冒雾独飞则可能偏航到萨哈林岛。两条路线共有 8 段途中事件，旅途中还能解锁 6 种鸟类的图鉴，在老塍课堂挑战 56 道题。

## 本地运行

推荐使用 [Node.js 24](https://nodejs.org/)。在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的地址，默认是 [http://localhost:5173/](http://localhost:5173/)。Windows 用户安装 Node.js 后也可以双击 `启动游戏.bat`。

## 开始游玩

1. 选择小勺的年龄、性别和出身。白旗幼鸟会从孵育营地开始旅程。
2. 点击场景里的发光物件推进剧情。轻点左上角的地点印章可查看提示。
3. 到老塍课堂答题，积攒食物和体脂。完成出发前的任务后，点右上角罗盘选择航线。

浏览器会在本地自动保存进度。换设备前，可在「野外手账 → 档案」导出存档，再到新设备导入。

## 开发

游戏使用 TypeScript、原生 DOM 和 SVG，全部逻辑在浏览器中运行。Vite 从 [index.html](index.html) 加载 [src/main.ts](src/main.ts)。角色展示台的入口是 [art/rig-showcase.html](art/rig-showcase.html)。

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

[CI](.github/workflows/ci.yml) 在面向 `main` 的拉取请求和 `main` 的新提交上自动运行前四项检查。

更多信息见[使用与协作指南](docs/使用与协作指南.md)、[游戏设计文档](docs/)、[游戏文案索引](docs/游戏文案总索引.md)和[素材来源与许可](ui-kit/ASSETS.md)。
