/*!
 * Original block-arcade gameplay layer — additions for the game pages.
 * Loaded AFTER the game engine. The engine itself is not modified: its global
 * functions (openLevel / startLevel / renderStep / markCorrect / finishLesson ...)
 * are wrapped, the same way the engine's own bonus mini-game hooks work.
 *
 * Adds: player HUD (LV + XP), stage mission list, in-lesson coach strip with a
 * free hint, how-to-play guide, achievements, level-complete results.
 */
(function () {
  'use strict';

  var EN = false;
  try { EN = localStorage.getItem('site_lang') === 'en'; } catch (e) {}
  function T(zh, en) { return EN ? en : zh; }

  /* ---------- repair incomplete level data ----------
   * Some Exercise 2 builds ship LEVELS entries without emoji / sub / color.
   * The engine prints those values verbatim in the map, the level intro and
   * the reading list, so a missing field shows up as the word "undefined".
   * Fill them in here, without touching the engine itself.
   */
  var LEVEL_META = {
    animals:   ['🐒', 'Animals'],
    senses:    ['👂', 'Five Senses'],
    colours:   ['🎨', 'Colours'],
    jobs:      ['👷', 'Jobs'],
    andor:     ['🔗', 'and / or'],
    transport: ['🚌', 'Transport'],
    shop:      ['🍜', 'At the Restaurant'],
    prep:      ['📍', 'Prepositions of Place'],
    verbs:     ['✍️', 'Using Verbs'],
    rules:     ['📏', 'Rules: should'],
    future:    ['🔮', 'Future: will'],
    hobbies:   ['🎨', 'Hobbies'],
    perfect:   ['⏳', 'Present Perfect'],
    past:      ['🔙', 'The Past: ago / in'],
    prep2:     ['📍', 'Prepositions'],
    phrasal:   ['🧩', 'Phrasal Verbs'],
    adj:       ['😃', '-ed / -ing Adjectives'],
    space:     ['🚀', 'The Space Museum'],
    read1:     ['📖', 'Reading'],
    match1:    ['🔗', 'Matching'],
    review:    ['🎯', 'Mixed Revision']
  };
  var MATCH_SUB = {
    '動物叫聲': 'Animal Sounds',
    '職業配對': 'Job Matching',
    '反義配對': 'Opposites Matching',
    '電視節目': 'TV Programmes',
    '連詞配對': 'Connectives Matching',
    '片語配對': 'Phrasal Verb Matching'
  };
  function fixLevelMeta() {
    try {
      if (typeof LEVELS === 'undefined' || !LEVELS || !LEVELS.length) return;
      var colors = ['col-green', 'col-amber', 'col-blue', 'col-purple'];
      LEVELS.forEach(function (lv, i) {
        if (!lv) return;
        var m = LEVEL_META[lv.id] || ['🧩', lv.title || 'English'];
        if (lv.emoji == null) lv.emoji = m[0];
        if (lv.sub == null) lv.sub = MATCH_SUB[lv.title] || m[1];
        if (lv.color == null) lv.color = colors[i % colors.length];
      });
    } catch (e) {}
  }
  fixLevelMeta();

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function byId(id) { return document.getElementById(id); }

  /* ---------- guarded access to the engine ---------- */
  function student() {
    try {
      if (typeof currentName === 'undefined' || !currentName) return null;
      if (typeof role === 'undefined' || role !== 'student') return null;
      return getMe();
    } catch (e) { return null; }
  }
  function playerName() {
    try { return (typeof currentName !== 'undefined' && currentName) ? String(currentName) : ''; }
    catch (e) { return ''; }
  }
  function levelCount() {
    try { return (typeof LEVELS !== 'undefined' && LEVELS) ? LEVELS.length : 8; } catch (e) { return 8; }
  }

  var st = { pending: false, res: null };

  /* ---------- level (LV) + XP, derived from the engine's own xp total ---------- */
  var STEP = 40;
  function rankOf(xp) { return 1 + Math.floor((xp || 0) / STEP); }
  var TITLES = [[1, '新手', 'Rookie'], [3, '冒險者', 'Adventurer'], [5, '探索者', 'Explorer'], [7, '高手', 'Pro'], [9, '大師', 'Master'], [11, '英雄', 'Hero']];
  function titleOf(r) {
    var t = TITLES[0];
    for (var i = 0; i < TITLES.length; i++) if (r >= TITLES[i][0]) t = TITLES[i];
    return EN ? t[2] : t[1];
  }

  /* ---------- step types: icon + how-to text ---------- */
  var HOW = {
    learn:    { i: '👂', z: '聽讀音學生字',             e: 'Listen & learn new words' },
    info:     { i: '📖', z: '讀文法規則',               e: 'Read the grammar rule' },
    mcq:      { i: '👆', z: '選擇題：撳正確答案',       e: 'Multiple choice: tap the answer' },
    fill:     { i: '⌨️', z: '填充：打字填答案',         e: 'Fill in: type the answer' },
    spell:    { i: '🧩', z: '串字：砌返個字',           e: 'Spelling: build the word' },
    typeword: { i: '⌨️', z: '聽寫：打出個字',           e: 'Dictation: type the word' },
    sort:     { i: '🗂️', z: '分類：將字詞分類',         e: 'Sorting: put words into groups' },
    match:    { i: '🔗', z: '配對：連住相關字詞',       e: 'Matching: pair them up' },
    order:    { i: '🔢', z: '排序：按次序排列',         e: 'Ordering: put in order' },
    read:     { i: '📖', z: '閱讀理解',                 e: 'Reading comprehension' },
    writing:  { i: '✍️', z: '寫作',                     e: 'Writing' }
  };
  var HOWTO = {
    learn:    ['👂 聽讀音，記住個字，撳「下一步」', 'Listen and remember the word, then tap Next'],
    info:     ['📖 先讀規則，再撳「下一步」', 'Read the rule first, then tap Next'],
    mcq:      ['👆 撳一個正確答案', 'Tap the correct answer'],
    fill:     ['⌨️ 打字填答案，再撳「檢查」', 'Type the answer, then tap Check'],
    spell:    ['🧩 撳字母砌返個字，再撳「檢查」', 'Tap the letters to build the word, then tap Check'],
    typeword: ['⌨️ 聽音打字，再撳「檢查」', 'Listen, type the word, then tap Check'],
    sort:     ['👆 先撳字詞，再撳佢屬於嘅格', 'Tap a word, then tap the box it belongs to'],
    match:    ['👆 左邊撳一個，右邊撳一個', 'Tap one on the left, then its pair on the right'],
    order:    ['👆 按正確次序逐句撳', 'Tap the sentences in the correct order'],
    read:     ['📖 睇文章，答晒所有問題', 'Read the passage and answer every question'],
    writing:  ['✍️ 作答之後撳「檢查」', 'Write your answer, then tap Check']
  };
  var HINTABLE = { mcq: 1, fill: 1, spell: 1, typeword: 1, sort: 1, match: 1, order: 1 };
  var ORDER = ['learn', 'info', 'mcq', 'fill', 'spell', 'typeword', 'sort', 'match', 'order', 'read', 'writing'];

  /* ---------- shared character cast (optional enhancement layer) ---------- */
  function castEvent(name, info) {
    try {
      if (window.BKCast && typeof window.BKCast.event === 'function') window.BKCast.event(name, info);
    } catch (e) {}
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function say(msg) {
    var t = byId('bkToast');
    if (!t) { t = el('div', 'bk-toast'); t.id = 'bkToast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }

  /* ---------- achievements ---------- */
  var combo10 = false;
  function any3Star(m) {
    if (!m || !m.L) return false;
    for (var k in m.L) if (k !== 'final' && m.L[k].s === 3) return true;
    return false;
  }
  var ACHIEVEMENTS = [
    { id: 'first',  i: '🌟', z: '第一粒星',   e: 'First Star',      dz: '完成第一個關卡',                 de: 'Finish your first stage',                 t: function (m) { return (m.stars || 0) >= 1; } },
    { id: 'three',  i: '⭐', z: '三星關卡',   e: '3-Star Stage',    dz: '任何一關攞齊 3 粒星',            de: 'Get 3 stars on any stage',                t: any3Star },
    { id: 'half',   i: '🧭', z: '冒險中途',   e: 'Half-way Hero',   dz: '完成一半關卡',                   de: 'Finish half of the stages',               t: function (m) { return (m.done || 0) >= Math.ceil(levelCount() / 2); } },
    { id: 'all',    i: '🗺️', z: '全關卡完成', e: 'World Complete',  dz: '完成晒所有關卡',                 de: 'Finish every stage',                      t: function (m) { return (m.done || 0) >= levelCount(); } },
    { id: 'boss',   i: '👑', z: '打敗大魔王', e: 'Boss Slayer',     dz: '贏咗大魔王',                     de: 'Beat the final boss',                     t: function (m) { return !!(m.L && m.L.final && m.L.final.s > 0); } },
    { id: 'perfect', i: '💯', z: '完美過關',  e: 'Perfect Run',     dz: '一關之內全對',                   de: 'Answer everything right in one stage',    t: function (m, r) { return !!(r && !r.redo && r.total > 0 && r.correct >= r.total); } },
    { id: 'combo',  i: '⚡', z: '10 連擊',    e: 'Combo x10',       dz: '連續答啱 10 題',                 de: 'Answer 10 in a row',                      t: function () { return combo10; } },
    { id: 'clean',  i: '💎', z: '零錯題',     e: 'Flawless',        dz: '完成 3 關，而且冇錯題',          de: 'Finish 3 stages with no wrong answers',   t: function (m) { return (m.done || 0) >= 3 && (m.wrongBank || []).length === 0; } },
    { id: 'rich',   i: '💰', z: '小富翁',     e: 'Coin Collector',  dz: '擁有 100 金幣',                   de: 'Hold 100 coins',                          t: function (m) { return (m.coins || 0) >= 100; } },
    { id: 'week',   i: '🔥', z: '連續 7 日',  e: '7-Day Streak',    dz: '連續 7 日返嚟玩',                de: 'Play 7 days in a row',                    t: function (m) { return (m.streak || 0) >= 7 || (m.bestStreak || 0) >= 7; } }
  ];
  function achievementName(b) { return EN ? b.e : b.z; }
  function achievementDesc(b) { return EN ? b.de : b.dz; }
  function achievementKey() { return 'bk_achievements_v1_' + playerName(); }
  function unlocked() {
    try { var a = JSON.parse(localStorage.getItem(achievementKey()) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  /* returns newly unlocked achievements; quiet = no toast */
  function checkAchievements(info, quiet) {
    var m = student();
    if (!m) return [];
    var have = unlocked(), fresh = [];
    ACHIEVEMENTS.forEach(function (b) {
      if (have.indexOf(b.id) >= 0) return;
      var ok = false;
      try { ok = !!b.t(m, info || null); } catch (e) {}
      if (ok) { have.push(b.id); fresh.push(b); }
    });
    if (fresh.length) {
      try { localStorage.setItem(achievementKey(), JSON.stringify(have)); } catch (e) {}
      if (!quiet) fresh.forEach(function (b, i) {
        setTimeout(function () { say('🏅 ' + T('成就解鎖：', 'Achievement unlocked: ') + achievementName(b)); }, 400 + i * 1800);
      });
    }
    return fresh;
  }

  /* ---------- player HUD ---------- */
  function buildHud() {
    if (byId('bkHud')) return;
    var panel = byId('panel-path');
    if (!panel) return;
    var h = el('div', 'bk-hud'); h.id = 'bkHud';
    var av = el('div', 'bk-av'); av.id = 'bkAv';
    var main = el('div', 'bk-hud-main');
    var row = el('div', 'bk-hud-row');
    var name = el('b', 'bk-name'); name.id = 'bkName';
    var lv = el('span', 'bk-lv'); lv.id = 'bkLv';
    row.appendChild(name); row.appendChild(lv);
    var bar = el('div', 'bk-xpbar'); var fill = el('i'); fill.id = 'bkXpFill'; bar.appendChild(fill);
    var xt = el('div', 'bk-xptxt'); xt.id = 'bkXpTxt';
    main.appendChild(row); main.appendChild(bar); main.appendChild(xt);
    var stats = el('div', 'bk-stats');
    function stat(id, pre) {
      var s = el('span', 'bk-stat');
      s.appendChild(document.createTextNode(pre));
      var n = el('span'); n.id = id; n.textContent = '–';
      s.appendChild(n); stats.appendChild(s);
    }
    stat('bkCoinsN', '🪙 '); stat('bkStarsN', '⭐ '); stat('bkStreakN', '🔥 ');
    var btns = el('div', 'bk-hud-btns');
    var help = el('button', 'bk-btn-w', '❓ ' + T('點玩', 'HOW TO')); help.type = 'button'; help.id = 'bkHelp';
    var achievements = el('button', 'bk-btn-w', '🏅'); achievements.type = 'button'; achievements.id = 'bkAchievements';
    btns.appendChild(help); btns.appendChild(achievements);
    h.appendChild(av); h.appendChild(main); h.appendChild(stats); h.appendChild(btns);
    panel.insertBefore(h, panel.firstChild);
    help.onclick = function () { openGuide(true); };
    achievements.onclick = openAchievements;
  }
  function hud() {
    buildHud();
    var n = byId('bkName');
    if (!n) return;
    var m = student();
    var xp = m ? (m.xp || 0) : 0, r = rankOf(xp), need = r * STEP - xp;
    var pct = Math.round((xp - (r - 1) * STEP) / STEP * 100);
    byId('bkAv').textContent = (m && m.avatar) || '🐱';
    n.textContent = playerName() || T('未登入', 'Not logged in');
    byId('bkLv').textContent = 'LV ' + r + ' · ' + titleOf(r);
    byId('bkXpFill').style.width = (m ? Math.max(4, pct) : 0) + '%';
    byId('bkXpTxt').textContent = m
      ? (EN ? ('XP ' + xp + ' · ' + need + ' XP to LV ' + (r + 1)) : ('XP ' + xp + ' · 多 ' + need + ' XP 升 LV ' + (r + 1)))
      : T('登入之後開始儲 XP', 'Log in to start earning XP');
    byId('bkCoinsN').textContent = m ? String(m.coins || 0) : '–';
    byId('bkStarsN').textContent = m ? ((m.stars || 0) + '/' + ((levelCount() + 1) * 3)) : '–';
    byId('bkStreakN').textContent = m ? String(m.streak || 0) : '–';
    byId('bkAchievements').textContent = '🏅 ' + unlocked().length + '/' + ACHIEVEMENTS.length;
  }

  /* ---------- overlays ---------- */
  function overlay(id) {
    closeOverlay(id);
    var ov = el('div', 'bk-ov'); ov.id = id;
    var box = el('div', 'bk-box'); ov.appendChild(box);
    document.body.appendChild(ov);
    return box;
  }
  function closeOverlay(id) { var o = byId(id); if (o && o.parentNode) o.parentNode.removeChild(o); }
  function button(cls, txt, fn) {
    var b = el('button', 'bk-btn ' + cls, txt); b.type = 'button';
    b.onclick = function () { try { sndClick(); } catch (e) {} fn(); };
    return b;
  }

  /* ---------- how-to-play guide ---------- */
  var GUIDE = [
    { i: '🗺️', z: '揀一個關卡，撳 ▶ PLAY 開始', e: 'Pick a stage, then tap ▶ PLAY',
      sz: '每關開始前會列出「今關任務」，話你知要做幾多題。', se: 'The mission list shows what each stage asks you to do.' },
    { i: '❤️', z: '答題賺星星，每關有 3 顆心', e: 'Answer to earn stars — 3 hearts per stage',
      sz: '唔識？撳「💡 提示」睇提示。答錯唔緊要，吳Sir 會教你！', se: 'Stuck? Tap 💡 HINT. Mistakes are fine — Mr Ng will teach you!' },
    { i: '🏅', z: '儲金幣換造型，集齊成就，打低大魔王！', e: 'Spend coins on new looks, collect achievements and beat the boss!',
      sz: '答啱愈多，XP 愈多，LV 就會升。每日返嚟玩有連續登入獎勵。', se: 'More correct answers means more XP and a higher LV. Come back daily for streak bonuses.' }
  ];
  var gIdx = 0;
  var GUIDE_KEY = 'bk_guide_v1';
  function openGuide(replay) {
    gIdx = 0;
    var box = overlay('bkGuide');
    box.appendChild(el('div', 'bk-kick', T('點玩', 'HOW TO PLAY')));
    var ico = el('div', 'bk-g-ico'); ico.id = 'bkGIco';
    var t = el('div', 'bk-g-t'); t.id = 'bkGT';
    var s = el('div', 'bk-g-s'); s.id = 'bkGS';
    var dots = el('div', 'bk-dots'); dots.id = 'bkGDots';
    var btns = el('div', 'bk-btns');
    var back = button('white', '←', function () { if (gIdx > 0) { gIdx--; paint(); } });
    var next = button('blue', '', function () {
      if (gIdx < GUIDE.length - 1) { gIdx++; paint(); } else finishGuide();
    });
    btns.appendChild(back); btns.appendChild(next);
    box.appendChild(ico); box.appendChild(t); box.appendChild(s); box.appendChild(dots); box.appendChild(btns);
    function paint() {
      var g = GUIDE[gIdx];
      byId('bkGIco').textContent = g.i;
      byId('bkGT').textContent = EN ? g.e : g.z;
      byId('bkGS').textContent = EN ? g.se : g.sz;
      var d = byId('bkGDots'); d.textContent = '';
      GUIDE.forEach(function (_, i) { d.appendChild(el('i', i === gIdx ? 'on' : '')); });
      back.style.visibility = gIdx > 0 ? 'visible' : 'hidden';
      next.textContent = gIdx < GUIDE.length - 1 ? T('下一步 ➜', 'NEXT ➜') : (replay ? T('返回遊戲', 'BACK TO GAME') : T('▶ 開始玩', '▶ PLAY'));
      next.className = 'bk-btn ' + (gIdx < GUIDE.length - 1 ? 'blue' : 'play');
    }
    function finishGuide() {
      try { localStorage.setItem(GUIDE_KEY, '1'); } catch (e) {}
      closeOverlay('bkGuide');
    }
    paint();
  }
  function maybeGuide() {
    if (!student()) return;
    var seen = false;
    try { seen = !!localStorage.getItem(GUIDE_KEY); } catch (e) {}
    if (!seen) openGuide(false);
  }

  /* ---------- achievement case ---------- */
  function openAchievements() {
    var have = unlocked();
    var box = overlay('bkAchievementCase');
    var x = el('button', 'bk-x', '✕'); x.type = 'button';
    x.onclick = function () { closeOverlay('bkAchievementCase'); };
    box.appendChild(x);
    box.appendChild(el('div', 'bk-kick', T('成就', 'ACHIEVEMENTS')));
    box.appendChild(el('div', 'bk-big', '🏅 ' + have.length + ' / ' + ACHIEVEMENTS.length));
    var grid = el('div', 'bk-grid');
    ACHIEVEMENTS.forEach(function (b) {
      var got = have.indexOf(b.id) >= 0;
      var c = el('div', 'bk-b' + (got ? ' new' : ' locked'));
      var i = el('i'); i.textContent = b.i;
      var tx = el('div'); tx.appendChild(el('div', 't', achievementName(b))); tx.appendChild(el('div', 'd', achievementDesc(b)));
      c.appendChild(i); c.appendChild(tx);
      grid.appendChild(c);
    });
    box.appendChild(grid);
    var btns = el('div', 'bk-btns');
    btns.appendChild(button('white', T('關閉', 'CLOSE'), function () { closeOverlay('bkAchievementCase'); }));
    box.appendChild(btns);
  }

  /* ---------- stage intro: missions + rewards ---------- */
  function decorateStage(i) {
    var modal = byId('levelIntroModal');
    if (!modal) return;
    var inner = modal.querySelector('.modal');
    var play = modal.querySelector('.btn-big');
    if (!inner || !play) return;
    var old = byId('bkStage'); if (old && old.parentNode) old.parentNode.removeChild(old);
    var oldK = byId('bkKicker'); if (oldK && oldK.parentNode) oldK.parentNode.removeChild(oldK);

    var lv = null;
    try { lv = (i != null && typeof LEVELS !== 'undefined') ? LEVELS[i] : null; } catch (e) {}

    var box = el('div', 'bk-stage'); box.id = 'bkStage';
    box.appendChild(el('div', 'bk-m-h', '📋 ' + T('今關任務', 'TASKS')));
    var list = el('ul', 'bk-missions');
    var rows = {}, total = 0;
    if (lv) {
      try {
        buildSteps(lv.acts, lv.id).forEach(function (s) {
          if (!rows[s.type]) rows[s.type] = { n: 0, sc: 0 };
          rows[s.type].n++;
          rows[s.type].sc += s.scoredItems || 0;
        });
      } catch (e) {}
    }
    ORDER.forEach(function (k) {
      var r = rows[k];
      if (!r || !HOW[k]) return;
      var d = HOW[k];
      var li = el('li');
      li.appendChild(el('span', null, d.i + ' ' + (EN ? d.e : d.z)));
      li.appendChild(el('b', null, '×' + r.n));
      list.appendChild(li);
      total += r.sc;
    });
    if (!list.childNodes.length) list.appendChild(el('li', null, T('答啱題目，攞齊 3 粒星！', 'Answer the questions and earn 3 stars!')));
    box.appendChild(list);
    if (total > 0) box.appendChild(el('div', 'bk-total', EN ? (total + ' questions · 3 hearts ❤️') : ('共 ' + total + ' 題 · 3 顆心 ❤️')));
    box.appendChild(el('div', 'bk-reward', lv
      ? T('🎁 獎勵：最多 3 ⭐ · 10–40 金幣', '🎁 Reward: up to 3 ⭐ · 10–40 coins')
      : T('🎁 獎勵：100 金幣 ＋「打敗大魔王」成就', '🎁 Reward: 100 coins + the Boss Slayer achievement')));
    inner.insertBefore(box, play);

    inner.insertBefore(el('div', 'bk-kicker', lv ? ('LEVEL ' + (i + 1)) : T('👑 大魔王之戰', '👑 BOSS BATTLE')), inner.firstChild);
    play.textContent = lv ? T('▶ PLAY 開始', '▶ PLAY') : T('▶ 挑戰大魔王', '▶ FIGHT THE BOSS');
  }

  /* ---------- lesson coach strip ---------- */
  function coach() {
    var title = byId('lessonTitle');
    if (!title) return;
    var c = byId('bkCoach');
    if (!c) {
      c = el('div', 'bk-coach'); c.id = 'bkCoach';
      title.parentNode.insertBefore(c, title.nextSibling);
      var how = el('span', 'bk-how'); how.id = 'bkHow';
      var cnt = el('span', 'bk-count'); cnt.id = 'bkCount';
      var hint = el('button', 'bk-hint', '💡 ' + T('提示', 'HINT')); hint.type = 'button'; hint.id = 'bkHint';
      var txt = el('span', 'bk-hinttxt hidden'); txt.id = 'bkHintTxt';
      c.appendChild(how); c.appendChild(cnt); c.appendChild(hint); c.appendChild(txt);
      hint.onclick = function () {
        try {
          var s = L.steps[L.si];
          var h = stepHint(s, 1);
          if (typeof window.__t === 'function') h = window.__t(h);
          txt.textContent = '💡 ' + h;
          txt.classList.remove('hidden');
          sndClick();
          castEvent('hint');
        } catch (e) {}
      };
    }
    try {
      var step = L.steps[L.si], d = HOWTO[step.type];
      byId('bkHow').textContent = d ? (EN ? d[1] : d[0]) : '';
      byId('bkCount').textContent = (L.si + 1) + ' / ' + L.steps.length;
      byId('bkHint').classList.toggle('hidden', !HINTABLE[step.type]);
      byId('bkHintTxt').classList.add('hidden');
    } catch (e) {}
  }

  /* ---------- stage-clear screen ---------- */
  function waitMiniGame(cb) {
    /* the engine opens a bonus mini-game ~600 ms after a stage ends; wait for it to close */
    var n = 0;
    setTimeout(function () {
      (function chk() {
        if (!document.querySelector('.sw-mini') || n++ > 160) { cb(); return; }
        setTimeout(chk, 250);
      })();
    }, 900);
  }
  function showResult(r) {
    var box = overlay('bkResult');
    box.appendChild(el('div', 'bk-kick', r.id === 'final' ? '🏆 BOSS DEFEATED' : '🏁 LEVEL COMPLETE'));
    box.appendChild(el('div', 'bk-big', r.id === 'final' ? T('打敗大魔王！', 'Boss defeated!') : T('過關！', 'Level complete!')));
    var full = r.stars || 0;
    box.appendChild(el('div', 'bk-stars', new Array(full + 1).join('⭐') + new Array(3 - full + 1).join('☆')));
    /* xp is a lifetime "best result" total, so replaying a cleared stage adds none */
    var gain = Math.max(0, (r.xp1 || 0) - (r.xp0 || 0));
    var xpLine = (gain > 0 ? 'XP +' + gain : (EN ? 'Total XP ' : '總 XP ') + (r.xp1 || 0)) + ' · LV ' + r.rank1;
    box.appendChild(el('div', 'bk-xp', xpLine));
    if (r.rank1 > r.rank0) box.appendChild(el('div', 'bk-lvup', T('⬆️ LEVEL UP！升到 LV ', '⬆️ LEVEL UP! Now LV ') + r.rank1 + ' · ' + titleOf(r.rank1)));
    if (r.fresh && r.fresh.length) {
      var roww = el('div', 'bk-achievement-row');
      r.fresh.forEach(function (b) {
        var x = el('span', 'bk-achievement'); var i = el('i'); i.textContent = b.i;
        x.appendChild(i); x.appendChild(document.createTextNode(achievementName(b))); roww.appendChild(x);
      });
      box.appendChild(el('div', 'bk-g-s', T('新成就解鎖！', 'New achievements unlocked!')));
      box.appendChild(roww);
    }
    var btns = el('div', 'bk-btns');
    if (r.next != null) {
      btns.appendChild(button('play', '▶ ' + (r.next === 'final' ? T('挑戰大魔王', 'FIGHT THE BOSS') : T('下一關', 'NEXT LEVEL')), function () {
        closeOverlay('bkResult');
        if (r.next === 'final') openFinal(); else openLevel(r.next);
      }));
    }
    btns.appendChild(button('blue', '🔁 ' + T('再玩一次', 'REPLAY'), function () {
      closeOverlay('bkResult');
      if (r.id === 'final') openFinal(); else if (r.idx >= 0) openLevel(r.idx);
    }));
    btns.appendChild(button('white', '🗺️ ' + T('返回地圖', 'MAP'), function () { closeOverlay('bkResult'); }));
    box.appendChild(btns);
  }

  /* ---------- hook into the engine ---------- */
  function wrap(name, before, after) {
    var f = window[name];
    if (typeof f !== 'function' || f.__bkWrapped) return false;
    var w = function () {
      var a = arguments;
      if (before) { var stop = before.apply(this, a); if (stop === false) return; }
      var out = f.apply(this, a);
      if (after) { try { after.apply(this, a); } catch (e) {} }
      return out;
    };
    w.__bkWrapped = true;
    window[name] = w;
    return true;
  }

  wrap('enterApp', null, function () {
    setTimeout(function () {
      hud();
      if (student()) {
        var fresh = checkAchievements(null, true);
        if (fresh.length) say('🏅 ' + T('解鎖 ', 'Unlocked ') + fresh.length + T(' 個成就！', ' achievements!'));
        maybeGuide();
      }
      castEvent('gameStart');
    }, 400);
  });

  wrap('renderPath', null, function () { hud(); castEvent('map'); });

  wrap('openLevel', null, function (i) {
    closeOverlay('bkResult'); decorateStage(i); castEvent('level', { level: i });
  });
  wrap('openFinal', null, function () {
    closeOverlay('bkResult'); decorateStage(null); castEvent('boss');
  });

  wrap('renderStep', null, function () { coach(); castEvent('step'); });

  wrap('markCorrect', null, function () {
    try { if (L && (L.combo || 0) >= 10) combo10 = true; } catch (e) {}
    checkAchievements(null, false);
    castEvent('correct');
  });

  wrap('finishLesson', function () {
    var r = null;
    try {
      if (!L) return;
      var m = student();
      r = { id: L.id, redo: !!L.redo, correct: L.correct || 0, total: L.total || 0, idx: -1, next: null };
      r.xp0 = m ? (m.xp || 0) : 0;
      r.rank0 = rankOf(r.xp0);
      if (r.id !== 'final' && typeof LEVELS !== 'undefined') {
        r.idx = LEVELS.findIndex(function (l) { return l.id === r.id; });
        if (r.idx >= 0 && r.idx + 1 < LEVELS.length) r.next = r.idx + 1;
        else if (r.idx >= 0 && !(m && m.L && m.L.final && m.L.final.s > 0)) r.next = 'final';
      }
    } catch (e) { r = null; }
    st.res = r;
    st.pending = !!r;
  }, function () {
    var r = st.res;
    st.res = null;
    st.pending = false;
    if (!r) { hud(); return; }
    hud();
    if (r.redo) { checkAchievements(null, false); return; }
    var m = student();
    if (!m) return;
    r.stars = (m.L && m.L[r.id]) ? (m.L[r.id].s || 0) : 0;
    r.xp1 = m.xp || 0;
    r.rank1 = rankOf(r.xp1);
    r.fresh = checkAchievements(r, true);
    st.pending = true;
    castEvent('finish', { stars: r.stars || 0 });
    waitMiniGame(function () { st.pending = false; showResult(r); });
  });

  /* ---------- start ---------- */
  hud();
  setInterval(function () {
    if (document.hidden) return;
    hud();
    if (!st.pending) checkAchievements(null, false);
  }, 1500);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (byId('bkGuide')) { try { localStorage.setItem(GUIDE_KEY, '1'); } catch (e2) {} }
    ['bkGuide', 'bkAchievementCase', 'bkResult'].forEach(closeOverlay);
  });
})();
