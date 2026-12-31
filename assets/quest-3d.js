/* ============================================================
   quest-3d.js — Colorful Clay-3D Characters, Pets, Enemies, Bosses
   & Storybook Sky-Island RPG Battle Scene for 吳Sir English Game
   - Sculpted multi-color chibi clay-vinyl 3D models matching assets/quest/*.jpg
   - All 13 Hero Classes (+ Lv20 Legend Crown & Golden Orbiting Aura)
   - All 3 Pet Species × 3 Stages (Multi-spot Glowing Egg / Baby / Evolved)
   - All 11 Stage Monsters + All 9 Grade Bosses (P1–F3) + <50% HP Boss Rage Aura
   - Storybook Sky-Island Ruins 3D Arena (cobbled ring, stone arches, glowing
     pastel crystals, drifting clouds & bubbles inspired by bg-battle-3d.jpg)
   - Full RPG Party Combat: class-specific weapon/magic animations, magic rune
     circles, pet co-op assist attacks, hit-flash, knockback, on-stage RPG
     action banners & damage/combo popups, 4 camera angles + drag-to-orbit
   ============================================================ */
(function (global) {
  'use strict';
  if (global.BKQuest3D) return;

  var SCRIPT = document.currentScript || document.querySelector('script[src*="quest-3d.js"]') || document.querySelector('script[src*="quest-rpg.js"]');
  var BASE = (SCRIPT && SCRIPT.src) ? SCRIPT.src.replace(/[^\/]*$/, '') : 'assets/';

  var THREE = null;
  var loadingPromise = null;

  var THREE_URLS = [
    BASE + 'vendor/three.module.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js',
    'https://unpkg.com/three@0.170.0/build/three.module.min.js'
  ];

  function importWithTimeout(url, ms) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; reject(new Error('timeout: ' + url)); } }, ms);
      import(url).then(
        function (m) { if (!done) { done = true; clearTimeout(t); resolve(m); } },
        function (e) { if (!done) { done = true; clearTimeout(t); reject(e); } }
      );
    });
  }

  function loadClassicThree(url) {
    return new Promise(function (resolve, reject) {
      if (global.THREE && global.THREE.WebGLRenderer) return resolve(global.THREE);
      var sc = document.createElement('script');
      sc.src = url;
      sc.async = true;
      sc.onload = function () {
        if (global.THREE && global.THREE.WebGLRenderer) resolve(global.THREE);
        else reject(new Error('THREE global missing after script load'));
      };
      sc.onerror = function () { reject(new Error('script load error: ' + url)); };
      (document.head || document.body).appendChild(sc);
    });
  }

  function loadThree() {
    if (THREE) return Promise.resolve(THREE);
    if (global.THREE && global.THREE.WebGLRenderer) {
      THREE = global.THREE;
      return Promise.resolve(THREE);
    }
    if (!loadingPromise) {
      var isFile = false;
      try { isFile = location.protocol === 'file:'; } catch (_) {}
      if (isFile) {
        loadingPromise = loadClassicThree(BASE + 'vendor/three.global.min.js').then(function (mod) {
          THREE = mod;
          return THREE;
        });
        return loadingPromise;
      }
      var i = 0;
      var next = function (lastErr) {
        if (i >= THREE_URLS.length) {
          return loadClassicThree(BASE + 'vendor/three.global.min.js').then(function (mod) {
            THREE = mod;
            return THREE;
          }, function () {
            return Promise.reject(lastErr || new Error('three.js unavailable'));
          });
        }
        var url = THREE_URLS[i++];
        return importWithTimeout(url, 7000).then(function (mod) {
          if (!mod || !mod.WebGLRenderer) throw new Error('bad three.js module: ' + url);
          THREE = mod;
          return THREE;
        }, function (e) {
          try { console.warn('[quest-3d] three.js load failed:', url, e); } catch (_) {}
          return next(e);
        });
      };
      loadingPromise = next();
    }
    return loadingPromise;
  }

  function hasWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(global.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }

  function releaseRenderer(r) {
    if (!r) return;
    try { r.dispose(); } catch (e) {}
    try { if (r.forceContextLoss) r.forceContextLoss(); } catch (e) {}
  }

  /* =====================================================================
   * ENEMY / BOSS IMAGE MAPPING + 2D INSTANT / FALLBACK ARENA
   * ===================================================================== */
  var MOB_ART = {
    '🟢': 'mob_slime', '💩': 'mob_poo', '🐛': 'mob_bug', '🪲': 'mob_bug', '🐌': 'mob_snail',
    '🦂': 'mob_scorpion', '🐍': 'mob_snake', '🦀': 'mob_crab',
    '👻': 'mob_ghost', '🦉': 'mob_owl', '🐺': 'mob_wolf', '🦊': 'mob_fox'
  };

  function enemyArtKey(mob, isBoss, gradeId) {
    if (isBoss) return 'boss_' + String(gradeId || 'p1').toLowerCase();
    return MOB_ART[mob] || 'mob_slime';
  }

  function questImg(n) { return BASE + 'quest/' + n + '.jpg'; }
  function petImgName(sp, stage) {
    if (!stage) return 'pet_egg';
    var s = sp || 'dragon';
    if (s === 'dragon' || s === 'bird' || s === 'cat') return 'pet_' + s + (stage >= 2 ? '2' : '1');
    return 'mob_' + (s === 'beetle' ? 'bug' : s);
  }

  function injectStageOverlayCss() {
    if (document.getElementById('bk3d-hud-css')) return;
    var st = document.createElement('style');
    st.id = 'bk3d-hud-css';
    st.textContent = [
      '.bk3d-hud{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:16px;z-index:3;font-family:"Baloo 2","Noto Sans TC",system-ui,sans-serif}',
      '.bk3d-ban{position:absolute;left:12px;top:10px;background:linear-gradient(135deg,rgba(30,27,75,.86),rgba(109,40,217,.86));color:#fff;border:1.5px solid rgba(255,255,255,.45);border-radius:999px;padding:4px 13px;font-size:13px;font-weight:900;letter-spacing:.3px;box-shadow:0 6px 16px rgba(15,23,42,.35);animation:bk3dBan .32s cubic-bezier(.2,1.3,.4,1)}',
      '.bk3d-ban.rage{background:linear-gradient(135deg,rgba(185,28,28,.92),rgba(217,70,239,.88));border-color:#fde047}',
      '.bk3d-pop{position:absolute;font-weight:900;font-size:26px;color:#fde047;text-shadow:0 2px 0 #7c2d12,0 0 12px rgba(250,204,21,.75);transform:translate(-50%,-50%);animation:bk3dPop .95s ease-out forwards;white-space:nowrap}',
      '.bk3d-pop.hurt{color:#fb7185;text-shadow:0 2px 0 #4c0519,0 0 10px rgba(244,63,94,.7)}',
      '.bk3d-pop.heal{color:#4ade80;text-shadow:0 2px 0 #064e3b,0 0 10px rgba(74,222,128,.7)}',
      '.bk3d-pop.block{color:#7dd3fc;text-shadow:0 2px 0 #0c4a6e,0 0 10px rgba(56,189,248,.7)}',
      '@keyframes bk3dBan{from{opacity:0;transform:translateY(-10px) scale(.85)}to{opacity:1;transform:none}}',
      '@keyframes bk3dPop{0%{opacity:0;transform:translate(-50%,-20%) scale(.6)}20%{opacity:1;transform:translate(-50%,-55%) scale(1.18)}100%{opacity:0;transform:translate(-50%,-135%) scale(.95)}}',
      '.bk2d{position:relative;width:100%;height:100%;overflow:hidden;border-radius:16px;background:url("' + BASE + 'rpg3d/battle-bg.jpg") center/cover no-repeat,url("' + BASE + 'bg-battle-3d.jpg") center/cover no-repeat,linear-gradient(#a5f3fc,#e9d5ff 62%,#86efac 62%,#22c55e)}',
      '.bk2d.boss{box-shadow:inset 0 0 60px rgba(88,28,135,.65)}',
      '.bk2d .u{position:absolute;bottom:10%;transition:transform .2s}',
      '.bk2d .u img{display:block;border-radius:24px;object-fit:cover;mix-blend-mode:multiply;filter:drop-shadow(0 10px 14px rgba(30,20,80,.3));animation:bk2dIdle 2.4s ease-in-out infinite}',
      '.bk2d .hero{left:14%}.bk2d .hero img{width:116px;height:116px}',
      '.bk2d .pet{left:3%;bottom:5%}.bk2d .pet img{width:74px;height:74px;border-radius:18px;animation-delay:.35s}',
      '.bk2d .foe{right:13%}.bk2d .foe img{width:122px;height:122px}',
      '.bk2d.boss .foe img{width:138px;height:138px}',
      '.bk2d .fx{position:absolute;bottom:38%;font-size:34px;pointer-events:none}',
      '@keyframes bk2dIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}',
      '@keyframes bk2dDash{0%{transform:translateX(0)}45%{transform:translateX(210%) rotate(8deg)}100%{transform:translateX(0)}}',
      '@keyframes bk2dFoeDash{0%{transform:translateX(0)}45%{transform:translateX(-190%)}100%{transform:translateX(0)}}',
      '@keyframes bk2dHit{0%,100%{transform:translateX(0)}25%{transform:translateX(14px) rotate(-8deg)}60%{transform:translateX(-6px)}}',
      '@keyframes bk2dHurt{0%,100%{transform:translateX(0);filter:none}30%{transform:translateX(-14px) rotate(8deg);filter:brightness(1.6) saturate(.4)}}',
      '@keyframes bk2dHop{0%,100%{transform:translate(0,0)}50%{transform:translate(130%,-42px)}}',
      '@keyframes bk2dWin{to{transform:scale(0) rotate(540deg);opacity:0}}',
      '@keyframes bk2dCheer{0%,100%{transform:translateY(0)}50%{transform:translateY(-26px)}}',
      '@keyframes bk2dShot{from{left:24%;opacity:1}to{left:76%;opacity:.9}}',
      '@keyframes bk2dShotBack{from{left:76%;opacity:1}to{left:22%;opacity:.9}}',
      '.bk2d .dash{animation:bk2dDash .68s ease-in-out}.bk2d .foedash{animation:bk2dFoeDash .72s ease-in-out}',
      '.bk2d .hit{animation:bk2dHit .4s ease-out}.bk2d .hurt{animation:bk2dHurt .45s ease-out}',
      '.bk2d .hop{animation:bk2dHop .6s ease-in-out}.bk2d .won{animation:bk2dWin 1.2s ease-in forwards}',
      '.bk2d .cheer{animation:bk2dCheer .45s ease-in-out infinite}',
      '.bk2d.zoom .u{transform:scale(1.15)}.bk2d.flip{transform:scaleX(-1)}'
    ].join('');
    (document.head || document.body).appendChild(st);
  }

  function mountBattle2D(hostEl, cfg) {
    if (!hostEl) return null;
    injectStageOverlayCss();
    var isBoss = cfg.stageKind === 'boss';
    var heroSrc = questImg(cfg.classId || 'apprentice');
    var foeKey = enemyArtKey(cfg.mob, isBoss, cfg.gradeId);
    var petHtml = cfg.petSpecies ? '<div class="u pet"><img alt="" src="' + questImg(petImgName(cfg.petSpecies, cfg.petStage || 0)) + '" onerror="this.outerHTML=\'<div style=font-size:48px>🥚</div>\'"></div>' : '';
    hostEl.innerHTML = '<div class="bk2d' + (isBoss ? ' boss' : '') + '">' +
      '<div class="u hero"><img alt="" src="' + heroSrc + '" onerror="this.outerHTML=\'<div style=font-size:80px>🧑‍🎓</div>\'"></div>' +
      petHtml +
      '<div class="u foe"><img alt="" src="' + questImg(foeKey) + '" onerror="this.outerHTML=\'<div style=font-size:92px>' + (cfg.mob || '🟢') + '</div>\'"></div></div>';
    var root = hostEl.querySelector('.bk2d');
    var heroEl = root.querySelector('.hero'), petEl = root.querySelector('.pet'), foeEl = root.querySelector('.foe');
    var camIdx = 0;
    function play(el, cls, ms) {
      if (!el) return;
      el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
      setTimeout(function () { el.classList.remove(cls); }, ms);
    }
    function shot(txt, back) {
      var s = document.createElement('div');
      s.className = 'fx'; s.textContent = txt;
      s.style.animation = (back ? 'bk2dShotBack' : 'bk2dShot') + ' .4s linear forwards';
      root.appendChild(s);
      setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 450);
    }
    var inst = {
      is2D: true,
      trigger: function (action, opts) {
        opts = opts || {};
        if (action === 'hero-attack') {
          play(heroEl, 'dash', 700);
          setTimeout(function () { play(foeEl, 'hit', 420); shot(opts.crit ? '💥' : '✨'); }, 300);
          if (opts.petAssist || petEl) play(petEl, 'hop', 620);
        } else if (action === 'enemy-attack') {
          play(foeEl, 'foedash', 740);
          setTimeout(function () { if (opts.shielded) shot('🛡️', true); else play(heroEl, 'hurt', 460); }, 330);
        } else if (action === 'skill') {
          var ic = { fireball: '🔥', breath: '🐉', heal: '💚', smash: '💥', slash: '⚡', timestop: '⏳' }[opts.skill] || '✨';
          shot(ic, opts.skill === 'heal' || opts.skill === 'timestop');
          if (opts.skill === 'fireball' || opts.skill === 'breath') setTimeout(function () { play(foeEl, 'hit', 420); }, 380);
        } else if (action === 'win') {
          foeEl.classList.add('won');
          heroEl.classList.add('cheer'); if (petEl) petEl.classList.add('cheer');
        }
      },
      setBossHpRatio: function () {},
      cycleCamera: function () {
        camIdx = (camIdx + 1) % 3;
        root.classList.toggle('zoom', camIdx === 1);
        root.classList.toggle('flip', camIdx === 2);
      }
    };
    currentBattleScene = inst;
    return inst;
  }

  /* =====================================================================
   * 3D CLAY-VINYL STUDIO MATERIALS & CHIBI SCULPTING HELPERS
   * ===================================================================== */
  function mat(color, opts) {
    opts = opts || {};
    var rough = opts.rough != null ? opts.rough : 0.34;
    var metal = opts.metal != null ? opts.metal : 0.04;
    var clearcoat = opts.clearcoat != null ? opts.clearcoat : 0.48;
    if (THREE.MeshPhysicalMaterial) {
      return new THREE.MeshPhysicalMaterial({
        color: color,
        roughness: rough,
        metalness: metal,
        clearcoat: clearcoat,
        clearcoatRoughness: 0.24,
        transparent: !!(opts.opacity != null && opts.opacity < 1),
        opacity: opts.opacity != null ? opts.opacity : 1,
        emissive: opts.emissive || 0x000000,
        emissiveIntensity: opts.emissiveIntensity != null ? opts.emissiveIntensity : (opts.emissive ? 0.5 : 0)
      });
    }
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: rough,
      metalness: metal,
      transparent: !!(opts.opacity != null && opts.opacity < 1),
      opacity: opts.opacity != null ? opts.opacity : 1,
      emissive: opts.emissive || 0x000000,
      emissiveIntensity: opts.emissiveIntensity != null ? opts.emissiveIntensity : (opts.emissive ? 0.5 : 0)
    });
  }

  function addMesh(parent, geo, material, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, material);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function setupStudioLighting(scene, isBoss) {
    scene.add(new THREE.HemisphereLight(isBoss ? 0xf5d0fe : 0xfff8ff, isBoss ? 0x4c1d95 : 0xc4b5fd, 1.35));
    var key = new THREE.DirectionalLight(isBoss ? 0xfef3c7 : 0xfff7ed, 1.45);
    key.position.set(3.2, 6.8, 5.2);
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    scene.add(key);

    var rim = new THREE.DirectionalLight(isBoss ? 0xe879f9 : 0x93c5fd, 0.72);
    rim.position.set(-4.0, 3.8, -3.2);
    scene.add(rim);
  }

  function configureRenderer(renderer, w, h) {
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    if (THREE.ACESFilmicToneMapping != null) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
    }
  }

  // Expressive Pixar/Clay-3D Chibi Face (warm brown iris + dark pupil + dual catchlights + brows + rosy cheeks + happy smile)
  function addClayFace(headGroup, r, opts) {
    opts = opts || {};
    var skinMat = opts.skinMat || mat(0xffe0c8, { rough: 0.36, clearcoat: 0.35 });
    var irisMat = mat(opts.irisColor || 0x5c341d, { rough: 0.16, clearcoat: 0.9 });
    var pupilMat = mat(0x161122, { rough: 0.1, clearcoat: 1 });
    var shineMat = mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.85 });
    var blushMat = mat(0xff8fab, { opacity: 0.68, rough: 0.55 });
    var browMat = mat(opts.browColor || 0x5c3a21, { rough: 0.45 });
    var zF = r * 0.89;

    // Cute side ears (for human heroes)
    if (!opts.noEars) {
      var earL = addMesh(headGroup, new THREE.SphereGeometry(r * 0.19, 12, 10), skinMat, -r * 0.96, -r * 0.02, 0.02);
      var earR = addMesh(headGroup, new THREE.SphereGeometry(r * 0.19, 12, 10), skinMat, r * 0.96, -r * 0.02, 0.02);
      earL.scale.set(0.55, 0.85, 0.7);
      earR.scale.set(0.55, 0.85, 0.7);
    }

    // Tiny button nose
    if (!opts.noNose) {
      var nose = addMesh(headGroup, new THREE.SphereGeometry(r * 0.085, 10, 10), opts.noseMat || skinMat, 0, -r * 0.06, zF + r * 0.07);
      nose.scale.set(1.15, 0.85, 0.85);
    }

    // Big layered chibi eyes
    [-1, 1].forEach(function (side) {
      var ex = side * r * 0.35;
      var white = addMesh(headGroup, new THREE.SphereGeometry(r * 0.19, 14, 14), mat(0xffffff, { rough: 0.2 }), ex, r * 0.04, zF - r * 0.01);
      white.scale.set(0.95, 1.12, 0.45);
      var iris = addMesh(headGroup, new THREE.SphereGeometry(r * 0.155, 14, 14), irisMat, ex, r * 0.04, zF + r * 0.025);
      iris.scale.set(0.92, 1.12, 0.48);
      var pupil = addMesh(headGroup, new THREE.SphereGeometry(r * 0.105, 12, 12), pupilMat, ex, r * 0.04, zF + r * 0.055);
      pupil.scale.set(0.9, 1.1, 0.45);
      addMesh(headGroup, new THREE.SphereGeometry(r * 0.055, 8, 8), shineMat, ex + r * 0.055, r * 0.11, zF + r * 0.09);
      addMesh(headGroup, new THREE.SphereGeometry(r * 0.028, 8, 8), shineMat, ex - r * 0.045, -r * 0.02, zF + r * 0.085);

      // Expressive eyebrow
      var brow = addMesh(headGroup, new THREE.BoxGeometry(r * 0.22, r * 0.045, r * 0.05), browMat, ex, r * 0.28, zF - r * 0.01, 0, 0, -side * 0.12);
      brow.scale.set(1, 1, 0.7);
    });

    // Rosy cheeks
    var bL = addMesh(headGroup, new THREE.SphereGeometry(r * 0.13, 10, 10), blushMat, -r * 0.56, -r * 0.13, zF - r * 0.08);
    var bR = addMesh(headGroup, new THREE.SphereGeometry(r * 0.13, 10, 10), blushMat, r * 0.56, -r * 0.13, zF - r * 0.08);
    bL.scale.set(1.25, 0.68, 0.42);
    bR.scale.set(1.25, 0.68, 0.42);

    // Cheerful open chibi mouth
    var mouth = addMesh(headGroup, new THREE.SphereGeometry(r * 0.12, 12, 10), mat(0xe15b64, { rough: 0.4 }), 0, -r * 0.2, zF + r * 0.01);
    mouth.scale.set(1.15, 0.72, 0.35);
  }

  // Sculpted Chibi Spiky / Fluffy Hair Tufts (replaces bald sphere caps!)
  function addClayHair(headGroup, r, hairColor, style) {
    var hMat = mat(hairColor, { rough: 0.42, clearcoat: 0.32 });
    // Full back & crown hair volume
    var back = addMesh(headGroup, new THREE.SphereGeometry(r * 1.07, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.65), hMat, 0, r * 0.05, -r * 0.05);
    back.rotation.x = -0.24;

    // Front bangs (5 sculpted locks across forehead, matching apprentice.jpg!)
    var bangs = [
      [-0.46, 0.34, 0.74, 0.28, -0.35],
      [-0.22, 0.42, 0.84, 0.22, -0.15],
      [0.04, 0.44, 0.86, 0.2, 0.08],
      [0.27, 0.4, 0.82, 0.24, 0.22],
      [0.48, 0.32, 0.72, 0.28, 0.38]
    ];
    bangs.forEach(function (b) {
      var tuft = addMesh(headGroup, new THREE.ConeGeometry(r * 0.19, r * 0.44, 10), hMat, r * b[0], r * b[1], r * b[2], Math.PI * 0.82 + b[3], 0, b[4]);
      tuft.scale.set(1.1, 1, 0.62);
    });

    // Sideburn locks framing cheeks
    [-1, 1].forEach(function (s) {
      var sb = addMesh(headGroup, new THREE.ConeGeometry(r * 0.15, r * 0.38, 8), hMat, s * r * 0.82, r * 0.12, r * 0.42, Math.PI * 0.92, 0, s * 0.18);
      sb.scale.set(0.8, 1, 0.65);
    });

    // Top cowlick / spiky crown tufts when no full hat covers top
    if (style === 'spiky' || style === 'open') {
      addMesh(headGroup, new THREE.ConeGeometry(r * 0.2, r * 0.42, 10), hMat, -r * 0.16, r * 1.02, r * 0.06, -0.25, 0, 0.42);
      addMesh(headGroup, new THREE.ConeGeometry(r * 0.17, r * 0.38, 10), hMat, r * 0.18, r * 1.04, -r * 0.04, -0.35, 0, -0.38);
      addMesh(headGroup, new THREE.ConeGeometry(r * 0.16, r * 0.34, 10), hMat, 0, r * 0.98, r * 0.32, 0.35, 0, 0.12);
    }
  }

  function addStar3D(parent, radius, thickness, material, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    for (var i = 0; i < 5; i++) {
      var a = (i / 5) * Math.PI * 2;
      var spike = addMesh(g, new THREE.ConeGeometry(radius * 0.38, radius, 6), material, Math.sin(a) * radius * 0.38, Math.cos(a) * radius * 0.38, 0, 0, 0, -a);
      spike.scale.set(1, 1, thickness || 0.45);
    }
    addMesh(g, new THREE.SphereGeometry(radius * 0.42, 10, 10), material, 0, 0, 0).scale.set(1, 1, thickness || 0.5);
    parent.add(g);
    return g;
  }

  /* =====================================================================
   * ALL 13 PLAYABLE 3D HERO CLASSES (FAITHFUL TO ORIGINAL CLAY-3D ART!)
   * ===================================================================== */
  var CLASS_CFG = {
    apprentice:  { tunic: 0xe6d5b8, sleeve: 0xefe2cc, belt: 0x7c4d2b, trim: 0xd97706, boot: 0x854d0e, hair: 0x8d5b3c, weapon: 'wood-sword', hat: 'none', backpack: true, ranged: false, atkStyle: 'slash', atkCol: 0xfbbf24 },
    sword:       { tunic: 0xbba8e8, sleeve: 0xd8ccfa, belt: 0x94a3b8, trim: 0xe2e8f0, boot: 0xa78bfa, hair: 0x9c7a5b, weapon: 'sword', shield: 'round-lavender', hat: 'lavender-helm', cape: 0xe9d5ff, ranged: false, atkStyle: 'slash', atkCol: 0xc084fc },
    mage:        { tunic: 0xa78bfa, sleeve: 0xb794f4, belt: 0xfde047, trim: 0xfef08a, boot: 0x78482a, hair: 0x8d6245, weapon: 'star-wand', hat: 'wizard-star', collar: 0xfef3c7, ranged: true, atkStyle: 'star', projColor: 0xfacc15 },
    cleric:      { tunic: 0xfafaf5, sleeve: 0xd1fae5, belt: 0xfbbf24, trim: 0xa7f3d0, boot: 0xcbd5c0, hair: 0xe7dcc6, weapon: 'heart-scepter', hat: 'cleric-cap', collar: 0xb8e0d2, ranged: true, atkStyle: 'holy', projColor: 0x6ee7b7 },
    knight:      { tunic: 0x93c5fd, sleeve: 0xbfdbfe, belt: 0xf8fafc, trim: 0xf8fafc, boot: 0x93c5fd, hair: 0x5c3a21, weapon: 'striped-lance', shield: 'kite-blue', hat: 'plume-helm', ranged: false, atkStyle: 'charge', atkCol: 0x60a5fa },
    blademaster: { tunic: 0x5b21b6, sleeve: 0x7c3aed, belt: 0x38bdf8, trim: 0xc4b5fd, boot: 0x312e81, hair: 0x2e1f3d, weapon: 'twin-katana', hat: 'headband-violet', cape: 0x8b5cf6, ranged: false, atkStyle: 'twin-slash', atkCol: 0xa855f7 },
    berserker:   { tunic: 0x5da399, sleeve: 0xd6bfa3, belt: 0x78350f, trim: 0xfef3c7, boot: 0xb59e7a, hair: 0x8c4a27, weapon: 'double-axe', hat: 'viking-horns', cape: 0xea580c, collar: 0xfaf5eb, flames: true, ranged: false, atkStyle: 'smash', atkCol: 0xf97316 },
    archmage:    { tunic: 0x7e22ce, sleeve: 0x9333ea, belt: 0xfbbf24, trim: 0xfde047, boot: 0x581c87, hair: 0x4a2e1b, weapon: 'tome', hat: 'grand-wizard', collar: 0x6b21a8, runeRing: true, ranged: true, atkStyle: 'arcane', projColor: 0xc084fc },
    starsage:    { tunic: 0x3730a3, sleeve: 0x4338ca, belt: 0xfbbf24, trim: 0xc4b5fd, boot: 0xa16207, hair: 0x523422, weapon: 'moon-staff', hat: 'indigo-wizard', cape: 0x312e81, stars: true, ranged: true, atkStyle: 'star', projColor: 0xfde047 },
    saint:       { tunic: 0xfffbeb, sleeve: 0xfef9c3, belt: 0xd97706, trim: 0xfbbf24, boot: 0xb45309, hair: 0xb88b64, weapon: 'holy-book', hat: 'halo', wings: 0xffffff, ranged: true, atkStyle: 'holy', projColor: 0xfde047 },
    druid:       { tunic: 0x22c55e, sleeve: 0xfef9c3, belt: 0x854d0e, trim: 0xa3e635, boot: 0x65a30d, hair: 0x6b4226, weapon: 'vine-staff', hat: 'antlers', cape: 0x15803d, collar: 0xbbf7d0, ranged: true, atkStyle: 'nature', projColor: 0x4ade80 },
    dragonrider: { tunic: 0x5eead4, sleeve: 0x99f6e4, belt: 0xf97316, trim: 0xfdba74, boot: 0x0d9488, hair: 0x5c3a21, weapon: 'coral-spear', hat: 'dragon-helm', mount: true, ranged: false, atkStyle: 'dragon', atkCol: 0xf97316 },
    paladin:     { tunic: 0xfef08a, sleeve: 0xffffff, belt: 0xf59e0b, trim: 0xfacc15, boot: 0xeab308, hair: 0xd99b4e, weapon: 'sun-sword', shield: 'sun-tower', hat: 'paladin-helm', cape: 0xf59e0b, ranged: false, atkStyle: 'holy-slash', atkCol: 0xfacc15 }
  };

  function buildWeapon(kind, armGroup) {
    var wood = mat(0x9a5b2c, { rough: 0.45 });
    var steel = mat(0xe2e8f0, { metal: 0.72, rough: 0.2, clearcoat: 0.85 });
    var gold = mat(0xfbbf24, { metal: 0.6, rough: 0.22, clearcoat: 0.85 });
    var w = new THREE.Group();
    w.position.set(0, -0.32, 0.16);
    w.rotation.x = Math.PI * 0.34;

    if (kind === 'wood-sword') {
      addMesh(w, new THREE.CylinderGeometry(0.042, 0.042, 0.22, 10), mat(0x6b3e1e), 0, 0, 0);
      addMesh(w, new THREE.BoxGeometry(0.24, 0.065, 0.085), mat(0x8c5327), 0, 0.12, 0);
      addMesh(w, new THREE.BoxGeometry(0.11, 0.68, 0.048), mat(0xb87a44, { clearcoat: 0.4 }), 0, 0.48, 0);
      addMesh(w, new THREE.ConeGeometry(0.072, 0.14, 4), mat(0xb87a44), 0, 0.88, 0, 0, Math.PI / 4, 0);
    } else if (kind === 'sword' || kind === 'sun-sword' || kind === 'twin-katana') {
      var bladeMat = kind === 'sun-sword'
        ? mat(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.5, metal: 0.5 })
        : (kind === 'twin-katana' ? mat(0xddd6fe, { emissive: 0x8b5cf6, emissiveIntensity: 0.45, metal: 0.7 }) : steel);
      var guardMat = kind === 'sword' ? mat(0xc4b5fd, { metal: 0.4 }) : gold;
      addMesh(w, new THREE.CylinderGeometry(0.04, 0.045, 0.24, 10), guardMat, 0, 0, 0);
      addMesh(w, new THREE.BoxGeometry(0.28, 0.075, 0.095), guardMat, 0, 0.13, 0);
      addMesh(w, new THREE.BoxGeometry(0.1, 0.82, 0.04), bladeMat, 0, 0.56, 0);
      addMesh(w, new THREE.ConeGeometry(0.07, 0.16, 4), bladeMat, 0, 1.04, 0, 0, Math.PI / 4, 0);
    } else if (kind === 'double-axe') {
      addMesh(w, new THREE.CylinderGeometry(0.045, 0.048, 1.08, 10), wood, 0, 0.42, 0);
      addMesh(w, new THREE.CylinderGeometry(0.075, 0.075, 0.24, 10), steel, 0, 0.76, 0);
      [-1, 1].forEach(function (s) {
        var b = addMesh(w, new THREE.CylinderGeometry(0.22, 0.26, 0.055, 12, 1, false, 0, Math.PI), steel, s * 0.14, 0.76, 0, Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
        b.scale.set(1, 1, 1.15);
      });
    } else if (kind === 'striped-lance') {
      addMesh(w, new THREE.CylinderGeometry(0.038, 0.038, 0.35, 10), mat(0x93c5fd), 0, 0.08, 0);
      addMesh(w, new THREE.SphereGeometry(0.11, 12, 10), mat(0xf8fafc), 0, 0.24, 0);
      addMesh(w, new THREE.ConeGeometry(0.13, 0.88, 14), mat(0x93c5fd, { clearcoat: 0.6 }), 0, 0.7, 0);
      addMesh(w, new THREE.TorusGeometry(0.095, 0.025, 8, 16), mat(0xf8fafc), 0, 0.52, 0, Math.PI / 2, 0, 0);
      addMesh(w, new THREE.TorusGeometry(0.068, 0.022, 8, 16), mat(0xf8fafc), 0, 0.76, 0, Math.PI / 2, 0, 0);
    } else if (kind === 'coral-spear') {
      addMesh(w, new THREE.CylinderGeometry(0.04, 0.04, 1.15, 10), mat(0xf97316), 0, 0.45, 0);
      addMesh(w, new THREE.SphereGeometry(0.068, 10, 10), mat(0x5eead4), 0, 1.0, 0);
      addMesh(w, new THREE.ConeGeometry(0.1, 0.28, 8), mat(0xfdba74, { emissive: 0xf97316, emissiveIntensity: 0.35 }), 0, 1.18, 0);
    } else if (kind === 'star-wand') {
      addMesh(w, new THREE.CylinderGeometry(0.035, 0.04, 0.62, 10), wood, 0, 0.24, 0);
      addStar3D(w, 0.22, 0.45, mat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.85 }), 0, 0.62, 0);
    } else if (kind === 'heart-scepter') {
      addMesh(w, new THREE.CylinderGeometry(0.036, 0.042, 1.05, 10), gold, 0, 0.42, 0);
      var hMat = mat(0xfef08a, { emissive: 0xfbbf24, emissiveIntensity: 0.65 });
      addMesh(w, new THREE.SphereGeometry(0.11, 12, 12), hMat, -0.065, 1.0, 0);
      addMesh(w, new THREE.SphereGeometry(0.11, 12, 12), hMat, 0.065, 1.0, 0);
      addMesh(w, new THREE.ConeGeometry(0.15, 0.2, 12), hMat, 0, 0.9, 0, Math.PI, 0, 0);
    } else if (kind === 'moon-staff') {
      addMesh(w, new THREE.CylinderGeometry(0.04, 0.045, 1.12, 10), wood, 0, 0.44, 0);
      addMesh(w, new THREE.TorusGeometry(0.16, 0.04, 10, 20, Math.PI * 1.45), gold, 0, 1.08, 0, 0, 0, 0.6);
      addStar3D(w, 0.11, 0.45, mat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.9 }), 0.04, 1.08, 0);
    } else if (kind === 'tome' || kind === 'holy-book') {
      w.rotation.x = 0.15;
      var cov = kind === 'holy-book' ? 0x92400e : 0xa855f7;
      var bGrp = new THREE.Group();
      bGrp.position.set(0.06, 0.22, 0.12);
      addMesh(bGrp, new THREE.BoxGeometry(0.32, 0.38, 0.09), mat(cov, { clearcoat: 0.6 }), 0, 0, 0, -0.35, 0.2, 0);
      addMesh(bGrp, new THREE.BoxGeometry(0.28, 0.34, 0.07), mat(0xfef9c3), 0.01, 0, 0.02, -0.35, 0.2, 0);
      addStar3D(bGrp, 0.09, 0.4, gold, 0, 0.02, 0.065);
      w.add(bGrp);
    } else {
      // vine-staff
      addMesh(w, new THREE.CylinderGeometry(0.042, 0.052, 1.12, 10), wood, 0, 0.44, 0);
      addMesh(w, new THREE.TorusGeometry(0.15, 0.035, 8, 18, Math.PI * 1.6), wood, 0, 1.06, 0);
      addMesh(w, new THREE.OctahedronGeometry(0.12, 0), mat(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.85 }), 0, 1.06, 0);
    }
    armGroup.add(w);
    return w;
  }

  function createHero(classId, isLegend) {
    var cfg = CLASS_CFG[classId] || CLASS_CFG.apprentice;
    var root = new THREE.Group();
    var bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Cream-sage Chibi Dragon Mount for Dragon Rider (matching dragonrider.jpg!)
    var mountGroup = null;
    if (cfg.mount) {
      mountGroup = new THREE.Group();
      var mMat = mat(0xd8e2c5, { clearcoat: 0.45, rough: 0.35 });
      var spineMat = mat(0x6ee7b7, { clearcoat: 0.5 });
      var wingCoral = mat(0xfdba74, { clearcoat: 0.4 });
      addMesh(mountGroup, new THREE.SphereGeometry(0.46, 18, 16), mMat, 0, 0.42, -0.04).scale.set(0.95, 0.78, 1.35);
      var dHead = new THREE.Group();
      dHead.position.set(0, 0.74, 0.54);
      addMesh(dHead, new THREE.SphereGeometry(0.32, 16, 16), mMat, 0, 0, 0).scale.set(1.08, 0.95, 1.12);
      addMesh(dHead, new THREE.SphereGeometry(0.2, 12, 12), mMat, 0, -0.06, 0.22).scale.set(1.15, 0.75, 0.95);
      addClayFace(dHead, 0.29, { noEars: true, noNose: true });
      addMesh(dHead, new THREE.ConeGeometry(0.065, 0.2, 8), mat(0xfef3c7), -0.15, 0.28, -0.02, -0.2, 0, 0.25);
      addMesh(dHead, new THREE.ConeGeometry(0.065, 0.2, 8), mat(0xfef3c7), 0.15, 0.28, -0.02, -0.2, 0, -0.25);
      addMesh(dHead, new THREE.ConeGeometry(0.05, 0.14, 6), spineMat, 0, 0.3, 0.04);
      mountGroup.add(dHead);

      var wL = addMesh(mountGroup, new THREE.BoxGeometry(0.54, 0.045, 0.34), wingCoral, -0.54, 0.62, -0.06, 0, 0, 0.32);
      var wR = addMesh(mountGroup, new THREE.BoxGeometry(0.54, 0.045, 0.34), wingCoral, 0.54, 0.62, -0.06, 0, 0, -0.32);
      mountGroup.userData = { wL: wL, wR: wR };
      [[-0.24, 0.3], [0.24, 0.3], [-0.24, -0.3], [0.24, -0.3]].forEach(function (p) {
        addMesh(mountGroup, new THREE.CylinderGeometry(0.11, 0.12, 0.34, 12), mMat, p[0], 0.17, p[1]);
      });
      addMesh(mountGroup, new THREE.ConeGeometry(0.14, 0.58, 10), mMat, 0, 0.44, -0.76, -Math.PI * 0.42, 0, 0);
      addMesh(mountGroup, new THREE.SphereGeometry(0.09, 8, 8), spineMat, 0, 0.5, -1.04);
      root.add(mountGroup);
      bodyPivot.position.y = 0.54;
    }

    var skinMat = mat(0xffe0c8, { rough: 0.36, clearcoat: 0.32 });
    var tunicMat = mat(cfg.tunic, { clearcoat: 0.48 });
    var sleeveMat = mat(cfg.sleeve || cfg.tunic, { clearcoat: 0.45 });
    var beltMat = mat(cfg.belt || 0x7c4d2b, { rough: 0.42 });
    var trimMat = mat(cfg.trim, { metal: 0.35, clearcoat: 0.72 });
    var bootMat = mat(cfg.boot || 0x7c4d2b, { rough: 0.42, clearcoat: 0.35 });

    // Chibi Legs + Cuffed Boots
    var legL = new THREE.Group(); legL.position.set(-0.17, 0.38, 0);
    var legR = new THREE.Group(); legR.position.set(0.17, 0.38, 0);
    [legL, legR].forEach(function (lg) {
      addMesh(lg, new THREE.CylinderGeometry(0.1, 0.095, 0.24, 12), skinMat, 0, -0.09, 0);
      addMesh(lg, new THREE.TorusGeometry(0.11, 0.032, 8, 16), bootMat, 0, -0.2, 0, Math.PI / 2, 0, 0);
      addMesh(lg, new THREE.SphereGeometry(0.13, 14, 12), bootMat, 0, -0.3, 0.045).scale.set(1.02, 0.8, 1.35);
      bodyPivot.add(lg);
    });

    // Sculpted Chibi Tunic / Armor Torso + Belt & Buckle + Collar
    var torso = addMesh(bodyPivot, new THREE.CylinderGeometry(0.26, 0.35, 0.58, 18), tunicMat, 0, 0.63, 0);
    addMesh(bodyPivot, new THREE.TorusGeometry(0.315, 0.045, 8, 22), beltMat, 0, 0.48, 0, Math.PI / 2, 0, 0);
    addMesh(bodyPivot, new THREE.BoxGeometry(0.11, 0.095, 0.05), mat(0xfbbf24, { metal: 0.65 }), 0, 0.48, 0.31);
    if (cfg.collar) {
      addMesh(bodyPivot, new THREE.TorusGeometry(0.25, 0.065, 10, 20), mat(cfg.collar, { rough: 0.45 }), 0, 0.88, 0, Math.PI / 2, 0, 0);
    }

    // Adventurer Backpack (matching apprentice.jpg!)
    if (cfg.backpack) {
      var bpMat = mat(0x9a653c, { rough: 0.45 });
      addMesh(bodyPivot, new THREE.BoxGeometry(0.38, 0.4, 0.22), bpMat, 0, 0.65, -0.29);
      addMesh(bodyPivot, new THREE.CylinderGeometry(0.11, 0.11, 0.36, 12), mat(0x7c4d2b), 0, 0.84, -0.29, 0, 0, Math.PI / 2);
      addMesh(bodyPivot, new THREE.BoxGeometry(0.06, 0.12, 0.04), mat(0xfbbf24, { metal: 0.6 }), 0, 0.66, -0.41);
    }

    // Optional Flowing Cape, Berserker Flame Aura, or Feathered Angel Wings
    if (cfg.cape) {
      addMesh(bodyPivot, new THREE.CylinderGeometry(0.28, 0.44, 0.64, 14, 1, false, Math.PI * 0.65, Math.PI * 0.7), mat(cfg.cape, { rough: 0.45 }), 0, 0.58, -0.06);
    }
    if (cfg.flames) {
      var flGrp = new THREE.Group();
      [-0.32, 0, 0.32].forEach(function (fx, fi) {
        addMesh(flGrp, new THREE.ConeGeometry(0.16, 0.62 + (fi === 1 ? 0.22 : 0), 8), mat(0xf97316, { opacity: 0.75, emissive: 0xfb923c, emissiveIntensity: 0.75 }), fx, 0.86, -0.34, -0.15, 0, fx * -0.35);
      });
      bodyPivot.add(flGrp);
    }
    var wingL = null, wingR = null;
    if (cfg.wings) {
      var wMat = mat(0xffffff, { emissive: 0xfef9c3, emissiveIntensity: 0.22, clearcoat: 0.7 });
      wingL = new THREE.Group(); wingL.position.set(-0.24, 0.78, -0.22);
      wingR = new THREE.Group(); wingR.position.set(0.24, 0.78, -0.22);
      for (var wi = 0; wi < 3; wi++) {
        addMesh(wingL, new THREE.SphereGeometry(0.18 - wi * 0.02, 10, 10), wMat, -0.18 - wi * 0.1, 0.08 - wi * 0.09, 0, 0, 0, 0.25).scale.set(1.45, 0.5, 0.28);
        addMesh(wingR, new THREE.SphereGeometry(0.18 - wi * 0.02, 10, 10), wMat, 0.18 + wi * 0.1, 0.08 - wi * 0.09, 0, 0, 0, -0.25).scale.set(1.45, 0.5, 0.28);
      }
      bodyPivot.add(wingL);
      bodyPivot.add(wingR);
    }

    // Big Expressive Chibi Head + Sculpted Hair Tufts + Class Headgear
    var head = new THREE.Group();
    head.position.set(0, 1.25, 0);
    var headR = 0.39;
    var skull = addMesh(head, new THREE.SphereGeometry(headR, 22, 20), skinMat, 0, 0, 0);
    skull.scale.set(1.06, 0.98, 1.0);
    addClayFace(head, headR, { skinMat: skinMat, browColor: cfg.hair });

    var openTop = (cfg.hat === 'none' || cfg.hat === 'halo' || cfg.hat === 'antlers' || cfg.hat === 'headband-violet');
    addClayHair(head, headR, cfg.hair, openTop ? 'spiky' : 'bangs');

    if (cfg.hat === 'headband-violet') {
      addMesh(head, new THREE.TorusGeometry(headR * 1.04, 0.048, 8, 24), mat(0x7c3aed), 0, 0.15, 0, Math.PI / 2, 0, 0);
    } else if (cfg.hat === 'wizard-star' || cfg.hat === 'grand-wizard' || cfg.hat === 'indigo-wizard') {
      var hCol = cfg.hat === 'indigo-wizard' ? 0x3730a3 : (cfg.hat === 'grand-wizard' ? 0x6b21a8 : 0xa78bfa);
      var hMat = mat(hCol, { clearcoat: 0.45 });
      var brim = addMesh(head, new THREE.CylinderGeometry(0.64, 0.68, 0.055, 24), hMat, 0, 0.25, 0);
      brim.rotation.x = -0.1;
      addMesh(head, new THREE.ConeGeometry(0.39, 0.64, 20), hMat, 0, 0.56, -0.04, -0.18, 0, 0.06);
      addMesh(head, new THREE.ConeGeometry(0.14, 0.26, 12), hMat, 0.08, 0.88, -0.18, -0.75, 0, 0.35);
      addMesh(head, new THREE.TorusGeometry(0.36, 0.042, 8, 20), mat(0xfde047, { metal: 0.5 }), 0, 0.3, -0.01, Math.PI / 2 - 0.1, 0, 0);
      addStar3D(head, 0.08, 0.4, mat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.7 }), -0.16, 0.52, 0.25);
      addStar3D(head, 0.065, 0.4, mat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.7 }), 0.17, 0.62, 0.19);
    } else if (cfg.hat === 'lavender-helm' || cfg.hat === 'plume-helm' || cfg.hat === 'paladin-helm' || cfg.hat === 'dragon-helm') {
      var helmCol = cfg.hat === 'lavender-helm' ? 0xc4b5fd : (cfg.hat === 'paladin-helm' ? 0xfef08a : (cfg.hat === 'dragon-helm' ? 0x5eead4 : 0x93c5fd));
      var hm = mat(helmCol, { metal: 0.35, rough: 0.25, clearcoat: 0.8 });
      addMesh(head, new THREE.SphereGeometry(headR * 1.11, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), hm, 0, 0.06, -0.01).rotation.x = -0.12;
      // Cheek guards
      addMesh(head, new THREE.BoxGeometry(0.08, 0.28, 0.22), hm, -0.41, -0.02, 0.08);
      addMesh(head, new THREE.BoxGeometry(0.08, 0.28, 0.22), hm, 0.41, -0.02, 0.08);
      // Visor ridge
      addMesh(head, new THREE.TorusGeometry(headR * 1.06, 0.042, 8, 20, Math.PI), trimMat, 0, 0.2, 0.05, -0.2, 0, 0);
      if (cfg.hat === 'plume-helm' || cfg.hat === 'paladin-helm') {
        addMesh(head, new THREE.SphereGeometry(0.16, 12, 10), mat(0xf9a8d4), 0, 0.54, -0.06).scale.set(0.55, 1.1, 1.45);
      } else if (cfg.hat === 'dragon-helm') {
        addMesh(head, new THREE.BoxGeometry(0.08, 0.22, 0.36), mat(0xfb923c), 0, 0.5, -0.02);
      }
    } else if (cfg.hat === 'viking-horns') {
      var vMat = mat(0xa8a29e, { metal: 0.55, rough: 0.3 });
      addMesh(head, new THREE.SphereGeometry(headR * 1.1, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), vMat, 0, 0.06, 0);
      addMesh(head, new THREE.TorusGeometry(headR * 1.06, 0.045, 8, 22), vMat, 0, 0.16, 0, Math.PI / 2, 0, 0);
      var hornMat = mat(0xfef3c7, { rough: 0.3, clearcoat: 0.6 });
      addMesh(head, new THREE.ConeGeometry(0.1, 0.38, 12), hornMat, -0.44, 0.38, 0, 0, 0, 0.42);
      addMesh(head, new THREE.ConeGeometry(0.1, 0.38, 12), hornMat, 0.44, 0.38, 0, 0, 0, -0.42);
    } else if (cfg.hat === 'halo') {
      addMesh(head, new THREE.TorusGeometry(0.29, 0.042, 10, 26), mat(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 0.9 }), 0, 0.56, 0, Math.PI / 2, 0, 0);
    } else if (cfg.hat === 'antlers') {
      var antMat = mat(0x92400e);
      [-1, 1].forEach(function (s) {
        addMesh(head, new THREE.CylinderGeometry(0.035, 0.048, 0.36, 8), antMat, s * 0.28, 0.48, 0, 0, 0, -s * 0.36);
        addMesh(head, new THREE.CylinderGeometry(0.025, 0.032, 0.18, 8), antMat, s * 0.4, 0.54, 0, 0, 0, -s * 0.85);
        addMesh(head, new THREE.SphereGeometry(0.075, 8, 8), mat(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.5 }), s * 0.38, 0.64, 0);
      });
    } else if (cfg.hat === 'cleric-cap') {
      addMesh(head, new THREE.SphereGeometry(headR * 1.09, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(0xfafaf5), 0, 0.08, -0.02).rotation.x = -0.18;
      addMesh(head, new THREE.TorusGeometry(headR * 1.05, 0.038, 8, 22), mat(0xa7f3d0), 0, 0.18, -0.02, Math.PI / 2 - 0.18, 0, 0);
    }
    bodyPivot.add(head);

    // Articulated Sleeved Chibi Arms + Hands + Weapon + Shield
    var armR = new THREE.Group(); armR.position.set(0.37, 0.82, 0);
    var armL = new THREE.Group(); armL.position.set(-0.37, 0.82, 0);
    [armR, armL].forEach(function (a) {
      addMesh(a, new THREE.SphereGeometry(0.115, 12, 10), sleeveMat, 0, -0.04, 0);
      addMesh(a, new THREE.CylinderGeometry(0.1, 0.09, 0.24, 12), sleeveMat, 0, -0.15, 0);
      addMesh(a, new THREE.SphereGeometry(0.095, 12, 10), skinMat, 0, -0.32, 0.02);
      bodyPivot.add(a);
    });

    buildWeapon(cfg.weapon, armR);
    if (cfg.weapon === 'twin-katana') {
      buildWeapon('twin-katana', armL);
    } else if (cfg.shield) {
      if (cfg.shield === 'round-lavender') {
        var rsh = addMesh(armL, new THREE.CylinderGeometry(0.26, 0.26, 0.06, 20), mat(0xc4b5fd, { clearcoat: 0.7 }), -0.1, -0.26, 0.16, 0, 0, Math.PI / 2);
        rsh.rotation.y = 0.35;
        addMesh(armL, new THREE.TorusGeometry(0.25, 0.032, 8, 20), mat(0xe2e8f0, { metal: 0.6 }), -0.12, -0.26, 0.17, 0, Math.PI / 2 - 0.35, 0);
      } else {
        var shCol = cfg.shield === 'sun-tower' ? 0xffffff : 0x93c5fd;
        var shTrim = cfg.shield === 'sun-tower' ? 0xfacc15 : 0xf8fafc;
        addMesh(armL, new THREE.BoxGeometry(0.09, 0.5, 0.38), mat(shCol, { clearcoat: 0.8 }), -0.1, -0.26, 0.16);
        addMesh(armL, new THREE.BoxGeometry(0.11, 0.54, 0.42), mat(shTrim, { metal: 0.35, opacity: 0.35 }), -0.095, -0.26, 0.16);
        if (cfg.shield === 'sun-tower') addStar3D(armL, 0.11, 0.4, mat(0xfacc15, { emissive: 0xf59e0b, emissiveIntensity: 0.6 }), -0.155, -0.25, 0.16);
      }
    }

    // Legend Lv20+ / Archmage / StarSage Orbiting Aura Ring & Gems
    var auraGroup = null;
    if (isLegend || cfg.stars || cfg.runeRing) {
      auraGroup = new THREE.Group();
      auraGroup.position.y = 0.75;
      var ringCol = isLegend ? 0xfacc15 : (cfg.runeRing ? 0xfde047 : 0x93c5fd);
      addMesh(auraGroup, new THREE.TorusGeometry(0.76, 0.026, 8, 36), mat(ringCol, { emissive: ringCol, emissiveIntensity: 0.85 }), 0, -0.7, 0, Math.PI / 2, 0, 0);
      for (var k = 0; k < 4; k++) {
        var ang = (k / 4) * Math.PI * 2;
        addStar3D(auraGroup, 0.085, 0.45, mat(ringCol, { emissive: ringCol, emissiveIntensity: 0.9 }), Math.cos(ang) * 0.76, Math.sin(k) * 0.18, Math.sin(ang) * 0.76);
      }
      if (isLegend) {
        addMesh(head, new THREE.CylinderGeometry(0.18, 0.14, 0.14, 7), mat(0xfacc15, { metal: 0.7, emissive: 0xf59e0b, emissiveIntensity: 0.4 }), 0, 0.56, 0);
      }
      root.add(auraGroup);
    }

    root.userData = {
      kind: 'hero',
      classId: classId,
      ranged: !!cfg.ranged,
      atkStyle: cfg.atkStyle || (cfg.ranged ? 'arcane' : 'slash'),
      atkCol: cfg.atkCol || cfg.projColor || 0xfacc15,
      projColor: cfg.projColor || cfg.atkCol || 0x38bdf8,
      bodyPivot: bodyPivot,
      head: head,
      armR: armR,
      armL: armL,
      legL: legL,
      legR: legR,
      wingL: wingL,
      wingR: wingR,
      mountGroup: mountGroup,
      auraGroup: auraGroup,
      torso: torso
    };
    return root;
  }

  /* =====================================================================
   * ALL 3 PET SPECIES × 3 STAGES (MATCHING pet_egg / dragon / bird / cat!)
   * ===================================================================== */
  function createPet(species, stage) {
    var root = new THREE.Group();

    if (stage === 0) {
      // Stage 0: Pastel Multi-Color Spotted Mystery Egg + Glowing Crack & Sparkles (matching pet_egg.jpg!)
      var eggGrp = new THREE.Group();
      eggGrp.position.y = 0.38;
      var shell = addMesh(eggGrp, new THREE.SphereGeometry(0.34, 22, 20), mat(0xf7f1de, { clearcoat: 0.85, rough: 0.2 }), 0, 0, 0);
      shell.scale.set(0.88, 1.16, 0.88);
      var spotData = [
        [0xf9a8d4, 0.22, 0.05, 0.2, 0.085],
        [0x86efac, -0.19, 0.12, 0.21, 0.075],
        [0x7dd3fc, 0.02, -0.12, 0.28, 0.08],
        [0xfde047, -0.22, -0.08, 0.18, 0.065],
        [0xf9a8d4, -0.08, 0.24, -0.18, 0.075],
        [0x86efac, 0.2, -0.05, -0.2, 0.08],
        [0x7dd3fc, -0.24, 0.04, -0.14, 0.07],
        [0xfde047, 0.14, 0.22, 0.15, 0.06]
      ];
      spotData.forEach(function (sp) {
        var d = addMesh(eggGrp, new THREE.SphereGeometry(sp[4], 10, 10), mat(sp[0], { rough: 0.3, clearcoat: 0.7 }), sp[1], sp[2], sp[3]);
        d.scale.set(1.1, 1.25, 0.45);
      });
      // Glowing hatching star-crack near upper right
      addStar3D(eggGrp, 0.095, 0.35, mat(0xfef9c3, { emissive: 0xfde047, emissiveIntensity: 1.0 }), 0.08, 0.25, 0.21);
      root.add(eggGrp);
      root.userData = { kind: 'pet', species: species, stage: 0, body: eggGrp };
      return root;
    }

    var WILD_PALS = {
      slime: ['🟢', 0x34d399], fox: ['🦊', 0xf97316], owl: ['🦉', 0xa78bfa], wolf: ['🐺', 0x38bdf8],
      beetle: ['🪲', 0xa855f7],
      ghost: ['👻', 0xc084fc], crab: ['🦀', 0xfb7185], snail: ['🐌', 0xfbbf24], poo: ['💩', 0xf59e0b],
      bug: ['🐛', 0x4ade80], snake: ['🐍', 0x10b981], scorpion: ['🦂', 0xf43f5e]
    };
    var body = new THREE.Group();
    root.add(body);
    var sc = stage >= 3 ? 1.32 : (stage === 2 ? 1.18 : 0.94);
    body.scale.setScalar(sc);
    var wingL = null, wingR = null;

    if (WILD_PALS[species]) {
      var wp = WILD_PALS[species];
      var wildMesh = createEnemy(wp[0], false, 'P1');
      var wSc = stage >= 3 ? 0.86 : (stage === 2 ? 0.74 : 0.58);
      wildMesh.scale.setScalar(wSc / sc);
      body.add(wildMesh);
      if (wildMesh.userData) {
        wingL = wildMesh.userData.wingL || null;
        wingR = wildMesh.userData.wingR || null;
      }
      // Friendly Tamed Star-Crest & Evolution Halo
      var crestMat = mat(0xfde047, { emissive: wp[1], emissiveIntensity: 0.75 });
      addStar3D(body, 0.085, 0.36, crestMat, 0, 0.78, 0.06);
      if (stage >= 2) {
        var ring = addMesh(body, new THREE.TorusGeometry(0.38, 0.028, 10, 24), mat(wp[1], { emissive: wp[1], emissiveIntensity: 0.65 }), 0, 0.06, 0, Math.PI / 2, 0, 0);
        void ring;
      }
    } else if (species === 'dragon') {
      // Coral-Orange Chibi Dragon with Cream Belly, Snout, Horns & Flame Tail (pet_dragon1.jpg & pet_dragon2.jpg)
      var dMat = mat(0xf07148, { clearcoat: 0.55, rough: 0.32 });
      var bellyMat = mat(0xfef3c7, { rough: 0.42 });
      addMesh(body, new THREE.SphereGeometry(0.27, 18, 16), dMat, 0, 0.33, 0).scale.set(0.96, 1.08, 0.95);
      addMesh(body, new THREE.SphereGeometry(0.21, 14, 14), bellyMat, 0, 0.31, 0.1).scale.set(0.85, 1.0, 0.75);
      // Stubby legs & arms
      addMesh(body, new THREE.SphereGeometry(0.095, 10, 10), dMat, -0.14, 0.1, 0.05).scale.set(1, 0.85, 1.3);
      addMesh(body, new THREE.SphereGeometry(0.095, 10, 10), dMat, 0.14, 0.1, 0.05).scale.set(1, 0.85, 1.3);
      addMesh(body, new THREE.SphereGeometry(0.075, 10, 10), dMat, -0.24, 0.36, 0.1);
      addMesh(body, new THREE.SphereGeometry(0.075, 10, 10), dMat, 0.24, 0.36, 0.1);

      var dHead = new THREE.Group();
      dHead.position.set(0, 0.66, 0.06);
      addMesh(dHead, new THREE.SphereGeometry(0.27, 18, 16), dMat, 0, 0, 0).scale.set(1.08, 0.96, 1.04);
      addMesh(dHead, new THREE.SphereGeometry(0.16, 12, 12), dMat, 0, -0.06, 0.2).scale.set(1.2, 0.7, 0.85);
      addClayFace(dHead, 0.26, { noEars: true, noNose: true });
      addMesh(dHead, new THREE.ConeGeometry(0.06, 0.19, 10), bellyMat, -0.14, 0.26, -0.02, -0.2, 0, 0.28);
      addMesh(dHead, new THREE.ConeGeometry(0.06, 0.19, 10), bellyMat, 0.14, 0.26, -0.02, -0.2, 0, -0.28);
      addMesh(dHead, new THREE.ConeGeometry(0.045, 0.11, 8), bellyMat, 0, 0.27, 0.03);
      body.add(dHead);

      // Tail + Glowing Flame Tip
      addMesh(body, new THREE.ConeGeometry(0.1, 0.42, 10), dMat, 0, 0.24, -0.32, -Math.PI * 0.42, 0, 0);
      addMesh(body, new THREE.ConeGeometry(0.085, 0.2, 8), mat(0xfef08a, { emissive: 0xf97316, emissiveIntensity: 0.95 }), 0, 0.36, -0.52, 0.2, 0, 0);
      if (stage >= 2) {
        wingL = addMesh(body, new THREE.BoxGeometry(0.42, 0.04, 0.26), mat(0xfb923c, { clearcoat: 0.5 }), -0.36, 0.44, -0.06, 0, 0, 0.32);
        wingR = addMesh(body, new THREE.BoxGeometry(0.42, 0.04, 0.26), mat(0xfb923c, { clearcoat: 0.5 }), 0.36, 0.44, -0.06, 0, 0, -0.32);
      }
    } else if (species === 'bird') {
      // Plump Sky-Blue Chick (stage 1) -> Radiant Pastel Star Phoenix (stage 2)
      var bMat = mat(stage === 2 ? 0x7dd3fc : 0x93c5fd, { clearcoat: 0.5, rough: 0.35 });
      var goldTip = mat(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 0.55 });
      addMesh(body, new THREE.SphereGeometry(0.3, 18, 16), bMat, 0, 0.38, 0).scale.set(1.02, 1.08, 0.98);
      var bHead = new THREE.Group();
      bHead.position.set(0, 0.64, 0.04);
      addMesh(bHead, new THREE.SphereGeometry(0.26, 18, 16), bMat, 0, 0, 0);
      addClayFace(bHead, 0.25, { noEars: true, noNose: true });
      // Cute yellow beak
      addMesh(bHead, new THREE.ConeGeometry(0.065, 0.13, 10), mat(0xfbbf24), 0, -0.04, 0.26, Math.PI / 2, 0, 0);
      // Head feather tuft / Star Phoenix golden crest
      addMesh(bHead, new THREE.ConeGeometry(0.055, 0.16, 8), stage === 2 ? goldTip : bMat, 0, 0.28, 0, -0.2, 0, 0);
      addMesh(bHead, new THREE.ConeGeometry(0.045, 0.14, 8), stage === 2 ? goldTip : bMat, 0.06, 0.26, -0.03, -0.3, 0, -0.35);
      if (stage === 2) addStar3D(bHead, 0.08, 0.4, goldTip, 0, 0.38, 0.04);
      body.add(bHead);

      wingL = addMesh(body, new THREE.SphereGeometry(0.19, 12, 10), stage === 2 ? goldTip : bMat, -0.31, 0.4, 0);
      wingL.scale.set(1.25, 0.52, 0.36);
      wingR = addMesh(body, new THREE.SphereGeometry(0.19, 12, 10), stage === 2 ? goldTip : bMat, 0.31, 0.4, 0);
      wingR.scale.set(1.25, 0.52, 0.36);
      // Orange feet
      addMesh(body, new THREE.BoxGeometry(0.1, 0.04, 0.14), mat(0xf59e0b), -0.11, 0.04, 0.04);
      addMesh(body, new THREE.BoxGeometry(0.1, 0.04, 0.14), mat(0xf59e0b), 0.11, 0.04, 0.04);
      if (stage === 2) {
        [-0.12, 0, 0.12].forEach(function (tx) {
          addMesh(body, new THREE.ConeGeometry(0.05, 0.42, 8), goldTip, tx, 0.34, -0.36, -Math.PI * 0.38, 0, tx * -0.8);
        });
      }
    } else {
      // Cream Kitten (pet_cat1.jpg) -> Fluffy Mane Lion Cub (pet_cat2.jpg), 4-legged adorable pose!
      var cMat = mat(stage === 2 ? 0xf5c88c : 0xf4ead5, { clearcoat: 0.42, rough: 0.36 });
      var pinkMat = mat(0xf9a8d4, { rough: 0.45 });
      addMesh(body, new THREE.SphereGeometry(0.24, 16, 14), cMat, 0, 0.27, -0.04).scale.set(0.95, 0.85, 1.25);
      [[-0.12, 0.14], [0.12, 0.14], [-0.12, -0.18], [0.12, -0.18]].forEach(function (p) {
        addMesh(body, new THREE.CylinderGeometry(0.072, 0.076, 0.2, 10), cMat, p[0], 0.1, p[1]);
      });
      var cHead = new THREE.Group();
      cHead.position.set(0, 0.56, 0.14);
      addMesh(cHead, new THREE.SphereGeometry(0.27, 18, 16), cMat, 0, 0, 0).scale.set(1.1, 0.96, 1.0);
      addClayFace(cHead, 0.26, { noEars: true, noseMat: pinkMat });

      if (stage === 1) {
        // Pointed cat ears + pink inner ear
        [-1, 1].forEach(function (s) {
          addMesh(cHead, new THREE.ConeGeometry(0.11, 0.2, 4), cMat, s * 0.19, 0.24, 0, 0, Math.PI / 4, -s * 0.25);
          addMesh(cHead, new THREE.ConeGeometry(0.06, 0.12, 4), pinkMat, s * 0.19, 0.23, 0.04, 0, Math.PI / 4, -s * 0.25);
        });
      } else {
        // Fluffy multi-petal Lion Cub mane + rounded lion ears!
        var maneMat = mat(0xfbd3a4, { rough: 0.45 });
        for (var mi = 0; mi < 12; mi++) {
          var ma = (mi / 12) * Math.PI * 2;
          addMesh(cHead, new THREE.SphereGeometry(0.12, 10, 10), maneMat, Math.cos(ma) * 0.26, Math.sin(ma) * 0.25, -0.04);
        }
        [-1, 1].forEach(function (s) {
          addMesh(cHead, new THREE.SphereGeometry(0.095, 10, 10), cMat, s * 0.24, 0.24, 0.02);
          addMesh(cHead, new THREE.SphereGeometry(0.055, 8, 8), pinkMat, s * 0.24, 0.24, 0.07);
        });
      }
      body.add(cHead);
      // Curled tail (+ lion tuft at stage 2)
      addMesh(body, new THREE.CylinderGeometry(0.042, 0.042, 0.34, 8), cMat, 0, 0.42, -0.32, -0.55, 0, 0);
      if (stage >= 2) addMesh(body, new THREE.SphereGeometry(0.075, 10, 10), mat(0xfbd3a4), 0, 0.58, -0.42);
    }

    // Stage 3 Awakened Radiant Halo + Orbiting Star Gems for ALL species!
    if (stage >= 3) {
      var awMat = mat(0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.9 });
      addMesh(body, new THREE.TorusGeometry(0.24, 0.026, 10, 24), awMat, 0, 0.96, 0, Math.PI / 2, 0, 0);
      addMesh(body, new THREE.TorusGeometry(0.46, 0.022, 10, 28), mat(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.7 }), 0, 0.04, 0, Math.PI / 2, 0, 0);
      addStar3D(body, 0.08, 0.35, awMat, -0.42, 0.52, 0.12);
      addStar3D(body, 0.08, 0.35, awMat, 0.42, 0.52, 0.12);
    }

    root.userData = { kind: 'pet', species: species, stage: stage, body: body, wingL: wingL, wingR: wingR };
    return root;
  }

  /* =====================================================================
   * ALL 11 REGULAR STAGE ENEMIES + ALL 9 GRADE BOSSES (20 CREATURES!)
   * ===================================================================== */
  function createEnemy(mobEmoji, isBoss, gradeId) {
    var root = new THREE.Group();
    var body = new THREE.Group();
    root.add(body);

    var key = isBoss ? ('BOSS_' + (gradeId || 'P1')) : (mobEmoji || '🟢');
    var wingL = null, wingR = null, extra = null;

    function cuteFierceEyes(parent, r, y, z, col) {
      var pupil = mat(col || 0x1e1b2e, { emissive: col || 0x000000, emissiveIntensity: col ? 0.65 : 0, clearcoat: 1 });
      var shine = mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.9 });
      var blush = mat(0xff8fab, { opacity: 0.6 });
      [-1, 1].forEach(function (s) {
        addMesh(parent, new THREE.SphereGeometry(r, 12, 12), pupil, s * r * 2.15, y, z);
        addMesh(parent, new THREE.SphereGeometry(r * 0.36, 8, 8), shine, s * r * 2.15 + r * 0.3, y + r * 0.32, z + r * 0.65);
        addMesh(parent, new THREE.BoxGeometry(r * 2.1, r * 0.42, r * 0.45), mat(0x1e1b2e), s * r * 2.15, y + r * 1.15, z + r * 0.25, 0, 0, s * 0.28);
        addMesh(parent, new THREE.SphereGeometry(r * 0.72, 8, 8), blush, s * r * 3.3, y - r * 0.65, z - r * 0.1).scale.set(1.2, 0.6, 0.4);
      });
    }

    if (key === '🟢' || key === 'BOSS_P3') {
      var sMat = mat(0x34d399, { opacity: 0.84, clearcoat: 0.95, rough: 0.1 });
      var dome = addMesh(body, new THREE.SphereGeometry(0.54, 24, 20), sMat, 0, 0.46, 0);
      dome.scale.set(1.14, 0.88, 1.06);
      addMesh(body, new THREE.SphereGeometry(0.18, 12, 12), mat(0xa7f3d0, { emissive: 0x6ee7b7, emissiveIntensity: 0.6 }), -0.16, 0.44, -0.06);
      addMesh(body, new THREE.SphereGeometry(0.1, 10, 10), mat(0xd1fae5, { opacity: 0.7 }), 0.2, 0.56, -0.1);
      cuteFierceEyes(body, 0.085, 0.5, 0.5);
      if (key === 'BOSS_P3') {
        addMesh(body, new THREE.CylinderGeometry(0.24, 0.18, 0.2, 7), mat(0xfacc15, { metal: 0.22, emissive: 0xf59e0b, emissiveIntensity: 0.28 }), 0, 0.96, 0);
        extra = new THREE.Group();
        addMesh(extra, new THREE.BoxGeometry(0.24, 0.3, 0.07), mat(0xfef08a), 0.14, 0.46, 0.04, 0.3, 0.5, 0.2);
        addMesh(extra, new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8), mat(0xf97316), -0.16, 0.48, 0.08, 0.4, 0, -0.5);
        body.add(extra);
      }
    } else if (key === '💩') {
      var pMat = mat(0xa16207, { clearcoat: 0.7, rough: 0.26 });
      addMesh(body, new THREE.TorusGeometry(0.34, 0.16, 12, 22), pMat, 0, 0.2, 0, Math.PI / 2, 0, 0);
      addMesh(body, new THREE.TorusGeometry(0.24, 0.14, 12, 22), pMat, 0, 0.42, 0, Math.PI / 2, 0, 0);
      addMesh(body, new THREE.ConeGeometry(0.2, 0.34, 14), pMat, 0, 0.68, 0);
      addMesh(body, new THREE.CylinderGeometry(0.11, 0.09, 0.1, 6), mat(0xfacc15, { metal: 0.7 }), 0.06, 0.86, 0, 0, 0, -0.25);
      cuteFierceEyes(body, 0.075, 0.45, 0.35);
    } else if (key === '🐛') {
      var cCols = [0x84cc16, 0xfacc15, 0x4ade80, 0xa3e635];
      for (var ci = 0; ci < 4; ci++) {
        addMesh(body, new THREE.SphereGeometry(0.25 - ci * 0.02, 16, 14), mat(cCols[ci], { clearcoat: 0.55 }), 0, 0.28 + (ci === 0 ? 0.14 : 0), 0.32 - ci * 0.26);
      }
      cuteFierceEyes(body, 0.06, 0.44, 0.54);
      addMesh(body, new THREE.TorusGeometry(0.09, 0.018, 8, 16), mat(0xfbbf24, { metal: 0.7 }), -0.13, 0.44, 0.56);
      addMesh(body, new THREE.TorusGeometry(0.09, 0.018, 8, 16), mat(0xfbbf24, { metal: 0.7 }), 0.13, 0.44, 0.56);
      addMesh(body, new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6), mat(0xfacc15), -0.1, 0.68, 0.36, 0.3, 0, 0.3);
      addMesh(body, new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6), mat(0xfacc15), 0.1, 0.68, 0.36, 0.3, 0, -0.3);
    } else if (key === '🪲') {
      // Round Purple Beetle: plump glossy amethyst shell, golden forehead horn, peeking crystal wings & 6 stubby legs
      var btShell = mat(0x8b5cf6, { clearcoat: 0.88, rough: 0.18 });
      var btBelly = mat(0xede9fe, { rough: 0.42 });
      var btSpot = mat(0xf5d0fe, { emissive: 0xd946ef, emissiveIntensity: 0.45 });
      var btWing = mat(0xd8b4fe, { opacity: 0.78, clearcoat: 0.9, emissive: 0xa855f7, emissiveIntensity: 0.25 });
      addMesh(body, new THREE.SphereGeometry(0.44, 22, 18), btShell, 0, 0.44, -0.02).scale.set(1.08, 0.96, 1.12);
      addMesh(body, new THREE.SphereGeometry(0.32, 16, 14), btBelly, 0, 0.38, 0.18);
      // Curved golden rhinoceros-beetle horn
      addMesh(body, new THREE.ConeGeometry(0.095, 0.34, 10), mat(0xfbbf24, { metal: 0.45, emissive: 0xf59e0b, emissiveIntensity: 0.3 }), 0, 0.88, 0.22, 0.32, 0, 0);
      // Glowing amethyst shell spots
      [[-0.26, 0.62, -0.06], [0.26, 0.62, -0.06], [-0.22, 0.46, -0.28], [0.22, 0.46, -0.28]].forEach(function (sp) {
        addMesh(body, new THREE.SphereGeometry(0.075, 10, 10), btSpot, sp[0], sp[1], sp[2]);
      });
      // Peeking translucent wings
      wingL = addMesh(body, new THREE.SphereGeometry(0.22, 12, 10), btWing, -0.46, 0.5, -0.04);
      wingL.scale.set(1.15, 0.55, 0.42);
      wingR = addMesh(body, new THREE.SphereGeometry(0.22, 12, 10), btWing, 0.46, 0.5, -0.04);
      wingR.scale.set(1.15, 0.55, 0.42);
      // 6 cute stubby legs
      [[-0.32, 0.18], [0.32, 0.18], [-0.36, -0.02], [0.36, -0.02], [-0.28, -0.22], [0.28, -0.22]].forEach(function (lp) {
        addMesh(body, new THREE.SphereGeometry(0.085, 10, 8), mat(0x6d28d9), lp[0], 0.1, lp[1]).scale.set(1.1, 0.75, 1.2);
      });
      cuteFierceEyes(body, 0.072, 0.46, 0.44);
    } else if (key === '🐌') {
      addMesh(body, new THREE.SphereGeometry(0.25, 16, 14), mat(0xfef3c7), 0, 0.2, 0.12).scale.set(0.72, 0.62, 1.9);
      addMesh(body, new THREE.CylinderGeometry(0.37, 0.37, 0.28, 20), mat(0xf59e0b, { clearcoat: 0.7 }), 0, 0.48, -0.06, 0, 0, Math.PI / 2);
      addMesh(body, new THREE.TorusGeometry(0.22, 0.045, 8, 18), mat(0xf472b6), -0.15, 0.48, -0.06, 0, Math.PI / 2, 0);
      addMesh(body, new THREE.TorusGeometry(0.22, 0.045, 8, 18), mat(0xf472b6), 0.15, 0.48, -0.06, 0, Math.PI / 2, 0);
      cuteFierceEyes(body, 0.058, 0.52, 0.44);
    } else if (key === '🦂' || key === '🦀') {
      var crCol = key === '🦀' ? 0xfb7185 : 0xa855f7;
      var crMat = mat(crCol, { clearcoat: 0.78 });
      addMesh(body, new THREE.SphereGeometry(0.42, 18, 14), crMat, 0, 0.36, 0).scale.set(1.2, 0.74, 0.96);
      wingL = addMesh(body, new THREE.SphereGeometry(0.2, 14, 12), crMat, -0.54, 0.48, 0.32);
      wingR = addMesh(body, new THREE.SphereGeometry(0.2, 14, 12), crMat, 0.54, 0.48, 0.32);
      if (key === '🦂') {
        addMesh(body, new THREE.TorusGeometry(0.35, 0.075, 10, 18, Math.PI * 1.15), crMat, 0, 0.68, -0.18, 0, Math.PI / 2, 0);
        addStar3D(body, 0.12, 0.45, mat(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 0.8 }), 0, 1.0, 0.08);
      }
      cuteFierceEyes(body, 0.07, 0.48, 0.38, 0xfef08a);
    } else if (key === '🐍') {
      var snMat = mat(0x10b981, { clearcoat: 0.72 });
      addMesh(body, new THREE.TorusGeometry(0.35, 0.11, 10, 22), snMat, 0, 0.14, 0, Math.PI / 2, 0, 0);
      addMesh(body, new THREE.TorusGeometry(0.26, 0.1, 10, 22), snMat, 0, 0.3, 0, Math.PI / 2, 0, 0);
      addMesh(body, new THREE.CylinderGeometry(0.12, 0.15, 0.56, 12), snMat, 0, 0.62, 0.08);
      addMesh(body, new THREE.SphereGeometry(0.23, 14, 12), snMat, 0, 0.92, 0.14).scale.set(1.3, 0.85, 1);
      addMesh(body, new THREE.OctahedronGeometry(0.08, 0), mat(0xfacc15, { metal: 0.6 }), 0, 0.62, 0.24);
      cuteFierceEyes(body, 0.055, 0.95, 0.34, 0xfef08a);
    } else if (key === '👻') {
      var ghMat = mat(0xe0e7ff, { opacity: 0.9, emissive: 0xa5b4fc, emissiveIntensity: 0.35, clearcoat: 0.85 });
      addMesh(body, new THREE.SphereGeometry(0.43, 20, 18), ghMat, 0, 0.78, 0);
      addMesh(body, new THREE.ConeGeometry(0.43, 0.6, 18), ghMat, 0, 0.45, 0, Math.PI, 0, 0);
      wingL = addMesh(body, new THREE.SphereGeometry(0.15, 10, 10), ghMat, -0.46, 0.68, 0.12);
      wingR = addMesh(body, new THREE.SphereGeometry(0.15, 10, 10), ghMat, 0.46, 0.68, 0.12);
      extra = addMesh(body, new THREE.BoxGeometry(0.24, 0.28, 0.06), mat(0xc084fc, { emissive: 0x9333ea, emissiveIntensity: 0.4 }), 0.38, 0.52, 0.34, -0.3, -0.3, 0);
      cuteFierceEyes(body, 0.075, 0.8, 0.4, 0x312e81);
    } else if (key === '🦉') {
      var owMat = mat(0x9a5b2c, { rough: 0.42 });
      addMesh(body, new THREE.SphereGeometry(0.39, 18, 16), owMat, 0, 0.46, 0).scale.set(1.04, 1.18, 0.94);
      addMesh(body, new THREE.SphereGeometry(0.26, 14, 12), mat(0xfef3c7), 0, 0.4, 0.18);
      addMesh(body, new THREE.ConeGeometry(0.075, 0.16, 8), mat(0xf59e0b), 0, 0.58, 0.38, Math.PI / 2, 0, 0);
      wingL = addMesh(body, new THREE.SphereGeometry(0.22, 10, 10), owMat, -0.41, 0.48, 0); wingL.scale.set(0.45, 1.1, 0.7);
      wingR = addMesh(body, new THREE.SphereGeometry(0.22, 10, 10), owMat, 0.41, 0.48, 0); wingR.scale.set(0.45, 1.1, 0.7);
      addMesh(body, new THREE.TorusGeometry(0.11, 0.022, 8, 16), mat(0xfacc15, { metal: 0.7 }), -0.15, 0.66, 0.36);
      addMesh(body, new THREE.TorusGeometry(0.11, 0.022, 8, 16), mat(0xfacc15, { metal: 0.7 }), 0.15, 0.66, 0.36);
      addMesh(body, new THREE.BoxGeometry(0.54, 0.055, 0.54), mat(0x1e293b), 0, 0.95, 0);
      cuteFierceEyes(body, 0.06, 0.66, 0.36);
    } else if (key === '🐺' || key === '🦊') {
      var wfCol = key === '🦊' ? 0xf97316 : 0x64748b;
      var wfMat = mat(wfCol, { rough: 0.38, clearcoat: 0.4 });
      var whMat = mat(0xfef9c3);
      addMesh(body, new THREE.CylinderGeometry(0.26, 0.31, 0.55, 14), wfMat, 0, 0.4, 0);
      addMesh(body, new THREE.SphereGeometry(0.2, 12, 12), whMat, 0, 0.42, 0.15);
      addMesh(body, new THREE.SphereGeometry(0.33, 18, 16), wfMat, 0, 0.86, 0.06);
      addMesh(body, new THREE.ConeGeometry(0.16, 0.28, 10), whMat, 0, 0.8, 0.35, Math.PI / 2, 0, 0);
      addMesh(body, new THREE.ConeGeometry(0.12, 0.28, 4), wfMat, -0.21, 1.17, 0, 0, 0, 0.2);
      addMesh(body, new THREE.ConeGeometry(0.12, 0.28, 4), wfMat, 0.21, 1.17, 0, 0, 0, -0.2);
      addMesh(body, new THREE.ConeGeometry(0.18, 0.56, 12), wfMat, 0, 0.44, -0.4, -0.8, 0, 0);
      addMesh(body, new THREE.SphereGeometry(0.11, 10, 10), whMat, 0, 0.62, -0.62);
      cuteFierceEyes(body, 0.065, 0.92, 0.35, 0xfacc15);
    } else if (key === 'BOSS_P1') {
      var frMat = mat(0x22c55e, { clearcoat: 0.72 });
      addMesh(body, new THREE.SphereGeometry(0.58, 22, 18), frMat, 0, 0.52, 0).scale.set(1.16, 0.88, 1.05);
      addMesh(body, new THREE.SphereGeometry(0.4, 16, 14), mat(0xd1fae5), 0, 0.42, 0.24);
      [-1, 1].forEach(function (s) {
        addMesh(body, new THREE.SphereGeometry(0.17, 14, 12), frMat, s * 0.27, 0.96, 0.22);
        addMesh(body, new THREE.SphereGeometry(0.085, 10, 10), mat(0x1e1b2e), s * 0.27, 0.98, 0.35);
        addMesh(body, new THREE.SphereGeometry(0.032, 8, 8), mat(0xffffff), s * 0.29, 1.01, 0.42);
      });
      addMesh(body, new THREE.CylinderGeometry(0.25, 0.18, 0.22, 7), mat(0xfacc15, { metal: 0.22, emissive: 0xf59e0b, emissiveIntensity: 0.28 }), 0, 1.1, 0);
      addMesh(body, new THREE.SphereGeometry(0.11, 10, 10), mat(0xe15b64), 0, 0.56, 0.56).scale.set(1.3, 0.65, 0.35);
      addMesh(body, new THREE.SphereGeometry(0.15, 12, 10), frMat, -0.38, 0.12, 0.32).scale.set(1.1, 0.6, 1.4);
      addMesh(body, new THREE.SphereGeometry(0.15, 12, 10), frMat, 0.38, 0.12, 0.32).scale.set(1.1, 0.6, 1.4);
      extra = new THREE.Group();
      for (var bi = 0; bi < 4; bi++) {
        var ba = 0.55 + (bi / 4) * Math.PI * 2;
        addMesh(extra, new THREE.SphereGeometry(0.14, 14, 14), mat(bi % 2 ? 0xf9a8d4 : 0x7dd3fc, { opacity: 0.58, clearcoat: 1 }), Math.cos(ba) * 0.86, 0.78 + (bi % 2) * 0.26, Math.sin(ba) * 0.75 - 0.12);
      }
      body.add(extra);
    } else if (key === 'BOSS_P2') {
      var clMat = mat(0xddd6fe, { clearcoat: 0.55 });
      addMesh(body, new THREE.SphereGeometry(0.5, 20, 18), clMat, 0, 0.88, 0);
      addMesh(body, new THREE.SphereGeometry(0.38, 16, 14), mat(0xf8fafc), -0.44, 0.78, 0.06);
      addMesh(body, new THREE.SphereGeometry(0.38, 16, 14), mat(0xf8fafc), 0.44, 0.78, 0.06);
      addMesh(body, new THREE.SphereGeometry(0.36, 16, 14), mat(0xc4b5fd), 0, 1.18, -0.04);
      cuteFierceEyes(body, 0.08, 0.88, 0.46, 0xfacc15);
      extra = addMesh(body, new THREE.ConeGeometry(0.15, 0.56, 5), mat(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 0.95 }), 0, 0.28, 0.16, Math.PI, 0, 0.2);
    } else if (key === 'BOSS_P4') {
      var lnMat = mat(0xef4444, { emissive: 0xf97316, emissiveIntensity: 0.42, clearcoat: 0.82 });
      var gdMat = mat(0xfacc15, { metal: 0.72 });
      addMesh(body, new THREE.SphereGeometry(0.55, 22, 18), lnMat, 0, 0.92, 0).scale.set(1.08, 1.18, 1.08);
      addMesh(body, new THREE.CylinderGeometry(0.36, 0.36, 0.12, 18), gdMat, 0, 1.54, 0);
      addMesh(body, new THREE.CylinderGeometry(0.33, 0.28, 0.12, 18), gdMat, 0, 0.32, 0);
      addMesh(body, new THREE.ConeGeometry(0.09, 0.34, 8), gdMat, 0, 0.12, 0, Math.PI, 0, 0);
      cuteFierceEyes(body, 0.085, 0.96, 0.55, 0xfef08a);
    } else if (key === 'BOSS_P5') {
      var canMat = mat(0x94a3b8, { metal: 0.65, rough: 0.3 });
      var slMat = mat(0x9333ea, { emissive: 0x7e22ce, emissiveIntensity: 0.35, clearcoat: 0.88 });
      addMesh(body, new THREE.CylinderGeometry(0.48, 0.43, 0.92, 16), canMat, 0, 0.54, 0);
      addMesh(body, new THREE.CylinderGeometry(0.54, 0.54, 0.1, 16), canMat, 0, 1.05, 0, 0.22, 0, 0.16);
      wingL = addMesh(body, new THREE.SphereGeometry(0.26, 14, 12), slMat, -0.64, 0.66, 0.16);
      wingR = addMesh(body, new THREE.SphereGeometry(0.26, 14, 12), slMat, 0.64, 0.66, 0.16);
      cuteFierceEyes(body, 0.085, 0.72, 0.46, 0xa3e635);
    } else if (key === 'BOSS_P6') {
      var dmMat = mat(0xe11d48, { clearcoat: 0.65 });
      var dkMat = mat(0x312e81, { rough: 0.38 });
      addMesh(body, new THREE.CylinderGeometry(0.36, 0.48, 0.86, 18), dkMat, 0, 0.52, 0);
      addMesh(body, new THREE.SphereGeometry(0.43, 20, 18), dmMat, 0, 1.18, 0);
      addMesh(body, new THREE.ConeGeometry(0.11, 0.44, 10), mat(0xfacc15, { metal: 0.5 }), -0.32, 1.56, 0, 0, 0, 0.42);
      addMesh(body, new THREE.ConeGeometry(0.11, 0.44, 10), mat(0xfacc15, { metal: 0.5 }), 0.32, 1.56, 0, 0, 0, -0.42);
      wingL = addMesh(body, new THREE.BoxGeometry(0.7, 0.5, 0.06), dkMat, -0.64, 0.92, -0.22, 0, 0.2, 0.3);
      wingR = addMesh(body, new THREE.BoxGeometry(0.7, 0.5, 0.06), dkMat, 0.64, 0.92, -0.22, 0, -0.2, -0.3);
      cuteFierceEyes(body, 0.08, 1.2, 0.4, 0xfef08a);
    } else if (key === 'BOSS_F1') {
      var stMat = mat(0xa8a29e, { rough: 0.52 });
      addMesh(body, new THREE.BoxGeometry(0.88, 0.92, 0.62), stMat, 0, 0.72, 0);
      addMesh(body, new THREE.BoxGeometry(0.52, 0.46, 0.48), stMat, 0, 1.44, 0);
      addMesh(body, new THREE.CylinderGeometry(0.26, 0.26, 0.08, 20), mat(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.8 }), 0, 0.76, 0.33, Math.PI / 2, 0, 0);
      addMesh(body, new THREE.TorusGeometry(0.26, 0.035, 8, 20), mat(0xfacc15, { metal: 0.7 }), 0, 0.76, 0.35);
      wingL = addMesh(body, new THREE.BoxGeometry(0.32, 0.62, 0.32), stMat, -0.68, 0.64, 0.12);
      wingR = addMesh(body, new THREE.BoxGeometry(0.32, 0.62, 0.32), stMat, 0.68, 0.64, 0.12);
      cuteFierceEyes(body, 0.075, 1.46, 0.27, 0x38bdf8);
    } else if (key === 'BOSS_F2') {
      var bkMat = mat(0x854d0e, { rough: 0.55 });
      var lfMat = mat(0x22c55e, { clearcoat: 0.48 });
      addMesh(body, new THREE.CylinderGeometry(0.38, 0.52, 1.08, 14), bkMat, 0, 0.58, 0);
      addMesh(body, new THREE.SphereGeometry(0.6, 18, 16), lfMat, 0, 1.4, 0);
      addMesh(body, new THREE.SphereGeometry(0.4, 16, 14), lfMat, -0.46, 1.25, 0.06);
      addMesh(body, new THREE.SphereGeometry(0.4, 16, 14), lfMat, 0.46, 1.25, 0.06);
      addMesh(body, new THREE.SphereGeometry(0.09, 8, 8), mat(0xf9a8d4), -0.32, 1.56, 0.35);
      addMesh(body, new THREE.SphereGeometry(0.09, 8, 8), mat(0xfef08a), 0.36, 1.5, 0.32);
      addMesh(body, new THREE.OctahedronGeometry(0.16, 0), mat(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.85 }), 0, 0.64, 0.42);
      wingL = addMesh(body, new THREE.CylinderGeometry(0.1, 0.12, 0.66, 8), bkMat, -0.58, 0.72, 0.15, 0, 0, 0.5);
      wingR = addMesh(body, new THREE.CylinderGeometry(0.1, 0.12, 0.66, 8), bkMat, 0.58, 0.72, 0.15, 0, 0, -0.5);
      cuteFierceEyes(body, 0.075, 0.9, 0.42, 0xa3e635);
    } else {
      // F3 Boss: Royal Pastel-Amethyst Winged Mist Dragon (matching bg-battle-3d.jpg!)
      var drMat = mat(0x9333ea, { clearcoat: 0.7 });
      var bellyPl = mat(0xe9d5ff, { rough: 0.38 });
      var crstMat = mat(0xc084fc, { emissive: 0x9333ea, emissiveIntensity: 0.4 });
      addMesh(body, new THREE.SphereGeometry(0.56, 20, 18), drMat, 0, 0.68, 0).scale.set(0.96, 1.15, 1.08);
      addMesh(body, new THREE.SphereGeometry(0.42, 14, 14), bellyPl, 0, 0.64, 0.18).scale.set(0.82, 1.05, 0.8);
      addMesh(body, new THREE.SphereGeometry(0.43, 18, 16), drMat, 0, 1.32, 0.24);
      addMesh(body, new THREE.SphereGeometry(0.24, 14, 12), drMat, 0, 1.24, 0.54).scale.set(1.15, 0.75, 0.95);
      addMesh(body, new THREE.ConeGeometry(0.11, 0.44, 10), crstMat, -0.24, 1.7, 0.12, -0.2, 0, 0.3);
      addMesh(body, new THREE.ConeGeometry(0.11, 0.44, 10), crstMat, 0.24, 1.7, 0.12, -0.2, 0, -0.3);
      wingL = addMesh(body, new THREE.BoxGeometry(0.95, 0.55, 0.06), crstMat, -0.82, 1.05, -0.18, 0, 0.25, 0.32);
      wingR = addMesh(body, new THREE.BoxGeometry(0.95, 0.55, 0.06), crstMat, 0.82, 1.05, -0.18, 0, -0.25, -0.32);
      addMesh(body, new THREE.ConeGeometry(0.2, 0.85, 10), drMat, 0, 0.42, -0.68, -Math.PI * 0.42, 0, 0);
      cuteFierceEyes(body, 0.085, 1.36, 0.62, 0xfef08a);
    }

    var bossRing = null, rageGroup = null;
    if (isBoss) {
      body.scale.setScalar(1.18);
      bossRing = addMesh(root, new THREE.TorusGeometry(0.92, 0.036, 8, 36), mat(0xf43f5e, { emissive: 0xe11d48, emissiveIntensity: 0.85 }), 0, 0.04, 0, Math.PI / 2, 0, 0);
      // Boss <50% HP Rage Aura Group (hidden until HP <= 50%)
      rageGroup = new THREE.Group();
      rageGroup.visible = false;
      addMesh(rageGroup, new THREE.TorusGeometry(1.15, 0.045, 8, 36), mat(0xfacc15, { emissive: 0xef4444, emissiveIntensity: 1.0 }), 0, 0.12, 0, Math.PI / 2, 0, 0);
      for (var ri = 0; ri < 6; ri++) {
        var ra = (ri / 6) * Math.PI * 2;
        addMesh(rageGroup, new THREE.ConeGeometry(0.11, 0.42, 6), mat(0xf97316, { opacity: 0.82, emissive: 0xef4444, emissiveIntensity: 0.95 }), Math.cos(ra) * 0.95, 0.45 + (ri % 2) * 0.32, Math.sin(ra) * 0.95);
      }
      root.add(rageGroup);
    }

    root.userData = {
      kind: 'enemy',
      isBoss: !!isBoss,
      enraged: false,
      body: body,
      wingL: wingL,
      wingR: wingR,
      extra: extra,
      bossRing: bossRing,
      rageGroup: rageGroup
    };
    return root;
  }

  /* =====================================================================
   * SHARED RENDER LOOP & INTERACTIVE 3D PORTRAIT / BESTIARY VIEWERS
   * ===================================================================== */
  var activeInstances = [];
  var rafRunning = false;

  function ensureLoop() {
    if (rafRunning) return;
    rafRunning = true;
    function step(now) {
      activeInstances = activeInstances.filter(function (inst) {
        if (!inst.canvas || !document.body.contains(inst.canvas)) {
          releaseRenderer(inst.renderer);
          if (currentBattleScene === inst) currentBattleScene = null;
          return false;
        }
        try { inst.update(now * 0.001); }
        catch (e) { if (!inst.__err) { inst.__err = true; try { console.error('[quest-3d] render error', e); } catch (_) {} } }
        return true;
      });
      if (activeInstances.length > 0) requestAnimationFrame(step);
      else rafRunning = false;
    }
    requestAnimationFrame(step);
  }

  function setModelFlash(model, on) {
    if (!model) return;
    model.traverse(function (o) {
      if (!o.isMesh || !o.material) return;
      if (on) {
        if (o.userData.__origEm == null) {
          o.userData.__origEm = o.material.emissive ? o.material.emissive.getHex() : 0;
          o.userData.__origEi = o.material.emissiveIntensity || 0;
        }
        if (o.material.emissive) {
          o.material.emissive.setHex(0xffffff);
          o.material.emissiveIntensity = 0.75;
        }
      } else if (o.userData.__origEm != null && o.material.emissive) {
        o.material.emissive.setHex(o.userData.__origEm);
        o.material.emissiveIntensity = o.userData.__origEi;
      }
    });
  }

  function animateIdleModel(model, t, phaseOffset) {
    if (!model || !model.userData) return;
    var u = model.userData;
    var spd = u.enraged ? 4.2 : 2.6;
    var p = t * spd + (phaseOffset || 0);

    if (u.kind === 'hero') {
      u.bodyPivot.position.y = (u.mountGroup ? 0.54 : 0) + Math.abs(Math.sin(p)) * 0.055;
      u.armR.rotation.x = Math.sin(p) * 0.14;
      u.armL.rotation.x = -Math.sin(p) * 0.14;
      if (u.wingL && u.wingR) {
        u.wingL.rotation.y = -0.25 + Math.sin(p * 2) * 0.24;
        u.wingR.rotation.y = 0.25 - Math.sin(p * 2) * 0.24;
      }
      if (u.mountGroup && u.mountGroup.userData) {
        u.mountGroup.userData.wL.rotation.z = 0.32 + Math.sin(p * 2.2) * 0.28;
        u.mountGroup.userData.wR.rotation.z = -0.32 - Math.sin(p * 2.2) * 0.28;
      }
      if (u.auraGroup) u.auraGroup.rotation.y = t * 1.5;
    } else if (u.kind === 'pet') {
      if (u.stage === 0) {
        u.body.rotation.z = Math.sin(p * 1.7) * 0.16;
        u.body.position.y = 0.38 + Math.abs(Math.sin(p * 1.7)) * 0.06;
      } else {
        u.body.position.y = Math.abs(Math.sin(p * 1.9)) * 0.08;
        if (u.wingL && u.wingR) {
          u.wingL.rotation.z = 0.25 + Math.sin(p * 3.1) * 0.34;
          u.wingR.rotation.z = -0.25 - Math.sin(p * 3.1) * 0.34;
        }
      }
    } else if (u.kind === 'enemy') {
      var baseSc = u.isBoss ? (u.enraged ? 1.26 : 1.18) : 1;
      u.body.position.y = Math.abs(Math.sin(p * 1.5)) * (u.enraged ? 0.13 : 0.08);
      u.body.scale.set(baseSc * (1 - Math.sin(p * 3) * 0.025), baseSc * (1 + Math.sin(p * 3) * 0.045), baseSc);
      if (u.wingL && u.wingR) {
        u.wingL.rotation.z = Math.sin(p * 2.4) * 0.26;
        u.wingR.rotation.z = -Math.sin(p * 2.4) * 0.26;
      }
      if (u.extra) u.extra.rotation.y = t * 1.5;
      if (u.bossRing) u.bossRing.rotation.z = t * 1.4;
      if (u.rageGroup && u.rageGroup.visible) {
        u.rageGroup.rotation.y = -t * 2.6;
        u.rageGroup.position.y = Math.sin(t * 6) * 0.06;
      }
    }
  }

  function mountViewer(hostEl, spec) {
    if (!hostEl || !hasWebGL()) return;
    loadThree().then(function () {
      if (!document.body.contains(hostEl)) return;
      var prevHtml = hostEl.innerHTML, renderer = null;
      try {
        var w = hostEl.clientWidth || spec.width || 150;
        var h = hostEl.clientHeight || spec.height || 150;

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        configureRenderer(renderer, w, h);

        hostEl.innerHTML = '';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.cursor = 'grab';
        hostEl.appendChild(renderer.domElement);

        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 30);
        camera.position.set(0, 1.28, 3.45);
        camera.lookAt(0, 0.8, 0);

        setupStudioLighting(scene, false);

        var ped = addMesh(scene, new THREE.CylinderGeometry(0.86, 0.98, 0.16, 28), mat(0xe9d5ff, { clearcoat: 0.75 }), 0, -0.08, 0);
        ped.receiveShadow = true;

        var model;
        if (spec.type === 'pet') {
          model = createPet(spec.species || 'dragon', spec.stage != null ? spec.stage : 2);
          camera.position.set(0, 0.95, 2.55);
          camera.lookAt(0, 0.48, 0);
        } else if (spec.type === 'enemy') {
          model = createEnemy(spec.mob, spec.isBoss, spec.gradeId);
          camera.position.set(0, 1.35, spec.isBoss ? 3.85 : 3.15);
          camera.lookAt(0, 0.78, 0);
        } else {
          model = createHero(spec.classId || 'apprentice', !!spec.isLegend);
        }
        scene.add(model);

        var yaw = 0.32;
        var dragging = false, lastX = 0;
        var reactUntil = 0;
        renderer.domElement.addEventListener('pointerdown', function (e) {
          dragging = true; lastX = e.clientX;
          reactUntil = performance.now() + 700;
        });
        global.addEventListener('pointermove', function (e) {
          if (!dragging) return;
          yaw += (e.clientX - lastX) * 0.015;
          lastX = e.clientX;
        });
        global.addEventListener('pointerup', function () { dragging = false; });

        hostEl.__bkReact = function () { reactUntil = performance.now() + 900; };

        // Evict oldest portrait viewer if nearing browser WebGL context cap (~16)
        var nonBattle = activeInstances.filter(function (x) { return x !== currentBattleScene && document.body.contains(x.canvas); });
        while (nonBattle.length >= 9) {
          var victim = nonBattle.shift();
          var idxV = activeInstances.indexOf(victim);
          if (idxV >= 0) activeInstances.splice(idxV, 1);
          if (victim.restoreHtml && victim.host && document.body.contains(victim.host)) {
            victim.host.innerHTML = victim.restoreHtml;
          }
          releaseRenderer(victim.renderer);
        }

        activeInstances.push({
          host: hostEl,
          restoreHtml: prevHtml,
          canvas: renderer.domElement,
          renderer: renderer,
          update: function (t) {
            if (!dragging) yaw += 0.008;
            model.rotation.y = yaw;
            animateIdleModel(model, t, 0);
            model.position.y = performance.now() < reactUntil ? Math.abs(Math.sin(t * 12)) * 0.3 : 0;
            renderer.render(scene, camera);
          }
        });
        ensureLoop();
      } catch (err) {
        try { console.error('[quest-3d] portrait failed', err); } catch (_) {}
        releaseRenderer(renderer);
        hostEl.innerHTML = prevHtml;
      }
    }).catch(function (e) { try { console.warn('[quest-3d] portrait kept as 2D picture', e); } catch (_) {} });
  }

  /* =====================================================================
   * STORYBOOK SKY-ISLAND RUINS 3D ARENA (INSPIRED BY bg-battle-3d.jpg!)
   * ===================================================================== */
  var currentBattleScene = null;

  function buildArenaEnvironment(scene, stageKind, gradeId) {
    var isBoss = stageKind === 'boss';
    var isSec = gradeId && gradeId[0] === 'F';
    var skyCol = isBoss ? 0x3b176b : (isSec ? 0x6366f1 : 0xa5d8ff);
    var mossCol = isBoss ? 0x6d28d9 : (stageKind === 'read' ? 0x84cc16 : 0x5ec96f);
    var cliffCol = isBoss ? 0x4c1d95 : 0xa69586;
    var stoneCols = isBoss ? [0x7c3aed, 0x6d28d9, 0x8b5cf6] : [0xd6cfc7, 0xc7bfb6, 0xe2dcd5];

    scene.background = new THREE.Color(skyCol);
    scene.fog = new THREE.Fog(skyCol, 14, 34);

    // Scenic Hand-Painted 3D Backdrop Vista (assets/rpg3d/battle-bg.jpg) framing the 3D islands & platforms
    try {
      var bgLoader = new THREE.TextureLoader();
      bgLoader.load(BASE + 'rpg3d/battle-bg.jpg', function (bgTex) {
        if (THREE.SRGBColorSpace) bgTex.colorSpace = THREE.SRGBColorSpace;
        var vistaGeo = new THREE.CylinderGeometry(13.5, 13.5, 9.2, 32, 1, true, Math.PI * 0.62, Math.PI * 0.76);
        vistaGeo.scale(-1, 1, 1);
        var vistaMat = new THREE.MeshBasicMaterial({ map: bgTex, fog: false });
        if (isBoss) vistaMat.color = new THREE.Color(0xc4b5fd);
        var vista = new THREE.Mesh(vistaGeo, vistaMat);
        vista.position.set(0, 2.35, -1.2);
        scene.add(vista);
      });
    } catch (e) {}

    // Dedicated Carved Stone Battle Platforms for Hero Party (lower-left) & Foe (upper-right)
    [[-1.95, 0.22, 1.48], [1.95, 0.08, 1.48]].forEach(function (pl, pIdx) {
      var pCol = isBoss ? (pIdx ? 0x7c3aed : 0x8b5cf6) : 0xe7e5e4;
      var rimCol = isBoss ? 0xf59e0b : 0xa8a29e;
      var baseD = addMesh(scene, new THREE.CylinderGeometry(pl[2], pl[2] + 0.12, 0.14, 28), mat(pCol, { rough: 0.48 }), pl[0], 0.03, pl[1]);
      baseD.receiveShadow = true;
      addMesh(scene, new THREE.TorusGeometry(pl[2] - 0.12, 0.035, 8, 28), mat(rimCol, { emissive: isBoss ? rimCol : 0x000000, emissiveIntensity: 0.35 }), pl[0], 0.1, pl[1], Math.PI / 2, 0, 0);
    });

    // Sculpted Rocky Cliff Underside of the Floating Sky-Island
    var cliff = addMesh(scene, new THREE.CylinderGeometry(4.95, 2.3, 1.85, 14), mat(cliffCol, { rough: 0.72 }), 0, -1.05, 0);
    cliff.receiveShadow = true;
    for (var rk = 0; rk < 10; rk++) {
      var ra = (rk / 10) * Math.PI * 2;
      addMesh(scene, new THREE.DodecahedronGeometry(0.68, 0), mat(cliffCol, { rough: 0.75 }), Math.cos(ra) * 4.55, -0.36 - (rk % 2) * 0.18, Math.sin(ra) * 3.85);
    }

    // Lush Mossy Grass Top Platform
    var turf = addMesh(scene, new THREE.CylinderGeometry(4.85, 4.75, 0.28, 32), mat(mossCol, { rough: 0.55, clearcoat: 0.25 }), 0, -0.14, 0);
    turf.receiveShadow = true;

    // Inlaid Storybook Cobblestone Battle Ring (matching bg-battle-3d.jpg!)
    var centerSlab = addMesh(scene, new THREE.CylinderGeometry(3.45, 3.55, 0.08, 28), mat(stoneCols[0], { rough: 0.48 }), 0, -0.01, 0.05);
    centerSlab.receiveShadow = true;
    for (var ci = 0; ci < 16; ci++) {
      var ca = (ci / 16) * Math.PI * 2;
      var cob = addMesh(scene, new THREE.BoxGeometry(0.72, 0.07, 0.52), mat(stoneCols[ci % 3], { rough: 0.45 }), Math.cos(ca) * 3.2, 0.01, Math.sin(ca) * 2.25 + 0.05, 0, -ca, 0);
      cob.receiveShadow = true;
    }

    // Ancient Mossy Stone Arch Ruins on Back-Left & Back-Right
    [-1, 1].forEach(function (side) {
      var arch = new THREE.Group();
      arch.position.set(side * 3.45, 0, -1.75);
      arch.rotation.y = -side * 0.42;
      var ruMat = mat(isBoss ? 0x8b5cf6 : 0xd6d3d1, { rough: 0.55 });
      addMesh(arch, new THREE.BoxGeometry(0.38, 1.45, 0.38), ruMat, -0.52, 0.72, 0);
      addMesh(arch, new THREE.BoxGeometry(0.38, 1.25, 0.38), ruMat, 0.52, 0.62, 0);
      addMesh(arch, new THREE.TorusGeometry(0.52, 0.17, 10, 18, Math.PI), ruMat, 0, 1.32, 0);
      addMesh(arch, new THREE.SphereGeometry(0.24, 10, 10), mat(mossCol, { rough: 0.6 }), -0.52, 1.46, 0.06).scale.set(1.2, 0.55, 1.1);
      addStar3D(arch, 0.14, 0.45, mat(0xfde047, { emissive: 0xfacc15, emissiveIntensity: 0.85 }), side * 0.65, 1.05, 0.2);
      scene.add(arch);
    });

    // Glowing Pastel Crystal Clusters (Pink / Sky-Cyan / Lavender) around Island Rim
    var crySpots = [
      [-4.1, 0.75, 0xf472b6], [-3.8, -0.8, 0x38bdf8],
      [4.1, 0.75, 0xc084fc], [3.85, -0.85, 0xf472b6],
      [-1.4, -2.35, 0x38bdf8], [1.4, -2.35, 0xf9a8d4]
    ];
    crySpots.forEach(function (cs) {
      var cg = new THREE.Group();
      cg.position.set(cs[0], 0, cs[1]);
      var cMat = mat(cs[2], { opacity: 0.88, emissive: cs[2], emissiveIntensity: 0.48, clearcoat: 0.95, rough: 0.12 });
      addMesh(cg, new THREE.ConeGeometry(0.18, 0.76, 6), cMat, 0, 0.38, 0, 0.08, 0, -0.08);
      addMesh(cg, new THREE.ConeGeometry(0.13, 0.52, 6), cMat, 0.16, 0.26, 0.08, 0.15, 0, -0.28);
      addMesh(cg, new THREE.ConeGeometry(0.12, 0.46, 6), cMat, -0.15, 0.22, -0.06, -0.12, 0, 0.26);
      scene.add(cg);
    });

    // Drifting Fluffy Pastel Clouds & Iridescent Sky Bubbles
    var ambience = new THREE.Group();
    var cloudMat = mat(isBoss ? 0xd8b4fe : 0xfff5fb, { rough: 0.6, opacity: 0.92 });
    [[-4.8, 2.3, -4.6, 1.1], [0.2, 2.9, -5.4, 1.35], [4.9, 2.2, -4.4, 1.05]].forEach(function (cl) {
      var cg = new THREE.Group();
      cg.position.set(cl[0], cl[1], cl[2]);
      cg.scale.setScalar(cl[3]);
      addMesh(cg, new THREE.SphereGeometry(0.58, 14, 12), cloudMat, 0, 0, 0);
      addMesh(cg, new THREE.SphereGeometry(0.44, 12, 10), cloudMat, -0.48, -0.1, 0.05);
      addMesh(cg, new THREE.SphereGeometry(0.44, 12, 10), cloudMat, 0.48, -0.1, 0.05);
      ambience.add(cg);
    });
    for (var bb = 0; bb < 6; bb++) {
      addMesh(ambience, new THREE.SphereGeometry(0.13 + (bb % 2) * 0.05, 12, 12), mat(bb % 2 ? 0xfbcfe8 : 0xbae6fd, { opacity: 0.48, clearcoat: 1 }), -3.8 + bb * 1.5, 1.6 + (bb % 3) * 0.45, -2.8 - (bb % 2));
    }
    scene.add(ambience);
    return ambience;
  }

  /* =====================================================================
   * FULL 3D RPG PARTY COMBAT ARENA + ON-STAGE HUD BANNERS & POPUPS
   * ===================================================================== */
  var SKILL_BANNER = {
    fireball: '🔥 烈焰火球術！',
    smash: '💥 蓄力重擊 x2！',
    slash: '⚡ 劍聖一閃 x3！',
    heal: '💚 聖光治癒 +1 ❤️',
    timestop: '⏳ 時間結界 +15s！',
    breath: '🐉 飛龍烈焰息 -3！'
  };

  function mountBattle(hostEl, cfg) {
    if (!hostEl) return;
    mountBattle2D(hostEl, cfg);
    if (!hasWebGL()) return;
    loadThree().then(function () {
      if (!document.body.contains(hostEl)) return;
      var renderer = null;
      try {
        injectStageOverlayCss();
        var w = hostEl.clientWidth || 680;
        var h = hostEl.clientHeight || 245;

        renderer = new THREE.WebGLRenderer({ antialias: true });
        configureRenderer(renderer, w, h);

        var canvasWrap = hostEl.querySelector('[data-3d-stage]') || hostEl;
        canvasWrap.innerHTML = '';
        canvasWrap.style.position = 'relative';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.borderRadius = '16px';
        canvasWrap.appendChild(renderer.domElement);

        // On-Stage RPG Action Banner & Damage/Combo Popup HUD
        var hud = document.createElement('div');
        hud.className = 'bk3d-hud';
        canvasWrap.appendChild(hud);

        function showBanner(text, isRage) {
          if (!text) return;
          var old = hud.querySelector('.bk3d-ban');
          if (old) old.remove();
          var b = document.createElement('div');
          b.className = 'bk3d-ban' + (isRage ? ' rage' : '');
          b.textContent = text;
          hud.appendChild(b);
          setTimeout(function () { if (b.parentNode) b.remove(); }, 1450);
        }

        function showPopup(text, side, kind) {
          var p = document.createElement('div');
          p.className = 'bk3d-pop' + (kind ? ' ' + kind : '');
          p.textContent = text;
          p.style.left = (side === 'hero' ? (24 + Math.random() * 8) : (72 + Math.random() * 8)) + '%';
          p.style.top = (42 + Math.random() * 10) + '%';
          hud.appendChild(p);
          setTimeout(function () { if (p.parentNode) p.remove(); }, 960);
        }

        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(37, w / h, 0.1, 45);

        var camModes = [
          { pos: [0, 2.38, 6.25], look: [0, 0.88, 0] },
          { pos: [-3.0, 2.0, 4.95], look: [0.85, 0.88, 0] },
          { pos: [2.85, 1.85, 5.0], look: [-0.6, 0.92, 0] },
          { pos: [0, 4.6, 5.4], look: [0, 0.55, 0] }
        ];
        var camIdx = 0;

        setupStudioLighting(scene, cfg.stageKind === 'boss');
        var ambience = buildArenaEnvironment(scene, cfg.stageKind, cfg.gradeId);

        var HERO_HOME_X = -1.95;
        var hero = createHero(cfg.classId || 'apprentice', !!cfg.isLegend);
        hero.position.set(HERO_HOME_X, 0, 0.22);
        hero.rotation.y = Math.PI * 0.46;
        scene.add(hero);

        var PET_HOME_X = HERO_HOME_X - 0.82;
        var PET_HOME_Z = 0.88;
        var pet = null;
        if (cfg.petSpecies) {
          pet = createPet(cfg.petSpecies, cfg.petStage != null ? cfg.petStage : 1);
          pet.position.set(PET_HOME_X, 0, PET_HOME_Z);
          pet.rotation.y = Math.PI * 0.42;
          scene.add(pet);
        }

        var ENEMY_HOME_X = 1.95;
        var enemy = createEnemy(cfg.mob, cfg.stageKind === 'boss', cfg.gradeId);
        enemy.position.set(ENEMY_HOME_X, 0, 0.08);
        enemy.rotation.y = -Math.PI * 0.46;
        scene.add(enemy);

        var vfxList = [];
        var anim = { type: 'idle', start: 0, dur: 0, shake: 0 };
        var orbitOffset = 0;
        var dragging = false, lastX = 0;

        renderer.domElement.addEventListener('pointerdown', function (e) { dragging = true; lastX = e.clientX; });
        global.addEventListener('pointermove', function (e) {
          if (!dragging) return;
          orbitOffset = Math.max(-0.75, Math.min(0.75, orbitOffset + (e.clientX - lastX) * 0.006));
          lastX = e.clientX;
        });
        global.addEventListener('pointerup', function () { dragging = false; });

        function spawnParticles(x, y, z, color, count) {
          for (var i = 0; i < (count || 12); i++) {
            var p = addMesh(scene, new THREE.OctahedronGeometry(0.085, 0), mat(color, { emissive: color, emissiveIntensity: 0.95 }), x, y, z);
            vfxList.push({
              mesh: p, life: 0.56, maxLife: 0.56,
              vx: (Math.random() - 0.5) * 4.4,
              vy: 1.3 + Math.random() * 3.2,
              vz: (Math.random() - 0.5) * 3.2,
              kind: 'particle'
            });
          }
        }

        function spawnSlashArc(x, y, color, tiltZ) {
          var arc = addMesh(scene, new THREE.TorusGeometry(0.72, 0.075, 8, 20, Math.PI * 0.92), mat(color, { emissive: color, emissiveIntensity: 1 }), x, y, 0.28, 0.3, Math.PI * 0.4, tiltZ != null ? tiltZ : -0.45);
          vfxList.push({ mesh: arc, life: 0.34, maxLife: 0.34, kind: 'expand' });
        }

        function spawnRingWave(x, y, z, color) {
          var ring = addMesh(scene, new THREE.TorusGeometry(0.48, 0.06, 8, 30), mat(color, { emissive: color, emissiveIntensity: 0.95 }), x, y, z, Math.PI / 2, 0, 0);
          vfxList.push({ mesh: ring, life: 0.52, maxLife: 0.52, kind: 'ring' });
        }

        function spawnLightPillar(x, z, color) {
          var pil = addMesh(scene, new THREE.CylinderGeometry(0.45, 0.65, 3.6, 18, 1, true), mat(color, { opacity: 0.5, emissive: color, emissiveIntensity: 0.95 }), x, 1.7, z);
          vfxList.push({ mesh: pil, life: 0.48, maxLife: 0.48, kind: 'pillar' });
        }

        function spawnShieldDome(x, color) {
          var dome = addMesh(scene, new THREE.SphereGeometry(0.98, 18, 14), mat(color || 0x38bdf8, { opacity: 0.44, emissive: color || 0x38bdf8, emissiveIntensity: 0.7, clearcoat: 1 }), x, 0.85, 0.22);
          vfxList.push({ mesh: dome, life: 0.62, maxLife: 0.62, kind: 'fade' });
        }

        function spawnProjectile(fromX, toX, color, y, z, isStar) {
          var orb = isStar
            ? addStar3D(scene, 0.22, 0.5, mat(color, { emissive: color, emissiveIntensity: 1 }), fromX, y || 0.98, z != null ? z : 0.2)
            : addMesh(scene, new THREE.SphereGeometry(0.22, 14, 14), mat(color, { emissive: color, emissiveIntensity: 1 }), fromX, y || 0.98, z != null ? z : 0.2);
          vfxList.push({ mesh: orb, life: 0.36, maxLife: 0.36, fromX: fromX, toX: toX, color: color, kind: 'proj' });
        }

        function flashTarget(target, ms) {
          setModelFlash(target, true);
          setTimeout(function () { setModelFlash(target, false); }, ms || 150);
        }

        function triggerAction(action, opts) {
          opts = opts || {};
          var now = performance.now() * 0.001;
          var style = hero.userData.atkStyle;
          var col = hero.userData.atkCol;

          if (action === 'hero-attack') {
            var dmg = opts.dmg || (opts.crit ? 2 : 1);
            var streak = opts.streak || 1;
            var mv = opts.moveType || '';
            var mvCol = mv === 'speak' ? 0xc084fc : (mv === 'write' ? 0xf97316 : (mv === 'listen' ? 0x38bdf8 : col));
            var hasPetCoop = !!(pet && (opts.petAssist || (pet.userData.stage >= 1 && streak >= 2)));
            anim = {
              type: (hero.userData.ranged || mv === 'listen' || mv === 'speak') ? 'hero-cast' : 'hero-melee',
              style: mv === 'speak' ? 'holy' : style,
              col: mvCol,
              start: now,
              dur: 0.74,
              shake: mv === 'speak' ? 0.28 : (mv === 'write' || opts.crit ? 0.2 : 0.1),
              petAssist: hasPetCoop,
              dmg: dmg,
              crit: !!(opts.crit || mv === 'write' || mv === 'speak'),
              streak: streak
            };

            if (anim.type === 'hero-cast') {
              spawnRingWave(HERO_HOME_X, 0.1, 0.22, mvCol);
              spawnProjectile(HERO_HOME_X + 0.5, ENEMY_HOME_X - 0.25, mvCol, 1.05, 0.2, mv === 'speak' || style === 'star');
              if (mv === 'listen') {
                setTimeout(function () { spawnRingWave(HERO_HOME_X + 1.4, 0.85, 0.15, 0x7dd3fc); }, 80);
              }
              if (mv === 'speak' || style === 'star' || opts.crit) {
                setTimeout(function () { spawnProjectile(HERO_HOME_X + 0.45, ENEMY_HOME_X - 0.2, 0xfef08a, 1.32, 0.05, true); }, 85);
              }
            }
            if (hasPetCoop && pet) {
              var pCol = pet.userData.species === 'dragon' ? 0xf97316 : (pet.userData.species === 'bird' ? 0x38bdf8 : 0xfacc15);
              setTimeout(function () {
                spawnProjectile(PET_HOME_X + 0.4, ENEMY_HOME_X - 0.2, pCol, 0.68, 0.45, pet.userData.species === 'bird');
              }, 110);
            }
            var mvLabel = mv === 'speak' ? '🎤 口語超暴擊 ×2.0！'
              : (mv === 'write' ? '✍️ 串字重擊 ×1.6！'
              : (mv === 'listen' ? '🎧 音波共鳴擊 ×1.2！'
              : ( mv === 'read' ? '📖 閱讀斬擊！' : '')));
            showBanner(
              mvLabel ? (mvLabel + (hasPetCoop ? ' 🐾拍檔合擊' : ''))
                : (hasPetCoop ? ('⚔️ 連攜合擊！' + (streak >= 3 ? ' 🔥COMBO ×' + streak : ''))
                : (opts.crit ? '💥 會心重擊！' : (streak >= 3 ? '🔥 連擊 COMBO ×' + streak + '！' : '⚔️ 勇者攻擊！')))
            );
          } else if (action === 'capture') {
            showBanner('🔮 投擲共鳴星晶！');
            spawnProjectile(HERO_HOME_X + 0.45, ENEMY_HOME_X, 0xc084fc, 1.18, 0.14, true);
            setTimeout(function () {
              spawnRingWave(ENEMY_HOME_X, 0.16, 0.08, 0xa855f7);
              spawnLightPillar(ENEMY_HOME_X, 0.08, 0x38bdf8);
              spawnParticles(ENEMY_HOME_X, 0.92, 0.08, 0xfde047, 22);
            }, 340);
          } else if (action === 'enemy-attack') {
            anim = { type: 'enemy-attack', start: now, dur: 0.76, shake: 0.16, shielded: !!opts.shielded, revived: !!opts.revived };
            spawnProjectile(ENEMY_HOME_X - 0.5, HERO_HOME_X + 0.3, enemy.userData.enraged ? 0xfacc15 : 0xf43f5e, 0.96, 0.15, false);
            showBanner(opts.shielded ? '🛡️ 護盾完美格擋！' : '👾 敵人反擊！', enemy.userData.enraged);
          } else if (action === 'skill') {
            var sk = opts.skill;
            showBanner(SKILL_BANNER[sk] || '✨ 發動技能！');
            if (sk === 'fireball' || sk === 'breath') {
              anim = { type: 'hero-cast', style: 'dragon', col: 0xf97316, start: now, dur: 0.74, shake: 0.22, dmg: sk === 'breath' ? 3 : 0 };
              spawnProjectile(HERO_HOME_X + 0.45, ENEMY_HOME_X - 0.1, 0xf97316, 1.12, 0.15, false);
              spawnProjectile(HERO_HOME_X + 0.3, ENEMY_HOME_X - 0.15, 0xfef08a, 0.92, 0.28, false);
              spawnRingWave(ENEMY_HOME_X, 0.15, 0.08, 0xef4444);
            } else if (sk === 'heal') {
              spawnRingWave(HERO_HOME_X, 0.12, 0.22, 0x22c55e);
              spawnLightPillar(HERO_HOME_X, 0.22, 0x4ade80);
              spawnParticles(HERO_HOME_X, 0.85, 0.22, 0x86efac, 16);
              showPopup('+1 ❤️', 'hero', 'heal');
            } else if (sk === 'smash' || sk === 'slash') {
              spawnRingWave(HERO_HOME_X, 0.12, 0.22, 0xfacc15);
              spawnParticles(HERO_HOME_X, 0.9, 0.22, 0xfde047, 14);
            } else if (sk === 'timestop') {
              spawnShieldDome(0, 0x818cf8);
            }
          } else if (action === 'win') {
            anim = { type: 'win', start: now, dur: 2.6, shake: 0.22 };
            spawnParticles(ENEMY_HOME_X, 0.95, 0.08, 0xfacc15, 28);
            spawnRingWave(ENEMY_HOME_X, 0.15, 0.08, 0xfacc15);
            showBanner('🏆 戰鬥勝利！STAGE CLEAR！');
          }
        }

        function setBossHpRatio(ratio) {
          if (!enemy || !enemy.userData) return;
          var shouldRage = enemy.userData.isBoss && ratio > 0 && ratio <= 0.5;
          if (shouldRage && !enemy.userData.enraged) {
            enemy.userData.enraged = true;
            if (enemy.userData.rageGroup) enemy.userData.rageGroup.visible = true;
            spawnRingWave(ENEMY_HOME_X, 0.15, 0.08, 0xef4444);
            showBanner('💢 大魔王進入暴走狀態！', true);
          }
        }

        var onResize = function () {
          if (!canvasWrap || !document.body.contains(canvasWrap)) return;
          var nw = canvasWrap.clientWidth || w, nh = canvasWrap.clientHeight || h;
          if (nw > 0 && nh > 0) {
            camera.aspect = nw / nh;
            camera.updateProjectionMatrix();
            renderer.setSize(nw, nh);
          }
        };
        global.addEventListener('resize', onResize);

        var inst = {
          canvas: renderer.domElement,
          renderer: renderer,
          trigger: triggerAction,
          setBossHpRatio: setBossHpRatio,
          cycleCamera: function () { camIdx = (camIdx + 1) % camModes.length; },
          update: function (t) {
            animateIdleModel(hero, t, 0);
            if (pet) animateIdleModel(pet, t, 1.2);
            animateIdleModel(enemy, t, 2.4);
            if (ambience) ambience.position.y = Math.sin(t * 0.9) * 0.09;

            hero.position.x = HERO_HOME_X;
            hero.rotation.z = 0;
            enemy.position.x = ENEMY_HOME_X;
            enemy.rotation.z = 0;

            var elapsed = t - anim.start;
            if (anim.type !== 'idle' && elapsed < anim.dur) {
              var u = elapsed / anim.dur;
              if (anim.type === 'hero-melee') {
                var lunge = Math.sin(u * Math.PI);
                hero.position.x = HERO_HOME_X + lunge * 2.95;
                hero.position.y = Math.sin(u * Math.PI) * (anim.style === 'dragon' ? 0.62 : 0.36);
                hero.userData.armR.rotation.x = -1.7 + u * 3.5;
                if (anim.style === 'twin-slash') hero.userData.armL.rotation.x = -1.5 + u * 3.3;

                if (pet) {
                  pet.position.x = PET_HOME_X + (anim.petAssist ? lunge * 2.1 : lunge * 0.35);
                  pet.position.y = Math.abs(Math.sin(u * Math.PI * 2)) * (anim.petAssist ? 0.48 : 0.2);
                }

                if (u > 0.42 && !anim.hitDone) {
                  anim.hitDone = true;
                  flashTarget(enemy, 160);
                  spawnSlashArc(ENEMY_HOME_X - 0.35, 0.98, anim.col, -0.45);
                  if (anim.style === 'twin-slash' || anim.crit) spawnSlashArc(ENEMY_HOME_X - 0.3, 1.02, 0xfef08a, 0.52);
                  if (anim.style === 'holy-slash') spawnLightPillar(ENEMY_HOME_X, 0.08, 0xfde047);
                  if (anim.style === 'smash' || anim.style === 'dragon') spawnRingWave(ENEMY_HOME_X, 0.12, 0.08, anim.col);
                  spawnParticles(ENEMY_HOME_X, 0.96, 0.08, anim.col, anim.crit ? 20 : 14);
                  if (anim.dmg) showPopup((anim.crit ? 'CRIT! ' : '') + '-' + anim.dmg, 'enemy');
                }
                if (u > 0.42) {
                  var rec = Math.sin(((u - 0.42) / 0.58) * Math.PI);
                  enemy.position.x = ENEMY_HOME_X + rec * 0.48;
                  enemy.rotation.z = -rec * 0.32;
                }
              } else if (anim.type === 'hero-cast') {
                hero.position.y = Math.sin(u * Math.PI) * 0.22;
                hero.userData.armR.rotation.x = -1.45 * Math.sin(u * Math.PI);
                if (pet) {
                  pet.position.x = PET_HOME_X + (anim.petAssist ? Math.sin(u * Math.PI) * 1.35 : 0);
                  pet.position.y = Math.sin(u * Math.PI) * (anim.petAssist ? 0.46 : 0.2);
                }
                if (u > 0.46 && !anim.hitDone) {
                  anim.hitDone = true;
                  flashTarget(enemy, 160);
                  if (anim.style === 'holy' || anim.style === 'nature') spawnLightPillar(ENEMY_HOME_X, 0.08, anim.col);
                  spawnRingWave(ENEMY_HOME_X, 0.14, 0.08, anim.col);
                  spawnParticles(ENEMY_HOME_X, 0.96, 0.08, anim.col, 18);
                  if (anim.dmg) showPopup((anim.crit ? 'CRIT! ' : '') + '-' + anim.dmg, 'enemy');
                }
                if (u > 0.46) {
                  var rec2 = Math.sin(((u - 0.46) / 0.54) * Math.PI);
                  enemy.position.x = ENEMY_HOME_X + rec2 * 0.45;
                  enemy.rotation.z = -rec2 * 0.28;
                }
              } else if (anim.type === 'enemy-attack') {
                // Enemy wind-up (0..0.2) -> fierce lunge (0.2..1)
                var elunge = u < 0.2 ? -Math.sin((u / 0.2) * Math.PI * 0.5) * 0.28 : Math.sin(((u - 0.2) / 0.8) * Math.PI) * 2.55;
                enemy.position.x = ENEMY_HOME_X - elunge;
                if (u > 0.48 && !anim.hitDone) {
                  anim.hitDone = true;
                  if (anim.shielded) {
                    spawnShieldDome(HERO_HOME_X, 0x38bdf8);
                    showPopup('🛡️ BLOCK!', 'hero', 'block');
                  } else {
                    flashTarget(hero, 180);
                    spawnParticles(HERO_HOME_X, 0.92, 0.22, 0xf43f5e, 16);
                    showPopup('-1 ❤️', 'hero', 'hurt');
                  }
                  if (anim.revived) {
                    spawnLightPillar(HERO_HOME_X, 0.22, 0xfde047);
                    spawnRingWave(HERO_HOME_X, 0.15, 0.22, 0xfde047);
                  }
                }
                if (u > 0.48 && !anim.shielded) {
                  var hrec = Math.sin(((u - 0.48) / 0.52) * Math.PI);
                  hero.position.x = HERO_HOME_X - hrec * 0.42;
                  hero.rotation.z = hrec * 0.28;
                }
              } else if (anim.type === 'win') {
                hero.position.y = Math.abs(Math.sin(t * 9.5)) * 0.4;
                if (pet) pet.position.y = Math.abs(Math.cos(t * 9.5)) * 0.36;
                var shrink = Math.max(0.01, 1 - Math.min(1, u * 1.6));
                enemy.scale.setScalar(shrink);
                enemy.rotation.y += 0.28;
              }
            } else if (anim.type !== 'win') {
              anim.type = 'idle';
              hero.position.y = 0;
              if (pet) { pet.position.x = PET_HOME_X; pet.position.y = 0; }
            }

            var dt = 0.016;
            vfxList = vfxList.filter(function (v) {
              v.life -= dt;
              if (v.life <= 0) {
                scene.remove(v.mesh);
                return false;
              }
              var k = 1 - v.life / v.maxLife;
              if (v.kind === 'particle') {
                v.mesh.position.x += v.vx * dt;
                v.mesh.position.y += v.vy * dt;
                v.mesh.position.z += v.vz * dt;
                v.vy -= 7.5 * dt;
                v.mesh.scale.setScalar(Math.max(0.01, 1 - k));
              } else if (v.kind === 'proj') {
                v.mesh.position.x = v.fromX + (v.toX - v.fromX) * k;
                v.mesh.position.y += Math.sin(k * Math.PI) * 0.045;
                v.mesh.rotation.z += 0.22;
              } else if (v.kind === 'expand' || v.kind === 'ring') {
                v.mesh.scale.setScalar(0.6 + k * 2.1);
              } else if (v.kind === 'pillar') {
                v.mesh.scale.set(1 - k * 0.55, 1 + k * 0.3, 1 - k * 0.55);
              } else if (v.kind === 'fade') {
                v.mesh.scale.setScalar(0.85 + k * 0.35);
              }
              return true;
            });

            var cm = camModes[camIdx];
            var shakeAmt = (anim.type !== 'idle' && elapsed < 0.55) ? (anim.shake || 0) * (1 - elapsed / 0.55) : 0;
            var sx = (Math.random() - 0.5) * shakeAmt;
            var sy = (Math.random() - 0.5) * shakeAmt;
            camera.position.set(cm.pos[0] + orbitOffset * 2.4 + sx, cm.pos[1] + sy, cm.pos[2]);
            camera.lookAt(cm.look[0], cm.look[1], cm.look[2]);

            renderer.render(scene, camera);
          }
        };

        currentBattleScene = inst;
        activeInstances.push(inst);
        ensureLoop();
      } catch (err) {
        try { console.error('[quest-3d] 3D battle failed, using 2D arena', err); } catch (_) {}
        releaseRenderer(renderer);
        mountBattle2D(hostEl, cfg);
      }
    }).catch(function (e) { try { console.warn('[quest-3d] 3D unavailable, using 2D arena', e); } catch (_) {} });
  }

  function playBattleAction(action, opts) {
    if (currentBattleScene && currentBattleScene.trigger) {
      currentBattleScene.trigger(action, opts);
    }
  }

  function cycleBattleCamera() {
    if (currentBattleScene && currentBattleScene.cycleCamera) {
      currentBattleScene.cycleCamera();
    }
  }

  function mountPortrait(hostEl, opts) {
    opts = opts || {};
    var spec = opts.kind === 'pet'
      ? { type: 'pet', species: opts.species || 'dragon', stage: opts.stage != null ? opts.stage : 1, width: opts.width, height: opts.height }
      : (opts.kind === 'enemy'
          ? { type: 'enemy', mob: opts.mob, isBoss: !!opts.isBoss, gradeId: opts.gradeId, width: opts.width, height: opts.height }
          : { type: 'hero', classId: opts.cls || 'apprentice', isLegend: !!opts.legend, width: opts.width, height: opts.height });
    mountViewer(hostEl, spec);
    return {
      react: function () { if (hostEl && hostEl.__bkReact) hostEl.__bkReact(); }
    };
  }

  function mountBattleScene(hostEl, opts) {
    opts = opts || {};
    mountBattle(hostEl, {
      classId: opts.cls || 'apprentice',
      isLegend: !!opts.legend,
      petSpecies: opts.pet || null,
      petStage: opts.petStage != null ? opts.petStage : 0,
      mob: opts.mob || '🟢',
      stageKind: opts.isBoss ? 'boss' : (opts.stageKind || 'vocab'),
      gradeId: opts.gradeId || 'P1'
    });
    return {
      playHeroAttack: function (o) {
        o = o || {};
        playBattleAction('hero-attack', {
          dmg: o.mult || 1,
          crit: !!(o.crit || (o.mult || 1) >= 1.5),
          streak: o.streak || 1,
          moveType: o.moveType || '',
          petAssist: !!(o.petAssist || (o.mult || 1) >= 1.5)
        });
        if (o.hpRatio != null && currentBattleScene && currentBattleScene.setBossHpRatio) {
          currentBattleScene.setBossHpRatio(o.hpRatio);
        }
      },
      playCapture: function () {
        playBattleAction('capture', {});
      },
      playEnemyAttack: function (o) {
        o = o || {};
        playBattleAction('enemy-attack', { shielded: !!o.blocked, revived: !!o.revived });
      },
      playSkillVfx: function (sk, o) {
        playBattleAction('skill', { skill: sk });
        if (o && o.hpRatio != null && currentBattleScene && currentBattleScene.setBossHpRatio) {
          currentBattleScene.setBossHpRatio(o.hpRatio);
        }
      },
      setBossHpRatio: function (r) {
        if (currentBattleScene && currentBattleScene.setBossHpRatio) currentBattleScene.setBossHpRatio(r);
      },
      playVictory: function () { playBattleAction('win'); },
      playDefeat: function () { playBattleAction('enemy-attack', { shielded: false }); },
      cycleCamera: cycleBattleCamera,
      enemyArtKey: enemyArtKey
    };
  }

  global.BKQuest3D = {
    loadThree: loadThree,
    enemyArtKey: enemyArtKey,
    createHero: createHero,
    createPet: createPet,
    createEnemy: createEnemy,
    mountViewer: mountViewer,
    mountPortrait: mountPortrait,
    mountBattle: mountBattle,
    mountBattleScene: mountBattleScene,
    playBattleAction: playBattleAction,
    cycleBattleCamera: cycleBattleCamera
  };
})(window);
