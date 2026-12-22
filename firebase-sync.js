/* =========================================================================
   XSHOOT — FIREBASE REALTIME BACKEND MODULE v2.0 (firebase-sync.js)
   100% Decoupled ES Module: Safe across any future Frontend redesign!
   Features:
     1. Auto Anonymous Auth + Automatic 5-Digit Serial Player UID (00001+)
     2. Live Presence & Match Monitor (Lobby / In Match, Mode, Map, HP, Kills, Gun)
     3. Cloud Profile Sync + Admin Mailbox (Gifts & Direct Profile Edits)
     4. Live Global Notices, Ban Enforcement, Maintenance Mode & App Update Gate
     5. Redeem Codes (Active/Pause, Max Uses, Single Claim per User)
   ========================================================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getDatabase, ref, set, update, get, onValue, onDisconnect,
  runTransaction, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAb_3tGRZ_c7L11GsZnEnH0jPAiIjuEbz8",
  authDomain: "xshoot-ssbm.firebaseapp.com",
  databaseURL: "https://xshoot-ssbm-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "xshoot-ssbm",
  storageBucket: "xshoot-ssbm.firebasestorage.app",
  messagingSenderId: "862859735748",
  appId: "1:862859735748:web:baf0aab085481a3aca0f91"
};

const PROFILE_KEY = "xshoot_profile_v1";
const ABOUT_CACHE_KEY = "xshoot_about_cache_v1";
const CURRENT_APP_VERSION = "1.2.2";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

let currentUid = null;
let assignedPlayerNo = "";
let lastSyncedJson = "";
let lastOnlineSig = "";
let listenersStarted = false;
let pendingReloadChanges = false;
let liveAboutData = null;

/* ==================== HELPERS ==================== */
function formatPlayerNo(num) {
  const n = Math.max(1, Math.floor(Number(num) || 1));
  return String(n).padStart(5, "0"); // 00001..99999 -> auto expands to 100000+
}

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

function compareVer(a, b) {
  const pa = String(a || "0").replace(/^v/i, "").split(".").map(n => parseInt(n, 10) || 0);
  const pb = String(b || "0").replace(/^v/i, "").split(".").map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d;
  }
  return 0;
}

function readLocalProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalProfile(prof) {
  try {
    const str = JSON.stringify(prof);
    lastSyncedJson = str;
    localStorage.setItem(PROFILE_KEY, str);
    const nameEl = document.getElementById("player-name-text");
    if (nameEl && prof.name) nameEl.textContent = prof.name;
    const pName = document.getElementById("plate-name-txt");
    if (pName && prof.name) pName.textContent = prof.name;
    const pLv = document.getElementById("plate-lv-txt");
    if (pLv && prof.level) pLv.textContent = `LV.${prof.level}`;
  } catch {}
}

function isElVisible(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  const st = window.getComputedStyle(el);
  return st.display !== "none" && st.visibility !== "hidden" && st.opacity !== "0";
}

function detectLiveActivity() {
  const prof = readLocalProfile() || {};
  const inMatch = isElVisible("hud");
  const inLoading = isElVisible("match-loading");
  const inEnd = isElVisible("end-screen");
  const inLobby = isElVisible("lobby-screen");

  let status = "IN LOBBY";
  if (inMatch) status = "IN MATCH";
  else if (inLoading) status = "LOADING";
  else if (inEnd) status = "RESULT";
  else if (!inLobby) status = "STARTING";

  const activeChip = document.querySelector(".mode-chip.active");
  let mode = activeChip ? (activeChip.textContent || "").trim() : "CLASSIC BR";
  let mapName = (document.getElementById("lobby-map-name")?.textContent || "").trim() || "LS • BERMUDA";
  const loadBadge = (document.getElementById("match-load-badge")?.textContent || "").trim();
  if (inMatch && loadBadge.includes("•")) {
    const parts = loadBadge.split("•").map(s => s.trim());
    if (parts[0]) mode = parts[0];
    if (parts[1]) mapName = parts[1];
  }

  const hp = inMatch ? ((document.getElementById("ui-hp")?.textContent || "").trim() || "HP 200/200") : "";
  const kills = inMatch ? (Number(document.getElementById("ui-kills")?.textContent) || 0) : 0;
  const alive = inMatch ? (Number(document.getElementById("ui-alive")?.textContent) || 0) : 0;
  const weapon = inMatch ? ((document.getElementById("active-wpn-name")?.textContent || "").trim() || "FIST") : "";

  const liveAge = computeCurrentAge(prof.baseAge, prof.ageSetAt);
  return {
    playerNo: assignedPlayerNo || prof.uid || "",
    name: prof.name || "PRO_PLAYER",
    age: liveAge,
    level: Number(prof.level) || 1,
    status,
    mode,
    map: mapName,
    hp,
    kills,
    alive,
    weapon
  };
}

/* ==================== UI INJECTION ==================== */
function injectStyles() {
  if (document.getElementById("fb-sync-style")) return;
  const st = document.createElement("style");
  st.id = "fb-sync-style";
  st.textContent = `
    #fb-toast {
      position: fixed; top: 14px; left: 50%; transform: translateX(-50%) translateY(-90px);
      z-index: 12500; padding: 9px 16px; border-radius: 99px;
      background: rgba(15, 23, 42, 0.94); color: #fde047;
      border: 1.5px solid rgba(250, 204, 21, 0.72); font-size: 12px; font-weight: 900;
      letter-spacing: 0.4px; box-shadow: 0 12px 32px rgba(0,0,0,0.48);
      transition: transform 0.28s cubic-bezier(0.22,1,0.36,1), opacity 0.25s; opacity: 0;
      display: flex; align-items: center; gap: 10px; max-width: 92vw;
    }
    #fb-toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }
    #fb-toast-btn {
      display: none; border: none; border-radius: 99px; padding: 4px 10px;
      background: linear-gradient(135deg,#f97316,#ea580c); color: #fff;
      font-size: 10px; font-weight: 900; cursor: pointer;
    }
    #fb-notice-bar {
      position: fixed; top: 58px; left: 50%; transform: translateX(-50%);
      z-index: 9500; max-width: min(92vw, 460px); padding: 8px 14px; border-radius: 12px;
      background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      border: 1.5px solid #f59e0b; color: #0f172a; font-size: 11px; font-weight: 800;
      display: none; align-items: center; gap: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.28);
    }
    #fb-notice-bar.urgent { border-color: #ef4444; background: rgba(254,242,242,0.96); color: #991b1b; }
    #fb-notice-bar.event  { border-color: #8b5cf6; background: rgba(245,243,255,0.96); color: #4c1d95; }
    #fb-notice-bar button {
      border: none; background: #0f172a; color: #fff; border-radius: 6px;
      padding: 3px 8px; font-size: 10px; font-weight: 900; cursor: pointer; flex-shrink: 0;
    }
    .fb-gate-screen {
      position: fixed; inset: 0; z-index: 99998; background: rgba(9, 13, 22, 0.95);
      backdrop-filter: blur(8px); display: none; align-items: center; justify-content: center; padding: 20px;
    }
    .fb-gate-card {
      width: min(92vw, 390px); padding: 24px 20px; border-radius: 20px; text-align: center;
      background: rgba(255, 255, 255, 0.96); color: #0f172a; border: 2px solid #f59e0b;
      box-shadow: 0 22px 54px rgba(0,0,0,0.62);
    }
    .fb-gate-card.danger { border-color: #ef4444; }
    .fb-gate-card.update { border-color: #0284c7; }
    .fb-gate-card h2 { font-size: 20px; font-weight: 900; margin-bottom: 8px; }
    .fb-gate-card p { font-size: 13px; color: #334155; font-weight: 700; line-height: 1.5; margin-bottom: 14px; }
    .fb-gate-actions { display: flex; gap: 8px; justify-content: center; }
    .fb-gate-btn {
      flex: 1; padding: 11px 14px; border: none; border-radius: 11px;
      font-size: 12px; font-weight: 900; cursor: pointer;
    }
    #fb-redeem-btn {
      position: fixed; right: 12px; top: 158px; z-index: 22;
      width: 52px; padding: 5px 2px; border-radius: 8px; cursor: pointer;
      background: rgba(10, 15, 28, 0.44); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px);
      border: 1px solid rgba(250, 204, 21, 0.5); color: #fde047;
      display: none; flex-direction: column; align-items: center; gap: 2px;
      font-size: 8px; font-weight: 900; letter-spacing: 0.4px;
    }
    #fb-redeem-modal {
      position: fixed; inset: 0; z-index: 11500; background: rgba(9, 13, 22, 0.72);
      backdrop-filter: blur(6px); display: none; align-items: center; justify-content: center; padding: 14px;
    }
    .fb-redeem-card {
      width: min(92vw, 360px); padding: 18px; border-radius: 18px;
      background: rgba(255, 255, 255, 0.96); color: #0f172a;
      box-shadow: 0 20px 50px rgba(0,0,0,0.45);
    }
    .fb-redeem-card h3 { font-size: 16px; font-weight: 900; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
    .fb-redeem-card input {
      width: 100%; padding: 10px 12px; border-radius: 10px; border: 1.5px solid #cbd5e1;
      font-size: 14px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px;
      margin-bottom: 10px; outline: none; user-select: text; -webkit-user-select: text; touch-action: auto !important;
    }
    .fb-redeem-card input:focus { border-color: #f97316; }
    .fb-redeem-submit {
      width: 100%; padding: 11px; border: none; border-radius: 10px;
      background: linear-gradient(135deg, #f97316, #ea580c); color: #fff;
      font-size: 13px; font-weight: 900; cursor: pointer;
    }
    #fb-redeem-msg { margin-top: 8px; font-size: 12px; font-weight: 800; text-align: center; min-height: 18px; }
  `;
  document.head.appendChild(st);
}

let toastTimer = null;
function showToast(msg, showApplyBtn = false) {
  let el = document.getElementById("fb-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "fb-toast";
    el.innerHTML = `<span id="fb-toast-txt"></span><button id="fb-toast-btn">APPLY</button>`;
    document.body.appendChild(el);
    el.querySelector("#fb-toast-btn").addEventListener("click", () => window.location.reload());
  }
  el.querySelector("#fb-toast-txt").textContent = msg;
  const btn = el.querySelector("#fb-toast-btn");
  btn.style.display = showApplyBtn ? "inline-block" : "none";
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), showApplyBtn ? 6500 : 2800);
}

function ensureGateEl(id, cardCls, titleColor) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    el.className = "fb-gate-screen";
    el.innerHTML = `<div class="fb-gate-card ${cardCls}"><h2 style="color:${titleColor};"></h2><p></p><div class="fb-gate-actions"></div></div>`;
    document.body.appendChild(el);
  }
  return el;
}

function setupRedeemUI() {
  if (document.getElementById("fb-redeem-btn")) return;

  const btn = document.createElement("button");
  btn.id = "fb-redeem-btn";
  btn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fde047" stroke-width="2.2"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18"/></svg><span>REDEEM</span>`;
  document.body.appendChild(btn);

  const modal = document.createElement("div");
  modal.id = "fb-redeem-modal";
  modal.innerHTML = `
    <div class="fb-redeem-card">
      <h3><span>REDEEM CODE</span><button id="fb-redeem-close" style="border:none;background:#e2e8f0;border-radius:8px;padding:4px 10px;font-weight:900;cursor:pointer;">X</button></h3>
      <input id="fb-redeem-input" type="text" maxlength="24" placeholder="ENTER CODE (E.G. SSBM500)" />
      <button id="fb-redeem-go" class="fb-redeem-submit">CLAIM REWARD</button>
      <div id="fb-redeem-msg"></div>
    </div>
  `;
  document.body.appendChild(modal);

  setInterval(() => {
    const lobby = document.getElementById("lobby-screen");
    btn.style.display = (lobby && lobby.style.display !== "none") ? "flex" : "none";
  }, 600);

  btn.addEventListener("click", () => {
    modal.style.display = "flex";
    document.getElementById("fb-redeem-msg").textContent = "";
    document.getElementById("fb-redeem-input").value = "";
  });
  modal.querySelector("#fb-redeem-close").addEventListener("click", () => { modal.style.display = "none"; });
  modal.addEventListener("click", e => { if (e.target === modal) modal.style.display = "none"; });

  modal.querySelector("#fb-redeem-go").addEventListener("click", async () => {
    const inp = document.getElementById("fb-redeem-input");
    const msgEl = document.getElementById("fb-redeem-msg");
    const code = (inp.value || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!code) { msgEl.style.color = "#dc2626"; msgEl.textContent = "Enter a valid code."; return; }
    if (!currentUid) { msgEl.style.color = "#dc2626"; msgEl.textContent = "Connecting... try again."; return; }

    msgEl.style.color = "#475569"; msgEl.textContent = "Checking code...";
    try {
      const snap = await get(ref(db, `redeemCodes/${code}`));
      if (!snap.exists()) {
        msgEl.style.color = "#dc2626"; msgEl.textContent = "Invalid or expired code!"; return;
      }
      const data = snap.val();
      if (data.active === false) {
        msgEl.style.color = "#dc2626"; msgEl.textContent = "This code is paused by Admin."; return;
      }
      const claimedBy = data.claimedBy || {};
      if (claimedBy[currentUid]) {
        msgEl.style.color = "#dc2626"; msgEl.textContent = "You already claimed this code!"; return;
      }
      const maxUses = Number(data.maxUses) || 100;
      if (Object.keys(claimedBy).length >= maxUses) {
        msgEl.style.color = "#dc2626"; msgEl.textContent = "Code limit reached!"; return;
      }

      await set(ref(db, `redeemCodes/${code}/claimedBy/${currentUid}`), serverTimestamp());

      const gold = Math.max(0, Number(data.gold) || 0);
      const diamonds = Math.max(0, Number(data.diamonds) || 0);
      const prof = readLocalProfile() || { name: "PRO_PLAYER", level: 1, gold: 1000, diamonds: 100 };
      prof.gold = (Number(prof.gold) || 0) + gold;
      prof.diamonds = (Number(prof.diamonds) || 0) + diamonds;
      if (assignedPlayerNo) prof.uid = assignedPlayerNo;
      writeLocalProfile(prof);
      pendingReloadChanges = true;
      await syncProfileToCloud(true);

      msgEl.style.color = "#16a34a";
      msgEl.textContent = `CLAIMED! +${gold} GOLD, +${diamonds} DIA`;
      showToast(`REDEEMED +${gold}G +${diamonds}D!`, true);
    } catch {
      msgEl.style.color = "#dc2626";
      msgEl.textContent = "Failed to claim. Try again.";
    }
  });
}

/* ==================== SERIAL 5-DIGIT PLAYER UID (00001+) ==================== */
async function ensureSerialPlayerNo(uid) {
  try {
    const existingSnap = await get(ref(db, `players/${uid}/playerNo`));
    if (existingSnap.exists() && existingSnap.val()) {
      assignedPlayerNo = String(existingSnap.val());
    } else {
      const tx = await runTransaction(ref(db, "counters/lastPlayerNo"), cur => (Number(cur) || 0) + 1);
      if (tx.committed && tx.snapshot.exists()) {
        assignedPlayerNo = formatPlayerNo(tx.snapshot.val());
        await update(ref(db, `players/${uid}`), { playerNo: assignedPlayerNo });
      }
    }
    if (assignedPlayerNo) {
      const prof = readLocalProfile();
      if (prof && prof.uid !== assignedPlayerNo) {
        prof.uid = assignedPlayerNo;
        writeLocalProfile(prof);
      }
    }
  } catch {}
}

/* ==================== SYNC & LIVE PRESENCE ENGINE ==================== */
async function syncProfileToCloud(force = false) {
  if (!currentUid) return;
  const prof = readLocalProfile();
  if (!prof) return;
  if (assignedPlayerNo && prof.uid !== assignedPlayerNo) {
    prof.uid = assignedPlayerNo;
    writeLocalProfile(prof);
  }
  const jsonStr = JSON.stringify(prof);
  if (!force && jsonStr === lastSyncedJson) return;
  lastSyncedJson = jsonStr;

  const liveAge = computeCurrentAge(prof.baseAge, prof.ageSetAt);
  const payload = {
    firebaseUid: currentUid,
    gameUid: assignedPlayerNo || prof.uid || "",
    name: prof.name || "PRO_PLAYER",
    level: Number(prof.level) || 1,
    xp: Number(prof.xp) || 0,
    gold: Number(prof.gold) || 0,
    diamonds: Number(prof.diamonds) || 0,
    matches: Number(prof.matches) || 0,
    wins: Number(prof.wins) || 0,
    totalKills: Number(prof.totalKills) || 0,
    totalHeadshots: Number(prof.totalHeadshots) || 0,
    totalDamage: Number(prof.totalDamage) || 0,
    lastSeen: serverTimestamp()
  };
  if (assignedPlayerNo) payload.playerNo = assignedPlayerNo;
  if (liveAge !== null) {
    payload.baseAge = Math.floor(Number(prof.baseAge));
    payload.ageSetAt = Number(prof.ageSetAt) || Date.now();
    payload.age = liveAge;
  }

  try {
    await update(ref(db, `players/${currentUid}`), payload);
  } catch {}
}

function pushOnlineActivity(force = false) {
  if (!currentUid) return;
  const act = detectLiveActivity();
  const sig = JSON.stringify(act);
  if (!force && sig === lastOnlineSig) return;
  lastOnlineSig = sig;
  set(ref(db, `online/${currentUid}`), {
    ...act,
    updatedAt: serverTimestamp()
  }).catch(() => {});
}

async function startListeners(uid) {
  if (listenersStarted) return;
  listenersStarted = true;

  // 0. Ensure 5-digit Serial Player UID first (00001, 00002...)
  await ensureSerialPlayerNo(uid);

  // 1. Live Online Presence with Auto-Reconnect & onDisconnect Cleanup
  const onlineRef = ref(db, `online/${uid}`);
  onValue(ref(db, ".info/connected"), snap => {
    if (snap.val() === true) {
      onDisconnect(onlineRef).remove().catch(() => {});
      pushOnlineActivity(true);
    }
  });
  setInterval(() => pushOnlineActivity(false), 2500);

  // 2. Ban Listener
  onValue(ref(db, `bans/${uid}`), snap => {
    const banEl = ensureGateEl("fb-ban-screen", "danger", "#dc2626");
    if (snap.exists() && snap.val()) {
      const b = snap.val();
      banEl.querySelector("h2").textContent = "ACCOUNT BANNED";
      banEl.querySelector("p").textContent = b.reason || "Your account has been suspended by Admin.";
      banEl.querySelector(".fb-gate-actions").innerHTML = "";
      banEl.style.display = "flex";
    } else {
      banEl.style.display = "none";
    }
  });

  // 3. Maintenance Mode & Live App Update Config Listener
  onValue(ref(db, "config/game"), snap => {
    const cfg = snap.val() || {};
    const maintEl = ensureGateEl("fb-maint-screen", "", "#d97706");
    if (cfg.maintenance === true) {
      maintEl.querySelector("h2").textContent = "MAINTENANCE MODE";
      maintEl.querySelector("p").textContent = cfg.maintenanceMsg || "XShoot servers are updating. Please check back shortly!";
      maintEl.querySelector(".fb-gate-actions").innerHTML = "";
      maintEl.style.display = "flex";
    } else {
      maintEl.style.display = "none";
    }

    const updEl = ensureGateEl("fb-update-screen", "update", "#0284c7");
    if (cfg.latestVersion && compareVer(cfg.latestVersion, CURRENT_APP_VERSION) > 0) {
      updEl.querySelector("h2").textContent = `UPDATE v${cfg.latestVersion}`;
      updEl.querySelector("p").textContent = cfg.updateNotes || "A new version of XShoot is available with fixes and upgrades!";
      const actions = updEl.querySelector(".fb-gate-actions");
      actions.innerHTML = "";
      if (!cfg.forceUpdate) {
        const laterBtn = document.createElement("button");
        laterBtn.className = "fb-gate-btn";
        laterBtn.style.cssText = "background:#e2e8f0;color:#0f172a;";
        laterBtn.textContent = "LATER";
        laterBtn.addEventListener("click", () => { updEl.style.display = "none"; });
        actions.appendChild(laterBtn);
      }
      const goBtn = document.createElement("button");
      goBtn.className = "fb-gate-btn";
      goBtn.style.cssText = "background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;";
      goBtn.textContent = "UPDATE NOW";
      goBtn.addEventListener("click", () => {
        window.open(cfg.apkUrl || "https://github.com/ssbm01/Xmax.ssbm/releases/latest/download/XShoot.apk", "_blank");
      });
      actions.appendChild(goBtn);
      updEl.style.display = "flex";
    } else {
      updEl.style.display = "none";
    }
  });

  // 3b. Live Admin-Controlled About Section Listener (Updates instantly without app update!)
  onValue(ref(db, "config/about"), snap => {
    const ab = snap.exists() ? snap.val() : null;
    liveAboutData = ab;
    window.XShootAboutLive = ab;
    try {
      if (ab && typeof ab === "object") {
        localStorage.setItem(ABOUT_CACHE_KEY, JSON.stringify(ab));
      } else {
        localStorage.removeItem(ABOUT_CACHE_KEY);
      }
    } catch {}
    if (window.XShootUI && typeof window.XShootUI.updateAboutInfo === "function") {
      window.XShootUI.updateAboutInfo(ab, true);
    }
  });

  // 4. Global Live Notice Listener
  onValue(ref(db, "notices/global"), snap => {
    let bar = document.getElementById("fb-notice-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "fb-notice-bar";
      bar.innerHTML = `<span id="fb-notice-txt"></span><button id="fb-notice-x">OK</button>`;
      document.body.appendChild(bar);
      bar.querySelector("#fb-notice-x").addEventListener("click", () => { bar.style.display = "none"; });
    }
    const n = snap.val();
    bar.classList.remove("urgent", "event");
    if (n && n.active && n.message) {
      if (n.style === "urgent") bar.classList.add("urgent");
      else if (n.style === "event") bar.classList.add("event");
      document.getElementById("fb-notice-txt").textContent = (n.title ? `${n.title}: ` : "") + n.message;
      bar.style.display = "flex";
    } else {
      bar.style.display = "none";
    }
  });

  // 5. Admin Mailbox Listener (Handles BOTH Gifts & Direct Admin Profile Edits!)
  onValue(ref(db, `mailbox/${uid}`), snap => {
    if (!snap.exists()) return;
    const msgs = snap.val();
    Object.keys(msgs).forEach(async msgId => {
      const m = msgs[msgId];
      if (!m || m.claimed === true) return;
      try {
        await set(ref(db, `mailbox/${uid}/${msgId}/claimed`), true);
        const cur = readLocalProfile() || { uid: assignedPlayerNo || "00001", name: "PRO_PLAYER", level: 1, xp: 0, gold: 1000, diamonds: 100 };

        if (m.type === "set_profile") {
          if (m.name !== undefined && String(m.name).trim()) cur.name = String(m.name).trim();
          if (m.gold !== undefined) cur.gold = Math.max(0, Number(m.gold) || 0);
          if (m.diamonds !== undefined) cur.diamonds = Math.max(0, Number(m.diamonds) || 0);
          if (m.level !== undefined) cur.level = Math.max(1, Number(m.level) || 1);
          if (m.xp !== undefined) cur.xp = Math.max(0, Number(m.xp) || 0);
          if (assignedPlayerNo) cur.uid = assignedPlayerNo;
          writeLocalProfile(cur);
          pendingReloadChanges = true;
          await syncProfileToCloud(true);
          showToast("PROFILE UPDATED BY ADMIN!", true);
        } else {
          const g = Math.max(0, Number(m.gold) || 0);
          const d = Math.max(0, Number(m.diamonds) || 0);
          if (g > 0 || d > 0) {
            cur.gold = (Number(cur.gold) || 0) + g;
            cur.diamonds = (Number(cur.diamonds) || 0) + d;
            if (assignedPlayerNo) cur.uid = assignedPlayerNo;
            writeLocalProfile(cur);
            pendingReloadChanges = true;
            await syncProfileToCloud(true);
            showToast(m.note ? `${m.note} (+${g}G +${d}D)` : `ADMIN GIFT: +${g}G +${d}D!`, true);
          }
        }
      } catch {}
    });
  });

  // 6. Periodic Profile Sync (every 6 seconds if changed, unless waiting for reload apply)
  await syncProfileToCloud(true);
  setInterval(() => {
    if (!pendingReloadChanges) syncProfileToCloud(false);
  }, 6000);
}

/* ==================== BOOTSTRAP ==================== */
injectStyles();
setupRedeemUI();

onAuthStateChanged(auth, user => {
  if (user) {
    currentUid = user.uid;
    startListeners(user.uid);
  } else {
    signInAnonymously(auth).catch(() => {});
  }
});

window.XShootBackend = {
  getUid: () => currentUid,
  getPlayerNo: () => assignedPlayerNo,
  getAbout: () => liveAboutData,
  syncNow: () => syncProfileToCloud(true),
  openRedeem: () => {
    const m = document.getElementById("fb-redeem-modal");
    if (m) m.style.display = "flex";
  }
};
