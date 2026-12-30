'use strict';
/* 寵物：收集、餵養、帶上戰場、召喚。戰鬥效果在 local-engine.js，羈絆在 rules.js。 */
window.V3Pets = (() => {
  const en = () => !!window.I18n?.isEn?.(), L = (z, e) => (en() ? e : z), P = Duel.pets;
  const ORDER = [4, 1, 0, 3, 2, 6, 7, 8]; // the poison frog has no art: it is only shown to saves that own it
  const RAR = { 1: 'R', 4: 'R', 0: 'SR', 3: 'SR', 2: 'SSR', 5: 'SSR', 6: 'SSR', 7: 'SSR', 8: 'SSR' };
  const FROM = { 4: ['打贏第一章首領，或寵物召喚', 'Beat the Chapter 1 boss, or summon'], 1: ['打贏第二章首領，或寵物召喚', 'Beat the Chapter 2 boss, or summon'], 0: ['打贏第三章首領，或寵物召喚', 'Beat the Chapter 3 boss, or summon'],
    3: ['打贏第四章首領，或寵物召喚', 'Beat the Chapter 4 boss, or summon'], 2: ['打贏第六章首領，或寵物召喚', 'Beat the Chapter 6 boss, or summon'], 6: ['寵物召喚 1 次就送', 'Yours after 1 pet summon'], 7: ['寵物召喚累積 3 次就送', 'Yours after 3 pet summons'], 8: ['每天打 3 場，集滿 3 枚努力章', 'Play 3 battles a day until you hold 3 stamps'], 5: ['舊版夥伴', 'From an older version'] };
  // Two lines: cool and cute. Stage 2 at Lv.3, stage 3 at Lv.5.
  const COOL = new Set([0, 3, 4, 7]), STAGE = { cool: [['幼獸', 'Cub'], ['戰獸', 'Beast'], ['霸王', 'Overlord']], cute: [['寶寶', 'Baby'], ['甜心', 'Sweetheart'], ['天使', 'Angel']] };
  const stageName = (i, st) => STAGE[COOL.has(i) ? 'cool' : 'cute'][st - 1][en() ? 1 : 0];
  const GROW = { 0: [['火焰威力 ×1.5', 'Fire ×1.5'], ['火焰威力 ×2', 'Fire ×2']], 1: [['開局護甲 ×1.5', 'Opening Armor ×1.5'], ['開局護甲 ×2', 'Opening Armor ×2']], 2: [['回復量 ×1.5', 'Healing ×1.5'], ['回復量 ×2', 'Healing ×2']],
    3: [['開局多一層護甲', 'Also opens with Armor'], ['閃避變成 2 次', 'Dodges 2 hits']], 4: [['第一輪能量 +1', '+1 Energy on turn 1'], ['開局多抽 2 張', 'Draws 2 more cards']], 6: [['減傷 ×2', 'Block ×2'], ['減傷 ×3', 'Block ×3']],
    7: [['雷擊威力 ×1.5', 'Bolt ×1.5'], ['雷擊威力 ×2', 'Bolt ×2']], 8: [['勝利星石 +35%', '+35% win Starstones'], ['勝利星石 +50%', '+50% win Starstones']] };
  const COST = { 1: 50, 10: 450 };
  const me = () => window.ClassDuelV3?.me?.() || S.me;
  const nm = (i) => pName(i), desc = (i) => (window.I18n ? I18n.petDesc(i, P[i][1]) : P[i][1]);
  const lvOf = (i, m = me()) => Number(m.pets?.[i]) || 0;
  const of = (cl, m = me()) => { const i = m.load?.[cl]?.pet; return i >= 0 && lvOf(i, m) ? i : -1; };
  const owned = (m = me()) => [...ORDER, 5].filter((i) => lvOf(i, m));
  const img = (i, lv = 1) => petArt(i, lv);
  const poolFull = () => [0, 1, 2, 3, 4].every((i) => lvOf(i) >= 5);
  const free = () => !(me().journey?.rolls > 0);
  let dlg = null, cl = 0, pick = -1;
  const hname = (c) => window.V3Heroes?.heroDisplayName?.(c) || Duel.C[c].n;
  const heroes = () => me().owned.filter((c) => Duel.C[c]?.v3);

  function paint(keep) {
    const m = me(), y = keep ? dlg.querySelector('.v3PBody')?.scrollTop : 0, hx = keep ? dlg.querySelector('.wHeroes')?.scrollLeft : 0, eq = of(cl, m), has = owned(m), list = [...ORDER, ...(lvOf(5, m) ? [5] : [])];
    const i = pick >= 0 ? pick : eq >= 0 ? eq : has[0] ?? 4, lv = lvOf(i, m), el = P[i][4], sync = el === Duel.C[cl].el, b = Duel.link(cl, i), food = m.journey?.food || 0;
    const mates = Duel.bonds.map((x, k) => ({ x, k })).filter(({ x }) => x[1] === i && Duel.C[x[0]]?.v3);
    dlg.innerHTML = '<div class="v3Panel cdStagePanel pPanel" role="document" tabindex="-1" autofocus><header class="v3PHead"><h2>' + L('寵物', 'Pets') + ' <small>' + has.length + ' / ' + list.length + '</small></h2><button type="button" class="v3X" data-pt="close" aria-label="' + L('關閉', 'Close') + '">✕</button></header><div class="v3PBody">' +
      '<div class="pGrid">' + list.map((k) => '<button type="button" class="pCard' + (k === i ? ' on' : '') + (lvOf(k, m) ? '' : ' none') + '" data-pt="pick" data-id="' + k + '" aria-pressed="' + (k === i) + '">' + img(k, lvOf(k, m) || 1) + '<i class="pRar r' + RAR[k] + '">' + RAR[k] + '</i><b>' + nm(k) + '</b><small>' + (lvOf(k, m) ? (k === 5 ? '' : stageName(k, petStage(lvOf(k, m))) + ' ') + 'Lv.' + lvOf(k, m) + (k === eq ? ' ✓' : '') : L('未取得', 'Not yet')) + '</small></button>').join('') + '</div>' +
      '<section class="pInfo"><h3>' + nm(i) + ' ' + TacticsUI.ico(window.Tactics.norm?.(el) || el) + (lv ? ' <em>Lv.' + lv + ' / 5</em>' : '') + '</h3><p class="pFx">' + desc(i) + '</p>' +
        (lv ? '<p class="wNote dim">' + (sync ? L('✧ 和' + hname(cl) + '同屬性，效果 ×1.5。', '✧ Same element as ' + hname(cl) + ': effect ×1.5.') : L('帶給同屬性的英雄，效果 ×1.5。', 'Effect ×1.5 on a hero of the same element.')) + (b >= 0 ? '<br>' + L('✧ 羈絆：', '✧ Bond: ') + (window.I18n ? I18n.bondDesc(b, Duel.bonds[b][3]) : Duel.bonds[b][3]) : '') + '</p>' : '<p class="wNote">' + L('怎麼拿：', 'How to get: ') + FROM[i][en() ? 1 : 0] + '</p>') +
        (mates.length ? '<p class="wNote dim">' + L('專屬羈絆：', 'Special bond with: ') + mates.map(({ x }) => hname(x[0])).join(L('、', ', ')) + '</p>' : '') +
        (GROW[i] ? '<div class="cdForms pForms">' + [1, 2, 3].map((st) => '<div class="' + (lv && petStage(lv) === st ? 'on' : '') + (lv && petStage(lv) >= st ? '' : ' lock') + '">' + img(i, [1, 3, 5][st - 1]) + '<b>' + stageName(i, st) + '</b><small>Lv.' + [1, 3, 5][st - 1] + (st > 1 ? '<br>' + GROW[i][st - 2][en() ? 1 : 0] : '') + '</small></div>').join('') + '</div>' : '') +
        (lv ? '<div class="pBtns">' + (lv < 5 ? '<button type="button" class="v3Btn" data-pt="feed"' + (food ? '' : ' disabled') + '>' + L('餵食升級', 'Feed') + '<small>' + L('寵物糧 ', 'Pet food ') + food + '</small></button>' : '<span class="v3Tag">' + L('滿級', 'Max') + '</span>') +
          '<button type="button" class="v3Gold" data-pt="use">' + (i === eq ? L('讓牠休息', 'Rest') : L('跟' + hname(cl) + '出戰', 'Go with ' + hname(cl))) + '</button></div>' + (lv < 5 && !food ? '<p class="wNote dim">' + L('每天打完 3 場會送寵物糧。抽到重複的寵物也會升級。', 'Play 3 battles a day for pet food. Duplicates also level a pet up.') + '</p>' : '') : '') + '</section>' +
      '<h3>' + L('要帶寵物的英雄', 'Which hero') + '</h3><div class="wHeroes">' + heroes().map((c) => '<button type="button" class="wHero' + (c === cl ? ' on' : '') + '" data-pt="hero" data-id="' + c + '" aria-pressed="' + (c === cl) + '">' + V3Heroes.bustHtml(c, 'wBust') + (of(c, m) >= 0 ? img(of(c, m), lvOf(of(c, m), m)) : '') + '<small>' + hname(c) + '</small></button>').join('') + '</div>' +
      '</div><footer class="v3PFoot wFoot"><small>' + (free() ? L('第一次召喚免費', 'Your first summon is free') : L('重複的寵物會直接升級', 'Duplicates level up')) + '</small><button type="button" class="v3Gold wGo" data-pt="summon">' + L('寵物召喚', 'Pet Summon') + '</button></footer></div>';
    if (keep) { dlg.querySelector('.v3PBody').scrollTop = y; const e = dlg.querySelector('.wHeroes'); if (e) e.scrollLeft = hx; }
  }
  function open(hero, pet = -1) {
    const own = heroes(); if (!own.length) { notify(L('先召喚一位英雄', 'Summon a hero first')); return; }
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'petDlg'; dlg.className = 'v3Dlg'; dlg.addEventListener('click', onClick); document.body.append(dlg); }
    cl = own.includes(Number(hero)) && hero != null ? Number(hero) : own.includes(sel) ? sel : own[0]; pick = pet; paint(); if (!dlg.open) dlg.showModal();
  }
  async function onClick(e) {
    if (e.target === dlg) { dlg.close(); return; }
    const b = e.target.closest('[data-pt]'); if (!b || b.disabled) return; const a = b.dataset.pt, id = Number(b.dataset.id), m = me(), eq = of(cl, m), cur = pick >= 0 ? pick : eq >= 0 ? eq : owned(m)[0] ?? 4;
    window.DuelFXControl?.play?.('tap');
    if (a === 'close') dlg.close();
    else if (a === 'pick') { pick = id; paint(true); }
    else if (a === 'hero') { cl = id; pick = -1; paint(true); }
    else if (a === 'feed') { pick = cur; const b0 = petStage(lvOf(cur)); const r = await LocalEngine.dispatch({ op: 'feed', pet: cur }); if (r.error) notify(r.error); else S.me = r.me; paint(true); if (petStage(lvOf(cur)) > b0) evolve(cur); }
    else if (a === 'use') { pick = cur; await act('petEquip', { cl, pet: cur === eq ? -1 : cur }); paint(true); }
    else if (a === 'summon') { dlg.close(); V3Gacha.open('pet'); }
  }
  function evolve(i) {
    if (i === 5) return; const st = petStage(lvOf(i)), el = document.createElement('dialog'); el.className = 'cdStarShow cdFormShow pEvo ' + (COOL.has(i) ? 'cool' : 'cute'); el.style.setProperty('--rc', COOL.has(i) ? '#8a5bff' : '#ff8fc4');
    el.innerHTML = '<div class="cdStarRays" aria-hidden="true"></div><span class="pBig">' + img(i, lvOf(i)) + '</span><h2>' + nm(i) + '・' + stageName(i, st) + '</h2><p>' + L('進化成功！', 'Evolved! ') + GROW[i][st - 2][en() ? 1 : 0] + '</p><button type="button" class="v3Gold">' + L('繼續', 'Continue') + '</button>';
    el.addEventListener('click', () => el.close()); el.addEventListener('close', () => el.remove()); document.body.append(el); el.showModal(); window.DuelFXControl?.clip?.('sum-hit-' + (st === 3 ? 'ur' : 'ssr'), { gain: 1.4 });
  }
  // The pet tab of the summon page.
  function summonHtml() {
    const m = me(), full = poolFull(), rolls = m.journey?.rolls || 0, gem = '<img class="cdIco" src="ui/gem.svg?v=1" alt=""> ';
    return '<div class="v3GachaHero pSummon"><div class="v3GachaTopMeta"><span>' + gem + L('星石', 'Starstones') + ' <b>' + (m.stars || 0).toLocaleString() + '</b></span><button type="button" class="v3MiniBtn" data-pets>🐾 ' + L('我的寵物 ', 'My pets ') + owned(m).length + '</button></div>' +
      '<div class="pStage">' + [2, 0, 3].map((i, k) => '<span class="pBig p' + k + '">' + img(i, 5) + '</span>').join('') + '<h3>' + L('寵物召喚', 'Pet Summon') + '</h3></div>' +
      '<ul class="pRates"><li><b>SSR 10%</b> ' + nm(2) + '</li><li><b>SR 30%</b> ' + nm(0) + L('、', ', ') + nm(3) + '</li><li><b>R 60%</b> ' + nm(1) + L('、', ', ') + nm(4) + '</li></ul>' +
      '<p class="v3Note">' + L('十連至少一隻 SSR。重複會升級，滿級後變成寵物糧。', 'A ten-pull has at least one SSR. Duplicates level up; at max they become pet food.') + (rolls < 3 ? '<br>' + L(rolls < 1 ? '第 1 次送霜狐，第 3 次送雷鼬。' : '累積 3 次送雷鼬（現在 ' + rolls + ' 次）。', rolls < 1 ? '1st summon also gives the Frost Fox, 3rd the Thunder Weasel.' : 'The Thunder Weasel joins at 3 summons (now ' + rolls + ').') : '') + '</p>' +
      (full ? '<p class="v3Note warn">' + L('召喚池的寵物都滿級了，不用再抽。', 'Every pet in this pool is at max level. No need to summon.') + '</p>' : '<div class="v3GachaActions"><button type="button" class="v3DarkPull v3PullBtn" data-ptpull="1"><b>' + L('召喚 1 次', 'Summon ×1') + '</b><small>' + (free() ? L('免費', 'Free') : gem + COST[1]) + '</small></button><button type="button" class="v3Gold v3PullBtn" data-ptpull="10"><b>' + L('召喚 10 次', 'Summon ×10') + '</b><small>' + gem + COST[10] + '</small></button></div>') + '</div>';
  }
  let busy = false;
  async function pull(n) {
    if (busy) return; busy = true;
    try {
      const r = await LocalEngine.dispatch({ op: 'petPull', count: n });
      if (r.error) { notify(r.error); return; }
      S.me = r.me; document.querySelector('#v3GachaDlg')?.close();
      V3Gacha.__show(r.out.map((o) => ({ kind: 'pet', itemId: o.id, petLv: o.lv, rarity: RAR[o.id], nameZh: P[o.id][0], nameEn: window.I18n?.petName ? I18n.petNames?.[o.id] || nm(o.id) : nm(o.id), isNew: o.isNew, petNote: o.gift ? L('贈送', 'Gift') : o.food ? L('寵物糧 +1', 'Pet food +1') : (o.lv === 3 || o.lv === 5 ? L('進化！ ', 'Evolved! ') : '') + 'Lv.' + o.lv })), () => V3Gacha.open('pet'));
    } finally { busy = false; }
  }
  document.addEventListener('click', (e) => {
    const p = e.target.closest?.('[data-ptpull]'); if (p) { pull(Number(p.dataset.ptpull)); return; }
    const b = e.target.closest?.('[data-pets]'); if (!b) return;
    const v = b.dataset.pets; document.querySelector('#v3GachaDlg[open]')?.close(); open(v === '' ? null : Number(v));
  });
  return { open, of, owned, lvOf, img, stageName, evolve, GROW, COOL, name: nm, desc, summonHtml, RAR, get waiting() { return owned().length > 0 && heroes().every((c) => of(c) < 0); } };
})();
