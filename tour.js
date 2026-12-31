'use strict';
/* 新手教學：竇仕帶路，10 章，每章都讓玩家點真的按鈕。接在第一場戰鬥教學（moon-v3.js）之後。
   進度存在 me.tour = { on, done: [] }，獎勵由 local-engine.js 的 op 'tour' 發放。 */
window.Tour = (() => {
  const en = () => !!window.I18n?.isEn?.();
  const L = (z, e) => (en() ? e : z);
  const $ = (s, r = document) => r.querySelector(s);
  const vis = (e) => { if (!e || !e.isConnected) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && c.display !== 'none'; };
  const home = (k) => '#v3Home [data-v3h="' + k + '"]';
  const nav = (k) => '#v3Home .v3NavBtn[data-v3h="' + k + '"]';
  // [selector, title zh, title en, text zh, text en, options]. tap: the player presses the real button to go on.
  const CH = [
    { id: 'home', ico: '🏠', zh: '主畫面', en: 'Home', steps: [
      ['', '我是竇仕，送外送的', "I'm Dou Shi. I deliver.", '月亮碎了以後，訂單變很多。我順路，帶你把這裡走一遍。每章不到一分鐘，走完有小費。', 'Business picked up after the moon broke. I am going your way, so let me show you around. Each chapter takes under a minute, and there is a tip at the end.'],
      ['#v3Home .v3StarPill', '星石', 'Starstones', '召喚角色用的。打贏、簽到、解任務都會給。給得不多，省著花。', 'You summon heroes with these. Wins, check-ins and quests pay them out. They are scarce, so spend with care.'],
      ['#v3Home .hmTable, #v3Home .hmWager', '遺物對決', 'Relic Duel', '這裡最熱鬧。每位對手都守著一件遺物，打贏就是你的，輸了也不會少東西。等一下帶你去。', 'The liveliest spot in town. You and a rival each stake a relic, and the winner takes both. We will sit down there shortly.'],
      ['#v3Home .v3Bottom', '下面這排', 'The bottom bar', '角色、召喚、商城都在這。迷路就按「主畫面」，我也是這樣找路的。', 'Heroes, Summon and Shop live here. Lost? Tap Home. That is how I find my way too.'],
    ] },
    { id: 'summon', ico: '✨', zh: '召喚', en: 'Summon', steps: [
      [nav('summon'), '找新夥伴', 'Find new friends', '點「召喚」。', 'Tap Summon.', { tap: 1 }],
      ['#v3GachaDlg [data-v3pull="1"]', '單抽和十連', 'One or ten', '有召喚券就先用券，沒有才花星石。十連會比單抽十次便宜一點。', 'Tickets are used first, then Starstones. Ten at once costs a little less than ten singles.'],
      ['#v3GachaDlg .v3PityBox', '保底', 'Guarantee', '運氣差也有底線：抽到這裡寫的次數，一定會來一個。抽到重複的角色會變成碎片，拿去升星。', 'Bad luck has a limit: reach the number shown here and one is guaranteed. Duplicates turn into shards for star-ups.'],
      ['#v3GachaDlg .v3Close', '先存著也行', 'No rush', '不急著抽。點 ✕ 關掉，我們繼續走。', 'You do not have to pull now. Tap ✕ and we move on.', { tap: 1 }],
    ] },
    { id: 'heroes', ico: '🧙', zh: '角色', en: 'Heroes', steps: [
      [nav('heroes'), '你的人', 'Your people', '點「角色」，看看你有誰。', 'Tap Heroes to see who you have.', { tap: 1 }],
      ['dialog[open] .v3HeroCard:not(.locked)', '打開一位', 'Open one', '亮的是你的，灰的還沒來。點這位進去看。', 'Bright cards are yours; grey ones have not shown up yet. Tap this one.', { tap: 1 }],
      ['dialog[open] .v3StatGrid', '能力', 'Stats', '生命、攻擊、防禦都在這。', 'Health, attack and defense are here.'],
      ['dialog[open] .v3SkillIconStrip', '四招', 'Four skills', '普攻、技能、被動、奧義。點圖示看說明，按 ▲ 花金幣升級。', 'Basic, skill, passive and ultimate. Tap an icon to read it; press ▲ to level it with gold.'],
      ['dialog[open] .cdStarUp', '升星', 'Star up', '集滿碎片就能升星，生命和攻擊都會變高。每一星要的碎片越來越多。', 'Collect enough shards to add a star for more health and attack. Each star needs more than the last.'],
      ['dialog[open] .cineHero, dialog[open] [data-film]', '每個人都有祕密', 'Everyone has a secret', '月亮碎的那晚，大家都在現場。他們的影片就在這裡看。我的那段…你先別看。', 'Everyone was there the night the moon broke. Watch their films here. Mine... maybe later.'],
    ] },
    { id: 'team', ico: '🛡️', zh: '編隊', en: 'Team', steps: [
      [home('team'), '排隊伍', 'Line up', '點「編隊」。', 'Tap Team.', { tap: 1 }],
      ['dialog[open] .v3TeamSlots', '四個位置', 'Four slots', '最多放四位，第一位會站在主畫面。點隊員就能放下來。', 'Up to four heroes. The first one stands on your home screen. Tap a member to take them out.'],
      ['dialog[open] [data-v3auto]', '懶得排就按它', 'Or let it choose', '點「一鍵最強編隊」，它會挑戰力最高的。', 'Tap auto-fill and it picks your strongest.', { tap: 1 }],
    ] },
    { id: 'weapons', ico: '🗡️', zh: '武器', en: 'Weapons', steps: [
      [home('weapons'), '拿傢伙', 'Gear up', '點「武器」。', 'Tap Weapons.', { tap: 1 }],
      ['dialog[open] .v3HeroPickBar', '先選誰要拿', 'Pick who holds it', '每位英雄都有一把專屬武器，交給對的人效果最好。', 'Every hero has a signature weapon that works best in the right hands.'],
      ['dialog[open] [data-v3rec]', '自動挑', 'Quick equip', '點「一鍵推薦裝備」，幫他拿手上最合適的。', 'Tap this to equip the best fit you own.', { tap: 1 }],
      ['dialog[open] [data-v3wa="lvl"]', '升級', 'Level up', '用鍛造礦石升級。打贏冒險關卡就會掉，拆掉多的武器也有。', 'Weapon Ore levels it up. Stage wins drop it, and so do spare weapons, or check the Shop.'],
    ] },
    { id: 'wager', ico: '⚖️', zh: '遺物對決', en: 'Relic Duel', steps: [
      ['#v3Home .hmWager, #v3Home .hmTable', '來對決吧', 'Step in', '點這裡進去。這次先練習。', 'Tap to enter. This one is practice.', { tap: 1 }],
      ['#wagerDlg .wRank', '段位', 'Rank', '贏了會升段，升上去就不會掉。段位越高，對手越強，遺物也越好。', 'Wins raise your rank, and a rank is never lost. Higher ranks mean tougher rivals and better relics.'],
      ['#wagerDlg .wOpp', '挑對手', 'Pick a rival', '每張牌子都寫著對手、屬性、他守著哪件遺物。點這一位。', 'Each card shows the rival, their element and the relic they guard. Tap this one.', { tap: 1 }],
      ['#wagerDlg .wPrize', '打贏就拿走', 'Win and keep it', '打贏，這件遺物就是你的，每天最多 3 件。越稀有的遺物，守的人越強。輸了什麼都不會少。', 'Win and the relic is yours, up to 3 a day. Rarer relics have tougher keepers. Losing costs nothing.'],
      ['#wagerDlg [data-wg="go"]', '正式對決', 'The real duel', '準備好了就按這顆。每天可以打 20 場。', 'Press this when you are ready. You have 20 duels a day.'],
      ['#wagerDlg [data-wg="practice"]', '先練一場', 'Practice first', '點「練習」。', 'Tap Practice.', { tap: 1 }],
      ['.journey .tacBar', '月相和屬性', 'Moon and elements', '這排是月相：符合的屬性傷害 +50%，每回合會換，後面兩格是接下來的月相。點 ? 看屬性配對：先打一個屬性，再打它的搭檔，就會引爆反應。', 'This is the moon. Matching elements hit 50% harder; the next two icons are the moons to come. Tap ? for element pairs: hit with one, then its partner, to set off a reaction.', { battle: 1 }],
      ['.journey .tell', '偷看對手', 'Read the rival', '這裡寫著他下一張要出什麼，下面還有他在想什麼。他會看你的盾和閃避改打法，所以別每次都用同一招。', 'This shows their next card, and below it what they are thinking. They adapt to your shields and dodges, so mix it up.', { battle: 1 }],
      ['.journey .mullBtn', '手氣不好？', 'Bad hand?', '開局可以免費重抽一次。', 'You may redraw once for free at the start.', { battle: 1 }],
      ['.journey .hand', '換你了', 'Your turn', '你出一張，他就出一張。不想出了按「結束回合」，他會把剩下的出完。這場輸贏都沒關係，想走就按右上角撤退。', 'You play one, they play one. End Turn when done and they finish theirs. This one does not count; retreat is at the top right.', { battle: 1 }],
    ] },
    { id: 'relics', ico: '💍', zh: '遺物', en: 'Relics', steps: [
      ['#v3Home .hmWager, #v3Home .hmTable', '看看戰利品', 'Your spoils', '再點一次遺物對決。', 'Tap Relic Duel again.', { tap: 1 }],
      ['#wagerDlg .wTabs [data-id="bag"]', '遺物', 'Relics', '點「遺物」分頁。', 'Tap the Relics tab.', { tap: 1 }],
      ['#wagerDlg .wSet', '40 件，8 組', '40 relics, 8 sets', '每組五件都是婚禮當晚的證物。集滿一組會看到一段案情，還送召喚券。', 'Each set holds five clues from the wedding night. Finish one for a case note and a Hero Ticket.'],
      ['#wagerDlg [data-wg="equip"]', '戴起來', 'Wear one', '每位英雄能戴一件，只在冒險關卡有用。對決時大家都一樣，比的是腦袋。', 'Each hero wears one, and it works in adventure stages only. In a duel everyone is equal and wits decide.'],
      ['#wagerDlg .wBuy', '月痕', 'Moon Marks', '打輸或分解遺物會拿到月痕，可以在這裡換新的。', 'Losing a duel or breaking a relic gives Moon Marks. Trade them here.'],
    ] },
    { id: 'daily', ico: '📅', zh: '每日獎勵', en: 'Daily rewards', steps: [
      [home('checkin'), '先簽到', 'Check in', '點「簽到」。', 'Tap Check-in.', { tap: 1 }],
      ['dialog[open] [data-v3checkin]', '每天一次', 'Once a day', '點下去就領到了。每天來一次，七天一輪。', 'Tap to claim. Come back daily; rewards run in a seven-day cycle.', { tap: 1 }],
      ['#v3Home .hmWager, #v3Home .hmTable', '對決也有每日', 'Duels have dailies too', '再去遺物對決一下。', 'Back to Relic Duel for a moment.', { tap: 1 }],
      ['#wagerDlg .wTabs [data-id="day"]', '每日', 'Daily', '點「每日」分頁。', 'Tap the Daily tab.', { tap: 1 }],
      ['#wagerDlg .wDay', '今日寶物', "Today's treasure", '今天贏三場，這件就送你。半夜 12 點會換。', 'Win three today and it is yours. It changes at midnight.'],
      ['#wagerDlg .wBounty', '懸賞', 'Bounties', '每天三個小任務。全部做完蓋一枚章，七枚換一件史詩遺物。漏一天也不會歸零。', 'Three small jobs a day. Finish all for a stamp; seven stamps earn an Epic relic. Missing a day resets nothing.'],
      ['#wagerDlg .wShop', '寶物攤', 'The stall', '用月痕買，每天四件，賣完就沒了。', 'Four items a day for Moon Marks. Once sold, they are gone.'],
    ] },
    { id: 'story', ico: '🌙', zh: '冒險與劇情', en: 'Adventure & story', steps: [
      [home('adventure'), '出門辦案', 'On the case', '點「冒險」。', 'Tap Adventure.', { tap: 1 }],
      ['dialog[open] .pathNode.current, dialog[open] .pathNode', '一關一關打', 'Stage by stage', '進場要花月光值，一般 5 點，首領 10 點，每 6 分鐘回 1 點。打贏有金幣，還有機會拿到遺物。', 'Entry costs Stamina: 5, or 10 for bosses. One point returns every 6 minutes. Wins pay gold, and sometimes a relic.'],
      ['', '那十秒發生了什麼？', 'What happened in those ten seconds?', '主線就在查這件事。每過一關，多一段影片，線索在裡面。看漏了，選單的「主線劇情」都能重看。', 'That is the main story. Each stage unlocks a film with clues in it. Missed one? Replay it from Main Story in the menu.'],
    ] },
    { id: 'more', ico: '🧰', zh: '商城與選單', en: 'Shop & menu', steps: [
      [nav('shop'), '商城', 'Shop', '點「商城」看一眼。', 'Tap Shop for a quick look.', { tap: 1 }],
      ['#v3ShopDlg .v3ShopTabs', '三個貨架', 'Three shelves', '主畫面光暈、養成素材、頭像和背景。都用金幣或星石買，不用花錢。', 'Home glow, materials, and avatars with backgrounds. All paid with Gold or Starstones, never real money.'],
      ['#v3ShopDlg .v3X', '走吧', 'Moving on', '點 ✕ 關掉。', 'Tap ✕ to close.', { tap: 1 }],
      ['#v3Home .v3MenuBtn', '其他都在選單', 'The rest is in the menu', '點右上角 ☰。', 'Tap ☰ at the top right.', { tap: 1 }],
      ['dialog[open] .v3MenuRow[data-v3h="quests"]', '每日任務和信箱', 'Quests and mail', '有紅點就是有東西可以領。', 'A red dot means something is waiting for you.'],
      ['dialog[open] .v3MenuRow[data-v3locked]', '還沒開的玩法', 'Locked modes', '切磋、首領挑戰、經典討伐，照著冒險進度會一個一個打開。', 'Arena, World Boss and Dungeon open up as you progress in Adventure.'],
      ['dialog[open] .v3MenuRow[data-v3h="settings"]', '設定', 'Settings', '聲音、語言、畫質在這裡調。', 'Sound, language and graphics are here.'],
      ['dialog[open] .v3MenuRow[data-v3h="tour"]', '忘了再來找我', 'Forgot something?', '想重看哪一章，點這裡就好。外送員隨叫隨到。', 'Replay any chapter from here. A courier always comes when called.'],
    ] },
  ];
  let cur = null, step = 0, el = null, timer = 0, since = 0, lastKey = '', card = '';
  const st = () => { const t = S?.me?.tour; return t && Array.isArray(t.done) ? t : { on: false, ...t, done: [] }; };
  const next = () => CH.findIndex((c) => !st().done.includes(c.id));
  const closeAll = () => document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  const atHome = () => !!S?.me && !S.room && vis($('#v3Home'));
  const busy = () => !!(window.CinePlayer?.isOpen() || window.V3StoryPlayer?.isOpen() || window.MoonGuide?.active || window.BattleShow?.playing || window.FX?.busy?.() || $('#opening,#v3GachaAnim,.fx-summon') || $('#v3HeroIntroDlg')?.open || $('#heroShow')?.open);
  const host = () => [...document.querySelectorAll('dialog[open]')].pop() || document.body;

  function make() {
    el = document.createElement('div'); el.id = 'cdTour'; el.hidden = true;
    if (el.showPopover) el.setAttribute('popover', 'manual');
    el.innerHTML = '<i class="tb"></i><i class="tb"></i><i class="tb"></i><i class="tb"></i><i class="tHole"></i><div class="tCard" role="dialog" aria-live="polite"></div>';
    el.addEventListener('click', (e) => {
      e.stopPropagation(); const a = e.target.closest('[data-tour]')?.dataset.tour; if (!a) return;
      window.DuelFXControl?.play?.('tap');
      if (a === 'next') go(step + 1); else if (a === 'back') go(step - 1); else if (a === 'stop' || a === 'later') stop();
      else if (a === 'go') start(next()); else if (a === 'do') { const t = target(); t ? t.click() : go(step + 1); }
    });
  }
  function hide() { if (!el) return; el.hidden = true; try { if (el.matches(':popover-open')) el.hidePopover(); } catch (_) {} }
  function show() {
    if (!el) make(); const h = host();
    if (el.parentNode !== h) { h.append(el); lastKey = ''; }
    el.hidden = false; try { if (el.showPopover && !el.matches(':popover-open')) el.showPopover(); } catch (_) {}
  }
  const target = () => { const s = CH[cur]?.steps[step]; if (!s || !s[0]) return null; const h = s[5]?.battle || s[0].startsWith('#v3Home') ? document : host(); return [...h.querySelectorAll(s[0])].find(vis) || [...document.querySelectorAll(s[0])].find(vis) || null; };

  function start(i) {
    if (i < 0 || !CH[i]) return; closeAll(); cur = i; card = ''; go(0); clearInterval(timer); timer = setInterval(tick, 160);
  }
  function go(n) {
    if (cur == null) return; if (n < 0) n = 0;
    if (n >= CH[cur].steps.length) { finish(); return; }
    step = n; since = Date.now(); lastKey = '';
    // Steps on the home screen need every panel closed first.
    if (/^#v3Home/.test(CH[cur].steps[step][0])) closeAll();
    const t = target(); t?.scrollIntoView({ block: 'center', inline: 'center' }); tick();
  }
  async function finish() {
    const c = CH[cur], first = !st().done.includes(c.id), inFight = !!S.room; cur = null; clearInterval(timer); hide();
    await act('tour', { done: c.id });
    if (first) card = c.id;
    if (inFight) watch(); else { closeAll(); render(); if (first) offer(); else hub(); }
  }
  async function stop() { cur = null; card = ''; clearInterval(timer); hide(); await act('tour', { on: false }); }
  const tip = () => (next() < 0 ? L('全部走完了！小費：金幣 +100、', 'All done! Your tip: Gold +100, ') + (S.gotRelic ? (en() ? Tactics.relicOf(S.gotRelic).en : Tactics.relicOf(S.gotRelic).zh) + L('、', ', ') : '') + L('星石 +30。', 'Starstones +30.') : L('小費：金幣 +100。', 'Tip: Gold +100.'));
  function offer() { // card between chapters
    const i = next(), c = CH.find((x) => x.id === card); card = c ? c.id : ''; show(); lay(null);
    const fresh = !st().done.length;
    paint('of' + i + card, head(st().done.length + '/' + CH.length) + '<strong>' + (c ? L('「' + c.zh + '」完成', c.en + ' done') : L('接下來，認識這個世界', 'Now, meet the rest')) + '</strong><p>' + (c ? tip() + ' ' : '') +
      (i < 0 ? L('以後有問題，選單裡找得到我。去打一場遺物對決吧。', 'You can find me in the menu. Now go make some noise at the table.') : fresh ? L('你會打架了，很好。我是竇仕，送外送的。跟我走一圈，十站，每站都有小費。', 'You can fight. Good. I am Dou Shi, I deliver. Ten quick stops, and each one pays a tip.') : L('下一站：', 'Next stop: ') + CH[i].ico + ' ' + L(CH[i].zh, CH[i].en)) + '</p><footer>' +
      (i < 0 ? '<button type="button" class="tGo" data-tour="stop">' + L('出發', "Let's go") + '</button>' : '<button type="button" data-tour="later">' + L('先休息', 'Later') + '</button><button type="button" class="tGo" data-tour="go">' + L('走吧', "Let's go") + '</button>') + '</footer>');
    place(null);
  }
  const head = (n) => '<header><span class="tFace">' + (window.V3Heroes?.bustHtml?.(0, 'tBust') || '') + '</span><span class="tWho">' + L('竇仕', 'Dou Shi') + '<small>' + n + '</small></span>' + (cur != null ? '<button type="button" data-tour="stop">' + L('先不看', 'Skip') + '</button>' : '') + '</header>';
  function paint(key, html) { if (key === lastKey) return; lastKey = key; el.querySelector('.tCard').innerHTML = html; }

  function tick() {
    if (cur == null) return;
    const c = CH[cur], s = c.steps[step], o = s[5] || {};
    if (busy()) { hide(); since = Date.now(); return; }
    if (o.battle ? !S.room : S.room) { // left the fight early, or still on the way in
      if (o.battle && atHome() && Date.now() - since > 1500) { finish(); return; }
      hide(); return;
    }
    const t = target();
    if (s[0] && !t && Date.now() - since < 1200) { hide(); return; }
    if (s[0] && !t && !o.tap) { go(step + 1); return; } // this account has nothing to show here
    show();
    const r = t?.getBoundingClientRect();
    if (r && (r.bottom < 40 || r.top > innerHeight - 40)) t.scrollIntoView({ block: 'center' });
    const last = step === c.steps.length - 1;
    paint(c.id + step + !!t, head(c.ico + ' ' + L(c.zh, c.en) + ' · ' + (step + 1) + '/' + c.steps.length) + '<strong>' + L(s[1], s[2]) + '</strong><p>' + L(s[3], s[4]) + '</p><footer>' +
      (o.tap && t ? '<em>👆 ' + L('點亮起來的地方', 'Tap the lit spot') + '</em>' : '<button type="button" class="tGo" data-tour="next">' + (last ? L('這站完成', 'Done here') : L('下一步', 'Next')) + '</button>') + '</footer>');
    lay(t, !!o.tap); place(t);
  }
  // Four shades leave a real gap, so the lit button itself takes the tap.
  function lay(t, open) {
    const W = innerWidth, H = innerHeight, b = el.querySelectorAll('.tb'), hole = el.querySelector('.tHole');
    const r = t?.getBoundingClientRect(), p = 6, x = r ? Math.max(0, r.left - p) : 0, y = r ? Math.max(0, r.top - p) : 0, x2 = r ? Math.min(W, r.right + p) : 0, y2 = r ? Math.min(H, r.bottom + p) : 0;
    [[0, 0, W, r ? y : H], [0, y, x, y2 - y], [x2, y, W - x2, y2 - y], [0, y2, W, r ? H - y2 : 0]].forEach((q, i) => { b[i].style.cssText = 'left:' + q[0] + 'px;top:' + q[1] + 'px;width:' + Math.max(0, q[2]) + 'px;height:' + Math.max(0, q[3]) + 'px'; });
    hole.style.cssText = r ? 'left:' + x + 'px;top:' + y + 'px;width:' + (x2 - x) + 'px;height:' + (y2 - y) + 'px;pointer-events:' + (open ? 'none' : 'auto') : 'display:none';
  }
  function place(t) {
    const c = el.querySelector('.tCard'), W = innerWidth, H = innerHeight, w = c.offsetWidth, h = c.offsetHeight; let x = (W - w) / 2, y = (H - h) / 2;
    if (t) {
      const r = t.getBoundingClientRect(), g = 16; x = Math.max(8, Math.min(W - w - 8, r.left + r.width / 2 - w / 2));
      if (H - r.bottom >= h + g) y = r.bottom + g; else if (r.top >= h + g) y = r.top - g - h; else y = r.top + r.height / 2 < H / 2 ? H - h - 10 : 10;
    }
    c.style.left = Math.round(x) + 'px'; c.style.top = Math.round(Math.max(8, y)) + 'px';
  }
  document.addEventListener('click', (e) => {
    if (cur == null || !CH[cur].steps[step][5]?.tap || !el || el.hidden) return;
    const t = target(); if (!t || !(t === e.target || t.contains(e.target))) return;
    const at = cur + ':' + step; since = Date.now() + 400; setTimeout(() => { if (cur != null && at === cur + ':' + step) go(step + 1); }, 420);
  }, true);

  // ---- start by itself once, for players who just finished the first battle ----
  let w = 0;
  function watch() { clearInterval(w); w = setInterval(() => { if (cur != null) return; if (!st().on) { clearInterval(w); return; } if (atHome() && !busy() && !$('dialog[open]') && S.me.owned?.length && S.me.guidedOnboardingV1Done) { clearInterval(w); offer(); } }, 500); }
  const _act = act;
  act = async function (op, ...a) { const r = await _act(op, ...a); if (op === 'guidedDone' && st().on) watch(); return r; };
  setTimeout(watch, 1500);

  function hub() {
    closeAll(); let d = $('#tourHub');
    if (!d) { d = document.createElement('dialog'); d.id = 'tourHub'; d.className = 'v3Dlg'; document.body.append(d);
      d.addEventListener('click', async (e) => { if (e.target === d || e.target.closest('[data-x]')) { d.close(); return; } const b = e.target.closest('[data-ch]'); if (!b) return; d.close(); if (b.dataset.ch === 'fight') { battle = true; try { await handle('replayTutorial'); } finally { battle = false; } } else start(Number(b.dataset.ch)); }); }
    const done = st().done, row = (k, ico, n, ok, sub) => '<button type="button" class="tRowBtn' + (ok ? ' ok' : '') + '" data-ch="' + k + '"><i>' + ico + '</i><b>' + n + '</b><small>' + sub + '</small></button>';
    d.innerHTML = '<div class="v3Panel cdStagePanel" role="document" tabindex="-1" autofocus><header class="v3PHead"><h2>' + L('新手教學', 'Tutorial') + '</h2><button type="button" class="v3X" data-x aria-label="' + L('關閉', 'Close') + '">✕</button></header><div class="v3PBody"><p class="wNote dim">' + L('第一次看完每章有金幣 100，十章全看完多送一件稀有遺物和星石 30。', 'First time through, each chapter pays 100 gold. Finish all ten for a Rare relic and 30 Starstones.') + '</p><div class="tList">' +
      row('fight', '⚔️', L('第一場戰鬥', 'First battle'), S.me.tutorialDone, L('重打一次', 'Replay')) + CH.map((c, i) => row(i, c.ico, L(c.zh, c.en), done.includes(c.id), done.includes(c.id) ? L('看過了', 'Done') : L('金幣 100', '100 gold'))).join('') + '</div></div></div>';
    d.showModal();
  }
  let battle = false;
  const _handle = handle;
  handle = async function (a, ...r) { if (a === 'replayTutorial' && !battle) { hub(); return; } return _handle(a, ...r); };
  return { hub, start, stop, CH, progress: () => st().done.length + '/' + CH.length, get at() { return cur == null ? null : [CH[cur].id, step]; } };
})();
