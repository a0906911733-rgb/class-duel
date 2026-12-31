'use strict';
let support=false,part=0,clockEnds=0,tutStep=0,tutRoomId=null,tutDismissed=false,battleSpeed=1,battleAuto=false,battlePaused=false,autoTimer=0,selectedCardIdx=-1,selectedCardRoom=null,selectedCardTurn=-1;
function stopAuto(){ clearTimeout(autoTimer); autoTimer=0; }
function scheduleAutoPlay(){
 stopAuto();
 if(!battleAuto||battlePaused||!S?.room||S.room.mode!=='quest'||S.room.phase!=='play') return;
 const g=S.room.game, p=g?.p?.[S.room.mine];
 if(!p||g.cur!==S.room.mine) return;
 const delay=battleSpeed===2?320:650;
 autoTimer=setTimeout(()=>{
   if(!battleAuto||battlePaused||!S?.room||S.room.phase!=='play') return;
   const r=S.room, gr=r.game, u=gr.p[r.mine], energy=u.energy??3;
   const playable=u.h.map((k,idx)=>({idx,f:K[k],cost:Duel.cardCost(K[k])})).filter(c=>c.f&&u.frozen!==c.idx&&c.cost<=energy);
   if(playable.length){
     // Prefer setup/shield first if not yet primed, then attack
     const setups=u.turnSetups||{};
     const needSetup=!(setups.buff||setups.shield||setups.debuff);
     const pick=(needSetup?playable.find(c=>!c.f.d&&(c.f.ar||c.f.bo||c.f.heal)):null)||playable.find(c=>c.f.d)||playable[0];
     adventureAction('castNow',pick.idx);
   } else {
     adventureAction('endTurn');
   }
 }, delay);
}
function openPauseModal(){
 battlePaused=true; stopAuto();
 let dlg=document.getElementById('v3PauseDlg');
 if(!dlg){
   dlg=document.createElement('dialog'); dlg.id='v3PauseDlg'; dlg.className='v3Dlg';
   dlg.addEventListener('cancel',e=>{ e.preventDefault(); closePauseModal(); });
   document.body.append(dlg);
 }
 dlg.innerHTML='<div class="v3Panel" role="document"><header class="v3PHead"><h2>⏸ '+T('戰鬥暫停','Battle Paused')+'</h2><button type="button" class="v3X" data-bp="resume">✕</button></header>'
   +'<div class="v3PBody"><div class="v3BtnCol">'
   +'<button type="button" class="v3Gold" data-bp="resume">▶ '+T('繼續戰鬥','Resume Battle')+'</button>'
   +'<button type="button" class="v3Btn" data-bp="speed">⏩ '+T('戰鬥速度：','Battle Speed: ')+battleSpeed+'x</button>'
   +'<button type="button" class="v3Btn'+(window.ClassDuelV3&&!window.ClassDuelV3.isAutoUnlocked()?' locked':'')+'" data-bp="auto">'+(window.ClassDuelV3&&!window.ClassDuelV3.isAutoUnlocked()?'🔒 '+T('自動戰鬥（通關第 1 章解鎖）','Auto-Battle (Clear Ch.1)'):'🤖 '+T('自動戰鬥：','Auto-Battle: ')+(battleAuto?T('開啟','ON'):T('關閉','OFF')))+'</button>'
   +'<button type="button" class="v3Btn" data-bp="settings">⚙️ '+T('設定','Settings')+'</button>'
   +'<button type="button" class="v3Btn danger" data-bp="retreat">🏳️ '+T('撤退','Retreat')+'</button>'
   +'</div></div></div>';
 if(!dlg.open) dlg.showModal();
 dlg.onclick=e=>{
   const b=e.target.closest('[data-bp]'); if(!b) return;
   const actName=b.dataset.bp;
   if(actName==='resume'){ closePauseModal(); }
   else if(actName==='speed'){ battleSpeed=battleSpeed===1?2:1; document.documentElement.dataset.battleSpeed=String(battleSpeed); openPauseModal(); render(); }
   else if(actName==='auto'){ if(window.ClassDuelV3&&!window.ClassDuelV3.isAutoUnlocked()){ notify('🔒 '+T('通關第 1 章解鎖自動戰鬥','Auto-Battle unlocks after Chapter 1')); return; } battleAuto=!battleAuto; openPauseModal(); render(); }
   else if(actName==='settings'){ closePauseModal(); if(window.V3Settings) window.V3Settings.open(); }
   else if(actName==='retreat'){ closePauseModal(); battleAuto=false; handle('giveup'); }
 };
 window.MoonGuideUpdate?.();
}
function closePauseModal(){
 battlePaused=false;
 const dlg=document.getElementById('v3PauseDlg');
 if(dlg&&dlg.open) dlg.close();
 if(battleAuto) scheduleAutoPlay();
 window.MoonGuideUpdate?.();
}
const T=(zh,en)=>window.I18n?I18n.t(zh,en):zh;
const cName=id=>window.I18n?I18n.className(id,C[id]?.n):C[id]?.n;
const cTag=id=>window.I18n?I18n.classTag(id,C[id]?.tag):C[id]?.tag;
const stg=r=>r.stageData||Duel.stages[r.quest];
const sName=s=>s.wager?s.name:window.I18n?I18n.stageName(s.index,s.name):s.name;
const sArea=s=>s.wager?T('遺物對決','Relic Duel'):s.weekly?T('每週首領','Weekly Boss'):window.I18n?I18n.areaName(s.ch,s.area):s.area;
const sTip=s=>window.I18n?I18n.stageTip(s.index,s.tip):s.tip;
const CHAPTER_ECHO_EN=['The hum fades from the glade. Beneath the first Mooncore lies a royal serial—and a whisper: "Do not return this to the throne."','The ice gives up a frozen banner: "By order of the throne: recover." The last expedition never came home.','A scorched ledger surfaces in the forge: "Summoning Roll · Third." Which attempt are we?','Ten lost seconds rise from the broken web: a crowned figure atop the spire, and a light rising from below.','The dragon’s last whisper: "You are not the first to carry the shards back." The five Mooncores point south, to the royal spire.','Only an empty suit of armor sits on the throne. For three years the orders came from a voice that had learned to sound like the king. Its threads run down beneath the tower.'];
const storyLoc=v=>window.DuelStoryText?DuelStoryText.loc(v):v;
const pName=i=>window.I18n?I18n.petName(i,pets[i][0]):pets[i][0];

function monsterPic(s){
 if(s.wager)return `<div class="art monster rivalArt">${window.V3Heroes.bustHtml(s.hero,'rivalImg',1)}</div>`;
 if(s.ch===5)return `<div class="art monster six" style="--k:${s.k*25}%"></div>`; // chapter 6 has its own sheet
 if(s.boss)return pic(Duel.monsters[s.ch]);
 const k=4*s.ch+s.k;
 return `<div class="art monster" data-row="${Math.floor(k/5)}" style="--px:${k%5*25}%"></div>`
}
const stars=n=>'<span class="rating" data-stars="'+(n||0)+'"><b class="starOn">'+'★'.repeat(n||0)+'</b><i class="starOff">'+'☆'.repeat(3-(n||0))+'</i></span>';
const numStage=s=>s.wager?Wager.vsLabel():s.weekly?Weekly.label(s):(s.ch+1)+'–'+(s.k+1);
// The last bosses of chapters 5 and 6 turn dark in their second phase.
const WEAK2=n=>n===24||n===29?' → '+TacticsUI.weakHtml('暗'):'';
function mapBook(ch=Math.floor(S.me.journey.open/5)){
 const a=S.me.journey,s=Duel.stages[ch*5+4],c=C[sel];
 dialog(T('月輝大陸','Moonlit Realm'),`<div class="mapHero" style="--a:${Duel.colors[Duel.wheel.indexOf(s.el)]}">
 <div><small>${T('第 '+(ch+1)+' 章','Ch. '+(ch+1))} · Lv.${Duel.stages[ch*5].lv}–${Duel.stages[ch*5+4].lv}</small><h2>${sArea(s)}</h2>
 <b>${badge(s.el)} ${T('弱點','Weak')} ${TacticsUI.weakHtml(s.el)}${WEAK2(ch*5+4)}</b>
 <small>${cName(sel)} Lv.${lvl(sel)} · ${edgeHint(c.el,s.el)}</small>${lvWarn(sel,Duel.stages[Math.min(Duel.LAST,S.me.journey.open||0)].ch===s.ch?Duel.stages[Math.min(Duel.LAST,S.me.journey.open||0)]:s)}</div>
 <div class="atlas">${monsterPic(s)}</div></div>
 <nav class="chapter">${Duel.chapters.map((_,i)=>btn('chapter:'+i,T('第'+'一二三四五六'[i]+'章','Ch.'+(i+1)),ch===i?'active':'')).join('')}</nav>
 <div class="trail">${Duel.stages.slice(ch*5,ch*5+5).map(t=>{
 const id=t.index,locked=id>a.open;
 return btn('mission:'+id,`<div class="portrait">${monsterPic(t)}</div><span><small>${numStage(t)} ${t.boss?T('首領 ','Boss '):''}Lv.${t.lv}</small><b>${sName(t)}</b></span>${stars(a.score[id])}${window.Stamina?Stamina.nodeBadge(id):''}${icon(locked?'lock':'arrow',17)}`,'pathNode '+(id===a.open?'current':'')+(t.boss?' boss':''),locked?`disabled data-why="${T('通過前一關後解鎖','Clear previous stage to unlock')}"`:'')
 }).join('')}</div>
 <p>${T('每關首勝 +'+StarGain.stageFirst+' 星石。全章滿星得「'+s.title+'」和 '+StarGain.chapterFull+' 星石。','First clear: +'+StarGain.stageFirst+' Starstones. 15★ chapter bonus: +'+StarGain.chapterFull+' Starstones.')}</p>
 ${a.score[s.index]?btn('fog:'+s.index,T('重溫 · 章末殘響','Replay · Chapter Echo'),'wide'):''}
 ${chapterShelf()}<div class="two mapFooter">${btn('classic',T('經典討伐 ','Classic Hunt ')+S.me.firstClears.length+'/5')}${btn('world',T('王都手記','Lore'))}</div>`)
}

function chapterShelf(){
 const cleared=Duel.stages.filter(s=>S.me.journey.score[s.index]).length;
 return btn('journal',icon('book',19)+T(' 調查筆記',' Investigation journal')+' · '+cleared+' / '+Duel.stages.length,'wide')
}
function journal(page){
 const {open,score}=S.me.journey;
 const ch=Number.isInteger(page)&&page>=0&&page<6?page:Math.min(5,Math.floor(open/5));
 const boss=ch*5+4;
 const pages=Duel.stages.slice(ch*5,boss+1);
 const next=pages.find(s=>!score[s.index]);
 const heading=T('調查筆記','Investigation journal');
 const objective=!next?T('本章結案 · 重看月之記憶','Chapter cleared · Review memory'):
   next.index<=open?numStage(next)+' · '+storyLoc(DuelStories[next.index].before.at(-1).text):T('完成前一章後解鎖','Finish the previous chapter');
 dialog(heading,`<section class="cd-notes">
   <header><img src="traveler.webp" alt=""><div><small>${T('失憶的旅人','The lost traveler')}</small>
   <h3>${sArea(pages[0])}</h3></div></header>
   <nav>${Duel.chapters.map((_,i)=>btn('notes:'+i,T('第'+(i+1)+'章','Ch '+(i+1)),ch===i?'active':'')).join('')}</nav>
   <p>${objective}</p>
   ${btn('memory:'+boss,'☾ '+(score[boss]?T('重播月之記憶','Replay Moon Memory'):T('擊敗首領解鎖記憶','Defeat boss to unlock memory')),'wide',score[boss]?'':'disabled')}
   ${pages.map(s=>{
     const i=s.index,tale=DuelStories[i],can=i<=open,won=!!score[i];
     return `<article><b>${numStage(s)} · ${can?storyLoc(tale.title):T('尚未解鎖','Locked')}</b>
       ${won?'<p>'+storyLoc(tale.after.at(-1).text)+'</p>':''}
       ${can?'<div class="two">'+btn('prologue:'+i,T('戰前','Before'))+btn('epilogue:'+i,T('戰後','After'),'',won?'':'disabled')+'</div>':''}</article>`
   }).join('')}
   ${btn('chapter:'+ch,T('前往地圖','Open map'),'gold')}</section>`)
}
function storyIndex(id){
 if(!window.StoryPlayer?.has(id))return '';
 const tale=DuelStories[id];
 return `<div class="storyIndex" ${tale.art?`data-scene="${tale.art}"`:''}><span aria-hidden="true"></span><div><small>${T('關卡故事','Stage Story')}</small><b>${storyLoc(tale.title)}</b></div>
 ${btn('recap:'+id,T('回顧劇情','Replay'))}</div>`
}
function storyMenu(id){
 const s=Duel.stages[id],won=!!S.me.journey.score[id];
 if(!s||!StoryPlayer.has(id))return;
 const canSee=won||StoryPlayer.seen(id,'after');
 dialog(storyLoc(DuelStories[id].title),`<div class="mapHero"><div><small>${numStage(s)} · ${sArea(s)}</small><h2>${sName(s)}</h2>
 <small>${T('可重複觀看，不消耗資源。','Free to replay anytime.')}</small></div><div class="atlas">${monsterPic(s)}</div></div>
 <div class="storyReplay"><div class="two">${btn('prologue:'+id,T('出發前','Prologue'),'gold')}
 ${StoryPlayer.has(id,'after')?btn('epilogue:'+id,canSee?T('勝利後','Epilogue'):T('勝利後解鎖','Clear to Unlock'),'',canSee?'':`disabled data-why="${T('通關後即可重看這段劇情','Clear stage to unlock')}"`):''}</div></div>
 ${btn('mission:'+id,T('返回關卡','Back to Stage'),'wide')}`)
}
function storyResult(r){
 return r.mode==='quest'&&r.game.won&&window.StoryPlayer?.has(r.quest,'after')?
   btn('epilogue:'+r.quest,icon('book',17)+T('戰後劇情','Epilogue'),'storyCoda'):''
}
// Stages 1-1 to 1-3 are gentle, so the warning starts once the gap really matters.
function lvWarn(c,s){
 const gap=s.lv-lvl(c);
 return gap>=3?`<b class="lvGap">⚠ ${T('等級太低：建議 Lv.'+s.lv+'，現在 Lv.'+lvl(c),'Too low: Lv.'+s.lv+' advised, now Lv.'+lvl(c))}</b>`:'';
}
function mission(n){
 const s=Duel.stages[n],a=S.me.journey,c=C[sel],pet=S.me.load[sel]?.pet;
 dialog(numStage(s)+' '+sName(s),`<div class="mapHero">
 <div><small>${sArea(s)} · ${T('推薦','Rec.')} Lv.${s.lv}</small><h2>${badge(s.el)} ${s.hp} HP</h2>
 <b>${T('弱點','Weak')} ${TacticsUI.weakHtml(s.el)}${WEAK2(n)} ${stars(a.score[n])}</b><small>${s.boss?T('首領 · ','Boss · ')+(window.I18n?I18n.moveName(s.moves[2]):s.moves[2])+' '+s.moves[3]+T(' 傷害',' DMG'):T('一般魔物','Monster')}</small></div>
 <div class="atlas">${monsterPic(s)}</div></div>
 <p>${sTip(s)}${s.boss?T('。半血以下進入第二階段。','. Enters Phase 2 below 50% HP.'):''}${s.ch?T((s.boss?'':'。')+'第 12 輪起每輪攻擊 +2。',(s.boss?'':'.')+' Enrages (+2 ATK/turn) from Turn 12.'):''}</p>
 <div class="loadInfo"><div>${badge(c.el)} ${cName(sel)} Lv.${lvl(sel)} · ${edgeHint(c.el,s.el)} </div><button type="button" class="petLink" data-pets="${sel}">${pet>=0?petArt(pet,S.me.pets[pet])+' '+pName(pet)+' Lv.'+S.me.pets[pet]+' '+(Duel.link(sel,pet)>=0?(window.I18n?I18n.bondName(Duel.link(sel,pet),Duel.bonds[Duel.link(sel,pet)][2]):Duel.bonds[Duel.link(sel,pet)][2]):''):T('🐾 還沒帶寵物，去挑一隻','🐾 No pet yet: choose one')}</button></div>
 <p>★ ${T('過關','Clear')} · ★ ${T('10 輪內','≤10 Turns')} · ★ ${T('半血以上','≥50% HP')} · ${a.score[n]?T('已首通','First Clear Claimed'):T('首通 +'+StarGain.stageFirst+' 星石','First Clear: +'+StarGain.stageFirst+' Starstones')+(s.boss?T('，取得'+pName(s.egg)+'蛋',' + '+pName(s.egg)+' Egg'):'')}</p>
 ${lvWarn(sel,s)?`<div class="lvWarn">${lvWarn(sel,s)}${btn('lvup:'+sel,T('先去升級','Level Up First'),'')}</div>`:''}
 ${storyIndex(n)}
 ${window.Stamina?Stamina.missionLine(n):''}
 ${btn('solo:'+n,icon('sword')+T('單人討伐','Solo Hunt'),'gold')}
 ${btn('party:'+n,icon('people')+T('結伴討伐','AI Companion Hunt'),'wide')}
 ${btn('chapter:'+s.ch,T('返回章節','Back to Map'),'plain')}`)
}
function party(n){
 const companions=S.me.owned.filter(c=>c!==sel),s=Duel.stages[n];
 dialog(T('結伴討伐','Companion Hunt'),`<h3>${sName(s)} · ${s.partyHp} HP</h3>${s.boss?`<p>${T('每 4 輪使出','Every 4 turns: ')}${window.I18n?I18n.moveName(s.moves[2]):s.moves[2]} (${s.partyBig} ${T('傷害','DMG')})</p>`:''}
 <p>${T('兩人輪流出牌，接著魔物行動。大招打全隊，各受 70%。每場全隊可救援一次。','Two heroes act before the monster. AoE hits both for 70%. One Rescue allowed per battle.')}</p>
 ${window.ENABLE_ONLINE_PVP?btn('online:'+n,icon('net')+T('開房邀朋友','Create Co-op Room'),'gold')+btn('room',T('輸入好友房號','Join by Code'),'wide'):''}
 <h3>${T('選擇電腦同伴','Choose AI Companion')}</h3><p>${T('同伴使用你持有的英雄、實際等級與配裝。獎勵歸出戰主角。','Uses your owned hero, level & loadout.')}</p>
 ${companions.map(c=>btn('ally:'+c,`<div class="portrait">${pic(c)}</div><span>${cName(c)} Lv.${lvl(c)}<small>${edgeHint(C[c].el,s.el)}</small></span>${badge(C[c].el)}`,'pathNode','data-stage="'+n+'"')).join('')||`<p>${T('再收集一位英雄就能帶隊出發。','Summon another hero to unlock AI Companion mode.')}</p>`}
 ${btn('mission:'+n,T('返回關卡','Back'),'plain')}`)
}
function scene(n){
 const s=Duel.stages[n];
 if(!S.me.journey.score[n])return;
 if(window.StoryPlayer?.has(n,'after'))return StoryPlayer.replay(n,'after');
 dialog(T('章末殘響 · ','Chapter Echo · ')+sArea(s),`<div class="center"><div class="winner">${monsterPic(s)}</div><p>${T(s.scene,CHAPTER_ECHO_EN[s.ch]||s.scene)}</p>${btn('close',T('收下這段回憶','Close'),'gold')}</div>`)
}
function world(){
 dialog(T('月輝王都','Moonlit Kingdom'),`<h3>${T('誰打碎了月亮？','Who Broke the Moon?')}</h3><p>${T('千年來，聖月鎮壓著深淵。直到那一夜，一道光從王城尖塔直刺蒼穹，聖月裂成五枚月核，墜落在五片大地。','For a thousand years, the Pale Moon sealed the Abyss. One night a beam tore upward from the royal spire, shattering it into five Mooncores that fell across five realms.')}</p>
 <p>${T('全城都忘了那十秒發生了什麼。宮廷以星石召喚異界英雄，命你回收碎片、重鑄封印——可碎片上的殘響，似乎在警告你別這麼做。','Everyone in the capital forgot those ten seconds. The court summoned heroes from beyond with Starstones and ordered the shards recovered—yet the echoes within them seem to warn against it.')}</p>
 <h3>${T('探索 6 大章節 · 30 道關卡','6 Chapters · 30 Stages')}</h3><p>${T('善用屬性相剋、技能欄位與隨行夥伴羈絆，收集星石與全圖鑑英雄！','Master elemental counters, skill slots, and pet bonds to conquer all 25 stages!')}</p>
 ${btn('close',T('我知道了','Got It'),'gold')}`)
}

function tutActive(r){
 if(window.MoonGuide)return false;
 return !!(r&&r.mode==='quest'&&r.quest===0&&r.phase==='play'&&S?.me&&!S.me.tutorialDone&&!tutDismissed);
}
function syncTutorialHighlight(){
 document.querySelectorAll('.tut-highlight').forEach(el=>el.classList.remove('tut-highlight'));
 const r=S?.room;
 if(!tutActive(r))return;
 const board=$('.journey');
 if(!board)return;
 let target=null;
 if(tutStep===0)target=board.querySelector('.tell');
 else if(tutStep===1)target=board.querySelector('.playCard[data-kind="hit"]:not(:disabled)')||board.querySelector('.playCard:not(:disabled)');
 else if(tutStep===2)target=board.querySelector('.playCard[data-kind="guard"]:not(:disabled)')||board.querySelector('#f0 .ward')||board.querySelector('.playCard:not(:disabled)');
 else if(tutStep===3)target=board.querySelector('.energyPill');
 else if(tutStep===4)target=board.querySelector('.endTurnBtn');
 if(target)target.classList.add('tut-highlight');
}
function renderTutorial(r){
 if(!tutActive(r))return '';
 const steps=[
  [T('看懂魔物意圖','Read Enemy Intent'),T('上方標籤預告魔物這回合的傷害，先看意圖再決定進攻或防禦。','The badge above the monster previews its attack. Check it before playing!')],
  [T('打出攻擊牌','Play an Attack Card'),T('點一張高亮的攻擊牌造成傷害——每張牌左上角標示所需能量 ⚡。','Tap a highlighted Attack card to strike. Top-left ⚡ shows its Energy cost.')],
  [T('舉盾防禦','Raise a Shield'),T('有護甲／閃避牌時先出防禦可擋下傷害，接著再攻擊還能觸發「反擊連段 +2」！','Play a Shield/Dodge card to block incoming damage — follow with an Attack for Counter Combo (+2)!')],
  [T('3 能量與連段','3 Energy & Combos'),T('每回合有 3 點能量 ⚡。同回合串聯「強化／防禦／削弱 → 攻擊」或連打 2 張攻擊就會觸發 ✦ 連段！','You get 3 Energy ⚡ per turn. Chain Buff/Shield/Debuff → Attack or 2+ Attacks for ✦ COMBO!')],
  [T('結束回合與屬性相剋','End Turn & Elements'),T('出完牌後點「結束回合」讓魔物行動並抽 2 張新牌。剋制屬性首擊額外 +1 傷！完成教學立刻領 +300 星石。','Tap End Turn to resolve enemy intent & draw 2 cards. Counter-elements deal +1 DMG! Finish to claim +300 Starstones.')]
 ];
 const [title,body]=steps[Math.min(4,tutStep)];
 return `<div id="battleTutorial" class="tutBanner" role="region" aria-label="${T('實戰引導','Battle Tutorial')}">
  <div class="tutHead"><span class="tutBadge">${T('實戰引導','GUIDE')} ${tutStep+1}/5</span><strong>${title}</strong>${btn('tutSkip',T('跳過教學','Skip'),'plain tutSkip')}</div>
  <p>${body}</p>
  <div class="tutFoot">${btn('tutNext',tutStep===4?T('完成並領 +300 星石','Finish & Claim +300 ★'):T('下一步','Next'),'gold tutNext')}</div>
 </div>`;
}

function miniBar(u){return BattleUI.health(u)}

function questBoard(r){
 const g=r.game,s=stg(r),e=g.enemy,a=g.next,i=r.mine,p=g.p[i],ally=g.p[1-i],active=g.cur===i,over=r.phase==='over';
 window.V3Heroes?.preload?.(g.p.map(u=>u.cl));
 if(!ally?.hp)support=false;
 if(!e.parts?.[part])part=e.parts?.[0]?0:e.parts?.[1]?1:0;
 const to=a.aoe?T('全隊','All'):ally?(a.target===i?T('你','You'):T('隊友','Ally')):T('你','You');
 const status=[e.dg?T('閃避','Dodge'):'',e.ps?T('中毒 ','Poison ')+e.ps:'',e.wk?T('削弱 ','Weak -')+e.wk:'',e.egg?T('毒卵 ','Egg ')+Math.max(0,8-e.egg.start+e.hp)+'/'+e.egg.left+'T':''].filter(Boolean).join(' · ');
 if(!clockEnds)clockEnds=Date.now()+g.remaining;
 if(over){ battleAuto=false; stopAuto(); } else if(battleAuto && active && !battlePaused){ scheduleAutoPlay(); }
 const canMull=!over&&g.t===1&&g.mull&&!p.attacks&&!Object.keys(p.plays||{}).length;
 const canRedraw=!over&&!r.wager&&!canMull&&active&&!r.adRedrawn&&window.PlatformSDK?.canShowRewarded();
 return `<main class="journey ${r.quest===0&&!s.wager?'cd-first ':''}${ally?'withAlly':'solo'}">
 <div class="fightTop"><b class="stageTurn">${numStage(s)} · ${T('第 '+g.t+' 輪','Turn '+g.t)}${s.ch&&g.t>=12?T(' 暴走',' ENRAGE'):''}</b><div class="ctrlGroup">${over?'':btn('battleSpeed',battleSpeed+'x','plain ctrlBtn'+(battleSpeed===2?' active':''))+(()=>{const aOk=!window.ClassDuelV3||window.ClassDuelV3.isAutoUnlocked();return btn('battleAuto',aOk?T('自動','Auto'):icon('lock',18),'plain ctrlBtn'+(battleAuto&&aOk?' active':'')+(aOk?'':' locked'),aOk?'':'data-why="'+T('通關第 1 章解鎖','Unlocks after Chapter 1')+'" aria-label="'+T('自動戰鬥（未解鎖）','Auto-Battle (Locked)')+'"')})()+btn('battlePause','Ⅱ','plain ctrlBtn','aria-label="'+T('暫停','Pause')+'"')+btn('giveup',icon('flag',18),'plain ctrlBtn retreatBtn','aria-label="'+T('撤退','Retreat')+'" title="'+T('撤退','Retreat')+'"')}</div></div>
 ${over?'':TacticsUI.bar(g)}
 <div class="moonField">
 <section class="enemy pane ${r.wager?'':over&&g.won?'cd-clear':'cd-taint'} ${e.phase2?'rage':''}" id="f2">
 <div class="frame">${monsterPic(s)}</div>
 <div class="enemyInfo">${!over?BattleUI.intent(e,a,to):''}${g.rv&&!over?`<p class="rvThink" aria-live="polite">💭 ${TacticsUI.think(g)}</p>`:''}<small${g.rv?' hidden':''}>${!over&&!r.wager&&e.hp<=e.max/2&&DuelStories[r.quest]?.warning?'<strong class="cd-whisper">'+storyLoc(DuelStories[r.quest].warning)+'</strong>':s.weekly&&!over?Weekly.chip(s):sArea(s)} · ${e.phase2?T('第二階段','Phase 2'):s.wager?cName(s.hero):s.boss?T('首領','Boss'):T('魔物','Monster')} ${status}</small><h2>${badge(e.el)} ${sName(s)}</h2>
 ${miniBar(e)}${over?'':TacticsUI.foe(g)}
 </div></section>
 ${e.parts&&!over?`<div class="two split">${e.parts.map((v,k)=>btn('part:'+k,`${T('分身 ','Split ')}${k+1} · ${v} HP <progress value="${v}" max="${Math.ceil(e.max/4)}"></progress>`,part===k?'active':'',v?'':'disabled')).join('')}</div>`:''}
 <section class="team">${g.p.map((x,j)=>`<div class="unit ${x.hp?'':'fallen'} ${j===g.cur?'acting':''}" id="f${j}">
 <div class="frame heroTallFrame">${window.V3Heroes?(h=>g.p.length>1?h:h.replace(/src="full-(\d+)\.webp([^"]*)"/,'src="hd/bust-$1.webp" data-full="full-$1.webp"').replace(/src="form\/full-(\d+-\d)\.webp([^"]*)"/,'src="form/bust-$1.webp" data-full="form/full-$1.webp"'))(window.V3Heroes.portraitHtml(x.cl,'combatHeroImg')):pic(x.cl,x.skin)}${x.pet>=0?`<span class="petMate">${petArt(x.pet,x.petLv||1)}</span>`:''}</div><div class="unitText"><small>${j===i?T('你','You'):g.ai?T('同伴','Ally'):T('朋友','Co-op')} · Lv.${x.lv} ${badge(C[x.cl].el)} ${x.spent?'':Duel.strong(C[x.cl].el,e.el)?T('剋','+1'):''}</small>
 <h3>${cName(x.cl)} ${x.hp?'':T('倒地','KO')}</h3>${miniBar(x)}${over?'':TacticsUI.mech(x)}</div>
 <div class="status">${BattleUI.bonus(x.bo)}${[x.ps?T('中毒 ','Poison ')+x.ps:'',x.limit!==10?T('護甲上限 ','Max ARM ')+x.limit:'',x.wk?T('攻 −','ATK -')+x.wk:'',x.dg||x.evades?T('閃避 ×','Dodge ×')+((x.dg||0)+(x.evades||0)):'',x.pet>=0?pName(x.pet)+' Lv.'+x.petLv+(x.same?T(' ✧共鳴',' ✧Sync'):''):'',x.b>=0?(window.I18n?I18n.bondName(x.b,Duel.bonds[x.b][2]):Duel.bonds[x.b][2]):'',g.guard===j?T('嘲諷','Taunt'):''].filter(Boolean).map(z=>'<span class="sChip">'+z+'</span>').join(' ')}</div></div>`).join('')}</section>
 </div>
 ${!over&&g.log.length>1?`<div class="tipLine"><span class="actionLog">${window.I18n?.logText?I18n.logText(g.log[0][1]):g.log[0][1]}</span></div>`:''}
 ${over?questEnd(r,s):(()=>{
  if(tutRoomId!==r.id){tutRoomId=r.id;tutStep=0;tutDismissed=false;}
  if(selectedCardRoom!==r.id||selectedCardTurn!==g.t){selectedCardRoom=r.id;selectedCardTurn=g.t;selectedCardIdx=-1;}
  if(selectedCardIdx>=p.h.length)selectedCardIdx=-1;
  window._advTutActive=tutActive(r);
  const energy=p.energy??3,maxE=p.maxEnergy??3;
  const setups=p.turnSetups||{};
  const comboPrimed=!!(setups.buff||setups.shield||setups.debuff||(p.attacksThisTurn||0)>=1);
  const hasPlayable=p.h.some((k,idx)=>p.frozen!==idx&&Duel.cardCost(K[k])<=energy);
  return `${renderTutorial(r)}
 <div class="fightTop command">
  <div class="cmdLeft">${btn('log',icon('book',20),'plain logIconBtn','aria-label="'+T('戰報','Log')+'" title="'+T('戰報','Log')+'"')}<span class="energyPill ${energy>maxE?'over':energy===0?'empty':''}" role="status" aria-label="${T('能量','Energy')} ${energy}/${maxE}">⚡ <b>${energy}</b>/${maxE}</span>
  ${comboPrimed?`<span class="comboReadyPill">✦ ${T('連段就緒','Combo Ready')}</span>`:''}</div>
  <div class="cmdRight">
  ${canMull?btn('mulligan',T('重抽','Redraw'),'mullBtn','title="'+T('每場可免費重抽一次起手牌','One free opening redraw per battle')+'"'):''}
  ${canRedraw?btn('adRedraw','<span class="adTag">AD</span>'+T('重抽','Redraw'),'adBtn redrawBtn'):''}
  ${ally?.hp?btn('support',T('支援・','Aid: ')+(support?T('隊友','Ally'):T('自己','Self')),support?'active':'',active?'':'disabled'):ally&&!g.rescued?btn('rescue',T('救援','Rescue'),'',active?'':'disabled'):`<small class="deckMeta">${T('牌庫 ','Deck ')}${p.left}</small>`}
  ${btn('endTurn',T('結束回合','End Turn'),'endTurnBtn'+(!hasPlayable?' pulse':''),active?'':'disabled')}
  </div></div>
 ${window.BattleHints?BattleHints.bar(p,energy,comboPrimed,hasPlayable,active):''}
 <div class="hand size${p.h.length}">${p.h.map((key,j)=>{
 const tc=TacticsUI.cardParts(p,key,g),f=tc.f,ice=p.frozen===j,web=p.web===j,cost=Duel.cardCost(f),cantAfford=cost>energy;
 const good=f.d&&Duel.strong(tc.el||C[p.cl].el,e.el);
 const isComboReady=!ice&&!cantAfford&&!!f.d&&comboPrimed;
 const kName=window.I18n?I18n.cardName(f.name):f.name;
 const kDesc=window.I18n?I18n.cardDesc(f):f.desc;
 const dis=ice||!active||cantAfford;
 const why=ice?T('冰封一輪，請選別張牌','Frozen for 1 turn'):cantAfford?T('能量不足，點「結束回合」補充能量','Not enough Energy — tap End Turn'):T('等待隊友出牌','Waiting');
 const isSel=selectedCardIdx===j;
 const cardTitle=ice?T('凍結','Frozen'):kName;
 return btn('cast:'+j,`${BattleUI.card(f,tc.el||C[p.cl].el,good&&(!p.spent||ally),cost,isComboReady,key)}${tc.html}<b class="cardName">${cardTitle}${ice?'':tc.suffix}</b>`,'playCard'+tc.cls+(cantAfford?' unaffordable':'')+(isComboReady?' comboReady':'')+(isSel?' selected':''),`data-kind="${cardKind(f)}" aria-pressed="${isSel}" `+(dis?`disabled data-why="${why}"`:''))
 }).join('')}</div>${(()=>{
   if(selectedCardIdx<0||selectedCardIdx>=p.h.length||!active)return '';
   const sk=p.h[selectedCardIdx],st=TacticsUI.cardParts(p,sk,g),sf=st.f;
   if(!sf)return '';
   const sIce=p.frozen===selectedCardIdx,sWeb=p.web===selectedCardIdx,sCost=Duel.cardCost(sf),sCant=sCost>energy;
   const sGood=sf.d&&Duel.strong(st.el||C[p.cl].el,e.el)&&(!p.spent||ally);
   const sCombo=!sIce&&!sCant&&!!sf.d&&comboPrimed;
   const sName=sIce?T('凍結','Frozen'):(window.I18n?I18n.cardName(sf.name):sf.name)+st.suffix;
   const sDesc=(sWeb?T('蛛網 −2 · ','Web -2 · '):'')+(window.I18n?I18n.cardDesc(sf):sf.desc)+(sf.ar&&ally&&[0,19,7].includes(p.cl)?T(' · 嘲諷',' · Taunt'):'')+(support&&(sf.ar||sf.bo||sf.heal)?T(' → 隊友',' → Ally'):'');
   const sDis=sIce||!active||sCant;
   const sWhy=sIce?T('冰封一輪，請選別張牌','Frozen for 1 turn'):sCant?T('能量不足，點「結束回合」補充能量','Not enough Energy — tap End Turn'):'';
   return BattleUI.cardSheet({index:selectedCardIdx,key:sk,f:sf,name:sName,desc:sDesc,extra:TacticsUI.sheet(p,sk,g),el:st.el||C[p.cl].el,cost:sCost,comboReady:sCombo,edge:sGood,confirmAct:'castConfirm:'+selectedCardIdx,cancelAct:'castCancel',disabled:sDis,why:sWhy});
 })()}`;
 })()}</main>`
}

function retryTip(s,g,c){
 const e=g.enemy,wkRaw=TacticsUI.weakOf(e.el).length,wk=TacticsUI.weakText(e.el);
 const eEl=window.I18n?I18n.el(e.el):e.el;
 const edge=Duel.strong(C[c].el,e.el);
 if(window.I18n?.isEn()){
   const elTip=!edge&&wkRaw?`A ${wk} hero hits ${eEl} monsters harder. `:'';
   if(s.index===0)return 'Defeat Tip: Build Armor or Buff before heavy enemy hits, then counter-strike — or upgrade your hero and try again!';
   if(s.index===1)return elTip+'Vine Sprite drains HP every 2nd turn. Raise a shield on even turns to block the drain.';
   if(s.index===2)return elTip+'Slimes heal on Turns 3 & 6. Chain buff + attack cards to burst them down.';
   if(s.index===3)return elTip+'Bark Bear starts with 4 Armor. Use light hits or pierce cards before heavy strikes.';
   if(s.index===4)return e.parts?'Defeat both slime splits! Finish the low-HP split first.':'Watch the enemy intent — raise a shield or dodge before Heavy Slam on Turn 4.';
   if(s.index===5)return elTip+'Snow Fox dodges the first hit — spend a small attack first, then strike hard.';
   return elTip+(s.boss?('Boss casts '+I18n.moveName(s.moves[2])+' every 4 turns — save a shield or dodge when you see the warning intent!'):'Watch the enemy intent — raise a shield before heavy attacks.');
 }
 const elTip=!edge&&wkRaw?`換${wk}屬性英雄，打${e.el}屬性魔物比較痛。`:'';
 const tips=[
   `戰敗提示：面對敵人攻擊前先舉盾或強化，再反擊輸出，或先強化英雄後再試一次！`,
   elTip+'藤蔓精每兩輪吸血一次，偶數輪先舉盾擋住傷害，牠就吸不到血。',
   elTip+'第 3、6 輪史萊姆會回血，把強化和攻擊連著出，別讓牠補回來。',
   elTip+'樹皮熊開場有 4 點護甲，先用小攻擊破甲，重擊留到下一輪。',
   e.parts?'兩邊的分身都要打倒，先用小攻擊收掉殘血分身，別浪費重擊。':'看到敵人高傷意圖（第 4 輪沉重壓頂）時，先舉盾或閃避再攻擊。',
   elTip+'雪狐會閃過第一擊，先打一張小攻擊破閃避，再接重擊。'
 ];
 if(tips[s.index])return tips[s.index];
 return elTip+(s.boss?`每 4 輪會使出「${s.moves[2]}」，看到高傷意圖時先舉盾或閃避再攻擊。`:'看到敵人高傷意圖時，先舉盾再攻擊。');
}

// Say the biggest reason first: level, then element, then wind-ups.
function lossReason(s,g,c){
 const gap=s.lv-lvl(c);
 if(gap>=2)return T('輸在等級：這關建議 Lv.'+s.lv+'，你是 Lv.'+lvl(c)+'。升幾級再來會好打很多。','Your level was the problem: Lv.'+s.lv+' is advised and you are Lv.'+lvl(c)+'. A few levels will make a big difference.');
 if(Duel.strong(s.el,C[c].el))return T('輸在屬性：'+s.el+'剋'+C[c].el+'。換一個沒被剋的英雄試試。','Your element was the problem. Try a hero this monster is not strong against.');
 if(g.king)return g.enemy.phase2?T('牠已經分裂了：先把一隻打倒，剩下那隻的攻擊會少四成，再收尾。','It has split. Finish one half first: the one left alone hits 40% softer.'):T('重點是護膜：牠第 3 回合長出護膜、第 4 回合重壓。先留兩張攻擊牌把護膜打破，重壓只剩四成。','Watch the film: it grows on turn 3 and slams on turn 4. Keep two attacks to tear it and the slam loses 60%.');
 if(s.ch>0&&g.t>3)return T('重點是蓄力：牠每 3 輪會放大招。先留一張牌引爆元素反應，就能打斷，傷害少六成。','Watch the wind-up: every third turn it hits hard. Save a card to set off a reaction and it loses 60% of its damage.');
 return retryTip(s,g,c);
}
function questEnd(r,s){
 if(r.wager)return Wager.endHtml(r,s);
 if(r.weekly)return Weekly.endHtml(r,s);
 const g=r.game,a=r.reward,w=g.won,c=g.p[r.mine].cl;
 const showAds=!!window.PlatformSDK?.canShowRewarded();
 const meet=w&&!S.me.starter&&!S.me.owned.length; // no hero yet: the free summon comes before the next stage
 if(meet)window.DuelFXControl?.loadClips(['sum-wait-sr','sum-hit-sr']);
 const canDouble=showAds&&w&&!r.adDoubled&&a?.stars>0;
 const canRevive=showAds&&!w&&!r.adRevived&&g.reason!=='主動認輸';
 return `<div class="cover"><div class="pane center end questEnd"><div class="eyebrow">${sArea(s)} · ${T(g.t+' 輪','Turn '+g.t)}</div><h1>${w?T('討伐勝利','Victory!'):g.reason==='主動認輸'?T('撤退','Retreated'):T('敗北','Defeat')}</h1>
 <div class="winner">${w?pic(c):monsterPic(s)}</div>${w?BattleUI.rank(a.score):'<h3>'+sName(s)+'</h3>'}
 <p>${a?.xp?`${T('經驗','XP')} +${a.xp} · ${T('星石','Starstones')} +${a.stars}${a.fp?' · FP +'+a.fp:''}`:T('本局未結算獎勵','No rewards earned')}</p>
 ${a?.starParts?.length>1?`<p class="starParts">${a.starParts.map(z=>'<span>'+T(z[0],z[1])+' '+(z[2]<0?'−'+-z[2]:'+'+z[2])+'</span>').join('')}</p>`:''}
 ${!w&&a?.staminaRefund!=null&&window.Stamina?Stamina.refundLine(a,g.reason==='主動認輸'):''}
 ${!w?lastWords(r):''}${newlyRead(r)}
 ${a?.tutorialBonus?`<p class="tutRewardLine">✦ ${T('新手教學完成獎勵：星石 +','Tutorial Complete Bonus: +')}${a.tutorialBonus} ${T('（快去星石召喚！）','(Try Summoning now!)')}</p>`:''}
 ${a?.mark||a?.title||a?.egg?`<p>${[a.mark,a.title,a.egg?T('寵物蛋 · ','Pet Egg: ')+a.egg:''].filter(Boolean).join(' · ')}</p>`:''}
 ${a?.ore?`<p class="stoneDrop"><span><img src="ui/ore.svg?v=1" alt="">${T('鍛造礦石','Weapon Ore')} +${a.ore}</span>${a.core?`<span><img src="ui/core.svg?v=1" alt="">${T('星鑄核心','Weapon Core')} +${a.core}</span>`:''}</p>`:''}
 ${a?.relic?`<p class="relicDrop">${Wager.chip(a.relic)}</p>`:''}
 ${w&&r.quest<Duel.LAST?`<div class="fx-next"><div class="portrait">${monsterPic(Duel.stages[r.quest+1])}</div><b>${T('下一關 ','Next: ')}${sName(Duel.stages[r.quest+1])}</b></div>`:''}
 ${!w&&g.reason!=='主動認輸'?`<div class="fx-tip tactic">${lossReason(s,g,c)}</div>${lvl(c)<s.lv?btn('lvup:'+c,T('去升級（現在 Lv.'+lvl(c)+'）','Level Up (now Lv.'+lvl(c)+')'),'gold'):''}`:''}
 ${canDouble?btn('adDoubleStars','<span class="adTag">AD</span>'+T('看廣告星石 ×2','Watch Ad: 2x Starstones'),'adBtn wide'):''}
 ${canRevive?btn('adRevive','<span class="adTag">AD</span>'+T('看廣告復活續戰 (50% HP)','Watch Ad: Revive (50% HP)'),'adBtn wide'):''}
 ${storyResult(r)}
 ${w&&s.boss?btn('memory:'+r.quest,'☾ '+T('月之記憶','Moon Memory'),'wide'):''}
 ${meet?`<p class="meetLine">${T('有人看見月光，朝你走來了。','Someone saw the moonlight and is walking your way.')}</p>`+btn('first',T('看看是誰（免費召喚）','See Who It Is (Free Summon)'),'gold'):''}
 ${w&&!meet&&s.index<Duel.LAST?btn('next',T('前往下一關','Next Stage'),'gold'):''}
 ${btn('again',w?T('再戰一局','Play Again'):T('再試一次','Try Again'),(w?s.index<Duel.LAST:lvl(c)<s.lv)?'wide':'gold')}
 <div class="two">${btn('log',T('戰報','Log'))}${btn('leave',T('回主畫面','Home'))}</div></div></div>`
}
function adventureAction(a,n){
 if(window.BattleShow?.playing)return true;
 switch(a){
  case 'bio':biography(n);break;
  case 'lvup':(S.room?act('leave'):Promise.resolve(modal.close())).then(()=>window.V3Heroes.openHeroDetail(n));break;
  case 'world':world();break;
  case 'classic':classic();break;
  case 'chapter':mapBook(n);break;
  case 'mission':mission(n);break;
  case 'fog':scene(n);break;
  case 'party':party(n);break;
  case 'journal':journal();break;
  case 'notes':journal(n);break;
  case 'memory':if(S.me.journey.score[n]&&DuelStories[n]?.memory)StoryPlayer.replay(n,'memory');break;
  case 'recap':storyMenu(n);break;
  case 'prologue':StoryPlayer.replay(n,'before');break;
  case 'epilogue':StoryPlayer.replay(n,'after');break;
  case 'solo':{
    if(window.Stamina&&!Stamina.canEnter(n)){Stamina.openRefill(n);break}
    const start=()=>act('start',{mode:'quest',quest:n,cl:sel});
    if(window.StoryPlayer)StoryPlayer.before(n,start);else start();
    break
  }
  case 'online':if(window.ENABLE_ONLINE_PVP)act('start',{mode:'room',quest:n,cl:sel});break;
  case 'ally':{const q=+modal.querySelector('[data-stage]').dataset.stage;if(window.Stamina&&!Stamina.canEnter(q)){Stamina.openRefill(q);break}const start=()=>act('start',{mode:'quest',quest:q,cl:sel,companion:n});if(window.StoryPlayer)StoryPlayer.before(q,start);else start();break;}
  case 'cast':{
    if(selectedCardIdx!==n){
      window._lastCardPlayed=false;
      selectedCardIdx=n;
      render();
      break;
    }
    // Second tap on same card -> fall through to play immediately
  }
  case 'castConfirm':
  case 'castNow':{
    window._lastCardPlayed=true;
    selectedCardIdx=-1;
    FX.remember(n);
    if(tutActive(S?.room)&&tutStep<4){
      const key=S.room.game.p[0]?.h?.[n],f=K[key];
      if(tutStep===0||(tutStep===1&&f?.d)||tutStep===2||tutStep===3)tutStep=Math.min(4,tutStep+1);
    }
    return act('play',{index:n,ally:support,part});
  }
  case 'castCancel':{
    window._lastCardPlayed=false;
    selectedCardIdx=-1;
    render();
    break;
  }
  case 'endTurn':{
    selectedCardIdx=-1;
    if(tutActive(S?.room)&&tutStep===4){
      tutDismissed=true;
      return act('completeTutorial',{skip:false}).then(()=>act('endTurn',{part}));
    }else{
      return act('endTurn',{part});
    }
  }
  case 'tutNext':{
    if(tutStep<4){tutStep++;render();syncTutorialHighlight();}
    else{tutDismissed=true;act('completeTutorial',{skip:false});}
    break;
  }
  case 'tutSkip':{
    tutDismissed=true;
    act('completeTutorial',{skip:true});
    break;
  }
  case 'tactics':dialog(T('戰鬥規則與相剋','Battle Rules'),TacticsUI.help(S?.room?.game));break;
  case 'mulligan':act('mulligan');break;
  case 'support':support=!support;render();break;
  case 'part':part=n;render();break;
  case 'rescue':act('play',{rescue:true});break;
  case 'battleSpeed':battleSpeed=battleSpeed===1?2:1;document.documentElement.dataset.battleSpeed=String(battleSpeed);render();break;
  case 'battleAuto':if(window.ClassDuelV3&&!window.ClassDuelV3.isAutoUnlocked()){battleAuto=false;stopAuto();notify('🔒 '+T('通關第 1 章解鎖自動戰鬥','Unlocks after Chapter 1'));render();break;}battleAuto=!battleAuto;if(battleAuto)scheduleAutoPlay();else stopAuto();render();break;
  case 'battlePause':openPauseModal();break;
  default:return false
 }
 return true
}

function tale(c){
 const pages=S.meta.pages[c];if(!pages)return '';
 const [bio,quote,...more]=pages;
 return `<blockquote>「${quote}」</blockquote><p>${bio}</p>`+more.map((v,i)=>`<p><b>Lv.${(i+1)*10} </b>${v||T('達到等級後解鎖','Unlock at this level')}</p>`).join('')
}
function biography(c){
 if(!S.meta.pages[c])return;
 dialog(cName(c)+' · '+T('英雄手記','Hero Bio'),`<div class="mapHero"><div><small>${cTag(c)}</small><h2>${cName(c)} ${badge(C[c].el)}</h2><b>Lv.${lvl(c)}</b></div><div class="atlas">${pic(c,S.me.load[c]?.skin)}</div></div>${tale(c)}${btn('world',T('月輝王都','Moonlit Kingdom'),'wide')}`)
}
function lastWords(r){
 const c=r.game.p[r.mine].cl,pages=S.meta.pages[c];
 if(!pages)return '';
 const unlocked=pages.slice(2).filter(Boolean);
 const words=[pages[1],...unlocked];
 return `<blockquote>「${words[S.me.played%words.length]}」<small> — ${cName(c)}</small></blockquote>`
}
function newlyRead(r){
 const c=r.game.p[r.mine].cl;
 return (r.reward?.newPages||[]).map(l=>`<p class="chapterText">Lv.${l} ${S.meta.pages[c][l/10+1]}</p>`).join('')
}

function refreshQuest(r){
 const board=$('.journey');
 if(!board||r.phase!=='play'||oldRoom?.id!==r.id||oldRoom.round!==r.round||oldRoom.phase!=='play')return false;
 const t=document.createElement('template');t.innerHTML=questBoard(r);
 const patch=sel=>{
   const a=board.querySelector(sel),b=t.content.querySelector(sel);
   if(a&&b&&!a.isEqualNode(b))a.replaceWith(b)
 };
 if(!!board.querySelector('.split')!==!!t.content.querySelector('.split'))return false;
 for(const sel of ['.fightTop','.tacBar','.split','.tipLine','.enemyInfo','.command'])patch(sel);
 for(const id of ['#f2',...r.game.p.map((_,i)=>'#f'+i)]){
   const a=board.querySelector(id),b=t.content.querySelector(id);
   if(!a||!b)return false;
   if(a.className!==b.className)a.className=b.className;
   if(id!=='#f2'){patch(id+' .unitText');patch(id+' .status')}
 }
 const a=board.querySelector('.hand'),b=t.content.querySelector('.hand');
 if(a.childElementCount!==b.childElementCount)a.replaceWith(b);
 else Array.from(b.children).forEach((n,j)=>{if(!a.children[j].isEqualNode(n))a.children[j].replaceWith(n)});
 const patchHint=()=>{const a=board.querySelector('.battleHint'),b=t.content.querySelector('.battleHint');if(a&&b&&!a.isEqualNode(b))a.replaceWith(b)};
 patchHint();
 const oldSheet=board.querySelector('#cardDetailSheet'),newSheet=t.content.querySelector('#cardDetailSheet');
 if(oldSheet&&newSheet){if(!oldSheet.isEqualNode(newSheet))oldSheet.replaceWith(newSheet);}
 else if(oldSheet&&!newSheet)oldSheet.remove();
 else if(!oldSheet&&newSheet)board.append(newSheet);
 const oldTip=board.querySelector('.tipLine'),newTip=t.content.querySelector('.tipLine');
 if(oldTip&&newTip){if(!oldTip.isEqualNode(newTip))oldTip.replaceWith(newTip);}
 else if(oldTip&&!newTip)oldTip.remove();
 else if(!oldTip&&newTip)board.querySelector('.moonField')?.after(newTip);
 const oldTut=board.querySelector('#battleTutorial'),newTut=t.content.querySelector('#battleTutorial');
 if(oldTut&&newTut){if(!oldTut.isEqualNode(newTut))oldTut.replaceWith(newTut);}
 else if(oldTut&&!newTut)oldTut.remove();
 else if(!oldTut&&newTut)board.querySelector('.command')?.before(newTut);
 setTimeout(syncTutorialHighlight,0);
 return true
}
