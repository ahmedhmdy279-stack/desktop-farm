// ===================== مزرعة الديسكتوب — منطق اللعبة =====================
const SAVE_KEY = 'desktop-farm-v1';
const OFFLINE_CAP_H = 12;   // أقصى عدد ساعات بتنتج فيها المزرعة وانت قافل
const CFG = window.farm?.config || {};
const FARM = CFG.farmName || 'مزرعتي';
const OWNER = CFG.ownerCall || 'يا كبير';
document.querySelector('.farmname').textContent = '🌾 ' + FARM;
document.title = FARM;

// ---------- رسومات خاصة ----------
// بط مرسوم بإيد (SVG) — 3 أشكال: بلدي (أخضر الراس)، أبيض مسكوفي، وبطة صفرا صغيرة
function duckSVG(variant = 0) {
  const P = [
    { body: '#d9cfbd', wing: '#8f7b62', chest: '#8a4f2c', head: '#17803d', head2: '#0f5a2a', ring: '#fff', bill: '#f5b400', tail: '#3a3a3a' }, // بلدي
    { body: '#fbfbf7', wing: '#e3e1d8', chest: '#f4f2ea', head: '#ffffff', head2: '#e9e7df', ring: null,  bill: '#ff9f1a', tail: '#e9e7df' }, // أبيض
    { body: '#ffe066', wing: '#ffc94d', chest: '#ffd84d', head: '#ffe066', head2: '#ffcf33', ring: null,  bill: '#ff8c1a', tail: '#ffc94d' }, // صفرا
  ][variant % 3];
  return `<svg class="duck-svg" viewBox="0 0 72 60" width="1.35em" height="1.12em" aria-hidden="true">
    <defs><radialGradient id="dh${variant}" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="${P.head}"/><stop offset="1" stop-color="${P.head2}"/></radialGradient></defs>
    <ellipse cx="38" cy="56" rx="20" ry="3" fill="rgba(0,0,0,.18)"/>
    <g class="legs" stroke="#f08c00" stroke-width="3" stroke-linecap="round"><path class="leg1" d="M32 46 L30 54 L25 55"/><path class="leg2" d="M42 46 L42 54 L37 55"/></g>
    <path d="M58 30 Q70 20 66 34 Q63 40 56 40 Z" fill="${P.tail}"/>
    <ellipse cx="40" cy="36" rx="24" ry="13" fill="${P.body}"/>
    <path d="M20 34 Q22 46 38 48 Q26 44 24 34 Z" fill="${P.chest}" opacity=".9"/>
    <path class="wing" d="M30 32 Q44 24 60 32 Q52 44 34 42 Q28 38 30 32 Z" fill="${P.wing}"/>
    ${variant % 3 === 0 ? '<path d="M44 37 Q50 35 55 37 L53 40 Q48 41 44 40 Z" fill="#2f5bd3"/>' : ''}
    <path d="M18 34 Q14 22 20 16 L28 18 Q24 26 28 34 Z" fill="${variant % 3 === 0 ? P.chest : P.body}"/>
    ${P.ring ? `<path d="M17 22 Q23 25 28 21" stroke="${P.ring}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` : ''}
    <circle cx="22" cy="12" r="10" fill="url(#dh${variant})"/>
    <path d="M13 12 Q4 12 2 15 Q6 18 13 16 Z" fill="${P.bill}"/>
    <path d="M3 15 Q8 16 13 14" stroke="rgba(0,0,0,.25)" stroke-width="1" fill="none"/>
    <circle cx="18.5" cy="10" r="2.4" fill="#1b1b1b"/><circle cx="17.8" cy="9.2" r=".9" fill="#fff"/>
    ${variant % 3 === 2 ? '<ellipse cx="22" cy="17" rx="3" ry="1.6" fill="#ff9aa2" opacity=".7"/>' : ''}
  </svg>`;
}

// فراخ بالجسم كله — فرخة بني، فرخة بيضا، وديك ملوّن
function chickenSVG(variant = 0) {
  const v = variant % 3;
  const P = [
    { body: '#c8743a', body2: '#9c5424', wing: '#8a4a1f', tail: '#6e3a18', head: '#cf7d42' },   // بني
    { body: '#fdfcf7', body2: '#e6e2d6', wing: '#ece8dc', tail: '#e0dbcd', head: '#ffffff' },   // أبيض
    { body: '#e0662a', body2: '#b8461a', wing: '#7a2e12', tail: '#1f5c4a', head: '#f08a3a' },   // ديك
  ][v];
  const rooster = v === 2;
  const tail = rooster
    ? `<path d="M46 30 Q56 4 66 14 Q60 16 58 26 Z" fill="#163f33"/><path d="M47 31 Q62 8 70 22 Q62 22 56 32 Z" fill="${P.tail}"/>
       <path d="M48 33 Q64 18 68 34 Q60 30 54 36 Z" fill="#2b7a5f"/><path d="M45 28 Q50 12 58 12 Q52 18 52 28 Z" fill="#d4a017"/>`
    : `<path d="M46 32 Q54 14 62 20 Q60 28 52 38 Z" fill="${P.tail}"/><path d="M48 33 Q58 22 62 30 Q58 34 52 39 Z" fill="${P.body2}"/>`;
  return `<svg class="hen-svg" viewBox="0 0 72 64" width="1.3em" height="1.15em" aria-hidden="true">
    <defs><radialGradient id="cb${v}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${P.body}"/><stop offset="1" stop-color="${P.body2}"/></radialGradient></defs>
    <ellipse cx="36" cy="60" rx="18" ry="3" fill="rgba(0,0,0,.18)"/>
    <g class="legs" stroke="#f2a20c" stroke-width="3" stroke-linecap="round" fill="none">
      <path class="leg1" d="M31 49 L30 58 M30 58 L25 59 M30 58 L33 59"/><path class="leg2" d="M40 49 L41 58 M41 58 L36 59 M41 58 L44 59"/></g>
    ${tail}
    <path d="M16 30 Q14 52 36 52 Q54 52 54 36 Q54 26 44 26 L26 26 Q18 24 16 30 Z" fill="url(#cb${v})"/>
    <path class="wing" d="M30 34 Q42 28 50 36 Q46 46 34 45 Q28 41 30 34 Z" fill="${P.wing}" opacity=".9"/>
    <path d="M34 38 Q41 36 46 40 M33 41 Q40 40 45 43" stroke="rgba(0,0,0,.15)" stroke-width="1.2" fill="none"/>
    <path d="M14 30 Q12 20 18 13 L26 15 Q24 24 26 30 Z" fill="${P.head}"/>
    <circle cx="19" cy="13" r="8" fill="${P.head}"/>
    <path d="M13 6 Q14 0 17 4 Q19 -1 21 4 Q24 0 25 6 ${rooster ? 'Q29 4 26 10' : ''} Q20 8 13 8 Z" fill="#e53935" ${rooster ? 'transform="translate(0,-1) scale(1.05)"' : ''}/>
    <path d="M12 12 L4 14.5 L12 17 Z" fill="#f2a20c"/>
    <path d="M13 17 Q11 24 15 24 Q17 22 16 17 Z" fill="#e53935"/>
    <circle cx="17" cy="11.5" r="2.1" fill="#1b1b1b"/><circle cx="16.4" cy="10.8" r=".8" fill="#fff"/>
  </svg>`;
}

// ---------- الكتالوج ----------
// price: سعر أول واحدة وكل واحدة بعدها بتغلى 15% • hunger: كام دقيقة لحد ما يجوع خالص
const ANIMALS = {
  chicken: { name: 'فرخة',      plural: 'الفراخ',  emoji: '🐔', size: 46, price: 25,    product: '🥚', pname: 'بيضة',  pplural: 'بيض',  value: 4,    every: 20,  speed: 38, hunger: 40, sprite: chickenSVG },
  duck:    { name: 'بطة',       plural: 'البط',    emoji: '🦆', size: 46, price: 70,    product: '🥚', pname: 'بيضة بط', pplural: 'بيض بط', value: 10, every: 30, speed: 30, hunger: 45, sprite: duckSVG },
  rabbit:  { name: 'أرنب',      plural: 'الأرانب', emoji: '🐇', size: 38, price: 150,   product: '🥕', pname: 'جزر',   pplural: 'جزر',  value: 18,   every: 35,  speed: 60, hunger: 40 },
  sheep:   { name: 'خروف',      plural: 'الخرفان', emoji: '🐑', size: 48, price: 300,   product: '🧶', pname: 'صوف',   pplural: 'صوف',  value: 30,   every: 45,  speed: 22, hunger: 55 },
  goat:    { name: 'معزة',      plural: 'المعيز',  emoji: '🐐', size: 46, price: 500,   product: '🧀', pname: 'جبنة',  pplural: 'جبنة', value: 48,   every: 50,  speed: 28, hunger: 55 },
  cow:     { name: 'بقرة',      plural: 'البقر',   emoji: '🐄', size: 58, price: 900,   product: '🥛', pname: 'لبن',   pplural: 'لبن',  value: 85,   every: 60,  speed: 16, hunger: 60 },
  pig:     { name: 'خنزير بري', plural: 'الخنازير', emoji: '🐖', size: 50, price: 1600,  product: '🍄', pname: 'كمأة',  pplural: 'كمأة', value: 150,  every: 75,  speed: 20, hunger: 60 },
  bee:     { name: 'خلية نحل',  plural: 'النحل',   emoji: '🐝', size: 30, price: 2800,  product: '🍯', pname: 'عسل',   pplural: 'عسل',  value: 260,  every: 90,  speed: 70, hunger: 90, flies: true },
  horse:   { name: 'حصان عربي', plural: 'الخيل',   emoji: '🐎', size: 62, price: 6000,  product: '🏆', pname: 'جايزة سباق', pplural: 'جوايز', value: 600, every: 120, speed: 55, hunger: 70 },
  camel:   { name: 'جمل',       plural: 'الجمال',  emoji: '🐪', size: 64, price: 15000, product: '💎', pname: 'كنز',   pplural: 'كنوز', value: 1500, every: 180, speed: 14, hunger: 120 },
};

const DECOR = {
  rock:     { name: 'صخرة',        emoji: '🪨', size: 34, price: 10 },
  flower:   { name: 'وردة',        emoji: '🌷', size: 30, price: 15 },
  sunflower:{ name: 'عباد شمس',    emoji: '🌻', size: 36, price: 20 },
  hay:      { name: 'كومة قش',     emoji: '🌾', size: 40, price: 30 },
  pumpkin:  { name: 'قرعة',        emoji: '🎃', size: 36, price: 45 },
  tree:     { name: 'شجرة',        emoji: '🌳', size: 72, price: 60 },
  corn:     { name: 'غيط درة',     emoji: '🌽', size: 40, price: 70 },
  palm:     { name: 'نخلة',        emoji: '🌴', size: 76, price: 90 },
  lantern:  { name: 'فانوس',       emoji: '🏮', size: 40, price: 120 },
  hut:      { name: 'عشة فراخ',    emoji: '🛖', size: 70, price: 250 },
  house:    { name: 'بيت المزرعة', emoji: '🏡', size: 90, price: 800 },
  well:     { name: 'نافورة',      emoji: '⛲', size: 70, price: 1200 },
  windmill: { name: 'طاحونة',      emoji: '🎡', size: 84, price: 2000 },
  tractor:  { name: 'جرار',        emoji: '🚜', size: 64, price: 3500 },
  castle:   { name: 'قصر التقاعد', emoji: '🏰', size: 110, price: 50000 },
};

const UPGRADES = {
  feeder:  { name: 'معلفة أوتوماتيك', emoji: '🥣', price: 350,   desc: 'بتأكّل الحيوانات لوحدها لما تجوع (من فلوسك) — حتى وانت قافل' },
  feed:    { name: 'علف ممتاز',       emoji: '🌽', price: 400,   desc: 'الحيوانات تنتج أسرع 25%' },
  barn:    { name: 'مخزن كبير',       emoji: '🏚️', price: 600,   desc: 'كل حيوان يقدر يسيب 6 منتجات بدل 3 قبل ما يقف' },
  dog:     { name: 'كلب المزرعة',     emoji: '🐕', price: 1000,  desc: 'بيلم منتج كل 8 ثواني لوحده' },
  market:  { name: 'عقد مع السوق',    emoji: '🤝', price: 2500,  desc: 'كل المنتجات تتباع بسعر أعلى 50%' },
  farmer:  { name: 'فلاح شغال',       emoji: '🧑‍🌾', price: 6000,  desc: 'بيلم كل حاجة أول بأول — وبيبيع وانت قافل كمان' },
  feed2:   { name: 'علف سحري',        emoji: '✨', price: 12000, desc: 'الحيوانات تنتج أسرع كمان 50%', req: 'feed' },
};

// ---------- خطة التقاعد (مهام بمكافآت) ----------
const PLAN = [
  { t: 'الـ AI ياخد شغلنا 🤖',               d: 'الخطوة دي بتعمل نفسها لوحدها',     done: () => true, reward: 0 },
  { t: 'لم أول 10 منتجات',                    goal: 10,   prog: () => S.st.collected, reward: 30 },
  { t: 'أكّل حيوان جعان',                      goal: 1,    prog: () => S.st.fed, reward: 25 },
  { t: 'اشتري فرخة تالتة',                    goal: 3,    prog: () => owned('chicken'), reward: 40 },
  { t: 'زيّن المزرعة بحاجة جديدة',            goal: 2,    prog: () => S.decor.length, reward: 50 },
  { t: 'اعمل كومبو ×5 (لم بسرعة ورا بعض)',    goal: 5,    prog: () => S.st.maxCombo, reward: 80 },
  { t: 'لم 100 منتج',                         goal: 100,  prog: () => S.st.collected, reward: 150 },
  { t: 'اشتري خروف',                          goal: 1,    prog: () => owned('sheep'), reward: 200 },
  { t: 'اشتري المعلفة الأوتوماتيك',           goal: 1,    prog: () => +!!S.up.feeder, reward: 150 },
  { t: 'وصّل المزرعة للمستوى 2',              goal: 2,    prog: () => farmLevel(), reward: 300 },
  { t: 'لاقي منتج دهبي ✨',                    goal: 1,    prog: () => S.st.golden, reward: 250 },
  { t: 'اشتري بقرة 🐄',                        goal: 1,    prog: () => owned('cow'), reward: 600 },
  { t: 'لم 1,000 منتج',                       goal: 1000, prog: () => S.st.collected, reward: 1000 },
  { t: 'عيّن فلاح يشتغل بدالك 🧑‍🌾',             goal: 1,    prog: () => +!!S.up.farmer, reward: 1500 },
  { t: 'المزرعة مستوى 4',                     goal: 4,    prog: () => farmLevel(), reward: 2500 },
  { t: 'اشتري جمل 🐪',                         goal: 1,    prog: () => owned('camel'), reward: 5000 },
  { t: 'قصر التقاعد 🏰 — تقاعدت رسمياً',       goal: 6,    prog: () => farmLevel(), reward: 20000 },
];

// ---------- الحالة ----------
let S = null;
let nextId = 1;
const W = () => window.innerWidth, H = () => window.innerHeight;
const world = document.getElementById('world');
const els = new Map(); // id -> element

function fresh() {
  return { coins: CFG.startCoins ?? 40, animals: [], decor: [], products: [], up: {}, lastSeen: Date.now(),
           earned: 0, started: Date.now(), plan: 0, sound: CFG.sound !== false, notif: CFG.notifications !== false,
           st: { collected: 0, fed: 0, golden: 0, maxCombo: 0, byType: {} },
           hour: { t: Date.now(), coins: 0, byType: {} }, notifAt: {} };
}

function load() {
  try { S = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { S = null; }
  if (!S) {
    S = fresh();
    addAnimal('chicken', W() * 0.55, H() * 0.75);
    addAnimal('chicken', W() * 0.62, H() * 0.8);
    addDecor('tree', W() * 0.5, H() * 0.62);
    toast(`أهلاً بيك في مزرعتك ${OWNER} 🌱 معاك فرختين وشجرة — لم البيض، أكّل الفراخ، وتابع 📜 خطة التقاعد`, 8000);
  }
  // ترقية الحفظ القديم
  const f = fresh();
  for (const k of ['plan', 'sound', 'notif', 'st', 'hour', 'notifAt']) if (S[k] === undefined) S[k] = f[k];
  if (S.collected && !S.st.collected) S.st.collected = S.collected;
  for (const a of S.animals) { if (a.food === undefined) a.food = 100; nextId = Math.max(nextId, a.id + 1); }
  for (const d of S.decor) nextId = Math.max(nextId, d.id + 1);
  for (const p of S.products) nextId = Math.max(nextId, p.id + 1);
}

function save() {
  S.lastSeen = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch {}
}

// ---------- حسابات ----------
const speedMul = () => (S.up.feed ? 1.25 : 1) * (S.up.feed2 ? 1.5 : 1);
const valueMul = () => (S.up.market ? 1.5 : 1);
const maxStack = () => (S.up.barn ? 6 : 3);
const owned = (type) => S.animals.filter(a => a.type === type).length;
const animalPrice = (type) => Math.round(ANIMALS[type].price * Math.pow(1.15, owned(type)));
const prodValue = (type) => Math.round(ANIMALS[type].value * valueMul());
const feedCost = (type) => Math.max(2, Math.round(ANIMALS[type].value * 0.8));
const drain = (type) => 100 / (ANIMALS[type].hunger * 60); // نسبة الجوع في الثانية
function hourlyRate() {
  let r = 0;
  for (const a of S.animals) { const d = ANIMALS[a.type]; r += (3600 / (d.every / speedMul())) * d.value * valueMul(); }
  return Math.round(r);
}
function farmValue() {
  let v = 0;
  for (const a of S.animals) v += ANIMALS[a.type].price;
  for (const d of S.decor) v += DECOR[d.type].price;
  for (const k in S.up) if (S.up[k]) v += UPGRADES[k].price;
  return v;
}
// مستوى المزرعة — بيكبّر خلفية الجهاز (بيت، صومعة، طاحونة، حظيرة تانية، قصر)
const LEVELS = [0, 300, 1500, 5000, 15000, 40000, 100000];
const LEVEL_NAMES = ['حتة أرض', 'بيت المزرعة', 'صومعة وبحيرة', 'طاحونة هوا', 'حظيرة تانية', 'مزرعة كبيرة', 'قصر التقاعد 🏰'];
function farmLevel() { let l = 0; LEVELS.forEach((v, i) => { if (farmValue() >= v) l = i; }); return l; }
const isNight = () => { const h = new Date().getHours(); return h < 5 || h >= 19; };
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------- أصوات (متولدة، من غير ملفات) ----------
let AC = null;
function tone(freqs, { dur = 0.09, type = 'triangle', vol = 0.06, gap = 0.07 } = {}) {
  if (!S || !S.sound) return;
  try {
    AC = AC || new AudioContext();
    freqs.forEach((f, i) => {
      const t = AC.currentTime + i * gap;
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
    });
  } catch {}
}
const SFX = {
  collect: (c) => tone([880 * Math.pow(1.06, Math.min(c, 12)), 1320 * Math.pow(1.06, Math.min(c, 12))], { dur: 0.08, gap: 0.05 }),
  buy:     () => tone([523, 659, 784, 1047], { dur: 0.12, gap: 0.07, vol: 0.07 }),
  feed:    () => tone([330, 392, 330, 440], { dur: 0.08, gap: 0.06, type: 'sine', vol: 0.08 }),
  gold:    () => tone([1047, 1319, 1568, 2093, 2637], { dur: 0.15, gap: 0.06, vol: 0.06 }),
  level:   () => tone([523, 659, 784, 1047, 784, 1047, 1319], { dur: 0.2, gap: 0.1, vol: 0.07, type: 'square' }),
  quest:   () => tone([784, 988, 1175, 1568], { dur: 0.14, gap: 0.08, vol: 0.06 }),
  pet:     () => tone([660, 880], { dur: 0.1, gap: 0.08, type: 'sine', vol: 0.05 }),
  error:   () => tone([220, 180], { dur: 0.12, gap: 0.1, type: 'sawtooth', vol: 0.04 }),
};

// ---------- إشعارات ويندوز ----------
function notify(key, title, body, everyMin = 0) {
  if (!S.notif) return;
  const now = Date.now();
  if (everyMin && S.notifAt[key] && now - S.notifAt[key] < everyMin * 60000) return;
  S.notifAt[key] = now;
  window.farm?.notify?.(title, body);
}

const AI_LINES = [
  () => `الـ AI لسه ما استبدلناش، بس احنا جاهزين: عندنا ${S.animals.length} حيوان ودخل 🪙${fmt(hourlyRate())} في الساعة 😎`,
  () => `يوم ما الـ AI ياخد شغلنا، الفراخ مش هتعرف تكتب prompt 🐔 — احنا في الأمان`,
  () => `قيمة المزرعة وصلت 🪙${fmt(farmValue())}. الـ AI يكتب كود، واحنا نجيب بيض 🥚`,
  () => `تقرير: الـ AI بيتعلم، والبقرة بتحلب. كل واحد في شغله 🐄`,
  () => { const n = LEVELS[6] - farmValue(); return n > 0 ? `خطة التقاعد ماشية: ناقص 🪙${fmt(n)} على قصر التقاعد 🏰` : 'قصر التقاعد جاهز 🏰 الـ AI يشتغل، واحنا نشرب شاي في الجنينة ☕'; },
  () => `نصيحة اليوم: نوّع استثماراتك… اشتري بطة 🦆`,
  () => `الروبوت سأل الفزاعة: "انت شغال إيه؟" قالتله: "باخوّف أمثالك" 🤖🌾`,
  () => `لو الـ AI عمل الشغل كله، مين هيأكّل ${S.animals.length > 1 ? 'الحيوانات' : 'الفرخة'}؟ احنا طبعاً 💪`,
  () => `ميتنج اتلغى؟ 🎉 فرصة تلم البيض`,
  () => `الـ AI مالوش في الجبنة القديمة. احنا لينا 🧀`,
];

// ---------- كيانات ----------
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function rndTarget(a) {
  const d = ANIMALS[a.type], m = 40;
  if (d.flies) return { x: m + Math.random() * (W() - 2 * m), y: m + Math.random() * (H() - 2 * m) };
  const range = 260;
  return {
    x: clamp(a.x + (Math.random() - .5) * range * 2, m, W() - m - d.size),
    y: clamp(a.y + (Math.random() - .5) * range, H() * 0.12, H() - d.size - 20),
  };
}

function addAnimal(type, x, y) {
  const a = { id: nextId++, type, x, y, t: 0, food: 100 };
  S.animals.push(a);
  return a;
}
function addDecor(type, x, y) {
  const d = { id: nextId++, type, x, y };
  S.decor.push(d);
  return d;
}

function makeEl(kind, obj) {
  const el = document.createElement('div');
  el.className = 'ent hit ' + kind;
  const def = kind === 'animal' ? ANIMALS[obj.type] : DECOR[obj.type];
  el.style.fontSize = def.size + 'px';
  if (def.sprite && obj.v === undefined) obj.v = Math.floor(Math.random() * 3);
  el.innerHTML = `<span class="face">${def.sprite ? def.sprite(obj.v) : def.emoji}</span>` + (kind === 'animal' ? '<i class="foodbar"><b></b></i>' : '');
  if (def.sprite) el.classList.add('sprite', 'a-' + obj.type);
  el.dataset.id = obj.id;
  el.style.zIndex = kind === 'decor' ? 1 : 5;
  world.appendChild(el);
  els.set(obj.id, el);
  bindDrag(el, obj, kind);
  place(el, obj.x, obj.y);
  if (kind === 'animal') updateFood(obj, el);
  return el;
}
const place = (el, x, y) => { el.style.transform = `translate(${x}px, ${y}px)`; };

function updateFood(a, el = els.get(a.id)) {
  if (!el) return;
  el.classList.toggle('hungry', a.food < 30 && a.food > 0);
  el.classList.toggle('starving', a.food <= 0);
  const bar = el.querySelector('.foodbar b');
  if (bar) { bar.style.width = a.food + '%'; bar.style.background = a.food < 30 ? '#e53935' : a.food < 60 ? '#fdd835' : '#7cb342'; }
}

function makeProductEl(p) {
  const el = document.createElement('div');
  el.className = 'product hit p-' + p.type + (p.gold ? ' gold' : '');
  el.textContent = p.emoji;
  el.style.zIndex = 8;
  el.title = (p.gold ? '✨ دهبي — ' : '') + ANIMALS[p.type].pname;
  place(el, p.x, p.y);
  el.addEventListener('mousedown', (e) => { e.stopPropagation(); if (e.button === 0) collect(p); });
  el.addEventListener('mouseenter', (e) => { if (e.buttons === 1) collect(p); }); // اسحب الماوس على المنتجات تلمها
  world.appendChild(el);
  els.set(p.id, el);
}

function spawnProduct(a, silent) {
  const d = ANIMALS[a.type];
  if (S.products.filter(p => p.owner === a.id).length >= maxStack()) return false;
  const p = {
    id: nextId++, owner: a.id, type: a.type, emoji: d.product,
    x: clamp(a.x + (Math.random() * 40 - 10), 4, W() - 34),
    y: clamp(a.y + d.size * 0.6 + Math.random() * 12, 4, H() - 34),
  };
  if (d.flies) p.y = clamp(a.y + 30, 4, H() - 34);
  if (Math.random() < 0.03) p.gold = true; // منتج دهبي نادر = 10 أضعاف
  S.products.push(p);
  if (!silent) {
    makeProductEl(p);
    if (p.gold) notify('gold', '✨ فيه حاجة دهب في المزرعة!', `${d.plural} طلّعت ${d.pname} دهبي — تعالى لمه بـ 🪙${fmt(prodValue(a.type) * 10)}`, 10);
  }
  return true;
}

// كومبو: لمّ ورا بعض بسرعة = فلوس أكتر
let combo = 0, comboT = 0;
function collect(p, auto) {
  const i = S.products.indexOf(p);
  if (i < 0) return;
  S.products.splice(i, 1);
  let v = prodValue(p.type) * (p.gold ? 10 : 1);
  if (!auto) {
    const now = performance.now();
    combo = now - comboT < 1300 ? combo + 1 : 1;
    comboT = now;
    if (combo >= 3) {
      v = Math.round(v * (1 + Math.min(combo - 1, 10) * 0.1));
      const c = $('combo');
      c.textContent = `كومبو ×${combo}!`; c.classList.remove('hidden', 'pop'); void c.offsetWidth; c.classList.add('pop');
      clearTimeout(c._t); c._t = setTimeout(() => c.classList.add('hidden'), 1300);
    }
    S.st.maxCombo = Math.max(S.st.maxCombo, combo);
    p.gold ? SFX.gold() : SFX.collect(combo);
  }
  if (p.gold) { S.st.golden++; toast(`✨ ${ANIMALS[p.type].pname} دهبي! 🪙${fmt(v)}`, 2500); }
  S.coins += v; S.earned += v; S.st.collected++;
  S.st.byType[p.type] = (S.st.byType[p.type] || 0) + 1;
  S.hour.coins += v; S.hour.byType[p.type] = (S.hour.byType[p.type] || 0) + 1;
  const el = els.get(p.id);
  if (el) { el.remove(); els.delete(p.id); }
  floatText(`+${fmt(v)}`, p.x, p.y, auto);
  bump();
  updateHud();
}

function floatText(t, x, y, small, icon = '🪙') {
  const f = document.createElement('div');
  f.className = 'fly';
  f.textContent = icon + t;
  if (small) f.style.fontSize = '13px';
  f.style.left = x + 'px'; f.style.top = y + 'px';
  world.appendChild(f);
  setTimeout(() => f.remove(), 900);
}
function bump() { const c = $('coins'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }

// ---------- الأكل ----------
function feed(a, quiet) {
  const cost = feedCost(a.type);
  if (S.coins < cost) { if (!quiet) { SFX.error(); toast('مفيش فلوس تكفي للعلف 😬 لم شوية منتجات الأول'); } return false; }
  S.coins -= cost; a.food = 100; S.st.fed++;
  updateFood(a);
  if (!quiet) { SFX.feed(); floatText('-' + cost, a.x, a.y - 10, true, '🌽'); heart(a); }
  return true;
}
function hungryAnimals() { return S.animals.filter(a => a.food < 50); }
function feedAll() {
  let n = 0;
  for (const a of hungryAnimals()) if (feed(a, true)) n++;
  if (n) { SFX.feed(); toast(`🌽 أكّلت ${n} حيوان — المزرعة شبعانة`); } else SFX.error();
  updateHud(); save();
}

// ---------- السحب والإفلات ----------
let dragging = null;
function bindDrag(el, obj, kind) {
  el.addEventListener('mousedown', (e) => {
    if (e.button === 2) return;
    e.preventDefault();
    closePopups();
    dragging = { el, obj, kind, sx: e.clientX, sy: e.clientY, ox: obj.x, oy: obj.y, moved: false };
    setInteractive(true, true);
  });
  el.addEventListener('contextmenu', (e) => { e.preventDefault(); showInfo(obj, kind, e.clientX, e.clientY); });
}
window.addEventListener('mousemove', (e) => {
  if (dragging) {
    const dx = e.clientX - dragging.sx, dy = e.clientY - dragging.sy;
    if (Math.abs(dx) + Math.abs(dy) > 4) dragging.moved = true;
    dragging.obj.x = clamp(dragging.ox + dx, 0, W() - 30);
    dragging.obj.y = clamp(dragging.oy + dy, 0, H() - 30);
    dragging.obj.tx = undefined;
    place(dragging.el, dragging.obj.x, dragging.obj.y);
    return;
  }
  if (placing) { placing.obj.x = e.clientX - 20; placing.obj.y = e.clientY - 20; place(placing.el, placing.obj.x, placing.obj.y); return; }
  setInteractive(!!e.target.closest('.hit'));
});
window.addEventListener('mouseup', (e) => {
  if (!dragging) return;
  const d = dragging; dragging = null;
  setInteractive(!!e.target.closest('.hit'), true);
  if (!d.moved) {
    if (d.kind === 'animal') { if (d.obj.food < 70) { feed(d.obj); updateHud(); } else pet(d.obj); }
    else showInfo(d.obj, d.kind, e.clientX, e.clientY);
  }
  save();
});

function heart(a) {
  const h = document.createElement('div');
  h.className = 'fly'; h.textContent = '❤️';
  h.style.left = (a.x + 10) + 'px'; h.style.top = (a.y - 10) + 'px';
  world.appendChild(h); setTimeout(() => h.remove(), 900);
}
function pet(a) { heart(a); SFX.pet(); a.pause = 1.5; a.petted = true; }

// ---------- جو: فراشات بالنهار ويراعات بالليل ----------
let ambT = 0;
function ambient(dt, night) {
  ambT -= dt;
  if (ambT > 0) return;
  ambT = night ? 0.7 : 9 + Math.random() * 10;
  const el = document.createElement('div');
  if (night) {
    el.className = 'firefly';
    el.style.left = Math.random() * W() + 'px';
    el.style.top = (H() * 0.3 + Math.random() * H() * 0.7) + 'px';
    el.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    el.style.setProperty('--dy', (-40 - Math.random() * 80) + 'px');
    world.appendChild(el); setTimeout(() => el.remove(), 6000);
  } else {
    el.className = 'bfly';
    el.textContent = '🦋';
    const ltr = Math.random() < 0.5;
    el.style.top = H() * (0.2 + Math.random() * 0.6) + 'px';
    el.style.setProperty('--from', ltr ? '-40px' : (W() + 40) + 'px');
    el.style.setProperty('--to', ltr ? (W() + 40) + 'px' : '-40px');
    if (!ltr) el.style.scale = '-1 1';
    world.appendChild(el); setTimeout(() => el.remove(), 14000);
  }
}

// ---------- التفاعل مع الماوس (عشان الديسكتوب يفضل شغال) ----------
let interactive = null;
function setInteractive(v, force) {
  if (placing || dragging || hudDrag) v = true;
  if (v === interactive && !force) return;
  interactive = v;
  window.farm?.setInteractive(v);
}

// ---------- الحلقة الرئيسية ----------
let last = performance.now();
let dogTimer = 0, farmerTimer = 0, saveTimer = 0, slowTimer = 0;
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const night = isNight();
  ambient(dt, night);

  for (const a of S.animals) {
    const d = ANIMALS[a.type];
    const el = els.get(a.id);
    if (!el) continue;
    // جوع
    const was = a.food;
    a.food = Math.max(0, a.food - drain(a.type) * dt);
    if (a.food < 30 && S.up.feeder) feed(a, true);
    if ((was >= 30) !== (a.food >= 30) || (was > 0) !== (a.food > 0) || Math.floor(was) !== Math.floor(a.food)) updateFood(a, el);
    // إنتاج (الحيوان الجعان خالص بيقف)
    if (a.food > 0) {
      a.t = (a.t || 0) + dt * speedMul();
      if (a.t >= d.every) { a.t = 0; spawnProduct(a); }
    }
    // حركة
    if (dragging && dragging.obj === a) continue;
    if (a.pause > 0) { a.pause -= dt; el.classList.remove('walking'); el.classList.toggle('sleeping', night && !a.petted); continue; }
    el.classList.remove('sleeping'); a.petted = false;
    if (a.tx === undefined) {
      // بالليل الحيوانات بتنام أغلب الوقت (بس بتفضل تنتج — خطة التقاعد ما بتنامش 😄)
      if (night ? Math.random() < 0.9 : Math.random() < 0.5) { a.pause = night ? 8 + Math.random() * 20 : 1 + Math.random() * 4; a.tx = null; continue; }
      const t = rndTarget(a); a.tx = t.x; a.ty = t.y;
    }
    if (a.tx === null) { a.tx = undefined; continue; }
    const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy);
    if (dist < 2) { a.tx = undefined; el.classList.remove('walking'); continue; }
    const step = Math.min(dist, d.speed * dt * (a.food <= 0 ? 0.4 : 1));
    a.x += dx / dist * step;
    a.y += dy / dist * step;
    if (d.flies) a.y += Math.sin(now / 200 + a.id) * 0.6;
    el.classList.add('walking');
    el.firstChild.classList.toggle('flip', dx > 0);
    place(el, a.x, a.y);
  }

  // لم تلقائي (زرار 🧺): بيلم كل اللي على الأرض كل ثانية ونص
  if (S.autoCollect) {
    autoTimer += dt;
    if (autoTimer > 1.5 && S.products.length) {
      autoTimer = 0;
      const batch = [...S.products];
      for (const p of batch) collect(p, true);
      if (batch.some(p => !p.gold)) SFX.collect(1);
      if (batch.some(p => p.gold)) SFX.gold();
    }
  }
  // مساعدين
  if (S.up.farmer) {
    farmerTimer += dt;
    if (farmerTimer > 1.5 && S.products.length) { farmerTimer = 0; for (const p of [...S.products]) collect(p, true); }
  } else if (S.up.dog) {
    dogTimer += dt;
    if (dogTimer > 8 && S.products.length) { dogTimer = 0; collect(S.products[0], true); }
  }

  slowTimer += dt;
  if (slowTimer > 3) { slowTimer = 0; slowChecks(); }
  saveTimer += dt;
  if (saveTimer > 5) { saveTimer = 0; save(); }
  requestAnimationFrame(tick);
}

// حاجات بتتشيك كل كام ثانية: الإشعارات، المهام، زرار الأكل
let nextAI = Date.now() + (20 + Math.random() * 20) * 60000;
function slowChecks() {
  updateHud();
  checkPlan();
  const starving = S.animals.filter(a => a.food <= 0);
  if (starving.length) {
    const types = [...new Set(starving.map(a => a.type))];
    const who = types.length === 1 ? ANIMALS[types[0]].plural : 'الحيوانات';
    notify('hungry', `🐔 ${who} جعانة ${OWNER}!`, `عندك ${starving.length} حيوان جعان وواقف عن الإنتاج. تعالى أكّلهم 🌽 (أو اشتري المعلفة الأوتوماتيك)`, 20);
  }
  const cap = S.animals.length * maxStack();
  if (cap && S.products.length >= cap * 0.8 && !S.up.farmer)
    notify('full', '🧺 المزرعة اتملت منتجات', `فيه ${S.products.length} منتج مستنيين تلمهم — الحيوانات هتقف لو ما لميتش`, 30);
  // تقرير المبيعات كل ساعة
  if (Date.now() - S.hour.t >= 60 * 60000) {
    if (S.hour.coins > 0) {
      const parts = Object.entries(S.hour.byType).sort((a, b) => b[1] - a[1]).slice(0, 3)
        .map(([t, n]) => `${fmt(n)} ${ANIMALS[t].pplural} ${ANIMALS[t].product}`);
      notify('sales', '💰 بعنا بيض!', `في آخر ساعة بعنا ${parts.join(' و ')} وكسبنا 🪙${fmt(S.hour.coins)}`);
    }
    S.hour = { t: Date.now(), coins: 0, byType: {} };
  }
  // رسايل خطة التقاعد والـ AI
  if (CFG.aiJokes !== false && Date.now() > nextAI) {
    nextAI = Date.now() + (90 + Math.random() * 60) * 60000;
    notify('ai', '🤖 تحديث خطة التقاعد', pick(AI_LINES)());
  }
}

// ---------- خطة التقاعد ----------
function planStatus(i) {
  const q = PLAN[i];
  if (q.done) return { cur: 1, goal: 1, ok: q.done() };
  const cur = Math.min(q.prog(), q.goal);
  return { cur, goal: q.goal, ok: cur >= q.goal };
}
function checkPlan() {
  let changed = false;
  while (S.plan < PLAN.length && planStatus(S.plan).ok) {
    const q = PLAN[S.plan];
    S.coins += q.reward; S.plan++; changed = true;
    if (q.reward) {
      SFX.quest();
      toast(`📜 خطوة في خطة التقاعد اتعملت: «${q.t}» — مكافأة 🪙${fmt(q.reward)}`, 5000);
      if (S.plan === PLAN.length) notify('plan', `🏰 مبروك ${OWNER} — تقاعدت رسمياً!`, 'خطة التقاعد خلصت. الـ AI ياخد الشغل براحته، احنا في القصر ☕');
    }
  }
  $('planDot').classList.toggle('hidden', S.plan >= PLAN.length);
  if (changed) { updateHud(); if (!$('plan').classList.contains('hidden')) renderPlan(); save(); }
}
function renderPlan() {
  let html = '';
  PLAN.forEach((q, i) => {
    const st = i < S.plan ? 'done' : i === S.plan ? 'now' : 'later';
    const s = planStatus(i);
    const pct = Math.round(s.cur / s.goal * 100);
    html += `<div class="pstep ${st}">
      <div class="pico">${st === 'done' ? '✅' : st === 'now' ? '👉' : '⬜'}</div>
      <div class="pinfo"><div class="pt">${q.t}</div>
        ${st === 'now' && q.goal ? `<div class="pbar"><i style="width:${pct}%"></i></div><div class="pd">${fmt(s.cur)} / ${fmt(s.goal)}</div>` : q.d ? `<div class="pd">${q.d}</div>` : ''}
      </div>
      <div class="prew">${q.reward ? '🪙' + fmt(q.reward) : ''}</div></div>`;
  });
  $('planList').innerHTML = html;
}

// ---------- اللي حصل وانت مش موجود ----------
function offlineProgress() {
  const secs = Math.min((Date.now() - (S.lastSeen || Date.now())) / 1000, OFFLINE_CAP_H * 3600);
  if (secs < 30) return;
  let coins = 0, items = 0, feedSpent = 0, hungry = 0;
  for (const a of S.animals) {
    const d = ANIMALS[a.type];
    let active = secs;
    if (S.up.feeder) {
      // المعلفة بتأكّل كل ما الأكل يقل لـ 30
      const feeds = Math.floor((secs * drain(a.type) + (100 - a.food)) / 70);
      feedSpent += feeds * feedCost(a.type);
      a.food = 100;
    } else {
      active = Math.min(secs, a.food / drain(a.type));
      a.food = Math.max(0, a.food - secs * drain(a.type));
      if (a.food <= 0) hungry++;
    }
    let n = Math.floor((active * speedMul() + (a.t || 0)) / d.every);
    if (S.up.farmer) { coins += n * prodValue(a.type); items += n; S.hour.byType[a.type] = (S.hour.byType[a.type] || 0) + n; }
    else { while (n-- > 0 && spawnProduct(a, true)) items++; }
  }
  S.coins = Math.max(0, S.coins + coins - feedSpent);
  if (coins) { S.earned += coins; S.hour.coins += coins; }
  const mins = Math.round(secs / 60);
  const t = mins >= 60 ? `${Math.floor(mins / 60)} ساعة` : `${mins} دقيقة`;
  let msg;
  if (S.up.farmer && coins) msg = `وانت غايب (${t}) الفلاح باع ${fmt(items)} منتج وكسبلك 🪙${fmt(coins)}`;
  else if (items) msg = `وانت غايب (${t}) الحيوانات سابتلك ${fmt(items)} منتج — لمهم! 🧺`;
  else msg = `وانت غايب ${t} — المزرعة كانت مستنياك`;
  if (feedSpent) msg += ` • المعلفة صرفت 🪙${fmt(feedSpent)} علف`;
  if (hungry) msg += ` • ⚠️ ${hungry} حيوان جعان مستنيك تأكّله`;
  toast(msg, 7000);
  if (mins >= 30) {
    const h = new Date().getHours();
    const hi = h < 12 ? `صباح الخير ${OWNER} ☀️` : h < 18 ? `أهلاً ${OWNER} 👋` : `مساء الخير ${OWNER} 🌙`;
    notify('welcome', hi, msg);
  }
}

// ---------- الواجهة ----------
const $ = (id) => document.getElementById(id);
let shownLevel = null;
function updateHud() {
  $('coins').textContent = fmt(S.coins);
  $('rate').textContent = fmt(hourlyRate());
  const lv = farmLevel();
  if (lv !== shownLevel) {
    if (shownLevel !== null && lv > shownLevel) {
      SFX.level(); confetti();
      toast(`🎉 المزرعة كبرت! المستوى ${lv}: ${LEVEL_NAMES[lv]} — بص على خلفية الجهاز 👀`, 7000);
      notify('level' + lv, `🎉 ${FARM} كبرت!`, `وصلنا المستوى ${lv}: ${LEVEL_NAMES[lv]} — خلفية الجهاز اتحدثت`);
    }
    shownLevel = lv;
    window.farm?.setLevel?.(lv);
  }
  const next = LEVELS[lv + 1];
  $('lvl').textContent = lv;
  $('lvlFill').style.width = next ? Math.min(100, (farmValue() - LEVELS[lv]) / (next - LEVELS[lv]) * 100) + '%' : '100%';
  $('hud').title = next ? `مستوى ${lv} — ${LEVEL_NAMES[lv]}\nالمستوى الجاي (${LEVEL_NAMES[lv + 1]}) لما قيمة المزرعة توصل 🪙${fmt(next)} — دلوقتي 🪙${fmt(farmValue())}` : 'وصلت لقصر التقاعد! 🏰';
  const hungry = hungryAnimals();
  $('feedAll').classList.toggle('hidden', !hungry.length);
  $('feedCost').textContent = hungry.length ? `🪙${fmt(hungry.reduce((s, a) => s + feedCost(a.type), 0))}` : '';
  if (!$('shop').classList.contains('hidden')) renderShop();
}

function confetti() {
  const cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#fb8c00'];
  for (let i = 0; i < 80; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = (W() / 2 + (Math.random() - .5) * 200) + 'px';
    c.style.top = (H() * .45) + 'px';
    c.style.background = cols[i % cols.length];
    c.style.setProperty('--x', (Math.random() - .5) * W() * .8 + 'px');
    c.style.setProperty('--y', (Math.random() * H() * .5 + 100) + 'px');
    c.style.setProperty('--r', Math.random() * 720 + 'deg');
    world.appendChild(c); setTimeout(() => c.remove(), 2200);
  }
}

let tab = 'animals';
function renderShop() {
  const list = $('shopList');
  const top = list.scrollTop;
  let html = '';
  if (tab === 'animals') {
    for (const [k, d] of Object.entries(ANIMALS)) {
      const p = animalPrice(k);
      html += item(d.sprite ? d.sprite(0) : d.emoji, `${d.name} <small>(عندك ${owned(k)})</small>`,
        `${d.product} ${d.pname} كل ${Math.round(d.every / speedMul())} ث — بـ 🪙${prodValue(k)} • بتجوع كل ${d.hunger} دقيقة`, p, `a:${k}`);
    }
  } else if (tab === 'decor') {
    for (const [k, d] of Object.entries(DECOR)) {
      const n = S.decor.filter(x => x.type === k).length;
      html += item(d.emoji, `${d.name}${n ? ` <small>(عندك ${n})</small>` : ''}`, 'للزينة — بتزوّد قيمة المزرعة', d.price, `d:${k}`);
    }
  } else {
    for (const [k, u] of Object.entries(UPGRADES)) {
      if (S.up[k]) { html += item(u.emoji, u.name, u.desc, null, null, '✔ عندك'); continue; }
      if (u.req && !S.up[u.req]) { html += item(u.emoji, u.name, `محتاج «${UPGRADES[u.req].name}» الأول`, u.price, null, '🔒', true); continue; }
      html += item(u.emoji, u.name, u.desc, u.price, `u:${k}`);
    }
  }
  list.innerHTML = html;
  list.scrollTop = top;
}
function item(emoji, name, desc, price, key, label, locked) {
  const can = price != null && S.coins >= price && key;
  return `<div class="item${locked ? ' locked' : ''}"><div class="ico">${emoji}</div>
    <div class="info"><div class="name">${name}</div><div class="desc">${desc}</div></div>
    <button class="btn" ${can ? '' : 'disabled'} data-buy="${key || ''}">${label || '🪙 ' + fmt(price)}</button></div>`;
}

$('shopList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-buy]');
  if (!b || b.disabled || !b.dataset.buy) return;
  const [kind, k] = b.dataset.buy.split(':');
  if (kind === 'a') {
    const p = animalPrice(k);
    if (S.coins < p) return;
    S.coins -= p;
    const a = addAnimal(k, W() - 420 - Math.random() * 200, H() - 160 - Math.random() * 80);
    makeEl('animal', a);
    SFX.buy();
    toast(`${ANIMALS[k].emoji} ${ANIMALS[k].name} جديدة انضمت لـ${FARM}!`);
  } else if (kind === 'd') {
    const p = DECOR[k].price;
    if (S.coins < p) return;
    S.coins -= p; SFX.buy();
    startPlacing(k);
  } else if (kind === 'u') {
    const p = UPGRADES[k].price;
    if (S.coins < p) return;
    S.coins -= p; S.up[k] = true; SFX.buy();
    toast(`${UPGRADES[k].emoji} اشتريت «${UPGRADES[k].name}»!`);
  }
  updateHud(); checkPlan(); save();
});

// وضع حط الزينة
let placing = null;
function startPlacing(type) {
  $('shop').classList.add('hidden');
  const obj = { id: -1, type, x: W() / 2, y: H() / 2 };
  const el = document.createElement('div');
  el.className = 'ent ghostItem';
  el.style.fontSize = DECOR[type].size + 'px';
  el.textContent = DECOR[type].emoji;
  world.appendChild(el);
  placing = { type, obj, el };
  document.body.classList.add('placing');
  $('placeHint').classList.remove('hidden');
  setInteractive(true, true);
}
function endPlacing(ok) {
  if (!placing) return;
  const { type, obj, el } = placing;
  el.remove();
  placing = null;
  document.body.classList.remove('placing');
  $('placeHint').classList.add('hidden');
  if (ok) { const d = addDecor(type, obj.x, obj.y); makeEl('decor', d); SFX.pet(); }
  else S.coins += DECOR[type].price;
  setInteractive(false, true);
  updateHud(); checkPlan(); save();
}
window.addEventListener('mousedown', (e) => {
  if (placing) { e.preventDefault(); endPlacing(e.button === 0); }
}, true);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (placing) endPlacing(false); closePopups(); $('shop').classList.add('hidden'); $('plan').classList.add('hidden'); }
});

// معلومات + بيع (كليك يمين)
function showInfo(obj, kind, x, y) {
  closePopups();
  const isA = kind === 'animal';
  const def = isA ? ANIMALS[obj.type] : DECOR[obj.type];
  const sell = Math.floor(def.price * 0.5);
  const pop = $('popup');
  pop.innerHTML = `<h3>${def.emoji} ${def.name}</h3>
    ${isA ? `<div>بتنتج ${def.product} ${def.pname} كل ${Math.round(def.every / speedMul())} ثانية</div>
             <div>الشبع: ${Math.round(obj.food)}% ${obj.food <= 0 ? '— <b style="color:#c62828">جعان وواقف!</b>' : ''}</div>` : '<div>زينة للمزرعة</div>'}
    <div class="row">
      ${isA ? `<button class="btn feed" data-feed>🌽 أكّل (🪙${feedCost(obj.type)})</button>` : ''}
      <button class="btn" data-sell>بيع بـ 🪙${fmt(sell)}</button>
      <button class="btn ghost" style="color:#333;background:#eee" data-close>✕</button></div>`;
  pop.style.left = clamp(x, 8, W() - 300) + 'px';
  pop.style.top = clamp(y - 140, 8, H() - 160) + 'px';
  pop.classList.remove('hidden');
  pop.querySelector('[data-close]').onclick = closePopups;
  const fb = pop.querySelector('[data-feed]');
  if (fb) fb.onclick = () => { feed(obj); updateHud(); closePopups(); save(); };
  pop.querySelector('[data-sell]').onclick = () => {
    const arr = isA ? S.animals : S.decor;
    arr.splice(arr.indexOf(obj), 1);
    els.get(obj.id)?.remove(); els.delete(obj.id);
    if (isA) S.products = S.products.filter(p => { if (p.owner === obj.id) { els.get(p.id)?.remove(); return false; } return true; });
    S.coins += sell; SFX.collect(1);
    closePopups(); updateHud(); save();
  };
}
function closePopups() { $('popup').classList.add('hidden'); $('menu').classList.add('hidden'); }

function togglePanel(id) {
  for (const p of ['shop', 'plan', 'menu', 'popup']) if (p !== id) $(p).classList.add('hidden');
  $(id).classList.toggle('hidden');
  requestAnimationFrame(() => positionPanel($(id))); // بعد ما المحتوى يترسم
}

// ---------- لوحة السكور: تتسحب وتتصغر ----------
let autoTimer = 0, hudDrag = null;
const hud = $('hud');
// اللوحات (السوق، الخطة، الإعدادات) بتفتح جنب اللوحة أياً كان مكانها
function positionPanel(el) {
  if (el.classList.contains('hidden')) return;
  const h = hud.getBoundingClientRect();
  const pw = el.offsetWidth, ph = el.offsetHeight;
  el.style.right = 'auto'; el.style.bottom = 'auto';
  el.style.left = clamp(h.right - pw, 8, W() - pw - 8) + 'px';
  el.style.top = (h.top - ph - 10 >= 8 ? h.top - ph - 10 : Math.min(h.bottom + 10, H() - ph - 8)) + 'px';
}
function applyHud() {
  hud.classList.toggle('mini', !!S.hud?.mini);
  $('miniBtn').textContent = S.hud?.mini ? '➕' : '➖';
  $('autoBtn').classList.toggle('on', !!S.autoCollect);
  $('autoState').textContent = S.autoCollect ? 'شغال' : 'لم تلقائي';
  if (S.hud && S.hud.x != null) {
    const r = hud.getBoundingClientRect();
    hud.style.right = 'auto'; hud.style.bottom = 'auto';
    hud.style.left = clamp(S.hud.x, 0, W() - r.width) + 'px';
    hud.style.top = clamp(S.hud.y, 0, H() - r.height) + 'px';
  }
  for (const p of ['shop', 'plan', 'menu']) positionPanel($(p));
}
hud.querySelector('.hudhead').addEventListener('mousedown', (e) => {
  if (e.button !== 0 || e.target.closest('button')) return;
  e.preventDefault();
  const r = hud.getBoundingClientRect();
  hudDrag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
  hud.classList.add('dragging');
  setInteractive(true, true);
});
window.addEventListener('mousemove', (e) => {
  if (!hudDrag) return;
  S.hud = { ...(S.hud || {}), x: e.clientX - hudDrag.dx, y: e.clientY - hudDrag.dy };
  applyHud();
});
window.addEventListener('mouseup', (e) => {
  if (!hudDrag) return;
  hudDrag = null; hud.classList.remove('dragging');
  setInteractive(!!e.target.closest('.hit'), true);
  save();
});
// دبل كليك على اسم المزرعة يرجّع اللوحة مكانها الأصلي
hud.querySelector('.hudhead').addEventListener('dblclick', () => {
  S.hud = { mini: !!S.hud?.mini };
  hud.style.left = hud.style.top = ''; hud.style.right = '12px'; hud.style.bottom = '12px';
  applyHud(); save();
});
$('miniBtn').onclick = () => {
  S.hud = { ...(S.hud || {}), mini: !S.hud?.mini };
  if (S.hud.mini) for (const p of ['shop', 'plan', 'menu', 'popup']) $(p).classList.add('hidden');
  applyHud(); save();
};
$('autoBtn').onclick = () => {
  S.autoCollect = !S.autoCollect;
  autoTimer = 99; // يلم فوراً أول ما يتشغل
  toast(S.autoCollect ? '🧺 اللم التلقائي شغال — كل حاجة هتتلم لوحدها' : '🧺 اللم التلقائي اتقفل', 2500);
  SFX.pet(); applyHud(); save();
};
window.addEventListener('resize', applyHud);
$('shopBtn').onclick = () => { togglePanel('shop'); renderShop(); };
$('planBtn').onclick = () => { togglePanel('plan'); renderPlan(); };
$('feedAll').onclick = feedAll;
$('shopClose').onclick = () => $('shop').classList.add('hidden');
document.querySelector('#plan .close').onclick = () => $('plan').classList.add('hidden');
$('menuBtn').onclick = () => { togglePanel('menu'); renderMenu(); };
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x => x.classList.remove('active'));
  b.classList.add('active'); tab = b.dataset.tab; renderShop();
});
function renderMenu() {
  $('soundState').textContent = S.sound ? 'شغال' : 'مقفول';
  $('notifState').textContent = S.notif ? 'شغالة' : 'مقفولة';
}
$('menu').addEventListener('click', (e) => {
  const act = e.target.closest('button')?.dataset.act;
  if (act === 'hide') { closePopups(); save(); window.farm?.hide(); }
  if (act === 'quit') { save(); window.farm?.quit(); }
  if (act === 'sound') { S.sound = !S.sound; renderMenu(); SFX.pet(); save(); }
  if (act === 'notif') { S.notif = !S.notif; renderMenu(); save(); }
  if (act === 'testnotif') { const o = S.notif; S.notif = true; notify('test', '🤖 تحديث خطة التقاعد', pick(AI_LINES)()); S.notif = o; }
  if (act === 'stats') {
    const days = Math.max(1, Math.round((Date.now() - S.started) / 86400000));
    toast(`📊 قيمة المزرعة: 🪙${fmt(farmValue())} • كسبت لحد دلوقتي: 🪙${fmt(S.earned)} • لميت ${fmt(S.st.collected)} منتج • ${S.animals.length} حيوان • عمر المزرعة ${days} يوم • أعلى كومبو ×${S.st.maxCombo}`, 8000);
    closePopups();
  }
  if (act === 'reset' && confirm('متأكد؟ المزرعة كلها هتتمسح وتبدأ من الصفر.')) {
    localStorage.removeItem(SAVE_KEY); window.onbeforeunload = null; S = null; location.reload();
  }
});

let toastT;
function toast(msg, ms = 4500) {
  const t = $('toast');
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms);
}

window.addEventListener('beforeunload', () => { if (S) save(); });

// ---------- يلا نبدأ ----------
load();
offlineProgress();
for (const d of S.decor) makeEl('decor', d);
for (const a of S.animals) {
  a.x = clamp(a.x, 0, W() - 40); a.y = clamp(a.y, 0, H() - 40);
  makeEl('animal', a);
}
for (const p of S.products) makeProductEl(p);
updateHud();
applyHud();
checkPlan();
save();
setInteractive(false, true);
requestAnimationFrame(tick);
