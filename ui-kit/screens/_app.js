/* ============================================================
   _app.js · 前端薄状态层 · v1.1（P4）
   ------------------------------------------------------------
   职责边界（改代码前先看这段）：
     · 本文件只管「数据 + 状态 + 时序」
     · 颜色 / 描边 / 圆角 / 动画曲线 → tokens.css、_shell.css
     · 素材 → svg/ 与 scenes/，本文件只写相对路径

   要改玩法只动下面五块：
     1) STATIONS  —— 站点（数组顺序 = 迁徙顺序，含场景图与明信片）
     2) FEED      —— 食物气泡的种类与落点（百分比，相对 .scene 盒）
     3) CONFIG    —— 数值（收菜范围、各动作时长、补泡间隔、每日题数）
     4) QUIZ      —— 题库（答案 key、解析、冷知识、答对解锁哪只鸟）
     5) BIRDS / BADGES —— 图鉴与徽章（解锁条件写在 unlock 函数里）

   对外 API（window.App）：
     App.state                    当前状态（只读用）
     App.setQuill(name, ms)       切角色态：idle / eat / fly / trapped
     App.collect(srcEl?)          收一次菜
     App.setStation(no)           换站（带 fly 过渡）
     App.go(url, stationNo)       跳页并记住当前站
     App.answer(key)              答题判定（quiz 屏用）
     App.nextQuestion()           下一题 / 收卷
     App.unlock(id)               解锁图鉴（也用于调试）
     App.reset()                  清本地存档

   无框架、无构建步骤，直接 <script src="_app.js"></script>。
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 1. 站点表 ---------- */
  /* cn 给场景吊牌（短），name 给地图与明信片（长） */
  var STATIONS = [
    { no: 1, id: 'chukotka', cn: '楚科奇',   name: '楚科奇苔原', en: 'Chukotka',
      art: '../scenes/01-chukotka.jpg', postcard: '../postcards/01-chukotka.jpg', pc: '苔原花海',
      meta: '起点 · 繁殖地' },
    { no: 2, id: 'yalu',     cn: '鸭绿江口', name: '鸭绿江口',   en: 'Yalu',
      art: '../scenes/03-yalu.jpg',     postcard: '../postcards/02-yalu.jpg',     pc: '江口万鸟齐飞',
      meta: '停歇地 · 补给' },
    { no: 3, id: 'tiaozini', cn: '条子泥',   name: '条子泥',     en: 'Tiaozini',
      art: '../scenes/02-tiaozini.jpg', postcard: '../postcards/03-tiaozini.jpg', pc: '滩涂日落',
      meta: '当前位置 · 换羽' },
    { no: 4, id: 'huanan',   cn: '华南湿地', name: '华南湿地',   en: 'South China',
      art: '../scenes/04-huanan.jpg',   postcard: '../postcards/04-huanan.jpg',   pc: '红树林的清晨',
      meta: '越冬地 · 潮沟' },
    { no: 5, id: 'thaigulf', cn: '泰国湾',   name: '泰国湾',     en: 'Gulf of Thailand',
      art: '../scenes/05-thaigulf.jpg', postcard: '../postcards/05-thaigulf.jpg', pc: '椰影下的浅滩',
      meta: '越冬地 · 盐田' },
    { no: 6, id: 'mottama',  cn: '莫塔马湾', name: '莫塔马湾',   en: 'Mottama',
      art: '../scenes/06-mottama.jpg',  postcard: '../postcards/06-mottama.jpg',  pc: '金塔与泥滩',
      meta: '终点 · 越冬地' }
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
    quizPerDay: 3,
    quizRightFood: 5,     /* 答对奖励，题里没写 reward 时用这个 */
    quizWrongFood: 1,     /* 答错安慰奖 */
    birdingCost: 10,      /* 出门观鸟：扣多少食物看一只新鸟 */
    flyCost: 45,          /* 换站基础消耗 */
    tailwind: 0.8,        /* 顺风符折扣：实付 = flyCost × tailwind */
    toastMs: 2600,
    storeKey: 'spoonbill.state.v1'
  };

  /* ---------- 4. 题库 ---------- */
  /* answer 是正确选项 key；unlocks 是答对后解锁的图鉴 id（见 BIRDS） */
  var QUIZ = [
    { id: 'q1', q: '勺嘴鹬最独一无二的特征是什么？',
      opts: { A: '勺子形的喙', B: '红色的脚掌', C: '超长的尾羽', D: '会学人说话' },
      answer: 'A',
      explain: '全球只有它一种鸟，喙尖膨大成勺状，用来在泥里左右扫着找吃的。',
      tip: '勺嘴鹬被 IUCN 红色名录列为极危（CR），全球仅存约 443 只，比大熊猫还稀有。',
      unlocks: 'spoonbill' },

    { id: 'q2', q: '勺嘴鹬的喙尖为什么是勺形的？',
      opts: { A: '为了打架更有力', B: '增加触觉感受面积，便于在泥里扫食', C: '为了在水里划水', D: '纯粹是装饰' },
      answer: 'B',
      explain: '勺形喙尖布满触觉小体，插进泥里左右一扫，就能感到沙蚕和虾的动静。',
      tip: '它觅食时几乎不看，全靠喙尖“摸”，所以一片安静的滩涂比一堆食物更重要。',
      unlocks: 'dunlin' },

    { id: 'q3', q: '它每年往返迁徙的总里程大约是多少？',
      opts: { A: '800 公里', B: '3,000 公里', C: '16,000 公里（往返）', D: '500 公里' },
      answer: 'C',
      explain: '单程约 8,000 公里，沿东亚—澳大利西亚迁飞区飞行，往返就是一万六千公里。',
      tip: '一只体重不到 60 克的小鸟，每年要飞完北京到悉尼的距离。',
      unlocks: 'bar_tailed' },

    { id: 'q4', q: '条子泥湿地位于哪个省？',
      opts: { A: '广东', B: '江苏', C: '福建', D: '辽宁' },
      answer: 'B',
      explain: '条子泥在江苏盐城东台，是黄海（渤海）候鸟栖息地世界自然遗产的一部分。',
      tip: '这里是勺嘴鹬南迁路上最重要的“加油站”，一次停歇要长胖近一倍。',
      unlocks: 'oystercatcher' },

    { id: 'q5', q: '勺嘴鹬在“换羽”期最需要的是什么？',
      opts: { A: '安静的滩涂和充足的食物', B: '高大的树木', C: '淡水湖', D: '陡峭的岩壁' },
      answer: 'A',
      explain: '换羽期飞行力最弱，必须停在高潮位淹不到、人少、食物多的滩涂上。',
      tip: '围垦和非法捕鸟网，正是让这些“加油站”一个个消失的主因。',
      unlocks: 'redshank' },

    { id: 'q6', q: 'IUCN 红色名录给勺嘴鹬的等级是？',
      opts: { A: '无危（LC）', B: '近危（NT）', C: '濒危（EN）', D: '极危（CR）' },
      answer: 'D',
      explain: '极危（CR）是红色名录里除“野外灭绝”之外最高的一档。',
      tip: '从“濒危”升到“极危”，它只用了十几年——种群数量下降超过八成。',
      unlocks: 'kentish' },

    { id: 'q7', q: '下面哪种做法真的能帮到迁徙的水鸟？',
      opts: { A: '把滩涂填平种树', B: '在滩涂上放无人机追着拍', C: '退养还滩、拆掉捕鸟网', D: '往滩涂里投喂面包' },
      answer: 'C',
      explain: '恢复滩涂、拆网、减少干扰，是目前最有效的保护手段。',
      tip: '观鸟守则：不靠近、不驱赶、不放无人机。看到鸟抬头，就说明你太近了。',
      unlocks: 'spoonbill' }
  ];

  /* ---------- 5. 图鉴 ---------- */
  /* 初始解锁 5 种；其余靠答题 / 观鸟解锁。locked 用剪影，不用问号（AGENTS N6）
     st = 这只鸟会出现在哪几站（站号数组）；「本站」筛选＝ st 里含 state.station */
  var BIRDS = [
    { id: 'spoonbill',    no: 'No.01', cn: '勺嘴鹬',   latin: 'Calidris pygmaea',        art: '../svg/quill-master.svg',        st: [1, 2, 3, 4, 5, 6] },
    { id: 'great_knot',   no: 'No.04', cn: '大滨鹬',   latin: 'Calidris tenuirostris',   art: '../svg/birds/great_knot.svg',    st: [1, 2, 3] },
    { id: 'red_knot',     no: 'No.05', cn: '红腹滨鹬', latin: 'Calidris canutus',        art: '../svg/birds/red_knot.svg',      st: [2, 3, 4] },
    { id: 'bar_tailed',   no: 'No.07', cn: '斑尾塍鹬', latin: 'Limosa lapponica',        art: '../svg/birds/bar_tailed.svg',    st: [1, 2, 3, 4] },
    { id: 'oystercatcher',no: 'No.12', cn: '蛎鹬',     latin: 'Haematopus ostralegus',   art: '../svg/birds/oystercatcher.svg', st: [3, 4, 5] },
    { id: 'dunlin',       no: 'No.13', cn: '黑腹滨鹬', latin: 'Calidris alpina',         art: '../svg/birds/dunlin.svg',        st: [3, 4, 5] },
    { id: 'kentish',      no: 'No.14', cn: '环颈鸻',   latin: 'Charadrius alexandrinus', art: '../svg/birds/kentish.svg',       st: [2, 3, 4] },
    { id: 'curlew',       no: 'No.16', cn: '白腰杓鹬', latin: 'Numenius arquata',        art: '../svg/birds/curlew.svg',        st: [1, 2, 3] },
    { id: 'redshank',     no: 'No.18', cn: '鹤鹬',     latin: 'Tringa erythropus',       art: '../svg/birds/redshank.svg',      st: [2, 3, 4, 5] },
    { id: 'relict_gull',  no: 'No.21', cn: '遗鸥',     latin: 'Ichthyaetus relictus',    art: '../svg/birds/relict_gull.svg',   st: [1, 2] },
    { id: 'saunders_gull',no: 'No.22', cn: '黑嘴鸥',   latin: 'Saundersilarus saundersi',art: '../svg/birds/saunders_gull.svg', st: [2, 3, 4] },
    { id: 'stork',        no: 'No.23', cn: '东方白鹳', latin: 'Ciconia boyciana',        art: '../svg/birds/stork.svg',         st: [2, 3, 4, 5, 6] }
  ];

  /* 徽章：unlock(state) 返回 true 即点亮 */
  var BADGES = [
    { id: 'km8000', icon: 'medal',   cn: '八千公里', test: function (s) { return s.station >= 2; } },
    { id: 'birdwave', icon: 'birding', cn: '万鸟齐飞', test: function (s) { return s.station >= 3; } },
    { id: 'spooner', icon: 'quiz',   cn: '勺子猎手', test: function (s) { return s.quizRight >= 3; } },
    { id: 'atlas10', icon: 'atlas',  cn: '图鉴十种', test: function (s) { return s.unlocked.length >= 10; } },
    { id: 'shorewatch', icon: 'clam', cn: '滩涂守望', test: function (s) { return s.collected >= 50; } },
    { id: 'allroute', icon: 'depart', cn: '全线抵达', test: function (s) { return s.station >= 6; } }
  ];

  /* ---------- 状态 ---------- */
  var state = {
    station: 1,
    food: CONFIG.startFood,
    quill: 'idle',
    quizDay: '',
    quizDone: 0,        /* 今日已答几题 */
    quizRight: 0,       /* 今日答对几题 */
    quizStreak: 0,      /* 当前连对 */
    quizGain: 0,        /* 今日累计获得食物 */
    answered: [],       /* 今日已答题 id（防重复计分） */
    unlocked: ['spoonbill', 'great_knot', 'red_knot', 'bar_tailed', 'oystercatcher'],
    justUnlocked: [],   /* 待播解锁动画的图鉴 id */
    earned: [],         /* 已弹过提示的徽章 id（防重复弹） */
    collected: 0        /* 累计收菜次数 */
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var dom = {};
  var timers = { eat: 0, fly: 0, idle: 0 };

  /* ---------- 存档 ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(CONFIG.storeKey);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return;
      if (typeof s.food === 'number') state.food = s.food;
      if (s.station) state.station = s.station;
      if (Array.isArray(s.unlocked)) state.unlocked = s.unlocked;
      if (Array.isArray(s.earned)) state.earned = s.earned;
      if (typeof s.collected === 'number') state.collected = s.collected;
      if (s.quizDay === dayKey()) {
        state.quizDay = s.quizDay;
        state.quizDone = s.quizDone || 0;
        state.quizRight = s.quizRight || 0;
        state.quizStreak = s.quizStreak || 0;
        state.quizGain = s.quizGain || 0;
        if (Array.isArray(s.answered)) state.answered = s.answered;
      }
      if (Array.isArray(s.justUnlocked)) state.justUnlocked = s.justUnlocked;
    } catch (e) { /* 存档坏了就当没有 */ }
  }

  function save() {
    try {
      localStorage.setItem(CONFIG.storeKey, JSON.stringify({
        food: state.food,
        station: state.station,
        unlocked: state.unlocked,
        earned: state.earned,
        collected: state.collected,
        quizDay: dayKey(),
        quizDone: state.quizDone,
        quizRight: state.quizRight,
        quizStreak: state.quizStreak,
        quizGain: state.quizGain,
        answered: state.answered,
        justUnlocked: state.justUnlocked
      }));
    } catch (e) { /* 隐私模式忽略 */ }
  }

  function dayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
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
    state.collected += 1;
    renderHud(true);
    save();

    setQuill('eat', CONFIG.eatMs);

    if (srcEl) popBubble(srcEl);

    spawnFloat('+' + gain);
    checkBadges();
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
    checkBadges();
  }

  function setStation(no) {
    if (Number(no) === state.station) return;
    setQuill('fly', CONFIG.flyMs);
    setTimeout(function () { applyStation(no, false); }, 260);
  }

  /* 预加载：进站前把六张图都拉一遍，切站不白 */
  function preload() {
    STATIONS.forEach(function (s) { var i = new Image(); i.src = s.art; });
  }

  /* ---------- 跳页 ---------- */
  function go(url, stationNo) {
    if (stationNo) { state.station = Number(stationNo); save(); }
    location.href = url;
  }

  /* 换站要花食物：实付 = flyCost × 顺风折扣 */
  function flyCost() { return Math.round(CONFIG.flyCost * CONFIG.tailwind); }

  function depart(url, stationNo) {
    var cost = flyCost();
    if (stationNo && Number(stationNo) !== state.station) {
      if (state.food < cost) {
        toast('食物不够飞下一站，还差 ' + (cost - state.food) + ' 份', { kind: 'warn' });
        shakeBtn('[data-depart]');
        return false;
      }
      state.food -= cost;
      save();
    }
    go(url, stationNo);
    return true;
  }

  function reset() {
    localStorage.removeItem(CONFIG.storeKey);
    state.food = CONFIG.startFood;
    state.station = 1;
    state.collected = 0;
    state.quizDone = 0;
    state.quizRight = 0;
    state.quizStreak = 0;
    state.quizGain = 0;
    state.answered = [];
    state.justUnlocked = [];
    state.unlocked = ['spoonbill', 'great_knot', 'red_knot', 'bar_tailed', 'oystercatcher'];
    state.earned = [];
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

  /* ============================================================
     以下为 P4：答题 / 图鉴 / 小屋 / 地图 四屏的数据接线
     ============================================================ */

  /* ---------- 今日三题 ---------- */
  function todayQuiz() {
    var d = new Date();
    var seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    var pool = QUIZ.slice(), out = [];
    var n = Math.min(CONFIG.quizPerDay, pool.length);
    for (var i = 0; i < n; i++) {
      out.push(pool.splice(seed % pool.length, 1)[0]);
      seed = seed * 7 + 13;
    }
    return out;
  }

  function bird(id) {
    return BIRDS.filter(function (b) { return b.id === id; })[0];
  }

  function isUnlocked(id) { return state.unlocked.indexOf(id) !== -1; }

  function unlock(id) {
    if (!id || isUnlocked(id)) return false;
    if (!bird(id)) return false;
    state.unlocked.push(id);
    state.justUnlocked.push(id);
    save();
    return true;
  }

  /* ---------- 04 答题屏 ---------- */
  function initQuiz() {
    var qs = todayQuiz();
    var box = $('[data-quiz="opts"]');
    if (!box) return;

    var idx = Math.min(state.quizDone, qs.length - 1);
    var cur = qs[idx];
    var answered = state.answered.indexOf(cur.id) !== -1;

    /* 题面 */
    var qEl = $('[data-quiz="q"]');
    if (qEl) qEl.textContent = cur.q;

    /* 选项：每次都重建，避免残留上次的判定状态 */
    box.innerHTML = '';
    ['A', 'B', 'C', 'D'].forEach(function (k) {
      var btn = document.createElement('button');
      btn.className = 'option';
      btn.setAttribute('data-key', k);
      btn.innerHTML = '<span class="option__key">' + k + '</span>' +
                      '<span>' + cur.opts[k] + '</span>';
      if (answered) {
        if (k === cur.answer) btn.setAttribute('data-state', 'right');
      } else {
        btn.addEventListener('click', function () { answer(k); });
      }
      box.appendChild(btn);
    });

    /* 亮度：已答的题直接把解析摊开 */
    var explainEl = $('[data-quiz="explain"]');
    if (explainEl) {
      explainEl.textContent = answered
        ? '解析：' + cur.explain
        : '答对 +' + (cur.reward || CONFIG.quizRightFood) + ' 食物 · 答错 +' + CONFIG.quizWrongFood + ' 安慰';
    }
    var tipEl = $('[data-quiz="tip"]');
    if (tipEl) tipEl.innerHTML = '<b>老塍冷知识：</b>' + cur.tip;

    renderQuizStats(qs);

    /* 联调入口：?pick=A 直接按 A 判一次，方便截图看判定态 */
    var pick = new URLSearchParams(location.search).get('pick');
    if (pick && !answered) setTimeout(function () { answer(pick.toUpperCase()); }, 60);

    /* 下一题 / 收卷 */
    var nextBtn = $('[data-quiz="next"]');
    if (nextBtn) {
      var isLast = state.quizDone >= qs.length;
      nextBtn.textContent = isLast ? '去图鉴收鸟' : (answered ? '下一题' : '下一题');
      nextBtn.href = isLast ? '05-atlas.html' : '04-quiz.html';
      if (!isLast && answered) {
        nextBtn.addEventListener('click', function (ev) {
          ev.preventDefault();
          go('04-quiz.html');
        });
      }
    }
  }

  function renderQuizStats(qs) {
    var total = qs.length;
    var today = $('[data-quiz="today"]');
    if (today) today.textContent = '第 ' + Math.min(state.quizDone + 1, total) + '/' + total + ' 题';

    var doneEl = $('[data-quiz="done"]');
    if (doneEl) doneEl.textContent = String(state.quizDone);
    var streakEl = $('[data-quiz="streak"]');
    if (streakEl) streakEl.textContent = String(state.quizStreak);
    var gainEl = $('[data-quiz="gain"]');
    if (gainEl) gainEl.textContent = String(state.quizGain);

    /* 进度点：已答实心，当前题空心，未到的不亮 */
    var dots = $$('.dots i');
    dots.forEach(function (d, i) {
      d.removeAttribute('data-on');
      d.removeAttribute('data-cur');
      if (i < state.quizDone) d.setAttribute('data-on', '1');
      else if (i === state.quizDone) d.setAttribute('data-cur', '1');
    });
  }

  function answer(key) {
    var qs = todayQuiz();
    var idx = Math.min(state.quizDone, qs.length - 1);
    var cur = qs[idx];
    if (!cur || state.answered.indexOf(cur.id) !== -1) return;

    var right = key === cur.answer;
    var gain = right ? (cur.reward || CONFIG.quizRightFood) : CONFIG.quizWrongFood;

    /* 选项视觉判定：错的标红、正确项同时亮出来 */
    $$('[data-quiz="opts"] .option').forEach(function (b) {
      var k = b.getAttribute('data-key');
      b.setAttribute('data-state', k === cur.answer ? 'right' : (k === key ? 'wrong' : 'none'));
    });

    state.answered.push(cur.id);
    state.quizDone += 1;
    state.quizRight += right ? 1 : 0;
    state.quizStreak = right ? state.quizStreak + 1 : 0;
    state.quizGain += gain;
    state.food += gain;

    var newly = null;
    if (right && cur.unlocks) {
      if (unlock(cur.unlocks)) newly = bird(cur.unlocks);
    }

    save();
    renderQuizStats(qs);
    renderHud(false);
    checkBadges();

    var explainEl = $('[data-quiz="explain"]');
    if (explainEl) {
      var head = right ? '答对了 +' + gain + ' 食物' : '差一点，+1 安慰食物';
      explainEl.innerHTML = '<b>' + head + '</b> · ' + cur.explain +
        (newly ? '　<b>新收录：' + newly.cn + '</b>' : '');
    }

    return { right: right, gain: gain, newly: newly };
  }

  function nextQuestion() {
    var qs = todayQuiz();
    if (state.quizDone >= qs.length) { go('05-atlas.html'); return; }
    go('04-quiz.html');
  }

  /* ---------- 05 图鉴屏 ---------- */
  var ATLAS_FILTER = 'all';

  function initAtlas() {
    var grid = $('[data-atlas="grid"]');
    if (!grid) return;
    renderAtlas();

    /* 出门观鸟：花食物认一只新鸟 */
    var birdBtn = $('[data-atlas="birding"]');
    if (birdBtn) {
      birdBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        birding();
      });
      renderBirdingBtn();
      /* 联调入口：?birding=1 直接点一次观鸟，方便看提示与解锁动画 */
      if (new URLSearchParams(location.search).get('birding')) {
        setTimeout(function () { birding(); }, 700);
      }
    }

    $$('[data-atlas="filter"]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        ATLAS_FILTER = chip.getAttribute('data-filter');
        $$('[data-atlas="filter"]').forEach(function (c) {
          if (c === chip) c.setAttribute('data-on', '1');
          else c.removeAttribute('data-on');
        });
        renderAtlas();
      });
    });

    /* 联调入口：?filter=here|got 直接落到对应筛选 */
    var f = new URLSearchParams(location.search).get('filter');
    if (f) {
      ATLAS_FILTER = f;
      $$('[data-atlas="filter"]').forEach(function (c) {
        if (c.getAttribute('data-filter') === f) c.setAttribute('data-on', '1');
        else c.removeAttribute('data-on');
      });
      renderAtlas();
    }
  }

  function renderAtlas() {
    var grid = $('[data-atlas="grid"]');
    if (!grid) return;
    var list = BIRDS.filter(function (b) {
      if (ATLAS_FILTER === 'here') return b.st.indexOf(state.station) !== -1;
      if (ATLAS_FILTER === 'got') return isUnlocked(b.id);
      return true;
    });

    grid.innerHTML = '';
    list.forEach(function (b, i) {
      var on = isUnlocked(b.id);
      var fig = document.createElement('figure');
      fig.className = 'bird is-enter';
      fig.style.animationDelay = (i * 0.035).toFixed(3) + 's';
      if (!on) fig.setAttribute('data-state', 'locked');
      if (state.justUnlocked.indexOf(b.id) !== -1) fig.classList.add('is-unlock');

      var art = on ? b.art : '../svg/birds/silhouette.svg';
      fig.innerHTML =
        '<span class="bird__no">' + b.no + '</span>' +
        '<div class="bird__art' + (on ? '' : ' bird__art--locked') + '"><img src="' + art + '" alt=""></div>' +
        '<figcaption class="bird__name">' + (on ? b.cn : '未解锁') + '</figcaption>' +
        '<div class="bird__latin">' + (on ? b.latin : '— —') + '</div>';
      grid.appendChild(fig);
    });

    /* 动画只播一次 */
    if (state.justUnlocked.length) {
      state.justUnlocked = [];
      save();
    }

    var all = BIRDS.length, got = state.unlocked.length;
    var hereAll = BIRDS.filter(function (b) { return b.st.indexOf(state.station) !== -1; });
    var hereGot = hereAll.filter(function (b) { return isUnlocked(b.id); }).length;
    setText('[data-atlas="hereCount"]', '本站 ' + hereGot + '/' + hereAll.length);
    setText('[data-atlas="allCount"]', '全图鉴 ' + got + '/' + all);
    setText('[data-atlas="hereName"]', station(state.station).cn);
  }

  /* ---------- 03 小屋 ---------- */
  function initCabin() {
    var pcWrap = $('[data-cabin="postcards"]');
    if (pcWrap) {
      pcWrap.innerHTML = '';
      [['-12px', '-9px', '0deg'], ['-12px', '-9px', '5deg']].forEach(function (t, i) {
        var tape = document.createElement('span');
        tape.className = 'tape';
        tape.style.left = t[0]; tape.style.top = t[1];
        tape.style.transform = 'rotate(' + t[2] + ')';
        if (i === 1) { tape.style.left = 'auto'; tape.style.right = t[0]; }
        pcWrap.appendChild(tape);
      });

      STATIONS.forEach(function (s) {
        var on = state.station >= s.no;
        var fig = document.createElement('figure');
        fig.className = 'postcard';
        if (!on) fig.setAttribute('data-state', 'locked');
        fig.innerHTML = on
          ? '<div class="postcard__art"><img src="' + s.postcard + '" alt=""></div>' +
            '<figcaption class="postcard__name">' + s.pc + '</figcaption>'
          : '<div class="postcard__art"><img class="postcard__lock" src="../svg/icons/lock.svg" alt=""></div>' +
            '<figcaption class="postcard__name">未解锁</figcaption>';
        pcWrap.appendChild(fig);
      });
    }

    var badgeWrap = $('[data-cabin="badges"]');
    if (badgeWrap) {
      badgeWrap.innerHTML = '';
      BADGES.forEach(function (bd) {
        var on = bd.test(state);
        var el = document.createElement('div');
        el.className = 'badge';
        if (!on) el.setAttribute('data-state', 'locked');
        el.innerHTML = '<div class="badge__disc"><img src="../svg/icons/' +
          (on ? bd.icon : 'lock') + '.svg" alt=""></div>' +
          '<span>' + (on ? bd.cn : '未解锁') + '</span>';
        badgeWrap.appendChild(el);
      });
    }

    var pcOn = STATIONS.filter(function (s) { return state.station >= s.no; }).length;
    var bdOn = BADGES.filter(function (b) { return b.test(state); }).length;

    setText('[data-cabin="pcCount"]', '明信片 ' + pcOn + '/' + STATIONS.length);
    setText('[data-cabin="pcSub"]', 'POSTCARDS ' + pcOn + '/' + STATIONS.length);
    setText('[data-cabin="bdSub"]', 'BADGES ' + bdOn + '/' + BADGES.length);
    setText('[data-cabin="stat1"]', '明信片 ' + pcOn + '/' + STATIONS.length);
    setText('[data-cabin="stat2"]', '徽章 ' + bdOn + '/' + BADGES.length);
    setText('[data-cabin="stat3"]', '图鉴 ' + state.unlocked.length + '/' + BIRDS.length);
  }

  /* ---------- 02 地图 ---------- */
  function initMap() {
    var route = $('[data-map="route"]');
    if (!route) return;
    route.innerHTML = '';

    STATIONS.forEach(function (s) {
      var st = s.no < state.station ? 'done' : (s.no === state.station ? 'current' : 'locked');
      var row = document.createElement('div');
      row.className = 'station';
      row.setAttribute('data-state', st);

      var dotIcon = st === 'done' ? 'check' : (st === 'current' ? 'birding' : 'lock');
      var dot = '<div class="station__dot">' +
        '<img src="../svg/icons/' + dotIcon + '.svg" alt="">' +
        '</div>';

      /* 未解锁也给缩略图，但压暗＋锁标（不用问号，见 AGENTS N6） */
      var thumb = '<div class="station__thumb' + (st === 'locked' ? ' station__thumb--dim' : '') + '">' +
        '<img src="' + s.art + '" alt=""></div>';

      var meta = st === 'done' ? '已抵达' : (st === 'current' ? '当前位置 · ' + s.meta.split('·')[1] : '未解锁');

      row.innerHTML = dot +
        (st === 'current' ? '<span class="station__now">当前</span>' : '') +
        '<div class="station__body" style="--st-color:var(--st' + s.no + '-b)">' +
          thumb +
          '<div class="station__name"><span>' + s.name + '</span><i>' + s.en + '</i></div>' +
          '<div class="station__meta">' + meta + '</div>' +
        '</div>';
      route.appendChild(row);
    });

    var next = STATIONS.filter(function (s) { return s.no === Math.min(state.station + 1, STATIONS.length); })[0] || STATIONS[0];
    setText('[data-map="passed"]', String(Math.max(state.station - 1, 0)));
    setText('[data-map="birds"]', String(state.unlocked.length));
    setText('[data-map="next"]', '下一站 · ' + next.name);
    var departEl = $('[data-depart]');
    if (departEl) departEl.setAttribute('data-depart', String(next.no));
    setText('[data-map="cost"]', '消耗 ' + flyCost() + ' 食物（顺风符 -20%）· 手里 ' + state.food + ' 份');
    if (departEl) departEl.classList.toggle('is-dim', state.food < flyCost() && next.no !== state.station);

    /* 联调入口：?depart=4 自动点一次出发（会真的跳页）；
       ?depart=4&dry=1 只走扣费逻辑不跳页，方便脚本核对 */
    var qsMap = new URLSearchParams(location.search);
    var autoDepart = qsMap.get('depart');
    if (autoDepart) {
      setTimeout(function () {
        if (qsMap.get('dry')) {
          var cost = flyCost(), ok = state.food >= cost;
          if (ok) { state.food -= cost; save(); }
          sessionStorage.setItem('dryDepart', JSON.stringify({ ok: ok, cost: cost, food: state.food }));
          setText('[data-map="cost"]', 'DRY ok=' + ok + ' cost=' + cost + ' food=' + state.food);
          return;
        }
        depart('../screens/01-home.html', autoDepart);
      }, 700);
    }
  }

  function setText(sel, text) {
    var el = $(sel);
    if (el) el.textContent = text;
  }

  /* ---------- 轻提示（toast） ---------- */
  /* 统一出口：徽章达成、食物不足、观鸟结果都走这里，避免各屏自己弹窗 */
  function toastHost() {
    var host = $('.toast-stack');
    if (!host) {
      host = document.createElement('div');
      host.className = 'toast-stack';
      (dom.phone || document.body).appendChild(host);
    }
    return host;
  }

  function toast(text, opts) {
    opts = opts || {};
    var el = document.createElement('div');
    el.className = 'toast' + (opts.kind ? ' toast--' + opts.kind : '');
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    var icon = opts.icon ? '<img class="toast__icon" src="../svg/icons/' + opts.icon + '.svg" alt="">' : '';
    el.innerHTML = icon + '<span>' + text + '</span>';
    toastHost().appendChild(el);
    setTimeout(function () {
      el.classList.add('is-out');
      setTimeout(function () { el.remove(); }, 320);
    }, opts.ms || CONFIG.toastMs);
    return el;
  }

  /* ---------- 徽章：达标即弹一次 ---------- */
  function checkBadges() {
    var fresh = BADGES.filter(function (b) {
      return b.test(state) && state.earned.indexOf(b.id) === -1;
    });
    if (!fresh.length) return;
    fresh.forEach(function (b, i) {
      state.earned.push(b.id);
      setTimeout(function () {
        toast('解锁徽章 · ' + b.cn, { kind: 'badge', icon: b.icon });
      }, i * 380);
    });
    save();
  }

  /* 首次进入时把已经达成的徽章记成“已弹过”，避免一进游戏刷一串 */
  function baselineBadges() {
    if (state.earned.length) return;
    state.earned = BADGES.filter(function (b) { return b.test(state); })
                         .map(function (b) { return b.id; });
  }

  /* ---------- 出门观鸟：花食物认一只新鸟 ---------- */
  function birding() {
    var cost = CONFIG.birdingCost;

    if (state.unlocked.length >= BIRDS.length) {
      toast('这个季节的鸟都认全了，去下一站看看', { kind: 'plain' });
      return null;
    }
    if (state.food < cost) {
      toast('食物不够啦，先去滩涂收点菜（余 ' + state.food + '）', { kind: 'warn' });
      shakeBtn('[data-atlas="birding"]');
      return null;
    }

    /* 优先抽本站的鸟，本站都收齐了再抽别的 */
    var pool = BIRDS.filter(function (b) {
      return !isUnlocked(b.id) && b.st.indexOf(state.station) !== -1;
    });
    if (!pool.length) {
      pool = BIRDS.filter(function (b) { return !isUnlocked(b.id); });
    }
    var pick = pool[Math.floor(Math.random() * pool.length)];

    state.food -= cost;
    unlock(pick.id);
    renderAtlas();
    renderBirdingBtn();
    checkBadges();
    renderHud(false);
    toast('观鸟成功 · ' + pick.cn + '（-' + cost + '，余 ' + state.food + '）', { kind: 'good', icon: 'birding' });
    return pick;
  }

  function renderBirdingBtn() {
    var b = $('[data-atlas="birding"]');
    if (!b) return;
    var full = state.unlocked.length >= BIRDS.length;
    var poor = state.food < CONFIG.birdingCost;
    b.classList.toggle('is-dim', full || poor);
    var cost = $('[data-atlas="cost"]', b);
    if (cost) cost.textContent = full ? '已集齐' : '-' + CONFIG.birdingCost;
  }

  function shakeBtn(sel) {
    var el = $(sel);
    if (!el) return;
    el.classList.remove('is-shake');
    void el.offsetWidth;
    el.classList.add('is-shake');
  }

  /* ---------- 01 主页：设置抽屉 ---------- */
  function initSettings() {
    var sheet = $('[data-sheet="settings"]');
    var btn = $('.hud__btn');
    if (!sheet || !btn) return;

    function fill() {
      setText('[data-set="food"]', String(state.food));
      var s = station(state.station);
      setText('[data-set="station"]', '第 ' + s.no + ' 站 · ' + s.cn);
      setText('[data-set="birds"]', state.unlocked.length + '/' + BIRDS.length);
      var pcOn = STATIONS.filter(function (x) { return state.station >= x.no; }).length;
      setText('[data-set="stamp"]', pcOn + '/' + STATIONS.length);
    }

    function open() {
      /* 抽屉是模态的：先把还在飘的提示清掉，别压在面板上 */
      $$('.toast').forEach(function (t) { t.remove(); });
      fill();
      sheet.classList.add('is-open');
    }
    function close() { sheet.classList.remove('is-open'); }

    btn.addEventListener('click', open);
    /* 联调入口：?settings=1 直接拉开抽屉 */
    if (new URLSearchParams(location.search).get('settings')) {
      setTimeout(open, 400);
    }
    $$('[data-sheet-close]', sheet).forEach(function (el) {
      el.addEventListener('click', close);
    });

    /* 重置：点两次才生效，避免误触把进度清掉 */
    var resetBtn = $('[data-set-reset]', sheet);
    var armed = false;
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!armed) {
          armed = true;
          resetBtn.textContent = '再点一次确认清零';
          resetBtn.classList.add('is-armed');
          return;
        }
        reset();
        baselineBadges();
        renderHud(false);
        if (dom.art) applyStation(1, true);
        close();
        resetBtn.textContent = '重置进度';
        resetBtn.classList.remove('is-armed');
        armed = false;
        toast('进度已清零，从头再飞一次', { kind: 'plain' });
      });
    }

    /* 关闭抽屉时把“待确认”状态复位 */
    sheet.addEventListener('transitionend', function () {
      if (sheet.classList.contains('is-open') || !resetBtn) return;
      armed = false;
      resetBtn.textContent = '重置进度';
      resetBtn.classList.remove('is-armed');
    });
  }

  /* ---------- 初始化 ---------- */
  function init() {
    load();
    baselineBadges();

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

    /* 联调入口：?station=2 直接落到指定站，?quill=trapped 直接看事件态 */
    var qs = new URLSearchParams(location.search);
    if (qs.get('station')) applyStation(qs.get('station'), true);

    var q = qs.get('quill');
    setQuill(q || 'idle', q && q !== 'idle' ? 4000 : 0);

    /* 联调入口：?unlock=all 全图鉴解锁（只影响本次页面，不写存档） */
    if (qs.get('unlock') === 'all') {
      state.unlocked = BIRDS.map(function (b) { return b.id; });
    }

    preload();
    timers.idle = setInterval(idleTick, CONFIG.idleMs);

    /* 各屏接线（页面里没对应节点时这些函数自己会退出） */
    var screen = dom.phone ? dom.phone.getAttribute('data-screen') : '';
    if (screen === 'quiz') initQuiz();
    if (screen === 'atlas') initAtlas();
    if (screen === 'cabin') initCabin();
    if (screen === 'map') initMap();
    if (screen === 'home') initSettings();

    /* 「出发」按钮：先扣食物，再写目标站进存档 */
    $$('[data-depart]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        depart(a.getAttribute('href'), a.getAttribute('data-depart'));
      });
    });

    /* 键盘：1–6 换站，空格收菜，T 事件态，Esc 关抽屉 */
    document.addEventListener('keydown', function (e) {
      if (/^[1-6]$/.test(e.key)) setStation(Number(e.key));
      if (e.code === 'Space' && dom.scene) { e.preventDefault(); collect(null); }
      if (e.key === 't' || e.key === 'T') setQuill('trapped', 3000);
      if (e.key === 'Escape') {
        var sh = $('[data-sheet="settings"]');
        if (sh && sh.classList.contains('is-open')) sh.classList.remove('is-open');
      }
    });
  }

  window.App = {
    state: state,
    CONFIG: CONFIG,
    STATIONS: STATIONS,
    FEED: FEED,
    QUIZ: QUIZ,
    BIRDS: BIRDS,
    BADGES: BADGES,
    setQuill: setQuill,
    collect: collect,
    setStation: setStation,
    applyStation: applyStation,
    go: go,
    depart: depart,
    answer: answer,
    nextQuestion: nextQuestion,
    unlock: unlock,
    reset: reset,
    init: init
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
