'use strict';
/* 第一章的逐步教學：每一關只教一件事，一張小卡、一顆按鈕，看過就不再出現（存在 me.coach）。
   1-1 是 moon-v3.js 的七步教學；這裡接著教 1-2 月相、1-3 反應、1-4 連攜、1-5 首領。
   已經打過第一章的玩家，下一場戰鬥會看到一次「月相改版」。文字要改就改 LESSONS。 */
window.Coach = (() => {
  const en = () => !!window.I18n?.isEn?.(), L = (z, e) => (en() ? e : z);
  const LESSONS = [
    { id: 'moon', at: 1, old: true, el: '.journey .tacBar', zh: ['看月亮出牌', '月亮每 2 回合換一次。屬性和月相一樣的牌，攻擊 +50%。右邊是下一個月相，強的牌可以留到那時候。'], en: ['Play with the moon', 'The moon changes every 2 turns. Cards of its elements hit 50% harder. The next moon is on the right, so save a strong card for it.'] },
    { id: 'react', at: 2, el: '#f2 .tChips', zh: ['兩種屬性，引爆反應', '打中怪物會留下屬性印記。再用搭檔屬性打一次就會引爆。你的英雄兩種屬性都有，看卡片左上角的圖示。'], en: ['Two elements, one reaction', 'A hit leaves an element mark. Hit again with its partner element to set off a reaction. Your hero has both: look at the icon on each card.'] },
    { id: 'chain', at: 3, el: '#f2 .tChips', zh: ['反應之後，接連攜', '引爆反應後別停手，趁敵人還沒恢復再打一下，會接成連攜。用過的連攜會被看穿一回合，換一種接。點上面的 ? 看全部三種。'], en: ['After a reaction, chain it', 'Do not stop after a reaction: strike again before the enemy recovers to form a chain. It sees through a used chain for a turn, so switch. Tap ? for all three.'] },
    { id: 'king', at: 4, el: '.journey .tell', zh: ['打破護膜', '第 3 回合牠會長出護膜，第 4 回合用力壓下來。把護膜打破，重壓就散了。半血後會分裂，先集中打倒一隻。'], en: ['Tear the film', 'On turn 3 it grows a film of slime, and on turn 4 it slams. Tear the film and the slam falls apart. At half health it splits: finish one side first.'] }
  ];
  let box = null, cur = null;
  const vis = (e) => { const r = e?.getBoundingClientRect(); return !!r && r.width > 4 && r.height > 4; };
  function lesson() {
    const r = S?.room, g = r?.game;
    if (!r || r.mode !== 'quest' || r.phase !== 'play' || r.wager || !g?.enemy || g.t !== 1 || !window.Tactics?.isV4?.(g) || !S.me.guidedOnboardingV1Done) return null;
    const seen = S.me.coach || {}, veteran = (S.me.journey?.open || 0) >= 5;
    if (seen.off) return null;
    return LESSONS.find((x) => !seen[x.id] && (r.quest === x.at || (x.old && veteran && r.quest >= 0))) || null;
  }
  const busy = () => window.BattleShow?.playing || window.FX?.busy?.() || document.querySelector('dialog[open],#opening,.cardSheet,#episode[open]') || (document.getElementById('moonGuide') && !document.getElementById('moonGuide').hidden) || (document.getElementById('cdTour') && !document.getElementById('cdTour').hidden);
  function close(all) {
    const id = cur?.id; cur = null; if (box) box.hidden = true; if (!id) return;
    S.me.coach = { ...(S.me.coach || {}), [id]: 1, ...(all ? { off: 1 } : {}) };
    window.ClassDuelV3?.mutate((m) => { m.coach = { ...(m.coach || {}), [id]: 1, ...(all ? { off: 1 } : {}) }; });
  }
  function draw() {
    const x = cur, t = x && document.querySelector(x.el);
    if (!x || !vis(t)) { if (box) box.hidden = true; return; }
    if (!box) {
      box = document.createElement('div'); box.id = 'cdCoach'; box.hidden = true;
      box.innerHTML = '<i class="cRing"></i><div class="cCard" role="dialog" aria-live="polite"><header><small></small><button type="button" class="cOff"></button></header><b></b><p></p><footer><button type="button" class="cOk"></button></footer></div>';
      box.querySelector('.cOk').onclick = () => { window.DuelFXControl?.play?.('tap'); close(false); };
      box.querySelector('.cOff').onclick = () => close(true);
      document.body.append(box);
    }
    const [h, p] = en() ? x.en : x.zh, c = box.querySelector('.cCard');
    box.querySelector('small').textContent = L('第一章小課 ', 'Lesson ') + (LESSONS.indexOf(x) + 1) + '/' + LESSONS.length;
    box.querySelector('.cOff').textContent = L('不用教我', 'No lessons'); box.querySelector('.cOk').textContent = L('知道了', 'Got it');
    c.querySelector('b').textContent = h; c.querySelector('p').textContent = p; box.hidden = false;
    const r = t.getBoundingClientRect(), W = innerWidth, H = innerHeight, k = box.querySelector('.cRing');
    k.style.cssText = 'left:' + (r.left - 4) + 'px;top:' + (r.top - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + (r.height + 8) + 'px';
    // The card sits over the hand, so both fighters and the lit part stay in view.
    const hand = document.querySelector('.journey .fightTop.command, .journey .hand')?.getBoundingClientRect();
    c.style.left = Math.round((W - c.offsetWidth) / 2) + 'px';
    c.style.top = Math.round(Math.max(r.bottom + 10, Math.min(H - c.offsetHeight - 8, hand ? hand.top : H))) + 'px';
  }
  function check() { if (cur) { if (S?.room?.phase !== 'play') { cur = null; if (box) box.hidden = true; } else if (busy()) { if (box) box.hidden = true; } else draw(); return; } if (!busy()) { cur = lesson(); if (cur) draw(); } }
  setInterval(() => { try { if (typeof S !== 'undefined' && S) check(); } catch (_) {} }, 300);
  addEventListener('resize', () => { if (cur) draw(); });
  return { LESSONS, check, get at() { return cur?.id || null; }, replay: () => window.ClassDuelV3?.mutate((m) => { m.coach = {}; }) };
})();
