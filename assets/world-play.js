/* ============================================================
   Single-player game world: natural dialogue + free building.
   Original design and original artwork. No third-party brand,
   logo, character or asset. No engine / obfuscated JS changes.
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
  var sc = document.currentScript;
  if (!sc) { var ss = document.getElementsByTagName('script'); sc = ss[ss.length - 1]; }
  var BASE = (sc && sc.src) ? sc.src.replace(/world-play\.js.*$/, '') : 'assets/';
  function u(n) { return BASE + n; }

  var COLS = 14, ROWS = 8, CELLS = COLS * ROWS;
  var LS = 'bkw_world_v1';

  var BLOCKS = [
    { k: 'wall',   e: '🧱', a: '#a78bfa', b: '#6d4ae2', zh: '磚牆', en: 'WALL' },
    { k: 'window', e: '🪟', a: '#8fd8f7', b: '#2b8fc7', zh: '窗',   en: 'WINDOW' },
    { k: 'door',   e: '🚪', a: '#ffb477', b: '#d06328', zh: '門',   en: 'DOOR' },
    { k: 'roof',   e: '🔺', a: '#ff8fa6', b: '#d63d5c', zh: '屋頂', en: 'ROOF' },
    { k: 'tree',   e: '🌳', a: '#5fdcb0', b: '#0f8f6c', zh: '樹',   en: 'TREE' },
    { k: 'flower', e: '🌸', a: '#ffb0cd', b: '#d7548b', zh: '花',   en: 'FLOWER' },
    { k: 'water',  e: '💧', a: '#75d3fa', b: '#2679c7', zh: '水',   en: 'WATER' },
    { k: 'lamp',   e: '⭐', a: '#ffe07a', b: '#d99a12', zh: '星燈', en: 'STAR LAMP' }
  ];
  var BM = {};
  BLOCKS.forEach(function (b) { BM[b.k] = b; });

  var QUESTS = [
    { k: 'house', zh: '起一間有門同窗嘅屋（6 牆＋1 門＋1 窗）', en: 'A house: 6 walls + 1 door + 1 window',
      need: 'wall>=6, door>=1, window>=1', coin: 20,
      ok: function (c) { return c.wall >= 6 && c.door >= 1 && c.window >= 1; } },
    { k: 'roof', zh: '鋪 4 格屋頂', en: 'Place 4 roof blocks', need: 'roof>=4', coin: 15,
      ok: function (c) { return c.roof >= 4; } },
    { k: 'trees', zh: '種 3 棵樹', en: 'Plant 3 trees', need: 'tree>=3', coin: 15,
      ok: function (c) { return c.tree >= 3; } },
    { k: 'water', zh: '掘 4 格水道', en: 'Dig 4 water blocks', need: 'water>=4', coin: 15,
      ok: function (c) { return c.water >= 4; } },
    { k: 'lamp', zh: '掛 2 盞星燈', en: 'Hang 2 star lamps', need: 'lamp>=2', coin: 10,
      ok: function (c) { return c.lamp >= 2; } }
  ];

  var S = {
    grid: (function () { var a = []; for (var i = 0; i < CELLS; i++) a.push(''); return a; })(),
    sel: 'wall', night: false, coins: 0, stars: 0,
    done: {}, history: [], log: [], places: 0, firstDoor: false, firstWindow: false
  };
  try {
    var raw = localStorage.getItem(LS);
    if (raw) {
      var o = JSON.parse(raw);
      if (o && o.grid && o.grid.length === CELLS) S.grid = o.grid;
      if (o && typeof o.night === 'boolean') S.night = o.night;
      if (o && typeof o.coins === 'number') S.coins = o.coins;
      if (o && typeof o.stars === 'number') S.stars = o.stars;
      if (o && o.done) S.done = o.done;
      if (o && o.log) S.log = o.log.slice(-40);
    }
  } catch (e) {}

  function save(silent) {
    try {
      localStorage.setItem(LS, JSON.stringify({
        grid: S.grid, night: S.night, coins: S.coins, stars: S.stars,
        done: S.done, log: S.log.slice(-40)
      }));
    } catch (e) {}
    if (!silent) say('sys', '💾 世界已儲存到呢部裝置。', '💾 World saved on this device.');
  }
  function counts() {
    var c = {};
    BLOCKS.forEach(function (b) { c[b.k] = 0; });
    S.grid.forEach(function (v) { if (v && c[v] !== undefined) c[v]++; });
    return c;
  }
  function rank() {
    if (S.stars >= 5) return T('建築大師', 'GRAND ARCHITECT');
    if (S.stars >= 4) return T('高級建築師', 'MASTER BUILDER');
    if (S.stars >= 2) return T('建築師', 'BUILDER');
    return T('見習建築師', 'APPRENTICE');
  }

  /* ---------------- DOM ---------------- */
  var ov = document.createElement('div');
  ov.className = 'bkw-ov hide';
  ov.innerHTML =
    '<div class="bkw-shell">' +
      '<div class="bkw-head">' +
        '<div><div class="bkw-kick">SINGLE-PLAYER WORLD</div>' +
        '<h2>🌍 ' + esc(T('英文冒險島 · 對話 × 建造', 'Adventure Isle · Talk & Build')) + '</h2></div>' +
        '<button type="button" class="bkw-close" aria-label="Close">×</button>' +
      '</div>' +
      '<div class="bkw-tabs">' +
        '<button type="button" class="on" data-tab="talk">💬 ' + esc(T('對話', 'TALK')) + '</button>' +
        '<button type="button" data-tab="build">🧱 ' + esc(T('建造', 'BUILD')) + '</button>' +
        '<button type="button" data-tab="guide">📖 ' + esc(T('玩法說明', 'HOW IT WORKS')) + '</button>' +
      '</div>' +
      '<div class="bkw-main">' +
        '<div class="bkw-left">' +
          '<div class="bkw-scene" style="background-image:url(\'' + u('world-village.jpg') + '\')">' +
            '<span class="bkw-npc n-mimi" data-npc="mimi">🐱 <b>Mimi</b></span>' +
            '<span class="bkw-npc n-bit" data-npc="bit">🤖 <b>Bit</b></span>' +
            '<span class="bkw-npc n-board" data-npc="board">📜 <b>' + esc(T('告示板', 'BOARD')) + '</b></span>' +
          '</div>' +
          '<div class="bkw-blueprint">' +
            '<div class="bkw-blue-photo" style="background-image:url(\'' + u('world-house.jpg') + '\')"></div>' +
            '<div><div class="bkw-kick">' + esc(T('今日藍圖', "TODAY'S BLUEPRINT")) + '</div>' +
            '<b>' + esc(T('一間有門、有窗、有屋頂嘅小屋', 'A cottage with a door, a window and a roof')) + '</b>' +
            '<div class="bkw-stats">🪙 <span data-s="coins">0</span> · ⭐ <span data-s="stars">0</span> · 🎖️ <span data-s="rank"></span></div></div>' +
          '</div>' +
        '</div>' +
        '<div class="bkw-right">' +
          '<section class="bkw-pane" data-pane="talk">' +
            '<div class="bkw-log"></div>' +
            '<div class="bkw-quick"></div>' +
            '<div class="bkw-input"><input type="text" maxlength="120" placeholder="' +
              esc(T('直接用自然語句同角色講嘢…', 'Just talk naturally to the characters…')) +
            '"><button type="button">➤</button></div>' +
          '</section>' +
          '<section class="bkw-pane hide" data-pane="build">' +
            '<div class="bkw-palette"></div>' +
            '<div class="bkw-tools"></div>' +
            '<div class="bkw-gridwrap"><div class="bkw-grid"></div></div>' +
            '<div class="bkw-quests"></div>' +
          '</section>' +
          '<section class="bkw-pane hide" data-pane="guide"><div class="bkw-guide"></div></section>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(ov);

  var $ = function (s) { return ov.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(ov.querySelectorAll(s)); };

  /* ---------------- dialogue ---------------- */
  var NAMES = {
    mimi: { zh: 'Mimi 喵老師', en: 'Mimi the Cat' },
    bit:  { zh: 'Bit 機械仔', en: 'Bit the Bot' },
    sys:  { zh: '系統', en: 'SYSTEM' },
    you:  { zh: '你', en: 'YOU' }
  };
  var AV = { mimi: '🐱', bit: '🤖', sys: '📣', you: '🧑' };

  function say(who, zh, en) {
    S.log.push({ w: who, z: zh, e: en });
    if (S.log.length > 60) S.log.shift();
    renderLog();
    save(true);
  }
  function renderLog() {
    var box = $('.bkw-log');
    box.innerHTML = S.log.map(function (m) {
      var n = NAMES[m.w] || NAMES.sys;
      return '<div class="bkw-msg ' + m.w + '">' +
        '<span class="bkw-mav">' + AV[m.w] + '</span>' +
        '<div><div class="bkw-mname">' + esc(EN ? n.en : n.zh) + '</div>' +
        '<div class="bkw-bubble">' + esc(EN ? m.e : m.z) + '</div></div></div>';
    }).join('');
    box.scrollTop = box.scrollHeight;
  }
  function quickHTML() {
    var qs = [
      ['你好 👋', 'Hi 👋'],
      ['幫我起屋 🏠', 'Build me a house 🏠'],
      ['有咩任務？', 'Any quests?'],
      ['點玩？', 'How to play?'],
      ['夜晚 🌙', 'Night 🌙'],
      ['隨機靈感 🎲', 'Inspire me 🎲']
    ];
    $('.bkw-quick').innerHTML = qs.map(function (q) {
      return '<button type="button" data-q="' + esc(EN ? q[1] : q[0]) + '">' + esc(EN ? q[1] : q[0]) + '</button>';
    }).join('');
  }

  function tab(name) {
    $$('.bkw-tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === name); });
    $$('.bkw-pane').forEach(function (p) { p.classList.toggle('hide', p.dataset.pane !== name); });
  }
  function open() {
    ov.classList.remove('hide');
    if (!S.log.length) welcome();
    renderAll();
    tab('talk');
    try { setTimeout(function () { $('.bkw-input input').focus(); }, 60); } catch (e) {}
  }
  function close() { ov.classList.add('hide'); }
  function welcome() {
    say('mimi', '歡迎嚟到英文冒險島！你可以直接打字同我傾偈，亦可以撳地圖上嘅角色。',
      'Welcome to Adventure Isle! Just type to chat with me, or tap a character on the map.');
    say('bit', '想起屋？同我講「幫我起屋」，我會幫你起個基本屋仔，之後你再慢慢改造！',
      'Want a house? Say "build me a house" and I will make a starter cottage for you to remodel!');
    say('sys', '提示：切去「🧱 建造」分頁就可以自由放方塊；「📖 玩法說明」有全部規則。',
      'Tip: switch to BUILD to place blocks freely; HOW IT WORKS lists every rule.');
  }

  function questText() {
    var c = counts(), lines = [];
    QUESTS.forEach(function (q) {
      var done = !!S.done[q.k];
      lines.push((done ? '✅ ' : '⬜ ') + (EN ? q.en : q.zh) + '  ·  🪙' + q.coin);
    });
    return lines.join('\n');
  }
  function checkQuests() {
    var c = counts(), changed = false;
    QUESTS.forEach(function (q) {
      if (!S.done[q.k] && q.ok(c)) {
        S.done[q.k] = true; S.coins += q.coin; S.stars += 1; changed = true;
        say('sys', '🎉 任務完成：' + q.zh + '　🪙 +' + q.coin + '　⭐ +1',
          '🎉 Quest complete: ' + q.en + '  🪙 +' + q.coin + '  ⭐ +1');
        say('mimi', '做得好！而家個世界靚咗，試吓加啲新嘢或者切去夜晚睇下～',
          'Well done! The world looks better now — try adding something new or switch to night.');
      }
    });
    if (changed) {
      if (S.stars >= QUESTS.length) {
        say('bit', '🏆 全部任務完成！你係「建築大師」，成個島任你改造！',
          '🏆 All quests done! You are the GRAND ARCHITECT — the whole island is yours to reshape!');
      }
      save(true);
      renderAll();
    }
  }

  function selectBlock(k) {
    S.sel = k;
    $$('.bkw-palette button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === k); });
  }
  function blueprint() {
    S.history.push({ type: 'all', prev: S.grid.slice() });
    S.grid = S.grid.map(function () { return ''; });
    function put(r, c, k) { if (r >= 0 && r < ROWS && c >= 0 && c < COLS) S.grid[r * COLS + c] = k; }
    for (var r = 4; r <= 6; r++) {
      for (var c = 4; c <= 9; c++) {
        if (r === 4 || r === 6 || c === 4 || c === 9) put(r, c, 'wall');
      }
    }
    put(6, 6, 'door'); put(5, 5, 'window');
    for (var c2 = 3; c2 <= 10; c2++) put(3, c2, 'roof');
    for (var c3 = 5; c3 <= 8; c3++) put(2, c3, 'roof');
    put(7, 2, 'flower'); put(7, 11, 'flower');
    S.places += 1;
    say('bit', '🔨 幫你起咗個基本屋仔（牆＋門＋窗＋屋頂）！而家輪到你改造、拆、加樹同水道。',
      '🔨 Starter cottage built (walls, door, window, roof)! Now it is your turn to remodel, remove and add more.');
    say('sys', '已切換到「🧱 建造」分頁，藍圖只係起手式，唔會鎖死任何一格。',
      'Switched to BUILD. The blueprint is only a starting point — no cell is locked.');
    tab('build');
    checkQuests(); save(true); renderAll();
  }
  function inspire() {
    var todo = QUESTS.filter(function (q) { return !S.done[q.k]; });
    if (!todo.length) {
      say('mimi', '所有任務都完成喇！試吓起第二間屋、整條小河，或者切夜晚睇星燈。',
        'All quests are done! Try a second house, a small river, or switch to night to see the lamps glow.');
      return;
    }
    var q = todo[Math.floor(Math.random() * todo.length)];
    var map = { house: 'wall', roof: 'roof', trees: 'tree', water: 'water', lamp: 'lamp' };
    selectBlock(map[q.k]);
    say('mimi', '💡 靈感：' + q.zh + '。我幫你揀咗合適嘅方塊，去「🧱 建造」試吓啦！',
      '💡 Idea: ' + q.en + '. I picked a matching block for you — try it in BUILD!');
    tab('build');
  }

  function loadWorld() {
    try {
      var o = JSON.parse(localStorage.getItem(LS) || '{}');
      if (o.grid && o.grid.length === CELLS) {
        S.grid = o.grid; S.coins = o.coins || 0; S.stars = o.stars || 0;
        S.done = o.done || {}; S.night = !!o.night;
        say('sys', '📂 已讀取上次儲存嘅世界。', '📂 Loaded your last saved world.');
        renderAll();
      } else say('sys', '📂 仲未有任何存檔。', '📂 No saved world yet.');
    } catch (e) { say('sys', '📂 讀取失敗，請先儲存一次。', '📂 Load failed — save once first.'); }
  }
  function clearWorld() {
    S.history.push({ type: 'all', prev: S.grid.slice() });
    S.grid = S.grid.map(function () { return ''; });
    say('sys', '🧹 已清空所有方塊（地基保留）。撳「↩︎ 復原」可以還原。',
      '🧹 All blocks cleared (ground kept). Tap UNDO to restore.');
    tab('build'); renderAll(); save(true);
  }

  var INTENTS = [
    { re: /幫我起|幫我建|幫我整|幫忙起|一鍵|藍圖|build me|make me|blueprint|starter/i,
      fn: function () { blueprint(); } },
    { re: /你好|哈囉|嗨|早晨|hi\b|hello|hey|yo\b/i,
      fn: function () {
        say('mimi', '你好呀！想傾偈、接任務，定係去起屋？', 'Hi there! Want to chat, take a quest, or go build?');
        say('bit', '我啱啱數過，你而家有 🪙' + S.coins + ' 同 ⭐' + S.stars + '，稱號係「' + rank() + '」。',
          'I just checked: you have 🪙' + S.coins + ' and ⭐' + S.stars + '. Your rank is ' + rank() + '.');
      } },
    { re: /任務|目標|quest|mission|goal|做啲咩|做甚麼/i,
      fn: function () {
        say('sys', '📋 建造任務：\n' + questText(), '📋 Building quests:\n' + questText());
        say('mimi', '完成一個任務就有金幣同星星，全部完成會拎到「建築大師」稱號。',
          'Each quest gives coins and a star; finish them all to earn the GRAND ARCHITECT title.');
      } },
    { re: /點玩|怎玩|玩法|規則|幫手|help|how to|how do|guide|rule/i,
      fn: function () {
        tab('guide');
        say('sys', '📖 已打開「玩法說明」：對話觸發方式、建造自由度與限制、單人趣味性都寫清楚咗。',
          '📖 Opened HOW IT WORKS: dialogue triggers, building freedom and limits, and solo-play fun.');
      } },
    { re: /提示|貼士|hint|tip/i,
      fn: function () { inspire(); } },
    { re: /靈感|悶|無聊|idea|inspire|bored/i,
      fn: function () { inspire(); } },
    { re: /儲存|存檔|save\b/i,
      fn: function () { save(); } },
    { re: /讀取|載入|load\b/i, fn: function () { loadWorld(); } },
    { re: /清空|清除|拆晒|重置|reset|clear all/i, fn: function () { clearWorld(); } },
    { re: /復原|返轉|undo/i,
      fn: function () { undo(true); } },
    { re: /夜晚|天黑|日頭|白天|切換|night|day\b/i,
      fn: function () { toggleNight(true); } },
    { re: /金幣|獎勵|星星|稱號|等級|coin|reward|star|rank|level/i,
      fn: function () {
        say('bit', '🪙 ' + S.coins + ' 金幣 · ⭐ ' + S.stars + ' 粒星 · 🎖️ ' + rank() + '。獎勵全部由建造任務拎返嚟。',
          '🪙 ' + S.coins + ' coins · ⭐ ' + S.stars + ' stars · 🎖️ ' + rank() + '. All rewards come from building quests.');
      } },
    { re: /多謝|唔該|thanks|thank|好靚|好正|漂亮|nice|cool|great/i,
      fn: function () {
        say('mimi', '唔客氣！你起嘅每一格我都睇住㗎～', 'You are welcome! I am watching every block you place.');
      } },
    { re: /樹|tree|種/i, fn: function () { pick('tree'); } },
    { re: /花|flower|裝飾/i, fn: function () { pick('flower'); } },
    { re: /水|河|池|water|river|pond/i, fn: function () { pick('water'); } },
    { re: /燈|lamp|light/i, fn: function () { pick('lamp'); } },
    { re: /窗|window/i, fn: function () { pick('window'); } },
    { re: /門|door/i, fn: function () { pick('door'); } },
    { re: /屋頂|roof/i, fn: function () { pick('roof'); } },
    { re: /牆|屋|房|起|建|build|house|home|wall|construct/i,
      fn: function () {
        selectBlock('wall');
        say('bit', '🧱 我幫你揀咗「磚牆」。喺「🧱 建造」分頁撳格仔就可以放；想我直接起個基本屋仔，就講「幫我起屋」。',
          '🧱 I selected WALL. Tap cells in BUILD to place it; say "build me a house" if you want a starter cottage.');
        tab('build');
      } }
  ];
  function pick(k) {
    selectBlock(k);
    var b = BM[k];
    say('bit', '已揀「' + (EN ? b.en : b.zh) + '」' + b.e + '，去「🧱 建造」分頁撳格仔放置啦。',
      'Selected ' + (EN ? b.en : b.zh) + ' ' + b.e + ' — tap cells in BUILD to place it.');
    tab('build');
  }
  function send(text) {
    text = String(text || '').trim();
    if (!text) return;
    say('you', text, text);
    var low = text.toLowerCase();
    for (var i = 0; i < INTENTS.length; i++) {
      if (INTENTS[i].re.test(text) || INTENTS[i].re.test(low)) { INTENTS[i].fn(); return; }
    }
    say('mimi', '我聽得明自然語句，但可以試吓呢啲：「幫我起屋」「有咩任務？」「種樹」「點玩？」。',
      'I understand natural language — try "build me a house", "any quests?", "plant trees" or "how to play?".');
  }

  /* ---------------- builder ---------------- */
  function undo(fromChat) {
    var h = S.history.pop();
    if (!h) { say('sys', '↩︎ 冇嘢可以復原。', '↩︎ Nothing to undo.'); return; }
    if (h.type === 'all') S.grid = h.prev;
    else S.grid[h.i] = h.prev;
    if (fromChat) say('sys', '↩︎ 已復原上一步。', '↩︎ Last step undone.');
    renderAll(); save(true);
  }
  function toggleNight(announce) {
    S.night = !S.night;
    ov.classList.toggle('night', S.night);
    if (announce) say('sys', S.night ? '🌙 夜晚mode：星燈會發光，慢慢改造你嘅屋。' : '☀️ 返到日頭，清楚睇到你起嘅每一格。',
      S.night ? '🌙 Night mode: star lamps glow. Keep remodeling!' : '☀️ Back to daytime — see every block clearly.');
    save(true);
  }
  function place(i) {
    if (i < 0 || i >= CELLS) return;
    var prev = S.grid[i], next = S.sel === 'erase' ? '' : S.sel;
    if (prev === next) return;
    S.history.push({ type: 'one', i: i, prev: prev });
    if (S.history.length > 200) S.history.shift();
    S.grid[i] = next;
    S.places++;
    if (next === 'door' && !S.firstDoor) {
      S.firstDoor = true;
      say('mimi', '🚪 嘩，有門喇！記得再整隻窗，間屋先算完成㗎～',
        '🚪 A door! Add a window too and the house will be complete.');
    }
    if (next === 'window' && !S.firstWindow) {
      S.firstWindow = true;
      say('bit', '🪟 隻窗好靚！光線入到屋，我想即刻入去睇書。', '🪟 Lovely window! Now light gets in — I want to read inside.');
    }
    if (next && S.places % 6 === 0) {
      say('bit', '🧱 已經放咗 ' + S.places + ' 次方塊，愈起愈似個真正嘅村莊喇！',
        '🧱 ' + S.places + ' placements so far — it is starting to look like a real village!');
    }
    if (!next && S.places % 8 === 0) {
      say('sys', '⛏️ 拆方塊都係建造嘅一部分，改到滿意為止。', '⛏️ Removing blocks is part of building — reshape until you are happy.');
    }
    checkQuests(); save(true); renderAll();
  }

  function renderAll() {
    renderGrid(); renderPalette(); renderTools(); renderQuests(); renderStats(); renderGuide();
    ov.classList.toggle('night', S.night);
  }
  function renderGrid() {
    var g = $('.bkw-grid');
    var h = '';
    for (var i = 0; i < CELLS; i++) {
      var k = S.grid[i], b = k ? BM[k] : null;
      h += '<button type="button" class="bkw-cell' + (b ? ' filled' : '') + '" data-i="' + i + '"' +
        (b ? ' style="background:linear-gradient(160deg,' + b.a + ',' + b.b + ')"' : '') +
        '>' + (b ? b.e : '') + '</button>';
    }
    for (var j = 0; j < COLS; j++) h += '<div class="bkw-cell ground">🌱</div>';
    g.innerHTML = h;
  }
  function renderPalette() {
    var h = BLOCKS.map(function (b) {
      return '<button type="button" data-k="' + b.k + '" class="' + (S.sel === b.k ? 'on' : '') +
        '" style="background:linear-gradient(160deg,' + b.a + ',' + b.b + ')">' +
        '<i>' + b.e + '</i><span>' + esc(EN ? b.en : b.zh) + '</span></button>';
    }).join('');
    h += '<button type="button" data-k="erase" class="erase ' + (S.sel === 'erase' ? 'on' : '') +
      '"><i>⛏️</i><span>' + esc(T('拆除', 'ERASE')) + '</span></button>';
    $('.bkw-palette').innerHTML = h;
  }
  function renderTools() {
    var t = [
      ['undo', '↩︎', T('復原', 'UNDO')],
      ['save', '💾', T('儲存', 'SAVE')],
      ['load', '📂', T('讀取', 'LOAD')],
      ['clear', '🧹', T('清空', 'CLEAR')],
      ['night', S.night ? '☀️' : '🌙', S.night ? T('日頭', 'DAY') : T('夜晚', 'NIGHT')],
      ['blueprint', '🔨', T('藍圖', 'BLUEPRINT')],
      ['inspire', '🎲', T('靈感', 'IDEA')]
    ];
    $('.bkw-tools').innerHTML = t.map(function (x) {
      return '<button type="button" data-t="' + x[0] + '">' + x[1] + ' ' + esc(x[2]) + '</button>';
    }).join('');
  }
  function renderQuests() {
    var c = counts();
    $('.bkw-quests').innerHTML = '<div class="bkw-qhead">📋 ' + esc(T('建造任務', 'BUILDING QUESTS')) +
      ' <span>' + esc(T('完成', 'DONE')) + ' ' + Object.keys(S.done).length + '/' + QUESTS.length + '</span></div>' +
      QUESTS.map(function (q) {
        var done = !!S.done[q.k];
        var label = EN ? q.en : q.zh;
        return '<div class="bkw-q' + (done ? ' done' : '') + '"><span>' + (done ? '✅' : '⬜') + '</span>' +
          '<b>' + esc(label) + '</b><em>🪙' + q.coin + ' · ⭐1</em></div>';
      }).join('');
  }
  function renderStats() {
    var a = $('[data-s="coins"]'), b = $('[data-s="stars"]'), c = $('[data-s="rank"]');
    if (a) a.textContent = S.coins;
    if (b) b.textContent = S.stars;
    if (c) c.textContent = rank();
    renderTools();
  }
  function renderGuide() {
    var cards = [
      { i: '💬', h: T('對話觸發方式', 'HOW DIALOGUE IS TRIGGERED'),
        z: '四種入口：① 任何頁面撳左下角「💬 角色對話」開啟世界，直接用自然語句打字（Enter 或 ➤ 傳送），中英文皆可，唔需要指令格式；② 撳世界地圖上嘅 🐱 Mimi／🤖 Bit／📜 告示板，各自開啟唔同話題；③ 事件觸發 —— 放置／拆方塊、完成任務、儲存、切日夜、一鍵藍圖，角色同系統會即時回應；④ 任務觸發 —— 對話接到建造目標，完成後自動公佈獎勵。',
        e: 'Four entry points: (1) Tap the CHAT button at the bottom-left of any page, then just type naturally in Chinese or English — no command syntax, press Enter or ➤. (2) Tap 🐱 Mimi, 🤖 Bit or 📜 the board on the world map for different topics. (3) Event triggers — placing/removing blocks, finishing quests, saving, day-night switching and the blueprint all make characters or the system reply. (4) Quest triggers — accept a building goal in chat and the reward is announced automatically.' },
      { i: '🧱', h: T('建造自由度與限制', 'BUILDING FREEDOM & LIMITS'),
        z: '自由：14 × 8 = 112 格任你放／拆 8 種方塊（牆、窗、門、屋頂、樹、花、水、星燈），可疊高、挖地、改屋、種樹、掘水道；冇次數限制、冇體力、可無限復原；自動＋手動儲存；日夜切換；一鍵藍圖起手；隨機靈感。限制：單人離線世界，進度只存喺本機瀏覽器、唔與其他玩家同步；網格固定 14 × 8 再加 1 行不可拆嘅地基；每格只可放 1 個方塊；方塊係裝飾性，冇物理、重力、電路或戰鬥；任務只計呢個世界入面嘅方塊；唔支援多人連線／PvP。',
        e: 'Freedom: 14 × 8 = 112 cells, 8 block types (wall, window, door, roof, tree, flower, water, star lamp). Stack high, dig, remodel, plant and channel water. No placement cap, no energy, unlimited undo, auto + manual save, day/night, a one-tap blueprint and random ideas. Limits: single-player offline world stored only in this browser (no cross-player sync); fixed 14 × 8 grid plus one non-removable ground row; one block per cell; blocks are cosmetic with no physics, gravity, circuits or combat; quests only count blocks in this world; no multiplayer or PvP.' },
      { i: '🎯', h: T('單人點樣保持好玩', 'HOW SOLO PLAY STAYS FUN'),
        z: '五個逐層解鎖嘅建造任務（屋仔 → 屋頂 → 樹 → 水道 → 星燈），每個送金幣、星星同稱號進度，全部完成拎「建築大師」；角色會按你放嘅方塊即時評論、畀提示同隨機靈感；「幫我起屋」由 Bit 代你起基本屋仔，之後再由你改造，唔會悶住由零開始；無限復原、存檔、夜晚氣氛同藍圖對照，令一個人都可以反覆設計、比較同打卡。',
        e: 'Five escalating quests (cottage → roof → trees → water → lamps) each grant coins, a star and rank progress, ending with the GRAND ARCHITECT title. Characters comment on what you place, give hints and random ideas. Say "build me a house" and Bit raises a starter cottage that you then remodel, so solo play never has to start from an empty grid. Unlimited undo, saving, night ambience and a blueprint reference keep one player designing, comparing and revisiting.' }
    ];
    $('.bkw-guide').innerHTML = cards.map(function (c) {
      return '<div class="bkw-gcard"><div class="bkw-gi">' + c.i + '</div><h3>' + esc(c.h) + '</h3>' +
        '<p>' + esc(EN ? c.e : c.z) + '</p></div>';
    }).join('') +
      '<div class="bkw-gnote">💡 ' + esc(T('試吓輸入：「幫我起屋」「有咩任務？」「種樹」「夜晚」「點玩？」',
        'Try typing: "build me a house", "any quests?", "plant trees", "night", "how to play?"')) + '</div>';
  }

  /* ---------------- events ---------------- */
  ov.addEventListener('click', function (e) {
    var t = e.target.closest('button, .bkw-npc, [data-q]');
    if (!t) return;
    if (t.classList.contains('bkw-close')) { close(); return; }
    if (t.dataset.tab) { tab(t.dataset.tab); return; }
    if (t.dataset.q) { send(t.dataset.q); return; }
    if (t.dataset.npc) {
      if (t.dataset.npc === 'mimi') {
        say('mimi', '想知點玩、想接任務，定係想我讚下你起嘅屋？直接打畀我聽就得～',
          'Want the rules, a quest, or a compliment on your house? Just tell me!');
      } else if (t.dataset.npc === 'bit') {
        say('bit', '我最鍾意砌嘢！講「幫我起屋」我即刻起個基本屋仔，或者自己揀方塊慢慢砌。',
          'I love building! Say "build me a house" for a starter cottage, or pick blocks yourself.');
        selectBlock('wall'); tab('build');
      } else {
        say('sys', '📋 告示板：\n' + questText(), '📋 Notice board:\n' + questText());
      }
      tab('talk');
      return;
    }
    if (t.classList.contains('bkw-send') || t.closest('.bkw-input')) {
      var inp = $('.bkw-input input');
      send(inp.value); inp.value = ''; return;
    }
    if (t.dataset.k) { selectBlock(t.dataset.k); return; }
    if (t.dataset.t) {
      var a = t.dataset.t;
      if (a === 'undo') undo(true);
      else if (a === 'save') save();
      else if (a === 'load') loadWorld();
      else if (a === 'clear') clearWorld();
      else if (a === 'night') toggleNight(true);
      else if (a === 'blueprint') blueprint();
      else if (a === 'inspire') inspire();
      return;
    }
    if (t.classList.contains('bkw-cell') && t.dataset.i !== undefined) {
      place(parseInt(t.dataset.i, 10)); return;
    }
  });
  $('.bkw-input input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { send(this.value); this.value = ''; }
  });
  ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !ov.classList.contains('hide')) close();
  });

  /* ---------------- home entry card ---------------- */
  function buildHomeCard() {
    if (!document.body.classList.contains('bk-home') || document.querySelector('.bkw-entry')) return;
    var s = document.createElement('div');
    s.className = 'bkw-entry';
    var cards = [
      ['💬', T('自然對話', 'NATURAL DIALOGUE'),
        T('直接打字同 Mimi、Bit 或系統傾偈；角色、事件、任務都會觸發回應。',
          'Type naturally to Mimi, Bit or the system; characters, events and quests all trigger replies.')],
      ['🧱', T('單人自由建造', 'SOLO FREE BUILDING'),
        T('112 格 × 8 種方塊，任意疊高、拆除、改造房屋與環境，無限復原。',
          '112 cells × 8 blocks — stack, remove and remodel freely with unlimited undo.')],
      ['🎯', T('任務與稱號', 'QUESTS & RANKS'),
        T('五個建造任務送金幣星星，角色即時評論，一個人都有目標同驚喜。',
          'Five quests grant coins and stars; characters react live so solo play always has a goal.')]
    ];
    s.innerHTML = '<div class="bkw-entry-head"><div class="bkw-kick">SINGLE-PLAYER WORLD</div>' +
      '<h2>🌍 ' + esc(T('喺遊戲世界入面，邊傾邊起屋', 'A game world where talking and building are the same thing')) + '</h2>' +
      '<p>' + esc(T('由對話觸發建造、由建造觸發對話。一個人都可以自由改造房屋、種樹、掘水道，慢慢砌出自己嘅島。',
        'Dialogue triggers building, building triggers dialogue. Even alone you can reshape the house, plant trees and dig a stream.')) + '</p></div>' +
      '<div class="bkw-entry-grid"><div class="bkw-entry-photo" style="background-image:url(\'' + u('world-village.jpg') + '\')"></div>' +
      '<div class="bkw-entry-cards">' + cards.map(function (c) {
        return '<div class="bkw-ecard"><i>' + c[0] + '</i><div><b>' + esc(c[1]) + '</b><span>' + esc(c[2]) + '</span></div></div>';
      }).join('') +
      '<button type="button" class="bkw-enter">▶ ' + esc(T('進入遊戲世界', 'ENTER THE WORLD')) + '</button>' +
      '</div></div>';
    document.body.appendChild(s);
    s.querySelector('.bkw-enter').addEventListener('click', open);
  }

  try { buildHomeCard(); renderAll(); renderLog(); quickHTML(); } catch (e) {}
  window.BKWorld = { open: open, close: close, state: S };
}());
