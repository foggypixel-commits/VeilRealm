// ==========================================
// หน้าต่างตำราแดนเร้นภพ (Wiki 5 แท็บ: เร้นภพ | ผู้ใช้เร้นภพ | ไอเทม | ยันต์ | แพ้ทาง & สถานะ) (VeiRalm v0.4.3)
// ==========================================

Object.assign(UI, {
  setWikiTribeFilter(tribe) {
    this.wikiTribeFilter = tribe;
    this.openWikiModal('spirits');
  },

  openWikiModal(tab = 'spirits') {
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');

    // แท็บ 1: เร้นภพทั้ง 50 ตน
    const filteredSpirits = this.wikiTribeFilter === 'ALL'
      ? SPIRITS_DB
      : SPIRITS_DB.filter(s => (s.tribes || []).includes(this.wikiTribeFilter));

    const spiritsHtml = `
      <div class="flex flex-wrap gap-1.5 mb-3">
        <button onclick="UI.setWikiTribeFilter('ALL')"
          class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${this.wikiTribeFilter === 'ALL' ? 'bg-cyan-500 text-slate-950 border-cyan-300' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
          ทั้งหมด (${SPIRITS_DB.length})
        </button>
        ${TRIBES.map(tr => `
          <button onclick="UI.setWikiTribeFilter('${tr}')"
            class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${this.wikiTribeFilter === tr ? 'bg-amber-400 text-slate-950 border-amber-200' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}">
            ${TRIBE_META[tr].icon} ${tr}
          </button>
        `).join('')}
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${filteredSpirits.map(s => {
          const st = s.stats || {};
          const bst = (st.hp || 0) + (st.patk || 0) + (st.matk || 0) + (st.def || 0) + (st.res || 0) + (st.spd || 0);
          return `
            <div class="p-3 rounded-xl bg-slate-800/90 border border-slate-700 flex flex-col gap-2">
              <div class="flex items-start gap-3">
                <div class="text-3xl w-11 h-11 flex items-center justify-center bg-slate-900 rounded-lg border border-slate-700 shrink-0">
                  ${s.icon}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <span class="font-bold text-amber-200 text-sm">${s.name}</span>
                    <div class="flex items-center gap-1 flex-wrap">
                      ${renderTribeBadgesHtml(s.tribes)}
                      <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-700">BST ${bst}</span>
                    </div>
                  </div>
                  <div class="grid grid-cols-3 gap-1 text-[10px] text-slate-300 mt-1.5 bg-slate-900/70 rounded-lg p-1.5">
                    <span>❤️ HP: <b>${st.hp}</b></span>
                    <span>⚔️ กาย: <b>${st.patk}</b></span>
                    <span>✨ เวท: <b>${st.matk}</b></span>
                    <span>🛡️ DEF: <b>${st.def}</b></span>
                    <span>🔮 RES: <b>${st.res}</b></span>
                    <span>⚡ SPD: <b>${st.spd}</b></span>
                  </div>
                </div>
              </div>

              ${s.passive ? `
                <div class="px-2.5 py-1.5 rounded-lg bg-amber-950/40 border border-amber-500/30 text-[11px]">
                  <span class="font-bold text-amber-300">🌟 ${s.passive.name}:</span>
                  <span class="text-slate-200">${s.passive.desc}</span>
                </div>
              ` : ''}

              <div class="space-y-1 pt-1 border-t border-slate-700/60">
                <div class="text-[10px] font-bold text-slate-400">ท่าเริ่มต้น (Lv.1)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  ${s.skills.map(sk => `
                    <div class="px-2 py-1 rounded bg-slate-900/80 text-[10px]">
                      <div class="font-semibold text-slate-100 flex items-center justify-between gap-1 flex-wrap">
                        <span>${sk.name}</span>
                        <div class="flex gap-0.5 flex-wrap">${getMoveBadgeHtml(sk)}</div>
                      </div>
                      <div class="text-slate-400 mt-0.5">${sk.desc}</div>
                    </div>
                  `).join('')}
                </div>
              </div>

              ${(s.learnset && s.learnset.length > 0) ? `
                <div class="space-y-1 pt-1 border-t border-slate-700/60">
                  <div class="text-[10px] font-bold text-cyan-300">ท่าปลดล็อกตามเลเวล (ถึง Lv.50)</div>
                  <div class="space-y-1">
                    ${s.learnset.map(ls => `
                      <div class="px-2 py-1 rounded bg-slate-950/70 text-[10px] flex flex-col gap-0.5">
                        <div class="flex items-center justify-between gap-1 flex-wrap">
                          <span class="font-semibold text-cyan-200">Lv.${ls.lv} • ${ls.name}</span>
                          <div class="flex gap-0.5 flex-wrap">${getMoveBadgeHtml(ls)}</div>
                        </div>
                        <div class="text-slate-400">${ls.desc}</div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    // แท็บ 2: ผู้ใช้เร้นภพทั้ง 6 สำนัก
    const mastersList = (typeof MASTERS_DB !== 'undefined') ? Object.values(MASTERS_DB) : [];
    const mastersHtml = `
      <div class="space-y-3">
        <p class="text-xs text-slate-300">
          ผู้ใช้เร้นภพแต่ละสำนักมี <b>ค่ายกลพ้องจิต</b> (ทำงานเมื่อในสนามมีเร้นภพตรงจำพรรค์สำนักอย่างน้อย 2/3 ตน), <b>อาคมบัญชา</b> (กดใช้กลางฉากสู้โดยไม่เสียเทิร์น CD 4 ➔ 3 รอบ) และใช้แต้มตบะเลื่อนขั้นบารมีเลือกสาย A/B ได้ที่หน้าแผนที่ (ขั้น 2 ใช้ <b>60 ⭐</b> / ขั้น 3 ใช้ <b>120 ⭐</b>)
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${mastersList.map(m => {
            const su = this.getSpiritUsersList().find(u => u.id === m.id);
            const starters = (su && su.starterIds ? su.starterIds : []).map(id => SPIRITS_DB.find(s => s.id === id)).filter(Boolean);
            return `
              <div class="p-3.5 rounded-xl bg-slate-800/90 border border-amber-500/35 space-y-2 text-xs">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <span class="text-base font-bold text-amber-300">${m.icon} ${m.name}</span>
                  ${renderTribeBadgesHtml([m.tribe])}
                </div>
                <div class="text-[11px] text-slate-200"><b>🌟 Passive:</b> ${m.basePassive}</div>
                <div class="p-2 rounded-lg bg-emerald-950/50 border border-emerald-500/30 text-[11px] text-emerald-100">
                  <b>✨ ${m.resonance.name} (ครบ 2/3 ในสนาม):</b> ${m.resonance.desc}
                </div>
                <div class="p-2 rounded-lg bg-indigo-950/60 border border-indigo-400/35 text-[11px] text-indigo-100">
                  <b>🔥 อาคมบัญชา — ${m.command.icon} ${m.command.name}:</b> ${m.command.desc}
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px] pt-1 border-t border-slate-700/70">
                  <div class="p-2 rounded bg-slate-900/80"><b class="text-cyan-300">ขั้น 2 (${MASTER_TIER_COSTS[2]} ⭐)</b><br>• ${m.tier2.A.name}: ${m.tier2.A.desc}<br>• ${m.tier2.B.name}: ${m.tier2.B.desc}</div>
                  <div class="p-2 rounded bg-slate-900/80"><b class="text-amber-300">ขั้น 3 (${MASTER_TIER_COSTS[3]} ⭐)</b><br>• ${m.tier3.A.name}: ${m.tier3.A.desc}<br>• ${m.tier3.B.name}: ${m.tier3.B.desc}</div>
                </div>
                ${starters.length > 0 ? `
                  <div class="text-[10px] text-slate-400 pt-1 border-t border-slate-700/60">
                    <b>ทีมเริ่มต้น 3 ตน:</b> ${starters.map(sp => `${sp.icon}${sp.name}`).join(' • ')}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // แท็บ 3: ไอเทมทั้ง 4 หมวด (24 ชิ้น)
    const itemCats = [
      { id: 'heal',   title: '🌿 หมวดยารักษา (Heal)',           border: 'border-emerald-500/40', titleCls: 'text-emerald-300' },
      { id: 'buff',   title: '💪 หมวดเสริมพลัง / บัพ (Buff)',    border: 'border-sky-500/40',     titleCls: 'text-sky-300' },
      { id: 'seal',   title: '📜 หมวดยันต์ผนึก (Seal)',          border: 'border-amber-500/40',   titleCls: 'text-amber-300' },
      { id: 'debuff', title: '🕸️ หมวดตัดกำลัง / ดีบัพ (Debuff)', border: 'border-purple-500/40',  titleCls: 'text-purple-300' }
    ];
    const itemsHtml = `
      <div class="space-y-4">
        ${itemCats.map(cat => {
          const list = Object.values(ITEMS_DB).filter(it => it.cat === cat.id);
          return `
            <div>
              <h4 class="text-sm font-bold ${cat.titleCls} mb-2">${cat.title} (${list.length} ชิ้น)</h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                ${list.map(it => `
                  <div class="p-3 rounded-xl bg-slate-800/90 border ${cat.border} flex items-start justify-between gap-2">
                    <div>
                      <div class="font-bold text-sm text-slate-100">${it.icon} ${it.name}</div>
                      <div class="text-xs text-slate-300 mt-0.5">${it.desc}</div>
                    </div>
                    <span class="text-xs font-bold text-amber-300 bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-700 shrink-0">${it.price} 💰</span>
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // แท็บ 4: ยันต์ทั้งหมด
    const yantrasHtml = `
      <div class="space-y-3">
        <p class="text-xs text-slate-300">ยันต์ที่บวกพลังโจมตี/ป้องกันส่งผลทั้งสายกายภาพและเวท (P.ATK+M.ATK / DEF+RES) พร้อมกัน</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${(typeof YANTRA_DB !== 'undefined' ? YANTRA_DB : []).map(y => `
            <div class="p-3 rounded-xl bg-slate-800/90 border border-amber-500/30 flex items-start justify-between gap-2">
              <div>
                <div class="font-bold text-amber-200 text-sm">🧿 ${y.name}</div>
                <div class="text-xs text-slate-300 mt-0.5">${y.desc}</div>
              </div>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-600 text-slate-300 uppercase shrink-0">${y.rarity || ''}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // แท็บ 5: ตารางแพ้ทาง 6x6 (x0.25) & สถานะผิดปกติ
    const affinityHtml = `
      <div class="space-y-5">
        <div class="space-y-2">
          <div class="text-xs text-slate-300 space-y-1">
            <div>• แถวแนวนอน = <b>จำพรรค์ของท่าโจมตี</b> ➔ คอลัมน์แนวตั้ง = <b>จำพรรค์ของฝ่ายรับ</b></div>
            <div>• เร้นภพ 2 จำพรรค์จะคูณผลเข้าด้วยกัน (<b>⚡x4 / ⚡x2 / x1 / 🛡️x0.5 / 🧱x0.25</b> — ไม่มี 0 ดาเมจแล้ว เพดานต่ำสุดคือ x0.25)</div>
            <div>• <b>โบนัสตรงสาย (STAB):</b> +20% | <b>อาคมปลุกเสก (ตบะ 100%):</b> +35% | <b>ท่าหมู่ 3v3:</b> โดน 2 ตัว 90% / โดน 3 ตัว 78%</div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-center border-collapse">
              <thead>
                <tr class="bg-slate-800 text-amber-200">
                  <th class="p-2 border border-slate-700 text-left">ท่าโจมตี \\ ฝ่ายรับ</th>
                  ${TRIBES.map(t => `<th class="p-2 border border-slate-700">${TRIBE_META[t].icon} ${t}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${TRIBES.map(atk => `
                  <tr class="bg-slate-900/70">
                    <td class="p-2 border border-slate-700 font-bold text-left text-slate-200">${TRIBE_META[atk].icon} ${atk}</td>
                    ${TRIBES.map(def => {
                      const m = getTribeMultiplier(atk, [def]);
                      let cell = '<span class="text-slate-500">ปกติ</span>';
                      if (m === 2.0) cell = '<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">⚡ x2</span>';
                      else if (m === 0.5) cell = '<span class="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold">🛡️ x0.5</span>';
                      else if (m === 0.25) cell = '<span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">🧱 x0.25</span>';
                      return `<td class="p-2 border border-slate-700">${cell}</td>`;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="space-y-2 border-t border-slate-800 pt-4">
          <h4 class="text-sm font-bold text-purple-300">☠️ สถานะผิดปกติ & ยั่วยุ (ติดสถานะหลักได้ 1 อย่าง ยกเว้นสะกดนิ่งที่ซ้อนได้)</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${Object.values(STATUS_DB).map(st => `
              <div class="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
                <div class="font-bold text-slate-100">${st.icon} ${st.name} <span class="text-[10px] text-slate-400">(${st.turns} เทิร์น)</span></div>
                <div class="text-slate-300 text-[11px] mt-0.5">${st.desc}</div>
              </div>
            `).join('')}
            <div class="p-2.5 rounded-xl bg-slate-800/80 border border-amber-500/40 text-xs sm:col-span-2">
              <div class="font-bold text-amber-200">🛡️ ยั่วยุ (Taunt — 2 เทิร์น)</div>
              <div class="text-slate-300 text-[11px] mt-0.5">บังคับให้ท่าโจมตี/ดีบัพเป้าหมายเดี่ยวของศัตรูพุ่งมาที่ตัวนี้แทนเพื่อนอีก 2 ตัว (ท่าโจมตีหมู่ยังคงโดนทั้งหมด)</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const tabContent = tab === 'spirits'
      ? spiritsHtml
      : (tab === 'masters'
        ? mastersHtml
        : (tab === 'items' ? itemsHtml : (tab === 'yantras' ? yantrasHtml : affinityHtml)));

    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-cyan-500/50 rounded-2xl max-w-5xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
          <div class="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-lg font-bold text-cyan-300">📖 ตำราแดนเร้นภพ (Wiki v0.4.3 • 3v3)</h3>
            <div class="flex flex-wrap items-center gap-1.5">
              <button onclick="UI.openWikiModal('spirits')"
                class="px-2.5 py-1 rounded-lg text-xs font-semibold ${tab === 'spirits' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                👻 เร้นภพ (${SPIRITS_DB.length})
              </button>
              <button onclick="UI.openWikiModal('masters')"
                class="px-2.5 py-1 rounded-lg text-xs font-semibold ${tab === 'masters' ? 'bg-indigo-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                👑 ผู้ใช้เร้นภพ (${mastersList.length})
              </button>
              <button onclick="UI.openWikiModal('items')"
                class="px-2.5 py-1 rounded-lg text-xs font-semibold ${tab === 'items' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                🎒 ไอเทม (${Object.keys(ITEMS_DB).length})
              </button>
              <button onclick="UI.openWikiModal('yantras')"
                class="px-2.5 py-1 rounded-lg text-xs font-semibold ${tab === 'yantras' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                🧿 ยันต์ (${typeof YANTRA_DB !== 'undefined' ? YANTRA_DB.length : 0})
              </button>
              <button onclick="UI.openWikiModal('affinity')"
                class="px-2.5 py-1 rounded-lg text-xs font-semibold ${tab === 'affinity' ? 'bg-rose-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                ⚔️ แพ้ทาง & สถานะ
              </button>
              <button onclick="UI.closeModal()" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs">ปิด ✕</button>
            </div>
          </div>
          <div class="p-4 overflow-y-auto">
            ${tabContent}
          </div>
        </div>
      </div>
    `;
    this.showModal(html);
  }
});