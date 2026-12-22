(() => {
  'use strict';

  /* =========================================================================
     3D MODELS (.GLB) & FUTURE TEXTURE PACK HOOKS
     ========================================================================= */
  /* =========================================================================
     GAME VERSION & ABOUT DETAILS (ভবিষ্যতে নতুন আপডেটে শুধু এখানে Version ও টেক্সট বদলাবেন)
     ========================================================================= */
  const ABOUT_CACHE_KEY = 'xshoot_about_cache_v1';
  const DEFAULT_ABOUT_INFO = {
    title: 'XSHOOT — India Edition',
    version: 'v1.2.2',
    build: 'Build 5 • Bharat • Bermuda Ultra',
    developer: 'SSBM',
    mapInfo: 'Bharat • Bermuda (Big Map) + 5 Indian Tactical Arenas: Delhi Square, Shimla Peak, Goa Coast, Kolkata Mill & Mumbai Docks',
    description: 'Xshoot is a 3D mobile Battle Royale & Arena Shooter set on a vibrant Bharat • Bermuda island with enterable houses, watchtowers, ziplines, vehicles & realtime cloud sync.',
    features: [
      'Bharat • Bermuda Vibrant Map: Delhi Square, Shimla Peak, Goa Coast, Kolkata Mill & Mumbai Docks',
      'High-Detail Tactical Characters + Custom .glb Skin Priority & Lie-Down Death Animations',
      'Procedural Weapon Sound FX, Ziplines, Red Zone, Gloo Walls & Smart Tactical Bot AI',
      'Firebase Realtime Backend, 5-Digit Serial UID, Live Match Monitor & Custom HUD Editor'
    ],
    whatsNew: 'v1.2.2 — Bharat • Bermuda Ultra Map, Upgraded Tactical Character & Weapons, Free Fire-Style Death Collapse Animation & Native Back/Exit Fix!',
    customNote: '',
    showUpdateBtn: true
  };

  const GAME_ABOUT_INFO = Object.assign({}, DEFAULT_ABOUT_INFO, {
    features: DEFAULT_ABOUT_INFO.features.slice()
  });

  function applyLiveAboutInfo(raw, saveCache = true) {
    if (!raw || typeof raw !== 'object') {
      Object.assign(GAME_ABOUT_INFO, DEFAULT_ABOUT_INFO, {
        features: DEFAULT_ABOUT_INFO.features.slice()
      });
      if (saveCache) {
        try { localStorage.removeItem(ABOUT_CACHE_KEY); } catch {}
      }
    } else {
      if (typeof raw.title === 'string') GAME_ABOUT_INFO.title = raw.title.trim() || DEFAULT_ABOUT_INFO.title;
      if (typeof raw.version === 'string') GAME_ABOUT_INFO.version = raw.version.trim();
      if (typeof raw.build === 'string') GAME_ABOUT_INFO.build = raw.build.trim();
      if (typeof raw.developer === 'string') GAME_ABOUT_INFO.developer = raw.developer.trim();
      if (typeof raw.description === 'string') GAME_ABOUT_INFO.description = raw.description.trim();
      if (typeof raw.whatsNew === 'string') GAME_ABOUT_INFO.whatsNew = raw.whatsNew.trim();
      if (typeof raw.mapInfo === 'string') GAME_ABOUT_INFO.mapInfo = raw.mapInfo.trim();
      if (typeof raw.customNote === 'string') GAME_ABOUT_INFO.customNote = raw.customNote.trim();
      if (raw.showUpdateBtn !== undefined) GAME_ABOUT_INFO.showUpdateBtn = raw.showUpdateBtn !== false;
      if (Array.isArray(raw.features)) {
        GAME_ABOUT_INFO.features = raw.features.map(x => String(x || '').trim()).filter(Boolean);
      } else if (typeof raw.features === 'string') {
        GAME_ABOUT_INFO.features = raw.features.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      }
      if (saveCache) {
        try { localStorage.setItem(ABOUT_CACHE_KEY, JSON.stringify(GAME_ABOUT_INFO)); } catch {}
      }
    }
    try {
      const pm = document.getElementById('profile-modal');
      if (pm && pm.style.display === 'flex' && typeof activeProfileTab !== 'undefined' && activeProfileTab === 'about' && typeof renderProfileModal === 'function') {
        renderProfileModal();
      }
    } catch {}
  }

  // Hydrate cached Admin-controlled About info immediately (works offline too!)
  try {
    const cachedAbout = JSON.parse(localStorage.getItem(ABOUT_CACHE_KEY) || 'null');
    if (cachedAbout && typeof cachedAbout === 'object') applyLiveAboutInfo(cachedAbout, false);
    if (window.XShootAboutLive && typeof window.XShootAboutLive === 'object') applyLiveAboutInfo(window.XShootAboutLive, true);
  } catch {}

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
    { id: 'default', name: 'DEFAULT PLAYER', modelUrl: './player.glb',   faceRot: Math.PI },
    { id: 'char2',   name: 'CHARACTER 2',    modelUrl: './player2.glb',  faceRot: Math.PI },
    { id: 'char3',   name: 'CHARACTER 3',    modelUrl: './player3.glb',  faceRot: Math.PI },
    { id: 'char4',   name: 'CHARACTER 4',    modelUrl: './player4.glb',  faceRot: Math.PI },
    { id: 'char5',   name: 'CHARACTER 5',    modelUrl: './player5.glb',  faceRot: Math.PI },
    { id: 'char6',   name: 'CHARACTER 6',    modelUrl: './player6.glb',  faceRot: Math.PI },
    { id: 'char7',   name: 'CHARACTER 7',    modelUrl: './player7.glb',  faceRot: Math.PI },
    { id: 'char8',   name: 'CHARACTER 8',    modelUrl: './player8.glb',  faceRot: Math.PI },
    { id: 'char9',   name: 'CHARACTER 9',    modelUrl: './player9.glb',  faceRot: Math.PI },
    { id: 'char10',  name: 'CHARACTER 10',   modelUrl: './player10.glb', faceRot: Math.PI },
    { id: 'char11',  name: 'CHARACTER 11',   modelUrl: './player11.glb', faceRot: Math.PI },
    { id: 'char12',  name: 'CHARACTER 12',   modelUrl: './player12.glb', faceRot: Math.PI },
    { id: 'char13',  name: 'CHARACTER 13',   modelUrl: './player13.glb', faceRot: Math.PI },
    { id: 'char14',  name: 'CHARACTER 14',   modelUrl: './player14.glb', faceRot: Math.PI },
    { id: 'char15',  name: 'CHARACTER 15',   modelUrl: './player15.glb', faceRot: Math.PI }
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

  const LOADOUT_STORAGE_KEY = 'xshoot_loadout_v2';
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
  const PROFILE_STORAGE_KEY = 'xshoot_profile_v1';
  const SETTINGS_STORAGE_KEY = 'xshoot_settings_v1';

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

  const RENAME_COST_DIAMONDS = 100;
  const RENAME_COST_GOLD = 500;

  function computeCurrentAge(baseAge, ageSetAt) {
    const b = Math.floor(Number(baseAge));
    if (!Number.isFinite(b) || b < 1) return null;
    const ts = Number(ageSetAt);
    if (!Number.isFinite(ts) || ts <= 0) return b;
    const start = new Date(ts);
    const now = new Date();
    let years = now.getFullYear() - start.getFullYear();
    const mDiff = now.getMonth() - start.getMonth();
    if (mDiff < 0 || (mDiff === 0 && now.getDate() < start.getDate())) years--;
    return b + Math.max(0, years);
  }

  const profileState = (() => {
    const def = {
      uid: genPlayerUid(),
      name: 'PRO_PLAYER',
      bio: 'Ready for Booyah!',
      baseAge: null,
      ageSetAt: 0,
      onboardingDone: false,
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
        const parsedAge = Number(saved.baseAge);
        const parsedAgeAt = Number(saved.ageSetAt);
        return {
          uid: (typeof saved.uid === 'string' && saved.uid.trim()) ? saved.uid.trim() : def.uid,
          name: (typeof saved.name === 'string' && saved.name.trim()) ? saved.name.trim() : def.name,
          bio: (typeof saved.bio === 'string') ? saved.bio : def.bio,
          baseAge: (Number.isFinite(parsedAge) && parsedAge >= 8 && parsedAge <= 100) ? Math.floor(parsedAge) : null,
          ageSetAt: (Number.isFinite(parsedAgeAt) && parsedAgeAt > 0) ? parsedAgeAt : 0,
          onboardingDone: saved.onboardingDone === true && Number.isFinite(parsedAge) && parsedAge >= 8,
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

    const pRank = document.getElementById('plate-rank-txt');
    const pName = document.getElementById('plate-name-txt');
    const pLv   = document.getElementById('plate-lv-txt');
    if (pRank) pRank.textContent = getProfileRank(profileState).name;
    if (pName) pName.textContent = profileState.name;
    if (pLv)   pLv.textContent   = `LV.${profileState.level}`;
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

  /* =========================================================================
     PROCEDURAL WEB AUDIO SOUND ENGINE (ZERO MP3 FILES, INSTANT 60 FPS SFX)
     ========================================================================= */
  let _audioCtx = null;
  let _noiseBuf = null;

  function getAudioCtx() {
    if (typeof settings !== 'undefined' && settings && settings.sfx === false) return null;
    try {
      if (!_audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        _audioCtx = new AC();
      }
      if (_audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
      if (!_noiseBuf && _audioCtx) {
        const len = Math.floor(_audioCtx.sampleRate * 0.45);
        _noiseBuf = _audioCtx.createBuffer(1, len, _audioCtx.sampleRate);
        const data = _noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      return _audioCtx;
    } catch { return null; }
  }

  function unlockAudioOnce() {
    getAudioCtx();
    window.removeEventListener('touchstart', unlockAudioOnce);
    window.removeEventListener('mousedown', unlockAudioOnce);
  }
  window.addEventListener('touchstart', unlockAudioOnce, { passive: true });
  window.addEventListener('mousedown', unlockAudioOnce, { passive: true });

  function playTone(freq0, freq1, dur, vol, type = 'sine', delay = 0) {
    const ctx = getAudioCtx(); if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq0, t0);
    if (freq1 !== freq0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function playNoiseBurst(dur, vol, filterFreq, filterType = 'bandpass', delay = 0) {
    const ctx = getAudioCtx(); if (!ctx || !_noiseBuf) return;
    const t0 = ctx.currentTime + delay;
    const srcN = ctx.createBufferSource();
    srcN.buffer = _noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(filterFreq, t0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    srcN.connect(flt); flt.connect(g); g.connect(ctx.destination);
    srcN.start(t0); srcN.stop(t0 + dur + 0.02);
  }

  const SoundHooks = {
    onShoot: (wpnId = 'AK47') => {
      if (wpnId === 'FIST') {
        playNoiseBurst(0.09, 0.16, 480, 'bandpass');
        playTone(170, 65, 0.09, 0.14, 'triangle');
      } else if (wpnId === 'AWM') {
        playNoiseBurst(0.28, 0.42, 720, 'lowpass');
        playTone(190, 38, 0.24, 0.34, 'sawtooth');
      } else if (wpnId === 'M1887') {
        playNoiseBurst(0.22, 0.40, 520, 'lowpass');
        playTone(145, 42, 0.18, 0.32, 'square');
      } else if (wpnId === 'MP40') {
        playNoiseBurst(0.07, 0.22, 1750, 'bandpass');
        playTone(260, 95, 0.06, 0.14, 'sawtooth');
      } else if (wpnId === 'DEAGLE') {
        playNoiseBurst(0.14, 0.30, 1250, 'bandpass');
        playTone(240, 65, 0.13, 0.22, 'triangle');
      } else {
        // AK47 / SCAR crisp rifle crack
        playNoiseBurst(0.11, 0.28, wpnId === 'SCAR' ? 1450 : 1050, 'bandpass');
        playTone(wpnId === 'SCAR' ? 210 : 175, 55, 0.10, 0.20, 'sawtooth');
      }
    },
    onHit: (isHead) => {
      if (isHead) {
        playTone(1480, 1980, 0.09, 0.22, 'triangle');
        playTone(2350, 1620, 0.12, 0.18, 'sine', 0.03);
      } else {
        playTone(320, 120, 0.06, 0.15, 'triangle');
      }
    },
    onReload: () => {
      playTone(540, 360, 0.06, 0.12, 'square', 0);
      playTone(420, 760, 0.08, 0.12, 'triangle', 0.38);
      playTone(680, 920, 0.07, 0.14, 'square', 0.85);
    },
    onGloo: () => {
      playNoiseBurst(0.18, 0.24, 2400, 'highpass');
      playTone(420, 880, 0.16, 0.16, 'sine');
    },
    onExplosion: () => {
      playNoiseBurst(0.42, 0.45, 320, 'lowpass');
      playTone(95, 24, 0.40, 0.38, 'sawtooth');
    },
    onLoot: () => {
      playTone(660, 990, 0.08, 0.13, 'sine');
      playTone(990, 1320, 0.10, 0.12, 'sine', 0.06);
    },
    onBuy: () => {
      playTone(784, 1046, 0.09, 0.14, 'triangle');
      playTone(1046, 1568, 0.12, 0.14, 'triangle', 0.07);
    },
    onJumpPad: () => {
      playTone(190, 620, 0.22, 0.20, 'sine');
    },
    onStreak: () => {
      playTone(523, 659, 0.11, 0.18, 'triangle', 0);
      playTone(659, 784, 0.11, 0.18, 'triangle', 0.08);
      playTone(784, 1046, 0.18, 0.20, 'triangle', 0.16);
    },
    onClick: () => {
      playTone(720, 520, 0.04, 0.08, 'sine');
    }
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
      aimMode: 'default',
      sfx: true,
      fpsCap: 60, // 30 | 60 | 0 (MAX)
      showFps: true,
      botDifficulty: 'normal', // 'easy' | 'normal' | 'hard'
      timeOfDay: 'day', // 'day' | 'sunset' | 'night'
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
          sfx: saved.sfx !== false,
          fpsCap: [0, 30, 60].includes(Number(saved.fpsCap)) ? Number(saved.fpsCap) : 60,
          showFps: saved.showFps !== false,
          botDifficulty: ['easy', 'normal', 'hard'].includes(saved.botDifficulty) ? saved.botDifficulty : 'normal',
          timeOfDay: ['day', 'sunset', 'night'].includes(saved.timeOfDay) ? saved.timeOfDay : 'day',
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
        sfx: settings.sfx,
        fpsCap: settings.fpsCap,
        showFps: settings.showFps,
        botDifficulty: settings.botDifficulty,
        timeOfDay: settings.timeOfDay,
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
    let w = size, h = size, fn = drawFn, repX = rx, repY = ry;
    if (typeof drawFn === 'number' && typeof rx === 'function') {
      h = drawFn; fn = rx;
      repX = typeof ry === 'number' ? ry : 1;
      repY = typeof arguments[4] === 'number' ? arguments[4] : 1;
    }
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    if (typeof fn === 'function') fn(ctx, w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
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
      // Tactical athletic jacket base with subtle ripstop fabric weave
      ctx.fillStyle = '#141923'; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      for (let i = 0; i < s; i += 8) {
        ctx.fillRect(0, i, s, 1);
        ctx.fillRect(i, 0, 1, s);
      }
      // Crisp white athletic shoulder yoke
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, s, 44);
      ctx.fillStyle = '#f97316'; ctx.fillRect(0, 44, s, 8);
      // Carbon-weave front chest panel
      ctx.fillStyle = '#232c3d'; ctx.fillRect(38, 60, 180, 140);
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 4; ctx.strokeRect(40, 62, 176, 136);
      // Diagonal tactical seam accents
      ctx.strokeStyle = 'rgba(250,204,21,0.38)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(40, 108); ctx.lineTo(216, 108); ctx.stroke();
      // Center metallic zipper & belt buckle highlight
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(s / 2 - 4, 18, 8, 202);
      ctx.fillStyle = '#facc15'; ctx.fillRect(s / 2 - 12, 206, 24, 20);
      // Subtle SSBM tactical badge
      ctx.fillStyle = '#f97316'; ctx.fillRect(156, 74, 42, 18);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SSBM', 177, 87);
    }, 1, 1),

    botVest: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#262f3d'; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      for (let i = 0; i < s; i += 10) {
        ctx.fillRect(0, i, s, 2);
        ctx.fillRect(i, 0, 2, s);
      }
      // MOLLE tactical webbing strips
      ctx.fillStyle = 'rgba(15,23,42,0.55)';
      for (let y = 70; y < 190; y += 26) ctx.fillRect(34, y, s - 68, 8);
      // Subtle armor plate outline
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3;
      ctx.strokeRect(44, 52, s - 88, 134);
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
  // Map HD .jpg textures are loaded safely onto power-of-two canvases inside map.js (zero black-texture bug!)
  

  /* =========================================================================
     RENDERER, PMREM ENVIRONMENT LIGHTING (MAKES .GLB MODELS SHINE!)
     ========================================================================= */
  const canvas = document.getElementById('game-canvas');
  const isLowEndDevice = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  if (!hasSavedGraphicsPref) {
    settings.graphics = isLowEndDevice ? 'smooth' : 'standard';
  }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isLowEndDevice, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isLowEndDevice ? 1.0 : 1.35));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = !isLowEndDevice;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bb7d4);
  scene.fog = new THREE.FogExp2(0xb7cbe0, 0.00185);

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.45, 640);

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

  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(480, 24, 16), skyMat);
  scene.add(skyDome);

  const skyPresets = {
    day: makeTex(256, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0.0, '#0f52ba');
      g.addColorStop(0.38, '#2998ff');
      g.addColorStop(0.76, '#9be0ff');
      g.addColorStop(0.94, '#e0f4ff');
      g.addColorStop(1.0, '#fff9eb');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    }),
    sunset: skyTex,
    night: makeTex(256, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0.0, '#020617');
      g.addColorStop(0.45, '#0f172a');
      g.addColorStop(0.82, '#1e293b');
      g.addColorStop(1.0, '#334155');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 95; i++) ctx.fillRect(Math.random() * s, Math.random() * s * 0.55, 1.6, 1.6);
    })
  };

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

  // Dynamic Hemisphere & Sun Lighting (supports Day / Sunset / Night!)
  const hemiLight = new THREE.HemisphereLight(0xdce8f5, 0x3b4436, 0.68);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xffe9c7, 1.42);
  sunLight.position.set(110, 118, 85);

  function applyTimeOfDay(tod) {
    const mode = ['day', 'sunset', 'night'].includes(tod) ? tod : 'sunset';
    settings.timeOfDay = mode;
    skyMat.map = skyPresets[mode] || skyTex;
    skyMat.needsUpdate = true;
    if (mode === 'day') {
      // Free Fire Ultra / Vibrant Bermuda Daylight (Rich azure sky, crisp sunlit bounce & clean haze)
      scene.background.setHex(0x63b8f5);
      scene.fog.color.setHex(0xbbe4fb);
      scene.fog.density = 0.00112;
      hemiLight.color.setHex(0xecf8ff);
      hemiLight.groundColor.setHex(0x4f7538);
      hemiLight.intensity = 1.02;
      sunLight.color.setHex(0xfff6dc);
      sunLight.intensity = 1.64;
      sunLight.position.set(110, 152, 82);
      cloudMat.color.setHex(0xffffff);
      cloudMat.opacity = 0.84;
      renderer.toneMappingExposure = settings.graphics === 'ultra' ? 1.14 : 1.09;
    } else if (mode === 'night') {
      scene.background.setHex(0x0b1222);
      scene.fog.color.setHex(0x131d33);
      scene.fog.density = 0.0021;
      hemiLight.color.setHex(0x7489a6);
      hemiLight.groundColor.setHex(0x1f2a3d);
      hemiLight.intensity = 0.72;
      sunLight.color.setHex(0x9fc6f7);
      sunLight.intensity = 0.95;
      sunLight.position.set(-90, 120, -80);
      cloudMat.color.setHex(0x334155);
      cloudMat.opacity = 0.34;
      renderer.toneMappingExposure = 0.98;
    } else {
      // Bright Golden California Sunset
      scene.background.setHex(0x9ab8d6);
      scene.fog.color.setHex(0xd4cab8);
      scene.fog.density = 0.00155;
      hemiLight.color.setHex(0xeaf0f7);
      hemiLight.groundColor.setHex(0x524c3e);
      hemiLight.intensity = 0.80;
      sunLight.color.setHex(0xffe0b2);
      sunLight.intensity = 1.52;
      sunLight.position.set(125, 98, 90);
      cloudMat.color.setHex(0xfbf1e2);
      cloudMat.opacity = 0.72;
      renderer.toneMappingExposure = 1.04;
    }
    const lbl = document.getElementById('lobby-time-lbl');
    if (lbl) lbl.textContent = mode.toUpperCase();
    document.querySelectorAll('.tod-btn').forEach(b => b.classList.toggle('active', b.dataset.tod === mode));
  }

  const MAP_HALF    = (window.XSHOOT_MAP && window.XSHOOT_MAP.MAP_HALF)    || 250;
  const BASE_LAND_Y = (window.XSHOOT_MAP && window.XSHOOT_MAP.BASE_LAND_Y) || 1.8;
  const WATER_LEVEL = (window.XSHOOT_MAP && window.XSHOOT_MAP.WATER_LEVEL) || -2.0;

  // Lobby Floating Golden Embers + Vault Studio Glowing Pedestal Ring
  const lobbyEmberCount = 46;
  const lobbyEmberGeo = new THREE.BufferGeometry();
  const lobbyEmberPos = new Float32Array(lobbyEmberCount * 3);
  const lobbyEmberSpd = new Float32Array(lobbyEmberCount);
  for (let i = 0; i < lobbyEmberCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.7 + Math.random() * 2.8;
    lobbyEmberPos[i * 3] = Math.cos(a) * r;
    lobbyEmberPos[i * 3 + 1] = BASE_LAND_Y + Math.random() * 2.6;
    lobbyEmberPos[i * 3 + 2] = 22.8 + Math.sin(a) * r;
    lobbyEmberSpd[i] = 0.35 + Math.random() * 0.55;
  }
  lobbyEmberGeo.setAttribute('position', new THREE.BufferAttribute(lobbyEmberPos, 3));
  const lobbyEmbers = new THREE.Points(
    lobbyEmberGeo,
    new THREE.PointsMaterial({ color: 0xfacc15, size: 0.085, transparent: true, opacity: 0.82, depthWrite: false })
  );
  lobbyEmbers.visible = false;
  scene.add(lobbyEmbers);

  const studioPedestal = new THREE.Group();
  const stOuterRing = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.12, 40),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
  );
  stOuterRing.rotation.x = -Math.PI / 2;
  const stInnerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.70, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
  );
  stInnerRing.rotation.x = -Math.PI / 2;
  stInnerRing.position.y = 0.01;
  studioPedestal.add(stOuterRing, stInnerRing);
  studioPedestal.visible = false;
  scene.add(studioPedestal);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(512, 512);
  sunLight.shadow.camera.near = 25; sunLight.shadow.camera.far = 400;
  sunLight.shadow.camera.left = -140; sunLight.shadow.camera.right = 140;
  sunLight.shadow.camera.top = 140; sunLight.shadow.camera.bottom = -140;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const bumpMaterials = [];
  function applyFpsVisibility() {
    const fpsBox = document.getElementById('fps-box');
    if (fpsBox) fpsBox.style.display = settings.showFps !== false ? 'block' : 'none';
  }

  function applyGraphics() {
    const dpr = window.devicePixelRatio || 1;
    const isSmooth = (settings.graphics === 'smooth');
    document.body.classList.toggle('gfx-smooth', isSmooth);
    if (isSmooth) {
      renderer.setPixelRatio(Math.min(dpr, 1.0));
      renderer.shadowMap.enabled = false;
      camera.far = 275;
    } else if (settings.graphics === 'standard') {
      renderer.setPixelRatio(Math.min(dpr, 1.45));
      renderer.shadowMap.enabled = true;
      sunLight.shadow.mapSize.set(512, 512);
      if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
      camera.far = 460;
      if (settings.timeOfDay === 'day') renderer.toneMappingExposure = 1.09;
    } else {
      renderer.setPixelRatio(Math.min(dpr, 2.0));
      renderer.shadowMap.enabled = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
      camera.far = 620;
      if (settings.timeOfDay === 'day') renderer.toneMappingExposure = 1.14;
    }
    for (let i = 0; i < bumpMaterials.length; i++) {
      const bm = bumpMaterials[i];
      if (bm && bm.mat) bm.mat.bumpScale = isSmooth ? 0 : bm.scale;
    }
    camera.updateProjectionMatrix();
    applyFpsVisibility();
  }


  /* =========================================================================
     EXTERNAL MAP LOADER BRIDGE (Loads 3D World & Zones from map.js)
     ========================================================================= */
  const mapApi = (window.XSHOOT_MAP && typeof window.XSHOOT_MAP.build === 'function')
    ? window.XSHOOT_MAP.build({ THREE, scene, TEX, isLowEndDevice, bumpMaterials })
    : null;

  if (!mapApi) {
    throw new Error('map.js not loaded! Add <script src="map.js"></script> before script.js in index.html');
  }

  const {
    MAP_ZONES,
    MODE_ALLOWED_MAPS,
    INDIA_LOCATIONS,
    HOUSE_SITES,
    wallColliders,
    shootObstacles,
    cameraObstacles,
    platforms,
    jumpTires,
    vendingMachines,
    ziplines,
    mapStructures,
    getTerrainHeight,
    getSupportHeight
  } = mapApi;

  const modeMapSelection = Object.assign(
    { br: 'grand', clash: 'clocktower', training: 'clocktower' },
    mapApi.defaultModeSelection || {}
  );

  function getActiveMapZone() {
    const id = modeMapSelection[gameMode] || Object.keys(MAP_ZONES)[0];
    return MAP_ZONES[id] || MAP_ZONES[Object.keys(MAP_ZONES)[0]];
  }

  const zoneMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 100, 56, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
  );
  zoneMesh.position.y = 44;
  scene.add(zoneMesh);

  const redZoneMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 75, 36, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
  );
  redZoneMesh.position.y = 32;
  redZoneMesh.visible = false;
  scene.add(redZoneMesh);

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
      const step = count <= 4000 ? 1 : Math.max(1, Math.floor(count / 2400));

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

  // Reusable math objects for zero-GC 60 FPS skeleton animation
  const _animAxisX = new THREE.Vector3(1, 0, 0);
  const _animAxisY = new THREE.Vector3(0, 1, 0);
  const _animAxisZ = new THREE.Vector3(0, 0, 1);
  const _animFwd   = new THREE.Vector3(0, 0, -1);
  const _animQ1    = new THREE.Quaternion();
  const _animQ2    = new THREE.Quaternion();
  const _animQ3    = new THREE.Quaternion();
  const _animQTgt  = new THREE.Quaternion();
  const _animFootV = new THREE.Vector3();

  // Finds Hips, Spine, Head, Leg, Foot, Toe & Arm bones inside any Avaturn / Mixamo / Sketchfab / Blender GLB
  function detectRigBones(root) {
    const bones = {
      hips: null, spine: null, head: null,
      legL: null, legR: null, shinL: null, shinR: null,
      footL: null, footR: null, toeL: null, toeR: null,
      armL: null, armR: null, foreArmL: null, foreArmR: null, handL: null, handR: null
    };
    let neckFallback = null;
    root.traverse(obj => {
      if (!obj.isBone && obj.type !== 'Bone') return;
      const n = (obj.name || '').toLowerCase();
      const isFinger = /thumb|index|middle|ring|pinky|finger/.test(n);

      if (!bones.hips && /(hips\b|pelvis)/.test(n)) {
        bones.hips = obj;
      } else if (!bones.handR && !isFinger && /(righthand|hand[._\s-]*r\b|r[._\s-]*hand|wrist[._\s-]*r|rightwrist)/.test(n)) {
        bones.handR = obj;
      } else if (!bones.handL && !isFinger && /(lefthand|hand[._\s-]*l\b|l[._\s-]*hand|wrist[._\s-]*l|leftwrist)/.test(n)) {
        bones.handL = obj;
      } else if (!bones.head && !/end|top|eye|jaw|tongue|teeth/.test(n) && /head/.test(n)) {
        bones.head = obj;
      } else if (!neckFallback && /neck/.test(n)) {
        neckFallback = obj;
      } else if (!bones.spine && /(spine1|spine\b|spine2|chest|upperchest)/.test(n)) {
        bones.spine = obj;
      } else if (!bones.legL && /(leftupleg|thigh[._\s-]*l\b|l[._\s-]*thigh|upperleg[._\s-]*l)/.test(n)) {
        bones.legL = obj;
      } else if (!bones.legR && /(rightupleg|thigh[._\s-]*r\b|r[._\s-]*thigh|upperleg[._\s-]*r)/.test(n)) {
        bones.legR = obj;
      } else if (!bones.shinL && !/upleg|upper/.test(n) && /(leftleg\b|shin[._\s-]*l|calf[._\s-]*l|lowerleg[._\s-]*l)/.test(n)) {
        bones.shinL = obj;
      } else if (!bones.shinR && !/upleg|upper/.test(n) && /(rightleg\b|shin[._\s-]*r|calf[._\s-]*r|lowerleg[._\s-]*r)/.test(n)) {
        bones.shinR = obj;
      } else if (!bones.toeL && !/end/.test(n) && /(lefttoe|toe[._\s-]*l\b|l[._\s-]*toe|ball[._\s-]*l)/.test(n)) {
        bones.toeL = obj;
      } else if (!bones.toeR && !/end/.test(n) && /(righttoe|toe[._\s-]*r\b|r[._\s-]*toe|ball[._\s-]*r)/.test(n)) {
        bones.toeR = obj;
      } else if (!bones.footL && !/toe/.test(n) && /(leftfoot|foot[._\s-]*l\b|l[._\s-]*foot|ankle[._\s-]*l)/.test(n)) {
        bones.footL = obj;
      } else if (!bones.footR && !/toe/.test(n) && /(rightfoot|foot[._\s-]*r\b|r[._\s-]*foot|ankle[._\s-]*r)/.test(n)) {
        bones.footR = obj;
      } else if (!bones.foreArmL && /(leftforearm|forearm[._\s-]*l|lowerarm[._\s-]*l)/.test(n)) {
        bones.foreArmL = obj;
      } else if (!bones.foreArmR && /(rightforearm|forearm[._\s-]*r|lowerarm[._\s-]*r)/.test(n)) {
        bones.foreArmR = obj;
      } else if (!bones.armL && !/forearm|lower|hand|shoulder|clavicle/.test(n) && /(leftarm\b|upperarm[._\s-]*l|arm[._\s-]*l\b)/.test(n)) {
        bones.armL = obj;
      } else if (!bones.armR && !/forearm|lower|hand|shoulder|clavicle/.test(n) && /(rightarm\b|upperarm[._\s-]*r|arm[._\s-]*r\b)/.test(n)) {
        bones.armR = obj;
      }
    });
    if (!bones.head && neckFallback) bones.head = neckFallback;
    return bones;
  }

  // Auto-aligns forward facing (-Z), calibrates holder-space bone axes, T-Pose/A-Pose arm lowering & rest foot/toe heights
  function calibrateRigAxes(holder, rotWrap, bones) {
    holder.updateMatrixWorld(true);

    // Auto-straighten yaw if hips/shoulders in the GLB are rotated sideways (fixes running angled left/right!)
    const leftRef  = bones.legL || bones.armL;
    const rightRef = bones.legR || bones.armR;
    if (leftRef && rightRef) {
      const pL = leftRef.getWorldPosition(new THREE.Vector3());
      const pR = rightRef.getWorldPosition(new THREE.Vector3());
      const dx = pR.x - pL.x;
      const dz = pR.z - pL.z;
      if (Math.hypot(dx, dz) > 0.02) {
        const yawErr = Math.atan2(dz, dx);
        if (isFinite(yawErr) && Math.abs(yawErr) > 0.02 && Math.abs(yawErr) < 1.35) {
          rotWrap.rotation.y += yawErr;
          holder.updateMatrixWorld(true);
        }
      }
    }

    const meta = {
      armLowerL: 0,
      armLowerR: 0,
      elbowAxisL: new THREE.Vector3(1, 0, 0),
      elbowAxisR: new THREE.Vector3(1, 0, 0),
      restContacts: []
    };

    const boneKeys = ['hips', 'spine', 'head', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR', 'armL', 'armR', 'foreArmL', 'foreArmR'];
    boneKeys.forEach(k => {
      const bone = bones[k];
      if (!bone) return;
      bones[k + 'BaseQ'] = bone.quaternion.clone();
      const pQ = new THREE.Quaternion();
      if (bone.parent) bone.parent.getWorldQuaternion(pQ);
      bones[k + 'ParentQ'] = pQ;
      bones[k + 'ParentInvQ'] = pQ.clone().invert();
    });

    if (bones.armL) {
      const pA = bones.armL.getWorldPosition(new THREE.Vector3());
      const childL = bones.foreArmL || bones.handL || bones.armL.children[0];
      if (childL) {
        const pF = childL.getWorldPosition(new THREE.Vector3());
        const vL = pF.sub(pA);
        if (vL.lengthSq() > 0.00001) {
          vL.normalize();
          const restOutL = Math.atan2(-vL.x, -vL.y);
          meta.armLowerL = Math.max(0, restOutL - 0.16);
          const eAxisL = vL.clone().cross(_animFwd);
          if (eAxisL.lengthSq() > 0.001) meta.elbowAxisL.copy(eAxisL.normalize());
        }
      }
    }

    if (bones.armR) {
      const pA = bones.armR.getWorldPosition(new THREE.Vector3());
      const childR = bones.foreArmR || bones.handR || bones.armR.children[0];
      if (childR) {
        const pF = childR.getWorldPosition(new THREE.Vector3());
        const vR = pF.sub(pA);
        if (vR.lengthSq() > 0.00001) {
          vR.normalize();
          const restOutR = Math.atan2(vR.x, -vR.y);
          meta.armLowerR = Math.max(0, restOutR - 0.16);
          const eAxisR = vR.clone().cross(_animFwd);
          if (eAxisR.lengthSq() > 0.001) meta.elbowAxisR.copy(eAxisR.normalize());
        }
      }
    }

    // Record exact rest heights for ankles AND toes so neither heel nor toe ever dips below ground!
    ['footL', 'footR', 'toeL', 'toeR'].forEach(k => {
      const bone = bones[k];
      if (!bone) return;
      const ry = rotWrap.worldToLocal(bone.getWorldPosition(new THREE.Vector3())).y;
      if (isFinite(ry)) meta.restContacts.push({ bone, restY: ry });
    });

    return meta;
  }

  function slerpBoneHolderQuat(b, key, qDelta, smooth) {
    const bone = b[key];
    const baseQ = b[key + 'BaseQ'];
    const pQ = b[key + 'ParentQ'];
    const pInvQ = b[key + 'ParentInvQ'];
    if (!bone || !baseQ || !pQ || !pInvQ) return;
    _animQTgt.copy(pInvQ).multiply(qDelta).multiply(pQ).multiply(baseQ);
    bone.quaternion.slerp(_animQTgt, smooth);
  }

  // Applies holder-space rotations in Y * X * Z order (+X Right, +Y Up, -Z Forward)
  function slerpBoneHolderAngles(b, key, rx, ry, rz, smooth) {
    if (!b[key]) return;
    _animQ1.setFromAxisAngle(_animAxisZ, rz);
    if (rx !== 0) {
      _animQ2.setFromAxisAngle(_animAxisX, rx);
      _animQ1.premultiply(_animQ2);
    }
    if (ry !== 0) {
      _animQ3.setFromAxisAngle(_animAxisY, ry);
      _animQ1.premultiply(_animQ3);
    }
    slerpBoneHolderQuat(b, key, _animQ1, smooth);
  }

  function slerpElbowBend(b, key, axis, bendRad, smooth) {
    if (!b[key]) return;
    _animQ1.setFromAxisAngle(axis, bendRad);
    slerpBoneHolderQuat(b, key, _animQ1, smooth);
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
    const isPlayerObj = (charObj === playerVisual);
    if (isPlayerObj && gs.bones && gs.bones.handR) {
      charObj.root.updateMatrixWorld(true);
      gs.bones.handR.getWorldPosition(_handWorldPos);
      charObj.glbWeaponMount.worldToLocal(_handWorldPos);
      _handWorldPos.x = Math.max(-0.55, Math.min(0.55, _handWorldPos.x));
      _handWorldPos.y = Math.max(-0.85, Math.min(0.55, _handWorldPos.y));
      _handWorldPos.z = Math.max(-0.55, Math.min(0.55, _handWorldPos.z));
      charObj.curWpnMesh.position.set(_handWorldPos.x, _handWorldPos.y + 0.03, _handWorldPos.z - 0.02);
    } else {
      // Fast zero-overhead hand attachment for bots (prevents low-end CPU hang!)
      charObj.curWpnMesh.position.set(-0.08, -0.06, 0.12);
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

    const bones = detectRigBones(inner);
    const hasProceduralHumanoidRig = !!(bones.legL && bones.legR && bones.armL && bones.armR);

    let mixer = null, idleAction = null, moveAction = null, hasRealMoveClip = false;
    // Only apply embedded idle clip if model lacks humanoid rig bones (avoids sideways combat-idle twist!)
    if (!hasProceduralHumanoidRig && gltfData.animations && gltfData.animations.length > 0) {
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

    // Add 0.035m sole clearance so shoes always sit cleanly ON TOP of ground/roads/slopes
    offsetWrap.position.set(-center.x, -trueBox.min.y + (0.035 / scale), -center.z);
    scaleWrap.scale.setScalar(scale);
    rotWrap.rotation.y = faceRotY;

    const rigMeta = calibrateRigAxes(holder, rotWrap, bones);
    return { holder, rotWrap, mixer, idleAction, moveAction, hasRealMoveClip, bones, rigMeta, currentAnim: 'idle' };
  }

  function startCharDeathAnim(charObj, forceBack = false, isPlayer = false) {
    if (!charObj) return;
    charObj.isDying = true;
    charObj.deathT = 0;
    charObj.deathFallDir = forceBack ? 1 : (Math.random() < 0.62 ? 1 : -1); // +1 = flat on back (face up), -1 = face down
    charObj.deathRoll = (Math.random() - 0.5) * 0.16;
    charObj.deathHeadYaw = (Math.random() < 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.24);
    charObj.deathImpactDone = false;
    charObj.deathFadeDone = false;
    charObj.deathIsPlayer = !!isPlayer;
    if (charObj.curWpnMesh) charObj.curWpnMesh.visible = false;
    if (charObj.backMount) charObj.backMount.visible = false;
    if (charObj.surfboard) charObj.surfboard.visible = false;
    if (charObj.chute) charObj.chute.visible = false;
    if (charObj.auraRing) charObj.auraRing.visible = false;
    if (charObj.glbState && charObj.glbState.mixer) charObj.glbState.mixer.timeScale = 0;
  }

  function resetCharDeathAnim(charObj) {
    if (!charObj) return;
    charObj.isDying = false;
    charObj.deathT = 0;
    charObj.deathImpactDone = false;
    charObj.deathFadeDone = false;
    charObj.deathIsPlayer = false;
    charObj.glbRoot.rotation.set(0, 0, 0);
    charObj.glbRoot.position.set(0, 0, 0);
    charObj.rig.rotation.set(0, 0, 0);
    charObj.rig.position.set(0, 0, 0);
    charObj.armL.rotation.set(0, 0, 0);
    charObj.armR.rotation.set(0, 0, 0);
    charObj.legL.rotation.set(0, 0, 0);
    charObj.legR.rotation.set(0, 0, 0);
    charObj.headPivot.rotation.set(0, 0, 0);
    if (charObj.curWpnMesh) charObj.curWpnMesh.visible = true;
    if (charObj.backMount) charObj.backMount.visible = true;
    if (charObj.contactShadow) {
      charObj.contactShadow.scale.set(1, 1, 1);
      charObj.contactShadow.position.set(0, 0.04, 0);
      if (charObj.contactShadow.material) charObj.contactShadow.material.opacity = 1;
    }
    if (charObj.glbState && charObj.glbState.mixer) charObj.glbState.mixer.timeScale = 1;
  }

  function setCharacterAnim(charObj, state, dt, moveSpeed = 10.6) {
    // FREE FIRE-STYLE COLLAPSE & LIE-DOWN ELIMINATION ANIMATION (Works for BOTH .GLB & Option B Rig!)
    if (charObj.isDying || state === 'dead') {
      const fallTime = 0.56;
      const p = Math.min(1, Math.max(0, (charObj.deathT || 0) / fallTime));
      const ease = 1 - Math.pow(1 - p, 2.4);
      const fDir = charObj.deathFallDir || 1;
      const fRoll = charObj.deathRoll || 0;
      const hYaw = charObj.deathHeadYaw || 0.35;
      const targetRotX = fDir * 1.50 * ease;
      const targetLiftY = (fDir > 0 ? 0.17 : 0.22) * ease;
      const targetShiftZ = fDir * 0.22 * ease;

      charObj.glbRoot.rotation.x = targetRotX;
      charObj.glbRoot.rotation.z = fRoll * ease;
      charObj.glbRoot.position.y = targetLiftY;
      charObj.glbRoot.position.z = -targetShiftZ;

      charObj.rig.rotation.x = targetRotX;
      charObj.rig.rotation.z = fRoll * ease;
      charObj.rig.position.y = targetLiftY;
      charObj.rig.position.z = -targetShiftZ;

      if (charObj.contactShadow) {
        charObj.contactShadow.scale.set(1.0 + 0.28 * ease, 1.0 + 1.05 * ease, 1);
        charObj.contactShadow.position.z = (fDir > 0 ? 0.62 : -0.62) * ease;
        if (charObj.contactShadow.material) charObj.contactShadow.material.opacity = 0.85;
      }

      // Relax Option B procedural rig limbs naturally flat onto the ground
      charObj.armL.rotation.x = (fDir > 0 ? -0.32 : 0.26) * ease;
      charObj.armL.rotation.z = 0.52 * ease;
      charObj.armR.rotation.x = (fDir > 0 ? -0.20 : 0.38) * ease;
      charObj.armR.rotation.z = -0.60 * ease;
      charObj.legL.rotation.x = (fDir > 0 ? 0.14 : -0.10) * ease;
      charObj.legL.rotation.z = 0.14 * ease;
      charObj.legR.rotation.x = (fDir > 0 ? 0.26 : -0.14) * ease;
      charObj.legR.rotation.z = -0.18 * ease;
      charObj.headPivot.rotation.y = hYaw * ease;
      charObj.headPivot.rotation.x = (fDir > 0 ? -0.18 : 0.22) * ease;

      // Relax rigged GLB bones naturally when lying flat
      if (charObj.glbState && charObj.glbState.bones) {
        const gs = charObj.glbState;
        const b = gs.bones;
        const meta = gs.rigMeta || { armLowerL: 0, armLowerR: 0, elbowAxisL: _animAxisX, elbowAxisR: _animAxisX };
        const sm = Math.min(1, Math.max(0.08, dt * 12));
        gs.holder.position.y += (0 - gs.holder.position.y) * sm;
        gs.holder.rotation.x = 0;
        gs.holder.rotation.z = 0;
        slerpBoneHolderAngles(b, 'hips', 0, 0, 0, sm);
        slerpBoneHolderAngles(b, 'spine', fDir > 0 ? 0.08 * ease : -0.06 * ease, 0, fRoll * 0.4 * ease, sm);
        slerpBoneHolderAngles(b, 'head', fDir > 0 ? -0.18 * ease : 0.22 * ease, hYaw * ease, 0, sm);
        slerpBoneHolderAngles(b, 'armL', (fDir > 0 ? 0.25 : 0.65) * ease, 0, meta.armLowerL + 0.55 * ease, sm);
        slerpBoneHolderAngles(b, 'armR', (fDir > 0 ? 0.15 : 0.72) * ease, 0, -meta.armLowerR - 0.62 * ease, sm);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.35 * ease, sm);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.45 * ease, sm);
        slerpBoneHolderAngles(b, 'legL', (fDir > 0 ? 0.12 : -0.06) * ease, 0, 0.10 * ease, sm);
        slerpBoneHolderAngles(b, 'legR', (fDir > 0 ? 0.26 : -0.10) * ease, 0, -0.14 * ease, sm);
        slerpBoneHolderAngles(b, 'shinL', -(0.18 * ease), 0, 0, sm);
        slerpBoneHolderAngles(b, 'shinR', -(0.36 * ease), 0, 0, sm);
        slerpBoneHolderAngles(b, 'footL', 0.25 * ease, 0, 0, sm);
        slerpBoneHolderAngles(b, 'footR', 0.25 * ease, 0, 0, sm);
      }
      return;
    }

    if (!charObj.glbState) return;
    const gs = charObj.glbState;
    const b = gs.bones;
    const meta = gs.rigMeta || { armLowerL: 0, armLowerR: 0, elbowAxisL: _animAxisX, elbowAxisR: _animAxisX, restContacts: [] };

    const isPlayer = (charObj === playerVisual && typeof player !== 'undefined' && player);
    const smooth = Math.min(1, dt * 14);

    // Non-player bots: calibrated legs + knees + arms + tactical crouch & jump!
    if (!isPlayer) {
      charObj.botAnimT = (charObj.botAnimT || Math.random() * 10) + dt;
      const bt = charObj.botAnimT;
      if (charObj.isJumping) {
        gs.holder.position.y = 0.04;
        gs.holder.rotation.x = 0;
        gs.holder.rotation.z = 0;
        slerpBoneHolderAngles(b, 'hips', 0, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'legL', 0.56, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'legR', 0.26, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinL', -0.96, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinR', -0.60, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'spine', -0.10, 0, 0, smooth);
      } else if (charObj.isCrouching) {
        const cSw = (state === 'move') ? Math.sin(bt * 7.5) * 0.24 : 0;
        gs.holder.position.y += (-0.30 - gs.holder.position.y) * smooth;
        gs.holder.rotation.x = 0;
        gs.holder.rotation.z = 0;
        slerpBoneHolderAngles(b, 'hips', 0, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'legL', 0.84 + cSw, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'legR', 0.84 - cSw, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinL', -1.52, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinR', -1.52, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'spine', -0.20, 0, 0, smooth);
      } else if (state === 'move') {
        const sw = Math.sin(bt * 9.5);
        const cs = Math.cos(bt * 9.5);
        gs.holder.position.y += (Math.abs(sw) * 0.04 - gs.holder.position.y) * smooth;
        gs.holder.rotation.x = 0;
        gs.holder.rotation.z = sw * 0.02;
        slerpBoneHolderAngles(b, 'hips', 0, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'legL', sw * 0.58 + 0.06, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'legR', -sw * 0.58 + 0.06, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinL', -(Math.max(0, -sw * 0.75 + cs * 0.4) * 0.95 + 0.08), 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinR', -(Math.max(0, sw * 0.75 - cs * 0.4) * 0.95 + 0.08), 0, 0, smooth);
        slerpBoneHolderAngles(b, 'spine', -0.08, 0, 0, smooth);
      } else {
        gs.holder.position.y += (Math.sin(bt * 2) * 0.01 - gs.holder.position.y) * smooth;
        gs.holder.rotation.x = 0;
        gs.holder.rotation.z = 0;
        slerpBoneHolderAngles(b, 'hips', 0, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'legL', 0, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'legR', 0, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinL', 0, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinR', 0, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'spine', 0, 0, 0, smooth);
      }
      const botGun = (charObj.equippedWeaponId && charObj.equippedWeaponId !== 'FIST');
      if (botGun) {
        slerpBoneHolderAngles(b, 'armR', 1.12, 0.18, -meta.armLowerR, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.55, smooth);
        slerpBoneHolderAngles(b, 'armL', 1.02, -0.42, meta.armLowerL, smooth);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.68, smooth);
      } else {
        slerpBoneHolderAngles(b, 'armR', 0.05, 0, -meta.armLowerR, smooth);
        slerpBoneHolderAngles(b, 'armL', 0.05, 0, meta.armLowerL, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.18, smooth);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.18, smooth);
      }
      if (charObj.backMount) {
        charObj.backMount.position.set(0, 0, 0);
        charObj.backMount.rotation.set(0, 0, 0);
      }
      updateGlbHandWeapon(charObj);
      return;
    }

    const isInAirPhase = (phase === 'SKYDIVE' || phase === 'PARACHUTE');
    const isJumping = !isInAirPhase && (!player.onGround || Math.abs(player.vy || 0) > 0.6);
    const isSitting = !isInAirPhase && (player.posture === 'crouch' || player.stance === 'crouch' || player.crouching === true);
    const isProne = !isInAirPhase && (player.posture === 'prone' || player.stance === 'prone' || player.prone === true || player.lying === true);
    const hasGun = (charObj.equippedWeaponId && charObj.equippedWeaponId !== 'FIST');
    const isPunching = !hasGun && (
      (typeof isFiring !== 'undefined' && isFiring) ||
      (typeof fireCooldown !== 'undefined' && fireCooldown > 0)
    );

    charObj.animT = (charObj.animT || Math.random() * 10) + dt;
    const t = charObj.animT;

    let targetY = 0;
    let bodySwayZ = 0;
    let useFootGroundLock = false;

    // Keep hips square to forward direction so body never twists left/right while running
    slerpBoneHolderAngles(b, 'hips', 0, 0, 0, smooth);

    if (isInAirPhase) {
      slerpBoneHolderAngles(b, 'legL', 0.22, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'legR', 0.12, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinL', -0.45, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinR', -0.32, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footL', 0.15, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footR', 0.15, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'spine', -0.08, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'head', 0.12, 0, 0, smooth);
    } else if (isProne) {
      const crawlSw = (state === 'move') ? Math.sin(t * 7) * 0.18 : 0;
      targetY = 0;
      slerpBoneHolderAngles(b, 'legL', -0.05 + crawlSw, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'legR', -0.05 - crawlSw, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinL', -0.10 - Math.max(0, crawlSw) * 0.5, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinR', -0.10 - Math.max(0, -crawlSw) * 0.5, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footL', 0.25, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footR', 0.25, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'spine', 0.16, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'head', 0.72, Math.sin(t * 0.8) * 0.10, 0, smooth);
    } else if (isJumping) {
      targetY = 0.05;
      slerpBoneHolderAngles(b, 'legL', 0.62, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'legR', 0.30, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinL', -1.05, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinR', -0.68, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footL', 0.22, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footR', 0.18, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'spine', -0.10, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'head', 0.08, 0, 0, smooth);
    } else if (isSitting) {
      // CROUCH: Real bent knees + flat feet + exact ankle+toe ground lock
      useFootGroundLock = true;
      const cRate = Math.max(5.5, (moveSpeed || 6.0) * 1.3);
      if (state === 'move') charObj.glbBob = (charObj.glbBob || 0) + dt * cRate;
      const cSw = (state === 'move') ? Math.sin(charObj.glbBob || 0) * 0.30 : 0;

      const thighL = 0.86 + cSw;
      const thighR = 0.86 - cSw;
      const kneeL = -1.58 - Math.max(0, -cSw) * 0.32;
      const kneeR = -1.58 - Math.max(0, cSw) * 0.32;

      slerpBoneHolderAngles(b, 'legL', thighL, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'legR', thighR, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinL', kneeL, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinR', kneeR, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footL', -(thighL + kneeL) * 0.88, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footR', -(thighR + kneeR) * 0.88, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'spine', -0.20, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'head', 0.18, 0, 0, smooth);
      targetY = -0.24;
    } else if (state === 'move') {
      // WALK / RUN / SPRINT: Straight torso, speed-synced stride & full ankle+toe ground clearance
      useFootGroundLock = true;
      const spd = (typeof moveSpeed === 'number' && moveSpeed > 0.1) ? moveSpeed : 10.6;
      const cycleRate = Math.max(5.5, Math.min(16.5, spd * 1.12));
      const strideAmp = Math.max(0.32, Math.min(0.80, spd * 0.060));
      charObj.glbBob = (charObj.glbBob || 0) + dt * cycleRate;
      const sw = Math.sin(charObj.glbBob);
      const cs = Math.cos(charObj.glbBob);

      const thighL = sw * strideAmp + 0.08;
      const thighR = -sw * strideAmp + 0.08;
      const kneeL = -(Math.max(0, -sw * 0.75 + cs * 0.45) * 1.12 + 0.10);
      const kneeR = -(Math.max(0, sw * 0.75 - cs * 0.45) * 1.12 + 0.10);

      slerpBoneHolderAngles(b, 'legL', thighL, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'legR', thighR, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinL', kneeL, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinR', kneeR, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footL', 0.06 * Math.max(0, sw) - 0.10 * Math.max(0, -sw), 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footR', 0.06 * Math.max(0, -sw) - 0.10 * Math.max(0, sw), 0, 0, smooth);
      // Keep spine straight forward (zero sideways twist when holding gun; subtle balance when empty-handed)
      const spineTwist = hasGun ? 0 : (-sw * 0.035);
      slerpBoneHolderAngles(b, 'spine', spd > 11.5 ? -0.15 : -0.09, spineTwist, 0, smooth);
      slerpBoneHolderAngles(b, 'head', spd > 11.5 ? 0.12 : 0.07, -spineTwist * 0.5, 0, smooth);
      targetY = Math.abs(sw) * 0.035;
    } else {
      // IDLE: Natural breathing & subtle weight shift
      useFootGroundLock = true;
      const breath = Math.sin(t * 2.2);
      const sway = Math.sin(t * 1.15);
      const lookWave = Math.max(0, Math.sin(t * 0.45)) * Math.sin(t * 1.3);
      bodySwayZ = sway * 0.010;

      slerpBoneHolderAngles(b, 'legL', 0, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'legR', 0, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinL', 0, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'shinR', 0, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footL', 0, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'footR', 0, 0, 0, smooth);
      slerpBoneHolderAngles(b, 'spine', -0.02 + breath * 0.02, sway * 0.025, 0, smooth);
      slerpBoneHolderAngles(b, 'head', breath * 0.02, lookWave * 0.22, 0, smooth);
      targetY = 0;
    }

    // REAL 3D EMOTE ANIMATIONS (Wave, Booyah, Spin, Salute, Dance, Flex, Heart, Flag!)
    if (activeEmote && !isInAirPhase && !isProne && !isSitting && state !== 'move') {
      const et = activeEmote.t;
      const eid = activeEmote.id;
      if (eid === 'wave') {
        slerpBoneHolderAngles(b, 'armR', 2.45, -0.25, -meta.armLowerR - 0.55 + Math.sin(et * 11) * 0.42, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.55 + Math.sin(et * 11) * 0.25, smooth);
        slerpBoneHolderAngles(b, 'armL', 0.08, 0, meta.armLowerL, smooth);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.22, smooth);
        slerpBoneHolderAngles(b, 'spine', 0, Math.sin(et * 5.5) * 0.08, 0, smooth);
        slerpBoneHolderAngles(b, 'head', 0.06, Math.sin(et * 5.5) * 0.14, 0, smooth);
      } else if (eid === 'booyah') {
        const hop = Math.abs(Math.sin(et * 6.5)) * 0.22;
        targetY = hop;
        slerpBoneHolderAngles(b, 'armR', 2.68 + Math.sin(et * 10) * 0.14, 0, -meta.armLowerR - 0.48, smooth);
        slerpBoneHolderAngles(b, 'armL', 2.68 - Math.sin(et * 10) * 0.14, 0, meta.armLowerL + 0.48, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.25, smooth);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.25, smooth);
        slerpBoneHolderAngles(b, 'spine', 0.10, 0, Math.sin(et * 6.5) * 0.06, smooth);
      } else if (eid === 'spin') {
        const spinP = Math.min(1, et / 1.15);
        charFacingYaw = activeEmote.baseYaw + spinP * Math.PI * 2;
        playerVisual.root.rotation.y = charFacingYaw;
        slerpBoneHolderAngles(b, 'armR', 1.45, 0, -meta.armLowerR - 1.05, smooth);
        slerpBoneHolderAngles(b, 'armL', 1.45, 0, meta.armLowerL + 1.05, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.35, smooth);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.35, smooth);
      } else if (eid === 'salute') {
        slerpBoneHolderAngles(b, 'armR', 2.05, 0.55, -meta.armLowerR - 0.30, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 1.55, smooth);
        slerpBoneHolderAngles(b, 'armL', 0.05, 0, meta.armLowerL, smooth);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.12, smooth);
        slerpBoneHolderAngles(b, 'spine', 0.04, 0, 0, smooth);
      } else if (eid === 'dance') {
        const g1 = Math.sin(et * 8.5), g2 = Math.cos(et * 8.5);
        targetY = Math.abs(g1) * 0.07;
        slerpBoneHolderAngles(b, 'hips', 0, g1 * 0.22, g2 * 0.08, smooth);
        slerpBoneHolderAngles(b, 'spine', -0.05, -g1 * 0.18, g1 * 0.09, smooth);
        slerpBoneHolderAngles(b, 'legL', Math.max(0, g1) * 0.35, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'legR', Math.max(0, -g1) * 0.35, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinL', -Math.max(0, g1) * 0.58, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'shinR', -Math.max(0, -g1) * 0.58, 0, 0, smooth);
        slerpBoneHolderAngles(b, 'armR', 1.35 + g1 * 0.55, 0.35, -meta.armLowerR - 0.45, smooth);
        slerpBoneHolderAngles(b, 'armL', 1.35 - g1 * 0.55, -0.35, meta.armLowerL + 0.45, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 1.15, smooth);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 1.15, smooth);
      } else if (eid === 'flex') {
        const pulse = Math.sin(et * 7.5) * 0.14;
        slerpBoneHolderAngles(b, 'armR', 1.52, -0.35, -meta.armLowerR - 0.95 + pulse, smooth);
        slerpBoneHolderAngles(b, 'armL', 1.52, 0.35, meta.armLowerL + 0.95 - pulse, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 1.65, smooth);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 1.65, smooth);
        slerpBoneHolderAngles(b, 'spine', 0.10, 0, 0, smooth);
      } else if (eid === 'heart') {
        const blow = Math.min(1, et / 0.85);
        slerpBoneHolderAngles(b, 'armR', 1.75 - blow * 0.35, 0.42 - blow * 0.55, -meta.armLowerR - 0.25, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 1.35 - blow * 1.10, smooth);
        slerpBoneHolderAngles(b, 'armL', 0.12, 0, meta.armLowerL, smooth);
        slerpBoneHolderAngles(b, 'head', 0.08, -0.10, 0.08, smooth);
      } else if (eid === 'flag') {
        const slam = Math.min(1, et / 0.55);
        slerpBoneHolderAngles(b, 'armR', 2.35 - slam * 1.15, 0.15, -meta.armLowerR - 0.20, smooth);
        slerpBoneHolderAngles(b, 'armL', 1.95 - slam * 0.95, -0.25, meta.armLowerL + 0.20, smooth);
        slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.55, smooth);
        slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.65, smooth);
        slerpBoneHolderAngles(b, 'spine', -0.14 * slam, 0, 0, smooth);
      }
      const yLerpE = Math.min(1, dt * 18);
      gs.holder.position.y += (targetY - gs.holder.position.y) * yLerpE;
      updateGlbHandWeapon(charObj);
      return;
    }

    // ARMS: Auto-calibrated from T-Pose / A-Pose (keeps gun-in-hand grip accurate!)
    if (isInAirPhase) {
      const airSway = Math.sin(t * 4) * 0.06;
      slerpBoneHolderAngles(b, 'armL', 0.25 + airSway, 0, Math.max(0, meta.armLowerL - 0.35), smooth);
      slerpBoneHolderAngles(b, 'armR', 0.25 - airSway, 0, -Math.max(0, meta.armLowerR - 0.35), smooth);
      slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.35, smooth);
      slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.35, smooth);
    } else if (isProne) {
      const crawlA = (state === 'move') ? Math.sin(t * 7) * 0.25 : 0;
      slerpBoneHolderAngles(b, 'armR', 1.35 + crawlA, 0.22, -meta.armLowerR, smooth);
      slerpBoneHolderAngles(b, 'armL', 1.35 - crawlA, -0.30, meta.armLowerL, smooth);
      slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.65, smooth);
      slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.65, smooth);
    } else if (hasGun) {
      const aimBob = (state === 'move') ? Math.sin(charObj.glbBob || t * 11) * 0.05 : Math.sin(t * 2.2) * 0.015;
      slerpBoneHolderAngles(b, 'armR', 1.18 + aimBob, 0.20, -meta.armLowerR, smooth);
      slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.55, smooth);
      slerpBoneHolderAngles(b, 'armL', 1.08 + aimBob, -0.45, meta.armLowerL, smooth);
      slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.72, smooth);
    } else if (isPunching) {
      const pSw = Math.sin(t * 18);
      const punchR = Math.max(0, pSw);
      const punchL = Math.max(0, -pSw);
      slerpBoneHolderAngles(b, 'armR', 1.15 + punchR * 0.45, 0.18, -meta.armLowerR, smooth);
      slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 1.25 - punchR * 1.05, smooth);
      slerpBoneHolderAngles(b, 'armL', 1.15 + punchL * 0.45, -0.18, meta.armLowerL, smooth);
      slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 1.25 - punchL * 1.05, smooth);
    } else if (state === 'move' && !isJumping) {
      const sw = Math.sin(charObj.glbBob || t * 11);
      const armAmp = isSitting ? 0.28 : 0.65;
      slerpBoneHolderAngles(b, 'armL', -sw * armAmp + 0.10, 0, meta.armLowerL, smooth);
      slerpBoneHolderAngles(b, 'armR', sw * armAmp + 0.10, 0, -meta.armLowerR, smooth);
      slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, isSitting ? 0.55 : 0.95, smooth);
      slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, isSitting ? 0.55 : 0.95, smooth);
    } else {
      const breath = Math.sin(t * 2.2);
      slerpBoneHolderAngles(b, 'armL', 0.05 + Math.sin(t * 1.4) * 0.03, 0, meta.armLowerL + breath * 0.015, smooth);
      slerpBoneHolderAngles(b, 'armR', 0.05 - Math.sin(t * 1.4) * 0.03, 0, -meta.armLowerR - breath * 0.015, smooth);
      slerpElbowBend(b, 'foreArmL', meta.elbowAxisL, 0.20, smooth);
      slerpElbowBend(b, 'foreArmR', meta.elbowAxisR, 0.20, smooth);
    }

    // Exact Ankle + Toe Foot-to-Ground Lock: neither heel nor toe ever sinks below ground!
    if (useFootGroundLock && gs.rotWrap && meta.restContacts && meta.restContacts.length > 0) {
      gs.rotWrap.updateMatrixWorld(true);
      let maxDrop = -Infinity;
      for (let ci = 0; ci < meta.restContacts.length; ci++) {
        const c = meta.restContacts[ci];
        const curY = gs.rotWrap.worldToLocal(_animFootV.setFromMatrixPosition(c.bone.matrixWorld)).y;
        if (isFinite(curY)) {
          const drop = c.restY - curY;
          if (drop > maxDrop) maxDrop = drop;
        }
      }
      if (isFinite(maxDrop)) {
        const lift = (state === 'move' && !isSitting) ? Math.abs(Math.sin(charObj.glbBob || 0)) * 0.03 : 0;
        targetY = Math.max(-0.48, Math.min(0.25, maxDrop + lift));
      }
    }

    const yLerp = targetY > gs.holder.position.y ? Math.min(1, dt * 28) : Math.min(1, dt * 18);
    gs.holder.position.y += (targetY - gs.holder.position.y) * yLerp;
    gs.holder.rotation.x += (0 - gs.holder.rotation.x) * smooth;
    gs.holder.rotation.z += (bodySwayZ - gs.holder.rotation.z) * smooth;

    // Sync back weapons directly with body posture so guns stay glued to the back in Prone, Crouch, Run & Stand!
    if (charObj.backMount) {
      if (isProne) {
        charObj.backMount.position.set(0, charObj.glbRoot.position.y + gs.holder.position.y + 0.05, 0.04);
        charObj.backMount.rotation.set(charObj.glbRoot.rotation.x + 0.04, 0, 0);
      } else if (isSitting) {
        charObj.backMount.position.set(0, gs.holder.position.y + 0.04, 0.22);
        charObj.backMount.rotation.set(-0.20, 0, 0);
      } else if (state === 'move') {
        const lean = (moveSpeed > 11.5) ? -0.14 : -0.08;
        charObj.backMount.position.set(0, gs.holder.position.y + 0.02, -lean * 0.95);
        charObj.backMount.rotation.set(lean, 0, 0);
      } else {
        charObj.backMount.position.set(0, gs.holder.position.y, 0);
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
    let hasVisibleMesh = false;
    gs.holder.traverse(o => { if (o.isMesh && o.visible) hasVisibleMesh = true; });
    if (!hasVisibleMesh) return;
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
 
    const mainM = new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.24, metalness: 0.84, envMapIntensity: 1.3 });
    const accM = new THREE.MeshStandardMaterial({ color: w.accent, roughness: 0.42, metalness: 0.38 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.88 });
    const len = weaponId === 'AWM' ? 1.16 : (weaponId === 'DEAGLE' ? 0.38 : (weaponId === 'MP40' ? 0.64 : 0.88));

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.132, len * 0.62), mainM);
    receiver.position.set(0, 0.01, -len * 0.24);
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.022, len * 0.48), darkSteel);
    topRail.position.set(0, 0.082, -len * 0.26);
    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.096, len * 0.38), accM);
    handguard.position.set(0, 0.016, -len * 0.68);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.025, len * 0.46, 10), darkSteel);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.03, -len * 0.94);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.028, 0.08, 10), darkSteel);
    muzzle.rotation.x = Math.PI / 2; muzzle.position.set(0, 0.03, -len * 1.15);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.20, 0.082), accM);
    grip.position.set(0, -0.13, -0.02); grip.rotation.x = 0.25;
    const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.055, 0.026), darkSteel);
    frontSight.position.set(0, 0.075, -len * 0.98);
    g.add(receiver, topRail, handguard, barrel, muzzle, grip, frontSight);

    if (weaponId !== 'DEAGLE') {
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.115, 0.27), accM);
      stock.position.set(0, -0.018, 0.16);
      const buttPad = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.14, 0.035), darkSteel);
      buttPad.position.set(0, -0.02, 0.30);
      const foreGrip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.11, 0.05), darkSteel);
      foreGrip.position.set(0, -0.075, -len * 0.62); foreGrip.rotation.x = 0.2;
      g.add(stock, buttPad, foreGrip);
    }
    if (weaponId !== 'M1887' && weaponId !== 'DEAGLE') {
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.21, 0.084), darkSteel);
      mag.position.set(0, -0.14, -0.32); mag.rotation.x = -0.26;
      const magTip = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.10, 0.08), darkSteel);
      magTip.position.set(0, -0.26, -0.37); magTip.rotation.x = -0.42;
      g.add(mag, magTip);
    }
    if (weaponId === 'AWM' || weaponId === 'SCAR') {
      const scLen = weaponId === 'AWM' ? 0.38 : 0.21;
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.034, scLen, 12), darkSteel);
      sc.rotation.x = Math.PI / 2; sc.position.set(0, 0.125, -0.28);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.01, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.125, -0.28 - scLen * 0.51);
      g.add(sc, lens);
    }
    // Crisp layered starburst muzzle flash
    const flash = new THREE.Group();
    const flCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const flMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
    const fl1 = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16), flMat);
    const fl2 = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.42), flMat);
    const fl3 = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.12), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    fl3.rotation.z = Math.PI / 4;
    flash.add(flCore, fl1, fl2, fl3);
    flash.position.set(0, 0.03, -len * 1.24); flash.visible = false;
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
    const contactShadow = createContactShadow(0.75);
    root.add(rig, glbRoot, contactShadow);

    // Dedicated Weapon Mount for .GLB Character (Right-Side Combat Position)
    const glbWeaponMount = new THREE.Group();
    glbWeaponMount.position.set(0.28, 1.18, -0.22);
    glbWeaponMount.visible = false;
    root.add(glbWeaponMount);

    // High-Detail Option B Tactical Procedural Character (Automatically shown when no .GLB is active!)
    const skinM   = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xe0a984 : 0xd69d79, roughness: 0.58 });
    const hairM   = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x1e2430 : 0x18181b, roughness: 0.72 });
    const helmM   = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x1e293b : 0x2f3b32, roughness: 0.42, metalness: 0.38 });
    const jacketM = isPlayer
      ? new THREE.MeshStandardMaterial({ map: TEX.jacketPlayer, roughness: 0.50, metalness: 0.12 })
      : new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.56 });
    const vestM   = new THREE.MeshStandardMaterial({ map: TEX.botVest, color: isPlayer ? 0x273244 : 0x3f473e, roughness: 0.52, metalness: 0.25 });
    const sleeveRM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xe2e8f0 : jacketColor, roughness: 0.54 });
    const sleeveLM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x1f2937 : jacketColor, roughness: 0.54 });
    const accentM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xf97316 : 0x94a3b8, roughness: 0.40, metalness: 0.35 });
    const visorM  = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xf97316 : 0x0f172a, roughness: 0.16, metalness: 0.85, emissive: isPlayer ? 0x7c2d12 : 0x000000, emissiveIntensity: 0.35 });
    const gloveM  = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.62 });
    const pantsM  = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x151b26 : 0x242830, roughness: 0.76 });
    const padM    = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.46, metalness: 0.32 });
    const bagM    = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x334155 : 0x3d4338, roughness: 0.66 });
    const shoeM   = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xf8fafc : 0x1e293b, roughness: 0.48 });
    const soleM   = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.86 });
    const eyeM    = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    // 1. Neck + Sculpted Head + Hair/Helmet + Tactical Visor Goggles
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.084, 0.16, 10), skinM);
    neck.position.set(0, 1.49, 0);

    const headPivot = new THREE.Group(); headPivot.position.set(0, 1.66, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.188, 16, 14), skinM);
    head.scale.set(0.91, 1.05, 0.95); head.castShadow = true;
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), skinM); earL.position.set(-0.168, -0.01, 0.01);
    const earR = earL.clone(); earR.position.x = 0.168;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeM); eyeL.position.set(-0.056, 0.012, -0.162);
    const eyeR = eyeL.clone(); eyeR.position.x = 0.056;
    headPivot.add(head, earL, earR, eyeL, eyeR);

    if (isPlayer) {
      // Stylish Tactical Hair + Sporty Visor Goggles
      const hairBase = new THREE.Mesh(new THREE.SphereGeometry(0.198, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairM);
      hairBase.position.set(0, 0.035, 0.018);
      const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.08, 0.24), hairM);
      hairTop.position.set(0, 0.19, -0.02); hairTop.rotation.x = -0.22;
      const goggleStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.196, 0.196, 0.036, 14, 1, true), padM);
      goggleStrap.position.set(0, 0.055, 0.005);
      const goggleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.072, 0.058), padM);
      goggleFrame.position.set(0, 0.082, -0.156);
      const goggleLens = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.048, 0.016), visorM);
      goggleLens.position.set(0, 0.082, -0.184);
      headPivot.add(hairBase, hairTop, goggleStrap, goggleFrame, goggleLens);
    } else {
      // Ballistic Tactical Helmet + Dark Visor & NVG Mount
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.214, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), helmM);
      helmet.position.set(0, 0.028, 0.01); helmet.castShadow = true;
      const nvg = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.052, 0.045), padM);
      nvg.position.set(0, 0.13, -0.17);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.064, 0.04), visorM);
      visor.position.set(0, 0.022, -0.168);
      headPivot.add(helmet, nvg, visor);
    }

    // 2. Athletic Tapered Torso + Tactical Kevlar Vest + Pouches + Belt + Level-3 Backpack
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.232, 0.176, 0.58, 14), jacketM);
    torso.scale.set(1.22, 1, 0.78); torso.position.y = 1.15; torso.castShadow = true;

    const vestFront = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.085), vestM);
    vestFront.position.set(0, 1.18, -0.155);
    const vestBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.075), vestM);
    vestBack.position.set(0, 1.18, 0.15);
    const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.06, 0.34), vestM); strapL.position.set(-0.125, 1.40, 0);
    const strapR = strapL.clone(); strapR.position.x = 0.125;
    const pouch1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.05), padM); pouch1.position.set(-0.11, 1.07, -0.205);
    const pouch2 = pouch1.clone(); pouch2.position.x = 0;
    const pouch3 = pouch1.clone(); pouch3.position.x = 0.11;

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.21, 0.075, 12), soleM);
    belt.scale.set(1.16, 1, 0.84); belt.position.y = 0.90;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.065, 0.03), accentM);
    buckle.position.set(0, 0.90, -0.175);

    // Level-3 Tactical Backpack
    const backPack = new THREE.Group();
    const bpBody = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.38, 0.14), bagM);
    bpBody.position.set(0, 1.20, 0.24); bpBody.castShadow = true;
    const bpPocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.06), padM);
    bpPocket.position.set(0, 1.12, 0.32);
    const bpStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.015), accentM);
    bpStripe.position.set(0, 1.32, 0.312);
    backPack.add(bpBody, bpPocket, bpStripe);

    const backWeaponMount = new THREE.Group();
    backWeaponMount.position.set(0.06, 1.24, 0.33);
    backWeaponMount.rotation.set(0.2, Math.PI / 2, 0.65);

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.202, 12, 10), pantsM);
    pelvis.scale.set(1.12, 0.72, 0.84); pelvis.position.y = 0.82;

    // 3. Articulated Tactical Arms (Shoulder Pauldrons, Elbow Pads, Cuffs & Gloves)
    function makeArm(side, sleeveMat) {
      const p = new THREE.Group(); p.position.set(side * 0.32, 1.37, 0);
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), padM);
      pauldron.scale.set(1.0, 0.88, 1.0); pauldron.position.set(0, 0.02, 0);
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.066, 0.31, 10), sleeveMat); up.position.y = -0.15; up.castShadow = true;
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 8), padM); elbow.position.set(0, -0.31, 0.012);
      const fo = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.050, 0.25, 10), sleeveMat); fo.position.y = -0.45;
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.052, 0.045, 8), accentM); cuff.position.y = -0.56;
      const ha = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), gloveM); ha.position.y = -0.62;
      p.add(pauldron, up, elbow, fo, cuff, ha); return p;
    }
    const armL = makeArm(-1, sleeveLM);
    const armR = makeArm(1, sleeveRM);

    const weaponMount = new THREE.Group();
    weaponMount.position.set(-0.04, -0.58, -0.06);
    weaponMount.rotation.x = -1.15;
    armR.add(weaponMount);

    // 4. Athletic Tactical Legs (Cargo Pocket, Holster, Knee Armor Pads & Combat Boots)
    function makeLeg(side) {
      const p = new THREE.Group(); p.position.set(side * 0.14, 0.83, 0);
      const th = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.084, 0.41, 10), pantsM); th.position.y = -0.21; th.castShadow = true;
      if (side > 0) {
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.095), padM);
        holster.position.set(0.092, -0.18, 0.01);
        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.096, 0.032, 10), soleM);
        strap.position.set(0, -0.18, 0);
        p.add(holster, strap);
      } else {
        const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.14, 0.11), bagM);
        cargo.position.set(-0.09, -0.21, 0);
        p.add(cargo);
      }
      const knee = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.115, 0.065), padM);
      knee.position.set(0, -0.41, -0.072);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.36, 10), pantsM); sh.position.y = -0.58;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.074, 0.065, 10), shoeM); collar.position.y = -0.73;
      const bt = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.095, 0.255), shoeM); bt.position.set(0, -0.785, -0.05);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.268), soleM); sole.position.set(0, -0.822, -0.05);
      p.add(th, knee, sh, collar, bt, sole); return p;
    }
    const legL = makeLeg(-1); const legR = makeLeg(1);
    rig.add(neck, headPivot, torso, vestFront, vestBack, strapL, strapR, pouch1, pouch2, pouch3, belt, buckle, backPack, backWeaponMount, pelvis, armL, armR, legL, legR);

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
    let headHit = null, bodyHit = null;
    if (botIndex >= 0) {
      const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
      headHit = new THREE.Mesh(new THREE.SphereGeometry(0.27, 8, 8), hitMat);
      headHit.position.set(0, 1.66, 0);
      headHit.userData = { botIndex, isHead: true };

      bodyHit = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 1.28, 8), hitMat);
      bodyHit.position.set(0, 0.86, 0);
      bodyHit.userData = { botIndex, isHead: false };

      root.add(headHit, bodyHit);
      botHitMeshes.push(headHit, bodyHit);
    }

    const obj = {
      root, rig, glbRoot, glbWeaponMount, headPivot, armL, armR, legL, legR,
      weaponMount, backWeaponMount, backPack, contactShadow, surfboard, chute, auraRing,
      headHit, bodyHit, isCrouching: false, isJumping: false,
      isDying: false, deathT: 0, deathFallDir: 1, deathRoll: 0, deathHeadYaw: 0.35,
      deathImpactDone: false, deathFadeDone: false, deathIsPlayer: false,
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
  const LOBBY_FRONT_YAW = 0.14;
  let lobbyCharYaw = LOBBY_FRONT_YAW;
  let planeCamYaw = 0.75, planeCamPitch = 0.26;
  const freeLookActive = false, freeLookYaw = 0, freeLookPitch = 0;
  let shoulderZoomEnabled = false, shoulderZoomHold = 0;
  let currentCamDist = 4.25, currentShoulderOff = 0.65;
  let isVaultOpen = false, lobbyZoomed = false;
  let gameMode = 'br'; // 'br' | 'clash' | 'training'
  let activeZipline = null, nearbyZipline = null;
  let recoilKick = 0, reloadStartTime = 0, reloadDurationMs = 1000;
  let streakCount = 0, streakTimer = 0, firstBloodAwarded = false;
  let dmgDirTimer = 0, dmgDirAngle = 0;
  let activeEmote = null; // { id, t, dur, baseYaw, fxTick }
  let emoteFlagMesh = null;
  let isHealing = false, healStartTime = 0, healDurationMs = 1800, healTick = 0;
  let glooPreviewActive = false, glooPreviewMesh = null;
  const clashBarrier = { active: false, timer: 0, cx: 0, cz: 0, radius: 9.5, mesh: null };
  const redZoneState = { active: false, x: 0, z: 0, radius: 32, timer: 0, nextSpawn: 34, bombTimer: 0 };
  const _lobbyCamTargetPos = new THREE.Vector3();
  const _lobbyCamTargetLook = new THREE.Vector3();
  const _lobbyCamCurLook = new THREE.Vector3(0, BASE_LAND_Y + 1.12, 22.8);

  let isScoped = false, isFiring = false, isReloading = false, isDiving = false;
  let autoSprint = false, isHudEditing = false, hudReturnPhase = 'LOBBY';
  let fireCooldown = 0, matchStartTime = 0, landTime = 0, pendingVictoryTimer = -1, playerDeathTimer = 0;
  let initialShopTimer = 0, zoneRadius = 255, zoneWaitTimer = 25, zoneCenterX = 0, zoneCenterZ = 0;
  let lastCompassDeg = -999, aimScanTick = 0;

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
    const prevId = loadoutState.charId;
    if (typeof THREE.GLTFLoader === 'undefined' || !entry.modelUrl) return;
    if (glbCache.chars[entry.modelUrl]) {
      loadoutState.charId = entry.id;
      saveLoadoutState();
      attachGlbToChar(playerVisual, glbCache.chars[entry.modelUrl], entry.faceRot, true);
      setVaultStatus(`${entry.name} equipped!`);
      if (isVaultOpen) renderVaultModal();
      return;
    }
    loadoutState.charId = entry.id;
    const loader = new THREE.GLTFLoader();
    loader.load(entry.modelUrl, gltf => {
      glbCache.chars[entry.modelUrl] = gltf;
      if (entry.id === 'default') glbCache.player = gltf;
      if (loadoutState.charId === entry.id) {
        saveLoadoutState();
        attachGlbToChar(playerVisual, gltf, entry.faceRot, true);
        setVaultStatus(`${entry.name} equipped!`);
        if (isVaultOpen) renderVaultModal();
      }
    }, undefined, () => {
      if (loadoutState.charId === entry.id && prevId !== entry.id) {
        loadoutState.charId = prevId;
      }
      showFeed('SKIN UNAVAILABLE');
      setVaultStatus(`${entry.name} is not available yet.`, true);
      if (isVaultOpen) renderVaultModal();
    });
  }

  function loadGunSkin(weaponId, skinId) {
    const list = GUN_SKINS[weaponId];
    if (!list) return;
    const entry = list.find(s => s.id === skinId) || list[0];
    loadoutState.gunSkins[weaponId] = entry.id;
    saveLoadoutState();

    const refreshPlayerGun = () => {
      if (isVaultOpen && phase === 'LOBBY') {
        equipVisualWeapon(playerVisual, weaponId, null);
        updateGlbHandWeapon(playerVisual);
        return;
      }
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
      setVaultStatus(`${entry.name} is not available yet.`, true);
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
  const redZoneAlert = document.getElementById('redzone-alert');
  const airdropAlert = document.getElementById('airdrop-alert');
  const btnZipline = document.getElementById('btn-zipline');
  const elStreakBanner = document.getElementById('streak-banner');
  const elLiveKillLog = document.getElementById('live-kill-log');
  const elDmgDirRing = document.getElementById('dmg-dir-ring');
  const elReloadRingSvg = document.getElementById('reload-ring-svg');
  const elReloadRingFg = document.getElementById('reload-ring-fg');
  const minimapCanvas = document.getElementById('minimap');
  const fullmapCanvas = document.getElementById('fullmap-canvas');
  minimapCanvas.width = 160; minimapCanvas.height = 160;
  fullmapCanvas.width = 420; fullmapCanvas.height = 420;
  const minimapCtx = minimapCanvas.getContext('2d');
  const fullmapCtx = fullmapCanvas.getContext('2d');

  const locationTags = INDIA_LOCATIONS.map(loc => {
    const div = document.createElement('div');
    div.className = 'map-tag-3d' + (loc.major ? ' major' : '');
    div.textContent = loc.name;
    elPlaneLabels.appendChild(div);
    return { loc, el: div };
  });

  let feedTimer = null, streakBannerTimer = null;
  function showFeed(msg) {
    killFeed.textContent = msg;
    killFeed.style.opacity = '1';
    clearTimeout(feedTimer);
    feedTimer = setTimeout(() => { killFeed.style.opacity = '0'; }, 1250);
  }

  function showStreakBanner(text) {
    if (!elStreakBanner) return;
    elStreakBanner.textContent = text;
    elStreakBanner.classList.add('show');
    SoundHooks.onStreak();
    clearTimeout(streakBannerTimer);
    streakBannerTimer = setTimeout(() => { elStreakBanner.classList.remove('show'); }, 1650);
  }

  function pushLiveKillLog(text, isPlayerEvent = false) {
    if (!elLiveKillLog) return;
    const item = document.createElement('div');
    item.className = 'kill-log-item' + (isPlayerEvent ? ' player-kill' : '');
    item.textContent = text;
    elLiveKillLog.appendChild(item);
    while (elLiveKillLog.children.length > 3) elLiveKillLog.removeChild(elLiveKillLog.firstChild);
    setTimeout(() => { if (item.parentNode) item.remove(); }, 4200);
  }

  function flashDamageDirection(attackerPos) {
    if (!elDmgDirRing || !attackerPos) return;
    const dx = attackerPos.x - player.x;
    const dz = attackerPos.z - player.z;
    const worldAngle = Math.atan2(-dx, -dz);
    let rel = yaw - worldAngle;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    dmgDirAngle = rel;
    dmgDirTimer = 0.85;
    elDmgDirRing.style.transform = `rotate(${(dmgDirAngle * 180 / Math.PI).toFixed(1)}deg)`;
    elDmgDirRing.style.opacity = '1';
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
      (document.getElementById('profile-modal') && document.getElementById('profile-modal').style.display === 'flex') ||
      (document.getElementById('spin-modal') && document.getElementById('spin-modal').style.display === 'flex') ||
      (document.getElementById('map-picker-modal') && document.getElementById('map-picker-modal').style.display === 'flex') ||
      (document.getElementById('sys-popup-modal') && document.getElementById('sys-popup-modal').style.display === 'flex') ||
      (document.getElementById('xshoot-onboarding-modal') && document.getElementById('xshoot-onboarding-modal').style.display === 'flex')
    );
  }

  let fireTouchId = null, leftFireTouchId = null, mouseFireDown = false;
  let lastTouchEventMs = 0;
  let headDragMomentum = 0;

  function stopAllFiring() {
    isFiring = false;
    fireTouchId = null;
    leftFireTouchId = null;
    mouseFireDown = false;
    fireDragUnlocked = false;
    headDragMomentum = 0;
    btnFire.classList.remove('firing');
    btnFireLeft.classList.remove('active');
  }

  const _elCompassStrip = document.getElementById('compass-strip');
  const _elCompassVal = document.getElementById('compass-val');
  function updateCompass() {
    const deg = Math.round(((-yaw * 180 / Math.PI) % 360 + 360) % 360);
    if (deg === lastCompassDeg) return;
    lastCompassDeg = deg;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const idx = Math.round(deg / 45) % 8;
    _elCompassStrip.textContent = `${dirs[(idx + 7) % 8]} | ${dirs[idx]} | ${dirs[(idx + 1) % 8]}`;
    _elCompassVal.textContent = `${deg} ${dirs[idx]}`;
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
  const HUD_STORAGE_KEY = 'xshoot_custom_hud_v4';
  const HUD_PRESETS_KEY = 'xshoot_custom_hud_presets_v1';
  const hudCustomEls = Array.from(document.querySelectorAll('.hud-customizable'));
  const elHudEditorBar = document.getElementById('hud-editor-bar');
  const heSelectedName = document.getElementById('he-selected-name');
  const heSizeSlider = document.getElementById('he-size-slider');
  const heSizeVal = document.getElementById('he-size-val');
  const heOpSlider = document.getElementById('he-op-slider');
  const heOpVal = document.getElementById('he-op-val');
  const btnHudCollapse = document.getElementById('btn-hud-collapse');
  const hudPresetBtns = Array.from(document.querySelectorAll('.he-preset-btn'));

  let activeHudPreset = '1';
  let savedHudPresets = { '1': {}, '2': {} };
  let workingHudPresets = { '1': {}, '2': {} };
  let savedHudLayout = {}, workingHudLayout = {}, selectedHudEl = null;

  function updateHudRangeFill(slider) {
    if (!slider) return;
    const min = Number(slider.min || 0), max = Number(slider.max || 100), val = Number(slider.value || 100);
    const pct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
    slider.style.background = `linear-gradient(90deg, #f59e0b 0%, #f59e0b ${pct}%, rgba(255,255,255,0.22) ${pct}%, rgba(255,255,255,0.22) 100%)`;
  }

  function loadSavedHudLayout() {
    try {
      const pRaw = localStorage.getItem(HUD_PRESETS_KEY);
      if (pRaw) {
        const parsed = JSON.parse(pRaw);
        activeHudPreset = parsed.active === '2' ? '2' : '1';
        savedHudPresets = {
          '1': (parsed.presets && parsed.presets['1']) || {},
          '2': (parsed.presets && parsed.presets['2']) || {}
        };
      } else {
        const legacy = localStorage.getItem(HUD_STORAGE_KEY);
        savedHudPresets = { '1': legacy ? JSON.parse(legacy) : {}, '2': {} };
        activeHudPreset = '1';
      }
    } catch {
      savedHudPresets = { '1': {}, '2': {} };
      activeHudPreset = '1';
    }
    savedHudLayout = savedHudPresets[activeHudPreset] || {};
    applyHudLayout(savedHudLayout);
  }

  function syncHudPresetButtons() {
    hudPresetBtns.forEach(b => b.classList.toggle('active', b.dataset.preset === activeHudPreset));
  }

  function applyHudLayout(layout) {
    hudCustomEls.forEach(el => {
      const id = el.dataset.hudId;
      const cfg = layout[id];
      if (cfg) {
        if (cfg.left !== undefined && cfg.top !== undefined) {
          el.style.left = cfg.left + '%'; el.style.top = cfg.top + '%';
          el.style.right = 'auto'; el.style.bottom = 'auto';
        } else {
          el.style.left = ''; el.style.top = ''; el.style.right = ''; el.style.bottom = '';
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
    if (!el) { heSelectedName.textContent = 'TAP BUTTON'; return; }
    el.classList.add('hud-selected');
    heSelectedName.textContent = el.dataset.hudLabel || el.dataset.hudId.toUpperCase();
    const cfg = workingHudLayout[el.dataset.hudId] || { scale: 100, opacity: 100 };
    heSizeSlider.value = cfg.scale || 100; heSizeVal.textContent = (cfg.scale || 100) + '%';
    heOpSlider.value = cfg.opacity || 100; heOpVal.textContent = (cfg.opacity || 100) + '%';
    updateHudRangeFill(heSizeSlider);
    updateHudRangeFill(heOpSlider);
  }

  function openHudEditor() {
    if (isHudEditing) return;
    stopAllFiring();
    hudReturnPhase = phase;
    isHudEditing = true;
    workingHudPresets = JSON.parse(JSON.stringify(savedHudPresets));
    workingHudLayout = workingHudPresets[activeHudPreset] || {};

    // Ensure Fire & Left Fire buttons display the bullet icon even when opened directly from Lobby!
    document.querySelectorAll('.dyn-fire-svg').forEach(svg => {
      if (!svg.innerHTML.trim()) svg.innerHTML = SVG_BULLET;
    });

    document.getElementById('settings-modal').style.display = 'none';
    elLobby.style.display = 'none';
    document.body.classList.add('hud-edit-mode');
    elHud.style.display = 'block';
    elCombatHud.style.display = 'block';
    elJoyZone.style.display = 'flex';
    elDriveHud.style.display = 'none';
    elFlightHud.style.display = 'none';
    elHudEditorBar.classList.remove('collapsed');
    elHudEditorBar.style.display = 'block';
    syncHudPresetButtons();
    applyHudLayout(workingHudLayout);
    selectHudElement(btnFire);
  }

  function closeHudEditor(saveChanges) {
    if (!isHudEditing) return;
    isHudEditing = false;
    document.body.classList.remove('hud-edit-mode');
    elHudEditorBar.style.display = 'none';
    elHudEditorBar.classList.remove('collapsed');
    hudCustomEls.forEach(item => item.classList.remove('hud-selected'));
    selectedHudEl = null;

    if (saveChanges) {
      workingHudPresets[activeHudPreset] = workingHudLayout;
      savedHudPresets = JSON.parse(JSON.stringify(workingHudPresets));
      savedHudLayout = savedHudPresets[activeHudPreset] || {};
      try {
        localStorage.setItem(HUD_PRESETS_KEY, JSON.stringify({ active: activeHudPreset, presets: savedHudPresets }));
        localStorage.setItem(HUD_STORAGE_KEY, JSON.stringify(savedHudLayout));
      } catch {}
    } else {
      savedHudLayout = savedHudPresets[activeHudPreset] || {};
    }
    applyHudLayout(savedHudLayout);

    if (hudReturnPhase === 'LOBBY') {
      elHud.style.display = 'none'; elCombatHud.style.display = 'none'; elJoyZone.style.display = 'none';
      elLobby.style.display = 'block';
    } else {
      setPhaseUI(hudReturnPhase);
      if (saveChanges) showFeed(`HUD PRESET ${activeHudPreset} SAVED`);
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
    updateHudRangeFill(heSizeSlider);
    if (!selectedHudEl) return;
    const val = Number(heSizeSlider.value); heSizeVal.textContent = val + '%';
    const id = selectedHudEl.dataset.hudId;
    if (!workingHudLayout[id]) workingHudLayout[id] = { scale: 100, opacity: 100 };
    workingHudLayout[id].scale = val;
    selectedHudEl.style.transform = `scale(${val / 100})`;
  });
  heOpSlider.addEventListener('input', () => {
    updateHudRangeFill(heOpSlider);
    if (!selectedHudEl) return;
    const val = Number(heOpSlider.value); heOpVal.textContent = val + '%';
    const id = selectedHudEl.dataset.hudId;
    if (!workingHudLayout[id]) workingHudLayout[id] = { scale: 100, opacity: 100 };
    workingHudLayout[id].opacity = val;
    selectedHudEl.style.opacity = String(val / 100);
  });

  hudPresetBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const targetPreset = btn.dataset.preset === '2' ? '2' : '1';
      if (targetPreset === activeHudPreset) return;
      workingHudPresets[activeHudPreset] = workingHudLayout;
      activeHudPreset = targetPreset;
      workingHudLayout = workingHudPresets[activeHudPreset] || {};
      SoundHooks.onClick();
      syncHudPresetButtons();
      applyHudLayout(workingHudLayout);
      selectHudElement(selectedHudEl || btnFire);
    });
  });

  if (btnHudCollapse) {
    btnHudCollapse.addEventListener('click', e => {
      e.stopPropagation();
      SoundHooks.onClick();
      elHudEditorBar.classList.toggle('collapsed');
    });
  }

  document.getElementById('btn-hud-reset').addEventListener('click', () => {
    SoundHooks.onClick();
    workingHudLayout = {};
    workingHudPresets[activeHudPreset] = workingHudLayout;
    applyHudLayout(workingHudLayout);
    if (selectedHudEl) selectHudElement(selectedHudEl);
  });
  document.getElementById('btn-hud-cancel').addEventListener('click', () => { SoundHooks.onClick(); closeHudEditor(false); });
  document.getElementById('btn-hud-save').addEventListener('click', () => { SoundHooks.onBuy(); closeHudEditor(true); });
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
    if (emoteFlagMesh) { scene.remove(emoteFlagMesh); emoteFlagMesh = null; }
    activeEmote = null;
    if (glooPreviewMesh) { glooPreviewMesh.visible = false; }
    glooPreviewActive = false;
    clearClashBarrier();
    cancelHeal();
    pendingVictoryTimer = -1;
    playerDeathTimer = 0;
  }

  function spawnLoot(type, x, z, extra = {}) {
    const gy = getSupportHeight(x, z, BASE_LAND_Y + 6);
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

  function isInsideBuildingFootprint(x, z, pad = 1.0) {
    for (let i = 0; i < wallColliders.length; i++) {
      const o = wallColliders[i];
      if (x >= o.minX - pad && x <= o.maxX + pad && z >= o.minZ - pad && z <= o.maxZ + pad) return true;
    }
    return false;
  }

  function stepAvoidWalls(ent, stepX, stepZ) {
    const oldX = ent.x, oldZ = ent.z;
    const dist = Math.hypot(stepX, stepZ);
    const steps = Math.max(1, Math.ceil(dist / 0.28));
    let hitAny = false;
    for (let s = 0; s < steps; s++) {
      const prevX = ent.x, prevZ = ent.z;
      ent.x += stepX / steps;
      ent.z += stepZ / steps;
      if (resolveWalls(ent)) {
        hitAny = true;
        // Guard against thin-wall tunneling: if pushed far across a wall, revert step
        if (Math.hypot(ent.x - prevX, ent.z - prevZ) > 0.65) {
          ent.x = prevX; ent.z = prevZ;
        }
      }
    }
    if (Math.hypot(ent.x - oldX, ent.z - oldZ) < dist * 0.25 && dist > 0.02) hitAny = true;
    return hitAny;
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

  function getBotDiffConfig() {
    if (settings.botDifficulty === 'easy') {
      return {
        maxHp: 115, glooCount: 1, medkits: 1, glooChance: 0.48, glooHp: 200,
        acc: 0.21, dmgMin: 5, dmgSpan: 3, burstMin: 2, burstMax: 2,
        cdMin: 1.50, cdSpan: 0.85, maxShooters: 2,
        hideMin: 0.95, hideSpan: 0.75, peekDur: 1.05, jumpChance: 0.18
      };
    }
    if (settings.botDifficulty === 'hard') {
      return {
        maxHp: 175, glooCount: 3, medkits: 2, glooChance: 0.94, glooHp: 320,
        acc: 0.36, dmgMin: 8, dmgSpan: 5, burstMin: 3, burstMax: 4,
        cdMin: 0.82, cdSpan: 0.52, maxShooters: 3,
        hideMin: 0.52, hideSpan: 0.52, peekDur: 0.85, jumpChance: 0.50
      };
    }
    return {
      maxHp: 145, glooCount: 2, medkits: 2, glooChance: 0.78, glooHp: 260,
      acc: 0.29, dmgMin: 6, dmgSpan: 4, burstMin: 2, burstMax: 3,
      cdMin: 1.12, cdSpan: 0.68, maxShooters: 2,
      hideMin: 0.72, hideSpan: 0.68, peekDur: 0.95, jumpChance: 0.32
    };
  }

  let _sharedGlooGeo = null;
  let _sharedBotGlooMat = null;
  function getSharedGlooGeo() {
    if (_sharedGlooGeo) return _sharedGlooGeo;
    const geo = new THREE.CylinderGeometry(2.6, 2.75, 2.75, 14, 3, true, Math.PI * 0.72, Math.PI * 0.56);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const n = (Math.sin(pos.getX(i) * 3.2) + Math.cos(pos.getY(i) * 4.5)) * 0.12;
      pos.setX(i, pos.getX(i) + n);
    }
    geo.computeVertexNormals();
    _sharedGlooGeo = geo;
    return _sharedGlooGeo;
  }

  function removeGlooWall(gw, shatterFx = false) {
    if (!gw || gw.removed) return;
    gw.removed = true;
    if (shatterFx && gw.mesh) {
      const p = new THREE.Vector3(gw.cx || gw.mesh.position.x, (gw.cy || gw.mesh.position.y) + 1.0, gw.cz || gw.mesh.position.z);
      for (let k = 0; k < 8; k++) {
        spawnParticle(p.clone(), new THREE.Vector3((Math.random() - 0.5) * 9, 2 + Math.random() * 5, (Math.random() - 0.5) * 9), gw.isBot ? 0x38bdf8 : 0xe0f2fe, 0.22, 0.36);
      }
    }
    scene.remove(gw.mesh);
    const si = shootObstacles.indexOf(gw.mesh); if (si >= 0) shootObstacles.splice(si, 1);
    const ci = wallColliders.indexOf(gw.collider); if (ci >= 0) wallColliders.splice(ci, 1);
    const cami = cameraObstacles.indexOf(gw.mesh); if (cami >= 0) cameraObstacles.splice(cami, 1);
    const gi = glooWalls.indexOf(gw); if (gi >= 0) glooWalls.splice(gi, 1);
  }

  function deployGlooWall() {
    if (phase !== 'PLAYING' || activeVehicle || isHudEditing) return;
    if (player.glooWalls <= 0) { showFeed('NO GLOO WALL'); return; }
    player.glooWalls--; SoundHooks.onGloo();
    charFacingYaw = yaw;

    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const gx = player.x + fx * 3.0, gz = player.z + fz * 3.0;
    const gy = getSupportHeight(gx, gz, player.y + 0.5);

    const mesh = new THREE.Mesh(
      getSharedGlooGeo(),
      new THREE.MeshStandardMaterial({ map: getActiveGlooTexture(), roughness: 0.58, side: THREE.DoubleSide })
    );
    mesh.position.set(player.x + fx * 0.65, gy + 1.38, player.z + fz * 0.65);
    mesh.rotation.y = yaw; mesh.castShadow = !isLowEndDevice; mesh.receiveShadow = true;
    scene.add(mesh);

    const collider = { minX: gx - 1.45, maxX: gx + 1.45, minZ: gz - 1.45, maxZ: gz + 1.45, maxY: gy + 2.8 };
    wallColliders.push(collider); shootObstacles.push(mesh); cameraObstacles.push(mesh);
    const gw = { mesh, collider, hp: 420, isBot: false, life: 9999, cx: gx, cy: gy, cz: gz, removed: false };
    mesh.userData.glooWall = gw; glooWalls.push(gw);
    // Free Fire placement dust puff around Gloo Wall base!
    for (let k = 0; k < 6; k++) {
      spawnParticle(
        new THREE.Vector3(gx + (Math.random() - 0.5) * 2.2, gy + 0.25, gz + (Math.random() - 0.5) * 2.2),
        new THREE.Vector3((Math.random() - 0.5) * 3.5, 1.4 + Math.random() * 1.4, (Math.random() - 0.5) * 3.5),
        0xe0f2fe, 0.22, 0.35
      );
    }
    showFeed('GLOO DEPLOYED'); updateHUD();
  }

  function updateGlooPreviewMesh() {
    if (!glooPreviewActive || phase !== 'PLAYING' || activeVehicle || player.glooWalls <= 0) {
      if (glooPreviewMesh) glooPreviewMesh.visible = false;
      return;
    }
    if (!glooPreviewMesh) {
      glooPreviewMesh = new THREE.Mesh(
        getSharedGlooGeo(),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
      );
      scene.add(glooPreviewMesh);
    }
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const gx = player.x + fx * 3.0, gz = player.z + fz * 3.0;
    const gy = getSupportHeight(gx, gz, player.y + 0.5);
    glooPreviewMesh.position.set(player.x + fx * 0.65, gy + 1.38, player.z + fz * 0.65);
    glooPreviewMesh.rotation.y = yaw;
    glooPreviewMesh.visible = true;
  }

  function deployBotGlooWall(bot, targetX, targetZ) {
    if (!bot || !bot.alive || bot.glooWalls <= 0 || bot.glooCd > 0) return false;
    const dx = targetX - bot.x, dz = targetZ - bot.z;
    const d = Math.hypot(dx, dz);
    if (d < 3.4) return false;

    // Cap total active bot gloo walls to 10 so low-end devices stay locked at 60 FPS!
    const botWalls = glooWalls.filter(w => w.isBot && !w.removed);
    if (botWalls.length >= 10) removeGlooWall(botWalls[0], false);

    const fx = dx / d, fz = dz / d;
    const faceYaw = Math.atan2(-fx, -fz);
    const gx = bot.x + fx * 2.55, gz = bot.z + fz * 2.55;
    const gy = getSupportHeight(gx, gz, bot.y + 0.6);

    if (!_sharedBotGlooMat) {
      _sharedBotGlooMat = new THREE.MeshStandardMaterial({
        map: TEX.glooIce, color: 0xbae6fd, roughness: 0.52, side: THREE.DoubleSide
      });
    }
    const mesh = new THREE.Mesh(getSharedGlooGeo(), _sharedBotGlooMat);
    mesh.position.set(bot.x + fx * 0.20, gy + 1.38, bot.z + fz * 0.20);
    mesh.rotation.y = faceYaw;
    mesh.castShadow = !isLowEndDevice;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const cfg = getBotDiffConfig();
    const collider = { minX: gx - 1.45, maxX: gx + 1.45, minZ: gz - 1.45, maxZ: gz + 1.45, maxY: gy + 2.8 };
    wallColliders.push(collider); shootObstacles.push(mesh); cameraObstacles.push(mesh);
    const gw = { mesh, collider, hp: cfg.glooHp, isBot: true, life: 24, cx: gx, cy: gy, cz: gz, removed: false };
    mesh.userData.glooWall = gw; glooWalls.push(gw);

    bot.glooWalls--;
    bot.glooCd = 6.2;
    bot.coverWall = gw;
    // Tuck cover position tightly behind the freshly placed Gloo Wall (away from player!)
    bot.coverX = gx - fx * 2.25;
    bot.coverZ = gz - fz * 2.25;
    bot.peekDir = Math.random() < 0.5 ? 1 : -1;
    if (d < 48) SoundHooks.onGloo();
    return true;
  }

  function findNearbyCoverForBot(bot, threatX, threatZ) {
    let best = null, bestScore = Infinity;
    for (let i = 0; i < wallColliders.length; i++) {
      const o = wallColliders[i];
      if (o.maxY !== undefined && o.maxY < bot.y + 1.65) continue;
      const ox = (o.minX + o.maxX) * 0.5;
      const oz = (o.minZ + o.maxZ) * 0.5;
      const hw = (o.maxX - o.minX) * 0.5;
      const hd = (o.maxZ - o.minZ) * 0.5;
      if (hw < 0.7 && hd < 0.7) continue; // Ignore skinny poles/trees
      if (hw > 22 || hd > 22) continue;   // Ignore giant terrain slabs
      const dBot = Math.hypot(ox - bot.x, oz - bot.z);
      if (dBot > 24 || dBot < 1.2) continue;

      // Stand on the FAR side of the cover opposite the player!
      const tx = ox - threatX, tz = oz - threatZ;
      const td = Math.hypot(tx, tz) || 1;
      const ux = tx / td, uz = tz / td;
      const pad = Math.abs(ux) * hw + Math.abs(uz) * hd + 1.15;
      const cx = ox + ux * pad;
      const cz = oz + uz * pad;
      if (Math.hypot(cx - zoneCenterX, cz - zoneCenterZ) > Math.max(10, zoneRadius - 6)) continue;
      if (isInsideBuildingFootprint(cx, cz, 0.35)) continue;

      const score = Math.hypot(cx - bot.x, cz - bot.z);
      if (score < bestScore) {
        bestScore = score;
        best = { x: cx, z: cz };
      }
    }
    return best;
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
    for (let gi = glooWalls.length - 1; gi >= 0; gi--) {
      const gw = glooWalls[gi];
      const dg = Math.hypot((gw.cx || gw.mesh.position.x) - pos.x, (gw.cz || gw.mesh.position.z) - pos.z);
      if (dg < 9.5) {
        gw.hp -= 240;
        if (gw.hp <= 0) removeGlooWall(gw, true);
      }
    }
    bots.forEach(b => {
      if (!b.alive) return;
      const d = Math.hypot(b.x - pos.x, b.z - pos.z);
      if (d < 11) damageBot(b, Math.max(30, (1 - d / 11) * 170), false, new THREE.Vector3(b.x, b.y + 1.5, b.z));
    });
    const dp = Math.hypot(player.x - pos.x, player.z - pos.z);
    if (dp < 8) damagePlayer((1 - dp / 8) * 70, 'GRENADE', pos);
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
    cancelReload(); isScoped = false;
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

  let _reloadTimeout = null;
  function cancelReload() {
    isReloading = false;
    clearTimeout(_reloadTimeout);
    if (elReloadRingSvg) elReloadRingSvg.classList.remove('active');
    if (elReloadRingFg) elReloadRingFg.style.strokeDashoffset = '113.1';
  }

  function reloadWeapon() {
    if (isHudEditing) return;
    const cur = getActiveSlotObj();
    if (cur.id === 'FIST') return;
    const w = WEAPONS[cur.id];
    if (isReloading) return;
    if (cur.ammo >= w.mag) { showFeed('AMMO FULL'); return; }
    if (gameMode !== 'training' && cur.reserve <= 0) { showFeed('NO AMMO'); return; }
    isReloading = true;
    reloadStartTime = performance.now();
    reloadDurationMs = 1000;
    if (elReloadRingSvg) elReloadRingSvg.classList.add('active');
    SoundHooks.onReload(); updateHUD();
    clearTimeout(_reloadTimeout);
    _reloadTimeout = setTimeout(() => {
      if (phase !== 'PLAYING') { cancelReload(); return; }
      if (gameMode === 'training') {
        cur.ammo = w.mag;
        cur.reserve = Math.max(cur.reserve, w.mag * 6);
      } else {
        const take = Math.min(w.mag - cur.ammo, cur.reserve);
        cur.ammo += take; cur.reserve -= take;
      }
      cancelReload();
      updateHUD();
    }, reloadDurationMs);
  }

  function cancelHeal() {
    if (!isHealing) return;
    isHealing = false;
    if (elReloadRingSvg) {
      elReloadRingSvg.classList.remove('healing');
      if (!isReloading) elReloadRingSvg.classList.remove('active');
    }
    const ht = document.getElementById('heal-ring-txt');
    if (ht) ht.style.display = 'none';
  }

  function useMedkit() {
    if (phase !== 'PLAYING' || isHudEditing) return;
    if (isHealing) return;
    if (player.medkits <= 0) { showFeed('NO MEDKIT'); return; }
    if (player.hp >= player.maxHp) { showFeed('HP FULL'); return; }
    cancelReload();
    isHealing = true;
    healStartTime = performance.now();
    healDurationMs = 1800;
    healTick = 0;
    if (elReloadRingSvg) elReloadRingSvg.classList.add('active', 'healing');
    const ht = document.getElementById('heal-ring-txt');
    if (ht) { ht.style.display = 'block'; ht.textContent = 'HEALING 1.8s'; }
    SoundHooks.onClick();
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
    if (isScoped) return curW.sniper ? 0 : 0.38;
    return currentShoulderOff;
  }

  function getCameraEyeHeight() {
    return player.posture === 'prone' ? 0.65 : (player.posture === 'crouch' ? 1.32 : 1.78);
  }

  // Exact Parallax-Free Aim Angles from Camera Sightline Pivot -> Enemy Chest or Head (Crouch & Jump Aware!)
  function getExactCameraAimAngles(bot, targetHeightOffset = 1.20) {
    const shoulder = getCameraShoulderOffset();
    const eyeY = player.y + getCameraEyeHeight();
    const crouchDrop = bot.isCrouching ? 0.36 : 0;
    const jumpLift = bot.jumpOffset || 0;
    let testYaw = yaw;
    let targetYaw = yaw, targetPitch = pitch;

    for (let k = 0; k < 2; k++) {
      const px = player.x + Math.cos(testYaw) * shoulder;
      const pz = player.z - Math.sin(testYaw) * shoulder;
      const dx = bot.x - px, dz = bot.z - pz;
      const distH = Math.hypot(dx, dz) || 1;
      targetYaw = Math.atan2(-dx, -dz);
      targetPitch = Math.atan2((bot.y + jumpLift + targetHeightOffset - crouchDrop) - eyeY, distH);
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
      const aimY = b.y + (b.jumpOffset || 0) + (b.isCrouching ? 0.88 : 1.25);
      const chest = new THREE.Vector3(b.x, aimY, b.z);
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
    const chestH = bot.isCrouching ? 0.86 : 1.20;
    const headH  = bot.isCrouching ? 1.26 : 1.66;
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
    return (bot.jumpOffset || 0) + (wantHead ? headH : chestH);
  }

  function respawnTrainingBot(bot) {
    setTimeout(() => {
      if (phase !== 'PLAYING' || gameMode !== 'training') return;
      const mz = getActiveMapZone();
      let bx = mz.cx, bz = mz.cz;
      for (let t = 0; t < 20; t++) {
        const a = Math.random() * Math.PI * 2;
        const r = 16 + Math.random() * 26;
        bx = mz.cx + Math.cos(a) * r; bz = mz.cz + Math.sin(a) * r;
        if (!isInsideBuildingFootprint(bx, bz, 1.8)) break;
      }
      const cfg = getBotDiffConfig();
      bot.x = bx; bot.z = bz;
      bot.y = getSupportHeight(bx, bz, BASE_LAND_Y + 2);
      bot.hp = cfg.maxHp; bot.maxHp = cfg.maxHp; bot.alive = true;
      bot.glooWalls = cfg.glooCount; bot.medkits = cfg.medkits;
      bot.glooCd = 0; bot.aiState = 'ENGAGE'; bot.stateTimer = 0;
      bot.coverWall = null; bot.isCrouching = false; bot.jumpOffset = 0; bot.vy = 0;
      bot.dying = false; bot.deathT = 0;
      bot.burstLeft = 0; bot.burstCd = 0;
      resetCharDeathAnim(bot.visual);
      bot.visual.root.position.set(bot.x, bot.y, bot.z);
      bot.visual.root.visible = true;
      updateHUD();
    }, 2800);
  }

  function triggerBotDeath(bot, isHead = false, isPlayerKiller = false, killerName = null) {
    if (!bot || !bot.alive) return;
    bot.alive = false;
    bot.dying = true;
    bot.deathT = 0;
    bot.isCrouching = false;
    startCharDeathAnim(bot.visual, !!isHead, false);
    bot.visual.root.visible = true;
    if (lockedTargetBot === bot) lockedTargetBot = null;

    // Place loot deathbox slightly beside the fallen body so the lying animation stays clearly visible!
    const ry = bot.visual.root.rotation.y || 0;
    const sideX = Math.cos(ry) * 0.95;
    const sideZ = -Math.sin(ry) * 0.95;
    spawnLoot('deathbox', bot.x + sideX, bot.z + sideZ, { weaponId: bot.weaponId, ammo: 45, medkits: 1, gloo: 2, coins: 150 });

    if (isPlayerKiller) {
      player.kills++; player.coins += 200;
      streakCount = (streakTimer > 0) ? (streakCount + 1) : 1;
      streakTimer = 7.5;
      if (!firstBloodAwarded) {
        firstBloodAwarded = true;
        showStreakBanner(isHead ? 'FIRST BLOOD • HEADSHOT!' : 'FIRST BLOOD!');
      } else if (streakCount === 2) {
        showStreakBanner('DOUBLE KILL!');
      } else if (streakCount === 3) {
        showStreakBanner('TRIPLE KILL!');
      } else if (streakCount === 4) {
        showStreakBanner('MEGA KILL!');
      } else if (streakCount >= 5) {
        showStreakBanner('UNSTOPPABLE!');
      } else if (isHead) {
        showStreakBanner('HEADSHOT!');
      }
      showFeed(isHead ? 'HEADSHOT KILL +200' : 'KILL +200');
      pushLiveKillLog(`${profileState.name} ${isHead ? '[HS]' : '->'} ${bot.name}`, true);
    } else if (killerName === 'ZONE') {
      pushLiveKillLog(`${bot.name} lost to ZONE`, false);
    } else {
      pushLiveKillLog(`${killerName || 'ENEMY'} -> ${bot.name}`, false);
    }

    updateHUD();
    if (gameMode === 'training') {
      respawnTrainingBot(bot);
    } else if (bots.every(b => !b.alive) && pendingVictoryTimer < 0 && phase === 'PLAYING') {
      // Wait briefly so player watches the final enemy collapse & lie flat before BOOYAH!
      pendingVictoryTimer = 1.45;
    }
  }

  function updateDyingBot(b, dt) {
    b.deathT = (b.deathT || 0) + dt;
    b.visual.deathT = b.deathT;
    b.visual.root.visible = true;
    b.visual.root.position.set(b.x, b.y, b.z);
    setCharacterAnim(b.visual, 'dead', dt, 0);

    // Subtle ground dust puff when body lands flat on the ground
    if (!b.visual.deathImpactDone && b.deathT >= 0.42) {
      b.visual.deathImpactDone = true;
      const fDir = b.visual.deathFallDir || 1;
      const ry = b.visual.root.rotation.y || 0;
      const ix = b.x + Math.sin(ry) * fDir * 0.85;
      const iz = b.z + Math.cos(ry) * fDir * 0.85;
      for (let k = 0; k < 5; k++) {
        spawnParticle(
          new THREE.Vector3(ix + (Math.random() - 0.5) * 0.6, b.y + 0.16, iz + (Math.random() - 0.5) * 0.6),
          new THREE.Vector3((Math.random() - 0.5) * 2.4, 0.8 + Math.random() * 1.1, (Math.random() - 0.5) * 2.4),
          0xd6d3d1, 0.16, 0.42
        );
      }
    }

    // Soft digital elimination sparks before despawning
    if (!b.visual.deathFadeDone && b.deathT >= 2.75) {
      b.visual.deathFadeDone = true;
      for (let k = 0; k < 7; k++) {
        spawnParticle(
          new THREE.Vector3(b.x + (Math.random() - 0.5) * 0.9, b.y + 0.22, b.z + (Math.random() - 0.5) * 0.9),
          new THREE.Vector3((Math.random() - 0.5) * 1.5, 2.0 + Math.random() * 1.8, (Math.random() - 0.5) * 1.5),
          0x38bdf8, 0.12, 0.48
        );
      }
    }

    if (b.deathT >= 3.15) {
      b.dying = false;
      b.visual.root.visible = false;
    }
  }

  function damageBot(bot, dmg, isHead, hitPos, killerName = null) {
    if (!bot.alive) return;
    const isPlayerKiller = !killerName;
    bot.hp -= dmg;
    if (isPlayerKiller) {
      player.totalDamage += Math.round(dmg);
      player.totalHits++;
      if (isHead) player.headshots++;
      SoundHooks.onHit(isHead);
      spawnDmgPop(hitPos, dmg, isHead);
      if (isHead) { crosshair.classList.add('headshot'); setTimeout(() => crosshair.classList.remove('headshot'), 160); }
    }
    if (bot.hp <= 0) {
      triggerBotDeath(bot, isHead, isPlayerKiller, killerName);
    } else if (isPlayerKiller && phase === 'PLAYING') {
      // REAL-PLAYER SURVIVAL REFLEX: Instant Gloo Wall, Duck to Cover, or Evasive Jump!
      const cfg = getBotDiffConfig();
      const dpHit = Math.hypot(player.x - bot.x, player.z - bot.z);
      bot.lastHitTime = performance.now();

      const lowHp = bot.hp < (bot.maxHp || 140) * 0.55;
      const shouldGloo = bot.glooWalls > 0 && bot.glooCd <= 0 && dpHit < 68 &&
        (isHead || lowHp || bot.aiState === 'ENGAGE' || bot.aiState === 'PATROL' || bot.aiState === 'FLANK') &&
        (Math.random() < (isHead || lowHp ? Math.min(0.98, cfg.glooChance + 0.15) : cfg.glooChance));

      if (shouldGloo && deployBotGlooWall(bot, player.x, player.z)) {
        if (bot.hp < (bot.maxHp || 140) * 0.48 && bot.medkits > 0) {
          bot.aiState = 'HEAL';
          bot.stateTimer = 2.4;
          bot.healTick = 0.25;
        } else {
          bot.aiState = 'HIDE';
          bot.stateTimer = cfg.hideMin + Math.random() * cfg.hideSpan;
        }
        bot.burstLeft = 0;
      } else if (bot.aiState === 'PEEK_SHOOT') {
        // Got tagged while peeking -> immediately duck back behind cover!
        bot.aiState = (bot.hp < (bot.maxHp || 140) * 0.48 && bot.medkits > 0) ? 'HEAL' : 'HIDE';
        bot.stateTimer = bot.aiState === 'HEAL' ? 2.4 : (cfg.hideMin + Math.random() * cfg.hideSpan);
        bot.peekDir = -(bot.peekDir || 1);
        bot.burstLeft = 0;
      } else if (bot.aiState !== 'HIDE' && bot.aiState !== 'HEAL' && bot.aiState !== 'SEEK_COVER') {
        const cov = findNearbyCoverForBot(bot, player.x, player.z);
        if (cov) {
          bot.coverX = cov.x; bot.coverZ = cov.z;
          bot.coverWall = null;
          bot.aiState = 'SEEK_COVER';
          bot.stateTimer = 2.6;
        } else {
          // Open field under fire -> evasive jump + rapid flank strafe!
          if ((bot.jumpOffset || 0) <= 0.01 && (bot.jumpCd || 0) <= 0 && Math.random() < cfg.jumpChance + 0.25) {
            bot.vy = 7.6;
            bot.jumpCd = 2.4;
          }
          bot.strafeDir = -(bot.strafeDir || 1);
          bot.aiState = 'FLANK';
          bot.stateTimer = 1.8;
        }
      }
    }
  }

  function damagePlayer(rawDmg, attacker = 'BOT', attackerPos = null) {
    if (phase !== 'PLAYING' || isHudEditing) return;
    if (gameMode === 'training') {
      if (attackerPos) flashDamageDirection(attackerPos);
      damageFlash.style.opacity = '0.6';
      setTimeout(() => { damageFlash.style.opacity = '0'; }, 120);
      return;
    }
    if ((performance.now() - landTime) < 5000 && attacker !== 'ZONE' && attacker !== 'RED ZONE') return;
    const red = 1 - (player.vestLv * 0.14);
    player.hp -= rawDmg * red;
    damageFlash.style.opacity = '1';
    setTimeout(() => { damageFlash.style.opacity = '0'; }, 140);
    if (attackerPos) flashDamageDirection(attackerPos);
    if (player.hp <= 0) {
      player.hp = 0;
      player.killedBy = attacker;
      updateHUD();
      stopAllFiring();
      cancelReload();
      cancelHeal();
      stopActiveEmote();
      isScoped = false;
      sniperScope.style.display = 'none';
      elCombatHud.style.display = 'none';
      elDriveHud.style.display = 'none';
      elWeaponPanel.style.display = 'none';
      elJoyZone.style.display = 'none';
      elCamZone.style.display = 'none';
      document.getElementById('shop-modal').style.display = 'none';
      document.getElementById('bag-modal').style.display = 'none';
      document.getElementById('fullmap-modal').style.display = 'none';
      const ep = document.getElementById('emote-popup'); if (ep) ep.style.display = 'none';
      if (activeVehicle) {
        player.x = activeVehicle.x + Math.cos(activeVehicle.yaw) * 2.2;
        player.z = activeVehicle.z - Math.sin(activeVehicle.yaw) * 2.2;
        player.y = getSupportHeight(player.x, player.z, player.y + 0.5);
        activeVehicle.speed = 0;
        activeVehicle = null;
      }
      playerVisual.root.visible = true;
      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = charFacingYaw;
      startCharDeathAnim(playerVisual, true, true);
      pendingVictoryTimer = -1;
      playerDeathTimer = 0;
      phase = 'DYING';
    }
    else updateHUD();
  }

  function playerShoot() {
    if (phase !== 'PLAYING' || activeVehicle || isReloading || isHudEditing || isAnyModalOpen()) return;
    if (clashBarrier.active) { showFeed('WAIT FOR BARRIER'); return; }
    if (isHealing) cancelHeal();
    if (activeEmote) stopActiveEmote();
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
    recoilKick = Math.min(0.032, recoilKick + (w.sniper ? 0.026 : (w.pellets > 1 ? 0.022 : 0.0085)));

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
          spawnParticle(h.point, new THREE.Vector3(0, 1.8, 0), 0xbae6fd, 0.14, 0.24);
          if (gw.hp <= 0) {
            removeGlooWall(gw, true);
            SoundHooks.onGloo();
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
  function positionLobbyAtSelectedZone(snapCamera = false) {
    const mz = getActiveMapZone();
    const [lx, lz] = mz.lobbyPos || [0, 32.5];
    player.x = lx;
    player.z = lz;
    player.y = getSupportHeight(lx, lz, BASE_LAND_Y + 4);
    lobbyCharYaw = mz.lobbyYaw !== undefined ? mz.lobbyYaw : LOBBY_FRONT_YAW;
    playerVisual.root.position.set(player.x, player.y, player.z);
    playerVisual.root.rotation.y = lobbyCharYaw;

    // Move floating golden embers around the character at this map location!
    const ep = lobbyEmberGeo.attributes.position;
    for (let i = 0; i < lobbyEmberCount; i++) {
      const a = (i / lobbyEmberCount) * Math.PI * 2 + (i % 3) * 0.4;
      const r = 0.75 + (i % 5) * 0.45;
      ep.setXYZ(i, player.x + Math.cos(a) * r, player.y + ((i * 0.37) % 2.6), player.z + Math.sin(a) * r);
    }
    ep.needsUpdate = true;

    if (snapCamera) {
      camera.fov = 46; camera.updateProjectionMatrix();
      camera.position.set(player.x + 0.28, player.y + 1.52, player.z + 4.15);
      _lobbyCamCurLook.set(player.x, player.y + 1.15, player.z);
      camera.lookAt(_lobbyCamCurLook);
    }
  }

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
    isVaultOpen = false; lobbyZoomed = false; activeZipline = null; nearbyZipline = null;
    cancelReload();
    redZoneState.active = false; redZoneMesh.visible = false;
    if (redZoneAlert) redZoneAlert.style.display = 'none';
    if (elLiveKillLog) elLiveKillLog.innerHTML = '';
    if (elDmgDirRing) elDmgDirRing.style.opacity = '0';
    shoulderZoomHold = 0; currentCamDist = 4.25; currentShoulderOff = 0.65;
    const zBtn = document.getElementById('lobby-zoom-btn');
    if (zBtn) zBtn.classList.remove('active');
    if (document.getElementById('vault-modal')) {
      document.getElementById('vault-modal').classList.remove('studio-open');
      document.getElementById('vault-modal').style.display = 'none';
    }
    if (document.getElementById('profile-modal')) document.getElementById('profile-modal').style.display = 'none';
    if (document.getElementById('spin-modal')) document.getElementById('spin-modal').style.display = 'none';
    if (document.getElementById('map-picker-modal')) document.getElementById('map-picker-modal').style.display = 'none';
    elLobby.style.display = 'block';
    lobbyEmbers.visible = true;
    studioPedestal.visible = false;
    phase = 'LOBBY';
    lobbyCharYaw = LOBBY_FRONT_YAW;
    syncLobbyProfileUI();
    updateDailyDot();

    positionLobbyAtSelectedZone(true);
    playerVisual.root.visible = true;
    resetCharDeathAnim(playerVisual);
    playerVisual.surfboard.visible = false; playerVisual.chute.visible = false; playerVisual.auraRing.visible = false;
    equipVisualWeapon(playerVisual, 'AK47');
    updateLobbyModeAndMapUI();
  }

  function startMatchmakingFlow() {
    if (phase !== 'LOBBY' && phase !== 'ENDED') return;
    requestLandscapeLock();
    phase = 'LOADING';
    elLobby.style.display = 'none';
    document.getElementById('end-screen').style.display = 'none';
    elMatchLoad.style.display = 'flex';
    requestAnimationFrame(() => { elMatchLoad.style.opacity = '1'; });

    lobbyEmbers.visible = false;
    studioPedestal.visible = false;
    const badgeEl = document.getElementById('match-load-badge');
    const titleEl = document.getElementById('match-load-title');
    const barEl = document.getElementById('match-load-bar');
    const activeZone = getActiveMapZone();
    if (badgeEl) {
      const mLabel = gameMode === 'clash' ? 'CLASH 1v4' : (gameMode === 'training' ? 'TRAINING' : (activeZone.isBig ? 'CLASSIC BR' : 'MINI BR'));
      badgeEl.textContent = `${mLabel} • ${activeZone.name}`;
    }
    barEl.style.width = '20%';
    titleEl.textContent = gameMode === 'br' ? 'MATCHMAKING 00:01' : 'ENTERING ARENA...';

    if (window._matchLoadTimers) window._matchLoadTimers.forEach(clearTimeout);
    window._matchLoadTimers = [];
    const fastLoad = gameMode !== 'br';
    window._matchLoadTimers.push(
      setTimeout(() => { titleEl.textContent = 'LOADING MAP'; barEl.style.width = '60%'; }, fastLoad ? 260 : 580),
      setTimeout(() => { titleEl.textContent = gameMode === 'br' ? 'BOARDING PLANE' : 'DEPLOYING SQUAD'; barEl.style.width = '90%'; }, fastLoad ? 550 : 1200),
      setTimeout(() => {
        barEl.style.width = '100%';
        try {
          initMatchEntities();
        } catch (err) {
          console.error('Match init error:', err);
          setPhaseUI('PLAYING');
          showFeed('MATCH READY');
        } finally {
          elMatchLoad.style.opacity = '0';
          setTimeout(() => { elMatchLoad.style.display = 'none'; }, 300);
        }
      }, fastLoad ? 820 : 1750)
    );
  }

  function clearClashBarrier() {
    if (clashBarrier.mesh) {
      scene.remove(clashBarrier.mesh);
      clashBarrier.mesh.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      clashBarrier.mesh = null;
    }
    if (clashBarrier.tex) {
      clashBarrier.tex.dispose();
      clashBarrier.tex = null;
    }
    clashBarrier.active = false;
    clashBarrier.timer = 0;
    const cbEl = document.getElementById('clash-barrier-banner');
    if (cbEl) cbEl.style.display = 'none';
  }

  function spawnClashRedBarrier(cx, cz, baseY) {
    clearClashBarrier();
    const rad = 9.5;
    const grp = new THREE.Group();
    const wallTex = makeTex(128, (g, s) => {
      const grad = g.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, 'rgba(239,68,68,0.08)');
      grad.addColorStop(0.5, 'rgba(239,68,68,0.42)');
      grad.addColorStop(1, 'rgba(220,38,38,0.62)');
      g.fillStyle = grad; g.fillRect(0, 0, s, s);
      g.strokeStyle = 'rgba(254,202,202,0.55)'; g.lineWidth = 2;
      for (let y = 8; y < s; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); }
    }, 10, 2);
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(rad, rad, 7.5, 40, 1, true),
      new THREE.MeshBasicMaterial({ map: wallTex, color: 0xef4444, transparent: true, opacity: 0.58, side: THREE.DoubleSide, depthWrite: false })
    );
    cyl.position.y = 3.75;
    const ringBot = new THREE.Mesh(
      new THREE.RingGeometry(rad - 0.25, rad + 0.25, 44),
      new THREE.MeshBasicMaterial({ color: 0xf87171, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    ringBot.rotation.x = -Math.PI / 2; ringBot.position.y = 0.08;
    const ringTop = ringBot.clone(); ringTop.position.y = 7.4;
    grp.add(cyl, ringBot, ringTop);
    grp.position.set(cx, baseY, cz);
    scene.add(grp);

    clashBarrier.active = true;
    clashBarrier.timer = 6.0;
    clashBarrier.cx = cx;
    clashBarrier.cz = cz;
    clashBarrier.radius = rad;
    clashBarrier.mesh = grp;
    clashBarrier.tex = wallTex;
    const cbEl = document.getElementById('clash-barrier-banner');
    if (cbEl) cbEl.style.display = 'block';
    const cbSec = document.getElementById('clash-barrier-sec');
    if (cbSec) cbSec.textContent = '06';
  }

  function initMatchEntities() {
    clearDynamic();
    stopAllFiring();
    elHud.style.display = 'block';
    elCamZone.style.display = 'block';

    cancelReload();
    streakCount = 0; streakTimer = 0; firstBloodAwarded = false;
    activeZipline = null; nearbyZipline = null; recoilKick = 0;
    redZoneState.active = false; redZoneState.nextSpawn = 32; redZoneState.timer = 0;
    redZoneMesh.visible = false;
    if (redZoneAlert) redZoneAlert.style.display = 'none';
    if (elLiveKillLog) elLiveKillLog.innerHTML = '';

    player.hp = 200; player.ep = 50; player.coins = gameMode === 'training' ? 9999 : (gameMode === 'clash' ? 1200 : 500);
    player.helmetLv = gameMode === 'br' ? 0 : 2;
    player.vestLv = gameMode === 'br' ? 0 : 2;
    player.medkits = gameMode === 'br' ? 2 : 5;
    player.glooWalls = gameMode === 'br' ? 2 : 6;
    player.grenades = gameMode === 'br' ? 1 : 3;
    player.posture = 'stand'; player.kills = 0; player.headshots = 0; player.totalHits = 0; player.totalDamage = 0;
    player.skillActive = 0; player.skillCooldown = 0;
    player.activeSlot = 3;
    player.slots = [null, null, null, { id: 'FIST', ammo: 0, reserve: 0 }];
    resetCharDeathAnim(playerVisual);
    equipVisualWeapon(playerVisual, 'FIST', null);

    activeVehicle = null; isScoped = false; isReloading = false; autoSprint = false; isDiving = false;
    driveInput.gas = driveInput.brake = driveInput.left = driveInput.right = false;
    btnSprint.classList.remove('active'); btnCrouch.classList.remove('active'); btnProne.classList.remove('active'); btnDive.classList.remove('active');
    const mz = getActiveMapZone();
    zoneCenterX = mz.cx;
    zoneCenterZ = mz.cz;
    zoneRadius = gameMode === 'clash' ? Math.max(54, mz.zoneR) : (gameMode === 'br' ? (mz.isBig ? 255 : Math.max(76, mz.zoneR + 20)) : 255);
    zoneWaitTimer = gameMode === 'clash' ? 14 : (gameMode === 'training' ? 9999 : (mz.isBig ? 25 : 16));
    initialShopTimer = gameMode === 'training' ? 9999 : 30;
    matchStartTime = performance.now();

    if (gameMode === 'br') {
      // Give Starter D.EAGLE Pistol in BR so you can defend yourself immediately on landing!
      giveWeaponToPlayer('DEAGLE');
      selectSlot(2);

      const pSpan = mz.isBig ? 205 : 115;
      planeState.startX = Math.max(-MAP_HALF + 20, mz.cx - pSpan);
      planeState.startZ = Math.max(-MAP_HALF + 20, mz.cz - pSpan);
      planeState.endX   = Math.min(MAP_HALF - 20,  mz.cx + pSpan);
      planeState.endZ   = Math.min(MAP_HALF - 20,  mz.cz + pSpan);
      const pdx = planeState.endX - planeState.startX;
      const pdz = planeState.endZ - planeState.startZ;
      const pdl = Math.hypot(pdx, pdz) || 1;
      planeState.dirX = pdx / pdl;
      planeState.dirZ = pdz / pdl;
      planeState.x = planeState.startX;
      planeState.y = mz.isBig ? 120 : 88;
      planeState.z = planeState.startZ;
      planeCamYaw = 0.72; planeCamPitch = 0.25;
      planeMesh.visible = true;
      planeMesh.position.set(planeState.x, planeState.y, planeState.z);
      planeMesh.rotation.y = Math.atan2(-planeState.dirX, -planeState.dirZ);

      playerVisual.root.visible = false;
      playerVisual.surfboard.visible = false;
      playerVisual.chute.visible = false;
      playerVisual.auraRing.visible = false;
      setPhaseUI('PLANE');
    } else {
      // Instant Arena Deploy at Selected Location for Clash 1v4 & Training Mode!
      planeMesh.visible = false;
      const [sx, sz] = mz.lobbyPos || [mz.cx, mz.cz + 26];
      player.x = sx; player.z = sz;
      player.y = getSupportHeight(player.x, player.z, BASE_LAND_Y + 4);
      yaw = 0; charFacingYaw = 0; pitch = -0.04;
      playerVisual.root.visible = true;
      playerVisual.surfboard.visible = false;
      playerVisual.chute.visible = false;
      playerVisual.auraRing.visible = false;
      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = charFacingYaw;
      giveWeaponToPlayer('AK47');
      giveWeaponToPlayer('MP40');
      selectSlot(0);
      // Fair spawn protection + Clash Squad Red Transparent Spawn Barrier (6s Buy Phase!)
      landTime = performance.now();
      setPhaseUI('PLAYING');
      if (gameMode === 'clash') {
        try { spawnClashRedBarrier(player.x, player.z, player.y); } catch (e) { console.error(e); }
        showFeed('BUY PHASE • SHOP OPEN');
      } else {
        showFeed(`TRAINING • ${mz.name}`);
      }
    }

    const vPos = (mapApi.vehicleSpawns && mapApi.vehicleSpawns.length >= 4) ? mapApi.vehicleSpawns : [[6, 38], [86, 4], [-86, -4], [6, -86]];
    vehicles.forEach((v, i) => {
      v.x = vPos[i][0]; v.z = vPos[i][1]; v.yaw = 0; v.speed = 0;
      v.y = getSupportHeight(v.x, v.z, BASE_LAND_Y + 12);
      v.mesh.position.set(v.x, v.y, v.z);
      v.mesh.rotation.y = 0;
    });

    const botCols = [0xb91c1c, 0xc2410c, 0x6d28d9, 0x0f766e, 0x9f1239, 0x334155];
    const botGuns = ['AK47', 'SCAR', 'MP40', 'M1887', 'DEAGLE'];
    const spawnCount = gameMode === 'clash' ? 4 : (gameMode === 'training' ? 6 : (mz.isBig ? BOT_COUNT : 10));
    for (let i = 0; i < spawnCount; i++) {
      let bx = mz.cx, bz = mz.cz;
      for (let tries = 0; tries < 28; tries++) {
        const ang = (i / spawnCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const dist = (gameMode === 'br' && mz.isBig)
          ? (42 + Math.random() * 125)
          : (24 + Math.random() * 18);
        bx = Math.max(-MAP_HALF + 16, Math.min(MAP_HALF - 16, mz.cx + Math.cos(ang) * dist));
        bz = Math.max(-MAP_HALF + 16, Math.min(MAP_HALF - 16, mz.cz + Math.sin(ang) * dist));
        if (Math.hypot(bx - player.x, bz - player.z) < 20) continue;
        if (!isInsideBuildingFootprint(bx, bz, 2.2)) break;
      }
      const bTmp = { x: bx, y: BASE_LAND_Y, z: bz, radius: 0.72 };
      resolveWalls(bTmp);
      bx = bTmp.x; bz = bTmp.z;
      const by = getSupportHeight(bx, bz, BASE_LAND_Y + 2);
      const vis = createHuman(false, botCols[i % botCols.length], i);
      const bg = botGuns[i % botGuns.length];
      equipVisualWeapon(vis, bg);
      vis.root.visible = true;
      vis.root.position.set(bx, by, bz);
      const bCfg = getBotDiffConfig();
      bots.push({
        id: i, name: `BOT_${String(i + 1).padStart(2, '0')}`,
        x: bx, y: by, z: bz, radius: 0.72,
        hp: bCfg.maxHp, maxHp: bCfg.maxHp, alive: true, weaponId: bg, visual: vis,
        glooWalls: bCfg.glooCount, medkits: bCfg.medkits, glooCd: 0,
        aiState: 'PATROL', stateTimer: 0,
        coverX: bx, coverZ: bz, coverWall: null,
        peekDir: (i % 2 === 0 ? 1 : -1),
        burstLeft: 0, burstCd: 0, healTick: 0, lastHitTime: 0,
        isCrouching: false, jumpOffset: 0, vy: 0, jumpCd: 0,
        targetX: (Math.random() - 0.5) * 140, targetZ: (Math.random() - 0.5) * 140,
        fireTimer: 1.2 + Math.random() * 1.2, walkPhase: Math.random() * 6,
        strafeDir: (i % 2 === 0 ? 1 : -1),
        strafeTimer: 1.2 + Math.random() * 1.8,
        avoidTimer: 0,
        avoidSign: (i % 2 === 0 ? 1 : -1)
      });
    }

    (mapApi.lootPoints || [
      [0, 14, 'SCAR'], [115, 0, 'MP40'], [-115, 16, 'AK47'],
      [0, -112, 'M1887'], [0, 118, 'AWM']
    ]).forEach(([lx, lz, wId]) => {
      spawnLoot('weapon', lx + 2.5, lz, { weaponId: wId });
      spawnLoot('armor', lx - 2.5, lz, { level: 2 });
      spawnLoot('medkit', lx, lz + 3.0);
    });

    const hGuns = ['AK47', 'MP40', 'M1887', 'SCAR', 'DEAGLE'];
    HOUSE_SITES.forEach((h, i) => {
      spawnLoot('weapon', h.x + 2.2, h.z - 1.2, { weaponId: hGuns[i % hGuns.length] });
      spawnLoot('medkit', h.x - 1.6, h.z + 1.5);
      if (i % 2 === 0) spawnLoot('armor', h.x + 1.5, h.z + 1.5, { level: 2 });
    });
    for (let i = 0; i < 16; i++) spawnLoot('mushroom', (Math.random() - 0.5) * 250, (Math.random() - 0.5) * 250);
    for (let i = 0; i < 12; i++) spawnLoot('ammo', (Math.random() - 0.5) * 230, (Math.random() - 0.5) * 230);

    if (gameMode === 'br') setTimeout(() => { if (phase === 'PLAYING' && gameMode === 'br') spawnAirdrop(); }, 28000);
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

    const endScreenEl = document.getElementById('end-screen');
    endScreenEl.classList.toggle('defeat', !victory);

    document.getElementById('end-rank').textContent = victory ? '#1' : `#${aliveLeft}`;
    const t = document.getElementById('end-title');
    t.textContent = victory ? 'BOOYAH!' : 'ELIMINATED';
    t.style.color = '';
    const stEl = document.getElementById('end-showtime');
    if (stEl) stEl.textContent = victory ? 'SHOWTIME!' : 'BETTER LUCK NEXT MATCH';

    const rewardTxt = `+${xpGain} XP • +${goldGain} GOLD` + (diaGain > 0 ? ` • +${diaGain} DIA` : '') + (leveledUp ? ` • LEVEL UP (LV.${profileState.level})!` : '');
    document.getElementById('end-desc').textContent = rewardTxt;
    const kEl = document.getElementById('end-killer');
    if (!victory && player.killedBy) { kEl.style.display = 'inline-block'; kEl.textContent = `BY ${player.killedBy}`; }
    else kEl.style.display = 'none';

    document.getElementById('end-kills').textContent = player.kills;
    document.getElementById('end-dmg').textContent = player.totalDamage;
    document.getElementById('end-hs').textContent = `${hsRate}%`;
    document.getElementById('end-time').textContent = `${surv}s`;

    // Setup Live 3D Celebration Showcase in Background!
    window._endCelebrationVictory = !!victory;
    window._endCelebrationStart = performance.now();
    if (activeVehicle) {
      playerVisual.root.visible = true;
      playerVisual.root.position.set(player.x, player.y, player.z);
    }
    pendingVictoryTimer = -1;
    if (victory) {
      resetCharDeathAnim(playerVisual);
      SoundHooks.onStreak();
      SoundHooks.onBuy();
      playerVisual.auraRing.visible = true;
    } else {
      if (!playerVisual.isDying) startCharDeathAnim(playerVisual, true, true);
      playerVisual.deathT = Math.max(playerVisual.deathT || 0, 1.0);
    }

    // Re-trigger crisp entrance animation
    endScreenEl.style.display = 'none';
    void endScreenEl.offsetWidth;
    endScreenEl.style.display = 'flex';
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

  // Lobby & Real-Time Skin Studio 360° Character Spin
  let lobbyMouseDrag = false;
  function canSpinLobbyChar() {
    if (phase !== 'LOBBY' || isHudEditing) return false;
    return isVaultOpen || !isAnyModalOpen();
  }
  canvas.addEventListener('touchstart', e => {
    if (!canSpinLobbyChar()) return;
    const t = e.changedTouches[0]; lobbyTouchId = t.identifier; lastLobbyX = t.clientX;
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    if (!canSpinLobbyChar() || lobbyTouchId === null) return;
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
  canvas.addEventListener('mousedown', e => {
    if (!canSpinLobbyChar()) return;
    lobbyMouseDrag = true; lastLobbyX = e.clientX;
  });
  window.addEventListener('mousemove', e => {
    if (!lobbyMouseDrag || !canSpinLobbyChar()) return;
    lobbyCharYaw += (e.clientX - lastLobbyX) * 0.01;
    lastLobbyX = e.clientX;
  });
  window.addEventListener('mouseup', () => { lobbyMouseDrag = false; });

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

  // 3. Rock-Solid Multi-Touch Fire Buttons (100% ZERO Auto-Fire Lock Bug on Mobile WebView!)
  const hasTouchHardware = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

  function syncActiveFireTouches(e) {
    const activeIds = new Set();
    if (e && e.touches) {
      for (let i = 0; i < e.touches.length; i++) activeIds.add(e.touches[i].identifier);
    }
    if (fireTouchId !== null && !activeIds.has(fireTouchId)) {
      fireTouchId = null;
      headDragMomentum = 0;
      fireDragUnlocked = false;
      btnFire.classList.remove('firing');
    }
    if (leftFireTouchId !== null && !activeIds.has(leftFireTouchId)) {
      leftFireTouchId = null;
      btnFireLeft.classList.remove('active');
    }
    if (fireTouchId === null && leftFireTouchId === null && !mouseFireDown) {
      isFiring = false;
      btnFire.classList.remove('firing');
      btnFireLeft.classList.remove('active');
    }
  }

  btnFire.addEventListener('touchstart', e => {
    lastTouchEventMs = performance.now();
    if (isHudEditing || isAnyModalOpen()) return;
    e.preventDefault(); e.stopPropagation();
    const t = e.changedTouches[0];
    if (!t) return;
    fireTouchId = t.identifier;
    fireStartX = lastFireX = t.clientX;
    fireStartY = lastFireY = t.clientY;
    fireDragUnlocked = false;
    headDragMomentum = 0;
    isFiring = true;
    btnFire.classList.add('firing');
  }, { passive: false });

  btnFire.addEventListener('touchmove', e => {
    lastTouchEventMs = performance.now();
    if (isHudEditing) return;
    e.preventDefault(); e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === fireTouchId) {
        if (!fireDragUnlocked) {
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

  btnFire.addEventListener('touchend', e => {
    lastTouchEventMs = performance.now();
    e.preventDefault(); e.stopPropagation();
    syncActiveFireTouches(e);
  }, { passive: false });

  btnFire.addEventListener('touchcancel', e => {
    lastTouchEventMs = performance.now();
    syncActiveFireTouches(e);
  });

  // Left Fire (Stationary)
  btnFireLeft.addEventListener('touchstart', e => {
    lastTouchEventMs = performance.now();
    if (isHudEditing || isAnyModalOpen()) return;
    e.preventDefault(); e.stopPropagation();
    const t = e.changedTouches[0];
    if (!t) return;
    leftFireTouchId = t.identifier;
    isFiring = true;
    btnFireLeft.classList.add('active');
  }, { passive: false });

  btnFireLeft.addEventListener('touchend', e => {
    lastTouchEventMs = performance.now();
    e.preventDefault(); e.stopPropagation();
    syncActiveFireTouches(e);
  }, { passive: false });

  btnFireLeft.addEventListener('touchcancel', e => {
    lastTouchEventMs = performance.now();
    syncActiveFireTouches(e);
  });

  // Desktop-only mouse fire (strictly ignored on touch phones so synthetic mousedown NEVER locks auto-fire!)
  btnFire.addEventListener('mousedown', e => {
    if (hasTouchHardware || (performance.now() - lastTouchEventMs) < 1000) return;
    if (isHudEditing || isAnyModalOpen() || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) return;
    e.stopPropagation(); mouseFireDown = true; isFiring = true; btnFire.classList.add('firing');
  });

  btnFireLeft.addEventListener('mousedown', e => {
    if (hasTouchHardware || (performance.now() - lastTouchEventMs) < 1000) return;
    if (isHudEditing || isAnyModalOpen() || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) return;
    e.stopPropagation(); mouseFireDown = true; isFiring = true; btnFireLeft.classList.add('active');
  });

  window.addEventListener('touchend', syncActiveFireTouches, { capture: true, passive: true });
  window.addEventListener('touchcancel', syncActiveFireTouches, { capture: true, passive: true });
  window.addEventListener('blur', stopAllFiring);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAllFiring(); });

  // 4. Eye Button (Single-Tap ON/OFF: Over-The-Shoulder Combat Zoom when firing!)
  const btnFreeLook = document.getElementById('btn-freelook');
  if (btnFreeLook) {
    let flTouched = false;
    const toggleShoulderZoom = () => {
      if (phase !== 'PLAYING' || activeVehicle || isHudEditing || isAnyModalOpen()) return;
      shoulderZoomEnabled = !shoulderZoomEnabled;
      if (!shoulderZoomEnabled) shoulderZoomHold = 0;
      btnFreeLook.classList.toggle('active', shoulderZoomEnabled);
      showFeed(shoulderZoomEnabled ? 'SHOULDER ZOOM ON' : 'SHOULDER ZOOM OFF');
    };
    btnFreeLook.addEventListener('touchstart', e => {
      if (isHudEditing || isAnyModalOpen()) return;
      e.preventDefault(); e.stopPropagation();
      flTouched = true;
      toggleShoulderZoom();
    }, { passive: false });
    btnFreeLook.addEventListener('click', e => {
      if (isHudEditing || isAnyModalOpen()) return;
      e.stopPropagation();
      if (flTouched) { flTouched = false; return; }
      toggleShoulderZoom();
    });
  }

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
  // Gloo Wall Smart Preview: Hold shows live translucent Blue Gloo Preview; Release deploys immediately!
  const btnGlooEl = document.getElementById('btn-gloo');
  let glooTouchActive = false;
  btnGlooEl.addEventListener('touchstart', e => {
    if (isHudEditing || phase !== 'PLAYING' || activeVehicle) return;
    e.preventDefault(); e.stopPropagation();
    if (player.glooWalls <= 0) { showFeed('NO GLOO WALL'); return; }
    glooTouchActive = true;
    glooPreviewActive = true;
    btnGlooEl.classList.add('active');
    updateGlooPreviewMesh();
  }, { passive: false });
  btnGlooEl.addEventListener('touchend', e => {
    if (!glooTouchActive) return;
    e.preventDefault(); e.stopPropagation();
    glooTouchActive = false;
    glooPreviewActive = false;
    btnGlooEl.classList.remove('active');
    if (glooPreviewMesh) glooPreviewMesh.visible = false;
    deployGlooWall();
  }, { passive: false });
  btnGlooEl.addEventListener('touchcancel', () => {
    glooTouchActive = false; glooPreviewActive = false;
    btnGlooEl.classList.remove('active');
    if (glooPreviewMesh) glooPreviewMesh.visible = false;
  });
  btnGlooEl.addEventListener('mousedown', e => {
    if (hasTouchHardware || isHudEditing || phase !== 'PLAYING' || activeVehicle) return;
    e.stopPropagation();
    if (player.glooWalls <= 0) { showFeed('NO GLOO WALL'); return; }
    glooPreviewActive = true;
    btnGlooEl.classList.add('active');
    updateGlooPreviewMesh();
  });
  btnGlooEl.addEventListener('mouseup', e => {
    if (hasTouchHardware || !glooPreviewActive) return;
    e.stopPropagation();
    glooPreviewActive = false;
    btnGlooEl.classList.remove('active');
    if (glooPreviewMesh) glooPreviewMesh.visible = false;
    deployGlooWall();
  });

  bindTap(document.getElementById('btn-nade'), throwGrenade);
  bindTap(document.getElementById('btn-bag'), openBagModal);
  bindTap(btnSkill, activateSkill);
  bindTap(btnShop, openShopModal);
  bindTap(btnEject, ejectFromPlane);
  bindTap(btnChute, openParachute);
  bindTap(document.getElementById('fullmap-eject-btn'), ejectFromPlane);

  // FREE FIRE 8-SLOT RADIAL EMOTE WHEEL + REAL 3D BONE EMOTE ANIMATIONS!
  const emotePopup = document.getElementById('emote-popup');
  const emoteBubble = document.getElementById('player-emote-bubble');
  const btnEmoteEl = document.getElementById('btn-emote');

  function stopActiveEmote() {
    activeEmote = null;
    if (emoteFlagMesh) { scene.remove(emoteFlagMesh); emoteFlagMesh = null; }
  }

  function spawnEmoteVictoryFlag() {
    if (emoteFlagMesh) { scene.remove(emoteFlagMesh); emoteFlagMesh = null; }
    const fg = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 }));
    pole.position.y = 1.6;
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.82, 0.06), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.35 }));
    cloth.position.set(0.68, 2.75, 0);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.85, 24), new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06;
    fg.add(pole, cloth, ring);
    const fx = -Math.sin(charFacingYaw), fz = -Math.cos(charFacingYaw);
    fg.position.set(player.x + fx * 0.95, player.y, player.z + fz * 0.95);
    fg.rotation.y = charFacingYaw;
    scene.add(fg);
    emoteFlagMesh = fg;
  }

  function trigger3DEmote(emId, label) {
    if (phase !== 'PLAYING' || activeVehicle) return;
    setPosture('stand');
    autoSprint = false; btnSprint.classList.remove('active');
    stopAllFiring();
    if (isHealing) cancelHeal();
    stopActiveEmote();

    activeEmote = { id: emId, t: 0, dur: emId === 'spin' ? 1.25 : 2.8, baseYaw: charFacingYaw, fxTick: 0 };
    if (emId === 'flag') spawnEmoteVictoryFlag();
    SoundHooks.onLoot();

    emoteBubble.textContent = label || emId.toUpperCase();
    emoteBubble.style.opacity = '1';
    setTimeout(() => { emoteBubble.style.opacity = '0'; }, 1600);
  }

  bindTap(btnEmoteEl, () => {
    if (phase !== 'PLAYING' || activeVehicle || isHudEditing) return;
    const show = emotePopup.style.display === 'none';
    emotePopup.style.display = show ? 'flex' : 'none';
    btnEmoteEl.classList.toggle('active', show);
    SoundHooks.onClick();
  });
  const closeEmoteWheelBackdrop = e => {
    if (e.target === emotePopup) {
      e.preventDefault();
      emotePopup.style.display = 'none';
      btnEmoteEl.classList.remove('active');
    }
  };
  emotePopup.addEventListener('touchstart', closeEmoteWheelBackdrop, { passive: false });
  emotePopup.addEventListener('click', closeEmoteWheelBackdrop);
  document.querySelectorAll('.em-opt').forEach(b => bindTap(b, () => {
    emotePopup.style.display = 'none';
    btnEmoteEl.classList.remove('active');
    trigger3DEmote(b.dataset.em, b.dataset.label);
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

  if (btnZipline) {
    bindTap(btnZipline, () => {
      if (activeZipline) {
        activeZipline = null;
        btnZipline.style.display = 'none';
        return;
      }
      if (!nearbyZipline || activeVehicle || phase !== 'PLAYING') return;
      stopAllFiring();
      isScoped = false; sniperScope.style.display = 'none';
      setPosture('stand');
      activeZipline = {
        from: nearbyZipline.from,
        to: nearbyZipline.to,
        t: 0,
        len: Math.max(1, Math.hypot(nearbyZipline.to.x - nearbyZipline.from.x, nearbyZipline.to.z - nearbyZipline.from.z))
      };
      SoundHooks.onJumpPad();
      showFeed('ZIPLINE ACTIVE');
    });
  }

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
  ['fullmap-modal', 'shop-modal', 'bag-modal', 'settings-modal'].forEach(mid => {
    const mEl = document.getElementById(mid);
    if (mEl) mEl.addEventListener('click', e => {
      if (e.target === mEl) { mEl.style.display = 'none'; SoundHooks.onClick(); }
    });
  });
  document.getElementById('close-fullmap-btn').addEventListener('click', () => { document.getElementById('fullmap-modal').style.display = 'none'; });
  document.getElementById('close-shop-btn').addEventListener('click', () => { document.getElementById('shop-modal').style.display = 'none'; });
  document.getElementById('close-bag-btn').addEventListener('click', () => { document.getElementById('bag-modal').style.display = 'none'; });
  document.getElementById('btn-start-match').addEventListener('click', startMatchmakingFlow);

  function openSettings() {
    stopAllFiring();
    const nmInp = document.getElementById('player-name-input');
    if (nmInp) {
      nmInp.value = profileState.name;
      nmInp.readOnly = true;
      nmInp.style.opacity = '0.78';
      nmInp.style.cursor = 'pointer';
      nmInp.title = 'Rename in Profile (100 Diamonds + 500 Gold)';
      if (!nmInp.dataset.renameRedirect) {
        nmInp.dataset.renameRedirect = '1';
        nmInp.addEventListener('click', () => {
          document.getElementById('settings-modal').style.display = 'none';
          activeProfileTab = 'overview';
          openProfileModal();
          setProfileStatus('Rename here: 100 Diamonds + 500 Gold', false);
        });
      }
    }
    document.getElementById('btn-exit-lobby').style.display = phase === 'LOBBY' ? 'none' : 'block';
    document.getElementById('settings-modal').style.display = 'flex';
  }
  document.getElementById('lobby-settings-btn').addEventListener('click', openSettings);
  document.getElementById('hud-settings-btn').addEventListener('click', openSettings);
  document.getElementById('close-settings-btn').addEventListener('click', () => { document.getElementById('settings-modal').style.display = 'none'; });
  document.getElementById('btn-apply-settings').addEventListener('click', () => {
    saveSettingsState();
    document.getElementById('settings-modal').style.display = 'none';
  });
  /* =========================================================================
     AAA ESPORTS SYSTEM POPUP CONTROLLER (EXIT MATCH, EXIT GAME & APP UPDATE)
     ========================================================================= */
  const CURRENT_APP_VERSION = '1.2.2';
  const APK_DOWNLOAD_URL = 'https://github.com/ssbm01/Xmax.ssbm/releases/latest/download/XShoot.apk';
  let _sysPopOnConfirm = null;

  function closeSysPopup() {
    const modal = document.getElementById('sys-popup-modal');
    if (!modal) return;
    modal.classList.remove('open');
    setTimeout(() => { modal.style.display = 'none'; }, 210);
    _sysPopOnConfirm = null;
  }

  function showSysPopup(opts = {}) {
    const modal = document.getElementById('sys-popup-modal');
    const card  = document.getElementById('sys-pop-card');
    if (!modal || !card) return;
    stopAllFiring();
    SoundHooks.onClick();

    card.classList.remove('mode-update', 'mode-danger');
    if (opts.mode === 'update') card.classList.add('mode-update');
    else if (opts.mode === 'danger') card.classList.add('mode-danger');

    document.getElementById('sys-pop-icon').textContent    = opts.icon || '!';
    document.getElementById('sys-pop-tag').textContent     = opts.tag || 'SYSTEM NOTICE';
    document.getElementById('sys-pop-title').textContent   = opts.title || 'NOTICE';
    document.getElementById('sys-pop-msg').textContent     = opts.message || '';
    document.getElementById('sys-pop-cancel').textContent  = opts.cancelText || 'CANCEL';
    document.getElementById('sys-pop-confirm').textContent = opts.confirmText || 'CONFIRM';

    const metaEl = document.getElementById('sys-pop-meta');
    if (opts.metaHtml) {
      metaEl.innerHTML = opts.metaHtml;
      metaEl.style.display = 'block';
    } else {
      metaEl.style.display = 'none';
    }

    const cancelBtn = document.getElementById('sys-pop-cancel');
    cancelBtn.style.display = opts.hideCancel ? 'none' : 'block';
    document.getElementById('sys-pop-x').style.display = opts.hideCancel ? 'none' : 'block';

    _sysPopOnConfirm = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
    modal.style.display = 'flex';
    modal.classList.remove('open');
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('open')));
  }

  function showExitMatchPopup() {
    document.getElementById('settings-modal').style.display = 'none';
    showSysPopup({
      mode: 'danger',
      icon: '⏻',
      tag: 'MATCH ALERT',
      title: 'EXIT TO LOBBY?',
      message: 'Your current match progress will end and you will return to the main lobby.',
      cancelText: 'STAY IN MATCH',
      confirmText: 'EXIT TO LOBBY',
      onConfirm: () => { enterLobby(); }
    });
  }

  function showExitGamePopup() {
    showSysPopup({
      mode: 'danger',
      icon: '⏻',
      tag: 'XSHOOT SYSTEM',
      title: 'EXIT GAME?',
      message: 'Your level, gold, skins & custom HUD are safely saved. Do you want to close XShoot?',
      cancelText: 'CANCEL',
      confirmText: 'EXIT GAME',
      onConfirm: () => {
        if (window.Android && typeof window.Android.exitApp === 'function') {
          window.Android.exitApp();
        } else {
          window.close();
          showFeed('PRESS HOME TO CLOSE');
        }
      }
    });
  }

  function compareVer(a, b) {
    const pa = String(a || '0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    const pb = String(b || '0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const d = (pa[i] || 0) - (pb[i] || 0);
      if (d !== 0) return d;
    }
    return 0;
  }

  function showUpdatePopup(info = {}) {
    const newVer = info.version || 'v1.0.13';
    const notes  = info.notes || info.changelog || 'HD Los Santos Graphics, Smart Tactical Bot AI & Performance Upgrades!';
    const url    = info.url || info.downloadUrl || APK_DOWNLOAD_URL;
    const force  = !!info.force;
    showSysPopup({
      mode: 'update',
      icon: '↑',
      tag: 'NEW VERSION AVAILABLE',
      title: `UPDATE ${newVer}`,
      message: 'A newer version of XShoot is ready to download for better graphics and smoother gameplay.',
      metaHtml: `<strong>CURRENT:</strong> v${CURRENT_APP_VERSION} &nbsp;→&nbsp; <strong style="color:#38bdf8;">NEW: ${escHtml(newVer)}</strong><br/>${escHtml(notes)}`,
      cancelText: 'LATER',
      confirmText: 'UPDATE NOW',
      hideCancel: force,
      onConfirm: () => {
        window.open(url, '_blank');
      }
    });
  }

  function checkAppUpdate(manual = false) {
    fetch('./version.json?t=' + Date.now())
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        const latestVer = data && (data.versionName || data.version || data.latestVersion);
        if (latestVer && compareVer(latestVer, CURRENT_APP_VERSION) > 0) {
          showUpdatePopup({
            version: latestVer,
            notes: data.notes || data.changelog || data.message,
            url: data.downloadUrl || data.url || APK_DOWNLOAD_URL,
            force: !!data.forceUpdate
          });
        } else if (manual) {
          showSysPopup({
            mode: 'update',
            icon: '✓',
            tag: 'SYSTEM CHECK',
            title: 'UP TO DATE',
            message: `You are playing the latest XShoot version (v${CURRENT_APP_VERSION}).`,
            metaHtml: '<strong>APK DIRECT LINK:</strong> Ready for automatic updates via GitHub Releases.',
            cancelText: 'CLOSE',
            confirmText: 'DOWNLOAD APK',
            onConfirm: () => { window.open(APK_DOWNLOAD_URL, '_blank'); }
          });
        }
      })
      .catch(() => {
        if (manual) {
          showSysPopup({
            mode: 'update',
            icon: '!',
            tag: 'OFFLINE CHECK',
            title: 'CHECK FAILED',
            message: 'Could not connect to update server right now. Check your internet connection.',
            cancelText: 'CLOSE',
            confirmText: 'RETRY',
            onConfirm: () => { checkAppUpdate(true); }
          });
        }
      });
  }

  // Expose Global Bridge so Android WebView / MainActivity can trigger these stylish popups directly!
  window.XShootUI = {
    showPopup: showSysPopup,
    showExitPopup: showExitGamePopup,
    showUpdatePopup: showUpdatePopup,
    checkAppUpdate: checkAppUpdate,
    updateAboutInfo: applyLiveAboutInfo
  };

  document.getElementById('sys-pop-cancel')?.addEventListener('click', () => { SoundHooks.onClick(); closeSysPopup(); });
  document.getElementById('sys-pop-x')?.addEventListener('click', () => { SoundHooks.onClick(); closeSysPopup(); });
  document.getElementById('sys-pop-confirm')?.addEventListener('click', () => {
    const fn = _sysPopOnConfirm;
    SoundHooks.onBuy();
    closeSysPopup();
    if (fn) fn();
  });
  document.getElementById('sys-popup-modal')?.addEventListener('click', e => {
    if (e.target && e.target.id === 'sys-popup-modal' && document.getElementById('sys-pop-cancel').style.display !== 'none') {
      closeSysPopup();
    }
  });

  const lobbyExitBtnEl = document.getElementById('lobby-exit-btn');
  if (lobbyExitBtnEl) bindTap(lobbyExitBtnEl, showExitGamePopup);

  document.getElementById('btn-exit-lobby').addEventListener('click', showExitMatchPopup);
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
    const sb = document.getElementById('sfx-toggle-btn');
    if (sb) {
      sb.classList.toggle('on', settings.sfx !== false);
      sb.textContent = settings.sfx !== false ? 'ON' : 'OFF';
    }
    const fpBtn = document.getElementById('fps-show-btn');
    if (fpBtn) {
      fpBtn.classList.toggle('on', settings.showFps !== false);
      fpBtn.textContent = settings.showFps !== false ? 'ON' : 'OFF';
    }
    document.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.gfx === settings.graphics));
    document.querySelectorAll('.tod-btn').forEach(b => b.classList.toggle('active', b.dataset.tod === settings.timeOfDay));
    document.querySelectorAll('.fps-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.fps) === Number(settings.fpsCap)));
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === settings.botDifficulty));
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
    SoundHooks.onClick();
    syncSettingsUI();
    saveSettingsState();
  });

  const sfxToggleBtn = document.getElementById('sfx-toggle-btn');
  if (sfxToggleBtn) {
    sfxToggleBtn.addEventListener('click', () => {
      settings.sfx = !settings.sfx;
      if (settings.sfx) SoundHooks.onClick();
      syncSettingsUI();
      saveSettingsState();
    });
  }

  document.querySelectorAll('.tod-btn').forEach(btn => btn.addEventListener('click', () => {
    SoundHooks.onClick();
    applyTimeOfDay(btn.dataset.tod);
    saveSettingsState();
  }));

  document.querySelectorAll('.fps-btn').forEach(btn => btn.addEventListener('click', () => {
    SoundHooks.onClick();
    settings.fpsCap = Number(btn.dataset.fps) || 0;
    syncSettingsUI();
    saveSettingsState();
  }));

  const fpsShowBtn = document.getElementById('fps-show-btn');
  if (fpsShowBtn) {
    fpsShowBtn.addEventListener('click', () => {
      SoundHooks.onClick();
      settings.showFps = !settings.showFps;
      applyFpsVisibility();
      syncSettingsUI();
      saveSettingsState();
    });
  }

  document.querySelectorAll('.diff-btn').forEach(btn => btn.addEventListener('click', () => {
    SoundHooks.onClick();
    settings.botDifficulty = btn.dataset.diff || 'normal';
    syncSettingsUI();
    saveSettingsState();
  }));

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
  function drawMapCanvas(ctx, _unusedSize, isFull) {
    const size = ctx.canvas.width || (isFull ? 420 : 160);
    const half = size / 2;
    const isRadar = (!isFull && phase !== 'PLANE');
    const centerX = isRadar ? player.x : 0;
    const centerZ = isRadar ? player.z : 0;
    const viewRange = isRadar ? 85 : (MAP_HALF * 1.08);
    const sc = half / viewRange;
    const mx = wx => half + (wx - centerX) * sc;
    const mz = wz => half + (wz - centerZ) * sc;

    ctx.clearRect(0, 0, size, size);

    // Vibrant Tropical Ocean
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, size, size);

    // Golden Coast Sand + Lush Emerald Bermuda Island
    const coastHalf = (MAP_HALF - 26) * sc;
    ctx.fillStyle = '#ead5a6';
    ctx.fillRect(mx(0) - coastHalf, mz(0) - coastHalf, coastHalf * 2, coastHalf * 2);

    const landHalf = (MAP_HALF - 52) * sc;
    ctx.fillStyle = '#4f8f2d';
    ctx.fillRect(mx(0) - landHalf, mz(0) - landHalf, landHalf * 2, landHalf * 2);

    // Exact N-S & E-W Roads (width 11.5m, length MAP_HALF * 1.82)
    const roadW = Math.max(isFull ? 5 : 4, 11.5 * sc);
    const roadLen = MAP_HALF * 1.82 * sc;
    ctx.fillStyle = '#475569';
    ctx.fillRect(mx(0) - roadW / 2, mz(0) - roadLen / 2, roadW, roadLen);
    ctx.fillRect(mx(0) - roadLen / 2, mz(0) - roadW / 2, roadLen, roadW);

    // Draw All 5 Landmark Zones, Snow Field, Containers, Caravans & Houses!
    ctx.strokeStyle = 'rgba(15,23,42,0.45)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < mapStructures.length; i++) {
      const st = mapStructures[i];
      const sw = Math.max(isFull ? 3.5 : 3, st.w * sc);
      const sd = Math.max(isFull ? 3.5 : 3, st.d * sc);
      const rx = mx(st.x) - sw / 2, rz = mz(st.z) - sd / 2;
      if (rx + sw < 0 || rx > size || rz + sd < 0 || rz > size) continue;
      ctx.fillStyle = st.color || '#e2e8f0';
      ctx.fillRect(rx, rz, sw, sd);
      ctx.strokeRect(rx, rz, sw, sd);
    }

    // Vending Machines
    ctx.fillStyle = '#38bdf8';
    vendingMachines.forEach(vm => {
      const vx = mx(vm.x), vz = mz(vm.z);
      if (vx < -6 || vx > size + 6 || vz < -6 || vz > size + 6) return;
      ctx.beginPath(); ctx.arc(vx, vz, isFull ? 4 : 2.6, 0, Math.PI * 2); ctx.fill();
    });

    // Zipline Cables on Map
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = isFull ? 2 : 1.5;
    ziplines.forEach(z => {
      ctx.beginPath();
      ctx.moveTo(mx(z.a.x), mz(z.a.z));
      ctx.lineTo(mx(z.b.x), mz(z.b.z));
      ctx.stroke();
    });

    // Red Zone Danger Circle on Map
    if (redZoneState.active) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx(redZoneState.x), mz(redZoneState.z), redZoneState.radius * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Safe Zone Circle (Centered dynamically on active map/arena zoneCenterX, zoneCenterZ)
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = isFull ? 2.5 : 2;
    ctx.beginPath();
    ctx.arc(mx(zoneCenterX), mz(zoneCenterZ), Math.max(2, zoneRadius * sc), 0, Math.PI * 2);
    ctx.stroke();

    if (phase === 'PLANE') {
      ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx(planeState.startX), mz(planeState.startZ));
      ctx.lineTo(mx(planeState.endX), mz(planeState.endZ));
      ctx.stroke(); ctx.restore();
    }

    if (isFull) {
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      INDIA_LOCATIONS.forEach(l => {
        ctx.fillStyle = l.major ? '#fde047' : '#ffffff';
        ctx.fillText(l.name, mx(l.x), mz(l.z) - 8);
      });
    }

    // Vehicles (Exact world positions)
    ctx.fillStyle = '#22c55e';
    const vSz = isFull ? 6 : 5;
    vehicles.forEach(v => {
      const vx = mx(v.x), vz = mz(v.z);
      if (vx < -8 || vx > size + 8 || vz < -8 || vz > size + 8) return;
      ctx.fillRect(vx - vSz / 2, vz - vSz / 2, vSz, vSz);
    });

    // Airdrop
    if (airdrop && !airdrop.looted) {
      const ax = mx(airdrop.x), az = mz(airdrop.z);
      const aSz = isFull ? 8 : 6;
      ctx.fillStyle = '#f97316';
      ctx.fillRect(ax - aSz / 2, az - aSz / 2, aSz, aSz);
    }

    // Alive Bots (Exact world positions on radar & full map!)
    bots.forEach(b => {
      if (!b.alive) return;
      const bx = mx(b.x), bz = mz(b.z);
      if (bx < -4 || bx > size + 4 || bz < -4 || bz > size + 4) return;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(bx, bz, isFull ? 3.8 : 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.8; ctx.stroke();
    });

    // Player / Plane Marker + Exact View Cone
    const px = mx(phase === 'PLANE' ? planeState.x : player.x);
    const pz = mz(phase === 'PLANE' ? planeState.z : player.z);
    const viewYaw = phase === 'PLANE' ? Math.atan2(-planeState.dirX, -planeState.dirZ) : yaw;

    ctx.save(); ctx.translate(px, pz); ctx.rotate(-viewYaw);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, isFull ? 34 : 28, -Math.PI * 0.72, -Math.PI * 0.28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.moveTo(0, -6.5); ctx.lineTo(4.8, 4.8); ctx.lineTo(-4.8, 4.8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawFullMap() { drawMapCanvas(fullmapCtx, 420, true); }

  /* =========================================================================
     MAIN 60 FPS SIMULATION & RENDER LOOP
     ========================================================================= */
  let lastTime = performance.now(), _lastRenderMs = 0, fpsCount = 0, fpsTimer = 0, walkPhase = 0, tick1s = 0, _frameTick = 0;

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
    if (settings.fpsCap > 0) {
      const minFrameMs = 1000 / settings.fpsCap;
      if ((now - _lastRenderMs) < (minFrameMs - 1.2)) return;
    }
    _lastRenderMs = now;
    _frameTick++;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    TEX.water.offset.x += dt * 0.04;
    cloudsGroup.rotation.y += dt * 0.004;
    if (mapApi && typeof mapApi.update === 'function') mapApi.update(dt, player);
    if (headDragMomentum > 0) headDragMomentum = Math.max(0, headDragMomentum - dt * 1.5);

    fpsCount++; fpsTimer += dt;
    if (fpsTimer >= 0.45) {
      document.getElementById('ui-fps').textContent = Math.round(fpsCount / fpsTimer);
      fpsCount = 0; fpsTimer = 0;
    }

    if (phase === 'SPLASH' || phase === 'LOBBY' || phase === 'LOADING' || phase === 'DYING' || phase === 'ENDED' || isHudEditing) {
      if (phase === 'LOBBY') {
        playerVisual.root.rotation.y = lobbyCharYaw;
        setCharacterAnim(playerVisual, 'idle', dt);

        // Animate Floating Golden Lobby Embers
        if (lobbyEmbers.visible) {
          const ep = lobbyEmberGeo.attributes.position;
          for (let i = 0; i < lobbyEmberCount; i++) {
            let ey = ep.getY(i) + lobbyEmberSpd[i] * dt;
            if (ey > player.y + 2.8) ey = player.y + 0.05;
            ep.setY(i, ey);
          }
          ep.needsUpdate = true;
          lobbyEmbers.rotation.y += dt * 0.08;
        }

        // Glowing Studio Pedestal Ring during Vault Customize
        studioPedestal.visible = isVaultOpen;
        if (isVaultOpen) {
          studioPedestal.position.set(player.x, player.y + 0.03, player.z);
          stOuterRing.rotation.z += dt * 0.9;
          stInnerRing.rotation.z -= dt * 1.4;
        }

        // Smooth cinematic camera: Vault Studio (player right, slots left) | Lobby Close Zoom | Subtle Breathing Lobby
        const targetFovL = isVaultOpen ? 43 : (lobbyZoomed ? 36 : 46);
        if (Math.abs(camera.fov - targetFovL) > 0.05) {
          camera.fov += (targetFovL - camera.fov) * Math.min(1, dt * 7);
          camera.updateProjectionMatrix();
        }
        const driftX = isVaultOpen ? 0 : Math.sin(now * 0.00055) * 0.14;
        const driftY = isVaultOpen ? 0 : Math.cos(now * 0.0007) * 0.04;
        if (isVaultOpen) {
          _lobbyCamTargetPos.set(player.x - 1.26, player.y + 1.28, player.z + 3.78);
          _lobbyCamTargetLook.set(player.x - 1.20, player.y + 0.96, player.z);
        } else if (lobbyZoomed) {
          _lobbyCamTargetPos.set(player.x + 0.10 + driftX * 0.3, player.y + 1.54, player.z + 2.25);
          _lobbyCamTargetLook.set(player.x, player.y + 1.38, player.z);
        } else {
          _lobbyCamTargetPos.set(player.x + 0.28 + driftX, player.y + 1.48 + driftY, player.z + 4.15);
          _lobbyCamTargetLook.set(player.x, player.y + 1.12, player.z);
        }
        const camSmooth = Math.min(1, dt * 7.5);
        camera.position.lerp(_lobbyCamTargetPos, camSmooth);
        _lobbyCamCurLook.lerp(_lobbyCamTargetLook, camSmooth);
        camera.lookAt(_lobbyCamCurLook);
      }
      if (phase === 'DYING') {
        playerDeathTimer += dt;
        playerVisual.deathT = playerDeathTimer;
        playerVisual.root.position.set(player.x, player.y, player.z);
        setCharacterAnim(playerVisual, 'dead', dt, 0);
        if (!playerVisual.deathImpactDone && playerDeathTimer >= 0.42) {
          playerVisual.deathImpactDone = true;
          for (let k = 0; k < 6; k++) {
            spawnParticle(
              new THREE.Vector3(player.x + (Math.random() - 0.5) * 0.7, player.y + 0.16, player.z + (Math.random() - 0.5) * 0.7),
              new THREE.Vector3((Math.random() - 0.5) * 2.5, 0.8 + Math.random() * 1.1, (Math.random() - 0.5) * 2.5),
              0xd6d3d1, 0.16, 0.42
            );
          }
        }
        for (let bi = 0; bi < bots.length; bi++) {
          if (!bots[bi].alive && bots[bi].dying) updateDyingBot(bots[bi], dt);
        }
        const dAng = charFacingYaw + 0.55 + playerDeathTimer * 0.42;
        const dDist = 4.6 + Math.min(1.4, playerDeathTimer * 0.7);
        camera.fov += (52 - camera.fov) * Math.min(1, dt * 5);
        camera.updateProjectionMatrix();
        camera.position.lerp(
          new THREE.Vector3(player.x + Math.sin(dAng) * dDist, player.y + 2.85, player.z + Math.cos(dAng) * dDist),
          Math.min(1, dt * 4.5)
        );
        camera.lookAt(player.x, player.y + 0.25, player.z);
        for (let i = tracers.length - 1; i >= 0; i--) {
          tracers[i].life -= dt;
          if (tracers[i].life <= 0) { scene.remove(tracers[i].line); tracers[i].line.geometry.dispose(); tracers.splice(i, 1); }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]; p.life -= dt; p.mesh.position.addScaledVector(p.vel, dt);
          p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
          if (p.life <= 0) { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); particles.splice(i, 1); }
        }
        if (playerDeathTimer >= 1.65) {
          endMatch(false);
        }
        renderer.render(scene, camera);
        return;
      }
      if (phase === 'ENDED') {
        const elap = (now - (window._endCelebrationStart || now)) * 0.001;
        const orbAng = charFacingYaw + Math.PI + Math.sin(elap * 0.55) * 0.55;
        const orbDist = window._endCelebrationVictory ? 4.4 : 5.4;
        camera.fov += (48 - camera.fov) * Math.min(1, dt * 6);
        camera.updateProjectionMatrix();
        camera.position.lerp(
          new THREE.Vector3(
            player.x + Math.sin(orbAng) * orbDist,
            player.y + (window._endCelebrationVictory ? 1.85 : 3.0),
            player.z + Math.cos(orbAng) * orbDist
          ),
          Math.min(1, dt * 4.5)
        );
        camera.lookAt(player.x, player.y + (window._endCelebrationVictory ? 1.28 : 0.28), player.z);
        if (window._endCelebrationVictory) {
          setCharacterAnim(playerVisual, 'idle', dt, 0);
        } else {
          playerVisual.deathT = Math.max(playerVisual.deathT || 1.2, 1.2) + dt;
          setCharacterAnim(playerVisual, 'dead', dt, 0);
        }
        for (let bi = 0; bi < bots.length; bi++) {
          if (!bots[bi].alive && bots[bi].dying) updateDyingBot(bots[bi], dt);
        }
        if (window._endCelebrationVictory) {
          playerVisual.auraRing.rotation.z += dt * 2.6;
          if ((_frameTick % 4) === 0) {
            const angP = Math.random() * Math.PI * 2;
            const radP = 0.65 + Math.random() * 1.15;
            spawnParticle(
              new THREE.Vector3(player.x + Math.cos(angP) * radP, player.y + 0.25, player.z + Math.sin(angP) * radP),
              new THREE.Vector3((Math.random() - 0.5) * 0.6, 2.2 + Math.random() * 1.8, (Math.random() - 0.5) * 0.6),
              Math.random() < 0.65 ? 0xfacc15 : 0xf472b6,
              0.11,
              1.15
            );
          }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]; p.life -= dt; p.mesh.position.addScaledVector(p.vel, dt);
          p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
          if (p.life <= 0) { scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); particles.splice(i, 1); }
        }
      }
      if (!playerVisual.glbState && !playerVisual.isDying) playerVisual.rig.position.y = Math.sin(now * 0.0025) * 0.02;
      renderer.render(scene, camera);
      return;
    }

    if (planeMesh.visible) planeProps.forEach(p => { p.rotation.z += dt * 28; });

    let ix = joyVec.x, iy = joyVec.y;
    if (keys['KeyW'] || keys['ArrowUp']) { iy = -1; if (autoSprint) { autoSprint = false; btnSprint.classList.remove('active'); } }
    if (keys['KeyS'] || keys['ArrowDown']) iy = 1;
    if (keys['KeyA'] || keys['ArrowLeft']) ix = -1;
    if (keys['KeyD'] || keys['ArrowRight']) ix = 1;
    if (autoSprint) { ix = 0; iy = -1; } else if (iy < -0.55 && Math.abs(ix) < 0.14) { ix = 0; }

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
      if (planeState.x > planeState.endX || planeState.z > planeState.endZ) ejectFromPlane();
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
      playerVisual.glbRoot.position.y = 0;
      setCharacterAnim(playerVisual, 'idle', dt, 0);
      camera.position.set(player.x + Math.sin(yaw) * 8.5, player.y + 4.4, player.z + Math.cos(yaw) * 8.5);
      camera.lookAt(player.x, player.y + 1, player.z);
      updatePlaneLabels();
      drawMapCanvas(minimapCtx, 124, false);
      renderer.render(scene, camera);
      return;
    }

    // -------- PHASE: PLAYING --------
    // Safety watchdog: never allow stuck auto-fire if no touch/mouse is held
    if (isFiring && fireTouchId === null && leftFireTouchId === null && !mouseFireDown) {
      stopAllFiring();
    }
    if (pendingVictoryTimer > 0) {
      pendingVictoryTimer -= dt;
      if (pendingVictoryTimer <= 0 && phase === 'PLAYING') {
        pendingVictoryTimer = -1;
        endMatch(true);
        return;
      }
    }
    if (streakTimer > 0) streakTimer = Math.max(0, streakTimer - dt);
    if (recoilKick > 0) recoilKick = Math.max(0, recoilKick - dt * 0.14);
    if (dmgDirTimer > 0) {
      dmgDirTimer = Math.max(0, dmgDirTimer - dt);
      if (elDmgDirRing) {
        elDmgDirRing.style.opacity = String(Math.min(1, dmgDirTimer / 0.35));
      }
    }
    if (isReloading && elReloadRingFg) {
      const prog = Math.min(1, (performance.now() - reloadStartTime) / reloadDurationMs);
      elReloadRingFg.style.strokeDashoffset = String((113.1 * (1 - prog)).toFixed(2));
    } else if (isHealing && elReloadRingFg) {
      const elapsedH = performance.now() - healStartTime;
      const progH = Math.min(1, elapsedH / healDurationMs);
      elReloadRingFg.style.strokeDashoffset = String((113.1 * (1 - progH)).toFixed(2));
      const ht = document.getElementById('heal-ring-txt');
      if (ht) ht.textContent = `HEALING ${Math.max(0, (healDurationMs - elapsedH) / 1000).toFixed(1)}s`;
      healTick -= dt;
      if (healTick <= 0) {
        healTick = 0.25;
        spawnParticle(
          new THREE.Vector3(player.x + (Math.random() - 0.5) * 0.7, player.y + 0.6, player.z + (Math.random() - 0.5) * 0.7),
          new THREE.Vector3(0, 2.2, 0), 0x22c55e, 0.14, 0.52
        );
      }
      if (progH >= 1) {
        player.medkits = Math.max(0, player.medkits - 1);
        player.hp = Math.min(player.maxHp, player.hp + 75);
        cancelHeal();
        SoundHooks.onLoot();
        showFeed('+75 HP');
        updateHUD();
      }
    }

    // Center-Hide Emote Button: Fade completely out while firing/scoped!
    document.body.classList.toggle('combat-busy', !!(isFiring || isScoped || activeVehicle));

    // Clash 1v4 Red Transparent Spawn Barrier Countdown & Shatter FX!
    if (clashBarrier.active) {
      clashBarrier.timer -= dt;
      if (clashBarrier.tex) clashBarrier.tex.offset.y -= dt * 0.85;
      const cbSec = document.getElementById('clash-barrier-sec');
      if (cbSec) cbSec.textContent = String(Math.max(0, Math.ceil(clashBarrier.timer))).padStart(2, '0');
      if (clashBarrier.timer <= 0) {
        const bxC = clashBarrier.cx, bzC = clashBarrier.cz, bRad = clashBarrier.radius;
        clearClashBarrier();
        SoundHooks.onGloo();
        showStreakBanner('FIGHT!');
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2;
          spawnParticle(
            new THREE.Vector3(bxC + Math.cos(a) * bRad, player.y + 2.2, bzC + Math.sin(a) * bRad),
            new THREE.Vector3(Math.cos(a) * 5, 3.5, Math.sin(a) * 5), 0xef4444, 0.28, 0.65
          );
        }
      }
    }

    // Update Active 3D Emote Timer & FX Particles
    if (activeEmote) {
      activeEmote.t += dt;
      activeEmote.fxTick -= dt;
      if (activeEmote.fxTick <= 0 && (activeEmote.id === 'heart' || activeEmote.id === 'booyah' || activeEmote.id === 'flag')) {
        activeEmote.fxTick = 0.18;
        const pCol = activeEmote.id === 'heart' ? 0xf43f5e : 0xfacc15;
        spawnParticle(
          new THREE.Vector3(player.x + (Math.random() - 0.5) * 0.9, player.y + 1.4, player.z + (Math.random() - 0.5) * 0.9),
          new THREE.Vector3((Math.random() - 0.5) * 1.2, 2.4 + Math.random() * 1.2, (Math.random() - 0.5) * 1.2),
          pCol, 0.14, 0.75
        );
      }
      if (!playerVisual.glbState) {
        // Fallback rig emote animation
        if (activeEmote.id === 'wave' || activeEmote.id === 'salute') {
          playerVisual.armR.rotation.x = 2.5 + Math.sin(activeEmote.t * 10) * 0.35;
        } else if (activeEmote.id === 'booyah' || activeEmote.id === 'flex') {
          playerVisual.armR.rotation.x = 2.7; playerVisual.armL.rotation.x = 2.7;
        } else if (activeEmote.id === 'dance') {
          playerVisual.armR.rotation.x = 1.4 + Math.sin(activeEmote.t * 9) * 0.6;
          playerVisual.armL.rotation.x = 1.4 - Math.sin(activeEmote.t * 9) * 0.6;
        }
      }
      if (activeEmote.t >= activeEmote.dur) {
        stopActiveEmote();
        if (!playerVisual.glbState) equipVisualWeapon(playerVisual, getActiveSlotObj().id, getStowedGunId());
      }
    }

    if (glooPreviewActive) updateGlooPreviewMesh();

    // 1. Movement (Zipline Glide, Vehicle, OR On-Foot)
    if (activeZipline) {
      activeZipline.t += (24 / activeZipline.len) * dt;
      if (activeZipline.t >= 1) {
        player.x = activeZipline.to.x;
        player.z = activeZipline.to.z;
        player.y = getSupportHeight(player.x, player.z, activeZipline.to.y + 1);
        player.vy = 0; player.onGround = true;
        activeZipline = null;
      } else {
        const zt = activeZipline.t;
        player.x = activeZipline.from.x + (activeZipline.to.x - activeZipline.from.x) * zt;
        player.z = activeZipline.from.z + (activeZipline.to.z - activeZipline.from.z) * zt;
        const baseY = activeZipline.from.y + (activeZipline.to.y - activeZipline.from.y) * zt;
        player.y = baseY + 1.55;
        charFacingYaw = Math.atan2(-(activeZipline.to.x - activeZipline.from.x), -(activeZipline.to.z - activeZipline.from.z));
        playerVisual.root.position.set(player.x, player.y, player.z);
        playerVisual.root.rotation.y = charFacingYaw;
        setCharacterAnim(playerVisual, 'idle', dt, 0);
      }
    } else if (activeVehicle) {
      const gas = (driveInput.gas || keys['KeyW'] || keys['ArrowUp']) ? 1 : 0;
      const brk = (driveInput.brake || keys['KeyS'] || keys['ArrowDown']) ? 1 : 0;
      const steer = ((driveInput.right || keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((driveInput.left || keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);

      activeVehicle.speed = Math.max(-14, Math.min(activeVehicle.maxSpeed, (activeVehicle.speed + (gas - brk) * 32 * dt) * 0.965));
      if (Math.abs(activeVehicle.speed) > 0.6) activeVehicle.yaw -= steer * 2.25 * dt * (activeVehicle.speed > 0 ? 1 : -1);

      // SOLID VEHICLE COLLISION + MULTI-LEVEL BRIDGE/FREEWAY/RAMP SUPPORT!
      const curVy = activeVehicle.y !== undefined ? activeVehicle.y : getSupportHeight(activeVehicle.x, activeVehicle.z, BASE_LAND_Y + 4);
      const vBody = {
        x: activeVehicle.x - Math.sin(activeVehicle.yaw) * activeVehicle.speed * dt,
        y: curVy + 0.35,
        z: activeVehicle.z - Math.cos(activeVehicle.yaw) * activeVehicle.speed * dt,
        radius: 2.15
      };
      const hitWall = resolveWalls(vBody);
      activeVehicle.x = vBody.x;
      activeVehicle.z = vBody.z;
      if (hitWall) activeVehicle.speed *= -0.22;

      const vy = getSupportHeight(activeVehicle.x, activeVehicle.z, curVy + 1.4);
      activeVehicle.y = vy;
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

      const isMovingNow = (mag > 0.05);
      const actualGroundSpd = isMovingNow ? (Math.min(1, mag) * spd) : 0;

      if (isHealing) spd = Math.min(spd, 4.4);
      if (isMovingNow) {
        if (activeEmote) stopActiveEmote();
        player.x += (mvX / Math.max(1, mag)) * spd * dt;
        player.z += (mvZ / Math.max(1, mag)) * spd * dt;
        walkPhase += dt * (actualGroundSpd * 1.05);
        playerVisual.legL.rotation.x = Math.sin(walkPhase) * 0.65;
        playerVisual.legR.rotation.x = -Math.sin(walkPhase) * 0.65;
        if (getActiveSlotObj().id === 'FIST') {
          playerVisual.armL.rotation.x = -Math.sin(walkPhase) * 0.55;
          playerVisual.armR.rotation.x = Math.sin(walkPhase) * 0.55;
        }

        // Turn character cleanly toward movement direction (straight ahead on Sprint, or aim when firing/scoped)
        const desiredFacing = (isFiring || isScoped || autoSprint) ? yaw : Math.atan2(-mvX, -mvZ);
        let dF = desiredFacing - charFacingYaw;
        while (dF > Math.PI) dF -= Math.PI * 2;
        while (dF < -Math.PI) dF += Math.PI * 2;
        charFacingYaw += dF * Math.min(1, dt * 18);
      } else {
        playerVisual.legL.rotation.x *= 0.8; playerVisual.legR.rotation.x *= 0.8;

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
      // Keep player inside Red Transparent Spawn Barrier during Clash 1v4 Buy Phase!
      if (clashBarrier.active) {
        const bdx = player.x - clashBarrier.cx, bdz = player.z - clashBarrier.cz;
        const bd = Math.hypot(bdx, bdz);
        const maxR = clashBarrier.radius - 0.75;
        if (bd > maxR) {
          player.x = clashBarrier.cx + (bdx / bd) * maxR;
          player.z = clashBarrier.cz + (bdz / bd) * maxR;
        }
      }
      const supY = getSupportHeight(player.x, player.z, player.y);
      if (player.y <= supY) { player.y = supY; player.vy = 0; player.onGround = true; }

      const pRot = player.posture === 'prone' ? -1.45 : 0;
      const pY = player.posture === 'prone' ? 0.25 : (player.posture === 'crouch' ? -0.35 : 0);
      playerVisual.rig.rotation.x = pRot; playerVisual.rig.position.y = pY;
      // GLB crouch lowering is handled accurately via knee bend + foot ground lock in setCharacterAnim (never sink feet!)
      playerVisual.glbRoot.rotation.x = pRot;
      playerVisual.glbRoot.position.y = (player.posture === 'prone' ? 0.22 : 0);
      const baseMountY = player.posture === 'prone' ? 0.45 : (player.posture === 'crouch' ? 0.88 : 1.18);
      let gunWallTuck = 0;
      if (getActiveSlotObj().id !== 'FIST' && (_frameTick & 1) === 0) {
        const chestOrg = new THREE.Vector3(player.x, player.y + baseMountY, player.z);
        const fwdDir = new THREE.Vector3(-Math.sin(charFacingYaw), 0, -Math.cos(charFacingYaw));
        raycaster.set(chestOrg, fwdDir);
        raycaster.far = 1.32;
        const wFront = raycaster.intersectObjects(shootObstacles, false);
        if (wFront.length > 0 && wFront[0].distance < 1.30) {
          gunWallTuck = Math.max(0, Math.min(1, (1.30 - wFront[0].distance) / 0.72));
        }
        playerVisual._gunTuck = gunWallTuck;
      } else if (getActiveSlotObj().id === 'FIST') {
        playerVisual._gunTuck = 0;
      }
      const tuck = playerVisual._gunTuck || 0;
      playerVisual.glbWeaponMount.position.set(0.28 - tuck * 0.06, baseMountY + tuck * 0.16, -0.22 + tuck * 0.44);
      playerVisual.glbWeaponMount.rotation.x = tuck * 0.78;
      playerVisual.weaponMount.position.set(-0.04, -0.58 + tuck * 0.28, -0.06 + tuck * 0.25);

      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = charFacingYaw;
      setCharacterAnim(playerVisual, isMovingNow ? 'move' : 'idle', dt, actualGroundSpd);
      if (playerVisual.auraRing.visible) playerVisual.auraRing.rotation.z += dt * 3;
    }

    // 2. Rock-Solid Aim Lock Tracking (Throttled on idle movement for Low-End 60 FPS!)
    aimScanTick++;
    if (activeVehicle) {
      lockedTargetBot = null;
    } else if (isFiring || isScoped || (aimScanTick % 3) === 0 || (lockedTargetBot && !lockedTargetBot.alive)) {
      lockedTargetBot = findAimLockBot(0.145, 120);
    }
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

    // 3. Third-Person Camera with Over-The-Shoulder Combat Zoom & Wall Collision
    const curW = WEAPONS[getActiveSlotObj().id];
    if (shoulderZoomEnabled && isFiring && !isScoped && !activeVehicle) {
      shoulderZoomHold = 0.55;
    } else if (shoulderZoomHold > 0) {
      shoulderZoomHold = Math.max(0, shoulderZoomHold - dt);
    }
    const combatShoulderZoom = shoulderZoomEnabled && !isScoped && !activeVehicle && (isFiring || shoulderZoomHold > 0);
    if (combatShoulderZoom) {
      let dF = yaw - charFacingYaw;
      while (dF > Math.PI) dF -= Math.PI * 2;
      while (dF < -Math.PI) dF += Math.PI * 2;
      charFacingYaw += dF * Math.min(1, dt * 18);
      playerVisual.root.rotation.y = charFacingYaw;
    }

    const targetFov = activeVehicle ? 74 : (isScoped ? curW.zoomFov : (combatShoulderZoom ? 47 : 65));
    camera.fov += (targetFov - camera.fov) * 0.22; camera.updateProjectionMatrix();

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
      const camYaw = yaw;
      const camPitch = Math.max(-0.58, Math.min(0.65, pitch + recoilKick));
      const eyeH = getCameraEyeHeight() + (combatShoulderZoom ? -0.10 : 0);
      const targetShoulder = isScoped ? (curW.sniper ? 0 : 0.38) : (combatShoulderZoom ? 0.78 : 0.65);
      const targetCamDist = isScoped ? (curW.sniper ? 0.2 : 1.65) : (combatShoulderZoom ? 2.25 : 4.25);
      const camZoomLerp = Math.min(1, dt * 14);
      currentShoulderOff += (targetShoulder - currentShoulderOff) * camZoomLerp;
      currentCamDist += (targetCamDist - currentCamDist) * camZoomLerp;

      const shoulder = currentShoulderOff;
      const rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
      const dir = new THREE.Vector3(-Math.sin(camYaw) * Math.cos(camPitch), Math.sin(camPitch), -Math.cos(camYaw) * Math.cos(camPitch));
      let camDist = currentCamDist;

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
      camera.lookAt(pivot.clone().addScaledVector(dir, 45));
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
    zoneMesh.position.set(zoneCenterX, 44, zoneCenterZ);
    zoneMesh.scale.set(zoneRadius, 1, zoneRadius);

    const pDist = Math.hypot(player.x - zoneCenterX, player.z - zoneCenterZ);
    zoneAlert.style.display = pDist > zoneRadius ? 'block' : 'none';

    tick1s += dt;
    if (tick1s >= 1.0) {
      tick1s = 0;
      if (player.ep > 0 && player.hp < player.maxHp) {
        const c = Math.min(player.ep, 3, player.maxHp - player.hp); player.ep -= c; player.hp += c;
      }
      if (pDist > zoneRadius) damagePlayer(7, 'ZONE');
      bots.forEach(b => {
        if (b.alive && Math.hypot(b.x - zoneCenterX, b.z - zoneCenterZ) > zoneRadius + 4) {
          b.hp -= 4; if (b.hp <= 0) { triggerBotDeath(b, false, false, 'ZONE'); }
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

    nearbyZipline = null;
    if (!activeVehicle && !activeZipline) {
      for (let zi = 0; zi < ziplines.length; zi++) {
        const z = ziplines[zi];
        if (Math.hypot(z.a.x - player.x, z.a.z - player.z) < 3.8 && Math.abs(z.a.y - player.y) < 3.5) {
          nearbyZipline = { from: z.a, to: z.b }; break;
        }
        if (Math.hypot(z.b.x - player.x, z.b.z - player.z) < 3.8 && Math.abs(z.b.y - player.y) < 3.5) {
          nearbyZipline = { from: z.b, to: z.a }; break;
        }
      }
    }
    if (btnZipline) {
      if (activeZipline) {
        btnZipline.textContent = 'DROP';
        btnZipline.style.display = 'flex';
      } else if (nearbyZipline) {
        btnZipline.textContent = 'ZIPLINE';
        btnZipline.style.display = 'flex';
      } else {
        btnZipline.style.display = 'none';
      }
    }

    // Periodic Red Zone (Classic BR Only)
    if (gameMode === 'br') {
      if (!redZoneState.active) {
        redZoneState.nextSpawn -= dt;
        if (redZoneState.nextSpawn <= 0 && zoneRadius > 55) {
          const rAng = Math.random() * Math.PI * 2;
          const rRad = Math.random() * Math.max(15, zoneRadius - 42);
          redZoneState.x = zoneCenterX + Math.cos(rAng) * rRad;
          redZoneState.z = zoneCenterZ + Math.sin(rAng) * rRad;
          redZoneState.radius = 32;
          redZoneState.active = true;
          redZoneState.timer = 14;
          redZoneState.bombTimer = 2.6;
          redZoneMesh.position.set(redZoneState.x, 32, redZoneState.z);
          redZoneMesh.scale.set(redZoneState.radius, 1, redZoneState.radius);
          redZoneMesh.visible = true;
          if (redZoneAlert) redZoneAlert.style.display = 'block';
          showFeed('RED ZONE ACTIVE!');
        }
      } else {
        redZoneState.timer -= dt;
        redZoneState.bombTimer -= dt;
        if (redZoneState.bombTimer <= 0 && redZoneState.timer > 0) {
          redZoneState.bombTimer = 1.25 + Math.random() * 0.7;
          const ba = Math.random() * Math.PI * 2;
          const br = Math.sqrt(Math.random()) * (redZoneState.radius - 3);
          const bx = redZoneState.x + Math.cos(ba) * br;
          const bz = redZoneState.z + Math.sin(ba) * br;
          const by = getTerrainHeight(bx, bz) + 0.4;
          const bPos = new THREE.Vector3(bx, by, bz);
          SoundHooks.onExplosion();
          for (let k = 0; k < 12; k++) {
            spawnParticle(bPos.clone(), new THREE.Vector3((Math.random() - 0.5) * 14, 4 + Math.random() * 8, (Math.random() - 0.5) * 14), k % 2 === 0 ? 0xef4444 : 0xfacc15, 0.55, 0.55);
          }
          if (Math.hypot(player.x - bx, player.z - bz) < 8.5) {
            damagePlayer(38, 'RED ZONE', bPos);
          }
          bots.forEach(bt => {
            if (bt.alive && Math.hypot(bt.x - bx, bt.z - bz) < 9.5) {
              damageBot(bt, 60, false, new THREE.Vector3(bt.x, bt.y + 1.5, bt.z), 'RED ZONE');
            }
          });
        }
        if (redZoneState.timer <= 0) {
          redZoneState.active = false;
          redZoneState.nextSpawn = 38;
          redZoneMesh.visible = false;
          if (redZoneAlert) redZoneAlert.style.display = 'none';
        }
      }
    }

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

    // Auto-melt expired Bot Gloo Walls after 24s (keeps map clean & 60 FPS!)
    for (let gi = glooWalls.length - 1; gi >= 0; gi--) {
      const gw = glooWalls[gi];
      if (gw.isBot) {
        gw.life -= dt;
        if (gw.life <= 0) removeGlooWall(gw, false);
      }
    }

    // Bots AI: Pro-Player Tactical State Machine (Gloo Wall • Cover Seek • Peek & Shoot • Medkit • Jump Flank!)
    const diffCfg = getBotDiffConfig();
    const isSmoothGfx = (settings.graphics === 'smooth');
    const animMaxDist = isSmoothGfx ? 36 : 56;
    let botsShootingPlayerCount = 0;

    function fireBotShotAtPlayer(b, dp) {
      if (clashBarrier.active) return false;
      if (botsShootingPlayerCount >= diffCfg.maxShooters) return false;
      const eyeOff = b.isCrouching ? 1.08 : 1.45;
      const org = new THREE.Vector3(b.x, b.y + (b.jumpOffset || 0) + eyeOff, b.z);
      const tgt = new THREE.Vector3(player.x, player.y + 1.35, player.z);
      const dirV = tgt.clone().sub(org);
      const dist3 = dirV.length() || 1;
      raycaster.set(org, dirV.divideScalar(dist3));
      raycaster.far = dist3;
      const obs = raycaster.intersectObjects(shootObstacles, false);
      if (obs.length > 0 && obs[0].distance < dist3 - 0.5) return false;

      botsShootingPlayerCount++;
      spawnTracer(org, tgt, 0xf87171);
      if (b.visual.curWpnMesh && b.visual.curWpnMesh.userData.flash) {
        const fl = b.visual.curWpnMesh.userData.flash;
        fl.visible = true; setTimeout(() => { fl.visible = false; }, 45);
      }
      if (dp < 42) SoundHooks.onShoot(b.weaponId || 'AK47');
      if (Math.random() < diffCfg.acc) {
        damagePlayer(diffCfg.dmgMin + Math.floor(Math.random() * diffCfg.dmgSpan), b.name, { x: b.x, z: b.z });
      }
      return true;
    }

    for (let i = 0; i < bots.length; i++) {
      const b = bots[i];
      if (!b.alive) {
        if (b.dying) updateDyingBot(b, dt);
        continue;
      }
      const dp = Math.hypot(player.x - b.x, player.z - b.z);
      const dc = Math.hypot(b.x - zoneCenterX, b.z - zoneCenterZ);

      if (b.glooCd > 0) b.glooCd = Math.max(0, b.glooCd - dt);
      if (b.jumpCd > 0) b.jumpCd = Math.max(0, b.jumpCd - dt);
      if (b.avoidTimer > 0) b.avoidTimer = Math.max(0, b.avoidTimer - dt);
      if (b.burstCd > 0) b.burstCd = Math.max(0, b.burstCd - dt);
      if (b.fireTimer > 0) b.fireTimer -= dt;

      // Vertical Jump Physics for Evasive Bot Jumps!
      if ((b.jumpOffset || 0) > 0 || (b.vy || 0) > 0) {
        b.vy = (b.vy || 0) - 22 * dt;
        b.jumpOffset = (b.jumpOffset || 0) + b.vy * dt;
        if (b.jumpOffset <= 0) { b.jumpOffset = 0; b.vy = 0; }
      }

      b.strafeTimer = (b.strafeTimer || 1.5) - dt;
      if (b.strafeTimer <= 0) {
        b.strafeDir = -(b.strafeDir || 1);
        b.strafeTimer = 1.1 + Math.random() * 1.4;
      }

      const outsideZone = dc > Math.max(6, zoneRadius - 8);
      const urgentZone = dc > Math.max(10, zoneRadius - 24);
      const inCombatRange = !urgentZone && !clashBarrier.active && dp < 56;

      let moveDirX = 0, moveDirZ = 0;
      let faceDirX = 0, faceDirZ = -1;
      let botSpd = 6.4;
      b.isCrouching = false;

      if (urgentZone) {
        // Priority 1: Sprint inside Safe Zone
        b.aiState = 'PATROL';
        b.coverWall = null;
        const zx = zoneCenterX - b.x, zz = zoneCenterZ - b.z, zd = Math.hypot(zx, zz) || 1;
        moveDirX = zx / zd; moveDirZ = zz / zd;
        faceDirX = moveDirX; faceDirZ = moveDirZ;
        botSpd = outsideZone ? 9.6 : 8.4;
      } else if (inCombatRange) {
        const px = player.x - b.x, pz = player.z - b.z, pd = Math.hypot(px, pz) || 1;
        const fx = px / pd, fz = pz / pd;
        const perpX = -fz, perpZ = fx;
        faceDirX = fx; faceDirZ = fz;

        // Enter combat state if currently patrolling
        if (b.aiState === 'PATROL') {
          const cov = findNearbyCoverForBot(b, player.x, player.z);
          if (cov && dp > 15 && Math.random() < 0.62) {
            b.coverX = cov.x; b.coverZ = cov.z; b.coverWall = null;
            b.aiState = 'SEEK_COVER'; b.stateTimer = 2.6;
          } else {
            b.aiState = 'ENGAGE'; b.stateTimer = 2.2;
          }
        }

        // Check if bot's Gloo Wall broke while hiding/healing
        if ((b.aiState === 'HIDE' || b.aiState === 'HEAL') && b.coverWall && b.coverWall.removed) {
          b.coverWall = null;
          if (b.glooWalls > 0 && b.glooCd <= 0 && Math.random() < diffCfg.glooChance) {
            deployBotGlooWall(b, player.x, player.z);
            b.aiState = 'HIDE';
            b.stateTimer = diffCfg.hideMin + 0.4;
          } else {
            b.aiState = 'FLANK';
            b.stateTimer = 1.6;
          }
        }

        // --- STATE: SEEK_COVER (Sprint rapidly behind wall/building/gloo) ---
        if (b.aiState === 'SEEK_COVER') {
          b.stateTimer -= dt;
          const cx = b.coverX - b.x, cz = b.coverZ - b.z, cd = Math.hypot(cx, cz);
          if (cd < 1.35 || b.stateTimer <= 0) {
            if (b.hp < (b.maxHp || 140) * 0.48 && b.medkits > 0) {
              b.aiState = 'HEAL'; b.stateTimer = 2.4; b.healTick = 0.25;
            } else {
              b.aiState = 'HIDE'; b.stateTimer = diffCfg.hideMin + Math.random() * diffCfg.hideSpan;
            }
          } else {
            moveDirX = cx / cd; moveDirZ = cz / cd;
            botSpd = 8.6;
          }
        }
        // --- STATE: HIDE (Crouch behind Gloo Wall / Cover & bait player!) ---
        else if (b.aiState === 'HIDE') {
          b.isCrouching = true;
          b.stateTimer -= dt;
          const cx = b.coverX - b.x, cz = b.coverZ - b.z, cd = Math.hypot(cx, cz);
          if (cd > 0.75) {
            moveDirX = cx / cd; moveDirZ = cz / cd;
            botSpd = 5.4;
          }
          // If player pushes right onto the bot's cover (< 6.5m), jump out & fight!
          if (dp < 6.5) {
            b.aiState = 'FLANK';
            b.stateTimer = 1.6;
            if ((b.jumpOffset || 0) <= 0.01 && b.jumpCd <= 0) { b.vy = 7.4; b.jumpCd = 2.6; }
          } else if (b.stateTimer <= 0) {
            // Pop out to PEEK_SHOOT!
            b.aiState = 'PEEK_SHOOT';
            b.stateTimer = diffCfg.peekDur;
            b.burstLeft = diffCfg.burstMin + Math.floor(Math.random() * (diffCfg.burstMax - diffCfg.burstMin + 1));
            b.burstCd = 0.18;
          }
        }
        // --- STATE: HEAL (Crouch behind cover & use Medkit with green glow!) ---
        else if (b.aiState === 'HEAL') {
          b.isCrouching = true;
          b.stateTimer -= dt;
          b.healTick = (b.healTick || 0) - dt;
          const cx = b.coverX - b.x, cz = b.coverZ - b.z, cd = Math.hypot(cx, cz);
          if (cd > 0.85) {
            moveDirX = cx / cd; moveDirZ = cz / cd;
            botSpd = 5.0;
          }
          if (b.healTick <= 0 && dp < 65) {
            b.healTick = 0.42;
            spawnParticle(
              new THREE.Vector3(b.x + (Math.random() - 0.5) * 0.5, b.y + 0.9, b.z + (Math.random() - 0.5) * 0.5),
              new THREE.Vector3(0, 2.2, 0), 0x22c55e, 0.16, 0.55
            );
          }
          // Cancel medkit if player rushes around cover right in bot's face!
          if (dp < 7.5) {
            b.aiState = 'FLANK'; b.stateTimer = 1.6;
          } else if (b.stateTimer <= 0) {
            b.medkits = Math.max(0, b.medkits - 1);
            b.hp = Math.min(b.maxHp || 140, b.hp + 65);
            b.aiState = 'PEEK_SHOOT';
            b.stateTimer = diffCfg.peekDur;
            b.burstLeft = diffCfg.burstMin + 1;
            b.burstCd = 0.16;
          }
        }
        // --- STATE: PEEK_SHOOT (Step out left/right, fire burst, then duck back!) ---
        else if (b.aiState === 'PEEK_SHOOT') {
          b.stateTimer -= dt;
          const pDir = b.peekDir || 1;
          const peekX = b.coverX + perpX * pDir * 2.55;
          const peekZ = b.coverZ + perpZ * pDir * 2.55;
          const dxP = peekX - b.x, dzP = peekZ - b.z, dP = Math.hypot(dxP, dzP);
          if (dP > 0.55) {
            moveDirX = dxP / dP; moveDirZ = dzP / dP;
            botSpd = 6.8;
          }

          if (dP < 1.35 && b.burstLeft > 0 && b.burstCd <= 0) {
            const fired = fireBotShotAtPlayer(b, dp);
            b.burstCd = 0.21;
            if (fired) b.burstLeft--;
            else {
              // Blocked even while peeking -> switch peek side or flank!
              b.peekDir = -pDir;
              b.burstLeft--;
            }
          }

          if (b.burstLeft <= 0 || b.stateTimer <= 0) {
            // Immediately duck back behind cover & switch side for next peek!
            b.peekDir = -pDir;
            if (b.hp < (b.maxHp || 140) * 0.48 && b.medkits > 0) {
              b.aiState = 'HEAL'; b.stateTimer = 2.4; b.healTick = 0.2;
            } else if (dp > 44) {
              b.aiState = 'ENGAGE'; b.stateTimer = 1.8;
            } else {
              b.aiState = 'HIDE'; b.stateTimer = diffCfg.hideMin + Math.random() * diffCfg.hideSpan;
            }
          }
        }
        // --- STATE: ENGAGE / FLANK (Active Strafing + Jump-Shots + Seeking Cover!) ---
        else {
          b.stateTimer -= dt;
          const sx = perpX * (b.strafeDir || 1), sz = perpZ * (b.strafeDir || 1);
          if (dp > 22) {
            moveDirX = fx * 0.72 + sx * 0.68;
            moveDirZ = fz * 0.72 + sz * 0.68;
            botSpd = 7.0;
          } else if (dp >= 9.5) {
            moveDirX = sx * 0.94 + fx * 0.14;
            moveDirZ = sz * 0.94 + fz * 0.14;
            botSpd = 6.2;
          } else {
            moveDirX = -fx * 0.55 + sx * 0.84;
            moveDirZ = -fz * 0.55 + sz * 0.84;
            botSpd = 6.0;
          }

          // Close-range tactical jump while shooting!
          if (dp < 16 && (b.jumpOffset || 0) <= 0.01 && b.jumpCd <= 0 && Math.random() < diffCfg.jumpChance * dt * 2.2) {
            b.vy = 7.5;
            b.jumpCd = 3.2;
          }

          // Fire crisp tactical burst
          if (b.fireTimer <= 0 && b.burstLeft <= 0) {
            b.burstLeft = diffCfg.burstMin + Math.floor(Math.random() * (diffCfg.burstMax - diffCfg.burstMin + 1));
            b.burstCd = 0;
            b.fireTimer = diffCfg.cdMin + Math.random() * diffCfg.cdSpan;
          }
          if (b.burstLeft > 0 && b.burstCd <= 0) {
            fireBotShotAtPlayer(b, dp);
            b.burstLeft--;
            b.burstCd = 0.20;
            // After firing a burst, proactively duck into nearby cover like a real player!
            if (b.burstLeft <= 0 && dp > 12) {
              const cov = findNearbyCoverForBot(b, player.x, player.z);
              if (cov) {
                b.coverX = cov.x; b.coverZ = cov.z; b.coverWall = null;
                b.aiState = 'SEEK_COVER'; b.stateTimer = 2.4;
              }
            }
          }
        }
      } else {
        // Out of combat -> Patrol & Bot-vs-Bot firefights
        b.aiState = 'PATROL';
        b.coverWall = null;
        if (Math.hypot(b.targetX - b.x, b.targetZ - b.z) < 6 || Math.hypot(b.targetX - zoneCenterX, b.targetZ - zoneCenterZ) > Math.max(12, zoneRadius - 16)) {
          for (let tries = 0; tries < 10; tries++) {
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * Math.max(12, zoneRadius - 18);
            const nx = zoneCenterX + Math.cos(a) * r, nz = zoneCenterZ + Math.sin(a) * r;
            if (!isInsideBuildingFootprint(nx, nz, 2.0)) { b.targetX = nx; b.targetZ = nz; break; }
          }
        }
        const tx = b.targetX - b.x, tz = b.targetZ - b.z, td = Math.hypot(tx, tz) || 1;
        moveDirX = tx / td; moveDirZ = tz / td;
        faceDirX = moveDirX; faceDirZ = moveDirZ;
        botSpd = 6.0;

        if (gameMode === 'br' && b.fireTimer <= 0) {
          let rival = null, rivalDist = 36;
          for (let j = 0; j < bots.length; j++) {
            if (j === i || !bots[j].alive) continue;
            const dR = Math.hypot(bots[j].x - b.x, bots[j].z - b.z);
            if (dR < rivalDist) { rivalDist = dR; rival = bots[j]; }
          }
          if (rival) {
            b.fireTimer = 1.65 + Math.random() * 1.4;
            const org = new THREE.Vector3(b.x, b.y + 1.45, b.z);
            const tgt = new THREE.Vector3(rival.x, rival.y + 1.35, rival.z);
            if (dp < 95) spawnTracer(org, tgt, 0xfbbf24);
            if (Math.random() < 0.36) damageBot(rival, 18 + Math.floor(Math.random() * 16), false, tgt, b.name);
          } else {
            b.fireTimer = 1.0;
          }
        }
      }

      if (b.avoidTimer > 0 && b.aiState !== 'HIDE' && b.aiState !== 'HEAL') {
        const ang = (b.avoidSign || 1) * 1.32;
        const cA = Math.cos(ang), sA = Math.sin(ang);
        const rx = moveDirX * cA - moveDirZ * sA;
        const rz = moveDirX * sA + moveDirZ * cA;
        moveDirX = rx; moveDirZ = rz;
        if (!inCombatRange) { faceDirX = moveDirX; faceDirZ = moveDirZ; }
      }

      const mLen = Math.hypot(moveDirX, moveDirZ);
      const isMoving = mLen > 0.05;
      if (isMoving) {
        const stepX = (moveDirX / mLen) * botSpd * dt;
        const stepZ = (moveDirZ / mLen) * botSpd * dt;
        const hitWall = stepAvoidWalls(b, stepX, stepZ);
        if (hitWall) {
          if (b.aiState === 'HIDE' || b.aiState === 'HEAL') {
            // Reached cover wall cleanly — stay tucked!
          } else if (b.avoidTimer <= 0.15) {
            b.avoidSign = (Math.random() < 0.5 ? 1 : -1);
            b.avoidTimer = 0.95;
            b.strafeDir = -b.strafeDir;
          }
        }
        b.walkPhase += dt * (botSpd * 1.2);
        b.visual.legL.rotation.x = Math.sin(b.walkPhase) * 0.55;
        b.visual.legR.rotation.x = -Math.sin(b.walkPhase) * 0.55;
      } else {
        resolveWalls(b);
      }

      b.visual.root.rotation.y = Math.atan2(-faceDirX, -faceDirZ);
      b.y = getSupportHeight(b.x, b.z, b.y + 0.5);

      // Sync Bot Crouch / Jump Visuals & Dynamic Hitboxes!
      b.visual.isCrouching = !!b.isCrouching;
      b.visual.isJumping = (b.jumpOffset || 0) > 0.06;
      b.visual.rig.position.y = b.isCrouching ? -0.34 : 0;
      if (b.visual.headHit) b.visual.headHit.position.y = b.isCrouching ? 1.26 : 1.66;
      if (b.visual.bodyHit) b.visual.bodyHit.position.y = b.isCrouching ? 0.64 : 0.86;
      if (b.visual.glbWeaponMount) b.visual.glbWeaponMount.position.y = b.isCrouching ? 0.88 : 1.18;

      const maxBotVis = isScoped ? 320 : (isSmoothGfx ? 185 : 290);
      b.visual.root.visible = (dp < maxBotVis);
      if (b.visual.root.visible) {
        b.visual.root.position.set(b.x, b.y + (b.jumpOffset || 0), b.z);
        if (dp < animMaxDist && (!isSmoothGfx || dp < 20 || ((_frameTick + i) & 1) === 0)) {
          setCharacterAnim(b.visual, isMoving ? 'move' : 'idle', isSmoothGfx && dp >= 20 ? dt * 2 : dt, botSpd);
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
      document.body.appendChild(modal);
    }
    if (!modal.dataset.studioReady) {
      modal.dataset.studioReady = '1';
      modal.className = '';
      modal.style.cssText = 'display:none; position:fixed; inset:0; z-index:9999; pointer-events:none; background:transparent;';
      modal.innerHTML = `
        <div class="modal-card vault-studio-card vault-panel" style="position:absolute; left:10px; top:10px; bottom:10px; width:min(44vw,340px); max-height:none; pointer-events:auto; display:flex; flex-direction:column; background:linear-gradient(160deg,rgba(10,15,28,0.68),rgba(9,13,24,0.76)); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); border:1.5px solid rgba(250,204,21,0.38); border-radius:18px; padding:12px; color:#f8fafc; box-shadow:0 18px 46px rgba(0,0,0,0.52);">
          <div class="modal-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; flex-shrink:0;">
            <h2 style="margin:0; font-size:15px; font-weight:900; letter-spacing:0.8px; color:#fde047;">CUSTOMIZE</h2>
            <button id="close-vault-btn" style="padding:5px 12px; border:1px solid rgba(255,255,255,0.22); border-radius:9px; background:#1e293b; color:#ffffff; font-size:11px; font-weight:900; cursor:pointer;">BACK</button>
          </div>
          <div class="vault-tabs" style="display:flex; gap:5px; margin-bottom:8px; flex-shrink:0;">
            <button class="vault-tab active" data-vtab="char" style="flex:1; padding:7px 4px; border:none; border-radius:9px; font-weight:900; font-size:10px; cursor:pointer;">CHARACTER</button>
            <button class="vault-tab" data-vtab="guns" style="flex:1; padding:7px 4px; border:none; border-radius:9px; font-weight:900; font-size:10px; cursor:pointer;">GUN SKINS</button>
            <button class="vault-tab" data-vtab="gloo" style="flex:1; padding:7px 4px; border:none; border-radius:9px; font-weight:900; font-size:10px; cursor:pointer;">GLOO WALL</button>
          </div>
          <div id="vault-status-msg" style="display:none; font-size:11px; font-weight:800; margin-bottom:6px; text-align:center; flex-shrink:0;"></div>
          <div id="vault-content" class="vault-grid" style="flex:1; display:flex; flex-direction:column; gap:7px; overflow-y:auto; padding-right:2px; touch-action:pan-y;"></div>
        </div>
        <div class="vault-rotate-hint" style="position:absolute; right:18px; bottom:14px; pointer-events:none; padding:6px 14px; border-radius:99px; background:rgba(15,23,42,0.78); border:1px solid rgba(250,204,21,0.45); color:#fde047; font-size:10px; font-weight:900; letter-spacing:0.8px;">DRAG TO ROTATE 360°</div>`;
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
      t.style.background = isAct ? 'linear-gradient(135deg,#facc15,#f97316)' : 'rgba(255,255,255,0.08)';
      t.style.color = isAct ? '#0f172a' : '#cbd5e1';
    });

    if (activeVaultTab === 'char') {
      CHARACTER_SKINS.forEach(ch => {
        const eq = loadoutState.charId === ch.id;
        const card = document.createElement('div');
        card.className = 'vault-card' + (eq ? ' equipped' : '');
        card.style.cssText = 'flex-shrink:0; display:flex; justify-content:space-between; align-items:center; padding:11px 13px; border-radius:12px; background:' + (eq ? 'rgba(249,115,22,0.18)' : 'rgba(255,255,255,0.06)') + '; border:1px solid ' + (eq ? '#facc15' : 'rgba(255,255,255,0.12)') + '; color:#f8fafc; cursor:pointer;';
        card.innerHTML = `<div><strong style="font-size:12px;">${ch.name}</strong></div><button class="vault-eq-btn" style="padding:5px 11px; border:none; border-radius:8px; background:${eq ? '#16a34a' : '#f97316'}; color:#fff; font-weight:900; font-size:10px; cursor:pointer;">${eq ? 'EQUIPPED' : 'EQUIP'}</button>`;
        card.addEventListener('click', e => {
          e.stopPropagation();
          SoundHooks.onClick();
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
        row.style.cssText = 'flex-shrink:0; padding:10px 12px; border-radius:12px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12);';
        const curSkin = loadoutState.gunSkins[wId] || 'default';
        let chips = '';
        GUN_SKINS[wId].forEach(sk => {
          const isAct = curSkin === sk.id;
          chips += `<button class="skin-chip ${isAct ? 'active' : ''}" data-w="${wId}" data-s="${sk.id}" style="padding:5px 10px; border-radius:8px; border:1px solid ${isAct ? '#facc15' : 'rgba(255,255,255,0.18)'}; background:${isAct ? 'linear-gradient(135deg,#f97316,#ea580c)' : 'rgba(15,23,42,0.75)'}; color:#fff; font-size:11px; font-weight:800; cursor:pointer;">${sk.name}</button>`;
        });
        row.innerHTML = `<div class="vgr-title" style="font-weight:900; font-size:11px; color:#fde047; margin-bottom:6px; letter-spacing:0.6px;">${wId}</div><div class="vgr-chips" style="display:flex; flex-wrap:wrap; gap:6px;">${chips}</div>`;
        row.querySelectorAll('.skin-chip').forEach(btn => {
          btn.addEventListener('click', e => {
            e.stopPropagation();
            SoundHooks.onClick();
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
        card.style.cssText = 'flex-shrink:0; display:flex; justify-content:space-between; align-items:center; padding:11px 13px; border-radius:12px; background:' + (eq ? 'rgba(249,115,22,0.18)' : 'rgba(255,255,255,0.06)') + '; border:1px solid ' + (eq ? '#facc15' : 'rgba(255,255,255,0.12)') + '; color:#f8fafc;';
        card.innerHTML = `<div><strong style="font-size:12px;">${gl.name}</strong></div><button class="vault-eq-btn" style="padding:5px 11px; border:none; border-radius:8px; background:${eq ? '#16a34a' : '#f97316'}; color:#fff; font-weight:900; font-size:10px; cursor:pointer;">${eq ? 'EQUIPPED' : 'EQUIP'}</button>`;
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
    SoundHooks.onClick();
    isVaultOpen = true;
    lobbyZoomed = false;
    lobbyCharYaw = LOBBY_FRONT_YAW + 0.16; // Stylish angled hero pose facing camera
    if (phase === 'LOBBY') elLobby.style.display = 'none';
    setVaultStatus('');
    renderVaultModal();
    modal.style.display = 'flex';
    modal.classList.remove('studio-open');
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('studio-open')));
  }

  function closeVaultModal() {
    isVaultOpen = false;
    SoundHooks.onClick();
    const modal = document.getElementById('vault-modal');
    if (modal) {
      modal.classList.remove('studio-open');
      setTimeout(() => { if (!isVaultOpen) modal.style.display = 'none'; }, 240);
    }
    if (phase === 'LOBBY') {
      elLobby.style.display = 'block';
      equipVisualWeapon(playerVisual, 'AK47');
    }
  }

  const vaultBtnEl = document.getElementById('lobby-vault-btn');
  if (vaultBtnEl) {
    vaultBtnEl.style.pointerEvents = 'auto';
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
    /* Right side is live 3D rotate area; Studio closes via BACK button */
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

  function setProfileStatus(msg, isErr = false) {
    const el = document.getElementById('profile-status-msg');
    if (!el) return;
    el.style.color = isErr ? '#dc2626' : '#15803d';
    el.textContent = msg;
    el.style.display = msg ? 'block' : 'none';
    if (msg) setTimeout(() => { if (el.textContent === msg) el.style.display = 'none'; }, 2600);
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
      const liveAge = computeCurrentAge(profileState.baseAge, profileState.ageSetAt);
      const ageBadge = liveAge !== null
        ? `<span style="padding:2px 8px; border-radius:999px; background:#ede9fe; color:#5b21b6; font-size:10px; font-weight:900;">AGE ${liveAge >= 60 ? '60+' : liveAge}</span>`
        : '';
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
              ${ageBadge}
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
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px;">
            <span style="font-size:11px; font-weight:900; color:#334155;">CHANGE NICKNAME</span>
            <span style="font-size:10px; font-weight:800; color:#ea580c;">Cost: ${RENAME_COST_DIAMONDS} Dia + ${RENAME_COST_GOLD} Gold</span>
          </div>
          <div style="display:flex; gap:6px;">
            <input id="prof-edit-name" type="text" maxlength="16" value="${escHtml(profileState.name)}" placeholder="New Nickname (3-16 chars)" style="flex:1; padding:7px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:12px; font-weight:700; color:#0f172a; background:#fff; user-select:text; -webkit-user-select:text; touch-action:auto;" />
            <button id="btn-rename-nick" style="padding:7px 12px; border:none; border-radius:8px; background:linear-gradient(135deg,#f97316,#ea580c); color:#fff; font-weight:900; font-size:11px; cursor:pointer; white-space:nowrap;">RENAME</button>
          </div>
          <div style="display:flex; gap:6px; margin-top:2px;">
            <input id="prof-edit-bio" type="text" maxlength="40" value="${escHtml(profileState.bio)}" placeholder="Your Signature / Bio (Free)" style="flex:1; padding:7px 10px; border-radius:8px; border:1px solid #cbd5e1; font-size:12px; color:#0f172a; background:#fff; user-select:text; -webkit-user-select:text; touch-action:auto;" />
            <button id="btn-save-bio" style="padding:7px 12px; border:none; border-radius:8px; background:#0f172a; color:#fde047; font-weight:800; font-size:11px; cursor:pointer; white-space:nowrap;">SAVE BIO</button>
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

      const renameBtn = wrap.querySelector('#btn-rename-nick');
      const nameField = wrap.querySelector('#prof-edit-name');
      let renameArmed = false;
      let renameArmTimer = null;

      nameField?.addEventListener('input', () => {
        renameArmed = false;
        clearTimeout(renameArmTimer);
        if (renameBtn) {
          renameBtn.textContent = 'RENAME';
          renameBtn.style.background = 'linear-gradient(135deg,#f97316,#ea580c)';
        }
      });

      renameBtn?.addEventListener('click', () => {
        const nm = (nameField?.value || '').trim().replace(/\s+/g, ' ');
        if (nm.length < 3 || nm.length > 16) {
          setProfileStatus('Nickname must be 3 to 16 characters!', true);
          return;
        }
        if (nm === profileState.name) {
          setProfileStatus('Enter a new nickname first.', true);
          return;
        }
        if (profileState.diamonds < RENAME_COST_DIAMONDS || profileState.gold < RENAME_COST_GOLD) {
          setProfileStatus(`Need ${RENAME_COST_DIAMONDS} Diamonds & ${RENAME_COST_GOLD} Gold!`, true);
          return;
        }
        if (!renameArmed) {
          renameArmed = true;
          renameBtn.textContent = `CONFIRM (-${RENAME_COST_DIAMONDS}D -${RENAME_COST_GOLD}G)`;
          renameBtn.style.background = 'linear-gradient(135deg,#16a34a,#15803d)';
          setProfileStatus('Tap again to confirm rename!', false);
          clearTimeout(renameArmTimer);
          renameArmTimer = setTimeout(() => {
            renameArmed = false;
            if (renameBtn) {
              renameBtn.textContent = 'RENAME';
              renameBtn.style.background = 'linear-gradient(135deg,#f97316,#ea580c)';
            }
          }, 4000);
          return;
        }
        clearTimeout(renameArmTimer);
        profileState.diamonds -= RENAME_COST_DIAMONDS;
        profileState.gold -= RENAME_COST_GOLD;
        profileState.name = nm;
        settings.playerName = nm;
        saveProfileState();
        syncLobbyProfileUI();
        SoundHooks.onBuy();
        if (window.XShootBackend && typeof window.XShootBackend.syncNow === 'function') {
          window.XShootBackend.syncNow();
        }
        renderProfileModal();
        setProfileStatus(`Renamed to ${nm}! (-${RENAME_COST_DIAMONDS} Dia, -${RENAME_COST_GOLD} Gold)`);
      });

      wrap.querySelector('#btn-save-bio')?.addEventListener('click', () => {
        const bio = (wrap.querySelector('#prof-edit-bio')?.value || '').trim();
        profileState.bio = bio || 'Ready for Booyah!';
        saveProfileState();
        SoundHooks.onClick();
        setProfileStatus('Bio Saved!');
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
      const featList = Array.isArray(GAME_ABOUT_INFO.features) ? GAME_ABOUT_INFO.features.filter(Boolean) : [];
      const featHtml = featList
        .map(f => `<li style="margin:3px 0; color:#334155;">${escHtml(f)}</li>`)
        .join('');
      const subParts = [];
      if (GAME_ABOUT_INFO.build) subParts.push(escHtml(GAME_ABOUT_INFO.build));
      if (GAME_ABOUT_INFO.developer) subParts.push(`By <strong>${escHtml(GAME_ABOUT_INFO.developer)}</strong>`);
      const aboutWrap = document.createElement('div');
      aboutWrap.style.cssText = 'display:flex; flex-direction:column; gap:10px;';
      aboutWrap.innerHTML = `
        <div style="padding:12px; border-radius:14px; background:linear-gradient(135deg,#fff7ed,#eff6ff); border:1px solid rgba(249,115,22,0.28); display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div>
            <strong style="font-size:15px; color:#0f172a;">${escHtml(GAME_ABOUT_INFO.title)}</strong>
            ${subParts.length ? `<div style="font-size:11px; color:#475569; margin-top:2px;">${subParts.join(' • ')}</div>` : ''}
          </div>
          ${GAME_ABOUT_INFO.version ? `<span style="padding:4px 10px; border-radius:999px; background:linear-gradient(135deg,#f97316,#ea580c); color:#fff; font-size:12px; font-weight:900;">${escHtml(GAME_ABOUT_INFO.version)}</span>` : ''}
        </div>

        ${GAME_ABOUT_INFO.description ? `
        <div style="padding:10px 12px; border-radius:12px; background:#f8fafc; border:1px solid rgba(15,23,42,0.12);">
          <div style="font-size:11px; font-weight:900; color:#0f172a; margin-bottom:4px;">ABOUT THIS GAME</div>
          <p style="margin:0; font-size:12px; line-height:1.5; color:#334155; white-space:pre-line;">${escHtml(GAME_ABOUT_INFO.description)}</p>
        </div>` : ''}

        ${featHtml ? `
        <div style="padding:10px 12px; border-radius:12px; background:#f8fafc; border:1px solid rgba(15,23,42,0.12);">
          <div style="font-size:11px; font-weight:900; color:#0f172a; margin-bottom:4px;">KEY FEATURES</div>
          <ul style="margin:0; padding-left:18px; font-size:12px; line-height:1.45;">${featHtml}</ul>
        </div>` : ''}

        ${GAME_ABOUT_INFO.whatsNew ? `
        <div style="padding:10px 12px; border-radius:12px; background:#f0fdf4; border:1px solid #bbf7d0;">
          <div style="font-size:11px; font-weight:900; color:#166534; margin-bottom:3px;">WHAT'S NEW</div>
          <div style="font-size:12px; color:#14532d; line-height:1.45; white-space:pre-line;">${escHtml(GAME_ABOUT_INFO.whatsNew)}</div>
        </div>` : ''}

        ${GAME_ABOUT_INFO.mapInfo ? `
        <div style="padding:8px 12px; border-radius:10px; background:#f1f5f9; font-size:11px; color:#475569;">
          <strong>MAP:</strong> ${escHtml(GAME_ABOUT_INFO.mapInfo)}
        </div>` : ''}

        ${GAME_ABOUT_INFO.customNote ? `
        <div style="padding:10px 12px; border-radius:12px; background:#eff6ff; border:1px solid #bfdbfe;">
          <div style="font-size:11px; font-weight:900; color:#1d4ed8; margin-bottom:3px;">OFFICIAL NOTE</div>
          <div style="font-size:12px; color:#1e3a8a; line-height:1.45; white-space:pre-line;">${escHtml(GAME_ABOUT_INFO.customNote)}</div>
        </div>` : ''}

        ${GAME_ABOUT_INFO.showUpdateBtn !== false ? `<button id="btn-check-app-update" style="padding:10px 14px; border:none; border-radius:10px; background:linear-gradient(135deg,#0284c7,#2563eb); color:#fff; font-size:12px; font-weight:900; letter-spacing:0.8px; cursor:pointer;">CHECK FOR UPDATES</button>` : ''}
      `;
      box.appendChild(aboutWrap);
      aboutWrap.querySelector('#btn-check-app-update')?.addEventListener('click', () => {
        closeProfileModal();
        checkAppUpdate(true);
      });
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
      profBtn.style.cssText = 'width:42px; height:42px; border-radius:13px; border:1px solid rgba(250,204,21,0.38); background:rgba(15,23,42,0.82); color:#fde047; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; pointer-events:auto; position:relative; z-index:999; box-shadow:0 6px 18px rgba(0,0,0,0.4); flex-shrink:0;';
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
    const charPlate = document.getElementById('lobby-char-plate');
    if (charPlate) {
      bindTap(charPlate, openProfileModal);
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
     LOBBY ENHANCEMENTS: MODE SWITCHER, DAILY BONUS, LUCKY SPIN, TIME, ZOOM & EMOTE
     ========================================================================= */
  const DAILY_BONUS_KEY = 'xshoot_daily_claim_v1';
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }
  function isDailyClaimed() {
    try { return localStorage.getItem(DAILY_BONUS_KEY) === getTodayKey(); } catch { return false; }
  }
  function updateDailyDot() {
    const dot = document.getElementById('daily-dot');
    if (dot) dot.style.display = isDailyClaimed() ? 'none' : 'block';
  }

  // Mode Switcher + Per-Mode Big Map & Small Arena Location Selector!
  function updateLobbyModeAndMapUI() {
    const allowed = MODE_ALLOWED_MAPS[gameMode] || ['grand'];
    if (!allowed.includes(modeMapSelection[gameMode])) modeMapSelection[gameMode] = allowed[0];
    const mz = getActiveMapZone();

    document.querySelectorAll('.mode-chip').forEach(b => b.classList.toggle('active', b.dataset.mode === gameMode));
    const mapNameEl = document.getElementById('lobby-map-name');
    const descEl    = document.getElementById('mode-desc-pill');
    const subEl     = document.getElementById('start-sub-txt');

    if (mapNameEl) {
      mapNameEl.textContent = mz.isBig ? `${mz.name} (BIG)` : mz.name;
    }
    if (descEl) {
      if (gameMode === 'br') {
        descEl.textContent = mz.isBig ? 'ALL 5 ZONES • 20 BOTS • PLANE' : `MINI BR • 10 BOTS • ${mz.name}`;
      } else if (gameMode === 'clash') {
        descEl.textContent = `1v4 ARENA • INSTANT FIGHT • ${mz.name}`;
      } else {
        descEl.textContent = `INFINITE AMMO • RESPAWN BOTS • ${mz.name}`;
      }
    }
    if (subEl) {
      subEl.textContent = gameMode === 'clash' ? 'START CLASH' : (gameMode === 'training' ? 'START TRAINING' : (mz.isBig ? 'TAP TO DEPLOY' : 'START MINI BR'));
    }
  }

  function renderMapPickerModal() {
    const grid = document.getElementById('map-picker-grid');
    const titleEl = document.getElementById('mp-modal-title');
    const subEl = document.getElementById('mp-modal-sub');
    if (!grid) return;

    const modeTitle = gameMode === 'clash' ? 'CLASH 1v4 ARENAS' : (gameMode === 'training' ? 'TRAINING LOCATIONS' : 'BATTLE ROYALE MAPS');
    if (titleEl) titleEl.textContent = modeTitle;
    if (subEl) {
      subEl.textContent = gameMode === 'br'
        ? 'Select the Big Grand Island or any Small Arena for Fast Mini BR'
        : 'Pick any location — Lobby & Match deploy directly there!';
    }

    const allowed = MODE_ALLOWED_MAPS[gameMode] || ['grand'];
    const currentId = modeMapSelection[gameMode];
    grid.innerHTML = '';

    allowed.forEach(mId => {
      const z = MAP_ZONES[mId];
      if (!z) return;
      const isSel = (mId === currentId);
      const tile = document.createElement('button');
      tile.className = 'mp-tile' + (z.isBig ? ' big-map-tile' : '') + (isSel ? ' selected' : '');
      const badgeCls = isSel ? 'active-tag' : (z.isBig ? 'big' : 'small');
      const badgeTxt = isSel ? 'SELECTED' : (z.isBig ? 'BIG MAP' : 'SMALL MAP');
      tile.innerHTML = `
        <div class="mp-tile-top">
          <span class="mp-tile-name">${z.name}</span>
          <span class="mp-badge ${badgeCls}">${badgeTxt}</span>
        </div>
        <div class="mp-tile-desc">${z.desc}</div>
      `;
      tile.addEventListener('click', e => {
        e.stopPropagation();
        modeMapSelection[gameMode] = mId;
        SoundHooks.onClick();
        updateLobbyModeAndMapUI();
        if (phase === 'LOBBY') positionLobbyAtSelectedZone(false);
        const modal = document.getElementById('map-picker-modal');
        if (modal) modal.style.display = 'none';
      });
      grid.appendChild(tile);
    });
  }

  function openMapPickerModal() {
    const modal = document.getElementById('map-picker-modal');
    if (!modal) return;
    stopAllFiring();
    SoundHooks.onClick();
    renderMapPickerModal();
    modal.style.display = 'flex';
  }

  const btnOpenMapPicker = document.getElementById('btn-open-map-picker');
  if (btnOpenMapPicker) bindTap(btnOpenMapPicker, openMapPickerModal);
  const btnCloseMapPicker = document.getElementById('close-map-picker-btn');
  if (btnCloseMapPicker) {
    btnCloseMapPicker.addEventListener('click', () => {
      const modal = document.getElementById('map-picker-modal');
      if (modal) modal.style.display = 'none';
    });
  }
  const mapPickerModalEl = document.getElementById('map-picker-modal');
  if (mapPickerModalEl) {
    mapPickerModalEl.addEventListener('click', e => {
      if (e.target === mapPickerModalEl) mapPickerModalEl.style.display = 'none';
    });
  }

  document.querySelectorAll('.mode-chip').forEach(btn => {
    bindTap(btn, () => {
      const m = btn.dataset.mode || 'br';
      gameMode = m;
      SoundHooks.onClick();
      updateLobbyModeAndMapUI();
      if (phase === 'LOBBY') positionLobbyAtSelectedZone(false);
    });
  });

  // Daily Login Bonus Button (+500 Gold & +25 Diamonds once per day)
  const lobbyDailyBtn = document.getElementById('lobby-daily-btn');
  if (lobbyDailyBtn) {
    bindTap(lobbyDailyBtn, () => {
      if (isDailyClaimed()) {
        SoundHooks.onClick();
        emoteBubble.textContent = 'DAILY CLAIMED!';
        emoteBubble.style.opacity = '1';
        setTimeout(() => { emoteBubble.style.opacity = '0'; }, 1300);
        return;
      }
      try { localStorage.setItem(DAILY_BONUS_KEY, getTodayKey()); } catch {}
      profileState.gold += 500;
      profileState.diamonds += 25;
      saveProfileState();
      syncLobbyProfileUI();
      updateDailyDot();
      SoundHooks.onBuy();
      emoteBubble.textContent = '+500 GOLD  +25 DIA!';
      emoteBubble.style.opacity = '1';
      setTimeout(() => { emoteBubble.style.opacity = '0'; }, 1800);
    });
  }

  // Lobby Time-of-Day Cycle Button (Sunset -> Night -> Day)
  const lobbyTimeBtn = document.getElementById('lobby-time-btn');
  if (lobbyTimeBtn) {
    bindTap(lobbyTimeBtn, () => {
      const order = ['sunset', 'night', 'day'];
      const next = order[(order.indexOf(settings.timeOfDay) + 1) % order.length];
      SoundHooks.onClick();
      applyTimeOfDay(next);
      saveSettingsState();
    });
  }

  // Lobby Camera Zoom Toggle (Close-up Face/Outfit inspection)
  const lobbyZoomBtn = document.getElementById('lobby-zoom-btn');
  if (lobbyZoomBtn) {
    bindTap(lobbyZoomBtn, () => {
      lobbyZoomed = !lobbyZoomed;
      lobbyZoomBtn.classList.toggle('active', lobbyZoomed);
      SoundHooks.onClick();
    });
  }

  // Lobby Emote Preview Button
  const lobbyEmoteBtn = document.getElementById('lobby-emote-btn');
  const LOBBY_EMOTES = ['BOOYAH!', 'PRO PLAYER', 'INDIA EDITION', 'READY TO FIGHT', 'HEADSHOT KING'];
  let lobbyEmoteIdx = 0;
  if (lobbyEmoteBtn) {
    bindTap(lobbyEmoteBtn, () => {
      SoundHooks.onLoot();
      const txt = LOBBY_EMOTES[lobbyEmoteIdx % LOBBY_EMOTES.length];
      lobbyEmoteIdx++;
      emoteBubble.textContent = txt;
      emoteBubble.style.opacity = '1';
      lobbyCharYaw += Math.PI * 2; // Smooth flourish spin vibe
      setTimeout(() => { emoteBubble.style.opacity = '0'; }, 1500);
    });
  }

  // Lucky Spin Modal (Spend 200 Gold to win Gold, Diamonds or Bonus XP!)
  const SPIN_REWARDS = [
    { label: '+100 GOLD',    gold: 100, dia: 0,  xp: 0  },
    { label: '+350 GOLD',    gold: 350, dia: 0,  xp: 0  },
    { label: '+15 DIAMONDS', gold: 0,   dia: 15, xp: 0  },
    { label: '+40 DIAMONDS', gold: 0,   dia: 40, xp: 0  },
    { label: '+120 XP',      gold: 0,   dia: 0,  xp: 120 },
    { label: 'JACKPOT +800G',gold: 800, dia: 25, xp: 50 }
  ];
  let isSpinning = false;

  function openSpinModal() {
    let modal = document.getElementById('spin-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'spin-modal';
      modal.className = 'modal-backdrop';
      modal.style.cssText = 'display:none; position:fixed; inset:0; z-index:9999; background:rgba(9,13,22,0.78); backdrop-filter:blur(6px); align-items:center; justify-content:center; padding:12px;';
      modal.innerHTML = `
        <div class="modal-card" style="width:min(92vw,390px); background:linear-gradient(155deg,#0f172a,#1e293b); border:1.5px solid rgba(250,204,21,0.5); border-radius:18px; padding:16px; color:#f8fafc; text-align:center;">
          <div class="modal-head" style="margin-bottom:10px;">
            <h2 style="margin:0; font-size:16px; color:#fde047; letter-spacing:0.8px;">LUCKY ROYALE SPIN</h2>
            <button id="close-spin-btn" class="close-x dark-x">X</button>
          </div>
          <div style="font-size:11px; color:#cbd5e1; margin-bottom:10px;">
            GOLD: <strong id="spin-gold-val" style="color:#fde047;">0</strong> &nbsp;|&nbsp; DIA: <strong id="spin-dia-val" style="color:#38bdf8;">0</strong>
          </div>
          <div id="spin-grid" style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-bottom:12px;"></div>
          <div id="spin-result-txt" style="min-height:20px; font-size:12px; font-weight:900; color:#4ade80; margin-bottom:10px;"></div>
          <button id="btn-do-spin" class="btn-primary" style="width:100%; padding:11px; font-size:13px;">SPIN (200 GOLD)</button>
        </div>`;
      document.body.appendChild(modal);

      modal.querySelector('#close-spin-btn').addEventListener('click', () => { modal.style.display = 'none'; });
      modal.addEventListener('click', e => { if (e.target === modal) modal.style.display = 'none'; });
      modal.querySelector('#btn-do-spin').addEventListener('click', () => {
        if (isSpinning) return;
        if (profileState.gold < 200) {
          modal.querySelector('#spin-result-txt').style.color = '#f87171';
          modal.querySelector('#spin-result-txt').textContent = 'Not enough Gold! Play matches or claim Daily.';
          return;
        }
        isSpinning = true;
        profileState.gold -= 200;
        saveProfileState(); syncLobbyProfileUI();
        modal.querySelector('#spin-gold-val').textContent = profileState.gold.toLocaleString('en-IN');
        modal.querySelector('#spin-result-txt').textContent = 'SPINNING...';
        modal.querySelector('#spin-result-txt').style.color = '#fde047';

        const cards = Array.from(modal.querySelectorAll('.spin-tile'));
        const winIdx = Math.floor(Math.random() * SPIN_REWARDS.length);
        let step = 0;
        const totalSteps = 14 + winIdx;
        const iv = setInterval(() => {
          cards.forEach((c, ci) => {
            const hl = (step % cards.length) === ci;
            c.style.borderColor = hl ? '#facc15' : 'rgba(255,255,255,0.14)';
            c.style.background = hl ? 'rgba(249,115,22,0.45)' : 'rgba(255,255,255,0.06)';
          });
          SoundHooks.onClick();
          if (step >= totalSteps) {
            clearInterval(iv);
            isSpinning = false;
            const prize = SPIN_REWARDS[winIdx];
            profileState.gold += prize.gold;
            profileState.diamonds += prize.dia;
            profileState.xp += prize.xp;
            while (profileState.xp >= profileState.level * 150) {
              profileState.xp -= profileState.level * 150;
              profileState.level++;
            }
            saveProfileState(); syncLobbyProfileUI();
            SoundHooks.onBuy();
            modal.querySelector('#spin-gold-val').textContent = profileState.gold.toLocaleString('en-IN');
            modal.querySelector('#spin-dia-val').textContent = profileState.diamonds.toLocaleString('en-IN');
            modal.querySelector('#spin-result-txt').style.color = '#4ade80';
            modal.querySelector('#spin-result-txt').textContent = `WON: ${prize.label}!`;
          }
          step++;
        }, 90);
      });
    }
    const grid = modal.querySelector('#spin-grid');
    grid.innerHTML = SPIN_REWARDS.map(r => `<div class="spin-tile" style="padding:10px 6px; border-radius:10px; background:rgba(255,255,255,0.06); border:1.5px solid rgba(255,255,255,0.14); font-size:10px; font-weight:900; color:#f8fafc;">${r.label}</div>`).join('');
    modal.querySelector('#spin-gold-val').textContent = profileState.gold.toLocaleString('en-IN');
    modal.querySelector('#spin-dia-val').textContent = profileState.diamonds.toLocaleString('en-IN');
    modal.querySelector('#spin-result-txt').textContent = '';
    modal.style.display = 'flex';
  }

  const lobbySpinBtn = document.getElementById('lobby-spin-btn');
  if (lobbySpinBtn) bindTap(lobbySpinBtn, openSpinModal);


  /* =========================================================================
     FIRST-TIME PLAYER SETUP (CoC-STYLE 2-STEP: VERTICAL AGE WHEEL -> NICKNAME)
     Appears once on fresh install / update before starting game; cannot skip.
     ========================================================================= */
  function injectOnboardingStyles() {
    if (document.getElementById('xshoot-onboard-style')) return;
    const st = document.createElement('style');
    st.id = 'xshoot-onboard-style';
    st.textContent = `
      #xshoot-onboarding-modal {
        position: fixed; inset: 0; z-index: 12000;
        background: rgba(15, 23, 42, 0.72);
        backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
        display: none; align-items: center; justify-content: center; padding: 12px;
      }
      .ob-card {
        width: min(92vw, 390px); max-height: 92vh; overflow-y: auto;
        padding: 18px 20px; border-radius: 22px; text-align: center;
        background: rgba(255, 255, 255, 0.92);
        backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
        border: 2px solid rgba(255, 255, 255, 0.98);
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.45);
        color: #0f172a;
      }
      .ob-steps { display: flex; justify-content: center; gap: 6px; margin-bottom: 8px; }
      .ob-dot { width: 26px; height: 5px; border-radius: 99px; background: #cbd5e1; transition: background 0.2s; }
      .ob-dot.active { background: linear-gradient(90deg, #f97316, #f59e0b); }
      .ob-tag { font-size: 10px; font-weight: 900; letter-spacing: 1px; color: #ea580c; text-transform: uppercase; }
      .ob-title { font-size: 19px; font-weight: 900; margin: 2px 0 4px; color: #0f172a; }
      .ob-sub { font-size: 11px; font-weight: 700; color: #475569; margin-bottom: 12px; }
      .ob-wheel-row { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 6px 0 10px; }
      .ob-wheel-wrap {
        position: relative; width: 146px; height: 152px; border-radius: 16px;
        background: linear-gradient(180deg, rgba(226,232,240,0.85) 0%, rgba(255,255,255,0.98) 38%, rgba(255,255,255,0.98) 62%, rgba(226,232,240,0.85) 100%);
        border: 1.5px solid #cbd5e1; overflow: hidden;
        box-shadow: inset 0 8px 16px rgba(15,23,42,0.08), inset 0 -8px 16px rgba(15,23,42,0.08);
      }
      .ob-wheel-band {
        position: absolute; left: 8px; right: 8px; top: 50%; height: 38px;
        transform: translateY(-50%); border-radius: 10px;
        background: rgba(249, 115, 22, 0.14);
        border: 1.5px solid rgba(249, 115, 22, 0.65);
        pointer-events: none; z-index: 2;
      }
      .ob-wheel-list {
        position: relative; z-index: 3; height: 100%; overflow-y: auto;
        scroll-snap-type: y mandatory; -webkit-overflow-scrolling: touch;
        touch-action: pan-y !important; scrollbar-width: none;
      }
      .ob-wheel-list::-webkit-scrollbar { display: none; }
      .ob-wheel-pad { height: 57px; flex-shrink: 0; }
      .ob-wheel-item {
        height: 38px; line-height: 38px; scroll-snap-align: center;
        font-size: 17px; font-weight: 800; color: #94a3b8;
        cursor: pointer; transition: transform 0.12s, color 0.12s;
        user-select: none; -webkit-user-select: none;
      }
      .ob-wheel-item.selected { font-size: 22px; font-weight: 900; color: #0f172a; transform: scale(1.06); }
      .ob-arrows { display: flex; flex-direction: column; gap: 10px; }
      .ob-arr-btn {
        width: 38px; height: 38px; border-radius: 11px; border: 1.5px solid #cbd5e1;
        background: #fff; color: #0f172a; font-size: 16px; font-weight: 900;
        cursor: pointer; box-shadow: 0 4px 10px rgba(15,23,42,0.08);
      }
      .ob-arr-btn:active { transform: scale(0.92); background: #fff7ed; border-color: #f97316; }
      .ob-age-note { font-size: 11px; font-weight: 800; color: #0284c7; min-height: 16px; margin-bottom: 10px; }
      .ob-nick-input {
        width: 100%; padding: 11px 14px; border-radius: 12px; border: 2px solid #cbd5e1;
        background: #ffffff; color: #0f172a; font-size: 15px; font-weight: 900;
        text-align: center; letter-spacing: 0.6px; outline: none; margin-bottom: 6px;
        user-select: text !important; -webkit-user-select: text !important; touch-action: auto !important;
      }
      .ob-nick-input:focus { border-color: #f97316; }
      .ob-cost-pill {
        display: inline-block; padding: 4px 10px; border-radius: 99px;
        background: #fff7ed; border: 1px solid #fed7aa; color: #c2410c;
        font-size: 10px; font-weight: 800; margin-bottom: 8px;
      }
      .ob-err { font-size: 11px; font-weight: 800; color: #dc2626; min-height: 16px; margin-bottom: 8px; }
      .ob-actions { display: flex; gap: 8px; }
      .ob-btn {
        flex: 1; padding: 11px 14px; border: none; border-radius: 12px;
        font-size: 13px; font-weight: 900; letter-spacing: 0.6px; cursor: pointer;
      }
      .ob-btn:active { transform: scale(0.97); }
      .ob-btn-primary { background: linear-gradient(135deg, #f97316, #ea580c); color: #ffffff; box-shadow: 0 8px 20px rgba(234,88,12,0.32); }
      .ob-btn-ghost { flex: 0.45; background: #e2e8f0; color: #0f172a; }
    `;
    document.head.appendChild(st);
  }

  function showOnboardingModalIfNeeded(onComplete) {
    if (profileState.onboardingDone) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }
    injectOnboardingStyles();
    stopAllFiring();

    let modal = document.getElementById('xshoot-onboarding-modal');
    if (modal) modal.remove();

    const MIN_AGE = 8, MAX_AGE = 60, ITEM_H = 38;
    let selectedAge = (profileState.baseAge && profileState.baseAge >= MIN_AGE && profileState.baseAge <= MAX_AGE)
      ? profileState.baseAge : 16;

    let ageItemsHtml = '<div class="ob-wheel-pad"></div>';
    for (let a = MIN_AGE; a <= MAX_AGE; a++) {
      ageItemsHtml += `<div class="ob-wheel-item" data-age="${a}">${a === MAX_AGE ? '60+' : a}</div>`;
    }
    ageItemsHtml += '<div class="ob-wheel-pad"></div>';

    const existingCustomName = (profileState.name && profileState.name !== 'PRO_PLAYER') ? profileState.name : '';

    modal = document.createElement('div');
    modal.id = 'xshoot-onboarding-modal';
    modal.innerHTML = `
      <div class="ob-card">
        <div class="ob-steps">
          <div class="ob-dot active" id="ob-dot-1"></div>
          <div class="ob-dot" id="ob-dot-2"></div>
        </div>

        <!-- STEP 1: AGE SCROLL WHEEL -->
        <div id="ob-step-1">
          <div class="ob-tag">WELCOME TO XSHOOT</div>
          <div class="ob-title">HOW OLD ARE YOU?</div>
          <div class="ob-sub">Scroll up or down to choose your age</div>
          <div class="ob-wheel-row">
            <div class="ob-wheel-wrap">
              <div class="ob-wheel-band"></div>
              <div class="ob-wheel-list" id="ob-age-wheel">${ageItemsHtml}</div>
            </div>
            <div class="ob-arrows">
              <button type="button" class="ob-arr-btn" id="ob-age-up">▲</button>
              <button type="button" class="ob-arr-btn" id="ob-age-down">▼</button>
            </div>
          </div>
          <div class="ob-age-note" id="ob-age-note">Selected Age: ${selectedAge}</div>
          <div class="ob-actions">
            <button type="button" class="ob-btn ob-btn-primary" id="ob-next-btn">NEXT →</button>
          </div>
        </div>

        <!-- STEP 2: NICKNAME -->
        <div id="ob-step-2" style="display:none;">
          <div class="ob-tag">PLAYER IDENTITY</div>
          <div class="ob-title">ENTER YOUR NICKNAME</div>
          <div class="ob-sub">This name will appear in Lobby, Match & Leaderboard</div>
          <input id="ob-nick-input" class="ob-nick-input" type="text" maxlength="16" placeholder="E.G. SHADOW_IND" value="${escHtml(existingCustomName)}" autocomplete="off" />
          <div class="ob-cost-pill">First time FREE • Later rename: ${RENAME_COST_DIAMONDS} Dia + ${RENAME_COST_GOLD} Gold</div>
          <div class="ob-err" id="ob-nick-err"></div>
          <div class="ob-actions">
            <button type="button" class="ob-btn ob-btn-ghost" id="ob-back-btn">← BACK</button>
            <button type="button" class="ob-btn ob-btn-primary" id="ob-finish-btn">START GAME</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';

    const wheel = modal.querySelector('#ob-age-wheel');
    const items = Array.from(wheel.querySelectorAll('.ob-wheel-item'));
    const ageNote = modal.querySelector('#ob-age-note');
    const step1 = modal.querySelector('#ob-step-1');
    const step2 = modal.querySelector('#ob-step-2');
    const dot2 = modal.querySelector('#ob-dot-2');
    const nickInput = modal.querySelector('#ob-nick-input');
    const nickErr = modal.querySelector('#ob-nick-err');

    function updateAgeSelection(age, smoothScroll = false) {
      selectedAge = Math.max(MIN_AGE, Math.min(MAX_AGE, Math.round(age)));
      items.forEach(it => it.classList.toggle('selected', Number(it.dataset.age) === selectedAge));
      const ageLabel = selectedAge === MAX_AGE ? '60+' : String(selectedAge);
      if (selectedAge < 13) {
        ageNote.style.color = '#d97706';
        ageNote.textContent = `Age ${ageLabel} • Play responsibly & take breaks!`;
      } else {
        ageNote.style.color = '#0284c7';
        ageNote.textContent = `Selected Age: ${ageLabel} years`;
      }
      if (smoothScroll) {
        wheel.scrollTo({ top: (selectedAge - MIN_AGE) * ITEM_H, behavior: 'smooth' });
      }
    }

    // Set initial scroll position cleanly
    requestAnimationFrame(() => {
      wheel.scrollTop = (selectedAge - MIN_AGE) * ITEM_H;
      updateAgeSelection(selectedAge, false);
    });

    let wheelTick = null;
    wheel.addEventListener('scroll', () => {
      const idx = Math.round(wheel.scrollTop / ITEM_H);
      const newAge = Math.max(MIN_AGE, Math.min(MAX_AGE, MIN_AGE + idx));
      if (newAge !== selectedAge) {
        updateAgeSelection(newAge, false);
      }
      clearTimeout(wheelTick);
      wheelTick = setTimeout(() => {
        const snapIdx = Math.max(0, Math.min(MAX_AGE - MIN_AGE, Math.round(wheel.scrollTop / ITEM_H)));
        wheel.scrollTo({ top: snapIdx * ITEM_H, behavior: 'smooth' });
      }, 90);
    }, { passive: true });

    items.forEach(it => {
      it.addEventListener('click', () => {
        SoundHooks.onClick();
        updateAgeSelection(Number(it.dataset.age), true);
      });
    });

    modal.querySelector('#ob-age-up').addEventListener('click', () => {
      SoundHooks.onClick();
      updateAgeSelection(selectedAge - 1, true);
    });
    modal.querySelector('#ob-age-down').addEventListener('click', () => {
      SoundHooks.onClick();
      updateAgeSelection(selectedAge + 1, true);
    });

    modal.querySelector('#ob-next-btn').addEventListener('click', () => {
      SoundHooks.onClick();
      step1.style.display = 'none';
      step2.style.display = 'block';
      dot2.classList.add('active');
      nickErr.textContent = '';
      setTimeout(() => nickInput.focus(), 60);
    });

    modal.querySelector('#ob-back-btn').addEventListener('click', () => {
      SoundHooks.onClick();
      step2.style.display = 'none';
      step1.style.display = 'block';
      dot2.classList.remove('active');
      requestAnimationFrame(() => {
        wheel.scrollTop = (selectedAge - MIN_AGE) * ITEM_H;
        updateAgeSelection(selectedAge, false);
      });
    });

    function finishOnboarding() {
      const raw = (nickInput.value || '').trim().replace(/\s+/g, ' ');
      if (raw.length < 3 || raw.length > 16) {
        nickErr.textContent = 'Nickname must be between 3 and 16 characters!';
        return;
      }
      if (!/^[a-zA-Z0-9_.\- ]+$/.test(raw)) {
        nickErr.textContent = 'Use only letters, numbers, spaces, _ or -';
        return;
      }
      profileState.baseAge = selectedAge;
      profileState.ageSetAt = Date.now();
      profileState.name = raw;
      profileState.onboardingDone = true;
      settings.playerName = raw;
      saveProfileState();
      syncLobbyProfileUI();
      SoundHooks.onBuy();
      if (window.XShootBackend && typeof window.XShootBackend.syncNow === 'function') {
        window.XShootBackend.syncNow();
      }
      modal.style.display = 'none';
      modal.remove();
      if (typeof onComplete === 'function') onComplete();
    }

    modal.querySelector('#ob-finish-btn').addEventListener('click', finishOnboarding);
    nickInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); finishOnboarding(); }
    });
  }

  /* =========================================================================
     BOOT SEQUENCE
     ========================================================================= */
  loadSavedHudLayout();
  syncLobbyProfileUI();
  syncSettingsUI();
  applyGraphics();
  applyTimeOfDay(settings.timeOfDay);
  requestAnimationFrame(animate);

  let pct = 0;
  const fill = document.getElementById('splash-bar-fill');
  const stEl = document.getElementById('splash-status');
  const msgs = [
    'LOADING 3D CHARACTERS...',
    'BUILDING 5-ZONE GRAND ISLAND...',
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
        setTimeout(() => {
          elSplash.style.display = 'none';
          showOnboardingModalIfNeeded(() => {
            checkAppUpdate(false);
          });
        }, 650);
      }, 320);
    } else {
      fill.style.width = `${Math.floor(pct)}%`;
      stEl.textContent = msgs[Math.min(2, Math.floor(pct / 34))];
    }
  }, 200);

})();
