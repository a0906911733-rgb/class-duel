"""Clean trapped white backdrop for the redrawn heroes, then rebuild their busts from the cleaned art."""
import cv2,numpy as np,sys
sys.path.insert(0,'/home/claude/tools');import clean_white as cw
R='/home/claude/class-duel/';A=(0,0,1024,2048)
def outside(*inc):  # keep everything except these boxes
    m=np.ones((2048,1024),bool)
    for x0,y0,x1,y1 in inc:m[y0:y1,x0:x1]=False
    return m
KEEP={87:[(60,1180,360,1420),(230,1290,860,1930),(600,380,860,660),(790,1500,1024,2048)],78:[(524,552,545,575),(512,566,545,590),(503,580,545,606),(428,760,455,800),(445,350,560,450),(530,790,602,862),(280,900,420,1250),(450,600,640,720)],90:[],
 2:[(555,600,650,705),(290,680,510,910),(715,470,1024,688),(870,688,1024,760),(730,745,1024,1640),(30,1500,530,1930),(30,950,250,1130),(90,1270,260,1500),(690,1640,740,1720),(750,280,1024,470)],
 38:[(0,1010,1024,2048),(325,585,480,705),(430,870,600,1010),(180,700,500,840),(20,340,75,800),(180,430,280,800),(60,330,160,480)],91:[(340,600,522,692),(535,1440,605,1570),(270,1700,392,1870),(430,900,522,1040),(150,330,230,430)],70:[],0:[],39:[(560,1380,1024,1950)],
 97:outside((740,528,940,625)),88:outside((228,840,322,1130),(575,1330,612,1425),(905,1085,962,1170),(855,975,925,1065))}
def gray(i):a=i[:,:,3:]/255.;return cv2.cvtColor((i[:,:,:3]*a+90*(1-a)).astype(np.uint8),cv2.COLOR_BGR2GRAY)
def crop_of(raw,b):
    F=cv2.copyMakeBorder(gray(raw),60,60,200,200,cv2.BORDER_CONSTANT,value=90);b=gray(b);best=(0,)
    for st,rng in((12,range(300,1240,12)),(2,None)):
        for w in rng or range(best[1]-12,best[1]+13,2):
            k=.25 if st>2 else .5;z=w/512;t=cv2.resize(b,(int(w*k),int(640*z*k)),interpolation=cv2.INTER_AREA);f=cv2.resize(F,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
            if t.shape[1]>f.shape[1] or t.shape[0]>f.shape[0]:continue
            _,v,_,l=cv2.minMaxLoc(cv2.matchTemplate(f,t,cv2.TM_CCOEFF_NORMED))
            if v>best[0] or (st==2 and k==.5 and len(best)==4 and best[0]<v+.003 and v>best[0]):best=(v,w,l[0]/k-200,l[1]/k-60)
        if st>2:best=(0,)+best[1:]
    return best
def run(i):
    raw=cv2.imread(f'{R}full-{i}.webp',-1);k=KEEP[i]
    if isinstance(k,np.ndarray):
        im=raw.copy();cv2.imwrite('/tmp/_t.png',im);o,n=cw.clean('/tmp/_t.png',[]);o[k]=raw[k]
    else:o,n=cw.clean(f'{R}full-{i}.webp',k)
    if i==97:
        y0,y1,x0,x1=1290,1425,412,505;p=o[y0:y1,x0:x1];c=p[:,:,:3].astype(int);bad=((p[:,:,3]<252)|((c.min(2)>226)&(c.max(2)-c.min(2)<20))).astype(np.uint8)
        yy,xx=np.mgrid[y0:y1,x0:x1];bad&=(((xx-460)/34.)**2+((yy-1355)/58.)**2<1).astype(np.uint8);bad=cv2.dilate(bad,np.ones((9,9)));p[:,:,:3]=cv2.inpaint(p[:,:,:3].copy(),bad,7,cv2.INPAINT_TELEA);p[:,:,3][bad>0]=255
    _,w,x,y=crop_of(raw,cv2.imread(f'{R}bust-{i}.webp',-1));print(i,'white',n,'bust match %.3f'%_,w,x,y)
    cv2.imwrite(f'{R}full-{i}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,91])
    f=o.astype(np.float32);f[:,:,:3]*=f[:,:,3:]/255
    for nm,W in((f'bust-{i}.webp',512),(f'hd/bust-{i}.webp',640)):
        z=W/w;g=cv2.warpAffine(f,np.float32([[z,0,-x*z],[0,z,-y*z]]),(W,W*5//4),flags=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC)
        old=cv2.dilate((cv2.imread(R+nm,-1)[:,:,3]>8).astype(np.uint8),np.ones((9,9)));a=np.maximum(g[:,:,3:],1e-3);g[:,:,:3]=np.where(g[:,:,3:]>.5,g[:,:,:3]*255/a,0);g[:,:,3]*=old
        cv2.imwrite(R+nm,np.clip(g,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
if __name__=='__main__':
    for i in map(int,sys.argv[1:]):run(i)
