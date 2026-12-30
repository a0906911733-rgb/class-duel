from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class Serve(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Serve)
Thread(target=server.serve_forever,daemon=True).start()
out=Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,service_workers='block',locale='zh-TW')
 p.set_default_timeout(12000)
 p.on('pageerror',lambda e:print('error',e))
 e=p.evaluate
 wait=p.wait_for_timeout
 p.goto('http://127.0.0.1:'+str(server.server_port))
 e('V3I18n.setLang("zh-Hant")')
 def shot(s):
  wait(300)
  p.screenshot(path=out/f'{s}.jpg',quality=93)
  print(s,e("document.body.innerText.slice(-135)"))
 def tap(s):
  l=p.locator(s).first
  l.tap(timeout=14000)
  wait(480)
 def maybe(s):
  if p.locator(s).first.is_visible():tap(s)
 p.locator('.journey .hand .playCard').first.wait_for() # a new player lands in the first battle, no film in front
 wait(2300)
 assert not e('!!window.CinePlayer?.isOpen()')
 shot('tutorial')
 for w,h in [(1280,800),(820,1180),(390,844)]:
  p.set_viewport_size(dict(width=w,height=h))
  wait(500)
  shot('field-'+str(w))
  assert e("Array.from(document.querySelectorAll('.endTurnBtn,.playCard')).every(n=>{let r=n.getBoundingClientRect();return r.bottom<=innerHeight+1 && r.left>=0 && r.right<=innerWidth+1})")
  assert p.locator('.playCard').count()>0
  assert e("""() => {
    const box=document.querySelector('#moonGuide .mgCard').getBoundingClientRect()
    return ['.tell','.energyPill'].every(selector=>{
      const r=document.querySelector(selector).getBoundingClientRect()
      return box.bottom<=r.top || box.top>=r.bottom || box.left>=r.right || box.right<=r.left
    })
  }""")
 maybe('#moonGuide .mgNext')
 shot('play')
 tap(".playCard.mgLift" if p.locator(".playCard.mgLift").count() else ".playCard:not([disabled])")
 shot('details')
 tap('.sheetConfirm')
 wait(1000)
 shot('played')
 assert not p.locator('.cardSheet').count()
 if e('MoonGuide.step')==5 and p.locator('.playCard.mgLift').count():
  tap(".playCard.mgLift")
  tap('.sheetConfirm')
  wait(500)
 print('step before end',e('MoonGuide.step'))
 tap('.endTurnBtn')
 wait(800)
 p.wait_for_function("!window.BattleShow?.playing && document.querySelector('#moonGuide')?.innerText.includes('7/7')")
 shot('6-guide')
 print(e('[S.room.phase,MoonGuide.step,MoonGuide.reward,document.querySelector("#moonGuide").innerText]'))
 assert e("S.room.phase==='play' && MoonGuide.step===7 && MoonGuide.reward===300")
 if '--baseline' not in sys.argv:
  assert '繼續戰鬥' in p.locator('#moonGuide').inner_text()
  tap('#moonGuide .mgNext')
  assert e('S.room.phase==="play" && !MoonGuide.active')
  assert e("LocalEngine.dispatch({op:'guidedDone'}).then(r=>!r.tutorialBonus)")
 e("act('leave')");p.locator('.cineSkip').first.wait_for() # the opening film plays back home
 tap('.cineSkip');assert e('S.me.story.prologueWatched')
 print('PASS')
