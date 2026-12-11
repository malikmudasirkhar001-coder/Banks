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
  firebaseUrl: "",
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
      fromName: "Mudasir Abbas",
      fromAcc: "Pk77tmfb*********411",
      toName: "Mudasir Abbas",
      toAcc: "334798918",
      bank: "Easypaisa",
      description: "Raast P2p Ft From Mudasir Abbas Easypaisa Acct: Pk77tmfb*********411 Msgid: Tmicfbpk071226059736116725"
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
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
  } catch (e) {}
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

function scheduleTransactionAlert(type, amount, partyName, bankName, accountNo, txId) {
  const state = loadState();
  const title = "Transaction Alert";
  const body = buildAlertMessage(type, amount, partyName, bankName, accountNo, txId);

  setTimeout(() => {
    showTopPushBanner(title, body);
    if (window.Android && typeof window.Android.showNotification === "function") {
      try { window.Android.showNotification(title, body); } catch (e) {}
    }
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

/* ==================== SAFE GLOBAL URDU VOICE AI ==================== */
let _aiRec = null;
let _aiActive = false;

function initGlobalVoiceUI() {
  if (document.getElementById("ai-voice-dock")) return;
  const dock = document.createElement("div");
  dock.id = "ai-voice-dock";
  dock.className = "ai-voice-dock hidden";
  dock.innerHTML = `
    <button class="ai-mic-orb" onclick="startGlobalListening()" aria-label="Mic">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
        <line x1="12" y1="19" x2="12" y2="23"/>
        <line x1="8" y1="23" x2="16" y2="23"/>
      </svg>
    </button>
    <div class="ai-waves">
      <span class="ai-wave-bar"></span>
      <span class="ai-wave-bar"></span>
      <span class="ai-wave-bar"></span>
      <span class="ai-wave-bar"></span>
      <span class="ai-wave-bar"></span>
    </div>
    <button class="ai-close-btn" onclick="stopGlobalVoice()">✕</button>
  `;
  document.body.appendChild(dock);

  if (sessionStorage.getItem("ubl_ai_pending_greet") === "1") {
    sessionStorage.removeItem("ubl_ai_pending_greet");
    _aiActive = true;
    dock.classList.remove("hidden");
    setTimeout(() => startGlobalListening(), 400);
  }
}

function openVoiceAssistant() {
  _aiActive = true;
  initGlobalVoiceUI();
  const dock = document.getElementById("ai-voice-dock");
  dock.classList.remove("hidden");
  startGlobalListening();
}

function stopGlobalVoice() {
  _aiActive = false;
  sessionStorage.removeItem("ubl_ai_pending_greet");
  if (_aiRec) { try { _aiRec.abort(); } catch (e) {} _aiRec = null; }
  if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  const dock = document.getElementById("ai-voice-dock");
  if (dock) {
    dock.classList.remove("listening", "speaking");
    dock.classList.add("hidden");
  }
}

function aiSpeak(text, afterSpeak) {
  const dock = document.getElementById("ai-voice-dock");
  if (_aiRec) { try { _aiRec.abort(); } catch (e) {} _aiRec = null; }

  let doneCalled = false;
  const finish = () => {
    if (doneCalled) return;
    doneCalled = true;
    if (dock) dock.classList.remove("speaking");
    if (typeof afterSpeak === "function") afterSpeak();
  };

  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ur-PK";
      u.rate = 0.96;
      if (dock) {
        dock.classList.remove("listening");
        dock.classList.add("speaking");
      }
      u.onend = finish;
      u.onerror = finish;
      window.speechSynthesis.speak(u);
      setTimeout(finish, Math.max(2500, text.length * 90));
    } catch (e) {
      finish();
    }
  } else {
    finish();
  }
}

function startGlobalListening() {
  if (!_aiActive) return;
  const dock = document.getElementById("ai-voice-dock");

  if (window.Android && typeof window.Android.startVoice === "function") {
    try { window.Android.startVoice(); } catch (e) {}
  }

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) return;

  if (_aiRec) { try { _aiRec.abort(); } catch (e) {} _aiRec = null; }

  try {
    _aiRec = new SpeechRec();
    _aiRec.lang = "ur-PK";
    _aiRec.interimResults = false;
    _aiRec.maxAlternatives = 1;

    if (dock) {
      dock.classList.remove("speaking");
      dock.classList.add("listening");
    }

    _aiRec.onresult = (e) => {
      const cmd = (e.results[0][0].transcript || "").trim();
      if (dock) dock.classList.remove("listening");
      processGlobalVoiceCommand(cmd);
    };

    _aiRec.onerror = () => {
      if (dock) dock.classList.remove("listening");
    };

    _aiRec.onend = () => {
      if (dock) dock.classList.remove("listening");
    };

    _aiRec.start();
  } catch (e) {
    if (dock) dock.classList.remove("listening");
  }
}

window.onAndroidVoiceResult = function(text) {
  processGlobalVoiceCommand(text);
};

function navigateWithAI(url) {
  sessionStorage.setItem("ubl_ai_pending_greet", "1");
  setTimeout(() => { location.href = url; }, 250);
}

const VOICE_INTENTS = [
  {
    id: "cancel_stop",
    keywords: [
      "بند کرو", "بند کر دو", "خاموش", "چپ", "رک جاؤ", "رکو", "کینسل", "کینسل کرو", "رہنے دو", "چھوڑو",
      "بس کرو", "نہیں چاہیے", "منع", "ختم کرو", "آف کرو", "مائیک بند", "اب نہیں", "بعد میں", "کوئی بات نہیں",
      "stop", "cancel", "close", "exit", "mute", "quiet", "off", "band karo", "ruko", "rehne do", "chor do", "bas karo"
    ],
    action: () => aiSpeak("ٹھیک ہے، کینسل کر دیا گیا ہے۔", () => stopGlobalVoice())
  },
  {
    id: "security_refuse",
    keywords: [
      "زیرو", "صفر", "ایک", "دو", "تین", "چار", "پانچ", "چھ", "سات", "آٹھ", "نو", "دس", "سو", "ہزار", "لاکھ",
      "نمبر لکھو", "لکھو", "ٹائپ", "رقم لکھو", "پاسورڈ", "پن کوڈ", "او ٹی پی", "کوڈ بتاؤ", "اکاؤنٹ لکھو",
      "پیسے لکھو", "اماؤنٹ لکھو", "انٹر کرو", "ڈالو", "فون نمبر", "آئی بی اے این",
      "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "write", "type", "enter", "password", "pin", "otp", "likho"
    ],
    checkRegex: /\d/,
    action: () => aiSpeak("معذرت، سیکیورٹی کی وجہ سے میں یہ نہیں کر سکتا۔ نمبر اور رقم آپ کو خود درج کرنی ہوگی۔")
  },
  {
    id: "greeting",
    keywords: [
      "ہیلو", "ہائے", "سلام", "السلام علیکم", "وعلیکم السلام", "کیسے ہو", "کیا حال", "ٹھیک ہو", "سنو",
      "مدد", "ہیلپ", "کون ہو", "آپ کون", "شروع کرو", "صبح بخیر", "شام بخیر",
      "hello", "hi", "hey", "salam", "assalam", "kaise ho", "kya haal", "suno", "help", "madad"
    ],
    action: () => aiSpeak("ہیلو، میں آپ کی کیا مدد کر سکتا ہوں؟")
  },
  {
    id: "thanks",
    keywords: [
      "شکریہ", "تھینکس", "مہربانی", "بہت اچھا", "زبردست", "شاباش", "جزاک اللہ",
      "thanks", "thank you", "shukriya", "meherbani", "good", "nice", "great"
    ],
    action: () => aiSpeak("بہت شکریہ، کوئی اور کام ہو تو ضرور فرمائیں۔")
  },
  {
    id: "hide_balance",
    keywords: [
      "بیلنس چھپاؤ", "بیلنس چھپا دو", "بیلنس بند", "پیسے چھپاؤ", "ہائیڈ", "چھپا دو",
      "hide balance", "balance chupao", "chupa do", "hide"
    ],
    action: () => {
      if (typeof balanceVisible !== "undefined" && balanceVisible && typeof toggleBalance === "function") toggleBalance();
      aiSpeak("جی، آپ کا بیلنس چھپا دیا گیا ہے۔");
    }
  },
  {
    id: "show_balance",
    keywords: [
      "بیلنس", "پیسے کتنے", "کتنے پیسے", "اکاؤنٹ میں کتنے", "رقم کتنی", "بقیہ", "ٹوٹل پیسے", "بیلنس بتاؤ",
      "بیلنس چیک", "بیلنس دکھاؤ", "میرا بیلنس", "کتنی رقم",
      "balance", "show balance", "check balance", "kitne paise", "paise kitne", "mera balance"
    ],
    action: (st) => {
      const bal = Number(st.sender.balance || 0).toLocaleString("en-PK");
      if (typeof balanceVisible !== "undefined" && !balanceVisible && typeof toggleBalance === "function") toggleBalance();
      aiSpeak(`آپ کے اکاؤنٹ میں اس وقت ${bal} روپے موجود ہیں۔`);
    }
  },
  {
    id: "last_transaction",
    keywords: [
      "آخری ٹرانزیکشن", "آخری پیمنٹ", "آخری پیسے", "لاسٹ ڈیبٹ", "لاسٹ کریڈٹ", "کتنے کٹے", "کتنے آئے",
      "last debit", "last credit", "last transaction", "last payment", "akhri payment"
    ],
    action: (st) => {
      const last = st.transactions[0];
      if (!last) { aiSpeak("ابھی تک کوئی ٹرانزیکشن موجود نہیں ہے۔"); return; }
      const amt = Number(last.amount || 0).toLocaleString("en-PK");
      const typeUrdu = last.type === "debit" ? "بھیجے گئے" : "موصول ہوئے";
      aiSpeak(`آپ کی آخری ٹرانزیکشن ${amt} روپے کی ہے جو ${last.date} کو ${typeUrdu}۔`);
    }
  },
  {
    id: "pay_anyone",
    keywords: [
      "پیمنٹ", "پیسے بھیج", "بھیجنے", "ٹرانسفر", "پے اینی ون", "سینڈ منی", "پیسے ٹرانسفر", "کسی کو پیسے",
      "جاز کیش", "ایزی پیسہ", "بینک ٹرانسفر", "راست", "پے کرو", "پیمنٹ کرنی", "رقم بھیجنی", "پے ایز",
      "pay", "payment", "send money", "transfer", "pay anyone", "paise bhejne", "jazzcash", "easypaisa", "raast"
    ],
    action: () => aiSpeak("جی، میں پیمنٹ اسکرین آن کر رہا ہوں۔", () => navigateWithAI("payments.html?tab=pay"))
  },
  {
    id: "bills",
    keywords: [
      "بل", "بجلی کا بل", "گیس کا بل", "پانی کا بل", "انٹرنیٹ بل", "ون بل", "کریڈٹ کارڈ بل", "ای ٹیگ", "بل جمع",
      "bill", "bills", "electricity", "gas", "water", "1bill", "utility", "challan", "fee"
    ],
    action: () => aiSpeak("جی، بلز اینڈ پیمنٹس کھول رہا ہوں۔", () => navigateWithAI("payments.html?tab=bills"))
  },
  {
    id: "mobile_packages",
    keywords: [
      "پیکج", "موبائل پیکج", "لوڈ", "ایزی لوڈ", "ٹاپ اپ", "جیز پیکج", "یوفون پیکج", "نیٹ پیکج", "کال پیکج",
      "موبائل پیمنٹ", "پوسٹ پیڈ", "پری پیڈ", "سم لوڈ", "بیلنس لوڈ", "بنڈل",
      "package", "packages", "mobile", "load", "easyload", "topup", "jazz", "ufone", "bundle"
    ],
    action: () => aiSpeak("جی، موبائل پیمنٹس اور پیکجز کھول رہا ہوں۔", () => navigateWithAI("payments.html?tab=mobile"))
  },
  {
    id: "donations",
    keywords: [
      "زکوٰۃ", "زکوۃ", "زکات", "ڈونیشن", "عطیہ", "صدقہ", "خیرات", "ایدھی", "شوکت خانم", "سیلانی", "چھیپا", "اخوت",
      "zakat", "donation", "donations", "charity", "sadqa", "edhi", "saylani"
    ],
    action: () => aiSpeak("جی، ڈونیشن اور زکوٰۃ کا سیکشن کھول رہا ہوں۔", () => navigateWithAI("payments.html?tab=donations"))
  },
  {
    id: "qr_pay",
    keywords: [
      "کیو آر", "اسکین", "اسکینر", "کیمرہ", "کوڈ اسکین", "کیو آر پے", "مرچنٹ پے", "ٹل آئی ڈی",
      "qr", "qr pay", "scan", "scanner", "camera", "till"
    ],
    action: () => aiSpeak("جی، کیو آر پے کھول رہا ہوں۔", () => navigateWithAI("payments.html?tab=qr"))
  },
  {
    id: "schedule_pay",
    keywords: ["شیڈول", "شیڈول پیمنٹ", "آٹو پیمنٹ", "schedule", "scheduled"],
    action: () => aiSpeak("جی، شیڈول پیمنٹس کھول رہا ہوں۔", () => navigateWithAI("payments.html?tab=schedule"))
  },
  {
    id: "remittances",
    keywords: ["ریمیٹنس", "باہر سے پیسے", "بیرون ملک", "سعودی", "دبئی", "انٹرنیشنل", "remittance", "remittances", "abroad"],
    action: () => aiSpeak("جی، ریمیٹنس سیکشن کھول رہا ہوں۔", () => navigateWithAI("payments.html?tab=remittances"))
  },
  {
    id: "digital_invoice",
    keywords: ["انوائس", "ڈیجیٹل انوائس", "کلائنٹ", "invoice", "digital invoice", "client"],
    action: () => aiSpeak("جی، ڈیجیٹل انوائس کھول رہا ہوں۔", () => navigateWithAI("payments.html?tab=invoice"))
  },
  {
    id: "payment_requests",
    keywords: ["ریکویسٹ", "پیمنٹ ریکویسٹ", "پیسے منگوا", "request", "payment request"],
    action: () => aiSpeak("جی، پیمنٹ ریکویسٹ کھول رہا ہوں۔", () => navigateWithAI("payments.html?tab=requests"))
  },
  {
    id: "limits",
    keywords: ["لمٹ", "حد", "روزانہ لمٹ", "ڈیلی لمٹ", "آئی بی ایف ٹی لمٹ", "limit", "limits", "daily limit"],
    action: () => aiSpeak("جی، آپ کے اکاؤنٹ کی لمٹس کھول رہا ہوں۔", () => navigateWithAI("accounts.html?tab=limits"))
  },
  {
    id: "mini_statement",
    keywords: ["منی اسٹیٹمنٹ", "مختصر اسٹیٹمنٹ", "روزمرہ", "ہسٹری", "ریکارڈ", "mini statement", "history", "record"],
    action: () => aiSpeak("جی، آپ کی منی اسٹیٹمنٹ کھول رہا ہوں۔", () => navigateWithAI("accounts.html?tab=mini"))
  },
  {
    id: "account_statement",
    keywords: ["اکاؤنٹ اسٹیٹمنٹ", "مکمل اسٹیٹمنٹ", "اسٹیٹمنٹ ڈاؤن لوڈ", "اسٹیٹمنٹ", "account statement", "statement"],
    action: () => aiSpeak("جی، اکاؤنٹ اسٹیٹمنٹ کھول رہا ہوں۔", () => navigateWithAI("accounts.html?tab=statement"))
  },
  {
    id: "cards",
    keywords: ["کارڈ", "ڈیبٹ کارڈ", "اے ٹی ایم", "ویزا کارڈ", "مائی کارڈز", "card", "cards", "debit card", "atm"],
    action: () => aiSpeak("جی، کارڈ منیجمنٹ کھول رہا ہوں۔", () => navigateWithAI("accounts.html?tab=cards"))
  },
  {
    id: "cheque",
    keywords: ["چیک", "چیک بک", "چیک سٹیٹس", "چیک جمع", "cheque", "check", "cheque book"],
    action: () => aiSpeak("جی، چیک منیجمنٹ کھول رہا ہوں۔", () => navigateWithAI("accounts.html?tab=cheque"))
  },
  {
    id: "wht",
    keywords: ["ٹیکس", "ود ہولڈنگ", "ٹیکس اسٹیٹمنٹ", "ایف بی آر", "tax", "wht", "withholding"],
    action: () => aiSpeak("جی، ود ہولڈنگ ٹیکس اسٹیٹمنٹ کھول رہا ہوں۔", () => navigateWithAI("accounts.html?tab=wht"))
  },
  {
    id: "savings",
    keywords: ["سیونگ", "بچت", "انویسٹمنٹ", "سرمایہ کاری", "میوچل فنڈ", "saving", "savings", "investment", "invest"],
    action: () => aiSpeak("جی، سیونگز اینڈ انویسٹمنٹ کھول رہا ہوں۔", () => navigateWithAI("accounts.html?tab=savings"))
  },
  {
    id: "digital_tx",
    keywords: ["ڈیجیٹل ٹرانزیکشن", "آن لائن ٹرانزیکشن", "digital transaction", "digital transactions"],
    action: () => aiSpeak("جی، ڈیجیٹل ٹرانزیکشنز کھول رہا ہوں۔", () => navigateWithAI("accounts.html?tab=digital"))
  },
  {
    id: "certificates",
    keywords: ["سرٹیفکیٹ", "اکاؤنٹ مینٹیننس", "بیلنس سرٹیفکیٹ", "certificate", "certificates"],
    action: () => aiSpeak("جی، سرٹیفکیٹس سیکشن کھول رہا ہوں۔", () => navigateWithAI("accounts.html?tab=certificates"))
  },
  {
    id: "account_info",
    keywords: ["میرا نام", "اکاؤنٹ نمبر", "میرا اکاؤنٹ", "پروفائل", "my name", "account number", "profile"],
    action: (st) => aiSpeak(`آپ کا نام ${st.sender.name} ہے اور آپ کا اکاؤنٹ نمبر ${st.sender.account} ہے۔`)
  },
  {
    id: "time_date",
    keywords: ["ٹائم", "وقت", "کتنے بجے", "تاریخ", "آج کیا دن", "time", "date", "today"],
    action: () => {
      const now = new Date();
      const t = now.toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" });
      aiSpeak(`اس وقت ${t} ہو رہے ہیں اور آج ${formatDateLong()} ہے۔`);
    }
  },
  {
    id: "go_home",
    keywords: ["ہوم", "واپس", "پیچھے", "ڈیش بورڈ", "بیک", "home", "back", "dashboard", "wapas"],
    action: () => aiSpeak("جی، ہوم اسکرین پر جا رہا ہوں۔", () => navigateWithAI("index.html"))
  }
];

function processGlobalVoiceCommand(raw) {
  const t = (raw || "").trim().toLowerCase();
  if (!t) return;
  const st = loadState();

  for (const intent of VOICE_INTENTS) {
    if (intent.checkRegex && intent.checkRegex.test(t)) {
      intent.action(st, t);
      return;
    }
    if (intent.keywords.some(k => t.includes(k))) {
      intent.action(st, t);
      return;
    }
  }

  aiSpeak("جی، دوبارہ فرمائیے، میں آپ کی کیا مدد کر سکتا ہوں؟");
}

window.addEventListener("DOMContentLoaded", initGlobalVoiceUI);
