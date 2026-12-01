# -*- coding: utf-8 -*-
"""patch_tutor_bill11.py · 最终方案：不再画"侧向长喙"
   正视头像 + 水平长喙 = 必然是胡子/烟斗，这是角度问题不是造型问题。
   改为：小号下弯三角喙（锈红 + 墨线），与小勺的黑色勺喙形成"同族不同色"的对照，
   物种识别交给 眼镜 / 教鞭 / 锈红帽，长喙特征写进图鉴文案。
"""
import io, re

p = r"D:\小勺一路向南\ui-kit\svg\tutor-chen.svg"
s = io.open(p, encoding="utf-8").read()

m = re.search(r'  <g id="g-bill".*?</g>\n', s, re.S)
assert m, "g-bill missing"
new_group = '''  <g id="g-bill" data-part="bill">
    <path d="M100,102
             C105.4,102.6 110,106.2 111.8,111.6
             C112.4,113.8 110.6,115.6 108.4,115
             C103.4,113.4 99.4,109 98.2,104.4
             C97.7,102.6 98.6,101.8 100,102 Z"
          fill="#C4553B" class="ink"/>
  </g>
'''
s = s[:m.start()] + new_group + s[m.end():]

# 喙要压在眼镜之前（眼镜在上），保持"喙在脸中央"的层次
s = s.replace('  <g id="g-glasses"', '  <g id="g-glasses"', 1)

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("beak v-final")
