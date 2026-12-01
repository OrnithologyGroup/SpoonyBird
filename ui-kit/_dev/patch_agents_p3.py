# -*- coding: utf-8 -*-
"""patch_agents_p3.py · AGENTS.md 的 A7 从「待办」改成「P3 已完成」，
   并把 _app.js 的契约写进去，方便 A 岗对接。"""
import io

p = r"D:\小勺一路向南\ui-kit\AGENTS.md"
s = io.open(p, encoding="utf-8").read()

old = """剩余（P3，交给 A 联调时按此顺序）：
1. 角色四态接动画：idle 呼吸 → 点击 eat → 出行 fly → 事件 trapped
2. `scene__art` 换成 `<picture>` 支持三站切换 + 预加载
3. 食物气泡位置由数据注入（现在硬编码在 CSS `.bub-a/b/c`）"""

new = """**P3 已完成（2026-12-01）**，实现集中在 `screens/_app.js`（无框架、无构建）：
1. 角色四态：`.scene__actor[data-quill]` 驱动，idle 呼吸 / eat 啄食 / fly 漂浮 / trapped 挣扎，
   动画写在 `_shell.css` 第 15 节，时长集中看 `:root` 的 `--mo-*`。
2. 换站：`App.setStation(n)` 先 fly 再交叉淡入新图；三张场景进入时 `preload()` 预拉；
   `.phone[data-station]` 同步站点色（场景底、地图色条跟着变）。
3. 气泡：落点来自 `_app.js` 的 `FEED`（百分比，相对 `.scene`），注入 `--bx/--by`；
   CSS 里的 `.bub-a/b/c` 只在没跑脚本时兜底。

联调入口（给 A 岗，直接当测试用）：
| URL / 操作 | 效果 |
|---|---|
| `01-home.html?station=2` | 直接落在第 2 站（`?station=3` 同理） |
| `01-home.html?quill=trapped` | 直接进事件态，4 秒后回 idle |
| 点场景空白 | 收菜一次（+1~3 食物、飘字、HUD 弹跳、eat 动作） |
| 点气泡 | 吃掉这一处，表情吃、2.4 秒后补一个新气泡 |
| 键盘 `1/2/3` | 换站；`空格` 收菜；`T` 触发 trapped |
| `02-map` 的「出发」 | 把 `data-depart` 写进存档再回主页，落点即新站 |

对外 API：`App.state` / `setQuill(name,ms)` / `collect()` / `setStation(n)` /
`applyStation(n,instant)` / `go(url,n)` / `reset()`。存档键 `spoonbill.state.v1`。"""

assert old in s, "A7 P3 段落没找到"
s = s.replace(old, new)

A7_ADD = """
### A7.1 还欠着的（下一轮 P4）
- 事件态的 `quill-trapped.svg` 还是 v4 旧版（长喙），要按当前母版重生成
- `quill-fly.svg` / `quill-eat.svg` 同样待重生成，与新母版保持同一张脸
- 02 地图的 6 站只做了前 3 站有图；4–6 站待补场景与缩略图
- 答题 / 图鉴两屏的交互（选项判定、解锁动画）还没接 `_app.js`
"""

if "A7.1 还欠着的" not in s:
    s = s.replace("### A8 参考图管理", A7_ADD.strip() + "\n\n### A8 参考图管理")

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("AGENTS A7 updated")
