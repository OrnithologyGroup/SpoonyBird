/**
 * src/ui/overlays/identity-setup.ts
 * 开局身份选择器（性别平等 雌/雄 × 成鸟/当年幼鸟 + Headstarting 白旗选项），
 * 零原生 Emoji，全部采用「晨雾图鉴」纸艺样式与实时可动 SpoonyRig 预览。
 */

import type { AgeClass, GameAPI, Sex } from '../../types/index.ts';
import { renderIcon } from '../../assets/icons.ts';
import { renderSpoonyRigHTML } from '../../assets/spoony-rig.ts';

export function renderIdentitySetupOverlay(container: HTMLElement, api: GameAPI, onStarted: () => void): void {
  let sex: Sex = 'female';
  let age: AgeClass = 'adult';
  let headstarted = false;

  const draw = () => {
    if (age === 'adult') headstarted = false;
    const plumage = age === 'adult' ? 'breeding' : 'juvenile';
    const flagColor = headstarted ? 'white' : null;

    const bioNote = headstarted
      ? '戴上白色脚旗，从孵育营地放飞。'
      : age === 'juvenile'
        ? '第一次南迁，没有亲鸟带路。'
        : sex === 'female'
          ? '雏鸟出壳约五天后，雌鸟先出发。'
          : '雄鸟留下照顾雏鸟，比雌鸟晚出发。';

    container.innerHTML = `
      <section class="identity" aria-labelledby="identity-title">
        <header class="panel-head">
          <h2 id="identity-title">选一只小勺</h2>
          <a href="./art/rig-showcase.html" target="_blank">${renderIcon('storybook_mode', 19)} 观察羽色</a>
        </header>
        <div class="identity-preview-stage">
          ${renderSpoonyRigHTML({
            view: headstarted ? 'portrait_front' : 'side_standing',
            plumage, sex, flagColor, flagCode: headstarted ? 'W3' : null, motion: 'idle',
          })}
        </div>
        <div class="identity-controls">
          <p aria-live="polite">${bioNote}</p>
          <div class="switch-pair" role="group" aria-label="年龄">
            <button data-age="adult" aria-pressed="${age === 'adult'}">成鸟</button>
            <button data-age="juvenile" aria-pressed="${age === 'juvenile'}">幼鸟</button>
          </div>
          <div class="switch-pair" role="group" aria-label="性别">
            <button data-sex="female" aria-pressed="${sex === 'female'}">♀ 雌鸟</button>
            <button data-sex="male" aria-pressed="${sex === 'male'}">♂ 雄鸟</button>
          </div>
          ${age === 'juvenile' ? `
            <button id="toggle-headstart" role="switch" aria-checked="${headstarted}">
              ${renderIcon('camp_tent', 21)} 人工孵育 <span></span>
            </button>
          ` : ''}
          <button class="btn btn-primary" id="start-run-btn">
            前往${headstarted ? '孵育营地' : '楚科奇苔原'}
          </button>
        </div>
      </section>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-sex], [data-age]').forEach((button) => {
      button.addEventListener('click', () => {
        const { sex: nextSex, age: nextAge } = button.dataset;
        if (nextSex === sex || nextAge === age) return;
        if (nextSex) sex = nextSex as Sex;
        if (nextAge) age = nextAge as AgeClass;
        draw();
        container.querySelector<HTMLButtonElement>(nextAge
          ? '[data-age][aria-pressed="true"]' : '[data-sex][aria-pressed="true"]')?.focus();
      });
    });

    container.querySelector('#toggle-headstart')?.addEventListener('click', () => {
      headstarted = !headstarted;
      draw();
      container.querySelector<HTMLElement>('#toggle-headstart')?.focus();
    });

    container.querySelector('#start-run-btn')?.addEventListener('click', async () => {
      const result = await api.dispatch({
        type: 'START_RUN',
        packId: 'sbs-eaaf',
        sex,
        age,
        headstarted,
        flagCode: headstarted ? 'W3' : undefined,
      });
      if (result.ok) onStarted();
    });
  };

  draw();
}
