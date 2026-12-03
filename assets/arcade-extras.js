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

  /* Two original mascots: Mimi the cat and Bit the robot. */
  var CAT = { zh: 'Mimi 喵老師', en: 'Mimi the Cat' };
  var BOT = { zh: 'Bit 機械仔', en: 'Bit the Bot' };

  var CHATS = [
    [
      { who: 'cat', zh: '歡迎嚟到英文冒險島！今日想練邊樣？', en: 'Welcome to English Adventure Isle! What shall we practise today?' },
      { who: 'bot', zh: '我想串字，仲想睇故事！', en: 'I want spelling practice and a story, please!' },
      { who: 'cat', zh: '好！先揀一個關卡，撳 ▶ PLAY 就開始。', en: 'Great! Pick a level and tap PLAY to start.' },
      { who: 'bot', zh: '答錯都唔怕，我哋有 💡 提示幫手！', en: 'No worries if I get it wrong — we have a hint button!' }
    ],
    [
      { who: 'cat', zh: '呢關有幾個任務，慢慢嚟，唔使急～', en: 'This stage has a few tasks. Take your time!' },
      { who: 'bot', zh: '我啱啱答啱，攞到一粒星星啦！', en: 'I just got one right and earned a star!' },
      { who: 'cat', zh: '連中幾題有 Combo，XP 會加得更快。', en: 'A combo streak earns XP even faster.' },
      { who: 'bot', zh: '咁我每日都要返嚟儲連續日數！', en: 'Then I will come back every day for my streak!' }
    ],
    [
      { who: 'cat', zh: '前面就係大魔王，準備好未？', en: 'The big boss is up next. Ready?' },
      { who: 'bot', zh: '準備好！用晒學過嘅生字同文法！', en: 'Ready! I will use every word and grammar trick I learnt!' },
      { who: 'cat', zh: '答啱一題就扣佢一舊血，加油！', en: 'Each correct answer takes a chunk off its health. Go!' },
      { who: 'bot', zh: '贏咗就有金幣去商店換嘢！', en: 'Win and we get coins for the shop!' }
    ]
  ];

  function nameOf(who) { var n = who === 'cat' ? CAT : BOT; return EN ? n.en : n.zh; }
  function avatar(who) { return who === 'cat' ? '🐱' : '🤖'; }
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
      + '<div class="bk3d-sub">' + esc(T('全新 3D 圖片、路線示意圖、成長圖表，仲有兩位主角陪你練英文。',
        'Brand-new 3D art, a journey diagram, a progress graph and two mascots to learn with.')) + '</div>'
      + '</div>'
      + '<div class="bk3d-grid">'
      + '<div class="bk3d-card">'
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
      + '</div></div>'
      + '<div class="bk3d-card">'
      + '<div class="bk3d-photo" style="background-image:url(\'' + u('graph-progress.jpg') + '\')"></div>'
      + '<div class="bk3d-body">'
      + '<div class="bk3d-h">📊 ' + esc(T('成長圖表', 'PROGRESS GRAPH')) + '</div>'
      + '<div class="bk3d-p">' + esc(T('答啱儲 XP、拎星星，睇住自己一路升 LV。',
        'Earn XP and stars with every correct answer and watch your level climb.')) + '</div>'
      + '<div class="bk3d-chart">' + barsHTML + '</div>'
      + '<div class="bk3d-legend">⭐ + XP → LV UP</div>'
      + '</div></div>'
      + '</div>'
      + '<div class="bk3d-talk">'
      + '<div class="bk3d-talk-photo" style="background-image:url(\'' + u('photo-characters.jpg') + '\')"></div>'
      + '<div class="bk3d-talk-body">'
      + '<div class="bk3d-kick">CHARACTER CHAT</div>'
      + '<div class="bk3d-h">💬 ' + esc(T('角色對話', 'TALK WITH THE MASCOTS')) + '</div>'
      + '<div class="bk3d-lines">' + chatHTML(0) + '</div>'
      + '<button type="button" class="bk3d-more">🔄 ' + esc(T('換一組對話', 'MORE CHAT')) + '</button>'
      + '</div></div>';

    document.body.appendChild(wrap);
    var box = wrap.querySelector('.bk3d-lines');
    var idx = 0;
    wrap.querySelector('.bk3d-more').addEventListener('click', function () {
      idx = (idx + 1) % CHATS.length;
      box.innerHTML = chatHTML(idx);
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
      + '<button type="button" class="bk3d-world">🌍 ' + esc(T('進入遊戲世界', 'ENTER THE WORLD')) + '</button>'
      + '<div class="bk3d-mini">'
      + '<div><div class="bk3d-mini-photo" style="background-image:url(\'' + u('diagram-journey.jpg') + '\')"></div>'
      + '<span>🗺️ ' + esc(T('路線示意圖', 'PATH DIAGRAM')) + '</span></div>'
      + '<div><div class="bk3d-mini-photo" style="background-image:url(\'' + u('graph-progress.jpg') + '\')"></div>'
      + '<span>📊 ' + esc(T('成長圖表', 'PROGRESS GRAPH')) + '</span></div>'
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
    fab.addEventListener('click', enterWorld);
    pop.querySelector('.bk3d-world').addEventListener('click', enterWorld);
    pop.querySelector('.bk3d-x').addEventListener('click', function () { pop.classList.add('hide'); });
    pop.querySelector('.bk3d-more').addEventListener('click', function () {
      idx = (idx + 1) % CHATS.length;
      pop.querySelector('.bk3d-pop-lines').innerHTML = chatHTML(idx, 2);
    });
  }

  try {
    if (document.body && document.body.classList.contains('bk-home')) buildHome();
    buildWidget();
  } catch (e) {}
}());
