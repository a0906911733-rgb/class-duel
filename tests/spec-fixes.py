# Fixes from the 2026-12 battle spec: banner position, six cards on small phones, one weakness list,
# no Chinese in English fights, visible poison, one counter per number. Run: python3 tests/spec-fixes.py [chrome path]
import json,re,sys,os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent.parent;OUT=os.environ.get('SHOTS');bad=[]
def ok(c,m):
  if not c:bad.append(m);print('FAIL',m)
GEO="""()=>{const q=(s,t=document)=>[...t.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width),r=e=>{const x=e.getBoundingClientRect();return [x.left,x.top,x.right,x.bottom].map(Math.round)};
const m=document.querySelector('main.journey'),b=document.querySelector('.cdfx-banner'),B=b&&r(b);
const hit=B?q('.vitals,.frame,.tell,.hand,.energyPill,.endTurnBtn').filter(e=>{const x=r(e);return Math.min(x[2],B[2])-Math.max(x[0],B[0])>1&&Math.min(x[3],B[3])-Math.max(x[1],B[1])>1}).map(e=>e.className+r(e)):null;
const c=q('.playCard');return {banner:B,hit,cards:c.length,last:Math.max(...c.map(e=>r(e)[3])),cardH:Math.min(...c.map(e=>r(e)[3]-r(e)[1])),sh:m.scrollHeight,ch:m.clientHeight,vh:innerHeight,wide:q('.tacBar *').filter(e=>r(e)[2]>innerWidth).length,
names:q('.playCard .cardName').filter(e=>e.scrollHeight>e.clientHeight+1).map(e=>e.textContent),nameMin:Math.min(...q('.playCard .cardName').map(e=>parseFloat(getComputedStyle(e).fontSize))),f2:r(q('#f2')[0]),team:r(q('.team')[0])}}"""
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=sys.argv[1] if len(sys.argv)>1 else '/usr/bin/google-chrome')
  def start(lang='zh-TW',**k):
    c=b.new_context(viewport=dict(width=390,height=844),has_touch=True,device_scale_factor=2,locale=lang,**k);p=c.new_page();p.err=[];p.miss=[];p.on('pageerror',lambda x:p.err.append(str(x)[:200]) if 'ServiceWorker' not in str(x) else None)
    def route(r):
      f=R/(urlparse(r.request.url).path.strip('/') or 'index.html')
      if not f.is_file() and 'localhost' in r.request.url:p.miss.append(f.name)
      r.fulfill(path=f) if f.is_file() else r.abort()
    c.route('**/*',route);p.goto('http://localhost/');p.wait_for_timeout(1200)
    p.evaluate("ClassDuelV3.mutate(m=>{m.starter=m.guidedOnboardingV1Done=m.tutorialDone=true;m.story={prologueWatched:true};m.owned=[69,0,1,2,6,46];m.v3Team=[69];m.tour={off:1,skip:1,done:[]};m.journey.open=29})")
    p.reload();p.wait_for_timeout(1000);p.evaluate("document.querySelector('#opening')?.click()");p.wait_for_timeout(1500);p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())");return c,p
  def fight(p,cl=69,q=1):
    p.evaluate("([c,q])=>{ClassDuelV3.me().stamina.cur=60;return act('start',{mode:'quest',quest:q,cl:c})}",[cl,q]);p.wait_for_function("S.room?.phase==='play'&&!!document.querySelector('main.journey .playCard')");p.wait_for_timeout(900)
  def six(p):p.evaluate("()=>{const u=S.room.game.p[0],K=Duel.C[u.cl].deck;while(u.h.length<6)u.h.push(K[u.h.length%K.length]);u.h.length=6;render()}");p.wait_for_timeout(350)
  c,p=start();fight(p)
  for W,H in((390,844),(360,640),(320,568),(844,390),(568,320)):
    p.set_viewport_size(dict(width=W,height=H));six(p)
    p.evaluate("()=>{CDFX.banner('第 12 輪・對手先出',true)}");p.wait_for_timeout(220);g=p.evaluate(GEO);n=f'{W}x{H}'
    if '-v' in sys.argv:print(n,g)
    if OUT:p.screenshot(path=f'{OUT}/six_{n}.png',scale='css')
    ok(g['banner'] and not g['hit'],f"{n} banner covers {g['hit']} {g['banner']}")
    ok(g['cards']==6 and g['last']<=g['vh'],f"{n} six cards end at {g['last']} of {g['vh']}");ok(g['sh']<=g['ch']+1,f"{n} page scrolls {g['sh']}>{g['ch']}")
    ok(g['cardH']>=56,f"{n} card only {g['cardH']} high");ok(not g['wide'],f'{n} moon strip leaves the screen');ok(not g['names'] and g['nameMin']>=11,f"{n} names {g['names']} {g['nameMin']}")
    p.wait_for_timeout(1000)
  p.set_viewport_size(dict(width=390,height=844));ok(p.evaluate("!document.querySelector('.tacBar .pairs')"),'pairs row still in battle')
  # poison is announced, with the number that really left
  p.evaluate("act('leave')");p.wait_for_timeout(500);fight(p,69,15)
  ev=p.evaluate("""async()=>{const seen=[],o=CDFX.status;new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>{if(/cdfx-float/.test(n.className||''))seen.push(n.textContent)}))).observe(document.querySelector('main.journey'),{childList:true});CDFX.status=(t,k)=>{seen.push(k);return o(t,k)};
    for(let i=0;i<2;i++)await act('endTurn');CDFX.status=o;return seen}""")
  if '-v' in sys.argv:print('poison',ev)
  ok(ev.count('poison')>=2 and '-2' in ev,f'poison not shown {ev}')
  # status tags never sit on the bar or the shield, and every monster has its picture
  for W,H in((390,844),(360,640),(320,568),(844,390)):
    p.set_viewport_size(dict(width=W,height=H))
    if p.evaluate("S.room?.phase")!='play':p.evaluate("act('leave')");p.wait_for_timeout(500);fight(p,69,3)
    p.evaluate("()=>{const u=S.room.game.p[0];u.dg=1;u.limit=11;u.wk=1;u.ps=2;render()}");p.wait_for_timeout(300)
    if OUT:p.screenshot(path=f'{OUT}/chips_{W}.png',scale='css')
    x=p.evaluate("()=>{const r=e=>e.getBoundingClientRect(),c=[...document.querySelectorAll('.sChip')],u=document.querySelector('#f0'),m=[u.querySelector('.meter'),u.querySelector('.ward')].map(r);return [c.length,c.filter(e=>{const a=r(e);return m.some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)||a.bottom>r(u).bottom+1}).map(e=>e.textContent)]}");ok(x[0]>=3 and not x[1],f'{W} status tags {x}')
    six(p);z=p.evaluate(GEO);ok(z['sh']<=z['ch']+1 and z['last']<=z['vh'],f"{W} big attack + tags + six cards: {z['last']} of {z['vh']}, page {z['sh']}")
    if OUT:p.screenshot(path=f'{OUT}/chips_{W}.png',scale='css')
  p.set_viewport_size(dict(width=390,height=844));p.evaluate("act('leave')");p.wait_for_timeout(500)
  pics=p.evaluate("async()=>{const o=[];for(const s of Duel.stages.slice(0,30)){const d=document.createElement('div');d.innerHTML='<div class=\"kPic\">'+(s.boss?monsterPic(s):'')+'</div><div>'+monsterPic(s)+'</div>';document.body.append(d);for(const a of d.querySelectorAll('.art')){const u=getComputedStyle(a).backgroundImage.match(/url\\(\"?([^\")]+)/)?.[1],i=new Image();i.src=u||'none';const good=await i.decode().then(()=>1,()=>0);if(!u||!good||/heroes/.test(u))o.push([s.index,u])}d.remove()}return o}");ok(not pics,f'monster pictures {pics[:4]}')
  # one weakness list everywhere
  w=p.evaluate("""()=>{const out=[];act;const old=S.room;for(let i=0;i<30;i++){mission(i);const s=Duel.stages[i],a=[...document.querySelector('#modal .mapHero b').querySelectorAll('.tWeak')].map(e=>e.textContent),t=Tactics.matchup(s.el).weak.map(k=>TacticsUI.ico(k)+TacticsUI.nm(k));if(JSON.stringify(a.slice(0,t.length))!==JSON.stringify(t))out.push([i,s.el,a,t]);
    const f=new DOMParser().parseFromString(TacticsUI.foe({enemy:{el:s.el}}),'text/html').body.textContent;if(!t.length||!Tactics.matchup(s.el).weak.every(k=>f.includes(TacticsUI.ico(k))))out.push(['battle',i,f])}document.querySelector('#modal').close();return out}""");ok(not w,f'weakness differs {w[:3]}')
  # defeat page keeps working
  ok(not p.err and not p.miss,f'errors {p.err[:3]} missing {p.miss[:4]}');c.close()
  # an English fight shows no Chinese at all
  c,p=start('en-US');p.evaluate("V3I18n.setLang('en')");p.wait_for_timeout(300);fight(p);p.evaluate("""()=>{window.__zh=new Set();const see=n=>{if(!(n.nodeType===1?n:n.parentElement)?.closest('main.journey'))return;const t=n.textContent||'';if(/[\\u3400-\\u9fff]/.test(t))__zh.add(t.slice(0,60))};
    new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(see))).observe(document.querySelector('#root'),{childList:true,subtree:true});see(document.querySelector('main.journey'))}""")
  p.evaluate("()=>{const f=document.querySelector('#f2 .frame');for(const k of ['burn','freeze','poison','curse','unfreeze'])CDFX.status(f,k)}");p.wait_for_timeout(200)
  if OUT:p.screenshot(path=f'{OUT}/en_status.png',scale='css')
  p.evaluate("async()=>{const u=S.room.game;await CDFX.skill({from:document.querySelector('#f0 .frame'),to:document.querySelector('#f2 .frame'),element:'水',kind:'ult',name:'Ultimate: Tide Breaker',hits:2,onHit(){}})}")
  p.evaluate("act('endTurn')");p.wait_for_timeout(3000)
  if OUT:p.screenshot(path=f'{OUT}/en_battle.png',scale='css')
  z=p.evaluate("[...__zh]");ok(not z,f'Chinese in English fight: {z[:6]}');ok(not p.err,f'errors {p.err[:3]}');c.close();b.close()
print('spec-fixes','FAIL '+str(len(bad)) if bad else 'PASS');sys.exit(bool(bad))
