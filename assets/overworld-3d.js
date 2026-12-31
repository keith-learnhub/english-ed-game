/* ============================================================
   overworld-3d.js — 3D Storybook Village, 6 Route Guardians & Castle Boss,
   Full-Screen 3D 4-Move Battle (Read / Listen / Write / Speak),
   Wild Tall-Grass Taming, 3-Win 3D Evolution Stage, [M] Illustrated World Map,
   Adventurer's Guild Homework Commissions & 3-Floor 3D Exercise Dungeons.
   100% Original IP & Original Cast (吳SIR, Mimi 喵老師, Bit 機械仔, 屎屎人).
   Zero third-party brands, names, logos, or assets.
   ============================================================ */
(function (global) {
  'use strict';
  if (global.BKOverworld3D) return;

  var OW_SCRIPT = document.currentScript || document.querySelector('script[src*="overworld-3d.js"]');
  var OW_BASE = (OW_SCRIPT && OW_SCRIPT.src) ? OW_SCRIPT.src.replace(/[^\/]*$/, '') : 'assets/';

  var EN = false;
  try { EN = localStorage.getItem('site_lang') === 'en'; } catch (e) {}
  function refreshLang() { try { EN = localStorage.getItem('site_lang') === 'en'; } catch (e) {} }
  function T(zh, en) { refreshLang(); return EN ? en : zh; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function shuffle(arr) {
    var a = (arr || []).slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }


  function ensureParentReport(cb) {
    if (global.BKParentReport) { if (cb) cb(global.BKParentReport); return; }
    var id = 'bk-parent-report-sc';
    var sc = document.getElementById(id);
    if (!sc) {
      sc = document.createElement('script');
      sc.id = id;
      sc.src = OW_BASE + 'parent-report.js';
      sc.async = true;
      (document.head || document.body).appendChild(sc);
    }
    if (cb) sc.addEventListener('load', function () { if (global.BKParentReport) cb(global.BKParentReport); }, { once: true });
  }
  ensureParentReport();

  function logCombatTelemetry(ev) {
    if (global.BKParentReport && global.BKParentReport.recordCombatEvent) {
      global.BKParentReport.recordCombatEvent(ev);
    } else {
      ensureParentReport(function (PR) { PR.recordCombatEvent(ev); });
    }
  }

  /* Rich 28-Exercise Multi-Format Combat Bank for 3-Floor 3D Exercise Dungeons */
  var EX_BANK = {"p1-ex1":{"w":[["hello","你好","Hello!","he-lo"],["teacher","老師","a teacher","teach + er"],["principal","校長","the principal","prin-ci-pal"],["name","名字","my name","ame 讀 /eɪm/"],["morning","早上","Good morning.","morn-ing"],["friend","朋友","my friend","fr-iend"],["monitor","班長","a monitor","mon-i-tor"],["afternoon","下午","Good afternoon.","af-ter-noon"],["classmate","同學","a classmate","class + mate"],["goodbye","再見","Goodbye!","good + bye"]],"q":[{"q":"______! How are you?","a":"Hello","w":["Goodbye","Good afternoon"],"tp":"打招呼","tip":"Hello / Hi / Good morning / Good afternoon / Goodbye。"},{"q":"We say ______ when we leave.","a":"Goodbye","w":["Good morning","Hello"],"tp":"打招呼","tip":"Hello / Hi / Good morning / Good afternoon / Goodbye。"},{"q":"We say ______ in the morning.","a":"Good morning","w":["Goodbye","Good night"],"tp":"打招呼","tip":"Hello / Hi / Good morning / Good afternoon / Goodbye。"},{"q":"How are you?","a":"I am fine, thank you.","w":["I am six.","Goodbye."],"tp":"This is / I am","tip":"介紹人用 This is …；講自己用 I am …。"},{"q":"______ my classmate, Sam.","a":"This is","w":["I am","You are"],"tp":"This is / I am","tip":"介紹人用 This is …；講自己用 I am …。"},{"q":"Who is Mary?","a":"Tom's friend","w":["Tom's teacher","Tom's mother","Tom's sister"],"p":"Tom: Good morning, Miss Lee! Miss Lee: Good morning, Tom. How are you? Tom: I am fine, thank you. This is my friend, Mary.","tp":"閱讀"},{"q":"What time of day is it?","a":"morning","w":["afternoon","evening","night"],"p":"Tom: Good morning, Miss Lee! Miss Lee: Good morning, Tom. How are you? Tom: I am fine, thank you. This is my friend, Mary.","tp":"閱讀"},{"q":"The head of the school is the ______.","a":"principal","w":["monitor","friend"],"tp":"學校人物","tip":"a principal、a teacher、a monitor、a classmate。"}],"fill":[{"q":"______ a student.","a":"I am","tp":"This is / I am","tip":"介紹人用 This is …；講自己用 I am …。"},{"q":"______ our teacher.","a":"This is","tp":"This is / I am","tip":"介紹人用 This is …；講自己用 I am …。"},{"q":"______ my friend, Amy.","a":"This is","tp":"This is / I am","tip":"介紹人用 This is …；講自己用 I am …。"}],"match":[],"txt":[{"q":"How is Tom?","instr":"complete","keys":["fine"],"model":"Tom is fine.","cap":true,"p":"Tom: Good morning, Miss Lee! Miss Lee: Good morning, Tom. How are you? Tom: I am fine, thank you. This is my friend, Mary."},{"q":"Tom says ______ to Miss Lee at the end.","instr":"short","keys":["Goodbye"],"model":"Goodbye","cap":false,"p":"Tom: Good morning, Miss Lee! Miss Lee: Good morning, Tom. How are you? Tom: I am fine, thank you. This is my friend, Mary."},{"q":"Who is Miss Chan?","instr":"complete","keys":["teacher"],"model":"Miss Chan is her teacher.","cap":true,"p":"Hello! My name is Lily. I am a student. This is my school. This is my teacher, Miss Chan. This is my friend, Sam. Sam is my classmate. Our principal is very kind. I like my school very much."},{"q":"Lily likes her ______ very much.","instr":"short","keys":["school"],"model":"school","cap":false,"p":"Hello! My name is Lily. I am a student. This is my school. This is my teacher, Miss Chan. This is my friend, Sam. Sam is my classmate. Our principal is very kind. I like my school very much."}]},"p1-ex2":{"w":[["zebra","斑馬","The zebra has black and white stripes.","ze + bra"],["monkey","猴子","The monkey is climbing the tree.","mon + key"],["panda","熊貓","The panda is eating bamboo.","pan + da"],["camel","駱駝","The camel has a big hump.","ca + mel"],["dolphin","海豚","The dolphin is jumping in the sea.","dol + phin"],["owl","貓頭鷹","The owl comes out at night.","ow + l"],["hear","聽到","I can hear the birds singing.","ear"],["taste","嚐到","I can taste the sweet ice cream.","ta + ste"]],"q":[{"q":"Which animal has black and white stripes?","a":"a zebra","w":["a camel","an owl"],"tp":"動物園朋友","tip":""},{"q":"Which animal likes to climb trees?","a":"a monkey","w":["a fish","a snake"],"tp":"動物園朋友","tip":""},{"q":"Which animal eats bamboo?","a":"a panda","w":["a lion","a bird"],"tp":"動物園朋友","tip":""},{"q":"Which animal jumps high in the sea?","a":"a dolphin","w":["a camel","a mouse"],"tp":"動物園朋友","tip":""},{"q":"We use our ______ to see.","a":"eyes","w":["nose","hands"],"tp":"感官大發現","tip":""},{"q":"I can ______ the music with my ears.","a":"hear","w":["see","taste"],"tp":"感官大發現","tip":""},{"q":"______ can you smell? — Flowers!","a":"What","w":["Who","Where"],"tp":"感官大發現","tip":""},{"q":"______ colour is your schoolbag?","a":"What","w":["Who","How"],"tp":"繽紛顏色","tip":""}],"fill":[{"q":"I can ______ (看到) the rainbow.","a":"see","tp":"感官大發現","tip":""},{"q":"I can ______ (聞到) the yummy cake.","a":"smell","tp":"感官大發現","tip":""},{"q":"I can ______ (嚐到) the sweet mango.","a":"taste","tp":"感官大發現","tip":""},{"q":"The sea is ______ (藍色).","a":"blue","tp":"繽紛顏色","tip":""},{"q":"A strawberry is ______ (紅色).","a":"red","tp":"繽紛顏色","tip":""},{"q":"The grass is ______ (綠色).","a":"green","tp":"繽紛顏色","tip":""},{"q":"I can ______ (聽到) the bird singing.","a":"hear","tp":"綜合複習","tip":""},{"q":"The elephant is ______ (灰色).","a":"grey","tp":"綜合複習","tip":""}],"match":[{"title":"配對：動物 vs 叫聲","pairs":[["cow","moo"],["duck","quack"],["dog","woof"],["cat","meow"]],"tp":"動物叫聲"}],"txt":[{"q":"First, we see two ______ .","instr":"complete","keys":["zebras"],"model":"First, we see two zebras.","cap":false,"p":"Today my family and I go to the zoo. First, we see two zebras. They are eating grass. Next, we see a panda. It is eating bamboo under a big tree. Then, we watch a dolphin show. The dolphins jump high and splash water. We clap our hands. We are very happy today"},{"q":"The panda is eating ______ .","instr":"short","keys":["bamboo"],"model":"bamboo","cap":false,"p":"Today my family and I go to the zoo. First, we see two zebras. They are eating grass. Next, we see a panda. It is eating bamboo under a big tree. Then, we watch a dolphin show. The dolphins jump high and splash water. We clap our hands. We are very happy today"}]},"p1-ex3":{"w":[["zebra","斑馬","The zebra has black and white stripes.","ze + bra"],["monkey","猴子","The monkey is climbing the tree.","mon + key"],["panda","熊貓","The panda is eating bamboo.","pan + da"],["camel","駱駝","The camel has a big hump.","ca + mel"],["dolphin","海豚","The dolphin is jumping in the sea.","dol + phin"],["owl","貓頭鷹","The owl comes out at night.","ow + l"],["hear","聽到","I can hear the birds singing.","ear"],["taste","嚐到","I can taste the sweet ice cream.","ta + ste"]],"q":[{"q":"We eat with our ______ .","a":"mouth","w":["nose","ear"],"tp":"身體小達人","tip":""},{"q":"We walk with our ______ .","a":"legs","w":["arms","eyes"],"tp":"身體小達人","tip":""},{"q":"We hear with our ______ .","a":"ears","w":["nose","mouth"],"tp":"身體小達人","tip":""},{"q":"We clap with our ______ .","a":"hands","w":["feet","knees"],"tp":"身體小達人","tip":""},{"q":"He ______ my brother.","a":"is","w":["am","are"],"tp":"現在正在做什麼？","tip":""},{"q":"You ______ a good boy.","a":"are","w":["is","am"],"tp":"現在正在做什麼？","tip":""},{"q":"I ______ six years old.","a":"am","w":["is","are"],"tp":"現在正在做什麼？","tip":""},{"q":"He ______ a red ball.","a":"has","w":["have","is"],"tp":"我有鉛筆","tip":""}],"fill":[{"q":"I ______ (是) a student.","a":"am","tp":"現在正在做什麼？","tip":""},{"q":"She ______ (是) my sister.","a":"is","tp":"現在正在做什麼？","tip":""},{"q":"They ______ (是) my friends.","a":"are","tp":"現在正在做什麼？","tip":""},{"q":"I ______ (有) a ruler.","a":"have","tp":"我有鉛筆","tip":""},{"q":"She ______ (有) a book.","a":"has","tp":"我有鉛筆","tip":""},{"q":"They ______ (有) two cats.","a":"have","tp":"我有鉛筆","tip":""},{"q":"He ______ (有) a dog.","a":"has","tp":"綜合複習","tip":""},{"q":"They ______ (是) my teachers.","a":"are","tp":"綜合複習","tip":""}],"match":[{"title":"配對：身體部位 vs 用途","pairs":[["eyes","see"],["ears","hear"],["mouth","eat"],["legs","walk"]],"tp":"配對身體"}],"txt":[{"q":"I get up at ______ o'clock.","instr":"complete","keys":["seven"],"model":"I get up at seven o'clock.","cap":false,"p":"Every day I get up at seven o'clock. I wash my face and brush my teeth. Then I have breakfast with my family. I eat an egg and drink a glass of milk. After breakfast, I go to school by bus. I am happy every morning."},{"q":"What do I drink at breakfast?","instr":"short","keys":["milk"],"model":"milk","cap":false,"p":"Every day I get up at seven o'clock. I wash my face and brush my teeth. Then I have breakfast with my family. I eat an egg and drink a glass of milk. After breakfast, I go to school by bus. I am happy every morning."}]},"p2-ex1":{"w":[["swimming","游泳","I am swimming.","swim + ming"],["hospital","醫院","a hospital","hos-pi-tal"],["behind","後面","behind the shop","be-hind"],["supermarket","超市","a supermarket","su-per-mar-ket"],["between","之間","between the shops","be-tween"],["library","圖書館","a library","li-bra-ry"],["cooking","煮飯","I am cooking.","cook + ing"],["running","跑步","I am running.","run + ning"],["park","公園","a park","ar 讀 /ɑː/"],["must","必須","you must stop","u 讀 /ʌ/"]],"q":[{"q":"Is there a park? — Yes, ______.","a":"there is","w":["there are","it is"],"tp":"Is there…?","tip":"Is there…? Yes/No；behind 後面、in front of 前面、next to 旁邊。"},{"q":"The shop is ______ the school.","a":"next to","w":["behind to","on front of"],"tp":"Is there…?","tip":"Is there…? Yes/No；behind 後面、in front of 前面、next to 旁邊。"},{"q":"______ a library near here?","a":"Is there","w":["Are there","There is"],"tp":"Is there…?","tip":"Is there…? Yes/No；behind 後面、in front of 前面、next to 旁邊。"},{"q":"He ______ a book now.","a":"is reading","w":["reads","read"],"tp":"現在進行式","tip":"am/is/are + -ing：I am swimming."},{"q":"We ______ TV now.","a":"are watching","w":["watch","watches"],"tp":"現在進行式","tip":"am/is/are + -ing：I am swimming."},{"q":"What is in front of the library?","a":"a park","w":["a supermarket","a church","a hospital"],"p":"There are many places in my neighbourhood. There is a supermarket next to my school. There is a park in front of the library. There is a church behind the hospital. On Sundays, many people go to the church. There is no cinema here, but there is one in the city","tp":"閱讀"},{"q":"What is next to the school?","a":"a supermarket","w":["a park","a church","a hospital"],"p":"There are many places in my neighbourhood. There is a supermarket next to my school. There is a park in front of the library. There is a church behind the hospital. On Sundays, many people go to the church. There is no cinema here, but there is one in the city","tp":"閱讀"},{"q":"We borrow books from a ______.","a":"library","w":["hospital","cinema"],"tp":"地方","tip":"library、supermarket、church、park、hospital、cinema。"}],"fill":[{"q":"The school is ______ (旁邊) the park.","a":"next to","tp":"Is there…?","tip":"Is there…? Yes/No；behind 後面、in front of 前面、next to 旁邊。"},{"q":"The bank is ______ (後面) the supermarket.","a":"behind","tp":"Is there…?","tip":"Is there…? Yes/No；behind 後面、in front of 前面、next to 旁邊。"},{"q":"I ______ (swim) in the pool.","a":"am swimming","tp":"現在進行式","tip":"am/is/are + -ing：I am swimming."},{"q":"She ______ (run) in the park.","a":"is running","tp":"現在進行式","tip":"am/is/are + -ing：I am swimming."},{"q":"They ______ (cook) dinner.","a":"are cooking","tp":"現在進行式","tip":"am/is/are + -ing：I am swimming."},{"q":"You ______ (必須) be quiet in the library.","a":"must","tp":"must / must not","tip":"must 必須、must not 不准。"},{"q":"You ______ (不准) run in the corridor.","a":"must not","tp":"must / must not","tip":"must 必須、must not 不准。"}],"match":[{"title":"配對：地方 vs 用途","pairs":[["hospital","see a doctor"],["library","borrow books"],["supermarket","buy food"],["cinema","watch films"]],"tp":"地方"}],"txt":[{"q":"What is behind the hospital?","instr":"complete","keys":["church"],"model":"There is a church behind the hospital.","cap":true,"p":"There are many places in my neighbourhood. There is a supermarket next to my school. There is a park in front of the library. There is a church behind the hospital. On Sundays, many people go to the church. There is no cinema here, but there is one in the city"},{"q":"There is no ______ in the neighbourhood.","instr":"short","keys":["cinema"],"model":"cinema","cap":false,"p":"There are many places in my neighbourhood. There is a supermarket next to my school. There is a park in front of the library. There is a church behind the hospital. On Sundays, many people go to the church. There is no cinema here, but there is one in the city"},{"q":"What must you do in the park?","instr":"complete","keys":["keep clean","must keep"],"model":"You must keep the park clean.","cap":true,"p":"Today is Sunday. Ken and his family are in the park. Ken is running. His sister is flying a kite. Mum is reading a book under a tree. Dad is cooking lunch. They are all very happy. You must not pick the flowers in the park. You must keep the park clean."},{"q":"You must not ______ the flowers.","instr":"short","keys":["pick"],"model":"pick","cap":false,"p":"Today is Sunday. Ken and his family are in the park. Ken is running. His sister is flying a kite. Mum is reading a book under a tree. Dad is cooking lunch. They are all very happy. You must not pick the flowers in the park. You must keep the park clean."}]},"p2-ex2":{"w":[["nurse","護士","The nurse takes care of sick people.","nur + se"],["cook","廚師","The cook makes yummy food.","coo + k"],["driver","司機","The driver drives a bus.","dri + ver"],["farmer","農夫","The farmer grows vegetables.","far + mer"],["police officer","警察","The police officer keeps us safe.","po + lice"],["fireman","消防員","The fireman puts out fires.","fire + man"],["ferry","渡輪","I go to school by ferry.","fe + rry"],["tram","電車","The tram runs on tracks.","t + ram"]],"q":[{"q":"A nurse ______ sick people.","a":"takes care of","w":["drives","cooks"],"tp":"職業大搜查","tip":""},{"q":"A farmer ______ vegetables.","a":"grows","w":["puts out","teaches"],"tp":"職業大搜查","tip":""},{"q":"Who puts out fires?","a":"A fireman","w":["A cook","A driver"],"tp":"職業大搜查","tip":""},{"q":"I don't eat meat ______ fish.","a":"or","w":["and","but"],"tp":"and / or","tip":""},{"q":"Mum buys rice ______ noodles.","a":"and","w":["or","but"],"tp":"and / or","tip":""},{"q":"There aren't any pens ______ rulers in the box.","a":"or","w":["and","so"],"tp":"and / or","tip":""},{"q":"______ do you come to school? — By tram.","a":"How","w":["What","Who"],"tp":"上學交通工具","tip":""},{"q":"She comes to school ______ foot.","a":"on","w":["by","in"],"tp":"上學交通工具","tip":""}],"fill":[{"q":"I like milk ______ bread.","a":"and","tp":"and / or","tip":""},{"q":"She doesn't like fish ______ beef.","a":"or","tp":"and / or","tip":""},{"q":"We have a dog ______ a cat at home.","a":"and","tp":"and / or","tip":""},{"q":"There is no juice ______ water in the fridge.","a":"or","tp":"and / or","tip":""},{"q":"I go to school ______ bus.","a":"by","tp":"上學交通工具","tip":""},{"q":"My brother walks to school ______ foot.","a":"on","tp":"上學交通工具","tip":""},{"q":"We cross the harbour ______ ferry.","a":"by","tp":"上學交通工具","tip":""},{"q":"Grandpa goes to the market ______ MTR.","a":"by","tp":"上學交通工具","tip":""}],"match":[{"title":"配對：職業 vs 工作","pairs":[["nurse","takes care of sick people"],["cook","makes yummy food"],["driver","drives a bus"],["farmer","grows vegetables"]],"tp":"職業配對"}],"txt":[{"q":"My uncle is a ______ .","instr":"complete","keys":["fireman"],"model":"My uncle is a fireman.","cap":false,"p":"My uncle is a fireman. He works at a fire station in Wan Chai. He drives a big red fire engine and puts out fires. My aunt is a nurse. She works in a hospital. She takes care of sick people and gives them medicine. They are both very busy, but they love their "},{"q":"My aunt works in a ______ .","instr":"short","keys":["hospital"],"model":"hospital","cap":false,"p":"My uncle is a fireman. He works at a fire station in Wan Chai. He drives a big red fire engine and puts out fires. My aunt is a nurse. She works in a hospital. She takes care of sick people and gives them medicine. They are both very busy, but they love their "}]},"p2-ex3":{"w":[["nurse","護士","The nurse takes care of sick people.","nur + se"],["cook","廚師","The cook makes yummy food.","coo + k"],["driver","司機","The driver drives a bus.","dri + ver"],["farmer","農夫","The farmer grows vegetables.","far + mer"],["police officer","警察","The police officer keeps us safe.","po + lice"],["fireman","消防員","The fireman puts out fires.","fire + man"],["ferry","渡輪","I go to school by ferry.","fe + rry"],["tram","電車","The tram runs on tracks.","t + ram"]],"q":[{"q":"Who helps sick people in a hospital?","a":"a doctor","w":["a farmer","a waiter"],"tp":"職業大搜查","tip":""},{"q":"Who cooks food in a restaurant?","a":"a cook","w":["a driver","a nurse"],"tp":"職業大搜查","tip":""},{"q":"Who puts out fires?","a":"a fireman","w":["a shopkeeper","a farmer"],"tp":"職業大搜查","tip":""},{"q":"Who grows rice and vegetables?","a":"a farmer","w":["a doctor","a waiter"],"tp":"職業大搜查","tip":""},{"q":"I like reading ______ drawing.","a":"and","w":["or","but"],"tp":"和／或／但","tip":""},{"q":"Do you want an apple ______ a banana?","a":"or","w":["and","but"],"tp":"和／或／但","tip":""},{"q":"She is tired ______ happy.","a":"but","w":["and","or"],"tp":"和／或／但","tip":""},{"q":"I want ______ of milk.","a":"a carton","w":["a can","a piece"],"tp":"超市購物","tip":""}],"fill":[{"q":"I have a cat ______ (和) a dog.","a":"and","tp":"和／或／但","tip":""},{"q":"Do you want tea ______ (還是) milk?","a":"or","tp":"和／或／但","tip":""},{"q":"He is young ______ (但) very tall.","a":"but","tp":"和／或／但","tip":""},{"q":"______ (一包) of chips, please.","a":"a packet","tp":"超市購物","tip":""},{"q":"______ (一罐) of cola, please.","a":"a can","tp":"超市購物","tip":""},{"q":"______ (一盒) of juice, please.","a":"a carton","tp":"超市購物","tip":""},{"q":"I am short ______ (但) fast.","a":"but","tp":"綜合複習","tip":""},{"q":"______ (一盒) of milk, please.","a":"a carton","tp":"綜合複習","tip":""}],"match":[{"title":"配對：職業 vs 工作","pairs":[["doctor","helps sick people"],["cook","cooks food"],["farmer","grows rice"],["fireman","puts out fires"]],"tp":"配對職業"}],"txt":[{"q":"We push a big ______ .","instr":"complete","keys":["trolley"],"model":"We push a big trolley.","cap":false,"p":"On Sunday, Mum and I go to the supermarket. We push a big trolley. First, we buy a loaf of bread and a carton of milk. Then we buy some eggs. Mum buys a packet of cookies for me. We pay at the cashier and go home. I am very happy."},{"q":"What does Mum buy for me?","instr":"short","keys":["cookies"],"model":"cookies","cap":false,"p":"On Sunday, Mum and I go to the supermarket. We push a big trolley. First, we buy a loaf of bread and a carton of milk. Then we buy some eggs. Mum buys a packet of cookies for me. We pay at the cashier and go home. I am very happy."}]},"p3-ex1":{"w":[["English","英文","English lesson","Eng-lish"],["hobby","嗜好","my hobby","bb 雙寫"],["reading","閱讀","I like reading","read + ing"],["guitar","結他","play the guitar","gui-tar"],["chess","棋","play chess","ch /tʃ/ 開頭"],["subject","科目","my favourite subject","sub-ject"],["painting","繪畫","I like painting","paint + ing"],["because","因為","because I like it","be-cause"],["favourite","最喜愛","my favourite","fa-vour-ite"],["drawing","畫畫","I like drawing","draw + ing"]],"q":[{"q":"______ do you like English?","a":"Why","w":["What","Who"],"tp":"why / because","tip":"Why…? — Because…"},{"q":"______ is your favourite subject?","a":"What","w":["Why","Because"],"tp":"why / because","tip":"Why…? — Because…"},{"q":"I like English ______ it is fun.","a":"because","w":["so","but"],"tp":"why / because","tip":"Why…? — Because…"},{"q":"What does Jack like doing?","a":"swimming and reading","w":["only painting","only singing","cooking"],"p":"Hello! My name is Jack. I have many hobbies. I like swimming and reading. I also like drawing, but I am not good at painting. My sister likes singing and dancing. She is good at both. We do our hobbies together at weekends. They make us very happy.","tp":"閱讀"},{"q":"What is Jack not good at?","a":"painting","w":["swimming","reading","drawing"],"p":"Hello! My name is Jack. I have many hobbies. I like swimming and reading. I also like drawing, but I am not good at painting. My sister likes singing and dancing. She is good at both. We do our hobbies together at weekends. They make us very happy.","tp":"閱讀"},{"q":"What is the writer's favourite subject?","a":"English","w":["Maths","Chinese","Music"],"p":"My favourite subject is English. Why do I like it? Because it is fun and useful. I like English and Maths. But I do not like Chinese very much because it is difficult. I am good at English. I want to be a teacher when I grow up.","tp":"閱讀"},{"q":"Why does the writer like English?","a":"because it is fun and useful","w":["because it is difficult","because it is easy","because it is boring"],"p":"My favourite subject is English. Why do I like it? Because it is fun and useful. I like English and Maths. But I do not like Chinese very much because it is difficult. I am good at English. I want to be a teacher when I grow up.","tp":"閱讀"},{"q":"She enjoys ______ books.","a":"reading","w":["read","reads"],"tp":"嗜好","tip":"like / enjoy + -ing：I like swimming."}],"fill":[{"q":"He is good at ______ (swim).","a":"swimming","tp":"good at","tip":"good at + -ing：good at drawing。"},{"q":"I am good at ______ (draw).","a":"drawing","tp":"good at","tip":"good at + -ing：good at drawing。"},{"q":"She is good at ______ (sing).","a":"singing","tp":"good at","tip":"good at + -ing：good at drawing。"},{"q":"I like it ______ it is healthy.","a":"because","tp":"why / because","tip":"Why…? — Because…"},{"q":"______ do you like swimming?","a":"Why","tp":"why / because","tip":"Why…? — Because…"},{"q":"Do you want tea ______ coffee?","a":"or","tp":"and / or / but","tip":"and 加、or 或、but 但。"},{"q":"I like apples ______ oranges.","a":"and","tp":"and / or / but","tip":"and 加、or 或、but 但。"},{"q":"I like swimming, ______ I don't like running.","a":"but","tp":"and / or / but","tip":"and 加、or 或、but 但。"}],"match":[{"title":"配對：動詞 vs -ing","pairs":[["read","reading"],["swim","swimming"],["sing","singing"],["draw","drawing"]],"tp":"嗜好"}],"txt":[{"q":"What is Jack's sister good at?","instr":"complete","keys":["singing","dancing"],"model":"She is good at singing and dancing.","cap":true,"p":"Hello! My name is Jack. I have many hobbies. I like swimming and reading. I also like drawing, but I am not good at painting. My sister likes singing and dancing. She is good at both. We do our hobbies together at weekends. They make us very happy."},{"q":"Jack's sister likes ______ and dancing.","instr":"short","keys":["singing"],"model":"singing","cap":false,"p":"Hello! My name is Jack. I have many hobbies. I like swimming and reading. I also like drawing, but I am not good at painting. My sister likes singing and dancing. She is good at both. We do our hobbies together at weekends. They make us very happy."},{"q":"What does the writer want to be?","instr":"complete","keys":["teacher"],"model":"The writer wants to be a teacher.","cap":true,"p":"My favourite subject is English. Why do I like it? Because it is fun and useful. I like English and Maths. But I do not like Chinese very much because it is difficult. I am good at English. I want to be a teacher when I grow up."},{"q":"The writer does not like ______ very much.","instr":"short","keys":["Chinese"],"model":"Chinese","cap":false,"p":"My favourite subject is English. Why do I like it? Because it is fun and useful. I like English and Maths. But I do not like Chinese very much because it is difficult. I am good at English. I want to be a teacher when I grow up."}]},"p3-ex2":{"w":[["menu","餐牌","May I see the menu, please?","me + nu"],["order","點餐","Are you ready to order?","or + der"],["cheap","便宜","The eraser is cheap.","chea + p"],["expensive","昂貴","The watch is expensive.","ex + pen + sive"],["between","之間","The cat is between two boxes.","be + tween"],["under","下面","The ball is under the table.","un + der"],["behind","後面","The dog is behind the door.","be + hind"],["letter","信件","I write a letter to Grandpa.","le + tter"]],"q":[{"q":"______ is the ice cream? — Five dollars.","a":"How much","w":["How many","How old"],"tp":"餐廳點餐","tip":""},{"q":"______ I have a cup of tea, please?","a":"May","w":["Do","Am"],"tp":"餐廳點餐","tip":""},{"q":"The toy is one hundred dollars. It is ______ .","a":"expensive","w":["cheap","free"],"tp":"餐廳點餐","tip":""},{"q":"The book is ______ the desk.","a":"on","w":["between","behind"],"tp":"方位介詞","tip":""},{"q":"The rabbit hides ______ the tree.","a":"behind","w":["on","above"],"tp":"方位介詞","tip":""},{"q":"I sit ______ Tom and Mary.","a":"between","w":["under","on"],"tp":"方位介詞","tip":""},{"q":"She ______ to school by MTR.","a":"goes","w":["go","going"],"tp":"動詞運用","tip":""},{"q":"We ______ noodles for lunch.","a":"eat","w":["eats","eating"],"tp":"動詞運用","tip":""}],"fill":[{"q":"______ (多少錢) is the cake?","a":"How much","tp":"餐廳點餐","tip":""},{"q":"______ I have (我可以要) some noodles?","a":"May","tp":"餐廳點餐","tip":""},{"q":"The pen is two dollars. It is very ______ (便宜).","a":"cheap","tp":"餐廳點餐","tip":""},{"q":"The ball is ______ (下面) the table.","a":"under","tp":"方位介詞","tip":""},{"q":"The cat is ______ (之間) the two boxes.","a":"between","tp":"方位介詞","tip":""},{"q":"The dog is ______ (後面) the door.","a":"behind","tp":"方位介詞","tip":""},{"q":"The school is ______ (旁邊) the park.","a":"next to","tp":"方位介詞","tip":""},{"q":"Mia ______ (like) reading storybooks.","a":"likes","tp":"動詞運用","tip":""}],"match":[{"title":"配對：反義字","pairs":[["cheap","expensive"],["hot","cold"],["big","small"],["new","old"]],"tp":"反義配對"}],"txt":[{"q":"The classroom is next to the ______ .","instr":"complete","keys":["music room"],"model":"The classroom is next to the music room.","cap":false,"p":"Dear Grandpa, How are you? I am writing to tell you about my new school. My classroom is on the third floor. It is next to the music room. My desk is between Tim and Anna. We have a small garden behind the school. I like reading under the big tree there. Pleas"},{"q":"Samuel's desk is ______ Tim and Anna.","instr":"short","keys":["between"],"model":"between","cap":false,"p":"Dear Grandpa, How are you? I am writing to tell you about my new school. My classroom is on the third floor. It is next to the music room. My desk is between Tim and Anna. We have a small garden behind the school. I like reading under the big tree there. Pleas"}]},"p3-ex3":{"w":[["menu","餐牌","May I see the menu, please?","me + nu"],["order","點餐","Are you ready to order?","or + der"],["cheap","便宜","The eraser is cheap.","chea + p"],["expensive","昂貴","The watch is expensive.","ex + pen + sive"],["between","之間","The cat is between two boxes.","be + tween"],["under","下面","The ball is under the table.","un + der"],["behind","後面","The dog is behind the door.","be + hind"],["letter","信件","I write a letter to Grandpa.","le + tter"]],"q":[{"q":"Where do you borrow books?","a":"At a library","w":["At a hospital","At a park"],"tp":"城市地方","tip":""},{"q":"Where do you see a film?","a":"At a cinema","w":["At a station","At a museum"],"tp":"城市地方","tip":""},{"q":"Where do you buy food?","a":"At a supermarket","w":["At a library","At a park"],"tp":"城市地方","tip":""},{"q":"Where do you see old things?","a":"At a museum","w":["At a cinema","At a station"],"tp":"城市地方","tip":""},{"q":"______ she like ice cream? Yes, she does.","a":"Does","w":["Do","Is"],"tp":"問答練習","tip":""},{"q":"Do you swim? No, I ______ .","a":"don't","w":["doesn't","am not"],"tp":"問答練習","tip":""},{"q":"______ they play games? Yes, they do.","a":"Do","w":["Does","Is"],"tp":"問答練習","tip":""},{"q":"There is ______ juice in the cup.","a":"some","w":["any","a"],"tp":"美食與飲品","tip":""}],"fill":[{"q":"______ (是否) you like apples?","a":"Do","tp":"問答練習","tip":""},{"q":"______ (是否) he play football?","a":"Does","tp":"問答練習","tip":""},{"q":"______ (是否) they go to school?","a":"Do","tp":"問答練習","tip":""},{"q":"I have ______ (一些) cookies.","a":"some","tp":"美食與飲品","tip":""},{"q":"Do you have ______ (一些) milk?","a":"any","tp":"美食與飲品","tip":""},{"q":"I don't have ______ (一些) money.","a":"any","tp":"美食與飲品","tip":""},{"q":"______ (是否) he swim? Yes, he does.","a":"Does","tp":"綜合複習","tip":""},{"q":"Do you have ______ (任何) paper?","a":"any","tp":"綜合複習","tip":""}],"match":[{"title":"配對：地方 vs 用途","pairs":[["library","borrow books"],["cinema","watch films"],["supermarket","buy food"],["museum","see old things"]],"tp":"配對地方"}],"txt":[{"q":"The weather was sunny and ______ .","instr":"complete","keys":["warm"],"model":"The weather was sunny and warm.","cap":false,"p":"Last Sunday, my family and I went to the park. The weather was sunny and warm. We saw many flowers and tall trees. My little brother flew a kite in the sky. We ate sandwiches and drank orange juice on the grass. We all had a wonderful day."},{"q":"What did my little brother fly?","instr":"short","keys":["a kite"],"model":"a kite","cap":false,"p":"Last Sunday, my family and I went to the park. The weather was sunny and warm. We saw many flowers and tall trees. My little brother flew a kite in the sky. We ate sandwiches and drank orange juice on the grass. We all had a wonderful day."}]},"p4-eto-exam1":{"w":[["enough","足夠","enough food","e-nough"],["should","應該","you should rest","sh-ould"],["tallest","最高","the tallest","tall + est"],["always","總是","I always read.","al-ways"],["often","經常","I often swim.","t 不發音"],["bigger","更大","bigger than","big + ger"],["seldom","很少","I seldom run","sel-dom"],["sometimes","有時","sometimes I walk","some-times"],["tomorrow","明日","tomorrow we will go","to-mor-row"],["never","從不","I never smoke","nev-er"]],"q":[{"q":"This is the ______ cake in the shop.","a":"most delicious","w":["more delicious","delicious"],"tp":"比較級／最高級","tip":"短字 -er / -est：bigger、biggest；長字 more/most。"},{"q":"An elephant is ______ than a mouse.","a":"bigger","w":["biggest","big"],"tp":"比較級／最高級","tip":"短字 -er / -est：bigger、biggest；長字 more/most。"},{"q":"How often do they have Sports Day?","a":"once a year","w":["every week","every day","twice a week"],"p":"Next Friday is our Sports Day. Students should wear their sports uniforms and bring a bottle of water. How often do we have Sports Day? We have it once a year. It is the most exciting day of the year! The 100-metre race will be the biggest event. Everyone hope","tp":"閱讀"},{"q":"When is Sports Day?","a":"next Friday","w":["next Monday","last Friday","every day"],"p":"Next Friday is our Sports Day. Students should wear their sports uniforms and bring a bottle of water. How often do we have Sports Day? We have it once a year. It is the most exciting day of the year! The 100-metre race will be the biggest event. Everyone hope","tp":"閱讀"},{"q":"What did they do first?","a":"washed the fruit","w":["cut the fruit","added yogurt","mixed everything"],"p":"Today, we made a fruit salad at school. First, we washed the fruit. Next, we cut the fruit into small pieces. Then, we put the fruit in a big bowl. After that, we added some yogurt. Finally, we mixed everything together. It was delicious! Our teacher said we s","tp":"閱讀"},{"q":"When did they add the yogurt?","a":"after putting the fruit in a bowl","w":["before washing the fruit","at the beginning","last week"],"p":"Today, we made a fruit salad at school. First, we washed the fruit. Next, we cut the fruit into small pieces. Then, we put the fruit in a big bowl. After that, we added some yogurt. Finally, we mixed everything together. It was delicious! Our teacher said we s","tp":"閱讀"},{"q":"______ apples are there?","a":"How many","w":["How much","How far"],"tp":"數量","tip":"How much＋不可數、How many＋可數；plenty of／enough 表示足夠。"},{"q":"______ milk do we need?","a":"How much","w":["How many","How often"],"tp":"數量","tip":"How much＋不可數、How many＋可數；plenty of／enough 表示足夠。"}],"fill":[{"q":"This game is ______ (exciting) than that one.","a":"more exciting","tp":"比較級／最高級","tip":"短字 -er / -est：bigger、biggest；長字 more/most。"},{"q":"It is the ______ (beautiful) place in Hong Kong.","a":"most beautiful","tp":"比較級／最高級","tip":"短字 -er / -est：bigger、biggest；長字 more/most。"},{"q":"She is the ______ (tall) girl in class.","a":"tallest","tp":"比較級／最高級","tip":"短字 -er / -est：bigger、biggest；長字 more/most。"},{"q":"This box is ______ (big) than that one.","a":"bigger","tp":"比較級／最高級","tip":"短字 -er / -est：bigger、biggest；長字 more/most。"},{"q":"There is ______ time to finish.","a":"enough","tp":"數量","tip":"How much＋不可數、How many＋可數；plenty of／enough 表示足夠。"},{"q":"We have ______ food for the party.","a":"plenty of","tp":"數量","tip":"How much＋不可數、How many＋可數；plenty of／enough 表示足夠。"},{"q":"🎬 Amy watches films 5 days a week (5/7).<br><b>She ______ watches films.</b>","a":"often","tp":"頻率副詞","tip":"always 100% ＞ often ＞ sometimes ＞ seldom ＞ never 0%。問：How often…?"},{"q":"😴 Ben does not eat vegetables (0/7).<br><b>He ______ eats vegetables.</b>","a":"never","tp":"頻率副詞","tip":"always 100% ＞ often ＞ sometimes ＞ seldom ＞ never 0%。問：How often…?"}],"match":[],"txt":[{"q":"What should students bring?","instr":"complete","keys":["water","bottle"],"model":"They should bring a bottle of water.","cap":true,"p":"Next Friday is our Sports Day. Students should wear their sports uniforms and bring a bottle of water. How often do we have Sports Day? We have it once a year. It is the most exciting day of the year! The 100-metre race will be the biggest event. Everyone hope"},{"q":"The 100-metre race will be the ______ event.","instr":"short","keys":["biggest"],"model":"biggest","cap":false,"p":"Next Friday is our Sports Day. Students should wear their sports uniforms and bring a bottle of water. How often do we have Sports Day? We have it once a year. It is the most exciting day of the year! The 100-metre race will be the biggest event. Everyone hope"},{"q":"Why should we eat more fruit?","instr":"complete","keys":["health","good"],"model":"Because it is good for our health.","cap":true,"p":"Today, we made a fruit salad at school. First, we washed the fruit. Next, we cut the fruit into small pieces. Then, we put the fruit in a big bowl. After that, we added some yogurt. Finally, we mixed everything together. It was delicious! Our teacher said we s"},{"q":"Finally, they ______ everything together.","instr":"short","keys":["mixed"],"model":"mixed","cap":false,"p":"Today, we made a fruit salad at school. First, we washed the fruit. Next, we cut the fruit into small pieces. Then, we put the fruit in a big bowl. After that, we added some yogurt. Finally, we mixed everything together. It was delicious! Our teacher said we s"}]},"p4-ex1":{"w":[["hiking","遠足","go hiking","hik-ing"],["chess","棋","play chess","ch /tʃ/ 開頭"],["often","經常","often","t 不發音"],["swimming","游泳","go swimming","swim + ming"],["leisure","閒暇","leisure activities","lei-sure"],["cycling","踩單車","go cycling","cy-cling"],["fishing","釣魚","go fishing","fish + ing"],["same","相同","the same","ame 讀 /eɪm/"],["different","不同","different","dif-fer-ent"],["never","從不","never","nev-er"]],"q":[{"q":"♟️ Tom plays chess on <b>all 7 days</b>.<table style=\"width:100%;font-size:13px;border-collapse:collapse;margin:6px 0;background:#f8fafc;border-radius:10px\"><tr style=\"background:#dbeafe\"><th style=\"padding:3px\" data-en=\"Day\">星期</th><th style=\"padding:3px\" data-en=\"Mon\">一</th><th style=\"padding:3px\" data-en=\"Tue\">二</th><th style=\"padding:3px\" data-en=\"Wed\">三</th><th style=\"padding:3px\" data-en=\"Thu\">四</th><th style=\"padding:3px\" data-en=\"Fri\">五</th><th style=\"padding:3px\" data-en=\"Sat\">六</th><th style=\"padding:3px\" data-en=\"Sun\">日</th></tr><tr><td style=\"text-align:center;font-weight:700\">📅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td></tr></table><b>Tom ______ plays chess.</b>","a":"always","w":["sometimes","never"],"tp":"How often","tip":"How often…? ＋ always/often/sometimes/never。"},{"q":"🎬 Amy watches films <b>5 days a week</b>.<table style=\"width:100%;font-size:13px;border-collapse:collapse;margin:6px 0;background:#f8fafc;border-radius:10px\"><tr style=\"background:#dbeafe\"><th style=\"padding:3px\" data-en=\"Day\">星期</th><th style=\"padding:3px\" data-en=\"Mon\">一</th><th style=\"padding:3px\" data-en=\"Tue\">二</th><th style=\"padding:3px\" data-en=\"Wed\">三</th><th style=\"padding:3px\" data-en=\"Thu\">四</th><th style=\"padding:3px\" data-en=\"Fri\">五</th><th style=\"padding:3px\" data-en=\"Sat\">六</th><th style=\"padding:3px\" data-en=\"Sun\">日</th></tr><tr><td style=\"text-align:center;font-weight:700\">📅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">❌</td><td style=\"text-align:center;padding:3px\">❌</td></tr></table><b>She ______ watches films.</b>","a":"often","w":["never","seldom"],"tp":"How often","tip":"How often…? ＋ always/often/sometimes/never。"},{"q":"🏊 Ken swims <b>3 days a week</b>.<table style=\"width:100%;font-size:13px;border-collapse:collapse;margin:6px 0;background:#f8fafc;border-radius:10px\"><tr style=\"background:#dbeafe\"><th style=\"padding:3px\" data-en=\"Day\">星期</th><th style=\"padding:3px\" data-en=\"Mon\">一</th><th style=\"padding:3px\" data-en=\"Tue\">二</th><th style=\"padding:3px\" data-en=\"Wed\">三</th><th style=\"padding:3px\" data-en=\"Thu\">四</th><th style=\"padding:3px\" data-en=\"Fri\">五</th><th style=\"padding:3px\" data-en=\"Sat\">六</th><th style=\"padding:3px\" data-en=\"Sun\">日</th></tr><tr><td style=\"text-align:center;font-weight:700\">📅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">❌</td><td style=\"text-align:center;padding:3px\">❌</td><td style=\"text-align:center;padding:3px\">❌</td><td style=\"text-align:center;padding:3px\">❌</td></tr></table><b>He ______ swims.</b>","a":"sometimes","w":["always","never"],"tp":"How often","tip":"How often…? ＋ always/often/sometimes/never。"},{"q":"🎮 May plays games <b>1 day a week</b>.<table style=\"width:100%;font-size:13px;border-collapse:collapse;margin:6px 0;background:#f8fafc;border-radius:10px\"><tr style=\"background:#dbeafe\"><th style=\"padding:3px\" data-en=\"Day\">星期</th><th style=\"padding:3px\" data-en=\"Mon\">一</th><th style=\"padding:3px\" data-en=\"Tue\">二</th><th style=\"padding:3px\" data-en=\"Wed\">三</th><th style=\"padding:3px\" data-en=\"Thu\">四</th><th style=\"padding:3px\" data-en=\"Fri\">五</th><th style=\"padding:3px\" data-en=\"Sat\">六</th><th style=\"padding:3px\" data-en=\"Sun\">日</th></tr><tr><td style=\"text-align:center;font-weight:700\">📅</td><td style=\"text-align:center;padding:3px\">✅</td><td style=\"text-align:center;padding:3px\">❌</td><td style=\"text-align:center;padding:3px\">❌</td><td style=\"text-align:center;padding:3px\">❌</td><td style=\"text-align:center;padding:3px\">❌</td><td style=\"text-align:center;padding:3px\">❌</td><td style=\"text-align:center;padding:3px\">❌</td></tr></table><b>She ______ plays games.</b>","a":"seldom","w":["often","always"],"tp":"How often","tip":"How often…? ＋ always/often/sometimes/never。"},{"q":"📊 Look at the table below.<br><table style=\"width:100%;font-size:13px;border-collapse:collapse;margin:6px 0;background:#fff\"><tr style=\"background:#dbeafe\"><th style=\"padding:4px\">Name</th><th data-en=\"Mon\">一</th><th data-en=\"Tue\">二</th><th data-en=\"Wed\">三</th><th data-en=\"Thu\">四</th><th data-en=\"Fri\">五</th><th data-en=\"Sat\">六</th><th data-en=\"Sun\">日</th></tr><tr><td style=\"text-align:center;font-weight:700\">Ben</td><td style=\"text-align:center\">❌</td><td style=\"text-align:center\">❌</td><td style=\"text-align:center\">❌</td><td style=\"text-align:center\">❌</td><td style=\"text-align:center\">❌</td><td style=\"text-align:center\">❌</td><td style=\"text-align:center\">❌</td></tr></table><b>Ben ______ eats vegetables.</b>","a":"never","w":["always","sometimes"],"tp":"How often","tip":"How often…? ＋ always/often/sometimes/never。"},{"q":"My school is ______ yours.","a":"different from","w":["the same","each other"],"tp":"different / same","tip":"different from 不同、the same as 一樣、each other 互相。"},{"q":"Our books are ______.","a":"the same","w":["the same as","different"],"tp":"different / same","tip":"different from 不同、the same as 一樣、each other 互相。"},{"q":"We help ______.","a":"each other","w":["each another","one other"],"tp":"different / same","tip":"different from 不同、the same as 一樣、each other 互相。"}],"fill":[{"q":"🎬 Amy watches films 5 days a week (5/7).<br><b>She ______ watches films.</b>","a":"often","tp":"How often","tip":"How often…? ＋ always/often/sometimes/never。"},{"q":"😴 Ben does not eat vegetables (0/7).<br><b>He ______ eats vegetables.</b>","a":"never","tp":"How often","tip":"How often…? ＋ always/often/sometimes/never。"}],"match":[],"txt":[{"q":"They help ______ learn new things.","instr":"short","keys":["each other"],"model":"each other","cap":false,"p":"My name is Ben. My hobby is cycling. My friend Sam's hobby is swimming. Our hobbies are different. Ben: I like cycling because it is fast. I always cycle on Sundays. Sam: I like swimming because it is fun. I often swim on Saturdays. We help each other learn ne"},{"q":"Why does Ben like cycling?","instr":"complete","keys":["fast"],"model":"Because it is fast.","cap":true,"p":"My name is Ben. My hobby is cycling. My friend Sam's hobby is swimming. Our hobbies are different. Ben: I like cycling because it is fast. I always cycle on Sundays. Sam: I like swimming because it is fun. I often swim on Saturdays. We help each other learn ne"},{"q":"They help ______ carry the bags.","instr":"short","keys":["each other"],"model":"each other","cap":false,"p":"This weekend, I went hiking with my family. We always go hiking in autumn. We saw many birds and trees. My sister took many photos. She never forgets her camera. We help each other carry the bags. We were all very happy."},{"q":"What did the sister take?","instr":"complete","keys":["photos"],"model":"She took many photos.","cap":true,"p":"This weekend, I went hiking with my family. We always go hiking in autumn. We saw many birds and trees. My sister took many photos. She never forgets her camera. We help each other carry the bags. We were all very happy."}]},"p4-ex2":{"w":[["rule","規則","We should follow the rules.","r + ule"],["safety","安全","Safety comes first.","safe + ty"],["collect","收集","I collect stamps.","col + lect"],["hobby","興趣","My hobby is drawing.","ho + bby"],["enjoy","享受","I enjoy swimming.","en + joy"],["programme","節目","The cartoon programme is funny.","pro + gramme"],["pet","寵物","My pet is a cute rabbit.","p + et"],["balcony","露台","There are flowers on the balcony.","bal + co + ny"]],"q":[{"q":"You ______ wash your hands before dinner.","a":"should","w":["should not","shouldn't not"],"tp":"規則 should","tip":""},{"q":"We ______ talk loudly in the library.","a":"should not","w":["should","must"],"tp":"規則 should","tip":""},{"q":"Students ______ do their homework.","a":"should","w":["should not","not should"],"tp":"規則 should","tip":""},{"q":"We ______ have an English test tomorrow.","a":"will","w":["will to","wills"],"tp":"將來 will","tip":""},{"q":"She ______ come to school next Monday.","a":"will not","w":["not will","will not to"],"tp":"將來 will","tip":""},{"q":"______ you join the singing contest?","a":"Will","w":["Do","Are"],"tp":"將來 will","tip":""},{"q":"Kenny enjoys ______ cartoons.","a":"watching","w":["watch","watches"],"tp":"興趣 like / enjoy","tip":""},{"q":"I don't like ______ up early.","a":"getting","w":["get","gets"],"tp":"興趣 like / enjoy","tip":""}],"fill":[{"q":"You ______ (應該) drink more water.","a":"should","tp":"規則 should","tip":""},{"q":"You ______ (不應該) push your friends.","a":"should not","tp":"規則 should","tip":""},{"q":"We ______ (應該) queue up for the bus.","a":"should","tp":"規則 should","tip":""},{"q":"We ______ (將會) go camping next week.","a":"will","tp":"將來 will","tip":""},{"q":"He ______ (不會) be late tomorrow.","a":"will not","tp":"將來 will","tip":""},{"q":"I ______ (將會) help Mum with dinner.","a":"will","tp":"將來 will","tip":""},{"q":"My brother likes ______ (swim).","a":"swimming","tp":"興趣 like / enjoy","tip":""},{"q":"We enjoy ______ (read) comics.","a":"reading","tp":"興趣 like / enjoy","tip":""}],"match":[{"title":"配對：節目 vs 類型","pairs":[["cartoon","funny stories for kids"],["news","what happens around the world"],["sports programme","football and basketball"],["cooking show","learn to make food"]],"tp":"電視節目"}],"txt":[{"q":"Coco lives in a cage on the ______ .","instr":"complete","keys":["balcony"],"model":"Coco lives in a cage on the balcony.","cap":false,"p":"Yannis has a pet rabbit called Coco. Coco is white and brown. It lives in a cage on the balcony. Every morning, Yannis feeds Coco some carrots. Coco likes hopping around the flat, but it should not go near the stairs. Yannis loves Coco very much. She thinks Co"},{"q":"Yannis feeds Coco some ______ .","instr":"short","keys":["carrots"],"model":"carrots","cap":false,"p":"Yannis has a pet rabbit called Coco. Coco is white and brown. It lives in a cage on the balcony. Every morning, Yannis feeds Coco some carrots. Coco likes hopping around the flat, but it should not go near the stairs. Yannis loves Coco very much. She thinks Co"}]},"p4-ex3":{"w":[["rule","規則","We should follow the rules.","r + ule"],["safety","安全","Safety comes first.","safe + ty"],["collect","收集","I collect stamps.","col + lect"],["hobby","興趣","My hobby is drawing.","ho + bby"],["enjoy","享受","I enjoy swimming.","en + joy"],["programme","節目","The cartoon programme is funny.","pro + gramme"],["pet","寵物","My pet is a cute rabbit.","p + et"],["balcony","露台","There are flowers on the balcony.","bal + co + ny"]],"q":[{"q":"You ______ be rude to your friends.","a":"shouldn't","w":["should","must"],"tp":"應該怎樣做？","tip":""},{"q":"We ______ say thank you.","a":"should","w":["shouldn't","can't"],"tp":"應該怎樣做？","tip":""},{"q":"______ I bring my book? Yes, you should.","a":"Should","w":["Do","Are"],"tp":"應該怎樣做？","tip":""},{"q":"The book is ______ the desk.","a":"on","w":["under the","between"],"tp":"位置在哪裡？","tip":""},{"q":"I sit ______ Tom and Mary.","a":"between","w":["on","in front"],"tp":"位置在哪裡？","tip":""},{"q":"The dog is hiding ______ the sofa.","a":"behind","w":["on","over"],"tp":"位置在哪裡？","tip":""},{"q":"He ______ TV last night.","a":"watched","w":["watch","watches"],"tp":"昨天做了什麼？","tip":""},{"q":"They ______ home at six.","a":"went","w":["go","goes"],"tp":"昨天做了什麼？","tip":""}],"fill":[{"q":"You ______ (應該) brush your teeth.","a":"should","tp":"應該怎樣做？","tip":""},{"q":"You ______ (不應該) fight with others.","a":"shouldn't","tp":"應該怎樣做？","tip":""},{"q":"We ______ (應該) help our parents.","a":"should","tp":"應該怎樣做？","tip":""},{"q":"The cat is ______ (上面) the table.","a":"on","tp":"位置在哪裡？","tip":""},{"q":"The ball is ______ (下面) the chair.","a":"under","tp":"位置在哪裡？","tip":""},{"q":"The shop is ______ (後面) the school.","a":"behind","tp":"位置在哪裡？","tip":""},{"q":"I ______ (玩了) football yesterday.","a":"played","tp":"昨天做了什麼？","tip":""},{"q":"She ______ (去了) to the park.","a":"went","tp":"昨天做了什麼？","tip":""}],"match":[{"title":"配對：行為 vs 結果","pairs":[["say please","be polite"],["brush teeth","stay healthy"],["share toys","make friends"],["work hard","get good marks"]],"tp":"配對行為"}],"txt":[{"q":"We built a big ______ .","instr":"complete","keys":["sandcastle"],"model":"We built a big sandcastle.","cap":false,"p":"Last Saturday, my family and I went to the beach. We drove there in the morning. We built a big sandcastle and swam in the sea. My sister collected pretty shells. In the afternoon, we ate ice cream and drank lemonade. We went home at sunset, tired but happy."},{"q":"What did my sister collect?","instr":"short","keys":["shells"],"model":"shells","cap":false,"p":"Last Saturday, my family and I went to the beach. We drove there in the morning. We built a big sandcastle and swam in the sea. My sister collected pretty shells. In the afternoon, we ate ice cream and drank lemonade. We went home at sunset, tired but happy."}]},"p5-ex1":{"w":[["station","車站","the MTR station","tion 讀 /ʃən/"],["opposite","對面","opposite the bank","op-po-site"],["transport","交通","public transport","trans-port"],["minibus","小巴","by minibus","min-i-bus"],["taxi","的士","by taxi","tax-i"],["bus","巴士","by bus","u 讀 /ʌ/"],["kilometre","公里","3 kilometres","kil-o-me-tre"],["across","橫過","go across the road","a-cross"],["distance","距離","the distance","dis-tance"],["could","可以(could)","Could you help me?","c-ould"]],"q":[{"q":"I go to school ______ bus.","a":"by","w":["on","in"],"tp":"交通","tip":"by bus / taxi / tram / ferry / minibus / MTR。"},{"q":"She goes to work ______ MTR.","a":"by","w":["on","in"],"tp":"交通","tip":"by bus / taxi / tram / ferry / minibus / MTR。"},{"q":"We cross the harbour ______ ferry.","a":"by","w":["on","at"],"tp":"交通","tip":"by bus / taxi / tram / ferry / minibus / MTR。"},{"q":"How long is the tram ride?","a":"about 8 minutes","w":["about 10 minutes","about 1 hour","about 3 kilometres"],"p":"The Peak is a famous tourist attraction in Hong Kong. You can go there by bus, taxi or the Peak Tram. The Peak Tram station is near Central. It is about 10 minutes' walk from the MTR station. The tram ride takes about 8 minutes. From the top, you can see the w","tp":"閱讀"},{"q":"How can you go to the Peak?","a":"by bus, taxi or the Peak Tram","w":["by ferry only","on foot only","by minibus only"],"p":"The Peak is a famous tourist attraction in Hong Kong. You can go there by bus, taxi or the Peak Tram. The Peak Tram station is near Central. It is about 10 minutes' walk from the MTR station. The tram ride takes about 8 minutes. From the top, you can see the w","tp":"閱讀"},{"q":"______ left at the corner.","a":"Turn","w":["Go","Make"],"tp":"問路","tip":"Could you…?＋imperatives（Turn left.）＋介詞（opposite/across/next to）。"},{"q":"______ you tell me the way to the station?","a":"Could","w":["Do","Are"],"tp":"問路","tip":"Could you…?＋imperatives（Turn left.）＋介詞（opposite/across/next to）。"},{"q":"The bank is ______ the supermarket.","a":"opposite","w":["across to","on"],"tp":"問路","tip":"Could you…?＋imperatives（Turn left.）＋介詞（opposite/across/next to）。"}],"fill":[{"q":"The school is ______ the park.","a":"next to","tp":"問路","tip":"Could you…?＋imperatives（Turn left.）＋介詞（opposite/across/next to）。"},{"q":"Go ______ the road.","a":"across","tp":"問路","tip":"Could you…?＋imperatives（Turn left.）＋介詞（opposite/across/next to）。"}],"match":[{"title":"配對：交通方式（by ... / on foot）","pairs":[["Mum drives me to school.","by car"],["I walk to school.","on foot"],["We ride up the Peak on rails.","by tram"],["Dad crosses the harbour on a boat.","by ferry"]],"tp":"交通"}],"txt":[{"q":"What can you see from the top?","instr":"complete","keys":["harbour"],"model":"You can see the whole harbour.","cap":true,"p":"The Peak is a famous tourist attraction in Hong Kong. You can go there by bus, taxi or the Peak Tram. The Peak Tram station is near Central. It is about 10 minutes' walk from the MTR station. The tram ride takes about 8 minutes. From the top, you can see the w"},{"q":"The Peak Tram station is near ______.","instr":"short","keys":["Central"],"model":"Central","cap":false,"p":"The Peak is a famous tourist attraction in Hong Kong. You can go there by bus, taxi or the Peak Tram. The Peak Tram station is near Central. It is about 10 minutes' walk from the MTR station. The tram ride takes about 8 minutes. From the top, you can see the w"},{"q":"It will take about ______ minutes on foot.","instr":"short","keys":["15"],"model":"15","cap":false,"p":"Tom: Excuse me, could you tell me the way to the museum? May: Sure. Turn left at the corner and go straight ahead. Then go across the road. Tom: How far is it from here?"},{"q":"What should Tom do at the corner?","instr":"complete","keys":["turn left"],"model":"He should turn left.","cap":true,"p":"Tom: Excuse me, could you tell me the way to the museum? May: Sure. Turn left at the corner and go straight ahead. Then go across the road. Tom: How far is it from here?"}]},"p5-ex2":{"w":[["since","自…以來","I have lived here since 2019.","s + ince"],["role model","榜樣","My dad is my role model.","role + mo + del"],["present","禮物","I got a present from Mum.","pre + sent"],["achieve","達成","She achieved her dream.","a + chieve"],["proud","驕傲","I am proud of my team.","pr + oud"],["already","已經","I have already finished my homework.","al + rea + dy"],["ago","之前","We moved here two years ago.","a + go"],["competition","比賽","She won the singing competition.","com + pe + ti + tion"]],"q":[{"q":"I have lived in Kowloon ______ 2018.","a":"since","w":["for","ago"],"tp":"現在完成式 since/for","tip":""},{"q":"Mum has cooked ______ an hour.","a":"for","w":["since","in"],"tp":"現在完成式 since/for","tip":""},{"q":"We have been friends ______ we were six.","a":"since","w":["for","at"],"tp":"現在完成式 since/for","tip":""},{"q":"I finished my project two days ______ .","a":"ago","w":["in","since"],"tp":"過去 ago / in","tip":""},{"q":"The museum was built ______ 2005.","a":"in","w":["ago","for"],"tp":"過去 ago / in","tip":""},{"q":"We ______ to Ocean Park last Sunday.","a":"went","w":["go","gone"],"tp":"過去 ago / in","tip":""},{"q":"I am afraid ______ dogs.","a":"of","w":["at","in"],"tp":"介詞運用","tip":""},{"q":"He is good ______ playing chess.","a":"at","w":["of","on"],"tp":"介詞運用","tip":""}],"fill":[{"q":"She has studied English ______ 2021.","a":"since","tp":"現在完成式 since/for","tip":""},{"q":"We have known each other ______ ten years.","a":"for","tp":"現在完成式 since/for","tip":""},{"q":"He has been a doctor ______ last June.","a":"since","tp":"現在完成式 since/for","tip":""},{"q":"They have waited ______ two hours.","a":"for","tp":"現在完成式 since/for","tip":""},{"q":"Dad bought the car three years ______ .","a":"ago","tp":"過去 ago / in","tip":""},{"q":"My sister was born ______ 2015.","a":"in","tp":"過去 ago / in","tip":""},{"q":"We visited Japan two months ______ .","a":"ago","tp":"過去 ago / in","tip":""},{"q":"The school opened ______ 1990.","a":"in","tp":"過去 ago / in","tip":""}],"match":[{"title":"配對：since / so 用法","pairs":[["since","because / from a time"],["so","therefore / result"],["since 2020","from 2020 until now"],["so I stayed home","that is why I stayed home"]],"tp":"連詞配對"}],"txt":[{"q":"Bryan's role model is his ______ .","instr":"complete","keys":["grandpa"],"model":"Bryan's role model is his grandpa.","cap":false,"p":"Bryan did a presentation about his role model. His role model is his grandpa, who is a retired pilot. His grandpa has flown planes for thirty years. He has visited more than forty countries since he started flying in 1985. Bryan is proud of his grandpa. He hop"},{"q":"His grandpa has flown planes for ______ years.","instr":"short","keys":["thirty"],"model":"thirty","cap":false,"p":"Bryan did a presentation about his role model. His role model is his grandpa, who is a retired pilot. His grandpa has flown planes for thirty years. He has visited more than forty countries since he started flying in 1985. Bryan is proud of his grandpa. He hop"}]},"p5-ex3":{"w":[["since","自…以來","I have lived here since 2019.","s + ince"],["role model","榜樣","My dad is my role model.","role + mo + del"],["present","禮物","I got a present from Mum.","pre + sent"],["achieve","達成","She achieved her dream.","a + chieve"],["proud","驕傲","I am proud of my team.","pr + oud"],["already","已經","I have already finished my homework.","al + rea + dy"],["ago","之前","We moved here two years ago.","a + go"],["competition","比賽","She won the singing competition.","com + pe + ti + tion"]],"q":[{"q":"Which word means “very tasty”?","a":"delicious","w":["sour","bitter"],"tp":"餐廳大餐","tip":""},{"q":"Which word means “smells nice”?","a":"fragrant","w":["spicy","cold"],"tp":"餐廳大餐","tip":""},{"q":"Which word means “hot in the mouth”?","a":"spicy","w":["sweet","soft"],"tp":"餐廳大餐","tip":""},{"q":"A lemon tastes ______ .","a":"sour","w":["sweet","salty"],"tp":"餐廳大餐","tip":""},{"q":"______ oranges are there?","a":"How many","w":["How much","How old"],"tp":"有多少？","tip":""},{"q":"______ sugar do we need?","a":"How much","w":["How many","How long"],"tp":"有多少？","tip":""},{"q":"I have ______ friends.","a":"a lot of","w":["a little","much"],"tp":"有多少？","tip":""},{"q":"She ______ visit her grandma next week.","a":"will","w":["was","does"],"tp":"將來做什麼？","tip":""}],"fill":[{"q":"______ (多少) rice do you want?","a":"How much","tp":"有多少？","tip":""},{"q":"______ (多少) books do you have?","a":"How many","tp":"有多少？","tip":""},{"q":"______ (多少) milk is left?","a":"How much","tp":"有多少？","tip":""},{"q":"I ______ (將會) go to school tomorrow.","a":"will","tp":"將來做什麼？","tip":""},{"q":"He ______ (不會) be late again.","a":"won't","tp":"將來做什麼？","tip":""},{"q":"We ______ (將會) have a party.","a":"will","tp":"將來做什麼？","tip":""},{"q":"______ (多少) apples are there?","a":"How many","tp":"綜合複習","tip":""},{"q":"She ______ (不會) come tonight.","a":"won't","tp":"綜合複習","tip":""}],"match":[{"title":"配對：食物 vs 味道","pairs":[["lemon","sour"],["candy","sweet"],["chilli","spicy"],["chips","salty"]],"tp":"配對味道"}],"txt":[{"q":"Class 5A sold fragrant ______ .","instr":"complete","keys":["noodles"],"model":"Class 5A sold fragrant noodles.","cap":false,"p":"Our school held a food festival last Friday. Every class sold different snacks. Class 5A sold fragrant noodles and sizzling dumplings. Class 5B sold sweet desserts. We raised a lot of money for charity. Everyone enjoyed the delicious food and the happy atmosph"},{"q":"What did Class 5B sell?","instr":"short","keys":["desserts"],"model":"desserts","cap":false,"p":"Our school held a food festival last Friday. Every class sold different snacks. Class 5A sold fragrant noodles and sizzling dumplings. Class 5B sold sweet desserts. We raised a lot of money for charity. Everyone enjoyed the delicious food and the happy atmosph"}]},"p5-oxford-ready-exam1":{"w":[["creative","有創意","a creative idea","cre-a-tive"],["actress","女演員","a famous actress","ac-tress"],["waitress","女侍應","a waitress","wait-ress"],["responsible","有責任感","a responsible student","re-spon-si-ble"],["helpful","樂於助人","a helpful boy","help + ful"],["generous","慷慨","a generous gift","gen-er-ous"],["athlete","運動員","a famous athlete","ath-lete"],["gentle","溫柔","a gentle voice","gen-tle"],["chef","廚師","a master chef","ch 讀 /ʃ/"],["photographer","攝影師","a photographer","pho-tog-ra-pher"]],"q":[{"q":"The film was ______.","a":"exciting","w":["excited","excite"],"tp":"-ed / -ing","tip":"-ed 講感受（bored）；-ing 講事物（boring）。"},{"q":"We were ______ about the trip.","a":"excited","w":["exciting","excite"],"tp":"-ed / -ing","tip":"-ed 講感受（bored）；-ing 講事物（boring）。"},{"q":"How was the journey?","a":"tiring","w":["boring","short","expensive"],"p":"Last weekend, my family went camping near a lake. The journey was tiring, but the view was amazing. At night, we heard strange noises outside the tent. I was frightened, but my brother said the sounds were just insects. The next morning, we saw a beautiful sun","tp":"閱讀"},{"q":"How did the writer feel at night?","a":"frightened","w":["excited","angry","hungry"],"p":"Last weekend, my family went camping near a lake. The journey was tiring, but the view was amazing. At night, we heard strange noises outside the tent. I was frightened, but my brother said the sounds were just insects. The next morning, we saw a beautiful sun","tp":"閱讀"},{"q":"______ is your school to the MTR station? About 3 km.","a":"How far","w":["How long","How many"],"tp":"Wh- 疑問詞","tip":"Whose 誰的、Where 哪裡、When 何時、Which 哪個、Why 為什麼、How often 多頻密、How far 幾遠、How many 多少。"},{"q":"______ do you get up? At six thirty.","a":"What time","w":["Where","Which"],"tp":"Wh- 疑問詞","tip":"Whose 誰的、Where 哪裡、When 何時、Which 哪個、Why 為什麼、How often 多頻密、How far 幾遠、How many 多少。"},{"q":"______ brothers have you got? Only three.","a":"How many","w":["How much","How often"],"tp":"Wh- 疑問詞","tip":"Whose 誰的、Where 哪裡、When 何時、Which 哪個、Why 為什麼、How often 多頻密、How far 幾遠、How many 多少。"},{"q":"______ do you go to the theatre? Twice a week.","a":"How often","w":["How far","How many"],"tp":"Wh- 疑問詞","tip":"Whose 誰的、Where 哪裡、When 何時、Which 哪個、Why 為什麼、How often 多頻密、How far 幾遠、How many 多少。"}],"fill":[{"q":"My new job is extremely ______ (excite).","a":"exciting","tp":"-ed / -ing","tip":"-ed 講感受（bored）；-ing 講事物（boring）。"},{"q":"I was ______ (surprise) to see the star.","a":"surprised","tp":"-ed / -ing","tip":"-ed 講感受（bored）；-ing 講事物（boring）。"},{"q":"The joke was very ______ (amuse).","a":"amusing","tp":"-ed / -ing","tip":"-ed 講感受（bored）；-ing 講事物（boring）。"},{"q":"I was ______ (confuse) on the first day.","a":"confused","tp":"-ed / -ing","tip":"-ed 講感受（bored）；-ing 講事物（boring）。"},{"q":"Sitting all day is ______ (bore).","a":"boring","tp":"-ed / -ing","tip":"-ed 講感受（bored）；-ing 講事物（boring）。"},{"q":"Samuel ______ (not climb) mountains before.","a":"has not climbed","tp":"現在完成式","tip":"have/has + 過去分詞；講經驗、已完成、持續到現在。"},{"q":"He ______ (write) this book for two years.","a":"has written","tp":"現在完成式","tip":"have/has + 過去分詞；講經驗、已完成、持續到現在。"},{"q":"He ______ (join) the Climbing Club since primary three.","a":"has joined","tp":"現在完成式","tip":"have/has + 過去分詞；講經驗、已完成、持續到現在。"}],"match":[],"txt":[{"q":"The view was ______.","instr":"short","keys":["amazing"],"model":"amazing","cap":false,"p":"Last weekend, my family went camping near a lake. The journey was tiring, but the view was amazing. At night, we heard strange noises outside the tent. I was frightened, but my brother said the sounds were just insects. The next morning, we saw a beautiful sun"},{"q":"What did they see the next morning?","instr":"complete","keys":["sunrise"],"model":"They saw a beautiful sunrise.","cap":true,"p":"Last weekend, my family went camping near a lake. The journey was tiring, but the view was amazing. At night, we heard strange noises outside the tent. I was frightened, but my brother said the sounds were just insects. The next morning, we saw a beautiful sun"},{"q":"What has Grandpa worked as?","instr":"complete","keys":["photographer"],"model":"He has worked as a photographer.","cap":true,"p":"My grandpa, Mr. Wong, has visited more than forty countries. He has climbed high mountains, sailed across the sea and seen the northern lights. He has worked as a photographer for thirty years. His photos have appeared in many magazines, and he has won three i"},{"q":"Grandpa has never been afraid of ______.","instr":"short","keys":["challenges"],"model":"challenges","cap":false,"p":"My grandpa, Mr. Wong, has visited more than forty countries. He has climbed high mountains, sailed across the sea and seen the northern lights. He has worked as a photographer for thirty years. His photos have appeared in many magazines, and he has won three i"}]},"p6-ex1":{"w":[["earthquake","地震","an earthquake","earth + quake"],["shelter","庇護所","a shelter","shel-ter"],["donate","捐贈","donate money","do-nate"],["flood","洪水","a serious flood","oo 讀 /ʌ/"],["purpose","目的","the purpose","pur-pose"],["result","結果","a possible result","re-sult"],["volunteer","義工","a volunteer","vol-un-teer"],["disaster","災難","natural disasters","dis-as-ter"],["raise","籌集","raise money","ai 讀 /eɪ/"],["charity","慈善","charity work","char-i-ty"]],"q":[{"q":"The poster ______ I made is big.","a":"which","w":["who","where"],"tp":"who / which","tip":"who 人、which 事物。"},{"q":"The lady ______ runs the shop is my aunt.","a":"who","w":["which","where"],"tp":"who / which","tip":"who 人、which 事物。"},{"q":"Who got the money?","a":"a charity which helps children","w":["the school","the teachers","a shop"],"p":"Last week, our school had a charity sale. There were so many students who wanted to join. We raised so much money for a good cause. We donated the money to a charity which helps children in poor countries. We made posters so that everyone could know about the ","tp":"閱讀"},{"q":"What did the school have?","a":"a charity sale","w":["a sports day","a concert","a picnic"],"p":"Last week, our school had a charity sale. There were so many students who wanted to join. We raised so much money for a good cause. We donated the money to a charity which helps children in poor countries. We made posters so that everyone could know about the ","tp":"閱讀"},{"q":"If a flood ______, people will lose their homes.","a":"comes","w":["come","came"],"tp":"if + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"},{"q":"They made posters so ______ everyone knows.","a":"that","w":["if","because"],"tp":"if + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"},{"q":"There are ______ volunteers.","a":"so many","w":["so much","much"],"tp":"so many / so much","tip":"so many＋可數複數、so much＋不可數。"},{"q":"There are ______ people who need help.","a":"so many","w":["so much","much"],"tp":"so many / so much","tip":"so many＋可數複數、so much＋不可數。"}],"fill":[{"q":"This is the charity ______ helps sick children.","a":"which","tp":"who / which","tip":"who 人、which 事物。"},{"q":"The volunteers ______ came today are young.","a":"who","tp":"who / which","tip":"who 人、which 事物。"},{"q":"The man ______ helps us is a doctor.","a":"who","tp":"who / which","tip":"who 人、which 事物。"},{"q":"We donate money so ______ they can buy food.","a":"that","tp":"if + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"},{"q":"If we ______ (help), the world will be better.","a":"help","tp":"if + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"},{"q":"If an earthquake ______ (happen), many houses will fall.","a":"happens","tp":"if + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"}],"match":[{"title":"配對：who / which 關係子句","pairs":[["A doctor is a person","who helps sick people."],["A firefighter is a person","who puts out fires."],["An oven is a machine","which bakes bread."],["An umbrella is a thing","which keeps us dry."]],"tp":"who / which"}],"txt":[{"q":"Why did they make posters?","instr":"complete","keys":["know","everyone"],"model":"They made posters so that everyone could know about the sale.","cap":true,"p":"Last week, our school had a charity sale. There were so many students who wanted to join. We raised so much money for a good cause. We donated the money to a charity which helps children in poor countries. We made posters so that everyone could know about the "},{"q":"They raised so much ______ for a good cause.","instr":"short","keys":["money"],"model":"money","cap":false,"p":"Last week, our school had a charity sale. There were so many students who wanted to join. We raised so much money for a good cause. We donated the money to a charity which helps children in poor countries. We made posters so that everyone could know about the "},{"q":"If we work together, we can help them ______ their homes.","instr":"short","keys":["rebuild"],"model":"rebuild","cap":false,"p":"Last month, a serious flood hit a village. Many houses were damaged and people lost their homes. Our school raised money and sent food and clothes to the village. If we work together, we can help them rebuild their homes. Many volunteers went to help. They bui"},{"q":"Why did volunteers build shelters?","instr":"complete","keys":["safe","stay"],"model":"They built shelters so that the people could stay safe.","cap":true,"p":"Last month, a serious flood hit a village. Many houses were damaged and people lost their homes. Our school raised money and sent food and clothes to the village. If we work together, we can help them rebuild their homes. Many volunteers went to help. They bui"}]},"p6-ex2":{"w":[["turn on","開啟","Please turn on the light.","turn + on"],["turn off","關掉","Turn off the TV, please.","turn + off"],["put on","穿上","Put on your jacket.","put + on"],["take off","脫下","Take off your shoes.","take + off"],["look after","照顧","I look after my little brother.","look + af + ter"],["give up","放棄","Never give up your dream.","give + up"],["excited","興奮的","I am excited about the trip.","ex + ci + ted"],["boring","沉悶的","The film is boring.","bo + ring"]],"q":[{"q":"I ______ my little sister when Mum is busy.","a":"look after","w":["give up","turn off"],"tp":"片語動詞","tip":""},{"q":"Don't ______ ! Keep trying!","a":"give up","w":["turn on","put on"],"tp":"片語動詞","tip":""},{"q":"It is dark. Please ______ the lamp.","a":"turn on","w":["take off","look after"],"tp":"片語動詞","tip":""},{"q":"I am ______ about the school fair.","a":"excited","w":["exciting","excite"],"tp":"-ed / -ing 形容詞","tip":""},{"q":"The magic show is very ______ .","a":"exciting","w":["excited","excite"],"tp":"-ed / -ing 形容詞","tip":""},{"q":"The long speech made us feel ______ .","a":"bored","w":["boring","bore"],"tp":"-ed / -ing 形容詞","tip":""},{"q":"We watched a ______ football match.","a":"thrilling","w":["thrilled","thrill"],"tp":"-ed / -ing 形容詞","tip":""},{"q":"Mary ______ the Space Museum yesterday.","a":"visited","w":["visits","visiting"],"tp":"太空館之旅","tip":""}],"fill":[{"q":"Please ______ the fan. It is very hot. (開啟)","a":"turn on","tp":"片語動詞","tip":""},{"q":"Remember to ______ the lights before you leave. (關掉)","a":"turn off","tp":"片語動詞","tip":""},{"q":"______ your coat. It is cold outside. (穿上)","a":"Put on","tp":"片語動詞","tip":""},{"q":"Please ______ your shoes at the door. (脫下)","a":"take off","tp":"片語動詞","tip":""},{"q":"The book is ______ (有趣).","a":"interesting","tp":"-ed / -ing 形容詞","tip":""},{"q":"I am ______ (有興趣) in the story.","a":"interested","tp":"-ed / -ing 形容詞","tip":""},{"q":"We were ______ (驚喜) by the gift.","a":"surprised","tp":"-ed / -ing 形容詞","tip":""},{"q":"Mary ______ (visit) the Space Museum last weekend.","a":"visited","tp":"太空館之旅","tip":""}],"match":[{"title":"配對：片語動詞 vs 意思","pairs":[["turn on","start a machine or light"],["turn off","stop a machine or light"],["put on","wear clothes"],["take off","remove clothes or shoes"]],"tp":"片語配對"}],"txt":[{"q":"The film is about two children who travel to the ______ .","instr":"complete","keys":["moon"],"model":"The film is about two children who travel to the moon.","cap":false,"p":"Vivian watched a film called \"The Space Adventure\" last night. It is about two children who travel to the moon. The story is very exciting. Vivian was thrilled when the rocket took off. She was a little scared in the middle, but the ending made her smile. Vivi"},{"q":"Vivian was ______ when the rocket took off.","instr":"short","keys":["thrilled"],"model":"thrilled","cap":false,"p":"Vivian watched a film called \"The Space Adventure\" last night. It is about two children who travel to the moon. The story is very exciting. Vivian was thrilled when the rocket took off. She was a little scared in the middle, but the ending made her smile. Vivi"}]},"p6-ex3":{"w":[["turn on","開啟","Please turn on the light.","turn + on"],["turn off","關掉","Turn off the TV, please.","turn + off"],["put on","穿上","Put on your jacket.","put + on"],["take off","脫下","Take off your shoes.","take + off"],["look after","照顧","I look after my little brother.","look + af + ter"],["give up","放棄","Never give up your dream.","give + up"],["excited","興奮的","I am excited about the trip.","ex + ci + ted"],["boring","沉悶的","The film is boring.","bo + ring"]],"q":[{"q":"The song ______ by a famous singer.","a":"is sung","w":["sings","singing"],"tp":"被動語態","tip":""},{"q":"The trees ______ planted last year.","a":"were","w":["was","is"],"tp":"被動語態","tip":""},{"q":"English ______ all over the world.","a":"is spoken","w":["speaks","spoke"],"tp":"被動語態","tip":""},{"q":"We ______ cleaning the park at 3 p.m.","a":"were","w":["was","is"],"tp":"慈善活動","tip":""},{"q":"He ______ donating toys yesterday.","a":"was","w":["were","are"],"tp":"慈善活動","tip":""},{"q":"They ______ money when I arrived.","a":"were raising","w":["raises","raise"],"tp":"慈善活動","tip":""},{"q":"The dog ______ barks is mine.","a":"which","w":["who","what"],"tp":"關係子句","tip":""},{"q":"The teacher ______ helped me is Mrs. Lee.","a":"who","w":["which","where"],"tp":"關係子句","tip":""}],"fill":[{"q":"The cake ______ (被焗) by Mum.","a":"is baked","tp":"被動語態","tip":""},{"q":"The letter ______ (被寫) by Mary.","a":"is written","tp":"被動語態","tip":""},{"q":"The house ______ (被建) in 2015.","a":"was built","tp":"被動語態","tip":""},{"q":"I ______ (正在幫) at the fair.","a":"was helping","tp":"慈善活動","tip":""},{"q":"They ______ (正在籌款) for charity.","a":"were raising","tp":"慈善活動","tip":""},{"q":"She ______ (正在整理) the books.","a":"was sorting","tp":"慈善活動","tip":""},{"q":"The girl ______ (誰) helps me is kind.","a":"who","tp":"關係子句","tip":""},{"q":"The toy ______ (哪個) I like is red.","a":"which","tp":"關係子句","tip":""}],"match":[{"title":"配對：主動 vs 被動","pairs":[["Mum bakes the cake","The cake is baked"],["Mary writes the letter","The letter is written"],["They built the house","The house was built"],["He sings the song","The song is sung"]],"tp":"配對動詞"}],"txt":[{"q":"The weather became windy and ______ .","instr":"complete","keys":["dark"],"model":"The weather became windy and dark.","cap":false,"p":"A typhoon was approaching Hong Kong last week. The weather became windy and dark. Everyone stayed at home. My family closed all the windows and prepared some food. The storm finally passed at midnight. Many trees were blown down, but no one was hurt in our str"},{"q":"What did my family close?","instr":"short","keys":["the windows"],"model":"the windows","cap":false,"p":"A typhoon was approaching Hong Kong last week. The weather became windy and dark. Everyone stayed at home. My family closed all the windows and prepared some food. The storm finally passed at midnight. Many trees were blown down, but no one was hurt in our str"}]},"p6-living-oxford-exam1":{"w":[["volunteer","義工","a volunteer","vol-un-teer"],["since","因為","since it was raining","ince 讀 /ɪns/"],["shelter","庇護所","an animal shelter","shel-ter"],["turn","轉/關","turn off the light","urn 讀 /ɜːn/"],["flood","洪水","a serious flood","oo 讀 /ʌ/"],["therefore","因此","therefore, we must act","there-fore"],["recycle","回收","recycle paper","re-cy-cle"],["unless","除非","unless it rains","un-less"],["charity","慈善","charity work","char-i-ty"],["disaster","災難","natural disasters","dis-as-ter"]],"q":[{"q":"There are ______ volunteers this year.","a":"so many","w":["so much","much"],"tp":"so many/so much + who/which","tip":"so many＋可數複數、so much＋不可數；who 人、which 事物。"},{"q":"The lady ______ runs the shop is my aunt.","a":"who","w":["which","where"],"tp":"so many/so much + who/which","tip":"so many＋可數複數、so much＋不可數；who 人、which 事物。"},{"q":"What should we do when we leave a room?","a":"turn off the lights","w":["turn on the lights","open the window","throw away paper"],"p":"Many animals are endangered because their homes are destroyed. Forests are cut down every year, and rubbish is thrown into the sea. Since the environment is in danger, we should act now. Turn off the lights when you leave a room. Recycle paper and plastic. Unl","tp":"閱讀"},{"q":"Why are many animals endangered?","a":"their homes are destroyed","w":["they are too big","they are too fast","they are too old"],"p":"Many animals are endangered because their homes are destroyed. Forests are cut down every year, and rubbish is thrown into the sea. Since the environment is in danger, we should act now. Turn off the lights when you leave a room. Recycle paper and plastic. Unl","tp":"閱讀"},{"q":"They made a poster so ______ everyone knows.","a":"that","w":["if","because"],"tp":"條件句 + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"},{"q":"If an earthquake ______, many houses will fall.","a":"happens","w":["happen","happened"],"tp":"條件句 + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"},{"q":"Who got the money?","a":"a charity which helps sick children","w":["the school","the teachers","a shop"],"p":"Last month, our school held a charity sale. There were so many students who wanted to help. We sold old books and toys. The event raised a lot of money. We gave the money to a charity which helps sick children. We made a poster so that everyone could know abou","tp":"閱讀"},{"q":"What did the school sell?","a":"old books and toys","w":["new clothes","food","furniture"],"p":"Last month, our school held a charity sale. There were so many students who wanted to help. We sold old books and toys. The event raised a lot of money. We gave the money to a charity which helps sick children. We made a poster so that everyone could know abou","tp":"閱讀"}],"fill":[{"q":"The man ______ helps others is kind.","a":"who","tp":"so many/so much + who/which","tip":"so many＋可數複數、so much＋不可數；who 人、which 事物。"},{"q":"There is ______ work to do.","a":"so much","tp":"so many/so much + who/which","tip":"so many＋可數複數、so much＋不可數；who 人、which 事物。"},{"q":"There are ______ children in need.","a":"so many","tp":"so many/so much + who/which","tip":"so many＋可數複數、so much＋不可數；who 人、which 事物。"},{"q":"This is the charity ______ raised a lot of money.","a":"which","tp":"so many/so much + who/which","tip":"so many＋可數複數、so much＋不可數；who 人、which 事物。"},{"q":"If we ______ (not) act now, more animals will die.","a":"do not","tp":"條件句 + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"},{"q":"We will help ______ we have enough money.","a":"if","tp":"條件句 + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"},{"q":"If it ______ (rain) heavily, there will be a flood.","a":"rains","tp":"條件句 + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"},{"q":"They built a shelter so ______ people can stay safe.","a":"that","tp":"條件句 + so that","tip":"If＋現在式, will＋原形；so that 表示目的。"}],"match":[],"txt":[{"q":"Why must we protect the Earth?","instr":"complete","keys":["environment","danger"],"model":"Because the environment is in danger.","cap":true,"p":"Many animals are endangered because their homes are destroyed. Forests are cut down every year, and rubbish is thrown into the sea. Since the environment is in danger, we should act now. Turn off the lights when you leave a room. Recycle paper and plastic. Unl"},{"q":"______ we change our habits, more animals will disappear.","instr":"short","keys":["Unless"],"model":"Unless","cap":false,"p":"Many animals are endangered because their homes are destroyed. Forests are cut down every year, and rubbish is thrown into the sea. Since the environment is in danger, we should act now. Turn off the lights when you leave a room. Recycle paper and plastic. Unl"},{"q":"We should never give ______ helping others.","instr":"short","keys":["up"],"model":"up","cap":false,"p":"Last month, our school held a charity sale. There were so many students who wanted to help. We sold old books and toys. The event raised a lot of money. We gave the money to a charity which helps sick children. We made a poster so that everyone could know abou"},{"q":"Why did they make a poster?","instr":"complete","keys":["know","everyone"],"model":"They made a poster so that everyone could know about the event.","cap":true,"p":"Last month, our school held a charity sale. There were so many students who wanted to help. We sold old books and toys. The event raised a lot of money. We gave the money to a charity which helps sick children. We made a poster so that everyone could know abou"}]},"p6-oxford-ready-exam1":{"w":[["discover","發現","discover a secret","dis-cov-er"],["gadget","小裝置","electronic gadgets","gad-get"],["poisoned","有毒","a poisoned apple","poi-soned"],["unless","除非","unless it rains","un-less"],["imagine","想像","imagine a world","im-ag-ine"],["wizard","巫師","a wizard","wiz-ard"],["generous","慷慨","a generous gift","gen-er-ous"],["simile","比喻","a simile","sim-i-le"],["courageous","勇敢","a courageous boy","cou-ra-geous"],["achieve","達成","achieve a goal","a-chieve"]],"q":[{"q":"The water is as cold as ______.","a":"ice","w":["fire","sand"],"tp":"比喻 as…as","tip":"as + 形容詞 + as + 名詞：as brave as a lion、as busy as a bee。"},{"q":"He runs as quick as a ______.","a":"flash","w":["bee","lion"],"tp":"比喻 as…as","tip":"as + 形容詞 + as + 名詞：as brave as a lion、as busy as a bee。"},{"q":"The room ______ every day.","a":"is cleaned","w":["cleans","is cleaning"],"tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"Rice dumplings ______ at the Dragon Boat Festival.","a":"are eaten","w":["eat","are eating"],"tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"What did Sam wish for?","a":"his mother's health","w":["money","a big house","fame"],"p":"One day, a poor boy named Sam found a magic lamp. A wizard came out and said, \"You can have one wish.\" Sam thought for a while. If he were rich, he would buy a big house. If he were famous, everyone would know him. But he said, \"I wish my mother were healthy a","tp":"閱讀"},{"q":"Who came out of the magic lamp?","a":"a wizard","w":["a king","a teacher","a doctor"],"p":"One day, a poor boy named Sam found a magic lamp. A wizard came out and said, \"You can have one wish.\" Sam thought for a while. If he were rich, he would buy a big house. If he were famous, everyone would know him. But he said, \"I wish my mother were healthy a","tp":"閱讀"},{"q":"What did the students collect?","a":"rubbish","w":["books","toys","clothes"],"p":"Last week, our school held a Clean-up Day. The rubbish in the playground was collected by the students. Old paper was recycled and new bins were put in every classroom. Our teacher said, \"If we keep our school clean, we will be healthier.\" Everyone was as busy","tp":"閱讀"},{"q":"Where were new bins put?","a":"in every classroom","w":["in the playground","in the office","in the library"],"p":"Last week, our school held a Clean-up Day. The rubbish in the playground was collected by the students. Old paper was recycled and new bins were put in every classroom. Our teacher said, \"If we keep our school clean, we will be healthier.\" Everyone was as busy","tp":"閱讀"}],"fill":[{"q":"He is as brave as a ______.","a":"lion","tp":"比喻 as…as","tip":"as + 形容詞 + as + 名詞：as brave as a lion、as busy as a bee。"},{"q":"My hands are as cold as ______.","a":"ice","tp":"比喻 as…as","tip":"as + 形容詞 + as + 名詞：as brave as a lion、as busy as a bee。"},{"q":"She is as busy as a ______.","a":"bee","tp":"比喻 as…as","tip":"as + 形容詞 + as + 名詞：as brave as a lion、as busy as a bee。"},{"q":"The classroom is as quiet as a ______.","a":"mouse","tp":"比喻 as…as","tip":"as + 形容詞 + as + 名詞：as brave as a lion、as busy as a bee。"},{"q":"Sports Day ______ (hold) every November.","a":"is held","tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"Rice dumplings ______ (eat) at the festival.","a":"are eaten","tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"The rubbish ______ (throw) away every day.","a":"is thrown","tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"Easter eggs ______ (hide) in the garden.","a":"are hidden","tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."}],"match":[],"txt":[{"q":"Why did the wizard say Sam was kind?","instr":"complete","keys":["mother","healthy","wish"],"model":"Because Sam wished for his mother to be healthy instead of money or fame.","cap":true,"p":"One day, a poor boy named Sam found a magic lamp. A wizard came out and said, \"You can have one wish.\" Sam thought for a while. If he were rich, he would buy a big house. If he were famous, everyone would know him. But he said, \"I wish my mother were healthy a"},{"q":"Sam was as happy as a ______.","instr":"short","keys":["bird"],"model":"bird","cap":false,"p":"One day, a poor boy named Sam found a magic lamp. A wizard came out and said, \"You can have one wish.\" Sam thought for a while. If he were rich, he would buy a big house. If he were famous, everyone would know him. But he said, \"I wish my mother were healthy a"},{"q":"Everyone was as busy as a ______.","instr":"short","keys":["bee"],"model":"bee","cap":false,"p":"Last week, our school held a Clean-up Day. The rubbish in the playground was collected by the students. Old paper was recycled and new bins were put in every classroom. Our teacher said, \"If we keep our school clean, we will be healthier.\" Everyone was as busy"},{"q":"What did the teacher say about keeping the school clean?","instr":"complete","keys":["healthier","healthy"],"model":"The teacher said they would be healthier.","cap":true,"p":"Last week, our school held a Clean-up Day. The rubbish in the playground was collected by the students. Old paper was recycled and new bins were put in every classroom. Our teacher said, \"If we keep our school clean, we will be healthier.\" Everyone was as busy"}]},"f1-ex1":{"w":[["famous","著名","a famous place","fa-mous"],["holiday","假期","a summer holiday","hol-i-day"],["relax","放鬆","relax at home","re-lax"],["crowded","擁擠","a crowded street","crowd + ed"],["exciting","刺激","an exciting trip","ex-ci-ting"],["museum","博物館","a science museum","mu-se-um"],["delicious","美味","delicious food","cious 讀 /ʃəs/"],["comfortable","舒適","a comfortable seat","com-fort-a-ble"],["expensive","貴","an expensive bag","ex-pen-sive"],["souvenir","紀念品","buy a souvenir","sou-ve-nir"]],"q":[{"q":"There isn't ______ milk.","a":"any","w":["some","many"],"tp":"量詞","tip":"some/any、much/many、a lot of。"},{"q":"I have ______ apples.","a":"some","w":["any","much"],"tp":"量詞","tip":"some/any、much/many、a lot of。"},{"q":"How ______ water do you need?","a":"much","w":["many","a lot"],"tp":"量詞","tip":"some/any、much/many、a lot of。"},{"q":"When does the writer usually go?","a":"on Saturday","w":["on Monday","on Friday","on Sunday"],"p":"My favourite place is the science museum. It is big and there are many interesting things to see. I usually go there with my friends on Saturday. We learn about robots and space. Last month, there was a special show. It was very exciting and I want to go again","tp":"閱讀"},{"q":"What is the writer's favourite place?","a":"the science museum","w":["the beach","the cinema","the library"],"p":"My favourite place is the science museum. It is big and there are many interesting things to see. I usually go there with my friends on Saturday. We learn about robots and space. Last month, there was a special show. It was very exciting and I want to go again","tp":"閱讀"},{"q":"She ______ a book now.","a":"is reading","w":["reads","read"],"tp":"時態","tip":"現在式（習慣）／現在進行式（正在做）／過去式（過去）。"},{"q":"I ______ to the park every Sunday.","a":"go","w":["am going","went"],"tp":"時態","tip":"現在式（習慣）／現在進行式（正在做）／過去式（過去）。"},{"q":"Where did the family go?","a":"the beach","w":["the museum","the park","the zoo"],"p":"Last weekend, my family went to the beach. The weather was sunny and the sea was blue. We swam in the sea and built a sandcastle. I bought a small souvenir for my friend. In the evening, we had a delicious seafood dinner. It was a wonderful holiday!","tp":"閱讀"}],"fill":[{"q":"We have a party ______ Saturday.","a":"on","tp":"介詞","tip":"in 大地方、on 日期／表面、at 時間／細地方。"},{"q":"The film starts ______ 7 o'clock.","a":"at","tp":"介詞","tip":"in 大地方、on 日期／表面、at 時間／細地方。"},{"q":"I live ______ Hong Kong.","a":"in","tp":"介詞","tip":"in 大地方、on 日期／表面、at 時間／細地方。"},{"q":"The book is ______ the desk.","a":"on","tp":"介詞","tip":"in 大地方、on 日期／表面、at 時間／細地方。"},{"q":"She ______ (go) to school by bus every day.","a":"goes","tp":"時態","tip":"現在式（習慣）／現在進行式（正在做）／過去式（過去）。"},{"q":"Look! He ______ (run).","a":"is running","tp":"時態","tip":"現在式（習慣）／現在進行式（正在做）／過去式（過去）。"},{"q":"We ______ (have) a party yesterday.","a":"had","tp":"時態","tip":"現在式（習慣）／現在進行式（正在做）／過去式（過去）。"},{"q":"They ______ (visit) the museum last week.","a":"visited","tp":"時態","tip":"現在式（習慣）／現在進行式（正在做）／過去式（過去）。"}],"match":[],"txt":[{"q":"The show was very ______.","instr":"short","keys":["exciting"],"model":"exciting","cap":false,"p":"My favourite place is the science museum. It is big and there are many interesting things to see. I usually go there with my friends on Saturday. We learn about robots and space. Last month, there was a special show. It was very exciting and I want to go again"},{"q":"What did they learn about?","instr":"complete","keys":["robots","space"],"model":"They learned about robots and space.","cap":true,"p":"My favourite place is the science museum. It is big and there are many interesting things to see. I usually go there with my friends on Saturday. We learn about robots and space. Last month, there was a special show. It was very exciting and I want to go again"},{"q":"What did they do in the evening?","instr":"complete","keys":["seafood","dinner"],"model":"They had a delicious seafood dinner.","cap":true,"p":"Last weekend, my family went to the beach. The weather was sunny and the sea was blue. We swam in the sea and built a sandcastle. I bought a small souvenir for my friend. In the evening, we had a delicious seafood dinner. It was a wonderful holiday!"},{"q":"The weather was ______.","instr":"short","keys":["sunny"],"model":"sunny","cap":false,"p":"Last weekend, my family went to the beach. The weather was sunny and the sea was blue. We swam in the sea and built a sandcastle. I bought a small souvenir for my friend. In the evening, we had a delicious seafood dinner. It was a wonderful holiday!"}]},"f1-ex2":{"w":[["famous","著名","a famous place","fa-mous"],["holiday","假期","a summer holiday","hol-i-day"],["relax","放鬆","relax at home","re-lax"],["crowded","擁擠","a crowded street","crowd + ed"],["exciting","刺激","an exciting trip","ex-ci-ting"],["museum","博物館","a science museum","mu-se-um"],["delicious","美味","delicious food","cious 讀 /ʃəs/"],["comfortable","舒適","a comfortable seat","com-fort-a-ble"],["expensive","貴","an expensive bag","ex-pen-sive"],["souvenir","紀念品","buy a souvenir","sou-ve-nir"]],"q":[{"q":"The ______ school fair is next Friday.","a":"upcoming","w":["tropical","concise"],"tp":"進階生字","tip":""},{"q":"To my ______ , the box was empty.","a":"astonishment","w":["tropical","prompt"],"tp":"進階生字","tip":""},{"q":"She has to ______ school work and sports.","a":"juggle","w":["prompt","concise"],"tp":"進階生字","tip":""},{"q":"You ______ bring your own lunch. It's provided.","a":"don't have to","w":["mustn't","must"],"tp":"規則與需要","tip":""},{"q":"You ______ smoke here. It's forbidden.","a":"mustn't","w":["don't have to","must"],"tp":"規則與需要","tip":""},{"q":"I ______ wake up early for school.","a":"have to","w":["mustn't","don't"],"tp":"規則與需要","tip":""},{"q":"We meet ______ Monday morning.","a":"on","w":["in","at"],"tp":"介詞","tip":"in 大地方、on 日期／表面、at 時間／細地方。"},{"q":"The bank is ______ the supermarket.","a":"opposite","w":["in","at"],"tp":"介詞","tip":"in 大地方、on 日期／表面、at 時間／細地方。"}],"fill":[{"q":"Rain forests are found in ______ (熱帶的) regions.","a":"tropical","tp":"進階生字","tip":""},{"q":"Please write a ______ (簡潔的) summary.","a":"concise","tp":"進階生字","tip":""},{"q":"The guard felt ______ (可疑的) about the stranger.","a":"suspicious","tp":"進階生字","tip":""},{"q":"You ______ (必須) wear a uniform at school.","a":"have to","tp":"規則與需要","tip":""},{"q":"I ______ (必須) finish my homework tonight.","a":"must","tp":"規則與需要","tip":""},{"q":"Students ______ (不准) run in the corridor.","a":"mustn't","tp":"規則與需要","tip":""},{"q":"I was born ______ (在) 2012.","a":"in","tp":"介詞","tip":"in 大地方、on 日期／表面、at 時間／細地方。"},{"q":"The party is ______ (在) Saturday.","a":"on","tp":"介詞","tip":"in 大地方、on 日期／表面、at 時間／細地方。"}],"match":[{"title":"配對：生字 vs 意思","pairs":[["tropical","hot and rainy"],["concise","short and clear"],["suspicious","not trusting"],["upcoming","coming soon"]],"tp":"配對生字"}],"txt":[{"q":"Mia joined our class last ______ .","instr":"complete","keys":["month"],"model":"Mia joined our class last month.","cap":false,"p":"A new student called Mia joined our class last month. At first, she was quiet and nervous. She soon made friends because she was kind and helpful. She always shared her notes with others. By the end of the term, Mia became the class monitor. Everyone was proud"},{"q":"Why did Mia soon make friends?","instr":"short","keys":["She was kind and helpful"],"model":"She was kind and helpful","cap":false,"p":"A new student called Mia joined our class last month. At first, she was quiet and nervous. She soon made friends because she was kind and helpful. She always shared her notes with others. By the end of the term, Mia became the class monitor. Everyone was proud"}]},"f2-ex1":{"w":[["environment","環境","protect the environment","en-vi-ron-ment"],["improve","改善","improve your English","im-prove"],["interview","訪問","an interview","in-ter-view"],["achievement","成就","a great achievement","a-chieve-ment"],["volunteer","義工","a volunteer","vol-un-teer"],["celebrate","慶祝","celebrate a festival","cel-e-brate"],["communicate","溝通","communicate with others","com-mu-ni-cate"],["confident","自信","be confident","con-fi-dent"],["celebrity","名人","a famous celebrity","ce-leb-ri-ty"],["recycle","回收","recycle paper","re-cy-cle"]],"q":[{"q":"How many bottles did they collect?","a":"more than 200","w":["more than 20","more than 2000","about 20"],"p":"Last month, a group of volunteers cleaned the beach near our school. There was a lot of plastic pollution on the sand. We collected more than 200 bottles and recycled them. We also made posters to teach people how to protect the environment. If everyone helps,","tp":"閱讀"},{"q":"What did the volunteers do?","a":"cleaned the beach","w":["built a school","planted trees","painted a wall"],"p":"Last month, a group of volunteers cleaned the beach near our school. There was a lot of plastic pollution on the sand. We collected more than 200 bottles and recycled them. We also made posters to teach people how to protect the environment. If everyone helps,","tp":"閱讀"},{"q":"Who is being interviewed?","a":"a famous singer","w":["a football player","a teacher","a doctor"],"p":"Reporter: Welcome! You are a famous singer now. How do you feel? Singer: I am very happy. I have worked hard for many years. Reporter: What advice do you have for young people?","tp":"閱讀"},{"q":"What is the singer's advice?","a":"be confident and never give up","w":["be lazy","be quiet","be rich"],"p":"Reporter: Welcome! You are a famous singer now. How do you feel? Singer: I am very happy. I have worked hard for many years. Reporter: What advice do you have for young people?","tp":"閱讀"}],"fill":[{"q":"The girl ______ bag was stolen is sad.","a":"whose","tp":"關係子句","tip":"who 人、which 事、whose 擁有。"},{"q":"The man ______ called you is my uncle.","a":"who","tp":"關係子句","tip":"who 人、which 事、whose 擁有。"},{"q":"The book ______ I bought is interesting.","a":"which","tp":"關係子句","tip":"who 人、which 事、whose 擁有。"},{"q":"We will help if we ______ (have) time.","a":"have","tp":"條件句","tip":"If + 現在式, will + 原形。"},{"q":"If it ______ (rain), we will stay at home.","a":"rains","tp":"條件句","tip":"If + 現在式, will + 原形。"},{"q":"If you ______ (study) hard, you will pass.","a":"study","tp":"條件句","tip":"If + 現在式, will + 原形。"},{"q":"He ______ (not eat) breakfast.","a":"has not eaten","tp":"現在完成式","tip":"have/has + 過去分詞；講經驗、已完成、持續。"},{"q":"We ______ (be) to Japan before.","a":"have been","tp":"現在完成式","tip":"have/has + 過去分詞；講經驗、已完成、持續。"}],"match":[],"txt":[{"q":"What did they do with the bottles?","instr":"complete","keys":["recycled"],"model":"They recycled the bottles.","cap":true,"p":"Last month, a group of volunteers cleaned the beach near our school. There was a lot of plastic pollution on the sand. We collected more than 200 bottles and recycled them. We also made posters to teach people how to protect the environment. If everyone helps,"},{"q":"It was a great ______.","instr":"short","keys":["achievement"],"model":"achievement","cap":false,"p":"Last month, a group of volunteers cleaned the beach near our school. There was a lot of plastic pollution on the sand. We collected more than 200 bottles and recycled them. We also made posters to teach people how to protect the environment. If everyone helps,"},{"q":"What will happen if you practise every day?","instr":"complete","keys":["improve"],"model":"You will improve.","cap":true,"p":"Reporter: Welcome! You are a famous singer now. How do you feel? Singer: I am very happy. I have worked hard for many years. Reporter: What advice do you have for young people?"},{"q":"The singer has worked hard for many ______.","instr":"short","keys":["years"],"model":"years","cap":false,"p":"Reporter: Welcome! You are a famous singer now. How do you feel? Singer: I am very happy. I have worked hard for many years. Reporter: What advice do you have for young people?"}]},"f2-ex2":{"w":[["environment","環境","protect the environment","en-vi-ron-ment"],["improve","改善","improve your English","im-prove"],["interview","訪問","an interview","in-ter-view"],["achievement","成就","a great achievement","a-chieve-ment"],["volunteer","義工","a volunteer","vol-un-teer"],["celebrate","慶祝","celebrate a festival","cel-e-brate"],["communicate","溝通","communicate with others","com-mu-ni-cate"],["confident","自信","be confident","con-fi-dent"],["celebrity","名人","a famous celebrity","ce-leb-ri-ty"],["recycle","回收","recycle paper","re-cy-cle"]],"q":[{"q":"Working too hard can cause ______ .","a":"burnout","w":["stigma","distress"],"tp":"高階生字","tip":""},{"q":"We should not judge people — that creates ______ .","a":"stigma","w":["cope","flawed"],"tp":"高階生字","tip":""},{"q":"The plan was ______ because it missed a key step.","a":"flawed","w":["widespread","concise"],"tp":"高階生字","tip":""},{"q":"\"I like music.\" → He said he ______ music.","a":"liked","w":["likes","like"],"tp":"轉述句","tip":""},{"q":"\"I can swim.\" → She said she ______ swim.","a":"could","w":["can","will"],"tp":"轉述句","tip":""},{"q":"\"I am going now.\" → He said he ______ going then.","a":"was","w":["is","will"],"tp":"轉述句","tip":""},{"q":"He ______ his homework yet.","a":"hasn't finished","w":["didn't finish","doesn't finish"],"tp":"時態","tip":""},{"q":"By the time I arrived, she ______ .","a":"had left","w":["leaves","will leave"],"tp":"時態","tip":""}],"fill":[{"q":"Many ______ (青少年) face stress at school.","a":"adolescents","tp":"高階生字","tip":""},{"q":"The problem is ______ (廣泛的) across the city.","a":"widespread","tp":"高階生字","tip":""},{"q":"She learned to ______ (應對) with pressure.","a":"cope","tp":"高階生字","tip":""},{"q":"\"I am happy.\" → She said she ______ (是) happy.","a":"was","tp":"轉述句","tip":""},{"q":"\"I will come.\" → He said he ______ (會) come.","a":"would","tp":"轉述句","tip":""},{"q":"\"I have a cat.\" → She said she ______ (有) a cat.","a":"had","tp":"轉述句","tip":""},{"q":"I ______ (去過) to Japan twice.","a":"have been","tp":"時態","tip":""},{"q":"She ______ (正在讀) a book now.","a":"is reading","tp":"時態","tip":""}],"match":[{"title":"配對：生字 vs 意思","pairs":[["adolescent","teenager"],["burnout","total exhaustion"],["stigma","shame or prejudice"],["distress","great worry"]],"tp":"配對生字"}],"txt":[{"q":"Many adolescents experience a lot of ______ .","instr":"complete","keys":["stress"],"model":"Many adolescents experience a lot of stress.","cap":false,"p":"Many adolescents today experience a lot of stress. They have to cope with exams, homework and social pressure. Some students hide their worries and do not ask for help. They fear the stigma of looking weak. Experts say talking to a trusted adult can help. Shar"},{"q":"Why do some students not ask for help?","instr":"short","keys":["They fear the stigma of looking weak"],"model":"They fear the stigma of looking weak","cap":false,"p":"Many adolescents today experience a lot of stress. They have to cope with exams, homework and social pressure. Some students hide their worries and do not ask for help. They fear the stigma of looking weak. Experts say talking to a trusted adult can help. Shar"}]},"f3-ex1":{"w":[["technology","科技","modern technology","tech-no-lo-gy"],["intelligent","智能","an intelligent robot","in-tel-li-gent"],["evaluate","評估","evaluate the result","e-val-u-ate"],["significant","重要","a significant change","sig-nif-i-cant"],["revolution","革命","an industrial revolution","rev-o-lu-tion"],["innovation","創新","a great innovation","in-no-va-tion"],["analyse","分析","analyse the data","an-a-lyse"],["artificial","人工","artificial intelligence","ar-ti-fi-cial"],["perspective","觀點","a different perspective","per-spec-tive"],["responsible","負責","be responsible for","re-spon-si-ble"]],"q":[{"q":"What did the class analyse?","a":"the rubbish in their school","w":["the weather","the food","the books"],"p":"Last term, our class did a project on environmental protection. We analysed the rubbish in our school and found that most of it was paper and plastic. We evaluated the results and wrote a report. Then we started a recycling programme. The change was significan","tp":"閱讀"},{"q":"What did they start?","a":"a recycling programme","w":["a sports team","a music club","a garden"],"p":"Last term, our class did a project on environmental protection. We analysed the rubbish in our school and found that most of it was paper and plastic. We evaluated the results and wrote a report. Then we started a recycling programme. The change was significan","tp":"閱讀"},{"q":"What is one consequence of technology?","a":"people communicate less","w":["people sleep more","people eat more","people walk more"],"p":"Technology has changed our lives in many ways. Smartphones, computers and artificial intelligent robots are everywhere. Although technology makes life more efficient, it also has consequences. Some people spend too much time on screens and communicate less wit","tp":"閱讀"},{"q":"What has technology changed?","a":"our lives","w":["the weather","the sea","the moon"],"p":"Technology has changed our lives in many ways. Smartphones, computers and artificial intelligent robots are everywhere. Although technology makes life more efficient, it also has consequences. Some people spend too much time on screens and communicate less wit","tp":"閱讀"}],"fill":[{"q":"She decided ______ (go) home.","a":"to go","tp":"動名詞／不定詞","tip":"enjoy/avoid + -ing；decide/want + to + 原形。"},{"q":"I enjoy ______ (read).","a":"reading","tp":"動名詞／不定詞","tip":"enjoy/avoid + -ing；decide/want + to + 原形。"},{"q":"He finished ______ (write) the report.","a":"writing","tp":"動名詞／不定詞","tip":"enjoy/avoid + -ing；decide/want + to + 原形。"},{"q":"They want ______ (visit) Japan.","a":"to visit","tp":"動名詞／不定詞","tip":"enjoy/avoid + -ing；decide/want + to + 原形。"},{"q":"Cars ______ (make) in this factory.","a":"are made","tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"The room ______ (clean) every day.","a":"is cleaned","tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"English ______ (speak) in many countries.","a":"is spoken","tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"If I ______ (be) you, I would study harder.","a":"were","tp":"第二條件句","tip":"If + 過去式, would + 原形：If I were you, I would go."}],"match":[],"txt":[{"q":"What did the teacher call it?","instr":"complete","keys":["innovation"],"model":"The teacher called it a great innovation.","cap":true,"p":"Last term, our class did a project on environmental protection. We analysed the rubbish in our school and found that most of it was paper and plastic. We evaluated the results and wrote a report. Then we started a recycling programme. The change was significan"},{"q":"The change was ______.","instr":"short","keys":["significant"],"model":"significant","cap":false,"p":"Last term, our class did a project on environmental protection. We analysed the rubbish in our school and found that most of it was paper and plastic. We evaluated the results and wrote a report. Then we started a recycling programme. The change was significan"},{"q":"What should we be according to the writer?","instr":"complete","keys":["responsible"],"model":"We should be responsible users.","cap":true,"p":"Technology has changed our lives in many ways. Smartphones, computers and artificial intelligent robots are everywhere. Although technology makes life more efficient, it also has consequences. Some people spend too much time on screens and communicate less wit"},{"q":"Technology makes life more ______.","instr":"short","keys":["efficient"],"model":"efficient","cap":false,"p":"Technology has changed our lives in many ways. Smartphones, computers and artificial intelligent robots are everywhere. Although technology makes life more efficient, it also has consequences. Some people spend too much time on screens and communicate less wit"}]},"f3-ex2":{"w":[["technology","科技","modern technology","tech-no-lo-gy"],["intelligent","智能","an intelligent robot","in-tel-li-gent"],["evaluate","評估","evaluate the result","e-val-u-ate"],["significant","重要","a significant change","sig-nif-i-cant"],["revolution","革命","an industrial revolution","rev-o-lu-tion"],["innovation","創新","a great innovation","in-no-va-tion"],["analyse","分析","analyse the data","an-a-lyse"],["artificial","人工","artificial intelligence","ar-ti-fi-cial"],["perspective","觀點","a different perspective","per-spec-tive"],["responsible","負責","be responsible for","re-spon-si-ble"]],"q":[{"q":"We should ______ technology to learn better.","a":"leverage","w":["possess","cornerstone"],"tp":"進階生字","tip":""},{"q":"The report was ______ and very persuasive.","a":"well-crafted","w":["high-calibre","initial"],"tp":"進階生字","tip":""},{"q":"The school wants to attract ______ students.","a":"high-calibre","w":["complementary","cornerstone"],"tp":"進階生字","tip":""},{"q":"He studied hard; ______ , he passed easily.","a":"therefore","w":["however","although"],"tp":"連接詞","tip":""},{"q":"______ the rain, we went hiking.","a":"Despite","w":["Although","Because"],"tp":"連接詞","tip":""},{"q":"The task is hard; ______ , it is rewarding.","a":"however","w":["therefore","moreover"],"tp":"連接詞","tip":""},{"q":"The homework ______ by the students.","a":"is completed","w":["completes","completing"],"tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"The letter ______ yet.","a":"hasn't been sent","w":["didn't send","doesn't send"],"tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."}],"fill":[{"q":"Trust is the ______ (基石) of a good team.","a":"cornerstone","tp":"進階生字","tip":""},{"q":"She ______ (擁有) excellent writing skills.","a":"possesses","tp":"進階生字","tip":""},{"q":"The two ideas are ______ (互補的).","a":"complementary","tp":"進階生字","tip":""},{"q":"It rained heavily; ______ (因此), the match was cancelled.","a":"therefore","tp":"連接詞","tip":""},{"q":"______ (雖然) he was tired, he kept working.","a":"Although","tp":"連接詞","tip":""},{"q":"She is kind; ______ (而且), she is very smart.","a":"moreover","tp":"連接詞","tip":""},{"q":"The report ______ (已寫好).","a":"has been written","tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."},{"q":"The rules ______ (必須遵守).","a":"must be followed","tp":"被動語態","tip":"be + 過去分詞：The cake is made by Mum."}],"match":[{"title":"配對：生字 vs 意思","pairs":[["cornerstone","foundation"],["possess","have or own"],["complementary","working well together"],["leverage","make good use of"]],"tp":"配對生字"}],"txt":[{"q":"Hiring high-calibre people is the ______ of success.","instr":"complete","keys":["cornerstone"],"model":"Hiring high-calibre people is the cornerstone of success.","cap":false,"p":"A strong company is built on a strong talent pipeline. Hiring high-calibre people is the cornerstone of success. A good employer looks for candidates who possess both skills and a good attitude. These qualities are complementary. Companies can leverage technol"},{"q":"What two things should a good candidate possess?","instr":"short","keys":["skills and a good attitude"],"model":"skills and a good attitude","cap":false,"p":"A strong company is built on a strong talent pipeline. Hiring high-calibre people is the cornerstone of success. A good employer looks for candidates who possess both skills and a good attitude. These qualities are complementary. Companies can leverage technol"}]}};

  var REGION_NAMES = {
    P1: ['P1 晨光村莊草原', 'P1 Dawn Meadow Village', 0x6ee7b7, ['slime', 'snail', 'beetle']],
    P2: ['P2 微風花谷村', 'P2 Breeze Blossom Vale', 0x86efac, ['snail', 'fox', 'crab']],
    P3: ['P3 翡翠森林領', 'P3 Emerald Woods', 0x4ade80, ['slime', 'beetle', 'owl']],
    P4: ['P4 星燈河畔鎮', 'P4 Lantern Riverbank', 0x34d399, ['fox', 'snail', 'owl']],
    P5: ['P5 碧海群島境', 'P5 Azure Archipelago', 0x2dd4bf, ['crab', 'wolf', 'beetle']],
    P6: ['P6 暮光王城郊', 'P6 Twilight Outskirts', 0x818cf8, ['wolf', 'ghost', 'fox']],
    F1: ['F1 極光高地城', 'F1 Aurora Highlands', 0x60a5fa, ['owl', 'wolf', 'beetle']],
    F2: ['F2 幻晶峽谷域', 'F2 Crystal Canyon', 0xa78bfa, ['ghost', 'fox', 'wolf']],
    F3: ['F3 天空聖域城', 'F3 Celestial Sanctuary', 0xc084fc, ['wolf', 'owl', 'ghost']]
  };

  /* 6 Main-Route Monsters matching Prompt 3 in exact order along the winding path! */
  var ROUTE_MONSTERS = [
    { slot: 0, sp: 'slime',  mob: '🟢', sprite: 'mob_slime.png',  hp: 30, x: 0.9,  z: 0.35,  mapPct: [57, 51], zh: '綠果凍史萊姆', en: 'Green Jelly Slime',    subZh: '剛過木橋的第一隻守路小怪，最怕準確英文生字！', subEn: 'First guardian past the wooden bridge!' },
    { slot: 1, sp: 'snail',  mob: '🐌', sprite: 'mob_snail.png',  hp: 36, x: 2.35, z: 1.45,  mapPct: [62, 60], zh: '水晶殼蝸牛',   en: 'Crystal-Shell Snail',  subZh: '背着閃亮彩晶殼的慢吞吞守衛，試用聽力或串字擊破硬殼！', subEn: 'Shining crystal shell — crack it with Listen or Write!' },
    { slot: 2, sp: 'fox',    mob: '🦊', sprite: 'mob_fox.png',    hp: 40, x: 3.9,  z: 0.65,  mapPct: [66, 48], zh: '頑皮橙狐狸',   en: 'Mischievous Orange Fox', subZh: '動作敏捷的火焰小狐狸，答題連擊可造成額外傷害！', subEn: 'Quick trickster fox guarding the crossroads!' },
    { slot: 3, sp: 'beetle', mob: '🪲', sprite: 'mob_beetle.png', hp: 44, x: 2.15, z: -1.55, mapPct: [60, 35], zh: '圓圓紫甲蟲',   en: 'Round Purple Beetle',  subZh: '魔法塔小徑上的紫晶甲蟲，用 Write 或 Speak 重擊最有效！', subEn: 'Armoured purple beetle near the Magic Tower trail!' },
    { slot: 4, sp: 'owl',    mob: '🦉', sprite: 'mob_owl.png',    hp: 48, x: 4.3,  z: -1.45, mapPct: [69, 34], zh: '瞌睡棕貓頭鷹', en: 'Sleepy Brown Owl',     subZh: '博學但愛打瞌睡的森林智者，最喜歡考你閱讀與文法！', subEn: 'Wise sleepy owl testing your reading & grammar!' },
    { slot: 5, sp: 'wolf',   mob: '🐺', sprite: 'mob_wolf.png',   hp: 54, x: 6.65, z: 3.05,  mapPct: [74, 57], zh: '疾風小灰狼',   en: 'Small Grey Wolf',      subZh: '守衛王城石梯前的最後精英關卡！擊敗牠即可登上王城挑戰 Boss！', subEn: 'Final elite guardian at the foot of the Castle stairs!' }
  ];

  function spriteImgUrl(sp, stage) {
    var st = stage != null ? stage : 1;
    if (sp === 'dragon') return OW_BASE + 'rpg3d/' + (st >= 2 ? 'pet_dragon_2.png' : 'pet_dragon_1.png');
    if (sp === 'bird') return OW_BASE + 'rpg3d/' + (st >= 2 ? 'pet_bird_2.png' : 'pet_bird_1.png');
    if (sp === 'cat') return OW_BASE + 'rpg3d/' + (st >= 2 ? 'pet_cat_2.png' : 'pet_cat_1.png');
    var m = { slime: 'mob_slime.png', snail: 'mob_snail.png', fox: 'mob_fox.png', beetle: 'mob_beetle.png', owl: 'mob_owl.png', wolf: 'mob_wolf.png', boss: 'boss_guardian.png', hero: 'hero_trainer.png' };
    if (m[sp]) return OW_BASE + 'rpg3d/' + m[sp];
    return OW_BASE + 'quest/mob_' + (sp || 'slime') + '.jpg';
  }

  /* =====================================================================
   * WEB AUDIO SYNTHESIZED RPG SFX + TTS VOICE HELPER
   * ===================================================================== */
  var sfxMuted = false;
  try { sfxMuted = localStorage.getItem('bkow_sfx_mute_v1') === '1'; } catch (e) {}
  var audioCtx = null;

  function getAudioCtx() {
    if (sfxMuted) return null;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) {
      try { audioCtx = new AC(); } catch (e) { return null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (e) {}
    }
    return audioCtx;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    var ctx = getAudioCtx();
    if (!ctx) return;
    try {
      var t0 = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
      g.gain.setValueAtTime(Math.max(0.001, vol || 0.12), t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (e) {}
  }

  var BKSfx = {
    isMuted: function () { return sfxMuted; },
    toggleMute: function () {
      sfxMuted = !sfxMuted;
      try { localStorage.setItem('bkow_sfx_mute_v1', sfxMuted ? '1' : '0'); } catch (e) {}
      if (!sfxMuted) BKSfx.click();
      return sfxMuted;
    },
    step: function (onWood) {
      tone(onWood ? 210 : 145, 0.045, 'sine', 0.045, onWood ? 160 : 95);
    },
    click: function () {
      tone(540, 0.06, 'triangle', 0.09, 720);
    },
    attack: function (mult) {
      if ((mult || 1) >= 1.9) {
        tone(330, 0.1, 'sawtooth', 0.14, 660, 0);
        tone(523, 0.14, 'triangle', 0.16, 1046, 0.07);
        tone(784, 0.22, 'sine', 0.16, 1318, 0.14);
      } else if ((mult || 1) >= 1.5) {
        tone(392, 0.1, 'sawtooth', 0.13, 784, 0);
        tone(659, 0.18, 'triangle', 0.14, 988, 0.08);
      } else {
        tone(360, 0.09, 'triangle', 0.12, 620, 0);
        tone(587, 0.12, 'sine', 0.11, 784, 0.06);
      }
    },
    hurt: function (blocked) {
      if (blocked) {
        tone(820, 0.09, 'square', 0.08, 960);
      } else {
        tone(175, 0.18, 'sawtooth', 0.14, 72);
      }
    },
    crystal: function (idx) {
      var notes = [784, 988, 1175, 1568];
      tone(notes[idx % notes.length], 0.18, 'sine', 0.13, notes[idx % notes.length] * 1.04);
    },
    win: function () {
      [523, 659, 784, 1046].forEach(function (n, i) {
        tone(n, i === 3 ? 0.36 : 0.13, 'triangle', 0.14, n * 1.01, i * 0.11);
      });
    },
    evolve: function () {
      [523, 587, 659, 784, 988, 1318].forEach(function (n, i) {
        tone(n, i === 5 ? 0.48 : 0.14, 'triangle', 0.15, n * 1.02, i * 0.11);
      });
    }
  };

  function speakEnglish(text, rate, onEnd) {
    if (!text) { if (onEnd) onEnd(); return false; }
    try {
      if (!global.speechSynthesis) { if (onEnd) onEnd(); return false; }
      global.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-GB';
      u.rate = rate || 0.94;
      var vs = global.speechSynthesis.getVoices() || [];
      var pick = vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); })[0] ||
                 vs.filter(function (v) { return /^en/i.test(v.lang); })[0];
      if (pick) u.voice = pick;
      u.onend = function () { if (onEnd) onEnd(); };
      u.onerror = function () { if (onEnd) onEnd(); };
      global.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      if (onEnd) onEnd();
      return false;
    }
  }

  /* =====================================================================
   * STYLES
   * ===================================================================== */
  function injectCss() {
    if (document.getElementById('bkow-css')) return;
    var st = document.createElement('style');
    st.id = 'bkow-css';
    st.textContent = [
      '.bkow-shell{position:relative;border-radius:26px;overflow:hidden;border:3px solid #c4b5fd;background:linear-gradient(180deg,#bae6fd,#e0f2fe 45%,#dcfce7);box-shadow:0 12px 0 #bfb0f2,0 24px 48px rgba(30,20,80,.24);margin-bottom:24px;font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif;user-select:none}',
      '.bkow-shell.is-fs{position:fixed;inset:0;z-index:100010;margin:0;border-radius:0;border:0;display:flex;flex-direction:column}',
      '.bkow-shell.is-fs .bkow-stage{flex:1;height:auto!important}',
      '.bkow-topbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:linear-gradient(135deg,rgba(30,27,75,.94),rgba(76,29,149,.92));color:#fff;flex-wrap:wrap;border-bottom:2px solid rgba(255,255,255,.2)}',
      '.bkow-prof{display:flex;align-items:center;gap:9px;flex-wrap:wrap}',
      '.bkow-lvbadge{background:linear-gradient(135deg,#fbbf24,#d97706);color:#291500;font-weight:900;font-size:12.5px;padding:3px 10px;border-radius:999px;box-shadow:0 2px 0 #92400e}',
      '.bkow-xpwrap{width:105px;height:9px;background:rgba(255,255,255,.2);border-radius:99px;overflow:hidden}',
      '.bkow-xpwrap i{display:block;height:100%;background:linear-gradient(90deg,#34d399,#fde047);border-radius:99px;transition:width .4s}',
      '.bkow-res{display:flex;gap:6px;flex-wrap:wrap;align-items:center}',
      '.bkow-pill{background:rgba(255,255,255,.15);border:1.5px solid rgba(255,255,255,.32);border-radius:999px;padding:3px 10px;font-size:12px;font-weight:800;white-space:nowrap}',
      '.bkow-pill.btn{cursor:pointer;color:#fff;font-family:inherit}.bkow-pill.btn:hover{background:rgba(255,255,255,.28)}',
      '.bkow-grades{display:flex;gap:5px;flex-wrap:wrap;padding:8px 12px;background:rgba(255,255,255,.9);backdrop-filter:blur(6px);border-bottom:1.5px solid #e2dcf8;align-items:center}',
      '.bkow-gbtn{border:2px solid #d8ccff;background:#fff;color:#4c1d95;border-radius:999px;padding:3px 10px;font-weight:900;font-size:12px;cursor:pointer;transition:transform .1s}',
      '.bkow-gbtn.on{background:linear-gradient(180deg,#10b981,#059669);color:#fff;border-color:#047857;box-shadow:0 2px 0 #047857}',
      '.bkow-route-prog{margin-left:auto;font-size:12px;font-weight:900;color:#065f46;background:#ecfdf5;border:1.5px solid #a7f3d0;border-radius:999px;padding:2px 10px}',
      '.bkow-stage{position:relative;width:100%;height:470px;overflow:hidden;background:linear-gradient(180deg,#93c5fd,#bae6fd 42%,#6ee7b7)}',
      '@media(max-width:640px){.bkow-stage{height:405px}}',
      '.bkow-stage canvas{display:block;width:100%!important;height:100%!important;cursor:pointer;touch-action:none}',
      '.bkow-region-tag{position:absolute;left:12px;top:12px;z-index:5;background:rgba(255,255,255,.93);border:2px solid #a7f3d0;color:#065f46;border-radius:14px;padding:5px 12px;font-weight:900;font-size:13px;box-shadow:0 4px 12px rgba(0,0,0,.12);pointer-events:none}',
      '.bkow-cam-tools{position:absolute;right:12px;top:12px;z-index:5;display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}',
      '.bkow-cam-tools button{border:1.5px solid rgba(255,255,255,.85);background:rgba(15,23,42,.7);color:#fff;border-radius:10px;padding:5px 9px;font-size:12px;font-weight:800;cursor:pointer;backdrop-filter:blur(4px);font-family:inherit}',
      '.bkow-cam-tools button.mapbtn{background:linear-gradient(180deg,#f59e0b,#d97706);border-color:#fde047;color:#fff;box-shadow:0 3px 8px rgba(0,0,0,.25)}',
      '.bkow-hint{position:absolute;left:12px;bottom:10px;z-index:4;background:rgba(15,23,42,.68);color:#fff;border-radius:999px;padding:4px 11px;font-size:11.5px;font-weight:700;pointer-events:none;max-width:62%}',
      '.bkow-stage:has(.bkow-dpad.show) .bkow-hint{left:140px;max-width:calc(100% - 475px)}',
      '@media(max-width:920px){.bkow-stage:has(.bkow-dpad.show) .bkow-hint{display:none}}',
      '@media(max-width:640px){.bkow-hint{display:none}}',
      /* Virtual Touch D-Pad Joystick for Phones & Tablets */
      '.bkow-dpad{position:absolute;left:12px;bottom:12px;z-index:6;width:116px;height:116px;border-radius:50%;background:rgba(15,23,42,.42);border:2px solid rgba(255,255,255,.55);backdrop-filter:blur(4px);display:none;touch-action:none}',
      '.bkow-dpad.show{display:block}',
      '@media(pointer:coarse),(max-width:768px){.bkow-dpad{display:block}}',
      '.bkow-dpbtn{position:absolute;width:36px;height:36px;border-radius:11px;border:1.5px solid rgba(255,255,255,.7);background:rgba(255,255,255,.24);color:#fff;font-weight:900;font-size:15px;display:grid;place-items:center;cursor:pointer;user-select:none;touch-action:none}',
      '.bkow-dpbtn:active,.bkow-dpbtn.act{background:#10b981;border-color:#a7f3d0;transform:scale(.94)}',
      '.bkow-dp-u{left:38px;top:4px}.bkow-dp-d{left:38px;bottom:4px}.bkow-dp-l{left:4px;top:38px}.bkow-dp-r{right:4px;top:38px}',
      /* Parchment Quest Scroll Popup */
      '.bkow-scroll{position:absolute;right:12px;bottom:12px;z-index:6;width:min(310px,calc(100% - 148px));background:linear-gradient(180deg,#fffbeb,#fef3c7);border:3px solid #d97706;border-radius:20px;padding:12px 14px;color:#451a03;box-shadow:0 8px 0 #b45309,0 16px 32px rgba(0,0,0,.28);animation:bkowPop .2s cubic-bezier(.2,1.3,.4,1)}',
      '@media(max-width:640px){.bkow-scroll{width:calc(100% - 146px);padding:9px 11px;border-radius:16px}.bkow-scroll .sub{display:none}}',
      '@keyframes bkowPop{from{opacity:0;transform:translateY(10px) scale(.94)}to{opacity:1;transform:none}}',
      '.bkow-scroll-top{display:flex;align-items:center;gap:8px}',
      '.bkow-scroll-art{width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.78);border:1.5px solid #fcd34d;object-fit:contain;padding:2px;flex:0 0 auto}',
      '.bkow-scroll h4{margin:0;font-size:15.5px;font-weight:900;color:#78350f;line-height:1.25}',
      '.bkow-scroll .sub{font-size:12px;color:#92400e;margin:5px 0 8px;line-height:1.4;font-weight:600}',
      '.bkow-drops{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0 8px}',
      '.bkow-drop{background:rgba(255,255,255,.88);border:1.5px solid #fcd34d;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:800;color:#78350f}',
      '.bkow-go{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;border:0;border-radius:12px;padding:9px 12px;font-size:14px;font-weight:900;font-family:inherit;color:#fff;background:linear-gradient(180deg,#ef4444,#dc2626);box-shadow:0 4px 0 #991b1b;cursor:pointer;text-decoration:none}',
      '.bkow-go.green{background:linear-gradient(180deg,#10b981,#059669);box-shadow:0 4px 0 #047857}',
      '.bkow-go.purple{background:linear-gradient(180deg,#8b5cf6,#6d28d9);box-shadow:0 4px 0 #4c1d95}',
      '.bkow-go.amber{background:linear-gradient(180deg,#f59e0b,#d97706);box-shadow:0 4px 0 #92400e}',
      '.bkow-go:active{transform:translateY(2px)}',
      /* Node quick-strip */
      '.bkow-nodestrip{display:flex;gap:7px;overflow-x:auto;padding:9px 12px;background:rgba(255,255,255,.95);border-top:1.5px solid #e2dcf8}',
      '.bkow-nchip{display:inline-flex;align-items:center;gap:5px;border:2px solid #dfd8fa;background:#fff;color:#3b2e68;border-radius:12px;padding:5px 10px;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;font-family:inherit;box-shadow:0 3px 0 #dfd8fa}',
      '.bkow-nchip.cur{border-color:#10b981;background:#ecfdf5;color:#065f46;box-shadow:0 3px 0 #10b981}',
      '.bkow-nchip.mob{border-color:#c4b5fd;background:#faf5ff;color:#5b21b6}',
      '.bkow-nchip.boss{border-color:#f59e0b;background:#fffbeb;color:#92400e;box-shadow:0 3px 0 #f59e0b}',
      /* Bottom Console-RPG Ribbon Dock */
      '.bkow-dock{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;padding:10px 12px;background:linear-gradient(180deg,#2e1065,#1e1b4b)}',
      '@media(max-width:720px){.bkow-dock{grid-template-columns:repeat(3,1fr)}}',
      '.bkow-dbtn{border:2px solid rgba(255,255,255,.24);border-radius:14px;padding:8px 6px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.06));color:#fff;font-family:inherit;font-weight:900;font-size:12px;cursor:pointer;text-align:center;text-decoration:none;display:flex;flex-direction:column;align-items:center;gap:2px;transition:transform .12s,border-color .12s;position:relative}',
      '.bkow-dbtn:hover{transform:translateY(-2px);border-color:#fde047;background:rgba(255,255,255,.22)}',
      '.bkow-dbtn i{font-style:normal;font-size:20px;line-height:1.1}',
      '.bkow-dbtn.hl{background:linear-gradient(180deg,#f59e0b,#d97706);border-color:#fde047}',
      '.bkow-dbtn.evo{background:linear-gradient(180deg,#8b5cf6,#6d28d9);border-color:#ddd6fe}',
      '.bkow-dbtn.guild{background:linear-gradient(180deg,#10b981,#047857);border-color:#a7f3d0}',
      '.bkow-badge-dot{position:absolute;top:-5px;right:-4px;background:#ef4444;color:#fff;border:2px solid #fff;border-radius:999px;font-size:10px;padding:0 5px;font-weight:900}',
      /* Starter Picker */
      '.bkow-starter{position:absolute;inset:0;z-index:8;background:rgba(15,23,42,.74);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:14px}',
      '.bkow-starter-card{background:linear-gradient(180deg,#fff,#f5f3ff);border:3px solid #c4b5fd;border-radius:24px;padding:18px;max-width:580px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.4)}',
      '.bkow-sgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}',
      '@media(max-width:500px){.bkow-sgrid{grid-template-columns:1fr}}',
      '.bkow-spick{border:2.5px solid #d8ccff;border-radius:18px;padding:10px 8px;background:#fff;cursor:pointer;font-family:inherit;box-shadow:0 5px 0 #ddd3ff;transition:transform .12s}',
      '.bkow-spick:hover{transform:translateY(-4px);border-color:#10b981;background:#ecfdf5;box-shadow:0 5px 0 #10b981}',
      /* Universal Modals */
      '.bkow-modal{position:fixed;inset:0;z-index:100030;background:rgba(15,23,42,.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px;font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif}',
      '.bkow-mcard{width:min(960px,100%);max-height:94vh;overflow:auto;background:linear-gradient(160deg,#ffffff,#f5f3ff);border:3px solid #c4b5fd;border-radius:26px;padding:16px 18px;box-shadow:0 26px 70px rgba(0,0,0,.5);color:#2b2348}',
      '.bkow-mhead{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}',
      '.bkow-mhead h3{margin:0;font-size:20px;font-weight:900}',
      '.bkow-close{width:36px;height:36px;border-radius:12px;border:0;background:#ede9fe;color:#4c1d95;font-size:20px;font-weight:900;cursor:pointer}',
      /* Full-Screen 3D 4-Move Battle Modal */
      '.bkow-btl-card{width:min(980px,100%);max-height:95vh;overflow:auto;background:linear-gradient(180deg,#1e1b4b,#312e81);border:3px solid #a78bfa;border-radius:26px;padding:14px;color:#fff;box-shadow:0 28px 80px rgba(0,0,0,.65)}',
      '.bkow-btl-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}',
      '.bkow-btl-bars{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:8px}',
      '@media(max-width:560px){.bkow-btl-bars{grid-template-columns:1fr}}',
      '.bkow-hpbox{background:rgba(255,255,255,.11);border:1.5px solid rgba(255,255,255,.24);border-radius:16px;padding:8px 12px;display:flex;align-items:center;gap:10px}',
      '.bkow-hpbox img{width:46px;height:46px;object-fit:contain;background:rgba(255,255,255,.9);border-radius:12px;padding:2px;flex:0 0 auto}',
      '.bkow-hpbar{height:11px;background:rgba(0,0,0,.38);border-radius:99px;overflow:hidden;margin-top:4px;border:1px solid rgba(255,255,255,.25)}',
      '.bkow-hpbar i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#86efac);border-radius:99px;transition:width .35s}',
      '.bkow-hpbar.foe i{background:linear-gradient(90deg,#f43f5e,#fb923c)}',
      '.bkow-btl-arena{width:100%;height:265px;border-radius:18px;overflow:hidden;border:2.5px solid rgba(255,255,255,.32);position:relative;background:#1e1b4b}',
      '@media(max-width:600px){.bkow-btl-arena{height:205px}}',
      '.bkow-btl-deck{background:linear-gradient(180deg,#ffffff,#f5f3ff);color:#2b2348;border-radius:20px;padding:13px 15px;margin-top:10px;border:2px solid #ddd6fe}',
      '.bkow-moves{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}',
      '@media(max-width:680px){.bkow-moves{grid-template-columns:repeat(2,1fr)}}',
      '.bkow-mv{border:2.5px solid #e2dcf8;border-radius:16px;padding:10px 8px;cursor:pointer;font-family:inherit;text-align:left;transition:transform .12s,box-shadow .12s;display:flex;flex-direction:column;gap:2px;box-shadow:0 5px 0 rgba(0,0,0,.1)}',
      '.bkow-mv:hover{transform:translateY(-3px)}',
      '.bkow-mv.m-read{background:linear-gradient(180deg,#ecfdf5,#d1fae5);border-color:#34d399;color:#064e3b}',
      '.bkow-mv.m-listen{background:linear-gradient(180deg,#e0f2fe,#bae6fd);border-color:#38bdf8;color:#0c4a6e}',
      '.bkow-mv.m-write{background:linear-gradient(180deg,#fff7ed,#ffedd5);border-color:#fb923c;color:#7c2d12}',
      '.bkow-mv.m-speak{background:linear-gradient(180deg,#faf5ff,#f3e8ff);border-color:#c084fc;color:#4c1d95}',
      '.bkow-mv .pwr{font-size:11px;font-weight:900;border-radius:999px;padding:1px 7px;background:rgba(255,255,255,.8);align-self:flex-start}',
      '.bkow-opts{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:10px}',
      '@media(max-width:520px){.bkow-opts{grid-template-columns:1fr}}',
      '.bkow-opt{border:2px solid #d8ccff;border-radius:14px;padding:11px 12px;background:#fff;font-family:inherit;font-size:14.5px;font-weight:800;color:#2b2348;cursor:pointer;text-align:left;box-shadow:0 4px 0 #e2dcf8}',
      '.bkow-opt:hover{border-color:#7c3aed;background:#f5f3ff}',
      /* Write Spelling Slots & Letter Tiles */
      '.bkow-slots{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:10px 0}',
      '.bkow-slot{width:38px;height:44px;border-radius:11px;border:2.5px solid #a78bfa;background:#fff;font-size:21px;font-weight:900;color:#3b1d78;display:grid;place-items:center;box-shadow:inset 0 2px 4px rgba(0,0,0,.06)}',
      '.bkow-slot.filled{background:#ede9fe;border-color:#6d28d9}',
      '.bkow-tiles{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin:10px 0}',
      '.bkow-tile{min-width:40px;height:42px;border-radius:11px;border:2px solid #fdba74;background:linear-gradient(180deg,#fff,#ffedd5);font-size:18px;font-weight:900;color:#7c2d12;cursor:pointer;box-shadow:0 4px 0 #fb923c;font-family:inherit;padding:0 10px}',
      '.bkow-tile[disabled]{opacity:.32;cursor:default;transform:translateY(2px);box-shadow:none}',
      /* Dex & Evolution */
      '.bkow-dex-layout{display:grid;grid-template-columns:1fr 1.35fr;gap:16px}',
      '@media(max-width:760px){.bkow-dex-layout{grid-template-columns:1fr}}',
      '.bkow-dex-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(102px,1fr));gap:8px;align-content:start}',
      '.bkow-ditem{border:2px solid #e2dcf8;border-radius:15px;padding:8px 6px;background:#fff;cursor:pointer;text-align:center;font-family:inherit;transition:transform .1s}',
      '.bkow-ditem.on{border-color:#7c3aed;background:#f5f3ff;box-shadow:0 4px 0 #c4b5fd}',
      '.bkow-ditem.locked{opacity:.7;background:#f8fafc}',
      '.bkow-runway{width:100%;height:235px;border-radius:20px;overflow:hidden;border:2.5px solid #a7f3d0;background:linear-gradient(180deg,#a5f3fc,#dcfce7);position:relative}',
      '.bkow-evo-labels{display:grid;grid-template-columns:repeat(4,1fr);text-align:center;font-size:11.5px;font-weight:900;color:#065f46;margin-top:6px;gap:4px}',
      /* [M] Illustrated Hand-Painted World Map */
      '.bkow-wmap{position:relative;width:100%;aspect-ratio:3/2;border-radius:20px;overflow:hidden;border:3px solid #d97706;background:#dcfce7;box-shadow:0 10px 30px rgba(0,0,0,.25)}',
      '.bkow-wmap img.bg{width:100%;height:100%;object-fit:cover;display:block}',
      '.bkow-mpin{position:absolute;transform:translate(-50%,-50%);border:2px solid #fff;border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:900;cursor:pointer;font-family:inherit;box-shadow:0 4px 10px rgba(0,0,0,.35);white-space:nowrap;background:rgba(30,27,75,.86);color:#fff;transition:transform .12s}',
      '.bkow-mpin:hover{transform:translate(-50%,-50%) scale(1.1);z-index:5}',
      '.bkow-mpin.done{background:rgba(5,150,105,.92);border-color:#a7f3d0}',
      '.bkow-mpin.boss{background:linear-gradient(135deg,#f59e0b,#dc2626);border-color:#fde047}',
      '.bkow-mpin.you{background:linear-gradient(135deg,#10b981,#059669);border:3px solid #fde047;z-index:6;animation:bkowPulse 1.3s ease-in-out infinite;pointer-events:none}',
      '@keyframes bkowPulse{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-62%) scale(1.08)}}',
      /* Split Parchment Guild Commission Board (Photo 7 style) */
      '.bkow-guild-grid{display:grid;grid-template-columns:1fr 1.25fr;gap:14px}',
      '@media(max-width:740px){.bkow-guild-grid{grid-template-columns:1fr}}',
      '.bkow-comm-item{border:2px solid #d6c7a1;background:linear-gradient(180deg,#fffdf5,#fef3c7);border-radius:15px;padding:10px 12px;cursor:pointer;text-align:left;width:100%;font-family:inherit;margin-bottom:8px;box-shadow:0 4px 0 #d4b483;transition:transform .1s}',
      '.bkow-comm-item.on{border-color:#b45309;background:linear-gradient(180deg,#fef3c7,#fde68a);transform:translateX(3px)}',
      '.bkow-parchment{background:linear-gradient(180deg,#fffbeb,#fef3c7);border:3px solid #b45309;border-radius:20px;padding:16px;color:#451a03;box-shadow:inset 0 2px 0 #fff,0 8px 20px rgba(120,53,15,.16)}'
    ].join('');
    (document.head || document.body).appendChild(st);
  }

  /* =====================================================================
   * QUESTION & CHALLENGE BUILDER FOR ALL 4 MOVES + 28 EXERCISE DUNGEONS
   * ===================================================================== */
  function getGradeObj(gradeId) {
    var GRADES = (global.BKQuest && global.BKQuest.GRADES) || [];
    return GRADES.filter(function (x) { return x.id === gradeId; })[0] || GRADES[0];
  }

  function getWordPool(gradeId, exSlug) {
    var pool = [];
    if (exSlug && EX_BANK[exSlug] && EX_BANK[exSlug].w && EX_BANK[exSlug].w.length) {
      EX_BANK[exSlug].w.forEach(function (item) {
        pool.push({ w: item[0], zh: item[1], ex: item[2] || '' });
      });
    }
    var g = getGradeObj(gradeId);
    if (g && g.words) {
      g.words.split('|').forEach(function (s) {
        var i = s.indexOf(' ');
        if (i > 0) pool.push({ w: s.slice(0, i), zh: s.slice(i + 1), ex: '' });
      });
    }
    return pool;
  }

  function getMcqPool(gradeId, exSlug) {
    var pool = [];
    if (exSlug && EX_BANK[exSlug] && EX_BANK[exSlug].q && EX_BANK[exSlug].q.length) {
      EX_BANK[exSlug].q.forEach(function (q) {
        pool.push({ q: q.q, ans: q.a, opts: shuffle([q.a].concat(q.w || [])), passage: q.p || '' });
      });
    }
    var g = getGradeObj(gradeId);
    if (g) {
      (g.read || []).forEach(function (r) {
        (r[1] || []).forEach(function (rq) {
          pool.push({ q: rq[0], ans: rq[1], opts: shuffle([rq[1], rq[2], rq[3], rq[4]]), passage: r[0] });
        });
      });
      (g.gram || []).forEach(function (gq) {
        pool.push({ q: gq[0], ans: gq[1], opts: shuffle([gq[1], gq[2], gq[3], gq[4]]), passage: '' });
      });
    }
    return pool;
  }

  function slugsForGrade(gradeId) {
    var exs = (global.BKQuest && global.BKQuest.GRADE_EXERCISES && global.BKQuest.GRADE_EXERCISES[gradeId]) || [];
    return exs.map(function (x) { return x[0]; });
  }

  function collectGradeSubBank(gradeId, exSlug, field) {
    var out = [];
    if (exSlug && EX_BANK[exSlug] && EX_BANK[exSlug][field]) {
      out = out.concat(EX_BANK[exSlug][field]);
    }
    if (!out.length) {
      slugsForGrade(gradeId).forEach(function (sl) {
        if (EX_BANK[sl] && EX_BANK[sl][field]) out = out.concat(EX_BANK[sl][field]);
      });
    }
    return out;
  }

  /* Monster Tactical Stances rotate every turn so combat mixes active skills naturally! */
  var STANCES = [
    { key: 'write',  icon: '🛡️', zh: '怪獸架起「文法符文盾」！用【✍️ 寫字詠唱（填文法／串字）】破盾打出 1.8× 暴擊！', en: 'Monster raised a Grammar Rune Shield! Use [✍️ Write / Fill] for 1.8× Shield-Break!' },
    { key: 'read',   icon: '⚡', zh: '怪獸露出四處破綻！用【📖 疾風四連斬配對／閱讀寫句】打出連環破甲！', en: 'Monster exposed weak points! Use [📖 4-Slash Match / Reading Write] for multi-hit!' },
    { key: 'listen', icon: '🔊', zh: '怪獸唸出迷霧隱身咒！用【🎧 聽音聽寫反擊】識破真身打出 1.6× 反擊！', en: 'Monster cast Mist Stealth! Use [🎧 Listen & Dictate] for 1.6× Counter!' },
    { key: 'speak',  icon: '🐉', zh: '終結破綻出現！發動【🎤 龍語口語必殺】打出 2.0× 合體超暴擊！', en: 'Finisher opening! Unleash [🎤 Dragon Voice Speak] for 2.0× Mega-Crit!' }
  ];

  function makeV2Challenge(gradeId, moveType, exSlug, turnSeed) {
    var words = getWordPool(gradeId, exSlug);
    var mcqs = getMcqPool(gradeId, exSlug);
    var fills = collectGradeSubBank(gradeId, exSlug, 'fill');
    var matches = collectGradeSubBank(gradeId, exSlug, 'match');
    var txts = collectGradeSubBank(gradeId, exSlug, 'txt');
    var wordDefFn = (global.BKQuest && global.BKQuest.wordDef) || function () { return ''; };

    if (moveType === 'read') {
      // Mix 3 engaging active formats instead of pure MC:
      // 1) 4-Combo Rapid Slash Match (when available & odd turn)
      // 2) Reading Short-Answer / Complete-Sentence Shield-Break Writing (when available)
      // 3) Contextual Reading Passage / Grammar Strike
      var roll = turnSeed % 3;
      if (roll === 1 && matches.length) {
        var mPick = matches[(turnSeed + Math.floor(Math.random() * matches.length)) % matches.length];
        return {
          format: 'match_combo',
          axis: 'reading',
          topic: mPick.tp || mPick.title || '詞義配對連擊',
          title: mPick.title || T('疾風四連斬 · 快速配對', '4-Slash Combo Match'),
          pairs: mPick.pairs.slice(0, 4)
        };
      }
      if ((roll === 0 || roll === 2) && txts.length && Math.random() < 0.7) {
        var tPick = txts[Math.floor(Math.random() * txts.length)];
        return {
          format: 'read_write',
          axis: 'reading',
          topic: '閱讀理解寫句',
          tip: '先從短文搵關鍵字，答完整句子記得首字母大楷、句尾加句號。',
          passage: tPick.p,
          q: tPick.q,
          instr: tPick.instr || 'short',
          keys: tPick.keys || [],
          model: tPick.model || (tPick.keys && tPick.keys[0]) || '',
          cap: !!tPick.cap
        };
      }
      // Fallback: build a 4-pair vocabulary slash combo from words!
      if (words.length >= 4 && Math.random() < 0.65) {
        var w4 = shuffle(words).slice(0, 4);
        return {
          format: 'match_combo',
          axis: 'reading',
          topic: '核心生字連擊配對',
          title: T('疾風四連斬 · 生字意思配對', '4-Slash Word Match'),
          pairs: w4.map(function (x) { return [x.w, EN ? (wordDefFn(x.w) || x.zh) : x.zh]; })
        };
      }
      var baseRead = makeChallenge(gradeId, 'read', exSlug, turnSeed);
      baseRead.format = 'mcq';
      baseRead.axis = baseRead.passage ? 'reading' : 'grammar';
      baseRead.topic = baseRead.passage ? '短篇閱讀理解' : '句式與詞義';
      return baseRead;
    }

    if (moveType === 'write') {
      // Alternate between Real Grammar Fill-in Typing ('am swimming', 'next to') and Phonics Word Spelling!
      if (fills.length && (turnSeed % 2 === 1 || Math.random() < 0.62)) {
        var fPick = fills[Math.floor(Math.random() * fills.length)];
        var ansStr = String(fPick.a).trim();
        // Build helpful scrambled word/morpheme hint chips (plus 2 distractors) so tablet & desktop both feel super snappy
        var ansParts = ansStr.split(/\s+/).filter(Boolean);
        var distractors = ['is', 'are', 'am', 'was', 'were', 'to', 'in', 'on', 'not'].filter(function (d) {
          return ansParts.map(function (p) { return p.toLowerCase(); }).indexOf(d) < 0;
        });
        var chipBank = shuffle(ansParts.concat(shuffle(distractors).slice(0, 2)));
        return {
          format: 'grammar_fill',
          axis: 'grammar',
          topic: fPick.tp || '文法變形填充',
          tip: fPick.tip || '留意句子主語單複數及時間提示詞，親手輸入正確動詞或介詞。',
          q: fPick.q,
          ans: ansStr,
          chips: chipBank
        };
      }
      var baseSpell = makeChallenge(gradeId, 'write', exSlug, turnSeed);
      baseSpell.format = 'spell_tiles';
      baseSpell.axis = 'spelling';
      baseSpell.topic = '拼寫（串字大師）';
      return baseSpell;
    }

    if (moveType === 'listen') {
      // 65% of the time: Active Audio Missing-Word Dictation (listen & type/build the heard word!), 35% Ear-Choice!
      var cleanW = words.filter(function (x) { return /^[a-zA-Z]{3,12}$/.test(x.w); });
      if (cleanW.length && Math.random() < 0.68) {
        var dw = cleanW[Math.floor(Math.random() * cleanW.length)];
        var fullAudio = (dw.ex && dw.ex.toLowerCase().indexOf(dw.w.toLowerCase()) >= 0)
          ? dw.ex
          : ('Please spell the word ' + dw.w + '. ' + dw.w + '.');
        var masked = (dw.ex && dw.ex.toLowerCase().indexOf(dw.w.toLowerCase()) >= 0)
          ? dw.ex.replace(new RegExp(dw.w, 'ig'), '______')
          : ('Heard word (' + dw.w.length + ' letters, ' + (EN ? (wordDefFn(dw.w) || 'listen carefully') : dw.zh) + '): ______');
        return {
          format: 'listen_dict',
          axis: 'listening',
          topic: '聽音聽寫填充',
          tip: '可按「慢速 0.75×」仔細聽字首與字尾發音再打出英文生字。',
          audioText: fullAudio,
          maskedPrompt: masked,
          word: dw.w.toLowerCase(),
          zh: dw.zh
        };
      }
      var baseLis = makeChallenge(gradeId, 'listen', exSlug, turnSeed);
      baseLis.format = 'listen_mcq';
      baseLis.axis = 'listening';
      baseLis.topic = '聽音辨義';
      return baseLis;
    }

    var baseSpk = makeChallenge(gradeId, 'speak', exSlug, turnSeed);
    baseSpk.format = 'speak';
    baseSpk.axis = 'speaking';
    baseSpk.topic = '口語朗讀與造句';
    return baseSpk;
  }

  function makeChallenge(gradeId, moveType, exSlug, turnSeed) {
    var words = getWordPool(gradeId, exSlug);
    var mcqs = getMcqPool(gradeId, exSlug);
    var wordDefFn = (global.BKQuest && global.BKQuest.wordDef) || function () { return ''; };

    if (moveType === 'read') {
      if (mcqs.length && (exSlug || Math.random() < 0.72)) {
        var pickQ = mcqs[(turnSeed + Math.floor(Math.random() * mcqs.length)) % mcqs.length];
        return { move: 'read', q: pickQ.q, ans: pickQ.ans, opts: shuffle(pickQ.opts), passage: pickQ.passage };
      }
      var rw = words[Math.floor(Math.random() * words.length)];
      var rOthers = shuffle(words.filter(function (x) { return x.w !== rw.w; })).slice(0, 3);
      var def0 = wordDefFn(rw.w);
      return {
        move: 'read',
        q: EN ? ('Which word means "' + (def0 || rw.w.length + ' letters') + '"?') : ('「' + rw.zh + '」的英文是什麼？'),
        ans: rw.w,
        opts: shuffle([rw.w].concat(rOthers.map(function (x) { return x.w; })))
      };
    }

    if (moveType === 'listen') {
      // Speak an English word or completed grammar sentence aloud; student chooses what they heard / its meaning
      var useSent = mcqs.length && Math.random() < 0.45;
      if (useSent) {
        var lq = mcqs[Math.floor(Math.random() * mcqs.length)];
        if (/_{2,}/.test(lq.q)) {
          var fullSent = lq.q.replace(/_{2,}/, lq.ans);
          return {
            move: 'listen',
            audioText: fullSent,
            phoneticClue: lq.q,
            q: T('🎧 留心聽句子讀音，空格應該填入哪一個字？', '🎧 Listen carefully to the spoken sentence — which word fills the blank?') + '\n' + lq.q,
            ans: lq.ans,
            opts: shuffle(lq.opts)
          };
        }
      }
      var lw = words[Math.floor(Math.random() * words.length)];
      var lOthers = shuffle(words.filter(function (x) { return x.w !== lw.w; })).slice(0, 3);
      var def1 = wordDefFn(lw.w);
      var spoken = lw.ex && lw.ex.length > 4 ? (lw.w + '. ' + lw.ex) : lw.w;
      if (EN) {
        return {
          move: 'listen',
          audioText: spoken,
          phoneticClue: def1 || (lw.w[0].toUpperCase() + '___ (' + lw.w.length + ' letters)'),
          q: '🎧 Listen to the word and choose the matching word:',
          ans: lw.w,
          opts: shuffle([lw.w].concat(lOthers.map(function (x) { return x.w; })))
        };
      }
      return {
        move: 'listen',
        audioText: spoken,
        phoneticClue: lw.w[0] + '… (' + lw.w.length + ' letters)',
        q: '🎧 聽英文發音，選出正確的意思與生字：',
        ans: lw.w + '（' + lw.zh + '）',
        opts: shuffle([lw].concat(lOthers).map(function (x) { return x.w + '（' + x.zh + '）'; }))
      };
    }

    if (moveType === 'write') {
      var cleanWords = words.filter(function (x) { return /^[a-zA-Z]{3,13}$/.test(x.w); });
      if (!cleanWords.length) cleanWords = [{ w: 'apple', zh: '蘋果', ex: '' }];
      var ww = cleanWords[Math.floor(Math.random() * cleanWords.length)];
      var target = ww.w.toLowerCase();
      var def2 = wordDefFn(target);
      var letters = target.split('');
      var extraPool = 'aeioulnrstcmp';
      var extraN = gradeId[0] === 'F' || gradeId === 'P5' || gradeId === 'P6' ? 2 : 1;
      for (var ei = 0; ei < extraN; ei++) letters.push(extraPool[Math.floor(Math.random() * extraPool.length)]);
      var maskedEx = '';
      if (ww.ex) {
        var rx = new RegExp(ww.w, 'ig');
        maskedEx = ww.ex.replace(rx, '_____');
      }
      return {
        move: 'write',
        word: target,
        clue: EN ? ('Meaning: ' + (def2 || '(' + target.length + ' letters)') + (maskedEx ? ' · "' + maskedEx + '"' : ''))
                 : ('意思：「' + ww.zh + '」' + (def2 ? ' (' + def2 + ')' : '') + (maskedEx ? ' · 例句：' + maskedEx : '')),
        tiles: shuffle(letters)
      };
    }

    // moveType === 'speak'
    var spkSent = '';
    var spkDisplay = '';
    var spkMeaning = '';
    var gramCands = mcqs.filter(function (m) { return /_{2,}/.test(m.q) && m.q.length < 56; });
    if (gramCands.length && Math.random() < 0.55) {
      var gm = gramCands[Math.floor(Math.random() * gramCands.length)];
      spkSent = gm.q.replace(/_{2,}/, gm.ans).replace(/\s+/g, ' ').trim();
      spkDisplay = spkSent;
      spkMeaning = T('大聲讀出完整英文句子', 'Read the full English sentence aloud');
    } else {
      var sw = words[Math.floor(Math.random() * words.length)];
      spkSent = (sw.ex && sw.ex.split(/\s+/).length >= 3 && sw.ex.length < 48) ? sw.ex : ('I know the word ' + sw.w + '.');
      if (gradeId === 'P1' || gradeId === 'P2') spkSent = sw.ex && sw.ex.length < 28 ? sw.ex : sw.w;
      spkDisplay = spkSent;
      spkMeaning = EN ? (wordDefFn(sw.w) || 'Speak clearly!') : ('生字：「' + sw.w + '」＝ ' + sw.zh);
    }
    var rawTokens = spkSent.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean);
    var shadowChunks = rawTokens.length >= 3 ? rawTokens : (
      spkSent.replace(/[^a-zA-Z]/g, '').length >= 5
        ? [spkSent.slice(0, 2), spkSent.slice(2, 4), spkSent.slice(4)]
        : [spkSent, 'is', 'great']
    );
    if (rawTokens.length < 3 && shadowChunks[1] === 'is') {
      spkDisplay = rawTokens[0] + ' is great';
      spkSent = spkDisplay;
    }
    return {
      move: 'speak',
      targetText: spkDisplay,
      meaning: spkMeaning,
      chunks: shadowChunks,
      shuffledChunks: shuffle(shadowChunks.map(function (c, idx) { return { t: c, id: idx }; }))
    };
  }

  /* =====================================================================
   * 3-WIN / LEVEL-UP 3D EVOLUTION CELEBRATION MODAL (Photos 2, 6, 12!)
   * ===================================================================== */
  function openEvolutionCelebration(evoRes, onDone) {
    if (!evoRes || !global.BKQuest) { if (onDone) onDone(); return; }
    injectCss();
    BKSfx.evolve();
    var PETS = global.BKQuest.PETS;
    var sp = evoRes.petSp || 'dragon';
    var ps = PETS[sp] || PETS.dragon;
    var prevName = T(ps.names[evoRes.prevStage || 1][0], ps.names[evoRes.prevStage || 1][1]);
    var newName = T(ps.names[evoRes.newStage || 2][0], ps.names[evoRes.newStage || 2][1]);

    var wrap = document.createElement('div');
    wrap.className = 'bkow-modal';
    wrap.setAttribute('data-notr', '1');
    wrap.innerHTML =
      '<div class="bkow-mcard" style="max-width:620px;text-align:center;background:linear-gradient(160deg,#1e1b4b,#4c1d95);color:#fff;border-color:#fde047">' +
        '<div style="display:inline-block;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#291500;font-weight:900;padding:4px 16px;border-radius:999px;font-size:14px;margin-bottom:8px">✨ NEW EVOLUTION · 拍檔進化！</div>' +
        '<h3 style="margin:4px 0 10px;font-size:24px;color:#fef08a">' + esc(prevName) + ' ➜ ' + esc(newName) + '！</h3>' +
        '<div style="display:flex;align-items:center;justify-content:center;gap:16px;margin:10px 0;flex-wrap:wrap">' +
          '<div style="background:rgba(255,255,255,.12);border-radius:18px;padding:10px;width:120px">' +
            '<img src="' + esc(spriteImgUrl(sp, 1)) + '" alt="" style="width:84px;height:84px;object-fit:contain">' +
            '<div style="font-size:12px;font-weight:800;opacity:.85">' + esc(prevName) + '</div>' +
          '</div>' +
          '<div style="font-size:30px;color:#fde047">⚡➜✨</div>' +
          '<div style="background:rgba(254,240,138,.18);border:2px solid #fde047;border-radius:20px;padding:10px;width:190px;height:185px;position:relative" id="bkowEvo3dSlot"></div>' +
        '</div>' +
        '<p style="font-size:14px;color:#e9d5ff;margin:8px 0 14px">' +
          esc(T('累積勝仗與特訓能量滿載！你的 3D 跟隨拍檔已進化成更強形態，戰鬥協同加成全面提升！', 'Battle victories triggered evolution! Your 3D walking partner has evolved with stronger battle bonuses!')) +
        '</p>' +
        '<button type="button" class="bkow-go amber" id="bkowEvoOk" style="max-width:280px;font-size:16px;padding:12px">🌟 ' + T('太棒了！繼續冒險', 'Awesome! Continue') + '</button>' +
      '</div>';
    document.body.appendChild(wrap);

    if (global.BKQuest3D && global.BKQuest3D.mountPortrait) {
      global.BKQuest3D.mountPortrait(wrap.querySelector('#bkowEvo3dSlot'), {
        kind: 'pet', species: sp, stage: evoRes.newStage || 2, width: 170, height: 165
      });
    }
    wrap.querySelector('#bkowEvoOk').onclick = function () {
      BKSfx.click();
      wrap.remove();
      if (onDone) onDone();
    };
  }

  /* =====================================================================
   * FULL-SCREEN 3D 4-MOVE RPG BATTLE (Route / Boss / Wild / 3-Floor Dungeon)
   * ===================================================================== */
  function openBattle(cfg) {
    // cfg: { mode: 'route'|'boss'|'wild'|'dungeon', gradeId, sp, mob, foeZh, foeEn, maxHp, routeSlot, exSlug, exTitle, floor, maxFloor, onComplete }
    if (!global.BKQuest || !global.BKQuest3D) return;
    injectCss();
    BKSfx.click();

    var P = global.BKQuest.data();
    if (!P) { global.BKQuest.quickAdopt('dragon'); P = global.BKQuest.data(); }
    var info = global.BKQuest.avatarInfo();
    var gradeId = cfg.gradeId || 'P1';
    var isBoss = cfg.mode === 'boss' || (cfg.mode === 'dungeon' && cfg.floor === 3);
    var canCapture = cfg.mode === 'wild' || (cfg.mode === 'route' && cfg.sp && global.BKQuest.PETS[cfg.sp]);
    var foeSp = cfg.sp || 'slime';
    var foeMob = cfg.mob || '🟢';
    var foeName = T(cfg.foeZh || '野生星靈', cfg.foeEn || 'Wild Monster');

    var foeMaxHp = cfg.maxHp || (isBoss ? 70 : 36);
    var foeHp = foeMaxHp;
    var heroMaxHearts = (info && info.lv >= 10) ? 4 : 3;
    var heroHearts = heroMaxHearts;
    var streak = 0, rightCount = 0, wrongCount = 0, turnCount = 0;
    var nextMultBuff = 1;
    var shieldCharges = (P.cls === 'knight' || P.cls === 'paladin') ? 1 : 0;
    var usedSkills = {};
    var activeRecog = null;
    var finished = false;

    var wrap = document.createElement('div');
    wrap.className = 'bkow-modal';
    wrap.setAttribute('data-notr', '1');

    var modeBadge = cfg.mode === 'dungeon'
      ? ('🕳️ ' + esc(cfg.exTitle || gradeId) + ' · ' + T('地下城 第 ' + cfg.floor + '/' + (cfg.maxFloor || 3) + ' 層', 'Dungeon Floor ' + cfg.floor + '/' + (cfg.maxFloor || 3)))
      : (cfg.mode === 'wild'
          ? ('🌿 ' + T('長草叢野外遭遇戰', 'Tall Grass Wild Encounter'))
          : (isBoss ? ('🏰 ' + gradeId + T(' 王城守關大魔王', ' Royal Castle Boss')) : ('⚔️ ' + gradeId + T(' 主線守路怪獸', ' Route Guardian'))));

    wrap.innerHTML =
      '<div class="bkow-btl-card">' +
        '<div class="bkow-btl-top">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<span class="bkow-lvbadge">' + modeBadge + '</span>' +
            '<span style="font-size:12.5px;color:#c4b5fd;font-weight:800" id="bkowStreakTag"></span>' +
          '</div>' +
          '<div style="display:flex;gap:6px;align-items:center">' +
            '<button type="button" class="bkow-pill btn" id="bkowBtlCam" title="Camera">🎥 ' + T('視角', 'Cam') + '</button>' +
            '<button type="button" class="bkow-pill btn" id="bkowBtlMute">' + (BKSfx.isMuted() ? '🔇' : '🔊') + '</button>' +
            '<button type="button" class="bkow-pill btn" id="bkowBtlFlee">🏃 ' + T('撤退', 'Run') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="bkow-btl-bars">' +
          '<div class="bkow-hpbox">' +
            '<img src="' + esc(spriteImgUrl('hero')) + '" alt="">' +
            '<div style="flex:1">' +
              '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:900">' +
                '<span>' + esc(info ? info.name : 'Hero') + ' <small style="color:#a7f3d0">+' + esc(info ? info.petName : '') + '</small></span>' +
                '<span id="bkowHeroHearts"></span>' +
              '</div>' +
              '<div class="bkow-hpbar"><i id="bkowHeroHpFill" style="width:100%"></i></div>' +
            '</div>' +
          '</div>' +
          '<div class="bkow-hpbox">' +
            '<img src="' + esc(spriteImgUrl(isBoss ? 'boss' : foeSp)) + '" alt="">' +
            '<div style="flex:1">' +
              '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:900">' +
                '<span>' + foeMob + ' ' + esc(foeName) + '</span>' +
                '<span id="bkowFoeHpTxt">' + foeHp + ' / ' + foeMaxHp + ' HP</span>' +
              '</div>' +
              '<div class="bkow-hpbar foe"><i id="bkowFoeHpFill" style="width:100%"></i></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="bkow-btl-arena" id="bkowBtlArena3d"></div>' +
        '<div class="bkow-btl-deck" id="bkowBtlDeck"></div>' +
      '</div>';
    document.body.appendChild(wrap);

    var battleCtrl = global.BKQuest3D.mountBattleScene(wrap.querySelector('#bkowBtlArena3d'), {
      cls: info ? info.cls : 'apprentice',
      legend: info ? !!info.legend : false,
      pet: info ? info.petSp : 'dragon',
      petStage: info ? Math.max(1, info.petStage) : 1,
      mob: foeMob,
      isBoss: isBoss,
      gradeId: gradeId
    });

    function stopSpeechAndMic() {
      try { if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (e) {}
      if (activeRecog) {
        try { activeRecog.stop(); } catch (e) {}
        activeRecog = null;
      }
      if (keyHandler) {
        global.removeEventListener('keydown', keyHandler);
        keyHandler = null;
      }
    }
    var keyHandler = null;

    function closeBattle() {
      finished = true;
      stopSpeechAndMic();
      wrap.remove();
    }

    wrap.querySelector('#bkowBtlCam').onclick = function () {
      BKSfx.click();
      if (battleCtrl && battleCtrl.cycleCamera) battleCtrl.cycleCamera();
    };
    wrap.querySelector('#bkowBtlMute').onclick = function () {
      var m = BKSfx.toggleMute();
      wrap.querySelector('#bkowBtlMute').textContent = m ? '🔇' : '🔊';
    };
    wrap.querySelector('#bkowBtlFlee').onclick = closeBattle;

    function updateBars() {
      var hh = '';
      for (var i = 0; i < heroMaxHearts; i++) hh += (i < heroHearts ? '❤️' : '🖤');
      wrap.querySelector('#bkowHeroHearts').textContent = hh;
      wrap.querySelector('#bkowHeroHpFill').style.width = Math.max(0, Math.round(heroHearts / heroMaxHearts * 100)) + '%';
      wrap.querySelector('#bkowFoeHpTxt').textContent = Math.max(0, foeHp) + ' / ' + foeMaxHp + ' HP';
      wrap.querySelector('#bkowFoeHpFill').style.width = Math.max(0, Math.round(foeHp / foeMaxHp * 100)) + '%';
      wrap.querySelector('#bkowStreakTag').textContent = streak >= 2 ? ('🔥 ' + streak + ' COMBO!') : (nextMultBuff > 1 ? ('⚡ ' + T('下招傷害 ×' + nextMultBuff, 'Next Hit ×' + nextMultBuff)) : '');
    }

    var currentStance = STANCES[0];

    /* ---- Show 4-Move Command Deck (with Monster Tactical Weakness Shield!) ---- */
    function renderMoveMenu() {
      if (finished) return;
      stopSpeechAndMic();
      updateBars();
      var deck = wrap.querySelector('#bkowBtlDeck');
      var tameReady = canCapture && foeHp <= Math.ceil(foeMaxHp * 0.55);

      var skillBtns = '';
      var heroSkills = [];
      if (!usedSkills.heal && heroHearts < heroMaxHearts) heroSkills.push({ id: 'heal', label: '💚 ' + T('治療 +1❤️', 'Heal +1❤️') });
      if (!usedSkills.smash && nextMultBuff === 1) heroSkills.push({ id: 'smash', label: '💥 ' + T('蓄力重擊 ×2', 'Power Smash ×2') });
      if (P && (P.cls === 'dragonrider' || P.lv >= 12) && !usedSkills.breath) heroSkills.push({ id: 'breath', label: '🐉 ' + T('龍息直擊 -15', 'Dragon Breath -15') });

      if (heroSkills.length || canCapture) {
        skillBtns = '<div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:10px;padding-top:9px;border-top:1.5px dashed #e2dcf8;align-items:center">' +
          heroSkills.map(function (sk) {
            return '<button type="button" class="bkow-nchip" data-sk="' + sk.id + '">' + sk.label + '</button>';
          }).join('') +
          (canCapture
            ? ('<button type="button" class="bkow-nchip" style="margin-left:auto;' + (tameReady ? 'background:linear-gradient(180deg,#a855f7,#7e22ce);color:#fff;border-color:#fde047' : 'opacity:.65') + '" id="bkowCaptureBtn">🔮 ' +
               (tameReady ? T('投擲星晶收服！（成功率 100%）', 'Throw Star Crystal! (Ready!)') : T('削弱至半血即可收服', 'Weaken to 50% HP to Capture')) + '</button>')
            : '') +
        '</div>';
      }

      currentStance = STANCES[(turnCount) % STANCES.length];
      var wk = currentStance.key;
      deck.innerHTML =
        '<div style="background:linear-gradient(90deg,#fef3c7,#ede9fe);border:2px solid #f59e0b;border-radius:14px;padding:7px 12px;margin-bottom:9px;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:900;color:#78350f">' +
          '<span style="font-size:18px">' + currentStance.icon + '</span>' +
          '<span>' + esc(T(currentStance.zh, currentStance.en)) + '</span>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">' +
          '<b style="font-size:15.5px;color:#3b1d78">⚔️ ' + T('選擇今個回合的出擊招式（Write 及 Speak 威力更強！）：', 'Choose your attack move (Write & Speak hit harder!):') + '</b>' +
          '<span style="font-size:12px;color:#6d28d9;font-weight:800">' + T('🔮 星晶：', '🔮 Crystals: ') + (P ? (P.crystals || 0) : 0) + '</span>' +
        '</div>' +
        '<div class="bkow-moves">' +
          '<button type="button" class="bkow-mv m-read" data-mv="read" style="' + (wk === 'read' ? 'outline:3px solid #f59e0b;transform:translateY(-2px)' : '') + '">' +
            '<span class="pwr">' + (wk === 'read' ? '🔥 破盾 1.7×!' : '⚔️ 四連斬 / 寫句') + '</span>' +
            '<b style="font-size:15.5px">📖 Read · ' + T('連擊／寫句', 'Match & Read') + '</b>' +
            '<span style="font-size:11.5px;opacity:.88">' + T('4 連斬快速配對・短文理解寫完整句', '4-hit match combo & open reading') + '</span>' +
          '</button>' +
          '<button type="button" class="bkow-mv m-listen" data-mv="listen" style="' + (wk === 'listen' ? 'outline:3px solid #f59e0b;transform:translateY(-2px)' : '') + '">' +
            '<span class="pwr">' + (wk === 'listen' ? '🔥 破盾 1.7×!' : '1.4× · 聽寫反擊') + '</span>' +
            '<b style="font-size:15.5px">🎧 Listen · ' + T('聽音聽寫', 'Audio Fill') + '</b>' +
            '<span style="font-size:11.5px;opacity:.88">' + T('聽英文句子打字填漏字／辨音反擊', 'Hear English & type missing word') + '</span>' +
          '</button>' +
          '<button type="button" class="bkow-mv m-write" data-mv="write" style="' + (wk === 'write' ? 'outline:3px solid #f59e0b;transform:translateY(-2px)' : '') + '">' +
            '<span class="pwr" style="background:#fed7aa;color:#9a3412">' + (wk === 'write' ? '🔥 破盾 1.9×!' : '🔥 1.7× · 寫字破甲') + '</span>' +
            '<b style="font-size:15.5px">✍️ Write · ' + T('文法填充／串字', 'Fill & Spell') + '</b>' +
            '<span style="font-size:11.5px;opacity:.88">' + T('親手打字填時態介詞 (am swimming) 及串字', 'Type verb tenses, prepositions & spell') + '</span>' +
          '</button>' +
          '<button type="button" class="bkow-mv m-speak" data-mv="speak" style="' + (wk === 'speak' ? 'outline:3px solid #f59e0b;transform:translateY(-2px)' : '') + '">' +
            '<span class="pwr" style="background:#e9d5ff;color:#581c87">' + (wk === 'speak' ? '⚡ 破盾 2.2×!' : '⚡ 2.0× · 必殺') + '</span>' +
            '<b style="font-size:15.5px">🎤 Speak · ' + T('龍語口語', 'Voice Cast') + '</b>' +
            '<span style="font-size:11.5px;opacity:.88">' + T('開咪讀出完整英文句（或跟讀組句）', 'Speak English aloud or shadow-build') + '</span>' +
          '</button>' +
        '</div>' + skillBtns;

      deck.querySelectorAll('[data-mv]').forEach(function (b) {
        b.onclick = function () {
          BKSfx.click();
          startMoveChallenge(b.getAttribute('data-mv'));
        };
      });
      deck.querySelectorAll('[data-sk]').forEach(function (b) {
        b.onclick = function () {
          var sk = b.getAttribute('data-sk');
          usedSkills[sk] = true;
          BKSfx.attack(1.6);
          if (sk === 'heal') {
            heroHearts = Math.min(heroMaxHearts, heroHearts + 1);
            if (battleCtrl && battleCtrl.playSkillVfx) battleCtrl.playSkillVfx('heal');
          } else if (sk === 'smash') {
            nextMultBuff = 2;
            if (battleCtrl && battleCtrl.playSkillVfx) battleCtrl.playSkillVfx('smash');
          } else if (sk === 'breath') {
            foeHp = Math.max(0, foeHp - 15);
            if (battleCtrl && battleCtrl.playSkillVfx) battleCtrl.playSkillVfx('breath', { hpRatio: foeHp / foeMaxHp });
            if (foeHp <= 0) { setTimeout(handleVictory, 750); return; }
          }
          renderMoveMenu();
        };
      });
      var capBtn = deck.querySelector('#bkowCaptureBtn');
      if (capBtn) {
        capBtn.onclick = function () {
          if (!tameReady) {
            BKSfx.click();
            capBtn.textContent = '⚠️ ' + T('請先出招削弱牠至半血以下！', 'Attack once more to weaken below 50% HP!');
            return;
          }
          runCaptureSequence();
        };
      }
    }

    /* ---- Execute Capture Animation & Unified Dex Save ---- */
    function runCaptureSequence() {
      var deck = wrap.querySelector('#bkowBtlDeck');
      if (battleCtrl && battleCtrl.playCapture) battleCtrl.playCapture();
      BKSfx.crystal(0);
      var steps = [
        T('🔮 共鳴星晶飛出… 叮！(1/3)', '🔮 Star Crystal thrown… Ding! (1/3)'),
        T('🔮 星靈共鳴中… 叮…叮！(2/3)', '🔮 Resonating… Ding… Ding! (2/3)'),
        T('✨ 啪！星靈共鳴成功！', '✨ Click! Companion Tamed!')
      ];
      deck.innerHTML = '<div style="text-align:center;padding:18px"><b style="font-size:18px;color:#5b21b6" id="bkowCapStatus">' + steps[0] + '</b></div>';
      var si = 1;
      var iv = setInterval(function () {
        if (finished) { clearInterval(iv); return; }
        if (si < steps.length) {
          BKSfx.crystal(si);
          var stEl = deck.querySelector('#bkowCapStatus');
          if (stEl) stEl.textContent = steps[si];
          si++;
        } else {
          clearInterval(iv);
          if (battleCtrl && battleCtrl.playVictory) battleCtrl.playVictory();
          var tameRes = global.BKQuest.tameSpecies(foeSp, true);
          var winRes = global.BKQuest.recordBattleWin({
            gradeId: gradeId,
            routeSlot: cfg.mode === 'route' ? cfg.routeSlot : null,
            xp: 24, coins: 18, petXp: 24, food: 1, crystals: 1, rightInc: Math.max(1, rightCount)
          });
          BKSfx.win();
          showVictoryCard(winRes, tameRes);
        }
      }, 540);
    }

    /* ---- Resolve Player Answer (Hit or Enemy Counter) ---- */
    function resolveTurn(isRight, moveType, rightExplain, teleMeta) {
      teleMeta = teleMeta || {};
      logCombatTelemetry({
        axis: teleMeta.axis || (moveType === 'listen' ? 'listening' : moveType === 'speak' ? 'speaking' : moveType === 'write' ? 'spelling' : 'reading'),
        ok: !!isRight,
        topic: teleMeta.topic || '',
        tip: teleMeta.tip || '',
        word: teleMeta.word || '',
        writtenQ: teleMeta.writtenQ || '',
        writtenAns: teleMeta.writtenAns || '',
        modelAns: teleMeta.modelAns || rightExplain || ''
      });
      if (currentStance && currentStance.key === moveType && isRight) {
        nextMultBuff = Math.max(nextMultBuff, 1.35);
      }
      if (finished) return;
      stopSpeechAndMic();
      var deck = wrap.querySelector('#bkowBtlDeck');
      var baseMap = { read: 10, listen: 13, write: 17, speak: 22 };
      var multMap = { read: 1.0, listen: 1.2, write: 1.6, speak: 2.0 };

      if (isRight) {
        streak++;
        rightCount++;
        var petSp = info ? info.petSp : 'dragon';
        var petBonus = (petSp === 'dragon' && rightCount % 2 === 0) ? 3
                     : (petSp === 'beetle' && (moveType === 'write' || moveType === 'speak')) ? 4
                     : (petSp === 'wolf' && moveType !== 'read') ? 3 : 1;
        var dmg = Math.round((baseMap[moveType] || 10) * nextMultBuff + petBonus + Math.min(6, streak));
        var effMult = (multMap[moveType] || 1) * nextMultBuff;
        nextMultBuff = 1;

        // In wild battles, leave at 2 HP on first lethal hit if not yet captured so kid has a chance to throw crystal!
        if (cfg.mode === 'wild' && foeHp > 2 && foeHp - dmg <= 0) {
          foeHp = 2;
        } else {
          foeHp = Math.max(0, foeHp - dmg);
        }
        updateBars();
        BKSfx.attack(effMult);
        if (battleCtrl && battleCtrl.playHeroAttack) {
          battleCtrl.playHeroAttack({
            mult: Math.round(dmg / 8),
            crit: effMult >= 1.5,
            streak: streak,
            moveType: moveType,
            petAssist: true,
            hpRatio: foeHp / foeMaxHp
          });
        }

        if (cfg.mode === 'wild' && foeHp <= 2) {
          deck.innerHTML =
            '<div style="text-align:center;padding:12px;background:#f0fdf4;border:2px solid #86efac;border-radius:16px">' +
              '<div style="font-size:16px;font-weight:900;color:#065f46;margin-bottom:8px">✨ ' +
                esc(T(foeName + ' 已被削弱並產生共鳴！快投擲星晶收服牠，或直接擊敗領獎！', foeName + ' is weakened and resonating! Throw a Star Crystal to tame it, or finish the battle!')) +
              '</div>' +
              '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
                '<button type="button" class="bkow-go purple" style="max-width:260px" id="bkowNowTame">🔮 ' + T('投擲共鳴星晶收服！', 'Throw Star Crystal & Tame!') + '</button>' +
                '<button type="button" class="bkow-go green" style="max-width:200px" id="bkowNowFinish">⚔️ ' + T('直接過關領獎', 'Finish & Claim') + '</button>' +
              '</div>' +
            '</div>';
          deck.querySelector('#bkowNowTame').onclick = runCaptureSequence;
          deck.querySelector('#bkowNowFinish').onclick = function () { foeHp = 0; updateBars(); handleVictory(); };
          return;
        }

        if (foeHp <= 0) {
          setTimeout(handleVictory, 760);
          return;
        }
        setTimeout(renderMoveMenu, 780);
      } else {
        streak = 0;
        wrongCount++;
        var blocked = false;
        if (shieldCharges > 0) {
          shieldCharges--;
          blocked = true;
        } else {
          heroHearts = Math.max(0, heroHearts - 1);
        }
        updateBars();
        BKSfx.hurt(blocked);
        if (battleCtrl && battleCtrl.playEnemyAttack) battleCtrl.playEnemyAttack({ blocked: blocked });

        deck.innerHTML =
          '<div style="padding:12px;background:#fff1f2;border:2px solid #fda4af;border-radius:16px;text-align:center">' +
            '<div style="font-size:15.5px;font-weight:900;color:#9f1239">' +
              (blocked ? '🛡️ ' + T('職業護盾擋住了反擊！', 'Class Shield blocked the attack!') : '💥 ' + T('答錯了少少，受到敵人反擊！', 'Missed! The monster counter-attacked!')) +
            '</div>' +
            (rightExplain ? '<div style="font-size:14px;color:#1e1b4b;font-weight:800;margin-top:5px">💡 ' + T('正確答案：', 'Correct answer: ') + '<span style="color:#059669">' + esc(rightExplain) + '</span></div>' : '') +
            '<button type="button" class="bkow-go amber" style="max-width:220px;margin-top:10px" id="bkowNextTurn">' +
              (heroHearts <= 0 ? T('再接再厲', 'See Result') : T('下一回合 ➜', 'Next Turn ➜')) +
            '</button>' +
          '</div>';
        deck.querySelector('#bkowNextTurn').onclick = function () {
          if (heroHearts <= 0) handleDefeat();
          else renderMoveMenu();
        };
      }
    }

    function showVictoryCard(winRes, tameRes) {
      var deck = wrap.querySelector('#bkowBtlDeck');
      var isDungeonNext = cfg.mode === 'dungeon' && cfg.floor < (cfg.maxFloor || 3);
      var titleTxt = tameRes
        ? (tameRes.tamed ? T('🎉 成功收服新星靈拍檔：' + foeName + '！', '🎉 Tamed New Companion: ' + foeName + '!') : T('🎉 ' + foeName + ' 共鳴親密度大升！', '🎉 ' + foeName + ' Bond Level Up!'))
        : (isDungeonNext ? T('🏆 擊破地下城第 ' + cfg.floor + ' 層！', '🏆 Cleared Dungeon Floor ' + cfg.floor + '!') : T('🏆 戰鬥大獲全勝！', '🏆 Victory!'));

      deck.innerHTML =
        '<div style="text-align:center;padding:14px;background:linear-gradient(135deg,#fef3c7,#ecfdf5);border:2.5px solid #10b981;border-radius:18px">' +
          '<div style="font-size:20px;font-weight:900;color:#065f46">' + esc(titleTxt) + '</div>' +
          '<div style="font-size:13.5px;color:#4c1d95;font-weight:900;margin:6px 0 10px">' +
            '✨ +' + winRes.xp + ' XP · 🪙 +' + winRes.coins + ' · 🐾 +' + winRes.petXp + ' 拍檔 XP' +
            (isBoss || tameRes ? ' · 🔮 +1 星晶 · 🍎 +1' : '') +
            (winRes.ups && winRes.ups.length ? ' · 🆙 LV ' + winRes.ups[winRes.ups.length - 1] + '!' : '') +
          '</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
            (isDungeonNext
              ? '<button type="button" class="bkow-go purple" style="max-width:260px" id="bkowGoNextFloor">⚔️ ' + T('深入第 ' + (cfg.floor + 1) + ' 層地下城 ➜', 'Descend to Floor ' + (cfg.floor + 1) + ' ➜') + '</button>'
              : '') +
            '<button type="button" class="bkow-go green" style="max-width:220px" id="bkowWinClose">' + T('返回 3D 冒險世界', 'Back to 3D World') + '</button>' +
          '</div>' +
        '</div>';

      var finishAndTriggerEvo = function (afterFn) {
        closeBattle();
        if (cfg.onComplete) cfg.onComplete(true, winRes);
        if (winRes && winRes.evolved) {
          openEvolutionCelebration(winRes, afterFn);
        } else if (afterFn) {
          afterFn();
        }
      };

      var nf = deck.querySelector('#bkowGoNextFloor');
      if (nf) {
        nf.onclick = function () {
          finishAndTriggerEvo(function () {
            startDungeonFloor(gradeId, cfg.exSlug, cfg.exTitle, cfg.floor + 1, cfg.onComplete);
          });
        };
      }
      deck.querySelector('#bkowWinClose').onclick = function () {
        finishAndTriggerEvo();
      };
    }

    function handleVictory() {
      if (finished) return;
      if (battleCtrl && battleCtrl.playVictory) battleCtrl.playVictory();
      BKSfx.win();
      var stars = wrongCount === 0 ? 3 : (wrongCount === 1 ? 2 : 1);
      var winRes = global.BKQuest.recordBattleWin({
        gradeId: gradeId,
        routeSlot: (cfg.mode === 'route' || cfg.mode === 'boss') ? cfg.routeSlot : null,
        dungeonId: cfg.mode === 'dungeon' ? cfg.exSlug : null,
        floor: cfg.mode === 'dungeon' ? cfg.floor : null,
        stars: stars,
        xp: isBoss ? 42 : (cfg.mode === 'dungeon' ? 26 : 22),
        coins: isBoss ? 34 : 18,
        petXp: isBoss ? 36 : 24,
        food: isBoss ? 2 : 1,
        crystals: isBoss ? 1 : 0,
        rightInc: Math.max(1, rightCount)
      });
      showVictoryCard(winRes, null);
    }

    function handleDefeat() {
      var deck = wrap.querySelector('#bkowBtlDeck');
      global.BKQuest.grantSilent({ xp: 6, coins: 4, petXp: 6 });
      deck.innerHTML =
        '<div style="text-align:center;padding:14px;background:#fff1f2;border:2px solid #fda4af;border-radius:18px">' +
          '<div style="font-size:19px;font-weight:900;color:#9f1239">💦 ' + T('差一點點就贏了！（獲得鼓勵 +6 XP）', 'So close! (+6 XP effort bonus)') + '</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap">' +
            '<button type="button" class="bkow-go amber" style="max-width:200px" id="bkowRetryBtn">🔁 ' + T('立即再戰', 'Retry Battle') + '</button>' +
            '<button type="button" class="bkow-go purple" style="max-width:200px" id="bkowBackMapBtn">' + T('返回村莊補給', 'Back to Village') + '</button>' +
          '</div>' +
        '</div>';
      deck.querySelector('#bkowRetryBtn').onclick = function () {
        closeBattle();
        openBattle(cfg);
      };
      deck.querySelector('#bkowBackMapBtn').onclick = closeBattle;
    }

    /* ---- Render Specific Move Challenge (Read / Listen / Write / Speak) ---- */
    function startMoveChallenge(moveType) {
      turnCount++;
      var ch = makeV2Challenge(gradeId, moveType, cfg.exSlug, turnCount + (cfg.floor || 0) * 3);
      var deck = wrap.querySelector('#bkowBtlDeck');

      /* ---- FORMAT A: ⚔️ 4-HIT COMBO RAPID MATCH SLASH (Non-MC Action Pairing!) ---- */
      if (ch.format === 'match_combo') {
        var leftItems = shuffle(ch.pairs.map(function (p, i) { return { id: i, txt: p[0] }; }));
        var rightItems = shuffle(ch.pairs.map(function (p, i) { return { id: i, txt: p[1] }; }));
        var selLeft = null, matchedMap = {}, mistakes = 0, matchedCount = 0;

        var drawMatch = function () {
          deck.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">' +
              '<span class="bkow-lvbadge" style="background:#10b981;color:#fff">⚔️ ' + esc(ch.title) + ' (' + matchedCount + '/' + ch.pairs.length + ' 連斬!)</span>' +
              '<button type="button" class="bkow-nchip" id="bkowBackMoves">↩ ' + T('換招', 'Back') + '</button>' +
            '</div>' +
            '<div style="font-size:13px;color:#065f46;font-weight:800;margin-bottom:8px">' +
              esc(T('⚡ 先點左邊英文，再點右邊配對意思——每配啱 1 組即時揮劍連斬！', '⚡ Tap an English word on the left, then its match on the right — every pair triggers an instant combo slash!')) +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
              '<div style="display:grid;gap:7px">' + leftItems.map(function (it) {
                var done = !!matchedMap[it.id];
                var active = selLeft === it.id;
                return '<button type="button" class="bkow-opt" data-ml="' + it.id + '"' + (done ? ' disabled' : '') +
                  ' style="' + (done ? 'opacity:.35;background:#dcfce7;border-color:#10b981' : (active ? 'border-color:#f59e0b;background:#fef3c7;transform:scale(1.02)' : '')) + '">' +
                  (done ? '✅ ' : '🗡️ ') + esc(it.txt) + '</button>';
              }).join('') + '</div>' +
              '<div style="display:grid;gap:7px">' + rightItems.map(function (it) {
                var done = !!matchedMap[it.id];
                return '<button type="button" class="bkow-opt" data-mr="' + it.id + '"' + (done ? ' disabled' : '') +
                  ' style="' + (done ? 'opacity:.35;background:#dcfce7;border-color:#10b981' : '') + '">' +
                  (done ? '✨ ' : '🎯 ') + esc(it.txt) + '</button>';
              }).join('') + '</div>' +
            '</div>';

          deck.querySelector('#bkowBackMoves').onclick = renderMoveMenu;
          deck.querySelectorAll('[data-ml]').forEach(function (b) {
            b.onclick = function () {
              BKSfx.click();
              selLeft = +b.getAttribute('data-ml');
              drawMatch();
            };
          });
          deck.querySelectorAll('[data-mr]').forEach(function (b) {
            b.onclick = function () {
              if (selLeft === null) return;
              var rid = +b.getAttribute('data-mr');
              if (rid === selLeft) {
                matchedMap[rid] = true;
                matchedCount++;
                var matchedWord = ch.pairs[rid][0];
                selLeft = null;
                BKSfx.attack(1.3);
                // Live mini-slash on 3D arena for every pair!
                if (matchedCount < ch.pairs.length) {
                  foeHp = Math.max(1, foeHp - 3);
                  updateBars();
                  if (battleCtrl && battleCtrl.playHeroAttack) {
                    battleCtrl.playHeroAttack({ mult: 1, streak: matchedCount + 1, moveType: 'read', petAssist: false, hpRatio: foeHp / foeMaxHp });
                  }
                  drawMatch();
                } else {
                  resolveTurn(mistakes <= 1, 'read', ch.pairs.map(function (p) { return p[0] + '=' + p[1]; }).join(', '), {
                    axis: 'reading', topic: ch.topic, word: matchedWord
                  });
                }
              } else {
                mistakes++;
                BKSfx.hurt(true);
                b.style.background = '#ffe4e6';
                b.style.borderColor = '#f43f5e';
                if (mistakes >= 3) {
                  resolveTurn(false, 'read', ch.pairs.map(function (p) { return p[0] + ' → ' + p[1]; }).join(' · '), {
                    axis: 'reading', topic: ch.topic
                  });
                }
              }
            };
          });
        };
        drawMatch();
        return;
      }

      /* ---- FORMAT B: ✍️ GRAMMAR FILL-IN TYPING ('am swimming', 'next to', 'must not') ---- */
      if (ch.format === 'grammar_fill') {
        deck.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">' +
            '<span class="bkow-lvbadge" style="background:#fb923c;color:#431407">✍️ 符文寫字破盾 · ' + esc(ch.topic) + '</span>' +
            '<div style="display:flex;gap:6px">' +
              '<button type="button" class="bkow-nchip" id="bkowFillHint">💡 ' + T('字首提示', 'Hint') + '</button>' +
              '<button type="button" class="bkow-nchip" id="bkowBackMoves">↩ ' + T('換招', 'Back') + '</button>' +
            '</div>' +
          '</div>' +
          '<div style="background:#fff7ed;border:2px solid #fdba74;border-radius:15px;padding:12px;margin-bottom:9px">' +
            '<div style="font-size:17px;font-weight:900;color:#431407">' + esc(ch.q) + '</div>' +
            '<div style="font-size:12px;color:#9a3412;font-weight:700;margin-top:4px">✏️ ' + T('請直接打字輸入空格答案（亦可點下方詞素卡輔助輸入）：', 'Type the missing English word(s) below (or tap word chips to assist):') + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<input type="text" id="bkowFillInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(T('在此輸入英文答案，按 Enter 出招…', 'Type English answer & press Enter…')) + '" style="flex:1;min-width:200px;border:2.5px solid #fb923c;border-radius:13px;padding:11px 14px;font-size:17px;font-weight:800;font-family:inherit;outline:none;color:#2b2348">' +
            '<button type="button" class="bkow-go amber" style="width:auto;padding:10px 20px" id="bkowFillGo">🔥 ' + T('詠唱破盾！', 'Cast Strike!') + '</button>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px" id="bkowFillChips">' +
            ch.chips.map(function (cp) {
              return '<button type="button" class="bkow-tile" style="height:36px;font-size:14.5px" data-fchip="' + esc(cp) + '">' + esc(cp) + '</button>';
            }).join('') +
            '<button type="button" class="bkow-nchip" id="bkowFillClr">🧹 ' + T('清空', 'Clear') + '</button>' +
          '</div>';

        var inp = deck.querySelector('#bkowFillInput');
        setTimeout(function () { try { inp.focus(); } catch (e) {} }, 40);
        deck.querySelector('#bkowBackMoves').onclick = renderMoveMenu;
        deck.querySelector('#bkowFillClr').onclick = function () { inp.value = ''; inp.focus(); };
        deck.querySelector('#bkowFillHint').onclick = function () {
          var a = ch.ans;
          inp.placeholder = T('提示：', 'Hint: ') + a.slice(0, Math.min(2, a.length)) + '… (' + a.length + ' chars)';
          if (!inp.value) inp.value = a[0];
          inp.focus();
        };
        deck.querySelectorAll('[data-fchip]').forEach(function (b) {
          b.onclick = function () {
            BKSfx.click();
            var w = b.getAttribute('data-fchip');
            inp.value = (inp.value ? (inp.value.trim() + ' ' + w) : w);
            inp.focus();
          };
        });
        var submitFill = function () {
          var val = String(inp.value || '').trim().replace(/\s+/g, ' ');
          if (!val) return;
          var norm = function (s) {
            return s.toLowerCase().replace(/[’']/g, "'").replace(/[.!?]+$/, '')
              .replace(/\bmustn't\b/g, 'must not').replace(/\bdon't\b/g, 'do not')
              .replace(/\bdoesn't\b/g, 'does not').replace(/\bdidn't\b/g, 'did not')
              .replace(/\bwon't\b/g, 'will not').replace(/\bcan't\b/g, 'cannot').trim();
          };
          var ok = norm(val) === norm(ch.ans);
          resolveTurn(ok, 'write', ch.ans + (ch.tip ? ' （💡 ' + ch.tip + '）' : ''), {
            axis: 'grammar', topic: ch.topic, tip: ch.tip, writtenQ: ch.q, writtenAns: val, modelAns: ch.ans
          });
        };
        deck.querySelector('#bkowFillGo').onclick = submitFill;
        inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); submitFill(); } });
        return;
      }

      /* ---- FORMAT C: 📖 READING SHIELD-BREAK (Write Complete Sentence / Short Answer!) ---- */
      if (ch.format === 'read_write') {
        var isComplete = ch.instr === 'complete';
        var starters = isComplete ? ['There is', 'It is', 'She is', 'He is', 'They are'] : [];
        deck.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">' +
            '<span class="bkow-lvbadge" style="background:#10b981;color:#fff">📖 閱讀破盾寫句 · ' + (isComplete ? T('寫完整英文句', 'Complete Sentence') : T('閱讀短答寫字', 'Reading Fill')) + '</span>' +
            '<button type="button" class="bkow-nchip" id="bkowBackMoves">↩ ' + T('換招', 'Back') + '</button>' +
          '</div>' +
          '<div style="background:#fffbeb;border:2px dashed #f59e0b;border-radius:14px;padding:9px 12px;font-size:13.5px;line-height:1.55;color:#78350f;margin-bottom:8px">📜 ' + esc(ch.passage) + '</div>' +
          '<div style="font-size:15.5px;font-weight:900;color:#2b2348;margin-bottom:6px">❓ ' + esc(ch.q) +
            ' <small style="color:#6d28d9">(' + (isComplete ? T('請以大楷開頭、句號結尾寫完整句子', 'Write a full sentence with capital & period') : T('請從文章搵出正確英文字詞填入', 'Type the key word(s) from the passage')) + ')</small></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<input type="text" id="bkowRwInput" autocomplete="off" spellcheck="false" placeholder="' + esc(isComplete ? 'e.g. ' + (ch.model ? ch.model.split(' ').slice(0, 2).join(' ') + ' …' : 'There is …') : 'Type your answer…') + '" style="flex:1;min-width:220px;border:2.5px solid #10b981;border-radius:13px;padding:11px 14px;font-size:16px;font-weight:800;font-family:inherit;outline:none;color:#2b2348">' +
            '<button type="button" class="bkow-go green" style="width:auto;padding:10px 18px" id="bkowRwGo">⚔️ ' + T('破盾斬擊！', 'Break Shield!') + '</button>' +
          '</div>' +
          (starters.length
            ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px;align-items:center"><span style="font-size:11.5px;color:#64748b;font-weight:800">' + T('句首輔助：', 'Starters:') + '</span>' +
              starters.map(function (st) { return '<button type="button" class="bkow-nchip" data-rwst="' + esc(st) + '">' + esc(st) + ' …</button>'; }).join('') + '</div>'
            : '');

        var rwIn = deck.querySelector('#bkowRwInput');
        setTimeout(function () { try { rwIn.focus(); } catch (e) {} }, 40);
        deck.querySelector('#bkowBackMoves').onclick = renderMoveMenu;
        deck.querySelectorAll('[data-rwst]').forEach(function (b) {
          b.onclick = function () {
            if (!rwIn.value.trim()) rwIn.value = b.getAttribute('data-rwst') + ' ';
            rwIn.focus();
          };
        });
        var submitRw = function () {
          var val = String(rwIn.value || '').trim();
          if (!val) return;
          var low = val.toLowerCase();
          var keysOk = (ch.keys || []).every(function (k) { return low.indexOf(String(k).toLowerCase()) >= 0; });
          if (!ch.keys || !ch.keys.length) keysOk = low === String(ch.model || '').toLowerCase().replace(/[.!?]+$/, '');
          var capOk = !isComplete || (/^[A-Z]/.test(val) && /[.!?]$/.test(val) && val.split(/\s+/).length >= 3);
          var ok = keysOk && capOk;
          var explain = ch.model + (!capOk && keysOk ? T('（記得完整句子要大楷開頭並加句號 . ！）', ' (Remember capital letter & full stop!)') : '');
          resolveTurn(ok, 'read', explain, {
            axis: isComplete ? 'writing' : 'reading',
            topic: isComplete ? '閱讀理解（完整句子作答）' : '閱讀理解（短答擷取）',
            tip: ch.tip,
            writtenQ: ch.q,
            writtenAns: val
          });
        };
        deck.querySelector('#bkowRwGo').onclick = submitRw;
        rwIn.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); submitRw(); } });
        return;
      }

      /* ---- FORMAT D: 🎧 LISTENING AUDIO MISSING-WORD DICTATION ---- */
      if (ch.format === 'listen_dict') {
        deck.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">' +
            '<span class="bkow-lvbadge" style="background:#38bdf8;color:#082f49">🎧 音波聽寫反擊 · 1.5×</span>' +
            '<div style="display:flex;gap:6px">' +
              '<button type="button" class="bkow-nchip" id="bkowLdReplay">🔊 ' + T('重聽讀音', 'Replay') + '</button>' +
              '<button type="button" class="bkow-nchip" id="bkowLdSlow">🐢 ' + T('慢速 0.75×', 'Slow 0.75×') + '</button>' +
              '<button type="button" class="bkow-nchip" id="bkowBackMoves">↩ ' + T('換招', 'Back') + '</button>' +
            '</div>' +
          '</div>' +
          '<div style="background:#e0f2fe;border:2px solid #7dd3fc;border-radius:15px;padding:11px 13px;margin-bottom:9px">' +
            '<div style="font-size:16px;font-weight:900;color:#0c4a6e">' + esc(ch.maskedPrompt) + '</div>' +
            '<div style="font-size:12px;color:#0369a1;font-weight:800;margin-top:4px" id="bkowLdNote">🔊 ' + T('留心聽英文錄音，親手打出空格聽到的英文字（中文意思：' + ch.zh + '）', 'Listen & type the missing spoken word (' + ch.word.length + ' letters)') + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<input type="text" id="bkowLdInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(ch.word[0] + '… (' + ch.word.length + ' letters)') + '" style="flex:1;min-width:190px;border:2.5px solid #38bdf8;border-radius:13px;padding:11px 14px;font-size:17px;font-weight:800;font-family:inherit;outline:none;color:#2b2348">' +
            '<button type="button" class="bkow-go purple" style="width:auto;padding:10px 18px" id="bkowLdGo">🎧 ' + T('音波反擊！', 'Sonic Counter!') + '</button>' +
          '</div>';

        var playLd = function (r) {
          var ok = speakEnglish(ch.audioText, r);
          if (!ok) {
            var nEl = deck.querySelector('#bkowLdNote');
            if (nEl) nEl.textContent = '🔇 ' + T('語音未啟用，提示：', 'Clue: ') + ch.zh + ' (' + ch.word[0] + '___, ' + ch.word.length + ' letters)';
          }
        };
        playLd(0.92);
        var ldIn = deck.querySelector('#bkowLdInput');
        setTimeout(function () { try { ldIn.focus(); } catch (e) {} }, 40);
        deck.querySelector('#bkowBackMoves').onclick = renderMoveMenu;
        deck.querySelector('#bkowLdReplay').onclick = function () { playLd(0.92); };
        deck.querySelector('#bkowLdSlow').onclick = function () { playLd(0.74); };
        var submitLd = function () {
          var val = String(ldIn.value || '').trim().toLowerCase();
          if (!val) return;
          resolveTurn(val === ch.word, 'listen', ch.word + '（' + ch.zh + '）', {
            axis: 'listening', topic: ch.topic, tip: ch.tip, word: ch.word, writtenQ: ch.maskedPrompt, writtenAns: val
          });
        };
        deck.querySelector('#bkowLdGo').onclick = submitLd;
        ldIn.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); submitLd(); } });
        return;
      }

      if (moveType === 'read' || moveType === 'listen') {
        var isListen = moveType === 'listen';
        var passageHtml = ch.passage ? '<div style="background:#fffbeb;border:1.5px dashed #f59e0b;border-radius:12px;padding:8px 11px;font-size:13.5px;margin-bottom:8px;line-height:1.5;color:#78350f">📖 ' + esc(ch.passage) + '</div>' : '';
        var audioBar = isListen
          ? '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">' +
              '<button type="button" class="bkow-go purple" style="width:auto;padding:7px 14px" id="bkowPlayTts">🔊 ' + T('播放英文讀音', 'Play Audio') + '</button>' +
              '<button type="button" class="bkow-nchip" id="bkowSlowTts">🐢 ' + T('慢速重聽 (0.75×)', 'Slow 0.75×') + '</button>' +
              '<span style="font-size:11.5px;color:#0369a1;font-weight:700" id="bkowTtsHint">' + T('已自動播放語音，請留心聆聽！', 'Listening prompt playing…') + '</span>' +
            '</div>'
          : '';

        deck.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
            '<span class="bkow-lvbadge" style="background:' + (isListen ? '#38bdf8;color:#082f49' : '#34d399;color:#064e3b') + '">' +
              (isListen ? '🎧 Listen · 1.2×' : '📖 Read · 1.0×') + '</span>' +
            '<button type="button" class="bkow-nchip" id="bkowBackMoves">↩ ' + T('換招', 'Back') + '</button>' +
          '</div>' +
          passageHtml + audioBar +
          '<div style="font-size:16px;font-weight:900;color:#2b2348;white-space:pre-line">' + esc(ch.q) + '</div>' +
          '<div class="bkow-opts">' + ch.opts.map(function (op) {
            return '<button type="button" class="bkow-opt" data-op="' + esc(op) + '">' + esc(op) + '</button>';
          }).join('') + '</div>';

        deck.querySelector('#bkowBackMoves').onclick = renderMoveMenu;
        if (isListen) {
          var playFn = function (r) {
            var ok = speakEnglish(ch.audioText, r);
            if (!ok) {
              var hEl = deck.querySelector('#bkowTtsHint');
              if (hEl) hEl.textContent = '🔇 ' + T('此裝置未啟用語音合成，提示線索：', 'Audio unavailable — clue: ') + ch.phoneticClue;
            }
          };
          deck.querySelector('#bkowPlayTts').onclick = function () { playFn(0.94); };
          deck.querySelector('#bkowSlowTts').onclick = function () { playFn(0.74); };
          playFn(0.94);
        }

        deck.querySelectorAll('[data-op]').forEach(function (b) {
          b.onclick = function () {
            var pick = b.getAttribute('data-op');
            var right = pick === ch.ans;
            b.style.background = right ? '#dcfce7' : '#ffe4e6';
            b.style.borderColor = right ? '#10b981' : '#f43f5e';
            resolveTurn(right, moveType, ch.ans, { axis: ch.axis || (moveType === 'listen' ? 'listening' : 'reading'), topic: ch.topic || '' });
          };
        });
        return;
      }

      if (moveType === 'write') {
        var typed = []; // array of { ch, tileIdx }
        var targetW = ch.word;

        deck.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">' +
            '<span class="bkow-lvbadge" style="background:#fb923c;color:#431407">✍️ Write · 1.6× CRIT!</span>' +
            '<div style="display:flex;gap:6px">' +
              '<button type="button" class="bkow-nchip" id="bkowWriteListen">🔊 ' + T('聽讀音提示', 'Hear Word') + '</button>' +
              '<button type="button" class="bkow-nchip" id="bkowWriteHint">💡 ' + T('提示 1 字母', '1-Letter Hint') + '</button>' +
              '<button type="button" class="bkow-nchip" id="bkowBackMoves">↩ ' + T('換招', 'Back') + '</button>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:15px;font-weight:900;color:#7c2d12;text-align:center">' + esc(ch.clue) + '</div>' +
          '<div class="bkow-slots" id="bkowSlots"></div>' +
          '<div class="bkow-tiles" id="bkowTiles"></div>' +
          '<div style="display:flex;gap:8px;justify-content:center;margin-top:8px">' +
            '<button type="button" class="bkow-nchip" id="bkowBksp">⌫ ' + T('退格', 'Backspace') + '</button>' +
            '<button type="button" class="bkow-go amber" style="max-width:220px" id="bkowSubmitSpell">🔥 ' + T('發動串字暴擊！', 'Cast Spell Strike!') + '</button>' +
          '</div>';

        var slotsEl = deck.querySelector('#bkowSlots');
        var tilesEl = deck.querySelector('#bkowTiles');

        var redrawSpell = function () {
          var sHtml = '';
          for (var si = 0; si < targetW.length; si++) {
            var item = typed[si];
            sHtml += '<div class="bkow-slot' + (item ? ' filled' : '') + '" data-sidx="' + si + '">' + (item ? esc(item.ch.toUpperCase()) : '') + '</div>';
          }
          slotsEl.innerHTML = sHtml;
          var usedMap = {};
          typed.forEach(function (it) { if (it.tileIdx >= 0) usedMap[it.tileIdx] = true; });
          tilesEl.innerHTML = ch.tiles.map(function (lt, ti) {
            return '<button type="button" class="bkow-tile" data-tidx="' + ti + '"' + (usedMap[ti] ? ' disabled' : '') + '>' + esc(lt.toUpperCase()) + '</button>';
          }).join('');
          tilesEl.querySelectorAll('[data-tidx]').forEach(function (tb) {
            tb.onclick = function () {
              if (typed.length >= targetW.length) return;
              var ti = +tb.getAttribute('data-tidx');
              BKSfx.click();
              typed.push({ ch: ch.tiles[ti], tileIdx: ti });
              redrawSpell();
            };
          });
          slotsEl.querySelectorAll('[data-sidx]').forEach(function (sb) {
            sb.onclick = function () {
              var idx = +sb.getAttribute('data-sidx');
              if (idx < typed.length) { typed.splice(idx, 1); redrawSpell(); }
            };
          });
        };
        redrawSpell();

        var submitSpell = function () {
          var wordNow = typed.map(function (x) { return x.ch; }).join('').toLowerCase();
          if (!wordNow.length) return;
          resolveTurn(wordNow === targetW, 'write', targetW, { axis: 'spelling', topic: '拼寫（串字大師）', word: targetW, writtenQ: ch.clue, writtenAns: wordNow });
        };

        deck.querySelector('#bkowBackMoves').onclick = renderMoveMenu;
        deck.querySelector('#bkowWriteListen').onclick = function () { speakEnglish(targetW, 0.88); };
        deck.querySelector('#bkowBksp').onclick = function () { typed.pop(); redrawSpell(); };
        deck.querySelector('#bkowSubmitSpell').onclick = submitSpell;
        deck.querySelector('#bkowWriteHint').onclick = function () {
          // Align prefix and reveal next correct letter
          while (typed.length && typed[typed.length - 1].ch.toLowerCase() !== targetW[typed.length - 1]) typed.pop();
          if (typed.length < targetW.length) {
            var want = targetW[typed.length];
            var usedMap = {};
            typed.forEach(function (it) { if (it.tileIdx >= 0) usedMap[it.tileIdx] = true; });
            var foundIdx = -1;
            for (var k = 0; k < ch.tiles.length; k++) {
              if (!usedMap[k] && ch.tiles[k].toLowerCase() === want) { foundIdx = k; break; }
            }
            typed.push({ ch: want, tileIdx: foundIdx });
            redrawSpell();
          }
        };

        keyHandler = function (ev) {
          if (ev.key === 'Backspace') { ev.preventDefault(); typed.pop(); redrawSpell(); }
          else if (ev.key === 'Enter') { ev.preventDefault(); submitSpell(); }
          else if (/^[a-zA-Z]$/.test(ev.key) && typed.length < targetW.length) {
            var low = ev.key.toLowerCase();
            var usedMap = {};
            typed.forEach(function (it) { if (it.tileIdx >= 0) usedMap[it.tileIdx] = true; });
            var matchIdx = -1;
            for (var k = 0; k < ch.tiles.length; k++) {
              if (!usedMap[k] && ch.tiles[k].toLowerCase() === low) { matchIdx = k; break; }
            }
            typed.push({ ch: low, tileIdx: matchIdx });
            redrawSpell();
          }
        };
        global.addEventListener('keydown', keyHandler);
        return;
      }

      // moveType === 'speak' (with Parent/Student Microphone Privacy Consent & No-Mic Shadow Mode!)
      var micPref = '';
      try { micPref = localStorage.getItem('bkow_mic_consent_v1') || ''; } catch (e) {}
      var SR = global.SpeechRecognition || global.webkitSpeechRecognition;

      function renderMicPrivacyPrompt() {
        deck.innerHTML =
          '<div style="background:#faf5ff;border:2px solid #c084fc;border-radius:16px;padding:12px">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
              '<b style="font-size:15.5px;color:#581c87">🛡️ ' + T('口語大招 · 家長及學生語音私隱提示', 'Speak Move · Parent & Student Voice Privacy Notice') + '</b>' +
              '<button type="button" class="bkow-nchip" id="bkowBackMoves">↩ ' + T('返回', 'Back') + '</button>' +
            '</div>' +
            '<p style="font-size:13px;color:#3b1d78;line-height:1.5;margin:4px 0 10px">' +
              esc(T('啟用麥克風讀英文時，瀏覽器內置語音辨識（Web Speech API）可能會將短暫語音傳送至瀏覽器廠商（如 Google／Apple）伺服器作即時文字辨識；本站絕不會儲存戰鬥錄音。你亦隨時可選用「免開咪跟讀重組模式」，同樣可發動 2.0× 口語超暴擊！',
                    'When using the microphone, your browser\'s built-in Web Speech API may send short audio to the browser vendor (e.g. Google/Apple) for live transcription. Battle audio is never stored by this site. You can also choose No-Mic Shadow Mode anytime for the same 2.0× damage!')) +
            '</p>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              (SR ? '<button type="button" class="bkow-go purple" style="flex:1" id="bkowAllowMic">🎤 ' + T('同意並開咪讀英文', 'Allow Microphone Mode') + '</button>' : '') +
              '<button type="button" class="bkow-go green" style="flex:1" id="bkowUseShadow">🔇 ' + T('使用免開咪跟讀重組模式', 'Use No-Mic Shadow Mode') + '</button>' +
            '</div>' +
          '</div>';
        deck.querySelector('#bkowBackMoves').onclick = renderMoveMenu;
        var al = deck.querySelector('#bkowAllowMic');
        if (al) al.onclick = function () {
          try { localStorage.setItem('bkow_mic_consent_v1', 'mic'); } catch (e) {}
          micPref = 'mic';
          renderSpeakChallenge();
        };
        deck.querySelector('#bkowUseShadow').onclick = function () {
          try { localStorage.setItem('bkow_mic_consent_v1', 'shadow'); } catch (e) {}
          micPref = 'shadow';
          renderSpeakChallenge();
        };
      }

      function renderSpeakChallenge() {
        var useLiveMic = micPref === 'mic' && !!SR;
        if (useLiveMic) {
          deck.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">' +
              '<span class="bkow-lvbadge" style="background:#c084fc;color:#2e1065">🎤 Speak (Mic) · 2.0× MEGA CRIT!</span>' +
              '<div style="display:flex;gap:6px">' +
                '<button type="button" class="bkow-nchip" id="bkowSwitchShadow">🔇 ' + T('轉免開咪模式', 'No-Mic Mode') + '</button>' +
                '<button type="button" class="bkow-nchip" id="bkowBackMoves">↩ ' + T('換招', 'Back') + '</button>' +
              '</div>' +
            '</div>' +
            '<div style="text-align:center;padding:8px;background:#faf5ff;border:2px solid #e9d5ff;border-radius:16px">' +
              '<div style="font-size:12.5px;color:#6d28d9;font-weight:800">' + esc(ch.meaning) + '</div>' +
              '<div style="font-size:21px;font-weight:900;color:#2e1065;margin:6px 0">"' + esc(ch.targetText) + '"</div>' +
              '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px">' +
                '<button type="button" class="bkow-nchip" id="bkowSpkModel">🔊 ' + T('先聽示範發音', 'Listen First') + '</button>' +
                '<button type="button" class="bkow-go purple" style="max-width:240px" id="bkowSpkRec">🎙️ ' + T('按此開口讀英文！', 'Tap & Speak Aloud!') + '</button>' +
              '</div>' +
              '<div id="bkowSpkLive" style="font-size:13px;color:#4c1d95;font-weight:800;margin-top:8px;min-height:20px"></div>' +
            '</div>';

          deck.querySelector('#bkowBackMoves').onclick = renderMoveMenu;
          deck.querySelector('#bkowSpkModel').onclick = function () { speakEnglish(ch.targetText, 0.9); };
          deck.querySelector('#bkowSwitchShadow').onclick = function () {
            stopSpeechAndMic();
            micPref = 'shadow';
            try { localStorage.setItem('bkow_mic_consent_v1', 'shadow'); } catch (e) {}
            renderSpeakChallenge();
          };
          deck.querySelector('#bkowSpkRec').onclick = function () {
            var btn = deck.querySelector('#bkowSpkRec');
            var liveEl = deck.querySelector('#bkowSpkLive');
            if (activeRecog) { try { activeRecog.stop(); } catch (e) {} return; }
            try {
              var rec = new SR();
              activeRecog = rec;
              rec.lang = 'en-GB';
              rec.interimResults = true;
              rec.continuous = false;
              var heard = '';
              btn.textContent = '🔴 ' + T('聆聽中… 請讀出句子（再按結束）', 'Listening… Speak now!');
              liveEl.textContent = '🎙️ …';
              rec.onresult = function (e) {
                var txt = '';
                for (var ri = 0; ri < e.results.length; ri++) txt += e.results[ri][0].transcript + ' ';
                heard = txt.trim();
                liveEl.textContent = '🗣️ "' + heard + '"';
              };
              rec.onerror = function (err) {
                activeRecog = null;
                liveEl.textContent = '⚠️ ' + T('收音受阻（' + (err && err.error ? err.error : 'mic') + '），可再試或按右上轉「免開咪模式」！', 'Mic unavailable — retry or tap No-Mic Mode!');
                btn.textContent = '🎙️ ' + T('再試開咪讀英文', 'Retry Microphone');
              };
              rec.onend = function () {
                activeRecog = null;
                if (!heard) {
                  btn.textContent = '🎙️ ' + T('未聽到聲音，請再按讀一次', 'Nothing heard — tap to try again');
                  return;
                }
                var norm = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean); };
                var refW = norm(ch.targetText), spkW = norm(heard);
                var hit = 0;
                refW.forEach(function (w) {
                  if (spkW.indexOf(w) >= 0 || heard.toLowerCase().indexOf(w.slice(0, Math.max(3, w.length - 1))) >= 0) hit++;
                });
                var ratio = refW.length ? (hit / refW.length) : 0;
                resolveTurn(ratio >= 0.5, 'speak', ch.targetText, { axis: 'speaking', topic: '口語真咪朗讀', writtenQ: 'Speak Aloud', writtenAns: heard });
              };
              rec.start();
            } catch (e) {
              micPref = 'shadow';
              renderSpeakChallenge();
            }
          };
          return;
        }

        // No-Mic Shadow-Speak & Word/Syllable Order Assembly Mode
        var picked = [];
        deck.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">' +
            '<span class="bkow-lvbadge" style="background:#c084fc;color:#2e1065">🎤 Speak (Shadow) · 2.0× MEGA CRIT!</span>' +
            '<div style="display:flex;gap:6px">' +
              (SR ? '<button type="button" class="bkow-nchip" id="bkowSwitchMic">🎙️ ' + T('改用真咪辨識', 'Use Live Mic') + '</button>' : '') +
              '<button type="button" class="bkow-nchip" id="bkowSpkPlay">🔊 ' + T('重聽跟讀', 'Replay Voice') + '</button>' +
              '<button type="button" class="bkow-nchip" id="bkowBackMoves">↩ ' + T('換招', 'Back') + '</button>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:13.5px;font-weight:800;color:#581c87;text-align:center">' +
            esc(T('🔊 先聽英文示範並開口細聲跟讀一次，再按讀音順序點擊字卡發動龍語大招！', '🔊 Listen & shadow-read aloud, then tap the spoken parts in order!')) +
            '<div style="font-size:12px;color:#059669;margin-top:2px">' + esc(ch.meaning) + '</div>' +
          '</div>' +
          '<div id="bkowShadTarget" style="min-height:46px;background:#faf5ff;border:2px dashed #c084fc;border-radius:14px;padding:8px;margin:8px 0;display:flex;gap:7px;flex-wrap:wrap;justify-content:center;align-items:center"></div>' +
          '<div id="bkowShadPool" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0"></div>';

        speakEnglish(ch.targetText, 0.9);
        deck.querySelector('#bkowBackMoves').onclick = renderMoveMenu;
        deck.querySelector('#bkowSpkPlay').onclick = function () { speakEnglish(ch.targetText, 0.88); };
        var swMic = deck.querySelector('#bkowSwitchMic');
        if (swMic) swMic.onclick = function () { renderMicPrivacyPrompt(); };

        var drawShadow = function () {
          var tBox = deck.querySelector('#bkowShadTarget');
          var pBox = deck.querySelector('#bkowShadPool');
          var usedIds = {};
          picked.forEach(function (p) { usedIds[p.id] = true; });
          tBox.innerHTML = picked.length
            ? picked.map(function (p, idx) {
                return '<button type="button" class="bkow-tile" style="border-color:#a855f7;color:#4c1d95" data-rem="' + idx + '">' + esc(p.t) + '</button>';
              }).join('')
            : '<span style="font-size:12.5px;color:#9333ea;font-weight:700">' + T('按順序點擊下方字卡…', 'Tap words below in spoken order…') + '</span>';

          pBox.innerHTML = ch.shuffledChunks.map(function (item) {
            return '<button type="button" class="bkow-tile" data-cid="' + item.id + '"' + (usedIds[item.id] ? ' disabled' : '') + '>' + esc(item.t) + '</button>';
          }).join('');

          tBox.querySelectorAll('[data-rem]').forEach(function (b) {
            b.onclick = function () { picked.splice(+b.getAttribute('data-rem'), 1); drawShadow(); };
          });
          pBox.querySelectorAll('[data-cid]').forEach(function (b) {
            b.onclick = function () {
              var cid = +b.getAttribute('data-cid');
              var obj = ch.shuffledChunks.filter(function (x) { return x.id === cid; })[0];
              if (!obj) return;
              BKSfx.click();
              picked.push(obj);
              drawShadow();
              if (picked.length === ch.chunks.length) {
                var joined = picked.map(function (x) { return x.t; }).join(' ');
                var expected = ch.chunks.join(' ');
                resolveTurn(joined.toLowerCase() === expected.toLowerCase(), 'speak', ch.targetText, { axis: 'speaking', topic: '口語跟讀組句', writtenQ: 'Shadow Speak', writtenAns: joined });
              }
            };
          });
        };
        drawShadow();
      }

      if (!micPref) renderMicPrivacyPrompt();
      else renderSpeakChallenge();
    }

    renderMoveMenu();
  }

  function openWildEncounter(gradeId, forcedSp, onComplete) {
    var g = gradeId || 'P1';
    var PETS = (global.BKQuest && global.BKQuest.PETS) || {};
    var reg = REGION_NAMES[g] || REGION_NAMES.P1;
    var pool = reg[3].concat(['slime', 'snail', 'fox', 'beetle', 'owl', 'wolf']);
    var sp = (forcedSp && PETS[forcedSp] && PETS[forcedSp].wild) ? forcedSp : pool[Math.floor(Math.random() * pool.length)];
    if (!PETS[sp]) sp = 'slime';
    var meta = PETS[sp];
    openBattle({
      mode: 'wild',
      gradeId: g,
      sp: sp,
      mob: meta.mob || '🟢',
      foeZh: meta.zh,
      foeEn: meta.en,
      maxHp: 32,
      onComplete: onComplete
    });
  }

  /* =====================================================================
   * PRIORITY 5A: ADVENTURER'S GUILD HOMEWORK COMMISSIONS BOARD (Photo 7!)
   * ===================================================================== */
  function ensureHomeworkStore(cb) {
    if (global.BKHomework) { cb(global.BKHomework); return; }
    var sc = document.createElement('script');
    sc.src = OW_BASE + 'homework-store.js';
    sc.onload = function () { cb(global.BKHomework || null); };
    sc.onerror = function () { cb(null); };
    (document.head || document.body).appendChild(sc);
  }

  function openGuildCommissions(gradeId) {
    injectCss();
    BKSfx.click();
    var g = gradeId || 'P1';
    var wrap = document.createElement('div');
    wrap.className = 'bkow-modal';
    wrap.setAttribute('data-notr', '1');
    wrap.innerHTML =
      '<div class="bkow-mcard" style="background:linear-gradient(160deg,#fffbeb,#fef3c7);border-color:#d97706">' +
        '<div class="bkow-mhead">' +
          '<h3>📜 ' + T('冒險者公會 · 功課委託與主線任務板', 'Adventurer\'s Guild · Commissions & Main Quests') + ' <span class="bkow-lvbadge">' + esc(g) + '</span></h3>' +
          '<button type="button" class="bkow-close">×</button>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
          '<button type="button" class="bkow-go purple" style="width:auto;padding:8px 15px" id="bkowGuildOpenRpg">⚔️ ' + T('開啟 7 關主線轉職試煉（職業樹）', 'Open 7-Stage Class Trial & Skill Tree') + '</button>' +
          '<a class="bkow-go green" style="width:auto;padding:8px 15px" href="homework.html">📚 ' + T('前往完整功課中心提交／錄音', 'Go to Full Homework Center') + '</a>' +
        '</div>' +
        '<div id="bkowGuildBody" style="padding:14px;text-align:center;font-weight:800;color:#78350f">⏳ ' + T('正在載入公會委託卷軸…', 'Loading Guild Commissions…') + '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.querySelector('.bkow-close').onclick = function () { wrap.remove(); };
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
    wrap.querySelector('#bkowGuildOpenRpg').onclick = function () {
      wrap.remove();
      if (global.BKQuest) global.BKQuest.open('quest', g);
    };

    ensureHomeworkStore(function (HW) {
      var body = wrap.querySelector('#bkowGuildBody');
      if (!HW || !document.body.contains(body)) {
        if (body) body.textContent = T('無法載入委託資料，請直接按上方按鈕進入功課中心。', 'Please open Homework Center above.');
        return;
      }
      var stuName = '';
      try { stuName = localStorage.getItem('bkmode_name_v1') || ''; } catch (e) {}

      Promise.all([
        HW.listAssignments({ grade: g }).catch(function () { return []; }),
        HW.listSubmissions(stuName ? { studentName: stuName } : {}).catch(function () { return []; })
      ]).then(function (res) {
        var assigns = (res[0] || []).filter(function (a) { return !a.grade || a.grade.toUpperCase() === g.toUpperCase(); });
        var subs = res[1] || [];
        var subMap = {};
        subs.forEach(function (s) {
          var clean = HW.sanitizeForStudent ? HW.sanitizeForStudent(s) : s;
          if (clean && clean.assignmentId) subMap[clean.assignmentId] = clean;
        });

        if (!assigns.length) {
          body.innerHTML = '<div class="bkow-parchment">' + T('此年級暫無委託，請切換年級或前往功課中心查看。', 'No commissions for this grade yet.') + '</div>';
          return;
        }
        var selIdx = 0;

        function renderBoard() {
          var P = global.BKQuest ? global.BKQuest.data() : null;
          var claimed = (P && P.claimedHw) ? P.claimedHw : {};
          var curA = assigns[selIdx] || assigns[0];
          var curSub = subMap[curA.assignmentId] || null;
          var status = curSub ? curSub.status : 'not_submitted';
          var isClaimed = !!claimed[curA.assignmentId];
          var typeIcons = { writing: '✍️', listening: '🎧', speaking: '🎤' };

          body.style.textAlign = 'left';
          body.style.padding = '0';
          body.innerHTML =
            '<div class="bkow-guild-grid">' +
              '<div>' +
                '<div style="font-size:12.5px;font-weight:900;color:#78350f;margin-bottom:6px">📋 ' + T('選擇公會委託（老師批改發佈後即可領取星晶賞金！）：', 'Select a Guild Commission (claim bounty after teacher marking!):') + '</div>' +
                assigns.map(function (a, idx) {
                  var sb = subMap[a.assignmentId];
                  var st = sb ? sb.status : 'not_submitted';
                  var cl = !!claimed[a.assignmentId];
                  var badge = cl ? ('✅ ' + T('已領賞', 'Claimed'))
                    : (st === 'released' ? ('🎁 ' + T('可領賞！', 'Bounty Ready!'))
                    : (st === 'submitted' ? ('⏳ ' + T('待老師批改', 'In Review'))
                    : ('📋 ' + T('待接委託', 'Open'))));
                  return '<button type="button" class="bkow-comm-item' + (idx === selIdx ? ' on' : '') + '" data-cidx="' + idx + '">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
                      '<b style="font-size:14px;color:#451a03">' + (typeIcons[a.type] || '📜') + ' ' + esc(T(a.titleZh || a.title, a.title)) + '</b>' +
                      '<span class="bkow-drop">' + badge + '</span>' +
                    '</div>' +
                    '<div style="font-size:11.5px;color:#92400e;margin-top:3px">' + esc(T(a.subtitleZh || a.subtitle || '', a.subtitle || '')) + '</div>' +
                  '</button>';
                }).join('') +
              '</div>' +
              '<div class="bkow-parchment">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">' +
                  '<span class="bkow-lvbadge">' + (typeIcons[curA.type] || '📜') + ' ' + esc(String(curA.type || 'quest').toUpperCase()) + ' COMMISSION</span>' +
                  '<span style="font-size:12px;font-weight:800;color:#92400e">' + T('發佈導師：', 'Guild Master: ') + esc(curA.createdBy || '吳SIR') + '</span>' +
                '</div>' +
                '<h4 style="font-size:19px;margin:8px 0 4px;color:#451a03">' + esc(T(curA.titleZh || curA.title, curA.title)) + '</h4>' +
                '<div style="font-size:12.5px;font-weight:800;color:#b45309;margin-bottom:8px">' + esc(T(curA.subtitleZh || curA.subtitle || '', curA.subtitle || '')) + '</div>' +
                '<div style="background:rgba(255,255,255,.72);border:1.5px dashed #d97706;border-radius:14px;padding:10px 12px;font-size:13.5px;line-height:1.55;margin-bottom:10px">' +
                  esc(T(curA.promptZh || curA.promptEn || '', curA.promptEn || curA.promptZh || '')) +
                '</div>' +
                '<div style="font-size:12.5px;font-weight:900;color:#78350f;margin-bottom:6px">🎁 ' + T('完成並經老師批改發佈賞金：', 'Guild Bounty (after teacher marking):') + '</div>' +
                '<div class="bkow-drops" style="margin-bottom:12px">' +
                  '<span class="bkow-drop">✨ +45 XP</span>' +
                  '<span class="bkow-drop">🪙 +35 金幣</span>' +
                  '<span class="bkow-drop">🔮 +1 共鳴星晶</span>' +
                  '<span class="bkow-drop">🍎 +1 蘋果</span>' +
                  '<span class="bkow-drop">🐾 +30 拍檔 XP</span>' +
                '</div>' +
                (status === 'released' && curSub && curSub.releasedFeedback
                  ? '<div style="background:#ecfdf5;border:2px solid #34d399;border-radius:14px;padding:10px;margin-bottom:10px;color:#064e3b;font-size:13px">' +
                      '<b>🧑‍🏫 ' + T('老師批改評分：', 'Teacher Score: ') + (curSub.releasedFeedback.totalScore != null ? (curSub.releasedFeedback.totalScore + ' / ' + (curA.maxScore || 40)) : T('已批改', 'Marked')) + '</b>' +
                      (curSub.releasedFeedback.overallComment ? '<div style="margin-top:4px">' + esc(curSub.releasedFeedback.overallComment) + '</div>' : '') +
                    '</div>'
                  : '') +
                (status === 'released' && !isClaimed
                  ? '<button type="button" class="bkow-go green" id="bkowClaimHwBtn" style="font-size:15.5px;padding:12px">🎁 ' + T('老師已批改！立即領取公會賞金！', 'Teacher Marked! Claim Guild Bounty!') + '</button>'
                  : (isClaimed
                      ? '<div style="text-align:center;padding:10px;background:#dcfce7;border-radius:12px;color:#065f46;font-weight:900">✅ ' + T('已領取此委託賞金！', 'Guild Bounty Claimed!') + '</div>'
                      : '<a class="bkow-go amber" href="homework.html">✍️ ' + (status === 'submitted' ? T('已提交（等待老師批改）· 查看功課', 'Submitted (Awaiting Marking) · View') : T('接受委託 · 前往功課中心作答', 'Accept Commission · Open Homework')) + '</a>')) +
              '</div>' +
            '</div>';

          body.querySelectorAll('[data-cidx]').forEach(function (b) {
            b.onclick = function () { BKSfx.click(); selIdx = +b.getAttribute('data-cidx'); renderBoard(); };
          });
          var claimBtn = body.querySelector('#bkowClaimHwBtn');
          if (claimBtn) {
            claimBtn.onclick = function () {
              if (!global.BKQuest) return;
              if (!global.BKQuest.data()) global.BKQuest.quickAdopt('dragon');
              global.BKQuest.commit(function (d) {
                d.claimedHw = d.claimedHw || {};
                d.claimedHw[curA.assignmentId] = Date.now();
              });
              var winRes = global.BKQuest.recordBattleWin({
                xp: 45, coins: 35, petXp: 30, food: 1, crystals: 1, rightInc: 3
              });
              BKSfx.win();
              renderBoard();
              if (winRes && winRes.evolved) openEvolutionCelebration(winRes);
            };
          }
        }
        renderBoard();
      });
    });
  }

  /* =====================================================================
   * PRIORITY 5B: 3-FLOOR 3D EXERCISE CAVE DUNGEONS (28 Graded Exercises!)
   * ===================================================================== */
  function startDungeonFloor(gradeId, exSlug, exTitle, floor, onComplete) {
    var FLOOR_MOBS = [
      { sp: 'slime',  mob: '🟢', zh: '地下城第 1 層 · 史萊姆守衛', en: 'Floor 1 · Dungeon Slime', hp: 28 },
      { sp: 'beetle', mob: '🪲', zh: '地下城第 2 層 · 紫晶甲蟲衛兵', en: 'Floor 2 · Amethyst Beetle', hp: 38 },
      { sp: 'wolf',   mob: '🐺', zh: '地下城最深層 · 寶箱守護頭目', en: 'Floor 3 · Treasure Boss', hp: 50 }
    ];
    var fm = FLOOR_MOBS[Math.min(2, Math.max(0, (floor || 1) - 1))];
    openBattle({
      mode: 'dungeon',
      gradeId: gradeId,
      exSlug: exSlug,
      exTitle: exTitle,
      floor: floor || 1,
      maxFloor: 3,
      sp: fm.sp,
      mob: fm.mob,
      foeZh: fm.zh,
      foeEn: fm.en,
      maxHp: fm.hp,
      onComplete: onComplete
    });
  }

  function openExerciseDungeons(gradeId, onUpdate) {
    if (!global.BKQuest) return;
    injectCss();
    BKSfx.click();
    var g = gradeId || 'P1';
    var exs = (global.BKQuest.GRADE_EXERCISES && global.BKQuest.GRADE_EXERCISES[g]) || [];
    var P = global.BKQuest.data();
    var dClears = (P && P.dungeonClears) ? P.dungeonClears : {};

    var wrap = document.createElement('div');
    wrap.className = 'bkow-modal';
    wrap.setAttribute('data-notr', '1');
    wrap.innerHTML =
      '<div class="bkow-mcard">' +
        '<div class="bkow-mhead">' +
          '<h3>🕳️ ' + T(g + ' 試煉地下城洞穴 · 3 層怪獸練習塔', g + ' 3D Exercise Cave Dungeons · 3-Floor Monster Trial') + '</h3>' +
          '<button type="button" class="bkow-close">×</button>' +
        '</div>' +
        '<p style="font-size:13.5px;color:#5c5480;margin:0 0 12px;font-weight:700">' +
          esc(T('每個練習都化身為 3 層 3D 怪獸地下城！怪獸會直接用該份練習的生字、文法及閱讀題目同你對戰；你亦隨時可開啟原版完整練習頁。',
                'Every exercise is a 3-floor 3D monster dungeon powered by that exercise\'s exact vocabulary, grammar, and reading questions — or open the classic worksheet page anytime!')) +
        '</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px" id="bkowDungGrid"></div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.querySelector('.bkow-close').onclick = function () { wrap.remove(); };
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });

    var grid = wrap.querySelector('#bkowDungGrid');
    grid.innerHTML = exs.map(function (ex, idx) {
      var slug = ex[0], title = ex[1], href = ex[2], recKey = ex[3];
      var clearedFloor = dClears[slug] || 0;
      var classic = global.BKQuest.readExProgress ? global.BKQuest.readExProgress(recKey) : { stars: 0, done: 0 };
      var wordSample = (EX_BANK[slug] && EX_BANK[slug].w) ? EX_BANK[slug].w.slice(0, 4).map(function (w) { return w[0]; }).join(', ') : '';
      return '<div style="background:#fff;border:2.5px solid ' + (clearedFloor >= 3 ? '#34d399' : '#d8ccff') + ';border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 6px 0 #ede9fe">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<b style="font-size:16.5px;color:#2b2348">' + (/exam/i.test(slug) ? '🏆 ' : '🕳️ ') + esc(title) + '</b>' +
          '<span class="bkow-lvbadge" style="background:' + (clearedFloor >= 3 ? '#10b981;color:#fff' : '#ede9fe;color:#5b21b6') + '">' +
            T('第 ' + clearedFloor + '/3 層', 'Floor ' + clearedFloor + '/3') +
          '</span>' +
        '</div>' +
        (wordSample ? '<div style="font-size:12px;color:#6d28d9;font-weight:800">🔤 ' + T('題庫詞彙：', 'Words: ') + esc(wordSample) + '…</div>' : '') +
        '<div class="bkow-drops" style="margin:0">' +
          '<span class="bkow-drop">⚔️ 3 層怪獸戰</span>' +
          '<span class="bkow-drop">🪙 金幣 + XP</span>' +
          (classic.stars > 0 ? '<span class="bkow-drop">⭐ 原版 ' + classic.stars + ' 星</span>' : '') +
        '</div>' +
        '<div style="display:flex;gap:7px;margin-top:auto;padding-top:6px">' +
          '<button type="button" class="bkow-go purple" style="flex:1.25;font-size:13px;padding:9px" data-dslug="' + esc(slug) + '" data-dtitle="' + esc(title) + '" data-dfl="' + Math.min(3, clearedFloor + 1) + '">' +
            '⚔️ ' + (clearedFloor >= 3 ? T('重戰 3D 地下城', 'Replay 3D Dungeon') : T('挑戰第 ' + (clearedFloor + 1) + ' 層', 'Enter Floor ' + (clearedFloor + 1))) +
          '</button>' +
          '<a class="bkow-go green" style="flex:1;font-size:12.5px;padding:9px" href="' + esc(href) + '">📘 ' + T('原版練習', 'Classic Page') + '</a>' +
        '</div>' +
      '</div>';
    }).join('');

    grid.querySelectorAll('[data-dslug]').forEach(function (b) {
      b.onclick = function () {
        var slug = b.getAttribute('data-dslug');
        var title = b.getAttribute('data-dtitle');
        var fl = +b.getAttribute('data-dfl') || 1;
        if (fl > 3) fl = 1;
        wrap.remove();
        startDungeonFloor(g, slug, title, fl, onUpdate);
      };
    });
  }

  /* =====================================================================
   * MAGIC TOWER: LISTENING & SPEAKING SANCTUARY MODAL
   * ===================================================================== */
  function openMagicTowerModal(gradeId) {
    injectCss();
    BKSfx.click();
    var wrap = document.createElement('div');
    wrap.className = 'bkow-modal';
    wrap.setAttribute('data-notr', '1');
    wrap.innerHTML =
      '<div class="bkow-mcard" style="max-width:560px">' +
        '<div class="bkow-mhead">' +
          '<h3>🔮 ' + T('魔法語音塔 · 聽力與口語聖殿', 'Magic Voice Tower · Listening & Speaking') + '</h3>' +
          '<button type="button" class="bkow-close">×</button>' +
        '</div>' +
        '<p style="font-size:13.5px;color:#5c5480;margin:0 0 14px;font-weight:700">' +
          esc(T('在魔法塔內可以立即同魔法守護梟進行一場 3D 聽力／口語實戰特訓，或進入全級聽力與口語專區！',
                'Train your ears and voice in a live 3D Magic Owl duel, or visit the dedicated graded Listening & Speaking studios!')) +
        '</p>' +
        '<div style="display:grid;gap:10px">' +
          '<button type="button" class="bkow-go purple" id="bkowTowerDuel" style="padding:12px;font-size:15px">🦉 ' + T('即場挑戰：魔法語音守護梟（3D 四招對戰）', 'Instant 3D Duel: Magic Voice Owl') + '</button>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
            '<a class="bkow-go green" href="listening.html" style="padding:12px">🎧 ' + T('進入聽力練習室', 'Listening Studio') + '</a>' +
            '<a class="bkow-go amber" href="speaking.html" style="padding:12px">🎤 ' + T('進入口語練習室', 'Speaking Studio') + '</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.querySelector('.bkow-close').onclick = function () { wrap.remove(); };
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
    wrap.querySelector('#bkowTowerDuel').onclick = function () {
      wrap.remove();
      openBattle({
        mode: 'wild',
        gradeId: gradeId || 'P1',
        sp: 'owl',
        mob: '🦉',
        foeZh: '魔法語音守護梟',
        foeEn: 'Magic Voice Owl',
        maxHp: 34
      });
    };
  }

  /* =====================================================================
   * 3D MULTI-STAGE EVOLUTION RUNWAY & 12-COMPANION DEX MODAL
   * ===================================================================== */
  function openEvolutionDex(initialSp) {
    if (!global.BKQuest || !global.BKQuest3D) return;
    injectCss();
    BKSfx.click();
    var P = global.BKQuest.data();
    var PETS = global.BKQuest.PETS;
    var selSp = initialSp || (P && P.pet ? P.pet.sp : 'dragon');
    var runwayCleanup = null;

    var wrap = document.createElement('div');
    wrap.className = 'bkow-modal';
    wrap.setAttribute('data-notr', '1');
    wrap.innerHTML = '<div class="bkow-mcard">' +
      '<div class="bkow-mhead"><h3>📖 ' + T('星靈拍檔圖鑑 × 3D 四階進化台', 'Star Companion Dex × 3D Evolution Stage') + '</h3>' +
      '<button type="button" class="bkow-close">×</button></div>' +
      '<div class="bkow-dex-layout"><div class="bkow-dex-list" id="bkowDexList"></div><div id="bkowDexDetail"></div></div></div>';
    document.body.appendChild(wrap);

    function close() {
      if (runwayCleanup) runwayCleanup();
      wrap.remove();
    }
    wrap.querySelector('.bkow-close').onclick = close;
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });

    function mountRunway3D(host, sp, unlockedStage) {
      if (runwayCleanup) { runwayCleanup(); runwayCleanup = null; }
      global.BKQuest3D.loadThree().then(function (THREE) {
        if (!document.body.contains(host)) return;
        var w = host.clientWidth || 460, h = host.clientHeight || 235;
        var renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        renderer.setSize(w, h);
        if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
        host.innerHTML = '';
        host.appendChild(renderer.domElement);

        var scene = new THREE.Scene();
        scene.background = new THREE.Color(0xbae6fd);
        var camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
        camera.position.set(0, 2.25, 6.35);
        camera.lookAt(0, 0.52, 0);

        scene.add(new THREE.HemisphereLight(0xffffff, 0x86efac, 1.35));
        var sun = new THREE.DirectionalLight(0xfffbeb, 1.55);
        sun.position.set(4, 8, 6);
        scene.add(sun);

        for (var gx = -4; gx <= 4; gx++) {
          for (var gz = -2; gz <= 2; gz++) {
            var tile = new THREE.Mesh(
              new THREE.BoxGeometry(0.96, 0.18, 0.96),
              new THREE.MeshStandardMaterial({ color: (gx + gz) % 2 === 0 ? 0x4ade80 : 0x22c55e, roughness: 0.65 })
            );
            tile.position.set(gx * 0.98, -0.1, gz * 0.98);
            scene.add(tile);
          }
        }

        var xs = [-2.35, -0.82, 0.78, 2.38];
        var models = [];
        xs.forEach(function (x, stg) {
          var reached = unlockedStage >= stg;
          var ped = new THREE.Mesh(
            new THREE.CylinderGeometry(0.56, 0.64, 0.14, 24),
            new THREE.MeshStandardMaterial({
              color: reached ? (stg === 3 ? 0xfbbf24 : 0xa7f3d0) : 0xcbd5e1,
              emissive: reached && stg === unlockedStage ? 0x10b981 : 0x000000,
              emissiveIntensity: 0.35,
              roughness: 0.4
            })
          );
          ped.position.set(x, 0.05, 0);
          scene.add(ped);

          var m = global.BKQuest3D.createPet(sp, stg);
          m.position.set(x, 0.12, 0);
          if (!reached) {
            m.traverse(function (o) {
              if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.7 });
            });
          }
          scene.add(m);
          models.push(m);

          if (stg < 3) {
            var arr = new THREE.Mesh(
              new THREE.ConeGeometry(0.14, 0.32, 8),
              new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
            );
            arr.rotation.z = -Math.PI / 2;
            arr.position.set((x + xs[stg + 1]) / 2, 0.45, 0.35);
            scene.add(arr);
          }
        });

        var alive = true, yaw = 0.2, dragging = false, lx = 0;
        renderer.domElement.addEventListener('pointerdown', function (e) { dragging = true; lx = e.clientX; });
        window.addEventListener('pointermove', function (e) { if (dragging) { yaw += (e.clientX - lx) * 0.012; lx = e.clientX; } });
        window.addEventListener('pointerup', function () { dragging = false; });

        function tick(now) {
          if (!alive || !document.body.contains(renderer.domElement)) {
            try { renderer.dispose(); } catch (e) {}
            return;
          }
          requestAnimationFrame(tick);
          var t = now * 0.001;
          if (!dragging) yaw = Math.sin(t * 0.7) * 0.32;
          models.forEach(function (m, idx) {
            m.rotation.y = yaw;
            m.position.y = 0.12 + Math.abs(Math.sin(t * 2.6 + idx * 0.8)) * (idx === unlockedStage ? 0.12 : 0.05);
          });
          renderer.render(scene, camera);
        }
        requestAnimationFrame(tick);
        runwayCleanup = function () { alive = false; try { renderer.dispose(); } catch (e) {} };
      });
    }

    function renderDex() {
      P = global.BKQuest.data();
      var listEl = wrap.querySelector('#bkowDexList');
      var detEl = wrap.querySelector('#bkowDexDetail');
      var ownedMap = (P && P.pets) ? P.pets : {};

      listEl.innerHTML = Object.keys(PETS).map(function (sp) {
        var ps = PETS[sp], own = !!ownedMap[sp];
        var isCur = P && P.pet && P.pet.sp === sp;
        return '<button type="button" class="bkow-ditem' + (sp === selSp ? ' on' : '') + (!own ? ' locked' : '') + '" data-dsp="' + sp + '">' +
          '<img src="' + esc(spriteImgUrl(sp, own && global.BKQuest.petStage(ownedMap[sp]) >= 2 ? 2 : 1)) + '" alt="" style="width:42px;height:42px;object-fit:contain;' + (!own ? 'filter:brightness(0) opacity(.35)' : '') + '">' +
          '<b style="font-size:12px;display:block">' + esc(T(ps.zh, ps.en)) + '</b>' +
          '<small style="font-size:10.5px;color:' + (isCur ? '#059669' : '#64748b') + ';font-weight:800">' +
          (isCur ? T('★ 跟隨中', '★ Active') : (own ? ('Lv ' + ownedMap[sp].lv) : T('未收服', 'Wild'))) + '</small></button>';
      }).join('');

      listEl.querySelectorAll('[data-dsp]').forEach(function (b) {
        b.onclick = function () { BKSfx.click(); selSp = b.getAttribute('data-dsp'); renderDex(); };
      });

      var ps = PETS[selSp];
      var myPet = ownedMap[selSp] || null;
      var curStage = myPet ? global.BKQuest.petStage(myPet) : 0;
      var isFollowing = !!(P && P.pet && P.pet.sp === selSp);
      var winsTxt = myPet ? T('（已勝 ' + (myPet.wins || 0) + ' 場 · 滿 3 勝自動進化！）', ' (' + (myPet.wins || 0) + '/3 wins to evolve!)') : '';

      detEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">' +
        '<div style="display:flex;align-items:center;gap:10px">' +
          '<img src="' + esc(spriteImgUrl(selSp, curStage >= 2 ? 2 : 1)) + '" alt="" style="width:54px;height:54px;object-fit:contain;background:#f5f3ff;border-radius:14px;padding:3px;border:1.5px solid #ddd6fe;' + (!myPet ? 'filter:brightness(0) opacity(.4)' : '') + '">' +
          '<div><b style="font-size:18px">' + (ps.elem || '🐾') + ' ' + esc(T(ps.zh, ps.en)) + '</b> ' +
          (myPet ? '<span class="bkow-lvbadge">Lv ' + myPet.lv + '</span>' : '<span class="bkow-lvbadge" style="background:#cbd5e1">❓ ' + T('野外星靈', 'Wild Companion') + '</span>') +
          '<div style="font-size:12px;color:#059669;font-weight:800;margin-top:2px">✨ ' + esc(T(ps.bonus[0], ps.bonus[1])) + ' ' + esc(winsTxt) + '</div></div>' +
        '</div>' +
        '<div style="font-size:12px;font-weight:800;color:#5b21b6">🔮 ' + (P ? (P.crystals || 0) : 0) + ' · 🍎 ' + (P ? (P.food || 0) : 0) + ' · 🪙 ' + (P ? (P.coins || 0) : 0) + '</div></div>' +
        '<div class="bkow-runway" id="bkowRunway3d"></div>' +
        '<div class="bkow-evo-labels">' + [0, 1, 2, 3].map(function (k) {
          var req = ['Lv1', 'Lv2 / 1勝', 'Lv6 / 3勝', 'Lv9 / 8勝'][k];
          return '<div>' + (curStage >= k ? '✨ ' : '🔒 ') + esc(T(ps.names[k][0], ps.names[k][1])) + '<br><small style="color:#64748b">' + req + '</small></div>';
        }).join('') + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
        (myPet
          ? ('<button type="button" class="bkow-go green" style="flex:1" id="bkowBtnFollow">' + (isFollowing ? '✅ ' + T('目前跟隨拍檔', 'Currently Following') : '👣 ' + T('設為跟隨拍檔', 'Set as Walking Partner')) + '</button>' +
             '<button type="button" class="bkow-go purple" style="flex:1" id="bkowBtnTrain">🍎 ' + T('特訓餵食 (+25 XP · 1🍎 / 12🪙)', 'Feed & Train (+25 XP)') + '</button>' +
             '<button type="button" class="bkow-go amber" style="width:auto;padding:9px 14px" id="bkowBtnCare">🛁 ' + T('育成屋', 'Care') + '</button>')
          : ('<button type="button" class="bkow-go amber" style="flex:1" id="bkowBtnHunt">⚡ ' + T('進入 3D 野外四招戰收服牠！', 'Battle & Tame in 3D Wild!') + '</button>' +
             '<button type="button" class="bkow-go green" style="flex:1" id="bkowBtnCrystal">🔮 ' + T('用 1 顆星晶共鳴收服', 'Instant Bond (1 🔮 Crystal)') + '</button>')) +
        '</div>';

      mountRunway3D(detEl.querySelector('#bkowRunway3d'), selSp, myPet ? curStage : -1);

      var bf = detEl.querySelector('#bkowBtnFollow');
      if (bf) bf.onclick = function () {
        if (!P || !P.pets[selSp]) return;
        BKSfx.click();
        P.pet = P.pets[selSp];
        global.BKQuest.tameSpecies(selSp, true);
        renderDex();
      };
      var bt = detEl.querySelector('#bkowBtnTrain');
      if (bt) bt.onclick = function () {
        P = global.BKQuest.data();
        if (!P || !P.pets[selSp]) return;
        if ((P.food || 0) <= 0 && (P.coins || 0) < 12) {
          alert(T('蘋果或金幣不足！請先完成路線怪獸戰或地下城以獲取。', 'Need 1 Apple or 12 Coins — win a battle first!'));
          return;
        }
        var beforeSt = global.BKQuest.petStage(P.pets[selSp]);
        global.BKQuest.commit(function (d) {
          if ((d.food || 0) > 0) d.food--; else d.coins = Math.max(0, (d.coins || 0) - 12);
          d.pet = d.pets[selSp];
        });
        global.BKQuest.grantSilent({ xp: 5, coins: 0, petXp: 25 });
        var afterP = global.BKQuest.data();
        var afterSt = afterP && afterP.pets[selSp] ? global.BKQuest.petStage(afterP.pets[selSp]) : beforeSt;
        BKSfx.crystal(2);
        renderDex();
        if (afterSt > beforeSt) {
          openEvolutionCelebration({ evolved: true, prevStage: beforeSt, newStage: afterSt, petSp: selSp });
        }
      };
      var bCare = detEl.querySelector('#bkowBtnCare');
      if (bCare) bCare.onclick = function () { close(); global.BKQuest.open('pet'); };
      var bh = detEl.querySelector('#bkowBtnHunt');
      if (bh) bh.onclick = function () {
        close();
        var g = 'P1';
        try { g = (localStorage.getItem('bkms_grade_v1') || localStorage.getItem('bkmode_grade_v1') || 'P1').toUpperCase(); } catch (e) {}
        openWildEncounter(g, selSp);
      };
      var bc = detEl.querySelector('#bkowBtnCrystal');
      if (bc) bc.onclick = function () {
        P = global.BKQuest.data();
        if (!P) { global.BKQuest.quickAdopt('dragon'); P = global.BKQuest.data(); }
        if ((P.crystals || 0) < 1) {
          alert(T('尚未擁有 🔮 共鳴星晶！前往「🌿 長草叢野外戰」或完成「📜 公會功課委託」即可免費獲得！', 'No 🔮 Star Crystals — enter Tall Grass or claim a Guild Commission!'));
          return;
        }
        BKSfx.evolve();
        global.BKQuest.addCrystals(-1);
        global.BKQuest.tameSpecies(selSp, true);
        renderDex();
      };
    }

    renderDex();
  }

  /* =====================================================================
   * FULL 3D STORYBOOK VILLAGE + ROUTE MONSTERS + TERRAIN PHYSICS
   * ===================================================================== */
  function openHomeTab(tab) {
    if (global.BKHome3D && global.BKHome3D.open) { global.BKHome3D.open(tab); return; }
    var s = document.createElement('script');
    s.src = OW_BASE + 'home-3d.js';
    s.onload = function () { if (global.BKHome3D) global.BKHome3D.open(tab); };
    (document.head || document.body).appendChild(s);
  }

  var W_HALF_X = 11.5, W_HALF_Z = 7.0, CELL = 0.25;
  var GX = Math.round(W_HALF_X * 2 / CELL), GZ = Math.round(W_HALF_Z * 2 / CELL);
  var ISLE_A = 10.8, ISLE_B = 6.3;
  var BRIDGE_Z = 0.25, BRIDGE_HALF_LEN = 1.5, BRIDGE_HALF_W = 0.62;
  var PLATEAU_H = 1.1, STAIR_X0 = 6.2, STAIR_X1 = 7.3, STAIR_Z0 = 0.95, STAIR_Z1 = 2.75;

  function riverX(z) { return -1.35 + 0.5 * Math.sin(z * 0.45); }
  function isleE(x, z) { return Math.pow(Math.pow(Math.abs(x) / ISLE_A, 4) + Math.pow(Math.abs(z) / ISLE_B, 4), 0.25); }
  function smooth(a, b, t) { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }
  function plateauMask(x, z) {
    var mx = smooth(5.6, 5.85, x), mz = 1 - smooth(0.85, 1.1, z);
    return mx * mz;
  }
  function stairH(x, z) {
    if (x < STAIR_X0 || x > STAIR_X1 || z < STAIR_Z0 - 0.15 || z > STAIR_Z1) return null;
    var t = Math.max(0, Math.min(1, (z - STAIR_Z0) / (STAIR_Z1 - STAIR_Z0)));
    return PLATEAU_H * (1 - t);
  }
  function terrainH(x, z) {
    var e = isleE(x, z);
    var h = 0;
    if (e > 0.93) h = -1.1 * smooth(0.93, 1.06, e);
    var d = Math.abs(x - riverX(z));
    if (d < 1.08) h = Math.min(h, -0.55 * (1 - smooth(0.7, 1.08, d)));
    if (e < 0.93) {
      var pm = plateauMask(x, z);
      if (pm > 0) h = Math.max(h, PLATEAU_H * pm);
      var sh = stairH(x, z);
      if (sh != null) h = Math.max(h, sh);
    }
    return h;
  }
  function bridgeDeck(x, z) {
    var cx = riverX(BRIDGE_Z);
    if (Math.abs(z - BRIDGE_Z) > BRIDGE_HALF_W || Math.abs(x - cx) > BRIDGE_HALF_LEN) return null;
    var u = (x - cx) / BRIDGE_HALF_LEN;
    return 0.12 + 0.22 * (1 - u * u);
  }
  function groundH(x, z) {
    var b = bridgeDeck(x, z);
    return b != null ? b : terrainH(x, z);
  }

  /* Village & Continent Landmarks matching Prompt 1 (world-map.jpg) */
  var BUILDINGS = [
    { id: 'home',  kind: 'home',  bx: -8.2, bz: -3.1, door: [-8.2, -1.8],  mapPct: [19, 25], icon: '🏡', zh: '我的 3D 小屋', en: 'My 3D Home' },
    { id: 'guild', kind: 'guild', bx: -4.6, bz: -3.2, door: [-4.6, -1.85], mapPct: [33, 22], icon: '📜', zh: '冒險公會',     en: 'Quest Guild' },
    { id: 'shop',  kind: 'shop',  bx: -9.0, bz: 0.2,  door: [-7.75, 0.2],  mapPct: [14, 48], icon: '🏪', zh: '村莊商店',     en: '3D Shop' },
    { id: 'cave',  kind: 'cave',  bx: -8.0, bz: 3.6,  door: [-7.55, 2.35], mapPct: [16, 72], icon: '🕳️', zh: '練習地下城',   en: '3D Dungeons' },
    { id: 'arena', kind: 'arena', bx: -4.5, bz: 3.7,  door: [-4.5, 2.25],  mapPct: [33, 79], icon: '🏟️', zh: '聯機競技場',   en: 'Arena' },
    { id: 'tower', kind: 'tower', bx: 3.0,  bz: -3.7, door: [3.0, -2.35],  mapPct: [89, 50], icon: '🔮', zh: '魔法語音塔',   en: 'Magic Tower' },
    { id: 'hut',   kind: 'hut',   bx: 7.7,  bz: 3.85, door: [7.1, 2.65],   mapPct: [83, 81], icon: '🛖', zh: '森林進化屋',   en: 'Forest Hut' }
  ];
  var PLAZA = { x: -6.1, z: 0.25, r: 1.95 };
  var TALL_GRASS_ZONES = [
    { x: 1.65, z: 3.25, r: 1.25 },
    { x: 4.55, z: 3.85, r: 1.25 }
  ];
  var BOSS_CASTLE = { bx: 8.25, bz: -3.15, door: [7.4, -1.45], mapPct: [80, 21] };

  function mountOverworld(hostEl) {
    if (!hostEl || !global.BKQuest || !global.BKQuest3D) return;
    injectCss();

    var selGrade = 'P1';
    try {
      var sg = (localStorage.getItem('bkms_grade_v1') || localStorage.getItem('bkmode_grade_v1') || 'P1').toUpperCase();
      if (REGION_NAMES[sg]) selGrade = sg;
    } catch (e) {}

    var selectedNodeIdx = 0;
    var isFullscreen = false;
    var dpadForced = false;
    var worldCleanup = null, moveHeroToNodeFn = null, swapPartnerFn = null, getHeroPosFn = null;
    var lastPartnerSig = '';
    var nodes = [];
    var wildGraceUntil = 0;

    function buildNodes(grade) {
      var reg = REGION_NAMES[grade] || REGION_NAMES.P1;
      var P = global.BKQuest.data();
      var rWins = (P && P.routeWins && P.routeWins[grade]) ? P.routeWins[grade] : {};
      var gd = (P && P.grades && P.grades[grade]) ? P.grades[grade] : { stars: [] };
      var dClears = (P && P.dungeonClears) ? P.dungeonClears : {};
      var exs = (global.BKQuest.GRADE_EXERCISES && global.BKQuest.GRADE_EXERCISES[grade]) || [];
      var dungDoneCount = exs.filter(function (ex) { return (dClears[ex[0]] || 0) >= 3; }).length;
      var list = [];

      BUILDINGS.forEach(function (b) {
        var sub, drops, btn, art = '';
        if (b.kind === 'home') {
          sub = T('走進你的 3D 小屋擺放家具、更換牆紙地板，收服的拍檔會在屋內陪伴你！', 'Decorate your 3D home with furniture, wallpaper & floors alongside your partner!');
          drops = [T('🛋️ 室內佈置', '🛋️ 3D Decor'), T('🐾 拍檔同住', '🐾 Partner')];
          btn = T('🏡 進入我的 3D 小屋', '🏡 Enter My 3D Home');
          art = spriteImgUrl('hero');
        } else if (b.kind === 'guild') {
          sub = T('查看羊皮紙「功課委託板」（老師批改後領取星晶及金幣賞金），或挑戰主線職業試煉！', 'Check Homework Commissions (claim Star Crystals after teacher marking!) & Class Quests!');
          drops = [T('📜 功課賞金', '📜 Commissions'), '🔮 星晶', '⚔️ 轉職樹'];
          btn = T('📜 打開公會委託板', '📜 Open Guild Board');
        } else if (b.kind === 'shop') {
          sub = T('用戰鬥與功課賺取的金幣購買 3D 家具、蘋果及共鳴星晶。', 'Spend coins on 3D furniture, apples, and Star Crystals.');
          drops = ['🛋️', '🍎', '🔮'];
          btn = T('🏪 進入村莊商店', '🏪 Open Village Shop');
        } else if (b.kind === 'cave') {
          sub = T('內有 ' + exs.length + ' 座 3 層 3D 怪獸地下城（已通關 ' + dungDoneCount + '/' + exs.length + '），直接抽取各份練習題目戰鬥！', exs.length + ' 3-floor 3D monster dungeons powered by each exercise\'s real questions!');
          drops = [T('🕳️ 3 層怪獸塔', '🕳️ 3-Floor Dungeons'), '🪙', '📘 原版練習'];
          btn = T('🕳️ 進入 3D 練習地下城', '🕳️ Enter 3D Dungeons');
          art = spriteImgUrl('beetle');
        } else if (b.kind === 'arena') {
          sub = T('與全班同學即時聯機進行英文對戰競技！', 'Compete with classmates in live multiplayer battles!');
          drops = [T('🏟️ 即時對戰', '🏟️ Live PvP'), '🏆 排行榜'];
          btn = T('🏟️ 前往聯機競技場', '🏟️ Enter Multiplayer Arena');
        } else if (b.kind === 'tower') {
          sub = T('練習英文聽力與開咪口語發音，或即場挑戰魔法語音守護梟！', 'Practise English listening & speaking or duel the Magic Voice Owl!');
          drops = ['🎧 Listen', '🎤 Speak', '🦉 3D 對戰'];
          btn = T('🔮 進入魔法語音塔', '🔮 Enter Magic Tower');
          art = spriteImgUrl('owl');
        } else {
          sub = T('查看 12 隻星靈拍檔圖鑑及 4 階段 3D 進化台（累積 3 場勝仗自動進化！）。', 'View the 12-Companion Dex & 4-Stage 3D Evolution Runway (evolves after 3 wins!).');
          drops = [T('📖 12 星靈圖鑑', '📖 12-Pet Dex'), T('✨ 3 勝進化', '✨ 3-Win Evolve')];
          btn = T('🛖 進入森林進化屋', '🛖 Open Dex & Evolution');
          art = spriteImgUrl(P && P.pet ? P.pet.sp : 'dragon', 2);
        }
        list.push({
          id: b.id, kind: b.kind, x: b.door[0], z: b.door[1], mapPct: b.mapPct,
          icon: b.icon, label: T(b.zh, b.en), title: T(b.zh, b.en), sub: sub, drops: drops, btnTxt: btn, art: art, done: false
        });
      });

      list.push({
        id: 'wild', kind: 'wild', x: TALL_GRASS_ZONES[0].x, z: TALL_GRASS_ZONES[0].z - 0.5, mapPct: [64, 71],
        icon: '🌿', wildSp: reg[3][0], label: T('搖擺長草叢', 'Tall Grass'),
        title: T('野外搖擺長草叢 · 星靈收服戰', 'Swaying Tall Grass · Wild Capture'),
        sub: T('走入長草叢即會遇上野生星靈！用 Read / Listen / Write / Speak 四招削弱牠，再投擲 🔮 星晶收服！', 'Walk through tall grass to encounter wild creatures! Weaken with 4 moves & throw a 🔮 Star Crystal!'),
        drops: [T('🔮 收服新拍檔', '🔮 Tame Partner'), '🪙 +18', '🍎 +1'],
        btnTxt: T('🌿 立即搜索野生星靈', '🌿 Search Tall Grass'), art: spriteImgUrl(reg[3][0]), done: false
      });

      ROUTE_MONSTERS.forEach(function (rm, idx) {
        var cleared = !!(rWins[rm.slot] || ((gd.stars || [])[idx] > 0));
        list.push({
          id: 'route_' + rm.slot, kind: 'route', routeSlot: rm.slot, sp: rm.sp, mob: rm.mob, hp: rm.hp,
          x: rm.x, z: rm.z, mapPct: rm.mapPct, icon: rm.mob,
          label: '#' + (idx + 1) + ' ' + T(rm.zh, rm.en),
          title: T('主線守衛 #' + (idx + 1) + ' · ' + rm.zh, 'Route #' + (idx + 1) + ' · ' + rm.en),
          sub: T(rm.subZh, rm.subEn),
          drops: ['❤️ ' + rm.hp + ' HP', '📖🎧✍️🎤 四招戰', '🔮 可收服'],
          btnTxt: (cleared ? '🔁 ' : '⚔️ ') + T((cleared ? '重戰 ' : '挑戰 ') + rm.zh, (cleared ? 'Rematch ' : 'Battle ') + rm.en),
          art: OW_BASE + 'rpg3d/' + rm.sprite,
          done: cleared
        });
      });

      var gObj = getGradeObj(grade);
      var bossZh = gObj && gObj.boss ? gObj.boss[0] : (grade + ' 城堡大魔王');
      var bossEn = gObj && gObj.boss ? gObj.boss[1] : (grade + ' Castle Boss');
      var bossCleared = !!(rWins[6] || ((gd.stars || [])[6] > 0));
      list.push({
        id: 'boss', kind: 'boss', routeSlot: 6, x: BOSS_CASTLE.door[0], z: BOSS_CASTLE.door[1], mapPct: BOSS_CASTLE.mapPct,
        icon: '👑', bossZh: bossZh, bossEn: bossEn,
        label: '🏰 ' + T(bossZh, bossEn),
        title: '🏰 ' + T(grade + ' 王城決戰 · ' + bossZh, grade + ' Royal Castle · ' + bossEn),
        sub: T('沿石梯登上右上角王城高台！運用四招擊敗守關大魔王，贏取 🔮 星晶、🍎×2 及大量進化經驗！', 'Climb the stairs to the top-right Royal Castle and defeat the Grade Boss with all 4 English moves!'),
        drops: ['👑 BOSS', '🔮 +1', '🍎 ×2', '✨ +42 XP'],
        btnTxt: '👑 ' + T('決戰王城大魔王！', 'Challenge Castle Boss!'),
        art: spriteImgUrl('boss'),
        done: bossCleared
      });

      return list;
    }

    /* ---- [M] Full-Screen Hand-Painted World Map Overlay (Photo 3!) ---- */
    function openWorldMapModal() {
      BKSfx.click();
      var heroPos = getHeroPosFn ? getHeroPosFn() : { x: -6, z: 0.2 };
      var youX = Math.max(6, Math.min(94, Math.round((heroPos.x + W_HALF_X) / (W_HALF_X * 2) * 100)));
      var youY = Math.max(8, Math.min(92, Math.round((heroPos.z + W_HALF_Z) / (W_HALF_Z * 2) * 100)));

      var wrap = document.createElement('div');
      wrap.className = 'bkow-modal';
      wrap.setAttribute('data-notr', '1');
      wrap.innerHTML =
        '<div class="bkow-mcard" style="max-width:880px">' +
          '<div class="bkow-mhead">' +
            '<h3>🗺️ ' + T('手繪冒險世界大地圖（點擊任何地點即可自動尋路前往）', 'Illustrated World Map (Tap any landmark to walk there)') + '</h3>' +
            '<button type="button" class="bkow-close">×</button>' +
          '</div>' +
          '<div class="bkow-wmap">' +
            '<img class="bg" src="' + esc(OW_BASE + 'rpg3d/world-map.jpg') + '" alt="World Map">' +
            nodes.map(function (nd, idx) {
              var pct = nd.mapPct || [50, 50];
              return '<button type="button" class="bkow-mpin' + (nd.done ? ' done' : '') + (nd.kind === 'boss' ? ' boss' : '') + '" style="left:' + pct[0] + '%;top:' + pct[1] + '%" data-mpidx="' + idx + '">' +
                nd.icon + ' ' + esc(nd.label) + (nd.done ? ' ✅' : '') + '</button>';
            }).join('') +
            '<div class="bkow-mpin you" style="left:' + youX + '%;top:' + youY + '%">📍 ' + T('你在這裏', 'YOU') + '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);
      wrap.querySelector('.bkow-close').onclick = function () { wrap.remove(); };
      wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
      wrap.querySelectorAll('[data-mpidx]').forEach(function (b) {
        b.onclick = function () {
          var idx = +b.getAttribute('data-mpidx');
          BKSfx.click();
          wrap.remove();
          showScrollCard(idx);
          if (moveHeroToNodeFn) moveHeroToNodeFn(idx);
        };
      });
    }

    function countRouteDone(grade) {
      var P = global.BKQuest.data();
      var rw = (P && P.routeWins && P.routeWins[grade]) ? P.routeWins[grade] : {};
      var gd = (P && P.grades && P.grades[grade]) ? P.grades[grade] : { stars: [] };
      var c = 0;
      for (var i = 0; i < 7; i++) if (rw[i] || ((gd.stars || [])[i] > 0)) c++;
      return c;
    }

    function hudHtml() {
      var P = global.BKQuest.data();
      var info = global.BKQuest.avatarInfo();
      var ownedCount = P && P.pets ? Object.keys(P.pets).length : (info ? 1 : 0);
      var totalPals = Object.keys(global.BKQuest.PETS).length;
      var xpPct = info ? Math.min(100, Math.round((info.xp / Math.max(1, info.xpNeed)) * 100)) : 8;
      var wins = (P && P.pet && P.pet.wins) || 0;
      return '<div class="bkow-prof">' +
          '<span class="bkow-lvbadge">' + (info ? ('LV ' + info.lv + ' · ' + esc(info.clsName)) : T('見習訓練員', 'Rookie Trainer')) + '</span>' +
          '<b>' + esc(info ? info.name : T('新冒險者', 'New Explorer')) + '</b>' +
          '<div class="bkow-xpwrap" title="XP"><i style="width:' + xpPct + '%"></i></div>' +
          (info ? '<span style="font-size:12px;color:#a7f3d0;font-weight:800">👣 ' + esc(info.petName) + ' (Lv' + info.petLv + (info.petStage < 2 ? ' · ' + Math.min(3, wins) + '/3勝進化' : '') + ')</span>' : '') +
        '</div>' +
        '<div class="bkow-res">' +
          '<button type="button" class="bkow-pill btn" id="bkowHudRadarBtn" style="background:linear-gradient(135deg,#fde047,#f59e0b);color:#291500;border-color:#fff;font-weight:900">📊 ' + T('學生進度報告', 'Progress Report') + '</button>' +
          '<span class="bkow-pill">🐾 ' + T('圖鑑 ', 'Dex ') + ownedCount + '/' + totalPals + '</span>' +
          '<span class="bkow-pill">🔮 ' + (P ? (P.crystals || 0) : 0) + '</span>' +
          '<span class="bkow-pill">🍎 ' + (info ? info.food : 0) + '</span>' +
          '<span class="bkow-pill">🪙 ' + (info ? info.coins : 0) + '</span>' +
          '<button type="button" class="bkow-pill btn" id="bkowHudMute" title="Sound">' + (BKSfx.isMuted() ? '🔇' : '🔊') + '</button>' +
        '</div>';
    }

    function renderShell() {
      if (worldCleanup) { worldCleanup(); worldCleanup = null; }
      var info = global.BKQuest.avatarInfo();
      var PETS = global.BKQuest.PETS;
      var reg = REGION_NAMES[selGrade] || REGION_NAMES.P1;
      nodes = buildNodes(selGrade);
      if (selectedNodeIdx >= nodes.length) selectedNodeIdx = 0;
      lastPartnerSig = info ? (info.cls + ':' + info.petSp + ':' + info.petStage) : '';
      var routeCleared = countRouteDone(selGrade);

      hostEl.innerHTML =
        '<div class="bkow-shell' + (isFullscreen ? ' is-fs' : '') + '" id="bkowShellRoot" data-notr="1">' +
          '<div class="bkow-topbar" id="bkowHud">' + hudHtml() + '</div>' +
          '<div class="bkow-grades">' +
            '<span style="font-size:12px;font-weight:900;color:#4c1d95;margin-right:4px">🗺️ ' + T('冒險年級地區：', 'Grade Region:') + '</span>' +
            Object.keys(REGION_NAMES).map(function (g) {
              return '<button type="button" class="bkow-gbtn' + (g === selGrade ? ' on' : '') + '" data-owg="' + g + '">' + g + '</button>';
            }).join('') +
            '<span class="bkow-route-prog">⚔️ ' + T('主線討伐 ', 'Route ') + routeCleared + '/7</span>' +
          '</div>' +
          '<div class="bkow-stage" id="bkowStage3d">' +
            '<div class="bkow-region-tag">🌍 ' + esc(T(reg[0], reg[1])) + '</div>' +
            '<div class="bkow-cam-tools">' +
              '<button type="button" class="mapbtn" id="bkowOpenMapBtn">🗺️ ' + T('地圖 [M]', 'Map [M]') + '</button>' +
              '<button type="button" id="bkowTogglePadBtn" title="Touch D-Pad">🎮</button>' +
              '<button type="button" data-cam="l" title="Rotate">⟲</button>' +
              '<button type="button" data-cam="r" title="Rotate">⟳</button>' +
              '<button type="button" data-cam="in" title="Zoom in">＋</button>' +
              '<button type="button" data-cam="out" title="Zoom out">－</button>' +
              '<button type="button" id="bkowFsBtn" title="Fullscreen">' + (isFullscreen ? '🗗' : '⛶') + '</button>' +
            '</div>' +
            '<div class="bkow-hint">👆 ' + T('點地面／怪獸／建築行走（或用 WASD／方向鍵／左下搖桿）· 走入長草叢收服星靈，過木橋挑戰 6 隻守路怪直達右上王城！', 'Tap anywhere or use WASD / Arrow keys / D-pad · walk into tall grass to tame, cross the bridge & battle 6 guardians to the Castle!') + '</div>' +
            '<div class="bkow-dpad' + (dpadForced ? ' show' : '') + '" id="bkowDpad">' +
              '<button type="button" class="bkow-dpbtn bkow-dp-u" data-dp="ArrowUp">▲</button>' +
              '<button type="button" class="bkow-dpbtn bkow-dp-d" data-dp="ArrowDown">▼</button>' +
              '<button type="button" class="bkow-dpbtn bkow-dp-l" data-dp="ArrowLeft">◀</button>' +
              '<button type="button" class="bkow-dpbtn bkow-dp-r" data-dp="ArrowRight">▶</button>' +
            '</div>' +
            '<div id="bkowScrollHost"></div>' +
            (!info ? '<div class="bkow-starter"><div class="bkow-starter-card">' +
              '<div style="font-size:19px;font-weight:900;color:#3b1d78">🌟 ' + T('歡迎來到 3D 星靈冒險村莊！請選擇你的第一隻拍檔：', 'Welcome to the 3D Companion Village! Pick your starter partner:') + '</div>' +
              '<div style="font-size:13px;color:#5c5480;margin-top:4px">' + T('吳SIR 及 Mimi 喵老師送你 3 顆「🔮 共鳴星晶」——打贏 3 場即自動進化！', 'Mr Ng & Mimi gift you 3 🔮 Star Crystals — win 3 battles to evolve!') + '</div>' +
              '<div class="bkow-sgrid">' + ['dragon', 'bird', 'cat'].map(function (sp) {
                var ps = PETS[sp];
                return '<button type="button" class="bkow-spick" data-pick-sp="' + sp + '">' +
                  '<div style="display:flex;justify-content:center;align-items:center;gap:6px;margin-bottom:6px">' +
                    '<img src="' + esc(spriteImgUrl(sp, 1)) + '" alt="" style="width:68px;height:68px;object-fit:contain">' +
                    '<div style="width:68px;height:68px;border-radius:14px;overflow:hidden;background:radial-gradient(circle,#fff,#f3e8ff)" data-sp-3d="' + sp + '"></div>' +
                  '</div>' +
                  '<b style="font-size:15px">' + ps.elem + ' ' + esc(T(ps.zh, ps.en)) + '</b>' +
                  '<div style="font-size:11px;color:#059669;font-weight:800;margin-top:2px">' + esc(T(ps.bonus[0], ps.bonus[1])) + '</div></button>';
              }).join('') + '</div></div></div>' : '') +
          '</div>' +
          '<div class="bkow-nodestrip" id="bkowNodeStrip">' +
            nodes.map(function (nd, idx) {
              var extraCls = nd.kind === 'boss' ? ' boss' : (nd.kind === 'route' ? ' mob' : '');
              return '<button type="button" class="bkow-nchip' + (idx === selectedNodeIdx ? ' cur' : '') + extraCls + '" data-nidx="' + idx + '">' +
                nd.icon + ' ' + esc(nd.label) + (nd.done ? ' ✅' : '') + '</button>';
            }).join('') +
          '</div>' +
          '<div class="bkow-dock">' +
            '<button type="button" class="bkow-dbtn hl" id="bkowActWild"><i>🌿</i><span>' + T('草叢收服戰', 'Wild Tame') + '</span></button>' +
            '<button type="button" class="bkow-dbtn evo" id="bkowActDex"><i>📖</i><span>' + T('圖鑑及進化', 'Dex & Evolve') + '</span></button>' +
            '<button type="button" class="bkow-dbtn guild" id="bkowActGuild"><i>📜</i><span>' + T('公會功課委託', 'Guild Quests') + '</span></button>' +
            '<button type="button" class="bkow-dbtn" id="bkowActDungeon"><i>🕳️</i><span>' + T('3D 練習地下城', '3D Dungeons') + '</span></button>' +
            '<button type="button" class="bkow-dbtn" id="bkowActHome"><i>🏡</i><span>' + T('3D 小屋商店', '3D Home') + '</span></button>' +
            '<a class="bkow-dbtn" href="multiplayer.html"><i>🏟️</i><span>' + T('聯機競技場', 'Arena') + '</span></a>' +
          '</div>' +
        '</div>';

      bindHudButtons();
      hostEl.querySelectorAll('[data-owg]').forEach(function (b) {
        b.onclick = function () {
          BKSfx.click();
          selGrade = b.getAttribute('data-owg');
          selectedNodeIdx = 0;
          try { localStorage.setItem('bkms_grade_v1', selGrade); } catch (e) {}
          renderShell();
        };
      });
      hostEl.querySelectorAll('[data-pick-sp]').forEach(function (b) {
        b.onclick = function () { BKSfx.evolve(); global.BKQuest.quickAdopt(b.getAttribute('data-pick-sp')); renderShell(); };
      });
      hostEl.querySelectorAll('[data-sp-3d]').forEach(function (slot) {
        global.BKQuest3D.mountPortrait(slot, { kind: 'pet', species: slot.getAttribute('data-sp-3d'), stage: 1, width: 68, height: 68 });
      });

      hostEl.querySelector('#bkowOpenMapBtn').onclick = openWorldMapModal;
      hostEl.querySelector('#bkowTogglePadBtn').onclick = function () {
        dpadForced = !dpadForced;
        var dp = hostEl.querySelector('#bkowDpad');
        if (dp) dp.classList.toggle('show', dpadForced);
      };
      hostEl.querySelector('#bkowFsBtn').onclick = function () {
        isFullscreen = !isFullscreen;
        var sh = hostEl.querySelector('#bkowShellRoot');
        if (sh) sh.classList.toggle('is-fs', isFullscreen);
        hostEl.querySelector('#bkowFsBtn').textContent = isFullscreen ? '🗗' : '⛶';
        setTimeout(function () { global.dispatchEvent(new Event('resize')); }, 60);
      };

      hostEl.querySelector('#bkowActWild').onclick = function () {
        openWildEncounter(selGrade, null, function () { wildGraceUntil = Date.now() + 8000; renderShell(); });
      };
      hostEl.querySelector('#bkowActDex').onclick = function () { openEvolutionDex(); };
      hostEl.querySelector('#bkowActGuild').onclick = function () { openGuildCommissions(selGrade); };
      hostEl.querySelector('#bkowActDungeon').onclick = function () {
        openExerciseDungeons(selGrade, function () { renderShell(); });
      };
      hostEl.querySelector('#bkowActHome').onclick = function () { openHomeTab('room'); };

      hostEl.querySelectorAll('[data-nidx]').forEach(function (b) {
        b.onclick = function () {
          BKSfx.click();
          var idx = +b.getAttribute('data-nidx');
          showScrollCard(idx);
          if (moveHeroToNodeFn) moveHeroToNodeFn(idx);
        };
      });

      showScrollCard(selectedNodeIdx);
      mountContinent3D(hostEl.querySelector('#bkowStage3d'));
    }

    function bindHudButtons() {
      var rb = hostEl.querySelector('#bkowHudRadarBtn');
      if (rb) rb.onclick = function () {
        BKSfx.click();
        ensureParentReport(function (PR) { PR.openModal({ grade: selGrade }); });
      };
      var mb = hostEl.querySelector('#bkowHudMute');
      if (mb) mb.onclick = function () {
        var m = BKSfx.toggleMute();
        mb.textContent = m ? '🔇' : '🔊';
      };
    }

    function actNode(nd) {
      if (!nd) return;
      if (nd.kind === 'home') openHomeTab('room');
      else if (nd.kind === 'shop') openHomeTab('shop');
      else if (nd.kind === 'guild') openGuildCommissions(selGrade);
      else if (nd.kind === 'cave') openExerciseDungeons(selGrade, function () { renderShell(); });
      else if (nd.kind === 'arena') location.href = 'multiplayer.html';
      else if (nd.kind === 'tower') openMagicTowerModal(selGrade);
      else if (nd.kind === 'hut') openEvolutionDex();
      else if (nd.kind === 'wild') {
        openWildEncounter(selGrade, nd.wildSp, function () { wildGraceUntil = Date.now() + 8000; renderShell(); });
      } else if (nd.kind === 'route') {
        openBattle({
          mode: 'route',
          gradeId: selGrade,
          routeSlot: nd.routeSlot,
          sp: nd.sp,
          mob: nd.mob,
          foeZh: ROUTE_MONSTERS[nd.routeSlot].zh,
          foeEn: ROUTE_MONSTERS[nd.routeSlot].en,
          maxHp: nd.hp,
          onComplete: function () { wildGraceUntil = Date.now() + 8000; renderShell(); }
        });
      } else if (nd.kind === 'boss') {
        openBattle({
          mode: 'boss',
          gradeId: selGrade,
          routeSlot: 6,
          sp: 'boss',
          mob: '👹',
          foeZh: nd.bossZh,
          foeEn: nd.bossEn,
          maxHp: 72,
          onComplete: function () { wildGraceUntil = Date.now() + 8000; renderShell(); }
        });
      }
    }

    function showScrollCard(idx) {
      selectedNodeIdx = idx;
      var nd = nodes[idx];
      if (!nd) return;
      hostEl.querySelectorAll('[data-nidx]').forEach(function (c) { c.classList.toggle('cur', +c.getAttribute('data-nidx') === idx); });
      var sh = hostEl.querySelector('#bkowScrollHost');
      if (!sh) return;
      var dropsHtml = (nd.drops || []).map(function (d) { return '<span class="bkow-drop">' + esc(d) + '</span>'; }).join('');
      var btnCls = nd.kind === 'boss' ? '' : (nd.kind === 'route' ? ' purple' : ' green');
      sh.innerHTML = '<div class="bkow-scroll">' +
        '<div class="bkow-scroll-top">' +
          (nd.art ? '<img class="bkow-scroll-art" src="' + esc(nd.art) + '" alt="">' : '<span style="font-size:26px">' + nd.icon + '</span>') +
          '<h4>' + esc(nd.title) + (nd.done ? ' ✅' : '') + '</h4>' +
        '</div>' +
        '<div class="sub">' + esc(nd.sub) + '</div>' +
        '<div class="bkow-drops">' + dropsHtml + '</div>' +
        '<button type="button" class="bkow-go' + btnCls + '" id="bkowScrollGo">' + esc(nd.btnTxt) + '</button></div>';
      sh.querySelector('#bkowScrollGo').onclick = function () { actNode(nd); };
    }

    function refreshHud() {
      var hud = hostEl.querySelector('#bkowHud');
      if (hud) { hud.innerHTML = hudHtml(); bindHudButtons(); }
      var info = global.BKQuest.avatarInfo();
      var sig = info ? (info.cls + ':' + info.petSp + ':' + info.petStage) : '';
      if (sig !== lastPartnerSig) {
        lastPartnerSig = sig;
        if (swapPartnerFn) swapPartnerFn(); else renderShell();
      }
    }

    /* ------------------------------------------------------------------
     * 3D STORYBOOK VILLAGE & CONTINENT SCENE
     * ------------------------------------------------------------------ */
    function mountContinent3D(stageEl) {
      global.BKQuest3D.loadThree().then(function (THREE) {
        if (!stageEl || !document.body.contains(stageEl)) return;
        var w = stageEl.clientWidth || 920, h = stageEl.clientHeight || 470;
        var renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        renderer.setSize(w, h);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
        stageEl.insertBefore(renderer.domElement, stageEl.firstChild);

        var scene = new THREE.Scene();
        scene.background = new THREE.Color(0x9bd8ff);
        scene.fog = new THREE.Fog(0xbfe6ff, 28, 56);
        var camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 120);
        scene.add(new THREE.HemisphereLight(0xffffff, 0x7ccf8f, 1.18));
        var sun = new THREE.DirectionalLight(0xfff3d6, 1.85);
        sun.position.set(-10, 18, 9);
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        var sc2 = sun.shadow.camera; sc2.left = -14; sc2.right = 14; sc2.top = 10; sc2.bottom = -10; sc2.near = 1; sc2.far = 60;
        sun.shadow.bias = -0.0005;
        scene.add(sun);

        var reg = REGION_NAMES[selGrade] || REGION_NAMES.P1;
        var matCache = {};
        function mStd(c, r, em, ei) {
          var k = c + '|' + r + '|' + (em || 0) + '|' + (ei || 0);
          if (!matCache[k]) matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r != null ? r : 0.6, emissive: em || 0x000000, emissiveIntensity: ei || 0 });
          return matCache[k];
        }
        var geoCache = {};
        function G(key, fn) { if (!geoCache[key]) geoCache[key] = fn(); return geoCache[key]; }
        function add(parent, geo, mat, x, y, z, cast) {
          var m = new THREE.Mesh(geo, mat);
          m.position.set(x || 0, y || 0, z || 0);
          if (cast !== false) m.castShadow = true;
          m.receiveShadow = true;
          parent.add(m);
          return m;
        }

        /* ---- Sea & Height-field Island ---- */
        var sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, transparent: true, opacity: 0.92 }));
        sea.rotation.x = -Math.PI / 2; sea.position.y = -0.42; scene.add(sea);

        var tGeo = new THREE.PlaneGeometry(W_HALF_X * 2, W_HALF_Z * 2, GX, GZ);
        tGeo.rotateX(-Math.PI / 2);
        var pos = tGeo.attributes.position;
        var cols = new Float32Array(pos.count * 3);
        var grass = new THREE.Color(reg[2]), grassDark = new THREE.Color(reg[2]).multiplyScalar(0.84);
        var sand = new THREE.Color(0xf3dfa8), wet = new THREE.Color(0xcab37c), rock = new THREE.Color(0x9ca3af), plateauTop = new THREE.Color(reg[2]).lerp(new THREE.Color(0xd9f99d), 0.32);
        var tmp = new THREE.Color();
        for (var i = 0; i < pos.count; i++) {
          var x = pos.getX(i), z = pos.getZ(i);
          var hh = terrainH(x, z);
          pos.setY(i, hh);
          var e = isleE(x, z), dRiver = Math.abs(x - riverX(z));
          if (hh < -0.05) tmp.copy(e > 0.93 ? sand : wet);
          else if (e > 0.9 || dRiver < 1.25) tmp.copy(sand).lerp(grass, e > 0.9 ? smooth(0.93, 0.9, e) : smooth(1.08, 1.28, dRiver));
          else tmp.copy(((Math.floor(x * 1.25) + Math.floor(z * 1.25)) % 2) ? grass : grassDark);
          if (hh > 0.15 && hh < PLATEAU_H - 0.05 && stairH(x, z) == null) tmp.copy(rock);
          else if (hh >= PLATEAU_H - 0.05) tmp.copy(plateauTop);
          cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
        }
        tGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
        tGeo.computeVertexNormals();
        var terrain = new THREE.Mesh(tGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
        terrain.receiveShadow = true;
        scene.add(terrain);

        /* ---- Central Sparkling River ---- */
        var rGeo = new THREE.PlaneGeometry(2.8, W_HALF_Z * 2, 6, 56);
        rGeo.rotateX(-Math.PI / 2);
        var rp = rGeo.attributes.position;
        for (var ri = 0; ri < rp.count; ri++) {
          var rz = rp.getZ(ri);
          rp.setX(ri, rp.getX(ri) * 0.62 + riverX(rz));
          rp.setY(ri, -0.28);
        }
        rGeo.computeVertexNormals();
        var river = new THREE.Mesh(rGeo, new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, transparent: true, opacity: 0.9, emissive: 0x0284c7, emissiveIntensity: 0.15 }));
        scene.add(river);

        var obstacles = [];
        function block(ox, oz, orad) { obstacles.push({ x: ox, z: oz, r: orad }); }
        function blockRect(x0, z0, x1, z1) { obstacles.push({ rect: [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)] }); }

        /* ---- Single Arched Wooden & Stone Bridge (Mid Height) ---- */
        var bcx = riverX(BRIDGE_Z);
        var bridge = new THREE.Group();
        var plankMat = mStd(0xb7791f, 0.68), railMat = mStd(0x78350f, 0.7), pillarMat = mStd(0xd6d3d1, 0.7);
        for (var bp = 0; bp < 12; bp++) {
          var bxx = -BRIDGE_HALF_LEN + (bp + 0.5) * (BRIDGE_HALF_LEN * 2 / 12);
          var bhh = bridgeDeck(bcx + bxx, BRIDGE_Z);
          add(bridge, G('plank', function () { return new THREE.BoxGeometry(BRIDGE_HALF_LEN * 2 / 12 - 0.02, 0.09, BRIDGE_HALF_W * 2); }), plankMat, bcx + bxx, bhh - 0.04, BRIDGE_Z);
        }
        // Stone corner bridge bollards (inspired by Photo 1!)
        [-BRIDGE_HALF_LEN, BRIDGE_HALF_LEN].forEach(function (endX) {
          [-BRIDGE_HALF_W, BRIDGE_HALF_W].forEach(function (endZ) {
            add(bridge, G('bollard', function () { return new THREE.BoxGeometry(0.24, 0.48, 0.24); }), pillarMat, bcx + endX, 0.26, BRIDGE_Z + endZ);
          });
        });
        [-1, 1].forEach(function (side) {
          for (var rpi = 1; rpi <= 5; rpi++) {
            var px = bcx - BRIDGE_HALF_LEN + rpi * (BRIDGE_HALF_LEN * 2 / 6);
            add(bridge, G('bpost', function () { return new THREE.BoxGeometry(0.08, 0.42, 0.08); }), railMat, px, bridgeDeck(px, BRIDGE_Z) + 0.2, BRIDGE_Z + side * (BRIDGE_HALF_W - 0.05));
          }
          for (var rs = 0; rs < 6; rs++) {
            var ax = bcx - BRIDGE_HALF_LEN + rs * (BRIDGE_HALF_LEN * 2 / 6), bx2 = ax + BRIDGE_HALF_LEN * 2 / 6;
            var ay = bridgeDeck(Math.max(ax, bcx - BRIDGE_HALF_LEN + 0.01), BRIDGE_Z) + 0.38, by = bridgeDeck(Math.min(bx2, bcx + BRIDGE_HALF_LEN - 0.01), BRIDGE_Z) + 0.38;
            var len = Math.hypot(bx2 - ax, by - ay);
            var rail = add(bridge, new THREE.BoxGeometry(len, 0.06, 0.06), railMat, (ax + bx2) / 2, (ay + by) / 2, BRIDGE_Z + side * (BRIDGE_HALF_W - 0.05));
            rail.rotation.z = Math.atan2(by - ay, bx2 - ax);
          }
        });
        scene.add(bridge);

        /* ---- Stone Stairs up to Top-Right Castle Plateau ---- */
        var stairMat = mStd(0xd6d3d1, 0.7), stairEdge = mStd(0x9ca3af, 0.8);
        var steps = 9;
        for (var st = 0; st < steps; st++) {
          var z0 = STAIR_Z0 + st * (STAIR_Z1 - STAIR_Z0) / steps;
          var yTop = PLATEAU_H * (1 - (st + 0.5) / steps);
          add(scene, G('step', function () { return new THREE.BoxGeometry(STAIR_X1 - STAIR_X0, 0.14, (STAIR_Z1 - STAIR_Z0) / steps + 0.02); }), stairMat, (STAIR_X0 + STAIR_X1) / 2, yTop + 0.02, z0 + (STAIR_Z1 - STAIR_Z0) / steps / 2);
        }
        [STAIR_X0 - 0.1, STAIR_X1 + 0.1].forEach(function (sx) {
          var wall = add(scene, new THREE.BoxGeometry(0.2, 0.5, STAIR_Z1 - STAIR_Z0 + 0.3), stairEdge, sx, PLATEAU_H / 2 + 0.05, (STAIR_Z0 + STAIR_Z1) / 2);
          wall.rotation.x = Math.atan2(PLATEAU_H, STAIR_Z1 - STAIR_Z0);
          blockRect(sx - 0.12, STAIR_Z0, sx + 0.12, STAIR_Z1);
        });

        /* ---- Brick Village Plaza + Fountain + 3 Original Crew NPCs with Quest Bubbles! ---- */
        var plaza = new THREE.Mesh(new THREE.CylinderGeometry(PLAZA.r, PLAZA.r + 0.05, 0.06, 40), mStd(0xe79c63, 0.8));
        plaza.position.set(PLAZA.x, 0.03, PLAZA.z); plaza.receiveShadow = true; scene.add(plaza);
        var fountain = new THREE.Group(); fountain.position.set(PLAZA.x, 0, PLAZA.z); scene.add(fountain);
        add(fountain, new THREE.CylinderGeometry(0.68, 0.78, 0.32, 24), mStd(0xe7e5e4, 0.6), 0, 0.18, 0);
        add(fountain, new THREE.CylinderGeometry(0.56, 0.56, 0.06, 24), mStd(0x38bdf8, 0.15, 0x0ea5e9, 0.25), 0, 0.33, 0, false);
        var jet = add(fountain, new THREE.CylinderGeometry(0.05, 0.09, 0.48, 10), new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.78, emissive: 0x38bdf8, emissiveIntensity: 0.35 }), 0, 0.68, 0, false);
        block(PLAZA.x, PLAZA.z, 0.85);

        /* ---- Curved-Roof Storybook Cottages, Spinning Waterwheel, Cave, Arena, Magic Tower, Forest Hut & Royal Castle ---- */
        var waterwheel = null;
        function addCurvedStorybookRoof(parent, wdt, dep, y, col) {
          // Barrel-arch storybook roof inspired by Photo 1!
          var arch = new THREE.Mesh(new THREE.CylinderGeometry(wdt * 0.58, wdt * 0.58, dep + 0.24, 20, 1, false, 0, Math.PI), mStd(col, 0.48));
          arch.rotation.z = Math.PI / 2;
          arch.rotation.y = Math.PI / 2;
          arch.scale.set(1, 0.78, 1);
          arch.position.set(0, y, 0);
          arch.castShadow = true;
          parent.add(arch);
        }
        function windowsOn(g, wdt, y, z) {
          [-wdt * 0.28, wdt * 0.28].forEach(function (wx) {
            add(g, G('win', function () { return new THREE.BoxGeometry(0.32, 0.3, 0.05); }), mStd(0xfef08a, 0.3, 0xfbbf24, 0.65), wx, y, z, false);
          });
        }

        BUILDINGS.forEach(function (b) {
          var g = new THREE.Group(); g.position.set(b.bx, 0, b.bz);
          if (b.kind === 'home' || b.kind === 'guild') {
            var isGuild = b.kind === 'guild';
            var wdt = 1.95, dep = 1.55;
            add(g, new THREE.BoxGeometry(wdt, 1.2, dep), mStd(0xfef3c7, 0.72), 0, 0.6, 0);
            add(g, new THREE.BoxGeometry(wdt + 0.14, 0.18, dep + 0.14), mStd(0xa8a29e, 0.8), 0, 0.09, 0);
            addCurvedStorybookRoof(g, wdt, dep, 1.18, isGuild ? 0x2563eb : 0xef4444);
            add(g, new THREE.BoxGeometry(0.46, 0.74, 0.06), mStd(0x78350f, 0.6), 0, 0.4, dep / 2 + 0.02);
            windowsOn(g, wdt, 0.78, dep / 2 + 0.02);
            if (isGuild) {
              // Spinning wooden waterwheel on the east wall facing the river (Photo 1!)
              waterwheel = new THREE.Group();
              waterwheel.position.set(wdt / 2 + 0.14, 0.68, 0);
              add(waterwheel, new THREE.TorusGeometry(0.58, 0.07, 8, 20), mStd(0x78350f, 0.7), 0, 0, 0);
              waterwheel.children[0].rotation.y = Math.PI / 2;
              for (var spk = 0; spk < 8; spk++) {
                var paddle = add(waterwheel, new THREE.BoxGeometry(0.18, 1.16, 0.07), mStd(0x92400e, 0.7), 0, 0, 0);
                paddle.rotation.x = (spk / 8) * Math.PI;
              }
              g.add(waterwheel);
            }
            blockRect(b.bx - wdt / 2 - 0.12, b.bz - dep / 2 - 0.12, b.bx + wdt / 2 + 0.18, b.bz + dep / 2 + 0.12);
          } else if (b.kind === 'shop') {
            g.rotation.y = Math.PI / 2;
            add(g, new THREE.BoxGeometry(1.7, 1.1, 1.3), mStd(0xfce7f3, 0.7), 0, 0.55, 0);
            for (var aw = 0; aw < 6; aw++) {
              var stp = add(g, new THREE.BoxGeometry(1.7 / 6, 0.05, 0.75), mStd(aw % 2 ? 0xffffff : 0xf43f5e, 0.55), -0.85 + (aw + 0.5) * (1.7 / 6), 1.14, 0.48);
              stp.rotation.x = 0.35;
            }
            blockRect(b.bx - 0.85, b.bz - 0.95, b.bx + 0.85, b.bz + 0.95);
          } else if (b.kind === 'cave') {
            // Sculpted Rocky Cavern Entrance with glowing dungeon crystals & torches (Prompt 1!)
            var rkMat = mStd(0x78716c, 0.85), darkMat = mStd(0x0f172a, 0.95);
            add(g, new THREE.DodecahedronGeometry(1.15, 0), rkMat, 0, 0.82, -0.15).scale.set(1.25, 0.95, 0.95);
            add(g, new THREE.DodecahedronGeometry(0.75, 0), rkMat, -0.9, 0.55, 0.1);
            add(g, new THREE.DodecahedronGeometry(0.75, 0), rkMat, 0.9, 0.55, 0.1);
            add(g, new THREE.CylinderGeometry(0.55, 0.62, 0.92, 16), darkMat, 0, 0.46, 0.55).rotation.x = Math.PI / 2;
            add(g, new THREE.ConeGeometry(0.16, 0.55, 6), mStd(0xa855f7, 0.2, 0x9333ea, 0.85), -0.78, 0.38, 0.72);
            add(g, new THREE.ConeGeometry(0.14, 0.48, 6), mStd(0x38bdf8, 0.2, 0x0ea5e9, 0.85), 0.78, 0.34, 0.72);
            block(b.bx, b.bz, 1.22);
          } else if (b.kind === 'arena') {
            // Circular Tiered Stone Colosseum Arena (matching world-map.jpg!)
            add(g, new THREE.CylinderGeometry(1.38, 1.48, 0.45, 28, 1, true), mStd(0xd6d3d1, 0.7), 0, 0.24, 0);
            add(g, new THREE.TorusGeometry(1.4, 0.12, 8, 28), mStd(0xe7e5e4, 0.65), 0, 0.46, 0).rotation.x = Math.PI / 2;
            add(g, new THREE.CylinderGeometry(1.32, 1.32, 0.06, 28), mStd(0xfde68a, 0.85), 0, 0.04, 0);
            [-1.1, 1.1].forEach(function (px3) {
              add(g, new THREE.BoxGeometry(0.26, 0.72, 0.26), mStd(0xa8a29e), px3, 0.36, 0.92);
              add(g, new THREE.BoxGeometry(0.32, 0.22, 0.03), mStd(0xef4444), px3 + 0.15, 0.88, 0.92);
            });
            block(b.bx, b.bz, 1.36);
          } else if (b.kind === 'tower') {
            // Crooked Purple Wizard Magic Tower (matching world-map.jpg!)
            add(g, new THREE.CylinderGeometry(0.72, 0.92, 1.85, 18), mStd(0xe7e5e4, 0.65), 0, 0.92, 0);
            add(g, new THREE.CylinderGeometry(0.84, 0.78, 0.28, 18), mStd(0x6d28d9, 0.5), 0, 1.9, 0);
            var spire = add(g, new THREE.ConeGeometry(0.98, 1.35, 18), mStd(0x7c3aed, 0.45), 0, 2.65, 0);
            spire.rotation.z = -0.1;
            add(g, new THREE.SphereGeometry(0.16, 12, 10), mStd(0x7dd3fc, 0.2, 0x38bdf8, 0.95), 0.14, 3.36, 0, false);
            add(g, new THREE.BoxGeometry(0.45, 0.72, 0.08), mStd(0x4c1d95), 0, 0.38, 0.86);
            windowsOn(g, 0.9, 1.25, 0.78);
            block(b.bx, b.bz, 1.05);
          } else if (b.kind === 'hut') {
            // Cozy Forest Evolution Cabin
            add(g, new THREE.BoxGeometry(1.75, 1.15, 1.45), mStd(0x92400e, 0.78), 0, 0.58, 0);
            var hRoof = add(g, new THREE.ConeGeometry(1.42, 0.95, 4), mStd(0x65a30d, 0.65), 0, 1.6, 0);
            hRoof.rotation.y = Math.PI / 4;
            add(g, new THREE.BoxGeometry(0.44, 0.7, 0.06), mStd(0x451a03), 0, 0.36, 0.74);
            windowsOn(g, 1.5, 0.72, 0.74);
            blockRect(b.bx - 0.95, b.bz - 0.82, b.bx + 0.95, b.bz + 0.82);
          }
          scene.add(g);
        });

        /* ---- Royal Castle in Top-Right Plateau Corner (matching world-map.jpg!) ---- */
        var castle = new THREE.Group();
        castle.position.set(BOSS_CASTLE.bx, PLATEAU_H, BOSS_CASTLE.bz);
        castle.rotation.y = -0.35;
        var cStone = mStd(0xe7e5e4, 0.65);
        add(castle, new THREE.BoxGeometry(2.5, 1.55, 1.9), cStone, 0, 0.78, 0);
        add(castle, new THREE.BoxGeometry(0.9, 2.2, 0.9), cStone, 0, 1.1, -0.2);
        add(castle, new THREE.ConeGeometry(0.72, 0.95, 12), mStd(0xdc2626, 0.45), 0, 2.68, -0.2);
        [[-1.2, -0.9, 0xdc2626], [1.2, -0.9, 0x2563eb], [-1.2, 0.9, 0xd97706], [1.2, 0.9, 0x2563eb]].forEach(function (tw) {
          add(castle, new THREE.CylinderGeometry(0.4, 0.44, 1.85, 14), cStone, tw[0], 0.92, tw[1]);
          add(castle, new THREE.ConeGeometry(0.52, 0.76, 14), mStd(tw[2], 0.45), tw[0], 2.22, tw[1]);
        });
        add(castle, new THREE.BoxGeometry(0.68, 0.95, 0.1), mStd(0x78350f, 0.7), 0, 0.48, 0.96);
        scene.add(castle);
        blockRect(BOSS_CASTLE.bx - 1.55, BOSS_CASTLE.bz - 1.35, BOSS_CASTLE.bx + 1.55, BOSS_CASTLE.bz + 1.15);

        /* ---- Swaying 3D Tall Grass Patches (Right Bank) ---- */
        var grassBlades = [];
        var bladeGeo = new THREE.ConeGeometry(0.075, 0.56, 5);
        var bladeMat1 = mStd(0x16a34a, 0.65), bladeMat2 = mStd(0x22c55e, 0.6);
        TALL_GRASS_ZONES.forEach(function (gz) {
          for (var gi = 0; gi < 38; gi++) {
            var ang = (gi / 38) * Math.PI * 2 + (gi % 5) * 0.4;
            var rad = 0.2 + ((gi * 17) % 100) / 100 * (gz.r - 0.15);
            var bx3 = gz.x + Math.cos(ang) * rad, bz3 = gz.z + Math.sin(ang) * rad;
            var bl = add(scene, bladeGeo, gi % 2 ? bladeMat1 : bladeMat2, bx3, terrainH(bx3, bz3) + 0.26, bz3);
            bl.userData.ph = gi * 0.5;
            grassBlades.push(bl);
          }
        });

        /* ---- Riverbank Fence & Cozy Border Trees ---- */
        var fenceMat = mStd(0xf5f5f4, 0.6);
        for (var fz = -5.2; fz <= 5.2; fz += 0.65) {
          if (Math.abs(fz - BRIDGE_Z) < 1.05) continue;
          var fx2 = riverX(fz) - 1.32;
          if (isleE(fx2, fz) > 0.89) continue;
          add(scene, G('fpost', function () { return new THREE.BoxGeometry(0.08, 0.42, 0.08); }), fenceMat, fx2, 0.21, fz);
          block(fx2, fz, 0.17);
        }

        var trunkMat = mStd(0x854d0e, 0.8);
        var leafCols = [0x22c55e, 0x16a34a, 0x4ade80, 0x15803d];
        var treeSpots = [
          [-10.2, -2.4], [-9.9, -4.3], [-6.6, -4.9], [-2.9, -4.9],
          [-10.1, 2.2], [-9.7, 4.7], [-6.3, 5.1], [-2.8, 5.2],
          [0.5, -5.0], [4.7, -4.8], [0.4, 5.1], [3.2, 5.2], [5.9, 5.1],
          [9.3, 2.2], [9.1, 4.7], [9.8, -0.4], [9.6, -4.4]
        ];
        treeSpots.forEach(function (tp, ti) {
          if (isleE(tp[0], tp[1]) > 0.9) return;
          var tg = new THREE.Group();
          var th0 = terrainH(tp[0], tp[1]);
          tg.position.set(tp[0], th0, tp[1]);
          add(tg, G('trk', function () { return new THREE.CylinderGeometry(0.13, 0.18, 0.65, 8); }), trunkMat, 0, 0.32, 0);
          var lm = mStd(leafCols[ti % leafCols.length], 0.72);
          add(tg, G('crw', function () { return new THREE.SphereGeometry(0.55, 12, 10); }), lm, 0, 0.95, 0);
          add(tg, G('crw2', function () { return new THREE.SphereGeometry(0.38, 10, 8); }), lm, 0.24, 0.8, 0.12);
          scene.add(tg);
          block(tp[0], tp[1], 0.42);
        });

        /* ---- Village Plaza Crew NPCs with Floating Quest Bubbles (Photos 5, 8, 13!) ---- */
        function makeIconBubble(emoji, bgHex) {
          var cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
          var c2 = cv.getContext('2d');
          c2.fillStyle = bgHex || '#fef08a';
          c2.beginPath(); c2.arc(64, 56, 44, 0, Math.PI * 2); c2.fill();
          c2.lineWidth = 7; c2.strokeStyle = '#ffffff'; c2.stroke();
          c2.font = '50px sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
          c2.fillText(emoji, 64, 58);
          var tx = new THREE.CanvasTexture(cv);
          if (THREE.SRGBColorSpace) tx.colorSpace = THREE.SRGBColorSpace;
          var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true }));
          sp.scale.set(0.62, 0.62, 1);
          sp.renderOrder = 12;
          return sp;
        }
        var npcGroup = [];
        [
          { x: -5.3, z: -0.6, cls: 'archmage', icon: '⭐', bg: '#fde047', act: function () { openGuildCommissions(selGrade); } },
          { x: -6.9, z: -0.5, cls: 'cleric',   icon: '➕', bg: '#86efac', act: function () { openMagicTowerModal(selGrade); } },
          { x: -6.2, z: 1.35, cls: 'knight',   icon: '🧱', bg: '#93c5fd', act: function () { if (global.BKWorld && global.BKWorld.open) global.BKWorld.open(); else global.BKQuest.open('hero'); } }
        ].forEach(function (np) {
          var nm = global.BKQuest3D.createHero(np.cls, false);
          nm.scale.setScalar(0.64);
          nm.position.set(np.x, terrainH(np.x, np.z), np.z);
          var bub = makeIconBubble(np.icon, np.bg);
          bub.position.set(0, 1.85, 0);
          nm.add(bub);
          nm.userData.npcAct = np.act;
          nm.userData.bub = bub;
          scene.add(nm);
          npcGroup.push(nm);
          block(np.x, np.z, 0.34);
        });

        /* ---- Drifting Clouds ---- */
        var clouds = [];
        for (var cI = 0; cI < 6; cI++) {
          var cg = new THREE.Group();
          [[0, 0, 0, 1], [0.9, -0.1, 0.1, 0.8], [-0.9, -0.1, 0, 0.75]].forEach(function (c) {
            add(cg, G('cl', function () { return new THREE.SphereGeometry(0.8, 12, 10); }), mStd(0xffffff, 0.9), c[0], c[1], c[2], false).scale.setScalar(c[3]);
          });
          cg.position.set(-16 + cI * 6.5, 7.2 + (cI % 3), -9 - (cI % 2) * 3);
          scene.add(cg); clouds.push(cg);
        }

        /* =================== WALK GRID + A* =================== */
        var walk = new Uint8Array(GX * GZ), hgt = new Float32Array(GX * GZ);
        function cellCenter(ix, iz) { return { x: -W_HALF_X + (ix + 0.5) * CELL, z: -W_HALF_Z + (iz + 0.5) * CELL }; }
        function cellOf(x, z) { return { ix: Math.floor((x + W_HALF_X) / CELL), iz: Math.floor((z + W_HALF_Z) / CELL) }; }
        function blockedByObstacle(x, z) {
          for (var k = 0; k < obstacles.length; k++) {
            var o = obstacles[k];
            if (o.rect) { if (x >= o.rect[0] && x <= o.rect[2] && z >= o.rect[1] && z <= o.rect[3]) return true; }
            else if (Math.hypot(x - o.x, z - o.z) < o.r) return true;
          }
          return false;
        }
        for (var iz = 0; iz < GZ; iz++) {
          for (var ix = 0; ix < GX; ix++) {
            var c0 = cellCenter(ix, iz), k2 = iz * GX + ix;
            var gh = groundH(c0.x, c0.z);
            hgt[k2] = gh;
            var ok = gh > -0.12 && isleE(c0.x, c0.z) < 0.95 && !blockedByObstacle(c0.x, c0.z);
            walk[k2] = ok ? 1 : 0;
          }
        }
        function walkableAt(x, z) {
          var c = cellOf(x, z);
          if (c.ix < 0 || c.iz < 0 || c.ix >= GX || c.iz >= GZ) return false;
          return walk[c.iz * GX + c.ix] === 1;
        }
        function stepOK(ax, az, bx3, bz3) {
          if (!walkableAt(bx3, bz3)) return false;
          return Math.abs(groundH(ax, az) - groundH(bx3, bz3)) <= 0.22;
        }
        function nearestWalkable(x, z) {
          var c = cellOf(x, z);
          for (var rr = 0; rr < 24; rr++) {
            for (var dz = -rr; dz <= rr; dz++) for (var dx = -rr; dx <= rr; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dz)) !== rr) continue;
              var jx = c.ix + dx, jz = c.iz + dz;
              if (jx < 0 || jz < 0 || jx >= GX || jz >= GZ) continue;
              if (walk[jz * GX + jx]) return { ix: jx, iz: jz };
            }
          }
          return null;
        }
        function losClear(a, b) {
          var d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(2, Math.ceil(d / 0.12));
          var px4 = a.x, pz4 = a.z;
          for (var s2 = 1; s2 <= n; s2++) {
            var qx = a.x + (b.x - a.x) * s2 / n, qz = a.z + (b.z - a.z) * s2 / n;
            if (!stepOK(px4, pz4, qx, qz)) return false;
            px4 = qx; pz4 = qz;
          }
          return true;
        }
        function astar(sx, sz, tx, tz) {
          var s = cellOf(sx, sz), t = nearestWalkable(tx, tz);
          if (!t) return null;
          if (s.ix < 0 || s.iz < 0 || s.ix >= GX || s.iz >= GZ || !walk[s.iz * GX + s.ix]) { var ns = nearestWalkable(sx, sz); if (!ns) return null; s = ns; }
          var N = GX * GZ, gS = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
          var start = s.iz * GX + s.ix, goal = t.iz * GX + t.ix;
          var open = [start]; gS[start] = 0;
          function hfun(k) { var ax = k % GX, az = (k / GX) | 0; return Math.hypot(ax - t.ix, az - t.iz); }
          var fS = new Float32Array(N).fill(1e9); fS[start] = hfun(start);
          var DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
          var guard = 0;
          while (open.length && guard++ < 20000) {
            var bi = 0;
            for (var oi = 1; oi < open.length; oi++) if (fS[open[oi]] < fS[open[bi]]) bi = oi;
            var cur = open[bi];
            if (cur === goal) break;
            open.splice(bi, 1);
            closed[cur] = 1;
            var cx = cur % GX, cz = (cur / GX) | 0;
            for (var di = 0; di < 8; di++) {
              var nx2 = cx + DIRS[di][0], nz2 = cz + DIRS[di][1];
              if (nx2 < 0 || nz2 < 0 || nx2 >= GX || nz2 >= GZ) continue;
              var nk = nz2 * GX + nx2;
              if (closed[nk] || !walk[nk]) continue;
              if (DIRS[di][2] > 1 && (!walk[cz * GX + nx2] || !walk[nz2 * GX + cx])) continue;
              if (Math.abs(hgt[nk] - hgt[cur]) > 0.22) continue;
              var ng = gS[cur] + DIRS[di][2];
              if (ng < gS[nk]) {
                gS[nk] = ng; came[nk] = cur; fS[nk] = ng + hfun(nk);
                if (open.indexOf(nk) < 0) open.push(nk);
              }
            }
          }
          if (came[goal] < 0 && goal !== start) return null;
          var path = [], k3 = goal;
          while (k3 >= 0 && k3 !== start) { var cc = cellCenter(k3 % GX, (k3 / GX) | 0); path.unshift(cc); k3 = came[k3]; }
          var out = [], from = { x: sx, z: sz }, iIdx = 0;
          while (iIdx < path.length) {
            var far = iIdx;
            for (var j = path.length - 1; j > iIdx; j--) { if (losClear(from, path[j])) { far = j; break; } }
            out.push(path[far]);
            from = path[far];
            iIdx = far + 1;
          }
          return out;
        }

        /* ---- Wide Winding Dirt Roads Connecting Village -> Bridge -> 6 Route Monsters -> Castle ---- */
        var roadMat = mStd(0xe6be8a, 0.88), roadGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.045, 12);
        var roadPairs = [
          [[-10.2, 0.25], [PLAZA.x, PLAZA.z]],
          [[PLAZA.x, PLAZA.z], [-8.2, -1.8]],
          [[PLAZA.x, PLAZA.z], [-4.6, -1.85]],
          [[PLAZA.x, PLAZA.z], [-7.55, 2.35]],
          [[PLAZA.x, PLAZA.z], [-4.5, 2.25]],
          [[PLAZA.x, PLAZA.z], [0.9, 0.35]],
          [[0.9, 0.35], [2.35, 1.45]],
          [[2.35, 1.45], [3.9, 0.65]],
          [[0.9, 0.35], [2.15, -1.55]],
          [[2.15, -1.55], [3.0, -2.35]],
          [[2.15, -1.55], [4.3, -1.45]],
          [[3.9, 0.65], [6.65, 3.05]],
          [[6.65, 3.05], [7.1, 2.65]],
          [[6.65, 3.05], [7.4, -1.45]]
        ];
        var roadDots = 0;
        roadPairs.forEach(function (pr) {
          if (roadDots > 520) return;
          var route = astar(pr[0][0], pr[0][1], pr[1][0], pr[1][1]);
          if (!route) return;
          var prev = { x: pr[0][0], z: pr[0][1] };
          route.forEach(function (wp) {
            var dd = Math.hypot(wp.x - prev.x, wp.z - prev.z), cnt = Math.floor(dd / 0.48);
            for (var q = 1; q <= cnt; q++) {
              var rx = prev.x + (wp.x - prev.x) * q / (cnt + 1), rz = prev.z + (wp.z - prev.z) * q / (cnt + 1);
              if (bridgeDeck(rx, rz) != null || stairH(rx, rz) != null) continue;
              if (Math.hypot(rx - PLAZA.x, rz - PLAZA.z) < PLAZA.r) continue;
              var dot = new THREE.Mesh(roadGeo, roadMat);
              dot.position.set(rx, terrainH(rx, rz) + 0.025, rz);
              dot.receiveShadow = true;
              scene.add(dot);
              roadDots++;
            }
            prev = wp;
          });
        });

        /* ---- Node Pads, 6 3D Route Monsters, 3D Castle Boss & Floating Labels ---- */
        var nodeMeshes = [], guards = [];
        function labelSprite(text, color) {
          var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
          var cx2 = cv.getContext('2d');
          cx2.font = 'bold 50px "Noto Sans TC", "Baloo 2", sans-serif';
          var tw = Math.min(488, cx2.measureText(text).width + 58);
          cx2.fillStyle = 'rgba(255,255,255,0.94)';
          var x0 = (512 - tw) / 2;
          cx2.beginPath();
          if (cx2.roundRect) cx2.roundRect(x0, 18, tw, 90, 38); else cx2.rect(x0, 18, tw, 90);
          cx2.fill();
          cx2.lineWidth = 6; cx2.strokeStyle = color || '#8b5cf6'; cx2.stroke();
          cx2.fillStyle = '#2b2348'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
          cx2.fillText(text, 256, 64, 462);
          var tex = new THREE.CanvasTexture(cv);
          if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
          spr.scale.set(2.45, 0.62, 1);
          spr.renderOrder = 10;
          return spr;
        }

        nodes.forEach(function (nd, idx) {
          var ng = new THREE.Group();
          var gy = groundH(nd.x, nd.z);
          ng.position.set(nd.x, gy + 0.02, nd.z);
          ng.userData.nodeIdx = idx;
          var col = nd.kind === 'boss' ? 0xf59e0b
                  : nd.kind === 'route' ? (nd.done ? 0x10b981 : 0xa855f7)
                  : nd.kind === 'wild' ? 0x16a34a : 0xec4899;

          add(ng, G('pad', function () { return new THREE.CylinderGeometry(0.58, 0.64, 0.06, 26); }), mStd(0xffffff, 0.4, col, 0.25), 0, 0.03, 0, false);
          var halo = add(ng, G('halo', function () { return new THREE.TorusGeometry(0.62, 0.05, 8, 26); }), mStd(col, 0.3, col, 0.72), 0, 0.07, 0, false);
          halo.rotation.x = Math.PI / 2;
          ng.userData.halo = halo;

          if (nd.kind === 'boss') {
            var bm = global.BKQuest3D.createEnemy('👹', true, selGrade);
            bm.scale.setScalar(0.72); bm.position.set(0.15, 0.04, -0.2); bm.rotation.y = -0.35;
            ng.add(bm); guards.push(bm);
          } else if (nd.kind === 'route') {
            var rmMesh = global.BKQuest3D.createEnemy(nd.mob, false, selGrade);
            rmMesh.scale.setScalar(0.72);
            rmMesh.position.set(0, 0.04, 0);
            rmMesh.rotation.y = -0.3;
            ng.add(rmMesh); guards.push(rmMesh);
          }

          var isBld = ['home', 'guild', 'shop', 'cave', 'arena', 'tower', 'hut'].indexOf(nd.kind) >= 0;
          var lab = labelSprite(nd.icon + ' ' + nd.label + (nd.done ? ' ✓' : ''), '#' + col.toString(16).padStart(6, '0'));
          lab.position.set(0, isBld ? 2.65 : (nd.kind === 'boss' ? 2.05 : 1.55), isBld ? -0.9 : 0);
          ng.add(lab);
          scene.add(ng);
          nodeMeshes.push(ng);
        });

        /* ---- Hero + Following 3D Partner ---- */
        var info = global.BKQuest.avatarInfo();
        var startNd = nodes[selectedNodeIdx] || nodes[0];
        var startC = nearestWalkable(startNd.x, startNd.z + 0.45);
        var sp0 = startC ? cellCenter(startC.ix, startC.iz) : { x: PLAZA.x, z: PLAZA.z + 1.1 };
        var hero3D = global.BKQuest3D.createHero(info ? info.cls : 'apprentice', info ? !!info.legend : false);
        hero3D.scale.setScalar(0.72);
        hero3D.position.set(sp0.x, groundH(sp0.x, sp0.z), sp0.z);
        scene.add(hero3D);
        getHeroPosFn = function () { return { x: hero3D.position.x, z: hero3D.position.z }; };

        var partner3D = null;
        function makePartner() {
          var inf = global.BKQuest.avatarInfo();
          if (partner3D) scene.remove(partner3D);
          partner3D = global.BKQuest3D.createPet(inf ? inf.petSp : 'dragon', inf ? Math.max(1, inf.petStage) : 1);
          partner3D.scale.setScalar(0.72);
          partner3D.position.set(hero3D.position.x - 0.5, hero3D.position.y, hero3D.position.z + 0.4);
          scene.add(partner3D);
        }
        makePartner();
        swapPartnerFn = makePartner;

        var trail = [];
        for (var ti = 0; ti < 20; ti++) trail.push({ x: hero3D.position.x, z: hero3D.position.z });

        /* ---- Roaming Tamed Companions on Village Lawn ---- */
        var P0 = global.BKQuest.data();
        var ranch = [];
        if (P0 && P0.pets) {
          var act = P0.pet ? P0.pet.sp : '';
          Object.keys(P0.pets).forEach(function (sp2, rIdx) {
            if (sp2 === act || ranch.length >= 5) return;
            var rp2 = global.BKQuest3D.createPet(sp2, Math.max(1, global.BKQuest.petStage(P0.pets[sp2])));
            rp2.scale.setScalar(0.58);
            var home = nearestWalkable(-9.3 + (rIdx % 3) * 0.85, -0.9 + Math.floor(rIdx / 3) * 0.8);
            var hc = home ? cellCenter(home.ix, home.iz) : { x: -8.5, z: -0.9 };
            rp2.position.set(hc.x, groundH(hc.x, hc.z), hc.z);
            rp2.userData.home = hc; rp2.userData.ph = rIdx * 1.7; rp2.userData.target = hc;
            scene.add(rp2); ranch.push(rp2);
          });
        }

        var pathQ = [], arriveIdx = -1, keys = {}, grassSteps = 0, lastStepSfx = 0;
        function goTo(x, z, nodeIdx) {
          var route = astar(hero3D.position.x, hero3D.position.z, x, z);
          if (route && route.length) { pathQ = route; arriveIdx = nodeIdx == null ? -1 : nodeIdx; }
        }
        moveHeroToNodeFn = function (idx) {
          var nd = nodes[idx];
          if (nd) goTo(nd.x, nd.z + 0.38, idx);
        };

        var marker = add(scene, new THREE.TorusGeometry(0.28, 0.04, 8, 24), mStd(0xfde047, 0.3, 0xf59e0b, 0.9), 0, 0, 0, false);
        marker.rotation.x = Math.PI / 2; marker.visible = false;

        /* ---- Camera & Controls ---- */
        var cam = { yaw: 0.0, pitch: 0.92, dist: 14.6 };
        stageEl.querySelectorAll('[data-cam]').forEach(function (b) {
          b.onclick = function (ev) {
            ev.stopPropagation();
            var a = b.getAttribute('data-cam');
            if (a === 'l') cam.yaw -= 0.3; else if (a === 'r') cam.yaw += 0.3;
            else if (a === 'in') cam.dist = Math.max(8, cam.dist - 1.6);
            else cam.dist = Math.min(22, cam.dist + 1.6);
          };
        });

        /* ---- Bind Virtual Touch D-Pad ---- */
        stageEl.querySelectorAll('[data-dp]').forEach(function (btn) {
          var code = btn.getAttribute('data-dp');
          var press = function (ev) {
            ev.preventDefault(); ev.stopPropagation();
            keys[code] = true; btn.classList.add('act');
          };
          var release = function (ev) {
            if (ev) { ev.preventDefault(); ev.stopPropagation(); }
            delete keys[code]; btn.classList.remove('act');
          };
          btn.addEventListener('pointerdown', press);
          btn.addEventListener('pointerup', release);
          btn.addEventListener('pointercancel', release);
          btn.addEventListener('pointerleave', release);
        });

        /* ---- Pointer Raycasting (Tap Ground / Nodes / NPCs) ---- */
        var ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), down = null;
        var cvs = renderer.domElement;
        cvs.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false }; });
        cvs.addEventListener('pointermove', function (e) {
          if (!down) return;
          var dx = e.clientX - down.x, dy = e.clientY - down.y;
          if (Math.abs(dx) + Math.abs(dy) > 7) down.moved = true;
          if (down.moved) {
            cam.yaw = down.yaw - dx * 0.006;
            cam.pitch = Math.max(0.45, Math.min(1.25, down.pitch + dy * 0.004));
          }
        });
        cvs.addEventListener('pointerup', function (e) {
          var wasTap = down && !down.moved;
          down = null;
          if (!wasTap) return;
          var rc = cvs.getBoundingClientRect();
          ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
          ray.setFromCamera(ndc, camera);

          var npcHit = ray.intersectObjects(npcGroup, true);
          if (npcHit.length) {
            var no = npcHit[0].object;
            while (no && !no.userData.npcAct) no = no.parent;
            if (no && no.userData.npcAct) { BKSfx.click(); no.userData.npcAct(); return; }
          }

          var nh = ray.intersectObjects(nodeMeshes, true);
          if (nh.length) {
            var o = nh[0].object;
            while (o && o.userData.nodeIdx == null) o = o.parent;
            if (o) {
              var idx = o.userData.nodeIdx;
              BKSfx.click();
              if (idx === selectedNodeIdx && Math.hypot(nodes[idx].x - hero3D.position.x, nodes[idx].z - hero3D.position.z) < 1.35) {
                actNode(nodes[idx]);
              } else {
                showScrollCard(idx);
                goTo(nodes[idx].x, nodes[idx].z + 0.35, idx);
              }
              return;
            }
          }
          var th = ray.intersectObject(terrain, false)[0] || ray.intersectObjects(bridge.children, false)[0];
          if (th) {
            var p2 = th.point;
            var nw = nearestWalkable(p2.x, p2.z);
            if (nw) {
              var tc = cellCenter(nw.ix, nw.iz);
              marker.position.set(tc.x, groundH(tc.x, tc.z) + 0.06, tc.z);
              marker.visible = true;
              goTo(tc.x, tc.z, null);
            }
          }
        });

        function onKeyDown(e) {
          if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
          if (document.querySelector('.bkow-modal')) return;
          if (e.code === 'KeyM') { e.preventDefault(); openWorldMapModal(); return; }
          if (!stageEl.getBoundingClientRect || stageEl.getBoundingClientRect().bottom < 0) return;
          if (/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|KeyW|KeyA|KeyS|KeyD)$/.test(e.code)) {
            keys[e.code] = true;
            if (e.code.indexOf('Arrow') === 0) e.preventDefault();
          }
        }
        function onKeyUp(e) { delete keys[e.code]; }
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        function onResize() {
          if (!stageEl.clientWidth || !stageEl.clientHeight) return;
          camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(stageEl.clientWidth, stageEl.clientHeight);
        }
        window.addEventListener('resize', onResize);

        /* ---- Main 3D Animation & Encounter Loop ---- */
        var alive = true, lastNear = -1;
        function animate(now) {
          if (!alive || !document.body.contains(cvs)) return;
          requestAnimationFrame(animate);
          var t = now * 0.001;
          var modalOpen = !!document.querySelector('.bkow-modal');

          var kx = modalOpen ? 0 : ((keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0));
          var kz = modalOpen ? 0 : ((keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0));
          var walking = false;
          if (kx || kz) {
            pathQ = []; marker.visible = false;
            var cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw);
            var mx = kx * cs + kz * sn, mz = -kx * sn + kz * cs, ml = Math.hypot(mx, mz) || 1;
            var spd = 0.078;
            var hx = hero3D.position.x, hz = hero3D.position.z;
            var nxp = hx + mx / ml * spd, nzp = hz + mz / ml * spd;
            if (stepOK(hx, hz, nxp, nzp)) { hero3D.position.x = nxp; hero3D.position.z = nzp; walking = true; }
            else if (stepOK(hx, hz, nxp, hz)) { hero3D.position.x = nxp; walking = true; }
            else if (stepOK(hx, hz, hx, nzp)) { hero3D.position.z = nzp; walking = true; }
            if (walking) hero3D.rotation.y = Math.atan2(mx, mz);
          } else if (!modalOpen && pathQ.length) {
            var wp2 = pathQ[0];
            var ddx = wp2.x - hero3D.position.x, ddz = wp2.z - hero3D.position.z, dist = Math.hypot(ddx, ddz);
            if (dist < 0.065) {
              pathQ.shift();
              if (!pathQ.length) {
                marker.visible = false;
                if (arriveIdx >= 0) {
                  showScrollCard(arriveIdx);
                  var arrNd = nodes[arriveIdx];
                  arriveIdx = -1;
                  if (arrNd && (arrNd.kind === 'route' || arrNd.kind === 'boss') && !arrNd.done && Date.now() > wildGraceUntil) {
                    actNode(arrNd);
                  }
                }
              }
            } else {
              var stp = Math.min(dist, 0.088);
              hero3D.position.x += ddx / dist * stp;
              hero3D.position.z += ddz / dist * stp;
              hero3D.rotation.y = Math.atan2(ddx, ddz);
              walking = true;
            }
          }

          var gy0 = groundH(hero3D.position.x, hero3D.position.z);
          hero3D.position.y = gy0 + (walking ? Math.abs(Math.sin(t * 13)) * 0.11 : Math.abs(Math.sin(t * 2.6)) * 0.03);
          if (hero3D.userData && hero3D.userData.armL && hero3D.userData.armR) {
            var swing = walking ? Math.sin(t * 13) * 0.55 : Math.sin(t * 2.5) * 0.08;
            hero3D.userData.armL.rotation.x = swing;
            hero3D.userData.armR.rotation.x = -swing;
            if (hero3D.userData.legL && hero3D.userData.legR) {
              hero3D.userData.legL.rotation.x = -swing * 0.8;
              hero3D.userData.legR.rotation.x = swing * 0.8;
            }
          }

          if (walking) {
            if (now - lastStepSfx > 270) {
              lastStepSfx = now;
              BKSfx.step(bridgeDeck(hero3D.position.x, hero3D.position.z) != null);
            }
            var last = trail[0];
            if (!last || Math.hypot(last.x - hero3D.position.x, last.z - hero3D.position.z) > 0.07) {
              trail.unshift({ x: hero3D.position.x, z: hero3D.position.z });
              if (trail.length > 20) trail.pop();
            }

            // Proximity highlight + auto-battle when walking directly into an undefeated Route Monster!
            var near = -1;
            for (var nn = 0; nn < nodes.length; nn++) {
              var ndDist = Math.hypot(nodes[nn].x - hero3D.position.x, nodes[nn].z - hero3D.position.z);
              if (ndDist < 0.85) {
                near = nn;
                if (!modalOpen && (nodes[nn].kind === 'route' || nodes[nn].kind === 'boss') && !nodes[nn].done && ndDist < 0.62 && Date.now() > wildGraceUntil) {
                  keys = {}; pathQ = [];
                  actNode(nodes[nn]);
                }
                break;
              }
            }
            if (near >= 0 && near !== lastNear && near !== selectedNodeIdx) showScrollCard(near);
            lastNear = near;

            // Walking through Tall Grass triggers authentic Wild Encounter!
            if (!modalOpen && Date.now() > wildGraceUntil) {
              var inGrass = TALL_GRASS_ZONES.some(function (gz) {
                return Math.hypot(hero3D.position.x - gz.x, hero3D.position.z - gz.z) < gz.r;
              });
              if (inGrass) {
                grassSteps++;
                if (grassSteps > 34) {
                  grassSteps = 0;
                  keys = {}; pathQ = [];
                  openWildEncounter(selGrade, null, function () { wildGraceUntil = Date.now() + 8500; renderShell(); });
                }
              }
            }
          }

          if (partner3D) {
            var crumb = trail[Math.min(10, trail.length - 1)];
            if (crumb) {
              var pdx = crumb.x - partner3D.position.x, pdz = crumb.z - partner3D.position.z, pd = Math.hypot(pdx, pdz);
              if (pd > 0.03) {
                var ps2 = Math.min(pd, 0.092);
                partner3D.position.x += pdx / pd * ps2;
                partner3D.position.z += pdz / pd * ps2;
                partner3D.rotation.y = Math.atan2(pdx, pdz);
              }
              var py0 = groundH(partner3D.position.x, partner3D.position.z);
              partner3D.position.y = py0 + (pd > 0.05 ? Math.abs(Math.sin(t * 14 + 1)) * 0.14 : Math.abs(Math.sin(t * 3.2 + 1)) * 0.05);
            }
          }

          if (waterwheel) waterwheel.rotation.x = t * 1.35;
          grassBlades.forEach(function (bl) {
            var rustle = Math.hypot(bl.position.x - hero3D.position.x, bl.position.z - hero3D.position.z) < 0.7 ? 0.35 : 0.11;
            bl.rotation.z = Math.sin(t * 3.2 + bl.userData.ph) * rustle;
          });
          npcGroup.forEach(function (nm, ni) {
            if (nm.userData.bub) nm.userData.bub.position.y = 1.85 + Math.sin(t * 3.4 + ni) * 0.1;
          });
          guards.forEach(function (gm2, gi) { gm2.position.y = 0.04 + Math.abs(Math.sin(t * 2.6 + gi)) * 0.08; gm2.rotation.y = -0.35 + Math.sin(t * 1.1 + gi) * 0.35; });
          nodeMeshes.forEach(function (ng2, ni2) {
            var hl = ng2.userData.halo;
            if (hl) { var on = ni2 === selectedNodeIdx; hl.scale.setScalar(on ? 1 + Math.sin(t * 5) * 0.09 : 1); }
          });
          ranch.forEach(function (rp3) {
            var u = rp3.userData;
            if (!u.next || now > u.next) {
              var cand = { x: u.home.x + (Math.random() - 0.5) * 2.0, z: u.home.z + (Math.random() - 0.5) * 1.5 };
              if (walkableAt(cand.x, cand.z)) u.target = cand;
              u.next = now + 2500 + Math.random() * 2500;
            }
            var rx2 = u.target.x - rp3.position.x, rz2 = u.target.z - rp3.position.z, rd = Math.hypot(rx2, rz2);
            if (rd > 0.04) {
              var nx3 = rp3.position.x + rx2 / rd * 0.025, nz3 = rp3.position.z + rz2 / rd * 0.025;
              if (stepOK(rp3.position.x, rp3.position.z, nx3, nz3)) { rp3.position.x = nx3; rp3.position.z = nz3; rp3.rotation.y = Math.atan2(rx2, rz2); }
              else u.next = 0;
            }
            rp3.position.y = groundH(rp3.position.x, rp3.position.z) + Math.abs(Math.sin(t * 6 + u.ph)) * (rd > 0.04 ? 0.08 : 0.02);
          });
          jet.scale.y = 1 + Math.sin(t * 6) * 0.15;
          if (marker.visible) marker.rotation.z = t * 3;
          clouds.forEach(function (c3, ci) { c3.position.x += 0.004 + ci * 0.0006; if (c3.position.x > 22) c3.position.x = -22; });

          var lx = hero3D.position.x * 0.76, lz = hero3D.position.z * 0.72;
          var tgx = lx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
          var tgy = Math.sin(cam.pitch) * cam.dist + 0.55;
          var tgz = lz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
          camera.position.x += (tgx - camera.position.x) * 0.085;
          camera.position.y += (tgy - camera.position.y) * 0.085;
          camera.position.z += (tgz - camera.position.z) * 0.085;
          camera.lookAt(lx, 0.35, lz);
          renderer.render(scene, camera);
        }
        camera.position.set(hero3D.position.x * 0.76, Math.sin(cam.pitch) * cam.dist, hero3D.position.z * 0.72 + Math.cos(cam.pitch) * cam.dist);
        requestAnimationFrame(animate);

        worldCleanup = function () {
          alive = false;
          swapPartnerFn = null;
          window.removeEventListener('keydown', onKeyDown);
          window.removeEventListener('keyup', onKeyUp);
          window.removeEventListener('resize', onResize);
          try { renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (e) {}
        };
      });
    }

    renderShell();
    window.addEventListener('bkq-updated', refreshHud);
  }

  function attachToQuest() {
    if (global.BKQuest) {
      global.BKQuest.mountMainStream = mountOverworld;
      global.BKQuest.openEvolutionDex = openEvolutionDex;
      global.BKQuest.openWildEncounter = openWildEncounter;
    }
  }
  attachToQuest();
  window.addEventListener('DOMContentLoaded', attachToQuest);

  global.BKOverworld3D = {
    mount: mountOverworld,
    openBattle: openBattle,
    openEvolutionDex: openEvolutionDex,
    openWildEncounter: openWildEncounter,
    openGuildCommissions: openGuildCommissions,
    openExerciseDungeons: openExerciseDungeons
  };
})(window);
