'use strict';
window.I18n = (() => {
  const STORAGE_KEY = 'class_duel_lang';
  const V3_LANGS = ['zh-Hant', 'zh-Hans', 'en', 'ja', 'ko'];

  function detectInitialLang() {
    try {
      const saved = window.PlatformSDK?.storage?.get(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
      const norm = (v) => { try { return typeof v === 'string' && v.startsWith('"') ? JSON.parse(v) : v; } catch (_) { return v; } };
      const sv = norm(saved), lv = norm(typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null);
      if (V3_LANGS.includes(sv)) return sv;
      if (V3_LANGS.includes(lv)) return lv;
    } catch (_) {}
    const nav = (typeof navigator !== 'undefined' && (navigator.language || navigator.userLanguage)) || 'en';
    if (/^zh/i.test(nav)) return /hans|cn|sg/i.test(nav) ? 'zh-Hans' : 'zh-Hant';
    if (/^ja/i.test(nav)) return 'ja';
    if (/^ko/i.test(nav)) return 'ko';
    return 'en';
  }

  let lang = detectInitialLang();
  function isEnLang() { return lang !== 'zh-Hant' && lang !== 'zh-Hans'; }
  const listeners = new Set();

  const EL_FULL = {
    '水': 'Water', '火': 'Fire', '風': 'Wind', '地': 'Earth', '岩': 'Earth',
    '雷': 'Lightning', '光': 'Light', '暗': 'Dark', '自然': 'Nature', '冰': 'Ice', '虛空': 'Void', '無': 'None',
    water: 'Water', fire: 'Fire', wind: 'Wind', earth: 'Earth',
    lightning: 'Lightning', light: 'Light', dark: 'Dark', nature: 'Nature', ice: 'Ice', void: 'Void'
  };
  const EL_FULL_ZH = {
    '水': '水', '火': '火', '風': '風', '地': '岩', '岩': '岩',
    '雷': '雷', '光': '光', '暗': '暗', '自然': '自然', '冰': '冰', '虛空': '虛空', '無': '無',
    water: '水', fire: '火', wind: '風', earth: '岩',
    lightning: '雷', light: '光', dark: '暗', nature: '自然', ice: '冰', void: '虛空'
  };
  const EL_BADGE = {
    '水': '💧 Water', '火': '🔥 Fire', '風': '🌪️ Wind', '地': '🪨 Earth', '岩': '🪨 Earth',
    '雷': '⚡ Lightning', '光': '✨ Light', '暗': '🌑 Dark', '自然': '🌿 Nature', '冰': '❄️ Ice', '虛空': '🌀 Void', '無': '✦',
    water: '💧 Water', fire: '🔥 Fire', wind: '🌪️ Wind', earth: '🪨 Earth',
    lightning: '⚡ Lightning', light: '✨ Light', dark: '🌑 Dark', nature: '🌿 Nature', ice: '❄️ Ice', void: '🌀 Void'
  };
  const EL_BADGE_ZH = {
    '水': '💧 水', '火': '🔥 火', '風': '🌪️ 風', '地': '🪨 岩', '岩': '🪨 岩',
    '雷': '⚡ 雷', '光': '✨ 光', '暗': '🌑 暗', '自然': '🌿 自然', '冰': '❄️ 冰', '虛空': '🌀 虛空', '無': '✦',
    water: '💧 水', fire: '🔥 火', wind: '🌪️ 風', earth: '🪨 岩',
    lightning: '⚡ 雷', light: '✨ 光', dark: '🌑 暗', nature: '🌿 自然', ice: '❄️ 冰', void: '🌀 虛空'
  };

  const CLASSES = {
    0: ['Fighter', 'Heavy Armor'], 1: ['Mage', 'Frost & Fire'], 2: ['Archer', 'Pierce & Combo'],
    3: ['Rogue', 'Steal & Poison'], 4: ['Cleric', 'Holy Healing'], 5: ['Berserker', 'Blood Fury'],
    6: ['Necromancer', 'Curse & Drain'], 7: ['Paladin', 'Shield & Light'], 8: ['Monk', 'Rapid Strikes'],
    9: ['Bard', 'Disrupt & Debuff'],
    15: ['Blademaster', 'Quickdraw'], 16: ['Cryomancer', 'Frost Ward'], 17: ['Storm Priest', 'Charged Bolt'],
    18: ['Alchemist', 'Acid & Tonic'], 19: ['Bulwark', 'Iron Fortress'], 20: ['Ninja', 'Shadow Shuriken'],
    21: ['Druid', 'Nature Drain'], 22: ['Lancer', 'Armor Breaker'], 23: ['Pirate', 'Plunder & Volley'],
    24: ['Angel', 'Radiant Wings'], 25: ['Blacksmith', 'Forged Might'], 26: ['Tidedancer', 'Flowing Waves'],
    27: ['Sandblade', 'Desert Ambush'], 28: ['Illusionist', 'Mind Control'], 29: ['Spellblade', 'Blood Pact'],
    30: ['Falconer', 'Sky Recon'], 31: ['Windblade', 'Gale Pursuit'], 32: ['Witch Doctor', 'Hex & Soul'],
    33: ['Plague Doc', 'Quarantine'], 34: ['Pyromancer', 'Blazing Burst'], 35: ['Vampire', 'Blood Oath'],
    36: ['Artillerist', 'Load & Blast'], 37: ['Sea King', 'Abyssal Tide'], 38: ['Shrine Maiden', 'Sacred Ward'],
    39: ['Sun Emperor', 'Solar Judgment'],
    100: ['Forest Slime', 'Mossy Glade'], 101: ['Frost Wolf', 'Tundra Trail'], 102: ['Lava Golem', 'Ash Mines'],
    103: ['Venom Queen', 'Silk Cavern'], 104: ['Crimson Dragon', 'Dragon Peak']
  };

  const CARD_NAMES = {
    '重擊': 'Heavy Strike', '舉盾': 'Raise Shield', '怒吼': 'Battle Cry',
    '火球': 'Fireball', '冰箭': 'Frost Bolt', '魔力湧動': 'Arcane Surge',
    '精準射擊': 'Snipe', '連射': 'Double Shot', '閃避': 'Evade',
    '背刺': 'Backstab', '偷竊': 'Pilfer', '毒刃': 'Venom Blade',
    '聖光': 'Holy Ray', '治療': 'Heal', '神聖護盾': 'Divine Ward',
    '嗜血斬': 'Blood Slash', '狂怒': 'Frenzy', '旋風斬': 'Whirlwind',
    '吸魂': 'Soul Drain', '詛咒': 'Curse', '骨盾': 'Bone Shield',
    '審判': 'Judgment', '聖盾': 'Aegis', '祈禱': 'Prayer',
    '連環拳': 'Flurry', '運氣': 'Focus Chi', '化勁': 'Deflect',
    '不和諧音': 'Dissonance', '戰歌': 'War Song', '安眠曲': 'Lullaby',
    '居合': 'Iaijutsu', '架勢': 'Stance', '燕返': 'Swallow Cut',
    '霜刃': 'Frost Edge', '冰壁': 'Ice Wall', '極寒': 'Deep Freeze',
    '閃電鏈': 'Chain Bolt', '引雷': 'Call Storm', '天罰': 'Smite',
    '酸蝕瓶': 'Acid Flask', '活力藥劑': 'Vital Tonic', '銀汞彈': 'Quicksilver',
    '盾擊': 'Shield Bash', '壁壘': 'Bastion', '列陣': 'Phalanx',
    '手裏劍': 'Shuriken', '煙幕': 'Smoke Bomb', '封喉': 'Throat Cut',
    '荊棘': 'Thorns', '藤甲': 'Vine Armor', '孢子': 'Spores',
    '破陣槍': 'Piercer', '突進': 'Charge', '鐵騎': 'Iron Steed',
    '火銃': 'Flintlock', '劫掠': 'Plunder', '砲火': 'Broadside',
    '光矛': 'Light Spear', '天羽': 'Seraph Wing', '祝禱': 'Blessing',
    '戰錘': 'Warhammer', '淬鍊': 'Temper', '熔渣': 'Molten Slag',
    '潮湧': 'Riptide', '回浪': 'Undertow', '踏波': 'Wave Step',
    '彎刀': 'Scimitar', '沙幕': 'Sand Veil', '流沙': 'Quicksand',
    '幻彈': 'Phantasm', '迷蹤': 'Mirage', '夢魘': 'Nightmare',
    '魔刃': 'Hex Blade', '血祭': 'Blood Rite', '魔鎧': 'Dark Plate',
    '鷹爪': 'Talon', '俯衝': 'Dive Strike', '護翼': 'Wing Guard',
    '風切': 'Gale Slash', '瞬步': 'Flash Step', '風壓': 'Wind Press',
    '蠱刺': 'Hex Dart', '還魂': 'Revive Rite', '怨火': 'Wraith Fire',
    '病灶': 'Blight', '隔離': 'Quarantine', '手術刀': 'Scalpel',
    '炎爆': 'Pyroblast', '灼痕': 'Scorch', '燃魂': 'Soul Burn',
    '夜吻': 'Night Kiss', '蝠群': 'Bat Swarm', '血霧': 'Blood Mist',
    '榴彈': 'Grenade', '裝填': 'Reload', '散彈': 'Buckshot',
    '三叉戟': 'Trident', '海嘯': 'Tsunami', '潮盾': 'Tide Shield',
    '破魔符': 'Exorcise', '結界': 'Barrier', '鎮魂': 'Pacify',
    '日輪': 'Solar Disc', '曙光': 'Dawn', '聖焰': 'Sacred Flame',
    '彈跳': 'Bounce', '黏液': 'Slime', '分裂': 'Split',
    '撕咬': 'Bite', '嚎叫': 'Howl', '撲擊': 'Pounce',
    '碎石': 'Boulder', '石殼': 'Stone Shell', '震地': 'Quake',
    '毒牙': 'Venom Fang', '蛛網': 'Web', '飛撲': 'Leap',
    '龍焰': 'Dragonfire', '龍爪': 'Dragon Claw', '熔岩鎧': 'Magma Mail'
  };

  const AREAS = ['Mossy Glade', 'Tundra Trail', 'Ash Mines', 'Silk Cavern', 'Dragon Peak', 'Silent Capital'];
  const CHAPTER_TITLES = ['Glade Lightbringer', 'Frost Vanguard', 'Forge Starborn', 'Silkbreaker', 'Moonlight Guardian', 'The One Who Listens'];

  const STAGES = [
    'Moss Shroom', 'Vine Sprite', 'Mini Slimes', 'Bark Bear', 'Forest Slime King',
    'Snow Fox', 'Ice Bat', 'Tundra Bear', 'Frost Wolf Pack', 'Frost Wolf King',
    'Fire Rat', 'Lava Worm', 'Mine Goblin', 'Blast Golem', 'Lava Golem',
    'Venom Bat', 'Cave Spider', 'Shadow Spider', 'Cocoon Husk', 'Venom Queen',
    'Fire Drake', 'Dragon Guard', 'Magma Hawk', 'Wyrm Sentinel', 'Crimson Dragon',
    'Echo Thief', 'Placeholder Dolls', 'Rented Shade', 'Vault Eater', 'Faceless King'
  ];

  const STAGE_TIPS = [
    'Basic attacks only. Tap an attack card to strike!',
    'Drains 1 HP every 2 turns',
    'Heals 2 HP on turns 3 & 6',
    'Starts with 4 Bark Armor',
    'Splits below 50% HP — defeat both halves',
    'Dodges the first attack',
    'Drains 1 HP every turn',
    'Gains +3 Ice Armor every 3 turns',
    'ATK +2 below 50% HP',
    'Freezes 1 card every 3 turns; pack adds +2 in Phase 2',
    '+2 bonus DMG on first strike',
    '+1 Armor/turn; Water clears armor',
    'Weakens you by 2 every 3 turns',
    '+3 Blast DMG every 3 turns',
    '+1 Lava Armor/turn; Water shatters armor. Eruption ignores Weaken',
    'Poisons every 2 turns',
    'Webs every 3 turns (ATK -2)',
    'Dodges the first strike',
    'Heals 4 HP every 3 turns',
    'Web lowers top attack by 2 on odd turns. Deal 8 DMG in 2 turns to break Egg',
    'ATK +2 below 50% HP',
    'Starts with 5 Armor',
    '+4 Dive DMG every 3 turns',
    '+3 Armor every 2 turns',
    'Shifts Fire→Dark in Phase 2. Despair Flame lowers max Armor by 1/turn',
    'Confuses 1 card every 3 turns; it cannot be played that turn',
    'Starts with 8 Armor and adds more every 2 turns',
    'Steals 3 HP every turn',
    'Every 3 turns gains Armor and weakens you by 2',
    'Lowers your top attack by 2 on odd turns. Turns Dark below 50% HP and confuses 1 card every 3 turns'
  ];

  const MOVES = {
    '彈跳': 'Bounce', '雙重彈跳': 'Double Bounce', '沉重壓頂': 'Heavy Slam',
    '雪爪': 'Snow Claw', '狼群撲擊': 'Pack Pounce', '冰牙撕咬': 'Frost Fang',
    '石拳': 'Stone Fist', '灼熱重錘': 'Searing Hammer', '火山爆發': 'Eruption',
    '毒牙': 'Venom Fang', '蛛絲絞殺': 'Silk Strangle', '劇毒風暴': 'Venom Storm',
    '龍爪': 'Dragon Claw', '絕望之焰': 'Despair Flame', '烈焰吐息': 'Flame Breath', '學舌': 'Mimicry', '假聲連擊': 'False Voices', '第十三聲鐘': 'Thirteenth Toll'
  };

  const PETS = [
    ['Ember Drake', 'Deals 2 DMG every 4 turns', 'Ch.3 Boss', 'Turn 4: 1 Fire DMG'],
    ['Shell Tortoise', 'Start with +4 Armor', 'Ch.2 Boss', 'Turn 3: +1 Armor'],
    ['Light Sprite', 'Heals 3 HP every 5 turns', 'Pet Pool', 'Turn 4: Heal 1 HP'],
    ['Shadow Cat', 'Dodges first hit', 'Ch.4 Boss', 'Turn 6: Draw +1'],
    ['Gale Hawk', 'Draw +1 at start', 'Ch.1 Boss', 'Turn 5: Draw +1'],
    ['Venom Frog', 'First hit inflicts Poison 1T', 'Pet Pool', 'Turn 5+: Poison 1T'],
    ['Frost Fox', 'First hit taken -1 DMG/turn', '1 Pet Pull', 'Turn 4+: -1 DMG once'],
    ['Bolt Weasel', 'Every 3 attacks: next +2', '3 Pet Pulls', '4th attack +1'],
    ['Lucky Bunny', 'Victory Starstones +20%', '3 Stamps', 'Victory Starstones +20%']
  ];

  const BONDS = [
    ['Twin Wings', 'Talon draws +1 extra card', 'You watch left, I watch right.'],
    ['Kindled Flame', 'Fire breath every 3 turns', 'Watch closely — we ignite together!'],
    ['Permafrost Oath', 'Frost Fox blocks 2 base DMG', 'We hear the same snowfall.'],
    ['Unmovable', 'Max Armor +4', 'Leave your back to me.'],
    ['Thunder Resonance', 'Charges every 2 attacks', 'Hear that? The same thunder.'],
    ['Sacred Grace', 'Heals every 4 turns', 'Light falls into both our palms.'],
    ['Shadow Clone', 'Dodges up to 2 times', 'Two sets of footprints on the tiles.'],
    ['Forest Watch', 'Heals 1 HP every turn', 'This grove is ours to guard.'],
    ['Treasure Hunter', 'Victory Starstones +40%', 'Your carrots are on that island.'],
    ['Against the Wind', 'ATK +2 below 50% HP', 'Strong wind? Lend me your wings!']
  ];

  const SKILL_PREFIX = {
    '赤鋒': 'Crimson', '星炎': 'Starflame', '霜': 'Frost', '雷': 'Storm', '影': 'Shadow',
    '聖': 'Holy', '風': 'Gale', '毒': 'Venom', '鐵': 'Iron', '月': 'Lunar', '秘法': 'Arcane'
  };
  const SKILL_SUFFIX = {
    '突刺': 'Thrust', '壁壘': 'Bastion', '烈斬': 'Cleave', '護盾': 'Ward', '衝擊': 'Strike',
    '之光': 'Light', '連擊': 'Combo', '治癒': 'Mend', '箭': 'Bolt', '刃': 'Blade'
  };

  function translateSkillName(zh) {
    if (!zh) return '';
    if (CARD_NAMES[zh]) return CARD_NAMES[zh];
    const m = zh.match(/^(.+?)(?:\s+(\d+))?$/);
    const base = m ? m[1] : zh;
    const lv = m && m[2] ? ' ' + m[2] : '';
    if (CARD_NAMES[base]) return CARD_NAMES[base] + lv;
    let out = base;
    for (const [k, v] of Object.entries(SKILL_WORDS).sort((a, b) => b[0].length - a[0].length)) out = out.replace(k, v + ' ');
    for (const [k, v] of Object.entries(SKILL_PREFIX)) out = out.replace(k, v + ' ');
    for (const [k, v] of Object.entries(SKILL_SUFFIX)) out = out.replace(k, v);
    if (/[一-鿿]/.test(out)) return 'Skill' + lv;
    return out.replace(/\s+/g, ' ').trim() + lv;
  }

  function formatCardDesc(f) {
    if (!f) return '';
    if (!isEnLang()) return f.desc || '';
    const parts = [];
    if (f.d) {
      let s = (f.pierce ? 'Pierce ' : 'DMG ') + f.d + (f.hits ? '×' + f.hits : '');
      if (f.back) s += ' (+' + f.back + ' unarmored)';
      parts.push(s);
    }
    if (f.ar) parts.push('ARM +' + f.ar);
    if (f.heal) parts.push('Heal ' + f.heal);
    if (f.leech) parts.push('Leech ' + f.leech);
    if (f.drain) parts.push('Drain ' + f.drain);
    if (f.wk) parts.push('Foe ATK -' + f.wk);
    if (f.bo) parts.push('Next +' + f.bo);
    if (f.draw) parts.push('Draw ' + f.draw);
    if (f.cost) parts.push('Self -' + f.cost);
    if (f.ps) parts.push('Poison ' + f.ps + 'T');
    if (f.dg) parts.push('Dodge');
    if (f.discard) parts.push('Discard 1');
    if (f.steal) parts.push('Steal 1');
    return parts.join(' · ') || f.desc || '';
  }

  function applyDocumentLang() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    document.title = 'Moonlight · 月光英雄錄';
    const opening = document.getElementById('opening');
    if (opening) {
      const small = opening.querySelector('.fx-title small');
      const title = opening.querySelector('.fx-title b');
      const subTitle = opening.querySelector('.fx-title .fx-sub');
      const tagline = opening.querySelector('.fx-title em');
      const start = opening.querySelector('.fx-start');
      const skip = opening.querySelector('.fx-skip');
      const p1s = opening.querySelector('.moonPrologue div:first-child small');
      const p1p = opening.querySelector('.moonPrologue div:first-child p');
      const p2p = opening.querySelector('.moonPrologue div:last-child p');
      const p2st = opening.querySelector('.moonPrologue div:last-child strong');
      if (title) title.textContent = 'Moonlight';
      if (subTitle) subTitle.textContent = '月光英雄錄';
      if (isEnLang()) {
        if (small) small.textContent = '✦  MOONLIGHT JOURNEY  ✦';
        if (tagline) tagline.textContent = 'Summon Heroes · Slay Monsters · Tactical Duels';
        if (start) start.textContent = 'TAP TO START';
        if (skip) skip.textContent = 'Skip';
        if (p1s) p1s.textContent = 'SHARDS OF THE SILENT MOON';
        if (p1p) p1p.textContent = 'For a thousand years, the Pale Moon sealed the Abyss.';
        if (p2p) p2p.innerHTML = 'Until a beam tore upward from the royal spire—<br>shattering the sky and erasing<br>ten seconds from every mind.';
        if (p2st) p2st.textContent = '"Recover the five Mooncores. Piece together what was buried."';
      } else {
        if (small) small.textContent = '✦　月 夜 啟 程　✦';
        if (tagline) tagline.textContent = '抽英雄・打魔物・策略對決';
        if (start) start.textContent = '點擊開始';
        if (skip) skip.textContent = '跳過';
        if (p1s) p1s.textContent = '碎 月 殘 響';
        if (p1p) p1p.textContent = '千年來，聖月鎮壓著深淵。';
        if (p2p) p2p.innerHTML = '直到那一夜，一道光從王城尖塔直刺蒼穹——<br>明月裂成五塊，全城卻忘了那十秒發生了什麼。';
        if (p2st) p2st.textContent = '「收集五枚月核碎片，拼回被抹去的真相。」';
      }
    }
  }

  function setLang(next) {
    if (!V3_LANGS.includes(next)) return;
    lang = next;
    try {
      window.PlatformSDK?.storage?.set(STORAGE_KEY, next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_) {}
    applyDocumentLang();
    for (const fn of listeners) {
      try { fn(lang); } catch (_) {}
    }
  }


  // Battle-log localization: logs are recorded in Chinese; translate names + phrases at display time in EN.
  const LOG_PHRASES = [
    ['閃避了攻擊', 'dodged the attack'], ['閃避成功', 'dodged'], ['救援成功', 'Rescue successful'],
    ['效果絕佳！', 'Super effective! '], ['剋制 +1', 'advantage +1'], ['準備支援', 'ready to support'],
    ['先攻', 'goes first'], ['後攻', 'goes second'], ['跳過此回合', 'skips this turn'],
    ['中毒 −2', 'Poison −2'], ['中毒倒下', 'fell to Poison'], ['決戰時刻', 'Sudden Death'], ['決戰 · ', 'Sudden Death · '],
    ['回合效果', 'Turn effects'], ['生命歸零', 'HP depleted'], ['勝出', 'wins'],
    ['噴火', 'breathes fire'], ['回復生命', 'restores HP'],
    ['主動認輸', 'Forfeit'], ['格擋', 'Blocked'], ['閃避', 'Dodged'], ['護甲', 'ARM'], ['回血', 'Heal'], ['討伐成功', 'Victory'], ['全隊倒下', 'Party defeated'],
    ['蓄力連段', 'POWER COMBO'], ['反擊連段', 'COUNTER COMBO'], ['追擊連段', 'FOLLOW-UP COMBO'], ['雙連擊', 'DOUBLE STRIKE'], ['連段', 'COMBO'],
    ['對手 ', 'Foe '], ['自己 ', 'Self '], ['第二階段', 'Phase 2']
  ];
  const SKILL_WORDS = {
    '青羽': 'Plume', '夜牙': 'Nightfang', '曙光': 'Dawn', '怒雷': 'Thunder', '幽冥': 'Nether', '聖裁': 'Judgment',
    '天罡': 'Celestial', '晨歌': 'Morning Hymn', '櫻刃': 'Sakura', '寒霜': 'Frost', '鳴雷': 'Thunderclap', '煉銀': 'Silver',
    '重鋼': 'Steel', '夜影': 'Nightshade', '林語': 'Grove', '蒼槍': 'Azure Lance', '潮汐': 'Tide', '金羽': 'Goldfeather',
    '鍛火': 'Forgefire', '流波': 'Ripple', '砂牙': 'Sandfang', '幻蝶': 'Phantom', '血刃': 'Bloodblade', '獵羽': 'Huntfeather',
    '風痕': 'Windscar', '蠱焰': 'Hexflame', '黑霧': 'Blackmist', '燎原': 'Wildfire', '月蝕': 'Eclipse', '銅砲': 'Bronzecannon',
    '海嘯': 'Tsunami', '靈狐': 'Spiritfox', '日冕': 'Corona', '祈願': 'Wish'
  };
  let v3CardsSynced = false;
  function syncV3Cards() {
    if (v3CardsSynced) return;
    const list = window.V3_HEROES_DATA;
    if (!Array.isArray(list) || !list.length) return;
    v3CardsSynced = true;
    for (const h of list) {
      const sk = h.skills || {};
      for (const k of ['normal', 'active', 'ultimate']) {
        if (sk[k]?.nameZh && sk[k]?.nameEn && !CARD_NAMES[sk[k].nameZh]) {
          CARD_NAMES[sk[k].nameZh] = sk[k].nameEn;
        }
      }
    }
    logDict = null;
  }
  let logDict = null;
  function buildLogDict() {
    syncV3Cards();
    const dict = [];
    const v3List = window.V3_HEROES_DATA;
    if (Array.isArray(v3List)) {
      for (const h of v3List) {
        if (h.nameZh && h.nameEn) dict.push([h.nameZh, h.nameEn]);
        const sk = h.skills || {};
        for (const k of ['normal', 'active', 'ultimate']) {
          if (sk[k]?.nameZh && sk[k]?.nameEn) dict.push([sk[k].nameZh, sk[k].nameEn]);
        }
      }
    }
    const D = (typeof Duel !== 'undefined' && Duel) ? Duel : window.Duel;
    if (D) {
      D.C.forEach((c, i) => { if (c && c.n) dict.push([c.n, (window.V3Heroes?.getById?.(i)?.nameEn) || CLASSES[i]?.[0] || c.n]); });
      (D.stages || []).forEach((st) => { if (st && st.name) dict.push([st.name, STAGES[st.index] || st.name]); });
      (D.pets || []).forEach((p, i) => { if (p && p[0]) dict.push([p[0], PETS[i]?.[0] || p[0]]); });
      Object.values(D.K || {}).forEach((f) => { if (f && f.name) dict.push([f.name, CARD_NAMES[f.name] || translateSkillName(f.name)]); });
    }
    const meta = window.DuelMeta;
    const metaCards = meta && meta.cards ? Object.values(meta.cards) : [];
    metaCards.forEach((f) => { if (f && f.name) dict.push([f.name, CARD_NAMES[f.name] || translateSkillName(f.name)]); });
    ((meta && meta.skills) || []).forEach((sk) => { if (sk && sk.name) dict.push([sk.name, CARD_NAMES[sk.name] || translateSkillName(sk.name)]); });
    for (const [zh, en] of LOG_PHRASES) dict.push([zh, en]);
    for (const [zh, en] of Object.entries(SKILL_WORDS)) dict.push([zh, en + ' ']);
    // Longest keys first so e.g. 森林史萊姆王 wins over 森林史萊姆.
    const seen = new Set();
    return dict.filter(([zh]) => { if (!zh || seen.has(zh)) return false; seen.add(zh); return true; })
      .sort((a, b) => b[0].length - a[0].length);
  }
  function logText(msg) {
    if (msg == null) return '';
    let out = String(msg);
    if (!isEnLang()) return out;
    if (!logDict || !logDict.length) logDict = buildLogDict();
    for (const [zh, en] of logDict) if (out.includes(zh)) out = out.split(zh).join(en);
    // Safety net: any leftover CJK run becomes a neutral English token rather than leaking Chinese.
    if (/[\u3400-\u9fff]/.test(out)) out = out.replace(/[\u3400-\u9fff]+/g, 'Skill');
    return out.replace(/！(?=\S)/g, '! ').replace(/！/g, '!').replace(/？/g, '?').replace(/：/g, ': ').replace(/（/g, ' (').replace(/）/g, ')').replace(/、/g, ', ').replace(/　/g, ' ').replace(/[ \t]{2,}/g, ' ').trim();
  }

  return {
    get lang() { return lang; },
    isEn: () => isEnLang() || lang === 'ja' || lang === 'ko',
    lang5: () => lang,
    legacyLang: () => (lang === 'zh-Hant' || lang === 'zh-Hans') ? 'zh-Hant' : 'en',
    t: (zh, en) => ((lang === 'zh-Hant' || lang === 'zh-Hans') ? zh : en),
    setLang,
    applyDocumentLang,
    onChange: (fn) => listeners.add(fn),
    el: (e) => (isEnLang() ? (EL_FULL[e] || e) : (EL_FULL_ZH[e] || e)),
    elBadge: (e) => (isEnLang() ? (EL_BADGE[e] || e) : (EL_BADGE_ZH[e] || e)),
    className: (id, fallback) => (Number(id) < 100 && window.V3Heroes?.heroDisplayName ? window.V3Heroes.heroDisplayName(id) : (isEnLang() ? (CLASSES[id]?.[0] || fallback || ('Hero #' + id)) : (fallback || ''))),
    classTag: (id, fallback) => {
      const h = Number(id) < 100 ? window.V3Heroes?.getById?.(id) : null;
      if (h) return window.V3Heroes.classLabel(h.classKey) + ' · ' + window.V3Heroes.elemLabel(h.element);
      return isEnLang() ? (CLASSES[id]?.[1] || fallback || '') : (fallback || '');
    },
    cardName: (zh) => {
      syncV3Cards();
      return isEnLang() ? (CARD_NAMES[zh] || translateSkillName(zh)) : zh;
    },
    cardDesc: formatCardDesc,
    areaName: (ch, fallback) => (isEnLang() ? (AREAS[ch] || fallback || '') : (fallback || '')),
    chapterTitle: (ch, fallback) => (isEnLang() ? (CHAPTER_TITLES[ch] || fallback || '') : (fallback || '')),
    stageName: (idx, fallback) => (isEnLang() ? (STAGES[idx] || fallback || '') : (fallback || '')),
    stageTip: (idx, fallback) => (isEnLang() ? (STAGE_TIPS[idx] || fallback || '') : (fallback || '')),
    moveName: (zh) => (isEnLang() ? (MOVES[zh] || zh) : zh),
    petName: (i, fallback) => (isEnLang() ? (PETS[i]?.[0] || fallback || '') : (fallback || '')),
    petDesc: (i, fallback) => (isEnLang() ? (PETS[i]?.[1] || fallback || '') : (fallback || '')),
    petSrc: (i, fallback) => (isEnLang() ? (PETS[i]?.[2] || fallback || '') : (fallback || '')),
    petPvp: (i, fallback) => (isEnLang() ? (PETS[i]?.[3] || fallback || '') : (fallback || '')),
    bondName: (idx, fallback) => (isEnLang() ? (BONDS[idx]?.[0] || fallback || '') : (fallback || '')),
    bondDesc: (idx, fallback) => (isEnLang() ? (BONDS[idx]?.[1] || fallback || '') : (fallback || '')),
    logText,
    bondQuote: (idx, fallback) => (isEnLang() ? (BONDS[idx]?.[2] || fallback || '') : (fallback || '')),
  };
})();
