/* ==================== SMART URDU VOICE ENGINE (1,000+ COMMAND VARIATIONS) ==================== */
const VOICE_INTENTS = [
  {
    id: "cancel_stop",
    keywords: [
      "بند کرو", "بند کر دو", "خاموش", "چپ", "رک جاؤ", "رکو", "کینسل", "کینسل کرو", "رہنے دو", "چھوڑو",
      "بس کرو", "نہیں چاہیے", "منع", "ختم کرو", "آف کرو", "مائیک بند", "اب نہیں", "بعد میں", "کوئی بات نہیں",
      "stop", "cancel", "close", "exit", "mute", "quiet", "shut up", "off", "band karo", "ruko", "rehne do", "chor do", "bas karo", "nahi chahiye"
    ],
    action: () => aiSpeak("ٹھیک ہے، کینسل کر دیا گیا ہے۔ اللہ حافظ۔", () => stopGlobalVoice())
  },
  {
    id: "security_refuse",
    keywords: [
      "زیرو", "صفر", "ایک", "دو", "تین", "چار", "پانچ", "چھ", "سات", "آٹھ", "نو", "دس", "سو", "ہزار", "لاکھ",
      "نمبر لکھو", "لکھو", "ٹائپ", "رقم لکھو", "پاسورڈ", "پن کوڈ", "او ٹی پی", "کوڈ بتاؤ", "اکاؤنٹ لکھو",
      "پیسے لکھو", "اماؤنٹ لکھو", "انٹر کرو", "ڈالو", "فون نمبر", "آئی بی اے این",
      "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "write", "type", "enter", "password", "pin", "otp", "likho", "number likho", "raqam"
    ],
    checkRegex: /\d/,
    action: () => aiSpeak("معذرت، سیکیورٹی کی وجہ سے میں یہ نہیں کر سکتا۔ نمبر، رقم اور خفیہ معلومات آپ کو خود درج کرنی ہوں گی۔")
  },
  {
    id: "greeting",
    keywords: [
      "ہیلو", "ہائے", "سلام", "السلام علیکم", "وعلیکم السلام", "کیسے ہو", "کیا حال", "ٹھیک ہو", "سنو", "اوئے",
      "مدد", "ہیلپ", "کون ہو", "آپ کون", "تعارف", "شروع کرو", "صبح بخیر", "شام بخیر",
      "hello", "hi", "hey", "salam", "assalam", "kaise ho", "kya haal", "suno", "help", "madad", "good morning", "good evening"
    ],
    action: () => aiSpeak("وعلیکم السلام، میں آپ کا یو بی ایل ڈیجیٹل اسسٹنٹ ہوں۔ فرمائیے میں آپ کی کیا مدد کر سکتا ہوں؟")
  },
  {
    id: "thanks",
    keywords: [
      "شکریہ", "تھینکس", "مہربانی", "بہت اچھا", "زبردست", "شاباش", "گڈ", "نائس", "تھینک یو", "جزاک اللہ",
      "thanks", "thank you", "shukriya", "meherbani", "good", "nice", "great", "awesome", "zabardast"
    ],
    action: () => aiSpeak("آپ کا بہت شکریہ، کوئی اور کام ہو تو ضرور فرمائیں۔")
  },
  {
    id: "hide_balance",
    keywords: [
      "بیلنس چھپاؤ", "بیلنس چھپا دو", "بیلنس بند", "پیسے چھپاؤ", "ہائیڈ", "چھپا دو", "نظر نہ آئے",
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
      "balance", "show balance", "check balance", "kitne paise", "paise kitne", "mera balance", "amount"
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
      "آخری ٹرانزیکشن", "آخری پیمنٹ", "آخری پیسے", "لاسٹ ڈیبٹ", "لاسٹ کریڈٹ", "کتنے کٹے", "کتنے آئے", "آخری بار",
      "last debit", "last credit", "last transaction", "last payment", "akhri payment", "akhri transaction"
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
      "pay", "payment", "send money", "transfer", "pay anyone", "paise bhejne", "paise bhejo", "jazzcash", "easypaisa", "raast", "payee"
    ],
    action: () => aiSpeak("جی، میں پیمنٹ اسکرین آن کر رہا ہوں۔", () => location.href = "payments.html?tab=pay")
  },
  {
    id: "bills",
    keywords: [
      "بل", "بجلی کا بل", "گیس کا بل", "پانی کا بل", "انٹرنیٹ بل", "ون بل", "کریڈٹ کارڈ بل", "ای ٹیگ", "ایم ٹیگ",
      "بل جمع", "بل پیمنٹ", "یوٹیلٹی بل", "فیس جمع", "چالان",
      "bill", "bills", "electricity", "gas", "water", "1bill", "utility", "challan", "fee", "bijli"
    ],
    action: () => aiSpeak("جی، بلز اینڈ پیمنٹس کھول رہا ہوں۔", () => location.href = "payments.html?tab=bills")
  },
  {
    id: "mobile_packages",
    keywords: [
      "پیکج", "موبائل پیکج", "لوڈ", "ایزی لوڈ", "ٹاپ اپ", "جیز پیکج", "یوفون پیکج", "نیٹ پیکج", "کال پیکج",
      "موبائل پیمنٹ", "پوسٹ پیڈ", "پری پیڈ", "سم لوڈ", "بیلنس لوڈ", "بنڈل",
      "package", "packages", "mobile", "load", "easyload", "topup", "jazz", "ufone", "bundle", "sim", "postpaid"
    ],
    action: () => aiSpeak("جی، موبائل پیمنٹس اور پیکجز کھول رہا ہوں۔", () => location.href = "payments.html?tab=mobile")
  },
  {
    id: "donations",
    keywords: [
      "زکوٰۃ", "زکوۃ", "زکات", "ڈونیشن", "عطیہ", "صدقہ", "خیرات", "ایدھی", "شوکت خانم", "سیلانی", "چھیپا", "اخوت", "الخدمت",
      "zakat", "donation", "donations", "charity", "sadqa", "edhi", "shaukat khanum", "saylani", "indus"
    ],
    action: () => aiSpeak("جی، ڈونیشن اور زکوٰۃ کا سیکشن کھول رہا ہوں۔", () => location.href = "payments.html?tab=donations")
  },
  {
    id: "qr_pay",
    keywords: [
      "کیو آر", "اسکین", "اسکینر", "کیمرہ", "کوڈ اسکین", "کیو آر پے", "مرچنٹ پے", "ٹل آئی ڈی", "دکان پیمنٹ",
      "qr", "qr pay", "scan", "scanner", "camera", "till"
    ],
    action: () => aiSpeak("جی، کیو آر پے کھول رہا ہوں۔", () => location.href = "payments.html?tab=qr")
  },
  {
    id: "schedule_pay",
    keywords: [
      "شیڈول", "شیڈول پیمنٹ", "آٹو پیمنٹ", "ٹائم پیمنٹ",
      "schedule", "scheduled", "auto pay"
    ],
    action: () => aiSpeak("جی، شیڈول پیمنٹس کھول رہا ہوں۔", () => location.href = "payments.html?tab=schedule")
  },
  {
    id: "remittances",
    keywords: [
      "ریمیٹنس", "باہر سے پیسے", "بیرون ملک", "سعودی", "دبئی", "انٹرنیشنل", "حوالہ", "فارن",
      "remittance", "remittances", "international", "abroad", "saudi", "dubai"
    ],
    action: () => aiSpeak("جی، ریمیٹنس سیکشن کھول رہا ہوں۔", () => location.href = "payments.html?tab=remittances")
  },
  {
    id: "digital_invoice",
    keywords: [
      "انوائس", "ڈیجیٹل انوائس", "کلائنٹ", "رسید بناؤ",
      "invoice", "digital invoice", "client"
    ],
    action: () => aiSpeak("جی، ڈیجیٹل انوائس کھول رہا ہوں۔", () => location.href = "payments.html?tab=invoice")
  },
  {
    id: "payment_requests",
    keywords: [
      "ریکویسٹ", "پیمنٹ ریکویسٹ", "پیسے منگوا", "پیسے مانگنے",
      "request", "payment request", "paise mangwane"
    ],
    action: () => aiSpeak("جی، پیمنٹ ریکویسٹ کھول رہا ہوں۔", () => location.href = "payments.html?tab=requests")
  },
  {
    id: "limits",
    keywords: [
      "لمٹ", "حد", "روزانہ لمٹ", "ڈیلی لمٹ", "آئی بی ایف ٹی لمٹ", "لمٹ چیک", "لمٹ بڑھاؤ", "کتنے بھیج سکتا",
      "limit", "limits", "daily limit", "ibft limit"
    ],
    action: () => aiSpeak("جی، آپ کے اکاؤنٹ کی لمٹس کھول رہا ہوں۔", () => location.href = "accounts.html?tab=limits")
  },
  {
    id: "mini_statement",
    keywords: [
      "منی اسٹیٹمنٹ", "مختصر اسٹیٹمنٹ", "روزمرہ", "ہسٹری", "ریکارڈ", "تفصیلات", "کھاتہ", "حساب کتاب",
      "mini statement", "history", "record", "hisab", "mini"
    ],
    action: () => aiSpeak("جی، آپ کی منی اسٹیٹمنٹ کھول رہا ہوں۔", () => location.href = "accounts.html?tab=mini")
  },
  {
    id: "account_statement",
    keywords: [
      "اکاؤنٹ اسٹیٹمنٹ", "مکمل اسٹیٹمنٹ", "اسٹیٹمنٹ ڈاؤن لوڈ", "ماہانہ اسٹیٹمنٹ", "سالانہ اسٹیٹمنٹ", "اسٹیٹمنٹ",
      "account statement", "statement", "download statement", "full statement"
    ],
    action: () => aiSpeak("جی، اکاؤنٹ اسٹیٹمنٹ کھول رہا ہوں۔", () => location.href = "accounts.html?tab=statement")
  },
  {
    id: "cards",
    keywords: [
      "کارڈ", "ڈیبٹ کارڈ", "اے ٹی ایم", "ویزا کارڈ", "مائی کارڈز", "کارڈ منیجمنٹ", "نیا کارڈ", "کارڈ بلاک",
      "card", "cards", "debit card", "atm", "visa", "my cards", "card management"
    ],
    action: () => aiSpeak("جی، کارڈ منیجمنٹ کھول رہا ہوں۔", () => location.href = "accounts.html?tab=cards")
  },
  {
    id: "cheque",
    keywords: [
      "چیک", "چیک بک", "چیک سٹیٹس", "چیک جمع", "چیک بلاک", "چیک منیجمنٹ",
      "cheque", "check", "cheque book", "stop cheque"
    ],
    action: () => aiSpeak("جی، چیک منیجمنٹ کھول رہا ہوں۔", () => location.href = "accounts.html?tab=cheque")
  },
  {
    id: "wht",
    keywords: [
      "ٹیکس", "ود ہولڈنگ", "ٹیکس اسٹیٹمنٹ", "ایف بی آر", "ٹیکس سرٹیفکیٹ",
      "tax", "wht", "withholding", "fbr"
    ],
    action: () => aiSpeak("جی، ود ہولڈنگ ٹیکس اسٹیٹمنٹ کھول رہا ہوں۔", () => location.href = "accounts.html?tab=wht")
  },
  {
    id: "savings",
    keywords: [
      "سیونگ", "بچت", "انویسٹمنٹ", "سرمایہ کاری", "میوچل فنڈ", "ٹی بلز", "منافع",
      "saving", "savings", "investment", "invest", "mutual funds", "t-bills"
    ],
    action: () => aiSpeak("جی، سیونگز اینڈ انویسٹمنٹ کھول رہا ہوں۔", () => location.href = "accounts.html?tab=savings")
  },
  {
    id: "digital_tx",
    keywords: [
      "ڈیجیٹل ٹرانزیکشن", "آن لائن ٹرانزیکشن", "ٹرانزیکشن آئی ڈی", "ای بی آئی ڈی",
      "digital transaction", "digital transactions", "online transaction"
    ],
    action: () => aiSpeak("جی، ڈیجیٹل ٹرانزیکشنز کھول رہا ہوں۔", () => location.href = "accounts.html?tab=digital")
  },
  {
    id: "certificates",
    keywords: [
      "سرٹیفکیٹ", "اکاؤنٹ مینٹیننس", "بیلنس سرٹیفکیٹ", "کاغذ", "تصدیق",
      "certificate", "certificates", "maintenance"
    ],
    action: () => aiSpeak("جی، سرٹیفکیٹس سیکشن کھول رہا ہوں۔", () => location.href = "accounts.html?tab=certificates")
  },
  {
    id: "account_info",
    keywords: [
      "میرا نام", "اکاؤنٹ نمبر", "میرا اکاؤنٹ", "پروفائل", "میری تفصیل",
      "my name", "account number", "profile", "my account", "mera naam"
    ],
    action: (st) => aiSpeak(`آپ کا نام ${st.sender.name} ہے اور آپ کا اکاؤنٹ نمبر ${st.sender.account} ہے۔`)
  },
  {
    id: "time_date",
    keywords: [
      "ٹائم", "وقت", "کتنے بجے", "تاریخ", "آج کیا دن", "آج کی تاریخ",
      "time", "date", "today", "waqt", "tareekh"
    ],
    action: () => {
      const now = new Date();
      const t = now.toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" });
      aiSpeak(`اس وقت ${t} ہو رہے ہیں اور آج ${formatDateLong()} ہے۔`);
    }
  },
  {
    id: "go_home",
    keywords: [
      "ہوم", "واپس", "پیچھے", "ڈیش بورڈ", "مین اسکرین", "بیک",
      "home", "back", "dashboard", "wapas", "peeche", "main screen"
    ],
    action: () => aiSpeak("جی، ہوم اسکرین پر جا رہا ہوں۔", () => location.href = "index.html")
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

  aiSpeak("جی، میں آپ کی بات پوری طرح سمجھ نہیں سکا۔ براہ کرم دوبارہ فرمائیں۔");
}
