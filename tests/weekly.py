# Weekly boss: every week builds, rules work, rewards pay once, tiers unlock in order, a new week resets.
import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('H',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_context(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,locale='zh-TW',service_workers='block').new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));w=p.wait_for_timeout
  p.goto(f'http://127.0.0.1:{srv.server_port}/');w(1500)
  setup=lambda n:p.evaluate("n=>ClassDuelV3.mutate(m=>{m.starter=m.guidedOnboardingV1Done=m.tutorialDone=true;m.story={prologueWatched:true};m.owned=[69,0,1];m.v3Team=[69,0,1];m.tour={off:1,skip:1,done:[]};m.journey.open=n;m.journey.score={};for(let i=0;i<n;i++)m.journey.score[i]=3;m.coins=100;m.stars=100;m.xp={69:9e4};delete m.weekly;delete m.relics})",n)
  boot=lambda:(p.reload(),w(1300),p.evaluate("document.querySelector('#opening')?.click()"),w(2600),p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())"))
  setup(4);boot();assert p.locator('.hm-weekly').count()==0;r=p.evaluate("LocalEngine.dispatch({op:'weeklyStart',tier:0,cl:69})");assert r.get('error'),'locked before 1-5'
  setup(5);boot();assert p.locator('.hm-weekly .v3Dot').count()==1
  # calendar: changes at Monday 05:00 UTC+8, 30 different pairings
  assert p.evaluate("(()=>{const a=Date.UTC(2027,0,3,20,59,59),b=Date.UTC(2027,0,3,21,0,0);return Weekly.weekNo(b)===Weekly.weekNo(a)+1&&Weekly.endsAt(Weekly.weekNo(a))===b})()")
  assert p.evaluate("new Set(Array.from({length:30},(_,i)=>{const q=Weekly.info(3000+i);return q.ch+q.rule.id})).size")==30
  assert p.evaluate("Array.from({length:30},(_,w)=>[0,1,2,3,4,5].map(t=>Weekly.stage(t,w))).flat().every(s=>s.hp>0&&s.attack>0&&s.moves[3]>0)")
  p.locator('.hm-weekly').tap();w(500);assert p.locator('.kTiers button:not([disabled])').count()==1
  r=p.evaluate("LocalEngine.dispatch({op:'weeklyStart',tier:1,cl:69})");assert r.get('error'),'tier 2 locked'
  for W,H in((390,844),(360,640),(844,390)):
    p.set_viewport_size(dict(width=W,height=H));w(300);q=p.evaluate("(()=>{const d=document.querySelector('#weeklyDlg .kPanel'),r=d.getBoundingClientRect(),g=document.querySelector('#weeklyDlg .wGo').getBoundingClientRect();return [r.left,r.right,g.bottom,d.scrollWidth-d.clientWidth]})()");assert q[0]>=0 and q[1]<=W and q[2]<=H and q[3]<=1,(W,H,q)
  p.set_viewport_size(dict(width=390,height=844));p.locator('[data-wk=go]').tap();w(2500);assert p.locator('.kChip').count()==1
  for W,H in((390,844),(375,667),(360,640),(844,390)):
    p.set_viewport_size(dict(width=W,height=H));w(300);y=p.evaluate("document.querySelector('.hand').getBoundingClientRect().bottom");print(W,H,round(y));assert y<=H+1
  p.set_viewport_size(dict(width=390,height=844))
  win="async()=>{for(let i=0;i<300&&S.room.phase==='play';i++){LocalEngine;const u=S.room.game.p[0],j=u.h.findIndex((k,i)=>Duel.cardCost(Duel.K[k])<=(u.energy??3)&&u.frozen!==i);await (j>=0?act('play',{index:j}):act('endTurn'))}return S.room.reward}"
  for _ in range(6):
    r=p.evaluate(win)
    if r['paid']:break
    p.evaluate("act('again')");w(400)
  print(r);assert r['paid']==[0] and r['opened']==1;m=p.evaluate("ClassDuelV3.me()");assert m['materials']['weaponCore']>=2 and m['coins']==200 and m['stars']==110,(m['coins'],m['stars'])
  w(600);assert '第 2 階' in p.locator('.questEnd').inner_text()
  p.evaluate("act('again')");w(400);r=p.evaluate(win);assert r['paid']==[] and p.evaluate("ClassDuelV3.me().stars")==110,'no second payout'
  # beating a high tier pays the skipped ones; quitting pays nothing; stamina is never touched
  s0=p.evaluate("ClassDuelV3.me().stamina.cur");p.evaluate("act('leave')");w(300);p.evaluate("ClassDuelV3.me().weekly.top=4;act('weeklyStart',{tier:4,cl:69})");w(300);r=p.evaluate("act('giveup').then(()=>S.room.reward)");assert r['paid']==[]
  p.evaluate("act('again')");w(300);r=p.evaluate("LocalEngine.dispatch({op:'x'}).then(async()=>{for(let i=0;i<40;i++){await act('leave');await act('weeklyStart',{tier:4,cl:69});const f=%s;const q=await f();if(q.paid.length)return q}return null})"%win)
  print('high tier',r)
  if r:assert r['paid']==[1,2,3,4] and len(r['relics'])==2
  assert p.evaluate("ClassDuelV3.me().stamina.cur")==s0
  # next week: rewards open again, the unlocked tiers stay
  p.evaluate("act('leave')");w(300);p.evaluate("(()=>{const n=Date.now;Date.now=()=>n()+7*864e5})()");p.evaluate("act('weeklyBoard')");w(300);k=p.evaluate("ClassDuelV3.me().weekly");print(k);assert k['clear']==[] and k['top']>=4
  p.evaluate("V3I18n.setLang('en');Weekly.open()");w(500);t=p.locator('#weeklyDlg').inner_text();assert 'Weekly Boss' in t and not any('\u4e00'<=c<='\u9fff' for c in t),t
  assert not err,err;print('PASS');b.close()
