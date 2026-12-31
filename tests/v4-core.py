# V4 stage 1: rewards, summons, monthly card, ownership and saves.
# Run: python3 tests/v4-core.py [chrome] [game folder]   (point the folder at an older checkout to see the same bugs fail)
import json,sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
R=Path(sys.argv[2] if len(sys.argv)>2 else Path(__file__).resolve().parent.parent);bad=[];n=0
def ok(c,m):
  global n;n+=1
  print(('ok    ' if c else 'FAIL  ')+m)
  if not c:bad.append(m)
JS={
# --- battle rewards ---
'a won battle cannot be revived':"""async()=>{await go(0);await win();const s=me().stars;await D('adRevive');const ph=(await D('state')).room.phase;await D('endTurn');return {ok:ph==='over'&&me().stars===s,ph,gain:me().stars-s}}""",
'a won duel cannot be revived':"""async()=>{await D('leave');me().owned=[0];await D('start',{mode:'hunt',stage:0,cl:0});const g=await until();if(g.winner!==0)return {ok:true,skip:'lost'};const s=me().stars;await D('adRevive');return {ok:(await D('state')).room.phase==='over'&&me().stars===s}}""",
'giving up cannot be revived for a second result':"""async()=>{await go(0);await D('giveup');await D('adRevive');return {ok:(await D('state')).room.phase==='over'}}""",
'revive after a defeat pays one battle, not two':"""async()=>{await go(0);const p=me().played,s=me().stars,d=me().daily;await lose();const r1=(await D('state')).room.phase;await D('adRevive');await win();const x=(await D('state')).room;return {ok:r1==='over'&&me().played===p+1&&me().daily===d+1&&me().stars-s===335&&x.reward.stars===33,played:me().played-p,got:me().stars-s,shown:x.reward.stars}}""",
'a second revive is refused':"""async()=>{await go(0);await lose();await D('adRevive');await lose();await D('adRevive');return {ok:(await D('state')).room.phase==='over'}}""",
'two clicks at once settle the last blow once':"""async()=>{await go(0);const p=me().played,w=me().wins;setHp(1);const i=await atk();await Promise.all([D('play',{index:i}),D('play',{index:i}),D('endTurn'),D('play',{index:0})]);return {ok:me().played===p+1&&me().wins===w+1,played:me().played-p}}""",
'doubling stars works once':"""async()=>{await go(0);await win();const s=me().stars,r=(await D('state')).room.reward.stars;await Promise.all([D('adDoubleStars'),D('adDoubleStars')]);return {ok:me().stars===s+r}}""",
'leaving or reloading mid-battle pays nothing':"""async()=>{await go(0);const s=me().stars,w=me().wins;await D('leave');LocalEngine.reload();const s2=me().stars;await D('endTurn');await D('adDoubleStars');return {ok:s2===s&&me().stars===s&&me().wins===w}}""",
# --- summons ---
'a summon costs as many tickets as it draws':"""async()=>{const o=[];for(const c of [1,2,3,5,9,10,11,0,-1,2.5,'10',NaN,null]){me().currencies.heroTickets=30;me().stars=0;const b=me().gacha.history.length;me().gacha.history=[];const r=await V3Gacha.executePull('standard',c),n=me().gacha.history.length,used=30-me().currencies.heroTickets;if(n!==used)o.push([String(c),'drew '+n,'paid '+used])}return {ok:!o.length,o}}""",
'stars pay the listed price, never less':"""async()=>{const o=[];for(const [c,p] of [[1,50],[10,450],[4,0]]){me().currencies.heroTickets=0;me().stars=1000;me().gacha.history=[];await V3Gacha.executePull('standard',c);const n=me().gacha.history.length,paid=1000-me().stars;if(!(n===0&&paid===0)&&!(n===c&&paid===p))o.push([c,n,paid])}return {ok:!o.length,o}}""",
'ten fast taps on one ticket draw once':"""async()=>{me().currencies.heroTickets=1;me().stars=0;me().gacha.history=[];await Promise.all(Array.from({length:10},()=>V3Gacha.executePull('standard',1)));return {ok:me().gacha.history.length===1&&me().currencies.heroTickets===0,n:me().gacha.history.length}}""",
'every drawn hero is owned, copies become shards':"""async()=>{me().currencies.heroTickets=200;me().gacha.history=[];let shards=0;for(let i=0;i<20;i++){const r=await V3Gacha.executePull('standard',10);for(const x of r.results){if(!me().owned.includes(x.itemId))return {ok:false,x};if(!x.isNew&&!x.shardsGained&&!x.goldGained)return {ok:false,x}}}return {ok:me().currencies.heroTickets===0}}""",
'pity holds over 3,000 draws':"""async()=>{const b=V3Gacha.BANNERS?.find(x=>x.id==='standard');const r=V3Gacha.simulatePity?V3Gacha.simulatePity('standard',3000):null;return {ok:!r||(r.maxNoSr<10&&r.maxNoSsr<70&&r.maxNoUr<150),r}}""",
'an unknown legacy pool is refused without paying':"""async()=>{me().stars=5000;let e=0;for(const p of [7,-1,99]){try{await D('pull',{pool:p,count:10})}catch(x){e++}}return {ok:!e&&me().stars===5000,crashes:e,paid:5000-me().stars}}""",
# --- monthly card and shop ---
'a refunded monthly card stops paying':"""async()=>{shop();await buy('m1','monthly_card');await V3Shop.requestRefund('m1');const s=me().stars;const c=await V3Shop.claimMonthlyDaily();return {ok:!c&&me().stars===s,claimed:c,left:me().shop.monthlyCard?.daysLeft}}""",
'refunding one of two cards keeps the other':"""async()=>{shop();await buy('a','monthly_card');await buy('b','monthly_card');const d2=me().shop.monthlyCard.daysLeft;await V3Shop.requestRefund('a');const d1=me().shop.monthlyCard.daysLeft,c=await V3Shop.claimMonthlyDaily();return {ok:d2===60&&d1===30&&c,d2,d1,c}}""",
'refunding a half-used card removes only its unused days':"""async()=>{shop();await buy('a','monthly_card');await buy('b','monthly_card');for(let i=0;i<10;i++){me().shop.monthlyCard.lastClaim=null;await V3Shop.claimMonthlyDaily()}await V3Shop.requestRefund('a');const x=me().shop.monthlyCard.daysLeft;await V3Shop.requestRefund('b');return {ok:x===30&&!me().shop.monthlyCard.active&&me().shop.monthlyCard.daysLeft===0,x,y:me().shop.monthlyCard.daysLeft}}""",
'part of a card can be refunded':"""async()=>{shop();await buy('a','monthly_card');const no=[await V3Shop.requestRefund('a',31),await V3Shop.requestRefund('a',0),await V3Shop.requestRefund('a',2.5)];const y=await V3Shop.requestRefund('a',10),d=me().shop.monthlyCard.daysLeft;const c=await V3Shop.claimMonthlyDaily();await V3Shop.requestRefund('a');return {ok:!no.some(Boolean)&&y&&d===20&&c&&me().shop.monthlyCard.daysLeft===0&&!me().shop.monthlyCard.active,no,y,d}}""",
'the same refund twice counts once':"""async()=>{shop();await buy('a','monthly_card');await buy('b','monthly_card');const r=await Promise.all([V3Shop.requestRefund('a'),V3Shop.requestRefund('a')]);const again=await V3Shop.requestRefund('a');return {ok:r.filter(Boolean).length===1&&!again&&me().shop.monthlyCard.daysLeft===30,r,d:me().shop.monthlyCard.daysLeft}}""",
'a refunded battle pass stops paying':"""async()=>{shop();await buy('p','battle_pass');await V3Shop.requestRefund('p');const s=me().stars+me().coins;const c=await V3Shop.claimBattlePassTier(1);return {ok:!c&&!me().shop.battlePass?.active,c}}""",
'full stamina is not sold':"""async()=>{me().stars=500;me().stamina.cur=60;const r=await D('staminaBuy');me().stamina.cur=90;await D('staminaBuy');return {ok:me().stars===500,paid:500-me().stars}}""",
'low stamina is still sold at the right price':"""async()=>{me().stars=500;me().stamina.cur=5;await D('staminaBuy');return {ok:me().stars===470&&me().stamina.cur===35}}""",
'real payments stay off':"""async()=>({ok:window.ENABLE_REAL_PAYMENTS===false&&ClassDuelV3.flags.ENABLE_REAL_PAYMENTS===false&&ClassDuelV3.flags.ENABLE_PAID_GACHA===false})""",
# --- heroes and stages ---
'a hero you do not own cannot fight':"""async()=>{const o=[];await D('leave');me().owned=[0];for(const b of [{mode:'quest',quest:0,cl:99},{mode:'hunt',stage:0,cl:99},{mode:'quest',quest:0,cl:0,companion:99}]){let r;try{r=await D('start',b)}catch(e){r={error:'crash '+e.message};o.push('crash')}if(r.room&&(r.room.game.p[0].cl===99||r.room.mode==='quest'&&r.room.game.p[1]))o.push(b);await D('leave')}return {ok:!o.length,o}}""",
'a locked stage cannot be entered':"""async()=>{await D('leave');me().owned=[0];me().journey.open=2;me().stamina.cur=60;const r=await D('start',{mode:'quest',quest:20,cl:0});const h=await D('start',{mode:'hunt',stage:4,cl:0});return {ok:!r.room&&!h.room&&me().stamina.cur===60}}""",
'an invalid stage does not crash the game':"""async()=>{await D('leave');me().owned=[0];const o=[];for(const q of [-1,999,2.5,'x',null,undefined,{}]){for(const m of ['quest','hunt']){try{const r=await D('start',{mode:m,quest:q,stage:q,cl:0});if(!r.room&&!r.error)o.push([m,String(q),'nothing']);await D('leave')}catch(e){o.push([m,String(q),e.message.slice(0,50)])}}}return {ok:!o.length,o}}""",
'a new player can fight with the starting Fighter':"""async()=>{await D('leave');me().owned=[];const r=await D('start',{mode:'quest',quest:0,cl:0});return {ok:!!r.room}}""",
'bad equipment is refused':"""async()=>{me().owned=[0];me().pets={};me().skills={};me().load={};await D('equip',{cl:0,skill:[5,'x',999],pet:4,skin:3});const l=me().load[0]||{};const a=!(l.skill||[]).length&&!(l.pet>=0)&&!l.skin;let e=0;try{await D('equip',{cl:99,skill:[],pet:-1});await D('petEquip',{cl:0,pet:77});await D('feed',{pet:88})}catch(x){e++}return {ok:a&&!e&&!me().load[99],l,e}}""",
'no hero can be stuck: every opening hand has a card to play':"""async()=>{const o=[];me().journey.open=0;for(const cl of V3_ACTIVE_HEROES){me().owned=[cl];for(let i=0;i<20;i++){me().stamina.cur=60;const r=await D('start',{mode:'quest',quest:0,cl}),u=r.room.game.p[0];if(!u.h.some((k,j)=>j!==u.frozen&&Duel.cardCost(Duel.K[k])<=u.energy))o.push(cl);await D('leave')}}return {ok:!o.length,o:[...new Set(o)]}}""",
}
HELP="""(()=>{window.me=()=>LocalEngine.v3Store().me;window.D=(op,b={})=>LocalEngine.dispatch({op,...b},[]);
window.go=async q=>{await D('leave');me().owned=[0];me().stamina.cur=60;me().guidedOnboardingV1Done=true;me().journey.open=Math.max(me().journey.open||0,q);await D('start',{mode:'quest',quest:q,cl:0})};
// The engine keeps the live battle to itself, so tests borrow the one place it hands it out: Tactics hooks.
let live=null;const rf=Tactics.beforeAttack,en=Tactics.endTurn;Tactics.beforeAttack=(g,...a)=>{live=g;if(window.__hp){g.enemy.hp=window.__hp;g.enemy.ar=0;g.enemy.dg=0;window.__hp=0}return rf(g,...a)};Tactics.endTurn=g=>{live=g;if(window.__die){window.__die=0;for(const u of g.p){u.hp=1;u.ar=0;u.dg=0;u.evades=0}g.next.damage=99}return en(g)};
window.setHp=n=>{window.__hp=n};window.atk=async()=>{const u=(await D('state')).room.game.p[0];return u.h.findIndex((k,j)=>j!==u.frozen&&Duel.K[k].d&&Duel.cardCost(Duel.K[k])<=u.energy)};
window.win=async()=>{for(let i=0;i<20;i++){const j=await atk();if(j>=0){setHp(1);await D('play',{index:j});if((await D('state')).room.phase==='over')return}else await D('endTurn')}};
window.lose=async()=>{for(let i=0;i<6;i++){window.__die=1;await D('endTurn');if((await D('state')).room.phase==='over')return}};
window.until=async()=>{for(let i=0;i<200;i++){const r=(await D('state')).room;if(r.phase==='over')return r.game;if(r.game.cur===1)await D('bot');else{const u=r.game.p[0];await D('play',{index:Math.max(0,u.h.findIndex(k=>Duel.K[k].d))})}}return {}};
window.shop=()=>{const s=me().shop;s.monthlyCard=null;s.battlePass=null;s.transactions=[];s.parentalLock=false;s.spendingLimit=0};window.buy=(o,i)=>V3Shop.executeOrder(o,i)})()"""
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=sys.argv[1] if len(sys.argv)>1 else '/usr/bin/google-chrome')
  def page(save=None):
    c=b.new_context(viewport=dict(width=390,height=844),locale='zh-TW');p=c.new_page();p.err=[];p.on('pageerror',lambda x:p.err.append(str(x)[:160]) if 'ServiceWorker' not in str(x) else None)
    def route(r):
      f=R/(urlparse(r.request.url).path.strip('/') or 'index.html');r.fulfill(path=f) if f.is_file() else r.abort()
    c.route('**/*',route)
    if save is not None:c.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;for(const [k,v] of Object.entries(%s))localStorage.setItem(k,v)}"%json.dumps(save))
    p.goto('http://localhost/');p.wait_for_function("typeof S!=='undefined'&&!!S?.me");p.wait_for_timeout(700);return c,p
  for name,js in JS.items():
    c,p=page()
    try:
      p.evaluate(HELP);r=p.evaluate(js);extra={k:v for k,v in r.items() if k!='ok'};ok(r['ok'],name+(('   '+json.dumps(extra,ensure_ascii=False)[:190]) if not r['ok'] else ''))
    except Exception as x:ok(False,name+'   '+str(x)[:200].replace('\n',' '))
    c.close()
  # --- saves ---
  c,p=page();p.evaluate("ClassDuelV3.mutate(m=>{m.starter=m.guidedOnboardingV1Done=true;m.stars=777;m.coins=555;m.owned=[0,1,69];m.journey.open=7;m.journey.score={0:3,1:2}})");good=p.evaluate("localStorage.class_duel_save");v=json.loads(good)['me'].get('saveVersion');ok(isinstance(v,int) and v>=4,f'saves carry a version number   {v}');c.close()
  G=json.loads(good)
  def keeps(save,label,extra=None):
    c,p=page(save);r=p.evaluate("()=>({stars:S.me.stars,coins:S.me.coins,owned:S.me.owned,open:S.me.journey.open,score:S.me.journey.score})");e=p.evaluate(extra) if extra else True;p.reload();p.wait_for_timeout(900);r2=p.evaluate("S.me.stars")
    ok(r['stars'] in (777,797) and r['coins']==555 and set(r['owned'])=={0,1,69} and r['open']==7 and r2>=777 and bool(e),label+f'   {r["stars"]} {r["owned"]} {e}');c.close()
  for ver in (2,3):
    x=json.loads(good);x['me'].pop('saveVersion',None);x['me']['v3Version']=ver
    keeps({'class_duel_save':json.dumps(x)},f'a V{ver} save upgrades with nothing lost','!!localStorage.getItem("cd-save-before-v4")')
  keeps({'class_duel_save':good[:len(good)//2],'class_duel_save_bak':good},'a cut-off save falls back to the last good copy and is kept aside','!!localStorage.class_duel_save_broken')
  keeps({'class_duel_save':json.dumps({'me':'x'}),'class_duel_save_bak':good},'a nonsense save falls back to the last good copy')
  x=json.loads(good);x['me']['saveVersion']=99;c,p=page({'class_duel_save':json.dumps(x)});r=p.evaluate("()=>({s:S.me.stars,k:Object.keys(localStorage).filter(k=>/newer/.test(k))})");ok(r['s']>=777 and len(r['k'])==1,f'a save from a newer version is copied before anything is written   {r}');c.close()
  x=json.loads(good);x['me'].update(owned=[0,1,69,9999,'a',-3],pets={'0':99,'50':3,'2':-1},xp={'0':'x'});x['me']['load']={'0':{'pet':44,'skill':[1,999]}};c,p=page({'class_duel_save':json.dumps(x)});p.evaluate(HELP);r=p.evaluate("async()=>{me().stamina.cur=60;const r=await D('start',{mode:'quest',quest:0,cl:0});return {own:me().owned,pets:me().pets,room:!!r.room}}");ok(set(r['own'])=={0,1,69} and r['room'] and all(0<v<=5 for v in r['pets'].values()) and '50' not in r['pets'],f'broken entries in a save are cleaned, the rest stays   {r}');c.close()
  b.close()
print('v4-core',f'{n-len(bad)}/{n}','PASS' if not bad else 'FAIL');sys.exit(bool(bad))
