"""Original music and effects for the story films (all synthesised here, no samples)."""
import numpy as np,subprocess
SR=44100;R=np.random.default_rng(7)
def t(d):return np.arange(int(d*SR))/SR
def lp(x,f):
    from scipy.signal import butter,sosfilt;return sosfilt(butter(2,min(.99,f/(SR/2)),output='sos'),x)
def hp(x,f):
    from scipy.signal import butter,sosfilt;return sosfilt(butter(2,f/(SR/2),'high',output='sos'),x)
def bell(f=196,d=5):
    x=t(d);return sum(a*np.sin(2*np.pi*f*r*x+p)*np.exp(-x*k) for r,a,k,p in((.5,.5,.6,0),(1,1,.8,1),(1.19,.55,1.1,2),(1.5,.4,1.5,0),(2,.5,1.9,1),(2.74,.3,3,2),(3.76,.2,4.5,0),(5.4,.12,7,1)))*.4+lp(R.normal(size=x.size),3000)*np.exp(-x*60)*.4
def hit(f=70,d=.7,n=.35):
    x=t(d);return np.sin(2*np.pi*(f*x+f*1.6*(1-np.exp(-x*26))/26))*np.exp(-x*7)+lp(R.normal(size=x.size),1500)*np.exp(-x*32)*n
def boom(d=2.6):
    x=t(d);return np.tanh(2.2*np.sin(2*np.pi*(38*x+60*(1-np.exp(-x*14))/14))*np.exp(-x*1.9))*.9+lp(R.normal(size=x.size),500)*np.exp(-x*3)*.9
def whoosh(d=.42):
    x=t(d);e=np.sin(np.pi*x/d)**2;n=R.normal(size=x.size);k=x/d;return (hp(lp(n,2200),400)*(1-k)+hp(n,2500)*k*.5)*e*.8
def glass(d=1.9):
    x=t(d);y=hp(R.normal(size=x.size),4000)*np.exp(-x*9)*.5
    for _ in range(46):
        s=int(R.random()**2*1.1*SR);f=R.uniform(2200,9000);z=x[:x.size-s];y[s:]+=np.sin(2*np.pi*f*z)*np.exp(-z*R.uniform(14,40))*R.uniform(.04,.2)
    return y
def shimmer(d=2.4):
    x=t(d);return sum(np.sin(2*np.pi*f*x+i)*np.exp(-((x-.25-i*.13)**2)*5)*.13 for i,f in enumerate((880,1174,1318,1760,2349,2637)))
def riser(d=1):
    x=t(d);k=x/d;return hp(R.normal(size=x.size),1500)*k**2*.35+np.sin(2*np.pi*np.cumsum(180+900*k**2)/SR)*k**2*.25
def growl(d=.8):
    x=t(d);return np.tanh(3*lp(np.sign(np.sin(2*np.pi*(52+9*np.sin(2*np.pi*11*x))*x)),700))*np.exp(-x*4)*.55
def clap():
    x=t(.25);return hp(R.normal(size=x.size),1200)*np.exp(-x*24)*.45
def tick():
    x=t(.06);return hp(R.normal(size=x.size),6000)*np.exp(-x*90)*.3
def note(f,d,k='str'):
    x=t(d);v=1+.004*np.sin(2*np.pi*5.2*x)
    if k=='str':y=sum(((np.cumsum(f*q*v)/SR)%1*2-1) for q in(.996,1,1.005))/3;return lp(y,900+f*2)*np.minimum(1,x/.25)*np.minimum(1,(d-x)/.3)
    if k=='pluck':return (np.sin(2*np.pi*f*x)+.4*np.sin(4*np.pi*f*x)*np.exp(-x*6)+.2*np.sin(6*np.pi*f*x)*np.exp(-x*9))*np.exp(-x*3.4)
    return lp(((f*x)%1*2-1),420)*np.exp(-x*5)
mid=lambda n:440*2**((n-69)/12)
class Mix:
    def __init__(s,d):s.b=np.zeros((int(d*SR)+SR,2));s.w=np.zeros_like(s.b)
    def add(s,x,at,g=1,pan=0,wet=.18):
        i=int(at*SR);
        if i<0 or i>=len(s.b):return
        x=x[:len(s.b)-i];st=np.stack([x*(1-max(0,pan)),x*(1+min(0,pan))],1)*g;s.b[i:i+len(x)]+=st;s.w[i:i+len(x)]+=st*wet
    def out(s,d,peak=.78):
        from scipy.signal import fftconvolve
        n=int(1.9*SR);x=np.arange(n)/SR;ir=np.stack([lp(R.normal(size=n),5200)*np.exp(-x*3.1) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
        y=s.b+np.stack([fftconvolve(s.w[:,c],ir[:,c])[:len(s.b)] for c in(0,1)],1)*1.5
        y=np.tanh(y*1.05);y=y[:int(d*SR)];y*=peak/np.abs(y).max();k=int(.05*SR);y[-k:]*=np.linspace(1,0,k)[:,None];return y
CH=[(45,[57,60,64]),(41,[57,60,65]),(43,[55,59,62]),(40,[56,59,64])] # Am F G E, two seconds each at 120 bpm
def bed(m,a,b,lv=1,drums=0,mel=False):
    k=0;T=a
    while T<b-.05:
        root,tri=CH[k%4];d=min(2.25,b-T+.2)
        for n in tri:m.add(note(mid(n),d),T,.085*lv,(n%3-1)*.4,.4)
        m.add(note(mid(root-12),d),T,.13*lv,0,.1)
        for i in range(8):
            q=T+i*.25
            if q>=b:break
            m.add(note(mid(root-12+(12 if i%4==3 else 0)),.24,'bass'),q,.34*lv)
            if mel:m.add(note(mid(tri[[0,1,2,1,0,2,1,2][i]]+12),.9,'pluck'),q,.12*lv,(-.5,.5)[i%2],.4)
            if drums:
                if i in(0,3,4) or drums>1 and i==7:m.add(hit(58,.5),q,.62*drums**.3)
                if i in(2,6):m.add(clap(),q,.55,0,.35)
                m.add(tick(),q,.5,.4);m.add(tick(),q+.125,.28,-.4)
        T+=2;k+=1
# ---- suspense score: a clock, a heartbeat, a low drone and a few wrong-sounding piano notes. 32 s, loops without a seam. ----
def piano(f,d=4.5,g=1):
    x=t(d);return sum(a*np.sin(2*np.pi*f*r*(1+.0004*r*r)*x)*np.exp(-x*k) for r,a,k in((1,1,.9),(2,.5,1.4),(3,.28,2.1),(4,.14,3),(5,.08,4.2)))*np.minimum(1,x/.004)*g+lp(R.normal(size=x.size),900)*np.exp(-x*70)*.12
def tock(hi):
    x=t(.09);f=1900 if hi else 1350;return (np.sin(2*np.pi*f*x)*np.exp(-x*75)+.6*np.sin(2*np.pi*f*2.7*x)*np.exp(-x*130)+hp(R.normal(size=x.size),4000)*np.exp(-x*160)*.5)
def heart(g=1):
    x=t(.32);return np.tanh(2.4*np.sin(2*np.pi*(52*x+34*(1-np.exp(-x*30))/30))*np.exp(-x*13))*g
def tremolo(fs,d):
    x=t(d);e=(x/d)**2*np.minimum(1,(d-x)/.12);y=sum(((f*q*x)%1*2-1) for f in fs for q in(.997,1.004));return lp(y,1500)*e*(.62+.38*np.sin(2*np.pi*9.5*x))
def sting():
    m=Mix(3.4)
    for n,g in((38,1),(39,.7),(50,.5),(56,.35)):m.add(piano(mid(n),3.4),0,.55*g,0,.6)
    m.add(boom(3),0,.5,0,.5);return m.out(3.4)
def suspense(D=32):
    m=Mix(D+8);n=len(m.b);x=np.arange(n)/SR
    for c,(q,ph) in enumerate(((1,0),(1.0,1.3))): # drone: D and its flat second drifting in and out; all partials complete whole cycles in D seconds
        f=lambda v:round(v*D)/D
        y=sum(a*np.sin(2*np.pi*f(v)*x+ph*i) for i,(v,a) in enumerate(((73.4,1),(73.9,.8),(146.8,.5),(147.6,.42),(220.2,.2),(293.7,.13))))
        y+=.34*np.sin(2*np.pi*f(155.6)*x+ph)*(.5-.5*np.cos(2*np.pi*x*2/D)) ;m.b[:,c]+=y*.085*(1+.25*np.sin(2*np.pi*x*3/D+ph))
    w=lp(hp(R.normal(size=int(D*SR)),300),1100);w=np.concatenate([w,w])[:n];m.b+=(w*(.5-.5*np.cos(2*np.pi*x*4/D))*.075)[:,None]
    one=Mix(D+8)
    for i in range(D):one.add(tock(i%2==0),i,.2 if i%2==0 else .15,(-.35,.35)[i%2],.5)
    for i in range(0,D,2):
        k=.62 if i<16 else .85;one.add(heart(),i+.02,k,0,.1);one.add(heart(.7),i+.34,k,0,.1)
    for at,no,g in((1,74,.3),(2.5,77,.24),(4,73,.3),(9,74,.3),(10.5,80,.24),(12,79,.28),(17,74,.32),(18.5,77,.26),(19.25,76,.24),(20,73,.32),(25,69,.3),(26.5,68,.34),(28,62,.3)):one.add(piano(mid(no)),at,g,(-.3,.3)[int(at*2)%2],.9)
    for at,no in((0,38),(8,34),(16,38),(24,39)):one.add(piano(mid(no),7),at,.6,0,.5)
    one.add(bell(146.8,6),0,.3,0,1);one.add(bell(155.6,6),16,.22,0,1)
    one.add(tremolo([mid(62),mid(63),mid(69)],5),11,.05,.2,.6);one.add(tremolo([mid(62),mid(63),mid(68),mid(74)],6.5),25.4,.085,-.1,.7)
    r=whoosh(2.4);one.add(r,14.2,.3,-.4,.6)
    L=D*SR
    def wrap(b):y=b[:L].copy();q=b[L:2*L];y[:len(q)]+=q;return y
    from scipy.signal import fftconvolve
    k=int(3*SR);z=np.arange(k)/SR;ir=np.stack([lp(R.normal(size=k),3600)*np.exp(-z*1.7) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
    dry=m.b[:L]+wrap(one.b);wet=np.concatenate([wrap(one.w)]*2);wet=np.stack([fftconvolve(wet[:,c],ir[:,c])[L:2*L] for c in(0,1)],1)
    y=np.tanh((dry+wet*1.5)*1.1);return y*.72/np.abs(y).max()
def save(y,path,br='192k'):
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','aac','-b:a',br,path],stdin=subprocess.PIPE);p.communicate(y.astype('<f4').tobytes());assert p.returncode==0
