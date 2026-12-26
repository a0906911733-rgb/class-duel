"""Skill card art: hero detail crop + painted element background + effect for what the card does. Output skill/<key>.webp"""
import cv2,numpy as np,json,math,os,zlib,sys
R='/home/claude/class-duel/';S=640;OUT=320
P={0:((230,330,240),(870,890,220),(630,320,230)),1:((850,740,200),(250,1100,200),(500,760,240)),2:((800,720,300),(880,730,180),(520,600,230)),3:((200,960,190),(520,1120,210),(540,620,220)),4:((610,820,190),(590,1090,140),(560,640,240)),8:((250,1060,210),(850,1200,210),(520,600,230)),9:((620,890,250),(520,560,230),(300,420,230)),10:((660,820,280),(910,700,170),(450,640,240)),13:((180,900,180),(830,1180,180),(560,640,230)),18:((880,370,180),(590,1010,190),(570,260,240)),19:((820,1120,300),(130,1100,220),(430,680,240)),20:((790,740,180),(150,1080,210),(540,700,230)),21:((870,680,210),(230,1060,190),(500,700,250)),24:((210,520,240),(850,560,270),(550,570,240)),29:((250,1450,250),(870,1000,170),(530,720,260)),32:((880,590,200),(290,1000,200),(530,660,240)),34:((850,650,200),(880,600,130),(500,620,230)),35:((700,720,180),(390,1200,170),(540,530,230)),37:((870,760,240),(190,1130,190),(490,730,250)),38:((130,570,230),(150,880,190),(450,470,230)),39:((600,1380,350),(280,580,220),(480,450,240)),41:((830,780,300),(760,1230,230),(490,640,240)),46:((180,1700,270),(870,1310,160),(620,700,240)),49:((330,1360,270),(390,1320,150),(530,640,230)),50:((890,760,300),(410,1080,190),(530,620,230)),55:((150,1400,250),(900,1400,240),(540,790,240)),57:((410,1420,240),(350,1290,150),(540,620,230)),60:((880,720,280),(850,960,200),(480,590,230)),62:((760,790,280),(880,730,160),(400,790,230)),63:((870,580,210),(140,960,180),(520,650,240)),64:((800,1350,270),(800,780,220),(470,700,230)),66:((260,1240,190),(530,720,180),(560,530,230)),67:((870,650,210),(250,1080,190),(520,690,250)),68:((640,900,270),(870,1080,200),(420,600,230)),69:((170,1400,330),(210,1090,180),(500,540,240)),70:((160,440,240),(230,870,180),(470,500,230)),78:((230,1270,330),(290,1020,200),(570,510,240)),87:((640,1500,400),(720,640,230),(430,560,240)),88:((150,480,220),(170,700,180),(510,540,240)),89:((180,650,300),(570,680,200),(500,560,230)),90:((900,1200,250),(190,1200,260),(550,430,230)),91:((190,480,250),(200,690,190),(480,440,240)),92:((850,740,210),(230,1100,200),(500,770,250)),93:((270,1240,230),(870,1260,230),(600,650,250)),94:((200,760,250),(850,960,240),(540,730,230)),95:((480,1660,290),(370,1340,210),(590,740,250)),96:((880,1150,330),(110,1180,220),(480,710,250)),97:((850,430,210),(150,870,240),(430,460,240)),98:((800,1380,350),(660,1120,200),(450,500,240)),99:((880,800,270),(180,1160,190),(620,740,300))}
#      bright, mid, deep  (RGB)
C={'fire':((255,214,120),(255,96,24),(74,8,4)),'wind':((214,255,236),(64,214,170),(4,46,48)),'water':((196,238,255),(40,140,255),(4,20,78)),'lightning':((255,246,170),(168,92,255),(30,10,80)),'ice':((236,252,255),(110,196,255),(14,40,96)),'earth':((255,224,150),(212,140,56),(52,28,10)),'light':((255,252,226),(255,206,96),(104,66,16)),'dark':((255,150,176),(206,28,78),(30,2,20)),'nature':((228,255,160),(92,204,64),(8,48,16)),'void':((236,196,255),(150,60,255),(18,2,54))}
col=lambda c:np.array(c[::-1],np.float32)
yy,xx=np.mgrid[0:S,0:S].astype(np.float32);cx=cy=S/2;rr=np.hypot(xx-cx,yy-cy)/(S/2);th=np.arctan2(yy-cy,xx-cx)
def noise(rng,o=5,b=4):
    f=np.zeros((S,S),np.float32);a=1;t=0
    for k in range(o):
        n=min(S,b*2**k);f+=a*cv2.resize(rng.random((n+1,n+1)).astype(np.float32),(S,S),interpolation=cv2.INTER_CUBIC);t+=a;a*=.55
    f/=t;return (f-f.min())/(np.ptp(f)+1e-6)
def warp(n,u,v,k):return cv2.remap(n,xx+(u-.5)*k,yy+(v-.5)*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def glow(layer,k):  # quarter-size blur
    s=cv2.resize(layer,(S//4,S//4),interpolation=cv2.INTER_AREA);return cv2.resize(cv2.GaussianBlur(s,(0,0),k/4),(S,S))
def poly(m,pts,v=1.,t=0):
    p=(np.array(pts)*16).astype(np.int32).reshape(-1,1,2)
    cv2.fillPoly(m,[p],v,cv2.LINE_AA,4) if not t else cv2.polylines(m,[p],False,v,t,cv2.LINE_AA,4)
def u8():return np.zeros((S,S),np.uint8)
def bolt(m,rng,a,b,w,d=0):
    pts=[np.array(a,float),np.array(b,float)]
    for k in range(6):
        q=[pts[0]]
        for i in range(len(pts)-1):
            v=pts[i+1]-pts[i];mid=(pts[i]+pts[i+1])/2+np.array([-v[1],v[0]])*rng.uniform(-.22,.22);q+=[mid,pts[i+1]]
        pts=q
    poly(m,pts,255,w)
    if d<2:
        for _ in range(3):
            i=rng.integers(8,len(pts)-8);an=rng.uniform(0,6.28);L=rng.uniform(70,190);bolt(m,rng,pts[i],pts[i]+L*np.array([math.cos(an),math.sin(an)]),max(1,w//2),d+1)
def arc(m,c,r0,a0,a1,wmax,sq=1.,rot=0):   # tapered crescent
    t=np.linspace(0,1,60);an=a0+(a1-a0)*t;w=wmax*np.sin(np.pi*t)**.8
    o=np.stack([np.cos(an)*(r0+w/2),np.sin(an)*(r0+w/2)*sq],1);i=np.stack([np.cos(an)*(r0-w/2),np.sin(an)*(r0-w/2)*sq],1)[::-1]
    p=np.concatenate([o,i]);M=np.array([[math.cos(rot),-math.sin(rot)],[math.sin(rot),math.cos(rot)]]);poly(m,p@M.T+np.array(c),255)
def element(el,rng):
    """returns (line mask 0..1, texture 0..1)"""
    m=u8();n=warp(noise(rng),noise(rng,3),noise(rng,3),150);T=n**2
    if el=='fire':
        n2=noise(rng,5,5);f=cv2.resize(n2[:S//3],(S,S));f=warp(f,noise(rng,3),noise(rng,3),130);T=np.clip((f*1.6-(1-yy/S)*1.0),0,1)**1.3
        for _ in range(26):cv2.circle(m,tuple(int(v) for v in rng.integers(20,S-20,2)),int(rng.integers(2,6)),255,-1,cv2.LINE_AA)
    elif el=='lightning':
        for _ in range(4):
            a=rng.uniform(0,6.28);bolt(m,rng,(cx+430*math.cos(a),cy+430*math.sin(a)),(cx+rng.uniform(-90,90),cy+rng.uniform(-90,90)),6)
    elif el=='ice':
        for _ in range(17):
            a=rng.uniform(0,6.28);d=rng.uniform(140,330);L=rng.uniform(50,150);w=rng.uniform(12,30);u=np.array([math.cos(a),math.sin(a)]);v=np.array([-u[1],u[0]]);c=np.array([cx,cy])+u*d
            poly(m,[c-u*L*.4,c+v*w,c+u*L,c-v*w],int(rng.integers(90,190)));poly(m,[c-u*L*.4,c+u*L],255,3)
    elif el=='water':
        for _ in range(9):arc(m,(cx+rng.uniform(-50,50),cy+rng.uniform(-50,50)),rng.uniform(130,320),(q:=rng.uniform(0,6.28)),q+rng.uniform(1.3,2.9),rng.uniform(12,38))
        for _ in range(26):cv2.circle(m,tuple(int(v) for v in rng.integers(20,S-20,2)),int(rng.integers(3,11)),200,2,cv2.LINE_AA)
    elif el=='wind':
        for _ in range(15):arc(m,(cx,cy),rng.uniform(110,340),(q:=rng.uniform(0,6.28)),q+rng.uniform(1.5,3.2),rng.uniform(5,20),.62,rng.uniform(-.5,.1))
    elif el=='earth':
        for _ in range(17):
            a=rng.uniform(0,6.28);d=rng.uniform(170,340);s=rng.uniform(14,54);k=rng.integers(5,8);c=(cx+d*math.cos(a),cy+d*math.sin(a));an=np.sort(rng.uniform(0,6.28,k));p=np.stack([c[0]+np.cos(an)*s*rng.uniform(.6,1.1,k),c[1]+np.sin(an)*s*rng.uniform(.6,1.1,k)],1);poly(m,p,int(rng.integers(80,170)));poly(m,np.vstack([p,p[:1]]),240,2)
    elif el=='light':
        T=np.clip(np.sin(th*rng.integers(9,14)+rng.uniform(0,6))*.5+.5,0,1)**2*(1-rr*.45)
        for _ in range(15):
            c=rng.uniform(40,S-40,2);s=rng.uniform(8,30);poly(m,[c+(0,-s),c+(s*.13,-s*.13),c+(s,0),c+(s*.13,s*.13),c+(0,s),c+(-s*.13,s*.13),c+(-s,0),c+(-s*.13,-s*.13)],255)
    elif el=='dark':
        T=n**1.4
        for _ in range(7):arc(m,(cx+rng.uniform(-90,90),cy+rng.uniform(-90,90)),rng.uniform(200,350),(q:=rng.uniform(0,6.28)),q+rng.uniform(.7,1.5),rng.uniform(8,30))
    elif el=='nature':
        for _ in range(24):
            c=rng.uniform(10,S-10,2);a=rng.uniform(0,6.28);L=rng.uniform(22,58);w=L*.3;t=np.linspace(0,1,14);u=np.array([math.cos(a),math.sin(a)]);v=np.array([-u[1],u[0]]);s=np.sin(np.pi*t)**.8*w
            p=[c+u*L*(q-.5)+v*z for q,z in zip(t,s)]+[c+u*L*(q-.5)-v*z for q,z in zip(t[::-1],s[::-1])];poly(m,p,int(rng.integers(120,235)))
    elif el=='void':
        T=(np.sin(th*3-np.log(rr+.05)*rng.uniform(4,6)+rng.uniform(0,6))*.5+.5)**2*np.clip(1.25-rr,0,1)+n*.25
        for _ in range(60):cv2.circle(m,tuple(int(v) for v in rng.integers(0,S,2)),int(rng.integers(1,4)),255,-1,cv2.LINE_AA)
    return m.astype(np.float32)/255,np.clip(T,0,1)
FULL={}
def crop(i,c,rot=0,flip=False):
    if i not in FULL:FULL.clear();FULL[i]=cv2.imread(f'{R}full-{i}.webp',-1)
    x,y,r=c;k=S/2/r;M=cv2.getRotationMatrix2D((x,y),rot,k);M[:,2]+=np.array([cx-x,cy-y])
    im=FULL[i].astype(np.float32);im[:,:,:3]*=im[:,:,3:]/255
    g=cv2.warpAffine(im,M,(S,S),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);return np.clip(g[:,:,:3],0,255),np.clip(g[:,:,3:]/255,0,1)
def add(b,mask,c,a=1.):return b+mask[...,None]*c*a
def screen(b,x):return 255-(255-np.clip(b,0,255))*(255-np.clip(x,0,255))/255
def make(h,j,f):
    i=h['i'];rng=np.random.default_rng(zlib.crc32(f['k'].encode()));el=f.get('el') or h['el'];hi,mid,deep=map(col,C[el]);ult=f['name'].startswith('奧義') or (j==2 and i>=69)
    line,T=element(el,rng)
    fall=np.clip(1.15-rr*.85,0,1)[...,None]
    b=deep*(.55+.6*fall)+mid*T[...,None]*(.75 if el!='light' else .5)*(.4+.6*fall)
    b=add(b,np.clip(1-rr*1.25,0,1)**1.6,mid,.8);b=screen(b,glow(line,16)[...,None]*mid*1.1);b=screen(b,line[...,None]*hi*.55)
    if ult:
        ray=(np.clip(np.sin(th*rng.integers(14,20)+rng.uniform(0,6)),0,1)**3)*np.clip(rr*1.2-.15,0,1);b=screen(b,ray[...,None]*hi*.6)
    caster=h['cls'] in('mage','priest','summoner')
    if caster or f.get('bo') or f.get('draw'):   # spell circle behind the subject
        k=u8();n=int(rng.integers(5,9));o=rng.uniform(0,6);c0=(S//2,S//2)
        for q,w in ((300,6),(278,2),(222,3)):cv2.circle(k,c0,q,230,w,cv2.LINE_AA)
        pt=[(cx+278*math.cos(o+z*6.2832/n),cy+278*math.sin(o+z*6.2832/n)) for z in range(n)];st=2 if n>4 else 1
        for z in range(n):poly(k,[pt[z],pt[(z+st)%n]],210,3);cv2.circle(k,tuple(int(v) for v in pt[z]),13,255,-1,cv2.LINE_AA)
        for z in range(48):
            v=z*6.2832/48+o;poly(k,[(cx+282*math.cos(v),cy+282*math.sin(v)),(cx+(296 if z%4 else 318)*math.cos(v),cy+(296 if z%4 else 318)*math.sin(v))],220,3)
        k=k.astype(np.float32)/255;b=screen(b,(k+glow(k,10)*1.3)[...,None]*hi*.8)
    rot=float(rng.uniform(-9,9));g,a=crop(i,P[i][j],rot if j<2 else rot*.4)
    # ghosts for multi-hit and dodge
    if (f.get('hits') or 1)>1 or f.get('dg'):
        for q in (2,1):
            M=np.float32([[1,0,-46*q],[0,1,20*q]]);ga=cv2.warpAffine(a[:,:,0],M,(S,S));b=b*(1-ga[...,None]*.5)+(mid*.55+hi*.12)*ga[...,None]*.5
    halo=glow(a[:,:,0],22);b=screen(b,halo[...,None]*(mid*.8+hi*.3)*.95);rim=np.clip(cv2.dilate(a[:,:,0],np.ones((7,7)))-a[:,:,0],0,1);b=screen(b,rim[...,None]*hi*.9)
    lum=1.12 if el!='light' else 1.0;b=b*(1-a)+np.clip(g*lum,0,255)
    b=b*(1-a*.10)+mid*a*.10
    # foreground: what the card does
    m=u8();fc=hi
    if f.get('ar'):
        fc=np.array([255,226,150],np.float32) if el in('earth','fire','light') else np.array([255,240,190],np.float32)
        for q in range(-7,8):
            for z in range(-7,8):
                X=cx+q*62+(z%2)*31;Y=cy+z*54;d=math.hypot(X-cx,Y-cy)
                if 175<d<345:
                    p=[(X+34*math.cos(k*math.pi/3+math.pi/6),Y+34*math.sin(k*math.pi/3+math.pi/6)) for k in range(7)];poly(m,p,int(60+170*min(1,(d-160)/160)),3)
        cv2.circle(m,(S//2,S//2),292,255,7,cv2.LINE_AA);cv2.circle(m,(S//2,S//2),276,120,3,cv2.LINE_AA)
    elif f.get('heal'):
        fc=np.array([190,255,210],np.float32)
        for _ in range(9):
            x,y=rng.uniform(50,S-50),rng.uniform(50,S-50);s=rng.uniform(14,34);w=s*.32
            if math.hypot(x-cx,y-cy)>170:poly(m,[(x-w,y-s),(x+w,y-s),(x+w,y-w),(x+s,y-w),(x+s,y+w),(x+w,y+w),(x+w,y+s),(x-w,y+s),(x-w,y+w),(x-s,y+w),(x-s,y-w),(x-w,y-w)],235)
        arc(m,(cx,cy+60),270,.2,2.9,20,.4)
    elif f.get('bo') and not f.get('d'):
        for q in range(3):
            y=S-70-q*76;w=130-q*22;poly(m,[(cx-w,y),(cx,y-62),(cx+w,y),(cx+w,y+24),(cx,y-36),(cx-w,y+24)],235-q*55)
    elif f.get('ps') and not (f.get('d',0)>3):
        fc=np.array([110,255,150],np.float32)
        for _ in range(26):
            c=(int(rng.integers(20,S-20)),int(rng.integers(S//2-60,S-10)));s=int(rng.integers(6,30));cv2.circle(m,c,s,190,3,cv2.LINE_AA);cv2.circle(m,(c[0]-s//3,c[1]-s//3),max(2,s//5),255,-1,cv2.LINE_AA)
    elif f.get('d'):
        n=min(3,f.get('hits') or 1);A=rng.uniform(-.9,-.3)
        if f.get('pierce') or h['cls'] in('archer','gunslinger'):
            for q in range(n if n>1 else 1):
                off=(q-(n-1)/2)*105;u=np.array([math.cos(A),math.sin(A)]);v=np.array([-u[1],u[0]]);c=np.array([cx,cy])+v*(off+130);poly(m,[c-u*420,c+v*4,c+u*330+v*13,c+u*400,c+u*330-v*13,c-v*4],245)
        else:
            if not caster:
                A=rng.uniform(0,6.28);R0=rng.uniform(300,420);sp=rng.uniform(1.0,1.5)
                for q in range(n):
                    off=(q-(n-1)/2)*85;d=np.array([math.cos(A),math.sin(A)]);c=np.array([cx,cy])-d*(R0-rng.uniform(150,215)-off);arc(m,c,R0,A-sp/2+q*.08,A+sp/2+q*.08,46 if ult else 34)
    m=m.astype(np.float32)/255;front=1-.72*a if (f.get('d') and not f.get('ar')) else np.ones_like(a);b=screen(b,glow(m,14)[...,None]*mid*1.2*front);b=screen(b,m[...,None]*fc*.86*front)
    sp=u8()
    for _ in range(34 if ult else 16):cv2.circle(sp,tuple(int(v) for v in rng.integers(0,S,2)),int(rng.integers(1,5)),255,-1,cv2.LINE_AA)
    sp=sp.astype(np.float32)/255;b=screen(b,(sp+glow(sp,6)*1.5)[...,None]*hi)
    b=b*np.clip(1.32-rr*.62,.35,1)[...,None]
    return cv2.resize(np.clip(b,0,255).astype(np.uint8),(OUT,OUT),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    os.makedirs(R+'skill',exist_ok=True);D=json.load(open('/tmp/decks.json'));only=set(map(int,sys.argv[1:]))
    for h in D:
        if only and h['i'] not in only:continue
        for j,f in enumerate(h['k']):cv2.imwrite(f"{R}skill/{f['k']}.webp",make(h,j,f),[cv2.IMWRITE_WEBP_QUALITY,84])
