# Walks a brand-new player through every tour chapter with real taps. Usage: python3 tests/tour.py OUTDIR [w h lang]
import sys;sys.path.insert(0,'/home/claude/tools')
from boot import boot;from pathlib import Path;from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(exist_ok=True);W,H=int(sys.argv[2]) if len(sys.argv)>2 else 390,int(sys.argv[3]) if len(sys.argv)>3 else 844;lang=sys.argv[4] if len(sys.argv)>4 else 'zh-Hant'
root=Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
  err=[];b,p=boot(pw,root,lang,err);p.set_viewport_size(dict(width=W,height=H));e=p.evaluate;w=p.wait_for_timeout
  e("async()=>{await act('resetSave');await ClassDuelV3.mutate(m=>{m.story.prologueWatched=true;m.starter=true;m.owned=[0];m.v3Team=[0];m.guidedOnboardingV1Done=false});await act('guidedDone',{skip:false})}")
  coins=e("S.me.coins")
  p.reload();w(800);e("document.querySelector('#opening')?.click()")
  p.locator('#cdTour [data-tour=go]').wait_for(timeout=9000);w(300);p.screenshot(path=out/'offer.png')
  p.locator('#cdTour [data-tour=go]').tap();seen=[];last=None;stuck=0
  for _ in range(400):
    w(230)
    at=e("Tour.at && Tour.at.join(':')")
    if at is None:
      if e("!!S.room"):
        e("act('leave')");w(700);continue
      if p.locator('#cdTour [data-tour=go]').is_visible():
        if e("S.me.tour.done.length")in(1,6):p.screenshot(path=out/f'offer{len(seen)}.png')
        p.locator('#cdTour [data-tour=go]').tap();continue
      if e("S.me.tour.done.length")==10:break
      stuck+=1;assert stuck<40,'no offer';continue
    if e("!!window.CinePlayer?.isOpen()"):
      p.locator('.cineSkip').first.tap();w(500);continue
    if not e("(()=>{const c=document.querySelector('#cdTour');return !!c&&!c.hidden&&c.getBoundingClientRect().width>0})()"):
      stuck+=1;assert stuck<60,('hidden at',at);continue
    if at!=last:
      stuck=0;last=at;w(330)
      if e("Tour.at && Tour.at.join(':')")!=at:last=None;continue
      seen.append(at)
      d=e("(()=>{const r=s=>document.querySelector(s)?.getBoundingClientRect(),c=r('#cdTour .tCard'),h=r('#cdTour .tHole');return {c:[c.left,c.top,c.right,c.bottom].map(Math.round),h:h&&h.width?[h.left,h.top,h.right,h.bottom].map(Math.round):null,t:document.querySelector('#cdTour strong').innerText,tap:!!document.querySelector('#cdTour em')}})()")
      c,h=d['c'],d['h'];lap=h and max(0,min(c[2],h[2])-max(c[0],h[0]))*max(0,min(c[3],h[3])-max(c[1],h[1]))
      bad=[] 
      if c[0]<0 or c[1]<0 or c[2]>W or c[3]>H:bad.append('CARD OFF')
      if lap:bad.append(f'OVERLAP {lap}/{(h[2]-h[0])*(h[3]-h[1])}')
      print(at,d['t'],d['h'],'tap' if d['tap'] else '',*bad);p.screenshot(path=out/f"{at.replace(':','_')}.png")
    if p.locator('#cdTour em').is_visible():
      x=e("(()=>{const h=document.querySelector('#cdTour .tHole').getBoundingClientRect();return [h.left+h.width/2,h.top+h.height/2]})()");p.touchscreen.tap(*x);w(250)
    else:
      n=p.locator('#cdTour [data-tour=next]')
      if n.is_visible():n.tap()
    stuck+=1;assert stuck<60,('stuck',at)
  total=e("Tour.CH.reduce((n,c)=>n+c.steps.length,0)");w(400);p.screenshot(path=out/'end.png')
  missing=e("(s)=>Tour.CH.flatMap(c=>c.steps.map((_,i)=>c.id+':'+i)).filter(k=>!s.includes(k))",seen)
  print('steps',len(seen),'/',total,'missing',missing,'gold',coins,e("S.me.coins"),'relic',e("S.gotRelic"),'on',e("S.me.tour.on"))
  # a second visit pays nothing; the menu opens the list
  g=e("S.me.coins");e("Tour.stop()");w(300);e("Tour.start(0)");w(400)
  for _ in range(4):p.locator('#cdTour [data-tour=next]').tap();w(350)
  assert e("S.me.coins")==g,'paid twice';assert p.locator('#tourHub[open]').count();p.screenshot(path=out/'hub.png')
  assert not [x for x in err if 'ERR_' not in x],err[:4]
  print('PASS');b.close()
