// ==========================================
// ฉากต่อสู้ 3v3 + พรีวิวดาเมจบนปุ่ม + กดใช้ตบะเอง + อาณาเขต 3 รอบ + สถานะหมดสภาพ 💀 (VeiRalm v0.5.0-p2)
// ==========================================

Object.assign(UI, {
  renderStatusTags(u) {
    const tags = [];
    if (u.hunterMarked) {
      tags.push(`<span title="โจมตีครั้งถัดไปการันตีคริ + เจาะเกราะ 20%${u.hunterMarkSeal ? ' + โอกาสสะกด +25%' : ''}" class="px-1 py-0.5 rounded bg-amber-500 text-slate-950 text-[9px] font-extrabold">🎯จับตาย</span>`);
    }
    if (u.shield && u.shield > 0) {
      tags.push(`<span class="px-1 py-0.5 rounded bg-slate-800 border border-slate-400/60 text-[9px] text-slate-100">🛡️${u.shield}</span>`);
    }
    if (u.tauntTurns && u.tauntTurns > 0) {
      tags.push(`<span class="px-1 py-0.5 rounded bg-amber-950 border border-amber-400 text-[9px] text-amber-200 font-bold">🛡️ยั่วยุ(${u.tauntTurns})</span>`);
    }
    if ((u.buffs || []).length > 0) {
      tags.push(`<span class="px-1 py-0.5 rounded bg-sky-950 border border-sky-400/50 text-[9px] text-sky-200">💪x${u.buffs.length}</span>`);
    }
    if ((u.debuffs || []).length > 0) {
      tags.push(`<span class="px-1 py-0.5 rounded bg-purple-950 border border-purple-400/50 text-[9px] text-purple-200">🕸️x${u.debuffs.length}</span>`);
    }
    (u.statuses || []).forEach(s => {
      const info = STATUS_DB[s.type];
      if (info) {
        tags.push(`<span title="${info.desc}" class="px-1 py-0.5 rounded border text-[9px] font-semibold ${info.cls}">${info.icon}${s.turns}</span>`);
      }
    });
    return tags.join('');
  },

  renderTurnQueueBar(st) {
    if (!Array.isArray(st.turnQueue) || st.turnQueue.length === 0) return '';
    return `
      <div class="w-full bg-slate-950/90 border-b border-slate-800/80 px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto text-[11px] z-20">
        <span class="text-slate-400 font-bold shrink-0 mr-1">⚡ คิว SPD:</span>
        ${st.turnQueue.map((ref, qIdx) => {
          const u = BattleEngine.getUnitByRef(ref);
          if (!u) return '';
          const isCur = qIdx === st.queuePos;
          const isDone = qIdx < st.queuePos;
          const isDead = u.hp <= 0;
          const sideCls = ref.side === 'player'
            ? (isCur ? 'bg-amber-400 text-slate-950 border-amber-200 font-extrabold scale-105' : 'bg-emerald-950/80 text-emerald-200 border-emerald-500/40')
            : (isCur ? 'bg-rose-500 text-white border-rose-200 font-extrabold scale-105' : 'bg-rose-950/70 text-rose-200 border-rose-500/40');
          return `
            <span class="px-2 py-0.5 rounded-full border shrink-0 transition ${sideCls} ${isDone || isDead ? 'opacity-30 line-through' : ''}">
              ${u.icon} ${u.name}
            </span>
          `;
        }).join('<span class="text-slate-600 text-[10px]">➔</span>')}
      </div>
    `;
  },

  renderBattleUnitPlate(u, side, idx, st) {
    if (!u) return '';
    const isPlayer = side === 'player';
    const hpPct = Math.max(0, Math.round((u.hp / u.maxHp) * 100));
    const tabaPct = Math.min(100, u.taba || 0);
    const isOD = tabaPct >= 100 && u.hp > 0;

    const curRef = st.turnQueue[st.queuePos];
    const isActing = curRef && curRef.side === side && curRef.idx === idx && u.hp > 0;
    const isTarget = !isPlayer && idx === st.targetIdx && u.hp > 0;
    const isDead = u.hp <= 0;
    const isArmedActor = isPlayer && isActing && isOD && !!st.overdriveArmed;

    const tooltip = [
      `${u.name} (Lv.${u.level})`,
      u.passive ? `🌟 ${u.passive.name}: ${u.passive.desc}` : '',
      `❤️HP ${u.hp}/${u.maxHp} | ⚔️กาย ${u.patk} | ✨เวท ${u.matk} | 🛡️DEF ${u.def} | 🔮RES ${u.res} | ⚡SPD ${u.spd}`
    ].filter(Boolean).join('\n');

    const renderYantras = (unit) => (typeof YantraEngine !== 'undefined' && YantraEngine.renderBadgesHtml)
      ? YantraEngine.renderBadgesHtml(unit)
      : '';

    const plateBorder = isDead
      ? 'border-rose-500/80 bg-rose-950/85'
      : (isArmedActor
        ? 'border-amber-300 bg-amber-950/90 shadow-lg shadow-amber-400/40'
        : (isActing
          ? (isPlayer ? 'border-amber-400 bg-slate-900/95 shadow-lg shadow-amber-500/20' : 'border-rose-400 bg-rose-950/90 shadow-lg shadow-rose-500/25')
          : (isTarget ? 'border-rose-400 bg-rose-950/80 shadow-lg shadow-rose-500/25' : 'border-slate-700/80 bg-slate-950/85')));

    const spriteAura = isArmedActor
      ? 'ring-4 ring-amber-300 bg-amber-400/25'
      : (isActing
        ? (isPlayer ? 'ring-4 ring-amber-400/80 bg-amber-500/15' : 'ring-4 ring-rose-400/80 bg-rose-500/15')
        : (isTarget ? 'ring-4 ring-rose-400/75 bg-rose-500/15' : ''));

    return `
      <div id="unit-${side}-${idx}"
        title="${tooltip}"
        ${!isPlayer && !isDead ? `onclick="BattleEngine.selectTarget(${idx})"` : ''}
        class="relative flex flex-col items-center transition duration-300 select-none ${
          !isPlayer && !isDead ? 'cursor-pointer hover:scale-105' : ''
        } ${isActing ? 'scale-105 z-20' : 'z-10'} ${isDead ? 'opacity-85 pointer-events-none' : ''}">

        <div class="relative p-1.5 rounded-full transition ${isDead ? 'bg-rose-950/60 ring-2 ring-rose-500/80' : spriteAura}">
          <div class="${isDead ? 'grayscale opacity-45' : ''}">
            ${AssetManager.getSpiritImgHtml(u, 'w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 [&>div]:text-4xl sm:[&>div]:text-5xl', !isPlayer)}
          </div>
          ${isDead ? `<span class="absolute inset-0 flex items-center justify-center text-4xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">💀</span>` : ''}
          ${isTarget ? `<span class="absolute -top-1 -right-1 text-base drop-shadow">🎯</span>` : ''}
          ${isOD ? `<span class="absolute -top-1 -left-1 text-sm drop-shadow ${isArmedActor ? 'animate-ping' : 'animate-bounce'}">🔥</span>` : ''}
        </div>

        <div class="w-20 sm:w-24 h-2 bg-black/75 rounded-full blur-[2px] -mt-1 mb-1"></div>

        <div class="w-36 sm:w-44 px-2 py-1.5 rounded-xl border backdrop-blur-md transition ${plateBorder} ${isOD ? 'overdrive-glow' : ''}">
          <div class="flex items-center justify-between gap-1 text-[11px] leading-tight">
            <span class="font-bold truncate ${
              isDead
                ? 'text-rose-200 line-through decoration-rose-400'
                : (isPlayer ? (isActing ? 'text-amber-300' : 'text-emerald-200') : 'text-rose-200')
            }">
              ${u.name}
            </span>
            <span class="text-[9px] text-slate-400 shrink-0">Lv.${u.level}</span>
          </div>

          <div class="w-full h-2 rounded-full overflow-hidden mt-1 border ${isDead ? 'bg-rose-950 border-rose-500/60' : 'bg-slate-900 border-slate-800'}">
            <div class="h-full ${isPlayer ? 'bg-emerald-500' : 'bg-rose-500'} transition-all duration-500" style="width:${hpPct}%"></div>
          </div>
          <div class="w-full h-1 bg-slate-900 rounded-full overflow-hidden mt-0.5">
            <div class="h-full ${isOD ? 'bg-amber-300' : 'bg-amber-500/80'} transition-all duration-300" style="width:${tabaPct}%"></div>
          </div>

          <div class="flex items-center justify-between text-[9px] text-slate-300 mt-0.5">
            <span class="${isDead ? 'text-rose-400 font-extrabold' : ''}">${u.hp}/${u.maxHp}</span>
            <span class="${isDead ? 'text-rose-300 font-extrabold' : (isOD ? 'text-amber-300 font-extrabold' : 'text-slate-400')}">
              ${isDead ? '💀 หมดสภาพ' : (isOD ? (isArmedActor ? '🔥ปลุกเสก!' : '🔥พร้อมใช้') : `ตบะ ${tabaPct}%`)}
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-0.5 mt-1">
            ${renderTribeBadgesHtml(u.tribes)}
            ${renderYantras(u)}
            ${this.renderStatusTags(u)}
          </div>
        </div>
      </div>
    `;
  },

  renderSideFormation(units, side, st) {
    const isPlayer = side === 'player';
    if (units.length <= 2) {
      return `
        <div class="flex flex-col items-center justify-center gap-5">
          ${units.map((u, i) => this.renderBattleUnitPlate(u, side, i, st)).join('')}
        </div>
      `;
    }

    const frontHtml = `
      <div class="flex flex-col items-center justify-center">
        ${this.renderBattleUnitPlate(units[0], side, 0, st)}
      </div>
    `;
    const backHtml = `
      <div class="flex flex-col items-center justify-between gap-4 sm:gap-6">
        ${this.renderBattleUnitPlate(units[1], side, 1, st)}
        ${this.renderBattleUnitPlate(units[2], side, 2, st)}
      </div>
    `;

    return `
      <div class="grid grid-cols-2 items-center gap-2 sm:gap-5 w-full max-w-md mx-auto">
        ${isPlayer ? `${backHtml}${frontHtml}` : `${frontHtml}${backHtml}`}
      </div>
    `;
  },

  renderBattleScreen() {
    const st = BattleEngine.state;
    const actor = GameState.team[st.activeIdx] || GameState.team[0];
    const targetInfo = (typeof BattleEngine.getEffectiveSingleTargetEnemy === 'function')
      ? BattleEngine.getEffectiveSingleTargetEnemy()
      : { enemy: st.enemies[st.targetIdx] || st.enemies.find(e => e && e.hp > 0), forcedByTaunt: false };
    const effectiveEnemy = targetInfo.enemy;

    const domainObj = (typeof DOMAINS !== 'undefined' && st.domain) ? DOMAINS[st.domain] : null;
    const domainDesc = st.domain === 'เขตพัทธสีมา'
      ? 'วิสุทธิ์แรงขึ้น +30% • ลดประสิทธิภาพการฮีล/ดูดเลือดของภูติพรายและไสยลง 50%'
      : (domainObj ? domainObj.desc : '');
    const bgUrl = domainObj ? AssetManager.getBgUrl(domainObj.bgFile) : '';

    const tabItems = Object.values(ITEMS_DB).filter(it => it.cat === st.itemTab);
    const tabs = [
      { id: 'heal',   label: '🌿 รักษา', activeCls: 'bg-emerald-600 text-slate-950' },
      { id: 'buff',   label: '💪 บัพ',   activeCls: 'bg-sky-500 text-slate-950' },
      { id: 'seal',   label: '📜 ผนึก',  activeCls: 'bg-amber-500 text-slate-950' },
      { id: 'debuff', label: '🕸️ ดีบัพ', activeCls: 'bg-purple-500 text-slate-950' }
    ];

    const hasAliveBench = GameState.bench.some(b => b && b.hp > 0);
    const actorTaba = actor ? Math.min(100, actor.taba || 0) : 0;
    const actorOverdriveReady = actor && actorTaba >= 100 && actor.hp > 0;
    const actorOverdriveArmed = actorOverdriveReady && !!st.overdriveArmed;
    const vowBadge = (typeof VowEngine !== 'undefined' && VowEngine.renderHudBadge) ? VowEngine.renderHudBadge() : '';

    const hasMaster = typeof MasterEngine !== 'undefined';
    const masterObj = hasMaster ? MasterEngine.getMaster() : null;
    const resInfo = hasMaster ? MasterEngine.getResonanceInfo(GameState.team) : null;
    const cmdCd = st.commandCd || 0;

    const sd = (typeof BattleEngine.getSuddenDeathInfo === 'function')
      ? BattleEngine.getSuddenDeathInfo()
      : { active: false };
    const sdDmgPct = sd.active ? Math.round((sd.dmgMult - 1) * 100) : 0;
    const sdHealDropPct = sd.active ? Math.round((1 - sd.healMult) * 100) : 0;

    const spdMeta = (typeof BattleSpeed !== 'undefined')
      ? BattleSpeed.getButtonMeta()
      : { label: '⚡ 1x', cls: 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200 font-semibold' };

    const bannerColors = {
      amber:   'bg-amber-950/95 border-amber-400 text-amber-100',
      emerald: 'bg-emerald-950/95 border-emerald-400 text-emerald-100',
      rose:    'bg-rose-950/95 border-rose-400 text-rose-100',
      indigo:  'bg-indigo-950/95 border-indigo-400 text-indigo-100'
    };

    this.getRoot().innerHTML = `
      <div class="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col overflow-x-hidden">
        <!-- แถบสถานะด้านบน -->
        <header class="w-full bg-slate-900/95 border-b border-slate-800 px-4 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 z-20">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-600 font-bold text-amber-200">⚔️ รอบที่ ${st.turn}</span>
            ${sd.active ? `
              <span title="อาถรรพ์ปะทุ (เริ่มรอบ 7): ทุกฝ่ายตีแรงขึ้น +15%/รอบ และผลฮีล/โล่ลดลง -15%/รอบ"
                class="px-2.5 py-0.5 rounded-full bg-rose-950/95 border border-rose-400 text-rose-200 font-extrabold animate-pulse cursor-help shadow shadow-rose-500/30">
                🔥 อาถรรพ์ปะทุ ขั้น ${sd.stage} (+${sdDmgPct}% ดาเมจ / -${sdHealDropPct}% ฮีล)
              </span>
            ` : ''}
            ${resInfo ? `
              <span title="${resInfo.desc}" class="px-2.5 py-0.5 rounded-full border font-semibold cursor-help ${
                resInfo.active ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200' : 'bg-slate-900 border-slate-700 text-slate-500'
              }">
                ✨ ${resInfo.name} ${resInfo.active ? '✓' : `${resInfo.required || 2}`}
              </span>
            ` : ''}
            ${st.domain ? `
              <span title="${domainDesc} (คงเหลือ ${st.domainTurns || 0} รอบ)"
                class="px-2.5 py-0.5 rounded-full bg-indigo-950 border border-indigo-400/60 text-indigo-200 font-semibold cursor-help">
                🌌 ${st.domain} (${st.domainTurns || 0} รอบ)
              </span>
            ` : ''}
            ${vowBadge}
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-amber-300 font-semibold hidden sm:inline mr-1">💰 ${GameState.gold} • ⭐ ${GameState.karma} • 📦 กรุ ${GameState.bench.length}/${MAX_BENCH_SIZE}</span>
            <button id="btn-battle-speed" onclick="BattleEngine.cycleSpeed()"
              title="คลิกสลับความเร็วการต่อสู้ (1x / 1.5x / 2x)"
              class="px-2.5 py-1 rounded-lg border text-xs transition cursor-pointer ${spdMeta.cls}">
              ${spdMeta.label}
            </button>
            <button onclick="UI.openWikiModal('affinity')" class="px-2.5 py-1 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-semibold">
              📖 Wiki
            </button>
            <button onclick="UI.returnToTitle()" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold">
              🏠 หน้าแรก
            </button>
          </div>
        </header>

        <!-- แถบคิวลำดับเทิร์น SPD -->
        ${this.renderTurnQueueBar(st)}

        <!-- เวทีประลองเต็มตา UI แบบ B -->
        <main class="flex-1 w-full relative flex flex-col justify-center bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 overflow-hidden py-4 px-3 sm:px-6 min-h-[360px]"
          ${bgUrl ? `style="background-image: linear-gradient(rgba(2,6,23,0.58), rgba(2,6,23,0.78)), url('${bgUrl}'); background-size: cover; background-position: center;"` : ''}>

          <div class="absolute inset-x-0 bottom-6 h-28 ${sd.active ? 'bg-rose-500/10' : 'bg-amber-500/5'} blur-3xl pointer-events-none transition-colors duration-500"></div>

          ${st.banner ? `
            <div class="absolute top-3 left-1/2 z-30 animate-banner-in pointer-events-none max-w-[92%]">
              <div class="px-4 py-1.5 rounded-full border shadow-2xl text-xs sm:text-sm font-bold whitespace-nowrap truncate ${bannerColors[st.banner.tone] || bannerColors.amber}">
                ${st.banner.text}
              </div>
            </div>
          ` : ''}

          <section class="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 items-center gap-6 sm:gap-10 z-10 pt-5">
            ${this.renderSideFormation(GameState.team, 'player', st)}
            ${this.renderSideFormation(st.enemies, 'enemy', st)}
          </section>
        </main>

        <!-- แผงควบคุมด้านล่าง -->
        <footer class="w-full bg-slate-900/95 border-t border-slate-800 p-3.5 sm:p-4 z-20">
          <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">

            <!-- ซ้ายล่าง: ช่องไอเทม 4 หมวด -->
            <div class="lg:col-span-4 bg-slate-950/80 border border-slate-800 rounded-2xl p-3 flex flex-col">
              <div class="grid grid-cols-4 gap-1 mb-2">
                ${tabs.map(t => `
                  <button onclick="BattleEngine.setItemTab('${t.id}')"
                    class="py-1.5 rounded-lg text-[11px] font-bold transition ${st.itemTab === t.id ? t.activeCls : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}">
                    ${t.label}
                  </button>
                `).join('')}
              </div>

              <div class="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                ${tabItems.map(it => {
                  const cnt = InventoryHelper.getCount(it.id);
                  return `
                    <button onclick="BattleEngine.clickItem('${it.id}')" ${st.isBusy || cnt <= 0 ? 'disabled' : ''}
                      title="${it.desc}"
                      class="p-2 rounded-xl border text-left transition flex items-center justify-between gap-1 ${
                        cnt > 0
                          ? 'bg-slate-800/90 hover:bg-slate-700 border-slate-700 hover:border-amber-400/50'
                          : 'bg-slate-900/40 border-slate-800/60 opacity-40 cursor-not-allowed'
                      }">
                      <span class="text-[11px] font-semibold text-slate-100 truncate">${it.icon} ${it.name}</span>
                      <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 font-bold shrink-0">x${cnt}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- ตรงกลาง: ปุ่มสกิล 4 ท่า + ปุ่มกดใช้ตบะ + ปุ่มสลับตัว + อาคมบัญชา -->
            <div class="lg:col-span-5 flex flex-col justify-between">
              <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <div class="text-xs font-bold text-amber-300 flex items-center gap-1.5 flex-wrap">
                  <span>${st.isBusy ? '⏳ กำลังดำเนินเทิร์น...' : `⚡ เทิร์นของ: ${actor.name}`}</span>
                  ${!st.isBusy && effectiveEnemy ? `
                    <span class="text-[11px] ${targetInfo.forcedByTaunt ? 'text-amber-200' : 'text-rose-300'} font-semibold">
                      • ${targetInfo.forcedByTaunt ? `🛡️บังคับตี ${effectiveEnemy.name}` : `เป้า 🎯 ${effectiveEnemy.name}`}
                    </span>
                  ` : ''}
                </div>

                <div class="flex items-center gap-1.5 flex-wrap">
                  <!-- ปุ่มกดเปิด/ปิด อาคมปลุกเสก (ตบะ 100%) -->
                  <button onclick="BattleEngine.toggleOverdrive()" ${st.isBusy || !actorOverdriveReady ? 'disabled' : ''}
                    title="เมื่อเกจตบะครบ 100% กดเปิดเพื่อเสริมพลังท่าโจมตี/ฮีลครั้งถัดไป +35% และเจาะเกราะ +15% (ไม่เสียเทิร์น)"
                    class="px-2.5 py-1 rounded-lg border text-xs font-extrabold transition ${
                      actorOverdriveArmed
                        ? 'bg-amber-400 hover:bg-amber-300 border-amber-100 text-slate-950 shadow-lg shadow-amber-400/40 ring-2 ring-amber-200'
                        : (actorOverdriveReady
                          ? 'bg-amber-950/90 hover:bg-amber-900 border-amber-400 text-amber-200 animate-pulse cursor-pointer'
                          : 'bg-slate-900 border-slate-700 text-slate-500 opacity-60 cursor-not-allowed')
                    }">
                    ${actorOverdriveArmed
                      ? '🔥 ปลุกเสก: เปิด (+35%)'
                      : (actorOverdriveReady ? '🔥 กดปลุกเสก (100%)' : `🔥 ตบะ ${actorTaba}%`)
                    }
                  </button>

                  ${masterObj ? `
                    <button onclick="BattleEngine.useCommandSkill()" ${st.isBusy || cmdCd > 0 ? 'disabled' : ''}
                      title="${masterObj.command.desc} (ไม่เสียเทิร์นของเร้นภพ)"
                      class="px-2.5 py-1 rounded-lg border text-xs font-bold transition ${
                        cmdCd > 0
                          ? 'bg-slate-800 border-slate-700 text-slate-400 opacity-60 cursor-not-allowed'
                          : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 border-amber-200 text-slate-950 shadow-md disabled:opacity-40'
                      }">
                      ${cmdCd > 0
                        ? `⏳ ${masterObj.command.icon} CD ${cmdCd}`
                        : `✨ ${masterObj.command.icon} ${masterObj.command.name}`
                      }
                    </button>
                  ` : ''}

                  <button onclick="BattleEngine.openSwitchModal()" ${st.isBusy || !hasAliveBench ? 'disabled' : ''}
                    class="px-2.5 py-1 rounded-lg bg-cyan-900 hover:bg-cyan-800 border border-cyan-500/50 text-cyan-100 text-xs font-bold transition disabled:opacity-35">
                    🔄 สลับ (${GameState.bench.filter(b => b && b.hp > 0).length}/${MAX_BENCH_SIZE})${st.freeSwitchesLeft > 0 ? ` <span class="text-emerald-300">• ฟรี x${st.freeSwitchesLeft}</span>` : ''}
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2 flex-1">
                ${actor.skills.map((sk, idx) => {
                  const cdLeft = (actor.cooldowns && actor.cooldowns[sk.id]) || 0;
                  const disabled = st.isBusy || cdLeft > 0;
                  const isAttack = sk.cat === 'phys' || sk.cat === 'mag' || sk.cat === 'atk';
                  const isHeal = sk.cat === 'heal';
                  const isOdBoosted = actorOverdriveArmed && (isAttack || isHeal) && cdLeft <= 0;

                  const preview = (!cdLeft && typeof BattleEngine.estimateSkillPreview === 'function')
                    ? BattleEngine.estimateSkillPreview(actor, sk)
                    : null;

                  let effBadge = '';
                  if (isAttack && effectiveEnemy) {
                    const mult = preview ? preview.mult : getTribeMultiplier(sk.tribe || actor.tribe, effectiveEnemy.tribes || [effectiveEnemy.tribe]);
                    effBadge = getAffinityBadgeHtml(mult);
                  }

                  let previewBadge = '';
                  if (preview && preview.type === 'dmg') {
                    previewBadge = `<span title="ความเสียหายคาดการณ์ (ไม่รวมสุ่มคริ/หลบหลีก)" class="px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                      preview.isOverdrive
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : 'bg-rose-950/90 border border-rose-500/50 text-rose-200'
                    }">${preview.isOverdrive ? '🔥' : '⚔️'} ${preview.text}${preview.guaranteedCrit ? ' 💥' : ''}</span>`;
                  } else if (preview && preview.type === 'heal') {
                    previewBadge = `<span title="ปริมาณฟื้นฟูคาดการณ์" class="px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                      preview.isOverdrive
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : 'bg-emerald-950/90 border border-emerald-500/50 text-emerald-200'
                    }">${preview.isOverdrive ? '🔥' : '💚'} ${preview.text}</span>`;
                  }

                  return `
                    <button onclick="BattleEngine.useSkill(${idx})" ${disabled ? 'disabled' : ''}
                      class="relative text-left p-2.5 rounded-xl border transition flex flex-col justify-between ${
                        cdLeft > 0
                          ? 'bg-slate-900/70 border-slate-800 opacity-50 cursor-not-allowed'
                          : (isOdBoosted
                            ? 'bg-amber-950/45 hover:bg-amber-900/55 border-amber-400 ring-1 ring-amber-400/70 shadow-md shadow-amber-500/15 disabled:opacity-40'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700 hover:border-amber-400/60 disabled:opacity-40')
                      }">
                      <div class="flex items-start justify-between gap-1">
                        <span class="font-bold text-xs sm:text-sm ${isOdBoosted ? 'text-amber-200' : 'text-slate-100'} leading-snug">${sk.name}</span>
                        <div class="flex items-center gap-1 shrink-0">
                          ${cdLeft > 0
                            ? `<span class="px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/60 text-[10px] font-bold text-rose-200">⏳ CD ${cdLeft}</span>`
                            : `${previewBadge}${effBadge}`
                          }
                        </div>
                      </div>
                      <div class="flex flex-wrap items-center gap-0.5 mt-1">
                        ${getMoveBadgeHtml(sk)}
                        ${sk.cat === 'domain' ? `<span class="px-1 py-0.5 rounded bg-indigo-950 border border-indigo-400/50 text-[9px] font-bold text-indigo-200">🌌 3 รอบ • CD 4</span>` : ''}
                      </div>
                      <div class="text-[10px] text-slate-400 mt-1 line-clamp-2">${sk.desc}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- ขวาล่าง: กล่องบันทึกการต่อสู้ -->
            <div class="lg:col-span-3 bg-slate-950/90 border border-slate-800 rounded-2xl p-3 h-36 lg:h-auto lg:max-h-44 overflow-y-auto text-[11px] space-y-1.5 text-slate-300">
              <div class="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">บันทึกการต่อสู้</div>
              ${st.logs.map(l => `<div>${l}</div>`).join('')}
            </div>

          </div>
        </footer>
      </div>
    `;
  }
});