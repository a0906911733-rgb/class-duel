# Repeatable battle simulation. python3 tests/sim-v4.py [--n 20] [--mode classic,v4] [--stages 0-29] [--policy smart|plain] [--gap 0] [--csv file] [--chrome path] [--root folder]
# Every battle has its own seed, so any row of the CSV can be played again. These are bots, not people: compare modes, do not read the win rate as a player's.
import argparse,csv,json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
a=argparse.ArgumentParser();a.add_argument('--n',type=int,default=20);a.add_argument('--mode',default='classic,v4');a.add_argument('--stages',default='0-29');a.add_argument('--policy',default='smart');a.add_argument('--gap',type=int,default=0);a.add_argument('--csv');a.add_argument('--chrome',default='/usr/bin/google-chrome');a.add_argument('--root');a.add_argument('--seed',type=int,default=1);a.add_argument('--by',default='stage');a.add_argument('--set',default='',help='try numbers without editing the game, e.g. "MoonConfig.element=1.3"');A=a.parse_args()
R=Path(A.root) if A.root else Path(__file__).resolve().parent.parent
JS="""async([mode,q,n,policy,gap,seed0])=>{const T=Tactics,me=()=>LocalEngine.v3Store().me,D=b=>LocalEngine.dispatch(b,[]),old=Math.random,rows=[],pool=V3_ACTIVE_HEROES;
 if(window.MoonConfig)MoonConfig.mode=mode;const st=Duel.stages[q],m=me();m.owned=[...Array(100).keys()].filter(i=>Duel.C[i]);m.journey.open=29;m.guidedOnboardingV1Done=true;m.mastery={};m.relics&&(m.relics.equip={});
 for(let k=0;k<n;k++){const cl=pool[(k*7+q*3)%pool.length],seed=seed0+q*1e5+k;let s=seed>>>0;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
  m.stamina.cur=60;m.xp={};m.v3Heroes={};V3Heroes.ensureProg(m,cl).lv=Math.max(1,st.lv+gap);
  let r=await D({op:'start',mode:'quest',quest:q,cl}),g,guard=0,chains={},broke=0,reacts=0;if(!r.room){rows.push([seed,cl,'error',r.error]);continue}
  while((r.room.phase==='play')&&guard++<500){g=r.room.game;const u=g.p[0],e=g.enemy;let pick=null,best=0;
   for(let i=0;i<u.h.length;i++){const key=u.h[i],f=T.view(u,key);if(u.frozen===i||Duel.cardCost(Duel.K[key])>u.energy)continue;let v;
    if(policy==='plain')v=1+Math.random();else{const el=T.cardEl(u.cl,key),rx=T.reacts(e,el),film=g.next?.film&&!g.next.broke&&e.ar>0;
     v=f.d?f.d*(f.hits||1)*(T.moonHas(g,el)?1.5:1)+(rx?(g.next?.big&&!g.next.broke?14:5):0)+(film?3:0)+1:(f.ar&&g.next?.damage>u.ar?Math.min(f.ar,g.next.damage-u.ar)+(g.next.big?4:0):0)+(f.heal?Math.min(f.heal,u.max-u.hp)*.9:0)+(f.bo||0)*.9+(f.draw||0)*1.5+(f.dg?(g.next?.damage||0)*.8:0)+(f.ps||f.wk?2:0)+(f.purify?u.h.filter(x=>x==='curse').length*3:0)+(f.curse?2.5:0);v/=Math.max(.6,Duel.cardCost(Duel.K[key]))}
    if(v>best){best=v;pick=i}}
   const V=[];r=await LocalEngine.dispatch(pick!=null&&best>.35?{op:'play',index:pick,part:e.parts&&e.parts[0]<=0?1:0}:{op:'endTurn'},V);
   for(const ev of V)for(const x of ev.notes||[]){if(x[2]==='chain')chains[x[3]]=(chains[x[3]]||0)+1;if(x[2]==='break')broke++;}}
  g=r.room.game;reacts=g.reactions||0;rows.push([seed,cl,g.won?1:0,g.t,Math.round(g.p[0].hp/g.p[0].max*100),reacts,broke,JSON.stringify(chains),g.won?'':(g.t>=12?'timeout-rage':g.lastBig?'big-hit':'worn-down')]);await D({op:'leave'})}
 Math.random=old;return rows}"""
lo,_,hi=A.stages.partition('-');stages=range(int(lo),int(hi or lo)+1);out=[]
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=A.chrome);c=b.new_context();p=c.new_page()
  def route(r):
    f=R/(urlparse(r.request.url).path.strip('/') or 'index.html');r.fulfill(path=f) if f.is_file() else r.abort()
  c.route('**/*',route);p.goto('http://localhost/');p.wait_for_timeout(1800);p.evaluate("PlatformSDK.storage.set=()=>true");p.set_default_timeout(600000)
  if A.set:p.evaluate(A.set)
  for mode in A.mode.split(','):
    tot=[0,0]
    for q in stages:
      rows=p.evaluate(JS,[mode,q,A.n,A.policy,A.gap,A.seed]);out+= [[mode,q]+r for r in rows];ok=[r for r in rows if r[2]!='error'];w=sum(r[2] for r in ok);tot[0]+=w;tot[1]+=len(ok);ch={}
      for r in ok:
        for k,v in json.loads(r[7]).items():ch[k]=ch.get(k,0)+1
      if A.by=='stage':print(mode,f'{q//5+1}-{q%5+1}',f'win {100*w//max(1,len(ok))}%',f'turns {sum(r[3] for r in ok)/max(1,len(ok)):.1f}',f'hp {sum(r[4] for r in ok if r[2])//max(1,w)}%',f'reactions {sum(r[5] for r in ok)/max(1,len(ok)):.1f}',f'broken {sum(r[6] for r in ok)/max(1,len(ok)):.1f}',{k:f'{100*v//len(ok)}%' for k,v in ch.items()})
    H={}
    for r in out:
      if r[0]==mode and r[4]!='error':h=H.setdefault(r[3],[0,0,0]);h[0]+=1;h[1]+=r[4];h[2]+=r[9]!='{}'
    print('  heroes that never saw a chain:',[k for k,h in H.items() if not h[2]],'| battles with a chain',f'{100*sum(h[2] for h in H.values())//sum(h[0] for h in H.values())}%','| hero win range',min(100*h[1]//h[0] for h in H.values()),max(100*h[1]//h[0] for h in H.values()))
    print('TOTAL',mode,A.policy,f'{tot[0]}/{tot[1]} = {100*tot[0]/tot[1]:.1f}%')
  b.close()
if A.csv:
  with open(A.csv,'w',newline='') as f:
    w=csv.writer(f);w.writerow('mode stage seed hero won turns hp_left_pct reactions broken chains loss'.split());w.writerows(out)
