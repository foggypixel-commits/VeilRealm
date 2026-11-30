// ==========================================
// ระบบแผนที่ การเดินทาง ร้านค้า 4 หมวด และศาลเพียงตา (VeiRalm v0.4.4)
// - นำพิธีถ่ายทอดอาคมออกจากศาลเพียงตา
// - เชื่อมส่วนลดร้านค้า & โบนัสศาลเพียงตาของผู้ใช้เร้นภพ
// - แก้บั๊กนับบอสซ้ำกับ battle.js
// ==========================================

const MapEngine = {
  _shopYantra: null,
  _shrineYantraChoices: [],

  // สร้างแผนที่ใหม่สำหรับบท (Act) ปัจจุบัน (7 ชั้น ชั้นสุดท้ายเป็นบอส)
  generateActMap(act = 1) {
    const layers = 7;
    const nodes = [];
    let idCounter = 1;

    for (let floor = 1; floor <= layers; floor++) {
      let count = 3;
      if (floor === 1) count = 2;
      if (floor === layers) count = 1; // ชั้นบอส

      const row = [];
      for (let i = 0; i < count; i++) {
        let type = 'normal';
        if (floor === 1) {
          type = 'normal';
        } else if (floor === layers) {
          type = 'boss';
        } else if (floor === 4) {
          type = i === 1 ? 'shrine' : 'elite';
        } else if (floor === 6) {
          type = i === 0 ? 'camp' : (i === 1 ? 'shop' : 'shrine');
        } else {
          const r = Math.random();
          if (r < 0.42) type = 'normal';
          else if (r < 0.60) type = 'elite';
          else if (r < 0.74) type = 'shop';
          else if (r < 0.87) type = 'shrine';
          else type = 'camp';
        }

        row.push({
          id: `n_${act}_${floor}_${idCounter++}`,
          floor,
          col: i,
          type,
          cleared: false
        });
      }
      nodes.push(row);
    }

    GameState.map = { act, layers: nodes };
    GameState.floor = 1;
    GameState.currentNodeId = null;
    SaveManager.save();
    return GameState.map;
  },

  // ข้อมูลไอคอนและชื่อห้องแต่ละแบบ
  getNodeMeta(type) {
    const meta = {
      normal: { icon: '⚔️', name: 'ทางเปลี่ยวอาถรรพ์', color: 'border-slate-500 bg-slate-800/90 text-slate-100' },
      elite:  { icon: '👹', name: 'เร้นภพอาฆาต (Elite)', color: 'border-rose-500 bg-rose-950/90 text-rose-100' },
      boss:   { icon: '👑', name: 'บอสประจำภพ', color: 'border-amber-400 bg-amber-950/90 text-amber-100' },
      shop:   { icon: '🏮', name: 'ตลาดผีบอก', color: 'border-emerald-400 bg-emerald-950/90 text-emerald-100' },
      shrine: { icon: '⛩️', name: 'ศาลเพียงตา', color: 'border-cyan-400 bg-cyan-950/90 text-cyan-100' },
      camp:   { icon: '🔥', name: 'กองไฟปัดรังควาน', color: 'border-orange-400 bg-orange-950/90 text-orange-100' }
    };
    return meta[type] || meta.normal;
  },

  // คลิกเลือกห้องบนแผนที่
  enterNode(nodeId) {
    if (!GameState.map) return;
    let targetNode = null;
    for (const row of GameState.map.layers) {
      const found = row.find(n => n.id === nodeId);
      if (found) { targetNode = found; break; }
    }
    if (!targetNode) return;
    if (targetNode.floor !== GameState.floor) {
      showToast('กรุณาเลือกห้องในชั้นปัจจุบันก่อนครับ', 'warn');
      return;
    }

    AudioEngine.playSfx('click');
    GameState.currentNodeId = targetNode.id;

    if (targetNode.type === 'elite' || targetNode.type === 'boss') {
      this.openVowModal(targetNode);
    } else if (targetNode.type === 'normal') {
      GameState.activeVow = null;
      BattleEngine.startBattle('normal', targetNode);
    } else if (targetNode.type === 'shop') {
      this.openShop(targetNode);
    } else if (targetNode.type === 'shrine') {
      this.openShrine(targetNode);
    } else if (targetNode.type === 'camp') {
      this.openCamp(targetNode);
    }
  },

  // ผ่านห้องปัจจุบันและเลื่อนไปชั้นถัดไป
  completeCurrentNode() {
    if (!GameState.map) return;
    let isBoss = false;
    for (const row of GameState.map.layers) {
      const found = row.find(n => n.id === GameState.currentNodeId);
      if (found) {
        found.cleared = true;
        if (found.type === 'boss') isBoss = true;
      }
    }

    if (isBoss) {
      // หมายเหตุ: battle.js นับ GameState.stats.bossesDefeated += 1 ให้แล้วตอนชนะบอส
      GameState.act += 1;
      showToast(`🎉 พิชิตบอสสำเร็จ! เข้าสู่บทที่ ${GameState.act}`, 'success');
      this.generateActMap(GameState.act);
    } else {
      GameState.floor += 1;
    }
    SaveManager.save();
    if (typeof UI !== 'undefined') UI.renderMapScreen();
  },

  // ------------------------------------------
  // หน้าต่างบนบานศาลกล่าว (ก่อนเข้าห้อง Elite / Boss)
  // ------------------------------------------
  openVowModal(node) {
    const choices = VowEngine.pickTwo();
    const html = `
      <div class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-indigo-500/60 rounded-2xl max-w-lg w-full p-5 shadow-2xl">
          <h3 class="text-xl font-bold text-amber-300 mb-1">🙏 ตั้งจิตบนบานศาลกล่าว</h3>
          <p class="text-xs text-slate-300 mb-4">เลือกสัจจะ 1 ข้อเพื่อรับรางวัลพิเศษเมื่อชนะ (หรือข้ามไปสู้ทันที)</p>
          <div class="space-y-3 mb-4">
            ${choices.map(v => `
              <button onclick="MapEngine.selectVowAndFight('${v.id}', '${node.type}')"
                class="w-full text-left p-3 rounded-xl bg-slate-800/90 hover:bg-indigo-950/80 border border-indigo-400/40 transition">
                <div class="font-bold text-indigo-200">${v.icon} ${v.name}</div>
                <div class="text-xs text-slate-300 mt-0.5">${v.desc}</div>
                <div class="text-xs text-amber-300 mt-1">รางวัล: ${v.rewardText}</div>
              </button>
            `).join('')}
          </div>
          <button onclick="MapEngine.selectVowAndFight(null, '${node.type}')"
            class="w-full py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-sm font-semibold text-white">
            ไม่บนบาน — เข้าสู่การต่อสู้ทันที
          </button>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  selectVowAndFight(vowId, nodeType) {
    UI.closeModal();
    VowEngine.accept(vowId);
    BattleEngine.startBattle(nodeType);
  },

  // ------------------------------------------
  // ตัวคำนวณส่วนลดตลาดผีบอกจากผู้ใช้เร้นภพ
  // ------------------------------------------
  getShopDiscountRate(cat = 'all') {
    if (typeof MasterEngine === 'undefined') return 0;
    if (typeof MasterEngine.getShopDiscount === 'function') {
      const rate = MasterEngine.getShopDiscount(cat);
      if (typeof rate === 'number' && rate > 0) return Math.min(0.5, rate);
    }
    const master = (typeof MasterEngine.getMaster === 'function') ? MasterEngine.getMaster() : null;
    if (!master) return 0;

    let discount = 0;
    if (master.id === 'mystic_oracle') {
      discount = 0.15;
    } else if (master.id === 'guardian_hunter' && cat === 'seal' && typeof MasterEngine.hasBranch === 'function' && MasterEngine.hasBranch('2A')) {
      discount = 0.25;
    }
    return discount;
  },

  getShopPrice(basePrice, cat = 'all') {
    const rate = this.getShopDiscountRate(cat);
    return Math.max(1, Math.round(basePrice * (1 - rate)));
  },

  // ------------------------------------------
  // ตลาดผีบอก (Shop 4 หมวด + ยันต์สวมใส่ + ส่วนลดสำนัก)
  // ------------------------------------------
  _pickRandomFromCat(cat, excludeIds = []) {
    const list = Object.values(ITEMS_DB).filter(it => it.cat === cat && !excludeIds.includes(it.id));
    if (list.length === 0) return null;
    return list[Math.floor(Math.random() * list.length)];
  },

  openShop() {
    const heal1 = ITEMS_DB.herb;
    const heal2 = this._pickRandomFromCat('heal', ['herb']);
    const seal1 = ITEMS_DB.sealPaper;
    const seal2 = this._pickRandomFromCat('seal', ['sealPaper']);
    const buff1 = this._pickRandomFromCat('buff');
    const debuff1 = this._pickRandomFromCat('debuff');

    const stock = [heal1, heal2, seal1, seal2, buff1, debuff1].filter(Boolean);
    const randYantra = YantraEngine.getRandom();
    this._shopYantra = randYantra;

    const allDisc = this.getShopDiscountRate('all');
    const sealDisc = this.getShopDiscountRate('seal');
    const yantraPrice = this.getShopPrice(85, 'yantra');

    let discountNote = '';
    if (allDisc > 0) {
      discountNote = `<span class="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-[10px] text-amber-200 font-bold">🎴 ลดทั้งร้าน ${Math.round(allDisc * 100)}%</span>`;
    } else if (sealDisc > 0) {
      discountNote = `<span class="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-[10px] text-amber-200 font-bold">🏹 ลดยันต์ผนึก ${Math.round(sealDisc * 100)}%</span>`;
    }

    const catBadge = {
      heal:   { text: 'รักษา', cls: 'bg-emerald-950 text-emerald-300 border-emerald-500/40' },
      buff:   { text: 'บัพ',   cls: 'bg-sky-950 text-sky-300 border-sky-500/40' },
      seal:   { text: 'ผนึก',  cls: 'bg-amber-950 text-amber-300 border-amber-500/40' },
      debuff: { text: 'ดีบัพ', cls: 'bg-purple-950 text-purple-300 border-purple-500/40' }
    };

    const html = `
      <div class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-emerald-500/50 rounded-2xl max-w-lg w-full max-h-[88vh] flex flex-col p-5 shadow-2xl">
          <div class="flex justify-between items-center mb-3 gap-2">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-lg font-bold text-emerald-300">🏮 ตลาดผีบอก</h3>
                ${discountNote}
              </div>
              <p class="text-[11px] text-slate-400">สินค้าคัดสรรครบทั้ง 4 หมวด + ยันต์สวมใส่</p>
            </div>
            <span class="text-base text-amber-300 font-bold shrink-0" id="shop-gold">💰 ${GameState.gold}</span>
          </div>

          <div class="space-y-2 text-sm mb-4 overflow-y-auto pr-1">
            ${stock.map(it => {
              const b = catBadge[it.cat] || catBadge.heal;
              const finalPrice = this.getShopPrice(it.price, it.cat);
              const isDiscounted = finalPrice < it.price;
              return `
                <div class="flex justify-between items-center gap-2 p-2.5 rounded-xl bg-slate-800/90 border border-slate-700/80">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="font-semibold text-slate-100">${it.icon} ${it.name}</span>
                      <span class="text-[10px] px-1.5 py-0.5 rounded border ${b.cls}">${b.text}</span>
                      <span class="text-[10px] text-slate-400" id="shop-cnt-${it.id}">(มี ${InventoryHelper.getCount(it.id)})</span>
                    </div>
                    <div class="text-[11px] text-slate-400 mt-0.5">${it.desc}</div>
                  </div>
                  <button onclick="MapEngine.buyItem('${it.id}')"
                    class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-xs font-bold shrink-0 flex items-center gap-1">
                    ${isDiscounted ? `<span class="line-through text-[10px] text-emerald-200/70">${it.price}</span>` : ''}
                    <span>${finalPrice} 💰</span>
                  </button>
                </div>
              `;
            }).join('')}

            <div class="flex justify-between items-center gap-2 p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/40">
              <div class="min-w-0">
                <div class="text-amber-200 font-semibold">🧿 ${randYantra.name} <span class="text-[10px] text-amber-400">(ยันต์สวมใส่)</span></div>
                <div class="text-[11px] text-slate-400 mt-0.5">${randYantra.desc}</div>
              </div>
              <button id="btn-buy-yantra" onclick="MapEngine.buyShopYantra(${yantraPrice})"
                class="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-600 text-xs font-bold shrink-0 flex items-center gap-1">
                ${yantraPrice < 85 ? `<span class="line-through text-[10px] text-amber-200/70">85</span>` : ''}
                <span>${yantraPrice} 💰</span>
              </button>
            </div>
          </div>

          <button onclick="UI.closeModal(); MapEngine.completeCurrentNode();"
            class="w-full py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-sm font-semibold">
            ออกจากตลาด
          </button>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  buyItem(itemId) {
    const item = ITEMS_DB[itemId];
    if (!item) return;
    const finalPrice = this.getShopPrice(item.price, item.cat);
    if (GameState.gold < finalPrice) return showToast('เงินปากผีไม่พอครับ', 'warn');

    GameState.gold -= finalPrice;
    InventoryHelper.add(itemId, 1);
    AudioEngine.playSfx('click');
    SaveManager.save();

    const gEl = document.getElementById('shop-gold');
    if (gEl) gEl.textContent = `💰 ${GameState.gold}`;
    const cEl = document.getElementById(`shop-cnt-${itemId}`);
    if (cEl) cEl.textContent = `(มี ${InventoryHelper.getCount(itemId)})`;
    showToast(`ซื้อ ${item.icon} ${item.name} เรียบร้อย!`, 'success');
  },

  buyShopYantra(cost) {
    if (GameState.gold < cost) return showToast('เงินปากผีไม่พอครับ', 'warn');
    if (!this._shopYantra) return;
    GameState.gold -= cost;
    GameState.inventory.yantras.push(this._shopYantra);
    this._shopYantra = null;
    AudioEngine.playSfx('buff');
    SaveManager.save();
    const btn = document.getElementById('btn-buy-yantra');
    if (btn) { btn.disabled = true; btn.textContent = 'ซื้อแล้ว'; btn.className = 'px-3 py-1.5 rounded-lg bg-slate-600 text-xs'; }
    const gEl = document.getElementById('shop-gold');
    if (gEl) gEl.textContent = `💰 ${GameState.gold}`;
    showToast('ได้รับยันต์เข้ากระเป๋าแล้ว!', 'success');
  },

  // ------------------------------------------
  // กองไฟปัดรังควาน (Camp)
  // ------------------------------------------
  openCamp() {
    const html = `
      <div class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-orange-500/50 rounded-2xl max-w-md w-full p-5 shadow-2xl">
          <h3 class="text-lg font-bold text-orange-300 mb-2">🔥 กองไฟปัดรังควาน</h3>
          <p class="text-xs text-slate-300 mb-4">เลือกพักฟื้นพลังให้เร้นภพทั้งหมด (รวมในกรุ) หรือฝึกสมาธิรับแต้มตบะ</p>
          <div class="space-y-2.5">
            <button onclick="MapEngine.doCampHeal()" class="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-sm font-semibold">
              💚 พักฟื้น HP 50% และล้างสถานะทั้งทีม & กรุ
            </button>
            <button onclick="MapEngine.doCampMeditate()" class="w-full py-2.5 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-sm font-semibold">
              ⭐ นั่งสมาธิรับแต้มตบะถาวร +60
            </button>
          </div>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  doCampHeal() {
    [...GameState.team, ...GameState.bench].forEach(s => {
      if (!s) return;
      s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.5));
      s.taba = 0;
      s.statuses = [];
      s.buffs = [];
      s.debuffs = [];
    });
    AudioEngine.playSfx('heal');
    UI.closeModal();
    showToast('ฟื้นฟูพลังทั้งทีมและในกรุเรียบร้อย!', 'success');
    this.completeCurrentNode();
  },

  doCampMeditate() {
    GameState.karma += 60;
    AudioEngine.playSfx('buff');
    UI.closeModal();
    showToast('ได้รับแต้มตบะ +60 ⭐', 'success');
    this.completeCurrentNode();
  },

  // ------------------------------------------
  // ศาลเพียงตา (Shrine — ไม่มีพิธีถ่ายทอดอาคมแล้ว)
  // ------------------------------------------
  hasOracleShrineBonus() {
    if (typeof MasterEngine === 'undefined' || typeof MasterEngine.getMaster !== 'function') return false;
    const m = MasterEngine.getMaster();
    return !!(m && m.id === 'mystic_oracle');
  },

  openShrine() {
    const canPickTwo = this.hasOracleShrineBonus();
    const html = `
      <div class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-cyan-500/50 rounded-2xl max-w-md w-full p-5 shadow-2xl">
          <h3 class="text-lg font-bold text-cyan-300 mb-2">⛩️ ศาลเพียงตา</h3>
          <p class="text-xs text-slate-300 mb-4">สถานที่ศักดิ์สิทธิ์กลางแดนเร้นภพ เลือกขอพรที่ต้องการรับ:</p>
          <div class="space-y-2.5">
            <button onclick="MapEngine.doShrineBless()" class="w-full py-2.5 px-3 rounded-xl bg-cyan-800 hover:bg-cyan-700 text-sm font-semibold">
              ${canPickTwo ? '🧿 ขอพรเลือกยันต์ 1 จาก 2 แผ่น (🎴 สิทธิ์โหราจารย์)' : '🧿 ขอพรรับยันต์สุ่ม 1 แผ่น (ฟรี)'}
            </button>
            <button onclick="MapEngine.doShrineOffering()" class="w-full py-2.5 px-3 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-sm font-semibold">
              🙏 ตั้งจิตถวายกุศล (+45 ⭐ ตบะ & ฟื้นฟู HP 20% ทั้งทีม)
            </button>
            <button onclick="UI.closeModal(); MapEngine.completeCurrentNode();" class="w-full py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs">
              เดินผ่านไป
            </button>
          </div>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  doShrineBless() {
    if (this.hasOracleShrineBonus()) {
      const y1 = YantraEngine.getRandom();
      let y2 = YantraEngine.getRandom();
      for (let tries = 0; tries < 5 && y2 && y1 && y2.id === y1.id; tries++) {
        y2 = YantraEngine.getRandom();
      }
      this._shrineYantraChoices = [y1, y2].filter(Boolean);

      const html = `
        <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div class="bg-slate-900 border border-cyan-400/70 rounded-2xl max-w-md w-full p-5 shadow-2xl">
            <h3 class="text-lg font-bold text-cyan-300 mb-1">🎴 นิมิตโหราจารย์: เลือกยันต์ 1 แผ่น</h3>
            <p class="text-xs text-slate-300 mb-3">เลือกแผ่นยันต์ที่เข้ากับแผนการเล่นของคุณ:</p>
            <div class="space-y-2.5">
              ${this._shrineYantraChoices.map((y, idx) => `
                <button onclick="MapEngine.pickShrineYantra(${idx})"
                  class="w-full text-left p-3 rounded-xl bg-slate-800 hover:bg-cyan-950/70 border border-slate-700 hover:border-cyan-400 transition">
                  <div class="font-bold text-amber-200 text-sm">🧿 ${y.name}</div>
                  <div class="text-xs text-slate-300 mt-0.5">${y.desc}</div>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      UI.showModal(html);
      return;
    }

    const y = YantraEngine.getRandom();
    GameState.inventory.yantras.push(y);
    AudioEngine.playSfx('buff');
    UI.closeModal();
    showToast(`ได้รับยันต์ 🧿 ${y.name}!`, 'success');
    this.completeCurrentNode();
  },

  pickShrineYantra(idx) {
    const picked = this._shrineYantraChoices[idx];
    this._shrineYantraChoices = [];
    if (picked) {
      GameState.inventory.yantras.push(picked);
      AudioEngine.playSfx('buff');
      showToast(`ได้รับยันต์ 🧿 ${picked.name}!`, 'success');
    }
    UI.closeModal();
    this.completeCurrentNode();
  },

  doShrineOffering() {
    GameState.karma += 45;
    [...GameState.team, ...GameState.bench].forEach(s => {
      if (!s || s.hp <= 0) return;
      s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.20));
    });
    AudioEngine.playSfx('heal');
    UI.closeModal();
    showToast('🙏 ได้รับแต้มตบะ +45 ⭐ และฟื้นฟู HP 20%!', 'success');
    this.completeCurrentNode();
  }
};