/**
 * src/ui/screens/quiz.ts
 * 导师老塍的迁徙小课堂（点击场景浮木上的老塍触发的纸艺浮层，零 Emoji）。
 */

import type { Citation, GameAPI, Quiz, QuizView } from '../../types/index.ts';
import { renderIcon } from '../../assets/icons.ts';
import tutorChenSvg from '../../../ui-kit/svg/tutor-chen.svg';

interface PendingExplain {
  readonly quiz: Quiz & { readonly citations: readonly Citation[] };
  readonly chosen: string | boolean;
  readonly correct: boolean;
  reward?: string;
}

let pendingExplain: PendingExplain | null = null;

// The API emits the reward before UPDATED redraws the question.
export function attachQuizReward(text: string): void {
  if (pendingExplain) pendingExplain.reward = text;
}

export function renderQuizOverlay(
  container: HTMLElement,
  api: GameAPI,
  view: QuizView,
  onClose: () => void,
): void {
  const activeQ = pendingExplain?.quiz ?? view.question;

  const options = activeQ?.format.kind === 'boolean'
    ? [{ key: '对', value: true, text: '正确' }, { key: '错', value: false, text: '错误' }]
    : activeQ?.format.options.map((o) => ({ ...o, value: o.key })) ?? [];
  const result = pendingExplain;
  const answer = options.find((o) => o.value === activeQ?.format.answer);
  const chosen = options.find((o) => o.value === result?.chosen);
  const insight = view.unlockedInsights.find((item) => item.id === activeQ?.grantsInsight);

  container.innerHTML = `
    <div class="overlay-backdrop" id="quiz-backdrop">
      <section class="paper-sheet quiz-sheet" aria-label="老塍课堂">
        <header class="panel-head">
          <img src="${tutorChenSvg}" alt="老塍" width="52" height="52"/>
          <div>
            <h3 class="sheet-title">老塍课堂</h3>
            <span class="quiz-score">已掌握 ${view.masteredCount} / ${view.totalQuestions}　连对 ${view.streak}</span>
          </div>
          <button class="panel-action" id="quiz-close" aria-label="关闭课堂">${renderIcon('close_ink', 19)}</button>
        </header>
        ${activeQ ? `
          <div class="quiz-meter" aria-label="今日食物奖励 ${view.rewardedToday} / ${view.dailyLimit}">今日食物奖励
            ${Array.from({ length: view.dailyLimit }, (_, i) => `<i class="${i < view.rewardedToday ? 'filled' : ''}"></i>`).join('')}
          </div>
          <h4>${!result && activeQ.grantsInsight && !insight ? renderIcon('insight', 20) : ''}${activeQ.stem}</h4>
          ${result ? `
            <div class="quiz-answer" role="status">
              <strong>${result.correct ? '答对了！' : `你选了「${chosen?.key}」，答案是「${answer?.key}」`}</strong>
              ${result.reward ? `<span class="quiz-reward">${result.reward}</span>` : ''}
              ${activeQ.format.kind !== 'boolean' ? `<p>${answer?.text}</p>` : ''}
            </div>
            <p class="story-text">${activeQ.explain}</p>
            ${insight ? `<div class="quiz-insight">${renderIcon('insight', 18)} ${insight.label}</div>` : ''}
            <details class="sources">
              <summary>参考资料</summary>
              ${activeQ.citations.map((c) => `<p>${c.authors} (${c.year}). <i>${c.title}</i></p>`).join('')}
            </details>
            <button class="btn btn-primary" id="quiz-next-btn">下一题</button>
          ` : `
            <div class="story-choices">
              ${options.map((o) => `
                <button class="choice-btn" ${typeof o.value === 'boolean' ? 'data-bool' : 'data-opt'}="${o.value}">
                  ${typeof o.value === 'boolean' ? '' : `<b>${o.key}</b>`}${o.text}
                </button>`).join('')}
            </div>
            ${activeQ.tip ? `<details class="sources"><summary>提示</summary>${activeQ.tip}</details>` : ''}
          `}
        ` : '<p>暂时没有题目</p>'}
        ${view.unlockedInsights.length ? `
          <details class="sources quiz-insights">
            <summary>已点亮的直觉 · ${view.unlockedInsights.length}</summary>
            ${view.unlockedInsights.map((item) => `<p class="quiz-insight">${renderIcon('insight', 18)} ${item.label}</p>`).join('')}
          </details>
        ` : ''}
      </section>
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
