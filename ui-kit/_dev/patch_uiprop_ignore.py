# -*- coding: utf-8 -*-
"""patch_uiprop_ignore.py · UI提案 移出跟踪：gitignore + 骨架/台账说明"""
import io

ROOT = r"D:\小勺一路向南"

p = ROOT + r"\.gitignore"
s = io.open(p, encoding="utf-8").read()
if "UI提案/" not in s:
    s = s.rstrip() + "\n\n# 风格锚点参考图：仅本地保留，不入仓库（带第三方水印）\nUI提案/\n"
    io.open(p, "w", encoding="utf-8", newline="\n").write(s)
    print(".gitignore += UI提案/")

p = ROOT + r"\ui-kit\AGENTS.md"
s = io.open(p, encoding="utf-8").read()
add = """
### A8 参考图管理
`UI提案/` 六张带水印提案图**仅作本地风格锚点，不入仓库**（`.gitignore` 整目录忽略；远端曾由网页提交删除，本地自 `1b222b8` 之后亦移出跟踪）。
风格决定已冻结在本附录 A4 比例锁与 A5 场景规范；锚点图缺失时按 A4/A5 复现，禁止回退 A6 已废弃画法。
"""
if "### A8" not in s:
    s = s.rstrip() + "\n" + add
    io.open(p, "w", encoding="utf-8", newline="\n").write(s)
    print("AGENTS.md += A8")

p = ROOT + r"\ui-kit\ASSETS.md"
s = io.open(p, encoding="utf-8").read()
add = """
- `UI提案/` 参考图：仅本地风格锚点，不入仓库（gitignore 忽略）；仓库内风格依据以 `AGENTS.md` 附录 A 为准。
"""
if "仅本地风格锚点，不入仓库" not in s:
    s = s.rstrip() + "\n" + add
    io.open(p, "w", encoding="utf-8", newline="\n").write(s)
    print("ASSETS.md += note")
