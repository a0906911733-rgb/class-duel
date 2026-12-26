"""import_hero.py: turn redrawn full-body PNGs into the game's full/bust/hd art. JOBS: id: (upload, face_x, head_top, crop_w)"""
import cv2,numpy as np,json,re,sys
R='/home/claude/class-duel/';U='/mnt/user-data/uploads/'
def clean(im):
    a=im[:,:,3].astype(np.float32);a=np.clip((a-14)*255/(242-14),0,255).astype(np.uint8)
    n,l,s,_=cv2.connectedComponentsWithStats((a>0).astype(np.uint8),connectivity=8)
    big=s[1:,4].max()
    for k in range(1,n):
        if s[k,4]<160:a[l==k]=0
    im=im.copy();im[:,:,3]=a;return im
def premul(im,fn):
    f=im.astype(np.float32);f[:,:,:3]*=f[:,:,3:]/255;f=fn(f);al=np.maximum(f[:,:,3:],1e-3)
    f[:,:,:3]=np.where(f[:,:,3:]>0.5,f[:,:,:3]*255/al,0);return np.clip(f,0,255).astype(np.uint8)
def run(jobs,erase={}):
    p=R+'v3-art-center.js';s=open(p).read();m=re.search(r'\{.*\}',s[s.index('V3_ART_CENTER ='):],re.S)[0];c={int(k):v for k,v in json.loads(re.sub(r'(\{|, ?)(\d+):',r'\1"\2":',m)).items()}
    for i,(f,fx,top,w) in jobs.items():
        im=cv2.imread(U+f+'-image.png',-1)
        for x0,y0,x1,y1 in erase.get(i,[]):im[y0:y1,x0:x1,3]=0
        im=clean(im);ys,xs=np.where(im[:,:,3]>40);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        k=min(982/(x1-x0),1950/(y1-y0));tx=(1024-(x1-x0)*k)/2-x0*k;ty=2003-y1*k
        full=premul(im,lambda g:cv2.warpAffine(g,np.float32([[k,0,tx],[0,k,ty]]),(1024,2048),flags=cv2.INTER_CUBIC))
        cv2.imwrite(f'{R}full-{i}.webp',full,[cv2.IMWRITE_WEBP_QUALITY,90])
        for nm,W in ((f'bust-{i}.webp',512),(f'hd/bust-{i}.webp',640)):
            z=W/w;M=np.float32([[z,0,W/2-fx*z],[0,z,(W*.05)-top*z]])
            b=premul(im,lambda g:cv2.warpAffine(g,M,(W,W*5//4),flags=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC))
            n,l,q,_=cv2.connectedComponentsWithStats((b[:,:,3]>8).astype(np.uint8),connectivity=8);main=1+q[1:,4].argmax()
            for j in range(1,n): # pieces of a weapon cut off by the frame edge look like floating debris
                if j!=main and (q[j,0]<=1 or q[j,0]+q[j,2]>=W-1):b[:,:,3][l==j]=0
            cv2.imwrite(R+nm,b,[cv2.IMWRITE_WEBP_QUALITY,92])
        mass=(full[:,:,3]>40).sum(0);off=round((.5-(mass*np.arange(1024)).sum()/mass.sum()/1024)*100,1);c.pop(i,None)
        if abs(off)>1.5:c[i]=off
    open(p,'w').write(s.replace(m,json.dumps(c)))
