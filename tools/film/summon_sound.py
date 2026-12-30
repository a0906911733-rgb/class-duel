"""Summon sounds, all synthesised here. charge = the wait, hit = the reveal. Times match v3-gacha.js (SUMMON).
Run: python3 tools/film/summon_sound.py [preview.m4a]"""
import sys,os,subprocess;sys.path.insert(0,os.path.dirname(__file__))
import sound as Z,numpy as np
from sound import SR,t,lp,hp,bell,hit,boom,whoosh,glass,shimmer,note,mid,Mix
from scipy.io import wavfile
# seconds of build-up, and when the circle jumps to a better colour
CHARGE={'sr':(1.6,[.95]),'ssr':(2.3,[.8,1.5]),'ur':(2.8,[.75,1.35,2.0]),'lr':(3.4,[.7,1.25,1.8,2.45])}
def gate(x,a=.01,b=.05):
    n,k=int(a*SR),int(b*SR);x=x.copy();x[:n]*=np.linspace(0,1,n);x[-k:]*=np.linspace(1,0,k);return x
def tremble(f,d,up=3):
    """strings shaking on one note, louder, faster and higher until the end"""
    x=t(d);k=x/d;fr=f*2**(up*k**2.2/12);y=sum(((np.cumsum(fr*q)/SR)%1*2-1) for q in(.994,1,1.007))/3
    return lp(y,2600)*(.55+.45*np.sin(2*np.pi*np.cumsum(9+9*k)/SR))*k**1.5
def wind(d):
    x=t(d);k=x/d;n=Z.R.normal(size=x.size);a=hp(lp(n,900),250);b=hp(lp(n,3200),1200);c=hp(n,4500);w=np.clip(k*2,0,1);v=np.clip(k*2-1,0,1)
    return (a*(1-w)+b*w*(1-v)+c*v*.8)*k**1.7*(.75+.25*np.sin(2*np.pi*np.cumsum(1.4+5*k)/SR))
def heart(g=1):
    x=t(.32);y=lambda f,s:(np.sin(2*np.pi*(f*x+f*1.2*(1-np.exp(-x*30))/30))*np.exp(-x*17)+.6*np.sin(2*np.pi*f*2.6*x)*np.exp(-x*24)+lp(Z.R.normal(size=x.size),700)*np.exp(-x*45)*.5)*s # the upper part is what a phone speaker can play
    a=y(56,1);b=y(48,.75);o=np.zeros(int(.5*SR));o[:a.size]+=a;s=int(.15*SR);o[s:s+b.size]+=b;return np.tanh(o*1.7)*g
def tock(f=1900):
    x=t(.05);return (np.sin(2*np.pi*f*x)*np.exp(-x*120)+hp(Z.R.normal(size=x.size),5000)*np.exp(-x*160)*.5)*.5
def charge(k):
    d,steps=CHARGE[k];e=d-.2;m=Mix(d);lv={'sr':0,'ssr':1,'ur':2,'lr':3}[k]
    x=t(e);q=x/e;m.add(gate(np.sin(2*np.pi*np.cumsum(41*2**(q**2*4/12))/SR)*(.35+.65*q)+np.sin(2*np.pi*np.cumsum(43.6*2**(q**2*4/12))/SR)*.6*q),0,.34,0,.05)
    for i,n in enumerate([57,58,64]+([70] if lv>1 else [])+([75] if lv>2 else [])):m.add(gate(tremble(mid(n),e,4)),0,.2,(-.5,.5,0,.3,-.3)[i],.25)
    w=gate(wind(e));p=np.sin(2*np.pi*1.1*t(e));m.b[:w.size]+=np.stack([w*(1-.6*p),w*(1+.6*p)],1)*.42
    T,gap=.04,.6
    while T<e-.12:m.add(heart(),T,.5+.45*T/e,0,.04);T+=gap;gap=max(.24,gap*.84)
    T,gap,i=.3,.3,0
    while T<e:m.add(tock(1700+(i%2)*500),T,.16+.3*(T/e)**2,(-.45,.45)[i%2],.3);T+=gap;gap=max(.055,gap*.88);i+=1
    for i,s in enumerate(steps): # a better colour: the circle locks with a heavier, higher strike
        n=64+[0,3,7,12][i];m.add(whoosh(.24),s-.2,.55,(-.6,.6)[i%2],.2);m.add(hit(62+i*6,.6,.5),s,.75+.08*i,0,.2);m.add(bell(mid(n),1.6),s,.42+.05*i,0,.5);m.add(gate(note(mid(n+12),.9,'pluck')),s,.3,.2,.5);m.add(gate(glass(1.4)[:int(.7*SR)]),s,.12+.07*i,-.2,.3)
    y=m.out(d,.8);y*=(.3+.7*np.linspace(0,1,len(y))**1.15)[:,None];y*=.72/np.abs(y).max();n=int(.2*SR);g=np.ones(len(y));g[-n:]=.05;f=int(.025*SR);g[-n-f:-n]=np.linspace(1,.05,f);y*=g[:,None] # everything stops, one breath
    h=heart()[:int(.19*SR)];h[-400:]*=np.linspace(1,0,400);y[len(y)-int(.19*SR):len(y)-int(.19*SR)+h.size]+=h[:,None]*.34;return y
def choir(f,d):
    x=t(d);y=sum(((np.cumsum(f*q*(1+.005*np.sin(2*np.pi*4.8*x+i)))/SR)%1*2-1) for i,q in enumerate((.993,1,1.006,2.003)))/4
    return (hp(lp(y,900),350)*1.2+hp(lp(y,1350),1000)*.8)*np.minimum(1,x/.12)*np.minimum(1,(d-x)/.6)
STARS={'sr':0,'ssr':3,'ur':4,'lr':5}
def reveal(k):
    d={'sr':1.7,'ssr':3.0,'ur':3.6,'lr':4.6}[k];m=Mix(d);lv={'sr':0,'ssr':1,'ur':2,'lr':3}[k]
    m.add(boom(1.4+lv*.4),0,.6+.1*lv,0,.15);m.add(hit(74,.7,.6),0,.8,0,.2);m.add(glass(1.6),.01,.24+.1*lv,.15,.35);m.add(whoosh(.5),.03,.6,-.3,.3)
    if lv>1:m.add(hit(60,.8,.4),.2,.6,.3,.2)
    if lv>2:m.add(hit(52,.9,.4),.36,.7,-.3,.2);m.add(glass(1.9),.34,.25,-.4,.4)
    root=[57,57,57,62][lv];tri=[0,4,7];b=.6 # the hero steps out: from a tense wait to an open major chord
    if lv==0:
        for i,n in enumerate((64,69,73)):m.add(note(mid(n),1.2,'pluck'),.04+i*.07,.3,(-.4,0,.4)[i],.4)
        m.add(bell(mid(69),1.6),.04,.22,0,.4);return m.out(d,.75)
    m.add(boom(1.2),b,.3+.08*lv);m.add(bell(mid(root+12),d-b),b,.5,0,.5)
    for i,n in enumerate(tri+[12]):
        m.add(note(mid(root+n),d-b-.1),b,.15,(-.5,.5,-.2,.3)[i],.4);m.add(note(mid(root+n-12),d-b-.1),b,.13,(.4,-.4,.2,-.2)[i],.3)
        if lv>1:m.add(choir(mid(root+n),d-b-.1),b+.05,.22+.06*(lv-2),(-.6,.6,-.3,.3)[i],.6)
    for i in range(6+lv*3):n=(tri+[12])[i%4]+12*(i//4);m.add(note(mid(root+12+n),.9,'pluck'),b+.02+i*.055,.17,(-.6,.6)[i%2],.5)
    for i in range(STARS[k]):m.add(bell(mid(root+24+(0,4,7,12,16)[i]),1.3),.65+.75+.12*i,.32,(-.5,-.25,0,.25,.5)[i],.4);m.add(tock(2600+i*300),.65+.75+.12*i,.35)
    m.add(shimmer(2.2),.65+.95,.45,0,.6)
    if lv>2:
        for i,n in enumerate(tri+[12]):m.add(choir(mid(root+5+n),1.5),1.9,.14,(-.6,.6,-.3,.3)[i],.6) # one more lift for the rarest
        m.add(boom(1.6),1.9,.45)
    return m.out(d,.84)
if __name__=='__main__':
    parts=[]
    for k in CHARGE:
        a,b=charge(k),reveal(k)
        for n,y in((f'sum-wait-{k}',a),(f'sum-hit-{k}',b)):
            wavfile.write('/tmp/x.wav',SR,(np.clip(y,-1,1)*32767).astype('int16'));subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/x.wav','-c:a','aac','-b:a','96k',f'sfx/{n}.m4a'],check=True)
        parts+=[a,b,np.zeros((int(.9*SR),2))]
    if len(sys.argv)>1:
        wavfile.write('/tmp/x.wav',SR,(np.clip(np.concatenate(parts),-1,1)*32767).astype('int16'));subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/x.wav','-c:a','aac','-b:a','160k',sys.argv[1]],check=True)
