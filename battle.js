'use strict';
window.BattleUI=(()=>{
 const t=(zh,en)=>window.I18n?I18n.t(zh,en):zh;
 const lang=()=>{
   if(window.V3I18n?.lang)return window.V3I18n.lang;
   return window.I18n?.isEn?.()?'en':'zh-TW';
 };
 const L=(tw,cn,en,ja,ko)=>{
   const l=lang();
   if(l==='en')return en;
   if(l==='zh-CN'||l==='zh-Hans')return cn;
   if(l==='ja')return ja;
   if(l==='ko')return ko;
   return tw;
 };
 const typeNames=()=>({
   hit:L('攻擊','攻击','Attack','攻撃','공격'),
   guard:L('護盾','护盾','Shield','シールド','보호막'),
   heal:L('治療','治疗','Heal','回復','회복'),
   boost:L('增益','增益','Buff','バフ','버프'),
   special:L('特殊','特殊','Special','特殊','특수')
 });
 function health(p){
   const ratio=Math.max(0,Math.min(1,p.hp/p.max));
   return `<div class="vitals ${p.ar?'warded':''} ${ratio>0&&ratio<.25?'danger':''}">
   <div class="meter" role="meter" aria-label="${t('生命','HP')}" aria-valuemin="0" aria-valuemax="${p.max}" aria-valuenow="${p.hp}">
    <span style="transform:scaleX(${ratio})"></span><b>${p.hp}<small> / ${p.max}</small></b>
   </div><i class="flask" aria-hidden="true"><i></i>${icon('heart',12)}</i>
   <div class="ward" role="img" aria-label="${t('護甲','Armor')} ${p.ar}">
    <svg viewBox="0 0 38 42" aria-hidden="true"><path d="M19 2Q26 7 36 8L34 23Q33 32 19 40Q5 32 4 23L2 8Q12 7 19 2Z" fill="currentColor" stroke="#ceeaff" stroke-width="2"/>
     <path d="M19 6L32 11L31 22Q30 29 19 36Q8 29 7 22L6 11Z" fill="#061936" fill-opacity=".52" stroke="#99ccff"/><path d="M3 9L18 3V23Z" fill="#fff" opacity=".22"/></svg>
     <strong>${p.ar}</strong></div></div>`
 }
 // Shared art and unmodified base effects for the hand and detail sheet.
 // Every hero card has its own picture (skill/<key>.webp); shared cards keep the arcana tile.
 // Heroes outside the active 50 have no picture of their own.
 let artIds;
 const SKILL_ART={test(key){
   const m=/^c(\d+)_[0-2]$/.exec(key);if(!m)return false;
   artIds||=new Set((window.V3Heroes?.DATA||[]).map(h=>h.id));
   return artIds.has(+m[1]);
 }};
 function cardArt(f,el,key){
   if(SKILL_ART.test(key||''))return `<i aria-hidden="true" class="arcanaArt skillArt" style="background-image:url(skill/${key}.webp?v=1)"></i>`;
   // Keep the same tile for a card in both places, independent of the UI language.
   let tile;
   if(f.d){
     if(f.hits>1 || f.pierce)tile=7;
     else if(/^奧義|炎|焰|火|隕/.test(f.name))tile=6;
     else if(el==='water'||el==='ice'||/冰|霜|雪/.test(f.name))tile=8;
     else if(el==='wind'||el==='lightning')tile=7;
     else tile=0;
   }else tile=f.ar?1:f.heal?2:f.bo?3:f.dg?5:4;
   return `<i aria-hidden="true" class="arcanaArt" style="--sx:${tile%3*50}%;--sy:${[0,47,100][Math.floor(tile/3)]}%"></i>`;
 }
 function card(f,el,edge,cost,comboReady,key){
   const costHtml=cost!=null?`<span class="energyCost" aria-label="${t('能量 ','Energy ')}${cost}">⚡${cost}</span>`:'';
   const base=f.d ? icon('sword',15)+f.d+((f.hits||1)>1?'×'+f.hits:'')
     : f.ar?icon('shield',15)+'+'+f.ar:f.heal?icon('heart',15)+'+'+f.heal:f.bo?icon('up',15)+'+'+f.bo:f.ps?'☠ '+f.ps:f.wk?'↓ '+f.wk:f.draw?'▤ +'+f.draw:'✧';
   return `<div class="card-top${SKILL_ART.test(key||'')?' hasArt':''}">${costHtml}${cardArt(f,el,key)}</div><span class="cardBase">${base}</span>`
 }
 function colorizeKeywords(text){
   if(!text)return '';
   let s=String(text).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
   // Highlight numbers and combat keywords
   s=s.replace(/(\+?\d+(?:×\d+)?%?)/g,'<span class="kw-num">$1</span>');
   s=s.replace(/\b(DMG|Damage|Attack|ATK|Pierce|Crit|Combo)\b/gi,'<span class="kw-hit">$1</span>');
   s=s.replace(/\b(Armor|Shield|Dodge|Block|Taunt)\b/gi,'<span class="kw-guard">$1</span>');
   s=s.replace(/\b(Heal|HP|Restore|Drain)\b/gi,'<span class="kw-heal">$1</span>');
   s=s.replace(/\b(Buff|Next ATK|Energy|Draw)\b/gi,'<span class="kw-boost">$1</span>');
   s=s.replace(/\b(Poison|Weak|Weaken|Freeze|Frozen|Burn)\b/gi,'<span class="kw-debuff">$1</span>');
   s=s.replace(/(傷害|攻擊|穿甲|連段|暴擊)/g,'<span class="kw-hit">$1</span>');
   s=s.replace(/(護甲|護盾|閃避|嘲諷|格擋|护甲|护盾|闪避)/g,'<span class="kw-guard">$1</span>');
   s=s.replace(/(回復|治療|生命|吸血|回复|治疗)/g,'<span class="kw-heal">$1</span>');
   s=s.replace(/(強化|增益|能量|抽牌|强化)/g,'<span class="kw-boost">$1</span>');
   s=s.replace(/(中毒|削弱|冰封|凍結|冻结)/g,'<span class="kw-debuff">$1</span>');
   return s;
 }
 function statChips(f){
   const chips=[];
   if(f.d){
     const hits=f.hits||1;
     const val=hits>1?f.d+'×'+hits:String(f.d);
     chips.push(`<span class="sheetStat kw-hit">⚔ ${L('傷害 ','伤害 ','DMG ','ダメージ ','피해 ')}${val}</span>`);
   }
   if(f.ar)chips.push(`<span class="sheetStat kw-guard">🛡 ${L('護盾 +','护盾 +','Shield +','シールド +','보호막 +')}${f.ar}</span>`);
   if(f.dg)chips.push(`<span class="sheetStat kw-guard">💨 ${L('閃避','闪避','Dodge','回避','회피')}</span>`);
   if(f.heal)chips.push(`<span class="sheetStat kw-heal">💚 ${L('回復 +','回复 +','Heal +','回復 +','회복 +')}${f.heal}</span>`);
   if(f.bo)chips.push(`<span class="sheetStat kw-boost">✦ ${L('下次攻擊 +','下次攻击 +','Next ATK +','次攻撃 +','다음 공격 +')}${f.bo}</span>`);
   if(f.ps)chips.push(`<span class="sheetStat kw-debuff">☠ ${L('中毒 ','中毒 ','Poison ','毒 ','독 ')}${f.ps}</span>`);
   if(f.wk)chips.push(`<span class="sheetStat kw-debuff">❄ ${L('削弱 -','削弱 -','Weak -','弱体 -','약화 -')}${f.wk}</span>`);
   if(f.draw)chips.push(`<span class="sheetStat kw-boost">🃏 ${L('抽牌 +','抽牌 +','Draw +','ドロー +','드로우 +')}${f.draw}</span>`);
   if(f.pierce)chips.push(`<span class="sheetStat kw-hit">🗡 ${L('穿甲','穿甲','Pierce','貫通','관통')}</span>`);
   if(f.drain||f.leech)chips.push(`<span class="sheetStat kw-heal">🩸 ${L('吸血','吸血','Drain','吸収','흡혈')}</span>`);
   return chips.join('');
 }
 // Drop description segments that merely repeat a stat chip (e.g. "Next +4" under "✦ Next ATK +4").
 // Segments with info the chips lack (unarmored bonus, self-cost, steal/discard, web, taunt, ally target) are kept.
 function sheetDesc(f,desc){
   if(!desc)return '';
   const covered=[];
   if(f.d)covered.push(/(傷害|伤害|攻擊|攻击|造成|每次|\bDMG\b|\bPierce\b|穿甲|貫通|damage)/i);
   if(f.ar)covered.push(/(護甲|护甲|護盾|护盾|\bARM\b|\bArmor\b|\bShield\b)/i);
   if(f.heal)covered.push(/(回復|回复|治療|治疗|\bHeal)/i);
   if(f.leech||f.drain)covered.push(/(吸血|命中回復|命中回复|\bLeech\b|\bDrain\b|傷及生命)/i);
   if(f.wk)covered.push(/(敵|敌|削弱|\bFoe\b|\bWeak\b)/i);
   if(f.bo)covered.push(/(下次攻擊|下次攻击|\bNext\b)/i);
   if(f.draw)covered.push(/(抽|\bDraw\b)/i);
   if(f.ps)covered.push(/(中毒|\bPoison\b)/i);
   if(f.dg)covered.push(/(閃避|闪避|\bDodge\b)/i);
   // EN folds the unarmored bonus into the DMG segment: keep just that bonus.
   const un=f.back&&String(desc).match(/\(\+\d+ unarmored\)/i);
   if(un)desc=String(desc)+' · '+un[0];
   const keep=String(desc).split(/\s*[·・]\s*|\s*[，,]\s*/).map(x=>x.trim()).filter(Boolean)
     .filter(seg=>!covered.some(re=>re.test(seg)));
   return keep.join(' · ');
 }
 function cardSheet({index,key,f,name,desc,extra,el,cost,comboReady,edge,confirmAct,cancelAct,disabled,why}){
   const type=cardKind(f);
   const tName=typeNames()[type]||type;
   const costBadge=cost!=null?`<span class="sheetCost">⚡ ${cost}</span>`:'';
   const comboBadge=comboReady?`<span class="sheetCombo">✦ ${L('連段就緒','连段就绪','Combo Ready','コンボ可能','콤보 준비')}</span>`:'';
   const edgeBadge=edge?`<span class="sheetEdge">✦ ${L('屬性剋制 +1','属性克制 +1','Counter +1','弱点 +1','상성 +1')}</span>`:'';
   const chips=statChips(f);
   const confirmLbl=L('確認出牌','确认出牌','Play Card','カードを使う','카드 사용');
   return `<div id="cardDetailSheet" class="cardSheet" data-kind="${type}" role="dialog" aria-label="${name}">
     <div class="cardSheetHead">
       <div class="cardSheetIcon" data-kind="${type}">${cardArt(f,el,key)}</div>
       <div class="cardSheetTitle">
         <div class="cardSheetRow"><b>${name}</b><span class="sheetType" data-kind="${type}">${tName}</span>${costBadge}</div>
         <div class="cardSheetMeta">${badge(el)}${comboBadge}${edgeBadge}</div>
       </div>
       <button type="button" class="sheetClose" data-do="${cancelAct||'castCancel'}" aria-label="${L('關閉','关闭','Close','閉じる','닫기')}">✕</button>
     </div>
     ${chips?`<div class="cardSheetStats">${chips}</div>`:''}
     ${(()=>{const d=sheetDesc(f,desc);return d?`<p class="cardSheetDesc">${colorizeKeywords(d)}</p>`:''})()}
     ${extra?`<p class="cardSheetDesc tacLine">${extra}</p>`:''}
     <div class="cardSheetFoot">
       <span class="sheetHint">${disabled&&why?why:L('再點一次卡牌或按確認出牌','再点一次卡牌或按确认出牌','Tap card again or confirm to cast','もう一度タップまたは確定で発動','카드를 다시 탭하거나 확인하여 사용')}</span>
       <button type="button" class="gold sheetConfirm" data-do="${confirmAct||'castConfirm:'+index}" ${disabled?'disabled':''}>${confirmLbl}</button>
     </div>
   </div>`;
 }
 const allyWord=to=>to==='隊友'||to==='Ally';
 function intent(e,a,to){
   if(a.done)return `<div class="tell calm"><span class="tellMain">💤 ${L('對手這輪出完了','对手这轮出完了','Rival is done this round','相手は終了','상대 종료')}</span></div>`;
   const paused=!!e.skip,n=(a.damage||0)+(a.pack||0),harmless=!n;
   const extras=[];
   if(a.shield&&!harmless)extras.push(`🛡 +${a.shield}`);
   if(a.heal&&!harmless)extras.push(`💚 +${a.heal}`);
   if(a.pierce)extras.push(L('穿透護甲','穿透护甲','Pierces armor','防御貫通','방어 관통'));
   if(a.curse)extras.push(`🌘 ${L('詛咒 ×','诅咒 ×','Curse ×','呪い ×','저주 ×')}${a.curse}`);
   if(a.moon)extras.push(L('月相 +50%','月相 +50%','Moon +50%','月相 +50%','달 +50%'));
   if(a.lunar)extras.push(L('月力 +'+a.lunar+'%','月力 +'+a.lunar+'%','Moonlit +'+a.lunar+'%','月の力 +'+a.lunar+'%','달의 힘 +'+a.lunar+'%'));
   if(a.lone)extras.push(L('只剩一隻 −40%','只剩一只 −40%','Alone −40%','残り1体 −40%','하나만 남음 −40%'));
   if(a.soft&&!harmless)extras.push(L('🌗 下弦 −10%','🌗 下弦 −10%','🌗 Waning −10%','🌗 下弦 −10%','🌗 하현 −10%'));
   if(a.sanct&&!harmless)extras.push(L('🛡️ 聖域 −30%','🛡️ 圣域 −30%','🛡️ Sanctuary −30%','🛡️ 聖域 −30%','🛡️ 성역 −30%'));
   if(a.debuff==='poison')extras.push(`☠ ${L('中毒','中毒','Poison','毒','독')}`);
   if(a.debuff==='weak')extras.push(`❄ ${L('削弱','削弱','Weak','弱体','약화')}`);
   if(a.debuff==='drain')extras.push(`🩸 ${L('吸血','吸血','Drain','吸収','흡혈')}`);
   const onAlly=!a.aoe&&allyWord(to);
   const tgt=onAlly?L('（隊友）','（队友）',' (Ally)','（仲間）',' (아군)'):a.aoe?L('（全體）','（全体）',' (All)','（全体）',' (전체)'):'';
   let mainText;
   if(paused){
     mainText=`❄ ${L('下回合：凍結，跳過攻擊','下回合：冻结，跳过攻击','Next turn: Frozen','次ターン：凍結','다음 턴: 빙결')}`;
   }else if(harmless&&a.shield){
     mainText=`🛡 ${L('下回合：獲得 '+a.shield+' 護盾','下回合：获得 '+a.shield+' 护盾','Next turn: Gains '+a.shield+' Shield','次ターン：シールド +'+a.shield,'다음 턴: 보호막 +'+a.shield)}`;
   }else if(harmless&&a.heal){
     mainText=`💚 ${L('下回合：回復 '+a.heal+' 生命','下回合：回复 '+a.heal+' 生命','Next turn: Heals '+a.heal+' HP','次ターン：HP '+a.heal+' 回復','다음 턴: HP '+a.heal+' 회복')}`;
   }else if(harmless){
     mainText=`💤 ${L('下回合：不會攻擊','下回合：不会攻击','Next turn: No attack','次ターン：攻撃なし','다음 턴: 공격 없음')}`;
   }else if(a.big){
     mainText=`⚠ ${L('下回合：大招造成 <b>'+n+'</b> 傷害','下回合：大招造成 <b>'+n+'</b> 伤害','Next turn: Boss Ult <b>'+n+'</b> DMG','次ターン：大技 <b>'+n+'</b> ダメージ','다음 턴: 필살기 <b>'+n+'</b> 피해')}${tgt}`;
   }else{
     mainText=`⚔ ${L('下回合：造成 <b>'+n+'</b> 傷害','下回合：造成 <b>'+n+'</b> 伤害','Next turn: Deals <b>'+n+'</b> DMG','次ターン：<b>'+n+'</b> ダメージ','다음 턴: <b>'+n+'</b> 피해')}${tgt}`;
   }
   if(a.broke&&!paused&&!harmless)mainText=`💥 ${L('蓄力已打斷！只剩 <b>'+n+'</b> 傷害','蓄力已打断！只剩 <b>'+n+'</b> 伤害','Wind-up broken! Only <b>'+n+'</b> DMG','溜めを崩した！ <b>'+n+'</b> ダメージ','기 모으기 차단! <b>'+n+'</b> 피해')}${tgt}`;
   const need=a.big&&!a.card&&!a.broke&&!paused?window.Tactics?.partner?.(e.mark):null;
   const breakTip=a.big&&!a.card&&!a.broke&&!paused?`<span class="tellBreak">${a.film?L('打破 🛡'+e.ar+' 護膜就能打斷','打破 🛡'+e.ar+' 护膜就能打断','Tear the 🛡'+e.ar+' film to break it','🛡'+e.ar+' の膜を破れば崩せる','🛡'+e.ar+' 막을 깨면 차단'):need?L('打 '+TacticsUI.ico(need)+' 牌就能打斷','打 '+TacticsUI.ico(need)+' 牌就能打断','Play '+TacticsUI.ico(need)+' to break it',TacticsUI.ico(need)+' のカードで崩せる',TacticsUI.ico(need)+' 카드로 차단'):L('引爆元素反應可打斷，傷害 −60%','引爆元素反应可打断，伤害 −60%','A reaction breaks it: −60%','元素反応で崩せる −60%','원소 반응으로 차단 −60%')}</span>`:'';
   if(a.card)mainText=mainText.replace('下回合：不會攻擊','下一張：不攻擊').replace(/下回合：(大招)?造成/,'下一張：$1').replace('下回合','下一張').replace('Next turn','Next card');
   const extraText=extras.length?` · ${extras.join(' · ')}`:'';
   return `<div class="tell ${paused||harmless?'quiet':a.big?'warn':''}" role="status" aria-label="${t('魔物意圖','Enemy Intent')}">
    <span class="tellMain">${mainText}${extraText}</span>${breakTip}</div>`
 }
 function rank(n){
   return `<div class="medals" aria-label="${n} ${t('星','Stars')}">${[0,1,2].map(j=>`<span aria-hidden="true" class="${j<n?'lit':''}">★</span>`).join('')}</div>`
 }
 const vs=()=>'';
 const bonus=n=>n?`<strong class="nextHit">${t('下次攻擊','Next ATK')} +${n}</strong>`:'';
 return {health,card,cardSheet,intent,rank,vs,bonus}
})();
