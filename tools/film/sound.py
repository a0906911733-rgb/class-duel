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
def save(y,path,br='192k'):
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','aac','-b:a',br,path],stdin=subprocess.PIPE);p.communicate(y.astype('<f4').tobytes());assert p.returncode==0
