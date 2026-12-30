"""New player: win the first fight, meet a hero before stage 1-2, and refunds for cosmetics that were taken down.
Usage: python3 tests/first-hero.py [browser path]"""
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent;exe=sys.argv[1] if len(sys.argv)>1 else '/usr/bin/chromium'
def page(b):
 c=b.new_context(viewport=dict(width=390,height=844),has_touch=True,locale='zh-TW',service_workers='block');p=c.new_page();p.set_default_timeout(15000);p.bad=[]
 def serve(r):
  u=urlparse(r.request.url);f=root/(u.path.strip('/') or 'index.html')
  r.fulfill(path=f) if u.hostname=='localhost' and f.is_file() else r.abort()
 c.route('**/*',serve);p.on('pageerror',lambda e:p.bad.append(str(e)));p.goto('http://localhost/');return p
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=exe,args=['--no-sandbox']);p=page(b);p.wait_for_timeout(2500);p.touchscreen.tap(195,640);p.wait_for_selector('.hand .playCard')
 p.wait_for_timeout(1500);p.evaluate("[...document.querySelectorAll('#moonGuide button')].find(x=>x.innerText.includes('跳過'))?.click()");p.wait_for_timeout(500)
 p.evaluate("async()=>{for(let i=0;i<80&&S.room.phase==='play';i++){const u=S.room.game.p[0],j=u.h.findIndex((k,i)=>Duel.cardCost(Duel.K[k])<=(u.energy??3)&&u.frozen!==i);await (j>=0?act('play',{index:j}):act('endTurn'))}}");p.wait_for_timeout(4000)
 assert not p.locator('.questEnd [data-do=next]').count(),'next stage shown before the first hero'
 p.locator('.questEnd [data-do=first]').tap();p.wait_for_selector('.summoned, dialog[open] [data-do=close]',timeout=20000)
 assert p.evaluate("S.me.owned.length===1&&S.me.starter");p.evaluate("document.querySelector('dialog[open] [data-do=close]').click()");p.wait_for_timeout(700)
 assert p.locator('.questEnd [data-do=next]').count() and not p.locator('.questEnd [data-do=first]').count()
 p.evaluate("act('leave')");p.wait_for_timeout(900);assert p.evaluate("sel===S.me.owned[0]"),'the borrowed hero stayed selected'
 assert not p.bad,p.bad;print('first hero OK');q=page(b);q.wait_for_timeout(1500)
 r=q.evaluate("""async()=>{await ClassDuelV3.mutate(m=>{m.stars=100;m.shop.weaponAppearances=['wapp_star_rune'];m.shop.battleFx=['bfx_eclipse'];m.shop.transactions=[{orderId:'a',itemId:'wapp_star_rune',currency:'stars',cost:90,status:'completed_sim',at:1}]});
  await ClassDuelV3.mutate(m=>{V3Shop.normalizeOrders(m);V3Shop.normalizeOrders(m)});const m=ClassDuelV3.me(),x=m.mail.filter(z=>z.kind==='fxRefund');return [x.length,x[0].rewards.stars,m.shop.weaponAppearances.length+m.shop.battleFx.length,(await V3Shop.executeOrder('b','bfx_eclipse')).ok]}""")
 print('refund',r);assert r==[1,190,0,False],r;print('PASS');b.close()
