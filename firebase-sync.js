/* =========================================================================
   XSHOOT — FIREBASE REALTIME BACKEND MODULE (firebase-sync.js)
   Standalone ES Module: Keeps backend 100% separate from frontend UI!
   Features: Auto Anonymous Auth, Live Online Presence, Profile Sync,
   Ban Check, Live Global Notices, Admin Mailbox Gifts & Redeem Codes.
   ========================================================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, set, update, get, onValue, onDisconnect, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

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
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

let currentUid = null;
let lastSyncedJson = "";

/* ==================== HELPER: LOCAL PROFILE READ/WRITE ==================== */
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
    // Update visible lobby name/gold/diamonds if present
    const nameEl = document.getElementById("player-name-text");
    if (nameEl && prof.name) nameEl.textContent = prof.name;
    const pName = document.getElementById("plate-name-txt");
    if (pName && prof.name) pName.textContent = prof.name;
  } catch {}
}

/* ==================== UI: TOAST, NOTICE BANNER, BAN SCREEN & REDEEM ==================== */
function injectStyles() {
  if (document.getElementById("fb-sync-style")) return;
  const st = document.createElement("style");
  st.id = "fb-sync-style";
  st.textContent = `
    #fb-toast {
      position: fixed; top: 14px; left: 50%; transform: translateX(-50%) translateY(-80px);
      z-index: 12000; padding: 9px 18px; border-radius: 99px;
      background: rgba(15, 23, 42, 0.92); color: #fde047;
      border: 1.5px solid rgba(250, 204, 21, 0.7); font-size: 12px; font-weight: 900;
      letter-spacing: 0.5px; box-shadow: 0 10px 30px rgba(0,0,0,0.45);
      transition: transform 0.28s cubic-bezier(0.22,1,0.36,1), opacity 0.25s; opacity: 0;
      pointer-events: none; white-space: nowrap;
    }
    #fb-toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }
    #fb-notice-bar {
      position: fixed; top: 58px; left: 50%; transform: translateX(-50%);
      z-index: 9500; max-width: min(90vw, 440px); padding: 7px 14px; border-radius: 10px;
      background: rgba(255, 255, 255, 0.90); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      border: 1.5px solid #f59e0b; color: #0f172a; font-size: 11px; font-weight: 800;
      display: none; align-items: center; gap: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.28);
    }
    #fb-notice-bar button {
      border: none; background: #0f172a; color: #fff; border-radius: 6px;
      padding: 2px 7px; font-size: 10px; font-weight: 900; cursor: pointer;
    }
    #fb-ban-screen {
      position: fixed; inset: 0; z-index: 99999; background: rgba(9, 13, 22, 0.96);
      display: none; align-items: center; justify-content: center; padding: 20px;
    }
    .fb-ban-card {
      width: min(92vw, 380px); padding: 24px 20px; border-radius: 18px; text-align: center;
      background: rgba(255, 255, 255, 0.95); color: #0f172a; border: 2px solid #ef4444;
      box-shadow: 0 20px 50px rgba(0,0,0,0.6);
    }
    .fb-ban-card h2 { color: #dc2626; font-size: 20px; font-weight: 900; margin-bottom: 8px; }
    .fb-ban-card p { font-size: 13px; color: #334155; font-weight: 700; line-height: 1.5; }
    #fb-redeem-btn {
      position: fixed; right: 12px; top: 158px; z-index: 22;
      width: 52px; padding: 5px 2px; border-radius: 8px; cursor: pointer;
      background: rgba(10, 15, 28, 0.42); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px);
      border: 1px solid rgba(250, 204, 21, 0.48); color: #fde047;
      display: none; flex-direction: column; align-items: center; gap: 2px;
      font-size: 8px; font-weight: 900; letter-spacing: 0.4px;
    }
    #fb-redeem-modal {
      position: fixed; inset: 0; z-index: 11000; background: rgba(9, 13, 22, 0.72);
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
function showToast(msg) {
  let el = document.getElementById("fb-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "fb-toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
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
      <input id="fb-redeem-input" type="text" maxlength="24" placeholder="ENTER CODE (E.G. XSHOOT500)" />
      <button id="fb-redeem-go" class="fb-redeem-submit">CLAIM REWARD</button>
      <div id="fb-redeem-msg"></div>
    </div>
  `;
  document.body.appendChild(modal);

  // Show redeem button only when lobby-screen is visible
  const syncBtnVis = () => {
    const lobby = document.getElementById("lobby-screen");
    btn.style.display = (lobby && lobby.style.display !== "none") ? "flex" : "none";
  };
  setInterval(syncBtnVis, 600);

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
        msgEl.style.color = "#dc2626"; msgEl.textContent = "This code is disabled."; return;
      }
      const claimedBy = data.claimedBy || {};
      if (claimedBy[currentUid]) {
        msgEl.style.color = "#dc2626"; msgEl.textContent = "You already claimed this code!"; return;
      }
      const maxUses = Number(data.maxUses) || 100;
      if (Object.keys(claimedBy).length >= maxUses) {
        msgEl.style.color = "#dc2626"; msgEl.textContent = "Code limit reached!"; return;
      }

      // Mark claimed in Firebase
      await set(ref(db, `redeemCodes/${code}/claimedBy/${currentUid}`), serverTimestamp());

      // Add rewards to local profile & sync to Firebase
      const gold = Math.max(0, Number(data.gold) || 0);
      const diamonds = Math.max(0, Number(data.diamonds) || 0);
      const prof = readLocalProfile() || { name: "PRO_PLAYER", level: 1, gold: 1000, diamonds: 100 };
      prof.gold = (Number(prof.gold) || 0) + gold;
      prof.diamonds = (Number(prof.diamonds) || 0) + diamonds;
      writeLocalProfile(prof);
      await syncProfileToCloud(true);

      msgEl.style.color = "#16a34a";
      msgEl.textContent = `CLAIMED! +${gold} GOLD, +${diamonds} DIA (Refresh if needed)`;
      showToast(`REDEEMED +${gold}G +${diamonds}D!`);
    } catch (err) {
      msgEl.style.color = "#dc2626";
      msgEl.textContent = "Failed to claim. Try again.";
    }
  });
}

/* ==================== SYNC ENGINE ==================== */
async function syncProfileToCloud(force = false) {
  if (!currentUid) return;
  const prof = readLocalProfile();
  if (!prof) return;
  const jsonStr = JSON.stringify(prof);
  if (!force && jsonStr === lastSyncedJson) return;
  lastSyncedJson = jsonStr;

  try {
    await update(ref(db, `players/${currentUid}`), {
      firebaseUid: currentUid,
      gameUid: prof.uid || "",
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
    });
  } catch {}
}

function startListeners(uid) {
  // 1. Live Online Presence (Auto-removes when player closes game/tab)
  const onlineRef = ref(db, `online/${uid}`);
  const prof = readLocalProfile();
  set(onlineRef, {
    name: (prof && prof.name) || "PRO_PLAYER",
    joinedAt: serverTimestamp()
  }).catch(() => {});
  onDisconnect(onlineRef).remove().catch(() => {});

  // 2. Ban Listener
  onValue(ref(db, `bans/${uid}`), snap => {
    let banEl = document.getElementById("fb-ban-screen");
    if (!banEl) {
      banEl = document.createElement("div");
      banEl.id = "fb-ban-screen";
      banEl.innerHTML = `<div class="fb-ban-card"><h2>ACCOUNT BANNED</h2><p id="fb-ban-reason"></p></div>`;
      document.body.appendChild(banEl);
    }
    if (snap.exists() && snap.val()) {
      const b = snap.val();
      document.getElementById("fb-ban-reason").textContent = b.reason || "Your account has been suspended by Admin.";
      banEl.style.display = "flex";
    } else {
      banEl.style.display = "none";
    }
  });

  // 3. Global Live Notice Listener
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
    if (n && n.active && n.message) {
      document.getElementById("fb-notice-txt").textContent = (n.title ? `${n.title}: ` : "") + n.message;
      bar.style.display = "flex";
    } else {
      bar.style.display = "none";
    }
  });

  // 4. Admin Mailbox Gift Listener (Auto-claims Gold/Diamonds sent by Admin!)
  onValue(ref(db, `mailbox/${uid}`), snap => {
    if (!snap.exists()) return;
    const msgs = snap.val();
    Object.keys(msgs).forEach(async msgId => {
      const m = msgs[msgId];
      if (!m || m.claimed === true) return;
      const g = Math.max(0, Number(m.gold) || 0);
      const d = Math.max(0, Number(m.diamonds) || 0);
      try {
        await set(ref(db, `mailbox/${uid}/${msgId}/claimed`), true);
        if (g > 0 || d > 0) {
          const cur = readLocalProfile() || { name: "PRO_PLAYER", level: 1, gold: 1000, diamonds: 100 };
          cur.gold = (Number(cur.gold) || 0) + g;
          cur.diamonds = (Number(cur.diamonds) || 0) + d;
          writeLocalProfile(cur);
          syncProfileToCloud(true);
          showToast(`ADMIN GIFT: +${g} GOLD, +${d} DIA!`);
        }
      } catch {}
    });
  });

  // 5. Periodic Profile Sync (every 6 seconds if localStorage changed)
  syncProfileToCloud(true);
  setInterval(() => syncProfileToCloud(false), 6000);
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

// Expose clean global API for future frontend redesigns!
window.XShootBackend = {
  getUid: () => currentUid,
  syncNow: () => syncProfileToCloud(true),
  openRedeem: () => {
    const m = document.getElementById("fb-redeem-modal");
    if (m) m.style.display = "flex";
  }
};
