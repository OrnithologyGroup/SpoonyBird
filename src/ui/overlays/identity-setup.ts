/**
 * src/ui/overlays/identity-setup.ts
 * 开局身份选择器（性别平等 雌/雄 × 成鸟/当年幼鸟 + Headstarting 白旗选项），
 * 零原生 Emoji，全部采用「晨雾图鉴」纸艺样式与实时可动 SpoonyRig 预览。
 */

import type { AgeClass, GameAPI, Sex } from '../../types/index.ts';
import { renderIcon } from '../../assets/icons.ts';
import { renderSpoonyRigHTML } from '../../assets/spoony-rig.ts';

export function renderIdentitySetupOverlay(container: HTMLElement, api: GameAPI): void {
  let sex: Sex = 'female';
  let age: AgeClass = 'adult';
  let headstarted = false;

  const draw = () => {
    if (age === 'adult') headstarted = false;
    const plumage = age === 'adult' ? 'breeding' : 'juvenile';
    const flagColor = headstarted ? 'white' : null;

    const bioNote = headstarted
      ? '【白旗人工孵育幼鸟】从楚科奇微场景 S6（Headstarting 营地）起步，佩戴白色脚旗 W3，亲历 17 日龄科学放飞与补窝保育接力。'
      : age === 'adult' && sex === 'female'
        ? '【雌性成鸟 · ~34g】反向性二态令体脂上限达 108；雏鸟出壳第 5 天将宝宝托付给伴侣，率先踏上恢复体能的南迁长路。'
        : age === 'adult' && sex === 'male'
          ? '【雄性成鸟 · ~29.5g】身形更轻盈（敏捷 +10%）；独自值守 15–20 天育雏岗后晚两周出发，抓紧追赶黄海换羽窗口。'
          : '【当年幼鸟 1CY】无锈红繁殖羽，背披精致扇贝状幼羽；没有亲鸟领路、导航经验较低，易面临浓雾偏航考验。';

    container.innerHTML = `
      <div class="overlay-backdrop">
        <div class="paper-sheet has-tape">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="tag-pill">北纬 62.5° · 楚科奇极地繁殖区</span>
            <a class="tag-pill" href="./art/rig-showcase.html" target="_blank" style="text-decoration:none;">
              ${renderIcon('storybook_mode', 13)} 五视图标本台
            </a>
          </div>
          <h2 class="sheet-title" style="font-size:20px;">选择你的迁徙身份</h2>
          <p style="margin:0 0 10px;font-size:12px;color:var(--sb-muted);">
            不同性别、年龄与出身共享八千里主线，各自承载真实的生理差异与分支考验。
          </p>

          <div class="identity-preview-stage">
            ${renderSpoonyRigHTML({
              view: headstarted ? 'portrait_front' : 'side_standing',
              plumage,
              sex,
              flagColor,
              flagCode: headstarted ? 'W3' : null,
              motion: 'idle',
            })}
          </div>

          <div class="choice-grid-2">
            <button class="select-tile ${sex === 'female' ? 'active' : ''}" data-sex="female">
              <strong>♀ 雌鸟（~34g）</strong>
              <span>体型略丰满 · 体脂上限 108</span>
            </button>
            <button class="select-tile ${sex === 'male' ? 'active' : ''}" data-sex="male">
              <strong>♂ 雄鸟（~29.5g）</strong>
              <span>轻盈灵活 · 敏捷 +10%</span>
            </button>
          </div>

          <div class="choice-grid-2">
            <button class="select-tile ${age === 'adult' ? 'active' : ''}" data-age="adult">
              <strong>成鸟（繁殖锈红羽）</strong>
              <span>导航老练 · 经历育雏分工</span>
            </button>
            <button class="select-tile ${age === 'juvenile' ? 'active' : ''}" data-age="juvenile">
              <strong>当年幼鸟（1CY 幼羽）</strong>
              <span>无亲鸟领路 · 高探索偏航</span>
            </button>
          </div>

          ${age === 'juvenile' ? `
            <button class="select-tile ${headstarted ? 'active' : ''}" id="toggle-headstart" style="width:100%;margin-bottom:9px;">
              <strong style="display:flex;align-items:center;gap:5px;">
                ${renderIcon('camp_tent', 15)}
                <span>${headstarted ? '已启用' : '可选'}：Headstarting 人工孵育白旗开局（微场景 S6）</span>
              </strong>
              <span>WWT / Birds Russia 联合保育计划：戴白旗 W3 从防风围笼满 17 日龄毕业放飞</span>
            </button>
          ` : ''}

          <div class="grid-notebook-panel" style="padding:9px 11px;font-size:12px;margin-bottom:12px;">
            ${bioNote}
          </div>

          <button class="btn btn-primary" id="start-run-btn" style="width:100%;padding:11px;font-size:14px;">
            ${renderIcon('wind_depart', 18)} 振翅启程 · 一路向南
          </button>
        </div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-sex]').forEach((b) => {
      b.addEventListener('click', () => {
        sex = b.dataset.sex as Sex;
        draw();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-age]').forEach((b) => {
      b.addEventListener('click', () => {
        age = b.dataset.age as AgeClass;
        draw();
      });
    });

    container.querySelector('#toggle-headstart')?.addEventListener('click', () => {
      headstarted = !headstarted;
      draw();
    });

    container.querySelector('#start-run-btn')?.addEventListener('click', async () => {
      await api.dispatch({
        type: 'START_RUN',
        packId: 'sbs-eaaf',
        sex,
        age,
        headstarted,
        flagCode: headstarted ? 'W3' : undefined,
      });
    });
  };

  draw();
}
