# 小勺，一路向南

《鸟类学导论》课程大作业：以勺嘴鹬及东亚—澳大利西亚迁飞区为主题的科普剧情网页游戏。玩家作为小勺的“远方朋友、后援团团长”，通过探索、答题和小挑战陪伴它南迁。

当前正式版采用 **TypeScript + Vite + 原生 DOM/SVG**，业务状态、静态内容和界面分层组织。现有内容包括第一站主线与支线、途中事件、56 道题、6 种图鉴鸟种、2 个小挑战和 3 个阶段结局。

> **正式游戏不是 `ui-kit/screens/01-home.html`。** 那是早期静态原型，旧入口已经移除。请按下面的方式启动。

## 立即游玩

### Windows 一键启动

1. 安装 [Node.js 22 或更高版本](https://nodejs.org/)。
2. 双击根目录的 **`启动游戏.bat`**。
3. 首次运行会自动安装依赖；随后浏览器打开游戏。若页面尚未就绪，等待两秒后刷新。
4. 关闭启动时出现的命令行窗口，即可停止本地服务。

### 命令行启动（Windows / macOS / Linux）

```bash
npm ci
npm run dev
```

终端显示地址后，打开 **http://localhost:5173/**。

不要将 Kimi Work 的预览地址 `localhost:7100` 写进协作文档或部署配置；它只是工具转发的预览地址，普通本地开发默认使用 `5173`。

## 怎么玩

- 首次进入可阅读背景简介，再选择小勺的性别、年龄和出身。
- 点击场景里发光的浅水洼、环志帐篷、白布围笼等物件推进剧情。
- 点击岸边老塍进入课堂；题库优先出现尚未作答的题。
- 右上罗盘打开迁飞海图，手账印章查看旅途、图鉴、小屋和存档。
- 背景与操作引导可在 **“野外手账 → 旅途 → 重看背景与操作引导”** 重新查看。

## 给协作者

详细教程见 **[使用与协作指南.md](./使用与协作指南.md)**，包含：

- 正式入口、目录职责和游玩方法；
- 如何修改文案、添加题目、剧情与图鉴；
- GitHub 分支协作流程；
- 科学事实、素材版权和提交前检查要求。

### 内容修改速查

| 要修改的内容 | 正式来源 |
| --- | --- |
| 题库 | `02-data/packs/sbs-eaaf/quizzes/station1.json` |
| 主线与支线剧情 | `02-data/packs/sbs-eaaf/stories/autumn.json`、`branches.json` |
| 途中事件 | `02-data/packs/sbs-eaaf/stories/transit.json` |
| 图鉴文案 | `02-data/packs/sbs-eaaf/birds.json` |
| 地点、航线、到站短片 | `02-data/packs/sbs-eaaf/places.json` |
| 科学事实统一口径 | `02-data/global/facts.json` |
| 引文 | `02-data/global/citations.json` |
| 主场景与图鉴勺嘴鹬立绘 | `ui-kit/svg/birds/sbs.svg` |

### 提交前检查

```bash
npm run check
npm test
npm run typecheck
npm run build
```

四条命令全部通过后再提交。生产构建输出在 `dist/`；`node_modules/`、`dist/`、本地审阅缓存和密钥文件均不应上传。

## 项目结构

```text
01-types/        类型、条件与效果协议
02-data/         正式题库、剧情、图鉴、科学事实与数值（内容策划主入口）
03-backend/      不依赖 DOM 的规则、状态、存档和测试
04-frontend/     正式游戏界面；HTML 入口为 04-frontend/index.html
05-tools/        数据、剧情、科学和构建检查工具
ui-kit/          正式版复用的 Token、SVG、场景与明信片素材
_outlines/       顶层设计与联动文档
AGENTS.md        全仓施工与科学红线，开工前必读
```

## 素材与许可

素材来源和艺术简化说明登记在 `ui-kit/ASSETS.md`。地图使用无国界自然地理表达，不绘制敏感争议边界。课程 PPT 仅作为知识点来源，不把整份课件或带水印提案图作为游戏素材上传。

项目目前未添加开源许可证。公开仓库不等于授权他人自由复制；若希望他人再使用代码或素材，请团队确认第三方素材许可后，再共同选择并添加 `LICENSE`。
