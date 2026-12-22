import { cell, type CoastFrame, type Point } from './coast-round.ts';

export function readCoastPalette(canvas: HTMLCanvasElement) {
  const style = getComputedStyle(canvas);
  const read = (token: string) => style.getPropertyValue(token).trim();
  return {
    night: read('--coast-night'),
    silhouette: read('--coast-silhouette'),
    wingtip: read('--coast-wingtip'),
    net: read('--coast-net'),
    dusk: read('--coast-dusk'),
    ink: read('--coast-ink'),
    shadow: read('--coast-shadow'),
    grass: read('--coast-grass'),
    falcon: read('--coast-falcon'),
    coat: read('--coast-coat'),
    swell: read('--coast-swell'),
    horizon: read('--coast-horizon'),
    wall: read('--coast-wall'),
    water: read('--coast-water'),
    blades: read('--coast-blades'),
    primaries: read('--coast-primaries'),
    island: read('--coast-island'),
    mast: read('--coast-mast'),
    sky: read('--coast-sky'),
    hat: read('--coast-hat'),
    feathers: read('--coast-feathers'),
    grid: read('--coast-grid'),
    stone: read('--coast-stone'),
    shoots: read('--coast-shoots'),
    danger: read('--coast-danger'),
    sandShadow: read('--coast-sand-shadow'),
    alert: read('--coast-alert'),
    rust: read('--coast-rust'),
    crown: read('--coast-crown'),
    rotor: read('--coast-rotor'),
    skin: read('--coast-skin'),
    sand: read('--coast-sand'),
    mud: read('--coast-mud'),
    shellShade: read('--coast-shell-shade'),
    bib: read('--coast-bib'),
    warning: read('--coast-warning'),
    glint: read('--coast-glint'),
    haze: read('--coast-haze'),
    light: read('--coast-light'),
    glass: read('--coast-glass'),
    gold: read('--coast-gold'),
    halo: read('--coast-halo'),
    beam: read('--coast-beam'),
    paper: read('--coast-paper'),
    streak: read('--coast-streak'),
  };
}

const birdPixels = [
  '     ##     ', '     ##     ', '     ##     ', '    #ww#    ',
  '##  #ww#  ##', '#g##woow##g#', ' #gggooggg# ', '  ##gwwg##  ',
  '    #ww#    ', '    #gg#    ', '    ####    ',
];

export function drawCoast(ctx: CanvasRenderingContext2D, f: CoastFrame, preview: boolean,
  colors: ReturnType<typeof readCoastPalette>, cursor?: Point) {
  const { ink, paper, gold, rust } = colors;
  const t = f.elapsed;
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
  }
  function circle(x: number, y: number, r: number, color: string, rim?: string) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function path(d: string, color: string, rim = '', width = 2) {
    const p = new Path2D(d);
    if (color) { ctx.fillStyle = color; ctx.fill(p); }
    if (rim) { ctx.lineWidth = width; ctx.strokeStyle = rim; ctx.stroke(p); }
  }
  function at(x: number, y: number, draw: () => void) {
    ctx.save(); ctx.translate(x, y); draw(); ctx.restore();
  }
  function wing(x: number, y: number, size: number, dark: boolean) {
    at(x, y, () => {
      ctx.scale(size, size);
      path('M0 -15Q-4 -12 -5 -6Q-16 -12 -30 -8L-13 3 -4 6 -6 14H6L4 6 13 3 30 -8Q16 -12 5 -6Q4 -12 0 -15', dark ? colors.falcon : paper, ink, 1.6);
      path('M-29 -8L-15 -5 -12 2ZM29 -8L15 -5 12 2Z', dark ? colors.wingtip : colors.primaries);
      if (!dark) {
        circle(0, -6, 5, colors.crown);
        rect(-1, -20, 2, 7, ink); rect(-2, -21, 4, 3, ink);
      }
    });
  }
  function pixelBird(x: number, y: number) {
    const palette: Record<string, string> = { '#': colors.silhouette, w: paper, o: colors.bib, g: colors.feathers };
    birdPixels.forEach((row, i) => [...row].forEach((v, j) => {
      if (palette[v]) rect(Math.round(x) + j * 3 - 18, Math.round(y) + i * 3 - 16, 3, 3, palette[v]);
    }));
  }
  ctx.clearRect(0, 0, 300, 400);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, f.night ? colors.night : colors.sky);
  sky.addColorStop(1, f.night ? colors.horizon : colors.haze);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 300, 400);
  if (f.lane || f.flock) {
    for (let i = 0; i < 36; i++) {
      const x = (i * 67) % 300, y = (i * 39 + 24 * t) % 420 - 10;
      if (f.night) rect(x, y, 2, 2, i % 2 ? paper : gold);
      else rect(x, y, 8 + i % 5 * 6, 2, colors.streak);
    }
    if (!f.night) {
      const water = f.flock ? 352 : 397 - 86 * t / f.duration;
      at(0, water, () => {
        path('M0 0Q60 -22 120 0T240 0T360 0V100H0Z', colors.water, paper);
        path('M0 22Q70 4 145 22T300 22V100H0Z', colors.swell, paper);
      });
    }
    if (f.flock) {
      for (let i = 0; i < 23; i++) {
        const y = 24 + i * 9;
        const x = f.preview + (f.center - f.preview) * y / 280 + 72 * Math.sin(i * 4 + t);
        wing(x, y, .23 + i / 95, Math.sin(i * .5 + t * 2) > .5);
      }
      circle(f.center, 280, f.radius, colors.halo, gold);
      circle(f.center, 280, f.radius - 4, 'transparent', paper);
      wing(f.player.x, 303 + f.falconDist * .78, 1.25, true);
    } else {
      const { gap, glass, island } = f.obstacle;
      const y = preview ? 102 : f.obstacle.y;
      if (preview || f.insight || island) {
        ctx.setLineDash([5, 8]); path(`M${gap} ${y}V310`, '', gold, 3); ctx.setLineDash([]);
      }
      if (island) {
        at(gap, y, () => {
          path('M-48 6Q-25 -20 10 -12Q40 -10 48 5Q0 26 -48 6Z', colors.island, paper);
          rect(-2, -48, 4, 51, ink); rect(0, -48, 28, 17, gold);
        });
      } else for (const side of [-1, 1]) {
        const edge = gap + side * 56;
        if (!f.night) {
          at(edge, y, () => {
            ctx.scale(side, 1);
            rect(0, -17, 240, 32, colors.wall);
            for (let i = 0; i < 9; i++) rect(1 + i * 30, -15, 28, 20, colors.stone);
            path('M5 -24L19 -52 34 -28 19 -8Z', rust, paper);
            path('M5 -24L34 -28M19 -52V-8', '', gold);
          });
        } else if (glass) {
          at(edge, y, () => {
            ctx.scale(side, 1); rect(0, -38, 240, 69, colors.glass); rect(0, -30, 240, 54, colors.silhouette);
            for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) rect(4 + i * 20, j * 17 - 26, 15, 12, i % 3 ? gold : paper);
          });
        } else {
          for (let i = 0; i < 3; i++) at(edge + side * (40 + i * 88), y, () => {
            rect(-4, 0, 8, 83, colors.mast);
            circle(0, 0, 40, colors.rotor, colors.warning); ctx.rotate(t * 2);
            for (let j = 0; j < 3; j++) {
              ctx.rotate(Math.PI * 2 / 3); path('M-4 0L-3 -35 2 -39 5 -9Z', paper);
            }
            circle(0, 0, 6, rust);
          });
        }
      }
    }
    if (f.night) pixelBird(f.player.x, f.player.y);
    else wing(f.player.x, f.player.y, 1, false);
  } else if (f.steps || f.shells) {
    for (let i = 0; i < f.cols * f.rows; i++) {
      const { x, y } = cell(i, f.cols, f.rows);
      const w = 300 / f.cols, h = 400 / f.rows;
      rect(x - w / 2, y - h / 2, w + 1, h + 1, (i * 7 % 11 < 6) ? colors.sand : colors.mud);
      rect(x - 18, y + 12, 9, 3, colors.sandShadow); rect(x + 10, y - 17, 6, 3, colors.glint);
      if (f.steps) {
        rect(x - w / 2, y - h / 2, 2, h, colors.grid); rect(x - w / 2, y - h / 2, w, 2, colors.grid);
        if (f.grass.has(i)) {
          rect(x - 24, y - 24, 48, 48, colors.grass);
          for (let k = -16; k <= 16; k += 8) {
            rect(x + k, y - (i + k + 22) % 19, 5, 23, colors.blades); rect(x + k - 4, y - 10, 4, 9, colors.shoots);
          }
          if (f.insight && f.clearing.includes(i)) rect(x - 16, y - 3, 32, 6, gold);
        } else if (i === f.cols - 1) {
          rect(x - 9, y - 16, 4, 34, ink); rect(x - 5, y - 16, 21, 15, rust); rect(x - 5, y - 16, 21, 4, paper);
        } else {
          if (f.adjacent(i)) { ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.strokeRect(x - 21, y - 21, 42, 42); }
          if (f.worms.has(i)) path('M'+(x-12)+' '+(y+4)+'q5 -16 12 -4t12 -5', '', rust, 6);
        }
      } else if (f.food.has(i)) at(x, y, () => {
        rect(-14, -7, 28, 14, ink); rect(-9, -12, 18, 23, ink);
        rect(-12, -5, 24, 10, gold); rect(-7, -10, 14, 18, paper);
        rect(-3, -5, 5, 11, colors.shellShade); rect(-8, 11, 16, 3, paper);
      });
    }
    if (f.shells) for (const w of f.walkers) at(w.x, w.y, () => {
      circle(0, 0, f.alert, colors.alert, colors.danger);
      rect(-8, -5, 16, 19, colors.coat); rect(-6, -17, 12, 12, colors.skin);
      rect(-12, -18, 24, 4, ink); rect(-7, -24, 14, 6, colors.hat);
      rect(-7, 14, 5, 8, ink); rect(2, 14, 5, 8, ink); rect(9, 4, 9, 12, rust);
    });
    pixelBird(f.player.x, f.player.y);
    if (cursor) {
      ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.strokeRect(cursor.x - 24, cursor.y - 26, 48, 52);
      ctx.lineWidth = 3; ctx.strokeStyle = gold; ctx.strokeRect(cursor.x - 24, cursor.y - 26, 48, 52);
    }
  } else {
    rect(0, 0, 300, 400, colors.dusk);
    const x = preview ? 150 : 150 + f.light.offset * 102;
    path(`M150 12L${x-86} 330H${x+86}Z`, colors.beam);
    circle(150, 23, 11, gold, ink);
    for (let i = -300; i <= 600; i += 36) path(`M${i} 64l300 308M${i} 64l-300 308`, '', colors.net, 1.6);
    if (f.light.lit || preview) {
      circle(150, 205, 53, colors.light, gold); circle(150, 205, 62, 'transparent', paper);
    }
    wing(150, 205, 1.45, false);
    for (let i = 0; i < f.calls; i++) circle(150 + (i - 1) * 30, 355, 9, i < f.points ? gold : colors.shadow, paper);
    ctx.textAlign = 'center'; ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = paper;
    ctx.fillText(preview || f.light.lit ? (f.light.called ? '听见了' : '轻点鸣叫') : '保持安静', 150, 304);
  }
  if (f.flash) { ctx.strokeStyle = rust; ctx.lineWidth = 10; ctx.strokeRect(0, 0, 300, 400); }
}
