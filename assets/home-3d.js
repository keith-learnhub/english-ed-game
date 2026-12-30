/* ============================================================
   home-3d.js — 3D Home Interior Decoration + 3D Village Shop
   for 吳Sir English Game (100% original art built from 3D shapes).
   - 室內佈置 / Home Decor: cutaway 3D room (2 walls + floor + window
     sunlight), drag to orbit, place / rotate / pick up 3D furniture,
     change wallpaper and floor, your 3D companion lives in the room.
   - 村莊商店 / Village Shop: 3D shop counter with a rotating preview of
     every item; spend RPG coins on furniture, themes, adventure supplies
     and outdoor ranch blocks.
   Data is saved inside the RPG save (P.home) so it syncs with the cloud.
   ============================================================ */
(function () {
  'use strict';
  if (window.BKHome3D) return;

  var EN = false;
  try { EN = localStorage.getItem('site_lang') === 'en'; } catch (e) {}
  function T(zh, en) { return EN ? en : zh; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var sc = document.currentScript;
  var BASE = (sc && sc.src) ? sc.src.replace(/home-3d\.js.*$/, '') : 'assets/';

  /* ---------------------------------------------------------------
   * CATALOGUE
   * --------------------------------------------------------------- */
  var ITEMS = [
    { id: 'bed',    cat: 'f', w: 2, d: 3, price: 40, e: '🛏️', zh: '溫暖小床',   en: 'Cosy Bed' },
    { id: 'desk',   cat: 'f', w: 2, d: 1, price: 30, e: '📝', zh: '溫習書桌',   en: 'Study Desk' },
    { id: 'chair',  cat: 'f', w: 1, d: 1, price: 12, e: '🪑', zh: '木椅',       en: 'Wooden Chair' },
    { id: 'shelf',  cat: 'f', w: 2, d: 1, price: 35, e: '📚', zh: '書架',       en: 'Bookshelf' },
    { id: 'sofa',   cat: 'f', w: 3, d: 1, price: 45, e: '🛋️', zh: '沙發',       en: 'Sofa' },
    { id: 'rug',    cat: 'f', w: 3, d: 2, price: 20, e: '🟪', zh: '圖案地毯',   en: 'Patterned Rug', flat: true },
    { id: 'lamp',   cat: 'f', w: 1, d: 1, price: 18, e: '💡', zh: '落地燈',     en: 'Floor Lamp' },
    { id: 'plant',  cat: 'f', w: 1, d: 1, price: 15, e: '🪴', zh: '盆栽',       en: 'Potted Plant' },
    { id: 'table',  cat: 'f', w: 2, d: 2, price: 28, e: '🍰', zh: '圓桌',       en: 'Round Table' },
    { id: 'tv',     cat: 'f', w: 2, d: 1, price: 55, e: '📺', zh: '電視櫃',     en: 'TV Cabinet' },
    { id: 'trophy', cat: 'f', w: 1, d: 1, price: 50, e: '🏆', zh: '獎盃座',     en: 'Trophy Stand' },
    { id: 'petbed', cat: 'f', w: 1, d: 1, price: 25, e: '🐾', zh: '寵物軟墊',   en: 'Pet Cushion' },
    { id: 'wall_cream',    cat: 't', kind: 'wall',  price: 0,  e: '🟨', zh: '奶油色牆紙', en: 'Cream Wallpaper',    color: '#fdf3df' },
    { id: 'wall_mint',     cat: 't', kind: 'wall',  price: 30, e: '🟩', zh: '薄荷色牆紙', en: 'Mint Wallpaper',     color: '#d1fae5' },
    { id: 'wall_lavender', cat: 't', kind: 'wall',  price: 30, e: '🟪', zh: '薰衣草牆紙', en: 'Lavender Wallpaper', color: '#ede9fe' },
    { id: 'wall_sky',      cat: 't', kind: 'wall',  price: 30, e: '🟦', zh: '天藍色牆紙', en: 'Sky Wallpaper',      color: '#dbeafe' },
    { id: 'wall_peach',    cat: 't', kind: 'wall',  price: 30, e: '🟧', zh: '蜜桃色牆紙', en: 'Peach Wallpaper',    color: '#ffe4d6' },
    { id: 'floor_oak',     cat: 't', kind: 'floor', price: 0,  e: '🟫', zh: '橡木地板',   en: 'Oak Floor',          pattern: 'planks', a: '#d8a86a', b: '#c4925a' },
    { id: 'floor_checker', cat: 't', kind: 'floor', price: 30, e: '🏁', zh: '格子地板',   en: 'Checker Floor',      pattern: 'checker', a: '#f8fafc', b: '#c7d2fe' },
    { id: 'floor_tile',    cat: 't', kind: 'floor', price: 30, e: '⬜', zh: '陶瓷地磚',   en: 'Ceramic Tiles',      pattern: 'tiles', a: '#fef3c7', b: '#e5d3a8' },
    { id: 'floor_carpet',  cat: 't', kind: 'floor', price: 30, e: '🟥', zh: '柔軟地氈',   en: 'Soft Carpet',        pattern: 'carpet', a: '#fecdd3', b: '#fda4af' },
    { id: 'apple',   cat: 's', price: 8,  e: '🍎', zh: '蘋果 ×1',     en: 'Apple ×1',        give: { food: 1 } },
    { id: 'apple5',  cat: 's', price: 35, e: '🧺', zh: '蘋果籃 ×5',   en: 'Apple Basket ×5', give: { food: 5 } },
    { id: 'crystal', cat: 's', price: 60, e: '🔮', zh: '共鳴星晶 ×1', en: 'Star Crystal ×1', give: { crystals: 1 } },
    { id: 'x_pethouse', cat: 'x', price: 15, e: '🏡', zh: '戶外寵物屋', en: 'Outdoor Pet House', block: 'pethouse' },
    { id: 'x_petbowl',  cat: 'x', price: 10, e: '🍎', zh: '戶外食盆',   en: 'Outdoor Pet Bowl',  block: 'petbowl' }
  ];
  var BY_ID = {};
  ITEMS.forEach(function (it) { BY_ID[it.id] = it; });
  var CATS = [
    { k: 'f', e: '🛋️', zh: '家具', en: 'Furniture' },
    { k: 't', e: '🎨', zh: '牆紙及地板', en: 'Walls & Floors' },
    { k: 's', e: '🍎', zh: '冒險補給', en: 'Supplies' },
    { k: 'x', e: '🌳', zh: '戶外方塊', en: 'Outdoor Blocks' }
  ];
  function nm(it) { return T(it.zh, it.en); }

  /* ---------------------------------------------------------------
   * SAVE DATA (inside the RPG save)
   * --------------------------------------------------------------- */
  function Q() { return window.BKQuest; }
  function data() { return Q() && Q().data ? Q().data() : null; }
  function ensureHome(p) {
    if (!p.home) p.home = {};
    var h = p.home;
    h.inv = h.inv || {};
    h.placed = h.placed || [];
    h.themes = h.themes || {};
    h.themes.wall_cream = 1;
    h.themes.floor_oak = 1;
    h.wall = h.wall || 'wall_cream';
    h.floor = h.floor || 'floor_oak';
    return h;
  }
  function commit(fn) {
    if (!Q() || !Q().commit) return null;
    return Q().commit(function (p) { return fn(p, ensureHome(p)); });
  }
  function homeView() {
    var p = data();
    if (!p) return null;
    var h = ensureHome(JSON.parse(JSON.stringify(p.home || {})));
    return { p: p, h: h };
  }

  /* ---------------------------------------------------------------
   * THREE LOADING
   * --------------------------------------------------------------- */
  function loadThree() {
    if (window.BKQuest3D && window.BKQuest3D.loadThree) return window.BKQuest3D.loadThree();
    return new Promise(function (resolve, reject) {
      var id = 'bk-quest-3d-sc', s = document.getElementById(id);
      if (!s) {
        s = document.createElement('script');
        s.id = id; s.src = BASE + 'quest-3d.js'; s.async = true;
        (document.head || document.body).appendChild(s);
      }
      var tries = 0;
      (function wait() {
        if (window.BKQuest3D && window.BKQuest3D.loadThree) { window.BKQuest3D.loadThree().then(resolve, reject); return; }
        if (++tries > 80) { reject(new Error('quest-3d unavailable')); return; }
        setTimeout(wait, 100);
      })();
    });
  }

  /* ---------------------------------------------------------------
   * CSS
   * --------------------------------------------------------------- */
  function css() {
    if (document.getElementById('bkh-css')) return;
    var st = document.createElement('style');
    st.id = 'bkh-css';
    st.textContent = [
      '.bkh-ov{position:fixed;inset:0;z-index:100030;background:rgba(20,14,48,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px;font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif;color:#2b2348}',
      '.bkh-shell{width:min(1120px,100%);height:min(820px,100%);background:linear-gradient(160deg,#fffdf8,#f3eeff);border-radius:26px;box-shadow:0 26px 70px rgba(20,10,60,.5);display:flex;flex-direction:column;overflow:hidden;border:3px solid #fff}',
      '.bkh-head{display:flex;align-items:center;gap:10px;padding:12px 16px;background:linear-gradient(120deg,#f59e0b,#ec4899 55%,#8b5cf6);color:#fff;flex-wrap:wrap}',
      '.bkh-head h2{margin:0;font-size:21px;text-shadow:0 2px 0 rgba(0,0,0,.15)}',
      '.bkh-sp{flex:1}',
      '.bkh-chip{background:rgba(255,255,255,.22);border:1.5px solid rgba(255,255,255,.55);border-radius:999px;padding:3px 11px;font-weight:900;font-size:13px;white-space:nowrap}',
      '.bkh-x{width:38px;height:38px;border-radius:12px;border:2px solid rgba(255,255,255,.75);background:rgba(255,255,255,.2);color:#fff;font-size:20px;cursor:pointer;font-weight:900}',
      '.bkh-tabs{display:flex;gap:6px;padding:10px 14px 0;background:#fbf7ff;border-bottom:1px solid #eadfff;overflow-x:auto}',
      '.bkh-tabs button{border:0;background:#fff;border-radius:14px 14px 0 0;padding:9px 15px;font-weight:900;font-size:14px;font-family:inherit;color:#7a5cc8;cursor:pointer;white-space:nowrap;box-shadow:0 -2px 0 #ece4ff inset}',
      '.bkh-tabs button.on{background:linear-gradient(180deg,#8b5cf6,#6d28d9);color:#fff;box-shadow:0 4px 0 #4c1d95}',
      '.bkh-body{flex:1;display:grid;grid-template-columns:1.55fr 1fr;gap:12px;padding:12px;min-height:0}',
      '@media(max-width:820px){.bkh-body{grid-template-columns:1fr;grid-template-rows:minmax(300px,1.2fr) 1fr;overflow:auto}}',
      '.bkh-stage{position:relative;border-radius:20px;overflow:hidden;background:linear-gradient(180deg,#fde68a,#fbcfe8);border:2.5px solid #eadfff;box-shadow:inset 0 2px 12px rgba(0,0,0,.08);min-height:280px}',
      '.bkh-stage canvas{display:block;width:100%!important;height:100%!important;touch-action:none}',
      '.bkh-tip{position:absolute;left:10px;bottom:10px;background:rgba(30,20,70,.72);color:#fff;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:800;pointer-events:none;max-width:calc(100% - 20px)}',
      '.bkh-cam{position:absolute;right:10px;top:10px;display:flex;gap:6px}',
      '.bkh-cam button,.bkh-sel button{border:1.5px solid rgba(255,255,255,.85);background:rgba(30,20,70,.7);color:#fff;border-radius:10px;padding:5px 10px;font-size:12.5px;font-weight:900;cursor:pointer;font-family:inherit}',
      '.bkh-sel{position:absolute;left:10px;top:10px;display:flex;gap:6px;flex-wrap:wrap}',
      '.bkh-sel b{background:rgba(255,255,255,.92);color:#4c1d95;border-radius:10px;padding:5px 10px;font-size:12.5px}',
      '.bkh-side{display:flex;flex-direction:column;gap:10px;min-height:0;overflow:auto;padding-right:2px}',
      '.bkh-card{background:#fff;border:2px solid #efe7ff;border-radius:18px;padding:12px;box-shadow:0 5px 0 #ece4ff}',
      '.bkh-card h3{margin:0 0 8px;font-size:15.5px}',
      '.bkh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}',
      '.bkh-it{border:2px solid #e9e1ff;border-radius:14px;background:#fcfaff;padding:8px 6px;cursor:pointer;text-align:center;font-family:inherit;color:#2b2348;transition:transform .1s}',
      '.bkh-it:hover{transform:translateY(-2px)}',
      '.bkh-it.on{border-color:#8b5cf6;background:#f3edff;box-shadow:0 4px 0 #c4b5fd}',
      '.bkh-it.dim{opacity:.5}',
      '.bkh-it i{display:block;font-style:normal;font-size:24px;line-height:1.2}',
      '.bkh-it b{display:block;font-size:12px;line-height:1.25}',
      '.bkh-it small{display:block;font-size:11px;color:#7c6fb0;font-weight:800;margin-top:2px}',
      '.bkh-cats{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}',
      '.bkh-cats button{border:2px solid #e9e1ff;background:#fff;color:#5b21b6;border-radius:999px;padding:4px 11px;font-size:12.5px;font-weight:900;cursor:pointer;font-family:inherit}',
      '.bkh-cats button.on{background:#7c3aed;border-color:#6d28d9;color:#fff}',
      '.bkh-buy{width:100%;border:0;border-radius:14px;padding:11px 14px;font-size:15px;font-weight:900;font-family:inherit;color:#fff;background:linear-gradient(180deg,#10b981,#059669);box-shadow:0 4px 0 #047857;cursor:pointer;margin-top:8px}',
      '.bkh-buy[disabled]{filter:grayscale(1);opacity:.55;cursor:default}',
      '.bkh-desc{font-size:13px;color:#5c5480;font-weight:700;line-height:1.45}',
      '.bkh-toast{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:#1e1b4b;color:#fff;border-radius:999px;padding:7px 16px;font-size:13px;font-weight:900;z-index:5;box-shadow:0 8px 20px rgba(0,0,0,.3);pointer-events:none}',
      '.bkh-empty{padding:30px 18px;text-align:center}',
      '.bkh-empty button{border:0;border-radius:14px;padding:11px 18px;font-size:15px;font-weight:900;font-family:inherit;color:#fff;background:linear-gradient(180deg,#8b5cf6,#6d28d9);box-shadow:0 4px 0 #4c1d95;cursor:pointer;margin-top:10px}'
    ].join('\n');
    (document.head || document.body).appendChild(st);
  }

  /* ---------------------------------------------------------------
   * 3D MODEL BUILDERS (shared by room + shop preview)
   * --------------------------------------------------------------- */
  var TH = null;
  function M(color, opts) {
    opts = opts || {};
    return new TH.MeshStandardMaterial({
      color: color, roughness: opts.r != null ? opts.r : 0.55, metalness: opts.m || 0,
      emissive: opts.em || 0x000000, emissiveIntensity: opts.ei || 0,
      transparent: opts.op != null, opacity: opts.op != null ? opts.op : 1
    });
  }
  function bx(g, w, h, d, mat, x, y, z) {
    var m = new TH.Mesh(new TH.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m); return m;
  }
  function cy(g, rt, rb, h, mat, x, y, z, seg) {
    var m = new TH.Mesh(new TH.CylinderGeometry(rt, rb, h, seg || 18), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m); return m;
  }
  function sp(g, r, mat, x, y, z) {
    var m = new TH.Mesh(new TH.SphereGeometry(r, 16, 12), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    g.add(m); return m;
  }

  function buildItem(id, withLight) {
    var g = new TH.Group();
    var wood = M(0xc08552), woodD = M(0x8b5a2b), white = M(0xfffdf8), gold = M(0xfbbf24, { r: 0.25, m: 0.45 });
    switch (id) {
      case 'bed':
        bx(g, 1.9, 0.36, 2.9, wood, 0, 0.18, 0);
        bx(g, 1.8, 0.26, 2.6, white, 0, 0.49, 0.1);
        bx(g, 1.82, 0.08, 1.7, M(0x93c5fd), 0, 0.64, 0.5);
        bx(g, 1.15, 0.16, 0.45, M(0xfef3c7), 0, 0.68, -1.0);
        bx(g, 1.95, 1.0, 0.14, woodD, 0, 0.62, -1.43);
        sp(g, 0.09, gold, 0, 1.18, -1.43);
        break;
      case 'desk':
        bx(g, 1.9, 0.08, 0.88, wood, 0, 0.76, 0);
        [[-0.88, -0.38], [0.88, -0.38], [-0.88, 0.38], [0.88, 0.38]].forEach(function (p) { bx(g, 0.08, 0.76, 0.08, woodD, p[0], 0.38, p[1]); });
        bx(g, 0.5, 0.06, 0.36, M(0xef4444), -0.55, 0.83, -0.1);
        bx(g, 0.46, 0.06, 0.34, M(0x3b82f6), -0.55, 0.89, -0.1);
        bx(g, 0.42, 0.06, 0.32, M(0x22c55e), -0.55, 0.95, -0.1);
        cy(g, 0.08, 0.1, 0.03, M(0x334155), 0.6, 0.81, -0.2);
        cy(g, 0.015, 0.015, 0.36, M(0x334155), 0.6, 0.99, -0.2, 8);
        cy(g, 0.06, 0.13, 0.12, M(0xfde68a, { em: 0xfbbf24, ei: 0.5 }), 0.6, 1.18, -0.2);
        break;
      case 'chair':
        bx(g, 0.7, 0.08, 0.7, wood, 0, 0.46, 0);
        [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(function (p) { bx(g, 0.07, 0.46, 0.07, woodD, p[0], 0.23, p[1]); });
        bx(g, 0.7, 0.72, 0.08, wood, 0, 0.86, -0.31);
        bx(g, 0.56, 0.06, 0.56, M(0xf9a8d4), 0, 0.52, 0.02);
        break;
      case 'shelf':
        bx(g, 0.08, 1.9, 0.5, woodD, -0.92, 0.95, 0);
        bx(g, 0.08, 1.9, 0.5, woodD, 0.92, 0.95, 0);
        bx(g, 1.9, 1.9, 0.05, wood, 0, 0.95, -0.23);
        [0.05, 0.65, 1.25, 1.88].forEach(function (y) { bx(g, 1.84, 0.06, 0.48, wood, 0, y, 0); });
        var cols = [0xef4444, 0xf59e0b, 0x3b82f6, 0x10b981, 0x8b5cf6, 0xec4899];
        [0.1, 0.7, 1.3].forEach(function (y, row) {
          for (var i = 0; i < 6; i++) {
            var hh = 0.38 + ((i + row) % 3) * 0.06;
            bx(g, 0.2, hh, 0.34, M(cols[(i + row) % 6]), -0.7 + i * 0.27, y + hh / 2, 0.02);
          }
        });
        break;
      case 'sofa':
        var sofaC = M(0x8b5cf6), cush = M(0xc4b5fd);
        bx(g, 2.8, 0.42, 0.9, sofaC, 0, 0.21, 0);
        bx(g, 2.8, 0.7, 0.22, sofaC, 0, 0.7, -0.34);
        bx(g, 0.26, 0.6, 0.9, sofaC, -1.3, 0.5, 0);
        bx(g, 0.26, 0.6, 0.9, sofaC, 1.3, 0.5, 0);
        bx(g, 1.15, 0.16, 0.66, cush, -0.6, 0.5, 0.08);
        bx(g, 1.15, 0.16, 0.66, cush, 0.6, 0.5, 0.08);
        sp(g, 0.18, M(0xfde68a), -0.95, 0.75, -0.12).scale.set(1, 1, 0.5);
        break;
      case 'rug':
        bx(g, 2.8, 0.03, 1.8, M(0xf472b6), 0, 0.015, 0);
        bx(g, 2.4, 0.035, 1.4, M(0xfbcfe8), 0, 0.02, 0);
        bx(g, 1.6, 0.04, 0.6, M(0xf9a8d4), 0, 0.025, 0);
        break;
      case 'lamp':
        cy(g, 0.2, 0.24, 0.06, woodD, 0, 0.03, 0);
        cy(g, 0.03, 0.03, 1.4, M(0x334155), 0, 0.73, 0, 8);
        cy(g, 0.17, 0.3, 0.36, M(0xfef3c7, { em: 0xfbbf24, ei: 0.65 }), 0, 1.5, 0);
        if (withLight) {
          var pl = new TH.PointLight(0xffd59e, 2.2, 5.5, 1.6);
          pl.position.set(0, 1.45, 0);
          g.add(pl);
        }
        break;
      case 'plant':
        cy(g, 0.24, 0.18, 0.42, M(0xc2410c), 0, 0.21, 0);
        sp(g, 0.3, M(0x22c55e), 0, 0.66, 0);
        sp(g, 0.22, M(0x16a34a), 0.18, 0.82, 0.05);
        sp(g, 0.2, M(0x4ade80), -0.16, 0.86, -0.06);
        break;
      case 'table':
        cy(g, 0.86, 0.86, 0.08, wood, 0, 0.74, 0, 28);
        cy(g, 0.08, 0.12, 0.7, woodD, 0, 0.36, 0);
        cy(g, 0.42, 0.42, 0.05, woodD, 0, 0.03, 0);
        cy(g, 0.26, 0.26, 0.02, white, 0, 0.79, 0);
        cy(g, 0.13, 0.15, 0.16, M(0xf9a8d4), 0, 0.88, 0);
        sp(g, 0.05, M(0xef4444), 0, 0.99, 0);
        break;
      case 'tv':
        bx(g, 1.9, 0.5, 0.6, wood, 0, 0.25, 0);
        bx(g, 0.08, 0.06, 0.08, M(0x334155), 0, 0.53, -0.1);
        bx(g, 1.4, 0.86, 0.06, M(0x111827), 0, 1.0, -0.1);
        bx(g, 1.3, 0.76, 0.02, M(0x60a5fa, { em: 0x3b82f6, ei: 0.55 }), 0, 1.0, -0.06);
        break;
      case 'trophy':
        bx(g, 0.72, 0.62, 0.52, woodD, 0, 0.31, 0);
        cy(g, 0.1, 0.06, 0.12, gold, 0, 0.68, 0);
        cy(g, 0.2, 0.08, 0.3, gold, 0, 0.9, 0);
        var hL = new TH.Mesh(new TH.TorusGeometry(0.09, 0.025, 8, 16), gold); hL.position.set(-0.2, 0.92, 0); g.add(hL);
        var hR = hL.clone(); hR.position.x = 0.2; g.add(hR);
        sp(g, 0.06, M(0xfef08a, { em: 0xfacc15, ei: 0.8 }), 0, 1.1, 0);
        break;
      case 'petbed':
        var tor = new TH.Mesh(new TH.TorusGeometry(0.32, 0.13, 12, 24), M(0xfb7185));
        tor.rotation.x = Math.PI / 2; tor.position.y = 0.13; tor.castShadow = true; g.add(tor);
        cy(g, 0.32, 0.32, 0.08, M(0xfecdd3), 0, 0.06, 0, 24);
        break;
      case 'apple':
        sp(g, 0.32, M(0xef4444, { r: 0.3 }), 0, 0.34, 0);
        cy(g, 0.025, 0.025, 0.16, woodD, 0, 0.7, 0, 6);
        bx(g, 0.16, 0.04, 0.1, M(0x22c55e), 0.08, 0.72, 0);
        break;
      case 'apple5':
        cy(g, 0.46, 0.34, 0.34, M(0xd97706), 0, 0.17, 0, 20);
        [[0, 0.42, 0], [-0.2, 0.38, 0.12], [0.2, 0.38, 0.12], [-0.14, 0.38, -0.18], [0.16, 0.38, -0.16]].forEach(function (p) { sp(g, 0.15, M(0xef4444, { r: 0.3 }), p[0], p[1], p[2]); });
        break;
      case 'crystal':
        var oc = new TH.Mesh(new TH.OctahedronGeometry(0.36, 0), M(0xc4b5fd, { r: 0.1, em: 0x8b5cf6, ei: 0.55, op: 0.9 }));
        oc.scale.set(1, 1.45, 1); oc.position.y = 0.6; g.add(oc);
        cy(g, 0.3, 0.36, 0.12, M(0x6d28d9), 0, 0.06, 0);
        break;
      case 'x_pethouse':
        bx(g, 0.86, 0.6, 0.9, M(0xfff1f2), 0, 0.3, 0);
        var rl = bx(g, 0.6, 0.1, 1.04, M(0xfb7185), -0.22, 0.72, 0); rl.rotation.z = 0.56;
        var rr = bx(g, 0.6, 0.1, 1.04, M(0xfb7185), 0.22, 0.72, 0); rr.rotation.z = -0.56;
        bx(g, 0.36, 0.4, 0.06, M(0x3b1d5e), 0, 0.22, 0.45);
        break;
      case 'x_petbowl':
        cy(g, 0.34, 0.26, 0.2, gold, 0, 0.1, 0);
        sp(g, 0.16, M(0xef4444, { r: 0.3 }), 0, 0.3, 0);
        break;
      default:
        bx(g, 0.8, 0.8, 0.8, M(0xa78bfa), 0, 0.4, 0);
    }
    return g;
  }

  function floorTexture(theme) {
    var c = document.createElement('canvas');
    c.width = c.height = 256;
    var x = c.getContext('2d');
    var a = theme.a, b = theme.b;
    if (theme.pattern === 'planks') {
      for (var i = 0; i < 8; i++) {
        x.fillStyle = i % 2 ? a : b; x.fillRect(0, i * 32, 256, 32);
        x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, i * 32, 256, 2);
        x.fillRect((i * 83) % 256, i * 32, 2, 32);
      }
    } else if (theme.pattern === 'checker') {
      for (var r = 0; r < 8; r++) for (var q = 0; q < 8; q++) { x.fillStyle = (r + q) % 2 ? a : b; x.fillRect(q * 32, r * 32, 32, 32); }
    } else if (theme.pattern === 'tiles') {
      x.fillStyle = b; x.fillRect(0, 0, 256, 256);
      for (var r2 = 0; r2 < 4; r2++) for (var q2 = 0; q2 < 4; q2++) { x.fillStyle = a; x.fillRect(q2 * 64 + 3, r2 * 64 + 3, 58, 58); }
    } else {
      x.fillStyle = a; x.fillRect(0, 0, 256, 256);
      x.strokeStyle = b; x.lineWidth = 6;
      for (var k = -256; k < 256; k += 28) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 256, 256); x.stroke(); }
    }
    var tex = new TH.CanvasTexture(c);
    tex.wrapS = tex.wrapT = TH.RepeatWrapping;
    tex.repeat.set(2, 2);
    if (TH.SRGBColorSpace) tex.colorSpace = TH.SRGBColorSpace;
    return tex;
  }

  /* ---------------------------------------------------------------
   * OVERLAY SHELL
   * --------------------------------------------------------------- */
  var ov = null, curTab = 'room', cleanup = null;

  function hudChips() {
    var p = data();
    var c = ov && ov.querySelectorAll('.bkh-chip');
    if (!c || !c.length) return;
    c[0].textContent = '🪙 ' + (p ? (p.coins || 0) : 0);
    c[1].textContent = '🍎 ' + (p ? (p.food || 0) : 0);
    c[2].textContent = '🔮 ' + (p ? (p.crystals || 0) : 0);
  }

  function build() {
    if (ov) return;
    css();
    ov = document.createElement('div');
    ov.className = 'bkh-ov';
    ov.setAttribute('data-notr', '1');
    ov.innerHTML =
      '<div class="bkh-shell" role="dialog" aria-modal="true">' +
        '<div class="bkh-head"><h2>🏡 ' + esc(T('我的 3D 小屋與村莊商店', 'My 3D Home & Village Shop')) + '</h2><div class="bkh-sp"></div>' +
          '<span class="bkh-chip"></span><span class="bkh-chip"></span><span class="bkh-chip"></span>' +
          '<button type="button" class="bkh-x" aria-label="Close">×</button></div>' +
        '<div class="bkh-tabs">' +
          '<button type="button" data-ht="room">🛋️ ' + esc(T('室內佈置', 'Home Decor')) + '</button>' +
          '<button type="button" data-ht="shop">🏪 ' + esc(T('村莊商店', 'Village Shop')) + '</button>' +
          '<button type="button" data-ht="outdoor">🧱 ' + esc(T('戶外建造', 'Outdoor Builder')) + '</button>' +
          '<button type="button" data-ht="pet">🐾 ' + esc(T('寵物育成', 'Pet Care')) + '</button>' +
        '</div>' +
        '<div class="bkh-body"></div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector('.bkh-x').onclick = close;
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.bkh-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-ht]');
      if (!b) return;
      var t = b.getAttribute('data-ht');
      if (t === 'outdoor') {
        close();
        if (window.BKWorld && window.BKWorld.open) {
          window.BKWorld.open();
          if (window.BKWorld.tab) setTimeout(function () { window.BKWorld.tab('build'); }, 60);
        }
        return;
      }
      if (t === 'pet') { close(); if (Q() && Q().open) Q().open('pet'); return; }
      show(t);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && ov.style.display !== 'none') close(); });
    window.addEventListener('bkq-updated', hudChips);
  }

  function toast(msg) {
    var host = ov && ov.querySelector('.bkh-stage');
    if (!host) return;
    var t = document.createElement('div');
    t.className = 'bkh-toast';
    t.textContent = msg;
    host.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 2200);
  }

  function show(t) {
    curTab = t || curTab;
    if (cleanup) { cleanup(); cleanup = null; }
    ov.querySelectorAll('.bkh-tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ht') === curTab); });
    hudChips();
    var body = ov.querySelector('.bkh-body');
    if (!data()) {
      body.innerHTML = '<div class="bkh-card bkh-empty" style="grid-column:1/-1"><div style="font-size:46px">🥚</div>' +
        '<h3>' + esc(T('請先選擇你的第一隻 3D 拍檔', 'Pick your first 3D partner to start')) + '</h3>' +
        '<div class="bkh-desc">' + esc(T('建立冒險角色後，就可以用練習賺取的金幣佈置小屋及在商店購物。', 'Create your hero first — then spend the coins you earn from exercises on your home and the shop.')) + '</div>' +
        '<button type="button" data-adopt>🐉 ' + esc(T('領養火龍並開始', 'Adopt a Fire Dragon & start')) + '</button></div>';
      body.querySelector('[data-adopt]').onclick = function () {
        if (Q() && Q().quickAdopt) Q().quickAdopt('dragon');
        show(curTab);
      };
      return;
    }
    if (curTab === 'shop') renderShop(body); else renderRoom(body);
  }

  function open(t) {
    build();
    ov.style.display = 'flex';
    document.documentElement.style.overflow = 'hidden';
    show(t || 'room');
  }
  function close() {
    if (cleanup) { cleanup(); cleanup = null; }
    if (ov) ov.style.display = 'none';
    document.documentElement.style.overflow = '';
  }

  /* ---------------------------------------------------------------
   * 3D ROOM (cutaway diorama)
   * --------------------------------------------------------------- */
  var ROOM = 8; // 8 × 8 tiles

  function footprint(pl) {
    var it = BY_ID[pl.id];
    var w = it.w, d = it.d;
    if (pl.r % 2) { var t = w; w = d; d = t; }
    return { x0: pl.x, z0: pl.z, w: w, d: d };
  }
  function fits(placed, cand, ignoreIdx) {
    var it = BY_ID[cand.id], f = footprint(cand);
    if (f.x0 < 0 || f.z0 < 0 || f.x0 + f.w > ROOM || f.z0 + f.d > ROOM) return false;
    if (it.flat) return true;
    for (var i = 0; i < placed.length; i++) {
      if (i === ignoreIdx) continue;
      var o = placed[i], oi = BY_ID[o.id];
      if (!oi || oi.flat) continue;
      var g = footprint(o);
      if (f.x0 < g.x0 + g.w && f.x0 + f.w > g.x0 && f.z0 < g.z0 + g.d && f.z0 + f.d > g.z0) return false;
    }
    return true;
  }

  function renderRoom(body) {
    var v = homeView();
    var selInv = null;      // item id chosen from inventory to place
    var selPlaced = -1;     // index of placed item selected
    var ghostRot = 0;

    body.innerHTML =
      '<div class="bkh-stage" id="bkhRoom">' +
        '<div class="bkh-sel" id="bkhSel"></div>' +
        '<div class="bkh-cam"><button type="button" data-cam="l">⟲</button><button type="button" data-cam="r">⟳</button><button type="button" data-cam="in">＋</button><button type="button" data-cam="out">－</button></div>' +
        '<div class="bkh-tip">' + esc(T('拖動旋轉視角 · 選家具後按地板放置 · 按家具可旋轉或收起', 'Drag to rotate · pick furniture, then tap the floor to place · tap furniture to rotate or pick up')) + '</div>' +
      '</div>' +
      '<div class="bkh-side">' +
        '<div class="bkh-card"><h3>📦 ' + esc(T('我的家具（按一下再放到地板）', 'My Furniture (tap, then place on the floor)')) + '</h3><div class="bkh-grid" id="bkhInv"></div></div>' +
        '<div class="bkh-card"><h3>🎨 ' + esc(T('牆紙', 'Wallpaper')) + '</h3><div class="bkh-grid" id="bkhWall"></div></div>' +
        '<div class="bkh-card"><h3>🟫 ' + esc(T('地板', 'Floor')) + '</h3><div class="bkh-grid" id="bkhFloor"></div></div>' +
      '</div>';

    function invCounts(h) {
      var used = {};
      h.placed.forEach(function (pl) { used[pl.id] = (used[pl.id] || 0) + 1; });
      var out = [];
      ITEMS.forEach(function (it) {
        if (it.cat !== 'f') return;
        var own = h.inv[it.id] || 0;
        if (own > 0) out.push({ it: it, free: own - (used[it.id] || 0), own: own });
      });
      return out;
    }

    function renderSide() {
      v = homeView();
      var h = v.h;
      var invEl = body.querySelector('#bkhInv');
      var list = invCounts(h);
      invEl.innerHTML = list.length ? list.map(function (x) {
        return '<button type="button" class="bkh-it' + (selInv === x.it.id ? ' on' : '') + (x.free <= 0 ? ' dim' : '') + '" data-inv="' + x.it.id + '">' +
          '<i>' + x.it.e + '</i><b>' + esc(nm(x.it)) + '</b><small>' + T('可放 ', 'Free ') + Math.max(0, x.free) + ' / ' + x.own + '</small></button>';
      }).join('') : '<div class="bkh-desc">' + esc(T('暫時未有家具。到「🏪 村莊商店」用金幣購買吧！', 'No furniture yet — buy some in the 🏪 Village Shop with your coins!')) + '</div>';
      invEl.querySelectorAll('[data-inv]').forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-inv');
          var x = invCounts(homeView().h).filter(function (y) { return y.it.id === id; })[0];
          if (!x || x.free <= 0) { toast(T('這件家具已全部放好了。', 'All of these are already placed.')); return; }
          selInv = selInv === id ? null : id;
          selPlaced = -1; ghostRot = 0;
          renderSide(); renderSel();
        };
      });
      ['wall', 'floor'].forEach(function (kind) {
        var el = body.querySelector(kind === 'wall' ? '#bkhWall' : '#bkhFloor');
        el.innerHTML = ITEMS.filter(function (it) { return it.cat === 't' && it.kind === kind; }).map(function (it) {
          var own = !!h.themes[it.id], cur = h[kind] === it.id;
          return '<button type="button" class="bkh-it' + (cur ? ' on' : '') + (own ? '' : ' dim') + '" data-theme="' + it.id + '"><i>' + it.e + '</i><b>' + esc(nm(it)) + '</b><small>' +
            (cur ? T('使用中', 'In use') : own ? T('已擁有', 'Owned') : '🪙 ' + it.price) + '</small></button>';
        }).join('');
        el.querySelectorAll('[data-theme]').forEach(function (b) {
          b.onclick = function () {
            var id = b.getAttribute('data-theme'), it = BY_ID[id];
            if (!homeView().h.themes[id]) { toast(T('請先在村莊商店購買。', 'Buy it in the Village Shop first.')); return; }
            commit(function (p, hh) { hh[it.kind] = id; });
            applyThemes(); renderSide();
          };
        });
      });
    }

    function renderSel() {
      var el = body.querySelector('#bkhSel');
      if (selInv) {
        el.innerHTML = '<b>' + BY_ID[selInv].e + ' ' + esc(nm(BY_ID[selInv])) + '</b><button type="button" data-a="grot">🔄 ' + esc(T('旋轉', 'Rotate')) + '</button><button type="button" data-a="cancel">✖ ' + esc(T('取消', 'Cancel')) + '</button>';
      } else if (selPlaced >= 0 && v.h.placed[selPlaced]) {
        var pid = v.h.placed[selPlaced].id;
        el.innerHTML = '<b>' + BY_ID[pid].e + ' ' + esc(nm(BY_ID[pid])) + '</b><button type="button" data-a="rot">🔄 ' + esc(T('旋轉', 'Rotate')) + '</button><button type="button" data-a="pick">📦 ' + esc(T('收起', 'Pick up')) + '</button><button type="button" data-a="cancel">✖</button>';
      } else el.innerHTML = '';
      el.querySelectorAll('[data-a]').forEach(function (b) {
        b.onclick = function (ev) {
          ev.stopPropagation();
          var a = b.getAttribute('data-a');
          if (a === 'cancel') { selInv = null; selPlaced = -1; }
          else if (a === 'grot') { ghostRot = (ghostRot + 1) % 4; }
          else if (a === 'rot') {
            var cur = v.h.placed[selPlaced], cand = { id: cur.id, x: cur.x, z: cur.z, r: (cur.r + 1) % 4 };
            if (fits(v.h.placed, cand, selPlaced)) {
              commit(function (p, hh) { hh.placed[selPlaced].r = cand.r; });
              v = homeView(); rebuildFurniture();
            } else toast(T('空間不足，無法旋轉。', 'Not enough space to rotate.'));
          } else if (a === 'pick') {
            commit(function (p, hh) { hh.placed.splice(selPlaced, 1); });
            selPlaced = -1; v = homeView(); rebuildFurniture();
          }
          renderSide(); renderSel(); updateGhost();
        };
      });
    }

    var stage = body.querySelector('#bkhRoom');
    var alive = true;
    var applyThemes = function () {}, rebuildFurniture = function () {}, updateGhost = function () {};

    renderSide(); renderSel();

    loadThree().then(function (THREE) {
      if (!alive || !document.body.contains(stage)) return;
      TH = THREE;
      var w = stage.clientWidth || 640, h = stage.clientHeight || 460;
      var renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, h);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
      stage.insertBefore(renderer.domElement, stage.firstChild);

      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0xfde7f3);
      var camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 80);
      scene.add(new THREE.HemisphereLight(0xffffff, 0xd8b4fe, 1.05));
      var sun = new THREE.DirectionalLight(0xfff1d6, 1.6);
      sun.position.set(-9, 9, 3);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      var scam = sun.shadow.camera; scam.left = -7; scam.right = 7; scam.top = 7; scam.bottom = -7;
      scene.add(sun);

      // floor slab + skirting
      var floorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 });
      var floor = new THREE.Mesh(new THREE.BoxGeometry(ROOM, 0.24, ROOM), floorMat);
      floor.position.y = -0.12; floor.receiveShadow = true;
      scene.add(floor);
      var base = new THREE.Mesh(new THREE.BoxGeometry(ROOM + 0.5, 0.5, ROOM + 0.5), new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.8 }));
      base.position.set(0.1, -0.49, 0.1); scene.add(base);

      // walls (back z=-4, left x=-4) + window on the left wall
      var wallMat = new THREE.MeshStandardMaterial({ color: 0xfdf3df, roughness: 0.9 });
      var back = new THREE.Mesh(new THREE.BoxGeometry(ROOM + 0.3, 4, 0.3), wallMat);
      back.position.set(0.15, 2, -ROOM / 2 - 0.15); back.receiveShadow = true; scene.add(back);
      var leftW = new THREE.Group(); scene.add(leftW);
      function wallPiece(len, hgt, z, y) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(0.3, hgt, len), wallMat);
        m.position.set(-ROOM / 2 - 0.15, y, z); m.receiveShadow = true; leftW.add(m);
      }
      wallPiece(ROOM, 1.2, 0, 0.6);           // below window
      wallPiece(ROOM, 1.0, 0, 3.5);           // above window
      wallPiece(3.2, 1.8, -2.4, 2.1);         // left of window
      wallPiece(2.6, 1.8, 2.7, 2.1);          // right of window
      var frameMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
      [[1.2, 0.08], [3.0, 0.08]].forEach(function (p) { var fb = new THREE.Mesh(new THREE.BoxGeometry(0.36, p[1], 2.2), frameMat); fb.position.set(-ROOM / 2 - 0.12, p[0], 0.3); scene.add(fb); });
      var mull = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.8, 0.06), frameMat); mull.position.set(-ROOM / 2 - 0.12, 2.1, 0.3); scene.add(mull);
      var skyPane = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.8), new THREE.MeshBasicMaterial({ color: 0xbfe9ff }));
      skyPane.rotation.y = Math.PI / 2; skyPane.position.set(-ROOM / 2 - 0.29, 2.1, 0.3); scene.add(skyPane);
      // skirting boards
      var skirtMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
      var sk1 = new THREE.Mesh(new THREE.BoxGeometry(ROOM, 0.18, 0.06), skirtMat); sk1.position.set(0, 0.09, -ROOM / 2 + 0.03); scene.add(sk1);
      var sk2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, ROOM), skirtMat); sk2.position.set(-ROOM / 2 + 0.03, 0.09, 0); scene.add(sk2);
      // wall decorations: picture frame with star + clock
      var pic = new THREE.Group(); pic.position.set(1.6, 2.4, -ROOM / 2 + 0.02); scene.add(pic);
      var pf = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 0.06), new THREE.MeshStandardMaterial({ color: 0x92400e })); pic.add(pf);
      var pp = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.8, 0.07), new THREE.MeshStandardMaterial({ color: 0x86efac })); pic.add(pp);
      var sunDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: 0.4 }));
      sunDisc.rotation.x = Math.PI / 2; sunDisc.position.set(0.3, 0.18, 0.03); pic.add(sunDisc);
      var clock = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 24), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      clock.rotation.x = Math.PI / 2; clock.position.set(-1.6, 2.9, -ROOM / 2 + 0.05); scene.add(clock);
      var hand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.02), new THREE.MeshStandardMaterial({ color: 0x1e1b4b }));
      hand.position.set(-1.6, 2.98, -ROOM / 2 + 0.1); scene.add(hand);

      applyThemes = function () {
        var hh = homeView().h;
        var wt = BY_ID[hh.wall] || BY_ID.wall_cream, ft = BY_ID[hh.floor] || BY_ID.floor_oak;
        wallMat.color.set(wt.color);
        if (floorMat.map) floorMat.map.dispose();
        floorMat.map = floorTexture(ft);
        floorMat.needsUpdate = true;
      };
      applyThemes();

      // furniture
      var furn = new THREE.Group(); scene.add(furn);
      var lampCount = 0;
      function tileCenter(pl) {
        var f = footprint(pl);
        return { x: -ROOM / 2 + f.x0 + f.w / 2, z: -ROOM / 2 + f.z0 + f.d / 2 };
      }
      rebuildFurniture = function () {
        while (furn.children.length) furn.remove(furn.children[0]);
        lampCount = 0;
        v.h.placed.forEach(function (pl, idx) {
          var it = BY_ID[pl.id]; if (!it) return;
          var light = it.id === 'lamp' && lampCount < 4;
          if (light) lampCount++;
          var m = buildItem(pl.id, light);
          var c = tileCenter(pl);
          m.position.set(c.x, 0, c.z);
          m.rotation.y = -pl.r * Math.PI / 2;
          m.userData.placedIdx = idx;
          furn.add(m);
        });
      };
      rebuildFurniture();

      // ghost footprint
      var ghostMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.35, depthWrite: false });
      var ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 1), ghostMat);
      ghost.visible = false; scene.add(ghost);
      var selRing = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 1), new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.4, depthWrite: false }));
      selRing.visible = false; scene.add(selRing);
      var hoverTile = null;
      updateGhost = function () {
        if (selInv && hoverTile) {
          var cand = { id: selInv, x: hoverTile.x, z: hoverTile.z, r: ghostRot };
          var f = footprint(cand), ok = fits(v.h.placed, cand, -1);
          ghost.scale.set(f.w, 1, f.d);
          ghost.position.set(-ROOM / 2 + f.x0 + f.w / 2, 0.04, -ROOM / 2 + f.z0 + f.d / 2);
          ghostMat.color.set(ok ? 0x22c55e : 0xef4444);
          ghost.visible = true;
        } else ghost.visible = false;
        if (selPlaced >= 0 && v.h.placed[selPlaced]) {
          var g2 = footprint(v.h.placed[selPlaced]);
          selRing.scale.set(g2.w + 0.1, 1, g2.d + 0.1);
          selRing.position.set(-ROOM / 2 + g2.x0 + g2.w / 2, 0.03, -ROOM / 2 + g2.z0 + g2.d / 2);
          selRing.visible = true;
        } else selRing.visible = false;
      };

      // companion pet roaming the room
      var info = Q() && Q().avatarInfo ? Q().avatarInfo() : null;
      var pet = null, petTarget = { x: 1, z: 1 }, petJump = 0, petNext = 0;
      if (info && window.BKQuest3D && window.BKQuest3D.createPet) {
        pet = window.BKQuest3D.createPet(info.petSp, Math.max(1, info.petStage));
        pet.scale.setScalar(0.95);
        pet.position.set(1, 0, 1.5);
        scene.add(pet);
      }
      function occupied(tx, tz) {
        for (var i = 0; i < v.h.placed.length; i++) {
          var o = v.h.placed[i], oi = BY_ID[o.id];
          if (!oi || oi.flat || oi.id === 'petbed') continue;
          var f = footprint(o);
          if (tx >= f.x0 && tx < f.x0 + f.w && tz >= f.z0 && tz < f.z0 + f.d) return true;
        }
        return false;
      }
      function pickPetTarget() {
        var bed = null;
        v.h.placed.forEach(function (pl) { if (pl.id === 'petbed') bed = pl; });
        if (bed && Math.random() < 0.35) { var c = tileCenter(bed); petTarget = { x: c.x, z: c.z }; return; }
        for (var k = 0; k < 20; k++) {
          var tx = Math.floor(Math.random() * ROOM), tz = Math.floor(Math.random() * ROOM);
          if (!occupied(tx, tz)) { petTarget = { x: -ROOM / 2 + tx + 0.5, z: -ROOM / 2 + tz + 0.5 }; return; }
        }
      }

      // camera orbit (cutaway: keep the two walls behind the view)
      var cam = { yaw: 0.78, pitch: 0.62, dist: 15.5 };
      function placeCam() {
        camera.position.set(Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist, Math.sin(cam.pitch) * cam.dist + 0.5, Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist);
        camera.lookAt(0, 0.9, 0);
      }
      placeCam();
      stage.querySelectorAll('[data-cam]').forEach(function (b) {
        b.onclick = function (ev) {
          ev.stopPropagation();
          var a = b.getAttribute('data-cam');
          if (a === 'l') cam.yaw = Math.max(0.12, cam.yaw - 0.25);
          else if (a === 'r') cam.yaw = Math.min(1.45, cam.yaw + 0.25);
          else if (a === 'in') cam.dist = Math.max(9, cam.dist - 1.5);
          else cam.dist = Math.min(22, cam.dist + 1.5);
          placeCam();
        };
      });

      var ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), down = null;
      function setNdc(e) {
        var rc = renderer.domElement.getBoundingClientRect();
        ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
      }
      function floorTile(e) {
        setNdc(e);
        var hit = ray.intersectObject(floor, false)[0];
        if (!hit) return null;
        var tx = Math.floor(hit.point.x + ROOM / 2), tz = Math.floor(hit.point.z + ROOM / 2);
        if (tx < 0 || tz < 0 || tx >= ROOM || tz >= ROOM) return null;
        return { x: tx, z: tz };
      }
      var cv = renderer.domElement;
      cv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false }; });
      cv.addEventListener('pointermove', function (e) {
        if (down) {
          var dx = e.clientX - down.x, dy = e.clientY - down.y;
          if (Math.abs(dx) + Math.abs(dy) > 6) down.moved = true;
          if (down.moved) {
            cam.yaw = Math.max(0.12, Math.min(1.45, down.yaw - dx * 0.006));
            cam.pitch = Math.max(0.3, Math.min(1.15, down.pitch + dy * 0.005));
            placeCam();
          }
          return;
        }
        if (selInv) {
          var t = floorTile(e);
          if (t) {
            // centre the footprint on the pointer
            var it = BY_ID[selInv], fw = ghostRot % 2 ? it.d : it.w, fd = ghostRot % 2 ? it.w : it.d;
            hoverTile = { x: Math.max(0, Math.min(ROOM - fw, t.x - Math.floor((fw - 1) / 2))), z: Math.max(0, Math.min(ROOM - fd, t.z - Math.floor((fd - 1) / 2))) };
          } else hoverTile = null;
          updateGhost();
        }
      });
      cv.addEventListener('wheel', function (e) {
        e.preventDefault();
        cam.dist = Math.max(9, Math.min(22, cam.dist * (1 + Math.sign(e.deltaY) * 0.08)));
        placeCam();
      }, { passive: false });
      cv.addEventListener('pointerup', function (e) {
        var wasTap = down && !down.moved;
        down = null;
        if (!wasTap) return;
        setNdc(e);
        // tap the companion
        if (pet) {
          var ph = ray.intersectObject(pet, true);
          if (ph.length) {
            petJump = performance.now() + 900;
            toast(T('💗 你摸了摸拍檔，牠很開心！', '💗 You patted your partner — it is very happy!'));
            return;
          }
        }
        if (selInv) {
          var t = floorTile(e);
          if (!t) return;
          var it = BY_ID[selInv], fw = ghostRot % 2 ? it.d : it.w, fd = ghostRot % 2 ? it.w : it.d;
          var cand = { id: selInv, x: Math.max(0, Math.min(ROOM - fw, t.x - Math.floor((fw - 1) / 2))), z: Math.max(0, Math.min(ROOM - fd, t.z - Math.floor((fd - 1) / 2))), r: ghostRot };
          if (!fits(v.h.placed, cand, -1)) { toast(T('這裡放不下，請換一個位置。', 'It does not fit here — try another spot.')); return; }
          commit(function (p, hh) { hh.placed.push(cand); });
          v = homeView();
          var left = invCounts(v.h).filter(function (y) { return y.it.id === selInv; })[0];
          if (!left || left.free <= 0) selInv = null;
          rebuildFurniture(); renderSide(); renderSel(); updateGhost();
          return;
        }
        var hits = ray.intersectObjects(furn.children, true);
        if (hits.length) {
          var o = hits[0].object;
          while (o && o.userData.placedIdx == null) o = o.parent;
          selPlaced = o ? o.userData.placedIdx : -1;
        } else selPlaced = -1;
        renderSel(); updateGhost();
      });

      function onResize() {
        if (!stage.clientWidth) return;
        camera.aspect = stage.clientWidth / stage.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(stage.clientWidth, stage.clientHeight);
      }
      window.addEventListener('resize', onResize);

      function tick(now) {
        if (!alive) return;
        requestAnimationFrame(tick);
        var t = now * 0.001;
        hand.rotation.z = -t * 0.5;
        if (pet) {
          if (now > petNext) { pickPetTarget(); petNext = now + 3500 + Math.random() * 3000; }
          var dx = petTarget.x - pet.position.x, dz = petTarget.z - pet.position.z, dist = Math.hypot(dx, dz);
          var walking = dist > 0.05;
          if (walking) {
            var stp = Math.min(dist, 0.03);
            var nx = pet.position.x + dx / dist * stp, nz = pet.position.z + dz / dist * stp;
            var ntx = Math.floor(nx + ROOM / 2), ntz = Math.floor(nz + ROOM / 2);
            if (!occupied(ntx, ntz)) { pet.position.x = nx; pet.position.z = nz; pet.rotation.y = Math.atan2(dx, dz); }
            else petNext = 0;
          }
          var jumping = now < petJump;
          pet.position.y = jumping ? Math.abs(Math.sin(t * 13)) * 0.6 : (walking ? Math.abs(Math.sin(t * 9)) * 0.1 : Math.abs(Math.sin(t * 2.5)) * 0.04);
          if (jumping) pet.rotation.y += 0.2;
        }
        renderer.render(scene, camera);
      }
      requestAnimationFrame(tick);

      cleanup = function () {
        alive = false;
        window.removeEventListener('resize', onResize);
        try { renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (e) {}
      };
    }).catch(function () {
      stage.insertAdjacentHTML('afterbegin', '<div class="bkh-empty">' + esc(T('此裝置未能載入 3D 畫面。', '3D could not load on this device.')) + '</div>');
    });

    cleanup = function () { alive = false; };
  }

  /* ---------------------------------------------------------------
   * 3D VILLAGE SHOP
   * --------------------------------------------------------------- */
  function renderShop(body) {
    var cat = 'f', selId = 'bed';
    var setPreview = function () {};
    body.innerHTML =
      '<div class="bkh-stage" id="bkhShop"><div class="bkh-tip">' + esc(T('Bit 機械仔：歡迎光臨！用練習賺取的金幣選購吧。', 'Bit the Bot: Welcome! Spend the coins you earn from exercises.')) + '</div></div>' +
      '<div class="bkh-side">' +
        '<div class="bkh-card"><div class="bkh-cats" id="bkhCats"></div><div class="bkh-grid" id="bkhItems"></div></div>' +
        '<div class="bkh-card" id="bkhDetail"></div>' +
      '</div>';

    function owned(it) {
      var v = homeView();
      if (!v) return 0;
      if (it.cat === 'f') return v.h.inv[it.id] || 0;
      if (it.cat === 't') return v.h.themes[it.id] ? 1 : 0;
      if (it.cat === 'x') {
        var ws = window.BKWorld && window.BKWorld.state;
        return ws && ws.unlocked && ws.unlocked[it.block] ? 1 : 0;
      }
      return 0;
    }

    function renderCats() {
      var el = body.querySelector('#bkhCats');
      el.innerHTML = CATS.map(function (c) { return '<button type="button" class="' + (c.k === cat ? 'on' : '') + '" data-cat="' + c.k + '">' + c.e + ' ' + esc(T(c.zh, c.en)) + '</button>'; }).join('');
      el.querySelectorAll('[data-cat]').forEach(function (b) {
        b.onclick = function () {
          cat = b.getAttribute('data-cat');
          selId = ITEMS.filter(function (it) { return it.cat === cat; })[0].id;
          renderCats(); renderItems(); renderDetail(); setPreview(selId);
        };
      });
    }
    function renderItems() {
      var el = body.querySelector('#bkhItems');
      el.innerHTML = ITEMS.filter(function (it) { return it.cat === cat; }).map(function (it) {
        var o = owned(it);
        var tag = it.cat === 'f' ? (o ? T('已有 ', 'Own ') + o : '🪙 ' + it.price) : (it.cat === 's' ? '🪙 ' + it.price : (o ? T('已擁有', 'Owned') : (it.price ? '🪙 ' + it.price : T('免費', 'Free'))));
        return '<button type="button" class="bkh-it' + (it.id === selId ? ' on' : '') + '" data-item="' + it.id + '"><i>' + it.e + '</i><b>' + esc(nm(it)) + '</b><small>' + tag + '</small></button>';
      }).join('');
      el.querySelectorAll('[data-item]').forEach(function (b) {
        b.onclick = function () { selId = b.getAttribute('data-item'); renderItems(); renderDetail(); setPreview(selId); };
      });
    }
    function descOf(it) {
      if (it.cat === 'f') return T('購買後可在「🛋️ 室內佈置」放進 3D 小屋，佔用 ' + it.w + ' × ' + it.d + ' 格。', 'Place it in your 3D home under 🛋️ Home Decor. Size: ' + it.w + ' × ' + it.d + ' tiles.');
      if (it.cat === 't') return T('購買後可隨時在「🛋️ 室內佈置」更換。', 'Switch to it any time under 🛋️ Home Decor.');
      if (it.cat === 's') {
        if (it.give.crystals) return T('用來在野外收服戰收服新的星靈拍檔。', 'Use it to tame new companions in wild encounters.');
        return T('用來餵飼拍檔，提升飽食度及親密度。', 'Feed your partner to raise its food level and bond.');
      }
      return T('解鎖後可在「🧱 戶外建造」的 3D 浮島上放置，拍檔會走過去玩耍。', 'Unlock it for the 🧱 Outdoor Builder island — your partner will run over to play.');
    }
    function renderDetail() {
      var it = BY_ID[selId], p = data(), coins = p ? (p.coins || 0) : 0, o = owned(it);
      var single = it.cat === 't' || it.cat === 'x';
      var done = single && o;
      var price = it.price;
      var can = !done && coins >= price;
      body.querySelector('#bkhDetail').innerHTML =
        '<h3>' + it.e + ' ' + esc(nm(it)) + '</h3>' +
        '<div class="bkh-desc">' + esc(descOf(it)) + '</div>' +
        '<div class="bkh-desc" style="margin-top:6px">🪙 ' + esc(T('價錢：', 'Price: ')) + (price || T('免費', 'Free')) + ' · ' + esc(T('你有 ', 'You have ')) + coins + '</div>' +
        '<button type="button" class="bkh-buy" data-buy' + (can ? '' : ' disabled') + '>' +
        (done ? '✅ ' + esc(T('已擁有', 'Owned')) : (coins >= price ? '🛒 ' + esc(T('購買', 'Buy')) : '🔒 ' + esc(T('金幣不足（完成練習可賺取）', 'Not enough coins (earn more in exercises)')))) + '</button>';
      var bb = body.querySelector('[data-buy]');
      bb.onclick = function () {
        if (bb.disabled) return;
        var ok = commit(function (p2, hh) {
          if ((p2.coins || 0) < it.price) return false;
          p2.coins -= it.price;
          if (it.cat === 'f') hh.inv[it.id] = (hh.inv[it.id] || 0) + 1;
          else if (it.cat === 't') hh.themes[it.id] = 1;
          else if (it.cat === 's') {
            if (it.give.food) p2.food = (p2.food || 0) + it.give.food;
            if (it.give.crystals) p2.crystals = (p2.crystals || 0) + it.give.crystals;
          }
          return true;
        });
        if (!ok) return;
        if (it.cat === 'x' && window.BKWorld && window.BKWorld.state) {
          var ws = window.BKWorld.state;
          ws.unlocked = ws.unlocked || {};
          ws.unlocked[it.block] = 1;
          try { window.BKWorld.save(true); window.BKWorld.render(); } catch (e) {}
        }
        toast('🎉 ' + T('購買成功：', 'Purchased: ') + nm(it));
        hudChips(); renderItems(); renderDetail();
      };
    }

    renderCats(); renderItems(); renderDetail();

    var stage = body.querySelector('#bkhShop'), alive = true;
    loadThree().then(function (THREE) {
      if (!alive || !document.body.contains(stage)) return;
      TH = THREE;
      var w = stage.clientWidth || 640, h = stage.clientHeight || 460;
      var renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, h);
      renderer.shadowMap.enabled = true;
      if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
      stage.insertBefore(renderer.domElement, stage.firstChild);
      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0xfff4e0);
      var camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 60);
      camera.position.set(0, 3.4, 8.2);
      camera.lookAt(0, 1.3, 0);
      scene.add(new THREE.HemisphereLight(0xffffff, 0xfbcfe8, 1.1));
      var key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 8, 6); key.castShadow = true; scene.add(key);
      var spot = new THREE.PointLight(0xfff1c1, 3, 8, 1.5); spot.position.set(0, 3.6, 1.6); scene.add(spot);

      // shop interior: wooden floor, back shelves, striped awning, counter
      var fl = new THREE.Mesh(new THREE.BoxGeometry(14, 0.2, 9), new THREE.MeshStandardMaterial({ color: 0xd8a86a, roughness: 0.8 }));
      fl.position.set(0, -0.1, -1); fl.receiveShadow = true; scene.add(fl);
      var backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.2), new THREE.MeshStandardMaterial({ color: 0xfde68a }));
      backWall.position.set(0, 3, -4.6); scene.add(backWall);
      TH = THREE;
      var deco = new THREE.Group(); scene.add(deco);
      [-4.4, 4.4].forEach(function (sx) {
        var sh = buildItem('shelf', false); sh.scale.setScalar(1.25); sh.position.set(sx, 0, -4.1); deco.add(sh);
      });
      for (var i = 0; i < 9; i++) {
        var stripe = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 1.4), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xffffff : 0xef4444 }));
        stripe.position.set(-6.25 + i * 1.56, 4.6, -3.7); stripe.rotation.x = 0.45; scene.add(stripe);
      }
      var counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.0, 1.4), new THREE.MeshStandardMaterial({ color: 0xa16207 }));
      counter.position.set(0, 0.5, -1.4); counter.castShadow = true; scene.add(counter);
      var ctop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 1.6), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
      ctop.position.set(0, 1.06, -1.4); scene.add(ctop);
      // pedestal with rotating item
      var ped = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.36, 32), new THREE.MeshStandardMaterial({ color: 0xc4b5fd, roughness: 0.35 }));
      ped.position.set(0, 0.18, 1.3); ped.receiveShadow = true; scene.add(ped);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.05, 10, 40), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: 0.6 }));
      ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.38, 1.3); scene.add(ring);
      var holder = new THREE.Group(); holder.position.set(0, 0.36, 1.3); scene.add(holder);
      // Bit the shop robot (original mascot) behind the counter
      var bit = new THREE.Group(); bit.position.set(1.7, 1.1, -1.8); scene.add(bit);
      var botM = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.35 });
      var bBody = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.55), botM); bBody.position.y = 0.3; bit.add(bBody);
      var bHead = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.6), botM); bHead.position.y = 0.95; bit.add(bHead);
      var visor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.05), new THREE.MeshStandardMaterial({ color: 0x0f172a })); visor.position.set(0, 0.97, 0.31); bit.add(visor);
      [-0.15, 0.15].forEach(function (ex) { var eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.03), new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 0.9 })); eye.position.set(ex, 0.98, 0.34); bit.add(eye); });
      var ant = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.6 })); ant.position.y = 1.42; bit.add(ant);

      var swatch = null;
      setPreview = function (id) {
        while (holder.children.length) holder.remove(holder.children[0]);
        var it = BY_ID[id];
        var m;
        if (it.cat === 't') {
          m = new THREE.Group();
          var cube = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), new THREE.MeshStandardMaterial({ color: it.color || 0xffffff, map: it.kind === 'floor' ? floorTexture(it) : null, roughness: 0.6 }));
          cube.position.y = 0.75; m.add(cube);
        } else {
          m = buildItem(id, false);
        }
        var bb = new THREE.Box3().setFromObject(m), size = new THREE.Vector3();
        bb.getSize(size);
        var s = 1.7 / Math.max(size.x, size.y, size.z, 0.01);
        m.scale.setScalar(Math.min(1.6, s));
        holder.add(m);
        swatch = m;
      };
      setPreview(selId);

      function onResize() {
        if (!stage.clientWidth) return;
        camera.aspect = stage.clientWidth / stage.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(stage.clientWidth, stage.clientHeight);
      }
      window.addEventListener('resize', onResize);
      function tick(now) {
        if (!alive) return;
        requestAnimationFrame(tick);
        var t = now * 0.001;
        holder.rotation.y = t * 0.9;
        holder.position.y = 0.36 + Math.sin(t * 2) * 0.05;
        bit.position.y = 1.1 + Math.abs(Math.sin(t * 2.2)) * 0.06;
        bit.rotation.y = Math.sin(t * 0.8) * 0.25;
        renderer.render(scene, camera);
      }
      requestAnimationFrame(tick);
      cleanup = function () {
        alive = false;
        window.removeEventListener('resize', onResize);
        try { renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (e) {}
      };
    }).catch(function () {});
    cleanup = function () { alive = false; };
  }

  window.BKHome3D = { open: open, close: close, ITEMS: ITEMS };
})();
