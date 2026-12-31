'use strict';
// Replay a single already-resolved action on the previous board. This adapter
// knows about visible combat cues, never the save, deck order or RNG.
window.BattleShow = (() => {
  const fx = window.CDFX;
  const sound = (key,rate) => window.DuelFXControl?.play(key,rate);
  const T = (zh,en) => window.I18n?.isEn?.() ? en : zh;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('v3-reduced-motion');
  // Speed setting × tap-to-hurry, the same number the effects use.
  const pace = () => fx?.rate || Number(document.documentElement.dataset.battleSpeed) || 1;
  const unit = i => board.querySelector('#f'+i);
  const face = i => unit(i)?.querySelector('.frame');
  const enabled = () => !document.body.classList.contains('v3-no-battlefx')
    && window.DuelFXControl?.level() !== 0;
  const legacy = cl => Duel.C[cl]?.legacyEl || Duel.C[cl]?.el;
  const FXEL={fire:'火',wind:'風',water:'水',ice:'水',lightning:'雷',earth:'地',nature:'地',light:'光',dark:'暗',void:'暗'};
  const say = n => window.I18n?.isEn?.() ? n[1] : n[0];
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
  // Two-stage drain: the fill drops at once, a pale trail holds 350ms then slides after it over 450ms.
  // The game redraws the board right after the show, so pending trails are re-attached to the new meter.
  const TRAIL_MS=800,trails=new Map();
  function trail(meter,from,to,elapsed){
    meter.querySelectorAll('.fx-trail').forEach(n=>n.remove());
    const late=document.createElement('em');late.className='fx-trail';late.style.width='100%';late.style.transformOrigin='left center';
    late.style.transform='scaleX('+from+')';meter.append(late);
    late.animate([{transform:'scaleX('+from+')'},{transform:'scaleX('+to+')'}],
      {duration:450/pace(),delay:(350-elapsed)/pace(),paced:1,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'})
      .finished.then(()=>late.remove(),()=>late.remove());
  }
  function reattachTrails(){
    const now=performance.now();
    for(const [i,t] of trails){
      const elapsed=(now-t.t0)*pace();
      if(elapsed>=TRAIL_MS){trails.delete(i);continue;}
      const meter=unit(i)?.querySelector('.meter');
      if(meter&&!meter.querySelector('.fx-trail'))trail(meter,t.from/t.max,t.to/t.max,elapsed);
    }
  }
  // Roll the HP number from its old value instead of jumping.
  // Each number has one counter at a time: a second hit takes over from the number on screen.
  const rolls=new WeakMap();
  function roll(node,from,to){
    const old=rolls.get(node);
    if(old){cancelAnimationFrame(old.id);from=old.shown;rolls.delete(node);}
    if(still()||from===to){node.nodeValue=String(to);return;}
    const t0=performance.now(),ms=380/pace(),job={id:0,shown:from};rolls.set(node,job);
    (function step(t){const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,4);
      node.nodeValue=String(job.shown=Math.round(from+(to-from)*e));if(k<1)job.id=requestAnimationFrame(step);else rolls.delete(node);})(t0);
  }
  function showMeter(i,{hp,ar}) {
    const meter=unit(i)?.querySelector('.meter');
    if(!meter)return;
    if(hp!=null){
      const max=Number(meter.getAttribute('aria-valuemax'))||1,old=Number(meter.getAttribute('aria-valuenow'));
      meter.setAttribute('aria-valuenow',hp);
      roll(meter.querySelector('b').firstChild,Number.isFinite(old)?old:hp,hp);
      const bar=meter.querySelector('span');
      bar.style.transform='scaleX('+hp/max+')';
      // Two-stage drain: the fill drops at once, a pale trail lingers then slides after it.
      if(Number.isFinite(old)&&hp<old&&!still()&&bar.animate){
        // A trail that is still sliding keeps its starting point when the next hit lands.
        const prev=trails.get(i),now=performance.now();
        const from=prev&&now-prev.t0<TRAIL_MS/pace()?prev.from:old;
        trails.set(i,{from,to:hp,max,t0:now});
        trail(meter,from/max,hp/max,0);
        bar.animate([{transform:'scaleX('+old/max+')'},{transform:'scaleX('+hp/max+')'}],{duration:120/pace(),easing:'ease-out',paced:1});
        meter.animate([{filter:'brightness(1.8)',translate:'0 0'},{filter:'none',translate:'-4px 0',offset:.3},{translate:'3px 0',offset:.6},{filter:'none',translate:'0 0'}],{duration:220/pace(),paced:1});
        // Chosen style "C 水晶碎片": the lost slice shatters into crystal with a glassy chime.
        fx.crystal?.(bar.parentElement||meter,old/max,hp/max,i===2?'#ffb3c1':'#b9ffe0');
        sound('glass');
      }
    }
    if(ar!=null){
      const vitals=meter.closest('.vitals');
      vitals.classList.toggle('warded',ar>0);
      vitals.querySelector('.ward strong').textContent=ar;
    }
  }

  async function hit(i,from,h,heavy=false,isPlayer=false) {
    const target=face(i);
    if(h.dodge){ fx.pop(target,T('閃避','Dodge'),'b');return; }
    showMeter(i,h);
    if(h.block)sound('shield');
    if(h.amount){
      // Each hit in a chain rings two semitones higher, up to +10.
      if(isPlayer)sound('hurt');
      else sound('strike',Math.pow(2,Math.min((fx.comboCount?.()||0)*2,10)/12));
      if(h.crit)sound('crit');
    }
    await fx.damage(target,h.amount||0,{from,heavy,isPlayer,blocked:h.block||0,
      weak:!!h.edge,crit:!!h.crit});
  }

  async function cast(previous,ev) {
    const {i,key,hits,cue}=ev,cl=previous.p[i].cl,card=Duel.K[key];
    const foe=previous.enemy?2:1-i,recipient=ev.to??i;
    const from=face(i),offensive=!!(hits.length || card.d || cue.dodge);
    const to=face(offensive?foe:recipient),element=FXEL[ev.el]||legacy(cl);
    const kind=kindFor(cl,card,hits.length);
    const name=window.I18n?.cardName(card.name)||card.name;
    const portrait=cl<100?'./'+(i===0&&window.V3Heroes?V3Heroes.getBustUrl(cl):'bust-'+cl+'.webp'):'✦';
    sound('flip');
    const broke=(ev.notes||[]).some(n=>n[2]==='break');
    const onHit=async j=>{
      if(j===0){
        if(ev.units)ev.units.forEach((u,k)=>showMeter(k,u));
        if(cue.armor>0){ sound('shield');fx.pop(face(recipient),T('護甲 +','Armor +')+cue.armor,'b'); }
        if(cue.boost)fx.pop(face(recipient),T('強化 +','Boost +')+cue.boost,'s');
        if(cue.heal>0){sound('heal');fx.heal(face(recipient),cue.heal);}
        if(card.dg)fx.pop(from,T('閃避準備','Evade ready'),'s');
        if(cue.dodge)fx.pop(face(foe),T('閃避','Dodge'),'b');
      }
      if(hits[j])await hit(foe,from,hits[j],kind==='heavy'||kind==='ult',!previous.enemy&&foe===0);
      if(j===Math.max(0,hits.length-1)){
        if(cue.drain>0){sound('heal');fx.heal(from,cue.drain);}
        if(ev.poison)fx.status(face(foe),'poison');
        if(ev.weak)fx.pop(face(foe),T('削弱','Weakened'),'d');
        if(ev.burn)fx.status(face(foe),'burn');
        if(ev.react){const c=fx.pos(face(foe));fx.bloom?.(c.x,c.y,'#ffd36a',90);}
        const linked=(ev.notes||[]).filter(n=>n[2]==='chain');
        linked.forEach((n,k)=>setTimeout(()=>board&&chain(n,foe,i),k*320/pace()));
        (ev.notes||[]).filter(n=>n[2]!=='break'&&n[2]!=='chain').forEach((n,k)=>setTimeout(()=>fx.pop(face(ev.react&&k===0?foe:i),say(n),'s'),k*160/pace()));
        if(broke)await shatter(foe);
        if(cue.combo)fx.pop(from,window.I18n?.isEn()?cue.combo.en:cue.combo.zh,'s');
      }
    };
    // A support ultimate gets its portrait cut-in but never strikes an enemy.
    if(kind==='ult'&&!offensive)await fx.cutin(name,{element,face:portrait});
    await fx.skill({from,to,element,kind:kind==='ult'&&!offensive?'buff':kind,
      name,face:portrait,hits:hits.length||1,onHit});
  }

  // A chain gets its own line on the board, a burst in its own colour and a rising note.
  const CHAIN_LOOK={venom:['☠️',['#c8ff7a','#ff8a3a'],'foe'],crack:['⚡',['#bfefff','#ffe27a'],'foe'],sanctum:['🛡️',['#fff3c4','#8fd0ff'],'self']};
  function chain(n,foe,self) {
    const [ico,colors,side]=CHAIN_LOOK[n[3]]||['✦',['#ffe08a','#fff'],'foe'],el=face(side==='self'?self:foe);if(!el)return;
    const c=fx.pos(el);
    fx.banner(ico+' '+say(n),false,'chain '+n[3]);
    fx.burst(c.x,c.y,{n:34,color:colors,type:'spark',speed:9,drag:.92});fx.ring(c.x,c.y,colors[0],130,520,5);fx.bloom?.(c.x,c.y,colors[0],120,480);
    sound(side==='self'?'shield':'crit',1.12);
  }

  // Wind-up broken: time slows, the monster's frame cracks apart and it slumps.
  async function shatter(i) {
    const f=face(i); if(!f)return;
    sound('glass'); if(still())return;
    const big=document.createElement('div');big.className='cdBreak';
    big.innerHTML='<i></i><b>'+T('打斷！','BREAK!')+'</b>'+Array.from({length:14},(_,k)=>'<s style="--a:'+(k*25.7+7)+'deg;--d:'+(60+k%5*22)+'px;--w:'+(9+k%4*6)+'px"></s>').join('');
    const r=f.getBoundingClientRect();
    big.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;--r:'+r.width+'px;--p:'+pace();
    document.body.append(big);
    try{navigator.vibrate?.([18,40,30]);}catch{}
    f.animate([{filter:'brightness(2.6) saturate(.4)',transform:'none'},{filter:'brightness(1.5)',transform:'translate(-7px,2px) rotate(-3deg)',offset:.18},{transform:'translate(7px,4px) rotate(4deg)',offset:.36},{filter:'grayscale(.8) brightness(.75)',transform:'translateY(12px) rotate(7deg)',offset:.62},{filter:'grayscale(.8) brightness(.75)',transform:'translateY(12px) rotate(7deg)',offset:.82},{filter:'none',transform:'none'}],{duration:1250/pace(),easing:'ease-out',paced:1});
    await new Promise(done=>setTimeout(done,820/pace()));
    setTimeout(()=>big.remove(),700);
  }

  async function monster(previous,g,ev) {
    const from=face(2),element=previous.enemy.el;
    const to=face(ev.impacts[0]?.i??0);
    fx.charging(from,false);
    if(ev.alt)fx.pop(from,ev.intent.name,'b'); // wagers trade single cards, so no full-width banner each time
    else await fx.banner(window.I18n?.t('魔物回合','Enemy Turn')||'魔物回合',true);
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
        if(u.wk>before.wk)fx.pop(face(i),T('削弱','Weakened'),'d');
        if(before.frozen>=0)fx.status(face(i),'unfreeze');
        if(u.frozen>=0)fx.status(face(i),'freeze');
        if(u.web>=0)fx.pop(face(i),T('蛛網','Webbed'),'d');
      }
    }});
    if(g.next?.big && g.enemy.hp>0 && g.p.some(u=>u.hp>0))
      await fx.monster('charge',{from,to,element});
    // Let the damage you took read before the "Your Turn" banner slides over it.
    if(!still())await new Promise(r=>setTimeout(r,420/pace()));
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
       !['play','bot','endTurn','wagerOpen'].includes(op)||prev.seq===next.seq)return false;
    if(!fx)return false;
    if(!enabled())return true;
    if(!board?.isConnected)return false;
    const before=prev.game,g=next.game,stage=board;
    playing=true;
    stage.setAttribute('aria-busy','true');
    stage.inert=true;
    // Tap anywhere to hurry the rest of this show. The board is inert, so listen on the window.
    const hurry=e=>{if(e.target?.closest?.('.topbar,header,[data-do="battleSpeed"],[data-do="battlePause"]'))return;fx.rush?.(true);};
    window.addEventListener('pointerdown',hurry,true);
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
            if(event.cue.dodge)fx.pop(to,T('閃避','Dodge'),'b');
            for(const h of event.hits)await hit(0,from,h,false,true);
            if(event.poison)fx.status(to,'poison');
            if(event.cue.heal)fx.heal(from,event.cue.heal);
            if(event.cue.armor)fx.pop(from,T('護甲 +','Armor +')+event.cue.armor,'b');
          }});
        } else await cast(before,event);
      } else {
        for(const ev of events){
          if(ev.key)await cast(before,ev);
          else if(ev.self!=null){ if(ev.poison)fx.status(face(ev.self),'poison'); else fx.pop(face(ev.self),T(ev.zh,ev.en),'d'); await hit(ev.self,null,{amount:ev.amount,hp:ev.hp},false,true); }
          else if('tick' in ev){ if(ev.zh)fx.pop(face(2),T(ev.zh,ev.en),'d'); await hit(2,null,{amount:ev.tick,block:ev.block||0,hp:ev.hp,ar:ev.ar}); }
          else if(ev.round)await fx.banner(T('第 ','Round ')+ev.round+T(' 輪・',' · ')+(ev.lead?T('對手先出','Rival leads'):T('你先出','You lead')),!!ev.lead);
          else if(ev.intent)await monster(before,g,ev);
        }
        if(!events.length&&g.rescued&&!before.rescued)fx.heal(face(1),g.p[1].hp);
        if(g.enemy.phase2&&!before.enemy.phase2)await fx.banner(T('第二階段','Phase 2'),true);
      }
      // Give the last impact time to read before the results or pass screen
      // replaces the board. Never hold up a backgrounded or reduced-motion tab.
      if((next.phase==='over'||next.shield)&&!document.hidden&&
         !matchMedia('(prefers-reduced-motion: reduce)').matches&&
         !document.body.classList.contains('v3-reduced-motion')){
        await new Promise(resolve=>setTimeout(resolve,400/pace()));
      }
    } catch(err) {
      // A failed visual must never cause redispatch or strand the player's hand.
      console.warn('Skipped combat animation',err);
    } finally {
      window.removeEventListener('pointerdown',hurry,true);
      fx.rush?.(false);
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
  // Shrink long card names until they fit two lines (min 11px). Runs after each hand render.
  function fitNames(){
    document.querySelectorAll(':is(.journey,.battle) .hand .playCard b.cardName').forEach(n=>{
      // Re-fit when the text or the card's font changes (styles can swap fonts).
      const key=n.textContent+'|'+getComputedStyle(n).fontFamily;
      if(n.dataset.fit===key)return;
      n.style.fontSize='';let size=parseFloat(getComputedStyle(n).fontSize)||14;
      while(n.scrollHeight>n.clientHeight+1&&size>11){size-=.5;n.style.setProperty('font-size',size+'px','important');}
      n.dataset.fit=key;
    });
  }
  // The framed hero window uses the bust portrait (face and shoulders, 4:5) rather than the tall
  // full-body art, so the head is never cropped and the image is not stretched.
  function useBusts(){
    document.querySelectorAll('main.journey .moonField .team>.unit:only-child img.combatHeroImg').forEach(img=>{
      const m=/full-(\d+)\.webp/.exec(img.getAttribute('src')||'');
      if(!m||img.dataset.full)return;
      img.dataset.full=img.getAttribute('src');
      // hd/ holds sharpened 640×800 copies; fall back to the plain bust, then to the full art.
      const plain='bust-'+m[1]+'.webp';
      img.onerror=()=>{img.onerror=img.src.includes('hd/')?()=>{img.onerror=null;img.src=img.dataset.full;}:null;img.src=img.src.includes('hd/')?plain:img.dataset.full;};
      img.src='hd/'+plain;
    });
  }
  let fitting=0;
  const soon=()=>{if(!fitting)fitting=requestAnimationFrame(()=>{fitting=0;fitNames();useBusts();if(trails.size&&board)reattachTrails();});};
  // Only the game board is watched, and the effects' own nodes are ignored.
  const own=n=>n.nodeType!==1||/cdfx|fx-trail/.test(n.getAttribute('class')||'');
  new MutationObserver(list=>{if(!list.every(m=>[...m.addedNodes,...m.removedNodes].every(own)))soon();})
    .observe(document.getElementById('root')||document.documentElement,{childList:true,subtree:true});
  // Turning the phone changes the card size, so names are measured again.
  let turning=0;
  const refit=()=>{clearTimeout(turning);turning=setTimeout(()=>{document.querySelectorAll('.hand .cardName[data-fit]').forEach(n=>delete n.dataset.fit);fitNames();},160);};
  addEventListener('resize',refit);addEventListener('orientationchange',refit);
  return {mount,play,turn,get playing(){return playing;}};
})();
