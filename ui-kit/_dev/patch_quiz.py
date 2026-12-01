# -*- coding: utf-8 -*-
"""patch_quiz.py · 小课堂收尾：老塍独立立绘 + 底部冷知识卡（填空白）"""
import io, shutil, os

ROOT = r"D:\小勺一路向南\ui-kit"

# 1) 立绘落地
shutil.copyfile(os.path.join(ROOT, r"_dev\tmp\tutor-chen-v1.svg"),
                os.path.join(ROOT, r"svg\tutor-chen.svg"))
print("tutor-chen.svg copied")

# 2) HTML：导师换独立立绘；quiz-foot 后插冷知识卡
p = os.path.join(ROOT, r"screens\04-quiz.html")
s = io.open(p, encoding="utf-8").read()
old_tutor = '<div class="tutor"><img src="../svg/quill-master.svg" alt="老塍"></div>'
new_tutor = '<div class="tutor"><img src="../svg/tutor-chen.svg" alt="老塍"></div>'
assert old_tutor in s
s = s.replace(old_tutor, new_tutor)

anchor = '      <span data-copy="quiz.explain">解析：全球唯一喙尖呈勺形的鸟类</span>\n    </div>\n'
tip = anchor + '''
    <div class="quiz-tip">
      <img src="../svg/icons/quiz.svg" alt="">
      <p data-copy="quiz.tip">老塍冷知识：勺嘴鹬被 IUCN 红色名录列为<b>极危（CR）</b>，全球仅存约 <b>443 只</b>，比大熊猫还稀有。</p>
    </div>
'''
assert anchor in s
s = s.replace(anchor, tip)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("04-quiz.html patched")

# 3) CSS：冷知识卡，与 .question 同款卡片语言
p = os.path.join(ROOT, r"screens\_shell.css")
s = io.open(p, encoding="utf-8").read()
css = '''
/* 小课堂底部冷知识卡（填白 + 科普位，文案走 data-copy="quiz.tip"） */
.quiz-tip {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-top: var(--sp-4);
  padding: 12px 14px;
  border: var(--stroke-bold) solid var(--c-ink);
  border-radius: var(--r-lg);
  background: var(--surface-sand);
  box-shadow: var(--shadow-soft);
  font-size: var(--fs-cap);
  font-weight: 600;
  line-height: 1.7;
  color: var(--text-main);
}
.quiz-tip img { width: 22px; height: 22px; flex: none; margin-top: 2px; }
.quiz-tip p { margin: 0; }
.quiz-tip b { color: var(--accent); font-weight: 800; }
'''
if ".quiz-tip" not in s:
    s = s.rstrip() + "\n" + css
    io.open(p, "w", encoding="utf-8", newline="\n").write(s)
    print("_shell.css appended")
else:
    print("css already present")
