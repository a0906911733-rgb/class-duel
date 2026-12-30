'use strict';
// Modal presentation only. The replay path never calls the server or changes the battle.
window.StoryPlayer=(()=>{
 const sessionSeen=new Set(),low=matchMedia('(prefers-reduced-motion: reduce)');
 const book=()=>window.DuelStories||{};
 const has=(id,part='before')=>!!book()[id]?.[part]?.length;
 const storageKey=(id,part)=>'cd-story-v3-'+id+'-'+part;
 let active=null,scheduled,guard=0;
 function seen(id,part){
   const key=storageKey(id,part);
   if(sessionSeen.has(key))return true;
   try{return localStorage.getItem(key)==='1'}catch{return false}
 }
 function remember(id,part){
   const key=storageKey(id,part);sessionSeen.add(key);
   try{localStorage.setItem(key,'1')}catch{}
 }
 const quiet=()=>low.matches||Number(document.body.dataset.power||3)<2;
 const glyph=(d,w=20)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
 const pages=glyph('M12 7Q7 3 2 5V19Q7 17 12 21Q17 17 22 19V5Q17 3 12 7V21 M5 9L9 10 M15 10L19 9');
 const quill=glyph('M3 21L15 9 M6 18L7 11L14 4Q19 0 22 3L20 9L16 10L18 11L13 16L6 18Z',17);
 const advanceGlyph=glyph('M5 6L12 12L5 18M13 6L20 12L13 18',18);
 function paintPortrait(el,line,speaking){
   if(!line){el.hidden=true;return}
   el.hidden=false;el.classList.toggle('talking',speaking);
   el.dataset.face=line.face;
   el.querySelector('b').textContent=line.who
 }
 function castAt(lines,i,side){
   for(let j=i;j>=0;j--)if(lines[j].side===side)return lines[j];
   return lines.slice(i+1).find(x=>x.side===side)
 }
 function play(id,part,done=null,replay=false){
   if(active)return;
   if(part==='memory'&&!S.me.journey.score[id])return;
   if(!has(id,part)||!replay&&seen(id,part))return done?.();
   clearTimeout(scheduled);
   // Chinese plays as a film. English, and anyone who turned motion down, reads it page by page.
   if(window.CinePlayer&&!low.matches&&!window.V3Settings?.get?.().reducedMotion&&!window.I18n?.isEn?.()){active={};return CinePlayer.play(Cine.mainFilm(id,part),()=>{active=null;if(!replay)remember(id,part);guard=performance.now()+300;done?.()})}
   const info=book()[id],loc=v=>window.DuelStoryText?DuelStoryText.loc(v):(typeof v==='string'?v:''),lines=info[part].map(l=>({...l,who:loc(l.who),text:loc(l.text)})),el=document.createElement('dialog');
   el.id='episode';el.setAttribute('aria-labelledby','sceneTitle');el.dataset.part=part;
   const memory=part==='memory';
   if(memory||id>=5)el.dataset.region=memory?'memory':String(Math.floor(id/5));
   else if(info.art)el.dataset.scene=info.art;
   const before=part==='before',stage=Math.floor(id/5)+1+'–'+(id%5+1);
   const T=(zh,en)=>window.I18n?I18n.t(zh,en):zh;
   const end=replay?T('結束回顧','Close'):before?T('開始討伐','Start Battle'):T('返回戰果','Continue');
   const portrait=`<span class="portraitArt"></span><b></b>`;
   el.innerHTML=`<div class="storySet">
     <div class="storySky" aria-hidden="true"></div>
     <div class="storyTop"><span>${pages} ${stage} · ${memory?T('月之記憶','Moon Memory'):before?T('出發前','Prologue'):T('勝利後','Epilogue')}</span>
       <button type="button" class="storySkip gameSkip" data-story="skip">${replay?T('關閉','Close'):T('跳過','Skip')} ${advanceGlyph}</button></div>
     <div class="storyTitle"><small></small><h2 id="sceneTitle"></h2><div aria-hidden="true"><i></i>✦<i></i></div></div>
     <section class="storyStage">
       <div class="storyCast" aria-hidden="true">
         <div class="storyPortrait" data-position="left">${portrait}</div>
         <div class="storyPortrait" data-position="right">${portrait}</div>
       </div>
       <div class="storyScript">
          <div class="storyRail"><div class="speaker">${quill}<strong></strong></div>
            <div class="sceneDots" aria-hidden="true">${lines.map(()=>'<i></i>').join('')}</div></div>
          <p class="sceneWords" aria-hidden="true"></p>
          <div class="sceneRead" aria-live="polite" aria-atomic="true"></div>
          <div class="storyFoot"><span class="storyCount"></span>
            <button type="button" data-story="next" class="storyNext" autofocus><span>${T('下一句','Next')}</span>${advanceGlyph}</button></div>
       </div>
     </section></div>`;
   const q=s=>el.querySelector(s),words=q('.sceneWords'),caption=q('.storyNext span');
   q('#sceneTitle').textContent=loc(info.title);q('.storyTitle small').textContent=loc(info.setting);
   let at=0,timer=0,typing=false,leaving=false;
   const complete=()=>{
     clearTimeout(timer);typing=false;
     words.textContent=lines[at].text;
     caption.textContent=at===lines.length-1?end:T('下一句','Next')
   };
   function present(){
     const line=lines[at];el.dataset.line=at;
     q('.speaker strong').textContent=line.who;
     q('.storyCount').textContent=String(at+1).padStart(2,'0')+'  /  '+String(lines.length).padStart(2,'0');
     q('.sceneRead').textContent=line.who+(window.I18n?.isEn?.()?': ':'，')+line.text;
     q('.storyCast').hidden=!line.side;
     for(const side of ['left','right'])paintPortrait(q('[data-position="'+side+'"]'),castAt(lines,at,side),side===line.side);
     el.dataset.speaker=line.face||'narrator';
     el.querySelectorAll('.sceneDots i').forEach((d,i)=>{d.className=i===at?'current':i<at?'past':''});
     clearTimeout(timer);
     if(quiet())return complete();
     const letters=Array.from(line.text);let n=0;
     words.textContent='';typing=true;caption.textContent=T('顯示整句','Show All');
     const draw=()=>{
       if(leaving)return;
       if(quiet()||n===letters.length)return complete();
       words.textContent+=letters[n++];
       if(n===letters.length)return complete();
       timer=setTimeout(draw,/[，。！？,.!?;:—]/.test(letters[n-1])?106:37)
     };
     draw()
   }
   function finish(cancel=false){
     if(leaving)return;
     leaving=true;clearTimeout(timer);
     if(!cancel&&!replay)remember(id,part);
     document.removeEventListener('keydown',keys,true);
     document.body.classList.remove('readingStory');active=null;
     el.close();el.remove();
     // Absorb the tail of a double tap without locking the battle or delaying requests.
     guard=performance.now()+300;
     if(!cancel)done?.()
   }
   function next(){
     if(typing)return complete();
     if(at===lines.length-1)return finish();
     at++;present()
   }
   function keys(e){
     if(e.altKey||e.ctrlKey||e.metaKey)return;
     if(/^[1-6]$/.test(e.key)){e.stopImmediatePropagation();return}
     if(e.key==='ArrowRight'||(e.key==='Enter'||e.key===' ')&&document.activeElement!==q('.storySkip')){
       e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)next()
     }
   }
   el.addEventListener('cancel',e=>{e.preventDefault();finish(true)});
   el.addEventListener('click',e=>{
     e.stopPropagation();
     if(e.target.closest('[data-story="skip"]'))finish();else next()
   });
   document.body.append(el);document.body.classList.add('readingStory');active=el;
   el.showModal();document.addEventListener('keydown',keys,true);present()
 }
 document.addEventListener('click',e=>{
   if(performance.now()<guard&&e.isTrusted&&e.detail>0&&e.target.closest('button[data-do]')){
     e.stopImmediatePropagation();e.preventDefault()
   }
 },true);
 function before(id,start){
   // The very first fight starts without a story, so tell how it ended before moving on to 1-2.
   const go=()=>id===1&&!seen(0,'after')?play(0,'after',()=>play(id,'before',start)):play(id,'before',start),st=S?.me?.story;
   // Went straight on from the first fight: show the opening film before the next chapter of it.
   if(st?.introAfter&&!st.prologueWatched&&window.V3StoryPlayer)return V3StoryPlayer.play('prologue',{onComplete:go});
   go()
 }
 function replay(id,part){
   const firstResult=part==='after'&&document.querySelector('.questEnd')&&!seen(id,part);
   play(id,part,null,!firstResult)
 }
 function after(r,op,rewardDelay){
   clearTimeout(scheduled);
   if(op!=='play'||S?.me?.story?.introAfter&&!S.me.story.prologueWatched||r?.mode!=='quest'||r.phase!=='over'||!r.game?.won||r.wager||
      !has(r.quest,'after')||seen(r.quest,'after'))return;
   const panel=document.querySelector('.questEnd');
   if(!panel)return;
   scheduled=setTimeout(()=>{
     if(panel.isConnected&&!active&&!document.querySelector('dialog[open]'))play(r.quest,'after')
   },(rewardDelay||0)+(quiet()?650:1900))
 }
 return {has,seen,before,after,replay,isOpen:()=>!!active}
})();
