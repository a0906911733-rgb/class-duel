'use strict';
/* Moonlight v3: Stamina, plain-language battle hints, 7-step guided tutorial, full-body hero showcase */
(function(){
const T=(zh,en)=>window.I18n?I18n.t(zh,en):zh;
const EN=()=>!!window.I18n?.isEn?.();
const q=(s,root=document)=>root.querySelector(s);
const qa=(s,root=document)=>Array.from(root.querySelectorAll(s));

/* ---------------- STAMINA ---------------- */
const ST_MAX=60, ST_REGEN=360000;
function stLocal(){
 const me=S?.me; if(!me) return {cur:60,max:60,updatedAt:Date.now()};
 if(!me.stamina||typeof me.stamina!=='object') me.stamina={cur:ST_MAX,max:ST_MAX,updatedAt:Date.now()};
 const st=me.stamina; st.max=ST_MAX;
 if(st.cur<st.max){
   const el=Date.now()-st.updatedAt;
   if(el>=ST_REGEN){const g=Math.floor(el/ST_REGEN);st.cur=Math.min(st.max,st.cur+g);st.updatedAt=st.cur>=st.max?Date.now():st.updatedAt+g*ST_REGEN}
 }
 return st;
}
function guidedPending(){return !!S?.me && !S.me.guidedOnboardingV1Done}
function costOf(id){id=Number(id)||0; if(id===0&&guidedPending())return 0; return Duel.stages[id]?.boss?10:5}
function costLabel(c){return c===0?T('免費','Free'):'🌙 '+c}
function msToNext(){const st=stLocal(); if(st.cur>=st.max)return 0; return Math.max(0,ST_REGEN-(Date.now()-st.updatedAt))}
function fmt(ms){const s=Math.ceil(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function badgeHtml(){
 const st=stLocal();
 const cd=st.cur<st.max?'<small class="stCd">'+fmt(msToNext())+'</small>':'';
 return '<span class="stMoon" aria-hidden="true">🌙</span><span class="stNum"><b>'+st.cur+'</b>/'+st.max+'</span>'+cd;
}
function syncStaminaBadge(){
 const b=q('.tools .staminaBtn'); if(!b)return;
 const html=badgeHtml(); if(b.innerHTML!==html)b.innerHTML=html;
 const st=stLocal(); b.setAttribute('aria-label',T('月光值 ','Stamina ')+st.cur+'/'+st.max+(st.cur<st.max?T('，下次恢復 ',', next in ')+fmt(msToNext()):''));
}
setInterval(()=>{ if(!S) return; const st=S.me?.stamina; const before=st?.cur; stLocal(); if(st&&st.cur!==before){syncHeaderUi()} else syncStaminaBadge(); },1000);

window.Stamina={
 costOf, guidedPending,
 canEnter(id){return stLocal().cur>=costOf(id)},
 nodeBadge(id){const c=costOf(id);return '<em class="stCost'+(c===0?' free':'')+'" aria-label="'+T('月光值消耗 ','Stamina cost ')+c+'">'+costLabel(c)+'</em>'},
 missionLine(id){const c=costOf(id),st=stLocal();
   return '<p class="stMission">'+T('入場消耗','Entry cost')+'：<b>'+costLabel(c)+'</b> · '+T('目前月光值','Your Stamina')+' 🌙 '+st.cur+'/'+st.max+(c===0?T('（新手教學期間 1-1 免費）',' (Stage 1-1 is free during the tutorial)'):'')+'<br><small>'+(id<=1?T('戰敗返還 100% 月光值','Lose: 100% Stamina refunded'):T('戰敗返還 50% 月光值','Lose: 50% Stamina refunded'))+'</small></p>'},
 refundLine(a, isRetreat=false){
   if(!a.staminaSpent) return '<p class="stRefund">🌙 '+T('本關未消耗月光值','No Stamina was spent on this stage')+'</p>';
   if(isRetreat){
     return '<p class="stRefund">🌙 '+(a.staminaRefundFull?T('撤退返還 100% 月光值（+','Retreat refund: 100% of Stamina back (+'):T('撤退返還 50% 月光值（+','Retreat refund: 50% of Stamina back (+'))+(a.staminaRefund||0)+T('）',')')+'</p>';
   }
   return '<p class="stRefund">🌙 '+(a.staminaRefundFull?T('戰敗返還 100% 月光值（+','Defeat refund: 100% of Stamina back (+'):T('戰敗返還 50% 月光值（+','Defeat refund: 50% of Stamina back (+'))+(a.staminaRefund||0)+T('）',')')+'</p>'},
 openRefill(quest){refillModal(quest)}
};

let refillQuest=null;
function refillModal(quest=null){
 refillQuest=quest;
 const st=stLocal();
 const adsOk=!!window.PlatformSDK?.canShowRewarded?.();
 const need=quest!=null?costOf(quest):0;
 const full=st.cur>=st.max,no=full?'disabled data-why="'+T('月光值已經滿了','Stamina is already full')+'"':'';
 const wait=st.cur<st.max?'<p class="stWait">⏳ '+T('下次恢復 1 點：','Next +1 in ')+'<b class="stCdLive">'+fmt(msToNext())+'</b> · '+T('每 6 分鐘恢復 1 點','1 Stamina every 6 minutes')+'</p>':'<p class="stWait">'+T('月光值已滿 · 每 6 分鐘恢復 1 點','Stamina full · 1 Stamina every 6 minutes')+'</p>';
 dialog(T('補充月光值','Refill Stamina'),'<div class="stRefill">'+
  '<div class="stBig">🌙 <b>'+st.cur+'</b> / '+st.max+'</div>'+
  (quest!=null&&st.cur<need?'<p class="stNeed">'+T('進入本關需要 ','This stage needs ')+'🌙 '+need+T('，目前只有 ',' but you have only ')+st.cur+'</p>':'')+
  wait+
  (adsOk?btn('stAd','<span class="adTag">AD</span>'+T('看廣告 +20 月光值','Watch Ad: +20 Stamina'),'adBtn wide stOpt',no):'')+
  btn('stBuy','💎 '+T('花費 30 星石 +30 月光值','Spend 30 Starstones: +30 Stamina'),'gold wide stOpt',full?no:S.me.stars<30?'disabled data-why="'+T('星石不足','Not enough Starstones')+'"':'')+
  '<small class="stNote">'+T('星石補充最多可超過上限 30 點（最高 90）。目前星石：','Starstone refill can overflow up to 30 above max (max 90). Starstones: ')+S.me.stars+'</small>'+
  btn('close',T('關閉','Close'),'plain wide')+
 '</div>');
 modal.classList.add('stModal');
}
setInterval(()=>{const el=q('.stCdLive'); if(el) el.textContent=fmt(msToNext()); const big=q('.stRefill .stBig b'); if(big){const st=stLocal(); if(big.textContent!==String(st.cur))big.textContent=st.cur}},1000);

/* ---------------- BATTLE HINTS ---------------- */
function fxList(f){
 const out=[]; const en=EN();
 if(f.d){const hits=f.hits||1; out.push(['⚔️',hits>1?(en?'Deal '+f.d+'×'+hits:'打 '+f.d+'×'+hits+' 傷'):(en?'Deal '+f.d:'打 '+f.d+' 傷'),'hit'])}
 if(f.ar) out.push(['🛡️',en?'+'+f.ar+' Shield':'加 '+f.ar+' 護盾','guard']);
 if(f.dg) out.push(['💨',en?'Dodge':'閃避','guard']);
 if(f.heal) out.push(['💚',en?'Heal '+f.heal:'回 '+f.heal+' 血','heal']);
 if(f.bo) out.push(['✨',en?'Next Atk +'+f.bo:'下張攻擊 +'+f.bo,'boost']);
 if(f.ps) out.push(['☠️',en?'Poison '+f.ps:'中毒 '+f.ps,'debuff']);
 if(f.wk) out.push(['❄️',en?'Weaken '+f.wk:'削弱 '+f.wk,'debuff']);
 if(f.draw) out.push(['🃏',en?'Draw '+f.draw:'抽 '+f.draw+' 張','misc']);
 if(f.steal) out.push(['🃏',en?'Steal 1':'偷 1 張','misc']);
 if(f.discard) out.push(['🗑️',en?'Discard':'棄牌','misc']);
 if(f.pierce) out.push(['🗡️',en?'Pierce':'穿甲','misc']);
 if(f.drain||f.leech) out.push(['🩸',en?'Drain':'吸血','misc']);
 if(!out.length) out.push(['✦',en?'Special':'特殊','misc']);
 return out;
}
window.BattleHints={
 effects(f){return '<span class="fxBadges">'+fxList(f).map(([i,t,k])=>'<em class="fxB fx-'+k+'">'+i+' '+t+'</em>').join('')+'</span>'},
 bar(p,energy,comboPrimed,hasPlayable,active){
   if((S?.me?.played||0)>=1 && !G.active && !window._advTutActive) return '';
   let txt,cls='';
   if(!active){txt=T('等待隊友出牌…','Waiting for your ally…')}
   else if(!hasPlayable){txt=energy<=0?T('能量已用完，點「結束回合」看魔物行動！','Out of Energy — tap End Turn to see the monster act!'):T('沒有能出的牌了，點「結束回合」看魔物行動！','No playable cards left — tap End Turn to see the monster act!');cls='end'}
   else if(comboPrimed){txt=T('✨ 連段就緒！現在點攻擊卡可額外 +2 傷（連續攻擊 +1）','✨ Combo ready! Tap an Attack card now for bonus damage');cls='combo'}
   else {txt=T('你有 '+energy+' 點能量：點卡牌出招，先強化／舉盾再攻擊可觸發連段','You have '+energy+' Energy: tap cards to play. Buff/Shield first, then Attack for a Combo');}
   return '<div class="battleHint '+cls+'" role="status" aria-live="polite">'+txt+'</div>';
 }
};

/* ---------------- HEADER / HOME PATCHES ---------------- */
const _header=header;
header=function(){
 let h=_header();
 const b=btn('stamina',badgeHtml(),'money staminaBtn','aria-label="'+T('月光值','Stamina')+'"');
 return h.replace('<span class="money" title=',b+'<span class="money" title=');
};
const _selection=selection;
selection=function(second=false){
 let html=_selection(second);
 if(!second && S?.me){
   const stIdx=Math.min(Duel.LAST,S.me.journey?.open||0);
   const c=costOf(stIdx);
   html=html.replace(new RegExp('(<button data-do="continueAdv"[\\s\\S]*?)(<\\/button>)'),'$1<em class="stCost ctaCost'+(c===0?' free':'')+'">'+costLabel(c)+'</em>$2');
   if(S.me.owned.includes(sel) && !(sel>=10&&sel<15)){
     html=html.replace('<div class="intro"><div class="avatar">','<div class="intro"><div class="avatar" data-fullart="'+sel+'" role="button" tabindex="0" aria-label="'+T('看全身立繪','View Full Art')+'">');
     html=html.replace('<div class="deckTitle">',btn('fullart:'+sel,'🧍 '+T('全身立繪','Full Art'),'plain fullArtBtn')+'<div class="deckTitle">');
   }
 }
 return html;
};

/* ---------------- FULL-BODY SHOWCASE ---------------- */
const QUOTES={
 zh:['月光會指引你！','看我的厲害！','為了重鑄聖月！','準備好了嗎？','一起出發吧！'],
 en:['The moonlight guides me!','Witness my power!','For the Pale Moon!','Are you ready?','Let us set out!']
};
let showEl=null, showHero=0;
function hasFull(id){return Duel.roster.includes(id)}
function openShowcase(id){
 id=Number(id); if(!hasFull(id))return;
 showHero=id;
 if(!showEl){
   showEl=document.createElement('dialog'); showEl.id='heroShow';
   showEl.addEventListener('cancel',e=>{e.preventDefault();closeShowcase()});
   showEl.addEventListener('click',e=>{ if(e.target===showEl) closeShowcase(); });
   document.body.append(showEl);
 }
 const owned=S?.me?.owned?.includes(id);
 showEl.classList.remove('tapped');
 showEl.innerHTML='<div class="hsTop"><div class="hsName"><small>'+cTag(id)+(owned?' · LV.'+lvl(id):'')+'</small><h2>'+cName(id)+' '+badge(C[id].el)+'</h2></div>'+
   '<button type="button" class="round hsClose" data-hs="close" aria-label="'+T('關閉','Close')+'">'+icon('close')+'</button></div>'+
  '<div class="hsStage">'+
   '<div class="hsAura" aria-hidden="true"></div>'+
   '<div class="hsParticles" aria-hidden="true">'+Array.from({length:9},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>'+
   '<div class="hsShadow" aria-hidden="true"></div>'+
   '<button type="button" class="hsChar" data-hs="tap" aria-label="'+cName(id)+' · '+T('點一下互動','Tap to interact')+'">'+
     '<span class="hsFloat"><img class="hsImg" src="'+(window.V3Heroes?.getPortraitUrl(id)||'full-'+id+'.webp')+'" alt="'+cName(id)+' '+T('全身立繪','full-body art')+'" draggable="false"></span>'+
   '</button>'+
   '<div class="hsSparks" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>'+
   '<div class="hsQuote" role="status" aria-live="polite"></div>'+
  '</div>'+
  '<p class="hsHint">✨ '+T('點一下角色，看牠的動作！','Tap the character to see it move!')+'</p>';
 if(!showEl.open) showEl.showModal();
 showEl.dataset.hero=String(id);
}
function closeShowcase(){ if(showEl?.open) showEl.close(); }
function heroTap(){
 if(!showEl)return;
 const ch=q('.hsChar',showEl); if(!ch)return;
 ch.classList.remove('acting'); void ch.offsetWidth; ch.classList.add('acting');
 const sp=q('.hsSparks',showEl); sp.classList.remove('burst'); void sp.offsetWidth; sp.classList.add('burst');
 const pages=S?.meta?.pages?.[showHero];
 const pool=(EN()?QUOTES.en:QUOTES.zh);
 let line=pool[Math.floor(Math.random()*pool.length)];
 if(pages&&pages[1]&&!EN()&&Math.random()<0.5) line=pages[1];
 const qb=q('.hsQuote',showEl); qb.textContent='「'+line+'」'; qb.classList.remove('show'); void qb.offsetWidth; qb.classList.add('show');
 showEl.classList.add('tapped');
 playTap();
 clearTimeout(heroTap.t); heroTap.t=setTimeout(()=>{ch.classList.remove('acting');sp.classList.remove('burst')},900);
}
let sfxCtx=null;
function playTap(){
 try{
   if(window.DuelAudio && window.__moonAudio?.play){window.__moonAudio.play('tap');return}
   const AC=window.AudioContext||window.webkitAudioContext; if(!AC||!window.SFX?.play)return;
   sfxCtx=sfxCtx||new AC(); if(sfxCtx.state==='suspended')sfxCtx.resume();
   window.SFX.play(sfxCtx,sfxCtx.destination,'charge');
 }catch{}
}
document.addEventListener('click',e=>{
 const hs=e.target.closest('[data-hs]');
 if(hs){ if(hs.dataset.hs==='close')closeShowcase(); else heroTap(); return; }
 const fa=e.target.closest('[data-fullart]');
 if(fa && !e.target.closest('button')){ openShowcase(fa.dataset.fullart); }
});
window.HeroShowcase={open:openShowcase,close:closeShowcase};

/* ---------------- 7-STEP GUIDED TUTORIAL ---------------- */
const _savedStep=()=>{try{const v=Number(sessionStorage.getItem('cd_tut_step'));return v>=1&&v<=7?v:0;}catch{return 0;}};
const _saveStep=(n)=>{try{if(n>=1&&n<=7)sessionStorage.setItem('cd_tut_step',String(n));else sessionStorage.removeItem('cd_tut_step');}catch{}};
const G={step:_savedStep(),active:false,plays:0,finishing:false,reward:0};
window.MoonGuide=G;
let guideEl=null;
function ensureGuide(){
 if(guideEl)return guideEl;
 guideEl=document.createElement('div'); guideEl.id='moonGuide'; guideEl.hidden=true;
 guideEl.innerHTML='<svg class="mgDim d0" aria-hidden="true"></svg>'+
  '<div class="mgRing r0"></div><div class="mgRing r1"></div>'+
  '<div class="mgHand" aria-hidden="true">👆</div>'+
  '<div class="mgCard" role="dialog" aria-live="polite"><div class="mgHead"><span class="mgStep"></span><button type="button" class="mgSkip" data-mg="skip">'+T('跳過教學','Skip')+'</button></div>'+
  '<strong class="mgTitle"></strong><p class="mgText"></p><div class="mgFoot"></div></div>';
 document.body.append(guideEl);
 guideEl.addEventListener('click',e=>{
   const b=e.target.closest('[data-mg]'); if(!b)return;
   e.preventDefault(); e.stopPropagation();
   if(b.dataset.mg==='skip') { skipGuide(); return; }
   if(b.dataset.mg==='next'){
     if(G.step===3 || Number(guideEl.dataset.step)===3){ G.step=4; _saveStep(4); updateGuide(); }
     else if(G.step===7 || Number(guideEl.dataset.step)===7){ G.active=false; G.step=0; _saveStep(0); hideGuide(); }
   }
 });
 return guideEl;
}
function guideShouldRun(){return !!S?.me && !S.me.guidedOnboardingV1Done}
async function skipGuide(){
 G.active=false; G.step=0; _saveStep(0); hideGuide();
 await act('guidedDone',{skip:true});
}
async function finishGuide(){
 if(G.finishing)return;
 if(inBattle() && S.room.phase==='over' && !S.room.game?.won) return;
 G.finishing=true;
 const before=S.me.stars;
 await act('guidedDone',{skip:false});
 G.reward=Math.max(0,S.me.stars-before);
 G.step=7; _saveStep(7); G.active=true; G.finishing=false;
 syncHeaderUi();
 schedule();
}
function storyOpen(){
 return !!window.StoryPlayer?.isOpen?.()
  || !!window.V3StoryPlayer?.isOpen?.()
  || !!document.getElementById('v3StoryOverlay')
  || !!document.getElementById('v3GachaAnim')
  || !!document.querySelector('.fx-summon')
  || !!q('#episode[open]')
  || !!document.getElementById('v3HeroIntroDlg')?.open
  || !!document.getElementById('v3GachaDlg')?.open
  || !!document.getElementById('v3ShopDlg')?.open
  || !!document.getElementById('v3HeroDlg')?.open
  || !!document.getElementById('v3WeaponsDlg')?.open
  || !!document.getElementById('v3SettingsDlg')?.open
  || !!document.getElementById('v3HomeDlg')?.open
  || !!document.getElementById('v3StoryArchiveDlg')?.open
  || !!document.getElementById('v3PauseDlg')?.open;
}
function visible(el){ if(!el)return false; const r=el.getBoundingClientRect(); if(r.width<2||r.height<2)return false; const cs=getComputedStyle(el); return cs.visibility!=='hidden'&&cs.display!=='none'; }
function inBattle(){const r=S?.room; return !!(r&&r.mode==='quest'&&!r.wager&&r.game?.enemy)}
function lifted(keep=[]){qa('.mgLift').forEach(e=>{if(!keep.includes(e))e.classList.remove('mgLift')})}
function hideGuide(){ if(guideEl){guideEl.hidden=true;} lifted(); }

function playableCards(){
 const r=S.room; if(!inBattle()||r.phase!=='play')return [];
 const p=r.game.p[0], energy=p.energy??3;
 return qa('.journey .hand .playCard').map((el,j)=>({el,j,f:K[p.h[j]]})).filter(c=>!c.el.disabled&&c.f&&p.frozen!==c.j&&Duel.cardCost(c.f)<=energy);
}
const isSetup=f=>!f.d&&!!(f.ar||f.dg||f.bo||f.wk||f.ps||f.heal||f.draw||f.steal||f.discard);
function pickCard(prefer){
 const list=playableCards(); if(!list.length)return null;
 if(prefer==='setup'){return list.find(c=>isSetup(c.f))||list.find(c=>!c.f.d)||list[0]}
 if(prefer==='attack'){return list.find(c=>c.f.d)||list[0]}
 return list[0];
}

let raf=0;
function schedule(){ cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>setTimeout(updateGuide,30)); }

function updateGuide(){
 if(!S) return;
 const el=ensureGuide();
 if(showEl?.open || document.getElementById('opening') || window.FX?.busy?.()){ el.hidden=true; lifted(); return; }
 if(storyOpen()){ hideGuide(); return; }
 if(!G.active){
   if(guideShouldRun() && !modal.open && !storyOpen()){
     if(inBattle()){ G.active=true; G.step=Math.max(3, _savedStep()||3); _saveStep(G.step); }
     else if(!S.room && q('.pick')){ G.active=true; G.step=_savedStep()||1; if(G.step>2)G.step=1; _saveStep(G.step); }
     else { hideGuide(); return; }
   }
   else { hideGuide(); return; }
 }
 if(!guideShouldRun() && G.step!==7){ G.active=false; _saveStep(0); hideGuide(); return; }
 const dialogs=qa('dialog[open]').filter(d=>d.id!=='heroShow');
 const host=dialogs.length?dialogs[dialogs.length-1]:document.body;
 if(el.parentNode!==host) host.append(el);
 el.querySelector('.mgSkip').textContent=T('跳過教學','Skip');

 let step=G.step||1;
 const r=S.room;
 if(step===1){
   if(inBattle()) step=3;
   else if(modal.open && q('.trail',modal)) step=2;
 } else if(step===2){
   if(inBattle()) step=3;
   else if(!modal.open && !S.room) step=1;
 } else if(step>=3&&step<=6){
   if(!inBattle()){ if(!modal.open) step=1; else if(q('.trail',modal)) step=2; }
   else if(r.phase==='over'){
     if(r.game?.won){ finishGuide(); }
     else { G.active=false; G.step=0; _saveStep(0); hideGuide(); }
     return;
   }
 }
 if(step!==G.step && step!==7){ G.step=step; _saveStep(step); }

 let targets=[], title='', text='', foot='', hand=null, stepLabel=T('步驟 ','Step ')+step+'/7';
 if(step===1){
   const free=q('button[data-do="first"]');
   const cont=q('button[data-do="continueAdv"]');
   const stages=q('.bottom button[data-do="stages"]');
   let t=null;
   const summoned=modal.open?q('.summoned button[data-do="close"]',modal):null;
   if(visible(summoned)){ hideGuide(); return; }
   else if(modal.open && !visible(free) && !visible(cont)){ hideGuide(); return; }
   else if(visible(free)){ t=free; stepLabel=T('步驟 1/7 · 首抽','Step 1/7 · Summon'); text=T('歡迎來到月光英雄錄！先點「免費首抽」，召喚你的第一位英雄。','Welcome to Moonlight! Tap Free First Summon to recruit your first hero.'); }
   else if(visible(cont)){ t=cont; stepLabel=T('步驟 1/7 · 出發','Step 1/7 · Adventure'); text=T('準備出發！點「開始戰鬥」打開冒險地圖，我帶你一步一步玩。','Ready to roll! Tap Battle to open the adventure map — I will guide you step by step.'); }
   else if(visible(stages)){ t=stages; stepLabel=T('步驟 1/7 · 地圖','Step 1/7 · Map'); text=T('點「選擇討伐目標」打開冒險地圖。','Tap Select Stage to open the adventure map.'); }
   title=visible(free)?T('歡迎！','Welcome!'):T('開始冒險！','Start Your Adventure!');
   targets=t?[t]:[]; hand=t;
 } else if(step===2){
   const node=q('button[data-do="mission:0"]',modal);
   const solo=q('button[data-do="solo:0"]',modal);
   const stam=q('.tools .staminaBtn');
   if(visible(solo)){ targets=[solo]; hand=solo; text=T('準備好了！點「單人討伐」開始 1-1。','Ready! Tap Solo Hunt to start Stage 1-1.'); }
   else if(visible(node)){ targets=[node]; hand=node; text=T('關卡會消耗月光值 🌙，但新手教學期間 1-1 免費練習。點 1-1 出發！','Stages cost Stamina 🌙, but Stage 1-1 is free while the tutorial runs. Tap 1-1 to start!'); }
   else { const back=q('button[data-do="chapter:0"]',modal)||q('button[data-do="close"]',modal); targets=visible(back)?[back]:[]; hand=back; text=T('回到冒險地圖，找到關卡 1-1。','Go back to the adventure map and find Stage 1-1.'); }
   if(visible(stam)&&!targets.includes(stam)) targets=[stam,...targets];
   title=T('月光值與第一關','Stamina & Stage 1-1');
 } else if(step===3){
   const tell=q('.journey .tell'), en=q('.journey .energyPill');
   targets=(innerHeight<720?[tell]:[tell,en]).filter(visible); // on short phones the tip needs the energy row's place
   title=T('先讓牠停下來','Stop It First');
   text=T('一個女孩躲在你身後。蘑菇碰過月亮的碎片，發狂了。','A girl hides behind you. A shard of the moon drove this mushroom mad.')+' <br>'+T('紅色標籤是牠下回合要打你多少。你每回合有 3 點能量 ⚡，可以連續出牌。','The red badge shows its next hit. You get 3 Energy ⚡ a turn, enough for several cards.');
   foot='<button type="button" class="mgNext" data-mg="next">'+T('下一步','Next')+'</button>';
 } else if(step===4||step===5){
   const c=pickCard(step===4?'setup':'attack');
   if(!c){
     step=6; G.step=6; _saveStep(6); stepLabel=T('步驟 6/7','Step 6/7');
     const end=q('.journey .endTurnBtn'); targets=visible(end)?[end]:[]; hand=end;
     title=T('結束回合','End Turn'); text=T('這回合能量已用完，點「結束回合」看魔物行動並抽新牌。','Out of playable cards — tap End Turn to watch the monster act and draw new cards.');
   } else {
     targets=[c.el]; hand=c.el;
     if(step===4){ title=T('打出第一張牌','Play your first card'); text=c.f.d?T('點這張發光的牌，再按「確認出牌」。','Tap this glowing card to play it!'):T('點發光的牌，再按「確認出牌」。先強化或舉盾，再攻擊就能觸發連段。','Tap this glowing card! Buff or shield first, then attack to trigger a Combo.'); }
     else { title=T('再出一張牌，試試連段','Play another card — try a Combo'); text=c.f.d?T('點這張攻擊牌！接在強化／舉盾後面會觸發連段，傷害更高。','Tap this Attack card! After a buff/shield it triggers a Combo for extra damage.'):T('點這張發光的牌，繼續出招！','Tap this glowing card to keep going!'); }
   }
 } else if(step===6){
   const end=q('.journey .endTurnBtn'); targets=visible(end)?[end]:[]; hand=end;
   title=T('結束回合','End Turn'); text=T('出完牌後點「結束回合」，看魔物行動，然後抽 2 張新牌。','Tap End Turn to watch the monster act, then draw 2 new cards.');
 } else if(step===7){
   const cov=q('.cover'); if(cov){ cov.style.visibility='visible'; cov.style.opacity='1'; const h1=q('.cover .end h1'), winEl=q('.cover .end .winner'); if(h1)h1.style.opacity='1'; if(winEl)winEl.style.opacity='1'; }
   title=T('教學完成！','Tutorial Complete!');
   const playing=inBattle() && S.room.phase==='play';
   const bonus=G.reward?T('獲得 +'+G.reward+' 星石。','+'+G.reward+' Starstones. '):'';
   text=bonus+(playing?T('戰鬥還在進行，先打倒牠。打完回主畫面，有人要帶你認識其他地方。','The battle continues, so finish it first. Then head Home, where someone will show you around.'):T('你已經學會基本操作。回主畫面，有人要帶你認識其他地方。','You know the basics. Head Home, where someone will show you around.'));
   foot='<button type="button" class="mgNext" data-mg="next">'+(playing?T('繼續戰鬥','Continue Battle'):T('繼續冒險','Continue Adventure'))+'</button>';
 }
 const vis=targets.filter(visible);
 lifted(vis);
 const rects=vis.map(t=>{if(!t.classList.contains('mgLift'))t.classList.add('mgLift');return t.getBoundingClientRect()});
 el.hidden=false;
 el.dataset.step=String(step);
 layoutGuide(el,rects);
 el.querySelector('.mgStep').textContent=stepLabel;
 el.querySelector('.mgTitle').textContent=title;
 if(el.dataset.textKey!==text){ el.querySelector('.mgText').innerHTML=text; el.dataset.textKey=text; }
 if(el.dataset.footKey!==foot){ el.querySelector('.mgFoot').innerHTML=foot; el.dataset.footKey=foot; }
 el.querySelector('.mgFoot').style.display=foot?'flex':'none';
 el.classList.toggle('mgDone',step===7);
 positionCard(el,rects,step,!!hand);
}
window.MoonGuideUpdate=schedule;

function layoutGuide(el,rects){
 const W=window.innerWidth,H=window.innerHeight,pad=6;
 const d=el.querySelector('.mgDim'), rings=qa('.mgRing',el);
 rings.forEach(r=>r.style.display='none');
 const holes=rects.map(r=>({l:Math.max(0,r.left-pad),t:Math.max(0,r.top-pad),r:Math.min(W,r.right+pad),b:Math.min(H,r.bottom+pad)}));
 d.setAttribute('viewBox','0 0 '+W+' '+H);
 d.setAttribute('width',String(W));
 d.setAttribute('height',String(H));
 Object.assign(d.style,{display:'block',left:'0px',top:'0px',width:W+'px',height:H+'px',background:'none'});
 const cutouts=holes.map(h=>'<rect x="'+h.l+'" y="'+h.t+'" width="'+Math.max(0,h.r-h.l)+'" height="'+Math.max(0,h.b-h.t)+'" rx="12" ry="12" fill="black"/>').join('');
 d.innerHTML='<defs><mask id="mgSpotMask"><rect x="0" y="0" width="'+W+'" height="'+H+'" fill="white"/>'+cutouts+'</mask></defs><rect x="0" y="0" width="'+W+'" height="'+H+'" fill="rgba(2,6,21,0.72)" mask="url(#mgSpotMask)"/>';
 holes.forEach((h,i)=>{const ring=rings[i]; if(!ring)return; Object.assign(ring.style,{display:'block',left:h.l+'px',top:h.t+'px',width:(h.r-h.l)+'px',height:(h.b-h.t)+'px'})});
}
function positionCard(el,rects,step,hasHand){
 const card=el.querySelector('.mgCard'), hand=el.querySelector('.mgHand');
 const W=window.innerWidth,H=window.innerHeight;
 card.style.maxWidth=Math.min(step===3&&W>H&&H<500?640:340,W-20)+'px'; // sideways: wide and low
 const cw=card.offsetWidth, ch=card.offsetHeight;
 if(!rects.length || step===7){
   card.style.left=Math.max(10,(W-cw)/2)+'px'; card.style.top=Math.max(10,(H-ch)/2)+'px';
   hand.style.display='none'; return;
 }
 const t=rects[rects.length-1];
 const below=H-t.bottom, above=t.top, handH=hasHand?42:8;
 let top;
 if(below>=ch+handH+14) top=t.bottom+handH+8;
 else if(above>=ch+handH+14) top=t.top-handH-8-ch;
 else if(below>=ch+10) top=t.bottom+6;
 else if(above>=ch+10) top=t.top-6-ch;
 else top = t.top+t.height/2 < H/2 ? H-ch-10 : 10;
 // The first battle tip explains the enemy's plan, so it sits over the cards and leaves both fighters in view.
 if(step===3){const u=q('.team')?.getBoundingClientRect(),land=W>H; top=land?H-ch-8:Math.max(t.bottom+8,(u?.bottom||0)+8);}
 top=Math.max(8,Math.min(H-ch-8,top));
 let left=t.left+t.width/2-cw/2; left=Math.max(8,Math.min(W-cw-8,left));
 card.style.left=left+'px'; card.style.top=top+'px';
 if(!hasHand){hand.style.display='none';return}
 hand.style.display='block';
 const cx=t.left+t.width/2;
 let hy, flip=false;
 const hintEl=q('.battleHint'); const hintTop=hintEl&&visible(hintEl)?hintEl.getBoundingClientRect().top:Infinity;
 const hintAbove=hintEl&&visible(hintEl)&&hintEl.getBoundingClientRect().bottom<=t.top+2;
 if(top>=t.bottom-2 && hintAbove && t.bottom+42<=H){ hy=t.bottom+1; }
 else if(top>=t.bottom-2 && !(t.bottom+40>hintTop && t.top-40>=0)){ hy=t.bottom+1; }
 else if(top>=t.bottom-2 && t.top-40>=0){ hy=t.top-40; flip=true; }
 else if(top+ch<=t.top+2){ hy=t.top-40; flip=true; if(hintEl&&visible(hintEl)){const hb=hintEl.getBoundingClientRect(); if(hy<hb.bottom && hy+40>hb.top && t.bottom+42<=H){ hy=t.bottom+1; flip=false; }} }
 else { hand.style.display='none'; return; }
 if(hintEl&&visible(hintEl)){const hb=hintEl.getBoundingClientRect(); if(hy<hb.bottom && hy+40>hb.top){ hand.classList.remove('flip'); hand.classList.add('side'); hand.style.left=Math.max(2,t.left-38)+'px'; hand.style.top=(t.top+Math.min(30,t.height/2-18))+'px'; if(t.left-38<0){hand.style.left=Math.min(W-38,t.right+2)+'px';} return; }}
 hand.classList.remove('side');
 hand.classList.toggle('flip',flip);
 hand.style.left=Math.max(4,Math.min(W-40,cx-18))+'px'; hand.style.top=hy+'px';
}

const mo=new MutationObserver(muts=>{ if(muts.every(m=>{const t=m.target.nodeType===1?m.target:m.target.parentElement; return t&&t.closest&&t.closest('#moonGuide')})) return; schedule(); });
mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','class','disabled']});
window.addEventListener('resize',schedule);
window.addEventListener('scroll',schedule,true);
document.addEventListener('click',()=>setTimeout(schedule,80),true);

/* ---------------- ACTION HOOKS ---------------- */
const _handle=handle;
handle=async function(a,n){
 if(window.BattleShow?.playing)return;
 if(a==='stamina'){ refillModal(null); return; }
 if(a==='stAd'){
   const sdk=window.PlatformSDK; if(!sdk)return;
   const fn=sdk.showRewardedAd||sdk.showRewarded;
   const res=await fn.call(sdk,'stamina_refill');
   if(res?.rewarded){ await act('staminaAd'); notify(T('月光值 +20','Stamina +20')); }
   else notify(T('廣告未完成，沒有獲得月光值','Ad not completed — no Stamina added'));
   refillModal(refillQuest); return;
 }
 if(a==='stBuy'){ await act('staminaBuy'); refillModal(refillQuest); return; }
 if(a==='fullart'){ openShowcase(n); return; }
 if(a==='continueAdv' && G.active && S?.me && !S.me.guidedOnboardingV1Done){
   const heroId=S.me.owned.includes(sel)?sel:(S.me.owned[0]??0); sel=heroId;
   adventureAction('chapter',0); schedule(); return;
 }
 if((a==='again'||a==='next') && S?.room?.mode==='quest'){
   const qid=a==='next'?Math.min(Duel.LAST,S.room.quest+1):S.room.quest;
   if(stLocal().cur<costOf(qid)){ refillModal(qid); return; }
 }
 if(a==='replayTutorial'){
   modal.close();
   await act('guidedReplay');
   if(S.room) await act('leave');
   G.step=1; G.active=true; G.plays=0; G.reward=0;
   render(); schedule();
   return;
 }
 const heroTapSel = a==='hero';
 window._lastCardPlayed=false;
 const ret=await _handle(a,n);
 const didCast=(a==='castConfirm'||a==='castNow'||(a==='cast'&&window._lastCardPlayed));
 if(didCast && G.active) G.plays++;
 if(heroTapSel && !S?.room){ openShowcase(n); }
 if(G.active){
   if(didCast && inBattle()){
     if(S.room.phase==='over'){
       if(S.room.game?.won && G.step>=3 && G.step<=6) await finishGuide();
       else if(!S.room.game?.won){ G.active=false; G.step=0; _saveStep(0); hideGuide(); }
     }
     else if(G.step===3){ G.step=4; _saveStep(4); }
     else if(G.step===4){ G.step=5; _saveStep(5); }
     else if(G.step===5){ G.step=6; _saveStep(6); }
   }
   if(a==='endTurn' && inBattle()){
     if(S.room.phase==='over'){
       if(S.room.game?.won && G.step>=3 && G.step<=6) await finishGuide();
       else if(!S.room.game?.won){ G.active=false; G.step=0; _saveStep(0); hideGuide(); }
     } else if(G.step===6){
       await finishGuide();
     }
   }
   schedule();
 }
 return ret;
};

const _sync=syncHeaderUi;
syncHeaderUi=function(){ _sync(); syncStaminaBadge(); };

modal.addEventListener('close',()=>modal.classList.remove('stModal'));

setTimeout(()=>{ try{ syncHeaderUi(); }catch{} schedule(); },0);
})();
