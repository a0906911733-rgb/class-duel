"""Sound for the wordless 1-1. One tune (Bridal Chorus, 1850) ties the wedding, the singing mushrooms and the shard's memory together."""
import sys,numpy as np
from sound import *
import sound as S
from moods import pizz,box,wood,taiko,bassoon,snap
D=62.;m=Mix(D);P=lambda n,a,g=.4,w=.8,d=4.5:m.add(piano(mid(n),d),a,g,0,w)
TUNE=[(0,60,1),(1,65,.75),(1.75,65,.25),(2,65,2),(4,60,1),(5,67,.75),(5.75,64,.25),(6,65,2),(8,60,1),(9,65,.75),(9.75,70,.25),(10,70,1),(11,69,.75),(11.75,67,.25),(12,65,1),(13,64,.75),(13.75,65,.25),(14,67,2)]
def env(n,a,b):x=np.arange(n)/SR;d=n/SR;return np.minimum(1,x/a)*np.clip((d-x)/b,0,1)
def air(d,lo=250,hi=900):n=int(d*SR);x=np.arange(n)/SR;return lp(hp(R.normal(size=n),lo),hi)*(.65+.35*np.sin(.9*x+1))
def la(f,d,bend=0,rough=0): # a tiny round voice
    x=t(d);p=2*np.pi*np.cumsum(f*2**(bend*(x/d)/12)*(1+.012*np.sin(2*np.pi*6.2*x)*np.minimum(1,x/.12)))/SR;y=np.sin(p)+.42*np.sin(2*p)+.2*np.sin(3*p)+.1*np.sin(4*p);y=y*(1-rough)+rough*np.tanh(3*np.sin(p*.5)+2*np.sin(p*.53));return y*np.minimum(1,x/.03)*np.minimum(1,(d-x)/.07)*(.55+.45*np.exp(-x*3))
def pop(f=520):x=t(.13);return np.sin(2*np.pi*np.cumsum(f*(1+2.2*x/.13))/SR)*np.exp(-x*22)
def ding(n):x=t(1.3);f=mid(n);return (np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.76*x)*np.exp(-x*6))*np.exp(-x*4)
def crack(g=1):x=t(.5);return (hp(R.normal(size=x.size),900)*(np.exp(-x*60)+.6*np.exp(-np.abs(x-.07)*120)+.4*np.exp(-np.abs(x-.16)*150)))*g
def zap():x=t(.35);return lp(hp(R.normal(size=x.size),700),5200)*np.sign(np.sin(2*np.pi*(60+R.random()*40)*x))*np.exp(-x*9)*R.uniform(.5,1)
def blade():x=t(1.4);return sum(np.sin(2*np.pi*f*x+i)*np.exp(-x*k) for i,(f,k) in enumerate(((2310,4),(3170,5),(4460,6.5),(6120,9))))*.4+hp(R.normal(size=x.size),2500)*np.exp(-x*24)
def cricket(d):
    n=int(d*SR);x=np.arange(n)/SR;y=np.zeros(n)
    for f,r,p in((4150,.62,0),(4480,.79,.3)):z=(x*r+p)%1;y+=np.sin(2*np.pi*f*x)*(z<.34)*np.maximum(0,np.sin(2*np.pi*26*x))*np.sin(np.pi*np.clip(z/.34,0,1))
    return y
# wedding: organ-like, warm
b=.33
for q,n,l in TUNE:
    if q*b<4.9:
        m.add(note(mid(n),l*b+.25),.35+q*b,.3,0,.8);m.add(note(mid(n-12),l*b+.25),.35+q*b,.14,0,.7);m.add(box(mid(n+12)),.35+q*b,.13,.2,.8)
m.add(bell(220,5),.12,.3,0,1);m.add(pop(),.8,.22);m.add(pop(620),2.9,.22);m.add(ding(88),3.3,.13,.2,.7)
# four o'clock, then nothing, then the break
for i in range(4):m.add(S.tock(i%2==0),5.2+i*.5,.42+.05*i,0,.5)
for i,a in enumerate((7.25,7.55,7.85,8.05,8.2)):m.add(crack(.5+.1*i),a,.38,(-.4,.4)[i%2],.5)
B=8.55;m.add(boom(3.4),B,1.35,0,.6);m.add(glass(),B,1,0,.8);m.add(glass(),B+.13,.5,.5,.8);m.add(bell(103.8,6),B,.75,0,.9);w=air(3.2,120,420);m.add(w*env(len(w),1,.9),B+.6,.3)
P(65,9.35,.26);P(64,9.95,.3)
# shards fall, one lands on the mushroom
for i in range(7):m.add(whoosh(.7),10.95+i*.2,.35,-.7+i*.22,.5)
m.add(boom(2),12.45,.75,0,.5);m.add(shimmer(),12.45,.7,0,1);m.add(ding(91),12.5,.2,0,1)
# waking up
w=air(14.5,500,2400);m.add(w*env(len(w),1.4,1.6),13.4,.045,0,.2);z=cricket(18);m.add(z*env(len(z),1.2,1.5),13.6,.045,.35,.3)
for a in(13.5,14.4):m.add(heart(),a,.6);m.add(heart(.7),a+.3,.6)
for a in(15.0,15.28):m.add(lp(hit(95,.3,1.2),700),a,.35,.4,.4)
for i,n in enumerate((67,72)):m.add(pizz(mid(n)),16.02+i*.13,.5,0,.3)
# three panels
for k,(a,ns) in enumerate(((17.4,(48,60,63)),(18.9,(46,58,62)),(20.5,(43,55,59)))):
    m.add(whoosh(.4),a-.05,.4,0,.3);[m.add(pizz(mid(n)),a+.22,.45,0,.3) for n in ns]
m.add(pop(480),17.8,.28);m.add(crack(.6),17.95,.25,0,.4)
for i in range(3):m.add(pizz(mid(74+i*2)),19.25+i*.13,.3,0,.3)
for i,n in enumerate((58,57,56,55)):m.add(bassoon(mid(n),.34 if i<3 else .95),21.2+i*.36,.5,0,.35)
# the job, and the pay
m.add(pop(430),23.25,.3);m.add(pizz(mid(48)),23.3,.4);[m.add(pizz(mid(n)),23.85+i*.22,.36,0,.3) for i,n in enumerate((60,63,67))];m.add(pop(560),25.2,.3)
for i in range(5):m.add(ding((72,74,76,79,84)[i]),25.65+i*.2,.24,-.3+i*.15,.6)
# mushrooms sing the wedding tune
b=.3
for q,n,l in TUNE:
    a=27.75+q*b
    if a<31.7:
        far=.45 if a<29.3 else 1
        for v,(o,p) in enumerate(((12,0),(16,-.45),(19,.45))):m.add(la(mid(n+o)*(1+.003*v),l*b*.92),a+.012*v,(.24,.1,.09)[v]*far,p,.5)
        m.add(pizz(mid(n-12)),a,.2*far,0,.3)
m.add(pizz(mid(72)),28.55,.35,0,.3);m.add(whoosh(.35),29.25,.5,0,.3)
# the shard takes over: same tune, sinking and turning sour
T=[(60,.34,0,0),(65,.26,-.4,.05),(65,.12,-.4,.1),(65,.62,-2.5,.3),(60,.6,-5,.6),(66,1.2,-13,.95)];a=32.
for n,l,bd,ro in T:
    for v,o in enumerate((12,16)):m.add(la(mid(n+o),l,bd*(1+.12*v),ro),a,.3-.1*v,(-.2,.3)[v],.6)
    a+=l+.03
x=t(3.4);m.add(np.tanh(2*np.sin(2*np.pi*(38+9*x)*x))*np.minimum(1,x/2.4)*np.clip((3.4-x)/.12,0,1),32.4,.4,0,.3)
for i in range(11):m.add(zap(),33.2+i*.2+R.random()*.08,.24,R.uniform(-.7,.7),.4)
m.add(sting()[:,0],34.2,.95,0,.5);m.add(growl(1.2),34.3,.7,0,.6)
# it strikes first
m.add(riser(.6),35.6,.5);m.add(growl(1),35.75,.8,.3,.5);m.add(boom(2.4),36.22,1.2,0,.5);m.add(hit(52,.8),36.22,1);m.add(crack(),36.24,.4,0,.4)
for i in range(4):m.add(taiko(.8),36.95+i*.36,.55,0,.4)
m.add(pizz(mid(77)),36.95,.5,0,.3);m.add(growl(.9),37.4,.4,.4,.6)
# the plan
m.add(pop(430),38.6,.3);m.add(ding(84),39.22,.24,-.4,.6);m.add(ding(88),39.32,.2,-.4,.6);m.add(shimmer(),39.6,.25,.4,.6)
for i,a in enumerate((40.15,40.35,40.55)):m.add(wood(1500),a,.3,.4,.2)
for i in range(6):m.add(heart(.8),39+i*.5,.45);
# the cut
m.add(riser(.95),42.05,.55);m.add(whoosh(.5),42.7,.7,-.4,.3);C=43.05;m.add(blade(),C,.5,.2,.7);m.add(boom(2.6),C,.95,0,.5);m.add(glass(),C,.5,.4,.7)
for i in range(9):m.add(ding((96,93,91,88,86,84,81,79,76)[i]),C+.35+i*.15,.09,.6-i*.12,.9)
x=t(1.3);m.add(lp(R.normal(size=x.size),1800)*np.exp(-x*2.6),C+.1,.16,.3,.7)
# itself again
m.add(la(mid(84),.12,5),45.72,.3);m.add(la(mid(88),.2,3),45.9,.3)
b=.21
for q,n,l in TUNE:
    a=46.15+q*b
    if a<48.1:m.add(la(mid(n+12),l*b*.85),a,.24,0,.4);m.add(la(mid(n+16),l*b*.85),a,.1,.4,.4);m.add(pizz(mid(n-12 if q%2 else n-24)),a,.32,0,.3);m.add(snap(),a+.1,.09,-.4,.3)
for i in range(6):m.add(pop(500+i*60),46+i*.24,.12,R.uniform(-.6,.6),.4)
# what the shard saw
m.add(shimmer(),48.1,.55,0,1);b=.3
for q,n,l in TUNE:
    a=48.6+q*b
    if a<50.6:m.add(box(mid(n+12),3),a,.32,-.1,1);m.add(box(mid(n+24),2),a,.07,.3,1)
for i,a in enumerate((50.65,50.95,51.2)):m.add(crack(.6),a,.32,0,.6)
m.add(boom(3),51.35,.6,0,.7);P(64,51.4,.3,1.1);P(41,51.4,.3,.8)
# the clue
w=air(3.6,200,700);m.add(w*env(len(w),.7,.7),52.5,.2);m.add(heart(),53.4,.6);m.add(heart(.7),53.7,.6);m.add(hit(70,.7,1.4),54.78,1.15,0,.3);m.add(lp(R.normal(size=int(.12*SR)),1800)*np.exp(-t(.12)*40)[:int(.12*SR)],54.78,.5,0,.3)
# the board
for i in range(3):m.add(lp(hit(120,.25,1.6),2200),56.17+i*.55,.5,(-.3,.4,-.3)[i],.3);m.add(wood(1250),56.32+i*.55,.2,(-.3,.4,-.3)[i],.2)
for i in range(2):m.add(whoosh(.35),56.95+i*.55,.35,0,.2)
for n,a in((60,58.05),(65,58.7),(69,59.35),(67,60.0),(65,60.6)):P(n,a,.36,.9)
for n,a in((41,58.05),(48,59.35),(41,60.6)):P(n,a,.26,.6)
out=m.out(D,.86);a,z=int(8.29*SR),int(8.54*SR);out[a:z]*=np.interp(np.arange(z-a),[0,.05*SR,z-a],[1,.03,0])[:,None];k=int(1.1*SR);out[-k:]*=np.linspace(1,0,k)[:,None]
save(out,sys.argv[1]);print([round(float(20*np.log10(np.sqrt((out[int(i*SR):int((i+2)*SR)]**2).mean())+1e-6)),1) for i in range(0,62,2)],'peak',round(float(abs(out).max()),2))
