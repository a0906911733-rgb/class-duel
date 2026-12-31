'use strict';
/* 策略玩法核心：月相、元素反應、職業機制、升級／覺醒、詛咒與淨化、月之遺物效果。
   Pure rules, no DOM. local-engine.js calls these hooks; adventure.js reads the same data for display. */
window.Tactics = (() => {
  const K = Duel.K, C = Duel.C;
  const LEG = { 火: 'fire', 水: 'water', 風: 'wind', 地: 'earth', 雷: 'lightning', 光: 'light', 暗: 'dark' };
  const norm = (el) => LEG[el] || el || null;
  const EL = {
    fire: ['🔥', '火', 'Fire'], wind: ['🌪️', '風', 'Wind'], water: ['💧', '水', 'Water'], lightning: ['⚡', '雷', 'Thunder'],
    ice: ['❄️', '冰', 'Ice'], earth: ['🪨', '岩', 'Earth'], light: ['✨', '光', 'Light'], dark: ['🌑', '暗', 'Dark'],
    nature: ['🌿', '自然', 'Nature'], void: ['🌀', '虛空', 'Void']
  };
  // ---- elemental reactions: five fixed pairs, order does not matter ----
  const PAIRS = [
    { id: 'burn', a: 'fire', b: 'wind', zh: '火旋風', en: 'Firestorm', dz: '燃燒 3 回合，每回合 3 傷害', de: 'Burn: 3 dmg for 3 turns' },
    { id: 'shock', a: 'water', b: 'lightning', zh: '感電', en: 'Shock', dz: '敵人下次攻擊減半', de: 'Next enemy attack halved' },
    { id: 'shatter', a: 'ice', b: 'earth', zh: '碎冰', en: 'Shatter', dz: '清空護甲，這一擊 +50%', de: 'Remove armor, this hit +50%' },
    { id: 'eclipse', a: 'light', b: 'dark', zh: '月蝕', en: 'Eclipse', dz: '回復這一擊傷害的一半（最多 6）', de: 'Heal half the damage (max 6)' },
    { id: 'wither', a: 'nature', b: 'void', zh: '凋零', en: 'Wither', dz: '中毒 4 回合，並削弱 2', de: 'Poison 4 turns and Weaken 2' }
  ];
  const partner = (el) => { const p = PAIRS.find((x) => x.a === el || x.b === el); return p ? (p.a === el ? p.b : p.a) : null; };
  const pairOf = (el) => PAIRS.find((x) => x.a === el || x.b === el) || null;
  const reacts = (e, el) => !!(el && e?.mark && partner(e.mark) === el);

  // ---- moon phases ----
  const MOON = [
    { zh: '新月', en: 'New', ico: '🌑', els: ['dark', 'ice', 'void'], fz: '控制、閃避牌更強，下一張攻擊 +3', fe: 'Control and dodge cards are stronger; next attack +3' },
    { zh: '上弦', en: 'Waxing', ico: '🌓', els: ['wind', 'lightning'], fz: '每回合第一張 2 能量以上的牌，退回 1 能量', fe: 'First card costing 2+ each turn refunds 1 Energy' },
    { zh: '滿月', en: 'Full', ico: '🌕', els: ['light', 'fire'], fz: '奧義傷害 +25%，每回合第一張攻擊追加月光', fe: 'Ultimates +25%; first attack each turn adds moonlight' },
    { zh: '下弦', en: 'Waning', ico: '🌗', els: ['water', 'earth', 'nature'], fz: '護甲、治療 +20%，受到的傷害 −10%', fe: 'Armor and healing +20%; you take 10% less' }
  ];
  const CFG = () => window.MoonConfig || { mode: 'classic', turns: 1, element: 1.5, phases: [{}, {}, {}, {}], chains: {}, slimeKing: {} };
  const isV4 = (g) => !!g && g.moonMode === 'v4'; // decided when the battle starts, so an open battle never changes rules
  const span = (g) => (isV4(g) ? CFG().turns : 1);
  const phaseOf = (el) => MOON.findIndex((m) => m.els.includes(norm(el)));
  const phaseIdx = (g, ahead = 0) => ((g.moon0 || 0) + Math.floor((g.t - 1 + ahead) / span(g))) % 4;
  const moonAt = (g, ahead = 0) => MOON[phaseIdx(g, ahead)];
  // The next phase and how many full turns are left before it rises.
  const moonLeft = (g) => span(g) - ((g.t - 1) % span(g));
  const moonNext = (g) => moonAt(g, moonLeft(g));
  const foeNow = (g) => (isV4(g) && g.foeMoon ? CFG().foe.phases[phaseIdx(g)] : {});
  const fxNow = (g) => (isV4(g) ? CFG().phases[phaseIdx(g)] : {});
  const moonHas = (g, el) => !!el && moonAt(g).els.includes(norm(el));
  // Starting phase: a monster never gets its own phase on its big-attack turn (every 4th).
  function startPhase(el, q, boss, v4, ch) {
    const own = phaseOf(el);
    // Two-turn phases: the monster's own moon is turns 5-6 for bosses (big hits on 4 and 8), 1-2 or 7-8 where every third turn is a wind-up.
    if (v4) { const slot = boss ? 2 : q % 2 === 0 ? 0 : ch ? 3 : 1; return ((own - slot) % 4 + 4) % 4; }
    const turn = boss ? 2 : 2 + (Math.max(0, q) % 2);     // the turn on which the monster is empowered
    return ((own - (turn - 1)) % 4 + 4) % 4;
  }

  // ---- extra cards ----
  K.curse = { name: '月蝕詛咒', desc: '回合結束還在手上：失去 2 生命 · 花 1 能量燒掉', e: 1, curse: 1 };
  K.shard = { name: '月光碎片', desc: '光屬性 · 用完消失', d: 4, e: 0, once: 1 };
  K.purify = { name: '月光淨化', desc: '手上的詛咒全變成月光碎片 · 解除中毒和虛弱', heal: 3, e: 1, purify: 1 };
  const CURSE_HURT = 2;

  // Each hero mixes two elements: the hero's own, plus its reaction partner on one card, so any hero can react alone.
  const elCache = {};
  function cardEl(cl, key) {
    if (key === 'shard' || key === 'purify') return 'light';
    if (key === 'curse' || !K[key]) return null;
    const own = norm(C[cl]?.v3El || C[cl]?.el);
    if (/^s\d/.test(key)) return K[key].d ? own : null;
    if (!elCache[cl]) {
      const keys = [...new Set(C[cl]?.deck || [])].sort();
      const alt = keys.slice(1).find((k) => K[k].d) || keys[1];
      elCache[cl] = { alt };
    }
    if (elCache[cl].alt === key) return partner(own);
    return K[key].d ? own : null;
  }

  // ---- upgrades: 3 plays → ＋, 6 plays → 覺醒 (per battle). Mastery gives a head start. ----
  const LV_AT = [3, 6], MASTERY = [30, 80];
  const masteryLv = (n) => (n >= MASTERY[1] ? 2 : n >= MASTERY[0] ? 1 : 0);
  const plain = (key) => key === 'curse' || key === 'shard' || key === 'purify';
  function lvOf(u, key) { if (plain(key)) return 0; const n = playsOf(u, key); return n >= LV_AT[1] ? 2 : n >= LV_AT[0] ? 1 : 0; }
  const playsOf = (u, key) => (u.plays?.[key] || 0) + (u.head?.[key] || 0);
  // The card as this unit would play it right now.
  // g is optional: with it, the waning moon's stronger armor and healing are included.
  function view(u, key, g) {
    const f = K[key]; if (!f) return f;
    const lv = lvOf(u, key), gk = (u.k > 1 ? u.k : 1) * (g && fxNow(g).guard || 1), pw = u.pw || 1; if (!lv && gk === 1 && pw === 1) return f; // u.k: armor and healing grow with the hero's level in stages
    const m = [1, 1.3, 1.6][lv], v = lv ? { ...f, up: lv } : { ...f };
    if (f.d) { if ((f.hits || 1) > 1) { if (f.d <= 2) v.hits = f.hits + lv; else v.d = f.d + lv; } else v.d = Math.round(f.d * m); }
    if (v.d && pw !== 1) v.d = Math.max(1, Math.round(v.d * pw)); // u.pw: how hard this hero hits in stages
    for (const k of ['ar', 'heal']) if (f[k]) v[k] = Math.round(f[k] * m * gk);
    if (f.bo) v.bo = f.bo + lv;
    return v;
  }

  // ---- class mechanics ----
  const MECH = {
    warrior:    { zh: '戰意', en: 'Fury', max: 4, dz: '每打 1 張攻擊牌 +1，滿 4 自動放出「破軍」：6 傷害、護甲 +3', de: 'Each attack +1. At 4: 6 dmg and +3 Armor' },
    spellblade: { zh: '刀意', en: 'Edge', max: 5, dz: '每打 1 張攻擊牌 +1，滿 5 自動放出「居合」：10 傷害', de: 'Each attack +1. At 5: Iai strike for 10' },
    mage:       { zh: '法力', en: 'Mana', max: 2, dz: '回合結束沒用完的能量存起來（最多 2），下回合加回來', de: 'Unspent energy (max 2) carries to next turn' },
    summoner:   { zh: '月精', en: 'Sprite', max: 2, dz: '每打 3 張牌召喚 1 隻月精（最多 2），每回合結束各打 4，持續 3 回合', de: 'Every 3 cards summon a sprite (max 2): 4 dmg each turn, 3 turns' },
    assassin:   { zh: '影步', en: 'Shadow', max: 3, dz: '每打 3 張牌進入影步，下一張攻擊牌傷害 ×2', de: 'Every 3 cards: next attack deals ×2' },
    knight:     { zh: '壁壘', en: 'Bulwark', max: 0, dz: '護甲不會隨回合減少；護甲 5 以上時攻擊 +4', de: 'Armor never decays; at 5+ Armor attacks +4' },
    priest:     { zh: '信仰', en: 'Faith', max: 3, dz: '每打 3 張牌回復 3 生命，並淨化手上 1 張詛咒', de: 'Every 3 cards: heal 3 and cleanse a curse' },
    archer:     { zh: '瞄準', en: 'Aim', max: 1, dz: '每回合第一張攻擊牌 +4 並且穿甲', de: 'First attack each turn: +4 and piercing' },
    gunslinger: { zh: '彈匣', en: 'Ammo', max: 3, dz: '3 發子彈，每發讓攻擊 +4；每兩回合重新裝滿', de: '3 bullets, each gives +4; reloads every 2 turns' },
    berserker:  { zh: '狂怒', en: 'Rage', max: 4, dz: '每失去 20% 生命，攻擊 +1（最多 +4）', de: 'Each 20% HP missing: attacks +1 (max +4)' }
  };
  const classOf = (cl) => C[cl]?.v3?.classKey || 'warrior';
  const rageOf = (u) => Math.min(4, Math.floor((1 - u.hp / u.max) * 5 + 1e-9));
  function mechView(u) {
    const k = classOf(u.cl), m = MECH[k]; if (!m || !u.mech) return null;
    const n = k === 'berserker' ? rageOf(u) : k === 'archer' ? (u.attacksThisTurn ? 0 : 1) : k === 'summoner' ? u.mech.fam.length : u.mech.n;
    return { k, ...m, n, ready: k === 'assassin' && u.mech.shadow, fam: u.mech.fam, step: k === 'summoner' ? u.mech.n : 0,
      on: k === 'knight' ? u.ar >= 5 : false };
  }

  // ---- stage tuning. The fights were balanced for plain cards, so monsters scale with the new tools. ----
  const TUNE = [[1.25, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1]];
  for (const s of Duel.stages) {
    const [h, a] = s.index < 2 ? [1.1, 1] : TUNE[s.ch];
    s.hp = Math.round(s.hp * h); s.partyHp = Math.round(s.partyHp * h);
    s.attack = Math.round(s.attack * a * 2) / 2;
    s.moves[3] = Math.round(s.moves[3] * a); s.partyBig = Math.round(s.partyBig * a);
    s.curse = s.boss ? (s.ch ? 2 : 1) : (s.ch === 3 || s.ch > 0 && s.k >= 2) ? 1 : 0;
  }

  // ---- relics (used by wager.js) ----
  const RELICS = [
    ['amulet', '🌙', '月光護符', 'Moon Charm', 0, 10, { ar: 2 }, '開場護甲 +2', 'Start with 2 Armor'],
    ['ring', '💍', '碎星指環', 'Starshard Ring', 0, 10, { first: 3 }, '每場第一張攻擊牌 +3', 'First attack of battle +3'],
    ['sachet', '🍃', '銀葉香囊', 'Silverleaf Sachet', 0, 9, { hp: 2 }, '生命上限 +2', 'Max HP +2'],
    ['coin', '🪙', '舊王幣', 'Old Crown Coin', 0, 12, { draw: 1 }, '開場多抽 1 張', 'Draw 1 extra at start'],
    ['dew', '🧴', '夜露瓶', 'Nightdew Vial', 0, 11, { regen: 2 }, '每 4 回合回復 2', 'Heal 2 every 4 turns'],
    ['flint', '🔥', '赤月燧石', 'Red Moon Flint', 0, 10, { els: ['fire', 'wind'], n: 1 }, '火、風攻擊牌 +1', 'Fire and Wind attacks +1'],
    ['shell', '🐚', '潮汐貝', 'Tide Shell', 0, 10, { els: ['water', 'lightning'], n: 1 }, '水、雷攻擊牌 +1', 'Water and Thunder attacks +1'],
    ['slate', '🪨', '霜岩片', 'Frost Slate', 0, 10, { els: ['ice', 'earth'], n: 1 }, '冰、岩攻擊牌 +1', 'Ice and Earth attacks +1'],
    ['earring', '☯️', '雙月耳環', 'Twin Moon Earring', 1, 30, { els: ['light', 'dark'], n: 2 }, '光、暗攻擊牌 +2', 'Light and Dark attacks +2'],
    ['seed', '🌱', '枯榮種子', 'Seed of Seasons', 1, 30, { els: ['nature', 'void'], n: 2 }, '自然、虛空攻擊牌 +2', 'Nature and Void attacks +2'],
    ['badge', '🎖️', '守夜人徽章', 'Nightwatch Badge', 1, 28, { ar: 5 }, '開場護甲 +5', 'Start with 5 Armor'],
    ['buckler', '🛡️', '騎士殘盾', 'Broken Buckler', 1, 28, { hp: 5 }, '生命上限 +5', 'Max HP +5'],
    ['hourglass', '⏳', '凝時沙漏', 'Still Hourglass', 1, 34, { en: 1 }, '第一回合能量 +1', 'Turn 1 Energy +1'],
    ['bell', '🔔', '淨月鈴', 'Pure Moon Bell', 1, 26, { ward: 1 }, '詛咒不會扣生命', 'Curses deal no damage'],
    ['crystal', '💎', '共鳴水晶', 'Resonance Crystal', 2, 95, { react: 4 }, '觸發元素反應的那一擊 +4', 'Reaction hits +4'],
    ['mask', '🎭', '滿月面具', 'Full Moon Mask', 2, 100, { moon: 3 }, '符合月相的攻擊牌 +3', 'Moon-boosted attacks +3'],
    ['proof', '📜', '匠人之證', 'Proof of Mastery', 2, 85, { head: 2 }, '所有卡牌升級進度 +2', 'All cards start with 2 plays'],
    ['brick', '🧱', '不落城磚', 'Unfallen Brick', 2, 85, { ar: 8, hp: 3 }, '開場護甲 +8、生命上限 +3', 'Start with 8 Armor, Max HP +3'],
    ['crown', '👑', '破碎王冠', 'Shattered Crown', 3, 260, { turn1: 4 }, '每回合第一張攻擊牌 +4', 'First attack each turn +4'],
    ['heart', '🌘', '月蝕之心', 'Heart of Eclipse', 3, 290, { all: 2, en: 1 }, '所有攻擊牌 +2，第一回合能量 +1', 'All attacks +2, turn 1 Energy +1'],
    ['invite', '💌', '燙金喜帖', 'Gilded Invitation', 0, 10, { first: 2, hp: 1 }, '每場第一張攻擊牌 +2、生命上限 +1', 'First attack of battle +2, Max HP +1'],
    ['redbag', '🧧', '沉甸甸的紅包', 'Heavy Red Envelope', 0, 11, { gold: 30 }, '打贏關卡多拿 30 金幣', 'Stage wins pay 30 more Gold'],
    ['noodle', '🍜', '多一顆蛋的麵', 'Noodles with Extra Egg', 0, 10, { mend: 5 }, '生命低於一半時，下回合回復 5（每場一次）', 'Once per battle, heal 5 when below half HP'],
    ['heel', '👠', '斷跟的高跟鞋', 'Broken Heel', 0, 10, { last: 2 }, '生命低於一半時，攻擊牌 +2', 'Attacks +2 while below half HP'],
    ['waybill', '📦', '未送達的外送單', 'Undelivered Slip', 0, 10, { third: 3 }, '每回合第三張牌是攻擊牌時 +3', 'Third card each turn: attack +3'],
    ['bouquet', '💐', '沒人接到的捧花', 'Uncaught Bouquet', 0, 9, { ar: 1, hp: 1 }, '開場護甲 +1、生命上限 +1', 'Start with 1 Armor, Max HP +1'],
    ['letter', '✉️', '沒拆過的信', 'Unopened Letter', 1, 30, { draw: 1, first: 3 }, '開場多抽 1 張，第一張攻擊牌 +3', 'Draw 1 extra, first attack +3'],
    ['cufflink', '🔘', '落單的袖扣', 'Single Cufflink', 1, 28, { last: 4 }, '生命低於一半時，攻擊牌 +4', 'Attacks +4 while below half HP'],
    ['goblet', '🍷', '被換過的酒杯', 'Swapped Goblet', 1, 30, { mend: 11 }, '生命低於一半時，下回合回復 11（每場一次）', 'Once per battle, heal 11 when below half HP'],
    ['camera', '📷', '狗仔的相機', 'Tabloid Camera', 1, 30, { boss: 4 }, '對首領的攻擊牌 +4', 'Attacks vs bosses +4'],
    ['patrol', '📋', '假的巡邏紀錄', 'Forged Patrol Log', 1, 26, { thorn: 3 }, '被打到時，下次結束回合反擊 3', 'When hit, strike back for 3'],
    ['almanac', '🧾', '改過的八字紙', 'Altered Horoscope', 1, 32, { moon: 2 }, '符合月相的攻擊牌 +2', 'Moon-boosted attacks +2'],
    ['speech', '🎤', '搶婚講稿', 'Objection Speech', 1, 28, { third: 6 }, '每回合第三張牌是攻擊牌時 +6', 'Third card each turn: attack +6'],
    ['coat', '🧥', '有刀痕的外套', 'Slashed Coat', 2, 95, { save: 1 }, '受到致命傷時留 1 點生命（每場一次）', 'Survive one lethal hit with 1 HP'],
    ['breakup', '💔', '筆跡不對的分手信', 'Suspicious Breakup Letter', 2, 92, { exec: 7 }, '敵人生命低於三成時，攻擊牌 +7', 'Attacks +7 vs enemies below 30% HP'],
    ['contract', '🤝', '四十二條契約', 'Forty-Two Clause Contract', 2, 90, { guard: 2 }, '每回合開始時護甲 +2', 'Gain 2 Armor each turn'],
    ['orderseal', '⛏️', '封坑令印', 'Mine Closure Seal', 2, 88, { els: ['earth', 'dark'], n: 5 }, '岩、暗攻擊牌 +5', 'Earth and Dark attacks +5'],
    ['record', '📼', '被刪掉的十秒', 'The Deleted Ten Seconds', 2, 100, { en: 1, draw: 1 }, '第一回合能量 +1，開場多抽 1 張', 'Turn 1 Energy +1, draw 1 extra'],
    ['clapper', '🕓', '第十三下鐘錘', 'The Thirteenth Clapper', 3, 270, { thirteen: 26 }, '每打出 13 張牌，追加 26 傷害', 'Every 13th card strikes for 26'],
    ['weddingring', '💍', '刻著名字的婚戒', 'Engraved Wedding Ring', 3, 280, { save: 1, all: 2 }, '所有攻擊牌 +2；致命傷留 1 點生命（每場一次）', 'All attacks +2, survive one lethal hit']
  ].map(([id, ico, zh, en, r, v, fx, dz, de]) => ({ id, ico, zh, en, r, v, fx, dz, de }));
  // Eight sets of five. Completing one closes a small piece of the case.
  const SETS = [
    ['bride', '新娘的東西', "The Bride's Things", ['invite', 'bouquet', 'heel', 'contract', 'weddingring'], '她不是被帶走的。鞋跟斷了，她還是一路往前跑。', 'Nobody took her. Her heel broke and she kept running.'],
    ['groom', '新郎的東西', "The Groom's Things", ['letter', 'cufflink', 'goblet', 'coat', 'clapper'], '要逃婚的人，不會先去買戒指，也不會走上鐘樓。', 'A man running away does not climb the bell tower.'],
    ['market', '夜市證詞', 'Night Market Testimony', ['noodle', 'waybill', 'redbag', 'camera', 'coin'], '四點整，夜市有三個人抬頭，沒有人說看到了什麼。', 'At four, three people looked up. None said what they saw.'],
    ['files', '不能看的檔案', 'Sealed Files', ['speech', 'almanac', 'breakup', 'orderseal', 'record'], '分手信和封坑令，用的是同一種墨水。', 'The breakup letter and the closure order share one ink.'],
    ['watch', '王城守夜隊', 'The Night Watch', ['badge', 'buckler', 'brick', 'patrol', 'crown'], '那晚的巡邏紀錄寫得很整齊，整齊到不像真的。', 'That night\'s patrol log is far too tidy.'],
    ['moon', '月亮的碎片', 'Pieces of the Moon', ['amulet', 'dew', 'bell', 'mask', 'heart'], '碎片全部往外飛。打破它的東西，本來就在裡面。', 'Every shard flew outward. It broke from within.'],
    ['element', '五行材料', 'Elemental Matter', ['flint', 'shell', 'slate', 'earring', 'seed'], '這些東西都被星石的光照過，都比原本重了一點。', 'All touched by starstone light, all a little heavier.'],
    ['craft', '工匠的手藝', "The Artisan's Work", ['sachet', 'ring', 'hourglass', 'proof', 'crystal'], '沙漏停在四點。師傅說他沒有做過會自己停的沙漏。', 'The hourglass stopped at four. Its maker never built one that stops.']
  ].map(([id, zh, en, of, cz, ce]) => ({ id, zh, en, of, cz, ce }));
  const relicOf = (id) => RELICS.find((r) => r.id === id) || null;

  // ---- engine hooks ----
  const insertAt = (arr, x) => arr.splice(Math.floor(Math.random() * (arr.length + 1)), 0, x);
  function initGame(g, s, me) {
    g.bossFight = !!s.boss && !s.wager;
    g.moonMode = !s.wager && CFG().mode === 'v4' ? 'v4' : 'classic';
    g.moon0 = startPhase(g.enemy.el, s.index, s.boss || s.wager, isV4(g), s.ch);
    g.chainAt = {}; g.foeMoon = isV4(g) && s.ch >= CFG().foe.from; g.foeK = Math.max(1, s.attack / 5.5);
    g.king = isV4(g) && s.index === 4;
    Object.assign(g.enemy, { mark: null, burn: 0, shock: false });
    g.mull = 1;
    g.p.forEach((u) => {
      u.mech = { n: classOf(u.cl) === 'gunslinger' ? 3 : 0, fam: [], shadow: false };
      u.plays = {}; u.head = {};
      if (!s.wager) for (const [k, n] of Object.entries(me.mastery || {})) { const lv = masteryLv(n); if (lv) u.head[k] = lv; }
      if (s.curse) insertAt(u.dk, 'purify');
      const eq = !s.wager && (me.relics?.bag || []).find((r) => r.u === me.relics.equip?.[u.cl]);
      const fx = eq && relicOf(eq.id)?.fx;
      if (fx) {
        u.relic = eq.id;
        if (fx.hp) { u.max += fx.hp; u.hp += fx.hp; }
        if (fx.ar) u.ar = Math.min(u.limit, u.ar + fx.ar);
        if (fx.en) u.energy += fx.en;
        if (fx.draw) Duel.draw(u, fx.draw, Math.random);
        if (fx.head) for (const k of new Set([...u.dk, ...u.h])) u.head[k] = (u.head[k] || 0) + fx.head;
      }
      u.left = u.dk.length;
    });
    if (g.next) kingPlan(g, g.next);
    arm(g, s);
  }
  const fxOf = (u) => (u.relic && relicOf(u.relic)?.fx) || {};

  // Decide the curse on this intent once, then keep the shown number equal to what will really land.
  function arm(g, s) {
    if (g.plan) { refresh(g); return; } // wagers: planRound() already settled each card
    const a = g.next; if (!a) return;
    a.curse = s.curse && g.t % 4 === 2 ? s.curse : 0;
    if (a.curse) a.damage = Math.ceil(a.damage / 2);
    a.base = a.damage; a.fixed = s.index === 14 && a.big;
    refresh(g);
  }
  function refresh(g) {
    if (!g.plan) return settle(g, g.next);
    for (const a of g.plan) settle(g, a);
  }
  function settle(g, a) {
    const e = g.enemy; if (!a || a.base == null) return;
    let n = a.base;
    a.moon = n > 0 && moonHas(g, e.el);
    if (a.moon) n = Math.round(n * (isV4(g) ? CFG().element : 1.5));
    if (g.king && e.parts && e.parts.some((x) => x <= 0)) { n = Math.round(n * CFG().slimeKing.lone); a.lone = true; }
    a.lunar = n > 0 && foeNow(g).power > 1 ? Math.round((foeNow(g).power - 1) * 100) : 0; if (a.lunar) n = Math.round(n * foeNow(g).power);
    if (!a.fixed) n = Math.max(0, n - (e.wk || 0));
    if (e.shock) n = Math.round(n / 2);
    if (a.broke) n = Math.round(n * .4); // a reaction during a wind-up breaks it
    a.soft = n > 0 && !!fxNow(g).soften; if (a.soft) n = Math.round(n * fxNow(g).soften);
    a.sanct = n > 0 && !!g.sanct; if (a.sanct) n = Math.round(n * CFG().chains.sanctum.soften);
    a.damage = n;
  }

  // Called for each attack card before its damage. Returns flat bonus and flags.
  function beforeAttack(g, u, key, f) {
    const k = classOf(u.cl), el = cardEl(u.cl, key), r = fxOf(u), first = !(u.attacksThisTurn > 0);
    const out = { el, add: 0, mult: 1, pierce: false, notes: [] };
    if (k === 'knight' && u.ar >= 5) out.add += 4;
    if (k === 'archer' && first) { out.add += 4; out.pierce = true; }
    if (k === 'gunslinger' && u.mech.n > 0) { u.mech.n--; out.add += 4; }
    if (k === 'berserker') out.add += rageOf(u);
    if (r.first && !u.attacks) out.add += r.first;
    if (r.turn1 && first) out.add += r.turn1;
    if (r.all) out.add += r.all;
    if (r.els?.includes(el)) out.add += r.n;
    if (r.last && u.hp < u.max / 2) out.add += r.last;
    if (r.third && (u.tc || 0) === 2) out.add += r.third;
    if (r.boss && g.bossFight) out.add += r.boss;
    if (r.exec && g.enemy.hp < g.enemy.max * 0.3) out.add += r.exec;
    if (g.rule === 'wild') out.mult *= 1.25;
    if (g.rule === 'first' && first) out.mult *= 1.3;
    if (g.rule === 'chain' && (u.tc || 0) === 2) out.mult *= 1.6;
    if (moonHas(g, el)) { out.mult *= isV4(g) ? CFG().element : 1.5; out.moon = true; out.add += r.moon || 0; }
    if (isV4(g)) {
      const m = fxNow(g), e = g.enemy, c = CFG().chains.crack;
      if (u.hide) { out.add += u.hide; u.hide = 0; }
      if (m.ult && /奧義/.test(f.name)) out.mult *= m.ult;
      if ((e.shock || e.wk > 0 || e.frail > 0) && Duel.cardCost(K[key]) >= c.cost && chainReady(g, 'crack')) { out.mult *= c.mult; out.notes.push(fireChain(g, 'crack')); }
      if (m.beam && first) out.beam = Math.round(m.beam * (u.pw || 1) * (u.k || 1));
    }
    if (k === 'assassin' && u.mech.shadow) { u.mech.shadow = false; out.mult *= 2; out.notes.push(['影步 ×2', 'Shadow ×2']); }
    if (reacts(g.enemy, el)) {
      out.react = pairOf(el); out.add += r.react || 0;
      if (g.rule === 'react') out.mult *= 1.4;
      if (out.react.id === 'shatter') { g.enemy.ar = 0; out.mult *= 1.5; }
      out.notes.push([out.react.zh + '！', out.react.en + '!']);
    }
    return out;
  }
  // After a card resolves: marks, reaction effects, upgrades, class counters. strike(n) deals extra damage.
  function afterCard(g, u, key, f, info) {
    const e = g.enemy, el = cardEl(u.cl, key), notes = info?.notes || [];
    let healed = 0;
    const v4 = isV4(g), extra = [], before = { burn: e.burn, ps: e.ps };
    const heal = (n) => { const b = u.hp; u.hp = Math.min(u.max, u.hp + n); healed += u.hp - b; };
    if (info?.react && info.hit) {
      const id = info.react.id;
      if (id === 'burn') e.burn = 3;
      if (id === 'shock') e.shock = true;
      if ((id === 'shatter' || id === 'eclipse') && v4) e.frail = 2;
      if (id === 'eclipse') {
        const n = Math.min(6, Math.ceil(info.dealt / 2)), was = healed; heal(n);
        const over = v4 ? n - (healed - was) : 0; // healing you had no room for becomes armor
        if (over > 0 && u.ar < u.limit) { u.ar = Math.min(u.limit, u.ar + over); u.gotAr = u.gotHeal = true; }
      }
      if (id === 'wither') { e.ps = Math.max(e.ps, 4); e.wk = Math.max(e.wk, 2); }
      e.mark = null; g.reactions = (g.reactions || 0) + 1;
      if (v4 && (before.burn > 0 || before.ps > 0) && chainReady(g, 'venom')) {
        const c = CFG().chains.venom; extra.push(Math.round((before.burn * c.burn + before.ps * c.poison) * c.mult * (u.pw || 1)));
        if (id !== 'burn') e.burn = 0; if (id !== 'wither') e.ps = 0; // what was left is spent; the new reaction starts fresh
        notes.push(fireChain(g, 'venom'));
      }
      breakWindup(g, notes);
    } else if (el && (!info || info.hit)) e.mark = el;
    if (f.purify) {
      let n = 0; u.h = u.h.map((k) => (k === 'curse' ? (n++, 'shard') : k)); u.ps = 0; u.wk = 0;
      if (n) notes.push(['淨化 ' + n + ' 張詛咒', 'Purified ' + n]);
    }
    if (!plain(key)) {
      const b = lvOf(u, key); u.plays[key] = (u.plays[key] || 0) + 1; const a = lvOf(u, key);
      if (a > b) notes.push(a === 2 ? [f.name + ' 覺醒！', 'Awakened!'] : [f.name + ' 升級＋', 'Upgraded +']);
    }
    const k = classOf(u.cl), m = u.mech;
    if (v4 && info?.beam && info.hit) { extra.push(info.beam); notes.push(['月光 +' + info.beam, 'Moonlight +' + info.beam]); }
    if (k === 'warrior' && f.d && ++m.n >= 4) { m.n = 0; extra.push(6); u.ar = Math.min(u.limit, u.ar + 3); notes.push(['破軍！', 'Breaker!']); }
    if (k === 'spellblade' && f.d && ++m.n >= 5) { m.n = 0; extra.push(10); notes.push(['居合！', 'Iai!']); }
    if (k === 'assassin' && !m.shadow && ++m.n >= 3) { m.n = 0; m.shadow = true; notes.push(['進入影步', 'Shadow ready']); }
    if (k === 'summoner' && ++m.n >= 3) { m.n = 0; if (m.fam.length < 2) m.fam.push(3); else m.fam = [3, 3]; notes.push(['召喚月精', 'Sprite!']); }
    if (k === 'priest' && ++m.n >= 3) {
      m.n = 0; heal(3); const i = u.h.indexOf('curse'); if (i >= 0) u.h[i] = 'shard';
      notes.push(['信仰', 'Faith']);
    }
    u.tc = (u.tc || 0) + 1; u.cards = (u.cards || 0) + 1;
    if (v4) {
      const x = fxNow(g);
      if (x.hide && (f.wk || f.ps || f.dg || f.discard || f.steal)) {
        u.hide = x.hide; if (f.wk && (!f.d || info?.hit)) e.wk += x.control; if (f.ps && (!f.d || info?.hit)) e.ps += x.control;
        notes.push(['新月：隱入暗影', 'New moon: hidden']);
      }
      if (x.refund && !u.refunded && Duel.cardCost(K[key]) >= 2) { u.refunded = true; u.energy += x.refund; notes.push(['上弦：能量 +' + x.refund, 'Waxing: Energy +' + x.refund]); }
      if (f.ar) u.gotAr = true; if (f.heal || healed > 0) u.gotHeal = true;
      if (u.gotAr && u.gotHeal && !g.sanct && chainReady(g, 'sanctum')) { g.sanct = true; notes.push(fireChain(g, 'sanctum')); }
    }
    const th = fxOf(u).thirteen;
    if (th && u.cards % 13 === 0) { extra.push(th); notes.push(['第十三下！', 'The thirteenth!']); }
    refresh(g);
    return { notes, extra, healed };
  }
  // Player side of the end of turn. Returns events: {hurt} on a unit, {tick} on the enemy.
  function endTurn(g) {
    const e = g.enemy, ev = [];
    g.p.forEach((u, i) => {
      if (u.hp <= 0) return;
      const n = fxOf(u).ward ? 0 : u.h.filter((k) => k === 'curse').length;
      if (n) { const b = u.hp; u.hp = Math.max(0, u.hp - n * CURSE_HURT); ev.push({ self: i, amount: b - u.hp, hp: u.hp, zh: '詛咒', en: 'Curse' }); }
      if (classOf(u.cl) === 'mage') u.mech.n = Math.min(2, u.energy || 0);
    });
    g.p.forEach((u) => { if (u.hp > 0 && u.struck && fxOf(u).thorn) ev.push({ tick: fxOf(u).thorn, zh: '反擊', en: 'Riposte' }); u.struck = false; });
    if (e.burn > 0) { e.burn--; ev.push({ tick: 3, zh: '燃燒', en: 'Burn' }); }
    g.p.forEach((u) => {
      if (u.hp <= 0 || !u.mech.fam.length) return;
      ev.push({ tick: 4 * u.mech.fam.length, zh: '月精', en: 'Sprite' });
      u.mech.fam = u.mech.fam.map((t) => t - 1).filter((t) => t > 0);
    });
    return ev;
  }
  // ---- chains (V4): each once a turn. The enemy then sees through that chain for its next turn, so the same one cannot be repeated back to back.
  const CHAINS = {
    venom: { zh: '毒焰爆發', en: 'Venomfire', ico: '☠️', dz: '敵人還在燃燒或中毒時，再引爆一次元素反應：剩下的持續傷害立刻結算，並放大 1.25 倍', de: 'Set off a reaction while the enemy still burns or is poisoned: the rest lands at once, ×1.25', cz: '中毒、燃燒會被用掉', ce: 'Uses up the burn and poison' },
    crack: { zh: '冰雷碎裂', en: 'Stormbreak', ico: '⚡', dz: '敵人感電、被削弱，或這兩回合被碎冰、月蝕過：第一張攻擊傷害 +20%', de: 'Hit an enemy that is shocked, weakened, or was hit by Shatter or Eclipse in the last two turns: first attack +20%', cz: '不會消耗感電或削弱', ce: 'Does not use up the shock or weakness' },
    sanctum: { zh: '聖域守護', en: 'Sanctuary', ico: '🛡️', dz: '同一回合裡得到護甲又回復生命：下一次受到的傷害 −30%', de: 'Gain Armor and heal in the same turn: the next hit deals 30% less', cz: '維持到敵人這次行動結束', ce: 'Lasts until the enemy has acted' }
  };
  const seenThrough = (g, id) => isV4(g) && g.chainAt?.[id] > 0 && g.t - g.chainAt[id] === 1;
  const chainReady = (g, id) => isV4(g) && !(g.chainAt?.[id] > 0 && g.t - g.chainAt[id] <= 1);
  function fireChain(g, id) { (g.chainAt ||= {})[id] = g.t; g.chainN = (g.chainN || 0) + 1; return [CHAINS[id].zh + '！', CHAINS[id].en + '!', 'chain', id]; }
  function breakWindup(g, notes) { if (g.next?.big && !g.plan && !g.next.broke) { g.next.broke = true; notes.push(['打斷蓄力！', 'Wind-up broken!', 'break']); } }
  // First chapter's king: its slam is held together by a film of slime. Tear the film and the slam falls apart.
  function kingPlan(g, a) {
    if (a && foeNow(g).armor) a.shield += Math.round(foeNow(g).armor * g.foeK);
    if (!g.king) return a; const c = CFG().slimeKing, x = phaseIdx(g);
    if (g.t % 4 === 3) a.shield += c.film + (x === 2 ? c.filmFull : 0);
    if (g.t % 4 === 0) a.film = g.enemy.ar > 0;
    if (x === 3) a.heal += c.heal;
    return a;
  }
  function checkFilm(g, notes) { if (g.next?.film && g.enemy.ar <= 0) { g.next.film = false; breakWindup(g, notes); refresh(g); } }
  // After the monster acted. Curses enter the draw pile; class resources refill.
  function afterEnemy(g, intent) {
    g.sanct = false;
    if (g.enemy.frail > 0) g.enemy.frail--;
    if (isV4(g) && g.bossFight && Object.values(g.chainAt || {}).includes(g.t)) { g.enemy.mark = null; g.shook = g.t; } // a boss that was just chained shakes the mark off
    if (intent.base > 0) g.enemy.shock = g.plan && g.enemy.shock === true ? 1 : false;
    if (intent.curse) for (const u of g.p) if (u.hp > 0) { for (let i = 0; i < intent.curse; i++) insertAt(u.dk, 'curse'); }
  }
  const ruleArmor = (u) => Math.max(2, Math.round(u.limit * .2)); // weekly boss rule: free armor
  function startTurn(g, u) {
    const k = classOf(u.cl);
    if (k === 'mage' && u.mech.n) { u.energy += u.mech.n; u.mech.n = 0; }
    if (k === 'gunslinger' && u.turns % 2 === 0) u.mech.n = 3;
    u.tc = 0; u.refunded = u.gotAr = u.gotHeal = false;
    const r = fxOf(u);
    if (r.guard) u.ar = Math.min(u.limit, u.ar + r.guard);
    if (g.rule === 'guard') u.ar = Math.min(u.limit, u.ar + ruleArmor(u));
    if (g.rule === 'flow' && g.t % 3 === 0) u.energy += 1;
    if (r.mend && !u.mended && u.hp < u.max / 2) { u.mended = true; u.hp = Math.min(u.max, u.hp + r.mend); }
    if (fxOf(u).regen && u.turns % 4 === 0) u.hp = Math.min(u.max, u.hp + fxOf(u).regen);
  }
  // Lethal blow: a saving relic leaves its hero at 1 HP, once a battle.
  function survive(u) { if (u.hp > 0 || u.saved || !fxOf(u).save) return false; u.saved = true; u.hp = 1; return true; }
  const armorDecays = (u) => classOf(u.cl) !== 'knight';
  // Which elements this enemy is weak to / resists (×1.25 / ×0.85), for display.
  function matchup(el) {
    const m = window.V3Heroes?.elemMultiplier, w = [], r = [];
    if (m) for (const k of Object.keys(EL)) { const x = m(k, el); if (x > 1) w.push(k); else if (x < 1) r.push(k); }
    return { weak: w, resist: r };
  }
  return { EL, PAIRS, MOON, MECH, RELICS, SETS, survive, goldOf: (u) => fxOf(u).gold || 0, LV_AT, MASTERY, norm, partner, pairOf, reacts, moonAt, moonHas, moonLeft, moonNext, moonFx: fxNow, isV4, CHAINS, seenThrough, chainReady, kingPlan, checkFilm, cardEl, lvOf, playsOf, masteryLv, view, classOf, mechView,
    ruleArmor, relicOf, initGame, arm, refresh, beforeAttack, afterCard, endTurn, afterEnemy, startTurn, armorDecays, matchup, CURSE_HURT };
})();
