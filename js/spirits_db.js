// ==========================================
// ฐานข้อมูลเร้นภพ 50 ตน 6 สเตตัส, 2 จำพรรค์, Passive & Learnset (VeiRalm v0.4.1)
// ==========================================

const MAX_SPIRIT_LEVEL = 50;
const STAT_POINT_VALUE = 8; // 1 แต้มอิสระ = +8 หน่วย (ได้ทุก 5 เลเวล รวม 10 แต้มที่ Lv.50)

// ตัวช่วยสร้างสกิลให้โค้ดกระชับและตรวจสอบง่าย
const mkMove = (id, name, tribe, cat, target, power, cd, desc, fx = {}) => ({
  id, name, tribe, cat, target, power, cd, desc, fx
});
const mkLearn = (lv, id, name, tribe, cat, target, power, cd, desc, fx = {}) => ({
  lv, id, name, tribe, cat, target, power, cd, desc, fx
});

const SPIRITS_DB = [
  // [01] กุมารทอง
  {
    id: 'kumar', name: 'กุมารทอง', icon: '🧒', tribes: ['วิสุทธิ์'],
    stats: { hp: 60, patk: 50, matk: 50, def: 45, res: 50, spd: 85 },
    passive: { id: 'kwak_chok', name: 'กวักโชค', desc: 'จบศึกได้รับเงินปากผี +20% และเพิ่มโอกาสหลบหลีกตนเอง +10%', goldBonus: 0.20, dodge: 0.10 },
    skills: [
      mkMove('k_1', 'เรียกทรัพย์', 'วิสุทธิ์', 'phys', 'enemy', 0.95, 0, 'ตีเบาพร้อมรับเงินปากผีเล็กน้อย', { bonusGold: 8 }),
      mkMove('k_2', 'คุ้มครองนาย', 'วิสุทธิ์', 'buff', 'ally', 0, 1, 'เพิ่ม DEF และ RES ให้เพื่อน 1 ตัว +25% (2 เทิร์น)', { buff: { stat: 'defRes', val: 0.25, turns: 2 } }),
      mkMove('k_3', 'กระซิบเตือนภัย', 'ลี้ลับ', 'buff', 'allies', 0, 2, 'เพิ่ม SPD ทั้งทีม +30% (3 เทิร์น)', { buff: { stat: 'spd', val: 0.30, turns: 3 } }),
      mkMove('k_4', 'ฤทธิ์กุมาร', 'วิสุทธิ์', 'mag', 'enemy', 1.10, 0, 'ยิงพลังวิญญาณบริสุทธิ์ใส่เป้าหมาย')
    ],
    learnset: [
      mkLearn(5,  'k_5', 'ปาหินอาคม', 'พนไพร', 'phys', 'enemy', 1.15, 0, 'โจมตีกายภาพเร็ว (แก้ทางเดรัจฉาน)'),
      mkLearn(13, 'k_6', 'กวักปัดเป่า', 'วิสุทธิ์', 'heal', 'ally', 0.35, 2, 'ฟื้น HP 35% และล้างดีบัพ/สถานะทั้งหมดให้เพื่อน 1 ตัว', { cleanse: true }),
      mkLearn(23, 'k_7', 'คาถาบังตา', 'ลี้ลับ', 'debuff', 'enemy', 0, 2, 'ลด P.ATK และ M.ATK ศัตรู -25% (2 เทิร์น)', { debuff: { stat: 'atkAll', val: -0.25, turns: 2 } }),
      mkLearn(35, 'k_8', 'มหาโชคมหาลาภ', 'วิสุทธิ์', 'buff', 'allies', 0, 3, 'เพิ่ม P.ATK/M.ATK +10% และ SPD +30% ทั้งทีม (3 เทิร์น)', { buff: { stat: 'atkAll', val: 0.10, turns: 3 }, buff2: { stat: 'spd', val: 0.30, turns: 3 } }),
      mkLearn(46, 'k_9', 'แสงทองคุ้มภพ', 'วิสุทธิ์', 'mag', 'allEnemies', 1.10, 3, 'โจมตีเวทหมู่พร้อมฟื้น HP ทีม 15%', { teamHeal: 0.15 })
    ]
  },

  // [02] หุ่นพยนต์
  {
    id: 'hunpayon', name: 'หุ่นพยนต์', icon: '🎎', tribes: ['วิสุทธิ์', 'ไสย'],
    stats: { hp: 90, patk: 75, matk: 40, def: 95, res: 70, spd: 40 },
    passive: { id: 'kaya_akom', name: 'กายาอาคม', desc: 'ลดความเสียหายกายภาพที่ได้รับลง 10%', physRed: 0.10 },
    skills: [
      mkMove('hp_1', 'หมัดไม้ไผ่', 'พนไพร', 'phys', 'enemy', 1.05, 0, 'ชกเป้าหมายด้วยแขนไม้ไผ่สาน'),
      mkMove('hp_2', 'ตั้งการ์ดอาคม', 'วิสุทธิ์', 'buff', 'self', 0, 2, 'เพิ่ม DEF +35% และ RES +25% (2 เทิร์น)', { buff: { stat: 'def', val: 0.35, turns: 2 }, buff2: { stat: 'res', val: 0.25, turns: 2 } }),
      mkMove('hp_3', 'ขวางทางมาร', 'ไสย', 'debuff', 'enemy', 0, 1, 'ลด P.ATK ศัตรูเป้าหมาย -25% (2 เทิร์น)', { debuff: { stat: 'patk', val: -0.25, turns: 2 } }),
      mkMove('hp_4', 'พยนต์พิทักษ์', 'วิสุทธิ์', 'buff', 'self', 0, 3, 'ยั่วยุให้ศัตรูตีเดี่ยวมาที่ตนเอง (2 เทิร์น)', { taunt: 2 })
    ],
    learnset: [
      mkLearn(8,  'hp_5', 'เชือกอาคมรัด', 'ไสย', 'phys', 'enemy', 1.10, 1, 'โจมตีกายภาพและลด SPD ศัตรู -15%', { debuff: { stat: 'spd', val: -0.15, turns: 2 } }),
      mkLearn(18, 'hp_6', 'สะท้อนมนต์', 'วิสุทธิ์', 'buff', 'self', 0, 3, 'สะท้อนดาเมจโจมตีกลับ 25% (2 เทิร์น)', { buff: { stat: 'reflect', val: 0.25, turns: 2 } }),
      mkLearn(30, 'hp_7', 'หอกหวายแทง', 'พนไพร', 'phys', 'enemy', 1.35, 2, 'โจมตีแรงเจาะ DEF 25%', { pierce: 0.25 }),
      mkLearn(42, 'hp_8', 'กายเหล็กไหล', 'ไสย', 'heal', 'self', 0.40, 3, 'ฟื้น HP 40% และเพิ่ม DEF/RES +30% (2 เทิร์น)', { buff: { stat: 'defRes', val: 0.30, turns: 2 } })
    ]
  },

  // [03] ชิกิงามิ
  {
    id: 'shikigami', name: 'ชิกิงามิ', icon: '📜', tribes: ['วิสุทธิ์', 'ลี้ลับ'],
    stats: { hp: 70, patk: 45, matk: 90, def: 60, res: 85, spd: 75 },
    passive: { id: 'yant_suejit', name: 'ยันต์สื่อจิต', desc: 'โจมตีด้วยท่าเวทมีโอกาส 40% เติมเกจตบะ +15%', magTabaChance: 0.40, magTabaVal: 15 },
    skills: [
      mkMove('sh_1', 'ยันต์กระดาษคม', 'วิสุทธิ์', 'mag', 'enemy', 1.05, 0, 'ซัดยันต์อาคมใส่เป้าหมาย'),
      mkMove('sh_2', 'ฝนยันต์สะกด', 'วิสุทธิ์', 'mag', 'allEnemies', 0.80, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัวด้วยยันต์'),
      mkMove('sh_3', 'อาคมชำระล้าง', 'วิสุทธิ์', 'heal', 'ally', 0.20, 2, 'ฟื้น HP 20% และล้างดีบัพ/สถานะให้เพื่อน 1 ตัว', { cleanse: true }),
      mkMove('sh_4', 'เขตแดนบริสุทธิ์', 'วิสุทธิ์', 'domain', 'field', 0, 3, 'กางอาณาเขต "เขตพัทธสีมา"', { domain: 'เขตพัทธสีมา' })
    ],
    learnset: [
      mkLearn(7,  'sh_5', 'ตัดสายอาคม', 'ลี้ลับ', 'debuff', 'enemy', 0, 2, 'ล้างบัฟเป้าหมายและลด RES -25% (2 เทิร์น)', { dispel: true, debuff: { stat: 'res', val: -0.25, turns: 2 } }),
      mkLearn(16, 'sh_6', 'ยันต์เพลิงมายา', 'ไสย', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทโอกาสติดไฟไหม้ 35% (2 เทิร์น)', { status: 'burn', chance: 0.35 }),
      mkLearn(28, 'sh_7', 'ค่ายกลห้าทิศ', 'ลี้ลับ', 'mag', 'allEnemies', 1.05, 2, 'โจมตีเวทหมู่พร้อมสุ่มลดค่าสถานะศัตรู', { randomDebuff: true }),
      mkLearn(40, 'sh_8', 'อัญเชิญเงาเทพ', 'วิสุทธิ์', 'buff', 'allies', 0, 3, 'เพิ่ม M.ATK และอัตราคริทั้งทีม +25% (3 เทิร์น)', { buff: { stat: 'matk', val: 0.25, turns: 3 }, buff2: { stat: 'crit', val: 0.25, turns: 3 } }),
      mkLearn(50, 'sh_9', 'พิพากษาอักขระ', 'ลี้ลับ', 'mag', 'enemy', 1.45, 3, 'โจมตีเวทรุนแรงมาก (แรงขึ้นสูงสุด +40% ตามเกจตบะ)', { scaleTaba: 0.40 })
    ]
  },

  // [04] ฤๅษีเนตรเพลิง
  {
    id: 'ruesi', name: 'ฤๅษีเนตรเพลิง', icon: '🔥', tribes: ['วิสุทธิ์'],
    stats: { hp: 80, patk: 50, matk: 115, def: 65, res: 100, spd: 60 },
    passive: { id: 'net_akkhi', name: 'เนตรอัคคี', desc: 'ท่าเวทมีโอกาส 25% ทำให้ศัตรูติดไฟไหม้ (2 เทิร์น)', magStatus: 'burn', magStatusChance: 0.25 },
    skills: [
      mkMove('ru_1', 'เปลวเพลิงตบะ', 'วิสุทธิ์', 'mag', 'enemy', 1.10, 0, 'ยิงไฟอาคมใส่ศัตรู'),
      mkMove('ru_2', 'เพ่งกสิณไฟ', 'วิสุทธิ์', 'mag', 'allEnemies', 0.85, 1, 'เผาผลาญศัตรูทั้ง 2 ตัว'),
      mkMove('ru_3', 'มนต์แผ่เมตตา', 'วิสุทธิ์', 'heal', 'allies', 0.25, 2, 'ฟื้น HP 25% ให้ทีมทั้ง 2 ตัว'),
      mkMove('ru_4', 'เขตพัทธสีมา', 'วิสุทธิ์', 'domain', 'field', 0, 3, 'กางอาณาเขต "เขตพัทธสีมา"', { domain: 'เขตพัทธสีมา' })
    ],
    learnset: [
      mkLearn(11, 'ru_5', 'เพลิงไพรผลาญ', 'พนไพร', 'mag', 'enemy', 1.25, 1, 'ยิงเปลวเพลิงแก้ทางเดรัจฉาน'),
      mkLearn(22, 'ru_6', 'ตาที่สามเบิกเนตร', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม M.ATK +30% และคริ +20% (2 เทิร์น)', { buff: { stat: 'matk', val: 0.30, turns: 2 }, buff2: { stat: 'crit', val: 0.20, turns: 2 } }),
      mkLearn(35, 'ru_7', 'อัคคีสลายมาร', 'วิสุทธิ์', 'mag', 'enemy', 1.40, 2, 'แรงขึ้น +30% หากเป้าหมายติดไฟไหม้', { condStatus: 'burn', condBonus: 0.30 }),
      mkLearn(48, 'ru_8', 'ทะเลเพลิงตบะ', 'วิสุทธิ์', 'mag', 'allEnemies', 1.25, 3, 'โจมตีเวทหมู่รุนแรงพร้อมติดไฟไหม้ทั้งคู่ (80%)', { status: 'burn', chance: 0.80 })
    ]
  },

  // [05] นาคราช
  {
    id: 'naga', name: 'นาคราช', icon: '🐉', tribes: ['วิสุทธิ์', 'เดรัจฉาน'],
    stats: { hp: 95, patk: 85, matk: 95, def: 80, res: 85, spd: 60 },
    passive: { id: 'klet_nakarat', name: 'เกล็ดนาคราช', desc: 'จบเทิร์นฟื้น HP 3.5%, กันไฟไหม้ 100%, ลดดาเมจพิษ 50% (เก็บตบะช้าลง)', endHeal: 0.035, immune: ['burn'], poisonRed: 0.50, tabaMult: 0.65 },
    skills: [
      mkMove('na_1', 'ขย้ำ', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 0, 'โจมตีกายภาพใส่เป้าหมาย'),
      mkMove('na_2', 'พิษนาคราช', 'พนไพร', 'mag', 'allEnemies', 0.80, 2, 'พ่นพิษใส่ศัตรูทั้ง 2 ตัว (โอกาสติดพิษ 35%)', { status: 'poison', chance: 0.35 }),
      mkMove('na_3', 'นาคาฟาดหาง', 'วิสุทธิ์', 'phys', 'allEnemies', 0.90, 2, 'ฟาดศัตรูทั้ง 2 ตัว มีโอกาสติดสะกดนิ่ง 15%', { status: 'stun', chance: 0.15 }),
      mkMove('na_4', 'บารมีนาคา', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม DEF และ RES ทั้งทีม +25% (2 เทิร์น)', { buff: { stat: 'defRes', val: 0.25, turns: 2 } })
    ],
    learnset: [
      mkLearn(12, 'na_5', 'เกลียวคลื่นโขง', 'วิสุทธิ์', 'mag', 'allEnemies', 1.00, 2, 'ซัดคลื่นน้ำหมู่ โอกาสลด SPD -20% (35%)', { debuff: { stat: 'spd', val: -0.20, turns: 2 }, debuffChance: 0.35 }),
      mkLearn(24, 'na_6', 'พ่นพิษมรณะ', 'ไสย', 'debuff', 'enemy', 0, 2, 'ทำให้เป้าหมายติดพิษ (100%) และลด RES -25%', { status: 'poison', chance: 1.0, debuff: { stat: 'res', val: -0.25, turns: 2 } }),
      mkLearn(36, 'na_7', 'ขดร่างพิทักษ์', 'เดรัจฉาน', 'heal', 'self', 0.20, 3, 'ฟื้น HP 20% และเพิ่ม DEF/RES +30% (2 เทิร์น)', { buff: { stat: 'defRes', val: 0.30, turns: 2 } }),
      mkLearn(49, 'na_8', 'เพลิงนาคราช', 'วิสุทธิ์', 'mag', 'enemy', 1.55, 3, 'ยิงลำแสงเพลิงรุนแรง (ติดไฟไหม้ 100%, +15% หากติดไฟอยู่แล้ว)', { status: 'burn', chance: 1.0, condStatus: 'burn', condBonus: 0.15 })
    ]
  },

  // [06] สือพราย
  {
    id: 'krasue', name: 'สือพราย', icon: '👻', tribes: ['ภูติพราย'],
    stats: { hp: 65, patk: 75, matk: 80, def: 45, res: 60, spd: 85 },
    passive: { id: 'saeng_athan', name: 'แสงอาถรรพ์', desc: 'ดูดเลือด 15% จากความเสียหายที่ทำได้', lifesteal: 0.15 },
    skills: [
      mkMove('kr_1', 'กัดกระชาก', 'ภูติพราย', 'phys', 'enemy', 1.05, 0, 'กัดเป้าหมายอย่างรวดเร็ว'),
      mkMove('kr_2', 'แสงเรืองรอง', 'ลี้ลับ', 'debuff', 'enemy', 0, 1, 'ลด RES ศัตรูเป้าหมาย -25% (2 เทิร์น)', { debuff: { stat: 'res', val: -0.25, turns: 2 } }),
      mkMove('kr_3', 'กลืนกินวิญญาณ', 'ภูติพราย', 'mag', 'enemy', 1.05, 1, 'โจมตีเวทพร้อมดูดเลือดเพิ่ม +15%', { lifesteal: 0.15 }),
      mkMove('kr_4', 'เพลิงกระสือ', 'ภูติพราย', 'mag', 'allEnemies', 0.85, 2, 'ปล่อยแสงอาถรรพ์ใส่ศัตรูทั้ง 2 ตัว (ขวัญผวา 20%)', { status: 'fear', chance: 0.20 })
    ],
    learnset: [
      mkLearn(5,  'kr_5', 'น้ำลายต้องสาป', 'ไสย', 'debuff', 'enemy', 0, 2, 'ทำให้ศัตรูติดพิษ 2 เทิร์น (100%)', { status: 'poison', chance: 1.0 }),
      mkLearn(14, 'kr_6', 'โฉบเงาราตรี', 'ลี้ลับ', 'phys', 'enemy', 1.25, 1, 'โจมตีเร็วแรง (แก้ทางพนไพรที่กันภูติพราย x0)'),
      mkLearn(25, 'kr_7', 'ลำไส้รัดคอ', 'ภูติพราย', 'phys', 'enemy', 1.25, 2, 'โจมตีและลด SPD ศัตรู -25% (2 เทิร์น)', { debuff: { stat: 'spd', val: -0.25, turns: 2 } }),
      mkLearn(36, 'kr_8', 'ดูดชีพจร', 'ภูติพราย', 'mag', 'allEnemies', 1.05, 3, 'โจมตีเวทหมู่พร้อมดูดเลือดเพิ่ม +20%', { lifesteal: 0.20 }),
      mkLearn(46, 'kr_9', 'แสงมรณะคืนแรม', 'ลี้ลับ', 'mag', 'enemy', 1.50, 3, 'โจมตีเวทแรงมากพร้อมโอกาสติดขวัญผวา 45%', { status: 'fear', chance: 0.45 })
    ]
  },

  // [07] หังพราย
  {
    id: 'krahang', name: 'หังพราย', icon: '🪽', tribes: ['ภูติพราย', 'ไสย'],
    stats: { hp: 70, patk: 85, matk: 50, def: 55, res: 50, spd: 90 },
    passive: { id: 'sak_bin', name: 'สากบิน', desc: 'เพิ่ม SPD +20% ใน 2 เทิร์นแรกของศึก', earlySpd: 0.20, earlyTurns: 2 },
    skills: [
      mkMove('kh_1', 'สากกระแทก', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 2, 'ฟาดด้วยสากอาคม โอกาสสะกดนิ่ง 45% (เสีย HP ตนเอง 10%)', { status: 'stun', chance: 0.45, selfHpCost: 0.10 }),
      mkMove('kh_2', 'กระด้งพัดลม', 'ภูติพราย', 'phys', 'allEnemies', 0.80, 0, 'พัดลมอาถรรพ์ใส่ศัตรูทั้ง 2 ตัว'),
      mkMove('kh_3', 'โฉบเวหา', 'ภูติพราย', 'buff', 'self', 0, 2, 'เพิ่ม P.ATK และ SPD ตนเอง +20% (2 เทิร์น)', { buff: { stat: 'patk', val: 0.20, turns: 2 }, buff2: { stat: 'spd', val: 0.20, turns: 2 } }),
      mkMove('kh_4', 'ดิ่งพสุธา', 'ไสย', 'phys', 'enemy', 1.60, 3, 'พุ่งโจมตีรุนแรงมาก แต่ตนเองติดสะกดนิ่ง 1 เทิร์น', { selfStun: 1 })
    ],
    learnset: [
      mkLearn(6,  'kh_5', 'มนต์สากเสก', 'ไสย', 'phys', 'enemy', 1.15, 0, 'โจมตีกายภาพด้วยอาคมสายมืด'),
      mkLearn(17, 'kh_6', 'พายุกระด้งคลั่ง', 'เดรัจฉาน', 'phys', 'allEnemies', 0.95, 2, 'โจมตีหมู่พร้อมลด P.ATK ศัตรู -20%', { debuff: { stat: 'patk', val: -0.20, turns: 2 } }),
      mkLearn(28, 'kh_7', 'ลมกรดอาถรรพ์', 'ลี้ลับ', 'phys', 'enemy', 1.30, 1, 'โจมตีเร็วมาก (แก้ทางพนไพร)'),
      mkLearn(41, 'kh_8', 'ดิ่งฟ้าทลายขวัญ', 'ไสย', 'phys', 'enemy', 1.40, 3, 'โจมตีกายภาพรุนแรง (แรงขึ้นตามค่า SPD)', { scaleStat: 'spd' })
    ]
  },

  // [08] พรายกินใน
  {
    id: 'pop', name: 'พรายกินใน', icon: '🩸', tribes: ['ภูติพราย', 'ไสย'],
    stats: { hp: 75, patk: 100, matk: 55, def: 60, res: 55, spd: 75 },
    passive: { id: 'hiw_krahai', name: 'หิวกระหาย', desc: 'เมื่อสังหารศัตรูได้ ฟื้น HP 25% ทันที', onKillHeal: 0.25 },
    skills: [
      mkMove('pp_1', 'กรงเล็บปอบ', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 0, 'ข่วนเป้าหมายอย่างดุร้าย'),
      mkMove('pp_2', 'กัดกินตับไต', 'ภูติพราย', 'phys', 'enemy', 1.25, 1, 'โจมตีกายภาพรุนแรงใส่เป้าหมายเดี่ยว'),
      mkMove('pp_3', 'สาปหิวโหย', 'ไสย', 'debuff', 'enemy', 0, 2, 'ลด DEF และ RES ศัตรู -20% (2 เทิร์น)', { debuff: { stat: 'defRes', val: -0.20, turns: 2 } }),
      mkMove('pp_4', 'บ้าคลั่ง', 'เดรัจฉาน', 'buff', 'self', 0, 2, 'เพิ่ม P.ATK ตนเอง +30% (2 เทิร์น)', { buff: { stat: 'patk', val: 0.30, turns: 2 } })
    ],
    learnset: [
      mkLearn(8,  'pp_5', 'ขย้ำเลือดสด', 'เดรัจฉาน', 'phys', 'enemy', 1.15, 2, 'โจมตีพร้อมฟื้น HP 15%', { selfHeal: 0.15 }),
      mkLearn(18, 'pp_6', 'สิงร่างล่า', 'ไสย', 'debuff', 'enemy', 0, 2, 'ลด DEF ศัตรู -30% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.30, turns: 2 } }),
      mkLearn(29, 'pp_7', 'ฉีกกระชาก', 'เดรัจฉาน', 'phys', 'allEnemies', 1.05, 2, 'โจมตีศัตรูทั้ง 2 ตัวอย่างรุนแรง'),
      mkLearn(40, 'pp_8', 'เขมือบวิญญาณ', 'ภูติพราย', 'phys', 'enemy', 1.40, 3, 'แรงขึ้น +35% เมื่อศัตรู HP ต่ำกว่า 40%', { lowHpTarget: 0.40, lowHpBonus: 0.35 }),
      mkLearn(50, 'pp_9', 'คืนปอบอาละวาด', 'ภูติพราย', 'phys', 'allEnemies', 1.25, 3, 'โจมตีหมู่รุนแรงพร้อมเพิ่ม P.ATK ตนเอง +20%', { selfBuff: { stat: 'patk', val: 0.20, turns: 2 } })
    ]
  },

  // [09] หัตถ์ใบลาน
  {
    id: 'pret', name: 'หัตถ์ใบลาน', icon: '🖐️', tribes: ['เดรัจฉาน'],
    stats: { hp: 110, patk: 75, matk: 55, def: 80, res: 65, spd: 40 },
    passive: { id: 'siang_wid', name: 'เสียงหวีดโหยหวน', desc: 'เมื่อโดนโจมตี มีโอกาส 30% ลด P.ATK/M.ATK ผู้โจมตี -15%', onHitDebuffChance: 0.30, onHitDebuff: { stat: 'atkAll', val: -0.15, turns: 2 } },
    skills: [
      mkMove('pr_1', 'ฝ่ามือใบลาน', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 0, 'ตบเป้าหมายด้วยมือขนาดยักษ์'),
      mkMove('pr_2', 'เสียงหวีดแหลม', 'ลี้ลับ', 'debuff', 'allEnemies', 0, 2, 'ลด DEF ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.20, turns: 2 } }),
      mkMove('pr_3', 'ขอส่วนบุญ', 'วิสุทธิ์', 'heal', 'self', 0.35, 2, 'ฟื้น HP ตนเอง 35%'),
      mkMove('pr_4', 'บาปเดรัจฉาน', 'เดรัจฉาน', 'phys', 'allEnemies', 0.90, 1, 'โจมตีศัตรูทั้ง 2 ตัวอย่างหนักหน่วง')
    ],
    learnset: [
      mkLearn(7,  'pr_5', 'ร่างสูงค้ำฟ้า', 'พนไพร', 'buff', 'self', 0, 2, 'เพิ่ม DEF และ RES +25% (3 เทิร์น)', { buff: { stat: 'defRes', val: 0.25, turns: 3 } }),
      mkLearn(16, 'pr_6', 'กรรมตามสนอง', 'ไสย', 'mag', 'enemy', 1.20, 2, 'โจมตีเวทแรงขึ้นตาม HP ที่เสียไป (สูงสุด +45%)', { scaleMissingHp: 0.45 }),
      mkLearn(27, 'pr_7', 'หวีดทะลุโสต', 'ลี้ลับ', 'mag', 'allEnemies', 1.00, 2, 'โจมตีเวทหมู่ (แก้ทางพนไพร)'),
      mkLearn(39, 'pr_8', 'แบกรับเวรกรรม', 'ภูติพราย', 'phys', 'enemy', 1.40, 3, 'ตีหนักพร้อมลด P.ATK ศัตรู -25% (2 เทิร์น)', { debuff: { stat: 'patk', val: -0.25, turns: 2 } })
    ]
  },

  // [10] นารีอาลัย
  {
    id: 'maenak', name: 'นารีอาลัย', icon: '👩', tribes: ['ภูติพราย', 'ลี้ลับ'],
    stats: { hp: 85, patk: 70, matk: 105, def: 60, res: 85, spd: 65 },
    passive: { id: 'alai_rak', name: 'อาลัยถึงคนรัก', desc: 'เมื่อ HP ต่ำกว่า 50% เพิ่ม M.ATK +25%', lowHpMatk: 0.25 },
    skills: [
      mkMove('mn_1', 'ดึงกระชาก', 'ภูติพราย', 'mag', 'enemy', 1.10, 0, 'โจมตีเวทจากระยะไกล'),
      mkMove('mn_2', 'คำสาปแห่งรัก', 'เดรัจฉาน', 'debuff', 'enemy', 0, 2, 'ลด RES เป้าหมาย -30% (2 เทิร์น)', { debuff: { stat: 'res', val: -0.30, turns: 2 } }),
      mkMove('mn_3', 'เสียงกล่อมลูก', 'ลี้ลับ', 'mag', 'allEnemies', 0.85, 2, 'คลื่นอาฆาตโจมตีเวทหมู่และลด P.ATK/M.ATK -15%', { debuff: { stat: 'atkAll', val: -0.15, turns: 2 } }),
      mkMove('mn_4', 'ป่าช้าคืนเดือนดับ', 'ภูติพราย', 'domain', 'field', 0, 3, 'กางอาณาเขต "ป่าช้าคืนเดือนดับ"', { domain: 'ป่าช้าคืนเดือนดับ' })
    ],
    learnset: [
      mkLearn(10, 'mn_5', 'เงาท่าน้ำ', 'ลี้ลับ', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทและลด SPD ศัตรู -25%', { debuff: { stat: 'spd', val: -0.25, turns: 2 } }),
      mkLearn(21, 'mn_6', 'น้ำตาวิญญาณ', 'ภูติพราย', 'heal', 'self', 0.30, 2, 'ฟื้น HP 30% และเพิ่ม M.ATK +25% (2 เทิร์น)', { buff: { stat: 'matk', val: 0.25, turns: 2 } }),
      mkLearn(34, 'mn_7', 'อ้อมแขนนิรันดร์', 'ลี้ลับ', 'mag', 'enemy', 1.45, 2, 'โจมตีเวทรุนแรงเจาะ RES 25%', { pierce: 0.25 }),
      mkLearn(47, 'mn_8', 'พี่มากขา', 'ภูติพราย', 'mag', 'allEnemies', 1.30, 3, 'เวทหมู่รุนแรง (โอกาสขวัญผวา 45% + ลด SPD -25%)', { status: 'fear', chance: 0.45, debuff: { stat: 'spd', val: -0.25, turns: 2 } })
    ]
  },

  // [11] ตุ๊กตาวูดู
  {
    id: 'voodoo', name: 'ตุ๊กตาวูดู', icon: '🪡', tribes: ['ไสย'],
    stats: { hp: 65, patk: 30, matk: 70, def: 60, res: 70, spd: 45 },
    passive: { id: 'sap_yonklap', name: 'สาปแช่งย้อนกลับ', desc: 'สะท้อนความเสียหาย 22% กลับไปยังผู้โจมตีเสมอ', reflect: 0.22 },
    skills: [
      mkMove('vd_1', 'เข็มทิ่มแทง', 'ไสย', 'mag', 'enemy', 1.05, 0, 'ปักเข็มสร้างความเสียหายเวท'),
      mkMove('vd_2', 'ผูกหุ่นสาป', 'ไสย', 'debuff', 'enemy', 0, 2, 'ลด DEF และ RES ศัตรูเป้าหมาย -25% (3 เทิร์น)', { debuff: { stat: 'defRes', val: -0.25, turns: 3 } }),
      mkMove('vd_3', 'แบ่งปันความเจ็บ', 'ลี้ลับ', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('vd_4', 'เย็บซ่อมร่าง', 'พนไพร', 'heal', 'self', 0.35, 2, 'ฟื้น HP ตนเอง 35%')
    ],
    learnset: [
      mkLearn(5,  'vd_5', 'เข็มอาบพิษ', 'พนไพร', 'mag', 'enemy', 1.10, 1, 'โจมตีเวทพร้อมโอกาสติดพิษ 50% (แก้ทางเดรัจฉาน)', { status: 'poison', chance: 0.50 }),
      mkLearn(13, 'vd_6', 'ด้ายแดงผูกกรรม', 'ไสย', 'debuff', 'allEnemies', 0, 2, 'ลด P.ATK และ M.ATK ศัตรูทั้ง 2 ตัว -25% (2 เทิร์น)', { debuff: { stat: 'atkAll', val: -0.25, turns: 2 } }),
      mkLearn(22, 'vd_7', 'ปักกลางใจ', 'ไสย', 'mag', 'enemy', 1.30, 2, 'โจมตีเวทอัตราคริ +35%', { critBonus: 0.35 }),
      mkLearn(33, 'vd_8', 'หุ่นรับเคราะห์', 'ลี้ลับ', 'buff', 'self', 0, 3, 'เพิ่ม DEF/RES +35% และกันดีบัพ (3 เทิร์น)', { buff: { stat: 'defRes', val: 0.35, turns: 3 }, buff2: { stat: 'immuneDebuff', val: 1, turns: 3 } }),
      mkLearn(44, 'vd_9', 'มนต์ดำสะท้อนกลับ', 'ไสย', 'mag', 'enemy', 1.40, 3, 'แรงขึ้น +40% หากศัตรูติดดีบัพหรือสถานะ', { condDebuffed: 0.40 })
    ]
  },

  // [12] มหิงสาศร
  {
    id: 'kwaithanu', name: 'มหิงสาศร', icon: '🐃', tribes: ['ไสย', 'เดรัจฉาน'],
    stats: { hp: 90, patk: 105, matk: 35, def: 85, res: 55, spd: 50 },
    passive: { id: 'khwit_thaluang', name: 'ขวิดทะลวง', desc: 'ท่าโจมตีกายภาพเดี่ยวเจาะเกราะ (ไม่คิด DEF 20%)', singlePhysPierce: 0.20 },
    skills: [
      mkMove('kw_1', 'อาคมขวิด', 'เดรัจฉาน', 'phys', 'enemy', 1.10, 0, 'พุ่งชนด้วยเขาอาคมอย่างแรง'),
      mkMove('kw_2', 'กระทืบพสุธา', 'พนไพร', 'phys', 'allEnemies', 0.70, 2, 'แรงสั่นสะเทือนใส่ศัตรูทั้งคู่ โอกาสติดสะกดนิ่ง 25%', { status: 'stun', chance: 0.25 }),
      mkMove('kw_3', 'กายทองแดง', 'ไสย', 'buff', 'self', 0, 2, 'เพิ่ม DEF ตนเอง +35% (2 เทิร์น)', { buff: { stat: 'def', val: 0.35, turns: 2 } }),
      mkMove('kw_4', 'ควายธนูคลั่ง', 'ไสย', 'phys', 'enemy', 1.30, 1, 'โจมตีกายภาพเดี่ยวอย่างรุนแรง')
    ],
    learnset: [
      mkLearn(8,  'kw_5', 'เขาทองแดงเสก', 'วิสุทธิ์', 'phys', 'enemy', 1.25, 1, 'โจมตีแก้ทางภูติพราย'),
      mkLearn(18, 'kw_6', 'คำรามสะเทือน', 'เดรัจฉาน', 'debuff', 'allEnemies', 0, 2, 'ลด DEF ศัตรูทั้ง 2 ตัว -25% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.25, turns: 2 } }),
      mkLearn(30, 'kw_7', 'ชนทะลุค่ายกล', 'เดรัจฉาน', 'phys', 'enemy', 1.45, 2, 'โจมตีแรงมากและล้างบัฟศัตรูทั้งหมด', { dispel: true }),
      mkLearn(42, 'kw_8', 'พยุหะควายธนู', 'ไสย', 'phys', 'allEnemies', 1.25, 3, 'พุ่งชนศัตรูทั้ง 2 ตัวอย่างหนักหน่วง')
    ]
  },

  // [13] นางรำอาถรรพ์
  {
    id: 'nangram', name: 'นางรำอาถรรพ์', icon: '💃', tribes: ['ไสย', 'ภูติพราย'],
    stats: { hp: 65, patk: 45, matk: 90, def: 55, res: 80, spd: 85 },
    passive: { id: 'rairam_sap', name: 'ร่ายรำต้องสาป', desc: 'ท่าเวทมีโอกาส 30% ลด RES ศัตรู -20% (2 เทิร์น)', magDebuffChance: 0.30, magDebuff: { stat: 'res', val: -0.20, turns: 2 } },
    skills: [
      mkMove('nr_1', 'สะบัดสไบ', 'ไสย', 'mag', 'enemy', 1.05, 0, 'ฟาดสไบอาคมใส่เป้าหมาย'),
      mkMove('nr_2', 'รำสะกดจิต', 'ลี้ลับ', 'debuff', 'allEnemies', 0, 2, 'ลด M.ATK ศัตรูทั้ง 2 ตัว -25% (2 เทิร์น)', { debuff: { stat: 'matk', val: -0.25, turns: 2 } }),
      mkMove('nr_3', 'ท่ารำปลุกขวัญ', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม M.ATK ให้ทีมทั้ง 2 ตัว +25% (2 เทิร์น)', { buff: { stat: 'matk', val: 0.25, turns: 2 } }),
      mkMove('nr_4', 'ระบำมรณะ', 'ภูติพราย', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัวด้วยมนต์รำ')
    ],
    learnset: [
      mkLearn(7,  'nr_5', 'จีบนิ้วต้องสาป', 'ไสย', 'debuff', 'enemy', 0, 2, 'ลด RES และ SPD ศัตรู -25% (2 เทิร์น)', { debuff: { stat: 'res', val: -0.25, turns: 2 }, debuff2: { stat: 'spd', val: -0.25, turns: 2 } }),
      mkLearn(16, 'nr_6', 'สไบพริ้วไพร', 'พนไพร', 'mag', 'enemy', 1.25, 1, 'โจมตีเวทเร็ว (แก้ทางเดรัจฉาน)'),
      mkLearn(28, 'nr_7', 'ฉิ่งฉาบสะกดขวัญ', 'ลี้ลับ', 'mag', 'allEnemies', 1.05, 2, 'โจมตีเวทหมู่พร้อมลด SPD ศัตรู -20%', { debuff: { stat: 'spd', val: -0.20, turns: 2 } }),
      mkLearn(40, 'nr_8', 'นาฏศิลป์วิญญาณ', 'ภูติพราย', 'mag', 'enemy', 1.45, 3, 'โจมตีเวทรุนแรงพร้อมเพิ่ม SPD ตนเอง +25%', { selfBuff: { stat: 'spd', val: 0.25, turns: 2 } })
    ]
  },

  // [14] แม่มดเฒ่า
  {
    id: 'witch', name: 'แม่มดเฒ่า', icon: '🧙‍♀️', tribes: ['ไสย', 'พนไพร'],
    stats: { hp: 75, patk: 45, matk: 110, def: 60, res: 105, spd: 65 },
    passive: { id: 'mo_yaphit', name: 'หม้อยาพิษ', desc: 'เพิ่มความแรงดาเมจพิษที่ศัตรูได้รับขึ้น +30%', poisonBoost: 0.30 },
    skills: [
      mkMove('wt_1', 'มนต์ดำ', 'ไสย', 'mag', 'enemy', 1.05, 0, 'ยิงเวทย์ดำใส่เป้าหมาย'),
      mkMove('wt_2', 'ปรุงยาพิษ', 'พนไพร', 'debuff', 'allEnemies', 0, 2, 'ศัตรูทั้ง 2 ตัวติดพิษ 2 เทิร์น (80%)', { status: 'poison', chance: 0.80 }),
      mkMove('wt_3', 'ยาต้มฟื้นฟู', 'พนไพร', 'heal', 'ally', 0.35, 2, 'ฟื้น HP 35% ให้เพื่อน 1 ตัว'),
      mkMove('wt_4', 'พายุคำสาป', 'ไสย', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัวด้วยพลังไสย')
    ],
    learnset: [
      mkLearn(8,  'wt_5', 'เถาหนามพิษ', 'พนไพร', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทแก้ทางเดรัจฉาน โอกาสติดพิษ 35%', { status: 'poison', chance: 0.35 }),
      mkLearn(18, 'wt_6', 'ควันหม้ออาคม', 'ลี้ลับ', 'debuff', 'allEnemies', 0, 2, 'ล้างบัฟและลด RES ศัตรูทั้งคู่ -25%', { dispel: true, debuff: { stat: 'res', val: -0.25, turns: 2 } }),
      mkLearn(30, 'wt_7', 'พิษนรกหม้อต้ม', 'ไสย', 'mag', 'enemy', 1.35, 2, 'โจมตีเวทแรงพร้อมติดพิษ 2 เทิร์น (100%)', { status: 'poison', chance: 1.0 }),
      mkLearn(40, 'wt_8', 'ขนมสูตรคุณยาย', 'พนไพร', 'heal', 'allies', 0.35, 3, 'ฟื้น HP 35% และล้างดีบัพ/สถานะทั้งทีม', { cleanse: true }),
      mkLearn(49, 'wt_9', 'คำสาปโบราณ', 'ไสย', 'mag', 'allEnemies', 1.25, 3, 'เวทหมู่รุนแรง (แรงขึ้น +30% ต่อตัวที่ติดพิษ)', { condStatus: 'poison', condBonus: 0.30 })
    ]
  },

  // [15] โพงว่าน
  {
    id: 'phiphong', name: 'โพงว่าน', icon: '🧪', tribes: ['ไสย', 'พนไพร'],
    stats: { hp: 65, patk: 65, matk: 85, def: 50, res: 65, spd: 85 },
    passive: { id: 'fai_phong', name: 'ไฟโพงลวงตา', desc: 'เพิ่มอัตราคริติคอล +18%', critBonus: 0.18 },
    skills: [
      mkMove('ph_1', 'ไฟจมูกโพง', 'ไสย', 'mag', 'enemy', 1.05, 0, 'พ่นไฟอาถรรพ์ใส่เป้าหมาย'),
      mkMove('ph_2', 'น้ำลายอาถรรพ์', 'พนไพร', 'debuff', 'enemy', 0, 1, 'ลด RES ศัตรูเป้าหมาย -25% (2 เทิร์น)', { debuff: { stat: 'res', val: -0.25, turns: 2 } }),
      mkMove('ph_3', 'ซุ่มโจมตี', 'พนไพร', 'phys', 'enemy', 1.15, 0, 'โจมตีกายภาพจุดตายอย่างรวดเร็ว'),
      mkMove('ph_4', 'ล่อลวงยามดึก', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม M.ATK +25% และคริ +20% ตนเอง (2 เทิร์น)', { buff: { stat: 'matk', val: 0.25, turns: 2 }, buff2: { stat: 'crit', val: 0.20, turns: 2 } })
    ],
    learnset: [
      mkLearn(8,  'ph_5', 'แสงลวงเข้าป่า', 'ลี้ลับ', 'mag', 'allEnemies', 0.95, 2, 'โจมตีเวทหมู่และลด P.ATK ศัตรู -20%', { debuff: { stat: 'patk', val: -0.20, turns: 2 } }),
      mkLearn(17, 'ph_6', 'ควันไฟโพง', 'ไสย', 'mag', 'allEnemies', 1.00, 2, 'โจมตีเวทหมู่โอกาสติดไฟไหม้ 35%', { status: 'burn', chance: 0.35 }),
      mkLearn(29, 'ph_7', 'กัดเงาพงไพร', 'พนไพร', 'mag', 'enemy', 1.35, 2, 'โจมตีเวทแรงอัตราคริ +30%', { critBonus: 0.30 }),
      mkLearn(43, 'ph_8', 'เพลิงอาถรรพ์สีเขียว', 'ไสย', 'mag', 'enemy', 1.45, 3, 'ติดไฟไหม้ 100% (หากศัตรูติดพิษอยู่แล้ว ระเบิดแรงขึ้น +40%)', { status: 'burn', chance: 1.0, condStatus: 'poison', condBonus: 0.40 })
    ]
  },

  // [16] นารีสไบเขียว
  {
    id: 'tani', name: 'นารีสไบเขียว', icon: '🌿', tribes: ['พนไพร'],
    stats: { hp: 70, patk: 30, matk: 75, def: 50, res: 80, spd: 65 },
    passive: { id: 'baitong_tani', name: 'ใบตองตานี', desc: 'ท่าฟื้นฟูแรงขึ้น +25% และลดเกจตบะศัตรู -10% เมื่อฮีล', healBoost: 0.25, healDrainTaba: 10 },
    skills: [
      mkMove('tn_1', 'แส้กาบกล้วย', 'พนไพร', 'mag', 'enemy', 0.95, 0, 'ฟาดด้วยใบตองอาคม พร้อมฟื้น HP เพื่อนเลือดน้อยสุด 15%', { lowestAllyHeal: 0.15 }),
      mkMove('tn_2', 'กลิ่นหอมเยียวยา', 'พนไพร', 'heal', 'ally', 0.35, 2, 'ฟื้น HP 35% ให้เพื่อน 1 ตัว + โอกาสทำให้ศัตรูสุ่ม 1 ตัวติดผีอำ 35%', { randEnemyStatus: 'sleep', randChance: 0.35 }),
      mkMove('tn_3', 'ลมรำเพย', 'พนไพร', 'heal', 'allies', 0.25, 2, 'ฟื้น HP 25% ให้ทีมทั้ง 2 ตัว'),
      mkMove('tn_4', 'เถาวัลย์พันธนาการ', 'พนไพร', 'debuff', 'enemy', 0, 1, 'ลด SPD และ DEF ศัตรู -20% (2 เทิร์น)', { debuff: { stat: 'spd', val: -0.20, turns: 2 }, debuff2: { stat: 'def', val: -0.20, turns: 2 } })
    ],
    learnset: [
      mkLearn(5,  'tn_5', 'เสน่ห์ตานี', 'ไสย', 'debuff', 'enemy', 0, 2, 'ลด P.ATK และ M.ATK ศัตรู -25% (2 เทิร์น)', { debuff: { stat: 'atkAll', val: -0.25, turns: 2 } }),
      mkLearn(13, 'tn_6', 'หน่อกล้วยแทง', 'พนไพร', 'mag', 'allEnemies', 0.95, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkLearn(23, 'tn_7', 'มนต์เสน่ห์พราย', 'ไสย', 'mag', 'enemy', 1.35, 2, 'โจมตีเวทรุนแรง (แก้ทางวิสุทธิ์ที่กันพนไพร x0)'),
      mkLearn(34, 'tn_8', 'น้ำค้างใบตอง', 'วิสุทธิ์', 'heal', 'allies', 0.35, 3, 'ฟื้น HP 35% และล้างสถานะทั้งทีม', { cleanse: true }),
      mkLearn(45, 'tn_9', 'พายุใบตองอาถรรพ์', 'พนไพร', 'mag', 'allEnemies', 1.15, 3, 'โจมตีเวทหมู่พร้อมฟื้น HP ทีม 20%', { teamHeal: 0.20 })
    ]
  },

  // [17] เจ้าแม่ตะเคียน
  {
    id: 'takhian', name: 'เจ้าแม่ตะเคียน', icon: '🌳', tribes: ['พนไพร', 'วิสุทธิ์'],
    stats: { hp: 95, patk: 55, matk: 90, def: 80, res: 100, spd: 50 },
    passive: { id: 'mai_mongkhon', name: 'ไม้มงคลศักดิ์สิทธิ์', desc: 'จบเทิร์นฟื้น HP 6% ให้เพื่อนในสนามทั้ง 2 ตัว', teamEndHeal: 0.06 },
    skills: [
      mkMove('tk_1', 'รากไม้ฟาด', 'พนไพร', 'mag', 'enemy', 1.05, 0, 'ใช้รากตะเคียนยักษ์โจมตี'),
      mkMove('tk_2', 'พรเจ้าแม่', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม M.ATK และ RES ทั้งทีม +20% (2 เทิร์น)', { buff: { stat: 'matk', val: 0.20, turns: 2 }, buff2: { stat: 'res', val: 0.20, turns: 2 } }),
      mkMove('tk_3', 'พายุใบไม้', 'พนไพร', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('tk_4', 'อาถรรพ์ไพรพฤกษ์', 'พนไพร', 'domain', 'field', 0, 3, 'กางอาณาเขต "อาถรรพ์ไพรพฤกษ์"', { domain: 'อาถรรพ์ไพรพฤกษ์' })
    ],
    learnset: [
      mkLearn(10, 'tk_5', 'แป้งหอมขอพร', 'วิสุทธิ์', 'heal', 'ally', 0.40, 2, 'ฟื้น HP 40% ให้เพื่อน 1 ตัว'),
      mkLearn(21, 'tk_6', 'สไบเจ็ดสี', 'วิสุทธิ์', 'mag', 'enemy', 1.30, 1, 'โจมตีเวทด้วยแสงมงคล'),
      mkLearn(33, 'tk_7', 'โอบอุ้มไพรสัณฑ์', 'พนไพร', 'buff', 'allies', 0, 3, 'เพิ่ม DEF/RES +30% และกันดีบัพ 2 เทิร์น', { buff: { stat: 'defRes', val: 0.30, turns: 2 }, buff2: { stat: 'immuneDebuff', val: 1, turns: 2 } }),
      mkLearn(46, 'tk_8', 'พิโรธต้นตะเคียน', 'พนไพร', 'mag', 'allEnemies', 1.25, 3, 'เวทหมู่รุนแรง โอกาสติดขวัญผวา 45% ต่อเป้าหมาย', { status: 'fear', chance: 0.45 })
    ]
  },

  // [18] พรายตามคน
  {
    id: 'phitakhon', name: 'พรายตามคน', icon: '🎭', tribes: ['พนไพร', 'ลี้ลับ'],
    stats: { hp: 65, patk: 75, matk: 50, def: 55, res: 55, spd: 90 },
    passive: { id: 'nakak_lalen', name: 'หน้ากากละเล่น', desc: 'มีโอกาส 18% หลบหลีกการโจมตีของศัตรู', dodge: 0.18 },
    skills: [
      mkMove('pt_1', 'ดาบไม้ฟาด', 'พนไพร', 'phys', 'enemy', 1.05, 0, 'ฟาดเป้าหมายอย่างรวดเร็ว'),
      mkMove('pt_2', 'ข่มขวัญ', 'ลี้ลับ', 'debuff', 'enemy', 0, 1, 'ลด DEF ศัตรูเป้าหมาย -25% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.25, turns: 2 } }),
      mkMove('pt_3', 'เสียงกระดิ่ง', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม SPD ให้ทีมทั้ง 2 ตัว +30% (2 เทิร์น)', { buff: { stat: 'spd', val: 0.30, turns: 2 } }),
      mkMove('pt_4', 'ขบวนแห่ป่วน', 'พนไพร', 'phys', 'allEnemies', 0.85, 1, 'โจมตีกายภาพศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(6,  'pt_5', 'หมากกระแหล่ง', 'ลี้ลับ', 'phys', 'enemy', 1.15, 1, 'โจมตีเร็วพร้อมลด P.ATK ศัตรู -20%', { debuff: { stat: 'patk', val: -0.20, turns: 2 } }),
      mkLearn(15, 'pt_6', 'ระบำผีตาโขน', 'ภูติพราย', 'phys', 'allEnemies', 1.00, 2, 'โจมตีกายภาพหมู่ (แก้ทางไสย)'),
      mkLearn(26, 'pt_7', 'สลับหน้ากาก', 'ลี้ลับ', 'buff', 'self', 0, 2, 'ล้างดีบัพตนเองและเพิ่ม P.ATK +35% (2 เทิร์น)', { selfCleanse: true, buff: { stat: 'patk', val: 0.35, turns: 2 } }),
      mkLearn(39, 'pt_8', 'ขบวนบุญหลวง', 'พนไพร', 'phys', 'allEnemies', 1.20, 3, 'โจมตีหมู่รุนแรงและเพิ่ม SPD ทั้งทีม +20%', { teamBuff: { stat: 'spd', val: 0.20, turns: 2 } })
    ]
  },

  // [19] เจียงซือ
  {
    id: 'jiangshi', name: 'เจียงซือ', icon: '🧟', tribes: ['ไสย', 'ลี้ลับ'],
    stats: { hp: 95, patk: 95, matk: 35, def: 95, res: 65, spd: 35 },
    passive: { id: 'sop_khaeng', name: 'ศพแข็งกระด้าง', desc: 'ลดความเสียหายจากท่าโจมตีเดี่ยวลง 15%', singleRed: 0.15 },
    skills: [
      mkMove('js_1', 'กรงเล็บศพดิบ', 'ไสย', 'phys', 'enemy', 1.05, 0, 'แทงกรงเล็บอาคมใส่เป้าหมาย'),
      mkMove('js_2', 'กระโดดทับ', 'พนไพร', 'phys', 'enemy', 1.20, 1, 'พุ่งกระแทกอย่างหนักหน่วง'),
      mkMove('js_3', 'ร่างเหล็กไหล', 'ไสย', 'buff', 'self', 0, 2, 'เพิ่ม DEF ตนเอง +35% (2 เทิร์น)', { buff: { stat: 'def', val: 0.35, turns: 2 } }),
      mkMove('js_4', 'ไอศพคลุ้ง', 'ภูติพราย', 'debuff', 'allEnemies', 0, 2, 'ลด P.ATK ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'patk', val: -0.20, turns: 2 } })
    ],
    learnset: [
      mkLearn(8,  'js_5', 'ยันต์หน้าผากหลุด', 'ไสย', 'buff', 'self', 0, 3, 'เพิ่ม DEF +40% และ P.ATK +25% แลกลด SPD -25% (3 เทิร์น)', { buff: { stat: 'def', val: 0.40, turns: 3 }, buff2: { stat: 'patk', val: 0.25, turns: 3 }, selfDebuff: { stat: 'spd', val: -0.25, turns: 3 } }),
      mkLearn(18, 'js_6', 'กัดดูดปราณ', 'ภูติพราย', 'phys', 'enemy', 1.20, 2, 'โจมตีกายภาพพร้อมฟื้น HP 20%', { selfHeal: 0.20 }),
      mkLearn(30, 'js_7', 'พิษซากศพ', 'พนไพร', 'phys', 'allEnemies', 1.05, 2, 'โจมตีหมู่พร้อมโอกาสติดพิษ 45%', { status: 'poison', chance: 0.45 }),
      mkLearn(43, 'js_8', 'กระโจนบดขยี้', 'ลี้ลับ', 'phys', 'enemy', 1.40, 3, 'โจมตีเดี่ยวรุนแรงมาก (คิดดาเมจเพิ่มจากค่า DEF)', { scaleStat: 'def' })
    ]
  },

  // [20] ผู้พิทักษ์ดินเหนียว
  {
    id: 'golem', name: 'ผู้พิทักษ์ดินเหนียว', icon: '🗿', tribes: ['พนไพร', 'วิสุทธิ์'],
    stats: { hp: 105, patk: 85, matk: 45, def: 105, res: 75, spd: 25 },
    passive: { id: 'kroh_sila', name: 'เกราะศิลา', desc: 'เริ่มฉากต่อสู้พร้อมโล่ป้องกัน 15% ของ Max HP', startShield: 0.15 },
    skills: [
      mkMove('gl_1', 'กำปั้นดินยักษ์', 'พนไพร', 'phys', 'enemy', 1.10, 0, 'ทุบเป้าหมายอย่างหนัก'),
      mkMove('gl_2', 'แผ่นดินไหว', 'พนไพร', 'phys', 'allEnemies', 0.85, 1, 'โจมตีกายภาพศัตรูทั้ง 2 ตัว'),
      mkMove('gl_3', 'ผนึกดินเหนียว', 'ไสย', 'buff', 'self', 0, 3, 'เพิ่ม DEF +35% และยั่วยุศัตรู (2 เทิร์น)', { buff: { stat: 'def', val: 0.35, turns: 2 }, taunt: 2 }),
      mkMove('gl_4', 'ปั้นร่างใหม่', 'พนไพร', 'heal', 'self', 0.35, 2, 'ฟื้น HP ตนเอง 35%')
    ],
    learnset: [
      mkLearn(10, 'gl_5', 'อักขระจารึก', 'ไสย', 'phys', 'enemy', 1.25, 1, 'โจมตีกายภาพอาคม (แก้ทางวิสุทธิ์)'),
      mkLearn(20, 'gl_6', 'กำแพงปฐพี', 'พนไพร', 'buff', 'allies', 0, 3, 'เพิ่ม DEF ทั้งทีม +30% (3 เทิร์น)', { buff: { stat: 'def', val: 0.30, turns: 3 } }),
      mkLearn(32, 'gl_7', 'ถล่มพสุธา', 'พนไพร', 'phys', 'allEnemies', 1.10, 2, 'โจมตีหมู่รุนแรงพร้อมลด SPD ศัตรู -20%', { debuff: { stat: 'spd', val: -0.20, turns: 2 } }),
      mkLearn(45, 'gl_8', 'มหาศิลาทับร่าง', 'ไสย', 'phys', 'enemy', 1.45, 3, 'โจมตีรุนแรงมาก (คิดดาเมจเพิ่มจากค่า DEF)', { scaleStat: 'def' })
    ]
  },

  // [21] พยัคฆ์จำแลง
  {
    id: 'saming', name: 'พยัคฆ์จำแลง', icon: '🐯', tribes: ['เดรัจฉาน', 'ไสย'],
    stats: { hp: 75, patk: 100, matk: 60, def: 60, res: 60, spd: 85 },
    passive: { id: 'nakla', name: 'สัญชาตญาณนักล่า', desc: 'โจมตีศัตรูที่ HP ต่ำกว่า 50% แรงขึ้น +20%', lowHpTarget: 0.50, lowHpBonus: 0.20 },
    skills: [
      mkMove('sm_1', 'ตะปบกรงเล็บ', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 0, 'ตะปบเป้าหมายอย่างรวดเร็ว'),
      mkMove('sm_2', 'เสียงคำราม', 'เดรัจฉาน', 'debuff', 'allEnemies', 0, 2, 'ลด DEF ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.20, turns: 2 } }),
      mkMove('sm_3', 'แปลงร่างลวง', 'ไสย', 'buff', 'self', 0, 2, 'เพิ่ม P.ATK ตนเอง +30% (2 เทิร์น)', { buff: { stat: 'patk', val: 0.30, turns: 2 } }),
      mkMove('sm_4', 'ขย้ำคอหอย', 'เดรัจฉาน', 'phys', 'enemy', 1.40, 2, 'โจมตีกายภาพรุนแรง (ลด DEF ตนเอง -10% 2 เทิร์น)', { selfDebuff: { stat: 'def', val: -0.10, turns: 2 } })
    ],
    learnset: [
      mkLearn(6,  'sm_5', 'มนต์สะกดพราน', 'ไสย', 'debuff', 'enemy', 0, 2, 'ลด P.ATK และ SPD ศัตรู -20% (2 เทิร์น)', { debuff: { stat: 'patk', val: -0.20, turns: 2 }, debuff2: { stat: 'spd', val: -0.20, turns: 2 } }),
      mkLearn(15, 'sm_6', 'กงเล็บอาคม', 'วิสุทธิ์', 'phys', 'enemy', 1.25, 1, 'โจมตีแก้ทางภูติพราย (กัน x0)'),
      mkLearn(26, 'sm_7', 'พุ่งล่ากลางไพร', 'พนไพร', 'phys', 'enemy', 1.30, 2, 'โจมตีเร็วอัตราคริ +25%', { critBonus: 0.25 }),
      mkLearn(38, 'sm_8', 'ฉีกร่างสมิง', 'เดรัจฉาน', 'phys', 'enemy', 1.40, 3, 'แรงขึ้น +40% เมื่อศัตรู HP ต่ำกว่า 50% พร้อมฟื้น HP 25%', { lowHpTarget: 0.50, lowHpBonus: 0.40, selfHeal: 0.25 }),
      mkLearn(48, 'sm_9', 'คำรามสะเทือนพงไพร', 'ไสย', 'mag', 'allEnemies', 1.20, 3, 'โจมตีเวทหมู่พร้อมลด DEF ทั้งคู่ -25%', { debuff: { stat: 'def', val: -0.25, turns: 2 } })
    ]
  },

  // [22] คลั่งจันทรา
  {
    id: 'werewolf', name: 'คลั่งจันทรา', icon: '🐺', tribes: ['เดรัจฉาน'],
    stats: { hp: 80, patk: 105, matk: 40, def: 65, res: 55, spd: 85 },
    passive: { id: 'jan_temduang', name: 'จันทร์เต็มดวง', desc: 'เพิ่มอัตราคริ +15% และเมื่อตีติดคริ ฟื้น HP 12%', critBonus: 0.15, onCritHeal: 0.12 },
    skills: [
      mkMove('ww_1', 'ข่วนคลั่ง', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 1, 'ข่วนเป้าหมาย โอกาสติดขวัญผวา 35%', { status: 'fear', chance: 0.35 }),
      mkMove('ww_2', 'หอนรับจันทร์', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม P.ATK +20% และคริ +25% (3 เทิร์น)', { buff: { stat: 'patk', val: 0.20, turns: 3 }, buff2: { stat: 'crit', val: 0.25, turns: 3 } }),
      mkMove('ww_3', 'พุ่งกระโจน', 'เดรัจฉาน', 'phys', 'enemy', 1.25, 0, 'โจมตีกายภาพเดี่ยวอย่างแรง'),
      mkMove('ww_4', 'ฝูงล่าเนื้อ', 'เดรัจฉาน', 'phys', 'allEnemies', 0.85, 1, 'โจมตีกายภาพศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(7,  'ww_5', 'เขี้ยวอาบจันทร์', 'วิสุทธิ์', 'phys', 'enemy', 1.25, 1, 'โจมตีแก้ทางภูติพราย'),
      mkLearn(16, 'ww_6', 'ขู่คำราม', 'เดรัจฉาน', 'debuff', 'enemy', 0, 2, 'ลด DEF ศัตรู -30% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.30, turns: 2 } }),
      mkLearn(28, 'ww_7', 'ฉีกกระชากต่อเนื่อง', 'เดรัจฉาน', 'phys', 'enemy', 1.35, 2, 'โจมตีแรงอัตราคริ +30%', { critBonus: 0.30 }),
      mkLearn(42, 'ww_8', 'จันทร์สีเลือด', 'ลี้ลับ', 'phys', 'allEnemies', 1.25, 3, 'โจมตีหมู่รุนแรงพร้อมเติมเกจตบะ +25%', { selfTaba: 25 })
    ]
  },

  // [23] จิ้งจอกเก้าหาง
  {
    id: 'kitsune', name: 'จิ้งจอกเก้าหาง', icon: '🦊', tribes: ['เดรัจฉาน', 'ลี้ลับ'],
    stats: { hp: 70, patk: 55, matk: 110, def: 55, res: 95, spd: 95 },
    passive: { id: 'maya_9hang', name: 'มายาเก้าหาง', desc: 'ท่าเวทมีโอกาส 20% ทำให้ศัตรูติดไฟไหม้ (2 เทิร์น)', magStatus: 'burn', magStatusChance: 0.20 },
    skills: [
      mkMove('kt_1', 'เพลิงจิ้งจอก', 'ลี้ลับ', 'mag', 'enemy', 1.10, 0, 'ยิงลูกไฟวิญญาณใส่เป้าหมาย'),
      mkMove('kt_2', 'เสน่ห์ลวงใจ', 'ไสย', 'debuff', 'enemy', 0, 2, 'ลด P.ATK และ RES ศัตรู -20% (2 เทิร์น)', { debuff: { stat: 'patk', val: -0.20, turns: 2 }, debuff2: { stat: 'res', val: -0.20, turns: 2 } }),
      mkMove('kt_3', 'เก้าหางสะบัด', 'เดรัจฉาน', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัวด้วยไฟมายา'),
      mkMove('kt_4', 'หมอกมายา', 'ลี้ลับ', 'domain', 'field', 0, 3, 'กางอาณาเขต "หมอกมายา"', { domain: 'หมอกมายา' })
    ],
    learnset: [
      mkLearn(10, 'kt_5', 'ลูกแก้ววิญญาณ', 'วิสุทธิ์', 'mag', 'enemy', 1.25, 1, 'โจมตีเวทแก้ทางภูติพราย'),
      mkLearn(22, 'kt_6', 'ภาพลวงตาเก้าเงา', 'ลี้ลับ', 'buff', 'self', 0, 3, 'เพิ่ม SPD และคริ +25% (3 เทิร์น)', { buff: { stat: 'spd', val: 0.25, turns: 3 }, buff2: { stat: 'crit', val: 0.25, turns: 3 } }),
      mkLearn(35, 'kt_7', 'อัคคีเก้าหาง', 'ลี้ลับ', 'mag', 'allEnemies', 1.15, 3, 'โจมตีเวทหมู่รุนแรงและติดไฟไหม้ (65%)', { status: 'burn', chance: 0.65 }),
      mkLearn(48, 'kt_8', 'มายากลืนวิญญาณ', 'เดรัจฉาน', 'mag', 'enemy', 1.45, 3, 'แรงขึ้น +35% หากศัตรูติดไฟไหม้หรือดีบัพ', { condDebuffed: 0.35 })
    ]
  },

  // [24] สุบรรณราช
  {
    id: 'garuda', name: 'สุบรรณราช', icon: '🦅', tribes: ['เดรัจฉาน', 'วิสุทธิ์'],
    stats: { hp: 70, patk: 105, matk: 75, def: 65, res: 70, spd: 100 },
    passive: { id: 'pik_weha', name: 'ปีกเวหาสุบรรณ', desc: 'ตีจำพรรค์ เดรัจฉาน แรงขึ้น +15% และ SPD +10% ใน 2 เทิร์นแรก', dmgVsTribe: ['เดรัจฉาน'], dmgVsTribeVal: 0.15, earlySpd: 0.10, earlyTurns: 2 },
    skills: [
      mkMove('gr_1', 'กรงเล็บครุฑ', 'เดรัจฉาน', 'phys', 'enemy', 1.10, 0, 'โฉบโจมตีอย่างรุนแรง'),
      mkMove('gr_2', 'พายุปีกสุบรรณ', 'เดรัจฉาน', 'phys', 'allEnemies', 0.85, 2, 'พัดพายุใส่ศัตรูทั้ง 2 ตัว โอกาสลด SPD -20% (35%)', { debuff: { stat: 'spd', val: -0.20, turns: 2 }, debuffChance: 0.35 }),
      mkMove('gr_3', 'อำนาจครุฑา', 'วิสุทธิ์', 'buff', 'ally', 0, 2, 'เพิ่มอัตราคริและ SPD +15% ให้เพื่อน 1 ตัว (2 เทิร์น)', { buff: { stat: 'crit', val: 0.15, turns: 2 }, buff2: { stat: 'spd', val: 0.15, turns: 2 } }),
      mkMove('gr_4', 'ดิ่งฟ้าพิฆาต', 'เดรัจฉาน', 'phys', 'enemy', 1.30, 2, 'พุ่งโฉบโจมตีเดี่ยวอย่างรุนแรง อัตราคริ +35%', { critBonus: 0.35 })
    ],
    learnset: [
      mkLearn(12, 'gr_5', 'แสงสุริยัน', 'วิสุทธิ์', 'mag', 'allEnemies', 1.05, 2, 'ปล่อยแสงศักดิ์สิทธิ์โจมตีศัตรูทั้ง 2 ตัว'),
      mkLearn(24, 'gr_6', 'สลัดขนเพลิง', 'วิสุทธิ์', 'phys', 'enemy', 1.30, 2, 'โจมตีพร้อมโอกาสติดไฟไหม้ 40%', { status: 'burn', chance: 0.40 }),
      mkLearn(37, 'gr_7', 'ปักษาไร้พ่าย', 'เดรัจฉาน', 'buff', 'self', 0, 3, 'ล้างดีบัพและเพิ่ม P.ATK/คริ/SPD +25% (3 เทิร์น)', { selfCleanse: true, buff: { stat: 'patk', val: 0.25, turns: 3 }, buff2: { stat: 'spd', val: 0.25, turns: 3 }, buff3: { stat: 'crit', val: 0.25, turns: 3 } }),
      mkLearn(50, 'gr_8', 'สุบรรณทลายเมฆา', 'วิสุทธิ์', 'phys', 'enemy', 1.55, 3, 'โจมตีกายภาพรุนแรงมาก เจาะ DEF 25%', { pierce: 0.25 })
    ]
  },

  // [25] เขี้ยวโลหิต
  {
    id: 'vampire', name: 'เขี้ยวโลหิต', icon: '🧛', tribes: ['เดรัจฉาน', 'ภูติพราย'],
    stats: { hp: 80, patk: 85, matk: 90, def: 65, res: 75, spd: 80 },
    passive: { id: 'krahai_lohit', name: 'กระหายโลหิต', desc: 'ดูดเลือด 18% จากดาเมจ (หากโดนท่าธาตุวิสุทธิ์ จะดูดเลือดไม่ได้ในเทิร์นถัดไป)', lifesteal: 0.18, weakToSacred: true },
    skills: [
      mkMove('vp_1', 'เขี้ยวดูดเลือด', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 0, 'กัดเป้าหมายและดูดเลือดเพิ่ม +10%', { lifesteal: 0.10 }),
      mkMove('vp_2', 'ฝูงค้างคาว', 'เดรัจฉาน', 'mag', 'allEnemies', 0.85, 1, 'ปล่อยค้างคาวโจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('vp_3', 'สะกดสายตา', 'ลี้ลับ', 'debuff', 'enemy', 0, 2, 'ลด RES เป้าหมาย -30% (2 เทิร์น)', { debuff: { stat: 'res', val: -0.30, turns: 2 } }),
      mkMove('vp_4', 'พลังรัตติกาล', 'ภูติพราย', 'buff', 'self', 0, 2, 'เพิ่ม P.ATK และ M.ATK ตนเอง +20% (2 เทิร์น)', { buff: { stat: 'atkAll', val: 0.20, turns: 2 } })
    ],
    learnset: [
      mkLearn(9,  'vp_5', 'มนต์โลหิต', 'ไสย', 'mag', 'enemy', 1.25, 1, 'โจมตีเวทแก้ทางวิสุทธิ์'),
      mkLearn(20, 'vp_6', 'ม่านหมอกค้างคาว', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม RES และ SPD +25% (3 เทิร์น)', { buff: { stat: 'res', val: 0.25, turns: 3 }, buff2: { stat: 'spd', val: 0.25, turns: 3 } }),
      mkLearn(33, 'vp_7', 'สูบโลหิตหมู่', 'ภูติพราย', 'mag', 'allEnemies', 1.05, 3, 'โจมตีเวทหมู่พร้อมดูดเลือดเพิ่ม +20%', { lifesteal: 0.20 }),
      mkLearn(46, 'vp_8', 'จันทราสีชาด', 'ภูติพราย', 'mag', 'enemy', 1.45, 3, 'เวทรุนแรงการันตีคริ 100% + ฟื้น HP 25% แต่ตนเองติดสะกดนิ่ง 1 เทิร์น', { guaranteedCrit: true, selfHeal: 0.25, selfStun: 1 })
    ]
  },

  // [26] ยูเรย์
  {
    id: 'yurei', name: 'ยูเรย์', icon: '❄️', tribes: ['ลี้ลับ', 'ภูติพราย'],
    stats: { hp: 70, patk: 40, matk: 85, def: 55, res: 80, spd: 75 },
    passive: { id: 'aiyen_winyan', name: 'ไอเย็นวิญญาณ', desc: 'ท่าเวทมีโอกาส 30% ลด SPD ศัตรู -20% (2 เทิร์น)', magDebuffChance: 0.30, magDebuff: { stat: 'spd', val: -0.20, turns: 2 } },
    skills: [
      mkMove('yr_1', 'สัมผัสเยือกเย็น', 'ลี้ลับ', 'mag', 'enemy', 1.05, 1, 'โจมตีเวทไอเย็น โอกาสลด SPD -25% (45%)', { debuff: { stat: 'spd', val: -0.25, turns: 2 }, debuffChance: 0.45 }),
      mkMove('yr_2', 'หนาวเหน็บ', 'ลี้ลับ', 'debuff', 'allEnemies', 0, 2, 'ลด RES ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'res', val: -0.20, turns: 2 } }),
      mkMove('yr_3', 'เสียงสะอื้น', 'ภูติพราย', 'mag', 'allEnemies', 0.85, 2, 'โจมตีเวทหมู่ โอกาสติดขวัญผวา 20%', { status: 'fear', chance: 0.20 }),
      mkMove('yr_4', 'ล่องลอย', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม RES และ SPD ตนเอง +25% (2 เทิร์น)', { buff: { stat: 'res', val: 0.25, turns: 2 }, buff2: { stat: 'spd', val: 0.25, turns: 2 } })
    ],
    learnset: [
      mkLearn(6,  'yr_5', 'หยาดน้ำแข็ง', 'พนไพร', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทเร็วแก้ทางเดรัจฉาน โอกาสลด SPD -20% (35%)', { debuff: { stat: 'spd', val: -0.20, turns: 2 }, debuffChance: 0.35 }),
      mkLearn(15, 'yr_6', 'วิญญาณติดตัว', 'ภูติพราย', 'debuff', 'enemy', 0, 2, 'ลด M.ATK และ SPD ศัตรู -25% (2 เทิร์น)', { debuff: { stat: 'matk', val: -0.25, turns: 2 }, debuff2: { stat: 'spd', val: -0.25, turns: 2 } }),
      mkLearn(27, 'yr_7', 'พายุหิมะอาฆาต', 'ลี้ลับ', 'mag', 'allEnemies', 1.05, 2, 'เวทหมู่ลด SPD -25% ทั้งคู่ + โอกาสขวัญผวา 25%', { debuff: { stat: 'spd', val: -0.25, turns: 2 }, status: 'fear', chance: 0.25 }),
      mkLearn(40, 'yr_8', 'แช่แข็งดวงจิต', 'ภูติพราย', 'mag', 'enemy', 1.40, 3, 'แรงขึ้น +35% หากศัตรูโดนลด SPD อยู่', { condSpdDown: 0.35 })
    ]
  },

  // [27] นางหวีด
  {
    id: 'banshee', name: 'นางหวีด', icon: '🗣️', tribes: ['ลี้ลับ'],
    stats: { hp: 65, patk: 40, matk: 105, def: 50, res: 85, spd: 85 },
    passive: { id: 'siang_kritrong', name: 'เสียงกรีดร้องมรณะ', desc: 'ท่าโจมตีเวทหมู่แรงขึ้น +18%', aoeMagBoost: 0.18 },
    skills: [
      mkMove('bn_1', 'คลื่นเสียงแหลม', 'ลี้ลับ', 'mag', 'enemy', 1.05, 0, 'โจมตีเวท โอกาสติดขวัญผวา 20%', { status: 'fear', chance: 0.20 }),
      mkMove('bn_2', 'กรีดร้องลางร้าย', 'ลี้ลับ', 'mag', 'allEnemies', 0.90, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัวอย่างแรง'),
      mkMove('bn_3', 'ลางมรณะ', 'ภูติพราย', 'debuff', 'enemy', 0, 1, 'ลด RES เป้าหมาย -25% (2 เทิร์น)', { debuff: { stat: 'res', val: -0.25, turns: 2 } }),
      mkMove('bn_4', 'หมอกมายา', 'ลี้ลับ', 'domain', 'field', 0, 3, 'กางอาณาเขต "หมอกมายา"', { domain: 'หมอกมายา' })
    ],
    learnset: [
      mkLearn(8,  'bn_5', 'เสียงเพรียกผีพราย', 'ภูติพราย', 'mag', 'allEnemies', 1.00, 2, 'โจมตีเวทหมู่ (แก้ทางไสยที่กันลี้ลับ x0)'),
      mkLearn(18, 'bn_6', 'สะท้อนโสต', 'ลี้ลับ', 'debuff', 'allEnemies', 0, 2, 'ล้างบัฟทั้งหมดของศัตรูทั้ง 2 ตัว', { dispel: true }),
      mkLearn(30, 'bn_7', 'เพลงเศร้าทำลายขวัญ', 'ภูติพราย', 'mag', 'enemy', 1.35, 2, 'โจมตีเวทแรงและลด M.ATK ศัตรู -25%', { debuff: { stat: 'matk', val: -0.25, turns: 2 } }),
      mkLearn(44, 'bn_8', 'กรีดร้องทลายภพ', 'ลี้ลับ', 'mag', 'allEnemies', 1.25, 3, 'เวทหมู่รุนแรงมาก โอกาสติดขวัญผวา 35%', { status: 'fear', chance: 0.35 })
    ]
  },

  // [28] มารกรีดสำรับ
  {
    id: 'tarot', name: 'มารกรีดสำรับ', icon: '🃏', tribes: ['ลี้ลับ', 'วิสุทธิ์'],
    stats: { hp: 80, patk: 50, matk: 100, def: 65, res: 95, spd: 75 },
    passive: { id: 'phai_chata', name: 'ไพ่ชะตากรรม', desc: 'เพิ่มอัตราคริติคอลให้ทีมในสนามทั้ง 2 ตัว +12%', teamCrit: 0.12 },
    skills: [
      mkMove('tr_1', 'ซัดไพ่คม', 'ลี้ลับ', 'mag', 'enemy', 1.05, 0, 'ปาไพ่ทาโรต์ใส่เป้าหมาย'),
      mkMove('tr_2', 'ไพ่เดอะสตาร์', 'วิสุทธิ์', 'heal', 'allies', 0.25, 2, 'ฟื้น HP 25% ให้ทีมทั้ง 2 ตัว'),
      mkMove('tr_3', 'ไพ่เดอะทาวเวอร์', 'ลี้ลับ', 'mag', 'allEnemies', 0.90, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัวอย่างแรง'),
      mkMove('tr_4', 'มิติไพ่ชะตา', 'ลี้ลับ', 'domain', 'field', 0, 3, 'กางอาณาเขต "มิติไพ่ชะตา"', { domain: 'มิติไพ่ชะตา' })
    ],
    learnset: [
      mkLearn(9,  'tr_5', 'ไพ่เดอะซัน', 'วิสุทธิ์', 'mag', 'enemy', 1.25, 1, 'โจมตีเวทแสงบริสุทธิ์ โอกาสติดไฟไหม้ 30%', { status: 'burn', chance: 0.30 }),
      mkLearn(19, 'tr_6', 'ไพ่เดอะมูน', 'ไสย', 'debuff', 'allEnemies', 0, 2, 'ลด SPD และ RES ศัตรูทั้งคู่ -20% (2 เทิร์น)', { debuff: { stat: 'spd', val: -0.20, turns: 2 }, debuff2: { stat: 'res', val: -0.20, turns: 2 } }),
      mkLearn(31, 'tr_7', 'ไพ่เดอะเดธ', 'ภูติพราย', 'mag', 'enemy', 1.35, 2, 'โจมตีเวทอัตราคริ +35%', { critBonus: 0.35 }),
      mkLearn(41, 'tr_8', 'ไพ่เดอะเวิลด์', 'วิสุทธิ์', 'buff', 'allies', 0, 3, 'เพิ่ม M.ATK/DEF/RES/SPD +20% ทั้งทีม (2 เทิร์น)', { buff: { stat: 'matk', val: 0.20, turns: 2 }, buff2: { stat: 'defRes', val: 0.20, turns: 2 }, buff3: { stat: 'spd', val: 0.20, turns: 2 } }),
      mkLearn(50, 'tr_9', 'พิพากษาชะตาฟ้า', 'ลี้ลับ', 'mag', 'allEnemies', 1.25, 3, 'เวทหมู่รุนแรงมาก (อัตราคริ +30%)', { critBonus: 0.30 })
    ]
  },

  // [29] ภูตไร้พักตร์
  {
    id: 'faceless', name: 'ภูตไร้พักตร์', icon: '👤', tribes: ['ลี้ลับ'],
    stats: { hp: 75, patk: 60, matk: 65, def: 60, res: 70, spd: 70 },
    passive: { id: 'ngao_raitua', name: 'เงาไร้ตัวตน', desc: 'ป้องกันดีบัพและสถานะผิดปกติได้ 55%', debuffResist: 0.55 },
    skills: [
      mkMove('fc_1', 'เงาพุ่งชน', 'ลี้ลับ', 'phys', 'enemy', 1.05, 0, 'โจมตีกายภาพด้วยร่างเงา'),
      mkMove('fc_2', 'ลบเลือนตัวตน', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม DEF และ RES ตนเอง +30% (3 เทิร์น)', { buff: { stat: 'defRes', val: 0.30, turns: 3 } }),
      mkMove('fc_3', 'หวาดผวา', 'ภูติพราย', 'debuff', 'enemy', 0, 1, 'ลด P.ATK ศัตรูเป้าหมาย -25% (2 เทิร์น)', { debuff: { stat: 'patk', val: -0.25, turns: 2 } }),
      mkMove('fc_4', 'กลืนเงา', 'ลี้ลับ', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(6,  'fc_5', 'เลียนแบบอาคม', 'ภูติพราย', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทแก้ทางไสย'),
      mkLearn(17, 'fc_6', 'ใบหน้าว่างเปล่า', 'ลี้ลับ', 'heal', 'self', 0.35, 2, 'ฟื้น HP 35% และล้างดีบัพ/สถานะตนเอง', { selfCleanse: true }),
      mkLearn(28, 'fc_7', 'หลอนประสาท', 'ภูติพราย', 'debuff', 'allEnemies', 0, 3, 'ลด DEF/RES ศัตรูทั้งคู่ -25% และโอกาสติดต้องสาป 65%', { debuff: { stat: 'defRes', val: -0.25, turns: 2 }, status: 'curse', chance: 0.65 }),
      mkLearn(41, 'fc_8', 'ลบตัวตน', 'ลี้ลับ', 'mag', 'enemy', 1.40, 3, 'โจมตีเวทรุนแรงเจาะ RES 30% + เพิ่ม M.ATK ตนเอง +20%', { pierce: 0.30, selfBuff: { stat: 'matk', val: 0.20, turns: 2 } })
    ]
  },

  // [30] อนธมาร
  {
    id: 'shadowdemon', name: 'อนธมาร', icon: '😈', tribes: ['ลี้ลับ', 'ไสย'],
    stats: { hp: 80, patk: 95, matk: 95, def: 65, res: 75, spd: 85 },
    passive: { id: 'kluen_khwammued', name: 'กลืนกินความมืด', desc: 'โจมตีศัตรูที่ติดดีบัพหรือสถานะแรงขึ้น +20%', dmgVsDebuffed: 0.20 },
    skills: [
      mkMove('sd_1', 'ดาบความมืด', 'ลี้ลับ', 'phys', 'enemy', 1.10, 0, 'ฟันเป้าหมายอย่างรุนแรง'),
      mkMove('sd_2', 'พันธนาการเงา', 'ไสย', 'debuff', 'allEnemies', 0, 2, 'ลด DEF และ RES ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'defRes', val: -0.20, turns: 2 } }),
      mkMove('sd_3', 'คลื่นอนธการ', 'ลี้ลับ', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('sd_4', 'กลืนกินมิติ', 'ไสย', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทเดี่ยวด้วยพลังมืด')
    ],
    learnset: [
      mkLearn(11, 'sd_5', 'เงาพิษ', 'พนไพร', 'phys', 'enemy', 1.20, 2, 'โจมตีกายภาพพร้อมโอกาสติดพิษ 50%', { status: 'poison', chance: 0.50 }),
      mkLearn(23, 'sd_6', 'จักรวรรดิเงา', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม P.ATK และ M.ATK +25% (2 เทิร์น)', { buff: { stat: 'atkAll', val: 0.25, turns: 2 } }),
      mkLearn(36, 'sd_7', 'ปลดผนึกอนธการ', 'ไสย', 'mag', 'allEnemies', 1.15, 3, 'เวทหมู่รุนแรงและล้างบัฟศัตรูทั้งหมด', { dispel: true }),
      mkLearn(48, 'sd_8', 'ฟันผ่ามิติ', 'ลี้ลับ', 'phys', 'enemy', 1.45, 3, 'กายภาพรุนแรงมาก (+30% หากศัตรูติดดีบัพ)', { condDebuffed: 0.30 })
    ]
  },

  // [31] นารีเรียกทรัพย์
  {
    id: 'nangkwak', name: 'นารีเรียกทรัพย์', icon: '🙏', tribes: ['วิสุทธิ์'],
    stats: { hp: 65, patk: 25, matk: 55, def: 55, res: 70, spd: 50 },
    passive: { id: 'riak_sap', name: 'เรียกทรัพย์', desc: 'จบศึกได้เงินปากผี +25% และเพิ่ม DEF/RES ให้เพื่อนอีกตัว +15%', goldBonus: 0.25, allyDefRes: 0.15 },
    skills: [
      mkMove('nk_1', 'กวักเรียกโชค', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม P.ATK และ M.ATK ทั้งทีม +25% (3 เทิร์น)', { buff: { stat: 'atkAll', val: 0.25, turns: 3 } }),
      mkMove('nk_2', 'พลังเมตตา', 'วิสุทธิ์', 'mag', 'enemy', 1.00, 0, 'โจมตีเวทด้วยแสงบริสุทธิ์'),
      mkMove('nk_3', 'ปันสุข', 'วิสุทธิ์', 'heal', 'ally', 0.40, 2, 'ฟื้น HP 40% ให้เพื่อน 1 ตัว'),
      mkMove('nk_4', 'บารมีค้าขาย', 'วิสุทธิ์', 'mag', 'allEnemies', 0.80, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(5,  'nk_5', 'โปรยเหรียญอาคม', 'เดรัจฉาน', 'phys', 'enemy', 1.15, 0, 'โจมตีแก้ทางลี้ลับ (กัน x0)'),
      mkLearn(12, 'nk_6', 'เมตตามหานิยม', 'วิสุทธิ์', 'debuff', 'allEnemies', 0, 2, 'ลด P.ATK และ M.ATK ศัตรูทั้งคู่ -25% (3 เทิร์น)', { debuff: { stat: 'atkAll', val: -0.25, turns: 3 } }),
      mkLearn(22, 'nk_7', 'พรโภคทรัพย์', 'วิสุทธิ์', 'heal', 'allies', 0.35, 3, 'ฟื้น HP 35% และเติมเกจตบะ +25% ทั้งทีม', { teamTaba: 25 }),
      mkLearn(35, 'nk_8', 'กวักเงินกวักทอง', 'เดรัจฉาน', 'mag', 'allEnemies', 1.10, 2, 'โจมตีเวทหมู่พร้อมรับเงินปากผีเพิ่ม +15', { bonusGold: 15 })
    ]
  },

  // [32] ปักษีอัปสร
  {
    id: 'kinnaree', name: 'ปักษีอัปสร', icon: '🦢', tribes: ['วิสุทธิ์', 'พนไพร'],
    stats: { hp: 75, patk: 55, matk: 85, def: 55, res: 80, spd: 90 },
    passive: { id: 'rabam_yiaoya', name: 'ระบำเยียวยา', desc: 'จบเทิร์นฟื้น HP 7% ให้เพื่อนในสนามที่เลือดน้อยสุด', endHealLowest: 0.07 },
    skills: [
      mkMove('kn_1', 'ปีกหิมาพานต์', 'พนไพร', 'mag', 'enemy', 1.05, 0, 'โจมตีเวทเป้าหมายอย่างสง่างาม'),
      mkMove('kn_2', 'รำอวยพร', 'วิสุทธิ์', 'heal', 'allies', 0.30, 2, 'ฟื้น HP 30% ให้ทีมทั้ง 2 ตัว'),
      mkMove('kn_3', 'เสียงสวรรค์', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม SPD และ RES ทั้งทีม +25% (2 เทิร์น)', { buff: { stat: 'spd', val: 0.25, turns: 2 }, buff2: { stat: 'res', val: 0.25, turns: 2 } }),
      mkMove('kn_4', 'ขนนกแสง', 'วิสุทธิ์', 'mag', 'allEnemies', 0.85, 1, 'โปรยขนนกโจมตีเวทศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(6,  'kn_5', 'สระอโนดาต', 'พนไพร', 'heal', 'ally', 0.45, 2, 'ฟื้น HP 45% และล้างสถานะผิดปกติ', { cleanse: true }),
      mkLearn(16, 'kn_6', 'พายุขนนก', 'เดรัจฉาน', 'phys', 'enemy', 1.25, 1, 'โจมตีเร็ว (แก้ทางลี้ลับ)'),
      mkLearn(27, 'kn_7', 'ร่ายรำกลางเวหา', 'วิสุทธิ์', 'buff', 'allies', 0, 3, 'เพิ่ม M.ATK และอัตราคริทั้งทีม +25% (2 เทิร์น)', { buff: { stat: 'matk', val: 0.25, turns: 2 }, buff2: { stat: 'crit', val: 0.25, turns: 2 } }),
      mkLearn(40, 'kn_8', 'แสงสวรรค์หิมาพานต์', 'วิสุทธิ์', 'mag', 'allEnemies', 1.15, 3, 'โจมตีเวทหมู่พร้อมฟื้น HP ทีม 20%', { teamHeal: 0.20 })
    ]
  },

  // [33] กุมภัณฑ์ปราการ
  {
    id: 'yaksha', name: 'กุมภัณฑ์ปราการ', icon: '👹', tribes: ['วิสุทธิ์'],
    stats: { hp: 105, patk: 110, matk: 45, def: 95, res: 75, spd: 40 },
    passive: { id: 'phithak_khet', name: 'ผู้พิทักษ์เขตแดน', desc: 'โจมตีจำพรรค์ ภูติพราย/ไสย แรงขึ้น +15%', dmgVsTribe: ['ภูติพราย', 'ไสย'], dmgVsTribeVal: 0.15 },
    skills: [
      mkMove('yk_1', 'กระบองยักษ์ฟาด', 'วิสุทธิ์', 'phys', 'enemy', 1.10, 0, 'ฟาดเป้าหมายอย่างหนักหน่วง'),
      mkMove('yk_2', 'กระทืบธรณี', 'พนไพร', 'phys', 'allEnemies', 0.80, 2, 'โจมตีหมู่ โอกาสติดสะกดนิ่ง 25% ต่อเป้าหมาย', { status: 'stun', chance: 0.25 }),
      mkMove('yk_3', 'ยืนหยัดหน้าซุ้ม', 'วิสุทธิ์', 'buff', 'self', 0, 2, 'เพิ่ม DEF ตนเอง +35% (2 เทิร์น)', { buff: { stat: 'def', val: 0.35, turns: 2 } }),
      mkMove('yk_4', 'คำรามไล่มาร', 'วิสุทธิ์', 'debuff', 'allEnemies', 0, 2, 'ลด P.ATK ศัตรูทั้ง 2 ตัว -25% + โอกาสขวัญผวา 35%', { debuff: { stat: 'patk', val: -0.25, turns: 2 }, status: 'fear', chance: 0.35 })
    ],
    learnset: [
      mkLearn(10, 'yk_5', 'หวดกระบองเหล็ก', 'เดรัจฉาน', 'phys', 'enemy', 1.25, 1, 'โจมตีหนัก (แก้ทางลี้ลับ)'),
      mkLearn(21, 'yk_6', 'คุ้มครองอาราม', 'วิสุทธิ์', 'buff', 'allies', 0, 3, 'เพิ่ม DEF ทั้งทีม +30% และกันดีบัพ 2 เทิร์น', { buff: { stat: 'def', val: 0.30, turns: 2 }, buff2: { stat: 'immuneDebuff', val: 1, turns: 2 } }),
      mkLearn(34, 'yk_7', 'ฟาดพสุธาแตก', 'พนไพร', 'phys', 'allEnemies', 1.25, 3, 'โจมตีหมู่รุนแรง ลด DEF ศัตรูและตนเอง -20%', { debuff: { stat: 'def', val: -0.20, turns: 2 }, selfDebuff: { stat: 'def', val: -0.20, turns: 2 } }),
      mkLearn(47, 'yk_8', 'กระบองพิฆาตอสูร', 'วิสุทธิ์', 'phys', 'enemy', 1.55, 3, 'โจมตีกายภาพรุนแรงมาก เจาะ DEF 25%', { pierce: 0.25 })
    ]
  },

  // [34] พรายตรึงร่าง
  {
    id: 'phiam', name: 'พรายตรึงร่าง', icon: '💤', tribes: ['ภูติพราย', 'ลี้ลับ'],
    stats: { hp: 70, patk: 40, matk: 65, def: 55, res: 65, spd: 55 },
    passive: { id: 'kotthap_nitra', name: 'กดทับนิทรา', desc: 'โจมตีมีโอกาส 35% ลด SPD ศัตรู -25% (2 เทิร์น)', atkDebuffChance: 0.35, atkDebuff: { stat: 'spd', val: -0.25, turns: 2 } },
    skills: [
      mkMove('pa_1', 'กดทับอก', 'ภูติพราย', 'mag', 'enemy', 1.00, 1, 'โจมตีเวท โอกาสติดขวัญผวา 40%', { status: 'fear', chance: 0.40 }),
      mkMove('pa_2', 'ฝันร้าย', 'ลี้ลับ', 'debuff', 'enemy', 0, 2, 'ลด P.ATK และ RES ศัตรู -25% (3 เทิร์น)', { debuff: { stat: 'patk', val: -0.25, turns: 3 }, debuff2: { stat: 'res', val: -0.25, turns: 3 } }),
      mkMove('pa_3', 'แน่นหน้าอก', 'ภูติพราย', 'mag', 'allEnemies', 0.85, 0, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('pa_4', 'ดูดลมหายใจ', 'ภูติพราย', 'heal', 'self', 0.35, 2, 'ฟื้น HP ตนเอง 35%')
    ],
    learnset: [
      mkLearn(5,  'pa_5', 'เงาปลายเตียง', 'ลี้ลับ', 'mag', 'enemy', 1.15, 1, 'โจมตีเวทและลด SPD ศัตรู -35%', { debuff: { stat: 'spd', val: -0.35, turns: 2 } }),
      mkLearn(13, 'pa_6', 'มนต์นิทรา', 'ไสย', 'debuff', 'allEnemies', 0, 2, 'ลด M.ATK และ SPD ศัตรูทั้ง 2 ตัว -25%', { debuff: { stat: 'matk', val: -0.25, turns: 2 }, debuff2: { stat: 'spd', val: -0.25, turns: 2 } }),
      mkLearn(24, 'pa_7', 'ขย่มวิญญาณ', 'ภูติพราย', 'mag', 'enemy', 1.35, 2, 'แรงขึ้น +40% หากเป้าหมายโดนลด SPD อยู่', { condSpdDown: 0.40 }),
      mkLearn(37, 'pa_8', 'ฝันร้ายไร้ทางตื่น', 'ลี้ลับ', 'mag', 'allEnemies', 1.15, 3, 'เวทหมู่ลด RES -20% + โอกาสติดผีอำ 35% ต่อเป้าหมาย', { debuff: { stat: 'res', val: -0.20, turns: 2 }, status: 'sleep', chance: 0.35 })
    ]
  },

  // [35] ไร้เศียร
  {
    id: 'headless', name: 'ไร้เศียร', icon: '⚔️', tribes: ['ภูติพราย'],
    stats: { hp: 75, patk: 110, matk: 40, def: 55, res: 55, spd: 85 },
    passive: { id: 'raeng_akhat', name: 'แรงอาฆาตแค้น', desc: 'เมื่อ HP ต่ำกว่า 50% เพิ่ม P.ATK +25%', lowHpPatk: 0.25 },
    skills: [
      mkMove('hl_1', 'ฟันดาบอาฆาต', 'ภูติพราย', 'phys', 'enemy', 1.10, 0, 'ฟันเป้าหมายอย่างรุนแรง'),
      mkMove('hl_2', 'กวัดแกว่งคลั่ง', 'ภูติพราย', 'phys', 'allEnemies', 0.85, 1, 'ฟันศัตรูทั้ง 2 ตัว'),
      mkMove('hl_3', 'ไร้ความกลัว', 'เดรัจฉาน', 'buff', 'self', 0, 2, 'เพิ่ม P.ATK +30% (2 เทิร์น)', { buff: { stat: 'patk', val: 0.30, turns: 2 } }),
      mkMove('hl_4', 'ตัดเศียร', 'ภูติพราย', 'phys', 'enemy', 1.30, 1, 'โจมตีกายภาพเดี่ยวอย่างแรง')
    ],
    learnset: [
      mkLearn(8,  'hl_5', 'คมดาบเงา', 'ลี้ลับ', 'phys', 'enemy', 1.25, 1, 'โจมตีแก้ทางพนไพร (กัน x0)'),
      mkLearn(18, 'hl_6', 'คมดาบหักเกราะ', 'เดรัจฉาน', 'phys', 'enemy', 1.25, 2, 'โจมตีและลด DEF ศัตรู -25% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.25, turns: 2 } }),
      mkLearn(30, 'hl_7', 'บุกไม่ถอย', 'ภูติพราย', 'buff', 'self', 0, 3, 'เพิ่ม P.ATK +35% และคริ +25% (2 เทิร์น)', { buff: { stat: 'patk', val: 0.35, turns: 2 }, buff2: { stat: 'crit', val: 0.25, turns: 2 } }),
      mkLearn(44, 'hl_8', 'ดาบสะบั้นวิญญาณ', 'ภูติพราย', 'phys', 'enemy', 1.45, 3, 'กายภาพรุนแรงมาก (แรงขึ้นตาม HP ที่เสียไป)', { scaleMissingHp: 0.45 })
    ]
  },

  // [36] พรายวารี
  {
    id: 'phrainam', name: 'พรายวารี', icon: '🌊', tribes: ['ภูติพราย', 'พนไพร'],
    stats: { hp: 85, patk: 55, matk: 80, def: 70, res: 85, spd: 60 },
    passive: { id: 'chut_wangwon', name: 'ฉุดลงวังวน', desc: 'สะท้อนดาเมจกลับ 15% และกันลด SPD กับไฟไหม้ 100%', reflect: 0.15, immune: ['burn'], immuneSpdDown: true },
    skills: [
      mkMove('pn_1', 'ดึงข้อเท้า', 'ภูติพราย', 'phys', 'enemy', 1.00, 0, 'โจมตีเป้าหมายจากใต้น้ำ'),
      mkMove('pn_2', 'วังวนมรณะ', 'พนไพร', 'mag', 'allEnemies', 0.85, 1, 'พัดคลื่นน้ำโจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('pn_3', 'ม่านน้ำอาถรรพ์', 'พนไพร', 'buff', 'self', 0, 2, 'เพิ่ม RES ตนเอง +35% (2 เทิร์น)', { buff: { stat: 'res', val: 0.35, turns: 2 } }),
      mkMove('pn_4', 'ฉุดจมน้ำ', 'ภูติพราย', 'debuff', 'enemy', 0, 1, 'ลด RES และ SPD ศัตรูเป้าหมาย -20% (2 เทิร์น)', { debuff: { stat: 'res', val: -0.20, turns: 2 }, debuff2: { stat: 'spd', val: -0.20, turns: 2 } })
    ],
    learnset: [
      mkLearn(7,  'pn_5', 'สาหร่ายพันขา', 'พนไพร', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทพร้อมลด SPD ศัตรู -25%', { debuff: { stat: 'spd', val: -0.25, turns: 2 } }),
      mkLearn(17, 'pn_6', 'คืนชีพใต้สายน้ำ', 'พนไพร', 'heal', 'self', 0.40, 2, 'ฟื้น HP 40% และล้างสถานะตนเอง', { selfCleanse: true }),
      mkLearn(29, 'pn_7', 'คลื่นพรายซัดฝั่ง', 'ภูติพราย', 'mag', 'allEnemies', 1.05, 3, 'เวทหมู่พร้อมเพิ่มสะท้อนดาเมจ +20% (2 เทิร์น)', { selfBuff: { stat: 'reflect', val: 0.20, turns: 2 } }),
      mkLearn(42, 'pn_8', 'กระชากสู่ก้นบึ้ง', 'ภูติพราย', 'mag', 'enemy', 1.45, 3, 'โจมตีเวทรุนแรงและลด M.ATK ศัตรู -30%', { debuff: { stat: 'matk', val: -0.30, turns: 2 } })
    ]
  },

  // [37] กัปปะ
  {
    id: 'kappa', name: 'กัปปะ', icon: '🐢', tribes: ['ภูติพราย', 'เดรัจฉาน'],
    stats: { hp: 90, patk: 85, matk: 70, def: 85, res: 75, spd: 55 },
    passive: { id: 'nam_kramom', name: 'น้ำในกระหม่อม', desc: 'จบเทิร์นฟื้น HP 10% (เฉพาะตอนที่ HP สูงกว่า 50%)', endHealHighHp: 0.10 },
    skills: [
      mkMove('kp_1', 'กรงเล็บเฉือน', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 0, 'โจมตีกายภาพอย่างรวดเร็ว'),
      mkMove('kp_2', 'กระดองกันกระแทก', 'เดรัจฉาน', 'buff', 'self', 0, 2, 'เพิ่ม DEF ตนเอง +35% (2 เทิร์น)', { buff: { stat: 'def', val: 0.35, turns: 2 } }),
      mkMove('kp_3', 'คลื่นกระแทก', 'พนไพร', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('kp_4', 'กระชากวิญญาณ', 'ภูติพราย', 'phys', 'enemy', 1.25, 1, 'โจมตีกายภาพเดี่ยวอย่างรุนแรง')
    ],
    learnset: [
      mkLearn(9,  'kp_5', 'มวยปล้ำกัปปะ', 'เดรัจฉาน', 'phys', 'enemy', 1.20, 1, 'โจมตีและลด P.ATK ศัตรู -15%', { debuff: { stat: 'patk', val: -0.15, turns: 2 } }),
      mkLearn(19, 'kp_6', 'เติมน้ำกระหม่อม', 'พนไพร', 'heal', 'self', 0.40, 3, 'ฟื้น HP 40% และเพิ่ม P.ATK +20% (2 เทิร์น)', { buff: { stat: 'patk', val: 0.20, turns: 2 } }),
      mkLearn(31, 'kp_7', 'พุ่งชนกระดองเหล็ก', 'เดรัจฉาน', 'phys', 'enemy', 1.30, 2, 'โจมตีแรงตามค่า DEF โอกาสสะกดนิ่ง 30%', { scaleStat: 'def', status: 'stun', chance: 0.30 }),
      mkLearn(44, 'kp_8', 'ลากลงคุ้งน้ำ', 'ภูติพราย', 'phys', 'allEnemies', 1.20, 3, 'โจมตีหมู่รุนแรงและลด SPD ศัตรูทั้งคู่ -25%', { debuff: { stat: 'spd', val: -0.25, turns: 2 } })
    ]
  },

  // [38] ทวิกุมาร
  {
    id: 'rakyom', name: 'ทวิกุมาร', icon: '👯', tribes: ['ไสย', 'วิสุทธิ์'],
    stats: { hp: 55, patk: 55, matk: 55, def: 45, res: 45, spd: 90 },
    passive: { id: 'faet_khu', name: 'แฝดคู่บารมี', desc: 'เพิ่มอัตราคริ +25% และ SPD +15% เมื่อฝั่งเรายืนครบ 2 ตัว', fullTeamCrit: 0.25, fullTeamSpd: 0.15 },
    skills: [
      mkMove('ry_1', 'จู่โจมประสาน', 'ไสย', 'phys', 'enemy', 1.05, 0, 'แฝดพุ่งโจมตีพร้อมกัน'),
      mkMove('ry_2', 'แกล้งป่วน', 'ไสย', 'debuff', 'enemy', 0, 1, 'ลด DEF และ RES ศัตรูเป้าหมาย -25% (2 เทิร์น)', { debuff: { stat: 'defRes', val: -0.25, turns: 2 } }),
      mkMove('ry_3', 'หนุนดวงนาย', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม P.ATK และ M.ATK ทั้งทีม +25% (3 เทิร์น)', { buff: { stat: 'atkAll', val: 0.25, turns: 3 } }),
      mkMove('ry_4', 'พายุแฝด', 'วิสุทธิ์', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(5,  'ry_5', 'ประสานสองคม', 'พนไพร', 'phys', 'enemy', 1.20, 0, 'โจมตีเร็ว (แก้ทางเดรัจฉาน)'),
      mkLearn(13, 'ry_6', 'ซ่อนหาลวงตา', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม SPD และอัตราคริ +30% (3 เทิร์น)', { buff: { stat: 'spd', val: 0.30, turns: 3 }, buff2: { stat: 'crit', val: 0.30, turns: 3 } }),
      mkLearn(24, 'ry_7', 'คาถารักยมคู่', 'วิสุทธิ์', 'heal', 'allies', 0.25, 2, 'ฟื้น HP 25% และเพิ่มคริทั้งทีม +20%', { buff: { stat: 'crit', val: 0.20, turns: 2 } }),
      mkLearn(36, 'ry_8', 'ฤทธิ์แฝดอาคม', 'ไสย', 'mag', 'enemy', 1.35, 2, 'โจมตีเวทรุนแรง อัตราคริ +35%', { critBonus: 0.35 }),
      mkLearn(46, 'ry_9', 'ประสานใจคู่นาย', 'วิสุทธิ์', 'phys', 'allEnemies', 1.15, 3, 'โจมตีหมู่รุนแรง (+30% เมื่อฝั่งเรายืนครบ 2 ตัว)', { condFullTeam: 0.30 })
    ]
  },

  // [39] โหงพราย
  {
    id: 'hongphrai', name: 'โหงพราย', icon: '💀', tribes: ['ไสย', 'ภูติพราย'],
    stats: { hp: 75, patk: 85, matk: 70, def: 60, res: 65, spd: 75 },
    passive: { id: 'sup_winyan', name: 'สูบวิญญาณ', desc: 'ดูดเลือด 12% จากความเสียหายทุกครั้งที่โจมตี', lifesteal: 0.12 },
    skills: [
      mkMove('hg_1', 'กรงเล็บพราย', 'ภูติพราย', 'phys', 'enemy', 1.05, 0, 'โจมตีกายภาพอย่างดุร้าย'),
      mkMove('hg_2', 'มนต์สั่งตาย', 'ไสย', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทตามคำสั่งหมอผี'),
      mkMove('hg_3', 'ไออาถรรพ์', 'ไสย', 'debuff', 'allEnemies', 0, 2, 'ลด DEF ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.20, turns: 2 } }),
      mkMove('hg_4', 'กลืนปราณ', 'ภูติพราย', 'heal', 'self', 0.30, 2, 'ฟื้น HP ตนเอง 30%')
    ],
    learnset: [
      mkLearn(7,  'hg_5', 'เขี้ยวพิษพราย', 'พนไพร', 'phys', 'enemy', 1.15, 1, 'โจมตีพร้อมโอกาสติดพิษ 45%', { status: 'poison', chance: 0.45 }),
      mkLearn(17, 'hg_6', 'เงาพรายกระชาก', 'ลี้ลับ', 'phys', 'enemy', 1.25, 1, 'โจมตีเร็ว (แก้ทางพนไพร)'),
      mkLearn(28, 'hg_7', 'ระเบิดไอพราย', 'ไสย', 'mag', 'allEnemies', 1.05, 3, 'เวทหมู่รุนแรงพร้อมดูดเลือดเพิ่ม +15%', { lifesteal: 0.15 }),
      mkLearn(42, 'hg_8', 'สังเวยวิญญาณ', 'ภูติพราย', 'phys', 'enemy', 1.50, 3, 'กายภาพรุนแรงมาก เจาะ DEF 25%', { pierce: 0.25 })
    ]
  },

  // [40] ไสยราตรี
  {
    id: 'shadowmage', name: 'ไสยราตรี', icon: '🕯️', tribes: ['ไสย', 'ลี้ลับ'],
    stats: { hp: 75, patk: 55, matk: 110, def: 65, res: 95, spd: 70 },
    passive: { id: 'samtoem_athan', name: 'ซ้ำเติมอาถรรพ์', desc: 'โจมตีเวทใส่ศัตรูที่ติดดีบัพหรือสถานะแรงขึ้น +22%', magVsDebuffed: 0.22 },
    skills: [
      mkMove('sr_1', 'เสกหนังควาย', 'ไสย', 'mag', 'enemy', 1.05, 0, 'โจมตีเวทด้วยคุณไสย'),
      mkMove('sr_2', 'ปล่อยของ', 'ไสย', 'debuff', 'allEnemies', 0, 2, 'ลด M.ATK และ RES ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'matk', val: -0.20, turns: 2 }, debuff2: { stat: 'res', val: -0.20, turns: 2 } }),
      mkMove('sr_3', 'อาคมมืด', 'ลี้ลับ', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('sr_4', 'ป่าช้าคืนเดือนดับ', 'ภูติพราย', 'domain', 'field', 0, 3, 'กางอาณาเขต "ป่าช้าคืนเดือนดับ"', { domain: 'ป่าช้าคืนเดือนดับ' })
    ],
    learnset: [
      mkLearn(10, 'sr_5', 'ตะปูตอกวิญญาณ', 'ไสย', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทและลด SPD ศัตรู -30%', { debuff: { stat: 'spd', val: -0.30, turns: 2 } }),
      mkLearn(21, 'sr_6', 'เสกตะขาบ', 'พนไพร', 'debuff', 'enemy', 0, 2, 'ทำให้ศัตรูติดพิษ 3 เทิร์น (100%)', { status: 'poison', chance: 1.0, statusTurns: 3 }),
      mkLearn(33, 'sr_7', 'ถอนอาคมศัตรู', 'ลี้ลับ', 'debuff', 'allEnemies', 0, 2, 'ล้างบัฟทั้งหมดของศัตรูทั้ง 2 ตัว', { dispel: true }),
      mkLearn(47, 'sr_8', 'มหาคุณไสยดำ', 'ไสย', 'mag', 'allEnemies', 1.25, 3, 'เวทหมู่รุนแรงมาก (+30% ต่อตัวที่ติดดีบัพ)', { condDebuffed: 0.30 })
    ]
  },

  // [41] นารีร่มไทร
  {
    id: 'nangmai', name: 'นารีร่มไทร', icon: '🍃', tribes: ['พนไพร'],
    stats: { hp: 85, patk: 40, matk: 65, def: 75, res: 85, spd: 50 },
    passive: { id: 'romngao_phrai', name: 'ร่มเงาไพร', desc: 'เพิ่ม DEF และ RES ให้เพื่อนในสนามทั้ง 2 ตัว +12%', teamDefRes: 0.12 },
    skills: [
      mkMove('nm_1', 'เถาไทรฟาด', 'พนไพร', 'mag', 'enemy', 1.00, 0, 'โจมตีเวทด้วยรากอากาศ'),
      mkMove('nm_2', 'ร่มเงาคุ้มครอง', 'พนไพร', 'buff', 'allies', 0, 2, 'เพิ่ม DEF และ RES ทั้งทีม +25% (2 เทิร์น)', { buff: { stat: 'defRes', val: 0.25, turns: 2 } }),
      mkMove('nm_3', 'หยาดน้ำค้าง', 'พนไพร', 'heal', 'ally', 0.35, 2, 'ฟื้น HP 35% ให้เพื่อน 1 ตัว'),
      mkMove('nm_4', 'พายุรากไม้', 'พนไพร', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(6,  'nm_5', 'กิ่งไทรสะบัด', 'เดรัจฉาน', 'phys', 'enemy', 1.15, 0, 'โจมตีแก้ทางลี้ลับ'),
      mkLearn(15, 'nm_6', 'ละอองเกสรหลอน', 'ไสย', 'debuff', 'allEnemies', 0, 2, 'ลด P.ATK ศัตรูทั้งคู่ -25% (แก้ทางวิสุทธิ์)', { debuff: { stat: 'patk', val: -0.25, turns: 2 } }),
      mkLearn(26, 'nm_7', 'รากแก้วเชื่อมชีพ', 'พนไพร', 'heal', 'allies', 0.35, 3, 'ฟื้น HP 35% และล้างดีบัพ/สถานะทั้งทีม', { cleanse: true }),
      mkLearn(39, 'nm_8', 'ปราการต้นไทร', 'วิสุทธิ์', 'buff', 'allies', 0, 3, 'เพิ่ม DEF/RES +30% และกันดีบัพ 2 เทิร์น', { buff: { stat: 'defRes', val: 0.30, turns: 2 }, buff2: { stat: 'immuneDebuff', val: 1, turns: 2 } })
    ]
  },

  // [42] มารเขย่ง
  {
    id: 'kongkoi', name: 'มารเขย่ง', icon: '🦵', tribes: ['พนไพร', 'เดรัจฉาน'],
    stats: { hp: 70, patk: 90, matk: 45, def: 55, res: 55, spd: 90 },
    passive: { id: 'sup_lueat_phana', name: 'สูบเลือดพนา', desc: 'โจมตีกายภาพมีโอกาส 30% ฟื้นฟู HP ตนเอง 15%', physHealChance: 0.30, physHealVal: 0.15 },
    skills: [
      mkMove('kk_1', 'กระโดดเตะขาเดียว', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 0, 'โจมตีกายภาพอย่างรวดเร็ว'),
      mkMove('kk_2', 'ดูดเลือดเท้า', 'พนไพร', 'phys', 'enemy', 1.10, 1, 'โจมตีพร้อมดูดเลือด 15%', { lifesteal: 0.15 }),
      mkMove('kk_3', 'เสียงร้องกองกอย', 'ภูติพราย', 'debuff', 'allEnemies', 0, 2, 'ลด DEF ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.20, turns: 2 } }),
      mkMove('kk_4', 'ซุ่มโจมตีป่า', 'พนไพร', 'phys', 'allEnemies', 0.85, 1, 'โจมตีกายภาพศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(7,  'kk_5', 'เหยียบเงา', 'ลี้ลับ', 'phys', 'enemy', 1.20, 1, 'โจมตีเร็วพร้อมลด SPD ศัตรู -25%', { debuff: { stat: 'spd', val: -0.25, turns: 2 } }),
      mkLearn(16, 'kk_6', 'หนามไพรซ่อนคม', 'พนไพร', 'phys', 'enemy', 1.20, 2, 'โจมตีพร้อมโอกาสติดพิษ 50%', { status: 'poison', chance: 0.50 }),
      mkLearn(28, 'kk_7', 'กระโดดหลบฉาก', 'เดรัจฉาน', 'buff', 'self', 0, 2, 'เพิ่ม SPD +30% และ P.ATK +25% (2 เทิร์น)', { buff: { stat: 'spd', val: 0.30, turns: 2 }, buff2: { stat: 'patk', val: 0.25, turns: 2 } }),
      mkLearn(41, 'kk_8', 'เขมือบกลางดงดิบ', 'เดรัจฉาน', 'phys', 'enemy', 1.45, 3, 'กายภาพรุนแรงมากและฟื้น HP 25%', { selfHeal: 0.25 })
    ]
  },

  // [43] รุกขเทวา
  {
    id: 'rukkha', name: 'รุกขเทวา', icon: '🌲', tribes: ['พนไพร', 'วิสุทธิ์'],
    stats: { hp: 105, patk: 70, matk: 85, def: 90, res: 95, spd: 40 },
    passive: { id: 'plueak_mai', name: 'เปลือกไม้อมตะ', desc: 'ลดความเสียหายที่ได้รับจากท่าโจมตีหมู่ลง 25%', aoeRed: 0.25 },
    skills: [
      mkMove('rk_1', 'กิ่งไม้ฟาด', 'พนไพร', 'phys', 'enemy', 1.05, 0, 'โจมตีเป้าหมายอย่างหนัก'),
      mkMove('rk_2', 'พรแห่งป่าลึก', 'วิสุทธิ์', 'heal', 'allies', 0.30, 2, 'ฟื้น HP 30% ให้ทีมทั้ง 2 ตัว'),
      mkMove('rk_3', 'กำแพงพฤกษา', 'พนไพร', 'buff', 'allies', 0, 2, 'เพิ่ม DEF และ RES ทั้งทีม +25% (2 เทิร์น)', { buff: { stat: 'defRes', val: 0.25, turns: 2 } }),
      mkMove('rk_4', 'อาถรรพ์ไพรพฤกษ์', 'พนไพร', 'domain', 'field', 0, 3, 'กางอาณาเขต "อาถรรพ์ไพรพฤกษ์"', { domain: 'อาถรรพ์ไพรพฤกษ์' })
    ],
    learnset: [
      mkLearn(11, 'rk_5', 'รากศักดิ์สิทธิ์', 'วิสุทธิ์', 'mag', 'enemy', 1.25, 1, 'โจมตีเวทพร้อมลด P.ATK ศัตรู -20%', { debuff: { stat: 'patk', val: -0.20, turns: 2 } }),
      mkLearn(22, 'rk_6', 'ฝนโปรยพงไพร', 'พนไพร', 'heal', 'allies', 0.35, 3, 'ฟื้น HP 35% และล้างพิษ/ไฟไหม้ทั้งทีม', { cleanse: true }),
      mkLearn(35, 'rk_7', 'พิโรธเจ้าป่า', 'พนไพร', 'mag', 'allEnemies', 1.15, 3, 'เวทหมู่แรงขึ้นตามค่า RES ของตนเอง', { scaleStat: 'res' }),
      mkLearn(48, 'rk_8', 'พฤกษานิรันดร์', 'วิสุทธิ์', 'buff', 'allies', 0, 3, 'เพิ่ม DEF/RES ทั้งทีม +30% (3 เทิร์น)', { buff: { stat: 'defRes', val: 0.30, turns: 3 } })
    ]
  },

  // [44] วิฬาร์อาถรรพ์
  {
    id: 'maewphong', name: 'วิฬาร์อาถรรพ์', icon: '🐈‍⬛', tribes: ['เดรัจฉาน', 'ภูติพราย'],
    stats: { hp: 55, patk: 80, matk: 50, def: 45, res: 45, spd: 95 },
    passive: { id: 'tafai_ratikan', name: 'ตาไฟยามรัตติกาล', desc: 'เพิ่มอัตราคริ +25% และ SPD +15% ใน 2 เทิร์นแรก', earlyCrit: 0.25, earlySpd: 0.15, earlyTurns: 2 },
    skills: [
      mkMove('mw_1', 'ตะปบสายฟ้า', 'เดรัจฉาน', 'phys', 'enemy', 1.05, 0, 'ข่วนเป้าหมายอย่างรวดเร็ว'),
      mkMove('mw_2', 'จ้องตาไฟ', 'ภูติพราย', 'debuff', 'enemy', 0, 1, 'ลด DEF ศัตรูเป้าหมาย -25% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.25, turns: 2 } }),
      mkMove('mw_3', 'ย่องเงียบ', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม P.ATK และคริ +25% ตนเอง (2 เทิร์น)', { buff: { stat: 'patk', val: 0.25, turns: 2 }, buff2: { stat: 'crit', val: 0.25, turns: 2 } }),
      mkMove('mw_4', 'กระโจนขย้ำ', 'เดรัจฉาน', 'phys', 'enemy', 1.30, 1, 'โจมตีจุดตายอย่างรุนแรง')
    ],
    learnset: [
      mkLearn(5,  'mw_5', 'ตาเพลิงเผาผลาญ', 'ไสย', 'mag', 'enemy', 1.15, 1, 'โจมตีเวทพร้อมโอกาสติดไฟไหม้ 50%', { status: 'burn', chance: 0.50 }),
      mkLearn(13, 'mw_6', 'กรงเล็บเงา', 'ลี้ลับ', 'phys', 'enemy', 1.25, 1, 'โจมตีเร็ว (แก้ทางพนไพร)'),
      mkLearn(24, 'mw_7', 'ล่าใต้แสงจันทร์', 'ภูติพราย', 'phys', 'allEnemies', 1.05, 2, 'โจมตีหมู่พร้อมอัตราคริ +30%', { critBonus: 0.30 }),
      mkLearn(36, 'mw_8', 'เขี้ยวพยัคฆ์รัตติกาล', 'เดรัจฉาน', 'phys', 'enemy', 1.45, 3, 'โจมตีแรงมาก อัตราคริ +40%', { critBonus: 0.40 })
    ]
  },

  // [45] โสณทมิฬ
  {
    id: 'blackdog', name: 'โสณทมิฬ', icon: '🐕‍🦺', tribes: ['เดรัจฉาน'],
    stats: { hp: 75, patk: 100, matk: 45, def: 60, res: 55, spd: 85 },
    passive: { id: 'khayam_yuea', name: 'ขย้ำเหยื่อ', desc: 'โจมตีกายภาพใส่ศัตรูที่ HP ต่ำกว่า 40% แรงขึ้น +25%', physLowHpTarget: 0.40, physLowHpBonus: 0.25 },
    skills: [
      mkMove('bd_1', 'เขี้ยวหมาดำ', 'เดรัจฉาน', 'phys', 'enemy', 1.10, 0, 'กัดเป้าหมายอย่างแรง'),
      mkMove('bd_2', 'เห่าหอนอาถรรพ์', 'ภูติพราย', 'debuff', 'allEnemies', 0, 2, 'ลด P.ATK ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'patk', val: -0.20, turns: 2 } }),
      mkMove('bd_3', 'พุ่งขย้ำ', 'เดรัจฉาน', 'phys', 'enemy', 1.30, 1, 'โจมตีปิดฉากอย่างรุนแรง'),
      mkMove('bd_4', 'ฝูงหมาป่าช้า', 'เดรัจฉาน', 'phys', 'allEnemies', 0.85, 1, 'โจมตีกายภาพศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(7,  'bd_5', 'กัดวิญญาณ', 'วิสุทธิ์', 'phys', 'enemy', 1.25, 1, 'โจมตีแก้ทางภูติพราย (กัน x0)'),
      mkLearn(16, 'bd_6', 'ตาสีแดงฉาน', 'ไสย', 'debuff', 'enemy', 0, 2, 'ลด DEF ศัตรู -30% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.30, turns: 2 } }),
      mkLearn(28, 'bd_7', 'ล่าไม่ปล่อย', 'เดรัจฉาน', 'phys', 'enemy', 1.35, 2, 'โจมตีแรงและเพิ่ม SPD ตนเอง +25%', { selfBuff: { stat: 'spd', val: 0.25, turns: 2 } }),
      mkLearn(42, 'bd_8', 'ขย้ำปิดชีพ', 'เดรัจฉาน', 'phys', 'enemy', 1.45, 3, 'แรงขึ้น +40% หากศัตรู HP ต่ำกว่า 40%', { lowHpTarget: 0.40, lowHpBonus: 0.40 })
    ]
  },

  // [46] พญาคชสาร
  {
    id: 'elephant', name: 'พญาคชสาร', icon: '🐘', tribes: ['เดรัจฉาน', 'พนไพร'],
    stats: { hp: 115, patk: 105, matk: 45, def: 105, res: 80, spd: 35 },
    passive: { id: 'nang_niao', name: 'หนังเหนียวดั่งผา', desc: 'ลดความเสียหายที่ได้รับทั้งหมดลง 12%', allRed: 0.12 },
    skills: [
      mkMove('el_1', 'งาแทงทะลุ', 'เดรัจฉาน', 'phys', 'enemy', 1.10, 0, 'พุ่งแทงเป้าหมายอย่างรุนแรง'),
      mkMove('el_2', 'แผ่นดินสะเทือน', 'พนไพร', 'phys', 'allEnemies', 0.80, 2, 'กระทืบพื้นโจมตีหมู่ โอกาสสะกดนิ่ง 25% ต่อเป้าหมาย', { status: 'stun', chance: 0.25 }),
      mkMove('el_3', 'ผิวหนังเหล็ก', 'พนไพร', 'buff', 'self', 0, 2, 'เพิ่ม DEF ตนเอง +35% (2 เทิร์น)', { buff: { stat: 'def', val: 0.35, turns: 2 } }),
      mkMove('el_4', 'พญาช้างตกมัน', 'เดรัจฉาน', 'phys', 'enemy', 1.35, 1, 'พุ่งชนเป้าหมายเดี่ยวอย่างหนัก')
    ],
    learnset: [
      mkLearn(11, 'el_5', 'งวงฟาดปฐพี', 'พนไพร', 'phys', 'enemy', 1.25, 1, 'โจมตีและลด SPD ศัตรู -25%', { debuff: { stat: 'spd', val: -0.25, turns: 2 } }),
      mkLearn(23, 'el_6', 'คชสารคำราม', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม P.ATK และ DEF ทั้งทีม +20% (2 เทิร์น)', { buff: { stat: 'patk', val: 0.20, turns: 2 }, buff2: { stat: 'def', val: 0.20, turns: 2 } }),
      mkLearn(35, 'el_7', 'เหยียบย่ำทัพมาร', 'เดรัจฉาน', 'phys', 'allEnemies', 1.20, 3, 'โจมตีหมู่รุนแรงและล้างบัฟศัตรู', { dispel: true }),
      mkLearn(48, 'el_8', 'งาพิฆาตผ่าปฐพี', 'เดรัจฉาน', 'phys', 'enemy', 1.55, 3, 'กายภาพรุนแรงมาก เจาะ DEF 30%', { pierce: 0.30 })
    ]
  },

  // [47] ปักษาคชินทร์
  {
    id: 'hatsadiling', name: 'ปักษาคชินทร์', icon: '🦜', tribes: ['เดรัจฉาน', 'ลี้ลับ'],
    stats: { hp: 80, patk: 90, matk: 95, def: 65, res: 75, spd: 90 },
    passive: { id: 'pik_phloeng', name: 'ปีกเพลิงเวหา', desc: 'เมื่อโจมตีติดคริติคอล เติมเกจตบะ +20% ทันที', onCritTaba: 20 },
    skills: [
      mkMove('hs_1', 'งวงฟาดเวหา', 'เดรัจฉาน', 'phys', 'enemy', 1.10, 0, 'โจมตีกายภาพด้วยงวงและกรงเล็บ'),
      mkMove('hs_2', 'พายุเพลิง', 'ลี้ลับ', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('hs_3', 'เสียงก้องหิมาพานต์', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม P.ATK และ M.ATK ทั้งทีม +20% (2 เทิร์น)', { buff: { stat: 'atkAll', val: 0.20, turns: 2 } }),
      mkMove('hs_4', 'เพลิงหิมาพานต์', 'ลี้ลับ', 'mag', 'enemy', 1.25, 1, 'โจมตีเวทเดี่ยวอย่างรุนแรง')
    ],
    learnset: [
      mkLearn(12, 'hs_5', 'ขนเพลิงโปรย', 'ลี้ลับ', 'mag', 'allEnemies', 1.00, 2, 'โจมตีเวทหมู่พร้อมโอกาสติดไฟไหม้ 45%', { status: 'burn', chance: 0.45 }),
      mkLearn(24, 'hs_6', 'สยายปีกรัศมี', 'วิสุทธิ์', 'buff', 'self', 0, 3, 'เพิ่มอัตราคริ +30% และ SPD +25% (2 เทิร์น)', { buff: { stat: 'crit', val: 0.30, turns: 2 }, buff2: { stat: 'spd', val: 0.25, turns: 2 } }),
      mkLearn(36, 'hs_7', 'กรงเล็บทลายมิติ', 'เดรัจฉาน', 'phys', 'enemy', 1.40, 2, 'โจมตีกายภาพอัตราคริ +25%', { critBonus: 0.25 }),
      mkLearn(49, 'hs_8', 'สุริยคราสหิมาพานต์', 'ลี้ลับ', 'mag', 'allEnemies', 1.30, 3, 'เวทหมู่รุนแรงมาก (เติมเกจตบะ +25%)', { selfTaba: 25 })
    ]
  },

  // [48] ฉายาไร้รูป
  {
    id: 'shadowless', name: 'ฉายาไร้รูป', icon: '🕶️', tribes: ['ลี้ลับ'],
    stats: { hp: 60, patk: 70, matk: 65, def: 45, res: 55, spd: 95 },
    passive: { id: 'rang_lueanrang', name: 'ร่างเลือนราง', desc: 'มีโอกาส 18% หลบหลีกการโจมตีของศัตรู', dodge: 0.18 },
    skills: [
      mkMove('sl_1', 'แส้เงา', 'ลี้ลับ', 'phys', 'enemy', 1.05, 0, 'ฟาดเป้าหมายด้วยเงามืด'),
      mkMove('sl_2', 'พรางตัว', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่ม DEF, RES และ SPD ตนเอง +20% (2 เทิร์น)', { buff: { stat: 'defRes', val: 0.20, turns: 2 }, buff2: { stat: 'spd', val: 0.20, turns: 2 } }),
      mkMove('sl_3', 'หลอกหลอน', 'ภูติพราย', 'debuff', 'enemy', 0, 1, 'ลด DEF ศัตรูเป้าหมาย -25% (2 เทิร์น)', { debuff: { stat: 'def', val: -0.25, turns: 2 } }),
      mkMove('sl_4', 'คลื่นเงา', 'ลี้ลับ', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว')
    ],
    learnset: [
      mkLearn(6,  'sl_5', 'มีดเงาซุ่มแทง', 'ภูติพราย', 'phys', 'enemy', 1.20, 1, 'โจมตีเร็ว (แก้ทางไสยที่กันลี้ลับ x0)'),
      mkLearn(15, 'sl_6', 'แยกเงาลวง', 'ลี้ลับ', 'buff', 'self', 0, 2, 'เพิ่มอัตราคริ +30% (3 เทิร์น)', { buff: { stat: 'crit', val: 0.30, turns: 3 } }),
      mkLearn(27, 'sl_7', 'เงาพันธนาการ', 'ไสย', 'debuff', 'allEnemies', 0, 2, 'ลด SPD และ P.ATK ศัตรูทั้ง 2 ตัว -20%', { debuff: { stat: 'spd', val: -0.20, turns: 2 }, debuff2: { stat: 'patk', val: -0.20, turns: 2 } }),
      mkLearn(39, 'sl_8', 'กลืนแสงจันทร์', 'ลี้ลับ', 'phys', 'enemy', 1.40, 3, 'แรงขึ้นตาม SPD + โอกาสติดต้องสาป 65%', { scaleStat: 'spd', status: 'curse', chance: 0.65 })
    ]
  },

  // [49] ภูตกระดาษ
  {
    id: 'paperdoll', name: 'ภูตกระดาษ', icon: '📄', tribes: ['ลี้ลับ', 'ไสย'],
    stats: { hp: 65, patk: 35, matk: 65, def: 55, res: 70, spd: 60 },
    passive: { id: 'rang_jamlong', name: 'ร่างจำลอง', desc: 'กันพิษ/ไฟไหม้ 100% และแชร์ต้านสถานะ 25% ให้เพื่อนในสนาม', immune: ['poison', 'burn'], allyStatusResist: 0.25 },
    skills: [
      mkMove('pd_1', 'คมกระดาษ', 'ลี้ลับ', 'mag', 'enemy', 1.00, 0, 'เฉือนเป้าหมายอย่างรวดเร็ว'),
      mkMove('pd_2', 'พับร่างป้องกัน', 'วิสุทธิ์', 'buff', 'allies', 0, 2, 'เพิ่ม DEF และ RES ทั้งทีม +25% (3 เทิร์น)', { buff: { stat: 'defRes', val: 0.25, turns: 3 } }),
      mkMove('pd_3', 'พายุกระดาษ', 'ลี้ลับ', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('pd_4', 'ถ่ายโอนพลัง', 'วิสุทธิ์', 'heal', 'ally', 0.35, 2, 'ฟื้น HP 35% ให้เพื่อน 1 ตัว')
    ],
    learnset: [
      mkLearn(5,  'pd_5', 'ยันต์ตัวตายตัวแทน', 'ไสย', 'buff', 'allies', 0, 3, 'กันดีบัพและสถานะ 100% ทั้งทีม (3 เทิร์น)', { buff: { stat: 'immuneDebuff', val: 1, turns: 3 } }),
      mkLearn(14, 'pd_6', 'ตัดกระดาษสาป', 'ไสย', 'mag', 'enemy', 1.20, 1, 'โจมตีเวทพร้อมลด RES ศัตรู -25%', { debuff: { stat: 'res', val: -0.25, turns: 2 } }),
      mkLearn(25, 'pd_7', 'พับนกกระเรียน', 'พนไพร', 'heal', 'allies', 0.35, 3, 'ฟื้น HP 35% และล้างดีบัพ/สถานะทั้งทีม', { cleanse: true }),
      mkLearn(38, 'pd_8', 'พันคมกระดาษอาคม', 'ลี้ลับ', 'mag', 'allEnemies', 1.15, 3, 'เวทหมู่และล้างบัฟศัตรูทั้งคู่', { dispel: true })
    ]
  },

  // [50] มัจจุราชสงัด
  {
    id: 'reaper', name: 'มัจจุราชสงัด', icon: '⚰️', tribes: ['ลี้ลับ'],
    stats: { hp: 80, patk: 95, matk: 95, def: 70, res: 75, spd: 85 },
    passive: { id: 'kepkiao_duangjit', name: 'เก็บเกี่ยวดวงจิต', desc: 'เมื่อสังหารศัตรูได้ ฟื้น HP 20% และเพิ่ม P.ATK/M.ATK +15% จนจบศึก', onKillHeal: 0.20, onKillAtkUp: 0.15 },
    skills: [
      mkMove('rp_1', 'เคียวเกี่ยววิญญาณ', 'ลี้ลับ', 'phys', 'enemy', 1.10, 0, 'ฟันเป้าหมายอย่างรุนแรง'),
      mkMove('rp_2', 'ความเงียบงัน', 'ภูติพราย', 'debuff', 'allEnemies', 0, 2, 'ลด DEF และ RES ศัตรูทั้ง 2 ตัว -20% (2 เทิร์น)', { debuff: { stat: 'defRes', val: -0.20, turns: 2 } }),
      mkMove('rp_3', 'ตัดสายใยชีวิต', 'ลี้ลับ', 'mag', 'allEnemies', 0.85, 1, 'โจมตีเวทศัตรูทั้ง 2 ตัว'),
      mkMove('rp_4', 'พิพากษามรณะ', 'ภูติพราย', 'phys', 'enemy', 1.25, 1, 'โจมตีกายภาพหนัก (แก้ทางไสย)')
    ],
    learnset: [
      mkLearn(12, 'rp_5', 'แจ้งกรรม', 'ไสย', 'debuff', 'enemy', 0, 2, 'ล้างบัฟและลด DEF/RES ศัตรู -30% (2 เทิร์น)', { dispel: true, debuff: { stat: 'defRes', val: -0.30, turns: 2 } }),
      mkLearn(25, 'rp_6', 'เคียวอาบวิญญาณ', 'ภูติพราย', 'phys', 'enemy', 1.30, 2, 'โจมตีกายภาพพร้อมดูดเลือด 20%', { lifesteal: 0.20 }),
      mkLearn(38, 'rp_7', 'ปิดประตูยมโลก', 'ลี้ลับ', 'mag', 'allEnemies', 1.20, 3, 'เวทหมู่รุนแรงและลด M.ATK ศัตรู -25%', { debuff: { stat: 'matk', val: -0.25, turns: 2 } }),
      mkLearn(50, 'rp_8', 'สะบั้นชะตาชีวิต', 'ลี้ลับ', 'phys', 'enemy', 1.55, 3, 'ไม้ตายเดี่ยวรุนแรงมาก (+35% เมื่อศัตรู HP ต่ำกว่า 40%)', { lowHpTarget: 0.40, lowHpBonus: 0.35 })
    ]
  }
];

// ==========================================
// สูตรคำนวณ 6 สเตตัส, การสร้างตัวละคร, เลเวลอัพ (Lv.50) & แต้มอิสระ
// ==========================================

function calcSpiritStatsAtLevel(base, level = 1, bonus = {}) {
  const lv = Math.max(1, Math.min(MAX_SPIRIT_LEVEL, level));
  const steps = lv - 1;
  return {
    maxHp: Math.round(base.hp * 2 + base.hp * 0.08 * steps) + (bonus.hp || 0),
    patk:  Math.round(base.patk + base.patk * 0.04 * steps) + (bonus.patk || 0),
    matk:  Math.round(base.matk + base.matk * 0.04 * steps) + (bonus.matk || 0),
    def:   Math.round(base.def + base.def * 0.04 * steps) + (bonus.def || 0),
    res:   Math.round(base.res + base.res * 0.04 * steps) + (bonus.res || 0),
    spd:   Math.round(base.spd + base.spd * 0.04 * steps) + (bonus.spd || 0)
  };
}

function recalcSpiritStats(spirit, preserveHpRatio = true) {
  const tmpl = SPIRITS_DB.find(s => s.id === spirit.id);
  if (!tmpl) return spirit;

  const oldMax = spirit.maxHp || 1;
  const oldHp = spirit.hp || 0;
  const ratio = preserveHpRatio ? (oldHp / oldMax) : 1;

  const computed = calcSpiritStatsAtLevel(tmpl.stats, spirit.level || 1, spirit.bonusStats || {});
  spirit.maxHp = computed.maxHp;
  spirit.patk = computed.patk;
  spirit.matk = computed.matk;
  spirit.atk = Math.max(computed.patk, computed.matk); // รองรับโค้ดเดิม
  spirit.def = computed.def;
  spirit.res = computed.res;
  spirit.spd = computed.spd;

  if (preserveHpRatio) {
    spirit.hp = oldHp <= 0 ? 0 : Math.min(spirit.maxHp, Math.max(1, Math.round(spirit.maxHp * ratio)));
  } else {
    spirit.hp = spirit.maxHp;
  }
  return spirit;
}

function createSpiritInstance(spiritId, level = 1, isEnemy = false) {
  const tmpl = SPIRITS_DB.find(s => s.id === spiritId) || SPIRITS_DB[0];
  const lv = Math.max(1, Math.min(MAX_SPIRIT_LEVEL, level));

  const bonusStats = { hp: 0, patk: 0, matk: 0, def: 0, res: 0, spd: 0 };
  let freePoints = Math.floor(lv / 5);

  // ศัตรูจะได้รับการอัพแต้มอิสระ (+8/แต้ม) ตามสายจุดเด่นเท่ากับผู้เล่น
  if (isEnemy && freePoints > 0) {
    const keys = Object.keys(tmpl.stats).sort((a, b) => tmpl.stats[b] - tmpl.stats[a]);
    const topKeys = keys.slice(0, 3);
    for (let i = 0; i < freePoints; i++) {
      const pickKey = topKeys[i % topKeys.length];
      bonusStats[pickKey] += STAT_POINT_VALUE;
    }
    freePoints = 0;
  }

  const computed = calcSpiritStatsAtLevel(tmpl.stats, lv, bonusStats);
  const baseMoves = tmpl.skills.map(s => JSON.parse(JSON.stringify(s)));
  const learnUnlocked = (tmpl.learnset || [])
    .filter(s => s.lv <= lv)
    .map(s => JSON.parse(JSON.stringify(s)));
  const unlockedSkills = [...baseMoves, ...learnUnlocked];

  // ศัตรูเลเวลสูงจะเลือกพกท่าที่ปลดล็อกล่าสุดผสมกับท่าเริ่มต้น
  let equipped = baseMoves.slice(0, 4);
  if (isEnemy && learnUnlocked.length > 0) {
    const recent = learnUnlocked.slice(-2);
    equipped = [...baseMoves.slice(0, 4 - recent.length), ...recent];
  }

  return {
    id: tmpl.id,
    name: tmpl.name,
    icon: tmpl.icon,
    tribes: [...tmpl.tribes],
    tribe: tmpl.tribes[0],
    level: lv,
    xp: 0,
    maxXp: lv * 45,
    hp: computed.maxHp,
    maxHp: computed.maxHp,
    patk: computed.patk,
    matk: computed.matk,
    atk: Math.max(computed.patk, computed.matk),
    def: computed.def,
    res: computed.res,
    spd: computed.spd,
    bonusStats,
    freePoints,
    taba: 0,
    shield: 0,
    passive: JSON.parse(JSON.stringify(tmpl.passive)),
    skills: equipped,
    unlockedSkills,
    yantras: [],
    buffs: [],
    debuffs: [],
    statuses: [],
    cooldowns: {}
  };
}

function grantSpiritXp(spirit, xpAmount) {
  const result = { leveledUp: false, newLevel: spirit.level, newSkills: [], pointsGained: 0 };
  if (!spirit || spirit.level >= MAX_SPIRIT_LEVEL) return result;

  const tmpl = SPIRITS_DB.find(s => s.id === spirit.id);
  spirit.xp = (spirit.xp || 0) + xpAmount;

  while (spirit.xp >= spirit.maxXp && spirit.level < MAX_SPIRIT_LEVEL) {
    spirit.xp -= spirit.maxXp;
    spirit.level += 1;
    spirit.maxXp = spirit.level * 45;
    result.leveledUp = true;
    result.newLevel = spirit.level;

    // ได้รับแต้มอิสระทุก 5 เลเวล
    if (spirit.level % 5 === 0) {
      spirit.freePoints = (spirit.freePoints || 0) + 1;
      result.pointsGained += 1;
    }

    // ปลดล็อกท่าใหม่ตามเลเวล
    if (tmpl && Array.isArray(tmpl.learnset)) {
      if (!Array.isArray(spirit.unlockedSkills)) {
        spirit.unlockedSkills = spirit.skills.map(s => JSON.parse(JSON.stringify(s)));
      }
      tmpl.learnset.forEach(ls => {
        if (ls.lv === spirit.level && !spirit.unlockedSkills.some(u => u.id === ls.id)) {
          const copy = JSON.parse(JSON.stringify(ls));
          spirit.unlockedSkills.push(copy);
          result.newSkills.push(copy);
        }
      });
    }
  }

  if (result.leveledUp) {
    recalcSpiritStats(spirit, false); // อัพเวลแล้วเลือดเต็ม
  }
  return result;
}

function allocateSpiritStatPoint(spirit, statKey) {
  const valid = ['hp', 'patk', 'matk', 'def', 'res', 'spd'];
  if (!spirit || !valid.includes(statKey) || (spirit.freePoints || 0) <= 0) return false;
  if (!spirit.bonusStats) spirit.bonusStats = { hp: 0, patk: 0, matk: 0, def: 0, res: 0, spd: 0 };
  spirit.bonusStats[statKey] = (spirit.bonusStats[statKey] || 0) + STAT_POINT_VALUE;
  spirit.freePoints -= 1;
  recalcSpiritStats(spirit, true);
  if (statKey === 'hp' && spirit.hp > 0) {
    spirit.hp = Math.min(spirit.maxHp, spirit.hp + STAT_POINT_VALUE);
  }
  if (typeof SaveManager !== 'undefined') SaveManager.save();
  return true;
}

function swapEquippedSkill(spirit, slotIdx, skillId) {
  if (!spirit || !Array.isArray(spirit.unlockedSkills) || slotIdx < 0 || slotIdx > 3) return false;
  const target = spirit.unlockedSkills.find(s => s.id === skillId);
  if (!target) return false;
  const existingIdx = spirit.skills.findIndex(s => s.id === skillId);
  if (existingIdx >= 0) {
    // ถ้าใส่อยู่แล้วให้สลับช่องแทน
    const tmp = spirit.skills[slotIdx];
    spirit.skills[slotIdx] = spirit.skills[existingIdx];
    spirit.skills[existingIdx] = tmp;
  } else {
    spirit.skills[slotIdx] = JSON.parse(JSON.stringify(target));
  }
  if (typeof SaveManager !== 'undefined') SaveManager.save();
  return true;
}