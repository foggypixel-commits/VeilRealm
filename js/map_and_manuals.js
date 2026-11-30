// ==========================================
// แผนที่ 15 ชั้นล็อกเส้นทาง (Hourglass DAG) + คัมภีร์อาคมลับในร้านค้า (VeiRalm v0.5.0-p3)
// โหลดต่อจาก js/map_and_events.js เพื่อคงระบบกองไฟ/ศาลเพียงตา/อีเวนต์เดิมไว้ครบถ้วน
// ==========================================

const TOTAL_ACT_FLOORS = 15;

// ------------------------------------------
// 1. คลัง "คัมภีร์อาคมลับ" (สกิลพิเศษขายในตลาดผีบอก ไม่มีในเร้นภพ 50 ตน)
// ------------------------------------------
const SECRET_MANUALS_DB = [
  {
    id: 'sec_iron_taunt',
    manualName: 'คัมภีร์เกราะเหล็กยั่วยุ',
    name: 'เกราะเหล็กยั่วยุ',
    price: 130,
    cat: 'buff',
    tribe: 'วิสุทธิ์',
    target: 'self',
    cd: 3,
    isSecretManual: true,
    desc: 'ยั่วยุศัตรูทั้งสนาม 2 เทิร์น + กางโล่ 22% Max HP + เพิ่ม DEF/RES +25% (2 เทิร์น)',
    fx: {
      taunt: 2,
      selfShield: 0.22,
      buff: { stat: 'defRes', val: 0.25, turns: 2 }
    }
  },
  {
    id: 'sec_mass_dispel',
    manualName: 'คัมภีร์ระฆังสลายมนต์',
    name: 'ระฆังสลายมนต์',
    price: 140,
    cat: 'debuff',
    tribe: 'ลี้ลับ',
    target: 'allEnemies',
    cd: 3,
    isSecretManual: true,
    desc: 'ล้างบัฟและสถานะยั่วยุของศัตรูทั้งสนาม + ลด DEF/RES ศัตรูทั้งหมด -15% (2 เทิร์น)',
    fx: {
      dispel: true,
      debuff: { stat: 'defRes', val: -0.15, turns: 2 }
    }
  },
  {
    id: 'sec_blood_taba',
    manualName: 'คัมภีร์พลีโลหิตปลุกตบะ',
    name: 'พลีโลหิตปลุกตบะ',
    price: 150,
    cat: 'buff',
    tribe: 'ไสย',
    target: 'self',
    cd: 4,
    isSecretManual: true,
    desc: 'สละ HP ตนเอง 25% เพื่อเติมเกจตบะเป็น 100% ทันที + เพิ่มพลังโจมตี +20% (2 เทิร์น)',
    fx: {
      selfHpCost: 0.25,
      setFullTaba: true,
      buff: { stat: 'atkAll', val: 0.20, turns: 2 }
    }
  },
  {
    id: 'sec_aegis_dome',
    manualName: 'คัมภีร์ม่านอาคมคุ้มภัย',
    name: 'ม่านอาคมคุ้มภัย',
    price: 155,
    cat: 'buff',
    tribe: 'วิสุทธิ์',
    target: 'allies',
    cd: 4,
    isSecretManual: true,
    desc: 'กางโล่ให้ทั้งทีม 18% Max HP + ล้างสถานะผิดปกติและดีบัพทั้งหมดของทีม',
    fx: {
      teamShield: 0.18,
      cleanse: true
    }
  },
  {
    id: 'sec_soul_shatter',
    manualName: 'คัมภีร์หอกทะลวงวิญญาณ',
    name: 'หอกทะลวงวิญญาณ',
    price: 145,
    cat: 'phys',
    tribe: 'เดรัจฉาน',
    target: 'enemy',
    power: 1.35,
    cd: 2,
    isSecretManual: true,
    desc: 'ทำลายเกราะ (Shield) เป้าหมายทั้งหมดก่อนโจมตีกายภาพแรง พร้อมเจาะเกราะ 45%',
    fx: {
      pierce: 0.45,
      breakShield: true
    }
  },
  {
    id: 'sec_lunar_haste',
    manualName: 'คัมภีร์ลมกรดเร่งอาคม',
    name: 'ลมกรดเร่งอาคม',
    price: 135,
    cat: 'buff',
    tribe: 'พนไพร',
    target: 'allies',
    cd: 4,
    isSecretManual: true,
    desc: 'เพิ่ม SPD +30% และคริ +15% ให้ทั้งทีม (2 เทิร์น) + ลดคูลดาวน์สกิลอื่นของทีม 1 รอบ',
    fx: {
      buff: { stat: 'spd', val: 0.30, turns: 2 },
      buff2: { stat: 'crit', val: 0.15, turns: 2 },
      teamReduceCd: 1
    }
  },
  {
    id: 'sec_soul_siphon',
    manualName: 'คัมภีร์สูบญาณข้ามภพ',
    name: 'สูบญาณข้ามภพ',
    price: 150,
    cat: 'mag',
    tribe: 'ภูติพราย',
    target: 'allEnemies',
    power: 1.05,
    cd: 3,
    isSecretManual: true,
    desc: 'โจมตีเวทหมู่ สูบเกจตบะศัตรูตัวละ 20% มาเติมให้ตนเอง + ดูดเลือด 20%',
    fx: {
      drainTaba: 20,
      lifesteal: 0.20
    }
  },
  {
    id: 'sec_karma_mirror',
    manualName: 'คัมภีร์กระจกสะท้อนกรรม',
    name: 'กระจกสะท้อนกรรม',
    price: 125,
    cat: 'buff',
    tribe: 'ลี้ลับ',
    target: 'allies',
    cd: 4,
    isSecretManual: true,
    desc: 'มอบเกราะสะท้อนดาเมจ 35% ให้ทั้งทีม (2 เทิร์น) และป้องกันดีบัพ/สถานะ (1 เทิร์น)',
    fx: {
      buff: { stat: 'reflect', val: 0.35, turns: 2 },
      buff2: { stat: 'immuneDebuff', val: 1, turns: 1 }
    }
  }
];

// ------------------------------------------
// 2. ร้านค้าตลาดผีบอกโฉมใหม่ (ไอเทม + ยันต์ + คัมภีร์อาคมลับ 1 เล่ม/ร้าน)
// ------------------------------------------
const SecretManualShop = {
  _currentNodeId: null,

  getDiscountFactor() {
    let disc = 0;
    if (typeof MasterEngine !== 'undefined') {
      if (typeof MasterEngine.getShopDiscount === 'function') {
        disc += MasterEngine.getShopDiscount() || 0;
      } else if (typeof MasterEngine.getShopPriceMultiplier === 'function') {
        return Math.max(0.5, MasterEngine.getShopPriceMultiplier());
      }
    }
    return Math.max(0.5, 1 - disc);
  },

  getPrice(basePrice) {
    return Math.max(10, Math.round(basePrice * this.getDiscountFactor()));
  },

  ensureStock(node) {
    if (node.shopStock) return node.shopStock;

    // 1) สุ่มคัมภีร์อาคมลับ 1 เล่ม (พยายามเลือกเล่มที่ทีมยังเรียนไม่ครบ)
    const allSpirits = [...(GameState.team || []), ...(GameState.bench || [])].filter(Boolean);
    const unownedPool = SECRET_MANUALS_DB.filter(m =>
      allSpirits.some(sp => !(sp.unlockedSkills || sp.skills || []).some(sk => sk.id === m.id))
    );
    const manualPool = unownedPool.length > 0 ? unownedPool : SECRET_MANUALS_DB;
    const pickedManual = manualPool[Math.floor(Math.random() * manualPool.length)];

    // 2) สุ่มไอเทม 6 ชิ้นจาก ITEMS_DB (การันตีมีหมวดรักษาและยันต์ผนึกอย่างน้อยอย่างละ 1)
    const allItems = Object.values(ITEMS_DB || {});
    const heals = allItems.filter(it => it.cat === 'heal');
    const seals = allItems.filter(it => it.cat === 'seal');
    const others = allItems.filter(it => it.cat !== 'heal' && it.cat !== 'seal');

    const pickIds = [];
    const pickRandomFrom = (arr) => {
      const avail = arr.filter(x => !pickIds.includes(x.id));
      if (avail.length === 0) return null;
      const it = avail[Math.floor(Math.random() * avail.length)];
      pickIds.push(it.id);
      return it;
    };

    pickRandomFrom(heals);
    pickRandomFrom(heals);
    pickRandomFrom(seals);
    pickRandomFrom(seals);
    pickRandomFrom(others);
    pickRandomFrom(others);
    while (pickIds.length < Math.min(6, allItems.length)) {
      if (!pickRandomFrom(allItems)) break;
    }

    const items = pickIds.map(id => {
      const it = ITEMS_DB[id];
      const baseP = it.price || it.cost || (it.cat === 'seal' ? 40 : (it.cat === 'heal' ? 35 : 45));
      return { id, basePrice: baseP, stock: 2 };
    });

    // 3) สุ่มแผ่นยันต์ 1 แผ่น
    let yantra = null;
    if (typeof YantraEngine !== 'undefined' && typeof YantraEngine.getRandom === 'function') {
      const rarity = ((GameState.floor || 1) >= 8 || (GameState.act || 1) > 1) && Math.random() < 0.45 ? 'rare' : 'common';
      const y = YantraEngine.getRandom(rarity);
      if (y) {
        yantra = {
          data: y,
          basePrice: y.rarity === 'rare' ? 115 : 65,
          sold: false
        };
      }
    }

    node.shopStock = {
      manualId: pickedManual ? pickedManual.id : null,
      manualSold: false,
      items,
      yantra
    };
    return node.shopStock;
  },

  findNodeById(nodeId) {
    if (!GameState.map || !Array.isArray(GameState.map.layers)) return null;
    for (const row of GameState.map.layers) {
      const found = row.find(n => n.id === nodeId);
      if (found) return found;
    }
    return null;
  },

  open(nodeId) {
    this._currentNodeId = nodeId;
    const node = this.findNodeById(nodeId);
    if (!node) return;
    const stock = this.ensureStock(node);
    const manual = SECRET_MANUALS_DB.find(m => m.id === stock.manualId);
    const manualPrice = manual ? this.getPrice(manual.price) : 0;

    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');

    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-amber-400/60 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
          <div class="p-4 sm:p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950/70">
            <div>
              <h3 class="text-lg font-extrabold text-amber-300">🏮 ตลาดผีบอก (ชั้น ${node.floor}/${TOTAL_ACT_FLOORS})</h3>
              <p class="text-xs text-slate-400">ซื้อไอเทม ยันต์ หรือคัมภีร์อาคมลับเฉพาะทางเพื่อเสริมความแกร่งให้ทีม</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full bg-amber-950 border border-amber-400/60 text-sm font-extrabold text-amber-200">
                💰 ${GameState.gold}
              </span>
            </div>
          </div>

          <div class="p-4 sm:p-5 overflow-y-auto space-y-4">
            <!-- โซนไฮไลต์: คัมภีร์อาคมลับประจำร้าน (1 เล่ม/ร้าน) -->
            ${manual ? `
              <div class="p-4 rounded-2xl border ${
                stock.manualSold
                  ? 'bg-slate-950/60 border-slate-800 opacity-55'
                  : 'bg-gradient-to-br from-indigo-950/80 via-slate-900 to-amber-950/40 border-amber-400/70 shadow-lg shadow-amber-500/10'
              }">
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div class="flex-1 min-w-[220px]">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">📜 คัมภีร์อาคมลับประจำร้าน</span>
                      <span class="font-extrabold text-base text-amber-200">${manual.manualName}</span>
                    </div>
                    <div class="flex flex-wrap items-center gap-1 mt-1.5">
                      ${typeof getMoveBadgeHtml === 'function' ? getMoveBadgeHtml(manual) : ''}
                      <span class="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-[10px] text-slate-300">⏳ CD ${manual.cd} รอบ</span>
                    </div>
                    <p class="text-xs text-slate-200 mt-2 leading-relaxed">${manual.desc}</p>
                    <p class="text-[11px] text-cyan-300/90 mt-1">* ซื้อแล้วเลือกให้เร้นภพ 1 ตนเรียนรู้เข้าคลังสกิล (สลับใส่ได้ตลอดในหน้าจัดสกิล)</p>
                  </div>
                  <div class="shrink-0 flex flex-col items-end justify-between gap-2">
                    ${stock.manualSold ? `
                      <span class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-slate-400">
                        ✅ ขายแล้ว
                      </span>
                    ` : `
                      <button onclick="SecretManualShop.openLearnManualModal('${node.id}')"
                        ${GameState.gold < manualPrice ? 'disabled' : ''}
                        class="px-4 py-2.5 rounded-xl font-extrabold text-xs transition ${
                          GameState.gold >= manualPrice
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md cursor-pointer'
                            : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                        }">
                        📜 ซื้อคัมภีร์ (${manualPrice} 💰)
                      </button>
                    `}
                  </div>
                </div>
              </div>
            ` : ''}

            <!-- โซนแผ่นยันต์ -->
            ${stock.yantra ? `
              <div>
                <div class="text-xs font-bold text-amber-300 mb-2">🧿 แผ่นยันต์อาคม</div>
                <div class="p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                  stock.yantra.sold ? 'bg-slate-950/60 border-slate-800 opacity-50' : 'bg-slate-800/85 border-amber-500/40'
                }">
                  <div>
                    <div class="font-bold text-sm text-amber-200">
                      🧿 ${stock.yantra.data.name}
                      ${stock.yantra.data.rarity === 'rare' ? `<span class="ml-1 px-1.5 py-0.5 rounded bg-purple-900 text-purple-200 text-[10px]">Rare</span>` : ''}
                    </div>
                    <div class="text-xs text-slate-300 mt-0.5">${stock.yantra.data.desc}</div>
                  </div>
                  ${stock.yantra.sold ? `
                    <span class="px-3 py-1.5 rounded-xl bg-slate-900 text-xs text-slate-400 font-bold">✅ ขายแล้ว</span>
                  ` : `
                    <button onclick="SecretManualShop.buyYantra('${node.id}')"
                      ${GameState.gold < this.getPrice(stock.yantra.basePrice) ? 'disabled' : ''}
                      class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                        GameState.gold >= this.getPrice(stock.yantra.basePrice)
                          ? 'bg-amber-600 hover:bg-amber-500 text-slate-950'
                          : 'bg-slate-900 text-slate-500 cursor-not-allowed'
                      }">
                      ซื้อ (${this.getPrice(stock.yantra.basePrice)} 💰)
                    </button>
                  `}
                </div>
              </div>
            ` : ''}

            <!-- โซนไอเทมใช้งาน -->
            <div>
              <div class="text-xs font-bold text-emerald-300 mb-2">🎒 ไอเทมและยันต์ผนึก</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                ${stock.items.map((entry, idx) => {
                  const it = ITEMS_DB[entry.id];
                  if (!it) return '';
                  const price = this.getPrice(entry.basePrice);
                  const owned = InventoryHelper.getCount(it.id);
                  const canBuy = entry.stock > 0 && GameState.gold >= price;
                  return `
                    <div class="p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                      entry.stock <= 0 ? 'bg-slate-950/60 border-slate-800 opacity-45' : 'bg-slate-800/80 border-slate-700'
                    }">
                      <div class="min-w-0">
                        <div class="font-bold text-xs text-slate-100 flex items-center gap-1.5 flex-wrap">
                          <span>${it.icon} ${it.name}</span>
                          <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300">มี x${owned}</span>
                        </div>
                        <div class="text-[11px] text-slate-400 mt-0.5 line-clamp-2">${it.desc}</div>
                        <div class="text-[10px] text-slate-500 mt-0.5">เหลือในร้าน: ${entry.stock}</div>
                      </div>
                      <button onclick="SecretManualShop.buyItem('${node.id}', ${idx})" ${!canBuy ? 'disabled' : ''}
                        class="px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition ${
                          canBuy
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-slate-950'
                            : 'bg-slate-900 text-slate-500 cursor-not-allowed'
                        }">
                        ${entry.stock <= 0 ? 'หมด' : `${price} 💰`}
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between gap-2">
            <button onclick="UI.openTeamModal()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold">
              👥 เช็กทีม & สกิล
            </button>
            <button onclick="SecretManualShop.leaveShop()"
              class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg">
              🚪 ออกจากตลาดผีบอก (เดินหน้าต่อ)
            </button>
          </div>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  buyItem(nodeId, entryIdx) {
    const node = this.findNodeById(nodeId);
    if (!node || !node.shopStock) return;
    const entry = node.shopStock.items[entryIdx];
    if (!entry || entry.stock <= 0) return;
    const it = ITEMS_DB[entry.id];
    const price = this.getPrice(entry.basePrice);
    if (GameState.gold < price) return showToast('เงินปากผีไม่พอครับ', 'warn');

    GameState.gold -= price;
    entry.stock -= 1;
    InventoryHelper.add(entry.id, 1);
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');
    if (typeof SaveManager !== 'undefined') SaveManager.save();
    showToast(`ซื้อ ${it.icon} ${it.name} แล้ว!`, 'success');
    this.open(nodeId);
  },

  buyYantra(nodeId) {
    const node = this.findNodeById(nodeId);
    if (!node || !node.shopStock || !node.shopStock.yantra || node.shopStock.yantra.sold) return;
    const price = this.getPrice(node.shopStock.yantra.basePrice);
    if (GameState.gold < price) return showToast('เงินปากผีไม่พอครับ', 'warn');

    GameState.gold -= price;
    node.shopStock.yantra.sold = true;
    GameState.inventory.yantras.push(JSON.parse(JSON.stringify(node.shopStock.yantra.data)));
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');
    if (typeof SaveManager !== 'undefined') SaveManager.save();
    showToast(`ได้รับยันต์ 🧿 ${node.shopStock.yantra.data.name} เข้ากระเป๋าแล้ว!`, 'success');
    this.open(nodeId);
  },

  openLearnManualModal(nodeId) {
    const node = this.findNodeById(nodeId);
    if (!node || !node.shopStock || node.shopStock.manualSold) return;
    const manual = SECRET_MANUALS_DB.find(m => m.id === node.shopStock.manualId);
    if (!manual) return;
    const price = this.getPrice(manual.price);
    if (GameState.gold < price) return showToast('เงินปากผีไม่พอครับ', 'warn');

    const renderSpiritPick = (sp, zone, idx) => {
      const alreadyHas = (sp.unlockedSkills || sp.skills || []).some(sk => sk.id === manual.id);
      const isDead = sp.hp <= 0;
      const zoneLabel = zone === 'team' ? 'ทีมหลัก' : 'กรุสำรอง';
      return `
        <button onclick="SecretManualShop.confirmLearnManual('${nodeId}', '${zone}', ${idx})" ${alreadyHas ? 'disabled' : ''}
          class="w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 ${
            alreadyHas
              ? 'bg-slate-900/50 border-slate-800 opacity-45 cursor-not-allowed'
              : (isDead
                ? 'bg-rose-950/60 hover:bg-rose-900/70 border-rose-500/70'
                : 'bg-slate-800 hover:bg-amber-950/60 border-slate-700 hover:border-amber-400')
          }">
          <div>
            <div class="font-bold text-sm text-slate-100 flex items-center gap-1.5 flex-wrap">
              <span>${sp.icon} ${sp.name}</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300">${zoneLabel}</span>
              ${isDead ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold">💀 HP 0</span>` : ''}
            </div>
            <div class="text-[11px] text-slate-400 mt-0.5">
              Lv.${sp.level} • สกิลในคลัง ${(sp.unlockedSkills || sp.skills).length} ท่า
            </div>
          </div>
          <span class="text-xs font-bold shrink-0 ${alreadyHas ? 'text-slate-500' : 'text-amber-300'}">
            ${alreadyHas ? 'เรียนแล้ว' : `เรียน (-${price} 💰) →`}
          </span>
        </button>
      `;
    };

    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-amber-400/70 rounded-2xl max-w-md w-full max-h-[85vh] flex flex-col p-5 shadow-2xl">
          <h3 class="text-lg font-extrabold text-amber-300 mb-1">📜 เรียนรู้: ${manual.manualName}</h3>
          <p class="text-xs text-slate-300 mb-3">${manual.desc} — เลือกเร้นภพที่จะรับคัมภีร์เล่มนี้:</p>
          <div class="space-y-2 overflow-y-auto pr-1 mb-4">
            ${GameState.team.map((sp, i) => renderSpiritPick(sp, 'team', i)).join('')}
            ${GameState.bench.length > 0 ? `
              <div class="text-[11px] font-bold text-cyan-300 pt-2 border-t border-slate-800">📦 เร้นภพในกรุสำรอง</div>
              ${GameState.bench.map((sp, i) => renderSpiritPick(sp, 'bench', i)).join('')}
            ` : ''}
          </div>
          <button onclick="SecretManualShop.open('${nodeId}')" class="w-full py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-semibold">
            ← กลับหน้าร้านค้า
          </button>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  confirmLearnManual(nodeId, zone, idx) {
    const node = this.findNodeById(nodeId);
    if (!node || !node.shopStock || node.shopStock.manualSold) return;
    const manual = SECRET_MANUALS_DB.find(m => m.id === node.shopStock.manualId);
    const sp = zone === 'team' ? GameState.team[idx] : GameState.bench[idx];
    if (!manual || !sp) return;

    const price = this.getPrice(manual.price);
    if (GameState.gold < price) return showToast('เงินปากผีไม่พอครับ', 'warn');

    if (!Array.isArray(sp.unlockedSkills)) {
      sp.unlockedSkills = JSON.parse(JSON.stringify(sp.skills || []));
    }
    if (sp.unlockedSkills.some(sk => sk.id === manual.id)) {
      return showToast(`${sp.name} เรียนรู้ท่านี้ไปแล้วครับ`, 'warn');
    }

    GameState.gold -= price;
    node.shopStock.manualSold = true;
    const skillClone = JSON.parse(JSON.stringify(manual));
    sp.unlockedSkills.push(skillClone);

    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('win');
    if (typeof SaveManager !== 'undefined') SaveManager.save();
    showToast(`📜 ${sp.name} เรียนรู้ "${manual.name}" เข้าคลังสกิลแล้ว!`, 'success');

    // เปิดหน้าต่างให้เลือกติดตั้งลงช่อง 1-4 ทันที หรือกลับร้านค้า
    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-cyan-400/70 rounded-2xl max-w-md w-full p-5 shadow-2xl">
          <h3 class="text-lg font-extrabold text-cyan-300 mb-1">✨ ${sp.name} เรียนรู้ "${manual.name}" สำเร็จ!</h3>
          <p class="text-xs text-slate-300 mb-3">เลือกช่องสกิล (1–4) เพื่อติดตั้งใช้งานทันที หรือเก็บไว้ในคลังก่อน:</p>
          <div class="space-y-2 mb-4">
            ${sp.skills.map((sk, sIdx) => `
              <button onclick="SecretManualShop.equipManualSlot('${nodeId}', '${zone}', ${idx}, ${sIdx}, '${manual.id}')"
                class="w-full text-left p-2.5 rounded-xl bg-slate-800 hover:bg-cyan-950/70 border border-slate-700 hover:border-cyan-400 transition flex items-center justify-between gap-2">
                <div>
                  <div class="text-[10px] text-slate-400 font-bold">แทนช่องที่ ${sIdx + 1}</div>
                  <div class="text-xs font-bold text-slate-100">${sk.name}</div>
                </div>
                <span class="text-xs font-bold text-cyan-300">ติดตั้งช่องนี้ →</span>
              </button>
            `).join('')}
          </div>
          <button onclick="SecretManualShop.open('${nodeId}')" class="w-full py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-bold">
            เก็บไว้ในคลังก่อน (กลับหน้าร้านค้า)
          </button>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  equipManualSlot(nodeId, zone, idx, slotIdx, manualId) {
    const sp = zone === 'team' ? GameState.team[idx] : GameState.bench[idx];
    if (sp && typeof swapEquippedSkill === 'function') {
      swapEquippedSkill(sp, slotIdx, manualId);
    } else if (sp) {
      const found = (sp.unlockedSkills || []).find(s => s.id === manualId);
      if (found) sp.skills[slotIdx] = JSON.parse(JSON.stringify(found));
    }
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');
    if (typeof SaveManager !== 'undefined') SaveManager.save();
    showToast(`✅ ติดตั้งท่าลงช่องที่ ${slotIdx + 1} ของ ${sp.name} แล้ว!`, 'success');
    this.open(nodeId);
  },

  leaveShop() {
    this._currentNodeId = null;
    UI.closeModal();
    if (typeof MapEngine !== 'undefined') MapEngine.completeCurrentNode();
  }
};

// ------------------------------------------
// 3. ขยาย MapEngine เป็นแผนที่ 15 ชั้นล็อกเส้นทาง (Hourglass DAG)
// ------------------------------------------
(function upgradeMapEngineTo15FloorGraph() {
  if (typeof MapEngine === 'undefined') return;
  const origMap = { ...MapEngine };

  // ตรวจสอบชื่อคีย์ของห้องกองไฟ / ศาลเพียงตา / ร้านค้าจาก map_and_events.js เดิมอัตโนมัติ
  const detectKey = (candidates, fallback) => {
    if (typeof origMap.getNodeMeta !== 'function') return fallback;
    const normalMeta = origMap.getNodeMeta('normal');
    for (const key of candidates) {
      const m = origMap.getNodeMeta(key);
      if (m && normalMeta && m.name !== normalMeta.name) return key;
    }
    return fallback;
  };

  const NODE_KEYS = {
    shop:     detectKey(['shop', 'market', 'merchant'], 'shop'),
    campfire: detectKey(['campfire', 'rest', 'fire'], 'campfire'),
    shrine:   detectKey(['shrine', 'event', 'altar', 'mystery'], 'shrine')
  };

  const NON_COMBAT_SET = new Set([NODE_KEYS.shop, NODE_KEYS.campfire, NODE_KEYS.shrine, 'shop', 'campfire', 'rest', 'shrine', 'event']);

  // จำนวนจุดในแต่ละชั้น (ชั้น 1 ถึง 15 — ทรงนาฬิกาทราย)
  const FLOOR_COUNTS = [3, 3, 4, 4, 4, 4, 3, 2, 3, 4, 4, 4, 3, 2, 1];

  const getXPcts = (count) => {
    if (count === 1) return [50];
    if (count === 2) return [32, 68];
    if (count === 3) return [20, 50, 80];
    return [14, 38, 62, 86];
  };

  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // เชื่อมเส้นระหว่าง 2 ชั้นแบบไม่ตัดกันไขว้ไปมา (Planar Graph) และไม่มีทางตัน
  const connectAdjacentLayers = (curRow, nextRow) => {
    const n = curRow.length;
    const m = nextRow.length;
    const link = (i, j) => {
      const u = curRow[i];
      const v = nextRow[j];
      if (!u || !v) return;
      if (!u.nextIds.includes(v.id)) u.nextIds.push(v.id);
      if (!v.prevIds.includes(u.id)) v.prevIds.push(u.id);
    };

    if (m === 1) {
      for (let i = 0; i < n; i++) link(i, 0);
      return;
    }
    if (n === 2 && m === 3) {
      link(0, 0); link(0, 1);
      link(1, 1); link(1, 2);
      return;
    }
    if (n === 3 && m === 4) {
      link(0, 0); link(0, 1);
      link(1, 1); link(1, 2);
      link(2, 2); link(2, 3);
      return;
    }
    if (n === 4 && m === 3) {
      link(0, 0);
      link(1, 0); link(1, 1);
      link(2, 1); link(2, 2);
      link(3, 2);
      return;
    }
    if (n === 3 && m === 2) {
      link(0, 0);
      link(1, 0); link(1, 1);
      link(2, 1);
      return;
    }
    if (n === m) {
      for (let i = 0; i < n; i++) link(i, i);
      // สุ่มเพิ่มเส้นเฉียง 1 ทิศต่อคู่ เพื่อไม่ให้เส้นตัดไขว้กัน
      for (let i = 0; i < n - 1; i++) {
        if (Math.random() < 0.45) {
          if (Math.random() < 0.5) link(i, i + 1);
          else link(i + 1, i);
        }
      }
      return;
    }

    // กรณีทั่วไป
    for (let i = 0; i < n; i++) {
      const t = Math.min(m - 1, Math.round((i / Math.max(1, n - 1)) * (m - 1)));
      link(i, t);
    }
    for (let j = 0; j < m; j++) {
      if (nextRow[j].prevIds.length === 0) {
        const s = Math.min(n - 1, Math.round((j / Math.max(1, m - 1)) * (n - 1)));
        link(s, j);
      }
    }
  };

  Object.assign(MapEngine, {
    TOTAL_FLOORS: TOTAL_ACT_FLOORS,
    NODE_KEYS,

    isNonCombatType(type) {
      return NON_COMBAT_SET.has(type);
    },

    getNodeMeta(type) {
      if (typeof origMap.getNodeMeta === 'function') {
        const orig = origMap.getNodeMeta(type);
        if (orig) return orig;
      }
      const fallback = {
        normal:   { icon: '⚔️', name: 'ทางเปลี่ยว', color: 'bg-slate-800 border-slate-600 text-slate-100' },
        elite:    { icon: '👹', name: 'เร้นภพอาฆาต', color: 'bg-rose-950/80 border-rose-500/60 text-rose-200' },
        boss:     { icon: '👑', name: 'บอสประจำภพ', color: 'bg-amber-950/90 border-amber-400 text-amber-200' },
        shop:     { icon: '🏮', name: 'ตลาดผีบอก', color: 'bg-amber-950/70 border-amber-500/50 text-amber-200' },
        campfire: { icon: '🔥', name: 'กองไฟพักแรม', color: 'bg-emerald-950/75 border-emerald-500/50 text-emerald-200' },
        rest:     { icon: '🔥', name: 'กองไฟพักแรม', color: 'bg-emerald-950/75 border-emerald-500/50 text-emerald-200' },
        shrine:   { icon: '⛩️', name: 'ศาลเพียงตา', color: 'bg-indigo-950/75 border-indigo-400/50 text-indigo-200' },
        event:    { icon: '❓', name: 'เหตุการณ์ลี้ลับ', color: 'bg-indigo-950/75 border-indigo-400/50 text-indigo-200' }
      };
      return fallback[type] || fallback.normal;
    },

    generateActMap(act = 1) {
      const layers = [];

      // ขั้นตอน 1: สร้างโครงจุดทั้ง 15 ชั้น
      for (let fIdx = 0; fIdx < TOTAL_ACT_FLOORS; fIdx++) {
        const floor = fIdx + 1;
        const count = FLOOR_COUNTS[fIdx];
        const xPcts = getXPcts(count);
        const row = [];
        for (let c = 0; c < count; c++) {
          row.push({
            id: `a${act}_f${floor}_c${c}`,
            floor,
            col: c,
            xPct: xPcts[c],
            type: 'normal',
            nextIds: [],
            prevIds: []
          });
        }
        layers.push(row);
      }

      // ขั้นตอน 2: เชื่อมเส้นทางระหว่างชั้น (Planar Graph)
      for (let fIdx = 0; fIdx < TOTAL_ACT_FLOORS - 1; fIdx++) {
        connectAdjacentLayers(layers[fIdx], layers[fIdx + 1]);
      }

      // ขั้นตอน 3: กำหนดประเภทห้อง (กันห้องพักติดกัน 2 ชั้นในสายเดียวกัน -> การันตี >= 9 ไฟต์/บท)
      const nodeMap = {};
      layers.flat().forEach(n => { nodeMap[n.id] = n; });

      for (let fIdx = 0; fIdx < TOTAL_ACT_FLOORS; fIdx++) {
        const floor = fIdx + 1;
        const row = layers[fIdx];

        if (floor === 1 || floor === 2 || floor === 9) {
          row.forEach(n => { n.type = 'normal'; });
          continue;
        }
        if (floor === 7) {
          row.forEach((n, i) => { n.type = (i === 1 && Math.random() < 0.6) ? 'elite' : 'normal'; });
          continue;
        }
        if (floor === 8) {
          const midTypes = shuffle(['elite', NODE_KEYS.shrine]);
          row.forEach((n, i) => { n.type = midTypes[i] || 'elite'; });
          continue;
        }
        if (floor === 13) {
          row.forEach((n, i) => { n.type = (i === 1 || Math.random() < 0.45) ? 'elite' : 'normal'; });
          continue;
        }
        if (floor === 14) {
          const prepTypes = shuffle([NODE_KEYS.campfire, NODE_KEYS.shop]);
          row.forEach((n, i) => { n.type = prepTypes[i] || NODE_KEYS.campfire; });
          continue;
        }
        if (floor === 15) {
          row.forEach(n => { n.type = 'boss'; });
          continue;
        }

        // ชั้นผันแปร (3-6 และ 10-12)
        const nonCombatPool = [NODE_KEYS.shop, NODE_KEYS.campfire, NODE_KEYS.shrine];
        let prevColType = null;

        row.forEach(n => {
          const hasNonCombatParent = n.prevIds.some(pid => {
            const p = nodeMap[pid];
            return p && this.isNonCombatType(p.type);
          });

          if (hasNonCombatParent) {
            n.type = (floor >= 5 && Math.random() < 0.28) ? 'elite' : 'normal';
          } else if (Math.random() < 0.45) {
            n.type = (floor >= 5 && Math.random() < 0.30) ? 'elite' : 'normal';
          } else {
            const choices = nonCombatPool.filter(t => t !== prevColType);
            const pick = choices[Math.floor(Math.random() * choices.length)] || NODE_KEYS.shop;
            n.type = pick;
          }
          prevColType = n.type;
        });

        // ชั้น 4 และ 11 การันตีมีร้านค้าอย่างน้อย 1 จุดหากไม่มีแม่เป็นห้องพัก
        if ((floor === 4 || floor === 11) && !row.some(n => n.type === NODE_KEYS.shop)) {
          const eligible = row.filter(n => !n.prevIds.some(pid => nodeMap[pid] && this.isNonCombatType(nodeMap[pid].type)));
          if (eligible.length > 0) {
            eligible[Math.floor(Math.random() * eligible.length)].type = NODE_KEYS.shop;
          }
        }
      }

      GameState.map = {
        version: 2,
        isGraph15: true,
        totalFloors: TOTAL_ACT_FLOORS,
        act,
        layers,
        currentNodeId: null,
        lastNodeId: null,
        visitedIds: [],
        availableNodeIds: layers[0].map(n => n.id)
      };

      return GameState.map;
    },

    // แปลงเซฟแผนที่เก่า 7 ชั้นให้เป็นแผนที่ 15 ชั้นอัตโนมัติ (ไม่ทำเซฟค้าง)
    ensureGraphMap() {
      const act = GameState.act || 1;
      if (!GameState.map || !GameState.map.isGraph15 || !Array.isArray(GameState.map.layers) || GameState.map.layers.length !== TOTAL_ACT_FLOORS) {
        const curFloor = Math.max(1, Math.min(TOTAL_ACT_FLOORS, GameState.floor || 1));
        this.generateActMap(act);
        GameState.floor = curFloor;
        GameState.map.availableNodeIds = (GameState.map.layers[curFloor - 1] || GameState.map.layers[0]).map(n => n.id);
      }
      if (!Array.isArray(GameState.map.visitedIds)) GameState.map.visitedIds = [];
      if (!Array.isArray(GameState.map.availableNodeIds) || GameState.map.availableNodeIds.length === 0) {
        const fIdx = Math.max(0, Math.min(TOTAL_ACT_FLOORS - 1, (GameState.floor || 1) - 1));
        GameState.map.availableNodeIds = (GameState.map.layers[fIdx] || []).map(n => n.id);
      }
      return GameState.map;
    },

    findNode(nodeId) {
      const m = this.ensureGraphMap();
      for (const row of m.layers) {
        const found = row.find(n => n.id === nodeId);
        if (found) return found;
      }
      return null;
    },

    isNodeAvailable(nodeId) {
      const m = this.ensureGraphMap();
      return Array.isArray(m.availableNodeIds) && m.availableNodeIds.includes(nodeId);
    },

    enterNode(nodeId) {
      const m = this.ensureGraphMap();
      const node = this.findNode(nodeId);
      if (!node) return;

      if (!this.isNodeAvailable(nodeId)) {
        showToast('🔒 เส้นทางนี้ถูกล็อก! กรุณาเลือกห้องที่มีเส้นเชื่อมสีทองจากจุดก่อนหน้าครับ', 'warn');
        return;
      }

      m.currentNodeId = node.id;
      GameState.floor = node.floor;
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');

      if (node.type === 'normal' || node.type === 'elite' || node.type === 'boss') {
        BattleEngine.startBattle(node.type);
        return;
      }

      if (node.type === NODE_KEYS.shop || node.type === 'shop') {
        SecretManualShop.open(node.id);
        return;
      }

      // ส่งต่อให้ map_and_events.js เดิมเปิดกองไฟ / ศาลเพียงตา / อีเวนต์
      if (typeof origMap.enterNode === 'function') {
        try {
          origMap.enterNode.call(MapEngine, node.id);
        } catch (err) {
          console.warn('origMap.enterNode error, using fallback:', err);
        }
      }

      // Fallback กันหน้าต่างไม่เปิด (ไม่ให้เกมค้าง)
      const modalOpened = !!document.getElementById('modal-root');
      const battleStarted = typeof BattleEngine !== 'undefined' && BattleEngine.state && BattleEngine.state.active;
      if (!modalOpened && !battleStarted) {
        if (node.type === NODE_KEYS.campfire || node.type === 'campfire' || node.type === 'rest') {
          this.openFallbackCampfire();
        } else {
          this.openFallbackShrine();
        }
      }
    },

    openFallbackCampfire() {
      const html = `
        <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div class="bg-slate-900 border border-emerald-500/60 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3 text-center">
            <div class="text-4xl">🔥</div>
            <h3 class="text-lg font-extrabold text-emerald-300">กองไฟพักแรม</h3>
            <p class="text-xs text-slate-300">เลือกพักฟื้นเร้นภพหรือบำเพ็ญบารมีก่อนเดินหน้าต่อ:</p>
            <button onclick="MapEngine.resolveFallbackCampfire('heal')" class="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-xs font-bold text-white">
              💚 พักฟื้นทั้งทีมและกรุ (+45% HP & ชุบชีวิตตัวหมดสภาพที่ 35% HP)
            </button>
            <button onclick="MapEngine.resolveFallbackCampfire('karma')" class="w-full py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-xs font-bold text-white">
              ⭐ นั่งสมาธิบำเพ็ญเพียร (+60 ⭐ บารมี)
            </button>
          </div>
        </div>
      `;
      UI.showModal(html);
    },

    resolveFallbackCampfire(mode) {
      if (mode === 'heal') {
        [...GameState.team, ...GameState.bench].forEach(sp => {
          if (!sp) return;
          if (sp.hp <= 0) sp.hp = Math.max(1, Math.round(sp.maxHp * 0.35));
          else sp.hp = Math.min(sp.maxHp, sp.hp + Math.round(sp.maxHp * 0.45));
          sp.taba = 0;
        });
        showToast('💚 พักฟื้นเร้นภพทั้งทีมและกรุแล้ว!', 'success');
      } else {
        GameState.karma = (GameState.karma || 0) + 60;
        showToast('⭐ ได้รับแต้มบารมี +60 ⭐!', 'success');
      }
      UI.closeModal();
      this.completeCurrentNode();
    },

    openFallbackShrine() {
      const html = `
        <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div class="bg-slate-900 border border-indigo-400/60 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3 text-center">
            <div class="text-4xl">⛩️</div>
            <h3 class="text-lg font-extrabold text-indigo-300">ศาลเพียงตาลี้ลับ</h3>
            <p class="text-xs text-slate-300">เลือกคำอธิษฐานต่อหน้าศาลเพียงตา:</p>
            <button onclick="MapEngine.resolveFallbackShrine('karma')" class="w-full py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-xs font-bold text-white">
              ⭐ ถวายกุศลรับพร (+45 ⭐ บารมี)
            </button>
            <button onclick="MapEngine.resolveFallbackShrine('gold')" class="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-slate-950">
              💰 ค้นหาเครื่องเซ่นไหว้ (+75 💰)
            </button>
          </div>
        </div>
      `;
      UI.showModal(html);
    },

    resolveFallbackShrine(mode) {
      if (mode === 'karma') {
        GameState.karma = (GameState.karma || 0) + 45;
        showToast('⭐ ได้รับแต้มบารมี +45 ⭐!', 'success');
      } else {
        GameState.gold = (GameState.gold || 0) + 75;
        showToast('💰 ได้รับเงินปากผี +75 💰!', 'success');
      }
      UI.closeModal();
      this.completeCurrentNode();
    },

    completeCurrentNode() {
      const m = this.ensureGraphMap();
      const node = m.currentNodeId ? this.findNode(m.currentNodeId) : null;

      if (node) {
        if (!m.visitedIds.includes(node.id)) m.visitedIds.push(node.id);
        m.lastNodeId = node.id;
        m.currentNodeId = null;
      }

      const clearedBoss = (node && (node.type === 'boss' || node.floor >= TOTAL_ACT_FLOORS)) || (GameState.floor >= TOTAL_ACT_FLOORS);

      if (clearedBoss) {
        const finishedAct = GameState.act || 1;
        GameState.act = finishedAct + 1;
        GameState.floor = 1;

        // พักฟื้นระหว่างข้ามบท
        [...GameState.team, ...GameState.bench].forEach(sp => {
          if (!sp) return;
          if (sp.hp <= 0) sp.hp = Math.max(1, Math.round(sp.maxHp * 0.35));
          else sp.hp = Math.min(sp.maxHp, sp.hp + Math.round(sp.maxHp * 0.35));
        });

        this.generateActMap(GameState.act);
        if (typeof SaveManager !== 'undefined') SaveManager.save();
        if (typeof AudioEngine !== 'undefined') AudioEngine.playBgm('map');
        showToast(`🏆 พิชิตบทที่ ${finishedAct} สำเร็จ! ก้าวเข้าสู่บทที่ ${GameState.act} (แผนที่ 15 ชั้นใหม่)`, 'success');
        if (typeof UI !== 'undefined' && UI.renderMapScreen) UI.renderMapScreen();
        return;
      }

      if (node) {
        GameState.floor = Math.min(TOTAL_ACT_FLOORS, node.floor + 1);
        m.availableNodeIds = Array.isArray(node.nextIds) && node.nextIds.length > 0
          ? [...node.nextIds]
          : (m.layers[GameState.floor - 1] || []).map(n => n.id);
      } else {
        GameState.floor = Math.min(TOTAL_ACT_FLOORS, (GameState.floor || 1) + 1);
        m.availableNodeIds = (m.layers[GameState.floor - 1] || []).map(n => n.id);
      }

      if (typeof SaveManager !== 'undefined') SaveManager.save();
      if (typeof AudioEngine !== 'undefined') AudioEngine.playBgm('map');
      if (typeof UI !== 'undefined' && UI.renderMapScreen) UI.renderMapScreen();
    }
  });
})();