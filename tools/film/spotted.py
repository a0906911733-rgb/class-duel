"""Intro film scored by spotting: real-place ambience, one recurring tune, and silence before the moment that matters.
   python3 tools/film/spotted.py PICTURE.mp4 OUT.mp4"""
import sys,subprocess,numpy as np
from sound import *
from moods import pizz,box,taiko,wood
D=51.5;m=Mix(D)
def env(n,a,b):x=np.arange(n)/SR;d=n/SR;return np.minimum(1,x/a)*np.clip((d-x)/b,0,1)
def air(d,lo=250,hi=900,sp=.13):
    n=int(d*SR);x=np.arange(n)/SR;return lp(hp(R.normal(size=n),lo),hi)*(.62+.38*np.sin(2*np.pi*sp*x+1)*np.sin(2*np.pi*sp*.37*x))
def crowd(d): # many people talking in the next room
    n=int(d*SR);x=np.arange(n)/SR;y=np.zeros(n)
    for _ in range(16):
        f=R.uniform(95,230);q=np.cumsum(f*(1+.07*np.sin(2*np.pi*R.uniform(.3,.9)*x+R.uniform(0,6))))/SR;g=np.interp(x,np.arange(0,d+1,.17),R.random(len(np.arange(0,d+1,.17)))**2.2)
        v=np.sign(np.sin(2*np.pi*q))*.4+(q%1-.5);c=R.uniform(420,900);y+=lp(hp(v,c*.6),c*1.7)*g
    return y/6
def clink():x=t(.9);return sum(a*np.sin(2*np.pi*f*x)*np.exp(-x*k) for f,a,k in((2960,1,7),(4730,.6,10),(7100,.35,16)))
def cricket(d):
    n=int(d*SR);x=np.arange(n)/SR;y=np.zeros(n)
    for f,r,p in((4150,.62,0),(4480,.79,.3),(3890,1.13,.7)):
        z=(x*r+p)%1;y+=np.sin(2*np.pi*f*x)*(z<.34)*np.maximum(0,np.sin(2*np.pi*26*x))*np.sin(np.pi*np.clip(z/.34,0,1))
    return y
def owl():
    y=np.zeros(int(1.7*SR))
    for a,d,f in((0,.28,390),(.5,.95,372)):x=t(d);z=np.sin(2*np.pi*(f*x+3*np.sin(2*np.pi*5*x)/5))*np.sin(np.pi*x/d);y[int(a*SR):int(a*SR)+len(z)]+=z
    return y
def bike():
    x=t(.8);b=sum(a*np.sin(2*np.pi*f*x)*np.exp(-x*k) for f,a,k in((2210,1,6),(3480,.7,8),(5570,.4,12)));y=np.zeros(int(1.2*SR));y[:len(b)]+=b;s=int(.17*SR);y[s:s+len(b)]+=b*.8;return y
def ring(d):x=t(d);return (np.sin(2*np.pi*3150*x)+.5*np.sin(2*np.pi*3162*x))*np.exp(-x*1.1)*np.minimum(1,x/.05)
def cello(f,d):x=t(d);v=1+.005*np.sin(2*np.pi*5.3*x)*np.minimum(1,x/.6);y=sum((np.cumsum(f*q*v)/SR)%1*2-1 for q in(.999,1.002));return lp(y,min(2400,f*6))*env(len(x),.35,.6)*.6
P=lambda n,at,g=.4,w=.8,d=4.5,pan=0:m.add(piano(mid(n),d),at,g,pan,w)
# 1. a person telling a story at night: air, and the tune's first four notes with room around them
m.add(bell(146.8,6),.25,.42,0,1);w=air(9.6);m.add(w*env(len(w),1.5,1.6),0,.2)
for n,a in((69,2.1),(72,3.3),(76,5.0),(74,6.3),(72,7.1)):P(n,a,.34)
P(45,5.0,.3,.5)
# 2. the wedding, heard through a wall
z=crowd(11.6);m.add(z*env(len(z),1.2,1.3),8.5,.3,0,.5)
for a,p in((9.3,.5),(10.6,-.4),(12.9,.2),(15.1,-.6),(17.4,.4)):m.add(clink(),a,.055,p,.7)
wz=Mix(12);b=.42
for k,(r,c) in enumerate(((45,(60,64)),(40,(59,64)),(41,(60,65)),(48,(60,64)),(38,(62,65)),(45,(60,64)),(40,(56,62)),(45,(60,64)))):
    wz.add(piano(mid(r),1.4),k*3*b,.5);[wz.add(piano(mid(n),.8),(k*3+q)*b,.24) for q in(1,2) for n in c]
for q,n in((0,81),(2,84),(3,83),(5,80),(6,81),(8,77),(9,76),(12,77),(14,81),(15,76),(18,74),(20,71),(21,69)):wz.add(note(mid(n-12),b*2.6),q*b,.34)
y=lp(wz.b[:,0],1150);y=y[:int(11.4*SR)];m.add(y*env(len(y),1,2.6),8.8,.5,-.15,.6)
for n,a in((57,15.9),(60,17.6)):m.add(cello(mid(n),2.4),a,.2,.15,.7) # the one who was left
# 3. four o'clock: the room empties, two ticks, nothing at all, and then it breaks
for i,a in enumerate((18.9,19.5,20.1,20.7)):m.add(tock(i%2==0),a,.34+.05*i,0,.5)
T=21.72
m.add(boom(3.4),T,1.35,0,.6);m.add(glass(),T,1,0,.8);m.add(glass(),T+.12,.55,.5,.8);m.add(bell(103.8,6.5),T,.8,0,.9);m.add(ring(4.5),T+.25,.045,0,.2)
for i in range(9):m.add(clink(),T+.5+i*.21+R.random()*.1,.05*(1-i/11),R.uniform(-.8,.8),.9) # pieces still landing
w=air(4.6,120,420,.2);m.add(w*env(len(w),1.2,.9),23.4,.3)
for a in(24.2,25.4,26.6):m.add(heart(),a,.75,0,.1);m.add(heart(.7),a+.3,.75,0,.1)
# 4. "is that really what happened?" - silence, and a tune that will not finish
P(76,28.1,.17,1);P(75,29.1,.2,1,5);P(33,29.1,.1,.5,5)
# 5. you wake in the woods, and somebody rings a bicycle bell
w=air(21,500,2600,.17);m.add(w*env(len(w),1.6,2.4),30.3,.05,0,.2);z=cricket(16.5);m.add(z*env(len(z),1.4,5),30.6,.05,.35,.3);m.add(owl(),32.0,.13,-.6,1)
m.add(bike(),34.0,.17,.45,.6)
for q,n in((0,57),(1,69),(1.5,72),(2.5,76),(3.5,74),(4,72),(5.5,57),(6,64),(6.5,69)):m.add(pizz(mid(n)),34.75+q*.36,.4,-.15 if n>60 else 0,.35)
m.add(wood(980),36.55,.12,.4,.4)
# 6. the task: the tune again, warmer each time, and this time it ends
m.add(shimmer(),38.5,.42,0,1)
for i,n in enumerate((81,84,88,86,84)):m.add(box(mid(n),3),38.6+i*.78,.24,(-.3,.3)[i%2],1)
for a,r,c in((42.8,41,(57,60,65)),(44.75,43,(59,62,67)),(46.7,45,(57,60,64)),(48.6,41,(57,60,65)),(49.5,45,(57,61,64))):
    g=.06+.012*(a-42.8);d=2.2 if a<48 else 1.3 if a<49 else 2.6
    for n in(r,)+c:m.add(note(mid(n),d),a,g,(n%3-1)*.4,.7)
for n,a in((69,42.9),(72,43.7),(76,44.8),(74,45.7),(76,46.75),(81,47.6),(79,48.6),(76,49.05),(81,49.6)):P(n,a,.42,.8)
for a in(42.82,43.8,44.78,45.76):m.add(taiko(.6),a,.3,0,.5)
m.add(boom(3),46.7,.5,0,.6);m.add(bell(220,5),49.6,.3,0,1)
from scipy.signal import fftconvolve
out=m.out(D,.86);k=int(1.1*SR);out[-k:]*=np.linspace(1,0,k)[:,None];a,b=int(21.15*SR),int(21.70*SR);out[a:b]*=np.interp(np.arange(b-a),[0,.12*SR,b-a],[1,.02,.0])[:,None] # the held breath
save(out,'/tmp/spot.m4a');subprocess.run(['ffmpeg','-y','-v','error','-i',sys.argv[1],'-i','/tmp/spot.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',sys.argv[2]],check=True)
print([(i,round(float(20*np.log10(np.sqrt((out[i*SR:(i+2)*SR]**2).mean())+1e-6)),1)) for i in range(0,50,2)],'gap',round(float(np.abs(out[int(21.4*SR):int(21.68*SR)]).max()),4),'peak',round(float(np.abs(out).max()),2))
