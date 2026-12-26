"""Motion masks for live heroes. R=hair, G=cloth, B=energy/water. 256x512, soft weights 0 at the root to 1 at the tip."""
import cv2,numpy as np,os
R='/home/claude/class-duel/'
def poly(p):m=np.zeros((2048,1024),np.uint8);cv2.fillPoly(m,[np.array(p,np.int32)],1);return m.astype(np.float32)
yy,xx=np.mgrid[0:2048,0:1024].astype(np.float32)
def ramp(root,L,g=1.3):return np.clip(np.hypot(xx-root[0],yy-root[1])/L,0,1)**g
def seg(a,b,L,g=1.3):  # distance from an attachment line
    a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((xx-a[0])*d[0]+(yy-a[1])*d[1])/(d@d),0,1);return np.clip(np.hypot(xx-a[0]-t*d[0],yy-a[1]-t*d[1])/L,0,1)**g
S={69:dict(
 hair=[([(570,380),(640,440),(700,500),(1024,540),(1024,1030),(840,1010),(815,890),(790,800),(765,745),(715,640),(640,565),(585,520)],ramp((590,470),430)),
       ([(330,600),(440,610),(400,650),(385,730),(330,740)],ramp((440,610),110)),
       ([(392,440),(425,450),(425,560),(480,600),(400,640),(385,520)],ramp((430,440),260))],
 cloth=[([(770,810),(850,820),(1024,1000),(1024,1230),(700,1260),(690,1130),(730,1040),(760,950)],seg((770,800),(720,1130),330)),
        ([(600,1130),(720,1190),(1024,1260),(1024,1920),(790,1920),(740,1700),(730,1480),(660,1440),(560,1300)],seg((560,1180),(690,1560),430)),
        ([(320,1090),(300,1330),(345,1480),(350,1660),(310,1840),(190,1830),(190,1560),(230,1260)],seg((330,1080),(345,1430),420)),
        ([(470,1440),(570,1500),(600,1800),(560,1790),(470,1660)],seg((480,1330),(570,1440),380))],
 water=[([(0,1000),(290,1000),(290,1180),(250,1560),(140,1740),(340,1960),(320,2000),(0,2000)],np.clip((yy-1040)/260,0,1))],
 blade=((225,1060),(70,1900),75),
 still=[[(300,860),(620,860),(640,1100),(600,1480),(450,1490),(330,1450),(330,1100)],[(560,560),(640,570),(760,745),(760,870),(775,1000),(720,1160),(620,1170),(620,1000),(560,760)],[(340,1470),(470,1470),(450,1920),(330,1920)],[(575,1490),(700,1480),(745,2010),(630,2010)]])}
def build(i):
    s=S[i];ch=[]
    st=np.zeros((2048,1024),np.float32)
    for p in s['still']:st=np.maximum(st,poly(p))
    st=cv2.GaussianBlur(st,(0,0),12)
    for k in('hair','cloth','water'):
        m=np.zeros((2048,1024),np.float32)
        for p,w in s[k]:m=np.maximum(m,poly(p)*w)
        if k!='water':m=m*(1-st)
        if k=='water' and s.get('blade'):
            a,b,r=s['blade'];m*=np.clip(.25+.75*seg(a,b,r,2.),0,1)  # keep the blade itself nearly rigid
        m=cv2.GaussianBlur(m,(0,0),16 if k!='water' else 9);ch.append(m)
    o=np.clip(np.dstack(ch[::-1])*255,0,255).astype(np.uint8);os.makedirs(R+'anim',exist_ok=True)
    cv2.imwrite(f'{R}anim/m-{i}.png',cv2.resize(o,(256,512),interpolation=cv2.INTER_AREA))
    f=cv2.imread(f'{R}full-{i}.webp',-1);a=f[:,:,3:]/255.;v=f[:,:,:3]*a*.55+o*.6;cv2.imwrite('/tmp/mask.jpg',cv2.resize(np.clip(v,0,255).astype(np.uint8),(512,1024)))
if __name__=='__main__':
    for i in S:build(i)
