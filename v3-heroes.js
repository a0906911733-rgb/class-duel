'use strict';
/* Class Duel V3.0 — Phase 3: 100 Playable Heroes, 10-Element Matrix, Team Synergy, Lazy LRU SVG Portraits, Progression & UI */
(function () {
  const ALL = window.V3_HEROES_DATA || [];
  const ACTIVE = new Set(window.V3_ACTIVE_HEROES || ALL.map((h) => h.id));
  // DATA = the active roster (gacha, lists, codex). ALL/BY_ID keep every hero so owned and story heroes still resolve.
  const DATA = ALL.filter((h) => ACTIVE.has(h.id));
  const META = window.V3_HEROES_META || { CLASSES: {}, ELEMENTS: {}, FACTIONS: [] };
  const BY_ID = new Map(ALL.map((h) => [h.id, h]));

  const RARITIES = ['R', 'SR', 'SSR', 'UR', 'LR'];
  const RARITY_COLOR = { R: '#7ec8ff', SR: '#c89bff', SSR: '#ffd46e', UR: '#ff8a6b', LR: '#ff6ce8' };
  const RARITY_BASE_STAR = { R: 1, SR: 2, SSR: 3, UR: 4, LR: 5 };
  const RARITY_COST_MULT = { R: 0.55, SR: 0.75, SSR: 1.0, UR: 1.35, LR: 1.7 };
  const RARITY_BT_BONUS = { R: 0.16, SR: 0.14, SSR: 0.12, UR: 0.11, LR: 0.10 }; // R/SR get strong breakthrough curves

  // ---------- 1. Register all 100 heroes into Duel.C, Duel.K, and Duel.roster ----------
  const LEGACY_SET = new Set(Duel.roster);
  function makeHeroCards(h) {
    const sk = h.skills;
    const baseD = h.rarity === 'LR' ? 7 : h.rarity === 'UR' ? 6 : h.rarity === 'SSR' ? 6 : 5;
    const aMap = {
      dmg_ar:   { d: baseD, ar: 3 },
      armor:    { ar: baseD + 2, heal: 2 },
      pierce:   { d: baseD, pierce: 1, back: 2 },
      dmg_wk:   { d: baseD, wk: 2 },
      multi:    { d: Math.max(2, Math.floor(baseD / 2)), hits: 3 },
      heal_ar:  { heal: baseD + 1, ar: 3 },
      poison:   { d: Math.max(3, baseD - 1), ps: 3 },
      leech:    { d: baseD, leech: 2 },
      drain:    { d: baseD, drain: 2 },
    };
    const uMap = {
      burst:    { d: baseD + 3 },
      dmg_ar:   { d: baseD + 1, ar: 5 },
      multi:    { d: Math.max(3, Math.floor((baseD + 1) / 2)), hits: 3 },
      pierce:   { d: baseD + 2, pierce: 1 },
      heal_bo:  { heal: baseD, bo: 4 },
      dmg_draw: { d: baseD + 1, draw: 2 },
      dmg_bo:   { d: baseD + 1, bo: 3 },
    };
    const rows = [
      [sk.normal.nameZh, sk.normal.descZh, 5, { d: baseD }],
      [sk.active.nameZh, sk.active.descZh, 4, aMap[sk.active.kind] || { d: baseD, bo: 2 }],
      [sk.ultimate.nameZh, sk.ultimate.descZh, 3, uMap[sk.ultimate.kind] || { d: baseD + 2 }],
    ];
    return rows;
  }

  for (const h of ALL) {
    if (!Duel.C[h.id]) {
      const hp = Math.max(22, Math.min(36, Math.round(h.baseStats.hp / 4.2)));
      Duel.add(h.nameZh, hp, h.classZh + '·' + h.elementZh, META.ELEMENTS[h.element]?.color || '#f6d27a', makeHeroCards(h), h.id);
    }
    Duel.C[h.id].el = h.element;
    Duel.C[h.id].legacyEl = h.legacyEl;
    Duel.C[h.id].v3 = h;
    Duel.C[h.id].v3El = h.element;
  }
  // Mutate Duel.roster in-place so destructured references (e.g. local-engine.js) see the active roster
  Duel.roster.length = 0;
  for (const h of DATA) Duel.roster.push(h.id);

  // ---------- 2. 10-Element Advantage Matrix (1.25x / 0.85x) ----------
  const LEGACY_EL_MAP = { '火': 'fire', '水': 'water', '風': 'wind', '地': 'earth', '雷': 'lightning', '光': 'light', '暗': 'dark' };
  const EL_STRONG = {
    fire:      ['ice', 'nature'],
    ice:       ['wind', 'nature'],
    wind:      ['earth'],
    earth:     ['lightning', 'void'],
    lightning: ['water'],
    water:     ['fire'],
    nature:    ['water', 'earth', 'void'],
    light:     ['dark'],
    dark:      ['light'],
    void:      ['light', 'dark'],
  };
  function normEl(el) {
    if (!el) return '';
    return LEGACY_EL_MAP[el] || String(el).toLowerCase();
  }
  function elemMultiplier(atkEl, defEl) {
    const a = normEl(atkEl), d = normEl(defEl);
    if (!a || !d || a === d) return 1.0;
    if (EL_STRONG[a]?.includes(d)) return 1.25;
    if (EL_STRONG[d]?.includes(a)) return 0.85;
    return 1.0;
  }

  // ---------- 3. Team Synergy Calculation ----------
  function calcTeamSynergy(teamIds) {
    const ids = (teamIds || []).filter((id) => BY_ID.has(Number(id))).map(Number);
    const bonuses = { atkPct: 0, hpPct: 0, defPct: 0, critBonus: 0, startArmor: 0, tags: [] };
    if (!ids.length) return bonuses;
    if (ids.length >= 4) {
      bonuses.atkPct += 12; bonuses.hpPct += 12;
      bonuses.tags.push({ zh: '滿編戰陣 (攻擊+12% 生命+12%)', en: 'Full Party (ATK+12% HP+12%)' });
    } else if (ids.length === 3) {
      bonuses.atkPct += 8; bonuses.hpPct += 8;
      bonuses.tags.push({ zh: '三人聯攜 (攻擊+8% 生命+8%)', en: 'Triad Pact (ATK+8% HP+8%)' });
    } else if (ids.length === 2) {
      bonuses.atkPct += 5; bonuses.hpPct += 5;
      bonuses.tags.push({ zh: '雙人協戰 (攻擊+5% 生命+5%)', en: 'Duo Vanguard (ATK+5% HP+5%)' });
    }
    const elCounts = {}, clsCounts = {};
    for (const id of ids) {
      const h = BY_ID.get(id);
      elCounts[h.element] = (elCounts[h.element] || 0) + 1;
      clsCounts[h.classKey] = (clsCounts[h.classKey] || 0) + 1;
    }
    const maxEl = Math.max(...Object.values(elCounts));
    const distinctEl = Object.keys(elCounts).length;
    if (maxEl >= 3) {
      bonuses.atkPct += 15; bonuses.hpPct += 10;
      bonuses.tags.push({ zh: '元素共鳴 III (攻擊+15% 生命+10%)', en: 'Elemental Resonance III (ATK+15% HP+10%)' });
    } else if (maxEl >= 2) {
      bonuses.atkPct += 8; bonuses.hpPct += 5;
      bonuses.tags.push({ zh: '元素共鳴 II (攻擊+8% 生命+5%)', en: 'Elemental Resonance II (ATK+8% HP+5%)' });
    }
    if (distinctEl >= 4) {
      bonuses.atkPct += 10; bonuses.hpPct += 10; bonuses.defPct += 10; bonuses.critBonus += 5;
      bonuses.tags.push({ zh: '四元和諧 (全屬性+10% 暴擊+5%)', en: 'Prismatic Harmony (ALL+10% CRIT+5%)' });
    }
    const tanks = (clsCounts.knight || 0) + (clsCounts.warrior || 0);
    const healers = clsCounts.priest || 0;
    const strikers = (clsCounts.assassin || 0) + (clsCounts.archer || 0) + (clsCounts.gunslinger || 0) + (clsCounts.mage || 0);
    if (tanks >= 1 && healers >= 1) {
      bonuses.hpPct += 10; bonuses.startArmor += 2;
      bonuses.tags.push({ zh: '聖盾陣線 (生命+10% 開場護甲+2)', en: 'Iron Sanctum (HP+10% Start Armor+2)' });
    }
    if (strikers >= 2) {
      bonuses.atkPct += 10; bonuses.critBonus += 4;
      bonuses.tags.push({ zh: '疾襲突擊 (攻擊+10% 暴擊+4%)', en: 'Blitz Formation (ATK+10% CRIT+4%)' });
    }
    if ((clsCounts.spellblade || 0) >= 1 && ((clsCounts.summoner || 0) + (clsCounts.mage || 0)) >= 1) {
      bonuses.atkPct += 8; bonuses.defPct += 8;
      bonuses.tags.push({ zh: '魔劍秘法 (攻擊+8% 防禦+8%)', en: 'Arcane Vanguard (ATK+8% DEF+8%)' });
    }
    return bonuses;
  }

  // ---------- 4. Lazy LRU-Cached Original Layered SVG Artwork ----------
  const SVG_CACHE = new Map();
  const LRU_MAX = 48;

  function renderWeaponSilhouette(type, color, accent) {
    switch (type) {
      case 'greatsword': return '<path d="M172 52 L182 40 L186 155 L176 155 Z" fill="' + accent + '" stroke="' + color + '" stroke-width="2"/><rect x="164" y="152" width="30" height="7" rx="3" fill="#ffd97d"/><rect x="176" y="159" width="6" height="22" fill="#443026"/>';
      case 'lance':      return '<path d="M176 24 L188 70 L176 80 L164 70 Z" fill="' + accent + '" stroke="' + color + '" stroke-width="2"/><rect x="174" y="78" width="5" height="125" fill="#9ea8b8"/><path d="M22 128 Q45 110 66 128 L60 185 Q44 202 28 185 Z" fill="' + color + '" opacity=".85" stroke="#ffe5a3" stroke-width="2.5"/>';
      case 'dagger':     return '<path d="M34 115 L52 92 L58 145 L44 148 Z" fill="' + accent + '"/><path d="M168 115 L150 92 L144 145 L158 148 Z" fill="' + accent + '"/>';
      case 'staff':      return '<rect x="172" y="66" width="6" height="138" rx="3" fill="#8b6944"/><circle cx="175" cy="54" r="14" fill="' + color + '" stroke="' + accent + '" stroke-width="3"/><circle cx="175" cy="54" r="6" fill="#fff"/>';
      case 'bow':        return '<path d="M162 42 Q204 118 162 194" fill="none" stroke="' + accent + '" stroke-width="5" stroke-linecap="round"/><line x1="162" y1="44" x2="162" y2="192" stroke="#fff6d6" stroke-width="1.5"/>';
      case 'scepter':    return '<rect x="171" y="78" width="6" height="124" fill="#e8c97a"/><path d="M174 36 L186 58 L174 78 L162 58 Z" fill="' + accent + '" stroke="#fff" stroke-width="2"/><circle cx="174" cy="58" r="5" fill="' + color + '"/>';
      case 'grimoire':   return '<rect x="148" y="122" width="44" height="56" rx="5" fill="#2a1d44" stroke="' + color + '" stroke-width="3"/><polygon points="170,134 180,150 170,166 160,150" fill="' + accent + '"/>';
      case 'battleaxe':  return '<rect x="171" y="48" width="7" height="150" fill="#5e3e28"/><path d="M174 58 Q206 44 202 92 Q188 106 174 96 Z" fill="' + accent + '" stroke="' + color + '" stroke-width="2.5"/><path d="M172 62 Q148 54 152 90 Q162 100 172 92 Z" fill="' + color + '"/>';
      case 'firearm':    return '<rect x="142" y="126" width="56" height="14" rx="3" fill="#3a4559" stroke="' + accent + '" stroke-width="2"/><rect x="150" y="138" width="14" height="24" rx="3" fill="#5d3f2c"/><circle cx="196" cy="133" r="5" fill="' + color + '"/>';
      default:           return '<path d="M168 42 L182 32 L184 152 L170 152 Z" fill="' + color + '" stroke="' + accent + '" stroke-width="2"/><path d="M174 54 L179 138" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/><rect x="160" y="150" width="32" height="7" rx="3" fill="#e5c878"/>';
    }
  }

  function renderHeadgear(kind, color, accent) {
    switch (kind) {
      case 'crown':   return '<path d="M74 58 L82 36 L94 50 L105 30 L116 50 L128 36 L136 58 Z" fill="#ffd977" stroke="#fff4cc" stroke-width="1.5"/>';
      case 'hood':    return '<path d="M62 108 Q64 38 105 34 Q146 38 148 108 Q134 62 105 60 Q76 62 62 108 Z" fill="' + color + '" opacity=".85"/>';
      case 'helm':    return '<path d="M70 74 Q74 36 105 34 Q136 36 140 74 L126 66 L105 72 L84 66 Z" fill="#cfd8e6" stroke="' + color + '" stroke-width="2"/>';
      case 'horns':   return '<path d="M78 58 Q58 34 72 22 Q74 40 86 52 Z" fill="' + accent + '"/><path d="M132 58 Q152 34 138 22 Q136 40 124 52 Z" fill="' + accent + '"/>';
      case 'halo':    return '<ellipse cx="105" cy="28" rx="32" ry="8" fill="none" stroke="#ffe999" stroke-width="3.5" opacity=".9"/>';
      case 'hat':     return '<ellipse cx="105" cy="58" rx="48" ry="10" fill="#231c38" stroke="' + color + '" stroke-width="2"/><path d="M80 56 L105 18 L130 56 Z" fill="#2b2144" stroke="' + accent + '" stroke-width="1.5"/>';
      case 'tiara':   return '<path d="M78 58 Q105 40 132 58 L105 48 Z" fill="' + accent + '" stroke="#fff" stroke-width="1.5"/>';
      case 'visor':   return '<rect x="76" y="74" width="58" height="12" rx="6" fill="' + color + '" opacity=".78" stroke="#fff" stroke-width="1.5"/>';
      case 'bandana': return '<path d="M73 62 Q105 52 137 62 L135 72 Q105 64 75 72 Z" fill="' + color + '"/>';
      default:        return '<polygon points="105,34 114,52 105,60 96,52" fill="' + accent + '" stroke="#fff" stroke-width="1.5"/>';
    }
  }

  function buildHeroSvgDataUri(h) {
    const v = h.visual;
    const rc = RARITY_COLOR[h.rarity] || '#ffd46e';
    const rings = Array.from({ length: v.auraRings }, (_, i) =>
      '<circle cx="105" cy="116" r="' + (62 + i * 16) + '" fill="none" stroke="' + (i % 2 ? v.secondary : v.primary) + '" stroke-width="' + (2.2 - i * 0.5) + '" stroke-dasharray="' + (i === 0 ? 'none' : '8 6') + '" opacity="' + (0.45 - i * 0.1) + '"/>'
    ).join('');
    const hairBack = v.hair === 'long' || v.hair === 'twin'
      ? '<path d="M68 78 Q58 140 72 175 L138 175 Q152 140 142 78 Z" fill="' + v.hairColor + '"/>'
      : v.hair === 'spiky' || v.hair === 'wild'
      ? '<path d="M64 82 L54 58 L76 62 L72 38 L94 52 L105 30 L118 52 L138 38 L134 62 L156 58 L146 82 Z" fill="' + v.hairColor + '"/>'
      : '<ellipse cx="105" cy="76" rx="38" ry="34" fill="' + v.hairColor + '"/>';
    const outfit = v.outfit === 'plate' || v.outfit === 'brigandine'
      ? '<path d="M56 142 Q105 124 154 142 L164 236 L46 236 Z" fill="#232c44" stroke="' + v.primary + '" stroke-width="3"/><path d="M48 148 Q72 130 88 152 L74 174 Z" fill="' + v.primary + '"/><path d="M162 148 Q138 130 122 152 L136 174 Z" fill="' + v.primary + '"/><polygon points="105,146 118,168 105,190 92,168" fill="' + v.secondary + '"/>'
      : '<path d="M54 144 Q105 126 156 144 L168 236 L42 236 Z" fill="#1b1a36" stroke="' + v.secondary + '" stroke-width="2.5"/><path d="M84 140 L105 224 L126 140 Z" fill="' + v.primary + '" opacity=".85"/><circle cx="105" cy="156" r="9" fill="' + rc + '"/>';

    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 250">' +
      '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + v.darkBg + '"/><stop offset="100%" stop-color="#070a18"/></linearGradient>' +
      '<radialGradient id="gl" cx="50%" cy="44%" r="52%"><stop offset="0%" stop-color="' + v.primary + '" stop-opacity=".42"/><stop offset="100%" stop-color="' + v.primary + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="210" height="250" rx="14" fill="url(#bg)"/>' +
      '<rect width="210" height="250" rx="14" fill="url(#gl)"/>' +
      rings +
      renderWeaponSilhouette(v.weaponType, v.primary, v.secondary) +
      hairBack +
      outfit +
      '<rect x="96" y="114" width="18" height="22" rx="6" fill="' + v.skin + '"/>' +
      '<ellipse cx="105" cy="86" rx="28" ry="31" fill="' + v.skin + '"/>' +
      '<path d="M77 78 Q105 56 133 78 Q122 64 105 66 Q88 64 77 78 Z" fill="' + v.hairColor + '"/>' +
      '<ellipse cx="94" cy="88" rx="4.2" ry="5" fill="#15192b"/><ellipse cx="116" cy="88" rx="4.2" ry="5" fill="#15192b"/>' +
      '<circle cx="95" cy="86.5" r="1.8" fill="' + v.secondary + '"/><circle cx="117" cy="86.5" r="1.8" fill="' + v.secondary + '"/>' +
      '<path d="M98 103 Q105 107 112 103" fill="none" stroke="#8a5646" stroke-width="2" stroke-linecap="round"/>' +
      renderHeadgear(v.headgear, v.primary, v.secondary) +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // ---------- Advanced looks: form 2 and 3 have their own art in form/ (made by tools/art/forms.py) ----------
  const FORM_NEED = { 2: { bt: 2, lv: 40 }, 3: { bt: 4, lv: 60 } }, FORM_NAME = { 1: ['初始', 'Origin'], 2: ['月華', 'Moonlit'], 3: ['星極', 'Zenith'] };
  const hasForms = (id) => (window.V3_ACTIVE_HEROES || []).includes(Number(id));
  const formMax = (p) => (p.bt >= 4 && p.lv >= 60 ? 3 : p.bt >= 2 && p.lv >= 40 ? 2 : 1);
  function formOf(id, me) {
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me;
    if (!m?.owned?.includes(Number(id)) || !hasForms(id)) return 1;
    const p = getProg(id, m), max = formMax(p); return Math.min(max, p.look || max);
  }
  function getBustUrl(id, form) {
    const h = BY_ID.get(Number(id));
    if (!h) return '';
    const f = form || formOf(id); if (f > 1) return 'form/bust-' + h.id + '-' + f + '.webp';
    if (h.visual.hasWebp) return 'bust-' + h.id + '.webp';
    return getPortraitUrl(id, 1);
  }
  function bustHtml(id, cls = 'v3BustImg', form = 0) {
    const h = BY_ID.get(Number(id));
    if (!h) return '';
    const src = getBustUrl(h.id, form);
    return '<img class="' + cls + '" loading="eager" decoding="async" draggable="false" src="' + src + '" alt="' + esc(heroDisplayName(h.id)) + '" onerror="window.V3Heroes&&window.V3Heroes.handleImgError(this,' + h.id + ')">';
  }
  function getPortraitUrl(id, form) {
    const h = BY_ID.get(Number(id));
    if (!h) return '';
    const f = form || formOf(id); if (f > 1) return 'form/full-' + h.id + '-' + f + '.webp';
    if (h.visual.hasWebp) return 'full-' + h.id + '.webp';
    if (SVG_CACHE.has(h.id)) {
      const val = SVG_CACHE.get(h.id);
      SVG_CACHE.delete(h.id);
      SVG_CACHE.set(h.id, val);
      return val;
    }
    const uri = buildHeroSvgDataUri(h);
    if (SVG_CACHE.size >= LRU_MAX) {
      const oldest = SVG_CACHE.keys().next().value;
      SVG_CACHE.delete(oldest);
    }
    SVG_CACHE.set(h.id, uri);
    return uri;
  }

  const PRELOADED = new Map();
  function preload(ids) {
    const list = Array.isArray(ids) ? ids : [ids];
    for (const rawId of list) {
      const id = Number(rawId);
      if (!BY_ID.has(id) || PRELOADED.has(id)) continue;
      const img = new Image();
      img.decoding = 'sync';
      img.src = 'full-' + id + '.webp';
      PRELOADED.set(id, img);
    }
  }
  function fallbackSvgUri(id) {
    const h = BY_ID.get(Number(id));
    return h ? buildHeroSvgDataUri(h) : '';
  }
  function handleImgError(img, id) {
    const tries = Number(img.dataset.fb || 0);
    if (tries < 2) {
      img.dataset.fb = String(tries + 1);
      setTimeout(() => { img.src = 'full-' + id + '.webp?r=' + (tries + 1); }, 120 * (tries + 1));
    } else if (tries === 2) {
      img.dataset.fb = '3';
      const svg = fallbackSvgUri(id);
      if (svg) img.src = svg;
    }
  }
  function portraitHtml(id, cls = 'v3PortImg', form = 0) {
    const h = BY_ID.get(Number(id));
    if (!h) return '';
    const later = cls === 'v3ArtImg'; // rows of picture tiles: fetch only the ones on screen
    if (!later) preload(h.id);
    const src = getPortraitUrl(h.id, form);
    return '<img class="' + cls + '" ' + (later ? 'loading="lazy" decoding="async"' : 'loading="eager" decoding="sync" fetchpriority="high"') + ' draggable="false" src="' + src + '" alt="' + esc(heroDisplayName(h.id)) + '" onerror="window.V3Heroes&&window.V3Heroes.handleImgError(this,' + h.id + ')">';
  }
  setTimeout(() => {
    try {
      const m = window.ClassDuelV3?.me?.() || window.S?.me;
      const team = (m?.v3Team || []).filter((id) => (m?.owned || []).includes(id));
      preload((team.length ? team : m?.owned || [0]).slice(0, 4)); // the people on the home screen; others load when shown
    } catch (_) {}
  }, 60);

  // ---------- 5. Hero Progression State & Stats ----------
  // A duplicate hero becomes shards of that hero, and only those shards can raise its stars.
  const DUP_SHARDS = Object.freeze({ R: 10, SR: 15, SSR: 20, UR: 30, LR: 50 });
  const STAR_COST = Object.freeze({ 1: 10, 2: 20, 3: 40, 4: 60, 5: 100 }); // shards from this star to the next
  const MAX_STAR = 6, MAXED_SHARD_GOLD = 20;
  const starNeed = (star) => STAR_COST[star] || 0;
  function canStarUp(id, me) {
    const p = getProg(id, me);
    return p.star < MAX_STAR && p.shards >= starNeed(p.star);
  }
  // Mutates the save. At six stars a duplicate pays gold, so no pull is wasted.
  function addDuplicate(m, id) {
    const h = BY_ID.get(Number(id)), p = ensureProg(m, id), n = DUP_SHARDS[h?.rarity] || 10;
    if (p.star >= MAX_STAR) { m.coins = (Number(m.coins) || 0) + n * MAXED_SHARD_GOLD; return { shards: 0, gold: n * MAXED_SHARD_GOLD }; }
    if (!m.materials || typeof m.materials !== 'object') m.materials = {};
    p.shards += n;
    m.materials['shard_' + id] = p.shards;
    return { shards: n, gold: 0, have: p.shards, need: starNeed(p.star) };
  }
  function defaultProg(id) {
    const h = BY_ID.get(Number(id));
    return {
      lv: 1,
      bt: 0,
      star: h ? (RARITY_BASE_STAR[h.rarity] || 1) : 1,
      skills: [1, 1, 1, 1],
      gear: 0,
      awake: 0,
      affinity: 0,
      shards: 0,
      weaponUid: null,
    };
  }

  function getProg(id, me) {
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me || {};
    const raw = m.v3Heroes?.[id];
    const def = defaultProg(id);
    const xpLv = Math.min(60, 1 + Math.floor((Number(m.xp?.[id]) || 0) / 60));
    if (!raw) return { ...def, lv: Math.max(def.lv, xpLv) };
    return {
      lv: Math.max(Number(raw.lv) || def.lv, xpLv),
      bt: Number(raw.bt) || 0,
      star: Math.max(def.star, Number(raw.star) || def.star),
      skills: Array.isArray(raw.skills) && raw.skills.length === 4 ? raw.skills.map((x) => Number(x) || 1) : def.skills,
      gear: Number(raw.gear) || 0,
      awake: Number(raw.awake) || 0,
      affinity: Number(raw.affinity) || 0,
      shards: Number(raw.shards) || 0,
      weaponUid: raw.weaponUid || null,
      look: Number(raw.look) || 0,
      formSeen: Number(raw.formSeen) || 1,
    };
  }

  function ensureProg(m, id) {
    if (!m.v3Heroes || typeof m.v3Heroes !== 'object') m.v3Heroes = {};
    // Keep unknown save fields and any earned upgrades. XP and rarity set floors.
    const normalized = getProg(id, m);
    const current = m.v3Heroes[id];
    if (current && typeof current === 'object') Object.assign(current, normalized);
    else m.v3Heroes[id] = normalized;
    return m.v3Heroes[id];
  }

  function calcHeroStats(id, me, overrideWeaponUid) {
    const h = BY_ID.get(Number(id));
    if (!h) return { hp: 100, atk: 20, def: 10, spd: 10, crit: 10, power: 100, exclusiveActive: false };
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me || {};
    const p = getProg(h.id, m);
    const btMult = 1 + p.bt * (RARITY_BT_BONUS[h.rarity] || 0.12);
    const starMult = 1 + Math.max(0, p.star - 1) * 0.12;
    const awakeMult = 1 + p.awake * 0.10;
    const totalMult = btMult * starMult * awakeMult;

    let hp   = Math.round((h.baseStats.hp  + (p.lv - 1) * h.growth.hp  + p.gear * 8 + p.affinity * 6) * totalMult);
    let atk  = Math.round((h.baseStats.atk + (p.lv - 1) * h.growth.atk + p.gear * 2.4 + p.affinity * 1.5) * totalMult);
    let def  = Math.round((h.baseStats.def + (p.lv - 1) * h.growth.def + p.gear * 1.6 + p.affinity * 1.0) * totalMult);
    let spd  = Math.round((h.baseStats.spd + (p.lv - 1) * h.growth.spd + p.gear * 0.4) * (1 + p.awake * 0.04));
    let crit = Math.min(75, Math.round(h.baseStats.crit + p.awake * 3 + p.bt * 1.5));

    // Apply equipped weapon stats + owner exclusive passive
    const wUid = overrideWeaponUid !== undefined ? overrideWeaponUid : p.weaponUid;
    let exclusiveActive = false;
    let weaponPower = 0;
    if (wUid && window.V3Weapons) {
      const wBonus = window.V3Weapons.calcWeaponBonusForHero(h.id, wUid, m);
      if (wBonus) {
        atk += wBonus.atk;
        hp  += wBonus.hp;
        def += wBonus.def;
        spd += wBonus.spd;
        crit = Math.min(85, crit + wBonus.crit);
        if (wBonus.atkPct) atk = Math.round(atk * (1 + wBonus.atkPct / 100));
        if (wBonus.hpPct)  hp  = Math.round(hp  * (1 + wBonus.hpPct / 100));
        exclusiveActive = wBonus.exclusiveActive;
        weaponPower = wBonus.powerBonus;
      }
    }

    const skillSum = p.skills.reduce((a, b) => a + b, 0);
    const power = Math.round(hp * 1.15 + atk * 6.2 + def * 4.5 + spd * 3.0 + crit * 4.5 + skillSum * 18 + weaponPower);
    return { hp, atk, def, spd, crit, power, lv: p.lv, bt: p.bt, star: p.star, gear: p.gear, awake: p.awake, affinity: p.affinity, weaponUid: wUid, exclusiveActive };
  }

  function calcHeroPower(id, me) {
    return calcHeroStats(id, me).power;
  }

  function getActiveTeam(me) {
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me || {};
    const owned = Array.isArray(m.owned) ? m.owned : [];
    let team = Array.isArray(m.v3Team) ? m.v3Team.filter((id) => owned.includes(id) && BY_ID.has(id)) : [];
    if (!team.length && owned.length) team = owned.slice(0, Math.min(4, owned.length));
    return team;
  }

  function calcTeamPower(me) {
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me || {};
    const team = getActiveTeam(m);
    if (!team.length) return calcHeroPower(0, m); // no hero yet: the starting Fighter does the fighting
    const syn = calcTeamSynergy(team);
    const synMult = 1 + (syn.atkPct + syn.hpPct + syn.defPct) / 250;
    const sum = team.reduce((acc, id) => acc + calcHeroPower(id, m), 0);
    return Math.round(sum * synMult);
  }

  /** Real combat bonuses injected into rules.js & local-engine.js */
  // What a hero really brings to a stage. The hero page, the weapon page and the battle all read these numbers.
  const HP_BY_RARITY = { R: 1, SR: 1.1, SSR: 1.2, UR: 1.3, LR: 1.4 };
  // How hard each hero hits, measured with auto-play so every kit is worth using.
  const POWER = { 0: 1.60, 1: 1.13, 2: 1.07, 3: 1.36, 4: 1.50, 8: 0.79, 9: 1.60, 10: 0.83, 13: 0.88, 18: 0.70, 19: 0.70, 20: 0.70, 21: 0.86, 24: 0.91, 29: 0.70, 32: 0.93, 34: 1.07, 35: 0.70, 37: 0.70, 38: 0.70, 39: 0.78, 41: 1.33, 46: 1.48, 49: 1.15, 50: 1.24, 55: 1.46, 57: 1.23, 60: 0.89, 62: 1.04, 63: 1.12, 64: 0.93, 66: 1.07, 67: 0.95, 68: 1.04, 69: 0.70, 70: 0.79, 78: 0.79, 87: 0.70, 88: 0.87, 89: 0.87, 90: 0.70, 91: 0.77, 92: 0.70, 93: 0.70, 94: 1.07, 95: 0.70, 96: 0.72, 97: 0.70, 98: 0.70, 99: 0.70 };
  const battlePower = (id) => POWER[id] || 1;
  const battleHp = (id, lv, hpBonus) => Math.round((Duel.C[id].h + (lv - 1) * 2) * (HP_BY_RARITY[BY_ID.get(Number(id))?.rarity] || 1)) + (hpBonus || 0);
  function battleStats(id, me, weaponUid) {
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me || {}, b = getCombatBonus(id, m, weaponUid), lv = getProg(id, m).lv;
    return { hp: battleHp(id, lv, b.hpBonus), atk: Math.round((Math.floor(lv / 3) + b.atkBonus) * battlePower(id)), startArmor: b.startArmor };
  }
  function getCombatBonus(heroId, me, overrideWeaponUid) {
    const m = me || window.ClassDuelV3?.me?.() || window.S?.me || {};
    const h = BY_ID.get(Number(heroId));
    if (!h) return null;
    const st = calcHeroStats(h.id, m, overrideWeaponUid);
    const p = getProg(h.id, m);
    const team = getActiveTeam(m);
    const syn = calcTeamSynergy(team.includes(h.id) ? team : [h.id]);

    // Scale RPG stats into Duel's card-battle HP/ATK numbers cleanly without breaking balance
    const baseSt = h.baseStats;
    const earnedStars = Math.max(0, p.star - (RARITY_BASE_STAR[h.rarity] || 1));
    const hpGain = Math.max(0, Math.floor((st.hp - baseSt.hp) / 18) + Math.floor(syn.hpPct / 10)) + earnedStars * 2;
    let atkBonus = Math.max(0, Math.floor((st.atk - baseSt.atk) / 7) + Math.floor((p.skills[0] + p.skills[1] - 2) / 3) + Math.floor(syn.atkPct / 12));
    const defReduce = Math.min(3, Math.floor((st.def - baseSt.def) / 10));
    let startArmor = syn.startArmor + (h.skills.passive.kind === 'start_ar' ? 2 : 0);
    let critChance = Math.min(0.65, (st.crit + syn.critBonus) / 100);
    let lifesteal = 0, pierceBonus = 0, elemExtra = 0, healPct = 0, passiveLabel = '';

    if (st.weaponUid && window.V3Weapons) {
      const wb = window.V3Weapons.calcWeaponBonusForHero(h.id, st.weaponUid, m);
      if (wb) {
        // Weapon ALWAYS gives a measurable direct combat ATK bonus (>= 1)
        atkBonus += Math.max(1, Math.round(wb.atk / 6));
        if (wb.exclusiveActive && wb.passive) {
          passiveLabel = wb.passive.nameZh;
          if (wb.passive.kind === 'startArmor') startArmor += wb.passive.effectiveVal;
          else if (wb.passive.kind === 'lifesteal') lifesteal += wb.passive.effectiveVal;
          else if (wb.passive.kind === 'pierceDmg') pierceBonus += wb.passive.effectiveVal;
          else if (wb.passive.kind === 'elemBoost') elemExtra += wb.passive.effectiveVal / 100;
          else if (wb.passive.kind === 'healBoost') healPct += wb.passive.effectiveVal / 100;
          else if (wb.passive.kind === 'atkPct') atkBonus += Math.max(1, Math.round(wb.passive.effectiveVal / 10));
        }
      }
    }

    return {
      heroId: h.id,
      element: h.element,
      hpBonus: hpGain,
      atkBonus,
      defReduce,
      startArmor,
      critChance,
      critMult: 1.35,
      lifesteal,
      pierceBonus,
      elemExtra,
      healPct,
      passiveLabel,
      synergyTags: syn.tags,
    };
  }

  // ---------- 6. Progression Mutations (saved via ClassDuelV3.mutate) ----------
  function upgradeCost(h, base, scale, step) {
    const cm = RARITY_COST_MULT[h.rarity] || 1;
    return Math.max(10, Math.round((base + step * scale) * cm));
  }

  // Levels get dearer after 20, so the last chapters take about two weeks of play, not four days.
  const levelCost = (h, lv) => Math.round(upgradeCost(h, 25, 10, lv) * (1 + Math.max(0, lv - 15) * 0.15));

  async function doUpgrade(id, kind, slot) {
    const h = BY_ID.get(Number(id));
    if (!h) return { error: 'Unknown hero' };
    let err = null;
    await window.ClassDuelV3.mutate((m) => {
      if (!m.owned.includes(h.id)) { err = t('notOwned'); return; }
      const p = ensureProg(m, h.id);
      const maxLv = 20 + p.bt * 20;
      if (kind === 'level') {
        if (p.lv >= maxLv) { err = t('needBreakthrough'); return; }
        const cost = levelCost(h, p.lv);
        if ((m.coins || 0) < cost) { err = t('notEnoughGold'); return; }
        m.coins -= cost; p.lv++; if (!m.xp || typeof m.xp !== 'object') m.xp = {}; m.xp[h.id] = Math.max(Number(m.xp[h.id]) || 0, (p.lv - 1) * 60);
      } else if (kind === 'breakthrough') {
        if (p.bt >= 4) { err = t('maxReached'); return; }
        const cost = upgradeCost(h, 80, 60, p.bt);
        if ((m.coins || 0) < cost) { err = t('notEnoughGold'); return; }
        m.coins -= cost; p.bt++;
      } else if (kind === 'star') {
        if (p.star >= MAX_STAR) { err = t('maxReached'); return; }
        const need = starNeed(p.star);
        if (p.shards < need) { err = isEn() ? 'Not enough shards (' + p.shards + '/' + need + ')' : '角色碎片不足（' + p.shards + '/' + need + '）'; return; }
        p.shards -= need;
        if (!m.materials || typeof m.materials !== 'object') m.materials = {};
        m.materials['shard_' + h.id] = p.shards;
        p.star++;
      } else if (kind === 'skill') {
        const s = Number(slot) || 0;
        if (p.skills[s] >= 10) { err = t('maxReached'); return; }
        const cost = upgradeCost(h, 35, 20, p.skills[s]);
        if ((m.coins || 0) < cost) { err = t('notEnoughGold'); return; }
        m.coins -= cost; p.skills[s]++;
      } else if (kind === 'gear') {
        if (p.gear >= 20) { err = t('maxReached'); return; }
        const cost = upgradeCost(h, 30, 15, p.gear);
        if ((m.coins || 0) < cost) { err = t('notEnoughGold'); return; }
        m.coins -= cost; p.gear++;
      } else if (kind === 'awake') {
        if (p.awake >= 3) { err = t('maxReached'); return; }
        const cost = upgradeCost(h, 120, 100, p.awake);
        if ((m.coins || 0) < cost) { err = t('notEnoughGold'); return; }
        m.coins -= cost; p.awake++;
      } else if (kind === 'affinity') {
        if (p.affinity >= 10) { err = t('maxReached'); return; }
        const cost = upgradeCost(h, 20, 12, p.affinity);
        if ((m.coins || 0) < cost) { err = t('notEnoughGold'); return; }
        m.coins -= cost; p.affinity++;
      }
    });
    if (err) { if (typeof notify === 'function') notify(err); return { error: err }; }
    if (typeof notify === 'function' && kind !== 'star') notify('✨ ' + t('upgradeSuccess'));
    return { ok: true };
  }

  // ---------- 7. Helpers & UI ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (k, p) => window.V3I18n ? window.V3I18n.t(k, p) : k;
  const isEn = () => (window.V3I18n?.getLang?.() === 'en');
  function heroDisplayName(id) {
    const h = BY_ID.get(Number(id));
    if (!h) return String(id);
    return isEn() ? h.nameEn : h.nameZh;
  }
  function classLabel(cls) {
    const c = META.CLASSES[cls];
    return c ? (isEn() ? c.en : c.zh) : cls;
  }
  function elemLabel(el) {
    const e = META.ELEMENTS[el];
    return e ? (isEn() ? e.en : e.zh) : el;
  }

  const uiState = { ownedOnly: false, rarity: 'ALL', classKey: 'ALL', element: 'ALL', rosterPage: 0, codexPage: 0, codexTab: 'heroes' };
  const PAGE_SIZE = 20;

  // key: redrawing the same screen (an upgrade, another skill) keeps the scroll position and the portrait.
  function showModal(title, html, onBind, key) {
    const dlg = document.getElementById('modal');
    if (!dlg) return;
    const same = key && dlg.open && dlg.dataset.view === key, top = same ? dlg.querySelector('.v3PanelBody')?.scrollTop || 0 : 0, port = same ? dlg.querySelector('.v3DetailPort') : null;
    dlg.innerHTML = '<div class="v3Panel v3Wide" tabindex="-1" autofocus><div class="v3PanelHead"><h2>' + title + '</h2><button type="button" class="v3Close" data-v3x="1" aria-label="' + esc(t('close')) + '">✕</button></div><div class="v3PanelBody">' + html + '</div></div>';
    dlg.dataset.view = key || '';
    if (port) dlg.querySelector('.v3DetailPort')?.replaceWith(port);
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('[data-v3x]')?.addEventListener('click', () => dlg.close());
    if (onBind) onBind(dlg);
    if (same) dlg.querySelector('.v3PanelBody').scrollTop = top;
  }


  let filterDrawerOpen = false;
  let expandedSkillIdx = 0;

  const SKILL_SVGS = {
    normal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M14 5h5v5M5 14l5 5"/></svg>',
    active: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    passive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4.5 6.5V12c0 4.6 3.1 7.8 7.5 9 4.4-1.2 7.5-4.4 7.5-9V6.5L12 3z"/><path d="m9 12 2 2 4-4"/></svg>',
    ultimate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 14.6 9l6.4.6-4.9 4.2 1.5 6.3L12 16.7 6.4 20.1l1.5-6.3L3 9.6 9.4 9 12 2.5z"/></svg>'
  };
  const LOCK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>';
  function langCode() { return window.V3I18n?.lang || (isEn() ? 'en' : 'zh-Hant'); }
  function skillTypeLabel(skKey) {
    const l = langCode();
    const map = {
      normal: { 'zh-Hant': '普攻', 'zh-Hans': '普攻', en: 'Attack', ja: '通常', ko: '기본' },
      active: { 'zh-Hant': '技能', 'zh-Hans': '技能', en: 'Active', ja: 'スキル', ko: '스킬' },
      passive: { 'zh-Hant': '被動', 'zh-Hans': '被动', en: 'Passive', ja: 'パッシブ', ko: '패시브' },
      ultimate: { 'zh-Hant': '奧義', 'zh-Hans': '奥义', en: 'Ultimate', ja: '奥義', ko: '궁극기' }
    };
    return map[skKey]?.[l] || map[skKey]?.en || skKey;
  }
  function localizedLore(h) {
    const l = langCode();
    if (l === 'zh-Hant' || l === 'zh-Hans') return h.lore || '';
    const nm = h.nameEn || heroDisplayName(h.id);
    const cl = classLabel(h.classKey);
    const el = elemLabel(h.element);
    const fac = h.factionEn || 'Moonlight Order';
    if (l === 'ja') return nm + '（' + fac + '）— ' + el + '属性の' + cl + '。月光の誓いを胸に戦場へ立つ。';
    if (l === 'ko') return nm + ' (' + fac + ') — ' + el + ' 속성의 ' + cl + '. 달빛의 맹세를 품고 전장에 선다.';
    return nm + ' of ' + fac + ' — a ' + h.rarity + ' ' + el + ' ' + cl + ' sworn to restore the shattered Pale Moon.';
  }
  function localizedIntro(h) {
    const l = langCode();
    if (l === 'zh-Hant' || l === 'zh-Hans') return h.lines?.intro || '';
    const nm = h.nameEn || heroDisplayName(h.id);
    const el = elemLabel(h.element);
    if (l === 'ja') return '「' + nm + '、参上。' + el + 'の力で道を切り拓こう。」';
    if (l === 'ko') return '「' + nm + ', 참전한다. ' + el + '의 힘으로 길을 열겠다.」';
    return '"' + nm + ', ready for battle. By the power of ' + el + ', I will clear the path."';
  }

  function filterBarHtml(showOwnedToggle) {
    const rOpts = ['ALL', ...RARITIES].map((r) => '<option value="' + r + '"' + (uiState.rarity === r ? ' selected' : '') + '>' + (r === 'ALL' ? t('allRarities') : r) + '</option>').join('');
    const cOpts = ['ALL', ...Object.keys(META.CLASSES)].map((c) => '<option value="' + c + '"' + (uiState.classKey === c ? ' selected' : '') + '>' + (c === 'ALL' ? t('allClasses') : classLabel(c)) + '</option>').join('');
    const eOpts = ['ALL', ...Object.keys(META.ELEMENTS)].map((e) => '<option value="' + e + '"' + (uiState.element === e ? ' selected' : '') + '>' + (e === 'ALL' ? t('allElements') : elemLabel(e)) + '</option>').join('');
    const activeCount = (uiState.rarity !== 'ALL' ? 1 : 0) + (uiState.classKey !== 'ALL' ? 1 : 0) + (uiState.element !== 'ALL' ? 1 : 0);
    const flbl = isEn() ? 'Filter' : '篩選';
    return '<div class="v3FilterWrap">' +
      '<div class="v3FilterBar v3FilterHead">' +
        (showOwnedToggle ? '<button type="button" class="v3Chip ' + (uiState.ownedOnly ? 'on' : '') + '" data-v3f="owned">' + esc(uiState.ownedOnly ? t('ownedOnly') : t('allHeroes100')) + '</button>' : '') +
        '<button type="button" class="v3Chip v3FilterToggle ' + (filterDrawerOpen || activeCount ? 'on' : '') + '" data-v3f="toggle" aria-expanded="' + filterDrawerOpen + '">☰ ' + esc(flbl) + (activeCount ? ' (' + activeCount + ')' : '') + '</button>' +
      '</div>' +
      (filterDrawerOpen ? '<div class="v3FilterPanel">' +
        '<select class="v3Sel" data-v3f="rarity" aria-label="rarity">' + rOpts + '</select>' +
        '<select class="v3Sel" data-v3f="classKey" aria-label="class">' + cOpts + '</select>' +
        '<select class="v3Sel" data-v3f="element" aria-label="element">' + eOpts + '</select>' +
      '</div>' : '') +
    '</div>';
  }

  function getFilteredHeroes(m) {
    const owned = new Set(m.owned || []);
    // Active roster plus any retired hero this save already owns, so nothing a player has disappears.
    const pool = ALL.filter((h) => ACTIVE.has(h.id) || owned.has(h.id));
    return pool.filter((h) => {
      if (uiState.ownedOnly && !owned.has(h.id)) return false;
      if (uiState.rarity !== 'ALL' && h.rarity !== uiState.rarity) return false;
      if (uiState.classKey !== 'ALL' && h.classKey !== uiState.classKey) return false;
      if (uiState.element !== 'ALL' && h.element !== uiState.element) return false;
      return true;
    }).sort((a, b) => (owned.has(b.id) ? 1 : 0) - (owned.has(a.id) ? 1 : 0) || RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity) || a.id - b.id);
  }

  function openRosterModal(keepPage) {
    if (!keepPage) uiState.rosterPage = 0;
    const m = window.ClassDuelV3?.me?.() || window.S?.me || { owned: [] };
    const owned = new Set(m.owned || []);
    const list = getFilteredHeroes(m);
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (uiState.rosterPage < 0) uiState.rosterPage = 0;
    if (uiState.rosterPage >= totalPages) uiState.rosterPage = 0;
    const slice = list.slice(uiState.rosterPage * PAGE_SIZE, (uiState.rosterPage + 1) * PAGE_SIZE);

    const cards = slice.map((h) => {
      const has = owned.has(h.id);
      const st = calcHeroStats(h.id, m);
      const rc = RARITY_COLOR[h.rarity];
      const dName = heroDisplayName(h.id);
      const nameCls = dName.length > 18 ? 'v3HcName xlong' : dName.length > 13 ? 'v3HcName long' : 'v3HcName';
      return '<button type="button" class="v3HeroCard ' + (has ? '' : 'locked') + '" data-v3hero="' + h.id + '" style="--rc:' + rc + '">' +
        '<div class="v3HcArt">' + bustHtml(h.id, 'v3BustImg') + '<span class="v3RarTag" style="background:' + rc + '">' + h.rarity + '</span>' +
        (has ? '' : '<span class="v3LockBadge" aria-label="Locked">' + LOCK_SVG + '</span>') +
        '<span class="v3ElTag" style="color:' + (META.ELEMENTS[h.element]?.color || '#fff') + '">' + esc(elemLabel(h.element)) + '</span></div>' +
        '<div class="v3HcInfo"><b class="' + nameCls + '">' + esc(dName) + '</b><small>' + esc(classLabel(h.classKey)) + (has ? ' · Lv.' + st.lv + ' · ⚔' + st.power : '') + '</small>' + (has ? '<span class="cdCardStars">★' + st.star + (canStarUp(h.id, m) ? ' <em>' + (isEn() ? 'Star up!' : '可升星') + '</em>' : st.star < MAX_STAR ? ' · ✨' + getProg(h.id, m).shards + '/' + starNeed(st.star) : '') + '</span>' : '') + '</div>' +
      '</button>';
    }).join('');

    preload(list.slice(uiState.rosterPage * PAGE_SIZE, (uiState.rosterPage + 2) * PAGE_SIZE).map((x) => x.id));
    const prevLbl = isEn() ? '◀ Prev' : '◀ 上一頁';
    const nextLbl = isEn() ? 'Next ▶' : '下一頁 ▶';
    const pager = '<div class="v3Pager"><button type="button" class="v3PgBtn" data-v3pg="-1"' + (uiState.rosterPage <= 0 ? ' disabled' : '') + '>' + prevLbl + '</button>' +
      '<span>' + (uiState.rosterPage + 1) + ' / ' + totalPages + ' (' + list.length + ')</span>' +
      '<button type="button" class="v3PgBtn" data-v3pg="1"' + (uiState.rosterPage >= totalPages - 1 ? ' disabled' : '') + '>' + nextLbl + '</button></div>';

    showModal('🧙 ' + t('heroes') + ' (' + DATA.filter((h) => owned.has(h.id)).length + '/' + DATA.length + ')',
      (owned.size ? '' : '<p class="v3Note cdStarter">' + (isEn() ? 'The Fighter you start with is a stand-in and is not counted here. Your free summon brings your first hero.' : '一開始的鬥士是代打，不算在收藏裡。免費首抽後就有第一位自己的英雄。') + '</p>') + filterBarHtml(true) + '<div class="v3CardGrid">' + (cards || '<p class="v3Note">' + esc(t('noMatches')) + '</p>') + '</div>' + pager,
      (dlg) => {
        dlg.querySelector('[data-v3f="owned"]')?.addEventListener('click', () => { uiState.ownedOnly = !uiState.ownedOnly; uiState.rosterPage = 0; openRosterModal(true); });
        dlg.querySelector('[data-v3f="toggle"]')?.addEventListener('click', () => { filterDrawerOpen = !filterDrawerOpen; openRosterModal(true); });
        ['rarity', 'classKey', 'element'].forEach((k) => {
          dlg.querySelector('[data-v3f="' + k + '"]')?.addEventListener('change', (e) => { uiState[k] = e.target.value; uiState.rosterPage = 0; openRosterModal(true); });
        });
        dlg.querySelectorAll('[data-v3pg]').forEach((b) => b.addEventListener('click', () => { uiState.rosterPage += Number(b.dataset.v3pg); openRosterModal(true); }));
        dlg.querySelectorAll('[data-v3hero]').forEach((b) => b.addEventListener('click', () => openHeroDetail(Number(b.dataset.v3hero))));
      }
    );
  }

  function openHeroDetail(id, keepSkillIdx) {
    const h = BY_ID.get(Number(id));
    if (!h) return;
    if (!keepSkillIdx) expandedSkillIdx = 0;
    const m = window.ClassDuelV3?.me?.() || window.S?.me || { owned: [], coins: 0 };
    const has = (m.owned || []).includes(h.id);
    const p = getProg(h.id, m);
    const st = calcHeroStats(h.id, m);
    const bs = battleStats(h.id, m);
    const maxLv = 20 + p.bt * 20;
    const rc = RARITY_COLOR[h.rarity];
    const eqWeapon = p.weaponUid && window.V3Weapons ? window.V3Weapons.getOwnedWeapon(p.weaponUid, m) : null;
    const eqWData = eqWeapon ? window.V3Weapons.getById(eqWeapon.weaponId) : null;
    const sigW = window.V3Weapons?.getById(h.signatureWeaponId);
    const skKeys = ['normal', 'active', 'passive', 'ultimate'];

    const skillIconsRow = '<div class="v3SkillIconStrip" role="tablist" aria-label="' + esc(t('skillsTitle')) + '">' +
      skKeys.map((skKey, idx) => {
        const sk = h.skills[skKey];
        const nm = isEn() ? sk.nameEn : sk.nameZh;
        const on = expandedSkillIdx === idx;
        return '<button type="button" class="v3SkillIconBtn' + (on ? ' active' : '') + '" data-v3skidx="' + idx + '" data-sktype="' + skKey + '" aria-selected="' + on + '" title="' + esc(nm) + '">' +
          '<span class="v3SkSvg">' + SKILL_SVGS[skKey] + '</span>' +
          '<small>' + esc(skillTypeLabel(skKey)) + '</small>' +
        '</button>';
      }).join('') +
    '</div>';

    const curSkKey = skKeys[expandedSkillIdx] || 'normal';
    const curSk = h.skills[curSkKey];
    const curSkCost = upgradeCost(h, 35, 20, p.skills[expandedSkillIdx]);
    const expandedSkillCard = '<div class="v3SkillExpand" data-sktype="' + curSkKey + '">' +
      '<div class="v3SkillExpandHead">' +
        '<b>' + esc(isEn() ? curSk.nameEn : curSk.nameZh) + '</b>' +
        '<span class="v3SkTypeTag" data-sktype="' + curSkKey + '">' + esc(skillTypeLabel(curSkKey)) + '</span>' +
        '<span class="v3Badge">Lv.' + p.skills[expandedSkillIdx] + '/10</span>' +
        (has ? '<button type="button" class="v3SkUpBtn" data-v3up="skill:' + expandedSkillIdx + '"' + (p.skills[expandedSkillIdx] >= 10 ? ' disabled' : '') + '>▲ 🪙' + curSkCost + '</button>' : '') +
      '</div>' +
      '<p>' + esc(isEn() ? curSk.descEn : curSk.descZh) + '</p>' +
    '</div>';

    const skillRows = skKeys.map((skKey, idx) => {
      const sk = h.skills[skKey];
      const cost = upgradeCost(h, 35, 20, p.skills[idx]);
      return '<div class="v3SkillRow" data-sktype="' + skKey + '">' +
        '<div class="v3SkillRowIcon" data-sktype="' + skKey + '">' + SKILL_SVGS[skKey] + '</div>' +
        '<div class="v3SkillRowBody">' +
          '<div class="v3SkillRowHead">' +
            '<b class="v3SkillRowName">' + esc(isEn() ? sk.nameEn : sk.nameZh) + '</b>' +
            '<span class="v3SkTypeTag" data-sktype="' + skKey + '">' + esc(skillTypeLabel(skKey)) + '</span>' +
            '<span class="v3Badge">Lv.' + p.skills[idx] + '</span>' +
            (has ? '<button type="button" class="v3SkUpBtn" data-v3up="skill:' + idx + '"' + (p.skills[idx] >= 10 ? ' disabled' : '') + '>▲ 🪙' + cost + '</button>' : '') +
          '</div>' +
          '<p class="v3SkillRowDesc">' + esc(isEn() ? sk.descEn : sk.descZh) + '</p>' +
        '</div>' +
      '</div>';
    }).join('');

    const html = '<div class="v3DetailTop">' +
      '<div class="v3DetailPort" style="--rc:' + rc + '">' + portraitHtml(h.id) + '<span class="v3RarTag" style="background:' + rc + '">' + h.rarity + '</span></div>' +
      '<div class="v3DetailMeta">' +
        '<div class="v3DetailTitleRow"><h3>' + esc(heroDisplayName(h.id)) + '</h3><span class="v3StarsInline">' + '★'.repeat(p.star) + '☆'.repeat(6 - p.star) + '</span></div>' +
        '<div class="v3TagRow"><span class="v3Tag">' + esc(classLabel(h.classKey)) + '</span><span class="v3Tag" style="color:' + (META.ELEMENTS[h.element]?.color || '#fff') + '">' + esc(elemLabel(h.element)) + '</span><span class="v3Tag">' + esc(isEn() ? h.factionEn : h.factionZh) + '</span><span class="v3Tag v3PowTag">⚔ ' + st.power + '</span></div>' +
        '<div class="v3StatGrid"><span>' + (isEn() ? 'HP' : '生命') + ' <b>' + bs.hp + '</b></span><span>' + (isEn() ? 'Hit' : '傷害') + ' <b>+' + bs.atk + '</b></span><span>' + (isEn() ? 'DEF' : '防禦') + ' <b>' + st.def + '</b></span><span>' + (isEn() ? 'SPD' : '速度') + ' <b>' + st.spd + '</b></span><span>' + (isEn() ? 'CRIT' : '暴擊') + ' <b>' + st.crit + '%</b></span><span>' + (isEn() ? 'Lv' : '等級') + ' <b>' + p.lv + '/' + maxLv + '</b></span></div>' +
        skillIconsRow +
      '</div></div>' +
      (has ? starPanelHtml(h, p, m) + formPanelHtml(h, p) + petRowHtml(h, m) : '') +
      expandedSkillCard +
      '<div class="v3ActBar v3DetailActRow">' +
        (has
          ? '<button type="button" class="v3Btn primary v3ActMain" data-v3act="main">⭐ ' + esc(t('setMainHero')) + '</button>' +
            '<button type="button" class="v3Btn primary v3ActBattle" data-v3act="battle">⚔ ' + esc(t('enterBattle')) + '</button>' +
            '<button type="button" class="v3Btn v3ActDesktopOnly" data-v3act="equip">🗡 ' + esc(eqWData ? (isEn() ? eqWData.nameEn : eqWData.nameZh) : t('equipWeapon')) + (st.exclusiveActive ? ' ✨' : '') + '</button>' +
            '<button type="button" class="v3Btn v3ActDesktopOnly" data-v3back="roster">◀ ' + esc(t('back')) + '</button>' +
            '<div class="v3MoreWrap">' +
              '<button type="button" class="v3Btn v3MoreBtn" data-v3more aria-expanded="false" aria-label="More">⋯</button>' +
              '<div class="v3MoreMenu" hidden>' +
                '<button type="button" class="v3MoreItem" data-v3act="equip">🗡 ' + esc(eqWData ? (isEn() ? eqWData.nameEn : eqWData.nameZh) : t('equipWeapon')) + (st.exclusiveActive ? ' ✨' : '') + '</button>' +
                '<button type="button" class="v3MoreItem" data-v3back="roster">◀ ' + esc(t('back')) + '</button>' +
              '</div>' +
            '</div>'
          : '<button type="button" class="v3Btn" data-v3back="roster">◀ ' + esc(t('back')) + '</button><span class="v3Note v3LockNote">🔒 ' + esc(t('notOwned')) + '</span>') +
      '</div>' +
      '<h3>' + esc(t('skillsTitle')) + '</h3><div class="v3SkillList">' + skillRows + '</div>' +
      (has ? '<h3>' + esc(t('progressionTitle')) + ' (🪙 ' + (m.coins || 0) + ')</h3><div class="v3ProgGrid">' +
        '<button type="button" data-v3up="level">' + esc(t('levelUp')) + ' (Lv.' + p.lv + '/' + maxLv + ')<small>🪙 ' + levelCost(h, p.lv) + '</small></button>' +
        '<button type="button" data-v3up="breakthrough">' + esc(t('breakthrough')) + ' (' + p.bt + '/4)<small>🪙 ' + upgradeCost(h, 80, 60, p.bt) + '</small></button>' +
        '<button type="button" data-v3up="gear">' + esc(t('gearEnhance')) + ' (+' + p.gear + '/20)<small>🪙 ' + upgradeCost(h, 30, 15, p.gear) + '</small></button>' +
        '<button type="button" data-v3up="awake">' + esc(t('awakening')) + ' (' + p.awake + '/3)<small>🪙 ' + upgradeCost(h, 120, 100, p.awake) + '</small></button>' +
        '<button type="button" data-v3up="affinity">' + esc(t('affinity')) + ' (♥' + p.affinity + '/10)<small>🪙 ' + upgradeCost(h, 20, 12, p.affinity) + '</small></button>' +
      '</div>' : '') +
      '<h3>' + esc(t('signatureWeapon')) + ': ' + esc(sigW ? (isEn() ? sigW.nameEn : sigW.nameZh) : h.signatureWeaponId) + '</h3>' +
      (sigW ? '<p class="v3Note">' + esc(isEn() ? sigW.exclusivePassive.descEn : sigW.exclusivePassive.descZh) + '</p>' : '') +
      (window.CinePlayer?.heroHtml(h.id, p.lv, has) || '') +
      (window.CDScript?.heroes?.[h.id] ? '' : '<div class="v3LoreBox"><p class="v3Lore">' + esc(localizedLore(h)) + '</p><p class="v3Quote">' + esc(localizedIntro(h)) + '</p></div>');

    showModal(esc(heroDisplayName(h.id) + (!isEn() && window.CDScript?.names?.[h.id] ? '・' + window.CDScript.names[h.id] : '').replace(/^・(露娜|阿爾忒|索倫)$/, '')), html, (dlg) => {
      dlg.querySelectorAll('[data-v3back]').forEach((b) => b.addEventListener('click', () => openRosterModal(true)));
      dlg.querySelectorAll('[data-v3skidx]').forEach((b) => b.addEventListener('click', () => {
        expandedSkillIdx = Number(b.dataset.v3skidx) || 0;
        openHeroDetail(h.id, true);
      }));
      const moreBtn = dlg.querySelector('[data-v3more]');
      const moreMenu = dlg.querySelector('.v3MoreMenu');
      moreBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!moreMenu) return;
        const open = moreMenu.hidden;
        moreMenu.hidden = !open;
        moreBtn.setAttribute('aria-expanded', String(open));
      });
      dlg.querySelector('[data-v3act="main"]')?.addEventListener('click', () => {
        if (typeof window.sel !== 'undefined') window.sel = h.id;
        try { localStorage.setItem('cd-hero', JSON.stringify(h.id)); } catch (_) {}
        if (typeof notify === 'function') notify('⭐ ' + heroDisplayName(h.id));
        if (typeof render === 'function') render();
        openHeroDetail(h.id, true);
      });
      dlg.querySelector('[data-v3act="battle"]')?.addEventListener('click', async () => {
        if (typeof window.sel !== 'undefined') window.sel = h.id;
        try { localStorage.setItem('cd-hero', JSON.stringify(h.id)); } catch (_) {}
        dlg.close();
        if (typeof act === 'function') await act('start', { mode: 'bot', cl: h.id, fair: false, rank: false });
      });
      dlg.querySelectorAll('[data-v3act="equip"]').forEach((b) => b.addEventListener('click', () => {
        if (window.V3Weapons) window.V3Weapons.openWeaponsModal(h.id);
      }));
      dlg.querySelectorAll('[data-v3up]').forEach((b) => b.addEventListener('click', async () => {
        const [k, s] = b.dataset.v3up.split(':');
        const gain = k === 'star' ? starGain(h.id, window.ClassDuelV3?.me?.() || window.S?.me) : null;
        const res = await doUpgrade(h.id, k, s);
        openHeroDetail(h.id, true);
        if (k === 'star' && res.ok) showStarUp(h.id, gain);
      }));
      dlg.querySelectorAll('[data-v3form]').forEach((b) => b.addEventListener('click', async () => {
        const f = Number(b.dataset.v3form), max = formMax(getProg(h.id));
        if (f > max) { showForm(h.id, f, false); return; }
        await window.ClassDuelV3.mutate((x) => { ensureProg(x, h.id).look = f === max ? 0 : f; });
        openHeroDetail(h.id, true); if (typeof render === 'function') render();
      }));
    }, 'hero' + h.id);
    const max = hasForms(h.id) ? formMax(p) : 1;
    if (has && max > (p.formSeen || 1)) window.ClassDuelV3.mutate((x) => { ensureProg(x, h.id).formSeen = max; }).then(() => showForm(h.id, max, true));
  }

  const needText = (f) => (isEn() ? 'Breakthrough ' + FORM_NEED[f].bt + ' + Lv.' + FORM_NEED[f].lv : '突破 ' + FORM_NEED[f].bt + ' 次＋Lv.' + FORM_NEED[f].lv);
  function formPanelHtml(h, p) {
    if (!hasForms(h.id)) return '';
    const max = formMax(p), now = Math.min(max, p.look || max);
    return '<h3>' + (isEn() ? 'Advanced looks' : '進階外觀') + '</h3><div class="cdForms">' + [1, 2, 3].map((f) => '<button type="button" data-v3form="' + f + '" class="' + (f === now ? 'on' : '') + (f > max ? ' lock' : '') + '" aria-pressed="' + (f === now) + '">' + bustHtml(h.id, 'cdFormImg', f) +
      '<b>' + (f > max ? '🔒 ' : '') + FORM_NAME[f][isEn() ? 1 : 0] + '</b><small>' + (f > max ? needText(f) : f === now ? (isEn() ? 'Wearing' : '使用中') : (isEn() ? 'Tap to wear' : '點一下換上')) + '</small></button>').join('') + '</div>';
  }
  function petRowHtml(h, m) {
    if (!window.V3Pets) return ''; const i = V3Pets.of(h.id, m);
    return '<button type="button" class="cdPetRow" data-pets="' + h.id + '">' + (i >= 0 ? V3Pets.img(i, V3Pets.lvOf(i, m)) + '<span><b>' + esc(V3Pets.name(i)) + (i === 5 ? '' : '・' + V3Pets.stageName(i, petStage(V3Pets.lvOf(i, m)))) + ' Lv.' + V3Pets.lvOf(i, m) + '</b><small>' + esc(V3Pets.desc(i)) + '</small></span><em>' + (isEn() ? 'Change' : '更換') + '</em>' : '<i>🐾</i><span><b>' + (isEn() ? 'No pet yet' : '還沒帶寵物') + '</b><small>' + (isEn() ? 'A pet helps in every battle' : '寵物每場戰鬥都會幫忙') + '</small></span><em>' + (isEn() ? 'Choose' : '去挑一隻') + '</em>') + '</button>';
  }
  function showForm(id, f, fresh) {
    const h = BY_ID.get(Number(id)), el = document.createElement('dialog');
    el.className = 'cdStarShow cdFormShow'; el.style.setProperty('--rc', RARITY_COLOR[h.rarity]);
    el.innerHTML = '<div class="cdStarRays" aria-hidden="true"></div>' + portraitHtml(h.id, 'cdFormFull', f) + '<h2>' + esc(heroDisplayName(h.id)) + '・' + FORM_NAME[f][isEn() ? 1 : 0] + '</h2><p>' + (fresh ? (isEn() ? 'New look unlocked!' : '進階完成，換上新外觀！') : (isEn() ? 'Unlocks at: ' : '解鎖條件：') + needText(f)) + '</p><button type="button" class="v3Gold">' + (fresh ? (isEn() ? 'Continue' : '繼續') : (isEn() ? 'Back' : '返回')) + '</button>';
    el.addEventListener('click', () => el.close()); el.addEventListener('close', () => { el.remove(); if (fresh && typeof render === 'function') render(); });
    document.body.append(el); el.showModal(); if (fresh) window.DuelFXControl?.clip?.('sum-hit-ur', { gain: 1.4 });
  }

  // What one more star changes in a real fight, read from the same numbers the battle uses.
  function starGain(id, m) {
    const p = getProg(id, m);
    if (p.star >= MAX_STAR) return null;
    const at = (star) => getCombatBonus(id, { ...m, v3Heroes: { ...(m.v3Heroes || {}), [id]: { ...p, star } } });
    const a = at(p.star), b = at(p.star + 1);
    return { hp: b.hpBonus - a.hpBonus, atk: b.atkBonus - a.atkBonus, def: b.defReduce - a.defReduce };
  }
  const gainText = (g) => [g.hp ? (isEn() ? 'HP +' : '生命 +') + g.hp : '', g.atk ? (isEn() ? 'Attack +' : '攻擊 +') + g.atk : '', g.def ? (isEn() ? 'Damage taken −' : '受到傷害 −') + g.def : ''].filter(Boolean).join(' · ');
  function starPanelHtml(h, p, m) {
    if (p.star >= MAX_STAR) return '<div class="cdStarUp max"><b>★ ' + (isEn() ? 'Max stars' : '已滿星') + '</b><small>' + (isEn() ? 'Duplicates now turn into gold' : '之後抽到重複會換成金幣') + '</small></div>';
    const need = starNeed(p.star), ready = p.shards >= need;
    return '<div class="cdStarUp' + (ready ? ' ready' : '') + '"><div><b>' + p.star + '★ → ' + (p.star + 1) + '★</b><small>' + gainText(starGain(h.id, m)) + '</small>' +
      '<span class="cdShardBar" role="img" aria-label="' + (isEn() ? 'Shards ' : '碎片 ') + p.shards + '/' + need + '"><i style="width:' + Math.min(100, p.shards / need * 100) + '%"></i><em>' + (isEn() ? 'Shards ' : '角色碎片 ') + p.shards + ' / ' + need + '</em></span></div>' +
      '<button type="button" class="v3Btn primary" data-v3up="star"' + (ready ? '' : ' disabled') + '>' + (isEn() ? 'Star Up' : '升星') + '</button>' +
      (ready ? '' : '<p>' + (isEn() ? 'Summon this hero again to earn ' + DUP_SHARDS[h.rarity] + ' shards' : '再抽到同一位英雄，會得到 ' + DUP_SHARDS[h.rarity] + ' 個碎片') + '</p>') + '</div>';
  }
  function showStarUp(id, gain) {
    const h = BY_ID.get(Number(id)), p = getProg(id), el = document.createElement('dialog');
    el.className = 'cdStarShow'; el.style.setProperty('--rc', RARITY_COLOR[h.rarity]);
    el.innerHTML = '<div class="cdStarRays" aria-hidden="true"></div>' + bustHtml(h.id, 'cdStarBust') +
      '<div class="cdStars" role="img" aria-label="' + p.star + '★">' + Array.from({ length: MAX_STAR }, (_, i) => '<b class="' + (i < p.star - 1 ? 'had' : i === p.star - 1 ? 'new' : 'off') + '">★</b>').join('') + '</div>' +
      '<h2>' + esc(heroDisplayName(h.id)) + '</h2><p>' + (isEn() ? 'Star Up!' : '升星成功！') + ' ' + gainText(gain) + '</p><button type="button" class="v3Gold">' + (isEn() ? 'Continue' : '繼續') + '</button>';
    el.addEventListener('click', () => el.close());
    el.addEventListener('close', () => el.remove());
    document.body.append(el); el.showModal();
  }

  function openTeamModal() {
    const m = window.ClassDuelV3?.me?.() || window.S?.me || { owned: [], v3Team: [] };
    const owned = m.owned || [];
    const team = getActiveTeam(m);
    const syn = calcTeamSynergy(team);
    const teamPower = calcTeamPower(m);

    const slotsHtml = [0, 1, 2, 3].map((idx) => {
      const hid = team[idx];
      if (hid === undefined) return '<div class="v3TeamSlot empty"><span>+ ' + esc(t('emptySlot')) + '</span></div>';
      const h = BY_ID.get(hid);
      return '<button type="button" class="v3TeamSlot filled" data-v3rm="' + hid + '">' + portraitHtml(hid) + '<b>' + esc(heroDisplayName(hid)) + '</b><small>' + esc(classLabel(h.classKey)) + '·' + esc(elemLabel(h.element)) + '</small></button>';
    }).join('');

    const synHtml = syn.tags.length
      ? syn.tags.map((tg) => '<span class="v3SynTag">✦ ' + esc(isEn() ? tg.en : tg.zh) + '</span>').join('')
      : '<span class="v3Note">' + esc(t('noSynergyYet')) + '</span>';

    const poolHtml = owned.map((hid) => {
      const h = BY_ID.get(hid);
      if (!h) return '';
      const inT = team.includes(hid);
      return '<button type="button" class="v3Pick ' + (inT ? 'inTeam' : '') + '" data-v3tg="' + hid + '">' + bustHtml(hid, 'v3BustImg') + '<small>' + esc(heroDisplayName(hid)) + (inT ? ' ✓' : '') + '</small></button>';
    }).join('');

    showModal('🛡️ ' + t('team') + ' · ⚔ ' + teamPower,
      '<div class="v3TeamSlots">' + slotsHtml + '</div>' +
      '<div class="v3SynBox"><b>' + esc(t('teamSynergy')) + ':</b> ' + synHtml + '</div>' +
      '<div class="v3ActBar"><button type="button" class="v3Btn primary" data-v3auto="1">⚡ ' + esc(t('autoBestTeam')) + '</button></div>' +
      '<h3>' + esc(t('selectTeamMembers')) + ' (' + team.length + '/4)</h3>' +
      '<div class="v3Grid">' + (poolHtml || '<p class="v3Note cdStarter">' + (isEn() ? 'The Fighter is standing in for now. Take your free summon on the home screen and your first hero joins here.' : '現在由鬥士代打。回主畫面點「免費首抽」，第一位英雄就會來這裡報到。') + '</p>') + '</div>',
      (dlg) => {
        const toggleHero = async (hid) => {
          await window.ClassDuelV3.mutate((mm) => {
            let cur = getActiveTeam(mm).slice();
            if (cur.includes(hid)) { if (cur.length > 1) cur = cur.filter((x) => x !== hid); }
            else if (cur.length < 4) cur.push(hid);
            mm.v3Team = cur;
          });
          openTeamModal();
        };
        dlg.querySelectorAll('[data-v3rm]').forEach((b) => b.addEventListener('click', () => toggleHero(Number(b.dataset.v3rm))));
        dlg.querySelectorAll('[data-v3tg]').forEach((b) => b.addEventListener('click', () => toggleHero(Number(b.dataset.v3tg))));
        dlg.querySelector('[data-v3auto]')?.addEventListener('click', async () => {
          await window.ClassDuelV3.mutate((mm) => {
            const best = (mm.owned || []).slice().sort((a, b) => calcHeroPower(b, mm) - calcHeroPower(a, mm)).slice(0, 4);
            mm.v3Team = best;
          });
          openTeamModal();
        });
      }
    );
  }

  function openCodexModal(tab, keepPage) {
    if (tab) uiState.codexTab = tab;
    if (!keepPage) uiState.codexPage = 0;
    const m = window.ClassDuelV3?.me?.() || window.S?.me || { owned: [], v3Weapons: [], pets: {} };
    const tabsHtml = '<div class="v3TabBar">' +
      '<button type="button" class="' + (uiState.codexTab === 'heroes' ? 'on' : '') + '" data-v3ct="heroes">🧙 ' + esc(t('heroes')) + ' (' + DATA.filter((h) => (m.owned || []).includes(h.id)).length + '/' + DATA.length + ')</button>' +
      '<button type="button" class="' + (uiState.codexTab === 'weapons' ? 'on' : '') + '" data-v3ct="weapons">🗡️ ' + esc(t('weapons')) + ' (' + (new Set((m.v3Weapons || []).map((w) => w.weaponId).filter((id) => (window.V3Weapons?.DATA || []).some((w) => w.id === id))).size) + '/' + (window.V3Weapons?.DATA || []).length + ')</button>' +
      '<button type="button" class="' + (uiState.codexTab === 'pets' ? 'on' : '') + '" data-v3ct="pets">🐾 ' + esc(t('petsTitle')) + ' (' + Object.keys(m.pets || {}).length + ')</button>' +
    '</div>';

    if (uiState.codexTab === 'weapons' && window.V3Weapons) {
      window.V3Weapons.renderCodexInModal(tabsHtml, (nt) => openCodexModal(nt));
      return;
    }

    if (uiState.codexTab === 'pets') {
      const petIds = Object.keys(m.pets || {}).map(Number);
      showModal('📚 ' + t('codexTitle'),
        tabsHtml + '<div class="v3Grid">' + (petIds.map((p) => '<div class="v3Pick">' + (typeof petArt === 'function' ? petArt(p, m.pets[p]) : '') + '<small>' + esc(window.I18n ? I18n.petName(p, Duel.pets[p]?.[0]) : Duel.pets[p]?.[0]) + '</small></div>').join('') || '<p class="v3Note">—</p>') + '</div>',
        (dlg) => dlg.querySelectorAll('[data-v3ct]').forEach((b) => b.addEventListener('click', () => openCodexModal(b.dataset.v3ct)))
      );
      return;
    }

    // Heroes 100 Codex (paginated 20/page)
    const owned = new Set(m.owned || []);
    const list = DATA.filter((h) =>
      (uiState.rarity === 'ALL' || h.rarity === uiState.rarity) &&
      (uiState.classKey === 'ALL' || h.classKey === uiState.classKey) &&
      (uiState.element === 'ALL' || h.element === uiState.element)
    );
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (uiState.codexPage < 0) uiState.codexPage = 0;
    if (uiState.codexPage >= totalPages) uiState.codexPage = 0;
    const slice = list.slice(uiState.codexPage * PAGE_SIZE, (uiState.codexPage + 1) * PAGE_SIZE);
    const grid = slice.map((h) => {
      const has = owned.has(h.id);
      const rc = RARITY_COLOR[h.rarity];
      return '<button type="button" class="v3HeroCard ' + (has ? '' : 'locked') + '" data-v3hero="' + h.id + '" style="--rc:' + rc + '">' +
        '<div class="v3HcArt">' + bustHtml(h.id, 'v3BustImg') + '<span class="v3RarTag" style="background:' + rc + '">' + h.rarity + '</span></div>' +
        '<div class="v3HcInfo"><b>' + esc(heroDisplayName(h.id)) + '</b><small>' + esc(classLabel(h.classKey)) + '·' + esc(elemLabel(h.element)) + '</small></div>' +
      '</button>';
    }).join('');
    preload(list.slice(uiState.codexPage * PAGE_SIZE, (uiState.codexPage + 2) * PAGE_SIZE).map((x) => x.id));
    const prevLbl = isEn() ? '◀ Prev' : '◀ 上一頁';
    const nextLbl = isEn() ? 'Next ▶' : '下一頁 ▶';
    const pager = '<div class="v3Pager"><button type="button" class="v3PgBtn" data-v3pg="-1"' + (uiState.codexPage <= 0 ? ' disabled' : '') + '>' + prevLbl + '</button><span>' + (uiState.codexPage + 1) + ' / ' + totalPages + ' (' + list.length + ')</span><button type="button" class="v3PgBtn" data-v3pg="1"' + (uiState.codexPage >= totalPages - 1 ? ' disabled' : '') + '>' + nextLbl + '</button></div>';

    showModal('📚 ' + t('codexTitle'), tabsHtml + filterBarHtml(false) + '<div class="v3CardGrid">' + grid + '</div>' + pager, (dlg) => {
      dlg.querySelectorAll('[data-v3ct]').forEach((b) => b.addEventListener('click', () => { uiState.codexPage = 0; openCodexModal(b.dataset.v3ct, true); }));
      ['rarity', 'classKey', 'element'].forEach((k) => {
        dlg.querySelector('[data-v3f="' + k + '"]')?.addEventListener('change', (e) => { uiState[k] = e.target.value; uiState.codexPage = 0; openCodexModal('heroes', true); });
      });
      dlg.querySelectorAll('[data-v3pg]').forEach((b) => b.addEventListener('click', () => { uiState.codexPage += Number(b.dataset.v3pg); openCodexModal('heroes', true); }));
      dlg.querySelectorAll('[data-v3hero]').forEach((b) => b.addEventListener('click', () => openHeroDetail(Number(b.dataset.v3hero))));
    });
  }

  window.V3Heroes = { battlePower, battleHp, battleStats,
    DATA, META, BY_ID, RARITIES, RARITY_COLOR, LEGACY_SET,
    getById: (id) => BY_ID.get(Number(id)) || null,
    heroDisplayName, classLabel, elemLabel,
    elemMultiplier, calcTeamSynergy,
    getPortraitUrl, portraitHtml,
    bustHtml,
    getBustUrl, formOf, formMax, showForm, preload, fallbackSvgUri, handleImgError,
    getProg, ensureProg, calcHeroStats, calcHeroPower, getActiveTeam, calcTeamPower, getCombatBonus, addDuplicate, canStarUp, starNeed, DUP_SHARDS,
    doUpgrade,
    openRosterModal, openHeroDetail, openTeamModal, openCodexModal,
    cacheSize: () => SVG_CACHE.size,
  };
})();
