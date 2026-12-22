import type { LaunchForagePixelParams } from './forage-grid-pixel.ts';
import { cell, clamp, createRound, type CoastFrame, type Point } from './coast-round.ts';
import { drawCoast, readCoastPalette } from './coast-art.ts';

function status(f: CoastFrame) {
  if (f.salt) return `卤虫 ${f.points}/${f.targetScore}　${f.warning ? (f.sheltered ? '避风中' : '快躲风') + ' ' + Math.ceil(f.windIn) : '遇险 ' + f.blown + ' 次'}`;
  if (f.patrol) return `注意力 ${f.attention}%　${f.altitude < 30 ? '按住升高！' : f.signal.called ? '听见了' : f.signal.lit ? '松开鸣叫！' : '保持高度'}`;
  if (f.flock) return `合群 ${Math.round(f.cohesion)}%　游隼 ${Math.ceil(f.falconDist)} 米`;
  if (f.steps) return f.flash ? '草太密了，试试金边泥格' : `沙蚕 ${f.points} 分　剩 ${f.steps - f.moves} 步`;
  if (f.calls) return `鸣叫 ${f.points}/${f.calls}　缠绕 ${f.hits}%`;
  if (f.shells) return f.flash ? '惊飞！暂时不能啄食' : `贝壳 ${f.points}　${f.shield ? '可自动避让一次' : `惊飞 ${f.hits} 次`}`;
  if (f.night) return `${f.obstacle.glass ? '楼群' : '风机'}　碰撞 ${f.hits}/${f.hitLimit}`;
  return f.obstacle.island ? '落在绿岛上' : `距高地 ${Math.ceil(300 * (1 - f.elapsed / f.duration))} 米　碰撞 ${f.hits}/${f.hitLimit}`;
}

export function launchCoast(params: LaunchForagePixelParams) {
  const { container, miniGame: game, modifiers, insightActive } = params;
  const round = createRound(game, modifiers, insightActive);
  const patrol = game.config.engine === 'RhythmBalance' && game.config.patrol;
  const pixel = game.visual.mode === 'pixel';
  const scale = pixel ? 1 : 2;
  container.innerHTML = `
    <div class="overlay-backdrop">
      <section class="coast-sheet ${pixel ? 'pixel-modal' : 'paper-sheet'}" data-game="${game.id}">
        <header class="panel-head"><h3>${game.title}</h3><button class="panel-action" id="coast-leave">暂离</button></header>
        <div class="coast-score"><span></span><time></time></div>
        <canvas width="${300 * scale}" height="${400 * scale}" aria-label="${game.tip}" tabindex="0"></canvas>
        <div class="coast-prompt">${game.tip}</div>
        ${insightActive && game.insightHint ? `<strong class="coast-hint">${game.insightHint}</strong>` : ''}
        <button id="coast-start" class="btn btn-primary">开始挑战</button>
      </section>
    </div>`;
  const canvas = container.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  const palette = readCoastPalette(canvas);
  let cursor: Point | undefined;
  const start = container.querySelector<HTMLButtonElement>('#coast-start')!;
  const score = container.querySelector<HTMLElement>('.coast-score span')!;
  const time = container.querySelector('time')!;
  const prompt = container.querySelector<HTMLElement>('.coast-prompt')!;
  let running = false;
  let frame = 0;
  let previous = 0;
  const events = new AbortController();
  const options = { signal: events.signal };
  function cleanup() {
    running = false;
    cancelAnimationFrame(frame);
    events.abort();
  }
  function paint() {
    const state = round.snapshot();
    if (state.result) {
      cleanup();
      params.onFinish(state.result);
      return;
    }
    const label = status(state);
    if (score.textContent !== label) score.textContent = label;
    const left = state.duration ? Math.ceil(state.duration - state.elapsed) + ' 秒' : '';
    if (time.textContent !== left) time.textContent = left;
    drawCoast(ctx, state, !running, palette, cursor);
  }
  function update(now: number) {
    // 切换标签页时停表，避免恢复后直接错过整段飞行。
    if (previous && !document.hidden) {
      let dt = Math.min(.25, (now - previous) / 1000);
      while (dt > 0) { round.tick(Math.min(dt, 1 / 60)); dt -= 1 / 60; }
    }
    previous = now;
    paint();
    if (running) frame = requestAnimationFrame(update);
  }
  function pointer(event: PointerEvent) {
    if (!running || !event.isPrimary) return;
    const drag = game.config.engine === 'FlightLane';
    if (event.type === 'pointermove' && (!drag || !canvas.hasPointerCapture(event.pointerId))) return;
    if (event.type === 'pointerdown' && (drag || patrol)) canvas.setPointerCapture(event.pointerId);
    if (cursor) prompt.textContent = game.tip;
    cursor = undefined;
    const box = canvas.getBoundingClientRect();
    round.tap((event.clientX - box.left) * 300 / box.width, (event.clientY - box.top) * 400 / box.height);
    paint();
  }
  canvas.addEventListener('pointerdown', pointer, options);
  canvas.addEventListener('pointermove', pointer, options);
  function stopClimbing(cancel: boolean) {
    if (!running || !patrol) return;
    round.release(cancel);
    paint();
  }
  canvas.addEventListener('pointerup', e => { if (e.isPrimary) stopClimbing(false); }, options);
  canvas.addEventListener('pointercancel', e => { if (e.isPrimary) stopClimbing(true); }, options);
  canvas.addEventListener('blur', () => stopClimbing(true), options);
  canvas.addEventListener('keyup', e => {
    if (e.key === ' ' || e.key === 'Enter') stopClimbing(false);
  }, options);
  canvas.addEventListener('keydown', e => {
    if (!running) return;
    const f = round.snapshot();
    const confirm = e.key === ' ' || e.key === 'Enter';
    if (confirm && (f.calls || f.shells || f.salt || f.patrol)) {
      const target = cursor ?? f.player;
      if (!e.repeat) round.tap(target.x, target.y);
    } else if (!f.calls && !f.patrol && e.key.startsWith('Arrow')) {
      const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
      const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
      if (f.shells || f.salt) {
        if (!cursor) prompt.textContent = f.salt ? '方向键选格，空格落脚。左上角躲风。' : '方向键选格，空格或回车落脚。避开红圈。';
        const from = cursor ?? f.player;
        const col = clamp(Math.floor(from.x * f.cols / 300) + dx, 0, f.cols - 1);
        const row = clamp(Math.floor(from.y * f.rows / 400) + dy, 0, f.rows - 1);
        cursor = cell(row * f.cols + col, f.cols, f.rows);
      } else round.tap(f.player.x + dx * 50, f.player.y + dy * 50);
    } else return;
    e.preventDefault();
    paint();
  }, options);
  start.addEventListener('click', () => {
    running = true;
    start.style.visibility = 'hidden';
    canvas.focus({ preventScroll: true });
    frame = requestAnimationFrame(update);
  }, { ...options, once: true });
  container.querySelector('#coast-leave')!.addEventListener('click', () => {
    cleanup(); params.onCancel();
  }, options);
  paint();
  return cleanup;
}
