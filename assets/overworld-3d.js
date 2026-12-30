/* ============================================================
   overworld-3d.js — 3D Adventure Continent, Companion Village,
   Following 3D Star Companion, Wild Star-Crystal Taming &
   3D Multi-Stage Evolution Runway for 吳Sir English Game.
   100% Original IP & Original Cast (吳SIR, Mimi 喵老師, Bit 機械仔, 屎屎人).
   Zero third-party brands, names, logos, or assets.
   ============================================================ */
(function (global) {
  'use strict';
  if (global.BKOverworld3D) return;

  var EN = false;
  try { EN = localStorage.getItem('site_lang') === 'en'; } catch (e) {}
  function T(zh, en) { return EN ? en : zh; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var REGION_NAMES = {
    P1: ['P1 晨光草原', 'P1 Dawn Meadow', 0x6ee7b7, ['slime', 'poo', 'snail']],
    P2: ['P2 微風花谷', 'P2 Breeze Blossom', 0x86efac, ['snail', 'crab', 'fox']],
    P3: ['P3 翡翠森林', 'P3 Emerald Woods', 0x4ade80, ['owl', 'slime', 'fox']],
    P4: ['P4 星燈河畔', 'P4 Lantern River', 0x34d399, ['fox', 'crab', 'owl']],
    P5: ['P5 碧海群島', 'P5 Azure Archipelago', 0x2dd4bf, ['crab', 'wolf', 'ghost']],
    P6: ['P6 暮光遺跡', 'P6 Twilight Ruins', 0x818cf8, ['wolf', 'ghost', 'fox']],
    F1: ['F1 極光高地', 'F1 Aurora Highlands', 0x60a5fa, ['owl', 'wolf', 'dragon']],
    F2: ['F2 幻晶峽谷', 'F2 Crystal Canyon', 0xa78bfa, ['ghost', 'fox', 'wolf']],
    F3: ['F3 天空聖域', 'F3 Celestial Sanctuary', 0xc084fc, ['wolf', 'owl', 'ghost']]
  };

  var LANDMARK_NAMES = [
    ['迷霧林道', 'Whisper Trail'],
    ['清泉石橋', 'Clearwater Bridge'],
    ['古樹神殿', 'Ancient Grove'],
    ['星輝高塔', 'Starlight Spire'],
    ['試煉祭壇', 'Trial Sanctuary']
  ];

  function injectCss() {
    if (document.getElementById('bkow-css')) return;
    var st = document.createElement('style');
    st.id = 'bkow-css';
    st.textContent = [
      '.bkow-shell{position:relative;border-radius:26px;overflow:hidden;border:3px solid #c4b5fd;background:linear-gradient(180deg,#bae6fd,#e0f2fe 45%,#dcfce7);box-shadow:0 12px 0 #bfb0f2,0 24px 48px rgba(30,20,80,.24);margin-bottom:24px;font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif;user-select:none}',
      '.bkow-topbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:linear-gradient(135deg,rgba(30,27,75,.92),rgba(76,29,149,.9));color:#fff;flex-wrap:wrap;border-bottom:2px solid rgba(255,255,255,.2)}',
      '.bkow-prof{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.bkow-lvbadge{background:linear-gradient(135deg,#fbbf24,#d97706);color:#291500;font-weight:900;font-size:12.5px;padding:3px 10px;border-radius:999px;box-shadow:0 2px 0 #92400e}',
      '.bkow-xpwrap{width:110px;height:9px;background:rgba(255,255,255,.2);border-radius:99px;overflow:hidden}',
      '.bkow-xpwrap i{display:block;height:100%;background:linear-gradient(90deg,#34d399,#fde047);border-radius:99px}',
      '.bkow-res{display:flex;gap:7px;flex-wrap:wrap;align-items:center}',
      '.bkow-pill{background:rgba(255,255,255,.15);border:1.5px solid rgba(255,255,255,.32);border-radius:999px;padding:3px 10px;font-size:12.5px;font-weight:800;white-space:nowrap}',
      '.bkow-grades{display:flex;gap:5px;flex-wrap:wrap;padding:8px 12px;background:rgba(255,255,255,.88);backdrop-filter:blur(6px);border-bottom:1.5px solid #e2dcf8;align-items:center}',
      '.bkow-gbtn{border:2px solid #d8ccff;background:#fff;color:#4c1d95;border-radius:999px;padding:3px 10px;font-weight:900;font-size:12px;cursor:pointer;transition:transform .1s}',
      '.bkow-gbtn.on{background:linear-gradient(180deg,#10b981,#059669);color:#fff;border-color:#047857;box-shadow:0 2px 0 #047857}',
      '.bkow-stage{position:relative;width:100%;height:440px;overflow:hidden;background:linear-gradient(180deg,#93c5fd,#bae6fd 42%,#6ee7b7)}',
      '@media(max-width:600px){.bkow-stage{height:380px}}',
      '.bkow-stage canvas{display:block;width:100%!important;height:100%!important;cursor:pointer;touch-action:none}',
      '.bkow-region-tag{position:absolute;left:12px;top:12px;z-index:5;background:rgba(255,255,255,.92);border:2px solid #a7f3d0;color:#065f46;border-radius:14px;padding:5px 12px;font-weight:900;font-size:13.5px;box-shadow:0 4px 12px rgba(0,0,0,.12);pointer-events:none}',
      '.bkow-cam-tools{position:absolute;right:12px;top:12px;z-index:5;display:flex;gap:6px}',
      '.bkow-cam-tools button{border:1.5px solid rgba(255,255,255,.8);background:rgba(15,23,42,.65);color:#fff;border-radius:10px;padding:5px 9px;font-size:12px;font-weight:800;cursor:pointer;backdrop-filter:blur(4px)}',
      '.bkow-hint{position:absolute;left:12px;bottom:10px;z-index:5;background:rgba(15,23,42,.68);color:#fff;border-radius:999px;padding:4px 11px;font-size:11.5px;font-weight:700;pointer-events:none}',
      /* Parchment Quest Scroll Popup (inspired by classic adventure RPG map popups) */
      '.bkow-scroll{position:absolute;right:14px;bottom:14px;z-index:6;width:min(315px,calc(100% - 28px));background:linear-gradient(180deg,#fffbeb,#fef3c7);border:3px solid #d97706;border-radius:20px;padding:13px 15px;color:#451a03;box-shadow:0 8px 0 #b45309,0 16px 32px rgba(0,0,0,.28);animation:bkowPop .22s cubic-bezier(.2,1.3,.4,1)}',
      '@keyframes bkowPop{from{opacity:0;transform:translateY(10px) scale(.94)}to{opacity:1;transform:none}}',
      '.bkow-scroll h4{margin:0;font-size:16.5px;font-weight:900;color:#78350f;display:flex;align-items:center;gap:6px}',
      '.bkow-scroll .sub{font-size:12.5px;color:#92400e;margin:4px 0 8px;line-height:1.4;font-weight:600}',
      '.bkow-drops{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px}',
      '.bkow-drop{background:rgba(255,255,255,.85);border:1.5px solid #fcd34d;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:800;color:#78350f}',
      '.bkow-go{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;border:0;border-radius:13px;padding:10px 14px;font-size:14.5px;font-weight:900;font-family:inherit;color:#fff;background:linear-gradient(180deg,#ef4444,#dc2626);box-shadow:0 4px 0 #991b1b;cursor:pointer;text-decoration:none}',
      '.bkow-go.green{background:linear-gradient(180deg,#10b981,#059669);box-shadow:0 4px 0 #047857}',
      '.bkow-go:active{transform:translateY(2px)}',
      /* Node quick-strip below 3D canvas for instant 1-tap travel */
      '.bkow-nodestrip{display:flex;gap:7px;overflow-x:auto;padding:9px 12px;background:rgba(255,255,255,.94);border-top:1.5px solid #e2dcf8}',
      '.bkow-nchip{display:inline-flex;align-items:center;gap:5px;border:2px solid #dfd8fa;background:#fff;color:#3b2e68;border-radius:12px;padding:5px 10px;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;font-family:inherit;box-shadow:0 3px 0 #dfd8fa}',
      '.bkow-nchip.cur{border-color:#10b981;background:#ecfdf5;color:#065f46;box-shadow:0 3px 0 #10b981}',
      '.bkow-nchip.boss{border-color:#f59e0b;background:#fffbeb;color:#92400e;box-shadow:0 3px 0 #f59e0b}',
      /* Bottom Console-RPG Ribbon Dock */
      '.bkow-dock{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;padding:10px 12px;background:linear-gradient(180deg,#2e1065,#1e1b4b)}',
      '@media(max-width:720px){.bkow-dock{grid-template-columns:repeat(3,1fr)}}',
      '.bkow-dbtn{border:2px solid rgba(255,255,255,.24);border-radius:14px;padding:8px 6px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.06));color:#fff;font-family:inherit;font-weight:900;font-size:12.5px;cursor:pointer;text-align:center;text-decoration:none;display:flex;flex-direction:column;align-items:center;gap:2px;transition:transform .12s,border-color .12s}',
      '.bkow-dbtn:hover{transform:translateY(-2px);border-color:#fde047;background:rgba(255,255,255,.22)}',
      '.bkow-dbtn i{font-style:normal;font-size:20px;line-height:1.1}',
      '.bkow-dbtn.hl{background:linear-gradient(180deg,#f59e0b,#d97706);border-color:#fde047;color:#fff;box-shadow:0 4px 12px rgba(245,158,11,.35)}',
      '.bkow-dbtn.evo{background:linear-gradient(180deg,#8b5cf6,#6d28d9);border-color:#ddd6fe}',
      /* Onboarding Starter Overlay */
      '.bkow-starter{position:absolute;inset:0;z-index:8;background:rgba(15,23,42,.72);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:14px}',
      '.bkow-starter-card{background:linear-gradient(180deg,#fff,#f5f3ff);border:3px solid #c4b5fd;border-radius:24px;padding:18px;max-width:560px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.4)}',
      '.bkow-sgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}',
      '.bkow-spick{border:2.5px solid #d8ccff;border-radius:18px;padding:10px 8px;background:#fff;cursor:pointer;font-family:inherit;box-shadow:0 5px 0 #ddd3ff;transition:transform .12s}',
      '.bkow-spick:hover{transform:translateY(-4px);border-color:#10b981;background:#ecfdf5;box-shadow:0 5px 0 #10b981}',
      /* Modals: Wild Taming Encounter & 3D Evolution Dex */
      '.bkow-modal{position:fixed;inset:0;z-index:100020;background:rgba(15,23,42,.74);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif}',
      '.bkow-mcard{width:min(940px,100%);max-height:92vh;overflow:auto;background:linear-gradient(160deg,#ffffff,#f5f3ff);border:3px solid #c4b5fd;border-radius:26px;padding:18px;box-shadow:0 26px 70px rgba(0,0,0,.45);color:#2b2348}',
      '.bkow-mhead{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}',
      '.bkow-mhead h3{margin:0;font-size:21px;font-weight:900}',
      '.bkow-close{width:36px;height:36px;border-radius:12px;border:0;background:#ede9fe;color:#4c1d95;font-size:20px;font-weight:900;cursor:pointer}',
      '.bkow-dex-layout{display:grid;grid-template-columns:1fr 1.35fr;gap:16px}',
      '@media(max-width:760px){.bkow-dex-layout{grid-template-columns:1fr}}',
      '.bkow-dex-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:8px;align-content:start}',
      '.bkow-ditem{border:2px solid #e2dcf8;border-radius:15px;padding:8px 6px;background:#fff;cursor:pointer;text-align:center;font-family:inherit;transition:transform .1s}',
      '.bkow-ditem.on{border-color:#7c3aed;background:#f5f3ff;box-shadow:0 4px 0 #c4b5fd}',
      '.bkow-ditem.locked{opacity:.68;background:#f8fafc}',
      '.bkow-runway{width:100%;height:245px;border-radius:20px;overflow:hidden;border:2.5px solid #a7f3d0;background:linear-gradient(180deg,#a5f3fc,#dcfce7);position:relative;box-shadow:inset 0 2px 10px rgba(0,0,0,.08)}',
      '.bkow-evo-labels{display:grid;grid-template-columns:repeat(4,1fr);text-align:center;font-size:11.5px;font-weight:900;color:#065f46;margin-top:6px;gap:4px}',
      '.bkow-opts{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:10px}',
      '@media(max-width:520px){.bkow-opts{grid-template-columns:1fr}}',
      '.bkow-opt{border:2px solid #d8ccff;border-radius:14px;padding:11px 12px;background:#fff;font-family:inherit;font-size:14.5px;font-weight:800;color:#2b2348;cursor:pointer;text-align:left;box-shadow:0 4px 0 #e2dcf8}',
      '.bkow-opt:hover{border-color:#7c3aed;background:#f5f3ff}'
    ].join('');
    (document.head || document.body).appendChild(st);
  }

  /* =====================================================================
   * 3D MULTI-STAGE EVOLUTION RUNWAY & 11-COMPANION DEX MODAL
   * ===================================================================== */
  function openEvolutionDex(initialSp) {
    if (!global.BKQuest || !global.BKQuest3D) return;
    injectCss();
    var P = global.BKQuest.data();
    var PETS = global.BKQuest.PETS;
    var selSp = initialSp || (P && P.pet ? P.pet.sp : 'dragon');
    var runwayCleanup = null;

    var wrap = document.createElement('div');
    wrap.className = 'bkow-modal';
    wrap.setAttribute('data-notr', '1');
    wrap.innerHTML = '<div class="bkow-mcard">' +
      '<div class="bkow-mhead"><h3>📖 ' + T('星靈拍檔圖鑑 × 3D 進化台', 'Star Companion Dex × 3D Evolution Stage') + '</h3>' +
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
        var w = host.clientWidth || 460, h = host.clientHeight || 245;
        var renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        renderer.setSize(w, h);
        if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
        host.innerHTML = '';
        host.appendChild(renderer.domElement);

        var scene = new THREE.Scene();
        scene.background = new THREE.Color(0xbef264);
        var sky = new THREE.Color(0xbae6fd);
        scene.background = sky;

        var camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
        camera.position.set(0, 2.25, 6.35);
        camera.lookAt(0, 0.52, 0);

        scene.add(new THREE.HemisphereLight(0xffffff, 0x86efac, 1.35));
        var sun = new THREE.DirectionalLight(0xfffbeb, 1.55);
        sun.position.set(4, 8, 6);
        scene.add(sun);

        // Checkered Emerald Meadow Evolution Lawn (inspired by classic monster evolution runways!)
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

        // 4 Evolution Pedestals: Egg (Lv1) -> Stage 1 (Lv2) -> Stage 2 (Lv6) -> Stage 3 Awakened (Lv9)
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
            // Mystery dark silhouette for unreached stages — classic evolution preview!
            m.traverse(function (o) {
              if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.7 });
            });
          }
          scene.add(m);
          models.push(m);

          if (stg < 3) {
            // Golden 3D Arrow between stages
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
          '<div style="font-size:22px">' + (own ? (ps.elem || '🐾') : '❓') + '</div>' +
          '<b style="font-size:12.5px;display:block">' + esc(T(ps.zh, ps.en)) + '</b>' +
          '<small style="font-size:11px;color:' + (isCur ? '#059669' : '#64748b') + ';font-weight:800">' +
          (isCur ? T('★ 跟隨中', '★ Active') : (own ? ('Lv ' + ownedMap[sp].lv) : T('未收服', 'Wild'))) + '</small></button>';
      }).join('');

      listEl.querySelectorAll('[data-dsp]').forEach(function (b) {
        b.onclick = function () { selSp = b.getAttribute('data-dsp'); renderDex(); };
      });

      var ps = PETS[selSp];
      var myPet = ownedMap[selSp] || null;
      var curStage = myPet ? global.BKQuest.petStage(myPet) : 0;
      var isFollowing = !!(P && P.pet && P.pet.sp === selSp);

      detEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">' +
        '<div><b style="font-size:18px">' + (ps.elem || '🐾') + ' ' + esc(T(ps.zh, ps.en)) + '</b> ' +
        (myPet ? '<span class="bkow-lvbadge">Lv ' + myPet.lv + '</span>' : '<span class="bkow-lvbadge" style="background:#cbd5e1">❓ ' + T('野外星靈', 'Wild Companion') + '</span>') +
        '<div style="font-size:12.5px;color:#059669;font-weight:800;margin-top:2px">✨ ' + esc(T(ps.bonus[0], ps.bonus[1])) + '</div></div>' +
        '<div style="font-size:12.5px;font-weight:800;color:#5b21b6">🔮 ' + T('星晶', 'Crystals') + ': ' + (P ? (P.crystals || 0) : 0) + ' · 🍎 ' + (P ? (P.food || 0) : 0) + ' · 🪙 ' + (P ? (P.coins || 0) : 0) + '</div></div>' +
        '<div class="bkow-runway" id="bkowRunway3d"></div>' +
        '<div class="bkow-evo-labels">' + [0, 1, 2, 3].map(function (k) {
          var req = [1, 2, 6, 9][k];
          return '<div>' + (curStage >= k ? '✨ ' : '🔒 ') + esc(T(ps.names[k][0], ps.names[k][1])) + '<br><small style="color:#64748b">Lv ' + req + '</small></div>';
        }).join('') + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
        (myPet
          ? ('<button type="button" class="bkow-go green" style="flex:1" id="bkowBtnFollow">' + (isFollowing ? '✅ ' + T('目前跟隨拍檔', 'Currently Following') : '👣 ' + T('設為跟隨拍檔', 'Set as Walking Partner')) + '</button>' +
             '<button type="button" class="bkow-go" style="flex:1;background:linear-gradient(180deg,#8b5cf6,#6d28d9);box-shadow:0 4px 0 #4c1d95" id="bkowBtnTrain">🍎 ' + T('特訓進化 (+25 XP · 1🍎 / 12🪙)', 'Train & Evolve (+25 XP)') + '</button>')
          : ('<button type="button" class="bkow-go" style="flex:1;background:linear-gradient(180deg,#f59e0b,#d97706);box-shadow:0 4px 0 #92400e" id="bkowBtnHunt">⚡ ' + T('進入 3D 野外遭遇戰收服牠！', 'Battle & Tame in the Wild!') + '</button>' +
             '<button type="button" class="bkow-go green" style="flex:1" id="bkowBtnCrystal">🔮 ' + T('直接用 1 顆星晶共鳴收服', 'Instant Bond (1 🔮 Crystal)') + '</button>')) +
        '</div>';

      mountRunway3D(detEl.querySelector('#bkowRunway3d'), selSp, myPet ? curStage : -1);

      var bf = detEl.querySelector('#bkowBtnFollow');
      if (bf) bf.onclick = function () {
        if (!P || !P.pets[selSp]) return;
        P.pet = P.pets[selSp];
        global.BKQuest.tameSpecies(selSp, true);
        renderDex();
      };
      var bt = detEl.querySelector('#bkowBtnTrain');
      if (bt) bt.onclick = function () {
        P = global.BKQuest.data();
        if (!P || !P.pets[selSp]) return;
        if ((P.food || 0) <= 0 && (P.coins || 0) < 12) {
          alert(T('蘋果或金幣不足！請先完成主線關卡或野外收服戰以獲取。', 'Need 1 Apple or 12 Coins — clear a quest first!'));
          return;
        }
        if ((P.food || 0) > 0) P.food--; else P.coins -= 12;
        P.pet = P.pets[selSp];
        global.BKQuest.grantSilent({ xp: 5, coins: 0, petXp: 25 });
        renderDex();
      };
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
          alert(T('尚未擁有 🔮 共鳴星晶！前往「⚡ 野外收服戰」答對 2 題英文即可免費收服！', 'No 🔮 Star Crystals left — enter a Wild Encounter to tame it by answering English!'));
          return;
        }
        global.BKQuest.addCrystals(-1);
        global.BKQuest.tameSpecies(selSp, true);
        renderDex();
      };
    }

    renderDex();
  }

  /* =====================================================================
   * 3D WILD COMPANION ENCOUNTER & STAR-CRYSTAL TAMING BATTLE
   * ===================================================================== */
  function buildGradeQuestions(gradeId) {
    var GRADES = (global.BKQuest && global.BKQuest.GRADES) || [];
    var g = GRADES.filter(function (x) { return x.id === gradeId; })[0] || GRADES[0];
    var pool = [];
    if (g && g.gram) {
      g.gram.forEach(function (q) {
        pool.push({ q: q[0], ans: q[1], opts: [q[1], q[2], q[3], q[4]] });
      });
    }
    if (g && g.words) {
      var pairs = g.words.split('|').map(function (s) { var i = s.indexOf(' '); return [s.slice(0, i), s.slice(i + 1)]; });
      pairs.forEach(function (pr, idx) {
        var w1 = pairs[(idx + 3) % pairs.length][0], w2 = pairs[(idx + 7) % pairs.length][0], w3 = pairs[(idx + 11) % pairs.length][0];
        var defn = (global.BKQuest && global.BKQuest.wordDef) ? global.BKQuest.wordDef(pr[0]) : '';
        pool.push({ q: EN ? ('Which word means "' + (defn || pr[0].length + ' letters') + '"?') : ('「' + pr[1] + '」的英文是什麼？'), ans: pr[0], opts: [pr[0], w1, w2, w3] });
      });
    }
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    return pool.slice(0, 4);
  }

  function openWildEncounter(gradeId, forcedSp) {
    if (!global.BKQuest || !global.BKQuest3D) return;
    injectCss();
    var P = global.BKQuest.data();
    if (!P) { global.BKQuest.quickAdopt('dragon'); P = global.BKQuest.data(); }
    var PETS = global.BKQuest.PETS;
    var reg = REGION_NAMES[gradeId] || REGION_NAMES.P1;
    var wildPool = reg[3];
    var wildSp = (forcedSp && PETS[forcedSp] && PETS[forcedSp].wild) ? forcedSp : wildPool[Math.floor(Math.random() * wildPool.length)];
    if (!PETS[wildSp] || !PETS[wildSp].wild) wildSp = 'fox';
    var wMeta = PETS[wildSp];
    var qs = buildGradeQuestions(gradeId);
    var qi = 0, hp = 2, maxHp = 2, tamedDone = false;

    var wrap = document.createElement('div');
    wrap.className = 'bkow-modal';
    wrap.setAttribute('data-notr', '1');
    wrap.innerHTML = '<div class="bkow-mcard" style="max-width:680px">' +
      '<div class="bkow-mhead"><h3>🌿 ' + T('野生「' + wMeta.zh + '」跳了出來！', 'A wild ' + wMeta.en + ' appeared!') + ' <small style="font-size:13px;color:#059669">(' + gradeId + ')</small></h3>' +
      '<button type="button" class="bkow-close">×</button></div>' +
      '<div id="bkowWildArena" style="width:100%;height:230px;border-radius:18px;overflow:hidden;border:2.5px solid #c4b5fd;position:relative;background:#bae6fd"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 6px;font-weight:900;font-size:13.5px">' +
      '<span id="bkowWildStatus">👾 ' + esc(T(wMeta.zh, wMeta.en)) + ' · ' + T('答對 2 題削弱牠即可投擲星晶收服！', 'Answer 2 right to weaken & tame!') + '</span>' +
      '<span id="bkowWildHp" style="color:#e11d48">❤️❤️</span></div>' +
      '<div id="bkowWildQBox"></div></div>';
    document.body.appendChild(wrap);

    var info = global.BKQuest.avatarInfo();
    var battleCtrl = global.BKQuest3D.mountBattleScene(wrap.querySelector('#bkowWildArena'), {
      cls: info ? info.cls : 'apprentice',
      legend: info ? !!info.legend : false,
      pet: info ? info.petSp : 'dragon',
      petStage: info ? info.petStage : 1,
      mob: wMeta.mob || '🦊',
      isBoss: false,
      gradeId: gradeId
    });

    wrap.querySelector('.bkow-close').onclick = function () { wrap.remove(); };

    function renderStep() {
      var qBox = wrap.querySelector('#bkowWildQBox');
      wrap.querySelector('#bkowWildHp').textContent = hp > 0 ? '❤️'.repeat(hp) + '🖤'.repeat(maxHp - hp) : '💫 ' + T('可收服！', 'Ready to Tame!');
      if (hp <= 0 && !tamedDone) {
        qBox.innerHTML = '<div style="text-align:center;padding:12px;background:#f0fdf4;border:2px solid #86efac;border-radius:18px">' +
          '<div style="font-size:16px;font-weight:900;color:#065f46;margin-bottom:8px">✨ ' + T('野生「' + wMeta.zh + '」對你產生共鳴了！快點投擲星晶收服牠！', 'Wild ' + wMeta.en + ' resonates with your English power! Throw a Star Crystal!') + '</div>' +
          '<button type="button" class="bkow-go green" id="bkowThrowBtn" style="max-width:340px;font-size:16px;padding:12px 18px">🔮 ' + T('投擲共鳴星晶 · 收服拍檔！', 'Throw Resonance Star Crystal · TAME!') + '</button></div>';
        qBox.querySelector('#bkowThrowBtn').onclick = function () {
          var btn = qBox.querySelector('#bkowThrowBtn');
          btn.disabled = true;
          var shakes = [T('🔮 叮… (1/3)', '🔮 Ding… (1/3)'), T('🔮 叮…叮… (2/3)', '🔮 Ding… Ding… (2/3)'), T('✨ 叮…叮…啪！共鳴成功！', '✨ Click! Resonance Complete!')];
          var si = 0;
          if (battleCtrl && battleCtrl.playSkillVfx) battleCtrl.playSkillVfx('timestop');
          var iv = setInterval(function () {
            if (si < shakes.length) {
              btn.textContent = shakes[si++];
            } else {
              clearInterval(iv);
              tamedDone = true;
              if (battleCtrl && battleCtrl.playVictory) battleCtrl.playVictory();
              var res = global.BKQuest.tameSpecies(wildSp, true);
              global.BKQuest.addCrystals(1);
              global.BKQuest.grantSilent({ xp: 18, coins: 16, petXp: 15, food: 1 });
              qBox.innerHTML = '<div style="text-align:center;padding:14px;background:linear-gradient(135deg,#fef3c7,#ecfdf5);border:2.5px solid #10b981;border-radius:18px">' +
                '<div style="font-size:20px;font-weight:900;color:#065f46">🎉 ' + (res && res.tamed ? T('恭喜收服新星靈拍檔：' + wMeta.zh + '！', 'Tamed New Companion: ' + wMeta.en + '!') : T(wMeta.zh + ' 親密共鳴升級！（+25 拍檔 XP）', wMeta.en + ' Bond Level Up! (+25 Pet XP)')) + '</div>' +
                '<div style="font-size:13px;color:#4c1d95;font-weight:800;margin:6px 0 10px">+18 XP · +16 🪙 · +1 🍎 · +1 🔮 · ' + T('牠現在已跟隨你在 3D 大陸、小屋及牧場行走！', 'Now following you on the 3D Continent & Ranch!') + '</div>' +
                '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
                '<button type="button" class="bkow-go green" style="width:auto;padding:9px 18px" id="bkowOpenEvo">📖 ' + T('看 3D 進化台', 'View 3D Evolution') + '</button>' +
                '<button type="button" class="bkow-go" style="width:auto;padding:9px 18px;background:#6d28d9;box-shadow:0 4px 0 #4c1d95" id="bkowDoneBtn">' + T('返回 3D 冒險大陸', 'Back to 3D World') + '</button></div></div>';
              qBox.querySelector('#bkowOpenEvo').onclick = function () { wrap.remove(); openEvolutionDex(wildSp); };
              qBox.querySelector('#bkowDoneBtn').onclick = function () { wrap.remove(); };
            }
          }, 520);
        };
        return;
      }

      var curQ = qs[qi % qs.length];
      var shuffled = curQ.opts.slice().sort(function () { return Math.random() - 0.5; });
      qBox.innerHTML = '<div style="background:#f8f5ff;border:2px solid #e2dcf8;border-radius:16px;padding:12px">' +
        '<div style="font-size:15.5px;font-weight:900;color:#2b2348">' + esc(curQ.q) + '</div>' +
        '<div class="bkow-opts">' + shuffled.map(function (op) {
          return '<button type="button" class="bkow-opt" data-op="' + esc(op) + '">' + esc(op) + '</button>';
        }).join('') + '</div></div>';

      qBox.querySelectorAll('[data-op]').forEach(function (b) {
        b.onclick = function () {
          var pick = b.getAttribute('data-op');
          if (pick === curQ.ans) {
            b.style.background = '#dcfce7'; b.style.borderColor = '#10b981';
            hp = Math.max(0, hp - 1);
            qi++;
            if (battleCtrl && battleCtrl.playHeroAttack) battleCtrl.playHeroAttack({ mult: 2, petAssist: true, hpRatio: hp / maxHp });
            setTimeout(renderStep, 620);
          } else {
            b.style.background = '#ffe4e6'; b.style.borderColor = '#f43f5e';
            if (battleCtrl && battleCtrl.playEnemyAttack) battleCtrl.playEnemyAttack({ blocked: false });
          }
        };
      });
    }
    renderStep();
  }

  /* =====================================================================
   * FULL 3D OVERWORLD: VILLAGE + CONTINENT WITH REAL TERRAIN PHYSICS
   * - Height-field terrain: recessed river, beaches, raised plateau.
   * - Walk grid + A* pathfinding: water, cliffs, buildings, trees and
   *   fences are solid; the hero crosses the river only over the bridge
   *   and climbs the plateau only by the stone stairs.
   * ===================================================================== */
  var OW_SCRIPT = document.currentScript;
  var OW_BASE = (OW_SCRIPT && OW_SCRIPT.src) ? OW_SCRIPT.src.replace(/[^\/]*$/, '') : 'assets/';

  function openHomeTab(tab) {
    if (global.BKHome3D && global.BKHome3D.open) { global.BKHome3D.open(tab); return; }
    var s = document.createElement('script');
    s.src = OW_BASE + 'home-3d.js';
    s.onload = function () { if (global.BKHome3D) global.BKHome3D.open(tab); };
    (document.head || document.body).appendChild(s);
  }

  /* ---------- world geometry shared by visuals + physics ---------- */
  var W_HALF_X = 11.5, W_HALF_Z = 7.0, CELL = 0.25;
  var GX = Math.round(W_HALF_X * 2 / CELL), GZ = Math.round(W_HALF_Z * 2 / CELL);
  var ISLE_A = 10.8, ISLE_B = 6.3;
  var BRIDGE_Z = 0.9, BRIDGE_HALF_LEN = 1.45, BRIDGE_HALF_W = 0.55;
  var PLATEAU_H = 1.1, STAIR_X0 = 6.8, STAIR_X1 = 7.8, STAIR_Z0 = 1.0, STAIR_Z1 = 2.8;

  function riverX(z) { return -2.4 + 0.7 * Math.sin(z * 0.5); }
  function isleE(x, z) { return Math.pow(Math.pow(Math.abs(x) / ISLE_A, 4) + Math.pow(Math.abs(z) / ISLE_B, 4), 0.25); }
  function smooth(a, b, t) { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }
  function plateauMask(x, z) {
    // rounded rectangle x > 5.8, z < 1.0 (inside island)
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
    if (d < 1.1) h = Math.min(h, -0.55 * (1 - smooth(0.72, 1.1, d)));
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

  /* ---------- layout (village west of the river, quests east) ---------- */
  var VILLAGE = [
    { id: 'home', kind: 'home', bx: -8.7, bz: -2.7, door: [-8.7, -1.45], icon: '🏡', zh: '我的 3D 小屋', en: 'My 3D Home' },
    { id: 'shop', kind: 'shop', bx: -5.5, bz: -2.9, door: [-5.5, -1.6], icon: '🏪', zh: '3D 村莊商店', en: '3D Village Shop' },
    { id: 'lab', kind: 'lab', bx: -9.0, bz: 3.0, door: [-8.2, 1.85], icon: '🧪', zh: '進化研究所', en: 'Evolution Lab' },
    { id: 'guild', kind: 'guild', bx: -5.6, bz: 3.5, door: [-5.6, 2.2], icon: '📚', zh: '冒險公會', en: 'Quest Guild' }
  ];
  var PLAZA = { x: -7.1, z: 0.35, r: 2.35 };
  var EX_SPOTS = [[0.5, 2.9], [3.3, 0.2], [4.6, 3.8], [3.8, -4.2], [6.5, 4.3]];
  var WILD_SPOT = [0.9, -2.8];
  var BOSS_SPOT = [8.4, -2.4];

  function mountOverworld(hostEl) {
    if (!hostEl || !global.BKQuest || !global.BKQuest3D) return;
    injectCss();

    var selGrade = 'P1';
    try {
      var sg = (localStorage.getItem('bkms_grade_v1') || localStorage.getItem('bkmode_grade_v1') || 'P1').toUpperCase();
      if (REGION_NAMES[sg]) selGrade = sg;
    } catch (e) {}

    var selectedNodeIdx = 0;
    var worldCleanup = null, moveHeroToNodeFn = null, swapPartnerFn = null, lastPartnerSig = '';
    var nodes = [];

    function zhExName(raw) { return String(raw || "").replace(/Exercise\s*(\d+)/i, "常規練習 $1").replace(/Exam\s*(\d+)/i, "考試卷 $1"); }
    function buildNodes(grade) {
      var exs = (global.BKQuest.GRADE_EXERCISES && global.BKQuest.GRADE_EXERCISES[grade]) || [];
      var reg = REGION_NAMES[grade] || REGION_NAMES.P1;
      var P = global.BKQuest.data();
      var gd = (P && P.grades && P.grades[grade]) ? P.grades[grade] : { stars: [] };
      var rpgCleared = (gd.stars || []).filter(function (s) { return s > 0; }).length;
      var list = [];
      VILLAGE.forEach(function (b) {
        var sub, drops, btn;
        if (b.kind === 'home') {
          sub = T('走進你的 3D 小屋，擺放家具、更換牆紙及地板，拍檔會在屋內陪伴你。', 'Walk into your 3D home: place furniture, change wallpaper and floors, and live with your partner.');
          drops = [T('🛋️ 室內佈置', '🛋️ Home Decor'), T('🐾 拍檔同住', '🐾 Live with partner')];
          btn = T('🏡 進入我的 3D 小屋', '🏡 Enter My 3D Home');
        } else if (b.kind === 'shop') {
          sub = T('用練習賺取的金幣購買 3D 家具、牆紙地板、蘋果、共鳴星晶及戶外方塊。', 'Spend the coins you earn on 3D furniture, themes, apples, Star Crystals and outdoor blocks.');
          drops = [T('🛋️ 家具', '🛋️ Furniture'), '🍎', '🔮', T('🌳 戶外方塊', '🌳 Outdoor blocks')];
          btn = T('🏪 進入 3D 村莊商店', '🏪 Enter the 3D Village Shop');
        } else if (b.kind === 'lab') {
          sub = T('查看星靈圖鑑、四階段 3D 進化台，並設定跟隨你的拍檔。', 'View the Companion Dex and the 4-stage 3D Evolution Stage, and choose who follows you.');
          drops = [T('📖 圖鑑', '📖 Dex'), T('🌟 進化', '🌟 Evolve')];
          btn = T('🧪 進入進化研究所', '🧪 Enter the Evolution Lab');
        } else {
          sub = T('接受 RPG 闖關任務：學字、文法、閱讀，挑戰各級頭目。', 'Take RPG quests: words, grammar and reading, then face each grade boss.');
          drops = ['⚔️ XP', '🪙', '🍎'];
          btn = T('📚 進入冒險公會', '📚 Enter the Quest Guild');
        }
        list.push({ id: b.id, kind: b.kind, x: b.door[0], z: b.door[1], icon: b.icon, label: T(b.zh, b.en), title: T(b.zh, b.en), sub: sub, drops: drops, btnTxt: btn, done: true });
      });
      list.push({
        id: 'wild', kind: 'wild', x: WILD_SPOT[0], z: WILD_SPOT[1], icon: '🌿', wildSp: reg[3][0], label: T('野外草叢', 'Wild Grass'),
        title: T('野外星靈草叢 · 收服遭遇戰', 'Wild Tall Grass · Companion Taming'),
        sub: T('答對 2 題 ' + grade + ' 英文削弱野生星靈，再投擲「🔮 共鳴星晶」收服牠！', 'Answer 2 ' + grade + ' English questions to weaken a wild companion, then throw a 🔮 Star Crystal!'),
        drops: [T('🔮 新拍檔', '🔮 New partner'), '🪙 +16', '🍎 +1', '✨ +18 XP'],
        btnTxt: T('⚡ 尋找並收服野生星靈', '⚡ Hunt & Tame a Wild Companion'), done: false
      });
      exs.forEach(function (ex, idx) {
        var pr = global.BKQuest.readExProgress ? global.BKQuest.readExProgress(ex[3]) : { stars: 0, done: 0 };
        var lm = LANDMARK_NAMES[idx % LANDMARK_NAMES.length];
        var pt = EX_SPOTS[idx % EX_SPOTS.length];
        list.push({
          id: ex[0], kind: 'link', href: ex[2], x: pt[0], z: pt[1], icon: /exam/i.test(ex[0]) ? '🏆' : '📘',
          wildSp: reg[3][(idx + 1) % reg[3].length], label: ex[0].toUpperCase(),
          title: T(lm[0] + ' · ' + zhExName(ex[1]), lm[1] + ' · ' + ex[1]),
          sub: T('帶同跟隨拍檔進行實時 3D 協同戰鬥！過關可獲得金幣及拍檔經驗值。', 'Bring your partner into a live 3D battle and earn coins and partner XP!'),
          drops: ['⭐ ' + (pr.stars || 0), '🪙', T('🐾 拍檔經驗', '🐾 Partner XP')],
          btnTxt: T('⚔️ 進入關卡（' + zhExName(ex[1]) + '）', '⚔️ Enter Stage (' + ex[1] + ')'), done: pr.done > 0
        });
      });
      var bossDone = !!((gd.stars || [])[6] > 0);
      list.push({
        id: 'boss', kind: 'boss', x: BOSS_SPOT[0], z: BOSS_SPOT[1], icon: '👑', label: grade + T(' 頭目', ' Boss'),
        title: T(grade + ' 高台神殿 · 3D 頭目', grade + ' Plateau Temple · 3D Boss'),
        sub: T('沿石梯登上高台！已完成 RPG ' + rpgCleared + '/7 關，擊敗頭目可獲得 🍎×2 及大量經驗值。', 'Climb the stone stairs to the plateau! RPG ' + rpgCleared + '/7 cleared — beat the boss for 🍎×2 and lots of XP.'),
        drops: ['👑', '🍎 ×2', '🌟 XP'], btnTxt: T('👑 挑戰 ' + grade + ' 頭目路線', '👑 Challenge the ' + grade + ' Boss Route'), done: bossDone
      });
      return list;
    }

    function hudHtml() {
      var P = global.BKQuest.data();
      var info = global.BKQuest.avatarInfo();
      var ownedCount = P && P.pets ? Object.keys(P.pets).length : (info ? 1 : 0);
      var totalPals = Object.keys(global.BKQuest.PETS).length;
      var xpPct = info ? Math.min(100, Math.round((info.xp / Math.max(1, info.xpNeed)) * 100)) : 8;
      return '<div class="bkow-prof">' +
          '<span class="bkow-lvbadge">' + (info ? ('LV ' + info.lv + ' · ' + esc(info.clsName)) : T('見習訓練員', 'Rookie Trainer')) + '</span>' +
          '<b>' + esc(info ? info.name : T('新冒險者', 'New Explorer')) + '</b>' +
          '<div class="bkow-xpwrap" title="XP"><i style="width:' + xpPct + '%"></i></div>' +
          (info ? '<span style="font-size:12px;color:#a7f3d0;font-weight:800">👣 ' + esc(info.petName) + ' (Lv' + info.petLv + ')</span>' : '') +
        '</div>' +
        '<div class="bkow-res">' +
          '<span class="bkow-pill">🐾 ' + T('圖鑑 ', 'Dex ') + ownedCount + '/' + totalPals + '</span>' +
          '<span class="bkow-pill">🔮 ' + (P ? (P.crystals || 0) : 0) + '</span>' +
          '<span class="bkow-pill">🍎 ' + (info ? info.food : 0) + '</span>' +
          '<span class="bkow-pill">🪙 ' + (info ? info.coins : 0) + '</span>' +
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

      hostEl.innerHTML =
        '<div class="bkow-shell" data-notr="1">' +
          '<div class="bkow-topbar" id="bkowHud">' + hudHtml() + '</div>' +
          '<div class="bkow-grades">' +
            '<span style="font-size:12px;font-weight:900;color:#4c1d95;margin-right:4px">🗺️ ' + T('冒險地區：', 'Region:') + '</span>' +
            Object.keys(REGION_NAMES).map(function (g) {
              return '<button type="button" class="bkow-gbtn' + (g === selGrade ? ' on' : '') + '" data-owg="' + g + '">' + g + '</button>';
            }).join('') +
          '</div>' +
          '<div class="bkow-stage" id="bkowStage3d">' +
            '<div class="bkow-region-tag">🌍 ' + esc(T(reg[0], reg[1])) + '</div>' +
            '<div class="bkow-cam-tools">' +
              '<button type="button" data-cam="l" title="Rotate">⟲</button>' +
              '<button type="button" data-cam="r" title="Rotate">⟳</button>' +
              '<button type="button" data-cam="in" title="Zoom in">＋</button>' +
              '<button type="button" data-cam="out" title="Zoom out">－</button>' +
            '</div>' +
            '<div class="bkow-hint">👆 ' + T('按建築物、地點或草地行走（亦可用方向鍵）· 只可經木橋過河、經石梯上高台', 'Tap a building, landmark or the grass to walk (or use arrow keys) · cross the river only by the bridge, climb the plateau only by the stairs') + '</div>' +
            '<div id="bkowScrollHost"></div>' +
            (!info ? '<div class="bkow-starter"><div class="bkow-starter-card">' +
              '<div style="font-size:19px;font-weight:900;color:#3b1d78">🌟 ' + T('歡迎來到星靈冒險大陸！請選擇你的第一隻 3D 拍檔：', 'Welcome to the Companion Continent! Pick your first 3D partner:') + '</div>' +
              '<div style="font-size:13px;color:#5c5480;margin-top:4px">' + T('吳SIR 及 Mimi 喵老師送你 3 顆「🔮 共鳴星晶」，選好拍檔即可出發。', 'Mr Ng and Mimi gift you 3 🔮 Star Crystals — pick a partner and set off!') + '</div>' +
              '<div class="bkow-sgrid">' + ['dragon', 'bird', 'cat'].map(function (sp) {
                var ps = PETS[sp];
                return '<button type="button" class="bkow-spick" data-pick-sp="' + sp + '">' +
                  '<div style="width:88px;height:88px;margin:0 auto 6px;border-radius:14px;overflow:hidden;background:radial-gradient(circle,#fff,#f3e8ff)" data-sp-3d="' + sp + '"></div>' +
                  '<b style="font-size:15px">' + ps.elem + ' ' + esc(T(ps.zh, ps.en)) + '</b>' +
                  '<div style="font-size:11px;color:#059669;font-weight:800;margin-top:2px">' + esc(T(ps.bonus[0], ps.bonus[1])) + '</div></button>';
              }).join('') + '</div></div></div>' : '') +
          '</div>' +
          '<div class="bkow-nodestrip" id="bkowNodeStrip">' +
            nodes.map(function (nd, idx) {
              return '<button type="button" class="bkow-nchip' + (idx === selectedNodeIdx ? ' cur' : '') + (nd.kind === 'boss' ? ' boss' : '') + '" data-nidx="' + idx + '">' +
                nd.icon + ' ' + esc(nd.label) + (nd.done && (nd.kind === 'link' || nd.kind === 'boss') ? ' ✅' : '') + '</button>';
            }).join('') +
          '</div>' +
          '<div class="bkow-dock">' +
            '<button type="button" class="bkow-dbtn hl" id="bkowActWild"><i>⚡</i><span>' + T('野外收服戰', 'Wild Tame') + '</span></button>' +
            '<button type="button" class="bkow-dbtn evo" id="bkowActDex"><i>📖</i><span>' + T('圖鑑及進化', 'Dex & Evolve') + '</span></button>' +
            '<button type="button" class="bkow-dbtn" id="bkowActHome"><i>🛋️</i><span>' + T('3D 室內佈置', '3D Home') + '</span></button>' +
            '<button type="button" class="bkow-dbtn" id="bkowActShop"><i>🏪</i><span>' + T('3D 村莊商店', '3D Shop') + '</span></button>' +
            '<a class="bkow-dbtn" href="homework.html"><i>📚</i><span>' + T('功課中心', 'Homework') + '</span></a>' +
            '<a class="bkow-dbtn" href="multiplayer.html"><i>🏟️</i><span>' + T('聯機對戰', 'Arena') + '</span></a>' +
          '</div>' +
        '</div>';

      hostEl.querySelectorAll('[data-owg]').forEach(function (b) {
        b.onclick = function () {
          selGrade = b.getAttribute('data-owg');
          selectedNodeIdx = 0;
          try { localStorage.setItem('bkms_grade_v1', selGrade); } catch (e) {}
          renderShell();
        };
      });
      hostEl.querySelectorAll('[data-pick-sp]').forEach(function (b) {
        b.onclick = function () { global.BKQuest.quickAdopt(b.getAttribute('data-pick-sp')); renderShell(); };
      });
      hostEl.querySelectorAll('[data-sp-3d]').forEach(function (slot) {
        global.BKQuest3D.mountPortrait(slot, { kind: 'pet', species: slot.getAttribute('data-sp-3d'), stage: 1, width: 88, height: 88 });
      });
      hostEl.querySelector('#bkowActWild').onclick = function () { openWildEncounter(selGrade); };
      hostEl.querySelector('#bkowActDex').onclick = function () { openEvolutionDex(); };
      hostEl.querySelector('#bkowActHome').onclick = function () { openHomeTab('room'); };
      hostEl.querySelector('#bkowActShop').onclick = function () { openHomeTab('shop'); };

      hostEl.querySelectorAll('[data-nidx]').forEach(function (b) {
        b.onclick = function () {
          var idx = +b.getAttribute('data-nidx');
          showScrollCard(idx);
          if (moveHeroToNodeFn) moveHeroToNodeFn(idx);
        };
      });

      showScrollCard(selectedNodeIdx);
      mountContinent3D(hostEl.querySelector('#bkowStage3d'));
    }

    function actNode(nd) {
      if (nd.kind === 'home') openHomeTab('room');
      else if (nd.kind === 'shop') openHomeTab('shop');
      else if (nd.kind === 'lab') openEvolutionDex();
      else if (nd.kind === 'guild' || nd.kind === 'boss') global.BKQuest.open('quest', selGrade);
      else if (nd.kind === 'wild') openWildEncounter(selGrade, nd.wildSp);
      else if (nd.kind === 'link') location.href = nd.href;
    }

    function showScrollCard(idx) {
      selectedNodeIdx = idx;
      var nd = nodes[idx];
      if (!nd) return;
      hostEl.querySelectorAll('[data-nidx]').forEach(function (c) { c.classList.toggle('cur', +c.getAttribute('data-nidx') === idx); });
      var sh = hostEl.querySelector('#bkowScrollHost');
      if (!sh) return;
      var dropsHtml = (nd.drops || []).map(function (d) { return '<span class="bkow-drop">' + esc(d) + '</span>'; }).join('');
      sh.innerHTML = '<div class="bkow-scroll">' +
        '<h4><span>' + nd.icon + '</span><span>' + esc(nd.title) + '</span></h4>' +
        '<div class="sub">' + esc(nd.sub) + '</div>' +
        '<div class="bkow-drops">' + dropsHtml + '</div>' +
        '<button type="button" class="bkow-go' + (nd.kind === 'boss' ? '' : ' green') + '" id="bkowScrollGo">' + esc(nd.btnTxt) + '</button></div>';
      sh.querySelector('#bkowScrollGo').onclick = function () { actNode(nd); };
    }

    function refreshHud() {
      var hud = hostEl.querySelector('#bkowHud');
      if (hud) hud.innerHTML = hudHtml();
      var info = global.BKQuest.avatarInfo();
      var sig = info ? (info.cls + ':' + info.petSp + ':' + info.petStage) : '';
      if (sig !== lastPartnerSig) {
        lastPartnerSig = sig;
        if (swapPartnerFn) swapPartnerFn(); else renderShell();
      }
    }

    /* ------------------------------------------------------------------
     * 3D CONTINENT
     * ------------------------------------------------------------------ */
    function mountContinent3D(stageEl) {
      global.BKQuest3D.loadThree().then(function (THREE) {
        if (!stageEl || !document.body.contains(stageEl)) return;
        var w = stageEl.clientWidth || 920, h = stageEl.clientHeight || 440;
        var renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        renderer.setSize(w, h);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
        stageEl.insertBefore(renderer.domElement, stageEl.firstChild);

        var scene = new THREE.Scene();
        scene.background = new THREE.Color(0x9bd8ff);
        scene.fog = new THREE.Fog(0xbfe6ff, 26, 52);
        var camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 120);
        scene.add(new THREE.HemisphereLight(0xffffff, 0x7ccf8f, 1.15));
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

        /* ---- sea ---- */
        var sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, transparent: true, opacity: 0.92 }));
        sea.rotation.x = -Math.PI / 2; sea.position.y = -0.42; scene.add(sea);

        /* ---- height-field terrain with vertex colours ---- */
        var tGeo = new THREE.PlaneGeometry(W_HALF_X * 2, W_HALF_Z * 2, GX, GZ);
        tGeo.rotateX(-Math.PI / 2);
        var pos = tGeo.attributes.position;
        var cols = new Float32Array(pos.count * 3);
        var grass = new THREE.Color(reg[2]), grassDark = new THREE.Color(reg[2]).multiplyScalar(0.82);
        var sand = new THREE.Color(0xf3dfa8), wet = new THREE.Color(0xcab37c), rock = new THREE.Color(0xa8a29e), plateauTop = new THREE.Color(reg[2]).lerp(new THREE.Color(0xd9f99d), 0.35);
        var tmp = new THREE.Color();
        for (var i = 0; i < pos.count; i++) {
          var x = pos.getX(i), z = pos.getZ(i);
          var hh = terrainH(x, z);
          pos.setY(i, hh);
          var e = isleE(x, z), dRiver = Math.abs(x - riverX(z));
          if (hh < -0.05) tmp.copy(e > 0.93 ? sand : wet);
          else if (e > 0.9 || dRiver < 1.25) tmp.copy(sand).lerp(grass, e > 0.9 ? smooth(0.93, 0.9, e) : smooth(1.1, 1.3, dRiver));
          else tmp.copy(((Math.floor(x * 1.3) + Math.floor(z * 1.3)) % 2) ? grass : grassDark);
          if (hh > 0.15 && hh < PLATEAU_H - 0.05 && stairH(x, z) == null) tmp.copy(rock);
          else if (hh >= PLATEAU_H - 0.05) tmp.copy(plateauTop);
          cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
        }
        tGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
        tGeo.computeVertexNormals();
        var terrain = new THREE.Mesh(tGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
        terrain.receiveShadow = true;
        scene.add(terrain);

        /* ---- recessed river water (below the banks) ---- */
        var rGeo = new THREE.PlaneGeometry(3, W_HALF_Z * 2, 6, 56);
        rGeo.rotateX(-Math.PI / 2);
        var rp = rGeo.attributes.position;
        for (var ri = 0; ri < rp.count; ri++) {
          var rz = rp.getZ(ri);
          rp.setX(ri, rp.getX(ri) * 0.62 + riverX(rz));
          rp.setY(ri, -0.3);
        }
        rGeo.computeVertexNormals();
        var riverMat = new THREE.MeshStandardMaterial({ color: 0x3fb6f0, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.88, emissive: 0x0369a1, emissiveIntensity: 0.12 });
        var river = new THREE.Mesh(rGeo, riverMat);
        scene.add(river);

        /* ---- obstacles registry (physics) ---- */
        var obstacles = [];
        function block(x, z, r) { obstacles.push({ x: x, z: z, r: r }); }
        function blockRect(x0, z0, x1, z1) { obstacles.push({ rect: [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)] }); }

        /* ---- arched wooden bridge ---- */
        var bcx = riverX(BRIDGE_Z);
        var bridge = new THREE.Group();
        var plankMat = mStd(0xb7791f, 0.7), railMat = mStd(0x7c4a12, 0.7);
        for (var bp = 0; bp < 12; bp++) {
          var bxx = -BRIDGE_HALF_LEN + (bp + 0.5) * (BRIDGE_HALF_LEN * 2 / 12);
          var bhh = bridgeDeck(bcx + bxx, BRIDGE_Z);
          add(bridge, G('plank', function () { return new THREE.BoxGeometry(BRIDGE_HALF_LEN * 2 / 12 - 0.02, 0.08, BRIDGE_HALF_W * 2); }), plankMat, bcx + bxx, bhh - 0.04, BRIDGE_Z);
        }
        [-1, 1].forEach(function (side) {
          for (var rpi = 0; rpi <= 6; rpi++) {
            var px = bcx - BRIDGE_HALF_LEN + rpi * (BRIDGE_HALF_LEN * 2 / 6);
            add(bridge, G('bpost', function () { return new THREE.BoxGeometry(0.08, 0.42, 0.08); }), railMat, px, bridgeDeck(Math.min(Math.max(px, bcx - BRIDGE_HALF_LEN + 0.01), bcx + BRIDGE_HALF_LEN - 0.01), BRIDGE_Z) + 0.2, BRIDGE_Z + side * (BRIDGE_HALF_W - 0.04));
          }
          for (var rs = 0; rs < 6; rs++) {
            var ax = bcx - BRIDGE_HALF_LEN + rs * (BRIDGE_HALF_LEN * 2 / 6), bx2 = ax + BRIDGE_HALF_LEN * 2 / 6;
            var ay = bridgeDeck(Math.max(ax, bcx - BRIDGE_HALF_LEN + 0.01), BRIDGE_Z) + 0.38, by = bridgeDeck(Math.min(bx2, bcx + BRIDGE_HALF_LEN - 0.01), BRIDGE_Z) + 0.38;
            var len = Math.hypot(bx2 - ax, by - ay);
            var rail = add(bridge, new THREE.BoxGeometry(len, 0.06, 0.06), railMat, (ax + bx2) / 2, (ay + by) / 2, BRIDGE_Z + side * (BRIDGE_HALF_W - 0.04));
            rail.rotation.z = Math.atan2(by - ay, bx2 - ax);
          }
        });
        scene.add(bridge);

        /* ---- stone stairs up to the plateau ---- */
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

        /* ---- paved brick village plaza + fountain ---- */
        var pc = document.createElement('canvas'); pc.width = pc.height = 512;
        var px2 = pc.getContext('2d');
        px2.fillStyle = '#c2410c'; px2.fillRect(0, 0, 512, 512);
        for (var ring = 0; ring < 9; ring++) {
          var r0 = 30 + ring * 27, segN = 10 + ring * 7;
          for (var sgi = 0; sgi < segN; sgi++) {
            var a0 = sgi / segN * Math.PI * 2, a1 = (sgi + 0.92) / segN * Math.PI * 2;
            px2.beginPath(); px2.arc(256, 256, r0 + 24, a0, a1); px2.arc(256, 256, r0, a1, a0, true); px2.closePath();
            px2.fillStyle = ['#f4a261', '#e9c46a', '#e76f51', '#f6bd60'][(ring + sgi) % 4]; px2.fill();
          }
        }
        var plazaTex = new THREE.CanvasTexture(pc);
        if (THREE.SRGBColorSpace) plazaTex.colorSpace = THREE.SRGBColorSpace;
        var plaza = new THREE.Mesh(new THREE.CylinderGeometry(PLAZA.r, PLAZA.r + 0.05, 0.06, 48), [mStd(0xb45309), new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.8 }), mStd(0xb45309)]);
        plaza.position.set(PLAZA.x, 0.03, PLAZA.z); plaza.receiveShadow = true; scene.add(plaza);
        var fountain = new THREE.Group(); fountain.position.set(PLAZA.x, 0, PLAZA.z); scene.add(fountain);
        add(fountain, new THREE.CylinderGeometry(0.85, 0.95, 0.34, 28), mStd(0xe7e5e4, 0.6), 0, 0.2, 0);
        add(fountain, new THREE.CylinderGeometry(0.72, 0.72, 0.06, 28), mStd(0x60c8f5, 0.15, 0x0ea5e9, 0.25), 0, 0.35, 0, false);
        add(fountain, new THREE.CylinderGeometry(0.16, 0.22, 0.6, 14), mStd(0xe7e5e4, 0.6), 0, 0.6, 0);
        add(fountain, new THREE.CylinderGeometry(0.36, 0.3, 0.12, 18), mStd(0xe7e5e4, 0.6), 0, 0.92, 0);
        var jet = add(fountain, new THREE.CylinderGeometry(0.05, 0.1, 0.5, 10), new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.75, emissive: 0x38bdf8, emissiveIntensity: 0.3 }), 0, 1.2, 0, false);
        block(PLAZA.x, PLAZA.z, 1.05);

        /* ---- village buildings (enterable) ---- */
        var labels = [];
        function cottageRoof(g, wdt, dep, y, color) {
          var roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, (wdt / 2) + 0.25, dep + 0.3, 4, 1), mStd(color, 0.5));
          roof.rotation.y = Math.PI / 4;
          roof.scale.set(1, 0.55, 1);
          var holder = new THREE.Group(); holder.add(roof); holder.position.y = y; holder.rotation.x = 0;
          roof.castShadow = true;
          g.add(holder);
          return holder;
        }
        function windowsOn(g, wdt, y, z) {
          [-wdt * 0.28, wdt * 0.28].forEach(function (wx) {
            add(g, G('win', function () { return new THREE.BoxGeometry(0.34, 0.32, 0.05); }), mStd(0xfef3c7, 0.3, 0xfbbf24, 0.55), wx, y, z, false);
            add(g, G('winf', function () { return new THREE.BoxGeometry(0.42, 0.06, 0.08); }), mStd(0xffffff, 0.5), wx, y - 0.2, z + 0.02);
          });
        }
        VILLAGE.forEach(function (b) {
          var g = new THREE.Group(); g.position.set(b.bx, 0, b.bz);
          var faceZ = (b.door[1] - b.bz) >= 0 ? 1 : -1;
          g.rotation.y = faceZ > 0 ? 0 : Math.PI;
          if (b.door[0] !== b.bx && b.kind === 'lab') g.rotation.y = Math.atan2(b.door[0] - b.bx, b.door[1] - b.bz);
          var wdt = 1.9, dep = 1.6;
          if (b.kind === 'home') {
            add(g, new THREE.BoxGeometry(wdt, 1.3, dep), mStd(0xfff7ed, 0.7), 0, 0.65, 0);
            add(g, new THREE.BoxGeometry(wdt + 0.1, 0.18, dep + 0.1), mStd(0xa8a29e, 0.8), 0, 0.09, 0);
            var rf = cottageRoof(g, wdt, dep, 1.75, 0xef4444);
            void rf;
            add(g, new THREE.BoxGeometry(0.26, 0.6, 0.26), mStd(0x9a3412, 0.7), 0.5, 2.0, -0.2);
            add(g, new THREE.BoxGeometry(0.46, 0.72, 0.06), mStd(0x7c2d12, 0.6), 0, 0.38, dep / 2 + 0.02);
            windowsOn(g, wdt, 0.82, dep / 2 + 0.02);
            [-0.62, 0.62].forEach(function (fx) {
              add(g, G('fbox', function () { return new THREE.BoxGeometry(0.42, 0.14, 0.18); }), mStd(0x92400e), fx, 0.6, dep / 2 + 0.12);
              add(g, G('fl', function () { return new THREE.SphereGeometry(0.07, 8, 6); }), mStd(0xf472b6), fx - 0.1, 0.72, dep / 2 + 0.12);
              add(g, G('fl', function () { return new THREE.SphereGeometry(0.07, 8, 6); }), mStd(0xfde047), fx + 0.1, 0.72, dep / 2 + 0.12);
            });
            blockRect(b.bx - wdt / 2 - 0.1, b.bz - dep / 2 - 0.1, b.bx + wdt / 2 + 0.1, b.bz + dep / 2 + 0.1);
          } else if (b.kind === 'shop') {
            wdt = 2.2;
            add(g, new THREE.BoxGeometry(wdt, 1.25, dep), mStd(0xfce7f3, 0.7), 0, 0.62, 0);
            add(g, new THREE.BoxGeometry(wdt + 0.2, 0.2, dep + 0.2), mStd(0xfb7185, 0.6), 0, 1.33, 0);
            for (var aw = 0; aw < 8; aw++) {
              var stripe = add(g, G('awn', function () { return new THREE.BoxGeometry(wdt / 8, 0.05, 0.75); }), mStd(aw % 2 ? 0xffffff : 0xef4444, 0.6), -wdt / 2 + (aw + 0.5) * wdt / 8, 1.1, dep / 2 + 0.3);
              stripe.rotation.x = 0.42;
            }
            add(g, new THREE.BoxGeometry(1.5, 0.5, 0.36), mStd(0xa16207, 0.7), 0, 0.25, dep / 2 + 0.18);
            add(g, G('crate', function () { return new THREE.BoxGeometry(0.32, 0.32, 0.32); }), mStd(0xd97706), -0.9, 0.16, dep / 2 + 0.45);
            add(g, G('apple', function () { return new THREE.SphereGeometry(0.08, 8, 6); }), mStd(0xef4444, 0.3), -0.95, 0.38, dep / 2 + 0.45);
            add(g, new THREE.BoxGeometry(0.9, 0.3, 0.06), mStd(0x1e3a8a, 0.5), 0, 1.62, dep / 2 + 0.02);
            blockRect(b.bx - wdt / 2 - 0.1, b.bz - dep / 2 - 0.1, b.bx + wdt / 2 + 0.1, b.bz + dep / 2 + 0.55);
          } else if (b.kind === 'lab') {
            add(g, new THREE.CylinderGeometry(1.0, 1.05, 1.1, 24), mStd(0xe0e7ff, 0.5), 0, 0.55, 0);
            add(g, new THREE.SphereGeometry(1.0, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc4b5fd, roughness: 0.15, transparent: true, opacity: 0.85, emissive: 0x7c3aed, emissiveIntensity: 0.25 }), 0, 1.1, 0);
            add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8), mStd(0x64748b), 0, 2.35, 0);
            add(g, G('orb', function () { return new THREE.SphereGeometry(0.13, 12, 10); }), mStd(0xfde047, 0.3, 0xf59e0b, 0.9), 0, 2.7, 0, false);
            add(g, new THREE.BoxGeometry(0.5, 0.75, 0.1), mStd(0x312e81, 0.5), 0, 0.38, 1.0);
            block(b.bx, b.bz, 1.25);
          } else {
            wdt = 2.0;
            add(g, new THREE.BoxGeometry(wdt, 1.7, dep), mStd(0xe0f2fe, 0.7), 0, 0.85, 0);
            var cone = add(g, new THREE.ConeGeometry(1.55, 1.1, 4), mStd(0x2563eb, 0.5), 0, 2.25, 0);
            cone.rotation.y = Math.PI / 4;
            add(g, new THREE.BoxGeometry(0.52, 0.8, 0.06), mStd(0x1e3a8a, 0.6), 0, 0.42, dep / 2 + 0.02);
            windowsOn(g, wdt, 1.15, dep / 2 + 0.02);
            [-0.75, 0.75].forEach(function (fx) {
              add(g, G('pole', function () { return new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6); }), mStd(0x78350f), fx, 2.1, dep / 2 + 0.05);
              add(g, G('flag', function () { return new THREE.BoxGeometry(0.42, 0.26, 0.02); }), mStd(0xfbbf24, 0.5), fx + 0.22, 2.55, dep / 2 + 0.05);
            });
            blockRect(b.bx - wdt / 2 - 0.1, b.bz - dep / 2 - 0.1, b.bx + wdt / 2 + 0.1, b.bz + dep / 2 + 0.1);
          }
          scene.add(g);
        });

        /* ---- street furniture: lamps, benches, flowerbeds, fences, stalls ---- */
        var lampMat = mStd(0x334155, 0.5), glow = mStd(0xfff3c4, 0.3, 0xfbbf24, 0.9);
        [[-9.3, 0.5], [-4.9, 0.4], [-7.1, -1.95], [-7.1, 2.6]].forEach(function (p) {
          add(scene, G('lp', function () { return new THREE.CylinderGeometry(0.04, 0.05, 1.5, 8); }), lampMat, p[0], 0.75, p[1]);
          add(scene, G('lg', function () { return new THREE.SphereGeometry(0.14, 12, 10); }), glow, p[0], 1.55, p[1], false);
          block(p[0], p[1], 0.22);
        });
        [[-8.7, 1.9, 0], [-5.5, -0.9, 0]].forEach(function (p) {
          var bench = new THREE.Group(); bench.position.set(p[0], 0, p[1]); bench.rotation.y = p[2];
          add(bench, G('bseat', function () { return new THREE.BoxGeometry(0.9, 0.06, 0.3); }), mStd(0xb45309), 0, 0.32, 0);
          add(bench, G('bback', function () { return new THREE.BoxGeometry(0.9, 0.24, 0.05); }), mStd(0xb45309), 0, 0.5, -0.14);
          [-0.38, 0.38].forEach(function (lx) { add(bench, G('bleg', function () { return new THREE.BoxGeometry(0.05, 0.3, 0.26); }), lampMat, lx, 0.15, 0); });
          scene.add(bench);
          block(p[0], p[1], 0.45);
        });
        var flowerCols = [0xf472b6, 0xfde047, 0xa78bfa, 0xfb7185, 0xffffff];
        [[-9.9, -0.6], [-4.4, 2.6], [-6.4, -4.2], [-9.8, 4.4]].forEach(function (p, fi) {
          add(scene, G('bed', function () { return new THREE.BoxGeometry(0.9, 0.18, 0.5); }), mStd(0x92400e), p[0], 0.09, p[1]);
          for (var fl = 0; fl < 6; fl++) add(scene, G('fls', function () { return new THREE.SphereGeometry(0.08, 8, 6); }), mStd(flowerCols[(fl + fi) % 5]), p[0] - 0.3 + (fl % 3) * 0.3, 0.26, p[1] - 0.1 + Math.floor(fl / 3) * 0.2, false);
          block(p[0], p[1], 0.45);
        });
        // fence along the west river bank (except at the bridge)
        var fenceMat = mStd(0xf5f5f4, 0.6);
        for (var fz = -5.4; fz <= 5.4; fz += 0.6) {
          if (Math.abs(fz - BRIDGE_Z) < 1.0) continue;
          var fx2 = riverX(fz) - 1.35;
          if (isleE(fx2, fz) > 0.9) continue;
          add(scene, G('fpost', function () { return new THREE.BoxGeometry(0.08, 0.45, 0.08); }), fenceMat, fx2, 0.22, fz);
          var nz = fz + 0.6, nx = riverX(nz) - 1.35;
          if (nz <= 5.4 && Math.abs(nz - BRIDGE_Z) >= 1.0 && isleE(nx, nz) <= 0.9) {
            var len2 = Math.hypot(nx - fx2, 0.6);
            var rail2 = add(scene, new THREE.BoxGeometry(0.05, 0.06, len2), fenceMat, (fx2 + nx) / 2, 0.34, fz + 0.3);
            rail2.rotation.y = Math.atan2(nx - fx2, 0.6);
          }
          block(fx2, fz, 0.18);
        }
        // market stall near the plaza
        [[-4.5, -1.6, 0xf59e0b], [-4.4, 1.9, 0x22c55e]].forEach(function (s) {
          var stall = new THREE.Group(); stall.position.set(s[0], 0, s[1]); stall.rotation.y = Math.PI / 2;
          add(stall, G('stc', function () { return new THREE.BoxGeometry(1.0, 0.55, 0.5); }), mStd(0xa16207), 0, 0.28, 0);
          [-0.45, 0.45].forEach(function (px3) { add(stall, G('stp', function () { return new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6); }), lampMat, px3, 0.6, -0.22); });
          for (var as = 0; as < 5; as++) {
            var aw2 = add(stall, G('sta', function () { return new THREE.BoxGeometry(0.22, 0.04, 0.8); }), mStd(as % 2 ? 0xffffff : s[2], 0.6), -0.44 + as * 0.22, 1.2, 0.05);
            aw2.rotation.x = 0.3;
          }
          for (var fr = 0; fr < 5; fr++) add(stall, G('fru', function () { return new THREE.SphereGeometry(0.07, 8, 6); }), mStd([0xef4444, 0xfbbf24, 0x84cc16][fr % 3], 0.4), -0.32 + fr * 0.16, 0.62, 0.05);
          scene.add(stall);
          block(s[0], s[1], 0.62);
        });

        /* ---- plateau temple (boss) + rocks ---- */
        var temple = new THREE.Group(); temple.position.set(BOSS_SPOT[0] + 0.9, PLATEAU_H, BOSS_SPOT[1] - 0.9); scene.add(temple);
        add(temple, new THREE.CylinderGeometry(1.25, 1.35, 0.2, 8), mStd(0xe7e5e4, 0.7), 0, 0.1, 0);
        [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]].forEach(function (p) {
          add(temple, G('pil', function () { return new THREE.CylinderGeometry(0.13, 0.15, 1.5, 12); }), mStd(0xf5f5f4, 0.6), p[0], 0.95, p[1]);
        });
        add(temple, new THREE.BoxGeometry(2.1, 0.18, 2.1), mStd(0xd6d3d1, 0.6), 0, 1.78, 0);
        var trf = add(temple, new THREE.ConeGeometry(1.55, 0.7, 4), mStd(0x7c3aed, 0.5), 0, 2.22, 0); trf.rotation.y = Math.PI / 4;
        block(BOSS_SPOT[0] + 0.9, BOSS_SPOT[1] - 0.9, 1.35);
        var rockMat = mStd(0x9ca3af, 0.85);
        [[6.1, -4.6, 0.5], [9.6, 0.2, 0.45], [6.4, 0.5, 0.35], [10.0, -3.8, 0.4]].forEach(function (r) {
          var rk = add(scene, G('rock', function () { return new THREE.DodecahedronGeometry(1, 0); }), rockMat, r[0], terrainH(r[0], r[1]) + r[2] * 0.4, r[1]);
          rk.scale.setScalar(r[2]);
          block(r[0], r[1], r[2] + 0.1);
        });

        /* ---- wild tall grass patch (instanced) ---- */
        var bladeGeo = new THREE.ConeGeometry(0.06, 0.42, 4);
        bladeGeo.translate(0, 0.21, 0);
        var blades = new THREE.InstancedMesh(bladeGeo, new THREE.MeshStandardMaterial({ color: 0x3fa34d, roughness: 0.8 }), 260);
        var dummy = new THREE.Object3D(), gseed = 7;
        function grand() { gseed = (gseed * 16807) % 2147483647; return (gseed - 1) / 2147483646; }
        for (var bl = 0; bl < 260; bl++) {
          var ang = grand() * Math.PI * 2, rad = Math.sqrt(grand()) * 1.5;
          var gx = WILD_SPOT[0] + 0.5 + Math.cos(ang) * rad, gz = WILD_SPOT[1] - 0.6 + Math.sin(ang) * rad * 0.8;
          dummy.position.set(gx, terrainH(gx, gz), gz);
          dummy.rotation.set((grand() - 0.5) * 0.4, grand() * Math.PI, (grand() - 0.5) * 0.4);
          dummy.scale.setScalar(0.7 + grand() * 0.7);
          dummy.updateMatrix();
          blades.setMatrixAt(bl, dummy.matrix);
        }
        blades.castShadow = true;
        scene.add(blades);

        /* ---- trees (forest border + groves), placed only on valid land ---- */
        var trunkMat = mStd(0x8b5a2b, 0.8);
        var leafMats = [mStd(0x22c55e, 0.6), mStd(0x16a34a, 0.6), mStd(0x4ade80, 0.6), mStd(0xf472b6, 0.6), mStd(0xfda4af, 0.6)];
        var trunkGeo = new THREE.CylinderGeometry(0.1, 0.15, 0.6, 7), crownGeo = new THREE.SphereGeometry(0.5, 12, 10);
        var reserved = [[PLAZA.x, PLAZA.z, PLAZA.r + 0.5], [WILD_SPOT[0] + 0.5, WILD_SPOT[1] - 0.6, 2.0]];
        VILLAGE.forEach(function (b) { reserved.push([b.bx, b.bz, 2.0], [b.door[0], b.door[1], 1.0]); });
        EX_SPOTS.forEach(function (p) { reserved.push([p[0], p[1], 1.2]); });
        reserved.push([BOSS_SPOT[0], BOSS_SPOT[1], 2.2], [(STAIR_X0 + STAIR_X1) / 2, (STAIR_Z0 + STAIR_Z1) / 2, 1.8], [riverX(BRIDGE_Z), BRIDGE_Z, 2.4]);
        var tseed = 20261228;
        function trand() { tseed = (tseed * 16807) % 2147483647; return (tseed - 1) / 2147483646; }
        var treeCount = 0;
        for (var tt = 0; tt < 600 && treeCount < 58; tt++) {
          var txx = (trand() * 2 - 1) * (ISLE_A - 0.4), tzz = (trand() * 2 - 1) * (ISLE_B - 0.4);
          var te = isleE(txx, tzz);
          var border = te > 0.74 && te < 0.88;
          if (!border && trand() > 0.18) continue;
          if (te > 0.88) continue;
          var th0 = terrainH(txx, tzz);
          if (th0 < -0.02 || Math.abs(txx - riverX(tzz)) < 1.5) continue;
          if (th0 > 0.05 && th0 < PLATEAU_H - 0.05) continue;
          if (plateauMask(txx, tzz) > 0 && plateauMask(txx, tzz) < 1) continue;
          var bad = false;
          for (var rv = 0; rv < reserved.length; rv++) if (Math.hypot(txx - reserved[rv][0], tzz - reserved[rv][1]) < reserved[rv][2]) { bad = true; break; }
          for (var ob = 0; ob < obstacles.length && !bad; ob++) {
            var o = obstacles[ob];
            if (o.r && Math.hypot(txx - o.x, tzz - o.z) < o.r + 0.5) bad = true;
          }
          if (bad) continue;
          var tg = new THREE.Group(); tg.position.set(txx, th0, tzz);
          var sc3 = 0.8 + trand() * 0.6;
          tg.scale.setScalar(sc3);
          add(tg, trunkGeo, trunkMat, 0, 0.3, 0);
          var lm = leafMats[Math.floor(trand() * (trand() < 0.25 ? 5 : 3))];
          add(tg, crownGeo, lm, 0, 0.95, 0);
          add(tg, crownGeo, lm, 0.25, 0.8, 0.12).scale.setScalar(0.7);
          add(tg, crownGeo, lm, -0.22, 0.82, -0.1).scale.setScalar(0.65);
          scene.add(tg);
          block(txx, tzz, 0.32 * sc3 + 0.12);
          treeCount++;
        }

        /* ---- clouds ---- */
        var clouds = [];
        for (var cI = 0; cI < 6; cI++) {
          var cg = new THREE.Group();
          [[0, 0, 0, 1], [0.9, -0.1, 0.1, 0.8], [-0.9, -0.1, 0, 0.75]].forEach(function (c) { add(cg, G('cl', function () { return new THREE.SphereGeometry(0.8, 12, 10); }), mStd(0xffffff, 0.9), c[0], c[1], c[2], false).scale.setScalar(c[3]); });
          cg.position.set(-16 + cI * 6.5, 7 + (cI % 3), -9 - (cI % 2) * 3);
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
          // string-pulling: drop waypoints that have a clear, level line of sight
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

        /* ---- dirt roads drawn along real walkable paths between nodes ---- */
        var roadMat = mStd(0xe9c46a, 0.85), roadGeo = new THREE.CylinderGeometry(0.22, 0.25, 0.05, 10);
        var roadDots = 0;
        for (var ni = 0; ni < nodes.length - 1 && roadDots < 420; ni++) {
          var A = nodes[ni], Bn = nodes[ni + 1];
          var route = astar(A.x, A.z, Bn.x, Bn.z);
          if (!route) continue;
          var prev = { x: A.x, z: A.z };
          route.forEach(function (wp) {
            var dd = Math.hypot(wp.x - prev.x, wp.z - prev.z), cnt = Math.floor(dd / 0.55);
            for (var q = 1; q <= cnt; q++) {
              var rx = prev.x + (wp.x - prev.x) * q / (cnt + 1), rz = prev.z + (wp.z - prev.z) * q / (cnt + 1);
              if (bridgeDeck(rx, rz) != null || stairH(rx, rz) != null) continue;
              if (Math.hypot(rx - PLAZA.x, rz - PLAZA.z) < PLAZA.r) continue;
              var dot = new THREE.Mesh(roadGeo, roadMat);
              dot.position.set(rx, terrainH(rx, rz) + 0.03, rz);
              dot.receiveShadow = true;
              scene.add(dot);
              roadDots++;
            }
            prev = wp;
          });
        }

        /* ---- node pads, guardians, floating labels ---- */
        var nodeMeshes = [], guards = [];
        var PETS = global.BKQuest.PETS;
        function labelSprite(text, color) {
          var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
          var cx2 = cv.getContext('2d');
          cx2.font = 'bold 54px "Noto Sans TC", "Baloo 2", sans-serif';
          var tw = Math.min(480, cx2.measureText(text).width + 60);
          cx2.fillStyle = 'rgba(255,255,255,0.94)';
          var x0 = (512 - tw) / 2;
          cx2.beginPath();
          if (cx2.roundRect) cx2.roundRect(x0, 16, tw, 92, 40); else cx2.rect(x0, 16, tw, 92);
          cx2.fill();
          cx2.lineWidth = 6; cx2.strokeStyle = color || '#8b5cf6'; cx2.stroke();
          cx2.fillStyle = '#2b2348'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
          cx2.fillText(text, 256, 64, 460);
          var tex = new THREE.CanvasTexture(cv);
          if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
          var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
          spr.scale.set(2.6, 0.65, 1);
          spr.renderOrder = 10;
          return spr;
        }
        nodes.forEach(function (nd, idx) {
          var ng = new THREE.Group();
          var gy = groundH(nd.x, nd.z);
          ng.position.set(nd.x, gy + 0.02, nd.z);
          ng.userData.nodeIdx = idx;
          var col = nd.kind === 'boss' ? 0xf59e0b : nd.kind === 'wild' ? 0x10b981 : (nd.kind === 'link' ? (nd.done ? 0x34d399 : 0x8b5cf6) : 0xec4899);
          var pad = add(ng, G('pad', function () { return new THREE.CylinderGeometry(0.62, 0.68, 0.06, 28); }), mStd(0xffffff, 0.4, col, 0.25), 0, 0.03, 0, false);
          void pad;
          var halo = add(ng, G('halo', function () { return new THREE.TorusGeometry(0.66, 0.05, 8, 28); }), mStd(col, 0.3, col, 0.7), 0, 0.07, 0, false);
          halo.rotation.x = Math.PI / 2;
          ng.userData.halo = halo;
          if (nd.kind === 'boss') {
            var bm = global.BKQuest3D.createEnemy('👹', true, selGrade);
            bm.scale.setScalar(0.62); bm.position.set(0.7, 0, -0.5); bm.rotation.y = -0.6;
            ng.add(bm); guards.push(bm);
          } else if (nd.wildSp && PETS[nd.wildSp]) {
            var gm = global.BKQuest3D.createPet(nd.wildSp, nd.kind === 'wild' ? 1 : 2);
            gm.scale.setScalar(0.6); gm.position.set(0.55, 0, -0.35); gm.rotation.y = -0.4;
            ng.add(gm); guards.push(gm);
          }
          var lab = labelSprite(nd.icon + ' ' + nd.label, '#' + col.toString(16).padStart(6, '0'));
          var isBld = nd.kind === 'home' || nd.kind === 'shop' || nd.kind === 'lab' || nd.kind === 'guild';
          lab.position.set(0, isBld ? 2.9 : 1.55, isBld ? -1.0 : 0);
          ng.add(lab);
          scene.add(ng);
          nodeMeshes.push(ng);
        });

        /* ---- roaming tamed companions on the village lawn ---- */
        var P = global.BKQuest.data();
        var ranch = [];
        if (P && P.pets) {
          var act = P.pet ? P.pet.sp : '';
          Object.keys(P.pets).forEach(function (sp2, rIdx) {
            if (sp2 === act || ranch.length >= 5) return;
            var rp2 = global.BKQuest3D.createPet(sp2, Math.max(1, global.BKQuest.petStage(P.pets[sp2])));
            rp2.scale.setScalar(0.6);
            var home = nearestWalkable(-9.6 + (rIdx % 3) * 0.9, -4.6 + Math.floor(rIdx / 3) * 0.8);
            var hc = home ? cellCenter(home.ix, home.iz) : { x: -9, z: -4.5 };
            rp2.position.set(hc.x, groundH(hc.x, hc.z), hc.z);
            rp2.userData.home = hc; rp2.userData.ph = rIdx * 1.7; rp2.userData.target = hc;
            scene.add(rp2); ranch.push(rp2);
          });
        }

        /* ---- hero + following partner ---- */
        var info = global.BKQuest.avatarInfo();
        var startNd = nodes[selectedNodeIdx] || nodes[0];
        var startC = nearestWalkable(startNd.x, startNd.z + 0.4);
        var sp0 = startC ? cellCenter(startC.ix, startC.iz) : { x: startNd.x, z: startNd.z };
        var hero3D = global.BKQuest3D.createHero(info ? info.cls : 'apprentice', info ? !!info.legend : false);
        hero3D.scale.setScalar(0.72);
        hero3D.position.set(sp0.x, groundH(sp0.x, sp0.z), sp0.z);
        scene.add(hero3D);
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

        var pathQ = [], arriveIdx = -1, keys = {};
        function goTo(x, z, nodeIdx) {
          var route = astar(hero3D.position.x, hero3D.position.z, x, z);
          if (route && route.length) { pathQ = route; arriveIdx = nodeIdx == null ? -1 : nodeIdx; }
        }
        setMoverFn(function (idx) { var nd = nodes[idx]; if (nd) goTo(nd.x, nd.z + 0.35, idx); });
        function setMoverFn(fn) { moveHeroToNodeFn = fn; }

        // tap marker
        var marker = add(scene, new THREE.TorusGeometry(0.28, 0.04, 8, 24), mStd(0xfde047, 0.3, 0xf59e0b, 0.9), 0, 0, 0, false);
        marker.rotation.x = Math.PI / 2; marker.visible = false;

        /* ---- camera ---- */
        var cam = { yaw: 0.0, pitch: 0.92, dist: 14.5 };
        stageEl.querySelectorAll('[data-cam]').forEach(function (b) {
          b.onclick = function (ev) {
            ev.stopPropagation();
            var a = b.getAttribute('data-cam');
            if (a === 'l') cam.yaw -= 0.3; else if (a === 'r') cam.yaw += 0.3;
            else if (a === 'in') cam.dist = Math.max(8, cam.dist - 1.6);
            else cam.dist = Math.min(22, cam.dist + 1.6);
          };
        });

        /* ---- input ---- */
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
          var nh = ray.intersectObjects(nodeMeshes, true);
          if (nh.length) {
            var o = nh[0].object;
            while (o && o.userData.nodeIdx == null) o = o.parent;
            if (o) { var idx = o.userData.nodeIdx; onSelect(idx); goTo(nodes[idx].x, nodes[idx].z + 0.35, idx); return; }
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
        cvs.addEventListener('wheel', function (e) {
          if (!e.ctrlKey && !e.metaKey) return;
          e.preventDefault();
          cam.dist = Math.max(8, Math.min(22, cam.dist * (1 + Math.sign(e.deltaY) * 0.08)));
        }, { passive: false });
        function onSelect(idx) { showScrollCard(idx); }
        function onKeyDown(e) {
          if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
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
          if (!stageEl.clientWidth) return;
          camera.aspect = stageEl.clientWidth / stageEl.clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(stageEl.clientWidth, stageEl.clientHeight);
        }
        window.addEventListener('resize', onResize);

        /* ---- loop ---- */
        var alive = true, lastNear = -1;
        function animate(now) {
          if (!alive || !document.body.contains(cvs)) return;
          requestAnimationFrame(animate);
          var t = now * 0.001;

          // keyboard movement (camera-relative, with collision + sliding)
          var kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
          var kz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
          var walking = false;
          if (kx || kz) {
            pathQ = []; marker.visible = false;
            var cs = Math.cos(cam.yaw), sn = Math.sin(cam.yaw);
            var mx = kx * cs + kz * sn, mz = -kx * sn + kz * cs, ml = Math.hypot(mx, mz) || 1;
            var spd = 0.075;
            var hx = hero3D.position.x, hz = hero3D.position.z;
            var nxp = hx + mx / ml * spd, nzp = hz + mz / ml * spd;
            if (stepOK(hx, hz, nxp, nzp)) { hero3D.position.x = nxp; hero3D.position.z = nzp; walking = true; }
            else if (stepOK(hx, hz, nxp, hz)) { hero3D.position.x = nxp; walking = true; }
            else if (stepOK(hx, hz, hx, nzp)) { hero3D.position.z = nzp; walking = true; }
            if (walking) hero3D.rotation.y = Math.atan2(mx, mz);
          } else if (pathQ.length) {
            var wp2 = pathQ[0];
            var ddx = wp2.x - hero3D.position.x, ddz = wp2.z - hero3D.position.z, dist = Math.hypot(ddx, ddz);
            if (dist < 0.06) {
              pathQ.shift();
              if (!pathQ.length) {
                marker.visible = false;
                if (arriveIdx >= 0) { showScrollCard(arriveIdx); arriveIdx = -1; }
              }
            } else {
              var stp = Math.min(dist, 0.085);
              hero3D.position.x += ddx / dist * stp;
              hero3D.position.z += ddz / dist * stp;
              hero3D.rotation.y = Math.atan2(ddx, ddz);
              walking = true;
            }
          }
          var gy0 = groundH(hero3D.position.x, hero3D.position.z);
          hero3D.position.y = gy0 + (walking ? Math.abs(Math.sin(t * 13)) * 0.1 : Math.abs(Math.sin(t * 2.6)) * 0.03);
          if (walking) {
            var last = trail[0];
            if (!last || Math.hypot(last.x - hero3D.position.x, last.z - hero3D.position.z) > 0.07) {
              trail.unshift({ x: hero3D.position.x, z: hero3D.position.z });
              if (trail.length > 20) trail.pop();
            }
            // auto-highlight a landmark when the hero walks close to it
            var near = -1;
            for (var nn = 0; nn < nodes.length; nn++) if (Math.hypot(nodes[nn].x - hero3D.position.x, nodes[nn].z - hero3D.position.z) < 0.75) { near = nn; break; }
            if (near >= 0 && near !== lastNear && near !== selectedNodeIdx) showScrollCard(near);
            lastNear = near;
          }
          // partner follows the hero's real footsteps (never cuts across water)
          if (partner3D) {
            var crumb = trail[Math.min(10, trail.length - 1)];
            if (crumb) {
              var pdx = crumb.x - partner3D.position.x, pdz = crumb.z - partner3D.position.z, pd = Math.hypot(pdx, pdz);
              if (pd > 0.03) {
                var ps2 = Math.min(pd, 0.09);
                partner3D.position.x += pdx / pd * ps2;
                partner3D.position.z += pdz / pd * ps2;
                partner3D.rotation.y = Math.atan2(pdx, pdz);
              }
              var py0 = groundH(partner3D.position.x, partner3D.position.z);
              partner3D.position.y = py0 + (pd > 0.05 ? Math.abs(Math.sin(t * 14 + 1)) * 0.14 : Math.abs(Math.sin(t * 3.2 + 1)) * 0.05);
            }
          }
          // guardians, ranch pets, halos, water
          guards.forEach(function (gm2, gi) { gm2.position.y = Math.abs(Math.sin(t * 2.6 + gi)) * 0.08; gm2.rotation.y = -0.4 + Math.sin(t * 1.1 + gi) * 0.35; });
          nodeMeshes.forEach(function (ng2, ni2) {
            var hl = ng2.userData.halo;
            if (hl) { var on = ni2 === selectedNodeIdx; hl.scale.setScalar(on ? 1 + Math.sin(t * 5) * 0.08 : 1); }
          });
          ranch.forEach(function (rp3) {
            var u = rp3.userData;
            if (!u.next || now > u.next) {
              var cand = { x: u.home.x + (Math.random() - 0.5) * 2.2, z: u.home.z + (Math.random() - 0.5) * 1.6 };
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

          // camera follows the hero
          var lx = hero3D.position.x * 0.75, lz = hero3D.position.z * 0.7;
          var tgx = lx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
          var tgy = Math.sin(cam.pitch) * cam.dist + 0.5;
          var tgz = lz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
          camera.position.x += (tgx - camera.position.x) * 0.08;
          camera.position.y += (tgy - camera.position.y) * 0.08;
          camera.position.z += (tgz - camera.position.z) * 0.08;
          camera.lookAt(lx, 0.3, lz);
          renderer.render(scene, camera);
        }
        camera.position.set(hero3D.position.x * 0.75, Math.sin(cam.pitch) * cam.dist, hero3D.position.z * 0.7 + Math.cos(cam.pitch) * cam.dist);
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

  // Override BKQuest.mountMainStream automatically when loaded!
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
    openEvolutionDex: openEvolutionDex,
    openWildEncounter: openWildEncounter
  };
})(window);
