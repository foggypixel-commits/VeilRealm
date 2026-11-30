// ==========================================
// ระบบยันต์สวมใส่, บนบานศาลกล่าว และถ่ายทอดอาคม (VeiRalm v0.3.7)
// ==========================================

// ------------------------------------------
// 1. ระบบยันต์สวมใส่ (YantraEngine)
// ------------------------------------------
const YANTRA_DB = [
  { id: 'kongkrapan', name: 'ยันต์คงกระพัน', rarity: 'common', combat: true, desc: 'ลดความเสียหายที่ได้รับลง 15%' },
  { id: 'suaphan', name: 'ยันต์เสือเผ่น', rarity: 'common', combat: true, desc: 'เพิ่มพลังโจมตี (ATK) +15% และความเร็ว (SPD) +10%' },
  { id: 'narai', name: 'ยันต์นารายณ์แปลงรูป', rarity: 'rare', combat: true, desc: 'เมื่อ HP ต่ำกว่า 40% เพิ่ม ATK และ DEF +25%' },
  { id: 'praethat', name: 'ยันต์แปรธาตุอาคม', rarity: 'rare', combat: true, desc: 'ลดดาเมจจากจำพรรค์ที่แพ้ทางลง 30%' },
  { id: 'mahaud', name: 'ยันต์มหาอุด', rarity: 'rare', combat: true, desc: 'ป้องกันสถานะผิดปกติ/ดีบัฟได้ 50%' },
  { id: 'krating', name: 'ยันต์กระทิงโทน', rarity: 'common', combat: true, desc: 'โจมตีเดี่ยวแรงขึ้น +18%' },
  { id: 'sueakhrong', name: 'ยันต์พยัคฆ์คำราม', rarity: 'epic', combat: true, desc: 'เพิ่มอัตราคริติคอล +20% และดาเมจคริติคอล +25%' },
  { id: 'hongthong', name: 'ยันต์หงส์ทอง', rarity: 'epic', combat: true, desc: 'ฟื้นฟู HP 8% เมื่อจบเทิร์นของตนเอง' },
  { id: 'petpaya', name: 'ยันต์เพชรพญาธร', rarity: 'legend', combat: true, desc: 'ดูดเลือด 15% จากความเสียหายทุกครั้งที่โจมตี' },
  // ยันต์สายสนับสนุน (ฝั่งผู้เล่นเท่านั้น)
  { id: 'mahalap', name: 'ยันต์มหาลาภ', rarity: 'common', combat: false, desc: 'ได้รับเงินปากผีหลังจบศึกเพิ่มขึ้น +25%' },
  { id: 'krohphet', name: 'ยันต์เกราะเพชร', rarity: 'epic', combat: false, desc: 'เริ่มฉากต่อสู้พร้อมโล่ป้องกัน 20% ของ Max HP' },
  { id: 'buabangbai', name: 'ยันต์บัวบังใบ', rarity: 'rare', combat: false, desc: 'เพิ่มโอกาสสะกดวิญญาณสำเร็จ +15%' }
];

const YantraEngine = {
  getById(id) {
    return YANTRA_DB.find(y => y.id === id) || null;
  },

  getRandom(rarity = null, combatOnly = false) {
    let pool = YANTRA_DB.filter(y => !combatOnly || y.combat);
    if (rarity) {
      const filtered = pool.filter(y => y.rarity === rarity);
      if (filtered.length > 0) pool = filtered;
    }
    return { ...pool[Math.floor(Math.random() * pool.length)] };
  },

  // สุ่มติดยันต์ให้ศัตรูระดับสูงตามบท (Act 1 / Act 2-3 / Act 4+)
  assignEnemyYantras(enemy, nodeType = 'normal', isBossMain = false) {
    const act = GameState.act || 1;
    let count = 0;

    if (act === 1) {
      if (nodeType === 'boss' && isBossMain) count = 1;
    } else if (act === 2 || act === 3) {
      if (nodeType === 'elite' || (nodeType === 'boss' && isBossMain)) count = 1;
    } else {
      // Act 4+ (Endless)
      if (nodeType === 'boss') count = isBossMain ? 2 : 1;
      else if (nodeType === 'elite') count = 1;
      else if (nodeType === 'duel' && Math.random() < 0.5) count = 1;
    }

    enemy.yantras = [];
    const usedIds = new Set();
    for (let i = 0; i < count; i++) {
      const y = this.getRandom(null, true);
      if (!usedIds.has(y.id)) {
        usedIds.add(y.id);
        enemy.yantras.push(y);
      }
    }
  },

  // สวมใส่ยันต์ให้เร้นภพฝั่งผู้เล่น (สูงสุด 1 ช่อง หรือ 2 ช่องเมื่อเบิกเนตร)
  equip(spirit, yantraIndex) {
    const maxSlots = spirit.awakened ? 2 : 1;
    const yantra = GameState.inventory.yantras[yantraIndex];
    if (!yantra) return false;

    if (spirit.yantras.length >= maxSlots) {
      const removed = spirit.yantras.shift();
      GameState.inventory.yantras.push(removed);
    }
    spirit.yantras.push(yantra);
    GameState.inventory.yantras.splice(yantraIndex, 1);
    SaveManager.save();
    return true;
  },

  unequip(spirit, slotIndex) {
    const removed = spirit.yantras.splice(slotIndex, 1)[0];
    if (removed) {
      GameState.inventory.yantras.push(removed);
      SaveManager.save();
    }
  },

  // สร้างป้ายไอคอนยันต์คลิกตรวจดูได้กลางฉากต่อสู้
  renderBadgesHtml(spirit) {
    if (!spirit.yantras || spirit.yantras.length === 0) return '';
    return spirit.yantras.map((y, idx) => `
      <button type="button"
        onclick="event.stopPropagation(); showToast('🧿 ${y.name}: ${y.desc}', 'info')"
        class="px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-400/60 text-[10px] text-amber-200 hover:bg-amber-800/90 transition"
        title="${y.name}: ${y.desc}">
        🧿 ${y.name}
      </button>
    `).join('');
  }
};

// ------------------------------------------
// 2. ระบบบนบานศาลกล่าว (VowEngine)
// ------------------------------------------
const VOW_DB = [
  { id: 'no_item', icon: '🚫', name: 'สัจจะอดยา', desc: 'ห้ามใช้ไอเทมฟื้นฟูหรือยาใดๆ ตลอดการต่อสู้', rewardText: 'ยันต์หายาก 1 แผ่น' },
  { id: 'blood_pact', icon: '🩸', name: 'บูชายัญโลหิต', desc: 'เริ่มศึกโดยทีมเราเสีย HP 20% ทันที', rewardText: 'เงินปากผี x2 + ยันต์เขี้ยว x2' },
  { id: 'iron_foe', icon: '🛡️', name: 'ท้าทายเกราะอาถรรพ์', desc: 'ศัตรูทุกตัวได้รับพลังป้องกัน (DEF) +25%', rewardText: 'ของขลัง (Relic) +1 ชิ้น' },
  { id: 'no_master', icon: '🕯️', name: 'ไร้เงาอาจารย์', desc: 'ห้ามกดใช้สกิลประจำตัวอาจารย์ตลอดศึกนี้', rewardText: 'แต้มตบะถาวร +120 ⭐' },
  { id: 'no_switch', icon: '⚓', name: 'ยืนหยัดไม่ถอย', desc: 'ห้ามสลับตัวละครหรือหนีตลอดการต่อสู้', rewardText: 'ฟื้น HP 100% + ล้างตบะ 0% ทั้งทีม' },
  { id: 'speed_run', icon: '⏳', name: 'ปราบปรามฉับไว', desc: 'ต้องเอาชนะศัตรูให้ได้ภายใน 5 รอบเทิร์น', rewardText: 'ยันต์ระดับตำนาน 1 แผ่น' }
];

const VowEngine = {
  // สุ่มสัจจะ 2 ข้อจาก 6 ข้อก่อนเข้าห้อง Elite / Boss
  pickTwo() {
    const shuffled = [...VOW_DB].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 2);
  },

  accept(vowId) {
    const vow = VOW_DB.find(v => v.id === vowId);
    if (!vow) {
      GameState.activeVow = null;
      return;
    }
    GameState.activeVow = { ...vow, broken: false, turnCount: 1 };

    // ผลทันทีของสัจจะบูชายัญโลหิต
    if (vow.id === 'blood_pact') {
      GameState.team.forEach(s => {
        if (s.hp > 1) s.hp = Math.max(1, Math.floor(s.hp * 0.8));
      });
    }
  },

  markBroken(reason = '') {
    if (!GameState.activeVow || GameState.activeVow.broken) return;
    GameState.activeVow.broken = true;
    showToast(`💔 ผิดสัจจะ "${GameState.activeVow.name}" ${reason ? `(${reason})` : ''} — สัจจะเป็นโมฆะ`, 'warn');
  },

  checkTurnLimit(currentTurn) {
    if (!GameState.activeVow || GameState.activeVow.broken) return;
    GameState.activeVow.turnCount = currentTurn;
    if (GameState.activeVow.id === 'speed_run' && currentTurn > 5) {
      this.markBroken('เกิน 5 รอบ');
    }
  },

  // จ่ายรางวัลเมื่อชนะโดยไม่ผิดสัจจะ
  claimReward(baseGold = 0) {
    const v = GameState.activeVow;
    if (!v || v.broken) {
      GameState.activeVow = null;
      return '';
    }
    let msg = `🙏 สำเร็จสัจจะ "${v.name}"! ได้รับ: `;
    if (v.id === 'no_item') {
      const y = YantraEngine.getRandom('rare');
      GameState.inventory.yantras.push(y);
      msg += `🧿 ${y.name}`;
    } else if (v.id === 'blood_pact') {
      GameState.gold += baseGold;
      GameState.inventory.vessels.talisman = (GameState.inventory.vessels.talisman || 0) + 2;
      msg += `💰 +${baseGold} เงินปากผี และ ยันต์เขี้ยว x2`;
    } else if (v.id === 'iron_foe') {
      if (typeof RELICS !== 'undefined' && RELICS.length > 0) {
        const relic = RELICS[Math.floor(Math.random() * RELICS.length)];
        GameState.inventory.relics.push(relic);
        msg += `🏺 ${relic.name}`;
      } else {
        GameState.gold += 100;
        msg += `💰 +100 เงินปากผี`;
      }
    } else if (v.id === 'no_master') {
      GameState.karma += 120;
      msg += `⭐ +120 แต้มตบะถาวร`;
    } else if (v.id === 'no_switch') {
      GameState.team.forEach(s => { s.hp = s.maxHp; s.taba = 0; });
      msg += `💚 ฟื้น HP 100% และล้างตบะทั้งทีม`;
    } else if (v.id === 'speed_run') {
      const y = YantraEngine.getRandom('legend');
      GameState.inventory.yantras.push(y);
      msg += `🧿 ${y.name} (ตำนาน)`;
    }

    GameState.activeVow = null;
    SaveManager.save();
    return msg;
  },

  renderHudBadge() {
    const v = GameState.activeVow;
    if (!v) return '';
    const statusCls = v.broken
      ? 'bg-rose-950/90 border-rose-500/60 text-rose-300 line-through'
      : 'bg-indigo-950/90 border-indigo-400/60 text-indigo-100';
    const turnInfo = v.id === 'speed_run' ? ` (รอบ ${v.turnCount}/5)` : '';
    return `
      <button type="button"
        onclick="showToast('${v.icon} ${v.name}: ${v.desc} | รางวัล: ${v.rewardText}', 'info')"
        class="px-2.5 py-1 rounded-full border text-xs font-medium ${statusCls}">
        ${v.icon} ${v.name}${turnInfo}
      </button>
    `;
  }
};

// ------------------------------------------
// 3. ระบบถ่ายทอดอาคม (InheritEngine)
// ------------------------------------------
const InheritEngine = {
  SHRINE_COST: 100,

  // ถ่ายทอดสกิลจาก sourceSkill ไปยัง targetSpirit (ล็อกช่อง 0, ทับได้เฉพาะช่อง 1-3, สูงสุด 1 ท่าถ่ายทอดต่อตัว)
  applyInheritance(targetSpirit, sourceSkill, slotIndex = 3) {
    if (!targetSpirit || !sourceSkill) return { ok: false, msg: 'ข้อมูลไม่ครบถ้วน' };
    if (slotIndex < 1 || slotIndex > 3) {
      return { ok: false, msg: 'ไม่สามารถทับสกิลประจำตัวช่องที่ 1 ได้' };
    }

    // ถ้าตัวรับมีท่าถ่ายทอดอยู่แล้ว ให้ทับช่องเดิมอัตโนมัติ (คุมโควต้า 1 ท่าต่อตัว)
    const existingInhIdx = targetSpirit.skills.findIndex(sk => sk.inherited);
    const finalSlot = existingInhIdx >= 1 ? existingInhIdx : slotIndex;

    targetSpirit.skills[finalSlot] = {
      ...sourceSkill,
      inherited: true
    };
    SaveManager.save();
    return {
      ok: true,
      slot: finalSlot,
      msg: `📜 ${targetSpirit.name} ได้รับอาคม "${sourceSkill.name}" ในช่องที่ ${finalSlot + 1} แล้ว!`
    };
  },

  // พิธีถ่ายทอดอาคมที่ศาลเพียงตา (เสีย 100 เงินปากผี ไม่เสียตัวต้นแบบ)
  shrineTransfer(donorSpirit, skillIndex, targetSpirit, targetSlot = 3) {
    if (GameState.gold < this.SHRINE_COST) {
      return { ok: false, msg: `เงินปากผีไม่พอ (ต้องใช้ ${this.SHRINE_COST})` };
    }
    if (!donorSpirit || !targetSpirit || donorSpirit.uid === targetSpirit.uid) {
      return { ok: false, msg: 'กรุณาเลือกผู้ให้และผู้รับคนละตัวกัน' };
    }
    const skill = donorSpirit.skills[skillIndex];
    if (!skill) return { ok: false, msg: 'ไม่พบสกิลที่เลือก' };

    const res = this.applyInheritance(targetSpirit, skill, targetSlot);
    if (res.ok) {
      GameState.gold -= this.SHRINE_COST;
      SaveManager.save();
    }
    return res;
  }
};