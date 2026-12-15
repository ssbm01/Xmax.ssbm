/* =========================================================================
   XSHOOT — GTA 5 (LOS SANTOS) 3D OPEN-WORLD CITY MAP (map.js)
   100% Procedural Three.js Geometries + HTML5 Canvas Textures (Zero External Assets)
   Fixed: Zero Sand Sinking, Zero Zebra-Crossing Z-Fighting, Seamless Bridges &
   Freeway Driving, Exact Rotated House Colliders & Clean Walkable Villa Ramps.
   ========================================================================= */
(() => {
  'use strict';

  const MAP_HALF    = 340;
  const BASE_LAND_Y = 0.5;   // Truthy near-0 ground datum
  const WATER_LEVEL = -1.6;

  window.XSHOOT_MAP = {
    id: 'los_santos',
    name: 'LOS SANTOS',
    MAP_HALF,
    BASE_LAND_Y,
    WATER_LEVEL,

    build(ctx) {
      const { THREE, scene, isLowEndDevice } = ctx;

      // Expand skyDome so all corners of the 680x680m city stay cleanly inside sky
      scene.traverse(obj => {
        if (obj.isMesh && obj.geometry && obj.geometry.type === 'SphereGeometry' && obj.material && obj.material.side === THREE.BackSide) {
          obj.scale.setScalar(1.65);
        }
      });

      /* =======================================================================
         1. PROCEDURAL HTML5 CANVAS TEXTURES (ZERO EXTERNAL IMAGES)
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

      // US-Style 4-Lane Asphalt (Double Yellow Center, White Dashed Lanes, Curbs)
      const texRoad4 = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#262b33'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1600; i++) {
          const v = 32 + ((i * 19) % 24);
          g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
          g.fillRect((i * 73) % w, (i * 137) % h, 2, 2);
        }
        g.fillStyle = '#8b95a5'; g.fillRect(0, 0, 12, h); g.fillRect(w - 12, 0, 12, h);
        g.fillStyle = '#e2e8f0'; g.fillRect(16, 0, 4, h); g.fillRect(w - 20, 0, 4, h);
        g.fillStyle = '#facc15';
        g.fillRect(w / 2 - 6, 0, 4, h);
        g.fillRect(w / 2 + 2, 0, 4, h);
        g.fillStyle = '#f8fafc';
        for (let y = 12; y < h; y += 64) {
          g.fillRect(w * 0.27, y, 4, 34);
          g.fillRect(w * 0.73 - 4, y, 4, 34);
        }
      }, 1, 14);

      // US-Style 2-Lane Side Street / Winding Hill Road
      const texRoad2 = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#2d333c'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1200; i++) {
          const v = 38 + ((i * 17) % 22);
          g.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
          g.fillRect((i * 97) % w, (i * 53) % h, 2, 2);
        }
        g.fillStyle = '#94a3b8'; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
        g.fillStyle = '#facc15';
        for (let y = 10; y < h; y += 52) g.fillRect(w / 2 - 3, y, 6, 28);
      }, 1, 10);

      // Transparent Zebra Crosswalk Stripes ONLY (Zero dark-square Z-fighting!)
      const texCrosswalk = makeCanvasTex(256, 256, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#f8fafc';
        for (let i = 34; i < w - 34; i += 22) {
          g.fillRect(i, 4, 11, 24);          // North zebra
          g.fillRect(i, h - 28, 11, 24);     // South zebra
          g.fillRect(4, i, 24, 11);          // West zebra
          g.fillRect(w - 28, i, 24, 11);     // East zebra
        }
      }, 1, 1);

      // Skyscraper Reflective Glass Facades
      function makeSkyscraperTex(baseHex, frameHex, litHex, cols = 8, rows = 14) {
        return makeCanvasTex(256, 512, (g, w, h) => {
          g.fillStyle = frameHex; g.fillRect(0, 0, w, h);
          const cw = w / cols, ch = h / rows;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const seed = (r * 31 + c * 17) % 19;
              const grad = g.createLinearGradient(c * cw, r * ch, c * cw, (r + 1) * ch);
              if (seed === 0 || seed === 7) {
                grad.addColorStop(0, litHex);
                grad.addColorStop(1, baseHex);
              } else {
                grad.addColorStop(0, '#5a7896');
                grad.addColorStop(0.45, baseHex);
                grad.addColorStop(1, '#0c1624');
              }
              g.fillStyle = grad;
              g.fillRect(c * cw + 3, r * ch + 4, cw - 6, ch - 8);
            }
          }
        }, 1, 1);
      }

      const texGlassBlue   = makeSkyscraperTex('#1b3554', '#1e293b', '#fde68a', 8, 16);
      const texGlassDark   = makeSkyscraperTex('#1e293b', '#334155', '#fed7aa', 6, 14);
      const texGlassBronze = makeSkyscraperTex('#3b3228', '#292524', '#fef08a', 8, 14);
      const texMazeTower   = makeSkyscraperTex('#25394f', '#cbd5e1', '#fef9c3', 10, 22);

      // Helipad Rooftop Texture
      const texHelipad = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#334155'; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#facc15'; g.lineWidth = 14;
        g.beginPath(); g.arc(w / 2, h / 2, 92, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#f8fafc';
        g.fillRect(84, 62, 22, 132);
        g.fillRect(150, 62, 22, 132);
        g.fillRect(84, 117, 88, 22);
      }, 1, 1);

      // California Hills Grass/Tan Terrain Texture
      const texHills = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#5c7a38'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 90; i++) {
          const x = (i * 53) % w, y = (i * 97) % h, rad = 18 + (i % 26);
          g.fillStyle = i % 3 === 0 ? 'rgba(168,148,96,0.34)' : 'rgba(62,96,38,0.32)';
          g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
        }
      }, 28, 28);

      // Concrete Texture
      const texConcrete = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#9ca3af'; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(51,65,85,0.28)'; g.lineWidth = 2;
        for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        for (let i = 0; i < 900; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)';
          g.fillRect((i * 41) % w, (i * 89) % h, 3, 3);
        }
      }, 4, 4);

      // Vespucci Beach Golden Sand
      const texSand = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#e5c994'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1200; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(255,248,225,0.38)' : 'rgba(176,142,88,0.28)';
          g.fillRect((i * 61) % w, (i * 113) % h, 3, 3);
        }
      }, 12, 24);

      // Reflective Pacific Ocean Water
      const texOcean = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#0369a1'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 140; i++) {
          g.fillStyle = i % 3 === 0 ? 'rgba(186,230,253,0.34)' : 'rgba(14,165,233,0.36)';
          g.fillRect((i * 47) % w, (i * 83) % h, 26 + (i % 34), 4);
        }
      }, 28, 28);

      // Airport Runway Marked Asphalt
      const texRunway = makeCanvasTex(256, 512, (g, w, h) => {
        g.fillStyle = '#222730'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#f8fafc';
        g.fillRect(10, 0, 6, h); g.fillRect(w - 16, 0, 6, h);
        for (let x = 28; x < w - 28; x += 22) {
          g.fillRect(x, 12, 12, 46);
          g.fillRect(x, h - 58, 12, 46);
        }
        for (let y = 78; y < h - 78; y += 52) g.fillRect(w / 2 - 4, y, 8, 30);
        g.font = 'bold 42px sans-serif'; g.textAlign = 'center';
        g.fillText('27', w / 2, 110);
      }, 1, 1);

      // Corrugated Shipping Container Texture
      const texContainer = makeCanvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 8) {
          g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x, 0, 3, h);
        }
        g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
      }, 2, 1);

      // Pier Wood Planks
      const texPierWood = makeCanvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#8b5e34'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 16) {
          g.fillStyle = y % 32 === 0 ? '#9c6b3d' : '#7b512a';
          g.fillRect(0, y, w, 14);
          g.fillStyle = 'rgba(20,10,2,0.45)'; g.fillRect(0, y + 14, w, 2);
        }
      }, 3, 14);

      // Rooftop Billboard Graphic
      const texBillboard = makeCanvasTex(256, 128, (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#f97316'); grad.addColorStop(0.5, '#dc2626'); grad.addColorStop(1, '#7c3aed');
        g.fillStyle = grad; g.fillRect(0, 0, w, h);
        g.fillStyle = '#fde047'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
        g.fillText('LOS SANTOS', w / 2, 56);
        g.fillStyle = '#ffffff'; g.font = 'bold 18px sans-serif';
        g.fillText('XSHOOT • SUNSET CITY', w / 2, 94);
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
          id: 'grand', name: 'LOS SANTOS', tag: 'BIG MAP', isBig: true,
          cx: 0, cz: 10, zoneR: 255, spawnRMin: 42, spawnRMax: 175,
          lobbyPos: [0, 62], lobbyYaw: 0.14,
          desc: 'Full 5-Zone City • Skyscrapers, Vinewood, Beach, Canal & Airport'
        },
        downtown: {
          id: 'downtown', name: 'DOWNTOWN LS', tag: 'SMALL MAP', isBig: false,
          cx: 0, cz: 20, zoneR: 72, spawnRMin: 24, spawnRMax: 44,
          lobbyPos: [0, 62], lobbyYaw: 0.14,
          desc: '150m Helipad Tower, Glass Skyscrapers & 4-Lane Avenues'
        },
        vinewood: {
          id: 'vinewood', name: 'VINEWOOD HILLS', tag: 'SMALL MAP', isBig: false,
          cx: 0, cz: -175, zoneR: 74, spawnRMin: 24, spawnRMax: 45,
          lobbyPos: [0, -158], lobbyYaw: 0.14,
          desc: 'Rolling Hills, Luxury Pool Villas & Giant LOS SANTOS Sign'
        },
        vespucci: {
          id: 'vespucci', name: 'VESPUCCI BEACH', tag: 'SMALL MAP', isBig: false,
          cx: -175, cz: 40, zoneR: 68, spawnRMin: 22, spawnRMax: 42,
          lobbyPos: [-162, 68], lobbyYaw: 0.18,
          desc: 'Golden Beach, Palm Promenade, Wooden Pier & Ferris Wheel'
        },
        eastls: {
          id: 'eastls', name: 'CANAL & EAST LS', tag: 'SMALL MAP', isBig: false,
          cx: 215, cz: 45, zoneR: 72, spawnRMin: 22, spawnRMax: 44,
          lobbyPos: [208, 86], lobbyYaw: 0.16,
          desc: 'Sunken Storm Canal, 3 Bridges, Cul-de-Sac & Warehouses'
        },
        airport: {
          id: 'airport', name: 'AIRPORT & DOCKS', tag: 'SMALL MAP', isBig: false,
          cx: 10, cz: 240, zoneR: 76, spawnRMin: 24, spawnRMax: 46,
          lobbyPos: [-68, 240], lobbyYaw: 0.14,
          desc: 'LSIA Runway, Giant Hangars, Stacked Containers & Port Cranes'
        }
      };

      const MODE_ALLOWED_MAPS = {
        br:       ['grand', 'downtown', 'vinewood', 'vespucci', 'eastls', 'airport'],
        clash:    ['downtown', 'vespucci', 'eastls', 'airport', 'vinewood'],
        training: ['downtown', 'vespucci', 'eastls', 'airport', 'vinewood', 'grand']
      };

      const INDIA_LOCATIONS = [
        { name: 'Downtown LS',     x: 0,    z: 10,   major: true  },
        { name: 'Vinewood Hills',  x: 0,    z: -215, major: true  },
        { name: 'Vespucci Beach',  x: -175, z: 40,   major: true  },
        { name: 'Del Perro Pier',  x: -245, z: 40,   major: false },
        { name: 'LS Storm Canal',  x: 155,  z: 40,   major: false },
        { name: 'Grove Cul-de-Sac',x: 235,  z: 80,   major: true  },
        { name: 'LSIA Airport',    x: -85,  z: 245,  major: true  },
        { name: 'LS Shipping Port',x: 155,  z: 245,  major: true  }
      ];

      // Safe Open Walkable Loot Anchor Sites (Never inside buildings!)
      const HOUSE_SITES = [
        { x: -38,  z: 22,   w: 10, d: 10 },
        { x: 42,   z: 22,   w: 10, d: 10 },
        { x: -162, z: 22,   w: 10, d: 10 },
        { x: -162, z: 92,   w: 10, d: 10 },
        { x: 204,  z: 12,   w: 10, d: 10 },
        { x: 224,  z: 80,   w: 10, d: 10 },
        { x: 250,  z: -24,  w: 10, d: 10 },
        { x: -65,  z: -154, w: 10, d: 10 },
        { x: 75,   z: -152, w: 10, d: 10 },
        { x: -95,  z: 228,  w: 12, d: 10 },
        { x: 135,  z: 230,  w: 12, d: 10 },
        { x: 185,  z: 215,  w: 12, d: 10 }
      ];

      function smoothstep(e0, e1, v) {
        const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
        return t * t * (3 - 2 * t);
      }

      /* =======================================================================
         3. TERRAIN HEIGHT & MULTI-LEVEL SUPPORT (HILLS, BEACH, CANAL, BRIDGES)
         ======================================================================= */
      const CANAL_BRIDGES_Z = [-40, 40, 120];

      function getTerrainHeight(x, z) {
        let y = BASE_LAND_Y;

        // 1. North: Vinewood Hills (Z < -80, rising smoothly up to ~55m)
        if (z < -80) {
          const hillT = smoothstep(-80, -255, z);
          const ridge = Math.sin(x * 0.016) * 0.5 + 0.5;
          const sub   = Math.cos(x * 0.032 + z * 0.025) * 0.5 + 0.5;
          const xFade = 1 - smoothstep(235, 315, Math.abs(x));
          const northPeak = (38 + ridge * 13 + sub * 6) * hillT * (0.45 + 0.55 * xFade);
          y += northPeak;
          if (x < -200) {
            const wDrop = smoothstep(-200, -255, x);
            y = y * (1 - wDrop) + (WATER_LEVEL - 0.6) * wDrop;
          }
          return y;
        }

        // 2. West & South-West: Flat beach out to X=-168 (Promenade & Beach Lobby), then smooth slope into Ocean!
        if (x < -168) {
          const beachT = smoothstep(-168, -214, x);
          return BASE_LAND_Y * (1 - beachT) + (WATER_LEVEL - 0.8) * beachT;
        }

        // 3. South Coast Ocean Edge (Z > 312)
        if (z > 312) {
          const sDrop = smoothstep(312, 340, z);
          return BASE_LAND_Y * (1 - sDrop) + (WATER_LEVEL - 1.0) * sDrop;
        }

        // 4. East: Sunken Concrete Storm-Drain Canal along X = +155 (Width 24m, Depth -5m)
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
         4. COLLIDER & GEOMETRY HELPERS (SYNCED TO XSHOOT + window.cityColliders)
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
        const geo = isZ ? new THREE.BoxGeometry(w, 0.50, len) : new THREE.BoxGeometry(len, 0.50, d);
        const m = new THREE.Mesh(geo, mat);
        m.position.set(cx, (yLow + yHigh) / 2 - 0.24, cz);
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

      // Shared Materials with PolygonOffset to Eliminate Z-Fighting Flicker!
      const matAsphalt4   = new THREE.MeshStandardMaterial({ map: texRoad4, roughness: 0.90, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      const matAsphalt2   = new THREE.MeshStandardMaterial({ map: texRoad2, roughness: 0.90, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const matCrosswalk  = new THREE.MeshStandardMaterial({ map: texCrosswalk, transparent: true, alphaTest: 0.2, depthWrite: false, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      const matSidewalk   = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.88 });
      const matConcrete   = new THREE.MeshStandardMaterial({ map: texConcrete, roughness: 0.88 });
      const matDarkMetal  = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 });
      const matWhiteTrim  = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
      const matPoolWater  = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const matPierWood   = new THREE.MeshStandardMaterial({ map: texPierWood, roughness: 0.85 });
      const matContainer  = new THREE.MeshStandardMaterial({ map: texContainer, roughness: 0.60, metalness: 0.28 });
      const matSkyBlue    = new THREE.MeshStandardMaterial({ map: texGlassBlue, roughness: 0.24, metalness: 0.55 });
      const matSkyDark    = new THREE.MeshStandardMaterial({ map: texGlassDark, roughness: 0.28, metalness: 0.50 });
      const matSkyBronze  = new THREE.MeshStandardMaterial({ map: texGlassBronze, roughness: 0.30, metalness: 0.48 });
      const matMaze       = new THREE.MeshStandardMaterial({ map: texMazeTower, roughness: 0.22, metalness: 0.60 });
      const matRoofTop    = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
      const matHelipad    = new THREE.MeshStandardMaterial({ map: texHelipad, roughness: 0.72, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const matRedTrim    = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 });
      const matYellowTrim = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 });
      const matGrass      = new THREE.MeshStandardMaterial({ map: texHills, roughness: 0.95 });
      const matSand       = new THREE.MeshStandardMaterial({ map: texSand, roughness: 0.94, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      const matOcean      = new THREE.MeshStandardMaterial({ map: texOcean, roughness: 0.16, metalness: 0.28 });
      const matTarmac     = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.92 });
      const matRunway     = new THREE.MeshStandardMaterial({ map: texRunway, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const matWarehouse  = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.84 });

      // Instanced Prop Collectors
      const palmPositions      = [];
      const pinePositions      = [];
      const streetlightItems   = [];
      const hydrantPositions   = [];
      const trafficLightItems  = [];
      const acUnitPositions    = [];
      const containerInstances = [];
      const pillarPositions    = [];
      const houseInstances     = [];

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

      // Animated Pacific Ocean Plane
      const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), matOcean);
      oceanMesh.rotation.x = -Math.PI / 2;
      oceanMesh.position.set(-140, WATER_LEVEL, 40);
      scene.add(oceanMesh);

      // Base Zone Ground Plates for Minimap & Full Map
      mapStructures.push({ x: -285, z: 30,  w: 170, d: 640, color: '#0369a1' });
      mapStructures.push({ x: -178, z: 60,  w: 68,  d: 390, color: '#e5c994' });
      mapStructures.push({ x: 0,    z: 30,  w: 280, d: 220, color: '#334155' });
      mapStructures.push({ x: 155,  z: 70,  w: 24,  d: 330, color: '#1e3a5f' });
      mapStructures.push({ x: -75,  z: 245, w: 205, d: 145, color: '#475569' });
      mapStructures.push({ x: 155,  z: 245, w: 200, d: 145, color: '#64748b' });

      /* =======================================================================
         6. ROAD NETWORK, SIDEWALKS, INTERSECTIONS & TRAFFIC WAYPOINTS
         ======================================================================= */
      const nsAvenues = [-112, -56, 0, 56, 112];
      const ewAvenues = [-72, -16, 40, 96, 144];

      // Downtown Ground Paving & Sidewalk Blocks
      const downtownPad = new THREE.Mesh(new THREE.BoxGeometry(276, 0.16, 232), matSidewalk);
      downtownPad.position.set(0, BASE_LAND_Y + 0.04, 34);
      downtownPad.receiveShadow = true;
      scene.add(downtownPad);
      platforms.push({ minX: -138, maxX: 138, minZ: -82, maxZ: 150, y: BASE_LAND_Y + 0.12 });

      // 4-Lane North-South Avenues (Width 16m, Y = BASE_LAND_Y + 0.16)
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

      // 4-Lane East-West Avenues (Width 16m, Y = BASE_LAND_Y + 0.22 — clean separation, zero Z-fighting!)
      ewAvenues.forEach(az => {
        const isBridgeAve = (az === 40 || az === -16 || az === 96);
        const startX = -152;
        const endX   = 137; // Stops cleanly at Canal West Bank; Bridge at Z=40 continues East!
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

      // Transparent Zebra Crosswalk Stripes at Every Intersection (Y = BASE_LAND_Y + 0.28, zero flicker!)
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
         7. ZONE 1: DOWNTOWN LOS SANTOS (SKYSCRAPERS + 150m MAZE BANK TOWER!)
         ======================================================================= */
      function buildDowntown() {
        const gy = BASE_LAND_Y;
        const skyMats = [matSkyBlue, matSkyDark, matSkyBronze];

        // ICONIC 150m CYLINDRICAL CENTRAL SKYSCRAPER (Maze Bank Tower style) at (28, 12)
        const mx = 28, mz = 12;
        addSolidBox(mx, gy + 1.5, mz, 28, 3.0, 28, matConcrete, false, true, '#94a3b8');
        platforms.push({ minX: mx - 14, maxX: mx + 14, minZ: mz - 14, maxZ: mz + 14, y: gy + 3.0 });
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 10.6, 144, 20), matMaze);
        shaft.position.set(mx, gy + 3 + 72, mz);
        shaft.castShadow = !isLowEndDevice;
        shaft.receiveShadow = true;
        scene.add(shaft);
        shootObstacles.push(shaft); cameraObstacles.push(shaft);
        registerBoxCollider(mx, gy + 75, mz, 19.6, 148, 19.6, 0);
        mapStructures.push({ x: mx, z: mz, w: 22, d: 22, color: '#facc15' });

        const crown = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 9.8, 5.5, 20), matWhiteTrim);
        crown.position.set(mx, gy + 147.5, mz);
        const redRim = new THREE.Mesh(new THREE.CylinderGeometry(12.4, 12.4, 1.1, 20), matRedTrim);
        redRim.position.set(mx, gy + 150.4, mz);
        const helipad = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.4, 0.3, 20), matHelipad);
        helipad.position.set(mx, gy + 151.05, mz);
        scene.add(crown, redRim, helipad);
        platforms.push({ minX: mx - 11.5, maxX: mx + 11.5, minZ: mz - 11.5, maxZ: mz + 11.5, y: gy + 151.2 });

        // Downtown Glass Skyscrapers (46m to 130m) with generous sidewalk clearance
        const blockCentersX = [-84, -28, 28, 84];
        const blockCentersZ = [-44, 12, 68, 120];
        let bIdx = 0;

        blockCentersX.forEach(bx => {
          blockCentersZ.forEach(bz => {
            if (bx === 28 && bz === 12) return;
            if (bx === -28 && bz === 68) {
              addSolidBox(bx, gy + 0.35, bz, 30, 0.7, 30, matSidewalk, false, false, '#4ade80');
              addSolidBox(bx, gy + 0.85, bz, 9, 0.8, 9, matConcrete, false, true);
              const fWater = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.3, 7.6), matPoolWater);
              fWater.position.set(bx, gy + 1.18, bz);
              scene.add(fWater);
              palmPositions.push({ x: bx - 11, y: gy + 0.7, z: bz - 11, s: 1.1 }, { x: bx + 11, y: gy + 0.7, z: bz - 11, s: 1.1 });
              palmPositions.push({ x: bx - 11, y: gy + 0.7, z: bz + 11, s: 1.1 }, { x: bx + 11, y: gy + 0.7, z: bz + 11, s: 1.1 });
              return;
            }

            bIdx++;
            const subOffsets = (bIdx % 2 === 0)
              ? [[-9.5, -7.2, 14.5, 13.5], [9.5, 7.2, 14.5, 13.5]]
              : [[0, 0, 25, 22]];

            subOffsets.forEach(([ox, oz, bw, bd], si) => {
              const distCenter = Math.hypot(bx + ox, bz + oz);
              const baseH = distCenter < 75 ? 82 : 46;
              const h = baseH + ((bIdx * 23 + si * 19) % 48);
              const mat = skyMats[(bIdx + si) % skyMats.length];
              const tx = bx + ox, tz = bz + oz;

              addSolidBox(tx, gy + h / 2, tz, bw, h, bd, mat, true, true, '#60a5fa');
              platforms.push({ minX: tx - bw / 2, maxX: tx + bw / 2, minZ: tz - bd / 2, maxZ: tz + bd / 2, y: gy + h });

              let topY = gy + h;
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
         8. ZONE 2: VINEWOOD HILLS (VILLAS, POOLS, WINDING ROADS & "LOS SANTOS" SIGN!)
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
        const signMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x334155, emissiveIntensity: 0.25, roughness: 0.35 });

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

        // Smooth Winding Spline Hill Road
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

        // Luxury White Modern Hillside Villas with Walkable Entry Ramps & Blue Infinity Pools
        const villas = [
          { x: -135, z: -158 }, { x: -65, z: -178 }, { x: 8, z: -176 },
          { x: 76,   z: -172 }, { x: 148, z: -162 }, { x: -102, z: -115 },
          { x: 82,   z: -116 }
        ];
        villas.forEach(v => {
          const vy = getTerrainHeight(v.x, v.z);
          addSolidBox(v.x, vy - 2.2, v.z, 22, 6.2, 16, matConcrete, false, true, '#cbd5e1');
          const deckY = vy + 0.9;
          platforms.push({ minX: v.x - 11, maxX: v.x + 11, minZ: v.z - 8, maxZ: v.z + 8, y: deckY });
          // Walkable South Entrance Steps onto Villa Deck
          addRamp(v.x + 4, v.z + 9.5, 4.5, 3.2, getTerrainHeight(v.x + 4, v.z + 11), deckY, 'north', matConcrete);

          addSolidBox(v.x - 3, deckY + 2.4, v.z - 2.2, 13, 4.8, 9, matWhiteTrim, false, true, '#ffffff');
          addSolidBox(v.x + 5, deckY + 3.6, v.z - 2.6, 8, 7.2, 8, matWhiteTrim, false, true);
          const roof = new THREE.Mesh(new THREE.BoxGeometry(21, 0.5, 11.5), matWhiteTrim);
          roof.position.set(v.x, deckY + 5.1, v.z - 2.0);
          scene.add(roof);
          const pool = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.28, 4.5), matPoolWater);
          pool.position.set(v.x - 2, deckY + 0.18, v.z + 4.8);
          scene.add(pool);
          palmPositions.push({ x: v.x + 8.5, y: deckY, z: v.z + 5.2, s: 0.95 });
        });

        for (let i = 0; i < 64; i++) {
          const px = -235 + ((i * 89) % 470);
          const pz = -305 + ((i * 53) % 210);
          if (Math.abs(pz - signZ) < 16 && Math.abs(px) < 75) continue;
          if (villas.some(v => Math.hypot(px - v.x, pz - v.z) < 22)) continue;
          const py = getTerrainHeight(px, pz);
          if (py > BASE_LAND_Y + 1) pinePositions.push({ x: px, y: py, z: pz, s: 0.9 + (i % 4) * 0.22 });
        }

        addVendingMachine(-8, -156, 0, getTerrainHeight(-8, -156));
        addJumpTire(14, -156, getTerrainHeight(14, -156));
      }

      /* =======================================================================
         9. ZONE 3: VESPUCCI BEACH, PROMENADE, WOODEN PIER & ROTATING FERRIS WHEEL
         ======================================================================= */
      let ferrisWheelPivot = null;
      function buildVespucciBeach() {
        const gy = BASE_LAND_Y;

        // Terrain-Conforming Golden Sand Strip (Vertices match getTerrainHeight + 0.04 — ZERO Sinking!)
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

        // Palm-Lined Beachfront Promenade Boardwalk (X = -150)
        const prom = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.35, 310), matSidewalk);
        prom.position.set(-150, gy + 0.16, 45);
        prom.receiveShadow = true;
        scene.add(prom);
        platforms.push({ minX: -154.5, maxX: -145.5, minZ: -110, maxZ: 200, y: gy + 0.34 });

        for (let z = -90; z <= 180; z += 22) {
          palmPositions.push({ x: -156, y: gy, z, s: 1.15 });
          streetlightItems.push({ x: -146.5, y: gy + 0.3, z: z + 11, ry: -Math.PI / 2 });
        }

        // Colorful 2-to-3 Story Beachfront Shops along East Edge of Promenade (X = -136)
        const shopColors = [0xf43f5e, 0x06b6d4, 0xfbbf24, 0xec4899, 0x34d399, 0xfb923c];
        for (let i = 0; i < 10; i++) {
          const sz = -75 + i * 26;
          if (Math.abs(sz - 40) < 16) continue;
          const sh = (i % 2 === 0) ? 7.2 : 10.2;
          const shopMat = new THREE.MeshStandardMaterial({ color: shopColors[i % shopColors.length], roughness: 0.72 });
          addSolidBox(-136, gy + sh / 2, sz, 11, sh, 16, shopMat, false, true, '#fb923c');
          platforms.push({ minX: -141.5, maxX: -130.5, minZ: sz - 8, maxZ: sz + 8, y: gy + sh });
          const awning = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 14), matWhiteTrim);
          awning.position.set(-143, gy + 3.3, sz); awning.rotation.z = 0.25;
          scene.add(awning);
        }

        // WOODEN PIER EXTENDING INTO PACIFIC OCEAN AT Z = +40 (X: -182 to -278)
        const pierY = gy + 2.0;
        const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(96, 0.55, 13.5), matPierWood);
        pierDeck.position.set(-230, pierY - 0.25, 40);
        pierDeck.receiveShadow = true;
        scene.add(pierDeck); shootObstacles.push(pierDeck);
        platforms.push({ minX: -278, maxX: -182, minZ: 33.2, maxZ: 46.8, y: pierY });
        mapStructures.push({ x: -230, z: 40, w: 96, d: 13.5, color: '#a16207' });

        // Walkable Beach-to-Pier Ramp starting cleanly on flat beach (X = -167 to -182)!
        addRamp(-174.5, 40, 15.0, 12.0, gy + 0.04, pierY, 'west', matPierWood);

        const pilingGeo = new THREE.CylinderGeometry(0.32, 0.36, 7.0, 6);
        const pilingMat = new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.9 });
        for (let px = -188; px >= -274; px -= 14) {
          [-5.6, 5.6].forEach(oz => {
            const p = new THREE.Mesh(pilingGeo, pilingMat);
            p.position.set(px, pierY - 3.6, 40 + oz);
            scene.add(p);
          });
        }
        addSolidBox(-230, pierY + 0.65, 33.4, 94, 1.1, 0.35, pilingMat, false, true);
        addSolidBox(-230, pierY + 0.65, 46.6, 94, 1.1, 0.35, pilingMat, false, true);

        // ROTATING 3D FERRIS WHEEL AT THE END OF THE PIER (X = -266, Z = 40)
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

        const gondolaColors = [0xef4444, 0x38bdf8, 0xfacc15, 0x22c55e, 0xa855f7, 0xf97316];
        const spokeGeo = new THREE.BoxGeometry(0.22, fwR * 2, 0.22);
        const gondGeo  = new THREE.BoxGeometry(2.0, 2.0, 3.6);
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          if (k < 6) {
            const spL = new THREE.Mesh(spokeGeo, matWhiteTrim); spL.rotation.z = ang; spL.position.z = -2.2;
            const spR = new THREE.Mesh(spokeGeo, matWhiteTrim); spR.rotation.z = ang; spR.position.z = 2.2;
            ferrisWheelPivot.add(spL, spR);
          }
          const cab = new THREE.Mesh(gondGeo, new THREE.MeshStandardMaterial({ color: gondolaColors[k % gondolaColors.length], roughness: 0.4 }));
          cab.position.set(Math.cos(ang) * fwR, Math.sin(ang) * fwR, 0);
          ferrisWheelPivot.add(cab);
        }
        scene.add(ferrisWheelPivot);

        addVendingMachine(-152, 56, Math.PI / 2, gy + 0.34);
        addJumpTire(-194, 40, pierY);
      }

      /* =======================================================================
         10. ZONE 4: CONCRETE STORM CANAL (X=+155), 3 BRIDGES & EAST LS CUL-DE-SAC
         ======================================================================= */
      function buildCanalAndEastLS() {
        const gy = BASE_LAND_Y;
        const canalX = 155;

        // Sunken Storm-Drain Concrete Floor & Shallow Water Channel (Depth -5m)
        const canalBed = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 326), matConcrete);
        canalBed.position.set(canalX, gy - 5.1, 70); canalBed.receiveShadow = true;
        const canalWater = new THREE.Mesh(new THREE.PlaneGeometry(8, 324), matPoolWater);
        canalWater.rotation.x = -Math.PI / 2; canalWater.position.set(canalX, gy - 4.78, 70);
        scene.add(canalBed, canalWater);

        // Sloped 45° Concrete Embankment Side Walls
        const wallGeo = new THREE.BoxGeometry(7.2, 0.6, 326);
        const bankW = new THREE.Mesh(wallGeo, matConcrete);
        bankW.position.set(canalX - 13.0, gy - 2.5, 70); bankW.rotation.z = -0.68;
        const bankE = new THREE.Mesh(wallGeo, matConcrete);
        bankE.position.set(canalX + 13.0, gy - 2.5, 70); bankE.rotation.z = 0.68;
        scene.add(bankW, bankE);

        // Low Safety Parapet Curbs along Canal Rim (with wide openings at the 3 bridges + canal access ramp at Z=0!)
        const curbSegs = [
          [-90, -50], [-30, -8], [8, 30], [50, 110], [130, 225]
        ];
        curbSegs.forEach(([z0, z1]) => {
          const cz = (z0 + z1) / 2;
          const clen = z1 - z0;
          addSolidBox(canalX - 14.5, gy + 0.45, cz, 0.8, 0.9, clen, matConcrete, false, true);
          addSolidBox(canalX + 14.5, gy + 0.45, cz, 0.8, 0.9, clen, matConcrete, false, true);
        });
        // Walkable Concrete Ramp into Sunken Canal at Z = 0
        addRamp(canalX - 10.5, 0, 11.0, 9.0, gy - 4.85, gy + 0.1, 'west', matConcrete);

        // 3 Concrete Road Bridges Crossing the Canal at Z = -40, +40, +120 + Full Connector Roads!
        CANAL_BRIDGES_Z.forEach(bz => {
          // Connector road from Downtown (X=112) to East LS (X=195) right over the bridge!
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

        // Main East-West Boulevard continuing East of Bridge Z=40 (X=195 to 295)
        const eastBlvd = new THREE.Mesh(new THREE.PlaneGeometry(16, 100), matAsphalt4);
        eastBlvd.rotation.x = -Math.PI / 2; eastBlvd.rotation.z = Math.PI / 2;
        eastBlvd.position.set(245, gy + 0.22, 40);
        scene.add(eastBlvd);
        mapStructures.push({ x: 245, z: 40, w: 100, d: 15, color: '#1f2937' });

        // East LS North-South Spine Road (X = +195) & Grove Street Circular Cul-de-Sac at (240, 80)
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
        window.roadWaypoints.push({ x: 195, y: gy + 0.16, z: 80, zone: 'east_ls' });
        window.roadWaypoints.push({ x: 240, y: gy + 0.20, z: 80, zone: 'grove_culdesac' });

        // Suburban Single-Story Houses with Exact Rotation-Aware Colliders!
        const subColors = [0xd6c7ae, 0xcbd5e1, 0xe2d5c1, 0xb8c9b0, 0xddd1b8, 0xd4b9a6];
        for (let k = 0; k < 7; k++) {
          const ang = -Math.PI * 0.78 + (k / 6) * Math.PI * 1.56;
          const hx = 240 + Math.cos(ang) * 32;
          const hz = 80 + Math.sin(ang) * 32;
          const ry = -ang + Math.PI / 2;
          houseInstances.push({ x: hx, y: gy, z: hz, ry, color: subColors[k % subColors.length] });
          registerBoxCollider(hx, gy + 2.4, hz, 10.2, 4.8, 8.2, ry);
          mapStructures.push({ x: hx, z: hz, w: 10.5, d: 8.5, color: '#d6c7ae' });
        }
        [[222, 18], [248, 18], [274, 18], [222, 136], [248, 136], [274, 136], [180, 12], [180, 118]].forEach(([hx, hz], idx) => {
          houseInstances.push({ x: hx, y: gy, z: hz, ry: 0, color: subColors[(idx + 2) % subColors.length] });
          registerBoxCollider(hx, gy + 2.4, hz, 10.2, 4.8, 8.2, 0);
          mapStructures.push({ x: hx, z: hz, w: 10.5, d: 8.5, color: '#d6c7ae' });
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
         11. ZONE 5: SOUTH AIRPORT (RUNWAY & HANGARS) + SHIPPING PORT (CRANES!)
         ======================================================================= */
      function buildAirportAndDocks() {
        const gy = BASE_LAND_Y;

        // ---- SOUTH-WEST: LSIA AIRPORT ----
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

        // 3 Giant Walkable Airport Hangars along Z = +206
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

        // Airport Control Tower at (14, 206)
        addSolidBox(14, gy + 13, 206, 7.5, 26, 7.5, matConcrete, false, true, '#e2e8f0');
        addSolidBox(14, gy + 28, 206, 11.5, 4.5, 11.5, matSkyBlue, false, false);

        // ---- SOUTH-EAST: SHIPPING PORT & DOCKS ----
        const dockQuay = new THREE.Mesh(new THREE.BoxGeometry(206, 0.4, 134), matConcrete);
        dockQuay.position.set(160, gy + 0.2, 242); dockQuay.receiveShadow = true;
        scene.add(dockQuay);
        platforms.push({ minX: 57, maxX: 263, minZ: 175, maxZ: 309, y: gy + 0.4 });

        const contPalette = [0xdc2626, 0x2563eb, 0xf97316, 0x16a34a, 0xeab308, 0x0284c7];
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
            mapStructures.push({ x: bx, z: cz, w: cw, d: cd, color: '#ef4444' });
          }
        });

        // 3 Tall Red & White Gantry Port Cranes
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

        // 4 Sloped On/Off Ramps Connecting Elevated Y=8m Freeway to Ground Avenues!
        addRamp(-118, 162, 34, 9.5, gy + 0.16, fy + 0.06, 'west', matAsphalt2);
        addRamp(118,  -86, 34, 9.5, gy + 0.16, fy + 0.06, 'east', matAsphalt2);
        addRamp(-134, -40, 9.5, 34, gy + 0.16, fy + 0.06, 'south', matAsphalt2);
        addRamp(134,  112, 9.5, 34, gy + 0.16, fy + 0.06, 'north', matAsphalt2);
      }

      /* =======================================================================
         13. BUILD ALL ZONES & INSTANCED BATCHES (ULTRA-SMOOTH 60 FPS!)
         ======================================================================= */
      function addVendingMachine(x, z, rotY = 0, baseY = BASE_LAND_Y) {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.35, 0.9), new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.48, metalness: 0.42 }));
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

      buildDowntown();
      buildVinewoodHills();
      buildVespucciBeach();
      buildCanalAndEastLS();
      buildAirportAndDocks();
      buildPerimeterFreeway();

      addZipline(-112, 40, -150, 40);
      addZipline(112,  40,  188, 40);
      addZipline(0,   -72,    0, -155);

      /* =======================================================================
         14. INSTANCED MESH COMPILATION (DRIVES ALL REPEATED PROPS AT 60 FPS!)
         ======================================================================= */
      const dummy = new THREE.Object3D();
      const tmpColor = new THREE.Color();

      // A. Instanced Palm Trees
      if (palmPositions.length > 0) {
        const palmTrunkGeo = new THREE.CylinderGeometry(0.16, 0.30, 8.6, 6);
        const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5836, roughness: 0.92 });
        const palmCrownGeo = new THREE.ConeGeometry(2.8, 2.2, 7);
        const palmCrownMat = new THREE.MeshStandardMaterial({ color: 0x2d6a2e, roughness: 0.88 });
        const iTrunks = new THREE.InstancedMesh(palmTrunkGeo, palmTrunkMat, palmPositions.length);
        const iCrowns = new THREE.InstancedMesh(palmCrownGeo, palmCrownMat, palmPositions.length);
        palmPositions.forEach((p, idx) => {
          dummy.position.set(p.x, p.y + 4.2 * p.s, p.z);
          dummy.rotation.set(0.08, idx * 1.1, 0.06);
          dummy.scale.setScalar(p.s);
          dummy.updateMatrix();
          iTrunks.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(p.x + 0.35 * p.s, p.y + 8.6 * p.s, p.z + 0.25 * p.s);
          dummy.rotation.set(0, idx * 0.8, 0);
          dummy.scale.set(p.s, p.s * 0.72, p.s);
          dummy.updateMatrix();
          iCrowns.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iTrunks, iCrowns);
      }

      // B. Instanced Hillside Pine Trees
      if (pinePositions.length > 0) {
        const pTGeo = new THREE.CylinderGeometry(0.22, 0.38, 4.2, 5);
        const pCGeo = new THREE.ConeGeometry(2.3, 6.8, 6);
        const pTMat = new THREE.MeshStandardMaterial({ color: 0x4a321f, roughness: 0.95 });
        const pCMat = new THREE.MeshStandardMaterial({ color: 0x244726, roughness: 0.92 });
        const iPT = new THREE.InstancedMesh(pTGeo, pTMat, pinePositions.length);
        const iPC = new THREE.InstancedMesh(pCGeo, pCMat, pinePositions.length);
        pinePositions.forEach((p, idx) => {
          dummy.position.set(p.x, p.y + 2.0 * p.s, p.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(p.s);
          dummy.updateMatrix();
          iPT.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(p.x, p.y + 5.4 * p.s, p.z);
          dummy.updateMatrix();
          iPC.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iPT, iPC);
      }

      // C. Instanced Streetlights
      if (streetlightItems.length > 0) {
        const poleGeo = new THREE.CylinderGeometry(0.09, 0.14, 7.2, 6);
        const lampGeo = new THREE.BoxGeometry(1.4, 0.22, 0.42);
        const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const iPoles = new THREE.InstancedMesh(poleGeo, matDarkMetal, streetlightItems.length);
        const iLamps = new THREE.InstancedMesh(lampGeo, lampMat, streetlightItems.length);
        streetlightItems.forEach((s, idx) => {
          dummy.position.set(s.x, s.y + 3.6, s.z);
          dummy.rotation.set(0, s.ry, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          iPoles.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(s.x + Math.sin(s.ry) * 0.7, s.y + 7.1, s.z + Math.cos(s.ry) * 0.7);
          dummy.updateMatrix();
          iLamps.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iPoles, iLamps);
      }

      // D. Instanced Corner Traffic Light Poles
      if (trafficLightItems.length > 0) {
        const tlPoleGeo = new THREE.CylinderGeometry(0.11, 0.15, 6.2, 6);
        const tlBoxGeo  = new THREE.BoxGeometry(0.55, 1.5, 0.55);
        const iTLP = new THREE.InstancedMesh(tlPoleGeo, matDarkMetal, trafficLightItems.length);
        const iTLB = new THREE.InstancedMesh(tlBoxGeo, matYellowTrim, trafficLightItems.length);
        trafficLightItems.forEach((t, idx) => {
          dummy.position.set(t.x, t.y + 3.1, t.z);
          dummy.rotation.set(0, t.ry, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          iTLP.setMatrixAt(idx, dummy.matrix);
          dummy.position.set(t.x, t.y + 5.7, t.z);
          dummy.updateMatrix();
          iTLB.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iTLP, iTLB);
      }

      // E. Instanced Fire Hydrants
      if (hydrantPositions.length > 0) {
        const hydGeo = new THREE.CylinderGeometry(0.16, 0.20, 0.85, 6);
        const iHyd = new THREE.InstancedMesh(hydGeo, matRedTrim, hydrantPositions.length);
        hydrantPositions.forEach((h, idx) => {
          dummy.position.set(h.x, h.y + 0.42, h.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          iHyd.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iHyd);
      }

      // F. Instanced Rooftop AC Units
      if (acUnitPositions.length > 0) {
        const acGeo = new THREE.BoxGeometry(2.6, 1.8, 2.2);
        const iAC = new THREE.InstancedMesh(acGeo, matConcrete, acUnitPositions.length);
        acUnitPositions.forEach((a, idx) => {
          dummy.position.set(a.x, a.y, a.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          iAC.setMatrixAt(idx, dummy.matrix);
        });
        scene.add(iAC);
      }

      // G. Instanced Freeway Concrete Support Pillars (Stopped cleanly at gy+7.6 under deck!)
      if (pillarPositions.length > 0) {
        const pilGeo = new THREE.CylinderGeometry(1.1, 1.3, 7.6, 8);
        const iPil = new THREE.InstancedMesh(pilGeo, matConcrete, pillarPositions.length);
        pillarPositions.forEach((p, idx) => {
          dummy.position.set(p.x, p.y, p.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          iPil.setMatrixAt(idx, dummy.matrix);
          registerBoxCollider(p.x, p.y, p.z, 2.4, 7.6, 2.4, 0);
        });
        scene.add(iPil);
      }

      // H. Instanced Colorful Shipping Containers (Docks)
      if (containerInstances.length > 0) {
        const cGeo = new THREE.BoxGeometry(8.0, 2.9, 3.0);
        const iCont = new THREE.InstancedMesh(cGeo, matContainer, containerInstances.length);
        containerInstances.forEach((c, idx) => {
          dummy.position.set(c.x, c.y, c.z);
          dummy.rotation.set(0, c.ry, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          iCont.setMatrixAt(idx, dummy.matrix);
          iCont.setColorAt(idx, tmpColor.setHex(c.color));
        });
        if (iCont.instanceColor) iCont.instanceColor.needsUpdate = true;
        scene.add(iCont);
        shootObstacles.push(iCont);
      }

      // I. Instanced Suburban Houses + Pitched Roofs (East LS & Cul-de-Sac)
      if (houseInstances.length > 0) {
        const hBodyGeo = new THREE.BoxGeometry(10.0, 4.2, 8.0);
        const hRoofGeo = new THREE.ConeGeometry(7.2, 2.6, 4);
        const hBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
        const hRoofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85 });
        const iHB = new THREE.InstancedMesh(hBodyGeo, hBodyMat, houseInstances.length);
        const iHR = new THREE.InstancedMesh(hRoofGeo, hRoofMat, houseInstances.length);
        houseInstances.forEach((h, idx) => {
          dummy.position.set(h.x, h.y + 2.1, h.z);
          dummy.rotation.set(0, h.ry, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          iHB.setMatrixAt(idx, dummy.matrix);
          iHB.setColorAt(idx, tmpColor.setHex(h.color));

          dummy.position.set(h.x, h.y + 5.5, h.z);
          dummy.rotation.set(0, h.ry + Math.PI / 4, 0);
          dummy.scale.set(1.05, 1.0, 0.88);
          dummy.updateMatrix();
          iHR.setMatrixAt(idx, dummy.matrix);
        });
        if (iHB.instanceColor) iHB.instanceColor.needsUpdate = true;
        scene.add(iHB, iHR);
        shootObstacles.push(iHB);
      }

      /* =======================================================================
         15. VEHICLE SPAWNS, LOOT POINTS & LIVE ANIMATION UPDATE
         ======================================================================= */
      const defaultModeSelection = {
        br: 'grand',
        clash: 'downtown',
        training: 'downtown'
      };

      const vehicleSpawns = [
        [0,    40],   // Downtown Main Intersection
        [-150, 40],   // Vespucci Beach Promenade
        [155,  40],   // East LS Central Canal Bridge
        [-72,  245]   // LSIA Airport Tarmac
      ];

      const lootPoints = [
        [0,    44,   'SCAR'],
        [0,   -156,  'AWM'],
        [-162, 48,   'MP40'],
        [224,  80,   'M1887'],
        [130,  235,  'AK47']
      ];

      function update(dt) {
        if (ferrisWheelPivot) ferrisWheelPivot.rotation.z += dt * 0.24;
        texOcean.offset.x += dt * 0.035;
        texOcean.offset.y += dt * 0.015;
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
