#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
sync_tokens.py — 把 tokens.css 的值同步进所有 SVG 的 var() 兜底值。

为什么需要它：
  SVG 以 <img src="..."> 方式引入时是独立文档，不继承页面的 CSS 变量，
  只会使用 var(--x, 兜底值) 里的兜底值。所以改了 tokens.css 之后，
  必须跑一次本脚本，SVG 才会跟着变。
  （将来组件把 SVG 内联进 DOM 后，变量会直接级联，本脚本仍可用于保持一致。）

用法：
  python ui-kit/_dev/sync_tokens.py            # 写入
  python ui-kit/_dev/sync_tokens.py --check    # 只报告差异，不写入

规则：
  · 只改 var() 的兜底值，不动路径、结构、id
  · tokens.css 里没定义的变量原样保留
  · 支持一层 var() 别名（--surface: var(--c-paper)）
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]          # ui-kit/
TOKENS = ROOT / "tokens.css"
SVG_DIR = ROOT / "svg"


def load_tokens():
    text = TOKENS.read_text(encoding="utf-8")
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    raw = dict(re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", text))
    raw = {k: v.strip() for k, v in raw.items()}

    def resolve(name, seen=None):
        seen = seen or set()
        if name in seen or name not in raw:
            return None
        seen.add(name)
        val = raw[name]
        m = re.fullmatch(r"var\((--[\w-]+)\)", val)
        if m:
            return resolve(m.group(1), seen)
        return val

    return {k: resolve(k) for k in raw if resolve(k)}


def sync(svg_text, tokens):
    out = []
    i = 0
    changed = []
    while True:
        j = svg_text.find("var(--", i)
        if j < 0:
            out.append(svg_text[i:])
            break
        out.append(svg_text[i:j])
        k = j + 4
        depth = 1
        while k < len(svg_text) and depth:
            if svg_text[k] == "(":
                depth += 1
            elif svg_text[k] == ")":
                depth -= 1
            k += 1
        inner = svg_text[j + 4:k - 1]              # --name, fallback
        if "," in inner:
            name, fallback = inner.split(",", 1)
            name = name.strip()
            new = tokens.get(name)
            if new and new != fallback.strip():
                changed.append((name, fallback.strip(), new))
                out.append("var(%s,%s)" % (name, new))
            else:
                out.append(svg_text[j:k])
        else:
            out.append(svg_text[j:k])
        i = k
    return "".join(out), changed


def main():
    check = "--check" in sys.argv
    tokens = load_tokens()
    total = 0
    for svg in sorted(SVG_DIR.rglob("*.svg")):
        text = svg.read_text(encoding="utf-8")
        new, changed = sync(text, tokens)
        if changed:
            total += len(changed)
            print("%s: %d 处" % (svg.relative_to(ROOT), len(changed)))
            for name, old, val in changed[:6]:
                print("    %s  %s -> %s" % (name, old, val))
            if not check:
                svg.write_text(new, encoding="utf-8")
    if total == 0:
        print("SVG 兜底值与 tokens.css 一致，无需同步。")
    elif check:
        print("共 %d 处待同步（--check 模式未写入）。" % total)
    else:
        print("已同步 %d 处。" % total)


if __name__ == "__main__":
    main()