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
  const RANKS = [['新月桌', 'New Moon', 0, '#a9c1d8'], ['弦月桌', 'Half Moon', 60, '#6db6ff'], ['滿月桌', 'Full Moon', 160, '#ffe08a'], ['血月桌', 'Blood Moon', 300, '#ff6b7e'], ['月蝕桌', 'Eclipse', 480, '#c78bff'], ['月王桌', 'Moon King', 700, '#ffc34d']];
  const GOALS = [[5, 1], [10, 1], [15, 2], [20, 3], [30, 3], [40, 5]];
  const rankOf = (pts) => { let k = 0; RANKS.forEach((r, i) => { if (pts >= r[2]) k = i; }); return k; };
  const rankInfo = (x = R()) => { const pts = x?.pts || 0, k = rankOf(pts), q = RANKS[k], n = RANKS[k + 1]; return { k, pts, name: q[en() ? 1 : 0], col: q[3], next: n && { name: n[en() ? 1 : 0], left: n[2] - pts }, pct: n ? (pts - q[2]) / (n[2] - q[2]) * 100 : 100 }; };
  function rankHtml(x) {
    const r = rankInfo(x);
    return '<div class="wRank" style="--rc:' + r.col + '"><span class="wMoon r' + r.k + '" aria-hidden="true"></span><div><b>' + r.name + '</b><span class="wBar"><i style="width:' + r.pct + '%"></i></span><small>' + (r.next ? L('再 ' + r.next.left + ' 分升上' + r.next.name, r.next.left + ' points to ' + r.next.name) : L('最高段位 · ' + r.pts + ' 分', 'Top rank · ' + r.pts)) + '</small></div>' +
      '<div class="wStreak"><b>' + (x.streak || 0) + '</b><small>' + L('連勝', 'Streak') + '</small></div></div>';
  }
  const R = () => S?.me?.relics;
  const nm = (r) => (en() ? r.en : r.zh), ds = (r) => (en() ? r.de : r.dz);
  const rar = (r) => RAR[r.r][en() ? 1 : 0];
  const who = (n) => NAMES[en() ? 'en' : 'zh'][n];
  const fits = (a, b, g) => a.v / b.v >= (g ? 0.3 : 0.8) && a.v / b.v <= 1.25;
  const hero = () => (S.me.owned.includes(sel) ? sel : S.me.owned[0]);
  const hname = (cl) => window.V3Heroes?.heroDisplayName?.(cl) || Duel.C[cl]?.n;
  let dlg = null, tab = 'board', opp = null, stake = null, hero0 = null, armed = null, peek = null, more = null;

  const icon = (id) => '<img class="rIco" src="relic/' + id + '.webp?v=1" alt="" draggable="false">';
  function relicHtml(id, cls = '', extra = '') {
    const r = TX.relicOf(id); if (!r) return '';
    return '<span class="wRelic ' + cls + '" style="--rc:' + RAR[r.r][2] + '"><span class="wIco" aria-hidden="true">' + icon(r.id) + '</span><span class="wTxt"><b>' + nm(r) + '</b><small>' + rar(r) + ' · ' + L('價值 ', 'Value ') + r.v + '</small><em>' + ds(r) + '</em></span>' + extra + '</span>';
  }
  // The full story of one relic: what it does, who it suits, what it is worth, where it came from.
  const lore = (id) => { const q = window.RelicLore?.[id] || []; return { from: q[en() ? 2 : 0] || '', use: q[en() ? 3 : 1] || '' }; };
  function relicCard(id, tag = '', cls = '') {
    const r = TX.relicOf(id); if (!r) return ''; const q = lore(id), set = TX.SETS.find((x) => x.of.includes(id));
    return '<article class="wCard ' + cls + '" style="--rc:' + RAR[r.r][2] + '">' + (tag ? '<i class="wCardTag">' + tag + '</i>' : '') + '<div class="wCardTop">' + icon(id) + '<div><small>' + rar(r) + '</small><b>' + nm(r) + '</b><span class="wWorth">' + L('價值 ', 'Value ') + r.v + '</span></div></div><dl><dt>' + L('效果', 'Effect') + '</dt><dd>' + ds(r) + L('（裝在角色身上，打冒險關卡時生效）', ' (worn by a hero, in adventure stages)') + '</dd><dt>' + L('適合', 'Best for') + '</dt><dd>' + q.use + '</dd><dt>' + L('可換', 'Worth') + '</dt><dd>' + L('分解得 ' + Math.round(r.v / 2) + ' 月痕，或拿去賭價值差不多的遺物', Math.round(r.v / 2) + ' Moon Marks, or a stake for relics of similar value') + '</dd><dt>' + L('來歷', 'Story') + '</dt><dd>' + q.from + '</dd>' + (set ? '<dt>' + L('收藏', 'Set') + '</dt><dd>' + (en() ? set.en : set.zh) + ' ' + set.of.filter((k) => (R().seen || []).includes(k)).length + '/5</dd>' : '') + '</dl></article>';
  }
  const chip = (id) => { const r = TX.relicOf(id); return r ? '<span class="tChip" style="border-color:' + RAR[r.r][2] + '">' + icon(r.id) + ' ' + L('獲得遺物：', 'Relic: ') + nm(r) + ' · ' + ds(r) + '</span>' : ''; };
  // Small reminder in the battle header of what is at stake.
  function vsLabel() {
    const w = S?.room?.wager; if (!w) return '';
    if (w.practice) return L('練習賭局', 'Practice');
    return icon(w.mine) + ' ⚖ ' + icon(w.opp.relic);
  }

  function boardHtml() {
    const x = R();
    let top = rankHtml(x) + '<p class="wNote dim">' + L('今天 ', 'Today ') + x.plays + '/20 · ' + L('戰績 ', 'Wins ') + x.wins + '/' + x.total + (x.plays < 10 ? L(' · 前 10 場有星石', ' · first 10 pay Starstones') : '') + '</p>' +
      '<details class="wRules"><summary>' + L('怎麼玩', 'How it works') + '</summary><p class="wNote">' + L('先擲硬幣決定誰先，然後一人一張輪流出牌，每一輪換人先出。對手會看你的盾、閃避和月相來決定怎麼打，牌局上會顯示他在想什麼；他看不到你的手牌。雙方各押一件遺物，贏家兩件都帶走。輸了可以找同一個人復仇，把遺物贏回來。對手由電腦扮演。等級固定 10 級，武器、寵物、遺物和卡牌熟練度都不算，只比策略。段位越高，對手生命越多，押的東西也越好；升上去就不會掉段。', 'A coin decides who starts, then you play one card each in turn, and the lead swaps every round. Rivals react to your shields, dodges and the moon, and the board shows what they are thinking; they never see your hand. Each side stakes one relic; the winner keeps both. Lose, and you can challenge the same rival to win it back. Rivals are played by the computer. Everyone fights at level 10 with no weapons, pets, relics or mastery. Higher ranks bring tougher rivals and better stakes, and a rank is never lost.') + '</p></details>' +
      (x.gift ? '<p class="wNote warn">' + L('遺物快用完了，今天送你 ' + x.gift + ' 件普通遺物。', 'Running low: ' + x.gift + ' common relics today, on the house.') + '</p>' : '');
    const d = x.daily, tr = TX.relicOf(d.treasure);
    top += '<button type="button" class="wToday" data-wg="tab" data-id="day" style="--rc:' + RAR[tr.r][2] + '">' + icon(tr.id) + '<span><small>' + L('今日寶物', "Today's treasure") + '</small><b>' + nm(tr) + '</b></span><em>' + (d.got ? L('已拿到', 'Yours') : L('贏 ', 'Wins ') + Math.min(3, d.wins) + '/3') + '</em></button>';
    if (x.pending) return top + '<div class="wPend"><b>' + L('有一場還沒打完', 'You have an unfinished duel') + '</b><span>' + L('對手：', 'Rival: ') + who(x.pending.wager.opp.n) + '</span><button type="button" class="v3Gold" data-wg="resume">' + L('繼續對局', 'Resume') + '</button></div>';
    return top + x.board.map((o) => {
      const h = Duel.C[o.hero];
      return '<button type="button" class="wOpp' + (o.grudge ? ' grudge' : '') + '" data-wg="opp" data-id="' + o.id + '" style="--rc:' + RAR[TX.relicOf(o.relic).r][2] + '">' + (o.grudge ? '<i class="wTag">' + L('復仇', 'Revenge') + '</i>' : '') + '<span class="wFace">' + window.V3Heroes.bustHtml(o.hero, 'wBust') + '</span><span class="wOppTxt"><b>' + who(o.n) + '</b><small>' + hname(o.hero) + ' ' + TacticsUI.ico(h.v3El || h.el) + '</small>' + relicHtml(o.relic) + '</span></button>';
    }).join('');
  }
  function betHtml() {
    const x = R(), o = x.board.find((v) => v.id === opp); if (!o) { opp = null; return boardHtml(); }
    const target = TX.relicOf(o.relic), cl = hero0 ?? hero(), h = Duel.C[o.hero], weak = TX.matchup(h.v3El || h.el).weak;
    const bag = x.bag.map((b) => ({ b, r: TX.relicOf(b.id), on: Object.values(x.equip).includes(b.u) })).sort((p, q) => (fits(q.r, target, o.grudge) && !q.on) - (fits(p.r, target, o.grudge) && !p.on) || q.r.v - p.r.v);
    const ok = bag.filter((i) => fits(i.r, target, o.grudge) && !i.on);
    if (!ok.some((i) => i.b.u === stake)) stake = ok[0]?.b.u || null;
    const my = stake && bag.find((i) => i.b.u === stake);
    return '<button type="button" class="wBack" data-wg="back">‹ ' + L('換一個對手', 'Other rivals') + '</button>' +
      '<div class="wScale"><div><small>' + L('你押', 'You stake') + '</small>' + (my ? relicHtml(my.b.id, 'tall') : '<span class="wRelic tall none">—</span>') + '</div><i aria-hidden="true">⚖️</i><div><small>' + who(o.n) + L(' 押', ' stakes') + '</small>' + relicHtml(o.relic, 'tall') + '</div></div>' +
      '<details class="wMore"><summary>' + L('贏了會拿到什麼？看清楚這件遺物', 'What do I win? See this relic') + '</summary>' + relicCard(o.relic) + '</details>' +
      '<h3>' + L('派誰出戰', 'Your hero') + '</h3><p class="wNote dim">' + L('對手是 ', 'Rival: ') + hname(o.hero) + L('（', ' (') + TacticsUI.ico(h.v3El || h.el) + TacticsUI.nm(h.v3El || h.el) + L('）', ')') + (weak.length ? L('，怕 ', ', weak to ') + weak.map((e) => TacticsUI.ico(e) + TacticsUI.nm(e)).join(L('、', ', ')) : '') + '</p>' +
      '<div class="wHeroes">' + S.me.owned.filter((c) => Duel.C[c]?.v3).map((c) => '<button type="button" class="wHero' + (c === cl ? ' on' : '') + '" data-wg="hero" data-id="' + c + '" aria-pressed="' + (c === cl) + '">' + window.V3Heroes.bustHtml(c, 'wBust') + '<small>' + TacticsUI.ico(Duel.C[c].v3El) + hname(c) + '</small></button>').join('') + '</div>' +
      '<h3>' + L('押哪一件', 'Your stake') + '</h3><p class="wNote dim">' + (o.grudge ? L('復仇局可以押便宜一點的，但只有這一次機會（價值 ', 'Revenge accepts a cheaper stake, but you get one try (value ') : L('價值要在對方的 80%～125% 之間（', 'Value must be 80–125% of theirs (')) + Math.ceil(target.v * (o.grudge ? 0.3 : 0.8)) + '～' + Math.floor(target.v * 1.25) + L('）', ')') + '</p>' +
      (ok.length ? '' : '<p class="wNote warn">' + L('你沒有價值相當的遺物。可以換一個對手、用月痕兌換，或先打練習局。', 'No relic of matching value. Try another rival, exchange Moon Marks, or practice.') + '</p>') +
      '<div class="wList">' + bag.map((i) => { const can = fits(i.r, target, o.grudge) && !i.on; return '<button type="button" class="wPick' + (i.b.u === stake ? ' on' : '') + '" data-wg="stake" data-id="' + i.b.u + '" aria-pressed="' + (i.b.u === stake) + '"' + (can ? '' : ' disabled') + '>' + relicHtml(i.b.id, '', i.on ? '<u>' + L('裝備中', 'Equipped') + '</u>' : '') + '</button>'; }).join('') + '</div>';
  }
  const betFoot = () => '<button type="button" class="v3Btn" data-wg="practice">' + L('練習（不輸遺物）', 'Practice') + '</button><button type="button" class="wHold" data-hold' + (stake ? '' : ' disabled') + '><i></i><span>' + L('按住 1 秒下注', 'Hold to stake') + '</span></button>';

  function bagHtml() {
    const x = R(), cl = hero0 ?? hero(), eq = x.equip[cl];
    const rows = [...x.bag].sort((a, b) => TX.relicOf(b.id).v - TX.relicOf(a.id).v).map((b) => {
      const open = more === b.u; const owner = Object.keys(x.equip).find((k) => x.equip[k] === b.u), mine = eq === b.u, r = TX.relicOf(b.id);
      return '<div class="wRow">' + (open ? relicCard(b.id) : '') + '<button type="button" class="wInfo" data-wg="more" data-id="' + b.u + '" aria-expanded="' + open + '">' + (open ? L('收起', 'Close') : L('用處與來歷', 'Use & story')) + '</button>' + relicHtml(b.id, '', owner && !mine ? '<u>' + hname(Number(owner)) + '</u>' : '') + '<span class="wActs"><button type="button" class="v3Btn' + (mine ? ' primary' : '') + '" data-wg="equip" data-id="' + (mine ? '' : b.u) + '">' + (mine ? L('卸下', 'Remove') : L('裝備', 'Equip')) + '</button><button type="button" class="v3Btn" data-wg="break" data-id="' + b.u + '"' + (owner ? ' disabled' : '') + '>' + (armed === b.u ? L('確定分解？', 'Confirm?') : L('分解 +', 'Break +') + Math.round(r.v / 2)) + '</button></span></div>';
    }).join('');
    const g = GOALS[x.goals || 0], seen = x.seen || [];
    const book = '<h3>' + L('遺物圖鑑 ', 'Relic book ') + seen.length + '/' + TX.RELICS.length + '</h3>' + TX.SETS.map((q) => { const n = q.of.filter((id) => seen.includes(id)).length, full = n === 5, got = (x.sets || []).includes(q.id); return '<div class="wSet' + (full ? ' full' : '') + '"><div class="wSetTop"><b>' + (en() ? q.en : q.zh) + '</b><span>' + n + '/5</span></div><div class="wBook">' + q.of.map((id) => { const r = TX.relicOf(id), ok = seen.includes(id); return '<button type="button" class="wIco' + (ok ? '' : ' off') + (peek === id ? ' on' : '') + '" data-wg="peek" data-id="' + id + '" style="--rc:' + RAR[r.r][2] + '" aria-label="' + (ok ? nm(r) : L('未發現', 'Unknown')) + '">' + icon(id) + '</button>'; }).join('') + '</div>' +
      (q.of.includes(peek) ? '<p class="wPeek">' + (seen.includes(peek) ? relicCard(peek) : L('還沒拿過這件。看外形猜猜看是什麼？', 'Not found yet. Can you tell what it is?')) + '</p>' : '') +
      (full ? '<p class="wCase">' + L('案情：', 'Case note: ') + (en() ? q.ce : q.cz) + '</p>' + (got ? '' : '<button type="button" class="v3Gold" data-wg="claim" data-id="set-' + q.id + '">' + L('集滿獎勵：召喚券 ×1', 'Set reward: Hero Ticket ×1') + '</button>') : '') + '</div>'; }).join('') +
      (g ? '<div class="wGoal"><span>' + L('收集 ' + g[0] + ' 種：召喚券 ×' + g[1], 'Discover ' + g[0] + ': Hero Ticket ×' + g[1]) + '</span><button type="button" class="v3Gold" data-wg="goal"' + (seen.length < g[0] ? ' disabled' : '') + '>' + L('領取', 'Claim') + '</button></div>' : '');
    return book + '<h3>' + L('我的遺物', 'My relics') + '</h3>'+'<p class="wNote">' + L('每位英雄能裝 1 件，只在關卡裡生效。分解後拿不回來。', 'Each hero equips one relic; it works in stages only. Breaking one is permanent.') + '</p>' +
      '<div class="wHeroes">' + S.me.owned.filter((c) => Duel.C[c]?.v3).map((c) => '<button type="button" class="wHero' + (c === cl ? ' on' : '') + '" data-wg="hero" data-id="' + c + '" aria-pressed="' + (c === cl) + '">' + window.V3Heroes.bustHtml(c, 'wBust') + '<small>' + hname(c) + '</small></button>').join('') + '</div>' +
      '<div class="wList">' + (rows || '<p class="wNote">' + L('還沒有遺物。看看「每日」分頁，或去打關卡。', 'No relics yet. Stages drop them.') + '</p>') + '</div>' +
      '<h3>' + L('月痕兌換', 'Moon Mark exchange') + '</h3><p class="wNote dim">' + L('你有 ', 'You have ') + x.marks + L(' 月痕。換到的遺物是同稀有度隨機一件。', ' Moon Marks. You get a random relic of that rarity.') + '</p><div class="wBuy">' +
      RAR.map((q, i) => '<button type="button" class="v3Btn" data-wg="buy" data-id="' + i + '"' + (x.marks < PRICE[i] ? ' disabled' : '') + ' style="border-color:' + q[2] + '">' + q[en() ? 1 : 0] + '<br>' + PRICE[i] + '</button>').join('') + '</div>';
  }
  // ---- everything that changes at midnight ----
  const BT = { play3: ['賭 3 場', 'Play 3 wagers', 3], win1: ['贏 1 場', 'Win a wager', 1], win2: ['贏 2 場', 'Win 2 wagers', 2], hp50: ['剩一半以上生命贏 1 場', 'Win with half HP or more', 1], fast: ['8 輪內贏 1 場', 'Win within 8 turns', 1], streak2: ['連贏 2 場', 'Win 2 in a row', 1], hero2: ['用 2 位不同角色上桌', 'Wager with 2 heroes', 2], under: ['押比較便宜的遺物贏 1 場', 'Win while staking the cheaper relic', 1], stage2: ['打贏 2 個冒險關卡', 'Win 2 story stages', 2], react5: ['觸發 5 次元素反應', 'Trigger 5 reactions', 5] };
  const PAY = { play3: 'm12', win1: 'g60', win2: 'm20', hp50: 'm15', fast: 'm15', streak2: 'm20', hero2: 'g60', under: 'm20', stage2: 'g60', react5: 'm12' };
  const pay = (k) => (PAY[k][0] === 'm' ? L('月痕 ', 'Marks ') : L('金幣 ', 'Gold ')) + PAY[k].slice(1);
  function ready(x = R()) { const d = x?.daily; if (!d) return 0; return d.b.filter((b) => !b.got && b.p >= BT[b.k][2]).length + (!d.all && d.b.every((b) => b.got) ? 1 : 0) + (!d.got && d.wins >= 3 ? 1 : 0) + (d.stamps >= 7 ? 1 : 0); }
  function left() { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const t = Math.round((m - n) / 60000); return t >= 60 ? L(Math.floor(t / 60) + ' 小時', Math.floor(t / 60) + ' h') : L(t + ' 分鐘', t + ' min'); }
  const claim = (k, on, done, txt) => '<button type="button" class="v3Gold" data-wg="claim" data-id="' + k + '"' + (on && !done ? '' : ' disabled') + '>' + (done ? L('已領取', 'Claimed') : txt || L('領取', 'Claim')) + '</button>';
  function dayHtml() {
    const x = R(), d = x.daily, tr = TX.relicOf(d.treasure);
    return '<p class="wNote dim">' + L('每天半夜 12 點全部換新，還有 ', 'Everything here changes at midnight, in ') + left() + '</p>' +
      '<section class="wDay" style="--rc:' + RAR[tr.r][2] + '"><div class="wDayPic">' + icon(tr.id) + '</div><div><small>' + L('今日寶物', "Today's treasure") + ' · ' + rar(tr) + '</small><b>' + nm(tr) + '</b><em>' + ds(tr) + '</em><div class="wPips">' + [0, 1, 2].map((i) => '<i class="' + (d.wins > i ? 'on' : '') + '"></i>').join('') + '<span>' + L('今天贏 3 場就送你', 'Win 3 today to keep it') + '</span></div>' + claim('treasure', d.wins >= 3, d.got) + '</div></section>' +
      '<h3>' + L('今日懸賞', "Today's bounties") + '</h3><div class="wList">' + d.b.map((b, i) => { const q = BT[b.k]; return '<div class="wBounty' + (b.got ? ' done' : '') + '"><span><b>' + q[en() ? 1 : 0] + '</b><small>' + Math.min(b.p, q[2]) + '/' + q[2] + ' · ' + pay(b.k) + '</small></span>' + claim('b' + i, b.p >= q[2], b.got) + '</div>'; }).join('') + '</div>' +
      '<div class="wBounty all"><span><b>' + L('三個都完成', 'All three') + '</b><small>' + L('星石 10 ＋ 蓋章 1 枚', '10 Starstones + 1 stamp') + '</small></span>' + claim('all', d.b.every((b) => b.got), d.all) + '</div>' +
      '<div class="wStamps"><div>' + [0, 1, 2, 3, 4, 5, 6].map((i) => '<i class="' + (d.stamps > i ? 'on' : '') + '">' + (i === 6 ? '★' : '☾') + '</i>').join('') + '</div><small>' + L('蓋滿 7 枚換 1 件史詩遺物，優先給你沒拿過的。漏一天不會歸零。', '7 stamps earn an Epic relic, new to you if possible. Missing a day never resets them.') + '</small>' + (d.stamps >= 7 ? claim('stamp', true, false, L('換史詩遺物', 'Get Epic relic')) : '') + '</div>' +
      '<h3>' + L('今日寶物攤', "Today's stall") + '</h3><p class="wNote dim">' + L('你有 ', 'You have ') + x.marks + L(' 月痕。每件只賣一次。', ' Moon Marks. One of each.') + '</p><div class="wShop">' + d.shop.map((q, i) => { const r = TX.relicOf(q.id); return '<button type="button" data-wg="dbuy" data-id="' + i + '" style="--rc:' + RAR[r.r][2] + '"' + (q.sold || x.marks < q.price ? ' disabled' : '') + '>' + icon(q.id) + '<b>' + nm(r) + '</b><small>' + ds(r) + '</small><u>' + (q.sold ? L('賣掉了', 'Sold') : L('月痕 ', 'Marks ') + q.price) + '</u></button>'; }).join('') + '</div>';
  }
  function logHtml() {
    const x = R();
    return '<div class="wList">' + (x.log.map((v) => '<div class="wLog ' + v.r + '"><b>' + ({ win: L('贏', 'Won'), lose: L('輸', 'Lost'), draw: L('平手', 'Draw') })[v.r] + '</b><span>' + who(v.n) + '<small>' + (v.r === 'win' ? L('贏到 ', 'Won ') + nm(TX.relicOf(v.theirs)) : v.r === 'lose' ? L('失去 ', 'Lost ') + nm(TX.relicOf(v.mine)) : L('各自拿回', 'Both kept')) + '</small></span></div>').join('') || '<p class="wNote">' + L('還沒有紀錄。', 'No duels yet.') + '</p>') + '</div>';
  }

  function paint(keep) {
    if (!dlg) return;
    const y = keep ? dlg.querySelector('.v3PBody')?.scrollTop : 0, hx = keep ? dlg.querySelector('.wHeroes')?.scrollLeft : 0;
    const bet = tab === 'board' && opp && !R().pending;
    dlg.innerHTML = '<div class="v3Panel wPanel cdStagePanel" role="document" tabindex="-1" autofocus><header class="v3PHead"><h2>' + L('月光賭桌', 'Moonlit Table') + '</h2><button type="button" class="v3X" data-wg="close" aria-label="' + L('關閉', 'Close') + '">✕</button></header>' +
      '<nav class="wTabs">' + [['board', L('賭局', 'Wagers')], ['day', L('每日', 'Daily') + (ready() ? '<i class="wDot">' + ready() + '</i>' : '')], ['bag', L('遺物', 'Relics') + ' ' + R().bag.length], ['log', L('戰報', 'History')]].map(([k, v]) => '<button type="button" data-wg="tab" data-id="' + k + '" aria-pressed="' + (tab === k) + '">' + v + '</button>').join('') + '</nav>' +
      '<div class="v3PBody">' + (tab === 'day' ? dayHtml() : tab === 'bag' ? bagHtml() : tab === 'log' ? logHtml() : bet ? betHtml() : boardHtml()) + '</div>' + (bet ? '<footer class="v3PFoot wFoot">' + betFoot() + '</footer>' : '') + '</div>';
    if (keep) { dlg.querySelector('.v3PBody').scrollTop = y; const e = dlg.querySelector('.wHeroes'); if (e) e.scrollLeft = hx; }
  }
  async function open(foe) {
    if (!S?.me?.owned?.length) { notify(L('先領取第一位英雄', 'Claim your first hero first')); return; }
    await act('wagerBoard');
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'wagerDlg'; dlg.className = 'v3Dlg';
      dlg.addEventListener('click', onClick); bindHold(); document.body.append(dlg);
    }
    tab = 'board'; opp = stake = hero0 = armed = null;
    if (typeof foe === 'string' && R().board.some((o) => o.id === foe)) opp = foe;
    paint(); if (!dlg.open) dlg.showModal();
  }
  async function begin(practice) {
    const before = S.room?.id;
    await act('wagerStart', { opp, stake, cl: hero0 ?? hero(), practice });
    if (S.room && S.room.id !== before) { dlg.close(); const w = S.room.wager, i = window.CinePlayer?.duel(S.room.game.p[0].cl, w.opp.hero); if (i != null) CinePlayer.playDuel(i, toss); else toss(); } else paint(true);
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
    else if (a === 'resume') { await act('wagerResume'); dlg.close(); toss(); }
    else if (a === 'equip') { await act('relicEquip', { cl: hero0 ?? hero(), uid: id }); paint(true); }
    else if (a === 'break') { if (armed !== id) { armed = id; paint(true); } else { armed = null; await act('relicBreak', { uid: id }); paint(true); } }
    else if (a === 'more') { more = more === id ? null : id; paint(true); }
    else if (a === 'peek') { peek = peek === id ? null : id; paint(true); }
    else if (a === 'claim' || a === 'dbuy') { await act(a === 'claim' ? 'dailyClaim' : 'dailyBuy', a === 'claim' ? { k: id } : { i: Number(id) }); if (S.gotRelic) notify(L('拿到了：', 'Got: ') + nm(TX.relicOf(S.gotRelic))); else if (S.note) notify(S.note); paint(true); }
    else if (a === 'goal') { await act('relicGoal'); if (S.note) notify(S.note); paint(true); }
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

  // Coin toss: who lays the first card this duel. The lead then changes hands every round.
  let tossing = false;
  async function toss() {
    const g = S?.room?.game; if (tossing || !g?.rv || g.t > 1 || g.p[0].cards && !g.wait) return; tossing = true; const id = S.room.id, foe = !!g.lead0, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const d = document.createElement('div'); d.className = 'wToss' + (calm ? ' calm' : ''); d.setAttribute('role', 'status');
    d.innerHTML = '<div class="wCoin ' + (foe ? 'foe' : 'me') + '"><i>' + L('你', 'You') + '</i><i>' + L('敵', 'Foe') + '</i></div><b>' + (foe ? L('對手先出牌', 'Rival plays first') : L('你先出牌', 'You play first')) + '</b><small>' + L('一人一張輪流出。下一輪換另一邊先出。', 'One card each, in turn. The lead swaps every round.') + '</small>';
    document.body.append(d); window.DuelFXControl?.play?.('energy');
    let go; const wait = new Promise((r) => { go = r; setTimeout(r, calm ? 1500 : 2500); }); d.addEventListener('click', () => go()); await wait; d.remove(); tossing = false;
    if (S.room?.id === id && S.room.game.wait) await act('wagerOpen');
  }
  function endHtml(r) {
    const a = r.reward || {}, k = a.wager, x = S.me.relics;
    const title = k === 'win' ? L('你贏了！', 'You win!') : k === 'draw' ? L('平手', 'Draw') : r.game.reason === '主動認輸' ? L('你投降了', 'You surrendered') : L('你輸了', 'You lose');
    const body = a.practice ? '<p>' + L('這是練習局，沒有輸贏遺物。', 'Practice only: no relics changed hands.') + '</p>'
      : k === 'win' ? '<p>' + L('兩件遺物都是你的了。', 'Both relics are yours.') + '</p>' + relicCard(a.theirs, a.isNew ? L('新遺物！你贏到的', 'New! You won') : L('你贏到的', 'You won'), 'won') + '<p class="wTally">' + L('你押 ' + TX.relicOf(a.mine).v + '，贏回 ' + TX.relicOf(a.theirs).v + ' 價值。押的「' + nm(TX.relicOf(a.mine)) + '」也還給你了。', 'You staked ' + TX.relicOf(a.mine).v + ' and won ' + TX.relicOf(a.theirs).v + ' in value. Your ' + nm(TX.relicOf(a.mine)) + ' is back too.') + '</p>'
      : k === 'draw' ? '<p>' + L('20 回合沒分出勝負，各自拿回遺物。', 'No winner in 20 turns. Both keep their relics.') + '</p>'
      : '<p>' + L('押上的遺物被帶走了，拿到 ' + a.marks + ' 月痕（共 ' + x.marks + '）。', 'Your stake is gone. +' + a.marks + ' Moon Marks (' + x.marks + ' total).') + '</p><div class="wEnd lose">' + relicHtml(a.mine) + '</div>';
    return '<div class="cover"><div class="pane center end questEnd"><div class="eyebrow">' + L('月光賭桌 · ' + r.game.t + ' 輪', 'Moonlit Table · Turn ' + r.game.t) + '</div><h1>' + title + '</h1><div class="winner">' + (k === 'win' ? pic(r.game.p[0].cl) : monsterPic(r.stageData)) + '</div>' + body +
      (a.practice ? '' : '<div class="wGain">' + (a.stars ? '<span><img src="ui/gem.svg?v=1" alt="' + L('星石', 'Starstones') + '">+' + a.stars + '</span>' : '') + (a.gold ? '<span><img src="ui/coin.svg?v=1" alt="' + L('金幣', 'Gold') + '">+' + a.gold + '</span>' : '') + (k === 'win' && a.streak > 1 ? '<span>🔥 ' + a.streak + L(' 連勝', ' in a row') + '</span>' : '') + '</div>' + rankHtml(x).replace('</b>', (a.pts ? ' <em>' + (a.pts > 0 ? '+' : '') + a.pts + '</em>' : '') + '</b>') +
        (a.rankUp ? '<div class="wUp"><b>' + L('升段！', 'Rank up!') + ' ' + RANKS[a.rankUp][en() ? 1 : 0] + '</b><span>' + L('獎勵：星石 ', 'Reward: Starstones ') + a.rankStars + L('、', ', ') + nm(TX.relicOf(a.rankRelic)) + '</span></div>' : '')) +
      (k === 'lose' && !a.practice ? '<button type="button" class="gold wRev" data-wg-end="revenge">' + L('復仇，贏回來', 'Win it back') + '</button>' : '') +
      '<button type="button" class="' + (k === 'lose' && !a.practice ? '' : 'gold') + '" data-wg-end="table">' + L('再賭一場', 'Next wager') + '</button><div class="two">' + btn('log', L('戰報', 'Log')) + btn('leave', L('回主畫面', 'Home')) + '</div></div></div>';
  }
  document.addEventListener('click', async (e) => { const b = e.target.closest?.('[data-wg-end]'); if (b) { const foe = b.dataset.wgEnd === 'revenge' ? R().board.find((o) => o.grudge)?.id : null; await act('leave'); open(foe); } });
  return { open, toss, relicCard, endHtml, vsLabel, chip, icon, ready, rankInfo, who };
})();
