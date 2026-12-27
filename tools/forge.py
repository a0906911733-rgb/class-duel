"""Weapon renderer: any silhouette becomes bevelled, reflecting metal or crystal, then light effects and a backdrop."""
import numpy as np,cv2,math
S=130;LW,LH=1430,2210;CX,CY=LW/2,LH/2          # local canvas: x -5.5..5.5, y -8.5..8.5 (y up)
OW,OH=1296,1440                                  # card at 2x
F=np.float32
def hexc(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],F)**2.2
_nz={}
def noise(h,w,cell,seed=0,oct=4):
    k=(h,w,cell,seed,oct)
    if k in _nz:return _nz[k]
    r=np.random.default_rng(seed);o=np.zeros((h,w),F);a=1;t=0
    for i in range(oct):
        c=max(2,cell/2**i);g=r.random((int(h/c)+3,int(w/c)+3)).astype(F);o+=a*cv2.resize(g,None,fx=c,fy=c,interpolation=cv2.INTER_CUBIC)[:h,:w];t+=a;a*=.5
    if len(_nz)>30:_nz.clear()
    _nz[k]=o/t;return _nz[k]
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s) if s<9 else cv2.resize(cv2.GaussianBlur(cv2.resize(a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),s/4),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR)
# ---- geometry ----
def cat(p,n=14,closed=False):
    p=np.array(p,float);q=np.vstack([p[-1],p,p[:2]]) if closed else np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        t=np.linspace(0,1,n,endpoint=False)[:,None];a,b,c,d=q[i-1:i+3];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.vstack(o+([] if closed else [p[-1:]]))
def path(*seg):
    """points; a list inside is a smooth curve, a tuple is a corner"""
    o=[]
    for s in seg:o.extend(cat(s).tolist() if isinstance(s,list) else [s])
    return np.array(o,float)
def mir(p):p=np.array(p,float);return np.vstack([p,(p*[-1,1])[::-1]])
flip=lambda p:np.array(p,float)*[-1,1]
def turn(p,a,o=(0,0),s=1):
    a=math.radians(a);p=(np.array(p,float))*s;c,d=math.cos(a),math.sin(a);return np.stack([p[:,0]*c-p[:,1]*d+o[0],p[:,0]*d+p[:,1]*c+o[1]],1)
def stroke(p,w,n=60):
    """variable-width ribbon along a smooth path; w = widths spread along it"""
    p=cat(p,24) if len(p)>2 else np.linspace(p[0],p[1],n);p=np.array(p,float);d=np.gradient(p,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;t=np.linspace(0,1,len(p));ww=np.interp(t,np.linspace(0,1,len(w)),w)[:,None]/2;m=np.stack([-d[:,1],d[:,0]],1);return np.vstack([p+m*ww,(p-m*ww)[::-1]])
def spike(o,a,L,w,bend=0,base=.6):
    t=np.linspace(0,1,9);a0=math.radians(a);pts=[np.array(o,float)]
    for i in range(1,9):b=a0+math.radians(bend)*t[i];pts.append(pts[-1]+np.array([math.cos(b),math.sin(b)])*L/8)
    return stroke(pts,[w*base,w,w*.86,w*.52,0])
def ngon(c,r,n,a=0,r2=None):
    k=n*(2 if r2 else 1);t=np.radians(a)+np.arange(k)*2*np.pi/k;R=np.where(np.arange(k)%2==0,r,r2 or r);return np.stack([c[0]+np.cos(t)*R,c[1]+np.sin(t)*R],1)
circ=lambda c,r:ngon(c,r,72)
def ring(c,r,w,a0=0,a1=360,taper=False):
    t=np.radians(np.linspace(a0,a1,90));p=np.stack([c[0]+np.cos(t)*r,c[1]+np.sin(t)*r],1);u=np.linspace(0,1,90);W=w*(np.sin(np.pi*u)**.6 if taper else np.ones(90));d=(p-np.array(c))/r;return np.vstack([p+d*W[:,None]/2,(p-d*W[:,None]/2)[::-1]])
# ---- materials: base colour, roughness of reflections, own light ----
M=dict(steel=('#c9d3e2',1),white=('#fff8ea',1),dark=('#3a3f52',.9),black=('#1c1b28',.95),gold=('#ffb83d',1.05),rose=('#ff9a72',1),bronze=('#b9743a',.95),copper=('#e0683a',1),bone=('#e8dcc0',.6),wood=('#6b3d20',.45),darkwood=('#3a2230',.45),leather=('#4a2a22',.3),iron=('#7d879a',.85),jade=('#3fbf8a',.8),red=('#a3142a',.9),blue=('#2456c8',.9),violet=('#5a2bb8',.9),green=('#1f7a48',.85),stone=('#8d7a63',.35),paper=('#f4e6c4',.25))
DIFF=[0]
class Forge:
    def __init__(s,el,rot=-38,seed=1):
        s.c=np.zeros((LH,LW,3),F);s.a=np.zeros((LH,LW),F);s.g=np.zeros((LH,LW,3),F);s.el=[hexc(x) for x in el];s.rot=math.radians(rot);s.seed=seed;s.n=0
    def mask(s,ps,hole=()):
        m=np.zeros((LH,LW),np.uint8);ps=ps if isinstance(ps,list) else [ps]
        for p in ps:q=np.array(p,float);cv2.fillPoly(m,[np.round(np.stack([CX+q[:,0]*S,CY-q[:,1]*S],1)*16).astype(np.int32)],255,cv2.LINE_AA,4)
        for p in (hole if isinstance(hole,(list,tuple)) else [hole]):q=np.array(p,float);cv2.fillPoly(m,[np.round(np.stack([CX+q[:,0]*S,CY-q[:,1]*S],1)*16).astype(np.int32)],0,cv2.LINE_AA,4)
        return m
    def env(s,rx,ry,rz):
        """a dark studio with a large key light, a strip light and a coloured rim; returns white and coloured parts"""
        c,d=math.cos(s.rot),math.sin(s.rot);x,y=rx*c-ry*d,rx*d+ry*c;ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
        key=ss(.42,.9,x*-.56+y*.66+rz*.5)*1.02;strip=ss(.75,.93,x*.62+y*.42+rz*.66)*.8;sky=.06+.27*ss(-.3,.95,y);hz=1-.62*ss(.22,0,np.abs(y+.12))*ss(1,.4,rz)
        return (sky+key+strip)*hz,ss(.35,.98,x*.72-y*.62+rz*.25)*1.25
    def part(s,ps,mat='steel',prof='bevel',w=.16,slope=1.0,hole=(),grooves=None,gd=.05,gem=None,shadow=1,tex=0,hammer=0,inset=0,glow=0,wrap=0,tint=None,mask=None):
        m=s.mask(ps,hole) if mask is None else mask
        if inset:d=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,cv2.DIST_MASK_PRECISE);m=(np.clip(d-inset*S+.5,0,1)*255).astype(np.uint8)
        ys,xs=np.where(m>0)
        if not len(ys):return m
        P=26;y0,y1,x0,x1=max(0,ys.min()-P),min(LH,ys.max()+P),max(0,xs.min()-P),min(LW,xs.max()+P);sl=(slice(y0,y1),slice(x0,x1));q=m[sl];al=q.astype(F)/255;H,W=q.shape;s.n+=1
        d=cv2.distanceTransform((q>127).astype(np.uint8),cv2.DIST_L2,cv2.DIST_MASK_PRECISE);ww=w*S
        if prof=='ridge':h=d*slope
        elif prof=='round':h=np.sqrt(np.clip(1-(1-np.clip(d/ww,0,1))**2,0,1))*ww*slope
        else:h=np.minimum(d,ww)*slope
        h=bl(h.astype(F),1.5)
        gr=None
        if grooves:
            gm=np.zeros((H,W),np.uint8)
            for g in grooves:
                pts,t=(g if isinstance(g,tuple) else (g,.05));k=np.array(pts,float);cv2.polylines(gm,[np.round(np.stack([CX+k[:,0]*S-x0,CY-k[:,1]*S-y0],1)*16).astype(np.int32)],False,255,max(1,round(t*S)),cv2.LINE_AA,4)
            gr=bl(gm.astype(F)/255,1.1)*al;h=h-gr*gd*S
        yy,xx=np.mgrid[y0:y1,x0:x1].astype(F);u=(xx-CX)/S;v=(CY-yy)/S
        if wrap:h=h+np.abs(np.sin((v*1.0+u*.9)*math.pi/wrap))**.6*wrap*S*.22*np.clip(d/9,0,1)
        if hammer:h=h+(noise(H,W,34,s.seed+s.n,3)-.5)*hammer*26*np.clip(d/8,0,1)
        gy,gx=np.gradient(h);nx,ny=-gx,gy;nz=1/np.sqrt(nx*nx+ny*ny+1);nx*=nz;ny*=nz
        base,ro=M.get(mat,('#ffffff',1));base=hexc(tint or base);n1=noise(H,W,60,s.seed+s.n*3,4)-.5
        rx=2*nz*nx+u*.13+n1*.22;ry=2*nz*ny+v*.075+n1*.3;rz=2*nz*nz-1
        e,rim=s.env(rx,ry,rz);cav=np.clip((bl(h,7)-h)/9,-1,1);edge=np.clip(-(bl(h,1.2)-bl(h,3.2)),-1,1)
        if gem:
            r=np.random.default_rng(s.seed*7+s.n);k=min(34,max(5,int(len(ys)/ (S*S)*7)));cx,cy=r.integers(0,W,k),r.integers(0,H,k);sd=np.full((H,W),255,np.uint8);sd[cy,cx]=0;_,lb=cv2.distanceTransformWithLabels(sd,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);lab=np.minimum(lb-1,k-1);rn=r.normal(size=(k,2))*.32
            e2,rim2=s.env(rx+rn[lab,0],ry+rn[lab,1],rz);c0,c1=hexc(gem[0]),hexc(gem[1]);core=np.clip(d/(d.max()+1e-6),0,1);f=np.clip(.16+.55*e2+.38*core+rn[lab,0]*.5,0,1.6)[...,None]
            col=c0*(1-np.clip(f,0,1))+c1*np.clip(f,0,1)+np.clip(e2-.95,0,1)[...,None]*1.1+rim2[...,None]*s.el[0]*.35;col+=np.clip(3.2-d,0,3.2)[...,None]/3.2*c1*.8
            s.g[sl]=s.g[sl]*(1-al[...,None])+c1*(al*(.10+.30*f[...,0]*(gem[2] if len(gem)>2 else 1)))[...,None]
        else:
            col=base*(e*ro+.05)[...,None]+rim[...,None]*s.el[0]*(.75*ro+.1)+np.clip(e-.98,0,1)[...,None]*.9*ro
            col*=(1-.75*np.clip(cav,0,1))[...,None];col+=np.clip(edge*1.1,0,1)[...,None]*(base*.5+.42)*ro
            if DIFF[0]:col+=base*(DIFF[0]*max(0,1-ro)*(.75+.35*nz*0+.5*(-nx*.5+ny*.6)))[...,None]
            if tex:col*=(1+(noise(H,W,24,s.seed+s.n*5,5)-.5)*tex*2)[...,None]
            s.g[sl]*=(1-al)[...,None]
        if grooves and glow:
            gcol=s.el[1];s.g[sl]+=gcol*(gr*glow)[...,None];col=col*(1-gr[...,None])+(gcol*1.2+.45)*gr[...,None]
        if shadow:
            sh=np.zeros((H,W),F);sh[6:,4:]=al[:-6,:-4];sh=np.maximum(bl(sh,7)*.8,bl(al,2.4)*1.0)[...,None]*shadow;s.c[sl]*=1-np.clip(sh,0,1)*.88
        s.c[sl]=s.c[sl]*(1-al[...,None])+np.clip(col,0,6)*al[...,None];s.a[sl]=np.maximum(s.a[sl],al);return m
    def plated(s,ps,outer='steel',trim='gold',inner='black',e=.1,t=.05,w=.12,hole=(),grooves=None,glow=1.2,slope=1.0,prof='bevel',gw=None):
        """edge metal, thin precious trim, dark inlay with glowing engraving"""
        m=s.part(ps,outer,prof,w,slope,hole);s.part(None,trim,'round',t*.6,1,mask=m,inset=e);s.part(None,inner,prof,gw or w,slope*.7,mask=m,inset=e+t,grooves=grooves,glow=glow);return m
    def gem(s,c,r,n=6,a=30,setting='gold',col=None,ry=1.35):
        q=(ngon((0,0),r,n,a)*[1,ry])+np.array(c);s.part(q*1.0+(q-np.array(c))*.34,setting,'round',r*.22);s.part(q,'white','ridge',1,1.1,gem=col or s.gc)
    def light(s,ps,col=None,k=1,b=0):
        m=bl(s.mask(ps).astype(F)/255,max(.8,b*S));c=s.el[1] if col is None else hexc(col);s.g+=c*(m*k)[...,None];s.c+=(c*.8+.35)*(np.clip(m*k,0,1))[...,None];s.a=np.maximum(s.a,np.clip(m*k,0,1))
# ---- card ----
def _place(f,ang,s,off,persp,mirror,k=1,only_a=False):
    a=math.radians(ang);c,d=math.cos(a),math.sin(a);src=np.float32([[0,0],[LW,0],[LW,LH],[0,LH]]);dst=[]
    for x,y in src:
        X,Y=(x-CX)*s*(-1 if mirror else 1),(y-CY)*s;z=max(.4,1-persp*(Y/(LH*s/2)));X*=z;dst.append([(OW/2+off[0]+X*c-Y*d)*k,(OH/2+off[1]+X*d+Y*c)*k])
    T=cv2.getPerspectiveTransform(src,np.float32(dst));w=lambda q:cv2.warpPerspective(q,T,(int(OW*k),int(OH*k)),flags=cv2.INTER_AREA if s*k<.5 else cv2.INTER_LINEAR);return w(f.a) if only_a else (w(f.c),w(f.a),w(f.g))
def place(f,ang=-38,scale=1,off=(0,0),persp=.16,mirror=False,fit=.93):
    """rotate into the card with a little perspective, then scale and centre so nothing important leaves the frame"""
    s=.7;o=(0.,0.)
    for _ in range(3):
        a=_place(f,ang,s,o,persp,mirror,.2,True);ys,xs=np.where(a>.2);x0,x1,y0,y1=xs.min()*5,xs.max()*5,ys.min()*5,ys.max()*5;k=min(OW*fit/(x1-x0),OH*fit/(y1-y0))
        cx,cy=(x0+x1)/2-OW/2,(y0+y1)/2-OH/2;o=((o[0]-cx)*k,(o[1]-cy)*k);s*=k
    return _place(f,ang,s*scale,(o[0]*scale+off[0],o[1]*scale+off[1]),persp,mirror)
def over(b,t):
    k=t[1][...,None];sh=bl(np.roll(t[1],(14,10),(0,1)),11)[...,None]*.8*(b[1][...,None]>0);return b[0]*(1-sh)*(1-k)+t[0],np.maximum(b[1],t[1]),b[2]*(1-k)+t[2]
def flames(al,col,seed,h=150,k=1,wid=1):
    q=4;a=cv2.resize(al,(OW//q,OH//q),interpolation=cv2.INTER_AREA);H,W=a.shape;yy,xx=np.mgrid[0:H,0:W].astype(F);o=np.zeros_like(a);cur=a.copy();n=int(h/q/1.6)
    for i in range(n):
        nx=noise(H*3,W,26,seed,3)[H-i:2*H-i]-.5;cur=cv2.remap(cur,xx+nx*3.4*wid,yy+1.6,cv2.INTER_LINEAR)*(.985-.035*(noise(H*3,W,14,seed+9,3)[H-i*2:2*H-i*2]>.5));cur=np.clip(cur-.012,0,1);o=np.maximum(o,cur*(1-i/n))
    o=cv2.resize(bl(o,1),(OW,OH),interpolation=cv2.INTER_CUBIC);o=np.clip(o,0,1)
    return (o**1.7)[...,None]*col*k+(o**5)[...,None]*k*.35
def bolt(p,q,r,rough=.24,n=6):
    pts=[np.array(p,float),np.array(q,float)]
    for i in range(n):
        o=[pts[0]]
        for a,b in zip(pts,pts[1:]):d=b-a;o+=[(a+b)/2+np.array([-d[1],d[0]])*r.normal()*rough,b]
        pts=o
    return np.array(pts)
def bolts(col,lines,k=1):
    m=np.zeros((OH,OW),np.uint8)
    for p,w in lines:cv2.polylines(m,[np.round(p*16).astype(np.int32)],False,255,w,cv2.LINE_AA,4)
    m=m.astype(F)/255;return (m[...,None]*(col*.7+.8)+bl(m,4)[...,None]*col*1.6+bl(m,16)[...,None]*col*2.2)*k
def backdrop(el,seed,rank):
    yy,xx=np.mgrid[0:OH,0:OW].astype(F);u,v=(xx-OW/2)/OW,(yy-OH/2)/OH;r=np.sqrt(u*u+v*v*1.1);a=noise(OH,OW,420,seed,6);b=noise(OH,OW,260,seed+5,6);sm=np.clip((a-.42)*3.2,0,1)*np.clip(1.25-r*1.7,0,1);D=u*.79+v*.61;beam=np.exp(-(D/.17)**2)
    c=el[2]*(.10+.55*np.clip(1-r*1.75,0,1)**1.6)[...,None]+el[0]*(sm*.34*b*1.6)[...,None]+el[0]*(beam*np.clip(1-r*1.5,0,1)*(.12+.05*rank))[...,None];g=c.mean(2,keepdims=True);return ((c*.85+g*.15)*.5).astype(F)
def sparks(col,seed,n,kind='ember'):
    r=np.random.default_rng(seed);m=np.zeros((OH,OW),F)
    for _ in range(n):
        x,y=r.uniform(0,OW),r.uniform(0,OH);s=r.random()**3*7+1.5;L=np.zeros((OH,OW),np.uint8) if 0 else None;a=r.uniform(-.5,.5)-.9;l=s*(r.uniform(1,5) if kind=='ember' else 1);p=np.array([[x,y],[x+math.cos(a)*l,y+math.sin(a)*l]])
        cv2.line(m,tuple(int(v) for v in p[0]),tuple(int(v) for v in p[1]),float(r.uniform(.35,1)),max(1,int(s*.8)),cv2.LINE_AA)
    far=bl(m,1.3);return far[...,None]*(col+.25)*1.2+bl(m,9)[...,None]*col*1.6
def shards(el,seed,n,kind='shard'):
    """small lit chips of crystal, rock, leaf or petal around the weapon"""
    r=np.random.default_rng(seed);c=np.zeros((OH,OW,3),F);A=np.zeros((OH,OW),F)
    for _ in range(n):
        t=r.uniform(0,6.28);R=r.uniform(.30,.56);x,y=OW/2+math.cos(t)*R*OW,OH/2+math.sin(t)*R*OH;s=r.random()**2*46+12;a=r.uniform(0,6.28)
        if kind=='leaf':p=turn(cat([(0,-1),(.42,0),(0,1.1),(-.42,0)],8,True),math.degrees(a),(x,y),s)
        else:k=r.integers(4,6);p=turn(ngon((0,0),1,k)*[.42,1.1]+r.normal(size=(k,2))*.13,math.degrees(a),(x,y),s)
        ce=p.mean(0);f=np.zeros((OH,OW),np.uint8);bb=np.clip([p[:,0].min()-4,p[:,1].min()-4,p[:,0].max()+4,p[:,1].max()+4],0,[OW,OH,OW,OH]).astype(int)
        if bb[2]-bb[0]<6 or bb[3]-bb[1]<6:continue
        tl=np.zeros((bb[3]-bb[1],bb[2]-bb[0],3),F);ta=np.zeros(tl.shape[:2],np.uint8);o=np.array(bb[:2])
        for i in range(len(p)):
            tri=np.array([p[i],p[(i+1)%len(p)],ce])-o;d=(p[i]+p[(i+1)%len(p)])/2-ce;l=max(0,(-d[0]*.55-d[1]*.8)/(np.linalg.norm(d)+1e-6));v=el[2]*.35+el[0]*(.05+.75*l)+el[1]*l**2*.55;cv2.fillPoly(tl,[np.round(tri).astype(np.int32)],[float(q) for q in v],cv2.LINE_AA)
        cv2.fillPoly(ta,[np.round(p-o).astype(np.int32)],255,cv2.LINE_AA);k=ta.astype(F)/255
        if s>44:k=bl(k,3);tl=bl(tl,3)
        q=(slice(bb[1],bb[3]),slice(bb[0],bb[2]));c[q]=c[q]*(1-k[...,None])+tl*k[...,None];A[q]=np.maximum(A[q],k)
    return c,A
def finish(bg,lay,add,el,path,rank):
    c,a,g=lay;halo=bl(a,46)[...,None]*el[0]*.34+bl(a,13)[...,None]*el[0]*.26;im=(bg+halo)*(1-a[...,None])+c+add;lum=g+add*.5+np.clip(c-1.35,0,2)*.4
    im=im+lum*.22+bl(lum,5)*.5+bl(lum,18)*.48+bl(lum,60)*.42
    yy,xx=np.mgrid[0:OH,0:OW].astype(F);r=np.sqrt(((xx-OW/2)/OW)**2+((yy-OH/2)/OH)**2);im*=(1-np.clip(r-.36,0,1)*1.9)[...,None].clip(.1)
    im*=1.12;im=np.clip((im*(2.51*im+.03))/(im*(2.43*im+.59)+.14),0,1)**(1/2.2);im=im+(np.random.default_rng(1).random((OH,OW,1)).astype(F)-.5)*.012
    o=cv2.resize(np.clip(im,0,1),(OW//2,OH//2),interpolation=cv2.INTER_AREA);o=np.clip(o+(o-cv2.GaussianBlur(o,(0,0),1.1))*.45,0,1);cv2.imwrite(path,(o[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
