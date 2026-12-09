(() => {
  'use strict';

  /* =========================================================================
     3D MODELS (.GLB) & FUTURE TEXTURE PACK HOOKS
     ========================================================================= */
  /* =========================================================================
     GAME VERSION & ABOUT DETAILS (ভবিষ্যতে নতুন আপডেটে শুধু এখানে Version ও টেক্সট বদলাবেন)
     ========================================================================= */
  const GAME_ABOUT_INFO = {
    title: 'Free s MAX — India Edition',
    version: 'v1.0.0',
    build: 'Build 100 • Offline Edition',
    developer: 'SSBM',
    mapInfo: 'India Open Map — Victoria Memorial, Howrah, Delhi, Mumbai, Jaipur, Goa, Red Fort, Chennai & Ladakh',
    description: 'Free s MAX is a 3D mobile Battle Royale game set on an India-themed open map featuring Victoria Memorial, 20 tactical AI bots, parachute skydiving, vehicles, vending machines, custom HUD editor, and realistic golden-hour lighting.',
    features: [
      'Custom 3D Character (.glb), Gun (.glb) & Gloo Wall Image Skins',
      'Low-End Device Optimization (Smooth / Standard / Ultra HD)',
      'Rock-Solid Aim Lock, Drag Headshot & 8x AWM Sniper Scope',
      'Permanent Progress Save (Level, XP, Stats, Badges & Custom HUD)'
    ],
    whatsNew: 'v1.0.0 — Large India map, Vault & Skins system, Profile progress tracker, and realistic lighting.'
  };

  const CUSTOM_GLB_CONFIG = {
    playerModelUrl: './player.glb',
    botModelUrl: './bot.glb',
    playerFaceRotation: Math.PI, // Sketchfab +Z মডেলকে সামনে (-Z) ঘোরানোর জন্য
    botFaceRotation: Math.PI
  };

  /* =========================================================================
     CHARACTER SKINS (.GLB), GUN 3D SKINS (.GLB) & GLOO WALL IMAGE SKINS
     (নতুন ফাইল আপলোড করে নিচের লিস্টে শুধু ফাইল নাম বসালেই নতুন স্কিন যোগ হয়ে যাবে!)
     ========================================================================= */
  const CHARACTER_SKINS = [
    { id: 'default', name: 'DEFAULT PLAYER', modelUrl: './player.glb',  faceRot: Math.PI },
    { id: 'char2',   name: 'CHARACTER 2',    modelUrl: './player2.glb', faceRot: Math.PI },
    { id: 'char3',   name: 'CHARACTER 3',    modelUrl: './player3.glb', faceRot: Math.PI }
  ];

  const GUN_SKINS = {
    AK47: [
      { id: 'default',    name: 'AK47 Classic', modelUrl: './ak47.glb' },
      { id: 'ak47_skin2', name: 'AK47 Skin 2',  modelUrl: './ak47_skin2.glb' },
      { id: 'ak47_skin3', name: 'AK47 Skin 3',  modelUrl: './ak47_skin3.glb' }
    ],
    SCAR: [
      { id: 'default',    name: 'SCAR Classic', modelUrl: null },
      { id: 'scar_skin2', name: 'SCAR Skin 2',  modelUrl: './scar_skin2.glb' }
    ],
    MP40: [
      { id: 'default',    name: 'MP40 Classic', modelUrl: null },
      { id: 'mp40_skin2', name: 'MP40 Skin 2',  modelUrl: './mp40_skin2.glb' }
    ],
    M1887: [
      { id: 'default',     name: 'M1887 Classic', modelUrl: null },
      { id: 'm1887_skin2', name: 'M1887 Skin 2',  modelUrl: './m1887_skin2.glb' }
    ],
    AWM: [
      { id: 'default',   name: 'AWM Classic', modelUrl: null },
      { id: 'awm_skin2', name: 'AWM Skin 2',  modelUrl: './awm_skin2.glb' }
    ],
    DEAGLE: [
      { id: 'default',      name: 'D.EAGLE Classic', modelUrl: null },
      { id: 'deagle_skin2', name: 'D.EAGLE Skin 2',  modelUrl: './deagle_skin2.glb' }
    ]
  };

  const GLOO_SKINS = [
    { id: 'default', name: 'Ice Classic', textureUrl: null },
    { id: 'gloo1',   name: 'Gloo Skin 1', textureUrl: './gloo1.jpg' },
    { id: 'gloo2',   name: 'Gloo Skin 2', textureUrl: './gloo2.jpg' },
    { id: 'gloo3',   name: 'Gloo Skin 3', textureUrl: './gloo3.jpg' }
  ];

  const LOADOUT_STORAGE_KEY = 'freesmax_loadout_v2';
  const loadoutState = (() => {
    const def = {
      charId: 'default',
      glooId: 'default',
      gunSkins: { AK47: 'default', SCAR: 'default', MP40: 'default', M1887: 'default', AWM: 'default', DEAGLE: 'default' }
    };
    try {
      const saved = JSON.parse(localStorage.getItem(LOADOUT_STORAGE_KEY) || 'null');
      if (saved) {
        return {
          charId: saved.charId || def.charId,
          glooId: saved.glooId || def.glooId,
          gunSkins: Object.assign({}, def.gunSkins, saved.gunSkins || {})
        };
      }
    } catch {}
    return def;
  })();

  function saveLoadoutState() {
    try { localStorage.setItem(LOADOUT_STORAGE_KEY, JSON.stringify(loadoutState)); } catch {}
  }

  /* =========================================================================
     PERSISTENT PLAYER PROFILE (NAME, LEVEL, XP, GOLD, DIAMONDS) & SETTINGS
     (App update করলেও localStorage-এ সব ডেটা নিরাপদে সেভ থাকবে!)
     ========================================================================= */
  const PROFILE_STORAGE_KEY = 'freesmax_profile_v1';
  const SETTINGS_STORAGE_KEY = 'freesmax_settings_v1';

  const PROFILE_ACHIEVEMENTS = [
    { id: 'first_match', title: 'FIRST DROP',       desc: 'Play 1 match',           check: p => p.matches >= 1,         prog: p => `${Math.min(1, p.matches)}/1` },
    { id: 'first_win',   title: 'FIRST BOOYAH',     desc: 'Win 1 match',            check: p => p.wins >= 1,            prog: p => `${Math.min(1, p.wins)}/1` },
    { id: 'killer_10',   title: 'SHARP SHOOTER',    desc: 'Get 10 total kills',     check: p => p.totalKills >= 10,     prog: p => `${Math.min(10, p.totalKills)}/10` },
    { id: 'killer_50',   title: 'BATTLE LEGEND',    desc: 'Get 50 total kills',     check: p => p.totalKills >= 50,     prog: p => `${Math.min(50, p.totalKills)}/50` },
    { id: 'hs_master',   title: 'HEADSHOT PRO',     desc: 'Land 15 headshots',      check: p => p.totalHeadshots >= 15, prog: p => `${Math.min(15, p.totalHeadshots)}/15` },
    { id: 'lv5_vet',     title: 'VETERAN LV.5',     desc: 'Reach Level 5',          check: p => p.level >= 5,           prog: p => `LV.${Math.min(5, p.level)}/5` },
    { id: 'rich_gold',   title: 'GOLDEN WARRIOR',   desc: 'Collect 5,000 Gold',     check: p => p.gold >= 5000,         prog: p => `${Math.min(5000, p.gold)}/5000` }
  ];

  function getProfileRank(p) {
    const score = (p.level - 1) * 100 + p.wins * 180 + p.totalKills * 12;
    if (score >= 2200) return { name: 'GRANDMASTER', bg: '#7f1d1d', fg: '#fef08a' };
    if (score >= 1400) return { name: 'HEROIC',      bg: '#b91c1c', fg: '#ffffff' };
    if (score >= 850)  return { name: 'DIAMOND',     bg: '#0369a1', fg: '#e0f2fe' };
    if (score >= 450)  return { name: 'PLATINUM',    bg: '#0f766e', fg: '#ccfbf1' };
    if (score >= 200)  return { name: 'GOLD',        bg: '#b45309', fg: '#fef3c7' };
    if (score >= 70)   return { name: 'SILVER',      bg: '#475569', fg: '#f8fafc' };
    return { name: 'BRONZE', bg: '#78350f', fg: '#fde68a' };
  }

  function genPlayerUid() {
    return String(10000000 + Math.floor(Math.random() * 89999999));
  }

  const profileState = (() => {
    const def = {
      uid: genPlayerUid(),
      name: 'PRO_PLAYER',
      bio: 'Ready for Booyah!',
      level: 1,
      xp: 0,
      gold: 1000,
      diamonds: 100,
      matches: 0,
      wins: 0,
      totalKills: 0,
      totalHeadshots: 0,
      totalHits: 0,
      totalDamage: 0,
      bestKills: 0,
      totalSurviveSec: 0
    };
    try {
      const saved = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || 'null');
      if (saved) {
        return {
          uid: (typeof saved.uid === 'string' && saved.uid.trim()) ? saved.uid.trim() : def.uid,
          name: (typeof saved.name === 'string' && saved.name.trim()) ? saved.name.trim() : def.name,
          bio: (typeof saved.bio === 'string') ? saved.bio : def.bio,
          level: Math.max(1, Number(saved.level) || def.level),
          xp: Math.max(0, Number(saved.xp) || 0),
          gold: Math.max(0, Number(saved.gold) || 0),
          diamonds: Math.max(0, Number(saved.diamonds) || 0),
          matches: Math.max(0, Number(saved.matches) || 0),
          wins: Math.max(0, Number(saved.wins) || 0),
          totalKills: Math.max(0, Number(saved.totalKills) || 0),
          totalHeadshots: Math.max(0, Number(saved.totalHeadshots) || 0),
          totalHits: Math.max(0, Number(saved.totalHits) || 0),
          totalDamage: Math.max(0, Number(saved.totalDamage) || 0),
          bestKills: Math.max(0, Number(saved.bestKills) || 0),
          totalSurviveSec: Math.max(0, Number(saved.totalSurviveSec) || 0)
        };
      }
    } catch {}
    return def;
  })();

  function saveProfileState() {
    try { localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileState)); } catch {}
  }

  let _lobbyProfileNodes = null;
  function findLobbyProfileNodes() {
    if (_lobbyProfileNodes) return _lobbyProfileNodes;
    const nameEl = document.getElementById('player-name-text');
    if (!nameEl) return null;

    const setBtnRef = document.getElementById('lobby-settings-btn');
    let card = nameEl.parentElement;
    for (let i = 0; i < 4 && card && card.id !== 'lobby-screen'; i++) {
      if (/LV\.\s*\d+/i.test(card.textContent || '')) break;
      if (card.parentElement && setBtnRef && card.parentElement.contains(setBtnRef)) break;
      card = card.parentElement;
    }
    if (!card || card.id === 'lobby-screen') return null;

    let levelNode = null;
    const numNodes = [];
    const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      if (nameEl.contains(node)) continue;
      const txt = (node.nodeValue || '').trim();
      if (!txt) continue;
      if (!levelNode && /^LV\.\s*\d+$/i.test(txt)) {
        levelNode = node;
      } else if (/^[\d,]+$/.test(txt)) {
        numNodes.push(node);
      }
    }
    _lobbyProfileNodes = {
      card,
      levelNode,
      goldNode: numNodes[0] || null,
      diaNode: numNodes[1] || null
    };
    return _lobbyProfileNodes;
  }

  function syncLobbyProfileUI() {
    const nameEl = document.getElementById('player-name-text');
    if (nameEl) nameEl.textContent = profileState.name;
    const nameInp = document.getElementById('player-name-input');
    if (nameInp && document.activeElement !== nameInp) nameInp.value = profileState.name;

    const nodes = findLobbyProfileNodes();
    if (!nodes) return;
    if (nodes.levelNode) nodes.levelNode.nodeValue = `LV.${profileState.level}`;
    if (nodes.goldNode)  nodes.goldNode.nodeValue  = profileState.gold.toLocaleString('en-IN');
    if (nodes.diaNode)   nodes.diaNode.nodeValue   = profileState.diamonds.toLocaleString('en-IN');
  }

  // ধাপ ৪-এ ব্যাকগ্রাউন্ড টেক্সচার প্যাক আপলোড করলে এখানে ফাইল পাথ বসবে
  const CUSTOM_TEXTURE_CONFIG = {
    grass: null,
    road: null,
    marble: null,
    wall: null,
    roof: null,
    wood: null
  };

  const SoundHooks = {
    onShoot: () => {}, onHit: () => {}, onReload: () => {},
    onGloo: () => {}, onExplosion: () => {}, onLoot: () => {},
    onBuy: () => {}, onJumpPad: () => {}
  };

  /* =========================================================================
     STRICT LANDSCAPE ORIENTATION LOCK
     ========================================================================= */
  const btnForceLandscape = document.getElementById('btn-force-landscape');
  function requestLandscapeLock() {
    const el = document.documentElement;
    const fs = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    const lockNow = () => {
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
      }
    };
    if (fs) {
      Promise.resolve(fs.call(el)).then(lockNow).catch(lockNow);
    } else {
      lockNow();
    }
  }
  btnForceLandscape.addEventListener('click', requestLandscapeLock);

  /* =========================================================================
     SETTINGS, WEAPONS & VENDING SHOP CATALOG
     ========================================================================= */
  let hasSavedGraphicsPref = false;
  const settings = (() => {
    const def = {
      graphics: 'standard',
      aimMode: 'default', // 'default' (Rock-Solid Aim Lock + Drag Headshot) | 'full'
      playerName: profileState.name,
      sens: { general: 90, reddot: 84, s2x: 85, s4x: 85, sniper: 80, freelook: 85 }
    };
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || 'null');
      if (saved) {
        if (saved.graphics) hasSavedGraphicsPref = true;
        return {
          graphics: saved.graphics || def.graphics,
          aimMode: saved.aimMode === 'full' ? 'full' : 'default',
          playerName: profileState.name,
          sens: Object.assign({}, def.sens, saved.sens || {})
        };
      }
    } catch {}
    return def;
  })();

  function saveSettingsState() {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({
        graphics: settings.graphics,
        aimMode: settings.aimMode,
        sens: settings.sens
      }));
    } catch {}
  }

  const WEAPONS = {
    FIST:   { id: 'FIST',   name: 'FIST',    tag: 'MELEE',   slotType: 'melee',  damage: 45,  headMult: 1.8, rate: 0.38, mag: 0,  range: 3.2, spread: 0,     zoomFov: 62, sniper: false, color: 0xfdba74, accent: 0x1e293b, pellets: 1 },
    DEAGLE: { id: 'DEAGLE', name: 'D.EAGLE', tag: 'PISTOL',  slotType: 'pistol', damage: 55,  headMult: 2.7, rate: 0.28, mag: 7,  range: 92,  spread: 0.008, zoomFov: 48, sniper: false, color: 0xb0bec5, accent: 0x1e293b, pellets: 1 },
    MP40:   { id: 'MP40',   name: 'MP40',    tag: 'SMG',     slotType: 'main',   damage: 25,  headMult: 2.5, rate: 0.075,mag: 24, range: 80,  spread: 0.012, zoomFov: 46, sniper: false, color: 0x263238, accent: 0xef4444, pellets: 1 },
    AK47:   { id: 'AK47',   name: 'AK47',    tag: 'AR',      slotType: 'main',   damage: 36,  headMult: 2.8, rate: 0.12, mag: 30, range: 150, spread: 0.008, zoomFov: 36, sniper: false, color: 0x2d2d30, accent: 0x9a4c1d, pellets: 1 },
    SCAR:   { id: 'SCAR',   name: 'SCAR',    tag: 'AR',      slotType: 'main',   damage: 33,  headMult: 2.7, rate: 0.105,mag: 30, range: 145, spread: 0.006, zoomFov: 34, sniper: false, color: 0xd97706, accent: 0x1e293b, pellets: 1 },
    M1887:  { id: 'M1887',  name: 'M1887',   tag: 'SHOTGUN', slotType: 'main',   damage: 26,  headMult: 2.0, rate: 0.52, mag: 2,  range: 36,  spread: 0.048, zoomFov: 52, sniper: false, color: 0x5c2b16, accent: 0x94a3b8, pellets: 6 },
    AWM:    { id: 'AWM',    name: 'AWM',     tag: 'SNIPER',  slotType: 'main',   damage: 130, headMult: 3.0, rate: 1.08, mag: 5,  range: 270, spread: 0.001, zoomFov: 15, sniper: true,  color: 0x166534, accent: 0x0f172a, pellets: 1 }
  };

  const SHOP_CATALOG = [
    { id: 'DEAGLE', label: 'Desert Eagle', sub: 'High Headshot', price: 200, kind: 'weapon' },
    { id: 'MP40',   label: 'MP40 SMG',     sub: 'Fast Close',    price: 400, kind: 'weapon' },
    { id: 'AK47',   label: 'AK47 Rifle',   sub: 'Heavy AR',      price: 500, kind: 'weapon' },
    { id: 'SCAR',   label: 'SCAR Rifle',   sub: 'Low Recoil',    price: 500, kind: 'weapon' },
    { id: 'M1887',  label: 'M1887',        sub: '2-Shot SG',     price: 500, kind: 'weapon' },
    { id: 'AWM',    label: 'AWM Sniper',   sub: '8x Scope',      price: 800, kind: 'weapon' },
    { id: 'MEDKIT', label: 'Medkit x2',    sub: '+75 HP each',   price: 100, kind: 'item' },
    { id: 'GLOO',   label: 'Gloo Wall x3', sub: 'Ice Shield',    price: 150, kind: 'item' },
    { id: 'AMMO',   label: 'Ammo +60',     sub: 'Active Gun',    price: 100, kind: 'item' },
    { id: 'ARMOR',  label: 'Lv.2 Armor',   sub: 'Helm + Vest',   price: 200, kind: 'item' }
  ];

  const SVG_FIST = '<path d="M19 8.5c0-1.1-.9-2-2-2-.4 0-.7.1-1 .3V6c0-1.1-.9-2-2-2-.6 0-1.1.2-1.4.6C12.2 4.2 11.7 4 11 4c-1.1 0-2 .9-2 2v.4C8.7 6.1 8.4 6 8 6c-1.1 0-2 .9-2 2v5c0 3.9 3.1 7 7 7 3.3 0 6-2.7 6-6V8.5z"/>';
  const SVG_BULLET = '<path d="M18.6 5.4c-1.8-1.8-5.2-1.6-7.8 1L5 12.2l6.8 6.8 5.8-5.8c2.6-2.6 2.8-6 1-7.8zM3.6 13.6L2 15.2 8.8 22l1.6-1.6-6.8-6.8z"/>';

  /* =========================================================================
     HD PROCEDURAL TEXTURES + BUMP MAPS (READY FOR EXTERNAL TEXTURE PACK)
     ========================================================================= */
  function makeTex(size, drawFn, rx = 1, ry = 1) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    drawFn(ctx, size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  const TEX = {
    grass: makeTex(512, (ctx, s) => {
      ctx.fillStyle = '#3b6a24'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 120; i++) {
        const x = Math.random() * s, y = Math.random() * s, r = 16 + Math.random() * 44;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, i % 5 === 0 ? 'rgba(116,96,62,0.28)' : (i % 2 === 0 ? 'rgba(84,138,44,0.34)' : 'rgba(28,62,16,0.38)'));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 2800; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(130,178,66,0.42)' : 'rgba(24,52,14,0.44)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 2, 6);
      }
    }, 34, 34),

    road: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#2e343e'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 2600; i++) {
        const v = 38 + Math.floor(Math.random() * 28);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
        ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
      }
      ctx.fillStyle = '#64748b'; ctx.fillRect(0, 0, 10, s); ctx.fillRect(s - 10, 0, 10, s);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(14, 0, 4, s); ctx.fillRect(s - 18, 0, 4, s);
      ctx.fillStyle = '#facc15'; ctx.fillRect(s / 2 - 4, 16, 8, 86); ctx.fillRect(s / 2 - 4, 146, 8, 86);
    }, 1, 28),

    marble: makeTex(512, (ctx, s) => {
      ctx.fillStyle = '#e4dfd3'; ctx.fillRect(0, 0, s, s);
      const bw = 64, bh = 32;
      for (let row = 0; row < s / bh; row++) {
        const off = (row % 2) * (bw / 2);
        for (let col = -1; col <= s / bw; col++) {
          const shade = 220 + ((row * 7 + col * 13) % 16);
          ctx.fillStyle = `rgb(${shade},${shade - 4},${shade - 12})`;
          ctx.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, bh - 2);
        }
      }
      ctx.strokeStyle = 'rgba(85,80,72,0.38)'; ctx.lineWidth = 2;
      for (let y = 0; y < s; y += bh) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke(); }
      ctx.fillStyle = 'rgba(65,62,56,0.3)'; ctx.fillRect(0, s - 42, s, 42);
    }, 3, 2),

    plazaTile: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 32) {
        for (let x = 0; x < s; x += 32) {
          ctx.fillStyle = ((x / 32 + y / 32) % 2 === 0) ? '#e0dbd0' : '#cac4b6';
          ctx.fillRect(x + 1, y + 1, 30, 30);
        }
      }
    }, 10, 10),

    houseWall: makeTex(512, (ctx, s) => {
      ctx.fillStyle = '#d9ccb6'; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(110,95,78,0.18)';
      for (let y = 0; y < s; y += 26) ctx.fillRect(0, y, s, 2);
      ctx.fillStyle = '#475569'; ctx.fillRect(0, s - 78, s, 78);
      ctx.fillStyle = '#334155'; ctx.fillRect(0, s - 84, s, 8);
      [70, 310].forEach(wx => {
        ctx.fillStyle = '#334155'; ctx.fillRect(wx - 8, 108, 148, 168);
        const wg = ctx.createLinearGradient(wx, 118, wx + 132, 268);
        wg.addColorStop(0, '#1e3a5f'); wg.addColorStop(0.5, '#38bdf8'); wg.addColorStop(1, '#0f172a');
        ctx.fillStyle = wg; ctx.fillRect(wx, 118, 132, 148);
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 8; ctx.strokeRect(wx, 118, 132, 148);
        ctx.beginPath(); ctx.moveTo(wx + 66, 118); ctx.lineTo(wx + 66, 266);
        ctx.moveTo(wx, 192); ctx.lineTo(wx + 132, 192); ctx.stroke();
      });
    }, 1, 1),

    woodFloor: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#855427'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 24) {
        ctx.fillStyle = y % 48 === 0 ? '#966030' : '#784b22';
        ctx.fillRect(0, y, s, 22);
        ctx.fillStyle = 'rgba(25,12,3,0.45)'; ctx.fillRect(0, y + 22, s, 2);
      }
    }, 3, 3),

    roof: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#9a3412'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 22) {
        ctx.fillStyle = '#b45309'; ctx.fillRect(0, y, s, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.36)'; ctx.fillRect(0, y + 18, s, 4);
      }
    }, 4, 3),

    glooIce: makeTex(256, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#e0f2fe'); g.addColorStop(0.5, '#bae6fd'); g.addColorStop(1, '#64748b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.42)' : 'rgba(51,65,85,0.22)';
        ctx.beginPath(); ctx.arc(Math.random() * s, Math.random() * s, 14 + Math.random() * 24, 0, Math.PI * 2); ctx.fill();
      }
    }, 2, 1),

    jacketPlayer: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, s, 32);
      ctx.fillStyle = '#27272a'; ctx.fillRect(46, 48, 164, 150);
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 4; ctx.strokeRect(48, 50, 160, 146);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(s / 2 - 4, 24, 8, 180);
      ctx.fillStyle = '#facc15'; ctx.fillRect(s / 2 - 10, 206, 20, 18);
    }, 1, 1),

    sand: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#d4b882'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1200; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,220,0.35)' : 'rgba(140,110,65,0.25)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 3, 3);
      }
    }, 16, 16),

    water: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = 'rgba(186,230,253,0.32)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 28 + Math.random() * 34, 4);
      }
    }, 26, 26),

    contactShadow: makeTex(128, (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 6, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(0,0,0,0.58)');
      g.addColorStop(0.65, 'rgba(0,0,0,0.22)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    }, 1, 1)
  };
    const hdTexLoader = new THREE.TextureLoader();
  function loadHdTex(url, rx, ry) {
    const t = hdTexLoader.load(url);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }
  TEX.grass     = loadHdTex('./grass.jpg', 34, 34);
  TEX.road      = loadHdTex('./road.jpg', 1, 28);
  TEX.marble    = loadHdTex('./marble.jpg', 3, 2);
  TEX.houseWall = loadHdTex('./bricks.jpg', 3, 2);
  TEX.roof      = loadHdTex('./wall.jpg', 4, 3);
  TEX.woodFloor = loadHdTex('./wood.jpg', 3, 3);
  

  /* =========================================================================
     RENDERER, PMREM ENVIRONMENT LIGHTING (MAKES .GLB MODELS SHINE!)
     ========================================================================= */
  const canvas = document.getElementById('game-canvas');
  const isLowEndDevice = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  if (!hasSavedGraphicsPref) {
    settings.graphics = isLowEndDevice ? 'smooth' : 'standard';
  }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isLowEndDevice ? 1.15 : 1.45));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = !isLowEndDevice;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bb7d4);
  scene.fog = new THREE.FogExp2(0xb7cbe0, 0.00185);

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.2, 580);

  const skyTex = makeTex(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0.0, '#1f365c');
    g.addColorStop(0.38, '#4674a6');
    g.addColorStop(0.72, '#99bad8');
    g.addColorStop(0.92, '#dbe4ec');
    g.addColorStop(1.0, '#ede3d2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  });

  // Procedural Sky PMREM Environment so Sketchfab PBR .GLB models & Metallic Guns look crisp & natural
  try {
    const pmremGen = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(
      new THREE.SphereGeometry(20, 16, 12),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    ));
    envScene.add(new THREE.HemisphereLight(0xfff5e4, 0x4b5548, 1.05));
    scene.environment = pmremGen.fromScene(envScene).texture;
    pmremGen.dispose();
  } catch {}

  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(480, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  ));

  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xf3f5f8, transparent: true, opacity: 0.72, fog: false });
  for (let i = 0; i < 16; i++) {
    const cg = new THREE.Group();
    const ang = (i / 16) * Math.PI * 2;
    const rad = 155 + (i % 3) * 70;
    cg.position.set(Math.cos(ang) * rad, 138 + (i % 4) * 14, Math.sin(ang) * rad);
    for (let j = 0; j < 3; j++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(9 + (j === 1 ? 4 : 0), 8, 6), cloudMat);
      p.position.set((j - 1) * 11, j === 1 ? 2 : 0, (j % 2) * 3);
      p.scale.set(1.75, 0.44, 1.15);
      cg.add(p);
    }
    cloudsGroup.add(cg);
  }
  scene.add(cloudsGroup);

  // Natural Golden-Hour Daylight (removes flat/cartoon look)
  scene.add(new THREE.HemisphereLight(0xdce8f5, 0x3b4436, 0.68));
  const sunLight = new THREE.DirectionalLight(0xffe9c7, 1.42);
  sunLight.position.set(110, 118, 85);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(512, 512);
  sunLight.shadow.camera.near = 25; sunLight.shadow.camera.far = 400;
  sunLight.shadow.camera.left = -140; sunLight.shadow.camera.right = 140;
  sunLight.shadow.camera.top = 140; sunLight.shadow.camera.bottom = -140;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  function applyGraphics() {
    const dpr = window.devicePixelRatio || 1;
    if (settings.graphics === 'smooth') {
      renderer.setPixelRatio(Math.min(dpr, 1.15));
      renderer.shadowMap.enabled = false;
      camera.far = 310;
    } else if (settings.graphics === 'standard') {
      renderer.setPixelRatio(Math.min(dpr, 1.45));
      renderer.shadowMap.enabled = true;
      sunLight.shadow.mapSize.set(512, 512);
      if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
      camera.far = 470;
    } else {
      renderer.setPixelRatio(Math.min(dpr, 2.0));
      renderer.shadowMap.enabled = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
      camera.far = 620;
    }
    camera.updateProjectionMatrix();
  }


  /* =========================================================================
     INDIA MAP: VICTORIA MEMORIAL, HOUSES, JUMP TIRES & WATCHTOWERS
     ========================================================================= */
  const MAP_HALF = 250;
  const BASE_LAND_Y = 1.8;
  const WATER_LEVEL = -2.0;

  const wallColliders = [];
  const shootObstacles = [];
  const cameraObstacles = [];
  const platforms = [];
  const jumpTires = [];
  const vendingMachines = [];

  const INDIA_LOCATIONS = [
    { name: 'Victoria Memorial', x: 0,    z: 0,    major: true },
    { name: 'Howrah',            x: -115, z: -110, major: false },
    { name: 'Delhi',             x: 0,    z: -155, major: false },
    { name: 'Mumbai',            x: -155, z: 12,   major: false },
    { name: 'Jaipur',            x: 142,  z: -102, major: false },
    { name: 'Goa',               x: -135, z: 140,  major: false },
    { name: 'Red Fort',          x: 138,  z: 132,  major: false },
    { name: 'Chennai',           x: 158,  z: 14,   major: false },
    { name: 'Ladakh',            x: 0,    z: 158,  major: false }
  ];

  const HOUSE_SITES = [
    { x: -58,  z: -55,  w: 12, d: 10, hasVendor: true,  hasTire: true },
    { x: 58,   z: -55,  w: 12, d: 10, hasVendor: true,  hasTire: true },
    { x: -58,  z: 55,   w: 12, d: 10, hasVendor: true,  hasTire: true },
    { x: 58,   z: 55,   w: 12, d: 10, hasVendor: true,  hasTire: true },
    { x: 22,   z: -108, w: 14, d: 10, hasVendor: true,  hasTire: false },
    { x: 108,  z: 22,   w: 12, d: 10, hasVendor: true,  hasTire: false },
    { x: -108, z: -22,  w: 12, d: 10, hasVendor: true,  hasTire: false },
    { x: -22,  z: 108,  w: 14, d: 10, hasVendor: true,  hasTire: false },
    { x: -100, z: -95,  w: 12, d: 10, hasVendor: false, hasTire: true },
    { x: 100,  z: -95,  w: 12, d: 10, hasVendor: false, hasTire: false },
    { x: -98,  z: 102,  w: 12, d: 10, hasVendor: false, hasTire: true },
    { x: 98,   z: 102,  w: 12, d: 10, hasVendor: false, hasTire: false },
    { x: -158, z: -152, w: 14, d: 11, hasVendor: true,  hasTire: true },
    { x: 158,  z: -152, w: 14, d: 11, hasVendor: true,  hasTire: false },
    { x: -155, z: 156,  w: 14, d: 11, hasVendor: true,  hasTire: true },
    { x: 155,  z: 156,  w: 14, d: 11, hasVendor: true,  hasTire: false }
  ];


  function smoothstep(e0, e1, v) {
    const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  function getTerrainHeight(x, z) {
    const distCenter = Math.hypot(x, z);
    const edgeDist = Math.max(Math.abs(x), Math.abs(z));
    if (edgeDist > MAP_HALF - 16) {
      const coastT = smoothstep(MAP_HALF - 16, MAP_HALF + 16, edgeDist);
      return BASE_LAND_Y * (1 - coastT) + (WATER_LEVEL - 0.8) * coastT;
    }
    let flatMask = smoothstep(32, 46, distCenter);
    flatMask *= smoothstep(9.5, 22, Math.abs(x));
    flatMask *= smoothstep(9.5, 22, Math.abs(z));
    for (let i = 0; i < HOUSE_SITES.length; i++) {
      const h = HOUSE_SITES[i];
      const hd = Math.hypot(x - h.x, z - h.z);
      if (hd < 24) flatMask *= smoothstep(13, 24, hd);
    }
    const rawHill = (Math.sin(x * 0.028) * Math.cos(z * 0.028) * 0.5 + 0.5) * 4.2
                  + (Math.sin(x * 0.055 + z * 0.045) * 0.5 + 0.5) * 1.4;
    return BASE_LAND_Y + rawHill * flatMask;
  }

  function getSupportHeight(x, z, currentY) {
    let h = getTerrainHeight(x, z);
    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      if (x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ) {
        let py = p.y;
        if (p.rampZ) {
          const t = Math.max(0, Math.min(1, (z - p.minZ) / (p.maxZ - p.minZ)));
          py = p.y0 + (p.y1 - p.y0) * t;
        }
        if (currentY >= py - 1.05 && py > h) h = py;
      }
    }
    return h;
  }

  const terrainMat = new THREE.MeshStandardMaterial({ map: TEX.grass, bumpMap: TEX.grass, bumpScale: 0.11, roughness: 0.96, metalness: 0.02 });
  const terrainGeo = new THREE.PlaneGeometry(MAP_HALF * 2.18, MAP_HALF * 2.18, 92, 92);
  terrainGeo.rotateX(-Math.PI / 2);
  const tp = terrainGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setY(i, getTerrainHeight(tp.getX(i), tp.getZ(i)));
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  const beachMesh = new THREE.Mesh(
    new THREE.RingGeometry(MAP_HALF - 10, MAP_HALF + 32, 48),
    new THREE.MeshStandardMaterial({ map: TEX.sand, roughness: 0.94 })
  );
  beachMesh.rotation.x = -Math.PI / 2; beachMesh.position.y = WATER_LEVEL + 0.45;
  scene.add(beachMesh);

  const oceanMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1050, 1050),
    new THREE.MeshStandardMaterial({ map: TEX.water, roughness: 0.18, metalness: 0.2 })
  );
  oceanMesh.rotation.x = -Math.PI / 2; oceanMesh.position.y = WATER_LEVEL;
  scene.add(oceanMesh);

  const roadMat = new THREE.MeshStandardMaterial({ map: TEX.road, bumpMap: TEX.road, bumpScale: 0.08, roughness: 0.92, metalness: 0.04 });
  const rNS = new THREE.Mesh(new THREE.PlaneGeometry(11.5, MAP_HALF * 1.82), roadMat);
  rNS.rotation.x = -Math.PI / 2; rNS.position.y = BASE_LAND_Y + 0.06; rNS.receiveShadow = true;
  scene.add(rNS);
  const rEW = new THREE.Mesh(new THREE.PlaneGeometry(11.5, MAP_HALF * 1.82), roadMat);
  rEW.rotation.x = -Math.PI / 2; rEW.rotation.z = Math.PI / 2; rEW.position.y = BASE_LAND_Y + 0.08; rEW.receiveShadow = true;
  scene.add(rEW);

  function addWorldBox(x, y, z, w, h, d, mat, cast = true, collide = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = true;
    scene.add(m);
    shootObstacles.push(m);
    cameraObstacles.push(m);
    if (collide) wallColliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, maxY: y + h / 2 });
    return m;
  }

  function addVendingMachine(x, z, rotY = 0) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.35, 0.9), new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.48, metalness: 0.42 }));
    body.position.y = 1.18; body.castShadow = true;
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.08), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    screen.position.set(0, 1.48, 0.44);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 0.1), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    slot.position.set(0, 0.52, 0.44);
    g.add(body, screen, slot);
    g.position.set(x, getTerrainHeight(x, z), z);
    g.rotation.y = rotY;
    scene.add(g);
    vendingMachines.push({ x, z, mesh: g });
  }

  function addJumpTire(x, z) {
    const gy = getTerrainHeight(x, z);
    const g = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.55, 16), new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.88, metalness: 0.05 }));
    outer.position.y = 0.28; outer.castShadow = true;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0xc28a1d, roughness: 0.55, metalness: 0.35 }));
    core.position.y = 0.28;
    g.add(outer, core); g.position.set(x, gy, z); scene.add(g);
    jumpTires.push({ x, z, y: gy, cd: 0 });
  }

  const woodFloorMat = new THREE.MeshStandardMaterial({ map: TEX.woodFloor, bumpMap: TEX.woodFloor, bumpScale: 0.06, roughness: 0.78 });
  function addWatchtower(x, z) {
    const gy = getTerrainHeight(x, z);
    const postM = new THREE.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.85 });
    const deckH = 5.4;

    [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]].forEach(([px, pz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, deckH, 0.4), postM);
      leg.position.set(x + px, gy + deckH / 2, z + pz); leg.castShadow = true;
      scene.add(leg); shootObstacles.push(leg);
      wallColliders.push({ minX: x + px - 0.35, maxX: x + px + 0.35, minZ: z + pz - 0.35, maxZ: z + pz + 0.35, maxY: gy + deckH });
    });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 5.6), woodFloorMat);
    deck.position.set(x, gy + deckH, z); deck.castShadow = true; deck.receiveShadow = true;
    scene.add(deck); shootObstacles.push(deck);
    platforms.push({ minX: x - 2.9, maxX: x + 2.9, minZ: z - 2.9, maxZ: z + 2.9, y: gy + deckH + 0.18 });

    const railN = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.0, 0.22), postM); railN.position.set(x, gy + deckH + 0.65, z - 2.7);
    const railW = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 5.6), postM); railW.position.set(x - 2.7, gy + deckH + 0.65, z);
    const railE = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 5.6), postM); railE.position.set(x + 2.7, gy + deckH + 0.65, z);
    scene.add(railN, railW, railE); shootObstacles.push(railN, railW, railE);

    const rampLen = Math.hypot(8.0, deckH);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.28, rampLen), woodFloorMat);
    ramp.position.set(x, gy + deckH / 2, z + 6.8);
    ramp.rotation.x = Math.atan2(deckH, 8.0);
    ramp.receiveShadow = true; scene.add(ramp);
    platforms.push({ minX: x - 1.4, maxX: x + 1.4, minZ: z + 2.7, maxZ: z + 10.9, rampZ: true, y0: gy + deckH + 0.16, y1: gy + 0.12 });
  }

  /* ---- VICTORIA MEMORIAL ---- */
  const marbleMat = new THREE.MeshStandardMaterial({ map: TEX.marble, bumpMap: TEX.marble, bumpScale: 0.08, roughness: 0.56, metalness: 0.06 });
  function buildVictoriaMemorial() {
    const gy = BASE_LAND_Y;
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x948c7e, roughness: 0.65 });
    const darkStone = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.85 });
    const poolMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.12, metalness: 0.35 });

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(46, 0.22, 42), new THREE.MeshStandardMaterial({ map: TEX.plazaTile, roughness: 0.78 }));
    plaza.position.set(0, gy + 0.11, 0); plaza.receiveShadow = true;
    scene.add(plaza);

    const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.28, 6.4), darkStone);
    poolBorder.position.set(0, gy + 0.14, 15.2);
    const pool = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.3, 5.4), poolMat);
    pool.position.set(0, gy + 0.16, 15.2);
    scene.add(poolBorder, pool);

    const h = 7.2, t = 1.1;
    addWorldBox(-7.2, gy + h / 2, -9, 7.6, h, t, marbleMat);
    addWorldBox(7.2,  gy + h / 2, -9, 7.6, h, t, marbleMat);
    addWorldBox(-7.2, gy + h / 2,  9, 7.6, h, t, marbleMat);
    addWorldBox(7.2,  gy + h / 2,  9, 7.6, h, t, marbleMat);
    addWorldBox(-11,  gy + h / 2, -6, t, h, 6, marbleMat);
    addWorldBox(-11,  gy + h / 2,  6, t, h, 6, marbleMat);
    addWorldBox(11,   gy + h / 2, -6, t, h, 6, marbleMat);
    addWorldBox(11,   gy + h / 2,  6, t, h, 6, marbleMat);

    [[-3.6, 9.7], [3.6, 9.7], [-9.2, 9.7], [9.2, 9.7], [-3.6, -9.7], [3.6, -9.7]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, h, 12), trimMat);
      col.position.set(px, gy + h / 2, pz); col.castShadow = true; col.receiveShadow = true;
      scene.add(col);
    });

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.5, 20.4), trimMat);
    cornice.position.set(0, gy + h + 0.25, 0); cornice.castShadow = true;
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(23.5, 0.8, 19.5), marbleMat);
    roofDeck.position.set(0, gy + h + 0.85, 0); roofDeck.castShadow = true; roofDeck.receiveShadow = true;
    scene.add(cornice, roofDeck);
    shootObstacles.push(roofDeck); cameraObstacles.push(roofDeck);
    platforms.push({ minX: -11.7, maxX: 11.7, minZ: -9.7, maxZ: 9.7, y: gy + h + 1.26 });

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.8, 4.2, 20), trimMat);
    drum.position.set(0, gy + h + 3.2, 0); drum.castShadow = true;
    const mainDome = new THREE.Mesh(new THREE.SphereGeometry(5.4, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), marbleMat);
    mainDome.position.set(0, gy + h + 5.2, 0); mainDome.castShadow = true;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.34, 3.6, 8), goldMat);
    spire.position.set(0, gy + h + 12.0, 0);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), goldMat);
    finial.position.set(0, gy + h + 14.0, 0);
    scene.add(drum, mainDome, spire, finial);

    [[-10.2, -8.2], [10.2, -8.2], [-10.2, 8.2], [10.2, 8.2]].forEach(([tx, tz]) => {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 3.4, 12), trimMat); tw.position.set(tx, gy + h + 2.8, tz);
      const cp = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), marbleMat); cp.position.set(tx, gy + h + 4.4, tz);
      const pn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.4, 6), goldMat); pn.position.set(tx, gy + h + 6.6, tz);
      scene.add(tw, cp, pn);
    });

    addVendingMachine(-8.5, 0, Math.PI / 2);
    addJumpTire(13.8, 4.5);
  }
  buildVictoriaMemorial();

  const houseWallMat = new THREE.MeshStandardMaterial({ map: TEX.houseWall, bumpMap: TEX.houseWall, bumpScale: 0.09, roughness: 0.90, metalness: 0.02 });
  const roofMat = new THREE.MeshStandardMaterial({ map: TEX.roof, bumpMap: TEX.roof, bumpScale: 0.09, roughness: 0.86, metalness: 0.04 });

  HOUSE_SITES.forEach(h => {
    const gy = getTerrainHeight(h.x, h.z);
    const hh = 4.6, t = 0.55, doorW = 3.2;
    const fl = new THREE.Mesh(new THREE.BoxGeometry(h.w, 0.2, h.d), woodFloorMat);
    fl.position.set(h.x, gy + 0.1, h.z); fl.receiveShadow = true;
    scene.add(fl);

    addWorldBox(h.x, gy + hh / 2, h.z - h.d / 2, h.w, hh, t, houseWallMat);
    addWorldBox(h.x - h.w / 2, gy + hh / 2, h.z, t, hh, h.d, houseWallMat);
    addWorldBox(h.x + h.w / 2, gy + hh / 2, h.z, t, hh, h.d, houseWallMat);
    const sw = (h.w - doorW) / 2;
    addWorldBox(h.x - h.w / 2 + sw / 2, gy + hh / 2, h.z + h.d / 2, sw, hh, t, houseWallMat);
    addWorldBox(h.x + h.w / 2 - sw / 2, gy + hh / 2, h.z + h.d / 2, sw, hh, t, houseWallMat);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, 1.15, t), houseWallMat);
    lintel.position.set(h.x, gy + hh - 0.58, h.z + h.d / 2);
    scene.add(lintel); shootObstacles.push(lintel); cameraObstacles.push(lintel);

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(h.w + 0.9, 0.48, h.d + 0.9), roofMat);
    roofSlab.position.set(h.x, gy + hh + 0.24, h.z); roofSlab.castShadow = true; roofSlab.receiveShadow = true;
    scene.add(roofSlab); shootObstacles.push(roofSlab); cameraObstacles.push(roofSlab);
    platforms.push({ minX: h.x - h.w / 2 - 0.3, maxX: h.x + h.w / 2 + 0.3, minZ: h.z - h.d / 2 - 0.3, maxZ: h.z + h.d / 2 + 0.3, y: gy + hh + 0.48 });

    if (h.hasVendor) addVendingMachine(h.x - h.w / 2 + 1.2, h.z - h.d / 2 + 1.1, 0);
    if (h.hasTire) addJumpTire(h.x + h.w / 2 + 2.0, h.z);
  });

  addWatchtower(-34, -26);
  addWatchtower(34, 26);
  addWatchtower(-36, 78);

  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x5c646d, roughness: 0.92, metalness: 0.05 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3f2b1d, roughness: 0.95 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x2f4b26, roughness: 0.92 }),
    new THREE.MeshStandardMaterial({ color: 0x3b582c, roughness: 0.90 }),
    new THREE.MeshStandardMaterial({ color: 0x263d1e, roughness: 0.94 })
  ];

  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    const dist = 42 + (i % 3) * 34;
    const cx = Math.cos(ang) * dist, cz = Math.sin(ang) * dist;
    if (Math.abs(cx) < 12 || Math.abs(cz) < 12) continue;
    if (HOUSE_SITES.some(h => Math.hypot(cx - h.x, cz - h.z) < 14)) continue;
    addWorldBox(cx, getTerrainHeight(cx, cz) + 0.9, cz, 3.2, 1.8, 0.85, barrierMat);
  }

  for (let i = 0; i < 56; i++) {
    const tx = (Math.random() - 0.5) * (MAP_HALF * 1.72);
    const tz = (Math.random() - 0.5) * (MAP_HALF * 1.72);
    if (Math.hypot(tx, tz) < 40 || Math.abs(tx) < 13 || Math.abs(tz) < 13) continue;
    if (HOUSE_SITES.some(h => Math.hypot(tx - h.x, tz - h.z) < 16)) continue;
    const gy = getTerrainHeight(tx, tz);
    const sc = 0.85 + Math.random() * 0.5;
    const lMat = leafMats[i % leafMats.length];
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.46 * sc, 4.8 * sc, 7), barkMat);
    trunk.position.set(tx, gy + 2.4 * sc, tz); trunk.castShadow = true; trunk.receiveShadow = true;
    scene.add(trunk); shootObstacles.push(trunk);
    wallColliders.push({ minX: tx - 0.6, maxX: tx + 0.6, minZ: tz - 0.6, maxZ: tz + 0.6, maxY: gy + 5 });

    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3 * sc, 1), lMat);
    crown1.scale.set(1.15, 0.78, 1.05);
    crown1.rotation.set(0.2, i * 0.7, 0.1);
    crown1.position.set(tx, gy + 5.0 * sc, tz); crown1.castShadow = true; crown1.receiveShadow = true;

    const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75 * sc, 1), leafMats[(i + 1) % leafMats.length]);
    crown2.scale.set(1.1, 0.72, 1.1);
    crown2.position.set(tx + 0.75 * sc, gy + 6.3 * sc, tz - 0.45 * sc);

    const crown3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55 * sc, 1), leafMats[(i + 2) % leafMats.length]);
    crown3.scale.set(1.05, 0.75, 1.15);
    crown3.position.set(tx - 0.7 * sc, gy + 5.8 * sc, tz + 0.55 * sc);

    scene.add(crown1, crown2, crown3);
  }

  const zoneMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 100, 56, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
  );
  zoneMesh.position.y = 44;
  scene.add(zoneMesh);

  /* =========================================================================
     REAL 3D .GLB MODEL LOADER, HAND-BONE GUN SYNC & PROCEDURAL RUN ANIMATION
     ========================================================================= */
  const glbCache = { player: null, bot: null, playerUsed: false, chars: {}, weapons: {}, glooTex: {} };
  const _handWorldPos = new THREE.Vector3();

  function cloneSkinnedModel(source) {
    const sourceLookup = new Map();
    const cloneLookup = new Map();
    const clone = source.clone(true);

    function traversePair(a, b, fn) {
      fn(a, b);
      for (let i = 0; i < a.children.length; i++) {
        if (b.children[i]) traversePair(a.children[i], b.children[i], fn);
      }
    }
    traversePair(source, clone, (sNode, cNode) => {
      sourceLookup.set(cNode, sNode);
      cloneLookup.set(sNode, cNode);
    });
    clone.traverse(node => {
      if (!node.isSkinnedMesh) return;
      const srcMesh = sourceLookup.get(node);
      if (!srcMesh || !srcMesh.skeleton) return;
      const srcBones = srcMesh.skeleton.bones;
      const clonedInverses = srcMesh.skeleton.boneInverses.map(m => m.clone());
      const mappedBones = srcBones.map(b => cloneLookup.get(b) || b);
      node.skeleton = new THREE.Skeleton(mappedBones, clonedInverses);
      node.bindMatrix.copy(srcMesh.bindMatrix);
      node.bind(node.skeleton, node.bindMatrix);
    });
    return clone;
  }

  function computeTrueModelBox(root) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    const vBind = new THREE.Vector3();
    const vSkinned = new THREE.Vector3();
    const vTemp = new THREE.Vector3();

    root.traverse(obj => {
      if (!obj.isMesh || !obj.visible || !obj.geometry || !obj.geometry.attributes.position) return;
      if (/ground|floor|stage|backdrop|shadow_plane/i.test(obj.name || '')) {
        obj.visible = false;
        return;
      }
      const pos = obj.geometry.attributes.position;
      const count = pos.count;
      if (count === 0) return;
      const step = Math.max(1, Math.floor(count / 450));

      if (obj.isSkinnedMesh && obj.skeleton && obj.geometry.attributes.skinIndex && obj.geometry.attributes.skinWeight) {
        obj.skeleton.update();
        const bones = obj.skeleton.bones;
        const inverses = obj.skeleton.boneInverses;
        const sIdx = obj.geometry.attributes.skinIndex;
        const sWgt = obj.geometry.attributes.skinWeight;

        const skinMats = new Array(bones.length);
        for (let b = 0; b < bones.length; b++) {
          skinMats[b] = new THREE.Matrix4().multiplyMatrices(bones[b].matrixWorld, inverses[b]);
        }
        const finalMat = new THREE.Matrix4().multiplyMatrices(obj.matrixWorld, obj.bindMatrixInverse);

        for (let i = 0; i < count; i += step) {
          v.fromBufferAttribute(pos, i);
          const i0 = sIdx.getX(i), i1 = sIdx.getY(i), i2 = sIdx.getZ(i), i3 = sIdx.getW(i);
          const w0 = sWgt.getX(i), w1 = sWgt.getY(i), w2 = sWgt.getZ(i), w3 = sWgt.getW(i);
          if (w0 + w1 + w2 + w3 < 0.001) {
            v.applyMatrix4(obj.matrixWorld);
            if (isFinite(v.x) && isFinite(v.y) && isFinite(v.z)) box.expandByPoint(v);
            continue;
          }
          vBind.copy(v).applyMatrix4(obj.bindMatrix);
          vSkinned.set(0, 0, 0);
          if (w0 > 0 && skinMats[i0]) { vTemp.copy(vBind).applyMatrix4(skinMats[i0]); vSkinned.addScaledVector(vTemp, w0); }
          if (w1 > 0 && skinMats[i1]) { vTemp.copy(vBind).applyMatrix4(skinMats[i1]); vSkinned.addScaledVector(vTemp, w1); }
          if (w2 > 0 && skinMats[i2]) { vTemp.copy(vBind).applyMatrix4(skinMats[i2]); vSkinned.addScaledVector(vTemp, w2); }
          if (w3 > 0 && skinMats[i3]) { vTemp.copy(vBind).applyMatrix4(skinMats[i3]); vSkinned.addScaledVector(vTemp, w3); }

          vSkinned.applyMatrix4(finalMat);
          if (isFinite(vSkinned.x) && isFinite(vSkinned.y) && isFinite(vSkinned.z)) box.expandByPoint(vSkinned);
        }
      } else {
        for (let i = 0; i < count; i += step) {
          v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
          if (isFinite(v.x) && isFinite(v.y) && isFinite(v.z)) box.expandByPoint(v);
        }
      }
    });

    if (box.isEmpty()) box.setFromObject(root);
    return box;
  }

  // Finds Right Hand, Leg & Arm bones inside any Sketchfab / Mixamo / Blender GLB
   function detectRigBones(root) {
    const bones = {
      handR: null, head: null, spine: null,
      legL: null, legR: null, shinL: null, shinR: null,
      armL: null, armR: null, foreArmL: null, foreArmR: null,
      headBase: null, spineBase: null,
      legLBase: null, legRBase: null, shinLBase: null, shinRBase: null,
      armLBase: null, armRBase: null, foreArmLBase: null, foreArmRBase: null
    };
    root.traverse(obj => {
      if (!obj.isBone && obj.type !== 'Bone') return;
      const n = (obj.name || '').toLowerCase();
      const isFinger = /thumb|index|middle|ring|pinky|finger/.test(n);

      if (!bones.handR && !isFinger && /(righthand|hand[._\s-]*r\b|r[._\s-]*hand|wrist[._\s-]*r|rightwrist)/.test(n)) {
        bones.handR = obj;
      } else if (!bones.head && !/end|top/.test(n) && /(head|neck)/.test(n)) {
        bones.head = obj;
      } else if (!bones.spine && /(spine2|spine1|spine|chest|upperchest)/.test(n)) {
        bones.spine = obj;
      } else if (!bones.legL && /(leftupleg|thigh[._\s-]*l\b|l[._\s-]*thigh|upperleg[._\s-]*l)/.test(n)) {
        bones.legL = obj;
      } else if (!bones.legR && /(rightupleg|thigh[._\s-]*r\b|r[._\s-]*thigh|upperleg[._\s-]*r)/.test(n)) {
        bones.legR = obj;
      } else if (!bones.shinL && !/upleg|upper/.test(n) && /(leftleg\b|shin[._\s-]*l|calf[._\s-]*l|lowerleg[._\s-]*l)/.test(n)) {
        bones.shinL = obj;
      } else if (!bones.shinR && !/upleg|upper/.test(n) && /(rightleg\b|shin[._\s-]*r|calf[._\s-]*r|lowerleg[._\s-]*r)/.test(n)) {
        bones.shinR = obj;
      } else if (!bones.foreArmL && /(leftforearm|forearm[._\s-]*l|lowerarm[._\s-]*l)/.test(n)) {
        bones.foreArmL = obj;
      } else if (!bones.foreArmR && /(rightforearm|forearm[._\s-]*r|lowerarm[._\s-]*r)/.test(n)) {
        bones.foreArmR = obj;
      } else if (!bones.armL && !/forearm|lower|hand/.test(n) && /(leftarm\b|upperarm[._\s-]*l|arm[._\s-]*l\b)/.test(n)) {
        bones.armL = obj;
      } else if (!bones.armR && !/forearm|lower|hand/.test(n) && /(rightarm\b|upperarm[._\s-]*r|arm[._\s-]*r\b)/.test(n)) {
        bones.armR = obj;
      }
    });

    ['head', 'spine', 'legL', 'legR', 'shinL', 'shinR', 'armL', 'armR', 'foreArmL', 'foreArmR'].forEach(k => {
      if (bones[k]) bones[k + 'Base'] = bones[k].rotation.clone();
    });
    return bones;
  }


      // Free Fire style: Show up to 2 unequipped guns vertically on player's back
  function updateBackWeapons(charObj, backWeaponIds) {
    if (!charObj.backMount) {
      charObj.backMount = new THREE.Group();
      charObj.root.add(charObj.backMount);
    }
    while (charObj.backMount.children.length > 0) {
      charObj.backMount.remove(charObj.backMount.children[0]);
    }
    const list = (backWeaponIds || []).filter(id => id && id !== 'FIST').slice(0, 2);
    list.forEach((wId, idx) => {
      const m = createWeapon3D(wId);
      m.scale.setScalar(0.85);
      if (idx === 0) {
        m.position.set(-0.14, 1.38, 0.17);
      } else {
        m.position.set(0.14, 1.38, 0.17);
      }
      // Completely vertical: stock up, barrel pointing straight down
      m.rotation.set(-Math.PI / 2, 0, 0);
      charObj.backMount.add(m);
    });
  }

  
  function updateGlbHandWeapon(charObj) {
    if (!charObj.glbState || !charObj.curWpnMesh) return;
    const gs = charObj.glbState;
    if (gs.bones && gs.bones.handR) {
      charObj.root.updateMatrixWorld(true);
      gs.bones.handR.getWorldPosition(_handWorldPos);
      charObj.glbWeaponMount.worldToLocal(_handWorldPos);
      _handWorldPos.x = Math.max(-0.45, Math.min(0.45, _handWorldPos.x));
      _handWorldPos.y = Math.max(-0.65, Math.min(0.45, _handWorldPos.y));
      _handWorldPos.z = Math.max(-0.45, Math.min(0.45, _handWorldPos.z));
      charObj.curWpnMesh.position.set(_handWorldPos.x, _handWorldPos.y + 0.03, _handWorldPos.z - 0.02);
    } else {
      // Pull gun tightly back into character's right hand when no hand bone exists
      charObj.curWpnMesh.position.set(-0.11, -0.10, 0.16);
    }
  }

  function buildNormalizedGlbHolder(gltfData, faceRotY, useDirect) {
    const holder = new THREE.Group();
    const rotWrap = new THREE.Group();
    const scaleWrap = new THREE.Group();
    const offsetWrap = new THREE.Group();

    const inner = useDirect ? gltfData.scene : cloneSkinnedModel(gltfData.scene);

    inner.traverse(obj => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach(m => {
            if (m.metalness !== undefined && m.metalness > 0.75) m.metalness = 0.52;
            if (m.roughness !== undefined && m.roughness < 0.25) m.roughness = 0.38;
          });
        }
      }
    });

    offsetWrap.add(inner);
    scaleWrap.add(offsetWrap);
    rotWrap.add(scaleWrap);
    holder.add(rotWrap);

    let mixer = null, idleAction = null, moveAction = null, hasRealMoveClip = false;
    if (gltfData.animations && gltfData.animations.length > 0) {
      mixer = new THREE.AnimationMixer(inner);
      const clips = gltfData.animations;
      const idleClip = clips.find(c => /idle|stand|breath/i.test(c.name)) || clips[0];
      let moveClip = clips.find(c => /run|sprint|walk|jog|move/i.test(c.name));
      if (!moveClip && clips.length > 1) moveClip = clips.find(c => c !== idleClip) || clips[1];
      if (!moveClip) moveClip = clips[0];

      idleAction = mixer.clipAction(idleClip);
      moveAction = mixer.clipAction(moveClip);
      idleAction.play();
      mixer.update(0.05);

      const dur = moveClip.duration || 0;
      const looksStaticIdle = /idle|stand|breath|pose|tpose|t-pose|bind/i.test(moveClip.name || '');
      hasRealMoveClip = dur > 0.2 && (!looksStaticIdle || clips.length > 1);
    }

    const trueBox = computeTrueModelBox(inner);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    trueBox.getSize(size);
    trueBox.getCenter(center);

    const trueH = (size.y > 0.0001 && isFinite(size.y)) ? size.y : 1.82;
    const scale = 1.82 / trueH;

    offsetWrap.position.set(-center.x, -trueBox.min.y, -center.z);
    scaleWrap.scale.setScalar(scale);
    rotWrap.rotation.y = faceRotY;

    const bones = detectRigBones(inner);
    return { holder, mixer, idleAction, moveAction, hasRealMoveClip, bones, currentAnim: 'idle' };
  }

  function setCharacterAnim(charObj, state, dt) {
    if (!charObj.glbState) return;
    const gs = charObj.glbState;
    const b = gs.bones;

    const isPlayer = (charObj === playerVisual && typeof player !== 'undefined' && player);

    // Non-player bots: keep clean movement without broken bone-twist glitches
    if (!isPlayer) {
      charObj.botAnimT = (charObj.botAnimT || Math.random() * 10) + dt;
      const bt = charObj.botAnimT;
      if (state === 'move') {
        const sw = Math.sin(bt * 10);
        gs.holder.position.y = Math.abs(sw) * 0.04;
        gs.holder.rotation.x = 0.08;
        gs.holder.rotation.z = sw * 0.04;
        if (b && b.legL && b.legR && b.legLBase && b.legRBase) {
          b.legL.rotation.x = b.legLBase.x + sw * 0.45;
          b.legR.rotation.x = b.legRBase.x - sw * 0.45;
        }
      } else {
        gs.holder.position.y = Math.sin(bt * 2) * 0.012;
        gs.holder.rotation.x = 0;
        gs.holder.rotation.z = 0;
        if (b && b.legL && b.legR && b.legLBase && b.legRBase) {
          b.legL.rotation.x += (b.legLBase.x - b.legL.rotation.x) * Math.min(1, dt * 10);
          b.legR.rotation.x += (b.legRBase.x - b.legR.rotation.x) * Math.min(1, dt * 10);
        }
      }
      if (charObj.backMount) {
        charObj.backMount.position.set(0, 0, 0);
        charObj.backMount.rotation.set(0, 0, 0);
      }
      updateGlbHandWeapon(charObj);
      return;
    }

    const isJumping = (!player.onGround || Math.abs(player.vy || 0) > 0.6);
    const isSitting = (player.stance === 'crouch' || player.crouching === true);
    const isProne = (player.stance === 'prone' || player.prone === true || player.lying === true);
    const hasGun = (charObj.equippedWeaponId && charObj.equippedWeaponId !== 'FIST');
    const isPunching = !hasGun && (
      (typeof isFiring !== 'undefined' && isFiring) ||
      (typeof firePressed !== 'undefined' && firePressed) ||
      (player.fireCooldown > 0)
    );

    charObj.animT = (charObj.animT || Math.random() * 10) + dt;
    const t = charObj.animT;
    const smooth = Math.min(1, dt * 12);

    const lerpRot = (bone, base, rx, ry, rz) => {
      if (!bone || !base) return;
      bone.rotation.x += ((base.x + rx) - bone.rotation.x) * smooth;
      bone.rotation.y += ((base.y + ry) - bone.rotation.y) * smooth;
      bone.rotation.z += ((base.z + rz) - bone.rotation.z) * smooth;
    };

    let targetY = 0;
    let bodyLeanX = 0;
    let bodySwayZ = 0;

    if (isProne) {
      // PRONE (lying down): keep legs together, no wide split
      targetY = -0.55;
      bodyLeanX = 0.25;
      lerpRot(b.legL, b.legLBase, 0.15, 0, 0);
      lerpRot(b.legR, b.legRBase, 0.15, 0, 0);
      lerpRot(b.shinL, b.shinLBase, 0.1, 0, 0);
      lerpRot(b.shinR, b.shinRBase, 0.1, 0, 0);
      lerpRot(b.spine, b.spineBase, -0.1, 0, 0);
      lerpRot(b.head, b.headBase, -0.35, Math.sin(t * 0.8) * 0.15, 0);
    } else if (isJumping) {
      targetY = 0.08;
      bodyLeanX = 0.1;
      lerpRot(b.legL, b.legLBase, -0.55, 0, 0);
      lerpRot(b.legR, b.legRBase, -0.3, 0, 0);
      lerpRot(b.shinL, b.shinLBase, 0.95, 0, 0);
      lerpRot(b.shinR, b.shinRBase, 0.65, 0, 0);
      lerpRot(b.spine, b.spineBase, 0.08, 0, 0);
      lerpRot(b.head, b.headBase, -0.06, 0, 0);
    } else if (isSitting) {
      targetY = -0.34;
      bodyLeanX = 0.15;
      const cSw = (state === 'move') ? Math.sin(t * 8) * 0.25 : 0;
      lerpRot(b.legL, b.legLBase, -0.95 + cSw, 0, 0);
      lerpRot(b.legR, b.legRBase, -0.95 - cSw, 0, 0);
      lerpRot(b.shinL, b.shinLBase, 1.5, 0, 0);
      lerpRot(b.shinR, b.shinRBase, 1.5, 0, 0);
      lerpRot(b.spine, b.spineBase, 0.12, 0, 0);
      lerpRot(b.head, b.headBase, -0.12, 0, 0);
    } else if (state === 'move') {
      charObj.glbBob = (charObj.glbBob || 0) + dt * 11;
      const sw = Math.sin(charObj.glbBob);
      targetY = Math.abs(sw) * 0.05;
      bodyLeanX = 0.1;
      lerpRot(b.legL, b.legLBase, sw * 0.6, 0, 0);
      lerpRot(b.legR, b.legRBase, -sw * 0.6, 0, 0);
      lerpRot(b.shinL, b.shinLBase, Math.max(0, -sw) * 0.8 + 0.08, 0, 0);
      lerpRot(b.shinR, b.shinRBase, Math.max(0, sw) * 0.8 + 0.08, 0, 0);
      lerpRot(b.spine, b.spineBase, 0.08, -sw * 0.08, 0);
      lerpRot(b.head, b.headBase, -0.05, sw * 0.06, 0);
    } else {
      const breath = Math.sin(t * 2.2);
      const sway = Math.sin(t * 1.15);
      const lookWave = Math.max(0, Math.sin(t * 0.45)) * Math.sin(t * 1.3);
      targetY = Math.max(0, breath * 0.012);
      bodySwayZ = sway * 0.015;
      lerpRot(b.legL, b.legLBase, 0, 0, 0);
      lerpRot(b.legR, b.legRBase, 0, 0, 0);
      lerpRot(b.shinL, b.shinLBase, 0, 0, 0);
      lerpRot(b.shinR, b.shinRBase, 0, 0, 0);
      lerpRot(b.spine, b.spineBase, breath * 0.03, sway * 0.04, 0);
      lerpRot(b.head, b.headBase, breath * 0.02, lookWave * 0.28, 0);
    }

    // Arms: keep close to body in T-pose / idle / run, raise forward for gun or boxing
    // Arms: in Avaturn rig, negative Z lowers arms down along the body
    if (isProne) {
      lerpRot(b.armL, b.armLBase, 0.25, 0, -0.95);
      lerpRot(b.armR, b.armRBase, 0.25, 0, 0.95);
      lerpRot(b.foreArmL, b.foreArmLBase, -0.2, 0, 0);
      lerpRot(b.foreArmR, b.foreArmRBase, -0.2, 0, 0);
    } else if (hasGun) {
      const aimBob = (state === 'move') ? Math.sin(t * 11) * 0.04 : Math.sin(t * 2.2) * 0.015;
      lerpRot(b.armR, b.armRBase, -0.55 + aimBob, 0.2, -0.55);
      lerpRot(b.foreArmR, b.foreArmRBase, -0.55, 0, 0);
      lerpRot(b.armL, b.armLBase, -0.5 + aimBob, -0.35, 0.55);
      lerpRot(b.foreArmL, b.foreArmLBase, -0.65, 0, 0);
    } else if (isPunching) {
      const pSw = Math.sin(t * 18);
      const punchR = Math.max(0, pSw);
      const punchL = Math.max(0, -pSw);
      lerpRot(b.armR, b.armRBase, -0.75 - punchR * 0.45, 0.15, -0.55);
      lerpRot(b.foreArmR, b.foreArmRBase, -1.1 + punchR * 0.9, 0, 0);
      lerpRot(b.armL, b.armLBase, -0.75 - punchL * 0.45, -0.15, 0.55);
      lerpRot(b.foreArmL, b.foreArmLBase, -1.1 + punchL * 0.9, 0, 0);
    } else if (state === 'move' && !isJumping) {
      const sw = Math.sin(charObj.glbBob || t * 11);
      lerpRot(b.armL, b.armLBase, -sw * 0.45, 0, -1.05);
      lerpRot(b.armR, b.armRBase, sw * 0.45, 0, 1.05);
      lerpRot(b.foreArmL, b.foreArmLBase, -0.8, 0, 0);
      lerpRot(b.foreArmR, b.foreArmRBase, -0.8, 0, 0);
    } else {
      const breath = Math.sin(t * 2.2);
      lerpRot(b.armL, b.armLBase, Math.sin(t * 1.4) * 0.04, 0, -1.15 - breath * 0.02);
      lerpRot(b.armR, b.armRBase, -Math.sin(t * 1.4) * 0.04, 0, 1.15 + breath * 0.02);
      lerpRot(b.foreArmL, b.foreArmLBase, -0.15, 0, 0);
      lerpRot(b.foreArmR, b.foreArmRBase, -0.15, 0, 0);
    }


    gs.holder.position.y += (targetY - gs.holder.position.y) * smooth;
    if (!isSitting && !isProne && gs.holder.position.y < 0) gs.holder.position.y = 0;
    gs.holder.rotation.x += (bodyLeanX - gs.holder.rotation.x) * smooth;
    gs.holder.rotation.z += (bodySwayZ - gs.holder.rotation.z) * smooth;

    // Sync back weapons so they stay on the player's back even when prone/crouching
    if (charObj.backMount) {
      if (isProne) {
        charObj.backMount.position.set(0, -1.25, 0.45);
        charObj.backMount.rotation.set(Math.PI / 2, 0, 0);
      } else if (isSitting) {
        charObj.backMount.position.set(0, -0.34, 0.14);
        charObj.backMount.rotation.set(0.18, 0, 0);
      } else {
        charObj.backMount.position.set(0, 0, 0);
        charObj.backMount.rotation.set(0, 0, 0);
      }
    }

    updateGlbHandWeapon(charObj);
  }





  function attachGlbToChar(charObj, gltfData, faceRotY, forceReplace = false) {
    if (!gltfData || (charObj.glbState && !forceReplace)) return;
    if (forceReplace && charObj.glbState) {
      charObj.glbRoot.remove(charObj.glbState.holder);
      charObj.glbState = null;
    }
    const useDirect = (!forceReplace && gltfData === glbCache.player && !glbCache.playerUsed);
    if (useDirect) glbCache.playerUsed = true;

    const gs = buildNormalizedGlbHolder(gltfData, faceRotY, useDirect);
    charObj.glbState = gs;
    charObj.rig.visible = false;
    charObj.glbRoot.add(gs.holder);

    charObj.glbWeaponMount.visible = true;
    equipVisualWeapon(charObj, charObj.equippedWeaponId || 'FIST', charObj.stowedWeaponId || null);
    updateGlbHandWeapon(charObj);
  }


  /* =========================================================================
     WEAPONS, CHARACTERS, CARGO PLANE & VEHICLES
     ========================================================================= */
  function getSelectedGunSkinEntry(weaponId) {
    const list = GUN_SKINS[weaponId];
    if (!list || !list.length) return null;
    const selId = loadoutState.gunSkins[weaponId] || 'default';
    return list.find(s => s.id === selId) || list[0];
  }

  function createWeapon3D(weaponId, usePlayerSkin = true) {
    const w = WEAPONS[weaponId] || WEAPONS.AK47;
    const g = new THREE.Group();
    if (weaponId === 'FIST') return g;

    let glbModelScene = null;
    if (usePlayerSkin) {
      const skinEntry = getSelectedGunSkinEntry(weaponId);
      if (skinEntry && skinEntry.modelUrl && glbCache.weapons[skinEntry.modelUrl]) {
        glbModelScene = glbCache.weapons[skinEntry.modelUrl];
      }
    }
    if (!glbModelScene && weaponId === 'AK47' && glbCache.ak47) {
      glbModelScene = glbCache.ak47;
    }

    if (glbModelScene) {
      const inner = glbModelScene.clone(true);
      inner.updateMatrixWorld(true);
      const b1 = new THREE.Box3().setFromObject(inner);
      const s1 = new THREE.Vector3();
      b1.getSize(s1);
      if (s1.x > s1.z) {
        inner.rotation.y = Math.PI / 2;
        inner.updateMatrixWorld(true);
      }
      const b2 = new THREE.Box3().setFromObject(inner);
      const s2 = new THREE.Vector3();
      const c2 = new THREE.Vector3();
      b2.getSize(s2);
      b2.getCenter(c2);
      const maxDim = Math.max(s2.x, s2.y, s2.z) || 1;
      const targetLen = weaponId === 'AWM' ? 1.15 : (weaponId === 'DEAGLE' ? 0.42 : (weaponId === 'MP40' ? 0.72 : 0.92));
      const sc = targetLen / maxDim;

      const wrap = new THREE.Group();
      inner.position.set(-c2.x, -c2.y, -c2.z);
      wrap.add(inner);
      wrap.scale.setScalar(sc);
      wrap.position.set(0, 0.02, -0.28);
      g.add(wrap);

      const flash = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      flash.position.set(0, 0.05, -0.78);
      flash.visible = false;
      g.add(flash);
      g.userData.flash = flash;
      return g;
    }
 
    const mainM = new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.32, metalness: 0.78 });
    const accM = new THREE.MeshStandardMaterial({ color: w.accent, roughness: 0.45, metalness: 0.35 });
    const len = weaponId === 'AWM' ? 1.16 : (weaponId === 'DEAGLE' ? 0.38 : (weaponId === 'MP40' ? 0.64 : 0.88));

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.13, len * 0.62), mainM);
    receiver.position.set(0, 0.01, -len * 0.24);
    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.095, len * 0.38), accM);
    handguard.position.set(0, 0.015, -len * 0.68);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, len * 0.45, 8), mainM);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.03, -len * 0.94);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.2, 0.085), accM);
    grip.position.set(0, -0.13, -0.02); grip.rotation.x = 0.24;
    g.add(receiver, handguard, barrel, grip);

    if (weaponId !== 'DEAGLE') {
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.11, 0.28), accM);
      stock.position.set(0, -0.02, 0.16);
      g.add(stock);
    }
    if (weaponId !== 'M1887' && weaponId !== 'DEAGLE') {
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.09), accM);
      mag.position.set(0, -0.16, -0.32); mag.rotation.x = -0.22;
      g.add(mag);
    }
    if (weaponId === 'AWM' || weaponId === 'SCAR') {
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, weaponId === 'AWM' ? 0.36 : 0.2, 10), mainM);
      sc.rotation.x = Math.PI / 2; sc.position.set(0, 0.11, -0.28);
      g.add(sc);
    }
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    flash.position.set(0, 0.03, -len * 1.18); flash.visible = false;
    g.add(flash); g.userData.flash = flash;
    return g;
  }

  function createContactShadow(radius = 0.72) {
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 2, radius * 2),
      new THREE.MeshBasicMaterial({ map: TEX.contactShadow, transparent: true, depthWrite: false })
    );
    s.rotation.x = -Math.PI / 2;
    s.position.y = 0.04;
    return s;
  }

  function createHuman(isPlayer, jacketColor, botIndex = -1) {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    const glbRoot = new THREE.Group();
    root.add(rig, glbRoot, createContactShadow(0.75));

    // Dedicated Weapon Mount for .GLB Character (Right-Side Combat Position)
    const glbWeaponMount = new THREE.Group();
    glbWeaponMount.position.set(0.28, 1.18, -0.22);
    glbWeaponMount.visible = false;
    root.add(glbWeaponMount);

    // Fallback Procedural Rig (Automatically hidden once player.glb / bot.glb finishes loading!)
    const skinM = new THREE.MeshStandardMaterial({ color: 0xe2ad8c, roughness: 0.62 });
    const hairM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xe2e8f0 : 0x18181b, roughness: 0.68 });
    const jacketM = isPlayer
      ? new THREE.MeshStandardMaterial({ map: TEX.jacketPlayer, roughness: 0.55 })
      : new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.6 });
    const sleeveRM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xe2e8f0 : jacketColor, roughness: 0.55 });
    const sleeveLM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x1f2937 : jacketColor, roughness: 0.55 });
    const gloveM = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const pantsM = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.78 });
    const padM = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const shoeM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xf1f5f9 : 0x1e293b, roughness: 0.5 });

    const headPivot = new THREE.Group(); headPivot.position.y = 1.66;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 12), skinM);
    head.scale.set(0.92, 1.06, 0.96); head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.208, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), hairM);
    hair.position.set(0, 0.03, 0.01);
    headPivot.add(head, hair);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.18, 0.58, 12), jacketM);
    torso.scale.set(1.24, 1, 0.78); torso.position.y = 1.15; torso.castShadow = true;
    const backWeaponMount = new THREE.Group();
    backWeaponMount.position.set(0.06, 1.24, 0.29);
    backWeaponMount.rotation.set(0.2, Math.PI / 2, 0.65);

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.205, 10, 8), pantsM);
    pelvis.scale.set(1.12, 0.74, 0.82); pelvis.position.y = 0.82;

    function makeArm(side, sleeveMat) {
      const p = new THREE.Group(); p.position.set(side * 0.33, 1.37, 0);
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.066, 0.31, 8), sleeveMat); up.position.y = -0.16; up.castShadow = true;
      const fo = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.26, 8), sleeveMat); fo.position.y = -0.45;
      const ha = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), gloveM); ha.position.y = -0.60;
      p.add(up, fo, ha); return p;
    }
    const armL = makeArm(-1, sleeveLM);
    const armR = makeArm(1, sleeveRM);

    const weaponMount = new THREE.Group();
    weaponMount.position.set(-0.04, -0.58, -0.06);
    weaponMount.rotation.x = -1.15;
    armR.add(weaponMount);

    function makeLeg(side) {
      const p = new THREE.Group(); p.position.set(side * 0.14, 0.83, 0);
      const th = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.084, 0.41, 8), pantsM); th.position.y = -0.21; th.castShadow = true;
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.38, 8), pantsM); sh.position.y = -0.60;
      const bt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.26), shoeM); bt.position.set(0, -0.79, -0.05);
      p.add(th, sh, bt); return p;
    }
    const legL = makeLeg(-1); const legR = makeLeg(1);
    rig.add(headPivot, torso, backWeaponMount, pelvis, armL, armR, legL, legR);

    // Surfboard, Parachute & Aura Ring
    const surfboard = new THREE.Group();
    const sbBody = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 2.3), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.35 }));
    const sbStripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 2.0), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    surfboard.add(sbBody, sbStripe); surfboard.position.set(0, -0.06, 0); surfboard.visible = false;
    root.add(surfboard);

    const chute = new THREE.Group();
    const can = new THREE.Mesh(new THREE.SphereGeometry(2.35, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: 0xf97316, side: THREE.DoubleSide }));
    can.position.y = 4.2;
    const cordM = new THREE.LineBasicMaterial({ color: 0xffffff });
    [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]].forEach(([cx, cz]) => {
      chute.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 1.4, 0.12), new THREE.Vector3(cx, 4.3, cz)]), cordM));
    });
    chute.add(can); chute.visible = false; root.add(chute);

    const auraRing = new THREE.Mesh(new THREE.RingGeometry(1.35, 2.1, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.68 }));
    auraRing.rotation.x = -Math.PI / 2; auraRing.position.y = 0.12; auraRing.visible = false;
    root.add(auraRing);

    // Dedicated Invisible Fast Hitboxes for Bots (Works 100% accurately with ANY .GLB model!)
    if (botIndex >= 0) {
      const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
      const headHit = new THREE.Mesh(new THREE.SphereGeometry(0.27, 8, 8), hitMat);
      headHit.position.set(0, 1.66, 0);
      headHit.userData = { botIndex, isHead: true };

      const bodyHit = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 1.28, 8), hitMat);
      bodyHit.position.set(0, 0.86, 0);
      bodyHit.userData = { botIndex, isHead: false };

      root.add(headHit, bodyHit);
      botHitMeshes.push(headHit, bodyHit);
    }

    const obj = {
      root, rig, glbRoot, glbWeaponMount, headPivot, armL, armR, legL, legR,
      weaponMount, backWeaponMount, surfboard, chute, auraRing,
      curWpnMesh: null, backWpnMesh: null, glbState: null,
      equippedWeaponId: 'FIST', stowedWeaponId: null, glbBob: 0
    };

    if (isPlayer && glbCache.player) attachGlbToChar(obj, glbCache.player, CUSTOM_GLB_CONFIG.playerFaceRotation);
    else if (!isPlayer && glbCache.bot) attachGlbToChar(obj, glbCache.bot, CUSTOM_GLB_CONFIG.botFaceRotation);

    scene.add(root);
    return obj;
  }

  function equipVisualWeapon(charObj, weaponId, stowedGunId = null) {
    charObj.equippedWeaponId = weaponId;
    charObj.stowedWeaponId = stowedGunId;

    if (charObj.curWpnMesh) {
      charObj.weaponMount.remove(charObj.curWpnMesh);
      charObj.glbWeaponMount.remove(charObj.curWpnMesh);
    }
    if (charObj.backWpnMesh) charObj.backWeaponMount.remove(charObj.backWpnMesh);
    charObj.curWpnMesh = null; charObj.backWpnMesh = null;

    if (weaponId && weaponId !== 'FIST') {
      charObj.curWpnMesh = createWeapon3D(weaponId, charObj === playerVisual);
      if (charObj.glbState) {
        charObj.glbWeaponMount.add(charObj.curWpnMesh);
      } else {
        charObj.weaponMount.add(charObj.curWpnMesh);
      }
      charObj.armR.rotation.x = 1.15;
      charObj.armL.rotation.x = 0.85;
    } else {
      charObj.armR.rotation.x = 0; charObj.armL.rotation.x = 0;
      if (stowedGunId && !charObj.glbState) {
        charObj.backWpnMesh = createWeapon3D(stowedGunId);
        charObj.backWeaponMount.add(charObj.backWpnMesh);
      }
    }
        if (charObj === playerVisual && typeof player !== 'undefined' && player && player.slots) {
      const backGuns = player.slots
        .map((s, idx) => (s && idx !== player.activeSlot ? s.id : null))
        .filter(Boolean)
        .slice(0, 2);
      updateBackWeapons(playerVisual, backGuns);
    }
  }

  const planeProps = [];
  function createCargoPlane() {
    const g = new THREE.Group();
    const hullM = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.45 });
    const trimM = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
    const darkM = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.0, 19, 14), hullM); body.rotation.x = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(2.3, 4.8, 14), trimM); nose.rotation.x = -Math.PI / 2; nose.position.z = -11.8;
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.4), darkM); cockpit.position.set(0, 1.0, -9.8);
    const wings = new THREE.Mesh(new THREE.BoxGeometry(26, 0.55, 4.0), hullM); wings.position.set(0, 0.7, -1.2);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.2, 3.6), trimM); tail.position.set(0, 3.0, 8.2);
    const tailWing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.4, 2.2), hullM); tailWing.position.set(0, 1.2, 8.4);
    g.add(body, nose, cockpit, wings, tail, tailWing);

    [-9.2, -4.6, 4.6, 9.2].forEach(px => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 2.4, 10), darkM);
      pod.rotation.x = Math.PI / 2; pod.position.set(px, 0.4, -2.8);
      const bladeGrp = new THREE.Group(); bladeGrp.position.set(px, 0.4, -4.1);
      bladeGrp.add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 0.08), darkM), new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.08), darkM));
      g.add(pod, bladeGrp); planeProps.push(bladeGrp);
    });

    const trailM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 });
    [-12.8, 12.8].forEach(tx => {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.35, 34, 6), trailM);
      tr.rotation.x = Math.PI / 2; tr.position.set(tx, 0.7, 17);
      g.add(tr);
    });

    g.visible = false; scene.add(g);
    return g;
  }

  function createVehicle(type, x, z, color) {
    const g = new THREE.Group();
    const bodyM = new THREE.MeshStandardMaterial({ color, roughness: type === 'sport' ? 0.18 : 0.52, metalness: type === 'sport' ? 0.7 : 0.28 });
    const glassM = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 });
    const tireM = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });

    g.add(createContactShadow(2.4));
    if (type === 'sport') {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.65, 4.7), bodyM); ch.position.y = 0.72; ch.castShadow = true;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.58, 2.1), glassM); cab.position.set(0, 1.28, 0.2);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 0.45), bodyM); wing.position.set(0, 1.32, 2.1);
      g.add(ch, cab, wing);
    } else {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.9, 4.5), bodyM); ch.position.y = 0.95; ch.castShadow = true;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 2.1), glassM); cab.position.set(0, 1.82, 0.45);
      g.add(ch, cab);
    }
    const wheels = [];
    const wg = new THREE.CylinderGeometry(0.48, 0.48, 0.38, 12); wg.rotateZ(Math.PI / 2);
    [[-1.18, -1.42], [1.18, -1.42], [-1.18, 1.42], [1.18, 1.42]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wg, tireM); w.position.set(wx, 0.48, wz); g.add(w); wheels.push(w);
    });
    g.position.set(x, getTerrainHeight(x, z), z);
    scene.add(g);
    return { type, name: type === 'sport' ? 'SPORTS CAR' : 'JEEP', maxSpeed: type === 'sport' ? 35 : 25, mesh: g, wheels, x, z, yaw: 0, speed: 0 };
  }

  /* =========================================================================
     GAME STATE
     ========================================================================= */
  let phase = 'SPLASH';
  const BOT_COUNT = 20;

  let yaw = 0, pitch = -0.06, charFacingYaw = 0;
  let lobbyCharYaw = Math.PI;
  let planeCamYaw = 0.75, planeCamPitch = 0.26;
  let freeLookActive = false, freeLookYaw = 0, freeLookPitch = 0;

  let isScoped = false, isFiring = false, isReloading = false, isDiving = false;
  let autoSprint = false, isHudEditing = false, hudReturnPhase = 'LOBBY';
  let fireCooldown = 0, matchStartTime = 0, landTime = 0;
  let initialShopTimer = 0, zoneRadius = 255, zoneWaitTimer = 25;

  const driveInput = { gas: false, brake: false, left: false, right: false };

  const bots = [], botHitMeshes = [], lootObjects = [], glooWalls = [], grenades = [], tracers = [], particles = [];
  const planeMesh = createCargoPlane();
  const planeState = { x: -215, y: 120, z: -205, dirX: 0.72, dirZ: 0.69, startX: -215, startZ: -205, endX: 215, endZ: 215 };

  const vehicles = [
    createVehicle('sport', 6, 36, 0xdc2626),
    createVehicle('sport', -6, -72, 0x0284c7),
    createVehicle('jeep', 76, 6, 0x3f6212),
    createVehicle('jeep', -76, -6, 0x365314)
  ];
  let activeVehicle = null, airdrop = null, nearbyVehicle = null, nearbyLoot = null, nearVending = false;

  const player = {
    x: 0, y: BASE_LAND_Y, z: 22.8, vy: 0, onGround: true, radius: 0.65,
    hp: 200, maxHp: 200, ep: 50, maxEp: 200,
    coins: 500, helmetLv: 0, vestLv: 0,
    medkits: 2, glooWalls: 2, grenades: 1,
    posture: 'stand', kills: 0, headshots: 0, totalHits: 0, totalDamage: 0, killedBy: '',
    skillActive: 0, skillCooldown: 0,
    activeSlot: 3,
    slots: [null, null, null, { id: 'FIST', ammo: 0, reserve: 0 }]
  };

  const playerVisual = createHuman(true, 0x18181b, -1);

  // Preload player.glb & bot.glb automatically!
        function attachVehicleGlb(v, gltfScene, targetLen, extraRotY = 0) {
    const inner = gltfScene.clone(true);
    inner.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    inner.updateMatrixWorld(true);
    const b1 = new THREE.Box3().setFromObject(inner);
    const s1 = new THREE.Vector3();
    b1.getSize(s1);
    if (s1.x > s1.z) {
      inner.rotation.y = Math.PI / 2;
      inner.updateMatrixWorld(true);
    }
    const b2 = new THREE.Box3().setFromObject(inner);
    const s2 = new THREE.Vector3();
    const c2 = new THREE.Vector3();
    b2.getSize(s2); b2.getCenter(c2);
    const sc = targetLen / (s2.z || 1);

    const wrap = new THREE.Group();
    inner.position.set(-c2.x, -b2.min.y, -c2.z);
    wrap.add(inner);
    wrap.scale.setScalar(sc);
        wrap.rotation.y = extraRotY;
        

    // Keep contact shadow (child 0), hide fallback box car meshes
    for (let i = 1; i < v.mesh.children.length; i++) v.mesh.children[i].visible = false;
    v.wheels.length = 0;
    v.mesh.add(wrap);
  }

  function loadCharacterSkin(charId) {
    const entry = CHARACTER_SKINS.find(c => c.id === charId) || CHARACTER_SKINS[0];
    loadoutState.charId = entry.id;
    saveLoadoutState();
    if (typeof THREE.GLTFLoader === 'undefined' || !entry.modelUrl) return;
    if (glbCache.chars[entry.modelUrl]) {
      attachGlbToChar(playerVisual, glbCache.chars[entry.modelUrl], entry.faceRot, true);
      return;
    }
    const loader = new THREE.GLTFLoader();
    loader.load(entry.modelUrl, gltf => {
      glbCache.chars[entry.modelUrl] = gltf;
      if (entry.id === 'default') glbCache.player = gltf;
      if (loadoutState.charId === entry.id) {
        attachGlbToChar(playerVisual, gltf, entry.faceRot, true);
      }
    }, undefined, () => {
      showFeed('MODEL NOT FOUND');
      setVaultStatus('File not found: ' + entry.modelUrl, true);
    });
  }

  function loadGunSkin(weaponId, skinId) {
    const list = GUN_SKINS[weaponId];
    if (!list) return;
    const entry = list.find(s => s.id === skinId) || list[0];
    loadoutState.gunSkins[weaponId] = entry.id;
    saveLoadoutState();

    const refreshPlayerGun = () => {
      if (playerVisual.equippedWeaponId === weaponId || player.slots.some(s => s && s.id === weaponId)) {
        equipVisualWeapon(playerVisual, playerVisual.equippedWeaponId, playerVisual.stowedWeaponId);
        updateGlbHandWeapon(playerVisual);
      }
    };

    if (!entry.modelUrl) { refreshPlayerGun(); return; }
    if (glbCache.weapons[entry.modelUrl]) { refreshPlayerGun(); return; }
    if (typeof THREE.GLTFLoader === 'undefined') return;

    const loader = new THREE.GLTFLoader();
    loader.load(entry.modelUrl, gltf => {
      gltf.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      glbCache.weapons[entry.modelUrl] = gltf.scene;
      if (entry.modelUrl === './ak47.glb') glbCache.ak47 = gltf.scene;
      refreshPlayerGun();
    }, undefined, () => {
      showFeed('GUN FILE NOT FOUND');
      setVaultStatus('File not found: ' + entry.modelUrl, true);
      refreshPlayerGun();
    });
  }

  function loadGlooSkin(glooId) {
    const entry = GLOO_SKINS.find(g => g.id === glooId) || GLOO_SKINS[0];
    loadoutState.glooId = entry.id;
    saveLoadoutState();
    if (!entry.textureUrl || glbCache.glooTex[entry.textureUrl]) return;
    hdTexLoader.load(entry.textureUrl, tex => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.encoding = THREE.sRGBEncoding;
      glbCache.glooTex[entry.textureUrl] = tex;
    }, undefined, () => {});
  }

  function getActiveGlooTexture() {
    const entry = GLOO_SKINS.find(g => g.id === loadoutState.glooId) || GLOO_SKINS[0];
    if (entry && entry.textureUrl && glbCache.glooTex[entry.textureUrl]) {
      return glbCache.glooTex[entry.textureUrl];
    }
    return TEX.glooIce;
  }

  function preloadGlbModels() {
    if (typeof THREE.GLTFLoader === 'undefined') return;
    const loader = new THREE.GLTFLoader();

    // Load saved character skin (defaults to ./player.glb)
    loadCharacterSkin(loadoutState.charId);
    // Preload saved gloo wall skin image & saved gun skins
    loadGlooSkin(loadoutState.glooId);
    Object.keys(loadoutState.gunSkins).forEach(wId => {
      const entry = getSelectedGunSkinEntry(wId);
      if (entry && entry.modelUrl) loadGunSkin(wId, entry.id);
    });

    if (CUSTOM_GLB_CONFIG.botModelUrl) {
      loader.load(CUSTOM_GLB_CONFIG.botModelUrl, gltf => {
        glbCache.bot = gltf;
        bots.forEach(b => attachGlbToChar(b.visual, gltf, CUSTOM_GLB_CONFIG.botFaceRotation));
      }, undefined, () => {});
    }

    loader.load('./ak47.glb', gltf => {
      gltf.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      glbCache.ak47 = gltf.scene;
      glbCache.weapons['./ak47.glb'] = gltf.scene;
      if (playerVisual.equippedWeaponId === 'AK47') {
        equipVisualWeapon(playerVisual, 'AK47', playerVisual.stowedWeaponId);
        updateGlbHandWeapon(playerVisual);
      }
      bots.forEach(b => {
        if (b.visual.equippedWeaponId === 'AK47') {
          equipVisualWeapon(b.visual, 'AK47', b.visual.stowedWeaponId);
          updateGlbHandWeapon(b.visual);
        }
      });
    }, undefined, () => {});

    // Sports Car (.glb)
    loader.load('./car.glb', gltf => {
      vehicles.forEach(v => { if (v.type === 'sport') attachVehicleGlb(v, gltf.scene, 4.7); });
    }, undefined, () => {});

    // Jeep (.glb)
    loader.load('./jeep.glb', gltf => {
            vehicles.forEach(v => { if (v.type === 'jeep') attachVehicleGlb(v, gltf.scene, 4.5, Math.PI); });
    }, undefined, () => {});

    // Cargo Plane (.glb) - auto activates when plane.glb is added!
    loader.load('./plane.glb', gltf => {
      const inner = gltf.scene;
      inner.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      inner.updateMatrixWorld(true);
      const b1 = new THREE.Box3().setFromObject(inner);
      const s1 = new THREE.Vector3();
      b1.getSize(s1);
      const c1 = new THREE.Vector3();
      b1.getCenter(c1);
      const sc = 25 / (Math.max(s1.x, s1.z) || 1);

      const wrap = new THREE.Group();
      inner.position.set(-c1.x, -c1.y, -c1.z);
      wrap.add(inner);
      wrap.scale.setScalar(sc);
            wrap.rotation.y = Math.PI / 2;
            

      planeMesh.children.forEach(ch => { ch.visible = false; });
      planeMesh.add(wrap);
    }, undefined, () => {});
  }
  preloadGlbModels();



  /* =========================================================================
     DOM REFERENCES & FAST SHORT FEED ALERTS
     ========================================================================= */
  const elSplash = document.getElementById('splash-screen');
  const elLobby = document.getElementById('lobby-screen');
  const elMatchLoad = document.getElementById('match-loading');
  const elHud = document.getElementById('hud');
  const elFlightHud = document.getElementById('flight-hud');
  const elCombatHud = document.getElementById('combat-hud');
  const elDriveHud = document.getElementById('drive-hud');
  const elWeaponPanel = document.getElementById('weapon-panel');
  const elJoyZone = document.getElementById('joy-zone');
  const elCamZone = document.getElementById('cam-zone');
  const elPlaneLabels = document.getElementById('plane-labels-layer');

  const btnEject = document.getElementById('btn-eject');
  const btnDive = document.getElementById('btn-dive');
  const btnChute = document.getElementById('btn-chute');
  const btnShop = document.getElementById('btn-shop');
  const btnDrive = document.getElementById('btn-drive');
  const btnLoot = document.getElementById('btn-loot');
  const btnSprint = document.getElementById('btn-sprint');
  const btnCrouch = document.getElementById('btn-crouch');
  const btnProne = document.getElementById('btn-prone');
  const btnScope = document.getElementById('btn-scope');
  const btnSkill = document.getElementById('btn-skill');
  const btnFire = document.getElementById('btn-fire');
  const btnFireLeft = document.getElementById('btn-fire-left');

  const crosshair = document.getElementById('crosshair');
  const sniperScope = document.getElementById('sniper-scope');
  const damageFlash = document.getElementById('damage-flash');
  const damageLayer = document.getElementById('damage-layer');
  const killFeed = document.getElementById('kill-feed');
  const zoneAlert = document.getElementById('zone-alert');
  const airdropAlert = document.getElementById('airdrop-alert');
  const minimapCtx = document.getElementById('minimap').getContext('2d');
  const fullmapCtx = document.getElementById('fullmap-canvas').getContext('2d');

  const locationTags = INDIA_LOCATIONS.map(loc => {
    const div = document.createElement('div');
    div.className = 'map-tag-3d' + (loc.major ? ' major' : '');
    div.textContent = loc.name;
    elPlaneLabels.appendChild(div);
    return { loc, el: div };
  });

  let feedTimer = null;
  function showFeed(msg) {
    killFeed.textContent = msg;
    killFeed.style.opacity = '1';
    clearTimeout(feedTimer);
    feedTimer = setTimeout(() => { killFeed.style.opacity = '0'; }, 1250);
  }

  function spawnDmgPop(worldPos, dmg, isHead) {
    const v = worldPos.clone().project(camera);
    if (v.z > 1) return;
    const d = document.createElement('div');
    d.className = 'dmg-pop' + (isHead ? ' head' : '');
    d.textContent = Math.round(dmg);
    d.style.left = ((v.x * 0.5 + 0.5) * window.innerWidth) + 'px';
    d.style.top = ((-v.y * 0.5 + 0.5) * window.innerHeight) + 'px';
    damageLayer.appendChild(d);
    setTimeout(() => d.remove(), 620);
  }

  function getActiveSlotObj() { return player.slots[player.activeSlot] || player.slots[3]; }
  function getStowedGunId() {
    for (let i = 0; i < 3; i++) if (player.slots[i]) return player.slots[i].id;
    return null;
  }

  function isAnyModalOpen() {
    return (
      document.getElementById('shop-modal').style.display === 'flex' ||
      document.getElementById('bag-modal').style.display === 'flex' ||
      document.getElementById('settings-modal').style.display === 'flex' ||
      document.getElementById('fullmap-modal').style.display === 'flex' ||
      (document.getElementById('vault-modal') && document.getElementById('vault-modal').style.display === 'flex') ||
      (document.getElementById('profile-modal') && document.getElementById('profile-modal').style.display === 'flex')
    );
  }

  let fireTouchId = null, leftFireTouchId = null;
  let headDragMomentum = 0;

  function stopAllFiring() {
    isFiring = false;
    fireTouchId = null;
    leftFireTouchId = null;
    headDragMomentum = 0;
    btnFire.classList.remove('firing');
    btnFireLeft.classList.remove('active');
  }

  function updateCompass() {
    const deg = Math.round(((-yaw * 180 / Math.PI) % 360 + 360) % 360);
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const idx = Math.round(deg / 45) % 8;
    const strip = `${dirs[(idx + 7) % 8]} | ${dirs[idx]} | ${dirs[(idx + 1) % 8]}`;
    document.getElementById('compass-strip').textContent = strip;
    document.getElementById('compass-val').textContent = `${deg} ${dirs[idx]}`;
  }

  function updateHUD() {
    const aliveBots = bots.filter(b => b.alive).length;
    const aliveTotal = aliveBots + (player.hp > 0 ? 1 : 0);
    document.getElementById('ui-alive').textContent = aliveTotal;
    document.getElementById('ui-kills').textContent = player.kills;
    document.getElementById('ui-coins').textContent = player.coins;
    document.getElementById('ui-cabin').textContent = Math.max(1, Math.min(aliveTotal, Math.round((140 - planeState.x) / 14)));

    document.getElementById('ui-hp').textContent = `HP ${Math.ceil(player.hp)}/${player.maxHp}`;
    document.getElementById('hp-fill').style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    document.getElementById('hp-fill').style.background = player.hp < 65 ? '#ef4444' : '#ffffff';
    document.getElementById('ep-fill').style.width = `${Math.max(0, (player.ep / player.maxEp) * 100)}%`;

    document.getElementById('ui-helm').textContent = player.helmetLv;
    document.getElementById('ui-vest').textContent = player.vestLv;
    document.getElementById('ui-med').textContent = player.medkits;
    document.getElementById('ui-gloo').textContent = player.glooWalls;
    document.getElementById('ui-nade').textContent = player.grenades;

    const cur = getActiveSlotObj();
    const w = WEAPONS[cur.id];
    document.getElementById('active-wpn-name').textContent = w.name;
    document.getElementById('active-wpn-tag').textContent = w.tag;
    document.getElementById('active-wpn-ammo').textContent = cur.id === 'FIST' ? 'INF' : `${cur.ammo}/${cur.reserve}`;
    document.getElementById('active-wpn-rld').textContent = cur.id === 'FIST' ? 'MELEE' : (isReloading ? 'RELOAD...' : 'RELOAD');

    const fireSvgPath = cur.id === 'FIST' ? SVG_FIST : SVG_BULLET;
    document.querySelectorAll('.dyn-fire-svg').forEach(svg => { svg.innerHTML = fireSvgPath; });

    for (let i = 0; i < 4; i++) {
      const el = document.getElementById(`sub-slot-${i}`);
      const sl = player.slots[i];
      el.classList.toggle('active', i === player.activeSlot);
      el.querySelector('.ss-name').textContent = sl ? WEAPONS[sl.id].name : 'EMPTY';
      el.querySelector('.ss-ammo').textContent = sl ? (sl.id === 'FIST' ? 'INF' : sl.ammo) : '--';
    }

    const skTxt = document.getElementById('ui-skill-cd');
    if (player.skillActive > 0) { skTxt.textContent = `${Math.ceil(player.skillActive)}s`; btnSkill.classList.remove('cooldown'); }
    else if (player.skillCooldown > 0) { skTxt.textContent = `${Math.ceil(player.skillCooldown)}s`; btnSkill.classList.add('cooldown'); }
    else { skTxt.textContent = 'RDY'; btnSkill.classList.remove('cooldown'); }

    updateCompass();
  }

  function setPhaseUI(newPhase) {
    phase = newPhase;
    const isFlight = (phase === 'PLANE' || phase === 'SKYDIVE' || phase === 'PARACHUTE');
    const isPlaying = (phase === 'PLAYING');

    elFlightHud.style.display = isFlight ? 'block' : 'none';
    elCombatHud.style.display = (isPlaying && !activeVehicle) ? 'block' : 'none';
    elDriveHud.style.display = (isPlaying && !!activeVehicle) ? 'block' : 'none';
    elWeaponPanel.style.display = (isPlaying && !activeVehicle) ? 'flex' : 'none';
    elJoyZone.style.display = (phase === 'SKYDIVE' || phase === 'PARACHUTE' || (isPlaying && !activeVehicle)) ? 'flex' : 'none';
    elPlaneLabels.style.display = isFlight ? 'block' : 'none';

    btnEject.style.display = phase === 'PLANE' ? 'flex' : 'none';
    btnDive.style.display = phase === 'SKYDIVE' ? 'flex' : 'none';
    btnChute.style.display = phase === 'SKYDIVE' ? 'flex' : 'none';
    document.getElementById('cabin-pill').style.display = phase === 'PLANE' ? 'block' : 'none';
    document.getElementById('alt-box').style.display = (phase === 'SKYDIVE' || phase === 'PARACHUTE') ? 'block' : 'none';
    document.getElementById('fullmap-eject-btn').style.display = phase === 'PLANE' ? 'inline-block' : 'none';
  }

  /* =========================================================================
     CUSTOM HUD EDITOR (DRAG, RESIZE, OPACITY, LOCALSTORAGE SAVE & RESET)
     ========================================================================= */
  const HUD_STORAGE_KEY = 'freesmax_custom_hud_v4';
  const hudCustomEls = Array.from(document.querySelectorAll('.hud-customizable'));
  const elHudEditorBar = document.getElementById('hud-editor-bar');
  const heSelectedName = document.getElementById('he-selected-name');
  const heSizeSlider = document.getElementById('he-size-slider');
  const heSizeVal = document.getElementById('he-size-val');
  const heOpSlider = document.getElementById('he-op-slider');
  const heOpVal = document.getElementById('he-op-val');

  let savedHudLayout = {}, workingHudLayout = {}, selectedHudEl = null;

  function loadSavedHudLayout() {
    try {
      const raw = localStorage.getItem(HUD_STORAGE_KEY);
      savedHudLayout = raw ? JSON.parse(raw) : {};
    } catch { savedHudLayout = {}; }
    applyHudLayout(savedHudLayout);
  }

  function applyHudLayout(layout) {
    hudCustomEls.forEach(el => {
      const id = el.dataset.hudId;
      const cfg = layout[id];
      if (cfg) {
        if (cfg.left !== undefined && cfg.top !== undefined) {
          el.style.left = cfg.left + '%'; el.style.top = cfg.top + '%';
          el.style.right = 'auto'; el.style.bottom = 'auto';
        }
        el.style.transform = `scale(${(cfg.scale || 100) / 100})`;
        el.style.opacity = String((cfg.opacity || 100) / 100);
      } else {
        el.style.left = ''; el.style.top = ''; el.style.right = ''; el.style.bottom = '';
        el.style.transform = ''; el.style.opacity = '';
      }
    });
  }

  function selectHudElement(el) {
    hudCustomEls.forEach(item => item.classList.remove('hud-selected'));
    selectedHudEl = el;
    if (!el) { heSelectedName.textContent = 'TAP A BUTTON TO EDIT'; return; }
    el.classList.add('hud-selected');
    heSelectedName.textContent = el.dataset.hudLabel || el.dataset.hudId.toUpperCase();
    const cfg = workingHudLayout[el.dataset.hudId] || { scale: 100, opacity: 100 };
    heSizeSlider.value = cfg.scale || 100; heSizeVal.textContent = (cfg.scale || 100) + '%';
    heOpSlider.value = cfg.opacity || 100; heOpVal.textContent = (cfg.opacity || 100) + '%';
  }

  function openHudEditor() {
    if (isHudEditing) return;
    stopAllFiring();
    hudReturnPhase = phase;
    isHudEditing = true;
    workingHudLayout = JSON.parse(JSON.stringify(savedHudLayout));

    document.getElementById('settings-modal').style.display = 'none';
    elLobby.style.display = 'none';
    document.body.classList.add('hud-edit-mode');
    elHud.style.display = 'block';
    elCombatHud.style.display = 'block';
    elJoyZone.style.display = 'flex';
    elDriveHud.style.display = 'none';
    elFlightHud.style.display = 'none';
    elHudEditorBar.style.display = 'block';
    selectHudElement(btnFire);
  }

  function closeHudEditor(saveChanges) {
    if (!isHudEditing) return;
    isHudEditing = false;
    document.body.classList.remove('hud-edit-mode');
    elHudEditorBar.style.display = 'none';
    hudCustomEls.forEach(item => item.classList.remove('hud-selected'));
    selectedHudEl = null;

    if (saveChanges) {
      savedHudLayout = JSON.parse(JSON.stringify(workingHudLayout));
      try { localStorage.setItem(HUD_STORAGE_KEY, JSON.stringify(savedHudLayout)); } catch {}
    }
    applyHudLayout(savedHudLayout);

    if (hudReturnPhase === 'LOBBY') {
      elHud.style.display = 'none'; elCombatHud.style.display = 'none'; elJoyZone.style.display = 'none';
      elLobby.style.display = 'block';
    } else {
      setPhaseUI(hudReturnPhase);
      if (saveChanges) showFeed('HUD SAVED');
    }
  }

  let dragHudId = null, dragOffX = 0, dragOffY = 0;
  function startHudDrag(el, clientX, clientY) {
    selectHudElement(el);
    const rect = el.getBoundingClientRect();
    dragOffX = clientX - rect.left; dragOffY = clientY - rect.top;
  }
  function moveHudDrag(el, clientX, clientY) {
    const xPct = Math.max(1, Math.min(92, ((clientX - dragOffX) / window.innerWidth) * 100));
    const yPct = Math.max(4, Math.min(88, ((clientY - dragOffY) / window.innerHeight) * 100));
    const id = el.dataset.hudId;
    if (!workingHudLayout[id]) workingHudLayout[id] = { scale: 100, opacity: 100 };
    workingHudLayout[id].left = Number(xPct.toFixed(2));
    workingHudLayout[id].top = Number(yPct.toFixed(2));
    el.style.left = xPct + '%'; el.style.top = yPct + '%';
    el.style.right = 'auto'; el.style.bottom = 'auto';
  }

  hudCustomEls.forEach(el => {
    el.addEventListener('touchstart', e => {
      if (!isHudEditing) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const t = e.changedTouches[0]; dragHudId = t.identifier;
      startHudDrag(el, t.clientX, t.clientY);
    }, { capture: true, passive: false });
    el.addEventListener('touchmove', e => {
      if (!isHudEditing) return;
      e.preventDefault(); e.stopImmediatePropagation();
      for (const t of e.changedTouches) if (t.identifier === dragHudId) moveHudDrag(el, t.clientX, t.clientY);
    }, { capture: true, passive: false });
    el.addEventListener('touchend', e => {
      if (!isHudEditing) return;
      e.stopImmediatePropagation();
      for (const t of e.changedTouches) if (t.identifier === dragHudId) dragHudId = null;
    }, { capture: true });

    let mDrag = false;
    el.addEventListener('mousedown', e => {
      if (!isHudEditing) return;
      e.preventDefault(); e.stopImmediatePropagation();
      mDrag = true; startHudDrag(el, e.clientX, e.clientY);
    }, { capture: true });
    window.addEventListener('mousemove', e => { if (isHudEditing && mDrag) moveHudDrag(el, e.clientX, e.clientY); });
    window.addEventListener('mouseup', () => { mDrag = false; });
  });

  heSizeSlider.addEventListener('input', () => {
    if (!selectedHudEl) return;
    const val = Number(heSizeSlider.value); heSizeVal.textContent = val + '%';
    const id = selectedHudEl.dataset.hudId;
    if (!workingHudLayout[id]) workingHudLayout[id] = { scale: 100, opacity: 100 };
    workingHudLayout[id].scale = val;
    selectedHudEl.style.transform = `scale(${val / 100})`;
  });
  heOpSlider.addEventListener('input', () => {
    if (!selectedHudEl) return;
    const val = Number(heOpSlider.value); heOpVal.textContent = val + '%';
    const id = selectedHudEl.dataset.hudId;
    if (!workingHudLayout[id]) workingHudLayout[id] = { scale: 100, opacity: 100 };
    workingHudLayout[id].opacity = val;
    selectedHudEl.style.opacity = String(val / 100);
  });

  document.getElementById('btn-hud-reset').addEventListener('click', () => {
    workingHudLayout = {}; applyHudLayout(workingHudLayout);
    if (selectedHudEl) selectHudElement(selectedHudEl);
  });
  document.getElementById('btn-hud-cancel').addEventListener('click', () => closeHudEditor(false));
  document.getElementById('btn-hud-save').addEventListener('click', () => closeHudEditor(true));
  document.getElementById('lobby-hud-btn').addEventListener('click', openHudEditor);
  document.getElementById('btn-open-hud-editor').addEventListener('click', openHudEditor);

  /* =========================================================================
     LOOT, SOLID WALL COLLISION, GLOO WALL & GRENADES
     ========================================================================= */
  function clearDynamic() {
    bots.forEach(b => scene.remove(b.visual.root)); bots.length = 0; botHitMeshes.length = 0;
    lootObjects.forEach(l => scene.remove(l.mesh)); lootObjects.length = 0;
    glooWalls.forEach(gw => {
      scene.remove(gw.mesh);
      const si = shootObstacles.indexOf(gw.mesh); if (si >= 0) shootObstacles.splice(si, 1);
      const ci = wallColliders.indexOf(gw.collider); if (ci >= 0) wallColliders.splice(ci, 1);
      const cami = cameraObstacles.indexOf(gw.mesh); if (cami >= 0) cameraObstacles.splice(cami, 1);
    });
    glooWalls.length = 0;
    grenades.forEach(g => scene.remove(g.mesh)); grenades.length = 0;
    if (airdrop) { scene.remove(airdrop.mesh); airdrop = null; }
  }

  function spawnLoot(type, x, z, extra = {}) {
    const gy = getTerrainHeight(x, z);
    let mesh;
    if (type === 'mushroom') {
      const g = new THREE.Group();
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })); st.position.y = 0.17;
      const cp = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12 })); cp.position.y = 0.34;
      g.add(st, cp); mesh = g;
    } else if (type === 'deathbox') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.95), new THREE.MeshStandardMaterial({ color: 0x334155, emissive: 0xdc2626, emissiveIntensity: 0.45 }));
      mesh.position.y = 0.34;
    } else if (type === 'weapon') {
      mesh = createWeapon3D(extra.weaponId || 'AK47');
      mesh.scale.set(1.45, 1.45, 1.45); mesh.position.y = 0.45;
    } else {
      const col = type === 'medkit' ? 0x10b981 : (type === 'armor' ? 0x0284c7 : 0xeab308);
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.62), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.22 }));
      mesh.position.y = 0.32;
    }
    mesh.position.set(x, gy + (mesh.position.y || 0.2), z);
    scene.add(mesh);
    lootObjects.push({ type, x, z, mesh, active: true, ...extra });
  }

  function spawnAirdrop() {
    const ax = (Math.random() - 0.5) * 44, az = (Math.random() - 0.5) * 44;
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x1e3a8a }));
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.32, 1.84), new THREE.MeshStandardMaterial({ color: 0xdc2626 })); lid.position.y = 0.9;
    const ch = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: 0xfef08a, side: THREE.DoubleSide })); ch.position.y = 3.8;
    g.add(box, lid, ch); g.position.set(ax, 95, az); scene.add(g);
    airdrop = { mesh: g, chute: ch, x: ax, y: 95, z: az, landed: false, looted: false, smokeTimer: 0 };
    airdropAlert.style.display = 'block';
    setTimeout(() => { airdropAlert.style.display = 'none'; }, 3000);
  }

  // Returns true if entity hit any wall/house/tree (Fixes vehicle passing through buildings!)
  function resolveWalls(ent) {
    let collided = false;
    const r = ent.radius || 0.65;
    const lim = MAP_HALF - Math.max(3, r);
    if (ent.x < -lim) { ent.x = -lim; collided = true; }
    if (ent.x > lim)  { ent.x = lim;  collided = true; }
    if (ent.z < -lim) { ent.z = -lim; collided = true; }
    if (ent.z > lim)  { ent.z = lim;  collided = true; }

    const ey = ent.y !== undefined ? ent.y : BASE_LAND_Y;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < wallColliders.length; i++) {
        const o = wallColliders[i];
        if (o.maxY !== undefined && ey > o.maxY - 0.25) continue;
        const cx = Math.max(o.minX, Math.min(ent.x, o.maxX));
        const cz = Math.max(o.minZ, Math.min(ent.z, o.maxZ));
        const dx = ent.x - cx, dz = ent.z - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < r * r) {
          collided = true;
          if (dSq > 0.00001) {
            const d = Math.sqrt(dSq);
            ent.x += (dx / d) * (r - d);
            ent.z += (dz / d) * (r - d);
          } else {
            // Inside collider center fallback: push out along nearest face
            const dl = Math.abs(ent.x - o.minX), dr = Math.abs(o.maxX - ent.x);
            const dt = Math.abs(ent.z - o.minZ), db = Math.abs(o.maxZ - ent.z);
            const m = Math.min(dl, dr, dt, db);
            if (m === dl) ent.x = o.minX - r;
            else if (m === dr) ent.x = o.maxX + r;
            else if (m === dt) ent.z = o.minZ - r;
            else ent.z = o.maxZ + r;
          }
        }
      }
    }
    return collided;
  }

  function spawnTracer(from, to, color = 0xfef08a) {
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([from, to]),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 })
    );
    scene.add(line); tracers.push({ line, life: 0.06 });
  }

  function spawnParticle(pos, vel, color, size, life) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 6, 6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
    m.position.copy(pos); scene.add(m);
    particles.push({ mesh: m, vel, life, maxLife: life });
  }

  function deployGlooWall() {
    if (phase !== 'PLAYING' || activeVehicle || isHudEditing) return;
    if (player.glooWalls <= 0) { showFeed('NO GLOO WALL'); return; }
    player.glooWalls--; SoundHooks.onGloo();
    charFacingYaw = yaw;

    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const gx = player.x + fx * 3.0, gz = player.z + fz * 3.0;
    const gy = getSupportHeight(gx, gz, player.y + 0.5);

    const geo = new THREE.CylinderGeometry(2.6, 2.75, 2.75, 14, 3, true, Math.PI * 0.72, Math.PI * 0.56);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const n = (Math.sin(pos.getX(i) * 3.2) + Math.cos(pos.getY(i) * 4.5)) * 0.12;
      pos.setX(i, pos.getX(i) + n);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: getActiveGlooTexture(), roughness: 0.58, side: THREE.DoubleSide }));
    mesh.position.set(player.x + fx * 0.65, gy + 1.38, player.z + fz * 0.65);
    mesh.rotation.y = yaw; mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);

    const collider = { minX: gx - 1.45, maxX: gx + 1.45, minZ: gz - 1.45, maxZ: gz + 1.45, maxY: gy + 2.8 };
    wallColliders.push(collider); shootObstacles.push(mesh); cameraObstacles.push(mesh);
    const gw = { mesh, collider, hp: 420 };
    mesh.userData.glooWall = gw; glooWalls.push(gw);
    showFeed('GLOO DEPLOYED'); updateHUD();
  }

  function throwGrenade() {
    if (phase !== 'PLAYING' || activeVehicle || isHudEditing) return;
    if (player.grenades <= 0) { showFeed('NO GRENADE'); return; }
    player.grenades--; charFacingYaw = yaw;
    const dir = new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch) + 0.35, -Math.cos(yaw) * Math.cos(pitch)).normalize();
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshStandardMaterial({ color: 0x15803d, emissive: 0xdc2626, emissiveIntensity: 0.45 }));
    m.position.set(player.x, player.y + 1.6, player.z); scene.add(m);
    grenades.push({ mesh: m, vel: dir.multiplyScalar(23), fuse: 2.0 });
    showFeed('GRENADE OUT'); updateHUD();
  }

  function explodeGrenade(pos) {
    SoundHooks.onExplosion();
    for (let i = 0; i < 18; i++) {
      spawnParticle(pos.clone(), new THREE.Vector3((Math.random() - 0.5) * 14, 3 + Math.random() * 9, (Math.random() - 0.5) * 14), i % 2 === 0 ? 0xf97316 : 0xfacc15, 0.5, 0.55);
    }
    bots.forEach(b => {
      if (!b.alive) return;
      const d = Math.hypot(b.x - pos.x, b.z - pos.z);
      if (d < 11) damageBot(b, Math.max(30, (1 - d / 11) * 170), false, new THREE.Vector3(b.x, b.y + 1.5, b.z));
    });
    const dp = Math.hypot(player.x - pos.x, player.z - pos.z);
    if (dp < 8) damagePlayer((1 - dp / 8) * 70, 'GRENADE');
  }

  /* =========================================================================
     WEAPONS, SHOP, BACKPACK & ZERO-DRIFT PARALLAX-FREE AIM LOCK
     ========================================================================= */
  function giveWeaponToPlayer(weaponId) {
    const w = WEAPONS[weaponId]; if (!w) return;
    let targetSlot = 0;
    if (w.slotType === 'pistol') targetSlot = 2;
    else {
      if (!player.slots[0]) targetSlot = 0;
      else if (!player.slots[1]) targetSlot = 1;
      else targetSlot = (player.activeSlot === 0 || player.activeSlot === 1) ? player.activeSlot : 0;
    }
    player.slots[targetSlot] = { id: weaponId, ammo: w.mag, reserve: w.mag * 3 };
    selectSlot(targetSlot);
  }

  function selectSlot(idx) {
    if (idx < 0 || idx > 3) return;
    if (!player.slots[idx]) { showFeed('SLOT EMPTY'); return; }
    player.activeSlot = idx;
    isReloading = false; isScoped = false;
    btnScope.classList.remove('active');
    sniperScope.style.display = 'none';
    crosshair.classList.remove('scoped');
    equipVisualWeapon(playerVisual, player.slots[idx].id, getStowedGunId());
    updateHUD();
  }

  function openShopModal() {
    if (phase !== 'PLAYING' || isHudEditing) return;
    stopAllFiring();
    renderShopItems();
    document.getElementById('shop-modal').style.display = 'flex';
  }

  function renderShopItems() {
    document.getElementById('shop-coins-val').textContent = player.coins;
    const grid = document.getElementById('shop-items-grid');
    grid.innerHTML = '';
    SHOP_CATALOG.forEach(item => {
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `<div class="si-info"><strong>${item.label}</strong><small>${item.sub}</small></div>
        <button class="buy-btn" ${player.coins < item.price ? 'disabled' : ''}>${item.price}</button>`;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (player.coins < item.price) return;
        player.coins -= item.price; SoundHooks.onBuy();
        if (item.kind === 'weapon') { giveWeaponToPlayer(item.id); showFeed(`BOUGHT ${item.id}`); }
        else if (item.id === 'MEDKIT') { player.medkits += 2; showFeed('+2 MEDKIT'); }
        else if (item.id === 'GLOO') { player.glooWalls += 3; showFeed('+3 GLOO'); }
        else if (item.id === 'AMMO') {
          const cur = getActiveSlotObj();
          if (cur.id !== 'FIST') cur.reserve += 60;
          else if (player.slots[0]) player.slots[0].reserve += 60;
          showFeed('+60 AMMO');
        } else if (item.id === 'ARMOR') {
          player.helmetLv = Math.max(player.helmetLv, 2); player.vestLv = Math.max(player.vestLv, 2);
          showFeed('LV.2 ARMOR');
        }
        renderShopItems(); updateHUD();
      });
      grid.appendChild(card);
    });
  }

  function openBagModal() {
    if (phase !== 'PLAYING' || isHudEditing) return;
    stopAllFiring();
    document.getElementById('bag-content').innerHTML = `
      <div class="bag-row"><span>COINS</span><strong>${player.coins}</strong></div>
      <div class="bag-row"><span>HELM / VEST</span><strong>L${player.helmetLv} / L${player.vestLv}</strong></div>
      <div class="bag-row"><span>MEDKITS</span><strong>${player.medkits}</strong></div>
      <div class="bag-row"><span>GLOO WALLS</span><strong>${player.glooWalls}</strong></div>
      <div class="bag-row"><span>GRENADES</span><strong>${player.grenades}</strong></div>
      <div class="bag-row"><span>EP ENERGY</span><strong>${Math.floor(player.ep)}/200</strong></div>`;
    document.getElementById('bag-modal').style.display = 'flex';
  }

  function reloadWeapon() {
    if (isHudEditing) return;
    const cur = getActiveSlotObj();
    if (cur.id === 'FIST') return;
    const w = WEAPONS[cur.id];
    if (isReloading) return;
    if (cur.ammo >= w.mag) { showFeed('AMMO FULL'); return; }
    if (cur.reserve <= 0) { showFeed('NO AMMO'); return; }
    isReloading = true; SoundHooks.onReload(); updateHUD();
    setTimeout(() => {
      if (phase !== 'PLAYING') return;
      const take = Math.min(w.mag - cur.ammo, cur.reserve);
      cur.ammo += take; cur.reserve -= take;
      isReloading = false; updateHUD();
    }, 1000);
  }

  function useMedkit() {
    if (phase !== 'PLAYING' || isHudEditing) return;
    if (player.medkits <= 0) { showFeed('NO MEDKIT'); return; }
    if (player.hp >= player.maxHp) { showFeed('HP FULL'); return; }
    player.medkits--; player.hp = Math.min(player.maxHp, player.hp + 75);
    SoundHooks.onLoot(); showFeed('+75 HP'); updateHUD();
  }

  function activateSkill() {
    if (phase !== 'PLAYING' || isHudEditing) return;
    if (player.skillActive > 0) { showFeed('SKILL ACTIVE'); return; }
    if (player.skillCooldown > 0) { showFeed(`WAIT ${Math.ceil(player.skillCooldown)}s`); return; }
    player.skillActive = 10; player.skillCooldown = 28;
    playerVisual.auraRing.visible = true;
    showFeed('AURA ON'); updateHUD();
  }

  const raycaster = new THREE.Raycaster();
  let lockedTargetBot = null;

  function getCameraShoulderOffset() {
    const curW = WEAPONS[getActiveSlotObj().id];
    if (freeLookActive) return 0;
    if (isScoped) return curW.sniper ? 0 : 0.38;
    return 0.65;
  }

  function getCameraEyeHeight() {
    return player.posture === 'prone' ? 0.65 : (player.posture === 'crouch' ? 1.32 : 1.78);
  }

  // Exact Parallax-Free Aim Angles from Camera Sightline Pivot -> Enemy Chest (1.20m) or Head (1.66m)
  function getExactCameraAimAngles(bot, targetHeightOffset = 1.20) {
    const shoulder = getCameraShoulderOffset();
    const eyeY = player.y + getCameraEyeHeight();
    let testYaw = yaw;
    let targetYaw = yaw, targetPitch = pitch;

    // 2 iterations eliminate shoulder-offset parallax completely (< 0.001 deg error!)
    for (let k = 0; k < 2; k++) {
      const px = player.x + Math.cos(testYaw) * shoulder;
      const pz = player.z - Math.sin(testYaw) * shoulder;
      const dx = bot.x - px, dz = bot.z - pz;
      const distH = Math.hypot(dx, dz) || 1;
      targetYaw = Math.atan2(-dx, -dz);
      targetPitch = Math.atan2((bot.y + targetHeightOffset) - eyeY, distH);
      testYaw = targetYaw;
    }
    return { targetYaw, targetPitch };
  }

  function findAimLockBot(maxAngle = 0.165, maxDist = 125) {
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    let best = null, bestAng = maxAngle;
    for (let i = 0; i < bots.length; i++) {
      const b = bots[i]; if (!b.alive) continue;
      const chest = new THREE.Vector3(b.x, b.y + 1.25, b.z);
      const toB = chest.clone().sub(camera.position);
      const dist = toB.length();
      if (dist > maxDist || dist < 1.2) continue;
      const ang = camDir.angleTo(toB.clone().normalize());
      if (ang < bestAng) {
        raycaster.set(camera.position, toB.normalize());
        raycaster.far = dist - 0.4;
        if (raycaster.intersectObjects(shootObstacles, false).length === 0) {
          bestAng = ang; best = b;
        }
      }
    }
    return best;
  }

   function snapAimToBot(bot, yawStrength = 0.55, pitchStrength = 0.5, targetH = 1.20) {
    if (!bot || !bot.alive) return 1.20;
    const chestAim = getExactCameraAimAngles(bot, 1.20);
    const headAim = getExactCameraAimAngles(bot, 1.66);
    const midPitch = (chestAim.targetPitch + headAim.targetPitch) * 0.5;

    // Smart Free Fire Drag Headshot: Upward drag OR aiming above chest snaps & stays on HEAD!
    const wantHead = (targetH > 1.45) || (headDragMomentum > 0.035) || (pitch >= midPitch);
    const chosen = wantHead ? headAim : chestAim;

    let dYaw = chosen.targetYaw - yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    yaw += dYaw * yawStrength;

    if (pitchStrength > 0) {
      pitch += (chosen.targetPitch - pitch) * pitchStrength;
      pitch = Math.max(-0.58, Math.min(0.65, pitch));
    }
    return wantHead ? 1.66 : 1.20;
  }

  function damageBot(bot, dmg, isHead, hitPos) {
    if (!bot.alive) return;
    bot.hp -= dmg;
    player.totalDamage += Math.round(dmg);
    player.totalHits++;
    if (isHead) player.headshots++;
    SoundHooks.onHit(isHead);
    spawnDmgPop(hitPos, dmg, isHead);

    if (isHead) { crosshair.classList.add('headshot'); setTimeout(() => crosshair.classList.remove('headshot'), 160); }
    if (bot.hp <= 0) {
      bot.alive = false; bot.visual.root.visible = false;
      if (lockedTargetBot === bot) lockedTargetBot = null;
      player.kills++; player.coins += 200;
      spawnLoot('deathbox', bot.x, bot.z, { weaponId: bot.weaponId, ammo: 45, medkits: 1, gloo: 2, coins: 150 });
      showFeed(isHead ? 'HEADSHOT KILL' : 'KILL +200');
      updateHUD();
      if (bots.every(b => !b.alive)) endMatch(true);
    }
  }

  function damagePlayer(rawDmg, attacker = 'BOT') {
    if (phase !== 'PLAYING' || isHudEditing) return;
    if ((performance.now() - landTime) < 6000 && attacker !== 'ZONE') return;
    const red = 1 - (player.vestLv * 0.14);
    player.hp -= rawDmg * red;
    damageFlash.style.opacity = '1';
    setTimeout(() => { damageFlash.style.opacity = '0'; }, 140);
    if (player.hp <= 0) { player.hp = 0; player.killedBy = attacker; updateHUD(); endMatch(false); }
    else updateHUD();
  }

  function playerShoot() {
    if (phase !== 'PLAYING' || activeVehicle || isReloading || isHudEditing || isAnyModalOpen()) return;
    const cur = getActiveSlotObj();
    const w = WEAPONS[cur.id];

    // Turn character & gun straight toward target/aim direction when firing
    charFacingYaw = yaw;

    // 1. Close-Range Fist Hit
    if (cur.id === 'FIST') {
      fireCooldown = w.rate; SoundHooks.onShoot('FIST');
      playerVisual.armR.rotation.x = 1.75;
      setTimeout(() => { if (getActiveSlotObj().id === 'FIST') playerVisual.armR.rotation.x = 0; }, 140);

      const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      let bestBot = null, bestD = 3.2;
      for (let i = 0; i < bots.length; i++) {
        const b = bots[i]; if (!b.alive) continue;
        const dx = b.x - player.x, dz = b.z - player.z;
        const d = Math.hypot(dx, dz);
        if (d < bestD && Math.abs(b.y - player.y) < 2.2) {
          const dot = (dx * fx + dz * fz) / (d || 1);
          if (dot > 0.28 || d < 1.4) { bestD = d; bestBot = b; }
        }
      }
      if (bestBot) {
        const isHead = pitch > 0.14;
        damageBot(bestBot, isHead ? w.damage * w.headMult : w.damage, isHead, new THREE.Vector3(bestBot.x, bestBot.y + (isHead ? 1.7 : 1.2), bestBot.z));
      }
      return;
    }

    // 2. Rock-Solid Zero-Drift Gun Fire + Instant Drag Headshot Sync
    if (cur.ammo <= 0) { reloadWeapon(); return; }
    cur.ammo--;
    fireCooldown = w.rate;
    SoundHooks.onShoot(cur.id);

    let lockedNow = null;
    if (settings.aimMode === 'default') {
      lockedNow = lockedTargetBot && lockedTargetBot.alive ? lockedTargetBot : findAimLockBot(0.18, w.range);
      if (lockedNow) {
        charFacingYaw = Math.atan2(-(lockedNow.x - player.x), -(lockedNow.z - player.z));
        const lockedH = snapAimToBot(lockedNow, 0.92, 0.88, headDragMomentum > 0.035 ? 1.66 : 1.20);
        // Sync camera right before raycast so even the VERY FIRST shot hits exact chest or head!
        camera.lookAt(lockedNow.x, lockedNow.y + lockedH, lockedNow.z);
        camera.updateMatrixWorld();
      }
    }

    if (playerVisual.curWpnMesh && playerVisual.curWpnMesh.userData.flash) {
      const fl = playerVisual.curWpnMesh.userData.flash;
      fl.visible = true; setTimeout(() => { fl.visible = false; }, 48);
    }

    const gunOrigin = new THREE.Vector3();
    (playerVisual.glbState ? playerVisual.glbWeaponMount : playerVisual.weaponMount).getWorldPosition(gunOrigin);
    const targets = [...shootObstacles, ...botHitMeshes];
    const effectiveSpread = lockedNow ? (w.pellets > 1 ? w.spread : w.spread * 0.08) : (isScoped ? w.spread * 0.22 : w.spread);

    for (let p = 0; p < w.pellets; p++) {
      const sx = (Math.random() - 0.5) * effectiveSpread;
      const sy = (Math.random() - 0.5) * effectiveSpread;
      raycaster.setFromCamera(new THREE.Vector2(sx, sy), camera);
      raycaster.far = w.range;

      const hits = raycaster.intersectObjects(targets, false);
      let endPt = raycaster.ray.origin.clone().add(raycaster.ray.direction.clone().multiplyScalar(Math.min(w.range, 130)));

      for (let i = 0; i < hits.length; i++) {
        const h = hits[i];
        if (h.distance < 1.6) continue;
        endPt = h.point;

        if (h.object.userData && h.object.userData.glooWall) {
          const gw = h.object.userData.glooWall;
          gw.hp -= w.damage;
          if (gw.hp <= 0) {
            scene.remove(gw.mesh);
            const si = shootObstacles.indexOf(gw.mesh); if (si >= 0) shootObstacles.splice(si, 1);
            const ci = wallColliders.indexOf(gw.collider); if (ci >= 0) wallColliders.splice(ci, 1);
            const cami = cameraObstacles.indexOf(gw.mesh); if (cami >= 0) cameraObstacles.splice(cami, 1);
          }
          break;
        }
        if (h.object.userData && h.object.userData.botIndex !== undefined) {
          const bot = bots[h.object.userData.botIndex];
          if (bot && bot.alive) {
            const isHead = !!h.object.userData.isHead;
            damageBot(bot, isHead ? w.damage * w.headMult : w.damage, isHead, h.point);
          }
          break;
        }
        spawnParticle(h.point, new THREE.Vector3(0, 1.5, 0), 0xd6d3d1, 0.13, 0.22);
        break;
      }
      spawnTracer(gunOrigin, endPt, 0xfef08a);
    }
    updateHUD();
  }


  /* =========================================================================
     MATCH LIFECYCLE
     ========================================================================= */
  function enterLobby() {
    clearDynamic();
    stopAllFiring();
    activeVehicle = null; isScoped = false; autoSprint = false; isDiving = false;
    planeMesh.visible = false; sniperScope.style.display = 'none';
    elHud.style.display = 'none'; elCamZone.style.display = 'none'; elMatchLoad.style.display = 'none';
    document.getElementById('end-screen').style.display = 'none';
    document.getElementById('settings-modal').style.display = 'none';
    document.getElementById('shop-modal').style.display = 'none';
    document.getElementById('bag-modal').style.display = 'none';
    document.getElementById('fullmap-modal').style.display = 'none';
    if (document.getElementById('vault-modal')) document.getElementById('vault-modal').style.display = 'none';
    if (document.getElementById('profile-modal')) document.getElementById('profile-modal').style.display = 'none';
    elLobby.style.display = 'block';
    phase = 'LOBBY';
    lobbyCharYaw = Math.PI;
    syncLobbyProfileUI();

    player.x = 0; player.z = 22.8; player.y = getTerrainHeight(0, 22.8);
    playerVisual.root.visible = true;
    playerVisual.root.position.set(player.x, player.y, player.z);
    playerVisual.root.rotation.y = lobbyCharYaw;
    playerVisual.rig.position.y = 0; playerVisual.rig.rotation.x = 0;
    playerVisual.surfboard.visible = false; playerVisual.chute.visible = false; playerVisual.auraRing.visible = false;
    equipVisualWeapon(playerVisual, 'AK47');

    camera.fov = 46; camera.updateProjectionMatrix();
    camera.position.set(0.32, player.y + 1.48, player.z + 4.1);
    camera.lookAt(0, player.y + 1.12, player.z);
  }

  function startMatchmakingFlow() {
    if (phase !== 'LOBBY' && phase !== 'ENDED') return;
    requestLandscapeLock();
    phase = 'LOADING';
    elLobby.style.display = 'none';
    document.getElementById('end-screen').style.display = 'none';
    elMatchLoad.style.display = 'flex';
    requestAnimationFrame(() => { elMatchLoad.style.opacity = '1'; });

    const titleEl = document.getElementById('match-load-title');
    const barEl = document.getElementById('match-load-bar');
    barEl.style.width = '15%';
    titleEl.textContent = 'MATCHMAKING 00:01';

    setTimeout(() => { titleEl.textContent = 'LOADING INDIA MAP'; barEl.style.width = '52%'; }, 600);
    setTimeout(() => { titleEl.textContent = 'BOARDING PLANE'; barEl.style.width = '88%'; }, 1250);
    setTimeout(() => {
      barEl.style.width = '100%';
      initMatchEntities();
      elMatchLoad.style.opacity = '0';
      setTimeout(() => { elMatchLoad.style.display = 'none'; }, 350);
    }, 1800);
  }

  function initMatchEntities() {
    clearDynamic();
    stopAllFiring();
    elHud.style.display = 'block';
    elCamZone.style.display = 'block';

    player.hp = 200; player.ep = 50; player.coins = 500;
    player.helmetLv = 0; player.vestLv = 0;
    player.medkits = 2; player.glooWalls = 2; player.grenades = 1;
    player.posture = 'stand'; player.kills = 0; player.headshots = 0; player.totalHits = 0; player.totalDamage = 0;
    player.skillActive = 0; player.skillCooldown = 0;
    player.activeSlot = 3;
    player.slots = [null, null, null, { id: 'FIST', ammo: 0, reserve: 0 }];
    equipVisualWeapon(playerVisual, 'FIST', null);

    activeVehicle = null; isScoped = false; isReloading = false; autoSprint = false; isDiving = false;
    driveInput.gas = driveInput.brake = driveInput.left = driveInput.right = false;
    btnSprint.classList.remove('active'); btnCrouch.classList.remove('active'); btnProne.classList.remove('active'); btnDive.classList.remove('active');
    zoneRadius = 255; zoneWaitTimer = 25; initialShopTimer = 30;
    matchStartTime = performance.now();

    planeState.x = -210; planeState.y = 120; planeState.z = -200;
    planeCamYaw = 0.72; planeCamPitch = 0.25;
    planeMesh.visible = true;
    planeMesh.position.set(planeState.x, planeState.y, planeState.z);
    planeMesh.rotation.y = Math.atan2(-planeState.dirX, -planeState.dirZ);

    playerVisual.root.visible = false;
    playerVisual.surfboard.visible = false;
    playerVisual.chute.visible = false;
    playerVisual.auraRing.visible = false;
    setPhaseUI('PLANE');

    const vPos = [[6, 36], [-6, -72], [76, 6], [-76, -6]];
    vehicles.forEach((v, i) => {
      v.x = vPos[i][0]; v.z = vPos[i][1]; v.yaw = 0; v.speed = 0;
      v.mesh.position.set(v.x, getTerrainHeight(v.x, v.z), v.z);
      v.mesh.rotation.y = 0;
    });

    const botCols = [0xb91c1c, 0xc2410c, 0x6d28d9, 0x0f766e, 0x9f1239, 0x334155];
    const botGuns = ['AK47', 'SCAR', 'MP40', 'M1887', 'DEAGLE'];
    for (let i = 0; i < BOT_COUNT; i++) {
      const ang = (i / BOT_COUNT) * Math.PI * 2 + Math.random() * 0.25;
      const dist = 48 + Math.random() * 105;
      const bx = Math.cos(ang) * dist, bz = Math.sin(ang) * dist;
      const by = getTerrainHeight(bx, bz);
      const vis = createHuman(false, botCols[i % botCols.length], i);
      const bg = botGuns[i % botGuns.length];
      equipVisualWeapon(vis, bg);
      vis.root.position.set(bx, by, bz);
      bots.push({
        id: i, name: `BOT_${String(i + 1).padStart(2, '0')}`,
        x: bx, y: by, z: bz, radius: 0.65, hp: 100, alive: true, weaponId: bg, visual: vis,
        targetX: (Math.random() - 0.5) * 140, targetZ: (Math.random() - 0.5) * 140,
        fireTimer: 1.6 + Math.random() * 1.5, walkPhase: Math.random() * 6
      });
    }

    spawnLoot('weapon', 3.5, 0, { weaponId: 'SCAR' });
    spawnLoot('armor', 0, -4, { level: 2 });
    spawnLoot('medkit', 0, 4);

    const hGuns = ['AK47', 'MP40', 'M1887', 'SCAR', 'DEAGLE'];
    HOUSE_SITES.forEach((h, i) => {
      spawnLoot('weapon', h.x + 2.2, h.z - 1.2, { weaponId: hGuns[i % hGuns.length] });
      spawnLoot('medkit', h.x - 1.6, h.z + 1.5);
      if (i % 2 === 0) spawnLoot('armor', h.x + 1.5, h.z + 1.5, { level: 2 });
    });
    for (let i = 0; i < 16; i++) spawnLoot('mushroom', (Math.random() - 0.5) * 250, (Math.random() - 0.5) * 250);
    for (let i = 0; i < 12; i++) spawnLoot('ammo', (Math.random() - 0.5) * 230, (Math.random() - 0.5) * 230);

    setTimeout(() => { if (phase === 'PLAYING') spawnAirdrop(); }, 28000);
    updateHUD();
  }

  function ejectFromPlane() {
    if (phase !== 'PLANE') return;
    document.getElementById('fullmap-modal').style.display = 'none';
    player.x = planeState.x; player.y = planeState.y - 3; player.z = planeState.z;
    yaw = Math.atan2(-planeState.dirX, -planeState.dirZ); charFacingYaw = yaw; pitch = -0.22;
    playerVisual.root.visible = true;
    playerVisual.surfboard.visible = true;
    playerVisual.chute.visible = false;
    setPhaseUI('SKYDIVE');
  }

  function openParachute() {
    if (phase !== 'SKYDIVE') return;
    isDiving = false; btnDive.classList.remove('active');
    playerVisual.surfboard.visible = false;
    playerVisual.chute.visible = true;
    setPhaseUI('PARACHUTE');
  }

  function endMatch(victory) {
    phase = 'ENDED';
    stopAllFiring();
    isScoped = false; sniperScope.style.display = 'none';
    elHud.style.display = 'none'; elCamZone.style.display = 'none';
    document.getElementById('shop-modal').style.display = 'none';
    document.getElementById('bag-modal').style.display = 'none';

    const aliveLeft = bots.filter(b => b.alive).length + (victory ? 1 : 2);
    const surv = Math.floor((performance.now() - matchStartTime) / 1000);
    const hsRate = player.totalHits > 0 ? Math.round((player.headshots / player.totalHits) * 100) : 0;

    const xpGain = (victory ? 120 : 40) + player.kills * 35 + Math.floor(surv / 10) * 5;
    const goldGain = (victory ? 300 : 80) + player.kills * 60 + Math.floor(player.totalDamage / 20);
    let diaGain = victory ? 25 : (player.kills >= 5 ? 10 : 0);

    profileState.matches++;
    if (victory) profileState.wins++;
    profileState.totalKills += player.kills;
    profileState.totalHeadshots += player.headshots;
    profileState.totalHits += player.totalHits;
    profileState.totalDamage += player.totalDamage;
    profileState.bestKills = Math.max(profileState.bestKills, player.kills);
    profileState.totalSurviveSec += surv;
    profileState.xp += xpGain;
    profileState.gold += goldGain;
    profileState.diamonds += diaGain;

    let leveledUp = false;
    while (profileState.xp >= profileState.level * 150) {
      profileState.xp -= profileState.level * 150;
      profileState.level++;
      profileState.diamonds += 20;
      diaGain += 20;
      leveledUp = true;
    }
    saveProfileState();
    syncLobbyProfileUI();

    document.getElementById('end-rank').textContent = victory ? '#1' : `#${aliveLeft}`;
    const t = document.getElementById('end-title');
    t.textContent = victory ? 'BOOYAH!' : 'ELIMINATED';
    t.style.color = victory ? '#ea580c' : '#dc2626';
    const rewardTxt = `+${xpGain} XP • +${goldGain} GOLD` + (diaGain > 0 ? ` • +${diaGain} DIA` : '') + (leveledUp ? ` • LEVEL UP (LV.${profileState.level})!` : '');
    document.getElementById('end-desc').textContent = (victory ? 'CHAMPION • ' : '') + rewardTxt;
    const kEl = document.getElementById('end-killer');
    if (!victory && player.killedBy) { kEl.style.display = 'inline-block'; kEl.textContent = `BY ${player.killedBy}`; }
    else kEl.style.display = 'none';

    document.getElementById('end-kills').textContent = player.kills;
    document.getElementById('end-dmg').textContent = player.totalDamage;
    document.getElementById('end-hs').textContent = `${hsRate}%`;
    document.getElementById('end-time').textContent = `${surv}s`;
    document.getElementById('end-screen').style.display = 'flex';
  }

  /* =========================================================================
     MULTI-TOUCH CONTROLS + DEADZONE FIRE GESTURE + LOBBY 360° SPIN
     ========================================================================= */
  const joyVec = { x: 0, y: 0 };
  let joyTouchId = null, camTouchId = null, flTouchId = null, lobbyTouchId = null;
  let lastCamX = 0, lastCamY = 0, lastFireX = 0, lastFireY = 0, fireStartX = 0, fireStartY = 0, fireDragUnlocked = false;
  let lastFlX = 0, lastFlY = 0, lastLobbyX = 0;
  let mouseDrag = false;
  const keys = {};

  function getActiveSens() {
    const cur = getActiveSlotObj();
    const w = WEAPONS[cur.id];
    let val = settings.sens.general;
    if (isScoped) val = w.sniper ? settings.sens.sniper : settings.sens.s2x;
    return (val / 90) * (isScoped ? 0.0023 : 0.0048);
  }

  function applyLookDelta(dx, dy, fromFireButton = false) {
    if (isHudEditing || isAnyModalOpen()) return;
    const s = getActiveSens();
    if (phase === 'PLANE') {
      planeCamYaw -= dx * 0.0058;
      planeCamPitch = Math.max(-0.85, Math.min(1.15, planeCamPitch + dy * 0.0058));
      return;
    }

    let vMult = 1.0;
    if (fromFireButton && dy < -1.2) {
      headDragMomentum = Math.min(1.0, headDragMomentum + Math.abs(dy) * 0.05);
      vMult = 1.32;
      if (settings.aimMode === 'default' && lockedTargetBot) {
        const { targetPitch } = getExactCameraAimAngles(lockedTargetBot, 1.66);
        if (Math.abs(pitch - targetPitch) < 0.05) vMult = 0.25;
      }
    }

    yaw -= dx * s;
    pitch = Math.max(-0.58, Math.min(0.65, pitch - dy * s * vMult));
  }

  // Lobby 360° Character Spin (Drag anywhere on canvas in Lobby!)
  canvas.addEventListener('touchstart', e => {
    if (phase !== 'LOBBY' || isAnyModalOpen()) return;
    const t = e.changedTouches[0]; lobbyTouchId = t.identifier; lastLobbyX = t.clientX;
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    if (phase !== 'LOBBY' || lobbyTouchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === lobbyTouchId) {
        lobbyCharYaw += (t.clientX - lastLobbyX) * 0.012;
        lastLobbyX = t.clientX;
      }
    }
  }, { passive: true });
  canvas.addEventListener('touchend', e => {
    for (const t of e.changedTouches) if (t.identifier === lobbyTouchId) lobbyTouchId = null;
  });

  // 1. Virtual Joystick
  const joyBase = document.getElementById('joy-base');
  const joyKnob = document.getElementById('joy-knob');
  function updateJoy(cx, cy) {
    const r = joyBase.getBoundingClientRect();
    let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
    const maxR = 38, d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyVec.x = dx / maxR; joyVec.y = dy / maxR;
    if (d > 4 && autoSprint) { autoSprint = false; btnSprint.classList.remove('active'); }
  }
  elJoyZone.addEventListener('touchstart', e => {
    if (isHudEditing || isAnyModalOpen()) return;
    e.preventDefault(); e.stopPropagation();
    if (joyTouchId === null) { const t = e.changedTouches[0]; joyTouchId = t.identifier; updateJoy(t.clientX, t.clientY); }
  }, { passive: false });
  elJoyZone.addEventListener('touchmove', e => {
    if (isHudEditing) return;
    e.preventDefault(); e.stopPropagation();
    for (const t of e.changedTouches) if (t.identifier === joyTouchId) updateJoy(t.clientX, t.clientY);
  }, { passive: false });
  function endJoy(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) { joyTouchId = null; joyVec.x = 0; joyVec.y = 0; joyKnob.style.transform = 'translate(0,0)'; }
    }
  }
  elJoyZone.addEventListener('touchend', endJoy);
  elJoyZone.addEventListener('touchcancel', endJoy);

  // 2. Background Camera Swipe (Orbits 360° around standing character!)
  elCamZone.addEventListener('touchstart', e => {
    if (isHudEditing || isAnyModalOpen() || e.target !== elCamZone) return;
    e.preventDefault();
    if (camTouchId === null) { const t = e.changedTouches[0]; camTouchId = t.identifier; lastCamX = t.clientX; lastCamY = t.clientY; }
  }, { passive: false });
  elCamZone.addEventListener('touchmove', e => {
    if (isHudEditing) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === camTouchId) {
        applyLookDelta(t.clientX - lastCamX, t.clientY - lastCamY, false);
        lastCamX = t.clientX; lastCamY = t.clientY;
      }
    }
  }, { passive: false });
  function endCam(e) { for (const t of e.changedTouches) if (t.identifier === camTouchId) camTouchId = null; }
  elCamZone.addEventListener('touchend', endCam);
  elCamZone.addEventListener('touchcancel', endCam);

  elCamZone.addEventListener('mousedown', e => { if (isHudEditing || isAnyModalOpen()) return; mouseDrag = true; lastCamX = e.clientX; lastCamY = e.clientY; });
  window.addEventListener('mousemove', e => {
    if (!mouseDrag || isHudEditing) return;
    if (phase === 'LOBBY') { lobbyCharYaw += (e.clientX - lastCamX) * 0.01; lastCamX = e.clientX; return; }
    applyLookDelta(e.clientX - lastCamX, e.clientY - lastCamY, false);
    lastCamX = e.clientX; lastCamY = e.clientY;
  });
  window.addEventListener('mouseup', () => { mouseDrag = false; stopAllFiring(); });

  // 3. Right Fire Button (Deadzone prevents finger-shake drift; upward drag gives Drag Headshot!)
  btnFire.addEventListener('touchstart', e => {
    if (isHudEditing || isAnyModalOpen()) return;
    e.preventDefault(); e.stopPropagation();
    if (fireTouchId === null) {
      const t = e.changedTouches[0];
      fireTouchId = t.identifier;
      fireStartX = lastFireX = t.clientX;
      fireStartY = lastFireY = t.clientY;
      fireDragUnlocked = false;
      headDragMomentum = 0;
      isFiring = true;
      btnFire.classList.add('firing');
    }
  }, { passive: false });

  btnFire.addEventListener('touchmove', e => {
    if (isHudEditing) return;
    e.preventDefault(); e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === fireTouchId) {
        if (!fireDragUnlocked) {
          // Deadzone filter: ignore tiny tap tremors so center point stays rock-solid!
          const totalDx = Math.abs(t.clientX - fireStartX);
          const totalDy = Math.abs(t.clientY - fireStartY);
          if (totalDx > 6 || totalDy > 7) {
            fireDragUnlocked = true;
            lastFireX = t.clientX; lastFireY = t.clientY;
          }
          return;
        }
        applyLookDelta(t.clientX - lastFireX, t.clientY - lastFireY, true);
        lastFireX = t.clientX; lastFireY = t.clientY;
      }
    }
  }, { passive: false });

  btnFire.addEventListener('mousedown', e => {
    if (isHudEditing || isAnyModalOpen() || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) return;
    e.stopPropagation(); isFiring = true; btnFire.classList.add('firing');
  });

  // Left Fire (Stationary)
  btnFireLeft.addEventListener('touchstart', e => {
    if (isHudEditing || isAnyModalOpen()) return;
    e.preventDefault(); e.stopPropagation();
    if (leftFireTouchId === null) {
      leftFireTouchId = e.changedTouches[0].identifier;
      isFiring = true; btnFireLeft.classList.add('active');
    }
  }, { passive: false });

  btnFireLeft.addEventListener('mousedown', e => {
    if (isHudEditing || isAnyModalOpen() || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) return;
    e.stopPropagation(); isFiring = true; btnFireLeft.classList.add('active');
  });

  // Global Touch Release Safeguard (Zero Auto-Fire Stuck Bug!)
  function releaseFireTouches(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === fireTouchId) {
        fireTouchId = null; headDragMomentum = 0; fireDragUnlocked = false;
        btnFire.classList.remove('firing');
        if (leftFireTouchId === null) isFiring = false;
      }
      if (t.identifier === leftFireTouchId) {
        leftFireTouchId = null; btnFireLeft.classList.remove('active');
        if (fireTouchId === null) isFiring = false;
      }
    }
  }
  window.addEventListener('touchend', releaseFireTouches);
  window.addEventListener('touchcancel', releaseFireTouches);
  window.addEventListener('blur', stopAllFiring);

  // 4. 360° Free-Look Eye Button
  const btnFreeLook = document.getElementById('btn-freelook');
  btnFreeLook.addEventListener('touchstart', e => {
    if (isHudEditing || isAnyModalOpen()) return;
    e.preventDefault(); e.stopPropagation();
    const t = e.changedTouches[0];
    flTouchId = t.identifier; lastFlX = t.clientX; lastFlY = t.clientY;
    freeLookActive = true; freeLookYaw = 0; freeLookPitch = 0; btnFreeLook.classList.add('active');
  }, { passive: false });
  btnFreeLook.addEventListener('touchmove', e => {
    if (isHudEditing) return;
    e.preventDefault(); e.stopPropagation();
    const s = (settings.sens.freelook / 90) * 0.0085;
    for (const t of e.changedTouches) {
      if (t.identifier === flTouchId) {
        freeLookYaw -= (t.clientX - lastFlX) * s;
        freeLookPitch = Math.max(-0.5, Math.min(0.6, freeLookPitch - (t.clientY - lastFlY) * s));
        lastFlX = t.clientX; lastFlY = t.clientY;
      }
    }
  }, { passive: false });
  function endFreeLook(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === flTouchId) { flTouchId = null; freeLookActive = false; freeLookYaw = 0; freeLookPitch = 0; btnFreeLook.classList.remove('active'); }
    }
  }
  btnFreeLook.addEventListener('touchend', endFreeLook);
  btnFreeLook.addEventListener('touchcancel', endFreeLook);

  // 5. Vehicle Controls
  function bindHold(id, key) {
    const el = document.getElementById(id);
    const on = e => { e.preventDefault(); e.stopPropagation(); driveInput[key] = true; el.classList.add('active'); };
    const off = e => { e.stopPropagation(); driveInput[key] = false; el.classList.remove('active'); };
    el.addEventListener('touchstart', on, { passive: false }); el.addEventListener('touchend', off); el.addEventListener('touchcancel', off);
    el.addEventListener('mousedown', on); el.addEventListener('mouseup', off); el.addEventListener('mouseleave', off);
  }
  bindHold('btn-gas', 'gas'); bindHold('btn-brake', 'brake');
  bindHold('btn-steer-l', 'left'); bindHold('btn-steer-r', 'right');

  function bindTap(el, fn) {
    let touched = false;
    el.addEventListener('touchstart', e => { if (isHudEditing) return; e.preventDefault(); e.stopPropagation(); touched = true; fn(); }, { passive: false });
    el.addEventListener('click', e => { if (isHudEditing) return; e.stopPropagation(); if (touched) { touched = false; return; } fn(); });
  }

  bindTap(btnDive, () => { if (phase !== 'SKYDIVE') return; isDiving = !isDiving; btnDive.classList.toggle('active', isDiving); });
  bindTap(btnSprint, () => {
    if (phase !== 'PLAYING' || activeVehicle) return;
    autoSprint = !autoSprint; btnSprint.classList.toggle('active', autoSprint);
    if (autoSprint) setPosture('stand');
  });

  function setPosture(p) {
    player.posture = player.posture === p ? 'stand' : p;
    btnCrouch.classList.toggle('active', player.posture === 'crouch');
    btnProne.classList.toggle('active', player.posture === 'prone');
    if (player.posture !== 'stand') { autoSprint = false; btnSprint.classList.remove('active'); }
  }
  bindTap(btnCrouch, () => { if (phase === 'PLAYING' && !activeVehicle) setPosture('crouch'); });
  bindTap(btnProne, () => { if (phase === 'PLAYING' && !activeVehicle) setPosture('prone'); });
  bindTap(document.getElementById('btn-jump'), () => {
    if (phase !== 'PLAYING' || activeVehicle) return;
    if (player.posture !== 'stand') { setPosture('stand'); return; }
    if (player.onGround) { player.vy = 9.4; player.onGround = false; }
  });

  bindTap(btnScope, () => {
    if (phase !== 'PLAYING' || activeVehicle) return;
    const cur = getActiveSlotObj();
    if (cur.id === 'FIST') { showFeed('EQUIP GUN'); return; }
    isScoped = !isScoped;
    btnScope.classList.toggle('active', isScoped);
    crosshair.classList.toggle('scoped', isScoped);
    sniperScope.style.display = (isScoped && WEAPONS[cur.id].sniper) ? 'flex' : 'none';
    if (isScoped) {
      charFacingYaw = yaw;
      if (settings.aimMode === 'default') {
        const target = findAimLockBot(0.28, WEAPONS[cur.id].range);
        if (target) {
          snapAimToBot(target, 1.0, 1.0, 1.22);
          charFacingYaw = Math.atan2(-(target.x - player.x), -(target.z - player.z));
        }
      }
    }
  });

  bindTap(document.getElementById('active-wpn-box'), reloadWeapon);
  document.querySelectorAll('.sub-slot').forEach(el => bindTap(el, () => selectSlot(Number(el.dataset.slot))));
  bindTap(document.getElementById('btn-med'), useMedkit);
  bindTap(document.getElementById('btn-gloo'), deployGlooWall);
  bindTap(document.getElementById('btn-nade'), throwGrenade);
  bindTap(document.getElementById('btn-bag'), openBagModal);
  bindTap(btnSkill, activateSkill);
  bindTap(btnShop, openShopModal);
  bindTap(btnEject, ejectFromPlane);
  bindTap(btnChute, openParachute);
  bindTap(document.getElementById('fullmap-eject-btn'), ejectFromPlane);

  const emotePopup = document.getElementById('emote-popup');
  const emoteBubble = document.getElementById('player-emote-bubble');
  bindTap(document.getElementById('btn-emote'), () => { emotePopup.style.display = emotePopup.style.display === 'none' ? 'grid' : 'none'; });
  document.querySelectorAll('.em-opt').forEach(b => bindTap(b, () => {
    emotePopup.style.display = 'none'; emoteBubble.textContent = b.dataset.em; emoteBubble.style.opacity = '1';
    setTimeout(() => { emoteBubble.style.opacity = '0'; }, 1400);
  }));

  function exitVehicle() {
    if (!activeVehicle) return;
    player.x = activeVehicle.x + Math.cos(activeVehicle.yaw) * 2.5;
    player.z = activeVehicle.z - Math.sin(activeVehicle.yaw) * 2.5;
    player.y = getTerrainHeight(player.x, player.z);
    resolveWalls(player);
    activeVehicle.speed = 0; activeVehicle = null;
    driveInput.gas = driveInput.brake = driveInput.left = driveInput.right = false;
    playerVisual.root.visible = true;
    setPhaseUI('PLAYING');
  }
  bindTap(btnDrive, () => {
    if (nearbyVehicle && !activeVehicle) {
      stopAllFiring();
      activeVehicle = nearbyVehicle; isScoped = false; sniperScope.style.display = 'none';
      playerVisual.root.visible = false;
      setPhaseUI('PLAYING');
    }
  });
  bindTap(document.getElementById('btn-exit-veh'), exitVehicle);

  bindTap(btnLoot, () => {
    if (!nearbyLoot) return;
    if (nearbyLoot === 'AIRDROP' && airdrop && !airdrop.looted) {
      airdrop.looted = true; giveWeaponToPlayer('AWM');
      player.helmetLv = 3; player.vestLv = 3; player.medkits += 2; player.glooWalls += 3; player.coins += 300;
      SoundHooks.onLoot(); showFeed('AIRDROP LOOTED');
    } else if (nearbyLoot.type === 'weapon') {
      giveWeaponToPlayer(nearbyLoot.weaponId); nearbyLoot.active = false; scene.remove(nearbyLoot.mesh);
      SoundHooks.onLoot(); showFeed(WEAPONS[nearbyLoot.weaponId].name);
    } else if (nearbyLoot.type === 'deathbox') {
      if (nearbyLoot.weaponId && (!player.slots[0] || !player.slots[1])) giveWeaponToPlayer(nearbyLoot.weaponId);
      const cur = getActiveSlotObj(); if (cur.id !== 'FIST') cur.reserve += nearbyLoot.ammo || 40;
      player.medkits += nearbyLoot.medkits || 1; player.glooWalls += nearbyLoot.gloo || 1; player.coins += nearbyLoot.coins || 150;
      nearbyLoot.active = false; scene.remove(nearbyLoot.mesh);
      SoundHooks.onLoot(); showFeed('LOOT +150');
    }
    updateHUD();
  });

  bindTap(document.getElementById('minimap-wrap'), () => { stopAllFiring(); drawFullMap(); document.getElementById('fullmap-modal').style.display = 'flex'; });
  document.getElementById('close-fullmap-btn').addEventListener('click', () => { document.getElementById('fullmap-modal').style.display = 'none'; });
  document.getElementById('close-shop-btn').addEventListener('click', () => { document.getElementById('shop-modal').style.display = 'none'; });
  document.getElementById('close-bag-btn').addEventListener('click', () => { document.getElementById('bag-modal').style.display = 'none'; });
  document.getElementById('btn-start-match').addEventListener('click', startMatchmakingFlow);

  function openSettings() {
    stopAllFiring();
    document.getElementById('btn-exit-lobby').style.display = phase === 'LOBBY' ? 'none' : 'block';
    document.getElementById('settings-modal').style.display = 'flex';
  }
  document.getElementById('lobby-settings-btn').addEventListener('click', openSettings);
  document.getElementById('hud-settings-btn').addEventListener('click', openSettings);
  document.getElementById('close-settings-btn').addEventListener('click', () => { document.getElementById('settings-modal').style.display = 'none'; });
  document.getElementById('btn-apply-settings').addEventListener('click', () => {
    const nv = document.getElementById('player-name-input').value.trim();
    if (nv) {
      settings.playerName = nv;
      profileState.name = nv;
      saveProfileState();
      syncLobbyProfileUI();
    }
    saveSettingsState();
    document.getElementById('settings-modal').style.display = 'none';
  });
  document.getElementById('btn-exit-lobby').addEventListener('click', enterLobby);
  document.getElementById('btn-end-lobby').addEventListener('click', enterLobby);
  document.getElementById('btn-end-again').addEventListener('click', startMatchmakingFlow);

  document.querySelectorAll('.set-tab').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.set-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.set-pane').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('pane-' + btn.dataset.tab).classList.add('active');
  }));

  document.querySelectorAll('.seg-btn').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active'); settings.graphics = btn.dataset.gfx; applyGraphics(); saveSettingsState();
  }));

  const SENS_PAIRS = [
    ['general', 'sens-general', 'val-general'], ['reddot', 'sens-reddot', 'val-reddot'],
    ['s2x', 'sens-2x', 'val-2x'], ['s4x', 'sens-4x', 'val-4x'],
    ['sniper', 'sens-sniper', 'val-sniper'], ['freelook', 'sens-freelook', 'val-freelook']
  ];
  function syncSettingsUI() {
    SENS_PAIRS.forEach(([k, id, vid]) => {
      const sl = document.getElementById(id), vl = document.getElementById(vid);
      if (sl) sl.value = settings.sens[k];
      if (vl) vl.textContent = settings.sens[k];
    });
    const ab = document.getElementById('aim-mode-btn');
    if (ab) {
      ab.classList.toggle('on', settings.aimMode === 'default');
      ab.textContent = settings.aimMode === 'default' ? 'DEFAULT' : 'FULL CTRL';
    }
    document.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.gfx === settings.graphics));
  }
  SENS_PAIRS.forEach(([k, id, vid]) => {
    const sl = document.getElementById(id), vl = document.getElementById(vid);
    sl.addEventListener('input', () => { settings.sens[k] = Number(sl.value); vl.textContent = sl.value; saveSettingsState(); });
  });

  document.getElementById('btn-reset-sens').addEventListener('click', () => {
    Object.assign(settings.sens, { general: 90, reddot: 84, s2x: 85, s4x: 85, sniper: 80, freelook: 85 });
    syncSettingsUI();
    saveSettingsState();
  });

  const aimModeBtn = document.getElementById('aim-mode-btn');
  aimModeBtn.addEventListener('click', () => {
    settings.aimMode = settings.aimMode === 'default' ? 'full' : 'default';
    syncSettingsUI();
    saveSettingsState();
  });

  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'KeyR') reloadWeapon();
    if (e.code === 'KeyG') deployGlooWall();
    if (e.code === 'KeyH') useMedkit();
    if (e.code === 'KeyB' && (initialShopTimer > 0 || nearVending)) openShopModal();
    if (e.code === 'KeyF' && activeVehicle) exitVehicle();
    if (e.code === 'Digit1') selectSlot(0); if (e.code === 'Digit2') selectSlot(1);
    if (e.code === 'Digit3') selectSlot(2); if (e.code === 'Digit4') selectSlot(3);
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* =========================================================================
     MINIMAP & FULL INDIA TACTICAL MAP
     ========================================================================= */
  function drawMapCanvas(ctx, size, isFull) {
    const half = size / 2, sc = half / MAP_HALF;
    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = '#0c4a6e'; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#3f6e27';
    ctx.beginPath(); ctx.roundRect(size * 0.05, size * 0.05, size * 0.9, size * 0.9, 14); ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.fillRect(half - (isFull ? 4 : 2), size * 0.06, isFull ? 8 : 4, size * 0.88);
    ctx.fillRect(size * 0.06, half - (isFull ? 4 : 2), size * 0.88, isFull ? 8 : 4);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(half - (isFull ? 14 : 6), half - (isFull ? 12 : 5), isFull ? 28 : 12, isFull ? 24 : 10);

    ctx.fillStyle = '#cbd5e1';
    HOUSE_SITES.forEach(h => ctx.fillRect(half + h.x * sc - 2, half + h.z * sc - 2, isFull ? 6 : 3, isFull ? 6 : 3));

    ctx.fillStyle = '#38bdf8';
    vendingMachines.forEach(vm => { ctx.beginPath(); ctx.arc(half + vm.x * sc, half + vm.z * sc, isFull ? 5 : 2.3, 0, Math.PI * 2); ctx.fill(); });

    ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = isFull ? 2.5 : 1.8;
    ctx.beginPath(); ctx.arc(half, half, Math.max(3, zoneRadius * sc), 0, Math.PI * 2); ctx.stroke();

    if (phase === 'PLANE') {
      ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(half + planeState.startX * sc, half + planeState.startZ * sc); ctx.lineTo(half + planeState.endX * sc, half + planeState.endZ * sc); ctx.stroke(); ctx.restore();
    }

    if (isFull) {
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      INDIA_LOCATIONS.forEach(l => { ctx.fillStyle = l.major ? '#fde047' : '#ffffff'; ctx.fillText(l.name, half + l.x * sc, half + l.z * sc - 8); });
    }

    ctx.fillStyle = '#22c55e';
    vehicles.forEach(v => ctx.fillRect(half + v.x * sc - 2, half + v.z * sc - 2, isFull ? 6 : 3, isFull ? 6 : 3));
    if (airdrop && !airdrop.looted) { ctx.fillStyle = '#f97316'; ctx.fillRect(half + airdrop.x * sc - 3, half + airdrop.z * sc - 3, isFull ? 8 : 5, isFull ? 8 : 5); }

    ctx.fillStyle = '#ef4444';
    bots.forEach(b => {
      if (!b.alive) return;
      if (isFull || Math.hypot(b.x - player.x, b.z - player.z) < 82) {
        ctx.beginPath(); ctx.arc(half + b.x * sc, half + b.z * sc, isFull ? 3.5 : 2.5, 0, Math.PI * 2); ctx.fill();
      }
    });

    const px = half + (phase === 'PLANE' ? planeState.x : player.x) * sc;
    const pz = half + (phase === 'PLANE' ? planeState.z : player.z) * sc;
    const viewYaw = phase === 'PLANE' ? Math.atan2(-planeState.dirX, -planeState.dirZ) : (yaw + freeLookYaw);

    ctx.save(); ctx.translate(px, pz); ctx.rotate(-viewYaw);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, isFull ? 32 : 24, -Math.PI * 0.72, -Math.PI * 0.28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 4.5); ctx.lineTo(-4.5, 4.5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawFullMap() { drawMapCanvas(fullmapCtx, 420, true); }

  /* =========================================================================
     MAIN 60 FPS SIMULATION & RENDER LOOP
     ========================================================================= */
  let lastTime = performance.now(), fpsCount = 0, fpsTimer = 0, walkPhase = 0, tick1s = 0;

  function updatePlaneLabels() {
    locationTags.forEach(({ loc, el }) => {
      const v = new THREE.Vector3(loc.x, 10, loc.z).project(camera);
      if (v.z > 1) { el.style.display = 'none'; return; }
      el.style.display = 'block';
      el.style.left = ((v.x * 0.5 + 0.5) * window.innerWidth) + 'px';
      el.style.top = ((-v.y * 0.5 + 0.5) * window.innerHeight) + 'px';
    });
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    TEX.water.offset.x += dt * 0.04;
    cloudsGroup.rotation.y += dt * 0.004;
    if (headDragMomentum > 0) headDragMomentum = Math.max(0, headDragMomentum - dt * 1.5);

    fpsCount++; fpsTimer += dt;
    if (fpsTimer >= 0.45) {
      document.getElementById('ui-fps').textContent = Math.round(fpsCount / fpsTimer);
      fpsCount = 0; fpsTimer = 0;
    }

    if (phase === 'SPLASH' || phase === 'LOBBY' || phase === 'LOADING' || phase === 'ENDED' || isHudEditing) {
      if (phase === 'LOBBY') {
        playerVisual.root.rotation.y = lobbyCharYaw;
        setCharacterAnim(playerVisual, 'idle', dt);
      }
      if (!playerVisual.glbState) playerVisual.rig.position.y = Math.sin(now * 0.0025) * 0.02;
      renderer.render(scene, camera);
      return;
    }

    if (planeMesh.visible) planeProps.forEach(p => { p.rotation.z += dt * 28; });

    let ix = joyVec.x, iy = joyVec.y;
    if (keys['KeyW'] || keys['ArrowUp']) { iy = -1; if (autoSprint) { autoSprint = false; btnSprint.classList.remove('active'); } }
    if (keys['KeyS'] || keys['ArrowDown']) iy = 1;
    if (keys['KeyA'] || keys['ArrowLeft']) ix = -1;
    if (keys['KeyD'] || keys['ArrowRight']) ix = 1;
    if (autoSprint) iy = -1;

    // -------- PHASE: 360° PLANE --------
    if (phase === 'PLANE') {
      planeState.x += planeState.dirX * 22 * dt;
      planeState.z += planeState.dirZ * 22 * dt;
      planeMesh.position.set(planeState.x, planeState.y, planeState.z);

      const dist = 29;
      camera.fov = 66; camera.updateProjectionMatrix();
      camera.position.set(
        planeState.x + Math.sin(planeCamYaw) * Math.cos(planeCamPitch) * dist,
        planeState.y + Math.sin(planeCamPitch) * dist,
        planeState.z + Math.cos(planeCamYaw) * Math.cos(planeCamPitch) * dist
      );
      camera.lookAt(planeState.x, planeState.y - 1.5, planeState.z);
      updatePlaneLabels();
      drawMapCanvas(minimapCtx, 124, false);
      if (document.getElementById('fullmap-modal').style.display === 'flex') drawFullMap();
      if (planeState.x > 205 || planeState.z > 205) ejectFromPlane();
      renderer.render(scene, camera);
      return;
    }

    // -------- PHASE: SURFBOARD SKYDIVE & PARACHUTE --------
    if (phase === 'SKYDIVE' || phase === 'PARACHUTE') {
      const fall = phase === 'SKYDIVE' ? (isDiving ? 34 : 21) : 9.5;
      const glide = phase === 'SKYDIVE' ? (isDiving ? 27 : 20) : 14;
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      player.x += (fx * (-iy || 0.35) + rx * ix) * glide * dt;
      player.z += (fz * (-iy || 0.35) + rz * ix) * glide * dt;
      player.x = Math.max(-MAP_HALF + 8, Math.min(MAP_HALF - 8, player.x));
      player.z = Math.max(-MAP_HALF + 8, Math.min(MAP_HALF - 8, player.z));
      player.y -= fall * dt;

      const gy = getSupportHeight(player.x, player.z, player.y + 1);
      document.getElementById('ui-alt').textContent = Math.max(0, Math.round(player.y - gy)) + 'm';
      if (phase === 'SKYDIVE' && player.y - gy < 34) openParachute();

      if (player.y <= gy) {
        player.y = gy; player.vy = 0; player.onGround = true;
        playerVisual.surfboard.visible = false; playerVisual.chute.visible = false; planeMesh.visible = false;
        playerVisual.rig.rotation.x = 0; playerVisual.glbRoot.rotation.x = 0;
        landTime = performance.now(); initialShopTimer = 30;
        setPhaseUI('PLAYING');
        showFeed('SHOP OPEN');
        updateHUD();
      }

      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = yaw;
      const tilt = phase === 'SKYDIVE' ? (isDiving ? -0.45 : -0.15) : 0;
      playerVisual.rig.rotation.x = tilt;
      playerVisual.glbRoot.rotation.x = tilt;
      camera.position.set(player.x + Math.sin(yaw) * 8.5, player.y + 4.4, player.z + Math.cos(yaw) * 8.5);
      camera.lookAt(player.x, player.y + 1, player.z);
      updatePlaneLabels();
      drawMapCanvas(minimapCtx, 124, false);
      renderer.render(scene, camera);
      return;
    }

    // -------- PHASE: PLAYING --------
    // 1. Movement (Vehicle with SOLID Wall Collision, OR On-Foot with 360° Standing View!)
    if (activeVehicle) {
      const gas = (driveInput.gas || keys['KeyW'] || keys['ArrowUp']) ? 1 : 0;
      const brk = (driveInput.brake || keys['KeyS'] || keys['ArrowDown']) ? 1 : 0;
      const steer = ((driveInput.right || keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((driveInput.left || keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);

      activeVehicle.speed = Math.max(-14, Math.min(activeVehicle.maxSpeed, (activeVehicle.speed + (gas - brk) * 32 * dt) * 0.965));
      if (Math.abs(activeVehicle.speed) > 0.6) activeVehicle.yaw -= steer * 2.25 * dt * (activeVehicle.speed > 0 ? 1 : -1);

      // SOLID VEHICLE COLLISION FIX: Update actual vehicle x/z & stop on house/wall impact!
      const vBody = {
        x: activeVehicle.x - Math.sin(activeVehicle.yaw) * activeVehicle.speed * dt,
        y: BASE_LAND_Y,
        z: activeVehicle.z - Math.cos(activeVehicle.yaw) * activeVehicle.speed * dt,
        radius: 2.15
      };
      const hitWall = resolveWalls(vBody);
      activeVehicle.x = vBody.x;
      activeVehicle.z = vBody.z;
      if (hitWall) activeVehicle.speed *= -0.22;

      const vy = getTerrainHeight(activeVehicle.x, activeVehicle.z);
      activeVehicle.mesh.position.set(activeVehicle.x, vy, activeVehicle.z);
      activeVehicle.mesh.rotation.y = activeVehicle.yaw;
      activeVehicle.wheels.forEach(w => { w.rotation.x -= activeVehicle.speed * dt * 1.4; });
      player.x = activeVehicle.x; player.y = vy; player.z = activeVehicle.z;
      document.getElementById('ui-speed').textContent = Math.round(Math.abs(activeVehicle.speed) * 3.4);

      if (Math.abs(activeVehicle.speed) > 8) {
        bots.forEach(b => { if (b.alive && Math.hypot(b.x - activeVehicle.x, b.z - activeVehicle.z) < 2.6) damageBot(b, 130, false, new THREE.Vector3(b.x, b.y + 1.5, b.z)); });
      }
    } else {
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      const mvX = fx * (-iy) + rx * ix, mvZ = fz * (-iy) + rz * ix;
      const mag = Math.hypot(mvX, mvZ);
      const emptyHandBoost = getActiveSlotObj().id === 'FIST' ? 1.1 : 1.0;

      let spd = 10.6;
      if (player.posture === 'crouch') spd = 6.0;
      else if (player.posture === 'prone') spd = 3.2;
      else if (isScoped) spd = 5.4;
      else if (autoSprint) spd = 13.8 * emptyHandBoost;
      if (player.skillActive > 0) spd *= 1.24;

      if (mag > 0.05) {
        player.x += (mvX / Math.max(1, mag)) * spd * dt;
        player.z += (mvZ / Math.max(1, mag)) * spd * dt;
        walkPhase += dt * (spd * 0.95);
        playerVisual.legL.rotation.x = Math.sin(walkPhase) * 0.65;
        playerVisual.legR.rotation.x = -Math.sin(walkPhase) * 0.65;
        if (getActiveSlotObj().id === 'FIST') {
          playerVisual.armL.rotation.x = -Math.sin(walkPhase) * 0.55;
          playerVisual.armR.rotation.x = Math.sin(walkPhase) * 0.55;
        }
        setCharacterAnim(playerVisual, 'move', dt);

        // Turn character toward movement direction (or toward aim when firing/scoped)
        const desiredFacing = (isFiring || isScoped) ? yaw : Math.atan2(-mvX, -mvZ);
        let dF = desiredFacing - charFacingYaw;
        while (dF > Math.PI) dF -= Math.PI * 2;
        while (dF < -Math.PI) dF += Math.PI * 2;
        charFacingYaw += dF * Math.min(1, dt * 14);
      } else {
        playerVisual.legL.rotation.x *= 0.8; playerVisual.legR.rotation.x *= 0.8;
        setCharacterAnim(playerVisual, 'idle', dt);

        // STANDING 360° VIEW: When standing idle (not firing/scoped), character stays facing its current direction
        // so swiping screen orbits 360° around the player to view face, body & gun from any angle!
        if (isFiring || isScoped) {
          let dF = yaw - charFacingYaw;
          while (dF > Math.PI) dF -= Math.PI * 2;
          while (dF < -Math.PI) dF += Math.PI * 2;
          charFacingYaw += dF * Math.min(1, dt * 18);
        }
      }

      for (let i = 0; i < jumpTires.length; i++) {
        const jt = jumpTires[i];
        if (jt.cd > 0) jt.cd -= dt;
        else if (Math.hypot(player.x - jt.x, player.z - jt.z) < 1.35 && Math.abs(player.y - jt.y) < 1.2) {
          player.vy = 16.5; player.onGround = false; jt.cd = 0.8;
          SoundHooks.onJumpPad(); showFeed('JUMP BOOST');
        }
      }

      player.vy -= 24 * dt; player.y += player.vy * dt;
      resolveWalls(player);
      const supY = getSupportHeight(player.x, player.z, player.y);
      if (player.y <= supY) { player.y = supY; player.vy = 0; player.onGround = true; }

      const pRot = player.posture === 'prone' ? -1.45 : 0;
      const pY = player.posture === 'prone' ? 0.25 : (player.posture === 'crouch' ? -0.35 : 0);
      playerVisual.rig.rotation.x = pRot; playerVisual.rig.position.y = pY;
      playerVisual.glbRoot.rotation.x = pRot; playerVisual.glbRoot.position.y = pY;
      playerVisual.glbWeaponMount.position.y = player.posture === 'prone' ? 0.45 : (player.posture === 'crouch' ? 0.88 : 1.18);

      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = charFacingYaw;
      if (playerVisual.auraRing.visible) playerVisual.auraRing.rotation.z += dt * 3;
    }

    // 2. Rock-Solid Aim Lock Tracking (Character & Gun aim right at locked enemy!)
    lockedTargetBot = !activeVehicle ? findAimLockBot(0.145, 120) : null;
    crosshair.classList.toggle('locked', !!lockedTargetBot);
    if (settings.aimMode === 'default' && lockedTargetBot && !activeVehicle && !freeLookActive && getActiveSlotObj().id !== 'FIST') {
      // Turn character & gun toward locked target when firing, scoped, or actively tracking
      const targetBodyYaw = Math.atan2(-(lockedTargetBot.x - player.x), -(lockedTargetBot.z - player.z));
      if (isFiring || isScoped) {
        let dF = targetBodyYaw - charFacingYaw;
        while (dF > Math.PI) dF -= Math.PI * 2;
        while (dF < -Math.PI) dF += Math.PI * 2;
        charFacingYaw += dF * Math.min(1, dt * 20);
        playerVisual.root.rotation.y = charFacingYaw;
      }

      const trackYawStr = isFiring ? 0.35 : 0.06;
      const trackPitchStr = (headDragMomentum > 0.1) ? 0.22 : (isFiring ? 0.32 : 0.04);
      snapAimToBot(lockedTargetBot, trackYawStr, trackPitchStr, headDragMomentum > 0.1 ? 1.66 : 1.20);
    }

    // 3. Third-Person Camera with Wall Collision
    const curW = WEAPONS[getActiveSlotObj().id];
    const targetFov = activeVehicle ? 74 : (isScoped ? curW.zoomFov : 65);
    camera.fov += (targetFov - camera.fov) * 0.24; camera.updateProjectionMatrix();

        if (activeVehicle) {
      const vPitch = Math.max(-0.55, Math.min(0.45, pitch));
      const vDist = 8.2;
      camera.position.set(
        activeVehicle.x + Math.sin(yaw) * Math.cos(vPitch) * vDist,
        player.y + 2.2 - Math.sin(vPitch) * vDist,
        activeVehicle.z + Math.cos(yaw) * Math.cos(vPitch) * vDist
      );
      const cg = getTerrainHeight(camera.position.x, camera.position.z) + 0.6;
      if (camera.position.y < cg) camera.position.y = cg;
      camera.lookAt(activeVehicle.x, player.y + 1.35, activeVehicle.z);
    } else {

      const camYaw = yaw + (freeLookActive ? freeLookYaw : 0);
      const camPitch = Math.max(-0.58, Math.min(0.65, pitch + (freeLookActive ? freeLookPitch : 0)));
      const eyeH = getCameraEyeHeight();
      const shoulder = getCameraShoulderOffset();
      const rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
      const dir = new THREE.Vector3(-Math.sin(camYaw) * Math.cos(camPitch), Math.sin(camPitch), -Math.cos(camYaw) * Math.cos(camPitch));
      let camDist = isScoped ? (curW.sniper ? 0.2 : 1.65) : 4.25;

      const pivot = new THREE.Vector3(player.x + rx * shoulder, player.y + eyeH, player.z + rz * shoulder);
      const backDir = dir.clone().negate();

      if (camDist > 0.5) {
        raycaster.set(pivot, backDir);
        raycaster.far = camDist + 0.35;
        const wHits = raycaster.intersectObjects(cameraObstacles, false);
        if (wHits.length > 0) camDist = Math.max(0.55, wHits[0].distance - 0.38);
      }

      camera.position.copy(pivot).addScaledVector(backDir, camDist);
      const cg = getTerrainHeight(camera.position.x, camera.position.z) + 0.45;
      if (camera.position.y < cg) camera.position.y = cg;
      camera.lookAt(freeLookActive ? new THREE.Vector3(player.x, player.y + 1.3, player.z) : pivot.clone().addScaledVector(dir, 45));
    }

    updateCompass();

    if (fireCooldown > 0) fireCooldown -= dt;
    if (isFiring && fireCooldown <= 0) playerShoot();

    if (player.skillActive > 0) {
      player.skillActive = Math.max(0, player.skillActive - dt);
      player.hp = Math.min(player.maxHp, player.hp + 5 * dt);
      if (player.skillActive <= 0) playerVisual.auraRing.visible = false;
    }
    if (player.skillCooldown > 0) player.skillCooldown = Math.max(0, player.skillCooldown - dt);
    if (initialShopTimer > 0) initialShopTimer = Math.max(0, initialShopTimer - dt);

    if (zoneWaitTimer > 0) {
      zoneWaitTimer = Math.max(0, zoneWaitTimer - dt);
      document.getElementById('zone-timer-txt').textContent = `ZONE 00:${String(Math.ceil(zoneWaitTimer)).padStart(2, '0')}`;
    } else {
      if (zoneRadius > 12) zoneRadius -= 1.0 * dt;
      document.getElementById('zone-timer-txt').textContent = `SHRINKING ${Math.round(zoneRadius)}m`;
    }
    zoneMesh.scale.set(zoneRadius, 1, zoneRadius);

    const pDist = Math.hypot(player.x, player.z);
    zoneAlert.style.display = pDist > zoneRadius ? 'block' : 'none';

    tick1s += dt;
    if (tick1s >= 1.0) {
      tick1s = 0;
      if (player.ep > 0 && player.hp < player.maxHp) {
        const c = Math.min(player.ep, 3, player.maxHp - player.hp); player.ep -= c; player.hp += c;
      }
      if (pDist > zoneRadius) damagePlayer(7, 'ZONE');
      bots.forEach(b => {
        if (b.alive && Math.hypot(b.x, b.z) > zoneRadius) {
          b.hp -= 9; if (b.hp <= 0) { b.alive = false; b.visual.root.visible = false; if (bots.every(x => !x.alive)) endMatch(true); }
        }
      });
      updateHUD();
    }

    nearVending = !activeVehicle && vendingMachines.some(vm => Math.hypot(vm.x - player.x, vm.z - player.z) < 4.6);
    if (!activeVehicle && (initialShopTimer > 0 || nearVending)) {
      btnShop.style.display = 'flex';
      document.getElementById('shop-timer-badge').textContent = nearVending ? 'VEND' : `${Math.ceil(initialShopTimer)}s`;
    } else btnShop.style.display = 'none';

    nearbyVehicle = null;
    if (!activeVehicle) {
      for (const v of vehicles) if (Math.hypot(v.x - player.x, v.z - player.z) < 4.8) { nearbyVehicle = v; break; }
    }
    if (nearbyVehicle && !activeVehicle) {
      btnDrive.textContent = `DRIVE ${nearbyVehicle.name}`;
      btnDrive.style.display = 'flex';
    } else btnDrive.style.display = 'none';

        nearbyLoot = null;
    if (!activeVehicle) {
      for (let i = 0; i < lootObjects.length; i++) {
        const l = lootObjects[i]; if (!l.active) continue;
        const dLoot = Math.hypot(l.x - player.x, l.z - player.z);
        l.mesh.visible = (dLoot < 75);
        if (l.mesh.visible && l.type !== 'mushroom') l.mesh.rotation.y += dt * 1.8;
        if (dLoot < 2.65) {
          if (l.type === 'medkit') {
            l.active = false; scene.remove(l.mesh); player.medkits++;
            SoundHooks.onLoot(); showFeed('+1 MEDKIT'); updateHUD();
          } else if (l.type === 'ammo') {
            l.active = false; scene.remove(l.mesh);
            const cur = getActiveSlotObj();
            if (cur.id !== 'FIST') cur.reserve += 30;
            else if (player.slots[0]) player.slots[0].reserve += 30;
            player.glooWalls++; SoundHooks.onLoot(); showFeed('+30 AMMO'); updateHUD();
          } else if (l.type === 'mushroom') {
            l.active = false; scene.remove(l.mesh); player.ep = Math.min(200, player.ep + 60);
            SoundHooks.onLoot(); showFeed('+60 EP'); updateHUD();
          } else if (l.type === 'armor') {
            l.active = false; scene.remove(l.mesh);
            player.helmetLv = Math.max(player.helmetLv, l.level || 2);
            player.vestLv = Math.max(player.vestLv, l.level || 2);
            SoundHooks.onLoot(); showFeed(`ARMOR L${player.vestLv}`); updateHUD();
          } else if (l.type === 'weapon') {
            const w = WEAPONS[l.weaponId];
            const ownedSlot = player.slots.find(s => s && s.id === l.weaponId);
            const hasEmptySlot = w && (w.slotType === 'pistol' ? !player.slots[2] : (!player.slots[0] || !player.slots[1]));
            if (ownedSlot) {
              ownedSlot.reserve += w.mag * 2;
              l.active = false; scene.remove(l.mesh);
              SoundHooks.onLoot(); showFeed(`+${w.mag * 2} AMMO`); updateHUD();
            } else if (hasEmptySlot) {
              giveWeaponToPlayer(l.weaponId);
              l.active = false; scene.remove(l.mesh);
              SoundHooks.onLoot(); showFeed(`EQUIPPED ${w.name}`); updateHUD();
            } else if (!nearbyLoot) {
              nearbyLoot = l;
            }
          } else if (l.type === 'deathbox') {
            if (l.weaponId) {
              const dw = WEAPONS[l.weaponId];
              const hasFree = dw && (dw.slotType === 'pistol' ? !player.slots[2] : (!player.slots[0] || !player.slots[1]));
              if (hasFree) giveWeaponToPlayer(l.weaponId);
            }
            const cur = getActiveSlotObj();
            if (cur.id !== 'FIST') cur.reserve += (l.ammo || 45);
            else if (player.slots[0]) player.slots[0].reserve += (l.ammo || 45);
            player.medkits += (l.medkits || 1);
            player.glooWalls += (l.gloo || 2);
            player.coins += (l.coins || 150);
            l.active = false; scene.remove(l.mesh);
            SoundHooks.onLoot(); showFeed('AUTO LOOT'); updateHUD();
          }
        }
      }
    }

    if (airdrop) {
      const agy = getTerrainHeight(airdrop.x, airdrop.z);
      if (!airdrop.landed) {
        airdrop.y -= 14 * dt;
        if (airdrop.y <= agy + 0.85) { airdrop.y = agy + 0.85; airdrop.landed = true; airdrop.chute.visible = false; }
        airdrop.mesh.position.y = airdrop.y;
      } else if (!airdrop.looted) {
        airdrop.smokeTimer += dt;
        if (airdrop.smokeTimer > 0.16) {
          airdrop.smokeTimer = 0;
          spawnParticle(new THREE.Vector3(airdrop.x, airdrop.y + 1.2, airdrop.z), new THREE.Vector3((Math.random() - 0.5) * 0.8, 5.5, (Math.random() - 0.5) * 0.8), 0xef4444, 0.55, 1.3);
        }
        if (!activeVehicle && Math.hypot(airdrop.x - player.x, airdrop.z - player.z) < 3.6) {
          airdrop.looted = true;
          giveWeaponToPlayer('AWM');
          player.helmetLv = 3; player.vestLv = 3;
          player.medkits += 2; player.glooWalls += 3; player.coins += 300;
          SoundHooks.onLoot(); showFeed('AIRDROP AUTO LOOT'); updateHUD();
        }
      }
    }

    if (nearbyLoot && nearbyLoot.type === 'weapon') {
      btnLoot.textContent = `SWAP ${WEAPONS[nearbyLoot.weaponId].name}`;
      btnLoot.style.display = 'flex';
    } else btnLoot.style.display = 'none';


    for (let i = grenades.length - 1; i >= 0; i--) {
      const gr = grenades[i]; gr.fuse -= dt; gr.vel.y -= 22 * dt; gr.mesh.position.addScaledVector(gr.vel, dt);
      const gy = getTerrainHeight(gr.mesh.position.x, gr.mesh.position.z) + 0.22;
      if (gr.mesh.position.y < gy) { gr.mesh.position.y = gy; gr.vel.y *= -0.45; gr.vel.x *= 0.7; gr.vel.z *= 0.7; }
      if (gr.fuse <= 0) { explodeGrenade(gr.mesh.position); scene.remove(gr.mesh); grenades.splice(i, 1); }
    }

    // Bots AI + GLB Animation (Optimized to animate bots within 90m for 60 FPS)
    for (let i = 0; i < bots.length; i++) {
      const b = bots[i]; if (!b.alive) continue;
      const dp = Math.hypot(player.x - b.x, player.z - b.z);
      const dc = Math.hypot(b.x, b.z);

      let tx = b.targetX, tz = b.targetZ;
      if (dc > zoneRadius - 12) { tx = 0; tz = 0; }
      else if (dp < 46) { tx = player.x; tz = player.z; }
      else if (Math.hypot(b.targetX - b.x, b.targetZ - b.z) < 5) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * Math.max(14, zoneRadius - 18);
        b.targetX = Math.cos(a) * r; b.targetZ = Math.sin(a) * r;
      }

      const dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz) || 1;
      b.visual.root.rotation.y = Math.atan2(-dx, -dz);
      const isMoving = dp > 15 || dc > zoneRadius - 12;
      if (isMoving) {
        b.x += (dx / d) * 5.8 * dt; b.z += (dz / d) * 5.8 * dt;
        b.walkPhase += dt * 8;
        b.visual.legL.rotation.x = Math.sin(b.walkPhase) * 0.55;
        b.visual.legR.rotation.x = -Math.sin(b.walkPhase) * 0.55;
      }
      resolveWalls(b);
      b.y = getTerrainHeight(b.x, b.z);
      const maxBotVis = (settings.graphics === 'smooth') ? 85 : 135;
      b.visual.root.visible = (dp < maxBotVis);
      if (b.visual.root.visible) {
        b.visual.root.position.set(b.x, b.y, b.z);
        if (dp < 65) setCharacterAnim(b.visual, isMoving ? 'move' : 'idle', dt);
      }

      b.fireTimer -= dt;
      if (dp < 44 && b.fireTimer <= 0) {
        b.fireTimer = 1.45 + Math.random() * 1.2;
        const org = new THREE.Vector3(b.x, b.y + 1.45, b.z);
        const tgt = new THREE.Vector3(player.x, player.y + 1.35, player.z);
        raycaster.set(org, tgt.clone().sub(org).normalize());
        raycaster.far = dp;
        const obs = raycaster.intersectObjects(shootObstacles, false);
        if (!(obs.length > 0 && obs[0].distance < dp - 0.5)) {
          spawnTracer(org, tgt, 0xf87171);
          if (Math.random() < 0.34) damagePlayer(7 + Math.floor(Math.random() * 5), b.name);
        }
      }
    }

    for (let i = tracers.length - 1; i >= 0; i--) {
      tracers[i].life -= dt;
      if (tracers[i].life <= 0) { scene.remove(tracers[i].line); tracers[i].line.geometry.dispose(); tracers.splice(i, 1); }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt; p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); particles.splice(i, 1); }
    }

    if ((fpsCount % 6) === 0) drawMapCanvas(minimapCtx, 124, false);
    if (document.getElementById('fullmap-modal').style.display === 'flex' && (fpsCount % 10) === 0) drawFullMap();
    renderer.render(scene, camera);
  }

  /* =========================================================================
     VAULT / SKINS MODAL UI (AUTO-INJECT + TOUCH-SAFE + LIVE STATUS)
     ========================================================================= */
  let activeVaultTab = 'char';

  function setVaultStatus(msg, isErr = false) {
    const st = document.getElementById('vault-status-msg');
    if (!st) return;
    st.textContent = msg;
    st.style.color = isErr ? '#dc2626' : '#15803d';
    st.style.display = msg ? 'block' : 'none';
  }

  function ensureVaultModalExists() {
    let modal = document.getElementById('vault-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'vault-modal';
      modal.className = 'modal-backdrop';
      modal.style.cssText = 'display:none; position:fixed; inset:0; z-index:9999; background:rgba(15,23,42,0.65); align-items:center; justify-content:center;';
      modal.innerHTML = `
        <div class="modal-card glass-white-solid vault-panel" style="width:min(92vw,520px); max-height:84vh; display:flex; flex-direction:column; background:rgba(255,255,255,0.96); border-radius:16px; padding:14px; color:#0f172a;">
          <div class="modal-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <h2 style="margin:0; font-size:16px;">VAULT &amp; SKINS</h2>
            <button id="close-vault-btn" class="close-x dark-x" style="padding:4px 10px; border:none; border-radius:8px; background:#e2e8f0; color:#0f172a; font-weight:800; cursor:pointer;">X</button>
          </div>
          <div class="vault-tabs" style="display:flex; gap:8px; margin-bottom:10px;">
            <button class="vault-tab active" data-vtab="char" style="flex:1; padding:8px; border:none; border-radius:10px; font-weight:800; cursor:pointer;">CHARACTER</button>
            <button class="vault-tab" data-vtab="guns" style="flex:1; padding:8px; border:none; border-radius:10px; font-weight:800; cursor:pointer;">GUN SKINS</button>
            <button class="vault-tab" data-vtab="gloo" style="flex:1; padding:8px; border:none; border-radius:10px; font-weight:800; cursor:pointer;">GLOO WALL</button>
          </div>
          <div id="vault-status-msg" style="display:none; font-size:11px; font-weight:800; margin-bottom:8px; text-align:center;"></div>
          <div id="vault-content" class="vault-grid" style="display:flex; flex-direction:column; gap:8px; overflow-y:auto;"></div>
        </div>`;
      document.body.appendChild(modal);
    } else {
      modal.style.zIndex = '9999';
      if (!document.getElementById('vault-status-msg')) {
        const st = document.createElement('div');
        st.id = 'vault-status-msg';
        st.style.cssText = 'display:none; font-size:11px; font-weight:800; margin-bottom:8px; text-align:center;';
        const vc = document.getElementById('vault-content');
        if (vc && vc.parentNode) vc.parentNode.insertBefore(st, vc);
      }
    }
    return modal;
  }

  function renderVaultModal() {
    ensureVaultModalExists();
    const box = document.getElementById('vault-content');
    if (!box) return;
    box.innerHTML = '';

    document.querySelectorAll('.vault-tab').forEach(t => {
      const isAct = (t.dataset.vtab || 'char') === activeVaultTab;
      t.classList.toggle('active', isAct);
      t.style.background = isAct ? 'linear-gradient(135deg,#f97316,#ea580c)' : 'rgba(15,23,42,0.08)';
      t.style.color = isAct ? '#ffffff' : '#1e293b';
    });

    if (activeVaultTab === 'char') {
      CHARACTER_SKINS.forEach(ch => {
        const eq = loadoutState.charId === ch.id;
        const card = document.createElement('div');
        card.className = 'vault-card' + (eq ? ' equipped' : '');
        card.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border-radius:12px; background:' + (eq ? '#fff7ed' : '#f8fafc') + '; border:1px solid ' + (eq ? '#f97316' : 'rgba(15,23,42,0.12)') + '; color:#0f172a;';
        card.innerHTML = `<div><strong>${ch.name}</strong><br><small style="opacity:0.7">${ch.modelUrl}</small></div><button class="vault-eq-btn" style="padding:6px 12px; border:none; border-radius:8px; background:${eq ? '#16a34a' : '#0f172a'}; color:#fff; font-weight:800; font-size:11px; cursor:pointer;">${eq ? 'EQUIPPED' : 'EQUIP'}</button>`;
        card.querySelector('button').addEventListener('click', e => {
          e.stopPropagation();
          setVaultStatus(`Loading ${ch.name}...`);
          loadCharacterSkin(ch.id);
          renderVaultModal();
        });
        box.appendChild(card);
      });
    } else if (activeVaultTab === 'guns') {
      Object.keys(GUN_SKINS).forEach(wId => {
        const row = document.createElement('div');
        row.className = 'vault-gun-row';
        row.style.cssText = 'padding:10px 12px; border-radius:12px; background:#f8fafc; border:1px solid rgba(15,23,42,0.12);';
        const curSkin = loadoutState.gunSkins[wId] || 'default';
        let chips = '';
        GUN_SKINS[wId].forEach(sk => {
          const isAct = curSkin === sk.id;
          chips += `<button class="skin-chip ${isAct ? 'active' : ''}" data-w="${wId}" data-s="${sk.id}" style="padding:5px 10px; border-radius:8px; border:1px solid ${isAct ? '#ea580c' : 'rgba(15,23,42,0.18)'}; background:${isAct ? '#f97316' : '#fff'}; color:${isAct ? '#fff' : '#334155'}; font-size:11px; font-weight:700; cursor:pointer;">${sk.name}</button>`;
        });
        row.innerHTML = `<div class="vgr-title" style="font-weight:900; font-size:12px; color:#0f172a; margin-bottom:6px;">${wId}</div><div class="vgr-chips" style="display:flex; flex-wrap:wrap; gap:6px;">${chips}</div>`;
        row.querySelectorAll('.skin-chip').forEach(btn => {
          btn.addEventListener('click', e => {
            e.stopPropagation();
            setVaultStatus(`Equipped ${btn.textContent}!`);
            loadGunSkin(btn.dataset.w, btn.dataset.s);
            renderVaultModal();
          });
        });
        box.appendChild(row);
      });
    } else if (activeVaultTab === 'gloo') {
      GLOO_SKINS.forEach(gl => {
        const eq = loadoutState.glooId === gl.id;
        const card = document.createElement('div');
        card.className = 'vault-card' + (eq ? ' equipped' : '');
        card.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border-radius:12px; background:' + (eq ? '#fff7ed' : '#f8fafc') + '; border:1px solid ' + (eq ? '#f97316' : 'rgba(15,23,42,0.12)') + '; color:#0f172a;';
        card.innerHTML = `<div><strong>${gl.name}</strong><br><small style="opacity:0.7">${gl.textureUrl || 'Default Ice'}</small></div><button class="vault-eq-btn" style="padding:6px 12px; border:none; border-radius:8px; background:${eq ? '#16a34a' : '#0f172a'}; color:#fff; font-weight:800; font-size:11px; cursor:pointer;">${eq ? 'EQUIPPED' : 'EQUIP'}</button>`;
        card.querySelector('button').addEventListener('click', e => {
          e.stopPropagation();
          setVaultStatus(`Equipped ${gl.name}!`);
          loadGlooSkin(gl.id);
          renderVaultModal();
        });
        box.appendChild(card);
      });
    }
  }

  function openVaultModal() {
    const modal = ensureVaultModalExists();
    stopAllFiring();
    setVaultStatus('');
    renderVaultModal();
    modal.style.display = 'flex';
  }

  function closeVaultModal() {
    const modal = document.getElementById('vault-modal');
    if (modal) modal.style.display = 'none';
  }

  const vaultBtnEl = document.getElementById('lobby-vault-btn');
  if (vaultBtnEl) {
    // Auto-fix position: move into .lobby-bottom-right next to CUSTOM HUD & force clickable
    const brBox = document.querySelector('.lobby-bottom-right');
    if (brBox && vaultBtnEl.parentElement !== brBox) {
      brBox.insertBefore(vaultBtnEl, brBox.firstChild);
    }
    if (brBox) {
      brBox.style.display = 'flex';
      brBox.style.gap = '8px';
      brBox.style.alignItems = 'center';
      brBox.style.pointerEvents = 'auto';
    }
    vaultBtnEl.style.pointerEvents = 'auto';
    vaultBtnEl.style.position = 'relative';
    vaultBtnEl.style.zIndex = '999';
    vaultBtnEl.style.cursor = 'pointer';
    bindTap(vaultBtnEl, openVaultModal);
  }

  // Delegate clicks inside vault-modal so Close & Tabs always work even if auto-injected
  document.addEventListener('click', e => {
    const closeBtn = e.target.closest('#close-vault-btn');
    if (closeBtn) { closeVaultModal(); return; }
    const tabBtn = e.target.closest('.vault-tab');
    if (tabBtn) {
      activeVaultTab = tabBtn.dataset.vtab || 'char';
      setVaultStatus('');
      renderVaultModal();
      return;
    }
    if (e.target && e.target.id === 'vault-modal') {
      closeVaultModal();
    }
  });

  /* =========================================================================
     LOBBY PROFILE ICON & MODULAR PROFILE / PROGRESS MODAL
     ========================================================================= */
  let activeProfileTab = 'overview';

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\x22/g, '&quot;')
      .replace(/\x27/g, '&#39;');
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${r}s`;
    return `${r}s`;
  }

  function ensureProfileModalExists() {
    let modal = document.getElementById('profile-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'profile-modal';
      modal.className = 'modal-backdrop';
      modal.style.cssText = 'display:none; position:fixed; inset:0; z-index:9999; background:rgba(15,23,42,0.68); backdrop-filter:blur(6px); align-items:center; justify-content:center; padding:12px;';
      modal.innerHTML = `
        <div class="modal-card glass-white-solid profile-panel" style="width:min(94vw,540px); max-height:86vh; display:flex; flex-direction:column; background:rgba(255,255,255,0.96); border-radius:18px; padding:14px 16px; color:#0f172a; box-shadow:0 20px 50px rgba(15,23,42,0.35);">
          <div class="modal-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <div style="width:28px; height:28px; border-radius:50%; background:linear-gradient(135deg,#0284c7,#2563eb); display:flex; align-items:center; justify-content:center; color:#fff;">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
              </div>
              <h2 style="margin:0; font-size:16px; letter-spacing:0.4px;">PLAYER PROFILE</h2>
            </div>
            <button id="close-profile-btn" class="close-x dark-x" style="padding:4px 10px; border:none; border-radius:8px; background:#e2e8f0; color:#0f172a; font-weight:800; cursor:pointer;">X</button>
          </div>
          <div class="profile-tabs" style="display:flex; gap:6px; margin-bottom:10px;">
            <button class="profile-tab active" data-ptab="overview" style="flex:1; padding:7px 4px; border:none; border-radius:10px; font-weight:800; font-size:11px; cursor:pointer;">OVERVIEW</button>
            <button class="profile-tab" data-ptab="stats" style="flex:1; padding:7px 4px; border:none; border-radius:10px; font-weight:800; font-size:11px; cursor:pointer;">STATS</button>
            <button class="profile-tab" data-ptab="badges" style="flex:1; padding:7px 4px; border:none; border-radius:10px; font-weight:800; font-size:11px; cursor:pointer;">BADGES</button>
            <button class="profile-tab" data-ptab="about" style="flex:1; padding:7px 4px; border:none; border-radius:10px; font-weight:800; font-size:11px; cursor:pointer;">ABOUT</button>
          </div>
          <div id="profile-status-msg" style="display:none; font-size:11px; font-weight:800; margin-bottom:8px; text-align:center; color:#15803d;"></div>
          <div id="profile-content" style="display:flex; flex-direction:column; gap:10px; overflow-y:auto; padding-right:2px;"></div>
        </div>`;
      document.body.appendChild(modal);
    }
    return modal;
  }

  function setProfileStatus(msg) {
    const el = document.getElementById('profile-status-msg');
    if (!el) return;
    el.textContent = msg;
    el.style.display = msg ? 'block' : 'none';
    if (msg) setTimeout(() => { if (el.textContent === msg) el.style.display = 'none'; }, 2000);
  }

  function renderProfileModal() {
    ensureProfileModalExists();
    const box = document.getElementById('profile-content');
    if (!box) return;
    box.innerHTML = '';

    document.querySelectorAll('.profile-tab').forEach(t => {
      const isAct = (t.dataset.ptab || 'overview') === activeProfileTab;
      t.classList.toggle('active', isAct);
      t.style.background = isAct ? 'linear-gradient(135deg,#0284c7,#2563eb)' : 'rgba(15,23,42,0.08)';
      t.style.color = isAct ? '#ffffff' : '#1e293b';
    });

    const rank = getProfileRank(profileState);
    const xpNeed = profileState.level * 150;
    const xpPct = Math.min(100, Math.round((profileState.xp / xpNeed) * 100));
    const winRate = profileState.matches > 0 ? Math.round((profileState.wins / profileState.matches) * 100) : 0;
    const deaths = Math.max(1, profileState.matches - profileState.wins);
    const kd = (profileState.totalKills / deaths).toFixed(2);
    const hsRate = profileState.totalHits > 0 ? Math.round((profileState.totalHeadshots / profileState.totalHits) * 100) : 0;
    const unlockedCount = PROFILE_ACHIEVEMENTS.filter(a => a.check(profileState)).length;

    if (activeProfileTab === 'overview') {
      const avatarLetter = (profileState.name || 'P').charAt(0).toUpperCase();
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex; flex-direction:column; gap:10px;';
      wrap.innerHTML = `
        <div style="display:flex; gap:12px; align-items:center; padding:12px; border-radius:14px; background:linear-gradient(135deg,#f8fafc,#eff6ff); border:1px solid rgba(2,132,199,0.2);">
          <div style="width:56px; height:56px; border-radius:50%; background:linear-gradient(135deg,#0284c7,#2563eb); color:#fff; display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:900; flex-shrink:0; box-shadow:0 4px 12px rgba(37,99,235,0.35);">${escHtml(avatarLetter)}</div>
          <div style="flex:1; min-width:0;">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <strong style="font-size:16px; color:#0f172a;">${escHtml(profileState.name)}</strong>
              <span style="padding:2px 8px; border-radius:999px; background:#0f172a; color:#facc15; font-size:11px; font-weight:900;">LV.${profileState.level}</span>
              <span style="padding:2px 8px; border-radius:999px; background:${rank.bg}; color:${rank.fg}; font-size:10px; font-weight:900;">${rank.name}</span>
            </div>
            <div style="font-size:11px; color:#475569; margin-top:4px; display:flex; align-items:center; gap:6px;">
              <span>UID: <strong>${escHtml(profileState.uid)}</strong></span>
              <button id="btn-copy-uid" style="padding:2px 7px; border:1px solid #cbd5e1; border-radius:6px; background:#fff; color:#334155; font-size:10px; font-weight:800; cursor:pointer;">COPY</button>
            </div>
            <div style="margin-top:8px;">
              <div style="display:flex; justify-content:space-between; font-size:10px; font-weight:800; color:#475569; margin-bottom:3px;">
                <span>LEVEL PROGRESS</span>
                <span>${profileState.xp} / ${xpNeed} XP (${xpPct}%)</span>
              </div>
              <div style="height:8px; border-radius:999px; background:#e2e8f0; overflow:hidden;">
                <div style="width:${xpPct}%; height:100%; background:linear-gradient(90deg,#f97316,#facc15); border-radius:999px;"></div>
              </div>
            </div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px;">
          <div style="padding:10px; border-radius:12px; background:#fffbeb; border:1px solid #fde68a; text-align:center;">
            <div style="font-size:10px; font-weight:800; color:#92400e;">GOLD</div>
            <div style="font-size:15px; font-weight:900; color:#b45309;">${profileState.gold.toLocaleString('en-IN')}</div>
          </div>
          <div style="padding:10px; border-radius:12px; background:#eff6ff; border:1px solid #bfdbfe; text-align:center;">
            <div style="font-size:10px; font-weight:800; color:#1e40af;">DIAMONDS</div>
            <div style="font-size:15px; font-weight:900; color:#0284c7;">${profileState.diamonds.toLocaleString('en-IN')}</div>
          </div>
          <div style="padding:10px; border-radius:12px; background:#f0fdf4; border:1px solid #bbf7d0; text-align:center;">
            <div style="font-size:10px; font-weight:800; color:#166534;">BADGES</div>
            <div style="font-size:15px; font-weight:900; color:#15803d;">${unlockedCount}/${PROFILE_ACHIEVEMENTS.length}</div>
          </div>
        </div>

        <div style="padding:10px 12px; border-radius:12px; background:#f8fafc; border:1px solid rgba(15,23,42,0.12); display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:11px; font-weight:900; color:#334155;">EDIT PROFILE</div>
          <div style="display:flex; gap:6px;">
            <input id="prof-edit-name" type="text" maxlength="16" value="${escHtml(profileState.name)}" placeholder="Player Name" style="flex:1; padding:7px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:12px; font-weight:700; color:#0f172a; background:#fff;" />
            <input id="prof-edit-bio" type="text" maxlength="40" value="${escHtml(profileState.bio)}" placeholder="Your Signature / Bio" style="flex:1.4; padding:7px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:12px; color:#0f172a; background:#fff;" />
            <button id="btn-save-profile" style="padding:7px 12px; border:none; border-radius:8px; background:linear-gradient(135deg,#f97316,#ea580c); color:#fff; font-weight:800; font-size:11px; cursor:pointer;">SAVE</button>
          </div>
        </div>
      `;
      box.appendChild(wrap);

      wrap.querySelector('#btn-copy-uid')?.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(profileState.uid).catch(() => {});
        }
        setProfileStatus(`UID Copied: ${profileState.uid}`);
      });

      wrap.querySelector('#btn-save-profile')?.addEventListener('click', () => {
        const nm = (wrap.querySelector('#prof-edit-name')?.value || '').trim();
        const bio = (wrap.querySelector('#prof-edit-bio')?.value || '').trim();
        if (nm) {
          profileState.name = nm;
          settings.playerName = nm;
        }
        profileState.bio = bio || 'Ready for Booyah!';
        saveProfileState();
        syncLobbyProfileUI();
        renderProfileModal();
        setProfileStatus('Profile Saved!');
      });
    } else if (activeProfileTab === 'stats') {
      const statCards = [
        ['MATCHES',      profileState.matches],
        ['BOOYAH WINS',  profileState.wins],
        ['WIN RATE',     winRate + '%'],
        ['TOTAL KILLS',  profileState.totalKills],
        ['K/D RATIO',    kd],
        ['BEST KILLS',   profileState.bestKills],
        ['HEADSHOTS',    `${profileState.totalHeadshots} (${hsRate}%)`],
        ['TOTAL DAMAGE', profileState.totalDamage.toLocaleString('en-IN')],
        ['SURVIVE TIME', formatDuration(profileState.totalSurviveSec)]
      ];
      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid; grid-template-columns:repeat(3,1fr); gap:8px;';
      statCards.forEach(([label, val]) => {
        const c = document.createElement('div');
        c.style.cssText = 'padding:10px 8px; border-radius:12px; background:#f8fafc; border:1px solid rgba(15,23,42,0.12); text-align:center;';
        c.innerHTML = `<div style="font-size:10px; font-weight:800; color:#64748b; margin-bottom:3px;">${label}</div><div style="font-size:15px; font-weight:900; color:#0f172a;">${val}</div>`;
        grid.appendChild(c);
      });
      box.appendChild(grid);
    } else if (activeProfileTab === 'badges') {
      PROFILE_ACHIEVEMENTS.forEach(ach => {
        const unlocked = ach.check(profileState);
        const card = document.createElement('div');
        card.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border-radius:12px; background:' + (unlocked ? '#f0fdf4' : '#f8fafc') + '; border:1px solid ' + (unlocked ? '#22c55e' : 'rgba(15,23,42,0.12)') + ';';
        card.innerHTML = `
          <div>
            <strong style="font-size:13px; color:#0f172a;">${ach.title}</strong>
            <div style="font-size:11px; color:#64748b;">${ach.desc}</div>
          </div>
          <span style="padding:4px 10px; border-radius:999px; font-size:11px; font-weight:900; background:${unlocked ? '#16a34a' : '#e2e8f0'}; color:${unlocked ? '#fff' : '#475569'};">
            ${unlocked ? 'UNLOCKED' : ach.prog(profileState)}
          </span>
        `;
        box.appendChild(card);
      });
    } else if (activeProfileTab === 'about') {
      const featHtml = (GAME_ABOUT_INFO.features || [])
        .map(f => `<li style="margin:3px 0; color:#334155;">${escHtml(f)}</li>`)
        .join('');
      const aboutWrap = document.createElement('div');
      aboutWrap.style.cssText = 'display:flex; flex-direction:column; gap:10px;';
      aboutWrap.innerHTML = `
        <div style="padding:12px; border-radius:14px; background:linear-gradient(135deg,#fff7ed,#eff6ff); border:1px solid rgba(249,115,22,0.28); display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div>
            <strong style="font-size:15px; color:#0f172a;">${escHtml(GAME_ABOUT_INFO.title)}</strong>
            <div style="font-size:11px; color:#475569; margin-top:2px;">${escHtml(GAME_ABOUT_INFO.build)} • By <strong>${escHtml(GAME_ABOUT_INFO.developer)}</strong></div>
          </div>
          <span style="padding:4px 10px; border-radius:999px; background:linear-gradient(135deg,#f97316,#ea580c); color:#fff; font-size:12px; font-weight:900;">${escHtml(GAME_ABOUT_INFO.version)}</span>
        </div>

        <div style="padding:10px 12px; border-radius:12px; background:#f8fafc; border:1px solid rgba(15,23,42,0.12);">
          <div style="font-size:11px; font-weight:900; color:#0f172a; margin-bottom:4px;">ABOUT THIS GAME</div>
          <p style="margin:0; font-size:12px; line-height:1.5; color:#334155;">${escHtml(GAME_ABOUT_INFO.description)}</p>
        </div>

        <div style="padding:10px 12px; border-radius:12px; background:#f8fafc; border:1px solid rgba(15,23,42,0.12);">
          <div style="font-size:11px; font-weight:900; color:#0f172a; margin-bottom:4px;">KEY FEATURES</div>
          <ul style="margin:0; padding-left:18px; font-size:12px; line-height:1.45;">${featHtml}</ul>
        </div>

        <div style="padding:10px 12px; border-radius:12px; background:#f0fdf4; border:1px solid #bbf7d0;">
          <div style="font-size:11px; font-weight:900; color:#166534; margin-bottom:3px;">WHAT'S NEW</div>
          <div style="font-size:12px; color:#14532d; line-height:1.45;">${escHtml(GAME_ABOUT_INFO.whatsNew)}</div>
        </div>

        <div style="padding:8px 12px; border-radius:10px; background:#f1f5f9; font-size:11px; color:#475569;">
          <strong>MAP:</strong> ${escHtml(GAME_ABOUT_INFO.mapInfo)}
        </div>
      `;
      box.appendChild(aboutWrap);
    }
  }

  function openProfileModal() {
    const modal = ensureProfileModalExists();
    stopAllFiring();
    renderProfileModal();
    modal.style.display = 'flex';
  }

  function closeProfileModal() {
    const modal = document.getElementById('profile-modal');
    if (modal) modal.style.display = 'none';
  }

  function setupLobbyProfileButton() {
    const settingsBtn = document.getElementById('lobby-settings-btn');
    let profBtn = document.getElementById('lobby-profile-btn');
    if (!profBtn && settingsBtn && settingsBtn.parentElement) {
      profBtn = document.createElement('button');
      profBtn.id = 'lobby-profile-btn';
      profBtn.title = 'Profile & Progress';
      profBtn.className = settingsBtn.className || 'glass-white';
      profBtn.style.cssText = 'width:42px; height:42px; border-radius:14px; border:1px solid rgba(255,255,255,0.75); background:rgba(255,255,255,0.86); color:#0f172a; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; pointer-events:auto; position:relative; z-index:999; box-shadow:0 4px 14px rgba(15,23,42,0.14); flex-shrink:0;';
      profBtn.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>';
      settingsBtn.parentElement.insertBefore(profBtn, settingsBtn);
    }
    if (profBtn) {
      profBtn.style.pointerEvents = 'auto';
      bindTap(profBtn, openProfileModal);
    }

    // Also allow tapping the top-right Player Name / Level card directly to open Profile (never intercepting Settings/Profile icons)
    const nodes = findLobbyProfileNodes();
    if (nodes && nodes.card && (!settingsBtn || !nodes.card.contains(settingsBtn))) {
      nodes.card.style.cursor = 'pointer';
      nodes.card.style.pointerEvents = 'auto';
      bindTap(nodes.card, openProfileModal);
    }
  }
  setupLobbyProfileButton();

  document.addEventListener('click', e => {
    if (e.target.closest('#close-profile-btn')) { closeProfileModal(); return; }
    const pTab = e.target.closest('.profile-tab');
    if (pTab) {
      activeProfileTab = pTab.dataset.ptab || 'overview';
      renderProfileModal();
      return;
    }
    if (e.target && e.target.id === 'profile-modal') {
      closeProfileModal();
    }
  });

  /* =========================================================================
     BOOT SEQUENCE
     ========================================================================= */
  loadSavedHudLayout();
  syncLobbyProfileUI();
  syncSettingsUI();
  applyGraphics();
  requestAnimationFrame(animate);

  let pct = 0;
  const fill = document.getElementById('splash-bar-fill');
  const stEl = document.getElementById('splash-status');
  const msgs = [
    'LOADING 3D CHARACTERS...',
    'BUILDING VICTORIA MEMORIAL...',
    'CALIBRATING AIM LOCK & PHYSICS...',
    'READY'
  ];
  const bt = setInterval(() => {
    pct += 16 + Math.random() * 14;
    if (pct >= 100) {
      pct = 100; clearInterval(bt); fill.style.width = '100%'; stEl.textContent = msgs[3];
      setTimeout(() => {
        elSplash.style.opacity = '0';
        enterLobby();
        setTimeout(() => { elSplash.style.display = 'none'; }, 480);
      }, 320);
    } else {
      fill.style.width = `${Math.floor(pct)}%`;
      stEl.textContent = msgs[Math.min(2, Math.floor(pct / 34))];
    }
  }, 200);

})();
