'use strict';
// Replay a single already-resolved action on the previous board. This adapter
// knows about visible combat cues, never the save, deck order or RNG.
window.BattleShow = (() => {
  const fx = window.CDFX;
  const sound = key => window.DuelFXControl?.play(key);
  const unit = i => board.querySelector('#f'+i);
  const face = i => unit(i)?.querySelector('.frame');
  const enabled = () => !document.body.classList.contains('v3-no-battlefx')
    && window.DuelFXControl?.level() !== 0;
  const legacy = cl => Duel.C[cl]?.legacyEl || Duel.C[cl]?.el;
  let board = null, playing = false;

  function mount(room) {
    const next = fx && enabled() && room?.phase==='play' && !room.shield
      ? document.querySelector('main.journey,main.battle') : null;
    if (board===next) return;
    if (board) fx.unmount();
    board = next;
    if (!board) return;
    try {
      fx.mount(board);
      const g = room.game;
      if (g.enemy?.el && g.next?.big) fx.charging(face(2));
      g.p.forEach((u,i)=>face(i)?.classList.toggle('cdfx-frozen',u.frozen>=0));
    } catch (err) {
      console.warn('Battle effects unavailable',err);
      fx.unmount(); board=null;
    }
  }

  function kindFor(cl, card, hits) {
    const hero=Duel.C[cl]?.v3;
    if (card.name===hero?.skills.ultimate.nameZh || /^奧義/.test(card.name)) return 'ult';
    if (hits>1 || card.hits>1) return 'multi';
    if (!(card.d || hits)) return card.ar || card.dg ? 'guard' : 'buff';
    const top=Math.max(...Duel.C[cl].deck.map(k=>Duel.K[k]?.d||0));
    return card.d>=top ? 'heavy' : 'attack';
  }

  // Unknown move names fall back to the light 'bite', not the heavy 'slam'.
  function moveFor(intent) {
    if (/孢|毒|蛛絲/.test(intent.name) || intent.debuff==='poison') return 'spore';
    if (/咆哮|嚎叫|爆發|石殼|分裂|鎧/.test(intent.name)) return 'roar';
    if (/吐息|焰|噴|吐射|黏液|蛛網/.test(intent.name)) return 'spit';
    if (intent.big || /拳|錘|壓|彈跳|撞|踏/.test(intent.name)) return 'slam';
    return 'bite';
  }

  // Reflect the engine's recorded values in the existing meters on contact.
  function showMeter(i,{hp,ar}) {
    const meter=unit(i)?.querySelector('.meter');
    if(!meter)return;
    if(hp!=null){
      meter.setAttribute('aria-valuenow',hp);
      meter.querySelector('b').firstChild.nodeValue=String(hp);
      meter.querySelector('span').style.transform='scaleX('+hp/Number(meter.getAttribute('aria-valuemax'))+')';
    }
    if(ar!=null){
      const vitals=meter.closest('.vitals');
      vitals.classList.toggle('warded',ar>0);
      vitals.querySelector('.ward strong').textContent=ar;
    }
  }

  async function hit(i,from,h,heavy=false,isPlayer=false) {
    const target=face(i);
    if(h.dodge){ fx.pop(target,'閃避','b');return; }
    showMeter(i,h);
    if(h.block)sound('shield');
    if(h.amount)sound('hurt');
    await fx.damage(target,h.amount||0,{from,heavy,isPlayer,blocked:h.block||0,
      weak:!!h.edge,crit:!!h.crit});
  }

  async function cast(previous,ev) {
    const {i,key,hits,cue}=ev,cl=previous.p[i].cl,card=Duel.K[key];
    const foe=previous.enemy?2:1-i,recipient=ev.to??i;
    const from=face(i),offensive=!!(hits.length || card.d || cue.dodge);
    const to=face(offensive?foe:recipient),element=legacy(cl);
    const kind=kindFor(cl,card,hits.length);
    const name=window.I18n?.cardName(card.name)||card.name;
    const portrait=cl<100?'./bust-'+cl+'.webp':'✦';
    sound('flip');
    const onHit=async j=>{
      if(j===0){
        if(ev.units)ev.units.forEach((u,k)=>showMeter(k,u));
        if(cue.armor>0){ sound('shield');fx.pop(face(recipient),'護甲 +'+cue.armor,'b'); }
        if(cue.boost)fx.pop(face(recipient),'強化 +'+cue.boost,'s');
        if(cue.heal>0){sound('heal');fx.heal(face(recipient),cue.heal);}
        if(card.dg)fx.pop(from,'閃避準備','s');
        if(cue.dodge)fx.pop(face(foe),'閃避','b');
      }
      if(hits[j])await hit(foe,from,hits[j],kind==='heavy'||kind==='ult',!previous.enemy&&foe===0);
      if(j===Math.max(0,hits.length-1)){
        if(cue.drain>0){sound('heal');fx.heal(from,cue.drain);}
        if(ev.poison)fx.status(face(foe),'poison');
        if(ev.weak)fx.pop(face(foe),'削弱','d');
        if(ev.burn)fx.status(face(foe),'burn');
        if(cue.combo)fx.pop(from,window.I18n?.isEn()?cue.combo.en:cue.combo.zh,'s');
      }
    };
    // A support ultimate gets its portrait cut-in but never strikes an enemy.
    if(kind==='ult'&&!offensive)await fx.cutin(name,{element,face:portrait});
    await fx.skill({from,to,element,kind:kind==='ult'&&!offensive?'buff':kind,
      name,face:portrait,hits:hits.length||1,onHit});
  }

  async function monster(previous,g,ev) {
    const from=face(2),element=previous.enemy.el;
    const to=face(ev.impacts[0]?.i??0);
    fx.charging(from,false);
    await fx.banner(window.I18n?.t('魔物回合','Enemy Turn')||'魔物回合',true);
    await fx.monster(moveFor(ev.intent),{from,to,element,onHit:async()=>{
      showMeter(2,ev);
      if(ev.heal>0)fx.heal(from,ev.heal);
      if(ev.intent.shield)sound('shield');
      await Promise.all(ev.impacts.map(h=>hit(h.i,from,h,ev.intent.big,true)));
      for(const [i,u] of g.p.entries()){
        const before=previous.p[i];
        const impact=ev.impacts.find(h=>h.i===i);
        if(impact&&!impact.dodge&&ev.intent.debuff==='poison')
          fx.status(face(i),'poison');
        if(u.wk>before.wk)fx.pop(face(i),'削弱','d');
        if(before.frozen>=0)fx.status(face(i),'unfreeze');
        if(u.frozen>=0)fx.status(face(i),'freeze');
        if(u.web>=0)fx.pop(face(i),'蛛網','d');
      }
    }});
    if(g.next?.big && g.enemy.hp>0 && g.p.some(u=>u.hp>0))
      await fx.monster('charge',{from,to,element});
  }

  function duel(previous,g) {
    const {i,key,cue,delta}=g.last, foe=1-i;
    const old=previous.p[foe],target=g.p[foe];
    // Include piercing damage omitted from older cue amounts, bounded by
    // the actual HP change on this play (before the next turn's effects).
    let hp=old.hp,ar=old.ar,remaining=Math.max(0,-delta[foe]);
    const extra=Math.max(0,remaining-cue.hits.reduce((sum,h)=>sum+h.amount,0));
    const hits=cue.hits.map((h,j)=>{
      const amount=Math.min(remaining,h.amount+(j===0?extra:0));
      remaining-=amount; hp-=amount; ar-=h.block;
      return {...h,amount,hp,ar};
    });
    return {i,key,cue,hits,poison:target.ps>old.ps||(!cue.dodge&&Duel.K[key].ps&&target.hp>0),
      weak:target.wk>old.wk,burn:target.burn>old.burn};
  }

  async function play(prev,next,op,events) {
    if(!prev?.game||prev.phase!=='play'||prev.id!==next?.id||!next.game||
       !['play','bot','endTurn'].includes(op)||prev.seq===next.seq)return false;
    if(!fx)return false;
    if(!enabled())return true;
    if(!board?.isConnected)return false;
    const before=prev.game,g=next.game,stage=board;
    playing=true;
    stage.setAttribute('aria-busy','true');
    stage.inert=true;
    try {
      window.DuelFXControl.beginCast();
      stage.querySelector('.cdfx-banner')?.remove();
      stage.style.setProperty('--cd-speed',document.documentElement.dataset.battleSpeed||1);
      if(!g.enemy && g.last) {
        const event=duel(before,g);
        if(next.mode==='hunt'&&event.i===1){
          const from=face(1),to=face(0),card=Duel.K[event.key];
          const move=moveFor({name:card.name});
          await fx.monster(move,{from,to,element:legacy(g.p[1].cl),onHit:async()=>{
            if(event.cue.dodge)fx.pop(to,'閃避','b');
            for(const h of event.hits)await hit(0,from,h,false,true);
            if(event.poison)fx.status(to,'poison');
            if(event.cue.heal)fx.heal(from,event.cue.heal);
            if(event.cue.armor)fx.pop(from,'護甲 +'+event.cue.armor,'b');
          }});
        } else await cast(before,event);
      } else {
        for(const ev of events){
          if(ev.key)await cast(before,ev);
          else if(ev.tick)await hit(2,null,{amount:ev.tick,hp:ev.hp});
          else if(ev.intent)await monster(before,g,ev);
        }
        if(!events.length&&g.rescued&&!before.rescued)fx.heal(face(1),g.p[1].hp);
        if(g.enemy.phase2&&!before.enemy.phase2)await fx.banner('第二階段',true);
      }
      // Give the last impact time to read before the results or pass screen
      // replaces the board. Never hold up a backgrounded or reduced-motion tab.
      if((next.phase==='over'||next.shield)&&!document.hidden&&
         !matchMedia('(prefers-reduced-motion: reduce)').matches&&
         !document.body.classList.contains('v3-reduced-motion')){
        await new Promise(resolve=>setTimeout(resolve,400/(Number(document.documentElement.dataset.battleSpeed)||1)));
      }
    } catch(err) {
      // A failed visual must never cause redispatch or strand the player's hand.
      console.warn('Skipped combat animation',err);
    } finally {
      stage.inert=false;
      stage.removeAttribute('aria-busy');
      playing=false;
    }
    return true;
  }

  function turn(text,foe) {
    if(!fx)return false;
    if(!enabled())return true;
    if(!board?.isConnected)return false;
    fx.banner(text,foe);
    return true;
  }
  return {mount,play,turn,get playing(){return playing;}};
})();
