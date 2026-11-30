// ==========================================
// ระบบการต่อสู้ 3v3 + บารมี 5 ขั้น + บารมีอนันต์ + พิธีบูชา + คัมภีร์ลับ + แผนที่ 15 ชั้น (VeiRalm v0.5.0)
// ==========================================

const BattleEngine = {
  state: {
    active: false,
    nodeType: 'normal',
    turn: 1,
    enemies: [],
    domain: null,
    domainTurns: 0,        // จำนวนรอบคงเหลือของอาณาเขต (3 รอบ หรือ 4 รอบสำหรับร่างทรงพนไพร 5A)
    turnQueue: [],         // ลำดับการออกท่าตามค่า SPD ในรอบปัจจุบัน [{ side, idx }]
    queuePos: 0,
    activeIdx: 0,
    targetIdx: 0,
    overdriveArmed: false, // สถานะกดเปิดอาคมปลุกเสกเอง (Toggle ไม่เสียเทิร์น)
    isBusy: false,
    itemTab: 'heal',
    battleBonusGold: 0,
    commandCd: 0,          // คูลดาวน์อาคมบัญชา (0 = พร้อมใช้, กดใช้ไม่เสียเทิร์นเร้นภพ)
    freeSwitchesLeft: 0,   // โควต้าสลับตัวฟรีไม่เสียเทิร์น (สัปเหร่ออาคม)
    banner: null,          // แถบประกาศท่ากลางเวที { text, tone }
    logs: []
  },

  // คำนวณระยะเวลาหน่วงตามสปีดการต่อสู้ (1x / 1.5x / 2x)
  getDelay(ms) {
    const spd = (typeof BattleSpeed !== 'undefined') ? BattleSpeed.get() : 1;
    return Math.max(120, Math.round(ms / spd));
  },

  // สลับความเร็วการต่อสู้ทันที (อัปเดตปุ่มโดยไม่รีเรนเดอร์ทั้งหน้าเพื่อไม่ให้ตัดแอนิเมชัน)
  cycleSpeed() {
    if (typeof BattleSpeed === 'undefined') return;
    const next = BattleSpeed.cycle();
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    const btn = document.getElementById('btn-battle-speed');
    if (btn) {
      const meta = BattleSpeed.getButtonMeta(next);
      btn.textContent = meta.label;
      btn.className = `px-2.5 py-1 rounded-lg border text-xs transition cursor-pointer ${meta.cls}`;
    }
    showToast(`⚡ ความเร็วการต่อสู้: ${next}x`, 'info');
  },

  // ปุ่ม Toggle เปิด/ปิด "อาคมปลุกเสก (Overdrive)" เองเมื่อเกจตบะครบ 100% (ไม่เสียเทิร์น)
  toggleOverdrive() {
    if (!this.state.active || this.state.isBusy) return;
    const actor = GameState.team[this.state.activeIdx];
    if (!actor || actor.hp <= 0 || (actor.taba || 0) < 100) {
      return showToast('เกจตบะยังไม่ครบ 100% ครับ', 'warn');
    }
    this.state.overdriveArmed = !this.state.overdriveArmed;
    if (typeof AudioEngine !== 'undefined') {
      AudioEngine.playSfx(this.state.overdriveArmed ? 'overdrive' : 'click');
    }
    if (typeof UI !== 'undefined') UI.renderBattleScreen();
  },

  // สถานะ "อาถรรพ์ปะทุ (Sudden Death)" เริ่มทำงานตั้งแต่รอบที่ 7 เป็นต้นไป
  getSuddenDeathInfo() {
    const turn = this.state.turn || 1;
    if (turn < 7) {
      return { active: false, stage: 0, dmgMult: 1.0, healMult: 1.0 };
    }
    const stage = turn - 6; // รอบ 7 = ขั้น 1, รอบ 8 = ขั้น 2, ...
    return {
      active: true,
      stage,
      dmgMult: 1 + stage * 0.15,
      healMult: Math.max(0.10, 1 - stage * 0.15)
    };
  },

  startBattle(nodeType = 'normal') {
    TeamManager.enforceLimits();
    if (typeof BattleSpeed !== 'undefined') BattleSpeed.applyCss();
    if (typeof MasterEngine !== 'undefined' && MasterEngine.ensureProgress) {
      MasterEngine.ensureProgress();
    }

    const enemies = this.spawnEnemies(nodeType);

    if (GameState.activeVow && GameState.activeVow.id === 'iron_foe') {
      enemies.forEach(e => {
        e.def = Math.round(e.def * 1.25);
        e.res = Math.round(e.res * 1.25);
      });
    }

    const initUnitForBattle = (u, isPlayer = false) => {
      if (!u) return;
      if (isPlayer && typeof MetaEngine !== 'undefined') {
        MetaEngine.applyHpBonusToSpirit(u, false);
      }
      if (isPlayer && typeof MasterEngine !== 'undefined' && typeof MasterEngine.applyParagonHpToSpirit === 'function') {
        MasterEngine.applyParagonHpToSpirit(u);
      }
      u.buffs = [];
      u.debuffs = [];
      u.statuses = [];
      u.cooldowns = {};
      u.tauntTurns = 0;
      u.stunImmuneTurns = 0;
      u.noLifestealTurns = 0;
      u.hunterMarked = false;
      u.hunterMarkSeal = false;
      u.shield = (u.passive && u.passive.startShield)
        ? Math.round(u.maxHp * u.passive.startShield)
        : 0;
    };

    [...GameState.team, ...GameState.bench].forEach(u => initUnitForBattle(u, true));
    enemies.forEach(u => initUnitForBattle(u, false));

    const titleLabel = nodeType === 'boss'
      ? 'บอสประจำภพ'
      : (nodeType === 'elite' ? 'เร้นภพอาฆาต' : 'ทางเปลี่ยวอาถรรพ์');

    const freeSwitches = (typeof MasterEngine !== 'undefined') ? MasterEngine.getFreeSwitchLimit() : 0;
    const initLogs = [`⚔️ เข้าสู่การต่อสู้! (${titleLabel} • พบศัตรู ${enemies.length} ตน) — เรียงลำดับออกท่าตามค่า SPD`];

    this.state = {
      active: true,
      nodeType,
      turn: 1,
      enemies,
      domain: null,
      domainTurns: 0,
      turnQueue: [],
      queuePos: 0,
      activeIdx: this.findFirstAlive(GameState.team),
      targetIdx: 0,
      overdriveArmed: false,
      isBusy: true,
      itemTab: 'heal',
      battleBonusGold: 0,
      commandCd: 0,
      freeSwitchesLeft: freeSwitches,
      banner: { text: `⚔️ เริ่มการต่อสู้! (${titleLabel} • ศัตรู ${enemies.length} ตน)`, tone: 'amber' },
      logs: initLogs
    };

    // เอฟเฟกต์เปิดศึกจากค่ายกลพ้องจิต, บารมีขั้น 3B / 5B และพิธีปลุกตบะ
    const aliveTeam = GameState.team.filter(u => u && u.hp > 0);
    if (typeof MasterEngine !== 'undefined') {
      const m = MasterEngine.getMaster();
      const res = MasterEngine.getResonanceInfo(GameState.team);
      if (res.active) {
        this.log(`✨ ค่ายกลพ้องจิต "${res.name}" ทำงาน! (${res.desc})`);
      }

      // หมอผีสายขาว ขั้น 3B: เปิดศึกทีมได้โล่ 10% Max HP เมื่อค่ายกลทำงาน
      if (m.id === 'white_mage' && MasterEngine.hasBranch('3B') && res.active) {
        aliveTeam.forEach(u => {
          u.shield = (u.shield || 0) + Math.max(1, Math.round(u.maxHp * 0.10));
        });
        this.log('🛡️ กำแพงอาคมศักดิ์สิทธิ์: ทีมได้รับโล่เปิดศึก 10% Max HP!');
      }

      // ปฐมอาคม ขั้น 5B ของทั้ง 6 สำนัก
      if (MasterEngine.hasBranch('5B')) {
        aliveTeam.forEach(u => {
          u.taba = Math.min(100, (u.taba || 0) + 50);
        });

        if (m.id === 'white_mage') {
          aliveTeam.forEach(u => {
            u.shield = (u.shield || 0) + Math.max(1, Math.round(u.maxHp * 0.15));
          });
          this.log('👑 อาภรณ์วิสุทธิ์นิรันดร์: ทีมเริ่มด้วยตบะ +50% และโล่ศักดิ์สิทธิ์ 15% Max HP!');
        } else if (m.id === 'undertaker') {
          this.log('👑 ปลุกกองทัพพราย: ทีมเริ่มด้วยตบะ +50% และพลังโจมตี +12% ตลอดศึก!');
        } else if (m.id === 'occultist') {
          const extraT = MasterEngine.getDebuffExtraTurns();
          enemies.forEach(e => {
            if (e && e.hp > 0) {
              e.debuffs.push({ stat: 'defRes', val: -0.15, turns: 2 + extraT });
            }
          });
          this.log('👑 พิธีเปิดปากผี: ทีมเริ่มด้วยตบะ +50% และลด DEF/RES ศัตรูทั้งสนาม -15%!');
        } else if (m.id === 'forest_medium') {
          const dur = (typeof MasterEngine.getDomainDuration === 'function') ? MasterEngine.getDomainDuration() : 3;
          this.state.domain = 'อาถรรพ์ไพรพฤกษ์';
          this.state.domainTurns = dur;
          this.log(`👑 อัญเชิญพนาอาถรรพ์: ทีมเริ่มด้วยตบะ +50% และกางอาณาเขต "อาถรรพ์ไพรพฤกษ์" (${dur} รอบ)!`);
        } else if (m.id === 'guardian_hunter') {
          const firstEnemy = enemies.find(e => e && e.hp > 0);
          if (firstEnemy) {
            firstEnemy.hunterMarked = true;
            if (typeof MasterEngine.hasCommandBranch === 'function' && MasterEngine.hasCommandBranch('B')) {
              firstEnemy.hunterMarkSeal = true;
            }
            this.log(`👑 ซุ่มยิงเปิดศึก: ทีมเริ่มด้วยตบะ +50% และติดตรา 🎯 จับตายใส่ ${firstEnemy.name}!`);
          }
        } else if (m.id === 'mystic_oracle') {
          aliveTeam.forEach(u => {
            u.buffs.push({ stat: 'crit', val: 0.20, turns: 2 });
          });
          this.log('👑 นิมิตเปิดม่าน: ทีมเริ่มด้วยตบะ +50% และอัตราคริ +20% (2 เทิร์น)!');
        }
      }

      // พิธีปลุกตบะก่อนศึก (ข้อ 3A): ทีมในสนามเริ่มด้วยเกจตบะ 100% ทันที
      if (typeof MasterEngine.consumeRitualFullTaba === 'function' && MasterEngine.consumeRitualFullTaba()) {
        aliveTeam.forEach(u => { u.taba = 100; });
        this.log('🔥 พิธีปลุกตบะทำงาน! เร้นภพในสนามทุกคนเริ่มต้นด้วยเกจตบะ 100% พร้อมปลุกเสกทันที!');
      }
    }

    if (typeof AudioEngine !== 'undefined') AudioEngine.playBgm('battle');
    this.buildTurnQueue();
    if (typeof UI !== 'undefined') UI.renderBattleScreen();

    setTimeout(() => {
      if (!this.state.active) return;
      this.state.banner = null;
      this.processNextTurn();
    }, this.getDelay(950));
  },

  // ------------------------------------------
  // ระบบไต่ระดับความยากสำหรับแผนที่ 15 ชั้น (Act 1: Lv.1 -> 10)
  // ------------------------------------------
  spawnEnemies(nodeType) {
    const act = GameState.act || 1;
    const floor = GameState.floor || 1;
    const list = [];

    const getBst = (s) => {
      const st = s.stats || {};
      return (st.hp || 0) + (st.patk || 0) + (st.matk || 0) + (st.def || 0) + (st.res || 0) + (st.spd || 0);
    };

    const pickByBst = (minBst, maxBst, excludeIds = []) => {
      let pool = SPIRITS_DB.filter(s => {
        const b = getBst(s);
        return b >= minBst && b <= maxBst && !excludeIds.includes(s.id);
      });
      if (pool.length === 0) pool = SPIRITS_DB.filter(s => !excludeIds.includes(s.id));
      if (pool.length === 0) pool = SPIRITS_DB;
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const isEarlyNormal = (act === 1 && floor <= 4 && nodeType === 'normal');
    const enemyCount = isEarlyNormal ? 2 : 3;

    const baseLv = act === 1
      ? Math.max(1, Math.min(8, Math.ceil(floor * 0.52)))
      : Math.max(8, (act - 1) * 8 + Math.ceil(floor * 0.55));

    const pickedIds = [];

    for (let i = 0; i < enemyCount; i++) {
      const isBossMain = (nodeType === 'boss' && i === 0);
      let pick, lv, hpMult;

      if (isBossMain) {
        pick = pickByBst(450, 500, pickedIds);
        lv = Math.min(MAX_SPIRIT_LEVEL, baseLv + 2);
        hpMult = 1.25;
      } else if (nodeType === 'boss') {
        pick = pickByBst(360, 445, pickedIds);
        lv = Math.min(MAX_SPIRIT_LEVEL, baseLv);
        hpMult = 0.88;
      } else if (nodeType === 'elite') {
        pick = pickByBst(400, 470, pickedIds);
        lv = Math.min(MAX_SPIRIT_LEVEL, baseLv + 1);
        hpMult = 1.08;
      } else if (isEarlyNormal) {
        pick = pickByBst(320, 405, pickedIds);
        lv = Math.min(MAX_SPIRIT_LEVEL, floor <= 2 ? 1 : 2);
        hpMult = 0.82;
      } else if (act === 1) {
        pick = pickByBst(370, 445, pickedIds);
        lv = Math.min(MAX_SPIRIT_LEVEL, baseLv);
        hpMult = 0.94;
      } else {
        pick = pickByBst(390, 495, pickedIds);
        lv = Math.min(MAX_SPIRIT_LEVEL, baseLv);
        hpMult = 1.02;
      }

      pickedIds.push(pick.id);
      const enemy = createSpiritInstance(pick.id, lv, true);
      enemy.maxHp = Math.max(20, Math.round(enemy.maxHp * hpMult));
      enemy.hp = enemy.maxHp;

      if (isBossMain) {
        enemy.name = `👑 ${enemy.name}`;
        enemy.patk = Math.round(enemy.patk * 1.12);
        enemy.matk = Math.round(enemy.matk * 1.12);
        enemy.def = Math.max(10, Math.round(enemy.def * 0.90));
        enemy.res = Math.max(10, Math.round(enemy.res * 0.90));
      }

      if (typeof YantraEngine !== 'undefined' && YantraEngine.assignEnemyYantras) {
        YantraEngine.assignEnemyYantras(enemy, nodeType, isBossMain);
      }
      list.push(enemy);
    }
    return list;
  },

  findFirstAlive(arr) {
    const idx = arr.findIndex(u => u && u.hp > 0);
    return idx >= 0 ? idx : 0;
  },

  ensureValidTarget() {
    const t = this.state.enemies[this.state.targetIdx];
    if (!t || t.hp <= 0) {
      this.state.targetIdx = this.findFirstAlive(this.state.enemies);
    }
  },

  // หาศัตรูเป้าหมายจริงที่จะโดนโจมตีเป้าเดี่ยว (คำนึงถึงสถานะยั่วยุ)
  getEffectiveSingleTargetEnemy() {
    const taunter = this.state.enemies.find(e => e && e.hp > 0 && e.tauntTurns > 0);
    if (taunter) return { enemy: taunter, forcedByTaunt: true };
    const locked = this.state.enemies[this.state.targetIdx];
    if (locked && locked.hp > 0) return { enemy: locked, forcedByTaunt: false };
    const first = this.state.enemies.find(e => e && e.hp > 0) || null;
    return { enemy: first, forcedByTaunt: false };
  },

  log(msg) {
    this.state.logs.unshift(msg);
    if (this.state.logs.length > 45) this.state.logs.pop();
  },

  selectTarget(idx) {
    if (this.state.enemies[idx] && this.state.enemies[idx].hp > 0) {
      this.state.targetIdx = idx;
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
      if (typeof UI !== 'undefined') UI.renderBattleScreen();
    }
  },

  setItemTab(tab) {
    this.state.itemTab = tab;
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('click');
    if (typeof UI !== 'undefined') UI.renderBattleScreen();
  },

  hasYantra(unit, yantraId) {
    return unit && unit.yantras && unit.yantras.some(y => y.id === yantraId);
  },

  hasBuff(unit, stat) {
    return (unit.buffs || []).some(b => b.stat === stat);
  },

  hasStatus(unit, type) {
    return (unit.statuses || []).some(s => s.type === type);
  },

  isDebuffed(unit) {
    return (unit.debuffs && unit.debuffs.length > 0) || (unit.statuses && unit.statuses.length > 0);
  },

  getUnitByRef(ref) {
    if (!ref) return null;
    return ref.side === 'player' ? GameState.team[ref.idx] : this.state.enemies[ref.idx];
  },

  // ------------------------------------------
  // ระบบคำนวณ 6 สเตตัสจริง (รวมบัฟ, ดีบัพ, สถานะ, Passive, ค่ายกล, บารมีอนันต์ & หอบรรพตบะ)
  // ------------------------------------------
  getEffectiveStat(unit, stat, allies = null) {
    if (!unit) return 10;
    let val = unit[stat] || 40;
    let mult = 1.0;

    const matchStat = (key) => {
      if (key === stat) return true;
      if (key === 'atkAll' && (stat === 'patk' || stat === 'matk')) return true;
      if (key === 'defRes' && (stat === 'def' || stat === 'res')) return true;
      if (key === 'atkDef' && (stat === 'patk' || stat === 'matk' || stat === 'def' || stat === 'res')) return true;
      if (key === 'allCombat' && (stat === 'patk' || stat === 'matk' || stat === 'def' || stat === 'res')) return true;
      return false;
    };

    (unit.buffs || []).forEach(b => { if (matchStat(b.stat)) mult += b.val; });
    (unit.debuffs || []).forEach(d => { if (matchStat(d.stat)) mult += d.val; });

    if (stat === 'patk' && this.hasStatus(unit, 'burn')) mult -= 0.15;

    const p = unit.passive || {};
    if (stat === 'spd' && p.earlySpd && this.state.turn <= (p.earlyTurns || 2)) mult += p.earlySpd;
    if (stat === 'matk' && p.lowHpMatk && unit.hp < unit.maxHp * 0.5) mult += p.lowHpMatk;
    if (stat === 'patk' && p.lowHpPatk && unit.hp < unit.maxHp * 0.5) mult += p.lowHpPatk;

    const isPlayerUnit = GameState.team.includes(unit);
    const teamList = allies || (isPlayerUnit ? GameState.team : this.state.enemies);
    const aliveTeam = teamList.filter(a => a && a.hp > 0);
    if (stat === 'spd' && p.fullTeamSpd && aliveTeam.length >= 2) mult += p.fullTeamSpd;

    aliveTeam.forEach(mate => {
      const mp = mate.passive || {};
      if (mp.teamDefRes && (stat === 'def' || stat === 'res')) mult += mp.teamDefRes;
      if (mp.allyDefRes && mate !== unit && (stat === 'def' || stat === 'res')) mult += mp.allyDefRes;
    });

    if (isPlayerUnit && typeof MasterEngine !== 'undefined') {
      if (stat === 'def' || stat === 'res') {
        mult += MasterEngine.getResonanceDefResBonus(GameState.team);
      }
      if (stat === 'patk' || stat === 'matk') {
        mult += MasterEngine.getUndertakerLowHpAtkBonus(unit, GameState.team);
        if (typeof MasterEngine.getParagonAtkBonus === 'function') {
          mult += MasterEngine.getParagonAtkBonus();
        }
      }
      if (stat === 'spd') {
        mult += MasterEngine.getEarlySpdBonus(this.state.turn, GameState.team);
      }
    }

    if (isPlayerUnit && (stat === 'patk' || stat === 'matk') && typeof MetaEngine !== 'undefined') {
      mult += MetaEngine.getAtkBonus();
    }

    if (this.hasYantra(unit, 'suaphan') && (stat === 'patk' || stat === 'matk')) mult += 0.15;
    if (this.hasYantra(unit, 'narai') && unit.hp < unit.maxHp * 0.4) {
      if (stat === 'patk' || stat === 'matk' || stat === 'def' || stat === 'res') mult += 0.25;
    }

    return Math.max(8, Math.round(val * Math.max(0.35, mult)));
  },

  // ------------------------------------------
  // พรีวิวดาเมจ / พรีวิวฮีลบนปุ่มสกิล (ไม่รวมสุ่มคริ/หลบ)
  // ------------------------------------------
  calcHealAmount(healer, target, targetSide, pct, isOverdrive = false, spreadMult = 1.0) {
    if (!target || target.hp <= 0) return 0;
    if (this.hasStatus(target, 'curse')) return 0;

    let mult = spreadMult;
    const weakenedByDomain = this.state.domain === 'เขตพัทธสีมา' &&
      (target.tribes || [target.tribe]).some(t => t === 'ภูติพราย' || t === 'ไสย');
    if (weakenedByDomain) mult *= 0.50;

    if (healer && healer.passive && healer.passive.healBoost) mult *= (1 + healer.passive.healBoost);
    if ((targetSide === 'player' || targetSide === 'bench') && typeof MasterEngine !== 'undefined') {
      const masterHeal = MasterEngine.getHealBonus();
      if (masterHeal > 0) mult *= (1 + masterHeal);
    }
    if (isOverdrive) mult *= OVERDRIVE_BONUS;
    if (targetSide === 'enemy') mult *= 0.60;

    const sd = this.getSuddenDeathInfo();
    if (sd.active) mult *= sd.healMult;

    return Math.max(1, Math.round(target.maxHp * pct * mult));
  },

  estimateSkillPreview(actor, skill) {
    if (!actor || !skill) return null;
    const isAttack = skill.cat === 'phys' || skill.cat === 'mag' || skill.cat === 'atk';
    const isHeal = skill.cat === 'heal';
    const isOverdrive = (actor.taba >= 100) && !!this.state.overdriveArmed && (isAttack || isHeal);

    if (isAttack) {
      const aliveEnemies = this.state.enemies.filter(e => e && e.hp > 0);
      if (aliveEnemies.length === 0) return null;

      if (skill.target === 'allEnemies') {
        const spreadMult = aliveEnemies.length >= 3 ? 0.78 : (aliveEnemies.length === 2 ? 0.90 : 1.0);
        let sum = 0;
        let anyGuaranteedCrit = false;
        aliveEnemies.forEach(en => {
          const res = this.calcDamage(actor, en, skill, GameState.team, this.state.enemies, isOverdrive, spreadMult, true);
          sum += res.dmg;
          if (res.isCrit) anyGuaranteedCrit = true;
        });
        const avg = Math.round(sum / aliveEnemies.length);
        const { enemy: effTarget } = this.getEffectiveSingleTargetEnemy();
        const mult = effTarget ? getTribeMultiplier(skill.tribe || actor.tribe, effTarget.tribes || [effTarget.tribe]) : 1;
        return {
          type: 'dmg',
          text: `~${avg}/ตัว`,
          isOverdrive,
          guaranteedCrit: anyGuaranteedCrit,
          mult
        };
      }

      const { enemy: target } = this.getEffectiveSingleTargetEnemy();
      if (!target) return null;
      const res = this.calcDamage(actor, target, skill, GameState.team, this.state.enemies, isOverdrive, 1.0, true);
      return {
        type: 'dmg',
        text: `~${res.dmg}`,
        isOverdrive,
        guaranteedCrit: res.isCrit,
        mult: res.mult
      };
    }

    if (isHeal) {
      const aliveAllies = GameState.team.filter(a => a && a.hp > 0);
      if (aliveAllies.length === 0) return null;
      const pct = skill.power || 0.3;

      if (skill.target === 'allies') {
        const spread = aliveAllies.length >= 3 ? 0.85 : (aliveAllies.length === 2 ? 0.95 : 1.0);
        const sum = aliveAllies.reduce((acc, a) => acc + this.calcHealAmount(actor, a, 'player', pct, isOverdrive, spread), 0);
        const avg = Math.round(sum / aliveAllies.length);
        return { type: 'heal', text: `+~${avg}/ตัว`, isOverdrive };
      }

      const target = skill.target === 'self'
        ? actor
        : [...aliveAllies].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      const amt = this.calcHealAmount(actor, target, 'player', pct, isOverdrive, 1.0);
      return { type: 'heal', text: `+~${amt}`, isOverdrive };
    }

    return null;
  },

  // ------------------------------------------
  // อาคมบัญชาของผู้ใช้เร้นภพ (Command Skill — ไม่เสียเทิร์น! ปลุกพลังที่ขั้น 4A/4B + ปฐมอาคม 5A)
  // ------------------------------------------
  useCommandSkill() {
    if (!this.state.active || this.state.isBusy || typeof MasterEngine === 'undefined') return;
    if (this.state.commandCd > 0) {
      return showToast(`อาคมบัญชาติดคูลดาวน์อีก ${this.state.commandCd} รอบครับ`, 'warn');
    }

    const m = MasterEngine.getMaster();
    if (m.command && m.command.needsTarget === 'allyOrDead') {
      this.openCommandTargetModal(m);
      return;
    }

    this.executeCommandSkill(null);
  },

  openCommandTargetModal(master) {
    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-amber-400/70 rounded-2xl max-w-md w-full p-5 shadow-2xl">
          <h3 class="text-lg font-bold text-amber-300 mb-1">${master.command.icon} ${master.command.name}</h3>
          <p class="text-xs text-slate-300 mb-3">${master.command.desc} — เลือกเป้าหมายในสนาม (ไม่เสียเทิร์น):</p>
          <div class="space-y-2 mb-4">
            ${GameState.team.map((sp, i) => `
              <button onclick="UI.closeModal(); BattleEngine.executeCommandSkill(${i});"
                class="w-full text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 ${
                  sp.hp <= 0
                    ? 'bg-rose-950/75 hover:bg-rose-900/80 border-rose-500/80'
                    : 'bg-slate-800 hover:bg-amber-950/60 border-slate-700 hover:border-amber-400'
                }">
                <div>
                  <div class="font-bold text-sm ${sp.hp <= 0 ? 'text-rose-200' : 'text-amber-200'}">
                    ${sp.icon} ${sp.name} ${sp.hp <= 0 ? '💀 (ชุบชีวิต)' : ''}
                  </div>
                  <div class="text-xs mt-0.5 ${sp.hp <= 0 ? 'text-rose-300 font-bold' : 'text-slate-400'}">HP ${sp.hp}/${sp.maxHp} • ตบะ ${sp.taba || 0}%</div>
                </div>
                <span class="text-xs font-bold text-amber-300">เลือก →</span>
              </button>
            `).join('')}
          </div>
          <button onclick="UI.closeModal()" class="w-full py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-semibold">ยกเลิก</button>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  executeCommandSkill(targetAllyIdx = null) {
    if (!this.state.active || typeof MasterEngine === 'undefined') return;
    const m = MasterEngine.getMaster();
    const aliveTeam = GameState.team.filter(u => u && u.hp > 0);
    const aliveEnemies = this.state.enemies.filter(e => e && e.hp > 0);
    const sd = this.getSuddenDeathInfo();

    const hasCmdA = typeof MasterEngine.hasCommandBranch === 'function'
      ? MasterEngine.hasCommandBranch('A')
      : MasterEngine.hasBranch('3A');
    const hasCmdB = typeof MasterEngine.hasCommandBranch === 'function'
      ? MasterEngine.hasCommandBranch('B')
      : MasterEngine.hasBranch('3B');

    this.state.isBusy = true;
    this.state.commandCd = MasterEngine.getCommandCooldownMax();
    this.state.banner = { text: `${m.icon} อาคมบัญชา: "${m.command.name}"! (ไม่เสียเทิร์น)`, tone: 'amber' };
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('overdrive');
    if (typeof UI !== 'undefined') UI.renderBattleScreen();

    setTimeout(() => {
      if (!this.state.active) return;

      if (m.id === 'white_mage') {
        aliveTeam.forEach(u => {
          const idx = GameState.team.indexOf(u);
          u.debuffs = [];
          u.statuses = [];
          this.applyHeal(null, u, 'player', idx, 0.15, this.state.enemies);
          if (hasCmdA) {
            u.buffs.push({ stat: 'immuneDebuff', val: 1, turns: 2 });
          }
          if (hasCmdB) {
            const shAmt = Math.max(1, Math.round(u.maxHp * 0.12 * sd.healMult));
            u.shield = (u.shield || 0) + shAmt;
          }
          if (MasterEngine.hasBranch('5A')) {
            this.addTaba(u, 15);
          }
          this.spawnFloatFx('player', idx, MasterEngine.hasBranch('5A') ? '🙏 ชำระล้าง +15%ตบะ!' : '🙏 ชำระล้าง!', 'text-amber-200', false);
        });
        this.log(`🙏 ${m.name} ใช้อาคมบัญชา "สวดชยันโต" ชำระล้างและฟื้นฟูทั้งทีม!${MasterEngine.hasBranch('5A') ? ' (เติมตบะ +15% ทั้งทีม)' : ''}`);
      } else if (m.id === 'undertaker') {
        const tIdx = targetAllyIdx !== null ? targetAllyIdx : this.state.activeIdx;
        const target = GameState.team[tIdx];
        if (target) {
          if (target.hp <= 0) {
            const revPct = hasCmdB ? 0.60 : 0.30;
            const revHp = Math.max(1, Math.round(target.maxHp * revPct * sd.healMult));
            target.hp = revHp;
            target.statuses = [];
            target.debuffs = [];
            this.log(`⚰️ เบิกโลงปลุกพราย! ชุบชีวิต ${target.name} (+${revHp} HP)`);
            this.spawnFloatFx('player', tIdx, `✨ ชุบ +${revHp}`, 'text-amber-300', false);
          } else {
            this.addTaba(target, 30);
            this.applyHeal(null, target, 'player', tIdx, 0.20, this.state.enemies);
            this.log(`⚰️ เบิกโลงปลุกพราย! เติมตบะ +30% และฟื้นฟู ${target.name}`);
            this.spawnFloatFx('player', tIdx, '+30% ตบะ ⚡', 'text-amber-300', false);
          }
          if (hasCmdA) {
            target.buffs.push({ stat: 'atkAll', val: 0.20, turns: 2 });
          }
        }
      } else if (m.id === 'occultist') {
        this.ensureValidTarget();
        const targets = hasCmdA
          ? aliveEnemies
          : [this.state.enemies[this.state.targetIdx] || aliveEnemies[0]];
        const extraT = MasterEngine.getDebuffExtraTurns();

        targets.forEach(en => {
          if (!en || en.hp <= 0) return;
          const idx = this.state.enemies.indexOf(en);
          this.applyDebuffStat(en, 'enemy', idx, { stat: 'defRes', val: hasCmdB ? -0.35 : -0.25, turns: 2 + extraT }, 'player');
          if (hasCmdB) {
            if (this.hasStatus(en, 'poison') || this.hasStatus(en, 'burn')) {
              const boom = Math.max(8, Math.round(en.maxHp * 0.12 * sd.dmgMult));
              en.hp = Math.max(0, en.hp - boom);
              en.statuses = en.statuses.filter(s => s.type !== 'poison' && s.type !== 'burn');
              this.log(`💥 คำสาปปิดตายระเบิดพิษ/ไฟใส่ ${en.name} -${boom} HP!`);
              this.spawnFloatFx('enemy', idx, `-${boom} 💥`, 'text-rose-300', 'crit');
            }
            if (en.hp > 0) this.applyStatus(en, 'enemy', idx, 'curse', null, this.state.enemies, null, 'player');
          } else {
            const stPick = Math.random() < 0.5 ? 'poison' : 'burn';
            this.applyStatus(en, 'enemy', idx, stPick, null, this.state.enemies, null, 'player');
          }
        });
        this.log(`🕸️ ${m.name} ใช้อาคมบัญชา "ปล่อยของต้องห้าม"!`);
      } else if (m.id === 'forest_medium') {
        aliveTeam.forEach(u => {
          const idx = GameState.team.indexOf(u);
          u.buffs.push({ stat: 'defRes', val: 0.20, turns: 2 });
          this.applyHeal(null, u, 'player', idx, 0.10, this.state.enemies);
          if (hasCmdB && u.cooldowns) {
            Object.keys(u.cooldowns).forEach(k => {
              u.cooldowns[k] = Math.max(0, u.cooldowns[k] - 1);
              if (u.cooldowns[k] === 0) delete u.cooldowns[k];
            });
          }
          this.spawnFloatFx('player', idx, '🌳 คุ้มเกล้า!', 'text-emerald-300', false);
        });
        if (hasCmdA && !this.state.domain) {
          const dur = (typeof MasterEngine.getDomainDuration === 'function') ? MasterEngine.getDomainDuration() : 3;
          this.state.domain = 'อาถรรพ์ไพรพฤกษ์';
          this.state.domainTurns = dur;
          this.log(`🌌 อัญเชิญอาณาเขต "อาถรรพ์ไพรพฤกษ์" (${dur} รอบ) อัตโนมัติ!`);
        }
        this.log(`🌳 ${m.name} ใช้อาคมบัญชา "เบิกไพรคุ้มเกล้า"!`);
      } else if (m.id === 'guardian_hunter') {
        this.ensureValidTarget();
        const target = this.state.enemies[this.state.targetIdx] || aliveEnemies[0];
        if (target && target.hp > 0) {
          const idx = this.state.enemies.indexOf(target);
          target.hunterMarked = true;
          if (hasCmdB) target.hunterMarkSeal = true;
          if (hasCmdA) {
            this.applyDebuffStat(target, 'enemy', idx, { stat: 'defRes', val: -0.25, turns: 2 }, 'player');
          }
          this.spawnFloatFx('enemy', idx, '🎯 จับตาย!', 'text-amber-300', 'shake');
          this.log(`🎯 ${m.name} เพ่งจิตจับตายใส่ ${target.name} (โจมตีครั้งถัดไปคริ 100% + เจาะเกราะ 20%)!`);
        }
      } else if (m.id === 'mystic_oracle') {
        aliveEnemies.forEach(en => {
          const idx = this.state.enemies.indexOf(en);
          en.buffs = [];
          en.tauntTurns = 0;
          if (hasCmdA) {
            this.applyDebuffStat(en, 'enemy', idx, { stat: 'spd', val: -0.20, turns: 2 }, 'player');
          }
          this.spawnFloatFx('enemy', idx, '🔔 พลิกชะตา!', 'text-cyan-300', 'shake');
        });
        aliveTeam.forEach(u => {
          const idx = GameState.team.indexOf(u);
          u.buffs.push({ stat: 'crit', val: 0.20, turns: 2 });
          if (hasCmdB) this.addTaba(u, 15);
          if (MasterEngine.hasBranch('5A') && u.cooldowns) {
            Object.keys(u.cooldowns).forEach(k => {
              u.cooldowns[k] = Math.max(0, u.cooldowns[k] - 1);
              if (u.cooldowns[k] === 0) delete u.cooldowns[k];
            });
          }
          this.spawnFloatFx('player', idx, MasterEngine.hasBranch('5A') ? '🎴 คริ+20% / CD-1!' : '🎴 คริ +20%!', 'text-amber-300', false);
        });
        this.log(`🎴 ${m.name} ใช้อาคมบัญชา "พลิกดวงชะตา" ล้างบัฟศัตรูทั้งสนามและเสริมคริทีม!${MasterEngine.hasBranch('5A') ? ' (ลด CD สกิลทีม -1 รอบ)' : ''}`);
      }

      if (typeof UI !== 'undefined') UI.renderBattleScreen();

      setTimeout(() => {
        if (!this.state.active) return;
        this.state.banner = null;
        if (this.checkBattleEnd()) return;
        this.ensureValidTarget();
        this.state.isBusy = false;
        if (typeof UI !== 'undefined') UI.renderBattleScreen();
      }, this.getDelay(900));
    }, this.getDelay(550));
  },

  // ------------------------------------------
  // ระบบลำดับเทิร์นตามค่า SPD (Turn Queue สูงสุด 6 ตัวใน 3v3)
  // ------------------------------------------
  buildTurnQueue() {
    const entries = [];
    GameState.team.forEach((u, idx) => {
      if (u && u.hp > 0) entries.push({ side: 'player', idx, spd: this.getEffectiveStat(u, 'spd', GameState.team) });
    });
    this.state.enemies.forEach((u, idx) => {
      if (u && u.hp > 0) entries.push({ side: 'enemy', idx, spd: this.getEffectiveStat(u, 'spd', this.state.enemies) });
    });

    entries.sort((a, b) => {
      if (b.spd !== a.spd) return b.spd - a.spd;
      return a.side === 'player' ? -1 : 1;
    });

    this.state.turnQueue = entries.map(({ side, idx }) => ({ side, idx }));
    this.state.queuePos = 0;
  },

  processNextTurn() {
    if (!this.state.active) return;
    if (this.checkBattleEnd()) return;
    if (this.checkAndForceSwitchIfDead()) return;

    this.state.overdriveArmed = false;

    while (this.state.queuePos < this.state.turnQueue.length) {
      const cur = this.state.turnQueue[this.state.queuePos];
      const unit = this.getUnitByRef(cur);
      if (unit && unit.hp > 0) {
        const stunSt = (unit.statuses || []).find(s => s.type === 'stun');
        if (stunSt) {
          this.state.isBusy = true;
          stunSt.turns -= 1;
          if (stunSt.turns <= 0) {
            unit.statuses = unit.statuses.filter(s => s.type !== 'stun');
            unit.stunImmuneTurns = 2;
          }
          this.state.banner = { text: `⚡ ${unit.name} ถูกสะกดนิ่ง! ข้ามเทิร์นนี้`, tone: 'amber' };
          this.log(`⚡ ${unit.name} ถูกสะกดนิ่ง! ข้ามเทิร์นนี้`);
          if (typeof UI !== 'undefined') UI.renderBattleScreen();
          this.spawnFloatFx(cur.side, cur.idx, '⚡ ข้ามเทิร์น!', 'text-amber-300', 'shake');
          this.state.queuePos += 1;
          setTimeout(() => {
            this.state.banner = null;
            this.processNextTurn();
          }, this.getDelay(1050));
          return;
        }

        const sleepSt = (unit.statuses || []).find(s => s.type === 'sleep');
        if (sleepSt) {
          this.state.isBusy = true;
          sleepSt.turns -= 1;
          if (sleepSt.turns <= 0) {
            unit.statuses = unit.statuses.filter(s => s.type !== 'sleep');
          }
          this.state.banner = { text: `👻 ${unit.name} ติดผีอำหลับใหล! ข้ามเทิร์นนี้`, tone: 'indigo' };
          this.log(`👻 ${unit.name} ติดผีอำหลับใหล! ข้ามเทิร์นนี้`);
          if (typeof UI !== 'undefined') UI.renderBattleScreen();
          this.spawnFloatFx(cur.side, cur.idx, '💤 ผีอำ!', 'text-indigo-300', false);
          this.state.queuePos += 1;
          setTimeout(() => {
            this.state.banner = null;
            this.processNextTurn();
          }, this.getDelay(1050));
          return;
        }

        if (cur.side === 'player') {
          this.state.activeIdx = cur.idx;
          this.state.banner = null;
          this.ensureValidTarget();
          this.state.isBusy = false;
          if (typeof UI !== 'undefined') UI.renderBattleScreen();
          return;
        } else {
          this.state.isBusy = true;
          this.runSingleEnemyTurn(cur.idx);
          return;
        }
      }
      this.state.queuePos += 1;
    }

    this.endRound();
  },

  advanceTurnQueue() {
    this.state.banner = null;
    this.state.overdriveArmed = false;
    this.state.queuePos += 1;
    this.processNextTurn();
  },

  // ------------------------------------------
  // แอนิเมชัน 3 จังหวะ (ปรับเวลาตาม BattleSpeed อัตโนมัติ)
  // ------------------------------------------
  triggerLungeFx(side, idx) {
    setTimeout(() => {
      const el = document.getElementById(`unit-${side}-${idx}`);
      if (!el) return;
      const cls = side === 'player' ? 'animate-lunge-right' : 'animate-lunge-left';
      el.classList.remove('animate-lunge-right', 'animate-lunge-left');
      void el.offsetWidth;
      el.classList.add(cls);
    }, 30);
  },

  spawnFloatFx(side, idx, text, colorCls = 'text-white', fxMode = false) {
    setTimeout(() => {
      const el = document.getElementById(`unit-${side}-${idx}`);
      if (!el) return;
      if (fxMode) {
        const clsMap = {
          shake: 'animate-hit-shake',
          phys:  'animate-hit-phys',
          mag:   'animate-hit-mag',
          crit:  'animate-hit-crit'
        };
        const cls = clsMap[fxMode] || 'animate-hit-shake';
        el.classList.remove('animate-hit-shake', 'animate-hit-phys', 'animate-hit-mag', 'animate-hit-crit');
        void el.offsetWidth;
        el.classList.add(cls);
      }
      const badge = document.createElement('div');
      badge.className = `absolute -top-6 left-1/2 -translate-x-1/2 z-40 font-extrabold text-sm sm:text-base whitespace-nowrap pointer-events-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.98)] animate-float-up ${colorCls}`;
      badge.textContent = text;
      el.appendChild(badge);
      setTimeout(() => badge.remove(), this.getDelay(1300));
    }, 40);
  },

  buildActionBanner(actor, skill, foes, targetIdx, actorSide) {
    const icon = actorSide === 'player' ? '⚡' : '🔻';
    const tone = actorSide === 'player' ? 'emerald' : 'rose';
    let targetText = '';

    if (skill.cat === 'domain') {
      const dur = (actorSide === 'player' && typeof MasterEngine !== 'undefined' && typeof MasterEngine.getDomainDuration === 'function')
        ? MasterEngine.getDomainDuration()
        : 3;
      return { text: `🌌 ${actor.name} กางอาณาเขต "${(skill.fx && skill.fx.domain) || skill.name}" (${dur} รอบ)!`, tone: 'indigo' };
    }
    if (skill.target === 'allEnemies') {
      targetText = actorSide === 'player' ? 'ใส่ศัตรูทั้งหมด!' : 'ใส่ทีมเราทั้งหมด!';
    } else if (skill.target === 'enemy') {
      const t = foes[targetIdx];
      if (t) targetText = `ใส่ ${t.name}!`;
    } else if (skill.target === 'allies') {
      targetText = 'ให้พรรคพวกทั้งหมด!';
    } else if (skill.target === 'self') {
      targetText = 'ให้ตนเอง!';
    }
    return { text: `${icon} ${actor.name} ใช้ท่า "${skill.name}" ${targetText}`, tone };
  },

  runPacedSkillSequence(actor, skill, allies, foes, targetIdx, actorSide) {
    const actorIdx = allies.indexOf(actor);
    this.state.isBusy = true;

    this.state.banner = this.buildActionBanner(actor, skill, foes, targetIdx, actorSide);
    if (typeof UI !== 'undefined') UI.renderBattleScreen();
    this.triggerLungeFx(actorSide, actorIdx);

    setTimeout(() => {
      if (!this.state.active) return;
      this.executeAction(actor, skill, allies, foes, targetIdx, actorSide);
      if (typeof UI !== 'undefined') UI.renderBattleScreen();

      setTimeout(() => {
        if (!this.state.active) return;
        if (this.checkBattleEnd()) return;
        this.advanceTurnQueue();
      }, this.getDelay(1150));
    }, this.getDelay(650));
  },

  runSingleEnemyTurn(enemyIdx) {
    if (!this.state.active) return;
    const enemy = this.state.enemies[enemyIdx];
    if (!enemy || enemy.hp <= 0) {
      this.advanceTurnQueue();
      return;
    }

    const alivePlayers = GameState.team.filter(p => p && p.hp > 0);
    if (alivePlayers.length === 0) {
      this.processNextTurn();
      return;
    }

    const aliveEnemies = this.state.enemies.filter(e => e && e.hp > 0);
    const anyEnemyLowHp = aliveEnemies.some(e => (e.hp / e.maxHp) < 0.75);

    let readySkills = enemy.skills.filter(sk => !(enemy.cooldowns && enemy.cooldowns[sk.id] > 0));
    if (readySkills.length === 0) readySkills = [enemy.skills[0]];

    if (!anyEnemyLowHp) {
      const nonHealSkills = readySkills.filter(sk => sk.cat !== 'heal');
      if (nonHealSkills.length > 0) readySkills = nonHealSkills;
    }

    const skill = readySkills[Math.floor(Math.random() * readySkills.length)];

    let targetPlayerIdx = GameState.team.indexOf(alivePlayers[Math.floor(Math.random() * alivePlayers.length)]);
    if (skill.target === 'enemy') {
      const taunterIdx = GameState.team.findIndex(p => p && p.hp > 0 && p.tauntTurns > 0);
      if (taunterIdx >= 0) {
        targetPlayerIdx = taunterIdx;
      } else if (Math.random() < 0.65) {
        const lowestPlayer = [...alivePlayers].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
        targetPlayerIdx = GameState.team.indexOf(lowestPlayer);
      }
    }

    this.runPacedSkillSequence(enemy, skill, this.state.enemies, GameState.team, targetPlayerIdx, 'enemy');
  },

  // ------------------------------------------
  // ระบบแปะสถานะผิดปกติ
  // ------------------------------------------
  applyStatus(target, targetSide, targetIdx, type, customTurns = null, allies = null, ccTracker = null, sourceSide = null) {
    if (!target || target.hp <= 0 || !STATUS_DB[type]) return false;
    const info = STATUS_DB[type];
    const p = target.passive || {};

    if (ccTracker && (type === 'stun' || type === 'sleep') && ccTracker.count >= 2) {
      return false;
    }

    if (this.hasBuff(target, 'immuneDebuff')) {
      this.spawnFloatFx(targetSide, targetIdx, '🛡️ ต้านสถานะ!', 'text-amber-300', false);
      return false;
    }
    if (Array.isArray(p.immune) && p.immune.includes(type)) {
      this.log(`🛡️ ${target.name} ป้องกันสถานะ${info.name}ได้จาก Passive!`);
      this.spawnFloatFx(targetSide, targetIdx, `🛡️ กัน${info.name}`, 'text-cyan-300', false);
      return false;
    }
    if (type === 'stun' && target.stunImmuneTurns > 0) {
      this.log(`🛡️ ${target.name} ยังมีเกราะกันสะกดนิ่งซ้ำ!`);
      return false;
    }

    let resist = p.debuffResist || 0;
    const teamList = allies || (targetSide === 'player' ? GameState.team : this.state.enemies);
    teamList.forEach(m => {
      if (m && m.hp > 0 && m !== target && m.passive && m.passive.allyStatusResist) {
        resist += m.passive.allyStatusResist;
      }
    });
    if (this.hasYantra(target, 'mahaud')) resist += 0.35;
    if (targetSide === 'player' && typeof MasterEngine !== 'undefined') {
      resist += MasterEngine.getStatusResistBonus();
    }
    if (resist > 0 && Math.random() < Math.min(0.85, resist)) {
      this.log(`🧿 ${target.name} ต้านทานสถานะ${info.name}ได้!`);
      this.spawnFloatFx(targetSide, targetIdx, '🛡️ ต้านทาน!', 'text-amber-300', false);
      return false;
    }

    if (type === 'stun') {
      if (this.hasStatus(target, 'stun')) return false;
      target.statuses.push({ type: 'stun', turns: 1 });
    } else {
      const hasPrimary = (target.statuses || []).some(s => s.type !== 'stun');
      if (hasPrimary) {
        this.log(`ℹ️ ${target.name} ติดสถานะหลักอยู่แล้ว จึงไม่ติด${info.name}ซ้ำ`);
        return false;
      }
      let dur = customTurns || (type === 'sleep' ? (Math.random() < 0.5 ? 1 : 2) : info.turns);
      const isPlayerSource = sourceSide === 'player' || (sourceSide === null && targetSide === 'enemy');
      if (isPlayerSource && type !== 'sleep' && typeof MasterEngine !== 'undefined') {
        dur += MasterEngine.getDebuffExtraTurns();
      }
      target.statuses.push({ type, turns: dur });
    }

    if (ccTracker && (type === 'stun' || type === 'sleep')) ccTracker.count += 1;
    this.log(`${info.icon} ${target.name} ติดสถานะ "${info.name}"!`);
    this.spawnFloatFx(targetSide, targetIdx, `${info.icon} ${info.name}!`, 'text-purple-200', 'shake');
    return true;
  },

  applyDebuffStat(target, targetSide, targetIdx, debuffObj, sourceSide = null) {
    if (!target || target.hp <= 0 || !debuffObj) return false;
    const p = target.passive || {};

    if (debuffObj.stat === 'spd' && p.immuneSpdDown) {
      this.log(`🌊 ${target.name} ป้องกันการลด SPD ได้!`);
      return false;
    }
    if (this.hasBuff(target, 'immuneDebuff')) {
      this.spawnFloatFx(targetSide, targetIdx, '🛡️ กันดีบัพ!', 'text-amber-300', false);
      return false;
    }
    let resist = p.debuffResist || 0;
    if (this.hasYantra(target, 'mahaud')) resist += 0.35;
    if (resist > 0 && Math.random() < Math.min(0.85, resist)) {
      this.spawnFloatFx(targetSide, targetIdx, '🛡️ ต้านดีบัพ!', 'text-amber-300', false);
      return false;
    }

    let turns = debuffObj.turns || 2;
    const isPlayerSource = sourceSide === 'player' || (sourceSide === null && targetSide === 'enemy');
    if (isPlayerSource && typeof MasterEngine !== 'undefined') {
      turns += MasterEngine.getDebuffExtraTurns();
    }

    target.debuffs.push({ stat: debuffObj.stat, val: debuffObj.val, turns });
    return true;
  },

  // ------------------------------------------
  // สูตรคำนวณความเสียหาย (Ratio + บารมีขั้น 3–5 + อาถรรพ์ปะทุรอบ 7+ + โหมด Preview)
  // ------------------------------------------
  calcDamage(attacker, defender, skill, allies, foes, isOverdrive = false, spreadMult = 1.0, isPreview = false) {
    const moveTribe = skill.tribe || attacker.tribe;
    const mult = getTribeMultiplier(moveTribe, defender.tribes || [defender.tribe]);
    const isPlayerAttacker = GameState.team.includes(attacker);

    const defP = defender.passive || {};
    if (!isPreview && defP.dodge && Math.random() < defP.dodge) {
      return { dmg: 0, isCrit: false, mult, dodged: true, isStab: false, usedHunterMark: false };
    }

    const isMag = skill.cat === 'mag';
    const fx = skill.fx || {};
    const atkP = attacker.passive || {};

    let atkStat = this.getEffectiveStat(attacker, isMag ? 'matk' : 'patk', allies);
    let defStat = this.getEffectiveStat(defender, isMag ? 'res' : 'def', foes);

    if (fx.scaleStat) {
      const extra = this.getEffectiveStat(attacker, fx.scaleStat, allies);
      atkStat = Math.round(atkStat * 0.65 + extra * 0.55);
    }

    const usedHunterMark = isPlayerAttacker && !!defender.hunterMarked;

    let pierce = fx.pierce || 0;
    if (!isMag && skill.target === 'enemy' && atkP.singlePhysPierce) pierce += atkP.singlePhysPierce;
    if (isOverdrive) pierce += 0.15;
    if (usedHunterMark) pierce += 0.20;
    if (isPlayerAttacker && skill.target === 'enemy' && typeof MasterEngine !== 'undefined') {
      pierce += MasterEngine.getSingleTargetPierce();
    }
    defStat = Math.round(defStat * Math.max(0.20, 1 - pierce));

    const rawAtk = atkStat * (skill.power || 1.0);
    const mitigation = 100 / (100 + defStat * 0.75);
    let dmg = Math.max(8, Math.round(rawAtk * mitigation));
    dmg = Math.round(dmg * spreadMult);

    const isStab = Array.isArray(attacker.tribes) && attacker.tribes.includes(moveTribe);
    if (isStab) dmg = Math.round(dmg * STAB_BONUS);
    if (isOverdrive) dmg = Math.round(dmg * OVERDRIVE_BONUS);

    dmg = Math.round(dmg * mult);
    if (mult >= 2.0 && this.hasYantra(defender, 'praethat')) {
      dmg = Math.round(dmg * 0.7);
    }

    if (isPlayerAttacker && typeof MasterEngine !== 'undefined') {
      if (mult >= 2.0) {
        const seBonus = MasterEngine.getSuperEffectiveBonus(GameState.team);
        if (seBonus > 0) dmg = Math.round(dmg * (1 + seBonus));
      }
      if (this.isDebuffed(defender)) {
        const occBonus = MasterEngine.getOccultistDebuffedDmgBonus(GameState.team);
        if (occBonus > 0) dmg = Math.round(dmg * (1 + occBonus));
      }
      if (usedHunterMark && typeof MasterEngine.getHunterMarkBonusDmg === 'function') {
        const hmBonus = MasterEngine.getHunterMarkBonusDmg();
        if (hmBonus > 0) dmg = Math.round(dmg * (1 + hmBonus));
      }
    }

    if (fx.scaleTaba) dmg = Math.round(dmg * (1 + ((attacker.taba || 0) / 100) * fx.scaleTaba));
    if (fx.scaleMissingHp) dmg = Math.round(dmg * (1 + (1 - attacker.hp / attacker.maxHp) * fx.scaleMissingHp));
    if (fx.condStatus && this.hasStatus(defender, fx.condStatus)) dmg = Math.round(dmg * (1 + (fx.condBonus || 0.3)));
    if (fx.condDebuffed && this.isDebuffed(defender)) dmg = Math.round(dmg * (1 + fx.condDebuffed));
    if (fx.condSpdDown && (defender.debuffs || []).some(d => d.stat === 'spd')) dmg = Math.round(dmg * (1 + fx.condSpdDown));
    if (fx.condFullTeam && allies.filter(a => a && a.hp > 0).length >= 2) dmg = Math.round(dmg * (1 + fx.condFullTeam));
    if (fx.lowHpTarget && (defender.hp / defender.maxHp) < fx.lowHpTarget) dmg = Math.round(dmg * (1 + (fx.lowHpBonus || 0.3)));

    if (atkP.lowHpTarget && (defender.hp / defender.maxHp) < atkP.lowHpTarget) dmg = Math.round(dmg * (1 + atkP.lowHpBonus));
    if (!isMag && atkP.physLowHpTarget && (defender.hp / defender.maxHp) < atkP.physLowHpTarget) dmg = Math.round(dmg * (1 + atkP.physLowHpBonus));
    if (atkP.dmgVsTribe && (defender.tribes || []).some(t => atkP.dmgVsTribe.includes(t))) dmg = Math.round(dmg * (1 + atkP.dmgVsTribeVal));
    if (atkP.aoeMagBoost && isMag && skill.target === 'allEnemies') dmg = Math.round(dmg * (1 + atkP.aoeMagBoost));
    if (atkP.dmgVsDebuffed && this.isDebuffed(defender)) dmg = Math.round(dmg * (1 + atkP.dmgVsDebuffed));
    if (atkP.magVsDebuffed && isMag && this.isDebuffed(defender)) dmg = Math.round(dmg * (1 + atkP.magVsDebuffed));

    if (skill.target === 'enemy' && this.hasYantra(attacker, 'krating')) dmg = Math.round(dmg * 1.18);

    const dom = this.state.domain;
    const domExtra = (isPlayerAttacker && typeof MasterEngine !== 'undefined') ? MasterEngine.getDomainBonus(GameState.team) : 0;
    if (dom === 'เขตพัทธสีมา' && moveTribe === 'วิสุทธิ์') dmg = Math.round(dmg * (1.30 + domExtra));
    if (dom === 'ป่าช้าคืนเดือนดับ' && (moveTribe === 'ภูติพราย' || moveTribe === 'ไสย')) dmg = Math.round(dmg * (1.25 + domExtra));
    if (dom === 'อาถรรพ์ไพรพฤกษ์' && (moveTribe === 'พนไพร' || moveTribe === 'เดรัจฉาน')) dmg = Math.round(dmg * (1.25 + domExtra));
    if (dom === 'หมอกมายา' && skill.target === 'allEnemies') dmg = Math.round(dmg * (1.30 + domExtra));

    if (this.hasStatus(attacker, 'fear')) dmg = Math.round(dmg * 0.75);

    let critChance = 0.10 + (fx.critBonus || 0) + (atkP.critBonus || 0);
    if (atkP.earlyCrit && this.state.turn <= (atkP.earlyTurns || 2)) critChance += atkP.earlyCrit;
    if (atkP.fullTeamCrit && allies.filter(a => a && a.hp > 0).length >= 2) critChance += atkP.fullTeamCrit;
    allies.forEach(a => { if (a && a.hp > 0 && a.passive && a.passive.teamCrit) critChance += a.passive.teamCrit; });
    (attacker.buffs || []).forEach(b => { if (b.stat === 'crit') critChance += b.val; });
    if (isPlayerAttacker && typeof MasterEngine !== 'undefined') critChance += MasterEngine.getTeamCritBonus();
    if (dom === 'มิติไพ่ชะตา') critChance += (0.20 + domExtra);
    if (this.hasYantra(attacker, 'sueakhrong')) critChance += 0.20;

    const isCrit = !!fx.guaranteedCrit || usedHunterMark || (!isPreview && Math.random() < Math.min(0.95, critChance));
    if (isCrit) {
      let critMult = this.hasYantra(attacker, 'sueakhrong') ? 1.75 : 1.50;
      if (isPlayerAttacker && typeof MasterEngine !== 'undefined' && typeof MasterEngine.getCritDamageBonus === 'function') {
        critMult += MasterEngine.getCritDamageBonus();
      }
      dmg = Math.round(dmg * critMult);
    }

    if (defP.allRed) dmg = Math.round(dmg * (1 - defP.allRed));
    if (!isMag && defP.physRed) dmg = Math.round(dmg * (1 - defP.physRed));
    if (skill.target === 'enemy' && defP.singleRed) dmg = Math.round(dmg * (1 - defP.singleRed));
    if (skill.target === 'allEnemies' && defP.aoeRed) dmg = Math.round(dmg * (1 - defP.aoeRed));
    if (this.hasYantra(defender, 'kongkrapan')) dmg = Math.round(dmg * 0.85);

    const sd = this.getSuddenDeathInfo();
    if (sd.active) {
      dmg = Math.round(dmg * sd.dmgMult);
    }

    return { dmg: Math.max(5, dmg), isCrit, mult, dodged: false, isStab, usedHunterMark };
  },

  applyHeal(healer, target, targetSide, targetIdx, pct, foes = null, isOverdrive = false, spreadMult = 1.0) {
    if (!target || target.hp <= 0) return 0;

    if (this.hasStatus(target, 'curse')) {
      this.log(`🚫 ${target.name} ติดคำสาป ไม่สามารถฟื้นฟู HP ได้!`);
      this.spawnFloatFx(targetSide, targetIdx, '🚫 ห้ามฟื้นฟู', 'text-rose-300', false);
      return 0;
    }

    const weakenedByDomain = this.state.domain === 'เขตพัทธสีมา' &&
      (target.tribes || [target.tribe]).some(t => t === 'ภูติพราย' || t === 'ไสย');

    const amt = this.calcHealAmount(healer, target, targetSide, pct, isOverdrive, spreadMult);
    target.hp = Math.min(target.maxHp, target.hp + amt);
    if (targetSide === 'player' || targetSide === 'enemy') {
      this.spawnFloatFx(
        targetSide,
        targetIdx,
        weakenedByDomain ? `+${amt} 💚 (-50%)` : `+${amt} 💚`,
        weakenedByDomain ? 'text-amber-200' : 'text-emerald-300',
        false
      );
    }

    if (healer && healer.passive && healer.passive.healDrainTaba && foes) {
      foes.forEach(f => {
        if (f && f.hp > 0) f.taba = Math.max(0, (f.taba || 0) - healer.passive.healDrainTaba);
      });
    }
    return amt;
  },

  addTaba(unit, amount) {
    if (!unit || unit.hp <= 0) return;
    const mult = (unit.passive && unit.passive.tabaMult) ? unit.passive.tabaMult : 1.0;
    unit.taba = Math.min(100, (unit.taba || 0) + Math.round(amount * mult));
  },

  // ------------------------------------------
  // ผู้เล่นกดใช้สกิล
  // ------------------------------------------
  useSkill(skillIdx) {
    if (!this.state.active || this.state.isBusy) return;
    const actor = GameState.team[this.state.activeIdx];
    if (!actor || actor.hp <= 0) return;

    const skill = actor.skills[skillIdx];
    if (!skill) return;

    const cdLeft = (actor.cooldowns && actor.cooldowns[skill.id]) || 0;
    if (cdLeft > 0) {
      return showToast(`ท่า "${skill.name}" ติดคูลดาวน์อีก ${cdLeft} รอบครับ`, 'warn');
    }

    this.ensureValidTarget();
    let finalTargetIdx = this.state.targetIdx;
    if (skill.target === 'enemy') {
      const taunterIdx = this.state.enemies.findIndex(e => e && e.hp > 0 && e.tauntTurns > 0);
      if (taunterIdx >= 0 && taunterIdx !== finalTargetIdx) {
        finalTargetIdx = taunterIdx;
        this.state.targetIdx = taunterIdx;
        this.log(`🛡️ ถูกยั่วยุ! บังคับโจมตีใส่ ${this.state.enemies[taunterIdx].name}`);
      }
    }

    this.runPacedSkillSequence(actor, skill, GameState.team, this.state.enemies, finalTargetIdx, 'player');
  },

  // ------------------------------------------
  // ประมวลผลการใช้สกิลทุกประเภท (รวมเอฟเฟกต์คัมภีร์อาคมลับ & บารมี 5 ขั้น)
  // ------------------------------------------
  executeAction(actor, skill, allies, foes, targetIdx, actorSide) {
    const foeSide = actorSide === 'player' ? 'enemy' : 'player';
    const actorIdx = allies.indexOf(actor);
    const aliveFoes = foes.filter(f => f && f.hp > 0);
    const aliveAllies = allies.filter(a => a && a.hp > 0);
    const fx = skill.fx || {};
    const sd = this.getSuddenDeathInfo();

    // ล็อกคูลดาวน์ท่ากางอาณาเขตอย่างน้อย 4 รอบ
    const effectiveCd = (skill.cat === 'domain') ? Math.max(4, skill.cd || 0) : (skill.cd || 0);
    if (effectiveCd > 0) {
      if (!actor.cooldowns) actor.cooldowns = {};
      actor.cooldowns[skill.id] = effectiveCd + 1;
    }

    const isAttackSkill = (skill.cat === 'phys' || skill.cat === 'mag' || skill.cat === 'atk');
    const armedNow = (actorSide === 'player') ? !!this.state.overdriveArmed : true;
    const isOverdrive = (actor.taba >= 100) && armedNow && (isAttackSkill || skill.cat === 'heal');
    if (actorSide === 'player') this.state.overdriveArmed = false;

    if (isOverdrive) {
      this.log(`🔥 ${actor.name} ปลดปล่อย "อาคมปลุกเสก" (พลัง +35% เจาะเกราะ +15%)!`);
      this.spawnFloatFx(actorSide, actorIdx, '🔥 อาคมปลุกเสก!', 'text-amber-300', false);
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('overdrive');
    }

    const tabaSnapshot = actor.taba || 0;

    if (skill.cat === 'domain' && (fx.domain || skill.domain)) {
      const domDur = (actorSide === 'player' && typeof MasterEngine !== 'undefined' && typeof MasterEngine.getDomainDuration === 'function')
        ? MasterEngine.getDomainDuration()
        : 3;
      this.state.domain = fx.domain || skill.domain;
      this.state.domainTurns = domDur;
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');
      this.log(`🌌 ${actor.name} กางอาณาเขต "${this.state.domain}" (คงอยู่ ${domDur} รอบ • CD 4 รอบ)!`);
      this.addTaba(actor, 12);
      return;
    }

    if (skill.cat === 'heal') {
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('heal');
      let targets = [];
      if (skill.target === 'allies') targets = aliveAllies;
      else if (skill.target === 'self') targets = [actor];
      else {
        const sorted = [...aliveAllies].sort((a, b) => {
          if (fx.cleanse) {
            const aBad = this.isDebuffed(a) ? 0 : 1;
            const bBad = this.isDebuffed(b) ? 0 : 1;
            if (aBad !== bBad) return aBad - bBad;
          }
          return (a.hp / a.maxHp) - (b.hp / b.maxHp);
        });
        targets = [sorted[0]];
      }

      const healSpread = (skill.target === 'allies')
        ? (targets.length >= 3 ? 0.85 : (targets.length === 2 ? 0.95 : 1.0))
        : 1.0;

      targets.forEach(t => {
        if (!t) return;
        const tIdx = allies.indexOf(t);
        if (fx.cleanse || fx.selfCleanse) {
          t.debuffs = [];
          t.statuses = [];
          this.spawnFloatFx(actorSide, tIdx, '✨ ล้างสถานะ', 'text-cyan-200', false);
        }
        const healed = this.applyHeal(actor, t, actorSide, tIdx, skill.power || 0.3, foes, isOverdrive, healSpread);
        if (healed > 0) this.log(`💚 ${actor.name} ใช้ "${skill.name}" ฟื้นฟู ${t.name} +${healed} HP`);
        if (fx.buff) t.buffs.push({ ...fx.buff });
        if (fx.teamTaba) this.addTaba(t, fx.teamTaba);
      });

      if (fx.randEnemyStatus && aliveFoes.length > 0 && Math.random() < (fx.randChance || 0.35)) {
        const rf = aliveFoes[Math.floor(Math.random() * aliveFoes.length)];
        this.applyStatus(rf, foeSide, foes.indexOf(rf), fx.randEnemyStatus, null, foes, null, actorSide);
      }

      if (isOverdrive) actor.taba = 0;
      else this.addTaba(actor, 12);
      return;
    }

    if (skill.cat === 'buff') {
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');
      let targets = [];
      if (skill.target === 'allies') targets = aliveAllies;
      else if (skill.target === 'self') targets = [actor];
      else {
        const partner = aliveAllies.find(a => a !== actor);
        targets = [partner || actor];
      }

      if (fx.selfHpCost && actor.hp > 1) {
        const cost = Math.max(1, Math.round(actor.maxHp * fx.selfHpCost));
        actor.hp = Math.max(1, actor.hp - cost);
        this.spawnFloatFx(actorSide, actorIdx, `-${cost} HP 🩸`, 'text-rose-400', false);
      }

      targets.forEach(t => {
        const tIdx = allies.indexOf(t);
        if (fx.selfCleanse || fx.cleanse) {
          t.debuffs = [];
          t.statuses = [];
        }
        if (fx.buff) t.buffs.push({ ...fx.buff });
        if (fx.buff2) t.buffs.push({ ...fx.buff2 });
        if (fx.buff3) t.buffs.push({ ...fx.buff3 });

        if (fx.selfShield && t === actor) {
          const sh = Math.max(1, Math.round(t.maxHp * fx.selfShield * sd.healMult));
          t.shield = (t.shield || 0) + sh;
        }
        if (fx.teamShield) {
          const sh = Math.max(1, Math.round(t.maxHp * fx.teamShield * sd.healMult));
          t.shield = (t.shield || 0) + sh;
        }
        if (fx.teamReduceCd && t.cooldowns) {
          Object.keys(t.cooldowns).forEach(k => {
            if (t === actor && k === skill.id) return;
            t.cooldowns[k] = Math.max(0, t.cooldowns[k] - fx.teamReduceCd);
            if (t.cooldowns[k] === 0) delete t.cooldowns[k];
          });
        }

        if (fx.taunt) {
          t.tauntTurns = fx.taunt;
          this.spawnFloatFx(actorSide, tIdx, '🛡️ ยั่วยุ!', 'text-amber-300', false);
        } else if (fx.teamShield) {
          this.spawnFloatFx(actorSide, tIdx, '🛡️ ม่านโล่!', 'text-cyan-300', false);
        } else if (fx.setFullTaba && t === actor) {
          this.spawnFloatFx(actorSide, tIdx, '🔥 ตบะ 100%!', 'text-amber-300', false);
        } else {
          this.spawnFloatFx(actorSide, tIdx, '🛡️ เสริมพลัง!', 'text-sky-300', false);
        }
      });

      if (fx.selfDebuff) actor.debuffs.push({ ...fx.selfDebuff });
      this.log(`🛡️ ${actor.name} ใช้ "${skill.name}"!`);

      if (fx.setFullTaba) {
        actor.taba = 100;
        this.log(`🔥 ${actor.name} ปลุกเกจตบะเต็ม 100% ทันที!`);
      } else {
        this.addTaba(actor, 12);
      }
      return;
    }

    if (skill.cat === 'debuff') {
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('debuff');
      const targets = skill.target === 'allEnemies'
        ? aliveFoes
        : [foes[targetIdx] && foes[targetIdx].hp > 0 ? foes[targetIdx] : aliveFoes[0]];
      const ccTracker = { count: 0 };

      targets.forEach(t => {
        if (!t) return;
        const tIdx = foes.indexOf(t);
        if (fx.dispel) {
          t.buffs = [];
          t.tauntTurns = 0;
          this.log(`🔔 ${actor.name} ล้างบัฟทั้งหมดของ ${t.name}!`);
          this.spawnFloatFx(foeSide, tIdx, '🔔 ล้างบัฟ!', 'text-amber-300', 'shake');
        }
        if (fx.debuff) {
          const ok = this.applyDebuffStat(t, foeSide, tIdx, fx.debuff, actorSide);
          if (ok) this.spawnFloatFx(foeSide, tIdx, '🕸️ ดีบัพ!', 'text-purple-300', 'shake');
        }
        if (fx.debuff2) this.applyDebuffStat(t, foeSide, tIdx, fx.debuff2, actorSide);
        if (fx.status && Math.random() < (fx.chance || 1.0)) {
          this.applyStatus(t, foeSide, tIdx, fx.status, fx.statusTurns || null, foes, ccTracker, actorSide);
        }
      });

      this.log(`🕸️ ${actor.name} ใช้ "${skill.name}"!`);
      this.addTaba(actor, 14);
      return;
    }

    const targets = skill.target === 'allEnemies'
      ? aliveFoes
      : [foes[targetIdx] && foes[targetIdx].hp > 0 ? foes[targetIdx] : aliveFoes[0]];

    const spreadMult = (skill.target === 'allEnemies')
      ? (targets.length >= 3 ? 0.78 : (targets.length === 2 ? 0.90 : 1.0))
      : 1.0;

    let hitCount = 0;
    let totalDmgDealt = 0;
    let totalDrainedTaba = 0;
    let anyCrit = false;
    const isMag = skill.cat === 'mag';
    const ccTracker = { count: 0 };

    actor.taba = tabaSnapshot;

    targets.forEach(t => {
      if (!t || t.hp <= 0) return;
      const tIdx = foes.indexOf(t);
      const { dmg, isCrit, mult, dodged, isStab, usedHunterMark } = this.calcDamage(actor, t, skill, allies, foes, isOverdrive, spreadMult, false);

      if (dodged) {
        if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('dodge');
        this.log(`💨 ${t.name} หลบหลีก "${skill.name}" ของ ${actor.name} ได้!`);
        this.spawnFloatFx(foeSide, tIdx, '💨 หลบได้!', 'text-cyan-300', false);
        return;
      }

      if (usedHunterMark) {
        t.hunterMarked = false;
        t.hunterMarkSeal = false;
      }

      hitCount += 1;
      if (isCrit) anyCrit = true;

      if (!isOverdrive && typeof AudioEngine !== 'undefined') {
        AudioEngine.playSfx(isCrit || mult >= 2.0 ? 'crit' : 'hit');
      }

      if (fx.breakShield && t.shield && t.shield > 0) {
        t.shield = 0;
        this.log(`🔨 ${actor.name} ทะลวงเกราะของ ${t.name} แตกกระจาย!`);
      }

      let remDmg = dmg;
      if (t.shield && t.shield > 0) {
        const absorbed = Math.min(t.shield, remDmg);
        t.shield -= absorbed;
        remDmg -= absorbed;
      }

      const wasAlive = t.hp > 0;
      t.hp = Math.max(0, t.hp - remDmg);
      totalDmgDealt += remDmg;

      if (fx.drainTaba && fx.drainTaba > 0) {
        const stolen = Math.min(t.taba || 0, fx.drainTaba);
        if (stolen > 0) {
          t.taba = Math.max(0, (t.taba || 0) - stolen);
          totalDrainedTaba += stolen;
        }
      }

      if (t.hp > 0 && this.hasStatus(t, 'sleep')) {
        t.statuses = t.statuses.filter(s => s.type !== 'sleep');
        this.log(`😳 ${t.name} ตื่นจากผีอำเพราะถูกโจมตี!`);
      }

      if (t.passive && t.passive.weakToSacred && (skill.tribe === 'วิสุทธิ์')) {
        t.noLifestealTurns = 2;
        this.log(`✨ แสงวิสุทธิ์สะกดพลังดูดเลือดของ ${t.name}!`);
      }

      let tag = '';
      let fxText = `-${dmg}`;
      let fxColor = isMag ? 'text-violet-200' : 'text-white';
      let fxMode = isCrit || mult >= 2.0 ? 'crit' : (isMag ? 'mag' : 'phys');

      if (mult >= 4.0) { tag = ' ⚡ x4!'; fxText = `-${dmg} ⚡x4!`; fxColor = 'text-amber-300'; }
      else if (mult >= 2.0) { tag = ' ⚡ x2!'; fxText = `-${dmg} ⚡x2!`; fxColor = 'text-amber-300'; }
      else if (mult <= 0.25) { tag = ' 🧱 x0.25'; fxText = `-${dmg} 🧱`; fxColor = 'text-rose-300'; }
      else if (mult <= 0.5) { tag = ' 🛡️ x0.5'; fxText = `-${dmg} 🛡️`; fxColor = 'text-sky-300'; }

      if (usedHunterMark) tag += ' [🎯จับตาย]';
      if (isCrit) { tag += ' (คริ!)'; fxText += ' 💥'; }
      if (isStab) tag += ' [ตรงสาย]';

      this.log(`💥 ${actor.name} ใช้ "${skill.name}" ใส่ ${t.name} -${dmg} HP${tag}`);
      this.spawnFloatFx(foeSide, tIdx, fxText, fxColor, fxMode);

      let reflectRate = (t.passive && t.passive.reflect) ? t.passive.reflect : 0;
      (t.buffs || []).forEach(b => { if (b.stat === 'reflect') reflectRate += b.val; });
      if (reflectRate > 0 && remDmg > 0 && actor.hp > 0) {
        const refDmg = Math.max(2, Math.round(remDmg * reflectRate));
        actor.hp = Math.max(1, actor.hp - refDmg);
        this.log(`🪞 ${t.name} สะท้อนดาเมจกลับใส่ ${actor.name} -${refDmg} HP!`);
        this.spawnFloatFx(actorSide, actorIdx, `-${refDmg} 🪞`, 'text-rose-300', 'shake');
      }

      if (t.hp > 0 && t.passive && t.passive.onHitDebuffChance && Math.random() < t.passive.onHitDebuffChance) {
        this.applyDebuffStat(actor, actorSide, actorIdx, t.passive.onHitDebuff, foeSide);
        this.log(`🖐️ ${t.passive.name} ของ ${t.name} ลดพลังโจมตี ${actor.name}!`);
      }

      if (t.hp > 0) {
        if (fx.dispel) {
          t.buffs = [];
          t.tauntTurns = 0;
          this.log(`🔔 ล้างบัฟทั้งหมดของ ${t.name}!`);
        }
        if (fx.debuff && Math.random() < (fx.debuffChance || 1.0)) {
          this.applyDebuffStat(t, foeSide, tIdx, fx.debuff, actorSide);
        }
        if (fx.randomDebuff) {
          const pool = ['patk', 'matk', 'def', 'res', 'spd'];
          const pick = pool[Math.floor(Math.random() * pool.length)];
          this.applyDebuffStat(t, foeSide, tIdx, { stat: pick, val: -0.20, turns: 2 }, actorSide);
        }
        if (fx.status && Math.random() < (fx.chance || 1.0)) {
          this.applyStatus(t, foeSide, tIdx, fx.status, fx.statusTurns || null, foes, ccTracker, actorSide);
        }

        const ap = actor.passive || {};
        if (isMag && ap.magStatus && Math.random() < (ap.magStatusChance || 0.25)) {
          this.applyStatus(t, foeSide, tIdx, ap.magStatus, null, foes, ccTracker, actorSide);
        }
        if (isMag && ap.magDebuff && Math.random() < (ap.magDebuffChance || 0.30)) {
          this.applyDebuffStat(t, foeSide, tIdx, ap.magDebuff, actorSide);
        }
        if (ap.atkDebuff && Math.random() < (ap.atkDebuffChance || 0.30)) {
          this.applyDebuffStat(t, foeSide, tIdx, ap.atkDebuff, actorSide);
        }
      }

      if (wasAlive && t.hp <= 0) {
        this.log(`💀 ${t.name} หมดสติ!`);
        const ap = actor.passive || {};
        if (ap.onKillHeal) {
          this.applyHeal(actor, actor, actorSide, actorIdx, ap.onKillHeal, foes);
          this.log(`🩸 ${ap.name}: ${actor.name} ฟื้นฟู HP จากการสังหาร!`);
        }
        if (ap.onKillAtkUp) {
          actor.buffs.push({ stat: 'atkAll', val: ap.onKillAtkUp, turns: 99 });
          this.log(`⚰️ ${ap.name}: ${actor.name} พลังโจมตีเพิ่ม +15% จนจบศึก!`);
        }
      }
    });

    const ap = actor.passive || {};
    let lsRate = (ap.lifesteal || 0) + (fx.lifesteal || 0) + (this.hasYantra(actor, 'petpaya') ? 0.15 : 0);
    if (actorSide === 'player' && typeof MasterEngine !== 'undefined' && typeof MasterEngine.getUndertakerResonanceLifesteal === 'function') {
      lsRate += MasterEngine.getUndertakerResonanceLifesteal(actor, GameState.team);
    }
    if (lsRate > 0 && totalDmgDealt > 0 && actor.hp > 0 && !this.hasStatus(actor, 'curse') && !(actor.noLifestealTurns > 0)) {
      const sideFactor = actorSide === 'enemy' ? 0.60 : 1.0;
      const domHealCut = (this.state.domain === 'เขตพัทธสีมา' && (actor.tribes || [actor.tribe]).some(t => t === 'ภูติพราย' || t === 'ไสย')) ? 0.50 : 1.0;
      const drain = Math.max(1, Math.round(totalDmgDealt * lsRate * sideFactor * domHealCut * sd.healMult));
      actor.hp = Math.min(actor.maxHp, actor.hp + drain);
      this.spawnFloatFx(actorSide, actorIdx, `+${drain} 🩸`, 'text-emerald-300', false);
    }

    if (hitCount > 0) {
      if (fx.bonusGold && actorSide === 'player') {
        this.state.battleBonusGold += fx.bonusGold;
        this.log(`💰 เก็บเงินปากผีเพิ่มระหว่างสู้ +${fx.bonusGold} 💰`);
      }
      if (fx.selfHeal && actor.hp > 0) this.applyHeal(actor, actor, actorSide, actorIdx, fx.selfHeal, foes);
      if (fx.teamHeal) {
        const hs = aliveAllies.length >= 3 ? 0.85 : (aliveAllies.length === 2 ? 0.95 : 1.0);
        aliveAllies.forEach(a => this.applyHeal(actor, a, actorSide, allies.indexOf(a), fx.teamHeal, foes, false, hs));
      }
      if (fx.lowestAllyHeal && aliveAllies.length > 0) {
        const low = [...aliveAllies].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
        this.applyHeal(actor, low, actorSide, allies.indexOf(low), fx.lowestAllyHeal, foes);
      }
      if (fx.selfBuff) actor.buffs.push({ ...fx.selfBuff });
      if (fx.teamBuff) aliveAllies.forEach(a => a.buffs.push({ ...fx.teamBuff }));

      if (!isMag && ap.physHealChance && actor.hp > 0 && Math.random() < ap.physHealChance) {
        this.applyHeal(actor, actor, actorSide, actorIdx, ap.physHealVal, foes);
      }
      if (anyCrit && ap.onCritHeal && actor.hp > 0) {
        this.applyHeal(actor, actor, actorSide, actorIdx, ap.onCritHeal, foes);
      }
      if (anyCrit && ap.onCritTaba) this.addTaba(actor, ap.onCritTaba);
      if (isMag && ap.magTabaChance && Math.random() < ap.magTabaChance) {
        this.addTaba(actor, ap.magTabaVal || 15);
      }
    }

    if (fx.selfHpCost && actor.hp > 1) {
      const cost = Math.max(1, Math.round(actor.maxHp * fx.selfHpCost));
      actor.hp = Math.max(1, actor.hp - cost);
      this.spawnFloatFx(actorSide, actorIdx, `-${cost} HP`, 'text-rose-400', false);
    }
    if (fx.selfDebuff) actor.debuffs.push({ ...fx.selfDebuff });
    if (fx.selfStun && actor.hp > 0) {
      actor.statuses.push({ type: 'stun', turns: fx.selfStun });
      this.log(`⚡ ${actor.name} ใช้พลังเกินขีดจำกัด ติดสะกดนิ่ง 1 เทิร์น!`);
    }

    if (isOverdrive) {
      actor.taba = 0;
    } else if (hitCount > 0) {
      this.addTaba(actor, 16 + (fx.selfTaba || 0));
    }

    if (totalDrainedTaba > 0 && actor.hp > 0) {
      this.addTaba(actor, totalDrainedTaba);
      this.log(`🌀 ${actor.name} สูบเกจตบะศัตรูรวม +${totalDrainedTaba}%!`);
      this.spawnFloatFx(actorSide, actorIdx, `+${totalDrainedTaba}% ตบะ 🌀`, 'text-amber-300', false);
    }
  },

  // ------------------------------------------
  // ระบบใช้ไอเทมทั้ง 4 หมวด
  // ------------------------------------------
  consumeItemWithMasterCheck(item) {
    if ((item.cat === 'heal' || item.cat === 'buff') && typeof MasterEngine !== 'undefined') {
      const saveChance = MasterEngine.getNoConsumeItemChance();
      if (saveChance > 0 && Math.random() < saveChance) {
        this.log(`🌿 ร่างทรงพนไพร! ใช้ ${item.name} โดยไม่ถูกหักจำนวน!`);
        showToast(`🌿 ประหยัด ${item.name} ไม่เสียจำนวน!`, 'success');
        return;
      }
    }
    InventoryHelper.consume(item.id, 1);
  },

  clickItem(itemId) {
    if (!this.state.active || this.state.isBusy) return;
    const item = ITEMS_DB[itemId];
    if (!item) return;
    if (InventoryHelper.getCount(itemId) <= 0) {
      return showToast(`ไม่มี ${item.name} ในกระเป๋าครับ`, 'warn');
    }

    if (item.cat === 'seal') { this.attemptCapture(itemId); return; }
    if (item.cat === 'debuff') { this.applyDebuffItem(item); return; }
    if (item.cat === 'heal' && item.target === 'allActive') { this.applyAoEHealItem(item); return; }

    this.openItemTargetModal(item);
  },

  openItemTargetModal(item) {
    const isDeadOnly = item.target === 'deadAlly';
    const includeBench = item.target === 'allyOrBench' || isDeadOnly;

    const renderUnitBtn = (sp, zone, idx) => {
      const isDead = sp.hp <= 0;
      const disabled = isDeadOnly ? !isDead : isDead;
      const zoneTag = zone === 'team' ? 'ในสนาม' : 'ในกรุ';
      const stText = (sp.statuses || []).map(s => STATUS_DB[s.type] ? STATUS_DB[s.type].icon : '').join(' ');
      const cardCls = isDead
        ? (disabled
          ? 'bg-rose-950/65 border-rose-500/70 opacity-75 cursor-not-allowed'
          : 'bg-rose-950/75 hover:bg-rose-900/80 border-rose-400 ring-1 ring-rose-400/50')
        : (disabled
          ? 'bg-slate-900/50 border-slate-800 opacity-40 cursor-not-allowed'
          : 'bg-slate-800 hover:bg-emerald-950/70 border-slate-700 hover:border-emerald-400');

      return `
        <button onclick="BattleEngine.confirmItemTarget('${item.id}', '${zone}', ${idx})" ${disabled ? 'disabled' : ''}
          class="w-full text-left p-2.5 rounded-xl border transition flex items-center justify-between gap-2.5 ${cardCls}">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="relative w-10 h-10 rounded-lg shrink-0 flex items-center justify-center ${isDead ? 'bg-rose-950 border border-rose-500/80' : 'bg-slate-950 border border-slate-700'}">
              <span class="text-xl ${isDead ? 'grayscale opacity-40' : ''}">${sp.icon}</span>
              ${isDead ? `<span class="absolute inset-0 flex items-center justify-center text-xl drop-shadow">💀</span>` : ''}
            </div>
            <div class="min-w-0">
              <div class="font-bold text-sm truncate ${isDead ? 'text-rose-200' : 'text-slate-100'}">
                ${sp.name} <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-amber-300">${zoneTag}</span> ${stText}
              </div>
              <div class="text-xs mt-0.5 ${isDead ? 'text-rose-400 font-bold' : 'text-slate-400'}">
                HP ${sp.hp}/${sp.maxHp} ${isDead ? '• 💀 หมดสภาพ' : ''}
              </div>
            </div>
          </div>
          <span class="text-xs font-semibold shrink-0 ${disabled ? 'text-slate-500' : (isDead ? 'text-amber-300' : 'text-emerald-300')}">
            ${disabled ? 'เลือกไม่ได้' : (isDead ? '✨ ชุบชีวิต →' : 'เลือก →')}
          </span>
        </button>
      `;
    };

    const html = `
      <div class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-emerald-500/60 rounded-2xl max-w-md w-full max-h-[85vh] flex flex-col p-5 shadow-2xl">
          <h3 class="text-lg font-bold text-emerald-300 mb-1">${item.icon} ใช้ ${item.name}</h3>
          <p class="text-xs text-slate-300 mb-3">${item.desc} — เลือกเร้นภพเป้าหมาย:</p>
          <div class="space-y-2 overflow-y-auto pr-1 mb-4">
            ${GameState.team.map((sp, i) => renderUnitBtn(sp, 'team', i)).join('')}
            ${includeBench && GameState.bench.length > 0 ? `
              <div class="text-[11px] font-bold text-slate-400 pt-2 border-t border-slate-800">📦 เร้นภพในกรุ (${GameState.bench.length}/${MAX_BENCH_SIZE})</div>
              ${GameState.bench.map((sp, i) => renderUnitBtn(sp, 'bench', i)).join('')}
            ` : ''}
          </div>
          <button onclick="UI.closeModal()" class="w-full py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-semibold">ยกเลิก (ไม่เสียเทิร์น)</button>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  confirmItemTarget(itemId, zone, idx) {
    const item = ITEMS_DB[itemId];
    const target = zone === 'team' ? GameState.team[idx] : GameState.bench[idx];
    if (!item || !target) return;

    if (GameState.activeVow && GameState.activeVow.id === 'no_item' && typeof VowEngine !== 'undefined') {
      VowEngine.markBroken('ใช้ไอเทมระหว่างสู้');
    }

    this.consumeItemWithMasterCheck(item);
    UI.closeModal();
    this.state.isBusy = true;
    this.state.overdriveArmed = false;
    this.state.banner = { text: `${item.icon} ใช้ "${item.name}" กับ ${target.name}!`, tone: 'emerald' };

    if (item.cat === 'heal') {
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('heal');
      if (item.target === 'deadAlly') {
        const bonus = (typeof MasterEngine !== 'undefined') ? MasterEngine.getHealBonus() : 0;
        const sd = this.getSuddenDeathInfo();
        const revHp = Math.min(target.maxHp, Math.max(1, Math.round(target.maxHp * item.power * (1 + bonus) * sd.healMult)));
        target.hp = revHp;
        target.statuses = [];
        this.log(`🕯️ ใช้ ${item.name} ชุบชีวิต ${target.name} (+${revHp} HP)!`);
        if (zone === 'team') this.spawnFloatFx('player', idx, `✨ ชุบชีวิต +${revHp}`, 'text-amber-300', false);
      } else if (item.cure) {
        target.statuses = (target.statuses || []).filter(s => s.type !== item.cure);
        this.log(`🌿 ใช้ ${item.name} รักษาสถานะให้ ${target.name}`);
        if (zone === 'team') this.spawnFloatFx('player', idx, '✨ ล้างสถานะ', 'text-emerald-300', false);
      } else {
        if (Array.isArray(item.cureList)) {
          target.statuses = (target.statuses || []).filter(s => !item.cureList.includes(s.type));
        }
        const healed = this.applyHeal(null, target, zone === 'team' ? 'player' : 'bench', idx, item.power);
        if (healed > 0) this.log(`💚 ใช้ ${item.name} ฟื้นฟู ${target.name} +${healed} HP`);
      }
    } else if (item.cat === 'buff') {
      if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');
      if (item.stat === 'taba') {
        this.addTaba(target, item.val);
        this.log(`✨ ใช้ ${item.name} เติมเกจตบะ ${target.name} +${item.val}%!`);
        this.spawnFloatFx('player', idx, `+${item.val}% ตบะ`, 'text-amber-300', false);
      } else {
        target.buffs.push({ stat: item.stat, val: item.val, turns: item.turns });
        this.log(`💪 ใช้ ${item.name} เสริมพลังให้ ${target.name} (${item.turns} เทิร์น)`);
        this.spawnFloatFx('player', idx, `${item.icon} บัพ!`, 'text-sky-300', false);
      }
    }

    if (typeof UI !== 'undefined') UI.renderBattleScreen();
    setTimeout(() => this.advanceTurnQueue(), this.getDelay(1050));
  },

  applyAoEHealItem(item) {
    if (GameState.activeVow && GameState.activeVow.id === 'no_item' && typeof VowEngine !== 'undefined') {
      VowEngine.markBroken('ใช้ไอเทมระหว่างสู้');
    }
    this.consumeItemWithMasterCheck(item);
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('heal');
    this.state.isBusy = true;
    this.state.overdriveArmed = false;
    this.state.banner = { text: `${item.icon} ใช้ "${item.name}" ฟื้นฟูทีมทั้งหมดในสนาม!`, tone: 'emerald' };

    GameState.team.forEach((sp, i) => {
      if (sp.hp > 0) this.applyHeal(null, sp, 'player', i, item.power);
    });
    this.log(`🪷 ใช้ ${item.name} ฟื้นฟู HP ทีมในสนามทั้งหมด!`);
    if (typeof UI !== 'undefined') UI.renderBattleScreen();
    setTimeout(() => this.advanceTurnQueue(), this.getDelay(1050));
  },

  applyDebuffItem(item) {
    this.ensureValidTarget();
    const target = this.state.enemies[this.state.targetIdx];
    const aliveEnemies = this.state.enemies.filter(e => e.hp > 0);
    if (aliveEnemies.length === 0) return;

    const targets = item.target === 'allEnemies' ? aliveEnemies : [target && target.hp > 0 ? target : aliveEnemies[0]];
    InventoryHelper.consume(item.id, 1);
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('debuff');
    this.state.isBusy = true;
    this.state.overdriveArmed = false;
    this.state.banner = { text: `${item.icon} ใช้ "${item.name}" ใส่ศัตรู!`, tone: 'indigo' };

    targets.forEach(t => {
      const idx = this.state.enemies.indexOf(t);
      if (item.dispel) {
        t.buffs = [];
        t.tauntTurns = 0;
        this.log(`🔔 ใช้ ${item.name} ล้างบัฟทั้งหมดของ ${t.name}!`);
        this.spawnFloatFx('enemy', idx, '🔔 ล้างบัฟ!', 'text-amber-300', 'shake');
      } else if (item.status) {
        this.applyStatus(t, 'enemy', idx, item.status, item.turns, this.state.enemies, null, 'player');
      } else {
        this.applyDebuffStat(t, 'enemy', idx, { stat: item.stat, val: item.val, turns: item.turns }, 'player');
        this.log(`🕸️ ใช้ ${item.name} ลดพลัง ${t.name} (${item.turns} เทิร์น)!`);
        this.spawnFloatFx('enemy', idx, `${item.icon} ดีบัพ!`, 'text-purple-300', 'shake');
      }
    });

    if (typeof UI !== 'undefined') UI.renderBattleScreen();
    setTimeout(() => this.advanceTurnQueue(), this.getDelay(1100));
  },

  // ------------------------------------------
  // ปุ่มสลับตัว (Switch) กลางฉากสู้ (แสดงตัวหมดสภาพในกรุเป็นสีแดง + 💀)
  // ------------------------------------------
  openSwitchModal(forcedDeadIdx = null) {
    const aliveBench = GameState.bench.map((sp, i) => ({ sp, i })).filter(x => x.sp && x.sp.hp > 0);
    const deadBench = GameState.bench.map((sp, i) => ({ sp, i })).filter(x => x.sp && x.sp.hp <= 0);
    if (aliveBench.length === 0) {
      if (forcedDeadIdx === null) showToast('ไม่มีเร้นภพที่ยังมีชีวิตในกรุครับ', 'warn');
      return false;
    }

    const slotIdx = forcedDeadIdx !== null ? forcedDeadIdx : this.state.activeIdx;
    const currentSp = GameState.team[slotIdx];
    const isForced = forcedDeadIdx !== null;
    const willBeFree = !isForced && this.state.freeSwitchesLeft > 0;

    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-amber-400/70 rounded-2xl max-w-md w-full max-h-[85vh] flex flex-col p-5 shadow-2xl">
          <h3 class="text-lg font-bold text-amber-300 mb-1">
            ${isForced ? `💀 ${currentSp.name} หมดสติ!` : `🔄 สลับตัวเร้นภพ (${currentSp.name})`}
          </h3>
          <p class="text-xs text-slate-300 mb-3">
            ${isForced
              ? 'เลือกเร้นภพจากกรุ 1 ตนลงมาสู้แทนทันที:'
              : (willBeFree
                ? `⚰️ สัปเหร่ออาคม: สลับตัวครั้งนี้ <b class="text-emerald-300">ไม่เสียเทิร์น!</b> (เหลือสิทธิ์ฟรี ${this.state.freeSwitchesLeft} ครั้ง)`
                : 'เลือกเร้นภพจากกรุลงสนามแทน (เสีย 1 เทิร์นของตัวนี้):')
            }
          </p>
          <div class="space-y-2 overflow-y-auto pr-1 mb-4">
            ${aliveBench.map(({ sp, i }) => `
              <button onclick="BattleEngine.confirmSwitch(${slotIdx}, ${i}, ${isForced})"
                class="w-full text-left p-3 rounded-xl bg-slate-800 hover:bg-amber-950/60 border border-slate-700 hover:border-amber-400 transition flex items-center justify-between gap-2">
                <div>
                  <div class="font-bold text-sm text-amber-200 flex items-center gap-1.5 flex-wrap">${sp.icon} ${sp.name} ${renderTribeBadgesHtml(sp.tribes)}</div>
                  <div class="text-[11px] text-slate-300 mt-1">HP ${sp.hp}/${sp.maxHp} • กาย ${sp.patk} • เวท ${sp.matk} • SPD ${sp.spd}</div>
                </div>
                <span class="text-xs font-bold text-amber-300 shrink-0">ส่งลง →</span>
              </button>
            `).join('')}

            ${deadBench.length > 0 ? `
              <div class="text-[11px] font-bold text-rose-300 pt-2 border-t border-slate-800">💀 เร้นภพในกรุที่หมดสภาพ (${deadBench.length})</div>
              ${deadBench.map(({ sp }) => `
                <div class="w-full p-2.5 rounded-xl bg-rose-950/65 border border-rose-500/80 flex items-center justify-between gap-2 opacity-80 cursor-not-allowed">
                  <div class="flex items-center gap-2.5">
                    <div class="relative w-10 h-10 rounded-lg bg-rose-950 border border-rose-500/80 flex items-center justify-center shrink-0">
                      <span class="text-xl grayscale opacity-40">${sp.icon}</span>
                      <span class="absolute inset-0 flex items-center justify-center text-xl drop-shadow">💀</span>
                    </div>
                    <div>
                      <div class="font-bold text-xs text-rose-200 line-through">${sp.name}</div>
                      <div class="text-[11px] text-rose-400 font-bold">HP 0/${sp.maxHp} • หมดสภาพ</div>
                    </div>
                  </div>
                  <span class="text-[10px] font-bold text-rose-300 shrink-0">ลงไม่ได้</span>
                </div>
              `).join('')}
            ` : ''}
          </div>
          ${!isForced ? `<button onclick="UI.closeModal()" class="w-full py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-semibold">ยกเลิก</button>` : ''}
        </div>
      </div>
    `;
    UI.showModal(html);
    return true;
  },

  confirmSwitch(teamIdx, benchIdx, isForced) {
    UI.closeModal();
    this.state.overdriveArmed = false;
    const outSp = GameState.team[teamIdx];
    const inSp = GameState.bench[benchIdx];
    TeamManager.swapTeamWithBench(teamIdx, benchIdx);

    if (inSp.passive && inSp.passive.startShield && !inSp.shield) {
      const sd = this.getSuddenDeathInfo();
      inSp.shield = Math.max(1, Math.round(inSp.maxHp * inSp.passive.startShield * sd.healMult));
    }

    const switchTaba = (typeof MasterEngine !== 'undefined') ? MasterEngine.getSwitchInTaba() : 0;
    if (switchTaba > 0) {
      this.addTaba(inSp, switchTaba);
      this.log(`⚰️ ปลุกวิญญาณ: ${inSp.name} ได้รับเกจตบะ +${switchTaba}% ทันทีที่ลงสนาม!`);
    }

    const usedFreeSwitch = !isForced && this.state.freeSwitchesLeft > 0;
    if (usedFreeSwitch) this.state.freeSwitchesLeft -= 1;

    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('buff');
    this.state.banner = {
      text: usedFreeSwitch
        ? `⚰️ สลับ ${inSp.name} ลงสนามฟรี! (ไม่เสียเทิร์น)`
        : `🔄 ส่ง ${inSp.name} ลงสนามแทน ${outSp.name}!`,
      tone: 'emerald'
    };
    this.log(`🔄 ส่ง ${inSp.name} ลงสนามแทน ${outSp.name}!${usedFreeSwitch ? ' (ไม่เสียเทิร์น)' : ''}`);
    if (typeof UI !== 'undefined') UI.renderBattleScreen();

    if (isForced) {
      setTimeout(() => {
        this.state.banner = null;
        this.processNextTurn();
      }, this.getDelay(750));
    } else if (usedFreeSwitch) {
      this.state.isBusy = true;
      setTimeout(() => {
        this.state.banner = null;
        this.state.isBusy = false;
        if (typeof UI !== 'undefined') UI.renderBattleScreen();
      }, this.getDelay(700));
    } else {
      this.state.isBusy = true;
      setTimeout(() => this.advanceTurnQueue(), this.getDelay(900));
    }
  },

  checkAndForceSwitchIfDead() {
    const deadSlot = GameState.team.findIndex(p => p && p.hp <= 0);
    const hasAliveBench = GameState.bench.some(b => b && b.hp > 0);
    if (deadSlot >= 0 && hasAliveBench) {
      this.state.isBusy = true;
      this.openSwitchModal(deadSlot);
      return true;
    }
    return false;
  },

  // ------------------------------------------
  // สะกดวิญญาณด้วยยันต์ผนึก (โอน EXP ตัวซ้ำ + บารมีอนันต์ HP)
  // ------------------------------------------
  attemptCapture(itemId) {
    if (this.state.nodeType === 'boss' && this.state.targetIdx === 0) {
      return showToast('ไม่สามารถสะกดบอสหลักประจำภพได้ครับ', 'warn');
    }
    const item = ITEMS_DB[itemId];
    if (!item || InventoryHelper.getCount(itemId) <= 0) {
      return showToast('ยันต์ผนึกชนิดนี้หมดแล้วครับ', 'warn');
    }

    this.ensureValidTarget();
    const target = this.state.enemies[this.state.targetIdx];
    if (!target || target.hp <= 0) return showToast('กรุณาเลือกศัตรูที่ยังมีชีวิต', 'warn');

    InventoryHelper.consume(itemId, 1);
    const hpRatio = target.hp / target.maxHp;
    let bonus = item.bonus || 0.1;
    const tTribes = target.tribes || [target.tribe];
    if (item.bonusTribes && tTribes.some(tr => item.bonusTribes.includes(tr))) {
      bonus = item.tribeBonus || bonus;
    }
    const yantraBonus = GameState.team.some(s => this.hasYantra(s, 'buabangbai')) ? 0.15 : 0;
    const masterBonus = (typeof MasterEngine !== 'undefined') ? MasterEngine.getCaptureBonus() : 0;
    const metaCapBonus = (typeof MetaEngine !== 'undefined') ? MetaEngine.getCaptureBonus() : 0;
    const markSealBonus = target.hunterMarkSeal ? 0.25 : 0;
    const chance = item.guaranteed
      ? 1.0
      : Math.min(0.95, (1 - hpRatio) * 0.7 + bonus + yantraBonus + masterBonus + metaCapBonus + markSealBonus);

    this.state.isBusy = true;
    this.state.overdriveArmed = false;
    this.state.banner = { text: `${item.icon} ขว้าง "${item.name}" สะกด ${target.name}...`, tone: 'amber' };
    if (typeof UI !== 'undefined') UI.renderBattleScreen();

    setTimeout(() => {
      if (Math.random() < chance) {
        if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('win');
        target.hp = 0;
        GameState.stats.captured += 1;

        const capGold = (typeof MasterEngine !== 'undefined') ? MasterEngine.getCaptureGoldBonus() : 0;
        if (capGold > 0) {
          GameState.gold += capGold;
          this.log(`🏹 พรานอาคมได้รับค่าล่าเพิ่ม +${capGold} 💰!`);
        }

        this.state.banner = { text: `✨ สะกด ${target.name} สำเร็จ!`, tone: 'emerald' };
        this.log(`${item.icon} ใช้ ${item.name} สะกด ${target.name} สำเร็จ!`);
        if (typeof UI !== 'undefined') UI.renderBattleScreen();
        this.spawnFloatFx('enemy', this.state.targetIdx, '✨ สะกดสำเร็จ!', 'text-amber-300', false);

        setTimeout(() => {
          const isDup = GameState.team.some(s => s.id === target.id) || GameState.bench.some(s => s.id === target.id);
          if (isDup) {
            this.openDuplicateModal(target);
          } else {
            const fresh = createSpiritInstance(target.id, target.level, false);
            if (typeof MetaEngine !== 'undefined') MetaEngine.applyHpBonusToSpirit(fresh, true);
            if (typeof MasterEngine !== 'undefined' && typeof MasterEngine.applyParagonHpToSpirit === 'function') {
              MasterEngine.applyParagonHpToSpirit(fresh);
            }

            if (GameState.team.length < MAX_TEAM_SIZE) {
              GameState.team.push(fresh);
              showToast(`🎉 ${fresh.name} เข้าร่วมทีมหลักแล้ว!`, 'success');
              this.afterCaptureContinue();
            } else if (GameState.bench.length < MAX_BENCH_SIZE) {
              GameState.bench.push(fresh);
              showToast(`📦 ${fresh.name} ถูกส่งเข้ากรุสำรอง (${GameState.bench.length}/${MAX_BENCH_SIZE})!`, 'success');
              this.afterCaptureContinue();
            } else {
              this._pendingCapturedSpirit = fresh;
              this.openBenchFullModal(fresh);
            }
          }
        }, this.getDelay(700));
      } else {
        if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('hit');
        this.state.banner = { text: `💨 ${item.name} สะกด ${target.name} พลาด!`, tone: 'rose' };
        this.log(`💨 ${item.name} สะกด ${target.name} พลาด!`);
        if (typeof UI !== 'undefined') UI.renderBattleScreen();
        this.spawnFloatFx('enemy', this.state.targetIdx, '💨 หลุด!', 'text-slate-300', 'shake');
        setTimeout(() => this.advanceTurnQueue(), this.getDelay(1000));
      }
    }, this.getDelay(650));
  },

  afterCaptureContinue() {
    SaveManager.save();
    if (typeof UI !== 'undefined') UI.renderBattleScreen();
    setTimeout(() => {
      if (!this.checkBattleEnd()) this.advanceTurnQueue();
    }, this.getDelay(650));
  },

  openBenchFullModal(newSpirit) {
    const extraKarma = (typeof MasterEngine !== 'undefined') ? MasterEngine.getDuplicateKarmaBonus() : 0;
    const karmaGain = 25 + extraKarma;
    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-amber-400/70 rounded-2xl max-w-md w-full max-h-[85vh] flex flex-col p-5 shadow-2xl">
          <h3 class="text-lg font-bold text-amber-300 mb-1">📦 กรุสำรองเต็มแล้ว (${MAX_BENCH_SIZE}/${MAX_BENCH_SIZE})</h3>
          <p class="text-xs text-slate-300 mb-3">
            คุณสะกด <b>${newSpirit.icon} ${newSpirit.name} (Lv.${newSpirit.level})</b> ได้! เลือกแทนที่ 1 ตัวในกรุ หรือปล่อยตัวใหม่ไป <span class="text-indigo-300 font-semibold">(สลายเป็น +${karmaGain} ⭐ อัตโนมัติ)</span>
          </p>
          <div class="space-y-2 overflow-y-auto pr-1 mb-4">
            ${GameState.bench.map((sp, i) => `
              <button onclick="BattleEngine.replaceBenchSpirit(${i})"
                class="w-full text-left p-2.5 rounded-xl bg-slate-800 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-400 transition flex items-center justify-between">
                <div>
                  <div class="font-bold text-sm text-slate-100">${sp.icon} ${sp.name} <span class="text-xs text-slate-400">Lv.${sp.level}</span></div>
                  <div class="flex gap-1 mt-0.5">${renderTribeBadgesHtml(sp.tribes)}</div>
                </div>
                <span class="text-xs font-bold text-rose-300">สลาย (+${karmaGain} ⭐) ✕</span>
              </button>
            `).join('')}
          </div>
          <button onclick="BattleEngine.discardNewCaptured()"
            class="w-full py-2.5 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-xs font-bold text-white">
            สลาย ${newSpirit.name} เป็นแต้มบารมี (+${karmaGain} ⭐)
          </button>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  replaceBenchSpirit(benchIdx) {
    const removed = GameState.bench[benchIdx];
    const added = this._pendingCapturedSpirit;
    const karmaGain = 25 + ((typeof MasterEngine !== 'undefined') ? MasterEngine.getDuplicateKarmaBonus() : 0);
    if (added) {
      GameState.bench[benchIdx] = added;
      GameState.karma += karmaGain;
      this._pendingCapturedSpirit = null;
      showToast(`สลาย ${removed.name} (+${karmaGain} ⭐) และนำ ${added.name} เข้ากรุแล้ว!`, 'success');
    }
    UI.closeModal();
    this.afterCaptureContinue();
  },

  discardNewCaptured() {
    const added = this._pendingCapturedSpirit;
    const karmaGain = 25 + ((typeof MasterEngine !== 'undefined') ? MasterEngine.getDuplicateKarmaBonus() : 0);
    this._pendingCapturedSpirit = null;
    if (added) {
      GameState.karma += karmaGain;
      showToast(`สลาย ${added.name} ได้รับแต้มบารมี +${karmaGain} ⭐!`, 'success');
    }
    UI.closeModal();
    this.afterCaptureContinue();
  },

  openDuplicateModal(capturedEnemy) {
    const karmaGain = 45 + ((typeof MasterEngine !== 'undefined') ? MasterEngine.getDuplicateKarmaBonus() : 0);
    const expGain = Math.max(85, 65 + (capturedEnemy.level || 1) * 18);
    this._pendingDupExp = expGain;

    const html = `
      <div class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-amber-500/60 rounded-2xl max-w-md w-full p-5 shadow-2xl">
          <h3 class="text-lg font-bold text-amber-300 mb-1">📜 สะกดตัวซ้ำ: ${capturedEnemy.name}</h3>
          <p class="text-xs text-slate-300 mb-4">คุณมีเร้นภพตนนี้อยู่แล้ว เลือกจัดการวิญญาณดวงนี้:</p>
          <div class="space-y-2.5">
            <button onclick="BattleEngine.resolveDuplicate('karma')" class="w-full py-2.5 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-sm font-semibold">
              ⭐ สลายเป็นแต้มบารมี (+${karmaGain} ⭐)
            </button>
            <button onclick="BattleEngine.resolveDuplicate('gold')" class="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-sm font-semibold">
              💰 แปรเปลี่ยนเป็นเงินปากผี (+70 💰)
            </button>
            <button onclick="BattleEngine.resolveDuplicate('exp')" class="w-full py-2.5 rounded-xl bg-cyan-800 hover:bg-cyan-700 text-sm font-semibold">
              ✨ ถ่ายโอนพลังเป็น EXP ให้ทั้งทีมและกรุ (+${expGain} XP)
            </button>
          </div>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  resolveDuplicate(mode) {
    UI.closeModal();
    if (mode === 'karma') {
      const karmaGain = 45 + ((typeof MasterEngine !== 'undefined') ? MasterEngine.getDuplicateKarmaBonus() : 0);
      GameState.karma += karmaGain;
      showToast(`ได้รับแต้มบารมี +${karmaGain} ⭐`, 'success');
    } else if (mode === 'gold') {
      GameState.gold += 70;
      showToast('ได้รับเงินปากผี +70 💰', 'success');
    } else if (mode === 'exp') {
      const expGain = this._pendingDupExp || 95;
      let leveled = 0;
      [...GameState.team, ...GameState.bench].forEach(sp => {
        if (!sp) return;
        const res = grantSpiritXp(sp, expGain);
        if (res && res.leveledUp) {
          leveled += 1;
          if (typeof MetaEngine !== 'undefined') {
            sp._metaHpApplied = false;
            MetaEngine.applyHpBonusToSpirit(sp, true);
          }
          if (typeof MasterEngine !== 'undefined' && typeof MasterEngine.applyParagonHpToSpirit === 'function') {
            sp._paragonHpStacksApplied = 0;
            MasterEngine.applyParagonHpToSpirit(sp);
          }
        }
      });
      showToast(`✨ โอนพลัง +${expGain} XP ให้ทั้งทีมและกรุ${leveled > 0 ? ` (เลเวลอัพ ${leveled} ตน!)` : '!'}`, 'success');
    }
    this.afterCaptureContinue();
  },

  // ------------------------------------------
  // จบรอบ: ลด CD, นับถอยหลังอาณาเขต, พิษ/ไฟ, ฟื้นฟูรายเทิร์น (รวมร่างทรงพนไพร 3B) & อาถรรพ์ปะทุรอบ 7+
  // ------------------------------------------
  endRound() {
    this.state.turn += 1;
    this.state.overdriveArmed = false;
    if (this.state.commandCd > 0) this.state.commandCd -= 1;

    if (typeof VowEngine !== 'undefined' && VowEngine.checkTurnLimit) {
      VowEngine.checkTurnLimit(this.state.turn);
    }

    const enemyHasWitch = this.state.enemies.some(e => e && e.hp > 0 && e.passive && e.passive.poisonBoost);
    const playerHasWitch = GameState.team.some(p => p && p.hp > 0 && p.passive && p.passive.poisonBoost);
    const masterDotMult = (typeof MasterEngine !== 'undefined') ? MasterEngine.getDotDamageMultiplier() : 1.0;

    const tickUnit = (u, side, idx, allies, foes) => {
      if (!u || u.hp <= 0) return;
      const p = u.passive || {};

      if (u.cooldowns) {
        Object.keys(u.cooldowns).forEach(k => {
          u.cooldowns[k] = Math.max(0, u.cooldowns[k] - 1);
          if (u.cooldowns[k] === 0) delete u.cooldowns[k];
        });
      }

      if (u.tauntTurns > 0) u.tauntTurns -= 1;
      if (u.stunImmuneTurns > 0) u.stunImmuneTurns -= 1;
      if (u.noLifestealTurns > 0) u.noLifestealTurns -= 1;

      (u.statuses || []).forEach(st => {
        if (st.type === 'poison') {
          let pct = 0.10;
          if ((side === 'player' && enemyHasWitch) || (side === 'enemy' && playerHasWitch)) pct *= 1.30;
          if (side === 'enemy') pct *= masterDotMult;
          if (p.poisonRed) pct *= (1 - p.poisonRed);
          const pDmg = Math.max(4, Math.round(u.maxHp * pct));
          u.hp = Math.max(0, u.hp - pDmg);
          this.log(`☠️ ${u.name} ได้รับดาเมจพิษ -${pDmg} HP`);
          this.spawnFloatFx(side, idx, `-${pDmg} ☠️`, 'text-emerald-300', 'shake');
          st.turns -= 1;
        } else if (st.type === 'burn') {
          let pct = 0.08;
          if (side === 'enemy') pct *= masterDotMult;
          const bDmg = Math.max(4, Math.round(u.maxHp * pct));
          u.hp = Math.max(0, u.hp - bDmg);
          this.log(`🔥 ${u.name} ได้รับดาเมจไฟไหม้ -${bDmg} HP`);
          this.spawnFloatFx(side, idx, `-${bDmg} 🔥`, 'text-orange-300', 'shake');
          st.turns -= 1;
        } else if (st.type === 'curse' || st.type === 'fear') {
          st.turns -= 1;
        }
      });
      u.statuses = (u.statuses || []).filter(st => st.turns > 0);

      (u.buffs || []).forEach(b => { b.turns -= 1; });
      u.buffs = (u.buffs || []).filter(b => b.turns > 0);

      (u.debuffs || []).forEach(d => { d.turns -= 1; });
      u.debuffs = (u.debuffs || []).filter(d => d.turns > 0);

      if (u.hp <= 0) return;

      if (p.endHeal) this.applyHeal(u, u, side, idx, p.endHeal, foes);
      if (p.endHealHighHp && u.hp > u.maxHp * 0.5) this.applyHeal(u, u, side, idx, p.endHealHighHp, foes);
      if (p.teamEndHeal) {
        allies.forEach((a, aIdx) => { if (a && a.hp > 0) this.applyHeal(u, a, side, aIdx, p.teamEndHeal, foes); });
      }
      if (p.endHealLowest) {
        const alive = allies.filter(a => a && a.hp > 0);
        if (alive.length > 0) {
          const low = alive.sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
          this.applyHeal(u, low, side, allies.indexOf(low), p.endHealLowest, foes);
        }
      }

      if (this.hasYantra(u, 'hongthong')) this.applyHeal(u, u, side, idx, 0.08, foes);
      const uTribes = u.tribes || [u.tribe];
      if (this.state.domain === 'อาถรรพ์ไพรพฤกษ์' && uTribes.includes('พนไพร')) {
        const domExtra = (side === 'player' && typeof MasterEngine !== 'undefined') ? MasterEngine.getDomainBonus(GameState.team) : 0;
        this.applyHeal(u, u, side, idx, 0.10 + domExtra * 0.5, foes);
      }
      if (this.state.domain === 'ป่าช้าคืนเดือนดับ' && !uTribes.includes('ภูติพราย') && !uTribes.includes('ไสย')) {
        const dDmg = Math.max(3, Math.round(u.maxHp * 0.08));
        u.hp = Math.max(1, u.hp - dDmg);
        this.spawnFloatFx(side, idx, `-${dDmg} 🌌`, 'text-indigo-300', false);
      }
    };

    GameState.team.forEach((u, i) => tickUnit(u, 'player', i, GameState.team, this.state.enemies));
    this.state.enemies.forEach((u, i) => tickUnit(u, 'enemy', i, this.state.enemies, GameState.team));

    // ร่างทรงพนไพร ขั้น 3B (ลมปราณพฤกษา): จบรอบทีมฟื้นฟู HP +5% เมื่อค่ายกลทำงาน
    if (typeof MasterEngine !== 'undefined' && MasterEngine.getMaster().id === 'forest_medium' && MasterEngine.hasBranch('3B') && MasterEngine.getResonanceInfo(GameState.team).active) {
      GameState.team.forEach((u, i) => {
        if (u && u.hp > 0) this.applyHeal(null, u, 'player', i, 0.05, this.state.enemies);
      });
    }

    // นับถอยหลังระยะเวลาอาณาเขต (3-4 รอบแล้วสลายตัว)
    if (this.state.domain && this.state.domainTurns > 0) {
      this.state.domainTurns -= 1;
      if (this.state.domainTurns <= 0) {
        this.log(`🌌 อาณาเขต "${this.state.domain}" หมดเวลาและสลายตัวลงแล้ว`);
        this.state.domain = null;
        this.state.domainTurns = 0;
      }
    }

    if (this.checkBattleEnd()) return;

    const sd = this.getSuddenDeathInfo();
    if (sd.active) {
      const dmgPct = Math.round((sd.dmgMult - 1) * 100);
      const healDropPct = Math.round((1 - sd.healMult) * 100);
      this.log(`🔥 อาถรรพ์ปะทุ ขั้น ${sd.stage}! ดาเมจทั้งสองฝั่ง +${dmgPct}% | ประสิทธิภาพฮีล/โล่ -${healDropPct}%`);
      this.state.banner = {
        text: `🔥 รอบที่ ${this.state.turn} — อาถรรพ์ปะทุ ขั้น ${sd.stage} (ดาเมจ +${dmgPct}% / ฮีล -${healDropPct}%)`,
        tone: 'rose'
      };
    } else {
      this.state.banner = { text: `⚔️ เข้าสู่รอบที่ ${this.state.turn}`, tone: 'amber' };
    }

    this.buildTurnQueue();
    if (typeof UI !== 'undefined') UI.renderBattleScreen();
    setTimeout(() => {
      this.state.banner = null;
      this.processNextTurn();
    }, this.getDelay(sd.active ? 1150 : 850));
  },

  checkBattleEnd() {
    const anyEnemyAlive = this.state.enemies.some(e => e && e.hp > 0);
    const anyPlayerAlive = GameState.team.some(p => p && p.hp > 0) || GameState.bench.some(b => b && b.hp > 0);

    if (!anyEnemyAlive) {
      this.handleVictory();
      return true;
    }
    if (!anyPlayerAlive) {
      this.handleDefeat();
      return true;
    }
    return false;
  },

  handleVictory() {
    this.state.active = false;
    this.state.banner = null;
    this.state.overdriveArmed = false;
    if (typeof AudioEngine !== 'undefined') AudioEngine.playSfx('win');
    GameState.stats.wins = (GameState.stats.wins || 0) + 1;
    if (this.state.nodeType === 'boss') {
      GameState.stats.bossesDefeated = (GameState.stats.bossesDefeated || 0) + 1;
    }

    let baseGold = this.state.nodeType === 'boss' ? 140 : (this.state.nodeType === 'elite' ? 85 : 48);
    let goldMult = 1.0;
    if (GameState.team.some(s => this.hasYantra(s, 'mahalap'))) goldMult += 0.25;
    GameState.team.forEach(s => {
      if (s && s.passive && s.passive.goldBonus) goldMult += s.passive.goldBonus;
    });
    if (typeof MasterEngine !== 'undefined') {
      goldMult += MasterEngine.getVictoryGoldBonusRate();
    }
    const totalGold = Math.round(baseGold * goldMult) + (this.state.battleBonusGold || 0);
    GameState.gold += totalGold;

    const karmaGain = this.state.nodeType === 'boss' ? 45 : (this.state.nodeType === 'elite' ? 28 : 14);
    GameState.karma = (GameState.karma || 0) + karmaGain;

    const act = GameState.act || 1;
    const floor = GameState.floor || 1;
    const baseXp = this.state.nodeType === 'boss'
      ? (240 + (act - 1) * 90)
      : (this.state.nodeType === 'elite'
        ? (125 + (act - 1) * 55 + floor * 7)
        : (70 + (act - 1) * 35 + floor * 5));
    const xpMult = (typeof MetaEngine !== 'undefined') ? MetaEngine.getXpMultiplier() : 1.0;
    const xpGain = Math.round(baseXp * xpMult);

    const levelNotes = [];
    const bonusNotes = [];

    if (typeof MasterEngine !== 'undefined' && MasterEngine.getMaster().id === 'forest_medium') {
      if (Math.random() < 0.50) {
        const herbs = ['herb', 'aloe', 'centipedeHerb'];
        const pickId = herbs[Math.floor(Math.random() * herbs.length)];
        InventoryHelper.add(pickId, 1);
        const it = ITEMS_DB[pickId];
        bonusNotes.push(`🌿 ร่างทรงพนไพรเก็บได้ฟรี: <b>${it.icon} ${it.name} x1</b>`);
      }
      const benchHeal = MasterEngine.getBenchPostBattleHeal();
      if (benchHeal > 0 && GameState.bench.length > 0) {
        GameState.bench.forEach(b => {
          if (b && b.hp > 0) b.hp = Math.min(b.maxHp, b.hp + Math.round(b.maxHp * benchHeal));
        });
        bonusNotes.push(`🍃 ลมปราณพักฟื้น: เร้นภพในกรุฟื้นฟู HP +15%`);
      }
    }

    const postHealPct = (typeof MetaEngine !== 'undefined') ? MetaEngine.getPostBattleHealPct() : 0;
    if (postHealPct > 0) {
      GameState.team.forEach(s => {
        if (s && s.hp > 0) {
          s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * postHealPct));
        }
      });
      bonusNotes.push(`🧿 พรคุ้มครองบรรพชน: ทีมที่รอดชีวิตฟื้นฟู HP +${Math.round(postHealPct * 100)}%`);
    }

    GameState.team.forEach(s => {
      if (s.hp <= 0) s.hp = Math.max(1, Math.round(s.maxHp * 0.25));
      s.buffs = []; s.debuffs = []; s.statuses = []; s.cooldowns = {};
      s.hunterMarked = false; s.hunterMarkSeal = false;
      const res = grantSpiritXp(s, xpGain);
      if (res.leveledUp) {
        if (typeof MetaEngine !== 'undefined') {
          s._metaHpApplied = false;
          MetaEngine.applyHpBonusToSpirit(s, true);
        }
        if (typeof MasterEngine !== 'undefined' && typeof MasterEngine.applyParagonHpToSpirit === 'function') {
          s._paragonHpStacksApplied = 0;
          MasterEngine.applyParagonHpToSpirit(s);
        }
        let msg = `⬆️ <b>${s.name}</b> เลเวลอัพเป็น Lv.${res.newLevel}!`;
        if (res.pointsGained > 0) msg += ` (+${res.pointsGained} แต้มอิสระ)`;
        if (res.newSkills.length > 0) msg += ` ปลดล็อกท่า: <span class="text-cyan-300">${res.newSkills.map(n => n.name).join(', ')}</span>`;
        levelNotes.push(msg);
      }
    });

    GameState.bench.forEach(s => {
      if (!s) return;
      s.buffs = []; s.debuffs = []; s.statuses = []; s.cooldowns = {};
      const res = grantSpiritXp(s, Math.round(xpGain * 0.65));
      if (res.leveledUp) {
        if (typeof MetaEngine !== 'undefined') {
          s._metaHpApplied = false;
          MetaEngine.applyHpBonusToSpirit(s, true);
        }
        if (typeof MasterEngine !== 'undefined' && typeof MasterEngine.applyParagonHpToSpirit === 'function') {
          s._paragonHpStacksApplied = 0;
          MasterEngine.applyParagonHpToSpirit(s);
        }
        let msg = `📦 <b>${s.name}</b> (ในกรุ) เลเวลอัพเป็น Lv.${res.newLevel}!`;
        if (res.pointsGained > 0) msg += ` (+${res.pointsGained} แต้มอิสระ)`;
        if (res.newSkills.length > 0) msg += ` ปลดล็อกท่า: <span class="text-cyan-300">${res.newSkills.map(n => n.name).join(', ')}</span>`;
        levelNotes.push(msg);
      }
    });

    const vowMsg = (typeof VowEngine !== 'undefined' && VowEngine.claimReward) ? VowEngine.claimReward(totalGold) : '';
    SaveManager.save();

    const html = `
      <div class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-amber-400/60 rounded-2xl max-w-md w-full p-5 text-center shadow-2xl">
          <h3 class="text-2xl font-bold text-amber-300 mb-2">🏆 ชัยชนะ!</h3>
          <p class="text-sm text-slate-200 mb-2">
            ได้รับ <b>+${totalGold} 💰</b> • <b>+${karmaGain} ⭐ บารมี</b> • <b>+${xpGain} XP</b>${xpMult > 1 ? ` <span class="text-purple-300 text-xs">(+${Math.round((xpMult - 1) * 100)}%)</span>` : ''}
          </p>
          ${bonusNotes.length > 0 ? `
            <div class="text-left text-xs bg-amber-950/60 border border-amber-500/40 rounded-xl p-2.5 my-2 space-y-1 text-amber-100">
              ${bonusNotes.map(n => `<div>${n}</div>`).join('')}
            </div>
          ` : ''}
          ${levelNotes.length > 0 ? `
            <div class="text-left text-xs bg-emerald-950/70 border border-emerald-500/40 rounded-xl p-3 my-2 space-y-1 text-emerald-100">
              ${levelNotes.map(n => `<div>${n}</div>`).join('')}
              <div class="text-[11px] text-amber-200 pt-1">* กดปุ่ม "ทีม & กรุ" บนแผนที่เพื่ออัพแต้มอิสระหรือสลับท่าใหม่</div>
            </div>
          ` : ''}
          ${vowMsg ? `<p class="text-xs text-indigo-200 bg-indigo-950/80 border border-indigo-500/40 rounded-lg p-2 my-2">${vowMsg}</p>` : ''}
          <button onclick="UI.closeModal(); MapEngine.completeCurrentNode();"
            class="mt-4 w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 font-bold text-slate-950">
            เดินทางต่อ
          </button>
        </div>
      </div>
    `;
    UI.showModal(html);
  },

  handleDefeat() {
    this.state.active = false;
    this.state.banner = null;
    this.state.overdriveArmed = false;

    const activeSlot = (typeof SaveManager !== 'undefined' && SaveManager.getActiveSlot) ? SaveManager.getActiveSlot() : 1;
    const reward = (typeof MetaEngine !== 'undefined') ? MetaEngine.grantRunRewards('defeat') : null;
    if (typeof SaveManager !== 'undefined') SaveManager.clear(activeSlot);

    const html = `
      <div class="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-rose-500/60 rounded-3xl max-w-md w-full p-6 text-center shadow-2xl">
          <h3 class="text-2xl font-extrabold text-rose-400 mb-1">💀 ปราชัย...</h3>
          <p class="text-xs text-slate-300 mb-4">เร้นภพทั้งหมดของคุณหมดสภาพการต่อสู้แล้ว (ล้างเซฟช่อง #${activeSlot} อัตโนมัติ แต่พลังถาวรยังคงอยู่)</p>

          ${reward ? `
            <div class="text-left bg-purple-950/50 border border-purple-400/50 rounded-2xl p-3.5 mb-4 space-y-1.5 text-xs">
              <div class="font-bold text-purple-200 text-sm flex items-center justify-between border-b border-purple-500/30 pb-1.5">
                <span>🔮 ได้รับญาณบารมีถาวร</span>
                <span class="text-base text-amber-300">+${reward.total} 🔮</span>
              </div>
              <div class="flex justify-between text-slate-300"><span>• ผ่านด่าน (${reward.floorsCleared} ชั้น)</span><span>+${reward.floorPts} 🔮</span></div>
              <div class="flex justify-between text-slate-300"><span>• ชนะการต่อสู้ (${reward.wins} ครั้ง)</span><span>+${reward.winPts} 🔮</span></div>
              <div class="flex justify-between text-slate-300"><span>• สะกดเร้นภพสำเร็จ (${reward.captured} ตน)</span><span>+${reward.capPts} 🔮</span></div>
              ${reward.bosses > 0 ? `<div class="flex justify-between text-amber-200"><span>• ปราบบอสประจำบท (${reward.bosses} ตน)</span><span>+${reward.bossPts} 🔮</span></div>` : ''}
              ${reward.consolation > 0 ? `<div class="flex justify-between text-emerald-300"><span>• โบนัสปลอบใจนักเดินทาง</span><span>+${reward.consolation} 🔮</span></div>` : ''}
              <div class="pt-1.5 border-t border-purple-500/30 flex justify-between font-bold text-purple-200">
                <span>ยอดญาณบารมีสะสมทั้งหมด</span>
                <span>${reward.newBalance} 🔮</span>
              </div>
            </div>
          ` : ''}

          <div class="space-y-2.5">
            ${reward ? `
              <button onclick="UI.closeModal(); MetaEngine.openShrineModal('postDefeat');"
                class="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 font-extrabold text-slate-950 shadow-lg transition">
                🏛️ ไปยังหอบรรพตบะ (อัปเกรดพรถาวร)
              </button>
            ` : ''}
            <button onclick="UI.closeModal(); UI.renderTitleScreen();"
              class="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-slate-200 text-sm">
              🏠 กลับสู่หน้าแรก
            </button>
          </div>
        </div>
      </div>
    `;
    UI.showModal(html);
  }
};