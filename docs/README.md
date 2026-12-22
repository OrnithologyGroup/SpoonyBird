# 《小勺，一路向南》项目文档

## 开发与内容维护

- [使用与协作指南](使用与协作指南.md)涵盖本地运行、存档、内容编辑、测试与提交流程。
- [游戏文案总索引](游戏文案总索引.md)保留历史审阅快照，可按剧情 ID 和字段名检索。游戏实际读取 [src/data](../src/data/)。
- [科学内容审查总表](design/scientific_review_sheet.md)供课程审阅，运行 `npm run export:review` 可按当前数据重新导出。
- [素材台账](../ui-kit/ASSETS.md)记录来源、授权与美术简化说明。

## 设计与分工

| 主题 | 文档 |
| --- | --- |
| 初期立项 | [游戏设计说明文档与分工方案（Word）](小勺一路向南_游戏设计说明文档与分工方案.docx) |
| 总体设计与代码结构 | [总体功能与系统架构](design/v0-0_overall_functions.md) |
| 角色、路线、分支和结局 | [剧情设计](design/v0-1/v0-1_01_plots.md) |
| 小挑战与数值 | [玩法设计](design/v0-1/v0-1_02_games.md) |
| 地点、地图与短片 | [场景设计](design/v0-1/v0-1_03_scenarios.md) |
| 状态、数据与接口 | [类型系统](design/v0-1/v0-1_04_type_system.md) |
| 风格、交互与素材 | [视觉方案](design/v0-1/v0-1_05_aesthetics.md) |

设计分册涵盖后续章节，当前可玩的内容见[项目首页](../README.md)。

## 历史原件

[重构前的仓库](https://github.com/OrnithologyGroup/SpoonyBird/tree/4c0b96bf9d85ccb33dd4c8cc96b526a0a471ed1b)保留了全部 16 份原件及当时的目录结构，包括[六份设计文档与科学审查表](https://github.com/OrnithologyGroup/SpoonyBird/tree/4c0b96bf9d85ccb33dd4c8cc96b526a0a471ed1b/_outlines)。当前版本保留了 Word 原件，[素材台账](../ui-kit/ASSETS.md)和[组件契约](../ui-kit/CONTRACT.md)随界面迭代更新。

在包含该提交的仓库根目录运行以下命令，可一次导出全部原件。

```sh
git archive --format=zip -o ../SpoonyBird-docs-4c0b96b.zip 4c0b96bf9d85ccb33dd4c8cc96b526a0a471ed1b -- "*.md" "*.docx"
```
