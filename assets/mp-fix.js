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
 *    "等緊玩家加入…" forever. Now every player sends a heartbeat and, if the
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
  // "👋 我嚟咗！" chat message when a player joins). The game then crashed on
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
            fpost(MP + '/' + ROOM + '/chat', { n: '系統', t: '🔄 房主斷咗線，已自動交俾 ' + (state.students[PID].name || '你') + ' 繼續主持。', at: now });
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
})();
