// ==========================================
// ระบบเซฟเกม 5 ช่อง (Save Slots 1-5) + ตัวจัดการสปีดต่อสู้ (1x / 1.5x / 2x) (VeiRalm v0.4.5)
// โหลดต่อจาก js/state_and_audio.js โดยไม่ต้องแก้ไฟล์ state_and_audio.js เดิม
// ==========================================

const SAVE_SLOTS_COUNT = 5;
const SAVE_SLOT_PREFIX = 'veiralm_save_slot_';
const ACTIVE_SLOT_KEY = 'veiralm_active_slot';
const BATTLE_SPEED_KEY = 'veiralm_battle_speed';

// ------------------------------------------
// 1. ระบบปรับความเร็วแอนิเมชันต่อสู้ (1x / 1.5x / 2x)
// ------------------------------------------
const BattleSpeed = {
  LEVELS: [1, 1.5, 2],

  get() {
    try {
      const raw = parseFloat(localStorage.getItem(BATTLE_SPEED_KEY));
      if (this.LEVELS.includes(raw)) return raw;
    } catch (e) {}
    return 1;
  },

  set(val) {
    const valid = this.LEVELS.includes(val) ? val : 1;
    try {
      localStorage.setItem(BATTLE_SPEED_KEY, String(valid));
    } catch (e) {}
    if (typeof GameState !== 'undefined' && GameState.settings) {
      GameState.settings.battleSpeed = valid;
    }
    this.applyCss();
    return valid;
  },

  cycle() {
    const cur = this.get();
    const idx = this.LEVELS.indexOf(cur);
    const next = this.LEVELS[(idx + 1) % this.LEVELS.length];
    return this.set(next);
  },

  applyCss() {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.style.setProperty('--battle-speed', String(this.get()));
    }
  },

  getButtonMeta(spd = this.get()) {
    if (spd === 2) {
      return {
        label: '⚡⚡ 2x',
        cls: 'bg-orange-500 hover:bg-orange-400 border-orange-300 text-slate-950 font-extrabold'
      };
    }
    if (spd === 1.5) {
      return {
        label: '⚡ 1.5x',
        cls: 'bg-amber-950/90 hover:bg-amber-900 border-amber-400/70 text-amber-200 font-bold'
      };
    }
    return {
      label: '⚡ 1x',
      cls: 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200 font-semibold'
    };
  }
};

// ------------------------------------------
// 2. ขยาย SaveManager เดิมให้รองรับ 5 ช่องเซฟเต็มระบบ
// ------------------------------------------
(function upgradeSaveManagerToFiveSlots() {
  const legacySave = (typeof SaveManager !== 'undefined') ? { ...SaveManager } : null;

  const FiveSlotSaveManager = {
    activeSlot: 1,
    pendingNewGameSlot: null,

    init() {
      try {
        const savedActive = parseInt(localStorage.getItem(ACTIVE_SLOT_KEY), 10);
        if (savedActive >= 1 && savedActive <= SAVE_SLOTS_COUNT) {
          this.activeSlot = savedActive;
        }
      } catch (e) {}

      this.migrateLegacySave();
      BattleSpeed.applyCss();
    },

    // ย้ายเซฟเดี่ยวแบบเก่าเข้าช่องที่ 1 อัตโนมัติ (ถ้ายังไม่มีเซฟใน 5 ช่อง)
    migrateLegacySave() {
      if (this.countOccupied() > 0) return;
      if (!legacySave || typeof legacySave.hasSave !== 'function' || !legacySave.hasSave()) return;
      try {
        if (typeof legacySave.load === 'function' && legacySave.load()) {
          if (typeof GameState !== 'undefined' && Array.isArray(GameState.team) && GameState.team.length > 0) {
            this.save(1);
            if (typeof legacySave.clear === 'function') legacySave.clear();
          }
        }
      } catch (e) {
        console.warn('Legacy save migration skipped:', e);
      }
    },

    getSlotKey(slot) {
      const s = Math.max(1, Math.min(SAVE_SLOTS_COUNT, Number(slot) || 1));
      return `${SAVE_SLOT_PREFIX}${s}`;
    },

    getActiveSlot() {
      return this.activeSlot || 1;
    },

    setActiveSlot(slot) {
      const s = Math.max(1, Math.min(SAVE_SLOTS_COUNT, Number(slot) || 1));
      this.activeSlot = s;
      try {
        localStorage.setItem(ACTIVE_SLOT_KEY, String(s));
      } catch (e) {}
      return s;
    },

    getSlotRaw(slot) {
      try {
        const raw = localStorage.getItem(this.getSlotKey(slot));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.state || !Array.isArray(parsed.state.team) || parsed.state.team.length === 0) {
          return null;
        }
        return parsed;
      } catch (e) {
        return null;
      }
    },

    getAllSlots() {
      const arr = [];
      for (let i = 1; i <= SAVE_SLOTS_COUNT; i++) {
        const data = this.getSlotRaw(i);
        arr.push({
          slot: i,
          exists: !!data,
          savedAt: data ? data.savedAt : 0,
          summary: data ? data.summary : null
        });
      }
      return arr;
    },

    countOccupied() {
      return this.getAllSlots().filter(s => s.exists).length;
    },

    findFirstEmptySlot() {
      const empty = this.getAllSlots().find(s => !s.exists);
      return empty ? empty.slot : null;
    },

    findLatestSlot() {
      const occupied = this.getAllSlots().filter(s => s.exists);
      if (occupied.length === 0) return null;
      occupied.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      return occupied[0].slot;
    },

    hasSave() {
      return this.countOccupied() > 0;
    },

    // บันทึกรอบปัจจุบันลงช่องที่ระบุ (ค่าเริ่มต้น = ช่องที่กำลังเล่นอยู่)
    save(slot = null) {
      if (typeof GameState === 'undefined' || !Array.isArray(GameState.team) || GameState.team.length === 0) {
        return false;
      }
      const targetSlot = slot ? this.setActiveSlot(slot) : this.getActiveSlot();
      try {
        const snapshot = JSON.parse(JSON.stringify(GameState));
        const master = GameState.master || {};
        const payload = {
          version: '0.4.5',
          savedAt: Date.now(),
          summary: {
            masterId: master.id || '',
            masterName: master.name || 'ผู้ใช้เร้นภพ',
            masterIcon: master.icon || '🕯️',
            act: GameState.act || 1,
            floor: GameState.floor || 1,
            gold: GameState.gold || 0,
            karma: GameState.karma || 0,
            team: (GameState.team || []).map(sp => ({
              icon: sp.icon || '👻',
              name: sp.name || '',
              level: sp.level || 1
            })),
            benchCount: (GameState.bench || []).length
          },
          state: snapshot
        };
        localStorage.setItem(this.getSlotKey(targetSlot), JSON.stringify(payload));
        return true;
      } catch (e) {
        console.error('SaveManager.save failed:', e);
        return false;
      }
    },

    // โหลดเซฟจากช่องที่เลือก (ถ้าไม่ระบุ จะโหลดช่องล่าสุดที่เล่น)
    load(slot = null) {
      const targetSlot = slot || (this.getSlotRaw(this.activeSlot) ? this.activeSlot : this.findLatestSlot());
      if (!targetSlot) return false;
      const data = this.getSlotRaw(targetSlot);
      if (!data || !data.state) return false;

      try {
        const s = data.state;
        Object.assign(GameState, s);
        GameState.team = Array.isArray(s.team) ? s.team : [];
        GameState.bench = Array.isArray(s.bench) ? s.bench : [];
        GameState.activeVow = s.activeVow || null;
        GameState.stats = s.stats || { wins: 0, captured: 0, bossesDefeated: 0 };
        GameState.settings = {
          muted: false,
          ...(s.settings || {}),
          battleSpeed: BattleSpeed.get()
        };

        this.setActiveSlot(targetSlot);
        if (typeof MasterEngine !== 'undefined' && MasterEngine.ensureProgress) {
          MasterEngine.ensureProgress();
        }
        BattleSpeed.applyCss();
        return GameState.team.length > 0;
      } catch (e) {
        console.error('SaveManager.load failed:', e);
        return false;
      }
    },

    // ล้างเซฟเฉพาะช่องที่กำลังเล่นอยู่ (เช่น ตอนแพ้ในโหมด Roguelite)
    clear(slot = null) {
      const targetSlot = slot || this.getActiveSlot();
      try {
        localStorage.removeItem(this.getSlotKey(targetSlot));
      } catch (e) {}
    },

    clearSlot(slot) {
      this.clear(slot);
    },

    formatTime(ts) {
      if (!ts) return '-';
      const d = new Date(ts);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      return `${dd}/${mm} ${hh}:${mi}`;
    },

    // ------------------------------------------
    // หน้าต่างจัดการเซฟ 5 ช่อง (mode: 'title' | 'ingame' | 'pickNew')
    // ------------------------------------------
    openSlotsModal(mode = 'title') {
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
      const slots = this.getAllSlots();
      const active = this.getActiveSlot();
      const targetNew = this.pendingNewGameSlot || this.findFirstEmptySlot() || active;

      const titleMap = {
        title:   '💾 จัดการเซฟเกม (5 ช่อง)',
        ingame:  `💾 บันทึก / โหลดเกม (กำลังเล่น: ช่อง #${active})`,
        pickNew: '💾 เลือกช่องเซฟสำหรับรอบใหม่'
      };
      const subMap = {
        title:   'เลือกโหลดรอบที่บันทึกไว้ เริ่มรอบใหม่ในช่องว่าง หรือลบเซฟที่ไม่ต้องการ',
        ingame:  'บันทึกความคืบหน้าลงช่องใดก็ได้ (สำรองหลายสายเล่น) หรือสลับไปโหลดช่องอื่น',
        pickNew: 'เลือก 1 จาก 5 ช่องเพื่อใช้บันทึกการเดินทางรอบนี้ (เลือกช่องที่มีข้อมูลจะเป็นการบันทึกทับ)'
      };

      const html = `
        <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div class="bg-slate-900 border border-amber-400/60 rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            <div class="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-2">
              <div>
                <h3 class="text-lg font-extrabold text-amber-300">${titleMap[mode] || titleMap.title}</h3>
                <p class="text-xs text-slate-400 mt-0.5">${subMap[mode] || ''}</p>
              </div>
              <button onclick="UI.closeModal()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">ปิด ✕</button>
            </div>

            <div class="p-4 overflow-y-auto space-y-2.5">
              ${slots.map(item => {
                const s = item.summary;
                const isActive = mode === 'ingame' && item.slot === active;
                const isPickedNew = mode === 'pickNew' && item.slot === targetNew;

                if (!item.exists) {
                  return `
                    <div class="p-3.5 rounded-2xl border border-dashed ${isPickedNew ? 'border-amber-400 bg-amber-950/30' : 'border-slate-700 bg-slate-950/60'} flex flex-wrap items-center justify-between gap-3">
                      <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-extrabold text-slate-400">
                          #${item.slot}
                        </div>
                        <div>
                          <div class="text-sm font-bold text-slate-300">ช่องเซฟ #${item.slot} — ว่างเปล่า</div>
                          <div class="text-[11px] text-slate-500">ยังไม่มีข้อมูลการเดินทาง</div>
                        </div>
                      </div>
                      <div class="flex items-center gap-2">
                        ${mode === 'ingame' ? `
                          <button onclick="SaveManager.saveCurrentToSlot(${item.slot})"
                            class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold">
                            💾 บันทึกลงช่องนี้
                          </button>
                        ` : (mode === 'pickNew' ? `
                          <button onclick="SaveManager.pickSlotForNewGame(${item.slot})"
                            class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold">
                            ✅ เลือกช่องนี้
                          </button>
                        ` : `
                          <button onclick="SaveManager.startNewInSlot(${item.slot})"
                            class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold">
                            ✨ เริ่มรอบใหม่ช่องนี้
                          </button>
                        `)}
                      </div>
                    </div>
                  `;
                }

                return `
                  <div class="p-3.5 rounded-2xl border transition flex flex-wrap items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-amber-950/35 border-amber-400 shadow-lg shadow-amber-500/10'
                      : (isPickedNew ? 'bg-amber-950/30 border-amber-400' : 'bg-slate-800/90 border-slate-700 hover:border-slate-500')
                  }">
                    <div class="flex items-start gap-3 min-w-0 flex-1">
                      <div class="w-11 h-11 rounded-xl bg-slate-950 border border-slate-700 flex flex-col items-center justify-center shrink-0">
                        <span class="text-lg leading-none">${s.masterIcon}</span>
                        <span class="text-[9px] font-bold text-amber-300 mt-0.5">#${item.slot}</span>
                      </div>
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <span class="font-bold text-sm text-amber-200">${s.masterName}</span>
                          <span class="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-[10px] font-bold text-cyan-200">บทที่ ${s.act} • ชั้น ${s.floor}/7</span>
                          ${isActive ? `<span class="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-extrabold">กำลังเล่นอยู่</span>` : ''}
                        </div>
                        <div class="text-[11px] text-slate-300 mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <span>💰 ${s.gold}</span>
                          <span>⭐ ${s.karma}</span>
                          <span>📦 กรุ ${s.benchCount}</span>
                          <span class="text-slate-400">🕒 ${this.formatTime(item.savedAt)}</span>
                        </div>
                        <div class="text-[10px] text-slate-400 mt-1 truncate">
                          ทีม: ${(s.team || []).map(t => `${t.icon}${t.name} Lv.${t.level}`).join(' • ')}
                        </div>
                      </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                      ${mode === 'ingame' ? `
                        <button onclick="SaveManager.saveCurrentToSlot(${item.slot})"
                          class="px-2.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold">
                          💾 ${isActive ? 'บันทึก' : 'เซฟทับ'}
                        </button>
                        <button onclick="SaveManager.loadSlotAndPlay(${item.slot}, 'ingame')"
                          class="px-2.5 py-1.5 rounded-xl bg-cyan-800 hover:bg-cyan-700 text-white text-xs font-bold">
                          ▶️ โหลด
                        </button>
                      ` : (mode === 'pickNew' ? `
                        <button onclick="SaveManager.pickSlotForNewGame(${item.slot})"
                          class="px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold">
                          ⚠️ เลือกทับช่องนี้
                        </button>
                      ` : `
                        <button onclick="SaveManager.loadSlotAndPlay(${item.slot}, 'title')"
                          class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold">
                          ▶️ เล่นต่อ
                        </button>
                      `)}
                      <button onclick="SaveManager.deleteSlotFromModal(${item.slot}, '${mode}')"
                        class="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950 border border-slate-700 hover:border-rose-500/60 text-slate-300 hover:text-rose-200 text-xs">
                        🗑️
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="p-3.5 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-[11px] text-slate-400">
              <span>💡 เกมบันทึกอัตโนมัติในช่องที่กำลังเล่นอยู่หลังจบศึกทุกครั้ง (ความก้าวหน้าหอบรรพตบะ 🔮 ใช้ร่วมกันทุกช่อง)</span>
            </div>
          </div>
        </div>
      `;
      UI.showModal(html);
    },

    saveCurrentToSlot(slot) {
      const existing = this.getSlotRaw(slot);
      if (existing && slot !== this.getActiveSlot()) {
        if (!confirm(`ยืนยันบันทึกทับเซฟเดิมในช่อง #${slot} (${existing.summary.masterName} บทที่ ${existing.summary.act}) หรือไม่?`)) {
          return;
        }
      }
      if (this.save(slot)) {
        if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');
        showToast(`💾 บันทึกเกมลงช่อง #${slot} เรียบร้อย!`, 'success');
        if (typeof UI !== 'undefined' && UI.renderMapScreen) UI.renderMapScreen();
        this.openSlotsModal('ingame');
      }
    },

    loadSlotAndPlay(slot, mode = 'title') {
      if (mode === 'ingame' && slot !== this.getActiveSlot()) {
        if (!confirm(`ยืนยันสลับไปโหลดเซฟช่อง #${slot}? (ความคืบหน้าปัจจุบันที่ยังไม่ได้กดบันทึกจะถูกแทนที่)`)) {
          return;
        }
      }
      if (this.load(slot)) {
        if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
        UI.closeModal();
        if (!GameState.map && typeof MapEngine !== 'undefined') MapEngine.generateActMap(GameState.act || 1);
        showToast(`▶️ โหลดเซฟช่อง #${slot} แล้ว!`, 'success');
        UI.renderMapScreen();
      } else {
        showToast(`ไม่สามารถโหลดเซฟช่อง #${slot} ได้ครับ`, 'error');
      }
    },

    deleteSlotFromModal(slot, mode = 'title') {
      const existing = this.getSlotRaw(slot);
      if (!existing) return;
      if (!confirm(`ยืนยันลบเซฟช่อง #${slot} (${existing.summary.masterName} บทที่ ${existing.summary.act}) ถาวรหรือไม่?`)) {
        return;
      }
      this.clearSlot(slot);
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
      showToast(`🗑️ ลบเซฟช่อง #${slot} เรียบร้อย`, 'info');
      if (mode === 'title' && typeof UI !== 'undefined' && UI.renderTitleScreen) {
        UI.renderTitleScreen();
      }
      this.openSlotsModal(mode);
    },

    startNewInSlot(slot) {
      this.pendingNewGameSlot = slot;
      UI.closeModal();
      if (typeof UI !== 'undefined' && UI.openMasterSelect) {
        UI.openMasterSelect(slot);
      }
    },

    pickSlotForNewGame(slot) {
      this.pendingNewGameSlot = slot;
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
      UI.closeModal();
      if (typeof UI !== 'undefined' && UI.renderMasterSelectScreen) {
        UI.renderMasterSelectScreen();
      }
    }
  };

  // แทนที่ SaveManager เดิมแบบเข้ากันได้ 100%
  if (typeof SaveManager !== 'undefined') {
    Object.assign(SaveManager, FiveSlotSaveManager);
    SaveManager.init();
  } else {
    window.SaveManager = FiveSlotSaveManager;
    window.SaveManager.init();
  }
})();