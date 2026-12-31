/* ============================================================
   parent-report.js — RPG Adventurer × Educator Diagnostic Radar Report
   - Aggregates 3D RPG Multi-Format Combat Telemetry + All 28 Graded Exercises
     (Firebase + localStorage) + Released Homework Rubrics
   - Dual-Layer SVG Radar Chart:
       Layer 1: 6-Axis Core English Mastery (Listening / Speaking / Reading /
                Writing / Spelling / Grammar)
       Layer 2: Per-Exercise Curriculum Topic Radar (e.g. Present Continuous,
                Is there...?, Prepositions, Modals, Passive Voice...)
   - Includes optional Demo Showcase Toggle for presentations when an account
     has few answers recorded yet (never overwrites real student data).
   ============================================================ */
(function (global) {
  'use strict';
  if (global.BKParentReport) return;

  var FB = 'https://p4englishe103-default-rtdb.firebaseio.com';
  var PR_SCRIPT = document.currentScript || document.querySelector('script[src*="parent-report.js"]');
  var PR_BASE = (PR_SCRIPT && PR_SCRIPT.src) ? PR_SCRIPT.src.replace(/[^\/]*$/, '') : 'assets/';

  var EX_META = {"_p1_ex1":{"slug":"p1-ex1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"greet","label":"打招呼","emoji":"👋"},{"id":"intro","label":"This is / I am","emoji":"🙋"},{"id":"people","label":"人物","emoji":"🏫"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","greet":"Hello / Hi / Good morning / Good afternoon / Goodbye。","intro":"介紹人用 This is …；講自己用 I am …。","people":"a principal、a teacher、a monitor、a classmate。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","greet":"打招呼（greetings）","intro":"This is / I am","people":"學校人物","reading":"閱讀"}},"_p1_ex2":{"slug":"p1-ex2","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"greet","label":"打招呼","emoji":"👋"},{"id":"intro","label":"This is / I am","emoji":"🙋"},{"id":"people","label":"人物","emoji":"🏫"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","greet":"Hello / Hi / Good morning / Good afternoon / Goodbye。","intro":"介紹人用 This is …；講自己用 I am …。","people":"a principal、a teacher、a monitor、a classmate。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"animals":"動物園朋友","senses":"感官大發現","colours":"繽紛顏色","read1":"閱讀","match1":"動物叫聲","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p1_ex3":{"slug":"p1-ex3","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"greet","label":"打招呼","emoji":"👋"},{"id":"intro","label":"This is / I am","emoji":"🙋"},{"id":"people","label":"人物","emoji":"🏫"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","greet":"Hello / Hi / Good morning / Good afternoon / Goodbye。","intro":"介紹人用 This is …；講自己用 I am …。","people":"a principal、a teacher、a monitor、a classmate。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"animals":"動物園朋友","senses":"感官大發現","colours":"繽紛顏色","read1":"閱讀","match1":"動物叫聲","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p2_ex1":{"slug":"p2-ex1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"places","label":"地方","emoji":"🏙️"},{"id":"there","label":"Is there…?","emoji":"📍"},{"id":"prescont","label":"現在進行式","emoji":"🏃"},{"id":"must","label":"must / must not","emoji":"🚦"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","places":"library、supermarket、church、park、hospital、cinema。","there":"Is there…? Yes/No；behind 後面、in front of 前面、next to 旁邊。","prescont":"am/is/are + -ing：I am swimming.","must":"must 必須、must not 不准。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","places":"城市地方","there":"Is there…?＋方位介詞","prescont":"現在進行式","must":"must / must not","reading":"閱讀"}},"_p2_ex2":{"slug":"p2-ex2","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"places","label":"地方","emoji":"🏙️"},{"id":"there","label":"Is there…?","emoji":"📍"},{"id":"prescont","label":"現在進行式","emoji":"🏃"},{"id":"must","label":"must / must not","emoji":"🚦"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","places":"library、supermarket、church、park、hospital、cinema。","there":"Is there…? Yes/No；behind 後面、in front of 前面、next to 旁邊。","prescont":"am/is/are + -ing：I am swimming.","must":"must 必須、must not 不准。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"jobs":"職業大搜查","andor":"and / or","transport":"上學交通工具","read1":"閱讀","match1":"職業配對","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p2_ex3":{"slug":"p2-ex3","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"places","label":"地方","emoji":"🏙️"},{"id":"there","label":"Is there…?","emoji":"📍"},{"id":"prescont","label":"現在進行式","emoji":"🏃"},{"id":"must","label":"must / must not","emoji":"🚦"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","places":"library、supermarket、church、park、hospital、cinema。","there":"Is there…? Yes/No；behind 後面、in front of 前面、next to 旁邊。","prescont":"am/is/are + -ing：I am swimming.","must":"must 必須、must not 不准。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"jobs":"職業大搜查","andor":"and / or","transport":"上學交通工具","read1":"閱讀","match1":"職業配對","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p3_ex1":{"slug":"p3-ex1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"hobbies","label":"嗜好","emoji":"🎨"},{"id":"link","label":"and / or / but","emoji":"🔗"},{"id":"because","label":"why / because","emoji":"❓"},{"id":"goodat","label":"good at","emoji":"💪"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","hobbies":"like / enjoy + -ing：I like swimming.","link":"and 加、or 或、but 但。","because":"Why…? — Because…","goodat":"good at + -ing：good at drawing。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","hobbies":"嗜好（-ing）","link":"and / or / but","because":"why / because","goodat":"good at","reading":"閱讀"}},"_p3_ex2":{"slug":"p3-ex2","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"hobbies","label":"嗜好","emoji":"🎨"},{"id":"link","label":"and / or / but","emoji":"🔗"},{"id":"because","label":"why / because","emoji":"❓"},{"id":"goodat","label":"good at","emoji":"💪"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","hobbies":"like / enjoy + -ing：I like swimming.","link":"and 加、or 或、but 但。","because":"Why…? — Because…","goodat":"good at + -ing：good at drawing。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"shop":"餐廳點餐","prep":"方位介詞","verbs":"動詞運用","read1":"閱讀","match1":"反義配對","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p3_ex3":{"slug":"p3-ex3","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"hobbies","label":"嗜好","emoji":"🎨"},{"id":"link","label":"and / or / but","emoji":"🔗"},{"id":"because","label":"why / because","emoji":"❓"},{"id":"goodat","label":"good at","emoji":"💪"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","hobbies":"like / enjoy + -ing：I like swimming.","link":"and 加、or 或、but 但。","because":"Why…? — Because…","goodat":"good at + -ing：good at drawing。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"shop":"餐廳點餐","prep":"方位介詞","verbs":"動詞運用","read1":"閱讀","match1":"反義配對","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p4_eto_exam1":{"slug":"p4-eto-exam1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"freq","label":"頻率副詞","emoji":"🕒"},{"id":"compare","label":"比較級/最高級","emoji":"📊"},{"id":"connect","label":"連接詞","emoji":"🔗"},{"id":"quantity","label":"數量","emoji":"🥤"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","freq":"always 100% ＞ often ＞ sometimes ＞ seldom ＞ never 0%。問：How often…?","compare":"短字 -er / -est：bigger、biggest；長字 more/most。","connect":"次序：first → next → then → after that → finally。","quantity":"How much＋不可數、How many＋可數；plenty of／enough 表示足夠。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","freq":"頻率副詞＋How often","compare":"比較級／最高級","connect":"連接詞（first/next/then/finally）","quantity":"數量（How much/many・plenty of/enough）","reading":"閱讀"}},"_p4_ex1":{"slug":"p4-ex1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"leisure","label":"休閒活動","emoji":"🚴"},{"id":"freq","label":"How often","emoji":"🕒"},{"id":"different","label":"different / same","emoji":"🔁"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","leisure":"go fishing / cycling / hiking / swimming；play chess。","freq":"How often…? ＋ always/often/sometimes/never。","different":"different from 不同、the same as 一樣、each other 互相。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","leisure":"休閒活動","freq":"How often＋頻率副詞","different":"different / same ＋ each other","reading":"閱讀"}},"_p4_ex2":{"slug":"p4-ex2","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"leisure","label":"休閒活動","emoji":"🚴"},{"id":"freq","label":"How often","emoji":"🕒"},{"id":"different","label":"different / same","emoji":"🔁"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","leisure":"go fishing / cycling / hiking / swimming；play chess。","freq":"How often…? ＋ always/often/sometimes/never。","different":"different from 不同、the same as 一樣、each other 互相。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"rules":"規則 should","future":"將來 will","hobbies":"興趣 like / enjoy","read1":"閱讀","match1":"電視節目","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p4_ex3":{"slug":"p4-ex3","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"leisure","label":"休閒活動","emoji":"🚴"},{"id":"freq","label":"How often","emoji":"🕒"},{"id":"different","label":"different / same","emoji":"🔁"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","leisure":"go fishing / cycling / hiking / swimming；play chess。","freq":"How often…? ＋ always/often/sometimes/never。","different":"different from 不同、the same as 一樣、each other 互相。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"rules":"規則 should","future":"將來 will","hobbies":"興趣 like / enjoy","read1":"閱讀","match1":"電視節目","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p5_ex1":{"slug":"p5-ex1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"transport","label":"交通","emoji":"🚌"},{"id":"distance","label":"How far / How long","emoji":"📏"},{"id":"directions","label":"問路","emoji":"🗺️"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","transport":"by bus / taxi / tram / ferry / minibus / MTR。","distance":"How far 幾遠、How long 多久。","directions":"Could you…?＋imperatives（Turn left.）＋介詞（opposite/across/next to）。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","transport":"交通工具","distance":"How far / How long","directions":"問路（could＋imperatives＋介詞）","reading":"閱讀"}},"_p5_ex2":{"slug":"p5-ex2","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"transport","label":"交通","emoji":"🚌"},{"id":"distance","label":"How far / How long","emoji":"📏"},{"id":"directions","label":"問路","emoji":"🗺️"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","transport":"by bus / taxi / tram / ferry / minibus / MTR。","distance":"How far 幾遠、How long 多久。","directions":"Could you…?＋imperatives（Turn left.）＋介詞（opposite/across/next to）。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"perfect":"現在完成式 since/for","past":"過去 ago / in","prep2":"介詞運用","read1":"閱讀","match1":"連詞配對","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p5_ex3":{"slug":"p5-ex3","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"transport","label":"交通","emoji":"🚌"},{"id":"distance","label":"How far / How long","emoji":"📏"},{"id":"directions","label":"問路","emoji":"🗺️"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","transport":"by bus / taxi / tram / ferry / minibus / MTR。","distance":"How far 幾遠、How long 多久。","directions":"Could you…?＋imperatives（Turn left.）＋介詞（opposite/across/next to）。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"perfect":"現在完成式 since/for","past":"過去 ago / in","prep2":"介詞運用","read1":"閱讀","match1":"連詞配對","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p5_oxford_ready_exam1":{"slug":"p5-oxford-ready-exam1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"jobs","label":"職業/性格","emoji":"👩‍🍳"},{"id":"pp","label":"現在完成式","emoji":"✅"},{"id":"qw","label":"Wh- 疑問詞","emoji":"❓"},{"id":"adjed","label":"-ed / -ing","emoji":"😮"},{"id":"quant","label":"so many/so much","emoji":"🔢"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","jobs":"athlete 運動員、chef 廚師、photographer 攝影師、waitress 女侍應。","pp":"have/has + 過去分詞；講經驗、已完成、持續到現在。","qw":"Whose 誰的、Where 哪裡、When 何時、Which 哪個、Why 為什麼、How often 多頻密、How far 幾遠、How many 多少。","adjed":"-ed 講感受（bored）；-ing 講事物（boring）。","quant":"so many + 可數複數；so much + 不可數。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","jobs":"職業＋性格形容詞","pp":"現在完成式（Present Perfect）","qw":"Wh- 疑問詞","adjed":"-ed / -ing 形容詞","quant":"so many / so much","reading":"閱讀"}},"_p6_ex1":{"slug":"p6-ex1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"quant","label":"so many / so much","emoji":"🔢"},{"id":"rel","label":"who / which","emoji":"🔗"},{"id":"cond","label":"if + so that","emoji":"🔁"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","quant":"so many＋可數複數、so much＋不可數。","rel":"who 人、which 事物。","cond":"If＋現在式, will＋原形；so that 表示目的。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","quant":"so many / so much","rel":"who / which","cond":"if ＋ so that","reading":"閱讀"}},"_p6_ex2":{"slug":"p6-ex2","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"quant","label":"so many / so much","emoji":"🔢"},{"id":"rel","label":"who / which","emoji":"🔗"},{"id":"cond","label":"if + so that","emoji":"🔁"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","quant":"so many＋可數複數、so much＋不可數。","rel":"who 人、which 事物。","cond":"If＋現在式, will＋原形；so that 表示目的。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"phrasal":"片語動詞","adj":"-ed / -ing 形容詞","space":"太空館之旅","read1":"閱讀","match1":"片語配對","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p6_ex3":{"slug":"p6-ex3","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"quant","label":"so many / so much","emoji":"🔢"},{"id":"rel","label":"who / which","emoji":"🔗"},{"id":"cond","label":"if + so that","emoji":"🔁"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","quant":"so many＋可數複數、so much＋不可數。","rel":"who 人、which 事物。","cond":"If＋現在式, will＋原形；so that 表示目的。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"phrasal":"片語動詞","adj":"-ed / -ing 形容詞","space":"太空館之旅","read1":"閱讀","match1":"片語配對","review":"綜合複習","spelling":"拼寫（串字大師）"}},"_p6_living_oxford_exam1":{"slug":"p6-living-oxford-exam1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"rel","label":"so many/so much + who/which","emoji":"🔗"},{"id":"cond","label":"條件句 + so that","emoji":"🔁"},{"id":"phrasal","label":"片語動詞 + unless","emoji":"🧩"},{"id":"passive","label":"被動語態 + since/therefore","emoji":"🔃"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","rel":"so many＋可數複數、so much＋不可數；who 人、which 事物。","cond":"If＋現在式, will＋原形；so that 表示目的。","phrasal":"turn off 關、turn on 開、take off 除、put on 著、give up 放棄。","passive":"be＋過去分詞；since 因、therefore 所以。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","rel":"so many/so much ＋ who/which","cond":"條件句（if）＋ so that","phrasal":"片語動詞 ＋ unless","passive":"被動語態 ＋ since/therefore","reading":"閱讀"}},"_p6_oxford_ready_exam1":{"slug":"p6-oxford-ready-exam1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"cond2","label":"條件句","emoji":"🔁"},{"id":"simile","label":"比喻 as...as","emoji":"🎭"},{"id":"phrasal","label":"片語動詞","emoji":"🧩"},{"id":"passive","label":"被動語態","emoji":"🔃"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","cond2":"If + 過去式, would + 原形：If I were you, I would study harder.","simile":"as + 形容詞 + as + 名詞：as brave as a lion、as busy as a bee。","phrasal":"turn off 關、take off 除、pick up 拾起、give up 放棄、put on 著。","passive":"be + 過去分詞：The cake is made by Mum.","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","cond2":"條件句（Conditional Type 2）","simile":"比喻 as…as","phrasal":"片語動詞","passive":"被動語態","reading":"閱讀"}},"_f1_ex1":{"slug":"f1-ex1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"tense","label":"時態","emoji":"⏱️"},{"id":"prep","label":"介詞","emoji":"📍"},{"id":"quant","label":"量詞","emoji":"🔢"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","tense":"現在式（習慣）／現在進行式（正在做）／過去式（過去）。","prep":"in 大地方、on 日期／表面、at 時間／細地方。","quant":"some/any、much/many、a lot of。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","tense":"時態（tenses）","prep":"介詞（prepositions）","quant":"量詞（quantifiers）","reading":"閱讀"}},"_f1_ex2":{"slug":"f1-ex2","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"tense","label":"時態","emoji":"⏱️"},{"id":"prep","label":"介詞","emoji":"📍"},{"id":"quant","label":"量詞","emoji":"🔢"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","tense":"現在式（習慣）／現在進行式（正在做）／過去式（過去）。","prep":"in 大地方、on 日期／表面、at 時間／細地方。","quant":"some/any、much/many、a lot of。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","tense":"時態（tenses）","prep":"介詞（prepositions）","quant":"量詞（quantifiers）","reading":"閱讀"}},"_f2_ex1":{"slug":"f2-ex1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"perfect","label":"現在完成式","emoji":"✅"},{"id":"cond","label":"條件句","emoji":"🔁"},{"id":"relative","label":"關係子句","emoji":"🔗"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","perfect":"have/has + 過去分詞；講經驗、已完成、持續。","cond":"If + 現在式, will + 原形。","relative":"who 人、which 事、whose 擁有。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","perfect":"現在完成式（present perfect）","cond":"條件句（first conditional）","relative":"關係子句（who/which/whose）","reading":"閱讀"}},"_f2_ex2":{"slug":"f2-ex2","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"perfect","label":"現在完成式","emoji":"✅"},{"id":"cond","label":"條件句","emoji":"🔁"},{"id":"relative","label":"關係子句","emoji":"🔗"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","perfect":"have/has + 過去分詞；講經驗、已完成、持續。","cond":"If + 現在式, will + 原形。","relative":"who 人、which 事、whose 擁有。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","perfect":"現在完成式（present perfect）","cond":"條件句（first conditional）","relative":"關係子句（who/which/whose）","reading":"閱讀"}},"_f3_ex1":{"slug":"f3-ex1","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"passive","label":"被動語態","emoji":"🔃"},{"id":"cond2","label":"第二條件句","emoji":"🔁"},{"id":"gerund","label":"動名詞/不定詞","emoji":"🔧"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","passive":"be + 過去分詞：The cake is made by Mum.","cond2":"If + 過去式, would + 原形：If I were you, I would go.","gerund":"enjoy/avoid + -ing；decide/want + to + 原形。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","passive":"被動語態（passive voice）","cond2":"第二條件句（second conditional）","gerund":"動名詞／不定詞","reading":"閱讀"}},"_f3_ex2":{"slug":"f3-ex2","skills":[{"id":"spelling","label":"拼寫","emoji":"🔤"},{"id":"passive","label":"被動語態","emoji":"🔃"},{"id":"cond2","label":"第二條件句","emoji":"🔁"},{"id":"gerund","label":"動名詞/不定詞","emoji":"🔧"},{"id":"reading","label":"閱讀","emoji":"📖"}],"tips":{"spelling":"用「拆字法＋phonics」，去「🔤 串字大師」逐個字練。","passive":"be + 過去分詞：The cake is made by Mum.","cond2":"If + 過去式, would + 原形：If I were you, I would go.","gerund":"enjoy/avoid + -ing；decide/want + to + 原形。","reading":"答題前先 highlight 關鍵字，再用完整句子答。"},"parts":{"spelling":"拼寫（串字大師）","passive":"被動語態（passive voice）","cond2":"第二條件句（second conditional）","gerund":"動名詞／不定詞","reading":"閱讀"}}};

  var GAMES = [
    ['_p1_ex1', 'P1 Exercise 1', 'p1ex1_records_v1', 'english/p1-ex1/'],
    ['_p1_ex2', 'P1 Exercise 2', 'p1ex2_records_v1', 'english/p1-ex2/'],
    ['_p1_ex3', 'P1 Exercise 3', 'p1ex3_records_v1', 'english/p1-ex3/'],
    ['_p2_ex1', 'P2 Exercise 1', 'p2ex1_records_v1', 'english/p2-ex1/'],
    ['_p2_ex2', 'P2 Exercise 2', 'p2ex2_records_v1', 'english/p2-ex2/'],
    ['_p2_ex3', 'P2 Exercise 3', 'p2ex3_records_v1', 'english/p2-ex3/'],
    ['_p3_ex1', 'P3 Exercise 1', 'p3ex1_records_v1', 'english/p3-ex1/'],
    ['_p3_ex2', 'P3 Exercise 2', 'p3ex2_records_v1', 'english/p3-ex2/'],
    ['_p3_ex3', 'P3 Exercise 3', 'p3ex3_records_v1', 'english/p3-ex3/'],
    ['_p4_ex1', 'P4 Exercise 1', 'p4ex1_records_v1', 'english/p4-ex1/'],
    ['_p4_ex2', 'P4 Exercise 2', 'p4ex2_records_v1', 'english/p4-ex2/'],
    ['_p4_ex3', 'P4 Exercise 3', 'p4ex3_records_v1', 'english/p4-ex3/'],
    ['_p4_eto_exam1', 'P4 ETO Exam 1', 'p4eto_records_v1', 'english/p4-eto-exam1/'],
    ['_p5_ex1', 'P5 Exercise 1', 'p5ex1_records_v1', 'english/p5-ex1/'],
    ['_p5_ex2', 'P5 Exercise 2', 'p5ex2_records_v1', 'english/p5-ex2/'],
    ['_p5_ex3', 'P5 Exercise 3', 'p5ex3_records_v1', 'english/p5-ex3/'],
    ['_p5_oxford_ready_exam1', 'P5 Oxford Exam 1', 'p5oxr_records_v1', 'english/p5-oxford-ready-exam1/'],
    ['_p6_ex1', 'P6 Exercise 1', 'p6ex1_records_v1', 'english/p6-ex1/'],
    ['_p6_ex2', 'P6 Exercise 2', 'p6ex2_records_v1', 'english/p6-ex2/'],
    ['_p6_ex3', 'P6 Exercise 3', 'p6ex3_records_v1', 'english/p6-ex3/'],
    ['_p6_living_oxford_exam1', 'P6 Living Oxford Exam 1', 'p6lvo_records_v1', 'english/p6-living-oxford-exam1/'],
    ['_p6_oxford_ready_exam1', 'P6 Oxford Exam 1', 'p6oxr_records_v1', 'english/p6-oxford-ready-exam1/'],
    ['_f1_ex1', 'F1 Exercise 1', 'f1ex1_records_v1', 'secondary/f1-ex1/'],
    ['_f1_ex2', 'F1 Exercise 2', 'f1ex2_records_v1', 'secondary/f1-ex2/'],
    ['_f2_ex1', 'F2 Exercise 1', 'f2ex1_records_v1', 'secondary/f2-ex1/'],
    ['_f2_ex2', 'F2 Exercise 2', 'f2ex2_records_v1', 'secondary/f2-ex2/'],
    ['_f3_ex1', 'F3 Exercise 1', 'f3ex1_records_v1', 'secondary/f3-ex1/'],
    ['_f3_ex2', 'F3 Exercise 2', 'f3ex2_records_v1', 'secondary/f3-ex2/']
  ];

  var CORE_AXES = [
    { id: 'listening', emoji: '🎧', zh: '聽力感知', en: 'Listening', rpgZh: '音波閃避', rpgEn: 'Sonic Sense', tipZh: '多用 0.75× 慢速重聽句子連讀與尾音，留意關鍵動詞及時間詞。', tipEn: 'Use 0.75× replay to catch linking sounds, verb endings, and time markers.' },
    { id: 'speaking',  emoji: '🎤', zh: '口語詠唱', en: 'Speaking',  rpgZh: '龍語發音', rpgEn: 'Voice Cast',  tipZh: '先聽示範發音跟讀一次，讀清楚字尾 -s / -ed，放膽大聲連貫讀出整句。', tipEn: 'Listen to the model voice first, pronounce -s/-ed endings clearly, and speak in full phrases.' },
    { id: 'reading',   emoji: '📖', zh: '閱讀破盾', en: 'Reading',   rpgZh: '文意理解', rpgEn: 'Lore Insight', tipZh: '答題前先搵題目疑問詞（Who / Where / When / Why），回短文定位關鍵句。', tipEn: 'Spot question words (Who/Where/When/Why) first and locate matching evidence in the passage.' },
    { id: 'writing',   emoji: '✍️', zh: '寫作造句', en: 'Writing',   rpgZh: '完整句輸出', rpgEn: 'Rune Script', tipZh: '答完整句記得首字母大楷、句尾加句號，檢查主語單複數同動詞時態一致。', tipEn: 'Start complete sentences with a capital letter, end with a full stop, and check subject-verb agreement.' },
    { id: 'spelling',  emoji: '🔤', zh: '符文串字', en: 'Spelling',  rpgZh: 'Phonics 拼寫', rpgEn: 'Word Forge', tipZh: '用「拆音節＋Phonics」分段記長字（例如 su-per-mar-ket），針對錯字重練兩次。', tipEn: 'Break long words into syllables (e.g. su-per-mar-ket) and practise missed words twice.' },
    { id: 'grammar',   emoji: '🧩', zh: '文法戰技', en: 'Grammar',   rpgZh: '時態與句構', rpgEn: 'Syntax Strike', tipZh: '先圈出句子時間提示詞（now / yesterday / every day / since），再決定動詞變形。', tipEn: 'Spot time clues (now / yesterday / every day / since) before choosing the verb form.' }
  ];

  function isEN() { try { return localStorage.getItem('site_lang') === 'en'; } catch (e) { return false; } }
  function T(zh, en) { return isEN() ? en : zh; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function fbGet(path) {
    return fetch(FB + '/' + path.replace(/^\/+/, '') + '.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  /* =====================================================================
   * TELEMETRY RECORDER (Called by V2 3D Combat without touching V1 files!)
   * ===================================================================== */
  function aKey(name) {
    var clean = String(name || 'guest').trim().replace(/[^\w\u4e00-\u9fff]/g, '_') || 'guest';
    return 'bkrpg_analytics_v2_' + clean;
  }
  function loadLocalAnalytics(name) {
    try {
      var d = JSON.parse(localStorage.getItem(aKey(name)) || 'null');
      if (d && typeof d === 'object') return d;
    } catch (e) {}
    return { axes: {}, topics: {}, wordsGood: [], wordsBad: [], written: [], updatedAt: 0 };
  }
  var pushTimer = null;
  function recordCombatEvent(ev) {
    // ev: { studentName, axis: 'listening'|'speaking'|'reading'|'writing'|'spelling'|'grammar', ok: bool, topic, tip, word, writtenQ, writtenAns, modelAns }
    if (!ev) return;
    var name = ev.studentName || '';
    if (!name) {
      try { name = localStorage.getItem('bkmode_name_v1') || 'guest'; } catch (e) { name = 'guest'; }
    }
    var data = loadLocalAnalytics(name);
    data.axes = data.axes || {};
    data.topics = data.topics || {};
    data.wordsGood = data.wordsGood || [];
    data.wordsBad = data.wordsBad || [];
    data.written = data.written || [];

    var ax = ev.axis || 'grammar';
    data.axes[ax] = data.axes[ax] || { c: 0, t: 0 };
    data.axes[ax].t += 1;
    if (ev.ok) data.axes[ax].c += 1;

    if (ev.topic) {
      var tp = String(ev.topic).trim();
      data.topics[tp] = data.topics[tp] || { c: 0, t: 0, tip: ev.tip || '', axis: ax };
      data.topics[tp].t += 1;
      if (ev.ok) data.topics[tp].c += 1;
      if (ev.tip && !data.topics[tp].tip) data.topics[tp].tip = ev.tip;
    }

    if (ev.word) {
      var w = String(ev.word).trim().toLowerCase();
      if (w && /^[a-z][a-z\s'-]{1,22}$/i.test(w)) {
        if (ev.ok) {
          if (data.wordsGood.indexOf(w) < 0) data.wordsGood.unshift(w);
          data.wordsGood = data.wordsGood.slice(0, 24);
        } else {
          if (data.wordsBad.indexOf(w) < 0) data.wordsBad.unshift(w);
          data.wordsBad = data.wordsBad.slice(0, 20);
        }
      }
    }

    if (ev.writtenAns) {
      data.written.unshift({
        q: String(ev.writtenQ || '').slice(0, 110),
        ans: String(ev.writtenAns || '').slice(0, 160),
        model: String(ev.modelAns || '').slice(0, 160),
        ok: !!ev.ok,
        topic: String(ev.topic || ax).slice(0, 40),
        at: Date.now()
      });
      data.written = data.written.slice(0, 12);
    }

    data.updatedAt = Date.now();
    try { localStorage.setItem(aKey(name), JSON.stringify(data)); } catch (e) {}

    if (name && name !== 'guest') {
      clearTimeout(pushTimer);
      pushTimer = setTimeout(function () {
        var uk = String(name).trim().replace(/[.#$\[\]\/\\]/g, '_').slice(0, 32);
        try {
          fetch(FB + '/students/_global/rpg_analytics/' + encodeURIComponent(uk) + '.json', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          }).catch(function () {});
        } catch (e) {}
      }, 900);
    }
    return data;
  }

  /* =====================================================================
   * CSS INJECTION (RPG Status Sheet × P2 Ex1 Purple Radar Card Aesthetic!)
   * ===================================================================== */
  function injectCss() {
    if (document.getElementById('bkpr-css')) return;
    var st = document.createElement('style');
    st.id = 'bkpr-css';
    st.textContent = [
      '.bkpr-root{font-family:"Baloo 2","Noto Sans TC",-apple-system,BlinkMacSystemFont,sans-serif;color:#2b2348;line-height:1.55}',
      '.bkpr-hero{background:linear-gradient(135deg,#6d28d9 0%,#7c3aed 48%,#4f46e5 100%);color:#fff;border-radius:24px;padding:22px 22px 18px;box-shadow:0 14px 34px rgba(76,29,149,.28),inset 0 2px 0 rgba(255,255,255,.25);position:relative;overflow:hidden;margin-bottom:16px}',
      '.bkpr-hero::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 14% 18%,rgba(255,255,255,.16),transparent 42%),radial-gradient(circle at 86% 80%,rgba(250,204,21,.16),transparent 45%);pointer-events:none}',
      '.bkpr-hero>*{position:relative;z-index:1}',
      '.bkpr-kicker{font-size:11.5px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;opacity:.9;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}',
      '.bkpr-title-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:4px 0 12px}',
      '.bkpr-title-row h2{margin:0;font-size:clamp(22px,4vw,28px);font-weight:900;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.18)}',
      '.bkpr-prof-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:rgba(255,255,255,.13);border:1.5px solid rgba(255,255,255,.28);border-radius:18px;padding:12px 14px}',
      '.bkpr-av{width:64px;height:64px;border-radius:18px;background:radial-gradient(circle,#fff,#ede9fe);border:2.5px solid #fde047;display:grid;place-items:center;overflow:hidden;flex:0 0 auto;box-shadow:0 6px 14px rgba(0,0,0,.22)}',
      '.bkpr-av img{width:58px;height:58px;object-fit:contain}',
      '.bkpr-rank{width:54px;height:54px;border-radius:16px;background:linear-gradient(135deg,#fde047,#f59e0b);color:#291500;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;box-shadow:0 4px 0 #92400e;flex:0 0 auto}',
      '.bkpr-rank b{font-size:22px;line-height:1}.bkpr-rank small{font-size:9.5px;letter-spacing:.5px}',
      '.bkpr-acc-row{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:14px}',
      '.bkpr-acc-num{font-size:clamp(42px,7vw,56px);font-weight:900;line-height:1;letter-spacing:-1px;text-shadow:0 3px 0 rgba(0,0,0,.16)}',
      '.bkpr-pills{display:flex;gap:7px;flex-wrap:wrap}',
      '.bkpr-hpill{background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:4px 11px;font-size:12px;font-weight:800}',
      '.bkpr-card{background:#fff;border:2px solid #ece7f8;border-radius:22px;padding:18px;margin-bottom:14px;box-shadow:0 8px 22px rgba(43,35,72,.07)}',
      '.bkpr-card h3{margin:0 0 10px;font-size:18px;font-weight:900;color:#2b2348;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}',
      '.bkpr-tabs{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}',
      '.bkpr-tab{border:2px solid #dfd8fa;background:#f8f5ff;color:#4c1d95;border-radius:999px;padding:5px 13px;font-size:12.5px;font-weight:900;cursor:pointer;font-family:inherit;transition:all .12s}',
      '.bkpr-tab.on{background:linear-gradient(180deg,#7c3aed,#6d28d9);color:#fff;border-color:#5b21b6;box-shadow:0 3px 0 #4c1d95}',
      '.bkpr-radar-wrap{display:flex;justify-content:center;align-items:center;padding:4px 0}',
      '.bkpr-legend{display:flex;justify-content:center;gap:14px;flex-wrap:wrap;font-size:12px;font-weight:800;color:#5c5480;margin:6px 0 14px}',
      '.bkpr-legend i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:middle}',
      '.bkpr-sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:10px}',
      '.bkpr-scard{background:#faf8ff;border:1.5px solid #e9e2fc;border-radius:16px;padding:11px 13px}',
      '.bkpr-scard .top{display:flex;justify-content:space-between;align-items:center;font-size:13.5px;font-weight:900}',
      '.bkpr-scard .rpgtag{font-size:11px;color:#7c3aed;font-weight:800}',
      '.bkpr-scard .st{font-size:13px;font-weight:900;margin:4px 0}',
      '.bkpr-st-strong{color:#059669}.bkpr-st-mid{color:#d97706}.bkpr-st-weak{color:#dc2626}.bkpr-st-none{color:#94a3b8}',
      '.bkpr-bar{height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden}',
      '.bkpr-bar i{display:block;height:100%;border-radius:99px;transition:width .4s}',
      '.bkpr-fb{border-radius:14px;padding:11px 13px;margin-bottom:8px;font-size:13.5px}',
      '.bkpr-fb.good{background:#ecfdf5;border:1.5px solid #a7f3d0;color:#064e3b}',
      '.bkpr-fb.mid{background:#fffbeb;border:1.5px solid #fde68a;color:#78350f}',
      '.bkpr-fb.bad{background:#fff1f2;border:1.5px solid #fecdd3;color:#881337}',
      '.bkpr-wchip{display:inline-block;border-radius:999px;padding:3px 10px;font-size:12.5px;font-weight:800;margin:3px 4px 3px 0}',
      '.bkpr-wchip.good{background:#d1fae5;color:#065f46;border:1px solid #6ee7b7}',
      '.bkpr-wchip.bad{background:#ffe4e6;color:#9f1239;border:1px solid #fda4af}',
      '.bkpr-demo-btn{border:1.5px solid rgba(255,255,255,.65);background:rgba(255,255,255,.18);color:#fff;border-radius:999px;padding:4px 11px;font-size:11.5px;font-weight:900;cursor:pointer;font-family:inherit}',
      '.bkpr-demo-btn.on{background:#fde047;color:#291500;border-color:#fde047}',
      '.bkpr-modal{position:fixed;inset:0;z-index:100080;background:rgba(15,23,42,.76);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px}',
      '.bkpr-mcard{width:min(880px,100%);max-height:93vh;overflow:auto;background:#f7f4ff;border:3px solid #c4b5fd;border-radius:26px;padding:16px;box-shadow:0 26px 70px rgba(0,0,0,.5)}'
    ].join('');
    (document.head || document.body).appendChild(st);
  }

  function skillStatus(pct) {
    if (pct === null || pct === undefined) return { cls: 'bkpr-st-none', txt: T('未測', 'Untested'), color: '#cbd5e1' };
    if (pct >= 85) return { cls: 'bkpr-st-strong', txt: T('精通（強項）', 'Mastered'), color: '#10b981' };
    if (pct >= 70) return { cls: 'bkpr-st-mid', txt: T('待加強', 'Developing'), color: '#f59e0b' };
    return { cls: 'bkpr-st-weak', txt: T('急需突破（弱項）', 'Needs Focus'), color: '#ef4444' };
  }

  function rankOf(acc, totalAns) {
    if (!totalAns) return { g: 'NEW', sub: T('新晉冒險者', 'Rookie') };
    if (acc >= 92 && totalAns >= 15) return { g: 'SSS', sub: T('傳說學神', 'Grandmaster') };
    if (acc >= 85) return { g: 'S', sub: T('王牌精英', 'Ace Hero') };
    if (acc >= 75) return { g: 'A', sub: T('優秀勇者', 'Skilled') };
    if (acc >= 60) return { g: 'B', sub: T('穩步成長', 'Rising') };
    return { g: 'C', sub: T('潛力新星', 'Apprentice') };
  }

  /* =====================================================================
   * POLYGON RADAR SVG GENERATOR (Supports 4 to 8 Axes cleanly!)
   * ===================================================================== */
  function buildRadarSvg(items) {
    // items: [{ label, emoji, score (0..100 or null) }]
    var N = items.length;
    if (N < 3) return '';
    var cx = 185, cy = 165, R = 112;
    function pt(i, val) {
      var ang = -Math.PI / 2 + (i / N) * Math.PI * 2;
      var rr = (val / 100) * R;
      return [cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr];
    }
    var grid = '';
    [25, 50, 75, 100].forEach(function (lv) {
      var pts = [];
      for (var i = 0; i < N; i++) {
        var p = pt(i, lv);
        pts.push(p[0].toFixed(1) + ',' + p[1].toFixed(1));
      }
      grid += '<polygon points="' + pts.join(' ') + '" fill="' + (lv === 100 ? 'rgba(139,92,246,0.04)' : 'none') + '" stroke="#e2dcf8" stroke-width="1.4"/>';
    });
    var axes = '', labels = '', dataPts = [], dots = '';
    for (var i = 0; i < N; i++) {
      var endP = pt(i, 100);
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + endP[0].toFixed(1) + '" y2="' + endP[1].toFixed(1) + '" stroke="#e2dcf8" stroke-width="1.3"/>';
      var lp = pt(i, 126);
      var sc = items[i].score;
      var st = skillStatus(sc);
      var pctTxt = sc === null ? T('未測', '—') : (sc + '%');
      labels += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] - 4).toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" font-size="12.5" font-weight="800" fill="#2b2348">' + esc(items[i].emoji + ' ' + items[i].label) + '</text>';
      labels += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 12).toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="900" fill="' + st.color + '">' + esc(pctTxt) + '</text>';
      var val = sc === null ? 10 : Math.max(10, sc);
      var dp = pt(i, val);
      dataPts.push(dp[0].toFixed(1) + ',' + dp[1].toFixed(1));
      dots += '<circle cx="' + dp[0].toFixed(1) + '" cy="' + dp[1].toFixed(1) + '" r="5" fill="' + st.color + '" stroke="#fff" stroke-width="2"/>';
    }
    return '<svg viewBox="-45 -10 460 355" style="width:100%;max-width:440px;height:auto">' +
      '<defs><linearGradient id="bkprRg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#6d28d9"/></linearGradient></defs>' +
      grid + axes +
      '<polygon points="' + dataPts.join(' ') + '" fill="url(#bkprRg)" fill-opacity="0.34" stroke="#7c3aed" stroke-width="2.6"/>' +
      dots + labels + '</svg>';
  }

  /* =====================================================================
   * DEMO SHOWCASE PROFILE (For showing parents/seniors/educators on empty device!)
   * ===================================================================== */
  function buildDemoBundle(name, grade) {
    var g = grade || 'P2';
    return {
      isDemo: true,
      name: name || T('示範學生 · 葉卓桐', 'Demo Student · Chloe'),
      grade: g,
      heroLv: 7,
      heroCls: T('魔法師 · 星靈訓練師', 'Mage · Companion Trainer'),
      petDesc: T('小火龍 Lv6（已進化）· 已收服 5/12 星靈', 'Young Dragon Lv6 · 5/12 Companions'),
      todayMins: 16,
      weekMins: 74,
      totalStars: 26,
      stagesDone: 9,
      axes: {
        listening: { c: 11, t: 13 },
        speaking:  { c: 8,  t: 10 },
        reading:   { c: 13, t: 14 },
        writing:   { c: 9,  t: 12 },
        spelling:  { c: 14, t: 15 },
        grammar:   { c: 19, t: 25 }
      },
      topics: [
        { label: '拼寫（串字大師）', emoji: '🔤', c: 14, t: 15, tip: '用「拆字法＋phonics」，分段記憶多音節生字。', exLabel: '3D 實戰 + P2 Ex1' },
        { label: 'Is there…?＋方位介詞', emoji: '📍', c: 7, t: 7, tip: 'Is there…? Yes, there is. / next to 旁邊、behind 後面。', exLabel: 'P2 Exercise 1' },
        { label: '閱讀理解（短文＋完整句）', emoji: '📖', c: 13, t: 14, tip: '先圈疑問詞定位關鍵句，首字母大楷加句號。', exLabel: '3D 破盾戰 + P2 Ex1' },
        { label: '聽力辨音與聽寫填充', emoji: '🎧', c: 11, t: 13, tip: '留意動詞 -ing 及單複數尾音。', exLabel: '3D 音波戰' },
        { label: '現在進行式 (am/is/are + -ing)', emoji: '🏃', c: 7, t: 9, tip: '看到 now / Look! 記得用 am/is/are + 動詞-ing（如 swim → am swimming）。', exLabel: 'P2 Exercise 1' },
        { label: '城市地方詞彙 (Places)', emoji: '🏙️', c: 6, t: 9, tip: '重點重溫：library、supermarket、hospital、cinema 拼法與配搭。', exLabel: 'P2 Exercise 1' }
      ],
      exReports: [
        {
          id: '_p2_ex1',
          label: 'P2 Exercise 1',
          href: 'english/p2-ex1/',
          stars: 20,
          done: 6,
          items: [
            { label: '拼寫', emoji: '🔤', score: 100 },
            { label: '地方', emoji: '🏙️', score: 67 },
            { label: 'Is there…?', emoji: '📍', score: 100 },
            { label: '現在進行式', emoji: '🏃', score: 78 },
            { label: 'must / must not', emoji: '🚦', score: 86 },
            { label: '閱讀', emoji: '📖', score: 100 }
          ]
        }
      ],
      wordsGood: ['library', 'park', 'morning', 'teacher', 'swimming', 'behind', 'church', 'friend', 'happy'],
      wordsBad: ['supermarket', 'neighbourhood', 'hospital'],
      written: [
        { q: 'What is behind the hospital? (Complete sentence)', ans: 'There is a church behind the hospital.', model: 'There is a church behind the hospital.', ok: true, topic: '閱讀破盾寫句' },
        { q: 'I ______ (swim) in the pool.', ans: 'am swimming', model: 'am swimming', ok: true, topic: '現在進行式' },
        { q: 'The bank is ______ (後面) the supermarket.', ans: 'in front of', model: 'behind', ok: false, topic: '方位介詞' }
      ]
    };
  }

  /* =====================================================================
   * FETCH & AGGREGATE REAL STUDENT DATA ACROSS 3D RPG + 28 EXERCISES + HW
   * ===================================================================== */
  function readLocalExRecord(recKey, stuName) {
    if (!recKey) return null;
    try {
      var raw = JSON.parse(localStorage.getItem(recKey) || 'null');
      if (!raw || typeof raw !== 'object') return null;
      var map = raw.students || raw;
      if (stuName && map[stuName]) return map[stuName];
      var low = String(stuName || '').toLowerCase();
      var ks = Object.keys(map);
      for (var i = 0; i < ks.length; i++) {
        if (ks[i].toLowerCase() === low && map[ks[i]] && typeof map[ks[i]] === 'object') return map[ks[i]];
      }
    } catch (e) {}
    return null;
  }

  function gatherStudentBundle(stuName, gradeHint) {
    var name = String(stuName || '').trim();
    var enc = encodeURIComponent(name);
    var uk = name.replace(/[.#$\[\]\/\\]/g, '_').slice(0, 32);

    var pQuest = name ? fbGet('students/_global/quest/' + enc) : Promise.resolve(null);
    var pRpgSave = name ? fbGet('students/_global/rpg_save/' + encodeURIComponent(uk)) : Promise.resolve(null);
    var pAnalytics = name ? fbGet('students/_global/rpg_analytics/' + encodeURIComponent(uk)) : Promise.resolve(null);
    var pPlaytime = name ? fbGet('students/_global/playtime/' + enc) : Promise.resolve(null);
    var pGames = name ? Promise.all(GAMES.map(function (g) {
      return fbGet('students/' + g[0] + '/students/' + enc).then(function (cloudRec) {
        var locRec = readLocalExRecord(g[2], name);
        var rec = cloudRec || locRec;
        if (cloudRec && locRec && (locRec.xp || 0) > (cloudRec.xp || 0)) rec = locRec;
        return rec && typeof rec === 'object' ? { id: g[0], label: g[1], recKey: g[2], href: g[3], rec: rec } : null;
      });
    })) : Promise.resolve([]);

    return Promise.all([pQuest, pRpgSave, pAnalytics, pPlaytime, pGames]).then(function (res) {
      var questCloud = res[0];
      var rpgCloud = res[1];
      var anaCloud = res[2];
      var ptCloud = res[3];
      var playedGames = (res[4] || []).filter(Boolean);

      var locRpg = (global.BKQuest && global.BKQuest.data) ? global.BKQuest.data() : null;
      var rpg = (rpgCloud && (!locRpg || (rpgCloud.updatedAt || 0) > (locRpg.updatedAt || 0))) ? rpgCloud : (locRpg || rpgCloud);

      var locAna = loadLocalAnalytics(name);
      var ana = (anaCloud && (anaCloud.updatedAt || 0) > (locAna.updatedAt || 0)) ? anaCloud : locAna;

      // Playtime
      var today = todayStr(), todayMins = 0, weekMins = 0;
      try {
        var locPT = JSON.parse(localStorage.getItem('bkmode_playtime_v1') || '{}');
        if (name && locPT[name] && locPT[name].date === today) todayMins = Math.max(todayMins, locPT[name].mins || 0);
      } catch (e) {}
      if (ptCloud && typeof ptCloud === 'object') {
        var cutoff = Date.now() - 7 * 86400000;
        Object.keys(ptCloud).forEach(function (k) {
          var v = ptCloud[k];
          var m = (v && typeof v === 'object') ? (v.mins || 0) : (Number(v) || 0);
          if (k === today) todayMins = Math.max(todayMins, m);
          var dt = Date.parse(k);
          if (!isNaN(dt) && dt >= cutoff) weekMins += m;
        });
      }
      if (weekMins < todayMins) weekMins = todayMins;

      // Aggregate 6 Core Axes
      var axes = {
        listening: { c: 0, t: 0 },
        speaking:  { c: 0, t: 0 },
        reading:   { c: 0, t: 0 },
        writing:   { c: 0, t: 0 },
        spelling:  { c: 0, t: 0 },
        grammar:   { c: 0, t: 0 }
      };
      if (ana && ana.axes) {
        Object.keys(axes).forEach(function (k) {
          if (ana.axes[k]) {
            axes[k].c += (ana.axes[k].c || 0);
            axes[k].t += (ana.axes[k].t || 0);
          }
        });
      }

      var topics = [];
      if (ana && ana.topics) {
        Object.keys(ana.topics).forEach(function (tpName) {
          var td = ana.topics[tpName];
          if (td && td.t > 0) {
            topics.push({ label: tpName, emoji: '⚔️', c: td.c || 0, t: td.t, tip: td.tip || '', exLabel: '3D 冒險實戰' });
          }
        });
      }

      var wordsGood = (ana && ana.wordsGood ? ana.wordsGood.slice() : []);
      var wordsBad = (ana && ana.wordsBad ? ana.wordsBad.slice() : []);
      var written = (ana && ana.written ? ana.written.slice() : []);
      var exReports = [];
      var totalStars = (questCloud && questCloud.stars) || 0;
      var stagesDone = 0;

      if (rpg && rpg.grades) {
        var rStars = 0;
        Object.keys(rpg.grades).forEach(function (gk) {
          (rpg.grades[gk].stars || []).forEach(function (s) {
            if (s > 0) { rStars += s; stagesDone++; }
          });
        });
        totalStars = Math.max(totalStars, rStars);
      }
      if (rpg && rpg.battleWins) stagesDone = Math.max(stagesDone, rpg.battleWins);

      // Fold in all played 28-exercise records!
      playedGames.forEach(function (pg) {
        var r = pg.rec || {};
        totalStars += (r.stars || 0);
        stagesDone += (r.done || 0);
        var meta = EX_META[pg.id] || { skills: [], tips: {}, parts: {} };
        var skObj = r.skills || {};
        var exRadarItems = [];

        (meta.skills || []).forEach(function (skDef) {
          var d = skObj[skDef.id];
          var pct = (d && d.t > 0) ? Math.round((d.c / d.t) * 100) : null;
          exRadarItems.push({ label: skDef.label, emoji: skDef.emoji || '📘', score: pct });
          if (d && d.t > 0) {
            if (skDef.id === 'spelling') { axes.spelling.c += d.c; axes.spelling.t += d.t; }
            else if (skDef.id === 'reading') { axes.reading.c += d.c; axes.reading.t += d.t; }
            else if (skDef.id === 'listening') { axes.listening.c += d.c; axes.listening.t += d.t; }
            else if (skDef.id === 'speaking') { axes.speaking.c += d.c; axes.speaking.t += d.t; }
            else { axes.grammar.c += d.c; axes.grammar.t += d.t; }

            var fullLabel = (meta.parts && meta.parts[skDef.id]) ? (skDef.label + '（' + meta.parts[skDef.id] + '）') : skDef.label;
            topics.push({
              label: fullLabel,
              emoji: skDef.emoji || '📘',
              c: d.c,
              t: d.t,
              tip: (meta.tips && meta.tips[skDef.id]) || '',
              exLabel: pg.label,
              href: pg.href
            });
          }
        });

        if (r.writing && (r.writing.text || typeof r.writing.total === 'number')) {
          var wScore = typeof r.writing.total === 'number' ? r.writing.total : 7;
          axes.writing.c += Math.min(10, Math.max(0, Math.round(wScore)));
          axes.writing.t += 10;
          if (r.writing.text) {
            written.push({
              q: pg.label + ' · 單元寫作',
              ans: String(r.writing.text).slice(0, 220),
              model: '',
              ok: wScore >= 7,
              topic: '單元寫作 (' + wScore + '/10)'
            });
          }
        }

        if (r.words) {
          (r.words.good || []).forEach(function (w) { if (wordsGood.indexOf(w) < 0) wordsGood.push(w); });
          (r.words.bad || []).forEach(function (w) { if (wordsBad.indexOf(w) < 0) wordsBad.push(w); });
        }

        if (exRadarItems.length >= 3) {
          exReports.push({
            id: pg.id,
            label: pg.label,
            href: pg.href,
            stars: r.stars || 0,
            done: r.done || 0,
            items: exRadarItems
          });
        }
      });

      var heroLv = (rpg && rpg.lv) || (questCloud && questCloud.lv) || 1;
      var clsMap = (global.BKQuest && global.BKQuest.CLASSES) || {};
      var heroCls = (rpg && rpg.cls && clsMap[rpg.cls]) ? T(clsMap[rpg.cls].zh, clsMap[rpg.cls].en) : ((questCloud && questCloud.cls) || T('見習冒險者', 'Apprentice'));
      var petCount = (rpg && rpg.pets) ? Object.keys(rpg.pets).length : 1;
      var petDesc = (rpg && rpg.pet && global.BKQuest && global.BKQuest.petName)
        ? (global.BKQuest.petName(rpg.pet) + ' Lv' + (rpg.pet.lv || 1) + ' · ' + T('已收服 ' + petCount + '/12 星靈', petCount + '/12 Companions'))
        : T('已收服 ' + petCount + '/12 星靈', petCount + '/12 Companions');

      return {
        isDemo: false,
        name: name || T('未登入冒險者', 'Guest Explorer'),
        grade: gradeHint || (questCloud && questCloud.grade) || 'P1',
        heroLv: heroLv,
        heroCls: heroCls,
        petDesc: petDesc,
        todayMins: todayMins,
        weekMins: weekMins,
        totalStars: totalStars,
        stagesDone: stagesDone,
        axes: axes,
        topics: topics,
        exReports: exReports,
        wordsGood: wordsGood.slice(0, 24),
        wordsBad: wordsBad.slice(0, 20),
        written: written.slice(0, 10)
      };
    });
  }

  /* =====================================================================
   * RENDER FULL DIAGNOSTIC REPORT INTO ANY HOST CONTAINER
   * ===================================================================== */
  function renderInto(hostEl, opts) {
    if (!hostEl) return;
    injectCss();
    opts = opts || {};
    var name = opts.studentName || '';
    var grade = opts.grade || '';
    if (!name) {
      try {
        name = localStorage.getItem('bkmode_name_v1') || '';
        grade = grade || localStorage.getItem('bkmode_grade_v1') || localStorage.getItem('bkms_grade_v1') || 'P1';
      } catch (e) {}
    }

    hostEl.innerHTML = '<div class="bkpr-root"><div class="bkpr-card" style="text-align:center;color:#6d28d9;font-weight:800">⏳ ' +
      esc(T('正在綜合 3D 冒險實戰及各單元數據，生成能力雷達報告…', 'Synthesizing 3D RPG & exercise analytics into Radar Report…')) + '</div></div>';

    gatherStudentBundle(name, grade).then(function (realBundle) {
      var totalRealQ = 0;
      Object.keys(realBundle.axes).forEach(function (k) { totalRealQ += realBundle.axes[k].t; });
      var useDemo = !!opts.startDemo;
      var activeRadarTab = 'core';

      function draw() {
        var b = useDemo ? buildDemoBundle(name, grade) : realBundle;
        var tc = 0, tt = 0;
        Object.keys(b.axes).forEach(function (k) { tc += b.axes[k].c; tt += b.axes[k].t; });
        var acc = tt > 0 ? Math.round((tc / tt) * 100) : 0;
        var rk = rankOf(acc, tt);
        var starsStr = b.totalStars > 0 ? '⭐'.repeat(Math.min(12, b.totalStars)) : '☆';
        var nowStr = new Date().toLocaleString('zh-Hant-HK', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
        var commentMsg = tt === 0
          ? T('尚未有足夠作答數據——去 3D 村莊打一場怪獸或按右上「預覽示範報告」看看完整效果！', 'Play 1 battle in the 3D Village or tap "Preview Demo Report" at top-right!')
          : (acc >= 85 ? T('表現非常出色，聽說讀寫發展均衡，繼續保持王牌水準！', 'Outstanding mastery across English skills — keep up the Ace performance!')
             : (acc >= 70 ? T('根基穩健！只要針對下方「待加強盲點」稍作重溫即可升上 S 級！', 'Solid foundation! Review the highlighted blind spots below to reach S Rank!')
             : T('正在努力累積實戰經驗，建議先從下方「下一步修行計劃」逐項突破！', 'Building combat experience — follow the Next-Step Quest Plan below!')));

        // Build radar items for active tab
        var radarItems = [];
        if (activeRadarTab === 'core') {
          radarItems = CORE_AXES.map(function (ax) {
            var d = b.axes[ax.id] || { c: 0, t: 0 };
            return {
              id: ax.id,
              emoji: ax.emoji,
              label: T(ax.zh, ax.en),
              rpgTag: T(ax.rpgZh, ax.rpgEn),
              c: d.c,
              t: d.t,
              score: d.t > 0 ? Math.round((d.c / d.t) * 100) : null,
              tip: T(ax.tipZh, ax.tipEn)
            };
          });
        } else {
          var foundEx = b.exReports.filter(function (x) { return x.id === activeRadarTab; })[0];
          if (foundEx) radarItems = foundEx.items;
        }

        // Strengths & Weaknesses across topics + core axes
        var evalPool = b.topics.length ? b.topics.map(function (tp) {
          return { emoji: tp.emoji || '📘', label: tp.label, exLabel: tp.exLabel, c: tp.c, t: tp.t, p: Math.round((tp.c / tp.t) * 100), tip: tp.tip, href: tp.href };
        }) : CORE_AXES.filter(function (ax) { return (b.axes[ax.id] && b.axes[ax.id].t > 0); }).map(function (ax) {
          var d = b.axes[ax.id];
          return { emoji: ax.emoji, label: T(ax.zh, ax.en), exLabel: '3D 冒險實戰', c: d.c, t: d.t, p: Math.round((d.c / d.t) * 100), tip: T(ax.tipZh, ax.tipEn) };
        });

        var strengths = evalPool.filter(function (x) { return x.p >= 85; }).sort(function (a, c) { return c.p - a.p; });
        var mids = evalPool.filter(function (x) { return x.p >= 70 && x.p < 85; }).sort(function (a, c) { return a.p - c.p; });
        var weaks = evalPool.filter(function (x) { return x.p < 70; }).sort(function (a, c) { return a.p - c.p; });

        var actionSteps = [];
        if (b.wordsBad.length) {
          actionSteps.push(T('🔤 符文串字重溫：重點練習 ', '🔤 Review missed words: ') + '<b>' + esc(b.wordsBad.slice(0, 6).join('、')) + '</b>');
        }
        weaks.concat(mids).slice(0, 3).forEach(function (w) {
          actionSteps.push(T('⚔️ 針對突破「' + w.label + '」（目前 ' + w.p + '%）：', '⚔️ Target "' + w.label + '" (' + w.p + '%): ') + esc(w.tip || T('回 3D 地下城或單元關卡重溫一次。', 'Replay in 3D Dungeon to master.')));
        });
        var untestedAxes = CORE_AXES.filter(function (ax) { return !(b.axes[ax.id] && b.axes[ax.id].t > 0); });
        if (untestedAxes.length && tt > 0) {
          actionSteps.push(T('🌟 解鎖未測能力：去 3D 村莊戰鬥試用 ', '🌟 Unlock untested skills in 3D battle: ') +
            untestedAxes.map(function (a) { return a.emoji + T(a.zh, a.en); }).join('、'));
        }
        if (!actionSteps.length) {
          actionSteps.push(T('🏆 各項能力均達高水準！可挑戰高一級王城頭目或到「冒險公會」完成寫作／口語委託。', '🏆 Great mastery! Challenge the next grade Boss or complete a Guild Writing/Speaking Commission.'));
        }

        hostEl.innerHTML =
          '<div class="bkpr-root">' +
            '<div class="bkpr-hero">' +
              '<div class="bkpr-kicker">' +
                '<span>⚔️ FOR PARENTS, EDUCATORS &amp; ADVENTURERS' + (b.isDemo ? ' · 🌟 示範預覽模式 DEMO' : '') + '</span>' +
                '<button type="button" class="bkpr-demo-btn' + (useDemo ? ' on' : '') + '" id="bkprToggleDemo">' +
                  (useDemo ? '↩ ' + T('切回真實學生紀錄', 'Back to Real Data') : '👁️ ' + T('預覽完整示範報告', 'Preview Full Demo Report')) +
                '</button>' +
              '</div>' +
              '<div class="bkpr-title-row">' +
                '<h2>📋 ' + T('冒險者英文能力診斷報告', 'Adventurer English Diagnostic Report') + '</h2>' +
                '<div style="text-align:right"><div style="font-size:15px;letter-spacing:1px">' + starsStr + '</div><div style="font-size:12px;opacity:.9;font-weight:800">' + b.totalStars + ' ' + T('顆星星', 'Stars') + '</div></div>' +
              '</div>' +
              '<div class="bkpr-prof-row">' +
                '<div class="bkpr-av"><img src="' + esc(PR_BASE + 'rpg3d/hero_trainer.png') + '" alt=""></div>' +
                '<div style="flex:1;min-width:170px">' +
                  '<div style="font-size:19px;font-weight:900">' + esc(b.name) + ' <span class="bkpr-hpill">' + esc(b.grade) + '</span> <span class="bkpr-hpill">LV ' + b.heroLv + ' · ' + esc(b.heroCls) + '</span></div>' +
                  '<div style="font-size:12.5px;opacity:.92;margin-top:3px">🐾 ' + esc(b.petDesc) + '</div>' +
                '</div>' +
                '<div class="bkpr-rank" title="Combat Mastery Rank"><b>' + rk.g + '</b><small>' + esc(rk.sub) + '</small></div>' +
              '</div>' +
              '<div class="bkpr-acc-row">' +
                '<div>' +
                  '<div style="font-size:11.5px;font-weight:800;letter-spacing:1px;opacity:.9">OVERALL ACCURACY · 綜合實戰正確率</div>' +
                  '<div class="bkpr-acc-num">' + (tt > 0 ? acc + '%' : '—') + '</div>' +
                  '<div style="font-size:13px;opacity:.95;margin-top:4px">' +
                    T('已完成 ', 'Cleared ') + '<b>' + b.stagesDone + '</b> ' + T('場實戰／關卡 · 答對 ', 'stages · ') +
                    '<b>' + tc + ' / ' + tt + '</b> ' + T('題 · ', 'correct · ') + esc(commentMsg) +
                  '</div>' +
                '</div>' +
                '<div class="bkpr-pills">' +
                  '<span class="bkpr-hpill">⏱ ' + T('今日 ', 'Today ') + b.todayMins + T(' 分鐘', 'm') + '</span>' +
                  '<span class="bkpr-hpill">📅 ' + T('7 日共 ', '7-Day ') + b.weekMins + T(' 分鐘', 'm') + '</span>' +
                '</div>' +
              '</div>' +
              '<div style="font-size:11px;opacity:.78;margin-top:8px">' + T('報告生成時間：', 'Generated: ') + esc(nowStr) + '</div>' +
            '</div>' +

            /* ---- Radar Card (Dual-Layer: 6-Axis Core + Per-Exercise Topic Tabs!) ---- */
            '<div class="bkpr-card">' +
              '<h3><span>🕸️ ' + T('能力戰力雷達（聽 · 說 · 讀 · 寫 · 串字 · 文法）', 'Skill Mastery Radar') + '</span></h3>' +
              (b.exReports.length
                ? '<div class="bkpr-tabs">' +
                    '<button type="button" class="bkpr-tab' + (activeRadarTab === 'core' ? ' on' : '') + '" data-rtab="core">🌐 ' + T('全科六維總覽', '6-Skill Core Overview') + '</button>' +
                    b.exReports.map(function (ex) {
                      return '<button type="button" class="bkpr-tab' + (activeRadarTab === ex.id ? ' on' : '') + '" data-rtab="' + esc(ex.id) + '">📘 ' + esc(ex.label) + T(' 課題雷達', ' Topics') + '</button>';
                    }).join('') +
                  '</div>'
                : '') +
              '<div class="bkpr-radar-wrap">' + buildRadarSvg(radarItems) + '</div>' +
              '<div class="bkpr-legend">' +
                '<span><i style="background:#10b981"></i>' + T('強項 ≥85%', 'Mastered ≥85%') + '</span>' +
                '<span><i style="background:#f59e0b"></i>' + T('待加強 70–84%', 'Developing 70–84%') + '</span>' +
                '<span><i style="background:#ef4444"></i>' + T('弱項 0–69%', 'Needs Focus 0–69%') + '</span>' +
                '<span><i style="background:#cbd5e1"></i>' + T('未測', 'Untested') + '</span>' +
              '</div>' +
              '<div class="bkpr-sgrid">' +
                CORE_AXES.map(function (ax) {
                  var d = b.axes[ax.id] || { c: 0, t: 0 };
                  var p = d.t > 0 ? Math.round((d.c / d.t) * 100) : null;
                  var st = skillStatus(p);
                  return '<div class="bkpr-scard">' +
                    '<div class="top"><span>' + ax.emoji + ' ' + esc(T(ax.zh, ax.en)) + '</span><span class="rpgtag">' + esc(T(ax.rpgZh, ax.rpgEn)) + '</span></div>' +
                    '<div class="st ' + st.cls + '">' + esc(st.txt) + '</div>' +
                    '<div class="bkpr-bar"><i style="width:' + (p === null ? 0 : p) + '%;background:' + st.color + '"></i></div>' +
                    '<div style="font-size:11.5px;color:#64748b;margin-top:4px;font-weight:700">' +
                      (p === null ? T('未有作答紀錄', 'Not tested yet') : (p + '% · ' + T('答對 ', '') + d.c + '/' + d.t)) +
                    '</div>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</div>' +

            /* ---- Vocabulary Mastery Chips ---- */
            ((b.wordsGood.length || b.wordsBad.length)
              ? '<div class="bkpr-card">' +
                  '<h3><span>🔤 ' + T('符文詞庫圖鑑 · 串字逐個看', 'Vocabulary & Spelling Mastery') + '</span></h3>' +
                  (b.wordsGood.length ? '<div style="margin-bottom:8px"><b style="font-size:13px;color:#065f46">✅ ' + T('已精準掌握：', 'Mastered Words: ') + '</b><br>' + b.wordsGood.map(function (w) { return '<span class="bkpr-wchip good">' + esc(w) + '</span>'; }).join('') + '</div>' : '') +
                  (b.wordsBad.length ? '<div><b style="font-size:13px;color:#9f1239">❌ ' + T('建議重點重溫：', 'Words to Practise: ') + '</b><br>' + b.wordsBad.map(function (w) { return '<span class="bkpr-wchip bad">' + esc(w) + '</span>'; }).join('') + '</div>' : '') +
                '</div>'
              : '') +

            /* ---- Strengths (>=85%) ---- */
            '<div class="bkpr-card">' +
              '<h3><span>🌟 ' + T('值得大力稱讚（王牌強項 ≥85%）', 'Mastered Strengths (≥85%)') + '</span></h3>' +
              (strengths.length
                ? strengths.slice(0, 6).map(function (s) {
                    return '<div class="bkpr-fb good"><b>' + s.emoji + ' ' + esc(s.label) + '</b> <small style="opacity:.8">[' + esc(s.exLabel) + ']</small>：' +
                      T('答對 ', 'Score ') + '<b>' + s.c + '/' + s.t + '（' + s.p + '%）</b></div>';
                  }).join('')
                : '<div style="font-size:13.5px;color:#64748b">' + T('完成更多 3D 戰鬥或單元關卡後，系統會自動標示小朋友的強項課題。', 'Complete more 3D battles or exercises to surface top strengths.') + '</div>') +
            '</div>' +

            /* ---- Blind Spots & Weaknesses (<85%) ---- */
            '<div class="bkpr-card">' +
              '<h3><span>⚠️ ' + T('大意失分盲點與重點加強課題', 'Blind Spots & Focus Areas') + '</span></h3>' +
              ((weaks.length || mids.length)
                ? weaks.concat(mids).slice(0, 6).map(function (w) {
                    var isWeak = w.p < 70;
                    return '<div class="bkpr-fb ' + (isWeak ? 'bad' : 'mid') + '">' +
                      '<div><b>' + w.emoji + ' ' + esc(w.label) + '</b> <small style="opacity:.8">[' + esc(w.exLabel) + ']</small>：' +
                      T('答對 ', 'Score ') + '<b>' + w.c + '/' + w.t + '（' + w.p + '% · ' + (isWeak ? T('弱項需突破', 'Needs Focus') : T('待加強', 'Developing')) + '）</b></div>' +
                      (w.tip ? '<div style="font-size:12.5px;margin-top:3px;opacity:.92">💡 <b>' + T('吳Sir 溫習錦囊：', 'Mr Ng\'s Tip: ') + '</b>' + esc(w.tip) + '</div>' : '') +
                    '</div>';
                  }).join('')
                : '<div style="font-size:13.5px;color:#059669;font-weight:700">' + T('🎉 暫時沒有明顯弱項，表現非常穩定！', '🎉 No major weak spots detected — keep up the great work!') + '</div>') +
            '</div>' +

            /* ---- Next-Step Action Plan ---- */
            '<div class="bkpr-card" style="border-left:6px solid #10b981">' +
              '<h3><span>🧭 ' + T('下一步（個人化冒險修行計劃）', 'Next Steps (Personalized Action Plan)') + '</span></h3>' +
              '<div style="font-size:13.5px;line-height:1.75">' +
                actionSteps.map(function (st) { return '<div>• ' + st + '</div>'; }).join('') +
              '</div>' +
            '</div>' +

            /* ---- Real Written Sentences Log ---- */
            (b.written.length
              ? '<div class="bkpr-card">' +
                  '<h3><span>✍️ ' + T('小朋友實戰寫作與造句紀錄', 'Written Sentences & Open-Ended Answers') + '</span></h3>' +
                  b.written.map(function (w) {
                    return '<div class="bkpr-fb ' + (w.ok ? 'good' : 'mid') + '">' +
                      '<div style="font-size:12px;opacity:.82;font-weight:800">[' + esc(w.topic) + '] ' + esc(w.q) + '</div>' +
                      '<div style="margin-top:3px"><b>' + (w.ok ? '✅ ' : '✏️ ') + T('學生作答：', 'Student wrote: ') + '</b>"' + esc(w.ans) + '"</div>' +
                      (!w.ok && w.model ? '<div style="font-size:12px;margin-top:2px">💡 ' + T('參考答案：', 'Model answer: ') + '<b>' + esc(w.model) + '</b></div>' : '') +
                    '</div>';
                  }).join('') +
                '</div>'
              : '') +
          '</div>';

        var dBtn = hostEl.querySelector('#bkprToggleDemo');
        if (dBtn) {
          dBtn.onclick = function () { useDemo = !useDemo; activeRadarTab = 'core'; draw(); };
        }
        hostEl.querySelectorAll('[data-rtab]').forEach(function (tb) {
          tb.onclick = function () { activeRadarTab = tb.getAttribute('data-rtab'); draw(); };
        });
      }

      // If totalRealQ === 0 and opts.autoDemoIfEmpty is true, still default to real data unless startDemo set,
      // so parents never confuse demo data with their kid's record, while 1-click button previews full demo!
      void totalRealQ;
      draw();
    });
  }

  function openModal(opts) {
    injectCss();
    var wrap = document.createElement('div');
    wrap.className = 'bkpr-modal';
    wrap.setAttribute('data-notr', '1');
    wrap.innerHTML =
      '<div class="bkpr-mcard">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:0 4px">' +
          '<b style="font-size:17px;color:#3b1d78">📋 ' + T('冒險者能力雷達報告（家長及導師版）', 'Adventurer Skill Radar Report') + '</b>' +
          '<div style="display:flex;gap:8px;align-items:center">' +
            '<a href="report.html" style="font-size:12.5px;font-weight:900;color:#6d28d9;text-decoration:none">↗ ' + T('開啟獨立進度報告頁', 'Open Full Progress Report') + '</a>' +
            '<button type="button" style="width:34px;height:34px;border-radius:10px;border:0;background:#ede9fe;color:#4c1d95;font-size:19px;font-weight:900;cursor:pointer" id="bkprClose">×</button>' +
          '</div>' +
        '</div>' +
        '<div id="bkprModalHost"></div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.querySelector('#bkprClose').onclick = function () { wrap.remove(); };
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
    renderInto(wrap.querySelector('#bkprModalHost'), opts);
  }

  global.BKParentReport = {
    renderInto: renderInto,
    openModal: openModal,
    recordCombatEvent: recordCombatEvent,
    gatherStudentBundle: gatherStudentBundle
  };
})(window);
