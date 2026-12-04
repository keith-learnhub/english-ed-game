/* ============================================================
   3D arcade extras — original artwork, diagrams, graphs and
   a conversation between two original mascots.
   Loaded on every page, after the theme stylesheet.
   No third-party brand names, logos, characters or assets.
   ============================================================ */
(function () {
  'use strict';

  var EN = false;
  try { EN = localStorage.getItem('site_lang') === 'en'; } catch (e) {}
  function T(zh, en) { return EN ? en : zh; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var sc = document.currentScript;
  if (!sc) {
    var list = document.getElementsByTagName('script');
    sc = list[list.length - 1];
  }
  var BASE = (sc && sc.src) ? sc.src.replace(/arcade-extras\.js.*$/, '') : 'assets/';
  function u(name) { return BASE + name; }

  /* The two home cards are real buttons: open the explain/demo lab, progress
     lab or the always-on character chat. Wait briefly for the enhancement
     scripts (loaded after this file) instead of failing silently. */
  function openExtras(kind) {
    if (kind === 'cast') {
      if (window.BKCast && window.BKCast.open) { window.BKCast.open(true); return; }
      if (window.BKWorld && window.BKWorld.open) window.BKWorld.open();
      return;
    }
    if (window.BKLab && window.BKLab.open) { window.BKLab.open(kind); return; }
    var tries = 0;
    (function wait() {
      if (window.BKLab && window.BKLab.open) { window.BKLab.open(kind); return; }
      if (tries++ < 24) { setTimeout(wait, 150); return; }
      if (window.BKWorld && window.BKWorld.open) window.BKWorld.open();
    })();
  }

  /* Four original characters: Mr Ng, Poo Pal, Mimi the cat and Bit the robot. */
  var CAST = {
    sir: { zh: '吳SIR', en: 'Mr Ng', e: '🧑‍🏫' },
    poo: { zh: '屎屎人', en: 'Poo Pal', e: '💩' },
    cat: { zh: 'Mimi 喵老師', en: 'Mimi the Cat', e: '🐱' },
    bot: { zh: 'Bit 機械仔', en: 'Bit the Bot', e: '🤖' }
  };

  var CHATS = [
    [
      { who: 'sir', zh: '開課啦！揀好年級同課題，我會由淺入深帶你過四關。', en: 'Class starts! Pick a grade and a topic — I will guide you through four stages.' },
      { who: 'poo', zh: '我負責搞笑同打氣，答錯我唔會笑你，最多笑我自己！', en: 'I bring jokes and cheers. Get one wrong? I will only laugh at myself!' },
      { who: 'cat', zh: '先去「講解＋試玩」睇路線，家長都可以陪住一齊睇。', en: 'Open EXPLAIN + TRY for the route — parents can follow along too.' },
      { who: 'bot', zh: '撳 ▶ PLAY 就開始，途中我哋會一路傾偈一路畀提示。', en: 'Tap ▶ PLAY to start; we keep chatting and giving hints as you go.' }
    ],
    [
      { who: 'sir', zh: '呢關有幾個任務，先睇清楚題目，唔使急。', en: 'This stage has a few tasks. Read carefully; there is no rush.' },
      { who: 'bot', zh: '我啱啱答啱，攞到一粒星星啦！', en: 'I just got one right and earned a star!' },
      { who: 'poo', zh: '連中幾題有 Combo，XP 加到我個頭都暈暈哋～', en: 'A combo streak earns XP so fast my head is spinning!' },
      { who: 'cat', zh: '想快啲睇升級效果？去「成長圖表」撳快速升關試玩。', en: 'Want to see levelling fast? Try QUICK LEVEL-UP in the progress graph.' }
    ],
    [
      { who: 'poo', zh: '前面就係大魔王……我腳震，但我唔會走！', en: 'The big boss is up next... my knees are shaking, but I am staying!' },
      { who: 'sir', zh: '用晒學過嘅生字同文法，答啱一題就扣佢一舊血。', en: 'Use every word and grammar trick. Each correct answer takes a chunk off its health.' },
      { who: 'bot', zh: '贏咗就有金幣，仲可以返去起屋世界起個紀念碑！', en: 'Win and we get coins — and a monument back in the building world!' },
      { who: 'cat', zh: '記住：由頭到尾我哋四個都喺度陪你傾偈。', en: 'Remember: all four of us chat with you from start to finish.' }
    ]
  ];

  function nameOf(who) { var n = CAST[who] || CAST.sir; return EN ? n.en : n.zh; }
  function avatar(who) { return (CAST[who] || CAST.sir).e; }
  function lineHTML(l, i) {
    return '<div class="bk3d-line ' + l.who + '" style="animation-delay:' + (i * 0.11).toFixed(2) + 's">'
      + '<div class="bk3d-av ' + l.who + '">' + avatar(l.who) + '</div>'
      + '<div><div class="bk3d-name">' + esc(nameOf(l.who)) + '</div>'
      + '<div class="bk3d-bubble">' + esc(EN ? l.en : l.zh) + '</div></div></div>';
  }
  function chatHTML(idx, limit) {
    var lines = CHATS[idx % CHATS.length];
    if (limit) lines = lines.slice(0, limit);
    return lines.map(lineHTML).join('');
  }

  function buildHome() {
    if (document.querySelector('.bk3d-wrap')) return;
    var wrap = document.createElement('div');
    wrap.className = 'bk3d-wrap';

    var steps = [
      ['1', T('學字', 'WORDS'), '#0f9f82'],
      ['2', T('練習', 'PRACTICE'), '#6d4ae2'],
      ['3', T('閱讀', 'READING'), '#ff8a4d'],
      ['4', T('打大佬', 'BOSS'), '#f0566f']
    ];
    var stepsHTML = steps.map(function (s, i) {
      return (i ? '<div class="bk3d-arrow">→</div>' : '')
        + '<div class="bk3d-step" style="background:' + s[2] + '"><b>' + s[0] + '</b><span>' + esc(s[1]) + '</span></div>';
    }).join('');

    var bars = [
      ['L1', '34px', '#0f9f82'], ['L2', '54px', '#6d4ae2'],
      ['L3', '74px', '#ff8a4d'], ['L4', '96px', '#ffc844'], ['L5', '118px', '#f0566f']
    ];
    var barsHTML = bars.map(function (b) {
      return '<div class="bk3d-col"><div class="bar" style="height:' + b[1] + ';background:' + b[2] + '"></div>'
        + '<div class="lb">' + b[0] + '</div></div>';
    }).join('');

    wrap.innerHTML =
      '<div class="bk3d-head">'
      + '<div class="bk3d-kick">3D ARCADE</div>'
      + '<div class="bk3d-title">🧊 ' + esc(T('立體闖關世界', 'A WORLD IN 3D')) + '</div>'
      + '<div class="bk3d-sub">' + esc(T('3D 圖片、可點擊嘅路線解說同成長圖表；吳SIR、屎屎人、Mimi 同 Bit 由頭傾到尾。',
        '3D art, clickable route and progress demos; Mr Ng, Poo Pal, Mimi and Bit chat with you all the way.')) + '</div>'
      + '</div>'
      + '<div class="bk3d-grid">'
      + '<div class="bk3d-card" data-open="guide" role="button" tabindex="0" aria-label="'
      + esc(T('進入闖關解說與試玩', 'Open the learning guide and trial play')) + '">'
      + '<div class="bk3d-photo" style="background-image:url(\'' + u('diagram-journey.jpg') + '\')"></div>'
      + '<div class="bk3d-body">'
      + '<div class="bk3d-h">🗺️ ' + esc(T('闖關路線示意圖', 'LEARNING PATH DIAGRAM')) + '</div>'
      + '<div class="bk3d-p">' + esc(T('由生字、文法去到閱讀，一關一關升級，最後打大魔王。',
        'From new words to grammar to reading — climb one stage at a time, then face the boss.')) + '</div>'
      + '<div class="bk3d-steps">' + stepsHTML + '</div>'
      + '<div class="bk3d-facts">'
      + '<span>🎯 ' + esc(T('逐關解鎖', 'UNLOCK ONE BY ONE')) + '</span>'
      + '<span>⭐ ' + esc(T('每關最多 3 粒星', 'UP TO 3 STARS EACH')) + '</span>'
      + '<span>👑 ' + esc(T('最後打大魔王', 'BOSS AT THE END')) + '</span>'
      + '</div>'
      + '<button type="button" class="bk3d-cta" data-open="guide">▶ '
      + esc(T('講解＋試玩（家長／學生）', 'EXPLAIN + TRY (PARENTS / STUDENTS)')) + '</button>'
      + '<div class="bk3d-cta-hint">' + esc(T('揀年級同課題，題目每次隨機：Grammar／生字／Preposition／讀寫',
        'Pick a grade and topic — fresh randomized questions: Grammar, Vocabulary, Prepositions, Reading & Writing')) + '</div>'
      + '</div></div>'
      + '<div class="bk3d-card" data-open="progress" role="button" tabindex="0" aria-label="'
      + esc(T('進入成長圖表試玩', 'Open the progress graph and trial play')) + '">'
      + '<div class="bk3d-photo" style="background-image:url(\'' + u('graph-progress.jpg') + '\')"></div>'
      + '<div class="bk3d-body">'
      + '<div class="bk3d-h">📊 ' + esc(T('成長圖表', 'PROGRESS GRAPH')) + '</div>'
      + '<div class="bk3d-p">' + esc(T('答啱儲 XP、拎星星，睇住自己一路升 LV。',
        'Earn XP and stars with every correct answer and watch your level climb.')) + '</div>'
      + '<div class="bk3d-chart">' + barsHTML + '</div>'
      + '<div class="bk3d-legend">⭐ + XP → LV UP</div>'
      + '<button type="button" class="bk3d-cta alt" data-open="progress">▶ '
      + esc(T('成長試玩 · 快速升關', 'PROGRESS DEMO · QUICK LEVEL-UP')) + '</button>'
      + '<div class="bk3d-cta-hint">' + esc(T('家長解說＋學生試玩，L1→L5 即時預覽（唔改動真正成績）',
        'Parent explanation + student demo, preview L1→L5 instantly (real scores are untouched)')) + '</div>'
      + '</div></div>'
      + '</div>'
      + '<div class="bk3d-talk">'
      + '<div class="bk3d-talk-photo" style="background-image:url(\'' + u('photo-characters.jpg') + '\')"></div>'
      + '<div class="bk3d-talk-body">'
      + '<div class="bk3d-kick">CHARACTER CHAT</div>'
      + '<div class="bk3d-h">💬 ' + esc(T('角色對話', 'TALK WITH THE MASCOTS')) + '</div>'
      + '<div class="bk3d-lines">' + chatHTML(0) + '</div>'
      + '<button type="button" class="bk3d-more">🔄 ' + esc(T('換一組對話', 'MORE CHAT')) + '</button>'
      + '<button type="button" class="bk3d-more cast" data-open="cast">💬 '
      + esc(T('同吳SIR／屎屎人傾偈', 'CHAT WITH MR NG / POO PAL')) + '</button>'
      + '</div></div>';

    document.body.appendChild(wrap);
    var box = wrap.querySelector('.bk3d-lines');
    var idx = 0;
    wrap.querySelector('.bk3d-more').addEventListener('click', function () {
      idx = (idx + 1) % CHATS.length;
      box.innerHTML = chatHTML(idx);
    });
    wrap.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-open]') : null;
      if (!t || !wrap.contains(t)) return;
      e.preventDefault();
      openExtras(t.getAttribute('data-open'));
    });
    wrap.addEventListener('keydown', function (e) {
      if ((e.key !== 'Enter' && e.key !== ' ') || e.target.tagName === 'BUTTON') return;
      var c = e.target.closest ? e.target.closest('.bk3d-card[data-open]') : null;
      if (!c) return;
      e.preventDefault();
      openExtras(c.getAttribute('data-open'));
    });
  }

  function buildWidget() {
    if (document.querySelector('.bk3d-fab')) return;
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'bk3d-fab';
    fab.setAttribute('aria-label', T('角色對話', 'Character chat'));
    fab.innerHTML = '💬 ' + esc(T('角色對話', 'CHAT'));

    var pop = document.createElement('div');
    pop.className = 'bk3d-pop hide';
    pop.innerHTML =
      '<div class="bk3d-pop-photo" style="background-image:url(\'' + u('photo-characters.jpg') + '\')"></div>'
      + '<div class="bk3d-pop-body">'
      + '<button type="button" class="bk3d-x" aria-label="Close">×</button>'
      + '<div class="bk3d-kick">CHARACTER CHAT</div>'
      + '<div class="bk3d-pop-lines">' + chatHTML(0, 2) + '</div>'
      + '<button type="button" class="bk3d-more">🔄 ' + esc(T('換一組對話', 'MORE CHAT')) + '</button>'
      + '<button type="button" class="bk3d-more cast" data-open="cast">💬 '
      + esc(T('自由傾偈', 'FREE CHAT')) + '</button>'
      + '<button type="button" class="bk3d-world">🌍 ' + esc(T('進入遊戲世界', 'ENTER THE WORLD')) + '</button>'
      + '<div class="bk3d-mini">'
      + '<div data-open="guide" role="button" tabindex="0"><div class="bk3d-mini-photo" style="background-image:url(\''
      + u('diagram-journey.jpg') + '\')"></div>'
      + '<span>🗺️ ' + esc(T('講解＋試玩', 'EXPLAIN + TRY')) + ' ▶</span></div>'
      + '<div data-open="progress" role="button" tabindex="0"><div class="bk3d-mini-photo" style="background-image:url(\''
      + u('graph-progress.jpg') + '\')"></div>'
      + '<span>📊 ' + esc(T('成長試玩', 'PROGRESS DEMO')) + ' ▶</span></div>'
      + '</div></div>';
    document.body.appendChild(fab);
    document.body.appendChild(pop);

    var idx = 0;
    function enterWorld() {
      if (window.BKWorld && typeof window.BKWorld.open === 'function') {
        pop.classList.add('hide');
        window.BKWorld.open();
      } else pop.classList.remove('hide');
    }
    fab.addEventListener('click', function () {
      /* The bottom-left button now toggles the free-chat dock. The old pop-up
         stays as a fallback when the enhancement layer could not load. */
      if (window.BKCast && window.BKCast.toggle) { window.BKCast.toggle(); return; }
      pop.classList.toggle('hide');
    });
    pop.querySelector('.bk3d-world').addEventListener('click', enterWorld);
    pop.querySelector('.bk3d-x').addEventListener('click', function () { pop.classList.add('hide'); });
    pop.querySelector('.bk3d-more').addEventListener('click', function () {
      idx = (idx + 1) % CHATS.length;
      pop.querySelector('.bk3d-pop-lines').innerHTML = chatHTML(idx, 2);
    });
    pop.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-open]') : null;
      if (!t || !pop.contains(t)) return;
      e.preventDefault();
      openExtras(t.getAttribute('data-open'));
    });
  }

  try {
    if (document.body && document.body.classList.contains('bk-home')) buildHome();
    buildWidget();
  } catch (e) {}
}());
