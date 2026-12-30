from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import sys
root=Path.cwd()
out=Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in [(390,844),(1440,900)]:
  p=b.new_page(viewport=dict(width=width,height=height),has_touch=width==390,service_workers='block')
  def serve(r):
   u=urlparse(r.request.url)
   f=root/(u.path.strip('/') or 'index.html')
   if u.hostname=='localhost' and f.is_file() and root in f.resolve().parents:r.fulfill(path=f)
   else:r.abort()
  p.route('**/*',serve)
  p.set_default_timeout(18000)
  p.on('pageerror',lambda e:print('error',e))
  dialogs=[];accept=[False]
  p.on('dialog',lambda d:(dialogs.append(d.message),d.accept() if accept[0] else d.dismiss()))
  e=p.evaluate
  def click(s):
   l=p.locator(s).first
   l.tap() if width==390 else l.click()
   p.wait_for_timeout(250)
  def shot(s):p.screenshot(path=out/f'{width}-{s}.png')
  p.goto('http://localhost/?shop=preview')
  p.wait_for_timeout(500)
  e('window.M=()=>ClassDuelV3.me();V3Shop.open("records")')
  state='()=>[M().shop.parentalLock,M().shop.firstTopupClaimed,M().v3Weapons.map(w=>w.weaponId),M().stars,M().coins,M().shop.transactions.length]'
  print(width,e(state))
  click('[data-v3shop-parental]')
  print('lock',e(state));shot('lock')
  click('[data-v3shop-tab=featured]')
  click('[data-v3shop-firsttopup]')
  print('claim locked',e(state));shot('claim')
  assert e(state)==[True,False,[],250,10,0]
  p.reload()
  p.wait_for_timeout(400)
  e('window.M=()=>ClassDuelV3.me();V3Shop.open("records")')
  print('reload',e(state))
  assert p.locator('[data-v3shop-parental]').is_checked()
  click('[data-v3shop-parental]')
  click('[data-v3shop-tab=featured]')
  click('[data-v3shop-firsttopup]')
  print('reward',e(state))
  shot('reward')
  assert e(state)==[False,True,['w78'],550,2010,1]
  assert e('M().owned.includes(78)&&M().shop.transactions[0].simulated')
  assert not p.locator('[data-v3shop-firsttopup]').count()
  e('V3Settings.open("other")')
  shot('settings')
  click('[data-v3act=resetSave]')
  print('cancel',dialogs,e(state))
  assert dialogs and e(state)[1]
  print('equip',e('V3Weapons.equipWeapon(78,M().v3Weapons[0].uid)'))
  assert e('M().v3Heroes[78].weaponUid===M().v3Weapons[0].uid')
  e('V3Weapons.unequipWeapon(78)')
  assert e('!M().v3Heroes[78].weaponUid')
  print('free',e('V3Gacha.executePull("daily_free",1).then(x=>x.ok)'))
  print('battle',e('LocalEngine.dispatch({op:"start",mode:"bot",cl:0}).then(x=>x.room.phase)'))
  accept[0]=True
  e('V3Settings.open("other")')
  click('[data-v3act=resetSave]')
  print('confirmed',e(state))
  assert not e(state)[1]
  p.close()
