/* ============================================================
   Learning lab: clickable route explanation + trial play, and a
   progress-graph demo with quick level-up.
   Content is randomized by grade and topic. All copy is original.
   Loaded dynamically after assets/character-cast.js.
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
  function shuffle(a) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t;
    }
    return b;
  }
  function castEvent(n) { try { if (window.BKCast) window.BKCast.event(n); } catch (e) {} }
  function getPrefs() {
    if (window.BKCast && window.BKCast.getPrefs) return window.BKCast.getPrefs();
    return { grade: 'P3', topic: 'grammar', role: 'student' };
  }
  function setPrefs(p) { if (window.BKCast && window.BKCast.setPrefs) return window.BKCast.setPrefs(p); return getPrefs(); }
  function randomPrefs() { if (window.BKCast && window.BKCast.randomize) return window.BKCast.randomize(); return getPrefs(); }
  function topicLabel(k) {
    var TS = (window.BKCast && window.BKCast.TOPICS) || [
      { k: 'grammar', zh: 'Grammar 文法', en: 'Grammar' },
      { k: 'words', zh: '生字 Vocabulary', en: 'Vocabulary' },
      { k: 'prep', zh: 'Preposition 介詞', en: 'Prepositions' },
      { k: 'rw', zh: 'Reading & Writing 讀寫', en: 'Reading & Writing' }
    ];
    for (var i = 0; i < TS.length; i++) if (TS[i].k === k) return EN ? TS[i].en : TS[i].zh;
    return k;
  }
  function bandOf(g) {
    if (/^P[12]$/.test(g)) return 'P1-2';
    if (/^P[34]$/.test(g)) return 'P3-4';
    if (/^P[56]$/.test(g)) return 'P5-6';
    return 'F1-3';
  }
  var GRADES = (window.BKCast && window.BKCast.GRADES) || ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'F1', 'F2', 'F3'];
  var TOPICS = (window.BKCast && window.BKCast.TOPICS) || [
    { k: 'grammar' }, { k: 'words' }, { k: 'prep' }, { k: 'rw' }
  ];

  /* ---------- question bank: q(z,e, options, answer, tip zh,en) ---------- */
  function q(z, e, opts, a, tz, te) { return { z: z, e: e, opts: opts, a: a, tz: tz, te: te }; }
  var BANK = {
    grammar: {
      'P1-2': [
        q('He ___ my friend.', 'He ___ my friend.', ['is', 'are', 'am'], 'is', 'he / she / it 用 is。', 'he / she / it takes "is".'),
        q('I ___ a student.', 'I ___ a student.', ['am', 'is', 'are'], 'am', 'I 後面用 am。', '"I" takes "am".'),
        q('___ is a cat.', '___ is a cat.', ['It', 'They', 'We'], 'It', '一隻動物用 It。', 'One animal → "It".'),
        q('She ___ a red bag.', 'She ___ a red bag.', ['has', 'have', 'had'], 'has', 'she 用 has。', '"she" takes "has".')
      ],
      'P3-4': [
        q('She ___ to school every day.', 'She ___ to school every day.', ['goes', 'go', 'going'], 'goes', '第三人稱單數動詞加 -s / -es。', 'Third-person singular adds -s / -es.'),
        q('There ___ two books on the desk.', 'There ___ two books on the desk.', ['are', 'is', 'am'], 'are', '複數用 are。', 'Plural → "are".'),
        q('He didn\'t ___ to the park.', 'He didn\'t ___ to the park.', ['go', 'went', 'goes'], 'go', 'didn\'t 之後用動詞原形。', 'After "didn\'t" use the base verb.'),
        q('This is ___ apple.', 'This is ___ apple.', ['an', 'a', 'the'], 'an', '元音音前用 an。', 'Use "an" before a vowel sound.')
      ],
      'P5-6': [
        q('I ___ my homework already.', 'I ___ my homework already.', ['have finished', 'finish', 'finished'], 'have finished', 'already 配現在完成式 have + p.p.。', '"already" often goes with present perfect: have + past participle.'),
        q('If it rains, we ___ at home.', 'If it rains, we ___ at home.', ['will stay', 'stayed', 'stays'], 'will stay', '第一條件句：if + present, will + verb。', 'First conditional: if + present, will + verb.'),
        q('She has lived here ___ 2019.', 'She has lived here ___ 2019.', ['since', 'for', 'from'], 'since', '時間起點用 since。', 'Use "since" for a starting point in time.'),
        q('The cake ___ by my mum.', 'The cake ___ by my mum.', ['was made', 'made', 'is making'], 'was made', '被動式：was + past participle。', 'Passive: was + past participle.')
      ],
      'F1-3': [
        q('The book ___ I bought is great.', 'The book ___ I bought is great.', ['which', 'who', 'what'], 'which', '指代物用 which / that。', 'Use "which" / "that" for things.'),
        q('By the time we arrived, the film ___.', 'By the time we arrived, the film ___.', ['had started', 'has started', 'starts'], 'had started', '過去完成式表示更早發生。', 'Past perfect shows the earlier event.'),
        q('I suggest ___ more water.', 'I suggest ___ more water.', ['drinking', 'to drink', 'drink'], 'drinking', 'suggest 後面用 gerund (-ing)。', '"suggest" is followed by a gerund.'),
        q('Hardly ___ the door when the bell rang.', 'Hardly ___ the door when the bell rang.', ['had I opened', 'I had opened', 'did I open'], 'had I opened', 'Hardly 放句首要倒裝。', '"Hardly" at the start triggers inversion.')
      ]
    },
    words: {
      'P1-2': [
        q('🍎 邊個字？', 'Which word matches 🍎?', ['apple', 'ant', 'arm'], 'apple', 'apple = 蘋果。', 'apple = the red fruit.'),
        q('🐱 邊個字？', 'Which word matches 🐱?', ['cat', 'cap', 'car'], 'cat', 'cat = 貓。', 'cat = the animal.'),
        q('「大」嘅相反係？', 'The opposite of "big" is…', ['small', 'tall', 'happy'], 'small', 'big ↔ small。', 'big ↔ small.'),
        q('🔵 係邊個顏色？', 'Which colour is 🔵?', ['blue', 'green', 'pink'], 'blue', 'blue = 藍色。', 'blue = the colour of the sky.')
      ],
      'P3-4': [
        q('「非常大」係邊個字？', 'Which word means "very big"?', ['huge', 'tiny', 'slow'], 'huge', 'huge 比 big 更強。', '"huge" is stronger than "big".'),
        q('A person who helps sick people is a ___.', 'A person who helps sick people is a ___.', ['doctor', 'pilot', 'farmer'], 'doctor', 'doctor = 醫生。', 'doctor = a medical helper.'),
        q('「快樂」嘅相反係？', 'The opposite of "happy" is…', ['sad', 'fast', 'bright'], 'sad', 'happy ↔ sad。', 'happy ↔ sad.'),
        q('「買」嘅過去式係？', 'Past tense of "buy" is…', ['bought', 'buy', 'buying'], 'bought', 'buy → bought。', 'buy → bought.')
      ],
      'P5-6': [
        q('decide 嘅名詞係？', 'Noun form of "decide" is…', ['decision', 'deciding', 'decisive'], 'decision', '動詞 → 名詞改字尾。', 'Verb → noun: decide → decision.'),
        q('「足夠」係邊個字？', 'Which word means "as much as needed"?', ['enough', 'almost', 'except'], 'enough', 'enough = 足夠。', '"enough" = sufficient.'),
        q('「環境」係邊個字？', 'Which word means "the natural world around us"?', ['environment', 'entertainment', 'equipment'], 'environment', 'environment = 環境。', '"environment" = surroundings.'),
        q('「建議」嘅動詞係？', 'Which verb means "to suggest"?', ['recommend', 'remember', 'remind'], 'recommend', 'recommend = 推薦／建議。', '"recommend" = to suggest favourably.')
      ],
      'F1-3': [
        q('affect 通常係咩詞性？', '"affect" is usually a…', ['verb', 'noun', 'adjective'], 'verb', 'affect（動詞）／effect（名詞）。', '"affect" is a verb; "effect" is usually a noun.'),
        q('「證據」係邊個字？', 'Which word means "proof"?', ['evidence', 'incident', 'audience'], 'evidence', 'evidence = 證據。', '"evidence" = proof.'),
        q('「不可避免」係邊個字？', 'Which word means "cannot be avoided"?', ['inevitable', 'invisible', 'incredible'], 'inevitable', 'inevitable = 不可避免。', '"inevitable" = unavoidable.'),
        q('「分析」嘅名詞係？', 'Noun form of "analyse" is…', ['analysis', 'analyse', 'analyst'], 'analysis', 'analysis = 分析（名詞）。', '"analysis" is the noun.')
      ]
    },
    prep: {
      'P1-2': [
        q('The cat is ___ the box.（喺入面）', 'The cat is ___ the box. (inside)', ['in', 'on', 'under'], 'in', 'in = 喺入面。', '"in" = inside.'),
        q('The book is ___ the desk.（喺上面）', 'The book is ___ the desk. (on top)', ['on', 'in', 'behind'], 'on', 'on = 接觸住表面。', '"on" = touching a surface.'),
        q('The ball is ___ the chair.（喺下面）', 'The ball is ___ the chair. (below)', ['under', 'above', 'between'], 'under', 'under = 喺下面。', '"under" = below.'),
        q('The dog is ___ the door.（喺前面）', 'The dog is ___ the door. (in front)', ['in front of', 'inside', 'across'], 'in front of', 'in front of = 喺前面。', '"in front of" = ahead of.')
      ],
      'P3-4': [
        q('The shop is ___ the bank.（隔離）', 'The shop is ___ the bank. (beside)', ['next to', 'under', 'through'], 'next to', 'next to = 隔離。', '"next to" = beside.'),
        q('The bird is flying ___ the tree.（上面）', 'The bird is flying ___ the tree. (higher)', ['above', 'below', 'inside'], 'above', 'above = 高過、唔接觸。', '"above" = higher, not touching.'),
        q('The lamp is ___ the two windows.（中間）', 'The lamp is ___ the two windows.', ['between', 'among', 'against'], 'between', '兩樣嘢之間用 between。', 'Two things → "between".'),
        q('We walked ___ the park.（穿過）', 'We walked ___ the park.', ['through', 'over', 'under'], 'through', 'through = 由內穿過。', '"through" = from one side to the other inside.')
      ],
      'P5-6': [
        q('The café is ___ the bank and the library.', 'The café is ___ the bank and the library.', ['between', 'among', 'beside'], 'between', 'A and B 之間用 between。', 'Two named places → "between".'),
        q('The bridge goes ___ the river.', 'The bridge goes ___ the river.', ['over', 'under', 'into'], 'over', '橋喺河上面，用 over。', 'A bridge crosses "over" a river.'),
        q('He sat ___ me during the film.', 'He sat ___ me during the film.', ['beside', 'between', 'among'], 'beside', 'beside = 旁邊。', '"beside" = next to.'),
        q('We arrived ___ 8 o\'clock.', 'We arrived ___ 8 o\'clock.', ['at', 'in', 'on'], 'at', '鐘點用 at。', 'Clock times take "at".')
      ],
      'F1-3': [
        q('We walked ___ the bridge to the other side.', 'We walked ___ the bridge to the other side.', ['across', 'among', 'beneath'], 'across', 'across = 由一邊到另一邊。', '"across" = from one side to the other.'),
        q('___ the heavy rain, the match continued.', '___ the heavy rain, the match continued.', ['Despite', 'Although', 'However'], 'Despite', 'Despite + 名詞；Although + 句子。', '"Despite" + noun; "Although" + clause.'),
        q('The path runs ___ the coastline.', 'The path runs ___ the coastline.', ['along', 'among', 'into'], 'along', 'along = 沿着。', '"along" = following the length of.'),
        q('The hotel is ___ the station.（對面）', 'The hotel is ___ the station. (opposite)', ['opposite', 'between', 'beside'], 'opposite', 'opposite = 對面。', '"opposite" = facing.')
      ]
    },
    rw: {
      'P1-2': [
        q('邊句寫得啱？', 'Which sentence is written correctly?', ['I like cats.', 'i like cats', 'i like cats?'], 'I like cats.', '句首要大寫，陳述句用句點。', 'Start with a capital; statements end with a full stop.'),
        q('Read: "Mimi has a red bag." 個袋係咩色？', 'Read: "Mimi has a red bag." What colour?', ['red', 'blue', 'green'], 'red', 'red = 紅色，文中直接講咗。', '"red" is stated directly in the sentence.'),
        q('故事開頭邊句最好？', 'Which is the best story opening?', ['One sunny day, we went to the park.', 'The end.', 'Because yes.'], 'One sunny day, we went to the park.', '開頭交代時間、人物、地點。', 'A good opening sets time, people and place.'),
        q('陳述句尾通常用乜？', 'A statement usually ends with a…', ['full stop', 'no mark', 'comma'], 'full stop', 'full stop = 句點「.」。', 'A full stop is ".".')
      ],
      'P3-4': [
        q('Read: "Ben feeds his dog before school." 幾時餵狗？', 'Read: "Ben feeds his dog before school." When?', ['before school', 'after school', 'at night'], 'before school', '關鍵字 before school。', 'The key phrase is "before school".'),
        q('first / then / finally 用嚟…', 'first / then / finally are used to…', ['show order', 'show colour', 'show size'], 'show order', '連接詞顯示次序。', 'These linkers show sequence.'),
        q('邊句係完整句子？', 'Which is a complete sentence?', ['The bird sings.', 'Sings loudly.', 'Because the bird.'], 'The bird sings.', '完整句子要有主語＋動詞。', 'A complete sentence needs a subject and a verb.'),
        q('想寫原因，用邊個連接詞？', 'Which linker gives a reason?', ['because', 'but', 'then'], 'because', 'because = 因為。', '"because" introduces a reason.')
      ],
      'P5-6': [
        q('寫作主題句應該放邊？', 'Where should a topic sentence go?', ['at the start', 'at the very end', 'nowhere'], 'at the start', '段首主題句帶住全段。', 'A topic sentence leads the paragraph.'),
        q('Read: "Although it rained, the picnic went on." 結果係？', 'Read: "Although it rained, the picnic went on." What happened?', ['The picnic continued', 'The picnic stopped', 'It snowed'], 'The picnic continued', 'went on = 繼續。', '"went on" means continued.'),
        q('"however" 表示乜？', '"however" shows…', ['contrast', 'addition', 'time order'], 'contrast', 'however 帶出轉折／對比。', '"however" signals contrast.'),
        q('支持論點最好用？', 'Best way to support a point?', ['examples', 'random words', 'only adjectives'], 'examples', '具體例子最有說服力。', 'Concrete examples are the strongest support.')
      ],
      'F1-3': [
        q('A topic sentence should be…', 'A topic sentence should be…', ['clear and focused', 'very long', 'a list of quotes'], 'clear and focused', '主題句要清楚、集中一個重點。', 'It should be clear and focused on one idea.'),
        q('"The policy was controversial; ___, it passed."', '"The policy was controversial; ___, it passed."', ['nevertheless', 'therefore', 'for example'], 'nevertheless', 'nevertheless 表讓步轉折。', '"nevertheless" signals concession.'),
        q('An inference question asks you to…', 'An inference question asks you to…', ['read between the lines', 'copy one word', 'count paragraphs'], 'read between the lines', '推論題要結合線索。', 'Inference means combining clues.'),
        q('Which is better evidence?', 'Which is better evidence?', ['a relevant example', 'a repeated opinion', 'a long adjective'], 'a relevant example', '相關具體例子先係證據。', 'Relevant, concrete examples count as evidence.')
      ]
    }
  };

  var FOCUS = {
    grammar: {
      'P1-2': { z: 'is / am / are、a / an 同簡單句', e: 'is / am / are, a / an and simple sentences', p: '先講一句生活例句，再問小朋友「邊個字揀得啱」，唔好一開始就講規則名。', pe: 'Start with one everyday sentence, then ask which word fits; skip grammar terminology at first.' },
      'P3-4': { z: '第三人稱單數、there be 同基本時式', e: 'third-person -s, there be and basic tenses', p: '請小朋友把主語圈起嚟，再對照動詞變化；錯一次就即時用另一句示範。', pe: 'Ask your child to circle the subject, then compare verb forms; redo with a fresh sentence after a mistake.' },
      'P5-6': { z: '現在完成式、條件句同被動式', e: 'present perfect, conditionals and passive voice', p: '用時間線協助理解（already / since / if），鼓勵小朋友自己改寫一句。', pe: 'Use a timeline for already / since / if, then ask your child to rewrite one sentence.' },
      'F1-3': { z: '關係子句、倒裝同動詞搭配', e: 'relative clauses, inversion and verb patterns', p: '先問「句子想強調乜」，再比較兩個選項；着重語境而唔係死背。', pe: 'Ask what the sentence emphasises, then compare two options; focus on context rather than memorising.' }
    },
    words: {
      'P1-2': { z: '圖卡生字、顏色同相反詞', e: 'picture words, colours and opposites', p: '用實物或圖卡，認 → 讀 → 串，三步各 30 秒就夠。', pe: 'Use real objects or flashcards: recognise → say → spell, 30 seconds per step.' },
      'P3-4': { z: '近義程度、職業同不規則過去式', e: 'word strength, jobs and irregular past forms', p: '請小朋友用生字造一句關於自己嘅句子，記得會比抄寫深。', pe: 'Ask for one personal sentence with the new word — recall beats copying.' },
      'P5-6': { z: '詞性轉換、易混字同學術詞', e: 'word families, confusable words and academic vocabulary', p: '一列寫動詞、一列寫名詞，讓小朋友自己搵字尾規律。', pe: 'Make two columns (verb / noun) and let your child spot the ending pattern.' },
      'F1-3': { z: '詞性辨析、高階形容詞同抽象名詞', e: 'parts of speech, advanced adjectives and abstract nouns', p: '要求小朋友用目標字寫一句有轉折嘅句子，檢查語境係咪合理。', pe: 'Ask for a sentence with a contrast using the target word; check the context, not just the spelling.' }
    },
    prep: {
      'P1-2': { z: 'in / on / under 三種基本位置', e: 'in / on / under — three basic positions', p: '拎一隻玩具同一個盒，邊擺邊講英文，身體記憶最有效。', pe: 'Move a toy and a box while saying the English word — physical memory works best.' },
      'P3-4': { z: 'next to / above / between / through', e: 'next to / above / between / through', p: '畫一張簡單地圖，請小朋友用英文講物件位置，家長照住摆。', pe: 'Draw a small map, let your child describe positions and place the objects accordingly.' },
      'P5-6': { z: 'between / over / beside 同時間介詞 at', e: 'between / over / beside and time preposition "at"', p: '比較「位置介詞」同「時間介詞」，避免一見到 at 就當地點。', pe: 'Compare place and time prepositions so "at" is not always read as a location.' },
      'F1-3': { z: 'across / despite / along / opposite', e: 'across / despite / along / opposite', p: '提醒 despite 後面接名詞而 although 接句子；用兩個例句對照。', pe: 'Contrast "despite + noun" with "although + clause" using two example sentences.' }
    },
    rw: {
      'P1-2': { z: '句子大寫、句點同短文關鍵字', e: 'capitals, full stops and key words in short texts', p: '讀完一句，請小朋友指出「邊個字話你知答案」，唔使全篇翻譯。', pe: 'After reading, ask which word gives the answer — no need to translate everything.' },
      'P3-4': { z: '排序連接詞、完整句子同原因句', e: 'sequence linkers, complete sentences and because-clauses', p: '用 first / then / finally 講今日做過嘅三件事，再寫低一句。', pe: 'Say three things you did today with first / then / finally, then write one sentence.' },
      'P5-6': { z: '主題句、轉折詞同例子支援', e: 'topic sentences, contrast linkers and supporting examples', p: '一段只練一個重點：主題句 + 兩個例子，別貪心寫太長。', pe: 'One idea per paragraph: a topic sentence plus two examples — keep it short.' },
      'F1-3': { z: '推論、讓步轉折同論證證據', e: 'inference, concession and evidence in arguments', p: '問「作者點解咁講？邊句支持？」訓練由線索推到結論。', pe: 'Ask "why does the writer say this? which line supports it?" to practise clue → conclusion.' }
    }
  };
  var PRACTICE = [
    ['揀啱答案', 'pick the right answer'], ['填充補句', 'fill the blank'],
    ['改錯句子', 'fix the sentence'], ['配對演練', 'matching drill']
  ];
  var READSTEP = [
    ['讀短句搵重點', 'read short texts for key words'],
    ['排好句子次序', 'put sentences in order'],
    ['寫一句清楚嘅英文', 'write one clear English sentence']
  ];
  var BOSS = [
    ['混合題大魔王', 'mixed-question boss'], ['限時挑戰', 'timed challenge'],
    ['終極閱讀關', 'final reading boss'], ['四合一總測', 'four-skill final']
  ];
  var MISSIONS = [
    ['星章巡邏隊', 'STAR PATROL'], ['雲階遠征', 'CLOUD EXPEDITION'],
    ['字母尋寶', 'ALPHABET TREASURE'], ['彩虹橋任務', 'RAINBOW BRIDGE QUEST'],
    ['浮島護衛隊', 'ISLE GUARDIANS']
  ];

  /* ---------- state ---------- */
  var view = 'guide';
  var quiz = null;
  var route = null;
  var demo = { lv: 1, xp: 0, stars: 0 };
  var autoTimer = null;

  function makeRoute() {
    var p = getPrefs(), f = FOCUS[p.topic][bandOf(p.grade)];
    route = {
      f: f, practice: pick(PRACTICE), read: pick(READSTEP),
      boss: pick(BOSS), mission: pick(MISSIONS)
    };
  }
  function questionSet(n, levelMode, forView) {
    var p = getPrefs();
    var pool = shuffle(BANK[p.topic][bandOf(p.grade)]);
    return {
      view: forView, levelMode: !!levelMode, i: 0, correct: 0, xp: 0,
      answered: false, chosen: -1, done: false,
      list: pool.slice(0, n || 3).map(function (item) {
        return { z: item.z, e: item.e, opts: shuffle(item.opts), a: item.a, tz: item.tz, te: item.te };
      })
    };
  }
  function reroll() { quiz = null; makeRoute(); }

  /* ---------- overlay ---------- */
  var ov = document.createElement('div');
  ov.className = 'bklab-ov hide';
  ov.innerHTML =
    '<div class="bklab-shell">' +
      '<div class="bklab-head">' +
        '<div><div class="bklab-kick">LEARNING LAB · ' + esc(T('家長講解 × 學生試玩', 'PARENT GUIDE × STUDENT DEMO')) + '</div>' +
        '<h2 id="bkLabTitle"></h2></div>' +
        '<button type="button" class="bklab-close" aria-label="Close">×</button>' +
      '</div>' +
      '<div class="bklab-tabs">' +
        '<button type="button" data-view="guide">🗺️ ' + esc(T('闖關解說＋試玩', 'ROUTE GUIDE + DEMO')) + '</button>' +
        '<button type="button" data-view="progress">📊 ' + esc(T('成長圖表試玩', 'PROGRESS DEMO')) + '</button>' +
      '</div>' +
      '<div class="bklab-body"></div>' +
    '</div>';
  document.body.appendChild(ov);
  var body = ov.querySelector('.bklab-body');

  function controlsHTML() {
    var p = getPrefs();
    var gh = GRADES.map(function (g) {
      return '<option value="' + esc(g) + '"' + (g === p.grade ? ' selected' : '') + '>' + esc(g) + '</option>';
    }).join('');
    var th = TOPICS.map(function (t) {
      return '<option value="' + esc(t.k) + '"' + (t.k === p.topic ? ' selected' : '') + '>' +
        esc(EN ? (t.en || t.zh) : (t.zh || t.en)) + '</option>';
    }).join('');
    return '<div class="bklab-controls">' +
      '<label>' + esc(T('年級 GRADE', 'GRADE')) + '<select data-ctl="grade">' + gh + '</select></label>' +
      '<label>' + esc(T('想做嘅課題 TOPIC', 'TOPIC TO PRACTISE')) + '<select data-ctl="topic">' + th + '</select></label>' +
      '<div class="bklab-role"><button type="button" data-role="parent" class="' + (p.role === 'parent' ? 'on' : '') + '">👨‍👩‍👧 '
        + esc(T('家長', 'PARENT')) + '</button><button type="button" data-role="student" class="' + (p.role === 'student' ? 'on' : '') + '">🧒 '
        + esc(T('學生', 'STUDENT')) + '</button></div>' +
      '<button type="button" class="bklab-btn ghost" data-act="shuffle">🎲 ' + esc(T('隨機年級＋課題', 'RANDOM GRADE + TOPIC')) + '</button>' +
      '<button type="button" class="bklab-btn ghost" data-act="reroll">🔄 ' + esc(T('換一組題目', 'NEW QUESTION SET')) + '</button>' +
      '</div>';
  }
  function quizHTML() {
    if (!quiz || quiz.view !== view) return '';
    var p = getPrefs();
    if (quiz.done) {
      return '<div class="bklab-card bklab-quiz"><div class="bklab-kick">TRIAL COMPLETE</div>' +
        '<h3>🏁 ' + esc(T('試玩完成！', 'Trial complete!')) + '</h3>' +
        '<p class="bklab-bigscore">' + esc(T('答啱 ', 'Correct: ')) + quiz.correct + '/' + quiz.list.length +
        ' · ⭐ ' + quiz.correct + ' · XP +' + quiz.xp + '</p>' +
        '<p>' + esc(T('課題：', 'Topic: ') + topicLabel(p.topic) + T('　年級：', '  Grade: ') + p.grade) + '</p>' +
        '<div class="bklab-actions">' +
        '<button type="button" class="bklab-btn primary" data-act="startQuiz">🔁 ' + esc(T('再玩一組（題目唔同）', 'PLAY AGAIN (NEW QUESTIONS)')) + '</button>' +
        '<button type="button" class="bklab-btn" data-view="progress">📊 ' + esc(T('去成長試玩', 'OPEN PROGRESS DEMO')) + '</button>' +
        '</div></div>';
    }
    var item = quiz.list[quiz.i];
    var optsHTML = item.opts.map(function (o, i) {
      var cls = '';
      if (quiz.answered) {
        if (o === item.a) cls = ' ok';
        else if (i === quiz.chosen) cls = ' no';
      }
      return '<button type="button" class="bklab-opt' + cls + '" data-opt="' + i + '">' + esc(o) + '</button>';
    }).join('');
    var feedback = '';
    if (quiz.answered) {
      var right = item.opts[quiz.chosen] === item.a;
      feedback = '<div class="bklab-feedback ' + (right ? 'ok' : 'no') + '">' +
        (right ? '✅ ' : '💡 ') + esc(EN ? item.te : item.tz) + '</div>' +
        '<div class="bklab-actions"><button type="button" class="bklab-btn primary" data-act="nextQ">'
        + esc(quiz.i + 1 >= quiz.list.length ? T('睇結果 ➜', 'SEE RESULTS ➜') : T('下一題 ➜', 'NEXT ➜')) + '</button></div>';
    }
    return '<div class="bklab-card bklab-quiz">' +
      '<div class="bklab-kick">STUDENT TRIAL · ' + esc(T('第 ', 'QUESTION ') ) + (quiz.i + 1) + '/' + quiz.list.length + '</div>' +
      '<h3>' + esc(EN ? item.e : item.z) + '</h3>' +
      '<div class="bklab-opts">' + optsHTML + '</div>' + feedback +
      '<div class="bklab-scoreline">⭐ ' + quiz.correct + ' · XP +' + quiz.xp +
      ' · ' + esc(T('答啱會同步令成長試玩升一關', 'Each correct answer also levels up the progress demo')) + '</div>' +
      '</div>';
  }
  function renderGuide() {
    var p = getPrefs(), f = route.f, tl = topicLabel(p.topic);
    var steps = [
      ['1', T('學', 'LEARN'), EN ? f.e : f.z, '#0f9f82'],
      ['2', T('練', 'PRACTISE'), EN ? route.practice[1] : route.practice[0], '#6d4ae2'],
      ['3', T('讀寫', 'READ / WRITE'), EN ? route.read[1] : route.read[0], '#ff8a4d'],
      ['4', T('打大佬', 'BOSS'), EN ? route.boss[1] : route.boss[0], '#f0566f']
    ];
    var stepsHTML = steps.map(function (s) {
      return '<div class="bklab-step" style="border-color:' + s[3] + '">' +
        '<b style="background:' + s[3] + '">' + esc(s[0]) + '</b>' +
        '<div><strong>' + esc(s[1]) + '</strong><span>' + esc(s[2]) + '</span></div></div>';
    }).join('');
    return controlsHTML() +
      '<div class="bklab-status">🎲 ' + esc(T('今次隨機配搭：', 'This random setup: ') + p.grade + ' · ' + tl
        + T('　任務：', '  Mission: ') + (EN ? route.mission[1] : route.mission[0])) + '</div>' +
      '<div class="bklab-hero">' +
        '<div class="bklab-card' + (p.role === 'parent' ? ' focus' : '') + '">' +
          '<div class="bklab-kick">FOR PARENTS</div><h3>👨‍👩‍👧 ' + esc(T('家長點樣陪練', 'HOW PARENTS CAN HELP')) + '</h3>' +
          '<p>' + esc(T('年級 ', 'Grade ') + p.grade + T(' 嘅 ', ' ') + tl + T(' 重點：', ' focus: ') + (EN ? f.e : f.z)) + '</p>' +
          '<ul class="bklab-bullets"><li>' + esc(EN ? f.pe : f.p) + '</li>' +
          '<li>' + esc(T('先讓小朋友試一題，錯咗先講解；每次 5–8 分鐘就夠。',
            'Let your child try one question first, explain only after a mistake; 5–8 minutes is enough.')) + '</li>' +
          '<li>' + esc(T('撳「🔄 換一組題目」可以即刻換題，唔會重複背答案。',
            'Tap NEW QUESTION SET for fresh questions — memorising answers will not help.')) + '</li></ul>' +
        '</div>' +
        '<div class="bklab-card' + (p.role === 'student' ? ' focus' : '') + '">' +
          '<div class="bklab-kick">FOR STUDENTS</div><h3>🧒 ' + esc(T('學生試玩區', 'STUDENT TRIAL PLAY')) + '</h3>' +
          '<p>' + esc(T('三條隨機題，揀一個答案；答啱有 ⭐ 同 XP，仲會令成長試玩即時升關。答錯會即刻睇到解釋。',
            'Three randomized questions: pick an answer, earn ⭐ and XP, and level up the progress demo. A wrong answer shows the explanation immediately.')) + '</p>' +
          '<div class="bklab-actions"><button type="button" class="bklab-btn primary" data-act="startQuiz">▶ '
          + esc(T('開始試玩', 'START TRIAL PLAY')) + '</button>' +
          '<button type="button" class="bklab-btn" data-view="progress">📊 '
          + esc(T('快速升關試玩', 'QUICK LEVEL-UP DEMO')) + '</button></div>' +
        '</div>' +
      '</div>' +
      '<div class="bklab-card"><div class="bklab-kick">LEARNING PATH</div><h3>🗺️ '
      + esc(T('四步闖關路線（會跟年級同課題改內容）', 'Four-step route (changes with grade and topic)')) + '</h3>' +
      '<div class="bklab-path">' + stepsHTML + '</div></div>' +
      quizHTML() +
      '<div class="bklab-note">💡 ' + esc(T('吳SIR 同屎屎人會喺左下方對話框一路講解；亦可以直接打「我想練 Preposition」或「P5」改設定。',
        'Mr Ng and Poo Pal keep talking in the bottom-left chat box. Type "I want prepositions" or "P5" to change the setup.')) + '</div>';
  }
  function renderProgress() {
    var p = getPrefs(), f = FOCUS[p.topic][bandOf(p.grade)];
    var heights = [34, 54, 74, 96, 118];
    var cols = heights.map(function (h, i) {
      var lv = i + 1, on = lv <= demo.lv;
      return '<div class="bklab-col' + (on ? ' on' : '') + '">' +
        '<div class="bar" style="height:' + (on ? h : 12) + 'px;background:' +
        ['#0f9f82', '#6d4ae2', '#ff8a4d', '#ffc844', '#f0566f'][i] + '"></div>' +
        '<span>L' + lv + '</span></div>';
    }).join('');
    return controlsHTML() +
      '<div class="bklab-status">🎲 ' + esc(T('成長試玩同步設定：', 'Progress demo follows: ') + p.grade + ' · '
        + topicLabel(p.topic) + T('　（試玩唔會改動真正成績）', '  (demo does not change real scores)')) + '</div>' +
      '<div class="bklab-card"><div class="bklab-kick">PARENT EXPLANATION</div>' +
        '<h3>📊 ' + esc(T('家長解說：點樣由 XP 升到 LV', 'PARENT GUIDE: FROM XP TO LV')) + '</h3>' +
        '<p>' + esc(T('答啱一題 → 儲 XP；每關最多 3 粒星；XP 夠就 LV UP 並解鎖下一關。下面嘅 L1–L5 係快速預覽，方便家長一次過解釋「點解要答啱」同「點解要返嚟練」。',
          'A correct answer earns XP; each stage grants up to 3 stars; enough XP means LV UP and a new stage. The L1–L5 preview lets parents explain why accuracy and regular practice matter.')) + '</p>' +
        '<ul class="bklab-bullets"><li>' + esc(T('現在課題：', 'Current topic: ') + (EN ? f.e : f.z)) + '</li>' +
        '<li>' + esc(T('建議：先讓小朋友估吓答啱幾多題會升關，再用試玩驗證。',
          'Tip: ask your child to predict how many correct answers trigger a level-up, then verify with the demo.')) + '</li>' +
        '<li>' + esc(T('所有數值只存喺呢個試玩視窗，關掉就還原，唔會寫入遊戲存檔。',
          'All values live in this demo window only; closing it resets them and the game save is untouched.')) + '</li></ul></div>' +
      '<div class="bklab-card"><div class="bklab-kick">STUDENT DEMO</div>' +
        '<h3>⚡ ' + esc(T('學生試玩：L1 → L5 快速升關', 'STUDENT DEMO: QUICK L1 → L5')) + '</h3>' +
        '<div class="bklab-chart">' + cols + '</div>' +
        '<div class="bklab-stats">LV <b>' + demo.lv + '</b> · XP <b>' + demo.xp + '</b> · ⭐ <b>' + demo.stars + '</b>'
        + ' · ' + esc(T('稱號 ', 'RANK ') + (EN
          ? ['Rookie', 'Adventurer', 'Explorer', 'Pro', 'Master'][demo.lv - 1]
          : ['見習生', '冒險者', '探索者', '高手', '大師'][demo.lv - 1])) + '</div>' +
        '<div class="bklab-actions">' +
          '<button type="button" class="bklab-btn primary" data-act="quickUp">⚡ ' + esc(T('試玩快速升關', 'QUICK LEVEL-UP')) + '</button>' +
          '<button type="button" class="bklab-btn" data-act="autoUp">🚀 ' + esc(T('一鍵試玩到 L5', 'AUTO DEMO TO L5')) + '</button>' +
          '<button type="button" class="bklab-btn" data-act="quizUp">🎯 ' + esc(T('答題升關（隨機題）', 'ANSWER TO LEVEL UP')) + '</button>' +
          '<button type="button" class="bklab-btn ghost" data-act="resetDemo">↺ ' + esc(T('重置試玩', 'RESET DEMO')) + '</button>' +
        '</div></div>' +
      quizHTML() +
      '<div class="bklab-actions"><button type="button" class="bklab-btn" data-view="guide">🗺️ '
      + esc(T('返去睇闖關解說＋試玩', 'BACK TO ROUTE GUIDE + DEMO')) + '</button></div>' +
      '<div class="bklab-note">💡 ' + esc(T('答啱解說頁嘅試玩題，呢條成長柱會同步升高；兩邊用同一個年級同課題。',
        'Correct answers in the guide demo also raise these bars — both views share the same grade and topic.')) + '</div>';
  }
  function render() {
    if (!route) makeRoute();
    ov.querySelector('#bkLabTitle').textContent = view === 'guide'
      ? '🗺️ ' + T('闖關路線 · 講解＋試玩', 'Learning Path · Explain + Try')
      : '📊 ' + T('成長圖表 · 家長解說＋快速升關', 'Progress Graph · Parent Guide + Quick Level-Up');
    Array.prototype.forEach.call(ov.querySelectorAll('[data-view]'), function (b) {
      if (b.parentNode && b.parentNode.classList.contains('bklab-tabs')) b.classList.toggle('on', b.getAttribute('data-view') === view);
    });
    body.innerHTML = view === 'guide' ? renderGuide() : renderProgress();
    body.scrollTop = 0;
  }

  /* ---------- actions ---------- */
  function bumpDemo(quiet) {
    if (demo.lv >= 5) return;
    demo.lv += 1; demo.xp += 40; demo.stars += 1;
    if (!quiet) castEvent('levelUp');
    if (view === 'progress') render();
  }
  function quickUp() {
    if (demo.lv >= 5) {
      castEvent('levelUp');
      render();
      return;
    }
    bumpDemo(false);
    render();
  }
  function autoUp() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    demo.lv = 1; demo.xp = 0; demo.stars = 0;
    render();
    autoTimer = setInterval(function () {
      if (demo.lv >= 5) { clearInterval(autoTimer); autoTimer = null; return; }
      bumpDemo(true);
      render();
      if (demo.lv === 5) castEvent('levelUp');
    }, 430);
  }
  function resetDemo() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    demo.lv = 1; demo.xp = 0; demo.stars = 0;
    quiz = null;
    render();
  }
  function startQuiz(levelMode) {
    quiz = questionSet(3, levelMode, view);
    render();
  }
  function answer(i) {
    if (!quiz || quiz.done || quiz.answered) return;
    var item = quiz.list[quiz.i];
    quiz.chosen = i; quiz.answered = true;
    if (item.opts[i] === item.a) {
      quiz.correct += 1; quiz.xp += 20;
      bumpDemo(quiz.levelMode ? false : true);
      castEvent('quizCorrect');
    } else castEvent('quizWrong');
    render();
  }
  function nextQuestion() {
    if (!quiz) return;
    if (quiz.i + 1 >= quiz.list.length) quiz.done = true;
    else { quiz.i += 1; quiz.answered = false; quiz.chosen = -1; }
    render();
  }
  function open(kind) {
    view = (kind === 'progress') ? 'progress' : 'guide';
    if (!route || !quiz) makeRoute();
    ov.classList.remove('hide');
    render();
    castEvent(view === 'guide' ? 'guideOpen' : 'progressOpen');
  }
  function close() {
    ov.classList.add('hide');
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  /* ---------- events ---------- */
  ov.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!t) return;
    if (t.classList.contains('bklab-close')) { close(); return; }
    if (t.getAttribute('data-view')) { view = t.getAttribute('data-view'); render(); return; }
    if (t.getAttribute('data-role')) { setPrefs({ role: t.getAttribute('data-role') }); render(); return; }
    if (t.dataset.opt !== undefined) { answer(parseInt(t.dataset.opt, 10)); return; }
    var a = t.getAttribute('data-act');
    if (!a) return;
    if (a === 'shuffle') { randomPrefs(); reroll(); render(); return; }
    if (a === 'reroll') { reroll(); render(); return; }
    if (a === 'startQuiz') { startQuiz(false); return; }
    if (a === 'quizUp') { startQuiz(true); return; }
    if (a === 'nextQ') { nextQuestion(); return; }
    if (a === 'quickUp') { quickUp(); return; }
    if (a === 'autoUp') { autoUp(); return; }
    if (a === 'resetDemo') { resetDemo(); return; }
  });
  ov.addEventListener('change', function (e) {
    var s = e.target;
    if (!s || !s.getAttribute || !s.getAttribute('data-ctl')) return;
    var patch = {}; patch[s.getAttribute('data-ctl')] = s.value;
    setPrefs(patch); reroll(); render();
  });
  ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !ov.classList.contains('hide')) close();
  });
  document.addEventListener('bkcast:prefs', function () {
    if (ov.classList.contains('hide')) return;
    reroll(); render();
  });

  window.BKLab = {
    open: open, close: close, render: render,
    state: { demo: demo, quiz: function () { return quiz; } }
  };
}());
