// ==========================================
// ระบบแต้มอิสระ +5 แต้ม/เลเวล (HP +4, ค่าอื่น +1) & ตัวจัดการอัพแต้มแบบพักค่า (VeiRalm v0.5.0-p2)
// โหลดต่อจาก js/save_slots.js โดยไม่ต้องแก้ state_and_audio.js หรือ spirits_db.js เดิม
// ==========================================

const FREE_POINTS_PER_LEVEL = 5;

const STAT_POINT_WEIGHTS = {
  hp:   4,
  patk: 1,
  matk: 1,
  def:  1,
  res:  1,
  spd:  1
};

const StatPointSystem = {
  getWeight(statKey) {
    return STAT_POINT_WEIGHTS[statKey] || 1;
  },

  ensureBonusStats(sp) {
    if (!sp) return;
    if (!sp.bonusStats || typeof sp.bonusStats !== 'object') {
      sp.bonusStats = { hp: 0, patk: 0, matk: 0, def: 0, res: 0, spd: 0 };
    }
    if (typeof sp.freePoints !== 'number' || isNaN(sp.freePoints)) {
      sp.freePoints = 0;
    }
  },

  // อัพแต้มแบบกลุ่ม (ใช้ตอนกด "ยืนยัน" จากหน้าต่างอัพแต้ม)
  applyBatch(sp, allocMap) {
    if (!sp || !allocMap) return { ok: false, totalSpent: 0 };
    this.ensureBonusStats(sp);

    const keys = ['hp', 'patk', 'matk', 'def', 'res', 'spd'];
    let totalSpent = 0;
    keys.forEach(k => {
      const pts = Math.max(0, Math.floor(Number(allocMap[k]) || 0));
      totalSpent += pts;
    });

    if (totalSpent <= 0 || totalSpent > sp.freePoints) {
      return { ok: false, totalSpent: 0 };
    }

    const metaHpMult = (typeof MetaEngine !== 'undefined' && typeof MetaEngine.getHpBonus === 'function')
      ? (1 + (MetaEngine.getHpBonus() || 0))
      : 1;

    keys.forEach(k => {
      const pts = Math.max(0, Math.floor(Number(allocMap[k]) || 0));
      if (pts <= 0) return;

      const rawGain = pts * this.getWeight(k);
      sp.bonusStats[k] = (sp.bonusStats[k] || 0) + rawGain;

      if (k === 'hp') {
        const effectiveHpGain = Math.round(rawGain * metaHpMult);
        sp.maxHp = (sp.maxHp || 0) + effectiveHpGain;
        // ถ้าตัวละครยังมีชีวิตอยู่ให้บวกเลือดปัจจุบันตามไปด้วย (ถ้า HP=0 หมดสภาพอยู่ จะไม่ชุบฟรี)
        if (sp.hp > 0) {
          sp.hp = Math.min(sp.maxHp, sp.hp + effectiveHpGain);
        }
      } else {
        sp[k] = (sp[k] || 0) + rawGain;
      }
    });

    sp.freePoints = Math.max(0, sp.freePoints - totalSpent);
    return { ok: true, totalSpent };
  }
};

// ------------------------------------------
// ครอบฟังก์ชัน grantSpiritXp เดิม เพื่อแจก +5 แต้มอิสระทุกเลเวลที่ขึ้น
// (ยังคงค่าสเตตัสโตอัตโนมัติและการปลดล็อกสกิลตามเลเวลเดิมไว้ครบ 100%)
// ------------------------------------------
(function upgradeStatPointHooks() {
  if (typeof window.grantSpiritXp === 'function' && !window.grantSpiritXp._v05Patched) {
    const origGrantSpiritXp = window.grantSpiritXp;
    const patchedGrant = function (spirit, xpAmount) {
      if (!spirit) return origGrantSpiritXp(spirit, xpAmount);
      StatPointSystem.ensureBonusStats(spirit);

      const prevLv = spirit.level || 1;
      const prevFreePts = spirit.freePoints || 0;

      const res = origGrantSpiritXp(spirit, xpAmount) || {};
      const newLv = spirit.level || prevLv;
      const levelsGained = Math.max(0, newLv - prevLv);

      if (levelsGained > 0) {
        const gainedPts = levelsGained * FREE_POINTS_PER_LEVEL;
        spirit.freePoints = prevFreePts + gainedPts;
        res.pointsGained = gainedPts;
      }
      return res;
    };
    patchedGrant._v05Patched = true;
    window.grantSpiritXp = patchedGrant;
  }

  // อัปเดต allocateSpiritStatPoint เดิมให้รองรับน้ำหนักใหม่ (กรณีมีจุดอื่นเรียกใช้)
  if (typeof window.allocateSpiritStatPoint === 'function') {
    window.allocateSpiritStatPoint = function (sp, statKey) {
      const res = StatPointSystem.applyBatch(sp, { [statKey]: 1 });
      return res.ok;
    };
  }
})();