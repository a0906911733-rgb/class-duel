"""Damaged saves, interrupted battles, two tabs."""
import json,time
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1]
def page(b,**k):
  c=b.new_context(viewport=dict(width=390,height=844),has_touch=True,device_scale_factor=2,locale='zh-TW',**k);p=c.new_page();p.err=[];p.req=[]
  p.on('pageerror',lambda x:p.err.append('PE '+str(x)[:160]));p.on('console',lambda m:p.err.append('CE '+m.text[:160]) if m.type=='error' else None)
  p.net=True
  def route(r):
    u=urlparse(r.request.url);f=R/(u.path.strip('/') or 'index.html')
    if not p.net:r.abort();return
    if f.is_file():p.req.append((u.path,f.stat().st_size));r.fulfill(path=f)
    else:p.req.append((r.request.url[:100],-1));r.abort()
  c.route('**/*',route);p.set_default_timeout(15000);return c,p
ALIVE="(()=>{const h=document.querySelector('#v3Home');return {home:!!h&&h.getBoundingClientRect().height>0,stars:(typeof S!=='undefined'?S:null)?.me?.stars,coins:(typeof S!=='undefined'?S:null)?.me?.coins,own:(typeof S!=='undefined'?S:null)?.me?.owned?.length}})()"
V="(()=>({stars:S.me.stars,own:S.me.owned.length,cur:S.me.stamina.cur,toast:document.querySelector('.toast.show,#toast.show')?.textContent||[...document.querySelectorAll('.show')].map(e=>e.textContent.slice(0,40)).join('|')}))()"
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/google-chrome');me=lambda **k:json.dumps({'me':{'version':2,'rev':9,'stars':777,'coins':5,'owned':[0,67],'v3Team':[0],'starter':True,'guidedOnboardingV1Done':True,'story':{'prologueWatched':True},**k},'history':[]})
  def go(n,ls):
    c,p=page(b);c.add_init_script("if(!localStorage.seeded){localStorage.seeded=1;for(const [k,v] of Object.entries(%s))localStorage.setItem(k,v)}"%json.dumps(ls));p.goto('http://localhost/');p.wait_for_timeout(2300);print(n,p.evaluate(V),'broken kept:',p.evaluate("!!localStorage.class_duel_save_broken"),p.err[:2]);return c,p
  K='class_duel_save'
  go('broken+bak',{K:'{"me":{"sta',K+'_bak':me()})[0].close();go('broken no bak',{K:'{"me":{"sta'})[0].close();go('future v9',{K:me(version=9)})[0].close();go('NaN',{K:me(stars='abc')})[0].close();go('neg',{K:me(stars=-5)})[0].close()
  c,p=go('mid-fight',{K:me()});p.evaluate("act('start',{mode:'quest',quest:0,cl:0})");p.wait_for_timeout(300);a=p.evaluate("S.me.stamina.cur");p.reload();p.wait_for_timeout(2300);print('  in fight',a,'after reload',p.evaluate(V));p.reload();p.wait_for_timeout(1500);print('  second reload',p.evaluate("S.me.stamina.cur"));p.evaluate("(async()=>{await act('start',{mode:'quest',quest:0,cl:0});await act('leave')})()");p.wait_for_timeout(300);x=p.evaluate("S.me.stamina.cur");p.reload();p.wait_for_timeout(1200);print('  leave then reload (no refund)',x,p.evaluate("S.me.stamina.cur"));c.close()
  c,p=go('two tabs',{K:me()});q=c.new_page();q.goto('http://localhost/');q.wait_for_timeout(1500);q.evaluate("ClassDuelV3.mutate(m=>{m.stars+=1000})");p.wait_for_timeout(500);print('  old tab locked',p.evaluate("document.querySelector('#cdStale')?.open"));p.evaluate("ClassDuelV3.mutate(m=>{m.coins+=1})");p.screenshot(path='/tmp/au/stale.png');p.click('#cdStale button');p.wait_for_timeout(1800);print('  after continue',p.evaluate("S.me.stars"),'other tab locked',q.evaluate("!!document.querySelector('#cdStale')?.open"));c.close()
  c,p=page(b);c.add_init_script("Storage.prototype.setItem=function(){throw new DOMException('Q','QuotaExceededError')}");p.goto('http://localhost/');p.wait_for_timeout(2600);p.evaluate("document.querySelector('#opening')?.click()");print('full disk',p.evaluate("document.body.innerText.includes('無法存檔')"));c.close()
  c,p=page(b);p.goto('http://localhost/');p.wait_for_timeout(5000);print('FIRST LOAD MB',round(sum(max(s,0) for _,s in p.req)/1e6,2),len(p.req),sorted(p.req,key=lambda x:-x[1])[:8]);b.close()
