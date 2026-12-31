'use strict';
window.ENABLE_ONLINE_PVP = false;

window.LocalEngine = (() => {
  const SAVE_KEY = 'class_duel_save';
  const { C, K, cardCost, stages, chapters, pets, bonds, link, wheel, strong, weak, roster, monsters, mix, draw, protectOpeningHand, startMatch, playCard, finish, bot, project } = Duel;
  const TX = window.Tactics;
  const META = window.DuelMeta || { pages: {}, classes: [], cards: {}, skills: [], rates: [[6000,3000,850,150,0],[6000,3000,850,150,0],[7000,2500,475,0,25]] };

  // Merge skill cards from META into Duel.K immediately
  if (META.cards) { Object.assign(K, META.cards); for (const k of Object.keys(META.cards)) K[k].e = cardCost(K[k]); }

  const todayStr = () => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };


  // ---------- DAILY & WEEKLY COMMISSIONS (UTC+8 05:00 Reset) ----------
  const COMMISSION_POOL = [
    { id: 'win_1', stat: 'win', target: 1, zh: '贏得 1 場對戰', en: 'Win 1 battle' },
    { id: 'win_2', stat: 'win', target: 2, zh: '贏得 2 場對戰', en: 'Win 2 battles' },
    { id: 'win_3', stat: 'win', target: 3, zh: '贏得 3 場對戰', en: 'Win 3 battles' },
    { id: 'combo_2', stat: 'combo', target: 2, zh: '觸發 2 次連段', en: 'Trigger 2 Combos' },
    { id: 'combo_4', stat: 'combo', target: 4, zh: '觸發 4 次連段', en: 'Trigger 4 Combos' },
    { id: 'play_8', stat: 'play', target: 8, zh: '在戰鬥中打出 8 張牌', en: 'Play 8 cards in battle' },
    { id: 'play_15', stat: 'play', target: 15, zh: '在戰鬥中打出 15 張牌', en: 'Play 15 cards in battle' },
    { id: 'block_10', stat: 'block', target: 10, zh: '以護甲或閃避擋下 10 點傷害', en: 'Block or dodge 10 damage' },
    { id: 'dmg_30', stat: 'dmg', target: 30, zh: '累計造成 30 點傷害', en: 'Deal 30 total damage' },
    { id: 'dmg_60', stat: 'dmg', target: 60, zh: '累計造成 60 點傷害', en: 'Deal 60 total damage' },
    { id: 'boss_1', stat: 'boss', target: 1, zh: '擊敗 1 位首領魔物', en: 'Defeat 1 Boss stage' },
    { id: 'elem_2', stat: 'elem', target: 2, zh: '觸發 2 次屬性相剋攻擊', en: 'Trigger Elemental Advantage 2x' },
    { id: 'summon_1', stat: 'summon', target: 1, zh: '進行 1 次星石召喚', en: 'Perform 1 Summon' },
    { id: 'hp50_1', stat: 'hp50', target: 1, zh: '以 50% 以上生命贏得 1 場勝利', en: 'Win a battle with ≥50% HP' },
    { id: 'shield_3', stat: 'shield', target: 3, zh: '打出 3 張防禦或閃避牌', en: 'Play 3 Defense/Dodge cards' },
    { id: 'buff_2', stat: 'buff', target: 2, zh: '打出 2 張強化牌', en: 'Play 2 Buff/Boost cards' },
    { id: 'heal_10', stat: 'heal', target: 10, zh: '在戰鬥中累計回復 10 點生命', en: 'Restore 10 HP in battle' },
    { id: 'fast_1', stat: 'fast', target: 1, zh: '在 8 回合內贏得 1 場討伐', en: 'Win a stage in ≤8 turns' }
  ];

  function shiftedCommissionDate(now = new Date()) {
    // UTC+8 minus 5 hours = UTC+3 (so 05:00 UTC+8 is 00:00 UTC+3)
    return new Date(now.getTime() + 3 * 3600 * 1000);
  }
  function commissionDayKey(now = new Date()) {
    const d = shiftedCommissionDate(now);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function commissionWeekKey(now = new Date()) {
    const d = shiftedCommissionDate(now);
    const day = d.getUTCDay() || 7; // Mon=1 .. Sun=7
    const mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - (day - 1)));
    return mon.getUTCFullYear() + '-' + String(mon.getUTCMonth() + 1).padStart(2, '0') + '-' + String(mon.getUTCDate()).padStart(2, '0');
  }
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function pickDailyQuests(dayKey) {
    let seed = hashSeed('moonlight-daily-' + dayKey);
    const rand = () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const pool = [...COMMISSION_POOL];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = [];
    const usedStats = new Set();
    for (const q of pool) {
      if (usedStats.has(q.stat)) continue;
      usedStats.add(q.stat);
      picked.push({ id: q.id, progress: 0, claimed: false });
      if (picked.length === 3) break;
    }
    return picked;
  }
  function defaultCommissions() {
    const dayKey = commissionDayKey();
    const weekKey = commissionWeekKey();
    return {
      dayKey, weekKey,
      quests: pickDailyQuests(dayKey),
      bonusClaimed: false,
      rerollsLeft: 1,
      weeklyDone: 0,
      weeklyClaimed: false
    };
  }
  function ensureCommissions() {
    if (!store.me.commissions || !Array.isArray(store.me.commissions.quests) || store.me.commissions.quests.length !== 3) {
      store.me.commissions = defaultCommissions();
      return true;
    }
    let changed = false;
    const dk = commissionDayKey(), wk = commissionWeekKey();
    if (store.me.commissions.dayKey !== dk) {
      store.me.commissions.dayKey = dk;
      store.me.commissions.quests = pickDailyQuests(dk);
      store.me.commissions.bonusClaimed = false;
      store.me.commissions.rerollsLeft = 1;
      changed = true;
    }
    if (store.me.commissions.weekKey !== wk) {
      store.me.commissions.weekKey = wk;
      store.me.commissions.weeklyDone = 0;
      store.me.commissions.weeklyClaimed = false;
      changed = true;
    }
    return changed;
  }
  function trackCommissions(deltas) {
    ensureCommissions();
    let dirty = false;
    for (const item of store.me.commissions.quests) {
      if (item.claimed) continue;
      const def = COMMISSION_POOL.find((x) => x.id === item.id);
      if (!def) continue;
      const add = deltas[def.stat] || 0;
      if (add > 0 && item.progress < def.target) {
        item.progress = Math.min(def.target, item.progress + add);
        dirty = true;
      }
    }
    if (dirty) persist();
  }

  function defaultMe() {
    return {
      coins: 10, guestCoins: 10, stars: StarGain.start, wins: 0, played: 0,
      owned: [], xp: {}, skills: {}, pets: {}, wardrobe: {}, load: {}, bonds: {},
      pity: [0, 0], rev: 1,
      journey: { open: 0, score: {}, loss: {}, titles: [], stamps: 0, streak: 0, food: 0, fp: 0, rolls: 0, paired: [] },
      version: 2, hunt: 0, firstClears: [], starter: false,
      date: todayStr(), daily: 0, first: false, claimed: false,
      adPulls: 0,
      tutorialDone: false,
      tutorialRewarded: false,
      commissions: defaultCommissions(),
      guidedOnboardingV1Done: false,
      stamina: { cur: 60, max: 60, updatedAt: Date.now() }
    };
  }

  const say2 = (zh, en) => window.I18n?.t(zh, en) || zh;
  const warn = (msg) => setTimeout(() => { try { window.V3Home?.toast?.(msg); } catch (_) {} }, 1800);
  const okSave = (r) => !!(r && r.me && typeof r.me === 'object' && !Array.isArray(r.me) && (r.me.version == null || Number(r.me.version) >= 1));
  const disk = { get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (_) { return false; } } };
  // Never throw a save away: an unreadable one is kept aside and the last good copy is used instead.
  function readSave() {
    const raw = window.PlatformSDK?.storage?.get(SAVE_KEY, null);
    if (okSave(raw)) { if ((raw.me.rev || 0) > 1) disk.set(SAVE_KEY + '_bak', JSON.stringify(raw)); return raw; }
    const text = disk.get(SAVE_KEY);
    if (!text) return raw;
    disk.set(SAVE_KEY + '_broken', text);
    let bak = null;
    try { bak = JSON.parse(disk.get(SAVE_KEY + '_bak')); } catch (_) {}
    if (okSave(bak)) { warn(say2('存檔讀取失敗，已改用上一份備份', 'Your save could not be read. The last backup was restored')); return bak; }
    warn(say2('存檔讀取失敗，原始檔已保留在這台裝置', 'Your save could not be read. The original was kept on this device'));
    return raw;
  }

  function loadSave() {
    const raw = readSave();
    let loaded;
    if (okSave(raw)) {
      const def = defaultMe();
      const me = { ...def, ...raw.me, version: 2, journey: { ...def.journey, ...(raw.me.journey || {}) }, commissions: raw.me.commissions && Array.isArray(raw.me.commissions.quests) ? { ...def.commissions, ...raw.me.commissions } : def.commissions };
      loaded = { ...raw, me, history: Array.isArray(raw.history) ? raw.history.slice(0, 50) : [] };
    } else {
      loaded = { me: defaultMe(), history: [] };
    }
    // Class Duel V3: backward-compatible v2 -> v3 migration (keeps me.version = 2 for legacy readers)
    if (window.ClassDuelV3?.migrateSaveV3) { try { loaded = window.ClassDuelV3.migrateSaveV3(loaded) || loaded; } catch (e) { console.warn('V3 migration skipped', e); } }
    for (const k of ['stars', 'coins']) loaded.me[k] = Math.max(0, Math.floor(Number(loaded.me[k])) || 0);
    // New chapters open for saves that had already finished the last one.
    { const j = loaded.me.journey; while (j && j.open < Duel.LAST && j.score?.[j.open]) j.open++; }
    // The page was closed in the middle of a stage: give the stamina back.
    if (loaded.me.openRun > 0) {
      const st = loaded.me.stamina;
      if (st && Number.isFinite(Number(st.cur))) st.cur = Math.min(90, Number(st.cur) + Math.min(10, loaded.me.openRun));
      warn(say2('上一場沒打完，已退回 ' + Math.min(10, loaded.me.openRun) + ' 點月光值', 'Your last battle was interrupted. ' + Math.min(10, loaded.me.openRun) + ' Stamina returned'));
      delete loaded.me.openRun;
    }
    return loaded;
  }

  let store = loadSave();
  // Another tab saved after this one: stop writing here, or the older copy would overwrite the newer one.
  let stale = false, warnedFull = false;
  window.addEventListener('storage', (e) => {
    if (e.key !== SAVE_KEY || !e.newValue || stale) return;
    stale = true;
    const d = document.createElement('dialog');
    d.id = 'cdStale'; d.setAttribute('aria-label', say2('遊戲已在另一個分頁開啟', 'Game open in another tab'));
    d.innerHTML = '<h2>' + say2('遊戲已在另一個分頁開啟', 'Game open in another tab') + '</h2><p>' + say2('為了保護進度，這個分頁先停止存檔。', 'To protect your progress, this tab has stopped saving.') + '</p><button type="button">' + say2('在這裡繼續玩', 'Play here') + '</button>';
    d.addEventListener('cancel', (x) => x.preventDefault());
    d.querySelector('button').onclick = () => location.reload();
    document.body.append(d); d.showModal();
  });

  // ---------- MOONLIGHT STAMINA (月光值) ----------
  const STAMINA_MAX = 60, STAMINA_REGEN_MS = 360000, STAMINA_OVERFLOW = 30;
  function staminaState() {
    const me = store.me;
    if (!me.stamina || typeof me.stamina !== 'object') me.stamina = { cur: STAMINA_MAX, max: STAMINA_MAX, updatedAt: Date.now() };
    const st = me.stamina;
    st.max = STAMINA_MAX;
    st.cur = Math.max(0, Math.floor(Number(st.cur) || 0));
    if (!Number.isFinite(st.updatedAt)) st.updatedAt = Date.now();
    return st;
  }
  function regenStamina() {
    const st = staminaState();
    const now = Date.now();
    let changed = false;
    if (st.cur >= st.max) {
      if (now - st.updatedAt > 1000) { st.updatedAt = now; changed = true; }
    } else {
      const elapsed = now - st.updatedAt;
      if (elapsed >= STAMINA_REGEN_MS) {
        const gained = Math.floor(elapsed / STAMINA_REGEN_MS);
        st.cur = Math.min(st.max, st.cur + gained);
        st.updatedAt = st.cur >= st.max ? now : st.updatedAt + gained * STAMINA_REGEN_MS;
        changed = true;
      } else if (elapsed < 0) { st.updatedAt = now; changed = true; }
    }
    return changed;
  }
  function guidedTutorialActive() { return !store.me.guidedOnboardingV1Done; }
  function staminaCostFor(questIdx) {
    const q = Number(questIdx) || 0;
    if (q === 0 && guidedTutorialActive()) return 0;
    return stages[q]?.boss ? 10 : 5;
  }
  function staminaShortError(questIdx) {
    regenStamina();
    const cost = staminaCostFor(questIdx);
    if (staminaState().cur >= cost) return null;
    return { error: window.I18n?.t('月光值不足，請先補充月光值', 'Not enough Stamina — refill first') || 'Not enough Stamina', staminaShort: true, quest: Number(questIdx) || 0, cost };
  }
  function spendStamina(questIdx) {
    regenStamina();
    const st = staminaState();
    const cost = staminaCostFor(questIdx);
    if (cost > 0) {
      if (st.cur >= st.max) st.updatedAt = Date.now();
      st.cur = Math.max(0, st.cur - cost);
    }
    if (room) { room.staminaSpent = cost; room.staminaRefunded = 0; }
    persist();
    return cost;
  }
  function refundStaminaOnLoss() {
    if (!room || room.mode !== 'quest') return;
    const spent = room.staminaSpent || 0;
    if (!spent || room.staminaRefunded) return;
    const full = room.quest <= 1;
    const refund = full ? spent : Math.floor(spent * 0.5);
    const st = staminaState();
    st.cur = Math.min(st.max + STAMINA_OVERFLOW, st.cur + refund);
    room.staminaRefunded = refund;
    if (room.reward) { room.reward.staminaRefund = refund; room.reward.staminaRefundFull = full; room.reward.staminaSpent = spent; }
  }
  let room = null;
  let roomCounter = 1;

  function persist() {
    if (stale) return;
    if (room && room.mode === 'quest' && room.phase === 'play' && room.staminaSpent) store.me.openRun = room.staminaSpent; else delete store.me.openRun;
    store.me.rev = (store.me.rev || 0) + 1;
    if (window.ClassDuelV3?.syncBeforePersist) { try { window.ClassDuelV3.syncBeforePersist(store.me); } catch (_) {} }
    const payload = { me: store.me, history: store.history.slice(0, 50) };
    for (const k of Object.keys(store)) if (k !== 'me' && k !== 'history') payload[k] = store[k];
    const ok = window.PlatformSDK?.storage?.set(SAVE_KEY, payload);
    if (ok === false && !warnedFull) { warnedFull = true; warn(say2('這個瀏覽器無法存檔，關掉後進度會消失', 'This browser cannot save. Progress will be lost when you close it')); }
  }

  function checkDaily() {
    if (ensureCommissions()) persist();
    const today = todayStr();
    if (store.me.date !== today) {
      store.me.date = today;
      store.me.daily = 0;
      store.me.first = false;
      store.me.claimed = false;
      store.me.adPulls = 0;
      store.me.stars += StarGain.login;
      persist();
      return window.I18n?.t('每日登入獎勵 +' + StarGain.login + ' 星石', 'Daily Login Bonus: +' + StarGain.login + ' Starstones') || '+' + StarGain.login + ' Starstones';
    }
    return null;
  }

  const lvl = (cl) => Math.min(60, window.V3Heroes.getProg(cl, store.me).lv);
  const syncHeroLv = (cl) => Math.min(60, window.V3Heroes.ensureProg(store.me, cl).lv);

  function buildKit(cl, isFair = false, isRank = false) {
    const c = C[cl];
    if (isFair) return { bonus: 0, deck: [...c.deck], pet: -1, petLv: 0, up: 0, skin: store.me.load[cl]?.skin || 0 };
    const lv = lvl(cl);
    const load = store.me.load[cl] || {};
    const v3Combat = (!isFair && window.V3Heroes) ? window.V3Heroes.getCombatBonus(cl, store.me) : null;
    const bonus = Math.min(Math.floor(lv / 5), isRank ? 3 : 6) + (v3Combat?.hpBonus || 0);
    const deck = [...c.deck];
    const slots = [5, 15, 25].filter((x) => lv >= x).length;
    const eqSkills = (load.skill || []).slice(0, slots);
    const replacePos = [0, 5, 10];
    eqSkills.forEach((sid, idx) => {
      const skLv = isRank ? 1 : (store.me.skills[sid] || 1);
      const cardKey = 's' + sid + '_' + skLv;
      if (K[cardKey] && replacePos[idx] < deck.length) deck[replacePos[idx]] = cardKey;
    });
    const pet = load.pet >= 0 && store.me.pets[load.pet] ? load.pet : -1;
    const petLv = pet >= 0 ? (isRank ? Math.min(3, store.me.pets[pet]) : store.me.pets[pet]) : 0;
    return { bonus, deck, pet, petLv, up: petLv >= 3 ? 1 : 0, skin: load.skin || 0, v3Combat };
  }

  function snapshot(extra = {}) {
    let roomView = null;
    if (room) {
      if (room.mode === 'quest') {
        roomView = structuredClone(room);
      } else {
        roomView = {
          ...room,
          game: room.game ? project(room.game, room.mine, !room.shield) : null
        };
      }
    }
    return {
      me: structuredClone(store.me),
      room: roomView,
      history: store.history.slice(0, 50),
      meta: { ...META, commissionsPool: COMMISSION_POOL },
      ...extra
    };
  }

  // ---------- QUEST ENGINE (adventure stages) ----------
  const stageOf = (r) => r.stageData || stages[r.quest];
  // Who may fight: heroes you own, or the starting Fighter while you own nobody.
  const mayUse = (cl) => Number.isInteger(cl) && cl >= 0 && cl < 100 && !!C[cl] && (store.me.owned.includes(cl) || (!store.me.owned.length && cl === 0));
  const wholeNo = (v) => (v == null || v === '' || typeof v === 'object' ? NaN : Number(v));
  // Returns an error to show, or null when this battle may start.
  function startError(kind, n, cl, companion) {
    const list = kind === 'hunt' ? monsters : stages, open = kind === 'hunt' ? store.me.hunt || 0 : store.me.journey.open || 0;
    if (!Number.isInteger(n) || n < 0 || n >= list.length) return { error: say('找不到這一關', 'This stage does not exist') };
    if (n > open) return { error: say('這一關還沒解鎖，先打完前面的關卡', 'This stage is locked. Clear the earlier ones first') };
    if (!mayUse(cl)) return { error: say('你還沒有這位英雄', 'You do not own this hero yet') };
    if (companion != null && !mayUse(companion)) return { error: say('你還沒有這位同伴', 'You do not own this companion yet') };
    return null;
  }
  function makeQuestUnit(cl, fairLv = 0) {
    const c = C[cl];
    const lv = fairLv || lvl(cl);
    const kit = buildKit(cl, !!fairLv, false);
    const pw = fairLv ? 1 : window.V3Heroes?.battlePower?.(cl) || 1;
    const max = fairLv || !kit.v3Combat ? c.h + (lv - 1) * 2 + (kit.v3Combat?.hpBonus || 0) : window.V3Heroes.battleHp(cl, lv, kit.v3Combat.hpBonus);
    const bIdx = kit.pet >= 0 ? link(cl, kit.pet) : -1;
    const same = kit.pet >= 0 && pets[kit.pet][4] === c.el;
    const k = fairLv ? 1 : 1 + (lv - 1) / 15, limit = Math.round((bIdx === 3 ? 14 : 10) * k);
    const u = {
      cl, lv, k, pw, max, hp: max, ar: Math.min(limit, kit.v3Combat?.startArmor || 0), limit,
      bo: 0, wk: 0, dg: 0, evades: kit.pet === 3 ? (bIdx === 6 ? 2 : 1) : 0,
      ps: 0, h: [], dk: mix([...kit.deck]), ds: [], left: 0,
      turns: 0, skin: kit.skin || 0, pet: kit.pet, petLv: kit.petLv, same, b: bIdx,
      spent: false, frozen: -1, web: -1, attacks: 0, kit,
      energy: 3, maxEnergy: 3,
      turnSetups: { buff: false, shield: false, debuff: false },
      attacksThisTurn: 0
    };
    petStart(u, kit.pet);
    draw(u, kit.pet === 4 ? (petStage(kit.petLv) === 3 ? 6 : 5) : 4, Math.random);
    protectOpeningHand(u, Math.random);
    u.left = u.dk.length;
    return u;
  }

  // Pets grow at Lv.3 and Lv.5; their numbers also follow the hero's level, so they matter in late chapters.
  const petStage = (lv) => (lv >= 5 ? 3 : lv >= 3 ? 2 : 1);
  const petPow = (u, base) => Math.max(1, Math.round(base * [1, 1.5, 2][petStage(u.petLv) - 1] * (u.k || 1) * (u.same ? 1.5 : 1)));
  function petStart(u, pet) { // what a pet gives when the battle opens
    const st = petStage(u.petLv); if (pet < 0) return u;
    if (pet === 1) u.ar = Math.min(u.limit, u.ar + petPow(u, 4));
    if (pet === 3 && st >= 2) u.ar = Math.min(u.limit, u.ar + petPow(u, 1));
    if (pet === 3 && st >= 3) u.evades++;
    if (pet === 4 && st >= 2) u.energy++;
    return u;
  }

  function planEnemyIntent(s, e, t, units) {
    const alive = units.map((u, idx) => (u.hp > 0 ? idx : -1)).filter((i) => i >= 0);
    const target = alive.length ? alive[Math.floor(Math.random() * alive.length)] : 0;
    // Enrage starts from Chapter 2 onward only (no Round-12 enrage in Chapter 1)
    const rage = s.ch > 0 && t >= 12 ? (t - 11) * 2 : 0;
    const isBig = (s.boss || s.wager) && t % 4 === 0;
    const fl = Math.floor(s.attack);
    const baseAtk = fl + (t % 2 === 0 && (s.attack - fl) >= 0.5 ? 1 : 0);
    let dmg = isBig ? (units.length > 1 ? s.partyBig : s.moves[3]) : baseAtk;
    // From chapter 2 on, every third round is a wind-up shown a full turn ahead: block it, weaken it, or win first.
    const f = s.wager ? 1 : Math.max(1, s.attack / 5.5), heavy = s.ch > 0 && !s.wager && !s.boss && t % 3 === 0;
    if (heavy) dmg = Math.round(dmg * 2.6); else if (s.ch > 0 && !s.wager && !isBig) dmg = Math.max(1, Math.round(dmg * .85));
    dmg += Math.round(rage * f);
    if (s.index === 8 && e.hp <= e.max / 2) dmg += Math.round(2 * f);
    if (s.index === 20 && e.hp <= e.max / 2) dmg += Math.round(2 * f);
    if (s.index === 10 && t === 1) dmg += Math.round(2 * f);
    const pack = (s.index === 9 && e.phase2) ? Math.round(2 * f) : 0;
    const shield = s.wager ? (t % 4 === 3 ? 6 : 0) : Math.round(f * ((s.index === 7 && t % 3 === 0) ? 3
      : (s.index === 11 || s.index === 14) ? (units.length > 1 && s.index === 14 ? 3 : 1)
      : (s.index === 23 && t % 2 === 0 || s.index === 26 && t % 2 === 0) ? 3 : (s.index === 28 && t % 3 === 0) ? 2 : 0));
    const heal = (s.index === 2 && (t === 3 || t === 6)) ? 2
      : (s.index === 18 && t % 3 === 0) ? Math.round(4 * f) : 0;
    const debuff = s.wager ? (t % 4 === 1 && t > 1 ? s.debuff : '') : (s.index === 15 && t % 2 === 0) ? 'poison'
      : ((s.index === 12 || s.index === 16 || s.index === 28) && t % 3 === 0) ? 'weak'
      : ((s.index === 1 && t % 2 === 0) || s.index === 6 || s.index === 27) ? 'drain' : '';
    const moveName = isBig || heavy ? s.moves[2] : (t % 2 === 0 ? s.moves[1] : s.moves[0]);
    return { name: moveName, damage: Math.max(0, dmg), big: isBig || heavy, aoe: isBig && units.length > 1, target, pack, shield, heal, debuff };
  }

  function startQuest(questIdx, cl, companion = null) {
    const s = stages[questIdx];
    const units = [makeQuestUnit(cl)];
    if (companion != null && companion !== cl && C[companion]) units.push(makeQuestUnit(companion));
    const maxHp = units.length > 1 ? s.partyHp : s.hp;
    const enemy = {
      el: s.el, max: maxHp, hp: maxHp,
      ar: questIdx === 3 ? 4 : questIdx === 21 ? 5 : questIdx === 26 ? 8 : 0,
      dg: (questIdx === 5 || questIdx === 17) ? 1 : 0,
      ps: 0, wk: 0, skip: 0, phase2: false, parts: null, egg: null, turns: 0
    };
    const g = {
      quest: true, t: 1, cur: 0, online: false, ai: units.length > 1,
      rescued: false, guard: -1, log: [[1, s.name + ' vs ' + C[cl].n]],
      p: units, enemy, next: planEnemyIntent(s, enemy, 1, units),
      won: false, reason: '', last: null, remaining: 20000, seq: 0, events: []
    };
    TX.initGame(g, s, store.me);
    room = {
      id: 'q' + (roomCounter++), mode: 'quest', quest: questIdx,
      phase: 'play', round: 1, seq: 1, mine: 0, game: g, reward: null,
      adDoubled: false, adRevived: false, adRedrawn: false
    };
    spendStamina(questIdx);
  }

  // Direct damage outside a card's own hits (ticks, sprites, class finishers).
  function strikeEnemy(e, n, partIdx = 0) {
    const before = e.hp, block = Math.min(e.ar, n), left = n - block;
    e.ar -= block;
    if (e.parts) {
      const pi = e.parts[partIdx] > 0 ? partIdx : (e.parts[0] > 0 ? 0 : 1);
      e.parts[pi] = Math.max(0, e.parts[pi] - left);
      e.hp = e.parts[0] + e.parts[1];
    } else e.hp = Math.max(0, e.hp - left);
    return { amount: before - e.hp, block, hp: e.hp, ar: e.ar };
  }

  // ---------- WEEKLY BOSS (每週首領; numbers and rewards live in weekly.js) ----------
  function weekly() {
    const m = store.me, wk = window.Weekly.weekNo();
    if (!m.weekly || typeof m.weekly !== 'object') m.weekly = { top: 0, weeks: 0 };
    const x = m.weekly;
    x.top = Math.max(0, Math.min(window.Weekly.TIERS.length, Math.floor(Number(x.top)) || 0));
    if (x.week !== wk || !Array.isArray(x.clear)) { x.week = wk; x.clear = []; x.best = {}; }
    return x;
  }
  function startWeekly(tier, cl) {
    const x = weekly(), s = window.Weekly.stage(tier, x.week), u = makeQuestUnit(cl);
    const enemy = { el: s.el, max: s.hp, hp: s.hp, ar: 0, dg: 0, ps: 0, wk: 0, skip: 0, phase2: false, parts: null, egg: null, turns: 0 };
    const g = { quest: true, t: 1, cur: 0, online: false, ai: false, rescued: false, guard: -1, log: [[1, s.name + ' vs ' + C[cl].n]], p: [u], enemy, next: planEnemyIntent(s, enemy, 1, [u]), won: false, reason: '', last: null, remaining: 20000, seq: 0, events: [], rule: s.rule };
    TX.initGame(g, s, store.me);
    if (g.rule === 'guard') u.ar = Math.min(u.limit, u.ar + TX.ruleArmor(u));
    room = { id: 'k' + Date.now().toString(36), mode: 'quest', quest: -1, stageData: s, weekly: { week: x.week, tier }, phase: 'play', round: 1, seq: 1, mine: 0, game: g, reward: null, adDoubled: false, adRevived: true, adRedrawn: true };
  }
  function finishWeekly(won, reason) {
    const g = room.game, s = stageOf(room), me = store.me, p0 = g.p[0], fled = reason === '主動認輸', x = me.weekly, W = window.Weekly;
    room.phase = 'over'; g.won = won; g.reason = reason;
    const r = { weekly: true, ore: 0, core: 0, gold: 0, stars: 0, xp: 0, paid: [], relics: [], marks: 0 };
    if (!fled) { me.played++; me.daily++; }
    if (won) {
      me.wins++; me.first = true;
      if (!x.clear.some(Boolean)) x.weeks = (x.weeks || 0) + 1;
      const mats = me.materials && typeof me.materials === 'object' ? me.materials : (me.materials = {});
      for (let i = 0; i <= s.tier; i++) if (!x.clear[i]) {
        const t = W.TIERS[i]; x.clear[i] = true; r.paid.push(i);
        for (const k of ['ore', 'core', 'gold', 'stars']) r[k] += t[k];
        if (t.relic) { const y = rel(); if (y.bag.length < WG.BAG) { const id = pickRelic(t.relic); y.bag.push(newRelic(id)); if (!y.seen.includes(id)) y.seen.push(id); r.relics.push(id); } else { y.marks += WG.WINMARK[t.relic]; r.marks += WG.WINMARK[t.relic]; } }
      }
      mats.weaponOre = (Number(mats.weaponOre) || 0) + r.ore; mats.weaponCore = (Number(mats.weaponCore) || 0) + r.core;
      me.coins += r.gold; me.stars += r.stars;
      if (r.paid.length) { r.xp = 40 + s.tier * 20; me.xp[p0.cl] = (me.xp[p0.cl] || 0) + r.xp; syncHeroLv(p0.cl); }
      if (!x.best[s.tier] || g.t < x.best[s.tier]) { x.best[s.tier] = g.t; r.record = true; }
      if (s.tier + 1 > x.top) { x.top = s.tier + 1; if (x.top < W.TIERS.length) r.opened = x.top; }
      bounty('react5', g.reactions || 0);
      trackCommissions({ win: 1, boss: 1, hp50: p0.hp >= p0.max / 2 ? 1 : 0, fast: g.t <= 8 ? 1 : 0 });
    }
    room.reward = r;
    persist();
  }

  // ---------- RELIC DUEL (遺物對決, single-player edition) ----------
  const WG = { LV: 10, DAILY: 20,
    // Nothing is ever staked or lost. The first TAKE wins a day hand over the rival's relic, later wins pay Moon Marks.
    TAKE: 3, WINMARK: [8, 14, 24, 40], GUARD: [0, .06, .14, .22], // a rarer relic has a tougher keeper (HP)
    // Table ranks: points to enter, rival HP bonus, one-time reward. Points never fall below a rank already reached.
    RANKS: [{ at: 0, hp: 0 }, { at: 60, hp: 0.02, stars: 30, relic: 0 }, { at: 160, hp: 0.04, stars: 40, relic: 1 }, { at: 300, hp: 0.06, stars: 50, relic: 1 }, { at: 480, hp: 0.08, stars: 60, relic: 2 }, { at: 700, hp: 0.1, stars: 100, relic: 3 }],
    GOALS: [[5, 1], [10, 1], [15, 2], [20, 3], [30, 3], [40, 5]], // relics discovered -> hero tickets
    TURNS: 20, CONSOLE: 10, LEAD: 1,
    POWER: [.8, .8, .82, .82, .83, .83], SLIP: [.2, .15, .1, .06, .03, 0], // rival damage scale and misjudgement per rank
    HP: { priest: -10, warrior: 1, spellblade: -2, assassin: -2, summoner: -9, gunslinger: -1, mage: 2, knight: 11, archer: 5, berserker: 0 }, // measured with auto-play
    PRICE: [20, 60, 180, 540], BAG: 80,
    NAMES: ['夜行貓', '豆花加糖', '失眠的燈塔', '三點半的月', '紙箱騎士', '慢半拍', '不吃香菜', '雨天曬被子', '路過的阿北', '鹽酥雞之神', '忘記存檔', '備用鑰匙'],
    NAMES_EN: ['Nightcat', 'Extra Sugar', 'Sleepless Lamp', 'Half Past Moon', 'Box Knight', 'Half a Beat', 'No Cilantro', 'Rainy Laundry', 'Passing Uncle', 'Fried Chicken God', 'Forgot to Save', 'Spare Key'] };
  const rnd = (n) => Math.floor(Math.random() * n);
  const newRelic = (id) => ({ u: 'r' + Date.now().toString(36) + rnd(1e6).toString(36), id });
  const byRarity = (r) => TX.RELICS.filter((x) => x.r === r);
  const pickRelic = (r) => { const a = byRarity(r); return a[rnd(a.length)].id; };
  function rel() {
    const m = store.me;
    if (!m.relics || !Array.isArray(m.relics.bag)) {
      m.relics = { bag: ['amulet', 'ring', 'dew', 'badge'].map(newRelic), equip: {}, marks: 0, day: '', plays: 0, losses: 0, wins: 0, total: 0, board: [], boardDay: '', log: [], pending: null };
    }
    const x = m.relics;
    for (const [k, v] of [['pts', 0], ['streak', 0], ['best', 0], ['goals', 0]]) if (!Number.isFinite(x[k])) x[k] = v;
    if (!Array.isArray(x.seen)) x.seen = [];
    if (x.day !== todayStr()) {
      x.day = todayStr(); x.plays = 0; x.taken = 0;
      // A nearly empty bag gets common relics each day.
      x.gift = 0;
      while (x.bag.length < 4 && x.gift < 2) { x.bag.push(newRelic(pickRelic(0))); x.gift++; }
    }
    for (const r of x.bag) if (!x.seen.includes(r.id)) x.seen.push(r.id);
    if (!Array.isArray(x.sets)) x.sets = [];
    if (x.daily?.day !== todayStr()) x.daily = makeDaily(x);
    return x;
  }
  // ---- today's table: a treasure, three bounties and a four-slot shop. Same for everyone, new every midnight. ----
  const BOUNTY = {
    play3: { n: 3, marks: 12 }, win1: { n: 1, gold: 60 }, win2: { n: 2, marks: 20 }, hp50: { n: 1, marks: 15 }, fast: { n: 1, marks: 15 },
    streak2: { n: 1, marks: 20 }, hero2: { n: 2, gold: 60 }, under: { n: 1, marks: 20 }, stage2: { n: 2, gold: 60 }, react5: { n: 5, marks: 12 }
  };
  const STAMPS = 7;
  function dayRng(key) { let h = 2166136261; for (const c of todayStr() + key) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  function makeDaily(x) {
    const r = dayRng('table'), of = (k) => byRarity(k), pick = (a) => a[Math.floor(r() * a.length)], wd = new Date().getDay();
    const treasure = pick(of(wd === 0 || wd === 6 ? 2 : 1)).id; // weekdays rare, weekends epic
    const pool = Object.keys(BOUNTY), b = [];
    b.push(pool.splice(Math.floor(r() * 3), 1)[0]); // always one plain play-or-win goal
    while (b.length < 3) b.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    const shop = []; for (const q of [0, 0, 1, 2]) { let it; do it = pick(of(q)).id; while (shop.some((v) => v.id === it) || it === treasure); shop.push({ id: it, price: Math.round(WG.PRICE[q] * (q === 2 ? 1 : 1.2)), sold: false }); }
    return { day: todayStr(), treasure, wins: 0, got: false, b: b.map((k) => ({ k, p: 0, got: false })), all: false, heroes: [], shop, stamps: x.daily?.stamps || 0 };
  }
  function bounty(k, n = 1) { const x = rel(); for (const b of x.daily.b) if (b.k === k) b.p = Math.min(BOUNTY[k].n, b.p + n); }
  const rankOf = (pts) => { let k = 0; WG.RANKS.forEach((r, i) => { if (pts >= r.at) k = i; }); return k; };
  const relicLocked = (x, uid) => Object.values(x.equip).includes(uid);
  function makeOpp(x, floor = 0) {
    const q = Math.random() + rankOf(x.pts) * 0.03, relic = pickRelic(Math.max(floor, q < 0.58 ? 0 : q < 0.89 ? 1 : q < 0.985 ? 2 : 3));
    const used = new Set(x.board.map((o) => o.n)), names = WG.NAMES.map((_, i) => i).filter((i) => !used.has(i));
    const busy = new Set(x.board.map((o) => o.hero)), pool = roster.filter((h) => !busy.has(h));
    return { id: 'o' + rnd(1e9).toString(36), n: names[rnd(names.length)], hero: pool[rnd(pool.length)], relic };
  }
  function ensureBoard() {
    const x = rel();
    if (x.boardDay !== todayStr()) { x.boardDay = todayStr(); x.board = []; }
    while (x.board.length < 4) x.board.push(makeOpp(x, x.board.some((o) => TX.relicOf(o.relic).r > 0) || x.board.length < 3 ? 0 : 1)); // always one rare or better
    return x;
  }
  const oppName = (o) => (window.I18n?.isEn?.() ? WG.NAMES_EN : WG.NAMES)[o.n];
  // ---- duel rounds: both sides lay down one card at a time, and the lead changes hands every round ----
  const REST = () => ({ name: '', damage: 0, base: 0, big: false, aoe: false, target: 0, pack: 0, shield: 0, heal: 0, debuff: '', curse: 0, done: true });
  const leads = (g) => (g.lead0 + g.t - 1) % 2; // 0 you, 1 rival
  // The rival plans like a player: 3 Energy a round, a small set of cards, and a look ahead over every order of play.
  // It only uses what is on the table (your HP, armor, buffs, deck list), never the cards in your hand.
  const RIVAL = {
    strike: { c: 1, d: 5, zh: '', en: '' }, heavy: { c: 2, d: 10, zh: '', en: '' }, pierce: { c: 2, d: 8, pierce: true, zh: '破甲・', en: 'Piercing ' },
    ult: { c: 3, d: 18, big: true, zh: '', en: '' }, guard: { c: 1, ar: 5, zh: '架起護盾', en: 'Raise Guard' }, hex: { c: 1, d: 3, hex: true, zh: '暗算・', en: 'Sly ' },
    curse: { c: 1, curse: 1, zh: '月蝕詛咒', en: 'Eclipse Curse' }, wipe: { c: 1, ar: 2, wipe: true, zh: '抹去印記', en: 'Wipe the Mark' }
  };
  const STYLE = { warrior: [1.1, .9, 1], berserker: [1.25, .7, .8], knight: [.95, 1.3, .9], priest: [.95, 1.2, 1.1], mage: [1.1, .9, 1.1], archer: [1.15, .85, 1], assassin: [1.1, .8, 1.3], gunslinger: [1.15, .85, 1], spellblade: [1.1, 1, 1], summoner: [1, 1, 1.25] };
  const WHY = {
    kill: ['這一下就能收掉你', 'This one finishes you'], pierce: ['你的盾很厚，直接打穿', 'Thick armor. Going straight through'], bait: ['先用小招騙掉你的閃避', 'A light hit to bait your dodge'],
    ult: ['你現在擋不住，放大招', 'You cannot block this now'], moon: ['月相站在我這邊，全力進攻', 'The moon is mine. All in'], fear: ['你下一波會很痛，先擋', 'Your next wave will hurt. Guarding'], low: ['血量危險，先保命', 'Low on health. Playing safe'],
    wipe: ['不讓你觸發元素反應', 'No reaction for you'], hex: ['先削弱你，再慢慢打', 'Wear you down first'], curse: ['塞一張詛咒給你', 'A curse for your deck'], poke: ['你沒有防備，繼續壓', 'You are open. Keep pushing'], save: ['大招先留著，等機會', 'Saving the big one']
  };
  function rivalHit(g, s, k, st) { // what this card would really deal right now
    let n = Math.round((RIVAL[k].d || 0) * s.power); if (!n) return 0;
    if (TX.moonHas(g, g.enemy.el)) n = Math.round(n * 1.5);
    n = Math.max(0, n - st.wk); if (st.shock) n = Math.round(n / 2);
    return n;
  }
  function think(g, s) {
    const e = g.enemy, u = g.p[0], r = g.rv, k0 = TX.classOf(s.hero), [wa, wd, wt] = STYLE[k0] || [1, 1, 1];
    const deck = [...u.h, ...u.dk, ...u.ds], pair = e.mark && TX.partner(e.mark), canReact = pair && deck.some((k) => K[k]?.d && TX.cardEl(u.cl, k) === pair);
    const heroMoon = TX.moonHas(g, C[u.cl].v3El || C[u.cl].el) ? 1.4 : 1, view = TX.mechView(u);
    const threat = ((u.energy ?? 0) * 3 + 6) * heroMoon + (u.bo || 0) + (view?.ready ? 7 : 0) + (canReact ? 4 : 0);
    const nextMoon = TX.moonAt(g, 1).els.includes(TX.norm(e.el)), inPile = deck.filter((k) => k === 'curse').length;
    const holdUlt = 9 + (nextMoon ? 7 : 0);
    let best = { v: -1e9, seq: [] }, second = best;
    const walk = (st, seq, v) => {
      const end = v + st.en * .2 + (r.charge >= 3 && !seq.includes('ult') ? holdUlt : 0);
      if (seq.length && end > best.v) { if (best.seq[0] !== seq[0]) second = best; best = { v: end, seq }; } else if (seq.length && end > second.v && seq[0] !== best.seq[0]) second = { v: end, seq };
      if (seq.length >= 3 || st.hp <= 0) return;
      for (const k in RIVAL) {
        const q = RIVAL[k]; if (q.c > st.en) continue;
        if (k === 'ult' && r.charge < 3 || k === 'curse' && (!s.curse || inPile > 1 || seq.includes(k) || g.t - r.cursed < 3) || k === 'wipe' && (!st.mark) || (k === 'hex' || k === 'guard') && seq.filter((x) => x === k).length > (k === 'guard' ? 1 : 0)) continue;
        const n = { ...st, en: st.en - q.c }; let w = 0;
        if (q.d) {
          const hit = rivalHit(g, s, k, st);
          if (st.dodge) n.dodge--; else {
            const blk = q.pierce ? 0 : Math.min(st.ar, hit), hurt = Math.min(st.hp, hit - blk); n.ar -= blk; n.hp -= hurt;
            w += (hurt + blk * .45) * wa; if (n.hp <= 0) w += 200;
            if (q.hex) w += (s.debuff === 'poison' ? (u.ps ? .5 : 3.5) : (u.wk ? .3 : 2.2)) * wt;
          }
          n.wk = 0; n.shock = st.shock === true ? 1 : 0;
        }
        if (q.ar) { const need = Math.max(0, threat - st.eAr), gain = Math.min(q.ar, 10 - st.eAr); n.eAr += gain; w += (Math.min(gain, need) * (e.hp <= threat * 1.3 ? 1.6 : .85) + (gain > need ? .1 : 0)) * wd; }
        if (q.wipe) { n.mark = null; w += (canReact ? 4 : .2) * wt; }
        if (q.curse) w += 4.2 * wt;
        walk(n, [...seq, k], v + w * (1 - seq.length * .03));
      }
    };
    walk({ en: r.en, hp: u.hp, ar: u.ar, dodge: (u.dg || 0) + (u.evades || 0), wk: e.wk || 0, shock: e.shock, eAr: e.ar, mark: e.mark }, [], 0);
    let pick = best; if (second.seq.length && best.v < 150 && Math.random() < s.slip) pick = second; // lower tables misjudge now and then
    return pick.seq[0] || null;
  }
  function planRound(g, s) {
    const r = g.rv || (g.rv = { charge: 0, cursed: -9 }); r.en = 3; r.charge = Math.min(3, r.charge + 1);
    nextCard(g, s);
  }
  function nextCard(g, s) { // decided only after seeing what you just did
    const k = g.rv.en > 0 && g.enemy.hp > 0 && g.p[0].hp > 0 ? think(g, s) : null, u = g.p[0], e = g.enemy;
    if (!k) { g.plan = []; g.next = REST(); return; }
    const q = RIVAL[k], en = window.I18n?.isEn?.(), base = Math.round((q.d || 0) * s.power), rage = base && g.t >= 12 ? g.t - 11 : 0;
    const a = { ...REST(), done: false, card: k, cost: q.c, damage: base + rage, base: base + rage, big: !!q.big, shield: q.ar || 0, pierce: !!q.pierce, wipe: !!q.wipe, curse: q.curse || 0, debuff: q.hex ? s.debuff : '',
      name: (en ? q.en : q.zh) + (q.d ? s.moves[k === 'ult' ? 2 : k === 'heavy' || k === 'pierce' ? 1 : 0] : '') };
    g.plan = [a]; g.next = a; TX.refresh(g);
    const dodge = u.dg > 0 || u.evades > 0, kills = !dodge && a.damage - (a.pierce ? 0 : u.ar) >= u.hp;
    a.why = WHY[kills ? 'kill' : k === 'ult' ? 'ult' : k === 'pierce' ? 'pierce' : dodge && q.d ? 'bait' : k === 'guard' ? (e.hp < e.max * .3 ? 'low' : 'fear') : k === 'wipe' ? 'wipe' : k === 'curse' ? 'curse' : k === 'hex' ? 'hex' : a.moon ? 'moon' : g.rv.charge >= 3 ? 'save' : 'poke'];
  }
  function rivalPlays(g, s, visuals) {
    if (!g.plan?.length || g.enemy.hp <= 0 || g.p[0].hp <= 0) return;
    const a = g.next; g.rv.en -= a.cost; if (a.big) g.rv.charge = 0; if (a.curse) g.rv.cursed = g.t; if (a.wipe) g.enemy.mark = null;
    enemyAct(g, s, visuals); nextCard(g, s);
  }
  // The rival won the toss: their first card waits until the coin has been shown.
  function openWager(g, s, visuals) { if (!g.wait) return; g.wait = false; rivalPlays(g, s, visuals); }

  function startWager(o, cl, practice) {
    const h = C[o.hero], sk = h.v3?.skills, en = window.I18n?.isEn?.(), nm = (k) => (sk ? (en ? sk[k].nameEn : sk[k].nameZh) : h.n);
    const act2 = sk?.active.kind || '';
    const s = {
      wager: true, index: -1, ch: 3, k: 0, boss: false, lv: WG.LV, hero: o.hero, el: h.v3El || h.el, name: oppName(o),
      hp: Math.round((72 + h.h * 1.5) * (1 + WG.RANKS[rankOf(rel().pts)].hp + WG.GUARD[TX.relicOf(o.relic).r])), partyHp: 0, attack: 9, partyBig: 0, moves: [nm('normal'), nm('active'), nm('ultimate'), 18],
      debuff: /poison|drain|leech/.test(act2) ? 'poison' : 'weak', curse: ['dark', 'void'].includes(TX.norm(h.v3El || h.el)) ? 1 : 0, power: WG.POWER[rankOf(rel().pts)], slip: WG.SLIP[rankOf(rel().pts)], tip: '', title: '', area: '遺物對決'
    };
    const u = makeQuestUnit(cl, WG.LV);
    u.max = u.hp = Math.round(24 + u.max * 0.45) + (WG.HP[TX.classOf(cl)] || 0); // squeeze HP gaps between heroes: this mode is about play, not roster
    const enemy = { el: s.el, max: s.hp, hp: s.hp, ar: 3, dg: 0, ps: 0, wk: 0, skip: 0, phase2: false, parts: null, egg: null, turns: 0 };
    const g = { quest: true, t: 1, cur: 0, online: false, ai: false, rescued: false, guard: -1, log: [[1, s.name + ' · ' + h.n + ' vs ' + C[cl].n]],
      p: [u], enemy, next: null, plan: [], lead0: rnd(2), won: false, reason: '', last: null, remaining: 20000, seq: 0, events: [] };
    TX.initGame(g, s, store.me); planRound(g, s); g.wait = g.lead0 === 1;
    // Going first means acting blind, so whoever leads round one starts with a little armor.
    enemy.ar = g.wait ? WG.LEAD : 0; if (!g.wait) u.ar = Math.min(u.limit, u.ar + WG.LEAD);
    room = { id: 'w' + Date.now().toString(36), mode: 'quest', quest: -1, stageData: s, wager: { opp: o, practice: !!practice },
      phase: 'play', round: 1, seq: 1, mine: 0, game: g, reward: null, adDoubled: false, adRevived: false, adRedrawn: true };
  }
  function finishWager(result, reason) { // result: 'win' | 'lose' | 'draw'
    const x = rel(), w = room.wager, g = room.game;
    room.phase = 'over'; g.won = result === 'win'; g.reason = reason;
    const reward = { wager: result, practice: w.practice, marks: 0, theirs: w.opp.relic, taken: false, stars: 0, gold: 0, pts: 0, streak: x.streak };
    const me = store.me, fled = reason === '主動認輸', p0 = g.p[0];
    if (!fled) { me.played++; me.daily++; }
    if (!w.practice && !fled) {
      const d = x.daily; bounty('play3'); bounty('react5', g.reactions || 0);
      if (!d.heroes.includes(p0.cl)) { d.heroes.push(p0.cl); bounty('hero2'); }
      if (result === 'win') { d.wins++; bounty('win1'); bounty('win2'); if (p0.hp >= p0.max / 2) bounty('hp50'); if (g.t <= 8) bounty('fast'); if (x.streak >= 1) bounty('streak2'); if (TX.relicOf(w.opp.relic).r > 0) bounty('under'); }
    }
    if (!w.practice) {
      x.total++;
      const paid = !fled && x.plays <= StarGain.wagerPaid, before = rankOf(x.pts);
      if (result === 'win') {
        x.wins++; x.streak++;
        if ((x.taken || 0) < WG.TAKE && x.bag.length < WG.BAG) {
          x.taken = (x.taken || 0) + 1; reward.taken = true; x.bag.push(newRelic(w.opp.relic));
          if (!x.seen.includes(w.opp.relic)) { x.seen.push(w.opp.relic); reward.isNew = true; }
        } else { reward.marks = WG.WINMARK[TX.relicOf(w.opp.relic).r]; x.marks += reward.marks; }
        me.wins++; me.first = true;
        reward.pts = 20 + 5 * Math.min(3, x.streak - 1) + (w.opp.grudge ? 10 : 0);
        reward.gold = 30; if (paid) reward.stars = StarGain.wagerWin;
        trackCommissions({ win: 1, boss: 1, hp50: p0.hp >= p0.max / 2 ? 1 : 0, fast: g.t <= 8 ? 1 : 0 });
      }
      if (result === 'lose') {
        x.streak = 0; if (!fled) { x.marks += WG.CONSOLE; reward.marks = WG.CONSOLE; }
        reward.pts = -Math.min(10, x.pts - WG.RANKS[before].at); // a rank, once reached, is kept
        if (!fled) { reward.gold = 10; if (paid) reward.stars = StarGain.wagerLoss; }
      }
      x.pts += reward.pts; reward.streak = x.streak;
      const now = rankOf(x.pts);
      if (now > x.best) {
        x.best = now; const rk = WG.RANKS[now], id = pickRelic(rk.relic);
        x.bag.push(newRelic(id)); reward.stars += rk.stars; reward.rankUp = now; reward.rankRelic = id; reward.rankStars = rk.stars;
      }
      me.stars += reward.stars; me.coins += reward.gold;
      x.log.unshift({ at: Date.now(), n: w.opp.n, r: result, theirs: w.opp.relic, taken: reward.taken, marks: reward.marks }); x.log.length = Math.min(10, x.log.length);
      if (result !== 'draw') x.board = x.board.filter((o) => o.id !== w.opp.id);
      // The same rival waits for a rematch, still holding the same relic.
      if (result === 'lose') x.board.unshift({ ...w.opp, id: 'o' + rnd(1e9).toString(36), grudge: true });
      x.board.length = Math.min(5, x.board.length);
    }
    x.pending = null;
    ensureBoard();
    room.reward = reward;
    persist();
  }
  // Relics drop from stage wins: bosses give rare ones, the first boss clear an epic.
  function dropRelic(s, firstClear) {
    const x = rel(); if (x.bag.length >= WG.BAG) return null;
    const q = Math.random();
    const r = s.boss ? (firstClear ? 2 : q < 0.6 ? 1 : 0) : q < 0.08 ? 1 : q < 0.43 ? 0 : -1;
    if (r < 0) return null;
    const it = newRelic(pickRelic(r)); x.bag.push(it); return it.id;
  }

  function applyQuestCard(g, s, unitIdx, cardIdx, allySupport, partIdx, visuals) {
    const p = g.p[unitIdx];
    const ally = g.p[1 - unitIdx];
    const e = g.enemy;
    const key = p.h.splice(cardIdx, 1)[0];
    const f = TX.view(p, key, g);
    if (!f) return;
    if (f.curse) { // burn a curse: costs 1 energy, leaves the battle
      p.energy = Math.max(0, (p.energy ?? 3) - 1);
      if (p.frozen > cardIdx) p.frozen--; else if (p.frozen === cardIdx) p.frozen = -1;
      if (p.web > cardIdx) p.web--; else if (p.web === cardIdx) p.web = -1;
      g.log.unshift([g.t, C[p.cl].n + ' · 燒掉月蝕詛咒']);
      return;
    }
    const cost = cardCost(f);
    p.energy = Math.max(0, (p.energy ?? 3) - cost);
    const wasWeb = (p.web === cardIdx);
    if (p.frozen > cardIdx) p.frozen--; else if (p.frozen === cardIdx) p.frozen = -1;
    if (p.web > cardIdx) p.web--; else if (p.web === cardIdx) p.web = -1;
    if (!p.turnSetups) p.turnSetups = { buff: false, shield: false, debuff: false };
    const cue = Duel.visualCue();
    const shownHits = [];
    const previousStatus = { ps: e.ps, wk: e.wk };
    let dmgTotal = 0, healedTotal = 0, edgeHit = false;
    const pw = p.pw || 1, lvAtk = Math.floor(p.lv / 3);
    const rec = (allySupport && ally && ally.hp > 0) ? ally : p;

    if (f.cost) p.hp = Math.max(1, p.hp - f.cost);
    if (f.ar) {
      const prev = rec.ar;
      rec.ar = Math.min(rec.limit, rec.ar + f.ar);
      cue.armor += rec.ar - prev;
      if (ally && [0, 19, 7].includes(p.cl)) g.guard = unitIdx;
    }
    if (f.heal) {
      const prev = rec.hp;
      rec.hp = Math.min(rec.max, rec.hp + f.heal);
      healedTotal += rec.hp - prev;
      cue.heal += rec.hp - prev;
    }
    if (f.bo) { rec.bo += f.bo; cue.boost += f.bo; }
    if (f.dg) p.dg = 1;
    if (f.draw) {
      draw(p, f.draw + (p.b === 0 && key === 'c30_0' ? 1 : 0), Math.random);
    }

    let hit = true, bleed = 0, combo = null, tac = null;
    if (f.d) {
      if (!(e.dg > 0)) tac = TX.beforeAttack(g, p, key, f);
      if (p.turnSetups.buff) {
        combo = { type: 'buff', bonus: 2, zh: '✦ 蓄力連段！+2', en: '✦ POWER COMBO! +2' };
        p.turnSetups.buff = false;
      } else if (p.turnSetups.shield) {
        combo = { type: 'counter', bonus: 2, zh: '✦ 反擊連段！+2', en: '✦ COUNTER COMBO! +2' };
        p.turnSetups.shield = false;
      } else if (p.turnSetups.debuff) {
        combo = { type: 'followup', bonus: 2, zh: '✦ 追擊連段！+2', en: '✦ FOLLOW-UP COMBO! +2' };
        p.turnSetups.debuff = false;
      } else if ((p.attacksThisTurn || 0) >= 1) {
        combo = { type: 'double', bonus: 1, zh: '✦ 雙連擊！+1', en: '✦ DOUBLE STRIKE! +1' };
      }
      if (combo) cue.combo = combo;
      const webPenalty = wasWeb ? 2 : 0;
      const windBond = (p.b === 9 && p.hp <= p.max / 2) ? 2 : 0;
      const weasel = (p.pet === 7 && p.attacks > 0 && p.attacks % (p.b === 4 ? 2 : 3) === 0) ? petPow(p, 2) : 0;
      const v3c = p.kit?.v3Combat;
      const v3Crit = !!(v3c && v3c.critChance > 0 && Math.random() < v3c.critChance);
      let bonus = Math.round((lvAtk + (v3c?.atkBonus || 0)) * pw) + p.bo + (combo ? combo.bonus : 0) - p.wk - webPenalty + windBond + weasel + (e.ar ? 0 : (f.back || 0)) + (tac?.add || 0);
      p.attacks++;
      p.attacksThisTurn = (p.attacksThisTurn || 0) + 1;
      p.bo = 0; p.wk = 0;
      if (e.dg > 0) {
        e.dg--; hit = false; cue.dodge = true;
        g.log.unshift([g.t, s.name + ' 閃避了攻擊']);
      } else {
        const atkEl = tac.el || C[p.cl]?.v3El || C[p.cl]?.el;
        if (!p.spent && strong(atkEl, e.el)) { p.spent = true; edgeHit = true; }
        // Water shatters Lava armor in stage 11 & 14
        if ((s.index === 11 || s.index === 14) && TX.norm(atkEl) === 'water' && e.ar > 0) {
          e.ar = 0;
        }
        const hits = f.hits || 1;
        for (let h = 0; h < hits; h++) {
          const hpBeforeHit = e.hp;
          let raw = Math.max(0, f.d + (h === 0 ? bonus : 0));
          if (h === 0 && v3Crit) raw = Math.max(raw + 1, Math.round(raw * (v3c.critMult || 1.35)));
          if (tac.mult !== 1) raw = Math.round(raw * tac.mult);
          if (window.V3Heroes) { const em = window.V3Heroes.elemMultiplier(atkEl, e.el); if (em > 1) { edgeHit = true; raw = Math.max(raw + 1, Math.round(raw * (em + (v3c?.elemExtra || 0)))); } else if (em < 1) raw = Math.max(1, Math.round(raw * em)); } else if (h === 0 && edgeHit) raw += 1;
          if (h === 0 && v3c?.pierceBonus) { e.hp = Math.max(0, e.hp - v3c.pierceBonus); dmgTotal += v3c.pierceBonus; }
          const blocked = f.pierce || tac.pierce ? 0 : Math.min(e.ar, raw);
          e.ar -= blocked;
          const dealt = Math.max(0, raw - blocked);
          cue.hits.push({ amount: dealt, block: blocked, edge: h === 0 && edgeHit });
          if (e.parts) {
            const pi = (e.parts[partIdx] > 0) ? partIdx : (e.parts[0] > 0 ? 0 : 1);
            e.parts[pi] = Math.max(0, e.parts[pi] - dealt);
            e.hp = e.parts[0] + e.parts[1];
          } else {
            e.hp = Math.max(0, e.hp - dealt);
          }
          shownHits.push({ amount: hpBeforeHit - e.hp, hp: e.hp, ar: e.ar,
            block: blocked, crit: h === 0 && v3Crit, edge: h === 0 && edgeHit });
          dmgTotal += dealt;
          bleed += dealt;
        }
        if (dmgTotal > 0 && f.leech) { const pr = p.hp; p.hp = Math.min(p.max, p.hp + f.leech); cue.drain += p.hp - pr; }
        if (dmgTotal > 0 && v3c?.lifesteal) { const pr = p.hp; p.hp = Math.min(p.max, p.hp + v3c.lifesteal); cue.drain += p.hp - pr; }
        if (bleed > 0 && f.drain) { const pr = p.hp; p.hp = Math.min(p.max, p.hp + f.drain); cue.drain += p.hp - pr; }
        if (dmgTotal > 0 && p.pet === 5 && !p.frogUsed) { p.frogUsed = true; e.ps = Math.max(e.ps, 1); }
      }
    }
    if (hit && f.ps) e.ps = Math.max(e.ps, f.ps);
    if (hit && f.wk) e.wk = Math.max(e.wk, f.wk);

    if (!f.d && f.bo) p.turnSetups.buff = true;
    if (f.ar || f.dg) p.turnSetups.shield = true;
    if (f.wk || f.ps || f.discard || f.steal) p.turnSetups.debuff = true;
    if (tac) { tac.hit = hit; tac.dealt = dmgTotal; }
    const after = TX.afterCard(g, p, key, f, f.d ? (tac || { hit: false, notes: [] }) : null);
    if (after.healed) { cue.heal += after.healed; healedTotal += after.healed; }
    for (const n of after.extra) if (e.hp > 0) { const h = strikeEnemy(e, n, partIdx); shownHits.push(h); cue.hits.push({ amount: h.amount, block: h.block }); dmgTotal += h.amount; }
    TX.checkFilm(g, after.notes);
    if (!f.once) p.ds.push(key);
    p.left = p.dk.length;
    if (unitIdx === 0 && !s.wager && !f.once && !f.purify) { const mm = (store.me.mastery ||= {}); mm[key] = (mm[key] || 0) + 1; }

    if (unitIdx === 0) {
      trackCommissions({
        play: 1,
        dmg: dmgTotal,
        combo: combo ? 1 : 0,
        elem: edgeHit ? 1 : 0,
        shield: (f.ar || f.dg) ? 1 : 0,
        buff: f.bo ? 1 : 0,
        heal: healedTotal + (cue.drain || 0)
      });
    }

    // Boss phase 2 triggers
    if (s.boss && !e.phase2 && e.hp > 0 && e.hp <= e.max / 2) {
      e.phase2 = true;
      if (s.index === 4 && !e.parts) {
        const half = Math.ceil(e.max / 4);
        e.parts = [half, half];
        e.hp = half * 2;
      }
      if (s.index === 24 || s.index === 29) e.el = '暗';
    }

    // UI only. The final snapshot alone loses earlier companion plays.
    visuals?.push({ key, i: unitIdx, to: g.p.indexOf(rec), cue, hits: shownHits, notes: after.notes, el: TX.cardEl(p.cl, key), react: tac?.react?.id && hit ? tac.react.id : null,
      poison: e.ps > previousStatus.ps, weak: e.wk > previousStatus.wk,
      units: g.p.map(u => ({ hp: u.hp, ar: u.ar })) });
    g.last = { i: unitIdx, key, delta: [0, 0], t: g.t, cue };
    g.log.unshift([g.t, C[p.cl].n + ' · ' + f.name + (combo ? ' ' + (window.I18n?.isEn() ? combo.en : combo.zh) : '') + (dmgTotal ? ' −' + dmgTotal : '') + (after.notes.length ? '　' + after.notes.map((n) => n[window.I18n?.isEn?.() ? 1 : 0]).join(' ') : '')]);
    g.log.length = Math.min(24, g.log.length);
  }

  function runEnemyTurn(g, s, visuals) {
    const e = g.enemy;
    for (const ev of TX.endTurn(g)) {
      if (ev.tick) { if (e.hp > 0) visuals?.push({ ...ev, ...(({ amount, ...h }) => ({ ...h, tick: amount }))(strikeEnemy(e, ev.tick)) }); }
      else visuals?.push(ev);
    }
    if (e.hp <= 0 || g.p.every((u) => u.hp <= 0)) return;
    const beforePoison = e.hp;
    // Poison tick on enemy
    if (e.ps > 0 && e.hp > 0) {
      if (e.parts) {
        const pi = e.parts[0] > 0 ? 0 : 1;
        e.parts[pi] = Math.max(0, e.parts[pi] - 2);
        e.hp = e.parts[0] + e.parts[1];
      } else {
        e.hp = Math.max(0, e.hp - 2);
      }
      e.ps--;
    }
    if (e.hp < beforePoison) visuals?.push({ tick: beforePoison - e.hp, hp: e.hp });
    if (e.hp <= 0) return;

    if (g.plan) { while (g.plan.length && g.p[0].hp > 0) rivalPlays(g, s, visuals); if (g.p[0].hp <= 0) return; }
    else enemyAct(g, s, visuals);
    nextRound(g, s, visuals);
  }

  function enemyAct(g, s, visuals) {
    const e = g.enemy, hpBeforeAction = e.hp;
    const impacts = [];
    // Execute exact shown intent (shield, heal, attack, debuff)
    const intent = g.next;
    if (intent.heal > 0) e.hp = Math.min(e.max, e.hp + intent.heal);
    if (intent.shield > 0) e.ar = Math.min(10, e.ar + intent.shield);
    const targets = intent.aoe ? g.p.filter((u) => u.hp > 0) : [g.p[g.guard >= 0 && g.p[g.guard]?.hp > 0 ? g.guard : intent.target] || g.p.find((u) => u.hp > 0)].filter(Boolean);
    const totalRaw = intent.damage + (intent.pack || 0);
    let playerBlocked = 0;
    let playerHurt = 0;
    for (const u of targets) {
      const isP0 = (u === g.p[0]);
      const impact = { i: g.p.indexOf(u), hp: u.hp, ar: u.ar, dodge: u.dg > 0 || u.evades > 0 };
      impacts.push(impact);
      if (u.dg > 0) { u.dg--; if (isP0) playerBlocked += totalRaw; continue; }
      if (u.evades > 0) { u.evades--; if (isP0) playerBlocked += totalRaw; continue; }
      let dmg = intent.aoe ? Math.round(totalRaw * 0.7) : totalRaw;
      if (u.pet === 6) dmg = Math.max(0, dmg - Math.max(1, Math.round((u.b === 2 ? 2 : 1) * petStage(u.petLv) * (1 + ((u.k || 1) - 1) * .3) * (u.same ? 1.5 : 1))));
      const blocked = intent.pierce ? 0 : Math.min(u.ar, dmg);
      u.ar -= blocked;
      const hurt = Math.max(0, dmg - blocked);
      u.hp = Math.max(0, u.hp - hurt); if (hurt > 0) u.struck = true; TX.survive(u);
      Object.assign(impact, { amount: impact.hp - u.hp, hp: u.hp, ar: u.ar, block: blocked });
      if (isP0) { playerBlocked += blocked; playerHurt += hurt; }
      // Drain gimmicks
      if (hurt > 0 && ((s.index === 1 && g.t % 2 === 0) || s.index === 6)) {
        e.hp = Math.min(e.max, e.hp + 1);
      }
      if (hurt > 0 && s.index === 27) e.hp = Math.min(e.max, e.hp + 3);
      if (s.index === 28 && g.t % 3 === 0) u.wk += 2;
      if (s.index === 12 && g.t % 3 === 0) u.wk += 2;
      if (s.index === 15 && g.t % 2 === 0) u.ps = Math.max(u.ps, 2);
      if (s.index === 16 && g.t % 3 === 0) u.wk += 2;
      if (s.index === 24 && e.phase2) u.limit = Math.max(2, u.limit - 1);
    }
    // Wagered heroes use their own card effects instead of stage gimmicks.
    if (s.wager && intent.debuff) for (const im of impacts) if (!im.dodge) { const u = g.p[im.i]; if (intent.debuff === 'poison') u.ps = Math.max(u.ps, 2); else if (intent.debuff === 'weak') u.wk = Math.max(u.wk, 2); }
    if (intent.base !== 0) e.wk = 0;
    TX.afterEnemy(g, intent);
    g.guard = -1;

    if (playerBlocked > 0) trackCommissions({ block: playerBlocked });
    g.lastEnemyHit = playerHurt;
    {
      const parts = [];
      if (playerHurt > 0) parts.push('−' + playerHurt);
      else if (totalRaw > 0) parts.push(playerBlocked > 0 ? '（格擋）' : '（閃避）');
      if (intent.heal > 0) parts.push('+' + intent.heal + ' HP');
      if (intent.shield > 0) parts.push('+' + intent.shield + ' 護甲');
      const tgt = targets.length === 1 ? (' → ' + C[targets[0].cl].n) : '';
      g.log.unshift([g.t, s.name + ' · ' + intent.name + (parts.length ? ' ' + parts.join(' ') : '') + tgt]);
      g.log.length = Math.min(24, g.log.length);
    }

    visuals?.push({ intent, impacts, heal: e.hp - hpBeforeAction, hp: e.hp, ar: e.ar, alt: !!g.plan });
  }

  // Next round setup
  function nextRound(g, s, visuals) {
    const e = g.enemy;
    g.t++;
    for (let uIdx = 0; uIdx < g.p.length; uIdx++) {
      const u = g.p[uIdx];
      if (u.hp <= 0) continue;
      const carry = uIdx === 0 ? Math.min(1, u.energy || 0) : 0;
      u.turns++;
      u.frozen = -1;
      u.web = -1;
      if (TX.armorDecays(u)) u.ar = Math.max(0, u.ar - 2);
      if (u.ps > 0) {
        const was = u.hp;
        u.hp = Math.max(0, u.hp - 2); u.ps--; TX.survive(u);
        if (u.hp < was) visuals?.push({ self: uIdx, poison: 1, zh: '中毒', en: 'Poison', amount: was - u.hp, hp: u.hp });
      }
      // Pet passives
      if (u.pet === 0 && u.turns % (u.b === 1 ? 3 : 4) === 0 && e.hp > 0) {
        strikeEnemy(e, petPow(u, 2));
      }
      if (u.pet === 2 && u.turns % (u.b === 5 ? 4 : 5) === 0 && u.hp > 0) {
        u.hp = Math.min(u.max, u.hp + petPow(u, 3));
      }
      if (u.b === 7 && u.hp > 0) u.hp = Math.min(u.max, u.hp + 1);
      if (u.hp > 0) {
        draw(u, 2, Math.random);
        u.left = u.dk.length;
        u.energy = 3;
        u.maxEnergy = 3;
        TX.startTurn(g, u);
        u.turnSetups = { buff: false, shield: false, debuff: false };
        u.attacksThisTurn = 0;
        // Freeze / Web gimmicks
        if ((s.index === 9 || s.index === 25 || s.index === 29 && e.phase2) && g.t % 3 === 0 && u.h.length > 1) u.frozen = Math.floor(Math.random() * u.h.length);
        if ((s.index === 19 || s.index === 29) && g.t % 2 === 1 && u.h.length > 0) {
          let bestIdx = 0, bestD = -1;
          u.h.forEach((k, idx) => { if ((K[k]?.d || 0) > bestD) { bestD = K[k].d; bestIdx = idx; } });
          u.web = bestIdx;
        }
      }
    }
    if (g.plan) {
      planRound(g, s);
      if (g.t > WG.TURNS || g.p[0].hp <= 0 || e.hp <= 0) return;
      visuals?.push({ round: g.t, lead: leads(g) });
      if (leads(g)) rivalPlays(g, s, visuals);
      return;
    }
    g.next = TX.kingPlan(g, planEnemyIntent(s, e, g.t, g.p));
    TX.arm(g, s);
  }

  function finishQuest(won, reason) {
    if (room.wager) return finishWager(won ? 'win' : 'lose', reason);
    if (room.weekly) return finishWeekly(won, reason);
    const g = room.game;
    const s = stageOf(room);
    const p0 = g.p[0];
    room.phase = 'over';
    g.won = won;
    g.reason = reason;
    const reward = { xp: 0, stars: 0, score: 0, mark: '', title: '', egg: '', fp: 0, newPages: [] };

    // One battle, one payout. After a revive the defeat was already paid, so only the difference is added.
    const prior = room.prior || null;
    if (reason !== '主動認輸') {
      if (!prior) { store.me.played++; store.me.daily++; }
      const isFirstWinToday = won && !store.me.first;
      if (won) {
        store.me.wins++;
        if (isFirstWinToday) store.me.first = true;
      }
      // A hero far above the stage learns less from it, so the next chapter stays worth reaching.
      const above = Math.max(0, lvl(p0.cl) - s.lv - 2), learn = Math.max(0.1, 1 - above * 0.2);
      const baseXp = Math.round((won ? (40 + s.ch * 10 + s.k * 3) : 15) * learn);
      reward.xp = isFirstWinToday ? baseXp * 2 : baseXp;
      if (prior) reward.xp = Math.max(0, reward.xp - prior.xp);
      if (learn < 1) reward.mark = window.I18n?.t('等級已超過這關，經驗變少', 'Over-levelled: less XP') || 'Less XP';
      if (isFirstWinToday) reward.mark = window.I18n?.t('每日首勝經驗 ×2', 'First Win 2x XP') || '2x XP';

      const prevLv = lvl(p0.cl);
      store.me.xp[p0.cl] = (store.me.xp[p0.cl] || 0) + reward.xp;
      const newLv = syncHeroLv(p0.cl);
      reward.prevLv = prevLv;
      reward.newLv = newLv;
      for (const milestone of [10, 20, 30]) {
        if (prevLv < milestone && newLv >= milestone) reward.newPages.push(milestone);
      }

      let earnedStars = won ? StarGain.stageWin + s.ch * StarGain.stageWinPerChapter : StarGain.loss;
      const parts = [['過關', 'Win', earnedStars]]; // shown line by line on the result page
      if (won) {
        let sc = 1;
        if (g.t <= 10) sc++;
        if (p0.hp >= p0.max / 2) sc++;
        reward.score = sc;
        const firstClear = !store.me.journey.score[s.index];
        store.me.journey.score[s.index] = Math.max(store.me.journey.score[s.index] || 0, sc);
        store.me.journey.open = Math.min(Duel.LAST, Math.max(store.me.journey.open, s.index + 1));
        if (firstClear) {
          earnedStars += StarGain.stageFirst; parts.push(['首次過關', 'First clear', StarGain.stageFirst]);
          if (s.boss) {
            const eggId = s.egg;
            store.me.pets[eggId] = Math.min(5, (store.me.pets[eggId] || 0) + 1);
            reward.egg = pets[eggId][0];
          }
        }
        bounty('stage2'); bounty('react5', g.reactions || 0);
        reward.relic = dropRelic(s, firstClear);
        // Weapon stones: every stage win drops ore, bosses also drop cores.
        reward.ore = 3 + s.ch + (s.boss ? 4 : 0); reward.core = s.boss ? (firstClear ? 3 : 1) : 0;
        const mats = store.me.materials && typeof store.me.materials === 'object' ? store.me.materials : (store.me.materials = {});
        mats.weaponOre = (Number(mats.weaponOre) || 0) + reward.ore; if (reward.core) mats.weaponCore = (Number(mats.weaponCore) || 0) + reward.core;
        if (TX.goldOf(p0)) { reward.relicGold = TX.goldOf(p0); store.me.coins += reward.relicGold; }
        // Check chapter 15-star completion
        const chStages = stages.slice(s.ch * 5, s.ch * 5 + 5);
        if (chStages.every((st) => (store.me.journey.score[st.index] || 0) === 3) && !store.me.journey.titles.includes(s.title)) {
          store.me.journey.titles.push(s.title);
          reward.title = s.title;
          earnedStars += StarGain.chapterFull; parts.push(['整章滿星', 'Chapter 15★', StarGain.chapterFull]);
        }
        // Lucky Bunny bonus
        if (p0.pet === 8) {
          const mult = [1.2, 1.35, 1.5][petStage(p0.petLv) - 1] + (p0.b === 8 ? 0.2 : 0);
          const plain = earnedStars; earnedStars = Math.round(earnedStars * mult);
          if (earnedStars > plain) parts.push(['幸運兔', 'Lucky Bunny', earnedStars - plain]);
        }
      }
      // Effort stamp at 3 daily games
      if (store.me.daily === 3 && !prior) {
        store.me.journey.stamps++;
        store.me.journey.streak = Math.min(7, store.me.journey.streak + 1);
        store.me.journey.food++;
        if (store.me.journey.stamps === 3 && !store.me.pets[8]) store.me.pets[8] = 1;
      }
      if (prior) { const cut = Math.min(earnedStars, prior.stars); earnedStars -= cut; if (cut) parts.push(['復活前已領', 'Paid before revive', -cut]); }
      reward.stars = earnedStars; reward.starParts = parts;
      store.me.stars += earnedStars;
    }
    if (won) {
      trackCommissions({
        win: 1,
        boss: s.boss ? 1 : 0,
        hp50: p0.hp >= p0.max / 2 ? 1 : 0,
        fast: g.t <= 8 ? 1 : 0
      });
      if (room.quest === 0 && !store.me.tutorialDone) {
        store.me.tutorialDone = true;
        if (!store.me.tutorialRewarded) {
          store.me.tutorialRewarded = true;
          store.me.stars += 300;
          reward.tutorialBonus = 300;
        }
      }
    }
    room.reward = reward;
    if (!won && room.mode === 'quest') refundStaminaOnLoss();
    persist();
  }

  function finishDuelRoom() {
    const g = room.game;
    room.phase = 'over';
    const win = g.winner === room.mine;
    const reward = { xp: 0, lv: 1, stars: 0, mark: '', newPages: [] };
    if (room.mode === 'local') {
      store.me.coins += g.winner === 0 ? 2 : -2;
      if (store.me.coins <= 0) store.me.coins = 5;
      persist();
      room.reward = reward;
      return;
    }
    const prior = room.prior || null;
    if (g.reason !== '主動認輸') {
      if (!prior) { store.me.played++; store.me.daily++; }
      const cl = g.p[room.mine].cl;
      const isFirstWin = win && !store.me.first;
      if (win) {
        store.me.wins++;
        if (isFirstWin) store.me.first = true;
      }
      const baseXp = room.mode === 'hunt' ? (win ? 50 + 5 * room.stage : 15) : (win ? 40 : 15);
      reward.xp = isFirstWin ? baseXp * 2 : baseXp;
      if (prior) reward.xp = Math.max(0, reward.xp - prior.xp);
      if (isFirstWin) reward.mark = window.I18n?.t('每日首勝經驗 ×2', 'First Win 2x XP') || '2x XP';
      store.me.xp[cl] = (store.me.xp[cl] || 0) + reward.xp; syncHeroLv(cl);
      reward.lv = lvl(cl);
      let stars = room.mode === 'hunt' ? (win ? StarGain.huntWin + StarGain.huntPerStage * room.stage : StarGain.loss) : (win ? StarGain.botWin : StarGain.loss);
      if (room.mode === 'hunt' && win) {
        if (!store.me.firstClears.includes(room.stage)) {
          store.me.firstClears.push(room.stage);
          stars += StarGain.huntFirst;
        }
        store.me.hunt = Math.min(4, Math.max(store.me.hunt, room.stage + 1));
      }
      if (prior) stars = Math.max(0, stars - prior.stars);
      reward.stars = stars;
      store.me.stars += stars;
    }
    room.reward = reward;
    persist();
  }

  // ---------- GACHA ENGINE ----------
  function rollTier(rateArr) {
    const r = Math.random() * 10000;
    let acc = 0;
    for (let i = 0; i < rateArr.length; i++) {
      acc += rateArr[i];
      if (r < acc) return i;
    }
    return 0;
  }

  function doPull(poolIdx, count, free = false) {
    if (!Number.isInteger(poolIdx) || !META.rates[poolIdx] || poolIdx > 2) return { error: say('找不到這個召喚池', 'This summon pool does not exist') };
    const cost = free ? 0 : (count === 10 ? 900 : 100);
    if (store.me.stars < cost) return { error: window.I18n?.t('星石不足', 'Not enough Starstones') || 'Not enough Starstones' };
    store.me.stars -= cost;
    const out = [];
    const rates = META.rates[poolIdx];
    let hitThreshold = false;

    for (let n = 0; n < count; n++) {
      let tier = rollTier(rates);
      if (poolIdx < 2) {
        store.me.pity[poolIdx] = (store.me.pity[poolIdx] || 0) + 1;
        if (store.me.pity[poolIdx] >= 80) { tier = 3; store.me.pity[poolIdx] = 0; }
        else if (tier === 3) store.me.pity[poolIdx] = 0;
        if (count === 10 && n === 9 && !hitThreshold && tier < 2) tier = 2;
        if (tier >= 2) hitThreshold = true;
      } else {
        if (count === 10 && n === 9 && !hitThreshold && tier < 1) tier = 1;
        if (tier >= 1) hitThreshold = true;
      }

      if (poolIdx === 0) {
        const candidates = META.skills.filter((s) => s.tier === tier);
        const pick = candidates[Math.floor(Math.random() * candidates.length)] || META.skills[0];
        const curLv = store.me.skills[pick.id] || 0;
        if (curLv < 3) store.me.skills[pick.id] = curLv + 1;
        else store.me.stars += 25;
        const item = { pool: 0, tier, id: pick.id, name: pick.name + (curLv < 3 ? ' Lv.' + (curLv + 1) : ' (+25)') };
        out.push(item);
        store.history.unshift({ at: Date.now(), pool: 0, name: item.name });
      } else if (poolIdx === 1) {
        store.me.journey.rolls++;
        if (store.me.journey.rolls === 1 && !store.me.pets[6]) store.me.pets[6] = 1;
        if (store.me.journey.rolls === 3 && !store.me.pets[7]) store.me.pets[7] = 1;
        const candidates = pets.map((p, idx) => ({ p, idx })).filter((x) => x.p[3] === tier);
        const chosen = candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : { p: pets[0], idx: 0 };
        const curLv = store.me.pets[chosen.idx] || 0;
        if (curLv < 5) store.me.pets[chosen.idx] = curLv + 1;
        else store.me.journey.food++;
        const item = { pool: 1, tier, id: chosen.idx, name: chosen.p[0] + (curLv < 5 ? ' Lv.' + (curLv + 1) : ' (+Food)') };
        out.push(item);
        store.history.unshift({ at: Date.now(), pool: 1, name: item.name });
      } else {
        const cl = window.V3Gacha.rollHero();
        const isNew = !store.me.owned.includes(cl);
        if (isNew) { store.me.owned.push(cl); syncHeroLv(cl); }
        const dup = isNew ? null : window.V3Heroes.addDuplicate(store.me, cl);
        let suffix = isNew ? '新英雄' : dup.gold ? '金幣 +' + dup.gold : '碎片 +' + dup.shards;
        if (tier === 1) { store.me.wardrobe[cl + '-1'] = 1; suffix = '琥珀造型'; }
        if (tier === 2) { store.me.wardrobe[cl + '-2'] = 1; suffix = '極光造型'; }
        const item = { pool: 2, tier, cl, name: C[cl].n + ' · ' + suffix };
        out.push(item);
        store.history.unshift({ at: Date.now(), pool: 2, name: item.name });
      }
    }
    store.history.length = Math.min(50, store.history.length);
    trackCommissions({ summon: count });
    persist();
    return { out };
  }

  // ---------- MAIN DISPATCH ----------
  // Wager duels are saved after every action, so closing the page never costs a relic.
  async function dispatch(body, visuals) {
    const out = await dispatchCore(body, visuals);
    if (room?.wager && ['play', 'endTurn', 'mulligan', 'wagerOpen'].includes(body.op) && room.phase === 'play') { rel().pending = structuredClone(room); persist(); }
    return out;
  }
  const say = (zh, en) => window.I18n?.t(zh, en) || zh;

  async function dispatchCore(body, visuals) {
    const op = body.op;
    const dailyNote = checkDaily();

    regenStamina();
    if (op === 'staminaInfo') {
      persist();
      return snapshot();
    }
    if (op === 'staminaCost') {
      return { cost: staminaCostFor(body.quest), cur: staminaState().cur };
    }
    if (op === 'staminaAd') {
      const st = staminaState();
      if (st.cur >= st.max) return { error: say('月光值已經滿了', 'Stamina is already full') };
      st.cur = Math.min(Math.max(st.max, st.cur), st.cur + 20);
      if (st.cur >= st.max) st.updatedAt = Date.now();
      persist();
      return snapshot({ note: window.I18n?.t('月光值 +20', 'Stamina +20') });
    }
    if (op === 'staminaBuy') {
      if (staminaState().cur >= staminaState().max) return { error: say('月光值已經滿了，沒有扣星石', 'Stamina is already full. No Starstones were spent') };
      if (store.me.stars < 30) return { error: window.I18n?.t('星石不足（需要 30 星石）', 'Not enough Starstones (need 30)') };
      store.me.stars -= 30;
      const st = staminaState();
      st.cur = Math.min(st.max + STAMINA_OVERFLOW, st.cur + 30);
      if (st.cur >= st.max) st.updatedAt = Date.now();
      persist();
      return snapshot({ note: window.I18n?.t('月光值 +30', 'Stamina +30') });
    }
    if (op === 'guidedDone') {
      const lostQuest = !!(room && room.mode === 'quest' && room.phase === 'over' && !room.game?.won);
      if (lostQuest && !body.skip) {
        return snapshot();
      }
      store.me.guidedOnboardingV1Done = true;
      store.me.guidedOnboardingV1Skipped = !!body.skip;
      if (!body.skip) { const q = store.me.tour || (store.me.tour = { on: false, done: [] }); q.on = q.done.length < 10; }
      if (!body.skip) store.me.tutorialDone = true;
      let bonus = 0;
      if (!body.skip && !store.me.tutorialRewarded) {
        store.me.tutorialRewarded = true;
        store.me.stars += 300;
        bonus = 300;
      }
      persist();
      return snapshot(bonus ? { tutorialBonus: bonus } : {});
    }
    if (op === 'resetSave') {
      room = null;
      store = { me: defaultMe(), history: [] };
      store.me.commissions = defaultCommissions();
      if (window.ClassDuelV3?.migrateSaveV3) window.ClassDuelV3.migrateSaveV3(store);
      try { window.PlatformSDK?.storage?.remove?.(SAVE_KEY); } catch (_) {}
      try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
      try { sessionStorage.removeItem('cd_tut_step'); } catch (_) {}
      persist();
      return snapshot();
    }
    if (op === 'tour') { // guided tour: progress plus a small one-time tip per chapter
      const m = store.me, ids = ['home', 'summon', 'heroes', 'team', 'weapons', 'wager', 'relics', 'daily', 'story', 'more'];
      const q = m.tour || (m.tour = { on: false, done: [] }); let got = null;
      if (typeof body.on === 'boolean') q.on = body.on;
      if (ids.includes(body.done) && !q.done.includes(body.done)) {
        q.done.push(body.done);
        m.coins += 100;
        if (q.done.length === ids.length) { const x = rel(), pool = Tactics.RELICS.filter((r) => r.r === 1), fresh = pool.filter((r) => !x.seen.includes(r.id)), r = (fresh.length ? fresh : pool)[rnd((fresh.length ? fresh : pool).length)]; x.bag.push(newRelic(r.id)); if (!x.seen.includes(r.id)) x.seen.push(r.id); m.stars += 30; q.on = false; got = r.id; }
      }
      persist();
      return snapshot(got ? { gotRelic: got } : {});
    }
    if (op === 'guidedReplay') {
      store.me.guidedOnboardingV1Done = false;
      persist();
      return snapshot();
    }

    if (op === 'state') {
      return snapshot(dailyNote ? { note: dailyNote } : {});
    }

    if (op === 'first') {
      if (store.me.starter) return snapshot();
      const srPool = (window.V3Heroes?.DATA || window.V3_HEROES_DATA || []).filter((h) => h.rarity === 'SR').map((h) => h.id);
      const poolIds = srPool.length ? srPool : roster;
      const cl = poolIds[Math.floor(Math.random() * poolIds.length)];
      store.me.starter = true;
      if (!store.me.owned.includes(cl)) store.me.owned.push(cl);
      syncHeroLv(cl);
      const hName = window.V3Heroes?.heroDisplayName?.(cl) || window.I18n?.className?.(cl, C[cl].n) || C[cl].n;
      const item = { pool: 2, tier: 1, cl, name: hName + ' · ' + (window.I18n?.t('首位英雄 · 必得 SR', 'First Hero · Guaranteed SR') || 'First Hero · Guaranteed SR'), free: true };
      store.history.unshift({ at: Date.now(), pool: 2, name: item.name });
      trackCommissions({ summon: 1 });
      persist();
      return snapshot({ out: [item] });
    }

    if (op === 'start') {
      const { mode, cl, stage, quest, rank, fair, companion } = body;
      if (mode === 'quest') {
        const q = wholeNo(quest ?? 0), h = wholeNo(cl ?? 0), mate = companion != null ? wholeNo(companion) : null;
        const no = startError('quest', q, h, mate) || staminaShortError(q);
        if (no) return no;
        startQuest(q, h, mate);
        return snapshot();
      }
      if (mode === 'hunt') {
        const st = wholeNo(stage ?? 0), no = startError('hunt', st, wholeNo(cl ?? 0));
        if (no) return no;
        const g = startMatch(cl, monsters[st], [buildKit(cl, false, false), {}]);
        room = { id: 'h' + (roomCounter++), mode: 'hunt', stage: st, phase: 'play', round: 1, seq: 1, mine: 0, game: g, reward: null, adDoubled: false, adRevived: false, adRedrawn: false };
        return snapshot();
      }
      if (mode === 'bot') {
        const enemyCl = roster[Math.floor(Math.random() * roster.length)];
        const g = startMatch(cl, enemyCl, [buildKit(cl, !!fair, !!rank), buildKit(enemyCl, !!fair, !!rank)]);
        room = { id: 'b' + (roomCounter++), mode: 'bot', fair: !!fair, rank: !!rank, phase: 'play', round: 1, seq: 1, mine: 0, game: g, reward: null, adDoubled: false, adRevived: false, adRedrawn: false };
        return snapshot();
      }
      if (mode === 'local') {
        room = { id: 'l' + (roomCounter++), mode: 'local', p1: cl, phase: 'pick', shield: true, round: 1, seq: 1, mine: 1, game: null, reward: null };
        return snapshot();
      }
      return { error: 'Unsupported mode' };
    }

    if (op === 'reveal') {
      if (room) { room.shield = false; room.seq++; }
      return snapshot();
    }

    if (op === 'pick') {
      if (room && room.mode === 'local' && room.phase === 'pick') {
        const g = startMatch(room.p1, body.cl, [buildKit(room.p1, false, false), {}]);
        room.phase = 'play';
        room.mine = 0;
        room.shield = false;
        room.game = g;
        room.seq++;
      }
      return snapshot();
    }

    if (op === 'play') {
      if (!room || room.phase !== 'play') return snapshot();
      if (room.mode === 'quest') {
        const g = room.game;
        const s = stageOf(room);
        g.lastEnemyHit = 0;
        if (body.rescue && !g.rescued && g.p[1] && g.p[1].hp <= 0) {
          g.rescued = true;
          g.p[1].hp = Math.ceil(g.p[1].max * 0.3);
          g.log.unshift([g.t, '救援成功']);
        } else {
          const idx = Number(body.index);
          const p0 = g.p[0];
          if (idx >= 0 && idx < p0.h.length && p0.frozen !== idx) {
            const cost = cardCost(K[p0.h[idx]]);
            if ((p0.energy ?? 3) < cost) {
              return { error: window.I18n?.t('能量不足，請點「結束回合」', 'Not enough Energy — tap End Turn') || 'Not enough Energy' };
            }
            openWager(g, s, visuals);
            if (p0.hp > 0) applyQuestCard(g, s, 0, idx, !!body.ally, Number(body.part) || 0, visuals);
            rivalPlays(g, s, visuals); // wagers: one card each, in turn
          }
        }
        // Immediate victory if enemy dies mid-turn
        if (g.enemy.hp <= 0) {
          finishQuest(true, '討伐成功');
        } else if (g.p.every((u) => u.hp <= 0)) {
          finishQuest(false, '全隊倒下');
        }
        g.seq++; g.events = [];
        room.seq++;
        return snapshot();
      } else {
        const g = room.game;
        playCard(g, g.cur, Number(body.index));
        room.seq++;
        if (g.phase === 'over') {
          finishDuelRoom();
        } else if (room.mode === 'local') {
          room.mine = g.cur;
          room.shield = true;
        }
        return snapshot();
      }
    }

    if (op === 'bot') {
      if (room && room.phase === 'play' && room.mode !== 'quest' && room.game.cur === 1) {
        const idx = bot(room.game);
        playCard(room.game, 1, idx);
        room.seq++;
        if (room.game.phase === 'over') finishDuelRoom();
      }
      return snapshot();
    }

    if (op === 'mulligan') { // one free redraw of the opening hand
      const g = room?.game, u = g?.p?.[0];
      if (!room || room.mode !== 'quest' || room.phase !== 'play' || !g.mull || g.t !== 1 || u.attacks || Object.keys(u.plays).length) return snapshot();
      const n = u.h.length;
      g.mull = 0;
      u.dk.push(...u.h.splice(0)); mix(u.dk); draw(u, n, Math.random); protectOpeningHand(u, Math.random);
      u.left = u.dk.length; g.seq++; room.seq++;
      return snapshot({ note: window.I18n?.t('起手牌重抽了', 'Opening hand redrawn') });
    }

    if (op === 'giveup') {
      if (room && room.phase === 'play') {
        if (room.mode === 'quest') {
          finishQuest(false, '主動認輸');
        } else {
          finish(room.game, 1 - room.mine, '主動認輸');
          finishDuelRoom();
        }
        room.seq++;
      }
      return snapshot();
    }

    if (op === 'again') {
      if (!room) return snapshot();
      const prev = room;
      if (prev.wager) return snapshot();
      if (prev.weekly) {
        weekly(); // past Monday the old boss is gone: go back and meet the new one
        if (prev.weekly.week !== store.me.weekly.week) { room = null; persist(); return snapshot({ note: say('新的一週開始了，換了一位首領', 'A new week: a new boss has arrived') }); }
        startWeekly(prev.weekly.tier, prev.game.p[0].cl); room.round = prev.round + 1;
        return snapshot();
      }
      if (prev.mode === 'quest') {
        const short = staminaShortError(prev.quest);
        if (short) return short;
        const allyCl = prev.game.p[1]?.cl ?? null;
        startQuest(prev.quest, prev.game.p[0].cl, allyCl);
        room.round = prev.round + 1;
      } else if (prev.mode === 'hunt') {
        const cl = prev.game.p[0].cl;
        const g = startMatch(cl, monsters[prev.stage], [buildKit(cl, false, false), {}]);
        room = { ...prev, phase: 'play', round: prev.round + 1, seq: prev.seq + 1, game: g, reward: null, adDoubled: false, adRevived: false, adRedrawn: false };
      } else if (prev.mode === 'bot') {
        const cl = prev.game.p[0].cl;
        const enemyCl = roster[Math.floor(Math.random() * roster.length)];
        const g = startMatch(cl, enemyCl, [buildKit(cl, prev.fair, prev.rank), buildKit(enemyCl, prev.fair, prev.rank)]);
        room = { ...prev, phase: 'play', round: prev.round + 1, seq: prev.seq + 1, game: g, reward: null, adDoubled: false, adRevived: false, adRedrawn: false };
      } else if (prev.mode === 'local') {
        const g = startMatch(prev.game.p[0].cl, prev.game.p[1].cl, [buildKit(prev.game.p[0].cl, false, false), {}]);
        room = { ...prev, phase: 'play', mine: 0, shield: false, round: prev.round + 1, seq: prev.seq + 1, game: g, reward: null };
      }
      return snapshot();
    }

    if (op === 'leave') {
      room = null;
      if (store.me.openRun) persist();
      return snapshot();
    }

    if (op === 'pull') {
      const res = doPull(Number(body.pool) || 0, Number(body.count) === 10 ? 10 : 1, false);
      return res.error ? res : snapshot({ out: res.out });
    }

    if (op === 'pack') {
      if (store.me.stars < 300) return { error: window.I18n?.t('需要 300 星石', 'Requires 300 Starstones') || 'Need 300' };
      store.me.stars -= 300;
      const out = [];
      for (const sid of [3, 4, 5]) {
        const cur = store.me.skills[sid] || 0;
        if (cur < 3) store.me.skills[sid] = cur + 1;
        const sk = META.skills.find((x) => x.id === sid);
        out.push({ pool: 0, tier: sk?.tier || 1, id: sid, name: (sk?.name || 'Skill') + ' Lv.' + store.me.skills[sid] });
      }
      const pCur = store.me.pets[0] || 0;
      if (pCur < 5) store.me.pets[0] = pCur + 1;
      else store.me.journey.food++;
      out.push({ pool: 1, tier: 1, id: 0, name: pets[0][0] + ' Lv.' + store.me.pets[0] });
      persist();
      return snapshot({ out });
    }

    if (op === 'equip') {
      const cl = Number(body.cl);
      if (!mayUse(cl)) return { error: say('你還沒有這位英雄', 'You do not own this hero yet') };
      const prevPet = store.me.load[cl]?.pet ?? -1, skin = Number(body.skin) || 0;
      store.me.load[cl] = {
        skill: (Array.isArray(body.skill) ? body.skill : []).filter((x) => store.me.skills[x] > 0).slice(0, 3),
        pet: Number.isInteger(body.pet) && store.me.pets[body.pet] > 0 ? body.pet : -1,
        skin: store.me.wardrobe[cl + '-' + skin] ? skin : 0
      };
      let pair = null;
      const bIdx = link(cl, store.me.load[cl].pet);
      if (bIdx >= 0 && prevPet !== store.me.load[cl].pet && !store.me.journey.paired.includes(bIdx)) {
        store.me.journey.paired.push(bIdx);
        const b = bonds[bIdx];
        pair = [window.I18n?.bondName(bIdx, b[2]) || b[2], window.I18n?.bondDesc(bIdx, b[3]) || b[3], window.I18n?.bondQuote(bIdx, b[4]) || b[4]];
      }
      persist();
      return snapshot(pair ? { pair } : { note: window.I18n?.t('配裝已儲存', 'Loadout saved') || 'Saved' });
    }

    // Pet summon: same pool as the old pet pool, minus the frog that has no art. The first one is free.
    if (op === 'petPull') {
      const n = Number(body.count) === 10 ? 10 : 1, me = store.me, j = me.journey, cost = n === 10 ? 450 : (j.rolls || 0) > 0 ? 50 : 0;
      if ((me.stars || 0) < cost) return { error: window.I18n?.t('星石不足', 'Not enough Starstones') || 'Not enough Starstones' };
      me.stars -= cost; const out = []; let good = false;
      const add = (id, gift) => { const lv = me.pets[id] || 0; if (gift && lv) return; if (lv < 5) me.pets[id] = lv + 1; else j.food = (j.food || 0) + 1; out.push({ id, lv: Math.min(5, lv + 1), isNew: !lv, food: lv >= 5, gift: !!gift }); };
      for (let i = 0; i < n; i++) {
        const q = Math.random(); let tier = q < .1 ? 2 : q < .4 ? 1 : 0; if (n === 10 && i === 9 && !good) tier = 2; if (tier === 2) good = true;
        const list = [[1, 4], [0, 3], [2]][tier]; j.rolls = (j.rolls || 0) + 1; add(list[Math.floor(Math.random() * list.length)]);
        if (j.rolls === 1) add(6, true); if (j.rolls === 3) add(7, true);
      }
      trackCommissions({ summon: n }); persist();
      return snapshot({ out });
    }
    if (op === 'petEquip') {
      const cl = Number(body.cl), pet = Number(body.pet);
      if (!store.me.owned.includes(cl) || pet >= 0 && !(store.me.pets[pet] > 0)) return snapshot();
      store.me.load[cl] = { skill: [], skin: 0, ...(store.me.load[cl] || {}), pet };
      const bIdx = link(cl, pet); let pair = null;
      if (bIdx >= 0 && !store.me.journey.paired.includes(bIdx)) { store.me.journey.paired.push(bIdx); const b = bonds[bIdx]; pair = window.I18n?.bondName(bIdx, b[2]) || b[2]; }
      persist();
      return snapshot({ note: pair ? say('羈絆覺醒：', 'Bond awakened: ') + pair : pet < 0 ? say('寵物休息了', 'Your pet is resting') : say(pets[pet][0] + '準備好了', 'Your pet is ready') });
    }

    if (op === 'feed') {
      const pid = Number(body.pet);
      if (pid === -1) {
        if (store.me.journey.fp < 10) return { error: window.I18n?.t('友情點數不足', 'Not enough Friend Points') || 'Not enough FP' };
        store.me.journey.fp -= 10;
        store.me.journey.food++;
      } else if (store.me.journey.food > 0 && (store.me.pets[pid] || 0) > 0 && store.me.pets[pid] < 5) {
        store.me.journey.food--;
        store.me.pets[pid]++;
      }
      persist();
      return snapshot();
    }

    if (op === 'claim') {
      if (store.me.claimed || !store.me.daily) return { error: window.I18n?.t('無法領取', 'Cannot claim yet') || 'Cannot claim' };
      store.me.claimed = true;
      store.me.stars += StarGain.dailyBattle;
      if ((store.me.skills[0] || 0) < 3) store.me.skills[0] = (store.me.skills[0] || 0) + 1;
      persist();
      return snapshot({ note: window.I18n?.t('已領取 +' + StarGain.dailyBattle + ' 星石', 'Claimed +' + StarGain.dailyBattle + ' Starstones!') || '+' + StarGain.dailyBattle + ' Starstones' });
    }

    // ---------- 4 REWARDED AD ACTIONS ----------

    if (op === 'endTurn') {
      if (!room || room.phase !== 'play' || room.mode !== 'quest') return snapshot();
      const g = room.game;
      const s = stageOf(room);
      // AI Ally plays up to 3 affordable cards
      if (g.p[1] && g.p[1].hp > 0) {
        let allySafety = 4;
        while (g.p[1].h.length > 0 && allySafety-- > 0 && g.enemy.hp > 0) {
          const allyIdx = g.p[1].h.findIndex((k, j) => j !== g.p[1].frozen && cardCost(K[k]) <= (g.p[1].energy ?? 3) && K[k]?.d > 0);
          const fallbackIdx = g.p[1].h.findIndex((k, j) => j !== g.p[1].frozen && cardCost(K[k]) <= (g.p[1].energy ?? 3));
          const pick = allyIdx >= 0 ? allyIdx : fallbackIdx;
          if (pick < 0) break;
          applyQuestCard(g, s, 1, pick, false, Number(body.part) || 0, visuals);
        }
        if (g.enemy.hp <= 0) {
          finishQuest(true, '討伐成功');
          g.seq++; room.seq++;
          return snapshot();
        }
      }
      openWager(g, s, visuals);
      runEnemyTurn(g, s, visuals);
      if (g.enemy.hp <= 0) finishQuest(true, '討伐成功');
      else if (g.p.every((u) => u.hp <= 0)) finishQuest(false, '全隊倒下');
      else if (room.wager && g.t > WG.TURNS) finishWager('draw', '平手');
      g.seq++; g.events = [];
      room.seq++;
      return snapshot();
    }

    if (op === 'weeklyBoard') { if (!room) weekly(); persist(); return snapshot(); }
    if (op === 'weeklyStart') {
      const x = weekly(), tier = Number(body.tier), cl = Number(body.cl);
      if (!window.ClassDuelV3?.isModeUnlocked('boss')) return { error: say('通關 1-5 後開放', 'Clear Stage 1-5 to unlock') };
      if (!store.me.owned.includes(cl) || !window.Weekly.TIERS[tier] || tier > x.top) return { error: say('這個難度還沒開放', 'This tier is still locked') };
      startWeekly(tier, cl); persist();
      return snapshot();
    }
    if (op === 'wagerOpen') {
      const g = room?.game; if (!room?.wager || room.phase !== 'play' || !g.wait) return snapshot();
      openWager(g, stageOf(room), visuals); g.seq++; room.seq++;
      return snapshot();
    }
    if (op === 'wagerBoard') { ensureBoard(); persist(); return snapshot(); }
    if (op === 'wagerStart') {
      const x = ensureBoard(), o = x.board.find((v) => v.id === body.opp), cl = Number(body.cl);
      if (x.pending) return { error: say('還有一場沒打完，請先繼續', 'Finish your open duel first') };
      if (!o || !store.me.owned.includes(cl)) return { error: say('這位對手已經離開了', 'This rival has left') };
      if (!body.practice) {
        if (x.plays >= WG.DAILY) return { error: say('今天的 20 場對決打完了，可以改玩練習', 'Daily limit reached. Practice is still open') };
        x.plays++;
      }
      startWager(o, cl, !!body.practice);
      x.pending = structuredClone(room);
      persist();
      return snapshot();
    }
    if (op === 'wagerResume') {
      const x = rel();
      if (x.pending) {
        room = structuredClone(x.pending);
        const g = room.game; if (!g.rv) { const q = rankOf(x.pts); Object.assign(stageOf(room), { power: WG.POWER[q], slip: WG.SLIP[q] }); g.lead0 = 0; planRound(g, stageOf(room)); } // a duel saved under the old rules
      }
      return snapshot();
    }
    if (op === 'relicEquip') {
      const x = rel(), cl = Number(body.cl), r = x.bag.find((v) => v.u === body.uid);
      if (!r) { delete x.equip[cl]; }
      else {
        for (const k of Object.keys(x.equip)) if (x.equip[k] === r.u) delete x.equip[k];
        x.equip[cl] = r.u;
      }
      persist();
      return snapshot();
    }
    if (op === 'relicBreak') {
      const x = rel(), r = x.bag.find((v) => v.u === body.uid);
      if (!r || relicLocked(x, r.u)) return { error: say('裝備中的遺物不能分解', 'Equipped relics cannot be broken') };
      const n = Math.round(TX.relicOf(r.id).v / 2);
      x.bag = x.bag.filter((v) => v !== r); x.marks += n; persist();
      return snapshot({ note: say('分解完成，月痕 +' + n, 'Moon Marks +' + n) });
    }
    if (op === 'relicGoal') {
      const x = rel(), g = WG.GOALS[x.goals];
      if (!g || x.seen.length < g[0]) return { error: say('收藏還不夠', 'Not enough relics discovered') };
      x.goals++; const c = (store.me.currencies ||= {}); c.heroTickets = (Number(c.heroTickets) || 0) + g[1]; persist();
      return snapshot({ note: say('角色召喚券 +' + g[1], 'Hero Tickets +' + g[1]) });
    }
    if (op === 'dailyClaim') {
      const x = rel(), d = x.daily, me = store.me, k = String(body.k), give = (id) => { x.bag.push(newRelic(id)); if (!x.seen.includes(id)) x.seen.push(id); return id; }, no = { error: say('還沒達成', 'Not finished yet') };
      let got = null, note = '';
      if (/^b[0-2]$/.test(k)) {
        const b = d.b[+k[1]], q = BOUNTY[b.k]; if (b.got || b.p < q.n) return no;
        b.got = true; if (q.marks) { x.marks += q.marks; note = say('月痕 +' + q.marks, 'Moon Marks +' + q.marks); } if (q.gold) { me.coins += q.gold; note = say('金幣 +' + q.gold, 'Gold +' + q.gold); }
      } else if (k === 'all') {
        if (d.all || d.b.some((b) => !b.got)) return no;
        d.all = true; d.stamps = Math.min(STAMPS, d.stamps + 1); me.stars += StarGain.bountyAll; note = say('星石 +' + StarGain.bountyAll + '，蓋章 1 枚', 'Starstones +' + StarGain.bountyAll + ', 1 stamp');
      } else if (k === 'treasure') {
        if (d.got || d.wins < 3) return no; if (x.bag.length >= WG.BAG) return { error: say('遺物背包滿了', 'Relic bag is full') };
        d.got = true; got = give(d.treasure);
      } else if (k === 'stamp') {
        if (d.stamps < STAMPS) return no; if (x.bag.length >= WG.BAG) return { error: say('遺物背包滿了', 'Relic bag is full') };
        d.stamps = 0; const fresh = byRarity(2).filter((r) => !x.seen.includes(r.id)); got = give(fresh.length ? fresh[rnd(fresh.length)].id : pickRelic(2));
      } else if (/^set-/.test(k)) {
        const s = TX.SETS.find((v) => 'set-' + v.id === k); if (!s || x.sets.includes(s.id) || !s.of.every((id) => x.seen.includes(id))) return no;
        x.sets.push(s.id); const c = (me.currencies ||= {}); c.heroTickets = (Number(c.heroTickets) || 0) + 1; note = say('角色召喚券 +1', 'Hero Ticket +1');
      } else return no;
      persist(); return snapshot({ gotRelic: got, note });
    }
    if (op === 'dailyBuy') {
      const x = rel(), q = x.daily.shop[Number(body.i)];
      if (!q || q.sold) return { error: say('已經賣掉了', 'Sold out') };
      if (x.marks < q.price) return { error: say('月痕不夠', 'Not enough Moon Marks') };
      if (x.bag.length >= WG.BAG) return { error: say('遺物背包滿了', 'Relic bag is full') };
      x.marks -= q.price; q.sold = true; x.bag.push(newRelic(q.id)); if (!x.seen.includes(q.id)) x.seen.push(q.id); persist();
      return snapshot({ gotRelic: q.id });
    }
    if (op === 'relicBuy') {
      const x = rel(), r = Number(body.r), cost = WG.PRICE[r];
      if (!cost || x.marks < cost) return { error: say('月痕不夠', 'Not enough Moon Marks') };
      if (x.bag.length >= WG.BAG) return { error: say('遺物背包滿了', 'Relic bag is full') };
      x.marks -= cost; const it = newRelic(pickRelic(r)); x.bag.push(it); persist();
      return snapshot({ gotRelic: it.id });
    }

    if (op === 'completeTutorial') {
      store.me.tutorialDone = true;
      let bonus = 0;
      if (!body.skip && !store.me.tutorialRewarded) {
        store.me.tutorialRewarded = true;
        store.me.stars += 300;
        bonus = 300;
      }
      persist();
      return snapshot(bonus ? {
        tutorialBonus: bonus,
        note: window.I18n?.t('教學完成！獲得 +300 星石。', 'Tutorial Complete! +300 Starstones.') || '+300 Starstones!'
      } : {});
    }

    if (op === 'replayTutorial') {
      store.me.tutorialDone = false;
      persist();
      return snapshot();
    }

    if (op === 'claimQuest') {
      ensureCommissions();
      const idx = Number(body.index);
      const q = store.me.commissions.quests[idx];
      if (!q || q.claimed) return snapshot();
      const def = COMMISSION_POOL.find((x) => x.id === q.id);
      if (!def || q.progress < def.target) return { error: window.I18n?.t('尚未達成條件', 'Quest not completed yet') || 'Not complete' };
      q.claimed = true;
      store.me.stars += StarGain.quest;
      store.me.commissions.weeklyDone = Math.min(15, (store.me.commissions.weeklyDone || 0) + 1);
      persist();
      return snapshot({ note: window.I18n?.t('委託完成！獲得 +' + StarGain.quest + ' 星石', 'Commission Claimed! +' + StarGain.quest + ' Starstones') || '+' + StarGain.quest + ' Starstones' });
    }

    if (op === 'claimDailyBonus') {
      ensureCommissions();
      const c = store.me.commissions;
      if (c.bonusClaimed || c.quests.length !== 3 || !c.quests.every((q) => { const d = COMMISSION_POOL.find((x) => x.id === q.id); return q.claimed && d && q.progress >= d.target; })) {
        return { error: window.I18n?.t('需先完成並領取全部 3 個每日委託', 'Claim all 3 daily quests first') || 'Not ready' };
      }
      c.bonusClaimed = true;
      store.me.stars += StarGain.questAll;
      persist();
      return snapshot({ note: window.I18n?.t('每日全勤獎勵！獲得 +' + StarGain.questAll + ' 星石', 'All Daily Quests Bonus! +' + StarGain.questAll + ' Starstones') || '+' + StarGain.questAll + ' Starstones' });
    }

    if (op === 'rerollQuest') {
      ensureCommissions();
      const c = store.me.commissions;
      const idx = Number(body.index);
      const q = c.quests[idx];
      if (!q || q.claimed || c.rerollsLeft <= 0) return snapshot();
      const def = COMMISSION_POOL.find((x) => x.id === q.id);
      if (def && q.progress >= def.target) return { error: window.I18n?.t('已完成的委託不需更換', 'Completed quest cannot be rerolled') || 'Already done' };
      const usedIds = new Set(c.quests.map((x) => x.id));
      const candidates = COMMISSION_POOL.filter((x) => !usedIds.has(x.id));
      if (!candidates.length) return snapshot();
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      c.quests[idx] = { id: pick.id, progress: 0, claimed: false };
      c.rerollsLeft = 0;
      persist();
      return snapshot({ note: window.I18n?.t('已更換今日委託', 'Daily quest rerolled!') || 'Rerolled' });
    }

    if (op === 'claimWeekly') {
      ensureCommissions();
      const c = store.me.commissions;
      if (c.weeklyClaimed || (c.weeklyDone || 0) < 15) {
        return { error: window.I18n?.t('每週進度尚未達 15 項', 'Complete 15 weekly quests first') || 'Not ready' };
      }
      c.weeklyClaimed = true;
      store.me.stars += StarGain.weekly;
      // Award 1 SR Pet (prefer unowned or lowest-level SR pet; fallback to any pet)
      const srIds = pets.map((p, i) => ({ i, tier: p[3] })).filter((x) => x.tier === 2).map((x) => x.i);
      const targetIds = srIds.length ? srIds : [2, 5];
      targetIds.sort((a, b) => (store.me.pets[a] || 0) - (store.me.pets[b] || 0));
      const petId = targetIds[0];
      store.me.pets[petId] = Math.min(5, (store.me.pets[petId] || 0) + 1);
      persist();
      const pTitle = window.I18n ? window.I18n.petName(petId, pets[petId][0]) : pets[petId][0];
      return snapshot({ note: window.I18n?.t('每週委託達成！+' + StarGain.weekly + ' 星石 & SR 寵物 ' + pTitle, 'Weekly Milestone! +' + StarGain.weekly + ' Starstones & SR Pet ' + pTitle) || '+' + StarGain.weekly + ' Starstones' });
    }

    if (op === 'adDoubleStars') {
      if (!room || room.phase !== 'over' || room.adDoubled || !room.reward?.stars) return snapshot();
      room.adDoubled = true;
      const bonus = room.reward.stars;
      store.me.stars += bonus;
      room.reward.stars += bonus;
      persist();
      return snapshot({ note: window.I18n?.t('廣告獎勵：星石 ×2（+' + bonus + '）', 'Ad Reward: 2x Starstones (+' + bonus + ')') || ('+' + bonus) });
    }

    if (op === 'adRevive') {
      // Only a battle that was really lost can go on: not a win, not a surrender, not twice.
      if (!room || room.wager || room.weekly || room.phase !== 'over' || room.adRevived) return snapshot();
      const lost = room.mode === 'quest' ? !room.game.won && room.game.reason !== '主動認輸' : room.game.winner !== room.mine && room.game.reason !== '主動認輸';
      if (!lost || room.mode === 'local') return snapshot();
      room.adRevived = true;
      room.prior = { xp: room.reward?.xp || 0, stars: room.reward?.stars || 0 }; // already paid for the defeat
      room.phase = 'play';
      room.reward = null;
      if (room.mode === 'quest' && room.staminaRefunded) {
        const st = staminaState();
        st.cur = Math.max(0, st.cur - room.staminaRefunded);
        room.staminaRefunded = 0;
      }
      if (room.mode === 'quest') {
        const p0 = room.game.p[0];
        p0.hp = Math.ceil(p0.max * 0.5);
        p0.ps = 0; p0.wk = 0; p0.energy = 3;
        if (!p0.h.length) draw(p0, 3, Math.random);
        p0.left = p0.dk.length;
        room.game.won = false;
        room.game.reason = '';
      } else {
        const g = room.game;
        const p = g.p[room.mine];
        p.hp = Math.ceil(p.max * 0.5);
        p.ps = 0; p.wk = 0;
        if (!p.h.length) draw(p, 3, Math.random);
        g.phase = 'play';
        g.winner = undefined;
        g.reason = undefined;
        g.cur = room.mine;
      }
      room.seq++;
      return snapshot({ note: window.I18n?.t('已復活！恢復 50% 生命', 'Revived with 50% HP!') || 'Revived!' });
    }

    if (op === 'adFreePull') {
      if ((store.me.adPulls || 0) >= 2) return { error: window.I18n?.t('今日免費抽次數已用完', 'Daily free ad pulls used') || 'Limit reached' };
      const res = doPull(Number(body.pool) || 0, 1, true);
      if (!res.error) { store.me.adPulls = (store.me.adPulls || 0) + 1; persist(); }
      return res.error ? res : snapshot({ out: res.out });
    }

    if (op === 'adRedraw') {
      if (!room || room.wager || room.phase !== 'play' || room.adRedrawn) return snapshot();
      const p = room.game.p[room.mine];
      if (!p || !p.h.length) return snapshot();
      const count = p.h.length;
      p.dk.push(...p.h.splice(0));
      mix(p.dk);
      draw(p, count, Math.random);
      protectOpeningHand(p, Math.random);
      if ('left' in p) p.left = p.dk.length;
      room.adRedrawn = true;
      room.seq++;
      return snapshot({ note: window.I18n?.t('手牌已重抽！', 'Hand redrawn!') || 'Redrawn!' });
    }

    return snapshot();
  }

  return { dispatch, reload: () => { store = loadSave(); }, v3Store: () => store, v3Commit: () => { persist(); return snapshot(); } };
})();
