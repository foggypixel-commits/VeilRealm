// ==========================================
// ระบบบารมี 5 ขั้น (6 สำนัก) + บารมีอนันต์ (ข้อ 1) + พิธีบูชา 2 อย่าง (ข้อ 3) (VeiRalm v0.5.0)
// โหลดต่อจาก js/masters_db.js เพื่อต่อยอดข้อมูล 6 สำนักเดิมโดยไม่ต้องแก้ไฟล์ masters_db.js
// ==========================================

const BARAMI_MAX_TIER = 5;
const BARAMI_TIER_COSTS = { 2: 50, 3: 100, 4: 160, 5: 230 };
const PARAGON_BASE_COST = 100;
const PARAGON_STEP_COST = 30;
const RITUAL_FULL_TABA_COST = 80;
const RITUAL_MASS_REVIVE_COST = 100;

// ข้อมูลผังบารมีขั้น 3 (อัปเกรดค่ายกลพ้องจิต) และขั้น 5 (ปฐมอาคม) สำหรับทั้ง 6 สำนัก
const BARAMI_V5_EXTRAS = {
  white_mage: {
    tier3: {
      A: { id: '3A', name: 'สาย A: ค่ายกลเดี่ยววิสุทธิ์', desc: 'ลดเงื่อนไขค่ายกลพ้องจิตเหลือเพียง 1 ตน (1/3) และทีมได้รับต้านทานสถานะเพิ่มอีก +15%' },
      B: { id: '3B', name: 'สาย B: กำแพงอาคมศักดิ์สิทธิ์', desc: 'เมื่อค่ายกลทำงาน เสริม DEF/RES เพิ่มอีก +10% (รวม +20%) และเปิดศึกทีมทุกคนได้โล่ 10% Max HP' }
    },
    tier5: {
      A: { id: '5A', name: 'สาย A: สวดมหาชยันโต (CD 2)', desc: 'ลดคูลดาวน์อาคมบัญชาเหลือ 2 รอบ และเมื่อกดใช้อาคมบัญชา เติมเกจตบะทั้งทีม +15%' },
      B: { id: '5B', name: 'สาย B: อาภรณ์วิสุทธิ์นิรันดร์', desc: 'เปิดศึกทุกครั้งทั้งทีมเริ่มด้วยเกจตบะ +50% และโล่ศักดิ์สิทธิ์ 15% Max HP' }
    }
  },
  undertaker: {
    tier3: {
      A: { id: '3A', name: 'สาย A: ประตูป่าช้าเปิดกว้าง', desc: 'ลดเงื่อนไขค่ายกลพ้องจิตเหลือเพียง 1 ตน (1/3) และเพิ่มสิทธิ์สลับตัวฟรีอีก +1 ครั้ง/ศึก' },
      B: { id: '3B', name: 'สาย B: พรายแค้นสะท้านภพ', desc: 'เมื่อค่ายกลทำงาน ขยายเงื่อนไขเป็น HP ต่ำกว่า 60% ตีแรงขึ้นรวมเป็น +30% และดูดเลือด +10%' }
    },
    tier5: {
      A: { id: '5A', name: 'สาย A: เบิกโลงไร้สิ้นสุด (CD 2)', desc: 'ลดคูลดาวน์อาคมบัญชาเหลือ 2 รอบ และเร้นภพที่สลับลงสนามได้เกจตบะเพิ่มอีก +25%' },
      B: { id: '5B', name: 'สาย B: ปลุกกองทัพพราย', desc: 'เปิดศึกทุกครั้งทั้งทีมเริ่มด้วยเกจตบะ +50% และพลังโจมตี +12% ตลอดศึก' }
    }
  },
  occultist: {
    tier3: {
      A: { id: '3A', name: 'สาย A: วงเวทไสยเดี่ยว', desc: 'ลดเงื่อนไขค่ายกลพ้องจิตเหลือเพียง 1 ตน (1/3) และดาเมจพิษ/ไฟไหม้แรงขึ้นอีก +25%' },
      B: { id: '3B', name: 'สาย B: อาถรรพ์ซ้อนทับ', desc: 'เมื่อค่ายกลทำงาน โจมตีใส่ศัตรูที่ติดดีบัพหรือสถานะผิดปกติแรงขึ้นอีก +15% (รวม +25%)' }
    },
    tier5: {
      A: { id: '5A', name: 'สาย A: มนต์ดำไร้หยุดยั้ง (CD 2)', desc: 'ลดคูลดาวน์อาคมบัญชาเหลือ 2 รอบ และศัตรูติดดีบัพ/สถานะนานขึ้นอีก +1 เทิร์น' },
      B: { id: '5B', name: 'สาย B: พิธีเปิดปากผี', desc: 'เปิดศึกทุกครั้งทั้งทีมเริ่มด้วยเกจตบะ +50% และลด DEF/RES ศัตรูทั้งสนาม -15% (2 เทิร์น)' }
    }
  },
  forest_medium: {
    tier3: {
      A: { id: '3A', name: 'สาย A: รากไพรเชื่อมจิต', desc: 'ลดเงื่อนไขค่ายกลพ้องจิตเหลือเพียง 1 ตน (1/3) และพลังอาณาเขตฝั่งเราแรงขึ้นอีก +10% (รวม +20%)' },
      B: { id: '3B', name: 'สาย B: ลมปราณพฤกษา', desc: 'เมื่อค่ายกลทำงาน ประสิทธิภาพฮีลเพิ่มอีก +15% และจบรอบทีมฟื้นฟู HP +5%' }
    },
    tier5: {
      A: { id: '5A', name: 'สาย A: เจ้าป่าคุ้มเกล้า (CD 2)', desc: 'ลดคูลดาวน์อาคมบัญชาเหลือ 2 รอบ และอาณาเขตที่เราสร้างคงอยู่นานขึ้นเป็น 4 รอบ' },
      B: { id: '5B', name: 'สาย B: อัญเชิญพนาอาถรรพ์', desc: 'เปิดศึกทุกครั้งทั้งทีมเริ่มด้วยเกจตบะ +50% และกางอาณาเขต "อาถรรพ์ไพรพฤกษ์" อัตโนมัติทันที' }
    }
  },
  guardian_hunter: {
    tier3: {
      A: { id: '3A', name: 'สาย A: ล่าเดี่ยวไร้เงา', desc: 'ลดเงื่อนไขค่ายกลพ้องจิตเหลือเพียง 1 ตน (1/3) และเจาะเกราะโจมตีเป้าเดี่ยวเพิ่มอีก +10%' },
      B: { id: '3B', name: 'สาย B: คมเขี้ยวทะลุธาตุ', desc: 'เมื่อค่ายกลทำงาน โจมตีชนะทาง (x2/x4) แรงขึ้นอีก +15% (รวม +25%) และเพิ่มโอกาสคริทีม +10%' }
    },
    tier5: {
      A: { id: '5A', name: 'สาย A: จับตายต่อเนื่อง (CD 2)', desc: 'ลดคูลดาวน์อาคมบัญชาเหลือ 2 รอบ และโจมตีเป้าหมายที่ติด 🎯 จับตายแรงขึ้นอีก +15%' },
      B: { id: '5B', name: 'สาย B: ซุ่มยิงเปิดศึก', desc: 'เปิดศึกทุกครั้งทั้งทีมเริ่มด้วยเกจตบะ +50% และติดตรา 🎯 จับตายให้ศัตรูตัวแรก (หรือบอส) ทันที' }
    }
  },
  mystic_oracle: {
    tier3: {
      A: { id: '3A', name: 'สาย A: ญาณทิพย์ไร้กรอบ', desc: 'ลดเงื่อนไขค่ายกลพ้องจิตเหลือเพียง 1 ตน (1/3) และเพิ่ม SPD ช่วง 2 เทิร์นแรกอีก +15%' },
      B: { id: '3B', name: 'สาย B: ดวงชะตาเหนือฟ้า', desc: 'เมื่อค่ายกลทำงาน โอกาสคริทั้งทีมเพิ่มอีก +15% และตัวคูณดาเมจคริแรงขึ้น +15%' }
    },
    tier5: {
      A: { id: '5A', name: 'สาย A: ลิขิตฟ้าพลิกกลับ (CD 2)', desc: 'ลดคูลดาวน์อาคมบัญชาเหลือ 2 รอบ และเมื่อกดใช้อาคมบัญชา ลดคูลดาวน์สกิลทีม 1 รอบ' },
      B: { id: '5B', name: 'สาย B: นิมิตเปิดม่าน', desc: 'เปิดศึกทุกครั้งทั้งทีมเริ่มด้วยเกจตบะ +50% และเสริมคริทั้งทีม +20% (2 เทิร์น) ทันที' }
    }
  }
};

// ------------------------------------------
// 1. อัปเกรดตารางราคา MASTER_TIER_COSTS และฐานข้อมูล MASTERS_DB เป็น 5 ขั้น
// ------------------------------------------
(function upgradeMastersDbAndEngineTo5Tiers() {
  if (typeof MASTER_TIER_COSTS !== 'undefined' && MASTER_TIER_COSTS) {
    MASTER_TIER_COSTS[2] = BARAMI_TIER_COSTS[2];
    MASTER_TIER_COSTS[3] = BARAMI_TIER_COSTS[3];
    MASTER_TIER_COSTS[4] = BARAMI_TIER_COSTS[4];
    MASTER_TIER_COSTS[5] = BARAMI_TIER_COSTS[5];
  } else {
    window.MASTER_TIER_COSTS = { ...BARAMI_TIER_COSTS };
  }

  if (typeof MASTERS_DB !== 'undefined' && MASTERS_DB) {
    Object.keys(MASTERS_DB).forEach(id => {
      const m = MASTERS_DB[id];
      const extra = BARAMI_V5_EXTRAS[id];
      if (!m || !extra || m._v5Upgraded) return;

      // ย้ายปลุกพลังอาคมบัญชาเดิม (tier3) ไปไว้ที่ขั้น 4 (tier4)
      const oldT3 = m.tier3 ? JSON.parse(JSON.stringify(m.tier3)) : {
        A: { id: '4A', name: 'สาย A: ปลุกพลังอาคมบัญชา', desc: 'เพิ่มพลังอาคมบัญชาสาย A' },
        B: { id: '4B', name: 'สาย B: ปลุกพลังอาคมบัญชา', desc: 'เพิ่มพลังอาคมบัญชาสาย B' }
      };
      if (oldT3.A) oldT3.A.id = '4A';
      if (oldT3.B) oldT3.B.id = '4B';

      m.tier4 = oldT3;
      m.tier3 = extra.tier3;
      m.tier5 = extra.tier5;
      m._v5Upgraded = true;
    });
  }

  if (typeof MasterEngine === 'undefined') return;
  const orig = { ...MasterEngine };

  Object.assign(MasterEngine, {
    MAX_TIER: BARAMI_MAX_TIER,
    _activeModalTab: 'tiers',

    ensureProgress() {
      if (typeof orig.ensureProgress === 'function') {
        try { orig.ensureProgress.call(MasterEngine); } catch (e) {}
      }
      if (!GameState.masterProgress || typeof GameState.masterProgress !== 'object') {
        GameState.masterProgress = { tier: 1, t2: null, t3: null, branches: [] };
      }
      const p = GameState.masterProgress;
      if (typeof p.tier !== 'number' || p.tier < 1) p.tier = 1;
      if (!Array.isArray(p.branches)) p.branches = [];

      // ซิงก์ค่าขั้น 2 เดิม (p.t2 = '2A'/'2B') เข้า branches เสมอ
      if (p.t2 && !p.branches.includes(p.t2)) {
        p.branches.push(p.t2);
      }

      // ย้ายเซฟเก่า (ระบบ 3 ขั้นเดิม): คืนแต้มขั้น 3 เดิม (120 ⭐) ให้ผู้เล่นเลือกขั้น 3 และ 4 ใหม่ได้ไม่บั๊ก
      if (!p.v5Migrated) {
        const hadOldT3 = !!(p.t3 || p.branches.includes('3A') || p.branches.includes('3B'));
        if (p.tier === 3 && hadOldT3) {
          p.t3 = null;
          p.branches = p.branches.filter(b => b !== '3A' && b !== '3B');
          p.tier = 2;
          GameState.karma = (GameState.karma || 0) + 120;
        }
        p.v5Migrated = true;
      }

      if (typeof p.paragonCount !== 'number') p.paragonCount = 0;
      if (typeof p.paragonBuffStacks !== 'number') p.paragonBuffStacks = 0;
      if (typeof p.ritualFullTaba !== 'boolean') p.ritualFullTaba = false;
      if (typeof p.ritualReviveUsedAct !== 'number') p.ritualReviveUsedAct = 0;

      return p;
    },

    resetProgress() {
      if (typeof orig.resetProgress === 'function') {
        try { orig.resetProgress.call(MasterEngine); } catch (e) {}
      }
      GameState.masterProgress = {
        tier: 1,
        t2: null,
        t3: null,
        branches: [],
        v5Migrated: true,
        paragonCount: 0,
        paragonBuffStacks: 0,
        ritualFullTaba: false,
        ritualReviveUsedAct: 0
      };
      return GameState.masterProgress;
    },

    getTier() {
      const p = this.ensureProgress();
      return Math.min(BARAMI_MAX_TIER, Math.max(1, p.tier || 1));
    },

    hasBranch(code) {
      const p = this.ensureProgress();
      return (Array.isArray(p.branches) && p.branches.includes(code)) || p.t2 === code;
    },

    // เช็กสายปลุกพลังอาคมบัญชา (ขั้น 4: 'A' หรือ 'B')
    hasCommandBranch(letter) {
      return this.hasBranch(`4${letter}`);
    },

    getNextTierCost() {
      const tier = this.getTier();
      if (tier >= BARAMI_MAX_TIER) return null;
      return BARAMI_TIER_COSTS[tier + 1] || null;
    },

    getParagonCost() {
      const p = this.ensureProgress();
      return PARAGON_BASE_COST + (p.paragonCount || 0) * PARAGON_STEP_COST;
    },

    isRitualFullTabaArmed() {
      const p = this.ensureProgress();
      return !!p.ritualFullTaba;
    },

    consumeRitualFullTaba() {
      const p = this.ensureProgress();
      if (p.ritualFullTaba) {
        p.ritualFullTaba = false;
        return true;
      }
      return false;
    },

    canUseMassReviveRitual() {
      const p = this.ensureProgress();
      return p.ritualReviveUsedAct !== (GameState.act || 1);
    },

    canUpgradeNow() {
      const karma = GameState.karma || 0;
      const nextCost = this.getNextTierCost();
      if (nextCost !== null) return karma >= nextCost;
      return karma >= this.getParagonCost();
    },

    // คูลดาวน์อาคมบัญชา: ขั้น 1 = 4 รอบ | ขั้น 2-4 = 3 รอบ | ขั้น 5A = 2 รอบ
    getCommandCooldownMax() {
      if (this.hasBranch('5A')) return 2;
      if (this.getTier() >= 2) return 3;
      return 4;
    },

    // ค่ายกลพ้องจิต (ขั้น 3A ลดเงื่อนไขจาก 2/3 เหลือ 1/3)
    getResonanceInfo(teamList = null) {
      const m = this.getMaster();
      const list = teamList || GameState.team || [];
      const alive = list.filter(u => u && u.hp > 0);
      const count = alive.filter(u => {
        const trs = Array.isArray(u.tribes) ? u.tribes : [u.tribe];
        return trs.includes(m.tribe);
      }).length;
      const required = this.hasBranch('3A') ? 1 : 2;
      return {
        active: count >= required,
        count,
        required,
        tribe: m.tribe,
        name: m.resonance.name,
        desc: m.resonance.desc
      };
    },

    // ------------------------------------------
    // โบนัสสเตตัสและการต่อสู้ (รวมขั้น 1-2 เดิม + ขั้น 3, 5 + บารมีอนันต์)
    // ------------------------------------------
    getParagonAtkBonus() {
      const p = this.ensureProgress();
      return (p.paragonBuffStacks || 0) * 0.04;
    },

    getParagonHpBonusPct() {
      const p = this.ensureProgress();
      return (p.paragonBuffStacks || 0) * 0.06;
    },

    applyParagonHpToSpirit(sp) {
      if (!sp) return;
      const p = this.ensureProgress();
      const targetStacks = p.paragonBuffStacks || 0;
      const applied = sp._paragonHpStacksApplied || 0;
      const diff = targetStacks - applied;
      if (diff <= 0) return;

      const gain = Math.max(1, Math.round(sp.maxHp * (diff * 0.06)));
      sp.maxHp += gain;
      if (sp.hp > 0) sp.hp = Math.min(sp.maxHp, sp.hp + gain);
      sp._paragonHpStacksApplied = targetStacks;
    },

    getResonanceDefResBonus(team) {
      if (this.getMaster().id !== 'white_mage') return 0;
      if (!this.getResonanceInfo(team).active) return 0;
      return this.hasBranch('3B') ? 0.20 : 0.10;
    },

    getUndertakerLowHpAtkBonus(unit, team) {
      if (this.getMaster().id !== 'undertaker') return 0;
      let val = this.hasBranch('5B') ? 0.12 : 0;
      if (unit && this.getResonanceInfo(team).active) {
        const ratio = unit.hp / unit.maxHp;
        if (this.hasBranch('3B') && ratio < 0.60) val += 0.30;
        else if (ratio < 0.50) val += 0.15;
      }
      return val;
    },

    getUndertakerResonanceLifesteal(unit, team) {
      if (this.getMaster().id === 'undertaker' && this.hasBranch('3B') && this.getResonanceInfo(team).active && unit && (unit.hp / unit.maxHp) < 0.60) {
        return 0.10;
      }
      return 0;
    },

    getOccultistDebuffedDmgBonus(team) {
      if (this.getMaster().id !== 'occultist') return 0;
      if (!this.getResonanceInfo(team).active) return 0;
      return this.hasBranch('3B') ? 0.25 : 0.10;
    },

    getSuperEffectiveBonus(team) {
      if (this.getMaster().id !== 'guardian_hunter') return 0;
      if (!this.getResonanceInfo(team).active) return 0;
      return this.hasBranch('3B') ? 0.25 : 0.10;
    },

    getDomainBonus(team) {
      if (this.getMaster().id !== 'forest_medium') return 0;
      if (!this.getResonanceInfo(team).active) return 0;
      return this.hasBranch('3A') ? 0.20 : 0.10;
    },

    getDomainDuration() {
      if (this.getMaster().id === 'forest_medium' && this.hasBranch('5A')) return 4;
      return 3;
    },

    getEarlySpdBonus(turn, team) {
      if (this.getMaster().id !== 'mystic_oracle' || turn > 2) return 0;
      let val = this.hasBranch('2A') ? 0.25 : (this.getResonanceInfo(team).active ? 0.10 : 0);
      if (this.hasBranch('3A')) val += 0.15;
      return val;
    },

    getStatusResistBonus() {
      let val = (typeof orig.getStatusResistBonus === 'function') ? orig.getStatusResistBonus.call(MasterEngine) : 0;
      if (this.getMaster().id === 'white_mage' && this.hasBranch('3A') && this.getResonanceInfo(GameState.team).active) {
        val += 0.15;
      }
      return val;
    },

    getFreeSwitchLimit() {
      let val = (typeof orig.getFreeSwitchLimit === 'function') ? orig.getFreeSwitchLimit.call(MasterEngine) : 0;
      if (this.getMaster().id === 'undertaker' && this.hasBranch('3A')) val += 1;
      return val;
    },

    getSwitchInTaba() {
      let val = (typeof orig.getSwitchInTaba === 'function') ? orig.getSwitchInTaba.call(MasterEngine) : 0;
      if (this.getMaster().id === 'undertaker' && this.hasBranch('5A')) val += 25;
      return val;
    },

    getDotDamageMultiplier() {
      let val = (typeof orig.getDotDamageMultiplier === 'function') ? orig.getDotDamageMultiplier.call(MasterEngine) : 1.0;
      if (this.getMaster().id === 'occultist' && this.hasBranch('3A')) val += 0.25;
      return val;
    },

    getDebuffExtraTurns() {
      let val = (typeof orig.getDebuffExtraTurns === 'function') ? orig.getDebuffExtraTurns.call(MasterEngine) : 0;
      if (this.getMaster().id === 'occultist' && this.hasBranch('5A')) val += 1;
      return val;
    },

    getHealBonus() {
      let val = (typeof orig.getHealBonus === 'function') ? orig.getHealBonus.call(MasterEngine) : 0;
      if (this.getMaster().id === 'forest_medium' && this.hasBranch('3B') && this.getResonanceInfo(GameState.team).active) {
        val += 0.15;
      }
      return val;
    },

    getSingleTargetPierce() {
      let val = (typeof orig.getSingleTargetPierce === 'function') ? orig.getSingleTargetPierce.call(MasterEngine) : 0;
      if (this.getMaster().id === 'guardian_hunter' && this.hasBranch('3A')) val += 0.10;
      return val;
    },

    getTeamCritBonus() {
      let val = (typeof orig.getTeamCritBonus === 'function') ? orig.getTeamCritBonus.call(MasterEngine) : 0;
      const m = this.getMaster();
      if (m.id === 'guardian_hunter' && this.hasBranch('3B') && this.getResonanceInfo(GameState.team).active) val += 0.10;
      if (m.id === 'mystic_oracle' && this.hasBranch('3B') && this.getResonanceInfo(GameState.team).active) val += 0.15;
      return val;
    },

    getCritDamageBonus() {
      if (this.getMaster().id === 'mystic_oracle' && this.hasBranch('3B') && this.getResonanceInfo(GameState.team).active) return 0.15;
      return 0;
    },

    getHunterMarkBonusDmg() {
      if (this.getMaster().id === 'guardian_hunter' && this.hasBranch('5A')) return 0.15;
      return 0;
    },

    // ------------------------------------------
    // อัปเกรดขั้นบารมี (2 -> 5), บารมีอนันต์ (ข้อ 1) และพิธีบูชา (ข้อ 3)
    // ------------------------------------------
    upgradeTier(targetTier, letter) {
      const p = this.ensureProgress();
      const curTier = this.getTier();
      if (targetTier !== curTier + 1 || targetTier > BARAMI_MAX_TIER) {
        return showToast('กรุณาเลื่อนขั้นบารมีตามลำดับครับ', 'warn');
      }
      const cost = BARAMI_TIER_COSTS[targetTier];
      if ((GameState.karma || 0) < cost) {
        return showToast(`แต้มบารมีไม่พอ (ต้องการ ${cost} ⭐)`, 'warn');
      }

      GameState.karma -= cost;
      p.tier = targetTier;
      const code = `${targetTier}${letter}`;
      if (!p.branches.includes(code)) p.branches.push(code);
      if (targetTier === 2) p.t2 = code;

      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('win');
      if (typeof SaveManager !== 'undefined') SaveManager.save();
      showToast(`👑 เลื่อนบารมีสู่ขั้น ${targetTier} สำเร็จ!`, 'success');

      if (typeof UI !== 'undefined' && UI.renderMapScreen) UI.renderMapScreen();
      this.openUpgradeModal(targetTier >= BARAMI_MAX_TIER ? 'paragon' : 'tiers');
    },

    buyParagon(mode) {
      const p = this.ensureProgress();
      if (this.getTier() < BARAMI_MAX_TIER) {
        return showToast('ต้องเลื่อนบารมีครบขั้น 5 ก่อนจึงจะปลดล็อกบารมีอนันต์ครับ', 'warn');
      }
      const cost = this.getParagonCost();
      if ((GameState.karma || 0) < cost) {
        return showToast(`แต้มบารมีไม่พอ (ต้องการ ${cost} ⭐)`, 'warn');
      }

      GameState.karma -= cost;
      p.paragonCount = (p.paragonCount || 0) + 1;

      if (mode === 'points') {
        const all = [...(GameState.team || []), ...(GameState.bench || [])].filter(Boolean);
        all.forEach(sp => {
          if (typeof StatPointSystem !== 'undefined') StatPointSystem.ensureBonusStats(sp);
          sp.freePoints = (sp.freePoints || 0) + 3;
        });
        showToast(`✨ บารมีอนันต์! เร้นภพทุกตน (${all.length} ตน) ได้รับ +3 แต้มอิสระ!`, 'success');
      } else {
        p.paragonBuffStacks = (p.paragonBuffStacks || 0) + 1;
        [...(GameState.team || []), ...(GameState.bench || [])].forEach(sp => this.applyParagonHpToSpirit(sp));
        showToast(`✨ บารมีอนันต์ขั้นที่ ${p.paragonBuffStacks}! ทีมถาวร Max HP +6% & P.ATK/M.ATK +4%!`, 'success');
      }

      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('win');
      if (typeof SaveManager !== 'undefined') SaveManager.save();
      if (typeof UI !== 'undefined' && UI.renderMapScreen) UI.renderMapScreen();
      this.openUpgradeModal('paragon');
    },

    castRitualFullTaba() {
      const p = this.ensureProgress();
      if (p.ritualFullTaba) {
        return showToast('เตรียมพิธีปลุกตบะไว้สำหรับศึกถัดไปแล้วครับ', 'info');
      }
      if ((GameState.karma || 0) < RITUAL_FULL_TABA_COST) {
        return showToast(`แต้มบารมีไม่พอ (ต้องการ ${RITUAL_FULL_TABA_COST} ⭐)`, 'warn');
      }

      GameState.karma -= RITUAL_FULL_TABA_COST;
      p.ritualFullTaba = true;

      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('overdrive');
      if (typeof SaveManager !== 'undefined') SaveManager.save();
      showToast('🔥 ทำพิธีปลุกตบะสำเร็จ! ศึกถัดไปทีมในสนามจะเริ่มด้วยเกจตบะ 100% ทันที', 'success');
      if (typeof UI !== 'undefined' && UI.renderMapScreen) UI.renderMapScreen();
      this.openUpgradeModal('rituals');
    },

    castRitualMassRevive() {
      const p = this.ensureProgress();
      const curAct = GameState.act || 1;
      if (p.ritualReviveUsedAct === curAct) {
        return showToast(`ใช้พิธีคืนชีพไปแล้วในบทที่ ${curAct} (รีเซ็ตเมื่อขึ้นบทถัดไปครับ)`, 'warn');
      }
      const all = [...(GameState.team || []), ...(GameState.bench || [])].filter(Boolean);
      const needsHeal = all.some(sp => sp.hp < sp.maxHp || (sp.statuses && sp.statuses.length > 0));
      if (!needsHeal) {
        return showToast('เร้นภพในทีมและกรุทุกคนเลือดเต็ม 100% อยู่แล้วครับ', 'info');
      }
      if ((GameState.karma || 0) < RITUAL_MASS_REVIVE_COST) {
        return showToast(`แต้มบารมีไม่พอ (ต้องการ ${RITUAL_MASS_REVIVE_COST} ⭐)`, 'warn');
      }

      GameState.karma -= RITUAL_MASS_REVIVE_COST;
      p.ritualReviveUsedAct = curAct;
      all.forEach(sp => {
        sp.hp = sp.maxHp;
        sp.statuses = [];
        sp.debuffs = [];
      });

      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('heal');
      if (typeof SaveManager !== 'undefined') SaveManager.save();
      showToast('🕯️ พิธีคืนชีพสำเร็จ! ชุบชีวิตและฟื้นฟู HP 100% ทั้งทีมและกรุแล้ว!', 'success');
      if (typeof UI !== 'undefined' && UI.renderMapScreen) UI.renderMapScreen();
      this.openUpgradeModal('rituals');
    },

    // ------------------------------------------
    // หน้าต่างจัดการบารมี 5 ขั้น + บารมีอนันต์ + พิธีบูชา
    // ------------------------------------------
    openUpgradeModal(tab = null) {
      const p = this.ensureProgress();
      const m = this.getMaster();
      const tier = this.getTier();
      const karma = GameState.karma || 0;
      const res = this.getResonanceInfo(GameState.team);

      if (tab) this._activeModalTab = tab;
      else if (tier >= BARAMI_MAX_TIER && this._activeModalTab === 'tiers') this._activeModalTab = 'paragon';
      const activeTab = this._activeModalTab || 'tiers';

      const nextCost = this.getNextTierCost();
      const paragonCost = this.getParagonCost();
      const canRevive = this.canUseMassReviveRitual();
      const tabaArmed = this.isRitualFullTabaArmed();

      const tierMeta = [
        { t: 2, title: 'ขั้น 2 — อัปเกรด Passive สำนัก + ลด CD อาคมบัญชา (4 ➔ 3 รอบ)', data: m.tier2 },
        { t: 3, title: 'ขั้น 3 — อัปเกรดค่ายกลพ้องจิต (Resonance)', data: m.tier3 },
        { t: 4, title: 'ขั้น 4 — ปลุกพลังอาคมบัญชา (Command Skill)', data: m.tier4 },
        { t: 5, title: 'ขั้น 5 — ปฐมอาคม (Capstone เปลี่ยนเกม)', data: m.tier5 }
      ];

      const tiersHtml = `
        <div class="space-y-3">
          <div class="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs space-y-1.5">
            <div><b class="text-amber-300">🌟 Passive สำนัก:</b> <span class="text-slate-200">${m.basePassive}</span></div>
            <div>
              <b class="text-cyan-300">✨ อาคมบัญชา — ${m.command.icon} ${m.command.name} (CD ${this.getCommandCooldownMax()} รอบ • ไม่เสียเทิร์น):</b>
              <span class="text-slate-200">${m.command.desc}</span>
            </div>
            <div class="pt-1 border-t border-slate-700/60 flex items-center justify-between flex-wrap gap-1">
              <span><b class="${res.active ? 'text-emerald-300' : 'text-slate-400'}">✨ ${res.name} (จำพรรค์ ${res.tribe} ${res.count}/${res.required}):</b> ${res.desc}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${res.active ? 'bg-emerald-950 border border-emerald-400 text-emerald-200' : 'bg-slate-900 border border-slate-700 text-slate-400'}">
                ${res.active ? '✅ กำลังทำงาน' : `ต้องการ ${res.required} ตนในสนาม`}
              </span>
            </div>
          </div>

          ${tierMeta.map(row => {
            const cost = BARAMI_TIER_COSTS[row.t];
            const isUnlocked = tier >= row.t;
            const isNext = tier + 1 === row.t;
            const canBuy = isNext && karma >= cost;
            const pickedA = this.hasBranch(`${row.t}A`);
            const pickedB = this.hasBranch(`${row.t}B`);

            return `
              <div class="p-3.5 rounded-2xl border ${
                isUnlocked
                  ? 'bg-emerald-950/30 border-emerald-500/50'
                  : (isNext
                    ? 'bg-slate-800/90 border-amber-400/70 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-950/60 border-slate-800 opacity-55')
              }">
                <div class="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                  <div class="text-xs font-extrabold ${isUnlocked ? 'text-emerald-300' : (isNext ? 'text-amber-300' : 'text-slate-400')}">
                    ${isUnlocked ? '✅ ' : (isNext ? '⬆️ ' : '🔒 ')}${row.title}
                  </div>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isUnlocked
                      ? 'bg-emerald-900/80 text-emerald-200'
                      : (canBuy ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 border border-slate-700 text-slate-400')
                  }">
                    ${isUnlocked ? 'ปลดล็อกแล้ว' : `ใช้ ${cost} ⭐`}
                  </span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${['A', 'B'].map(letter => {
                    const opt = row.data && row.data[letter];
                    if (!opt) return '';
                    const isPicked = letter === 'A' ? pickedA : pickedB;
                    const isOtherPicked = isUnlocked && !isPicked;
                    return `
                      <button onclick="${canBuy ? `MasterEngine.upgradeTier(${row.t}, '${letter}')` : ''}"
                        ${!canBuy ? 'disabled' : ''}
                        class="text-left p-3 rounded-xl border transition flex flex-col justify-between gap-1.5 ${
                          isPicked
                            ? 'bg-emerald-900/50 border-emerald-400 ring-1 ring-emerald-400/60'
                            : (isOtherPicked
                              ? 'bg-slate-950/60 border-slate-800 opacity-35'
                              : (canBuy
                                ? 'bg-slate-900 hover:bg-amber-950/60 border-amber-400/60 hover:border-amber-300 cursor-pointer'
                                : 'bg-slate-900/70 border-slate-800 cursor-not-allowed'))
                        }">
                        <div>
                          <div class="text-xs font-bold flex items-center justify-between gap-1 ${isPicked ? 'text-emerald-200' : 'text-amber-200'}">
                            <span>${opt.name}</span>
                            ${isPicked ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-extrabold shrink-0">ใช้งานอยู่</span>` : ''}
                          </div>
                          <div class="text-[11px] text-slate-300 mt-1 leading-relaxed">${opt.desc}</div>
                        </div>
                        ${canBuy ? `<div class="text-[11px] font-extrabold text-amber-300 pt-1">เลือกสายนี้ (-${cost} ⭐) →</div>` : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;

      const paragonHtml = `
        <div class="space-y-3">
          ${tier < BARAMI_MAX_TIER ? `
            <div class="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 text-center space-y-2">
              <div class="text-3xl">🔒</div>
              <div class="text-sm font-bold text-slate-200">ปลดล็อกเมื่อเลื่อนบารมีครบขั้น ${BARAMI_MAX_TIER}</div>
              <p class="text-xs text-slate-400">ปัจจุบันคุณอยู่ที่บารมีขั้น ${tier}/${BARAMI_MAX_TIER} — อัปเกรดครบขั้น 5 เพื่อเปิดหลอมรวมบารมีอนันต์แบบไม่จำกัดครั้ง</p>
            </div>
          ` : `
            <div class="p-4 rounded-2xl bg-gradient-to-br from-purple-950/60 via-slate-900 to-amber-950/40 border border-amber-400/60 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="text-sm font-extrabold text-amber-300">✨ หลอมรวมบารมีอนันต์ (ครั้งที่ ${p.paragonCount + 1})</div>
                  <div class="text-xs text-slate-300 mt-0.5">
                    สะสมพลังแล้ว: <b>${p.paragonCount} ครั้ง</b> • บัฟทีมถาวรปัจจุบัน: <span class="text-emerald-300 font-bold">Max HP +${Math.round(this.getParagonHpBonusPct() * 100)}% / ATK +${Math.round(this.getParagonAtkBonus() * 100)}%</span>
                  </div>
                </div>
                <span class="px-3 py-1 rounded-full ${karma >= paragonCost ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 border border-slate-700 text-slate-400'} text-xs font-extrabold">
                  ราคา: ${paragonCost} ⭐ (+30 ⭐/ครั้ง)
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button onclick="MasterEngine.buyParagon('points')" ${karma < paragonCost ? 'disabled' : ''}
                  class="text-left p-4 rounded-2xl border transition ${
                    karma >= paragonCost
                      ? 'bg-emerald-950/60 hover:bg-emerald-900/70 border-emerald-400/70 cursor-pointer'
                      : 'bg-slate-900/60 border-slate-800 opacity-50 cursor-not-allowed'
                  }">
                  <div class="text-sm font-extrabold text-emerald-300">➕ แจกแต้มอิสระทั้งกองทัพ</div>
                  <p class="text-xs text-slate-200 mt-1 leading-relaxed">
                    มอบ <b>+3 แต้มอิสระ</b> ให้เร้นภพทุกตนในทีมหลักและกรุสำรองทันที เพื่อปั้นสเตตัสเฉพาะทาง
                  </p>
                  <div class="text-xs font-bold text-amber-300 mt-3">หลอมรวม (-${paragonCost} ⭐) →</div>
                </button>

                <button onclick="MasterEngine.buyParagon('stats')" ${karma < paragonCost ? 'disabled' : ''}
                  class="text-left p-4 rounded-2xl border transition ${
                    karma >= paragonCost
                      ? 'bg-purple-950/60 hover:bg-purple-900/70 border-purple-400/70 cursor-pointer'
                      : 'bg-slate-900/60 border-slate-800 opacity-50 cursor-not-allowed'
                  }">
                  <div class="text-sm font-extrabold text-purple-200">⚔️ เสริมกายาและอาคมถาวร</div>
                  <p class="text-xs text-slate-200 mt-1 leading-relaxed">
                    เสริมพลังทั้งทีมและกรุถาวรในรอบนี้: <b>Max HP +6%</b> และ <b>P.ATK / M.ATK +4%</b> (ทับซ้อนได้ไม่จำกัด)
                  </p>
                  <div class="text-xs font-bold text-amber-300 mt-3">หลอมรวม (-${paragonCost} ⭐) →</div>
                </button>
              </div>
            </div>
          `}
        </div>
      `;

      const ritualsHtml = `
        <div class="space-y-3">
          <div class="text-xs text-slate-300">
            เผาแต้มบารมี <b>⭐</b> ระหว่างเดินทางเพื่อสร้างความได้เปรียบก่อนชนห้องอันตรายหรือกู้วิกฤตเมื่อไม่มีกองไฟ:
          </div>

          <div class="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
            tabaArmed
              ? 'bg-amber-950/50 border-amber-400 shadow-lg shadow-amber-500/15'
              : 'bg-slate-800/85 border-slate-700'
          }">
            <div class="flex-1 min-w-[220px]">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-sm font-extrabold text-amber-300">🔥 พิธีปลุกตบะก่อนศึก</span>
                ${tabaArmed ? `<span class="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold animate-pulse">พร้อมทำงานศึกถัดไป!</span>` : ''}
              </div>
              <p class="text-xs text-slate-300 mt-1 leading-relaxed">
                เมื่อเริ่มการต่อสู้ครั้งถัดไป เร้นภพในสนามทุกคนจะเริ่มต้นด้วย <b>เกจตบะ 100%</b> ทันที (กดเปิดปลุกเสก +35% ได้ตั้งแต่เทิร์นแรก)
              </p>
            </div>
            <button onclick="MasterEngine.castRitualFullTaba()" ${tabaArmed || karma < RITUAL_FULL_TABA_COST ? 'disabled' : ''}
              class="px-4 py-2.5 rounded-xl text-xs font-extrabold shrink-0 transition ${
                tabaArmed
                  ? 'bg-slate-800 border border-amber-400/50 text-amber-200 cursor-default'
                  : (karma >= RITUAL_FULL_TABA_COST
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer shadow'
                    : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed')
              }">
              ${tabaArmed ? '✅ เตรียมไว้แล้ว' : `ทำพิธี (${RITUAL_FULL_TABA_COST} ⭐)`}
            </button>
          </div>

          <div class="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
            !canRevive
              ? 'bg-slate-950/70 border-slate-800 opacity-60'
              : 'bg-slate-800/85 border-emerald-500/50'
          }">
            <div class="flex-1 min-w-[220px]">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-sm font-extrabold text-emerald-300">🕯️ พิธีคืนชีพและฟื้นฟูทั้งกองทัพ</span>
                <span class="px-2 py-0.5 rounded-full bg-slate-950 border border-slate-700 text-[10px] font-bold ${canRevive ? 'text-emerald-300' : 'text-rose-300'}">
                  ${canRevive ? `เหลือสิทธิ์ 1/1 (บทที่ ${GameState.act || 1})` : `ใช้แล้วในบทที่ ${GameState.act || 1}`}
                </span>
              </div>
              <p class="text-xs text-slate-300 mt-1 leading-relaxed">
                ชุบชีวิตเร้นภพที่หมดสภาพทั้งหมด ฟื้นฟู <b>HP 100%</b> และล้างสถานะผิดปกติให้ทุกตนทั้งในทีมหลักและกรุสำรอง (จำกัดบทละ 1 ครั้ง)
              </p>
            </div>
            <button onclick="MasterEngine.castRitualMassRevive()" ${!canRevive || karma < RITUAL_MASS_REVIVE_COST ? 'disabled' : ''}
              class="px-4 py-2.5 rounded-xl text-xs font-extrabold shrink-0 transition ${
                !canRevive
                  ? 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                  : (karma >= RITUAL_MASS_REVIVE_COST
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer shadow'
                    : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed')
              }">
              ${!canRevive ? 'หมดสิทธิ์บทนี้' : `ทำพิธี (${RITUAL_MASS_REVIVE_COST} ⭐)`}
            </button>
          </div>
        </div>
      `;

      const html = `
        <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div class="bg-slate-900 border border-amber-400/60 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div class="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/75 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-lg font-extrabold text-amber-300">
                  👑 บารมีผู้ใช้เร้นภพ: ${m.icon || ''} ${m.name} (ขั้น ${tier}/${BARAMI_MAX_TIER})
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">
                  CD อาคมบัญชาปัจจุบัน: <b class="text-cyan-300">${this.getCommandCooldownMax()} รอบ</b>
                  • ค่ายกลพ้องจิต: <b class="text-emerald-300">ต้องการ ${res.required} ตน</b>
                </p>
              </div>
              <div class="flex items-center gap-2">
                <span class="px-3 py-1 rounded-full bg-indigo-950 border border-indigo-400/60 text-sm font-extrabold text-indigo-200">
                  ⭐ ${karma} บารมี
                </span>
                <button onclick="UI.closeModal(); if(UI.renderMapScreen) UI.renderMapScreen();" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
                  ปิด ✕
                </button>
              </div>
            </div>

            <!-- แถบเลือก 3 หมวด -->
            <div class="px-4 sm:px-5 pt-3 pb-2 border-b border-slate-800 bg-slate-900/90 grid grid-cols-3 gap-2">
              <button onclick="MasterEngine.openUpgradeModal('tiers')"
                class="py-2 px-2 rounded-xl text-xs font-extrabold transition ${
                  activeTab === 'tiers'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }">
                👑 ขั้นบารมี (${tier}/${BARAMI_MAX_TIER})${nextCost !== null && karma >= nextCost ? ' ⬆️' : ''}
              </button>
              <button onclick="MasterEngine.openUpgradeModal('paragon')"
                class="py-2 px-2 rounded-xl text-xs font-extrabold transition ${
                  activeTab === 'paragon'
                    ? 'bg-purple-400 text-slate-950 shadow'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }">
                ✨ บารมีอนันต์${tier >= BARAMI_MAX_TIER ? ` (${p.paragonCount})` : ' 🔒'}
              </button>
              <button onclick="MasterEngine.openUpgradeModal('rituals')"
                class="py-2 px-2 rounded-xl text-xs font-extrabold transition ${
                  activeTab === 'rituals'
                    ? 'bg-emerald-400 text-slate-950 shadow'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }">
                🔥 พิธีบูชา${tabaArmed ? ' ✓' : ''}
              </button>
            </div>

            <div class="p-4 sm:p-5 overflow-y-auto flex-1">
              ${activeTab === 'tiers' ? tiersHtml : (activeTab === 'paragon' ? paragonHtml : ritualsHtml)}
            </div>
          </div>
        </div>
      `;

      UI.showModal(html);
    }
  });
})();