'use strict';
/* Class Duel V3.0 — Phase 4: 100 Signature Weapons, Lazy LRU SVG Art, Equipment, Stat-Diff, Recommend, Lock, Refine, Dismantle & Codex */
(function () {
  const ALL = window.V3_WEAPONS_DATA || [];
  // Only signature weapons of active heroes drop; BY_ID keeps all so owned weapons still resolve.
  const ACTIVE = window.V3_ACTIVE_HEROES ? new Set(window.V3_ACTIVE_HEROES) : null;
  const DATA = ACTIVE ? ALL.filter((w) => ACTIVE.has(w.ownerHeroId)) : ALL;
  const BY_ID = new Map(ALL.map((w) => [w.id, w]));
  const RARITIES = ['R', 'SR', 'SSR', 'UR', 'LR'];
  const RARITY_COLOR = { R: '#7ec8ff', SR: '#c89bff', SSR: '#ffd46e', UR: '#ff8a6b', LR: '#ff6ce8' };

  const WEAPON_TYPES = {
    greatsword: { zh: '大劍', en: 'Greatsword' },
    lance:      { zh: '騎槍', en: 'Lance' },
    dagger:     { zh: '雙刃', en: 'Daggers' },
    staff:      { zh: '法杖', en: 'Staff' },
    bow:        { zh: '長弓', en: 'Bow' },
    scepter:    { zh: '聖杖', en: 'Scepter' },
    grimoire:   { zh: '典籍', en: 'Grimoire' },
    battleaxe:  { zh: '戰斧', en: 'Battleaxe' },
    firearm:    { zh: '魔銃', en: 'Firearm' },
    runeblade:  { zh: '魔劍', en: 'Runeblade' },
  };

  // ---------- 1. Lazy LRU-Cached Original Layered SVG Weapon Art ----------
  const W_CACHE = new Map();
  const LRU_MAX = 48;

  function drawWeaponShape(v) {
    const c = v.primary, a = v.secondary, m = v.metal;
    switch (v.weaponType) {
      case 'greatsword':
        return '<path d="M72 16 L84 36 L80 112 L64 112 L60 36 Z" fill="' + m + '" stroke="' + c + '" stroke-width="2.5"/><path d="M72 24 L72 106" stroke="' + a + '" stroke-width="2.5"/><rect x="48" y="110" width="48" height="10" rx="4" fill="' + c + '" stroke="#fff4cc" stroke-width="1.5"/><rect x="67" y="120" width="10" height="24" rx="3" fill="#473226"/><circle cx="72" cy="147" r="6" fill="' + a + '"/>';
      case 'lance':
        return '<path d="M72 10 L90 52 L72 68 L54 52 Z" fill="' + m + '" stroke="' + c + '" stroke-width="2.5"/><rect x="69" y="64" width="6" height="86" rx="3" fill="#7c8799"/><path d="M56 64 L88 64 L78 76 L66 76 Z" fill="' + c + '"/><circle cx="72" cy="44" r="5" fill="' + a + '"/>';
      case 'dagger':
        return '<path d="M46 26 L62 46 L58 106 L44 106 Z" fill="' + m + '" stroke="' + c + '" stroke-width="2"/><rect x="38" y="106" width="24" height="7" rx="3" fill="' + c + '"/><rect x="47" y="113" width="6" height="22" fill="#3a2a24"/>' +
               '<path d="M98 26 L82 46 L86 106 L100 106 Z" fill="' + m + '" stroke="' + a + '" stroke-width="2"/><rect x="82" y="106" width="24" height="7" rx="3" fill="' + c + '"/><rect x="91" y="113" width="6" height="22" fill="#3a2a24"/>';
      case 'staff':
        return '<rect x="68" y="54" width="8" height="96" rx="4" fill="#6b4e34" stroke="' + m + '" stroke-width="1.5"/><circle cx="72" cy="40" r="20" fill="none" stroke="' + m + '" stroke-width="3.5"/><circle cx="72" cy="40" r="12" fill="' + c + '"/><circle cx="72" cy="40" r="5" fill="#fff"/>';
      case 'bow':
        return '<path d="M58 18 Q106 80 58 144" fill="none" stroke="' + m + '" stroke-width="7" stroke-linecap="round"/><path d="M58 18 Q98 80 58 144" fill="none" stroke="' + c + '" stroke-width="2.5"/><line x1="58" y1="20" x2="58" y2="142" stroke="#fff6d6" stroke-width="2"/><line x1="40" y1="81" x2="108" y2="81" stroke="' + a + '" stroke-width="3"/><polygon points="114,81 102,75 102,87" fill="' + c + '"/>';
      case 'scepter':
        return '<rect x="68" y="64" width="8" height="86" rx="4" fill="' + m + '"/><polygon points="72,16 90,42 72,68 54,42" fill="' + c + '" stroke="#fff" stroke-width="2"/><circle cx="72" cy="42" r="7" fill="' + a + '"/>';
      case 'grimoire':
        return '<rect x="34" y="28" width="76" height="104" rx="8" fill="#1e1736" stroke="' + m + '" stroke-width="3.5"/><rect x="42" y="36" width="60" height="88" rx="4" fill="none" stroke="' + c + '" stroke-width="2"/><polygon points="72,54 88,80 72,106 56,80" fill="' + c + '" stroke="' + a + '" stroke-width="2"/>';
      case 'battleaxe':
        return '<rect x="68" y="22" width="8" height="128" rx="3" fill="#5e3e28"/><path d="M76 34 Q118 24 114 74 Q96 92 76 80 Z" fill="' + m + '" stroke="' + c + '" stroke-width="2.5"/><path d="M68 38 Q30 28 34 74 Q50 90 68 78 Z" fill="' + m + '" stroke="' + a + '" stroke-width="2.5"/>';
      case 'firearm':
        return '<rect x="26" y="56" width="88" height="22" rx="5" fill="#2c3547" stroke="' + m + '" stroke-width="2.5"/><rect x="38" y="78" width="22" height="44" rx="5" fill="#5c3e2b"/><circle cx="106" cy="67" r="7" fill="' + c + '"/><rect x="52" y="62" width="38" height="8" rx="3" fill="' + a + '" opacity=".8"/>';
      default:
        return '<path d="M72 14 L84 34 L82 110 L62 110 L60 34 Z" fill="' + c + '" stroke="' + m + '" stroke-width="2.5"/><path d="M72 28 L72 104" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 5"/><path d="M46 110 L98 110 L86 122 L58 122 Z" fill="' + m + '"/><rect x="67" y="122" width="10" height="24" rx="3" fill="#2d1f3e"/>';
    }
  }

  function getWeaponArtUrl(wid) {
    const w = BY_ID.get(wid);
    if (!w) return '';
    if (!ACTIVE || ACTIVE.has(w.ownerHeroId)) return 'weapon/' + w.id + '.webp?v=2'; // painted art for the 50 active heroes
    if (W_CACHE.has(wid)) {
      const val = W_CACHE.get(wid);
      W_CACHE.delete(wid);
      W_CACHE.set(wid, val);
      return val;
    }
    const rc = RARITY_COLOR[w.rarity] || '#ffd46e';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 160">' +
      '<defs><radialGradient id="wg" cx="50%" cy="46%" r="55%"><stop offset="0%" stop-color="' + w.visual.primary + '" stop-opacity=".42"/><stop offset="100%" stop-color="#070a18" stop-opacity="1"/></radialGradient></defs>' +
      '<rect width="144" height="160" rx="12" fill="#090e20" stroke="' + rc + '" stroke-width="2.5"/>' +
      '<rect x="3" y="3" width="138" height="154" rx="10" fill="url(#wg)"/>' +
      drawWeaponShape(w.visual) +
      '<rect x="8" y="8" width="36" height="18" rx="5" fill="rgba(7,11,26,.85)" stroke="' + rc + '" stroke-width="1.2"/>' +
      '<text x="26" y="20.5" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="bold" fill="' + rc + '">' + w.rarity + '</text>' +
      '</svg>';
    const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    if (W_CACHE.size >= LRU_MAX) {
      const oldest = W_CACHE.keys().next().value;
      W_CACHE.delete(oldest);
    }
    W_CACHE.set(wid, uri);
    return uri;
  }

  function weaponArtHtml(wid, cls = 'v3WepImg') {
    const w = BY_ID.get(wid);
    if (!w) return '';
    return '<img class="' + cls + '" loading="eager" decoding="async" draggable="false" src="' + getWeaponArtUrl(wid) + '" alt="' + esc(w.nameZh) + '">';
  }

  // ---------- 2. Starter Gear & Inventory Helpers ----------
  function makeInstance(weaponId) {
    return {
      uid: 'wi_' + weaponId + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3),
      weaponId,
      lv: 1,
      bt: 0,
      refine: 1,
      locked: false,
      at: Date.now(),
    };
  }

  function ensureStarterWeapons(m) {
    if (!m || typeof m !== 'object') return false;
    if (!Array.isArray(m.v3Weapons)) m.v3Weapons = [];
    if (!m.materials || typeof m.materials !== 'object') m.materials = {};
    if (m.materials.starterWeaponsGranted) { m.starterWeaponsGranted = true; delete m.materials.starterWeaponsGranted; return false; }
    if (m.starterWeaponsGranted) return false;
    m.starterWeaponsGranted = true;
    m.materials.weaponOre = (Number(m.materials.weaponOre) || 0) + 45;
    m.materials.weaponCore = (Number(m.materials.weaponCore) || 0) + 12;
    // A first top-up or prior weapon pull is not a starter grant.
    const firstId = m.starterWeaponHeroId ?? m.owned?.[0] ?? 0;
    const grantIds = [...new Set(['w' + firstId, 'w0', 'w1', 'w2', 'w4'])].filter(id => BY_ID.has(id));
    for (const wid of grantIds.slice(0, 4)) m.v3Weapons.push(makeInstance(wid));
    return true;
  }

  function getOwnedWeapon(uid, me) {
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me || {};
    return (m.v3Weapons || []).find((w) => w.uid === uid) || null;
  }

  function findHolderHeroId(uid, me) {
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me || {};
    const vh = m.v3Heroes || {};
    for (const [hid, p] of Object.entries(vh)) {
      if (p && p.weaponUid === uid) return Number(hid);
    }
    return -1;
  }

  function calcWeaponInstanceStats(inst) {
    if (!inst) return null;
    const w = BY_ID.get(inst.weaponId);
    if (!w) return null;
    const lv = Number(inst.lv) || 1;
    const bt = Number(inst.bt) || 0;
    const refine = Number(inst.refine) || 1;
    const refineMult = 1 + (refine - 1) * 0.08;
    const atk = Math.round((w.baseAtk + (lv - 1) * 2.2 + bt * w.breakthroughBonus.atkPerBt) * refineMult);
    const subVal = Math.round((w.substat.value + (lv - 1) * 0.6 + bt * 2) * refineMult);
    const passiveVal = Math.round(w.exclusivePassive.value * (1 + (refine - 1) * 0.25));
    const maxCap = Math.min(w.maxLevel, 20 + bt * w.breakthroughBonus.levelCapStep);
    return { atk, subType: w.substat.type, subVal, passiveVal, maxCap, lv, bt, refine, w };
  }

  function calcWeaponBonusForHero(heroId, weaponUid, me) {
    const inst = getOwnedWeapon(weaponUid, me);
    if (!inst) return null;
    const st = calcWeaponInstanceStats(inst);
    if (!st) return null;
    const w = st.w;
    const h = window.V3Heroes?.getById?.(heroId);
    if (!h || !w.compatibleClasses.includes(h.classKey)) return null;

    const bonus = {
      atk: st.atk, hp: 0, def: 0, spd: 0, crit: 0, atkPct: 0, hpPct: 0,
      exclusiveActive: w.ownerHeroId === h.id,
      passive: null,
      powerBonus: Math.round(st.atk * 4.5 + st.subVal * 3 + st.refine * 35),
    };
    if (st.subType === 'hp') bonus.hp += st.subVal;
    else if (st.subType === 'def') bonus.def += st.subVal;
    else if (st.subType === 'spd') bonus.spd += st.subVal;
    else if (st.subType === 'crit') bonus.crit += st.subVal;
    else if (st.subType === 'atk') bonus.atk += st.subVal;

    if (bonus.exclusiveActive) {
      bonus.passive = { ...w.exclusivePassive, effectiveVal: st.passiveVal };
      bonus.powerBonus += 120 + st.refine * 40;
      if (w.exclusivePassive.kind === 'atkPct') bonus.atkPct += st.passiveVal;
      else if (w.exclusivePassive.kind === 'hpPct') bonus.hpPct += st.passiveVal;
      else if (w.exclusivePassive.kind === 'critBonus') bonus.crit += st.passiveVal;
    }
    return bonus;
  }

  function previewEquipDiff(heroId, weaponUid, me) {
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me || {};
    const h = window.V3Heroes?.getById?.(heroId);
    const inst = getOwnedWeapon(weaponUid, m);
    const w = inst ? BY_ID.get(inst.weaponId) : null;
    if (!h || !w) return null;
    const compatible = w.compatibleClasses.includes(h.classKey);
    const before = window.V3Heroes.calcHeroStats(h.id, m);
    const removing = before.weaponUid === weaponUid;
    const after = compatible ? window.V3Heroes.calcHeroStats(h.id, m, removing ? null : weaponUid) : before;
    // Show the numbers the fight really uses.
    const H = window.V3Heroes;
    for (const x of [before, after]) { const bs = H.battleStats(h.id, m, x.weaponUid); x.hp = bs.hp; x.atk = bs.atk; }
    return {
      compatible,
      exclusiveActive: compatible && w.ownerHeroId === h.id,
      atk: after.atk - before.atk,
      hp: after.hp - before.hp,
      def: after.def - before.def,
      spd: after.spd - before.spd,
      crit: after.crit - before.crit,
      power: after.power - before.power,
      before, after, removing,
      combatBefore: window.V3Heroes.getCombatBonus(h.id, m, before.weaponUid),
      combatAfter: window.V3Heroes.getCombatBonus(h.id, m, after.weaponUid),
    };
  }

  // ---------- 3. Weapon Mutations ----------
  async function equipWeapon(heroId, weaponUid) {
    const h = window.V3Heroes?.getById?.(heroId);
    if (!h) return { error: 'Unknown hero' };
    let err = null;
    await window.ClassDuelV3.mutate((m) => {
      const inst = getOwnedWeapon(weaponUid, m);
      if (!inst) { err = 'Weapon not found'; return; }
      const w = BY_ID.get(inst.weaponId);
      if (!w || !w.compatibleClasses.includes(h.classKey)) { err = t('incompatibleWeapon'); return; }
      // Unequip from previous holder if any
      const prevHolder = findHolderHeroId(weaponUid, m);
      if (prevHolder >= 0 && m.v3Heroes[prevHolder]) m.v3Heroes[prevHolder].weaponUid = null;
      window.V3Heroes.ensureProg(m, h.id).weaponUid = weaponUid;
    });
    if (err) { if (typeof notify === 'function') notify(err); return { error: err }; }
    if (typeof notify === 'function') notify('🗡️ ' + t('equippedOk'));
    return { ok: true };
  }

  async function unequipWeapon(heroId) {
    await window.ClassDuelV3.mutate((m) => {
      if (m.v3Heroes?.[heroId]) m.v3Heroes[heroId].weaponUid = null;
    });
    if (typeof notify === 'function') notify(t('unequippedOk'));
    return { ok: true };
  }

  async function recommendEquip(heroId) {
    const m = window.ClassDuelV3?.me?.() || window.S?.me || {};
    const h = window.V3Heroes?.getById?.(heroId);
    if (!h) return { error: 'Unknown hero' };
    const candidates = (m.v3Weapons || []).filter((inst) => {
      const w = BY_ID.get(inst.weaponId);
      return w && w.compatibleClasses.includes(h.classKey);
    });
    if (!candidates.length) {
      if (typeof notify === 'function') notify(t('noCompatibleWeapon'));
      return { error: t('noCompatibleWeapon') };
    }
    let bestUid = null, bestPower = -Infinity;
    for (const inst of candidates) {
      const st = window.V3Heroes.calcHeroStats(h.id, m, inst.uid);
      if (st.power > bestPower) { bestPower = st.power; bestUid = inst.uid; }
    }
    if (bestUid) return equipWeapon(h.id, bestUid);
    return { error: 'None' };
  }

  async function toggleLock(weaponUid) {
    let locked = false;
    await window.ClassDuelV3.mutate((m) => {
      const inst = getOwnedWeapon(weaponUid, m);
      if (inst) { inst.locked = !inst.locked; locked = inst.locked; }
    });
    if (typeof notify === 'function') notify(locked ? '🔒 ' + t('weaponLocked') : '🔓 ' + t('weaponUnlocked'));
    return { ok: true, locked };
  }

  async function levelUpWeapon(weaponUid) {
    let err = null;
    await window.ClassDuelV3.mutate((m) => {
      const inst = getOwnedWeapon(weaponUid, m);
      if (!inst) { err = 'Not found'; return; }
      const st = calcWeaponInstanceStats(inst);
      if (inst.lv >= st.maxCap) { err = t('needBreakthrough'); return; }
      const oreCost = 2 + Math.floor(inst.lv / 3);
      if ((m.materials?.weaponOre || 0) < oreCost) { err = t('notEnoughOre'); return; }
      m.materials.weaponOre -= oreCost;
      inst.lv++;
    });
    if (err) { if (typeof notify === 'function') notify(err); return { error: err }; }
    if (typeof notify === 'function') notify('✨ ' + t('upgradeSuccess'));
    return { ok: true };
  }

  async function breakthroughWeapon(weaponUid) {
    let err = null;
    await window.ClassDuelV3.mutate((m) => {
      const inst = getOwnedWeapon(weaponUid, m);
      if (!inst) { err = 'Not found'; return; }
      if (inst.bt >= 4) { err = t('maxReached'); return; }
      const coreCost = 2 + inst.bt * 2;
      if ((m.materials?.weaponCore || 0) < coreCost) { err = t('notEnoughCore'); return; }
      m.materials.weaponCore -= coreCost;
      inst.bt++;
    });
    if (err) { if (typeof notify === 'function') notify(err); return { error: err }; }
    if (typeof notify === 'function') notify('✨ ' + t('upgradeSuccess'));
    return { ok: true };
  }

  async function refineWeapon(weaponUid, dupUid) {
    let err = null;
    await window.ClassDuelV3.mutate((m) => {
      const target = getOwnedWeapon(weaponUid, m);
      if (!target) { err = 'Not found'; return; }
      if (target.refine >= 5) { err = t('maxReached'); return; }
      const fodder = dupUid
        ? getOwnedWeapon(dupUid, m)
        : (m.v3Weapons || []).find((x) => x.uid !== target.uid && x.weaponId === target.weaponId && !x.locked && findHolderHeroId(x.uid, m) < 0);
      if (!fodder || fodder.uid === target.uid || fodder.weaponId !== target.weaponId) { err = t('noDuplicateForRefine'); return; }
      if (fodder.locked || findHolderHeroId(fodder.uid, m) >= 0) { err = t('cannotConsumeLocked'); return; }
      m.v3Weapons = m.v3Weapons.filter((x) => x.uid !== fodder.uid);
      target.refine++;
    });
    if (err) { if (typeof notify === 'function') notify(err); return { error: err }; }
    if (typeof notify === 'function') notify('💎 ' + t('refineSuccess'));
    return { ok: true };
  }

  async function dismantleWeapon(weaponUid) {
    let err = null, reward = null;
    await window.ClassDuelV3.mutate((m) => {
      const inst = getOwnedWeapon(weaponUid, m);
      if (!inst) { err = 'Not found'; return; }
      if (inst.locked) { err = t('dismantleBlockedLock'); return; }
      if (findHolderHeroId(inst.uid, m) >= 0) { err = t('dismantleBlockedEquip'); return; }
      const w = BY_ID.get(inst.weaponId);
      const rIdx = Math.max(1, RARITIES.indexOf(w?.rarity || 'R') + 1);
      const ore = rIdx * 6 + inst.lv;
      const core = rIdx * 2 + inst.bt;
      const gold = rIdx * 35;
      m.v3Weapons = m.v3Weapons.filter((x) => x.uid !== inst.uid);
      m.materials = m.materials || {};
      m.materials.weaponOre = (m.materials.weaponOre || 0) + ore;
      m.materials.weaponCore = (m.materials.weaponCore || 0) + core;
      m.coins = (m.coins || 0) + gold;
      reward = { ore, core, gold };
    });
    if (err) { if (typeof notify === 'function') notify(err); return { error: err }; }
    if (typeof notify === 'function') notify('🔨 ' + t('weaponOre') + ' +' + reward.ore + ' · ' + t('weaponCore') + ' +' + reward.core + ' · ' + t('gold') + ' +' + reward.gold);
    return { ok: true, reward };
  }

  // ---------- 4. Weapons Armory & Codex UI ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (k, p) => window.V3I18n ? window.V3I18n.t(k, p) : k;
  const isEn = () => (window.V3I18n?.getLang?.() === 'en');
  const wName = (w) => isEn() ? w.nameEn : w.nameZh;
  const typeLabel = (wt) => WEAPON_TYPES[wt] ? (isEn() ? WEAPON_TYPES[wt].en : WEAPON_TYPES[wt].zh) : wt;

  const ui = { heroId: null, selectedUid: null, rarity: 'ALL', wType: 'ALL', codexPage: 0 };

  function renderComparison(diff, heroId, m) {
    if (!diff.compatible) return '<span class="v3Diff neg">' + esc(t('incompatibleWeapon')) + '</span>';
    const en = isEn();
    function passive(st) {
      const effect = st.exclusiveActive && calcWeaponBonusForHero(heroId, st.weaponUid, m)?.passive;
      if (!effect) return en ? 'Off' : '未啟用';
      const unit = ['hpPct', 'atkPct', 'critBonus', 'healBoost', 'elemBoost'].includes(effect.kind) ? '%' : '';
      const note = effect.kind === 'healBoost' ? (en ? ' (not applied in combat)' : '（戰鬥尚未套用）') : '';
      return esc(en ? effect.nameEn : effect.nameZh) + ' (+' + effect.effectiveVal + unit + ')' + note;
    }
    const fields = [
      ['power', t('power')], ['hp', en ? 'HP' : '生命'], ['atk', en ? 'Hit bonus' : '傷害加成'], ['def', en ? 'DEF' : '防禦'],
      ['spd', en ? 'SPD' : '速度'], ['crit', en ? 'CRIT' : '暴擊'],
    ];
    const rows = fields.map(([key, label]) => {
      const delta = diff[key];
      const cls = delta > 0 ? 'pos' : delta < 0 ? 'neg' : 'zero';
      const unit = key === 'crit' ? '%' : '';
      return '<div class="v3CompareLine"><span>' + esc(label) + '</span><b>' +
        diff.before[key] + unit + ' → ' + diff.after[key] + unit + '</b><span class="v3Diff ' + cls + '">' +
        (delta > 0 ? '+' : '') + delta + unit + '</span></div>';
    }).join('');
    const combat = [['startArmor', en ? 'Armor' : '起始護甲'],
      ['defReduce', en ? 'Duel reduction' : '對決減傷'], ['critChance', en ? 'Crit' : '暴擊率'], ['lifesteal', en ? 'Drain' : '命中回血'],
      ['pierceBonus', en ? 'Pierce' : '穿透'], ['elemExtra', en ? 'Element' : '屬性增傷']]
      .filter(([key]) => diff.combatBefore[key] !== diff.combatAfter[key])
      .map(([key, label]) => {
        const fmt = val => ['critChance', 'elemExtra'].includes(key) ? Math.round(val * 100) + '%' : val;
        return label + ' ' + fmt(diff.combatBefore[key]) + ' → ' + fmt(diff.combatAfter[key]);
      });
    return '<b>' + esc(diff.removing ? (en ? 'After unequipping' : '卸下前後差異') : t('statDiff')) + '</b>' +
      rows + '<div>' + (en ? 'Exclusive' : '專屬效果') + '　' + passive(diff.before) + ' → ' + passive(diff.after) + '</div>' +
      (combat.length ? '<div>' + (en ? 'Battle bonuses' : '戰鬥加成') + '　' + combat.join(' · ') + '</div>' : '');
  }

  async function openWeaponsModal(focusHeroId) {
    // Ensure starter weapons exist on first visit
    const st = window.ClassDuelV3?.store?.();
    if (st && ensureStarterWeapons(st.me)) {
      window.LocalEngine.v3Commit();
      if (typeof act === 'function') await act('state', {}, true);
    }
    const m = window.ClassDuelV3?.me?.() || window.S?.me || { owned: [], v3Weapons: [], materials: {} };
    const ownedHeroes = m.owned || [];
    if (focusHeroId !== undefined && focusHeroId !== null) ui.heroId = Number(focusHeroId);
    if (ui.heroId === null || !ownedHeroes.includes(ui.heroId)) ui.heroId = ownedHeroes[0] ?? 0;

    const h = window.V3Heroes?.getById?.(ui.heroId);
    const prog = h ? window.V3Heroes.getProg(h.id, m) : null;
    const eqInst = prog?.weaponUid ? getOwnedWeapon(prog.weaponUid, m) : null;
    const eqData = eqInst ? BY_ID.get(eqInst.weaponId) : null;

    const inv = (m.v3Weapons || []).filter((inst) => {
      const w = BY_ID.get(inst.weaponId);
      if (!w) return false;
      if (ui.rarity !== 'ALL' && w.rarity !== ui.rarity) return false;
      if (ui.wType !== 'ALL' && w.weaponType !== ui.wType) return false;
      return true;
    });

    if (!ui.selectedUid || !getOwnedWeapon(ui.selectedUid, m)) {
      ui.selectedUid = eqInst?.uid || inv[0]?.uid || null;
    }

    const heroOpts = ownedHeroes.map((hid) =>
      '<option value="' + hid + '"' + (hid === ui.heroId ? ' selected' : '') + '>' + esc(window.V3Heroes.heroDisplayName(hid)) + ' (' + esc(window.V3Heroes.classLabel(window.V3Heroes.getById(hid).classKey)) + ')</option>'
    ).join('');

    const cardsHtml = inv.map((inst) => {
      const w = BY_ID.get(inst.weaponId);
      const stW = calcWeaponInstanceStats(inst);
      const holder = findHolderHeroId(inst.uid, m);
      const isSig = h && w.ownerHeroId === h.id;
      const compat = h && w.compatibleClasses.includes(h.classKey);
      const rc = RARITY_COLOR[w.rarity];
      return '<button type="button" class="v3WepCard ' + (inst.uid === ui.selectedUid ? 'sel' : '') + (!compat ? ' incompat' : '') + '" data-v3w="' + inst.uid + '" style="--rc:' + rc + '">' +
        '<div class="v3WcArt">' + weaponArtHtml(w.id) +
          (inst.locked ? '<span class="v3LockIc">🔒</span>' : '') +
          '<span class="v3RefTag">R' + inst.refine + '</span>' +
          (isSig ? '<span class="v3SigTag">✨</span>' : '') +
        '</div>' +
        '<div class="v3WcInfo"><b>' + esc(wName(w)) + '</b><small>Lv.' + inst.lv + ' · ' + (isEn() ? 'ATK ' : '攻擊 ') + stW.atk + (holder >= 0 ? ' · ⚔' + esc(window.V3Heroes.heroDisplayName(holder)) : '') + '</small></div>' +
      '</button>';
    }).join('');

    let detailHtml = '<p class="v3Note">' + esc(t('selectWeaponHint')) + '</p>';
    const selInst = ui.selectedUid ? getOwnedWeapon(ui.selectedUid, m) : null;
    if (selInst && h) {
      const w = BY_ID.get(selInst.weaponId);
      const stW = calcWeaponInstanceStats(selInst);
      const diff = previewEquipDiff(h.id, selInst.uid, m);
      const holder = findHolderHeroId(selInst.uid, m);
      const isEquippedHere = holder === h.id;
      const hasDup = (m.v3Weapons || []).some((x) => x.uid !== selInst.uid && x.weaponId === selInst.weaponId && !x.locked && findHolderHeroId(x.uid, m) < 0);
      const oreCost = 2 + Math.floor(selInst.lv / 3);
      const coreCost = 2 + selInst.bt * 2;
      detailHtml = '<div class="v3WepDetail">' +
        '<div class="v3WdTop">' + weaponArtHtml(w.id, 'v3WepBig') +
        '<div><h3>' + esc(wName(w)) + ' <span class="v3Badge">' + w.rarity + ' · R' + selInst.refine + '</span></h3>' +
        '<div class="v3TagRow"><span class="v3Tag">' + esc(typeLabel(w.weaponType)) + '</span><span class="v3Tag">Lv.' + selInst.lv + '/' + stW.maxCap + '</span><span class="v3Tag">' + (isEn() ? 'Base ATK' : '基礎攻擊') + ' +' + stW.atk + '</span><span class="v3Tag">' + (isEn() ? 'Extra ' : '附加') + esc(isEn() ? w.substat.en : w.substat.zh) + ' +' + stW.subVal + '</span></div>' +
        '<p class="v3Passive ' + (diff.exclusiveActive ? 'active' : '') + '">' + (diff.exclusiveActive ? '✨ ' : '🔒 ') + esc(isEn() ? w.exclusivePassive.descEn : w.exclusivePassive.descZh) + '</p>' +
        '</div></div><div class="v3DiffRow">' + renderComparison(diff, h.id, m) + '</div>' +
        '<div class="v3ActBar">' +
          (isEquippedHere
            ? '<button type="button" class="v3Btn" data-v3wa="unequip">' + esc(t('unequip')) + '</button>'
            : '<button type="button" class="v3Btn primary" data-v3wa="equip"' + (!diff.compatible ? ' disabled' : '') + '>🗡️ ' + esc(t('equip')) + '</button>') +
          '<button type="button" class="v3Btn" data-v3wa="lock">' + (selInst.locked ? '🔓 ' + esc(t('unlock')) : '🔒 ' + esc(t('lock'))) + '</button>' +
          '<button type="button" class="v3Btn" data-v3wa="lvl">▲ ' + esc(t('levelUp')) + ' (⛏' + oreCost + ')</button>' +
          '<button type="button" class="v3Btn" data-v3wa="bt">★ ' + esc(t('breakthrough')) + ' (💠' + coreCost + ')</button>' +
          '<button type="button" class="v3Btn" data-v3wa="refine"' + (!hasDup || selInst.refine >= 5 ? ' disabled' : '') + '>💎 ' + esc(t('refine')) + ' (R' + selInst.refine + '→R' + Math.min(5, selInst.refine + 1) + ')</button>' +
          '<button type="button" class="v3Btn danger" data-v3wa="dismantle"' + (selInst.locked || holder >= 0 ? ' disabled' : '') + '>🔨 ' + esc(t('dismantle')) + '</button>' +
        '</div>' +
      '</div>';
    }

    const rOpts = ['ALL', ...RARITIES].map((r) => '<option value="' + r + '"' + (ui.rarity === r ? ' selected' : '') + '>' + (r === 'ALL' ? t('allRarities') : r) + '</option>').join('');
    const tOpts = ['ALL', ...Object.keys(WEAPON_TYPES)].map((wt) => '<option value="' + wt + '"' + (ui.wType === wt ? ' selected' : '') + '>' + (wt === 'ALL' ? t('allWeaponTypes') : typeLabel(wt)) + '</option>').join('');

    const html = '<div class="v3MatBar"><span>⛏ ' + esc(t('weaponOre')) + ': <b>' + (m.materials?.weaponOre || 0) + '</b></span><span>💠 ' + esc(t('weaponCore')) + ': <b>' + (m.materials?.weaponCore || 0) + '</b></span><span>🪙 <b>' + (m.coins || 0) + '</b></span></div>' +
      '<details class="cdHow"><summary>' + (isEn() ? 'Where do stones come from?' : '石頭怎麼拿？') + '</summary><p>⛏ <b>' + esc(t('weaponOre')) + '</b>：' + (isEn() ? 'win any adventure stage (later chapters give more), dismantle spare weapons, or buy it in the shop.' : '打贏冒險關卡就會掉，越後面的章節越多。也能分解多的武器，或到商城用星石換。') + '</p><p>💠 <b>' + esc(t('weaponCore')) + '</b>：' + (isEn() ? 'beat chapter bosses (3 the first time, then 1 each win), dismantle weapons, or the shop.' : '打贏每章首領會掉，第一次 3 顆，之後每次 1 顆。也能分解武器，或到商城換。') + '</p><p>🪙 ' + (isEn() ? 'Heroes level up with Gold, not stones.' : '角色升級用金幣，不用石頭。') + '</p><button type="button" class="v3Btn primary" data-v3wgo>' + (isEn() ? 'Go to Adventure' : '去打關卡') + '</button></details>' +
      '<div class="v3HeroPickBar"><label>' + esc(t('equipForHero')) + ':</label><select class="v3Sel" data-v3wh="1">' + heroOpts + '</select>' +
      '<button type="button" class="v3Btn primary" data-v3rec="1">⚡ ' + esc(t('recommendEquip')) + '</button>' +
      '<button type="button" class="v3Btn" data-v3wcodex="1">📚 ' + esc(t('weaponCodex')) + '</button></div>' +
      (eqData ? '<p class="v3Note">' + esc(t('currentlyEquipped')) + ': <b>' + esc(wName(eqData)) + '</b> (Lv.' + eqInst.lv + ' · R' + eqInst.refine + ')</p>' : '') +
      detailHtml +
      '<div class="v3FilterBar"><select class="v3Sel" data-v3wf="rarity">' + rOpts + '</select><select class="v3Sel" data-v3wf="wType">' + tOpts + '</select></div>' +
      '<div class="v3CardGrid">' + (cardsHtml || '<p class="v3Note">' + esc(t('noMatches')) + '</p>') + '</div>';

    const dlg = document.getElementById('modal');
    if (!dlg) return;
    const top = dlg.open && dlg.dataset.view === 'weapons' ? dlg.querySelector('.v3PanelBody')?.scrollTop || 0 : 0;
    dlg.innerHTML = '<div class="v3Panel v3Wide" tabindex="-1" autofocus><div class="v3PanelHead"><h2>🗡️ ' + esc(t('weapons')) + ' (' + (m.v3Weapons?.length || 0) + ')</h2><button type="button" class="v3Close" data-v3x="1" aria-label="' + esc(t('close')) + '">✕</button></div><div class="v3PanelBody">' + html + '</div></div>';
    dlg.dataset.view = 'weapons';
    if (top) dlg.querySelector('.v3PanelBody').scrollTop = top;
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('[data-v3x]')?.addEventListener('click', () => dlg.close());
    dlg.querySelector('[data-v3wh]')?.addEventListener('change', (e) => { ui.heroId = Number(e.target.value); openWeaponsModal(ui.heroId); });
    dlg.querySelector('[data-v3rec]')?.addEventListener('click', async () => { await recommendEquip(ui.heroId); openWeaponsModal(ui.heroId); });
    dlg.querySelector('[data-v3wgo]')?.addEventListener('click', () => { dlg.close(); if (typeof handle === 'function') handle('stages'); });
    dlg.querySelector('[data-v3wcodex]')?.addEventListener('click', () => window.V3Heroes?.openCodexModal('weapons'));
    dlg.querySelector('[data-v3wf="rarity"]')?.addEventListener('change', (e) => { ui.rarity = e.target.value; openWeaponsModal(ui.heroId); });
    dlg.querySelector('[data-v3wf="wType"]')?.addEventListener('change', (e) => { ui.wType = e.target.value; openWeaponsModal(ui.heroId); });
    dlg.querySelectorAll('[data-v3w]').forEach((b) => b.addEventListener('click', () => { ui.selectedUid = b.dataset.v3w; dlg.dataset.view = ''; /* the details are at the top */ openWeaponsModal(ui.heroId); }));
    dlg.querySelectorAll('[data-v3wa]').forEach((b) => b.addEventListener('click', async () => {
      const a = b.dataset.v3wa;
      if (a === 'equip') await equipWeapon(ui.heroId, ui.selectedUid);
      else if (a === 'unequip') await unequipWeapon(ui.heroId);
      else if (a === 'lock') await toggleLock(ui.selectedUid);
      else if (a === 'lvl') await levelUpWeapon(ui.selectedUid);
      else if (a === 'bt') await breakthroughWeapon(ui.selectedUid);
      else if (a === 'refine') await refineWeapon(ui.selectedUid);
      else if (a === 'dismantle') { const r = await dismantleWeapon(ui.selectedUid); if (r.ok) ui.selectedUid = null; }
      openWeaponsModal(ui.heroId);
    }));
  }

  function renderCodexInModal(tabsHtml, onSwitchTab) {
    const m = window.ClassDuelV3?.me?.() || window.S?.me || { v3Weapons: [] };
    const ownedSet = new Set((m.v3Weapons || []).map((w) => w.weaponId));
    const list = DATA.filter((w) =>
      (ui.rarity === 'ALL' || w.rarity === ui.rarity) &&
      (ui.wType === 'ALL' || w.weaponType === ui.wType)
    );
    const PAGE = 20;
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE));
    if (ui.codexPage >= totalPages) ui.codexPage = 0;
    const slice = list.slice(ui.codexPage * PAGE, (ui.codexPage + 1) * PAGE);

    const rOpts = ['ALL', ...RARITIES].map((r) => '<option value="' + r + '"' + (ui.rarity === r ? ' selected' : '') + '>' + (r === 'ALL' ? t('allRarities') : r) + '</option>').join('');
    const tOpts = ['ALL', ...Object.keys(WEAPON_TYPES)].map((wt) => '<option value="' + wt + '"' + (ui.wType === wt ? ' selected' : '') + '>' + (wt === 'ALL' ? t('allWeaponTypes') : typeLabel(wt)) + '</option>').join('');

    const grid = slice.map((w) => {
      const has = ownedSet.has(w.id);
      const rc = RARITY_COLOR[w.rarity];
      return '<div class="v3WepCard ' + (has ? '' : 'locked') + '" style="--rc:' + rc + '">' +
        '<div class="v3WcArt">' + weaponArtHtml(w.id) + '</div>' +
        '<div class="v3WcInfo"><b>' + esc(wName(w)) + '</b><small>' + esc(typeLabel(w.weaponType)) + ' · ' + esc(isEn() ? w.ownerNameEn : w.ownerNameZh) + '</small></div>' +
      '</div>';
    }).join('');

    const prevLbl = isEn() ? '◀ Prev' : '◀ 上一頁';
    const nextLbl = isEn() ? 'Next ▶' : '下一頁 ▶';
    const pager = '<div class="v3Pager"><button type="button" class="v3PgBtn" data-v3wpg="-1"' + (ui.codexPage <= 0 ? ' disabled' : '') + '>' + prevLbl + '</button><span>' + (ui.codexPage + 1) + ' / ' + totalPages + ' (' + list.length + ')</span><button type="button" class="v3PgBtn" data-v3wpg="1"' + (ui.codexPage >= totalPages - 1 ? ' disabled' : '') + '>' + nextLbl + '</button></div>';

    const dlg = document.getElementById('modal');
    if (!dlg) return;
    dlg.dataset.view = '';
    dlg.innerHTML = '<div class="v3Panel v3Wide" tabindex="-1" autofocus><div class="v3PanelHead"><h2>📚 ' + esc(t('codexTitle')) + '</h2><button type="button" class="v3Close" data-v3x="1">✕</button></div><div class="v3PanelBody">' +
      tabsHtml + '<div class="v3FilterBar"><select class="v3Sel" data-v3wcf="rarity">' + rOpts + '</select><select class="v3Sel" data-v3wcf="wType">' + tOpts + '</select></div>' +
      '<div class="v3CardGrid">' + grid + '</div>' + pager + '</div></div>';
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('[data-v3x]')?.addEventListener('click', () => dlg.close());
    dlg.querySelectorAll('[data-v3ct]').forEach((b) => b.addEventListener('click', () => onSwitchTab(b.dataset.v3ct)));
    dlg.querySelector('[data-v3wcf="rarity"]')?.addEventListener('change', (e) => { ui.rarity = e.target.value; ui.codexPage = 0; renderCodexInModal(tabsHtml, onSwitchTab); });
    dlg.querySelector('[data-v3wcf="wType"]')?.addEventListener('change', (e) => { ui.wType = e.target.value; ui.codexPage = 0; renderCodexInModal(tabsHtml, onSwitchTab); });
    dlg.querySelectorAll('[data-v3wpg]').forEach((b) => b.addEventListener('click', () => { ui.codexPage += Number(b.dataset.v3wpg); renderCodexInModal(tabsHtml, onSwitchTab); }));
  }

  window.V3Weapons = {
    DATA, BY_ID, WEAPON_TYPES,
    getById: (id) => BY_ID.get(id) || null,
    getWeaponArtUrl, weaponArtHtml,
    makeInstance, ensureStarterWeapons, getOwnedWeapon, findHolderHeroId,
    calcWeaponInstanceStats, calcWeaponBonusForHero, previewEquipDiff,
    equipWeapon, unequipWeapon, recommendEquip, toggleLock,
    levelUpWeapon, breakthroughWeapon, refineWeapon, dismantleWeapon,
    openWeaponsModal, renderCodexInModal,
    cacheSize: () => W_CACHE.size,
  };
})();
