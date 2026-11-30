// ==========================================
// หน้าแผนที่ 15 ชั้นล็อกเส้นทาง (SVG Graph), จัดทีม/กรุ (HP 0 สีแดง + 💀), แต้มอิสระ -1/+1/+5 (VeiRalm v0.5.0-p3)
// ==========================================

Object.assign(UI, {
  _pendingStatAlloc: null,

  renderMapScreen() {
    TeamManager.enforceLimits();
    const mapData = (typeof MapEngine !== 'undefined' && typeof MapEngine.ensureGraphMap === 'function')
      ? MapEngine.ensureGraphMap()
      : GameState.map;

    const totalFloors = (mapData && mapData.totalFloors) || (typeof TOTAL_ACT_FLOORS !== 'undefined' ? TOTAL_ACT_FLOORS : 15);
    const layers = mapData && Array.isArray(mapData.layers) ? mapData.layers : [];
    const visitedSet = new Set((mapData && mapData.visitedIds) || []);
    const availableSet = new Set((mapData && mapData.availableNodeIds) || []);
    const lastNodeId = mapData ? mapData.lastNodeId : null;

    // สร้างแผนที่อ้างอิงโหนด + คำนวณโหนดในอนาคตที่ยังเดินไปถึงได้จากจุดปัจจุบัน (BFS)
    const nodeById = {};
    layers.flat().forEach(n => { nodeById[n.id] = n; });

    const reachableSet = new Set();
    const bfsQueue = [...availableSet];
    bfsQueue.forEach(id => reachableSet.add(id));
    while (bfsQueue.length > 0) {
      const curId = bfsQueue.shift();
      const curNode = nodeById[curId];
      if (!curNode || !Array.isArray(curNode.nextIds)) continue;
      curNode.nextIds.forEach(nid => {
        if (!reachableSet.has(nid)) {
          reachableSet.add(nid);
          bfsQueue.push(nid);
        }
      });
    }

    // พิกัดแคนวาสแผนที่แนวตั้ง (ชั้น 15 บอสอยู่บนสุด -> ชั้น 1 อยู่ล่างสุด)
    const rowStep = 94;
    const topPad = 64;
    const bottomPad = 68;
    const canvasH = topPad + Math.max(0, totalFloors - 1) * rowStep + bottomPad;
    const yOfFloor = (floor) => topPad + (totalFloors - floor) * rowStep;

    // สร้างเส้นเชื่อม SVG ทั้งหมด
    const svgLines = [];
    layers.forEach(row => {
      row.forEach(u => {
        const x1 = (u.xPct || 50) * 10;
        const y1 = yOfFloor(u.floor);
        (u.nextIds || []).forEach(vId => {
          const v = nodeById[vId];
          if (!v) return;
          const x2 = (v.xPct || 50) * 10;
          const y2 = yOfFloor(v.floor);

          const isActiveEdge = (u.id === lastNodeId && availableSet.has(v.id));
          const isVisitedEdge = visitedSet.has(u.id) && visitedSet.has(v.id);
          const isFutureEdge = reachableSet.has(u.id) && reachableSet.has(v.id);

          let stroke = '#334155';
          let width = 1.6;
          let opacity = 0.28;
          let dash = '5 5';

          if (isActiveEdge) {
            stroke = '#fbbf24';
            width = 3.5;
            opacity = 0.95;
            dash = '';
          } else if (isVisitedEdge) {
            stroke = '#34d399';
            width = 3.2;
            opacity = 0.85;
            dash = '';
          } else if (isFutureEdge) {
            stroke = '#94a3b8';
            width = 2.2;
            opacity = 0.55;
            dash = '';
          }

          svgLines.push(`
            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
              stroke="${stroke}" stroke-width="${width}" stroke-opacity="${opacity}"
              ${dash ? `stroke-dasharray="${dash}"` : ''}
              stroke-linecap="round" vector-effect="non-scaling-stroke" />
          `);
        });
      });
    });

    const masterLabel = GameState.master ? `${GameState.master.icon} ${GameState.master.name}` : '🕯️ ผู้ใช้เร้นภพ';
    const allSpirits = [...GameState.team, ...GameState.bench].filter(Boolean);
    const totalFreePts = allSpirits.reduce((acc, s) => acc + (s.freePoints || 0), 0);
    const deadCount = allSpirits.filter(s => s.hp <= 0).length;

    const hasMaster = typeof MasterEngine !== 'undefined';
    const masterTier = hasMaster ? MasterEngine.getTier() : 1;
    const canUpMaster = hasMaster && MasterEngine.canUpgradeNow();
    const resInfo = hasMaster ? MasterEngine.getResonanceInfo(GameState.team) : null;
    const activeSlot = (typeof SaveManager !== 'undefined' && SaveManager.getActiveSlot) ? SaveManager.getActiveSlot() : 1;

    let placedScrollAnchor = false;

    this.getRoot().innerHTML = `
      <div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <header class="bg-slate-900/95 border-b border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-2 sticky top-0 z-30 backdrop-blur-md">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-xs text-amber-200 font-semibold">${masterLabel}</span>
            ${resInfo ? `
              <span title="${resInfo.desc}" class="px-2 py-0.5 rounded-full border text-[11px] font-semibold cursor-help ${
                resInfo.active ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200' : 'bg-slate-800/80 border-slate-700 text-slate-400'
              }">
                ✨ ${resInfo.name} (${resInfo.count}/2)
              </span>
            ` : ''}
            <span class="font-bold text-amber-300 text-sm">บทที่ ${GameState.act} • ชั้น ${GameState.floor}/${totalFloors}</span>
            <span class="text-sm text-amber-200">💰 ${GameState.gold}</span>
            <span class="text-sm text-indigo-300">⭐ ${GameState.karma}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${hasMaster ? `
              <button onclick="MasterEngine.openUpgradeModal()"
                class="px-3 py-1.5 rounded-lg border text-xs font-bold transition ${
                  canUpMaster
                    ? 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950 animate-pulse shadow-lg shadow-amber-500/25'
                    : 'bg-indigo-950/80 hover:bg-indigo-900 border-indigo-400/50 text-indigo-200'
                }">
                👑 บารมีขั้น ${masterTier}/3 ${canUpMaster ? '⬆️ อัพได้!' : ''}
              </button>
            ` : ''}
            <button onclick="UI.openTeamModal()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border ${
              deadCount > 0
                ? 'border-rose-500 text-rose-200'
                : (totalFreePts > 0 ? 'border-emerald-400 text-emerald-200' : 'border-slate-600')
            } text-xs font-semibold">
              👥 ทีม (${GameState.team.length}/${MAX_TEAM_SIZE}) • กรุ (${GameState.bench.length}/${MAX_BENCH_SIZE})${totalFreePts > 0 ? ` • ➕${totalFreePts}` : ''}${deadCount > 0 ? ` • 💀${deadCount}` : ''}
            </button>
            ${typeof SaveManager !== 'undefined' && SaveManager.openSlotsModal ? `
              <button onclick="SaveManager.openSlotsModal('ingame')"
                class="px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-200 text-xs font-semibold">
                💾 เซฟ (#${activeSlot})
              </button>
            ` : ''}
            <button onclick="UI.openWikiModal('spirits')" class="px-3 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-semibold">
              📖 Wiki
            </button>
            <button onclick="AudioEngine.toggleMute(); UI.renderMapScreen();" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs">
              ${GameState.settings.muted ? '🔇' : '🔊'}
            </button>
            <button onclick="UI.returnToTitle()" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold">
              🏠 หน้าแรก
            </button>
          </div>
        </header>

        <main class="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-3">
          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
            <div>
              <b class="text-amber-300">🗺️ เส้นทางแดนเร้นภพ (${totalFloors} ชั้น):</b>
              เลือกเดินเฉพาะห้องที่มี<span class="text-amber-300 font-bold">กรอบสีทอง</span>ตามเส้นเชื่อม (สายอื่นจะถูกล็อก 🔒)
            </div>
            <div class="flex items-center gap-3 text-[10px]">
              <span class="text-amber-300 font-bold">● เดินได้</span>
              <span class="text-emerald-300 font-bold">● ผ่านแล้ว</span>
              <span class="text-slate-400">● เส้นทางข้างหน้า</span>
              <span class="text-slate-600">● ล็อก 🔒</span>
            </div>
          </div>

          <div class="w-full overflow-x-auto pb-8">
            <div class="relative mx-auto min-w-[540px] max-w-3xl rounded-3xl bg-slate-900/40 border border-slate-800/80" style="height: ${canvasH}px;">
              <!-- เส้นแบ่งชั้นและเลขชั้นฝั่งซ้าย -->
              ${layers.map((row, idx) => {
                const floor = idx + 1;
                const y = yOfFloor(floor);
                const isCurFloor = floor === GameState.floor;
                const tag = floor === 15 ? '👑 บอส' : (floor === 14 ? '⛺ เตรียมศึก' : (floor === 8 ? '⚡ จุดตัด' : ''));
                return `
                  <div class="absolute inset-x-0 pointer-events-none flex items-center" style="top: ${y}px; transform: translateY(-50%);">
                    <div class="w-full border-t ${isCurFloor ? 'border-amber-500/25' : 'border-slate-800/50'}"></div>
                    <span class="absolute left-2 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      isCurFloor ? 'bg-amber-500/20 border border-amber-400/50 text-amber-300' : 'text-slate-500'
                    }">
                      F${floor}${tag ? ` ${tag}` : ''}
                    </span>
                  </div>
                `;
              }).join('')}

              <!-- เลเยอร์เส้นเชื่อม SVG -->
              <svg class="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 1000 ${canvasH}" preserveAspectRatio="none">
                ${svgLines.join('')}
              </svg>

              <!-- เลเยอร์ปุ่มห้องทั้ง 15 ชั้น -->
              ${layers.flat().map(node => {
                const meta = MapEngine.getNodeMeta(node.type);
                const isAvail = availableSet.has(node.id);
                const isVisited = visitedSet.has(node.id);
                const isLast = node.id === lastNodeId;
                const isReachable = reachableSet.has(node.id);
                const isLocked = !isAvail && !isVisited && !isReachable;
                const y = yOfFloor(node.floor);

                let anchorAttr = '';
                if (isAvail && !placedScrollAnchor) {
                  anchorAttr = 'id="map-active-anchor"';
                  placedScrollAnchor = true;
                }

                const stateCls = isAvail
                  ? 'ring-2 ring-amber-400 shadow-lg shadow-amber-500/30 hover:scale-110 cursor-pointer z-20'
                  : (isLast
                    ? 'ring-2 ring-emerald-400 shadow-md shadow-emerald-500/20 opacity-95 cursor-default z-20'
                    : (isVisited
                      ? 'opacity-65 border-emerald-500/50 cursor-default z-10'
                      : (isReachable
                        ? 'opacity-80 hover:opacity-100 cursor-not-allowed z-10'
                        : 'opacity-25 grayscale cursor-not-allowed z-10')));

                const sizeCls = node.type === 'boss' ? 'w-36 py-2.5 px-3' : 'w-28 sm:w-32 py-2 px-2';

                return `
                  <button ${anchorAttr}
                    type="button"
                    onclick="${isAvail ? `MapEngine.enterNode('${node.id}')` : `MapEngine.enterNode('${node.id}')`}"
                    style="left: ${node.xPct}%; top: ${y}px; transform: translate(-50%, -50%);"
                    class="absolute ${sizeCls} rounded-2xl border text-center transition duration-200 ${meta.color} ${stateCls}">
                    ${isAvail ? `<span class="absolute -top-2 -right-1.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-extrabold shadow animate-bounce">เลือกได้</span>` : ''}
                    ${isLast ? `<span class="absolute -top-2 -right-1.5 px-1.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[9px] font-extrabold shadow">📍 ล่าสุด</span>` : ''}
                    ${isVisited && !isLast ? `<span class="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold flex items-center justify-center">✓</span>` : ''}
                    ${isLocked ? `<span class="absolute -top-1.5 -right-1.5 text-[11px] opacity-90">🔒</span>` : ''}

                    <div class="${node.type === 'boss' ? 'text-2xl' : 'text-xl'} leading-none">${meta.icon}</div>
                    <div class="text-[11px] font-bold mt-1 truncate">${meta.name}</div>
                    <div class="text-[9px] opacity-75">ชั้น ${node.floor}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </main>
      </div>
    `;

    // เลื่อนหน้าจอไปยังชั้นปัจจุบันอัตโนมัติ
    setTimeout(() => {
      const anchor = document.getElementById('map-active-anchor');
      if (anchor && typeof anchor.scrollIntoView === 'function') {
        anchor.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  },

  // รูปประจำตัวเร้นภพพร้อมชั้นสีแดง + ตราหัวกะโหลกตรงกลางเมื่อ HP = 0
  renderTeamAvatarHtml(sp, sizeCls = 'w-12 h-12') {
    const isDead = sp.hp <= 0;
    return `
      <div class="relative ${sizeCls} rounded-xl overflow-hidden shrink-0 flex items-center justify-center ${
        isDead ? 'bg-rose-950/90 border border-rose-500/80' : 'bg-slate-950/80 border border-slate-700/70'
      }">
        <div class="${isDead ? 'grayscale opacity-45' : ''} w-full h-full flex items-center justify-center">
          ${AssetManager.getSpiritImgHtml(sp, sizeCls)}
        </div>
        ${isDead ? `
          <div class="absolute inset-0 bg-rose-950/45 flex items-center justify-center pointer-events-none">
            <span class="text-2xl sm:text-3xl drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">💀</span>
          </div>
        ` : ''}
      </div>
    `;
  },

  renderSpiritStatSummary(sp) {
    const isDead = sp.hp <= 0;
    const hpPct = sp.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((sp.hp / sp.maxHp) * 100))) : 0;
    return `
      <div class="mt-1.5 space-y-1">
        <div class="w-full h-1.5 rounded-full overflow-hidden ${isDead ? 'bg-rose-950 border border-rose-500/60' : 'bg-slate-950 border border-slate-800'}">
          <div class="h-full ${hpPct > 35 ? 'bg-emerald-500' : 'bg-rose-500'} transition-all" style="width:${hpPct}%"></div>
        </div>
        <div class="grid grid-cols-3 sm:grid-cols-6 gap-1 text-[10px] rounded-lg px-2 py-1 ${
          isDead ? 'bg-rose-950/75 border border-rose-500/40 text-rose-200' : 'bg-slate-950/70 text-slate-300'
        }">
          <span class="${isDead ? 'text-rose-400 font-extrabold' : ''}">❤️ ${sp.hp}/${sp.maxHp}</span>
          <span>⚔️ กาย ${sp.patk}</span>
          <span>✨ เวท ${sp.matk}</span>
          <span>🛡️ DEF ${sp.def}</span>
          <span>🔮 RES ${sp.res}</span>
          <span>⚡ SPD ${sp.spd}</span>
        </div>
      </div>
    `;
  },

  closeTeamModal() {
    if (typeof SecretManualShop !== 'undefined' && SecretManualShop._currentNodeId) {
      SecretManualShop.open(SecretManualShop._currentNodeId);
      return;
    }
    this.closeModal();
    this.renderMapScreen();
  },

  openTeamModal() {
    TeamManager.enforceLimits();
    const hasYantraApi = typeof YantraEngine !== 'undefined';
    const deadTeam = GameState.team.filter(s => s && s.hp <= 0).length;
    const deadBench = GameState.bench.filter(s => s && s.hp <= 0).length;
    const totalDead = deadTeam + deadBench;
    const fromShop = typeof SecretManualShop !== 'undefined' && !!SecretManualShop._currentNodeId;

    const html = `
      <div class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-5 shadow-2xl">
          <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
            <div class="flex items-center gap-2 flex-wrap">
              <h3 class="text-lg font-bold text-amber-300">👥 ทีมหลัก (${GameState.team.length}/${MAX_TEAM_SIZE}) & กรุสำรอง (${GameState.bench.length}/${MAX_BENCH_SIZE})</h3>
              ${totalDead > 0 ? `<span class="px-2 py-0.5 rounded-full bg-rose-950 border border-rose-500 text-rose-200 text-xs font-bold">💀 หมดสภาพ ${totalDead} ตน</span>` : ''}
            </div>
            <button onclick="UI.closeTeamModal()" class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
              ${fromShop ? '← กลับตลาดผีบอก' : 'ปิด ✕'}
            </button>
          </div>

          <div class="text-xs font-bold text-emerald-300 mb-2">⚔️ ทีมลงสนาม (${MAX_TEAM_SIZE} ตัว • ตัวที่ 1 ยืนแนวหน้า)</div>
          <div class="space-y-3 mb-5">
            ${GameState.team.map((sp, idx) => {
              const isDead = sp.hp <= 0;
              return `
                <div class="p-3.5 rounded-xl border space-y-2 transition ${
                  isDead
                    ? 'bg-rose-950/60 border-rose-500/80 shadow-md shadow-rose-950/40'
                    : 'bg-slate-800/90 border-slate-700'
                }">
                  <div class="flex flex-wrap items-start justify-between gap-3">
                    <div class="flex items-start gap-3 flex-1 min-w-[220px]">
                      ${this.renderTeamAvatarHtml(sp, 'w-14 h-14')}
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-700 font-bold">${idx === 0 ? 'แนวหน้า #1' : `แนวหลัง #${idx + 1}`}</span>
                          <span class="font-bold ${isDead ? 'text-rose-200 line-through decoration-rose-400' : 'text-amber-200'}">${sp.name}</span>
                          <span class="text-xs text-slate-400">Lv.${sp.level}/${MAX_SPIRIT_LEVEL}</span>
                          ${isDead ? `<span class="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold">💀 หมดสภาพ • HP 0</span>` : ''}
                          ${renderTribeBadgesHtml(sp.tribes)}
                        </div>
                        ${sp.passive ? `<div class="text-[11px] ${isDead ? 'text-rose-200/80' : 'text-amber-200/90'} mt-0.5">🌟 <b>${sp.passive.name}:</b> ${sp.passive.desc}</div>` : ''}
                        ${this.renderSpiritStatSummary(sp)}
                      </div>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                      <button onclick="UI.openSkillManageModal('team', ${idx}, 0)"
                        class="px-2.5 py-1.5 rounded-lg bg-cyan-900 hover:bg-cyan-800 border border-cyan-500/40 text-cyan-100 text-xs font-semibold">
                        📚 จัดสกิล (${(sp.unlockedSkills || sp.skills).length})
                      </button>
                      ${(sp.freePoints || 0) > 0 ? `
                        <button onclick="UI.openStatPointModal('team', ${idx})"
                          class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-extrabold animate-pulse">
                          ➕ แต้มอิสระ (${sp.freePoints})
                        </button>
                      ` : ''}
                      ${hasYantraApi && GameState.inventory.yantras.length > 0 ? `
                        <button onclick="YantraEngine.equip(GameState.team[${idx}], 0); UI.openTeamModal();"
                          class="px-2.5 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-600 text-xs font-semibold">
                          + สวมยันต์
                        </button>
                      ` : ''}
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 pt-1 border-t ${isDead ? 'border-rose-500/30' : 'border-slate-700/60'}">
                    <span class="text-[10px] text-slate-400">ยันต์ที่สวม:</span>
                    ${sp.yantras.length > 0
                      ? sp.yantras.map((y, yIdx) => `
                          <button onclick="YantraEngine.unequip(GameState.team[${idx}], ${yIdx}); UI.openTeamModal();"
                            class="px-2 py-0.5 rounded bg-amber-950 border border-amber-400/50 text-[10px] text-amber-200">
                            🧿 ${y.name} (คลิกถอด)
                          </button>
                        `).join('')
                      : `<span class="text-[10px] text-slate-500">ยังไม่ได้สวมยันต์</span>`
                    }
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="border-t border-slate-800 pt-3 mb-5">
            <div class="flex items-center justify-between mb-2">
              <div class="text-xs font-bold text-cyan-300">📦 กรุสำรอง (${GameState.bench.length}/${MAX_BENCH_SIZE})</div>
              ${deadBench > 0 ? `<span class="text-[11px] font-bold text-rose-300">⚠️ มีเร้นภพในกรุหมดสภาพ ${deadBench} ตน</span>` : ''}
            </div>
            ${GameState.bench.length > 0 ? `
              <div class="space-y-2">
                ${GameState.bench.map((sp, bIdx) => {
                  const isDead = sp.hp <= 0;
                  return `
                    <div class="p-3 rounded-xl border space-y-2 transition ${
                      isDead
                        ? 'bg-rose-950/65 border-rose-500/80 shadow-md shadow-rose-950/40'
                        : 'bg-slate-800/60 border-slate-700/80'
                    }">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-3">
                          ${this.renderTeamAvatarHtml(sp, 'w-12 h-12')}
                          <div>
                            <div class="font-bold text-xs flex items-center gap-1.5 flex-wrap ${isDead ? 'text-rose-200' : 'text-slate-100'}">
                              <span class="${isDead ? 'line-through decoration-rose-400' : ''}">${sp.name}</span>
                              <span class="text-slate-400">Lv.${sp.level}</span>
                              ${isDead ? `<span class="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold">💀 หมดสภาพ • HP 0</span>` : ''}
                              ${renderTribeBadgesHtml(sp.tribes)}
                            </div>
                            ${sp.passive ? `<div class="text-[10px] ${isDead ? 'text-rose-200/75' : 'text-amber-200/80'}">🌟 ${sp.passive.name}</div>` : ''}
                          </div>
                        </div>
                        <div class="flex flex-wrap gap-1">
                          <button onclick="UI.openSkillManageModal('bench', ${bIdx}, 0)"
                            class="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-semibold">
                            📚 สกิล
                          </button>
                          ${(sp.freePoints || 0) > 0 ? `
                            <button onclick="UI.openStatPointModal('bench', ${bIdx})"
                              class="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-[11px] font-extrabold">
                              ➕ แต้ม (${sp.freePoints})
                            </button>
                          ` : ''}
                          ${GameState.team.map((_, tIdx) => `
                            <button onclick="TeamManager.swapTeamWithBench(${tIdx}, ${bIdx}); UI.openTeamModal();"
                              class="px-2 py-1 rounded-lg ${isDead ? 'bg-rose-900/80 hover:bg-rose-800 text-rose-100' : 'bg-cyan-900 hover:bg-cyan-800 text-white'} text-[11px] font-semibold">
                              🔄 แทน #${tIdx + 1}
                            </button>
                          `).join('')}
                        </div>
                      </div>
                      ${this.renderSpiritStatSummary(sp)}
                    </div>
                  `;
                }).join('')}
              </div>
            ` : `<div class="text-xs text-slate-500">ยังไม่มีเร้นภพในกรุสำรอง (พกพาได้เพิ่มอีก ${MAX_BENCH_SIZE} ตน)</div>`}
          </div>

          <div class="border-t border-slate-800 pt-3">
            <div class="text-xs font-bold text-slate-300 mb-2">🧿 ยันต์ในกระเป๋า (${GameState.inventory.yantras.length} แผ่น)</div>
            <div class="flex flex-wrap gap-2">
              ${GameState.inventory.yantras.length > 0
                ? GameState.inventory.yantras.map(y => `
                    <div class="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-amber-500/30 text-xs">
                      <span class="text-amber-200 font-semibold">${y.name}</span>
                      <span class="text-slate-400 text-[11px] ml-1">— ${y.desc}</span>
                    </div>
                  `).join('')
                : `<div class="text-xs text-slate-500">ยังไม่มีแผ่นยันต์ในกระเป๋า</div>`
              }
            </div>
          </div>
        </div>
      </div>
    `;
    this.showModal(html);
  },

  // ------------------------------------------
  // หน้าต่างอัพแต้มอิสระแบบพักค่า (-1 / +1 / +5 + รีเซ็ต + ยืนยัน)
  // ------------------------------------------
  openStatPointModal(zone, idx, keepPending = false) {
    const sp = zone === 'team' ? GameState.team[idx] : GameState.bench[idx];
    if (!sp) return this.openTeamModal();

    if (typeof StatPointSystem !== 'undefined') StatPointSystem.ensureBonusStats(sp);

    if (!keepPending || !this._pendingStatAlloc || this._pendingStatAlloc.zone !== zone || this._pendingStatAlloc.idx !== idx) {
      this._pendingStatAlloc = {
        zone,
        idx,
        points: { hp: 0, patk: 0, matk: 0, def: 0, res: 0, spd: 0 }
      };
    }

    const pending = this._pendingStatAlloc.points;
    const totalFree = sp.freePoints || 0;
    const spent = Object.values(pending).reduce((sum, v) => sum + (v || 0), 0);
    const remaining = Math.max(0, totalFree - spent);
    const getW = (k) => (typeof StatPointSystem !== 'undefined') ? StatPointSystem.getWeight(k) : (k === 'hp' ? 4 : 1);

    const rows = [
      { key: 'hp',   label: '❤️ HP (พลังชีวิต)',       val: sp.maxHp, w: getW('hp') },
      { key: 'patk', label: '⚔️ P.ATK (โจมตีกายภาพ)', val: sp.patk,  w: getW('patk') },
      { key: 'matk', label: '✨ M.ATK (โจมตีเวท)',     val: sp.matk,  w: getW('matk') },
      { key: 'def',  label: '🛡️ DEF (กันกายภาพ)',      val: sp.def,   w: getW('def') },
      { key: 'res',  label: '🔮 RES (กันเวท)',         val: sp.res,   w: getW('res') },
      { key: 'spd',  label: '⚡ SPD (ความเร็ว)',       val: sp.spd,   w: getW('spd') }
    ];

    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-emerald-500/60 rounded-2xl max-w-lg w-full p-5 shadow-2xl">
          <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <h3 class="text-lg font-bold text-emerald-300">➕ อัพแต้มอิสระ: ${sp.icon} ${sp.name}</h3>
            <span class="px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${
              remaining > 0
                ? 'bg-emerald-950 border-emerald-400/70 text-emerald-200'
                : 'bg-slate-800 border-slate-600 text-slate-300'
            }">
              คงเหลือ ${remaining} แต้ม${spent > 0 ? ` (รอใช้ ${spent})` : ''}
            </span>
          </div>
          <p class="text-xs text-slate-300 mb-3">
            กดแบ่งแต้มทีละ 1 หรือทีละ 5 แล้วกด <b>ยืนยัน</b> (1 แต้ม = <b class="text-emerald-300">+4 HP</b> | <b class="text-amber-200">+1</b> ค่าสเตตัสอื่น):
          </p>

          <div class="space-y-2 mb-4">
            ${rows.map(r => {
              const pPts = pending[r.key] || 0;
              const gainVal = pPts * r.w;
              const nextVal = r.val + gainVal;
              const curBonus = (sp.bonusStats && sp.bonusStats[r.key]) || 0;
              return `
                <div class="p-2.5 rounded-xl border flex items-center justify-between gap-2 transition ${
                  pPts > 0 ? 'bg-emerald-950/35 border-emerald-400/60' : 'bg-slate-800 border-slate-700'
                }">
                  <div class="min-w-0">
                    <div class="text-xs font-bold text-slate-100">
                      ${r.label} <span class="text-[10px] font-normal text-slate-400">(+${r.w}/แต้ม)</span>
                    </div>
                    <div class="text-[11px] text-slate-400 mt-0.5">
                      ปัจจุบัน: <b class="text-amber-200">${r.val}</b>
                      ${gainVal > 0 ? ` ➔ <b class="text-emerald-300">${nextVal} (+${gainVal})</b>` : ''}
                      <span class="text-[10px] text-slate-500 ml-1">(โบนัสเดิม +${curBonus})</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button onclick="UI.adjustPendingStat('${r.key}', -1)" ${pPts <= 0 ? 'disabled' : ''}
                      class="w-8 h-8 rounded-lg bg-slate-900 hover:bg-rose-950 border border-slate-600 hover:border-rose-400 disabled:opacity-30 text-xs font-bold text-rose-200">
                      -1
                    </button>
                    <span class="w-7 text-center text-xs font-extrabold ${pPts > 0 ? 'text-emerald-300' : 'text-slate-500'}">
                      ${pPts > 0 ? `+${pPts}` : '0'}
                    </span>
                    <button onclick="UI.adjustPendingStat('${r.key}', 1)" ${remaining <= 0 ? 'disabled' : ''}
                      class="w-8 h-8 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-30 text-xs font-bold text-white">
                      +1
                    </button>
                    <button onclick="UI.adjustPendingStat('${r.key}', 5)" ${remaining <= 0 ? 'disabled' : ''}
                      title="เพิ่มสูงสุด 5 แต้ม (หรือเท่าที่เหลือ)"
                      class="px-2 h-8 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-30 text-xs font-extrabold text-slate-950">
                      +${Math.min(5, Math.max(1, remaining))}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="grid grid-cols-3 gap-2">
            <button onclick="UI.resetPendingStats()" ${spent <= 0 ? 'disabled' : ''}
              class="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 disabled:opacity-35 text-xs font-bold text-slate-200">
              ↩️ รีเซ็ต
            </button>
            <button onclick="UI.confirmPendingStats()" ${spent <= 0 ? 'disabled' : ''}
              class="col-span-2 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-35 text-xs font-extrabold text-slate-950 shadow-lg">
              ✅ ยืนยันอัพแต้ม (${spent} แต้ม)
            </button>
          </div>

          <button onclick="UI._pendingStatAlloc = null; UI.openTeamModal();" class="mt-2 w-full py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-300">
            ← กลับหน้าจัดทีม
          </button>
        </div>
      </div>
    `;
    this.showModal(html);
  },

  adjustPendingStat(statKey, delta) {
    if (!this._pendingStatAlloc) return;
    const { zone, idx, points } = this._pendingStatAlloc;
    const sp = zone === 'team' ? GameState.team[idx] : GameState.bench[idx];
    if (!sp) return;

    const totalFree = sp.freePoints || 0;
    const spent = Object.values(points).reduce((sum, v) => sum + (v || 0), 0);
    const remaining = Math.max(0, totalFree - spent);
    const cur = points[statKey] || 0;

    if (delta > 0) {
      const add = Math.min(delta, remaining);
      if (add <= 0) return;
      points[statKey] = cur + add;
    } else if (delta < 0) {
      const sub = Math.min(-delta, cur);
      if (sub <= 0) return;
      points[statKey] = cur - sub;
    }

    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    this.openStatPointModal(zone, idx, true);
  },

  resetPendingStats() {
    if (!this._pendingStatAlloc) return;
    const { zone, idx } = this._pendingStatAlloc;
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    this.openStatPointModal(zone, idx, false);
  },

  confirmPendingStats() {
    if (!this._pendingStatAlloc) return;
    const { zone, idx, points } = this._pendingStatAlloc;
    const sp = zone === 'team' ? GameState.team[idx] : GameState.bench[idx];
    if (!sp) return;

    const res = (typeof StatPointSystem !== 'undefined')
      ? StatPointSystem.applyBatch(sp, points)
      : { ok: false, totalSpent: 0 };

    if (res.ok) {
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');
      if (typeof SaveManager !== 'undefined') SaveManager.save();
      showToast(`✅ อัพแต้มอิสระ ${res.totalSpent} แต้มให้ ${sp.name} เรียบร้อย!`, 'success');
      this._pendingStatAlloc = null;
      if ((sp.freePoints || 0) > 0) {
        this.openStatPointModal(zone, idx, false);
      } else {
        this.openTeamModal();
      }
    }
  },

  openSkillManageModal(zone, idx, slotIdx = 0) {
    const sp = zone === 'team' ? GameState.team[idx] : GameState.bench[idx];
    if (!sp) return this.openTeamModal();

    const tmpl = SPIRITS_DB.find(s => s.id === sp.id);
    const unlocked = sp.unlockedSkills || sp.skills;
    const lockedUpcoming = (tmpl && tmpl.learnset)
      ? tmpl.learnset.filter(ls => !unlocked.some(u => u.id === ls.id))
      : [];

    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-cyan-500/60 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col p-5 shadow-2xl">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h3 class="text-lg font-bold text-cyan-300">📚 จัดสกิลลงสนาม: ${sp.icon} ${sp.name} (Lv.${sp.level})</h3>
              <p class="text-xs text-slate-400">1) คลิกเลือกช่องสกิลที่ต้องการเปลี่ยน ➔ 2) คลิกเลือกท่าที่ปลดล็อกแล้วด้านล่าง</p>
            </div>
            <button onclick="UI.openTeamModal()" class="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs">← กลับ</button>
          </div>

          <div class="grid grid-cols-2 gap-2 mb-4">
            ${sp.skills.map((sk, sIdx) => `
              <button onclick="UI.openSkillManageModal('${zone}', ${idx}, ${sIdx})"
                class="text-left p-2.5 rounded-xl border transition ${sIdx === slotIdx ? 'bg-cyan-950/70 border-cyan-400 ring-2 ring-cyan-400/50' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}">
                <div class="text-[10px] font-bold ${sIdx === slotIdx ? 'text-cyan-300' : 'text-slate-400'}">
                  ช่องที่ ${sIdx + 1} ${sIdx === slotIdx ? '(กำลังเลือก)' : ''}
                  ${sk.isSecretManual ? `<span class="ml-1 px-1 py-0.2 rounded bg-amber-400 text-slate-950 text-[9px] font-extrabold">📜 คัมภีร์ลับ</span>` : ''}
                </div>
                <div class="font-bold text-xs text-slate-100 mt-0.5">${sk.name}</div>
                <div class="flex flex-wrap gap-1 mt-1">${getMoveBadgeHtml(sk)}</div>
              </button>
            `).join('')}
          </div>

          <div class="overflow-y-auto pr-1 space-y-3 flex-1">
            <div>
              <div class="text-xs font-bold text-emerald-300 mb-1.5">✅ ท่าที่ปลดล็อกแล้ว (${unlocked.length} ท่า) — คลิกเพื่อใส่ลงช่องที่ ${slotIdx + 1}</div>
              <div class="space-y-1.5">
                ${unlocked.map(sk => {
                  const isEq = sp.skills.some(eq => eq.id === sk.id);
                  return `
                    <button onclick="UI.applySkillSwap('${zone}', ${idx}, ${slotIdx}, '${sk.id}')"
                      class="w-full text-left p-2.5 rounded-xl border transition flex items-start justify-between gap-2 ${
                        isEq ? 'bg-slate-800/60 border-emerald-500/40 hover:bg-slate-800' : 'bg-slate-800 hover:bg-cyan-950/70 border-slate-700 hover:border-cyan-400'
                      }">
                      <div class="flex-1">
                        <div class="font-bold text-xs text-slate-100 flex items-center gap-1.5 flex-wrap">
                          <span>${sk.name}</span>
                          ${sk.isSecretManual ? `<span class="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-extrabold">📜 คัมภีร์ลับ</span>` : ''}
                          ${getMoveBadgeHtml(sk)}
                        </div>
                        <div class="text-[11px] text-slate-400 mt-0.5">${sk.desc}</div>
                      </div>
                      <span class="text-[10px] font-bold shrink-0 ${isEq ? 'text-emerald-300' : 'text-cyan-300'}">
                        ${isEq ? 'กำลังใช้อยู่ (สลับ)' : 'ใส่ช่องนี้ →'}
                      </span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            ${lockedUpcoming.length > 0 ? `
              <div class="pt-2 border-t border-slate-800">
                <div class="text-xs font-bold text-slate-400 mb-1.5">🔒 ท่าที่จะปลดล็อกเมื่อเลเวลสูงขึ้น</div>
                <div class="space-y-1.5 opacity-60">
                  ${lockedUpcoming.map(ls => `
                    <div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                      <div class="font-bold text-slate-300 flex items-center gap-1.5 flex-wrap">
                        <span class="text-amber-300">Lv.${ls.lv}</span>
                        <span>${ls.name}</span>
                        ${getMoveBadgeHtml(ls)}
                      </div>
                      <div class="text-[11px] text-slate-500 mt-0.5">${ls.desc}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
    this.showModal(html);
  },

  applySkillSwap(zone, idx, slotIdx, skillId) {
    const sp = zone === 'team' ? GameState.team[idx] : GameState.bench[idx];
    if (swapEquippedSkill(sp, slotIdx, skillId)) {
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
      showToast(`อัปเดตช่องสกิลที่ ${slotIdx + 1} ของ ${sp.name} แล้ว`, 'success');
    }
    this.openSkillManageModal(zone, idx, slotIdx);
  }
});