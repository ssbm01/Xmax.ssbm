/* =========================================================================
   XSHOOT — MERGED LOS SANTOS + FREE FIRE BERMUDA HD MAP (map.js)
   Fixed: 100% Zero Black Textures (Power-of-Two Canvas + Safe Async .jpg Upgrade),
   Bright Free Fire Daylight Palette, Enterable Open-Door 1F/2F Houses,
   Walkable Watchtowers, Hedges, Wooden Fences & Full 5-Zone Los Santos City!
   ========================================================================= */
(() => {
  'use strict';

  const MAP_HALF    = 340;
  const BASE_LAND_Y = 0.5;
  const WATER_LEVEL = -1.6;

  window.XSHOOT_MAP = {
    id: 'los_santos_bermuda',
    name: 'LS • BERMUDA',
    MAP_HALF,
    BASE_LAND_Y,
    WATER_LEVEL,

    build(ctx) {
      const { THREE, scene, isLowEndDevice, bumpMaterials } = ctx;

      // Expand skyDome cleanly around the entire 680x680m hybrid world
      scene.traverse(obj => {
        if (obj.isMesh && obj.geometry && obj.geometry.type === 'SphereGeometry' && obj.material && obj.material.side === THREE.BackSide) {
          obj.scale.setScalar(1.65);
        }
      });

      /* =======================================================================
         1. ZERO-BLACK POWER-OF-TWO HYBRID TEXTURE LOADER
            (Renders bright procedural canvas IMMEDIATELY, then safely blends
             existing .jpg HD textures on load — works on WebGL1 & WebGL2!)
         ======================================================================= */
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

      function makeSafeHdTex(url, rx, ry, fallbackDraw, tintOverlay = null) {
        const size = isLowEndDevice ? 256 : 512;
        const c = document.createElement('canvas');
        c.width = size; c.height = size;
        const g = c.getContext('2d');
        fallbackDraw(g, size, size);

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(rx, ry);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = isLowEndDevice ? 2 : 4;

        if (url) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
              g.clearRect(0, 0, size, size);
              g.drawImage(img, 0, 0, size, size);
              if (tintOverlay) {
                g.fillStyle = tintOverlay;
                g.fillRect(0, 0, size, size);
              }
              tex.needsUpdate = true;
            }
          };
          img.src = url;
        }
        return tex;
      }

      // 1. Free Fire Bermuda + California Hills Daylight Grass & Soil Patches (uses ./grass.jpg safely!)
      const texHills = makeSafeHdTex('./grass.jpg', 34, 34, (g, w, h) => {
        g.fillStyle = '#5e853c'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 110; i++) {
          const x = (i * 67) % w, y = (i * 113) % h, rad = 22 + (i % 34);
          g.fillStyle = i % 3 === 0 ? 'rgba(176,154,104,0.34)' : 'rgba(68,108,42,0.30)';
          g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
        }
        for (let i = 0; i < 1800; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(136,178,78,0.34)' : 'rgba(54,84,32,0.28)';
          g.fillRect((i * 83) % w, (i * 139) % h, 2, 5);
        }
      }, 'rgba(128,154,84,0.16)');

      // 2. Clean Concrete / Stucco / Sidewalk (uses ./wall.jpg safely!)
      const texConcrete = makeSafeHdTex('./wall.jpg', 5, 5, (g, w, h) => {
        g.fillStyle = '#b4bac2'; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(71,85,105,0.22)'; g.lineWidth = 2;
        for (let y = 0; y < h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        for (let i = 0; i < 1200; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(30,41,59,0.10)';
          g.fillRect((i * 41) % w, (i * 89) % h, 3, 3);
        }
      }, 'rgba(226,232,240,0.20)');

      // 3. Plaza Marble / Tile (uses ./marble.jpg safely!)
      const texMarble = makeSafeHdTex('./marble.jpg', 4, 4, (g, w, h) => {
        g.fillStyle = '#ddd6c7'; g.fillRect(0, 0, w, h);
        const s = w / 8;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            g.fillStyle = (r + c) % 2 === 0 ? '#e6dfd0' : '#cfc7b8';
            g.fillRect(c * s + 1, r * s + 1, s - 2, s - 2);
          }
        }
      }, 'rgba(250,245,235,0.14)');

      // 4. Warm Bermuda Brick & Stucco Wall (uses ./bricks.jpg safely!)
      const texBricks = makeSafeHdTex('./bricks.jpg', 2, 1.5, (g, w, h) => {
        g.fillStyle = '#cbb99e'; g.fillRect(0, 0, w, h);
        const bh = 28, bw = 56;
        for (let row = 0; row < h / bh; row++) {
          const off = (row % 2) * (bw / 2);
          for (let col = -1; col <= w / bw; col++) {
            const v = 186 + ((row * 13 + col * 19) % 24);
            g.fillStyle = `rgb(${v},${v - 18},${v - 34})`;
            g.fillRect(col * bw + off + 2, row * bh + 2, bw - 3, bh - 3);
          }
        }
      }, 'rgba(232,216,192,0.18)');

      // 5. Pier & Watchtower Wood Planks (uses ./wood.jpg safely!)
      const texPierWood = makeSafeHdTex('./wood.jpg', 3, 14, (g, w, h) => {
        g.fillStyle = '#9c7144'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 20) {
          g.fillStyle = y % 40 === 0 ? '#ad7f4f' : '#8d643b';
          g.fillRect(0, y, w, 18);
          g.fillStyle = 'rgba(30,18,8,0.36)'; g.fillRect(0, y + 18, w, 2);
        }
      }, 'rgba(180,140,95,0.14)');

      // 6. Crisp US-Style 4-Lane Asphalt (Tire Wear, Double Yellow, Dashed White)
      const texRoad4 = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#333840'; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(18,22,28,0.28)';
        [0.18, 0.36, 0.64, 0.82].forEach(p => g.fillRect(w * p - 7, 0, 14, h));
        for (let i = 0; i < 2000; i++) {
          const v = 46 + ((i * 23) % 26);
          g.fillStyle = `rgba(${v},${v + 2},${v + 4},0.65)`;
          g.fillRect((i * 73) % w, (i * 137) % h, 2, 2);
        }
        g.fillStyle = '#8b95a5'; g.fillRect(0, 0, 11, h); g.fillRect(w - 11, 0, 11, h);
        g.fillStyle = 'rgba(241,245,249,0.85)'; g.fillRect(16, 0, 3.5, h); g.fillRect(w - 19.5, 0, 3.5, h);
        g.fillStyle = '#eab308';
        g.fillRect(w / 2 - 5, 0, 3.5, h);
        g.fillRect(w / 2 + 1.5, 0, 3.5, h);
        g.fillStyle = '#f8fafc';
        for (let y = 12; y < h; y += 64) {
          g.fillRect(w * 0.27, y, 3.5, 32);
          g.fillRect(w * 0.73 - 3.5, y, 3.5, 32);
        }
      }, 1, 14);

      const texRoad2 = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#3a4049'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1500; i++) {
          const v = 52 + ((i * 19) % 24);
          g.fillStyle = `rgba(${v},${v + 2},${v + 4},0.6)`;
          g.fillRect((i * 97) % w, (i * 53) % h, 2, 2);
        }
        g.fillStyle = '#94a3b8'; g.fillRect(0, 0, 9, h); g.fillRect(w - 9, 0, 9, h);
        g.fillStyle = '#eab308';
        for (let y = 10; y < h; y += 52) g.fillRect(w / 2 - 2.5, y, 5, 26);
      }, 1, 10);

      // Transparent Zebra Crosswalk (Zero Z-Fighting!)
      const texCrosswalk = makeCanvasTex(256, 256, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = 'rgba(248,250,252,0.88)';
        for (let i = 34; i < w - 34; i += 22) {
          g.fillRect(i, 4, 10, 24);
          g.fillRect(i, h - 28, 10, 24);
          g.fillRect(4, i, 24, 10);
          g.fillRect(w - 28, i, 24, 10);
        }
      }, 1, 1);

      // Reflective Glass Skyscrapers
      function makeSkyscraperTex(glassDark, glassMid, frameHex, warmTint, cols = 8, rows = 18) {
        return makeCanvasTex(256, 512, (g, w, h) => {
          g.fillStyle = frameHex; g.fillRect(0, 0, w, h);
          const cw = w / cols, ch = h / rows;
          for (let r = 0; r < rows; r++) {
            g.fillStyle = frameHex;
            g.fillRect(0, r * ch, w, ch * 0.25);
            for (let c = 0; c < cols; c++) {
              const seed = (r * 37 + c * 19) % 21;
              const gx = c * cw + 2.2, gy = r * ch + ch * 0.27;
              const gw = cw - 4.4, gh = ch * 0.69;
              const grad = g.createLinearGradient(gx, gy, gx, gy + gh);
              if (seed === 2 || seed === 11) {
                grad.addColorStop(0, glassMid);
                grad.addColorStop(0.55, warmTint);
                grad.addColorStop(1, glassDark);
              } else {
                grad.addColorStop(0, '#85a3bf');
                grad.addColorStop(0.32, glassMid);
                grad.addColorStop(1, glassDark);
              }
              g.fillStyle = grad;
              g.fillRect(gx, gy, gw, gh);
            }
          }
        }, 1, 1);
      }

      const texGlassBlue   = makeSkyscraperTex('#1b344f', '#35587a', '#3a4452', '#8f7e56', 8, 18);
      const texGlassDark   = makeSkyscraperTex('#1f2937', '#334155', '#475569', '#8a7454', 6, 16);
      const texGlassBronze = makeSkyscraperTex('#2d2720', '#54493c', '#3c3630', '#948058', 8, 16);
      const texMazeTower   = makeSkyscraperTex('#1f3850', '#3d5e7d', '#cbd5e1', '#9c926d', 10, 24);

      const texHelipad = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#47505c'; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#eab308'; g.lineWidth = 12;
        g.beginPath(); g.arc(w / 2, h / 2, 92, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#f8fafc';
        g.fillRect(86, 64, 20, 128);
        g.fillRect(150, 64, 20, 128);
        g.fillRect(86, 118, 84, 20);
      }, 1, 1);

      const texSand = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#decba4'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 12) {
          g.fillStyle = 'rgba(182,158,116,0.18)'; g.fillRect(0, y, w, 4);
        }
        for (let i = 0; i < 2000; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(255,248,230,0.34)' : 'rgba(156,134,96,0.26)';
          g.fillRect((i * 61) % w, (i * 113) % h, 2, 2);
        }
      }, 14, 28);

      const texOcean = makeCanvasTex(256, 256, (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#0c5c85'); grad.addColorStop(0.5, '#157aa8'); grad.addColorStop(1, '#0c5c85');
        g.fillStyle = grad; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 160; i++) {
          g.fillStyle = i % 4 === 0 ? 'rgba(219,244,255,0.24)' : 'rgba(34,148,196,0.30)';
          g.fillRect((i * 47) % w, (i * 83) % h, 26 + (i % 40), 3);
        }
      }, 30, 30);

      const texRunway = makeCanvasTex(256, 512, (g, w, h) => {
        g.fillStyle = '#2d323a'; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(15,18,22,0.42)'; g.fillRect(w * 0.34, 60, w * 0.32, h - 120);
        g.fillStyle = 'rgba(241,245,249,0.88)';
        g.fillRect(10, 0, 6, h); g.fillRect(w - 16, 0, 6, h);
        for (let x = 28; x < w - 28; x += 22) {
          g.fillRect(x, 12, 12, 46);
          g.fillRect(x, h - 58, 12, 46);
        }
        for (let y = 78; y < h - 78; y += 52) g.fillRect(w / 2 - 4, y, 8, 30);
        g.font = 'bold 42px sans-serif'; g.textAlign = 'center';
        g.fillText('27', w / 2, 110);
      }, 1, 1);

      const texContainer = makeCanvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#e5e7eb'; g.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 8) {
          g.fillStyle = 'rgba(0,0,0,0.20)'; g.fillRect(x, 0, 3, h);
          g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x + 3, 0, 2, h);
        }
        g.strokeStyle = 'rgba(0,0,0,0.36)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
      }, 2, 1);

      const texBillboard = makeCanvasTex(256, 128, (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#0f172a'); grad.addColorStop(0.55, '#1e293b'); grad.addColorStop(1, '#7c2d12');
        g.fillStyle = grad; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#f59e0b'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
        g.fillStyle = '#fde047'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center';
        g.fillText('LS • BERMUDA', w / 2, 58);
        g.fillStyle = '#f8fafc'; g.font = 'bold 16px sans-serif';
        g.fillText('XSHOOT • EDITION', w / 2, 92);
      }, 1, 1);

      /* =======================================================================
         2. SHARED WORLD ARRAYS & GLOBAL GAMEPLAY HOOKS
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
          id: 'grand', name: 'LS • BERMUDA', tag: 'BIG MAP', isBig: true,
          cx: 0, cz: 10, zoneR: 255, spawnRMin: 42, spawnRMax: 175,
          lobbyPos: [0, 62], lobbyYaw: 0.14,
          desc: 'Merged City + Bermuda • Open Houses, Peak Hills, Beach & Shipyard'
        },
        downtown: {
          id: 'downtown', name: 'DOWNTOWN LS', tag: 'SMALL MAP', isBig: false,
          cx: 0, cz: 20, zoneR: 72, spawnRMin: 24, spawnRMax: 44,
          lobbyPos: [0, 62], lobbyYaw: 0.14,
          desc: '150m Helipad Tower, Glass Skyscrapers & Open Cover Houses'
        },
        vinewood: {
          id: 'vinewood', name: 'PEAK • VINEWOOD', tag: 'SMALL MAP', isBig: false,
          cx: 0, cz: -165, zoneR: 74, spawnRMin: 24, spawnRMax: 45,
          lobbyPos: [0, -154], lobbyYaw: 0.14,
          desc: 'Bermuda Peak 2-Floor Houses, Watchtowers & LOS SANTOS Sign'
        },
        vespucci: {
          id: 'vespucci', name: 'VESPUCCI BEACH', tag: 'SMALL MAP', isBig: false,
          cx: -175, cz: 40, zoneR: 68, spawnRMin: 22, spawnRMax: 42,
          lobbyPos: [-162, 68], lobbyYaw: 0.18,
          desc: 'Golden Beach, Promenade, Wooden Pier & Ferris Wheel'
        },
        eastls: {
          id: 'eastls', name: 'BERMUDA VILLAGE', tag: 'SMALL MAP', isBig: false,
          cx: 222, cz: 62, zoneR: 72, spawnRMin: 22, spawnRMax: 44,
          lobbyPos: [208, 84], lobbyYaw: 0.16,
          desc: 'Enterable 1F/2F Houses, Storm Canal, Bridges & Watchtowers'
        },
        airport: {
          id: 'airport', name: 'SHIPYARD & LSIA', tag: 'SMALL MAP', isBig: false,
          cx: 10, cz: 240, zoneR: 76, spawnRMin: 24, spawnRMax: 46,
          lobbyPos: [-68, 240], lobbyYaw: 0.14,
          desc: 'Runway, Walkable Hangars, Stacked Containers & Port Cranes'
        }
      };

      const MODE_ALLOWED_MAPS = {
        br:       ['grand', 'downtown', 'vinewood', 'vespucci', 'eastls', 'airport'],
        clash:    ['eastls', 'downtown', 'vinewood', 'vespucci', 'airport'],
        training: ['eastls', 'downtown', 'vinewood', 'vespucci', 'airport', 'grand']
      };

      const INDIA_LOCATIONS = [
        { name: 'Downtown LS',     x: 0,    z: 10,   major: true  },
        { name: 'Peak Vinewood',   x: 0,    z: -185, major: true  },
        { name: 'Vespucci Beach',  x: -175, z: 40,   major: true  },
        { name: 'Del Perro Pier',  x: -245, z: 40,   major: false },
        { name: 'LS Storm Canal',  x: 155,  z: 40,   major: false },
        { name: 'Bermuda Village', x: 235,  z: 80,   major: true  },
        { name: 'LSIA Airport',    x: -85,  z: 245,  major: true  },
        { name: 'Shipyard Port',   x: 155,  z: 245,  major: true  }
      ];

      // Loot anchor sites right inside enterable Bermuda houses & key plazas!
      const HOUSE_SITES = [
        { x: -28,  z: 68,   w: 10, d: 10 },
        { x: 222,  z: 18,   w: 8,  d: 8  },
        { x: 256,  z: 18,   w: 8,  d: 8  },
        { x: 222,  z: 132,  w: 8,  d: 8  },
        { x: 256,  z: 132,  w: 8,  d: 8  },
        { x: 180,  z: 16,   w: 8,  d: 8  },
        { x: -42,  z: -146, w: 8,  d: 8  },
        { x: 46,   z: -146, w: 8,  d: 8  },
        { x: -162, z: 22,   w: 10, d: 10 },
        { x: -95,  z: 228,  w: 12, d: 10 },
        { x: 135,  z: 230,  w: 12, d: 10 },
        { x: 185,  z: 215,  w: 12, d: 10 }
      ];

      function smoothstep(e0, e1, v) {
        const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
        return t * t * (3 - 2 * t);
      }

      /* =======================================================================
         3. TERRAIN HEIGHT & MULTI-LEVEL SUPPORT
         ======================================================================= */
      const CANAL_BRIDGES_Z = [-40, 40, 120];

      function getTerrainHeight(x, z) {
        let y = BASE_LAND_Y;

        if (z < -80) {
          const hillT = smoothstep(-80, -255, z);
          const ridge = Math.sin(x * 0.016) * 0.5 + 0.5;
          const sub   = Math.cos(x * 0.032 + z * 0.025) * 0.5 + 0.5;
          const xFade = 1 - smoothstep(235, 315, Math.abs(x));
          const northPeak = (34 + ridge * 11 + sub * 5) * hillT * (0.45 + 0.55 * xFade);
          y += northPeak;
          if (x < -200) {
            const wDrop = smoothstep(-200, -255, x);
            y = y * (1 - wDrop) + (WATER_LEVEL - 0.6) * wDrop;
          }
          return y;
        }

        if (x < -168) {
          const beachT = smoothstep(-168, -214, x);
          return BASE_LAND_Y * (1 - beachT) + (WATER_LEVEL - 0.8) * beachT;
        }

        if (z > 312) {
          const sDrop = smoothstep(312, 340, z);
          return BASE_LAND_Y * (1 - sDrop) + (WATER_LEVEL - 1.0) * sDrop;
        }

        if (z > -95 && z < 235) {
          const dCanal = Math.abs(x - 155);
          if (dCanal < 16) {
            let onBridge = false;
            for (let i = 0; i < CANAL_BRIDGES_Z.length; i++) {
              if (Math.abs(z - CANAL_BRIDGES_Z[i]) < 8.4) { onBridge = true; break; }
            }
            if (!onBridge) {
              const trenchT = 1 - smoothstep(9.5, 15.5, dCanal);
              const zEndFade = smoothstep(-95, -80, z) * (1 - smoothstep(220, 235, z));
              return BASE_LAND_Y - 5.0 * trenchT * zEndFade;
            }
          }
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
            if (currentY >= py - 1.35 && py > h) h = py;
          }
        }
        return h;
      }

      /* =======================================================================
         4. COLLIDER, GEOMETRY & FREE FIRE ENTERABLE HOUSE BUILDERS
         ======================================================================= */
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
        const geo = isZ ? new THREE.BoxGeometry(w, 0.45, len) : new THREE.BoxGeometry(len, 0.45, d);
        const m = new THREE.Mesh(geo, mat);
        m.position.set(cx, (yLow + yHigh) / 2 - 0.22, cz);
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
            minZ: cz - d / 2 - 0.35, maxZ: cz + d / 2 + 0.35,
            rampZ: true,
            y0: highDir === 'north' ? yHigh : yLow,
            y1: highDir === 'north' ? yLow : yHigh
          });
        } else {
          platforms.push({
            minX: cx - w / 2 - 0.35, maxX: cx + w / 2 + 0.35,
            minZ: cz - d / 2 - 0.25, maxZ: cz + d / 2 + 0.25,
            rampX: true,
            y0: highDir === 'west' ? yHigh : yLow,
            y1: highDir === 'west' ? yLow : yHigh
          });
        }
      }

      function regBump(mat, scale) {
        if (bumpMaterials && mat && mat.bumpMap) bumpMaterials.push({ mat, scale });
        return mat;
      }

      // Bright Natural Free Fire + Los Santos Materials (100% Zero Black Bug!)
      const matAsphalt4   = new THREE.MeshStandardMaterial({ map: texRoad4, roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      const matAsphalt2   = new THREE.MeshStandardMaterial({ map: texRoad2, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const matCrosswalk  = new THREE.MeshStandardMaterial({ map: texCrosswalk, transparent: true, alphaTest: 0.2, depthWrite: false, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      const matSidewalk   = new THREE.MeshStandardMaterial({ map: texConcrete, color: 0xcbd2da, roughness: 0.88 });
      const matConcrete   = new THREE.MeshStandardMaterial({ map: texConcrete, color: 0xbac2cc, roughness: 0.86 });
      const matMarbleDeck = new THREE.MeshStandardMaterial({ map: texMarble, color: 0xeee8dc, roughness: 0.65 });
      const matDarkMetal  = new THREE.MeshStandardMaterial({ color: 0x283240, roughness: 0.44, metalness: 0.62 });
      const matWhiteTrim  = new THREE.MeshStandardMaterial({ map: texConcrete, color: 0xf4f1ea, roughness: 0.62 });
      const matPoolWater  = new THREE.MeshStandardMaterial({ map: texOcean, color: 0x38bdf8, roughness: 0.16, metalness: 0.25 });
      const matPierWood   = new THREE.MeshStandardMaterial({ map: texPierWood, color: 0xd4b28c, roughness: 0.84 });
      const matContainer  = new THREE.MeshStandardMaterial({ map: texContainer, roughness: 0.60, metalness: 0.28 });
      const matSkyBlue    = new THREE.MeshStandardMaterial({ map: texGlassBlue, roughness: 0.22, metalness: 0.56, envMapIntensity: 1.25 });
      const matSkyDark    = new THREE.MeshStandardMaterial({ map: texGlassDark, roughness: 0.26, metalness: 0.52, envMapIntensity: 1.20 });
      const matSkyBronze  = new THREE.MeshStandardMaterial({ map: texGlassBronze, roughness: 0.28, metalness: 0.50, envMapIntensity: 1.15 });
      const matMaze       = new THREE.MeshStandardMaterial({ map: texMazeTower, roughness: 0.20, metalness: 0.60, envMapIntensity: 1.35 });
      const matRoofTop    = new THREE.MeshStandardMaterial({ map: texConcrete, color: 0x525d6b, roughness: 0.88 });
      const matClayRoof   = new THREE.MeshStandardMaterial({ map: texBricks, color: 0xa64b2a, roughness: 0.84 });
      const matHelipad    = new THREE.MeshStandardMaterial({ map: texHelipad, roughness: 0.74, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const matRedTrim    = new THREE.MeshStandardMaterial({ color: 0xb83232, roughness: 0.52 });
      const matYellowTrim = new THREE.MeshStandardMaterial({ color: 0xd9a426, roughness: 0.48 });
      const matGrass      = regBump(new THREE.MeshStandardMaterial({ map: texHills, color: 0xdce3c5, bumpMap: texHills, bumpScale: 0.08, roughness: 0.94 }), 0.08);
      const matSand       = new THREE.MeshStandardMaterial({ map: texSand, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      const matOcean      = new THREE.MeshStandardMaterial({ map: texOcean, roughness: 0.18, metalness: 0.34, envMapIntensity: 1.25 });
      const matTarmac     = new THREE.MeshStandardMaterial({ map: texConcrete, color: 0x4b535e, roughness: 0.90 });
      const matRunway     = new THREE.MeshStandardMaterial({ map: texRunway, roughness: 0.86, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const matWarehouse  = new THREE.MeshStandardMaterial({ map: texBricks, color: 0xa6adb5, roughness: 0.84 });
      const matBermudaWall= new THREE.MeshStandardMaterial({ map: texBricks, color: 0xe6dac6, roughness: 0.82 });
      const matBermudaMint= new THREE.MeshStandardMaterial({ map: texConcrete, color: 0xcfe0d2, roughness: 0.82 });
      const matHedge      = new THREE.MeshStandardMaterial({ color: 0x3f6e33, roughness: 0.92 });

      // FREE FIRE BERMUDA ENTERABLE HOUSE BUILDER (Open Doorways, Windows, Interior Cover & 2F Roof Ramp!)
      function addEnterableBermudaHouse(cx, cz, w = 11.6, d = 9.6, twoStory = false, wallMat = matBermudaWall) {
        const gy = getTerrainHeight(cx, cz);
        const h1 = 4.0, t = 0.55;
        const doorW = 2.8, winW = 2.6;

        // Raised concrete foundation + walkable floor
        addSolidBox(cx, gy + 0.18, cz, w + 0.4, 0.36, d + 0.4, matMarbleDeck, false, false, '#dfd3be');
        const floorY = gy + 0.36;
        platforms.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, y: floorY });

        // Front Wall (+Z) with wide open doorway in center
        const sideW = (w - doorW) / 2;
        addSolidBox(cx - w / 2 + sideW / 2, floorY + h1 / 2, cz + d / 2, sideW, h1, t, wallMat, false, true);
        addSolidBox(cx + w / 2 - sideW / 2, floorY + h1 / 2, cz + d / 2, sideW, h1, t, wallMat, false, true);
        addSolidBox(cx, floorY + h1 - 0.55, cz + d / 2, doorW, 1.1, t, wallMat, false, false);

        // Back Wall (-Z) with wide open back door (lets you run straight through like Free Fire houses!)
        addSolidBox(cx - w / 2 + sideW / 2, floorY + h1 / 2, cz - d / 2, sideW, h1, t, wallMat, false, true);
        addSolidBox(cx + w / 2 - sideW / 2, floorY + h1 / 2, cz - d / 2, sideW, h1, t, wallMat, false, true);
        addSolidBox(cx, floorY + h1 - 0.55, cz - d / 2, doorW, 1.1, t, wallMat, false, false);

        // Left (-X) & Right (+X) Walls with Open Shooting Windows (low sill = 1.05m for peek & cover!)
        const sideD = (d - winW) / 2;
        [-1, 1].forEach(sx => {
          const wx = cx + sx * (w / 2);
          addSolidBox(wx, floorY + h1 / 2, cz - d / 2 + sideD / 2, t, h1, sideD, wallMat, false, true);
          addSolidBox(wx, floorY + h1 / 2, cz + d / 2 - sideD / 2, t, h1, sideD, wallMat, false, true);
          // Window sill (gives waist-high cover & lets bullets pass through the window!)
          addSolidBox(wx, floorY + 0.55, cz, t, 1.1, winW, wallMat, false, true);
          // Window header
          addSolidBox(wx, floorY + h1 - 0.45, cz, t, 0.9, winW, wallMat, false, false);
        });

        // Interior Wooden Crate Cover inside house
        addSolidBox(cx - w * 0.24, floorY + 0.6, cz - d * 0.16, 1.5, 1.2, 1.5, matPierWood, false, true);

        const roofY = floorY + h1;
        if (twoStory) {
          // Walkable 2nd Floor Slab / Open Sniper Roof Terrace with Waist-High Parapet!
          addSolidBox(cx, roofY + 0.2, cz, w + 0.4, 0.4, d + 0.4, matConcrete, false, false);
          const deckY = roofY + 0.4;
          platforms.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, y: deckY });

          // Waist-high rooftop cover walls (leaving east ramp opening clear!)
          addSolidBox(cx, deckY + 0.55, cz - d / 2, w, 1.1, 0.4, wallMat, false, false);
          addSolidBox(cx, deckY + 0.55, cz + d / 2, w, 1.1, 0.4, wallMat, false, false);
          addSolidBox(cx - w / 2, deckY + 0.55, cz, 0.4, 1.1, d, wallMat, false, false);
          // Mini upper room shelter on west half of roof
          addSolidBox(cx - w * 0.22, deckY + 1.6, cz - d * 0.15, w * 0.42, 3.2, d * 0.52, wallMat, false, false);
          const miniRoof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, 0.35, d * 0.58), matClayRoof);
          miniRoof.position.set(cx - w * 0.22, deckY + 3.35, cz - d * 0.15);
          scene.add(miniRoof);

          // Exterior Walkable Staircase Ramp on East side up to 2nd Floor!
          addRamp(cx + w / 2 + 1.5, cz, 2.4, d - 1.2, floorY, deckY, 'north', matPierWood);
        } else {
          // Sloped Bermuda Terracotta Roof (Walkable via Jump Tire or Ramp)
          addSolidBox(cx, roofY + 0.18, cz, w + 0.6, 0.36, d + 0.6, matClayRoof, false, false);
          const pitchRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 2.2, 4), matClayRoof);
          pitchRoof.rotation.y = Math.PI / 4;
          pitchRoof.position.set(cx, roofY + 1.45, cz);
          scene.add(pitchRoof);
          platforms.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, y: roofY + 0.38 });
        }
      }

      // CLASSIC FREE FIRE WOODEN SNIPER WATCHTOWER (Walkable Ramp + Covered Top!)
      function addWatchtower(cx, cz) {
        const gy = getTerrainHeight(cx, cz);
        const topY = gy + 4.8;
        // 4 Wooden Corner Stilts
        [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]].forEach(([ox, oz]) => {
          addSolidBox(cx + ox, gy + 2.4, cz + oz, 0.36, 4.8, 0.36, matPierWood, false, true);
        });
        // Lookout Floor + Half-Wall Sniper Cover
        addSolidBox(cx, topY - 0.18, cz, 5.0, 0.36, 5.0, matPierWood, false, false, '#a16207');
        platforms.push({ minX: cx - 2.6, maxX: cx + 2.6, minZ: cz - 2.6, maxZ: cz + 2.6, y: topY });
        addSolidBox(cx, topY + 0.55, cz - 2.35, 4.8, 1.1, 0.25, matPierWood, false, false);
        addSolidBox(cx - 2.35, topY + 0.55, cz, 0.25, 1.1, 4.8, matPierWood, false, false);
        addSolidBox(cx + 2.35, topY + 0.55, cz, 0.25, 1.1, 4.8, matPierWood, false, false);
        // Canopy Roof
        const cap = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.4, 4), matClayRoof);
        cap.rotation.y = Math.PI / 4;
        cap.position.set(cx, topY + 3.4, cz);
        scene.add(cap);
        // Walkable South Ramp up into Watchtower!
        addRamp(cx, cz + 4.8, 2.0, 4.6, gy + 0.1, topY, 'north', matPierWood);
      }

      // Instanced Prop Collectors
      const palmPositions      = [];
      const pinePositions      = [];
      const hedgePositions     = [];
      const fencePositions     = [];
      const streetlightItems   = [];
      const hydrantPositions   = [];
      const trafficLightItems  = [];
      const acUnitPositions    = [];
      const containerInstances = [];
      const pillarPositions    = [];

      /* =======================================================================
         5. BASE TERRAIN MESH, OCEAN & MINIMAP ZONE PLATES
         ======================================================================= */
      const terrainSeg = isLowEndDevice ? 88 : 116;
      const terrainGeo = new THREE.PlaneGeometry(MAP_HALF * 2.12, MAP_HALF * 2.12, terrainSeg, terrainSeg);
      terrainGeo.rotateX(-Math.PI / 2);
      const tPos = terrainGeo.attributes.position;
      for (let i = 0; i < tPos.count; i++) {
        tPos.setY(i, getTerrainHeight(tPos.getX(i), tPos.getZ(i)));
      }
      terrainGeo.computeVertexNormals();
      const terrainMesh = new THREE.Mesh(terrainGeo, matGrass);
      terrainMesh.receiveShadow = true;
      scene.add(terrainMesh);

      const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), matOcean);
      oceanMesh.rotation.x = -Math.PI / 2;
      oceanMesh.position.set(-140, WATER_LEVEL, 40);
      scene.add(oceanMesh);

      mapStructures.push({ x: -285, z: 30,  w: 170, d: 640, color: '#0ea5e9' });
      mapStructures.push({ x: -178, z: 60,  w: 68,  d: 390, color: '#decba4' });
      mapStructures.push({ x: 0,    z: 30,  w: 280, d: 220, color: '#475569' });
      mapStructures.push({ x: 155,  z: 70,  w: 24,  d: 330, color: '#1e3a5f' });
      mapStructures.push({ x: -75,  z: 245, w: 205, d: 145, color: '#475569' });
      mapStructures.push({ x: 155,  z: 245, w: 200, d: 145, color: '#64748b' });

      /* =======================================================================
         6. ROAD NETWORK, SIDEWALKS, INTERSECTIONS & TRAFFIC WAYPOINTS
         ======================================================================= */
      const nsAvenues = [-112, -56, 0, 56, 112];
      const ewAvenues = [-72, -16, 40, 96, 144];

      const downtownPad = new THREE.Mesh(new THREE.BoxGeometry(276, 0.16, 232), matSidewalk);
      downtownPad.position.set(0, BASE_LAND_Y + 0.04, 34);
      downtownPad.receiveShadow = true;
      scene.add(downtownPad);
      platforms.push({ minX: -138, maxX: 138, minZ: -82, maxZ: 150, y: BASE_LAND_Y + 0.12 });

      nsAvenues.forEach(ax => {
        const len = 232;
        const r = new THREE.Mesh(new THREE.PlaneGeometry(16, len), matAsphalt4);
        r.rotation.x = -Math.PI / 2;
        r.position.set(ax, BASE_LAND_Y + 0.16, 34);
        r.receiveShadow = true;
        scene.add(r);
        mapStructures.push({ x: ax, z: 34, w: 15, d: len, color: '#1f2937' });
        for (let z = -66; z <= 136; z += 28) {
          if (ewAvenues.some(ez => Math.abs(z - ez) < 13)) continue;
          streetlightItems.push({ x: ax - 9.2, y: BASE_LAND_Y + 0.12, z, ry: Math.PI / 2 });
          streetlightItems.push({ x: ax + 9.2, y: BASE_LAND_Y + 0.12, z, ry: -Math.PI / 2 });
          if ((Math.abs(z) % 56) < 28) {
            palmPositions.push({ x: ax - 10.6, y: BASE_LAND_Y + 0.12, z: z + 8, s: 1.05 });
            palmPositions.push({ x: ax + 10.6, y: BASE_LAND_Y + 0.12, z: z - 8, s: 1.0 });
          }
        }
      });

      ewAvenues.forEach(az => {
        const isBridgeAve = (az === 40 || az === -16 || az === 96);
        const startX = -152;
        const endX   = 137;
        const len    = endX - startX;
        const cx     = (startX + endX) / 2;
        const r = new THREE.Mesh(new THREE.PlaneGeometry(16, len), matAsphalt4);
        r.rotation.x = -Math.PI / 2;
        r.rotation.z = Math.PI / 2;
        r.position.set(cx, BASE_LAND_Y + 0.22, az);
        r.receiveShadow = true;
        scene.add(r);
        mapStructures.push({ x: cx, z: az, w: len, d: 15, color: '#1f2937' });
        if (isBridgeAve) {
          for (let x = -132; x <= 128; x += 36) {
            if (nsAvenues.some(nx => Math.abs(x - nx) < 13)) continue;
            hydrantPositions.push({ x, y: BASE_LAND_Y + 0.12, z: az + 9.4 });
          }
        }
      });

      nsAvenues.forEach(ax => {
        ewAvenues.forEach(az => {
          const cw = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 17.2), matCrosswalk);
          cw.rotation.x = -Math.PI / 2;
          cw.position.set(ax, BASE_LAND_Y + 0.28, az);
          scene.add(cw);
          trafficLightItems.push({ x: ax + 9.2, y: BASE_LAND_Y + 0.12, z: az + 9.2, ry: Math.PI });
          trafficLightItems.push({ x: ax - 9.2, y: BASE_LAND_Y + 0.12, z: az - 9.2, ry: 0 });
          window.roadWaypoints.push({ x: ax, y: BASE_LAND_Y + 0.22, z: az, zone: 'downtown' });
        });
      });

      /* =======================================================================
         7. ZONE 1: DOWNTOWN LOS SANTOS + CENTRAL PARK OPEN BERMUDA HOUSE
         ======================================================================= */
      function buildDowntown() {
        const gy = BASE_LAND_Y;
        const skyMats = [matSkyBlue, matSkyDark, matSkyBronze];

        // ICONIC 150m MAZE BANK TOWER
        const mx = 28, mz = 12;
        addSolidBox(mx, gy + 1.5, mz, 28, 3.0, 28, matMarbleDeck, false, true, '#94a3b8');
        platforms.push({ minX: mx - 14, maxX: mx + 14, minZ: mz - 14, maxZ: mz + 14, y: gy + 3.0 });
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 10.6, 144, 22), matMaze);
        shaft.position.set(mx, gy + 3 + 72, mz);
        shaft.castShadow = !isLowEndDevice;
        shaft.receiveShadow = true;
        scene.add(shaft);
        shootObstacles.push(shaft); cameraObstacles.push(shaft);
        registerBoxCollider(mx, gy + 75, mz, 19.6, 148, 19.6, 0);
        mapStructures.push({ x: mx, z: mz, w: 22, d: 22, color: '#facc15' });

        const crown = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 9.8, 5.5, 22), matMarbleDeck);
        crown.position.set(mx, gy + 147.5, mz);
        const redRim = new THREE.Mesh(new THREE.CylinderGeometry(12.4, 12.4, 1.1, 22), matRedTrim);
        redRim.position.set(mx, gy + 150.4, mz);
        const helipad = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.4, 0.3, 22), matHelipad);
        helipad.position.set(mx, gy + 151.05, mz);
        scene.add(crown, redRim, helipad);
        platforms.push({ minX: mx - 11.5, maxX: mx + 11.5, minZ: mz - 11.5, maxZ: mz + 11.5, y: gy + 151.2 });

        const blockCentersX = [-84, -28, 28, 84];
        const blockCentersZ = [-44, 12, 68, 120];
        let bIdx = 0;

        blockCentersX.forEach(bx => {
          blockCentersZ.forEach(bz => {
            if (bx === 28 && bz === 12) return;
            if (bx === -28 && bz === 68) {
              // Downtown Park with Bermuda-Style Open 2-Story House + Hedges!
              addSolidBox(bx, gy + 0.18, bz, 32, 0.36, 32, matMarbleDeck, false, false, '#4ade80');
              addEnterableBermudaHouse(bx, bz, 12.0, 10.0, true, matBermudaMint);
              hedgePositions.push({ x: bx - 13, y: gy + 0.7, z: bz - 12, ry: 0 }, { x: bx + 13, y: gy + 0.7, z: bz + 12, ry: 0 });
              palmPositions.push({ x: bx - 12, y: gy + 0.36, z: bz + 12, s: 1.05 }, { x: bx + 12, y: gy + 0.36, z: bz - 12, s: 1.05 });
              return;
            }
            if (bx === 28 && bz === 68) {
              // Open Tactical Square with Watchtower + Low Cover Fences
              addSolidBox(bx, gy + 0.18, bz, 30, 0.36, 30, matMarbleDeck, false, false, '#86efac');
              addWatchtower(bx, bz);
              fencePositions.push({ x: bx - 10, y: gy + 0.7, z: bz + 8, ry: 0 }, { x: bx + 10, y: gy + 0.7, z: bz - 8, ry: Math.PI / 2 });
              return;
            }

            bIdx++;
            const subOffsets = (bIdx % 2 === 0)
              ? [[-9.5, -7.2, 14.5, 13.5], [9.5, 7.2, 14.5, 13.5]]
              : [[0, 0, 25, 22]];

            subOffsets.forEach(([ox, oz, bw, bd], si) => {
              const distCenter = Math.hypot(bx + ox, bz + oz);
              const baseH = distCenter < 75 ? 80 : 44;
              const h = baseH + ((bIdx * 23 + si * 19) % 44);
              const mat = skyMats[(bIdx + si) % skyMats.length];
              const tx = bx + ox, tz = bz + oz;

              addSolidBox(tx, gy + h / 2, tz, bw, h, bd, mat, true, true, '#60a5fa');
              const cap = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.5, 0.9, bd + 0.5), matRoofTop);
              cap.position.set(tx, gy + h + 0.4, tz);
              scene.add(cap);
              platforms.push({ minX: tx - bw / 2, maxX: tx + bw / 2, minZ: tz - bd / 2, maxZ: tz + bd / 2, y: gy + h + 0.85 });

              let topY = gy + h + 0.85;
              if (h > 72) {
                const sh = 12 + (bIdx % 10);
                addSolidBox(tx, topY + sh / 2, tz, bw * 0.68, sh, bd * 0.68, mat, false, false);
                topY += sh;
              }

              acUnitPositions.push({ x: tx - bw * 0.18, y: topY + 0.9, z: tz + bd * 0.12 });
              acUnitPositions.push({ x: tx + bw * 0.16, y: topY + 0.9, z: tz - bd * 0.14 });

              if (h < 78 && (bIdx + si) % 3 === 0) {
                const bb = new THREE.Mesh(
                  new THREE.BoxGeometry(11.5, 5.2, 0.5),
                  new THREE.MeshBasicMaterial({ map: texBillboard })
                );
                bb.position.set(tx, topY + 3.4, tz + bd * 0.36);
                scene.add(bb);
              }
            });
          });
        });

        addVendingMachine(-10, 48, 0, gy + 0.12);
        addVendingMachine(44, -24, Math.PI, gy + 0.12);
        addJumpTire(11, 20, gy + 0.12);
        addJumpTire(-10, -24, gy + 0.12);
      }

      /* =======================================================================
         8. ZONE 2: PEAK • VINEWOOD HILLS (BRIGHT SIGN + ENTERABLE PEAK HOUSES!)
         ======================================================================= */
      function buildVinewoodHills() {
        const FONT_5X7 = {
          L: ['10000','10000','10000','10000','10000','10000','11111'],
          O: ['01110','10001','10001','10001','10001','10001','01110'],
          S: ['01111','10000','10000','01110','00001','00001','11110'],
          A: ['01110','10001','10001','11111','10001','10001','10001'],
          N: ['10001','11001','10101','10011','10001','10001','10001'],
          T: ['11111','00100','00100','00100','00100','00100','00100']
        };
        const word = 'LOS SANTOS';
        const signGroup = new THREE.Group();
        // Crisp bright white sign with subtle self-illumination so it NEVER appears dark/black!
        const signMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x64748b, emissiveIntensity: 0.25, roughness: 0.35 });

        const voxel = 2.0;
        const letterStep = 13.0;
        const startX = -((word.length - 1) * letterStep) / 2;
        const signZ = -228;

        for (let li = 0; li < word.length; li++) {
          const ch = word[li];
          const grid = FONT_5X7[ch];
          if (!grid) continue;
          const lx = startX + li * letterStep;
          const baseH = getTerrainHeight(lx, signZ) + 1.5;

          const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 12, 0.6), matDarkMetal);
          strutL.position.set(lx - 3.2, baseH + 3.5, signZ - 1.2);
          const strutR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 12, 0.6), matDarkMetal);
          strutR.position.set(lx + 3.2, baseH + 3.5, signZ - 1.2);
          signGroup.add(strutL, strutR);

          for (let r = 0; r < 7; r++) {
            for (let c = 0; c < 5; c++) {
              if (grid[r][c] === '1') {
                const bx = new THREE.Mesh(new THREE.BoxGeometry(voxel, voxel, 1.3), signMat);
                bx.position.set(lx + (c - 2) * voxel, baseH + (6 - r) * voxel + 2.0, signZ);
                signGroup.add(bx);
              }
            }
          }
        }
        scene.add(signGroup);
        mapStructures.push({ x: 0, z: signZ, w: 126, d: 6, color: '#ffffff' });

        // Winding Hill Road
        const splinePts = [
          new THREE.Vector3(-125, 0, -82),
          new THREE.Vector3(-95,  0, -130),
          new THREE.Vector3(-35,  0, -154),
          new THREE.Vector3(38,   0, -148),
          new THREE.Vector3(105,  0, -172),
          new THREE.Vector3(155,  0, -120),
          new THREE.Vector3(112,  0, -82)
        ];
        const hillCurve = new THREE.CatmullRomCurve3(splinePts);
        const segs = 68, roadHalfW = 5.0;
        const rVerts = [], rUVs = [], rIndices = [];
        for (let i = 0; i <= segs; i++) {
          const t = i / segs;
          const pt = hillCurve.getPoint(t);
          const tan = hillCurve.getTangent(t);
          const nx = -tan.z, nz = tan.x;
          const nl = Math.hypot(nx, nz) || 1;
          const lx = pt.x + (nx / nl) * roadHalfW, lz = pt.z + (nz / nl) * roadHalfW;
          const rx = pt.x - (nx / nl) * roadHalfW, rz = pt.z - (nz / nl) * roadHalfW;
          const ly = getTerrainHeight(lx, lz) + 0.28;
          const ry = getTerrainHeight(rx, rz) + 0.28;
          rVerts.push(lx, ly, lz, rx, ry, rz);
          rUVs.push(0, t * 18, 1, t * 18);
          if (i < segs) {
            const b = i * 2;
            rIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          }
          if (i % 8 === 0) {
            window.roadWaypoints.push({ x: pt.x, y: (ly + ry) / 2, z: pt.z, zone: 'vinewood' });
            mapStructures.push({ x: pt.x, z: pt.z, w: 9, d: 9, color: '#374151' });
          }
        }
        const hillRoadGeo = new THREE.BufferGeometry();
        hillRoadGeo.setAttribute('position', new THREE.Float32BufferAttribute(rVerts, 3));
        hillRoadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUVs, 2));
        hillRoadGeo.setIndex(rIndices);
        hillRoadGeo.computeVertexNormals();
        const hillRoadMesh = new THREE.Mesh(hillRoadGeo, matAsphalt2);
        hillRoadMesh.receiveShadow = true;
        scene.add(hillRoadMesh);

        // FREE FIRE BERMUDA PEAK ENTERABLE 2-FLOOR HOUSES + WATCHTOWERS ON HILLSIDE!
        addEnterableBermudaHouse(-42, -146, 12.0, 9.6, true, matBermudaWall);
        addEnterableBermudaHouse(46,  -146, 12.0, 9.6, true, matBermudaMint);
        addEnterableBermudaHouse(-98, -118, 10.6, 8.8, false, matBermudaWall);
        addEnterableBermudaHouse(86,  -118, 10.6, 8.8, false, matBermudaWall);
        addWatchtower(-12, -184);
        addWatchtower(72,  -176);

        // Luxury Infinity Pool Villa at West & East Ridge
        [{ x: -135, z: -162 }, { x: 144, z: -162 }].forEach(v => {
          const vy = getTerrainHeight(v.x, v.z);
          addSolidBox(v.x, vy - 2.2, v.z, 22, 6.2, 16, matMarbleDeck, false, true, '#cbd5e1');
          const deckY = vy + 0.9;
          platforms.push({ minX: v.x - 11, maxX: v.x + 11, minZ: v.z - 8, maxZ: v.z + 8, y: deckY });
          addRamp(v.x + 4, v.z + 9.5, 4.5, 3.2, getTerrainHeight(v.x + 4, v.z + 11), deckY, 'north', matConcrete);
          addSolidBox(v.x - 3, deckY + 2.4, v.z - 2.2, 13, 4.8, 9, matWhiteTrim, false, true, '#ffffff');
          addSolidBox(v.x + 5, deckY + 3.6, v.z - 2.6, 8, 7.2, 8, matWhiteTrim, false, true);
          const pool = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.28, 4.5), matPoolWater);
          pool.position.set(v.x - 2, deckY + 0.18, v.z + 4.8);
          scene.add(pool);
          palmPositions.push({ x: v.x + 8.5, y: deckY, z: v.z + 5.2, s: 0.95 });
        });

        // Natural Hillside Pines & Green Cover Hedges
        for (let i = 0; i < 66; i++) {
          const px = -235 + ((i * 89) % 470);
          const pz = -305 + ((i * 53) % 210);
          if (Math.abs(pz - signZ) < 16 && Math.abs(px) < 75) continue;
          if (Math.hypot(px + 42, pz + 146) < 16 || Math.hypot(px - 46, pz + 146) < 16) continue;
          const py = getTerrainHeight(px, pz);
          if (py > BASE_LAND_Y + 1) pinePositions.push({ x: px, y: py, z: pz, s: 0.9 + (i % 4) * 0.22 });
        }
        [[-22, -162], [22, -162], [-66, -158], [66, -158]].forEach(([hx, hz]) => {
          hedgePositions.push({ x: hx, y: getTerrainHeight(hx, hz) + 0.65, z: hz, ry: 0 });
        });

        addVendingMachine(-8, -156, 0, getTerrainHeight(-8, -156));
        addJumpTire(14, -156, getTerrainHeight(14, -156));
      }

      /* =======================================================================
         9. ZONE 3: VESPUCCI BEACH, PROMENADE, WOODEN PIER & FERRIS WHEEL
         ======================================================================= */
      let ferrisWheelPivot = null;
      function buildVespucciBeach() {
        const gy = BASE_LAND_Y;

        const sandGeo = new THREE.PlaneGeometry(78, 360, 18, 36);
        sandGeo.rotateX(-Math.PI / 2);
        const sPos = sandGeo.attributes.position;
        for (let i = 0; i < sPos.count; i++) {
          const wx = sPos.getX(i) - 178;
          const wz = sPos.getZ(i) + 65;
          sPos.setY(i, getTerrainHeight(wx, wz) + 0.04);
        }
        sandGeo.computeVertexNormals();
        const sandStrip = new THREE.Mesh(sandGeo, matSand);
        sandStrip.position.set(-178, 0, 65);
        sandStrip.receiveShadow = true;
        scene.add(sandStrip);

        const prom = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.35, 310), matMarbleDeck);
        prom.position.set(-150, gy + 0.16, 45);
        prom.receiveShadow = true;
        scene.add(prom);
        platforms.push({ minX: -154.5, maxX: -145.5, minZ: -110, maxZ: 200, y: gy + 0.34 });

        for (let z = -90; z <= 180; z += 22) {
          palmPositions.push({ x: -156, y: gy, z, s: 1.15 });
          streetlightItems.push({ x: -146.5, y: gy + 0.3, z: z + 11, ry: -Math.PI / 2 });
        }

        const shopTints = [0xd8a898, 0xa2c0ca, 0xdfc99c, 0xc8a8b0, 0xa8c2b2, 0xd8b498];
        for (let i = 0; i < 10; i++) {
          const sz = -75 + i * 26;
          if (Math.abs(sz - 40) < 16) continue;
          const sh = (i % 2 === 0) ? 7.2 : 10.2;
          const shopMat = new THREE.MeshStandardMaterial({ map: texBricks, color: shopTints[i % shopTints.length], roughness: 0.82 });
          addSolidBox(-136, gy + sh / 2, sz, 11, sh, 16, shopMat, false, true, '#d8b498');
          platforms.push({ minX: -141.5, maxX: -130.5, minZ: sz - 8, maxZ: sz + 8, y: gy + sh });
          const awning = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.32, 14), matClayRoof);
          awning.position.set(-143, gy + 3.3, sz); awning.rotation.z = 0.25;
          scene.add(awning);
        }

        const pierY = gy + 2.0;
        const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(96, 0.55, 13.5), matPierWood);
        pierDeck.position.set(-230, pierY - 0.25, 40);
        pierDeck.receiveShadow = true;
        scene.add(pierDeck); shootObstacles.push(pierDeck);
        platforms.push({ minX: -278, maxX: -182, minZ: 33.2, maxZ: 46.8, y: pierY });
        mapStructures.push({ x: -230, z: 40, w: 96, d: 13.5, color: '#a16207' });

        addRamp(-174.5, 40, 15.0, 12.0, gy + 0.04, pierY, 'west', matPierWood);

        const pilingGeo = new THREE.CylinderGeometry(0.32, 0.36, 7.0, 6);
        const pilingMat = new THREE.MeshStandardMaterial({ map: texPierWood, color: 0x7c5c3e, roughness: 0.90 });
        for (let px = -188; px >= -274; px -= 14) {
          [-5.6, 5.6].forEach(oz => {
            const p = new THREE.Mesh(pilingGeo, pilingMat);
            p.position.set(px, pierY - 3.6, 40 + oz);
            scene.add(p);
          });
        }
        addSolidBox(-230, pierY + 0.65, 33.4, 94, 1.1, 0.35, pilingMat, false, true);
        addSolidBox(-230, pierY + 0.65, 46.6, 94, 1.1, 0.35, pilingMat, false, true);

        const fwX = -266, fwZ = 40, fwR = 13.5, hubY = pierY + 16.0;
        [-3.6, 3.6].forEach(oz => {
          const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 18, 0.65), matWhiteTrim);
          leg1.position.set(fwX - 3.5, pierY + 8.2, fwZ + oz); leg1.rotation.z = -0.22;
          const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 18, 0.65), matWhiteTrim);
          leg2.position.set(fwX + 3.5, pierY + 8.2, fwZ + oz); leg2.rotation.z = 0.22;
          scene.add(leg1, leg2);
        });

        ferrisWheelPivot = new THREE.Group();
        ferrisWheelPivot.position.set(fwX, hubY, fwZ);
        const rimGeo = new THREE.TorusGeometry(fwR, 0.32, 8, 28);
        const rimL = new THREE.Mesh(rimGeo, matYellowTrim); rimL.position.z = -2.2;
        const rimR = new THREE.Mesh(rimGeo, matYellowTrim); rimR.position.z = 2.2;
        ferrisWheelPivot.add(rimL, rimR);

        const gondolaColors = [0xc94444, 0x3884a8, 0xd4a438, 0x428a58, 0x7d5894, 0xcc7638];
        const spokeGeo = new THREE.BoxGeometry(0.22, fwR * 2, 0.22);
        const gondGeo  = new THREE.BoxGeometry(2.0, 2.0, 3.6);
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          if (k < 6) {
            const spL = new THREE.Mesh(spokeGeo, matWhiteTrim); spL.rotation.z = ang; spL.position.z = -2.2;
            const spR = new THREE.Mesh(spokeGeo, matWhiteTrim); spR.rotation.z = ang; spR.position.z = 2.2;
            ferrisWheelPivot.add(spL, spR);
          }
          const cab = new THREE.Mesh(gondGeo, new THREE.MeshStandardMaterial({ color: gondolaColors[k % gondolaColors.length], roughness: 0.45 }));
          cab.position.set(Math.cos(ang) * fwR, Math.sin(ang) * fwR, 0);
          ferrisWheelPivot.add(cab);
        }
        scene.add(ferrisWheelPivot);

        addVendingMachine(-152, 56, Math.PI / 2, gy + 0.34);
        addJumpTire(-194, 40, pierY);
      }

      /* =======================================================================
         10. ZONE 4: CONCRETE STORM CANAL + BERMUDA VILLAGE (ALL OPEN HOUSES!)
         ======================================================================= */
      function buildCanalAndEastLS() {
        const gy = BASE_LAND_Y;
        const canalX = 155;

        const canalBed = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 326), matConcrete);
        canalBed.position.set(canalX, gy - 5.1, 70); canalBed.receiveShadow = true;
        const canalWater = new THREE.Mesh(new THREE.PlaneGeometry(8, 324), matPoolWater);
        canalWater.rotation.x = -Math.PI / 2; canalWater.position.set(canalX, gy - 4.78, 70);
        scene.add(canalBed, canalWater);

        const wallGeo = new THREE.BoxGeometry(7.2, 0.6, 326);
        const bankW = new THREE.Mesh(wallGeo, matConcrete);
        bankW.position.set(canalX - 13.0, gy - 2.5, 70); bankW.rotation.z = -0.68;
        const bankE = new THREE.Mesh(wallGeo, matConcrete);
        bankE.position.set(canalX + 13.0, gy - 2.5, 70); bankE.rotation.z = 0.68;
        scene.add(bankW, bankE);

        const curbSegs = [[-90, -50], [-30, -8], [8, 30], [50, 110], [130, 225]];
        curbSegs.forEach(([z0, z1]) => {
          const cz = (z0 + z1) / 2;
          const clen = z1 - z0;
          addSolidBox(canalX - 14.5, gy + 0.45, cz, 0.8, 0.9, clen, matConcrete, false, true);
          addSolidBox(canalX + 14.5, gy + 0.45, cz, 0.8, 0.9, clen, matConcrete, false, true);
        });
        addRamp(canalX - 10.5, 0, 11.0, 9.0, gy - 4.85, gy + 0.1, 'west', matConcrete);

        CANAL_BRIDGES_Z.forEach(bz => {
          const connW = new THREE.Mesh(new THREE.PlaneGeometry(16, 26), matAsphalt4);
          connW.rotation.x = -Math.PI / 2; connW.rotation.z = Math.PI / 2;
          connW.position.set(125, gy + 0.24, bz);
          const connE = new THREE.Mesh(new THREE.PlaneGeometry(16, 24), matAsphalt4);
          connE.rotation.x = -Math.PI / 2; connE.rotation.z = Math.PI / 2;
          connE.position.set(184, gy + 0.24, bz);
          scene.add(connW, connE);
          mapStructures.push({ x: 155, z: bz, w: 84, d: 15, color: '#1f2937' });

          const brDeck = new THREE.Mesh(new THREE.BoxGeometry(36, 0.8, 16.0), matAsphalt4);
          brDeck.position.set(canalX, gy - 0.14, bz); brDeck.receiveShadow = true;
          scene.add(brDeck); shootObstacles.push(brDeck);
          platforms.push({ minX: canalX - 18, maxX: canalX + 18, minZ: bz - 8.0, maxZ: bz + 8.0, y: gy + 0.26 });

          addSolidBox(canalX, gy + 0.72, bz - 7.7, 34, 1.1, 0.5, matConcrete, false, true);
          addSolidBox(canalX, gy + 0.72, bz + 7.7, 34, 1.1, 0.5, matConcrete, false, true);
          window.roadWaypoints.push({ x: canalX, y: gy + 0.26, z: bz, zone: 'canal_bridge' });
        });

        const eastBlvd = new THREE.Mesh(new THREE.PlaneGeometry(16, 100), matAsphalt4);
        eastBlvd.rotation.x = -Math.PI / 2; eastBlvd.rotation.z = Math.PI / 2;
        eastBlvd.position.set(245, gy + 0.22, 40);
        scene.add(eastBlvd);
        mapStructures.push({ x: 245, z: 40, w: 100, d: 15, color: '#1f2937' });

        const eastRoad = new THREE.Mesh(new THREE.PlaneGeometry(12, 260), matAsphalt2);
        eastRoad.rotation.x = -Math.PI / 2;
        eastRoad.position.set(195, gy + 0.16, 60);
        scene.add(eastRoad);
        mapStructures.push({ x: 195, z: 60, w: 12, d: 260, color: '#1f2937' });

        const stemRoad = new THREE.Mesh(new THREE.PlaneGeometry(28, 11), matAsphalt2);
        stemRoad.rotation.x = -Math.PI / 2;
        stemRoad.position.set(212, gy + 0.18, 80);
        const culRing = new THREE.Mesh(new THREE.RingGeometry(10.5, 22.0, 28), matAsphalt2);
        culRing.rotation.x = -Math.PI / 2;
        culRing.position.set(240, gy + 0.20, 80);
        const culIsland = new THREE.Mesh(new THREE.CircleGeometry(10.4, 24), matGrass);
        culIsland.rotation.x = -Math.PI / 2;
        culIsland.position.set(240, gy + 0.24, 80);
        scene.add(stemRoad, culRing, culIsland);
        palmPositions.push({ x: 240, y: gy + 0.24, z: 80, s: 1.15 });
        mapStructures.push({ x: 240, z: 80, w: 42, d: 42, color: '#374151' });

        // BERMUDA VILLAGE: Real Enterable 1-Story & 2-Story Open Houses (Zero solid closed boxes!)
        addEnterableBermudaHouse(222, 18,  11.0, 9.2, true,  matBermudaWall);
        addEnterableBermudaHouse(256, 18,  11.0, 9.2, false, matBermudaMint);
        addEnterableBermudaHouse(222, 132, 11.0, 9.2, false, matBermudaWall);
        addEnterableBermudaHouse(256, 132, 11.0, 9.2, true,  matBermudaMint);
        addEnterableBermudaHouse(180, 16,  10.4, 8.8, false, matBermudaWall);
        addEnterableBermudaHouse(180, 118, 10.4, 8.8, true,  matBermudaWall);
        addEnterableBermudaHouse(274, 80,  11.6, 9.6, true,  matBermudaMint);
        addWatchtower(210, 104);
        addWatchtower(266, 54);

        // Tactical Wooden Fences & Green Hedges Around Village Streets
        [[212, 66, 0], [212, 94, 0], [236, 54, Math.PI / 2], [236, 106, Math.PI / 2]].forEach(([fx, fz, ry]) => {
          fencePositions.push({ x: fx, y: gy + 0.65, z: fz, ry });
        });
        [[204, 26], [238, 26], [238, 120], [182, 62]].forEach(([hx, hz]) => {
          hedgePositions.push({ x: hx, y: gy + 0.65, z: hz, ry: 0 });
        });

        // Industrial Warehouses in North-East LS
        [[226, -54, 24, 16], [268, -54, 26, 16], [268, -16, 22, 15]].forEach(([wx, wz, ww, wd]) => {
          addSolidBox(wx, gy + 3.8, wz, ww, 7.6, wd, matWarehouse, false, true, '#64748b');
          const roof = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.8, 0.5, wd + 0.8), matRoofTop);
          roof.position.set(wx, gy + 7.8, wz);
          scene.add(roof);
          platforms.push({ minX: wx - ww / 2, maxX: wx + ww / 2, minZ: wz - wd / 2, maxZ: wz + wd / 2, y: gy + 8.05 });
        });

        addVendingMachine(206, 68, 0, gy + 0.12);
        addJumpTire(228, 80, gy + 0.12);
      }

      /* =======================================================================
         11. ZONE 5: SOUTH AIRPORT (RUNWAY & HANGARS) + SHIPYARD PORT
         ======================================================================= */
      function buildAirportAndDocks() {
        const gy = BASE_LAND_Y;

        const apron = new THREE.Mesh(new THREE.BoxGeometry(208, 0.26, 136), matTarmac);
        apron.position.set(-72, gy + 0.13, 242); apron.receiveShadow = true;
        scene.add(apron);
        platforms.push({ minX: -176, maxX: 32, minZ: 174, maxZ: 310, y: gy + 0.26 });

        const runway = new THREE.Mesh(new THREE.PlaneGeometry(28, 186), matRunway);
        runway.rotation.x = -Math.PI / 2;
        runway.rotation.z = Math.PI / 2;
        runway.position.set(-72, gy + 0.32, 280);
        scene.add(runway);
        mapStructures.push({ x: -72, z: 280, w: 186, d: 28, color: '#111827' });

        [-135, -80, -25].forEach(hx => {
          const w = 32, d = 22, hh = 11.5, t = 0.8;
          addSolidBox(hx, gy + hh / 2, 206 - d / 2, w, hh, t, matWarehouse, false, true, '#94a3b8');
          addSolidBox(hx - w / 2, gy + hh / 2, 206, t, hh, d, matWarehouse, false, true);
          addSolidBox(hx + w / 2, gy + hh / 2, 206, t, hh, d, matWarehouse, false, true);
          const archRoof = new THREE.Mesh(
            new THREE.CylinderGeometry(w / 2, w / 2, d, 12, 1, false, 0, Math.PI),
            matRoofTop
          );
          archRoof.rotation.x = Math.PI / 2;
          archRoof.rotation.z = Math.PI / 2;
          archRoof.scale.set(0.32, 1, 1);
          archRoof.position.set(hx, gy + hh, 206);
          scene.add(archRoof);
          platforms.push({ minX: hx - w / 2, maxX: hx + w / 2, minZ: 206 - d / 2, maxZ: 206 + d / 2, y: gy + hh + 2.5 });
        });

        addSolidBox(14, gy + 13, 206, 7.5, 26, 7.5, matConcrete, false, true, '#e2e8f0');
        addSolidBox(14, gy + 28, 206, 11.5, 4.5, 11.5, matSkyBlue, false, false);

        const dockQuay = new THREE.Mesh(new THREE.BoxGeometry(206, 0.4, 134), matConcrete);
        dockQuay.position.set(160, gy + 0.2, 242); dockQuay.receiveShadow = true;
        scene.add(dockQuay);
        platforms.push({ minX: 57, maxX: 263, minZ: 175, maxZ: 309, y: gy + 0.4 });

        const contPalette = [0xb33b39, 0x2e5e94, 0xc96b2c, 0x33784e, 0xc49c2f, 0x327d96];
        const contClusters = [
          [84, 212], [116, 212], [156, 212], [196, 212], [234, 212],
          [94, 255], [142, 255], [190, 255], [234, 255]
        ];
        contClusters.forEach(([cx, cz], ci) => {
          for (let r = 0; r < 2; r++) {
            const bx = cx + (r === 0 ? -4.5 : 4.5);
            const stacks = ((ci + r) % 2 === 0) ? 2 : 1;
            const rot90 = (ci % 3 === 0);
            for (let lv = 0; lv < stacks; lv++) {
              const cy = gy + 0.4 + 1.5 + lv * 3.0;
              containerInstances.push({ x: bx, y: cy, z: cz, ry: rot90 ? Math.PI / 2 : 0, color: contPalette[(ci * 3 + r + lv) % contPalette.length] });
            }
            const cw = rot90 ? 3.2 : 8.2, cd = rot90 ? 8.2 : 3.2, ch = stacks * 3.0;
            registerBoxCollider(bx, gy + 0.4 + ch / 2, cz, cw, ch, cd, 0);
            platforms.push({ minX: bx - cw / 2, maxX: bx + cw / 2, minZ: cz - cd / 2, maxZ: cz + cd / 2, y: gy + 0.4 + ch });
            mapStructures.push({ x: bx, z: cz, w: cw, d: cd, color: '#b33b39' });
          }
        });

        [95, 160, 225].forEach(gx => {
          const gz = 294;
          [-5.5, 5.5].forEach(ox => {
            [-4.5, 4.5].forEach(oz => {
              addSolidBox(gx + ox, gy + 11, gz + oz, 1.2, 22, 1.2, matRedTrim, false, true);
            });
          });
          const boom = new THREE.Mesh(new THREE.BoxGeometry(12.5, 1.6, 32), matRedTrim);
          boom.position.set(gx, gy + 22.5, gz + 4);
          const cab = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 4.5), matWhiteTrim);
          cab.position.set(gx, gy + 19.8, gz + 6);
          scene.add(boom, cab);
        });

        addVendingMachine(-56, 224, 0, gy + 0.26);
        addVendingMachine(130, 232, 0, gy + 0.4);
        addJumpTire(14, 234, gy + 0.26);
      }

      /* =======================================================================
         12. ELEVATED 4-LANE PERIMETER FREEWAY LOOP (Y = 8m) + ON/OFF RAMPS!
         ======================================================================= */
      function buildPerimeterFreeway() {
        const gy = BASE_LAND_Y;
        const fy = gy + 8.0;
        const fwW = 14.5;

        function addDeckSeg(x, z, w, d, rotZ = false) {
          const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.85, d), matConcrete);
          deck.position.set(x, fy - 0.42, z); deck.receiveShadow = true;
          const road = new THREE.Mesh(new THREE.PlaneGeometry(rotZ ? d : w, rotZ ? w : d), matAsphalt4);
          road.rotation.x = -Math.PI / 2;
          if (rotZ) road.rotation.z = Math.PI / 2;
          road.position.set(x, fy + 0.06, z);
          scene.add(deck, road);
          shootObstacles.push(deck);
          platforms.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, y: fy + 0.06 });

          if (rotZ) {
            addSolidBox(x, fy + 0.55, z - d / 2 + 0.35, w, 0.9, 0.5, matConcrete, false, false);
            addSolidBox(x, fy + 0.55, z + d / 2 - 0.35, w, 0.9, 0.5, matConcrete, false, false);
            for (let px = x - w / 2 + 16; px <= x + w / 2 - 16; px += 28) pillarPositions.push({ x: px, y: gy + 3.8, z });
          } else {
            addSolidBox(x - w / 2 + 0.35, fy + 0.55, z, 0.5, 0.9, d, matConcrete, false, false);
            addSolidBox(x + w / 2 - 0.35, fy + 0.55, z, 0.5, 0.9, d, matConcrete, false, false);
            for (let pz = z - d / 2 + 16; pz <= z + d / 2 - 16; pz += 28) pillarPositions.push({ x, y: gy + 3.8, z: pz });
          }
          mapStructures.push({ x, z, w, d, color: '#64748b' });
        }

        addDeckSeg(-134, 38,  fwW, 248, false);
        addDeckSeg(134,  38,  fwW, 248, false);
        addDeckSeg(0,    -86, 282, fwW, true);
        addDeckSeg(0,    162, 282, fwW, true);

        addRamp(-118, 162, 34, 9.5, gy + 0.16, fy + 0.06, 'west', matAsphalt2);
        addRamp(118,  -86, 34, 9.5, gy + 0.16, fy + 0.06, 'east', matAsphalt2);
        addRamp(-134, -40, 9.5, 34, gy + 0.16, fy + 0.06, 'south', matAsphalt2);
        addRamp(134,  112, 9.5, 34, gy + 0.16, fy + 0.06, 'north', matAsphalt2);
      }

      /* =======================================================================
         13. UTILITY PROPS & REALISTIC FOLIAGE BUILDERS
         ======================================================================= */
      function addVendingMachine(x, z, rotY = 0, baseY = BASE_LAND_Y) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.35, 0.9), new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.46, metalness: 0.45 }));
        body.position.y = 1.18;
        const screen = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.08), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        screen.position.set(0, 1.48, 0.44);
        g.add(body, screen);
        g.position.set(x, baseY, z); g.rotation.y = rotY;
        scene.add(g);
        vendingMachines.push({ x, z, mesh: g });
      }

      function addJumpTire(x, z, baseY = BASE_LAND_Y) {
        const g = new THREE.Group();
        const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.55, 12), matDarkMetal);
        outer.position.y = 0.28;
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.6, 10), matYellowTrim);
        core.position.y = 0.28;
        g.add(outer, core); g.position.set(x, baseY, z); scene.add(g);
        jumpTires.push({ x, z, y: baseY, cd: 0 });
      }

      function addZipline(x1, z1, x2, z2) {
        const y1 = getSupportHeight(x1, z1, BASE_LAND_Y + 12) + 0.1;
        const y2 = getSupportHeight(x2, z2, BASE_LAND_Y + 12) + 0.1;
        const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        [[x1, y1, z1], [x2, y2, z2]].forEach(([px, py, pz]) => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.6, 6), matDarkMetal);
          pole.position.set(px, py + 1.8, pz);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), glowMat);
          cap.position.set(px, py + 3.65, pz);
          scene.add(pole, cap);
        });
        const cable = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x1, y1 + 3.55, z1), new THREE.Vector3(x2, y2 + 3.55, z2)]),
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

      function buildRealisticPalmCrownGeo() {
        const parts = [];
        for (let k = 0; k < 7; k++) {
          const ang = (k / 7) * Math.PI * 2;
          const seg1 = new THREE.BoxGeometry(0.58, 0.08, 1.85);
          seg1.translate(0, 0.25, 0.92); seg1.rotateX(-0.22); seg1.rotateY(ang);
          parts.push(seg1);
          const seg2 = new THREE.BoxGeometry(0.42, 0.06, 1.65);
          seg2.translate(0, 0, 0.82); seg2.rotateX(0.42); seg2.translate(0, 0.56, 1.72); seg2.rotateY(ang);
          parts.push(seg2);
        }
        return mergeSimpleGeos(parts);
      }

      function buildLayeredPineCrownGeo() {
        const parts = [];
        const t1 = new THREE.ConeGeometry(2.35, 3.2, 7); t1.translate(0, -1.4, 0);
        const t2 = new THREE.ConeGeometry(1.85, 3.0, 7); t2.translate(0, 0.5, 0); t2.rotateY(0.45);
        const t3 = new THREE.ConeGeometry(1.25, 2.5, 7); t3.translate(0, 2.2, 0); t3.rotateY(0.90);
        parts.push(t1, t2, t3);
        return mergeSimpleGeos(parts);
      }

      buildDowntown();
      buildVinewoodHills();
      buildVespucciBeach();
      buildCanalAndEastLS();
      buildAirportAndDocks();
      buildPerimeterFreeway();

      addZipline(-112, 40, -150, 40);
      addZipline(112,  40,  188, 40);
      addZipline(0,   -72,    0, -152);

      /* =======================================================================
         14. INSTANCED MESH COMPILATION (60 FPS MOBILE OPTIMIZED!)
         ======================================================================= */
      const dummy = new THREE.Object3D();
      const tmpColor = new THREE.Color();

      if (palmPositions.length > 0) {
        const palmTrunkGeo = new THREE.CylinderGeometry(0.14, 0.28, 8.8, 7);
        const palmTrunkMat = new THREE.MeshStandardMaterial({ map: texPierWood, color: 0x9c8264, roughness: 0.92 });
        const palmCrownGeo = buildRealisticPalmCrownGeo();
        const palmCrownMat = new THREE.MeshStandardMaterial({ color: 0x457038, roughness: 0.86, side: THREE.DoubleSide });
        const iTrunks = new THREE.InstancedMesh(palmTrunkGeo, palmTrunkMat, palmPositions.length);
        const iCrowns = new THREE.InstancedMesh(palmCrownGeo, palmCrownMat, palmPositions.length);
        palmPositions.forEach((p, idx) => {
          dummy.position.set(p.x, p.y + 4.3 * p.s, p.z);
          dummy.rotation.set(0.06, idx * 1.1, 0.05);
          dummy.scale.setScalar(p.s); dummy.updateMatrix();
          iTrunks.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(p.x + 0.26 * p.s, p.y + 8.5 * p.s, p.z + 0.20 * p.s);
          dummy.rotation.set(0, idx * 0.95, 0);
          dummy.scale.setScalar(p.s); dummy.updateMatrix();
          iCrowns.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iTrunks, iCrowns);
      }

      if (pinePositions.length > 0) {
        const pTGeo = new THREE.CylinderGeometry(0.20, 0.36, 4.2, 6);
        const pCGeo = buildLayeredPineCrownGeo();
        const pTMat = new THREE.MeshStandardMaterial({ map: texPierWood, color: 0x6b5038, roughness: 0.94 });
        const pCMat = new THREE.MeshStandardMaterial({ color: 0x3b5c34, roughness: 0.90 });
        const iPT = new THREE.InstancedMesh(pTGeo, pTMat, pinePositions.length);
        const iPC = new THREE.InstancedMesh(pCGeo, pCMat, pinePositions.length);
        pinePositions.forEach((p, idx) => {
          dummy.position.set(p.x, p.y + 2.0 * p.s, p.z);
          dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(p.s); dummy.updateMatrix();
          iPT.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(p.x, p.y + 5.2 * p.s, p.z);
          dummy.rotation.set(0, idx * 0.7, 0); dummy.updateMatrix();
          iPC.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iPT, iPC);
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
        const fGeo = new THREE.BoxGeometry(5.2, 1.25, 0.32);
        const iFence = new THREE.InstancedMesh(fGeo, matPierWood, fencePositions.length);
        fencePositions.forEach((f, idx) => {
          dummy.position.set(f.x, f.y, f.z); dummy.rotation.set(0, f.ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iFence.setMatrixAt(idx, dummy.matrix);
          registerBoxCollider(f.x, f.y, f.z, 5.2, 1.25, 0.32, f.ry);
        });
        scene.add(iFence); shootObstacles.push(iFence);
      }

      if (streetlightItems.length > 0) {
        const poleGeo = new THREE.CylinderGeometry(0.09, 0.14, 7.2, 6);
        const lampGeo = new THREE.BoxGeometry(1.4, 0.22, 0.42);
        const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
        const iPoles = new THREE.InstancedMesh(poleGeo, matDarkMetal, streetlightItems.length);
        const iLamps = new THREE.InstancedMesh(lampGeo, lampMat, streetlightItems.length);
        streetlightItems.forEach((s, idx) => {
          dummy.position.set(s.x, s.y + 3.6, s.z); dummy.rotation.set(0, s.ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iPoles.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(s.x + Math.sin(s.ry) * 0.7, s.y + 7.1, s.z + Math.cos(s.ry) * 0.7); dummy.updateMatrix();
          iLamps.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iPoles, iLamps);
      }

      if (trafficLightItems.length > 0) {
        const tlPoleGeo = new THREE.CylinderGeometry(0.11, 0.15, 6.2, 6);
        const tlBoxGeo  = new THREE.BoxGeometry(0.55, 1.5, 0.55);
        const iTLP = new THREE.InstancedMesh(tlPoleGeo, matDarkMetal, trafficLightItems.length);
        const iTLB = new THREE.InstancedMesh(tlBoxGeo, matYellowTrim, trafficLightItems.length);
        trafficLightItems.forEach((t, idx) => {
          dummy.position.set(t.x, t.y + 3.1, t.z); dummy.rotation.set(0, t.ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iTLP.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(t.x, t.y + 5.7, t.z); dummy.updateMatrix();
          iTLB.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iTLP, iTLB);
      }

      if (hydrantPositions.length > 0) {
        const hydGeo = new THREE.CylinderGeometry(0.16, 0.20, 0.85, 6);
        const iHyd = new THREE.InstancedMesh(hydGeo, matRedTrim, hydrantPositions.length);
        hydrantPositions.forEach((h, idx) => {
          dummy.position.set(h.x, h.y + 0.42, h.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iHyd.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iHyd);
      }

      if (acUnitPositions.length > 0) {
        const acGeo = new THREE.BoxGeometry(2.6, 1.8, 2.2);
        const iAC = new THREE.InstancedMesh(acGeo, matConcrete, acUnitPositions.length);
        acUnitPositions.forEach((a, idx) => {
          dummy.position.set(a.x, a.y, a.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iAC.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iAC);
      }

      if (pillarPositions.length > 0) {
        const pilGeo = new THREE.CylinderGeometry(1.1, 1.3, 7.6, 8);
        const iPil = new THREE.InstancedMesh(pilGeo, matConcrete, pillarPositions.length);
        pillarPositions.forEach((p, idx) => {
          dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iPil.setMatrixAt(idx, dummy.matrix);
          registerBoxCollider(p.x, p.y, p.z, 2.4, 7.6, 2.4, 0);
        });
        scene.add(iPil);
      }

      if (containerInstances.length > 0) {
        const cGeo = new THREE.BoxGeometry(8.0, 2.9, 3.0);
        const iCont = new THREE.InstancedMesh(cGeo, matContainer, containerInstances.length);
        containerInstances.forEach((c, idx) => {
          dummy.position.set(c.x, c.y, c.z); dummy.rotation.set(0, c.ry, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          iCont.setMatrixAt(idx, dummy.matrix);
          iCont.setColorAt(idx, tmpColor.setHex(c.color));
        });
        if (iCont.instanceColor) iCont.instanceColor.needsUpdate = true;
        scene.add(iCont); shootObstacles.push(iCont);
      }

      /* =======================================================================
         15. VEHICLE SPAWNS, LOOT POINTS & LIVE ANIMATION UPDATE
         ======================================================================= */
      const defaultModeSelection = {
        br: 'grand',
        clash: 'eastls',
        training: 'eastls'
      };

      const vehicleSpawns = [
        [0,    40],
        [-150, 40],
        [155,  40],
        [-72,  245]
      ];

      const lootPoints = [
        [0,    44,   'SCAR'],
        [0,   -156,  'AWM'],
        [-162, 48,   'MP40'],
        [222,  18,   'M1887'],
        [130,  235,  'AK47']
      ];

      function update(dt) {
        if (ferrisWheelPivot) ferrisWheelPivot.rotation.z += dt * 0.24;
        texOcean.offset.x += dt * 0.032;
        texOcean.offset.y += dt * 0.014;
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
