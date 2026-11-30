// ==========================================
// การตั้งค่า 3v3 (ทีม 3 + กรุ 3), แพ้ทาง x0.25, ทีมเริ่มต้นคงที่ 6 สำนัก (VeiRalm v0.4.1b)
// ==========================================

const SAVE_KEY = 'veiralm_save_v041b';
const MAX_TEAM_SIZE = 3;      // ทีมลงสนามสูงสุด 3 ตัว
const MAX_BENCH_SIZE = 3;     // กรุสำรองสูงสุด 3 ตัว (รวมพกพา 6 ตัว)
const STAB_BONUS = 1.20;      // โบนัสท่าตรงจำพรรค์ตัวเอง +20%
const OVERDRIVE_BONUS = 1.35; // โบนัสเกจตบะครบ 100% (อาคมปลุกเสก) +35%

const TRIBES = ['วิสุทธิ์', 'ภูติพราย', 'ไสย', 'พนไพร', 'เดรัจฉาน', 'ลี้ลับ'];

const TRIBE_META = {
  'วิสุทธิ์':  { icon: '✨', badge: 'bg-amber-950/90 text-amber-200 border-amber-400/50' },
  'ภูติพราย': { icon: '👻', badge: 'bg-indigo-950/90 text-indigo-200 border-indigo-400/50' },
  'ไสย':     { icon: '🔮', badge: 'bg-purple-950/90 text-purple-200 border-purple-400/50' },
  'พนไพร':   { icon: '🌿', badge: 'bg-emerald-950/90 text-emerald-200 border-emerald-400/50' },
  'เดรัจฉาน': { icon: '🐯', badge: 'bg-orange-950/90 text-orange-200 border-orange-400/50' },
  'ลี้ลับ':   { icon: '🌌', badge: 'bg-cyan-950/90 text-cyan-200 border-cyan-400/50' }
};

// ตารางแพ้ทางจำพรรค์ 6x6 (ปรับ x0 เป็น x0.25 ต้านทานขั้นสุด เพื่อไม่ให้ติดทางตัน 0 ดาเมจ)
const TRIBE_AFFINITY = {
  'วิสุทธิ์':  { x2: ['ภูติพราย'], x05: ['ไสย'],      x025: ['ลี้ลับ'] },
  'ภูติพราย': { x2: ['ไสย'],      x05: ['วิสุทธิ์'],  x025: ['พนไพร'] },
  'ไสย':     { x2: ['วิสุทธิ์'],  x05: ['ภูติพราย'], x025: ['เดรัจฉาน'] },
  'พนไพร':   { x2: ['เดรัจฉาน'], x05: ['ลี้ลับ'],   x025: ['วิสุทธิ์'] },
  'เดรัจฉาน': { x2: ['ลี้ลับ'],   x05: ['พนไพร'],   x025: ['ภูติพราย'] },
  'ลี้ลับ':   { x2: ['พนไพร'],   x05: ['เดรัจฉาน'], x025: ['ไสย'] }
};

// คำนวณตัวคูณแพ้ทาง รองรับ 1-2 จำพรรค์ (ผลลัพธ์อยู่ในช่วง x4 / x2 / x1 / x0.5 / x0.25)
function getTribeMultiplier(atkTribe, defTribes) {
  const row = TRIBE_AFFINITY[atkTribe];
  if (!row || !defTribes) return 1.0;

  const list = Array.isArray(defTribes) ? defTribes : [defTribes];
  let total = 1.0;
  for (const dt of list) {
    if (row.x2.includes(dt)) total *= 2.0;
    else if (row.x05.includes(dt)) total *= 0.5;
    else if (row.x025.includes(dt)) total *= 0.25;
  }
  return Math.max(0.25, Math.min(4.0, total));
}

// ป้ายตัวคูณแพ้ทางแบบเรียลไทม์สำหรับแสดงบนปุ่มสกิลเทียบกับเป้าหมายที่ล็อกอยู่
function getAffinityBadgeHtml(mult) {
  if (mult >= 4.0) return `<span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-400 text-slate-950 shadow">⚡ x4</span>`;
  if (mult >= 2.0) return `<span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/90 text-slate-950">⚡ x2</span>`;
  if (mult <= 0.25) return `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-500/60">🧱 x0.25</span>`;
  if (mult <= 0.5) return `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-950 text-sky-300 border border-sky-500/50">🛡️ x0.5</span>`;
  return `<span class="px-1.5 py-0.5 rounded text-[10px] bg-slate-900/90 text-slate-400 border border-slate-700">x1</span>`;
}

// ฐานข้อมูลสถานะผิดปกติ 6 แบบ (ติดสถานะหลักได้ 1 อย่าง ยกเว้น stun ที่ติดซ้อนได้)
const STATUS_DB = {
  poison: { id: 'poison', icon: '☠️', name: 'ติดพิษ',   turns: 2, cls: 'bg-emerald-950 border-emerald-400/60 text-emerald-200', desc: 'เสีย HP 10% ของ Max HP ทุกจบเทิร์น' },
  burn:   { id: 'burn',   icon: '🔥', name: 'ไฟไหม้',   turns: 2, cls: 'bg-orange-950 border-orange-400/60 text-orange-200',   desc: 'เสีย HP 8% ต่อเทิร์น และลด P.ATK -15%' },
  curse:  { id: 'curse',  icon: '🩸', name: 'ต้องสาป',  turns: 2, cls: 'bg-rose-950 border-rose-400/60 text-rose-200',         desc: 'ห้ามฟื้นฟู HP และดูดเลือดไม่ได้ 100%' },
  fear:   { id: 'fear',   icon: '😱', name: 'ขวัญผวา',  turns: 2, cls: 'bg-purple-950 border-purple-400/60 text-purple-200',   desc: 'ทำความเสียหายทั้งหมดเบาลง -25%' },
  sleep:  { id: 'sleep',  icon: '👻', name: 'ผีอำ',     turns: 2, cls: 'bg-indigo-950 border-indigo-400/60 text-indigo-200',   desc: 'ข้ามเทิร์น 1-2 เทิร์น (ตื่นทันทีเมื่อโดนโจมตี)' },
  stun:   { id: 'stun',   icon: '⚡', name: 'สะกดนิ่ง', turns: 1, cls: 'bg-amber-950 border-amber-400/60 text-amber-200',      desc: 'ข้าม 1 เทิร์นทันที (กันติดซ้ำ 2 เทิร์น, ซ้อนกับสถานะหลักได้)' }
};

// ฐานข้อมูลไอเทมทั้ง 4 หมวด (24 ชิ้น — รองรับ 6 สเตตัสและสนาม 3v3)
const ITEMS_DB = {
  // 1. หมวดยารักษา (heal)
  herb:          { id: 'herb',          cat: 'heal',   icon: '🌿', name: 'ว่านสมานแผล',     price: 35,  target: 'allyOrBench', desc: 'ฟื้น HP 35% เป้าหมายเดี่ยว', power: 0.35 },
  holyWater:     { id: 'holyWater',     cat: 'heal',   icon: '💧', name: 'น้ำมนต์ธรณีสาร',  price: 70,  target: 'allyOrBench', desc: 'ล้างต้องสาป/ขวัญผวา แล้วฟื้น HP 70% เป้าหมายเดี่ยว', power: 0.70, cureList: ['curse', 'fear'] },
  incense:       { id: 'incense',       cat: 'heal',   icon: '🕯️', name: 'ธูปเรียกขวัญ',    price: 100, target: 'deadAlly',    desc: 'ชุบชีวิตเร้นภพที่ตาย กลับมาพร้อม HP 70%', power: 0.70 },
  lotusDew:      { id: 'lotusDew',      cat: 'heal',   icon: '🪷', name: 'น้ำค้างยอดบัว',   price: 65,  target: 'allActive',   desc: 'ฟื้น HP 28% ให้ตัวในสนามทั้งหมด (สูงสุด 3 ตัว)', power: 0.28 },
  aloe:          { id: 'aloe',          cat: 'heal',   icon: '🪴', name: 'ว่านหางจระเข้',   price: 20,  target: 'allyOrBench', desc: 'รักษาสถานะไฟไหม้', cure: 'burn' },
  centipedeHerb: { id: 'centipedeHerb', cat: 'heal',   icon: '🌱', name: 'ว่านตะขาบ',       price: 20,  target: 'allyOrBench', desc: 'รักษาสถานะพิษ', cure: 'poison' },

  // 2. หมวดเสริมพลัง / บัพ (buff — 3 เทิร์น)
  tigerOil:      { id: 'tigerOil',      cat: 'buff',   icon: '🧴', name: 'น้ำมันเสือโคร่ง',  price: 35,  target: 'activeAlly',  desc: 'เพิ่ม P.ATK & M.ATK +25% (3 เทิร์น)', stat: 'atkAll', val: 0.25, turns: 3 },
  saiSin:        { id: 'saiSin',        cat: 'buff',   icon: '🧵', name: 'ด้ายสายสิญจน์',   price: 35,  target: 'activeAlly',  desc: 'เพิ่ม DEF & RES +30% (3 เทิร์น)', stat: 'defRes', val: 0.30, turns: 3 },
  windBell:      { id: 'windBell',      cat: 'buff',   icon: '🔔', name: 'กระดิ่งลม',       price: 30,  target: 'activeAlly',  desc: 'เพิ่ม SPD +30% (3 เทิร์น)', stat: 'spd', val: 0.30, turns: 3 },
  mettaWax:      { id: 'mettaWax',      cat: 'buff',   icon: '🍯', name: 'สีผึ้งเมตตา',     price: 40,  target: 'activeAlly',  desc: 'เพิ่มอัตราคริติคอล +25% (3 เทิร์น)', stat: 'crit', val: 0.25, turns: 3 },
  tabaPowder:    { id: 'tabaPowder',    cat: 'buff',   icon: '✨', name: 'ผงพุทธคุณ',       price: 45,  target: 'activeAlly',  desc: 'เติมเกจตบะ +40% ทันที', stat: 'taba', val: 40, turns: 0 },
  guardCandle:   { id: 'guardCandle',   cat: 'buff',   icon: '🕯️', name: 'เทียนชัยคุ้มกาย',  price: 50,  target: 'activeAlly',  desc: 'กันดีบัพและสถานะ 100% (3 เทิร์น)', stat: 'immuneDebuff', val: 1, turns: 3 },

  // 3. หมวดยันต์ผนึก / จับเร้นภพ (seal)
  sealPaper:     { id: 'sealPaper',     cat: 'seal',   icon: '📜', name: 'ยันต์สะกด',       price: 35,  target: 'enemy', desc: 'โอกาสจับมาตรฐาน (ทุกจำพรรค์)', bonus: 0.10 },
  sealBia:       { id: 'sealBia',       cat: 'seal',   icon: '🐚', name: 'ยันต์เบี้ยแก้',    price: 60,  target: 'enemy', desc: 'โอกาสจับ +15% (พิเศษ +25% กับ ไสย/ภูติพราย)', bonus: 0.15, bonusTribes: ['ไสย', 'ภูติพราย'], tribeBonus: 0.25 },
  sealBoar:      { id: 'sealBoar',      cat: 'seal',   icon: '🐗', name: 'ยันต์ช้องหมูป่า',  price: 70,  target: 'enemy', desc: 'โอกาสจับ +25% (พิเศษ +35% กับ เดรัจฉาน/พนไพร)', bonus: 0.25, bonusTribes: ['เดรัจฉาน', 'พนไพร'], tribeBonus: 0.35 },
  sealFang:      { id: 'sealFang',      cat: 'seal',   icon: '🦷', name: 'ยันต์เขี้ยวพยัคฆ์', price: 100, target: 'enemy', desc: 'โอกาสจับ +35% (เหมาะกับเร้นภพพลังสูง)', bonus: 0.35 },
  sealTurtle:    { id: 'sealTurtle',    cat: 'seal',   icon: '🐢', name: 'ยันต์กระดองเต่า',  price: 180, target: 'enemy', desc: 'โอกาสจับ +50% (ระดับสูงมาก)', bonus: 0.50 },
  sealDragon:    { id: 'sealDragon',    cat: 'seal',   icon: '🐉', name: 'ยันต์เกล็ดมังกร',  price: 300, target: 'enemy', desc: 'โอกาสจับ 100% การันตีติดทันที', bonus: 1.00, guaranteed: true },

  // 4. หมวดตัดกำลัง / ดีบัพ (debuff — 2 เทิร์น)
  sacredRice:    { id: 'sacredRice',    cat: 'debuff', icon: '🌾', name: 'ข้าวสารเสก',       price: 35,  target: 'enemy',      desc: 'ลด DEF & RES ศัตรู -25% (2 เทิร์น)', stat: 'defRes', val: -0.25, turns: 2 },
  graveAsh:      { id: 'graveAsh',      cat: 'debuff', icon: '⚱️', name: 'เถ้ากระดูกป่าช้า', price: 35,  target: 'enemy',      desc: 'ลด P.ATK & M.ATK ศัตรู -25% (2 เทิร์น)', stat: 'atkAll', val: -0.25, turns: 2 },
  coffinNail:    { id: 'coffinNail',    cat: 'debuff', icon: '🔩', name: 'ตะปูสังฆวานร',     price: 30,  target: 'enemy',      desc: 'ลด SPD ศัตรู -30% (2 เทิร์น)', stat: 'spd', val: -0.30, turns: 2 },
  poisonSmoke:   { id: 'poisonSmoke',   cat: 'debuff', icon: '💨', name: 'ควันว่านพิษ',      price: 45,  target: 'enemy',      desc: 'ศัตรูติดพิษเสีย HP 10%/เทิร์น (2 เทิร์น)', status: 'poison', turns: 2 },
  dispelBell:    { id: 'dispelBell',    cat: 'debuff', icon: '🔔', name: 'กระดิ่งล้างอาคม',  price: 70,  target: 'enemy',      desc: 'ล้างบัฟทั้งหมดของศัตรูทันที', dispel: true },
  curseVine:     { id: 'curseVine',     cat: 'debuff', icon: '🌿', name: 'เถาวัลย์อาถรรพ์',  price: 65,  target: 'allEnemies', desc: 'ลด P.ATK/M.ATK และ DEF/RES ศัตรูทั้งหมด -15% (2 เทิร์น)', stat: 'allCombat', val: -0.15, turns: 2 }
};

// ฐานข้อมูล 6 ผู้ใช้เร้นภพ พร้อมทีมเริ่มต้นคงที่ 3 ตัว (18 เร้นภพไม่ซ้ำ, BST รวม 1,165 - 1,185)
const SPIRIT_USERS = [
  {
    id: 'white_mage',
    name: 'หมอผีสายขาว',
    icon: '🕯️',
    starterTribe: 'วิสุทธิ์',
    starterIds: ['hunpayon', 'shikigami', 'paperdoll'], // หุ่นพยนต์ + ชิกิงามิ + ภูตกระดาษ (1,185)
    roleLabel: 'สายปราการยืนระยะ',
    desc: 'แทงค์ยั่วยุ + แครี่เวทล้างสถานะ + ซัพเกราะและฮีล คุมเกมเหนียวแน่น',
    bonusGold: 140,
    bonusItems: { holyWater: 2, tabaPowder: 1 }
  },
  {
    id: 'undertaker',
    name: 'สัปเหร่ออาคม',
    icon: '⚰️',
    starterTribe: 'ภูติพราย',
    starterIds: ['jiangshi', 'krasue', 'phiam'], // เจียงซือ + สือพราย + พรายตรึงร่าง (1,180)
    roleLabel: 'สายศพอาคม & ดูดเลือด',
    desc: 'แนวหน้าศพเหล็ก + ดูดเลือดยื้อเกม + กดสปีดและแปะขวัญผวาศัตรู',
    bonusGold: 120,
    bonusItems: { incense: 1, sealBia: 2 }
  },
  {
    id: 'occultist',
    name: 'จอมขมังเวทย์',
    icon: '🔮',
    starterTribe: 'ไสย',
    starterIds: ['kwaithanu', 'voodoo', 'yurei'], // มหิงสาศร + ตุ๊กตาวูดู + ยูเรย์ (1,165)
    roleLabel: 'สายคำสาป & เจาะเกราะ',
    desc: 'รุมลด DEF/RES/SPD และสะท้อนดาเมจ เปิดทางมหิงสาศรพุ่งเจาะเกราะปิดงาน',
    bonusGold: 120,
    bonusItems: { poisonSmoke: 2, sacredRice: 2 }
  },
  {
    id: 'forest_medium',
    name: 'ร่างทรงพนไพร',
    icon: '🌿',
    starterTribe: 'พนไพร',
    starterIds: ['pret', 'tani', 'phitakhon'], // หัตถ์ใบลาน + นารีสไบเขียว + พรายตามคน (1,185)
    roleLabel: 'สายหลบหลีก & ยื้อเลือด',
    desc: 'แทงค์เลือดสูงรับดาเมจ + ฮีลเลอร์หลักแปะผีอำ + กายภาพเร็วเร่ง SPD ทั้งทีม',
    bonusGold: 120,
    bonusItems: { herb: 3, saiSin: 2 }
  },
  {
    id: 'guardian_hunter',
    name: 'พรานอาคม',
    icon: '🏹',
    starterTribe: 'เดรัจฉาน',
    starterIds: ['blackdog', 'phiphong', 'kumar'], // โสณทมิฬ + โพงว่าน + กุมารทอง (1,175)
    roleLabel: 'สายล่าเปิดเกมไว',
    desc: 'เร่งสปีดหาเงิน + ยิงเวทคริเปิดแผล + ปิดฉากศัตรูเลือดน้อยอย่างรวดเร็ว',
    bonusGold: 130,
    bonusItems: { sealBoar: 2, tigerOil: 2 }
  },
  {
    id: 'mystic_oracle',
    name: 'โหราจารย์เร้นลับ',
    icon: '🎴',
    starterTribe: 'ลี้ลับ',
    starterIds: ['banshee', 'shadowless', 'rakyom'], // นางหวีด + ฉายาไร้รูป + ทวิกุมาร (1,165)
    roleLabel: 'สายสปีดจัด & คริเบิร์สต์',
    desc: 'ชิงเปิดเทิร์นก่อนยกทีม บัพพลัง/คริทั้งสนามแล้วปิดเกมด้วยเวทหมู่รุนแรง',
    bonusGold: 150,
    bonusItems: { windBell: 2, dispelBell: 1 }
  }
];

// อาณาเขต (Domains)
const DOMAINS = {
  'เขตพัทธสีมา':      { bgFile: 'domain_temple.jpg', desc: 'ท่าจำพรรค์วิสุทธิ์แรงขึ้น 30%, ภูติพราย/ไสยฟื้น HP ไม่ได้' },
  'ป่าช้าคืนเดือนดับ': { bgFile: 'domain_grave.jpg',  desc: 'ท่าภูติพราย/ไสยแรงขึ้น 25%, จำพรรค์อื่นเสีย HP 8%/เทิร์น' },
  'อาถรรพ์ไพรพฤกษ์':  { bgFile: 'domain_forest.jpg', desc: 'ท่าพนไพร/เดรัจฉานแรงขึ้น 25%, พนไพรฟื้น HP 10%/เทิร์น' },
  'หมอกมายา':        { bgFile: 'domain_mist.jpg',   desc: 'ท่าโจมตีหมู่แรงขึ้น 30%' },
  'มิติไพ่ชะตา':      { bgFile: 'domain_tarot.jpg',  desc: 'ทุกฝ่ายเพิ่มอัตราคริติคอล +20%' }
};

// ตัวจัดการไฟล์รูปภาพ/GIF ในโฟลเดอร์ assets/ (รองรับสเปก 1:1 หันขวา และพลิกซ้ายอัตโนมัติฝั่งศัตรู)
const AssetManager = {
  getBgUrl(file) {
    return file ? `assets/bg/${file}` : '';
  },
  getSpiritImgHtml(spirit, sizeCls = 'w-16 h-16', flipX = false) {
    const imgPath = `assets/spirits/${spirit.id}.gif`;
    const fallbackPng = `assets/spirits/${spirit.id}.png`;
    const flipCls = flipX ? '-scale-x-100' : '';
    return `
      <div class="${sizeCls} relative flex items-end justify-center shrink-0 select-none">
        <img src="${imgPath}" alt="${spirit.name}"
          class="w-full h-full object-contain object-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)] ${flipCls}"
          onerror="if(!this.dataset.triedPng){this.dataset.triedPng='1';this.src='${fallbackPng}';}else{this.style.display='none';this.nextElementSibling.style.display='flex';}" />
        <div style="display:none" class="w-full h-full items-center justify-center text-4xl bg-slate-900/55 rounded-full border border-slate-700/60 shadow-inner ${flipCls}">
          ${spirit.icon || '👻'}
        </div>
      </div>
    `;
  }
};

// ป้ายแสดงจำพรรค์ของเร้นภพ (รองรับ 1 หรือ 2 จำพรรค์)
function renderTribeBadgesHtml(tribes) {
  const list = Array.isArray(tribes) ? tribes : (tribes ? [tribes] : []);
  return list.map(t => {
    const m = TRIBE_META[t] || { icon: '🔹', badge: 'bg-slate-800 text-slate-200 border-slate-600' };
    return `<span class="px-1.5 py-0.5 rounded text-[9px] border font-semibold ${m.badge}">${m.icon} ${t}</span>`;
  }).join('');
}

// ป้ายบอกจำพรรค์ + ประเภทท่า (กายภาพ / เวท / ฟื้นฟู / บัพ / คำสาป / อาณาเขต) + CD
function getMoveBadgeHtml(skill) {
  const catMap = {
    phys:   { label: '⚔️ กายภาพ',  cls: 'bg-rose-950 text-rose-200 border-rose-500/50' },
    mag:    { label: '✨ เวท',      cls: 'bg-violet-950 text-violet-200 border-violet-400/50' },
    atk:    { label: '⚔️ โจมตี',   cls: 'bg-rose-950 text-rose-200 border-rose-500/40' },
    heal:   { label: '💚 ฟื้นฟู',  cls: 'bg-emerald-950 text-emerald-200 border-emerald-500/40' },
    buff:   { label: '🛡️ บัพ',     cls: 'bg-sky-950 text-sky-200 border-sky-500/40' },
    debuff: { label: '🕸️ คำสาป',  cls: 'bg-purple-950 text-purple-200 border-purple-500/40' },
    domain: { label: '🌌 อาณาเขต', cls: 'bg-indigo-950 text-indigo-200 border-indigo-500/40' }
  };
  const m = catMap[skill.cat] || catMap.phys;
  const tm = TRIBE_META[skill.tribe];
  const tribeHtml = tm
    ? `<span class="px-1.5 py-0.5 rounded text-[9px] border ${tm.badge}">${tm.icon}${skill.tribe}</span>`
    : '';
  const aoeHtml = (skill.target === 'allEnemies' || skill.target === 'allies')
    ? `<span class="px-1.5 py-0.5 rounded text-[9px] bg-amber-950 text-amber-200 border border-amber-500/40">หมู่</span>`
    : '';
  const cdHtml = (skill.cd && skill.cd > 0)
    ? `<span class="px-1.5 py-0.5 rounded text-[9px] bg-slate-900 text-slate-300 border border-slate-600">CD ${skill.cd}</span>`
    : '';
  return `${tribeHtml}<span class="px-1.5 py-0.5 rounded text-[9px] border ${m.cls}">${m.label}</span>${aoeHtml}${cdHtml}`;
}

// แจ้งเตือนมุมขวาล่าง (Toast)
function showToast(msg, type = 'info') {
  const colors = {
    success: 'bg-emerald-900/95 border-emerald-400 text-emerald-100',
    warn:    'bg-amber-900/95 border-amber-400 text-amber-100',
    error:   'bg-rose-900/95 border-rose-400 text-rose-100',
    info:    'bg-slate-800/95 border-slate-500 text-slate-100'
  };
  let box = document.getElementById('toast-container');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toast-container';
    box.className = 'fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none';
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = `px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-xl transition-all duration-300 ${colors[type] || colors.info}`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 2600);
}