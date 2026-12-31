'use strict';
const {C,K,pets,tiers}=Duel,$=s=>document.querySelector(s),root=$('#root'),modal=$('#modal');
const offline=false;
const read=(key,def)=>{try{return window.PlatformSDK?.storage?.get(key,def)??JSON.parse(localStorage.getItem(key))??def}catch{return def}};
const save=(key,v)=>{try{window.PlatformSDK?.storage?.set(key,v);localStorage.setItem(key,JSON.stringify(v))}catch{}};
const icons={
 lock:'M5 10h14v11H5Z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 sword:'M3 3l5 1 12 12-4 4L4 8Z M14 20l6-6m-2 4 4 4 M14 7l3-3 4-1-1 4-3 3 M10 16l-6 6m0-8 6 6',
 strike:'M4 20L19 5M14 4h6v6M20 20L5 5M10 4H4v6M3 16l5 5M21 16l-5 5',
 shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6Z M12 6v12m-5-8h10',
 plus:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
 star:'M12 1l3 8 7 3-7 3-3 8-3-8-7-3 7-3Z M19 2v4m-2-2h4',
 fire:'M13 2c1 7-6 7-3 11 2-1 4-3 5-6 7 5 7 15-3 15S1 12 7 8c0 2 0 3 1 3-1-5 5-7 5-9Z',
 up:'M12 2l8 8h-5v11H9V10H4Z',
 eye:'M2 12q10-16 20 0-10 16-20 0Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 cards:'M8 3h13v17H8Z M5 6l-3 1 3 15 12-1 M14.5 7l3 4-3 4-3-4Z',
 people:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M2 20a7 6 0 0 1 14 0 M17 5q6 3 0 7m1 3q4 1 4 5',
 bot:'M5 7h14l2 3v8l-3 2H6l-3-2v-8Z M12 7V3m-2 0h4 M8 12v2m8-2v2m-6 3h4 M1 11v5m22-5v5',
 net:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 mute:'M3 9h4l6-5v16l-6-5H3Z M17 10l5 5m0-5-5 5',
 sound:'M3 9h4l6-5v16l-6-5H3Z M16 8q4 4 0 8m3-11q6 7 0 14',
 close:'M5 5l14 14M19 5 5 19',arrow:'M4 12h16m-6-6 6 6-6 6',
 tick:'M4 12l5 5L20 6',flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
 chest:'M3 9V7q0-4 5-4h8q5 0 5 4v2 M2 9h20v11H2Z M2 12h20m-12-1h4v4h-4Z M6 9V5m12 4V5',
 gear:'M12 2v20M2 12h20 M5 5l14 14M19 5 5 19 M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
 heart:'M12 21 3 12C-3 4 8 0 12 7 16 0 27 4 21 12Z'
};
const icon=(k,n=20)=>`<svg class="ic ${k}" width="${n}" height="${n}" viewBox="0 0 24 24" fill="${k==='heart'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(a,t,cls='',other='')=>`<button data-do="${a}" class="${cls}" ${other}>${t}</button>`;
const ib=(a,k,t)=>btn(a,icon(k),'round','title="'+t+'" aria-label="'+t+'"');
const gold=n=>`<span class="coin"></span>${n}`, gem=n=>`<span class="gem"></span>${n}`;
const pic=(id,skin=0)=>id>=100?`<div class="art s${skin} wild" style="--x:${(id-100)%5*25}%;--y:100%"></div>`:(window.V3Heroes&&Number(id)>=0&&Number(id)<100)?`<div class="art s${skin} v3SvgArt">${window.V3Heroes.portraitHtml(id,'v3ArtImg')}</div>`:`<div class="art s${skin} ${id>=30?'wild':id>=15?'crew':''}" style="--x:${id%5*25}%;--y:${id>=15?Math.floor((id%15)/5)*50:id<5?0:100}%"></div>`;
let invite=null;
let S,sel=Number(read('cd-hero',0)),mode='hunt',rank=0,pool=2,busy=false,toastTimer,botTimer,polling=false;
let oldRoom=null,pendingEquip;
const lvl=c=>window.V3Heroes?window.V3Heroes.getProg(c,S?.me).lv:Math.min(60,1+Math.floor((S.me.xp[c]||0)/60));
const escHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const action=(s)=>s.split(':');
const toast=$('#toast');
function clearNotify(){clearTimeout(toastTimer);toast.classList.remove('show');toast.textContent='';}
function notify(t){if(!t)return;(modal.open?modal:document.body).append(toast);toast.textContent=t;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.classList.remove('show');},2600)}
window.I18n?.onChange?.(()=>clearNotify());
const FX=window.DuelFX({pic,icon,dialog,btn,symbol,C,K});

function syncGameplayState(){
 if(!window.PlatformSDK)return;
 const inActiveBattle=S?.room&&S.room.phase==='play'&&!S.room.shield&&!modal.open;
 if(inActiveBattle)PlatformSDK.gameplayStart();
 else PlatformSDK.gameplayStop();
}

async function act(op,body={},quiet=false){
 if(busy||quiet&&polling)return;
 if(quiet)polling=true;else busy=true;
 const snapshot=S;
 const drawing=op==='first'||op==='pull'||op==='adFreePull';
 if(drawing){modal.close();FX.beginSummon()}
 try{
  const b={op,id:S?.room?.id||'',seq:S?.room?.seq||0,round:S?.room?.round,rev:S?.me?.rev,...body};
  const visuals=[];
  const next=await window.LocalEngine.dispatch(b,visuals);
  if(next.error){if(drawing)FX.abort();notify(next.error);return}
  // Resolve once. Keep the old board until the recorded impacts are shown.
  const presented=await window.BattleShow?.play(snapshot?.room,next.room,op,visuals);
  oldRoom=S?.room;S=next;
  if(S.meta){for(const c of S.meta.classes){const v3=window.V3Heroes?.getById?.(c.id);if(v3){c.el=v3.element;c.v3El=v3.element;c.v3=v3;}C[c.id]=c;}Object.assign(K,S.meta.cards)}

  if(!snapshot||!C[sel])focusHero(S.me.owned.includes(sel)?sel:S.me.owned[0]??0);
  if(S.out?.[0]?.pool===2){rank=0;focusHero(S.out[0].cl)}
  if(op==='leave'){clearNotify();if(oldRoom?.game){const c=oldRoom.game.p[oldRoom.mode==='local'?0:oldRoom.mine].cl;focusHero(S.me.owned.length&&!S.me.owned.includes(c)?S.me.owned.at(-1):c);}} // a borrowed hero steps aside for your own

  if(!quiet||oldRoom?.seq!==S.room?.seq)modal.close();
  if(S.room?.phase==='pick')rosterPage=0;
  if(S.room?.game?.enemy){
    clockEnds=Date.now()+(S.room.game.remaining||20000);
    support=false;
    if(!oldRoom?.game||oldRoom.round!==S.room.round)part=0
  }
  render();
  syncGameplayState();
  const rewardDelay=FX.transition(snapshot,S,op,presented);
  window.StoryPlayer?.after(S.room,op,rewardDelay);
  const g=S.room?.game,i=S.room?.mine;
  // Mobile combat (<=680px): skip the matchup toast — it covered the enemy intent pill at 390x844.
  const mobileCombat=matchMedia('(max-width:680px)').matches&&!!document.querySelector('main.journey, main.battle');
  if(g?.enemy&&(!oldRoom?.game||oldRoom.round!==S.room.round)&&!mobileCombat)notify(edgeHint(C[g.p[i].cl].el,g.enemy.el));
  if(g&&!g.enemy&&!S.room.shield&&g.p.length===2){
    if(!oldRoom?.game||oldRoom.round!==S.room.round){if(!mobileCombat)notify(edgeHint(C[g.p[i].cl].el,C[g.p[1-i].cl].el));}
    else if(!FX.metrics().level&&g.last?.edge&&g.last.t!==oldRoom.game.last?.t)notify(T('效果絕佳！','Super Effective! ')+cName(g.p[g.last.i].cl)+' +1');
  }
  if(['start','join','again','leave'].includes(op)||S.room?.phase!==oldRoom?.phase)window.scrollTo(0,0);
  if(!snapshot)FX.ready(S);
  if(snapshot&&FX.metrics().level>1)['stars','coins'].forEach((key,j)=>{if(S.me[key]!==snapshot.me[key])document.querySelectorAll('header .money')[j]?.animate([{scale:1},{scale:1.19,filter:'brightness(1.7)'},{scale:1}],360)});
  if(S.pair)dialog(T('羈絆覺醒','Bond Awakened!'),`<div class="center">${petArt(S.me.load[sel].pet,5)}<h2>${S.pair[0]}</h2><p>「${S.pair[2]}」</p><h3>${S.pair[1]}</h3>${btn('close',T('一起出發','Let\'s Go!'),'gold')}</div>`);
  if(op==='feed'&&!S.room)equipDialog(false);
  if(S.note)notify(S.note);
  if(S.out){const items=S.out;FX.onSummon(items,snapshot,()=>reveal(items))}
  if(op==='leave'&&body.next){
    if(oldRoom?.quest!=null)mission(Math.min(Duel.LAST,oldRoom.quest+1));else classic()
  }
 }catch(e){
  if(drawing)FX.abort();
  console.error(e);
  notify(T('操作發生錯誤，請重試','Action error, please retry'));
 }finally{
  if(quiet)polling=false;else busy=false;
 }
}

const modeLabel=m=>({hunt:T('魔物討伐','Hunt'),bot:T('單人對戰','AI Duel'),local:T('本機雙人','2P Local'),room:T('房號對戰','Online')})[m];
const activeModes=()=>window.ENABLE_ONLINE_PVP?['hunt','bot','local','room']:['hunt','bot','local'];


function hasClaimableQuest(){
 const c=S?.me?.commissions,pool=S?.meta?.commissionsPool;
 if(!c||!pool)return false;
 if(c.quests?.some(q=>{if(q.claimed)return false;const d=pool.find(x=>x.id===q.id);return d&&q.progress>=d.target;}))return true;
 if(!c.bonusClaimed&&c.quests?.length===3&&c.quests.every(q=>{const d=pool.find(x=>x.id===q.id);return q.claimed&&d&&q.progress>=d.target;}))return true;
 if(!c.weeklyClaimed&&(c.weeklyDone||0)>=15)return true;
 return false;
}
function commissionsModal(){
 const c=S.me.commissions,pool=S.meta.commissionsPool||[];
 if(!c)return;
 const claimedCount=c.quests.filter(q=>{const d=pool.find(x=>x.id===q.id);return q.claimed&&d&&q.progress>=d.target;}).length;
 const allClaimed=c.quests.length===3&&claimedCount===3;
 const weeklyDone=Math.min(15,c.weeklyDone||0);
 const rows=c.quests.map((q,idx)=>{
  const def=pool.find(x=>x.id===q.id)||{zh:q.id,en:q.id,target:1};
  const done=q.progress>=def.target;
  const pct=Math.min(100,Math.round(q.progress/def.target*100));
  return `<div class="questCard ${q.claimed?'claimed':done?'ready':''}">
   <div class="qMain"><b>${T(def.zh,def.en)}</b><small>${q.progress} / ${def.target} · +${StarGain.quest} ${T('星石','Starstones')}</small>
   <div class="qBar"><span style="width:${pct}%"></span></div></div>
   <div class="qAct">
    ${q.claimed?`<span class="qDone">${T('已領取','Claimed')}</span>`:done?btn('claimQuest:'+idx,T('領取 +'+StarGain.quest,'Claim +'+StarGain.quest),'gold qBtn'):c.rerollsLeft>0?btn('rerollQuest:'+idx,T('換一題','Reroll'),'plain qBtn'):`<span class="qProg">${pct}%</span>`}
   </div></div>`;
 }).join('');
 const bonusHtml=`<div class="questBonus ${c.bonusClaimed?'claimed':allClaimed?'ready':''}">
  <div><b>${T('每日全勤獎勵（'+claimedCount+'/3）','Daily Full-Clear Bonus ('+claimedCount+'/3)')}</b><small>+${StarGain.questAll} ${T('星石','Starstones')}</small></div>
  ${c.bonusClaimed?`<span class="qDone">${T('已領取','Claimed')}</span>`:btn('claimDailyBonus',T('領取 +'+StarGain.questAll,'Claim +'+StarGain.questAll),allClaimed?'gold qBtn':'plain qBtn',allClaimed?'':'disabled')}
 </div>`;
 const weeklyHtml=`<div class="questWeekly ${c.weeklyClaimed?'claimed':weeklyDone>=15?'ready':''}">
  <div class="qMain"><b>${T('每週累計委託里程碑','Weekly Commission Milestone')}</b>
  <small>${weeklyDone} / 15 · +${StarGain.weekly} ${T('星石 + SR 寵物','Starstones + SR Pet')}</small>
  <div class="qBar"><span style="width:${Math.round(weeklyDone/15*100)}%"></span></div></div>
  ${c.weeklyClaimed?`<span class="qDone">${T('已領取','Claimed')}</span>`:btn('claimWeekly',T('領取大獎','Claim'),weeklyDone>=15?'gold qBtn':'plain qBtn',weeklyDone>=15?'':'disabled')}
 </div>`;
 dialog(T('國王的緊急委託','Royal Commissions'),`<p class="qNote">${T('每日台灣時間 05:00（UTC+8）重置，每週一 05:00 重置週進度。免費更換剩餘：','Resets daily at 05:00 UTC+8 (Weekly: Mon 05:00). Free rerolls left: ')}<b>${c.rerollsLeft}/1</b></p>
  <div class="questList">${rows}</div>${bonusHtml}${weeklyHtml}
  ${btn('close',T('返回','Close'),'wide')}`);
}

function header(){
 const u=S.me;
 return `<header><div class="brand"><span>${icon('sword',28)}</span><div>Moonlight<small>月光英雄錄</small></div></div>
 <div class="tools">${btn('quests',icon('flag')+'<b>'+T('委託','Quests')+'</b>'+(hasClaimableQuest()?'<i></i>':''),'navbtn'+(hasClaimableQuest()?' lit':''),'aria-label="'+T('國王的緊急委託','Royal Commissions')+'"')}${btn('vault',icon('chest')+'<b>'+T('星石召喚','Summon')+'</b>'+(u.daily&&!u.claimed?'<i></i>':''),'navbtn'+(u.stars>=100||!u.starter?' lit':''),'aria-label="'+T('星石召喚','Summon')+'"')}${btn('vault',gem(u.stars),'money','aria-label="'+T('星石 ','Starstones ')+u.stars+'"')}
 <span class="money" title="${T('金幣','Gold')}">${gold(u.coins)}</span>
 ${ib('settings','gear',T('設定與語言','Settings & Language'))}${ib('rules','book',T('遊戲說明','Rules'))}</div></header>`;
}
function deck(c){
 const keys=[...new Set(c.deck)];
 return keys.map(k=>{
   const f=K[k],n=c.deck.filter(id=>id===k).length;
   const kn=window.I18n?I18n.cardName(f.name):f.name;
   const kd=window.I18n?I18n.cardDesc(f):f.desc;
   return `<div class="row">${symbol(f)}<div><b>${kn}</b><small>${kd}</small></div><strong>×${n}</strong></div>`;
 }).join('');
}
function badge(el){
 const label=window.I18n?I18n.elBadge(el):el;
 const title=window.I18n?I18n.el(el):el;
 const col=window.V3_HEROES_META?.ELEMENTS?.[el]?.color||Duel.colors[Duel.wheel.indexOf(el)]||'#ffd46e';
 return '<span class="elem" title="'+title+'" style="--el:'+col+'">'+label+'</span>'
}
function edgeHint(a,b){
 if(Duel.strong(a,b))return Duel.strong(b,a)?T('雙方互剋','Mutual Advantage'):T('你剋制對手','Elemental Advantage (+1)');
 if(Duel.strong(b,a))return T('對手剋制你','Elemental Disadvantage');
 return T('屬性平衡','Neutral Matchup');
}
function cycle(){
 return `<h3>${T('七屬性相剋','Elemental Wheel')}</h3><p>`+[...'水火風地雷水'].map(badge).join(' → ')+'<br>'+badge('光')+' ⇄ '+badge('暗')+' '+T('光暗不影響其他五種屬性。','Light & Dark counter each other only.')+'</p><p>'+T('每位英雄每場第一次命中的剋制攻擊 +1，再扣護甲。連擊只加一次，閃避不消耗。','First counter-element hit deals +1 bonus DMG before Armor.')+'</p>';
}
const cardKind=f=>f.d?'hit':f.ar?'guard':f.heal?'heal':f.bo?'boost':'special';
function symbol(f){
 let a=f.d?(f.ps?'fire':f.draw?'star':'strike'):f.ar?'shield':f.heal?'plus':f.dg?'eye':f.steal?'cards':f.bo?'up':'star';
 return `<span class="sigil ${a}">${icon(a,24)}</span>`;
}
let rosterPage=0,justMine=false;
const listAll=()=>[...Duel.roster,...S.me.owned.filter(i=>i>=10&&i<15)];
function focusHero(i){
 sel=i;save('cd-hero',i);
 rosterPage=Math.max(0,Math.floor(listAll().indexOf(i)/10));justMine=false;
}
function selection(second=false){
 const r=S.room,u=S.me,isRank=second?(r.fair?2:r.rank?1:0):rank;
 const included=i=>!isRank||Duel.roster.includes(i);
 const carried=u.owned.filter(included),only=(second||justMine)&&carried.length>0;
 const all=only?carried:listAll().filter(included);
 const pages=Math.ceil(all.length/10);
 rosterPage=Math.min(rosterPage,pages-1);
 const ids=all.slice(rosterPage*10,rosterPage*10+10);
 if(!ids.includes(sel))sel=ids[0];
 window.V3Heroes?.preload?.(sel); // the rest load when they are looked at
 const c=C[sel],lv=lvl(sel),loadout=u.load[sel]||{},has=u.owned.includes(sel),free=!u.starter&&!second;
 const type=activeModes();
 const caption=second?T('玩家二選擇職業','Player 2: Choose Hero'):free?T('召喚你的首位英雄','Summon Your First Hero'):T('選擇你的職業','Choose Your Hero');
 const bonus=second?0:Math.min(Math.floor(lv/5),isRank?0:6);
 const skin=second?0:loadout.skin||0;
 const button=free?'first':!has?'heroes':second?'pick':mode==='hunt'?'stages':'start';
 const label=free?T('免費首抽','Free First Summon'):!has?T('前往角色池','Go to Summon'):second?T('確認出戰','Confirm Hero'):mode==='local'?T('換玩家二選角','Player 2 Pick'):mode==='hunt'?T('選擇討伐目標','Select Stage'):T('開始對決','Start Duel');
 return `<main class="pick">
 <div class="heading"><i></i><h1>${caption}</h1><i></i></div>
 <nav class="modes">${second?btn('leave',T('取消對局','Cancel')):type.map(m=>btn('mode:'+m,icon({hunt:'fire',bot:'bot',local:'people',room:'net'}[m])+modeLabel(m),mode===m?'active':'','aria-pressed="'+(mode===m)+'"')).join('')}</nav>
 ${!second&&!free&&mode==='hunt'?(()=>{const stIdx=Math.min(Duel.LAST,u.journey?.open||0),st=Duel.stages[stIdx];return btn('continueAdv',`<span class="ctaBadge">${T('快速開戰','QUICK PLAY')}</span><strong>${T('繼續冒險 · ','Continue · ')}${numStage(st)} ${sName(st)}</strong>${icon('arrow',18)}`,'continueCta');})():''}
 <div class="catalogue">${!second&&u.owned.length?btn('filter',only?T('全部職業','All Heroes'):T('我的職業','My Heroes'),'plain'):''}<span>${T('已收集 ','Owned ')}${u.owned.length} / ${Duel.roster.length}</span>
 ${pages>1?Array.from({length:pages},(_,i)=>btn('page:'+i,(i+1)+'',rosterPage===i?'active':'','aria-label="Page '+(i+1)+'"')).join(''):''}</div>
 <div class="layout"><section class="roster ${ids.length<5?'few':''}">${ids.map(i=>btn('hero:'+i,pic(i,second?0:u.load[i]?.skin)+
 `<div class="shade"></div>${badge(C[i].el)}<span class="hp">${icon('heart',13)}${C[i].h}</span><div class="heroName">${cName(i)}</div>${u.owned.includes(i)?'<span class="check">'+icon('tick',16)+'</span>':icon('lock',15)}`,
 'hero'+(sel===i?' chosen':'')+(u.owned.includes(i)?' unlocked':''),'aria-label="'+cName(i)+'" aria-pressed="'+(sel===i)+'"')).join('')}</section>
 <aside class="pane detail" style="--accent:${c.color}">
 <div class="intro"><div class="avatar">${pic(sel,skin)}</div><div><div class="eyebrow">${cTag(sel)}${has&&!second?' · LV.'+lv:''}</div><h2>${btn('bio:'+sel,cName(sel)+' '+badge(c.el)+icon('book',15),'bioButton','aria-label="'+cName(sel)+'"')}</h2></div>
 <div class="life">${icon('heart',17)}${c.h+bonus}</div></div>
 <div class="deckTitle">${icon('cards',16)}${T('基本牌組','Base Deck')} <small>${T('12 張','12 Cards')}</small></div>
 <div class="rows">${deck(c)}</div>
 ${!second&&has?btn('equip',icon('gear',17)+T('養成與配裝','Upgrades & Gear')+' <span>'+(loadout.pet>=0?pName(loadout.pet):'')+'</span>','equip'):!second?'<div class="drawInfo">'+(free?T('免費首抽 · 必得 SR 英雄','Free First Summon · Guaranteed SR Hero'):T('未解鎖 · 抽取後出戰','Locked · Summon to play'))+'</div>':''}
 <div class="bottom">
 ${free?'<div class="hint">'+T('首抽必得一位 SR 英雄','Guaranteed SR hero on first draw')+'</div>':second?'':mode==='hunt'?'<div class="hint">'+T('已通關 ','Cleared ')+Object.keys(u.journey.score).length+' / '+Duel.stages.length+'<br>'+T('單人・結伴討伐','Solo & AI Ally')+'</div>':`<div class="rank">${btn('rank:0',T('休閒','Casual'),rank?'':'active')}${btn('rank:2',T('公平','Fair'),rank===2?'active':'')}${btn('rank:1',T('排位','Ranked'),rank===1?'active':'')}</div>`}
 ${btn(button,icon(free||!has?'star':'sword',22)+label,'gold')}</div></aside></div>
 ${!second&&!free&&mode==='hunt'&&window.StoryPlayer?chapterShelf():''}
 <footer>${free?T('35 個一般職業 ◆ 遊玩取得星石','35 Heroes ◆ Earn Starstones in Battle'):isRank===2?T('公平對戰 ◆ 只用基本牌組','Fair Mode ◆ Base decks only'):isRank?T('排位規則 ◆ 平衡上限','Ranked ◆ Capped upgrades'):mode==='hunt'?T('討伐怪物賺取經驗和星石 · 每日首勝經驗加倍','Hunt monsters for XP & Starstones · Daily First Win 2x XP'):(lv>1||(loadout.skill?.length||0)>0||loadout.pet>=0)?T('休閒對戰 ◆ 套用英雄養成','Casual ◆ Hero upgrades active'):T('休閒對戰 ◆ 自由練習','Casual Match ◆ Free practice')}${!second&&!free?' · <span style="white-space:nowrap">'+u.wins+T(' 勝 / ','W / ')+u.played+T(' 場',' Games')+'</span>':''}</footer></main>`;
}
function stages(){mapBook()}
function classic(){
 dialog(T('經典討伐','Classic Hunt'),`<p>${cName(sel)} Lv.${lvl(sel)} · ${T('戰勝魔物解鎖下一關，每關首勝另得 '+StarGain.huntFirst+' 星石。','Defeat bosses to unlock the next stage (+'+StarGain.huntFirst+' Starstones first clear).')}</p>`+Duel.monsters.map((cl,i)=>btn('hunt:'+i,`<div class="avatar">${pic(cl)}</div><div><small>0${i+1} · ${cTag(cl)} · ${window.I18n?I18n.el(C[cl].el):C[cl].el} / ${T('弱','Weak ')}${window.I18n?I18n.el(Duel.weak(C[cl].el)):Duel.weak(C[cl].el)}</small><b>${cName(cl)}</b><small>${T('勝利','Win')}: ${50+5*i} XP · ${20+5*i} ${T('星石','Starstones')}</small></div>${i>S.me.hunt?icon('lock'):S.me.firstClears.includes(i)?icon('tick'):icon('sword')}`,'stage',i>S.me.hunt?'disabled':'')).join(''));
}
function playerName(i,r=S.room){return r.mode==='local'?T('玩家'+(i?'二':'一'),'P'+(i+1)):i===r.mine?T('你','You'):r.mode==='bot'?T('電腦','AI'):r.mode==='hunt'?T('魔物','Boss'):T('對手','Rival')}
function fighter(p,i,g){
 const c=C[p.cl],active=g.cur===i&&g.phase==='play';
 let tags=[p.wk?T('攻擊 −','ATK -')+p.wk:'',p.ps?T('中毒 ','Poison ')+p.ps:'',p.dg?T('閃避','Dodge'):'',p.pet>=0?pName(p.pet)+' Lv.'+(p.petLv||1)+(p.awake===false?T(' 休息',' Rest'):''):'',...(p.statuses||[])].filter(Boolean);
 return `<div class="fighter ${active?'active':''}" id="f${i}" style="--accent:${c.color}">
 <div class="frame">${pic(p.cl,p.skin)}<div class="shade"></div><span>${playerName(i)} · ${window.I18n?I18n.el(c.el):c.el}</span><h2>${cName(p.cl)}</h2></div>
 ${BattleUI.health(p)}
 <div class="tags">${BattleUI.bonus(p.bo)}${tags.map(t=>'<span>'+t+'</span>').join('')}</div></div>`;
}
function battle(r){
 const g=r.game,i=r.mine,p=g.p[i],q=g.p[1-i],over=r.phase==='over',active=g.cur===i&&!over;
 const count=q.count??q.h.length;
 const canRedraw=!over&&active&&r.mode!=='local'&&!r.adRedrawn&&window.PlatformSDK?.canShowRewarded();
 return `<main class="battle">
 <div class="fightTop">${btn('log',icon('book',18)+T('戰報','Log'),'plain')}<div class="roundNo">${g.t>16?T('決戰時刻 ','Sudden Death '):''}${T('第 <b>'+g.t+'</b> 回合','Turn <b>'+g.t+'</b>')}</div>${over?'<span></span>':btn('giveup',icon('flag',17)+T('認輸','Forfeit'),'plain')}</div>
 <section class="arena">${fighter(p,i,g)}
 <div class="centerVs"><div class="hiddenHand">${'<i></i>'.repeat(count)}</div>
 <small>${T('對方手牌 ×','Foe Hand ×')}${count}</small><div class="versus">VS</div>
 <div class="last">${g.last?`<small>${playerName(g.last.i)}</small><b>${window.I18n?I18n.cardName(K[g.last.key].name):K[g.last.key].name}</b>`:`<b>${T('對決開始','Duel Start')}</b>`}</div></div>
 ${fighter(q,1-i,g)}</section>
 ${over?endScreen(r):`<div class="handPanel">
 <div class="turn"><i></i>${active?T('你的回合，選一張牌打出','Your Turn — Tap a Card'):r.mode==='hunt'?T('魔物行動中…','Boss Acting…'):r.mode==='bot'?T('電腦思考中…','AI Thinking…'):T('等待對手出牌…','Waiting…')}<i></i>${canRedraw?btn('adRedraw','<span class="adTag">AD</span>'+T('重抽','Redraw'),'adBtn redrawBtn'):''}</div>
 <div class="hand size${p.h.length}">${p.h.map((key,j)=>{
   const f=K[key];
   const kn=window.I18n?I18n.cardName(f.name):f.name;
   const kd=window.I18n?I18n.cardDesc(f):f.desc;
   const isSel=window._arenaSelCard===j;
   return btn('play:'+j,`${BattleUI.card(f,C[p.cl].el,f.d&&!p.spent&&Duel.strong(C[p.cl].el,C[q.cl].el),null,false,key)}<b class="cardName">${kn}</b>`,'playCard'+(isSel?' selected':''),'data-kind="'+cardKind(f)+'" '+(active?'':'disabled'));
 }).join('')}</div>${(()=>{
   const idx=window._arenaSelCard;
   if(!active||idx==null||idx<0||idx>=p.h.length)return '';
   const sf=K[p.h[idx]];if(!sf)return '';
   const sn=window.I18n?I18n.cardName(sf.name):sf.name;
   const sd=window.I18n?I18n.cardDesc(sf):sf.desc;
   return BattleUI.cardSheet({index:idx,key:p.h[idx],f:sf,name:sn,desc:sd,el:C[p.cl].el,edge:sf.d&&!p.spent&&Duel.strong(C[p.cl].el,C[q.cl].el),confirmAct:'playConfirm:'+idx,cancelAct:'playCancel',disabled:!active});
 })()}<div class="pile">${icon('cards',15)} ${T('牌庫 ','Deck ')}${p.left??p.dk.length} · ${T('手牌 ','Hand ')}${p.h.length} / 6${r.fair?T(' · 公平對戰',' · Fair'):''}</div></div>`}
 </main>`;
}
function endScreen(r){
 const g=r.game,win=g.winner===r.mine,local=r.mode==='local',a=r.reward;
 const isForfeit=!win&&!local&&g.reason==='主動認輸';
 const myU=g.p[r.mine], foeU=g.p[1-r.mine];
 const showAds=!!window.PlatformSDK?.canShowRewarded();
 const canDouble=showAds&&win&&!local&&!r.adDoubled&&a?.stars>0;
 const canRevive=showAds&&!win&&!local&&!r.adRevived&&!isForfeit;
 return `<div class="cover"><div class="pane center end"><div class="eyebrow">${T('第 '+g.t+' 回合','Turn '+g.t)}${isForfeit?T(' · 主動認輸',' · Match Forfeited'):''}</div>
 <h1>${local?playerName(g.winner)+T('獲勝',' Wins!'):win?T('對決勝利','Victory!'):isForfeit?T('已認輸','Forfeited'):T('敗北','Defeat')}</h1>
 <div class="winner">${pic(g.p[g.winner].cl)}</div>
 <h3>${cName(g.p[g.winner].cl)}</h3>
 <p>${isForfeit?T('第 '+g.t+' 回合認輸 · 我方 HP '+myU.hp+'/'+myU.max+' · 對手 HP '+foeU.hp+'/'+foeU.max+' · 本局未結算獎勵','Forfeited on Turn '+g.t+' · Your HP '+myU.hp+'/'+myU.max+' · Foe HP '+foeU.hp+'/'+foeU.max+' · No rewards earned'):(a?.mark||'')+' '+(a?.xp?T('經驗 +','XP +')+a.xp+' · Lv.'+a.lv+' · '+T('星石 +','Starstones +')+a.stars+' ':'')+(local?T('贏家金幣 +2','Winner +2 Coins'):'')}</p>
 ${!win&&!local&&!isForfeit?lastWords(r):''}${newlyRead(r)}
 ${isForfeit?`<div class="fx-tip tactic">${T('提示：可返回選角切換剋制屬性英雄，或先強化專屬武器後再戰！','Tip: Switch to a counter-element hero or upgrade your weapon before a rematch!')}</div>`:(!win&&!local?(()=>{const myCl=g.p[r.mine].cl,foeCl=g.p[1-r.mine].cl,fEl=C[foeCl].el,wkRaw=Duel.weak(fEl),wk=window.I18n?I18n.el(wkRaw):wkRaw,fElLabel=window.I18n?I18n.el(fEl):fEl,elHint=!Duel.strong(C[myCl].el,fEl)&&wkRaw?T(`試試用${wk}屬性英雄，對${fElLabel}屬性對手多 +1 傷害。`,`Try a ${wk} hero for +1 bonus damage against ${fElLabel} foes. `):'';return `<div class="fx-tip tactic">${elHint}${T('對手蓄力或高傷時先舉盾再反擊！','Raise a shield when your foe powers up, then counterattack!')}</div>`})():'')}
 ${canDouble?btn('adDoubleStars','<span class="adTag">AD</span>'+T('看廣告星石 ×2','Watch Ad: 2x Starstones'),'adBtn wide'):''}
 ${canRevive?btn('adRevive','<span class="adTag">AD</span>'+T('看廣告復活續戰 (50% HP)','Watch Ad: Revive (50% HP)'),'adBtn wide'):''}
 ${r.mode==='hunt'&&win&&r.stage<4?btn('next',T('前往下一關','Next Stage'),'gold'):btn('again',win||local?T('再戰一局','Play Again'):T('再試一次','Try Again'),'gold')}
 <div class="two">${btn('log',T('查看戰報','Log'))}${btn('leave',T('回主畫面','Home'))}</div></div></div>`;
}
function waiting(r){
 return `<section class="pane center handover">${icon('eye',42)}<h2>${T('請交給','Pass Device to ')}${playerName(r.mine)}</h2><p>${r.phase==='pick'?T('輪到你選擇職業','Choose your hero'):T('對方的手牌已遮住','Opponent hand hidden')}</p>${btn('reveal',r.phase==='pick'?T('選擇職業','Pick Hero'):T('查看我的手牌','Show My Hand'),'gold')}</section>`;
}

function refreshBattle(r){
 const board=$('.battle');
 if(!board||!board.querySelector('.handPanel')||r?.phase!=='play'||r.shield||
    oldRoom?.id!==r.id||oldRoom.round!==r.round||oldRoom.mine!==r.mine||oldRoom.shield)return false;
 const t=document.createElement('template');t.innerHTML=battle(r);
 const patch=selector=>{
   const a=board.querySelector(selector),b=t.content.querySelector(selector);
   if(a&&b&&!a.isEqualNode(b))a.replaceWith(b)
 };
 for(const sel of ['.roundNo','.hiddenHand','.centerVs>small','.last','.turn','.pile'])patch(sel);
 for(const i of [0,1]){
   const sel='#f'+i;
   $(sel).classList.toggle('active',i===r.game.cur);
   patch(sel+' .vitals');patch(sel+' .tags')
 }
 const a=board.querySelector('.hand'),b=t.content.querySelector('.hand');
 const sheet=board.querySelector('#cardDetailSheet'), newSheet=t.content.querySelector('#cardDetailSheet');
 if(sheet&&!newSheet)sheet.remove();
 else if(!sheet&&newSheet)a.after(newSheet);
 else if(sheet&&!sheet.isEqualNode(newSheet))sheet.replaceWith(newSheet);
 const nextHand=Array.from(b.children);
 if(a.childElementCount!==b.childElementCount)a.replaceWith(b);
 else for(let i=0;i<a.childElementCount;i++){
   const prev=a.children[i],next=nextHand[i];
   if(!prev.isEqualNode(next)){
     prev.replaceWith(next)
   }
 }
 return true
}

function syncHeaderUi(){
 const h=root.querySelector(':scope > header');
 if(!h||!S?.me)return;
 const t=document.createElement('template');t.innerHTML=header();
 const nh=t.content.firstElementChild;
 if(nh&&!h.isEqualNode(nh))h.replaceWith(nh);
}
function render(){
 const r=S.room;clearTimeout(botTimer);
 root.classList.toggle('ending',r?.phase==='over');
 if(r?.game?.enemy){if(!refreshQuest(r))root.innerHTML=header()+questBoard(r)}
 else if(!refreshBattle(r))root.innerHTML=header()+(!r?selection():r.shield||r.phase==='wait'?waiting(r):r.phase==='pick'?selection(true):battle(r));
 if(['bot','hunt'].includes(r?.mode)&&r.phase==='play'&&r.game.cur===1)botTimer=setTimeout(()=>act('bot'),950);
 if(typeof syncTutorialHighlight==='function')syncTutorialHighlight();
 window.BattleShow?.mount(r);
 syncHeaderUi();
 syncGameplayState();
}
function dialog(title,html){
 modal.innerHTML=`<div class="dhead"><h2>${title}</h2>${ib('close','close',T('關閉','Close'))}</div><div class="dbody">${html}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 if(typeof syncTutorialHighlight==='function')syncTutorialHighlight();
 syncGameplayState();
}
function rules(){
 dialog(T('對決指南','How to Play'),`${btn('guide:0',T('重看新手引導','Replay Tutorial'),'wide')}${cycle()}<h3>${T('把對手的生命降到 0','Drop Opponent to 0 HP')}</h3><p>${T('每人有 12 張職業牌。先手拿 3 張，後手拿 4 張並多 2 點生命。','Each hero has a 12-card deck. Play 1 card per turn to attack, build Armor, or heal.')}</p>
 <h3>${T('輪到你時','On Your Turn')}</h3><p>${T('先減少 2 點護甲、結算中毒與回合效果，再抽 1 張。點一張牌立刻打出，接著換人。手牌上限 6 張。','Armor decays by 2, Poison deals 2 DMG, then you draw 1 card (max hand 6).')}</p>
 <h3>${T('狀態與決戰','Status & Sudden Death')}</h3><p>${T('護甲最多 10，優先抵傷。穿甲直接扣血。第 17 回合起進入決戰扣血。','Max Armor 10. Pierce ignores Armor. Sudden Death begins on Turn 17.')}</p>
 ${btn('world',T('月輝王都 · 故事背景','Moonlit Kingdom Lore'),'wide')}
 <p>${T('鍵盤 1–6 可以出牌，Esc 關閉視窗。進度自動儲存在本機與平台雲端。','Keys 1–6 play cards, Esc closes dialogs. Progress auto-saves locally.')}</p>`);
}

const petStage=lv=>lv>=5?3:lv>=3?2:1; // Lv.3 and Lv.5 evolve
function petArt(i,lv){
 let j=i>5?i-1:i;
 return `<span class="familiar ${i===5?'':'s'+petStage(lv)}" style="--px:${j%4*100/3}%;--py:${j>=4?100:0}%">${i===5?'<b>🐸</b>':''}</span>`
}
function kennel(u,eq){
 const a=u.journey;
 return `<h3>${T('隨行夥伴 · 寵物糧 ','Companions · Pet Food ')}${a.food}</h3>
 <p>${T('章節討伐可發動羈絆。同屬性被動效果 ×1.5，重複取得或餵食可升至 Lv.5。','Matching element boosts passive ×1.5. Feed or pull duplicates to upgrade up to Lv.5.')}</p>
 ${[0,6,4,1,7,2,3,8,5].map(i=>{
  const p=pets[i],lv=u.pets[i]||0,bIdx=Duel.link(sel,i),b=bIdx>=0?Duel.bonds[bIdx]:null;
  const pEl=window.I18n?I18n.el(p[4]):p[4];
  const pDesc=window.I18n?I18n.petDesc(i,p[1]):p[1];
  const pSrc=window.I18n?I18n.petSrc(i,p[5]):p[5];
  const pPvp=window.I18n?I18n.petPvp(i,p[6]):p[6];
  const bStr=b?(window.I18n?(' ◆ '+I18n.bondName(bIdx,b[2])+' · '+I18n.bondDesc(bIdx,b[3])):(' ◆ '+b[2]+' · '+b[3])):'';
  return `<div class="petLine">${btn('pet:'+i,petArt(i,lv)+`<span><b>${pName(i)} · ${pEl} ${lv?'Lv.'+lv:pSrc} ${p[4]===C[sel].el?T('✧ 共鳴','✧ Sync'):''}</b><small>${pDesc}${bStr}</small><small>${T('對戰 · ','Duel · ')}${pPvp}</small></span>`,'opt '+(eq.pet===i?'active':''),lv?'':'disabled')}${lv&&lv<5?btn('feed:'+i,T('餵食','Feed'),'',a.food?'':`disabled data-why="${T('完成每日 3 場集章取得寵物糧','Earn Pet Food from daily stamps')}"`):''}</div>`
 }).join('')}
 <details><summary>${T('查看十組羈絆','View 10 Hero-Pet Bonds')}</summary>${Duel.bonds.map(([c,i,n,t],idx)=>`<p>${cName(c)} × ${pName(i)} <b>${window.I18n?I18n.bondName(idx,n):n}</b><br>${window.I18n?I18n.bondDesc(idx,t):t}</p>`).join('')}</details>`
}
function effort(){
 const a=S.me.journey;
 return `<div class="effort"><b>${T('努力之證 ','Daily Stamps ')}${Math.min(3,S.me.daily)} / 3</b><p>${Array.from({length:7},(_,i)=>i<a.streak?'✦':'✧').join(' ')}<br>${T('累積 '+a.stamps+' 枚，每枚送 1 份寵物糧。集 3 枚得幸運兔。','Total '+a.stamps+' stamps (+1 Pet Food each; 3 stamps unlock Lucky Bunny).')}</p></div>`
}
function equipDialog(reset){
 const u=S.me,lv=lvl(sel),slots=[5,15,25].filter(x=>lv>=x).length;
 if(reset)pendingEquip={skill:[],pet:-1,skin:0,...structuredClone(u.load[sel]||{})};
 const eq=pendingEquip,skills=S.meta.skills.filter(s=>s.cl===sel||s.cl===-1);
 dialog(cName(sel)+' · '+T('養成','Upgrades'),`<div class="stats">Lv.${lv} · ${lv===30?T('已滿級','MAX'):(u.xp[sel]||0)%60+' / 60 XP'} · HP +${Math.floor(lv/5)}</div>
 <h3>${T('技能欄 ','Skill Slots ')}${eq.skill.length} / ${slots}</h3><p>${T('Lv.5、15、25 各開一欄，替換基本牌，重複取得可升至 Lv.3。','Unlock slots at Lv.5, 15, 25 to replace base cards (up to Lv.3).')}</p>
 ${skills.map(s=>{
   const slv=u.skills[s.id];
   const kObj=K['s'+s.id+'_'+(slv||1)];
   return btn('skill:'+s.id,`<b>${tiers[s.tier]} · ${window.I18n?I18n.cardName(s.name):s.name} ${slv?'Lv.'+slv:T('未取得','Locked')}</b><small>${window.I18n?I18n.cardDesc(kObj):kObj?.desc}</small>`,'opt '+(eq.skill.includes(s.id)?'active':''),!slv?'disabled':'')
 }).join('')}
 ${kennel(u,eq)}
 <h3>${T('造型','Skins')}</h3><p>${T('每 5 級生命 +1，Lv.30 開放專屬榮耀造型。','+1 HP every 5 levels. Lv.30 unlocks Glory skin.')}</p>
 <div class="two">${[T('原色','Default'),T('琥珀','Amber'),T('極光','Aurora'),T('榮耀','Glory')].map((n,i)=>btn('skin:'+i,n,eq.skin===i?'active':'',!i||(i===3?lv===30:u.wardrobe[sel+'-'+i])?'':'disabled')).join('')}</div>
 ${btn('saveEquip',T('儲存配裝','Save Loadout'),'gold sticky')}`);
}
function vault(){
 const u=S.me;
 const showAds=!!window.PlatformSDK?.canShowRewarded();
 const adLeft=Math.max(0,2-(u.adPulls||0));
 dialog(T('星石召喚','Starstone Summon'),`<div class="stats">${gem(u.stars)} ${T('星石','Starstones')} · ${T('今日 ','Today ')}${u.daily} ${btn('claim',u.claimed?T('已領取','Claimed'):u.daily?T('領取獎勵','Claim +'+StarGain.dailyBattle):T('完成 1 場','Play 1 Game'),'',u.claimed||!u.daily?'disabled':'')}</div>
 <p>${T('每日登入 +'+StarGain.login+' 星石。完成 1 場對戰可再領 +'+StarGain.dailyBattle+' 星石與技能。','Daily login +'+StarGain.login+' Stars. Play 1 battle to claim +'+StarGain.dailyBattle+' Stars & a skill!')}</p>
 ${effort()}<nav>${[T('技能池','Skills'),T('寵物池','Pets'),T('角色池','Heroes')].map((n,i)=>btn('pool:'+i,n,pool===i?'active':'')).join('')}</nav>
 <div class="banner">${pool===2?'<div class="mystery">'+('<i>?</i>'.repeat(5))+'</div>':icon(pool?'star':'cards',54)}
 <h3>${[T('職業技能與通用技能','Class & Universal Skills'),T('隨行夥伴 ＋ 累積獎勵','Companions + Roll Milestones'),T('一般職業 35 種','35 Unique Hero Classes')][pool]}</h3></div>
 ${pool===1?`<p>${T('累積 '+u.journey.rolls+' 抽（第 1 抽贈霜狐，第 3 抽贈雷鼬）。','Total rolls: '+u.journey.rolls+' (1st: Frost Fox, 3rd: Bolt Weasel).')}</p>`:''}
 <div class="rates">${S.meta.rates[pool].map((a,i)=>a?' <span>'+(pool===2?[T('N 職業','N Hero'),T('R＋琥珀','R+Amber'),T('SR＋極光','SR+Aurora'),'',T('神秘','Mythic')][i]:tiers[i])+' '+a/100+'%</span>':'').join('')}</div>
 <p>${pool===2?T('每抽必得角色，重複會變成該角色碎片，可用來升星。十連至少 R。','A hero every pull. Duplicates become shards for Star Up. 10x guarantees R+.'):T('十連至少 SR。80 抽保底 SSR，目前 '+u.pity[pool]+' 抽。','10x guarantees SR+. 80-pull SSR pity ('+u.pity[pool]+'/80).')} ${btn('rates',T('機率明細','Rates'),'plain')}</p>
 <div class="two">${btn('pull:1',T('單抽 ','1x ')+gem(100),'gold',u.stars<100?'disabled':'')}${btn('pull:10',T('十連 ','10x ')+gem(900),'gold',u.stars<900?'disabled':'')}</div>
 ${showAds?btn('adFreePull','<span class="adTag">AD</span>'+T('看廣告免費抽 1 次（今日剩 '+adLeft+'/2）','Watch Ad: Free 1x Pull ('+adLeft+'/2 left)'),'adBtn wide',adLeft?'':'disabled'):''}
 <h3>${T('烈焰組合包','Flame Starter Pack')}</h3><p>${T('星炎突刺、壁壘、烈斬與小火龍各一份。','3 Starflame Skills + Ember Drake companion.')}</p>${btn('pack',T('購買組合包 ','Buy Pack ')+gem(300),'wide',u.stars<300?'disabled':'')}
 ${btn('history',T('最近 50 筆紀錄','Summon History'),'wide')}`);
}
function rates(){
 const rows=S.meta.rates[pool].map((v,i)=>v?'<h3>'+(tiers[i]||T('神秘','Mythic'))+' · '+v/100+'%</h3>':'').join('');
 dialog(T('召喚機率','Drop Rates'),rows+'<p>'+T('技能與寵物池 80 抽必出 SSR，十連保底 SR。角色池十連保底 R。','Skills & Pets: 80-pull SSR pity, 10x SR+ guarantee. Heroes: 10x R+ guarantee.')+'</p>'+btn('vault',T('返回召喚','Back'),'wide'));
}
function reveal(out){
 if(out.length===1&&out[0].pool===2){
  const o=out[0];dialog(o.free?T('首抽成功','First Hero Summoned!'):T('角色召喚','Hero Summoned!'),`<section class="summoned"><div class="winner">${pic(o.cl)}</div><h2>${cName(o.cl)}</h2><p>${cTag(o.cl)}</p>${btn('close',T('使用這個職業','Use This Hero'),'gold')}</section>`);return
 }
 dialog(T('召喚結果','Summon Results'),out.map((o,i)=>`<div class="reward tier${o.tier}" style="animation-delay:${i*.09}s">${icon('star')} ${tiers[o.tier]||T('神秘','Mythic')} · ${o.cl!=null?cName(o.cl):o.name}</div>`).join('')+btn('vault',T('返回召喚','Back'),'wide'));
}

async function handle(a,x){
 const n=Number(x);
 if(a==='close'){modal.close();syncGameplayState();return}
 if(busy||FX.busy()||window.StoryPlayer?.isOpen())return;
 if(a==='retry'){act('state');return}
 if(!S)return;
 const adventure=adventureAction(a,n);if(adventure)return adventure;
 switch(a){
  case 'settings':FX.options();break;
  case 'lang':window.I18n?.setLang(x);oldRoom=null;render();FX.options();break;
  case 'guide':FX.tutorial(n);break;
  case 'quality':case 'still':case 'fxsound':case 'fxmusic':case 'fxtest':FX.config(a,n);break;
  case 'rules':rules();break;
  case 'quests':commissionsModal();break;
  case 'claimQuest':await act('claimQuest',{index:n});commissionsModal();break;
  case 'claimDailyBonus':await act('claimDailyBonus');commissionsModal();break;
  case 'rerollQuest':await act('rerollQuest',{index:n});commissionsModal();break;
  case 'claimWeekly':await act('claimWeekly');commissionsModal();break;
  case 'replayTutorial':{
    modal.close();
    await act('replayTutorial');
    const heroId=S.me.owned.includes(sel)?sel:(S.me.owned[0]??0);
    sel=heroId;
    if(typeof tutStep!=='undefined'){tutStep=0;tutDismissed=false;tutRoomId=null;}
    act('start',{mode:'quest',quest:0,cl:heroId});
    break;
  }
  case 'continueAdv':{
    const stIdx=Math.min(Duel.LAST,S.me.journey?.open||0);
    const heroId=S.me.owned.includes(sel)?sel:(S.me.owned[0]??0);
    sel=heroId;
    const start=()=>act('start',{mode:'quest',quest:stIdx,cl:heroId});
    if(lvWarn(heroId,Duel.stages[stIdx])){mission(stIdx);break;} // too weak: show the stage and the way to level up first
    if(window.StoryPlayer)StoryPlayer.before(stIdx,start);else start();
    break;
  }
  case 'first':act('first');break;
  case 'heroes':pool=2;vault();break;
  case 'page':rosterPage=n;render();break;
  case 'filter':justMine=!justMine;rosterPage=0;sel=S.me.owned[0]??0;render();break;
  case 'stages':stages();break;
  case 'hunt':act('start',{cl:sel,mode:'hunt',stage:n,rank:false});break;
  case 'next':
    if(window.PlatformSDK)await PlatformSDK.showMidgame();
    mode='hunt';rank=0;act('leave',{next:true});
    break;
  case 'again':
    if(window.PlatformSDK)await PlatformSDK.showMidgame();
    act('again');
    break;
  case 'adDoubleStars':{
    const res=await window.PlatformSDK?.showRewarded('medium');
    if(res?.rewarded)act('adDoubleStars');
    else notify(T('廣告未完成，未發放獎勵','Ad skipped — no bonus granted'));
    break;
  }
  case 'adRevive':{
    const res=await window.PlatformSDK?.showRewarded('large');
    if(res?.rewarded)act('adRevive');
    else notify(T('廣告未完成，無法復活','Ad skipped — revive cancelled'));
    break;
  }
  case 'adFreePull':{
    const res=await window.PlatformSDK?.showRewarded('medium');
    if(res?.rewarded)act('adFreePull',{pool});
    else notify(T('廣告未完成，未抽卡','Ad skipped — no pull granted'));
    break;
  }
  case 'adRedraw':{
    const res=await window.PlatformSDK?.showRewarded('small');
    if(res?.rewarded)act('adRedraw');
    else notify(T('廣告未完成，未重抽','Ad skipped — hand unchanged'));
    break;
  }
  case 'hero':sel=n;if(!S.room)save('cd-hero',n);render();break;
  case 'mode':{const left=$('.modes .active')?.getBoundingClientRect().left;if(mode!==x)rank=0;mode=x;if(!S.me.owned.includes(sel)&&S.me.owned.length)focusHero(S.me.owned[0]);render();const b=$('.modes .active');if(b&&FX.metrics().level>1)b.animate([{translate:(left-b.getBoundingClientRect().left)+'px',filter:'brightness(1.5)'},{translate:'0px'}],230);break}
  case 'rank':rank=n;if(rank&&!Duel.roster.includes(sel))focusHero(S.me.owned.find(i=>Duel.roster.includes(i))??0);render();break;
  case 'start':act('start',{cl:sel,mode,rank:rank===1,fair:rank===2});break;
  case 'pick':act('pick',{cl:sel});break;
  case 'leave':case 'reveal':case 'claim':act(a);break;
  case 'play':if(window._arenaSelCard!==n){window._arenaSelCard=n;render();break;}
  case 'playConfirm':window._arenaSelCard=-1;FX.remember(n);return act('play',{index:n});
  case 'playCancel':window._arenaSelCard=-1;render();break;
  case 'giveup':dialog(S.room.quest!=null?T('確定撤退？','Retreat?'):T('確定認輸？','Forfeit?'),'<p>'+(S.room.quest!=null?T('本局撤退不獲得獎勵。','Retreating earns no rewards.'):T('本局將立即結束。','End this battle now?'))+'</p><div class="two">'+btn('close',T('繼續遊戲','Keep Fighting'))+btn('confirm',T('確認','Confirm'))+'</div>');break;
  case 'confirm':act('giveup');break;
  case 'log':dialog(T('本局戰報','Battle Log'),S.room.game.log.map(([t,msg])=>'<p class="entry"><b>'+t+'</b>'+(window.I18n?.logText?I18n.logText(msg):msg)+'</p>').join(''));break;
  case 'equip':equipDialog(true);break;
  case 'skill':{let arr=pendingEquip.skill;if(arr.includes(n))arr.splice(arr.indexOf(n),1);else if(arr.length<[5,15,25].filter(l=>lvl(sel)>=l).length)arr.push(n);else return notify(T('沒有空的技能欄','No free skill slots'));equipDialog(false);break}
  case 'skin':pendingEquip.skin=n;equipDialog(false);break;
  case 'feed':act('feed',{pet:n});break;
  case 'pet':pendingEquip.pet=pendingEquip.pet===n?-1:n;equipDialog(false);break;
  case 'saveEquip':act('equip',{...pendingEquip,cl:sel});break;
  case 'pool':pool=n;vault();break;
  case 'vault':if(!S.me.starter&&!S.room){notify(T('先完成免費首抽','Claim your Free First Summon first!'));break}if(S.room)notify(T('返回選角後可召喚','Return to Lobby to summon'));else vault();break;
  case 'pull':act('pull',{pool,count:n});break;
  case 'rates':rates();break;
  case 'pack':act('pack');break;
  case 'history':dialog(T('召喚紀錄','Summon History'),(S.history.map(o=>'<p class="entry">'+escHtml(new Date(o.at).toLocaleString())+' · '+escHtml(o.name)+'</p>').join('')||'<p>'+T('尚無紀錄','No history yet')+'</p>')+btn('vault',T('返回召喚','Back'),'wide'));break;
 }
}

document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.disabled||b.getAttribute('aria-disabled')==='true'){
  if(FX.metrics().shake)b.animate([{translate:'-4px'},{translate:'5px'},{translate:'-3px'},{translate:'0'}],170);
  notify(b.dataset.why||({pull:T('星石不足，可完成對戰賺取','Not enough Starstones'),pack:T('需要 300 星石','Requires 300 Starstones'),claim:S.me.claimed?T('今日已領取','Already claimed today'):T('先完成一場對戰','Play 1 battle first'),hunt:T('請先通過前一關','Clear previous stage first'),skin:T('尚未解鎖這個造型','Skin locked'),skill:T('尚未取得此技能','Skill locked'),pet:T('尚未取得這隻寵物','Pet locked'),play:T('等待你的回合','Wait for your turn')}[b.dataset.do?.split(':')[0]]||T('目前無法使用','Unavailable')));return
 }
 if(b.matches('.gold,.navbtn')&&FX.metrics().shake)try{navigator.vibrate?.(9)}catch{}
},true);
document.addEventListener('click',e=>{const b=e.target.closest('button[data-do]');if(b&&!b.disabled)handle(...action(b.dataset.do))});
document.addEventListener('keydown',e=>{if(!e.repeat&&!modal.open&&!window.StoryPlayer?.isOpen()&&/^[1-6]$/.test(e.key)&&!e.ctrlKey&&!e.altKey&&!e.metaKey)document.querySelectorAll('.playCard')[+e.key-1]?.click()});
modal.addEventListener('close',()=>syncGameplayState());

// Boot: initialize PlatformSDK, then load local state & opening animation
window.I18n?.applyDocumentLang();
FX.opening(['arena.webp']);
(async()=>{
 if(window.PlatformSDK){
  await PlatformSDK.init({
   onMute:()=>FX.setMuted(true),
   onUnmute:()=>FX.setMuted(false),
   onAdsStateChange:()=>{if(S)render()}
  });
  window.LocalEngine.reload();
 }
 await act('state');
 window.PlatformSDK?.loadingFinished();
})();
