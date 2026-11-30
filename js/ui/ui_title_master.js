// ==========================================
// หน้าแรก (Title + ปุ่มโหลดเซฟ 5 ช่อง + หอบรรพตบะ) & Hero Showcase บารมี 5 ขั้น (VeilRealm v0.5.0)
// ==========================================

Object.assign(UI, {
  // ------------------------------------------
  // 1. หน้าแรก (Title Screen)
  // ------------------------------------------
  openLoadSaveFromTitle() {
    if (typeof SaveManager !== 'undefined' && typeof SaveManager.openSlotsModal === 'function') {
      SaveManager.openSlotsModal('title');
      return;
    }
    showToast('⚠️ ไฟล์ js/save_slots.js ยังไม่ทำงาน กรุณากด F12 เช็ก Console ครับ', 'error');
  },

  renderTitleScreen() {
    const hasSaveMgr = typeof SaveManager !== 'undefined';
    const hasFiveSlots = hasSaveMgr && typeof SaveManager.openSlotsModal === 'function';
    const hasSave = hasSaveMgr && SaveManager.hasSave();
    const occupiedCount = hasFiveSlots ? SaveManager.countOccupied() : (hasSave ? 1 : 0);
    const latestSlot = hasFiveSlots ? SaveManager.findLatestSlot() : null;
    const latestData = (latestSlot && SaveManager.getSlotRaw) ? SaveManager.getSlotRaw(latestSlot) : null;
    const totalFloors = typeof TOTAL_ACT_FLOORS !== 'undefined' ? TOTAL_ACT_FLOORS : 15;

    const hasMeta = typeof MetaEngine !== 'undefined';
    const essence = hasMeta ? MetaEngine.getEssence() : 0;
    const canUpgradeMeta = hasMeta && MetaEngine.canAffordAny();

    this.getRoot().innerHTML = `
      <div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
        <div class="max-w-md w-full bg-slate-900/90 border border-amber-500/40 rounded-3xl p-8 text-center shadow-2xl">
          <div class="text-5xl mb-3">🕯️</div>
          <h1 class="text-3xl font-extrabold text-amber-300 tracking-wide">แดนเร้นภพ</h1>
          <p class="text-xs text-slate-400 tracking-widest uppercase mt-1 mb-6">VeilRealm • v0.5.0 (15 ชั้น • บารมี 5 ขั้น)</p>

          <div class="space-y-3">
            ${hasSave && latestData ? `
              <button onclick="UI.continueGame(${latestSlot})"
                class="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-base shadow-lg transition flex flex-col items-center">
                <span>▶️ เล่นต่อล่าสุด (ช่อง #${latestSlot})</span>
                <span class="text-[11px] font-semibold opacity-80 mt-0.5">
                  ${latestData.summary.masterIcon} ${latestData.summary.masterName} • บทที่ ${latestData.summary.act} ชั้น ${latestData.summary.floor}/${totalFloors}
                </span>
              </button>
            ` : ''}

            <button onclick="UI.openMasterSelect()"
              class="w-full py-3 rounded-xl ${hasSave && latestData ? 'bg-slate-800 hover:bg-slate-700 text-amber-200 border border-amber-500/30' : 'bg-amber-500 hover:bg-amber-400 text-slate-950'} font-bold text-base transition">
              ✨ เริ่มเกมใหม่
            </button>

            <button onclick="UI.openLoadSaveFromTitle()"
              class="w-full py-2.5 px-4 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-emerald-200 border border-emerald-500/40 font-bold text-sm transition flex items-center justify-between">
              <span>📂 โหลดเซฟเกม (5 ช่อง)</span>
              <span class="px-2 py-0.5 rounded-full bg-slate-950 border border-emerald-500/40 text-xs text-emerald-300">
                ${hasFiveSlots ? `${occupiedCount}/5 ช่อง` : '⚠️ เช็กไฟล์เซฟ'}
              </span>
            </button>

            ${hasMeta ? `
              <button onclick="MetaEngine.openShrineModal('title')"
                class="w-full py-2.5 px-4 rounded-xl border font-bold text-sm transition flex items-center justify-between ${
                  canUpgradeMeta
                    ? 'bg-purple-950/90 hover:bg-purple-900 border-purple-400 text-purple-100 shadow-lg shadow-purple-500/20'
                    : 'bg-slate-800/90 hover:bg-slate-700 border-purple-500/35 text-purple-200'
                }">
                <span>🏛️ หอบรรพตบะ (พรถาวร)</span>
                <span class="flex items-center gap-1.5 text-xs">
                  <span class="px-2 py-0.5 rounded-full bg-slate-950/90 border border-purple-400/50 text-purple-200">🔮 ${essence}</span>
                  ${canUpgradeMeta ? `<span class="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold animate-pulse">อัพได้!</span>` : ''}
                </span>
              </button>
            ` : ''}

            <button onclick="UI.openWikiModal('spirits')"
              class="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-cyan-200 border border-cyan-500/30 font-semibold text-sm transition">
              📖 ตำราเร้นภพ 50 ตน & 6 สำนัก (Wiki)
            </button>
          </div>
        </div>
      </div>
    `;
  },

  // ------------------------------------------
  // 2. หน้าเลือก "ผู้ใช้เร้นภพ" แบบ Hero Showcase เต็มจอ
  // ------------------------------------------
  getTargetNewGameSlot() {
    if (typeof SaveManager === 'undefined' || !SaveManager.findFirstEmptySlot) return 1;
    if (SaveManager.pendingNewGameSlot) return SaveManager.pendingNewGameSlot;
    return SaveManager.findFirstEmptySlot() || SaveManager.getActiveSlot() || 1;
  },

  openMasterSelect(targetSlot = null) {
    const list = this.getSpiritUsersList();
    this.selectedMasterId = list[0] ? list[0].id : null;
    this.previewMasterId = null;
    if (typeof SaveManager !== 'undefined') {
      SaveManager.pendingNewGameSlot = targetSlot || SaveManager.findFirstEmptySlot() || SaveManager.getActiveSlot() || 1;
    }
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    this.renderMasterSelectScreen();
  },

  previewMaster(masterId) {
    if (this.previewMasterId === masterId) return;
    this.previewMasterId = masterId;
    this.updateMasterHeroStage();
  },

  clearMasterPreview() {
    if (!this.previewMasterId) return;
    this.previewMasterId = null;
    this.updateMasterHeroStage();
  },

  selectMasterCard(masterId) {
    this.selectedMasterId = masterId;
    this.previewMasterId = null;
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    this.renderMasterSelectScreen();
  },

  confirmStartNewGame() {
    if (!this.selectedMasterId) {
      return showToast('กรุณาเลือกผู้ใช้เร้นภพก่อนออกเดินทางครับ', 'warn');
    }
    this.startNewGameWithMaster(this.selectedMasterId);
  },

  buildMasterHeroStageHtml(master, isPreviewOnly) {
    const theme = this.getTribeTheme(master.starterTribe);
    const detail = (typeof MASTERS_DB !== 'undefined') ? MASTERS_DB[master.id] : null;
    const starters = (master.starterIds || []).map(id => SPIRITS_DB.find(s => s.id === id)).filter(Boolean);
    const selectedObj = this.getSpiritUsersList().find(u => u.id === this.selectedMasterId) || master;

    const metaGold = (typeof MetaEngine !== 'undefined') ? MetaEngine.getStartGoldBonus() : 0;
    const metaKarma = (typeof MetaEngine !== 'undefined') ? MetaEngine.getStartKarmaBonus() : 0;
    const metaRareYantra = (typeof MetaEngine !== 'undefined') && MetaEngine.hasStartRareYantra();
    const totalStartGold = (master.bonusGold || 120) + metaGold;

    const targetSlot = this.getTargetNewGameSlot();
    const slotExisting = (typeof SaveManager !== 'undefined' && SaveManager.getSlotRaw)
      ? SaveManager.getSlotRaw(targetSlot)
      : null;

    const bonusItemsHtml = master.bonusItems
      ? Object.entries(master.bonusItems).map(([id, qty]) => {
          const it = ITEMS_DB[id];
          if (!it) return '';
          return `<span title="${it.name}: ${it.desc}" class="px-2 py-0.5 rounded-lg bg-slate-900/90 border border-slate-700 text-[11px] text-slate-200 cursor-help">${it.icon} ${it.name} x${qty}</span>`;
        }).join('')
      : '';

    return `
      <div class="relative w-full h-full flex-1 bg-gradient-to-br ${theme.glow} transition-colors duration-300 flex items-center justify-center px-4 sm:px-8 py-4 sm:py-6 overflow-hidden">
        <div class="absolute left-1/4 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full ${theme.orb} blur-3xl pointer-events-none"></div>

        <div class="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center animate-hero-in">

          <!-- ฝั่งซ้าย (7 คอลัมน์): ภาพผู้ใช้เร้นภพขนาดใหญ่ + ช่องโปรไฟล์ 1:1 เร้นภพเริ่มต้น 3 ตน -->
          <div class="lg:col-span-7 flex flex-col items-center justify-between gap-4">
            <div class="w-full relative flex flex-col items-center">
              ${this.getMasterArtHtml(master, false)}
              <div class="w-56 sm:w-72 h-3 bg-black/75 rounded-full blur-md -mt-2"></div>
            </div>

            <div class="w-full max-w-md">
              <div class="flex items-center justify-between text-[11px] text-slate-400 mb-2 px-1">
                <span class="font-bold text-slate-300">⚔️ เร้นภพเริ่มต้นคงที่ (3 ตน)</span>
                <span>ชี้เมาส์ที่รูปเพื่อดูสเตตัส & Passive</span>
              </div>
              <div class="grid grid-cols-3 gap-3">
                ${starters.map((sp, idx) => {
                  const st = sp.stats || {};
                  const bst = (st.hp || 0) + (st.patk || 0) + (st.matk || 0) + (st.def || 0) + (st.res || 0) + (st.spd || 0);
                  const posLabel = idx === 0 ? '🛡️ แนวหน้า #1' : `⚔️ แนวหลัง #${idx + 1}`;
                  return `
                    <div class="group relative flex flex-col items-center p-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800/95 border border-slate-700/80 hover:${theme.ring} transition cursor-pointer">
                      <div class="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-60 sm:w-64 p-3 rounded-2xl bg-slate-950/95 border ${theme.ring} shadow-2xl z-40 text-left backdrop-blur-md">
                        <div class="flex items-center justify-between gap-1 flex-wrap">
                          <span class="font-bold text-xs text-amber-200">${sp.icon} ${sp.name}</span>
                          <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">BST ${bst}</span>
                        </div>
                        <div class="flex items-center gap-1 mt-1 flex-wrap">
                          <span class="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-200">${posLabel}</span>
                          ${renderTribeBadgesHtml(sp.tribes)}
                        </div>
                        <div class="grid grid-cols-3 gap-1 text-[10px] text-slate-200 mt-2 bg-slate-900/90 rounded-lg p-1.5">
                          <span>❤️ HP <b>${st.hp}</b></span>
                          <span>⚔️ กาย <b>${st.patk}</b></span>
                          <span>✨ เวท <b>${st.matk}</b></span>
                          <span>🛡️ DEF <b>${st.def}</b></span>
                          <span>🔮 RES <b>${st.res}</b></span>
                          <span>⚡ SPD <b>${st.spd}</b></span>
                        </div>
                        ${sp.passive ? `
                          <div class="mt-2 pt-1.5 border-t border-slate-800 text-[10px] leading-relaxed">
                            <span class="font-bold text-amber-300">🌟 ${sp.passive.name}:</span>
                            <span class="text-slate-300">${sp.passive.desc}</span>
                          </div>
                        ` : ''}
                      </div>

                      <div class="relative w-full">
                        ${this.getStarterPortraitSquareHtml(sp)}
                        <span class="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-slate-950/85 border border-slate-700 text-[9px] font-bold text-amber-200">
                          ${idx === 0 ? '🛡️ #1' : `#${idx + 1}`}
                        </span>
                      </div>
                      <div class="w-full text-center mt-1.5">
                        <div class="text-[11px] font-bold text-slate-100 truncate">${sp.name}</div>
                        <div class="flex justify-center gap-0.5 mt-0.5 flex-wrap">${renderTribeBadgesHtml(sp.tribes)}</div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- ฝั่งขวา (5 คอลัมน์): รายละเอียดผู้ใช้เร้นภพ + ผังบารมี 5 ขั้น + เลือกช่องเซฟ + ออกเดินทาง -->
          <div class="lg:col-span-5 flex flex-col gap-3">
            <div class="p-5 rounded-3xl bg-slate-900/85 border ${theme.ring} backdrop-blur-md shadow-2xl space-y-3">
              <div class="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-2xl sm:text-3xl font-extrabold ${theme.accent}">${master.icon} ${master.name}</span>
                  </div>
                  <div class="flex items-center gap-2 mt-1.5 flex-wrap">
                    ${renderTribeBadgesHtml([master.starterTribe])}
                    ${master.roleLabel ? `<span class="text-xs font-semibold text-cyan-300">${master.roleLabel}</span>` : ''}
                  </div>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                  isPreviewOnly
                    ? 'bg-slate-800 border-slate-600 text-slate-300'
                    : 'bg-amber-500/20 border-amber-400 text-amber-200'
                }">
                  ${isPreviewOnly ? '👁️ พรีวิว (คลิกเพื่อเลือก)' : '✅ เลือกสำนักนี้อยู่'}
                </span>
              </div>

              <p class="text-xs text-slate-300 leading-relaxed">${master.desc}</p>

              ${detail ? `
                <div class="space-y-2 pt-1">
                  <div class="p-2.5 rounded-xl bg-indigo-950/65 border border-indigo-400/35 text-xs">
                    <div class="font-bold text-indigo-200">✨ อาคมบัญชา: ${detail.command.icon} ${detail.command.name} <span class="text-[10px] font-normal text-indigo-300">(CD 4 ➔ 2 รอบ • ไม่เสียเทิร์น)</span></div>
                    <div class="text-[11px] text-slate-200 mt-0.5 leading-relaxed">${detail.command.desc}</div>
                  </div>

                  <div class="p-2.5 rounded-xl bg-emerald-950/55 border border-emerald-500/35 text-xs">
                    <div class="font-bold text-emerald-200">✨ ${detail.resonance.name} <span class="text-[10px] font-normal text-emerald-300">(จำพรรค์${detail.tribe} 2/3 ในสนาม)</span></div>
                    <div class="text-[11px] text-slate-200 mt-0.5 leading-relaxed">${detail.resonance.desc}</div>
                  </div>

                  <div class="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                    <b class="text-amber-300">🌟 Passive สำนัก:</b> ${detail.basePassive}
                  </div>

                  <div class="group relative inline-block">
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-amber-500/30 text-[11px] text-amber-200 font-semibold cursor-help">
                      👑 ชี้เมาส์ดูผังเลื่อนขั้นบารมี (ขั้น 2 – ขั้น 5)
                    </span>
                    <div class="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute bottom-full left-0 mb-2 w-80 sm:w-96 p-3 rounded-2xl bg-slate-950/95 border border-amber-400/60 shadow-2xl z-40 text-[10px] space-y-2 backdrop-blur-md">
                      ${detail.tier2 ? `
                        <div>
                          <div class="font-bold text-cyan-300">⬆️ ขั้น 2 (${MASTER_TIER_COSTS[2]} ⭐ • Passive + ลด CD เหลือ 3)</div>
                          <div class="text-slate-200 mt-0.5">• <b>${detail.tier2.A.name}:</b> ${detail.tier2.A.desc}</div>
                          <div class="text-slate-200">• <b>${detail.tier2.B.name}:</b> ${detail.tier2.B.desc}</div>
                        </div>
                      ` : ''}
                      ${detail.tier3 ? `
                        <div class="pt-1.5 border-t border-slate-800">
                          <div class="font-bold text-emerald-300">✨ ขั้น 3 (${MASTER_TIER_COSTS[3]} ⭐ • ค่ายกลพ้องจิต)</div>
                          <div class="text-slate-200 mt-0.5">• <b>${detail.tier3.A.name}:</b> ${detail.tier3.A.desc}</div>
                          <div class="text-slate-200">• <b>${detail.tier3.B.name}:</b> ${detail.tier3.B.desc}</div>
                        </div>
                      ` : ''}
                      ${detail.tier4 ? `
                        <div class="pt-1.5 border-t border-slate-800">
                          <div class="font-bold text-indigo-300">🔥 ขั้น 4 (${MASTER_TIER_COSTS[4]} ⭐ • ปลุกพลังอาคมบัญชา)</div>
                          <div class="text-slate-200 mt-0.5">• <b>${detail.tier4.A.name}:</b> ${detail.tier4.A.desc}</div>
                          <div class="text-slate-200">• <b>${detail.tier4.B.name}:</b> ${detail.tier4.B.desc}</div>
                        </div>
                      ` : ''}
                      ${detail.tier5 ? `
                        <div class="pt-1.5 border-t border-slate-800">
                          <div class="font-bold text-amber-300">👑 ขั้น 5 (${MASTER_TIER_COSTS[5]} ⭐ • ปฐมอาคม)</div>
                          <div class="text-slate-200 mt-0.5">• <b>${detail.tier5.A.name}:</b> ${detail.tier5.A.desc}</div>
                          <div class="text-slate-200">• <b>${detail.tier5.B.name}:</b> ${detail.tier5.B.desc}</div>
                        </div>
                      ` : ''}
                    </div>
                  </div>
                </div>
              ` : ''}

              <div class="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-1.5">
                <span class="px-2 py-0.5 rounded-lg bg-amber-950/80 border border-amber-500/40 text-[11px] font-bold text-amber-200">
                  💰 ${totalStartGold}${metaGold > 0 ? ` <span class="text-purple-300">(+${metaGold})</span>` : ''}
                </span>
                ${metaKarma > 0 ? `<span class="px-2 py-0.5 rounded-lg bg-purple-950/80 border border-purple-400/50 text-[11px] font-bold text-purple-200">⭐ +${metaKarma} บารมี</span>` : ''}
                ${metaRareYantra ? `<span class="px-2 py-0.5 rounded-lg bg-purple-950/80 border border-purple-400/50 text-[11px] font-bold text-purple-200">🧿 ยันต์ Rare x1</span>` : ''}
                ${bonusItemsHtml}
              </div>
            </div>

            ${typeof SaveManager !== 'undefined' && SaveManager.openSlotsModal ? `
              <div class="px-3.5 py-2 rounded-2xl bg-slate-900/90 border ${slotExisting ? 'border-rose-500/50' : 'border-slate-700'} flex items-center justify-between gap-2 text-xs">
                <div class="truncate">
                  <span class="font-bold ${slotExisting ? 'text-rose-300' : 'text-emerald-300'}">💾 ช่องเซฟ #${targetSlot}</span>
                  <span class="text-slate-400 ml-1">
                    ${slotExisting ? `(⚠️ ทับ ${slotExisting.summary.masterName} บท ${slotExisting.summary.act})` : '(ช่องว่าง)'}
                  </span>
                </div>
                <button type="button" onclick="SaveManager.openSlotsModal('pickNew')"
                  class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-semibold text-amber-200 shrink-0">
                  เปลี่ยนช่อง
                </button>
              </div>
            ` : ''}

            <button type="button" onclick="UI.confirmStartNewGame()"
              class="w-full py-3.5 px-5 rounded-2xl font-extrabold text-base transition bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-xl shadow-amber-500/20 cursor-pointer flex items-center justify-center gap-2">
              <span>🔥 ออกเดินทาง (${selectedObj.icon} ${selectedObj.name})</span>
            </button>
          </div>

        </div>
      </div>
    `;
  },

  updateMasterHeroStage() {
    const stage = document.getElementById('master-hero-stage');
    if (!stage) return;
    const users = this.getSpiritUsersList();
    const displayId = this.previewMasterId || this.selectedMasterId;
    const displayMaster = users.find(m => m.id === displayId) || users[0];
    const isPreviewOnly = !!(this.previewMasterId && this.previewMasterId !== this.selectedMasterId);
    stage.innerHTML = this.buildMasterHeroStageHtml(displayMaster, isPreviewOnly);
  },

  renderMasterSelectScreen() {
    const users = this.getSpiritUsersList();
    const displayId = this.previewMasterId || this.selectedMasterId;
    const displayMaster = users.find(m => m.id === displayId) || users[0];
    const isPreviewOnly = !!(this.previewMasterId && this.previewMasterId !== this.selectedMasterId);

    this.getRoot().innerHTML = `
      <div class="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col overflow-x-hidden">
        <header class="w-full bg-slate-900/90 border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-2 z-20 backdrop-blur-md">
          <button type="button" onclick="UI.renderTitleScreen()" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold">
            ← กลับหน้าแรก
          </button>
          <div class="text-center">
            <h2 class="text-sm sm:text-lg font-extrabold text-amber-300 tracking-wide">🧙‍♂️ เลือกผู้ใช้เร้นภพ (6 สำนัก)</h2>
            <p class="text-[10px] sm:text-xs text-slate-400 hidden sm:block">ชี้เมาส์แถบด้านล่างเพื่อพรีวิว • คลิกเพื่อล็อกเลือก • ชี้รูปเร้นภพเริ่มต้นเพื่อดูสเตตัส</p>
          </div>
          <button type="button" onclick="UI.openWikiModal('masters')" class="px-3 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-semibold">
            📖 ตำรา 6 สำนัก
          </button>
        </header>

        <main id="master-hero-stage" class="flex-1 w-full flex flex-col">
          ${this.buildMasterHeroStageHtml(displayMaster, isPreviewOnly)}
        </main>

        <footer onmouseleave="UI.clearMasterPreview()" class="w-full bg-slate-900/95 border-t border-slate-800 px-3 sm:px-6 py-3 z-20 backdrop-blur-md">
          <div class="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            ${users.map(m => {
              const isSelected = m.id === this.selectedMasterId;
              const theme = this.getTribeTheme(m.starterTribe);
              return `
                <button type="button"
                  onmouseenter="UI.previewMaster('${m.id}')"
                  onclick="UI.selectMasterCard('${m.id}')"
                  class="text-left p-2 rounded-2xl border transition flex items-center gap-2.5 cursor-pointer ${
                    isSelected
                      ? `bg-amber-950/65 border-amber-400 ring-2 ring-amber-400/60 shadow-lg shadow-amber-500/15 -translate-y-0.5`
                      : `bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 hover:${theme.ring}`
                  }">
                  ${this.getMasterArtHtml(m, true)}
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-bold truncate ${isSelected ? 'text-amber-300' : 'text-slate-100'}">${m.name}</div>
                    <div class="mt-0.5 flex items-center gap-1">
                      ${renderTribeBadgesHtml([m.starterTribe])}
                    </div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </footer>
      </div>
    `;
  },

  continueGame(slot = null) {
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    if (typeof SaveManager !== 'undefined' && SaveManager.load(slot) && GameState.team.length > 0) {
      if (typeof MasterEngine !== 'undefined') MasterEngine.ensureProgress();
      if (!GameState.map && typeof MapEngine !== 'undefined') MapEngine.generateActMap(GameState.act || 1);
      this.renderMapScreen();
    } else {
      this.openMasterSelect();
    }
  },

  startNewGameWithMaster(masterId) {
    try {
      const targetSlot = this.getTargetNewGameSlot();
      if (typeof SaveManager !== 'undefined' && SaveManager.getSlotRaw) {
        const existing = SaveManager.getSlotRaw(targetSlot);
        if (existing) {
          const ok = confirm(`ช่องเซฟ #${targetSlot} มีข้อมูลอยู่ (${existing.summary.masterName} บทที่ ${existing.summary.act})\nยืนยันเริ่มรอบใหม่และบันทึกทับช่องนี้หรือไม่?`);
          if (!ok) return;
        }
        SaveManager.setActiveSlot(targetSlot);
        SaveManager.clear(targetSlot);
        SaveManager.pendingNewGameSlot = null;
      }

      const users = this.getSpiritUsersList();
      const master = users.find(m => m.id === masterId) || users[0];
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');

      const hasMeta = typeof MetaEngine !== 'undefined';
      const starterIds = (Array.isArray(master.starterIds) && master.starterIds.length === MAX_TEAM_SIZE)
        ? master.starterIds
        : ['hunpayon', 'shikigami', 'paperdoll'];

      const team = starterIds.map(id => {
        const sp = createSpiritInstance(id, 1, false);
        if (hasMeta) MetaEngine.applyHpBonusToSpirit(sp, true);
        return sp;
      });

      GameState.act = 1;
      GameState.floor = 1;
      GameState.gold = (master.bonusGold || 120) + (hasMeta ? MetaEngine.getStartGoldBonus() : 0);
      GameState.karma = hasMeta ? MetaEngine.getStartKarmaBonus() : 0;
      GameState.master = master;
      if (typeof MasterEngine !== 'undefined') MasterEngine.resetProgress();
      GameState.activeVow = null;
      GameState.stats = { wins: 0, captured: 0, bossesDefeated: 0 };

      const startYantras = [];
      if (typeof YantraEngine !== 'undefined' && YantraEngine.getRandom) {
        startYantras.push(YantraEngine.getRandom('common'));
        if (hasMeta && MetaEngine.hasStartRareYantra()) {
          const rareY = YantraEngine.getRandom('rare');
          if (rareY) startYantras.push(rareY);
        }
      }

      GameState.inventory = {
        items: {
          herb: 2,
          holyWater: 1,
          incense: 1,
          tigerOil: 1,
          saiSin: 1,
          sealPaper: 3,
          sacredRice: 1
        },
        yantras: startYantras,
        relics: []
      };

      if (master.bonusItems && typeof master.bonusItems === 'object') {
        Object.entries(master.bonusItems).forEach(([itemId, qty]) => {
          InventoryHelper.add(itemId, qty);
        });
      }

      if (hasMeta) {
        const metaItems = MetaEngine.getStartItemsBonus();
        Object.entries(metaItems).forEach(([itemId, qty]) => {
          InventoryHelper.add(itemId, qty);
        });
      }

      GameState.bench = [];
      GameState.team = team;
      TeamManager.enforceLimits();

      if (typeof MapEngine !== 'undefined' && MapEngine.generateActMap) {
        MapEngine.generateActMap(1);
      }
      if (typeof SaveManager !== 'undefined') SaveManager.save(targetSlot);

      const namesText = team.map(t => t.name).join(', ');
      showToast(`✨ บันทึกช่อง #${targetSlot} • อัญเชิญทีม 3 ตน: ${namesText}!`, 'success');
      this.renderMapScreen();
    } catch (err) {
      console.error('startNewGameWithMaster error:', err);
      showToast(`เกิดข้อผิดพลาดตอนเริ่มเกม: ${err.message}`, 'error');
    }
  }
});