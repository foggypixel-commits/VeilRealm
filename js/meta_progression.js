// ==========================================
// ระบบความก้าวหน้าถาวร: ญาณบารมี (🔮) & หอบรรพตบะ 8 พรถาวร (VeiRalm v0.4.3)
// แยกเซฟถาวรออกจากเซฟรอบปัจจุบัน เพื่อให้แพ้แล้วได้แต้มต่อยอดรอบถัดไป
// ==========================================

const META_SAVE_KEY = 'veiralm_meta_v1';

const META_UPGRADES_DB = [
  // สายประคองต้นเกม
  {
    id: 'startGold',
    group: 'สายประคองต้นเกม',
    icon: '💰',
    name: 'ถุงเงินปากผี',
    maxLv: 4,
    costs: [15, 30, 50, 75],
    desc: 'เริ่มเกมใหม่ได้รับเงินปากผีเพิ่ม +25 💰 ต่อขั้น (สูงสุด +100 💰)',
    effectText: (lv) => lv > 0 ? `เงินเริ่มต้น +${lv * 25} 💰` : 'ยังไม่เปิดใช้งาน'
  },
  {
    id: 'startItems',
    group: 'สายประคองต้นเกม',
    icon: '🎒',
    name: 'คลังว่านสำรอง',
    maxLv: 3,
    costs: [20, 40, 65],
    desc: 'ขั้น 1: แถมว่านสมานแผล +1 | ขั้น 2: แถมยันต์สะกด +2 | ขั้น 3: แถมน้ำมนต์ธรณีสาร +1',
    effectText: (lv) => {
      if (lv <= 0) return 'ยังไม่เปิดใช้งาน';
      const parts = [];
      if (lv >= 1) parts.push('🌿 ว่าน +1');
      if (lv >= 2) parts.push('📜 ยันต์สะกด +2');
      if (lv >= 3) parts.push('💧 น้ำมนต์ +1');
      return parts.join(' • ');
    }
  },
  {
    id: 'startKarma',
    group: 'สายประคองต้นเกม',
    icon: '⭐',
    name: 'บุญญาธิการตั้งต้น',
    maxLv: 3,
    costs: [20, 45, 75],
    desc: 'เริ่มเกมใหม่พร้อมแต้มตบะ +15 ⭐ ต่อขั้น (สูงสุด +45 ⭐ ช่วยขึ้นขั้นบารมีไวขึ้น)',
    effectText: (lv) => lv > 0 ? `แต้มตบะเริ่มต้น +${lv * 15} ⭐` : 'ยังไม่เปิดใช้งาน'
  },

  // สายเร่งการเติบโต & สะกดวิญญาณ
  {
    id: 'xpBoost',
    group: 'สายเร่งการเติบโต',
    icon: '📚',
    name: 'คัมภีร์ฝึกตบะ',
    maxLv: 3,
    costs: [25, 50, 85],
    desc: 'รับค่าประสบการณ์ (XP) หลังจบศึกเพิ่มขึ้น +12% ต่อขั้น (สูงสุด +36%)',
    effectText: (lv) => lv > 0 ? `โบนัส XP +${lv * 12}%` : 'ยังไม่เปิดใช้งาน'
  },
  {
    id: 'captureBoost',
    group: 'สายเร่งการเติบโต',
    icon: '📜',
    name: 'บ่วงผนึกชำนาญ',
    maxLv: 3,
    costs: [20, 45, 75],
    desc: 'เพิ่มโอกาสสะกดวิญญาณสำเร็จ +4% ต่อขั้น (สูงสุด +12%)',
    effectText: (lv) => lv > 0 ? `โอกาสสะกด +${lv * 4}%` : 'ยังไม่เปิดใช้งาน'
  },

  // สายพลังคุมเพดาน & แทคติกพิเศษ
  {
    id: 'maxHpBoost',
    group: 'สายพลัง & แทคติก',
    icon: '❤️',
    name: 'กายาเร้นภพ',
    maxLv: 5,
    costs: [15, 25, 40, 60, 85],
    desc: 'เพิ่ม Max HP ให้เร้นภพฝั่งเราทั้งหมด +3% ต่อขั้น (สูงสุด +15%)',
    effectText: (lv) => lv > 0 ? `Max HP ทั้งทีม +${lv * 3}%` : 'ยังไม่เปิดใช้งาน'
  },
  {
    id: 'atkBoost',
    group: 'สายพลัง & แทคติก',
    icon: '⚔️',
    name: 'คมอาคม',
    maxLv: 5,
    costs: [20, 35, 55, 80, 110],
    desc: 'เพิ่ม P.ATK และ M.ATK ให้เร้นภพฝั่งเราทั้งหมด +2% ต่อขั้น (สูงสุด +10%)',
    effectText: (lv) => lv > 0 ? `P.ATK & M.ATK +${lv * 2}%` : 'ยังไม่เปิดใช้งาน'
  },
  {
    id: 'ancestorBlessing',
    group: 'สายพลัง & แทคติก',
    icon: '🧿',
    name: 'พรคุ้มครองบรรพชน',
    maxLv: 2,
    costs: [45, 95],
    desc: 'ขั้น 1: จบศึกทุกครั้งทีมที่รอดฟื้น HP +10% อัตโนมัติ | ขั้น 2: เริ่มเกมสุ่มรับยันต์ Rare ฟรี 1 แผ่น',
    effectText: (lv) => {
      if (lv <= 0) return 'ยังไม่เปิดใช้งาน';
      if (lv === 1) return '💚 จบศึกฟื้น HP +10%';
      return '💚 จบศึกฟื้น HP +10% • 🧿 แถมยันต์ Rare x1';
    }
  }
];

const MetaEngine = {
  data: null,

  getDefaultData() {
    return {
      essence: 0,       // สกุลเงินถาวร 🔮 ญาณบารมี
      totalEarned: 0,
      totalRuns: 0,
      bestAct: 1,
      bestFloor: 1,
      upgrades: {
        startGold: 0,
        startItems: 0,
        startKarma: 0,
        xpBoost: 0,
        captureBoost: 0,
        maxHpBoost: 0,
        atkBoost: 0,
        ancestorBlessing: 0
      }
    };
  },

  load() {
    if (this.data) return this.data;
    try {
      const raw = localStorage.getItem(META_SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = this.getDefaultData();
        this.data = {
          ...def,
          ...parsed,
          upgrades: { ...def.upgrades, ...(parsed.upgrades || {}) }
        };
        return this.data;
      }
    } catch (e) {
      console.warn('MetaEngine load failed:', e);
    }
    this.data = this.getDefaultData();
    return this.data;
  },

  save() {
    try {
      localStorage.setItem(META_SAVE_KEY, JSON.stringify(this.load()));
    } catch (e) {
      console.warn('MetaEngine save failed:', e);
    }
  },

  getEssence() {
    return this.load().essence || 0;
  },

  getLevel(upgradeId) {
    return (this.load().upgrades && this.load().upgrades[upgradeId]) || 0;
  },

  // เช็กว่ามีพรใดที่แต้ม 🔮 ตอนนี้พอซื้อได้หรือไม่ (ใช้แสดงป้ายแจ้งเตือนบนหน้าแรก)
  canAffordAny() {
    const ess = this.getEssence();
    return META_UPGRADES_DB.some(u => {
      const lv = this.getLevel(u.id);
      return lv < u.maxLv && ess >= u.costs[lv];
    });
  },

  // --- ตัวดึงค่าโบนัสถาวรไปใช้จริงในระบบเกม ---
  getStartGoldBonus() {
    return this.getLevel('startGold') * 25;
  },

  getStartItemsBonus() {
    const lv = this.getLevel('startItems');
    const items = {};
    if (lv >= 1) items.herb = 1;
    if (lv >= 2) items.sealPaper = 2;
    if (lv >= 3) items.holyWater = 1;
    return items;
  },

  getStartKarmaBonus() {
    return this.getLevel('startKarma') * 15;
  },

  getXpMultiplier() {
    return 1 + this.getLevel('xpBoost') * 0.12;
  },

  getCaptureBonus() {
    return this.getLevel('captureBoost') * 0.04;
  },

  getHpMultiplier() {
    return 1 + this.getLevel('maxHpBoost') * 0.03;
  },

  getAtkBonus() {
    return this.getLevel('atkBoost') * 0.02;
  },

  getPostBattleHealPct() {
    return this.getLevel('ancestorBlessing') >= 1 ? 0.10 : 0;
  },

  hasStartRareYantra() {
    return this.getLevel('ancestorBlessing') >= 2;
  },

  // เพิ่ม Max HP ให้เร้นภพฝั่งเราอย่างปลอดภัย (ไม่คูณซ้ำเมื่อเรียกหลายครั้ง)
  applyHpBonusToSpirit(spirit, fillHp = false) {
    const mult = this.getHpMultiplier();
    if (!spirit || mult <= 1 || spirit._metaHpApplied) return spirit;

    const oldMax = spirit.maxHp || 1;
    const newMax = Math.round(oldMax * mult);
    const diff = newMax - oldMax;
    spirit.maxHp = newMax;
    if (fillHp) {
      spirit.hp = newMax;
    } else if (spirit.hp > 0) {
      spirit.hp = Math.min(newMax, spirit.hp + diff);
    }
    spirit._metaHpApplied = true;
    return spirit;
  },

  // คำนวณและมอบ 🔮 ญาณบารมีเมื่อจบรอบ (ทั้งตอนแพ้และตอนพิชิตเกม)
  grantRunRewards(reason = 'defeat') {
    const meta = this.load();
    const act = GameState.act || 1;
    const floor = GameState.floor || 1;
    const stats = GameState.stats || { wins: 0, captured: 0, bossesDefeated: 0 };

    const floorsCleared = Math.max(0, (act - 1) * 7 + (floor - 1));
    const floorPts = floorsCleared * 6;
    const winPts = (stats.wins || 0) * 5;
    const capPts = (stats.captured || 0) * 8;
    const bossPts = (stats.bossesDefeated || 0) * 35;

    const rawTotal = floorPts + winPts + capPts + bossPts;
    const consolation = rawTotal < 10 ? (10 - rawTotal) : 0;
    const total = rawTotal + consolation;

    meta.essence += total;
    meta.totalEarned += total;
    meta.totalRuns += 1;

    if (act > meta.bestAct || (act === meta.bestAct && floor > meta.bestFloor)) {
      meta.bestAct = act;
      meta.bestFloor = floor;
    }

    this.save();

    return {
      reason,
      act,
      floor,
      floorsCleared,
      wins: stats.wins || 0,
      captured: stats.captured || 0,
      bosses: stats.bossesDefeated || 0,
      floorPts,
      winPts,
      capPts,
      bossPts,
      consolation,
      total,
      newBalance: meta.essence
    };
  },

  // ซื้ออัปเกรด 1 ขั้น
  buyUpgrade(upgradeId, modalMode = 'title') {
    const meta = this.load();
    const upg = META_UPGRADES_DB.find(u => u.id === upgradeId);
    if (!upg) return false;

    const curLv = this.getLevel(upgradeId);
    if (curLv >= upg.maxLv) {
      showToast('พรนี้พัฒนาถึงขั้นสูงสุดแล้วครับ', 'info');
      return false;
    }

    const cost = upg.costs[curLv];
    if (meta.essence < cost) {
      showToast(`ญาณบารมีไม่พอครับ (ต้องการ ${cost} 🔮)`, 'warn');
      return false;
    }

    meta.essence -= cost;
    meta.upgrades[upgradeId] = curLv + 1;
    this.save();

    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('win');
    showToast(`🏛️ อัปเกรด "${upg.name}" เป็นขั้น ${curLv + 1}/${upg.maxLv} สำเร็จ!`, 'success');
    this.openShrineModal(modalMode);
    return true;
  },

  // รีเซ็ตพรทั้งหมดแล้วคืนแต้ม 🔮 ที่ใช้ไป 100% (ให้จัดสายใหม่ได้อิสระ)
  refundAllUpgrades(modalMode = 'title') {
    const meta = this.load();
    let refunded = 0;

    META_UPGRADES_DB.forEach(upg => {
      const lv = this.getLevel(upg.id);
      for (let i = 0; i < lv; i++) {
        refunded += upg.costs[i] || 0;
      }
      meta.upgrades[upg.id] = 0;
    });

    if (refunded <= 0) {
      return showToast('ยังไม่มีพรที่อัปเกรดไว้ให้รีเซ็ตครับ', 'info');
    }

    meta.essence += refunded;
    this.save();
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    showToast(`🔄 คืนแต้มญาณบารมีทั้งหมด +${refunded} 🔮 แล้ว!`, 'success');
    this.openShrineModal(modalMode);
  },

  // ล้างความก้าวหน้าถาวรทั้งหมดเพื่อเริ่มใหม่จากศูนย์
  hardResetAll(modalMode = 'title') {
    if (!confirm('ยืนยันล้างข้อมูลถาวรในหอบรรพตบะ (แต้ม 🔮 และพรทั้งหมดจะถูกลบเป็น 0)?')) return;
    localStorage.removeItem(META_SAVE_KEY);
    this.data = this.getDefaultData();
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    showToast('🗑️ ล้างความก้าวหน้าถาวรเรียบร้อยแล้ว', 'info');
    this.openShrineModal(modalMode);
  },

  // หน้าต่าง 🏛️ หอบรรพตบะ (เปิดได้จากหน้าแรก หรือหลังแพ้ทันที)
  openShrineModal(mode = 'title') {
    const meta = this.load();
    const groups = ['สายประคองต้นเกม', 'สายเร่งการเติบโต', 'สายพลัง & แทคติก'];
    const totalSpentLevels = Object.values(meta.upgrades).reduce((a, b) => a + b, 0);

    const closeAction = mode === 'postDefeat'
      ? `UI.closeModal(); UI.renderTitleScreen();`
      : `UI.closeModal(); if (typeof UI !== 'undefined' && UI.renderTitleScreen) UI.renderTitleScreen();`;

    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-purple-400/60 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
          <!-- หัวหน้าต่าง -->
          <div class="p-4 sm:p-5 border-b border-slate-800 bg-gradient-to-r from-purple-950/70 via-slate-900 to-indigo-950/70 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-xl font-extrabold text-purple-200 flex items-center gap-2">
                <span>🏛️ หอบรรพตบะ</span>
                <span class="px-2.5 py-0.5 rounded-full bg-purple-950 border border-purple-400/60 text-xs text-purple-200">
                  🔮 ${meta.essence} ญาณบารมี
                </span>
              </h3>
              <p class="text-xs text-slate-400 mt-0.5">
                พรถาวรติดตัวทุกรอบ • เล่นไปแล้ว ${meta.totalRuns} รอบ • สถิติสูงสุด: บทที่ ${meta.bestAct} ชั้น ${meta.bestFloor}
              </p>
            </div>
            <div class="flex items-center gap-2">
              ${totalSpentLevels > 0 ? `
                <button onclick="MetaEngine.refundAllUpgrades('${mode}')"
                  class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-semibold text-amber-200">
                  🔄 รีเซ็ตพร (คืน 🔮)
                </button>
              ` : ''}
              <button onclick="MetaEngine.hardResetAll('${mode}')"
                class="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 border border-slate-700 text-[11px] text-slate-400 hover:text-rose-200">
                🗑️ ล้างถาวร
              </button>
              <button onclick="${closeAction}" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
                ปิด ✕
              </button>
            </div>
          </div>

          <!-- รายการพร 8 ช่อง -->
          <div class="p-4 sm:p-5 overflow-y-auto space-y-5">
            ${groups.map(groupName => {
              const list = META_UPGRADES_DB.filter(u => u.group === groupName);
              return `
                <div>
                  <h4 class="text-xs font-extrabold uppercase tracking-wider text-purple-300 mb-2.5">${groupName}</h4>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    ${list.map(u => {
                      const lv = this.getLevel(u.id);
                      const isMax = lv >= u.maxLv;
                      const nextCost = isMax ? 0 : u.costs[lv];
                      const canBuy = !isMax && meta.essence >= nextCost;

                      const pips = Array.from({ length: u.maxLv }, (_, idx) => `
                        <span class="h-1.5 flex-1 rounded-full ${idx < lv ? 'bg-purple-400' : 'bg-slate-700'}"></span>
                      `).join('');

                      return `
                        <div class="p-3.5 rounded-2xl border flex flex-col justify-between gap-2.5 transition ${
                          isMax
                            ? 'bg-purple-950/35 border-purple-400/50'
                            : (canBuy ? 'bg-slate-800/95 border-slate-600 hover:border-purple-400/70' : 'bg-slate-900/80 border-slate-800')
                        }">
                          <div>
                            <div class="flex items-center justify-between gap-2">
                              <span class="font-bold text-sm text-slate-100">${u.icon} ${u.name}</span>
                              <span class="text-[11px] font-bold ${isMax ? 'text-amber-300' : 'text-purple-300'}">ขั้น ${lv}/${u.maxLv}</span>
                            </div>
                            <div class="flex gap-1 my-1.5">${pips}</div>
                            <p class="text-[11px] text-slate-400 leading-relaxed">${u.desc}</p>
                            <div class="text-[11px] font-semibold mt-1.5 ${lv > 0 ? 'text-emerald-300' : 'text-slate-500'}">
                              ผลปัจจุบัน: ${u.effectText(lv)}
                            </div>
                          </div>

                          ${isMax
                            ? `<div class="w-full py-1.5 rounded-xl bg-amber-950/60 border border-amber-500/40 text-center text-xs font-bold text-amber-300">✅ พัฒนาเต็มขั้นแล้ว</div>`
                            : `<button onclick="MetaEngine.buyUpgrade('${u.id}', '${mode}')" ${canBuy ? '' : 'disabled'}
                                class="w-full py-2 rounded-xl text-xs font-bold transition ${
                                  canBuy
                                    ? 'bg-purple-500 hover:bg-purple-400 text-slate-950 shadow cursor-pointer'
                                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                                }">
                                ${canBuy ? `✨ อัปเกรดขั้น ${lv + 1} (${nextCost} 🔮)` : `ต้องการ ${nextCost} 🔮`}
                              </button>`
                          }
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- แถบปุ่มล่าง -->
          <div class="p-3.5 border-t border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] text-slate-400">💡 แต้ม 🔮 ได้รับอัตโนมัติทุกครั้งเมื่อจบรอบ (ผ่านชั้น +6 / ชนะห้อง +5 / สะกด +8 / ปราบบอส +35 / ขั้นต่ำ +10)</span>
            ${mode === 'postDefeat' ? `
              <button onclick="UI.closeModal(); UI.openMasterSelect();"
                class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold shadow">
                🔥 เริ่มรอบใหม่ทันที
              </button>
            ` : `
              <button onclick="${closeAction}" class="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-bold">
                เรียบร้อย
              </button>
            `}
          </div>
        </div>
      </div>
    `;
    UI.showModal(html);
  }
};