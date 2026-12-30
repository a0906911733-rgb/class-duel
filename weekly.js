'use strict';
/* 每週首領：一週一位首領、一條規則、六個難度。數值與獎勵都在這裡，戰鬥流程在 local-engine.js 的 WEEKLY BOSS 區塊。 */
window.Weekly = (() => {
  const TX = window.Tactics;
  const en = () => !!window.I18n?.isEn?.();
  const L = (z, e) => (en() ? e : z);
  // Six rules against five bosses: the pairing repeats only every 30 weeks.
  const RULES = [
    { id: 'react', sz: '元素反應 +40%', se: 'Reactions +40%', ico: '💥', zh: '共鳴週', en: 'Resonance', dz: '觸發元素反應的那一擊，傷害 +40%', de: 'Reaction hits deal +40%' },
    { id: 'first', sz: '每回合第一擊 +30%', se: 'First attack +30%', ico: '🗡️', zh: '先攻週', en: 'First Strike', dz: '每回合第一張攻擊牌，傷害 +30%', de: 'Your first attack each turn deals +30%' },
    { id: 'guard', sz: '每回合自動得護甲', se: 'Free Armor each turn', ico: '🛡️', zh: '鐵壁週', en: 'Iron Wall', dz: '每回合開始自動獲得護甲', de: 'Gain Armor at the start of each turn' },
    { id: 'chain', sz: '第三張是攻擊 +60%', se: 'Third-card attack +60%', ico: '⛓️', zh: '連擊週', en: 'Chain', dz: '每回合第三張牌如果是攻擊牌，傷害 +60%', de: 'If your third card each turn is an attack, +60%' },
    { id: 'wild', sz: '雙方攻擊 +25%', se: 'Both sides +25%', ico: '🔥', zh: '狂暴週', en: 'Frenzy', dz: '你和首領的攻擊都 +25%，速戰速決', de: 'You and the boss both deal +25%' },
    { id: 'flow', sz: '每 3 輪能量 +1', se: '+1 Energy / 3 turns', ico: '⚡', zh: '湧能週', en: 'Surge', dz: '第 3、6、9… 輪能量 +1', de: '+1 Energy every third turn' }
  ];
  const TIERS = [
    { lv: 8, ore: 10, core: 2, gold: 100, stars: 10 },
    { lv: 16, ore: 15, core: 2, gold: 150, stars: 10 },
    { lv: 26, ore: 20, core: 3, gold: 200, stars: 15, relic: 1 },
    { lv: 38, ore: 30, core: 4, gold: 300, stars: 20 },
    { lv: 50, ore: 40, core: 5, gold: 400, stars: 25, relic: 2 },
    { lv: 60, ore: 50, core: 6, gold: 500, stars: 40, hard: 1.12 }
  ];
  // The five chapter bosses, read as one curve: level, HP, hit, big hit.
  const CURVE = [[3, 85, 5, 8], [10, 230, 9, 15], [20, 306, 16, 26], [35, 539, 27, 44], [56, 754, 41, 68], [60, 830, 44, 73]];
  const at = (lv, c) => { let i = 1; while (i < CURVE.length - 1 && CURVE[i][0] < lv) i++; const a = CURVE[i - 1], b = CURVE[i]; return a[c] + (b[c] - a[c]) * Math.max(0, Math.min(1, (lv - a[0]) / (b[0] - a[0]))); };
  const DAY = 864e5;
  // A new boss every Monday 05:00 (UTC+8), the same moment as the weekly quests.
  const weekNo = (now = Date.now()) => Math.floor((now + 3 * 36e5 - 4 * DAY) / (7 * DAY));
  const endsAt = (w) => (w + 1) * 7 * DAY + 4 * DAY - 3 * 36e5;
  const info = (w = weekNo()) => ({ week: w, ch: ((w % 5) + 5) % 5, rule: RULES[((w % 6) + 6) % 6] });
  function stage(tier, w = weekNo()) {
    const { ch, rule } = info(w), base = Duel.stages[ch * 5 + 4], T = TIERS[tier], h = T.hard || 1, a = h * (rule.id === 'wild' ? 1.25 : 1);
    return { ...base, weekly: true, tier, lv: T.lv, rule: rule.id, curse: tier ? 2 : 1, moves: [...base.moves.slice(0, 3), Math.round(at(T.lv, 3) * a)],
      hp: Math.round(at(T.lv, 1) * h), attack: Math.round(at(T.lv, 2) * a * 2) / 2 };
  }
  const W = () => S?.me?.weekly;
  const fresh = (x = W()) => !!x && x.week === weekNo();
  const done = (i, x = W()) => fresh(x) && !!x.clear?.[i];
  const openTo = (x = W()) => Math.min(TIERS.length - 1, x?.top || 0); // highest tier that may be tried
  const unlocked = () => !!window.ClassDuelV3?.isModeUnlocked('boss');
  const waiting = () => unlocked() && !(fresh() && W().clear?.some(Boolean));
  const left = () => { const m = Math.max(1, Math.round((endsAt(weekNo()) - Date.now()) / 6e4)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return d ? L(d + ' 天 ' + h + ' 小時', d + 'd ' + h + 'h') : h ? L(h + ' 小時', h + 'h') : L(m + ' 分鐘', m + ' min'); };
  const bossName = (w) => sName({ ...Duel.stages[info(w).ch * 5 + 4] });
  const heroes = () => S.me.owned.filter((c) => Duel.C[c]?.v3);
  const hname = (cl) => window.V3Heroes?.heroDisplayName?.(cl) || Duel.C[cl]?.n;
  const RAR = [['普通', 'Common'], ['稀有', 'Rare'], ['史詩', 'Epic'], ['傳說', 'Legendary']];
  const img = (n) => '<img src="ui/' + n + '.svg?v=1" alt="">';
  const gains = (t) => '<div class="kGain"><span>' + img('core') + L('星鑄核心 ', 'Cores ') + t.core + '</span><span>' + img('ore') + L('鍛造礦石 ', 'Ore ') + t.ore + '</span><span>' + img('coin') + L('金幣 ', 'Gold ') + t.gold + '</span><span>' + img('gem') + L('星石 ', 'Starstones ') + t.stars + '</span>' +
    (t.relic ? '<span>🎁 ' + RAR[t.relic][en() ? 1 : 0] + L('遺物 1 件', ' relic') + '</span>' : '') + '</div>';
  let dlg = null, tier = 0, cl = -1;
  function paint(keep) {
    const y = keep ? dlg.querySelector('.v3PBody')?.scrollTop : 0, hx = keep ? dlg.querySelector('.wHeroes')?.scrollLeft : 0;
    const { ch, rule } = info(), s = stage(tier), x = W(), top = openTo(x), weak = TX.matchup(s.el).weak, lvNow = lvl(cl), gap = s.lv - lvNow, best = fresh(x) && x.best?.[tier];
    dlg.innerHTML = '<div class="v3Panel cdStagePanel kPanel" role="document" tabindex="-1" autofocus><header class="v3PHead"><h2>' + L('每週首領', 'Weekly Boss') + '</h2><button type="button" class="v3X" data-wk="close" aria-label="' + L('關閉', 'Close') + '">✕</button></header><div class="v3PBody">' +
      '<section class="kBoss"><div class="kPic">' + monsterPic(s) + '</div><div><small>' + L('還剩 ', 'Leaves in ') + left() + '</small><b>' + bossName() + '</b><span>' + TacticsUI.ico(s.el) + TacticsUI.nm(s.el) + (weak.length ? L('　怕 ', ' · weak to ') + weak.map((e) => TacticsUI.ico(e) + TacticsUI.nm(e)).join(' ') : '') + '</span></div></section>' +
      '<p class="kRule"><b>' + rule.ico + ' ' + L('本週規則：', 'This week: ') + (en() ? rule.en : rule.zh) + '</b><span>' + (en() ? rule.de : rule.dz) + '</span></p>' +
      '<h3>' + L('選難度', 'Difficulty') + '</h3><div class="kTiers">' + TIERS.map((t, i) => '<button type="button" data-wk="tier" data-id="' + i + '" class="' + (i === tier ? 'on ' : '') + (done(i) ? 'done' : '') + '" aria-pressed="' + (i === tier) + '"' + (i > top ? ' disabled' : '') + '><b>' + (i > top ? '🔒 ' : done(i) ? '✓ ' : '') + L('第 ' + (i + 1) + ' 階', 'Tier ' + (i + 1)) + '</b><small>Lv.' + t.lv + '</small></button>').join('') + '</div>' +
      '<p class="wNote dim">' + (top < TIERS.length - 1 ? L('打贏第 ' + (top + 1) + ' 階，就開放下一階，以後每週都能直接挑戰。', 'Beat Tier ' + (top + 1) + ' to open the next one for good.') : L('六階全部開放。', 'All six tiers are open.')) + '</p>' +
      '<h3>' + L('第 ' + (tier + 1) + ' 階獎勵', 'Tier ' + (tier + 1) + ' reward') + '</h3>' + gains(TIERS[tier]) + '<p class="wNote dim">' + (done(tier) ? L('這週已經領過，再打只刷新紀錄。', 'Already earned this week. Fight again to beat your record.') + (best ? L('最快 ' + best + ' 輪。', ' Best: ' + best + ' turns.') : '') : L('每階每週領一次。打贏高階，前面沒領的會一起給。', 'Once per tier each week. Beating a higher tier also pays any lower ones you skipped.')) + '</p>' +
      '<h3>' + L('派誰出戰', 'Your hero') + '</h3><div class="wHeroes">' + heroes().map((c) => '<button type="button" class="wHero' + (c === cl ? ' on' : '') + '" data-wk="hero" data-id="' + c + '" aria-pressed="' + (c === cl) + '">' + window.V3Heroes.bustHtml(c, 'wBust') + '<small>' + TacticsUI.ico(Duel.C[c].v3El) + hname(c) + '</small><small>Lv.' + lvl(c) + '</small></button>').join('') + '</div>' +
      (gap >= 3 ? '<p class="kWarn">' + L('建議 Lv.' + s.lv + '，' + hname(cl) + '現在 Lv.' + lvNow + '，會很吃力。', 'Lv.' + s.lv + ' advised. ' + hname(cl) + ' is Lv.' + lvNow + ', so this will be hard.') + '</p>' : '') +
      '</div><footer class="v3PFoot wFoot"><small>' + L('不花月光值，輸了可以一直重打', 'No Stamina. Retry as often as you like') + '</small><button type="button" class="v3Gold wGo" data-wk="go">' + L('開始挑戰', 'Fight') + '</button></footer></div>';
    if (keep) { dlg.querySelector('.v3PBody').scrollTop = y; const e = dlg.querySelector('.wHeroes'); if (e) e.scrollLeft = hx; }
  }
  async function open(want) {
    if (!S?.me?.owned?.length || !unlocked()) { notify(L('通關 1-5 後開放', 'Clear Stage 1-5 to unlock')); return; }
    await act('weeklyBoard');
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'weeklyDlg'; dlg.className = 'v3Dlg'; dlg.addEventListener('click', onClick); document.body.append(dlg); }
    const own = heroes(), top = openTo(); if (!own.includes(cl)) cl = [...own].sort((p, q) => V3Heroes.battleStats(q, S.me).hp - V3Heroes.battleStats(p, S.me).hp)[0];
    const next = TIERS.findIndex((_, i) => i <= top && !done(i) && (i === top || TIERS[i + 1].lv > lvl(cl) + 2));
    tier = Number.isInteger(want) ? Math.min(top, want) : next >= 0 ? next : top;
    paint(); if (!dlg.open) dlg.showModal();
  }
  async function onClick(e) {
    if (e.target === dlg) { dlg.close(); return; }
    const b = e.target.closest('[data-wk]'); if (!b || b.disabled) return;
    const a = b.dataset.wk, id = Number(b.dataset.id);
    window.DuelFXControl?.play?.('tap');
    if (a === 'close') dlg.close();
    else if (a === 'tier') { tier = id; paint(true); }
    else if (a === 'hero') { cl = id; paint(true); }
    else if (a === 'go') { const old = S.room?.id; await act('weeklyStart', { tier, cl }); if (S.room && S.room.id !== old) dlg.close(); else paint(true); }
  }
  // In battle: a short name for the header and a chip with this week's rule.
  const label = (s) => L('每週首領 ' + (s.tier + 1) + ' 階', 'Weekly T' + (s.tier + 1));
  const chip = (s) => { const r = RULES.find((q) => q.id === s.rule); return r ? '<strong class="kChip">' + r.ico + ' ' + (en() ? r.se : r.sz) + '</strong>' : ''; };
  function endHtml(r, s) {
    const a = r.reward || {}, g = r.game, w = g.won, c = g.p[0].cl, quit = g.reason === '主動認輸', B = (k, t, cls = '') => '<button type="button" class="' + cls + '" data-wk-end="' + k + '">' + t + '</button>';
    return '<div class="cover"><div class="pane center end questEnd"><div class="eyebrow">' + label(s) + ' · ' + L(g.t + ' 輪', 'Turn ' + g.t) + '</div><h1>' + (w ? L('討伐勝利', 'Victory!') : quit ? L('撤退', 'Retreated') : L('敗北', 'Defeat')) + '</h1><div class="winner">' + (w ? pic(c) : monsterPic(s)) + '</div>' +
      (w ? (a.paid?.length ? '<p>' + (a.paid.length > 1 ? L('一次領到 ' + a.paid.length + ' 階獎勵', a.paid.length + ' tiers paid at once') : L('本週第 ' + (s.tier + 1) + ' 階獎勵', 'Tier ' + (s.tier + 1) + ' reward')) + '</p>' + gains(a) + (a.relics || []).map((id) => '<p class="relicDrop">' + window.Wager.chip(id) + '</p>').join('') + (a.marks ? '<p>' + L('遺物背包滿了，改給月痕 +', 'Relic bag full: Moon Marks +') + a.marks + '</p>' : '') : '<p>' + L('這階的獎勵這週領過了。', 'This tier was already paid this week.') + '</p>') +
        (a.record ? '<p class="kBest">★ ' + L('本週最快：' + g.t + ' 輪', 'Best this week: ' + g.t + ' turns') + '</p>' : '') + (a.opened ? '<p class="kBest">' + L('第 ' + (a.opened + 1) + ' 階開放了！', 'Tier ' + (a.opened + 1) + ' is now open!') + '</p>' : '') : '<h3>' + sName(s) + '</h3><p>' + L('首領還剩 ', 'Boss health left: ') + Math.ceil(g.enemy.hp / g.enemy.max * 100) + '%</p>' + (quit ? '' : '<div class="fx-tip tactic">' + lossReason(s, g, c) + '</div>' + (lvl(c) < s.lv ? btn('lvup:' + c, L('去升級（現在 Lv.' + lvl(c) + '）', 'Level Up (now Lv.' + lvl(c) + ')')) : ''))) +
      (w && s.tier < openTo() ? B('next', L('挑戰第 ' + (s.tier + 2) + ' 階', 'Try Tier ' + (s.tier + 2)), 'gold') + btn('again', L('再打一次', 'Again')) : btn('again', w ? L('再打一次', 'Again') : L('再試一次', 'Try Again'), 'gold')) +
      B('table', L('換角色或難度', 'Change hero or tier')) + '<div class="two">' + btn('log', L('戰報', 'Log')) + btn('leave', L('回主畫面', 'Home')) + '</div></div></div>';
  }
  document.addEventListener('click', async (e) => { const b = e.target.closest?.('[data-wk-end]'); if (!b) return; const t = S.room?.stageData?.tier || 0; await act('leave'); open(b.dataset.wkEnd === 'next' ? t + 1 : t); });
  return { RULES, TIERS, weekNo, endsAt, info, stage, openTo, unlocked, waiting, left, bossName, label, chip, endHtml, open };
})();
