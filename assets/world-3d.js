/* world-3d.js — real 3D view + building physics for the 🧱 建造 grid (world-play.js).
 *
 * 1. PHYSICS (always on, 2D and 3D):
 *    - Placement rules: windows must sit in a wall, roofs need a house under them,
 *      doors stand on a floor, trees grow in soil, water needs something under it …
 *    - Gravity: anything left without support falls down (connected walls/roof fall
 *      together as one piece). Undo restores the whole step.
 * 2. 3D VIEW (Three.js, vendored in assets/vendor, no API keys, no network calls):
 *    textured blocks on a floating island, soft shadows, day/night lights,
 *    drag to orbit, wheel/pinch to zoom, tap a block's top/side to stack on it.
 *    If WebGL is unavailable the original 2D grid stays.
 * Game logic (quests, undo, save, NPC talk) stays in world-play.js; this file only
 * calls window.BKWorld.place()/render()/save()/say(). Original art only. */
(function () {
  'use strict';
  if (window.__bk3d) return;
  window.__bk3d = true;

  var SCRIPT = document.currentScript;
  var BASE = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^\/]*$/, '') : 'assets/';
  var COLS = 14, ROWS = 8, N = COLS * ROWS, D = 3;
  var EN = false;
  try { EN = localStorage.getItem('site_lang') === 'en'; } catch (e) {}
  function T(zh, en) { return EN ? en : zh; }
  function W() { return window.BKWorld; }
  function ST() { var w = W(); return w && w.state; }
  var reduceMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* =====================================================================
   * PHYSICS
   * ===================================================================== */
  var STRUCT = { wall: 1, window: 1, door: 1, roof: 1, bridge: 1 };          // bond sideways
  var LOAD = { wall: 1, window: 1, door: 1, roof: 1, bridge: 1, crystal: 1, pethouse: 1 }; // can carry weight
  var HOUSE = { wall: 1, window: 1, door: 1 };
  var NB4 = [[0, -1], [-1, 0], [1, 0], [0, 1]];
  var SOFT = { lamp: 1, flower: 1, petbowl: 1 }; // too soft to carry anything; falling blocks crush them
  var HEAVY = { wall: 1, window: 1, door: 1, roof: 1, bridge: 1, crystal: 1, portal: 1, water: 1 };
  function crushes(k, under) { return SOFT[under] || (under === 'tree' && HEAVY[k]); }

  function at(g, c, r) { return (c < 0 || c >= COLS || r < 0 || r >= ROWS) ? '' : (g[r * COLS + c] || ''); }

  // Horizontal support: walk along a run of structural blocks to a block that
  // stands on something. Walls/roofs may stick out 3 blocks, bridges 6.
  function reach(g, vs, c, r, dir) {
    var budget = 6, prev = g[r * COLS + c];
    for (var x = c + dir; x >= 0 && x < COLS; x += dir) {
      var k = g[r * COLS + x];
      if (!STRUCT[k]) return false;
      budget -= (k === 'bridge' && prev === 'bridge') ? 1 : 2;
      if (budget < 0) return false;
      if (vs[r * COLS + x]) return true;
      prev = k;
    }
    return false;
  }

  // strict = only "load-bearing" blocks may carry structural blocks (used for building rules)
  function supportMap(g, strict) {
    var sup = new Uint8Array(N), vs = new Uint8Array(N), r, c, i, k;
    for (r = ROWS - 1; r >= 0; r--) {
      for (c = 0; c < COLS; c++) {
        i = r * COLS + c; k = g[i];
        if (!k || k === 'lamp') continue;
        if (k === 'cloud' || r === ROWS - 1) { sup[i] = vs[i] = 1; continue; }
        var b = g[i + COLS];
        if (b && sup[i + COLS] && !crushes(k, b) && (!strict || LOAD[b])) sup[i] = vs[i] = 1;
      }
      for (c = 0; c < COLS; c++) {
        i = r * COLS + c; k = g[i];
        if (!STRUCT[k] || sup[i]) continue;
        if (reach(g, vs, c, r, -1) || reach(g, vs, c, r, 1)) sup[i] = 1;
      }
    }
    for (i = 0; i < N; i++) {
      if (g[i] !== 'lamp') continue;
      c = i % COLS; r = (i / COLS) | 0;
      if (r === ROWS - 1) { sup[i] = 1; continue; }
      for (var d = 0; d < 4; d++) {
        var nc = c + NB4[d][0], nr = r + NB4[d][1], n = at(g, nc, nr);
        if (n && !SOFT[n] && sup[nr * COLS + nc]) { sup[i] = 1; break; }
      }
    }
    return sup;
  }

  // Let unsupported blocks fall. Connected structural blocks fall as one piece.
  function settle(g) {
    var fall = new Int8Array(N), crushed = 0, changed = false;
    for (var guard = 0; guard < ROWS + 4; guard++) {
      var sup = supportMap(g, false), U = [], i;
      for (i = 0; i < N; i++) if (g[i] && !sup[i]) U.push(i);
      if (!U.length) break;
      var seen = {}, comps = [];
      U.forEach(function (s) {
        if (seen[s]) return;
        var comp = [s], q = [s]; seen[s] = 1;
        while (q.length) {
          var x = q.pop(), c = x % COLS, r = (x / COLS) | 0;
          if (!STRUCT[g[x]]) continue;
          NB4.forEach(function (dd) {
            var nc = c + dd[0], nr = r + dd[1];
            if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) return;
            var n = nr * COLS + nc;
            if (!seen[n] && g[n] && !sup[n] && STRUCT[g[n]]) { seen[n] = 1; comp.push(n); q.push(n); }
          });
        }
        comps.push(comp);
      });
      comps.sort(function (a, b) { return Math.max.apply(null, b) - Math.max.apply(null, a); });
      var moved = false;
      comps.forEach(function (comp) {
        var inC = {};
        comp.forEach(function (x) { inC[x] = 1; });
        var ok = comp.every(function (x) {
          var b = x + COLS;
          return b < N && (!g[b] || inC[b] || crushes(g[x], g[b]));
        });
        if (!ok) return;
        var vals = comp.map(function (x) { return [x, g[x], fall[x]]; });
        vals.forEach(function (v) { g[v[0]] = ''; fall[v[0]] = 0; });
        vals.forEach(function (v) {
          var b = v[0] + COLS;
          if (g[b]) crushed++;
          g[b] = v[1]; fall[b] = v[2] + 1;
        });
        moved = changed = true;
      });
      if (!moved) break;
    }
    return { changed: changed, fall: fall, crushed: crushed };
  }

  var REASON = {
    window: ['🪟 窗要裝在牆裡面！先在旁邊或者下面起好牆，再放窗（或者直接按一格牆，將他換成窗）。',
             '🪟 A window must sit in a wall! Build a wall beside or below it first — or tap a wall block to swap it for a window.',
             '窗戶需安裝在牆上', 'Windows go in walls'],
    roof:   ['🔺 屋頂要有屋撐住：放在牆、門、窗或者屋頂上面，屋簷最多伸出 2 格。',
             '🔺 A roof needs a house under it: put it on a wall, door, window or roof. Eaves can stick out 2 blocks.',
             '屋頂要有牆撐住', 'Roofs need a house below'],
    door:   ['🚪 門要站在地面，或者牆／橋上面，不可以吊在半空。',
             '🚪 A door must stand on the ground or on a wall/bridge — it cannot hang in the air.',
             '門要站在地上', 'Doors stand on a floor'],
    tree:   ['🌳 樹木需種在泥土上，只可以種在最底那行草地上。',
             '🌳 Trees need soil — plant them on the bottom row, right on the grass.',
             '樹要種在草地', 'Trees need soil'],
    flower: ['🌸 花要種在草地上，或者放在牆／屋頂／橋上面做花盆。',
             '🌸 Flowers grow on the grass, or in a pot on top of a wall, roof or bridge.',
             '花要種在草地或者花盆', 'Flowers need soil or a pot'],
    water:  ['💧 水會向下流！要放在地面、方塊或者水上面。',
             '💧 Water flows down! Put it on the ground, on a block or on more water.',
             '水要有東西承住', 'Water needs something under it'],
    lamp:   ['⭐ 星燈要掛在牆、屋頂、橋或者樹旁邊，或者放在地上。',
             '⭐ Hang a star lamp next to a wall, roof, bridge or tree — or stand it on the ground.',
             '星燈要掛在牆邊', 'Hang lamps beside a wall'],
    firm:   ['🧱 下面沒有東西撐住！要起在地面或者其他方塊上面。牆最多凸出 3 格，橋可以伸 6 格。',
             '🧱 Nothing is holding it up! Build on the ground or on another block. Walls can stick out 3 blocks, bridges 6.',
             '下面沒有東西撐住', 'Nothing holds it up'],
    soft:   ['🧱 花、樹、水和雲都撐不住重東西，要起在地面或者牆上面。',
             '🧱 Flowers, trees, water and clouds cannot hold heavy blocks — build on the ground or on a wall.',
             '下面太軟，撐不住', 'Too soft to hold this']
  };
  var OK = { ok: true };
  function bad(key) { var R = REASON[key]; return { ok: false, key: key, msg: T(R[0], R[1]), short: T(R[2], R[3]) }; }

  function windowInWall(g, i) {
    var seen = {}, q = [i]; seen[i] = 1;
    while (q.length) {
      var x = q.pop(), c = x % COLS, r = (x / COLS) | 0;
      for (var d = 0; d < 4; d++) {
        var nc = c + NB4[d][0], nr = r + NB4[d][1], k = at(g, nc, nr), n = nr * COLS + nc;
        if (k === 'wall' || k === 'door') return true;
        if (k === 'window' && !seen[n]) { seen[n] = 1; q.push(n); }
      }
    }
    return false;
  }
  function roofOK(g, strict, c, r) {
    if (!strict[r * COLS + c]) return false;
    var b = at(g, c, r + 1);
    if (r < ROWS - 1 && (HOUSE[b] || b === 'roof')) return true;
    for (var s = -1; s <= 1; s += 2) {
      for (var d = 1; d <= 2; d++) {
        if (at(g, c + s * d, r) !== 'roof') break;
        var bb = at(g, c + s * d, r + 1);
        if (r < ROWS - 1 && (HOUSE[bb] || bb === 'roof')) return true;
      }
    }
    return false;
  }

  function check(g0, i, kind) {
    if (!kind || kind === 'erase' || i < 0 || i >= N) return OK;
    var g = g0.slice(); g[i] = kind;
    var c = i % COLS, r = (i / COLS) | 0, bottom = r === ROWS - 1;
    var below = bottom ? 'GROUND' : (g[i + COLS] || '');
    var strict = supportMap(g, true), loose = supportMap(g, false);
    switch (kind) {
      case 'cloud': return OK;
      case 'tree': return bottom ? OK : bad('tree');
      case 'flower':
      case 'petbowl':
        return (bottom || ((below === 'wall' || below === 'roof' || below === 'bridge' || below === 'pethouse') && strict[i])) ? OK : bad('flower');
      case 'water':
        return ((bottom || LOAD[below] || below === 'water') && loose[i]) ? OK : bad('water');
      case 'door':
        return ((bottom || below === 'wall' || below === 'bridge' || below === 'roof') && strict[i]) ? OK : bad('door');
      case 'window':
        return (strict[i] && windowInWall(g, i)) ? OK : bad('window');
      case 'roof':
        return roofOK(g, strict, c, r) ? OK : bad('roof');
      case 'lamp':
        if (bottom) return OK;
        var hang = [at(g, c, r - 1), at(g, c - 1, r), at(g, c + 1, r), below].some(function (n) { return LOAD[n] || n === 'tree'; });
        return (hang && loose[i]) ? OK : bad('lamp');
      default: // wall, bridge, crystal, portal
        if (strict[i]) return OK;
        return bad(below && below !== 'GROUND' && !LOAD[below] ? 'soft' : 'firm');
    }
  }

  window.BKPhysics = { check: check, settle: settle, supportMap: supportMap, lastFall: null };

  /* ---------- hooking into the game ---------- */
  var pending = null, lastSay = {}, sayFall = false;
  function sayOnce(who, zh, en) {
    var now = Date.now();
    if (lastSay[zh] && now - lastSay[zh] < 4000) return;
    lastSay[zh] = now;
    try { W().say(who, zh, en); } catch (e) {}
  }
  function curSel() { var s = ST(); return s ? s.sel : null; }
  function markPending() {
    var s = ST();
    if (s && s.grid) { pending = { grid: s.grid.slice(), len: s.history ? s.history.length : 0 }; sayFall = true; }
  }

  // Validate a placement; returns the check result. Used by 2D clicks and the 3D view.
  function tryPlace(i) {
    var s = ST(); if (!s || !s.grid) return OK;
    var res = check(s.grid, i, curSel());
    if (!res.ok) { sayOnce('bit', '🤖 ' + REASON[res.key][0], '🤖 ' + REASON[res.key][1]); return res; }
    markPending();
    if (W() && typeof W().place === 'function') W().place(i);
    else {
      var cell = document.querySelector('.bkw-grid .bkw-cell[data-i="' + i + '"]');
      if (cell) cell.click();
    }
    return res;
  }

  // 2D grid clicks (capture phase, before world-play.js sees them)
  document.addEventListener('click', function (e) {
    var cell = e.target && e.target.closest && e.target.closest('.bkw-grid .bkw-cell[data-i]');
    if (!cell) return;
    var s = ST(); if (!s || !s.grid) return;
    var i = +cell.getAttribute('data-i');
    var res = check(s.grid, i, curSel());
    if (!res.ok) {
      e.preventDefault(); e.stopImmediatePropagation();
      cell.classList.remove('bkp-bad'); void cell.offsetWidth; cell.classList.add('bkp-bad');
      cell.title = res.short;
      sayOnce('bit', '🤖 ' + REASON[res.key][0], '🤖 ' + REASON[res.key][1]);
      return;
    }
    markPending();
  }, true);

  // After every grid render: let unsupported blocks fall.
  var physTimer = 0;
  function schedulePhysics() { if (!physTimer) physTimer = setTimeout(physicsPass, 0); }
  function physicsPass() {
    physTimer = 0;
    var s = ST();
    if (!s || !s.grid || s.grid.length !== N) { pending = null; return; }
    var g = s.grid.map(function (v) { return v || ''; });
    var res = settle(g);
    if (res.changed) {
      if (pending && s.history && s.history.length === pending.len + 1) {
        s.history[s.history.length - 1] = { type: 'all', prev: pending.grid };
      }
      for (var i = 0; i < N; i++) s.grid[i] = g[i];
      window.BKPhysics.lastFall = { fall: res.fall, t: performance.now() };
      if (sayFall) {
        sayOnce('bit', '💥 沒有東西撐住，上方的方塊掉下來了！這個就是重力～' + (res.crushed ? '（下方的花／樹／星燈被壓扁了）' : ''),
          '💥 Nothing was holding them, so those blocks fell down! That is gravity.' + (res.crushed ? ' (Flowers/trees/lamps underneath got squashed.)' : ''));
      }
      pending = null; sayFall = false;
      try { W().save(true); W().render(); } catch (e) {}
      return;
    }
    pending = null; sayFall = false;
  }

  // The guide used to say "no physics / gravity" — keep it truthful.
  function patchGuide(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (t.indexOf('沒有物理、重力') >= 0 || t.indexOf('no physics, gravity') >= 0) {
        n.nodeValue = t
          .replace('方塊是裝飾性，沒有物理、重力、電路或戰鬥', '方塊有重力和支撐規則（窗戶需安裝在牆上、屋頂要有屋撐、樹要種在草地，沒有東西撐住就會掉下來），沒有電路或戰鬥')
          .replace('blocks are cosmetic with no physics, gravity, circuits or combat', 'blocks follow gravity and support rules (windows go in walls, roofs need a house, trees need soil, unsupported blocks fall); no circuits or combat');
      }
    }
  }

  /* =====================================================================
   * CSS
   * ===================================================================== */
  var css = document.createElement('style');
  css.textContent =
    '.bkw-gridwrap.bk3d-on{transform:none!important;padding:6px}' +
    '.bkw-gridwrap.bk3d-on>.bkw-grid{display:none!important}' +
    '.bk3d-canvas{display:none;width:100%;border-radius:12px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;outline:none}' +
    '.bk3d-canvas:active{cursor:grabbing}' +
    '.bkw-gridwrap.bk3d-on>.bk3d-canvas{display:block}' +
    '.bk3d-bar{position:absolute;top:12px;right:12px;z-index:5;display:none;gap:5px}' +
    '.bk3d-ready .bk3d-bar{display:flex}' +
    '.bk3d-bar button{border:2px solid #fff;border-radius:10px;background:rgba(255,255,255,.9);color:#4b3aa8;font:800 12px/1 system-ui,sans-serif;padding:6px 8px;cursor:pointer;box-shadow:0 3px 0 rgba(60,50,120,.18)}' +
    '.bk3d-bar button:hover{background:#fff}' +
    '.bk3d-bar .bk3d-nav{display:none}' +
    '.bkw-gridwrap.bk3d-on .bk3d-bar .bk3d-nav{display:inline-block}' +
    '.bk3d-hint{position:absolute;left:12px;bottom:12px;z-index:5;font:700 11px/1.35 system-ui,sans-serif;color:#5b4bb0;background:rgba(255,255,255,.8);padding:4px 9px;border-radius:9px;pointer-events:none;display:none;max-width:calc(100% - 24px)}' +
    '.bkw-gridwrap.bk3d-on .bk3d-hint{display:block}' +
    '.bk3d-tip{position:absolute;z-index:6;pointer-events:none;font:800 12px/1.2 system-ui,sans-serif;color:#fff;background:#e2486b;padding:5px 9px;border-radius:9px;box-shadow:0 4px 10px rgba(120,20,50,.25);white-space:nowrap;transform:translate(-50%,-130%);display:none}' +
    '.bk3d-tip.ok{background:#3aa66e}' +
    '.bkw-ov.night .bk3d-hint{color:#fff;background:rgba(0,0,0,.35)}' +
    '@keyframes bkpShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}' +
    '.bkw-cell.bkp-bad{animation:bkpShake .35s;box-shadow:0 0 0 3px #e2486b!important}';
  document.head.appendChild(css);

  /* =====================================================================
   * 3D VIEW (Three.js)
   * ===================================================================== */
  var THREE = null, boards = [], M = null, GEO = {};

  function canvasTex(w, h, draw) {
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  function materials() {
    if (M) return M;
    var loader = new THREE.TextureLoader();
    function std(color, opt) {
      var o = { color: color, roughness: 0.85, metalness: 0 };
      for (var k in opt) o[k] = opt[k];
      return new THREE.MeshStandardMaterial(o);
    }
    function tex(name, color, opt, tint) {
      var m = std(color, opt);
      loader.load(BASE + 'world3d/' + name + '.jpg', function (t) {
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 4;
        m.map = t; m.color.set(tint || '#ffffff'); m.needsUpdate = true;
      }, undefined, function () { /* keep plain colour */ });
      return m;
    }
    M = {
      brick: tex('brick', '#a78bfa'),
      inner: tex('brick', '#8f78d8', {}, '#b9a8ec'),
      roof: tex('roof', '#ff8fa6'),
      window: tex('window', '#8fd8f7'),
      door: tex('door', '#ffb477'),
      leaves: tex('leaves', '#5fdcb0', { roughness: 0.95 }),
      grass: tex('grass', '#8fdf74', { roughness: 1 }),
      dirt: tex('dirt', '#b98a5e', { roughness: 1 }),
      rock1: tex('dirt', '#a77a52', { roughness: 1 }, '#d9c0a6'),
      rock2: tex('dirt', '#8f6a4c', { roughness: 1 }, '#b79a86'),
      bark: tex('bark', '#9a6a3c'),
      planks: tex('planks', '#ffd3e8'),
      water: tex('water', '#75d3fa', { transparent: true, opacity: 0.78, roughness: 0.12, depthWrite: false }),
      stem: std('#3fa66b'),
      petal: std('#ffb0cd'),
      petal2: std('#dac7ff'),
      center: std('#ffe07a'),
      sill: std('#f6f0ff'),
      rope: std('#c58b5b'),
      lampBody: std('#ffe07a', { emissive: '#ffc93d', emissiveIntensity: 0.45, roughness: 0.4 }),
      lampCap: std('#8d7bd8', { roughness: 0.5 }),
      star: std('#ffd23d', { emissive: '#ffb800', emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.2 }),
      cloud: std('#ffffff', { roughness: 1, flatShading: true }),
      crystal: std('#b9f1ff', { emissive: '#59c9f0', emissiveIntensity: 0.35, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.88, flatShading: true }),
      portalFrame: std('#8f6ff0', { roughness: 0.5 }),
      glow: new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
      dust: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false })
    };
    M.swirl = new THREE.MeshBasicMaterial({
      map: canvasTex(128, 128, function (x, w, h) {
        var gr = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
        gr.addColorStop(0, '#fff6ff'); gr.addColorStop(0.45, '#c69bff'); gr.addColorStop(1, '#6d4ae2');
        x.fillStyle = gr; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 5;
        for (var a = 0; a < 3; a++) {
          x.beginPath();
          for (var t = 0; t < 1; t += 0.02) {
            var ang = a * 2.094 + t * 6, rr = t * w * 0.48;
            var px = w / 2 + Math.cos(ang) * rr, py = h / 2 + Math.sin(ang) * rr;
            t ? x.lineTo(px, py) : x.moveTo(px, py);
          }
          x.stroke();
        }
      }), side: THREE.DoubleSide
    });
    M.swirl.map.center.set(0.5, 0.5);
    return M;
  }

  /* ---------- geometry ---------- */
  // Convex polygon (CCW, in the x/y plane) extruded along z. Group 0 = front/back, group 1 = sides.
  function prism(pts, depth) {
    var key = 'p' + pts.join('|') + '/' + depth;
    if (GEO[key]) return GEO[key];
    var P = [], U = [], h = depth / 2, n = pts.length, k;
    function v(x, y, z, u, w) { P.push(x, y, z); U.push(u, w); }
    for (k = 1; k < n - 1; k++) [pts[0], pts[k], pts[k + 1]].forEach(function (p) { v(p[0], p[1], h, p[0] + 0.5, p[1] + 0.5); });
    for (k = 1; k < n - 1; k++) [pts[0], pts[k + 1], pts[k]].forEach(function (p) { v(p[0], p[1], -h, 0.5 - p[0], p[1] + 0.5); });
    var caps = P.length / 3;
    for (k = 0; k < n; k++) {
      var a = pts[k], b = pts[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      v(a[0], a[1], h, depth, 0); v(a[0], a[1], -h, 0, 0); v(b[0], b[1], -h, 0, L);
      v(a[0], a[1], h, depth, 0); v(b[0], b[1], -h, 0, L); v(b[0], b[1], h, depth, L);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    geo.addGroup(0, caps, 0);
    geo.addGroup(caps, P.length / 3 - caps, 1);
    geo.computeVertexNormals();
    return (GEO[key] = geo);
  }
  function rect(w, h) { return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; }
  function box(w, h, d) { return prism(rect(w, h), d); }
  function cached(key, make) { return GEO[key] || (GEO[key] = make()); }

  function mesh(geo, mat, x, y, z, noShadow) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = !noShadow; m.receiveShadow = true;
    return m;
  }
  function starGeo() {
    return cached('star', function () {
      var s = new THREE.Shape();
      for (var k = 0; k < 10; k++) {
        var a = Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 0.05 : 0.12;
        k ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
    });
  }

  function cellX(c) { return c - COLS / 2 + 0.5; }
  function cellY(r) { return ROWS - 1 - r + 0.5; }
  function firstHit(g, c, r, dc, dr) {
    for (c += dc, r += dr; c >= 0 && c < COLS && r >= 0 && r < ROWS; c += dc, r += dr) { var k = g[r * COLS + c]; if (k) return k; }
    return '';
  }
  function isInterior(g, c, r) {
    return !!(HOUSE[firstHit(g, c, r, -1, 0)] && HOUSE[firstHit(g, c, r, 1, 0)] && STRUCT[firstHit(g, c, r, 0, -1)]);
  }

  // Build one block as a Group centred on its cell.
  function buildBlock(B, k, c, r, g) {
    var grp = new THREE.Group(), FZ = D / 2;
    var up = at(g, c, r - 1), dn = r === ROWS - 1 ? 'GROUND' : at(g, c, r + 1);
    var lf = at(g, c - 1, r), rt = at(g, c + 1, r);
    switch (k) {
      case 'wall':
        grp.add(mesh(box(1, 1, D), M.brick));
        break;
      case 'window':
        grp.add(mesh(box(1, 1, D), [M.window, M.brick]));
        grp.add(mesh(box(0.66, 0.07, 0.16), M.sill, 0, -0.3, FZ + 0.07));
        var gl = mesh(cached('glowPlane', function () { return new THREE.PlaneGeometry(0.5, 0.5); }), M.glow, 0, 0, FZ + 0.012, true);
        var gl2 = gl.clone(); gl2.position.z = -FZ - 0.012; gl2.rotation.y = Math.PI;
        grp.add(gl, gl2);
        break;
      case 'door':
        grp.add(mesh(box(1, 1, D), [M.door, M.brick]));
        if (dn === 'GROUND' || LOAD[dn]) grp.add(mesh(box(0.62, 0.07, 0.36), M.sill, 0, -0.465, FZ + 0.18));
        break;
      case 'roof':
        var pts;
        var openUp = !up || !(STRUCT[up]);
        var L = lf === 'roof', R = rt === 'roof';
        if (openUp && !L && R) pts = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5]];
        else if (openUp && L && !R) pts = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]];
        else if (openUp && !L && !R) pts = [[-0.5, -0.5], [0.5, -0.5], [0, 0.5]];
        else pts = rect(1, 1);
        grp.add(mesh(prism(pts, D + 0.5), M.roof));
        break;
      case 'tree':
        grp.add(mesh(box(0.24, 0.5, 0.24), M.bark, 0, -0.25, 0));
        grp.add(mesh(box(0.9, 0.62, 0.9), M.leaves, 0, 0.24, 0));
        if (!up) grp.add(mesh(box(0.56, 0.32, 0.56), M.leaves, 0, 0.7, 0));
        break;
      case 'flower':
        var fl = new THREE.Group(); fl.scale.setScalar(1.45); fl.position.y = 0.5 * 0.45; grp.add(fl);
        [[-0.55, 0, 1], [0, 0.07, 0], [0.55, -0.04, 1]].forEach(function (f, n) {
          var fz = f[0], hh = 0.34 + f[1], fx = n === 1 ? 0.05 : -0.08;
          fl.add(mesh(box(0.05, hh, 0.05), M.stem, fx, -0.5 + hh / 2, fz));
          fl.add(mesh(box(0.16, 0.04, 0.07), M.stem, fx + 0.07, -0.36, fz));
          var py = -0.5 + hh, pm = f[2] ? M.petal2 : M.petal;
          [[0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]].forEach(function (p) {
            fl.add(mesh(box(0.1, 0.1, 0.1), pm, fx + p[0], py, fz + p[1]));
          });
          fl.add(mesh(box(0.08, 0.12, 0.08), M.center, fx, py + 0.02, fz));
        });
        break;
      case 'lamp':
        var onWall = STRUCT[lf] || STRUCT[rt] || STRUCT[up];
        var z = onWall ? FZ + 0.24 : 0;
        grp.add(mesh(box(0.32, 0.38, 0.32), M.lampBody, 0, 0, z));
        grp.add(mesh(box(0.42, 0.07, 0.42), M.lampCap, 0, 0.22, z));
        grp.add(mesh(box(0.3, 0.05, 0.3), M.lampCap, 0, -0.215, z));
        var st = mesh(starGeo(), M.star, 0, -0.01, z + 0.16, true);
        grp.add(st);
        if (up && up !== 'lamp' && up !== 'GROUND') grp.add(mesh(box(0.035, 0.26, 0.035), M.lampCap, 0, 0.38, z));
        else if (LOAD[lf] || lf === 'tree') grp.add(mesh(box(0.32, 0.04, 0.04), M.lampCap, -0.33, 0.24, z));
        else if (LOAD[rt] || rt === 'tree') grp.add(mesh(box(0.32, 0.04, 0.04), M.lampCap, 0.33, 0.24, z));
        else grp.add(mesh(box(0.06, 0.28, 0.06), M.lampCap, 0, -0.36, z));
        if (B.lights < 6) {
          var pl = new THREE.PointLight('#ffcf6b', 0, 4.5, 1.6);
          pl.position.set(0, 0, z + 0.3);
          grp.add(pl); grp.userData.light = pl; B.lights++;
        }
        break;
      case 'cloud':
        var sg = cached('cloudBall', function () { return new THREE.IcosahedronGeometry(0.26, 1); });
        [[-0.22, -0.02, 0, 1], [0.14, 0.04, 0.05, 1.1], [0, 0.16, -0.05, 0.9], [0.32, -0.04, -0.08, 0.8], [-0.05, -0.03, 0.28, 0.85], [0.05, 0, -0.3, 0.9]].forEach(function (p) {
          var s = mesh(sg, M.cloud, p[0], p[1], p[2]); s.scale.setScalar(p[3]); grp.add(s);
        });
        grp.userData.bob = 1;
        break;
      case 'crystal':
        grp.add(mesh(box(0.5, 0.1, 0.5), M.rock1, 0, -0.45, 0));
        var cr = mesh(cached('oct', function () { return new THREE.OctahedronGeometry(0.3, 0); }), M.crystal, 0, 0.02, 0);
        cr.scale.set(1, 1.45, 1);
        grp.add(cr); grp.userData.spin = cr;
        break;
      case 'bridge':
        grp.add(mesh(box(1.0, 0.14, 1.8), M.planks, 0, -0.43, 0));
        [-0.85, 0.85].forEach(function (zz) {
          grp.add(mesh(box(1.0, 0.04, 0.04), M.rope, 0, -0.06, zz));
          grp.add(mesh(box(0.06, 0.36, 0.06), M.rope, -0.44, -0.2, zz));
        });
        break;
      case 'portal':
        grp.add(mesh(box(0.14, 1, 0.3), M.portalFrame, -0.37, 0, 0));
        grp.add(mesh(box(0.14, 1, 0.3), M.portalFrame, 0.37, 0, 0));
        grp.add(mesh(box(0.88, 0.14, 0.3), M.portalFrame, 0, 0.43, 0));
        grp.add(mesh(box(0.88, 0.1, 0.34), M.portalFrame, 0, -0.45, 0));
        grp.add(mesh(cached('portalPlane', function () { return new THREE.PlaneGeometry(0.6, 0.76); }), M.swirl, 0, 0, 0, true));
        break;
      case 'pethouse':
        // Sculpted 3D Cozy Pet Cottage with pitched roof, warm cushion & golden star crest
        var phWall = new THREE.MeshStandardMaterial({ color: '#fff1f2', roughness: 0.55 });
        var phRoof = new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.42 });
        var phDark = new THREE.MeshStandardMaterial({ color: '#3b1d5e', roughness: 0.8 });
        grp.add(mesh(box(0.86, 0.58, 0.92), phWall, 0, -0.21, 0));
        var prL = mesh(box(0.58, 0.1, 1.04), phRoof, -0.22, 0.19, 0); prL.rotation.z = 0.56; grp.add(prL);
        var prR = mesh(box(0.58, 0.1, 1.04), phRoof, 0.22, 0.19, 0); prR.rotation.z = -0.56; grp.add(prR);
        grp.add(mesh(box(0.36, 0.4, 0.12), phDark, 0, -0.28, 0.43));
        grp.add(mesh(box(0.32, 0.08, 0.36), M.star, 0, -0.45, 0.4));
        grp.add(mesh(starGeo(), M.star, 0, 0.38, 0.48, true));
        break;
      case 'petbowl':
        // Sculpted 3D Golden Pet Feeder Bowl + bobbing glossy red 3D Apple
        var bwGold = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.3, metalness: 0.3 });
        var bwRed = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.25 });
        grp.add(mesh(cached('bowlCyl', function () { return new THREE.CylinderGeometry(0.32, 0.24, 0.18, 16); }), bwGold, 0, -0.41, 0));
        var ap = mesh(cached('appleSph', function () { return new THREE.SphereGeometry(0.17, 14, 12); }), bwRed, 0, -0.24, 0);
        var lf2 = mesh(box(0.08, 0.1, 0.04), M.leaves, 0.04, -0.06, 0);
        var apGrp = new THREE.Group(); apGrp.add(ap, lf2);
        grp.add(apGrp); grp.userData.spin = apGrp;
        break;
      default:
        grp.add(mesh(box(1, 1, 1), M.brick));
    }
    grp.position.set(cellX(c), cellY(r), 0);
    grp.userData.cell = r * COLS + c;
    grp.userData.kind = k;
    grp.userData.baseY = grp.position.y;
    return grp;
  }

  /* ---------- scenery ---------- */
  function buildIsland(B) {
    var isle = new THREE.Group(), W2 = COLS + 2, DZ = 8;
    var top = mesh(box(W2, 0.36, DZ), [M.dirt, M.grass], 0, -0.18, 0);
    top.userData.ground = true;
    // grass top uses group 1 (sides incl. top). Front/back caps use dirt with a grass lip:
    isle.add(top);
    var lip = mesh(box(W2 + 0.04, 0.12, DZ + 0.04), M.grass, 0, -0.06, 0);
    lip.userData.ground = true;
    isle.add(lip);
    isle.add(mesh(box(W2, 1.1, DZ), M.dirt, 0, -0.91, 0));
    isle.add(mesh(box(W2 - 2.4, 0.8, DZ - 1.6), M.rock1, 0.2, -1.86, -0.1));
    isle.add(mesh(box(W2 - 6, 0.7, DZ - 3.2), M.rock2, -0.4, -2.6, 0.2));
    isle.add(mesh(box(W2 - 10, 0.6, DZ - 5), M.rock2, 0.6, -3.25, 0));
    isle.add(mesh(box(2.2, 0.5, 1.4), M.rock2, -0.2, -3.8, 0.1));
    // a few grass tufts around the build zone for depth
    var tuft = box(0.08, 0.16, 0.08);
    for (var t = 0; t < 46; t++) {
      var tx = ((t * 7.31) % W2) - W2 / 2 + 0.2, tz = ((t * 3.77) % DZ) - DZ / 2 + 0.2;
      if (Math.abs(tz) < D / 2 + 0.3) continue;
      isle.add(mesh(tuft, M.stem, tx, 0.08, tz, true));
    }
    return isle;
  }
  function miniIsland(scale) {
    var gI = new THREE.Group();
    gI.add(mesh(box(3, 0.3, 2.4), [M.dirt, M.grass], 0, -0.15, 0, true));
    gI.add(mesh(box(3, 0.7, 2.4), M.dirt, 0, -0.65, 0, true));
    gI.add(mesh(box(1.8, 0.6, 1.4), M.rock2, 0, -1.25, 0, true));
    gI.add(mesh(box(0.2, 0.5, 0.2), M.bark, 0.4, 0.25, 0, true));
    gI.add(mesh(box(0.8, 0.7, 0.8), M.leaves, 0.4, 0.8, 0, true));
    gI.scale.setScalar(scale);
    return gI;
  }
  function bgCloud() {
    var c = new THREE.Group(), sg = new THREE.IcosahedronGeometry(1, 1);
    [[0, 0, 0, 1.2], [1.3, 0.2, 0, 1], [-1.2, -0.1, 0.2, 0.9], [0.4, 0.7, -0.2, 0.9], [2.3, -0.2, 0, 0.7]].forEach(function (p) {
      var s = new THREE.Mesh(sg, M.cloud); s.position.set(p[0], p[1], p[2]); s.scale.setScalar(p[3]); c.add(s);
    });
    return c;
  }
  function skyTex(night) {
    return canvasTex(4, 256, function (x, w, h) {
      var gr = x.createLinearGradient(0, 0, 0, h);
      if (night) { gr.addColorStop(0, '#15123d'); gr.addColorStop(0.6, '#3a2a72'); gr.addColorStop(1, '#6a4597'); }
      else { gr.addColorStop(0, '#9fd8ff'); gr.addColorStop(0.55, '#d4ecff'); gr.addColorStop(1, '#f2e2ff'); }
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
    });
  }

  /* ---------- board ---------- */
  function makeBoard(wrap) {
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (e) { console.warn('[world-3d] WebGL unavailable', e); return null; }
    materials();
    var mobile = Math.min(screen.width, screen.height) < 700;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    var canvas = renderer.domElement;
    canvas.className = 'bk3d-canvas';
    canvas.style.display = ''; // Three.js sets display:block inline; let CSS decide
    canvas.setAttribute('aria-label', T('3D 建造視圖：拖動旋轉，按方塊放置', '3D build view: drag to rotate, tap to build'));

    var bar = document.createElement('div');
    bar.className = 'bk3d-bar';
    bar.innerHTML =
      '<button type="button" class="bk3d-nav" data-a="l" title="Rotate left">◀</button>' +
      '<button type="button" class="bk3d-nav" data-a="reset" title="Reset view">⟲</button>' +
      '<button type="button" class="bk3d-nav" data-a="r" title="Rotate right">▶</button>';
    var hint = document.createElement('div');
    hint.className = 'bk3d-hint';
    hint.textContent = T('🖐️ 按格子放方塊 · 拖動轉少少鏡頭 · 有重力！',
      '🖐️ Tap to build · drag to tilt the view · gravity is on!');
    var tip = document.createElement('div');
    tip.className = 'bk3d-tip';
    wrap.insertBefore(canvas, wrap.firstChild);
    wrap.appendChild(bar); wrap.appendChild(hint); wrap.appendChild(tip);
    wrap.classList.add('bk3d-ready');

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1.4, 0.5, 200);
    var hemi = new THREE.HemisphereLight('#eef4ff', '#a58bd8', 1.3);
    var sun = new THREE.DirectionalLight('#fff4e0', 2.4);
    sun.position.set(-9, 16, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
    var sc = sun.shadow.camera;
    sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -8; sc.near = 1; sc.far = 60;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
    sun.target.position.set(0, 2, 0);
    scene.add(hemi, sun, sun.target);
    var island = buildIsland();
    scene.add(island);

    // pick plane on the facade (z = front of walls)
    var plane = new THREE.Mesh(new THREE.PlaneGeometry(COLS, ROWS), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    plane.position.set(0, ROWS / 2, D / 2);
    plane.userData.plane = true;
    scene.add(plane);

    // faint build-zone grid
    var gp = [];
    for (var gc = 0; gc <= COLS; gc++) gp.push(gc - COLS / 2, 0, 0, gc - COLS / 2, ROWS, 0);
    for (var gr = 0; gr <= ROWS; gr++) gp.push(-COLS / 2, gr, 0, COLS / 2, gr, 0);
    var gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
    var gridMat = new THREE.LineBasicMaterial({ color: '#7d6ad8', transparent: true, opacity: 0.18, depthWrite: false });
    var gridLines = new THREE.LineSegments(gridGeo, gridMat);
    gridLines.position.z = D / 2 + 0.01;
    scene.add(gridLines);

    // background: clouds, mini islands, stars
    var deco = [];
    for (var cI = 0; cI < 7; cI++) {
      var cl = bgCloud();
      cl.position.set(-34 + cI * 11 + (cI % 2) * 3, 5 + (cI * 3.7) % 7, -22 - (cI % 3) * 6);
      cl.scale.setScalar(1.1 + (cI % 3) * 0.35);
      cl.userData.drift = 0.25 + (cI % 3) * 0.12;
      scene.add(cl); deco.push(cl);
    }
    var mi1 = miniIsland(0.9); mi1.position.set(-17, 3.5, -12); scene.add(mi1);
    var mi2 = miniIsland(0.7); mi2.position.set(18, 6.5, -16); scene.add(mi2);
    var starPos = [];
    for (var sI = 0; sI < 260; sI++) {
      var th = sI * 2.399, ph = 0.15 + ((sI * 0.618) % 1) * 1.2;
      starPos.push(Math.cos(th) * Math.cos(ph) * 90, Math.sin(ph) * 70 - 5, Math.sin(th) * Math.cos(ph) * 90 - 20);
    }
    var starGeo2 = new THREE.BufferGeometry();
    starGeo2.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    var stars = new THREE.Points(starGeo2, new THREE.PointsMaterial({ color: '#ffffff', size: 1.3, fog: false, sizeAttenuation: true, transparent: true, opacity: 0.9 }));
    stars.visible = false;
    scene.add(stars);
    var skyDay = skyTex(false), skyNight = skyTex(true);
    scene.background = skyDay;
    scene.fog = new THREE.Fog('#e6eeff', 45, 110);

    // ghost / hover preview
    var ghostMat = new THREE.MeshBasicMaterial({ color: '#4bd18a', transparent: true, opacity: 0.28, depthWrite: false });
    var ghostLine = new THREE.LineBasicMaterial({ color: '#2fa86a', transparent: true, opacity: 0.95 });
    var ghost = new THREE.Group();
    var ghostBox = new THREE.Mesh(box(1.02, 1.02, 1.02), ghostMat);
    var ghostEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), ghostLine);
    ghost.add(ghostBox, ghostEdge);
    ghost.visible = false;
    scene.add(ghost);

    var blocks = new THREE.Group();
    scene.add(blocks);

    // Live 3D RPG Hero + 3D Pet Companions living on the grassy front lawn of your 3D Island!
    var companions = new THREE.Group();
    scene.add(companions);
    var heroActor = null, petActor = null, actorSig = '', petX = 1.6, petDir = 1, petJumpUntil = 0;

    function ensureQuest3dForIsland(cb) {
      if (window.BKQuest3D && window.BKQuest3D.createPet) {
        window.BKQuest3D.loadThree().then(function () { cb(window.BKQuest3D); }).catch(function () {});
        return;
      }
      var scId = 'bk-quest-3d-sc';
      var s3 = document.getElementById(scId);
      if (!s3) {
        s3 = document.createElement('script');
        s3.id = scId;
        s3.src = BASE + 'quest-3d.js';
        s3.async = true;
        (document.head || document.body).appendChild(s3);
      }
      s3.addEventListener('load', function () {
        if (window.BKQuest3D) window.BKQuest3D.loadThree().then(function () { cb(window.BKQuest3D); }).catch(function () {});
      }, { once: true });
    }

    function syncIslandCompanions() {
      var info = (window.BKQuest && window.BKQuest.avatarInfo) ? window.BKQuest.avatarInfo() : null;
      var cls = info ? info.cls : 'apprentice';
      var leg = info ? !!info.legend : false;
      var sp = info ? info.petSp : 'dragon';
      var stg = info ? Math.max(1, info.petStage || 1) : 1;
      var sig = cls + ':' + leg + ':' + sp + ':' + stg;
      if (sig === actorSig && petActor) return;
      actorSig = sig;
      ensureQuest3dForIsland(function (Q3D) {
        while (companions.children.length) companions.remove(companions.children[0]);
        try {
          heroActor = Q3D.createHero(cls, leg);
          heroActor.scale.setScalar(0.85);
          heroActor.position.set(-3.4, 0.02, 2.55);
          heroActor.rotation.y = 0.35;
          heroActor.userData.isIslandHero = true;
          companions.add(heroActor);

          petActor = Q3D.createPet(sp, stg);
          petActor.scale.setScalar(0.92);
          petActor.position.set(petX, 0.02, 2.75);
          petActor.userData.isIslandPet = true;
          companions.add(petActor);
        } catch (err) { console.warn('[world-3d] companion spawn skipped', err); }
      });
    }
    syncIslandCompanions();
    window.addEventListener('bkq-updated', syncIslandCompanions);

    var B = {
      wrap: wrap, renderer: renderer, scene: scene, camera: camera, canvas: canvas,
      blocks: blocks, lights: 0, sig: '', prevGrid: null, night: null, anims: [], fx: [],
      w: 0, h: 0, hover: null,
      cam: { yaw: -0.3, pitch: 0.26, dist: 24, tYaw: -0.3, tPitch: 0.26, tDist: 24 }
    };
    var DEF = { yaw: -0.3, pitch: 0.26 };
    var YAW_MAX = 0.9;
    function clampYaw(v) { return Math.max(-YAW_MAX, Math.min(YAW_MAX, v)); }

    // One mode only: the 3D board replaces the flat grid (no 2D/3D switch).
    wrap.classList.add('bk3d-on');

    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'l') B.cam.tYaw = clampYaw(B.cam.tYaw - 0.3);
      else if (a === 'r') B.cam.tYaw = clampYaw(B.cam.tYaw + 0.3);
      else if (a === 'reset') { B.cam.tYaw = DEF.yaw; B.cam.tPitch = DEF.pitch; B.cam.tDist = B.fitDist || 24; }
    });

    /* ----- picking ----- */
    var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function cellFromPoint(p) {
      var c = Math.floor(p.x + COLS / 2), r = ROWS - 1 - Math.floor(p.y);
      return (c < 0 || c >= COLS || r < 0 || r >= ROWS) ? -1 : r * COLS + c;
    }
    function pick(ev) {
      var rc = canvas.getBoundingClientRect();
      ndc.set(((ev.clientX - rc.left) / rc.width) * 2 - 1, -((ev.clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      var hits = ray.intersectObjects([blocks, plane, island], true);
      var sel = curSel(), erase = sel === 'erase';
      for (var h = 0; h < hits.length; h++) {
        var hit = hits[h], o = hit.object;
        if (o.isLineSegments || o.isPoints || o === ghostBox) continue;
        var grp = o; while (grp && grp.userData.cell == null && grp.userData.waterRow == null && !grp.userData.ground && !grp.userData.plane && grp.parent) grp = grp.parent;
        if (!grp) continue;
        if (grp.userData.plane) { var pc = cellFromPoint(hit.point); if (pc >= 0) return { i: pc, filled: false }; continue; }
        if (grp.userData.ground) {
          if (erase) continue;
          var cc = Math.floor(hit.point.x + COLS / 2);
          if (cc < 0 || cc >= COLS) continue;
          return { i: (ROWS - 1) * COLS + cc };
        }
        if (grp.userData.cell == null && grp.userData.waterRow == null) continue;
        var cell = grp.userData.cell;
        if (grp.userData.waterRow != null) cell = grp.userData.waterRow * COLS + Math.max(0, Math.min(COLS - 1, Math.floor(hit.point.x + COLS / 2)));
        if (erase || !hit.face) return { i: cell };
        var n = hit.face.normal.clone().transformDirection(o.matrixWorld);
        var c0 = cell % COLS, r0 = (cell / COLS) | 0, c1 = c0, r1 = r0;
        if (n.y > 0.6) r1 = r0 - 1;
        else if (n.y < -0.6) r1 = r0 + 1;
        else if (n.x > 0.6) c1 = c0 + 1;
        else if (n.x < -0.6) c1 = c0 - 1;
        if (c1 < 0 || c1 >= COLS || r1 < 0 || r1 >= ROWS) return { i: cell };
        return { i: r1 * COLS + c1 };
      }
      return null;
    }

    function showGhost(ev, p) {
      var s = ST();
      if (!p || !s || !s.grid) { ghost.visible = false; tip.style.display = 'none'; return; }
      var sel = curSel(), k = s.grid[p.i];
      var c = p.i % COLS, r = (p.i / COLS) | 0;
      var res = sel === 'erase' ? (k ? OK : null) : check(s.grid, p.i, sel);
      if (!res) { ghost.visible = false; tip.style.display = 'none'; return; }
      var deep = STRUCT[sel === 'erase' ? k : sel];
      var red = !res.ok || sel === 'erase';
      ghostMat.color.set(red ? '#ff5c7d' : '#4bd18a');
      ghostLine.color.set(red ? '#e2486b' : '#2fa86a');
      ghostMat.opacity = sel === 'erase' ? 0.22 : 0.3;
      ghost.scale.set(1, 1, deep ? D : 1);
      ghost.position.set(cellX(c), cellY(r), 0);
      ghost.visible = true;
      B.hover = p;
      if (!res.ok && ev) {
        var rc = canvas.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
        tip.textContent = '✋ ' + res.short;
        tip.className = 'bk3d-tip';
        tip.style.left = (ev.clientX - wr.left) + 'px';
        tip.style.top = (ev.clientY - wr.top) + 'px';
        tip.style.display = 'block';
        void rc;
      } else tip.style.display = 'none';
    }

    /* ----- pointer: drag = orbit, tap = build, pinch/wheel = zoom ----- */
    var pts = {}, down = null, pinch = null;
    canvas.addEventListener('pointerdown', function (e) {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (ids.length === 2) {
        var a = pts[ids[0]], b = pts[ids[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: B.cam.tDist };
        down = null;
      } else {
        down = { x: e.clientX, y: e.clientY, yaw: B.cam.tYaw, pitch: B.cam.tPitch, moved: false };
      }
      try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
    });
    canvas.addEventListener('pointermove', function (e) {
      if (pts[e.pointerId]) pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (pinch) {
        var ids = Object.keys(pts);
        if (ids.length === 2) {
          var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
          B.cam.tDist = Math.max(12, Math.min(42, pinch.dist * pinch.d / Math.max(20, d)));
        }
        return;
      }
      if (down) {
        var dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (Math.abs(dx) + Math.abs(dy) > 8) down.moved = true;
        if (down.moved) {
          B.cam.tYaw = clampYaw(down.yaw - dx * 0.006);
          B.cam.tPitch = Math.max(0.1, Math.min(0.75, down.pitch + dy * 0.005));
          ghost.visible = false; tip.style.display = 'none';
        }
        return;
      }
      if (e.pointerType === 'mouse') showGhost(e, pick(e));
    });
    function endPointer(e) {
      delete pts[e.pointerId];
      if (pinch) { if (Object.keys(pts).length < 2) pinch = null; down = null; return; }
      if (down && !down.moved && e.type === 'pointerup') {
        // Check if student tapped their 3D Pet or 3D Hero on the island lawn!
        if (companions.children.length) {
          var rcC = canvas.getBoundingClientRect();
          ndc.set(((e.clientX - rcC.left) / rcC.width) * 2 - 1, -((e.clientY - rcC.top) / rcC.height) * 2 + 1);
          ray.setFromCamera(ndc, camera);
          var cHits = ray.intersectObjects(companions.children, true);
          if (cHits.length) {
            var hitObj = cHits[0].object, isHeroTap = false;
            while (hitObj && hitObj !== companions) {
              if (hitObj.userData && hitObj.userData.isIslandHero) isHeroTap = true;
              hitObj = hitObj.parent;
            }
            petJumpUntil = performance.now() + 950;
            var px0 = petActor ? petActor.position.x : 0, pz0 = petActor ? petActor.position.z : 2.7;
            var heartMat = new THREE.MeshBasicMaterial({ color: '#fb7185', transparent: true, opacity: 0.95 });
            for (var hi = 0; hi < 10; hi++) {
              var hm = new THREE.Mesh(box(0.14, 0.14, 0.14), heartMat.clone());
              var ha = (hi / 10) * Math.PI * 2;
              hm.position.set(px0 + Math.cos(ha) * 0.25, 0.85, pz0 + Math.sin(ha) * 0.25);
              scene.add(hm);
              B.fx.push({ m: hm, t0: performance.now(), vx: Math.cos(ha) * 1.3, vy: 2.1, vz: Math.sin(ha) * 1.3 });
            }
            try {
              if (window.BKQuest && window.BKQuest.grantSilent) window.BKQuest.grantSilent({ xp: 2, coins: 2, petXp: 4 });
              if (isHeroTap && window.BKQuest && window.BKQuest.open) {
                window.BKQuest.open('pet');
              } else if (W() && W().say) {
                W().say('mimi', '🐾 你在 3D 浮島摸了寵物一下！（寵物 XP+4 · 🪙+2）再按英雄或者上方「🐾 3D 寵物」可以打開育成屋餵食及洗澡！',
                  '🐾 You patted your 3D pet on the island! (Pet XP+4 · 🪙+2) Tap your Hero or the 🐾 3D PET tab to open Pet Care!');
              }
            } catch (e3) {}
            down = null;
            return;
          }
        }
        var p = pick(e);
        if (p) {
          var res = tryPlace(p.i);
          if (!res.ok) {
            showGhost(e, p);
            B.anims.push({ obj: ghost, type: 'shake', t0: performance.now(), x: ghost.position.x });
            clearTimeout(B.tipTimer);
            B.tipTimer = setTimeout(function () { tip.style.display = 'none'; }, 1800);
          } else if (e.pointerType !== 'mouse') { ghost.visible = false; tip.style.display = 'none'; }
        }
      }
      down = null;
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('pointerleave', function () { if (!down) { ghost.visible = false; tip.style.display = 'none'; } });
    canvas.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) return; // normal scrolling scrolls the page; trackpad pinch zooms
      e.preventDefault();
      B.cam.tDist = Math.max(12, Math.min(42, B.cam.tDist * (1 + Math.sign(e.deltaY) * 0.08)));
    }, { passive: false });

    /* ----- rebuild blocks from the grid ----- */
    B.rebuild = function (g) {
      var now = performance.now();
      var lf = window.BKPhysics.lastFall;
      var fall = lf && now - lf.t < 1500 ? lf.fall : null;
      if (fall) window.BKPhysics.lastFall = null;
      var prev = B.prevGrid;
      while (blocks.children.length) blocks.remove(blocks.children[0]);
      B.lights = 0;
      B.anims = B.anims.filter(function (a) { return a.obj === ghost; });
      for (var r = 0; r < ROWS; r++) {
        var c = 0;
        while (c < COLS) {
          var i = r * COLS + c, k = g[i];
          if (k === 'water') { // merge horizontal water runs into one translucent box
            var c2 = c; while (c2 + 1 < COLS && g[r * COLS + c2 + 1] === 'water') c2++;
            var len = c2 - c + 1;
            var wm = mesh(box(len, 0.82, D), M.water, (cellX(c) + cellX(c2)) / 2, cellY(r) - 0.09, 0, true);
            wm.userData.waterRow = r; wm.userData.baseY = wm.position.y; wm.userData.wave = 1;
            blocks.add(wm);
            for (var cw = c; cw <= c2; cw++) addAnim(wm, r * COLS + cw, true);
            c = c2 + 1; continue;
          }
          if (k) {
            var grp = buildBlock(B, k, c, r, g);
            blocks.add(grp);
            addAnim(grp, i, false);
          } else if (isInterior(g, c, r)) {
            // empty cell inside a house: show the back wall so it reads as a room
            var room = mesh(box(1, 1, 0.2), M.inner, cellX(c), cellY(r), -D / 2 + 0.1);
            room.userData.cell = i; room.userData.baseY = room.position.y;
            blocks.add(room);
          }
          c++;
        }
      }
      function addAnim(obj, idx, shared) {
        if (reduceMotion) return;
        if (fall && fall[idx] > 0) {
          if (!shared || !obj.userData.falling) {
            obj.userData.falling = 1;
            B.anims.push({ obj: obj, type: 'fall', t0: now, dy: fall[idx], base: obj.userData.baseY });
            obj.position.y = obj.userData.baseY + fall[idx];
          }
        } else if (prev && prev[idx] !== g[idx] && !shared) {
          B.anims.push({ obj: obj, type: 'pop', t0: now });
          obj.scale.setScalar(0.35);
        }
      }
      B.prevGrid = g.slice();
      B.applyNight(B.night);
    };

    B.applyNight = function (night) {
      B.night = night;
      scene.background = night ? skyNight : skyDay;
      scene.fog.color.set(night ? '#2b2160' : '#e6eeff');
      hemi.intensity = night ? 0.75 : 1.3;
      hemi.color.set(night ? '#8fa0ff' : '#eef4ff');
      sun.intensity = night ? 0.8 : 2.4;
      M.inner.emissive.set(night ? '#ffb85c' : '#000000'); M.inner.emissiveIntensity = night ? 0.35 : 0;
      sun.color.set(night ? '#9fb4ff' : '#fff4e0');
      stars.visible = night;
      M.glow.opacity = night ? 0.85 : 0;
      M.lampBody.emissiveIntensity = night ? 2.6 : 0.45;
      M.star.emissiveIntensity = night ? 1.8 : 0.6;
      M.crystal.emissiveIntensity = night ? 1.1 : 0.35;
      gridMat.color.set(night ? '#ffffff' : '#7d6ad8');
      blocks.traverse(function (o) { if (o.isPointLight) o.intensity = night ? 5 : 0; });
    };

    B.frame = function (now) {
      var w = Math.max(220, wrap.clientWidth - 12), h = Math.round(Math.min(640, w * 0.72));
      if (w !== B.w || h !== B.h) {
        B.w = w; B.h = h;
        renderer.setSize(w, h, true);
        camera.aspect = w / h; camera.updateProjectionMatrix();
        var hf = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
        B.fitDist = Math.max(14, Math.min(34, 7.6 / Math.tan(hf / 2)));
        if (!B.sized) { B.cam.dist = B.cam.tDist = B.fitDist; B.sized = true; }
      }
      // grid / night sync
      var s = ST();
      var g = s && s.grid && s.grid.length === N ? s.grid.map(function (v) { return v || ''; }) : null;
      if (!g) {
        var gridEl = wrap.querySelector('.bkw-grid');
        g = new Array(N).fill('');
        if (gridEl) gridEl.querySelectorAll('.bkw-cell.filled[data-i]').forEach(function (b) { g[+b.getAttribute('data-i')] = 'wall'; });
      }
      var sig = g.join(',');
      if (sig !== B.sig) { B.sig = sig; B.rebuild(g); }
      var night = !!wrap.closest('.bkw-ov.night');
      if (night !== B.night) B.applyNight(night);

      // camera
      var cm = B.cam, k2 = 0.16;
      cm.yaw += (cm.tYaw - cm.yaw) * k2; cm.pitch += (cm.tPitch - cm.pitch) * k2; cm.dist += (cm.tDist - cm.dist) * k2;
      var tgt = new THREE.Vector3(0, 2.5, 0);
      camera.position.set(
        tgt.x + Math.sin(cm.yaw) * Math.cos(cm.pitch) * cm.dist,
        tgt.y + Math.sin(cm.pitch) * cm.dist,
        tgt.z + Math.cos(cm.yaw) * Math.cos(cm.pitch) * cm.dist);
      camera.lookAt(tgt);

      // animations
      var t = now / 1000;
      B.anims = B.anims.filter(function (a) {
        var e = (now - a.t0) / 1000;
        if (a.type === 'pop') {
          var p = Math.min(1, e / 0.24), s1 = 1.70158;
          var v = 1 + (s1 + 1) * Math.pow(p - 1, 3) + s1 * Math.pow(p - 1, 2);
          a.obj.scale.setScalar(0.35 + 0.65 * v);
          if (p >= 1) { a.obj.scale.setScalar(1); return false; }
          return true;
        }
        if (a.type === 'fall') {
          var dur = 0.16 + 0.075 * a.dy, q = Math.min(1, e / dur);
          a.obj.position.y = a.base + a.dy * (1 - q * q);
          if (q >= 1) {
            a.obj.position.y = a.base; a.obj.userData.falling = 0;
            B.anims.push({ obj: a.obj, type: 'squash', t0: now });
            dust(a.obj.position.x, a.base - 0.5);
            return false;
          }
          return true;
        }
        if (a.type === 'squash') {
          var sq = Math.min(1, e / 0.16), amt = Math.sin(sq * Math.PI) * 0.12;
          a.obj.scale.set(1 + amt * 0.5, 1 - amt, 1 + amt * 0.5);
          if (sq >= 1) { a.obj.scale.set(1, 1, 1); return false; }
          return true;
        }
        if (a.type === 'shake') {
          var sh = Math.min(1, e / 0.35);
          a.obj.position.x = a.x + Math.sin(sh * Math.PI * 6) * 0.08 * (1 - sh);
          if (sh >= 1) { a.obj.position.x = a.x; return false; }
          return true;
        }
        return false;
      });
      B.fx = B.fx.filter(function (f) {
        var e = (now - f.t0) / 1000;
        f.m.position.x += f.vx * 0.016; f.m.position.y += f.vy * 0.016; f.m.position.z += f.vz * 0.016; f.vy -= 0.08;
        f.m.material.opacity = Math.max(0, 0.9 - e * 1.6);
        if (e > 0.6) { scene.remove(f.m); f.m.material.dispose(); return false; }
        return true;
      });
      if (!reduceMotion) {
        if (M.water.map) { M.water.map.offset.x = t * 0.03; M.water.map.offset.y = t * 0.05; }
        M.swirl.map.rotation = -t * 1.6;
        blocks.children.forEach(function (o, n) {
          if (o.userData.wave && !o.userData.falling) o.position.y = o.userData.baseY + Math.sin(t * 2 + n) * 0.02;
          if (o.userData.spin) { o.userData.spin.rotation.y = t * 0.9; o.userData.spin.position.y = 0.02 + Math.sin(t * 2 + n) * 0.04; }
          if (o.userData.bob && !o.userData.falling && !B.anims.some(function (a) { return a.obj === o; })) o.position.y = o.userData.baseY + Math.sin(t * 1.4 + n) * 0.05;
          if (o.userData.light && B.night) o.userData.light.intensity = 5 + Math.sin(t * 7 + n * 1.7) * 0.5;
        });
        deco.forEach(function (d) { d.position.x += d.userData.drift * 0.016; if (d.position.x > 42) d.position.x = -42; });
        mi1.position.y = 3.5 + Math.sin(t * 0.6) * 0.25;
        mi2.position.y = 6.5 + Math.sin(t * 0.5 + 1) * 0.2;
        if (heroActor) {
          heroActor.position.y = 0.02 + Math.abs(Math.sin(t * 2.4)) * 0.05;
          heroActor.rotation.y = 0.32 + Math.sin(t * 0.8) * 0.18;
        }
        if (petActor) {
          // Walk happily along the grassy lawn — gravitating toward any pethouse / petbowl built!
          var targetMin = -2.2, targetMax = 4.6;
          if (s && s.grid) {
            for (var gi = 0; gi < N; gi++) {
              if (s.grid[gi] === 'pethouse' || s.grid[gi] === 'petbowl') {
                var gx = cellX(gi % COLS);
                targetMin = gx - 1.4; targetMax = gx + 1.4;
                break;
              }
            }
          }
          petX += petDir * 0.018;
          if (petX > targetMax) { petX = targetMax; petDir = -1; }
          if (petX < targetMin) { petX = targetMin; petDir = 1; }
          petActor.position.x = petX;
          var isJumping = now < petJumpUntil;
          petActor.position.y = 0.02 + (isJumping ? Math.abs(Math.sin(t * 13)) * 0.55 : Math.abs(Math.sin(t * 5.2)) * 0.11);
          petActor.rotation.y = isJumping ? (petActor.rotation.y + 0.18) : (petDir > 0 ? Math.PI * 0.42 : -Math.PI * 0.42);
        }
      }
      renderer.render(scene, camera);
    };

    function dust(x, y) {
      for (var d = 0; d < 8; d++) {
        var m = new THREE.Mesh(box(0.1, 0.1, 0.1), M.dust.clone());
        var a = d / 8 * Math.PI * 2;
        m.position.set(x + Math.cos(a) * 0.3, y + 0.05, D / 2 * Math.sin(a));
        scene.add(m);
        B.fx.push({ m: m, t0: performance.now(), vx: Math.cos(a) * 1.4, vy: 1.2, vz: Math.sin(a) * 1.4 });
      }
    }
    return B;
  }

  /* ---------- loop & mount ---------- */
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    for (var i = 0; i < boards.length; i++) {
      var B = boards[i];
      if (!B.wrap.classList.contains('bk3d-on') || !B.wrap.offsetParent) continue;
      try { B.frame(now); } catch (e) { console.error('[world-3d]', e); B.wrap.classList.remove('bk3d-on'); }
    }
  }

  var mounted = false, loading = null;
  function load3D() {
    if (THREE) return Promise.resolve();
    if (window.THREE && window.THREE.WebGLRenderer) {
      THREE = window.THREE;
      requestAnimationFrame(loop);
      return Promise.resolve();
    }
    if (!loading) {
      var p = (window.BKQuest3D && window.BKQuest3D.loadThree)
        ? window.BKQuest3D.loadThree()
        : import(BASE + 'vendor/three.module.min.js');
      loading = p.catch(function () {
        return new Promise(function (resolve, reject) {
          var sc3 = document.createElement('script');
          sc3.src = BASE + 'vendor/three.global.min.js';
          sc3.onload = function () { window.THREE ? resolve(window.THREE) : reject(new Error('no THREE')); };
          sc3.onerror = reject;
          (document.head || document.body).appendChild(sc3);
        });
      }).then(function (mod) {
        THREE = mod;
        requestAnimationFrame(loop);
      });
    }
    return loading;
  }
  function scan() {
    if (!THREE && !loading && document.querySelector('.bkw-gridwrap')) {
      load3D().then(scan).catch(function (e) {
        console.warn('[world-3d] Three.js failed to load — keeping the flat grid.', e);
      });
    }
    if (THREE) {
      document.querySelectorAll('.bkw-gridwrap').forEach(function (wrap) {
        if (wrap.querySelector('.bk3d-canvas') || wrap.__bk3dFailed) return;
        var B = makeBoard(wrap);
        if (B) boards.push(B); else wrap.__bk3dFailed = true;
      });
      boards = boards.filter(function (B) { return document.contains(B.wrap); });
    }
    document.querySelectorAll('.bkw-guide').forEach(patchGuide);
    if (!mounted && ST() && ST().grid) { mounted = true; schedulePhysics(); }
  }

  var scanQueued = false;
  new MutationObserver(function (muts) {
    var gridChanged = false, other = false;
    for (var i = 0; i < muts.length; i++) {
      var tg = muts[i].target;
      if (!tg.closest) continue;
      if (tg.classList && tg.classList.contains('bkw-grid')) gridChanged = true;
      else if (!tg.closest('.bk3d-bar, .bk3d-hint, .bk3d-tip, .bkw-log')) other = true;
    }
    if (gridChanged) schedulePhysics();
    if ((other || gridChanged) && !scanQueued) { scanQueued = true; setTimeout(function () { scanQueued = false; scan(); }, 0); }
  }).observe(document.documentElement, { childList: true, subtree: true });

  scan();
})();
