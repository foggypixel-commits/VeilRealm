// ==========================================
// แกนกลาง UI: Modal, CSS อนิเมชันปรับสปีดได้, โทนธาตุ, ตัวโหลดภาพ และ Boot (VeiRalm v0.4.5)
// ==========================================

const UI = {
  selectedMasterId: null,
  previewMasterId: null,
  wikiTribeFilter: 'ALL',
  skillModalTarget: null,

  injectFxStyles() {
    if (document.getElementById('veiralm-fx-style')) return;
    const style = document.createElement('style');
    style.id = 'veiralm-fx-style';
    style.textContent = `
      :root { --battle-speed: 1; }
      @keyframes floatUpFx {
        0%   { opacity: 0; transform: translate(-50%, 10px) scale(0.82); }
        18%  { opacity: 1; transform: translate(-50%, -8px) scale(1.12); }
        80%  { opacity: 1; transform: translate(-50%, -36px) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -52px) scale(0.95); }
      }
      @keyframes lungeRightFx {
        0%   { transform: translateX(0) scale(1); }
        35%  { transform: translateX(38px) scale(1.07); }
        100% { transform: translateX(0) scale(1); }
      }
      @keyframes lungeLeftFx {
        0%   { transform: translateX(0) scale(1); }
        35%  { transform: translateX(-38px) scale(1.07); }
        100% { transform: translateX(0) scale(1); }
      }
      @keyframes hitShakeFx {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-8px) rotate(-2deg); }
        40% { transform: translateX(8px) rotate(2deg); }
        60% { transform: translateX(-5px); }
        80% { transform: translateX(5px); }
      }
      @keyframes hitPhysFx {
        0%, 100% { transform: translateX(0); filter: none; }
        20% { transform: translateX(-10px) rotate(-3deg); filter: brightness(1.55) drop-shadow(0 0 14px rgba(244,63,94,0.95)); }
        45% { transform: translateX(10px) rotate(3deg); filter: brightness(1.3) drop-shadow(0 0 10px rgba(244,63,94,0.75)); }
        70% { transform: translateX(-5px); filter: none; }
      }
      @keyframes hitMagFx {
        0%, 100% { transform: translateX(0); filter: none; }
        20% { transform: translateX(-8px) scale(0.96); filter: brightness(1.6) drop-shadow(0 0 16px rgba(167,139,250,0.95)); }
        50% { transform: translateX(8px) scale(1.03); filter: brightness(1.35) drop-shadow(0 0 12px rgba(139,92,246,0.8)); }
        75% { transform: translateX(-4px); filter: none; }
      }
      @keyframes hitCritFx {
        0%, 100% { transform: translateX(0); filter: none; }
        15% { transform: translateX(-13px) rotate(-4deg) scale(0.93); filter: brightness(1.85) drop-shadow(0 0 22px rgba(251,191,36,1)); }
        40% { transform: translateX(13px) rotate(4deg) scale(1.04); filter: brightness(1.5) drop-shadow(0 0 16px rgba(245,158,11,0.9)); }
        65% { transform: translateX(-7px); filter: brightness(1.2); }
        85% { transform: translateX(5px); filter: none; }
      }
      @keyframes overdrivePulse {
        0%, 100% { box-shadow: 0 0 10px rgba(251, 191, 36, 0.55); }
        50% { box-shadow: 0 0 24px rgba(245, 158, 11, 0.95); }
      }
      @keyframes bannerInFx {
        0%   { opacity: 0; transform: translate(-50%, -10px) scale(0.95); }
        100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
      }
      @keyframes heroFadeIn {
        0%   { opacity: 0; transform: translateY(6px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      .animate-float-up { animation: floatUpFx calc(1.25s / var(--battle-speed, 1)) ease-out forwards; }
      .animate-lunge-right { animation: lungeRightFx calc(0.58s / var(--battle-speed, 1)) ease-out; }
      .animate-lunge-left { animation: lungeLeftFx calc(0.58s / var(--battle-speed, 1)) ease-out; }
      .animate-hit-shake { animation: hitShakeFx calc(0.45s / var(--battle-speed, 1)) ease-in-out; }
      .animate-hit-phys { animation: hitPhysFx calc(0.50s / var(--battle-speed, 1)) ease-in-out; }
      .animate-hit-mag { animation: hitMagFx calc(0.50s / var(--battle-speed, 1)) ease-in-out; }
      .animate-hit-crit { animation: hitCritFx calc(0.56s / var(--battle-speed, 1)) ease-in-out; }
      .overdrive-glow { animation: overdrivePulse 1.4s ease-in-out infinite; }
      .animate-banner-in { animation: bannerInFx 0.20s ease-out forwards; }
      .animate-hero-in { animation: heroFadeIn 0.22s ease-out forwards; }
    `;
    document.head.appendChild(style);
  },

  getRoot() {
    let root = document.getElementById('app') || document.getElementById('game-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'app';
      document.body.innerHTML = '';
      document.body.appendChild(root);
    }
    return root;
  },

  showModal(html) {
    this.closeModal();
    const wrap = document.createElement('div');
    wrap.id = 'modal-root';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);
  },

  closeModal() {
    const old = document.getElementById('modal-root');
    if (old) old.remove();
  },

  getSpiritUsersList() {
    if (typeof SPIRIT_USERS !== 'undefined' && Array.isArray(SPIRIT_USERS) && SPIRIT_USERS.length > 0) {
      return SPIRIT_USERS;
    }
    return [
      {
        id: 'white_mage',
        name: 'หมอผีสายขาว',
        icon: '🕯️',
        starterTribe: 'วิสุทธิ์',
        starterIds: ['hunpayon', 'shikigami', 'paperdoll'],
        roleLabel: 'สายปราการยืนระยะ',
        desc: 'สายตั้งรับและล้างอาถรรพ์',
        bonusGold: 140,
        bonusItems: { holyWater: 2 }
      }
    ];
  },

  getTribeTheme(tribe) {
    const map = {
      'วิสุทธิ์':  { glow: 'from-amber-500/25 via-amber-950/20 to-slate-950', ring: 'border-amber-400/60', accent: 'text-amber-300', orb: 'bg-amber-400/20' },
      'ภูติพราย': { glow: 'from-indigo-500/25 via-indigo-950/25 to-slate-950', ring: 'border-indigo-400/60', accent: 'text-indigo-300', orb: 'bg-indigo-400/20' },
      'ไสย':     { glow: 'from-purple-500/25 via-purple-950/25 to-slate-950', ring: 'border-purple-400/60', accent: 'text-purple-300', orb: 'bg-purple-400/20' },
      'พนไพร':   { glow: 'from-emerald-500/25 via-emerald-950/20 to-slate-950', ring: 'border-emerald-400/60', accent: 'text-emerald-300', orb: 'bg-emerald-400/20' },
      'เดรัจฉาน': { glow: 'from-orange-500/25 via-orange-950/20 to-slate-950', ring: 'border-orange-400/60', accent: 'text-orange-300', orb: 'bg-orange-400/20' },
      'ลี้ลับ':   { glow: 'from-cyan-500/25 via-cyan-950/25 to-slate-950', ring: 'border-cyan-400/60', accent: 'text-cyan-300', orb: 'bg-cyan-400/20' }
    };
    return map[tribe] || map['วิสุทธิ์'];
  },

  getMasterArtHtml(master, isMini = false) {
    const pngPath = `assets/masters/${master.id}.png`;
    const gifPath = `assets/masters/${master.id}.gif`;
    if (isMini) {
      return `
        <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden bg-slate-950/90 border border-slate-700/80 flex items-center justify-center shrink-0 relative">
          <img src="${pngPath}" alt="${master.name}"
            class="w-full h-full object-cover object-top"
            onerror="if(!this.dataset.triedGif){this.dataset.triedGif='1';this.src='${gifPath}';}else{this.style.display='none';this.nextElementSibling.style.display='flex';}" />
          <div style="display:none" class="w-full h-full items-center justify-center text-2xl">
            ${master.icon}
          </div>
        </div>
      `;
    }
    return `
      <div class="relative w-full h-64 sm:h-80 lg:h-[380px] flex items-end justify-center select-none">
        <img src="${pngPath}" alt="${master.name}"
          class="max-h-full max-w-full object-contain object-bottom drop-shadow-[0_14px_28px_rgba(0,0,0,0.85)]"
          onerror="if(!this.dataset.triedGif){this.dataset.triedGif='1';this.src='${gifPath}';}else{this.style.display='none';this.nextElementSibling.style.display='flex';}" />
        <div style="display:none" class="flex-col items-center justify-center w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-slate-900/60 border border-slate-700/60 backdrop-blur-sm shadow-2xl mb-4">
          <div class="text-7xl sm:text-8xl drop-shadow-[0_6px_14px_rgba(0,0,0,0.8)]">${master.icon}</div>
          <div class="text-[10px] text-slate-400 mt-3 px-3 py-0.5 rounded-full bg-slate-950/80 border border-slate-800">
            assets/masters/${master.id}.png
          </div>
        </div>
      </div>
    `;
  },

  getStarterPortraitSquareHtml(sp) {
    const portraitPng = `assets/portraits/${sp.id}.png`;
    const spiritGif = `assets/spirits/${sp.id}.gif`;
    const spiritPng = `assets/spirits/${sp.id}.png`;
    return `
      <div class="w-full aspect-square rounded-xl overflow-hidden bg-slate-950/90 border border-slate-700/80 flex items-center justify-center relative">
        <img src="${portraitPng}" alt="${sp.name}"
          class="w-full h-full object-contain p-1.5 drop-shadow"
          onerror="if(!this.dataset.step){this.dataset.step='1';this.src='${spiritGif}';}else if(this.dataset.step==='1'){this.dataset.step='2';this.src='${spiritPng}';}else{this.style.display='none';this.nextElementSibling.style.display='flex';}" />
        <div style="display:none" class="w-full h-full items-center justify-center text-3xl sm:text-4xl">
          ${sp.icon || '👻'}
        </div>
      </div>
    `;
  },

  returnToTitle() {
    if (typeof BattleEngine !== 'undefined' && BattleEngine.state.active) {
      BattleEngine.state.active = false;
    }
    if (typeof SaveManager !== 'undefined') SaveManager.save();
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    if (typeof this.renderTitleScreen === 'function') this.renderTitleScreen();
  }
};

window.addEventListener('DOMContentLoaded', () => {
  if (typeof MetaEngine !== 'undefined') MetaEngine.load();
  if (typeof BattleSpeed !== 'undefined') BattleSpeed.applyCss();
  UI.injectFxStyles();
  if (typeof UI.renderTitleScreen === 'function') {
    UI.renderTitleScreen();
  }
});