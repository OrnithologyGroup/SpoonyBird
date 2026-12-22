/**
 * src/minigames/rhythm-balance.ts
 * 【Style E 绘本微引擎】GAME-02《环志稳态呼吸》
 *
 * 使用独立精绘正脸勺嘴鹬（portrait_front）作为主角特写，
 * 玩家在柔和光环落入绿色舒缓区时轻按稳住心率，完成 4 轮测量并亲手挑选两位 EAAFP 亮绿脚旗码。
 */

import type { ChallengeGrade, MiniGame, MiniGameResult, PlumageKey, Sex } from '../types/index.ts';
import { renderIcon } from '../assets/icons.ts';
import { renderSpoonyRigHTML } from '../assets/spoony-rig.ts';

const MEASURE_STAGES = [
  '量翼长',
  '称体重',
  '检查羽毛',
  '戴脚旗',
] as const;

export interface LaunchRhythmParams {
  readonly container: HTMLElement;
  readonly miniGame: MiniGame;
  readonly modifiers: Readonly<Record<string, number | boolean>>;
  readonly insightActive: boolean;
  readonly flagCodePool: readonly string[];
  readonly plumage: PlumageKey;
  readonly sex: Sex;
  readonly onFinish: (result: MiniGameResult) => void;
  readonly onCancel: () => void;
}

export function launchRhythmBalance(params: LaunchRhythmParams): () => void {
  const { container, miniGame, modifiers, insightActive, flagCodePool, plumage, sex, onFinish, onCancel } = params;
  const targets = miniGame.config.engine === 'RhythmBalance' ? miniGame.config.targets : 4;
  const allowPick = miniGame.config.engine === 'RhythmBalance' ? Boolean(miniGame.config.allowFlagCodePick) : false;
  const thresholds = miniGame.config.targetScore;
  const calmZoneBonus = Number(modifiers.calmZoneBonus ?? 0);

  // 舒缓命中区间（scale 围绕 1.0；直觉或白旗加成可令窗口更宽松）
  const perfectTol = 0.12 + calmZoneBonus * 0.16;
  const goodTol = 0.24 + calmZoneBonus * 0.24;

  let round = 0;
  let totalScore = 0;
  let chosenCode = flagCodePool[0] ?? 'E7';
  let phase = 0;
  let rafId = 0;
  let running = true;
  let stageFeedback = '两圈重合时按下';

  const renderFlagPickStep = () => {
    running = false;
    cancelAnimationFrame(rafId);

    const avgScore = Math.round(totalScore / targets);
    const grade: ChallengeGrade =
      avgScore >= thresholds[0]
        ? 'S'
        : avgScore >= thresholds[1]
          ? 'A'
          : avgScore >= thresholds[2]
            ? 'B'
            : 'F';

    const drawPicker = () => {
      container.innerHTML = `
        <div class="overlay-backdrop">
          <div class="paper-sheet flag-sheet">
            <header class="panel-head">
              <h3 class="sheet-title">选一枚脚旗</h3>
              <strong>${avgScore} 分 · ${grade}</strong>
            </header>
            <div class="flag-preview">
              <div style="width:166px;height:162px;">
                ${renderSpoonyRigHTML({
                  view: 'portrait_front',
                  plumage,
                  sex,
                  flagColor: 'lime_green',
                  flagCode: chosenCode,
                  motion: 'happy',
                })}
              </div>
            </div>
            <div class="flag-code-grid">
              ${flagCodePool
                .map(
                  (code) =>
                    `<button class="flag-code-btn ${code === chosenCode ? 'active' : ''}" data-flag-code="${code}" aria-pressed="${code === chosenCode}">${code}</button>`,
                )
                .join('')}
            </div>
            <button class="btn btn-primary" id="rh-confirm-flag" style="width:100%;">
              戴上 ${chosenCode}
            </button>
          </div>
        </div>
      `;

      container.querySelectorAll<HTMLButtonElement>('[data-flag-code]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.flagCode === chosenCode) return;
          chosenCode = btn.dataset.flagCode!;
          const previous = container.querySelector('.flag-code-btn.active');
          previous?.classList.remove('active');
          previous?.setAttribute('aria-pressed', 'false');
          btn.setAttribute('aria-pressed', 'true');
          btn.classList.add('active');
          container.querySelector('[data-part="leg-flag"] text')!.textContent = chosenCode;
          container.querySelector('#rh-confirm-flag')!.textContent = `戴上 ${chosenCode}`;
        });
      });

      container.querySelector('#rh-confirm-flag')?.addEventListener('click', () => {
        container.innerHTML = '';
        onFinish({
          miniGameId: miniGame.id,
          grade,
          score: avgScore,
          chosenFlagCode: chosenCode,
        });
      });
    };

    if (allowPick) {
      drawPicker();
    } else {
      container.innerHTML = '';
      onFinish({ miniGameId: miniGame.id, grade, score: avgScore });
    }
  };

  container.innerHTML = `
    <div class="overlay-backdrop">
      <div class="paper-sheet rhythm-sheet">
        <header class="panel-head">
          <h3 class="sheet-title">${miniGame.title}</h3>
          ${insightActive ? `<span>${renderIcon('insight', 17)} 绿环加宽</span>` : ''}
          <button class="panel-action" id="rh-cancel">暂离</button>
        </header>

        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--sb-teal);">
          <span id="rh-stage-label">${MEASURE_STAGES[0]}</span>
          <span id="rh-progress">1 / ${targets}</span>
        </div>

        <div class="rhythm-stage">
          <div class="rhythm-ring-target" style="border-width:${Math.round(14 + calmZoneBonus * 16)}px;"></div>
          <div class="rhythm-ring-pulse" id="rh-pulse"></div>
          <div class="rhythm-bird">
            ${renderSpoonyRigHTML({
              view: 'portrait_front',
              plumage,
              sex,
              flagColor: null,
              motion: 'breath_calm',
            })}
          </div>
        </div>

        <p role="status" id="rh-feedback" style="text-align:center;font-size:var(--fs-lead);font-weight:700;color:var(--sb-ink);min-height:20px;margin:0 0 10px;">
          ${stageFeedback}
        </p>

        <button class="btn btn-primary" id="rh-tap" style="width:100%;padding:12px;font-size:14px;">
          ${renderIcon('health', 17)} 稳住心跳
        </button>
      </div>
    </div>
  `;

  const pulseEl = container.querySelector<HTMLElement>('#rh-pulse')!;
  const stageLabelEl = container.querySelector<HTMLElement>('#rh-stage-label')!;
  const progressEl = container.querySelector<HTMLElement>('#rh-progress')!;
  const feedbackEl = container.querySelector<HTMLElement>('#rh-feedback')!;

  let currentScale = 1.4;
  let lastTs = performance.now();

  const loop = (ts: number) => {
    if (!running) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    // 每轮呼吸节奏温和自然（周期约 2.6s）
    phase += dt * (2.35 + round * 0.22);
    currentScale = 1.0 + Math.sin(phase) * 0.44;
    pulseEl.style.transform = `scale(${currentScale.toFixed(3)})`;
    pulseEl.style.borderColor = Math.abs(currentScale - 1.0) <= perfectTol ? '#3F9663' : '#C75D38';
    rafId = requestAnimationFrame(loop);
  };

  const cleanup = () => {
    running = false;
    cancelAnimationFrame(rafId);
    container.innerHTML = '';
  };

  container.querySelector('#rh-cancel')?.addEventListener('click', () => {
    cleanup();
    onCancel();
  });

  container.querySelector('#rh-tap')?.addEventListener('click', () => {
    const err = Math.abs(currentScale - 1.0);
    let roundPts = 42;
    if (err <= perfectTol) {
      roundPts = 100;
      stageFeedback = '正好！ +100';
    } else if (err <= goodTol) {
      roundPts = 78;
      stageFeedback = '很稳 +78';
    } else {
      roundPts = 48;
      stageFeedback = '差一点 +48';
    }

    totalScore += roundPts;
    round += 1;
    feedbackEl.textContent = stageFeedback;

    if (round >= targets) {
      renderFlagPickStep();
    } else {
      stageLabelEl.textContent = MEASURE_STAGES[Math.min(round, MEASURE_STAGES.length - 1)];
      progressEl.textContent = `${round + 1} / ${targets}`;
    }
  });

  rafId = requestAnimationFrame(loop);
  return cleanup;
}
