// ==========================================
// ฐานข้อมูล 6 ผู้ใช้เร้นภพ, ค่ายกลพ้องจิต (2/3), อาคมบัญชา & ขั้นบารมีเลือกสาย A/B (VeiRalm v0.4.2)
// ==========================================

const MASTER_TIER_COSTS = {
  2: 60,   // เลื่อนขั้น 1 -> 2 ใช้ 60 ⭐
  3: 120   // เลื่อนขั้น 2 -> 3 ใช้ 120 ⭐
};

const MASTERS_DB = {
  white_mage: {
    id: 'white_mage',
    name: 'หมอผีสายขาว',
    icon: '🕯️',
    tribe: 'วิสุทธิ์',
    basePassive: 'ท่าและไอเทมฟื้นฟูแรงขึ้น +15% และลดโอกาสติดสถานะผิดปกติทั้งทีม 25%',
    resonance: {
      name: 'ค่ายกลพุทธคุณ',
      desc: 'ทีมลงสนามได้ DEF & RES +10%'
    },
    command: {
      name: 'สวดชยันโต',
      icon: '🙏',
      desc: 'ล้างดีบัพและสถานะผิดปกติให้ฝั่งเราทั้งหมดในสนาม พร้อมฟื้น HP 15%',
      needsTarget: false
    },
    tier2: {
      A: { id: '2A', name: 'สาย A: เมตตาธรรม', desc: 'ท่าและไอเทมฟื้นฟูแรงขึ้นเพิ่มเป็น +25%' },
      B: { id: '2B', name: 'สาย B: เกราะพุทธคุณ', desc: 'ลดโอกาสติดสถานะผิดปกติทั้งทีมเพิ่มเป็น 40%' }
    },
    tier3: {
      A: { id: '3A', name: 'สาย A: มหากันภัย', desc: 'สวดชยันโตแถมบัพกันดีบัพ/สถานะ 100% ให้ทั้งทีม (1 เทิร์น)' },
      B: { id: '3B', name: 'สาย B: ปราการธรรม', desc: 'สวดชยันโตแถมโล่ป้องกัน 12% Max HP ให้ทั้งทีม' }
    }
  },

  undertaker: {
    id: 'undertaker',
    name: 'สัปเหร่ออาคม',
    icon: '⚰️',
    tribe: 'ภูติพราย',
    basePassive: 'สลับตัวจากกรุกลางฉากสู้ฟรีไม่เสียเทิร์น (1 ครั้ง/ศึก) และสลายเร้นภพซ้ำ/เกินกรุได้แต้มตบะเพิ่ม +25 ⭐',
    resonance: {
      name: 'ค่ายกลอาฆาต',
      desc: 'เร้นภพฝั่งเราที่ HP ต่ำกว่า 50% ได้ P.ATK & M.ATK +15%'
    },
    command: {
      name: 'เบิกโลงปลุกพราย',
      icon: '⚰️',
      desc: 'เลือก 1 เป้าหมาย: เติมตบะ +30% & ฟื้น HP 20% (หากเลือกตัวที่หมดสติ จะชุบกลับมาพร้อม HP 30%)',
      needsTarget: 'allyOrDead'
    },
    tier2: {
      A: { id: '2A', name: 'สาย A: ชำนาญโลง', desc: 'สลับตัวจากกรุไม่เสียเทิร์นเพิ่มเป็น 2 ครั้งต่อศึก' },
      B: { id: '2B', name: 'สาย B: ปลุกวิญญาณ', desc: 'เร้นภพที่สลับจากกรุเข้าสนามได้รับเกจตบะ +25% ทันที' }
    },
    tier3: {
      A: { id: '3A', name: 'สาย A: แรงอาฆาต', desc: 'เบิกโลงปลุกพรายแถมเพิ่ม P.ATK & M.ATK +20% ให้เป้าหมาย (2 เทิร์น)' },
      B: { id: '3B', name: 'สาย B: คืนชีพสมบูรณ์', desc: 'หากใช้เบิกโลงปลุกพรายชุบชีวิต เป้าหมายจะกลับมาพร้อม HP 60%' }
    }
  },

  occultist: {
    id: 'occultist',
    name: 'จอมขมังเวทย์',
    icon: '🔮',
    tribe: 'ไสย',
    basePassive: 'ดีบัพและสถานะ พิษ/ไฟไหม้/ต้องสาป/ขวัญผวา ที่ทีมเราแปะใส่อยู่นานขึ้น +1 เทิร์น (ไม่รวม Stun/ผีอำ)',
    resonance: {
      name: 'ค่ายกลคุณไสย',
      desc: 'โจมตีศัตรูที่ติดดีบัพหรือสถานะผิดปกติแรงขึ้น +10%'
    },
    command: {
      name: 'ปล่อยของต้องห้าม',
      icon: '🕸️',
      desc: 'ลด DEF & RES ศัตรูที่ล็อกเป้า -25% (2 เทิร์น) และสุ่มแปะสถานะพิษหรือไฟไหม้',
      needsTarget: false
    },
    tier2: {
      A: { id: '2A', name: 'สาย A: อาถรรพ์ฝังลึก', desc: 'ดีบัพและสถานะพิษ/ไฟไหม้/ต้องสาป/ขวัญผวา อยู่นานขึ้นรวมเป็น +2 เทิร์น' },
      B: { id: '2B', name: 'สาย B: พิษร้ายแรง', desc: 'ดาเมจพิษและไฟไหม้ที่ศัตรูได้รับแรงขึ้น +30%' }
    },
    tier3: {
      A: { id: '3A', name: 'สาย A: ห่าคุณไสย', desc: 'ปล่อยของต้องห้ามส่งผลใส่ศัตรูทั้งหมดในสนามพร้อมกัน' },
      B: { id: '3B', name: 'สาย B: คำสาปปิดตาย', desc: 'ปล่อยของต้องห้ามลด DEF/RES เป็น -35% และแปะ "ต้องสาป" (หากศัตรูติดพิษ/ไฟอยู่แล้วจะระเบิดดาเมจ 12% Max HP ทันที)' }
    }
  },

  forest_medium: {
    id: 'forest_medium',
    name: 'ร่างทรงพนไพร',
    icon: '🌿',
    tribe: 'พนไพร',
    basePassive: 'ใช้ไอเทมหมวดรักษา/บัพมีโอกาส 20% ไม่เสียจำนวน และจบศึกสุ่มเก็บว่านฟรี 1 ชิ้น (โอกาส 50%)',
    resonance: {
      name: 'ค่ายกลพงไพร',
      desc: 'ผลโบนัสดาเมจและฮีลจากอาณาเขตฝั่งเราแรงขึ้น +10%'
    },
    command: {
      name: 'เบิกไพรคุ้มเกล้า',
      icon: '🌳',
      desc: 'เพิ่ม DEF & RES ฝั่งเราทั้งหมดในสนาม +20% (2 เทิร์น) พร้อมฟื้น HP 10%',
      needsTarget: false
    },
    tier2: {
      A: { id: '2A', name: 'สาย A: คลังว่านไม่พร่อง', desc: 'โอกาสไม่เสียไอเทมหมวดรักษา/บัพเมื่อกดใช้ เพิ่มเป็น 35%' },
      B: { id: '2B', name: 'สาย B: ลมปราณพักฟื้น', desc: 'เร้นภพที่พักอยู่ในกรุสำรอง (3 ตัว) ฟื้น HP 15% อัตโนมัติหลังจบทุกศึก' }
    },
    tier3: {
      A: { id: '3A', name: 'สาย A: อัญเชิญไพรพฤกษ์', desc: 'เบิกไพรคุ้มเกล้าแถมกางอาณาเขต "อาถรรพ์ไพรพฤกษ์" ทันที (หากยังไม่มีอาณาเขต)' },
      B: { id: '3B', name: 'สาย B: คืนจังหวะธรรมชาติ', desc: 'เบิกไพรคุ้มเกล้าแถมลดคูลดาวน์สกิลทั้งหมดของทีมเราในสนามลง 1 รอบ' }
    }
  },

  guardian_hunter: {
    id: 'guardian_hunter',
    name: 'พรานอาคม',
    icon: '🏹',
    tribe: 'เดรัจฉาน',
    basePassive: 'โอกาสสะกดวิญญาณ +15% และเมื่อสะกดเร้นภพสำเร็จได้รับเงินปากผีเพิ่ม +25 💰',
    resonance: {
      name: 'ค่ายกลนักล่า',
      desc: 'โจมตีจำพรรค์ที่ชนะทาง (x2 / x4) แรงขึ้นอีก +10%'
    },
    command: {
      name: 'เพ่งจิตจับตาย',
      icon: '🎯',
      desc: 'มาร์กศัตรูเป้าหมายที่ล็อกอยู่ การโจมตีครั้งถัดไปของทีมเราใส่เป้านั้นการันตีคริ + เจาะ DEF/RES 20%',
      needsTarget: false
    },
    tier2: {
      A: { id: '2A', name: 'สาย A: มือฉมังผนึก', desc: 'โอกาสสะกดวิญญาณเพิ่มเป็น +25% และรับเงินเมื่อจับสำเร็จเป็น +40 💰' },
      B: { id: '2B', name: 'สาย B: ลูกศรทะลวง', desc: 'ท่าโจมตีเป้าหมายเดี่ยวของทีมเราเจาะ DEF/RES 10% เสมอ' }
    },
    tier3: {
      A: { id: '3A', name: 'สาย A: ทำลายเกราะ', desc: 'เพ่งจิตจับตายแถมลด DEF & RES เป้าหมาย -25% (2 เทิร์น)' },
      B: { id: '3B', name: 'สาย B: บ่วงสะกดวิญญาณ', desc: 'เพ่งจิตจับตายแถมเพิ่มโอกาสสะกดวิญญาณใส่เป้านั้นอีก +25% จนกว่าจะถูกตี' }
    }
  },

  mystic_oracle: {
    id: 'mystic_oracle',
    name: 'โหราจารย์เร้นลับ',
    icon: '🎴',
    tribe: 'ลี้ลับ',
    basePassive: 'เพิ่มอัตราคริติคอลให้ทีม +8% ตลอดศึก และรับส่วนลดตลาดผีบอก 15%',
    resonance: {
      name: 'ค่ายกลชะตาฟ้า',
      desc: 'เพิ่ม SPD ทีมเรา +10% ใน 2 เทิร์นแรกของศึก'
    },
    command: {
      name: 'พลิกดวงชะตา',
      icon: '🎴',
      desc: 'ล้างบัฟทั้งหมดของศัตรูทั้งสนาม และเพิ่มอัตราคริติคอลให้ทีมเรา +20% (2 เทิร์น)',
      needsTarget: false
    },
    tier2: {
      A: { id: '2A', name: 'สาย A: ชิงฤกษ์เปิดเกม', desc: 'เพิ่ม SPD ทีมเราใน 2 เทิร์นแรกเป็น +25% (ทำงานทันทีแม้ไม่ครบค่ายกล)' },
      B: { id: '2B', name: 'สาย B: ดวงเศรษฐี', desc: 'ได้รับเงินปากผีหลังจบศึกเพิ่ม +15% และลดราคาร้านค้าเป็น 20%' }
    },
    tier3: {
      A: { id: '3A', name: 'สาย A: ถ่วงชะตา', desc: 'พลิกดวงชะตาแถมลด SPD ศัตรูทั้งสนาม -20% (2 เทิร์น)' },
      B: { id: '3B', name: 'สาย B: เปิดจักรวาล', desc: 'พลิกดวงชะตาแถมเติมเกจตบะให้ทีมเราในสนามทั้งหมด +15%' }
    }
  }
};

// ==========================================
// MasterEngine: ตัวคำนวณ Passive, ค่ายกลพ้องจิต (2/3) และอัปเกรดขั้นบารมี
// ==========================================
const MasterEngine = {
  ensureProgress() {
    if (!GameState.masterProgress || typeof GameState.masterProgress !== 'object') {
      GameState.masterProgress = { tier: 1, t2: null, t3: null };
    }
    return GameState.masterProgress;
  },

  resetProgress() {
    GameState.masterProgress = { tier: 1, t2: null, t3: null };
  },

  getMaster() {
    const id = GameState.master && GameState.master.id;
    return MASTERS_DB[id] || MASTERS_DB.white_mage;
  },

  getTier() {
    return this.ensureProgress().tier || 1;
  },

  hasBranch(code) {
    const p = this.ensureProgress();
    return p.t2 === code || p.t3 === code;
  },

  getCommandCooldownMax() {
    return this.getTier() >= 2 ? 3 : 4;
  },

  // เช็กค่ายกลพ้องจิต: มีเร้นภพที่ยังมีชีวิตในทีมลงสนาม ตรงจำพรรค์สำนักอย่างน้อย 2 ตน
  getResonanceInfo(teamList = null) {
    const m = this.getMaster();
    const list = teamList || GameState.team || [];
    const alive = list.filter(u => u && u.hp > 0);
    const matchCount = alive.filter(u => {
      const trs = Array.isArray(u.tribes) ? u.tribes : [u.tribe];
      return trs.includes(m.tribe);
    }).length;
    return {
      active: matchCount >= 2,
      count: matchCount,
      tribe: m.tribe,
      name: m.resonance.name,
      desc: m.resonance.desc
    };
  },

  // --- ตัวดึงค่าโบนัสของแต่ละสำนักสำหรับ battle.js / map_and_events.js ---
  getHealBonus() {
    if (this.getMaster().id !== 'white_mage') return 0;
    return this.hasBranch('2A') ? 0.25 : 0.15;
  },

  getStatusResistBonus() {
    if (this.getMaster().id !== 'white_mage') return 0;
    return this.hasBranch('2B') ? 0.40 : 0.25;
  },

  getResonanceDefResBonus(team) {
    if (this.getMaster().id !== 'white_mage') return 0;
    return this.getResonanceInfo(team).active ? 0.10 : 0;
  },

  getFreeSwitchLimit() {
    if (this.getMaster().id !== 'undertaker') return 0;
    return this.hasBranch('2A') ? 2 : 1;
  },

  getSwitchInTaba() {
    if (this.getMaster().id !== 'undertaker') return 0;
    return this.hasBranch('2B') ? 25 : 0;
  },

  getUndertakerLowHpAtkBonus(unit, team) {
    if (this.getMaster().id !== 'undertaker') return 0;
    if (!unit || unit.hp >= unit.maxHp * 0.5) return 0;
    return this.getResonanceInfo(team).active ? 0.15 : 0;
  },

  getDuplicateKarmaBonus() {
    return this.getMaster().id === 'undertaker' ? 25 : 0;
  },

  getDebuffExtraTurns() {
    if (this.getMaster().id !== 'occultist') return 0;
    return this.hasBranch('2A') ? 2 : 1;
  },

  getDotDamageMultiplier() {
    if (this.getMaster().id !== 'occultist') return 1.0;
    return this.hasBranch('2B') ? 1.30 : 1.0;
  },

  getOccultistDebuffedDmgBonus(team) {
    if (this.getMaster().id !== 'occultist') return 0;
    return this.getResonanceInfo(team).active ? 0.10 : 0;
  },

  getNoConsumeItemChance() {
    if (this.getMaster().id !== 'forest_medium') return 0;
    return this.hasBranch('2A') ? 0.35 : 0.20;
  },

  getBenchPostBattleHeal() {
    if (this.getMaster().id !== 'forest_medium') return 0;
    return this.hasBranch('2B') ? 0.15 : 0;
  },

  getDomainBonus(team) {
    if (this.getMaster().id !== 'forest_medium') return 0;
    return this.getResonanceInfo(team).active ? 0.10 : 0;
  },

  getCaptureBonus() {
    if (this.getMaster().id !== 'guardian_hunter') return 0;
    return this.hasBranch('2A') ? 0.25 : 0.15;
  },

  getCaptureGoldBonus() {
    if (this.getMaster().id !== 'guardian_hunter') return 0;
    return this.hasBranch('2A') ? 40 : 25;
  },

  getSingleTargetPierce() {
    if (this.getMaster().id !== 'guardian_hunter') return 0;
    return this.hasBranch('2B') ? 0.10 : 0;
  },

  getSuperEffectiveBonus(team) {
    if (this.getMaster().id !== 'guardian_hunter') return 0;
    return this.getResonanceInfo(team).active ? 0.10 : 0;
  },

  getTeamCritBonus() {
    return this.getMaster().id === 'mystic_oracle' ? 0.08 : 0;
  },

  getEarlySpdBonus(turn, team) {
    if (this.getMaster().id !== 'mystic_oracle' || turn > 2) return 0;
    if (this.hasBranch('2A')) return 0.25;
    return this.getResonanceInfo(team).active ? 0.10 : 0;
  },

  getVictoryGoldBonusRate() {
    if (this.getMaster().id !== 'mystic_oracle') return 0;
    return this.hasBranch('2B') ? 0.15 : 0;
  },

  getShopDiscount(itemCat = 'all') {
    const id = this.getMaster().id;
    if (id === 'mystic_oracle') return this.hasBranch('2B') ? 0.20 : 0.15;
    if (id === 'guardian_hunter' && itemCat === 'seal' && this.hasBranch('2A')) return 0.25;
    return 0;
  },

  // เช็กว่าตอนนี้มีแต้มตบะพอเลื่อนขั้นได้ไหม (ใช้แสดงจุดแจ้งเตือนบนปุ่มหน้าแผนที่)
  canUpgradeNow() {
    const tier = this.getTier();
    if (tier >= 3) return false;
    const nextCost = MASTER_TIER_COSTS[tier + 1];
    return (GameState.karma || 0) >= nextCost;
  },

  // กดอัปเกรดขั้นบารมีเลือกสาย A หรือ B
  upgradeTier(nextTier, branchKey) {
    const p = this.ensureProgress();
    if (p.tier !== nextTier - 1) return false;
    const cost = MASTER_TIER_COSTS[nextTier];
    if ((GameState.karma || 0) < cost) {
      showToast(`แต้มตบะไม่พอครับ (ต้องการ ${cost} ⭐)`, 'warn');
      return false;
    }

    GameState.karma -= cost;
    p.tier = nextTier;
    if (nextTier === 2) p.t2 = `2${branchKey}`;
    if (nextTier === 3) p.t3 = `3${branchKey}`;

    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('win');
    if (typeof SaveManager !== 'undefined') SaveManager.save();

    const m = this.getMaster();
    const picked = nextTier === 2 ? m.tier2[branchKey] : m.tier3[branchKey];
    showToast(`👑 เลื่อนขั้นบารมีเป็นขั้น ${nextTier} สำเร็จ! (${picked.name})`, 'success');
    this.openUpgradeModal();
    if (typeof UI !== 'undefined' && !BattleEngine.state.active) {
      // อัปเดตแถบด้านบนของแผนที่ให้แต้มตบะเปลี่ยนทันที
      const modal = document.getElementById('modal-root');
      const savedHtml = modal ? modal.innerHTML : null;
      UI.renderMapScreen();
      if (savedHtml) UI.showModal(savedHtml);
    }
    return true;
  },

  // หน้าต่างดูข้อมูลและเลื่อนขั้นบารมีผู้ใช้เร้นภพ (เปิดได้จากหน้าแผนที่)
  openUpgradeModal() {
    const m = this.getMaster();
    const p = this.ensureProgress();
    const res = this.getResonanceInfo();
    const karma = GameState.karma || 0;

    const renderBranchCard = (tierNum, key, obj) => {
      const code = `${tierNum}${key}`;
      const isOwned = (tierNum === 2 && p.t2 === code) || (tierNum === 3 && p.t3 === code);
      const isOtherOwned = (tierNum === 2 && p.t2 && p.t2 !== code) || (tierNum === 3 && p.t3 && p.t3 !== code);
      const cost = MASTER_TIER_COSTS[tierNum];
      const canBuy = (p.tier === tierNum - 1) && (karma >= cost);
      const isLockedPrev = p.tier < tierNum - 1;

      let cardCls = 'bg-slate-800/80 border-slate-700';
      if (isOwned) cardCls = 'bg-amber-950/60 border-amber-400 ring-1 ring-amber-400/60';
      else if (isOtherOwned || isLockedPrev) cardCls = 'bg-slate-900/60 border-slate-800 opacity-50';

      return `
        <div class="p-3 rounded-xl border flex flex-col justify-between gap-2 ${cardCls}">
          <div>
            <div class="font-bold text-xs ${isOwned ? 'text-amber-300' : 'text-slate-100'}">${obj.name}</div>
            <div class="text-[11px] text-slate-300 mt-1 leading-relaxed">${obj.desc}</div>
          </div>
          ${isOwned
            ? `<div class="text-[11px] font-bold text-emerald-300">✅ ปลดล็อกสายนี้แล้ว</div>`
            : isOtherOwned
              ? `<div class="text-[10px] text-slate-500">เลือกอีกสายไปแล้ว</div>`
              : isLockedPrev
                ? `<div class="text-[10px] text-slate-500">🔒 ต้องผ่านขั้น ${tierNum - 1} ก่อน</div>`
                : `<button onclick="MasterEngine.upgradeTier(${tierNum}, '${key}')" ${canBuy ? '' : 'disabled'}
                    class="w-full py-1.5 rounded-lg text-xs font-bold transition ${
                      canBuy
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                        : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    }">
                    ${canBuy ? `✨ เลือกสายนี้ (${cost} ⭐)` : `ต้องการ ${cost} ⭐ (มี ${karma})`}
                  </button>`
          }
        </div>
      `;
    };

    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-amber-500/60 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 shadow-2xl">
          <div class="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 class="text-xl font-bold text-amber-300 flex items-center gap-2">
                <span>${m.icon} ${m.name}</span>
                <span class="px-2 py-0.5 rounded-full bg-amber-950 border border-amber-400/60 text-xs text-amber-200">บารมีขั้น ${p.tier}/3</span>
              </h3>
              <div class="text-xs text-slate-400 mt-0.5">แต้มตบะคงเหลือ: <b class="text-indigo-300">${karma} ⭐</b> • คูลดาวน์อาคมบัญชาปัจจุบัน: <b class="text-amber-200">${this.getCommandCooldownMax()} รอบ</b></div>
            </div>
            <button onclick="UI.closeModal()" class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs">ปิด ✕</button>
          </div>

          <!-- ขั้น 1: ความสามารถพื้นฐาน + ค่ายกลพ้องจิต + อาคมบัญชา -->
          <div class="space-y-2 mb-4">
            <div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs space-y-1.5">
              <div><b class="text-amber-300">🌟 Passive สำนัก:</b> <span class="text-slate-200">${m.basePassive}</span></div>
              <div>
                <b class="text-cyan-300">🔥 อาคมบัญชา — ${m.command.icon} ${m.command.name} (CD ${this.getCommandCooldownMax()} รอบ • ไม่เสียเทิร์น):</b>
                <span class="text-slate-200">${m.command.desc}</span>
              </div>
              <div class="pt-1 border-t border-slate-700/60 flex items-center justify-between flex-wrap gap-1">
                <span><b class="${res.active ? 'text-emerald-300' : 'text-slate-400'}">✨ ${res.name} (จำพรรค์ ${res.tribe} ${res.count}/2):</b> ${res.desc}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${res.active ? 'bg-emerald-950 border border-emerald-400 text-emerald-200' : 'bg-slate-900 border border-slate-700 text-slate-400'}">
                  ${res.active ? '✅ กำลังทำงาน' : 'ยังไม่ครบ 2 ตนในสนาม'}
                </span>
              </div>
            </div>
          </div>

          <!-- ขั้น 2 -->
          <div class="mb-4">
            <div class="text-xs font-bold text-cyan-300 mb-2">⬆️ บารมีขั้น 2 (ใช้ ${MASTER_TIER_COSTS[2]} ⭐ — ลด CD อาคมบัญชาเหลือ 3 รอบ + เลือก 1 สาย)</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${renderBranchCard(2, 'A', m.tier2.A)}
              ${renderBranchCard(2, 'B', m.tier2.B)}
            </div>
          </div>

          <!-- ขั้น 3 -->
          <div>
            <div class="text-xs font-bold text-amber-300 mb-2">👑 บารมีขั้น 3 (ใช้ ${MASTER_TIER_COSTS[3]} ⭐ — ปลุกพลังอาคมบัญชา เลือก 1 สาย)</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${renderBranchCard(3, 'A', m.tier3.A)}
              ${renderBranchCard(3, 'B', m.tier3.B)}
            </div>
          </div>
        </div>
      </div>
    `;
    UI.showModal(html);
  }
};
