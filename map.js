/* =========================================================================
   XSHOOT — BHARAT • BERMUDA ULTRA HD MAP (map.js)
   Pure Free Fire Bermuda Ultra/Vibrant Environment + Indian Tactical Locations!
   Zero Blocky Monuments • 100% Zero Black Textures • Enterable 1F/2F Houses,
   Walkable Watchtowers, Open Hangars, Climbable Containers, Scenic River
   Bridges, Rolling Shimla Peak Hills, Goa Beach Coast & 60 FPS Instancing!
   ========================================================================= */
(() => {
  'use strict';

  const MAP_HALF    = 300;
  const BASE_LAND_Y = 0.6;
  const WATER_LEVEL = -1.6;

  window.XSHOOT_MAP = {
    id: 'bharat_bermuda_hd',
    name: 'BHARAT • BERMUDA',
    MAP_HALF,
    BASE_LAND_Y,
    WATER_LEVEL,

    build(ctx) {
      const { THREE, scene, isLowEndDevice, bumpMaterials } = ctx;

      // Expand skyDome cleanly around the entire 600x600m tropical island & ocean
      scene.traverse(obj => {
        if (obj.isMesh && obj.geometry && obj.geometry.type === 'SphereGeometry' && obj.material && obj.material.side === THREE.BackSide) {
          obj.scale.setScalar(1.55);
        }
      });

      // Subtle warm sun halo disc high in the sky for Free Fire Ultra daylight vibe
      const sunHaloTex = (() => {
        const c = document.createElement('canvas');
        c.width = 128; c.height = 128;
        const g = c.getContext('2d');
        const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
        gr.addColorStop(0.0, 'rgba(255,253,235,0.95)');
        gr.addColorStop(0.28, 'rgba(255,244,196,0.55)');
        gr.addColorStop(0.65, 'rgba(255,230,150,0.16)');
        gr.addColorStop(1.0, 'rgba(255,230,150,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
        const t = new THREE.CanvasTexture(c);
        t.encoding = THREE.sRGBEncoding;
        return t;
      })();
      const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunHaloTex, transparent: true, depthWrite: false, fog: false }));
      sunSprite.position.set(220, 290, 165);
      sunSprite.scale.set(115, 115, 1);
      scene.add(sunSprite);

      /* =======================================================================
         1. VIBRANT FREE FIRE BERMUDA ULTRA PROCEDURAL HD TEXTURES (ZERO BLACK!)
            Deterministic seeded detail + baked-in AO & crisp sRGB contrast
         ======================================================================= */
      const TEX_SIZE = isLowEndDevice ? 256 : 512;

      function makeCanvasTex(w, h, drawFn, rx = 1, ry = 1) {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const g = c.getContext('2d');
        drawFn(g, w, h);
        const t = new THREE.CanvasTexture(c);
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(rx, ry);
        t.encoding = THREE.sRGBEncoding;
        t.anisotropy = isLowEndDevice ? 2 : 4;
        return t;
      }

      // 1. Lush Vibrant Bermuda Grass (Rich sunny emerald, warm dirt patches & grass blades)
      const texGrass = makeCanvasTex(TEX_SIZE, TEX_SIZE, (g, w, h) => {
        g.fillStyle = '#5f9a35';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 120; i++) {
          const x = (i * 97 + 19) % w;
          const y = (i * 151 + 43) % h;
          const rad = (14 + (i % 28)) * (w / 256);
          const gr = g.createRadialGradient(x, y, 2, x, y, rad);
          if (i % 6 === 0) {
            gr.addColorStop(0, 'rgba(176, 152, 92, 0.34)'); // sun-baked soil patch
          } else if (i % 2 === 0) {
            gr.addColorStop(0, 'rgba(126, 184, 58, 0.36)'); // sunlit clover highlight
          } else {
            gr.addColorStop(0, 'rgba(48, 96, 28, 0.32)');   // lush shaded turf
          }
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gr;
          g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
        }
        const blades = isLowEndDevice ? 1400 : 3200;
        for (let i = 0; i < blades; i++) {
          const bx = (i * 73 + (i % 17) * 11) % w;
          const by = (i * 139 + (i % 13) * 7) % h;
          g.fillStyle = i % 3 === 0 ? 'rgba(164, 212, 78, 0.44)' : (i % 3 === 1 ? 'rgba(44, 86, 24, 0.38)' : 'rgba(112, 168, 52, 0.35)');
          g.fillRect(bx, by, 2, 5);
        }
      }, 36, 36);

      // 2. Crisp Free Fire Asphalt Highway (Clean dark slate, tire tracks, bright lane markings)
      const texRoad = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#3b424c'; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(20,24,30,0.24)';
        g.fillRect(w * 0.20, 0, 18, h);
        g.fillRect(w * 0.72, 0, 18, h);
        for (let i = 0; i < 2200; i++) {
          const v = 50 + ((i * 29) % 26);
          g.fillStyle = `rgba(${v},${v + 3},${v + 6},0.55)`;
          g.fillRect((i * 83) % w, (i * 131) % h, 2, 2);
        }
        // Clean raised concrete curb shoulders
        g.fillStyle = '#9aa4b2'; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
        g.fillStyle = '#e2e8f0'; g.fillRect(14, 0, 4, h); g.fillRect(w - 18, 0, 4, h);
        // Dashed warm yellow centerline
        g.fillStyle = '#facc15';
        for (let y = 10; y < h; y += 52) g.fillRect(w / 2 - 3, y, 6, 28);
      }, 1, 18);

      // 3. Bermuda House Wall Factory (Clean stucco + stone plinth + crisp shutters/plaster lines)
      function makeBermudaWallTex(baseHex, trimHex, plinthHex) {
        return makeCanvasTex(256, 256, (g, w, h) => {
          g.fillStyle = baseHex; g.fillRect(0, 0, w, h);
          // Subtle sunlit plaster texture
          for (let i = 0; i < 1100; i++) {
            g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(60,48,36,0.08)';
            g.fillRect((i * 59) % w, (i * 107) % h, 3, 2);
          }
          // Subtle horizontal stucco/brick relief lines
          g.fillStyle = 'rgba(70,58,44,0.11)';
          for (let y = 0; y < h - 56; y += 22) g.fillRect(0, y, w, 1.5);
          // Top trim molding under roof eaves
          g.fillStyle = trimHex; g.fillRect(0, 0, w, 14);
          g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, 14, w, 4);
          // Bottom stone/concrete foundation wainscot (baked AO look!)
          g.fillStyle = plinthHex; g.fillRect(0, h - 54, w, 54);
          g.fillStyle = trimHex; g.fillRect(0, h - 58, w, 5);
          g.strokeStyle = 'rgba(30,41,59,0.22)'; g.lineWidth = 2;
          for (let x = 0; x < w; x += 42) {
            g.strokeRect(x, h - 54, 42, 27);
            g.strokeRect((x + 21) % w, h - 27, 42, 27);
          }
        }, 2, 1);
      }

      const texWallCream  = makeBermudaWallTex('#efe3c8', '#d4c09a', '#8c8376');
      const texWallMint   = makeBermudaWallTex('#d6eadc', '#9fc2aa', '#758279');
      const texWallPeach  = makeBermudaWallTex('#f0cfb4', '#d4a37d', '#8a7a6e');
      const texWallYellow = makeBermudaWallTex('#f2df9f', '#d4b762', '#877f6c');

      // 4. Terracotta Clay Roof Tiles (Iconic Free Fire Bermuda orange-red tiled roofs!)
      const texClayRoof = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#c44d28'; g.fillRect(0, 0, w, h);
        const rh = 24, rw = 32;
        for (let r = 0; r < h / rh; r++) {
          const off = (r % 2) * (rw / 2);
          for (let c = -1; c <= w / rw; c++) {
            const x = c * rw + off, y = r * rh;
            const gr = g.createLinearGradient(x, y, x, y + rh);
            gr.addColorStop(0, '#de6438');
            gr.addColorStop(0.75, '#b84320');
            gr.addColorStop(1, '#7d2911');
            g.fillStyle = gr;
            g.fillRect(x + 1, y + 1, rw - 2, rh - 2);
          }
        }
      }, 3, 3);

      // 5. Blue-Slate Metal Roof (Factory / Hangars / Coastal Sheds)
      const texMetalRoof = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#475569'; g.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 16) {
          g.fillStyle = '#64748b'; g.fillRect(x, 0, 7, h);
          g.fillStyle = '#334155'; g.fillRect(x + 11, 0, 4, h);
        }
        for (let y = 0; y < h; y += 64) {
          g.fillStyle = 'rgba(15,23,42,0.32)'; g.fillRect(0, y, w, 3);
        }
      }, 3, 3);

      // 6. Clean Concrete / Plaza Paving / Bridge Deck
      const texConcrete = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#cbd2da'; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(71,85,105,0.20)'; g.lineWidth = 2;
        for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
        for (let i = 0; i < 1200; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(51,65,85,0.10)';
          g.fillRect((i * 47) % w, (i * 89) % h, 2, 2);
        }
      }, 4, 4);

      const texTileFloor = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#e8dfd0'; g.fillRect(0, 0, w, h);
        const s = 32;
        for (let r = 0; r < h / s; r++) {
          for (let c = 0; c < w / s; c++) {
            g.fillStyle = (r + c) % 2 === 0 ? '#efe8da' : '#dcd2bf';
            g.fillRect(c * s + 1, r * s + 1, s - 2, s - 2);
          }
        }
      }, 3, 3);

      // 7. Warm Timber Wood Planks (Watchtowers, Pier, Crates, Fences)
      const texWood = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#a4723e'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 22) {
          g.fillStyle = y % 44 === 0 ? '#b68249' : '#966534';
          g.fillRect(0, y, w, 20);
          g.fillStyle = 'rgba(42,24,8,0.42)'; g.fillRect(0, y + 20, w, 2);
        }
        for (let i = 0; i < 600; i++) {
          g.fillStyle = 'rgba(255,235,205,0.10)';
          g.fillRect((i * 41) % w, (i * 97) % h, 18, 1);
        }
      }, 2, 2);

      const texCrate = makeCanvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#b47d44'; g.fillRect(0, 0, w, h);
        for (let y = 16; y < h - 16; y += 16) {
          g.fillStyle = 'rgba(55,30,10,0.34)'; g.fillRect(14, y, w - 28, 2);
        }
        g.strokeStyle = '#784c22'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
        g.strokeStyle = '#925e2c'; g.lineWidth = 8;
        g.beginPath(); g.moveTo(14, 14); g.lineTo(w - 14, h - 14); g.stroke();
      }, 1, 1);

      // 8. Ribbed Shipping Container Texture (White base -> crisp tint via InstancedMesh color!)
      const texContainer = makeCanvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#f1f5f9'; g.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 8) {
          g.fillStyle = 'rgba(15,23,42,0.22)'; g.fillRect(x, 0, 3, h);
          g.fillStyle = 'rgba(255,255,255,0.26)'; g.fillRect(x + 3, 0, 2, h);
        }
        g.strokeStyle = 'rgba(15,23,42,0.42)'; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, h - 4);
      }, 2, 1);

      // 9. Factory Corrugated Steel Wall
      const texFactoryWall = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#94a3b8'; g.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 12) {
          g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x, 0, 4, h);
          g.fillStyle = 'rgba(30,41,59,0.18)'; g.fillRect(x + 8, 0, 3, h);
        }
        // Industrial hazard stripe + dark concrete base
        g.fillStyle = '#475569'; g.fillRect(0, h - 54, w, 54);
        g.fillStyle = '#f59e0b'; g.fillRect(0, h - 62, w, 8);
      }, 2, 1);

      // 10. Golden Goa Beach Sand + Bright Tropical Ocean Water
      const texSand = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#ead5a6'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 14) {
          g.fillStyle = 'rgba(196,166,112,0.16)'; g.fillRect(0, y, w, 4);
        }
        for (let i = 0; i < 1800; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(255,250,235,0.40)' : 'rgba(170,138,88,0.24)';
          g.fillRect((i * 61) % w, (i * 113) % h, 2, 2);
        }
      }, 12, 24);

      const texOcean = makeCanvasTex(256, 256, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#0284c7');
        gr.addColorStop(0.5, '#0ea5e9');
        gr.addColorStop(1, '#0284c7');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 170; i++) {
          g.fillStyle = i % 3 === 0 ? 'rgba(224,242,254,0.34)' : 'rgba(56,189,248,0.36)';
          g.fillRect((i * 53) % w, (i * 89) % h, 24 + (i % 38), 3);
        }
      }, 28, 28);

      const texRock = makeCanvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#7c828a'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) {
          g.fillStyle = i % 3 === 0 ? 'rgba(82,118,52,0.28)' : (i % 2 === 0 ? 'rgba(165,172,180,0.25)' : 'rgba(48,54,62,0.28)');
          g.beginPath(); g.arc((i * 37) % w, (i * 71) % h, 8 + (i % 16), 0, Math.PI * 2); g.fill();
        }
      }, 1, 1);

      const texCrosswalk = makeCanvasTex(128, 128, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = 'rgba(248,250,252,0.90)';
        for (let i = 20; i < w - 20; i += 14) {
          g.fillRect(i, 2, 7, 14);
          g.fillRect(i, h - 16, 7, 14);
          g.fillRect(2, i, 14, 7);
          g.fillRect(w - 16, i, 14, 7);
        }
      }, 1, 1);

      /* =======================================================================
         2. SHARED WORLD ARRAYS & INDIAN TACTICAL ZONES
         ======================================================================= */
      const wallColliders   = [];
      const shootObstacles  = [];
      const cameraObstacles = [];
      const platforms       = [];
      const jumpTires       = [];
      const vendingMachines = [];
      const ziplines        = [];
      const mapStructures   = [];

      window.cityColliders = [];
      window.roadWaypoints = [];

      const MAP_ZONES = {
        grand: {
          id: 'grand', name: 'BHARAT • BERMUDA', tag: 'BIG MAP', isBig: true,
          cx: 0, cz: 0, zoneR: 245, spawnRMin: 40, spawnRMax: 165,
          lobbyPos: [0, 34], lobbyYaw: 0.14,
          desc: 'Full Tropical Island • Shimla Peak, Delhi Square, Goa Coast, Kolkata Mill & Mumbai Docks'
        },
        delhi: {
          id: 'delhi', name: 'DELHI SQUARE', tag: 'SMALL MAP', isBig: false,
          cx: 0, cz: 0, zoneR: 68, spawnRMin: 22, spawnRMax: 44,
          lobbyPos: [0, 34], lobbyYaw: 0.14,
          desc: 'Central Town Crossroads • Open 2F Houses, Courtyard Cover & Watchtowers'
        },
        shimla: {
          id: 'shimla', name: 'SHIMLA PEAK', tag: 'SMALL MAP', isBig: false,
          cx: 0, cz: -158, zoneR: 70, spawnRMin: 22, spawnRMax: 45,
          lobbyPos: [0, -124], lobbyYaw: 0.14,
          desc: 'High-Ground Hilltop • 2-Story Peak Mansion, Pine Woods, Boulders & Ziplines'
        },
        goa: {
          id: 'goa', name: 'GOA COAST', tag: 'SMALL MAP', isBig: false,
          cx: -155, cz: 15, zoneR: 66, spawnRMin: 20, spawnRMax: 42,
          lobbyPos: [-136, 46], lobbyYaw: 0.18,
          desc: 'Golden Beach & Coastal Village • Palm Groves, Tropical Houses & Wooden Pier'
        },
        kolkata: {
          id: 'kolkata', name: 'KOLKATA MILL', tag: 'SMALL MAP', isBig: false,
          cx: 165, cz: 10, zoneR: 70, spawnRMin: 22, spawnRMax: 44,
          lobbyPos: [152, 46], lobbyYaw: 0.16,
          desc: 'River Bridges, Walkable Steel Factory Warehouse & Village Compound'
        },
        mumbai: {
          id: 'mumbai', name: 'MUMBAI DOCKS', tag: 'SMALL MAP', isBig: false,
          cx: 15, cz: 180, zoneR: 72, spawnRMin: 24, spawnRMax: 46,
          lobbyPos: [0, 144], lobbyYaw: 0.14,
          desc: 'Shipyard Container Yard, Open Walk-Through Hangars & Port Gantry Cranes'
        }
      };

      const MODE_ALLOWED_MAPS = {
        br:       ['grand', 'delhi', 'shimla', 'goa', 'kolkata', 'mumbai'],
        clash:    ['delhi', 'shimla', 'goa', 'kolkata', 'mumbai'],
        training: ['delhi', 'shimla', 'goa', 'kolkata', 'mumbai', 'grand']
      };

      // Clean Indian Tactical Map Locations (Shown on Minimap, Fullmap & Plane Drop!)
      const INDIA_LOCATIONS = [
        { name: 'Delhi Square',   x: 0,    z: 0,    major: true  },
        { name: 'Shimla Peak',    x: 0,    z: -162, major: true  },
        { name: 'Goa Coast',      x: -162, z: 15,   major: true  },
        { name: 'Kolkata Mill',   x: 168,  z: 10,   major: true  },
        { name: 'Mumbai Docks',   x: 15,   z: 185,  major: true  },
        { name: 'Jaipur Ridge',   x: -115, z: -135, major: false },
        { name: 'Pune Hangar',    x: -60,  z: 182,  major: false },
        { name: 'Kerala Pier',    x: -222, z: 15,   major: false }
      ];

      // Loot spawn anchor sites inside enterable houses & key plazas
      const HOUSE_SITES = [
        { x: -34,  z: -30,  w: 10, d: 9 },
        { x: 34,   z: -30,  w: 10, d: 9 },
        { x: -34,  z: 34,   w: 10, d: 9 },
        { x: 34,   z: 34,   w: 10, d: 9 },
        { x: 0,    z: -164, w: 12, d: 10 },
        { x: -38,  z: -152, w: 10, d: 9 },
        { x: 38,   z: -152, w: 10, d: 9 },
        { x: -150, z: -24,  w: 10, d: 9 },
        { x: -150, z: 16,   w: 10, d: 9 },
        { x: 168,  z: -28,  w: 14, d: 12 },
        { x: 148,  z: 22,   w: 10, d: 9 },
        { x: 186,  z: 22,   w: 10, d: 9 },
        { x: -56,  z: 182,  w: 14, d: 12 },
        { x: 84,   z: 182,  w: 14, d: 12 }
      ];

      function smoothstep(e0, e1, v) {
        const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
        return t * t * (3 - 2 * t);
      }

      /* =======================================================================
         3. SMOOTH ROLLING ISLAND TERRAIN HEIGHT & MULTI-LEVEL SUPPORT
         ======================================================================= */
      const RIVER_X = 112;
      const RIVER_BRIDGES_Z = [0, 88];

      function getTerrainHeight(x, z) {
        let y = BASE_LAND_Y;

        // 1. Shimla Peak (North Hilltop Plateau — smooth climbable Bermuda Peak!)
        if (z < -72) {
          const zRise = smoothstep(-72, -142, z);
          const xFade = 1 - smoothstep(145, 225, Math.abs(x));
          const northDrop = 1 - smoothstep(-225, -268, z);
          const ridgeUndulation = (Math.sin(x * 0.022) * 0.5 + 0.5) * 2.2;
          // Flat buildable hilltop plateau around (0, -162) so houses sit evenly
          const peakDist = Math.hypot(x, z + 160);
          const plateauFactor = 1 - smoothstep(32, 68, peakDist);
          const hillH = (12.0 + ridgeUndulation * (1 - plateauFactor * 0.85)) * zRise * xFade * northDrop;
          y += hillH;
        }

        // Gentle scenic rolling hills on Far NW (Jaipur Ridge) & Far NE
        const nwDist = Math.hypot(x + 128, z + 132);
        if (nwDist < 72) y += (1 - smoothstep(18, 72, nwDist)) * 6.5;
        const neDist = Math.hypot(x - 165, z + 130);
        if (neDist < 68) y += (1 - smoothstep(16, 68, neDist)) * 5.2;

        // 2. Scenic Blue River Channel at x = 112 (between Delhi Square & Kolkata Mill)
        if (z > -130 && z < 155) {
          const dRiv = Math.abs(x - RIVER_X);
          if (dRiv < 18) {
            let onBridge = false;
            for (let i = 0; i < RIVER_BRIDGES_Z.length; i++) {
              if (Math.abs(z - RIVER_BRIDGES_Z[i]) < 7.8) { onBridge = true; break; }
            }
            if (!onBridge) {
              const trench = 1 - smoothstep(9.5, 17.5, dRiv);
              const zFade = smoothstep(-130, -108, z) * (1 - smoothstep(132, 155, z));
              y -= 3.6 * trench * zFade;
            }
          }
        }

        // 3. Goa Coast Western Golden Beach Slope down to Sea
        if (x < -168) {
          const wSlope = smoothstep(-168, -214, x);
          y = y * (1 - wSlope) + (WATER_LEVEL - 0.75) * wSlope;
        }

        // 4. Outer Island Coastlines (East, North, South Ocean Drop)
        if (x > 224) {
          const eSlope = smoothstep(224, 266, x);
          y = y * (1 - eSlope) + (WATER_LEVEL - 0.9) * eSlope;
        }
        if (z < -232) {
          const nSlope = smoothstep(-232, -274, z);
          y = y * (1 - nSlope) + (WATER_LEVEL - 0.9) * nSlope;
        }
        if (z > 236) {
          const sSlope = smoothstep(236, 272, z);
          y = y * (1 - sSlope) + (WATER_LEVEL - 1.0) * sSlope;
        }

        return y;
      }

      function getSupportHeight(x, z, currentY) {
        let h = getTerrainHeight(x, z);
        for (let i = 0; i < platforms.length; i++) {
          const p = platforms[i];
          if (x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ) {
            let py = p.y;
            if (p.rampZ) {
              const t = Math.max(0, Math.min(1, (z - p.minZ) / Math.max(0.01, p.maxZ - p.minZ)));
              py = p.y0 + (p.y1 - p.y0) * t;
            } else if (p.rampX) {
              const t = Math.max(0, Math.min(1, (x - p.minX) / Math.max(0.01, p.maxX - p.minX)));
              py = p.y0 + (p.y1 - p.y0) * t;
            }
            if (currentY >= py - 1.45 && py > h) h = py;
          }
        }
        return h;
      }

      /* =======================================================================
         4. MATERIALS, COLLIDERS & FREE FIRE BERMUDA BUILDING ARCHITECTURES
         ======================================================================= */
      function regBump(mat, scale) {
        if (bumpMaterials && mat && mat.bumpMap) bumpMaterials.push({ mat, scale });
        return mat;
      }

      const matGrass       = regBump(new THREE.MeshStandardMaterial({ map: texGrass, bumpMap: texGrass, bumpScale: 0.08, roughness: 0.92 }), 0.08);
      const matRoad        = new THREE.MeshStandardMaterial({ map: texRoad, roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const matCrosswalk   = new THREE.MeshStandardMaterial({ map: texCrosswalk, transparent: true, alphaTest: 0.2, depthWrite: false, roughness: 0.84, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      const matConcrete    = new THREE.MeshStandardMaterial({ map: texConcrete, roughness: 0.85 });
      const matTileFloor   = new THREE.MeshStandardMaterial({ map: texTileFloor, roughness: 0.72 });
      const matWallCream   = new THREE.MeshStandardMaterial({ map: texWallCream, roughness: 0.80 });
      const matWallMint    = new THREE.MeshStandardMaterial({ map: texWallMint, roughness: 0.80 });
      const matWallPeach   = new THREE.MeshStandardMaterial({ map: texWallPeach, roughness: 0.80 });
      const matWallYellow  = new THREE.MeshStandardMaterial({ map: texWallYellow, roughness: 0.80 });
      const matClayRoof    = new THREE.MeshStandardMaterial({ map: texClayRoof, roughness: 0.78 });
      const matMetalRoof   = new THREE.MeshStandardMaterial({ map: texMetalRoof, roughness: 0.56, metalness: 0.34 });
      const matFactoryWall = new THREE.MeshStandardMaterial({ map: texFactoryWall, roughness: 0.64, metalness: 0.26 });
      const matWood        = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.84 });
      const matCrate       = new THREE.MeshStandardMaterial({ map: texCrate, roughness: 0.84 });
      const matContainer   = new THREE.MeshStandardMaterial({ map: texContainer, roughness: 0.55, metalness: 0.30 });
      const matDarkMetal   = new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.42, metalness: 0.62 });
      const matWhiteTrim   = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
      const matRedMetal    = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.32 });
      const matYellowTrim  = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.46, metalness: 0.24 });
      const matShutter     = new THREE.MeshStandardMaterial({ color: 0x3b6c5a, roughness: 0.72 });
      const matSand        = new THREE.MeshStandardMaterial({ map: texSand, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      const matOcean       = new THREE.MeshStandardMaterial({ map: texOcean, roughness: 0.16, metalness: 0.28, envMapIntensity: 1.25 });
      const matShallow     = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.42, depthWrite: false });
      const matRock        = new THREE.MeshStandardMaterial({ map: texRock, roughness: 0.92 });
      const matHedge       = new THREE.MeshStandardMaterial({ color: 0x3b7d2c, roughness: 0.88 });

      function registerBoxCollider(x, y, z, w, h, d, rotY = 0) {
        const c = Math.abs(Math.cos(rotY)), s = Math.abs(Math.sin(rotY));
        const ew = w * c + d * s;
        const ed = w * s + d * c;
        const hw = ew / 2, hh = h / 2, hd = ed / 2;
        wallColliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd, maxY: y + hh });
        window.cityColliders.push(new THREE.Box3(
          new THREE.Vector3(x - hw, y - hh, z - hd),
          new THREE.Vector3(x + hw, y + hh, z + hd)
        ));
      }

      function addSolidBox(x, y, z, w, h, d, mat, cast = false, collide = true, mapCol = null) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        m.castShadow = cast && !isLowEndDevice;
        m.receiveShadow = true;
        scene.add(m);
        shootObstacles.push(m);
        cameraObstacles.push(m);
        if (collide) registerBoxCollider(x, y, z, w, h, d, 0);
        if (mapCol) mapStructures.push({ x, z, w, d, color: mapCol });
        return m;
      }

      function addRamp(cx, cz, w, d, yLow, yHigh, highDir, mat) {
        const rise = yHigh - yLow;
        const isZ = (highDir === 'north' || highDir === 'south');
        const run = isZ ? d : w;
        const len = Math.hypot(run, rise);
        const ang = Math.atan2(rise, run);
        const geo = isZ ? new THREE.BoxGeometry(w, 0.42, len) : new THREE.BoxGeometry(len, 0.42, d);
        const m = new THREE.Mesh(geo, mat);
        m.position.set(cx, (yLow + yHigh) / 2 - 0.20, cz);
        if (highDir === 'north') m.rotation.x = ang;
        else if (highDir === 'south') m.rotation.x = -ang;
        else if (highDir === 'west') m.rotation.z = -ang;
        else if (highDir === 'east') m.rotation.z = ang;
        m.receiveShadow = true;
        scene.add(m);
        shootObstacles.push(m);

        if (isZ) {
          platforms.push({
            minX: cx - w / 2 - 0.25, maxX: cx + w / 2 + 0.25,
            minZ: cz - d / 2 - 0.40, maxZ: cz + d / 2 + 0.40,
            rampZ: true,
            y0: highDir === 'north' ? yHigh : yLow,
            y1: highDir === 'north' ? yLow : yHigh
          });
        } else {
          platforms.push({
            minX: cx - w / 2 - 0.40, maxX: cx + w / 2 + 0.40,
            minZ: cz - d / 2 - 0.25, maxZ: cz + d / 2 + 0.25,
            rampX: true,
            y0: highDir === 'west' ? yHigh : yLow,
            y1: highDir === 'west' ? yLow : yHigh
          });
        }
      }

      // Compute clean foundation height across a building footprint so houses NEVER float on slopes!
      function sampleGroundHeight(cx, cz, hw, hd) {
        const c = getTerrainHeight(cx, cz);
        const p1 = getTerrainHeight(cx - hw, cz - hd);
        const p2 = getTerrainHeight(cx + hw, cz - hd);
        const p3 = getTerrainHeight(cx - hw, cz + hd);
        const p4 = getTerrainHeight(cx + hw, cz + hd);
        return Math.max(c, (p1 + p2 + p3 + p4) * 0.25);
      }

      // ICONIC FREE FIRE BERMUDA ENTERABLE HOUSE (1F & 2F with Open Doors, Windows, Shutters, Stairs & Terracotta Roof!)
      function addBermudaHouse(cx, cz, w = 11.8, d = 9.8, twoStory = false, wallMat = matWallCream, roofMat = matClayRoof) {
        const gy = sampleGroundHeight(cx, cz, w * 0.45, d * 0.45);
        const h1 = 4.1, t = 0.52;
        const doorW = 3.0, winW = 2.6;

        // Deep stone foundation plinth so slopes never leave ugly gaps under walls
        addSolidBox(cx, gy - 1.15, cz, w + 0.6, 2.75, d + 0.6, matConcrete, false, false);
        const floorY = gy + 0.24;
        const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.08, d - 0.2), matTileFloor);
        floorMesh.position.set(cx, floorY, cz);
        floorMesh.receiveShadow = true;
        scene.add(floorMesh);
        platforms.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, y: floorY + 0.04 });
        mapStructures.push({ x: cx, z: cz, w, d, color: twoStory ? '#e07a5f' : '#e9d8b4' });

        // Front (+Z) & Back (-Z) walls with wide open run-through doorways
        const sideW = (w - doorW) / 2;
        [-1, 1].forEach(sz => {
          const wz = cz + sz * (d / 2);
          addSolidBox(cx - w / 2 + sideW / 2, floorY + h1 / 2, wz, sideW, h1, t, wallMat, true, true);
          addSolidBox(cx + w / 2 - sideW / 2, floorY + h1 / 2, wz, sideW, h1, t, wallMat, true, true);
          addSolidBox(cx, floorY + h1 - 0.55, wz, doorW, 1.1, t, wallMat, false, false);
          // Crisp wooden doorway header beam
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.5, 0.22, t + 0.16), matWood);
          lintel.position.set(cx, floorY + h1 - 1.05, wz);
          scene.add(lintel);
        });

        // Left (-X) & Right (+X) walls with Open Shooting Windows + Painted Wooden Shutters!
        const sideD = (d - winW) / 2;
        [-1, 1].forEach(sx => {
          const wx = cx + sx * (w / 2);
          addSolidBox(wx, floorY + h1 / 2, cz - d / 2 + sideD / 2, t, h1, sideD, wallMat, true, true);
          addSolidBox(wx, floorY + h1 / 2, cz + d / 2 - sideD / 2, t, h1, sideD, wallMat, true, true);
          // Waist-high shooting sill
          addSolidBox(wx, floorY + 0.55, cz, t, 1.1, winW, wallMat, false, true);
          addSolidBox(wx, floorY + h1 - 0.45, cz, t, 0.9, winW, wallMat, false, false);
          // Decorative wooden window shutters flanking each window
          [-1, 1].forEach(shDir => {
            const sh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.75, 0.58), matShutter);
            sh.position.set(wx + sx * (t * 0.55), floorY + 2.05, cz + shDir * (winW / 2 + 0.34));
            scene.add(sh);
          });
        });

        // Interior tactical cover crate
        cratePositions.push({ x: cx - w * 0.26, y: floorY + 0.62, z: cz - d * 0.16, s: 1.0 });
        registerBoxCollider(cx - w * 0.26, floorY + 0.62, cz - d * 0.16, 1.25, 1.25, 1.25, 0);

        const roofY = floorY + h1;
        if (twoStory) {
          // Walkable 2nd Floor Open Balcony + Sniper Parapet Walls + Shaded Penthouse Room!
          addSolidBox(cx, roofY + 0.20, cz, w + 0.6, 0.42, d + 0.6, matConcrete, true, false);
          const deckY = roofY + 0.42;
          platforms.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, y: deckY });

          // Waist-high rooftop cover parapets (leaving East ramp entry wide open!)
          addSolidBox(cx, deckY + 0.55, cz - d / 2, w, 1.1, 0.38, wallMat, false, false);
          addSolidBox(cx, deckY + 0.55, cz + d / 2, w, 1.1, 0.38, wallMat, false, false);
          addSolidBox(cx - w / 2, deckY + 0.55, cz, 0.38, 1.1, d, wallMat, false, false);

          // Upper open-front shelter room on West half of roof
          const ux = cx - w * 0.22, uz = cz - d * 0.12, uw = w * 0.44, ud = d * 0.58;
          addSolidBox(ux - uw / 2, deckY + 1.65, uz, 0.42, 3.3, ud, wallMat, true, false);
          addSolidBox(ux, deckY + 1.65, uz - ud / 2, uw, 3.3, 0.42, wallMat, true, false);
          addSolidBox(ux, deckY + 1.65, uz + ud / 2, uw, 3.3, 0.42, wallMat, true, false);
          // Pitched terracotta roof over upper shelter
          const uRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(uw, ud) * 0.78, 1.9, 4), roofMat);
          uRoof.rotation.y = Math.PI / 4;
          uRoof.position.set(ux, deckY + 4.2, uz);
          uRoof.castShadow = !isLowEndDevice;
          scene.add(uRoof);

          // Exterior Walkable Staircase Ramp on East side up to 2nd Floor!
          addRamp(cx + w / 2 + 1.45, cz, 2.5, d - 1.0, floorY, deckY, 'north', matWood);
          // Handrail on outer edge of ramp
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, d - 1.2), matWood);
          rail.position.set(cx + w / 2 + 2.65, (floorY + deckY) * 0.5 + 0.5, cz);
          scene.add(rail);
        } else {
          // Overhanging Sloped Bermuda Terracotta Roof (Walkable via Jump Tire!)
          addSolidBox(cx, roofY + 0.18, cz, w + 0.9, 0.34, d + 0.9, matWood, false, false);
          const pitchRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.74, 2.35, 4), roofMat);
          pitchRoof.rotation.y = Math.PI / 4;
          pitchRoof.position.set(cx, roofY + 1.52, cz);
          pitchRoof.castShadow = !isLowEndDevice;
          scene.add(pitchRoof);
          platforms.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, y: roofY + 0.36 });
        }
      }

      // CLASSIC FREE FIRE WOODEN SNIPER WATCHTOWER (Walkable Ramp + 3-Side Cover + Pitched Roof!)
      function addWatchtower(cx, cz) {
        const gy = getTerrainHeight(cx, cz);
        const topY = gy + 4.7;
        [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]].forEach(([ox, oz]) => {
          addSolidBox(cx + ox, gy + 2.35, cz + oz, 0.36, 5.2, 0.36, matWood, true, true);
        });
        addSolidBox(cx, topY - 0.18, cz, 5.1, 0.36, 5.1, matWood, true, false, '#b45309');
        platforms.push({ minX: cx - 2.65, maxX: cx + 2.65, minZ: cz - 2.65, maxZ: cz + 2.65, y: topY });
        addSolidBox(cx, topY + 0.55, cz - 2.38, 4.9, 1.1, 0.24, matWood, false, false);
        addSolidBox(cx - 2.38, topY + 0.55, cz, 0.24, 1.1, 4.9, matWood, false, false);
        addSolidBox(cx + 2.38, topY + 0.55, cz, 0.24, 1.1, 4.9, matWood, false, false);
        // 4 upper corner canopy posts + pitched terracotta canopy
        [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]].forEach(([ox, oz]) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.8, 0.22), matWood);
          post.position.set(cx + ox, topY + 1.4, cz + oz);
          scene.add(post);
        });
        const cap = new THREE.Mesh(new THREE.ConeGeometry(4.0, 1.5, 4), matClayRoof);
        cap.rotation.y = Math.PI / 4;
        cap.position.set(cx, topY + 3.55, cz);
        cap.castShadow = !isLowEndDevice;
        scene.add(cap);
        addRamp(cx, cz + 4.8, 2.1, 4.6, gy + 0.08, topY, 'north', matWood);
      }

      // OPEN WALK-THROUGH BERMUDA HANGAR / FACTORY WAREHOUSE (Zero solid boxes!)
      function addOpenHangar(cx, cz, w = 26, d = 18, withCatwalk = true) {
        const gy = sampleGroundHeight(cx, cz, w * 0.45, d * 0.45);
        const h = 9.2, t = 0.72;
        addSolidBox(cx, gy - 0.6, cz, w + 0.6, 1.5, d + 0.6, matConcrete, false, false, '#64748b');
        const flY = gy + 0.16;
        platforms.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, y: flY });

        // Left & Right industrial steel walls (Front +Z and Back -Z stay WIDE OPEN for fighting & vehicles!)
        addSolidBox(cx - w / 2, flY + h / 2, cz, t, h, d, matFactoryWall, true, true);
        addSolidBox(cx + w / 2, flY + h / 2, cz, t, h, d, matFactoryWall, true, true);

        // Curved corrugated steel hangar arch roof
        const arch = new THREE.Mesh(
          new THREE.CylinderGeometry(w / 2, w / 2, d + 0.6, 14, 1, false, 0, Math.PI),
          matMetalRoof
        );
        arch.rotation.x = Math.PI / 2;
        arch.rotation.z = Math.PI / 2;
        arch.scale.set(0.28, 1, 1);
        arch.position.set(cx, flY + h, cz);
        arch.castShadow = !isLowEndDevice;
        scene.add(arch);

        // Interior tactical cover crates & barrels
        cratePositions.push({ x: cx - 5.5, y: flY + 0.62, z: cz - 3.0, s: 1.05 });
        cratePositions.push({ x: cx + 5.5, y: flY + 0.62, z: cz + 3.2, s: 1.05 });
        registerBoxCollider(cx - 5.5, flY + 0.62, cz - 3.0, 1.35, 1.35, 1.35, 0);
        registerBoxCollider(cx + 5.5, flY + 0.62, cz + 3.2, 1.35, 1.35, 1.35, 0);
        barrelPositions.push({ x: cx - 3.8, y: flY + 0.58, z: cz - 2.6 });
        barrelPositions.push({ x: cx + 3.8, y: flY + 0.58, z: cz + 2.6 });

        if (withCatwalk) {
          // Elevated Interior Sniper Catwalk along the West Wall + Ramp!
          const catY = flY + 4.2;
          addSolidBox(cx - w / 2 + 2.2, catY - 0.16, cz - 1.5, 3.6, 0.32, d - 5.0, matDarkMetal, false, false);
          platforms.push({ minX: cx - w / 2 + 0.4, maxX: cx - w / 2 + 4.0, minZ: cz - d / 2 + 1.0, maxZ: cz + d / 2 - 4.0, y: catY });
          addRamp(cx - w / 2 + 2.2, cz + d / 2 - 1.8, 2.4, 4.6, flY, catY, 'north', matWood);
        }
      }

      // Low Bermuda Compound Brick Cover Wall (great for peek-and-shoot!)
      function addCompoundWall(cx, cz, len, rot90 = false) {
        const gy = getTerrainHeight(cx, cz);
        const w = rot90 ? 0.55 : len;
        const d = rot90 ? len : 0.55;
        addSolidBox(cx, gy + 0.78, cz, w, 1.56, d, matWallCream, false, true);
      }

      // Instanced Prop Collectors (All rendered in ultra-fast batches for 60 FPS!)
      const pinePositions      = [];
      const palmPositions      = [];
      const broadleafPositions = [];
      const bushPositions      = [];
      const boulderPositions   = [];
      const cratePositions     = [];
      const barrelPositions    = [];
      const fencePositions     = [];
      const hedgePositions     = [];
      const lampItems          = [];
      const containerInstances = [];

      /* =======================================================================
         5. BASE TERRAIN MESH, TURQUOISE OCEAN & COASTAL SAND STRIP
         ======================================================================= */
      const terrainSeg = isLowEndDevice ? 84 : 112;
      const terrainGeo = new THREE.PlaneGeometry(MAP_HALF * 2.15, MAP_HALF * 2.15, terrainSeg, terrainSeg);
      terrainGeo.rotateX(-Math.PI / 2);
      const tPos = terrainGeo.attributes.position;
      for (let i = 0; i < tPos.count; i++) {
        tPos.setY(i, getTerrainHeight(tPos.getX(i), tPos.getZ(i)));
      }
      terrainGeo.computeVertexNormals();
      const terrainMesh = new THREE.Mesh(terrainGeo, matGrass);
      terrainMesh.receiveShadow = true;
      scene.add(terrainMesh);

      // Vibrant Tropical Ocean Plane
      const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), matOcean);
      oceanMesh.rotation.x = -Math.PI / 2;
      oceanMesh.position.set(0, WATER_LEVEL, 0);
      scene.add(oceanMesh);

      // Turquoise Shallow Water Ring hugging the island beach edge
      const shallowRing = new THREE.Mesh(new THREE.RingGeometry(212, 264, 48), matShallow);
      shallowRing.rotation.x = -Math.PI / 2;
      shallowRing.position.set(-14, WATER_LEVEL + 0.08, 6);
      scene.add(shallowRing);

      // Minimap water/beach/port tint plates
      mapStructures.push({ x: -248, z: 10,  w: 104, d: 520, color: '#0ea5e9' });
      mapStructures.push({ x: -182, z: 10,  w: 44,  d: 390, color: '#ead5a6' });
      mapStructures.push({ x: 112,  z: 12,  w: 22,  d: 270, color: '#0284c7' });
      mapStructures.push({ x: 15,   z: 190, w: 200, d: 98,  color: '#94a3b8' });

      /* =======================================================================
         6. MAIN PAVED HIGHWAY NETWORK (MATCHES MINIMAP CROSSROADS 100%!)
         ======================================================================= */
      function buildRoadRibbon(points, halfW = 5.6, yOff = 0.24) {
        const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], 0, p[1])));
        const segs = Math.max(18, Math.round(curve.getLength() / 6.5));
        const verts = [], uvs = [], idx = [];
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const pt = curve.getPoint(t);
          const tan = curve.getTangent(t);
          const nx = -tan.z, nz = tan.x;
          const nl = Math.hypot(nx, nz) || 1;
          const lx = pt.x + (nx / nl) * halfW, lz = pt.z + (nz / nl) * halfW;
          const rx = pt.x - (nx / nl) * halfW, rz = pt.z - (nz / nl) * halfW;
          const ly = Math.max(BASE_LAND_Y, getTerrainHeight(lx, lz)) + yOff;
          const ry = Math.max(BASE_LAND_Y, getTerrainHeight(rx, rz)) + yOff;
          verts.push(lx, ly, lz, rx, ry, rz);
          const vCoord = (curve.getLength() / 16) * t;
          uvs.push(0, vCoord, 1, vCoord);
          if (i < segs) {
            const b = i * 2;
            idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          }
          if (i % 6 === 0) {
            window.roadWaypoints.push({ x: pt.x, y: (ly + ry) * 0.5, z: pt.z });
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, matRoad);
        mesh.receiveShadow = true;
        scene.add(mesh);
      }

      // Main North-South Highway (x = 0: Mumbai Docks <-> Delhi Square <-> Shimla Peak)
      buildRoadRibbon([[0, 210], [0, 120], [0, 45], [0, -45], [0, -110], [0, -142]], 5.6, 0.22);
      // Main East-West Highway (z = 0: Goa Coast <-> Delhi Square <-> River Bridge <-> Kolkata Mill)
      buildRoadRibbon([[-164, 0], [-90, 0], [-20, 0], [50, 0], [96, 0]], 5.6, 0.26);
      buildRoadRibbon([[128, 0], [168, 0], [208, 0]], 5.6, 0.26);
      // Scenic South-East & West Loop Roads
      buildRoadRibbon([[-132, 0], [-128, 92], [-80, 148], [0, 148], [94, 148], [156, 118], [168, 45], [168, 0]], 4.8, 0.20);
      buildRoadRibbon([[-132, 0], [-126, -86], [-72, -138], [0, -142], [72, -138], [148, -96], [168, -42]], 4.6, 0.20);

      // Crisp Center Intersection Crosswalk at Delhi Square (0, 0)
      const centerCW = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 14.5), matCrosswalk);
      centerCW.rotation.x = -Math.PI / 2;
      centerCW.position.set(0, BASE_LAND_Y + 0.30, 0);
      scene.add(centerCW);

      // Streetlamps lining the main central avenues
      for (let z = -76; z <= 116; z += 32) {
        if (Math.abs(z) < 22) continue;
        lampItems.push({ x: -7.2, y: getTerrainHeight(-7.2, z), z, ry: Math.PI / 2 });
        lampItems.push({ x: 7.2,  y: getTerrainHeight(7.2, z),  z, ry: -Math.PI / 2 });
      }
      for (let x = -112; x <= 84; x += 34) {
        if (Math.abs(x) < 22) continue;
        lampItems.push({ x, y: getTerrainHeight(x, -7.2), z: -7.2, ry: 0 });
        lampItems.push({ x, y: getTerrainHeight(x, 7.2),  z: 7.2,  ry: Math.PI });
      }

      /* =======================================================================
         7. ZONE 1: DELHI SQUARE (BERMUDA CENTRAL TOWN — CLEAN, OPEN & TACTICAL!)
         ======================================================================= */
      function buildDelhiSquare() {
        const gy = BASE_LAND_Y;

        // Clean Central Round Stone Plaza (x = 0, z = 0) with low tactical planter cover
        const plaza = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 17.2, 0.24, 28), matTileFloor);
        plaza.position.set(0, gy + 0.14, 0);
        plaza.receiveShadow = true;
        scene.add(plaza);
        platforms.push({ minX: -16.5, maxX: 16.5, minZ: -16.5, maxZ: 16.5, y: gy + 0.26 });
        mapStructures.push({ x: 0, z: 0, w: 32, d: 32, color: '#e2e8f0' });

        // Low waist-high central decorative green planter ring (clean Bermuda cover, never blocks sightlines!)
        const planter = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.95, 18), matWallCream);
        planter.position.set(0, gy + 0.72, 0);
        planter.castShadow = !isLowEndDevice;
        planter.receiveShadow = true;
        scene.add(planter);
        shootObstacles.push(planter); cameraObstacles.push(planter);
        registerBoxCollider(0, gy + 0.72, 0, 8.2, 1.0, 8.2, 0);

        const planterTurf = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 0.14, 16), matHedge);
        planterTurf.position.set(0, gy + 1.22, 0);
        scene.add(planterTurf);
        broadleafPositions.push({ x: 0, y: gy + 1.22, z: 0, s: 1.05 });

        // 4 Classic Enterable 1F & 2F Bermuda Houses in the 4 Town Quadrants
        addBermudaHouse(-34, -30, 12.2, 10.0, true,  matWallCream,  matClayRoof);
        addBermudaHouse(34,  -30, 12.2, 10.0, true,  matWallMint,   matClayRoof);
        addBermudaHouse(-34,  34, 11.4, 9.6,  false, matWallPeach,  matClayRoof);
        addBermudaHouse(34,   34, 11.4, 9.6,  true,  matWallYellow, matClayRoof);

        // Outer Town Perimeter Houses (for rich town combat)
        addBermudaHouse(-66, -16, 10.8, 9.0,  false, matWallYellow, matClayRoof);
        addBermudaHouse(64,  -22, 10.8, 9.0,  false, matWallCream,  matClayRoof);
        addBermudaHouse(-64,  54, 11.2, 9.2,  true,  matWallMint,   matClayRoof);
        addBermudaHouse(64,   54, 11.2, 9.2,  false, matWallPeach,  matClayRoof);

        // Watchtowers overlooking Delhi Square approaches
        addWatchtower(22,  -56);
        addWatchtower(-24,  58);

        // Broken Compound Walls, Green Hedges, Fences & Tactical Cover Crates
        addCompoundWall(-18, -22, 8.5, false);
        addCompoundWall(18,  -22, 8.5, false);
        addCompoundWall(-18,  22, 8.5, false);
        addCompoundWall(18,   22, 8.5, false);
        [[-48, 12, Math.PI / 2], [48, 12, Math.PI / 2], [-16, -46, 0], [16, 50, 0]].forEach(([hx, hz, ry]) => {
          hedgePositions.push({ x: hx, y: getTerrainHeight(hx, hz) + 0.65, z: hz, ry });
        });
        [[-48, -46, 0], [48, -46, 0], [-48, 52, 0], [48, 52, 0]].forEach(([fx, fz, ry]) => {
          fencePositions.push({ x: fx, y: getTerrainHeight(fx, fz) + 0.65, z: fz, ry });
        });
        [[-14, 14], [14, -14], [-22, -12], [22, 12]].forEach(([bx, bz]) => {
          const by = getTerrainHeight(bx, bz);
          cratePositions.push({ x: bx, y: by + 0.62, z: bz, s: 1.0 });
          registerBoxCollider(bx, by + 0.62, bz, 1.25, 1.25, 1.25, 0);
        });

        // Lush Town Shade Trees & Palms framing the Lobby view cleanly!
        [[-15, -16], [15, -16], [-16, 18], [16, 18], [-50, -34], [50, -34], [-50, 36], [50, 36]].forEach(([tx, tz], idx) => {
          const ty = getTerrainHeight(tx, tz);
          if (idx % 2 === 0) broadleafPositions.push({ x: tx, y: ty, z: tz, s: 0.95 + (idx % 3) * 0.12 });
          else palmPositions.push({ x: tx, y: ty, z: tz, s: 1.05 });
        });

        addVendingMachine(-10, 26, 0, gy);
        addVendingMachine(14, -26, Math.PI, gy);
        addJumpTire(13, 18, gy);
        addJumpTire(-15, -28, gy);
      }

      /* =======================================================================
         8. ZONE 2: SHIMLA PEAK (BERMUDA PEAK HILLTOP — PINE FOREST & MANSION!)
         ======================================================================= */
      function buildShimlaPeak() {
        // Grand 2-Story Peak Mansion at hilltop crown (0, -164) — scenic backdrop for Shimla Lobby!
        addBermudaHouse(0,   -164, 13.8, 11.2, true,  matWallCream,  matClayRoof);
        // Flanking Peak Houses
        addBermudaHouse(-38, -152, 11.4, 9.4,  true,  matWallPeach,  matClayRoof);
        addBermudaHouse(38,  -152, 11.4, 9.4,  false, matWallMint,   matClayRoof);
        addBermudaHouse(-28, -194, 10.8, 9.0,  false, matWallYellow, matClayRoof);
        addBermudaHouse(30,  -194, 11.2, 9.2,  true,  matWallCream,  matClayRoof);
        // Jaipur Ridge Outpost Houses (NW Hill)
        addBermudaHouse(-118, -136, 11.0, 9.2, true,  matWallPeach,  matClayRoof);
        addBermudaHouse(-94,  -122, 10.2, 8.6, false, matWallCream,  matClayRoof);

        // Iconic Hilltop Sniper Watchtowers
        addWatchtower(-18, -134);
        addWatchtower(24,  -180);
        addWatchtower(-104, -156);

        // Tactical Peak Cover: Low Compound Walls, Mossy Boulders, Fences & Crates
        addCompoundWall(-18, -162, 8.0, true);
        addCompoundWall(18,  -162, 8.0, true);
        addCompoundWall(0,   -144, 9.0, false);

        [[-20, -148], [20, -148], [-54, -142], [54, -142], [-14, -182], [14, -182], [-66, -118], [66, -118], [-82, -165], [82, -165]].forEach(([rx, rz], idx) => {
          const ry = getTerrainHeight(rx, rz);
          const sc = 1.45 + (idx % 3) * 0.45;
          boulderPositions.push({ x: rx, y: ry + sc * 0.55, z: rz, s: sc, ry: idx * 0.9 });
          registerBoxCollider(rx, ry + sc * 0.55, rz, sc * 1.5, sc * 1.3, sc * 1.5, 0);
        });

        // Lush Bermuda Pine Forest covering Shimla Peak & Northern Slopes
        for (let i = 0; i < 82; i++) {
          const px = -195 + ((i * 83 + 27) % 390);
          const pz = -224 + ((i * 59 + 13) % 140);
          // Keep clear of houses, lobby & hilltop road
          if (Math.abs(px) < 12 && pz > -154 && pz < -80) continue;
          if (Math.hypot(px, pz + 164) < 18) continue;
          if (Math.hypot(px + 38, pz + 152) < 14 || Math.hypot(px - 38, pz + 152) < 14) continue;
          if (Math.hypot(px + 28, pz + 194) < 13 || Math.hypot(px - 30, pz + 194) < 13) continue;
          if (Math.hypot(px + 118, pz + 136) < 16 || Math.hypot(px + 94, pz + 122) < 14) continue;
          const py = getTerrainHeight(px, pz);
          if (py > BASE_LAND_Y + 0.8) {
            pinePositions.push({ x: px, y: py, z: pz, s: 0.92 + (i % 4) * 0.22 });
          }
        }

        // Lush Low Bushes for Grass Stealth Feel
        for (let i = 0; i < 38; i++) {
          const bx = -160 + ((i * 71) % 320);
          const bz = -210 + ((i * 47) % 125);
          if (Math.abs(bx) < 9) continue;
          const by = getTerrainHeight(bx, bz);
          if (by > BASE_LAND_Y + 0.5) bushPositions.push({ x: bx, y: by + 0.45, z: bz, s: 0.9 + (i % 3) * 0.25 });
        }

        addVendingMachine(-10, -138, 0, getTerrainHeight(-10, -138));
        addJumpTire(14, -142, getTerrainHeight(14, -142));
      }

      /* =======================================================================
         9. ZONE 3: GOA COAST (GOLDEN SAND BEACH, PALM VILLAGE & WOODEN PIER!)
         ======================================================================= */
      function buildGoaCoast() {
        const gy = BASE_LAND_Y;

        // Golden Sand Beach Blanket following Western Coastline
        const sandGeo = new THREE.PlaneGeometry(58, 360, 14, 34);
        sandGeo.rotateX(-Math.PI / 2);
        const sPos = sandGeo.attributes.position;
        for (let i = 0; i < sPos.count; i++) {
          const wx = sPos.getX(i) - 182;
          const wz = sPos.getZ(i) + 12;
          sPos.setY(i, getTerrainHeight(wx, wz) + 0.06);
        }
        sandGeo.computeVertexNormals();
        const sandMesh = new THREE.Mesh(sandGeo, matSand);
        sandMesh.position.set(-182, 0, 12);
        sandMesh.receiveShadow = true;
        scene.add(sandMesh);

        // Coastal Bermuda Village Houses (Bright Beach Pastels + Open Doorways!)
        addBermudaHouse(-150, -24, 11.0, 9.2, true,  matWallPeach,  matClayRoof);
        addBermudaHouse(-150,  16, 11.4, 9.4, false, matWallMint,   matClayRoof);
        addBermudaHouse(-150,  62, 11.0, 9.2, true,  matWallYellow, matClayRoof);
        addBermudaHouse(-116, -26, 10.6, 8.8, false, matWallCream,  matClayRoof);
        addBermudaHouse(-116,  38, 11.2, 9.2, true,  matWallPeach,  matClayRoof);

        addWatchtower(-166, -48);
        addWatchtower(-166,  86);

        // Kerala Wooden Pier extending cleanly into Turquoise Sea!
        const pierY = gy + 1.85;
        const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(74, 0.48, 11.5), matWood);
        pierDeck.position.set(-224, pierY - 0.22, 15);
        pierDeck.receiveShadow = true;
        scene.add(pierDeck); shootObstacles.push(pierDeck);
        platforms.push({ minX: -261, maxX: -187, minZ: 9.2, maxZ: 20.8, y: pierY });
        mapStructures.push({ x: -224, z: 15, w: 74, d: 11.5, color: '#a16207' });

        addRamp(-180, 15, 14.0, 10.5, gy + 0.04, pierY, 'west', matWood);

        // Pier Timber Pilings & Side Guardrails
        const pilGeo = new THREE.CylinderGeometry(0.28, 0.34, 6.4, 6);
        for (let px = -192; px >= -258; px -= 13) {
          [-4.8, 4.8].forEach(oz => {
            const p = new THREE.Mesh(pilGeo, matWood);
            p.position.set(px, pierY - 3.3, 15 + oz);
            scene.add(p);
          });
        }
        addSolidBox(-224, pierY + 0.55, 9.4,  72, 0.95, 0.3, matWood, false, true);
        addSolidBox(-224, pierY + 0.55, 20.6, 72, 0.95, 0.3, matWood, false, true);

        // Pier Tactical Crates & Beach Shacks/Canopies
        [[-204, 12], [-226, 18], [-248, 14]].forEach(([cx, cz]) => {
          cratePositions.push({ x: cx, y: pierY + 0.62, z: cz, s: 1.0 });
          registerBoxCollider(cx, pierY + 0.62, cz, 1.25, 1.25, 1.25, 0);
        });

        // Stylized Coastal Beach Cabana Canopies (clean open wooden shade huts on sand)
        [[-176, -14], [-176, 44], [-176, 74]].forEach(([ux, uz], idx) => {
          const uy = getTerrainHeight(ux, uz);
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 6), matWood);
          pole.position.set(ux, uy + 1.6, uz);
          const top = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.0, 6), idx % 2 === 0 ? matClayRoof : matYellowTrim);
          top.position.set(ux, uy + 3.4, uz);
          scene.add(pole, top);
        });

        // Tropical Coconut Palm Groves lining Goa Coast
        for (let z = -98; z <= 132; z += 18) {
          if (Math.abs(z - 15) < 12) continue;
          const px = -168 - (Math.abs(z * 7) % 10);
          const py = getTerrainHeight(px, z);
          if (py > WATER_LEVEL + 0.6) palmPositions.push({ x: px, y: py, z, s: 1.05 + (Math.abs(z) % 3) * 0.12 });
          if (z % 36 === 0) {
            const px2 = -134;
            palmPositions.push({ x: px2, y: getTerrainHeight(px2, z), z: z + 8, s: 1.0 });
          }
        }

        // Coastal Boulders on beach edge
        [[-184, -56], [-186, -42], [-185, 92], [-182, 114]].forEach(([rx, rz], idx) => {
          const ry = getTerrainHeight(rx, rz);
          const sc = 1.6 + (idx % 2) * 0.5;
          boulderPositions.push({ x: rx, y: ry + sc * 0.45, z: rz, s: sc, ry: idx * 1.1 });
          registerBoxCollider(rx, ry + sc * 0.45, rz, sc * 1.5, sc * 1.2, sc * 1.5, 0);
        });

        addVendingMachine(-136, 28, Math.PI / 2, gy);
        addJumpTire(-160, 28, gy);
      }

      /* =======================================================================
         10. ZONE 4: KOLKATA MILL (RIVER BRIDGES, OPEN FACTORY & VILLAGE!)
         ======================================================================= */
      function buildKolkataMill() {
        const gy = BASE_LAND_Y;

        // Scenic River Water Surface inside Channel (x = 112)
        const riverWater = new THREE.Mesh(new THREE.PlaneGeometry(24, 274), matOcean);
        riverWater.rotation.x = -Math.PI / 2;
        riverWater.position.set(RIVER_X, WATER_LEVEL + 0.35, 12);
        scene.add(riverWater);

        // 2 Clean Modern Concrete & Steel Tactical Road Bridges (z = 0 & z = 88)
        RIVER_BRIDGES_Z.forEach(bz => {
          const deck = new THREE.Mesh(new THREE.BoxGeometry(36, 0.72, 13.6), matConcrete);
          deck.position.set(RIVER_X, gy - 0.10, bz);
          deck.receiveShadow = true;
          const roadTop = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 36), matRoad);
          roadTop.rotation.x = -Math.PI / 2;
          roadTop.rotation.z = Math.PI / 2;
          roadTop.position.set(RIVER_X, gy + 0.30, bz);
          scene.add(deck, roadTop);
          shootObstacles.push(deck);
          platforms.push({ minX: RIVER_X - 18, maxX: RIVER_X + 18, minZ: bz - 6.8, maxZ: bz + 6.8, y: gy + 0.28 });
          mapStructures.push({ x: RIVER_X, z: bz, w: 36, d: 13.6, color: '#475569' });

          // Waist-high Concrete Bridge Side Guardrails (solid tactical cover!)
          addSolidBox(RIVER_X, gy + 0.72, bz - 6.5, 35, 1.05, 0.45, matConcrete, false, true);
          addSolidBox(RIVER_X, gy + 0.72, bz + 6.5, 35, 1.05, 0.45, matConcrete, false, true);

          // Bridge Support Piers into Water
          [-10, 10].forEach(ox => {
            [-5.2, 5.2].forEach(oz => {
              const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 4.8, 8), matConcrete);
              pier.position.set(RIVER_X + ox, gy - 2.4, bz + oz);
              scene.add(pier);
            });
          });
          window.roadWaypoints.push({ x: RIVER_X, y: gy + 0.28, z: bz });
        });

        // Open-Bay Walkable Steel Mill / Factory Warehouse (168, -28)
        addOpenHangar(168, -28, 26, 18, true);

        // Twin Industrial Fuel Silos beside the Factory (Classic Free Fire Factory detail!)
        [[192, -40], [192, -31]].forEach(([sx, sz]) => {
          const sy = getTerrainHeight(sx, sz);
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 7.6, 14), matRedMetal);
          tank.position.set(sx, sy + 3.8, sz);
          tank.castShadow = !isLowEndDevice; tank.receiveShadow = true;
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 3.35, 0.35, 14), matWhiteTrim);
          cap.position.set(sx, sy + 7.7, sz);
          scene.add(tank, cap);
          shootObstacles.push(tank); cameraObstacles.push(tank);
          registerBoxCollider(sx, sy + 3.8, sz, 6.4, 7.6, 6.4, 0);
          mapStructures.push({ x: sx, z: sz, w: 6.6, d: 6.6, color: '#dc2626' });
        });

        // Enterable Bermuda Mill Village Houses
        addBermudaHouse(148,  22, 11.2, 9.4, true,  matWallCream,  matClayRoof);
        addBermudaHouse(186,  22, 11.2, 9.4, false, matWallMint,   matClayRoof);
        addBermudaHouse(170,  64, 11.6, 9.6, true,  matWallYellow, matClayRoof);
        addBermudaHouse(196, -68, 10.6, 8.8, false, matWallPeach,  matClayRoof);
        addBermudaHouse(148, -68, 10.8, 9.0, true,  matWallCream,  matClayRoof);

        addWatchtower(136, -18);
        addWatchtower(198,  52);

        // Tactical Fences, Hedges, Barrels & Broadleaf Trees around Village
        [[146, 42, 0], [186, 42, 0], [154, -4, 0], [184, -4, 0]].forEach(([fx, fz, ry]) => {
          fencePositions.push({ x: fx, y: getTerrainHeight(fx, fz) + 0.65, z: fz, ry });
        });
        [[136, 12], [198, 12], [150, 76]].forEach(([hx, hz]) => {
          hedgePositions.push({ x: hx, y: getTerrainHeight(hx, hz) + 0.65, z: hz, ry: 0 });
        });
        [[166, -12], [176, -12], [156, 36]].forEach(([bx, bz]) => {
          barrelPositions.push({ x: bx, y: getTerrainHeight(bx, bz) + 0.58, z: bz });
        });
        [[138, 48], [194, -12], [198, 80], [140, -48], [172, -88]].forEach(([tx, tz], idx) => {
          broadleafPositions.push({ x: tx, y: getTerrainHeight(tx, tz), z: tz, s: 1.0 + (idx % 3) * 0.14 });
        });

        addVendingMachine(144, 34, 0, gy);
        addJumpTire(166, 36, gy);
      }

      /* =======================================================================
         11. ZONE 5: MUMBAI DOCKS (SHIPYARD HANGARS, CONTAINERS & PORT CRANES!)
         ======================================================================= */
      function buildMumbaiDocks() {
        const gy = BASE_LAND_Y;

        // Wide Flat Concrete Port Quay
        const quay = new THREE.Mesh(new THREE.BoxGeometry(208, 0.36, 104), matConcrete);
        quay.position.set(14, gy + 0.18, 190);
        quay.receiveShadow = true;
        scene.add(quay);
        platforms.push({ minX: -90, maxX: 118, minZ: 138, maxZ: 242, y: gy + 0.36 });

        // 2 Open Walk-Through Hangars (Pune Hangar West + East Dock Hangar)
        addOpenHangar(-58, 184, 28, 20, true);
        addOpenHangar(84,  184, 28, 20, true);

        // Enterable Port Office Building (frames Mumbai Docks Lobby cleanly!)
        addBermudaHouse(-22, 152, 11.4, 9.4, true, matWallCream, matMetalRoof);
        addWatchtower(44, 152);

        // Vibrant Stacked Shipping Containers (Free Fire Shipyard style — Climbable with Ramps!)
        const contPalette = [0xdc2626, 0x2563eb, 0xea580c, 0x16a34a, 0xeab308, 0x0891b2];
        const contClusters = [
          [-22, 182, 0, 2], [-8,  182, 0, 1], [14, 178, 1, 2], [34, 182, 0, 2], [50, 182, 0, 1],
          [-20, 208, 0, 1], [2,   208, 0, 2], [24, 208, 1, 1], [44, 208, 0, 2]
        ];
        contClusters.forEach(([cx, cz, rot90, stacks], ci) => {
          for (let lv = 0; lv < stacks; lv++) {
            const cy = gy + 0.36 + 1.48 + lv * 2.96;
            containerInstances.push({
              x: cx, y: cy, z: cz,
              ry: rot90 ? Math.PI / 2 : 0,
              color: contPalette[(ci * 2 + lv) % contPalette.length]
            });
          }
          const cw = rot90 ? 3.2 : 8.2;
          const cd = rot90 ? 8.2 : 3.2;
          const ch = stacks * 2.96;
          registerBoxCollider(cx, gy + 0.36 + ch / 2, cz, cw, ch, cd, 0);
          platforms.push({ minX: cx - cw / 2, maxX: cx + cw / 2, minZ: cz - cd / 2, maxZ: cz + cd / 2, y: gy + 0.36 + ch });
          mapStructures.push({ x: cx, z: cz, w: cw, d: cd, color: '#dc2626' });

          // Add wooden climbable ramps onto select 1-stack containers for vertical rooftop fights!
          if (stacks === 1 && ci % 2 === 1) {
            addRamp(cx, cz - cd / 2 - 2.6, 2.4, 5.0, gy + 0.36, gy + 0.36 + ch, 'south', matWood);
          }
        });

        // 2 Sleek Industrial Red Port Gantry Cranes on South Dock Edge
        [-24, 48].forEach(gx => {
          const gz = 228;
          [-5.2, 5.2].forEach(ox => {
            [-3.8, 3.8].forEach(oz => {
              addSolidBox(gx + ox, gy + 9.5, gz + oz, 1.0, 19, 1.0, matRedMetal, false, true);
            });
          });
          const boom = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.4, 28), matRedMetal);
          boom.position.set(gx, gy + 19.6, gz + 3.5);
          const cab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, 4.2), matWhiteTrim);
          cab.position.set(gx, gy + 17.2, gz + 5.0);
          scene.add(boom, cab);
        });

        addVendingMachine(14, 154, 0, gy + 0.36);
        addJumpTire(14, 194, gy + 0.36);
      }

      /* =======================================================================
         12. OPEN COUNTRYSIDE NATURE (TREES, BOULDERS & BUSHES FILLING ISLAND!)
         ======================================================================= */
      function buildCountrysideNature() {
        // Fill scenic grassy valleys between zones with Bermuda Pines, Broadleaf Trees, Palms, Bushes & Rocks
        const avoidCenters = [
          [0, 0, 74], [0, -160, 68], [-152, 16, 62], [166, 8, 66], [14, 186, 108], [112, 12, 26]
        ];
        for (let i = 0; i < 95; i++) {
          const tx = -205 + ((i * 113 + 31) % 410);
          const tz = -115 + ((i * 89 + 47) % 300);
          if (Math.abs(tx) < 11 || Math.abs(tz) < 11) continue;
          if (avoidCenters.some(([ax, az, ar]) => Math.hypot(tx - ax, tz - az) < ar)) continue;
          const ty = getTerrainHeight(tx, tz);
          if (ty < BASE_LAND_Y - 0.1) continue;

          if (i % 5 === 0) {
            const sc = 1.35 + (i % 3) * 0.45;
            boulderPositions.push({ x: tx, y: ty + sc * 0.5, z: tz, s: sc, ry: i * 0.8 });
            registerBoxCollider(tx, ty + sc * 0.5, tz, sc * 1.45, sc * 1.2, sc * 1.45, 0);
          } else if (i % 4 === 0) {
            bushPositions.push({ x: tx, y: ty + 0.48, z: tz, s: 1.0 + (i % 3) * 0.25 });
          } else if (i % 3 === 0) {
            broadleafPositions.push({ x: tx, y: ty, z: tz, s: 0.95 + (i % 3) * 0.18 });
          } else if (tx < -70) {
            palmPositions.push({ x: tx, y: ty, z: tz, s: 1.0 + (i % 3) * 0.14 });
          } else {
            pinePositions.push({ x: tx, y: ty, z: tz, s: 0.95 + (i % 4) * 0.2 });
          }
        }
      }

      /* =======================================================================
         13. UTILITY PROPS, ZIPLINES & REALISTIC FOLIAGE GEOMETRIES
         ======================================================================= */
      function addVendingMachine(x, z, rotY = 0, baseY = BASE_LAND_Y) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 2.35, 0.9),
          new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.42, metalness: 0.45 })
        );
        body.position.y = 1.18;
        const screen = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.08), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        screen.position.set(0, 1.48, 0.44);
        const topSign = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.12), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        topSign.position.set(0, 2.22, 0.44);
        g.add(body, screen, topSign);
        g.position.set(x, baseY, z); g.rotation.y = rotY;
        scene.add(g);
        vendingMachines.push({ x, z, mesh: g });
      }

      function addJumpTire(x, z, baseY = BASE_LAND_Y) {
        const g = new THREE.Group();
        const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.56, 14), matDarkMetal);
        outer.position.y = 0.28;
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.62, 12), matYellowTrim);
        core.position.y = 0.28;
        g.add(outer, core); g.position.set(x, baseY, z); scene.add(g);
        jumpTires.push({ x, z, y: baseY, cd: 0 });
      }

      function addZipline(x1, z1, x2, z2) {
        const y1 = getSupportHeight(x1, z1, BASE_LAND_Y + 18) + 0.1;
        const y2 = getSupportHeight(x2, z2, BASE_LAND_Y + 18) + 0.1;
        const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        [[x1, y1, z1], [x2, y2, z2]].forEach(([px, py, pz]) => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.8, 6), matDarkMetal);
          pole.position.set(px, py + 1.9, pz);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 6), glowMat);
          cap.position.set(px, py + 3.85, pz);
          scene.add(pole, cap);
        });
        const cable = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x1, y1 + 3.75, z1), new THREE.Vector3(x2, y2 + 3.75, z2)]),
          new THREE.LineBasicMaterial({ color: 0xfacc15 })
        );
        scene.add(cable);
        ziplines.push({ a: { x: x1, y: y1, z: z1 }, b: { x: x2, y: y2, z: z2 } });
      }

      function mergeSimpleGeos(geos) {
        const list = geos.map(g => (g.index ? g.toNonIndexed() : g));
        let totalVerts = 0;
        list.forEach(g => { totalVerts += g.attributes.position.count; });
        const pos = new Float32Array(totalVerts * 3);
        const norm = new Float32Array(totalVerts * 3);
        let offset = 0;
        list.forEach(g => {
          if (!g.attributes.normal) g.computeVertexNormals();
          pos.set(g.attributes.position.array, offset * 3);
          norm.set(g.attributes.normal.array, offset * 3);
          offset += g.attributes.position.count;
          g.dispose();
        });
        const merged = new THREE.BufferGeometry();
        merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
        return merged;
      }

      function buildPalmCrownGeo() {
        const parts = [];
        for (let k = 0; k < 7; k++) {
          const ang = (k / 7) * Math.PI * 2;
          const seg1 = new THREE.BoxGeometry(0.62, 0.08, 1.95);
          seg1.translate(0, 0.25, 0.95); seg1.rotateX(-0.22); seg1.rotateY(ang);
          parts.push(seg1);
          const seg2 = new THREE.BoxGeometry(0.44, 0.06, 1.70);
          seg2.translate(0, 0, 0.85); seg2.rotateX(0.42); seg2.translate(0, 0.56, 1.78); seg2.rotateY(ang);
          parts.push(seg2);
        }
        return mergeSimpleGeos(parts);
      }

      function buildPineCrownGeo() {
        const parts = [];
        const t1 = new THREE.ConeGeometry(2.45, 3.3, 7); t1.translate(0, -1.4, 0);
        const t2 = new THREE.ConeGeometry(1.92, 3.1, 7); t2.translate(0, 0.5, 0); t2.rotateY(0.45);
        const t3 = new THREE.ConeGeometry(1.30, 2.6, 7); t3.translate(0, 2.25, 0); t3.rotateY(0.90);
        parts.push(t1, t2, t3);
        return mergeSimpleGeos(parts);
      }

      function buildBroadleafCrownGeo() {
        const parts = [];
        const c0 = new THREE.DodecahedronGeometry(2.15, 0); c0.translate(0, 0.4, 0);
        const c1 = new THREE.DodecahedronGeometry(1.55, 0); c1.translate(1.2, -0.2, 0.6);
        const c2 = new THREE.DodecahedronGeometry(1.50, 0); c2.translate(-1.15, -0.15, 0.5);
        const c3 = new THREE.DodecahedronGeometry(1.45, 0); c3.translate(0.1, -0.1, -1.15);
        parts.push(c0, c1, c2, c3);
        return mergeSimpleGeos(parts);
      }

      // Build all 5 Tactical Zones + Countryside Nature + Ziplines
      buildDelhiSquare();
      buildShimlaPeak();
      buildGoaCoast();
      buildKolkataMill();
      buildMumbaiDocks();
      buildCountrysideNature();

      // 4 High-Speed Tactical Ziplines connecting Zones!
      addZipline(8,    -132, 8,    -56);  // Shimla Peak -> Delhi Square
      addZipline(56,   -138, 148,  -52);  // Shimla Peak -> Kolkata Mill
      addZipline(-126,  14,  -62,   14);  // Goa Coast -> Delhi Square
      addZipline(16,    72,   16,  138);  // Delhi Square -> Mumbai Docks

      /* =======================================================================
         14. INSTANCED MESH COMPILATION (60 FPS MOBILE OPTIMIZED!)
         ======================================================================= */
      const dummy = new THREE.Object3D();
      const tmpColor = new THREE.Color();

      if (pinePositions.length > 0) {
        const pTGeo = new THREE.CylinderGeometry(0.20, 0.36, 4.2, 6);
        const pCGeo = buildPineCrownGeo();
        const pTMat = new THREE.MeshStandardMaterial({ map: texWood, color: 0x7c5838, roughness: 0.92 });
        const pCMat = new THREE.MeshStandardMaterial({ color: 0x3a7a2c, roughness: 0.86 });
        const iPT = new THREE.InstancedMesh(pTGeo, pTMat, pinePositions.length);
        const iPC = new THREE.InstancedMesh(pCGeo, pCMat, pinePositions.length);
        iPC.castShadow = !isLowEndDevice;
        pinePositions.forEach((p, idx) => {
          dummy.position.set(p.x, p.y + 2.0 * p.s, p.z);
          dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(p.s); dummy.updateMatrix();
          iPT.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(p.x, p.y + 5.2 * p.s, p.z);
          dummy.rotation.set(0, idx * 0.7, 0); dummy.scale.setScalar(p.s); dummy.updateMatrix();
          iPC.setMatrixAt(idx, dummy.matrix);
          registerBoxCollider(p.x, p.y + 2.0 * p.s, p.z, 0.75 * p.s, 4.0 * p.s, 0.75 * p.s, 0);
        });
        scene.add(iPT, iPC);
      }

      if (palmPositions.length > 0) {
        const palmTrunkGeo = new THREE.CylinderGeometry(0.14, 0.28, 8.6, 7);
        const palmTrunkMat = new THREE.MeshStandardMaterial({ map: texWood, color: 0xa6855c, roughness: 0.90 });
        const palmCrownGeo = buildPalmCrownGeo();
        const palmCrownMat = new THREE.MeshStandardMaterial({ color: 0x4ca638, roughness: 0.82, side: THREE.DoubleSide });
        const iTrunks = new THREE.InstancedMesh(palmTrunkGeo, palmTrunkMat, palmPositions.length);
        const iCrowns = new THREE.InstancedMesh(palmCrownGeo, palmCrownMat, palmPositions.length);
        palmPositions.forEach((p, idx) => {
          dummy.position.set(p.x, p.y + 4.2 * p.s, p.z);
          dummy.rotation.set(0.06, idx * 1.1, 0.05);
          dummy.scale.setScalar(p.s); dummy.updateMatrix();
          iTrunks.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(p.x + 0.26 * p.s, p.y + 8.3 * p.s, p.z + 0.20 * p.s);
          dummy.rotation.set(0, idx * 0.95, 0);
          dummy.scale.setScalar(p.s); dummy.updateMatrix();
          iCrowns.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iTrunks, iCrowns);
      }

      if (broadleafPositions.length > 0) {
        const bTGeo = new THREE.CylinderGeometry(0.24, 0.38, 3.8, 7);
        const bCGeo = buildBroadleafCrownGeo();
        const bTMat = new THREE.MeshStandardMaterial({ map: texWood, color: 0x7c5534, roughness: 0.92 });
        const bCMat = new THREE.MeshStandardMaterial({ color: 0x4e9432, roughness: 0.85 });
        const iBT = new THREE.InstancedMesh(bTGeo, bTMat, broadleafPositions.length);
        const iBC = new THREE.InstancedMesh(bCGeo, bCMat, broadleafPositions.length);
        iBC.castShadow = !isLowEndDevice;
        broadleafPositions.forEach((p, idx) => {
          dummy.position.set(p.x, p.y + 1.85 * p.s, p.z);
          dummy.rotation.set(0, idx * 0.5, 0); dummy.scale.setScalar(p.s); dummy.updateMatrix();
          iBT.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(p.x, p.y + 4.8 * p.s, p.z);
          dummy.rotation.set(0, idx * 1.2, 0); dummy.scale.setScalar(p.s); dummy.updateMatrix();
          iBC.setMatrixAt(idx, dummy.matrix);
          registerBoxCollider(p.x, p.y + 1.8 * p.s, p.z, 0.8 * p.s, 3.8 * p.s, 0.8 * p.s, 0);
        });
        scene.add(iBT, iBC);
      }

      if (bushPositions.length > 0) {
        const bushGeo = new THREE.DodecahedronGeometry(0.85, 0);
        const bushMat = new THREE.MeshStandardMaterial({ color: 0x458b2e, roughness: 0.90 });
        const iBush = new THREE.InstancedMesh(bushGeo, bushMat, bushPositions.length);
        bushPositions.forEach((b, idx) => {
          dummy.position.set(b.x, b.y, b.z);
          dummy.rotation.set(0, idx * 0.8, 0);
          dummy.scale.set(b.s * 1.35, b.s * 0.78, b.s * 1.25);
          dummy.updateMatrix();
          iBush.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iBush);
      }

      if (boulderPositions.length > 0) {
        const rkGeo = new THREE.DodecahedronGeometry(1.0, 0);
        const iRock = new THREE.InstancedMesh(rkGeo, matRock, boulderPositions.length);
        iRock.castShadow = !isLowEndDevice;
        iRock.receiveShadow = true;
        boulderPositions.forEach((r, idx) => {
          dummy.position.set(r.x, r.y, r.z);
          dummy.rotation.set(0.2, r.ry || idx, 0.15);
          dummy.scale.set(r.s * 1.15, r.s * 0.78, r.s);
          dummy.updateMatrix();
          iRock.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iRock); shootObstacles.push(iRock); cameraObstacles.push(iRock);
      }

      if (cratePositions.length > 0) {
        const crGeo = new THREE.BoxGeometry(1.24, 1.24, 1.24);
        const iCrate = new THREE.InstancedMesh(crGeo, matCrate, cratePositions.length);
        iCrate.castShadow = !isLowEndDevice;
        iCrate.receiveShadow = true;
        cratePositions.forEach((c, idx) => {
          dummy.position.set(c.x, c.y, c.z);
          dummy.rotation.set(0, (idx % 4) * 0.18, 0);
          dummy.scale.setScalar(c.s || 1);
          dummy.updateMatrix();
          iCrate.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iCrate); shootObstacles.push(iCrate);
      }

      if (barrelPositions.length > 0) {
        const brGeo = new THREE.CylinderGeometry(0.42, 0.42, 1.15, 10);
        const iBarrel = new THREE.InstancedMesh(brGeo, matRedMetal, barrelPositions.length);
        barrelPositions.forEach((b, idx) => {
          dummy.position.set(b.x, b.y, b.z);
          dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iBarrel.setMatrixAt(idx, dummy.matrix);
          registerBoxCollider(b.x, b.y, b.z, 0.9, 1.2, 0.9, 0);
        });
        scene.add(iBarrel); shootObstacles.push(iBarrel);
      }

      if (hedgePositions.length > 0) {
        const hGeo = new THREE.BoxGeometry(5.6, 1.3, 1.2);
        const iHedge = new THREE.InstancedMesh(hGeo, matHedge, hedgePositions.length);
        hedgePositions.forEach((h, idx) => {
          dummy.position.set(h.x, h.y, h.z); dummy.rotation.set(0, h.ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iHedge.setMatrixAt(idx, dummy.matrix);
          registerBoxCollider(h.x, h.y, h.z, 5.6, 1.3, 1.2, h.ry);
        });
        scene.add(iHedge); shootObstacles.push(iHedge);
      }

      if (fencePositions.length > 0) {
        const fGeo = new THREE.BoxGeometry(5.4, 1.25, 0.30);
        const iFence = new THREE.InstancedMesh(fGeo, matWood, fencePositions.length);
        fencePositions.forEach((f, idx) => {
          dummy.position.set(f.x, f.y, f.z); dummy.rotation.set(0, f.ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iFence.setMatrixAt(idx, dummy.matrix);
          registerBoxCollider(f.x, f.y, f.z, 5.4, 1.25, 0.30, f.ry);
        });
        scene.add(iFence); shootObstacles.push(iFence);
      }

      if (lampItems.length > 0) {
        const poleGeo = new THREE.CylinderGeometry(0.09, 0.14, 6.8, 6);
        const lampGeo = new THREE.BoxGeometry(1.3, 0.22, 0.40);
        const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
        const iPoles = new THREE.InstancedMesh(poleGeo, matDarkMetal, lampItems.length);
        const iLamps = new THREE.InstancedMesh(lampGeo, lampMat, lampItems.length);
        lampItems.forEach((s, idx) => {
          dummy.position.set(s.x, s.y + 3.4, s.z); dummy.rotation.set(0, s.ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iPoles.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(s.x + Math.sin(s.ry) * 0.65, s.y + 6.7, s.z + Math.cos(s.ry) * 0.65); dummy.updateMatrix();
          iLamps.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iPoles, iLamps);
      }

      if (containerInstances.length > 0) {
        const cGeo = new THREE.BoxGeometry(8.0, 2.94, 3.0);
        const iCont = new THREE.InstancedMesh(cGeo, matContainer, containerInstances.length);
        iCont.castShadow = !isLowEndDevice;
        iCont.receiveShadow = true;
        containerInstances.forEach((c, idx) => {
          dummy.position.set(c.x, c.y, c.z); dummy.rotation.set(0, c.ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iCont.setMatrixAt(idx, dummy.matrix);
          iCont.setColorAt(idx, tmpColor.setHex(c.color));
        });
        if (iCont.instanceColor) iCont.instanceColor.needsUpdate = true;
        scene.add(iCont); shootObstacles.push(iCont); cameraObstacles.push(iCont);
      }

      /* =======================================================================
         15. VEHICLE SPAWNS, LOOT POINTS & ANIMATION UPDATE
         ======================================================================= */
      const defaultModeSelection = {
        br: 'grand',
        clash: 'delhi',
        training: 'delhi'
      };

      const vehicleSpawns = [
        [8,    22],
        [-132, 16],
        [136,  0],
        [6,   148]
      ];

      const lootPoints = [
        [0,    18,   'SCAR'],
        [0,   -148,  'AWM'],
        [-140, 24,   'MP40'],
        [156,  14,   'M1887'],
        [10,   162,  'AK47']
      ];

      function update(dt) {
        texOcean.offset.x += dt * 0.032;
        texOcean.offset.y += dt * 0.016;
      }

      return {
        MAP_HALF,
        BASE_LAND_Y,
        WATER_LEVEL,
        MAP_ZONES,
        MODE_ALLOWED_MAPS,
        defaultModeSelection,
        INDIA_LOCATIONS,
        HOUSE_SITES,
        vehicleSpawns,
        lootPoints,
        wallColliders,
        shootObstacles,
        cameraObstacles,
        platforms,
        jumpTires,
        vendingMachines,
        ziplines,
        mapStructures,
        getTerrainHeight,
        getSupportHeight,
        update
      };
    }
  };
})();
