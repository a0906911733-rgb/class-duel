"""Isolated browser checks. Run from game root, optionally supply the previous build as argv[2]."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import sys
out=Path(sys.argv[1]).resolve()
out.mkdir(parents=True,exist_ok=True)
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 def start(root):
  p=b.new_page(viewport={'width':390,'height':844},has_touch=True,locale='zh-TW',service_workers='block')
  p.on('pageerror',lambda err: errors.append(str(err)))
  p.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' or 'Skipped combat' in msg.text else None)
  def route(r):
   path=root/(urlparse(r.request.url).path.strip('/') or 'index.html')
   if path.is_file() and root in path.resolve().parents:r.fulfill(path=path)
   else:r.abort()
  p.route('**/*',route)
  p.set_default_timeout(11000)
  p.goto('http://localhost/')
  p.evaluate('''async()=>{V3I18n.setLang("zh-Hant");await ClassDuelV3.mutate(m=>{
    m.starter=m.story.prologueWatched=m.guidedOnboardingV1Done=true;
    m.owned=[0,1,2,41,42,45,48,51,53];m.v3Team=[0]})}''')
  p.reload()
  p.wait_for_timeout(450)
  p.evaluate('document.querySelector("#opening")?.click()')
  p.locator('#v3Home').wait_for()
  return p
 parity="""async()=>{
  const run=(op,args={})=>LocalEngine.dispatch({op,...args},[]), data=[];
  const old=Math.random;
  let seed=378;
  try {
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const record=(r)=>{
    const g=r.game;
    data.push([r.mode,r.phase,g.t,g.cur,g.won,g.winner,g.enemy,g.p.map(p=>[p.hp,p.ar,p.energy,p.bo,p.wk,p.ps,p.h,p.frozen]),r.reward?.xp,r.reward?.stars]);
   };
   for(let quest=0;quest<25;quest++){
    await run('resetSave');
    let {room:r}=await run('start',{mode:'quest',quest,cl:40+quest,companion:quest%2?2:null});
    record(r);
    for(let n=0;n<14 && r.phase==='play';n++){
      const u=r.game.p[0],index=u.h.findIndex((k,j)=>u.frozen!==j&&Duel.cardCost(K[k])<=u.energy);
      r=(await run(index<0?'endTurn':'play',{index})).room;
      record(r);
    }
   }
   for(const mode of ['bot','hunt']){
    await run('resetSave');
    let {room:r}=await run('start',{mode,cl:42,stage:0});
    for(let n=0;n<20&&r.phase==='play';n++){
      r=(await run(r.game.cur?'bot':'play',{index:0})).room;record(r)
    }
   }
   return data;
  }finally{Math.random=old}
 }"""
 if len(sys.argv)>2:
  records=[]
  for root in [Path(sys.argv[2]).resolve(),Path.cwd()]:
   p=start(root)
   records.append(p.evaluate(parity))
   p.close()
  assert records[0]==records[1],next((i,a,c) for i,(a,c) in enumerate(zip(*records)) if a!=c)
  print('Baseline parity: 25 quests, bot, hunt;',len(records[0]),'identical snapshots')
 p=start(Path.cwd());e=p.evaluate
 e("""()=>{
  window.events=[];
  for(const key of ['skill','monster','damage','status','banner','heal','cutin']){
   const orig=CDFX[key];
   CDFX[key]=function(...args){
    let value;
    if(key==='skill'){
      const {kind,element,hits}=args[0];
      const lock=!!document.querySelector('main[aria-busy=true]')?.inert;
      value={kind,element,hits,lock};
      if(window.tryDuplicate){window.tryDuplicate=false;handle('castNow',0);handle('endTurn')}
    }
    else if(key==='damage'){const {blocked,weak,crit}=args[2];value={amount:args[1],blocked,weak,crit}}
    else value=['heal','status'].includes(key)?args[1]:args[0];
    events.push([key,value]);return orig(...args)
   }
  }
  window.fight=async(cl,quest=0,companion=null,mode='quest')=>{
   if(S.room)await act('leave');
   await act('resetSave');
   await ClassDuelV3.mutate(m=>{m.story.prologueWatched=m.guidedOnboardingV1Done=m.starter=true;m.owned=[cl]});
   const old=Math.random;let seed=10;
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   try { await act('start',{mode,quest,cl,companion}) } finally {Math.random=old}
   events.length=0;
   return S.room.game.p[0].h
  }
 }""")
 def shot(name):
  p.screenshot(path=out/(name+'.jpg'),quality=93)
 def settle():
  p.wait_for_function('!BattleShow.playing && !busy')
 def field():
  return e('({hand:S.room.game.p[0].h,hp:S.room.game.enemy?.hp,seq:S.room.seq,events:events.slice()})')
 def check_meters():
  result=e("""()=>{
    const g=S.room.game;
    return (g.enemy?[...g.p,g.enemy]:g.p).map((u,i)=>{
      const id=u===g.enemy?2:i, box=document.querySelector('#f'+id+' .cd-row');
      const meter=box.querySelector('.meter'),fill=box.querySelector('.cd-fill');
      const shield=box.querySelector('.ward'),text=meter.querySelector('b');
      const a=meter.getBoundingClientRect(),b=shield.getBoundingClientRect();
      const fraction=fill.getBoundingClientRect().width/fill.offsetWidth;
      return {id,hp:u.hp,max:u.max,armor:u.ar,fraction,
        valid: +meter.ariaValueNow===u.hp && +meter.ariaValueMax===u.max &&
          +text.firstChild.nodeValue===u.hp && +shield.textContent===u.ar &&
          shield.getAttribute('aria-label').endsWith(' '+u.ar) &&
          box.classList.contains('warded')===(u.ar>0) &&
          box.classList.contains('danger')===(u.hp>0&&u.hp/u.max<.25) &&
          a.width>0 && a.left>=0 && a.right<=b.left && b.right<=innerWidth+1 &&
          text.scrollWidth<=text.clientWidth+1 && Math.abs(fraction-u.hp/u.max)<.015};
    });
  }""")
  print('meters',result)
  assert all(x['valid'] for x in result),result
  return result
 def tap_card(key):
  index=e('key=>S.room.game.p[0].h.indexOf(key)',key)
  assert index>=0,key
  p.locator('.playCard').nth(index).tap()
  p.locator('.sheetConfirm').tap()
  settle()

 hand=e('fight(0,3)')
 assert check_meters()[-1]['armor']==4
 print('start',hand)
 idx=hand.index('c0_0')
 p.locator('.playCard').nth(idx).tap()
 e('window.tryDuplicate=true')
 p.locator('.sheetConfirm').tap()
 print('events',e('events'),errors)
 assert e("events.some(x=>x[0]==='skill'&&x[1].lock)")
 p.wait_for_function("events.some(x=>x[0]==='damage')")
 p.wait_for_function("document.querySelector('#f2 .fx-trail') && document.querySelector('#f2 .ward strong').textContent==='0'")
 p.wait_for_timeout(120);shot('impact');settle()
 print('impact',field())
 assert field()['seq']==2
 assert any(k=='damage' and d['blocked']==4 for k,d in field()['events'])
 assert e('document.querySelectorAll(".cdfx-canvas").length===1')
 e("act('endTurn')")
 print('monster',field())
 assert any(k=='monster' for k,d in field()['events'])
 # Confirm the shield can be gained, used up, and redrawn without stale HP.
 assert check_meters()[-1]['armor']==0
 tap_card('c0_1')
 p.wait_for_timeout(950)
 assert check_meters()[0]['armor']==5
 p.screenshot(path=out/'guard-390x844.png')
 e("act('endTurn')")
 check_meters()
 e('fight(18,3)')
 e("act('endTurn')")
 wounded=check_meters()[0]['hp']
 tap_card('c18_1')
 assert check_meters()[0]['hp']>wounded
 assert not p.locator('#f0 .fx-trail').count()
 e('fight(0,0)')
 tap_card('c0_2')
 tap_card('c0_0')
 p.wait_for_timeout(950)
 check_meters()
 p.screenshot(path=out/'damage-390x844.png')
 for cl in [42,41,48,53,51,47,0]:
  hand=e('cl=>fight(cl)',cl)
  print(cl,hand)
  idx=next((i for i,k in enumerate(hand) if k.endswith('_2' if cl in [42,0] else '_1')),0)
  e('i=>{window.castTest=act("play",{index:i})}',idx)
  if e("events.some(x=>x[0]==='skill'&&x[1].kind==='ult')"):
   p.wait_for_timeout(350);shot('ultimate-'+str(cl))
  if e("events.some(x=>x[0]==='skill'&&x[1].kind==='multi')"):
   p.wait_for_function("events.filter(x=>x[0]==='damage').length>=2")
   p.wait_for_timeout(75);shot('multi')
  e('castTest')
  print('cast',field())
  assert any(k=='skill' for k,d in field()['events'])
  assert e('document.querySelectorAll(".cdfx-canvas").length===1')
  assert all(d['lock'] for k,d in field()['events'] if k=='skill')
  if cl==41:
   assert [d['amount'] for k,d in field()['events'] if k=='damage']==[2,2,2]
  if cl==48:assert ['status','poison'] in field()['events']
 p.emulate_media(reduced_motion='reduce')
 e('fight(48)')
 e('''async()=>{const old=Math.random;try{Math.random=()=>0;await act('play',{index:0})}finally{Math.random=old}}''')
 assert any(k=='damage' and d['crit'] and d['weak'] for k,d in field()['events'])
 print('crit and advantage',field())
 check_meters()
 assert not e("document.querySelector('.fx-trail') || [...document.querySelectorAll('.cd-row')].some(row=>row.getAnimations({subtree:true}).length)")
 for stage,move in [(5,'bite'),(10,'slam'),(15,'spore'),(20,'bite')]:
  e('q=>fight(0,q)',stage)
  e('act("endTurn")')
  assert ['monster',move] in field()['events']
 e('fight(0,4)')
 for _ in range(4):e('act("endTurn")')
 print('boss telegraph',field())
 assert ['monster','charge'] in field()['events']
 assert e('document.querySelectorAll(".cdfx-charging").length===0')
 e('fight(0,20)')
 for _ in range(2):e('act("endTurn")')
 assert ['monster','spit'] in field()['events']
 e('fight(0,9)')
 for _ in range(2):e('act("endTurn")')
 assert ['status','freeze'] in field()['events']
 e('fight(0,14)')
 for _ in range(4):e('act("endTurn")')
 assert ['monster','roar'] in field()['events']
 print('all monster effects + freeze OK')
 e("fight(0,15,2)")
 e('act("endTurn")')
 print('ally',field())
 assert len(check_meters())==3
 assert any(k=='skill' for k,d in field()['events'])
 assert any(k=='monster' for k,d in field()['events'])
 e("fight(0,0,null,'bot')")
 e('act("play",{index:0})')
 p.wait_for_function('S.room.game.cur===0&&!busy')
 print('bot',field())
 check_meters()
 assert sum(k=='skill' for k,d in field()['events'])==2
 e("act('leave')")
 assert not p.locator('.cdfx-canvas').count()
 e("fight(0,0,null,'hunt')")
 e('act("play",{index:0})')
 p.wait_for_function('S.room.game.cur===0&&!busy')
 assert any(k=='monster' for k,d in field()['events'])
 print('hunt player and monster OK')
 e('fight(42,0)')
 for _ in range(28):
  if e('S.room.phase')=='over':break
  e('''async()=>{
    const u=S.room.game.p[0], index=u.h.findIndex((k,j)=>j!==u.frozen&&Duel.cardCost(K[k])<=u.energy);
    await act(index<0?'endTurn':'play',{index});
  }''')
 print('finish',e('[S.room.phase,S.room.game.won,!!document.querySelector(".questEnd"),BattleShow.playing]'))
 assert e('S.room.phase==="over"&&S.room.game.won&&!BattleShow.playing')
 assert not p.locator('.cdfx-canvas').count()
 assert not errors,errors
 b.close()
 print('PASS')
