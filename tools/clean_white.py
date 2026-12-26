"""Remove leftover white backdrop trapped between hair/cloth. usage: clean_white.py id  (uses KEEP boxes: real white things)"""
import cv2,numpy as np,sys
R='/home/claude/class-duel/'
KEEP={69:[(0,1000,290,2048),(555,560,650,760),(640,604,700,760),(700,660,765,760),(660,850,770,1130),(462,500,560,900),(500,340,612,440),(700,1290,1024,1900),(340,860,600,1110),(330,1440,460,1800),(590,1440,740,2010)]}
def clean(f,keep,sc=1.):
    im=cv2.imread(f,-1).astype(np.float32);c=im[:,:,:3];a=im[:,:,3]
    mn=c.min(2);sat=c.max(2)-mn
    core=((mn>226)&(sat<20)&(a>20)).astype(np.uint8)
    for x0,y0,x1,y1 in keep:core[int(y0*sc):int(y1*sc),int(x0*sc):int(x1*sc)]=0
    n,l,st,_=cv2.connectedComponentsWithStats(core,connectivity=8);g=np.zeros_like(core)
    for k in range(1,n):
        if st[k,4]>=22*sc*sc:g[l==k]=1
    # soft edge: near the white area, lift alpha by how much white is mixed in, and take the white back out of the colour
    near=cv2.dilate(g,np.ones((7,7),np.uint8))>0
    w=np.clip((mn-120)/(238-120),0,1)*(sat<110);w=np.where(near,w,0);w=np.where(g>0,1,w)
    na=a*(1-w);dark=np.clip((c-255*w[...,None])/np.maximum(1-w[...,None],.12),0,255)
    out=np.where(near[...,None],np.where((1-w)[...,None]>.05,dark,np.array([90,45,35],np.float32)),c)
    im[:,:,:3]=out;im[:,:,3]=na;return im.astype(np.uint8),int(g.sum())
if __name__=='__main__':
    i=int(sys.argv[1]);o,n=clean(f'{R}full-{i}.webp',KEEP[i]);print('white px',n);cv2.imwrite('/tmp/c.png',o)
    a=o[:,:,3:]/255.;v=(o[:,:,:3]*a+np.array([90,60,110])*(1-a)).astype(np.uint8);cv2.imwrite('/tmp/c.jpg',v[340:1850,180:1024])
