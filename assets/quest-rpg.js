/* quest-rpg.js — 闖關 (single-player quest RPG) + 成長圖表 (growth chart).
 *
 * - Pick a grade (P1–P6, F1–F3) and clear stages: 學字 → 文法 → 閱讀 → 挑戰頭目.
 * - Your own character levels up, changes class at Lv5 and Lv12 (class tree),
 *   becomes 傳說 at Lv20, and learns skills that really work in battle.
 * - Raise a pet: egg → baby → evolved; feed it with coins; it helps in battle.
 * - 成長圖表 shows every level reward, the class tree, skills and stats.
 * All progress is saved in this browser only (localStorage "bkq_rpg_v1").
 * Hooks the homepage cards [data-open="guide"] / [data-open="progress"].
 * No network, no API keys. Original characters and art. */
(function () {
  'use strict';
  if (window.BKQuest) return;

  var SCRIPT = document.currentScript;
  var BASE = SCRIPT && SCRIPT.src ? SCRIPT.src.replace(/[^\/]*$/, '') : 'assets/';
  function ensureQuest3D(cb) {
    if (window.BKQuest3D) { if (cb) cb(window.BKQuest3D); return; }
    var id = 'bk-quest-3d-sc';
    var sc = document.getElementById(id);
    if (!sc) {
      sc = document.createElement('script');
      sc.id = id;
      sc.src = BASE + 'quest-3d.js';
      sc.async = false;
      (document.head || document.body).appendChild(sc);
    }
    if (cb) {
      sc.addEventListener('load', function () { if (window.BKQuest3D) cb(window.BKQuest3D); }, { once: true });
    }
  }
  ensureQuest3D();
  // All 13 hero classes, 7 pet forms, 11 stage monsters, 9 grade bosses & guide crew have dedicated clay-3D JPEGs.
  var ART_FALLBACK = {};
  function img(n) { return BASE + 'quest/' + (ART_FALLBACK[n] || n) + '.jpg" data-a="' + n; }
  var MOB_IMGS = {
    '🟢': 'mob_slime', '💩': 'mob_poo', '🐛': 'mob_bug', '🪲': 'mob_bug', '🐌': 'mob_snail',
    '🦂': 'mob_scorpion', '🐍': 'mob_snake', '🦀': 'mob_crab',
    '👻': 'mob_ghost', '🦉': 'mob_owl', '🐺': 'mob_wolf', '🦊': 'mob_fox'
  };
  function bossImgKey(gid) { return 'boss_' + String(gid || 'p1').toLowerCase(); }
  function mobImgKey(em) { return MOB_IMGS[em] || 'mob_slime'; }
  var EN = false;
  try { EN = localStorage.getItem('site_lang') === 'en'; } catch (e) {}
  function T(zh, en) { return EN ? en : zh; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, n) { return shuffle(a).slice(0, n); }

  /* =====================================================================
   * CLASSES & SKILLS
   * ===================================================================== */
  var SKILLS = {
    hint:     { e: '💡', zh: '提示', en: 'Hint', type: 'active', uses: 1, d: ['刪走 1 個錯的答案', 'Remove 1 wrong answer'] },
    smash:    { e: '💥', zh: '重擊', en: 'Smash', type: 'active', uses: 1, d: ['下一題答對，傷害 x2', 'Next correct answer deals x2 damage'] },
    combo:    { e: '⚔️', zh: '連擊', en: 'Combo', type: 'passive', d: ['連續答對 3 題或以上，XP +50%', '3+ correct in a row: +50% XP'] },
    fireball: { e: '🔥', zh: '火球', en: 'Fireball', type: 'active', uses: 1, d: ['刪走 2 個錯的答案', 'Remove 2 wrong answers'] },
    wisdom:   { e: '📘', zh: '博學', en: 'Wisdom', type: 'passive', d: ['所有 XP +15%', '+15% XP'] },
    heal:     { e: '💚', zh: '治療', en: 'Heal', type: 'active', uses: 1, d: ['回復 1 顆心', 'Restore 1 heart'] },
    bless:    { e: '🙏', zh: '祝福', en: 'Blessing', type: 'passive', d: ['寵物 XP +30%', 'Pet XP +30%'] },
    shield:   { e: '🛡️', zh: '盾牌', en: 'Shield', type: 'passive', d: ['每關第 1 次答錯不扣心', 'First mistake each stage costs no heart'] },
    charge:   { e: '🐎', zh: '衝鋒', en: 'Charge', type: 'active', uses: 1, d: ['跳過 1 題，當答對（沒有 XP）', 'Skip 1 question as correct (no XP)'] },
    slash:    { e: '⚡', zh: '一閃', en: 'Flash Slash', type: 'active', uses: 1, d: ['下一題答對，傷害 x3', 'Next correct answer deals x3 damage'] },
    rage:     { e: '😤', zh: '狂怒', en: 'Rage', type: 'passive', d: ['剩 1 顆心時，傷害和 XP x2', 'At 1 heart: x2 damage and XP'] },
    timestop: { e: '⏳', zh: '時間停止', en: 'Time Stop', type: 'active', uses: 1, d: ['今題多 15 秒', '+15 seconds on this question'] },
    starluck: { e: '🌟', zh: '星運', en: 'Star Luck', type: 'passive', d: ['金幣 x2', 'x2 coins'] },
    revive:   { e: '✨', zh: '復活', en: 'Revive', type: 'passive', d: ['每關 1 次：沒有完心時以 1 顆心復活', 'Once per stage: revive with 1 heart'] },
    nature:   { e: '🌿', zh: '自然之友', en: 'Nature Friend', type: 'passive', d: ['寵物 XP x2，餵食半價', 'Pet XP x2, food half price'] },
    breath:   { e: '🐉', zh: '龍息', en: 'Dragon Breath', type: 'active', uses: 1, d: ['即時對敵人造成 3 點傷害', 'Deal 3 damage instantly'] },
    holy:     { e: '🔰', zh: '聖盾', en: 'Holy Shield', type: 'passive', d: ['每關頭 2 次答錯不扣心', 'First 2 mistakes each stage cost no heart'] },
    legend:   { e: '👑', zh: '傳說之力', en: 'Legend Power', type: 'passive', d: ['所有主動技能每關多用 1 次', 'All active skills +1 use per stage'] }
  };

  // tier 0 → 1 (Lv5) → 2 (Lv12) → 傳說 (Lv20)
  var CLASSES = {
    apprentice:  { tier: 0, zh: '見習冒險者', en: 'Apprentice', img: 'apprentice', color: '#b8a27a', next: ['sword', 'mage', 'cleric', 'knight'], skills: ['hint'], hp: 3, grow: [3, 3, 3, 3], role: ['萬事起頭，什麼都學少少', 'A little of everything'] },
    sword:       { tier: 1, zh: '劍士', en: 'Swordsman', img: 'sword', color: '#8b6cf0', from: 'apprentice', next: ['blademaster', 'berserker'], skills: ['smash', 'combo'], hp: 3, grow: [3, 5, 3, 2], role: ['攻擊型：連續答對就愈打愈勁', 'Attacker: streaks make you stronger'] },
    mage:        { tier: 1, zh: '魔法師', en: 'Mage', img: 'mage', color: '#b05cf0', from: 'apprentice', next: ['archmage', 'starsage'], skills: ['fireball', 'wisdom'], hp: 3, grow: [2, 2, 2, 6], role: ['智慧型：刪走錯答案，XP 多一點', 'Smart: remove wrong answers, more XP'] },
    cleric:      { tier: 1, zh: '牧師', en: 'Cleric', img: 'cleric', color: '#3fbf9a', from: 'apprentice', next: ['saint', 'druid'], skills: ['heal', 'bless'], hp: 3, grow: [5, 2, 3, 4], role: ['守護型：會回血，寵物大得快', 'Support: heals, pets grow faster'] },
    knight:      { tier: 1, zh: '騎士', en: 'Knight', img: 'knight', color: '#4c9be8', from: 'apprentice', next: ['dragonrider', 'paladin'], skills: ['shield', 'charge'], hp: 4, grow: [4, 3, 5, 2], role: ['防守型：答錯都不怕', 'Defender: mistakes hurt less'] },
    blademaster: { tier: 2, zh: '劍聖', en: 'Blade Master', img: 'blademaster', color: '#7a5af0', from: 'sword', skills: ['slash'], hp: 3, grow: [3, 7, 3, 2], role: ['一刀定勝負', 'One perfect strike'] },
    berserker:   { tier: 2, zh: '狂戰士', en: 'Berserker', img: 'berserker', color: '#f08a3c', from: 'sword', skills: ['rage'], hp: 4, grow: [5, 6, 2, 1], role: ['愈危險愈勁', 'Stronger when in danger'] },
    archmage:    { tier: 2, zh: '大魔導師', en: 'Archmage', img: 'archmage', color: '#8a46d8', from: 'mage', skills: ['timestop'], hp: 3, grow: [2, 2, 2, 8], role: ['控制時間', 'Controls time'] },
    starsage:    { tier: 2, zh: '星詠者', en: 'Star Sage', img: 'starsage', color: '#3b4fb8', from: 'mage', skills: ['starluck'], hp: 3, grow: [3, 2, 3, 7], role: ['星星和金幣大豐收', 'Rich in stars and coins'] },
    saint:       { tier: 2, zh: '聖者', en: 'Saint', img: 'saint', color: '#e0b84a', from: 'cleric', skills: ['revive'], hp: 4, grow: [6, 2, 4, 5], role: ['跌倒都可以再重新站起來', 'Always gets back up'] },
    druid:       { tier: 2, zh: '森林祭司', en: 'Druid', img: 'druid', color: '#4fae5a', from: 'cleric', skills: ['nature'], hp: 3, grow: [5, 3, 3, 5], role: ['寵物最好的朋友', "A pet's best friend"] },
    dragonrider: { tier: 2, zh: '飛龍騎士', en: 'Dragon Rider', img: 'dragonrider', color: '#2fa7a0', from: 'knight', skills: ['breath'], hp: 4, grow: [4, 6, 4, 2], role: ['騎龍噴火挑戰頭目', 'Rides a dragon to beat bosses'] },
    paladin:     { tier: 2, zh: '聖騎士', en: 'Paladin', img: 'paladin', color: '#d9a640', from: 'knight', skills: ['holy'], hp: 5, grow: [5, 3, 7, 2], role: ['最強防守', 'The strongest defence'] }
  };
  var TIER_LV = [1, 5, 12];
  var LEGEND_LV = 20, MAX_LV = 30;

  function clsName(id, legend) { var c = CLASSES[id]; return (legend ? T('傳說·', 'Legend ') : '') + T(c.zh, c.en); }
  function pathOf(id) { var p = []; while (id) { p.unshift(id); id = CLASSES[id].from; } return p; }
  function skillsOf(p) {
    var s = [];
    pathOf(p.cls).forEach(function (c) { s = s.concat(CLASSES[c].skills); });
    if (p.lv >= LEGEND_LV) s.push('legend');
    return s;
  }
  function has(p, sk) { return skillsOf(p).indexOf(sk) >= 0; }
  function statsOf(p) {
    var st = [10, 5, 5, 5], path = pathOf(p.cls), lv = 1;
    for (lv = 2; lv <= p.lv; lv++) {
      var c = path[0];
      for (var t = path.length - 1; t >= 0; t--) if (lv >= TIER_LV[CLASSES[path[t]].tier]) { c = path[t]; break; }
      var g = CLASSES[c].grow;
      for (var k = 0; k < 4; k++) st[k] += g[k];
    }
    return { hp: st[0], atk: st[1], def: st[2], mag: st[3] };
  }
  function maxHearts(p) { return CLASSES[p.cls].hp + (p.lv >= 10 ? 1 : 0) + (p.lv >= LEGEND_LV ? 1 : 0); }
  function xpNeed(lv) { return 20 + lv * 12; }

  /* =====================================================================
   * PETS
   * ===================================================================== */
  var PETS = {
    dragon: { zh: '火龍', en: 'Fire Dragon', elem: '🔥', imgs: ['pet_egg', 'pet_dragon1', 'pet_dragon2', 'pet_dragon2'], names: [['神秘蛋', 'Mystery Egg'], ['火蜥仔', 'Fire Lizard'], ['小火龍', 'Young Dragon'], ['烈焰聖龍', 'Blaze Dragon']], bonus: ['對敵人傷害 +1（每 3 題）', '+1 damage every 3 answers'] },
    bird:   { zh: '星鳥', en: 'Star Bird', elem: '✨', imgs: ['pet_egg', 'pet_bird1', 'pet_bird2', 'pet_bird2'], names: [['神秘蛋', 'Mystery Egg'], ['藍雀仔', 'Blue Chick'], ['星光鳳', 'Star Phoenix'], ['天穹神凰', 'Celestial Phoenix']], bonus: ['XP +10%（進化後 +20%）', '+10% XP (+20% evolved)'] },
    cat:    { zh: '獅貓', en: 'Lion Cat', elem: '⚡', imgs: ['pet_egg', 'pet_cat1', 'pet_cat2', 'pet_cat2'], names: [['神秘蛋', 'Mystery Egg'], ['奶貓仔', 'Kitten'], ['小獅王', 'Lion Cub'], ['黃金聖獅', 'Golden Leo']], bonus: ['金幣 +20%（進化後 +40%）', '+20% coins (+40% evolved)'] },
    fox:    { zh: '火焰狐', en: 'Flame Fox', elem: '🔥', wild: true, mob: '🦊', imgs: ['pet_egg', 'mob_fox', 'mob_fox', 'mob_fox'], names: [['星靈蛋', 'Star Egg'], ['小火狐', 'Fox Kit'], ['赤焰靈狐', 'Blaze Fox'], ['九尾星狐', 'Astral Nine-Tails']], bonus: ['連擊 XP +15% · 火系協同', '+15% Streak XP · Flame Assist'] },
    owl:    { zh: '博學梟', en: 'Scholar Owl', elem: '🌿', wild: true, mob: '🦉', imgs: ['pet_egg', 'mob_owl', 'mob_owl', 'mob_owl'], names: [['星靈蛋', 'Star Egg'], ['圓圓梟', 'Owlet'], ['智者貓頭鷹', 'Sage Owl'], ['星辰大賢梟', 'Starlight Arch-Owl']], bonus: ['閱讀／文法 XP +20%', '+20% Reading & Grammar XP'] },
    wolf:   { zh: '疾風狼', en: 'Gale Wolf', elem: '❄️', wild: true, mob: '🐺', imgs: ['pet_egg', 'mob_wolf', 'mob_wolf', 'mob_wolf'], names: [['星靈蛋', 'Star Egg'], ['蒼狼仔', 'Wolf Pup'], ['疾風銀狼', 'Silver Wolf'], ['極光狼王', 'Aurora Fenrir']], bonus: ['暴擊傷害 +1 · 速度加成', '+1 Crit Damage · Gale Speed'] },
    slime:  { zh: '翡翠萊姆', en: 'Jade Slime', elem: '🌿', wild: true, mob: '🟢', imgs: ['pet_egg', 'mob_slime', 'mob_slime', 'mob_slime'], names: [['星靈蛋', 'Star Egg'], ['綠果凍', 'Jelly Drop'], ['翡翠史萊姆', 'Jade Slime'], ['皇冠史萊姆王', 'King Emerald Slime']], bonus: ['過關額外回復 ❤️ · 親密 +25%', 'Extra ❤️ heal · +25% Bond'] },
    ghost:  { zh: '星夜靈', en: 'Starlight Wisp', elem: '🌙', wild: true, mob: '👻', imgs: ['pet_egg', 'mob_ghost', 'mob_ghost', 'mob_ghost'], names: [['星靈蛋', 'Star Egg'], ['小星魂', 'Mini Wisp'], ['幻夜小精靈', 'Night Spirit'], ['月影星君', 'Lunar Phantom']], bonus: ['首題答錯免傷護盾 · XP +12%', '1st Mistake Shield · +12% XP'] },
    crab:   { zh: '珊瑚蟹', en: 'Coral Crab', elem: '💧', wild: true, mob: '🦀', imgs: ['pet_egg', 'mob_crab', 'mob_crab', 'mob_crab'], names: [['星靈蛋', 'Star Egg'], ['泡泡蟹', 'Bubble Crab'], ['紅珊瑚甲蟹', 'Coral General'], ['深海晶甲王', 'Ocean Fortress']], bonus: ['金幣 +25% · 硬甲守護', '+25% Coins · Coral Armor'] },
    snail:  { zh: '寶石蝸', en: 'Gem Snail', elem: '💧', wild: true, mob: '🐌', imgs: ['pet_egg', 'mob_snail', 'mob_snail', 'mob_snail'], names: [['星靈蛋', 'Star Egg'], ['露珠蝸', 'Dew Snail'], ['彩晶蝸牛', 'Crystal Snail'], ['星鑽螺旋王', 'Diamond Helix']], bonus: ['金幣 +30% · 尋寶加成', '+30% Coins · Treasure Finder'] },
    beetle: { zh: '紫晶甲蟲', en: 'Purple Beetle', elem: '🔮', wild: true, mob: '🪲', imgs: ['pet_egg', 'mob_bug', 'mob_bug', 'mob_bug'], names: [['星靈蛋', 'Star Egg'], ['圓圓紫蟲', 'Purple Grub'], ['紫晶甲蟲', 'Amethyst Beetle'], ['皇家星鎧蟲王', 'Royal Star-Beetle']], bonus: ['串字／口語傷害 +1 · 硬殼護甲', '+1 Write/Speak Dmg · Shell Guard'] },
    poo:    { zh: '泥泥仔', en: 'Choco Pal', elem: '🌍', wild: true, mob: '💩', imgs: ['pet_egg', 'mob_poo', 'mob_poo', 'mob_poo'], names: [['星靈蛋', 'Star Egg'], ['開心泥泥', 'Happy Muddy'], ['朱古力泥怪', 'Choco Buddy'], ['黃金幸運泥王', 'Golden Lucky King']], bonus: ['幸運金幣 +35% · 搞笑打氣', '+35% Lucky Coins · Cheer Boost'] }
  };
  var PET_HATCH = 2, PET_EVOLVE = 6, PET_AWAKEN = 9, PET_MAX = 12;
  function petStage(pet) { return !pet ? 0 : pet.lv >= PET_AWAKEN ? 3 : pet.lv >= PET_EVOLVE ? 2 : pet.lv >= PET_HATCH ? 1 : 0; }
  function petNeed(lv) { return 25 + lv * 10; }
  function petName(pet) { var s = PETS[pet.sp] || PETS.dragon, st = petStage(pet); return pet.nick || T(s.names[st][0], s.names[st][1]); }

  /* =====================================================================
   * GRADES & QUESTIONS
   * ===================================================================== */
  var GRADES = [
    { id: 'P1', zh: '小一', boss: ['泡泡青蛙王', 'Bubble Frog King'], be: '🐸', tip: ['顏色、動物、家人、簡單句子', 'Colours, animals, family, simple sentences'],
      words: 'apple 蘋果|ball 球|cat 貓|dog 狗|egg 雞蛋|fish 魚|red 紅色|blue 藍色|book 書|pen 筆|mother 媽媽|father 爸爸|happy 開心|big 大|small 小|bird 小鳥',
      gram: [['This ___ a cat.', 'is', 'are', 'am', 'be'], ['I ___ a boy.', 'am', 'is', 'are', 'be'], ['___ apple', 'an', 'a', 'two', 'the'], ['They ___ my friends.', 'are', 'is', 'am', 'be'], ['I have two ___.', 'pens', 'pen', 'penes', 'a pen'], ['___ is your name?', 'What', 'Who', 'Where', 'How'], ['She ___ happy.', 'is', 'are', 'am', 'have'], ['I ___ a dog.', 'have', 'has', 'am', 'is']],
      read: [['Tom has a red ball. He plays with his dog in the park. The dog is big and brown.', [['What colour is the ball?', 'Red', 'Blue', 'Brown', 'Green'], ['Who does Tom play with?', 'His dog', 'His cat', 'His mother', 'His bird'], ['Where do they play?', 'In the park', 'At school', 'At home', 'In the kitchen']]],
             ['I am May. I am six. I like apples. My mother likes fish.', [['How old is May?', 'Six', 'Five', 'Seven', 'Eight'], ['What does May like?', 'Apples', 'Fish', 'Eggs', 'Milk'], ['Who likes fish?', 'Her mother', 'Her father', 'May', 'Her cat']]]] },
    { id: 'P2', zh: '小二', boss: ['雲朵怪', 'Cloud Monster'], be: '☁️', tip: ['學校、食物、天氣、現在式', 'School, food, weather, present tense'],
      words: 'bus 巴士|chair 椅|school 學校|teacher 老師|rabbit 兔子|banana 香蕉|milk 牛奶|kitchen 廚房|park 公園|sing 唱歌|dance 跳舞|swim 游泳|rainy 下雨的|sunny 晴朗的|sister 姊妹|brother 兄弟',
      gram: [['He ___ to school by bus.', 'goes', 'go', 'going', 'gone'], ['There ___ three rabbits.', 'are', 'is', 'am', 'be'], ['I like ___ bananas.', 'eating', 'eat', 'eats', 'ate'], ['It is ___ today. Take an umbrella.', 'rainy', 'sunny', 'hot', 'happy'], ['My sister can ___.', 'dance', 'dances', 'dancing', 'danced'], ['___ is the cat? It is under the chair.', 'Where', 'What', 'Who', 'When'], ['We ___ milk every day.', 'drink', 'drinks', 'drinking', 'drank'], ['The book is ___ the table.', 'on', 'at', 'to', 'of']],
      read: [['It is sunny today. Ann and her brother go to the park. Ann sings and her brother swims in the pool.', [['How is the weather?', 'Sunny', 'Rainy', 'Windy', 'Cold'], ['What does Ann do?', 'She sings', 'She swims', 'She dances', 'She reads'], ['Who swims?', 'Her brother', 'Ann', 'Her sister', 'Her teacher']]],
             ['Miss Lee is my teacher. She is tall. She has a black bag. She likes bananas.', [['Who is Miss Lee?', 'A teacher', 'A doctor', 'A student', 'A mother'], ['What colour is her bag?', 'Black', 'Red', 'White', 'Pink'], ['What does she like?', 'Bananas', 'Apples', 'Milk', 'Fish']]]] },
    { id: 'P3', zh: '小三', boss: ['功課史萊姆', 'Homework Slime'], be: '🟢', tip: ['職業、時間、日子、過去式入門', 'Jobs, time, days, simple past'],
      words: 'library 圖書館|playground 操場|breakfast 早餐|hungry 肚子餓|thirsty 口渴|Monday 星期一|January 一月|doctor 醫生|nurse 護士|firefighter 消防員|umbrella 雨傘|birthday 生日|vegetable 蔬菜|homework 功課|weekend 週末|cousin 表親',
      gram: [['I ___ to the library yesterday.', 'went', 'go', 'goes', 'going'], ['She is ___. She wants some water.', 'thirsty', 'hungry', 'tired', 'happy'], ['My birthday is ___ January.', 'in', 'on', 'at', 'to'], ['We have English ___ Monday.', 'on', 'in', 'at', 'by'], ['A ___ helps sick people.', 'doctor', 'firefighter', 'driver', 'cook'], ['___ you do your homework?', 'Did', 'Do', 'Does', 'Are'], ['He ___ breakfast at seven.', 'has', 'have', 'having', 'is'], ['How ___ apples are there?', 'many', 'much', 'old', 'long']],
      read: [['Last Saturday was Ben\'s birthday. His cousin came to his home. They ate a big cake and played in the playground.', [['When was Ben\'s birthday?', 'Last Saturday', 'Last Monday', 'Today', 'Next week'], ['Who came to his home?', 'His cousin', 'His teacher', 'His doctor', 'His nurse'], ['What did they eat?', 'A cake', 'Vegetables', 'Noodles', 'Fish']]],
             ['Kelly is hungry. She goes to the kitchen. She makes a sandwich with eggs and vegetables. Then she drinks some juice.', [['How does Kelly feel?', 'Hungry', 'Thirsty', 'Sad', 'Sleepy'], ['What does she make?', 'A sandwich', 'A cake', 'Soup', 'Rice'], ['What does she drink?', 'Juice', 'Milk', 'Tea', 'Water']]]] },
    { id: 'P4', zh: '小四', boss: ['節日燈籠妖', 'Lantern Spirit'], be: '🏮', tip: ['地方、節日、比較級、連接詞', 'Places, festivals, comparatives, connectives'],
      words: 'hospital 醫院|supermarket 超級市場|museum 博物館|healthy 健康|dangerous 危險|festival 節日|lantern 燈籠|climb 攀爬|borrow 借|delicious 美味|expensive 昂貴|cheap 便宜|careful 小心|interesting 有趣|invite 邀請|practise 練習',
      gram: [['This bag is ___ than that one.', 'cheaper', 'cheap', 'cheapest', 'more cheap'], ['It is ___ to play on the road.', 'dangerous', 'healthy', 'delicious', 'cheap'], ['I can ___ books from the library.', 'borrow', 'lend', 'buy', 'sell'], ['She was tired, ___ she went to bed early.', 'so', 'but', 'because', 'or'], ['Mid-Autumn Festival is ___ September or October.', 'in', 'on', 'at', 'by'], ['The museum is the ___ building in town.', 'biggest', 'bigger', 'big', 'most big'], ['You ___ be careful when you cross the road.', 'should', 'shouldn\'t', 'can\'t', 'don\'t'], ['He ___ the piano every day.', 'practises', 'practise', 'practising', 'practised to']],
      read: [['During the Mid-Autumn Festival, Lily and her family went to the park. They carried colourful lanterns and ate mooncakes. Lily\'s lantern was a rabbit.', [['Which festival was it?', 'Mid-Autumn Festival', 'Christmas', 'Easter', 'Chinese New Year'], ['What did they eat?', 'Mooncakes', 'Rice dumplings', 'Turkey', 'Chocolate eggs'], ['What shape was Lily\'s lantern?', 'A rabbit', 'A star', 'A fish', 'A car']]],
             ['Sam wants to be healthy. He eats fruit and vegetables every day. He does not eat too many sweets. He plays football after school.', [['What does Sam want?', 'To be healthy', 'To be rich', 'To be tall', 'To be a cook'], ['What does he not eat too much?', 'Sweets', 'Fruit', 'Vegetables', 'Rice'], ['When does he play football?', 'After school', 'Before school', 'At lunch', 'At night']]]] },
    { id: 'P5', zh: '小五', boss: ['污染巨怪', 'Pollution Ogre'], be: '🗑️', tip: ['環保、旅行、被動式、現在完成式', 'Environment, travel, passive, present perfect'],
      words: 'environment 環境|recycle 回收|pollution 污染|volunteer 義工|celebrate 慶祝|competition 比賽|journey 旅程|passenger 乘客|souvenir 紀念品|temperature 溫度|ingredient 材料|instruction 指示|polite 有禮貌|patient 有耐性|nervous 緊張|exciting 刺激',
      gram: [['We should ___ paper and plastic bottles.', 'recycle', 'throw', 'waste', 'burn'], ['I ___ never been to Japan.', 'have', 'has', 'am', 'did'], ['The cake ___ made by my mum.', 'was', 'were', 'is being', 'did'], ['If it rains, we ___ stay at home.', 'will', 'would', 'did', 'are'], ['She has lived here ___ 2020.', 'since', 'for', 'from', 'ago'], ['He was so ___ before the competition.', 'nervous', 'polite', 'patient', 'cheap'], ['The passengers ___ waiting for the bus now.', 'are', 'is', 'was', 'be'], ['Read the ___ before you start.', 'instructions', 'ingredients', 'souvenirs', 'journeys']],
      read: [['Last summer, Jason joined a beach clean-up as a volunteer. He picked up plastic bottles and bags. He learnt that pollution can hurt sea animals.', [['What did Jason join?', 'A beach clean-up', 'A swimming race', 'A cooking class', 'A school trip'], ['What did he pick up?', 'Plastic bottles and bags', 'Shells', 'Fish', 'Books'], ['What can pollution do?', 'Hurt sea animals', 'Make the sea clean', 'Help fish grow', 'Make sand']]],
             ['Mia has just come back from Taipei. The journey was exciting. She bought some souvenirs for her friends. The temperature was higher than in Hong Kong.', [['Where did Mia go?', 'Taipei', 'Tokyo', 'London', 'Beijing'], ['What did she buy?', 'Souvenirs', 'A car', 'A cake', 'A pet'], ['How was the temperature?', 'Higher than in Hong Kong', 'Lower than in Hong Kong', 'The same', 'Very cold']]]] },
    { id: 'P6', zh: '小六', boss: ['升中大魔王', 'Secondary School Demon'], be: '👹', tip: ['升中面試、科技、條件句、報告句', 'Interviews, technology, conditionals, reported speech'],
      words: 'experience 經驗|responsible 有責任感|opportunity 機會|graduate 畢業|secondary 中學|interview 面試|confident 有信心|advantage 好處|disadvantage 壞處|technology 科技|communicate 溝通|imagine 想像|achieve 達成|decision 決定|improve 改善|encourage 鼓勵',
      gram: [['If I ___ a bird, I would fly to school.', 'were', 'am', 'will be', 'be'], ['She said that she ___ tired.', 'was', 'is', 'were', 'be'], ['I am looking forward to ___ secondary school.', 'starting', 'start', 'started', 'starts'], ['One ___ of mobile phones is that we can communicate easily.', 'advantage', 'disadvantage', 'decision', 'interview'], ['He is ___ enough to look after his little brother.', 'responsible', 'responsibility', 'response', 'respond'], ['By next year, I ___ from primary school.', 'will have graduated', 'graduate', 'graduated', 'am graduate'], ['___ he was tired, he finished his homework.', 'Although', 'Because', 'So', 'But'], ['Practice helps you ___ your English.', 'improve', 'improving', 'improves', 'improved']],
      read: [['Amy had an interview for secondary school. At first she was nervous, but she smiled and spoke confidently. She talked about her volunteer experience. The teacher was impressed.', [['What was the interview for?', 'Secondary school', 'A job', 'A competition', 'A club'], ['How did Amy feel at first?', 'Nervous', 'Angry', 'Bored', 'Sleepy'], ['What did she talk about?', 'Her volunteer experience', 'Her pet', 'Her holiday', 'Her favourite food']]],
             ['Technology has changed our lives. We can video-call friends far away. However, using screens for too long can hurt our eyes. We should make a wise decision about screen time.', [['What can we do with technology?', 'Video-call friends', 'Fly without planes', 'Stop raining', 'Grow taller'], ['What is one disadvantage?', 'It can hurt our eyes', 'It is free', 'It is fun', 'It is fast'], ['What should we make?', 'A wise decision', 'A loud noise', 'A big cake', 'A new phone']]]] },
    { id: 'F1', zh: '中一', boss: ['時間表魔像', 'Timetable Golem'], be: '🗿', tip: ['中學生活、時態綜合、詞性', 'Secondary life, mixed tenses, word forms'],
      words: 'adolescent 青少年|curriculum 課程|extracurricular 課外|timetable 時間表|consequence 後果|priority 優先|routine 日常|recommend 推薦|nutrition 營養|frequently 經常|schedule 安排|attitude 態度|ambition 志向|mature 成熟|discipline 紀律|cooperate 合作',
      gram: [['She ___ her homework when the phone rang.', 'was doing', 'did', 'does', 'has done'], ['I suggest ___ an extracurricular club.', 'joining', 'join', 'to joining', 'joined'], ['Neither Tom nor his friends ___ late.', 'were', 'was', 'is', 'be'], ['Good ___ is important for teenagers.', 'nutrition', 'nutritious', 'nourish', 'nutritionally'], ['He is used to ___ up early.', 'getting', 'get', 'got', 'gets'], ['We must ___ with our classmates in group projects.', 'cooperate', 'cooperation', 'cooperative', 'cooperatively'], ['This is the book ___ I told you about.', 'that', 'who', 'where', 'whose'], ['You had better ___ your timetable.', 'check', 'checking', 'to check', 'checked']],
      read: [['Starting secondary school can be stressful. Students face a new timetable, more subjects and many extracurricular activities. Experts recommend setting priorities and keeping a healthy routine, including enough sleep.', [['Why can starting secondary school be stressful?', 'There are many new things', 'There is no homework', 'Classes are shorter', 'There are no teachers'], ['What do experts recommend?', 'Setting priorities', 'Joining every club', 'Sleeping less', 'Skipping breakfast'], ['Which is part of a healthy routine?', 'Enough sleep', 'Late-night gaming', 'Eating only snacks', 'No exercise']]],
             ['Kenny frequently arrives late. His teacher explained the consequence: he would miss the morning assembly and lose points for his house. Kenny changed his attitude and now leaves home earlier.', [['What is Kenny\'s problem?', 'He arrives late', 'He forgets his books', 'He talks in class', 'He is sick'], ['What would happen if he was late?', 'He would lose points for his house', 'He would get a prize', 'He would go home', 'Nothing'], ['What does Kenny do now?', 'Leaves home earlier', 'Stays up late', 'Takes a taxi', 'Skips school']]]] },
    { id: 'F2', zh: '中二', boss: ['瀕危森林守衛', 'Forest Guardian'], be: '🌳', tip: ['環境議題、說服文、被動及關係子句', 'Environmental issues, persuasion, passive & relative clauses'],
      words: 'sustainable 可持續|endangered 瀕危|habitat 棲息地|influence 影響|persuade 說服|evidence 證據|survey 調查|majority 大多數|contribute 貢獻|campaign 運動|efficient 有效率|convenient 方便|tradition 傳統|generation 一代|appreciate 欣賞|reliable 可靠',
      gram: [['Many animals ___ by habitat loss.', 'are threatened', 'threaten', 'are threatening', 'threatened'], ['The survey shows that the ___ of students like sports.', 'majority', 'major', 'majorly', 'majoring'], ['I would appreciate it if you ___ help me.', 'could', 'can', 'will', 'are'], ['The panda, ___ is endangered, lives in China.', 'which', 'who', 'what', 'where'], ['We tried to ___ him to join the campaign.', 'persuade', 'persuasion', 'persuasive', 'persuasively'], ['This is the most ___ way to save energy.', 'efficient', 'efficiency', 'efficiently', 'efficience'], ['There is no ___ that he took the money.', 'evidence', 'evident', 'evidently', 'evidences'], ['If we ___ plastic, the sea would be cleaner.', 'reduced', 'reduce', 'will reduce', 'reducing']],
      read: [['A recent survey found that the majority of teenagers want to contribute to a sustainable future. Many joined campaigns to protect endangered animals. However, only a few changed their daily habits, such as bringing reusable bottles.', [['What do most teenagers want?', 'To contribute to a sustainable future', 'To buy more plastic', 'To stop studying', 'To travel more'], ['What did many of them join?', 'Campaigns to protect animals', 'Cooking classes', 'Gaming clubs', 'Sports teams'], ['What did only a few do?', 'Change their daily habits', 'Join campaigns', 'Answer the survey', 'Like animals']]],
             ['Dragon boat racing is a tradition passed from generation to generation. Today, it is still popular because it builds teamwork. Some people think it should be more convenient for young people to try it.', [['How is the tradition passed on?', 'From generation to generation', 'By the internet only', 'By law', 'It is not passed on'], ['Why is it still popular?', 'It builds teamwork', 'It is free', 'It is new', 'It is easy'], ['What do some people suggest?', 'Make it more convenient to try', 'Stop the races', 'Make boats bigger', 'Only adults can race']]]] },
    { id: 'F3', zh: '中三', boss: ['謬誤迷霧龍', 'Myth Mist Dragon'], be: '🐲', tip: ['議論文、分析觀點、進階文法', 'Argumentative writing, viewpoints, advanced grammar'],
      words: 'controversial 具爭議性|perspective 觀點|significant 重要|analyse 分析|criticism 批評|alternative 另一選擇|phenomenon 現象|inevitable 無可避免|legislation 立法|privacy 隱私|misleading 誤導|resilient 有韌性|empathy 同理心|ethical 道德|innovation 創新|accessible 容易使用',
      gram: [['Had I known the truth, I ___ differently.', 'would have acted', 'will act', 'acted', 'would act'], ['Not only ___ late, but he also forgot his book.', 'was he', 'he was', 'he is', 'is he'], ['The issue is highly ___.', 'controversial', 'controversy', 'controversially', 'contrary'], ['It is high time we ___ action on climate change.', 'took', 'take', 'taking', 'will take'], ['Despite ___ tired, she kept working.', 'being', 'she was', 'be', 'was'], ['The headline was ___, so many readers were confused.', 'misleading', 'misled', 'mislead', 'misleads'], ['Online ___ should be protected by law.', 'privacy', 'private', 'privately', 'privatise'], ['Rarely ___ such a strange phenomenon.', 'have I seen', 'I have seen', 'I saw', 'saw I']],
      read: [['Social media is a controversial topic. Supporters say it makes information accessible and encourages innovation. Critics argue that misleading posts spread quickly and users lose privacy. Many experts believe stricter legislation is inevitable.', [['Why is social media controversial?', 'People have different views on it', 'Everyone hates it', 'It is very new', 'It is illegal'], ['What do critics worry about?', 'Misleading posts and privacy', 'Too many books', 'Expensive phones', 'Slow internet'], ['What do many experts believe?', 'Stricter laws will come', 'Social media will disappear', 'Privacy is not important', 'Posts are always true']]],
             ['Resilient people do not avoid problems; they analyse them and look for alternatives. Psychologists say empathy also matters: understanding others\' perspectives helps us solve conflicts in an ethical way.', [['What do resilient people do?', 'Analyse problems and find alternatives', 'Avoid all problems', 'Give up quickly', 'Blame others'], ['Why does empathy matter?', 'It helps solve conflicts', 'It makes us rich', 'It stops us thinking', 'It is a sport'], ['What does "perspectives" mean here?', 'Points of view', 'Glasses', 'Pictures', 'Problems']]]] }
  ];
  GRADES.forEach(function (g) {
    g.wl = g.words.split('|').map(function (s) { var i = s.indexOf(' '); return [s.slice(0, i), s.slice(i + 1)]; });
  });

  function mkQ(q, right, wrongs, extra) { var o = { q: q, a: right, opts: shuffle([right].concat(wrongs.slice(0, 3))) }; if (extra) o.p = extra; return o; }
  /* English-only definitions: English mode never shows Chinese and never leaks the answer. */
  var WORD_DEF = {
    apple: 'a round red or green fruit', ball: 'a round thing you throw or kick in games', cat: 'a small furry pet that says "meow"', dog: 'a pet that barks and wags its tail',
    egg: 'a hen lays this; we can boil or fry it', fish: 'an animal that lives and swims in water', red: 'the colour of strawberries', blue: 'the colour of the sky on a sunny day',
    book: 'you read stories in this', pen: 'you write with this', mother: 'your mum', father: 'your dad', happy: 'feeling glad and smiling', big: 'very large; not small',
    small: 'little; not big', bird: 'an animal with feathers and wings that can fly',
    bus: 'a big vehicle that carries many passengers', chair: 'you sit on this', school: 'the place where children learn', teacher: 'a person who teaches students',
    rabbit: 'a small animal with long ears that hops', banana: 'a long yellow fruit', milk: 'a white drink that comes from cows', kitchen: 'the room where we cook food',
    park: 'an outdoor place with grass and trees to play in', sing: 'to make music with your voice', dance: 'to move your body to music', swim: 'to move through water using your arms and legs',
    rainy: 'with a lot of rain falling', sunny: 'bright, with lots of sunshine', sister: 'a girl who has the same parents as you', brother: 'a boy who has the same parents as you',
    library: 'a place where you can borrow books', playground: 'an outdoor place at school for playing', breakfast: 'the first meal of the day', hungry: 'wanting to eat food',
    thirsty: 'wanting to drink something', Monday: 'the day after Sunday', January: 'the first month of the year', doctor: 'a person who helps sick people get better',
    nurse: 'a person who looks after patients in a hospital', firefighter: 'a person who puts out fires', umbrella: 'you hold this to stay dry in the rain', birthday: 'the day you were born, celebrated every year',
    vegetable: 'a plant we eat, such as a carrot', homework: 'school work that you do at home', weekend: 'Saturday and Sunday', cousin: 'the child of your aunt or uncle',
    hospital: 'a building where sick people are treated', supermarket: 'a large shop that sells food and many other things', museum: 'a building where you can see old or interesting objects', healthy: 'strong and well; not sick',
    dangerous: 'likely to hurt you; not safe', festival: 'a special day or time of celebration', lantern: 'a light inside a paper or glass case', climb: 'to go up something using your hands and feet',
    borrow: 'to take something and give it back later', delicious: 'tasting very good', expensive: 'costing a lot of money', cheap: 'costing little money',
    careful: 'paying attention to avoid danger or mistakes', interesting: 'making you want to know more', invite: 'to ask someone to come to an event', practise: 'to do something again and again to get better',
    environment: 'the natural world around us', recycle: 'to use old things again to make new things', pollution: 'dirty air, water or land', volunteer: 'a person who helps others without being paid',
    celebrate: 'to do something special on a happy occasion', competition: 'an event where people try to win', journey: 'a trip from one place to another', passenger: 'a person travelling in a car, bus, train or plane',
    souvenir: 'something you buy to remember a trip', temperature: 'how hot or cold something is', ingredient: 'one of the foods used to make a dish', instruction: 'words that tell you how to do something',
    polite: 'speaking and acting with good manners', patient: 'able to wait calmly without getting angry', nervous: 'worried and a little scared', exciting: 'making you feel very eager and thrilled',
    experience: 'knowledge or skill you get from doing things', responsible: 'able to be trusted to do the right thing', opportunity: 'a good chance to do something', graduate: 'to finish your studies at a school',
    secondary: 'the level of school that comes after primary school', interview: 'a meeting where someone asks you questions', confident: 'sure that you can do something well', advantage: 'a good point that helps you',
    disadvantage: 'a bad point that makes things harder', technology: 'computers, phones and other modern machines', communicate: 'to share ideas and information with others', imagine: 'to make a picture in your mind',
    achieve: 'to succeed in doing something after trying hard', decision: 'a choice that you make', improve: 'to make or become better', encourage: 'to give someone support and confidence',
    adolescent: 'a young person between a child and an adult', curriculum: 'all the subjects studied at a school', extracurricular: 'activities done outside normal lessons', timetable: 'a list showing when lessons or events happen',
    consequence: 'a result of an action', priority: 'something more important than other things', routine: 'the usual way you do things every day', recommend: 'to suggest that something is good',
    nutrition: 'the healthy food that your body needs', frequently: 'often; many times', schedule: 'a plan of times for activities', attitude: 'the way you think and feel about something',
    ambition: 'a strong wish to achieve something', mature: 'behaving in a sensible, grown-up way', discipline: 'training to follow rules and control yourself', cooperate: 'to work together with others',
    sustainable: 'able to continue without harming the environment', endangered: 'at risk of dying out', habitat: 'the natural home of an animal or plant', influence: 'the power to change how others think or act',
    persuade: 'to make someone agree to do something', evidence: 'facts that show something is true', survey: 'a set of questions asked to many people', majority: 'more than half of a group',
    contribute: 'to give something to help a cause', campaign: 'a series of actions to reach a goal', efficient: 'working well without wasting time or energy', convenient: 'easy and useful for you',
    tradition: 'a custom passed down for many years', generation: 'people born at around the same time', appreciate: 'to be thankful for something', reliable: 'able to be trusted',
    controversial: 'causing a lot of disagreement', perspective: 'a particular way of seeing something', significant: 'important, or large enough to notice', analyse: 'to examine something carefully in detail',
    criticism: 'saying what is wrong with something', alternative: 'another possible choice', phenomenon: 'an event or fact that can be observed', inevitable: 'certain to happen; cannot be avoided',
    legislation: 'laws made by a government', privacy: 'the right to keep your personal life to yourself', misleading: 'giving a wrong idea', resilient: 'able to recover quickly from difficulties',
    empathy: 'understanding how other people feel', ethical: 'morally right', innovation: 'a new idea or invention', accessible: 'easy to reach or use'
  };
  function wordDef(word) { return WORD_DEF[word] || WORD_DEF[String(word).toLowerCase()] || ''; }
  function vocabQ(g) {
    var w = g.wl[rnd(g.wl.length)], others = shuffle(g.wl.filter(function (x) { return x !== w; })).slice(0, 3);
    var t = rnd(3);
    var word = w[0], L = word.length, def = wordDef(word);
    if (EN) {
      if (t === 2 && L >= 4) {
        var s0 = 1 + rnd(L - 3), ans0 = word.substr(s0, 2), wr0 = [ans0[1] + ans0[0]], seen0 = {}, vw = 'aeiou', cs = 'bcdlmnprst';
        seen0[ans0] = 1;
        while (wr0.length < 6) { var f0 = (rnd(2) ? vw[rnd(5)] : cs[rnd(10)]) + (rnd(2) ? vw[rnd(5)] : cs[rnd(10)]); if (!seen0[f0]) { seen0[f0] = 1; wr0.push(f0); } }
        wr0 = wr0.filter(function (x) { return x !== ans0; });
        return mkQ('Missing letters: ' + word.slice(0, s0) + '__' + word.slice(s0 + 2) + (def ? '  (' + def + ')' : ''), ans0, wr0);
      }
      return mkQ('Which word means "' + (def || '?') + '"?', w[0], others.map(function (x) { return x[0]; }));
    }
    if (t === 0) return mkQ('「' + w[0] + '」的意思是？', w[1], others.map(function (x) { return x[1]; }));
    if (t === 1) return mkQ('「' + w[1] + '」的英文是？', w[0], others.map(function (x) { return x[0]; }));
    // spelling: blank 2 letters
    if (L < 4) return mkQ('「' + w[0] + '」的意思是？', w[1], others.map(function (x) { return x[1]; }));
    var s = 1 + rnd(L - 3), ans = word.substr(s, 2);
    var fake = {}, vowels = 'aeiou', cons = 'bcdlmnprst';
    fake[ans] = 1;
    var wr = [ans[1] + ans[0]];
    while (wr.length < 6) {
      var f = (rnd(2) ? vowels[rnd(5)] : cons[rnd(10)]) + (rnd(2) ? vowels[rnd(5)] : cons[rnd(10)]);
      if (!fake[f]) { fake[f] = 1; wr.push(f); }
    }
    wr = wr.filter(function (x) { return x !== ans; });
    return mkQ('「' + w[1] + '」缺少了哪兩個字母？  ' + word.slice(0, s) + '__' + word.slice(s + 2), ans, wr);
  }
  function gramQ(g) { var x = g.gram[rnd(g.gram.length)]; return mkQ(x[0], x[1], x.slice(2)); }
  function readQs(g, n) {
    var out = [];
    shuffle(g.read).forEach(function (r) { r[1].forEach(function (x) { out.push(mkQ(x[0], x[1], x.slice(2), r[0])); }); });
    return out.slice(0, n);
  }
  function uniq(gen, n) {
    var out = [], seen = {}, tries = 0;
    while (out.length < n && tries++ < 80) { var q = gen(); if (!seen[q.q]) { seen[q.q] = 1; out.push(q); } }
    while (out.length < n) out.push(gen());
    return out;
  }
  // 7 nodes per grade, following the route 學字 → 文法 → 閱讀 → 挑戰頭目
  var NODES = [
    { k: 'vocab', zh: '學字 1', en: 'Words 1', e: '🔤', hp: 5 },
    { k: 'vocab', zh: '學字 2', en: 'Words 2', e: '🔤', hp: 6 },
    { k: 'gram',  zh: '文法 1', en: 'Grammar 1', e: '✏️', hp: 5 },
    { k: 'gram',  zh: '文法 2', en: 'Grammar 2', e: '✏️', hp: 6 },
    { k: 'read',  zh: '閱讀 1', en: 'Reading 1', e: '📖', hp: 3 },
    { k: 'read',  zh: '閱讀 2', en: 'Reading 2', e: '📖', hp: 4 },
    { k: 'boss',  zh: '挑戰頭目', en: 'BOSS', e: '👑', hp: 10 }
  ];
  var MOBS = { vocab: ['🟢', '💩', '🐛', '🐌'], gram: ['🟢', '🦂', '🐍', '🦀'], read: ['👻', '🦉', '🐺', '🦊'] };
  var MOB_NAMES = {
    '🟢': ['得意史萊姆', 'Cute Slime'],
    '💩': ['搞笑屎屎怪', 'Silly Poo Slime'],
    '🐛': ['生字毛毛蟲', 'Word Caterpillar'],
    '🐌': ['慢吞吞蝸牛', 'Slow Snail'],
    '🦂': ['文法蠍子', 'Grammar Scorpion'],
    '🐍': ['時態小蛇', 'Tense Snake'],
    '🦀': ['介詞小蟹', 'Preposition Crab'],
    '👻': ['閱讀小幽靈', 'Reading Ghost'],
    '🦉': ['書蟲貓頭鷹', 'Book Owl'],
    '🐺': ['句子小狼', 'Sentence Wolf'],
    '🦊': ['故事狐狸', 'Story Fox']
  };
  function questionsFor(g, node) {
    if (node.k === 'vocab') return uniq(function () { return vocabQ(g); }, 12);
    if (node.k === 'gram') return shuffle(g.gram.map(function (x) { return mkQ(x[0], x[1], x.slice(2)); })).concat(uniq(function () { return vocabQ(g); }, 4));
    if (node.k === 'read') return readQs(g, 6).concat(uniq(function () { return gramQ(g); }, 4));
    return shuffle(uniq(function () { return vocabQ(g); }, 6).concat(g.gram.map(function (x) { return mkQ(x[0], x[1], x.slice(2)); }).slice(0, 6), readQs(g, 4)));
  }

  /* =====================================================================
   * SAVE DATA + NURTURING STATE + DAILY GOALS
   * ===================================================================== */
  var KEY_BASE = 'bkq_rpg_v1';
  /* 每個學生名一份獨立進度；未有名就用舊 key */
  function skey() {
    var n = '';
    try { n = (window.BKMode && window.BKMode.getName) ? window.BKMode.getName() : ''; } catch (e) {}
    return KEY_BASE + (n ? '_' + String(n).replace(/[^\w\u4e00-\u9fff]/g, '_') : '');
  }
  var P = null;
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function clamp100(v) { return Math.max(0, Math.min(100, Math.round(v))); }
  function ensureNurture() {
    if (!P) return;
    P.grades = P.grades || {}; P.coins = P.coins || 0; P.food = P.food || 0;
    P.routeWins = P.routeWins || {};
    P.dungeonClears = P.dungeonClears || {};
    P.claimedHw = P.claimedHw || {};
    P.battleWins = P.battleWins || 0;
    if (P.crystals == null) P.crystals = 3;
    if (P.pet) {
      P.pets = P.pets || {};
      if (!P.pets[P.pet.sp]) P.pets[P.pet.sp] = P.pet;
      else P.pets[P.pet.sp] = P.pet;
      var pet = P.pet, now = Date.now();
      if (pet.wins == null) pet.wins = 0;
      if (pet.hunger == null) pet.hunger = 80;
      if (pet.mood == null) pet.mood = 80;
      if (pet.clean == null) pet.clean = 90;
      if (!pet.lastDecay) pet.lastDecay = now;
      var hrs = Math.floor((now - pet.lastDecay) / 3600000);
      if (hrs > 0) {
        pet.hunger = Math.max(20, pet.hunger - Math.min(40, hrs * 4));
        pet.mood = Math.max(25, pet.mood - Math.min(35, hrs * 3));
        pet.clean = Math.max(25, pet.clean - Math.min(35, hrs * 3));
        pet.lastDecay = now;
      }
    }
    var tk = todayKey();
    if (!P.daily || P.daily.day !== tk) {
      P.daily = { day: tk, clears: 0, care: 0, right: 0, pats: 0, claimed: {} };
    }
  }
  function petEnergy(pet) { return pet ? Math.round(((pet.hunger || 0) + (pet.mood || 0) + (pet.clean || 0)) / 3) : 0; }
  function petHappy(pet) { return petEnergy(pet) >= 75; }
  function load() {
    try { P = JSON.parse(localStorage.getItem(skey()) || 'null'); } catch (e) { P = null; }
    /* 第一次用名字：把舊（未分名）進度搬去這個名 */
    try {
      if (!P && skey() !== KEY_BASE) {
        var legacy = JSON.parse(localStorage.getItem(KEY_BASE) || 'null');
        if (legacy && legacy.cls) { P = legacy; localStorage.setItem(skey(), JSON.stringify(P)); }
      }
    } catch (e) {}
    if (P && (!P.cls || !CLASSES[P.cls])) P = null;
    ensureNurture();
  }
  var FB_SAVE_BASE = 'https://p4englishe103-default-rtdb.firebaseio.com/students/_global/rpg_save/';
  var cloudSaveTimer = null;
  function cloudUserKey() {
    var n = '';
    try { n = (window.BKMode && window.BKMode.getName) ? window.BKMode.getName() : (localStorage.getItem('bkmode_name_v1') || ''); } catch (e) {}
    return String(n || '').trim().replace(/[.#$\[\]\/\\]/g, '_').slice(0, 32);
  }
  function pushCloudSave() {
    var uk = cloudUserKey();
    if (!uk || !P) return;
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(function () {
      try {
        fetch(FB_SAVE_BASE + encodeURIComponent(uk) + '.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(P)
        }).catch(function () {});
      } catch (e) {}
    }, 900);
  }
  function pullCloudSave(cb) {
    var uk = cloudUserKey();
    if (!uk) { if (cb) cb(false); return; }
    try {
      fetch(FB_SAVE_BASE + encodeURIComponent(uk) + '.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (rem) {
          if (rem && rem.cls && CLASSES[rem.cls] && (Number(rem.updatedAt) || 0) > (Number(P && P.updatedAt) || 0)) {
            P = rem;
            ensureNurture();
            try { localStorage.setItem(skey(), JSON.stringify(P)); } catch (e) {}
            if (cb) cb(true);
          } else if (cb) cb(false);
        }).catch(function () { if (cb) cb(false); });
    } catch (e) { if (cb) cb(false); }
  }
  function save() {
    if (P) P.updatedAt = Date.now();
    try { localStorage.setItem(skey(), JSON.stringify(P)); } catch (e) {}
    pushCloudSave();
    /* 同步去共用記錄模組（學生名／排行榜／老師報告） */
    try {
      if (window.BKMode) {
        var ps = [];
        try { Object.keys(P.pets || {}).forEach(function (k) { var pt = P.pets[k] || {}; ps.push({ sp: k, lv: pt.lv || 0 }); }); } catch (e2) {}
        var cn = '';
        try { if (CLASSES[P.cls]) cn = CLASSES[P.cls].zh; } catch (e3) {}
        window.BKMode.record('quest', {
          lv: P.lv || 0, xp: P.xp || 0, stars: totalStars(),
          coins: P.coins || 0, cls: cn, pets: ps
        });
      }
    } catch (e) {}
  }
  function gradeData(id) { return (P.grades[id] = P.grades[id] || { stars: [] }); }
  function totalStars() { var n = 0; Object.keys(P.grades).forEach(function (k) { (P.grades[k].stars || []).forEach(function (s) { n += s || 0; }); }); return n; }
  function nodeOpen(gd, i) { return i === 0 || (gd.stars[i - 1] || 0) > 0; }

  /* =====================================================================
   * ORIGINAL SITE CREW (吳SIR / 屎屎人 / Mimi 喵老師 / Bit 機械仔)
   * ===================================================================== */
  var CREW = {
    sir:  { zh: '吳SIR · 冒險導師', en: 'Mr Ng · Guild Master', img: 'wusir.jpg', e: '🧑‍🏫', bg: '#ede6ff', bd: '#a68cff' },
    poo:  { zh: '屎屎人 · 新手陪練員', en: 'Poo Pal · Rookie Buddy', img: 'quest/crew_poo.jpg', e: '💩', bg: '#fff3e0', bd: '#f0b26a' },
    mimi: { zh: 'Mimi · 新手小助手', en: 'Mimi · Rookie Helper', img: 'quest/crew_mimi.jpg', e: '🐱', bg: '#ffe8f4', bd: '#f28bc0' },
    bit:  { zh: 'Bit · 轉職訓練官', en: 'Bit · Class Trainer', img: 'quest/crew_bit.jpg', e: '🤖', bg: '#e3f7f2', bd: '#56c7a8' }
  };
  function crewBubble(who, zh, en) {
    var c = CREW[who] || CREW.sir;
    var av = c.img ? '<img src="' + BASE + c.img + '" alt="" onerror="this.outerHTML=\'' + (c.e || '🧑‍🏫') + '\'">' : c.e;
    return '<div class="bkq-crew" style="background:' + c.bg + ';border-color:' + c.bd + '">' +
      '<div class="bkq-cav">' + av + '</div>' +
      '<div class="bkq-ctxt"><b>' + T(c.zh, c.en) + '</b><span>' + esc(T(zh, en || zh)) + '</span></div></div>';
  }

  /* =====================================================================
   * CSS (3D look: glossy cards, pedestals, depth, floating)
   * ===================================================================== */
  var css = document.createElement('style');
  css.textContent = [
    '.bkq-ov{position:fixed;inset:0;z-index:100000;background:rgba(36,26,80,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif;color:#2c2550}',
    '.bkq-ov.hide{display:none}',
    '.bkq-shell{width:min(1080px,100%);height:min(860px,100%);background:linear-gradient(160deg,#fbf9ff,#efe9ff);border-radius:26px;box-shadow:0 26px 70px rgba(30,20,80,.45),inset 0 2px 0 #fff;display:flex;flex-direction:column;overflow:hidden;position:relative}',
    '.bkq-head{display:flex;align-items:center;gap:12px;padding:14px 18px;background:linear-gradient(120deg,#7b5cf5,#b65cf0 55%,#f07fb0);color:#fff}',
    '.bkq-head h2{margin:0;font-size:22px;letter-spacing:.5px;text-shadow:0 2px 0 rgba(0,0,0,.15)}',
    '.bkq-head .sp{flex:1}',
    '.bkq-report{border:1.5px solid rgba(255,255,255,.55);background:rgba(255,255,255,.18);color:#fff;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:900;cursor:pointer;font-family:inherit;font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif}',
    '.bkq-report:hover{background:rgba(255,255,255,.32)}',
    '.bkq-chip{background:rgba(255,255,255,.22);border:1.5px solid rgba(255,255,255,.5);border-radius:999px;padding:4px 10px;font-weight:800;font-size:13px;white-space:nowrap}',
    '.bkq-x{width:38px;height:38px;border-radius:12px;border:2px solid rgba(255,255,255,.7);background:rgba(255,255,255,.2);color:#fff;font-size:20px;cursor:pointer}',
    '.bkq-tabs{display:flex;gap:6px;padding:10px 14px 0;background:#f4f0ff;border-bottom:1px solid #e3dcff;overflow-x:auto}',
    '.bkq-tabs button{border:0;background:#fff;border-radius:14px 14px 0 0;padding:9px 14px;font-weight:800;font-size:14px;font-family:inherit;color:#6a5ab0;cursor:pointer;box-shadow:0 -2px 0 #e7e0ff inset;white-space:nowrap}',
    '.bkq-tabs button.on{background:linear-gradient(180deg,#7b5cf5,#6a4ae2);color:#fff;box-shadow:0 4px 0 #4f34c0}',
    '.bkq-body{flex:1;overflow:auto;padding:18px;perspective:1200px}',
    '.bkq-row{display:flex;gap:14px;flex-wrap:wrap}',
    '.bkq-card{background:linear-gradient(160deg,#fff,#f7f3ff);border-radius:20px;padding:16px;box-shadow:0 8px 0 #ddd3ff,0 16px 30px rgba(80,60,170,.14),inset 0 2px 0 #fff;border:2px solid #fff}',
    '.bkq-h{font-weight:900;font-size:18px;margin:0 0 8px}',
    '.bkq-p{color:#6b6390;font-size:14px;margin:0 0 10px}',
    '.bkq-btn{border:0;border-radius:14px;padding:10px 16px;font-weight:900;font-size:15px;font-family:inherit;color:#fff;background:linear-gradient(180deg,#8b6cf8,#6a4ae2);box-shadow:0 5px 0 #4f34c0,0 10px 16px rgba(80,50,200,.25);cursor:pointer;transition:transform .1s}',
    '.bkq-btn:active{transform:translateY(4px);box-shadow:0 1px 0 #4f34c0}',
    '.bkq-btn.green{background:linear-gradient(180deg,#4fd69a,#22a86e);box-shadow:0 5px 0 #16804f,0 10px 16px rgba(30,150,90,.25)}',
    '.bkq-btn.orange{background:linear-gradient(180deg,#ffb15c,#f0802a);box-shadow:0 5px 0 #c35f12,0 10px 16px rgba(220,120,30,.25)}',
    '.bkq-btn.ghost{background:#fff;color:#6a4ae2;box-shadow:0 5px 0 #d9cffc}',
    '.bkq-btn[disabled]{filter:grayscale(1);opacity:.55;cursor:default}',
    /* seamless background-keyed clay-3D portrait standing directly on glowing 3D pedestal */
    '.bkq-por{position:relative;width:156px;height:176px;flex:none;cursor:pointer;filter:drop-shadow(0 12px 14px rgba(60,40,140,.22))}',
    '.bkq-por .bkq-pstage{position:absolute;inset:0 0 14px 0;z-index:2;display:flex;align-items:center;justify-content:center}',
    '.bkq-por img,.bkq-por .em{position:absolute;left:50%;bottom:14px;width:142px;height:142px;transform:translateX(-50%);border-radius:34px;object-fit:contain;mix-blend-mode:multiply;filter:brightness(1.06) contrast(1.04);-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 58%,transparent 76%);mask-image:radial-gradient(circle at 50% 50%,#000 58%,transparent 76%);animation:bkqFloat 3s ease-in-out infinite;z-index:2}',
    '.bkq-por .em{display:flex;align-items:center;justify-content:center;font-size:70px;mix-blend-mode:normal;filter:none;-webkit-mask-image:none;mask-image:none}',
    '.bkq-por:after{content:"";position:absolute;left:50%;bottom:2px;width:124px;height:30px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#fff,#d8ccff 58%,#a996f0);box-shadow:0 6px 0 #8f7ae0,0 12px 16px rgba(60,40,140,.25);z-index:1}',
    '.bkq-por.mode3d:after{display:none}',
    '.bkq-por.legend:before{content:"";position:absolute;left:50%;bottom:20px;width:144px;height:144px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,215,70,.42),rgba(255,180,30,0) 70%);box-shadow:0 0 26px rgba(255,200,50,.55);pointer-events:none;z-index:1}',
    '.bkq-por.sm{width:98px;height:112px}.bkq-por.sm img,.bkq-por.sm .em{width:88px;height:88px;bottom:10px;border-radius:22px;font-size:44px}.bkq-por.sm:after{width:80px;height:20px}.bkq-por.sm.legend:before{width:90px;height:90px;bottom:14px}',
    '.bkq-3dtog{position:absolute;right:-2px;top:0;z-index:4;border:1.5px solid #d9cffc;background:rgba(255,255,255,.92);color:#5a46c8;border-radius:999px;padding:2px 7px;font-size:10.5px;font-weight:900;font-family:inherit;cursor:pointer;box-shadow:0 3px 8px rgba(60,40,140,.16);transition:transform .12s}',
    '.bkq-3dtog:hover{transform:scale(1.07);background:#7b5cf5;color:#fff;border-color:#7b5cf5}',
    '.bkq-por.sm .bkq-3dtog{padding:1px 5px;font-size:9.5px;right:-4px;top:-2px}',
    '.bkq-gimg{width:76px;height:76px;margin:0 auto;display:block;object-fit:contain;mix-blend-mode:multiply;filter:brightness(1.06) contrast(1.04) drop-shadow(0 6px 8px rgba(60,40,140,.18));-webkit-mask-image:radial-gradient(circle,#000 58%,transparent 76%);mask-image:radial-gradient(circle,#000 58%,transparent 76%)}',
    '.bkq-node .cube{overflow:hidden;position:relative}',
    '.bkq-node .cube img{width:72px;height:72px;border-radius:16px;object-fit:cover}',
    '.bkq-node .cube i{position:absolute;right:4px;bottom:3px;font-style:normal;font-size:14px;background:rgba(255,255,255,.88);border-radius:8px;padding:0 4px;line-height:1.3}',
    '.bkq-bav{width:46px;height:46px;border-radius:14px;object-fit:cover;background:#efe9ff;border:2px solid #fff;box-shadow:0 4px 10px rgba(30,20,80,.22);flex:none}',
    '.bkq-bav.pet{width:36px;height:36px;border-radius:11px;margin-left:-10px}',
    '@keyframes bkqFloat{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-6px)}}',
    '.bkq-bar{height:14px;border-radius:99px;background:#e6e0ff;box-shadow:inset 0 2px 3px rgba(60,40,140,.18);overflow:hidden}',
    '.bkq-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7bdcff,#7b5cf5);box-shadow:inset 0 2px 0 rgba(255,255,255,.5);transition:width .6s}',
    '.bkq-bar.pet i{background:linear-gradient(90deg,#ffd36b,#ff8fb3)}',
    '.bkq-bar.hp i{background:linear-gradient(90deg,#ff7b9c,#ff4f6d)}',
    '.bkq-stat{display:grid;grid-template-columns:52px 1fr 34px;gap:6px;align-items:center;font-size:13px;font-weight:800;margin:4px 0}',
    /* grade + map */
    '.bkq-grades{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}',
    '.bkq-grade{cursor:pointer;text-align:center;transform-style:preserve-3d;transition:transform .2s}',
    '.bkq-grade:hover{transform:translateY(-4px) rotateX(6deg)}',
    '.bkq-grade b{display:block;font-size:30px;line-height:1}',
    '.bkq-map{position:relative;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:center;padding:10px 0}',
    '.bkq-node{width:118px;text-align:center;cursor:pointer;position:relative;transform-style:preserve-3d}',
    '.bkq-node .cube{width:84px;height:84px;margin:0 auto;border-radius:22px;display:flex;align-items:center;justify-content:center;font-size:38px;color:#fff;transform:rotateX(14deg);box-shadow:0 10px 0 rgba(0,0,0,.18),0 16px 22px rgba(60,40,140,.25),inset 0 3px 0 rgba(255,255,255,.45);transition:transform .2s}',
    '.bkq-node:hover .cube{transform:rotateX(0) translateY(-6px)}',
    '.bkq-node.lock{cursor:not-allowed;filter:grayscale(1);opacity:.5}',
    '.bkq-node .nm{font-weight:900;margin-top:12px;font-size:14px}',
    '.bkq-node .st{font-size:15px;letter-spacing:1px}',
    '.bkq-arrow{font-size:22px;color:#a796f0;font-weight:900}',
    /* battle */
    '.bkq-arena{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:10px;background:linear-gradient(180deg,#bfe6ff,#e9dcff 70%,#cfe9c8 70%,#a8d996);border-radius:22px;padding:14px 14px 18px;box-shadow:inset 0 -10px 0 rgba(0,0,0,.06),0 8px 0 #d6cdfa}',
    '.bkq-side{display:flex;flex-direction:column;align-items:center;gap:4px}',
    '.bkq-hearts{font-size:20px;letter-spacing:2px}',
    '.bkq-enemy{font-size:84px;line-height:1;filter:drop-shadow(0 10px 6px rgba(40,30,90,.3));animation:bkqBob 2.2s ease-in-out infinite}',
    '.bkq-enemy img{width:140px;height:140px;border-radius:30px;object-fit:cover}',
    '@keyframes bkqBob{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-8px) scale(1.03)}}',
    '.bkq-hit{animation:bkqHit .4s}',
    '@keyframes bkqHit{0%,100%{transform:translateX(0)}25%{transform:translateX(-10px) rotate(-5deg)}75%{transform:translateX(10px) rotate(5deg)}}',
    '.bkq-dmg{position:absolute;font-weight:900;font-size:30px;font-family:inherit;color:#ff4f6d;text-shadow:0 2px 0 #fff,0 0 8px #fff;pointer-events:none;animation:bkqDmg .9s forwards}',
    '@keyframes bkqDmg{from{opacity:1;transform:translateY(0) scale(.8)}to{opacity:0;transform:translateY(-60px) scale(1.3)}}',
    '.bkq-q{margin-top:14px}',
    '.bkq-passage{background:#fffbe9;border:2px dashed #f3d77a;border-radius:16px;padding:10px 12px;margin-bottom:10px;font-size:15px;line-height:1.5}',
    '.bkq-qt{font-size:20px;font-weight:900;margin:0 0 10px}',
    '.bkq-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.bkq-opt{border:0;border-radius:16px;padding:14px 10px;font-weight:800;font-size:17px;font-family:inherit;background:linear-gradient(180deg,#fff,#f1ecff);color:#3a2f7a;box-shadow:0 6px 0 #d4c8ff,0 10px 14px rgba(80,60,170,.12);cursor:pointer;transition:transform .08s}',
    '.bkq-opt:hover{transform:translateY(-2px)}',
    '.bkq-opt.ok{background:linear-gradient(180deg,#7ff0b6,#38c98a);color:#fff;box-shadow:0 6px 0 #1f9a63}',
    '.bkq-opt.bad{background:linear-gradient(180deg,#ff9fb2,#ff5d7d);color:#fff;box-shadow:0 6px 0 #c9365a}',
    '.bkq-opt.gone{visibility:hidden}',
    '.bkq-skills{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
    '.bkq-sk{border:0;border-radius:12px;padding:7px 10px;font-weight:800;font-size:13px;font-family:inherit;background:#fff;color:#5a46c8;box-shadow:0 4px 0 #d9cffc;cursor:pointer}',
    '.bkq-sk[disabled]{opacity:.45;cursor:default}',
    '.bkq-sk.passive{background:#f4f0ff;box-shadow:none;cursor:default}',
    '.bkq-timer{height:8px;border-radius:9px;background:#e6e0ff;overflow:hidden;margin:6px 0 10px}.bkq-timer i{display:block;height:100%;background:linear-gradient(90deg,#ffd36b,#ff8f6b)}',
    /* modal */
    '.bkq-modal{position:absolute;inset:0;background:rgba(40,28,90,.5);display:flex;align-items:center;justify-content:center;z-index:5;padding:16px}',
    '.bkq-modal .bkq-card{max-width:760px;width:100%;max-height:100%;overflow:auto;text-align:center;animation:bkqPop .35s}',
    '@keyframes bkqPop{from{transform:scale(.8) rotateX(20deg);opacity:0}to{transform:none;opacity:1}}',
    '.bkq-choices{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin:12px 0}',
    '.bkq-choice{width:160px;cursor:pointer;padding:10px;border-radius:18px;background:#fff;box-shadow:0 6px 0 #ddd3ff;border:3px solid transparent;transition:transform .15s}',
    '.bkq-choice:hover,.bkq-choice.on{transform:translateY(-4px);border-color:#7b5cf5}',
    '.bkq-choice small{display:block;color:#6b6390;font-size:12px;line-height:1.35}',
    '.bkq-big{font-size:46px;font-weight:900;color:#7b5cf5;text-shadow:0 4px 0 #ddd3ff}',
    '.bkq-input{border:2px solid #d9cffc;border-radius:12px;padding:10px 12px;font-weight:800;font-size:16px;font-family:inherit;width:220px;text-align:center}',
    /* growth chart */
    '.bkq-lvchart{display:flex;align-items:flex-end;gap:4px;height:170px;padding:10px 4px 0;overflow-x:auto}',
    '.bkq-lvchart .b{flex:1 0 22px;border-radius:8px 8px 3px 3px;position:relative;cursor:pointer;box-shadow:inset 0 3px 0 rgba(255,255,255,.4),0 4px 0 rgba(0,0,0,.12);min-width:22px}',
    '.bkq-lvchart .b.lock{opacity:.35}',
    '.bkq-lvchart .b span{position:absolute;bottom:-20px;left:50%;transform:translateX(-50%);font-size:11px;font-weight:800;color:#6b6390}',
    '.bkq-lvchart .b em{position:absolute;top:-22px;left:50%;transform:translateX(-50%);font-style:normal;font-size:15px}',
    '.bkq-lvchart .b.me{outline:3px solid #ffcf3d;outline-offset:2px}',
    '.bkq-tree{position:relative;overflow-x:auto;padding:6px 0}',
    '.bkq-tree svg{position:absolute;left:0;top:0;pointer-events:none}',
    '.bkq-trow{display:flex;justify-content:space-around;margin:0 0 34px;position:relative;z-index:1;min-width:760px}',
    '.bkq-tnode{width:86px;text-align:center;cursor:pointer;font-size:12px;font-weight:900;position:relative}',
    '.bkq-tnode img{width:72px;height:72px;border-radius:18px;object-fit:cover;background:#efe9ff;box-shadow:0 5px 0 #d4c8ff;border:3px solid #fff;display:block;margin:0 auto 4px}',
    '.bkq-tnode.lock img{filter:none;opacity:.88;border-color:#e2dafc}',
    '.bkq-tnode.lock:before{content:"🔒";position:absolute;right:4px;top:-3px;z-index:2;font-size:11px;background:#fff;border:1.5px solid #dcd3ff;border-radius:999px;padding:1px 4px;box-shadow:0 2px 6px rgba(60,40,140,.18)}',
    '.bkq-tnode.me img{border-color:#ffcf3d;box-shadow:0 0 0 3px #ffcf3d,0 0 18px rgba(255,200,60,.7)}',
    '.bkq-tnode.path img{border-color:#7b5cf5}',
    '.bkq-tnode .lv{display:block;color:#9a8fd0;font-size:11px}',
    '.bkq-skl{display:flex;gap:10px;align-items:flex-start;text-align:left;padding:8px 10px;border-radius:12px;background:#f7f4ff;margin:6px 0}',
    '.bkq-skl b{font-size:22px}',
    '.bkq-tag{display:inline-block;font-size:11px;font-weight:900;border-radius:8px;padding:1px 6px;background:#e9e2ff;color:#6a4ae2;margin-left:4px}',
    '.bkq-tag.p{background:#e3f7ee;color:#1f9a63}',
    '.bkq-toast{position:absolute;left:50%;top:84px;transform:translateX(-50%);background:#2c2550;color:#fff;padding:9px 16px;border-radius:12px;font-weight:800;z-index:9;animation:bkqPop .3s;box-shadow:0 10px 20px rgba(0,0,0,.25)}',
    '.bkq-crew{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:16px;border:2px solid #d9cffc;margin:10px 0;text-align:left;box-shadow:0 4px 0 rgba(80,60,160,.08)}',
    '.bkq-cav{width:42px;height:42px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;flex:none;overflow:hidden;border:2px solid #fff;box-shadow:0 3px 8px rgba(40,30,90,.16)}',
    '.bkq-cav img{width:100%;height:100%;object-fit:cover}',
    '.bkq-ctxt b{display:block;font-size:12px;color:#5a46c8;line-height:1.1;margin-bottom:2px}',
    '.bkq-ctxt span{font-size:13.5px;font-weight:700;color:#2c2550;line-height:1.35}',
    '.bkq-daily{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin:10px 0 14px}',
    '.bkq-ditem{background:#fff;border-radius:14px;padding:10px 12px;border:2px solid #ebe4ff;display:flex;align-items:center;gap:8px;justify-content:space-between;font-size:13px;font-weight:800}',
    '.bkq-ditem.done{border-color:#68d89e;background:#f2fff8}',
    '.bkq-caregrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:10px}',
    '.bkq-care{border:2px solid #ebe4ff;border-radius:14px;padding:9px 8px;background:#fff;cursor:pointer;font-family:inherit;text-align:center;box-shadow:0 4px 0 #e2d9ff;transition:transform .1s}',
    '.bkq-care:hover{transform:translateY(-2px);border-color:#9b7cff}',
    '.bkq-care:active{transform:translateY(2px);box-shadow:0 1px 0 #e2d9ff}',
    '.bkq-care b{display:block;font-size:14px;color:#2c2550}',
    '.bkq-care small{display:block;font-size:11px;color:#6b6390;margin-top:2px}',
    '.bkq-badge-happy{display:inline-block;padding:3px 9px;border-radius:999px;background:linear-gradient(90deg,#ffe07a,#ffb15c);color:#6e3a00;font-size:12px;font-weight:900;margin-bottom:6px}',
    '.bkq-petpill{cursor:pointer;text-align:center;padding:6px 10px;border-radius:16px;background:#faf7ff;border:2px solid #ebe4ff;transition:transform .12s}',
    '.bkq-petpill:hover{transform:translateY(-2px);border-color:#b59cff}',
    '.bkq-banner{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:100001;background:linear-gradient(135deg,#2c2550,#4a3696);color:#fff;border:2px solid rgba(255,255,255,.35);border-radius:18px;padding:11px 16px;display:flex;align-items:center;gap:10px;box-shadow:0 16px 36px rgba(25,18,70,.42);font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif;max-width:min(540px,94vw);animation:bkqPop .3s}',
    '.bkq-banner img{width:40px;height:40px;border-radius:12px;object-fit:cover;background:#efe9ff;border:2px solid #ffd34d;flex:none}',
    '.bkq-banner .bt{flex:1;font-size:13.5px;line-height:1.35;font-weight:700}',
    '.bkq-banner .bt b{display:block;font-size:14px;color:#ffe07a}',
    '.bkq-banner button{border:0;border-radius:10px;padding:7px 10px;font-weight:900;font-size:12px;font-family:inherit;background:#ffd34d;color:#4a2c00;cursor:pointer;white-space:nowrap}',
    '.bkq-trainpill{position:fixed;left:86px;top:12px;z-index:99990;display:flex;align-items:center;gap:8px;background:linear-gradient(135deg,#fff,#f4eeff);border:2px solid #c6b5ff;border-radius:999px;padding:4px 12px 4px 5px;box-shadow:0 6px 16px rgba(40,25,100,.25);cursor:pointer;font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif;color:#2c2550;font-size:12.5px;font-weight:800;transition:transform .12s}',
    '.bkq-trainpill:hover{transform:translateY(-2px)}',
    '.bkq-trainpill img{width:30px;height:30px;border-radius:50%;object-fit:cover;background:#efe9ff;border:2px solid #8b6cf0}',
    '@media (max-width:640px){.bkq-opts{grid-template-columns:1fr}.bkq-por{width:110px;height:130px}.bkq-por img,.bkq-por .em{width:96px;height:96px;bottom:18px}.bkq-enemy{font-size:60px}.bkq-enemy img{width:96px;height:96px}.bkq-head h2{font-size:18px}.bkq-chip{display:none}}',
    '@media (prefers-reduced-motion:reduce){.bkq-por img,.bkq-enemy{animation:none}}'
  ].join('\n');
  document.head.appendChild(css);

  /* =====================================================================
   * UI
   * ===================================================================== */
  var ov = null, body = null, tab = 'quest', battle = null, battle3D = null;

  function portrait(id, legend, small) {
    var c = CLASSES[id];
    var sz = small ? 96 : 156;
    return '<div class="bkq-por' + (legend ? ' legend' : '') + (small ? ' sm' : '') + '" data-3d-kind="hero" data-3d-cls="' + esc(id) + '" data-3d-leg="' + (legend ? '1' : '0') + '" data-3d-sz="' + sz + '"><img src="' + img(c.img) + '" alt="' + esc(clsName(id)) + '" onerror="this.outerHTML=\'<div class=em>🧑‍🎓</div>\'"></div>';
  }
  function petPortrait(pet, small) {
    var s = PETS[pet.sp];
    var sz = small ? 96 : 156;
    return '<div class="bkq-por' + (small ? ' sm' : '') + '" data-3d-kind="pet" data-3d-sp="' + esc(pet.sp) + '" data-3d-stg="' + petStage(pet) + '" data-3d-sz="' + sz + '"><img src="' + img(s.imgs[petStage(pet)]) + '" alt="" onerror="this.outerHTML=\'<div class=em>🥚</div>\'"></div>';
  }
  function enemyPortrait(mob, isBoss, gid, small) {
    var sz = small ? 96 : 156;
    var art = isBoss ? bossImgKey(gid) : mobImgKey(mob);
    return '<div class="bkq-por' + (small ? ' sm' : '') + '" data-3d-kind="enemy" data-3d-mob="' + esc(mob) + '" data-3d-boss="' + (isBoss ? '1' : '0') + '" data-3d-gid="' + esc(gid || 'P1') + '" data-3d-sz="' + sz + '"><img src="' + img(art) + '" alt="" onerror="this.outerHTML=\'<div class=em>' + esc(mob || '👾') + '</div>\'"></div>';
  }
  function hydrate3DPortraits(root) {
    if (!root) return;
    root.querySelectorAll('[data-3d-kind]').forEach(function (el) {
      if (el.__bk3dDone) return;
      el.__bk3dDone = true;
      var artHtml = el.innerHTML;
      var kind = el.getAttribute('data-3d-kind');
      var sz = +el.getAttribute('data-3d-sz') || 140;
      var in3D = false;

      el.addEventListener('click', function (ev) {
        if (ev.target && ev.target.classList && ev.target.classList.contains('bkq-3dtog')) return;
        if (in3D && el.__bk3dCtrl && el.__bk3dCtrl.react) el.__bk3dCtrl.react();
        el.classList.remove('bkq-hit'); void el.offsetWidth; el.classList.add('bkq-hit');
      });

      var isNavPill = !!el.closest('[data-gopet],.bkq-choice');
      var auto3D = !el.classList.contains('sm') || isNavPill || !!el.closest('[data-clsinfo]');
      var btn = null;
      if (!isNavPill) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bkq-3dtog';
        btn.textContent = '🔄 3D';
        btn.title = T('切換可旋轉 3D 模型／彩色原畫', 'Toggle rotatable 3D model / original colorful art');
      }

      function set3D(on) {
        if (on && !in3D) {
          in3D = true;
          el.classList.add('mode3d');
          var stg = document.createElement('div');
          stg.className = 'bkq-pstage';
          el.innerHTML = '';
          el.appendChild(stg);
          if (btn) { el.appendChild(btn); btn.textContent = '🎨 ' + T('原畫', 'Art'); }
          ensureQuest3D(function (Q3D) {
            if (!in3D) return;
            if (kind === 'hero') {
              el.__bk3dCtrl = Q3D.mountPortrait(stg, { kind: 'hero', cls: el.getAttribute('data-3d-cls'), legend: el.getAttribute('data-3d-leg') === '1', width: sz, height: sz });
            } else if (kind === 'pet') {
              el.__bk3dCtrl = Q3D.mountPortrait(stg, { kind: 'pet', species: el.getAttribute('data-3d-sp'), stage: +el.getAttribute('data-3d-stg') || 0, width: sz, height: sz });
            } else if (kind === 'enemy') {
              el.__bk3dCtrl = Q3D.mountPortrait(stg, { kind: 'enemy', mob: el.getAttribute('data-3d-mob'), isBoss: el.getAttribute('data-3d-boss') === '1', gradeId: el.getAttribute('data-3d-gid') || 'P1', width: sz, height: sz });
            }
          });
        } else if (!on && in3D) {
          in3D = false;
          el.__bk3dCtrl = null;
          el.classList.remove('mode3d');
          el.innerHTML = artHtml;
          if (btn) { el.appendChild(btn); btn.textContent = '🔄 3D'; }
        }
      }

      if (btn) {
        btn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          set3D(!in3D);
        });
        el.appendChild(btn);
      }
      if (auto3D) set3D(true);
    });
  }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'bkq-toast'; t.textContent = msg;
    ov.querySelector('.bkq-shell').appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }
  function modal(html) {
    var m = document.createElement('div'); m.className = 'bkq-modal';
    m.innerHTML = '<div class="bkq-card">' + html + '</div>';
    ov.querySelector('.bkq-shell').appendChild(m);
    hydrate3DPortraits(m);
    return m;
  }

  function build() {
    if (ov) return;
    ov = document.createElement('div');
    ov.className = 'bkq-ov hide';
    ov.setAttribute('data-notr', '1');
    ov.innerHTML = '<div class="bkq-shell" role="dialog" aria-modal="true">' +
      '<div class="bkq-head"><h2>⚔️ ' + T('闖關冒險', 'Quest Adventure') + '</h2><div class="sp"></div>' +
      '<span class="bkq-chip" data-k="lv"></span><span class="bkq-chip" data-k="coin"></span><span class="bkq-chip" data-k="star"></span>' +
      '<button type="button" class="bkq-report" aria-label="Teacher report">📊 ' + T('老師報告', 'Teacher Report') + '</button>' +
      '<button type="button" class="bkq-x" aria-label="Close">×</button></div>' +
      '<div class="bkq-tabs">' +
      '<button type="button" data-t="quest">🗺️ ' + T('闖關', 'Quest') + '</button>' +
      '<button type="button" data-t="hero">🧙 ' + T('我的角色', 'My Hero') + '</button>' +
      '<button type="button" data-t="pet">🐾 ' + T('寵物育成屋', 'Pet Care') + '</button>' +
      '<button type="button" data-t="growth">📊 ' + T('成長圖表', 'Growth Chart') + '</button>' +
      '</div><div class="bkq-body"></div></div>';
    document.body.appendChild(ov);
    body = ov.querySelector('.bkq-body');
    ov.querySelector('.bkq-report').addEventListener('click', function () {
      function go() { if (window.BKMode && window.BKMode.report) window.BKMode.report('quest'); }
      if (window.BKMode) { go(); return; }
      var sc = document.createElement('script');
      sc.src = BASE + 'mode-record.js'; sc.async = false; sc.onload = go;
      (document.head || document.body).appendChild(sc);
    });
    ov.querySelector('.bkq-x').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.bkq-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-t]'); if (!b) return;
      if (battle && !confirm(T('離開這關？今關進度不會保存。', 'Leave this stage? Progress will be lost.'))) return;
      stopBattle(); show(b.getAttribute('data-t'));
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && !ov.classList.contains('hide')) close(); });
  }

  function chips() {
    if (!P) { ov.querySelectorAll('.bkq-chip').forEach(function (c) { c.textContent = ''; c.style.display = 'none'; }); return; }
    var c = ov.querySelectorAll('.bkq-chip');
    c[0].textContent = 'LV ' + P.lv + ' · ' + clsName(P.cls, P.lv >= LEGEND_LV);
    c[1].textContent = '🪙 ' + P.coins;
    c[2].textContent = '⭐ ' + totalStars();
    c.forEach(function (x) { x.style.display = ''; });
  }

  function show(t) {
    tab = t || tab;
    ov.querySelectorAll('.bkq-tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === tab); });
    chips();
    if (!P && tab !== 'growth') { renderCreate(); hydrate3DPortraits(body); return; }
    if (tab === 'quest') renderGrades();
    else if (tab === 'hero') renderHero();
    else if (tab === 'pet') renderPet();
    else renderGrowth();
    hydrate3DPortraits(body);
    body.scrollTop = 0;
  }

  /* ---------- create character ---------- */
  function renderCreate() {
    var sel = 'dragon';
    body.innerHTML = '<div class="bkq-card" style="max-width:760px;margin:0 auto;text-align:center">' +
      '<div class="bkq-h">✨ ' + T('建立你的冒險者 · 育成開始！', 'Create your hero · Raising starts!') + '</div>' +
      crewBubble('sir', '歡迎加入英文冒險小隊！我是吳SIR，我和屎屎人、Mimi、Bit 會陪著你一邊答英文題、一邊升級轉職和養大寵物。', 'Welcome! I am Mr Ng. Poo Pal, Mimi, Bit and I will help you level up, change class and raise your pet!') +
      '<div style="display:flex;justify-content:center">' + portrait('apprentice') + '</div>' +
      '<p><input class="bkq-input" maxlength="12" placeholder="' + T('你的名', 'Your name') + '"></p>' +
      '<div class="bkq-h" style="margin-top:14px">🥚 ' + T('Mimi 喵老師送你一隻寵物蛋！選一隻：', 'Mimi gives you a pet egg! Pick one:') + '</div>' +
      '<div class="bkq-choices">' + Object.keys(PETS).filter(function (k) { return !PETS[k].wild; }).map(function (k) {
        var s = PETS[k];
        return '<div class="bkq-choice' + (k === sel ? ' on' : '') + '" data-sp="' + k + '">' +
          '<div style="display:flex;justify-content:center">' + petPortrait({ sp: k, lv: PET_EVOLVE }, true) + '</div>' +
          '<b>' + T(s.zh, s.en) + '</b><small>' + T(s.bonus[0], s.bonus[1]) + '</small></div>';
      }).join('') + '</div>' +
      crewBubble('poo', '選好就出發！答錯不用怕，我負責搞笑和幫你打氣～', 'Pick one and let us go! Wrong answers are my cue to cheer you up!') +
      '<button type="button" class="bkq-btn green" data-go>▶ ' + T('開始冒險', 'Start adventure') + '</button></div>';
    body.querySelectorAll('.bkq-choice').forEach(function (c) {
      c.addEventListener('click', function () {
        sel = c.getAttribute('data-sp');
        body.querySelectorAll('.bkq-choice').forEach(function (x) { x.classList.toggle('on', x === c); });
      });
    });
    body.querySelector('[data-go]').addEventListener('click', function () {
      var name = body.querySelector('.bkq-input').value.trim() || T('小勇者', 'Hero');
      P = { name: name, cls: 'apprentice', lv: 1, xp: 0, coins: 25, food: 2, pet: { sp: sel, lv: 1, xp: 0, love: 0, hunger: 85, mood: 85, clean: 95, lastDecay: Date.now() }, grades: {}, created: Date.now() };
      var pend = takePending();
      if (pend) { P.coins += pend.coins || 0; addXp(pend.xp || 0); addPetXp(pend.petXp || 0); }
      ensureNurture(); save();
      toast(pend ? T('🎉 歡迎，' + name + '！已領取之前儲落的 +' + pend.xp + ' XP / +' + pend.coins + ' 🪙', '🎉 Welcome, ' + name + '! Claimed saved +' + pend.xp + ' XP / +' + pend.coins + ' 🪙')
        : T('🎉 歡迎，' + name + '！選年級開始闖關', '🎉 Welcome, ' + name + '! Pick a grade to start'));
      show('quest');
    });
  }

  /* ---------- quest: grades & map ---------- */
  function dailyGoalsHtml() {
    ensureNurture();
    var d = P.daily;
    var items = [
      { id: 'c1', cur: d.clears, need: 1, zh: '今天過 1 關', en: 'Clear 1 stage', rw: '🪙+15 🍎+1', coins: 15, food: 1 },
      { id: 'p1', cur: d.care, need: 1, zh: '照顧寵物 1 次', en: 'Care for pet once', rw: '🪙+15', coins: 15, food: 0 },
      { id: 'r5', cur: d.right, need: 5, zh: '今天答對 5 題', en: '5 correct answers', rw: '🪙+20 🍎+1', coins: 20, food: 1 }
    ];
    return '<div class="bkq-daily">' + items.map(function (it) {
      var done = it.cur >= it.need, claimed = !!d.claimed[it.id];
      return '<div class="bkq-ditem' + (done ? ' done' : '') + '">' +
        '<div><div>' + (claimed ? '✅ ' : done ? '🎁 ' : '📋 ') + T(it.zh, it.en) + ' (' + Math.min(it.cur, it.need) + '/' + it.need + ')</div>' +
        '<small style="color:#6b6390">' + it.rw + '</small></div>' +
        (claimed ? '<span class="bkq-tag p">' + T('已領', 'Done') + '</span>' :
          done ? '<button type="button" class="bkq-btn green" style="padding:6px 10px;font-size:12px" data-claim="' + it.id + '" data-cc="' + it.coins + '" data-cf="' + it.food + '">' + T('領獎', 'Claim') + '</button>' :
          '<span class="bkq-tag">' + T('進行中', 'Go') + '</span>') + '</div>';
    }).join('') + '</div>';
  }
  function hubCrewLine() {
    var pet = P.pet;
    if (pet.hunger < 50) return crewBubble('mimi', petName(pet) + ' 肚子餓了（飽食 ' + pet.hunger + '%）！去「🐾 寵物育成屋」餵牠吃點東西吧～', petName(pet) + ' is hungry (' + pet.hunger + '%)! Feed it in Pet Care!');
    if (pet.clean < 55) return crewBubble('mimi', petName(pet) + ' 玩得弄髒了，去「🐾 寵物育成屋」和他泡泡浴吧！', petName(pet) + ' needs a bubble bath in Pet Care!');
    if (pet.mood < 55) return crewBubble('poo', petName(pet) + ' 有點悶悶地，快點去摸摸或者陪他玩球吧！', petName(pet) + ' looks bored — go pat or play with it!');
    if (petHappy(pet)) return crewBubble('sir', petName(pet) + ' 現在元氣滿滿（XP／金幣額外 +10%）！選個年級一起闖關吧。', petName(pet) + ' is super happy (+10% bonus XP & coins)! Pick a grade to quest.');
    return crewBubble('bit', '答對題目累積 XP 升 LV，Lv5 和 Lv12 可以轉職！去「📊 成長圖表」看所有職業和技能。', 'Earn XP to level up — change class at Lv5 & Lv12! Check all skills in Growth Chart.');
  }
  function renderGrades() {
    ensureNurture();
    var pet = P.pet, happy = petHappy(pet);
    body.innerHTML =
      '<div class="bkq-row" style="align-items:center;margin-bottom:10px">' +
      '<div class="bkq-card" style="flex:1;min-width:260px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">' + portrait(P.cls, P.lv >= LEGEND_LV, true) +
      '<div style="flex:1;min-width:160px"><div class="bkq-h" style="margin:0">' + esc(P.name) + '</div>' +
      '<div class="bkq-p" style="margin:2px 0 6px">LV ' + P.lv + ' · ' + clsName(P.cls, P.lv >= LEGEND_LV) + '</div>' +
      '<div class="bkq-bar"><i style="width:' + Math.min(100, P.xp / xpNeed(P.lv) * 100) + '%"></i></div>' +
      '<div class="bkq-p" style="font-size:12px;margin-top:4px">XP ' + P.xp + ' / ' + xpNeed(P.lv) + nextMilestone() + '</div></div>' +
      '<div class="bkq-petpill" data-gopet title="' + T('去寵物育成屋', 'Open Pet Care') + '">' + petPortrait(pet, true) +
      '<div style="font-size:12px;font-weight:900">' + esc(petName(pet)) + ' Lv' + pet.lv + '</div>' +
      '<div style="font-size:11px;color:#6b6390">🍗' + pet.hunger + ' 😊' + pet.mood + ' 🧼' + pet.clean + '</div>' +
      (happy ? '<div class="bkq-badge-happy" style="margin:3px 0 0;font-size:10px">✨ ' + T('元氣滿滿', 'Happy!') + '</div>' : '') +
      '</div></div></div>' +
      hubCrewLine() +
      dailyGoalsHtml() +
      '<div class="bkq-h">🗺️ ' + T('選年級闖關', 'Choose a grade') + '</div>' +
      '<p class="bkq-p">' + T('每個年級 7 關：學字 → 文法 → 閱讀 → 挑戰頭目。一關一關解鎖，每關最多 3 顆星。家長可以和小朋友一起玩。', 'Each grade has 7 stages: Words → Grammar → Reading → Boss. Unlock one by one, up to 3 stars each. Parents can play along.') + '</p>' +
      '<div class="bkq-grades">' + GRADES.map(function (g) {
        var gd = gradeData(g.id), n = gd.stars.filter(function (s) { return s > 0; }).length, st = gd.stars.reduce(function (a, b) { return a + (b || 0); }, 0);
        return '<div class="bkq-card bkq-grade" data-g="' + g.id + '"><img class="bkq-gimg" src="' + img(bossImgKey(g.id)) + '" alt="" onerror="this.outerHTML=\'<b>' + g.be + '</b>\'"><div class="bkq-h" style="margin:4px 0 2px">' + g.id + ' ' + T(g.zh, '') + '</div>' +
          '<div class="bkq-p" style="margin:0 0 6px;font-size:12px">' + T(g.tip[0], g.tip[1]) + '</div>' +
          '<div class="bkq-bar" style="height:10px"><i style="width:' + (n / NODES.length * 100) + '%"></i></div>' +
          '<div style="font-size:12px;font-weight:800;margin-top:4px">' + n + '/' + NODES.length + ' · ⭐ ' + st + '</div></div>';
      }).join('') + '</div>';
    body.querySelector('[data-gopet]').addEventListener('click', function () { show('pet'); });
    body.querySelectorAll('[data-claim]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-claim');
        if (P.daily.claimed[id]) return;
        P.daily.claimed[id] = true;
        var cc = +btn.getAttribute('data-cc'), cf = +btn.getAttribute('data-cf');
        P.coins += cc; P.food += cf; save(); chips();
        toast('🎁 🪙+' + cc + (cf ? ' 🍎+' + cf : ''));
        renderGrades();
      });
    });
    body.querySelectorAll('[data-g]').forEach(function (el) {
      el.addEventListener('click', function () { renderMap(el.getAttribute('data-g')); });
    });
  }
  function nextMilestone() {
    var t = CLASSES[P.cls].tier;
    if (t < 2) return ' · ' + T('Lv' + TIER_LV[t + 1] + ' 轉職', 'Class change at Lv' + TIER_LV[t + 1]);
    if (P.lv < LEGEND_LV) return ' · ' + T('Lv20 成為傳說', 'Legend at Lv20');
    return '';
  }

  var NODE_COL = { vocab: 'linear-gradient(160deg,#4fd6a6,#1f9e78)', gram: 'linear-gradient(160deg,#9b7cff,#6a4ae2)', read: 'linear-gradient(160deg,#ffb15c,#f0802a)', boss: 'linear-gradient(160deg,#ff7b9c,#e0405f)' };
  function renderMap(gid) {
    var g = GRADES.filter(function (x) { return x.id === gid; })[0], gd = gradeData(gid);
    var isRookie = g.id === 'P1' || g.id === 'P2';
    body.innerHTML = '<button type="button" class="bkq-btn ghost" data-back>← ' + T('年級', 'Grades') + '</button>' +
      '<div class="bkq-card" style="margin-top:12px"><div class="bkq-h" style="display:flex;align-items:center;gap:8px"><img class="bkq-bav" src="' + img(bossImgKey(g.id)) + '" alt=""><span>' + g.id + ' ' + T(g.zh, '') + ' — ' + T('闖關路線', 'Quest route') + '</span></div>' +
      '<p class="bkq-p">👨‍👩‍👧 ' + T('家長小貼士：', 'Parent tip: ') + T(g.tip[0], g.tip[1]) + T('。可以一起讀題、估答案，再看錯了哪裡。', '. Read questions together and talk about mistakes.') + '</p>' +
      '<div class="bkq-map">' + NODES.map(function (n, i) {
        var open = nodeOpen(gd, i), s = gd.stars[i] || 0;
        var stageMob = isRookie ? (i % 2 === 0 ? '🟢' : '💩') : MOBS[n.k === 'boss' ? 'vocab' : n.k][i % 4];
        var stageArt = n.k === 'boss' ? bossImgKey(g.id) : mobImgKey(stageMob);
        return (i ? '<span class="bkq-arrow">➜</span>' : '') +
          '<div class="bkq-node' + (open ? '' : ' lock') + '" data-i="' + i + '">' +
          '<div class="cube" style="background:' + NODE_COL[n.k] + '">' +
          '<img src="' + img(stageArt) + '" alt="" onerror="this.outerHTML=\'' + (n.k === 'boss' ? g.be : n.e) + '\'">' +
          '<i>' + (open ? n.e : '🔒') + '</i></div>' +
          '<div class="nm">' + (i + 1) + '. ' + T(n.zh, n.en) + '</div>' +
          '<div class="st">' + '⭐'.repeat(s) + '<span style="opacity:.25">' + '⭐'.repeat(3 - s) + '</span></div></div>';
      }).join('') + '</div></div>';
    body.querySelector('[data-back]').addEventListener('click', renderGrades);
    body.querySelectorAll('.bkq-node').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.getAttribute('data-i');
        if (!nodeOpen(gd, i)) return toast(T('🔒 先過了上一關', '🔒 Clear the previous stage first'));
        startBattle(g, i);
      });
    });
  }

  /* ---------- battle ---------- */
  function stopBattle() { if (battle && battle.timer) clearInterval(battle.timer); battle = null; battle3D = null; }

  function startBattle(g, idx) {
    stopBattle();
    var node = NODES[idx], legendBonus = has(P, 'legend') ? 1 : 0;
    var uses = {};
    skillsOf(P).forEach(function (s) { if (SKILLS[s].type === 'active') uses[s] = SKILLS[s].uses + legendBonus; });
    var isRookie = g.id === 'P1' || g.id === 'P2';
    var rookieMob = isRookie ? (idx % 2 === 0 ? '🟢' : '💩') : MOBS[node.k][rnd(4)];
    battle = {
      g: g, idx: idx, node: node, qs: questionsFor(g, node), qi: 0,
      hp: node.hp, hpMax: node.hp, hearts: maxHearts(P), maxHearts: maxHearts(P),
      shields: has(P, 'holy') ? 2 : has(P, 'shield') ? 1 : 0, revive: has(P, 'revive') ? 1 : 0,
      uses: uses, wrong: 0, right: 0, streak: 0, mult: 1, xpBonus: 0, removed: [], locked: false,
      mob: node.k === 'boss' ? g.be : rookieMob, petHits: 0, tLeft: 0, tMax: 0,
      crewWho: isRookie ? 'mimi' : 'sir',
      crewZh: isRookie ? '新手教學：答對英文題就可以攻擊得意史萊姆／小怪，還可以按下面「💡 提示」等技能幫手！' : '看清楚題目，答對就可以擊敗敵人、累積 XP 升級轉職！',
      crewEn: isRookie ? 'Tip: Answer correctly to attack the cute rookie slime! You can also tap skill buttons below!' : 'Read carefully — correct answers deal damage and earn XP!'
    };
    renderBattle();
  }

  function renderBattle() {
    var b = battle, q = b.qs[b.qi % b.qs.length];
    if (!q) return endBattle(true);
    b.q = q; b.removed = []; b.locked = false;
    b.tMax = b.tLeft = (b.g.id[0] === 'F' ? 30 : 25);
    var mn = MOB_NAMES[b.mob];
    var bossName = b.node.k === 'boss' ? T(b.g.boss[0], b.g.boss[1]) : (mn ? T(mn[0], mn[1]) + ' · ' : '') + T(b.node.zh, b.node.en);
    var foeArt = b.node.k === 'boss' ? bossImgKey(b.g.id) : mobImgKey(b.mob);
    var petArt = P.pet ? PETS[P.pet.sp].imgs[petStage(P.pet)] : null;
    body.innerHTML =
      '<div class="bkq-arena" style="display:flex;flex-direction:column;gap:10px;padding:12px">' +
      '<div style="width:100%;position:relative">' +
        '<div id="bkq3dStage" style="width:100%;height:255px;border-radius:16px;overflow:hidden;background:linear-gradient(135deg,#1e1b4b,#312e81);box-shadow:0 8px 24px rgba(15,23,42,.35)"></div>' +
        '<button type="button" class="bkq-sk" id="bkqCamBtn" style="position:absolute;top:10px;right:10px;z-index:5;background:rgba(15,23,42,.72);color:#fff;border:1px solid rgba(255,255,255,.35)">🎥 ' + T('切換 3D 視角', '3D Camera') + '</button>' +
      '</div>' +
      '<div style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
      '<div style="display:flex;align-items:flex-end"><img class="bkq-bav" src="' + img(CLASSES[P.cls].img) + '" alt="">' + (petArt ? '<img class="bkq-bav pet" src="' + img(petArt) + '" alt="">' : '') + '</div>' +
      '<div class="bkq-side" style="position:relative;align-items:flex-start">' +
      '<div class="bkq-hearts">' + '❤️'.repeat(b.hearts) + '<span style="opacity:.25">' + '🖤'.repeat(Math.max(0, b.maxHearts - b.hearts)) + '</span>' + (b.shields ? ' 🛡️' + b.shields : '') + '</div>' +
      '<b style="font-size:13px">' + esc(P.name) + ' · LV' + P.lv + ' (' + esc(clsName(P.cls, P.lv >= LEGEND_LV)) + ')' + (P.pet ? ' · 🐾' + esc(petName(P.pet)) : '') + '</b></div></div>' +
      '<div style="display:flex;align-items:center;gap:10px">' +
      '<div class="bkq-side" style="position:relative;align-items:flex-end" data-enemy><div class="bkq-enemy" style="display:none">' + b.mob + '</div>' +
      '<b style="font-size:14px">' + esc(bossName) + '</b>' +
      '<div class="bkq-bar hp" style="width:160px"><i style="width:' + (b.hp / b.hpMax * 100) + '%"></i></div>' +
      '<small style="font-weight:800">HP ' + b.hp + '/' + b.hpMax + '</small></div>' +
      '<img class="bkq-bav" src="' + img(foeArt) + '" alt=""></div></div></div>' +
      '<div class="bkq-card bkq-q">' +
      '<div data-bcrew>' + crewBubble(b.crewWho || 'sir', b.crewZh || '看清楚題目，答對就可以擊敗敵人！', b.crewEn || 'Read carefully — correct answers attack the enemy!') + '</div>' +
      (q.p ? '<div class="bkq-passage">📖 ' + esc(q.p) + '</div>' : '') +
      '<div class="bkq-qt">' + esc(q.q) + '</div>' +
      '<div class="bkq-timer"><i style="width:100%"></i></div>' +
      '<div class="bkq-opts">' + q.opts.map(function (o, i) { return '<button type="button" class="bkq-opt" data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
      '<div class="bkq-skills">' + skillsOf(P).map(function (s) {
        var S = SKILLS[s];
        if (S.type === 'passive') return '<span class="bkq-sk passive" title="' + esc(T(S.d[0], S.d[1])) + '">' + S.e + ' ' + T(S.zh, S.en) + '</span>';
        return '<button type="button" class="bkq-sk" data-s="' + s + '"' + (b.uses[s] > 0 ? '' : ' disabled') + ' title="' + esc(T(S.d[0], S.d[1])) + '">' + S.e + ' ' + T(S.zh, S.en) + ' ×' + (b.uses[s] || 0) + '</button>';
      }).join('') +
      '<button type="button" class="bkq-sk" data-quit style="margin-left:auto">🏳️ ' + T('離開', 'Quit') + '</button></div></div>';
    body.querySelectorAll('.bkq-opt').forEach(function (el) {
      el.addEventListener('click', function () { answer(+el.getAttribute('data-o')); });
    });
    body.querySelectorAll('.bkq-sk[data-s]').forEach(function (el) {
      el.addEventListener('click', function () { useSkill(el.getAttribute('data-s')); });
    });
    body.querySelector('[data-quit]').addEventListener('click', function () {
      var g = b.g; stopBattle(); renderMap(g.id);
    });
    var stgHost = body.querySelector('#bkq3dStage');
    var camBtn = body.querySelector('#bkqCamBtn');
    if (stgHost && b.stageEl && b.stageCtrl) {
      // Re-use the live 3D arena between questions so attack animations play through in sync.
      stgHost.parentNode.replaceChild(b.stageEl, stgHost);
      battle3D = b.stageCtrl;
      if (camBtn) camBtn.onclick = function () { battle3D.cycleCamera(); };
    } else if (stgHost) {
      b.stageEl = stgHost;
      ensureQuest3D(function (Q3D) {
        if (battle !== b) return;
        battle3D = b.stageCtrl = Q3D.mountBattleScene(b.stageEl, {
          cls: P.cls,
          legend: P.lv >= LEGEND_LV,
          pet: P.pet ? P.pet.sp : null,
          petStage: petStage(P.pet),
          mob: b.mob,
          isBoss: b.node.k === 'boss',
          stageKind: b.node.k,
          gradeId: b.g.id,
          height: 245
        });
        var cb = body.querySelector('#bkqCamBtn');
        if (cb && battle3D) cb.onclick = function () { battle3D.cycleCamera(); };
      });
    }
    if (b.timer) clearInterval(b.timer);
    b.timer = setInterval(function () {
      if (battle !== b || b.locked) return;
      b.tLeft -= 0.25;
      var bar = body.querySelector('.bkq-timer i');
      if (bar) bar.style.width = Math.max(0, b.tLeft / b.tMax * 100) + '%';
      if (b.tLeft <= 0) answer(-1);
    }, 250);
  }

  function removeWrong(n) {
    var b = battle, opts = body.querySelectorAll('.bkq-opt'), cand = [];
    opts.forEach(function (el, i) { if (b.q.opts[i] !== b.q.a && !el.classList.contains('gone')) cand.push(el); });
    shuffle(cand).slice(0, n).forEach(function (el) { el.classList.add('gone'); });
  }
  function floatDmg(text, col) {
    var host = body.querySelector('[data-enemy]'); if (!host) return;
    var d = document.createElement('div'); d.className = 'bkq-dmg'; d.textContent = text; if (col) d.style.color = col;
    d.style.left = '40%'; d.style.top = '10px';
    host.appendChild(d);
    var en = host.querySelector('.bkq-enemy'); en.classList.remove('bkq-hit'); void en.offsetWidth; en.classList.add('bkq-hit');
  }

  function useSkill(s) {
    var b = battle; if (!b || b.locked || !(b.uses[s] > 0)) return;
    b.uses[s]--;
    var btn = body.querySelector('.bkq-sk[data-s="' + s + '"]');
    if (btn) { btn.textContent = SKILLS[s].e + ' ' + T(SKILLS[s].zh, SKILLS[s].en) + ' ×' + b.uses[s]; if (!b.uses[s]) btn.disabled = true; }
    if (s === 'hint') removeWrong(1);
    else if (s === 'fireball') { removeWrong(2); if (battle3D) battle3D.playSkillVfx('fireball'); }
    else if (s === 'smash') { b.mult = Math.max(b.mult, 2); if (battle3D) battle3D.playSkillVfx('smash'); toast('💥 ' + T('下一擊 x2！', 'Next hit x2!')); }
    else if (s === 'slash') { b.mult = Math.max(b.mult, 3); if (battle3D) battle3D.playSkillVfx('slash'); toast('⚡ ' + T('下一擊 x3！', 'Next hit x3!')); }
    else if (s === 'heal') { b.hearts = Math.min(b.maxHearts, b.hearts + 1); refreshHearts(); if (battle3D) battle3D.playSkillVfx('heal'); toast('💚 +1 ❤️'); }
    else if (s === 'timestop') { b.tLeft += 15; b.tMax += 15; if (battle3D) battle3D.playSkillVfx('timestop'); toast('⏳ +15s'); }
    else if (s === 'charge') { b.skipXp = true; answer(b.q.opts.indexOf(b.q.a), true); }
    else if (s === 'breath') { b.hp = Math.max(0, b.hp - 3); if (battle3D) battle3D.playSkillVfx('breath', { hpRatio: b.hp / b.hpMax }); floatDmg('-3 🐉', '#ff8a2a'); refreshEnemy(); if (b.hp <= 0) { if (battle3D) battle3D.playVictory(); b.locked = true; setTimeout(function () { endBattle(true); }, 1200); } }
  }
  function refreshHearts() {
    var h = body.querySelector('.bkq-hearts'), b = battle;
    if (h) h.innerHTML = '❤️'.repeat(b.hearts) + '<span style="opacity:.25">' + '🖤'.repeat(Math.max(0, b.maxHearts - b.hearts)) + '</span>' + (b.shields ? ' 🛡️' + b.shields : '');
  }
  function refreshEnemy() {
    var b = battle, host = body.querySelector('[data-enemy]'); if (!host) return;
    host.querySelector('.bkq-bar i').style.width = (b.hp / b.hpMax * 100) + '%';
    host.querySelector('small').textContent = 'HP ' + b.hp + '/' + b.hpMax;
  }

  function answer(i, skipped) {
    var b = battle; if (!b || b.locked) return;
    b.locked = true;
    var opts = body.querySelectorAll('.bkq-opt'), correct = i >= 0 && b.q.opts[i] === b.q.a;
    opts.forEach(function (el, k) { if (b.q.opts[k] === b.q.a) el.classList.add('ok'); else if (k === i) el.classList.add('bad'); });
    if (correct) {
      b.right++; b.streak++;
      ensureNurture(); P.daily.right++;
      var dmg = 1 * b.mult;
      if (has(P, 'rage') && b.hearts === 1) dmg *= 2;
      b.mult = 1;
      var petProc = false;
      if (petStage(P.pet) && P.pet.sp === 'dragon') { b.petHits++; if (b.petHits % 3 === 0) { dmg += petStage(P.pet) === 2 ? 2 : 1; petProc = true; } }
      b.hp = Math.max(0, b.hp - dmg);
      if (battle3D) {
        battle3D.playHeroAttack({
          mult: dmg,
          streak: b.streak,
          petAssist: !!(petStage(P.pet) >= 1 && (petProc || b.streak >= 2)),
          hpRatio: b.hp / b.hpMax,
          skill: dmg >= 3 ? 'slash' : null
        });
        if (b.hp <= 0) setTimeout(function () { if (battle3D) battle3D.playVictory(); }, 450);
      }
      floatDmg('-' + dmg + (skipped ? ' 🐎' : ''));
      b.crewWho = b.streak >= 3 ? 'poo' : (petStage(P.pet) && b.right % 2 === 0 ? 'mimi' : 'sir');
      b.crewZh = b.streak >= 3 ? ('🔥 連正確 ' + b.streak + ' 題！屎屎人都幫你拍爛手掌～') : (b.crewWho === 'mimi' ? (petName(P.pet) + ' 在隔離幫你打氣，很棒呀！') : '答對！繼續保持這個節奏！');
      b.crewEn = b.streak >= 3 ? ('🔥 ' + b.streak + ' in a row! Poo Pal is cheering!') : (b.crewWho === 'mimi' ? (petName(P.pet) + ' is cheering for you!') : 'Correct! Keep it up!');
      var bc = body.querySelector('[data-bcrew]'); if (bc) bc.innerHTML = crewBubble(b.crewWho, b.crewZh, b.crewEn);
      if (!skipped) {
        var x = 4;
        if (has(P, 'combo') && b.streak >= 3) x = Math.round(x * 1.5);
        if (has(P, 'rage') && b.hearts === 1) x *= 2;
        b.xpBonus += x;
      }
      refreshEnemy();
    } else {
      b.wrong++; b.streak = 0;
      var blocked = b.shields > 0;
      if (blocked) { b.shields--; toast('🛡️ ' + T('盾牌擋了！', 'Blocked by shield!')); }
      else b.hearts--;
      var willRevive = !blocked && b.hearts <= 0 && b.revive > 0;
      if (battle3D) {
        battle3D.playEnemyAttack({ blocked: blocked, revived: willRevive });
        if (b.hearts <= 0 && !b.revive) setTimeout(function () { if (battle3D) battle3D.playDefeat(); }, 450);
      }
      if (willRevive) { b.revive--; b.hearts = 1; toast('✨ ' + T('復活！', 'Revived!')); }
      b.crewWho = 'poo';
      b.crewZh = '不要緊！答錯我不會笑你，看下綠色那個先是正確答案，下一題報仇！';
      b.crewEn = 'No worries! Check the green answer and get the next one!';
      var bc2 = body.querySelector('[data-bcrew]'); if (bc2) bc2.innerHTML = crewBubble(b.crewWho, b.crewZh, b.crewEn);
      refreshHearts();
      var me = body.querySelector('.bkq-arena .bkq-por'); if (me) { me.classList.remove('bkq-hit'); void me.offsetWidth; me.classList.add('bkq-hit'); }
    }
    var wait = (b.hp <= 0 || b.hearts <= 0) ? 1500 : correct ? 800 : 1600;
    setTimeout(function () {
      if (battle !== b) return;
      if (b.hp <= 0) return endBattle(true);
      if (b.hearts <= 0) return endBattle(false);
      b.qi++;
      if (b.qi >= b.qs.length * 2) return endBattle(b.hp <= 0);
      renderBattle();
    }, wait);
  }

  function addXp(n) {
    var ups = [];
    P.xp += n;
    while (P.lv < MAX_LV && P.xp >= xpNeed(P.lv)) { P.xp -= xpNeed(P.lv); P.lv++; ups.push(P.lv); }
    if (P.lv >= MAX_LV) P.xp = Math.min(P.xp, xpNeed(P.lv));
    return ups;
  }
  function addPetXp(n) {
    var pet = P.pet, before = petStage(pet);
    pet.xp += n;
    while (pet.lv < PET_MAX && pet.xp >= petNeed(pet.lv)) { pet.xp -= petNeed(pet.lv); pet.lv++; }
    return petStage(pet) > before ? petStage(pet) : 0;
  }

  function endBattle(win) {
    var b = battle; stopBattle();
    var g = b.g, gd = gradeData(g.id), prevStars = gd.stars[b.idx] || 0;
    if (!win) {
      var m0 = modal('<div class="bkq-big">💦</div><div class="bkq-h">' + T('今次輸了少少！', 'So close!') + '</div>' +
        '<p class="bkq-p">' + T('答對 ' + b.right + ' 題。寵物和角色都會等你再試！', b.right + ' correct. Your hero and pet are ready to try again!') + '</p>' +
        '<button type="button" class="bkq-btn orange" data-r>🔁 ' + T('再試', 'Try again') + '</button> <button type="button" class="bkq-btn ghost" data-m>🗺️ ' + T('返地圖', 'Map') + '</button>');
      var consol = addXp(5); save(); chips();
      m0.querySelector('[data-r]').addEventListener('click', function () { m0.remove(); startBattle(g, b.idx); });
      m0.querySelector('[data-m]').addEventListener('click', function () { m0.remove(); renderMap(g.id); });
      if (consol.length) levelUpFlow(consol, function () {});
      return;
    }
    ensureNurture();
    var happyBonus = petHappy(P.pet);
    var stars = b.wrong === 0 ? 3 : b.wrong === 1 ? 2 : 1;
    gd.stars[b.idx] = Math.max(prevStars, stars);
    P.daily.clears++;
    P.pet.hunger = clamp100((P.pet.hunger || 80) - 6);
    P.pet.clean = clamp100((P.pet.clean || 90) - 8);
    P.pet.mood = clamp100((P.pet.mood || 80) + 6);
    var boss = b.node.k === 'boss', replay = prevStars > 0;
    var xp = (boss ? 60 : 25) + stars * (boss ? 10 : 5) + b.xpBonus;
    if (replay) xp = Math.round(xp / 2);
    var mult = 1;
    if (has(P, 'wisdom')) mult += 0.15;
    if (petStage(P.pet) && P.pet.sp === 'bird') mult += petStage(P.pet) === 2 ? 0.2 : 0.1;
    if (happyBonus) mult += 0.1;
    xp = Math.round(xp * mult);
    var coins = (boss ? 30 : 10) + stars * 5;
    if (has(P, 'starluck')) coins *= 2;
    if (petStage(P.pet) && P.pet.sp === 'cat') coins = Math.round(coins * (petStage(P.pet) === 2 ? 1.4 : 1.2));
    if (happyBonus) coins = Math.round(coins * 1.1);
    var pxp = 12 + stars * 3;
    if (has(P, 'bless')) pxp = Math.round(pxp * 1.3);
    if (has(P, 'nature')) pxp *= 2;
    P.coins += coins;
    if (boss && !replay) P.food = (P.food || 0) + 2;
    var ups = addXp(xp), evo = addPetXp(pxp);
    save(); chips();
    var m = modal('<div class="bkq-big">' + '⭐'.repeat(stars) + '</div>' +
      '<div class="bkq-h">' + (boss ? T('擊敗了頭目！', 'Boss defeated!') : T('過關！', 'Stage clear!')) + '</div>' +
      '<div style="display:flex;justify-content:center;gap:10px;align-items:flex-end">' + portrait(P.cls, P.lv >= LEGEND_LV, true) + petPortrait(P.pet, true) + '</div>' +
      '<p style="font-weight:900;font-size:17px">+' + xp + ' XP · +' + coins + ' 🪙 · 🐾 +' + pxp + (boss && !replay ? ' · 🍎 +2' : '') + (happyBonus ? ' <span class="bkq-tag p">✨元氣+10%</span>' : '') + (replay ? ' <small>(' + T('重玩 XP 減半', 'replay: half XP') + ')</small>' : '') + '</p>' +
      crewBubble(boss ? 'sir' : 'mimi', boss ? '很厲害呀！你擊敗了頭目，記得拿金幣去寵物育成屋獎勵自己的寵物！' : (petName(P.pet) + ' 陪你過了一關，有點肚餓和弄髒了，有空到寵物育成屋照顧牠吧！'), boss ? 'Boss defeated! Treat your pet in Pet Care!' : (petName(P.pet) + ' helped you clear the stage! Visit Pet Care to feed or bathe it.')) +
      '<div class="bkq-bar" style="max-width:320px;margin:0 auto"><i style="width:' + Math.min(100, P.xp / xpNeed(P.lv) * 100) + '%"></i></div>' +
      '<p class="bkq-p">LV ' + P.lv + ' · XP ' + P.xp + '/' + xpNeed(P.lv) + '</p>' +
      (b.idx < NODES.length - 1 ? '<button type="button" class="bkq-btn green" data-n>▶ ' + T('下一關', 'Next stage') + '</button> ' : '') +
      '<button type="button" class="bkq-btn ghost" data-m>🗺️ ' + T('返地圖', 'Map') + '</button>');
    var go = function (fn) { m.remove(); fn(); };
    if (m.querySelector('[data-n]')) m.querySelector('[data-n]').addEventListener('click', function () { go(function () { startBattle(g, b.idx + 1); }); });
    m.querySelector('[data-m]').addEventListener('click', function () { go(function () { renderMap(g.id); }); });
    var after = function () { if (evo) petEvolveFlow(evo, function () {}); };
    if (ups.length) levelUpFlow(ups, after); else after();
  }

  function levelUpFlow(ups, done) {
    var lv = ups[ups.length - 1];
    var t = CLASSES[P.cls].tier;
    var needChange = t < 2 && P.lv >= TIER_LV[t + 1];
    var newSkills = ups.indexOf(LEGEND_LV) >= 0 ? ['legend'] : [];
    var m = modal('<div class="bkq-big">LV UP! ' + lv + '</div>' +
      '<div style="display:flex;justify-content:center">' + portrait(P.cls, P.lv >= LEGEND_LV) + '</div>' +
      (ups.indexOf(10) >= 0 ? '<p class="bkq-p">❤️ ' + T('最大心心 +1', 'Max hearts +1') + '</p>' : '') +
      (newSkills.length ? '<p class="bkq-p">👑 ' + T('你成為了傳說！所有主動技能每關多用 1 次', 'You are a LEGEND! All active skills +1 use') + '</p>' : '') +
      '<button type="button" class="bkq-btn">' + (needChange ? '✨ ' + T('轉職！', 'Class change!') : 'OK') + '</button>');
    m.querySelector('button').addEventListener('click', function () {
      m.remove();
      if (needChange) classChangeFlow(done); else done();
    });
  }

  function classChangeFlow(done) {
    var cur = CLASSES[P.cls], sel = null;
    var m = modal('<div class="bkq-h">✨ ' + T('轉職！選你的新職業', 'Class change! Choose your path') + '</div>' +
      '<p class="bkq-p">' + T('選了就不可以改返轉頭，看清楚技能先選吧！', 'This choice is permanent — check the skills!') + '</p>' +
      '<div class="bkq-choices">' + cur.next.map(function (id) {
        var c = CLASSES[id];
        return '<div class="bkq-choice" data-c="' + id + '"><div style="display:flex;justify-content:center">' + portrait(id, false, true) + '</div>' +
          '<b>' + clsName(id) + '</b><small>' + T(c.role[0], c.role[1]) + '</small>' +
          c.skills.map(function (s) { return '<small>' + SKILLS[s].e + ' <b>' + T(SKILLS[s].zh, SKILLS[s].en) + '</b>：' + T(SKILLS[s].d[0], SKILLS[s].d[1]) + '</small>'; }).join('') + '</div>';
      }).join('') + '</div><button type="button" class="bkq-btn green" disabled data-ok>' + T('確定', 'Confirm') + '</button>');
    m.querySelectorAll('.bkq-choice').forEach(function (c) {
      c.addEventListener('click', function () {
        sel = c.getAttribute('data-c');
        m.querySelectorAll('.bkq-choice').forEach(function (x) { x.classList.toggle('on', x === c); });
        m.querySelector('[data-ok]').disabled = false;
      });
    });
    m.querySelector('[data-ok]').addEventListener('click', function () {
      if (!sel) return;
      P.cls = sel; save(); chips(); m.remove();
      var m2 = modal('<div class="bkq-big">🎊</div><div class="bkq-h">' + T('你現在是「' + clsName(sel) + '」！', 'You are now a ' + clsName(sel) + '!') + '</div>' +
        '<div style="display:flex;justify-content:center">' + portrait(sel) + '</div><button type="button" class="bkq-btn">OK</button>');
      m2.querySelector('button').addEventListener('click', function () { m2.remove(); done(); });
    });
  }

  function petEvolveFlow(stage, done) {
    var m = modal('<div class="bkq-big">' + (stage === 1 ? '🐣' : '🌟') + '</div><div class="bkq-h">' +
      (stage === 1 ? T('寵物蛋孵化了！', 'Your egg hatched!') : T('寵物進化了！', 'Your pet evolved!')) + '</div>' +
      '<div style="display:flex;justify-content:center">' + petPortrait(P.pet) + '</div><p class="bkq-p">' + esc(petName(P.pet)) + '</p><button type="button" class="bkq-btn">OK</button>');
    m.querySelector('button').addEventListener('click', function () { m.remove(); done(); if (tab === 'pet') renderPet(); });
  }

  /* ---------- hero ---------- */
  function renderHero() {
    var st = statsOf(P), max = Math.max(60, st.hp, st.atk, st.def, st.mag);
    var bar = function (lb, v, col) { return '<div class="bkq-stat"><span>' + lb + '</span><div class="bkq-bar" style="height:12px"><i style="width:' + (v / max * 100) + '%;background:' + col + '"></i></div><span>' + v + '</span></div>'; };
    body.innerHTML = '<div class="bkq-row">' +
      '<div class="bkq-card" style="flex:1;min-width:260px;text-align:center">' +
      '<div style="display:flex;justify-content:center">' + portrait(P.cls, P.lv >= LEGEND_LV) + '</div>' +
      '<div class="bkq-h">' + esc(P.name) + '</div><div class="bkq-p">LV ' + P.lv + ' · ' + clsName(P.cls, P.lv >= LEGEND_LV) + ' · ❤️ ' + maxHearts(P) + '</div>' +
      '<div class="bkq-bar"><i style="width:' + Math.min(100, P.xp / xpNeed(P.lv) * 100) + '%"></i></div><div class="bkq-p" style="font-size:12px">XP ' + P.xp + ' / ' + xpNeed(P.lv) + nextMilestone() + '</div>' +
      '<div style="text-align:left">' + bar('HP', st.hp, 'linear-gradient(90deg,#ff9fb2,#ff5d7d)') + bar(T('攻擊', 'ATK'), st.atk, 'linear-gradient(90deg,#ffc078,#f08a3c)') + bar(T('防守', 'DEF'), st.def, 'linear-gradient(90deg,#8fd0ff,#4c9be8)') + bar(T('魔力', 'MAG'), st.mag, 'linear-gradient(90deg,#d0a8ff,#8a46d8)') + '</div>' +
      '<p style="margin-top:10px"><button type="button" class="bkq-btn ghost" data-rename>✏️ ' + T('改名', 'Rename') + '</button> <button type="button" class="bkq-btn ghost" data-reset>♻️ ' + T('重新開始', 'Start over') + '</button></p></div>' +
      '<div class="bkq-card" style="flex:1.3;min-width:280px"><div class="bkq-h">🎯 ' + T('我的技能', 'My skills') + '</div>' +
      skillsOf(P).map(skillRow).join('') +
      '<div class="bkq-h" style="margin-top:14px">🧭 ' + T('我的職業路線', 'My class path') + '</div>' +
      '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' + pathOf(P.cls).map(function (id, i) {
        return (i ? '<span class="bkq-arrow">➜</span>' : '') + '<div class="bkq-tnode me" style="width:80px"><img src="' + img(CLASSES[id].img) + '" alt="">' + clsName(id) + '<span class="lv">Lv' + TIER_LV[CLASSES[id].tier] + '</span></div>';
      }).join('') + (P.lv >= LEGEND_LV ? '<span class="bkq-arrow">➜</span><b>👑 ' + T('傳說', 'Legend') + '</b>' : '') + '</div>' +
      '<p class="bkq-p" style="margin-top:10px">' + T('去「📊 成長圖表」看完全部職業和技能。', 'See every class and skill in 📊 Growth Chart.') + '</p>' +
      crewBubble('bit', '我是 Bit 機械仔！升到 Lv5 和 Lv12 就可以選新職業，能力值和戰鬥技能都會不同。', 'I am Bit! At Lv5 and Lv12 you can change class and unlock new battle skills.') + '</div></div>';
    body.querySelector('[data-rename]').addEventListener('click', function () {
      var n = prompt(T('新名字', 'New name'), P.name); if (n && n.trim()) { P.name = n.trim().slice(0, 12); save(); renderHero(); }
    });
    body.querySelector('[data-reset]').addEventListener('click', function () {
      if (confirm(T('真是要刪除角色、寵物和所有進度，重新開始？', 'Delete your hero, pet and all progress?'))) { P = null; try { localStorage.removeItem(skey()); } catch (e) {} show('quest'); }
    });
  }
  function skillRow(s) {
    var S = SKILLS[s];
    return '<div class="bkq-skl"><b>' + S.e + '</b><div><strong>' + T(S.zh, S.en) + '</strong><span class="bkq-tag' + (S.type === 'passive' ? ' p' : '') + '">' + (S.type === 'passive' ? T('被動', 'Passive') : T('主動', 'Active') + ' ×' + S.uses) + '</span><br><small>' + T(S.d[0], S.d[1]) + '</small></div></div>';
  }

  /* ---------- pet nurturing room ---------- */
  function renderPet() {
    ensureNurture();
    var pet = P.pet, s = PETS[pet.sp], stg = petStage(pet), happy = petHappy(pet);
    var disc = has(P, 'nature') ? 0.5 : 1;
    var pApple = Math.round(10 * disc), pCake = Math.round(25 * disc), pToy = Math.round(15 * disc), pBath = Math.round(5 * disc);
    var statBar = function (lb, v, col) {
      return '<div class="bkq-stat"><span style="width:62px">' + lb + '</span><div class="bkq-bar" style="height:11px"><i style="width:' + v + '%;background:' + col + '"></i></div><span>' + v + '%</span></div>';
    };
    var petTalk = pet.hunger < 45 ? T('「咕嚕咕嚕…有沒有蘋果食呀？」', '"Grr… got an apple?"')
      : pet.clean < 50 ? T('「身上有點塵，想沖泡泡浴！」', '"A bit dusty — bubble bath please!"')
      : happy ? T('「元氣滿滿！一起去闖關吧 ✨」', '"Feeling great! Let us go quest! ✨"')
      : T('「陪我玩下或者去答英文題吧～」', '"Play with me or let us answer English questions!"');
    body.innerHTML =
      crewBubble('mimi', '歡迎來到寵物育成屋！我是 Mimi 喵老師。保持飽食、心情和清潔平均 ≥ 75%，寵物就會「元氣滿滿」，過關 XP 和金幣額外 +10%！', 'Welcome to Pet Care! Keep hunger, mood & cleanliness at 75%+ for a +10% XP & coin bonus!') +
      '<div class="bkq-row"><div class="bkq-card" style="flex:1;min-width:270px;text-align:center">' +
      (happy ? '<div class="bkq-badge-happy">✨ ' + T('元氣滿滿 · 過關 XP/金幣 +10%', 'Super Happy · +10% XP & coins') + '</div>' : '') +
      '<div style="display:flex;justify-content:center">' + petPortrait(pet) + '</div>' +
      '<div class="bkq-h" style="margin-bottom:2px">' + esc(petName(pet)) + ' <small style="color:#9a8fd0">Lv ' + pet.lv + '</small></div>' +
      '<div class="bkq-p" style="font-size:13px;color:#7b5cf5;margin-bottom:6px">' + petTalk + '</div>' +
      '<div class="bkq-bar pet"><i style="width:' + (pet.lv >= PET_MAX ? 100 : Math.min(100, pet.xp / petNeed(pet.lv) * 100)) + '%"></i></div>' +
      '<div class="bkq-p" style="font-size:12px">' + (pet.lv >= PET_MAX ? 'MAX' : 'XP ' + pet.xp + ' / ' + petNeed(pet.lv)) + ' · 💗 ' + T('親密度 ', 'Bond ') + (pet.love || 0) + '</div>' +
      '<div style="text-align:left;margin:8px 0">' +
      statBar('🍗 ' + T('飽食', 'Food'), pet.hunger, 'linear-gradient(90deg,#ffc078,#f08a3c)') +
      statBar('😊 ' + T('心情', 'Mood'), pet.mood, 'linear-gradient(90deg,#ff9fb2,#ff5d7d)') +
      statBar('🧼 ' + T('清潔', 'Clean'), pet.clean, 'linear-gradient(90deg,#7bdcff,#4c9be8)') + '</div>' +
      '<p class="bkq-p" style="font-size:12.5px">' + (stg ? '✅ ' + T('戰鬥加成：', 'Battle bonus: ') + T(s.bonus[0], s.bonus[1]) : '🥚 ' + T('寵物 Lv' + PET_HATCH + ' 孵化，孵化後先有戰鬥加成', 'Hatches at pet Lv' + PET_HATCH + '; bonus after hatching')) + '</p>' +
      '<div class="bkq-caregrid">' +
      '<button type="button" class="bkq-care" data-act="apple"><b>🍎 ' + T('餵蘋果', 'Apple') + '</b><small>' + (P.food > 0 ? T('免費 ×' + P.food, 'Free ×' + P.food) : pApple + ' 🪙') + ' · 🍗+30 XP+15</small></button>' +
      '<button type="button" class="bkq-care" data-act="cake"><b>🍰 ' + T('彩虹蛋糕', 'Cake') + '</b><small>' + pCake + ' 🪙 · 🍗+60 😊+30 XP+40</small></button>' +
      '<button type="button" class="bkq-care" data-act="play"><b>🧸 ' + T('陪他玩', 'Play') + '</b><small>' + pToy + ' 🪙 · 😊+40 💗+2 XP+20</small></button>' +
      '<button type="button" class="bkq-care" data-act="bath"><b>🛁 ' + T('泡泡浴', 'Bath') + '</b><small>' + pBath + ' 🪙 · 🧼100% 😊+20 XP+10</small></button>' +
      '<button type="button" class="bkq-care" data-act="pat"><b>🤚 ' + T('摸摸', 'Pat') + '</b><small>' + T('免費', 'Free') + ' (' + (P.daily.pats || 0) + '/3) · 😊+15 XP+5</small></button>' +
      '<button type="button" class="bkq-care" data-act="nick"><b>✏️ ' + T('改名', 'Rename') + '</b><small>' + T('幫寵物建一個名', 'Name your pet') + '</small></button>' +
      '</div></div>' +
      '<div class="bkq-card" style="flex:1.1;min-width:270px"><div class="bkq-h">🧬 ' + T('進化路線', 'Evolution') + '</div>' +
      '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center">' + [0, 1, 2, 3].map(function (k) {
        var lvReq = [1, PET_HATCH, PET_EVOLVE, PET_AWAKEN][k];
        return (k ? '<span class="bkq-arrow">➜</span>' : '') + '<div class="bkq-tnode' + (stg >= k ? (stg === k ? ' me' : '') : ' lock') + '" style="width:86px"><img src="' + img(s.imgs[k]) + '" alt="">' + T(s.names[k][0], s.names[k][1]) + '<span class="lv">' + T('Lv', 'Lv') + lvReq + '</span></div>';
      }).join('') + '</div>' +
      '<p class="bkq-p" style="margin-top:12px">🐾 ' + T('每過一關寵物都會得到 XP；擊敗頭目送 🍎×2。牧師、森林祭司令寵物大得更快，森林祭司買食物還半價！', 'Pets gain XP every stage; bosses give 🍎×2. Clerics and Druids raise pets faster, and Druids get half-price care!') + '</p>' +
      '<div class="bkq-h" style="margin-top:12px">🎒 ' + T('星靈拍檔隊伍（11 種可收服 · 點擊切換／星晶收服）', 'Star Companion Party (11 Tameable · Tap to Switch / Tame)') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:8px;margin-bottom:10px">' +
      Object.keys(PETS).map(function (sp) {
        var ps = PETS[sp], owned = !!(P.pets && P.pets[sp]), active = P.pet.sp === sp;
        var pt = owned ? P.pets[sp] : { sp: sp, lv: ps.wild ? 2 : 1, xp: 0 };
        var st2 = petStage(pt);
        return '<button type="button" class="bkq-care" data-switch-pet="' + sp + '" style="' + (active ? 'border-color:#10b981;background:#ecfdf5' : (!owned ? 'opacity:.85;background:#f8fafc' : '')) + '">' +
          '<b>' + (ps.elem || '🐾') + ' ' + T(ps.zh, ps.en) + '</b>' +
          '<small>' + (active ? '✅ ' + T('跟隨中', 'Following') : (owned ? '🔄 ' + T('切換 Lv' + pt.lv, 'Switch Lv' + pt.lv) : (ps.wild ? '🔮1 / 🪙50 ' + T('收服', 'Tame') : '🥚 50 🪙 ' + T('領養', 'Adopt')))) + '</small>' +
          '<small style="font-size:10.5px;opacity:.85">' + T(ps.names[st2][0], ps.names[st2][1]) + '</small></button>';
      }).join('') + '</div>' +
      crewBubble('poo', '記得每日回來摸下他、餵下他，元氣滿滿先打得贏大魔王！', 'Come back daily to pat and feed it — a happy pet helps you beat bosses!') + '</div></div>';
    function bounce() {
      var por = body.querySelector('.bkq-por'); if (!por) return;
      if (por.__bk3dCtrl && por.__bk3dCtrl.react) por.__bk3dCtrl.react();
      por.classList.remove('bkq-hit'); void por.offsetWidth; por.classList.add('bkq-hit');
    }
    body.querySelectorAll('[data-switch-pet]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sp = btn.getAttribute('data-switch-pet');
        if (!PETS[sp]) return;
        P.pets = P.pets || {};
        if (P.pets[sp]) {
          P.pet = P.pets[sp];
          save(); chips(); renderPet();
          toast('🐾 ' + T('已切換拍檔：', 'Switched companion: ') + petName(P.pet));
        } else {
          var useCrystal = (P.crystals || 0) >= 1;
          var price = 50;
          if (!useCrystal && (P.coins || 0) < price) return toast(T('需要 1 顆 🔮星晶 或 50 🪙 金幣收服新拍檔！去野外收服戰或做練習賺取吧！', 'Need 1 🔮 Star Crystal or 50 🪙 coins to tame!'));
          if (useCrystal) P.crystals--; else P.coins -= price;
          var startLv = PETS[sp].wild ? 2 : 1;
          var np = { sp: sp, lv: startLv, xp: 0, nick: '', hunger: 92, mood: 95, clean: 100, love: 1, lastDecay: Date.now() };
          P.pets[sp] = np;
          P.pet = np;
          save(); chips(); renderPet();
          try { window.dispatchEvent(new CustomEvent('bkq-updated')); } catch (e2) {}
          toast('🔮 ' + T('成功收服星靈拍檔：', 'Tamed Star Companion: ') + T(PETS[sp].zh, PETS[sp].en) + '!');
        }
      });
    });
    body.querySelectorAll('[data-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var a = btn.getAttribute('data-act');
        if (a === 'nick') {
          var n = prompt(T('寵物名', 'Pet name'), petName(pet));
          if (n && n.trim()) { pet.nick = n.trim().slice(0, 10); save(); renderPet(); }
          return;
        }
        if (a === 'pat') {
          if ((P.daily.pats || 0) >= 3) return toast(T('今天摸夠 3 次了，明天再來 💗', 'Patted 3 times today — come back tomorrow 💗'));
          P.daily.pats = (P.daily.pats || 0) + 1;
          P.daily.care++;
          pet.mood = clamp100(pet.mood + 15);
          pet.love = (pet.love || 0) + 1;
          var evoP = addPetXp(5); save(); bounce(); toast('💗 😊+15 · XP+5');
          if (evoP) petEvolveFlow(evoP, function () {}); else setTimeout(renderPet, 350);
          return;
        }
        var cost = a === 'apple' ? (P.food > 0 ? 0 : pApple) : a === 'cake' ? pCake : a === 'play' ? pToy : pBath;
        if (cost > P.coins) return toast(T('金幣不夠，去闖關累積金幣吧！', 'Not enough coins — clear stages to earn more!'));
        if (a === 'apple' && P.food > 0) P.food--; else P.coins -= cost;
        P.daily.care++;
        var pxp = 0, msg = '';
        if (a === 'apple') { pet.hunger = clamp100(pet.hunger + 30); pet.love = (pet.love || 0) + 1; pxp = 15; msg = '🍎 🍗+30 · XP+15'; }
        else if (a === 'cake') { pet.hunger = clamp100(pet.hunger + 60); pet.mood = clamp100(pet.mood + 30); pet.love = (pet.love || 0) + 2; pxp = 40; msg = '🍰 🍗+60 😊+30 · XP+40'; }
        else if (a === 'play') { pet.mood = clamp100(pet.mood + 40); pet.hunger = clamp100(pet.hunger - 5); pet.love = (pet.love || 0) + 2; pxp = 20; msg = '🧸 😊+40 💗+2 · XP+20'; }
        else if (a === 'bath') { pet.clean = 100; pet.mood = clamp100(pet.mood + 20); pet.love = (pet.love || 0) + 1; pxp = 10; msg = '🛁 🧼100% 😊+20 · XP+10'; }
        var evo = addPetXp(pxp); save(); chips(); bounce(); toast(msg);
        if (evo) petEvolveFlow(evo, function () {}); else setTimeout(renderPet, 300);
      });
    });
  }

  /* ---------- growth chart ---------- */
  function lvReward(lv) {
    var r = [];
    if (lv === 1) r.push(['🧑‍🎓', T('見習冒險者 · 💡提示', 'Apprentice · 💡Hint')]);
    if (lv === 5) r.push(['✨', T('第一次轉職：劍士／魔法師／牧師／騎士', '1st class change: Swordsman / Mage / Cleric / Knight')]);
    if (lv === 10) r.push(['❤️', T('最大心心 +1', 'Max hearts +1')]);
    if (lv === 12) r.push(['🌟', T('第二次轉職：8 種高級職業', '2nd class change: 8 advanced classes')]);
    if (lv === 15) r.push(['🎖️', T('稱號「勇者」', 'Title: Brave')]);
    if (lv === LEGEND_LV) r.push(['👑', T('成為傳說：主動技能 +1 次，心心 +1', 'Legend: +1 active skill use, +1 heart')]);
    if (lv === 25) r.push(['🏅', T('稱號「英雄」', 'Title: Hero')]);
    if (lv === MAX_LV) r.push(['🏆', T('滿級「闖關大師」', 'MAX: Quest Master')]);
    return r;
  }
  function renderGrowth() {
    var me = P ? P.lv : 0;
    var col = function (lv) { return lv >= LEGEND_LV ? 'linear-gradient(180deg,#ffd36b,#f0a52a)' : lv >= 12 ? 'linear-gradient(180deg,#ff8fb3,#e0405f)' : lv >= 5 ? 'linear-gradient(180deg,#a68cff,#6a4ae2)' : 'linear-gradient(180deg,#5fe0b0,#1f9e78)'; };
    var bars = '';
    for (var lv = 1; lv <= MAX_LV; lv++) {
      var rw = lvReward(lv);
      bars += '<div class="b' + (lv > me ? ' lock' : '') + (lv === me ? ' me' : '') + '" data-lv="' + lv + '" style="height:' + (20 + lv * 4.6) + 'px;background:' + col(lv) + '">' + (rw.length ? '<em>' + rw[0][0] + '</em>' : '') + '<span>' + lv + '</span></div>';
    }
    body.innerHTML =
      (P ? '<div class="bkq-card" style="display:flex;gap:12px;align-items:center;margin-bottom:14px;flex-wrap:wrap">' + portrait(P.cls, P.lv >= LEGEND_LV, true) +
        '<div style="flex:1;min-width:200px"><div class="bkq-h" style="margin:0">' + esc(P.name) + ' · LV ' + P.lv + ' · ' + clsName(P.cls, P.lv >= LEGEND_LV) + '</div>' +
        '<div class="bkq-bar" style="margin:6px 0"><i style="width:' + Math.min(100, P.xp / xpNeed(P.lv) * 100) + '%"></i></div>' +
        '<div class="bkq-p" style="margin:0">XP ' + P.xp + ' / ' + xpNeed(P.lv) + ' · ⭐ ' + totalStars() + ' · 🪙 ' + P.coins + nextMilestone() + '</div></div></div>'
        : '<div class="bkq-card" style="margin-bottom:14px"><div class="bkq-h">📊 ' + T('成長圖表', 'Growth Chart') + '</div><p class="bkq-p">' + T('未有角色？去「🗺️ 闖關」建立角色，答對題目累積 XP 升級。', 'No hero yet? Create one in 🗺️ Quest and earn XP.') + '</p></div>') +
      '<div class="bkq-card"><div class="bkq-h">📈 ' + T('等級路線（按柱看獎勵）', 'Level path (tap a bar)') + '</div>' +
      '<p class="bkq-p">' + T('答對累積 XP → LV UP。Lv5、Lv12 轉職，Lv20 成為傳說。', 'Earn XP → LV UP. Class change at Lv5 & Lv12, Legend at Lv20.') + '</p>' +
      '<div class="bkq-lvchart">' + bars + '</div><div style="height:22px"></div><div data-lvinfo class="bkq-skl" style="display:block"></div></div>' +
      '<div class="bkq-card" style="margin-top:14px"><div class="bkq-h">🌳 ' + T('轉職表（按角色看技能）', 'Class tree (tap a class)') + '</div>' +
      '<div class="bkq-tree"><svg></svg>' + treeRows() + '</div><div data-clsinfo></div></div>' +
      '<div class="bkq-card" style="margin-top:14px"><div class="bkq-h">🐾 ' + T('寵物進化', 'Pet evolution') + '</div>' +
      Object.keys(PETS).map(function (k) {
        var s = PETS[k];
        return '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0"><b style="width:70px">' + T(s.zh, s.en) + '</b>' + [0, 1, 2].map(function (i) {
          return (i ? '<span class="bkq-arrow">➜</span>' : '') + '<div class="bkq-tnode" style="width:80px"><img src="' + img(s.imgs[i]) + '" alt="">' + T(s.names[i][0], s.names[i][1]) + '<span class="lv">Lv' + [1, PET_HATCH, PET_EVOLVE][i] + '</span></div>';
        }).join('') + '<small style="color:#6b6390;flex:1;min-width:160px">' + T(s.bonus[0], s.bonus[1]) + '</small></div>';
      }).join('') + '</div>' +
      '<div class="bkq-card" style="margin-top:14px"><div class="bkq-h">👾 ' + T('怪物與大魔王圖鑑（彩色原畫 · 按 🔄 3D 可旋轉模型）', 'Enemies & Bosses Bestiary (Colorful Art · Tap 🔄 3D to spin)') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">' +
      GRADES.map(function (g) {
        return '<div style="text-align:center;background:#f8f5ff;border:1.5px solid #e4dcff;border-radius:14px;padding:8px">' +
          '<div style="display:flex;justify-content:center">' + enemyPortrait(g.be, true, g.id, true) + '</div>' +
          '<b style="display:block;font-size:12px;margin-top:4px">' + g.id + ' · ' + esc(T(g.boss[0], g.boss[1])) + '</b></div>';
      }).join('') +
      Object.keys(MOB_NAMES).map(function (em) {
        var nm = MOB_NAMES[em];
        return '<div style="text-align:center;background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:14px;padding:8px">' +
          '<div style="display:flex;justify-content:center">' + enemyPortrait(em, false, 'P1', true) + '</div>' +
          '<b style="display:block;font-size:12px;margin-top:4px">' + esc(T(nm[0], nm[1])) + '</b></div>';
      }).join('') +
      '</div></div>';

    var info = body.querySelector('[data-lvinfo]');
    var showLv = function (lv) {
      var rw = lvReward(lv);
      info.innerHTML = '<b>LV ' + lv + '</b> · ' + T('需要 XP ', 'XP needed ') + xpNeed(lv) + '<br>' + (rw.length ? rw.map(function (r) { return r[0] + ' ' + r[1]; }).join('<br>') : T('能力值上升（HP／攻擊／防守／魔力）', 'Stats go up (HP / ATK / DEF / MAG)'));
    };
    showLv(Math.max(1, me || 5));
    body.querySelectorAll('.bkq-lvchart .b').forEach(function (b) { b.addEventListener('click', function () { showLv(+b.getAttribute('data-lv')); }); });
    body.querySelectorAll('.bkq-tnode[data-c]').forEach(function (n) { n.addEventListener('click', function () { classInfo(n.getAttribute('data-c')); }); });
    classInfo(P ? P.cls : 'apprentice');
    requestAnimationFrame(drawTree);
  }
  function treeRows() {
    var mine = P ? pathOf(P.cls) : [];
    var node = function (id) {
      var c = CLASSES[id], cls = 'bkq-tnode';
      if (P && P.cls === id) cls += ' me'; else if (mine.indexOf(id) >= 0) cls += ' path';
      else if (!P || P.lv < TIER_LV[c.tier] || (c.from && mine.indexOf(c.from) < 0 && c.tier > 0)) cls += ' lock';
      return '<div class="' + cls + '" data-c="' + id + '"><img src="' + img(c.img) + '" alt="">' + clsName(id) + '<span class="lv">Lv' + TIER_LV[c.tier] + '</span></div>';
    };
    var t1 = CLASSES.apprentice.next, t2 = [];
    t1.forEach(function (id) { t2 = t2.concat(CLASSES[id].next); });
    return '<div class="bkq-trow">' + node('apprentice') + '</div><div class="bkq-trow">' + t1.map(node).join('') + '</div><div class="bkq-trow">' + t2.map(node).join('') + '</div>';
  }
  function drawTree() {
    var tree = body.querySelector('.bkq-tree'); if (!tree) return;
    var svg = tree.querySelector('svg'), r0 = tree.getBoundingClientRect();
    svg.setAttribute('width', tree.scrollWidth); svg.setAttribute('height', tree.scrollHeight);
    var mine = P ? pathOf(P.cls) : [], d = '';
    var pos = function (id) {
      var el = tree.querySelector('[data-c="' + id + '"] img'); if (!el) return null;
      var r = el.getBoundingClientRect();
      return { x: r.left - r0.left + tree.scrollLeft + r.width / 2, top: r.top - r0.top, bot: r.bottom - r0.top };
    };
    Object.keys(CLASSES).forEach(function (id) {
      var c = CLASSES[id]; if (!c.from) return;
      var a = pos(c.from), b = pos(id); if (!a || !b) return;
      var mid = (a.bot + b.top) / 2, on = mine.indexOf(id) >= 0;
      d += '<path d="M' + a.x + ' ' + (a.bot + 18) + ' V' + mid + ' H' + b.x + ' V' + (b.top - 2) + '" fill="none" stroke="' + (on ? '#ffb020' : CLASSES[id].tier === 1 ? '#8f7ae0' : '#c9bdf5') + '" stroke-width="' + (on ? 5 : 3) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    });
    svg.innerHTML = d;
  }
  function classInfo(id) {
    var c = CLASSES[id], host = body.querySelector('[data-clsinfo]'); if (!host) return;
    var g = c.grow;
    host.innerHTML = '<div class="bkq-row" style="align-items:center;margin-top:6px">' + portrait(id, false, true) +
      '<div style="flex:1;min-width:220px"><div class="bkq-h" style="margin:0">' + clsName(id) + ' <span class="bkq-tag">Lv' + TIER_LV[c.tier] + '+</span></div>' +
      '<p class="bkq-p" style="margin:2px 0">' + T(c.role[0], c.role[1]) + ' · ❤️ ' + c.hp + '</p>' +
      '<p class="bkq-p" style="margin:2px 0;font-size:12px">' + T('每升 1 級：', 'Per level: ') + 'HP+' + g[0] + ' · ' + T('攻', 'ATK') + '+' + g[1] + ' · ' + T('防', 'DEF') + '+' + g[2] + ' · ' + T('魔', 'MAG') + '+' + g[3] + '</p>' +
      c.skills.map(skillRow).join('') +
      (c.next ? '<p class="bkq-p" style="font-size:12px">➜ ' + T('可以轉職做：', 'Can become: ') + c.next.map(function (n) { return clsName(n); }).join(T('、', ', ')) + '</p>' : '<p class="bkq-p" style="font-size:12px">👑 ' + T('Lv20 成為「傳說·' + c.zh + '」', 'Lv20: Legend ' + c.en) + '</p>') +
      '</div></div>';
    hydrate3DPortraits(host);
  }
  window.addEventListener('resize', function () { if (ov && !ov.classList.contains('hide') && tab === 'growth') drawTree(); });

  /* ---------- open / close ---------- */
  function open(t, gradeId) {
    build();
    function go() {
      load();
      show(t || 'quest');
      if (gradeId && P && (t === 'quest' || !t) && GRADES.some(function (g) { return g.id === gradeId; })) {
        renderMap(gradeId);
        hydrate3DPortraits(body);
      }
    }
    try {
      if (window.BKMode && window.BKMode.ensure) window.BKMode.ensure('quest').then(go, go);
      else go();
    } catch (e) { go(); }
    ov.classList.remove('hide');
    document.documentElement.style.overflow = 'hidden';
  }
  function close() {
    if (battle && !confirm(T('離開這關？今關進度不會保存。', 'Leave this stage? Progress will be lost.'))) return;
    stopBattle();
    if (ov) ov.classList.add('hide');
    document.documentElement.style.overflow = '';
  }

  /* =====================================================================
   * HOOK ALL ENTRY POINTS (homepage cards, chat dock, world buttons, BKLab)
   * ===================================================================== */
  function hookLab() {
    if (window.BKLab && typeof window.BKLab.open === 'function' && !window.BKLab.open.__bkq) {
      var fn = function (mode) { open(mode === 'progress' ? 'growth' : 'quest'); };
      fn.__bkq = true;
      window.BKLab.open = fn;
    }
  }
  hookLab();
  window.addEventListener('DOMContentLoaded', hookLab);
  window.addEventListener('load', hookLab);

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('[data-open="guide"],[data-open="progress"],[data-lab="guide"],[data-lab="progress"]');
    if (!t || (ov && ov.contains(t))) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var m = t.getAttribute('data-open') || t.getAttribute('data-lab');
    open(m === 'progress' ? 'growth' : 'quest');
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target && e.target.closest && e.target.closest('.bk3d-card[data-open="guide"],.bk3d-card[data-open="progress"],.bk3d-mini [data-open]');
    if (!t || e.target.tagName === 'BUTTON') return;
    e.preventDefault(); e.stopImmediatePropagation();
    open(t.getAttribute('data-open') === 'progress' ? 'growth' : 'quest');
  }, true);

  // Rename all old labels across homepage, chat room quick chips, and world entry
  var RENAME = [
    ['立體闖關世界', '英文 RPG 闖關 × 寵物育成'], ['A WORLD IN 3D', 'ENGLISH RPG QUEST × PET RAISING'],
    ['3D 圖片、可點擊的路線解說和成長圖表；吳SIR、屎屎人、Mimi 和 Bit 由頭到尾陪你聊天。', '由見習冒險者出發：答英文累積 XP、Lv5／Lv12 轉職、孵蛋養大寵物；吳SIR 和 Mimi 小助手帶你由新手打到大魔王。'],
    ['3D art, clickable route and progress demos; Mr Ng, Poo Pal, Mimi and Bit chat with you all the way.', 'Start as an Apprentice: earn XP, change class at Lv5 & Lv12, hatch & raise your pet with Mr Ng and Mimi!'],
    ['闖關路線示意圖', '闖關'], ['LEARNING PATH DIAGRAM', 'QUEST'],
    ['由生字、文法去到閱讀，一關一關升級，最後打大魔王。', '選年級，用自己的角色闖關：答對升級、轉職、養寵物，最後挑戰頭目！'],
    ['From new words to grammar to reading — climb one stage at a time, then face the boss.', 'Pick a grade and quest with your own hero: level up, change class, raise a pet, beat the boss!'],
    ['講解＋試玩（家長／學生）', '開始闖關（學生／家長）'], ['EXPLAIN + TRY (PARENTS / STUDENTS)', 'START QUEST (STUDENTS / PARENTS)'],
    ['先去「講解＋試玩」看路線，家長都可以陪著一起看。', '先去「闖關」建立你的冒險者和領養寵物蛋，家長可以陪著一起玩！'],
    ['先去「講解+試玩」看路線，家長都可以陪著一起看。', '先去「闖關」建立你的冒險者和領養寵物蛋，家長可以陪著一起玩！'],
    ['想快點看升級效果？去「成長圖表」按快速升關試玩。', '想去看 Lv1–30 獎勵、轉職樹狀圖和寵物進化？打開「成長圖表」就一目了然！'],
    ['成長快速升關', '成長圖表'], ['QUICK LEVEL-UP', 'GROWTH CHART'],
    ['講解＋試玩', '闖關'], ['講解+試玩', '闖關'], ['EXPLAIN + TRY', 'QUEST'],
    ['成長試玩', '成長圖表'], ['PROGRESS DEMO', 'GROWTH CHART'],
    ['答對累積 XP、拿星星，看著自己一路升 LV。', '看完 Lv1–30 等級獎勵、轉職樹狀圖、技能和寵物進化。'],
    ['選年級和課題，題目每次隨機：Grammar／生字／Preposition／讀寫', 'P1–P6、F1–F3 每級 7 關：學字 → 文法 → 閱讀 → 挑戰頭目（含轉職＋寵物育成）'],
    ['Pick a grade and topic — fresh randomized questions: Grammar, Vocabulary, Prepositions, Reading & Writing', 'P1–P6, F1–F3, 7 stages each: Words → Grammar → Reading → Boss (Class Tree + Pet Care)']
  ];
  function renameIn(root) {
    if (!root || !root.querySelectorAll) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      var v = n.nodeValue;
      if (!v || !v.trim() || (ov && ov.contains(n))) return;
      RENAME.forEach(function (r) { if (v.indexOf(r[0]) >= 0) v = v.split(r[0]).join(r[1]); });
      if (v !== n.nodeValue) n.nodeValue = v;
    });
  }
  function scanRename() {
    hookLab();
    document.querySelectorAll('.bk3d-head,.bk3d-card,.bk3d-mini,.bk3d-pop,.bkcast-dock,.bkw-entry-actions,.bk3d-lines').forEach(renameIn);
  }
  var rq = false;
  new MutationObserver(function () { if (!rq) { rq = true; setTimeout(function () { rq = false; scanRename(); }, 50); } })
    .observe(document.documentElement, { childList: true, subtree: true });
  scanRename();

  /* =====================================================================
   * SHARED WORLD BRIDGE (Training Ground + Arena rewards & avatars)
   * ===================================================================== */
  var PEND_KEY = 'bkq_pending_v1';
  function takePending() {
    try {
      var d = JSON.parse(localStorage.getItem(PEND_KEY) || 'null');
      if (d && (d.xp || d.coins || d.petXp)) { localStorage.removeItem(PEND_KEY); return d; }
    } catch (e) {}
    return null;
  }
  function imgUrl(n) { return BASE + 'quest/' + (ART_FALLBACK[n] || n) + '.jpg'; }
  function avatarInfo() {
    load();
    if (!P) return null;
    var c = CLASSES[P.cls], ps = PETS[P.pet.sp], stg = petStage(P.pet);
    return {
      name: P.name, cls: P.cls, clsName: clsName(P.cls, P.lv >= LEGEND_LV), lv: P.lv, legend: P.lv >= LEGEND_LV,
      heroKey: c.img, heroUrl: imgUrl(c.img),
      petSp: P.pet.sp, petStage: stg, petKey: ps.imgs[stg], petUrl: imgUrl(ps.imgs[stg]), petName: petName(P.pet), petLv: P.pet.lv || 1,
      petHappy: petHappy(P.pet), petBonus: T(ps.bonus[0], ps.bonus[1]),
      xp: P.xp || 0, xpNeed: xpNeed(P.lv), food: P.food || 0,
      coins: P.coins
    };
  }

  function calcPetBonuses(baseXp, baseCoins, basePetXp) {
    if (!P || !P.pet) return { xp: baseXp, coins: baseCoins, petXp: basePetXp, tag: '' };
    var stg = petStage(P.pet), sp = P.pet.sp;
    var xpM = 1, coinM = 1, petM = 1, tags = [];
    if (has(P, 'wisdom')) xpM += 0.15;
    if (has(P, 'starluck')) coinM *= 2;
    if (has(P, 'bless')) petM += 0.3;
    if (has(P, 'nature')) petM *= 2;
    if (stg >= 1 && sp === 'bird') { xpM += (stg >= 2 ? 0.2 : 0.1); tags.push('🐦+' + (stg >= 2 ? '20' : '10') + '%XP'); }
    if (stg >= 1 && sp === 'cat') { coinM += (stg >= 2 ? 0.4 : 0.2); tags.push('🦁+' + (stg >= 2 ? '40' : '20') + '%🪙'); }
    if (stg >= 1 && sp === 'dragon') { tags.push('🐉' + T('火龍連攜', 'Dragon Assist')); }
    if (petHappy(P.pet)) { xpM += 0.1; coinM += 0.1; tags.push('✨+10%'); }
    return {
      xp: Math.max(0, Math.round((baseXp || 0) * xpM)),
      coins: Math.max(0, Math.round((baseCoins || 0) * coinM)),
      petXp: Math.max(0, Math.round((basePetXp || 0) * petM)),
      tag: tags.join(' ')
    };
  }

  function grantSilent(opts) {
    opts = opts || {};
    load();
    if (!P) {
      var cur = { xp: 0, coins: 0, petXp: 0 };
      try { cur = JSON.parse(localStorage.getItem(PEND_KEY) || 'null') || cur; } catch (e) {}
      cur.xp += Math.max(0, Math.round(opts.xp || 0));
      cur.coins += Math.max(0, Math.round(opts.coins || 0));
      cur.petXp += Math.max(0, Math.round(opts.petXp || 0));
      try { localStorage.setItem(PEND_KEY, JSON.stringify(cur)); } catch (e) {}
      return { pending: true, xp: opts.xp || 0, coins: opts.coins || 0, petXp: opts.petXp || 0 };
    }
    ensureNurture();
    var b = calcPetBonuses(opts.xp || 0, opts.coins || 0, opts.petXp || 0);
    P.coins += b.coins;
    if (opts.food) P.food = (P.food || 0) + Math.max(0, Math.round(opts.food));
    if (opts.rightInc) P.daily.right = (P.daily.right || 0) + opts.rightInc;
    if (opts.clearInc) P.daily.clears = (P.daily.clears || 0) + opts.clearInc;
    var ups = addXp(b.xp), evo = addPetXp(b.petXp);
    save();
    refreshTrainPill();
    refreshPetDockUI();
    try { window.dispatchEvent(new CustomEvent('bkq-updated')); } catch (e) {}
    return { lv: P.lv, petLv: P.pet ? P.pet.lv : 1, ups: ups, evo: evo, xp: b.xp, coins: b.coins, petXp: b.petXp, tag: b.tag };
  }
  function showRewardBanner(title, detail, goTab) {
    var old = document.querySelector('.bkq-banner'); if (old) old.remove();
    var info = avatarInfo();
    var b = document.createElement('div'); b.className = 'bkq-banner'; b.setAttribute('data-notr', '1');
    b.innerHTML = (info ? '<img src="' + info.heroUrl + '" alt="">' : '<span style="font-size:28px">⚔️</span>') +
      '<div class="bt"><b>' + esc(title) + '</b>' + esc(detail) + '</div>' +
      '<button type="button">' + (info ? T('🐾 養寵物', '🐾 Pet Care') : T('✨ 建角色', '✨ Create Hero')) + '</button>';
    b.querySelector('button').addEventListener('click', function () { b.remove(); open(info ? (goTab || 'pet') : 'quest'); });
    document.body.appendChild(b);
    setTimeout(function () { if (b.parentNode) b.remove(); }, 6500);
  }
  function grantReward(opts) {
    opts = opts || {};
    var xp = Math.max(0, Math.round(opts.xp || 0)), coins = Math.max(0, Math.round(opts.coins || 0)), pxp = Math.max(0, Math.round(opts.petXp || 0));
    var src = opts.source || T('冒險者訓練場', 'Training Ground');
    if (!xp && !coins && !pxp) return null;
    load();
    if (!P) {
      var cur = { xp: 0, coins: 0, petXp: 0 };
      try { cur = JSON.parse(localStorage.getItem(PEND_KEY) || 'null') || cur; } catch (e) {}
      cur.xp += xp; cur.coins += coins; cur.petXp += pxp;
      try { localStorage.setItem(PEND_KEY, JSON.stringify(cur)); } catch (e) {}
      showRewardBanner('⚔️ ' + src + T('獎勵已暫存！', ' reward saved!'), '+' + xp + ' XP · +' + coins + ' 🪙' + T('（建立 RPG 角色即領取）', ' (Create your hero to claim)'), 'quest');
      return { pending: true, xp: xp, coins: coins, petXp: pxp };
    }
    ensureNurture();
    var b2 = calcPetBonuses(xp, coins, pxp);
    xp = b2.xp; coins = b2.coins; pxp = b2.petXp;
    if (opts.food) P.food = (P.food || 0) + Math.max(0, Math.round(opts.food));
    P.coins += coins;
    var ups = addXp(xp), evo = addPetXp(pxp);
    save();
    if (ov && !ov.classList.contains('hide')) chips();
    refreshTrainPill();
    refreshPetDockUI();
    try { window.dispatchEvent(new CustomEvent('bkq-updated')); } catch (e) {}
    var extra = (opts.food ? ' · 🍎+' + opts.food : '') + (ups.length ? ' · 🎉 LV ' + P.lv + '!' : '') + (evo ? ' · 🌟 ' + T('寵物進化！', 'Pet evolved!') : '');
    showRewardBanner('⚔️ ' + src + T('獎勵', ' Reward'), '+' + xp + ' XP · +' + coins + ' 🪙 · 🐾 +' + pxp + extra, 'pet');
    return { lv: P.lv, ups: ups, evo: evo, xp: xp, coins: coins, petXp: pxp };
  }

  /* ---------- Training Ground hook on single-player exercise pages ---------- */
  var trainPill = null, lastTrainAt = 0;
  function refreshTrainPill() {
    if (!trainPill) return;
    var info = avatarInfo();
    if (info) {
      trainPill.innerHTML = '<img src="' + info.heroUrl + '" alt=""><span>🏋️ LV' + info.lv + ' · 🪙' + info.coins + '</span>';
    } else {
      trainPill.innerHTML = '<span style="font-size:18px;padding-left:4px">🏋️</span><span>' + T('訓練場 · 建 RPG 角色', 'Training · RPG Hero') + '</span>';
    }
  }
  function hookTrainingGround() {
    if (typeof window.finishLesson !== 'function' || window.finishLesson.__bkqTrain) return;
    var orig = window.finishLesson;
    var wrapped = function () {
      var ret = orig.apply(this, arguments);
      var now = Date.now();
      if (now - lastTrainAt > 3000) {
        lastTrainAt = now;
        var isBoss = false;
        try { isBoss = !!(window.L && window.L.id === 'final'); } catch (e) {}
        grantReward({ xp: isBoss ? 25 : 15, coins: isBoss ? 20 : 12, petXp: isBoss ? 12 : 8, source: T('冒險者訓練場', 'Training Ground') });
      }
      return ret;
    };
    wrapped.__bkqTrain = true;
    window.finishLesson = wrapped;
    if (!trainPill) {
      trainPill = document.createElement('button');
      trainPill.type = 'button';
      trainPill.className = 'bkq-trainpill';
      trainPill.setAttribute('data-notr', '1');
      trainPill.title = T('冒險者訓練場：完成練習會賺取 RPG XP 和金幣，按這裡去寵物育成屋／主線闖關', 'Training Ground: earn RPG XP & coins here — tap for Pet Care / Quest');
      trainPill.addEventListener('click', function () { open(avatarInfo() ? 'pet' : 'quest'); });
      document.body.appendChild(trainPill);
      refreshTrainPill();
    }
  }
  window.addEventListener('load', hookTrainingGround);
  setTimeout(hookTrainingGround, 800);

  /* =====================================================================
   * UNIFIED 3D MAIN STREAM PATH & UNIVERSAL 3D PET COMPANION DOCK
   * ===================================================================== */
  var GRADE_EXERCISES = {
    P1: [['p1-ex1', 'P1 Exercise 1', 'english/p1-ex1/', 'p1ex1_records_v1'], ['p1-ex2', 'P1 Exercise 2', 'english/p1-ex2/', 'p1ex2_records_v1'], ['p1-ex3', 'P1 Exercise 3', 'english/p1-ex3/', 'p1ex3_records_v1']],
    P2: [['p2-ex1', 'P2 Exercise 1', 'english/p2-ex1/', 'p2ex1_records_v1'], ['p2-ex2', 'P2 Exercise 2', 'english/p2-ex2/', 'p2ex2_records_v1'], ['p2-ex3', 'P2 Exercise 3', 'english/p2-ex3/', 'p2ex3_records_v1']],
    P3: [['p3-ex1', 'P3 Exercise 1', 'english/p3-ex1/', 'p3ex1_records_v1'], ['p3-ex2', 'P3 Exercise 2', 'english/p3-ex2/', 'p3ex2_records_v1'], ['p3-ex3', 'P3 Exercise 3', 'english/p3-ex3/', 'p3ex3_records_v1']],
    P4: [['p4-ex1', 'P4 Exercise 1', 'english/p4-ex1/', 'p4ex1_records_v1'], ['p4-ex2', 'P4 Exercise 2', 'english/p4-ex2/', 'p4ex2_records_v1'], ['p4-ex3', 'P4 Exercise 3', 'english/p4-ex3/', 'p4ex3_records_v1'], ['p4-eto-exam1', 'P4 Exam 1', 'english/p4-eto-exam1/', 'p4eto_records_v1']],
    P5: [['p5-ex1', 'P5 Exercise 1', 'english/p5-ex1/', 'p5ex1_records_v1'], ['p5-ex2', 'P5 Exercise 2', 'english/p5-ex2/', 'p5ex2_records_v1'], ['p5-ex3', 'P5 Exercise 3', 'english/p5-ex3/', 'p5ex3_records_v1'], ['p5-oxford-ready-exam1', 'P5 Oxford Exam 1', 'english/p5-oxford-ready-exam1/', 'p5oxr_records_v1']],
    P6: [['p6-ex1', 'P6 Exercise 1', 'english/p6-ex1/', 'p6ex1_records_v1'], ['p6-ex2', 'P6 Exercise 2', 'english/p6-ex2/', 'p6ex2_records_v1'], ['p6-ex3', 'P6 Exercise 3', 'english/p6-ex3/', 'p6ex3_records_v1'], ['p6-oxford-ready-exam1', 'P6 Oxford Exam 1', 'english/p6-oxford-ready-exam1/', 'p6oxr_records_v1'], ['p6-living-oxford-exam1', 'P6 Living Exam 1', 'english/p6-living-oxford-exam1/', 'p6lvo_records_v1']],
    F1: [['f1-ex1', 'F1 Exercise 1', 'secondary/f1-ex1/', 'f1ex1_records_v1'], ['f1-ex2', 'F1 Exercise 2', 'secondary/f1-ex2/', 'f1ex2_records_v1']],
    F2: [['f2-ex1', 'F2 Exercise 1', 'secondary/f2-ex1/', 'f2ex1_records_v1'], ['f2-ex2', 'F2 Exercise 2', 'secondary/f2-ex2/', 'f2ex2_records_v1']],
    F3: [['f3-ex1', 'F3 Exercise 1', 'secondary/f3-ex1/', 'f3ex1_records_v1'], ['f3-ex2', 'F3 Exercise 2', 'secondary/f3-ex2/', 'f3ex2_records_v1']]
  };

  function readExProgress(recKey) {
    if (!recKey) return { stars: 0, done: 0 };
    try {
      var raw = JSON.parse(localStorage.getItem(recKey) || 'null');
      if (!raw || typeof raw !== 'object') return { stars: 0, done: 0 };
      var stu = '';
      try { stu = localStorage.getItem('bkmode_name_v1') || localStorage.getItem(recKey.replace('records_v1', 'current_student')) || ''; } catch (e2) {}
      var map = raw.students || raw;
      var me = (stu && map[stu]) ? map[stu] : null;
      if (!me) {
        var ks = Object.keys(map);
        for (var i = 0; i < ks.length; i++) {
          if (map[ks[i]] && typeof map[ks[i]] === 'object' && (map[ks[i]].stars != null || map[ks[i]].done != null)) { me = map[ks[i]]; break; }
        }
      }
      return me ? { stars: me.stars || 0, done: me.done || 0 } : { stars: 0, done: 0 };
    } catch (e) { return { stars: 0, done: 0 }; }
  }

  function quickAdopt(sp) {
    var nm = '';
    try { nm = localStorage.getItem('bkmode_name_v1') || ''; } catch (e) {}
    if (!nm) nm = T('小小冒險者', 'Young Hero');
    var pend = takePending();
    P = {
      name: nm.slice(0, 12), cls: 'apprentice', lv: 1, xp: 0, coins: 25, food: 2,
      pet: { sp: sp || 'dragon', lv: 1, xp: 0, nick: '', hunger: 90, mood: 90, clean: 100, love: 0, lastDecay: Date.now() },
      pets: {}, grades: {}
    };
    P.pets[P.pet.sp] = P.pet;
    if (pend) { P.coins += pend.coins || 0; addXp(pend.xp || 0); addPetXp(pend.petXp || 0); }
    ensureNurture();
    save();
    refreshTrainPill();
    refreshPetDockUI();
    try { window.dispatchEvent(new CustomEvent('bkq-updated')); } catch (e) {}
    return P;
  }

  function injectStreamCss() {
    if (document.getElementById('bkq-stream-css')) return;
    var st = document.createElement('style');
    st.id = 'bkq-stream-css';
    st.textContent = [
      '.bkms-box{position:relative;overflow:hidden;background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(245,240,255,.94)),url("' + BASE + 'bg-battle-3d.jpg") center/cover no-repeat;border:2.5px solid #d8ccff;border-radius:26px;padding:20px;margin-bottom:22px;box-shadow:0 10px 0 #d5c8fa,0 20px 42px rgba(45,25,100,.18)}',
      '.bkms-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}',
      '.bkms-title{font-size:clamp(20px,3.8vw,25px);font-weight:900;color:#2b2348;margin:0;text-shadow:0 2px 0 #fff}',
      '.bkms-sub{font-size:13.5px;color:#5c5480;margin-top:3px;font-weight:600}',
      '.bkms-grades{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}',
      '.bkms-g{border:2px solid #dfd8fa;background:#fff;color:#4c1d95;border-radius:999px;padding:6px 13px;font-weight:900;font-size:12.5px;cursor:pointer;box-shadow:0 3px 0 #dfd8fa;transition:transform .1s}',
      '.bkms-g:hover{transform:translateY(-1px)}',
      '.bkms-g.on{background:linear-gradient(180deg,#34d399,#059669);color:#fff;border-color:#047857;box-shadow:0 3px 0 #047857}',
      '.bkms-g.house{background:linear-gradient(180deg,#fbbf24,#d97706);color:#fff;border-color:#b45309;box-shadow:0 3px 0 #b45309}',
      '.bkms-g.rpg{background:linear-gradient(180deg,#a78bfa,#6d28d9);color:#fff;border-color:#5b21b6;box-shadow:0 3px 0 #5b21b6}',
      '.bkms-hero-bar{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,rgba(255,255,255,.96),rgba(236,253,245,.94));border:2px solid #c4b5fd;border-radius:20px;padding:12px 14px;margin-bottom:18px;flex-wrap:wrap;box-shadow:0 6px 0 #ddd3ff}',
      '.bkms-3d-slot{width:92px;height:92px;border-radius:18px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#fff,#e9d5ff);border:2px solid #c4b5fd;flex:0 0 auto;cursor:pointer;box-shadow:inset 0 2px 6px rgba(109,40,217,.12)}',
      '.bkms-xp{height:10px;background:#e5e0f8;border-radius:999px;overflow:hidden;margin-top:6px;max-width:260px}',
      '.bkms-xp i{display:block;height:100%;background:linear-gradient(90deg,#10b981,#8b5cf6);border-radius:999px}',
      '.bkms-path{display:flex;flex-direction:column;align-items:center;gap:0;padding:8px 0 4px;perspective:900px}',
      '.bkms-bridge{width:4px;height:20px;background:repeating-linear-gradient(180deg,#a78bfa 0 6px,transparent 6px 11px);border-radius:4px}',
      '.bkms-node{display:flex;align-items:center;gap:14px;width:min(480px,100%);background:linear-gradient(180deg,#ffffff,#f8f5ff);border:2.5px solid #d8ccff;border-radius:22px;padding:13px 16px;text-decoration:none;color:#2b2348;box-shadow:0 8px 0 #cfc2fa,0 14px 24px rgba(45,25,100,.13);transition:transform .14s,box-shadow .14s;cursor:pointer;position:relative;font-family:inherit}',
      '.bkms-node:hover{transform:translateY(-3px) scale(1.01)}',
      '.bkms-node.shift-l{transform:translateX(-24px)}.bkms-node.shift-l:hover{transform:translateX(-24px) translateY(-3px)}',
      '.bkms-node.shift-r{transform:translateX(24px)}.bkms-node.shift-r:hover{transform:translateX(24px) translateY(-3px)}',
      '.bkms-node.active{border-color:#10b981;background:linear-gradient(135deg,#ecfdf5,#ffffff);box-shadow:0 8px 0 #059669,0 16px 28px rgba(16,185,129,.24)}',
      '.bkms-node.done{border-color:#6ee7b7;background:linear-gradient(135deg,#f0fdf4,#ffffff)}',
      '.bkms-node.boss{border-color:#f59e0b;background:linear-gradient(135deg,#fffbeb,#fef3c7);box-shadow:0 8px 0 #d97706,0 16px 28px rgba(245,158,11,.24)}',
      '.bkms-here{position:absolute;top:-13px;left:18px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-size:11px;font-weight:900;padding:2px 10px;border-radius:999px;box-shadow:0 3px 8px rgba(5,150,105,.35);animation:bkmsBob 1.6s ease-in-out infinite}',
      '@keyframes bkmsBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}',
      '.bkms-ic{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;font-size:26px;background:linear-gradient(160deg,#ede9fe,#ddd6fe);box-shadow:0 4px 0 #c4b5fd;flex:0 0 auto;overflow:hidden}',
      '.bkms-node.active .bkms-ic{background:linear-gradient(160deg,#34d399,#059669);color:#fff;box-shadow:0 4px 0 #047857}',
      '.bkms-node.boss .bkms-ic{width:64px;height:64px;background:radial-gradient(circle,#fef3c7,#f59e0b);box-shadow:0 4px 0 #b45309}',
      '.bkms-stars{font-size:12px;font-weight:900;color:#d97706;margin-top:2px}',
      '.bkms-go{margin-left:auto;background:linear-gradient(180deg,#34d399,#059669);color:#fff;font-weight:900;font-size:12.5px;padding:7px 14px;border-radius:12px;box-shadow:0 3px 0 #047857;white-space:nowrap}',
      '.bkms-node.boss .bkms-go{background:linear-gradient(180deg,#fbbf24,#d97706);box-shadow:0 3px 0 #b45309}',
      '.bkms-eggs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:100%;margin-top:8px}',
      '.bkms-egg{border:2.5px solid #d8ccff;border-radius:18px;padding:12px 10px;background:#fff;cursor:pointer;text-align:center;font-family:inherit;box-shadow:0 6px 0 #ddd3ff;transition:transform .14s}',
      '.bkms-egg:hover{transform:translateY(-4px);border-color:#10b981;background:#ecfdf5;box-shadow:0 6px 0 #10b981}',
      '.bkms-egg-3d{width:88px;height:88px;margin:0 auto 6px;border-radius:16px;overflow:hidden;background:radial-gradient(circle,#fff,#f3e8ff)}',
      '.bkq-petdock{position:fixed;left:14px;bottom:14px;z-index:94;display:flex;align-items:center;gap:9px;background:rgba(255,255,255,.96);border:2.5px solid #c4b5fd;border-radius:999px;padding:5px 14px 5px 6px;box-shadow:0 6px 0 #c4b5fd,0 12px 26px rgba(45,25,100,.24);cursor:pointer;font-family:inherit;color:#2b2348;transition:transform .14s}',
      '.bkq-petdock:hover{transform:translateY(-2px)}',
      '.bkq-petdock-3d{width:50px;height:50px;border-radius:50%;overflow:hidden;background:radial-gradient(circle,#fff,#ede9fe);border:2px solid #a78bfa;flex:0 0 auto}',
      '.bkq-dock-bub{position:fixed;left:16px;bottom:82px;z-index:95;background:#fff;color:#2b2348;border:2px solid #a78bfa;border-radius:16px;padding:8px 13px;font-size:12.5px;font-weight:800;box-shadow:0 8px 20px rgba(45,25,100,.2);max-width:250px;pointer-events:none;transition:opacity .25s,transform .25s}',
      '.bkq-dock-bub.hide{opacity:0;transform:translateY(8px)}',
      '@media(max-width:560px){.bkms-node.shift-l,.bkms-node.shift-r{transform:none}.bkms-eggs{grid-template-columns:1fr}}'
    ].join('');
    (document.head || document.body).appendChild(st);
  }

  function mountMainStream(hostEl) {
    if (!hostEl) return;
    injectStreamCss();
    load();
    var selGrade = 'P1';
    try {
      var sg = (localStorage.getItem('bkmode_grade_v1') || localStorage.getItem('bkms_grade_v1') || 'P1').toUpperCase();
      if (GRADE_EXERCISES[sg]) selGrade = sg;
    } catch (e) {}

    function draw() {
      load();
      var info = avatarInfo();
      var exs = GRADE_EXERCISES[selGrade] || GRADE_EXERCISES.P1;
      var gd = P ? gradeData(selGrade) : { stars: [] };
      var rpgCleared = (gd.stars || []).filter(function (s) { return s > 0; }).length;
      var rpgStars = (gd.stars || []).reduce(function (a, b) { return a + (b || 0); }, 0);

      var gradeBar = Object.keys(GRADE_EXERCISES).map(function (g) {
        return '<button type="button" class="bkms-g' + (g === selGrade ? ' on' : '') + '" data-mg="' + g + '">' + g + '</button>';
      }).join('');

      var heroArea = '';
      if (info) {
        var xpPct = Math.min(100, Math.round((info.xp / Math.max(1, info.xpNeed)) * 100));
        heroArea = '<div class="bkms-hero-bar">' +
          '<div class="bkms-3d-slot" id="bkmsHero3d" title="' + T('3D 英雄（可拖動旋轉）', '3D Hero (drag to spin)') + '"></div>' +
          '<div class="bkms-3d-slot" id="bkmsPet3d" title="' + T('3D 寵物（點擊打開育成屋）', '3D Pet (tap for Pet Care)') + '"></div>' +
          '<div style="flex:1;min-width:180px">' +
          '<b style="font-size:16.5px">' + esc(info.name) + ' · LV ' + info.lv + ' ' + esc(info.clsName) + '</b>' +
          '<div style="font-size:13px;color:#4c1d95;font-weight:700;margin-top:2px">🐾 ' + esc(info.petName) + ' (Lv ' + info.petLv + ') · 🪙 ' + info.coins + ' · 🍎 ' + info.food + ' · ⭐ ' + totalStars() + '</div>' +
          '<div style="font-size:11.5px;color:#059669;font-weight:800;margin-top:2px">✨ ' + esc(info.petBonus) + (info.petHappy ? ' · ' + T('元氣滿滿 +10%', 'Happy +10%') : '') + '</div>' +
          '<div class="bkms-xp"><i style="width:' + xpPct + '%"></i></div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="bkms-g on" data-ms-open="pet">🐾 ' + T('3D 養寵物', '3D Pet Care') + '</button>' +
          '<button type="button" class="bkms-g house" data-ms-house>🏠 ' + T('3D 建屋島', '3D House Island') + '</button>' +
          '<button type="button" class="bkms-g rpg" data-ms-grade="' + selGrade + '">⚔️ ' + T('RPG 闖關', 'RPG Quest') + '</button>' +
          '</div></div>';
      } else {
        heroArea = '<div class="bkms-hero-bar" style="flex-direction:column;align-items:stretch">' +
          '<div style="font-weight:900;font-size:15.5px;color:#4c1d95">🥚 ' + T('1 秒選你的第一隻 3D 拍檔寵物！他會陪你做完中小學練習、打怪、建屋和做功課：', 'Pick your first 3D Pet companion in 1 tap — bring it into every exercise, battle, 3D house & homework!') + '</div>' +
          '<div class="bkms-eggs">' +
          Object.keys(PETS).map(function (sp) {
            var ps = PETS[sp];
            return '<button type="button" class="bkms-egg" data-quick-egg="' + sp + '"><div class="bkms-egg-3d" data-egg-3d="' + sp + '"></div><b style="font-size:15px">' + T(ps.zh, ps.en) + '</b><div style="font-size:11.5px;color:#059669;font-weight:800;margin-top:2px">' + T(ps.bonus[0], ps.bonus[1]) + '</div></button>';
          }).join('') + '</div></div>';
      }

      var nodes = [
        {
          kind: 'rpg',
          icon: '🔥',
          title: T('每日 3D RPG 熱身 · ' + selGrade, 'Daily 3D RPG Warm-up · ' + selGrade),
          sub: T('3D 浮空島戰鬥：學字 → 文法 → 閱讀（已過 ' + rpgCleared + '/7 關）', '3D Sky-Island Battle: Words → Grammar → Reading (' + rpgCleared + '/7 cleared)'),
          starsTxt: rpgStars > 0 ? ('⭐ ' + rpgStars + ' / 21') : '',
          done: rpgCleared > 0
        }
      ];
      exs.forEach(function (ex) {
        var pr = readExProgress(ex[3]);
        var isExam = /exam/i.test(ex[0]);
        nodes.push({
          kind: 'link',
          href: ex[2],
          icon: isExam ? '🏆' : '📘',
          title: ex[1],
          sub: T('實時 3D 英雄＋寵物協同打怪 · 答對即出招升 LV', 'Live 3D Hero + Pet co-op arena · Attack & level up as you answer'),
          starsTxt: pr.stars > 0 ? ('⭐ ' + pr.stars + ' · ' + T('已完成 ', 'Cleared ') + pr.done + T(' 關', ' stages')) : '',
          done: pr.done > 0
        });
      });
      var bossDone = !!((gd.stars || [])[6] > 0);
      nodes.push({
        kind: 'rpg',
        boss: true,
        icon: '👑',
        title: T(selGrade + ' 年級 3D 大魔王 Boss', selGrade + ' Grade 3D Boss'),
        sub: T('挑戰 3D 守關大魔王，贏取 🍎×2 和大量寵物進化 XP！', 'Challenge the 3D Grade Boss for 🍎×2 & massive Pet Evolution XP!'),
        starsTxt: bossDone ? ('👑 ⭐ ' + gd.stars[6] + '/3 ' + T('已擊敗！', 'Defeated!')) : '',
        done: bossDone
      });

      // Highlight first uncompleted node as active ("YOU ARE HERE")
      var activeIdx = 0;
      for (var ni = 0; ni < nodes.length; ni++) {
        if (!nodes[ni].done) { activeIdx = ni; break; }
        activeIdx = ni;
      }
      nodes[activeIdx].active = true;

      var pathHtml = '<div class="bkms-path">' + nodes.map(function (nd, i) {
        var shift = i % 3 === 1 ? ' shift-l' : (i % 3 === 2 ? ' shift-r' : '');
        var cls = 'bkms-node' + shift + (nd.active ? ' active' : (nd.done ? ' done' : '')) + (nd.boss ? ' boss' : '');
        var hereBadge = nd.active ? '<span class="bkms-here">📍 ' + T('目前進度 · 出發！', 'CURRENT · LET\'S GO!') + '</span>' : '';
        var starLine = nd.starsTxt ? '<div class="bkms-stars">' + esc(nd.starsTxt) + '</div>' : '';
        var icHtml = nd.boss ? '<div class="bkms-ic" id="bkmsBoss3d">👑</div>' : '<div class="bkms-ic">' + nd.icon + '</div>';
        var bridge = i > 0 ? '<div class="bkms-bridge"></div>' : '';
        if (nd.kind === 'link') {
          return bridge + '<a class="' + cls + '" href="' + nd.href + '">' + hereBadge + icHtml + '<div style="flex:1">' + '<b>' + esc(nd.title) + '</b><div style="font-size:12px;color:#5c5480">' + esc(nd.sub) + '</div>' + starLine + '</div><span class="bkms-go">3D PLAY ➜</span></a>';
        }
        return bridge + '<button type="button" class="' + cls + '" data-ms-grade="' + selGrade + '">' + hereBadge + icHtml + '<div style="flex:1;text-align:left"><b>' + esc(nd.title) + '</b><div style="font-size:12px;color:#5c5480">' + esc(nd.sub) + '</div>' + starLine + '</div><span class="bkms-go">' + (nd.boss ? '3D BOSS ⚔️' : '3D START ▶') + '</span></button>';
      }).join('') + '</div>';

      hostEl.innerHTML = '<div class="bkms-box">' +
        '<div class="bkms-head"><div><h2 class="bkms-title">🗺️ ' + T('3D 主線冒險路線 · Main Stream Path', '3D Main Stream Adventure Path') + '</h2>' +
        '<div class="bkms-sub">' + T('每日 3D RPG ＋ 中小學分級練習一條龍升級，賺取金幣去 3D 浮空島建屋和養大寵物！', 'Daily 3D RPG + Graded P1–F3 Exercises in one stream — earn coins to build your 3D House Island & evolve pets!') + '</div></div></div>' +
        '<div class="bkms-grades">' + gradeBar + '</div>' + heroArea + pathHtml + '</div>';

      hostEl.querySelectorAll('[data-mg]').forEach(function (b) {
        b.addEventListener('click', function () {
          selGrade = b.getAttribute('data-mg');
          try { localStorage.setItem('bkms_grade_v1', selGrade); } catch (e) {}
          draw();
        });
      });
      hostEl.querySelectorAll('[data-quick-egg]').forEach(function (b) {
        b.addEventListener('click', function () {
          quickAdopt(b.getAttribute('data-quick-egg'));
          draw();
        });
      });
      hostEl.querySelectorAll('[data-ms-open]').forEach(function (b) {
        b.addEventListener('click', function () { open(b.getAttribute('data-ms-open')); });
      });
      hostEl.querySelectorAll('[data-ms-grade]').forEach(function (b) {
        b.addEventListener('click', function () { open('quest', b.getAttribute('data-ms-grade')); });
      });
      var houseBtn = hostEl.querySelector('[data-ms-house]');
      if (houseBtn) {
        houseBtn.addEventListener('click', function () {
          if (window.BKWorld && window.BKWorld.open) {
            window.BKWorld.open();
            if (window.BKWorld.tab) setTimeout(function () { window.BKWorld.tab('build'); }, 60);
          }
        });
      }

      ensureQuest3D(function (Q3D) {
        if (info) {
          var hEl = hostEl.querySelector('#bkmsHero3d');
          var pEl = hostEl.querySelector('#bkmsPet3d');
          if (hEl) {
            Q3D.mountPortrait(hEl, { kind: 'hero', cls: info.cls, legend: info.legend, width: 92, height: 92 });
            hEl.addEventListener('click', function () { open('hero'); });
          }
          if (pEl) {
            Q3D.mountPortrait(pEl, { kind: 'pet', species: info.petSp, stage: info.petStage, width: 92, height: 92 });
            pEl.addEventListener('click', function () { open('pet'); });
          }
        } else {
          hostEl.querySelectorAll('[data-egg-3d]').forEach(function (slot) {
            Q3D.mountPortrait(slot, { kind: 'pet', species: slot.getAttribute('data-egg-3d'), stage: 1, width: 88, height: 88 });
          });
        }
        var bossEl = hostEl.querySelector('#bkmsBoss3d');
        if (bossEl) {
          Q3D.mountPortrait(bossEl, { kind: 'enemy', isBoss: true, gradeId: selGrade, width: 64, height: 64 });
        }
      });
    }

    draw();
    window.addEventListener('bkq-updated', draw);
    pullCloudSave(function (updated) { if (updated) draw(); });
  }

  var dockRefreshFn = null, dockBubbleTimer = null;
  function refreshPetDockUI() { if (dockRefreshFn) dockRefreshFn(); }

  function petCheer(zh, en) {
    injectStreamCss();
    var dock = document.getElementById('bkqPetDock');
    if (!dock) { mountPetDock(); dock = document.getElementById('bkqPetDock'); }
    var slot = document.getElementById('bkqDock3d');
    if (slot && slot.__bkReact) slot.__bkReact();
    var bub = document.getElementById('bkqDockBubble');
    if (!bub) {
      bub = document.createElement('div');
      bub.id = 'bkqDockBubble';
      bub.className = 'bkq-dock-bub hide';
      bub.setAttribute('data-notr', '1');
      document.body.appendChild(bub);
    }
    bub.textContent = T(zh, en || zh);
    bub.classList.remove('hide');
    clearTimeout(dockBubbleTimer);
    dockBubbleTimer = setTimeout(function () { bub.classList.add('hide'); }, 3600);
  }

  function mountPetDock() {
    if (document.getElementById('bkqPetDock')) return;
    injectStreamCss();
    load();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'bkqPetDock';
    btn.className = 'bkq-petdock';
    btn.setAttribute('data-notr', '1');
    var lastDockSig = '';
    function refreshDock() {
      load();
      var info = avatarInfo();
      if (info) {
        var sig = info.petSp + ':' + info.petStage;
        var txtOnly = btn.querySelector('[data-dock-txt]');
        if (sig === lastDockSig && txtOnly) {
          txtOnly.innerHTML = '<b style="font-size:12.5px;display:block">🐾 ' + esc(info.petName) + '</b>' +
            '<small style="font-size:11px;color:#6b5fa8;font-weight:700">LV ' + info.petLv + ' · 🪙 ' + info.coins + (info.petHappy ? ' · ✨' : '') + '</small>';
          return;
        }
        lastDockSig = sig;
        btn.innerHTML = '<div class="bkq-petdock-3d" id="bkqDock3d"></div>' +
          '<div data-dock-txt style="text-align:left;line-height:1.25"><b style="font-size:12.5px;display:block">🐾 ' + esc(info.petName) + '</b>' +
          '<small style="font-size:11px;color:#6b5fa8;font-weight:700">LV ' + info.petLv + ' · 🪙 ' + info.coins + (info.petHappy ? ' · ✨' : '') + '</small></div>';
        ensureQuest3D(function (Q3D) {
          var slot = btn.querySelector('#bkqDock3d');
          if (slot) Q3D.mountPortrait(slot, { kind: 'pet', species: info.petSp, stage: info.petStage, width: 50, height: 50 });
        });
      } else {
        lastDockSig = '';
        btn.innerHTML = '<div class="bkq-petdock-3d" id="bkqDock3d"></div><div style="text-align:left;line-height:1.25"><b style="font-size:12.5px;display:block">' + T('領養 3D 寵物', 'Adopt 3D Pet') + '</b><small style="font-size:11px;color:#6b5fa8">' + T('按這裡孵化', 'Tap to hatch') + '</small></div>';
        ensureQuest3D(function (Q3D) {
          var slot = btn.querySelector('#bkqDock3d');
          if (slot) Q3D.mountPortrait(slot, { kind: 'pet', species: 'dragon', stage: 0, width: 50, height: 50 });
        });
      }
    }
    dockRefreshFn = refreshDock;
    btn.addEventListener('click', function () {
      load();
      open(P ? 'pet' : 'quest');
    });
    document.body.appendChild(btn);
    refreshDock();
    pullCloudSave(function (updated) { if (updated) refreshDock(); });
  }

  function tameSpecies(sp, setAsActive) {
    load();
    if (!PETS[sp]) return null;
    if (!P) quickAdopt(PETS[sp].wild ? 'dragon' : sp);
    ensureNurture();
    P.pets = P.pets || {};
    var already = !!P.pets[sp];
    if (!already) {
      P.pets[sp] = { sp: sp, lv: PETS[sp].wild ? 2 : 1, xp: 0, nick: '', hunger: 95, mood: 95, clean: 100, love: 2, lastDecay: Date.now() };
    } else {
      P.pets[sp].xp = (P.pets[sp].xp || 0) + 25;
      while (P.pets[sp].lv < PET_MAX && P.pets[sp].xp >= petNeed(P.pets[sp].lv)) {
        P.pets[sp].xp -= petNeed(P.pets[sp].lv);
        P.pets[sp].lv++;
      }
    }
    if (setAsActive !== false) P.pet = P.pets[sp];
    save();
    refreshTrainPill();
    refreshPetDockUI();
    try { window.dispatchEvent(new CustomEvent('bkq-updated')); } catch (e) {}
    return { tamed: !already, pet: P.pets[sp], stage: petStage(P.pets[sp]) };
  }

  function addCrystals(n) {
    load();
    if (!P) return 0;
    ensureNurture();
    P.crystals = Math.max(0, (P.crystals || 0) + (n || 0));
    save();
    try { window.dispatchEvent(new CustomEvent('bkq-updated')); } catch (e) {}
    return P.crystals;
  }

  function commitData(mut) {
    load();
    if (!P) return null;
    ensureNurture();
    var r = mut ? mut(P) : null;
    save();
    if (ov && !ov.classList.contains('hide')) chips();
    refreshTrainPill();
    refreshPetDockUI();
    try { window.dispatchEvent(new CustomEvent('bkq-updated')); } catch (e) {}
    return r;
  }

  function spriteUrl(key) {
    var MAP = {
      slime: 'mob_slime.png', snail: 'mob_snail.png', fox: 'mob_fox.png',
      beetle: 'mob_beetle.png', owl: 'mob_owl.png', wolf: 'mob_wolf.png',
      boss: 'boss_guardian.png', hero: 'hero_trainer.png',
      dragon1: 'pet_dragon_1.png', dragon2: 'pet_dragon_2.png',
      bird1: 'pet_bird_1.png', bird2: 'pet_bird_2.png',
      cat1: 'pet_cat_1.png', cat2: 'pet_cat_2.png'
    };
    return BASE + 'rpg3d/' + (MAP[key] || (key + '.png'));
  }

  function recordBattleWin(opts) {
    opts = opts || {};
    load();
    if (!P) quickAdopt('dragon');
    ensureNurture();
    var pet = P.pet;
    var prevStage = petStage(pet);
    P.battleWins = (P.battleWins || 0) + 1;
    if (pet) pet.wins = (pet.wins || 0) + 1;

    if (opts.gradeId && opts.routeSlot != null) {
      P.routeWins[opts.gradeId] = P.routeWins[opts.gradeId] || {};
      P.routeWins[opts.gradeId][opts.routeSlot] = true;
      // Sync route boss & stage progress with main grade stars so nothing is lost
      var gd = gradeData(opts.gradeId);
      var mapIdx = Math.min(6, Math.max(0, Number(opts.routeSlot) || 0));
      gd.stars[mapIdx] = Math.max(gd.stars[mapIdx] || 0, opts.stars || 3);
    }
    if (opts.dungeonId && opts.floor) {
      P.dungeonClears[opts.dungeonId] = Math.max(P.dungeonClears[opts.dungeonId] || 0, opts.floor);
    }
    if (opts.crystals) P.crystals = Math.max(0, (P.crystals || 0) + opts.crystals);

    var gRes = grantSilent({
      xp: opts.xp || 20,
      coins: opts.coins || 16,
      petXp: opts.petXp || 22,
      food: opts.food || 0,
      rightInc: opts.rightInc || 0,
      clearInc: 1
    });

    // Handoff rule: starter/active pet evolves after 3 battle wins (and awakens at 8 wins)!
    if (pet) {
      if (pet.wins >= 1 && pet.lv < PET_HATCH) { pet.lv = PET_HATCH; pet.xp = 0; }
      if (pet.wins >= 3 && pet.lv < PET_EVOLVE) { pet.lv = PET_EVOLVE; pet.xp = 0; }
      if (pet.wins >= 8 && pet.lv < PET_AWAKEN) { pet.lv = PET_AWAKEN; pet.xp = 0; }
    }
    var newStage = petStage(pet);
    save();
    refreshTrainPill();
    refreshPetDockUI();
    try { window.dispatchEvent(new CustomEvent('bkq-updated')); } catch (e) {}
    return {
      evolved: newStage > prevStage,
      prevStage: prevStage,
      newStage: newStage,
      petSp: pet ? pet.sp : 'dragon',
      petName: pet ? petName(pet) : '',
      petWins: pet ? pet.wins : 0,
      ups: (gRes && gRes.ups) || [],
      xp: (gRes && gRes.xp) || (opts.xp || 20),
      coins: (gRes && gRes.coins) || (opts.coins || 16),
      petXp: (gRes && gRes.petXp) || (opts.petXp || 22)
    };
  }

  window.BKQuest = {
    open: open, close: close, data: function () { load(); return P; }, commit: commitData, wordDef: wordDef,
    WORD_DEF: WORD_DEF, CLASSES: CLASSES, SKILLS: SKILLS,
    PETS: PETS, GRADES: GRADES, GRADE_EXERCISES: GRADE_EXERCISES, readExProgress: readExProgress,
    petStage: petStage, petName: petName, petNeed: petNeed, tameSpecies: tameSpecies, addCrystals: addCrystals,
    recordBattleWin: recordBattleWin, spriteUrl: spriteUrl,
    avatarInfo: avatarInfo, grantReward: grantReward, grantSilent: grantSilent,
    petCheer: petCheer, imgUrl: imgUrl,
    mountMainStream: mountMainStream, mountPetDock: mountPetDock,
    quickAdopt: quickAdopt, pullCloudSave: pullCloudSave,
    _battle: function () { return battle; }
  };

  /* 載入共用記錄模組（學生名／排行榜／老師報告） */
  (function loadModeRecord() {
    if (window.BKMode) return;
    var sc2 = document.createElement('script');
    sc2.src = BASE + 'mode-record.js';
    sc2.async = false;
    (document.head || document.body).appendChild(sc2);
  })();
})();
