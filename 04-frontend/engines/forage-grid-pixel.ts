/**
 * 04-frontend/engines/forage-grid-pixel.ts
 * 【Style D 俏皮像素微引擎】GAME-01《苔原勺喙扫食》
 *
 * 严格遵循设计规范：
 * - 画风由后端 Visual.mode === 'pixel' 触发；
 * - 所有局部临时变量（连击、波纹生命、小虫坐标、实时分）仅存活于本引擎内，
 *   挑战结束时只向后端提交纯净的 MiniGameResult ({ miniGameId, grade, score })！
 * - 响应后端注入的 modifiers：agilityMod / scanRadiusMod / fatiguePenalty / rippleExtendSec。
 */

import type { ChallengeGrade, MiniGame, MiniGameResult } from '../../01-types/index.ts';

interface PixelTarget {
  id: number;
  x: number;
  y: number;
  kind: 'larva' | 'golden_shrimp' | 'gravel';
  ttl: number;
  maxTtl: number;
  pulse: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  ttl: number;
}

export interface LaunchForagePixelParams {
  readonly container: HTMLElement;
  readonly miniGame: MiniGame;
  readonly modifiers: Readonly<Record<string, number | boolean>>;
  readonly insightActive: boolean;
  readonly onFinish: (result: MiniGameResult) => void;
  readonly onCancel: () => void;
}

export function launchForageGridPixel(params: LaunchForagePixelParams): () => void {
  const { container, miniGame, modifiers, insightActive, onFinish, onCancel } = params;
  const cfg = miniGame.config;
  const durationSec = cfg.engine === 'ForageGrid' ? cfg.sec : 22;
  const targetsThresh = cfg.targetScore;

  const scanRadiusMod = Number(modifiers.scanRadiusMod ?? 1.0);
  const rippleExtendSec = Number(modifiers.rippleExtendSec ?? 0);
  const fatiguePenalty = Boolean(modifiers.fatiguePenalty);

  // 低分辨率原生像素画布（180×220）放大后获得真正锐利的 Hi-Bit Cozy Pixel 观感
  const W = 180;
  const H = 220;

  container.innerHTML = `
    <div class="overlay-backdrop">
      <div class="modal-sheet pixel-modal">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div>
            <span class="tag-pill pixel">STYLE D · PIXEL CHALLENGE</span>
            <h3 style="margin:6px 0 2px;font-size:16px;color:#FFE79B;">${miniGame.title}</h3>
          </div>
          <button class="btn btn-soft" id="px-cancel" style="padding:6px 10px;font-size:11px;">暂离</button>
        </div>

        <p style="margin:0 0 8px;font-size:11.5px;color:#C8D7E4;line-height:1.45;">
          ${miniGame.tip}
        </p>

        ${insightActive && miniGame.insightHint ? `
          <div style="margin-bottom:8px;padding:6px 9px;border-radius:8px;background:#3A2F15;border:1px solid #E5B94C;font-size:11px;color:#FFE48A;">
            [直觉激活] ${miniGame.insightHint}
          </div>
        ` : ''}

        <div class="pixel-hud">
          <span>TIME <strong id="px-time">${durationSec.toFixed(1)}s</strong></span>
          <span>SCORE <strong id="px-score" style="color:#7AF263;">0</strong></span>
          <span>COMBO <strong id="px-combo" style="color:#FFCB57;">x0</strong></span>
        </div>

        <div class="pixel-canvas-wrap">
          <canvas class="pixel-canvas" id="px-canvas" width="${W}" height="${H}"></canvas>
        </div>

        <div style="margin-top:8px;display:flex;justify-content:space-between;font-size:11px;color:#A8BDD0;">
          <span>目标：S >= ${targetsThresh[0]} · A >= ${targetsThresh[1]} · B >= ${targetsThresh[2]}</span>
          <span>${fatiguePenalty ? '[低体脂：移速略降]' : '在浅水里拖动/轻点横扫'}</span>
        </div>
      </div>
    </div>
  `;

  const canvas = container.querySelector<HTMLCanvasElement>('#px-canvas')!;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const timeEl = container.querySelector<HTMLElement>('#px-time')!;
  const scoreEl = container.querySelector<HTMLElement>('#px-score')!;
  const comboEl = container.querySelector<HTMLElement>('#px-combo')!;

  let score = 0;
  let combo = 0;
  let remaining = durationSec;
  let running = true;
  let rafId = 0;
  let lastTs = performance.now();
  let spawnTimer = 0;
  let nextId = 1;

  // 像素小勺坐标与平滑追踪指针
  const bird = { x: W * 0.5, y: H * 0.62, tx: W * 0.5, ty: H * 0.62, sweepPhase: 0, facing: 1 };
  const entities: PixelTarget[] = [];
  const floaters: FloatingText[] = [];

  const spawnEntity = () => {
    const r = Math.random();
    const kind: PixelTarget['kind'] = r < 0.22 ? 'golden_shrimp' : r < 0.78 ? 'larva' : 'gravel';
    const baseTtl = kind === 'golden_shrimp' ? 2.4 + rippleExtendSec : kind === 'larva' ? 3.2 : 3.8;
    entities.push({
      id: nextId++,
      x: 20 + Math.random() * (W - 40),
      y: 44 + Math.random() * (H - 64),
      kind,
      ttl: baseTtl,
      maxTtl: baseTtl,
      pulse: Math.random() * Math.PI * 2,
    });
  };

  for (let i = 0; i < 5; i += 1) spawnEntity();

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * W;
    const ny = ((clientY - rect.top) / rect.height) * H;
    bird.tx = Math.max(14, Math.min(W - 14, nx));
    bird.ty = Math.max(36, Math.min(H - 14, ny));
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.buttons > 0 || e.pointerType === 'mouse' || e.pointerType === 'touch') {
      updatePointer(e.clientX, e.clientY);
    }
  };
  const onPointerDown = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    updatePointer(e.clientX, e.clientY);
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);

  const cleanup = () => {
    running = false;
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    container.innerHTML = '';
  };

  container.querySelector('#px-cancel')?.addEventListener('click', () => {
    cleanup();
    onCancel();
  });

  /** 绘制可爱像素风勺嘴鹬精灵 */
  const drawPixelSpoony = (bx: number, by: number, facing: number, sweepOffset: number) => {
    const px = Math.round(bx);
    const py = Math.round(by);
    // 水面阴影
    ctx.fillStyle = 'rgba(18, 38, 52, 0.38)';
    ctx.fillRect(px - 8, py + 7, 16, 4);
    // 细黑双腿
    ctx.fillStyle = '#181C22';
    ctx.fillRect(px - 3, py + 3, 2, 6);
    ctx.fillRect(px + 2, py + 3, 2, 6);
    // 圆胖白腹 + 深褐背羽
    ctx.fillStyle = '#FAF6EB';
    ctx.fillRect(px - 7, py - 3, 14, 7);
    ctx.fillStyle = '#6E4C36';
    ctx.fillRect(px - 6, py - 6, 12, 5);
    ctx.fillStyle = '#D9945E';
    ctx.fillRect(px - 4, py - 5, 8, 2);
    // 锈红头颈
    const hx = px + facing * 6;
    ctx.fillStyle = '#CC6038';
    ctx.fillRect(hx - 4, py - 9, 8, 7);
    // 亮晶晶黑眼睛
    ctx.fillStyle = '#111111';
    ctx.fillRect(hx + (facing > 0 ? 1 : -3), py - 7, 2, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(hx + (facing > 0 ? 1 : -3), py - 7, 1, 1);
    // 标志性左右横扫小黑勺！
    const billX = hx + facing * 5;
    const billY = py - 3 + Math.round(sweepOffset);
    ctx.fillStyle = '#14171C';
    ctx.fillRect(billX - 2, billY - 1, 6, 2);
    ctx.fillRect(billX + (facing > 0 ? 2 : -4), billY - 2, 4, 4);
  };

  const renderFrame = (dt: number) => {
    // 1. 像素极地浅滩分层背景
    ctx.fillStyle = '#9BC2CF'; // 极地雾天
    ctx.fillRect(0, 0, W, 32);
    ctx.fillStyle = '#739D77'; // 远处苔原草线
    ctx.fillRect(0, 26, W, 8);
    ctx.fillStyle = '#B8A889'; // 砾石滩边
    ctx.fillRect(0, 34, W, 8);
    ctx.fillStyle = '#4B7E96'; // 浅水洼底色
    ctx.fillRect(0, 42, W, H - 42);

    // 水面像素波纹条
    ctx.fillStyle = 'rgba(182, 224, 238, 0.28)';
    for (let row = 54; row < H; row += 22) {
      const shift = Math.round(Math.sin(remaining * 2 + row) * 6);
      ctx.fillRect(14 + shift, row, 26, 2);
      ctx.fillRect(102 - shift, row + 7, 30, 2);
    }

    // 2. 更新小勺平滑移动与横扫半径
    const speed = fatiguePenalty ? 0.14 : 0.22;
    const dx = bird.tx - bird.x;
    const dy = bird.ty - bird.y;
    if (Math.abs(dx) > 0.6) bird.facing = dx > 0 ? 1 : -1;
    bird.x += dx * speed;
    bird.y += dy * speed;
    bird.sweepPhase += dt * 13;

    const scoopRadius = 15 * scanRadiusMod;

    // 3. 生成与更新水底猎物/砾石
    spawnTimer += dt;
    if (spawnTimer >= 0.52 && entities.length < 9) {
      spawnTimer = 0;
      spawnEntity();
    }

    for (let i = entities.length - 1; i >= 0; i -= 1) {
      const ent = entities[i];
      ent.ttl -= dt;
      ent.pulse += dt * 6;
      if (ent.ttl <= 0) {
        entities.splice(i, 1);
        continue;
      }

      // 碰撞检测（勺喙触觉捕捉）
      const dist = Math.hypot(ent.x - bird.x, ent.y - bird.y);
      if (dist <= scoopRadius) {
        if (ent.kind === 'gravel') {
          combo = 0;
          score = Math.max(0, score - 2);
          floaters.push({ x: ent.x, y: ent.y - 6, text: '邦! -2', color: '#FF7D73', ttl: 0.7 });
        } else {
          combo += 1;
          const bonus = combo >= 4 ? 1 : 0;
          const pts = (ent.kind === 'golden_shrimp' ? 5 : 2) + bonus;
          score += pts;
          floaters.push({
            x: ent.x,
            y: ent.y - 6,
            text: ent.kind === 'golden_shrimp' ? `+${pts} 金虾!` : `+${pts}`,
            color: ent.kind === 'golden_shrimp' ? '#FFE26A' : '#8CF576',
            ttl: 0.75,
          });
        }
        entities.splice(i, 1);
        continue;
      }

      // 绘制像素实体
      const ex = Math.round(ent.x);
      const ey = Math.round(ent.y);
      if (ent.kind === 'gravel') {
        ctx.fillStyle = '#535D66';
        ctx.fillRect(ex - 5, ey - 3, 10, 6);
        ctx.fillStyle = '#7E8A94';
        ctx.fillRect(ex - 4, ey - 3, 6, 2);
      } else {
        const ringR = 5 + Math.round((Math.sin(ent.pulse) + 1) * 2.5);
        ctx.strokeStyle = ent.kind === 'golden_shrimp' ? '#FFE164' : '#B5ECFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(ex - ringR, ey - Math.round(ringR * 0.6), ringR * 2, Math.round(ringR * 1.2));

        ctx.fillStyle = ent.kind === 'golden_shrimp' ? '#FFB833' : '#F27D65';
        ctx.fillRect(ex - 3, ey - 2, 6, 3);
        ctx.fillStyle = '#FFF5CC';
        ctx.fillRect(ex - 2, ey - 2, 2, 1);
      }
    }

    // 4. 绘制小勺本体 + 触觉扫描光圈
    ctx.strokeStyle = 'rgba(255, 241, 168, 0.42)';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      Math.round(bird.x - scoopRadius),
      Math.round(bird.y - scoopRadius * 0.75),
      Math.round(scoopRadius * 2),
      Math.round(scoopRadius * 1.5),
    );
    drawPixelSpoony(bird.x, bird.y, bird.facing, Math.sin(bird.sweepPhase) * 2.4);

    // 5. 绘制像素飘字
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    for (let i = floaters.length - 1; i >= 0; i -= 1) {
      const f = floaters[i];
      f.ttl -= dt;
      f.y -= dt * 18;
      if (f.ttl <= 0) {
        floaters.splice(i, 1);
        continue;
      }
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }
  };

  const loop = (ts: number) => {
    if (!running) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    remaining = Math.max(0, remaining - dt);

    renderFrame(dt);

    timeEl.textContent = `${remaining.toFixed(1)}s`;
    scoreEl.textContent = String(score);
    comboEl.textContent = `x${combo}`;

    if (remaining <= 0) {
      const grade: ChallengeGrade =
        score >= targetsThresh[0]
          ? 'S'
          : score >= targetsThresh[1]
            ? 'A'
            : score >= targetsThresh[2]
              ? 'B'
              : 'F';
      cleanup();
      onFinish({
        miniGameId: miniGame.id,
        grade,
        score,
      });
      return;
    }

    rafId = requestAnimationFrame(loop);
  };

  rafId = requestAnimationFrame(loop);
  return cleanup;
}
