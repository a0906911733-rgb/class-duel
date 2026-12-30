"""Taps must not redraw the screen, and upgrading must not move the page."""
import mimetypes
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1]
WATCH="""()=>{window.R_=0;window.I_=[];if(!window.W_){window.W_=1;const o=render;render=function(){R_++;return o.apply(this,arguments)};new MutationObserver(ms=>{for(const m of ms)if(m.type==='attributes'?m.target.closest?.('.v3Hero,.unit'):[...m.removedNodes].some(n=>/IMG|CANVAS/.test(n.nodeName)||n.querySelector?.('img.v3HeroImg,img.combatHeroImg')))I_.push(m.target.className)}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','class']})}}"""
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);c=b.new_context(viewport=dict(width=390,height=844),has_touch=True,locale='zh-TW',service_workers='block');p=c.new_page();err=[]
  p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
    f=R/(urlparse(r.request.url).path.strip('/') or 'index.html')
    r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream') if f.is_file() else r.abort()
  c.route('**/*',route);p.goto('http://localhost/');p.wait_for_function("typeof S!=='undefined'&&!!S?.me");w=p.wait_for_timeout
  p.evaluate("ClassDuelV3.mutate(m=>{m.starter=m.guidedOnboardingV1Done=m.tutorialDone=true;m.story={prologueWatched:true};m.owned=[0,1,69];m.v3Team=[69,0,1];m.coins=99999;m.tour={off:1,skip:1};m.materials={weaponOre:9999,weaponCore:99}})");p.reload();w(1500)
  p.evaluate("document.querySelector('#opening')?.click()");w(2500)
  clear="document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector('#cdTour')?.remove()"
  p.evaluate(clear);w(300);p.evaluate(WATCH)
  for x,y in ((195,300),(195,420),(150,250),(230,350)):p.touchscreen.tap(x,y);w(150)
  w(700);r=p.evaluate('[R_,I_]');print('home taps: redraws, hero changes',r);assert r==[0,[]],r
  for cl in (0,69):
    p.evaluate("cl=>act('start',{mode:'quest',quest:0,cl})",cl);w(3500);p.evaluate(WATCH)
    for x,y in ((195,500),(300,440),(90,440)):p.touchscreen.tap(x,y);w(200)
    w(600);r=p.evaluate('[R_,I_]');print('battle taps',cl,r);assert r==[0,[]],r
    p.evaluate("act('leave')");w(700)
  p.evaluate(clear);p.evaluate('V3Heroes.openHeroDetail(1)');w(700)
  for sel in ('[data-v3up="level"]','[data-v3up="gear"]','[data-v3up^="skill"]'):
    q=p.locator('#modal '+sel).last;q.scroll_into_view_if_needed();w(200);p.evaluate("window.P_=document.querySelector('#modal .v3DetailPort img')")
    for _ in range(3):
      y=q.bounding_box()['y'];q.tap();w(350);d=abs(q.bounding_box()['y']-y);print(sel,'moved',d);assert d<2,(sel,d)
    assert p.evaluate("P_===document.querySelector('#modal .v3DetailPort img')")
  assert p.evaluate("S.me.v3Heroes?.[1]?.lv??ClassDuelV3.me().v3Heroes[1].lv")>=4
  p.evaluate("LocalEngine.v3Store&&V3Weapons.openWeaponsModal(0)");w(500)
  if p.locator('#modal [data-v3w]').count():
    p.locator('#modal [data-v3w]').first.tap();w(400);q=p.locator('#modal [data-v3wa=lvl]');q.scroll_into_view_if_needed();y=q.bounding_box()['y'];q.tap();w(400);d=abs(q.bounding_box()['y']-y);print('weapon level moved',d);assert d<2
  else:print('weapon screen: no weapon on this save')
  p.evaluate(clear);p.evaluate("V3I18n.setLang('en')");w(300);assert 'Heroes' in p.locator('#v3Home').inner_text();print('language switch still works')
  # six cards must be whole on small phones, with both portraits showing; hero page HP must be the HP in battle
  p.evaluate("V3I18n.setLang('zh')");p.evaluate(clear)
  hp=p.evaluate("V3Heroes.battleStats(69,ClassDuelV3.me()).hp");p.evaluate("act('start',{mode:'quest',quest:0,cl:69})");w(2500)
  assert hp==p.evaluate('S.room.game.p[0].max')
  for _ in range(4):
    if p.locator('.hand.size6').count():break
    p.evaluate("act('endTurn')");w(1500)
  print('hand size',p.locator('.hand .playCard').count())
  for W,H in((390,844),(375,667),(390,664),(360,640),(430,932),(844,390),(667,375),(932,430)):
    p.set_viewport_size(dict(width=W,height=H));w(300)
    b0,fr=p.evaluate("[document.querySelector('.hand').getBoundingClientRect().bottom,Math.min(...[...document.querySelectorAll('.moonField .frame')].map(e=>e.getBoundingClientRect().width))]");print(W,H,'hand bottom',round(b0),'portrait',round(fr));assert b0<=H and fr>60
  # two heroes: every card whole too; winning a stage must pay weapon stones
  p.set_viewport_size(dict(width=390,height=844));p.evaluate("act('leave')");w(700);p.evaluate(clear)
  p.evaluate("ClassDuelV3.me().stamina.cur=60;ClassDuelV3.me().journey.open=13;act('start',{mode:'quest',quest:9,cl:69,companion:0})");w(2500)
  for _ in range(4):
    if p.locator('.hand.size6').count() or not p.locator('.hand').count():break
    p.evaluate("act('endTurn')");w(1500)
  if p.locator('.hand').count():
    for W,H in((390,844),(375,667),(360,640),(844,390),(932,430)):
      p.set_viewport_size(dict(width=W,height=H));w(350);b0=p.evaluate("document.querySelector('.hand').getBoundingClientRect().bottom");print('two heroes',W,H,round(b0));assert b0<=H+1
  p.set_viewport_size(dict(width=390,height=844));p.evaluate("act('leave')");w(700);p.evaluate(clear)
  ore=p.evaluate("ClassDuelV3.me().materials?.weaponOre||0")
  won=p.evaluate("async()=>{ClassDuelV3.me().stamina.cur=60;await act('start',{mode:'quest',quest:0,cl:69});for(let i=0;i<200&&S.room.phase==='play';i++){const u=S.room.game.p[0],j=u.h.findIndex((k,i)=>Duel.cardCost(Duel.K[k])<=(u.energy??3)&&u.frozen!==i);await (j>=0?act('play',{index:j}):act('endTurn'))}return S.room.game.won}")
  got=p.evaluate("ClassDuelV3.me().materials?.weaponOre||0")-ore;print('stage win',won,'ore +',got);assert not won or got==3
  assert not err,err;print('PASS');b.close()
