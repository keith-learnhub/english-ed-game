/* ============================================================
   Character cast + free-chat dock.
   Original characters: Mr Ng (吳SIR), Poo Pal (屎屎人), Nova,
   Mimi and Bit. No third-party brands, characters or assets.
   Loaded dynamically by assets/world-play.js on every page.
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
  function M(who, zh, en) { return { who: who, zh: zh, en: en }; }

  var sc = document.currentScript;
  if (!sc) { var ss = document.getElementsByTagName('script'); sc = ss[ss.length - 1]; }
  var BASE = (sc && sc.src) ? sc.src.replace(/character-cast\.js.*$/, '') : 'assets/';
  var ROOT = BASE.replace(/assets\/$/, '');

  var GRADES = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'F1', 'F2', 'F3'];
  var TOPICS = [
    { k: 'grammar', zh: 'Grammar 文法', en: 'Grammar', i: '📐' },
    { k: 'words',   zh: '生字 Vocabulary', en: 'Vocabulary', i: '🔤' },
    { k: 'prep',    zh: 'Preposition 介詞', en: 'Prepositions', i: '📍' },
    { k: 'rw',      zh: 'Reading & Writing 讀寫', en: 'Reading & Writing', i: '📖' }
  ];
  var PREFS_KEY = 'bk_lab_prefs_v1';
  var LOG_KEY = 'bk_cast_log_v1';

  var CAST = {
    sir:  { zh: '吳SIR', en: 'Mr Ng', e: '🧑‍🏫' },
    poo:  { zh: '屎屎人', en: 'Poo Pal', e: '💩' },
    nova: { zh: '星塵嚮導 Nova', en: 'Nova the Star Guide', e: '🌟' },
    mimi: { zh: 'Mimi 喵老師', en: 'Mimi the Cat', e: '🐱' },
    bit:  { zh: 'Bit 機械仔', en: 'Bit the Bot', e: '🤖' },
    sys:  { zh: '小助手', en: 'Guide', e: '📣' },
    you:  { zh: '你', en: 'YOU', e: '🧑' }
  };

  var EXAMPLES = {
    grammar: {
      'P1-2': { zh: 'He ___ my friend. 填 is（he / she / it 用 is）。', en: 'He ___ my friend. → "is" (he/she/it takes is).' },
      'P3-4': { zh: 'She ___ to school every day. → goes（第三人稱單數）。', en: 'She ___ to school every day. → "goes" (third-person singular).' },
      'P5-6': { zh: 'I ___ my homework already. → have finished（現在完成式）。', en: 'I ___ my homework already. → "have finished" (present perfect).' },
      'F1-3': { zh: 'The book ___ I bought is great. → which（指代物）。', en: 'The book ___ I bought is great. → "which" (things).' }
    },
    words: {
      'P1-2': { zh: '🍎 = apple；先看圖，再串 a-p-p-l-e。', en: '🍎 = apple; look, then spell a-p-p-l-e.' },
      'P3-4': { zh: '「非常大」可以用 huge，比 big 更強。', en: '"Very big" can be "huge" — stronger than big.' },
      'P5-6': { zh: 'decide 係動詞，decision 係名詞，留意字尾。', en: 'decide (verb) → decision (noun); watch the ending.' },
      'F1-3': { zh: 'affect 通常係動詞，effect 通常係名詞。', en: '"Affect" is usually a verb; "effect" is usually a noun.' }
    },
    prep: {
      'P1-2': { zh: 'The cat is ___ the box → in（喺入面）。', en: 'The cat is ___ the box → "in" (inside).' },
      'P3-4': { zh: 'The ball is ___ the table → under（喺下面）。', en: 'The ball is ___ the table → "under" (below).' },
      'P5-6': { zh: 'The shop is ___ the bank and the café → between（兩者之間）。', en: 'The shop is ___ the bank and the café → "between" (two places).' },
      'F1-3': { zh: 'We walked ___ the bridge → across（由一邊去另一邊）。', en: 'We walked ___ the bridge → "across" (side to side).' }
    },
    rw: {
      'P1-2': { zh: '寫句子先大寫、後句點：I like cats.', en: 'Start with a capital, end with a full stop: I like cats.' },
      'P3-4': { zh: '先讀題目關鍵字，再喺短文搵相同意思嘅句子。', en: 'Read the keyword, then find the sentence with the same meaning.' },
      'P5-6': { zh: '寫作加連接詞 first / then / finally，次序會清楚啲。', en: 'Use linkers first / then / finally to make the order clear.' },
      'F1-3': { zh: '主題句放段首，之後用兩個例子支持。', en: 'Put the topic sentence first, then support it with two examples.' }
    }
  };

  function bandOf(g) {
    if (/^P[12]$/.test(g)) return 'P1-2';
    if (/^P[34]$/.test(g)) return 'P3-4';
    if (/^P[56]$/.test(g)) return 'P5-6';
    return 'F1-3';
  }
  function topicLabel(k) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].k === k) return EN ? TOPICS[i].en : TOPICS[i].zh;
    return EN ? TOPICS[0].en : TOPICS[0].zh;
  }
  function validGrade(g) { return GRADES.indexOf(g) >= 0; }
  function validTopic(k) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].k === k) return true;
    return false;
  }
  function loadPrefs() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null'); } catch (e) {}
    if (!p || !validGrade(p.grade) || !validTopic(p.topic)) {
      p = { grade: pick(GRADES), topic: pick(TOPICS).k, role: 'student' };
      try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) {}
    }
    if (p.role !== 'parent' && p.role !== 'student') p.role = 'student';
    return p;
  }
  function savePrefs(p) {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('bkcast:prefs', { detail: p })); } catch (e) {}
    return p;
  }
  function getPrefs() { var p = loadPrefs(); return { grade: p.grade, topic: p.topic, role: p.role }; }
  function setPrefs(patch) {
    var p = getPrefs();
    if (patch.grade && validGrade(patch.grade)) p.grade = patch.grade;
    if (patch.topic && validTopic(patch.topic)) p.topic = patch.topic;
    if (patch.role === 'parent' || patch.role === 'student') p.role = patch.role;
    return savePrefs(p);
  }
  function randomize() {
    return savePrefs({ grade: pick(GRADES), topic: pick(TOPICS).k, role: getPrefs().role });
  }
  function ctx() {
    var p = getPrefs(), b = bandOf(p.grade);
    return { g: p.grade, t: topicLabel(p.topic), ex: EXAMPLES[p.topic][b] };
  }

  /* ---------------- dock UI ---------------- */
  var dock = document.createElement('div');
  dock.className = 'bkcast-dock hide';
  dock.innerHTML =
    '<div class="bkcast-head">' +
      '<span class="bkcast-crew">🧑‍🏫 💩 🐱 🤖 🌟</span>' +
      '<b>' + esc(T('吳SIR × 屎屎人 · 冒險對話', 'MR NG × POO PAL · ADVENTURE CHAT')) + '</b>' +
      '<button type="button" class="bkcast-x" aria-label="Close">×</button>' +
    '</div>' +
    '<div class="bkcast-log"></div>' +
    '<div class="bkcast-quick">' +
      '<button type="button" data-act="start">▶ ' + esc(T('開始遊戲', 'START')) + '</button>' +
      '<button type="button" data-act="guide">🗺️ ' + esc(T('講解＋試玩', 'EXPLAIN + TRY')) + '</button>' +
      '<button type="button" data-act="progress">📊 ' + esc(T('成長試玩', 'PROGRESS DEMO')) + '</button>' +
      '<button type="button" data-act="world">🌍 ' + esc(T('起屋世界', 'BUILD WORLD')) + '</button>' +
      '<button type="button" data-act="hint">💡 ' + esc(T('提示', 'HINT')) + '</button>' +
      '<button type="button" data-act="random">🎲 ' + esc(T('換課題', 'SHUFFLE')) + '</button>' +
    '</div>' +
    '<div class="bkcast-input"><input type="text" maxlength="200" placeholder="' +
      esc(T('乜都可以問：功課、玩法、起屋、傾心事…', 'Ask anything: homework, how to play, building, or just chat…')) +
    '"><button type="button" aria-label="Send">➤</button></div>';
  document.body.appendChild(dock);

  var whisper = document.createElement('div');
  whisper.className = 'bkcast-whisper hide';
  document.body.appendChild(whisper);

  var log = [];
  try {
    var old = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
    if (old && old.length) log = old.slice(-12);
  } catch (e) {}
  var whisperTimer = null;
  var lastInput = 0;

  function nameOf(w) { var c = CAST[w] || CAST.sys; return EN ? c.en : c.zh; }
  function avatarHTML(w) {
    if (w === 'sir') return '<img src="' + esc(BASE + 'wusir.jpg') + '" alt="">';
    return esc((CAST[w] || CAST.sys).e);
  }
  function render() {
    dock.querySelector('.bkcast-log').innerHTML = log.slice(-14).map(function (m) {
      return '<div class="bkcast-msg ' + esc(m.w) + '">' +
        '<span class="bkcast-av ' + esc(m.w) + '">' + avatarHTML(m.w) + '</span>' +
        '<div><div class="bkcast-name">' + esc(nameOf(m.w)) + '</div>' +
        '<div class="bkcast-bubble">' + esc(EN ? m.e : m.z) + '</div></div></div>';
    }).join('');
    var box = dock.querySelector('.bkcast-log');
    box.scrollTop = box.scrollHeight;
  }
  function showWhisper(m) {
    whisper.innerHTML = '<span class="bkcast-av ' + esc(m.w) + '">' + avatarHTML(m.w) + '</span>' +
      '<div><b>' + esc(nameOf(m.w)) + '</b><span>' + esc(EN ? m.e : m.z) + '</span></div>';
    whisper.classList.remove('hide');
    clearTimeout(whisperTimer);
    whisperTimer = setTimeout(function () { whisper.classList.add('hide'); }, 5600);
  }
  function push(who, zh, en, opts) {
    var m = { w: who, z: String(zh), e: String(en) };
    log.push(m);
    if (log.length > 30) log.shift();
    try { localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(-14))); } catch (e) {}
    render();
    if (dock.classList.contains('hide') && (!opts || opts.whisper !== false)) showWhisper(m);
  }
  function say(who, zh, en, opts) { push(who, zh, en, opts); }
  function open(force) {
    dock.classList.remove('hide');
    whisper.classList.add('hide');
    render();
    if (force) {
      var inp = dock.querySelector('.bkcast-input input');
      try { setTimeout(function () { inp.focus(); }, 40); } catch (e) {}
    }
  }
  function close() { dock.classList.add('hide'); }
  function toggle() { if (dock.classList.contains('hide')) open(false); else close(); }

  /* ---------------- event-driven dialogue ---------------- */
  var EVENTS = {
    pageStart: [
      function () { var c = ctx(); return M('sir', '歡迎返嚟！而家設定係 ' + c.g + ' · ' + c.t + '，我會按呢個程度陪你過關。',
        'Welcome back! Current setting: ' + c.g + ' · ' + c.t + '. I will pitch everything at this level.'); },
      function () { return M('poo', '屎屎人報到！由頭到尾我都喺度，答錯就交畀我搞笑～',
        'Poo Pal reporting in! I am here from start to finish — wrong answers are my cue for a joke.'); },
      function () { return M('nova', '撳 🗺️ 講解＋試玩、📊 成長試玩，或者直接喺下面打字傾偈都得。',
        'Tap EXPLAIN + TRY, PROGRESS DEMO, or just type below to chat freely.'); }
    ],
    gameStart: [
      function () { var c = ctx(); return M('sir', '遊戲開始！今日主線係 ' + c.t + '：先學、再練、之後閱讀，最後打大佬。',
        'Game on! Today is ' + c.t + ': learn, practise, read, then face the boss.'); },
      function () { return M('poo', '我會喺每一步插嘴，不過我保證唔會遮住答案（大概啦）！',
        'I will chip in at every step — I promise not to cover the answer (probably)!'); },
      function () { return M('bit', '答啱會儲 XP 同 ⭐，撳 💡 提示唔扣分。',
        'Correct answers earn XP and ⭐; 💡 HINT costs nothing.'); }
    ],
    map: [
      function () { return M('mimi', '揀一個未解鎖嘅關卡之前，可以先睇「今關任務」清單。',
        'Before picking a stage, read its TASKS list first.'); },
      function () { return M('poo', '地圖上咁多粒星，我數到頭暈，不如你幫我數？',
        'So many stars on the map — my head spins. Could you count them for me?'); }
    ],
    level: [
      function () { var c = ctx(); return M('sir', '呢關我會用 ' + c.g + ' 程度嘅 ' + c.t + ' 題目，慢慢嚟。',
        'This stage uses ' + c.g + ' ' + c.t + ' questions. Take your time.'); },
      function () { return M('poo', '關卡開門喇！我企喺門口幫你打氣，唔會走入去撞跌嘢。',
        'Stage door is open! I will cheer from the doorway so I do not knock anything over.'); }
    ],
    boss: [
      function () { return M('sir', '大魔王關：將之前學過嘅嘢一次過用出嚟，唔使背，理解就得。',
        'Boss stage: use everything you have learnt. Understanding beats memorising.'); },
      function () { return M('poo', '我腳震，但我仲企到！你答啱一題我就向後退一小步……唔係逃走呀。',
        'My knees shake but I am still here! Each correct answer I take one small step back — not running away!'); }
    ],
    step: [
      function () { var c = ctx(); return M('sir', '小貼士：' + c.ex.zh, 'Mini tip: ' + c.ex.en); },
      function () { return M('poo', '仲有我喺度～睇清楚先撳，我等你。', 'Still here! Read carefully before tapping — I will wait.'); },
      function () { return M('mimi', '唔肯定？撳 💡 提示，睇完再答都得。', 'Not sure? Tap 💡 HINT, then answer.'); },
      function () { return M('nova', '答題途中都可以打字問我哋，對話框一直開住。', 'You can type to us mid-question — the chat box stays open.'); }
    ],
    correct: [
      function () { return M('sir', '啱！XP 入袋，連中幾題仲有 Combo。', 'Correct! XP banked — a streak earns a Combo bonus.'); },
      function () { return M('poo', '嘩！我開心到跌咗落自己個笑話度，繼續！', 'Wow! I fell into my own joke. Keep going!'); },
      function () { return M('bit', '⭐ +1 目標解鎖：去「成長圖表」可以試玩快速升關。', '⭐ +1 unlocked: try QUICK LEVEL-UP in the progress graph.'); }
    ],
    finish: [
      function () { return M('sir', '過關！先睇結算，再決定去下一關定係再練一次。', 'Stage clear! Check the results, then choose the next stage or a replay.'); },
      function () { return M('poo', '我要將呢關貼上「我朋友好叻」貼紙！', 'I am putting a "my friend is awesome" sticker on this stage!'); }
    ],
    hint: [
      function () { var c = ctx(); return M('sir', '提示唔扣分：' + c.ex.zh, 'Hints are free: ' + c.ex.en); },
      function () { return M('poo', '我都想撳提示，但我怕自己睇完仲係唔明，哈哈～', 'I want a hint too, but I might still not get it — ha!'); }
    ],
    guideOpen: [
      function () { return M('sir', '呢度係家長講解＋學生試玩：揀年級同課題，題目會即時隨機更新。',
        'Here is the parent explanation + student demo: pick a grade and topic for fresh randomized questions.'); },
      function () { return M('poo', '我偷睇咗題目，但我唔會劇透……除非你問我。', 'I peeked at the questions. I will not spoil them… unless you ask.'); }
    ],
    progressOpen: [
      function () { return M('sir', '成長圖表係試玩模式：可以快速升關睇效果，真正成績唔會改動。',
        'The progress graph is a demo: quick level-up shows the effect without changing real scores.'); },
      function () { return M('poo', '撳到 L5 我會扮暈，記得扶住我！', 'At L5 I will pretend to faint — please catch me!'); }
    ],
    levelUp: [
      function () { return M('sir', '升關示範：答啱 → XP → 星星 → LV UP，下一步就解鎖新關。',
        'Level-up demo: correct → XP → stars → LV UP, then a new stage unlocks.'); },
      function () { return M('poo', 'LV UP！我個頭而家係 LV5 形狀！', 'LV UP! My head is now LV5-shaped!'); }
    ],
    quizCorrect: [
      function () { return M('sir', '試玩答啱！同一課題會再出唔同題目，唔會背答案。',
        'Correct! The same topic generates different questions, so memorising answers will not help.'); },
      function () { return M('poo', '我喺旁邊計分，計到手指唔夠用！', 'I am keeping score next to you and ran out of fingers!'); }
    ],
    quizWrong: [
      function () { return M('sir', '唔緊要，先睇解釋，再試一次就得。', 'No problem — read the explanation, then try again.'); },
      function () { return M('poo', '我第一次都揀錯，之後我改咗做……舉手問人！', 'I got it wrong too at first; then I switched to… asking for help!'); }
    ],
    buildStart: [
      function () { return M('sir', '起屋世界開始：一邊放方塊，一邊記低 next to / above / between。',
        'Building world starts: place blocks and learn next to / above / between.'); },
      function () { return M('poo', '我負責搬雲階，雖然我通常搬到自己跌低。', 'I carry the cloud steps — usually until I trip over them.'); }
    ],
    buildPlace: [
      function () { return M('sir', '放得好！試吓用英文講佢嘅位置，例如 "next to the house"。',
        'Nice placement! Say where it is in English, e.g. "next to the house".'); },
      function () { return M('poo', '我數住你放咗幾多格，數到一半就肚餓，繼續啦！',
        'I am counting your blocks… I got hungry halfway. Keep going!'); }
    ],
    buildQuest: [
      function () { return M('sir', '探索任務完成，金幣同星星入袋；試吓去第二個浮島。',
        'Exploration quest complete — coins and stars banked. Try another isle next.'); },
      function () { return M('poo', '獎勵！我要用星星貼紙貼滿成個島！', 'Rewards! I am covering the whole isle in star stickers!'); }
    ],
    travel: [
      function () { return M('nova', '傳送完成。每個浮島地形都係隨機生成，慢慢探索。',
        'Travel complete. Every isle has procedural terrain — explore at your own pace.'); },
      function () { return M('poo', '落地姿勢……七分！下次我練吓優雅啲。', 'Landing pose… seven out of ten! I will work on being graceful.'); }
    ],
    ambient: [
      function () { var c = ctx(); return M('sir', '仲玩緊？' + c.g + ' 嘅 ' + c.t + ' 最容易錯係心急，停一秒睇清楚。',
        'Still playing? At ' + c.g + ' the most common ' + c.t + ' mistake is rushing — pause for one second.'); },
      function () { return M('poo', '我仲喺度㗎！無聊就打個招呼，我會即刻回你。',
        'I am still here! Say hi if you are bored — I answer straight away.'); },
      function () { return M('mimi', '想換課題？撳 🎲 換課題，題目同講解會一齊轉。',
        'Want a change? Tap 🎲 SHUFFLE and both the questions and explanation change.'); },
      function () { return M('bit', '小提醒：左下角對話框除咗引導，亦可以當普通聊天室用。',
        'Reminder: the bottom-left box guides the game but also works as a normal chat.'); }
    ]
  };
  var GAP = { step: 13000, correct: 9000, map: 40000, buildPlace: 14000, ambient: 40000, pageStart: 0, gameStart: 0 };
  var lastAt = {};
  function event(name, info) {
    var gens = EVENTS[name] || EVENTS.ambient;
    var now = Date.now();
    if (GAP[name] && now - (lastAt[name] || 0) < GAP[name]) return;
    lastAt[name] = now;
    var multi = (name === 'pageStart' || name === 'gameStart' || name === 'level' || name === 'boss' || name === 'finish' || name === 'buildStart' || name === 'guideOpen' || name === 'progressOpen' || name === 'levelUp' || name === 'quizCorrect' || name === 'quizWrong' || name === 'buildQuest' || name === 'travel');
    var n = multi ? Math.min(2, gens.length) : 1;
    var used = {};
    for (var i = 0; i < n; i++) {
      var k = Math.floor(Math.random() * gens.length);
      if (used[k] && gens.length > 1) k = (k + 1) % gens.length;
      used[k] = 1;
      var m = gens[k](info || {});
      (function (msg, delay) {
        setTimeout(function () { push(msg.who, msg.zh, msg.en, { whisper: true }); }, delay);
      })(m, i * 420);
    }
    if (name === 'pageStart' || name === 'gameStart') setTimeout(function () { open(false); }, 120);
  }

  /* ---------------- free chat (local conversational assistant) ---------------- */
  function openLab(kind, disabled) {
    if (disabled) return;
    if (window.BKLab && window.BKLab.open) { window.BKLab.open(kind); return; }
    setTimeout(function () { if (window.BKLab && window.BKLab.open) window.BKLab.open(kind); }, 350);
  }
  function reply(text, opts) {
    text = String(text || '').trim();
    opts = opts || {};
    var noSideEffects = opts.sideEffects === false;
    var low = text.toLowerCase();
    var c = ctx(), p = getPrefs(), out = [];
    var gradeMatch = text.match(/\b([PF][1-6])\b/i);
    var quote = text.length > 42 ? text.slice(0, 42) + '…' : text;

    function nav(kind) {
      if (noSideEffects) return;
      if (kind === 'guide') openLab('guide', false);
      else if (kind === 'progress') openLab('progress', false);
      else if (kind === 'world' && window.BKWorld && window.BKWorld.open) window.BKWorld.open();
      else if (kind === 'chat') open(true);
    }

    if (/^(hi|hello|hey|yo|你好|哈囉|嗨|早晨|喂)/i.test(text) && text.length < 18) {
      out.push(M('sir', '你好！我係吳SIR，而家陪你練 ' + c.g + ' 嘅 ' + c.t + '。想問功課、玩法，定係純傾偈？',
        'Hi! I am Mr Ng, working on ' + c.g + ' ' + c.t + ' with you. Homework, how to play, or just a chat?'));
      out.push(M('poo', '我係屎屎人！我準備咗三個笑話同一個超大加油牌～',
        'I am Poo Pal! I brought three jokes and one enormous cheer sign.'));
      return out;
    }
    if (gradeMatch || /年級|grade|p[1-6]|f[1-3]/i.test(low)) {
      var g = gradeMatch ? gradeMatch[1].toUpperCase() : null;
      if (g && validGrade(g)) { p = setPrefs({ grade: g }); c = ctx(); }
      out.push(M('sir', '收到，之後全部講解同題目會跟 ' + c.g + ' 程度。例子：' + c.ex.zh,
        'Got it — all explanations and questions now use ' + c.g + ' level. Example: ' + c.ex.en));
      out.push(M('poo', '我個腦都較咗去 ' + c.g + ' mode，唔會再拎中學題嚟嚇你！',
        'My brain is now in ' + c.g + ' mode — no secondary-school questions to scare you!'));
      return out;
    }
    var topicMatch = null;
    if (/grammar|文法|句型|tense|時式/i.test(low)) topicMatch = 'grammar';
    else if (/生字|詞彙|串字|vocab|word|spelling/i.test(low)) topicMatch = 'words';
    else if (/preposition|介詞|位置詞|in front|next to|between|above/i.test(low)) topicMatch = 'prep';
    else if (/reading|writing|閱讀|寫作|讀寫|作文|comprehension/i.test(low)) topicMatch = 'rw';
    if (topicMatch) {
      p = setPrefs({ topic: topicMatch }); c = ctx();
      out.push(M('sir', '好！課題轉咗做 ' + c.t + '，' + c.g + ' 程度嘅重點係：' + c.ex.zh,
        'Great! Topic switched to ' + c.t + '. At ' + c.g + ' the key point is: ' + c.ex.en));
      out.push(M('nova', '「講解＋試玩」同「成長試玩」已經同步用呢個設定，題目會重新隨機抽。',
        'EXPLAIN + TRY and the progress demo now share this setting with freshly randomized questions.'));
      return out;
    }
    if (/點玩|怎玩|玩法|規則|開始遊戲|help|how to|how do|rule/i.test(low)) {
      nav('guide');
      out.push(M('sir', '四步：學字 → 練習 → 閱讀 → 打大佬。家長可以先睇講解，學生直接撳「開始試玩」；年級同課題我幫你較好 ' + c.g + ' · ' + c.t + '。',
        'Four steps: words → practice → reading → boss. Parents read the explanation, students tap START DEMO; I set it to ' + c.g + ' · ' + c.t + '.'));
      out.push(M('poo', '我已經幫你撳開咗解說頁，唔使周圍搔～', 'I already opened the guide for you — no hunting around!'));
      return out;
    }
    if (/成長|升關|升級|\bxp\b|\blv\b|level|progress|快速/i.test(low)) {
      nav('progress');
      out.push(M('sir', '成長圖表：答啱儲 XP 同 ⭐，夠 XP 就 LV UP 解鎖新關。試玩模式可以一鍵快速升關，唔會改動真正成績。',
        'Progress graph: correct answers earn XP and ⭐; enough XP means LV UP and a new stage. The demo offers quick level-up without changing real scores.'));
      out.push(M('poo', '我撳到 L5 就扮暈，記得接住我！', 'At L5 I faint dramatically — catch me!'));
      return out;
    }
    if (/起屋|建造|世界|探索|浮島|傳送|build|house|isle|world|travel/i.test(low)) {
      nav('world');
      out.push(M('sir', '起屋世界用 12 種原創方塊，可以去唔同浮島、生成新地形；放方塊時我會順便教位置詞。',
        'The building world has 12 original blocks, multiple isles and new procedural terrain. I teach position words as you place blocks.'));
      out.push(M('poo', '我啱啱將彩虹橋放咗喺屋頂上……係唔係叫創意？', 'I just put a rainbow bridge on the roof… is that called creativity?'));
      return out;
    }
    if (/提示|貼士|hint|tip|唔識|不會|點解唔/i.test(low)) {
      out.push(M('sir', '即刻畀你一個 ' + c.g + ' 貼士：' + c.ex.zh + ' 慢慢試，錯都唔扣分。',
        'Here is a ' + c.g + ' tip: ' + c.ex.en + ' Take your time — mistakes cost nothing.'));
      out.push(M('poo', '我都會喺旁邊舉牌：「你掂㗎！」', 'I will hold up my sign: "You have got this!"'));
      return out;
    }
    if (/換.*課題|換課題|隨機|random|shuffle|悶|無聊|轉一轉|change topic/i.test(low)) {
      var np = randomize();
      out.push(M('sir', '隨機抽到：' + np.grade + ' · ' + topicLabel(np.topic) + '。講解、題目同成長試玩一齊轉咗。',
        'Random pick: ' + np.grade + ' · ' + topicLabel(np.topic) + '. Guide, questions and progress demo all updated.'));
      out.push(M('poo', '我轉得太快，自己轉咗兩個圈，嘿嘿～', 'I spun too fast and did two laps myself!'));
      return out;
    }
    if (/講解|試玩|題目|練習|quiz|explain|demo|parent|家長/i.test(low)) {
      nav('guide');
      out.push(M('sir', '解說頁有家長講解、四步路線同學生試玩；每次都按 ' + c.g + ' · ' + c.t + ' 隨機出題。',
        'The guide has a parent explanation, a four-step route and a student quiz — randomized for ' + c.g + ' · ' + c.t + '.'));
      out.push(M('bit', '答啱試玩題會同步幫成長試玩升一關，兩邊連住㗎。',
        'Each correct demo answer also levels up the progress demo — the two are linked.'));
      return out;
    }
    if (/笑話|故事|joke|story|悶悶|開心/i.test(low)) {
      out.push(M('poo', '從前有粒方塊想學 "above"，於是企咗喺屋頂……佢而家仲喺上面睇風景！',
        'Once a little block wanted to learn "above", so it stood on the roof… it is still up there enjoying the view!'));
      out.push(M('sir', '笑完記一記：above = 喺上面；相反 under = 喺下面。',
        'After the laugh, remember: above = higher than; under = below.'));
      return out;
    }
    if (/多謝|唔該|thanks|thank|good|nice|great|好叻|開心/i.test(low)) {
      out.push(M('sir', '唔客氣！想繼續就話我知課題，我即刻換題。', 'You are welcome! Name a topic and I will switch questions instantly.'));
      out.push(M('poo', '我收到讚美，決定開心多三分鐘！', 'Compliment received — I am celebrating for three more minutes!'));
      return out;
    }
    /* Open-ended fallback: contextual, remembers the user's words and asks back. */
    var templates = [
      M('sir', '我記低咗你講「' + quote + '」。用 ' + c.g + ' 嘅 ' + c.t + ' 角度睇，可以先記住：' + c.ex.zh + ' 你想我詳細講解，定係出條題試吓？',
        'Noted: "' + quote + '". From a ' + c.g + ' ' + c.t + ' angle, start with: ' + c.ex.en + ' Shall I explain further or give you a quick question?'),
      M('sir', '「' + quote + '」呢個問題幾好。我會先拆成「意思 → 例子 → 練習」三步；而家設定係 ' + c.g + ' · ' + c.t + '，例子：' + c.ex.zh,
        'Nice question: "' + quote + '". I break it into meaning → example → practice. Current setting: ' + c.g + ' · ' + c.t + '. Example: ' + c.ex.en),
      M('sir', '收到「' + quote + '」。如果想練英文，我可以即刻將佢變成一條 ' + c.g + ' 程度嘅 ' + c.t + ' 題；想純傾偈亦得，我哋繼續傾。',
        'Got "' + quote + '". I can turn it into a ' + c.g + ' ' + c.t + ' question, or we can simply keep chatting.')
    ];
    out.push(pick(templates));
    out.push(M('poo', '我雖然唔係字典，但我好識聽人講嘢！你啱啱嗰句，我想聽多啲～',
      'I am not a dictionary, but I am a great listener! Tell me more about what you just said.'));
    if (Math.random() < 0.45) {
      out.push(M('nova', '小捷徑：打「我想練 Grammar／生字／Preposition／讀寫」或者「P3」，我就即刻幫你較好。',
        'Shortcut: type "I want Grammar / vocabulary / prepositions / reading" or "P3" and I will set it instantly.'));
    }
    return out;
  }

  function chat(text) {
    text = String(text || '').trim();
    if (!text) return [];
    lastInput = Date.now();
    push('you', text, text, { whisper: false });
    var out = reply(text, { sideEffects: true });
    out.forEach(function (m, i) {
      setTimeout(function () { push(m.who, m.zh, m.en, { whisper: false }); }, 160 + i * 260);
    });
    open(false);
    return out;
  }

  /* ---------------- dock events ---------------- */
  dock.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.classList.contains('bkcast-x')) { close(); return; }
    if (b.closest('.bkcast-input')) {
      var inp = dock.querySelector('.bkcast-input input');
      chat(inp.value); inp.value = ''; return;
    }
    var act = b.getAttribute('data-act');
    if (!act) return;
    if (act === 'start') {
      if (document.body.classList.contains('bk-game')) {
        chat(T('我已經喺遊戲入面，帶我玩下一關', 'I am in the game — guide me to the next stage'));
      } else {
        var g = getPrefs().grade;
        location.href = ROOT + (/^F/.test(g) ? 'secondary/' : 'english/');
      }
    } else if (act === 'guide') { chat(T('我想睇講解同試玩', 'I want the explanation and trial play')); }
    else if (act === 'progress') { chat(T('我想試玩快速升關', 'I want the quick level-up demo')); }
    else if (act === 'world') { chat(T('帶我去起屋世界', 'Take me to the building world')); }
    else if (act === 'hint') { chat(T('畀我一個提示', 'Give me a hint')); }
    else if (act === 'random') { chat(T('換一個課題', 'Shuffle the topic')); }
  });
  dock.querySelector('.bkcast-input input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { chat(this.value); this.value = ''; }
    lastInput = Date.now();
  });
  whisper.addEventListener('click', function () { open(true); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !dock.classList.contains('hide')) close();
  });
  document.addEventListener('bkcast:prefs', function () { render(); });

  /* ---------------- start & ambient ---------------- */
  render();
  setTimeout(function () { event('pageStart'); }, 850);
  setInterval(function () {
    if (document.hidden) return;
    if (Date.now() - lastInput < 30000) return;
    if (document.querySelector('.bklab-ov:not(.hide)')) return;
    event('ambient');
  }, 42000);

  window.BKCast = {
    open: open, close: close, toggle: toggle,
    say: say, event: event, chat: chat, reply: reply,
    getPrefs: getPrefs, setPrefs: setPrefs, randomize: randomize,
    topicLabel: topicLabel, bandOf: bandOf,
    GRADES: GRADES, TOPICS: TOPICS, EXAMPLES: EXAMPLES, characters: CAST
  };
}());
