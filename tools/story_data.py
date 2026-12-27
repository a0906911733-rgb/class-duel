"""Turns the approved script (/tmp/story.json from the review doc) into story-script.js"""
import json,re,subprocess
H,ST,DU=json.load(open('/tmp/story.json'))
meta=json.loads(subprocess.run(['node','-e',"global.window={};require('./v3-roster.js');require('./v3-heroes-data.js');console.log(JSON.stringify(window.V3_HEROES_DATA.filter(h=>window.V3_ACTIVE_HEROES.includes(h.id)).map(h=>[h.id,h.nameZh])))"],capture_output=True,text=True).stdout)
def hid(z):
    r=[i for i,n in meta if n==z] or [i for i,n in meta if n.startswith(z+'・')]
    assert len(r)==1,(z,r);return r[0]
names,heroes={},{}
for k,ls in H:
    z,n=k.split('・');i=hid(z);names[i]=n
    ls=[re.sub(r'^\d\. ','',l) for l in ls];assert len(ls)==3,(k,ls)
    heroes[i]=[l.replace('（劇情鎖）','') for l in ls]+([1] if '（劇情鎖）' in ls[2] else [])
assert len(heroes)==50
by={v:k for k,v in names.items()}
extra={'裂隙行者':13,'新娘天絲的聲音':24,'旁白':None}
MOB={'藤蔓精':1,'森林史萊姆王':4,'冰晶蝠':6,'霜牙狼王':9,'哥布林':12,'熔岩巨像':14,'影蛛':17,'毒蛛女王':19,'赤焰古龍':24}
SHOW={'裂隙行者':'裂隙行者','新娘天絲的聲音':'新娘・天絲'}
def who(w):
    if w in MOB:return 'm%d'%MOB[w]
    if w in extra:return extra[w]
    return by[w]
line=lambda w,x:[who(w),x]+([SHOW.get(w,w)] if w in SHOW or w in MOB else [])
stages=[]
for k,(t,ls) in enumerate(ST):
    s={'t':re.sub(r'（.*?）$','',t).split(' ',1)[1],'b':[],'a':[]}
    for l in ls:
        m=re.match(r'(開打前|打贏後)，(.+?)：「(.*)」$',l);assert m,l
        s['b' if m[1]=='開打前' else 'a'].append(line(m[2],m[3]))
    assert s['b'] and s['a'];stages.append(s)
duels=[]
names[13]='' # his identity is a spoiler until chapter 50
for t,ls in DU:
    a,b=t.split('對 ');ids=lambda x:[hid(z) for z in re.findall(r'（(.+?)）',x)]
    duels.append({'a':ids(a),'b':ids(b),'l':[line(*re.match(r'(.+?)：「(.*)」$',l).groups()) for l in ls]})
open('story-script.js','w').write("'use strict';\n/* 定案劇本：由審核稿產生。who：數字＝角色 id，mN＝第 N 關魔物，null＝旁白。 */\nwindow.CDScript="+json.dumps({'names':names,'heroes':heroes,'stages':stages,'duels':duels},ensure_ascii=False,separators=(',',':'))+";\n")
print(len(stages),len(duels),names)
