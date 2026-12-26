"""Run from a game's root. All writes go to isolated browser profiles or the output folder."""
from pathlib import Path
import sys, csv, json, os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

class Serve(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

out=Path(sys.argv[1]).resolve()
out.mkdir(parents=True,exist_ok=True)
baseline='--baseline' in sys.argv
server=ThreadingHTTPServer(('127.0.0.1',0),Serve)
Thread(target=server.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    def fresh():
        global p,e,wait
        p=browser.new_page(viewport={'width':390,'height':844},locale='zh-TW',has_touch=True,service_workers='block')
        p.on('pageerror',lambda error: errors.append(str(error)))
        p.set_default_timeout(15000)
        e=p.evaluate
        wait=p.wait_for_timeout
        p.goto('http://127.0.0.1:'+str(server.server_port))
        e('V3I18n.setLang("zh-Hant")')
        e('ClassDuelV3.mutate(m=>{m.story.prologueWatched=true;m.guidedOnboardingV1Done=true})')
        reload()
    def reload():
        p.reload()
        wait(400)
        e('document.querySelector("#opening")?.click()')
        wait(250)
    def shot(n):
        wait(240)
        p.screenshot(path=out/(n+'.jpg'),quality=90)
    def tap(s):
        p.locator(s).first.tap()
        wait(250)
    fresh()
    rows=e("""async()=>{
      const H=V3Heroes, list=H.DATA.filter(h=>h.rarity==='SR'), rows=[];
      const run=(op,args={})=>LocalEngine.dispatch({op,...args});
      const rng=Math.random;
      try {
       for (const [i,h] of list.entries()){
        await run('resetSave');
        Math.random=()=> (i+.5)/list.length;
        const id=(await run('first')).out[0].cl;
        if(id!==h.id)throw Error('first mismatch');
        let seed=9817+i;
        Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        const stats=()=>H.calcHeroStats(id,ClassDuelV3.me());
        const a=stats();
        let {room:r}=await run('start',{mode:'quest',quest:0,cl:id});
        let steps=0;
        while(r.phase==='play' && ++steps<=100){
          const u=r.game.p[0];
          const options=u.h.map((k,j)=>({j,f:K[k]})).filter(({j,f})=>u.frozen!==j && Duel.cardCost(f)<=u.energy);
          const score=f=>((f.d||0)*(f.hits||1)*10+(f.bo||0)*3+(f.ar||0)+(f.heal||0))/(Duel.cardCost(f)||0.5);
          options.sort((a,b)=>score(b.f)-score(a.f));
          r=(await (options.length?run('play',{index:options[0].j}):run('endTurn'))).room;
        }
        const b=stats();
        LocalEngine.reload();
        const c=stats();
        rows.push([id,h.nameZh,!!r.game.won,r.game.t,a.lv,b.lv,a.star,b.star,c.star,a.power,b.power,c.power]);
       }
      }finally{ Math.random=rng }
      return rows
    }""")
    with (out/'SR.csv').open('w',encoding='utf-8-sig') as f:
        w=csv.writer(f);w.writerow('id 名稱 通關 回合 等級前 等級後 星級前 星級後 重讀星級 戰力前 戰力後 重讀戰力'.split());w.writerows(rows)
    print('SR',len(rows),'won',sum(r[2] for r in rows),'levelled',sum(r[5]>r[4] for r in rows),'star drops',sum(r[7]<r[6] for r in rows),flush=True)
    if not baseline:
        sr=e("V3Heroes.DATA.filter(h=>h.rarity==='SR').length")
        assert len(rows)==sr and sr>0 and all(r[2] and r[5]>r[4] and r[6]==r[7]==r[8]==2 and r[9]<=r[10]==r[11] for r in rows)
    e('LocalEngine.dispatch({op:"leave"})')
    e('ClassDuelV3.mutate(m=>{m.story.prologueWatched=true;m.guidedOnboardingV1Done=true})')
    reload()
    e('V3Heroes.openHeroDetail('+str(rows[-1][0])+')')
    shot('1-level')
    p.close()
    states=[]
    snap="""()=>{const m=ClassDuelV3.me(),s=m.shop;return {
      bag:m.v3Weapons.map(w=>w.weaponId).sort(),ore:m.materials.weaponOre,core:m.materials.weaponCore,
      owned:m.owned,stars:m.stars,coins:m.coins,spent:Object.values(s.monthlySpentUsd),orders:s.transactions.length
    }}"""
    for first in [True,False]:
        fresh()
        if not first:
            e('V3Weapons.openWeaponsModal()')
            e('document.querySelector("dialog[open]").close()')
        e('V3Shop.open("featured")')
        if first: shot('5-products')
        tap('[data-v3shop-firsttopup]')
        assert not p.locator('[data-v3shop-firsttopup]').count()
        e('V3Shop.open("records")')
        if first: shot('3-record')
        print('order',e('ClassDuelV3.me().shop.transactions[0]'))
        e('V3Shop.close()')
        e('V3Weapons.openWeaponsModal(78)')
        shot('2-'+('topup-first' if first else 'inventory-first'))
        uid=e('ClassDuelV3.me().v3Weapons.find(w=>w.weaponId==="w78").uid')
        tap('[data-v3w="'+uid+'"]')
        p.locator('.v3DiffRow').first.scroll_into_view_if_needed()
        shot('7-'+str(first))
        print('diff',p.locator('.v3DiffRow').first.inner_text())
        state=e(snap)
        print('firstTopup',first,state,flush=True)
        states.append(state)
        e('V3Weapons.openWeaponsModal(78)')
        reload()
        assert state==e(snap)
        if not baseline:
            assert state==dict(bag=['w0','w1','w2','w4','w78'],ore=45,core=12,owned=[78],stars=550,coins=2010,spent=[.99],orders=1)
            assert not e("V3Shop.executeOrder('repeat','first_topup_099').then(x=>x.ok)")
            assert state==e(snap)
            e('V3Shop.open("records")')
            tap('[data-v3shop-refund]')
            shot('3-refunded')
            assert e(snap)['spent']==[0]
            assert not e('V3Shop.requestRefund(ClassDuelV3.me().shop.transactions[0].orderId)')
            reload()
            assert e(snap)['spent']==[0] and e('ClassDuelV3.me().shop.firstTopupClaimed')
        p.close()
    if not baseline: assert states[0]==states[1]
    fresh()
    e('V3Settings.open("other")')
    tap('[data-v3act=version]')
    shot('8-version')
    print('version',e('[ClassDuelV3.VERSION,ClassDuelV3.BUILD_ID]'))
    e("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    for bid in ['standard','limited','weapon','newbie','daily_free']:
        e("id=>V3Gacha.open(id)",bid)
        tap('[data-v3gsub=rates]')
        p.locator('.v3RateTier').first.scroll_into_view_if_needed()
        shot('4-'+bid)
        result=e("""bid=>{
          const g=V3Gacha, b=g.BANNERS.find(b=>b.id===bid);
          const data=b.kind==='hero'?V3Heroes.DATA:V3Weapons.DATA;
          const rows=[],fail=[];
          const chips=[...document.querySelectorAll('.v3RateTier')].reverse();
          let cursor=0;
          for(const [i,[tier,base]] of Object.entries(g.BASE_RATES).entries()){
            const list=data.filter(x=>x.rarity===tier), counts={};
            const actualTier=cursor+base/2;cursor+=base;
            // Midpoints cover both halves of the old featured/ordinary sampler.
            // Stratified sampling is exact only when n splits evenly across the tier (and its featured split): use a multiple of the tier size.
            const n=2*list.length*Math.max(1,b.featuredIds.length)*Math.max(1,list.length-1)*30;
            for(let k=0;k<n;k++){
              const r=[actualTier,(k+.5)/n,((k%(n/2))+.5)/(n/2)];
              const item=g._rollOne(bid,{pity:{},newbiePulls:0},()=>r.shift()).item;
              counts[item.id]=(counts[item.id]||0)+1;
            }
            const shown=[...chips[i].querySelectorAll('.v3RateChip small')].map(s=>parseFloat(s.textContent));
            const featured=list.filter(x=>b.rateUpShare&&b.featuredIds.includes(x.id));
            for(const [j,x] of list.entries()){
              const expected=100*base*(featured.length && featured.length<list.length?
                (featured.includes(x)?b.rateUpShare/featured.length:(1-b.rateUpShare)/(list.length-featured.length)):1/list.length);
              const actual=100*base*(counts[x.id]||0)/n;
              const row=[bid,tier,x.id,expected,shown[j],actual];
              if(Math.abs(expected-shown[j])>.000051 || Math.abs(expected-actual)>.000051)fail.push(row);
              rows.push(row);
            }
          }
          return {rows,fail}
        }""",bid)
        with (out/(bid+'.csv')).open('w') as file:
            writer=csv.writer(file);writer.writerow(['pool','rarity','id','expected_pct','shown_pct','sampled_pct']);writer.writerows(result['rows'])
        print(bid,len(result['fail']),'mismatches',result['fail'][:1],flush=True)
        if not baseline: assert len(result['rows'])>0 and not result['fail']
    assert not errors, errors
    browser.close()
    print('DONE')
