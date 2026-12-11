const STORAGE_KEY = "ubl_digital_state_v3";

const BANKS = [
  "ABHI Microfinance Bank Limited",
  "APNA Microfinance Bank",
  "Advans Pakistan Micro Finance Bank LTD",
  "Al Baraka",
  "Jazzcash",
  "Easypaisa",
  "MOBILINK MICROFINANCE BANK",
  "HBL",
  "Meezan Bank",
  "UBL",
  "MCB Bank",
  "Allied Bank",
  "Bank Alfalah",
  "Faysal Bank",
  "Other Banks"
];

const DEFAULT_STATE = {
  isLoggedInOnce: false,
  firebaseUrl: "", // Admin Panel se apna Firebase Realtime DB URL daal dein (e.g. https://your-app.firebaseio.com)
  sender: {
    name: "Mudasir Abbas",
    account: "334798918",
    balance: 489990
  },
  payees: [
    { number: "03084191378", name: "Aziz Bibi", bank: "MOBILINK MICROFINANCE BANK" },
    { number: "03291667862", name: "Muddasir Abbas", bank: "Raast" },
    { number: "167599586", name: "Qadeer Motors", bank: "UBL" }
  ],
  transactions: [
    {
      id: "Ubl111226092418839991391",
      txId: "7599875210",
      type: "debit",
      amount: 10,
      balanceAfter: 489990,
      date: "December 11, 2026",
      fromName: "Mudasir Abbas",
      fromAcc: "334798918",
      toName: "Aziz Bibi",
      toAcc: "03084191378",
      bank: "MOBILINK MICROFINANCE BANK",
      description: "Raast P2p Ft To Aziz Bibi Jazzcash Acct: Pk90jcma*********378 Msgid: Ubl111226092418839991391"
    },
    {
      id: "Tmicfbpk071226059736116725",
      txId: "7528952638",
      type: "credit",
      amount: 50000,
      balanceAfter: 490000,
      date: "December 07, 2026",
      fromName: "Muddasir Abbas",
      fromAcc: "Pk77tmfb*********411",
      toName: "Mudasir Abbas",
      toAcc: "334798918",
      bank: "Easypaisa",
      description: "Raast P2p Ft From Muddasir Abbas Easypaisa Acct: Pk77tmfb*********411 Msgid: Tmicfbpk071226059736116725"
    }
  ]
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.sender && Array.isArray(parsed.payees)) return parsed;
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState(st) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
}

function getInitials(name) {
  const parts = (name || "U").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0].substring(0, 2).toUpperCase();
}

function formatPKR(num) {
  return "Rs. " + Number(num || 0).toLocaleString("en-PK");
}

function formatDateLong() {
  const d = new Date();
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const day = String(d.getDate()).padStart(2, "0");
  return `${months[d.getMonth()]} ${day}, ${d.getFullYear()}`;
}

function formatAlertDateTime() {
  const d = new Date();
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${dd}-${months[d.getMonth()]}-${d.getFullYear()} ${hh}:${mm}`;
}

function maskAccountIBAN(acc, bank) {
  const clean = (acc || "").replace(/\s+/g, "");
  const last3 = clean.slice(-3) || "000";
  const b = (bank || "").toLowerCase();
  let prefix = "Pk90ublp";
  if (b.includes("jazz") || b.includes("mobilink")) prefix = "Pk90jcma";
  else if (b.includes("easy")) prefix = "Pk77tmfb";
  else if (b.includes("meezan")) prefix = "Pk44mezn";
  else if (b.includes("hbl")) prefix = "Pk12habb";
  return `${prefix}*********${last3}`;
}

function generateMsgId(isCredit) {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yy = String(now.getFullYear()).slice(-2);
  const rand = Math.floor(1000000000000 + Math.random() * 9000000000000);
  return `${isCredit ? "Tmicfbpk" : "Ubl"}${dd}${mm}${yy}${rand}`;
}

function generateTxId() {
  return String(Math.floor(7500000000 + Math.random() * 99999999));
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Toast */
let _toastTimer = null;
function showToast(msg) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
}

/* Build Exact UBL Alert Text (Sent & Received) */
function buildAlertMessage(type, amount, partyName, bankName, accountNo, txId) {
  const amtStr = Number(amount || 0).toLocaleString("en-PK");
  const last4 = String(accountNo || "8918").slice(-4);
  const dt = formatAlertDateTime();
  const upperParty = (partyName || "ACCOUNT").toUpperCase();
  const upperBank = (bankName || "RAAST").toUpperCase();

  if (type === "credit") {
    return `PKR ${amtStr} received from ${upperParty}* in your UBL A/C *${last4} on ${dt} via your Raast ID. Tx ID ${txId}. For info 111825888.`;
  } else {
    return `PKR ${amtStr} sent to ${upperParty}* ${upperBank} from your UBL A/C *${last4} on ${dt} via Raast. Tx ID ${txId}. For info 111825888.`;
  }
}

/* Trigger 3-Second Delayed Notification + Android Call + Firebase Push */
function scheduleTransactionAlert(type, amount, partyName, bankName, accountNo, txId) {
  const state = loadState();
  const title = "Transaction Alert";
  const body = buildAlertMessage(type, amount, partyName, bankName, accountNo, txId);

  setTimeout(() => {
    // 1. Show In-App Top Push Notification Banner
    showTopPushBanner(title, body);

    // 2. Call Android Native App Notification Bridge (if inside WebView)
    if (window.Android && typeof window.Android.showNotification === "function") {
      try { window.Android.showNotification(title, body); } catch (e) {}
    }

    // 3. Push SMS Payload to Firebase Realtime Database for MessageBox App (8258)
    pushToFirebaseSMS(state.firebaseUrl, {
      sender: "8258",
      app: "UBL Digital",
      title: title,
      message: `${title} ${body}`,
      type: type,
      amount: amount,
      txId: txId,
      timestamp: Date.now()
    });
  }, 3000);
}

function showTopPushBanner(title, body) {
  let banner = document.getElementById("push-banner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "push-banner";
    banner.className = "push-banner";
    banner.innerHTML = `
      <img src="a.png" alt="UBL">
      <div class="push-content">
        <div class="push-meta"><span>UBL Digital &nbsp; now</span><span>⌃</span></div>
        <div class="push-title" id="pb-title"></div>
        <div class="push-body" id="pb-body"></div>
      </div>
    `;
    banner.onclick = () => banner.classList.remove("show");
    document.body.appendChild(banner);
  }
  document.getElementById("pb-title").textContent = title;
  document.getElementById("pb-body").textContent = body;
  banner.classList.add("show");
  setTimeout(() => banner.classList.remove("show"), 7000);
}

function pushToFirebaseSMS(dbUrl, payload) {
  if (!dbUrl || !dbUrl.startsWith("http")) return;
  const cleanUrl = dbUrl.replace(/\/+$/, "");
  fetch(`${cleanUrl}/sms_messages.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).catch(() => {});
}
