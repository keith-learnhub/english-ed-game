/* mp-fix.js — makes multiplayer rooms start reliably.
 * Loaded right after the main game script in multiplayer.html.
 *
 * Problems fixed:
 * 1. Player id was stored in localStorage, so two tabs/windows of the same
 *    browser shared one id (the 2nd player replaced the 1st, or the host
 *    tab lost its host role). Now every tab gets its own id.
 * 2. Only the host's tab can move the game forward (waiting → countdown →
 *    questions). If the host tab was in the background (browsers slow down
 *    timers in hidden tabs), closed, or offline, the room stayed on
 *    "正在等玩家加入…" forever. Now every player sends a heartbeat and, if the
 *    host goes silent, the next active player takes over as host automatically.
 * 0. (main bug) After a 2nd player joined, the chat list became an object in
 *    Firebase and every poll crashed before the host could start the game.
 * 3. A network request that never answered could freeze polling for good, and
 *    one failed request kicked players out with "房間已關閉". Requests now time
 *    out after 6s and a failed poll keeps the last known room state.
 */
(function () {
  'use strict';
  if (typeof fget !== 'function' || typeof drive !== 'function') return;

  /* ---------- 1. one player id per tab ---------- */
  var TAB_KEY = 'mp_tab_pid';
  var tabPid = null;
  try { tabPid = sessionStorage.getItem(TAB_KEY); } catch (e) {}
  if (!tabPid) {
    tabPid = (typeof genPid === 'function') ? genPid() : Math.random().toString(36).slice(2, 12);
    try { sessionStorage.setItem(TAB_KEY, tabPid); } catch (e) {}
  }
  var getItem = Storage.prototype.getItem, setItem = Storage.prototype.setItem;
  Storage.prototype.getItem = function (k) {
    if (this === window.localStorage && k === 'mp_pid') return tabPid;
    return getItem.apply(this, arguments);
  };
  Storage.prototype.setItem = function (k, v) {
    if (this === window.localStorage && k === 'mp_pid') return; // keep the per-tab id
    return setItem.apply(this, arguments);
  };

  /* ---------- 3. safer network calls ---------- */
  function url(p) { return FB + '/' + p + (/\.json$/.test(p) ? '' : '.json'); }
  function timed(u, opt) {
    var ctl = window.AbortController ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, 6000) : 0;
    opt = opt || {};
    if (ctl) opt.signal = ctl.signal;
    opt.cache = 'no-store';
    return fetch(u, opt).finally(function () { clearTimeout(t); });
  }
  // Firebase turns an array into an object once someone POSTs to it (e.g. the
  // "👋 我來了！" chat message when a player joins). The game then crashed on
  // chat.map(...) every poll, so the host never started the countdown.
  function toList(v) {
    if (!v || Array.isArray(v)) return v ? v.filter(function (x) { return x != null; }) : v;
    if (typeof v !== 'object') return v;
    return Object.keys(v).map(function (k) { return v[k]; }).filter(function (x) { return x != null; })
      .sort(function (a, b) { return ((a && a.at) || 0) - ((b && b.at) || 0); });
  }
  function normalise(room) {
    if (room && typeof room === 'object') {
      ['chat', 'hits'].forEach(function (k) { if (room[k] != null) room[k] = toList(room[k]); });
    }
    return room;
  }
  fget = function (p) {
    return timed(url(p)).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      return (typeof ROOM !== 'undefined' && ROOM && p === MP + '/' + ROOM) ? normalise(d) : d;
    }).catch(function () {
      // A dropped request should not close the room: keep the last state we saw.
      if (typeof ROOM !== 'undefined' && ROOM && p === MP + '/' + ROOM && state) return state;
      return null;
    });
  };
  fput = function (p, v) {
    return timed(url(p), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }).catch(function () {});
  };
  fpost = function (p, v) {
    return timed(url(p), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }).catch(function () {});
  };

  /* ---------- 2. heartbeat + host takeover ---------- */
  var BEAT_MS = 2500, STALE_MS = 8000;
  var lastBeat = 0, lastRoom = null;
  var origDrive = drive;

  function seenOf(s, id) {
    var p = s.students && s.students[id];
    return (p && p.seen) || 0;
  }

  drive = async function () {
    if (!state || !ROOM) return origDrive();
    var now = Date.now();
    if (lastRoom !== ROOM) { lastRoom = ROOM; lastBeat = 0; }

    // heartbeat: "I am still here"
    if (state.students && state.students[PID] && now - lastBeat > BEAT_MS) {
      lastBeat = now;
      state.students[PID].seen = now;
      fput(MP + '/' + ROOM + '/students/' + PID + '/seen', now);
    }

    if (state.host !== PID && state.students && state.students[PID] && state.status !== 'end') {
      var hostSeen = seenOf(state, state.host) || state.t || 0;
      if (now - hostSeen > STALE_MS) {
        // the host is gone or asleep: the active player with the smallest id takes over
        var alive = Object.keys(state.students).filter(function (id) {
          return id !== state.host && (id === PID || now - seenOf(state, id) < STALE_MS);
        }).sort();
        if (alive[0] === PID) {
          await fput(MP + '/' + ROOM + '/host', PID);
          state.host = PID;
          try {
            fpost(MP + '/' + ROOM + '/chat', { n: '系統', t: '🔄 房主斷了線，已自動交給 ' + (state.students[PID].name || '你') + ' 繼續主持。', at: now });
          } catch (e) {}
        }
      }
    }
    return origDrive();
  };

  // When a hidden tab becomes visible again, refresh straight away.
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && typeof tick === 'function' && ROOM) tick();
  });

  /* ---------- 4. Arena RPG Bridge (Hero + Pet avatars & shared XP/coins) ---------- */
  var ART_FB = { blademaster: 'sword', druid: 'cleric', paladin: 'knight', pet_bird2: 'pet_bird1' };
  function qImg(k) { return 'assets/quest/' + (ART_FB[k] || k) + '.jpg'; }
  function readRpgBadge() {
    if (window.BKQuest && typeof window.BKQuest.avatarInfo === 'function') {
      var info = window.BKQuest.avatarInfo();
      if (info) return { name: info.name, cls: info.cls, clsName: info.clsName, lv: info.lv, legend: info.legend, heroKey: info.heroKey, petKey: info.petKey, petSp: info.petSp, petStage: info.petStage, petName: info.petName, coins: info.coins };
    }
    try {
      var p = JSON.parse(localStorage.getItem('bkq_rpg_v1') || 'null');
      if (!p || !p.cls) return null;
      var stg = !p.pet ? 0 : p.pet.lv >= 6 ? 2 : p.pet.lv >= 2 ? 1 : 0;
      var pImgs = { dragon: ['pet_egg', 'pet_dragon1', 'pet_dragon2'], bird: ['pet_egg', 'pet_bird1', 'pet_bird2'], cat: ['pet_egg', 'pet_cat1', 'pet_cat2'] };
      var sp = (p.pet && p.pet.sp) || 'dragon';
      var pk = (pImgs[sp] || pImgs.dragon)[stg];
      return { name: p.name, cls: p.cls, lv: p.lv || 1, legend: (p.lv || 1) >= 20, heroKey: p.cls, petKey: pk, petSp: sp, petStage: stg, coins: p.coins || 0 };
    } catch (e) { return null; }
  }

  var style = document.createElement('style');
  style.textContent =
    '.mp-rpg-av{display:inline-flex;align-items:center;gap:3px;vertical-align:middle;margin-right:4px}' +
    '.mp-rpg-av img{width:30px;height:30px;border-radius:50%;object-fit:cover;background:#efe9ff;border:2px solid #a68cff}' +
    '.mp-rpg-av img.pet{width:22px;height:22px;border-color:#ffd34d;margin-left:-8px}' +
    '.mp-rpg-av img.leg{border-color:#ffd34d;box-shadow:0 0 8px rgba(255,211,77,.8)}' +
    '.mp-rpg-lv{font-size:11px;font-weight:900;background:rgba(166,140,255,.28);color:#ffe07a;padding:1px 6px;border-radius:99px;margin-left:4px}' +
    '.mp-arena-card{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.25);border-radius:16px;padding:10px 14px;margin:0 0 14px;color:#fff;flex-wrap:wrap}' +
    '.mp-arena-card img{width:46px;height:46px;border-radius:14px;object-fit:cover;background:#efe9ff;border:2px solid #ffd34d}' +
    '.mp-arena-card img.pet{width:34px;height:34px;margin-left:-10px;border-color:#7bdcff}' +
    '.mp-arena-card .info{flex:1;min-width:160px;font-size:13px;line-height:1.35}' +
    '.mp-arena-card .info b{display:block;font-size:15px;color:#ffe07a}' +
    '.mp-arena-card button{border:0;border-radius:10px;padding:7px 11px;font-weight:800;font-size:12px;background:#ffd34d;color:#3d2400;cursor:pointer}';
  document.head.appendChild(style);

  function renderArenaCard() {
    var menu = document.getElementById('menuScreen');
    if (!menu) return;
    var card = menu.querySelector('.mp-arena-card');
    if (!card) {
      card = document.createElement('div');
      card.className = 'mp-arena-card';
      menu.insertBefore(card, menu.firstChild);
    }
    var b = readRpgBadge();
    if (b) {
      var nameEl = document.getElementById('meName');
      if (nameEl && !nameEl.value.trim() && b.name) nameEl.value = b.name;
      card.innerHTML =
        '<div style="display:flex;align-items:center;gap:6px">' +
        '<div id="mpHero3d" style="width:62px;height:62px;border-radius:14px;overflow:hidden;background:radial-gradient(circle,#fff,#e9d5ff);border:2px solid #ffd34d"><img src="' + qImg(b.heroKey) + '" alt="" style="width:100%;height:100%;border:0"></div>' +
        '<div id="mpPet3d" style="width:54px;height:54px;border-radius:14px;overflow:hidden;background:radial-gradient(circle,#fff,#e0f2fe);border:2px solid #7bdcff"><img src="' + qImg(b.petKey) + '" alt="" style="width:100%;height:100%;border:0;margin:0"></div>' +
        '</div>' +
        '<div class="info"><b>🏟️ 3D 冒險者競技場 · ' + (b.name || '') + ' (LV ' + b.lv + ')</b>入房和排行榜會顯示你的 3D RPG 角色和寵物，打完送 XP 和金幣回去養寵物和建屋！</div>' +
        '<button type="button" data-open-pet>🐾 3D 寵物育成屋</button>';
      card.querySelector('[data-open-pet]').addEventListener('click', function () {
        if (window.BKQuest) window.BKQuest.open('pet');
      });
      if (window.BKQuest && window.BKQuest.mountPetDock) window.BKQuest.mountPetDock();
      var tries3d = 0;
      (function mountMp3d() {
        if (window.BKQuest3D && window.BKQuest3D.mountPortrait) {
          var hSlot = card.querySelector('#mpHero3d'), pSlot = card.querySelector('#mpPet3d');
          if (hSlot) window.BKQuest3D.mountPortrait(hSlot, { kind: 'hero', cls: b.cls, legend: !!b.legend, width: 62, height: 62 });
          if (pSlot) window.BKQuest3D.mountPortrait(pSlot, { kind: 'pet', species: b.petSp || 'dragon', stage: b.petStage != null ? b.petStage : 1, width: 54, height: 54 });
        } else if (++tries3d < 20) {
          setTimeout(mountMp3d, 250);
        }
      })();
    } else {
      card.innerHTML =
        '<div style="font-size:32px">🏟️</div>' +
        '<div class="info"><b>冒險者競技場（聯機對戰）</b>快節奏搶答！打完一樣有 RPG XP 和金幣獎勵，建立角色還可以帶住自己隻寵物出戰。</div>' +
        '<button type="button" data-open-quest>✨ 建立 RPG 角色</button>';
      card.querySelector('[data-open-quest]').addEventListener('click', function () {
        if (window.BKQuest) window.BKQuest.open('quest');
      });
    }
  }
  window.addEventListener('DOMContentLoaded', renderArenaCard);
  window.addEventListener('load', renderArenaCard);
  window.addEventListener('bkq-updated', renderArenaCard);
  setTimeout(renderArenaCard, 600);

  // Sync my RPG badge into the room record once per room
  var syncedRoom = null, rewardedRoom = null;
  var drive2 = drive;
  drive = async function () {
    if (state && ROOM && state.students && state.students[PID]) {
      if (syncedRoom !== ROOM) {
        var b = readRpgBadge();
        if (b) {
          syncedRoom = ROOM;
          var payload = { heroKey: b.heroKey, petKey: b.petKey, lv: b.lv, legend: !!b.legend };
          state.students[PID].rpg = payload;
          fput(MP + '/' + ROOM + '/students/' + PID + '/rpg', payload);
        }
      }
      if (state.status === 'end' && rewardedRoom !== ROOM) {
        rewardedRoom = ROOM;
        var me = state.students[PID];
        var sc = (me && me.score) || 0;
        var xp = 15 + Math.min(35, Math.floor(sc / 300));
        var coins = 15 + Math.min(35, Math.floor(sc / 300));
        if (window.BKQuest && typeof window.BKQuest.grantReward === 'function') {
          window.BKQuest.grantReward({ xp: xp, coins: coins, petXp: 12, source: '冒險者競技場' });
        }
      }
    }
    return drive2();
  };

  function rpgAvHtml(st) {
    if (!st || !st.rpg || !st.rpg.heroKey) return '';
    return '<span class="mp-rpg-av"><img class="' + (st.rpg.legend ? 'leg' : '') + '" src="' + qImg(st.rpg.heroKey) + '" alt="">' +
      (st.rpg.petKey ? '<img class="pet" src="' + qImg(st.rpg.petKey) + '" alt="">' : '') + '</span>';
  }

  // Upgrade player list in the room to show RPG hero + pet
  if (typeof renderPlayers === 'function') {
    var origRenderPlayers = renderPlayers;
    renderPlayers = function () {
      origRenderPlayers();
      if (!state || !state.students) return;
      var box = document.getElementById('playersList');
      if (!box) return;
      var list = Object.keys(state.students).map(function (k) { return state.students[k]; });
      if (!list.length) return;
      box.innerHTML = list.map(function (s) {
        var av = rpgAvHtml(s);
        var lvTag = s.rpg && s.rpg.lv ? '<span class="mp-rpg-lv">LV' + s.rpg.lv + '</span>' : '';
        var icon = av || ('<span class="e">' + (s.wear ? s.wear : '') + (CHARS[s.char] ? CHARS[s.char].e : '🎮') + '</span>');
        return '<div class="pl">' + icon + '<span>' + esc(s.name) + lvTag + '</span><span style="color:#ffd43b">' + (s.score || 0) + '分</span></div>';
      }).join('');
    };
  }

  // Upgrade end-of-match leaderboard with RPG avatars too
  if (typeof renderStage === 'function') {
    var origRenderStage = renderStage;
    renderStage = function () {
      origRenderStage();
      if (!state || state.status !== 'end' || !state.students) return;
      var stg = document.getElementById('stage');
      if (!stg || stg.querySelector('.mp-rpg-lb')) return;
      var list = Object.keys(state.students).map(function (k) { return state.students[k]; })
        .sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
      var anyRpg = list.some(function (s) { return s.rpg && s.rpg.heroKey; });
      if (!anyRpg) return;
      var lb = document.createElement('div');
      lb.className = 'mp-rpg-lb';
      lb.style.cssText = 'margin:12px auto 0;max-width:440px;display:flex;flex-direction:column;gap:6px;text-align:left';
      lb.innerHTML = list.map(function (s, idx) {
        var med = ['🥇', '🥈', '🥉'][idx] || ((idx + 1) + '.');
        return '<div style="display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.1);padding:7px 12px;border-radius:12px">' +
          '<b style="width:24px">' + med + '</b>' + (rpgAvHtml(s) || '<span style="font-size:20px">' + (CHARS[s.char] ? CHARS[s.char].e : '🎮') + '</span>') +
          '<span style="flex:1;font-weight:800">' + esc(s.name) + (s.rpg && s.rpg.lv ? '<span class="mp-rpg-lv">LV' + s.rpg.lv + '</span>' : '') + '</span>' +
          '<b style="color:#ffd43b">' + (s.score || 0) + '分</b></div>';
      }).join('');
      stg.appendChild(lb);
    };
  }
})();
