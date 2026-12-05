(() => {
  'use strict';

  /* =========================================================================
     FUTURE UPGRADE HOOKS (.GLB 3D MODELS & CUSTOM AUDIO)
     ========================================================================= */
  const CUSTOM_GLB_CONFIG = {
    playerModelUrl: null,
    botModelUrl: null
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
     SETTINGS, WEAPONS & VENDING SHOP CATALOG (100% CLEAN ENGLISH)
     ========================================================================= */
  const settings = {
    graphics: 'max',
    aimMode: 'default', // 'default' (Smart Aim Lock + Drag Headshot) | 'full'
    playerName: 'PRO_PLAYER',
    sens: { general: 90, reddot: 84, s2x: 85, s4x: 85, sniper: 80, freelook: 85 }
  };

  const WEAPONS = {
    FIST:   { id: 'FIST',   name: 'FIST',    tag: 'MELEE',   slotType: 'melee',  damage: 45,  headMult: 1.8, rate: 0.38, mag: 0,  range: 3.2, spread: 0,     zoomFov: 62, sniper: false, color: 0xfdba74, accent: 0x1e293b, pellets: 1 },
    DEAGLE: { id: 'DEAGLE', name: 'D.EAGLE', tag: 'PISTOL',  slotType: 'pistol', damage: 55,  headMult: 2.7, rate: 0.28, mag: 7,  range: 90,  spread: 0.01,  zoomFov: 48, sniper: false, color: 0xb0bec5, accent: 0x1e293b, pellets: 1 },
    MP40:   { id: 'MP40',   name: 'MP40',    tag: 'SMG',     slotType: 'main',   damage: 25,  headMult: 2.5, rate: 0.075,mag: 24, range: 78,  spread: 0.016, zoomFov: 46, sniper: false, color: 0x263238, accent: 0xef4444, pellets: 1 },
    AK47:   { id: 'AK47',   name: 'AK47',    tag: 'AR',      slotType: 'main',   damage: 36,  headMult: 2.8, rate: 0.12, mag: 30, range: 148, spread: 0.011, zoomFov: 36, sniper: false, color: 0x2d2d30, accent: 0x9a4c1d, pellets: 1 },
    SCAR:   { id: 'SCAR',   name: 'SCAR',    tag: 'AR',      slotType: 'main',   damage: 33,  headMult: 2.7, rate: 0.105,mag: 30, range: 142, spread: 0.008, zoomFov: 34, sniper: false, color: 0xd97706, accent: 0x1e293b, pellets: 1 },
    M1887:  { id: 'M1887',  name: 'M1887',   tag: 'SHOTGUN', slotType: 'main',   damage: 26,  headMult: 2.0, rate: 0.52, mag: 2,  range: 36,  spread: 0.052, zoomFov: 52, sniper: false, color: 0x5c2b16, accent: 0x94a3b8, pellets: 6 },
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
     UPGRADED HD PROCEDURAL TEXTURES (HIGH CONTRAST & SHARP DETAIL)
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
      ctx.fillStyle = '#3f6e27'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 110; i++) {
        const x = Math.random() * s, y = Math.random() * s, r = 16 + Math.random() * 42;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, i % 5 === 0 ? 'rgba(116,96,62,0.26)' : (i % 2 === 0 ? 'rgba(84,138,44,0.34)' : 'rgba(34,70,20,0.34)'));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 2400; i++) {
        const x = Math.random() * s, y = Math.random() * s;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(128,176,66,0.42)' : 'rgba(28,58,15,0.42)';
        ctx.fillRect(x, y, 2, 6);
      }
    }, 32, 32),

    road: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#333a45'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 2200; i++) {
        const v = 42 + Math.floor(Math.random() * 28);
        ctx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
        ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
      }
      ctx.fillStyle = '#64748b'; ctx.fillRect(0, 0, 10, s); ctx.fillRect(s - 10, 0, 10, s);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(14, 0, 4, s); ctx.fillRect(s - 18, 0, 4, s);
      ctx.fillStyle = '#facc15'; ctx.fillRect(s / 2 - 4, 16, 8, 86); ctx.fillRect(s / 2 - 4, 146, 8, 86);
    }, 1, 28),

    marble: makeTex(512, (ctx, s) => {
      // Warm carved ivory marble with visible ashlar stone blocks & depth shading
      ctx.fillStyle = '#e6e1d6'; ctx.fillRect(0, 0, s, s);
      const bw = 64, bh = 32;
      for (let row = 0; row < s / bh; row++) {
        const off = (row % 2) * (bw / 2);
        for (let col = -1; col <= s / bw; col++) {
          const shade = 224 + ((row * 7 + col * 13) % 14);
          ctx.fillStyle = `rgb(${shade},${shade - 4},${shade - 12})`;
          ctx.fillRect(col * bw + off + 1, row * bh + 1, bw - 2, bh - 2);
        }
      }
      ctx.strokeStyle = 'rgba(100,96,86,0.34)'; ctx.lineWidth = 2;
      for (let y = 0; y < s; y += bh) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke(); }
      ctx.fillStyle = 'rgba(71,68,62,0.28)'; ctx.fillRect(0, s - 40, s, 40);
    }, 3, 2),

    plazaTile: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 32) {
        for (let x = 0; x < s; x += 32) {
          ctx.fillStyle = ((x / 32 + y / 32) % 2 === 0) ? '#e2ddd2' : '#cfc9bc';
          ctx.fillRect(x + 1, y + 1, 30, 30);
        }
      }
    }, 10, 10),

    houseWall: makeTex(512, (ctx, s) => {
      ctx.fillStyle = '#ddd0bc'; ctx.fillRect(0, 0, s, s);
      // Subtle plaster brick lines
      ctx.fillStyle = 'rgba(120,104,86,0.16)';
      for (let y = 0; y < s; y += 28) ctx.fillRect(0, y, s, 2);
      // Dark weathered base plinth
      ctx.fillStyle = '#475569'; ctx.fillRect(0, s - 76, s, 76);
      ctx.fillStyle = '#334155'; ctx.fillRect(0, s - 82, s, 8);
      // Recessed realistic windows with frames & glass sheen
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
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 24) {
        ctx.fillStyle = y % 48 === 0 ? '#9c6633' : '#7d4f25';
        ctx.fillRect(0, y, s, 22);
        ctx.fillStyle = 'rgba(28,14,4,0.4)'; ctx.fillRect(0, y + 22, s, 2);
      }
    }, 3, 3),

    roof: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#9a3412'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 22) {
        ctx.fillStyle = '#b45309'; ctx.fillRect(0, y, s, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(0, y + 18, s, 4);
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

    // Detailed Tactical Streetwear Hoodie & Vest Texture for Characters
    jacketPlayer: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, s, s);
      // White shoulder & sleeve graphic bands
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, s, 32);
      // Tactical vest plates
      ctx.fillStyle = '#27272a'; ctx.fillRect(46, 48, 164, 150);
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 4; ctx.strokeRect(48, 50, 160, 146);
      // Center zipper & tactical belt
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(s / 2 - 4, 24, 8, 180);
      ctx.fillStyle = '#facc15'; ctx.fillRect(s / 2 - 10, 206, 20, 18);
      ctx.fillStyle = '#09090b'; ctx.fillRect(0, 204, s / 2 - 12, 22); ctx.fillRect(s / 2 + 12, 204, s / 2 - 12, 22);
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
    }, 26, 26)
  };

  /* =========================================================================
     RENDERER, BALANCED HIGH-CONTRAST LIGHTING & SKY
     ========================================================================= */
  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98; // Balanced exposure -> Zero washed-out white glare!
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x60a5fa);
  scene.fog = new THREE.FogExp2(0x93c5fd, 0.0022);

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.2, 580);

  const skyTex = makeTex(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0.0, '#1e3a8a');
    g.addColorStop(0.42, '#2563eb');
    g.addColorStop(0.75, '#7dd3fc');
    g.addColorStop(1.0, '#e0f2fe');
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  });
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(460, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  ));

  // Pure White Clouds
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, fog: false });
  for (let i = 0; i < 16; i++) {
    const cg = new THREE.Group();
    const ang = (i / 16) * Math.PI * 2;
    const rad = 140 + (i % 3) * 65;
    cg.position.set(Math.cos(ang) * rad, 134 + (i % 4) * 12, Math.sin(ang) * rad);
    for (let j = 0; j < 3; j++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(9 + (j === 1 ? 4 : 0), 8, 6), cloudMat);
      p.position.set((j - 1) * 11, j === 1 ? 2 : 0, (j % 2) * 3);
      p.scale.set(1.55, 0.52, 1.05);
      cg.add(p);
    }
    cloudsGroup.add(cg);
  }
  scene.add(cloudsGroup);

  // Neutral Slate Ground Light (Fixes the green reflection bug on Victoria Memorial!)
  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.68));
  const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.25);
  sunLight.position.set(85, 145, 90);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 25; sunLight.shadow.camera.far = 380;
  sunLight.shadow.camera.left = -135; sunLight.shadow.camera.right = 135;
  sunLight.shadow.camera.top = 135; sunLight.shadow.camera.bottom = -135;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  function applyGraphics() {
    if (settings.graphics === 'smooth') {
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
      sunLight.castShadow = false;
    } else if (settings.graphics === 'standard') {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
      renderer.shadowMap.enabled = true;
      sunLight.castShadow = true;
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
      renderer.shadowMap.enabled = true;
      sunLight.castShadow = true;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  /* =========================================================================
     INDIA MAP: ARCHITECTURAL VICTORIA MEMORIAL, HOUSES, TIRES & WATCHTOWERS
     ========================================================================= */
  const MAP_HALF = 185;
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
    { name: 'Howrah',            x: -88,  z: -85,  major: false },
    { name: 'Delhi',             x: 0,    z: -115, major: false },
    { name: 'Mumbai',            x: -110, z: 10,   major: false },
    { name: 'Jaipur',            x: 105,  z: -75,  major: false },
    { name: 'Goa',               x: -95,  z: 105,  major: false },
    { name: 'Red Fort',          x: 98,   z: 95,   major: false },
    { name: 'Chennai',           x: 112,  z: 12,   major: false },
    { name: 'Ladakh',            x: 0,    z: 118,  major: false }
  ];

  const HOUSE_SITES = [
    { x: -58, z: -55, w: 12, d: 10, hasVendor: true,  hasTire: true },
    { x: 58,  z: -55, w: 12, d: 10, hasVendor: true,  hasTire: true },
    { x: -58, z: 55,  w: 12, d: 10, hasVendor: true,  hasTire: true },
    { x: 58,  z: 55,  w: 12, d: 10, hasVendor: true,  hasTire: true },
    { x: 0,   z: -108,w: 14, d: 10, hasVendor: true,  hasTire: false },
    { x: 108, z: 0,   w: 12, d: 10, hasVendor: true,  hasTire: false },
    { x: -108,z: 0,   w: 12, d: 10, hasVendor: true,  hasTire: false },
    { x: 0,   z: 108, w: 14, d: 10, hasVendor: true,  hasTire: false },
    { x: -100,z: -95, w: 12, d: 10, hasVendor: false, hasTire: true },
    { x: 100, z: -95, w: 12, d: 10, hasVendor: false, hasTire: false },
    { x: -98, z: 102, w: 12, d: 10, hasVendor: false, hasTire: true },
    { x: 98,  z: 102, w: 12, d: 10, hasVendor: false, hasTire: false }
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

  const terrainGeo = new THREE.PlaneGeometry(MAP_HALF * 2.18, MAP_HALF * 2.18, 92, 92);
  terrainGeo.rotateX(-Math.PI / 2);
  const tp = terrainGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setY(i, getTerrainHeight(tp.getX(i), tp.getZ(i)));
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({ map: TEX.grass, roughness: 0.92 }));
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
    new THREE.MeshStandardMaterial({ map: TEX.water, roughness: 0.2, metalness: 0.16 })
  );
  oceanMesh.rotation.x = -Math.PI / 2; oceanMesh.position.y = WATER_LEVEL;
  scene.add(oceanMesh);

  const roadMat = new THREE.MeshStandardMaterial({ map: TEX.road, roughness: 0.88 });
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
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.35, 0.9), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.35 }));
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
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.55, 16), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
    outer.position.y = 0.28; outer.castShadow = true;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }));
    core.position.y = 0.28;
    g.add(outer, core); g.position.set(x, gy, z); scene.add(g);
    jumpTires.push({ x, z, y: gy, cd: 0 });
  }

  function addWatchtower(x, z) {
    const gy = getTerrainHeight(x, z);
    const woodM = new THREE.MeshStandardMaterial({ map: TEX.woodFloor, roughness: 0.8 });
    const postM = new THREE.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.85 });
    const deckH = 5.4;

    [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]].forEach(([px, pz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, deckH, 0.4), postM);
      leg.position.set(x + px, gy + deckH / 2, z + pz); leg.castShadow = true;
      scene.add(leg); shootObstacles.push(leg);
    });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 5.6), woodM);
    deck.position.set(x, gy + deckH, z); deck.castShadow = true; deck.receiveShadow = true;
    scene.add(deck); shootObstacles.push(deck);
    platforms.push({ minX: x - 2.9, maxX: x + 2.9, minZ: z - 2.9, maxZ: z + 2.9, y: gy + deckH + 0.18 });

    const railN = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.0, 0.22), postM); railN.position.set(x, gy + deckH + 0.65, z - 2.7);
    const railW = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 5.6), postM); railW.position.set(x - 2.7, gy + deckH + 0.65, z);
    const railE = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 5.6), postM); railE.position.set(x + 2.7, gy + deckH + 0.65, z);
    scene.add(railN, railW, railE); shootObstacles.push(railN, railW, railE);

    const rampLen = Math.hypot(8.0, deckH);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.28, rampLen), woodM);
    ramp.position.set(x, gy + deckH / 2, z + 6.8);
    ramp.rotation.x = Math.atan2(deckH, 8.0);
    ramp.receiveShadow = true; scene.add(ramp);
    platforms.push({ minX: x - 1.4, maxX: x + 1.4, minZ: z + 2.7, maxZ: z + 10.9, rampZ: true, y0: gy + deckH + 0.16, y1: gy + 0.12 });
  }

  /* ---- HIGH-DETAIL 3D VICTORIA MEMORIAL WITH CARVED COLUMNS & TRIM ---- */
  function buildVictoriaMemorial() {
    const gy = BASE_LAND_Y;
    const marbleMat = new THREE.MeshStandardMaterial({ map: TEX.marble, roughness: 0.58, metalness: 0.05 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x948c7e, roughness: 0.65 });
    const darkStone = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.8 });
    const poolMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.15, metalness: 0.35 });

    // Checkered Stone Courtyard
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(46, 0.22, 42), new THREE.MeshStandardMaterial({ map: TEX.plazaTile, roughness: 0.78 }));
    plaza.position.set(0, gy + 0.11, 0); plaza.receiveShadow = true;
    scene.add(plaza);

    // Reflecting Pool with Dark Stone Curb
    const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.28, 6.4), darkStone);
    poolBorder.position.set(0, gy + 0.14, 15.2);
    const pool = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.3, 5.4), poolMat);
    pool.position.set(0, gy + 0.16, 15.2);
    scene.add(poolBorder, pool);

    // Enterable Hall Walls
    const h = 7.2, t = 1.1;
    addWorldBox(-7.2, gy + h / 2, -9, 7.6, h, t, marbleMat);
    addWorldBox(7.2,  gy + h / 2, -9, 7.6, h, t, marbleMat);
    addWorldBox(-7.2, gy + h / 2,  9, 7.6, h, t, marbleMat);
    addWorldBox(7.2,  gy + h / 2,  9, 7.6, h, t, marbleMat);
    addWorldBox(-11,  gy + h / 2, -6, t, h, 6, marbleMat);
    addWorldBox(-11,  gy + h / 2,  6, t, h, 6, marbleMat);
    addWorldBox(11,   gy + h / 2, -6, t, h, 6, marbleMat);
    addWorldBox(11,   gy + h / 2,  6, t, h, 6, marbleMat);

    // Classical Exterior Marble Columns flanking the South & North Grand Portals
    [[-3.6, 9.7], [3.6, 9.7], [-9.2, 9.7], [9.2, 9.7], [-3.6, -9.7], [3.6, -9.7]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, h, 12), trimMat);
      col.position.set(px, gy + h / 2, pz); col.castShadow = true; col.receiveShadow = true;
      scene.add(col);
    });

    // Cornice Molding & Walkable Roof Slab
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.5, 20.4), trimMat);
    cornice.position.set(0, gy + h + 0.25, 0); cornice.castShadow = true;
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(23.5, 0.8, 19.5), marbleMat);
    roofDeck.position.set(0, gy + h + 0.85, 0); roofDeck.castShadow = true; roofDeck.receiveShadow = true;
    scene.add(cornice, roofDeck);
    shootObstacles.push(roofDeck); cameraObstacles.push(roofDeck);
    platforms.push({ minX: -11.7, maxX: 11.7, minZ: -9.7, maxZ: 9.7, y: gy + h + 1.26 });

    // Grand Central Drum + Ribbed Dome + Golden Spire
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.8, 4.2, 20), trimMat);
    drum.position.set(0, gy + h + 3.2, 0); drum.castShadow = true;
    const mainDome = new THREE.Mesh(new THREE.SphereGeometry(5.4, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), marbleMat);
    mainDome.position.set(0, gy + h + 5.2, 0); mainDome.castShadow = true;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.34, 3.6, 8), goldMat);
    spire.position.set(0, gy + h + 12.0, 0);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), goldMat);
    finial.position.set(0, gy + h + 14.0, 0);
    scene.add(drum, mainDome, spire, finial);

    // 4 Corner Chhatri Towers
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

  /* ---- HOUSES, WATCHTOWERS, BARRIERS & TREES ---- */
  const houseWallMat = new THREE.MeshStandardMaterial({ map: TEX.houseWall, roughness: 0.82 });
  const woodFloorMat = new THREE.MeshStandardMaterial({ map: TEX.woodFloor, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ map: TEX.roof, roughness: 0.76 });

  HOUSE_SITES.forEach(h => {
    const gy = getTerrainHeight(h.x, h.z);
    const hh = 4.6, t = 0.5, doorW = 3.2;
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

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(h.w + 0.8, 0.45, h.d + 0.8), roofMat);
    roofSlab.position.set(h.x, gy + hh + 0.22, h.z); roofSlab.castShadow = true; roofSlab.receiveShadow = true;
    scene.add(roofSlab); shootObstacles.push(roofSlab); cameraObstacles.push(roofSlab);
    platforms.push({ minX: h.x - h.w / 2 - 0.3, maxX: h.x + h.w / 2 + 0.3, minZ: h.z - h.d / 2 - 0.3, maxZ: h.z + h.d / 2 + 0.3, y: gy + hh + 0.46 });

    if (h.hasVendor) addVendingMachine(h.x - h.w / 2 + 1.2, h.z - h.d / 2 + 1.1, 0);
    if (h.hasTire) addJumpTire(h.x + h.w / 2 + 2.0, h.z);
  });

  addWatchtower(-34, -26);
  addWatchtower(34, 26);
  addWatchtower(-36, 78);

  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c361b, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x246b2c, roughness: 0.82 });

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
    const sc = 0.85 + Math.random() * 0.45;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * sc, 0.48 * sc, 4.8 * sc, 7), barkMat);
    trunk.position.set(tx, gy + 2.4 * sc, tz); trunk.castShadow = true;
    scene.add(trunk); shootObstacles.push(trunk);
    wallColliders.push({ minX: tx - 0.55, maxX: tx + 0.55, minZ: tz - 0.55, maxZ: tz + 0.55, maxY: gy + 5 });
    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.5 * sc, 1), leafMat);
    crown1.position.set(tx, gy + 5.2 * sc, tz); crown1.castShadow = true;
    const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8 * sc, 1), leafMat);
    crown2.position.set(tx + 0.6 * sc, gy + 6.7 * sc, tz - 0.4 * sc);
    scene.add(crown1, crown2);
  }

  const zoneMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 100, 56, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
  );
  zoneMesh.position.y = 44;
  scene.add(zoneMesh);

  /* =========================================================================
     UPGRADED DETAILED 3D CHARACTER, METALLIC WEAPONS, PLANE & VEHICLES
     ========================================================================= */
  function createWeapon3D(weaponId) {
    const w = WEAPONS[weaponId] || WEAPONS.AK47;
    const g = new THREE.Group();
    if (weaponId === 'FIST') return g;
    const mainM = new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.35, metalness: 0.72 });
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

  function createHuman(isPlayer, jacketColor, botIndex = -1) {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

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
    const trimAccent = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });

    // Detailed Head with Eyes, Brows, Mask, Headband & Hair Bun
    const headPivot = new THREE.Group(); headPivot.position.y = 1.66;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.195, 16, 14), skinM);
    head.scale.set(0.92, 1.06, 0.96); head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.208, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairM);
    hair.position.set(0, 0.03, 0.01);
    const headband = new THREE.Mesh(new THREE.CylinderGeometry(0.202, 0.202, 0.045, 14), isPlayer ? trimAccent : gloveM);
    headband.position.set(0, 0.06, 0);

    // Expressive eyes & tactical half-mask (facing local -Z)
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeM); eyeL.position.set(-0.065, 0.01, -0.175);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeM); eyeR.position.set(0.065, 0.01, -0.175);
    const mask = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.11, 12, 1, false, Math.PI * 0.65, Math.PI * 0.7), gloveM);
    mask.position.set(0, -0.075, -0.02);

    headPivot.add(head, hair, headband, eyeL, eyeR, mask);
    if (isPlayer) {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), hairM);
      bun.position.set(0, 0.23, 0.07);
      headPivot.add(bun);
    }

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.14, 10), skinM); neck.position.y = 1.46;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.09, 12), gloveM); collar.position.y = 1.42;

    // Contoured Athletic Torso + Tactical Backpack Strap
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.18, 0.58, 14), jacketM);
    torso.scale.set(1.24, 1, 0.78); torso.position.y = 1.15; torso.castShadow = true;

    const chestPack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.14), padM);
    chestPack.position.set(0, 1.18, 0.19); chestPack.castShadow = true;

    const backWeaponMount = new THREE.Group();
    backWeaponMount.position.set(0.06, 1.24, 0.29);
    backWeaponMount.rotation.set(0.2, Math.PI / 2, 0.65);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.08, 12), gloveM);
    belt.scale.set(1.14, 1, 0.84); belt.position.y = 0.87;
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.205, 12, 8), pantsM);
    pelvis.scale.set(1.12, 0.74, 0.82); pelvis.position.y = 0.82;

    function makeArm(side, sleeveMat) {
      const p = new THREE.Group(); p.position.set(side * 0.33, 1.37, 0);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), sleeveMat);
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.066, 0.31, 10), sleeveMat); up.position.y = -0.16; up.castShadow = true;
      const elb = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 8), padM); elb.position.y = -0.32;
      const fo = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.26, 10), sleeveMat); fo.position.y = -0.45;
      const ha = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), gloveM); ha.position.y = -0.60;
      p.add(sh, up, elb, fo, ha); return p;
    }
    const armL = makeArm(-1, sleeveLM);
    const armR = makeArm(1, sleeveRM);

    const weaponMount = new THREE.Group();
    weaponMount.position.set(-0.04, -0.58, -0.06);
    weaponMount.rotation.x = -1.15;
    armR.add(weaponMount);

    function makeLeg(side) {
      const p = new THREE.Group(); p.position.set(side * 0.14, 0.83, 0);
      const th = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.084, 0.41, 10), pantsM); th.position.y = -0.21; th.castShadow = true;
      const knee = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.12), padM); knee.position.set(0, -0.42, -0.03);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.38, 10), pantsM); sh.position.y = -0.60;
      const bt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.26), shoeM); bt.position.set(0, -0.79, -0.05);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.27), gloveM); sole.position.set(0, -0.84, -0.05);
      p.add(th, knee, sh, bt, sole); return p;
    }
    const legL = makeLeg(-1); const legR = makeLeg(1);
    rig.add(headPivot, neck, collar, torso, chestPack, backWeaponMount, belt, pelvis, armL, armR, legL, legR);

    // Surfboard
    const surfboard = new THREE.Group();
    const sbBody = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 2.3), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.35 }));
    const sbStripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 2.0), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    surfboard.add(sbBody, sbStripe); surfboard.position.set(0, -0.06, 0); surfboard.visible = false;
    root.add(surfboard);

    // Parachute
    const chute = new THREE.Group();
    const can = new THREE.Mesh(new THREE.SphereGeometry(2.35, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: 0xf97316, side: THREE.DoubleSide }));
    can.position.y = 4.2;
    const cordM = new THREE.LineBasicMaterial({ color: 0xffffff });
    [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]].forEach(([cx, cz]) => {
      chute.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 1.4, 0.12), new THREE.Vector3(cx, 4.3, cz)]), cordM));
    });
    chute.add(can); chute.visible = false; root.add(chute);

    // Aura Skill Ring
    const auraRing = new THREE.Mesh(new THREE.RingGeometry(1.35, 2.1, 32), new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.68 }));
    auraRing.rotation.x = -Math.PI / 2; auraRing.position.y = 0.12; auraRing.visible = false;
    root.add(auraRing);

    if (botIndex >= 0) {
      head.userData = { botIndex, isHead: true };
      torso.userData = { botIndex, isHead: false };
      legL.children[0].userData = { botIndex, isHead: false };
      legR.children[0].userData = { botIndex, isHead: false };
      botHitMeshes.push(head, torso, legL.children[0], legR.children[0]);
    }

    const obj = { root, rig, headPivot, armL, armR, legL, legR, weaponMount, backWeaponMount, surfboard, chute, auraRing, curWpnMesh: null, backWpnMesh: null };
    const glbUrl = isPlayer ? CUSTOM_GLB_CONFIG.playerModelUrl : CUSTOM_GLB_CONFIG.botModelUrl;
    if (glbUrl && typeof THREE.GLTFLoader !== 'undefined') {
      new THREE.GLTFLoader().load(glbUrl, gltf => { rig.visible = false; root.add(gltf.scene); });
    }
    scene.add(root);
    return obj;
  }

  function equipVisualWeapon(charObj, weaponId, stowedGunId = null) {
    if (charObj.curWpnMesh) charObj.weaponMount.remove(charObj.curWpnMesh);
    if (charObj.backWpnMesh) charObj.backWeaponMount.remove(charObj.backWpnMesh);
    charObj.curWpnMesh = null; charObj.backWpnMesh = null;
    if (weaponId && weaponId !== 'FIST') {
      charObj.curWpnMesh = createWeapon3D(weaponId);
      charObj.weaponMount.add(charObj.curWpnMesh);
      charObj.armR.rotation.x = 1.15;
      charObj.armL.rotation.x = 0.85;
    } else {
      charObj.armR.rotation.x = 0; charObj.armL.rotation.x = 0;
      if (stowedGunId) {
        charObj.backWpnMesh = createWeapon3D(stowedGunId);
        charObj.backWeaponMount.add(charObj.backWpnMesh);
      }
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
    const bodyM = new THREE.MeshStandardMaterial({ color, roughness: type === 'sport' ? 0.2 : 0.55, metalness: type === 'sport' ? 0.65 : 0.25 });
    const glassM = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.8 });
    const tireM = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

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
  let planeCamYaw = 0.75, planeCamPitch = 0.26;
  let freeLookActive = false, freeLookYaw = 0, freeLookPitch = 0;

  let isScoped = false, isFiring = false, isReloading = false, isDiving = false;
  let autoSprint = false, isHudEditing = false, hudReturnPhase = 'LOBBY';
  let fireCooldown = 0, matchStartTime = 0, landTime = 0;
  let initialShopTimer = 0, zoneRadius = 195, zoneWaitTimer = 25;

  const driveInput = { gas: false, brake: false, left: false, right: false };

  const bots = [], botHitMeshes = [], lootObjects = [], glooWalls = [], grenades = [], tracers = [], particles = [];
  const planeMesh = createCargoPlane();
  const planeState = { x: -160, y: 115, z: -150, dirX: 0.72, dirZ: 0.69, startX: -160, startZ: -150, endX: 160, endZ: 160 };

  const vehicles = [
    createVehicle('sport', 6, 36, 0xdc2626),
    createVehicle('sport', -6, -72, 0x0284c7),
    createVehicle('jeep', 76, 6, 0x3f6212),
    createVehicle('jeep', -76, -6, 0x365314)
  ];
  let activeVehicle = null, airdrop = null, nearbyVehicle = null, nearbyLoot = null, nearVending = false;

  const player = {
    x: 0, y: BASE_LAND_Y, z: 22.5, vy: 0, onGround: true, radius: 0.65,
    hp: 200, maxHp: 200, ep: 50, maxEp: 200,
    coins: 500, helmetLv: 0, vestLv: 0,
    medkits: 2, glooWalls: 2, grenades: 1,
    posture: 'stand', kills: 0, headshots: 0, totalHits: 0, totalDamage: 0, killedBy: '',
    skillActive: 0, skillCooldown: 0,
    activeSlot: 3,
    slots: [null, null, null, { id: 'FIST', ammo: 0, reserve: 0 }]
  };

  const playerVisual = createHuman(true, 0x18181b, -1);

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

  let savedHudLayout = {};
  let workingHudLayout = {};
  let selectedHudEl = null;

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
          el.style.left = cfg.left + '%';
          el.style.top = cfg.top + '%';
          el.style.right = 'auto';
          el.style.bottom = 'auto';
        }
        el.style.transform = `scale(${(cfg.scale || 100) / 100})`;
        el.style.opacity = String((cfg.opacity || 100) / 100);
      } else {
        el.style.left = ''; el.style.top = '';
        el.style.right = ''; el.style.bottom = '';
        el.style.transform = ''; el.style.opacity = '';
      }
    });
  }

  function selectHudElement(el) {
    hudCustomEls.forEach(item => item.classList.remove('hud-selected'));
    selectedHudEl = el;
    if (!el) {
      heSelectedName.textContent = 'TAP A BUTTON TO EDIT';
      return;
    }
    el.classList.add('hud-selected');
    heSelectedName.textContent = el.dataset.hudLabel || el.dataset.hudId.toUpperCase();
    const id = el.dataset.hudId;
    const cfg = workingHudLayout[id] || { scale: 100, opacity: 100 };
    heSizeSlider.value = cfg.scale || 100;
    heSizeVal.textContent = (cfg.scale || 100) + '%';
    heOpSlider.value = cfg.opacity || 100;
    heOpVal.textContent = (cfg.opacity || 100) + '%';
  }

  function openHudEditor() {
    if (isHudEditing) return;
    hudReturnPhase = phase;
    isHudEditing = true;
    isFiring = false;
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
      elHud.style.display = 'none';
      elCombatHud.style.display = 'none';
      elJoyZone.style.display = 'none';
      elLobby.style.display = 'block';
    } else {
      setPhaseUI(hudReturnPhase);
      if (saveChanges) showFeed('HUD SAVED');
    }
  }

  // Dragging customizable buttons during HUD Edit Mode (Capture phase intercepts normal gameplay taps)
  let dragHudId = null, dragOffX = 0, dragOffY = 0;

  function startHudDrag(el, clientX, clientY) {
    selectHudElement(el);
    const rect = el.getBoundingClientRect();
    dragOffX = clientX - rect.left;
    dragOffY = clientY - rect.top;
  }

  function moveHudDrag(el, clientX, clientY) {
    const w = window.innerWidth, h = window.innerHeight;
    const xPct = Math.max(1, Math.min(92, ((clientX - dragOffX) / w) * 100));
    const yPct = Math.max(4, Math.min(88, ((clientY - dragOffY) / h) * 100));
    const id = el.dataset.hudId;
    if (!workingHudLayout[id]) workingHudLayout[id] = { scale: 100, opacity: 100 };
    workingHudLayout[id].left = Number(xPct.toFixed(2));
    workingHudLayout[id].top = Number(yPct.toFixed(2));
    el.style.left = xPct + '%';
    el.style.top = yPct + '%';
    el.style.right = 'auto';
    el.style.bottom = 'auto';
  }

  hudCustomEls.forEach(el => {
    el.addEventListener('touchstart', e => {
      if (!isHudEditing) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const t = e.changedTouches[0];
      dragHudId = t.identifier;
      startHudDrag(el, t.clientX, t.clientY);
    }, { capture: true, passive: false });

    el.addEventListener('touchmove', e => {
      if (!isHudEditing) return;
      e.preventDefault(); e.stopImmediatePropagation();
      for (const t of e.changedTouches) {
        if (t.identifier === dragHudId) moveHudDrag(el, t.clientX, t.clientY);
      }
    }, { capture: true, passive: false });

    el.addEventListener('touchend', e => {
      if (!isHudEditing) return;
      e.stopImmediatePropagation();
      for (const t of e.changedTouches) if (t.identifier === dragHudId) dragHudId = null;
    }, { capture: true });

    // Mouse drag support for desktop testing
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
    const val = Number(heSizeSlider.value);
    heSizeVal.textContent = val + '%';
    const id = selectedHudEl.dataset.hudId;
    if (!workingHudLayout[id]) workingHudLayout[id] = { scale: 100, opacity: 100 };
    workingHudLayout[id].scale = val;
    selectedHudEl.style.transform = `scale(${val / 100})`;
  });

  heOpSlider.addEventListener('input', () => {
    if (!selectedHudEl) return;
    const val = Number(heOpSlider.value);
    heOpVal.textContent = val + '%';
    const id = selectedHudEl.dataset.hudId;
    if (!workingHudLayout[id]) workingHudLayout[id] = { scale: 100, opacity: 100 };
    workingHudLayout[id].opacity = val;
    selectedHudEl.style.opacity = String(val / 100);
  });

  document.getElementById('btn-hud-reset').addEventListener('click', () => {
    workingHudLayout = {};
    applyHudLayout(workingHudLayout);
    if (selectedHudEl) selectHudElement(selectedHudEl);
  });
  document.getElementById('btn-hud-cancel').addEventListener('click', () => closeHudEditor(false));
  document.getElementById('btn-hud-save').addEventListener('click', () => closeHudEditor(true));
  document.getElementById('lobby-hud-btn').addEventListener('click', openHudEditor);
  document.getElementById('btn-open-hud-editor').addEventListener('click', openHudEditor);

  /* =========================================================================
     LOOT, GLOO WALL, GRENADES, SHOP & BACKPACK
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

  function resolveWalls(ent) {
    ent.x = Math.max(-MAP_HALF + 3, Math.min(MAP_HALF - 3, ent.x));
    ent.z = Math.max(-MAP_HALF + 3, Math.min(MAP_HALF - 3, ent.z));
    const r = ent.radius || 0.65;
    const ey = ent.y !== undefined ? ent.y : BASE_LAND_Y;
    for (let i = 0; i < wallColliders.length; i++) {
      const o = wallColliders[i];
      if (o.maxY !== undefined && ey > o.maxY - 0.25) continue;
      const cx = Math.max(o.minX, Math.min(ent.x, o.maxX));
      const cz = Math.max(o.minZ, Math.min(ent.z, o.maxZ));
      const dx = ent.x - cx, dz = ent.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r) {
        const d = Math.sqrt(dSq) || 0.001;
        ent.x += (dx / d) * (r - d);
        ent.z += (dz / d) * (r - d);
      }
    }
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
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: TEX.glooIce, roughness: 0.58, side: THREE.DoubleSide }));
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
    player.grenades--;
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
     WEAPONS, SHOP, BACKPACK, FREE FIRE AIM LOCK & DRAG HEADSHOT MAGNETISM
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

  // Detects best visible enemy in aim cone
  function findAimLockBot(maxAngle = 0.16, maxDist = 120) {
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    let best = null, bestAng = maxAngle;
    for (let i = 0; i < bots.length; i++) {
      const b = bots[i]; if (!b.alive) continue;
      const chest = new THREE.Vector3(b.x, b.y + 1.28, b.z);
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

  // Computes exact yaw & pitch needed to aim at a bot's chest (1.22) or head (1.68)
  function getAimAnglesToBot(bot, targetHeightOffset = 1.22) {
    const dx = bot.x - player.x, dz = bot.z - player.z;
    const distH = Math.hypot(dx, dz) || 1;
    const targetYaw = Math.atan2(-dx, -dz);
    const eyeY = player.y + (player.posture === 'crouch' ? 1.32 : 1.78);
    const targetPitch = Math.atan2((bot.y + targetHeightOffset) - eyeY, distH);
    return { targetYaw, targetPitch };
  }

  function snapAimToBot(bot, yawStrength = 0.42, pitchStrength = 0.35, targetH = 1.22) {
    if (!bot || !bot.alive) return;
    const { targetYaw, targetPitch } = getAimAnglesToBot(bot, targetH);
    let dYaw = targetYaw - yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    yaw += dYaw * yawStrength;
    if (pitchStrength > 0) {
      pitch += (targetPitch - pitch) * pitchStrength;
      pitch = Math.max(-0.58, Math.min(0.65, pitch));
    }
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
    if (phase !== 'PLAYING' || activeVehicle || isReloading || isHudEditing) return;
    const cur = getActiveSlotObj();
    const w = WEAPONS[cur.id];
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

    // 2. Gun Fire with Authentic Free Fire Aim Lock & Drag Headshot Magnetism
    if (cur.ammo <= 0) { reloadWeapon(); return; }
    cur.ammo--;
    fireCooldown = w.rate;
    SoundHooks.onShoot(cur.id);

    if (settings.aimMode === 'default') {
      const target = findAimLockBot(0.17, w.range);
      if (target) {
        if (headDragMomentum > 0.15) {
          // Upward Drag on Fire Button -> Head Magnetism locks smoothly on Head (1.68m)!
          snapAimToBot(target, 0.58, 0.45, 1.68);
        } else {
          // Normal tap/hold fire -> Magnetic Body Lock (1.22m)!
          snapAimToBot(target, 0.48, 0.38, 1.22);
        }
      }
    }

    if (playerVisual.curWpnMesh && playerVisual.curWpnMesh.userData.flash) {
      const fl = playerVisual.curWpnMesh.userData.flash;
      fl.visible = true; setTimeout(() => { fl.visible = false; }, 50);
    }

    pitch = Math.min(0.6, pitch + (w.sniper ? 0.016 : 0.003));

    const gunOrigin = new THREE.Vector3();
    playerVisual.weaponMount.getWorldPosition(gunOrigin);
    const targets = [...shootObstacles, ...botHitMeshes];

    for (let p = 0; p < w.pellets; p++) {
      const sx = (Math.random() - 0.5) * w.spread * (isScoped ? 0.25 : 1);
      const sy = (Math.random() - 0.5) * w.spread * (isScoped ? 0.25 : 1);
      raycaster.setFromCamera(new THREE.Vector2(sx, sy), camera);
      raycaster.far = w.range;

      const hits = raycaster.intersectObjects(targets, false);
      let endPt = raycaster.ray.origin.clone().add(raycaster.ray.direction.clone().multiplyScalar(Math.min(w.range, 130)));

      for (let i = 0; i < hits.length; i++) {
        const h = hits[i];
        if (h.distance < 1.8) continue;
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
    activeVehicle = null; isFiring = false; isScoped = false; autoSprint = false; isDiving = false;
    planeMesh.visible = false; sniperScope.style.display = 'none';
    elHud.style.display = 'none'; elCamZone.style.display = 'none'; elMatchLoad.style.display = 'none';
    document.getElementById('end-screen').style.display = 'none';
    document.getElementById('settings-modal').style.display = 'none';
    document.getElementById('shop-modal').style.display = 'none';
    document.getElementById('bag-modal').style.display = 'none';
    document.getElementById('fullmap-modal').style.display = 'none';
    elLobby.style.display = 'block';
    phase = 'LOBBY';

    // Stand cleanly on courtyard plaza facing camera with Victoria Memorial framed behind!
    player.x = 0; player.z = 22.8; player.y = getTerrainHeight(0, 22.8);
    playerVisual.root.visible = true;
    playerVisual.root.position.set(player.x, player.y, player.z);
    playerVisual.root.rotation.y = Math.PI;
    playerVisual.rig.position.y = 0; playerVisual.rig.rotation.x = 0;
    playerVisual.surfboard.visible = false; playerVisual.chute.visible = false; playerVisual.auraRing.visible = false;
    equipVisualWeapon(playerVisual, 'AK47');

    camera.fov = 46; camera.updateProjectionMatrix();
    camera.position.set(0.32, player.y + 1.52, player.z + 4.25);
    camera.lookAt(0, player.y + 1.24, player.z);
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

    activeVehicle = null; isScoped = false; isFiring = false; isReloading = false; autoSprint = false; isDiving = false;
    driveInput.gas = driveInput.brake = driveInput.left = driveInput.right = false;
    btnSprint.classList.remove('active'); btnCrouch.classList.remove('active'); btnProne.classList.remove('active'); btnDive.classList.remove('active');
    zoneRadius = 195; zoneWaitTimer = 25; initialShopTimer = 30;
    matchStartTime = performance.now();

    planeState.x = -155; planeState.y = 115; planeState.z = -145;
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
    isFiring = false; isScoped = false; sniperScope.style.display = 'none';
    elHud.style.display = 'none'; elCamZone.style.display = 'none';
    document.getElementById('shop-modal').style.display = 'none';
    document.getElementById('bag-modal').style.display = 'none';

    const aliveLeft = bots.filter(b => b.alive).length + (victory ? 1 : 2);
    const surv = Math.floor((performance.now() - matchStartTime) / 1000);
    const hsRate = player.totalHits > 0 ? Math.round((player.headshots / player.totalHits) * 100) : 0;

    document.getElementById('end-rank').textContent = victory ? '#1' : `#${aliveLeft}`;
    const t = document.getElementById('end-title');
    t.textContent = victory ? 'BOOYAH!' : 'ELIMINATED';
    t.style.color = victory ? '#ea580c' : '#dc2626';
    document.getElementById('end-desc').textContent = victory ? 'CHAMPION' : 'BETTER LUCK NEXT MATCH';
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
     MULTI-TOUCH CONTROLS + FREE FIRE RIGHT-FIRE DRAG HEADSHOT GESTURE
     ========================================================================= */
  const joyVec = { x: 0, y: 0 };
  let joyTouchId = null, camTouchId = null, fireTouchId = null, flTouchId = null;
  let lastCamX = 0, lastCamY = 0, lastFireX = 0, lastFireY = 0, lastFlX = 0, lastFlY = 0;
  let headDragMomentum = 0; // Decays smoothly; spikes on upward drag on Right Fire button!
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
    if (isHudEditing) return;
    const s = getActiveSens();
    if (phase === 'PLANE') {
      planeCamYaw -= dx * 0.0058;
      planeCamPitch = Math.max(-0.85, Math.min(1.15, planeCamPitch + dy * 0.0058));
      return;
    }

    // Free Fire Right-Fire Drag Gesture: boost upward drag for crisp Drag Headshots!
    let vMult = 1.0;
    if (fromFireButton && dy < -1.0) {
      headDragMomentum = Math.min(1.0, headDragMomentum + Math.abs(dy) * 0.045);
      vMult = 1.35;
      // Head Magnetism: gently damp overshoot when crosshair is near enemy head height
      if (settings.aimMode === 'default' && lockedTargetBot) {
        const { targetPitch } = getAimAnglesToBot(lockedTargetBot, 1.68);
        if (Math.abs(pitch - targetPitch) < 0.055) vMult = 0.35;
      }
    }

    yaw -= dx * s;
    pitch = Math.max(-0.58, Math.min(0.65, pitch - dy * s * vMult));
  }

  // 1. Virtual Joystick (Disables Auto-Sprint IMMEDIATELY when moved!)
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
    if (isHudEditing) return;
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

  // 2. Background Camera Swipe
  elCamZone.addEventListener('touchstart', e => {
    if (isHudEditing || e.target !== elCamZone) return;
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

  elCamZone.addEventListener('mousedown', e => { if (isHudEditing) return; mouseDrag = true; lastCamX = e.clientX; lastCamY = e.clientY; });
  window.addEventListener('mousemove', e => {
    if (!mouseDrag || phase === 'LOBBY' || isHudEditing) return;
    applyLookDelta(e.clientX - lastCamX, e.clientY - lastCamY, false);
    lastCamX = e.clientX; lastCamY = e.clientY;
  });
  window.addEventListener('mouseup', () => { mouseDrag = false; isFiring = false; btnFire.classList.remove('firing'); });

  // 3. Right Fire Button (Touch-Drag Gesture Pad for Drag Headshot!)
  btnFire.addEventListener('touchstart', e => {
    if (isHudEditing) return;
    e.preventDefault(); e.stopPropagation();
    const t = e.changedTouches[0];
    fireTouchId = t.identifier; lastFireX = t.clientX; lastFireY = t.clientY;
    headDragMomentum = 0; isFiring = true; btnFire.classList.add('firing');
  }, { passive: false });
  btnFire.addEventListener('touchmove', e => {
    if (isHudEditing) return;
    e.preventDefault(); e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === fireTouchId) {
        applyLookDelta(t.clientX - lastFireX, t.clientY - lastFireY, true);
        lastFireX = t.clientX; lastFireY = t.clientY;
      }
    }
  }, { passive: false });
  function endFire(e) {
    e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === fireTouchId) { fireTouchId = null; isFiring = false; headDragMomentum = 0; btnFire.classList.remove('firing'); }
    }
  }
  btnFire.addEventListener('touchend', endFire);
  btnFire.addEventListener('touchcancel', endFire);
  btnFire.addEventListener('mousedown', e => { if (isHudEditing) return; e.stopPropagation(); isFiring = true; btnFire.classList.add('firing'); });

  // Left Fire (Stationary — No Drag Gesture)
  btnFireLeft.addEventListener('touchstart', e => { if (isHudEditing) return; e.preventDefault(); e.stopPropagation(); isFiring = true; btnFireLeft.classList.add('active'); }, { passive: false });
  btnFireLeft.addEventListener('touchend', e => { e.stopPropagation(); isFiring = false; btnFireLeft.classList.remove('active'); });
  btnFireLeft.addEventListener('mousedown', e => { if (isHudEditing) return; e.stopPropagation(); isFiring = true; });

  // 4. 360° Free-Look Eye Button
  const btnFreeLook = document.getElementById('btn-freelook');
  btnFreeLook.addEventListener('touchstart', e => {
    if (isHudEditing) return;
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
    if (isScoped && settings.aimMode === 'default') {
      const target = findAimLockBot(0.26, WEAPONS[cur.id].range);
      if (target) snapAimToBot(target, 0.9, 0.85, 1.25);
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
    activeVehicle.speed = 0; activeVehicle = null;
    driveInput.gas = driveInput.brake = driveInput.left = driveInput.right = false;
    playerVisual.root.visible = true;
    setPhaseUI('PLAYING');
  }
  bindTap(btnDrive, () => {
    if (nearbyVehicle && !activeVehicle) {
      activeVehicle = nearbyVehicle; isScoped = false; isFiring = false; sniperScope.style.display = 'none';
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

  bindTap(document.getElementById('minimap-wrap'), () => { drawFullMap(); document.getElementById('fullmap-modal').style.display = 'flex'; });
  document.getElementById('close-fullmap-btn').addEventListener('click', () => { document.getElementById('fullmap-modal').style.display = 'none'; });
  document.getElementById('close-shop-btn').addEventListener('click', () => { document.getElementById('shop-modal').style.display = 'none'; });
  document.getElementById('close-bag-btn').addEventListener('click', () => { document.getElementById('bag-modal').style.display = 'none'; });
  document.getElementById('btn-start-match').addEventListener('click', startMatchmakingFlow);

  function openSettings() {
    document.getElementById('btn-exit-lobby').style.display = phase === 'LOBBY' ? 'none' : 'block';
    document.getElementById('settings-modal').style.display = 'flex';
  }
  document.getElementById('lobby-settings-btn').addEventListener('click', openSettings);
  document.getElementById('hud-settings-btn').addEventListener('click', openSettings);
  document.getElementById('close-settings-btn').addEventListener('click', () => { document.getElementById('settings-modal').style.display = 'none'; });
  document.getElementById('btn-apply-settings').addEventListener('click', () => {
    const nv = document.getElementById('player-name-input').value.trim();
    if (nv) { settings.playerName = nv; document.getElementById('player-name-text').textContent = nv; }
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
    btn.classList.add('active'); settings.graphics = btn.dataset.gfx; applyGraphics();
  }));

  [['general', 'sens-general', 'val-general'], ['reddot', 'sens-reddot', 'val-reddot'],
   ['s2x', 'sens-2x', 'val-2x'], ['s4x', 'sens-4x', 'val-4x'],
   ['sniper', 'sens-sniper', 'val-sniper'], ['freelook', 'sens-freelook', 'val-freelook']].forEach(([k, id, vid]) => {
    const sl = document.getElementById(id), vl = document.getElementById(vid);
    sl.addEventListener('input', () => { settings.sens[k] = Number(sl.value); vl.textContent = sl.value; });
  });

  document.getElementById('btn-reset-sens').addEventListener('click', () => {
    Object.assign(settings.sens, { general: 90, reddot: 84, s2x: 85, s4x: 85, sniper: 80, freelook: 85 });
    document.getElementById('sens-general').value = 90; document.getElementById('val-general').textContent = 90;
    document.getElementById('sens-reddot').value = 84; document.getElementById('val-reddot').textContent = 84;
    document.getElementById('sens-2x').value = 85; document.getElementById('val-2x').textContent = 85;
    document.getElementById('sens-4x').value = 85; document.getElementById('val-4x').textContent = 85;
    document.getElementById('sens-sniper').value = 80; document.getElementById('val-sniper').textContent = 80;
    document.getElementById('sens-freelook').value = 85; document.getElementById('val-freelook').textContent = 85;
  });

  const aimModeBtn = document.getElementById('aim-mode-btn');
  aimModeBtn.addEventListener('click', () => {
    settings.aimMode = settings.aimMode === 'default' ? 'full' : 'default';
    aimModeBtn.classList.toggle('on', settings.aimMode === 'default');
    aimModeBtn.textContent = settings.aimMode === 'default' ? 'DEFAULT' : 'FULL CTRL';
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
    if (headDragMomentum > 0) headDragMomentum = Math.max(0, headDragMomentum - dt * 1.6);

    fpsCount++; fpsTimer += dt;
    if (fpsTimer >= 0.45) {
      document.getElementById('ui-fps').textContent = Math.round(fpsCount / fpsTimer);
      fpsCount = 0; fpsTimer = 0;
    }

    // Pause simulation while in Splash, Lobby, Loading, Ended, or Custom HUD Editor
    if (phase === 'SPLASH' || phase === 'LOBBY' || phase === 'LOADING' || phase === 'ENDED' || isHudEditing) {
      playerVisual.rig.position.y = Math.sin(now * 0.0025) * 0.02;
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
      if (planeState.x > 145 || planeState.z > 145) ejectFromPlane();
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
        playerVisual.rig.rotation.x = 0;
        landTime = performance.now(); initialShopTimer = 30;
        setPhaseUI('PLAYING');
        showFeed('SHOP OPEN');
        updateHUD();
      }

      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = yaw;
      playerVisual.rig.rotation.x = phase === 'SKYDIVE' ? (isDiving ? -0.45 : -0.15) : 0;
      camera.position.set(player.x + Math.sin(yaw) * 8.5, player.y + 4.4, player.z + Math.cos(yaw) * 8.5);
      camera.lookAt(player.x, player.y + 1, player.z);
      updatePlaneLabels();
      drawMapCanvas(minimapCtx, 124, false);
      renderer.render(scene, camera);
      return;
    }

    // -------- PHASE: PLAYING --------
    if (activeVehicle) {
      const gas = (driveInput.gas || keys['KeyW'] || keys['ArrowUp']) ? 1 : 0;
      const brk = (driveInput.brake || keys['KeyS'] || keys['ArrowDown']) ? 1 : 0;
      const steer = ((driveInput.right || keys['KeyD'] || keys['ArrowRight']) ? 1 : 0) - ((driveInput.left || keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0);

      activeVehicle.speed = Math.max(-14, Math.min(activeVehicle.maxSpeed, (activeVehicle.speed + (gas - brk) * 32 * dt) * 0.965));
      if (Math.abs(activeVehicle.speed) > 0.6) activeVehicle.yaw -= steer * 2.25 * dt * (activeVehicle.speed > 0 ? 1 : -1);
      activeVehicle.x -= Math.sin(activeVehicle.yaw) * activeVehicle.speed * dt;
      activeVehicle.z -= Math.cos(activeVehicle.yaw) * activeVehicle.speed * dt;
      resolveWalls({ x: activeVehicle.x, y: BASE_LAND_Y, z: activeVehicle.z, radius: 1.9 });
      activeVehicle.x = Math.max(-MAP_HALF + 4, Math.min(MAP_HALF - 4, activeVehicle.x));
      activeVehicle.z = Math.max(-MAP_HALF + 4, Math.min(MAP_HALF - 4, activeVehicle.z));
      const vy = getTerrainHeight(activeVehicle.x, activeVehicle.z);
      activeVehicle.mesh.position.set(activeVehicle.x, vy, activeVehicle.z);
      activeVehicle.mesh.rotation.y = activeVehicle.yaw;
      activeVehicle.wheels.forEach(w => { w.rotation.x -= activeVehicle.speed * dt * 1.4; });
      player.x = activeVehicle.x; player.y = vy; player.z = activeVehicle.z; yaw = activeVehicle.yaw;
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
        const desiredFacing = (isFiring || isScoped) ? yaw : Math.atan2(-mvX, -mvZ);
        let dF = desiredFacing - charFacingYaw;
        while (dF > Math.PI) dF -= Math.PI * 2;
        while (dF < -Math.PI) dF += Math.PI * 2;
        charFacingYaw += dF * Math.min(1, dt * 14);
      } else {
        playerVisual.legL.rotation.x *= 0.8; playerVisual.legR.rotation.x *= 0.8;
        let dF = yaw - charFacingYaw;
        while (dF > Math.PI) dF -= Math.PI * 2;
        while (dF < -Math.PI) dF += Math.PI * 2;
        charFacingYaw += dF * Math.min(1, dt * 10);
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

      playerVisual.rig.rotation.x = player.posture === 'prone' ? -1.45 : 0;
      playerVisual.rig.position.y = player.posture === 'prone' ? 0.25 : (player.posture === 'crouch' ? -0.35 : 0);
      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = charFacingYaw;
      if (playerVisual.auraRing.visible) playerVisual.auraRing.rotation.z += dt * 3;
    }

    // Continuous Red Crosshair + Soft Magnetic Tracking (Default Aim Lock!)
    lockedTargetBot = !activeVehicle ? findAimLockBot(0.135, 115) : null;
    crosshair.classList.toggle('locked', !!lockedTargetBot);
    if (settings.aimMode === 'default' && lockedTargetBot && !activeVehicle && !freeLookActive && getActiveSlotObj().id !== 'FIST') {
      // Gentle magnetic tracking so moving enemy stays near crosshair
      const trackStr = isFiring ? 0.12 : 0.045;
      const pitchStr = (headDragMomentum > 0.1) ? 0 : (isFiring ? 0.08 : 0.025);
      snapAimToBot(lockedTargetBot, trackStr, pitchStr, headDragMomentum > 0.1 ? 1.68 : 1.22);
    }

    // Third-Person Camera with Wall Collision
    const curW = WEAPONS[getActiveSlotObj().id];
    const targetFov = activeVehicle ? 74 : (isScoped ? curW.zoomFov : 65);
    camera.fov += (targetFov - camera.fov) * 0.24; camera.updateProjectionMatrix();

    if (activeVehicle) {
      camera.position.set(activeVehicle.x + Math.sin(activeVehicle.yaw) * 8.2, player.y + 3.6, activeVehicle.z + Math.cos(activeVehicle.yaw) * 8.2);
      camera.lookAt(activeVehicle.x, player.y + 1.35, activeVehicle.z);
    } else {
      const camYaw = yaw + (freeLookActive ? freeLookYaw : 0);
      const camPitch = Math.max(-0.58, Math.min(0.65, pitch + (freeLookActive ? freeLookPitch : 0)));
      const eyeH = player.posture === 'prone' ? 0.65 : (player.posture === 'crouch' ? 1.32 : 1.78);
      const rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
      const dir = new THREE.Vector3(-Math.sin(camYaw) * Math.cos(camPitch), Math.sin(camPitch), -Math.cos(camYaw) * Math.cos(camPitch));
      const shoulder = freeLookActive ? 0 : (isScoped ? (curW.sniper ? 0 : 0.38) : 0.65);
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
        if (l.type !== 'mushroom') l.mesh.rotation.y += dt * 1.8;
        if (Math.hypot(l.x - player.x, l.z - player.z) < 2.3) {
          if (l.type === 'medkit') { l.active = false; scene.remove(l.mesh); player.medkits++; SoundHooks.onLoot(); showFeed('+1 MEDKIT'); updateHUD(); }
          else if (l.type === 'ammo') {
            l.active = false; scene.remove(l.mesh);
            const cur = getActiveSlotObj(); if (cur.id !== 'FIST') cur.reserve += 30;
            player.glooWalls++; SoundHooks.onLoot(); showFeed('+30 AMMO'); updateHUD();
          } else if (l.type === 'mushroom') {
            l.active = false; scene.remove(l.mesh); player.ep = Math.min(200, player.ep + 60);
            SoundHooks.onLoot(); showFeed('+60 EP'); updateHUD();
          } else if (l.type === 'armor') {
            l.active = false; scene.remove(l.mesh);
            player.helmetLv = Math.max(player.helmetLv, l.level || 2); player.vestLv = Math.max(player.vestLv, l.level || 2);
            SoundHooks.onLoot(); showFeed(`ARMOR L${player.vestLv}`); updateHUD();
          } else if (!nearbyLoot) nearbyLoot = l;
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
        if (!activeVehicle && Math.hypot(airdrop.x - player.x, airdrop.z - player.z) < 3.6) nearbyLoot = 'AIRDROP';
      }
    }

    if (nearbyLoot === 'AIRDROP') { btnLoot.textContent = 'LOOT AIRDROP'; btnLoot.style.display = 'flex'; }
    else if (nearbyLoot) { btnLoot.textContent = nearbyLoot.type === 'weapon' ? `EQUIP ${WEAPONS[nearbyLoot.weaponId].name}` : 'LOOT BOX'; btnLoot.style.display = 'flex'; }
    else btnLoot.style.display = 'none';

    for (let i = grenades.length - 1; i >= 0; i--) {
      const gr = grenades[i]; gr.fuse -= dt; gr.vel.y -= 22 * dt; gr.mesh.position.addScaledVector(gr.vel, dt);
      const gy = getTerrainHeight(gr.mesh.position.x, gr.mesh.position.z) + 0.22;
      if (gr.mesh.position.y < gy) { gr.mesh.position.y = gy; gr.vel.y *= -0.45; gr.vel.x *= 0.7; gr.vel.z *= 0.7; }
      if (gr.fuse <= 0) { explodeGrenade(gr.mesh.position); scene.remove(gr.mesh); grenades.splice(i, 1); }
    }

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
      if (dp > 15 || dc > zoneRadius - 12) {
        b.x += (dx / d) * 5.8 * dt; b.z += (dz / d) * 5.8 * dt;
        b.walkPhase += dt * 8;
        b.visual.legL.rotation.x = Math.sin(b.walkPhase) * 0.55;
        b.visual.legR.rotation.x = -Math.sin(b.walkPhase) * 0.55;
      }
      resolveWalls(b);
      b.y = getTerrainHeight(b.x, b.z);
      b.visual.root.position.set(b.x, b.y, b.z);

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

    drawMapCanvas(minimapCtx, 124, false);
    if (document.getElementById('fullmap-modal').style.display === 'flex') drawFullMap();
    renderer.render(scene, camera);
  }

  /* =========================================================================
     BOOT SEQUENCE
     ========================================================================= */
  loadSavedHudLayout();
  applyGraphics();
  requestAnimationFrame(animate);

  let pct = 0;
  const fill = document.getElementById('splash-bar-fill');
  const stEl = document.getElementById('splash-status');
  const msgs = [
    'BUILDING VICTORIA MEMORIAL...',
    'LOADING HD INDIA MAP...',
    'CALIBRATING AIM LOCK & CUSTOM HUD...',
    'READY'
  ];
  const bt = setInterval(() => {
    pct += 18 + Math.random() * 14;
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
  }, 190);

})();
