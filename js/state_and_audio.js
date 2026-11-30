// ==========================================
// ระบบสถานะเกม เซฟ/โหลด จัดการทีม-กรุ 6 สเตตัส และเสียง (VeiRalm v0.4.1)
// ==========================================

const GameState = {
  act: 1,
  floor: 1,
  gold: 120,
  karma: 0,
  master: null, // เก็บข้อมูล "ผู้ใช้เร้นภพ" ที่เลือก
  map: null,
  currentNodeId: null,
  activeVow: null,
  team: [],   // ทีมลงสนามสูงสุด 2 ตัว (MAX_TEAM_SIZE)
  bench: [],  // กรุสำรองสูงสุด 6 ตัว (MAX_BENCH_SIZE)
  inventory: {
    items: {},    // เก็บจำนวนไอเทมทั้ง 4 หมวด (24 ชิ้น) ตาม key ใน ITEMS_DB
    yantras: [],  // ยันต์สวมใส่ในกระเป๋า
    relics: []
  },
  stats: {
    wins: 0,
    captured: 0,
    bossesDefeated: 0
  },
  settings: {
    muted: false
  }
};

// ------------------------------------------
// ตัวช่วยจัดการกระเป๋าไอเทม (24 ชิ้น)
// ------------------------------------------
const InventoryHelper = {
  getCount(itemId) {
    return (GameState.inventory && GameState.inventory.items && GameState.inventory.items[itemId]) || 0;
  },
  add(itemId, amount = 1) {
    if (!GameState.inventory) GameState.inventory = { items: {}, yantras: [], relics: [] };
    if (!GameState.inventory.items) GameState.inventory.items = {};
    GameState.inventory.items[itemId] = this.getCount(itemId) + amount;
  },
  consume(itemId, amount = 1) {
    const cur = this.getCount(itemId);
    if (cur < amount) return false;
    GameState.inventory.items[itemId] = cur - amount;
    return true;
  }
};

// ------------------------------------------
// ตัวช่วยจัดการทีม (2 ตัว) กรุสำรอง (6 ตัว) และความสมบูรณ์ของข้อมูล 6 สเตตัส
// ------------------------------------------
const TeamManager = {
  // ปรับโครงสร้างเร้นภพ 1 ตนให้มีฟิลด์ v0.4.1 ครบถ้วน ป้องกันค่า undefined
  normalizeSpirit(sp) {
    if (!sp) return null;
    const tmpl = (typeof SPIRITS_DB !== 'undefined')
      ? SPIRITS_DB.find(s => s.id === sp.id)
      : null;

    if (!Array.isArray(sp.tribes) || sp.tribes.length === 0) {
      sp.tribes = tmpl ? [...tmpl.tribes] : [sp.tribe || 'วิสุทธิ์'];
    }
    sp.tribe = sp.tribes[0];

    if (!sp.bonusStats) sp.bonusStats = { hp: 0, patk: 0, matk: 0, def: 0, res: 0, spd: 0 };
    if (typeof sp.freePoints !== 'number') sp.freePoints = 0;

    // เติม 6 สเตตัสหากขาดหาย
    if (typeof sp.patk !== 'number' || typeof sp.matk !== 'number' || typeof sp.res !== 'number') {
      if (typeof recalcSpiritStats === 'function' && tmpl) {
        recalcSpiritStats(sp, true);
      } else {
        sp.patk = sp.patk || sp.atk || 60;
        sp.matk = sp.matk || sp.atk || 60;
        sp.def = sp.def || 60;
        sp.res = sp.res || sp.def || 60;
        sp.spd = sp.spd || 60;
      }
    }
    sp.atk = Math.max(sp.patk, sp.matk);

    if (!sp.passive && tmpl && tmpl.passive) {
      sp.passive = JSON.parse(JSON.stringify(tmpl.passive));
    }

    if (!Array.isArray(sp.skills)) {
      sp.skills = tmpl ? tmpl.skills.map(s => JSON.parse(JSON.stringify(s))) : [];
    }
    if (!Array.isArray(sp.unlockedSkills) || sp.unlockedSkills.length === 0) {
      const baseUnlocked = tmpl ? tmpl.skills.map(s => JSON.parse(JSON.stringify(s))) : [];
      const learnUnlocked = (tmpl && tmpl.learnset)
        ? tmpl.learnset.filter(s => s.lv <= (sp.level || 1)).map(s => JSON.parse(JSON.stringify(s)))
        : [];
      sp.unlockedSkills = [...baseUnlocked, ...learnUnlocked];
    }

    if (!Array.isArray(sp.yantras)) sp.yantras = [];
    if (!Array.isArray(sp.buffs)) sp.buffs = [];
    if (!Array.isArray(sp.debuffs)) sp.debuffs = [];
    if (!Array.isArray(sp.statuses)) sp.statuses = [];
    if (!sp.cooldowns || typeof sp.cooldowns !== 'object') sp.cooldowns = {};
    if (typeof sp.taba !== 'number') sp.taba = 0;
    if (typeof sp.shield !== 'number') sp.shield = 0;
    if (typeof sp.tauntTurns !== 'number') sp.tauntTurns = 0;
    if (typeof sp.stunImmuneTurns !== 'number') sp.stunImmuneTurns = 0;
    if (typeof sp.noLifestealTurns !== 'number') sp.noLifestealTurns = 0;

    return sp;
  },

  // ล็อกทีมไม่เกิน 2 ตัว และกรุไม่เกิน 6 ตัวเสมอ
  enforceLimits() {
    if (!Array.isArray(GameState.team)) GameState.team = [];
    if (!Array.isArray(GameState.bench)) GameState.bench = [];

    while (GameState.team.length > MAX_TEAM_SIZE) {
      const extra = GameState.team.pop();
      if (GameState.bench.length < MAX_BENCH_SIZE) {
        GameState.bench.push(extra);
      }
    }

    if (GameState.bench.length > MAX_BENCH_SIZE) {
      GameState.bench = GameState.bench.slice(0, MAX_BENCH_SIZE);
    }

    GameState.team = GameState.team.filter(Boolean).map(sp => this.normalizeSpirit(sp));
    GameState.bench = GameState.bench.filter(Boolean).map(sp => this.normalizeSpirit(sp));
  },

  // สลับตัวระหว่างทีมหลักกับกรุสำรอง
  swapTeamWithBench(teamIdx, benchIdx) {
    if (!GameState.team[teamIdx] || !GameState.bench[benchIdx]) return false;
    const temp = GameState.team[teamIdx];
    GameState.team[teamIdx] = GameState.bench[benchIdx];
    GameState.bench[benchIdx] = temp;
    SaveManager.save();
    return true;
  }
};

// ------------------------------------------
// ระบบเซฟและโหลดเกม (ใช้ SAVE_KEY จาก config.js)
// ------------------------------------------
const SaveManager = {
  save() {
    try {
      TeamManager.enforceLimits();
      localStorage.setItem(SAVE_KEY, JSON.stringify(GameState));
    } catch (e) {
      console.warn('Save failed:', e);
    }
  },

  hasSave() {
    return !!localStorage.getItem(SAVE_KEY);
  },

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      Object.assign(GameState, data);
      if (!GameState.inventory) GameState.inventory = { items: {}, yantras: [], relics: [] };
      if (!GameState.inventory.items) GameState.inventory.items = {};
      if (!GameState.inventory.yantras) GameState.inventory.yantras = [];
      if (!GameState.stats) GameState.stats = { wins: 0, captured: 0, bossesDefeated: 0 };
      if (!GameState.settings) GameState.settings = { muted: false };
      TeamManager.enforceLimits();
      return true;
    } catch (e) {
      console.warn('Load failed:', e);
      return false;
    }
  },

  clear() {
    localStorage.removeItem(SAVE_KEY);
  }
};

// ------------------------------------------
// ระบบเสียงเอฟเฟกต์ (Web Audio API)
// ------------------------------------------
const AudioEngine = {
  ctx: null,

  getCtx() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },

  toggleMute() {
    GameState.settings.muted = !GameState.settings.muted;
    SaveManager.save();
  },

  playBgm() {
    // รองรับไฟล์เพลงในอนาคต (assets/audio/)
  },

  playSfx(type = 'click') {
    if (GameState.settings.muted) return;
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'hit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.14);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'crit') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.22);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      osc.start(now);
      osc.stop(now + 0.23);
    } else if (type === 'overdrive') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.30);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (type === 'heal') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.22);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === 'buff') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.18);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'debuff') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.20);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'dodge') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.10);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'win') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554, now + 0.1);
      osc.frequency.setValueAtTime(659, now + 0.2);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.start(now);
      osc.stop(now + 0.38);
    }
  }
};