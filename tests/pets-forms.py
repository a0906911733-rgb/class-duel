# Weapon and pet summons are reachable, pets go into battle, advanced looks unlock and can be switched.
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('H',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_context(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,locale='zh-TW',service_workers='block').new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));w=p.wait_for_timeout;C="document.querySelectorAll('dialog[open]').forEach(d=>d.close())"
  p.goto(f'http://127.0.0.1:{srv.server_port}/');w(1500)
  miss=p.evaluate("async()=>{const out=[];for(const i of V3_ACTIVE_HEROES)for(const f of [2,3])for(const k of ['full','bust']){const r=await fetch('form/'+k+'-'+i+'-'+f+'.webp',{method:'HEAD'});if(!r.ok)out.push([i,f,k])}return out}");assert miss==[],miss
  p.evaluate("ClassDuelV3.mutate(m=>{m.starter=m.guidedOnboardingV1Done=m.tutorialDone=true;m.story={prologueWatched:true};m.owned=[69,4];m.v3Team=[69,4];m.tour={off:1,skip:1,done:[]};m.journey.open=8;m.xp[69]=2400;m.v3Heroes={...m.v3Heroes,69:{lv:41,bt:1}};m.coins=9000;m.stars=1000;m.pets={};m.journey.rolls=0})")
  p.reload();w(1300);p.evaluate("document.querySelector('#opening')?.click()");w(2600);p.evaluate(C)
  # looks
  f=lambda:p.evaluate("V3Heroes.formOf(69)");assert f()==1
  p.evaluate("V3Heroes.openHeroDetail(69)");w(500);assert p.locator('.cdForms .lock').count()==2;p.evaluate("document.querySelector('[data-v3form=\"3\"]').click()");w(300);assert p.locator('.cdFormShow').count()==1 and f()==1;p.evaluate("document.querySelector('.cdFormShow').close()")
  p.evaluate("document.querySelector('[data-v3up=breakthrough]').click()");w(900);assert f()==2 and '進階完成' in p.locator('.cdFormShow').inner_text();p.evaluate("document.querySelector('.cdFormShow').close()");w(300)
  p.evaluate("document.querySelector('[data-v3form=\"1\"]').click()");w(500);assert f()==1;p.evaluate("document.querySelector('[data-v3form=\"2\"]').click()");w(500);assert f()==2;p.evaluate(C);w(500)
  assert 'form/full-69-2' in p.evaluate("document.querySelector('.v3HeroImg').getAttribute('src')");assert p.evaluate("V3Heroes.bustHtml(69,'x',1)").count('form/')==0
  # four tabs, weapon pull
  p.evaluate("V3Gacha.open('standard')");w(400);assert p.locator('.v3GachaTabs .v3TabBtn').count()==4
  p.evaluate("V3Gacha.open('weapon')");w(300);n=p.evaluate("ClassDuelV3.me().v3Weapons.length");p.evaluate("V3Gacha.executePull('weapon',1)");w(400);assert p.evaluate("ClassDuelV3.me().v3Weapons.length")==n+1
  # pets: first free with a gift, third gives the weasel, no money no pull
  D=lambda n:p.evaluate("n=>LocalEngine.dispatch({op:'petPull',count:n})",n);s0=p.evaluate("ClassDuelV3.me().stars");r=D(1);assert r['me']['stars']==s0 and r['me']['pets']['6']==1 and len(r['out'])==2;D(1);r=D(1);assert r['me']['pets']['7']==1 and r['me']['stars']==s0-100,(r['me']['stars'],s0)
  r=D(10);assert any(o['id']==2 for o in r['out']);p.evaluate("ClassDuelV3.me().stars=10");assert D(1).get('error');assert '5' not in r['me']['pets']
  p.evaluate("ClassDuelV3.mutate(m=>{m.pets[3]=2;m.journey.food=1})");p.evaluate("act('feed',{pet:3})");w(300);assert p.evaluate("ClassDuelV3.me().pets[3]")==3
  assert p.evaluate("LocalEngine.dispatch({op:'petEquip',cl:69,pet:8}).then(()=>ClassDuelV3.me().load[69]?.pet??-1)")==-1,'cannot take a pet you do not own'
  p.evaluate(C);p.evaluate("V3Pets.open(69,3)");w(400);p.locator('[data-pt=use]').tap();w(400);assert p.evaluate("V3Pets.of(69)")==3
  for W,H in((390,844),(360,640),(844,390)):
    p.set_viewport_size(dict(width=W,height=H));w(250);q=p.evaluate("(()=>{const r=document.querySelector('.pPanel').getBoundingClientRect(),g=document.querySelector('#petDlg .wGo').getBoundingClientRect();return [r.left,r.right,g.bottom]})()");assert q[0]>=0 and q[1]<=W and q[2]<=H,(W,q)
  p.evaluate(C);p.set_viewport_size(dict(width=390,height=844));p.evaluate("ClassDuelV3.mutate(m=>{m.pets[4]=1;m.stamina.cur=60})");p.evaluate("act('petEquip',{cl:69,pet:4})");w(300);p.evaluate("act('start',{mode:'quest',quest:7,cl:69})");w(2600)
  assert p.evaluate("S.room.game.p[0].h.length")==5,'hawk draws one more';assert p.locator('.petMate').count()==1
  for W,H in((390,844),(375,667),(360,640),(844,390),(667,375)):
    p.set_viewport_size(dict(width=W,height=H));w(300);y=p.evaluate("document.querySelector('.hand').getBoundingClientRect().bottom");print(W,H,round(y));assert y<=H+1
  # evolution: Lv.3 and Lv.5 change the picture and the battle
  p.set_viewport_size(dict(width=390,height=844));p.evaluate("act('leave')");w(500);p.evaluate(C)
  U=lambda pet,lv:p.evaluate("""async([pet,lv])=>{const m=ClassDuelV3.me();m.pets[pet]=lv;m.stamina.cur=60;await act('petEquip',{cl:69,pet});await act('start',{mode:'quest',quest:7,cl:69});const u=S.room.game.p[0],r=[u.h.length,u.ar,u.evades,u.energy];await act('leave');return r}""",[pet,lv])
  a,b2,c2=U(1,1),U(1,3),U(1,5);print('turtle armor',a[1],b2[1],c2[1]);assert a[1]<b2[1]<c2[1]
  a,b2,c2=U(4,1),U(4,3),U(4,5);assert (a[0],b2[0],c2[0])==(5,5,6) and b2[3]==a[3]+1,(a,b2,c2)
  a,c2=U(3,1),U(3,5);assert (a[2],c2[2])==(1,2)
  p.evaluate(C);p.evaluate("ClassDuelV3.mutate(m=>{m.pets[0]=2;m.journey.food=1})");p.evaluate("V3Pets.open(69,0)");w(400);assert p.locator('.pForms .on .familiar.s1').count()==1
  p.locator('[data-pt=feed]').tap();w(600);t=p.locator('.pEvo').inner_text();assert not p.evaluate("!!document.querySelector('#modal[open]')"),'old gear window';assert '進化成功' in t and '戰獸' in t,t;p.evaluate("document.querySelector('.pEvo').close()");w(200);assert p.locator('.pForms .on .familiar.s2').count()==1
  assert not err,err;print('PASS');b.close()
