/* ============================================================
   Open Isles: original exploration layer for the building world.
   Adds multiple procedurally generated isles, travel / panning,
   four extra original blocks and exploration quests. No third-party
   game name, brand, character, texture or mechanic is copied.
   Loaded dynamically after assets/learning-lab.js.
   ============================================================ */
(function () {
  'use strict';

  var EN = false;
  try { EN = localStorage.getItem('site_lang') === 'en'; } catch (e) {}
  function T(zh, en) { return EN ? en : zh; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function castEvent(n) { try { if (window.BKCast) window.BKCast.event(n); } catch (e) {} }
  var sc = document.currentScript;
  if (!sc) { var ss = document.getElementsByTagName('script'); sc = ss[ss.length - 1]; }
  var BASE = (sc && sc.src) ? sc.src.replace(/open-world\.js.*$/, '') : 'assets/';

  var W = window.BKWorld;
  if (!W || !W.state || !W.render) return;
  var CELLS = W.CELLS, COLS = W.COLS, ROWS = W.ROWS;
  var LS = 'bkw_openworld_v1';

  var DEFS = [
    { k: 'village', zh: '村莊草坪', en: 'Village Meadow', i: '🏡',
      sky: 'linear-gradient(180deg,#bfe6ff,#e9d9ff)', ground: 'linear-gradient(180deg,#8fd96f,#4c9b45)',
      tint: 'rgba(120,180,255,.14)', pool: ['tree', 'flower', 'flower', 'tree'], deco: ['🌳', '🌸', '🏠', '🌼'] },
    { k: 'blossom', zh: '花之谷', en: 'Blossom Vale', i: '🌸',
      sky: 'linear-gradient(180deg,#ffe1f0,#f3dcff)', ground: 'linear-gradient(180deg,#b8e59b,#6aa75c)',
      tint: 'rgba(255,140,190,.18)', pool: ['flower', 'flower', 'tree', 'cloud'], deco: ['🌸', '🌷', '🦋', '🌼'] },
    { k: 'river', zh: '溪畔營地', en: 'Riverbank Camp', i: '💧',
      sky: 'linear-gradient(180deg,#c9f0ff,#dcd7ff)', ground: 'linear-gradient(180deg,#8fd0a8,#3f8f77)',
      tint: 'rgba(70,160,220,.2)', pool: ['water', 'water', 'bridge', 'tree'], deco: ['💧', '🌈', '🪵', '🌿'] },
    { k: 'starwood', zh: '星林', en: 'Starwood', i: '🌟',
      sky: 'linear-gradient(180deg,#a9c6ff,#c9adff)', ground: 'linear-gradient(180deg,#7fae79,#3d6b4e)',
      tint: 'rgba(110,80,200,.22)', pool: ['crystal', 'lamp', 'tree', 'tree'], deco: ['🔷', '⭐', '🌲', '✨'] },
    { k: 'cloud', zh: '雲台', en: 'Cloud Terrace', i: '☁️',
      sky: 'linear-gradient(180deg,#d9ecff,#fbe4ff)', ground: 'linear-gradient(180deg,#c5d8f0,#8aa6cf)',
      tint: 'rgba(180,200,255,.18)', pool: ['cloud', 'cloud', 'portal', 'crystal'], deco: ['☁️', '🌀', '🔷', '✨'] }
  ];
  function defOf(k) {
    for (var i = 0; i < DEFS.length; i++) if (DEFS[i].k === k) return DEFS[i];
    return DEFS[0];
  }
  function defOfRegion(r) { return r && r.base ? defOf(r.base) : defOf(r ? r.k : ''); }
  function rndSeed(seed) {
    var s = (seed || 1) % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function generate(seed, def) {
    var r = rndSeed(seed), g = [];
    for (var i = 0; i < CELLS; i++) g.push('');
    var bottom = (ROWS - 1) * COLS;
    for (var c = 0; c < COLS; c++) if (r() < 0.42) g[bottom + c] = pick(def.pool);
    for (var n = 0; n < 7; n++) {
      var rr = 3 + Math.floor(r() * (ROWS - 3));
      var cc = Math.floor(r() * COLS);
      g[rr * COLS + cc] = pick(def.pool);
    }
    /* A small original landmark so every isle feels inhabited. */
    var mid = Math.floor(COLS / 2);
    g[(ROWS - 3) * COLS + mid] = 'portal';
    g[(ROWS - 3) * COLS + mid - 1] = 'crystal';
    g[(ROWS - 3) * COLS + mid + 1] = 'cloud';
    return g;
  }
  function emptyGrid(g) {
    if (!g || g.length !== CELLS) return true;
    for (var i = 0; i < g.length; i++) if (g[i]) return false;
    return true;
  }
  function sameGrid(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  /* ---------- store ---------- */
  var store = null;
  try { store = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) {}
  if (!store || !store.regions || !store.regions.length) {
    var vg = emptyGrid(W.state.grid) ? generate(20261203, DEFS[0]) : W.state.grid.slice();
    var regions = [{ k: DEFS[0].k, seed: 20261203, grid: vg }];
    for (var d = 1; d < DEFS.length; d++) {
      regions.push({ k: DEFS[d].k, seed: 20261203 + d * 977, grid: generate(20261203 + d * 977, DEFS[d]) });
    }
    store = { current: DEFS[0].k, visited: {}, built: {}, rewards: {}, regions: regions };
    store.visited[DEFS[0].k] = true;
    W.state.grid = (store.regions[0].grid || []).slice();
  }
  function save() { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {} }
  function region(k) {
    for (var i = 0; i < store.regions.length; i++) if (store.regions[i].k === k) return store.regions[i];
    return null;
  }
  function current() { return region(store.current) || store.regions[0]; }
  function indexOf(k) {
    for (var i = 0; i < store.regions.length; i++) if (store.regions[i].k === k) return i;
    return 0;
  }
  function visitedCount() { return Object.keys(store.visited || {}).length; }
  function builtCount() { return Object.keys(store.built || {}).length; }
  function crystalCount() {
    var n = 0;
    store.regions.forEach(function (r) {
      (r.grid || []).forEach(function (v) { if (v === 'crystal') n++; });
    });
    return n;
  }
  function sync() {
    var r = current();
    if (!r || !W.state.grid || W.state.grid.length !== CELLS) return;
    if (!sameGrid(r.grid, W.state.grid)) {
      r.grid = W.state.grid.slice();
      store.built[store.current] = true;
      save();
      checkQuests();
    }
  }

  /* ---------- exploration quests ---------- */
  function questList() {
    return [
      { k: 'visit3', zh: '踏足 3 個浮島', en: 'Visit 3 isles', ok: visitedCount() >= 3, coin: 25 },
      { k: 'build2', zh: '喺 2 個島放過方塊', en: 'Build on 2 isles', ok: builtCount() >= 2, coin: 25 },
      { k: 'crystal3', zh: '收集 3 粒水晶', en: 'Collect 3 crystals', ok: crystalCount() >= 3, coin: 30 }
    ];
  }
  function checkQuests() {
    if (!W.say) return;
    var changed = false;
    questList().forEach(function (q) {
      if (q.ok && !store.rewards[q.k]) {
        store.rewards[q.k] = true; changed = true;
        W.state.coins += q.coin; W.state.stars += 1;
        W.say('sys', '🎉 探索任務完成：' + q.zh + '　🪙 +' + q.coin + '　⭐ +1',
          '🎉 Exploration quest complete: ' + q.en + '  🪙 +' + q.coin + '  ⭐ +1');
        W.say('sir', '做得好！用英文講吓你喺邊個島放咗啲乜，例如 "The crystal is next to the tree."',
          'Well done! Say where you built in English, e.g. "The crystal is next to the tree."');
        W.say('poo', '獎勵到手！我決定將全部星星貼紙貼喺傳送門上面～',
          'Rewards! I am putting every star sticker on the portal!');
        castEvent('buildQuest');
      }
    });
    if (changed) { save(); W.render(); render(); }
  }

  /* ---------- theme ---------- */
  function applyTheme(r, groundOnly) {
    var d = defOfRegion(r);
    if (!groundOnly) {
      var wrap = document.querySelector('.bkw-gridwrap');
      if (wrap) wrap.style.background = d.sky;
      var scene = document.querySelector('.bkw-scene');
      if (scene) scene.style.backgroundImage = 'linear-gradient(' + d.tint + ',' + d.tint + '), url("' + BASE + 'world-village.jpg")';
      var blue = document.querySelector('.bkw-blueprint b');
      if (blue) blue.textContent = (EN ? 'Build on ' : '喺') + (EN ? d.en : d.zh) + (EN ? ': a house, a bridge or a new landmark' : '起屋、起橋，或者整一個新地標');
    }
    var cells = document.querySelectorAll('.bkw-cell.ground');
    Array.prototype.forEach.call(cells, function (c) { c.style.background = d.ground; });
  }

  /* ---------- explore pane ---------- */
  function render() {
    var pane = document.querySelector('.bkw-explore');
    if (!pane) return;
    var cur = current(), d = defOfRegion(cur), idx = indexOf(cur.k);
    var tiles = store.regions.map(function (r, i) {
      var dd = defOfRegion(r), on = r.k === store.current;
      var used = 0; (r.grid || []).forEach(function (v) { if (v) used++; });
      return '<button type="button" class="bkw-exp-tile' + (on ? ' on' : '') + '" data-region="' + esc(r.k) + '">' +
        '<i>' + dd.i + '</i><b>' + esc(EN ? dd.en : dd.zh) + '</b>' +
        '<span>' + (store.visited[r.k] ? '✅ ' : '👀 ') + esc(T('方塊 ', 'blocks ')) + used +
        (store.built[r.k] ? ' · 🧱' : '') + '</span>' +
        '<em>ISLE ' + (i + 1) + '</em></button>';
    }).join('');
    var deco = d.deco.map(function (x, i) {
      return '<i style="left:' + (8 + i * 23) + '%;bottom:' + (10 + (i % 2) * 16) + '%;animation-delay:' + (i * 0.3) + 's">' + x + '</i>';
    }).join('');
    var qs = questList().map(function (q) {
      var done = !!store.rewards[q.k];
      return '<div class="bkw-exp-q' + (done ? ' done' : '') + '"><span>' + (done ? '✅' : '⬜') + '</span>' +
        '<b>' + esc(EN ? q.en : q.zh) + '</b><em>🪙' + q.coin + ' · ⭐1</em></div>';
    }).join('');
    pane.innerHTML =
      '<div class="bkw-exp-head"><div><div class="bkw-kick">OPEN ISLES · ' + esc(T('原創浮島世界', 'ORIGINAL ISLE WORLD')) + '</div>' +
      '<h3>🌍 ' + esc(T('自由探索，唔使跟路線行', 'Explore freely — no fixed route')) + '</h3></div>' +
      '<span>' + esc(T('已探索 ', 'VISITED ') + visitedCount() + '/' + store.regions.length) + '</span></div>' +
      '<div class="bkw-exp-map">' + tiles + '</div>' +
      '<div class="bkw-exp-pano" style="background:' + d.sky + '">' + deco +
      '<div class="bkw-exp-label">' + d.i + ' <b>' + esc(EN ? d.en : d.zh) + '</b> · ' +
      esc(T('座標 ', 'COORD ') + (idx + 1) + ' / ' + store.regions.length) + '</div></div>' +
      '<div class="bkw-exp-pan">' +
      '<button type="button" data-act="left">◀ ' + esc(T('向左探索', 'PAN LEFT')) + '</button>' +
      '<button type="button" data-act="right">' + esc(T('向右探索', 'PAN RIGHT')) + ' ▶</button>' +
      '<button type="button" data-act="random">🎲 ' + esc(T('隨機傳送', 'RANDOM TRAVEL')) + '</button>' +
      '<button type="button" data-act="newisle">🌱 ' + esc(T('探索新浮島', 'GENERATE NEW ISLE')) + '</button>' +
      '<button type="button" data-act="portal">🌀 ' + esc(T('放傳送門', 'PLACE A PORTAL')) + '</button>' +
      '</div>' +
      '<div class="bkw-exp-quests"><div class="bkw-exp-qhead">📋 '
      + esc(T('探索任務', 'EXPLORATION QUESTS')) + ' <span>' + Object.keys(store.rewards).length + '/3</span></div>' + qs +
      '<p>' + esc(T('吳SIR：試吓用 next to / above / between 講方塊位置；屎屎人：我負責喺每個島跌低一次。',
        'Mr Ng: describe each block with next to / above / between. Poo Pal: I trip once on every isle.')) + '</p></div>' +
      '<div class="bkw-exp-note">💡 ' + esc(T('每個島嘅地形都係隨機生成；◀／▶ 可當作移動視角，建築進度分開保存。全部方塊、配色同角色均為本站原創。',
        'Every isle has procedural terrain; ◀ / ▶ pan between isles and each keeps its own build. All blocks, palettes and characters are original.')) + '</div>';
    applyTheme(cur);
  }

  /* ---------- travel & actions ---------- */
  function travel(k, opts) {
    opts = opts || {};
    sync();
    var r = region(k);
    if (!r) return;
    store.current = k;
    store.visited[k] = true;
    W.state.grid = (r.grid || generate(r.seed, defOfRegion(r))).slice();
    if (!r.grid) r.grid = W.state.grid.slice();
    if (W.state.history && W.state.history.length) W.state.history.length = 0;
    save();
    W.render();
    W.tab(opts.tab || 'explore');
    applyTheme(r);
    render();
    var d = defOfRegion(r);
    if (!opts.quiet && W.say) {
      W.say('sir', '🧭 去到「' + (EN ? d.en : d.zh) + '」！呢度嘅地形同顏色都唔同，慢慢揀個位起嘢。',
        '🧭 Arrived at ' + d.en + '! The terrain and colours are different here — pick a spot and build.');
      W.say('poo', '落地成功……今次冇跌低！定係我跌得太快自己唔記得？',
        'Landed safely… I did not trip this time! Or did I trip so fast I forgot?');
    }
    castEvent('travel');
    checkQuests();
  }
  function pan(dir) {
    var i = indexOf(store.current);
    var n = (i + dir + store.regions.length) % store.regions.length;
    travel(store.regions[n].k, { tab: 'explore' });
  }
  function randomTravel() {
    var others = store.regions.filter(function (r) { return r.k !== store.current; });
    if (!others.length) return;
    var unseen = others.filter(function (r) { return !store.visited[r.k]; });
    travel(pick(unseen.length ? unseen : others).k, { tab: 'explore' });
  }
  function newIsle() {
    if (store.regions.length >= 9) {
      if (W.say) W.say('sys', '🌍 已經有 9 個浮島喇，先去改造現有嘅島啦！', '🌍 Nine isles already — remodel one of them first!');
      return;
    }
    var n = store.regions.length;
    var d = DEFS[n % DEFS.length];
    var k = 'isle' + (n + 1) + '_' + Math.floor(Math.random() * 9999);
    var seed = (Date.now() + n * 7919) % 2147483647;
    store.regions.push({ k: k, seed: seed, grid: generate(seed, d), base: d.k });
    if (W.say) {
      W.say('sir', '🌱 新浮島生成！隨機地形、隨機地標，冇兩次係一樣㗎。',
        '🌱 A new isle appeared! Procedural terrain and landmarks — never the same twice.');
      W.say('poo', '我要第一個踩上去……啊，又跌低喇，但今次係新款跌法！',
        'I get to step on it first… oops, another trip, but a brand-new style!');
    }
    save();
    travel(k, { tab: 'explore', quiet: false });
  }
  function placePortal() {
    sync();
    var start = (ROWS - 2) * COLS + Math.floor(COLS / 2);
    var idx = -1;
    for (var c = 0; c < COLS; c++) {
      var i = (ROWS - 2) * COLS + ((Math.floor(COLS / 2) + c) % COLS);
      if (!W.state.grid[i]) { idx = i; break; }
    }
    if (idx < 0) idx = start;
    W.state.sel = 'portal';
    if (W.place) W.place(idx);
    W.tab('build');
    W.render();
    applyTheme(current());
    if (W.say) W.say('nova', '🌀 傳送門放好喇！撳「🌍 探索」入面嘅島名就可以穿梭。',
      '🌀 Portal placed! Tap an isle name in EXPLORE to travel.');
  }

  /* ---------- keep the pane in sync with the builder ---------- */
  var origRender = W.render;
  W.render = function () {
    var out = origRender.apply(this, arguments);
    try { render(); applyTheme(current()); } catch (e) {}
    return out;
  };
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-region], [data-act]') : null;
    if (!t) return;
    if (t.getAttribute('data-region')) { travel(t.getAttribute('data-region'), { tab: 'explore' }); return; }
    var a = t.getAttribute('data-act');
    if (a === 'left') pan(-1);
    else if (a === 'right') pan(1);
    else if (a === 'random') randomTravel();
    else if (a === 'newisle') newIsle();
    else if (a === 'portal') placePortal();
  }, true);
  document.addEventListener('click', function (e) {
    var c = e.target && e.target.closest ? e.target.closest('.bkw-cell[data-i]') : null;
    if (c) store.built[store.current] = true;
  }, true);
  var grid = document.querySelector('.bkw-grid');
  if (grid && window.MutationObserver) {
    try {
      var mo = new MutationObserver(function () { applyTheme(current(), true); });
      mo.observe(grid, { childList: true });
    } catch (e) {}
  }
  setInterval(function () { sync(); }, 1400);
  window.addEventListener('beforeunload', sync);

  /* ---------- init ---------- */
  W.state.grid = (current().grid || []).slice();
  W.render();
  render();
  applyTheme(current());
  save();

  window.BKOpenWorld = {
    render: render, travel: travel, randomTravel: randomTravel,
    newIsle: newIsle, sync: sync, state: store
  };
}());
