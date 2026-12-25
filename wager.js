'use strict';
/* 月光賭桌：賭注對決（單機版）的畫面。規則都在 local-engine.js 的 WAGER DUEL 區塊。 */
window.Wager = (() => {
  const TX = window.Tactics;
  const en = () => !!window.I18n?.isEn?.();
  const L = (z, e) => (en() ? e : z);
  const RAR = [['普通', 'Common', '#a9c1d8'], ['稀有', 'Rare', '#6db6ff'], ['史詩', 'Epic', '#c78bff'], ['傳說', 'Legendary', '#ffc34d']];
  const NAMES = { zh: ['夜行貓', '豆花加糖', '失眠的燈塔', '三點半的月', '紙箱騎士', '慢半拍', '不吃香菜', '雨天曬被子', '路過的阿北', '鹽酥雞之神', '忘記存檔', '備用鑰匙'],
    en: ['Nightcat', 'Extra Sugar', 'Sleepless Lamp', 'Half Past Moon', 'Box Knight', 'Half a Beat', 'No Cilantro', 'Rainy Laundry', 'Passing Uncle', 'Fried Chicken God', 'Forgot to Save', 'Spare Key'] };
  const PRICE = [20, 60, 180, 540];
  const R = () => S?.me?.relics;
  const nm = (r) => (en() ? r.en : r.zh), ds = (r) => (en() ? r.de : r.dz);
  const rar = (r) => RAR[r.r][en() ? 1 : 0];
  const who = (n) => NAMES[en() ? 'en' : 'zh'][n];
  const fits = (a, b) => a.v / b.v >= 0.8 && a.v / b.v <= 1.25;
  const hero = () => (S.me.owned.includes(sel) ? sel : S.me.owned[0]);
  const hname = (cl) => window.V3Heroes?.heroDisplayName?.(cl) || Duel.C[cl]?.n;
  let dlg = null, tab = 'board', opp = null, stake = null, hero0 = null, armed = null;

  function relicHtml(id, cls = '', extra = '') {
    const r = TX.relicOf(id); if (!r) return '';
    return '<span class="wRelic ' + cls + '" style="--rc:' + RAR[r.r][2] + '"><span class="wIco" aria-hidden="true">' + r.ico + '</span><span class="wTxt"><b>' + nm(r) + '</b><small>' + rar(r) + ' · ' + L('價值 ', 'Value ') + r.v + '</small><em>' + ds(r) + '</em></span>' + extra + '</span>';
  }
  const chip = (id) => { const r = TX.relicOf(id); return r ? '<span class="tChip" style="border-color:' + RAR[r.r][2] + '">' + r.ico + ' ' + L('獲得遺物：', 'Relic: ') + nm(r) + ' · ' + ds(r) + '</span>' : ''; };
  // Small reminder in the battle header of what is at stake.
  function vsLabel() {
    const w = S?.room?.wager; if (!w) return '';
    if (w.practice) return L('練習賭局', 'Practice');
    return TX.relicOf(w.mine).ico + ' ⚖ ' + TX.relicOf(w.opp.relic).ico;
  }

  function boardHtml() {
    const x = R();
    const top = '<p class="wNote">' + L('雙方各押一件遺物，贏家兩件都帶走。對手由電腦扮演。等級固定 10 級，武器、寵物、遺物和卡牌熟練度都不算，只比策略。', 'Both sides stake one relic and the winner keeps both. Rivals are played by the computer. Everyone fights at level 10 with no weapons, pets, relics or mastery.') + '</p>' +
      '<p class="wNote dim">' + L('今天 ', 'Today ') + x.plays + '/10 · ' + L('戰績 ', 'Wins ') + x.wins + '/' + x.total + '</p>';
    if (x.pending) return top + '<div class="wPend"><b>' + L('有一場還沒打完', 'You have an unfinished duel') + '</b><span>' + L('對手：', 'Rival: ') + who(x.pending.wager.opp.n) + '</span><button type="button" class="v3Gold" data-wg="resume">' + L('繼續對局', 'Resume') + '</button></div>';
    return top + x.board.map((o) => {
      const h = Duel.C[o.hero];
      return '<button type="button" class="wOpp" data-wg="opp" data-id="' + o.id + '"><span class="wFace">' + window.V3Heroes.bustHtml(o.hero, 'wBust') + '</span><span class="wOppTxt"><b>' + who(o.n) + '</b><small>' + hname(o.hero) + ' ' + TacticsUI.ico(h.v3El || h.el) + '</small>' + relicHtml(o.relic) + '</span></button>';
    }).join('');
  }
  function betHtml() {
    const x = R(), o = x.board.find((v) => v.id === opp); if (!o) { opp = null; return boardHtml(); }
    const target = TX.relicOf(o.relic), cl = hero0 ?? hero(), h = Duel.C[o.hero], weak = TX.matchup(h.v3El || h.el).weak;
    const bag = x.bag.map((b) => ({ b, r: TX.relicOf(b.id), on: Object.values(x.equip).includes(b.u) })).sort((p, q) => (fits(q.r, target) && !q.on) - (fits(p.r, target) && !p.on) || q.r.v - p.r.v);
    const ok = bag.filter((i) => fits(i.r, target) && !i.on);
    if (!ok.some((i) => i.b.u === stake)) stake = ok[0]?.b.u || null;
    const my = stake && bag.find((i) => i.b.u === stake);
    return '<button type="button" class="wBack" data-wg="back">‹ ' + L('換一個對手', 'Other rivals') + '</button>' +
      '<div class="wScale"><div><small>' + L('你押', 'You stake') + '</small>' + (my ? relicHtml(my.b.id, 'tall') : '<span class="wRelic tall none">—</span>') + '</div><i aria-hidden="true">⚖️</i><div><small>' + who(o.n) + L(' 押', ' stakes') + '</small>' + relicHtml(o.relic, 'tall') + '</div></div>' +
      '<h3>' + L('派誰出戰', 'Your hero') + '</h3><p class="wNote dim">' + L('對手是 ', 'Rival: ') + hname(o.hero) + '（' + TacticsUI.ico(h.v3El || h.el) + TacticsUI.nm(h.v3El || h.el) + '）' + (weak.length ? L('，怕 ', ', weak to ') + weak.map((e) => TacticsUI.ico(e) + TacticsUI.nm(e)).join(L('、', ', ')) : '') + '</p>' +
      '<div class="wHeroes">' + S.me.owned.filter((c) => Duel.C[c]?.v3).map((c) => '<button type="button" class="wHero' + (c === cl ? ' on' : '') + '" data-wg="hero" data-id="' + c + '" aria-pressed="' + (c === cl) + '">' + window.V3Heroes.bustHtml(c, 'wBust') + '<small>' + TacticsUI.ico(Duel.C[c].v3El) + hname(c) + '</small></button>').join('') + '</div>' +
      '<h3>' + L('押哪一件', 'Your stake') + '</h3><p class="wNote dim">' + L('價值要在對方的 80%～125% 之間（', 'Value must be 80–125% of theirs (') + Math.ceil(target.v * 0.8) + '～' + Math.floor(target.v * 1.25) + L('）', ')') + '</p>' +
      (ok.length ? '' : '<p class="wNote warn">' + L('你沒有價值相當的遺物。可以先打練習局，或去關卡收集。', 'No relic of matching value. Try practice or collect more from stages.') + '</p>') +
      '<div class="wList">' + bag.map((i) => { const can = fits(i.r, target) && !i.on; return '<button type="button" class="wPick' + (i.b.u === stake ? ' on' : '') + '" data-wg="stake" data-id="' + i.b.u + '" aria-pressed="' + (i.b.u === stake) + '"' + (can ? '' : ' disabled') + '>' + relicHtml(i.b.id, '', i.on ? '<u>' + L('裝備中', 'Equipped') + '</u>' : '') + '</button>'; }).join('') + '</div>';
  }
  const betFoot = () => '<button type="button" class="v3Btn" data-wg="practice">' + L('練習（不輸遺物）', 'Practice') + '</button><button type="button" class="wHold" data-hold' + (stake ? '' : ' disabled') + '><i></i><span>' + L('按住 1 秒下注', 'Hold to stake') + '</span></button>';

  function bagHtml() {
    const x = R(), cl = hero0 ?? hero(), eq = x.equip[cl];
    const rows = [...x.bag].sort((a, b) => TX.relicOf(b.id).v - TX.relicOf(a.id).v).map((b) => {
      const owner = Object.keys(x.equip).find((k) => x.equip[k] === b.u), mine = eq === b.u, r = TX.relicOf(b.id);
      return '<div class="wRow">' + relicHtml(b.id, '', owner && !mine ? '<u>' + hname(Number(owner)) + '</u>' : '') + '<span class="wActs"><button type="button" class="v3Btn' + (mine ? ' primary' : '') + '" data-wg="equip" data-id="' + (mine ? '' : b.u) + '">' + (mine ? L('卸下', 'Remove') : L('裝備', 'Equip')) + '</button><button type="button" class="v3Btn" data-wg="break" data-id="' + b.u + '"' + (owner ? ' disabled' : '') + '>' + (armed === b.u ? L('確定分解？', 'Confirm?') : L('分解 +', 'Break +') + Math.round(r.v / 2)) + '</button></span></div>';
    }).join('');
    return '<p class="wNote">' + L('每位英雄能裝 1 件，只在關卡裡生效。分解後拿不回來。', 'Each hero equips one relic; it works in stages only. Breaking one is permanent.') + '</p>' +
      '<div class="wHeroes">' + S.me.owned.filter((c) => Duel.C[c]?.v3).map((c) => '<button type="button" class="wHero' + (c === cl ? ' on' : '') + '" data-wg="hero" data-id="' + c + '" aria-pressed="' + (c === cl) + '">' + window.V3Heroes.bustHtml(c, 'wBust') + '<small>' + hname(c) + '</small></button>').join('') + '</div>' +
      '<div class="wList">' + (rows || '<p class="wNote">' + L('還沒有遺物。打關卡會掉。', 'No relics yet. Stages drop them.') + '</p>') + '</div>' +
      '<h3>' + L('月痕兌換', 'Moon Mark exchange') + '</h3><p class="wNote dim">' + L('你有 ', 'You have ') + x.marks + L(' 月痕。換到的遺物是同稀有度隨機一件。', ' Moon Marks. You get a random relic of that rarity.') + '</p><div class="wBuy">' +
      RAR.map((q, i) => '<button type="button" class="v3Btn" data-wg="buy" data-id="' + i + '"' + (x.marks < PRICE[i] ? ' disabled' : '') + ' style="border-color:' + q[2] + '">' + q[en() ? 1 : 0] + '<br>' + PRICE[i] + '</button>').join('') + '</div>';
  }
  function logHtml() {
    const x = R();
    return '<div class="wList">' + (x.log.map((v) => '<div class="wLog ' + v.r + '"><b>' + ({ win: L('贏', 'Won'), lose: L('輸', 'Lost'), draw: L('平手', 'Draw') })[v.r] + '</b><span>' + who(v.n) + '<small>' + (v.r === 'win' ? L('贏到 ', 'Won ') + nm(TX.relicOf(v.theirs)) : v.r === 'lose' ? L('失去 ', 'Lost ') + nm(TX.relicOf(v.mine)) : L('各自拿回', 'Both kept')) + '</small></span></div>').join('') || '<p class="wNote">' + L('還沒有紀錄。', 'No duels yet.') + '</p>') + '</div>';
  }

  function paint(keep) {
    if (!dlg) return;
    const y = keep ? dlg.querySelector('.v3PBody')?.scrollTop : 0, hx = keep ? dlg.querySelector('.wHeroes')?.scrollLeft : 0;
    const bet = tab === 'board' && opp && !R().pending;
    dlg.innerHTML = '<div class="v3Panel wPanel" role="document"><header class="v3PHead"><h2>⚖️ ' + L('月光賭桌', 'Moonlit Table') + '</h2><button type="button" class="v3X" data-wg="close" aria-label="' + L('關閉', 'Close') + '">✕</button></header>' +
      '<nav class="wTabs">' + [['board', L('賭局', 'Wagers')], ['bag', L('遺物', 'Relics') + ' ' + R().bag.length], ['log', L('戰報', 'History')]].map(([k, v]) => '<button type="button" data-wg="tab" data-id="' + k + '" aria-pressed="' + (tab === k) + '">' + v + '</button>').join('') + '</nav>' +
      '<div class="v3PBody">' + (tab === 'bag' ? bagHtml() : tab === 'log' ? logHtml() : bet ? betHtml() : boardHtml()) + '</div>' + (bet ? '<footer class="v3PFoot wFoot">' + betFoot() + '</footer>' : '') + '</div>';
    if (keep) { dlg.querySelector('.v3PBody').scrollTop = y; const e = dlg.querySelector('.wHeroes'); if (e) e.scrollLeft = hx; }
  }
  async function open() {
    if (!S?.me?.owned?.length) { notify(L('先領取第一位英雄', 'Claim your first hero first')); return; }
    await act('wagerBoard');
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'wagerDlg'; dlg.className = 'v3Dlg';
      dlg.addEventListener('click', onClick); bindHold(); document.body.append(dlg);
    }
    tab = 'board'; opp = stake = hero0 = armed = null;
    paint(); if (!dlg.open) dlg.showModal();
  }
  async function begin(practice) {
    const before = S.room?.id;
    await act('wagerStart', { opp, stake, cl: hero0 ?? hero(), practice });
    if (S.room && S.room.id !== before) dlg.close(); else paint(true);
  }
  async function onClick(e) {
    if (e.target === dlg) { dlg.close(); return; }
    const b = e.target.closest('[data-wg]'); if (!b || b.disabled) return;
    const a = b.dataset.wg, id = b.dataset.id;
    window.DuelFXControl?.play?.('tap');
    if (a !== 'break') armed = null;
    if (a === 'close') dlg.close();
    else if (a === 'tab') { tab = id; paint(); }
    else if (a === 'opp') { opp = id; stake = null; paint(); }
    else if (a === 'back') { opp = null; paint(); }
    else if (a === 'hero') { hero0 = Number(id); paint(true); }
    else if (a === 'stake') { stake = id; paint(true); }
    else if (a === 'practice') begin(true);
    else if (a === 'resume') { await act('wagerResume'); dlg.close(); }
    else if (a === 'equip') { await act('relicEquip', { cl: hero0 ?? hero(), uid: id }); paint(true); }
    else if (a === 'break') { if (armed !== id) { armed = id; paint(true); } else { armed = null; await act('relicBreak', { uid: id }); paint(true); } }
    else if (a === 'buy') { await act('relicBuy', { r: Number(id) }); if (S.gotRelic) notify(L('換到了：', 'Got: ') + nm(TX.relicOf(S.gotRelic))); paint(true); }
  }
  // Press and hold for one second to stake, so a stray tap never risks a relic.
  function bindHold() {
    let timer = 0, el = null;
    const stop = () => { clearTimeout(timer); el?.classList.remove('hold'); el = null; };
    const go = (b) => { if (!b || b.disabled || el) return; el = b; b.classList.add('hold'); timer = setTimeout(() => { stop(); window.DuelFXControl?.play?.('energy'); begin(false); }, 1000); };
    dlg.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-hold]'); if (b) { e.preventDefault(); go(b); } });
    for (const k of ['pointerup', 'pointercancel', 'close']) dlg.addEventListener(k, stop);
    dlg.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-hold]')) e.preventDefault(); });
    dlg.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('[data-hold]')) { e.preventDefault(); if (!e.repeat) go(e.target.closest('[data-hold]')); } });
    dlg.addEventListener('keyup', stop);
  }

  function endHtml(r) {
    const a = r.reward || {}, k = a.wager, x = S.me.relics;
    const title = k === 'win' ? L('你贏了！', 'You win!') : k === 'draw' ? L('平手', 'Draw') : r.game.reason === '主動認輸' ? L('你投降了', 'You surrendered') : L('你輸了', 'You lose');
    const body = a.practice ? '<p>' + L('這是練習局，沒有輸贏遺物。', 'Practice only: no relics changed hands.') + '</p>'
      : k === 'win' ? '<p>' + L('兩件遺物都是你的了。', 'Both relics are yours.') + '</p><div class="wEnd win">' + relicHtml(a.theirs) + relicHtml(a.mine) + '</div>'
      : k === 'draw' ? '<p>' + L('20 回合沒分出勝負，各自拿回遺物。', 'No winner in 20 turns. Both keep their relics.') + '</p>'
      : '<p>' + L('押上的遺物被帶走了，拿到 ' + a.marks + ' 月痕（共 ' + x.marks + '）。', 'Your stake is gone. +' + a.marks + ' Moon Marks (' + x.marks + ' total).') + '</p><div class="wEnd lose">' + relicHtml(a.mine) + '</div>';
    return '<div class="cover"><div class="pane center end questEnd"><div class="eyebrow">' + L('月光賭桌 · ' + r.game.t + ' 輪', 'Moonlit Table · Turn ' + r.game.t) + '</div><h1>' + title + '</h1><div class="winner">' + (k === 'win' ? pic(r.game.p[0].cl) : monsterPic(r.stageData)) + '</div>' + body +
      '<button type="button" class="gold" data-wg-end="table">' + L('回到賭桌', 'Back to table') + '</button><div class="two">' + btn('log', L('戰報', 'Log')) + btn('leave', L('回主畫面', 'Home')) + '</div></div></div>';
  }
  document.addEventListener('click', async (e) => { if (e.target.closest?.('[data-wg-end]')) { await act('leave'); open(); } });
  return { open, endHtml, vsLabel, chip };
})();
