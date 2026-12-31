'use strict';
/* Class Duel V3.0 — Fantasy RPG Home HUD (top bar, left/right docks, bottom dock, center stage) */
(function () {
  const V3 = window.ClassDuelV3, I = window.V3I18n;
  const t = (k, v) => I.t(k, v);
  const root = document.getElementById('root');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let view = 'home'; // 'home' | 'legacy'
  const FULL = new Set(Array.from({ length: 100 }, (_, i) => i));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const legacyT = (zh, en) => (window.I18n ? I18n.t(zh, en) : zh);
  const heroName = (id) => (window.V3Heroes ? window.V3Heroes.heroDisplayName(id) : (window.I18n ? I18n.className(id, C[id]?.n) : C[id]?.n)) || ('#' + id);
  const heroTag = (id) => {
    const h = window.V3Heroes?.getById?.(id);
    if (h) return window.V3Heroes.classLabel(h.classKey) + ' · ' + window.V3Heroes.elemLabel(h.element);
    return (window.I18n ? I18n.classTag(id, C[id]?.tag) : C[id]?.tag) || '';
  };
  const heroLv = (id) => (window.V3Heroes ? window.V3Heroes.getProg(id, me()).lv : Math.min(60, 1 + Math.floor(((typeof S !== 'undefined' && S?.me?.xp?.[id]) || 0) / 60)));

  function me() { return V3.me() || (typeof S !== 'undefined' ? S?.me : null) || {}; }
  function mainHero() {
    const m = me();
    const team = Array.isArray(m.v3Team) ? m.v3Team : [];
    if (team.length && m.owned?.includes(team[0])) return team[0];
    if (typeof sel !== 'undefined' && m.owned?.includes(sel)) return sel;
    return m.owned?.[0] ?? 0;
  }
  function power() {
    const m = me();
    if (window.V3Heroes) return window.V3Heroes.calcTeamPower(m);
    let p = 0;
    for (const id of m.owned || []) { const c = C[id] || {}; p += (c.h || 20) * 12 + heroLv(id) * 30 + Object.keys(m.skills || {}).length * 2; }
    return Math.round(p);
  }
  function playerLevel() { return V3.playerLevel(me()); }
  function stamina() { try { return window.Stamina ? (() => { const s = me().stamina || { cur: 60, max: 60 }; return s; })() : (me().stamina || { cur: 60, max: 60 }); } catch (_) { return { cur: 60, max: 60 }; } }

  // ---------- achievements ----------
  const ACH = [
    { id: 'tutorial', goal: (m) => (m.tutorialDone ? 1 : 0), target: 1, stars: 30, gold: 0 },
    { id: 'first_hero', goal: (m) => (m.owned || []).length, target: 1, stars: 30, gold: 100 },
    { id: 'collect5', goal: (m) => (m.owned || []).length, target: 5, stars: 40, gold: 200 },
    { id: 'collect15', goal: (m) => (m.owned || []).length, target: 15, stars: 80, gold: 500 },
    { id: 'clear1', goal: (m) => Object.keys(m.journey?.score || {}).length, target: 1, stars: 40, gold: 100 },
    { id: 'clear10', goal: (m) => Object.keys(m.journey?.score || {}).length, target: 10, stars: 60, gold: 400 },
    { id: 'clear25', goal: (m) => Object.keys(m.journey?.score || {}).length, target: 25, stars: 200, gold: 1000 },
    { id: 'win10', goal: (m) => m.wins || 0, target: 10, stars: 40, gold: 300 },
    { id: 'checkin7', goal: (m) => m.checkin?.total || 0, target: 7, stars: 50, gold: 300 }
  ];
  const achState = (a, m) => { const p = Math.min(a.target, a.goal(m)); return { p, done: p >= a.target, claimed: !!m.achievements?.[a.id]?.claimed }; };
  const CHECKIN = [
    { gold: 200 }, { stars: 15 }, { gold: 400 }, { stars: 20 }, { gold: 600 }, { stars: 30 }, { stars: 60, gold: 1000 }
  ];
  const rewardText = (r) => [r.stars ? '💎 ' + r.stars : '', r.gold ? '🪙 ' + r.gold : ''].filter(Boolean).join('  ');
  function grant(m, r) { if (r.stars) m.stars = (m.stars || 0) + r.stars; if (r.gold) m.coins = (m.coins || 0) + r.gold; }

  function badges() {
    const m = me();
    const quests = typeof hasClaimableQuest === 'function' ? hasClaimableQuest() : false;
    const ach = ACH.some((a) => { const s = achState(a, m); return s.done && !s.claimed; });
    const mail = (m.mail || []).some((x) => !x.claimed);
    const checkin = m.checkin?.lastClaim !== today();
    const events = !m.events?.launchClaimed || (m.daily && !m.claimed);
    return { quests, ach, mail, checkin, events };
  }

  // ---------- rendering ----------
  function artHtml(id) {
    if (window.V3Heroes) return window.V3Heroes.portraitHtml(id, 'v3HeroImg');
    if (FULL.has(id)) return '<img class="v3HeroImg" src="bust-' + id + '.webp" alt="' + esc(heroName(id)) + '" draggable="false" decoding="async">';
    return '<div class="v3HeroFallback">' + pic(id, me().load?.[id]?.skin || 0) + '</div>';
  }
  function dockBtn(act, icon, key, dot, extra) {
    return '<button type="button" class="v3DockBtn" data-v3h="' + act + '" aria-label="' + esc(t(key)) + '"><span class="v3Ico" aria-hidden="true">' + icon + '</span><span class="v3Lbl">' + esc(t(key)) + '</span>' + (dot ? '<i class="v3Dot"></i>' : '') + (extra || '') + '</button>';
  }
  const NAV_SVG = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5.5h4V20"/></svg>',
    heroes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.1 7.5 9.5 4.4-1.4 7.5-4.9 7.5-9.5V6L12 3z"/><circle cx="12" cy="10" r="2.4"/><path d="M8 16.5c.8-2 2.2-3 4-3s3.2 1 4 3"/></svg>',
    summon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c1.2 4.3 2.9 6 7 7.2-4.1 1.2-5.8 2.9-7 7.2-1.2-4.3-2.9-6-7-7.2 4.1-1.2 5.8-2.9 7-7.2z"/><path d="M18.5 15.5c.4 1.5 1 2.1 2.5 2.5-1.5.4-2.1 1-2.5 2.5-.4-1.5-1-2.1-2.5-2.5 1.5-.4 2.1-1 2.5-2.5z"/></svg>',
    shop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5c0 1.4 1.1 2.5 2.5 2.5S9 10.9 9 9.5c0 1.4 1.1 2.5 2.5 2.5S14 10.9 14 9.5c0 1.4 1.1 2.5 2.5 2.5S19 10.9 19 9.5"/><path d="M5.5 12v8h13v-8"/><path d="M10 20v-4.5h4V20"/></svg>'
  };
  const SOUND_SVG = {
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z"/><path d="m16 9 5 6m0-6-5 6"/></svg>'
  };
  const MENU_SVG = {
    pets: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="5.5" cy="11" r="1.9"/><circle cx="9.3" cy="6.8" r="1.9"/><circle cx="14.7" cy="6.8" r="1.9"/><circle cx="18.5" cy="11" r="1.9"/></svg>',
    adventure: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>',
    wager: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M8 20h8M5 7h14M12 4a1.5 1.5 0 1 0 0-.1"/><path d="M5 7 2.5 13h5L5 7zM19 7l-2.5 6h5L19 7z"/></svg>',
    offer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    checkin: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="m9.5 15 1.8 1.8 3.6-3.8"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
    quests: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 18 20H6a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 6 4z"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4.5"/></svg>',
    achievements: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4.5a2 2 0 0 0 0 4H7M17 6h2.5a2 2 0 0 1 0 4H17"/><path d="M12 14v5M8.5 19h7"/></svg>',
    events: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 14.5 9l6 .5-4.6 3.9 1.4 5.9L12 16.2 6.7 19.3l1.4-5.9L3.5 9.5 9.5 9 12 3z"/></svg>',
    story: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16H7a2.5 2.5 0 0 0-2.5 2.5V5.5z"/><path d="M4.5 18.5A2.5 2.5 0 0 1 7 16h12.5"/></svg>',
    hunt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M14 5h5v5M5 5l5 5M14 14l5 5"/></svg>',
    arena: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6.5V12c0 4.6 3.1 7.8 7.5 9 4.4-1.2 7.5-4.4 7.5-9V6.5L12 3z"/><path d="M9 12h6M12 9v6"/></svg>',
    boss: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17 3.5 8l4.5 3.5L12 5l4 6.5L20.5 8 19 17H5z"/><path d="M6 20h12"/></svg>',
    dungeon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9.5" cy="9.5" r="4"/><path d="m12.5 12.5 7 7M16.5 16.5l2-2"/></svg>',
    team: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3.5 19c.7-3 2.8-4.5 5.5-4.5s4.8 1.5 5.5 4.5"/><path d="M14.5 15c2.2.3 3.9 1.6 4.5 4"/></svg>',
    weapons: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.5 3.5 20.5 5.5 9.5 16.5l-3.5 1 1-3.5 11.5-10.5z"/><path d="m13 6 5 5M4 20l2-2"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8h13l1 12.5h-15L5.5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    codex: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="4" width="15" height="16" rx="2"/><path d="M8.5 4v16M11.5 9h5M11.5 13h5"/></svg>',
    fullart: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="9.5" r="1.5"/><path d="m4.5 17 5-5 4 4 3-3 3 4"/></svg>',
    stamina: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 14.5A7 7 0 0 1 9.5 6a7 7 0 1 0 8.5 8.5z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M4.6 7.5l2.1 1.2M17.3 15.3l2.1 1.2M4.6 16.5l2.1-1.2M17.3 8.7l2.1-1.2"/></svg>'
  };
  function soundOn() { const a = window.DuelFXControl?.getAudio?.(); return !a || (a.sfx !== false || a.music !== false); }
  function soundBtnHtml() {
    const on = soundOn();
    const lbl = on ? (isEn() ? 'Mute sound' : '關閉聲音') : (isEn() ? 'Unmute sound' : '開啟聲音');
    return '<button type="button" class="v3SoundBtn' + (on ? '' : ' muted') + '" data-v3h="sound" aria-pressed="' + (!on) + '" aria-label="' + esc(lbl) + '" title="' + esc(lbl) + '">' + (on ? SOUND_SVG.on : SOUND_SVG.off) + '</button>';
  }
  function isEn() { return I.lang === 'en' || window.I18n?.isEn?.(); }
  const ELC = { fire: '#ff7a3c', wind: '#3fe0ac', water: '#3fa2ff', lightning: '#b07bff', ice: '#86d6ff', earth: '#e09a3e', light: '#ffd66b', dark: '#ff3d74', nature: '#7ddc4f', void: '#b45cff' };
  // The three-hero stage (h) is the home. ?home=a..j tries another look, ?home=0 the old one.
  const homeLook = (() => {
    let v = new URLSearchParams(location.search).get('home')?.toLowerCase();
    try { if (v) localStorage.setItem('cd-home-look2', v); else v = localStorage.getItem('cd-home-look2'); } catch (_) {}
    if (!v) return 'h';
    return /^[a-j]$/.test(v) ? v : '';
  })();
  if (homeLook) document.documentElement.dataset.home = homeLook;
  // Extra pictures for the trial looks that need more than the main hero.
  function decoHtml(id, m, h, hasArt, stIdx, stageName) {
    const im = (src, c = '') => '<img' + (c ? ' class="' + c + '"' : '') + ' src="' + src + '" alt="" draggable="false">';
    const skill = (k) => hasArt ? 'skill/c' + id + '_' + k + '.webp?v=2' : 'bust-' + id + '.webp';
    let x = '';
    if (homeLook === 'e') x = im(V3Heroes.getBustUrl(id), 'dkBlur') + '<div class="dkCard"><i class="dkRays"></i><i class="dkFoil"></i></div>';
    if (homeLook === 'f') x = '<div class="dkP p1"></div><div class="dkP p2">' + im(V3Heroes.formOf(id) > 1 ? V3Heroes.getBustUrl(id) : 'hd/bust-' + id + '.webp') + '</div><div class="dkP p3">' + im(skill(0)) + '</div><div class="dkP p4">' + im(skill(2)) + '</div>';
    if (homeLook === 'h') {
      const side = [...new Set([...(m.v3Team || []), ...(m.owned || [])].map(Number))].filter((i) => i !== id && FULL.has(i)).slice(0, 2);
      x = [0, 1].map((k) => side[k] === undefined ? '<button type="button" data-v3h="team" class="dkMate m' + k + ' none" aria-label="' + (isEn() ? 'Add teammate' : '加入隊友') + '"><b>＋<small>' + (isEn() ? 'Add teammate' : '加入隊友') + '</small></b></button>' : '<button type="button" data-v3shard="' + side[k] + '" class="dkMate m' + k + '">' + im(V3Heroes.getPortraitUrl(side[k])) + '<b>' + esc(heroName(side[k])) + '</b></button>').join('');
    }
    if (homeLook === 'i') {
      const ch = Math.floor(stIdx / 5), at = stIdx % 5, P = [[78, 88], [40, 72], [70, 54], [34, 38], [66, 20]];
      const segs = ['M78 88C60 92 34 86 40 72', 'M40 72C46 58 76 68 70 54', 'M70 54C64 40 28 54 34 38', 'M34 38C40 22 62 38 66 20'];
      x = '<svg class="dkPath" viewBox="0 0 100 100" preserveAspectRatio="none">' + segs.map((d, k) => '<path' + (k < at ? ' class="on"' : '') + ' d="' + d + '"/>').join('') + '</svg>' +
        P.map((p, k) => '<span class="dkNode' + (k < at ? ' done' : k === at ? ' now' : '') + (k === 4 ? ' boss' : '') + '" style="left:' + p[0] + '%;top:' + p[1] + '%"><b>' + (k === 4 ? '♛' : k + 1) + '</b>' + (k === at ? '<em>' + im('bust-' + id + '.webp') + '</em>' : '') + (k < at ? '<small>' + '★'.repeat(m.journey?.score?.[ch * 5 + k] || 1) + '</small>' : '') + '</span>').join('');
    }
    if (homeLook === 'j') x = '<b class="dkMast">MOONLIGHT</b><span class="dkIssue">' + (isEn() ? 'Vol. ' : '第 ') + (stIdx + 1) + (isEn() ? '' : ' 期') + '</span><span class="dkLine">' + (isEn() ? 'Cover hero' : '本期封面人物') + '</span><i class="dkBar"></i>';
    return x ? '<div class="hmDeco"' + (homeLook === 'h' ? '' : ' aria-hidden="true"') + '>' + x + '</div>' : '';
  }
  function homeHtml() {
    const m = me(), b = badges(), st = stamina(), id = mainHero();
    const free = !m.starter;
    const stIdx = Math.min(Duel.LAST, m.journey?.open || 0);
    const name = m.player?.name || t('playerDefault');
    const eqAvaSvg = m.shop?.equippedAvatar && window.V3Shop ? window.V3Shop.getAvatarSvg(m.shop.equippedAvatar) : null;
    const eqBg = m.shop?.equippedBackground && window.V3Shop ? window.V3Shop.getBgStyle(m.shop.equippedBackground) : null;
    const profStyle = eqBg ? ' style="background:' + eqBg.background + ';border-color:' + eqBg.borderColor + '"' : '';
    const eqSkin = m.shop?.equippedSkins?.[id] && window.V3Shop ? window.V3Shop.getSkinStyle(m.shop.equippedSkins[id]) : null;
    const heroSkinStyle = eqSkin ? ' style="filter:' + eqSkin.filter + '"' : '';
    const anyBadge = b.quests || b.ach || b.mail || b.checkin || b.events;
    const stageStr = (Math.floor(stIdx / 5) + 1) + '-' + (stIdx % 5 + 1);
    const H = window.V3Heroes, h = H?.getById?.(id), prog = H && m.owned?.includes(id) ? H.getProg(id, m) : null, hasArt = !!H?.DATA?.some((x) => x.id === id); // retired heroes have no weapon or skill art
    const pics = { team: V3Heroes.getBustUrl(id), weapons: hasArt ? 'weapon/w' + id + '.webp?v=2' : 'ui/shard.svg?v=1', checkin: 'ui/chest.svg?v=1', adventure: 'ui/map-icon.svg?v=1' };
    const shortcuts = ['team', 'weapons', 'checkin', 'adventure'].map(key =>
      '<button type="button" data-v3h="' + key + '" class="hm-' + key + '"><img class="hmPic" src="' + pics[key] + '" alt="" draggable="false">' + MENU_SVG[key] +
      '<span>' + esc(key === 'adventure' ? (isEn() ? 'Story' : '冒險') : t(key)) + '</span>' + (key==='checkin' && b.checkin ? '<i class="v3Dot"></i>' : '') + '</button>'
    ).join('') + (window.Weekly?.unlocked() ? '<button type="button" data-v3h="weekly" class="hm-weekly"><span class="hmPic">' + monsterPic(Duel.stages[Weekly.info().ch * 5 + 4]) + '</span>' + MENU_SVG.boss + '<span>' + (isEn() ? 'Weekly' : '每週首領') + '</span>' + (Weekly.waiting() ? '<i class="v3Dot"></i>' : '') + '</button>' : '') + (window.V3Pets && m.owned?.length ? '<button type="button" data-v3h="pets" class="hm-pets"><span class="hmPic">' + ((k) => V3Pets.img(k, V3Pets.lvOf(k, m) || 1))(V3Pets.of(id, m) >= 0 ? V3Pets.of(id, m) : V3Pets.owned(m)[0] ?? 3) + '</span>' + MENU_SVG.pets + '<span>' + (isEn() ? 'Pets' : '寵物') + '</span>' + (V3Pets.waiting ? '<i class="v3Dot"></i>' : '') + '</button>' : '');
    const stageNo = Duel.stages?.[stIdx], stageName = stageNo ? (window.I18n ? I18n.stageName(stIdx, stageNo.name) : stageNo.name) : '';
    const heroX = h ? '<div class="hmX" style="--rc:' + (H.RARITY_COLOR?.[h.rarity] || '#ffd46e') + '">' +
      '<span class="hmRank"><b>' + h.rarity + '</b><i>' + Array.from({ length: 6 }, (_, i) => i < (prog?.star || 1) ? '★' : '☆').join('') + '</i></span>' +
      (hasArt ? '<span class="hmSkills">' + [0, 1, 2].map((k) => '<button type="button" data-v3shard="' + id + '" aria-label="' + esc(isEn() ? 'Skill ' + (k + 1) : '技能 ' + (k + 1)) + '"><img src="skill/c' + id + '_' + k + '.webp?v=2" alt="" draggable="false"></button>').join('') + '</span>' : '') + '</div>' : '';
    const battleLbl = isEn() ? 'Battle' : '開始戰鬥';
    // Relic Duel is the main mode. New players still open with the tutorial stage.
    const x = m.relics, table = !free && (m.tutorialDone || (m.journey?.open || 0) > 0 || (x?.total || 0) > 0), rk = table && window.Wager?.rankInfo(x);
    const top = table && !x?.pending && x?.boardDay ? [...(x.board || [])].sort((p, q) => (q.grudge ? 1 : 0) - (p.grudge ? 1 : 0) || window.Tactics.relicOf(q.relic).v - window.Tactics.relicOf(p.relic).v)[0] : null, tr = top && window.Tactics.relicOf(top.relic);
    const tableHtml = table ? '<button type="button" class="hmTable" data-v3h="wager" style="--rc:' + rk.col + '">' + (window.Wager.ready(x) ? '<i class="wDot">' + window.Wager.ready(x) + '</i>' : '') + '<span class="wMoon r' + rk.k + '" aria-hidden="true"></span><span class="hmTRank"><b>' + (isEn() ? 'Relic Duel' : '遺物對決') + '</b><span class="wBar"><i style="width:' + rk.pct + '%"></i></span></span>' +
      (x?.pending ? '<span class="hmTFoe"><small>' + (isEn() ? 'Unfinished duel' : '有一場還沒打完') + '</small><b>' + esc(window.Wager.who(x.pending.wager.opp.n)) + '</b></span>' : top ? '<span class="hmTFoe"><small>' + (isEn() && !top.grudge ? 'Guarded by ' : '') + esc(window.Wager.who(top.n)) + (top.grudge ? (isEn() ? ' wants a rematch' : ' 等你再戰') : (isEn() ? '' : ' 守著')) + '</small><b>' + window.Wager.icon(tr.id) + ' ' + esc(isEn() ? tr.en : tr.zh) + '</b></span>' : '') + '</button>' : '';
    return '<div class="v3Home v3HomeClean" id="v3Home"' + (heroName(id).length > (isEn() ? 13 : 5) ? ' data-long' : '') + ' style="--ec:' + (ELC[h?.element] || '#ffd46e') + '">' +
      '<header class="v3Top">' +
        '<button type="button" class="v3Profile' + (eqBg ? ' hasCustomBg' : '') + '"' + profStyle + ' data-v3h="profile" aria-label="' + esc(name) + '">' +
          '<span class="v3Avatar">' + (eqAvaSvg || (window.V3Heroes ? window.V3Heroes.bustHtml(id, 'v3AvaBust') : pic(id, m.load?.[id]?.skin || 0))) + '</span>' +
          '<span class="v3PInfo"><b class="v3PName">' + esc(name) + '</b><small>' + t('lv') + ' ' + playerLevel() + ' · ⚔ ' + power().toLocaleString() + '</small></span>' +
        '</button>' +
        '<div class="v3Cur">' +
          '<span class="v3Pill" title="' + esc(t('gold')) + '" aria-label="' + esc(t('gold')) + ' ' + (m.coins || 0) + '"><i class="crownCoin" aria-hidden="true"></i><b>' + (m.coins || 0).toLocaleString() + '</b></span>' +
          '<button type="button" class="v3Pill v3StarPill" data-v3h="summon" title="' + esc(t('stars')) + '" aria-label="' + esc(t('stars')) + ' ' + (m.stars || 0) + '"><i class="moonGem" aria-hidden="true"></i><b class="v3Stars">' + (m.stars || 0).toLocaleString() + '</b></button>' +
          soundBtnHtml() +
          '<button type="button" class="v3MenuBtn" data-v3h="menu" aria-label="' + esc(isEn() ? 'Menu' : '選單') + '" title="' + esc(isEn() ? 'Menu' : '選單') + '">☰' + (anyBadge ? '<i class="v3Dot"></i>' : '') + '</button>' +
        '</div>' +
      '</header>' +
      '<section class="v3Stage" aria-label="' + esc(t('mainHero')) + '">' +
        '<aside class="moonLinks">' + shortcuts + '</aside>' +
        '<div class="v3Aura" aria-hidden="true"></div><div class="hmCircle" aria-hidden="true"><i></i><i></i></div><b class="hmBigName" aria-hidden="true">' + esc(heroName(id)) + '</b>' + decoHtml(id, m, h, hasArt, stIdx, stageName) +
        '<div class="v3Hero' + (eqSkin ? ' hasSkin' : '') + '" role="img" aria-label="' + esc(heroName(id)) + '"><span class="v3Float"><span class="v3Breath"' + heroSkinStyle + '>' + artHtml(id) + '<i class="v3Shim" aria-hidden="true"></i></span></span><span class="v3Shadow" aria-hidden="true"></span></div>' +
        '<div class="v3Sparks" aria-hidden="true">' + Array.from({ length: 8 }, (_, i) => '<i style="--i:' + i + '"></i>').join('') + '</div>' +
        '<div class="v3HeroTag"><small>' + esc((!isEn() && window.CDScript?.names?.[id] ? window.CDScript.names[id] + ' · ' : '') + heroTag(id)) + (m.owned?.includes(id) ? ' · ' + t('lv') + ' ' + heroLv(id) : '') + '</small><b>' + esc(heroName(id)) + '</b></div>' +
        heroX + tableHtml +
        '<div class="v3StageCta"><span class="hmStage"><small>' + esc(isEn() ? 'Next stage' : '下一關') + '</small><b>' + stageStr + ' ' + esc(stageName) + '</b><i class="hmBar"><i style="width:' + Math.round((m.journey?.open || 0) / Duel.stages.length * 100) + '%"></i></i></span>' +
          (free
            ? '<button type="button" class="v3Cta gold v3BattleBig" data-do="first">✦ ' + esc(t('freeFirst')) + '</button>'
            : table && !m.journey?.score?.[Duel.LAST] && !x?.pending ? '<button type="button" class="v3Cta gold v3BattleBig continueAdv hmNext" data-do="continueAdv"><span class="hmNextT"><small>' + esc(window.DuelStoryText?.loc(window.DuelStories?.[stIdx]?.hook) || (isEn() ? 'Continue the story' : '繼續調查')) + '</small><b>' + stageStr + ' ' + esc(stageName) + '</b></span></button>'
            : table ? '<button type="button" class="v3Cta gold v3BattleBig hmWager" data-v3h="wager">✦ ' + (x?.pending ? (isEn() ? 'Resume Duel' : '繼續對決') : (isEn() ? 'Relic Duel' : '遺物對決')) + ' <span class="v3CtaStam">⚖ ' + Math.max(0, 20 - (x?.plays || 0)) + '/20</span></button>'
            : '<button type="button" class="v3Cta gold v3BattleBig continueAdv" data-do="continueAdv">✦ ' + esc(battleLbl) + ' <span class="hmNb">· ' + stageStr + '</span> <span class="v3CtaStam">🌙 ' + st.cur + '/' + st.max + '</span></button>') +
        '</div>' +
      '</section>' +
      '<nav class="v3Bottom v3Nav4" aria-label="bottom">' +
        [['gohome', NAV_SVG.home, 'home', true], ['heroes', NAV_SVG.heroes, 'heroes', false], ['summon', NAV_SVG.summon, 'summon', false], ['shop', NAV_SVG.shop, 'shop', false]].map(([a, ic, k, on]) =>
          '<button type="button" class="v3NavBtn' + (on ? ' active' : '') + '" data-v3h="' + a + '"><span class="v3Ico" aria-hidden="true">' + ic + '</span><span class="v3Lbl">' + esc(t(k)) + '</span></button>'
        ).join('') +
      '</nav>' +
    '</div>';
  }

  function isHomeEligible() { return typeof S !== 'undefined' && S && !S.room; }
  function mount() {
    if (!isHomeEligible()) { document.body.classList.remove('v3-home-on'); if (view === 'legacy' && S?.room) view = 'home'; return; }
    if (view !== 'home') {
      document.body.classList.remove('v3-home-on');
      if (!root.querySelector('.v3BackHome') && root.querySelector('main.pick')) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'v3BackHome'; b.dataset.v3h = 'gohome'; b.textContent = '⌂ ' + t('home');
        root.prepend(b);
      }
      return;
    }
    const html = homeHtml();
    const curHome = root.querySelector('#v3Home');
    const curHeroId = curHome?.dataset?.heroId;
    const nextHeroId = String(mainHero());
    if (!curHome) {
      root.innerHTML = html;
    } else if (curHeroId !== nextHeroId) {
      root.innerHTML = html;
    } else {
      // Patch top/docks/tag/cta without tearing down the live hero <img>
      const tmp = document.createElement('template'); tmp.innerHTML = html;
      const n = tmp.content.firstElementChild;
      for (const selQ of ['.v3Top', '.moonLinks', '.v3Left', '.v3Right', '.v3HeroTag', '.hmX', '.hmTable', '.hmDeco', '.v3StageCta', '.v3Bottom']) {
        const a = curHome.querySelector(selQ), b = n.querySelector(selQ);
        if (a && b && a.outerHTML !== b.outerHTML) a.replaceWith(b);
      }
      // Ensure hero portrait img is always present & loaded
      const heroImg = curHome.querySelector('.v3HeroImg');
      if (!heroImg || !heroImg.getAttribute('src')) {
        const a = curHome.querySelector('.v3Hero'), b = n.querySelector('.v3Hero');
        if (a && b) a.replaceWith(b);
      }
    }
    const mountedHome = root.querySelector('#v3Home');
    if (mountedHome) mountedHome.dataset.heroId = nextHeroId;
    document.body.classList.add('v3-home-on');
    window.V3Shop?.applyCosmeticsToDocument?.();
    root.classList.add('pick-host');
    if (!root.querySelector('main.pick')) { const m = document.createElement('main'); m.className = 'pick v3PickMarker'; m.hidden = true; root.append(m); }
  }

  // Shown once after old heroes were exchanged (see retireOldHeroes in v3-roster.js).
  let swapTimer;
  // Rivals are drawn once a day so the home screen can show what is on the table tonight.
  let dealt = '';
  async function dealTable() {
    const m = me(), day = new Date().toDateString();
    if (!m?.starter || dealt === day || !isHomeEligible() || !m.owned?.length) return;
    dealt = day;
    await LocalEngine.dispatch({ op: 'wagerBoard' });
    if (isHomeEligible()) { S.me = structuredClone(LocalEngine.v3Store().me); render(); }
  }
  function swapNotice() {
    const list = me()?.heroSwapNew;
    if (!list?.length || view !== 'home') return;
    clearTimeout(swapTimer);
    swapTimer = setTimeout(async () => {
      if (!isHomeEligible() || view !== 'home') return;
      if (document.querySelector('dialog[open],#opening,.v3StoryPlayer')) return swapNotice();
      const rows = list.map(([from, to]) => {
        const h = window.V3Heroes?.getById?.(to);
        return '<button type="button" class="cdShard cdSwap" data-v3shard="' + to + '" style="--tc:' + (window.V3Heroes?.RARITY_COLOR?.[h?.rarity] || '#b58aff') + '"><img src="bust-' + to + '.webp" alt=""><b>' + esc(heroName(to)) + '</b><small>' + esc(isEn() ? 'was ' + heroName(from) : '原本是 ' + heroName(from)) + '</small></button>';
      }).join('');
      showPanel(isEn() ? 'Heroes exchanged' : '角色換新', '<p class="v3Note">' + (isEn() ? 'Old-style heroes have left. Each became a hero of the same rarity, with levels, stars and shards kept.' : '舊版角色已退場，換成同稀有度的新角色。等級、星數和碎片都保留。') + '</p><div class="cdShards">' + rows + '</div>', '<button type="button" class="v3Gold cdWide" data-v3hclose>' + (isEn() ? 'OK' : '知道了') + '</button>', 'mail');
      await V3.mutate((m) => { delete m.heroSwapNew; });
    }, 700);
  }
  const _render = render;
  render = function () { const r = _render.apply(this, arguments); try { mount(); swapNotice(); if (view === 'home') dealTable(); } catch (e) { console.error('v3 home', e); } return r; };
  const _sync = syncHeaderUi;
  syncHeaderUi = function () { const r = _sync.apply(this, arguments); try { if (document.body.classList.contains('v3-home-on')) refreshTop(); } catch (_) {} return r; };
  function refreshTop() {
    const h = root.querySelector('#v3Home'); if (!h) return;
    const tmp = document.createElement('template'); tmp.innerHTML = homeHtml();
    const n = tmp.content.firstElementChild;
    const a = h.querySelector('.v3Top'), b = n.querySelector('.v3Top'); if (a && b && !a.isEqualNode(b)) a.replaceWith(b);
    for (const side of ['.v3Left', '.v3Right']) { const x = h.querySelector(side), y = n.querySelector(side); if (x && y && !x.isEqualNode(y)) x.replaceWith(y); }
  }
  I.onChange(() => { if (typeof S !== 'undefined' && S) { try { render(); } catch (_) {} } homeDlg && homeDlg.open && repaintDlg(); });

  // ---------- modal ----------
  let homeDlg = null, dlgRender = null;
  function ensureDlg() {
    if (homeDlg) return homeDlg;
    homeDlg = document.createElement('dialog'); homeDlg.id = 'v3HomeDlg'; homeDlg.className = 'v3Dlg';
    homeDlg.addEventListener('click', (e) => { if (e.target === homeDlg) homeDlg.close(); });
    homeDlg.addEventListener('close', () => { dlgRender = null; refreshTop(); });
    document.body.append(homeDlg);
    return homeDlg;
  }
  // Each panel has its own scene, hero and accent colour.
  const SCENES = {
    checkin: ['moon-court.webp', 97, '#ffb45e', '50% 30%'], mail: ['story-woods.webp', 18, '#5fe0a8', '50% 60%'],
    achievements: ['moon-court.webp', 87, '#ffd36a', '40% 30%'], events: ['eclipse.webp', 9, '#ff7fae', '50% 34%'],
    bag: ['story-woods.webp', 64, '#62c8ff', '20% 70%'], arena: ['arena.webp', 95, '#ff6b5e', '50% 40%'],
    boss: ['arena.webp', 93, '#ff5470', '60% 40%'], dungeon: ['eclipse.webp', 78, '#9a7bff', '50% 20%'],
    menu: ['eclipse.webp', null, '#b99bff', '50% 36%'],
  };
  const ico = (n, cls = 'cdIco') => '<img class="' + cls + '" src="ui/' + n + '.svg?v=1" alt="" draggable="false">';
  // Reward chips with drawn icons, so they look the same on every phone.
  const rewardHtml = (r) => '<span class="cdRewards">' + (r.stars ? '<span>' + ico('gem') + r.stars + '</span>' : '') + (r.gold ? '<span>' + ico('coin') + r.gold.toLocaleString() + '</span>' : '') + '</span>';
  function showPanel(title, body, foot, scene = 'menu', sub = '') {
    const d = ensureDlg(), [bg, hero, ac, pos] = SCENES[scene] || SCENES.menu, who = hero ?? mainHero();
    const footHtml = foot ? '<footer class="v3PFoot">' + foot + '</footer>' : '';
    const old = d.querySelector('.v3PBody'), keep = d.open && d.dataset.scene === scene ? old?.scrollTop : 0;
    d.dataset.scene = scene;
    d.innerHTML = '<div class="v3Panel cdPanel" role="document" tabindex="-1" autofocus style="--ac:' + ac + '"><header class="v3PHead cdHead" style="--scene:url(' + bg + ');--pos:' + pos + '">' +
      (FULL.has(who) ? '<img class="cdHeadHero" src="bust-' + who + '.webp" alt="" draggable="false">' : '') +
      '<div class="cdHeadText"><h2>' + title.replace(/^[^\p{L}\p{N}<&]+/u, '') + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div><button type="button" class="v3X" data-v3hclose aria-label="' + esc(t('close')) + '">✕</button></header><div class="v3PBody">' + body + '</div>' + footHtml + '</div>';
    if (!d.open) d.showModal();
    if (keep) d.querySelector('.v3PBody').scrollTop = keep;
  }
  function repaintDlg() { if (dlgRender) dlgRender(); }
  function panel(fn) { dlgRender = fn; fn(); }
  const legacyClick = (a) => { homeDlg?.close(); if (typeof handle === 'function') handle(...String(a).split(':')); };

  function achievementsPanel() {
    panel(() => {
      const m = me();
      const rows = ACH.map((a) => {
        const s = achState(a, m);
        return '<div class="v3Item ' + (s.claimed ? 'claimed' : s.done ? 'ready' : '') + '">' + ico('trophy', 'cdPic') + '<div class="v3ItemMain"><b>' + esc(t('ach_' + a.id)) + '</b>' + rewardHtml(a) + '<small>' + t('progress') + ' ' + s.p + ' / ' + a.target + '</small><div class="v3Bar"><span style="width:' + Math.round(s.p / a.target * 100) + '%"></span></div></div>' +
          (s.claimed ? '<span class="v3Tag">' + t('claimed') + '</span>' : s.done ? '<button type="button" class="v3Gold" data-v3ach="' + a.id + '">' + t('claim') + '</button>' : '<span class="v3Tag dim">' + t('locked') + '</span>') + '</div>';
      }).join('');
      showPanel('🏆 ' + t('achievements'), '<div class="v3List">' + rows + '</div>', '', 'achievements', ACH.filter((a) => achState(a, m).claimed).length + ' / ' + ACH.length);
    });
  }
  function mailPanel() {
    panel(() => {
      const m = me();
      const rows = (m.mail || []).map((x) => '<div class="v3Item ' + (x.claimed ? 'claimed' : 'ready') + '">' + ico('letter', 'cdPic') + '<div class="v3ItemMain"><b>' + esc(t(x.kind === 'fxRefund' ? 'fxRefundMail' : 'welcomeMail')) + '</b><small>' + esc(t(x.kind === 'fxRefund' ? 'fxRefundBody' : 'welcomeMailBody')) + '</small>' + rewardHtml(x.rewards || {}) + '</div>' + (x.claimed ? '<span class="v3Tag">' + t('claimed') + '</span>' : '<button type="button" class="v3Gold" data-v3mail="' + esc(x.id) + '">' + t('claim') + '</button>') + '</div>').join('');
      showPanel('✉️ ' + t('mail'), '<div class="v3List">' + rows + '</div>', '', 'mail');
    });
  }
  function checkinPanel() {
    panel(() => {
      const m = me(), c = m.checkin || { day: 0, lastClaim: null };
      const can = c.lastClaim !== today();
      const nextIdx = (c.day || 0) % 7;
      const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mo = new Date().getMonth();
      const monthLabel = isEn() ? EN_MONTHS[mo] : (mo + 1) + '月';
      const doneCount = !can && nextIdx === 0 && c.lastClaim ? 7 : nextIdx;
      const pics = ['coin', 'gem', 'coin', 'gem', 'coins', 'gems', 'chest'];
      const cells = CHECKIN.map((r, i) => {
        const got = i < doneCount, now = can && i === nextIdx;
        return '<div class="v3Day k' + (r.stars ? 'gem' : 'gold') + (got ? ' got' : '') + (now ? ' today' : '') + (i === 6 ? ' grand' : '') + '"><small>' + (now ? (isEn() ? 'Today' : '今天') : t('day', { n: i + 1 })) + '</small>' + ico(pics[i], 'cdDayPic') +
          '<b>' + (i === 6 ? rewardHtml(r) : (r.stars || r.gold)) + '</b>' + (got ? '<i class="cdStamp" role="img" aria-label="' + t('claimed') + '">✓</i>' : '') + '</div>';
      }).join('');
      const track = '<div class="cdTrack" role="img" aria-label="' + doneCount + ' / 7"><i style="width:' + (doneCount / 7 * 100) + '%"></i></div>';
      showPanel('✦ ' + t('checkin') + ' · ' + monthLabel, track + '<div class="v3Days">' + cells + '</div>' + (can ? '' : '<p class="cdDone">' + t('checkinDone') + '</p>'), can ? '<button type="button" class="v3Gold cdWide" data-v3checkin>' + t('checkinToday') + '</button>' : '', 'checkin', isEn() ? doneCount + ' of 7 days' : '已簽到 ' + doneCount + ' / 7 天');
    });
  }
  function eventsPanel() {
    panel(() => {
      const m = me();
      const launch = '<div class="v3Item ' + (m.events?.launchClaimed ? 'claimed' : 'ready') + '">' + ico('chest', 'cdPic') + '<div class="v3ItemMain"><b>' + esc(t('launchEvent')) + '</b><small>' + esc(t('launchEventBody')) + '</small></div>' + (m.events?.launchClaimed ? '<span class="v3Tag">' + t('claimed') + '</span>' : '<button type="button" class="v3Gold" data-v3event="launch">' + t('claim') + '</button>') + '</div>';
      const daily = '<div class="v3Item' + (m.claimed ? ' claimed' : m.daily ? ' ready' : '') + '">' + ico('gems', 'cdPic') + '<div class="v3ItemMain"><b>' + esc(t('dailyLogin')) + '</b>' + rewardHtml({ stars: StarGain.dailyBattle }) + '</div>' + (m.claimed ? '<span class="v3Tag">' + t('claimed') + '</span>' : m.daily ? '<button type="button" class="v3Gold" data-v3legacy="claim">' + t('claim') + '</button>' : '<span class="v3Tag dim">' + esc(legacyT('先完成一場對戰', 'Play 1 battle first')) + '</span>') + '</div>';
      showPanel('🎉 ' + t('events'), '<div class="v3List">' + launch + daily + '</div>', '', 'events');
    });
  }
  let teamDraft = null;
  function teamPanel() {
    panel(() => {
      const m = me();
      if (!teamDraft) teamDraft = (m.v3Team || []).filter((id) => m.owned?.includes(id)).slice(0, 3);
      if (!teamDraft.length && m.owned?.length) teamDraft = [mainHero()];
      const slots = [0, 1, 2].map((i) => '<div class="v3Slot ' + (i === 0 ? 'leader' : '') + '">' + (teamDraft[i] != null ? pic(teamDraft[i]) + '<small>' + esc(heroName(teamDraft[i])) + '</small>' : '<span class="v3Empty">' + t('empty') + '</span>') + (i === 0 ? '<em>' + t('leader') + '</em>' : '') + '</div>').join('');
      const list = (m.owned || []).map((id) => '<button type="button" class="v3Pick ' + (teamDraft.includes(id) ? 'in' : '') + '" data-v3team="' + id + '" aria-pressed="' + teamDraft.includes(id) + '">' + pic(id) + '<small>' + esc(heroName(id)) + '</small>' + (teamDraft.includes(id) ? '<i>' + (teamDraft.indexOf(id) + 1) + '</i>' : '') + '</button>').join('');
      showPanel('🛡️ ' + t('teamTitle'), '<div class="v3Slots">' + slots + '</div><p class="v3Note">' + t('teamHint') + '</p><div class="v3Grid">' + list + '</div>', '<button type="button" class="v3Gold" data-v3teamsave>' + t('save') + '</button>');
    });
  }
  function weaponsPanel() {
    panel(() => {
      const m = me(), ws = m.v3Weapons || [];
      const body = ws.length ? '<div class="v3List">' + ws.map((w) => '<div class="v3Item"><div class="v3ItemMain"><b>' + esc(w.name || w.id) + '</b><small>' + esc(w.rarity || '') + '</small></div></div>').join('') + '</div>'
        : '<p>' + t('weaponsEmpty') + '</p>';
      showPanel('🗡️ ' + t('weaponsTitle'), body, '<button type="button" data-v3legacy="equip">⚙ ' + t('openLegacyGear') + '</button>');
    });
  }
  function bagPanel() {
    panel(() => {
      const m = me(), c = m.currencies || {};
      const HIDDEN_MAT_KEYS = new Set(['starterWeaponsGranted', 'migrated', 'version', 'v3Init']);
      const mats = Object.entries(m.materials || {}).filter(([k, v]) => !HIDDEN_MAT_KEYS.has(k) && !k.endsWith('Granted') && Number(v) > 0);
      const tile = (pic, name, v, ac) => '<div class="cdTile" style="--tc:' + ac + '">' + ico(pic, 'cdTilePic') + '<b>' + (typeof v === 'number' ? v.toLocaleString() : v) + '</b><small>' + esc(name) + '</small></div>';
      const H = window.V3Heroes;
      const shard = ([k, v]) => {
        const id = Number(k.slice(6)), h = H?.getById?.(id), star = H ? H.getProg(id, m).star : 1, need = H?.starNeed?.(star) || 0, ready = need && v >= need;
        return '<button type="button" class="cdShard' + (ready ? ' ready' : '') + '" data-v3shard="' + id + '" style="--tc:' + (H?.RARITY_COLOR?.[h?.rarity] || '#b58aff') + '"><img src="' + V3Heroes.getBustUrl(id) + '" alt="" loading="lazy"><b>' + esc(heroName(id)) + '</b><span class="cdShardBar"><i style="width:' + (need ? Math.min(100, v / need * 100) : 100) + '%"></i><em>' + (need ? v + ' / ' + need : v) + '</em></span>' + (ready ? '<u>' + (isEn() ? 'Star up!' : '可升星') + '</u>' : '') + '</button>';
      };
      const shards = mats.filter(([k]) => k.startsWith('shard_')).sort((a, b) => b[1] - a[1]), rest = mats.filter(([k]) => !k.startsWith('shard_'));
      const MAT = { weaponOre: ['ore', '#8fb4e8'], weaponCore: ['core', '#c07bff'] };
      showPanel('🎒 ' + t('bagTitle'), '<div class="cdTiles">' + tile('coins', t('gold'), m.coins || 0, '#f6bf45') + tile('gems', t('stars'), m.stars || 0, '#6fd0ff') + (c.paidDiamonds ? tile('diamond', t('diamonds'), c.paidDiamonds, '#c07bff') : '') + tile('heroticket', t('heroTickets'), c.heroTickets || 0, '#8a4bff') + tile('weaponticket', t('weaponTickets'), c.weaponTickets || 0, '#ff6a5a') + tile('moon', t('stamina'), stamina().cur + '/' + stamina().max, '#ffd36a') +
        rest.map(([k, v]) => tile(MAT[k]?.[0] || 'ore', t(k), Number(v), MAT[k]?.[1] || '#8fb4e8')).join('') + '</div>' +
        '<h3>' + t('heroShards') + '</h3>' + (shards.length ? '<div class="cdShards">' + shards.map(shard).join('') + '</div>' : '<p class="v3Note">' + (isEn() ? 'Summon a hero you already have to earn shards.' : '抽到重複的角色，就會得到該角色的碎片。') + '</p>') + '<p class="v3Note">' + (c.paidDiamonds ? t('freePaidNote') : '') + '</p>', '', 'bag');
    });
  }
  function shopPanel() {
    panel(() => {
      showPanel('🛒 ' + t('shopTitle'), '<p class="v3Note warn">✨ ' + t('shopTestNote') + '</p><h3>' + t('shopFreeTitle') + '</h3><div class="v3BtnCol"><button type="button" data-v3legacy="stamina">🌙 ' + t('shopBuyStamina') + '</button><button type="button" data-v3legacy="vault">💎 ' + t('goSummon') + '</button></div><p class="v3Note">' + t('shopPaidSoon') + '</p>');
    });
  }
  function codexPanel() {
    panel(() => {
      const m = me(); const all = [...Duel.roster];
      const owned = all.filter((id) => m.owned?.includes(id)).length;
      const grid = all.map((id) => { const has = m.owned?.includes(id); return '<button type="button" class="v3Pick codex ' + (has ? '' : 'locked') + '" ' + (has && FULL.has(id) ? 'data-v3codex="' + id + '"' : 'disabled') + ' aria-label="' + esc(heroName(id)) + '">' + (FULL.has(id) ? '<img loading="eager" decoding="async" src="full-' + id + '.webp" alt="">' : pic(id)) + '<small>' + esc(has ? heroName(id) : '？？？') + '</small></button>'; }).join('');
      const petIds = Object.keys(m.pets || {}).map(Number);
      showPanel('📚 ' + t('codexTitle'), '<p class="v3Note">' + t('codexOwned', { a: owned, b: all.length }) + ' · ' + t('codexHint') + '</p><div class="v3Grid codexGrid">' + grid + '</div><h3>' + t('petsTitle') + ' ' + petIds.length + '</h3><div class="v3Grid">' + petIds.map((p) => '<div class="v3Pick">' + (typeof petArt === 'function' ? petArt(p, m.pets[p]) : '') + '<small>' + esc(window.I18n ? I18n.petName(p, pets[p]?.[0]) : pets[p]?.[0]) + '</small></div>').join('') + '</div>');
    });
  }
  function menuDrawer() {
    panel(() => {
      const b = badges(), st = stamina(), en = isEn();
      const row = (act, ic, label, opts = {}) => {
        const locked = !!opts.locked;
        return '<button type="button" class="v3MenuRow' + (locked ? ' locked' : '') + '" ' +
          (locked ? 'data-v3locked="' + esc(opts.lockMsg || '') + '"' : 'data-v3h="' + act + '"') + '>' +
          '<span class="v3MrIco">' + ic + '</span>' +
          '<span class="v3MrText"><b>' + esc(label) + '</b>' + (opts.sub ? '<small>' + esc(opts.sub) + '</small>' : '') + '</span>' +
          (locked ? '<span class="v3Tag dim">🔒</span>' : (opts.dot ? '<i class="v3Dot inline"></i>' : '<span class="v3MrArr">›</span>')) +
        '</button>';
      };
      const m = me();
      const firstTopupDone = !!m.shop?.firstTopupClaimed;
      const arenaOk = V3.isModeUnlocked('arena');
      const bossOk = V3.isModeUnlocked('boss');
      const dungOk = V3.isModeUnlocked('dungeon');
      const body =
        '<div class="v3MenuSec"><h4>' + esc(en ? 'Daily & Rewards' : '每日與獎勵') + '</h4>' +
          (!firstTopupDone && new URLSearchParams(location.search).get('shop') === 'preview' ? row('starterOffer', MENU_SVG.offer, en ? 'Newcomer pack (preview)' : '新手禮包（預覽）', { sub: en ? 'SSR Hero + Weapon Pack' : 'SSR 英雄＋專屬武器禮包' }) : '') +
          row('checkin', MENU_SVG.checkin, t('checkin'), { dot: b.checkin }) +
          row('mail', MENU_SVG.mail, t('mail'), { dot: b.mail }) +
          row('quests', MENU_SVG.quests, t('dailyQuests'), { dot: b.quests }) +
          row('achievements', MENU_SVG.achievements, t('achievements'), { dot: b.ach }) +
          row('events', MENU_SVG.events, t('events'), { dot: b.events }) +
        '</div>' +
        '<div class="v3MenuSec"><h4>' + esc(en ? 'Modes & Story' : '玩法與劇情') + '</h4>' +
          row('wager', MENU_SVG.wager, en ? 'Relic Duel' : '遺物對決', { sub: en ? 'Beat rivals to earn their relics' : '打贏對手，拿走他守的遺物' }) +
          row('weekly', MENU_SVG.boss, en ? 'Weekly Boss' : '每週首領', { locked: !bossOk, lockMsg: V3.modeUnlockLabel('boss', en), sub: bossOk ? (en ? 'A new boss and rule every Monday' : '每週一換首領和規則，掉星鑄核心') : V3.modeUnlockLabel('boss', en), dot: window.Weekly?.waiting() }) +
          row('story', MENU_SVG.story, t('mainStory')) +
          row('hunt', MENU_SVG.hunt, t('hunt')) +
          row('arena', MENU_SVG.arena, t('arena'), { locked: !arenaOk, lockMsg: V3.modeUnlockLabel('arena', en), sub: arenaOk ? '' : V3.modeUnlockLabel('arena', en) }) +
          row('boss', MENU_SVG.boss, t('worldBoss'), { locked: !bossOk, lockMsg: V3.modeUnlockLabel('boss', en), sub: bossOk ? '' : V3.modeUnlockLabel('boss', en) }) +
          row('dungeon', MENU_SVG.dungeon, t('dungeon'), { locked: !dungOk, lockMsg: V3.modeUnlockLabel('dungeon', en), sub: dungOk ? '' : V3.modeUnlockLabel('dungeon', en) }) +
        '</div>' +
        '<div class="v3MenuSec"><h4>' + esc(en ? 'Roster & Gear' : '隊伍與收藏') + '</h4>' +
          row('team', MENU_SVG.team, t('team')) +
          row('weapons', MENU_SVG.weapons, t('weapons')) +
          row('pets', MENU_SVG.pets, en ? 'Pets' : '寵物', { sub: en ? 'Bring one into battle' : '挑一隻一起上場', dot: window.V3Pets?.waiting }) +
          row('bag', MENU_SVG.bag, t('bag')) +
          row('codex', MENU_SVG.codex, t('codex')) +
          row('fullart', MENU_SVG.fullart, t('fullArt')) +
        '</div>' +
        '<div class="v3MenuSec"><h4>' + esc(en ? 'System' : '系統') + '</h4>' +
          row('stamina', MENU_SVG.stamina, t('stamina') + ' (' + st.cur + '/' + st.max + ')') +
          (window.Tour ? row('tour', MENU_SVG.story, en ? 'Tutorial' : '新手教學', { sub: Tour.progress() }) : '') +
          row('settings', MENU_SVG.settings, t('settings')) +
        '</div>';
      showPanel(esc(en ? 'Menu' : '功能選單'), '<div class="v3MenuDrawer">' + body + '</div>');
    });
  }
  function lockedModePanel(title, modeKey) {
    const en = isEn();
    const msg = V3.modeUnlockLabel(modeKey, en);
    panel(() => {
      showPanel(title, '<div class="v3LockBox"><div class="v3LockIco">🔒</div><b>' + esc(msg) + '</b><p class="v3Note">' + esc(en ? 'Progress through Main Story stages to unlock new game modes!' : '推進主線關卡即可解鎖更多玩法！') + '</p><button type="button" class="v3Gold" data-v3h="hunt">⚔️ ' + esc(en ? 'Go to Main Story' : '前往主線關卡') + '</button></div>', '', modeKey);
    });
  }
  function arenaPanel() {
    if (!V3.isModeUnlocked('arena')) { lockedModePanel('🏟️ ' + t('arenaTitle'), 'arena'); return; }
    panel(() => {
      showPanel('🏟️ ' + t('arenaTitle'), '<p class="v3Note">' + t('arenaHint') + '</p><div class="cdModes"><button type="button" data-v3arena="bot" style="--scene:url(arena.webp)"><img src="bust-95.webp" alt=""><b>' + t('arenaBot') + '</b></button><button type="button" data-v3arena="local" style="--scene:url(moon-court.webp)"><img src="bust-69.webp" alt=""><img class="r" src="bust-87.webp" alt=""><b>' + t('arenaLocal') + '</b></button></div>', '', 'arena');
    });
  }
  function bossPanel() {
    if (!V3.isModeUnlocked('boss')) { lockedModePanel('🐲 ' + t('worldBoss'), 'boss'); return; }
    panel(() => {
      const m = me(), open = m.journey?.open || 0;
      const rows = [4, 9, 14, 19, 24, 29].map((idx, ch) => {
        const s = Duel.stages[idx], unlocked = idx <= open, cleared = !!m.journey?.score?.[idx];
        return '<div class="v3Item ' + (cleared ? 'claimed' : '') + '"><div class="v3ItemMain"><b>' + t('chapterN', { n: ch + 1 }) + ' · ' + esc(window.I18n ? I18n.stageName(idx, s.name) : s.name) + '</b><small>Lv.' + s.lv + (cleared ? ' · ' + t('cleared') : '') + '</small></div>' + (unlocked ? '<button type="button" class="v3Gold" data-v3legacy="mission:' + idx + '">⚔️ ' + t('worldBoss') + '</button>' : '<span class="v3Tag dim">🔒 ' + t('bossLocked') + '</span>') + '</div>';
      }).join('');
      showPanel('🐲 ' + t('bossTitle'), '<p class="v3Note">' + t('bossHint') + '</p><div class="v3List">' + rows + '</div>', '', 'boss');
    });
  }
  function dungeonPanel() {
    if (!V3.isModeUnlocked('dungeon')) { lockedModePanel('🗝️ ' + t('dungeon'), 'dungeon'); return; }
    panel(() => {
      showPanel('🗝️ ' + t('dungeonTitle'), '<p>' + t('dungeonHint') + '</p><div class="v3BtnCol"><button type="button" class="v3Gold" data-v3legacy="classic">🗝️ ' + t('classicHunt') + ' ' + (me().firstClears?.length || 0) + '/5</button></div>', '', 'dungeon');
    });
  }
  function openStoryArchive() {
    if (window.V3StoryPlayer) { window.V3StoryPlayer.openArchive(); return; }
    panel(() => {
      const m = me();
      const rows = [0, 1, 2, 3, 4, 5].map((ch) => {
        const id = ch * 5;
        const canStart = !!window.StoryPlayer?.has?.(id, 'before');
        const won = !!m.journey?.score?.[ch * 5 + 4];
        const canEnd = won && !!window.StoryPlayer?.has?.(ch * 5 + 4, 'after');
        return '<div class="v3Item"><div class="v3ItemMain"><b>' + t('chapterN', { n: ch + 1 }) + ' · ' + esc(window.I18n ? I18n.areaName(ch, Duel.stages[id]?.area) : Duel.stages[id]?.area) + '</b></div>' +
          (canStart ? '<button type="button" data-v3legacy="prologue:' + id + '">' + esc(legacyT('出發前', 'Prologue')) + '</button>' : '') +
          (canEnd ? '<button type="button" data-v3legacy="epilogue:' + (ch * 5 + 4) + '">' + esc(legacyT('勝利後', 'Epilogue')) + '</button>' : '<span class="v3Tag dim">🔒</span>') + '</div>';
      }).join('');
      showPanel('📖 ' + t('storyArchive'), '<div class="v3List">' + rows + '</div>', '<button type="button" data-v3legacy="journal">📔 ' + esc(legacyT('王都手記', 'Lore')) + '</button>');
    });
  }
  function profilePanel() {
    panel(() => {
      const m = me();
      showPanel('👤 ' + esc(m.player?.name || t('playerDefault')), '<p>' + t('lv') + ' ' + playerLevel() + ' · ' + t('power') + ' ' + power().toLocaleString() + '</p><label class="v3Row"><span>' + t('rename') + '</span><input class="v3NameInput" maxlength="16" value="' + esc(m.player?.name || '') + '" placeholder="' + esc(t('playerDefault')) + '"></label>', '<button type="button" class="v3Gold" data-v3rename>' + t('save') + '</button>');
    });
  }

  function toast(msg) { try { notify(msg); } catch (_) {} }
  document.addEventListener('click', async (e) => {
    const x = e.target.closest?.('[data-v3hclose],[data-v3locked],[data-v3h],[data-v3ach],[data-v3mail],[data-v3checkin],[data-v3event],[data-v3shard],[data-v3legacy],[data-v3team],[data-v3teamsave],[data-v3codex],[data-v3arena],[data-v3rename]');
    if (!x) return;
    const ds = x.dataset;
    if ('v3hclose' in ds) { homeDlg?.close(); return; }
    if (ds.v3locked) { toast('🔒 ' + ds.v3locked); return; }
    if (ds.v3legacy) { legacyClick(ds.v3legacy); return; }
    if (ds.v3ach) { const a = ACH.find((z) => z.id === ds.v3ach); await V3.mutate((m) => { const s = achState(a, m); if (s.done && !m.achievements?.[a.id]?.claimed) { grant(m, a); m.achievements[a.id] = { claimed: true, at: Date.now() }; } }); repaintDlg(); refreshTop(); return; }
    if (ds.v3mail) { await V3.mutate((m) => { const it = (m.mail || []).find((z) => z.id === ds.v3mail); if (it && !it.claimed) { grant(m, it.rewards || {}); it.claimed = true; } }); repaintDlg(); refreshTop(); return; }
    if ('v3checkin' in ds) { await V3.mutate((m) => { const c = m.checkin; if (c.lastClaim !== today()) { grant(m, CHECKIN[(c.day || 0) % 7]); c.day = ((c.day || 0) + 1) % 7; c.total = (c.total || 0) + 1; c.lastClaim = today(); } }); repaintDlg(); refreshTop(); return; }
    if (ds.v3shard) { homeDlg?.close(); window.V3Heroes?.openHeroDetail(Number(ds.v3shard)); return; }
    if (ds.v3event) { await V3.mutate((m) => { if (!m.events.launchClaimed) { grant(m, { stars: 150, gold: 300 }); m.events.launchClaimed = true; } }); repaintDlg(); refreshTop(); return; }
    if (ds.v3team) { const id = Number(ds.v3team); if (teamDraft.includes(id)) teamDraft = teamDraft.filter((z) => z !== id); else if (teamDraft.length >= 3) { toast(t('teamFull')); return; } else teamDraft.push(id); repaintDlg(); return; }
    if ('v3teamsave' in ds) { const d = [...(teamDraft || [])]; await V3.mutate((m) => { m.v3Team = d; }); if (d.length && typeof sel !== 'undefined') { sel = d[0]; try { save('cd-hero', sel); } catch (_) {} } teamDraft = null; homeDlg.close(); render(); return; }
    if (ds.v3codex) { homeDlg.close(); window.HeroShowcase?.open(Number(ds.v3codex)); return; }
    if (ds.v3arena) { homeDlg.close(); mode = ds.v3arena; view = 'legacy'; render(); return; }
    if ('v3rename' in ds) { const v = (homeDlg.querySelector('.v3NameInput')?.value || '').trim().slice(0, 16); await V3.mutate((m) => { m.player.name = v; }); homeDlg.close(); refreshTop(); return; }
    const a = ds.v3h;
    if (!a) return;
    try { window.DuelFXControl?.play('tap'); } catch (_) {}
    switch (a) {
      case 'menu': menuDrawer(); break;
      case 'adventure': homeDlg?.close(); if (typeof handle === 'function') handle('stages'); break;
      case 'tour': homeDlg?.close(); window.Tour?.hub(); break;
      case 'wager': homeDlg?.close(); window.Wager?.open(); break;
      case 'pets': homeDlg?.close(); window.V3Pets?.open(); break;
      case 'weekly': homeDlg?.close(); window.Weekly?.open(); break;
      case 'sound': {
        const C = window.DuelFXControl; const a = C?.getAudio?.() || { sfx: true, music: true };
        const turnOn = !(a.sfx !== false || a.music !== false);
        C?.setAudio?.({ sfx: turnOn, music: turnOn });
        try { window.__moonAudio?.unlock?.(); } catch (_) {}
        refreshTop();
        break;
      }
      case 'starterOffer': homeDlg?.close(); if (window.V3Shop) window.V3Shop.open('featured'); else shopPanel(); break;
      case 'settings': homeDlg?.close(); window.V3Settings.open(); break;
      case 'stamina': homeDlg?.close(); window.Stamina?.openRefill(null); break;
      case 'quests': homeDlg?.close(); if (typeof handle === 'function') handle('quests'); break;
      case 'achievements': achievementsPanel(); break;
      case 'events': eventsPanel(); break;
      case 'mail': mailPanel(); break;
      case 'checkin': checkinPanel(); break;
      case 'story': homeDlg?.close(); if (window.V3StoryPlayer) window.V3StoryPlayer.openArchive(); else if (typeof handle === 'function') handle('stages'); break;
      case 'hunt': homeDlg?.close(); if (typeof handle === 'function') handle('stages'); break;
      case 'arena': arenaPanel(); break;
      case 'boss': bossPanel(); break;
      case 'dungeon': dungeonPanel(); break;
      case 'heroes': homeDlg?.close(); if (window.V3Heroes) window.V3Heroes.openRosterModal(); else { view = 'legacy'; render(); } break;
      case 'gohome': view = 'home'; render(); break;
      case 'team': homeDlg?.close(); if (window.V3Heroes) window.V3Heroes.openTeamModal(); else { teamDraft = null; teamPanel(); } break;
      case 'weapons': homeDlg?.close(); if (window.V3Weapons) window.V3Weapons.openWeaponsModal(); else weaponsPanel(); break;
      case 'bag': bagPanel(); break;
      case 'summon': homeDlg?.close(); if (window.V3Gacha) window.V3Gacha.open(); else if (typeof handle === 'function') handle('vault'); break;
      case 'shop': homeDlg?.close(); if (window.V3Shop) window.V3Shop.open(); else shopPanel(); break;
      case 'codex': homeDlg?.close(); if (window.V3Heroes) window.V3Heroes.openCodexModal('heroes'); else codexPanel(); break;
      case 'fullart': homeDlg?.close(); window.HeroShowcase?.open(mainHero()); break;
      case 'profile': profilePanel(); break;
    }
  });

  window.V3Home = { mount, toast, openStoryArchive, show: () => { view = 'home'; render(); }, legacy: () => { view = 'legacy'; render(); }, get view() { return view; }, power, mainHero };
  const _origMount = mount;
  mount = function () { _origMount(); try { if (typeof S !== 'undefined' && S && S.me && !S.room) window.V3StoryPlayer?.checkFirstTimeOpening?.(); } catch (_) {} };
  setTimeout(() => { try { if (typeof S !== 'undefined' && S) render(); } catch (_) {} }, 0);
})();

// Test gift for the owner: open the test site with ?gift=moon5000 and this save gets 5,000 Starstones, once. Remove before launch.
(function () {
  if (new URLSearchParams(location.search).get('gift') !== 'moon5000') return;
  const go = async (tries) => {
    const V = window.ClassDuelV3;
    if (!V?.me?.() || typeof S === 'undefined' || !S?.me) { if (tries) setTimeout(() => go(tries - 1), 300); return; }
    let given = false;
    await V.mutate((m) => { if (m.testGift5000) return; m.testGift5000 = Date.now(); m.stars = (Number(m.stars) || 0) + 5000; given = true; });
    const en = !!window.I18n?.isEn?.();
    const say = () => { if (document.getElementById('opening')) return setTimeout(say, 400); window.V3Home?.toast?.(given ? (en ? '+5,000 Starstones' : '收到 5,000 星石！') : (en ? 'Already received' : '這份禮物已經領過了')); };
    say();
  };
  go(40);
})();
