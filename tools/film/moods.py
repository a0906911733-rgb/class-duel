"""Six original loops, one per mood. suspense lives in sound.py; the rest are here. LEN gives each loop's length in seconds."""
import numpy as np
from functools import lru_cache
from sound import *
import sound as S
def pizz(f,d=.5):
    x=t(d);return (sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r,a,k in((1,1,9),(2,.55,13),(3,.3,18),(4,.16,24))))+lp(R.normal(size=x.size),2600)*np.exp(-x*110)*.25
def wood(f=900):
    x=t(.12);return np.sin(2*np.pi*f*x)*np.exp(-x*48)+.4*np.sin(2*np.pi*f*2.6*x)*np.exp(-x*80)
def snap():
    x=t(.14);return hp(lp(R.normal(size=x.size),4200),1100)*(np.exp(-x*70)+.5*np.exp(-np.abs(x-.018)*160))*.8
def bassoon(f,d=.3):
    x=t(d);y=lp(np.where((f*x*(1+.002*np.sin(2*np.pi*5*x)))%1<.32,1,-1.)-0,1100);return (y-y.mean())*np.minimum(1,x/.02)*np.minimum(1,(d-x)/.06)*.5
def box(f,d=2.6,wob=0):
    x=t(d);v=1+wob*np.sin(2*np.pi*.9*x);p=2*np.pi*f*np.cumsum(v)/SR;return np.sin(p)*np.exp(-x*2.2)+.35*np.sin(p*2.76)*np.exp(-x*7)+.15*np.sin(p*5.4)*np.exp(-x*14)
def pad(f,d,cut=900):
    x=t(d);y=sum((f*q*x+i*.21)%1*2-1 for i,q in enumerate((.994,1,1.006,2.003)))/4;return lp(y,cut)*np.minimum(1,x/.7)*np.minimum(1,(d-x)/.7)
def taiko(g=1):
    x=t(.9);return (np.tanh(2.4*np.sin(2*np.pi*(62*x+70*(1-np.exp(-x*34))/34))*np.exp(-x*5))+lp(R.normal(size=x.size),900)*np.exp(-x*26)*.6)*g
def brass(f,d):
    x=t(d);y=sum((f*q*x)%1*2-1 for q in(.998,1.003));e=np.minimum(1,x/.05)*np.minimum(1,(d-x)/.12);return (lp(y,500)+lp(y,1900)*np.minimum(1,x/.25)*.5)*e*.5
def stac(f):
    x=t(.17);y=sum((f*q*x)%1*2-1 for q in(.997,1.004));return lp(y,2300)*np.exp(-x*11)*np.minimum(1,x/.008)*.6
def loop(D,fn,wet=1.3,tail=2.2,peak=.72):
    from scipy.signal import fftconvolve
    m=Mix(D+9);fn(m);L=round(D*SR)
    def wrap(b):
        y=b[:L].copy();i=L
        while i<len(b):q=b[i:i+L];y[:len(q)]+=q;i+=L
        return y
    k=int(tail*SR);z=np.arange(k)/SR;ir=np.stack([lp(R.normal(size=k),4600)*np.exp(-z*6.5/tail) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
    w=wrap(m.w);w=np.concatenate([w,w]);w=np.stack([fftconvolve(w[:,c],ir[:,c])[L:2*L] for c in(0,1)],1);y=np.tanh((wrap(m.b)+w*wet)*1.05);return y*peak/np.abs(y).max()
def funny(m): # sneaky tiptoe: plucked bass, off-beat chords, a clumsy bassoon, wood blocks
    b=.48;ch=[(36,(60,63,67)),(36,(60,63,67)),(41,(60,65,68)),(43,(59,62,67))]*4
    mel=[(0,72),(.5,71),(1,72),(2,67),(3,63),(3.5,None),(4,72),(4.5,71),(5,72),(6,75),(7,72),(8,68),(8.5,67),(9,68),(10,65),(11,60),(12,62),(12.5,63),(13,62),(14,55),(15,67)]
    mel2=[(0,48),(1,51),(1.5,50),(2,48),(3,43),(4,48),(5,51),(5.5,54),(6,55),(8,56),(9,53),(9.5,52),(10,53),(11,48),(12,50),(12.5,49),(13,50),(14,47),(15,43)]
    for k,(r,c) in enumerate(ch):
        T=k*4*b
        m.add(pizz(mid(r)),T,.62,0,.2);m.add(pizz(mid(r+(7 if r!=43 else -5))),T+2*b,.55,0,.2)
        for q in(1,3):
            for n in c:m.add(pizz(mid(n),.3),T+q*b,.17,.35,.3)
        m.add(snap(),T+1*b,.3,-.4,.35);m.add(snap(),T+3*b,.3,-.4,.35);m.add(wood(880),T+3.5*b,.16,.5,.3)
        if k%4==3:[m.add(wood(700+i*120),T+(2.5+i*.25)*b,.22,.4,.3) for i in range(4)]
    for h in range(4):
        for q,n in(mel if h%2==0 else mel2):
            if n:m.add(pizz(mid(n),.5) if h%2==0 else bassoon(mid(n),.27),(h*16+q)*b,.36 if h%2==0 else .34,-.15 if h%2==0 else .15,.35)
        if h==2:[m.add(box(mid(n+12),1.2),(h*16+q)*b,.12,.3,.5) for q,n in mel if n]
def scary(m): # a music box that is slightly out of tune, breathing, footsteps, something scraping
    D=36;x=t(D+3)
    y=sum(a*np.sin(2*np.pi*f*x+i)*(1+.4*np.sin(2*np.pi*x*(i+2)/36)) for i,(f,a) in enumerate(((55,1),(58.27,.8),(110.3,.4),(116.5,.4),(164,.16),(174,.16))));e=np.minimum(1,x/3)*np.minimum(1,(D+3-x)/3);m.add(y*e,0,.1,0,.3)
    tune=[(0,76),(1,75),(2,76),(3,71),(4,74),(5,72),(6,69),(9,64),(10,68),(11,71),(12,72)]
    for s in(0,18):
        for q,n in tune:m.add(box(mid(n)*(2**(-(.3 if s else .12)/12)),3,.004+(.006 if s else 0)),s+1+q*(1 if not s else 1.13),.3,-.25 if q%2 else .25,.9)
    for k in range(9): # breath in, breath out
        z=t(1.7);w=np.sin(np.pi*z/1.7)**2;n=R.normal(size=z.size);m.add(hp(lp(n,1700 if k%2 else 1000),350)*w,k*4+.4,.2,(-.6,.6)[k%2],.2)
    for i,q in enumerate((14.2,14.9,15.6,16.6,31.4,32,32.6,33.1,33.5,33.8)):m.add(lp(hit(88,.4,1.4),900),q,.5+.04*i,-.5+i*.09,.7)
    for q,f0,f1 in((8,900,1500),(26,1300,700)):
        z=t(2.6);f=f0+(f1-f0)*(z/2.6)**2+22*np.sin(2*np.pi*7*z);m.add(sum(np.sin(2*np.pi*np.cumsum(f*r)/SR) for r in(1,1.06,1.41))*np.sin(np.pi*z/2.6)**2,q,.045,.5,1)
    m.add(boom(3),17.4,.5,0,.7);m.add(bell(103.8,6),0,.35,0,1)
def sad(m): # slow piano and strings
    b=.9;ch=[(45,(60,64,69)),(41,(60,65,69)),(48,(60,64,67)),(43,(59,62,67)),(45,(60,64,69)),(41,(60,65,69)),(38,(57,62,65)),(40,(59,64,68))]
    mel=[(0,76),(1.5,74),(2,72),(3,71),(4,69),(6,72),(8,79),(9.5,76),(10,74),(11,72),(12,74),(16,76),(17.5,77),(18,76),(19,72),(20,69),(22,81),(24,77),(25,76),(26,74),(27,69),(28,71),(30,68)]
    for k,(r,c) in enumerate(ch):
        T=k*4*b;m.add(piano(mid(r),4.4),T,.42,-.1,.5)
        for i,n in enumerate((c[0]-12,c[1]-12,c[2]-12,c[0],c[2]-12,c[1]-12,c[0],c[1])):m.add(piano(mid(n),2.2),T+i*b/2,.15,(-.3,.3)[i%2],.6)
        for n in c:m.add(note(mid(n),4*b+.5),T,.05,.2,.7)
        m.add(note(mid(r),4*b+.4),T,.07,0,.4)
    for q,n in mel:m.add(piano(mid(n),3.6),q*b,.36,.1,.8)
def tense(m): # chase: driving strings, big drums, low brass
    b=60/138;prog=[(38,(62,65,69)),(38,(62,65,69)),(46,(62,65,70)),(45,(61,64,69))]*4
    for k,(r,c) in enumerate(prog):
        T=k*4*b;hot=k>=8
        for i in range(16):m.add(stac(mid((r+12,r+12,c[0]-12+12,r+12,r+13 if i>8 else r+12,r+12,c[1]-12+12,r+12)[i%8])),T+i*b/4,.33 if i%4==0 else .23,(-.35,.35)[i%2],.25)
        for q in((0,1.5,2,3,3.5) if not hot else(0,.75,1.5,2,2.75,3,3.25,3.5,3.75)):m.add(taiko(1 if q in(0,2) else .6),T+q*b,.62,0,.35)
        m.add(brass(mid(r),3.6*b),T,.42,0,.4)
        if hot:
            for n in c:m.add(brass(mid(n),1.6*b),T,.16,.2,.5);m.add(brass(mid(n+(1 if k%4==3 else 0)),1.2*b),T+2*b,.16,-.2,.5)
        for i in range(8):m.add(tick(),T+i*b/2,.45,.5)
        if k%8==7:m.add(riser(4*b),T,.45,0,.4)
    m.add(boom(3),0,.8,0,.4);m.add(boom(3),32*b,.9,0,.5)
def wonder(m): # moonlight: music box over warm floating chords
    b=.7;ch=[(41,(60,64,69)),(43,(59,62,67)),(40,(59,64,67)),(45,(60,64,67)),(41,(57,60,64)),(43,(62,67,71)),(48,(60,64,67)),(48,(60,62,67))]
    for k,(r,c) in enumerate(ch):
        T=k*6*b
        for n in c:m.add(pad(mid(n),6*b+1),T,.13,(n%3-1)*.4,.6)
        m.add(pad(mid(r),6*b+1,500),T,.22,0,.3)
        a=[c[0]+12,c[1]+12,c[2]+12,c[1]+24,c[2]+12,c[1]+12]
        for i,n in enumerate(a):m.add(box(mid(n)),T+i*b,.2,(-.45,.45)[i%2],.9)
        if k%2==0:m.add(shimmer(),T+2*b,.28,.3,1)
    for q,n in((0,81),(3,83),(5,84),(6,86),(9,83),(12,88),(15,86),(17,83),(18,84),(24,81),(27,84),(29,88),(30,91),(33,86),(36,84),(42,86),(45,79)):m.add(box(mid(n),3.4),q*b,.24,.1,1)
SPEC={'funny':(16*4*.48,funny,.9,1.2),'scary':(36,scary,1.6,3.4),'sad':(32*.9,sad,1.5,2.8),'tense':(64*60/138,tense,.9,1.6),'wonder':(48*.7,wonder,1.7,3.2)}
LEN={'suspense':32.0,**{k:round(v[0]*SR)/SR for k,v in SPEC.items()}}
@lru_cache(None)
def track(k):
    if k=='suspense':return suspense()
    D,fn,wet,tail=SPEC[k];return loop(D,fn,wet,tail)
def score(m,cues,d):
    """cues: [(start, mood)] in order. Each mood starts from the top of its loop and cross-fades with the next."""
    for i,(a,k) in enumerate(cues):
        z=min(d,cues[i+1][0]+.9) if i+1<len(cues) else d;n=int((z-a)*SR);y=track(k);y=y*GAIN[k];y=np.tile(y,(n//len(y)+1,1))[:n].copy();x=np.arange(n)/SR
        y*=(np.minimum(1,x/.6)*np.clip((z-a-x)/(2.2 if i+1==len(cues) else .9),0,1))[:,None];s=int(a*SR);y=y[:len(m.b)-s];m.b[s:s+len(y)]+=y
GAIN={'suspense':.95,'funny':1.15,'scary':1.05,'sad':.75,'tense':.88,'wonder':1}
if __name__=='__main__':
    import json,sys
    for k in SPEC:
        y=track(k);r=float(np.sqrt((y**2).mean()));print(k,LEN[k],'rms %.3f'%r,'quarters',[round(float(np.sqrt((q**2).mean())),3) for q in np.array_split(y,4)]);save(np.concatenate([y,y[:2*SR]]),f'sfx/{k}.m4a','112k')
    print(json.dumps(LEN))
