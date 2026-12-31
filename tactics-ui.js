'use strict';
/* 策略玩法的畫面：月相與相剋列、敵人印記、職業資源、卡牌屬性標示、規則說明。 */
window.TacticsUI = (() => {
  const TX = window.Tactics;
  const en = () => !!window.I18n?.isEn?.();
  const L = (z, e) => (en() ? e : z);
  const ico = (el) => TX.EL[TX.norm(el)]?.[0] || '';
  const nm = (el) => { const x = TX.EL[TX.norm(el)]; return x ? x[en() ? 2 : 1] : ''; };
  const pn = (p) => (en() ? p.en : p.zh);

  // What hurts this element more. The map, the stage page, the battle and the defeat tips all read this one list.
  const weakOf = (el) => TX.matchup(el).weak;
  const weakHtml = (el) => weakOf(el).map((k) => '<span class="tWeak">' + ico(k) + nm(k) + '</span>').join(' ');
  const weakText = (el) => weakOf(el).map(nm).join(L('或', ' or '));
  // V4 strip: this moon, what it does, how many turns are left, and the moon after it.
  function bar4(g) {
    const x = TX.moonAt(g), y = TX.moonNext(g), n = TX.moonLeft(g);
    return '<button type="button" class="tacBar v4' + (n === window.MoonConfig.turns && g.t > 1 ? ' rise' : '') + '" data-do="tactics" aria-label="' + L('現在是' + x.zh + '，再 ' + n + ' 回合換成' + y.zh + '。' + x.fz + '。點一下看說明', x.en + ' moon, ' + y.en + ' in ' + n + '. ' + x.fe + '. Tap for rules') + '"><span class="tRow"><span class="tMoon now"><b>' + x.ico + '</b><i>' + pn(x) + '</i><em>' + x.els.map(ico).join('') + '</em><u>+50%</u></span><s>›</s><span class="tMoon next"><small>' + L('再 ' + n + ' 回合', n > 1 ? 'in ' + n + ' turns' : 'next turn') + '</small><b>' + y.ico + '</b><i>' + pn(y) + '</i><em>' + y.els.map(ico).join('') + '</em></span><q>?</q></span><span class="tFx">' + L(x.fz, x.fe) + '</span></button>';
  }
  // Always-visible strip: this turn's moon plus the next two. The reaction pairs are one tap away, behind "?".
  function bar(g) {
    if (TX.isV4(g)) return bar4(g);
    const moons = [0, 1, 2].map((i) => { const x = TX.moonAt(g, i);
      return '<span class="tMoon' + (i ? '' : ' now') + '"><b>' + x.ico + '</b>' + (i ? '' : '<i>' + pn(x) + '</i>') + '<em>' + x.els.map(ico).join('') + '</em>' + (i ? '' : '<u>+50%</u>') + '</span>'; }).join('<s>›</s>');
    return '<button type="button" class="tacBar" data-do="tactics" aria-label="' + L('月相與屬性相剋表，點一下看說明', 'Moon phase and element chart. Tap for rules') + '"><span class="tRow">' + moons + '<q>?</q></span></button>';
  }
  function foe(g) {
    const e = g.enemy, c = [];
    if (g.rv) {
      const pips = (n, max, s) => '<span class="rvPips">' + Array.from({ length: max }, (_, i) => '<i class="' + (i < n ? 'on ' : '') + s + '"></i>').join('') + '</span>';
      c.push('<span class="tChip rv" role="img" aria-label="' + L('對手能量 ' + g.rv.en + '，大招 ' + g.rv.charge + '／3', 'Rival energy ' + g.rv.en + ', ultimate ' + g.rv.charge + ' of 3') + '">⚡' + pips(g.rv.en, 3, 'e') + '💥' + pips(g.rv.charge, 3, 'u') + '</span>');
    }
    if (e.mark) { const p = TX.pairOf(e.mark), n = TX.partner(e.mark); c.push('<span class="tChip mark">' + ico(e.mark) + L('印記，打', ' + ') + ico(n) + '→' + pn(p) + '</span>'); }
    if (e.burn) c.push('<span class="tChip hot">🔥' + L('燃燒 ', 'Burn ') + e.burn + '</span>');
    if (e.shock) c.push('<span class="tChip zap">⚡' + L('感電', 'Shocked') + '</span>');
    if (TX.isV4(g)) {
      if (g.sanct) c.push('<span class="tChip good">🛡️' + L('聖域 −30%', 'Sanctuary −30%') + '</span>');
      for (const id of Object.keys(TX.CHAINS)) if (TX.seenThrough(g, id)) c.push('<span class="tChip seen">👁 ' + L('看穿 ', 'Sees ') + pn(TX.CHAINS[id]) + '</span>');
    }
    if (weakOf(e.el).length) c.push('<span class="tChip">' + L('怕 ', 'Weak ') + weakOf(e.el).map(ico).join('') + '</span>');
    return '<div class="tChips">' + c.join('') + '</div>';
  }
  function mech(u) {
    const m = TX.mechView(u); if (!m) return '';
    let v = '';
    if (m.k === 'summoner') v = (m.fam.length ? m.fam.map((t) => '🌙' + t).join(' ') + ' · ' : '') + m.step + '/3';
    else if (m.k === 'knight') v = m.on ? '<b class="rdy">' + L('攻擊 +4', 'ATK +4') + '</b>' : L('護甲 5 啟動', 'needs 5 Armor');
    else if (m.k === 'berserker') v = L('攻擊 +', 'ATK +') + m.n;
    else if (m.k === 'archer') v = m.n ? '<b class="rdy">' + L('首擊 +4 穿甲', '+4 pierce') + '</b>' : L('已用', 'used');
    else if (m.ready) v = '<b class="rdy">' + L('下一擊 ×2', 'Next hit ×2') + '</b>';
    else v = Array.from({ length: m.max }, (_, i) => '<i class="' + (i < m.n ? 'on' : '') + '"></i>').join('');
    return '<div class="tMech" title="' + (en() ? m.de : m.dz) + '"><small>' + (en() ? m.en : m.zh) + '</small>' + v + '</div>';
  }
  // Extra marks on a hand card.
  function cardParts(u, key, g) {
    const el = TX.cardEl(u.cl, key), f = TX.view(u, key, g), hit = !!f?.d, lv = TX.lvOf(u, key), n = TX.playsOf(u, key);
    const react = hit && TX.reacts(g.enemy, el) ? TX.pairOf(el) : null, moon = hit && TX.moonHas(g, el);
    const pips = f?.curse || f?.once || f?.purify ? '' : '<span class="tUp lv' + lv + '">' + Array.from({ length: 6 }, (_, i) => '<i class="' + (i < n ? 'on' : '') + '"></i>').join('') + '</span>';
    return { f, el, lv, cls: (react ? ' tReact' : '') + (moon ? ' tMoonlit' : '') + (f?.curse ? ' tCurse' : '') + (lv === 2 ? ' tAwake' : ''),
      html: (el ? '<span class="tEl" title="' + nm(el) + '">' + ico(el) + '</span>' : '') + (react ? '<span class="tTag">' + pn(react) + '</span>' : moon ? '<span class="tTag moon">' + L('月相', 'Moon') + '</span>' : '') + pips,
      suffix: lv === 2 ? L('·覺醒', ' ★') : lv === 1 ? '＋' : '' };
  }
  function sheet(u, key, g) {
    const c = cardParts(u, key, g), p = c.el && TX.pairOf(c.el), out = [];
    if (c.f?.curse) return L('打出它會花 1 能量把它燒掉。留在手上，每回合結束扣 2 生命。', 'Play it to burn it for 1 Energy. In hand it costs 2 HP each turn end.');
    if (c.el) out.push(ico(c.el) + nm(c.el) + L('屬性：', ': ') + (TX.reacts(g.enemy, c.el) ? L('現在打會觸發「' + p.zh + '」：' + p.dz, 'triggers ' + p.en + ' now: ' + p.de)
      : L('留下印記，再用 ', 'leaves a mark; follow with ') + ico(TX.partner(c.el)) + nm(TX.partner(c.el)) + L(' 觸發「' + p.zh + '」', ' for ' + p.en)));
    if (c.f?.d && TX.moonHas(g, c.el)) out.push(TX.moonAt(g).ico + L('月相加成：傷害 +50%', 'Moon boost: +50% damage'));
    if (!c.f?.once && !c.f?.purify) { const n = TX.playsOf(u, key), need = TX.LV_AT[c.lv];
      out.push(need ? L('再打 ' + (need - n) + ' 次' + (c.lv ? '覺醒' : '升級成＋'), (need - n) + ' more plays to ' + (c.lv ? 'awaken' : 'upgrade')) : L('已覺醒：效果最強', 'Awakened: max power')); }
    return out.join('<br>');
  }
  // Rules page for the V4 moon and chains, in the order a new player needs them.
  function help4(g) {
    const now = TX.moonAt(g), el = (x) => x.els.map((k) => ico(k) + nm(k)).join(' ');
    return '<h3>' + L('月相', 'Moon phases') + '</h3><p>' + L('每個月相維持 2 回合，上面看得到下一個。屬性符合月相，攻擊傷害 +50%，敵人也一樣。', 'Each phase lasts 2 turns and the strip shows the next one. Matching elements hit 50% harder, for enemies too.') + '</p><p>' + L('從第二章開始，怪物也會借用月亮：滿月時打得更痛，下弦時會長護甲。意圖標籤上的數字已經算進去了。', 'From chapter 2 monsters borrow the moon as well: they hit harder under a full moon and grow armor while it wanes. The number on their plan already includes it.') + '</p>' +
      TX.MOON.map((x) => '<div class="tHelpPair' + (x === now ? ' live' : '') + '"><b>' + x.ico + pn(x) + '</b><span><strong>' + el(x) + '</strong>' + L(x.fz, x.fe) + '</span></div>').join('') +
      '<h3>' + L('連攜', 'Chains') + '</h3><p>' + L('每種連攜一回合一次。用過以後敵人會看穿它一回合，首領還會甩掉身上的印記，所以要換著用。', 'Each chain works once a turn. The enemy then sees through it for one turn, and bosses shake off their mark, so mix them.') + '</p>' +
      Object.values(TX.CHAINS).map((x) => '<div class="tHelpPair"><b>' + x.ico + pn(x) + '</b><span>' + (en() ? x.de : x.dz) + '<br><small>' + (en() ? x.ce : x.cz) + '</small></span></div>').join('');
  }
  function help(g) {
    const u = g?.p?.[0], m = u && TX.mechView(u), mk = g?.enemy?.mark;
    const pairs = TX.PAIRS.map((p) => '<div class="tHelpPair' + (mk && (p.a === mk || p.b === mk) ? ' live' : '') + '"><b>' + ico(p.a) + nm(p.a) + ' ↔ ' + ico(p.b) + nm(p.b) + '</b><span><strong>' + pn(p) + '</strong>' + (en() ? p.de : p.dz) + '</span></div>').join('');
    const moons = TX.MOON.map((x) => '<span class="tChip">' + x.ico + pn(x) + ' ' + x.els.map(ico).join('') + '</span>').join('');
    return '<div class="tHelp">' + (g?.rv ? '<h3>' + L('對手怎麼打', 'How rivals play') + '</h3><p>' + L('你們一人一張輪流出。對手每輪也有 3 點能量（⚡），大招（💥）三格滿了才能用。他會看你的生命、護甲、閃避和月相改變打法：你一直疊盾，他就用穿透；你要引爆反應，他會抹掉印記。他看不到你的手牌。', 'You take turns, one card each. Rivals also get 3 Energy (⚡) a round, and need all three 💥 for their ultimate. They react to your health, armor, dodges and the moon: stack shields and they pierce; line up a reaction and they wipe the mark. They cannot see your hand.') + '</p>' : '') + '<h3>' + L('元素反應', 'Reactions') + '</h3><p>' + L('先用一個屬性打，敵人會留下印記；再用配對的屬性打就觸發。先後順序都可以。', 'Hit with one element to leave a mark, then hit with its partner to react. Either order works.') + '</p>' + pairs +
      (g && !TX.isV4(g) ? '<h3>' + L('月相', 'Moon phases') + '</h3><p>' + L('每回合換一次。符合月相的屬性，攻擊傷害 +50%，敵人也一樣。', 'Changes every turn. Matching elements deal +50% damage, and so do enemies.') + '</p><div class="tChips">' + moons + '</div>' : help4(g || { t: 1, moon0: 0 })) +
      (m ? '<h3>' + L('你的職業：', 'Your class: ') + pn(m) + '</h3><p>' + (en() ? m.de : m.dz) + '</p>' : '') +
      '<h3>' + L('升級與覺醒', 'Upgrades') + '</h3><p>' + L('一場戰鬥裡，同一種卡打 3 次變「＋」，打 6 次「覺醒」。常用的卡會累積熟練度：累計 30 次，之後每場開局進度 +1；累計 80 次，開局 +2。', 'In one battle, 3 plays of a card make it ＋ and 6 awaken it. Lifetime plays count too: 30 total gives +1 head start, 80 gives +2.') + '</p>' +
      '<h3>' + L('詛咒與淨化', 'Curses') + '</h3><p>' + L('有些敵人會把詛咒塞進你的牌庫。回合結束還在手上，每張扣 2 生命。花 1 能量可以燒掉，用「月光淨化」會變成 0 費的月光碎片。', 'Some enemies shuffle curses into your deck. Each one in hand costs 2 HP at turn end. Burn it for 1 Energy, or purify it into a free Moon Shard.') + "</p></div>";
  }
  // One plain line on what the rival is up to, so their play can be read and answered.
  const think = (g) => (g.wait ? L('擲硬幣中…', 'Tossing the coin...') : g.next?.why ? '「' + g.next.why[en() ? 1 : 0] + '」' : L('「這輪我出完了，換你。」', 'Done this round. Your move.'));
  return { weakOf, weakHtml, weakText, think, bar, foe, mech, cardParts, sheet, help, ico, nm, L };
})();
