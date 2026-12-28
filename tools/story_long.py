"""Puts tools/stages25.txt into story-script.js. Line: [who, text, shownName?, 'card'?]; stage.c is the clue it leaves behind."""
import json,re
p='story-script.js';s=open(p).read();d=json.loads(s[s.index('window.CDScript=')+16:s.rindex(';')])
by={v:int(k) for k,v in d['names'].items() if v}
MOB={'藤蔓精':1,'森林史萊姆王':4,'冰晶蝠':6,'霜牙狼王':9,'哥布林':12,'熔岩巨像':14,'影蛛':17,'毒蛛女王':19,'龍之守衛':23,'赤焰古龍':24}
old=json.dumps(d['stages'],ensure_ascii=False);st=[];part=None
for n,l in enumerate(open('tools/stages25.txt').read().split('\n'),1):
    if not l:continue
    if l[0]=='#':st.append({'t':l[2:],'b':[],'a':[],'c':''});continue
    if l in 'ab':part=l;continue
    if l[0]=='=':st[-1]['c']=l[1:];continue
    w,x=l.split('|',1);assert len(x)<=46,(n,len(x),x)
    if w[0]=='*':r=[by[w[1:]],x,None,'card']
    elif w[0]=='@':r=['m%d'%MOB[w[1:]],x,w[1:]]
    else:r={'旁':[None,x],'裂隙':[13,x,'裂隙行者'],'新娘':[24,x,'新娘・天絲']}.get(w) or [by[w],x]
    st[-1][part].append(r)
assert len(st)==25 and all(q['c'] and q['b'] and q['a'] for q in st)
for q,g in zip(st,open('tools/goals.txt').read().split('\n')):q['g']=g
for a,b in zip(d['stages'],st):assert a['t']==b['t'],(a['t'],b['t'])
d['stages']=st
O=[[None,'這是一個找人的故事。'],[None,'要找的人叫裴立熙，是飯店老闆的小兒子。'],[None,'那天晚上，他要結婚。'],
 [by['南宮天絲'],'新娘。這是兩家人安排的婚事，她其實不想嫁。',None,'card'],[by['莫法詩'],'新郎的前女友。三年前收到分手信，到現在還放不下。',None,'card'],
 [None,'凌晨四點，月亮忽然碎了。'],[None,'同一時間，新郎不見了。大家都說，他逃婚了。'],[None,'真的是這樣嗎？'],
 [None,'你在森林裡醒來，什麼都不記得。'],[by['竇仕'],'外送員。那晚他也在飯店，現在是他撿到了你。',None,'card'],
 [by['竇仕'],'月亮碎成五大片，每一片都錄下了那晚的一段畫面。'],[by['竇仕'],'我們把五片找齊，就知道新郎去哪裡了。'],[None,'找到五片月亮，找到新郎。這就是你要做的事。']]
d['opening']=O
# who is who, shown in the case file. The third item is the stage (0-24) after which it is known.
d['cast']=json.load(open('tools/cast.json'))
open(p,'w').write(s[:s.index('window.CDScript=')+16]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n')
print('lines',sum(len(q['a'])+len(q['b']) for q in st),'chars',sum(len(l[1]) for q in st for k in 'ab' for l in q[k]))
