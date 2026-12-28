"""Films the opening trailer or an episode: film.py opening|story|ep1..ep5 OUT.mp4 [W H]"""
import sys,base64,subprocess,json,os;from pathlib import Path;from urllib.parse import urlparse;from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path(__file__).parent));root=Path(__file__).resolve().parents[2];FPS=30
PAGE='<meta charset=utf8><body>'+''.join(f'<script src=/{f}></script>' for f in('v3-heroes-data.js','story-script.js','cine.js','tools/film/opening.js','tools/film/silent1.js'))
SETUP="""async(what)=>{CDScript.titles=Object.fromEntries(V3_HEROES_DATA.map(h=>[h.id,h.nameZh.split('・')[0]]));
 if(what==='opening'){await Promise.all(Opening.needs().map(Cine.load));window.go=(g,w,h,t)=>Opening.render(g,w,h,t);return {d:Opening.D}}
 if(what==='silent1'){await Promise.all(Silent.needs().map(Cine.load));window.go=(g,w,h,t)=>Silent.render(g,w,h,t);return {d:Silent.D}}
 if(what==='story'){const F=Cine.openingFilm();await Promise.all(Cine.needs(F).map(Cine.load));window.go=(g,w,h,t)=>Cine.render(g,w,h,F,t);return {d:F.dur+.6,shots:F.shots}}
 const e=+what.slice(2)-1,F={tone:e,shots:[]};let at=0;for(let n=e*5;n<e*5+5;n++)for(const p of ['before','after']){const f=Cine.stageFilm(n,p);for(const s of f.shots){s.at+=at;F.shots.push(s)}at+=f.dur}
 F.shots.push({k:'title',text:'下一集待續',sub:'職業對決',at,d:3});at+=3;await Promise.all(Cine.needs(F).map(Cine.load));window.go=(g,w,h,t)=>Cine.render(g,w,h,F,t);return {d:at,shots:F.shots}}"""
def page(pw):
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome');p=b.new_page()
    def r(x):
        f=root/urlparse(x.request.url).path.strip('/');x.fulfill(path=f) if f.is_file() else x.fulfill(body=PAGE,content_type='text/html')
    p.route('**/*',r);p.goto('http://localhost/');return b,p
def part(a):
    what,out,W,H,f0,f1=a;tmp=out+'.tmp.mp4'
    with sync_playwright() as pw:
        b,p=page(pw);p.evaluate(SETUP,what);p.evaluate("([w,h])=>{window.C=Cine.cv(w,h);window.G=C.getContext('2d',{alpha:false})}",[W,H])
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-vf','scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-crf','20','-preset','veryfast','-g','60','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
        for i in range(f0,f1,10):
            for u in p.evaluate("([a,b,f])=>{const o=[];for(let i=a;i<b;i++){go(G,C.width,C.height,i/f);o.push(C.toDataURL('image/jpeg',.92).slice(23))}return o}",[i,min(f1,i+10),FPS]):ff.stdin.write(base64.b64decode(u))
        ff.stdin.close();assert ff.wait()==0;b.close()
    os.rename(tmp,out);return out
def music(what,info,path):
    if what=='silent1':subprocess.run([sys.executable,str(Path(__file__).parent/'silent1_sound.py'),path],check=True);return
    from sound import Mix,bed,bell,hit,boom,whoosh,glass,shimmer,riser,growl,save
    d=info['d'];m=Mix(d)
    if what=='opening':
        for i in range(3):m.add(bell(174),i,.8,0,.5);m.add(hit(50,.9),i,.8)
        m.add(riser(1.05),2.95,.9);m.add(boom(),4,1.1,0,.3);m.add(glass(),4,.9,0,.4);bed(m,5,8.5,.8);m.add(hit(60),5,.9);m.add(boom(),6.25,.6);m.add(shimmer(),6.4,.6,0,.5)
        m.add(hit(80),8.5,1);bed(m,8.5,10.5,.7,1);m.add(riser(1.3),10.7,.7);m.add(hit(60),10.5,.8);bed(m,12,28,1,1.6,True)
        for i in range(8):m.add(whoosh(),11.85+i*2,.8);m.add(hit(66,.8),12+i*2,.95,0,.3)
        m.add(boom(),26,.6)
        for i in range(16):m.add(hit(90+i*5,.2,.6),28+i*.125,.35+i*.02)
        m.add(riser(2),28,.7);m.add(boom(1.6),30,.8);m.add(bell(174,3),30,.4,0,.6);bed(m,31,39,1,1.4,True);m.add(whoosh(),31.9,.7);m.add(glass(),33,.55);m.add(hit(55,1),33,1.2,0,.4);m.add(hit(70),35,1);m.add(hit(70),36.6,.9)
        from sound import note,mid
        for k,(q,n) in enumerate(((39.2,69),(39.45,72),(39.7,71),(40.2,64),(40.8,69),(41.05,72),(41.3,76),(41.55,75))):m.add(note(mid(n),.5,'pluck'),q,.42,(-.3,.3)[k%2],.3) # the band stops for the delivery man
        m.add(boom(3.4),42.5,1.25,0,.4);m.add(bell(174,4.4),42.5,.8,0,.6);m.add(glass(),42.5,.3);bed(m,42.5,46.3,.9)
    else:
        from sound import sting,SR
        from moods import score
        cues=[]
        for s in info['shots']:
            k=s.get('mood') or 'suspense'
            if not cues or cues[-1][1]!=k:cues.append((s['at'],k))
        score(m,cues,d)
        for i,s in enumerate(info['shots']):
            a=s['at'];k=s.get('k');soft=s.get('mood') in('funny','sad','wonder')
            if k=='title':m.add(boom(3),a+.1,.25 if soft else .6,0,.5);m.add(bell(146.8,5),a+.1,0 if soft else .45,0,.8)
            elif k=='note':m.add(boom(2),a+.05,.28,0,.5)
            elif k=='mob':m.add(growl(1.1),a+.1,.5,0,.6);m.add(hit(46,.9,.1),a+.06,.5,0,.4)
            elif k=='memory':m.add(shimmer(),a,.7,0,.9);m.add(boom(3),a,.45,0,.6)
            elif k=='you':m.add(sting()[:,0],a+.4,1.1,0,.5)
            elif s.get('big') and not soft:m.add(sting()[:,0],a+.1,.5,0,.4)
            else:m.add(whoosh(),max(0,a-.08),.16,0,.4)
    save(m.out(d),path)
if __name__=='__main__':
    what,out=sys.argv[1:3];W,H=(int(x) for x in sys.argv[3:5]) if len(sys.argv)>4 else (1080,1920)
    with sync_playwright() as pw:b,p=page(pw);info=p.evaluate(SETUP,what);b.close()
    if len(sys.argv)>5: # film.py ep1 OUT.mp4 W H OLD.mp4 -> new sound on old pictures
        music(what,info,f'/tmp/{what}.m4a');subprocess.run(['ffmpeg','-y','-v','error','-i',sys.argv[5],'-i',f'/tmp/{what}.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',out],check=True);print(out,info['d'],'sound only');sys.exit()
    n=round(info['d']*FPS);mid=n//2;parts=[(what,f'/tmp/{what}_{i}.mp4',W,H,a,b) for i,(a,b) in enumerate(((0,mid),(mid,n)))]
    with ProcessPoolExecutor(2) as ex:fs=list(ex.map(part,parts))
    open(f'/tmp/{what}.txt','w').write(''.join(f"file '{f}'\n" for f in fs));music(what,info,f'/tmp/{what}.m4a')
    subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',f'/tmp/{what}.txt','-i',f'/tmp/{what}.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',out],check=True);print(out,info['d'],n)
