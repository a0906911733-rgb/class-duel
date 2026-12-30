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
    e('V3Shop.open("featured")')
    p.locator('[data-v3shop-buy=battle_pass]').first.scroll_into_view_if_needed()
    shot('5-prices')
    for product in ['monthly_card','battle_pass']:
        tap('[data-v3shop-buy='+product+']')
        shot('5-'+product)
        tap('[data-v3shop-confirm]')
        if product=='monthly_card':
            assert e('''()=>{const m=ClassDuelV3.me();return [m.currencies.paidDiamonds,
              m.shop.monthlyCard.daysLeft,!!m.shop.battlePass?.active,m.shop.transactions[0].cost]}''')==[300,30,False,4.99]
            assert e('V3Shop.claimMonthlyDaily()')
            assert not e('V3Shop.claimMonthlyDaily()')
            print('Monthly 4.99, 300 immediately, 30 days, one daily claim, duplicate rejected')
    assert e('V3Shop.claimBattlePassTier(1)')
    assert not e('V3Shop.claimBattlePassTier(5)')
    assert not e('V3Shop.executeOrder("duplicate-pass","battle_pass").then(r=>r.ok)')
    e('ClassDuelV3.mutate(m=>{m.xp[0]=360;m.shop.spendingLimit=15})')
    for i in range(2,6):
        assert e('i=>V3Shop.claimBattlePassTier(i)',i)
    for i in range(1,6):
        assert not e('i=>V3Shop.claimBattlePassTier(i)',i)
    assert e('V3Shop.executeOrder("limit","first_topup_099").then(r=>r.reason)')=='spending_limit'
    check="""()=>{const m=ClassDuelV3.me(),s=m.shop,c=m.currencies;return [m.stars,m.coins,c.paidDiamonds,
      c.heroTickets,c.weaponTickets,m.materials.weaponOre,m.materials.weaponCore,s.monthlyCard.daysLeft,
      s.battlePass.claimedTiers,Object.values(s.monthlySpentUsd),s.transactions.map(t=>t.cost)]}"""
    state=e(check)
    print('BP daily+tiers and limit',state)
    assert state==[670,3510,300,10,10,20,16,29,[1,2,3,4,5],[14.98],[9.99,4.99]]
    reload()
    assert not e('V3Shop.claimMonthlyDaily()') and not e('V3Shop.claimBattlePassTier(5)')
    assert state==e(check)
    e('V3Shop.open("records")')
    shot('5-orders')
    p.close()
    fresh()
    e("""ClassDuelV3.mutate(m=>{
      m.owned=[78,10]; const w=V3Weapons.makeInstance('w78');m.v3Weapons.push(w);
      Object.assign(V3Heroes.ensureProg(m,78),{star:5,shards:33,weaponUid:w.uid});
      m.shop.firstTopupClaimed=true;
      m.shop.transactions=[{itemId:'first_topup_099',orderId:'old',priceUsd:.99,name:{en:'old'},
          at:new Date(2023,1,15).getTime(),simulated:true}];
    })""")
    legacy="""()=>{const m=ClassDuelV3.me(),h=m.v3Heroes[78];return [h.star,h.shards,h.weaponUid===m.v3Weapons[0].uid,
      m.shop.monthlySpentUsd,m.shop.transactions[0].status,m.v3Weapons.length]}"""
    for _ in range(2):
        reload()
        print('legacy receipt',e(legacy))
        assert e(legacy)==[5,33,True,{'2023-02':.99},'completed_sim',1]
    e('V3Weapons.openWeaponsModal(78)')
    assert e('ClassDuelV3.me().v3Weapons.map(w=>w.weaponId).sort()')==['w0','w1','w2','w4','w78']
    assert e('V3Shop.requestRefund("old")')
    assert not e('V3Shop.requestRefund("old")')
    reload()
    assert e(legacy)==[5,33,True,{'2023-02':0},'refunded_sim',5]
    print('legacy refund original month once, starter +4, star and equipped uid preserved')
    p.close()
    fresh()
    counts=e("""()=>{
      const H=V3Heroes,W=V3Weapons,m=structuredClone(ClassDuelV3.me());
      m.owned=H.DATA.map(h=>h.id); m.v3Weapons=W.DATA.map(w=>W.makeInstance(w.id));
      let count=0;
      for(const inst of m.v3Weapons){
        const id=W.getById(inst.weaponId).ownerHeroId, prog=H.ensureProg(m,id);
        for(const uid of [inst.uid,null]){
          const diff=W.previewEquipDiff(id,inst.uid,m);
          prog.weaponUid=uid;
          const actual={...H.calcHeroStats(id,m),...(({hp,atk})=>({hp,atk}))(H.battleStats(id,m))},combat=H.getCombatBonus(id,m);
          if(JSON.stringify(actual)!==JSON.stringify(diff.after)||JSON.stringify(combat)!==JSON.stringify(diff.combatAfter))
            throw Error('mismatch '+id+' '+uid);
          count++;
        }
      }
      return [count, W.DATA.length];
    }""")
    print('weapon owner equip + remove',counts)
    # Every active signature weapon is equipped and removed once (2 checks each).
    assert counts[0]==2*counts[1] and counts[1]>0
    e('''ClassDuelV3.mutate(m=>{
      const w=V3Weapons.DATA.find(w=>w.exclusivePassive.kind==='healBoost');
      m.owned=[w.ownerHeroId];m.v3Weapons=[V3Weapons.makeInstance(w.id)];
      V3Heroes.ensureProg(m,w.ownerHeroId);
    })''')
    e('V3Weapons.openWeaponsModal(ClassDuelV3.me().owned[0])')
    tap('[data-v3w="'+e('ClassDuelV3.me().v3Weapons[0].uid')+'"]')
    p.locator('.v3DiffRow').first.scroll_into_view_if_needed()
    assert '戰鬥尚未套用' in p.locator('.v3DiffRow').first.inner_text()
    shot('7-heal')
    p.close()
    fresh()
    result=e("""()=>{
      const g=V3Gacha;
      return g.BANNERS.map(({id})=>{
        const counts={R:0,SR:0,SSR:0,UR:0,LR:0};
        for(let i=0;i<10000;i++){
          let r=[(i+.5)/10000,.5];
          counts[g._rollOne(id,{pity:{}},()=>r.shift()).rarity]++;
        }
        const limits=[{sr:9},{ssr:69},{ur:149}].map(p=>g._rollOne(id,{pity:{[id]:p}},()=>0).rarity);
        if(id==='newbie')limits.push(g._rollOne(id,{pity:{},newbiePulls:9},()=>0).rarity);
        return [id,Object.values(counts),limits];
      });
    }""")
    print('10000 fresh pity quantiles + minimum tiers',result)
    assert len(result)==5
    for name,counts,limits in result:
        assert counts==[7000,2400,500,80,20]
        assert limits==['SR','SSR','UR']+(['SSR'] if name=='newbie' else [])
    e('ClassDuelV3.mutate(m=>{m.gacha.pity.limited.ur=149})')
    e("V3Gacha.open('limited')")
    tap('[data-v3gsub=rates]')
    shot('4-pity')
    e('ClassDuelV3.mutate(m=>{m.stars=2000})')
    legacy=e("""async()=>{
      const old=Math.random, rows=[];
      try {
        for(const [pool,rates] of DuelMeta.rates.entries()){
          let cursor=0;
          for(const [tier,weight] of rates.entries()){
            if(!weight)continue;
            const r=(cursor+weight/2)/10000;cursor+=weight;
            Math.random=()=>r;
            const res=await LocalEngine.dispatch({op:'pull',pool,count:1});
            rows.push([pool,tier,weight,res.out[0].tier]);
          }
        }
      } finally {Math.random=old}
      return rows;
    }""")
    print('legacy nonzero tier midpoints',legacy)
    assert len(legacy)==12 and all(t==actual for pool,t,w,actual in legacy)
    assert not errors,errors
    browser.close()
server.shutdown()
print('PASS')
