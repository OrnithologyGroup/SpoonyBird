# -*- coding: utf-8 -*-
"""patch_cta.py · 场景底部 CTA 由"深色玻璃条"改为"纸标签"，
   与全站纸墨语言统一，同时在浅沙滩上仍靠墨线与硬影立住。
"""
import io

p = r"D:\小勺一路向南\ui-kit\screens\_shell.css"
s = io.open(p, encoding="utf-8").read()

old = """.scene__hint {
  position: absolute;
  left: 50%;
  bottom: var(--sp-4);
  z-index: 3;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  border: 1.2px solid rgba(255, 253, 246, 0.7);
  border-radius: var(--r-pill);
  background: rgba(46, 36, 22, 0.55);
  backdrop-filter: blur(6px);
  color: #FFF9EC;
  font-size: var(--fs-cap);
  font-weight: 700;
  letter-spacing: 0.04em;
  white-space: nowrap;
}"""
new = """.scene__hint {
  position: absolute;
  left: 50%;
  bottom: var(--sp-4);
  z-index: 3;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 18px;
  border: var(--stroke-bold) solid var(--line);
  border-radius: var(--r-pill);
  background: var(--grad-paper);
  color: var(--text-body);
  font-size: var(--fs-cap);
  font-weight: 800;
  letter-spacing: 0.04em;
  white-space: nowrap;
  box-shadow: var(--sh-2), var(--sh-inset-top);
}"""
assert old in s, "hint not found"
s = s.replace(old, new)

s = s.replace("""  background: var(--gold-hi, #F0C877);
  box-shadow: 0 0 6px rgba(240, 200, 119, 0.9);""",
              """  background: var(--accent);
  box-shadow: 0 0 0 3px rgba(196, 85, 59, 0.16);""")

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("cta restyled")
