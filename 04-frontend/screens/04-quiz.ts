/**
 * 04-frontend/screens/04-quiz.ts
 * 导师老塍的迁徙小课堂（点击场景浮木上的老塍触发的纸艺浮层，零 Emoji）。
 */

import type { Citation, GameAPI, Quiz, QuizView } from '../../01-types/index.ts';
import { renderIcon } from '../art/icons.ts';
import tutorChenSvg from '../../ui-kit/svg/tutor-chen.svg';

interface PendingExplain {
  readonly quiz: Quiz & { readonly citations: readonly Citation[] };
  readonly chosen: string | boolean;
  readonly correct: boolean;
}

let pendingExplain: PendingExplain | null = null;

export function renderQuizOverlay(
  container: HTMLElement,
  api: GameAPI,
  view: QuizView,
  onClose: () => void,
): void {
  const activeQ = pendingExplain ? pendingExplain.quiz : view.question;

  const renderOptions = (q: Quiz) => {
    if (q.format.kind === 'boolean') {
      const opts: readonly { readonly val: boolean; readonly label: string }[] = [
        { val: true, label: '正确（符合鸟类学事实）' },
        { val: false, label: '错误（存在科学误区）' },
      ];
      return opts
        .map((o) => {
          const isChosen = pendingExplain && pendingExplain.chosen === o.val;
          const isRight = pendingExplain && q.format.answer === o.val;
          const bg = pendingExplain
            ? isRight
              ? '#EBF5EC'
              : isChosen
                ? '#FCECE9'
                : 'var(--sb-paper-hi)'
            : 'var(--sb-paper-hi)';
          return `
            <button class="choice-btn" data-bool="${String(o.val)}" ${pendingExplain ? 'disabled' : ''} style="background:${bg};">
              ${o.label}
            </button>
          `;
        })
        .join('');
    }
    return q.format.options
      .map((o) => {
        const isChosen = pendingExplain && pendingExplain.chosen === o.key;
        const isRight = pendingExplain && q.format.answer === o.key;
        const bg = pendingExplain
          ? isRight
            ? '#EBF5EC'
            : isChosen
              ? '#FCECE9'
              : 'var(--sb-paper-hi)'
          : 'var(--sb-paper-hi)';
        return `
          <button class="choice-btn" data-opt="${o.key}" ${pendingExplain ? 'disabled' : ''} style="background:${bg};">
            <strong>${o.key}.</strong> ${o.text}
          </button>
        `;
      })
      .join('');
  };

  container.innerHTML = `
    <div class="overlay-backdrop" id="quiz-backdrop">
      <div class="paper-sheet has-tape">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <img src="${tutorChenSvg}" alt="导师老塍" style="width:48px;height:48px;flex-shrink:0;"/>
            <div>
              <h3 class="sheet-title" style="margin:0;font-size:16px;">导师老塍的小课堂</h3>
              <div style="font-size:11px;color:var(--sb-muted);">
                今日有奖 ${view.rewardedToday}/${view.dailyLimit} · 连对 ${view.streak} · 已掌握 ${view.masteredCount}/${view.totalQuestions}
              </div>
              <div style="margin-top:3px;font-size:10.5px;color:var(--sb-teal);">${view.totalQuestions} 题轮换练习 · 未作答题优先</div>
            </div>
          </div>
          <button class="btn btn-soft" id="quiz-close" style="min-width:36px;min-height:36px;padding:6px;" aria-label="关闭课堂">
            ${renderIcon('close_ink', 16)}
          </button>
        </div>

        ${view.unlockedInsights.length > 0 ? `
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">
            ${view.unlockedInsights
              .map((ins) => `<span class="tag-pill gold">${renderIcon('insight', 13)} ${ins.label}</span>`)
              .join('')}
          </div>
        ` : ''}

        ${activeQ ? `
          <div class="journal-card" style="margin-bottom:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
              <span class="tag-pill">${activeQ.topicLabel}</span>
              ${activeQ.grantsInsight ? `<span class="tag-pill gold">${renderIcon('insight', 13)} 答对点亮直觉</span>` : ''}
            </div>
            <h4 style="margin:0 0 11px;font-size:14.5px;line-height:1.55;color:var(--sb-ink);">${activeQ.stem}</h4>

            <div class="story-choices" style="margin-top:0;">
              ${renderOptions(activeQ)}
            </div>

            ${pendingExplain ? `
              <div class="grid-notebook-panel" style="margin-top:11px;">
                <div style="font-size:13px;font-weight:800;margin-bottom:4px;color:${pendingExplain.correct ? '#2F6C49' : '#963C29'};display:flex;align-items:center;gap:5px;">
                  ${renderIcon(pendingExplain.correct ? 'check_ink' : 'citation', 16)}
                  <span>${pendingExplain.correct ? '回答正确' : '老塍的野外解析'}</span>
                </div>
                <p style="margin:0 0 6px;font-size:12.5px;line-height:1.58;">${activeQ.explain}</p>
                <div style="font-size:11px;color:var(--sb-muted);">
                  参考文献：${activeQ.citations.map((c) => `${c.authors} (${c.year})`).join('；')}
                </div>
                <button class="btn btn-primary" id="quiz-next-btn" style="width:100%;margin-top:9px;">
                  继续下一题 →
                </button>
              </div>
            ` : activeQ.tip ? `
              <p style="margin:10px 0 0;font-size:11.5px;color:var(--sb-muted);">${activeQ.tip}</p>
            ` : ''}
          </div>
        ` : ''}
      </div>
    </div>
  `;

  container.querySelector('#quiz-close')?.addEventListener('click', () => {
    pendingExplain = null;
    onClose();
  });
  container.querySelector('#quiz-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      pendingExplain = null;
      onClose();
    }
  });

  if (!pendingExplain && activeQ) {
    container.querySelectorAll<HTMLButtonElement>('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const chosen = btn.dataset.opt!;
        const correct = activeQ.format.kind !== 'boolean' && chosen === activeQ.format.answer;
        pendingExplain = { quiz: activeQ, chosen, correct };
        await api.dispatch({ type: 'ANSWER_QUIZ', quizId: activeQ.id, answer: chosen });
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-bool]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const chosen = btn.dataset.bool === 'true';
        const correct = activeQ.format.kind === 'boolean' && chosen === activeQ.format.answer;
        pendingExplain = { quiz: activeQ, chosen, correct };
        await api.dispatch({ type: 'ANSWER_QUIZ', quizId: activeQ.id, answer: chosen });
      });
    });
  }

  container.querySelector('#quiz-next-btn')?.addEventListener('click', () => {
    pendingExplain = null;
    renderQuizOverlay(container, api, api.getView('quiz'), onClose);
  });
}
