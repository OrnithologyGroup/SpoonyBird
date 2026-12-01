/* ============================================================
   _app.js · 前端薄状态层（P3）· v1.0
   ------------------------------------------------------------
   职责边界（改代码前先看这段）：
     · 本文件只管「数据 + 状态 + 时序」
     · 颜色 / 描边 / 圆角 / 动画曲线 → tokens.css、_shell.css
     · 素材 → svg/ 与 scenes/，本文件只写相对路径

   要改玩法只动下面三块：
     1) STATIONS —— 站点（数组顺序 = 迁徙顺序）
     2) FEED     —— 食物气泡的种类与落点（百分比，相对 .scene 盒）
     3) CONFIG   —— 数值（收菜范围、各动作时长、补泡间隔）

   对外 API（window.App）：
     App.state                    当前状态（只读用）
     App.setQuill(name, ms)       切角色态：idle / eat / fly / trapped
     App.collect(srcEl?)          收一次菜
     App.setStation(no)           换站（带 fly 过渡）
     App.go(url, stationNo)       跳页并记住当前站
     App.reset()                  清本地存档

   无框架、无构建步骤，直接 <script src="_app.js"></script>。
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 1. 站点表 ---------- */
  var STATIONS = [
    { no: 1, id: 'chukotka', cn: '楚科奇',   en: 'Chukotka', art: '../scenes/01-chukotka.jpg' },
    { no: 2, id: 'yalu',     cn: '鸭绿江口', en: 'Yalu',     art: '../scenes/03-yalu.jpg' },
    { no: 3, id: 'tiaozini', cn: '条子泥',   en: 'Tiaozini', art: '../scenes/02-tiaozini.jpg' }
  ];

  /* ---------- 2. 食物气泡 ---------- */
  /* x / y 是气泡中心相对 .scene 的百分比；换位置只改这两个数 */
  var FEED = [
    { food: 'shrimp', icon: '../svg/icons/shrimp.svg', label: '虾',   x: 20, y: 29 },
    { food: 'clam',   icon: '../svg/icons/clam.svg',   label: '贝',   x: 75, y: 37 },
    { food: 'worm',   icon: '../svg/icons/worm.svg',   label: '沙蚕', x: 21, y: 72 }
  ];

  /* ---------- 3. 数值 ---------- */
  var CONFIG = {
    startFood: 128,
    gainMin: 1,
    gainMax: 3,
    eatMs: 620,
    flyMs: 1150,
    respawnMs: 2400,
    idleMs: 9000,
    storeKey: 'spoonbill.state.v1'
  };

  var state = {
    station: 1,
    food: CONFIG.startFood,
    quill: 'idle'
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var dom = {};
  var timers = { eat: 0, fly: 0, idle: 0 };
  var bubbleSeq = 0;

  /* ---------- 存档 ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(CONFIG.storeKey);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved && typeof saved.food === 'number') state.food = saved.food;
      if (saved && saved.station) state.station = saved.station;
    } catch (e) { /* 存档坏了就当没有 */ }
  }

  function save() {
    try {
      localStorage.setItem(CONFIG.storeKey, JSON.stringify({
        food: state.food, station: state.station
      }));
    } catch (e) { /* 隐私模式忽略 */ }
  }

  /* ---------- 角色四态 ---------- */
  function setQuill(name, ms) {
    if (!dom.actor) return;
    clearTimeout(timers.eat);
    state.quill = name;
    dom.actor.setAttribute('data-quill', name);

    var map = {
      eat: '../svg/quill-eat.svg',
      fly: '../svg/quill-fly.svg',
      trapped: '../svg/quill-trapped.svg',
      idle: '../svg/quill-master.svg'
    };
    var img = $('img', dom.actor);
    if (img && map[name] && img.getAttribute('src').indexOf(map[name]) === -1) {
      img.setAttribute('src', map[name]);
    }

    if (ms) {
      timers.eat = setTimeout(function () { setQuill('idle'); }, ms);
    }
  }

  /* ---------- 收菜 ---------- */
  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  function collect(srcEl) {
    var gain = randInt(CONFIG.gainMin, CONFIG.gainMax);
    state.food += gain;
    renderHud(true);
    save();

    setQuill('eat', CONFIG.eatMs);

    if (srcEl) popBubble(srcEl);

    spawnFloat('+' + gain);
    return gain;
  }

  /* 气泡被吃掉：缩一下消失，再从池里补一个新的 */
  function popBubble(el) {
    el.classList.add('is-gone');
    setTimeout(function () {
      el.remove();
      setTimeout(function () { newBubble(); }, CONFIG.respawnMs);
    }, 380);
  }

  /* 在场景里随机落一个新气泡 */
  function newBubble() {
    if (!dom.scene || $$('.bubble:not(.is-gone)', dom.scene).length >= FEED.length) return;
    var used = $$('.bubble:not(.is-gone)', dom.scene).map(function (b) { return b.getAttribute('data-food'); });
    var pool = FEED.filter(function (f) { return used.indexOf(f.food) === -1; });
    if (!pool.length) return;
    var f = pool[Math.floor(Math.random() * pool.length)];
    var x = f.x + randInt(-6, 6), y = f.y + randInt(-5, 5);
    dom.scene.insertBefore(makeBubble(f, x, y), dom.scene.querySelector('.scene__hint'));
  }

  function makeBubble(f, x, y) {
    var b = document.createElement('div');
    b.className = 'bubble is-new';
    b.setAttribute('data-food', f.food);
    b.style.setProperty('--bx', x + '%');
    b.style.setProperty('--by', y + '%');
    b.style.animationDelay = '0ms';
    b.innerHTML = '<img src="' + f.icon + '" alt="' + f.label + '">';
    b.addEventListener('click', function (ev) {
      ev.stopPropagation();
      collect(b);
    });
    return b;
  }

  function renderBubbles() {
    if (!dom.scene) return;
    $$('.bubble', dom.scene).forEach(function (b) { b.remove(); });
    FEED.forEach(function (f) {
      dom.scene.insertBefore(makeBubble(f, f.x, f.y), dom.scene.querySelector('.scene__hint'));
    });
  }

  /* 飘字：+N */
  function spawnFloat(text) {
    if (!dom.scene) return;
    var el = document.createElement('div');
    el.className = 'float-num';
    el.textContent = text;
    el.style.left = '50%';
    el.style.top = '58%';
    dom.scene.appendChild(el);
    setTimeout(function () { el.remove(); }, 900);
  }

  /* ---------- HUD ---------- */
  function renderHud(bump) {
    if (!dom.count) return;
    dom.count.textContent = String(state.food);
    if (bump) {
      dom.count.classList.remove('is-bump');
      void dom.count.offsetWidth;
      dom.count.classList.add('is-bump');
    }
  }

  /* ---------- 换站 ---------- */
  function station(no) {
    return STATIONS.filter(function (s) { return s.no === Number(no); })[0] || STATIONS[0];
  }

  function applyStation(no, instant) {
    var s = station(no);
    state.station = s.no;

    if (dom.phone) dom.phone.setAttribute('data-station', String(s.no));

    if (dom.tagNo) dom.tagNo.textContent = '第 ' + s.no + ' 站';
    if (dom.tagCn) dom.tagCn.textContent = s.cn;
    if (dom.tagEn) dom.tagEn.textContent = s.en;

    if (dom.art && dom.art.getAttribute('src') !== s.art) {
      if (instant) {
        dom.art.setAttribute('src', s.art);
      } else {
        var next = dom.art.cloneNode(false);
        next.removeAttribute('class');
        next.className = 'scene__art scene__art--next';
        next.setAttribute('src', s.art);
        next.setAttribute('alt', s.cn);
        dom.art.parentNode.insertBefore(next, dom.art.nextSibling);
        /* 图加载完再交叉淡入，避免白闪 */
        var done = function () {
          next.classList.add('is-in');
          dom.art.classList.add('is-out');
          setTimeout(function () {
            dom.art.setAttribute('src', s.art);
            dom.art.setAttribute('alt', s.cn);
            dom.art.classList.remove('is-out');
            next.remove();
          }, 560);
        };
        if (next.complete) done(); else next.addEventListener('load', done, { once: true });
      }
    }
    save();
  }

  function setStation(no) {
    if (Number(no) === state.station) return;
    setQuill('fly', CONFIG.flyMs);
    setTimeout(function () { applyStation(no, false); }, 260);
  }

  /* 预加载：进站前把三张图都拉一遍，切站不白 */
  function preload() {
    STATIONS.forEach(function (s) { var i = new Image(); i.src = s.art; });
  }

  /* ---------- 跳页 ---------- */
  function go(url, stationNo) {
    if (stationNo) { state.station = Number(stationNo); save(); }
    location.href = url;
  }

  function reset() {
    localStorage.removeItem(CONFIG.storeKey);
    state.food = CONFIG.startFood;
    state.station = 1;
    renderHud(false);
  }

  /* ---------- 空闲扰动：每隔一会儿换一处气泡轻轻晃 ---------- */
  function idleTick() {
    if (state.quill !== 'idle') return;
    var list = $$('.bubble:not(.is-gone)', dom.scene || document);
    if (!list.length) return;
    var b = list[Math.floor(Math.random() * list.length)];
    b.classList.add('is-wiggle');
    setTimeout(function () { b.classList.remove('is-wiggle'); }, 1200);
  }

  /* ---------- 初始化 ---------- */
  function init() {
    load();

    dom.phone = $('.phone');
    dom.scene = $('.scene');
    dom.actor = $('.scene__actor');
    dom.count = $('.hud__count');
    dom.art = $('.scene__art');
    dom.tagNo = $('.scene__tag span');
    dom.tagCn = $('.scene__tag b');
    dom.tagEn = $('.scene__tag i');

    if (dom.count) renderHud(false);

    if (dom.scene) {
      /* 用页面里已有的三个气泡当模板：位置全部交给 FEED */
      renderBubbles();

      dom.scene.addEventListener('click', function (ev) {
        if (ev.target.closest('.bubble')) return;   /* 气泡自己处理 */
        if (ev.target.closest('.scene__hint')) return;
        collect(null);
      });
    }

    if (dom.art) applyStation(state.station, true);

    /* 联调入口：?station=2/3 直接落到指定站，?quill=trapped 直接看事件态 */
    var qs = new URLSearchParams(location.search);
    if (qs.get('station')) applyStation(qs.get('station'), true);

    var q = qs.get('quill');
    setQuill(q || 'idle', q && q !== 'idle' ? 4000 : 0);

    preload();
    timers.idle = setInterval(idleTick, CONFIG.idleMs);

    /* 「出发」按钮：把目标站先写进存档，回到主页直接落在新站 */
    $$('[data-depart]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        go(a.getAttribute('href'), a.getAttribute('data-depart'));
      });
    });

    /* 键盘：1/2/3 换站，空格收菜（方便录屏与联调） */
    document.addEventListener('keydown', function (e) {
      if (e.key === '1' || e.key === '2' || e.key === '3') setStation(Number(e.key));
      if (e.code === 'Space') { e.preventDefault(); collect(null); }
      if (e.key === 't' || e.key === 'T') setQuill('trapped', 3000);
    });
  }

  window.App = {
    state: state,
    CONFIG: CONFIG,
    STATIONS: STATIONS,
    FEED: FEED,
    setQuill: setQuill,
    collect: collect,
    setStation: setStation,
    applyStation: applyStation,
    go: go,
    reset: reset,
    init: init
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
