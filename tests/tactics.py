"""Tactics + wager rules: the shown intent is what lands, and relics never vanish or duplicate."""
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
CHROME=sys.argv[1] if len(sys.argv)>1 else '/usr/bin/chromium'
JS='''async()=>{
 const D=(b,v)=>LocalEngine.dispatch(b,v),out={intents:0,win:0,lose:0,draw:0,reacts:0};
 const me=()=>LocalEngine.v3Store().me;me().starter=me().guidedOnboardingV1Done=true;me().owned=[...V3_ACTIVE_HEROES];
 const step=async R=>{const g=R.room.game,u=g.p[0];const i=u.h.findIndex((k,j)=>j!==u.frozen&&Duel.cardCost(Duel.K[k])<=u.energy);
  if(i>=0)return D({op:'play',index:i});
  const v=[],shown=g.next.damage,foe=structuredClone(g.enemy);R=await D({op:'endTurn'},v);const a=g.rv&&!g.next.card?null:v.find(x=>x.intent); // wagers: once the rival is done, the next card belongs to a new round
  if(a){const h=a.impacts[0];if(h&&!h.dodge&&u.pet!==6){out.intents++;const got=(h.amount||0)+(h.block||0),full=h.hp>0?shown+(a.intent.pack||0):null;
   if(full!=null&&got!==full)throw Error('intent '+full+' landed '+got+' stage '+R.room.quest)}}
  return R};
 for(let q=0;q<25;q++)for(let r=0;r<6;r++){me().stamina={cur:60,max:60,updatedAt:Date.now()};let R=await D({op:'start',mode:'quest',quest:q,cl:me().owned[(q*7+r*11)%50]}),n=0;
  while(R.room.phase==='play'&&n++<400)R=await step(R);if(R.room.phase!=='over')throw Error('stuck '+q);out.reacts+=R.room.game.reactions||0;await D({op:'leave'})}
 for(let r=0;r<60;r++){await D({op:'wagerBoard'});const x=me().relics;x.plays=0;x.losses=0;x.pending=null;x.equip={};
  x.bag=['ring','badge','mask','crown'].map((id,i)=>({u:'t'+i,id}));x.board=[];await D({op:'wagerBoard'});
  const o=x.board[0],m=x.bag.find(b=>{const k=Tactics.relicOf(b.id).v/Tactics.relicOf(o.relic).v;return k>=.8&&k<=1.25}),bad=x.bag.find(b=>b!==m&&Math.abs(Tactics.relicOf(b.id).v/Tactics.relicOf(o.relic).v-1)>.3);
  if(!(await D({op:'wagerStart',opp:o.id,cl:0,stake:bad.u})).error)throw Error('unfair stake accepted');
  let R=await D({op:'wagerStart',opp:o.id,cl:me().owned[r%50],stake:m.u}),n=0;if(R.error)throw Error(R.error);
  if(r%5===0)R=await D({op:'giveup'});else while(R.room.phase==='play'&&n++<400)R=await step(R);
  const k=R.room.reward.wager,b=me().relics.bag;out[k]++;const rw=R.room.reward,rl=me().relics,want={win:5,lose:3,draw:4}[k]+(rw.rankUp?1:0);
  if(rw.rankUp&&!b.some(z=>z.id===rw.rankRelic))throw Error('rank relic');
  if(k==='lose'&&(rl.board[0].relic!==m.id||!rl.board[0].grudge||rl.streak))throw Error('revenge seat');
  if(k==='win'&&!(rl.streak>0&&rw.pts>=20))throw Error('streak');
  if(rl.pts<[0,60,160,300,480,700][rl.best])throw Error('rank lost');
  if(b.length!==want||b.some(z=>z.u===m.u)!==(k!=='lose')||me().relics.pending)throw Error('settlement '+k+' '+b.length);
  await D({op:'leave'})}
 return out}'''
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=CHROME);p=b.new_page(service_workers='block');errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
  def route(r):
    f=root/(urlparse(r.request.url).path.strip('/') or 'index.html')
    r.fulfill(path=f) if f.is_file() else r.abort()
  p.route('**/*',route);p.goto('http://localhost/');p.wait_for_timeout(500)
  o=p.evaluate(JS);print(o);assert o['intents']>300 and o['win'] and o['lose'] and o['reacts'] and not errs,errs
  b.close();print('PASS')
