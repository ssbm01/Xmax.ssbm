(() => {
  'use strict';

  /* =========================================================================
     FUTURE UPGRADE HOOKS (.GLB 3D MODELS & CUSTOM CLIENT AUDIO)
     ========================================================================= */
  const CUSTOM_GLB_CONFIG = {
    playerModelUrl: null, // পরে .glb ফাইল যোগ করতে চাইলে এখানে পাথ দেবেন (যেমন 'models/player.glb')
    botModelUrl: null
  };

  // আপাতত গেম নীরব রাখা হয়েছে (পরে ক্লায়েন্ট নিজের .mp3 সাউন্ড বসাতে পারবেন)
  const SoundHooks = {
    onShoot: () => {}, onHit: () => {}, onReload: () => {},
    onGloo: () => {}, onExplosion: () => {}, onLoot: () => {},
    onBuy: () => {}, onJumpPad: () => {}
  };

  /* =========================================================================
     SETTINGS, WEAPONS & VENDING SHOP CATALOG
     ========================================================================= */
  const settings = {
    graphics: 'max',
    aimMode: 'default', // 'default' (Smart Aim Lock) | 'full' (Full Control)
    playerName: 'PRO_PLAYER',
    sens: { general: 90, reddot: 84, s2x: 85, s4x: 85, sniper: 80, freelook: 85 }
  };

  const WEAPONS = {
    FIST:   { id: 'FIST',   name: 'FIST',    slotType: 'melee',  damage: 45,  headMult: 1.8, rate: 0.38, mag: 0,  range: 3.2, spread: 0,     zoomFov: 62, sniper: false, color: 0xfdba74, accent: 0x1e293b, pellets: 1 },
    DEAGLE: { id: 'DEAGLE', name: 'D.EAGLE', slotType: 'pistol', damage: 54,  headMult: 2.6, rate: 0.28, mag: 7,  range: 88,  spread: 0.011, zoomFov: 48, sniper: false, color: 0x94a3b8, accent: 0x1e293b, pellets: 1 },
    MP40:   { id: 'MP40',   name: 'MP40',    slotType: 'main',   damage: 24,  headMult: 2.4, rate: 0.075,mag: 24, range: 76,  spread: 0.017, zoomFov: 46, sniper: false, color: 0x1e293b, accent: 0xef4444, pellets: 1 },
    AK47:   { id: 'AK47',   name: 'AK47',    slotType: 'main',   damage: 36,  headMult: 2.7, rate: 0.125,mag: 30, range: 145, spread: 0.012, zoomFov: 36, sniper: false, color: 0x3b2f2f, accent: 0x92400e, pellets: 1 },
    SCAR:   { id: 'SCAR',   name: 'SCAR',    slotType: 'main',   damage: 32,  headMult: 2.6, rate: 0.11, mag: 30, range: 140, spread: 0.009, zoomFov: 34, sniper: false, color: 0xd97706, accent: 0x1e293b, pellets: 1 },
    M1887:  { id: 'M1887',  name: 'M1887',   slotType: 'main',   damage: 25,  headMult: 1.9, rate: 0.52, mag: 2,  range: 36,  spread: 0.055, zoomFov: 52, sniper: false, color: 0x451a03, accent: 0x94a3b8, pellets: 6 },
    AWM:    { id: 'AWM',    name: 'AWM',     slotType: 'main',   damage: 125, headMult: 3.0, rate: 1.10, mag: 5,  range: 270, spread: 0.001, zoomFov: 15, sniper: true,  color: 0x15803d, accent: 0x0f172a, pellets: 1 }
  };

  const SHOP_CATALOG = [
    { id: 'DEAGLE', label: 'Desert Eagle', sub: 'Pistol • High Headshot', price: 200, kind: 'weapon' },
    { id: 'MP40',   label: 'MP40 SMG',     sub: 'Fast Close Range',       price: 400, kind: 'weapon' },
    { id: 'AK47',   label: 'AK47 Rifle',   sub: 'Balanced AR',            price: 500, kind: 'weapon' },
    { id: 'SCAR',   label: 'SCAR Rifle',   sub: 'Low Recoil AR',          price: 500, kind: 'weapon' },
    { id: 'M1887',  label: 'M1887 Shotgun',sub: '2-Shot Devastator',      price: 500, kind: 'weapon' },
    { id: 'AWM',    label: 'AWM Sniper',   sub: '8x Scope • One Shot',    price: 800, kind: 'weapon' },
    { id: 'MEDKIT', label: 'Medkit (+2)',  sub: 'Restores +75 HP each',   price: 100, kind: 'item' },
    { id: 'GLOO',   label: 'Gloo Wall (+3)',sub:'Curved Ice Cover',       price: 150, kind: 'item' },
    { id: 'AMMO',   label: 'Ammo Box (+60)',sub:'Refills active gun',     price: 100, kind: 'item' },
    { id: 'ARMOR',  label: 'Lv.2 Vest+Helm',sub:'Reduces damage',         price: 200, kind: 'item' }
  ];

  const SVG_FIST = '<path d="M19 8.5c0-1.1-.9-2-2-2-.4 0-.7.1-1 .3V6c0-1.1-.9-2-2-2-.6 0-1.1.2-1.4.6C12.2 4.2 11.7 4 11 4c-1.1 0-2 .9-2 2v.4C8.7 6.1 8.4 6 8 6c-1.1 0-2 .9-2 2v5c0 3.9 3.1 7 7 7 3.3 0 6-2.7 6-6V8.5z"/>';
  const SVG_BULLET = '<path d="M18.6 5.4c-1.8-1.8-5.2-1.6-7.8 1L5 12.2l6.8 6.8 5.8-5.8c2.6-2.6 2.8-6 1-7.8zM3.6 13.6L2 15.2 8.8 22l1.6-1.6-6.8-6.8z"/>';

  /* =========================================================================
     SIGMA-STYLE VIBRANT CLEAN PROCEDURAL TEXTURES (ZERO FLICKERING)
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
    grass: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#62a43b'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 60; i++) {
        const x = Math.random() * s, y = Math.random() * s, r = 18 + Math.random() * 34;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(116,184,65,0.34)' : 'rgba(72,135,42,0.28)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(148,208,85,0.45)' : 'rgba(60,118,34,0.35)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 2, 5);
      }
    }, 30, 30),

    road: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#475569'; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(10, 0, 6, s); ctx.fillRect(s - 16, 0, 6, s);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(s / 2 - 5, 18, 10, 88); ctx.fillRect(s / 2 - 5, 146, 10, 88);
    }, 1, 28),

    marble: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 2;
      for (let y = 0; y < s; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke(); }
      for (let x = 0; x < s; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s); ctx.stroke(); }
    }, 4, 3),

    houseWall: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#f5ebd8'; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#3b82f6'; ctx.fillRect(0, s - 46, s, 46);
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, s - 50, s, 6);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(36, 56, 68, 72); ctx.fillRect(152, 56, 68, 72);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
      ctx.strokeRect(36, 56, 68, 72); ctx.strokeRect(152, 56, 68, 72);
    }, 1, 1),

    woodFloor: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#b47844'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 32) {
        ctx.fillStyle = y % 64 === 0 ? '#c2844c' : '#a66b38';
        ctx.fillRect(0, y, s, 30);
      }
    }, 3, 3),

    roof: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#dc5329'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 26) {
        ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(0, y, s, 5);
      }
    }, 3, 2),

    glooIce: makeTex(256, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#e0f2fe'); g.addColorStop(0.5, '#cbd5e1'); g.addColorStop(1, '#94a3b8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.4)' : 'rgba(100,116,139,0.2)';
        ctx.beginPath(); ctx.arc(Math.random() * s, Math.random() * s, 16 + Math.random() * 24, 0, Math.PI * 2); ctx.fill();
      }
    }, 2, 1),

    sand: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#e7cf9b'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,230,0.45)' : 'rgba(180,145,95,0.22)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 3, 3);
      }
    }, 16, 16),

    water: makeTex(256, (ctx, s) => {
      ctx.fillStyle = '#0ea5e9'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = 'rgba(224,242,254,0.38)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 26 + Math.random() * 34, 4);
      }
    }, 26, 26)
  };

  /* =========================================================================
     RENDERER, SCENE, BRIGHT SIGMA SKY & PURE WHITE CLOUDS
     ========================================================================= */
  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7dd3fc);
  scene.fog = new THREE.FogExp2(0xbae6fd, 0.0021);

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.2, 580);

  // Bright Sky Dome
  const skyTex = makeTex(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0.0, '#1d4ed8');
    g.addColorStop(0.42, '#38bdf8');
    g.addColorStop(0.78, '#bae6fd');
    g.addColorStop(1.0, '#f0f9ff');
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  });
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(460, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  ));

  // PURE WHITE FLUFFY CLOUDS (MeshBasicMaterial = Zero Yellow/Green Tint!)
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, fog: false });
  for (let i = 0; i < 16; i++) {
    const cg = new THREE.Group();
    const ang = (i / 16) * Math.PI * 2;
    const rad = 140 + (i % 3) * 65;
    cg.position.set(Math.cos(ang) * rad, 132 + (i % 4) * 12, Math.sin(ang) * rad);
    for (let j = 0; j < 3; j++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(9 + (j === 1 ? 4 : 0), 8, 6), cloudMat);
      p.position.set((j - 1) * 11, j === 1 ? 2 : 0, (j % 2) * 3);
      p.scale.set(1.55, 0.52, 1.05);
      cg.add(p);
    }
    cloudsGroup.add(cg);
  }
  scene.add(cloudsGroup);

  scene.add(new THREE.HemisphereLight(0xf0f9ff, 0x65a30d, 0.92));
  const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.1);
  sunLight.position.set(95, 160, 75);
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
      renderer.shadowMap.enabled = true;
      sunLight.castShadow = true;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  /* =========================================================================
     GLITCH-FREE SMOOTH TERRAIN + ELEVATED PLATFORMS (NO SINKING / NO WATER BUG)
     ========================================================================= */
  const MAP_HALF = 185;
  const BASE_LAND_Y = 1.8;   // Island base well above Ocean (-2.0m) -> ZERO water clipping in fields!
  const WATER_LEVEL = -2.0;

  const wallColliders = [];
  const shootObstacles = [];
  const cameraObstacles = [];
  const platforms = [];       // Roofs, Watchtower decks & ramps players can stand on!
  const jumpTires = [];       // Sigma Yellow Jump Tires!
  const vendingMachines = []; // Blue 3D Vending Machines!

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

  // 100% Continuous & Smooth Height Function (Zero sharp cliffs, zero sinking, zero water bleed!)
  function getTerrainHeight(x, z) {
    const distCenter = Math.hypot(x, z);
    const edgeDist = Math.max(Math.abs(x), Math.abs(z));

    // Smooth coastal slope ONLY outside MAP_HALF - 16
    if (edgeDist > MAP_HALF - 16) {
      const coastT = smoothstep(MAP_HALF - 16, MAP_HALF + 16, edgeDist);
      return BASE_LAND_Y * (1 - coastT) + (WATER_LEVEL - 0.8) * coastT;
    }

    // Smoothly flatten Victoria Memorial plaza, main roads, and house footprints
    let flatMask = smoothstep(32, 46, distCenter);
    flatMask *= smoothstep(9.5, 22, Math.abs(x));
    flatMask *= smoothstep(9.5, 22, Math.abs(z));
    for (let i = 0; i < HOUSE_SITES.length; i++) {
      const h = HOUSE_SITES[i];
      const hd = Math.hypot(x - h.x, z - h.z);
      if (hd < 24) flatMask *= smoothstep(13, 24, hd);
    }

    // Gentle positive rolling hills (ALWAYS >= BASE_LAND_Y so land NEVER dips into water!)
    const rawHill = (Math.sin(x * 0.028) * Math.cos(z * 0.028) * 0.5 + 0.5) * 4.2
                  + (Math.sin(x * 0.055 + z * 0.045) * 0.5 + 0.5) * 1.4;
    return BASE_LAND_Y + rawHill * flatMask;
  }

  // Returns walkable height including rooftops & Sniper Watchtower ramps/decks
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

  // Build Terrain Mesh (High enough subdivision to match getTerrainHeight smoothly)
  const terrainGeo = new THREE.PlaneGeometry(MAP_HALF * 2.18, MAP_HALF * 2.18, 92, 92);
  terrainGeo.rotateX(-Math.PI / 2);
  const tp = terrainGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setY(i, getTerrainHeight(tp.getX(i), tp.getZ(i)));
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({ map: TEX.grass, roughness: 0.9 }));
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh); // Intentionally NOT in shootObstacles for 60 FPS!

  // Sandy Coastal Ring & Ocean (Strictly below island level)
  const beachMesh = new THREE.Mesh(
    new THREE.RingGeometry(MAP_HALF - 10, MAP_HALF + 32, 48),
    new THREE.MeshStandardMaterial({ map: TEX.sand, roughness: 0.94 })
  );
  beachMesh.rotation.x = -Math.PI / 2;
  beachMesh.position.y = WATER_LEVEL + 0.45;
  scene.add(beachMesh);

  const oceanMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1050, 1050),
    new THREE.MeshStandardMaterial({ map: TEX.water, roughness: 0.22, metalness: 0.14 })
  );
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.y = WATER_LEVEL;
  scene.add(oceanMesh);

  // Clean Asphalt Roads (Elevated cleanly above BASE_LAND_Y -> ZERO Z-fighting!)
  const roadMat = new THREE.MeshStandardMaterial({ map: TEX.road, roughness: 0.86 });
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
    if (collide) {
      wallColliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, maxY: y + h / 2 });
    }
    return m;
  }

  function addVendingMachine(x, z, rotY = 0) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.35, 0.9), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 }));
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

  // Sigma Yellow Jump Tire (Walk onto it to bounce onto rooftops!)
  function addJumpTire(x, z) {
    const gy = getTerrainHeight(x, z);
    const g = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.25, 0.55, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
    );
    outer.position.y = 0.28; outer.castShadow = true;
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 0.6, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
    );
    core.position.y = 0.28;
    g.add(outer, core);
    g.position.set(x, gy, z);
    scene.add(g);
    jumpTires.push({ x, z, y: gy, cd: 0 });
  }

  // Sigma Sniper Watchtower (Walkable Wooden Ramp + High Sniper Deck!)
  function addWatchtower(x, z) {
    const gy = getTerrainHeight(x, z);
    const woodM = new THREE.MeshStandardMaterial({ map: TEX.woodFloor, roughness: 0.8 });
    const postM = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const deckH = 5.4;

    // 4 Corner Stilts
    [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]].forEach(([px, pz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, deckH, 0.4), postM);
      leg.position.set(x + px, gy + deckH / 2, z + pz); leg.castShadow = true;
      scene.add(leg); shootObstacles.push(leg);
    });

    // Upper Platform Deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 5.6), woodM);
    deck.position.set(x, gy + deckH, z); deck.castShadow = true; deck.receiveShadow = true;
    scene.add(deck); shootObstacles.push(deck);
    platforms.push({ minX: x - 2.9, maxX: x + 2.9, minZ: z - 2.9, maxZ: z + 2.9, y: gy + deckH + 0.18 });

    // Low Sniper Guardrails (North, West, East)
    const railN = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.0, 0.22), postM);
    railN.position.set(x, gy + deckH + 0.65, z - 2.7);
    const railW = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 5.6), postM);
    railW.position.set(x - 2.7, gy + deckH + 0.65, z);
    const railE = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 5.6), postM);
    railE.position.set(x + 2.7, gy + deckH + 0.65, z);
    scene.add(railN, railW, railE);
    shootObstacles.push(railN, railW, railE);

    // Walkable Ramp (South Side: z+2.8 down to z+10.8)
    const rampLen = Math.hypot(8.0, deckH);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.28, rampLen), woodM);
    ramp.position.set(x, gy + deckH / 2, z + 6.8);
    ramp.rotation.x = Math.atan2(deckH, 8.0);
    ramp.receiveShadow = true; scene.add(ramp);
    platforms.push({ minX: x - 1.4, maxX: x + 1.4, minZ: z + 2.7, maxZ: z + 10.9, rampZ: true, y0: gy + deckH + 0.16, y1: gy + 0.12 });
  }

  /* ---- CENTER LANDMARK: 3D WHITE MARBLE VICTORIA MEMORIAL ---- */
  function buildVictoriaMemorial() {
    const gy = BASE_LAND_Y;
    const marbleMat = new THREE.MeshStandardMaterial({ map: TEX.marble, roughness: 0.4 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.75 });
    const poolMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, metalness: 0.25 });

    // Grand Marble Courtyard
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(46, 0.2, 42), marbleMat);
    plaza.position.set(0, gy + 0.1, 0); plaza.receiveShadow = true;
    scene.add(plaza);

    // Reflecting Pool placed neatly to the South-East of entrance (Lobby player stands cleanly on marble!)
    const pool = new THREE.Mesh(new THREE.BoxGeometry(10, 0.22, 6), poolMat);
    pool.position.set(0, gy + 0.12, 15.5);
    scene.add(pool);

    // Enterable Hall Walls (4 wide arched entrances)
    const h = 7.2, t = 1.1;
    addWorldBox(-7.2, gy + h / 2, -9, 7.6, h, t, marbleMat);
    addWorldBox(7.2,  gy + h / 2, -9, 7.6, h, t, marbleMat);
    addWorldBox(-7.2, gy + h / 2,  9, 7.6, h, t, marbleMat);
    addWorldBox(7.2,  gy + h / 2,  9, 7.6, h, t, marbleMat);
    addWorldBox(-11,  gy + h / 2, -6, t, h, 6, marbleMat);
    addWorldBox(-11,  gy + h / 2,  6, t, h, 6, marbleMat);
    addWorldBox(11,   gy + h / 2, -6, t, h, 6, marbleMat);
    addWorldBox(11,   gy + h / 2,  6, t, h, 6, marbleMat);

    // Walkable Upper Roof Deck (Reachable via Yellow Jump Tire!)
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(23.5, 1.0, 19.5), marbleMat);
    roofDeck.position.set(0, gy + h + 0.5, 0); roofDeck.castShadow = true; roofDeck.receiveShadow = true;
    scene.add(roofDeck); shootObstacles.push(roofDeck); cameraObstacles.push(roofDeck);
    platforms.push({ minX: -11.7, maxX: 11.7, minZ: -9.7, maxZ: 9.7, y: gy + h + 1.02 });

    // Central Dome + Golden Spire
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.8, 4.2, 20), marbleMat);
    drum.position.set(0, gy + h + 3.0, 0);
    const mainDome = new THREE.Mesh(new THREE.SphereGeometry(5.4, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), marbleMat);
    mainDome.position.set(0, gy + h + 5.0, 0);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.34, 3.6, 8), goldMat);
    spire.position.set(0, gy + h + 11.8, 0);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), goldMat);
    finial.position.set(0, gy + h + 13.8, 0);
    scene.add(drum, mainDome, spire, finial);

    // 4 Corner Chhatri Towers
    [[-10.2, -8.2], [10.2, -8.2], [-10.2, 8.2], [10.2, 8.2]].forEach(([tx, tz]) => {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 3.4, 12), marbleMat);
      tw.position.set(tx, gy + h + 2.6, tz);
      const cp = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), marbleMat);
      cp.position.set(tx, gy + h + 4.2, tz);
      const pn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.4, 6), goldMat);
      pn.position.set(tx, gy + h + 6.4, tz);
      scene.add(tw, cp, pn);
    });

    // Vending Machine inside Hall & Jump Tire outside East Wing
    addVendingMachine(-8.5, 0, Math.PI / 2);
    addJumpTire(13.8, 4.5);
  }
  buildVictoriaMemorial();

  /* ---- COLORFUL INDIAN HOUSES + VENDING MACHINES + JUMP TIRES + WATCHTOWERS ---- */
  const houseWallMat = new THREE.MeshStandardMaterial({ map: TEX.houseWall, roughness: 0.8 });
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

    // Flat walkable roof deck + stylized trim
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(h.w + 0.8, 0.45, h.d + 0.8), roofMat);
    roofSlab.position.set(h.x, gy + hh + 0.22, h.z); roofSlab.castShadow = true; roofSlab.receiveShadow = true;
    scene.add(roofSlab); shootObstacles.push(roofSlab); cameraObstacles.push(roofSlab);
    platforms.push({ minX: h.x - h.w / 2 - 0.3, maxX: h.x + h.w / 2 + 0.3, minZ: h.z - h.d / 2 - 0.3, maxZ: h.z + h.d / 2 + 0.3, y: gy + hh + 0.46 });

    if (h.hasVendor) addVendingMachine(h.x - h.w / 2 + 1.2, h.z - h.d / 2 + 1.1, 0);
    if (h.hasTire) addJumpTire(h.x + h.w / 2 + 2.0, h.z);
  });

  // 3 Sniper Watchtowers across India
  addWatchtower(-34, -26);
  addWatchtower(34, 26);
  addWatchtower(-36, 78);

  // Clean Cover Barriers & Stylized Trees
  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e8b37, roughness: 0.8 });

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
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * sc, 0.5 * sc, 4.8 * sc, 7), barkMat);
    trunk.position.set(tx, gy + 2.4 * sc, tz); trunk.castShadow = true;
    scene.add(trunk); shootObstacles.push(trunk);
    wallColliders.push({ minX: tx - 0.55, maxX: tx + 0.55, minZ: tz - 0.55, maxZ: tz + 0.55, maxY: gy + 5 });
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 * sc, 1), leafMat);
    crown.position.set(tx, gy + 5.6 * sc, tz); crown.castShadow = true;
    scene.add(crown);
  }

  // Safe Zone Blue Cylinder
  const zoneMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 100, 56, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
  );
  zoneMesh.position.y = 44;
  scene.add(zoneMesh);

  /* =========================================================================
     CHARACTER, WEAPONS, SURFBOARD, CARGO PLANE, JEEP & SPORTS CAR
     ========================================================================= */
  function createWeapon3D(weaponId) {
    const w = WEAPONS[weaponId] || WEAPONS.AK47;
    const g = new THREE.Group();
    if (weaponId === 'FIST') return g;
    const mainM = new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.45, metalness: 0.5 });
    const accM = new THREE.MeshStandardMaterial({ color: w.accent, roughness: 0.5 });
    const len = weaponId === 'AWM' ? 1.15 : (weaponId === 'DEAGLE' ? 0.36 : (weaponId === 'MP40' ? 0.62 : 0.86));

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, len), mainM);
    body.position.set(0, 0, -len * 0.35);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, len * 0.65, 8), mainM);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.03, -len * 0.85);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.1), accM);
    grip.position.set(0, -0.14, -0.02); grip.rotation.x = 0.22;
    g.add(body, barrel, grip);

    if (weaponId !== 'M1887' && weaponId !== 'DEAGLE') {
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.1), accM);
      mag.position.set(0, -0.18, -0.32); mag.rotation.x = -0.18;
      g.add(mag);
    }
    if (weaponId === 'AWM') {
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.04, 0.34, 10), accM);
      sc.rotation.x = Math.PI / 2; sc.position.set(0, 0.12, -0.32);
      g.add(sc);
    }
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    flash.position.set(0, 0.03, -len * 1.15); flash.visible = false;
    g.add(flash); g.userData.flash = flash;
    return g;
  }

  function createHuman(isPlayer, jacketColor, botIndex = -1) {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    const skinM = new THREE.MeshStandardMaterial({ color: 0xebb99a, roughness: 0.7 });
    const hairM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xf8fafc : 0x1c1917, roughness: 0.72 });
    const jacketM = new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.6 });
    const accentM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xf8fafc : jacketColor, roughness: 0.6 });
    const pantsM = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
    const shoeM = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xf8fafc : 0x1e293b, roughness: 0.55 });

    const headPivot = new THREE.Group(); headPivot.position.y = 1.66;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 12), skinM);
    head.scale.set(0.92, 1.08, 0.96); head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairM);
    hair.position.set(0, 0.03, 0.01);
    headPivot.add(head, hair);
    if (isPlayer) {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), hairM); bun.position.set(0, 0.24, 0.06);
      const mask = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), pantsM); mask.position.set(0, -0.07, -0.14);
      headPivot.add(bun, mask);
    }

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.14, 10), skinM); neck.position.y = 1.46;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.6, 12), jacketM);
    torso.scale.set(1.22, 1, 0.8); torso.position.y = 1.15; torso.castShadow = true;

    const backWeaponMount = new THREE.Group();
    backWeaponMount.position.set(0.04, 1.24, 0.25);
    backWeaponMount.rotation.set(0.2, Math.PI / 2, 0.65);

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), pantsM);
    pelvis.scale.set(1.1, 0.72, 0.82); pelvis.position.y = 0.85;

    function makeArm(side, mat) {
      const p = new THREE.Group(); p.position.set(side * 0.34, 1.38, 0);
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), mat);
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.32, 8), mat); up.position.y = -0.17; up.castShadow = true;
      const fo = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.28, 8), mat); fo.position.y = -0.44;
      const ha = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), skinM); ha.position.y = -0.60;
      p.add(sh, up, fo, ha); return p;
    }
    const armL = makeArm(-1, jacketM);
    const armR = makeArm(1, accentM);

    const weaponMount = new THREE.Group();
    weaponMount.position.set(-0.04, -0.58, -0.06);
    weaponMount.rotation.x = -1.15;
    armR.add(weaponMount);

    function makeLeg(side) {
      const p = new THREE.Group(); p.position.set(side * 0.14, 0.84, 0);
      const th = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.42, 8), pantsM); th.position.y = -0.21; th.castShadow = true;
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.40, 8), pantsM); sh.position.y = -0.60;
      const bt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.26), shoeM); bt.position.set(0, -0.80, -0.05);
      p.add(th, sh, bt); return p;
    }
    const legL = makeLeg(-1); const legR = makeLeg(1);
    rig.add(headPivot, neck, torso, backWeaponMount, pelvis, armL, armR, legL, legR);

    // Sigma Hover Surfboard (Shown under feet during Skydive!)
    const surfboard = new THREE.Group();
    const sbBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.1, 2.3),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.4 })
    );
    const sbStripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 2.0), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    surfboard.add(sbBody, sbStripe);
    surfboard.position.set(0, -0.06, 0);
    surfboard.visible = false;
    root.add(surfboard);

    // Colorful Parachute Canopy
    const chute = new THREE.Group();
    const can = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshStandardMaterial({ color: 0xf97316, side: THREE.DoubleSide })
    );
    can.position.y = 4.2;
    const cordM = new THREE.LineBasicMaterial({ color: 0xffffff });
    [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]].forEach(([cx, cz]) => {
      chute.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 1.4, 0.12), new THREE.Vector3(cx, 4.3, cz)
      ]), cordM));
    });
    chute.add(can); chute.visible = false; root.add(chute);

    // Aura Skill Ring
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(1.35, 2.1, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.68 })
    );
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
      charObj.armR.rotation.x = 0;
      charObj.armL.rotation.x = 0;
      if (stowedGunId) {
        charObj.backWpnMesh = createWeapon3D(stowedGunId);
        charObj.backWeaponMount.add(charObj.backWpnMesh);
      }
    }
  }

  // 4-Propeller Cargo Plane
  const planeProps = [];
  function createCargoPlane() {
    const g = new THREE.Group();
    const hullM = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.4 });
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

  // Vehicles: Tactical Jeep & Sleek Sigma Sports Car!
  function createVehicle(type, x, z, color) {
    const g = new THREE.Group();
    const bodyM = new THREE.MeshStandardMaterial({ color, roughness: type === 'sport' ? 0.22 : 0.55, metalness: type === 'sport' ? 0.6 : 0.25 });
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
  let phase = 'SPLASH'; // SPLASH | LOBBY | LOADING | PLANE | SKYDIVE | PARACHUTE | PLAYING | ENDED
  const BOT_COUNT = 20;

  let yaw = 0, pitch = -0.06;
  let charFacingYaw = 0; // Smoothly turns character toward running direction!
  let planeCamYaw = 0.75, planeCamPitch = 0.26;
  let freeLookActive = false, freeLookYaw = 0, freeLookPitch = 0;

  let isScoped = false, isFiring = false, isReloading = false, isDiving = false;
  let autoSprint = false;
  let fireCooldown = 0;
  let matchStartTime = 0, landTime = 0;
  let initialShopTimer = 0;
  let zoneRadius = 195, zoneWaitTimer = 25;

  const driveInput = { gas: false, brake: false, left: false, right: false };

  const bots = [], botHitMeshes = [], lootObjects = [], glooWalls = [], grenades = [], tracers = [], particles = [];
  const planeMesh = createCargoPlane();
  const planeState = { x: -160, y: 115, z: -150, dirX: 0.72, dirZ: 0.69, startX: -160, startZ: -150, endX: 160, endZ: 160 };

  const vehicles = [
    createVehicle('sport', 6, 36, 0xef4444),
    createVehicle('sport', -6, -72, 0x06b6d4),
    createVehicle('jeep', 76, 6, 0x4d7c0f),
    createVehicle('jeep', -76, -6, 0x3f6212)
  ];
  let activeVehicle = null, airdrop = null, nearbyVehicle = null, nearbyLoot = null, nearVending = false;

  const player = {
    x: 0, y: BASE_LAND_Y, z: 22, vy: 0, onGround: true, radius: 0.65,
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
     DOM REFERENCES & HUD HELPERS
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
  const flightHint = document.getElementById('flight-hint');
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
    feedTimer = setTimeout(() => { killFeed.style.opacity = '0'; }, 2100);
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
    setTimeout(() => d.remove(), 650);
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
    const strip = [dirs[(idx + 6) % 8], dirs[(idx + 7) % 8], `[ ${dirs[idx]} ]`, dirs[(idx + 1) % 8], dirs[(idx + 2) % 8]].join(' • ');
    document.getElementById('compass-strip').textContent = strip;
    document.getElementById('compass-val').textContent = `${deg}° ${dirs[idx]}`;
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
    document.getElementById('active-wpn-ammo').textContent = cur.id === 'FIST' ? '∞' : `${cur.ammo}/${cur.reserve}`;
    document.getElementById('active-wpn-rld').textContent = cur.id === 'FIST' ? 'MELEE' : (isReloading ? 'RELOADING...' : '↻ TAP RELOAD');
    document.getElementById('active-wpn-icon').textContent = cur.id === 'FIST' ? '✊' : (w.sniper ? '🎯' : '🔫');

    const fireSvgPath = cur.id === 'FIST' ? SVG_FIST : SVG_BULLET;
    document.querySelectorAll('.dyn-fire-svg').forEach(svg => { svg.innerHTML = fireSvgPath; });

    for (let i = 0; i < 4; i++) {
      const el = document.getElementById(`sub-slot-${i}`);
      const sl = player.slots[i];
      el.classList.toggle('active', i === player.activeSlot);
      el.querySelector('.ss-name').textContent = sl ? WEAPONS[sl.id].name : 'EMPTY';
      el.querySelector('.ss-ammo').textContent = sl ? (sl.id === 'FIST' ? '∞' : sl.ammo) : '--';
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
    flightHint.style.display = phase === 'PLANE' ? 'block' : 'none';
    document.getElementById('cabin-pill').style.display = phase === 'PLANE' ? 'block' : 'none';
    document.getElementById('alt-box').style.display = (phase === 'SKYDIVE' || phase === 'PARACHUTE') ? 'block' : 'none';
    document.getElementById('fullmap-eject-btn').style.display = phase === 'PLANE' ? 'inline-block' : 'none';
  }

  /* =========================================================================
     LOOT, CURVED GLOO WALL (FIXED ANGLE!), GRENADE, SHOP & BACKPACK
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
    setTimeout(() => { airdropAlert.style.display = 'none'; }, 4200);
  }

  function resolveWalls(ent) {
    ent.x = Math.max(-MAP_HALF + 3, Math.min(MAP_HALF - 3, ent.x));
    ent.z = Math.max(-MAP_HALF + 3, Math.min(MAP_HALF - 3, ent.z));
    const r = ent.radius || 0.65;
    const ey = ent.y !== undefined ? ent.y : BASE_LAND_Y;
    for (let i = 0; i < wallColliders.length; i++) {
      const o = wallColliders[i];
      if (o.maxY !== undefined && ey > o.maxY - 0.25) continue; // Allow walking cleanly on rooftops!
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
    scene.add(line); tracers.push({ line, life: 0.065 });
  }

  function spawnParticle(pos, vel, color, size, life) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 6, 6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
    m.position.copy(pos); scene.add(m);
    particles.push({ mesh: m, vel, life, maxLife: life });
  }

  // FIXED: Curved Ice Gloo Wall always faces directly in front of player!
  function deployGlooWall() {
    if (phase !== 'PLAYING' || activeVehicle) return;
    if (player.glooWalls <= 0) { showFeed('কোনো GLOO WALL নেই — Shop থেকে কিনুন!'); return; }
    player.glooWalls--; SoundHooks.onGloo();

    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const gx = player.x + fx * 3.0, gz = player.z + fz * 3.0;
    const gy = getSupportHeight(gx, gz, player.y + 0.5);

    // Cylinder arc centered around local -Z (theta = PI) so rotating by yaw places it squarely ahead!
    const geo = new THREE.CylinderGeometry(2.6, 2.75, 2.75, 14, 3, true, Math.PI * 0.72, Math.PI * 0.56);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const n = (Math.sin(pos.getX(i) * 3.2) + Math.cos(pos.getY(i) * 4.5)) * 0.12;
      pos.setX(i, pos.getX(i) + n);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: TEX.glooIce, roughness: 0.6, side: THREE.DoubleSide }));
    mesh.position.set(player.x + fx * 0.65, gy + 1.38, player.z + fz * 0.65);
    mesh.rotation.y = yaw;
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);

    const collider = { minX: gx - 1.45, maxX: gx + 1.45, minZ: gz - 1.45, maxZ: gz + 1.45, maxY: gy + 2.8 };
    wallColliders.push(collider); shootObstacles.push(mesh); cameraObstacles.push(mesh);
    const gw = { mesh, collider, hp: 420 };
    mesh.userData.glooWall = gw;
    glooWalls.push(gw);

    showFeed('GLOO WALL DEPLOYED!');
    updateHUD();
  }

  function throwGrenade() {
    if (phase !== 'PLAYING' || activeVehicle) return;
    if (player.grenades <= 0) { showFeed('কোনো GRENADE নেই!'); return; }
    player.grenades--;
    const dir = new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch) + 0.35, -Math.cos(yaw) * Math.cos(pitch)).normalize();
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshStandardMaterial({ color: 0x15803d, emissive: 0xdc2626, emissiveIntensity: 0.45 }));
    m.position.set(player.x, player.y + 1.6, player.z); scene.add(m);
    grenades.push({ mesh: m, vel: dir.multiplyScalar(23), fuse: 2.0 });
    showFeed('GRENADE THROWN!'); updateHUD();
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
    if (dp < 8) damagePlayer((1 - dp / 8) * 70, 'Grenade');
  }

  /* =========================================================================
     WEAPONS, SHOP, BACKPACK, SMART DEFAULT AIM LOCK & CLOSE-RANGE FIST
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
    if (!player.slots[idx]) { showFeed('এই স্লট খালি — গান লুট বা Shop থেকে কিনুন!'); return; }
    player.activeSlot = idx;
    isReloading = false; isScoped = false;
    btnScope.classList.remove('active');
    sniperScope.style.display = 'none';
    crosshair.classList.remove('scoped');
    equipVisualWeapon(playerVisual, player.slots[idx].id, getStowedGunId());
    updateHUD();
  }

  function openShopModal() {
    if (phase !== 'PLAYING') return;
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
        <button class="buy-btn" ${player.coins < item.price ? 'disabled' : ''}>🪙 ${item.price}</button>`;
      card.querySelector('.buy-btn').addEventListener('click', () => {
        if (player.coins < item.price) return;
        player.coins -= item.price; SoundHooks.onBuy();
        if (item.kind === 'weapon') { giveWeaponToPlayer(item.id); showFeed(`BOUGHT ${item.label}!`); }
        else if (item.id === 'MEDKIT') { player.medkits += 2; showFeed('+2 MEDKITS BOUGHT'); }
        else if (item.id === 'GLOO') { player.glooWalls += 3; showFeed('+3 GLOO WALLS BOUGHT'); }
        else if (item.id === 'AMMO') {
          const cur = getActiveSlotObj();
          if (cur.id !== 'FIST') cur.reserve += 60;
          else if (player.slots[0]) player.slots[0].reserve += 60;
          showFeed('+60 AMMO BOUGHT');
        } else if (item.id === 'ARMOR') {
          player.helmetLv = Math.max(player.helmetLv, 2); player.vestLv = Math.max(player.vestLv, 2);
          showFeed('LV.2 VEST & HELMET EQUIPPED');
        }
        renderShopItems(); updateHUD();
      });
      grid.appendChild(card);
    });
  }

  function openBagModal() {
    if (phase !== 'PLAYING') return;
    document.getElementById('bag-content').innerHTML = `
      <div class="bag-row"><span>🪙 Coins</span><strong>${player.coins}</strong></div>
      <div class="bag-row"><span>🪖 Helmet / 🦺 Vest</span><strong>Lv.${player.helmetLv} / Lv.${player.vestLv}</strong></div>
      <div class="bag-row"><span>➕ Medkits</span><strong>${player.medkits}</strong></div>
      <div class="bag-row"><span>🛡 Gloo Walls</span><strong>${player.glooWalls}</strong></div>
      <div class="bag-row"><span>💣 Grenades</span><strong>${player.grenades}</strong></div>
      <div class="bag-row"><span>⚡ EP Energy</span><strong>${Math.floor(player.ep)} / 200</strong></div>`;
    document.getElementById('bag-modal').style.display = 'flex';
  }

  function reloadWeapon() {
    const cur = getActiveSlotObj();
    if (cur.id === 'FIST') { showFeed('FIST-এ রিলোড লাগে না!'); return; }
    const w = WEAPONS[cur.id];
    if (isReloading) return;
    if (cur.ammo >= w.mag) { showFeed('AMMO FULL আছে!'); return; }
    if (cur.reserve <= 0) { showFeed('রিজার্ভ অ্যামো শেষ — লুট বা শপ করুন!'); return; }
    isReloading = true; SoundHooks.onReload(); updateHUD();
    setTimeout(() => {
      if (phase !== 'PLAYING') return;
      const take = Math.min(w.mag - cur.ammo, cur.reserve);
      cur.ammo += take; cur.reserve -= take;
      isReloading = false; updateHUD();
    }, 1050);
  }

  function useMedkit() {
    if (phase !== 'PLAYING') return;
    if (player.medkits <= 0) { showFeed('কোনো MEDKIT নেই!'); return; }
    if (player.hp >= player.maxHp) { showFeed('আপনার HP আগে থেকেই FULL!'); return; }
    player.medkits--; player.hp = Math.min(player.maxHp, player.hp + 75);
    SoundHooks.onLoot(); showFeed('+75 HP HEALED'); updateHUD();
  }

  function activateSkill() {
    if (phase !== 'PLAYING') return;
    if (player.skillActive > 0) { showFeed('AURA SKILL চালু আছে!'); return; }
    if (player.skillCooldown > 0) { showFeed(`SKILL READY IN ${Math.ceil(player.skillCooldown)}s`); return; }
    player.skillActive = 10; player.skillCooldown = 28;
    playerVisual.auraRing.visible = true;
    showFeed('AURA SKILL ON! (+SPEED & +HP)'); updateHUD();
  }

  const raycaster = new THREE.Raycaster();

  // Finds best visible enemy inside aim cone (Used for Red Crosshair + Smart Default Aim Lock!)
  function findAimLockBot(maxAngle = 0.145, maxDist = 110) {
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
        // Verify clear line of sight (don't lock through walls!)
        raycaster.set(camera.position, toB.normalize());
        raycaster.far = dist - 0.4;
        if (raycaster.intersectObjects(shootObstacles, false).length === 0) {
          bestAng = ang; best = b;
        }
      }
    }
    return best;
  }

  function snapAimToBot(bot, strength = 0.35, allowVerticalPull = true) {
    if (!bot || !bot.alive) return;
    const dx = bot.x - player.x, dz = bot.z - player.z;
    const distH = Math.hypot(dx, dz) || 1;
    const targetYaw = Math.atan2(-dx, -dz);
    let dYaw = targetYaw - yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    yaw += dYaw * strength;

    if (allowVerticalPull) {
      const eyeY = player.y + (player.posture === 'crouch' ? 1.3 : 1.75);
      const targetPitch = Math.atan2((bot.y + 1.25) - eyeY, distH);
      pitch += (targetPitch - pitch) * (strength * 0.7);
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
      showFeed(isHead ? `💀 HEADSHOT! ${bot.name} (+200 🪙)` : `💀 ${bot.name} ELIMINATED (+200 🪙)`);
      updateHUD();
      if (bots.every(b => !b.alive)) endMatch(true);
    }
  }

  function damagePlayer(rawDmg, attacker = 'Enemy') {
    if (phase !== 'PLAYING') return;
    if ((performance.now() - landTime) < 6000 && attacker !== 'Safe Zone') return;
    const red = 1 - (player.vestLv * 0.14);
    player.hp -= rawDmg * red;
    damageFlash.style.opacity = '1';
    setTimeout(() => { damageFlash.style.opacity = '0'; }, 140);
    if (player.hp <= 0) { player.hp = 0; player.killedBy = attacker; updateHUD(); endMatch(false); }
    else updateHUD();
  }

  function playerShoot() {
    if (phase !== 'PLAYING' || activeVehicle || isReloading) return;
    const cur = getActiveSlotObj();
    const w = WEAPONS[cur.id];
    charFacingYaw = yaw;

    // 1. FIXED CLOSE-RANGE FIST MELEE (Body-based forward cone — Hits reliably every punch!)
    if (cur.id === 'FIST') {
      fireCooldown = w.rate;
      SoundHooks.onShoot('FIST');
      playerVisual.armR.rotation.x = 1.75;
      setTimeout(() => { if (getActiveSlotObj().id === 'FIST') playerVisual.armR.rotation.x = 0; }, 140);

      const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      let bestBot = null, bestD = 3.1;
      for (let i = 0; i < bots.length; i++) {
        const b = bots[i]; if (!b.alive) continue;
        const dx = b.x - player.x, dz = b.z - player.z;
        const d = Math.hypot(dx, dz);
        if (d < bestD && Math.abs(b.y - player.y) < 2.2) {
          const dot = (dx * fx + dz * fz) / (d || 1);
          if (dot > 0.3 || d < 1.35) { bestD = d; bestBot = b; }
        }
      }
      if (bestBot) {
        const isHead = pitch > 0.14;
        damageBot(bestBot, isHead ? w.damage * w.headMult : w.damage, isHead, new THREE.Vector3(bestBot.x, bestBot.y + (isHead ? 1.7 : 1.2), bestBot.z));
      }
      return;
    }

    // 2. GUN FIRE WITH SMART DEFAULT AIM LOCK
    if (cur.ammo <= 0) { reloadWeapon(); return; }
    cur.ammo--;
    fireCooldown = w.rate;
    SoundHooks.onShoot(cur.id);

    if (settings.aimMode === 'default') {
      const lockBot = findAimLockBot(0.14, w.range);
      // Only lock horizontally if player is actively dragging upward for Drag Headshot!
      if (lockBot) snapAimToBot(lockBot, 0.32, !draggingFireUp);
    }

    if (playerVisual.curWpnMesh && playerVisual.curWpnMesh.userData.flash) {
      const fl = playerVisual.curWpnMesh.userData.flash;
      fl.visible = true; setTimeout(() => { fl.visible = false; }, 50);
    }

    pitch = Math.min(0.58, pitch + (w.sniper ? 0.018 : 0.004));

    const gunOrigin = new THREE.Vector3();
    playerVisual.weaponMount.getWorldPosition(gunOrigin);
    const targets = [...shootObstacles, ...botHitMeshes];

    for (let p = 0; p < w.pellets; p++) {
      const sx = (Math.random() - 0.5) * w.spread * (isScoped ? 0.28 : 1);
      const sy = (Math.random() - 0.5) * w.spread * (isScoped ? 0.28 : 1);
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
     MATCH LIFECYCLE (LOBBY -> MATCHMAKING -> 360° PLANE -> SURFBOARD -> PLAY)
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

    // Stand heroically on dry marble plaza in front of Victoria Memorial!
    player.x = 0; player.z = 22.5; player.y = getTerrainHeight(0, 22.5);
    playerVisual.root.visible = true;
    playerVisual.root.position.set(player.x, player.y, player.z);
    playerVisual.root.rotation.y = Math.PI;
    playerVisual.rig.position.y = 0; playerVisual.rig.rotation.x = 0;
    playerVisual.surfboard.visible = false; playerVisual.chute.visible = false; playerVisual.auraRing.visible = false;
    equipVisualWeapon(playerVisual, 'AK47');

    camera.fov = 48; camera.updateProjectionMatrix();
    camera.position.set(0.35, player.y + 1.55, player.z + 4.3);
    camera.lookAt(0, player.y + 1.25, player.z);
  }

  // FIXED: Works from BOTH LOBBY and ENDED (PLAY AGAIN works 100%!)
  function startMatchmakingFlow() {
    if (phase !== 'LOBBY' && phase !== 'ENDED') return;
    phase = 'LOADING';
    elLobby.style.display = 'none';
    document.getElementById('end-screen').style.display = 'none';
    elMatchLoad.style.display = 'flex';
    requestAnimationFrame(() => { elMatchLoad.style.opacity = '1'; });

    const titleEl = document.getElementById('match-load-title');
    const barEl = document.getElementById('match-load-bar');
    barEl.style.width = '12%';
    titleEl.textContent = 'MATCHMAKING... 00:01';

    setTimeout(() => { titleEl.textContent = 'MATCH FOUND! LOADING INDIA...'; barEl.style.width = '48%'; }, 650);
    setTimeout(() => { titleEl.textContent = 'BOARDING CARGO PLANE...'; barEl.style.width = '84%'; }, 1350);
    setTimeout(() => {
      barEl.style.width = '100%';
      initMatchEntities();
      elMatchLoad.style.opacity = '0';
      setTimeout(() => { elMatchLoad.style.display = 'none'; }, 380);
    }, 1950);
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

    // Reset Vehicles cleanly to road spots
    const vPos = [[6, 36], [-6, -72], [76, 6], [-76, -6]];
    vehicles.forEach((v, i) => {
      v.x = vPos[i][0]; v.z = vPos[i][1]; v.yaw = 0; v.speed = 0;
      v.mesh.position.set(v.x, getTerrainHeight(v.x, v.z), v.z);
      v.mesh.rotation.y = 0;
    });

    // Spawn 20 Ground-Snapped AI Bots
    const botCols = [0xdc2626, 0xea580c, 0x7c3aed, 0x0f766e, 0xbe123c, 0x334155];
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
        id: i, name: `IND_BOT_${String(i + 1).padStart(2, '0')}`,
        x: bx, y: by, z: bz, radius: 0.65, hp: 100, alive: true, weaponId: bg, visual: vis,
        targetX: (Math.random() - 0.5) * 140, targetZ: (Math.random() - 0.5) * 140,
        fireTimer: 1.6 + Math.random() * 1.5, walkPhase: Math.random() * 6
      });
    }

    // Spawn Loot in Victoria Memorial & Indian Houses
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
    playerVisual.surfboard.visible = true; // Sigma Surfboard Skydive!
    playerVisual.chute.visible = false;
    setPhaseUI('SKYDIVE');
    showFeed('SURFBOARD SKYDIVE — DIVE চেপে দ্রুত নামুন!');
  }

  function openParachute() {
    if (phase !== 'SKYDIVE') return;
    isDiving = false; btnDive.classList.remove('active');
    playerVisual.surfboard.visible = false;
    playerVisual.chute.visible = true;
    setPhaseUI('PARACHUTE');
    showFeed('PARACHUTE OPENED');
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
    document.getElementById('end-desc').textContent = victory ? 'অসাধারণ! আপনি India ম্যাপের চ্যাম্পিয়ন!' : 'আবার ল্যান্ড করে BOOYAH জিতুন!';
    const kEl = document.getElementById('end-killer');
    if (!victory && player.killedBy) { kEl.style.display = 'inline-block'; kEl.textContent = `Eliminated by ${player.killedBy}`; }
    else kEl.style.display = 'none';

    document.getElementById('end-kills').textContent = player.kills;
    document.getElementById('end-dmg').textContent = player.totalDamage;
    document.getElementById('end-hs').textContent = `${hsRate}%`;
    document.getElementById('end-time').textContent = `${surv}s`;
    document.getElementById('end-screen').style.display = 'flex';
  }

  /* =========================================================================
     ISOLATED MULTI-TOUCH CONTROLS (PREVENTDEFAULT FIX + DRAG HEADSHOT + DRIVE)
     ========================================================================= */
  const joyVec = { x: 0, y: 0 };
  let joyTouchId = null, camTouchId = null, fireTouchId = null, flTouchId = null;
  let lastCamX = 0, lastCamY = 0, lastFireX = 0, lastFireY = 0, lastFlX = 0, lastFlY = 0;
  let draggingFireUp = false, mouseDrag = false;
  const keys = {};

  function getActiveSens() {
    const cur = getActiveSlotObj();
    const w = WEAPONS[cur.id];
    let val = settings.sens.general;
    if (isScoped) val = w.sniper ? settings.sens.sniper : settings.sens.s2x;
    return (val / 90) * (isScoped ? 0.0023 : 0.0048);
  }

  function applyLookDelta(dx, dy) {
    const s = getActiveSens();
    if (phase === 'PLANE') {
      planeCamYaw -= dx * 0.0058;
      planeCamPitch = Math.max(-0.85, Math.min(1.15, planeCamPitch + dy * 0.0058));
    } else {
      yaw -= dx * s;
      pitch = Math.max(-0.58, Math.min(0.65, pitch - dy * s));
    }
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

    if (d > 4 && autoSprint) {
      autoSprint = false;
      btnSprint.classList.remove('active');
    }
  }

  elJoyZone.addEventListener('touchstart', e => {
    e.preventDefault(); e.stopPropagation();
    if (joyTouchId === null) { const t = e.changedTouches[0]; joyTouchId = t.identifier; updateJoy(t.clientX, t.clientY); }
  }, { passive: false });
  elJoyZone.addEventListener('touchmove', e => {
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

  // 2. Background Camera Swipe (FIXED: e.preventDefault() stops QuickEdit WebView from cancelling swipes!)
  elCamZone.addEventListener('touchstart', e => {
    if (e.target !== elCamZone) return;
    e.preventDefault();
    if (camTouchId === null) { const t = e.changedTouches[0]; camTouchId = t.identifier; lastCamX = t.clientX; lastCamY = t.clientY; }
  }, { passive: false });
  elCamZone.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === camTouchId) {
        applyLookDelta(t.clientX - lastCamX, t.clientY - lastCamY);
        lastCamX = t.clientX; lastCamY = t.clientY;
      }
    }
  }, { passive: false });
  function endCam(e) { for (const t of e.changedTouches) if (t.identifier === camTouchId) camTouchId = null; }
  elCamZone.addEventListener('touchend', endCam);
  elCamZone.addEventListener('touchcancel', endCam);

  elCamZone.addEventListener('mousedown', e => { mouseDrag = true; lastCamX = e.clientX; lastCamY = e.clientY; });
  window.addEventListener('mousemove', e => {
    if (!mouseDrag || phase === 'LOBBY') return;
    applyLookDelta(e.clientX - lastCamX, e.clientY - lastCamY);
    lastCamX = e.clientX; lastCamY = e.clientY;
  });
  window.addEventListener('mouseup', () => { mouseDrag = false; isFiring = false; draggingFireUp = false; btnFire.classList.remove('firing'); });

  // 3. Main Fire Button (Hold to Shoot + Drag Up for Headshot!)
  btnFire.addEventListener('touchstart', e => {
    e.preventDefault(); e.stopPropagation();
    const t = e.changedTouches[0];
    fireTouchId = t.identifier; lastFireX = t.clientX; lastFireY = t.clientY;
    draggingFireUp = false; isFiring = true; btnFire.classList.add('firing');
  }, { passive: false });
  btnFire.addEventListener('touchmove', e => {
    e.preventDefault(); e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === fireTouchId) {
        const dy = t.clientY - lastFireY;
        if (dy < -1.5) draggingFireUp = true; // Upward drag overrides vertical body-lock for Drag Headshot!
        applyLookDelta(t.clientX - lastFireX, dy);
        lastFireX = t.clientX; lastFireY = t.clientY;
      }
    }
  }, { passive: false });
  function endFire(e) {
    e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === fireTouchId) { fireTouchId = null; isFiring = false; draggingFireUp = false; btnFire.classList.remove('firing'); }
    }
  }
  btnFire.addEventListener('touchend', endFire);
  btnFire.addEventListener('touchcancel', endFire);
  btnFire.addEventListener('mousedown', e => { e.stopPropagation(); isFiring = true; btnFire.classList.add('firing'); });

  btnFireLeft.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); isFiring = true; btnFireLeft.classList.add('active'); }, { passive: false });
  btnFireLeft.addEventListener('touchend', e => { e.stopPropagation(); isFiring = false; btnFireLeft.classList.remove('active'); });
  btnFireLeft.addEventListener('mousedown', e => { e.stopPropagation(); isFiring = true; });

  // 4. 360° Free-Look Eye Button
  const btnFreeLook = document.getElementById('btn-freelook');
  btnFreeLook.addEventListener('touchstart', e => {
    e.preventDefault(); e.stopPropagation();
    const t = e.changedTouches[0];
    flTouchId = t.identifier; lastFlX = t.clientX; lastFlY = t.clientY;
    freeLookActive = true; freeLookYaw = 0; freeLookPitch = 0; btnFreeLook.classList.add('active');
  }, { passive: false });
  btnFreeLook.addEventListener('touchmove', e => {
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

  // 5. Vehicle Drive Controls (Hold buttons)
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
    el.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); touched = true; fn(); }, { passive: false });
    el.addEventListener('click', e => { e.stopPropagation(); if (touched) { touched = false; return; } fn(); });
  }

  // Surfboard Dive Toggle
  bindTap(btnDive, () => {
    if (phase !== 'SKYDIVE') return;
    isDiving = !isDiving;
    btnDive.classList.toggle('active', isDiving);
  });

  // Exact Sprint Button Toggle
  bindTap(btnSprint, () => {
    if (phase !== 'PLAYING' || activeVehicle) return;
    autoSprint = !autoSprint;
    btnSprint.classList.toggle('active', autoSprint);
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

  // Scope with Smart Default Aim Lock Snap!
  bindTap(btnScope, () => {
    if (phase !== 'PLAYING' || activeVehicle) return;
    const cur = getActiveSlotObj();
    if (cur.id === 'FIST') { showFeed('স্কোপ ব্যবহার করতে হাতে গান নিন!'); return; }
    isScoped = !isScoped;
    btnScope.classList.toggle('active', isScoped);
    crosshair.classList.toggle('scoped', isScoped);
    sniperScope.style.display = (isScoped && WEAPONS[cur.id].sniper) ? 'flex' : 'none';
    if (isScoped && settings.aimMode === 'default') {
      const target = findAimLockBot(0.24, WEAPONS[cur.id].range);
      if (target) snapAimToBot(target, 0.85, true);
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
    setTimeout(() => { emoteBubble.style.opacity = '0'; }, 1800);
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
    showFeed('EXITED VEHICLE');
  }
  bindTap(btnDrive, () => {
    if (nearbyVehicle && !activeVehicle) {
      activeVehicle = nearbyVehicle; isScoped = false; isFiring = false; sniperScope.style.display = 'none';
      playerVisual.root.visible = false;
      setPhaseUI('PLAYING');
      showFeed(`DRIVING ${activeVehicle.name}!`);
    }
  });
  bindTap(document.getElementById('btn-exit-veh'), exitVehicle);

  bindTap(btnLoot, () => {
    if (!nearbyLoot) return;
    if (nearbyLoot === 'AIRDROP' && airdrop && !airdrop.looted) {
      airdrop.looted = true; giveWeaponToPlayer('AWM');
      player.helmetLv = 3; player.vestLv = 3; player.medkits += 2; player.glooWalls += 3; player.coins += 300;
      SoundHooks.onLoot(); showFeed('AIRDROP: AWM + LV.3 ARMOR + 300 🪙!');
    } else if (nearbyLoot.type === 'weapon') {
      giveWeaponToPlayer(nearbyLoot.weaponId); nearbyLoot.active = false; scene.remove(nearbyLoot.mesh);
      SoundHooks.onLoot(); showFeed(`EQUIPPED ${WEAPONS[nearbyLoot.weaponId].name}`);
    } else if (nearbyLoot.type === 'deathbox') {
      if (nearbyLoot.weaponId && (!player.slots[0] || !player.slots[1])) giveWeaponToPlayer(nearbyLoot.weaponId);
      const cur = getActiveSlotObj(); if (cur.id !== 'FIST') cur.reserve += nearbyLoot.ammo || 40;
      player.medkits += nearbyLoot.medkits || 1; player.glooWalls += nearbyLoot.gloo || 1; player.coins += nearbyLoot.coins || 150;
      nearbyLoot.active = false; scene.remove(nearbyLoot.mesh);
      SoundHooks.onLoot(); showFeed(`LOOTED DEATH BOX (+${nearbyLoot.coins || 150} 🪙)`);
    }
    updateHUD();
  });

  bindTap(document.getElementById('minimap-wrap'), () => { drawFullMap(); document.getElementById('fullmap-modal').style.display = 'flex'; });
  document.getElementById('close-fullmap-btn').addEventListener('click', () => { document.getElementById('fullmap-modal').style.display = 'none'; });
  document.getElementById('close-shop-btn').addEventListener('click', () => { document.getElementById('shop-modal').style.display = 'none'; });
  document.getElementById('close-bag-btn').addEventListener('click', () => { document.getElementById('bag-modal').style.display = 'none'; });

  document.getElementById('btn-start-match').addEventListener('click', () => {
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    startMatchmakingFlow();
  });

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
    ctx.fillStyle = '#4d8b31';
    ctx.beginPath(); ctx.roundRect(size * 0.05, size * 0.05, size * 0.9, size * 0.9, 14); ctx.fill();

    ctx.fillStyle = '#64748b';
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
     MAIN 60 FPS SIMULATION & RENDER LOOP (WITH SMART CAMERA COLLISION!)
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

    fpsCount++; fpsTimer += dt;
    if (fpsTimer >= 0.45) {
      document.getElementById('ui-fps').textContent = Math.round(fpsCount / fpsTimer);
      fpsCount = 0; fpsTimer = 0;
    }

    if (phase === 'SPLASH' || phase === 'LOBBY' || phase === 'LOADING' || phase === 'ENDED') {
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
        showFeed('LANDED! 30 সেকেন্ডে 🛒 SHOP থেকে গান কিনুন বা লুট করুন!');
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
    // 1. Movement (Vehicle or On-Foot + Yellow Jump Tires)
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
        // Smoothly turn character toward running direction when not aiming/shooting!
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

      // Sigma Yellow Jump Tires Check!
      for (let i = 0; i < jumpTires.length; i++) {
        const jt = jumpTires[i];
        if (jt.cd > 0) jt.cd -= dt;
        else if (Math.hypot(player.x - jt.x, player.z - jt.z) < 1.35 && Math.abs(player.y - jt.y) < 1.2) {
          player.vy = 16.5; player.onGround = false; jt.cd = 0.8;
          SoundHooks.onJumpPad(); showFeed('JUMP TIRE BOOST!');
        }
      }

      player.vy -= 24 * dt;
      player.y += player.vy * dt;
      resolveWalls(player);
      const supY = getSupportHeight(player.x, player.z, player.y);
      if (player.y <= supY) { player.y = supY; player.vy = 0; player.onGround = true; }

      playerVisual.rig.rotation.x = player.posture === 'prone' ? -1.45 : 0;
      playerVisual.rig.position.y = player.posture === 'prone' ? 0.25 : (player.posture === 'crouch' ? -0.35 : 0);
      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = charFacingYaw;
      if (playerVisual.auraRing.visible) playerVisual.auraRing.rotation.z += dt * 3;
    }

    // 2. Red Crosshair Detection
    const lockedBot = !activeVehicle ? findAimLockBot(0.115, 105) : null;
    crosshair.classList.toggle('locked', !!lockedBot);

    // 3. Third-Person Camera WITH SMART WALL COLLISION (Never clips inside houses!)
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

      // Wall Collision Raycast: pulls camera closer when near walls/doorways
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

    // 4. Fire Cooldown
    if (fireCooldown > 0) fireCooldown -= dt;
    if (isFiring && fireCooldown <= 0) playerShoot();

    // 5. Timers: Skill, 30s Shop, Safe Zone
    if (player.skillActive > 0) {
      player.skillActive = Math.max(0, player.skillActive - dt);
      player.hp = Math.min(player.maxHp, player.hp + 5 * dt);
      if (player.skillActive <= 0) playerVisual.auraRing.visible = false;
    }
    if (player.skillCooldown > 0) player.skillCooldown = Math.max(0, player.skillCooldown - dt);
    if (initialShopTimer > 0) initialShopTimer = Math.max(0, initialShopTimer - dt);

    if (zoneWaitTimer > 0) {
      zoneWaitTimer = Math.max(0, zoneWaitTimer - dt);
      document.getElementById('zone-timer-txt').textContent = `Safe Zone will shrink in 00:${String(Math.ceil(zoneWaitTimer)).padStart(2, '0')}`;
    } else {
      if (zoneRadius > 12) zoneRadius -= 1.0 * dt;
      document.getElementById('zone-timer-txt').textContent = `Safe Zone Shrinking • ${Math.round(zoneRadius)}m`;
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
      if (pDist > zoneRadius) damagePlayer(7, 'Safe Zone');
      bots.forEach(b => {
        if (b.alive && Math.hypot(b.x, b.z) > zoneRadius) {
          b.hp -= 9; if (b.hp <= 0) { b.alive = false; b.visual.root.visible = false; if (bots.every(x => !x.alive)) endMatch(true); }
        }
      });
      updateHUD();
    }

    // 6. Proximity Checks (Vending Machine / 30s Shop, Vehicle, Loot, Airdrop)
    nearVending = !activeVehicle && vendingMachines.some(vm => Math.hypot(vm.x - player.x, vm.z - player.z) < 4.6);
    if (!activeVehicle && (initialShopTimer > 0 || nearVending)) {
      btnShop.style.display = 'flex';
      document.getElementById('shop-timer-badge').textContent = nearVending ? 'VENDING' : `${Math.ceil(initialShopTimer)}s`;
    } else btnShop.style.display = 'none';

    nearbyVehicle = null;
    if (!activeVehicle) {
      for (const v of vehicles) if (Math.hypot(v.x - player.x, v.z - player.z) < 4.8) { nearbyVehicle = v; break; }
    }
    if (nearbyVehicle && !activeVehicle) {
      btnDrive.textContent = `🚗 DRIVE ${nearbyVehicle.name}`;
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
            player.glooWalls++; SoundHooks.onLoot(); showFeed('+30 AMMO & +1 GLOO'); updateHUD();
          } else if (l.type === 'mushroom') {
            l.active = false; scene.remove(l.mesh); player.ep = Math.min(200, player.ep + 60);
            SoundHooks.onLoot(); showFeed('MUSHROOM (+60 EP)'); updateHUD();
          } else if (l.type === 'armor') {
            l.active = false; scene.remove(l.mesh);
            player.helmetLv = Math.max(player.helmetLv, l.level || 2); player.vestLv = Math.max(player.vestLv, l.level || 2);
            SoundHooks.onLoot(); showFeed(`ARMOR LV.${player.vestLv}`); updateHUD();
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

    if (nearbyLoot === 'AIRDROP') { btnLoot.textContent = '📦 LOOT AIRDROP'; btnLoot.style.display = 'flex'; }
    else if (nearbyLoot) { btnLoot.textContent = nearbyLoot.type === 'weapon' ? `🔫 EQUIP ${WEAPONS[nearbyLoot.weaponId].name}` : '📦 LOOT DEATH BOX'; btnLoot.style.display = 'flex'; }
    else btnLoot.style.display = 'none';

    // 7. Grenades
    for (let i = grenades.length - 1; i >= 0; i--) {
      const gr = grenades[i]; gr.fuse -= dt; gr.vel.y -= 22 * dt; gr.mesh.position.addScaledVector(gr.vel, dt);
      const gy = getTerrainHeight(gr.mesh.position.x, gr.mesh.position.z) + 0.22;
      if (gr.mesh.position.y < gy) { gr.mesh.position.y = gy; gr.vel.y *= -0.45; gr.vel.x *= 0.7; gr.vel.z *= 0.7; }
      if (gr.fuse <= 0) { explodeGrenade(gr.mesh.position); scene.remove(gr.mesh); grenades.splice(i, 1); }
    }

    // 8. Ground-Snapped Balanced AI Bots (Never float in air!)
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

    // 9. Tracers & Particles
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
  applyGraphics();
  requestAnimationFrame(animate);

  let pct = 0;
  const fill = document.getElementById('splash-bar-fill');
  const stEl = document.getElementById('splash-status');
  const msgs = [
    'BUILDING 3D VICTORIA MEMORIAL...',
    'GENERATING SIGMA-CLEAN INDIA MAP...',
    'LOADING SURFBOARD, VEHICLES & AIM LOCK...',
    'READY — FREE s MAX INDIA EDITION'
  ];
  const bt = setInterval(() => {
    pct += 16 + Math.random() * 14;
    if (pct >= 100) {
      pct = 100; clearInterval(bt); fill.style.width = '100%'; stEl.textContent = msgs[3];
      setTimeout(() => {
        elSplash.style.opacity = '0';
        enterLobby();
        setTimeout(() => { elSplash.style.display = 'none'; }, 500);
      }, 380);
    } else {
      fill.style.width = `${Math.floor(pct)}%`;
      stEl.textContent = msgs[Math.min(2, Math.floor(pct / 34))];
    }
  }, 200);

})();
