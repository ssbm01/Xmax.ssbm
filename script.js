(() => {
  'use strict';

  /* =========================================================================
     FUTURE UPGRADE HOOKS (GLB 3D MODELS & CUSTOM AUDIO)
     ========================================================================= */
  // পরে আসল .glb ক্যারেক্টার মডেল বসাতে চাইলে এখানে ফাইলের নাম বা URL দেবেন:
  const CUSTOM_GLB_CONFIG = {
    playerModelUrl: null, // উদাহরণ: 'models/soldier.glb'
    botModelUrl: null
  };

  // পরে ক্লায়েন্ট নিজের সাউন্ড/মিউজিক যোগ করতে চাইলে এখানে ফাংশন বসাবেন:
  const SoundHooks = {
    onShoot: (weaponId) => {},
    onHit: (isHead) => {},
    onReload: () => {},
    onGlooWall: () => {},
    onExplosion: () => {},
    onLoot: () => {},
    onSkill: () => {}
  };

  /* =========================================================================
     GAME SETTINGS & WEAPON DATABASE
     ========================================================================= */
  const settings = {
    graphics: 'max', // 'smooth' | 'standard' | 'max'
    sensitivity: 1.0,
    aimAssist: true,
    playerName: 'PRO_PLAYER'
  };

  const WEAPONS = {
    AK47: {
      id: 'AK47', name: 'AK47', slotType: 'main', damage: 34, headMult: 2.6,
      rate: 0.13, mag: 30, range: 135, spread: 0.014, zoomFov: 36, sniper: false,
      color: 0x3b2f2f, accent: 0x92400e, pellets: 1
    },
    SCAR: {
      id: 'SCAR', name: 'SCAR', slotType: 'main', damage: 30, headMult: 2.5,
      rate: 0.11, mag: 30, range: 130, spread: 0.01, zoomFov: 35, sniper: false,
      color: 0xb45309, accent: 0x1e293b, pellets: 1
    },
    MP40: {
      id: 'MP40', name: 'MP40', slotType: 'main', damage: 22, headMult: 2.2,
      rate: 0.075, mag: 24, range: 68, spread: 0.022, zoomFov: 46, sniper: false,
      color: 0x1e293b, accent: 0xef4444, pellets: 1
    },
    M1887: {
      id: 'M1887', name: 'M1887', slotType: 'main', damage: 22, headMult: 1.8,
      rate: 0.55, mag: 2, range: 32, spread: 0.065, zoomFov: 54, sniper: false,
      color: 0x451a03, accent: 0x94a3b8, pellets: 6
    },
    AWM: {
      id: 'AWM', name: 'AWM', slotType: 'main', damage: 115, headMult: 3.0,
      rate: 1.15, mag: 5, range: 260, spread: 0.001, zoomFov: 16, sniper: true,
      color: 0x14532d, accent: 0x0f172a, pellets: 1
    },
    DEAGLE: {
      id: 'DEAGLE', name: 'D.EAGLE', slotType: 'pistol', damage: 46, headMult: 2.5,
      rate: 0.28, mag: 7, range: 78, spread: 0.015, zoomFov: 48, sniper: false,
      color: 0x94a3b8, accent: 0x1e293b, pellets: 1
    },
    PAN: {
      id: 'PAN', name: 'PAN', slotType: 'melee', damage: 60, headMult: 1.5,
      rate: 0.45, mag: 0, range: 3.6, spread: 0, zoomFov: 60, sniper: false,
      color: 0x1e293b, accent: 0xf59e0b, pellets: 1
    }
  };

  /* =========================================================================
     PROCEDURAL HD REAL-WORLD TEXTURE GENERATOR
     ========================================================================= */
  function createCanvasTex(size, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  const TEX = {
    grass: createCanvasTex(512, (ctx, s) => {
      ctx.fillStyle = '#4c7c2c';
      ctx.fillRect(0, 0, s, s);
      // Natural soil & lush green patches
      for (let i = 0; i < 180; i++) {
        const x = Math.random() * s, y = Math.random() * s, r = 12 + Math.random() * 44;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        const col = i % 5 === 0 ? 'rgba(116, 98, 62, 0.22)' : (i % 2 === 0 ? 'rgba(62, 114, 34, 0.28)' : 'rgba(105, 148, 52, 0.25)');
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      // Fine grass blades
      for (let i = 0; i < 4200; i++) {
        const x = Math.random() * s, y = Math.random() * s;
        ctx.strokeStyle = Math.random() > 0.45 ? 'rgba(38, 76, 20, 0.42)' : 'rgba(136, 178, 66, 0.4)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 4 - Math.random() * 6);
        ctx.stroke();
      }
    }, 34, 34),

    road: createCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = '#3b424c';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 4000; i++) {
        const v = 45 + Math.floor(Math.random() * 42);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
      }
      // Road shoulders
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(10, 0, 5, s);
      ctx.fillRect(s - 15, 0, 5, s);
      // Dashed center divider
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(s / 2 - 4, 14, 8, 96);
      ctx.fillRect(s / 2 - 4, 144, 8, 96);
    }, 1, 28),

    wall: createCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = '#d6cfc2';
      ctx.fillRect(0, 0, s, s);
      // Weathering & subtle masonry lines
      for (let y = 0; y < s; y += 32) {
        ctx.fillStyle = 'rgba(100, 92, 82, 0.22)';
        ctx.fillRect(0, y, s, 2);
        const offset = (y / 32) % 2 === 0 ? 0 : 32;
        for (let x = offset; x < s; x += 64) {
          ctx.fillRect(x, y, 2, 32);
        }
      }
      for (let i = 0; i < 1600; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(65,58,48,0.12)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 3, 3);
      }
      // Base trim
      ctx.fillStyle = 'rgba(71, 85, 105, 0.35)';
      ctx.fillRect(0, s - 28, s, 28);
    }, 2, 1),

    roof: createCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 22) {
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.fillRect(0, y, s, 4);
        ctx.fillStyle = 'rgba(255,190,150,0.14)';
        ctx.fillRect(0, y + 4, s, 4);
      }
      for (let x = 0; x < s; x += 28) {
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(x, 0, 2, s);
      }
    }, 3, 2),

    floor: createCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, s, s);
      const tile = 64;
      for (let y = 0; y < s; y += tile) {
        for (let x = 0; x < s; x += tile) {
          ctx.fillStyle = ((x + y) / tile) % 2 === 0 ? '#d8dee9' : '#bcc6d4';
          ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
        }
      }
    }, 3, 3),

    crate: createCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = '#925a2b';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 36) {
        ctx.fillStyle = 'rgba(40,20,5,0.35)';
        ctx.fillRect(0, y, s, 3);
      }
      ctx.strokeStyle = '#5c3312';
      ctx.lineWidth = 18;
      ctx.strokeRect(9, 9, s - 18, s - 18);
      ctx.beginPath(); ctx.moveTo(16, 16); ctx.lineTo(s - 16, s - 16); ctx.stroke();
    }, 1, 1),

    bark: createCanvasTex(128, (ctx, s) => {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 350; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#3e2514' : '#784e2e';
        ctx.fillRect(Math.random() * s, Math.random() * s, 3, 18 + Math.random() * 26);
      }
    }, 1, 2),

    leaf: createCanvasTex(128, (ctx, s) => {
      ctx.fillStyle = '#1f5e24';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#2f8232' : (i % 3 === 1 ? '#16451b' : '#4a9e3b');
        ctx.beginPath();
        ctx.arc(Math.random() * s, Math.random() * s, 4 + Math.random() * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 2, 2),

    sand: createCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = '#d6be8a';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 3000; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,245,215,0.35)' : 'rgba(150,120,75,0.25)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
      }
    }, 18, 18),

    water: createCanvasTex(256, (ctx, s) => {
      ctx.fillStyle = '#0e7490';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = 'rgba(125, 211, 252, 0.22)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 26 + Math.random() * 35, 3);
      }
    }, 24, 24)
  };

  /* =========================================================================
     THREE.JS RENDERER, SCENE, SKY & LIGHTING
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
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.FogExp2(0xa5d8f3, 0.0029);

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.15, 520);

  // Realistic Sky Dome
  const skyTex = createCanvasTex(256, (ctx, s) => {
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0.0, '#1d4ed8');
    grad.addColorStop(0.38, '#38bdf8');
    grad.addColorStop(0.68, '#bae6fd');
    grad.addColorStop(1.0, '#fef3c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
  });
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(420, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  scene.add(skyDome);

  // Soft 3D Clouds
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, fog: false });
  for (let i = 0; i < 18; i++) {
    const cg = new THREE.Group();
    const ang = (i / 18) * Math.PI * 2;
    const rad = 120 + (i % 3) * 65;
    cg.position.set(Math.cos(ang) * rad, 115 + (i % 4) * 14, Math.sin(ang) * rad);
    for (let j = 0; j < 4; j++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(8 + Math.random() * 8, 8, 6), cloudMat);
      puff.position.set((j - 1.5) * 9, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 6);
      puff.scale.set(1.5, 0.55, 1.1);
      cg.add(puff);
    }
    cloudsGroup.add(cg);
  }
  scene.add(cloudsGroup);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x4d7c0f, 0.92);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.2);
  sunLight.position.set(95, 145, 75);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 380;
  const dCam = 135;
  sunLight.shadow.camera.left = -dCam;
  sunLight.shadow.camera.right = dCam;
  sunLight.shadow.camera.top = dCam;
  sunLight.shadow.camera.bottom = -dCam;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Glowing Sun Disc
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(14, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
  );
  sunDisc.position.set(190, 220, 150);
  scene.add(sunDisc);

  function applyGraphicsSettings() {
    if (settings.graphics === 'smooth') {
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
      sunLight.castShadow = false;
      scene.fog.density = 0.0038;
    } else if (settings.graphics === 'standard') {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
      renderer.shadowMap.enabled = true;
      sunLight.castShadow = true;
      scene.fog.density = 0.0032;
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.shadowMap.enabled = true;
      sunLight.castShadow = true;
      scene.fog.density = 0.0026;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  /* =========================================================================
     ISLAND TERRAIN, ROADS, ENTERABLE HOUSES, TREES & PROPS
     ========================================================================= */
  const MAP_HALF = 175;
  const wallColliders = []; // { minX, maxX, minZ, maxZ, glooRef? }
  const shootObstacles = []; // Meshes that stop bullets

  // House pad coordinates (kept flat so enterable houses sit flush on terrain)
  const HOUSE_SITES = [
    { x: -42, z: -42, rot: 0, w: 12, d: 10 },
    { x: 44, z: -40, rot: Math.PI / 2, w: 12, d: 10 },
    { x: -44, z: 42, rot: -Math.PI / 2, w: 12, d: 10 },
    { x: 42, z: 44, rot: Math.PI, w: 12, d: 10 },
    { x: 0, z: -88, rot: 0, w: 14, d: 10 },
    { x: 92, z: 0, rot: -Math.PI / 2, w: 12, d: 10 },
    { x: -92, z: 0, rot: Math.PI / 2, w: 12, d: 10 },
    { x: 0, z: 90, rot: Math.PI, w: 14, d: 10 },
    { x: -95, z: -92, rot: 0, w: 12, d: 10 },
    { x: 95, z: -92, rot: Math.PI, w: 12, d: 10 },
    { x: -92, z: 95, rot: 0, w: 12, d: 10 },
    { x: 92, z: 95, rot: Math.PI, w: 12, d: 10 }
  ];

  // Deterministic real-world terrain elevation (flat on roads & house pads, rolling hills elsewhere)
  function getTerrainHeight(x, z) {
    // Keep cross-roads flat
    if (Math.abs(x) < 11 || Math.abs(z) < 11) return 0;
    // Keep house footprints flat
    for (let i = 0; i < HOUSE_SITES.length; i++) {
      const h = HOUSE_SITES[i];
      if (Math.abs(x - h.x) < 13 && Math.abs(z - h.z) < 13) return 0;
    }
    // Smooth blend factor near roads
    const roadBlend = Math.min(1, Math.max(0, (Math.min(Math.abs(x), Math.abs(z)) - 11) / 14));
    const edgeDist = Math.max(Math.abs(x), Math.abs(z));
    const beachDip = edgeDist > MAP_HALF - 16 ? -((edgeDist - (MAP_HALF - 16)) * 0.16) : 0;
    const hill = (Math.sin(x * 0.032) * Math.cos(z * 0.032) * 3.8 + Math.sin(x * 0.07 + z * 0.05) * 1.4) * roadBlend;
    return Math.max(-2.2, hill + beachDip);
  }

  // Build Island Mesh with Vertex Elevations
  const terrainGeo = new THREE.PlaneGeometry(MAP_HALF * 2.1, MAP_HALF * 2.1, 72, 72);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    posAttr.setY(i, getTerrainHeight(vx, vz));
  }
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({ map: TEX.grass, roughness: 0.92, metalness: 0.02 })
  );
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);
  shootObstacles.push(terrainMesh);

  // Sandy Coastal Beach Ring
  const beachMesh = new THREE.Mesh(
    new THREE.RingGeometry(MAP_HALF - 4, MAP_HALF + 32, 48),
    new THREE.MeshStandardMaterial({ map: TEX.sand, roughness: 0.95 })
  );
  beachMesh.rotation.x = -Math.PI / 2;
  beachMesh.position.y = -1.1;
  beachMesh.receiveShadow = true;
  scene.add(beachMesh);

  // Surrounding Ocean Water
  const oceanMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(920, 920),
    new THREE.MeshStandardMaterial({ map: TEX.water, roughness: 0.25, metalness: 0.18 })
  );
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.y = -1.85;
  scene.add(oceanMesh);

  // Asphalt Cross-Roads
  const roadMat = new THREE.MeshStandardMaterial({ map: TEX.road, roughness: 0.88 });
  const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(11.5, MAP_HALF * 1.94), roadMat);
  roadNS.rotation.x = -Math.PI / 2;
  roadNS.position.y = 0.04;
  roadNS.receiveShadow = true;
  scene.add(roadNS);

  const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(11.5, MAP_HALF * 1.94), roadMat);
  roadEW.rotation.x = -Math.PI / 2;
  roadEW.rotation.z = Math.PI / 2;
  roadEW.position.y = 0.06;
  roadEW.receiveShadow = true;
  scene.add(roadEW);

  // Helper: Axis-aligned box wall/obstacle with collider
  function addWorldBox(x, y, z, w, h, d, mat, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    scene.add(m);
    shootObstacles.push(m);
    wallColliders.push({
      minX: x - w / 2, maxX: x + w / 2,
      minZ: z - d / 2, maxZ: z + d / 2
    });
    return m;
  }

  // Enterable Bermuda Houses (4 Wall Segments + Wide Doorway + Tiled Floor + Sloped Roof)
  const wallMat = new THREE.MeshStandardMaterial({ map: TEX.wall, roughness: 0.88 });
  const roofMat = new THREE.MeshStandardMaterial({ map: TEX.roof, roughness: 0.8 });
  const floorMat = new THREE.MeshStandardMaterial({ map: TEX.floor, roughness: 0.75 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });

  function buildEnterableHouse(site) {
    const { x, z, w, d } = site;
    const h = 4.6;
    const t = 0.5;
    const doorW = 3.2;

    // Tiled interior floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), floorMat);
    floor.position.set(x, 0.08, z);
    floor.receiveShadow = true;
    scene.add(floor);

    // Back wall (full)
    addWorldBox(x, h / 2, z - d / 2, w, h, t, wallMat);
    // Left & Right walls (full with visual windows)
    addWorldBox(x - w / 2, h / 2, z, t, h, d, wallMat);
    addWorldBox(x + w / 2, h / 2, z, t, h, d, wallMat);

    // Front wall split into Left + Right sections leaving doorway in center
    const sideW = (w - doorW) / 2;
    addWorldBox(x - w / 2 + sideW / 2, h / 2, z + d / 2, sideW, h, t, wallMat);
    addWorldBox(x + w / 2 - sideW / 2, h / 2, z + d / 2, sideW, h, t, wallMat);

    // Door lintel (above doorway, no floor collider)
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, 1.3, t), wallMat);
    lintel.position.set(x, h - 0.65, z + d / 2);
    lintel.castShadow = true;
    scene.add(lintel);
    shootObstacles.push(lintel);

    // Window frames (visual realism)
    const winMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.4 });
    const winL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.4, 2.2), winMat);
    winL.position.set(x - w / 2, 2.4, z);
    scene.add(winL);
    const winR = winL.clone();
    winR.position.set(x + w / 2, 2.4, z);
    scene.add(winR);

    // Sloped Pitched Roof (Pyramid/Cone prism)
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.8, 4), roofMat);
    roof.position.set(x, h + 1.35, z);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    roof.receiveShadow = true;
    scene.add(roof);
    shootObstacles.push(roof);

    // Decorative front step
    const step = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.6, 0.14, 1.1), trimMat);
    step.position.set(x, 0.07, z + d / 2 + 0.55);
    scene.add(step);
  }

  HOUSE_SITES.forEach(buildEnterableHouse);

  // Wooden Cover Crates & Concrete Barriers
  const crateMat = new THREE.MeshStandardMaterial({ map: TEX.crate, roughness: 0.85 });
  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
  for (let i = 0; i < 28; i++) {
    const ang = (i / 28) * Math.PI * 2;
    const dist = 18 + (i % 5) * 26;
    const cx = Math.cos(ang) * dist;
    const cz = Math.sin(ang) * dist;
    if (Math.abs(cx) < 8 || Math.abs(cz) < 8) continue;
    const gy = getTerrainHeight(cx, cz);
    if (i % 3 === 0) {
      addWorldBox(cx, gy + 0.85, cz, 3.4, 1.7, 0.9, barrierMat);
    } else {
      addWorldBox(cx, gy + 1.1, cz, 2.2, 2.2, 2.2, crateMat);
    }
  }

  // Detailed Realistic Trees + Rocks + 3D Grass Tufts
  const barkMat = new THREE.MeshStandardMaterial({ map: TEX.bark, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ map: TEX.leaf, roughness: 0.85 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95 });

  function addTree(tx, tz) {
    const gy = getTerrainHeight(tx, tz);
    const scale = 0.85 + Math.random() * 0.5;
    const trunkH = 4.6 * scale;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.52 * scale, trunkH, 8), barkMat);
    trunk.position.set(tx, gy + trunkH / 2, tz);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    scene.add(trunk);
    shootObstacles.push(trunk);
    wallColliders.push({ minX: tx - 0.55, maxX: tx + 0.55, minZ: tz - 0.55, maxZ: tz + 0.55 });

    // Multi-cluster leafy canopy
    const canopy = new THREE.Group();
    canopy.position.set(tx, gy + trunkH, tz);
    const offsets = [[0, 1.3, 0, 2.7], [-1.4, 0.4, 0.9, 1.9], [1.4, 0.5, -0.8, 2.0], [0, 0.6, -1.3, 1.8]];
    offsets.forEach(([ox, oy, oz, r]) => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), leafMat);
      puff.position.set(ox * scale, oy * scale, oz * scale);
      puff.castShadow = true;
      canopy.add(puff);
    });
    scene.add(canopy);
  }

  for (let i = 0; i < 65; i++) {
    const tx = (Math.random() - 0.5) * (MAP_HALF * 1.82);
    const tz = (Math.random() - 0.5) * (MAP_HALF * 1.82);
    if (Math.abs(tx) < 12 || Math.abs(tz) < 12) continue;
    if (HOUSE_SITES.some(h => Math.hypot(tx - h.x, tz - h.z) < 15)) continue;
    addTree(tx, tz);
  }

  for (let i = 0; i < 36; i++) {
    const rx = (Math.random() - 0.5) * (MAP_HALF * 1.75);
    const rz = (Math.random() - 0.5) * (MAP_HALF * 1.75);
    if (Math.abs(rx) < 10 || Math.abs(rz) < 10) continue;
    const gy = getTerrainHeight(rx, rz);
    const r = 1.2 + Math.random() * 1.6;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMat);
    rock.position.set(rx, gy + r * 0.55, rz);
    rock.scale.set(1.2, 0.75, 1.0);
    rock.rotation.set(Math.random(), Math.random(), 0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
    shootObstacles.push(rock);
    wallColliders.push({ minX: rx - r, maxX: rx + r, minZ: rz - r, maxZ: rz + r });
  }

  // Safe Zone Blue Energy Wall
  const zoneMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 90, 56, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x3b82f6, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false
    })
  );
  zoneMesh.position.y = 40;
  scene.add(zoneMesh);

  /* =========================================================================
     REALISTIC ARTICULATED 3D HUMAN MODEL + 3D WEAPON BUILDER
     ========================================================================= */
  function createWeapon3D(weaponId) {
    const w = WEAPONS[weaponId] || WEAPONS.AK47;
    const g = new THREE.Group();
    const mainMat = new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.45, metalness: 0.55 });
    const accMat = new THREE.MeshStandardMaterial({ color: w.accent, roughness: 0.5, metalness: 0.3 });

    if (weaponId === 'PAN') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.05, 14), mainMat);
      disc.rotation.x = Math.PI / 2;
      disc.position.z = -0.32;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 8), accMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.z = -0.05;
      g.add(disc, handle);
      return g;
    }

    const bodyLen = weaponId === 'AWM' ? 1.15 : (weaponId === 'DEAGLE' ? 0.36 : (weaponId === 'MP40' ? 0.62 : 0.85));
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, bodyLen), mainMat);
    body.position.set(0, 0, -bodyLen * 0.35);
    g.add(body);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, bodyLen * 0.65, 8), mainMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.03, -bodyLen * 0.85);
    g.add(barrel);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.11), accMat);
    grip.position.set(0, -0.14, -0.02);
    grip.rotation.x = 0.22;
    g.add(grip);

    if (weaponId !== 'M1887' && weaponId !== 'DEAGLE') {
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.28, 0.11), accMat);
      mag.position.set(0, -0.18, -0.34);
      mag.rotation.x = -0.18;
      g.add(mag);
    }

    if (weaponId === 'AWM') {
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.34, 10), accMat);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(0, 0.12, -0.32);
      g.add(scope);
    }

    // Muzzle flash sprite
    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
    );
    flash.position.set(0, 0.03, -bodyLen * 1.15);
    flash.visible = false;
    g.add(flash);
    g.userData.flash = flash;
    return g;
  }

  function createHumanCharacter(jacketColor, pantsColor, botIndex = -1) {
    const root = new THREE.Group();
    const bodyRig = new THREE.Group();
    root.add(bodyRig);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.72 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.65 });
    const vestMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });

    // Sculpted Head + Hair + Tactical Shades
    const headPivot = new THREE.Group();
    headPivot.position.y = 1.66;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), skinMat);
    head.scale.set(0.92, 1.08, 0.96);
    head.castShadow = true;
    headPivot.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.set(0, 0.03, 0.01);
    headPivot.add(hair);

    const shades = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.1), bootMat);
    shades.position.set(0, 0.02, -0.17);
    headPivot.add(shades);

    // Helmet (toggled by helmet level)
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.245, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.45 })
    );
    helmet.position.y = 0.04;
    helmet.visible = true;
    headPivot.add(helmet);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.14, 10), skinMat);
    neck.position.y = 1.46;

    // Anatomical Torso (Tapered Chest + Tactical Vest + Backpack)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.58, 12), jacketMat);
    torso.scale.set(1.22, 1, 0.78);
    torso.position.y = 1.15;
    torso.castShadow = true;

    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.205, 0.44, 10), vestMat);
    vest.scale.set(1.24, 1, 0.85);
    vest.position.y = 1.17;

    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.18), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 }));
    backpack.position.set(0, 1.18, 0.22);
    backpack.castShadow = true;

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), pantsMat);
    pelvis.scale.set(1.1, 0.72, 0.8);
    pelvis.position.y = 0.85;

    // Articulated Arms
    function makeArm(side) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.34, 1.38, 0);
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), jacketMat);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.32, 8), jacketMat);
      upper.position.y = -0.17;
      upper.castShadow = true;
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.28, 8), skinMat);
      fore.position.y = -0.44;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), skinMat);
      hand.position.y = -0.60;
      pivot.add(shoulder, upper, fore, hand);
      return pivot;
    }
    const armL = makeArm(-1);
    const armR = makeArm(1);
    armR.rotation.x = 1.15; // Ready weapon stance
    armL.rotation.x = 0.85;

    // Weapon Mount on Right Arm
    const weaponMount = new THREE.Group();
    weaponMount.position.set(-0.04, -0.58, -0.06);
    weaponMount.rotation.x = -1.15;
    armR.add(weaponMount);

    // Articulated Legs
    function makeLeg(side) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.14, 0.84, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.42, 8), pantsMat);
      thigh.position.y = -0.21;
      thigh.castShadow = true;
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.40, 8), pantsMat);
      shin.position.y = -0.60;
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.26), bootMat);
      boot.position.set(0, -0.80, -0.05);
      pivot.add(thigh, shin, boot);
      return pivot;
    }
    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    bodyRig.add(headPivot, neck, torso, vest, backpack, pelvis, armL, armR, legL, legR);

    // Parachute Canopy (hidden unless parachuting)
    const chute = new THREE.Group();
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshStandardMaterial({ color: 0xf97316, side: THREE.DoubleSide, roughness: 0.6 })
    );
    canopy.position.y = 4.2;
    const cordMat = new THREE.LineBasicMaterial({ color: 0xffffff });
    [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]].forEach(([cx, cz]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 1.4, 0.15),
        new THREE.Vector3(cx, 4.3, cz)
      ]);
      chute.add(new THREE.Line(geo, cordMat));
    });
    chute.add(canopy);
    chute.visible = false;
    root.add(chute);

    // DJ Alok-style Aura Ring (for player active skill)
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 2.2, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.12;
    auraRing.visible = false;
    root.add(auraRing);

    // Hitbox tagging for Bots
    if (botIndex >= 0) {
      head.userData = { botIndex, isHead: true };
      helmet.userData = { botIndex, isHead: true };
      torso.userData = { botIndex, isHead: false };
      vest.userData = { botIndex, isHead: false };
      legL.children[0].userData = { botIndex, isHead: false };
      legR.children[0].userData = { botIndex, isHead: false };
      botHitMeshes.push(head, helmet, torso, vest, legL.children[0], legR.children[0]);
    }

    const modelObj = {
      root, bodyRig, headPivot, armL, armR, legL, legR, weaponMount, chute, auraRing, helmet, vest, currentWeaponMesh: null
    };
    setCharacterWeapon(modelObj, 'AK47');

    // Optional Future GLB Loader Integration
    const targetUrl = botIndex < 0 ? CUSTOM_GLB_CONFIG.playerModelUrl : CUSTOM_GLB_CONFIG.botModelUrl;
    if (targetUrl && typeof THREE.GLTFLoader !== 'undefined') {
      const loader = new THREE.GLTFLoader();
      loader.load(targetUrl, (gltf) => {
        bodyRig.visible = false;
        const glb = gltf.scene;
        glb.scale.set(1, 1, 1);
        root.add(glb);
      }, undefined, () => { /* Fallback to procedural human */ });
    }

    scene.add(root);
    return modelObj;
  }

  function setCharacterWeapon(charObj, weaponId) {
    if (charObj.currentWeaponMesh) {
      charObj.weaponMount.remove(charObj.currentWeaponMesh);
    }
    const wMesh = createWeapon3D(weaponId);
    charObj.weaponMount.add(wMesh);
    charObj.currentWeaponMesh = wMesh;
  }

  /* =========================================================================
     CARGO PLANE & DRIVABLE TACTICAL JEEP
     ========================================================================= */
  function createCargoPlane() {
    const g = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.4 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.1, 18, 12), hullMat);
    body.rotation.x = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(2.4, 4.5, 12), stripeMat);
    nose.rotation.x = -Math.PI / 2;
    nose.position.z = -11.2;
    const wings = new THREE.Mesh(new THREE.BoxGeometry(24, 0.5, 3.8), hullMat);
    wings.position.set(0, 0.6, -1);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.5, 3.2), stripeMat);
    tail.position.set(0, 2.8, 7.5);
    const tailWing = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 2), hullMat);
    tailWing.position.set(0, 1.2, 8);

    g.add(body, nose, wings, tail, tailWing);
    g.visible = false;
    scene.add(g);
    return g;
  }

  function createJeep(x, z) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.5, metalness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55, roughness: 0.1 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.9, 4.6), bodyMat);
    chassis.position.y = 0.95;
    chassis.castShadow = true;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.4, 1.5), bodyMat);
    hood.position.set(0, 1.45, -1.4);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 2.2), darkMat);
    cabin.position.set(0, 1.85, 0.5);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.75, 0.1), glassMat);
    windshield.position.set(0, 1.8, -0.58);
    windshield.rotation.x = -0.25;

    const wheels = [];
    const wheelGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.4, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    [[-1.2, -1.45], [1.2, -1.45], [-1.2, 1.45], [1.2, 1.45]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wheelGeo, darkMat);
      w.position.set(wx, 0.52, wz);
      w.castShadow = true;
      g.add(w);
      wheels.push(w);
    });

    // Headlights
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 0.1), lightMat);
    hl1.position.set(-0.7, 1.1, -2.32);
    const hl2 = hl1.clone(); hl2.position.x = 0.7;

    g.add(chassis, hood, cabin, windshield, hl1, hl2);
    const gy = getTerrainHeight(x, z);
    g.position.set(x, gy, z);
    scene.add(g);
    return { mesh: g, wheels, x, z, yaw: 0, speed: 0 };
  }

  /* =========================================================================
     GAME STATE & ENTITIES
     ========================================================================= */
  // Phases: 'SPLASH' | 'LOBBY' | 'PLANE' | 'SKYDIVE' | 'PARACHUTE' | 'PLAYING' | 'ENDED'
  let phase = 'SPLASH';
  const BOT_COUNT = 20;

  let yaw = 0, pitch = -0.06;
  let isScoped = false, isFiring = false, isReloading = false, autoSprint = false;
  let fireCooldown = 0;
  let matchStartTime = 0;

  let zoneRadius = 185;
  const minZoneRadius = 12;
  const zoneShrinkSpeed = 1.05;

  const bots = [];
  const botHitMeshes = [];
  const lootObjects = [];   // Ground loot & death boxes & mushrooms
  const glooWalls = [];
  const grenades = [];
  const tracers = [];
  const particles = [];

  const planeMesh = createCargoPlane();
  const planeState = { x: -165, y: 112, z: -145, dirX: 0.72, dirZ: 0.69 };

  const vehicles = [
    createJeep(6, 26),
    createJeep(-6, -65),
    createJeep(64, 6)
  ];
  let activeVehicle = null;

  let airdrop = null; // { mesh, chute, smokeTimer, x, y, z, landed, looted }

  const player = {
    x: 0, y: 0, z: 18, vy: 0, onGround: true, radius: 0.65,
    hp: 200, maxHp: 200, ep: 50, maxEp: 200,
    helmetLv: 1, vestLv: 1,
    medkits: 2, glooWalls: 3, grenades: 2,
    posture: 'stand', // 'stand' | 'crouch' | 'prone'
    kills: 0, totalDamage: 0,
    skillActive: 0, skillCooldown: 0,
    activeSlot: 0,
    slots: [
      { id: 'AK47', ammo: 30, reserve: 90 },
      { id: 'MP40', ammo: 24, reserve: 72 },
      { id: 'DEAGLE', ammo: 7, reserve: 28 },
      { id: 'PAN', ammo: 0, reserve: 0 }
    ]
  };

  const playerVisual = createHumanCharacter(0x1d4ed8, 0x1e293b, -1);

  /* =========================================================================
     UI REFERENCES & HELPER FUNCTIONS
     ========================================================================= */
  const elSplash = document.getElementById('splash-screen');
  const elLobby = document.getElementById('lobby-screen');
  const elHud = document.getElementById('hud');
  const elCamZone = document.getElementById('cam-zone');
  const elSettingsModal = document.getElementById('settings-modal');
  const elEndScreen = document.getElementById('end-screen');

  const uiAlive = document.getElementById('ui-alive');
  const uiKills = document.getElementById('ui-kills');
  const uiZone = document.getElementById('ui-zone');
  const uiFps = document.getElementById('ui-fps');
  const uiHp = document.getElementById('ui-hp');
  const uiEp = document.getElementById('ui-ep');
  const hpFill = document.getElementById('hp-fill');
  const epFill = document.getElementById('ep-fill');
  const uiHelm = document.getElementById('ui-helm');
  const uiVest = document.getElementById('ui-vest');
  const uiMed = document.getElementById('ui-med');
  const uiGloo = document.getElementById('ui-gloo');
  const uiNade = document.getElementById('ui-nade');
  const uiSkillCd = document.getElementById('ui-skill-cd');

  const btnEject = document.getElementById('btn-eject');
  const btnChute = document.getElementById('btn-chute');
  const btnDrive = document.getElementById('btn-drive');
  const btnLoot = document.getElementById('btn-loot');
  const btnSkill = document.getElementById('btn-skill');
  const btnSprint = document.getElementById('btn-sprint');
  const btnCrouch = document.getElementById('btn-crouch');
  const btnProne = document.getElementById('btn-prone');

  const crosshair = document.getElementById('crosshair');
  const sniperScope = document.getElementById('sniper-scope');
  const damageFlash = document.getElementById('damage-flash');
  const damageLayer = document.getElementById('damage-layer');
  const killFeed = document.getElementById('kill-feed');
  const zoneAlert = document.getElementById('zone-alert');
  const airdropAlert = document.getElementById('airdrop-alert');
  const minimapCtx = document.getElementById('minimap').getContext('2d');

  let killTimer = null;
  function showFeed(msg) {
    killFeed.textContent = msg;
    killFeed.style.opacity = '1';
    clearTimeout(killTimer);
    killTimer = setTimeout(() => { killFeed.style.opacity = '0'; }, 2000);
  }

  function spawnDamagePopup(worldPos, amount, isHead) {
    const v = worldPos.clone().project(camera);
    if (v.z > 1) return;
    const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
    const div = document.createElement('div');
    div.className = 'dmg-pop' + (isHead ? ' head' : '');
    div.textContent = Math.round(amount);
    div.style.left = sx + 'px';
    div.style.top = sy + 'px';
    damageLayer.appendChild(div);
    setTimeout(() => div.remove(), 650);
  }

  function updateHUD() {
    const aliveBots = bots.filter(b => b.alive).length;
    uiAlive.textContent = aliveBots + (player.hp > 0 ? 1 : 0);
    uiKills.textContent = player.kills;
    uiZone.textContent = Math.round(zoneRadius) + 'm';

    uiHp.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    hpFill.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    hpFill.style.background = player.hp < 65
      ? 'linear-gradient(90deg, #dc2626, #f87171)'
      : 'linear-gradient(90deg, #e2e8f0, #ffffff)';

    uiEp.textContent = `${Math.floor(player.ep)} / ${player.maxEp}`;
    epFill.style.width = `${Math.max(0, (player.ep / player.maxEp) * 100)}%`;

    uiHelm.textContent = `LV.${player.helmetLv}`;
    uiVest.textContent = `LV.${player.vestLv}`;
    uiMed.textContent = player.medkits;
    uiGloo.textContent = player.glooWalls;
    uiNade.textContent = player.grenades;

    // Update 4 Weapon Slots
    player.slots.forEach((slot, idx) => {
      const el = document.querySelector(`.wpn-slot[data-slot="${idx}"]`);
      if (!el) return;
      el.classList.toggle('active', idx === player.activeSlot);
      document.getElementById(`slot-name-${idx}`).textContent = WEAPONS[slot.id].name;
      document.getElementById(`slot-ammo-${idx}`).textContent =
        slot.id === 'PAN' ? 'MELEE' : (isReloading && idx === player.activeSlot ? 'RLD...' : `${slot.ammo}/${slot.reserve}`);
    });

    // Skill Cooldown UI
    if (player.skillActive > 0) {
      uiSkillCd.textContent = `${Math.ceil(player.skillActive)}s`;
      btnSkill.classList.remove('cooldown');
    } else if (player.skillCooldown > 0) {
      uiSkillCd.textContent = `${Math.ceil(player.skillCooldown)}s`;
      btnSkill.classList.add('cooldown');
    } else {
      uiSkillCd.textContent = 'READY';
      btnSkill.classList.remove('cooldown');
    }
  }

  /* =========================================================================
     LOOT SPAWNER (GUNS, MEDKITS, MUSHROOMS, ARMOR, DEATH BOXES, AIRDROP)
     ========================================================================= */
  function clearDynamicObjects() {
    bots.forEach(b => scene.remove(b.visual.root));
    bots.length = 0;
    botHitMeshes.length = 0;

    lootObjects.forEach(l => scene.remove(l.mesh));
    lootObjects.length = 0;

    glooWalls.forEach(gw => {
      scene.remove(gw.mesh);
      const si = shootObstacles.indexOf(gw.mesh);
      if (si >= 0) shootObstacles.splice(si, 1);
      const ci = wallColliders.indexOf(gw.collider);
      if (ci >= 0) wallColliders.splice(ci, 1);
    });
    glooWalls.length = 0;

    grenades.forEach(g => scene.remove(g.mesh));
    grenades.length = 0;

    if (airdrop) {
      scene.remove(airdrop.mesh);
      airdrop = null;
    }
  }

  function spawnLootItem(type, x, z, extra = {}) {
    const gy = getTerrainHeight(x, z);
    let mesh;

    if (type === 'mushroom') {
      const g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.35, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
      stem.position.y = 0.18;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12 }));
      cap.position.y = 0.35;
      g.add(stem, cap);
      mesh = g;
    } else if (type === 'deathbox') {
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.65, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x991b1b, emissiveIntensity: 0.4 })
      );
      mesh.position.y = 0.35;
    } else if (type === 'weapon') {
      mesh = createWeapon3D(extra.weaponId || 'SCAR');
      mesh.scale.set(1.4, 1.4, 1.4);
      mesh.position.y = 0.45;
    } else {
      // Supply pack (medkit / armor / ammo / gloo)
      const col = type === 'medkit' ? 0x10b981 : (type === 'armor' ? 0x0284c7 : 0xeab308);
      mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.45, 0.62),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25 })
      );
      mesh.position.y = 0.35;
    }

    mesh.position.set(x, gy + (mesh.position.y || 0.2), z);
    scene.add(mesh);
    lootObjects.push({ type, x, z, mesh, active: true, ...extra });
  }

  function spawnAirdrop() {
    const ax = (Math.random() - 0.5) * Math.min(120, zoneRadius);
    const az = (Math.random() - 0.5) * Math.min(120, zoneRadius);
    const g = new THREE.Group();

    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.7, 1.7),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x1e3a8a, roughness: 0.4 })
    );
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.32, 1.82), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    lid.position.y = 0.9;
    g.add(box, lid);

    const chute = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, side: THREE.DoubleSide })
    );
    chute.position.y = 3.8;
    g.add(chute);

    g.position.set(ax, 95, az);
    scene.add(g);

    airdrop = { mesh: g, chute, x: ax, y: 95, z: az, landed: false, looted: false, smokeTimer: 0 };
    airdropAlert.style.display = 'block';
    setTimeout(() => { airdropAlert.style.display = 'none'; }, 4000);
  }

  /* =========================================================================
     COLLISION, PARTICLES, TRACERS & SPECIAL ITEMS (GLOO WALL / GRENADE)
     ========================================================================= */
  function resolveWallCollision(ent) {
    ent.x = Math.max(-MAP_HALF + 3, Math.min(MAP_HALF - 3, ent.x));
    ent.z = Math.max(-MAP_HALF + 3, Math.min(MAP_HALF - 3, ent.z));
    const r = ent.radius || 0.65;

    for (let i = 0; i < wallColliders.length; i++) {
      const o = wallColliders[i];
      const cx = Math.max(o.minX, Math.min(ent.x, o.maxX));
      const cz = Math.max(o.minZ, Math.min(ent.z, o.maxZ));
      const dx = ent.x - cx;
      const dz = ent.z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq < r * r) {
        const d = Math.sqrt(dSq) || 0.001;
        const push = r - d;
        ent.x += (dx / d) * push;
        ent.z += (dz / d) * push;
      }
    }
  }

  function spawnTracer(from, to, color = 0xfef08a) {
    const geo = new THREE.BufferGeometry().setFromPoints([from, to]);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    tracers.push({ line, life: 0.065 });
  }

  function spawnParticle(pos, vel, color, size, life) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(size, 6, 6),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })
    );
    m.position.copy(pos);
    scene.add(m);
    particles.push({ mesh: m, vel, life, maxLife: life });
  }

  function deployGlooWall() {
    if (phase !== 'PLAYING' || activeVehicle || player.glooWalls <= 0) return;
    player.glooWalls--;
    SoundHooks.onGlooWall();

    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const gx = player.x + fx * 3.4;
    const gz = player.z + fz * 3.4;
    const gy = getTerrainHeight(gx, gz);

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 2.5, 0.45),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45,
        transparent: true, opacity: 0.84, roughness: 0.2
      })
    );
    mesh.position.set(gx, gy + 1.25, gz);
    mesh.rotation.y = yaw;
    mesh.castShadow = true;
    scene.add(mesh);

    const collider = { minX: gx - 1.6, maxX: gx + 1.6, minZ: gz - 1.6, maxZ: gz + 1.6 };
    wallColliders.push(collider);
    shootObstacles.push(mesh);

    const gw = { mesh, collider, hp: 380 };
    mesh.userData.glooWall = gw;
    glooWalls.push(gw);

    showFeed('GLOO WALL DEPLOYED!');
    updateHUD();
  }

  function throwGrenade() {
    if (phase !== 'PLAYING' || activeVehicle || player.grenades <= 0) return;
    player.grenades--;

    const dir = new THREE.Vector3(
      -Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch) + 0.35,
      -Math.cos(yaw) * Math.cos(pitch)
    ).normalize();

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x15803d, emissive: 0xdc2626, emissiveIntensity: 0.4 })
    );
    mesh.position.set(player.x, player.y + 1.6, player.z);
    scene.add(mesh);

    grenades.push({ mesh, vel: dir.multiplyScalar(24), fuse: 2.1 });
    showFeed('GRENADE THROWN!');
    updateHUD();
  }

  function explodeGrenade(pos) {
    SoundHooks.onExplosion();
    for (let i = 0; i < 20; i++) {
      const v = new THREE.Vector3((Math.random() - 0.5) * 14, 3 + Math.random() * 10, (Math.random() - 0.5) * 14);
      spawnParticle(pos.clone(), v, i % 2 === 0 ? 0xf97316 : 0xfacc15, 0.45 + Math.random() * 0.45, 0.55);
    }

    // AoE Damage to Bots
    bots.forEach(b => {
      if (!b.alive) return;
      const d = Math.hypot(b.x - pos.x, b.z - pos.z);
      if (d < 11) {
        const dmg = Math.max(25, (1 - d / 11) * 160);
        damageBot(b, dmg, false, new THREE.Vector3(b.x, getTerrainHeight(b.x, b.z) + 1.5, b.z));
      }
    });

    // AoE Damage to Player
    const dp = Math.hypot(player.x - pos.x, player.z - pos.z);
    if (dp < 8.5) damagePlayer((1 - dp / 8.5) * 75);
  }

  /* =========================================================================
     COMBAT, SHOOTING, AIM ASSIST, MEDKIT & ACTIVE SKILL
     ========================================================================= */
  const raycaster = new THREE.Raycaster();

  function selectSlot(idx) {
    if (idx < 0 || idx > 3) return;
    player.activeSlot = idx;
    isReloading = false;
    isScoped = false;
    sniperScope.style.display = 'none';
    crosshair.classList.remove('scoped');
    setCharacterWeapon(playerVisual, player.slots[idx].id);
    updateHUD();
  }

  function reloadWeapon() {
    const slot = player.slots[player.activeSlot];
    const w = WEAPONS[slot.id];
    if (isReloading || slot.id === 'PAN' || slot.ammo >= w.mag || slot.reserve <= 0) return;

    isReloading = true;
    SoundHooks.onReload();
    updateHUD();

    setTimeout(() => {
      if (phase !== 'PLAYING') return;
      const curSlot = player.slots[player.activeSlot];
      if (curSlot !== slot) { isReloading = false; updateHUD(); return; }
      const take = Math.min(w.mag - slot.ammo, slot.reserve);
      slot.ammo += take;
      slot.reserve -= take;
      isReloading = false;
      updateHUD();
    }, 1150);
  }

  function useMedkit() {
    if (phase !== 'PLAYING' || player.medkits <= 0 || player.hp >= player.maxHp) return;
    player.medkits--;
    player.hp = Math.min(player.maxHp, player.hp + 75);
    SoundHooks.onLoot();
    showFeed('+75 HP RESTORED');
    updateHUD();
  }

  function activateAuraSkill() {
    if (phase !== 'PLAYING' || player.skillCooldown > 0 || player.skillActive > 0) return;
    player.skillActive = 10.0;
    player.skillCooldown = 28.0;
    playerVisual.auraRing.visible = true;
    SoundHooks.onSkill();
    showFeed('AURA SKILL ACTIVATED! (+SPEED & +HP)');
    updateHUD();
  }

  function damageBot(bot, dmg, isHead, hitPos) {
    if (!bot.alive) return;
    bot.hp -= dmg;
    player.totalDamage += Math.round(dmg);
    SoundHooks.onHit(isHead);
    spawnDamagePopup(hitPos, dmg, isHead);

    if (isHead) {
      crosshair.classList.add('headshot');
      setTimeout(() => crosshair.classList.remove('headshot'), 160);
    }

    if (bot.hp <= 0) {
      bot.alive = false;
      bot.visual.root.visible = false;
      player.kills++;
      spawnLootItem('deathbox', bot.x, bot.z, {
        weaponId: bot.weaponId,
        ammo: 45,
        medkits: 1,
        gloo: 1
      });
      showFeed(isHead ? `HEADSHOT! ${bot.name} ELIMINATED` : `${bot.name} ELIMINATED`);
      updateHUD();
      if (bots.every(b => !b.alive)) endMatch(true);
    }
  }

  function damagePlayer(rawDmg) {
    if (phase !== 'PLAYING') return;
    // Armor reduction (Vest Lv 1-3)
    const reduction = 1 - (player.vestLv * 0.14);
    player.hp -= rawDmg * reduction;
    damageFlash.style.opacity = '1';
    setTimeout(() => { damageFlash.style.opacity = '0'; }, 140);

    if (player.hp <= 0) {
      player.hp = 0;
      updateHUD();
      endMatch(false);
    } else {
      updateHUD();
    }
  }

  function playerShoot() {
    if (phase !== 'PLAYING' || activeVehicle || isReloading) return;
    const slot = player.slots[player.activeSlot];
    const w = WEAPONS[slot.id];

    if (slot.id !== 'PAN') {
      if (slot.ammo <= 0) { reloadWeapon(); return; }
      slot.ammo--;
    }

    fireCooldown = w.rate;
    SoundHooks.onShoot(slot.id);

    // Muzzle flash
    if (playerVisual.currentWeaponMesh && playerVisual.currentWeaponMesh.userData.flash) {
      const fl = playerVisual.currentWeaponMesh.userData.flash;
      fl.visible = true;
      setTimeout(() => { fl.visible = false; }, 55);
    }

    // Recoil kick
    pitch = Math.min(0.55, pitch + (w.sniper ? 0.025 : 0.006));

    const gunOrigin = new THREE.Vector3();
    playerVisual.weaponMount.getWorldPosition(gunOrigin);
    const targets = [...shootObstacles, ...botHitMeshes];

    for (let p = 0; p < w.pellets; p++) {
      const spreadX = (Math.random() - 0.5) * w.spread * (isScoped ? 0.35 : 1);
      const spreadY = (Math.random() - 0.5) * w.spread * (isScoped ? 0.35 : 1);
      raycaster.setFromCamera(new THREE.Vector2(spreadX, spreadY), camera);
      raycaster.far = w.range;

      const hits = raycaster.intersectObjects(targets, false);
      let endPt = raycaster.ray.origin.clone().add(raycaster.ray.direction.clone().multiplyScalar(Math.min(w.range, 130)));

      for (let i = 0; i < hits.length; i++) {
        const h = hits[i];
        if (h.distance < 1.8 && slot.id !== 'PAN') continue;
        endPt = h.point;

        // Hit Gloo Wall
        if (h.object.userData && h.object.userData.glooWall) {
          const gw = h.object.userData.glooWall;
          gw.hp -= w.damage;
          if (gw.hp <= 0) {
            scene.remove(gw.mesh);
            const si = shootObstacles.indexOf(gw.mesh);
            if (si >= 0) shootObstacles.splice(si, 1);
            const ci = wallColliders.indexOf(gw.collider);
            if (ci >= 0) wallColliders.splice(ci, 1);
          }
          break;
        }

        // Hit Bot
        if (h.object.userData && h.object.userData.botIndex !== undefined) {
          const bot = bots[h.object.userData.botIndex];
          if (bot && bot.alive) {
            const isHead = !!h.object.userData.isHead;
            const dmg = isHead ? w.damage * w.headMult : w.damage;
            damageBot(bot, dmg, isHead, h.point);
          }
          break;
        }

        // Hit solid wall/ground -> small dust spark
        spawnParticle(h.point, new THREE.Vector3(0, 1.5, 0), 0xd6d3d1, 0.14, 0.25);
        break;
      }

      if (slot.id !== 'PAN') spawnTracer(gunOrigin, endPt, 0xfef08a);
    }

    updateHUD();
  }

  /* =========================================================================
     MATCH LIFECYCLE (LOBBY -> PLANE -> SKYDIVE -> PARACHUTE -> PLAYING -> END)
     ========================================================================= */
  function enterLobby() {
    phase = 'LOBBY';
    clearDynamicObjects();
    activeVehicle = null;
    isFiring = false;
    isScoped = false;
    planeMesh.visible = false;
    sniperScope.style.display = 'none';

    elHud.style.display = 'none';
    elCamZone.style.display = 'none';
    elEndScreen.style.display = 'none';
    elSettingsModal.style.display = 'none';
    elLobby.style.display = 'block';

    // Position static 3D player on Bermuda scenic center road
    player.x = 0; player.z = 12; player.y = getTerrainHeight(0, 12);
    playerVisual.root.visible = true;
    playerVisual.root.position.set(player.x, player.y, player.z);
    playerVisual.root.rotation.y = Math.PI; // Facing camera
    playerVisual.bodyRig.position.y = 0;
    playerVisual.bodyRig.rotation.x = 0;
    playerVisual.chute.visible = false;
    playerVisual.auraRing.visible = false;
    setCharacterWeapon(playerVisual, 'AK47');

    // Static hero lobby camera (non-rotatable as requested)
    camera.fov = 48;
    camera.updateProjectionMatrix();
    camera.position.set(0.35, player.y + 1.55, player.z + 4.35);
    camera.lookAt(0, player.y + 1.2, player.z);
  }

  function startMatch() {
    clearDynamicObjects();
    elLobby.style.display = 'none';
    elEndScreen.style.display = 'none';
    elHud.style.display = 'block';
    elCamZone.style.display = 'block';

    // Reset Player Stats
    player.hp = 200; player.ep = 50;
    player.helmetLv = 1; player.vestLv = 1;
    player.medkits = 2; player.glooWalls = 3; player.grenades = 2;
    player.kills = 0; player.totalDamage = 0;
    player.posture = 'stand';
    player.skillActive = 0; player.skillCooldown = 0;
    player.activeSlot = 0;
    player.slots = [
      { id: 'AK47', ammo: 30, reserve: 90 },
      { id: 'MP40', ammo: 24, reserve: 72 },
      { id: 'DEAGLE', ammo: 7, reserve: 28 },
      { id: 'PAN', ammo: 0, reserve: 0 }
    ];
    setCharacterWeapon(playerVisual, 'AK47');
    activeVehicle = null;
    isScoped = false; isFiring = false; isReloading = false; autoSprint = false;
    zoneRadius = 185;
    matchStartTime = performance.now();

    // Setup Plane Flight across Bermuda
    planeState.x = -150;
    planeState.y = 110;
    planeState.z = -140;
    planeMesh.visible = true;
    planeMesh.position.set(planeState.x, planeState.y, planeState.z);
    planeMesh.rotation.y = Math.atan2(-planeState.dirX, -planeState.dirZ);

    playerVisual.root.visible = false;
    playerVisual.chute.visible = false;
    playerVisual.auraRing.visible = false;
    yaw = 0; pitch = -0.25;
    phase = 'PLANE';

    btnEject.style.display = 'inline-block';
    btnChute.style.display = 'none';
    btnDrive.style.display = 'none';
    btnLoot.style.display = 'none';

    // Spawn 20 Smart AI Bots across Island & Houses
    const botJackets = [0xdc2626, 0xea580c, 0x7c3aed, 0x0f766e, 0xbe123c, 0x334155];
    const botGuns = ['AK47', 'SCAR', 'MP40', 'M1887'];
    for (let i = 0; i < BOT_COUNT; i++) {
      const ang = (i / BOT_COUNT) * Math.PI * 2 + Math.random() * 0.3;
      const dist = 35 + Math.random() * 115;
      const bx = Math.cos(ang) * dist;
      const bz = Math.sin(ang) * dist;
      const bVisual = createHumanCharacter(botJackets[i % botJackets.length], 0x1e293b, i);
      const bGun = botGuns[i % botGuns.length];
      setCharacterWeapon(bVisual, bGun);
      bVisual.root.position.set(bx, getTerrainHeight(bx, bz), bz);

      bots.push({
        id: i, name: `BOT_${String(i + 1).padStart(2, '0')}`,
        x: bx, z: bz, radius: 0.65, hp: 100, alive: true,
        weaponId: bGun, visual: bVisual,
        targetX: (Math.random() - 0.5) * 120,
        targetZ: (Math.random() - 0.5) * 120,
        fireTimer: 1.0 + Math.random() * 1.4,
        walkPhase: Math.random() * 6
      });
    }

    // Spawn Loot inside every Enterable House!
    const houseGuns = ['SCAR', 'M1887', 'AWM', 'AK47', 'MP40'];
    HOUSE_SITES.forEach((h, i) => {
      spawnLootItem('weapon', h.x - 2.4, h.z - 1.5, { weaponId: houseGuns[i % houseGuns.length] });
      spawnLootItem('medkit', h.x + 2.2, h.z - 1.5);
      spawnLootItem('armor', h.x, h.z + 1.2, { level: i % 3 === 0 ? 3 : 2 });
    });

    // Spawn Outdoor Mushrooms (EP), Ammo & Gloo Packs
    for (let i = 0; i < 18; i++) {
      const rx = (Math.random() - 0.5) * 250;
      const rz = (Math.random() - 0.5) * 250;
      spawnLootItem('mushroom', rx, rz);
    }
    for (let i = 0; i < 14; i++) {
      const rx = (Math.random() - 0.5) * 230;
      const rz = (Math.random() - 0.5) * 230;
      spawnLootItem('ammo', rx, rz);
    }

    // Schedule Airdrop 25 seconds into the match
    setTimeout(() => {
      if (phase === 'PLAYING') spawnAirdrop();
    }, 25000);

    updateHUD();
  }

  function ejectFromPlane() {
    if (phase !== 'PLANE') return;
    phase = 'SKYDIVE';
    player.x = planeState.x;
    player.y = planeState.y - 3;
    player.z = planeState.z;
    player.vy = -18;
    playerVisual.root.visible = true;
    btnEject.style.display = 'none';
    btnChute.style.display = 'inline-block';
    showFeed('SKYDIVING — STEER WITH JOYSTICK');
  }

  function deployParachute() {
    if (phase !== 'SKYDIVE') return;
    phase = 'PARACHUTE';
    playerVisual.chute.visible = true;
    btnChute.style.display = 'none';
    showFeed('PARACHUTE OPENED');
  }

  function endMatch(victory) {
    phase = 'ENDED';
    isFiring = false;
    isScoped = false;
    sniperScope.style.display = 'none';
    elHud.style.display = 'none';
    elCamZone.style.display = 'none';

    const aliveCount = bots.filter(b => b.alive).length + (victory ? 1 : 2);
    const survivedSec = Math.floor((performance.now() - matchStartTime) / 1000);

    document.getElementById('end-rank').textContent = victory ? '#1' : `#${aliveCount}`;
    const titleEl = document.getElementById('end-title');
    titleEl.textContent = victory ? 'BOOYAH!' : 'ELIMINATED';
    titleEl.style.color = victory ? '#ea580c' : '#dc2626';
    document.getElementById('end-desc').textContent = victory
      ? 'অসাধারণ গেমপ্লে! আপনি বার্মুডার শেষ সারভাইভার।'
      : 'ভালো চেষ্টা ছিল! আবার নেমে BOOYAH জিতুন।';

    document.getElementById('end-kills').textContent = player.kills;
    document.getElementById('end-dmg').textContent = player.totalDamage;
    document.getElementById('end-time').textContent = `${survivedSec}s`;
    elEndScreen.style.display = 'flex';
  }

  /* =========================================================================
     CONTROLS (MULTI-TOUCH JOYSTICK, CAMERA DRAG, ACTION BUTTONS, KEYBOARD)
     ========================================================================= */
  const joyVec = { x: 0, y: 0 };
  let joyTouchId = null;
  let camTouchId = null, lastCamX = 0, lastCamY = 0;
  let mouseDragging = false;
  const keys = {};

  const joyZone = document.getElementById('joy-zone');
  const joyBase = document.getElementById('joy-base');
  const joyKnob = document.getElementById('joy-knob');

  function updateJoy(cx, cy) {
    const r = joyBase.getBoundingClientRect();
    const ox = r.left + r.width / 2;
    const oy = r.top + r.height / 2;
    let dx = cx - ox, dy = cy - oy;
    const maxR = 40;
    const d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyVec.x = dx / maxR;
    joyVec.y = dy / maxR;
  }

  joyZone.addEventListener('touchstart', e => {
    e.stopPropagation();
    if (joyTouchId === null) {
      const t = e.changedTouches[0];
      joyTouchId = t.identifier;
      updateJoy(t.clientX, t.clientY);
    }
  }, { passive: false });

  joyZone.addEventListener('touchmove', e => {
    e.stopPropagation();
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) updateJoy(t.clientX, t.clientY);
    }
  }, { passive: false });

  function resetJoy(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        joyTouchId = null;
        joyVec.x = 0; joyVec.y = 0;
        joyKnob.style.transform = 'translate(0,0)';
      }
    }
  }
  joyZone.addEventListener('touchend', resetJoy);
  joyZone.addEventListener('touchcancel', resetJoy);

  // Camera Swipe (Active during match only; lobby character stays static)
  elCamZone.addEventListener('touchstart', e => {
    if (camTouchId === null) {
      const t = e.changedTouches[0];
      camTouchId = t.identifier;
      lastCamX = t.clientX; lastCamY = t.clientY;
    }
  }, { passive: false });

  elCamZone.addEventListener('touchmove', e => {
    const baseSens = (isScoped ? 0.0022 : 0.0048) * settings.sensitivity;
    for (const t of e.changedTouches) {
      if (t.identifier === camTouchId) {
        yaw -= (t.clientX - lastCamX) * baseSens;
        pitch = Math.max(-0.55, Math.min(0.62, pitch - (t.clientY - lastCamY) * baseSens));
        lastCamX = t.clientX; lastCamY = t.clientY;
      }
    }
  }, { passive: false });

  function endCam(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === camTouchId) camTouchId = null;
    }
  }
  elCamZone.addEventListener('touchend', endCam);
  elCamZone.addEventListener('touchcancel', endCam);

  // Mouse Drag Fallback
  elCamZone.addEventListener('mousedown', e => { mouseDragging = true; lastCamX = e.clientX; lastCamY = e.clientY; });
  window.addEventListener('mousemove', e => {
    if (!mouseDragging || phase === 'LOBBY') return;
    const baseSens = (isScoped ? 0.002 : 0.0044) * settings.sensitivity;
    yaw -= (e.clientX - lastCamX) * baseSens;
    pitch = Math.max(-0.55, Math.min(0.62, pitch - (e.clientY - lastCamY) * baseSens));
    lastCamX = e.clientX; lastCamY = e.clientY;
  });
  window.addEventListener('mouseup', () => { mouseDragging = false; isFiring = false; });

  // Bind Tap Helper (prevents double firing touch + click)
  function bindTap(el, fn) {
    el.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); fn(); }, { passive: false });
    el.addEventListener('click', e => { e.stopPropagation(); fn(); });
  }

  // Fire Button (Hold to auto-fire)
  const btnFire = document.getElementById('btn-fire');
  btnFire.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); isFiring = true; btnFire.classList.add('active'); }, { passive: false });
  btnFire.addEventListener('touchend', e => { e.stopPropagation(); isFiring = false; btnFire.classList.remove('active'); });
  btnFire.addEventListener('touchcancel', () => { isFiring = false; btnFire.classList.remove('active'); });
  btnFire.addEventListener('mousedown', e => { e.stopPropagation(); isFiring = true; });

  // Scope Toggle
  const btnScope = document.getElementById('btn-scope');
  bindTap(btnScope, () => {
    if (phase !== 'PLAYING' || activeVehicle) return;
    const w = WEAPONS[player.slots[player.activeSlot].id];
    if (w.id === 'PAN') return;
    isScoped = !isScoped;
    btnScope.classList.toggle('active', isScoped);
    crosshair.classList.toggle('scoped', isScoped);
    sniperScope.style.display = (isScoped && w.sniper) ? 'flex' : 'none';
  });

  // Jump / Crouch / Prone / Sprint
  bindTap(document.getElementById('btn-jump'), () => {
    if (phase !== 'PLAYING' || activeVehicle) return;
    if (player.posture !== 'stand') { setPosture('stand'); return; }
    if (player.onGround) { player.vy = 9.2; player.onGround = false; }
  });

  function setPosture(p) {
    player.posture = player.posture === p ? 'stand' : p;
    btnCrouch.classList.toggle('active', player.posture === 'crouch');
    btnProne.classList.toggle('active', player.posture === 'prone');
    if (player.posture !== 'stand') { autoSprint = false; btnSprint.classList.remove('active'); }
  }
  bindTap(btnCrouch, () => { if (phase === 'PLAYING' && !activeVehicle) setPosture('crouch'); });
  bindTap(btnProne, () => { if (phase === 'PLAYING' && !activeVehicle) setPosture('prone'); });
  bindTap(btnSprint, () => {
    autoSprint = !autoSprint;
    btnSprint.classList.toggle('active', autoSprint);
    if (autoSprint) setPosture('stand');
  });

  bindTap(document.getElementById('btn-reload'), reloadWeapon);
  bindTap(document.getElementById('btn-med'), useMedkit);
  bindTap(document.getElementById('btn-gloo'), deployGlooWall);
  bindTap(document.getElementById('btn-nade'), throwGrenade);
  bindTap(btnSkill, activateAuraSkill);

  // Weapon Slot Clicks
  document.querySelectorAll('.wpn-slot').forEach(el => {
    bindTap(el, () => selectSlot(Number(el.dataset.slot)));
  });

  // Contextual Buttons
  bindTap(btnEject, ejectFromPlane);
  bindTap(btnChute, deployParachute);

  let nearbyVehicle = null;
  let nearbyLoot = null;

  bindTap(btnDrive, () => {
    if (activeVehicle) {
      // Exit vehicle
      player.x = activeVehicle.x + Math.cos(activeVehicle.yaw) * 2.4;
      player.z = activeVehicle.z - Math.sin(activeVehicle.yaw) * 2.4;
      player.y = getTerrainHeight(player.x, player.z);
      activeVehicle.speed = 0;
      activeVehicle = null;
      playerVisual.root.visible = true;
      btnDrive.textContent = 'DRIVE JEEP';
      showFeed('EXITED VEHICLE');
    } else if (nearbyVehicle) {
      activeVehicle = nearbyVehicle;
      isScoped = false;
      sniperScope.style.display = 'none';
      playerVisual.root.visible = false;
      btnDrive.textContent = 'EXIT JEEP';
      showFeed('DRIVING JEEP');
    }
  });

  bindTap(btnLoot, () => {
    if (!nearbyLoot) return;
    if (nearbyLoot === 'AIRDROP' && airdrop && !airdrop.looted) {
      airdrop.looted = true;
      player.slots[0] = { id: 'AWM', ammo: 5, reserve: 20 };
      player.helmetLv = 3;
      player.vestLv = 3;
      player.medkits += 2;
      player.glooWalls += 3;
      selectSlot(0);
      SoundHooks.onLoot();
      showFeed('AIRDROP: AWM + LV.3 ARMOR!');
      updateHUD();
      return;
    }

    if (nearbyLoot.type === 'weapon') {
      const wId = nearbyLoot.weaponId;
      const w = WEAPONS[wId];
      const targetSlot = player.activeSlot <= 1 ? player.activeSlot : 0;
      player.slots[targetSlot] = { id: wId, ammo: w.mag, reserve: w.mag * 3 };
      nearbyLoot.active = false;
      scene.remove(nearbyLoot.mesh);
      selectSlot(targetSlot);
      SoundHooks.onLoot();
      showFeed(`EQUIPPED ${w.name}`);
    } else if (nearbyLoot.type === 'deathbox') {
      player.slots[0].reserve += nearbyLoot.ammo || 40;
      player.medkits += nearbyLoot.medkits || 1;
      player.glooWalls += nearbyLoot.gloo || 1;
      nearbyLoot.active = false;
      scene.remove(nearbyLoot.mesh);
      SoundHooks.onLoot();
      showFeed('LOOTED DEATH BOX (+AMMO, +MED, +GLOO)');
    }
    updateHUD();
  });

  // Lobby & Settings Buttons
  document.getElementById('btn-start-match').addEventListener('click', () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    startMatch();
  });

  function openSettings() {
    document.getElementById('btn-back-lobby').style.display = phase === 'LOBBY' ? 'none' : 'block';
    elSettingsModal.style.display = 'flex';
  }
  document.getElementById('lobby-settings-btn').addEventListener('click', openSettings);
  document.getElementById('hud-settings-btn').addEventListener('click', openSettings);
  document.getElementById('close-settings-btn').addEventListener('click', () => { elSettingsModal.style.display = 'none'; });

  document.querySelectorAll('.seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      settings.graphics = btn.dataset.gfx;
      applyGraphicsSettings();
    });
  });

  const sensSlider = document.getElementById('sens-slider');
  const sensVal = document.getElementById('sens-val');
  sensSlider.addEventListener('input', () => {
    settings.sensitivity = parseFloat(sensSlider.value);
    sensVal.textContent = `${settings.sensitivity.toFixed(1)}x`;
  });

  const aimBtn = document.getElementById('aim-assist-btn');
  aimBtn.addEventListener('click', () => {
    settings.aimAssist = !settings.aimAssist;
    aimBtn.classList.toggle('on', settings.aimAssist);
    aimBtn.textContent = settings.aimAssist ? 'ON' : 'OFF';
  });

  document.getElementById('btn-save-settings').addEventListener('click', () => {
    const nameVal = document.getElementById('player-name-input').value.trim();
    if (nameVal) {
      settings.playerName = nameVal;
      document.getElementById('player-name-text').textContent = nameVal;
    }
    elSettingsModal.style.display = 'none';
  });

  document.getElementById('btn-back-lobby').addEventListener('click', enterLobby);
  document.getElementById('btn-end-lobby').addEventListener('click', enterLobby);
  document.getElementById('btn-end-again').addEventListener('click', startMatch);

  // Keyboard Support (Optional)
  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'KeyR') reloadWeapon();
    if (e.code === 'KeyG') deployGlooWall();
    if (e.code === 'KeyF') throwGrenade();
    if (e.code === 'KeyH') useMedkit();
    if (e.code === 'KeyQ') activateAuraSkill();
    if (e.code === 'Digit1') selectSlot(0);
    if (e.code === 'Digit2') selectSlot(1);
    if (e.code === 'Digit3') selectSlot(2);
    if (e.code === 'Digit4') selectSlot(3);
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* =========================================================================
     MINIMAP RENDERER
     ========================================================================= */
  function drawMinimap() {
    const size = 126, half = 63;
    const scale = half / MAP_HALF;
    minimapCtx.clearRect(0, 0, size, size);

    // Island background
    minimapCtx.fillStyle = '#2d4a1e';
    minimapCtx.fillRect(0, 0, size, size);

    // Cross roads
    minimapCtx.fillStyle = '#64748b';
    minimapCtx.fillRect(half - 2, 0, 4, size);
    minimapCtx.fillRect(0, half - 2, size, 4);

    // Houses
    minimapCtx.fillStyle = '#cbd5e1';
    HOUSE_SITES.forEach(h => {
      minimapCtx.fillRect(half + h.x * scale - 2, half + h.z * scale - 2, 4, 4);
    });

    // Safe Zone
    minimapCtx.strokeStyle = '#60a5fa';
    minimapCtx.lineWidth = 2;
    minimapCtx.beginPath();
    minimapCtx.arc(half, half, Math.max(3, zoneRadius * scale), 0, Math.PI * 2);
    minimapCtx.stroke();

    // Airdrop marker
    if (airdrop && !airdrop.looted) {
      minimapCtx.fillStyle = '#f97316';
      minimapCtx.fillRect(half + airdrop.x * scale - 3, half + airdrop.z * scale - 3, 6, 6);
    }

    // Vehicles
    minimapCtx.fillStyle = '#22c55e';
    vehicles.forEach(v => {
      minimapCtx.fillRect(half + v.x * scale - 2, half + v.z * scale - 2, 4, 4);
    });

    // Nearby Enemies
    minimapCtx.fillStyle = '#ef4444';
    bots.forEach(b => {
      if (!b.alive) return;
      if (Math.hypot(b.x - player.x, b.z - player.z) < 82) {
        minimapCtx.beginPath();
        minimapCtx.arc(half + b.x * scale, half + b.z * scale, 2.7, 0, Math.PI * 2);
        minimapCtx.fill();
      }
    });

    // Player / Plane Arrow
    const px = half + (phase === 'PLANE' ? planeState.x : player.x) * scale;
    const pz = half + (phase === 'PLANE' ? planeState.z : player.z) * scale;
    minimapCtx.save();
    minimapCtx.translate(px, pz);
    minimapCtx.rotate(-yaw);
    minimapCtx.fillStyle = '#fde047';
    minimapCtx.beginPath();
    minimapCtx.moveTo(0, -5);
    minimapCtx.lineTo(4, 4);
    minimapCtx.lineTo(-4, 4);
    minimapCtx.closePath();
    minimapCtx.fill();
    minimapCtx.restore();
  }

  /* =========================================================================
     MAIN GAME LOOP
     ========================================================================= */
  let lastTime = performance.now();
  let fpsCount = 0, fpsTimer = 0, walkPhase = 0, tick1s = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // Gentle Ocean & Cloud Motion
    TEX.water.offset.x += dt * 0.04;
    TEX.water.offset.y += dt * 0.025;
    cloudsGroup.rotation.y += dt * 0.006;

    // FPS Counter
    fpsCount++;
    fpsTimer += dt;
    if (fpsTimer >= 0.45) {
      uiFps.textContent = Math.round(fpsCount / fpsTimer);
      fpsCount = 0;
      fpsTimer = 0;
    }

    if (phase === 'SPLASH' || phase === 'LOBBY' || phase === 'ENDED') {
      // Subtle breathing idle animation in Lobby
      playerVisual.bodyRig.position.y = Math.sin(now * 0.0025) * 0.02;
      renderer.render(scene, camera);
      return;
    }

    // Read Movement Input
    let ix = joyVec.x;
    let iy = joyVec.y;
    if (keys['KeyW'] || keys['ArrowUp']) iy = -1;
    if (keys['KeyS'] || keys['ArrowDown']) iy = 1;
    if (keys['KeyA'] || keys['ArrowLeft']) ix = -1;
    if (keys['KeyD'] || keys['ArrowRight']) ix = 1;
    if (autoSprint && Math.abs(iy) < 0.1) iy = -1;

    // ---------------- PHASE: PLANE ----------------
    if (phase === 'PLANE') {
      planeState.x += planeState.dirX * 26 * dt;
      planeState.z += planeState.dirZ * 26 * dt;
      planeMesh.position.set(planeState.x, planeState.y, planeState.z);

      camera.fov = 68;
      camera.updateProjectionMatrix();
      camera.position.set(planeState.x - planeState.dirX * 26, planeState.y + 11, planeState.z - planeState.dirZ * 26);
      camera.lookAt(planeState.x, planeState.y - 2, planeState.z);

      // Auto-eject before leaving island
      if (planeState.x > 135 || planeState.z > 135) ejectFromPlane();
      drawMinimap();
      renderer.render(scene, camera);
      return;
    }

    // ---------------- PHASE: SKYDIVE / PARACHUTE ----------------
    if (phase === 'SKYDIVE' || phase === 'PARACHUTE') {
      const fallSpeed = phase === 'SKYDIVE' ? 24 : 9.5;
      const glideSpeed = phase === 'SKYDIVE' ? 20 : 14;

      const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
      const rgtX = Math.cos(yaw), rgtZ = -Math.sin(yaw);
      player.x += (fwdX * (-iy || 0.4) + rgtX * ix) * glideSpeed * dt;
      player.z += (fwdZ * (-iy || 0.4) + rgtZ * ix) * glideSpeed * dt;
      player.x = Math.max(-MAP_HALF + 8, Math.min(MAP_HALF - 8, player.x));
      player.z = Math.max(-MAP_HALF + 8, Math.min(MAP_HALF - 8, player.z));
      player.y -= fallSpeed * dt;

      const groundY = getTerrainHeight(player.x, player.z);
      if (phase === 'SKYDIVE' && player.y - groundY < 38) deployParachute();

      if (player.y <= groundY) {
        player.y = groundY;
        player.vy = 0;
        player.onGround = true;
        playerVisual.chute.visible = false;
        planeMesh.visible = false;
        btnChute.style.display = 'none';
        phase = 'PLAYING';
        showFeed('LANDED ON BERMUDA — LOOT & SURVIVE!');
      }

      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = yaw;
      playerVisual.bodyRig.rotation.x = phase === 'SKYDIVE' ? -1.1 : 0;

      camera.position.set(
        player.x + Math.sin(yaw) * 8,
        player.y + 4.5,
        player.z + Math.cos(yaw) * 8
      );
      camera.lookAt(player.x, player.y + 1, player.z);
      drawMinimap();
      renderer.render(scene, camera);
      return;
    }

    // ---------------- PHASE: PLAYING ----------------
    // 1. Player or Jeep Movement
    if (activeVehicle) {
      const accel = -iy * 28;
      activeVehicle.speed += accel * dt;
      activeVehicle.speed *= 0.96;
      activeVehicle.speed = Math.max(-12, Math.min(26, activeVehicle.speed));

      if (Math.abs(activeVehicle.speed) > 0.6) {
        activeVehicle.yaw -= ix * 2.1 * dt * (activeVehicle.speed > 0 ? 1 : -1);
      }

      activeVehicle.x -= Math.sin(activeVehicle.yaw) * activeVehicle.speed * dt;
      activeVehicle.z -= Math.cos(activeVehicle.yaw) * activeVehicle.speed * dt;
      resolveWallCollision({ x: activeVehicle.x, z: activeVehicle.z, radius: 1.9 });
      activeVehicle.x = Math.max(-MAP_HALF + 4, Math.min(MAP_HALF - 4, activeVehicle.x));
      activeVehicle.z = Math.max(-MAP_HALF + 4, Math.min(MAP_HALF - 4, activeVehicle.z));

      const vy = getTerrainHeight(activeVehicle.x, activeVehicle.z);
      activeVehicle.mesh.position.set(activeVehicle.x, vy, activeVehicle.z);
      activeVehicle.mesh.rotation.y = activeVehicle.yaw;
      activeVehicle.wheels.forEach(w => { w.rotation.x -= activeVehicle.speed * dt * 1.4; });

      player.x = activeVehicle.x;
      player.y = vy;
      player.z = activeVehicle.z;
      yaw = activeVehicle.yaw;

      // Run over Bots with Jeep!
      if (Math.abs(activeVehicle.speed) > 8) {
        bots.forEach(b => {
          if (b.alive && Math.hypot(b.x - activeVehicle.x, b.z - activeVehicle.z) < 2.6) {
            damageBot(b, 120, false, new THREE.Vector3(b.x, vy + 1.5, b.z));
          }
        });
      }
    } else {
      const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
      const rgtX = Math.cos(yaw), rgtZ = -Math.sin(yaw);
      const mvX = fwdX * (-iy) + rgtX * ix;
      const mvZ = fwdZ * (-iy) + rgtZ * ix;
      const mag = Math.hypot(mvX, mvZ);

      let moveSpeed = 11.2;
      if (player.posture === 'crouch') moveSpeed = 6.2;
      else if (player.posture === 'prone') moveSpeed = 3.2;
      else if (isScoped) moveSpeed = 5.8;
      else if (autoSprint || mag > 0.85) moveSpeed = 13.8;
      if (player.skillActive > 0) moveSpeed *= 1.25;

      if (mag > 0.06) {
        player.x += (mvX / Math.max(1, mag)) * moveSpeed * dt;
        player.z += (mvZ / Math.max(1, mag)) * moveSpeed * dt;
        walkPhase += dt * (moveSpeed * 0.95);
        playerVisual.legL.rotation.x = Math.sin(walkPhase) * 0.65;
        playerVisual.legR.rotation.x = -Math.sin(walkPhase) * 0.65;
        playerVisual.armL.rotation.x = 0.85 - Math.sin(walkPhase) * 0.22;
      } else {
        playerVisual.legL.rotation.x *= 0.8;
        playerVisual.legR.rotation.x *= 0.8;
      }

      // Gravity & Terrain Grounding
      player.vy -= 24 * dt;
      player.y += player.vy * dt;
      resolveWallCollision(player);
      const gy = getTerrainHeight(player.x, player.z);
      if (player.y <= gy) {
        player.y = gy;
        player.vy = 0;
        player.onGround = true;
      }

      // Posture Animation
      if (player.posture === 'prone') {
        playerVisual.bodyRig.rotation.x = -1.45;
        playerVisual.bodyRig.position.y = 0.25;
      } else if (player.posture === 'crouch') {
        playerVisual.bodyRig.rotation.x = 0;
        playerVisual.bodyRig.position.y = -0.35;
      } else {
        playerVisual.bodyRig.rotation.x = 0;
        playerVisual.bodyRig.position.y = 0;
      }

      playerVisual.root.position.set(player.x, player.y, player.z);
      playerVisual.root.rotation.y = yaw;
      if (playerVisual.auraRing.visible) playerVisual.auraRing.rotation.z += dt * 3;
    }

    // 2. Aim Assist (Gentle Lock + Red Crosshair)
    let aimLocked = false;
    if (settings.aimAssist && !activeVehicle) {
      let bestBot = null, bestAng = 0.14;
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      for (let i = 0; i < bots.length; i++) {
        const b = bots[i];
        if (!b.alive) continue;
        const bPos = new THREE.Vector3(b.x, getTerrainHeight(b.x, b.z) + 1.35, b.z);
        const toBot = bPos.sub(camera.position);
        const dist = toBot.length();
        if (dist > 85) continue;
        const ang = camDir.angleTo(toBot.normalize());
        if (ang < bestAng) { bestAng = ang; bestBot = b; }
      }
      if (bestBot) {
        aimLocked = true;
        if (isFiring) {
          const targetYaw = Math.atan2(-(bestBot.x - player.x), -(bestBot.z - player.z));
          let diff = targetYaw - yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          yaw += diff * Math.min(1, dt * 6);
        }
      }
    }
    crosshair.classList.toggle('locked', aimLocked);

    // 3. Third-Person Camera Update
    const curWeapon = WEAPONS[player.slots[player.activeSlot].id];
    const targetFov = activeVehicle ? 72 : (isScoped ? curWeapon.zoomFov : 65);
    camera.fov += (targetFov - camera.fov) * 0.24;
    camera.updateProjectionMatrix();

    if (activeVehicle) {
      const camBack = 7.8;
      camera.position.set(
        activeVehicle.x + Math.sin(activeVehicle.yaw) * camBack,
        player.y + 3.6,
        activeVehicle.z + Math.cos(activeVehicle.yaw) * camBack
      );
      camera.lookAt(activeVehicle.x, player.y + 1.4, activeVehicle.z);
    } else {
      const eyeH = player.posture === 'prone' ? 0.65 : (player.posture === 'crouch' ? 1.32 : 1.78);
      const rgtX = Math.cos(yaw), rgtZ = -Math.sin(yaw);
      const lookDir = new THREE.Vector3(
        -Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        -Math.cos(yaw) * Math.cos(pitch)
      );
      const shoulder = isScoped ? (curWeapon.sniper ? 0 : 0.42) : 0.72;
      const dist = isScoped ? (curWeapon.sniper ? 0.2 : 1.8) : 4.4;
      const pivot = new THREE.Vector3(player.x + rgtX * shoulder, player.y + eyeH, player.z + rgtZ * shoulder);
      camera.position.copy(pivot).addScaledVector(lookDir, -dist);
      const camGround = getTerrainHeight(camera.position.x, camera.position.z) + 0.45;
      if (camera.position.y < camGround) camera.position.y = camGround;
      camera.lookAt(pivot.clone().addScaledVector(lookDir, 45));
    }

    // 4. Firing Cooldown
    if (fireCooldown > 0) fireCooldown -= dt;
    if (isFiring && fireCooldown <= 0) playerShoot();

    // 5. Skill, EP->HP Conversion & Safe Zone Tick
    if (player.skillActive > 0) {
      player.skillActive = Math.max(0, player.skillActive - dt);
      player.hp = Math.min(player.maxHp, player.hp + 5 * dt);
      if (player.skillActive <= 0) playerVisual.auraRing.visible = false;
    }
    if (player.skillCooldown > 0) player.skillCooldown = Math.max(0, player.skillCooldown - dt);

    if (zoneRadius > minZoneRadius) zoneRadius -= zoneShrinkSpeed * dt;
    zoneMesh.scale.set(zoneRadius, 1, zoneRadius);

    const pDistCenter = Math.hypot(player.x, player.z);
    zoneAlert.style.display = pDistCenter > zoneRadius ? 'block' : 'none';

    tick1s += dt;
    if (tick1s >= 1.0) {
      tick1s = 0;
      // Passive EP -> HP heal
      if (player.ep > 0 && player.hp < player.maxHp) {
        const conv = Math.min(player.ep, 3, player.maxHp - player.hp);
        player.ep -= conv;
        player.hp += conv;
      }
      if (pDistCenter > zoneRadius) damagePlayer(8);
      bots.forEach(b => {
        if (b.alive && Math.hypot(b.x, b.z) > zoneRadius) {
          b.hp -= 9;
          if (b.hp <= 0) {
            b.alive = false;
            b.visual.root.visible = false;
            if (bots.every(x => !x.alive)) endMatch(true);
          }
        }
      });
      updateHUD();
    }

    // 6. Contextual Proximity (Vehicles, Ground Loot, Airdrop)
    nearbyVehicle = null;
    if (!activeVehicle) {
      for (const v of vehicles) {
        if (Math.hypot(v.x - player.x, v.z - player.z) < 4.8) { nearbyVehicle = v; break; }
      }
    }
    btnDrive.style.display = (activeVehicle || nearbyVehicle) ? 'inline-block' : 'none';

    nearbyLoot = null;
    for (let i = 0; i < lootObjects.length; i++) {
      const l = lootObjects[i];
      if (!l.active) continue;
      if (l.type !== 'mushroom') l.mesh.rotation.y += dt * 1.8;
      const d = Math.hypot(l.x - player.x, l.z - player.z);
      if (d < 2.2) {
        // Auto-pickup essentials
        if (l.type === 'medkit') {
          l.active = false; scene.remove(l.mesh); player.medkits++;
          SoundHooks.onLoot(); showFeed('+1 MEDKIT'); updateHUD();
        } else if (l.type === 'ammo') {
          l.active = false; scene.remove(l.mesh); player.slots[0].reserve += 30; player.glooWalls++;
          SoundHooks.onLoot(); showFeed('+30 AMMO & +1 GLOO WALL'); updateHUD();
        } else if (l.type === 'mushroom') {
          l.active = false; scene.remove(l.mesh); player.ep = Math.min(player.maxEp, player.ep + 60);
          SoundHooks.onLoot(); showFeed('MUSHROOM EATEN (+60 EP)'); updateHUD();
        } else if (l.type === 'armor') {
          l.active = false; scene.remove(l.mesh);
          player.helmetLv = Math.max(player.helmetLv, l.level || 2);
          player.vestLv = Math.max(player.vestLv, l.level || 2);
          SoundHooks.onLoot(); showFeed(`ARMOR UPGRADED TO LV.${player.vestLv}`); updateHUD();
        } else if (!nearbyLoot) {
          nearbyLoot = l;
        }
      }
    }

    // Airdrop Update & Red Smoke
    if (airdrop) {
      const agy = getTerrainHeight(airdrop.x, airdrop.z);
      if (!airdrop.landed) {
        airdrop.y -= 14 * dt;
        if (airdrop.y <= agy + 0.85) {
          airdrop.y = agy + 0.85;
          airdrop.landed = true;
          airdrop.chute.visible = false;
        }
        airdrop.mesh.position.y = airdrop.y;
      } else if (!airdrop.looted) {
        airdrop.smokeTimer += dt;
        if (airdrop.smokeTimer > 0.16) {
          airdrop.smokeTimer = 0;
          spawnParticle(
            new THREE.Vector3(airdrop.x, airdrop.y + 1.2, airdrop.z),
            new THREE.Vector3((Math.random() - 0.5) * 0.8, 5.5, (Math.random() - 0.5) * 0.8),
            0xef4444, 0.55, 1.4
          );
        }
        if (Math.hypot(airdrop.x - player.x, airdrop.z - player.z) < 3.5) {
          nearbyLoot = 'AIRDROP';
        }
      }
    }

    if (nearbyLoot === 'AIRDROP') {
      btnLoot.textContent = 'LOOT AIRDROP';
      btnLoot.style.display = 'inline-block';
    } else if (nearbyLoot) {
      btnLoot.textContent = nearbyLoot.type === 'weapon' ? `EQUIP ${WEAPONS[nearbyLoot.weaponId].name}` : 'LOOT DEATH BOX';
      btnLoot.style.display = 'inline-block';
    } else {
      btnLoot.style.display = 'none';
    }

    // 7. Grenades Physics
    for (let i = grenades.length - 1; i >= 0; i--) {
      const gr = grenades[i];
      gr.fuse -= dt;
      gr.vel.y -= 22 * dt;
      gr.mesh.position.addScaledVector(gr.vel, dt);
      const gy = getTerrainHeight(gr.mesh.position.x, gr.mesh.position.z) + 0.22;
      if (gr.mesh.position.y < gy) {
        gr.mesh.position.y = gy;
        gr.vel.y *= -0.45;
        gr.vel.x *= 0.7;
        gr.vel.z *= 0.7;
      }
      if (gr.fuse <= 0) {
        explodeGrenade(gr.mesh.position);
        scene.remove(gr.mesh);
        grenades.splice(i, 1);
      }
    }

    // 8. Smart AI Bots (20 Bots)
    for (let i = 0; i < bots.length; i++) {
      const b = bots[i];
      if (!b.alive) continue;

      const dPlayer = Math.hypot(player.x - b.x, player.z - b.z);
      const dCenter = Math.hypot(b.x, b.z);

      let tx = b.targetX, tz = b.targetZ;
      if (dCenter > zoneRadius - 10) {
        tx = 0; tz = 0;
      } else if (dPlayer < 55) {
        tx = player.x; tz = player.z;
      } else if (Math.hypot(b.targetX - b.x, b.targetZ - b.z) < 5) {
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.random() * Math.max(12, zoneRadius - 16);
        b.targetX = Math.cos(ang) * rad;
        b.targetZ = Math.sin(ang) * rad;
      }

      const dx = tx - b.x, dz = tz - b.z;
      const dist = Math.hypot(dx, dz) || 1;
      b.visual.root.rotation.y = Math.atan2(-dx, -dz);

      if (dPlayer > 15 || dCenter > zoneRadius - 10) {
        b.x += (dx / dist) * 6.4 * dt;
        b.z += (dz / dist) * 6.4 * dt;
        b.walkPhase += dt * 8.5;
        b.visual.legL.rotation.x = Math.sin(b.walkPhase) * 0.55;
        b.visual.legR.rotation.x = -Math.sin(b.walkPhase) * 0.55;
      }

      resolveWallCollision(b);
      const bgy = getTerrainHeight(b.x, b.z);
      b.visual.root.position.set(b.x, bgy, b.z);

      // Bot Combat (Line-of-Sight Checked against Walls & Gloo Walls)
      b.fireTimer -= dt;
      if (dPlayer < 50 && b.fireTimer <= 0) {
        b.fireTimer = 1.1 + Math.random() * 1.1;
        const origin = new THREE.Vector3(b.x, bgy + 1.45, b.z);
        const target = new THREE.Vector3(player.x, player.y + 1.35, player.z);
        const dir = target.clone().sub(origin).normalize();
        raycaster.set(origin, dir);
        raycaster.far = dPlayer;
        const obs = raycaster.intersectObjects(shootObstacles, false);
        const blocked = obs.length > 0 && obs[0].distance < dPlayer - 0.5;
        if (!blocked) {
          spawnTracer(origin, target, 0xf87171);
          if (Math.random() < 0.42) damagePlayer(9 + Math.floor(Math.random() * 6));
        }
      }
    }

    // 9. Update Tracers & Particles
    for (let i = tracers.length - 1; i >= 0; i--) {
      tracers[i].life -= dt;
      if (tracers[i].life <= 0) {
        scene.remove(tracers[i].line);
        tracers[i].line.geometry.dispose();
        tracers.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        particles.splice(i, 1);
      }
    }

    drawMinimap();
    renderer.render(scene, camera);
  }

  /* =========================================================================
     BOOT SEQUENCE (S FIRE INTRO SPLASH -> WHITE GLASS LOBBY)
     ========================================================================= */
  applyGraphicsSettings();
  requestAnimationFrame(animate);

  let loadPct = 0;
  const barFill = document.getElementById('splash-bar-fill');
  const statusEl = document.getElementById('splash-status');
  const loadSteps = [
    'GENERATING HD TERRAIN & GRASS...',
    'BUILDING ENTERABLE BERMUDA HOUSES...',
    'LOADING 3D WEAPONS & VEHICLES...',
    'READY TO DEPLOY — FREE s MAX'
  ];

  const bootTimer = setInterval(() => {
    loadPct += 12 + Math.random() * 14;
    if (loadPct >= 100) {
      loadPct = 100;
      clearInterval(bootTimer);
      barFill.style.width = '100%';
      statusEl.textContent = loadSteps[3];
      setTimeout(() => {
        elSplash.style.opacity = '0';
        enterLobby();
        setTimeout(() => { elSplash.style.display = 'none'; }, 600);
      }, 450);
    } else {
      barFill.style.width = `${Math.floor(loadPct)}%`;
      const idx = Math.min(2, Math.floor(loadPct / 34));
      statusEl.textContent = loadSteps[idx];
    }
  }, 240);

})();
