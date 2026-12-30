from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class Serve(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Serve)
Thread(target=server.serve_forever,daemon=True).start()
out=Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"),args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,service_workers='block',locale='zh-TW')
 p.set_default_timeout(12000)
 errors=[]; p.on("pageerror",lambda err:errors.append(str(err)))
 e=p.evaluate
 wait=p.wait_for_timeout
 p.goto('http://127.0.0.1:'+str(server.server_port))
 e('V3I18n.setLang("zh-Hant")')
 def shot(s):
  wait(300)
  p.screenshot(path=out/f'{s}.jpg',quality=93)
  print(s,e("document.body.innerText.slice(-135)"))
 def tap(s):
  l=p.locator(s).first
  l.tap(timeout=14000)
  wait(480)
 wait(480)
 p.emulate_media(reduced_motion='reduce')
 e("ClassDuelV3.mutate(m=>{m.starter=m.guidedOnboardingV1Done=m.tutorialDone=true;m.story={prologueWatched:true};m.owned=[0];m.tour={off:1,skip:1}})")
 p.reload();wait(1500);e("document.querySelector('#opening')?.click()");wait(1800);e("document.querySelector('#cdTour')?.remove()")
 e('V3StoryPlayer.openArchive()')
 tap('[data-notes]')
 shot('fresh')
 assert p.locator('[data-do="memory:4"]').is_disabled()
 e("StoryPlayer.replay(4,'memory')")
 assert not p.locator('#episode').count()
 # Isolated display fixtures only. Never persist quest progress.
 e('S.me.journey={...S.me.journey,open:29,score:Array(30).fill(3)};journal(4)')
 shot('notes')
 tap('[data-do="memory:24"]')
 shot('memory')
 tap('.storySkip')
 tap('[data-do="notes:1"]')
 tap('[data-do="prologue:5"]')
 shot('snow')
 tap('.storySkip')
 for stage in [10,15,20]:
  e("i=>StoryPlayer.replay(i,'before')",stage)
  shot('region'+str(stage))
  if stage!=20:tap('.storySkip')
 tap('.storySkip')
 e('modal.close()')
 for lang in ['zh-Hant','en']:
  e('V3I18n.setLang("'+lang+'")')
  print(lang,e("""()=>{let count=0;
   for(let i=0;i<30;i++) for(let part of i%5===4?['before','after','memory']:['before','after']){
    StoryPlayer.replay(i,part);
    const dlg=document.querySelector('#episode');
    for(const line of DuelStories[i][part]){
     const b=dlg.querySelector('.storyNext');
     const wanted=line.text[ I18n.isEn()?'en':'zh' ];
     if(!wanted||dlg.querySelector('.sceneWords').textContent!==wanted||b.getBoundingClientRect().bottom>innerHeight)throw Error(i+part);
     b.click(); count++;
    }
    if(dlg.isConnected)throw Error('stuck');
   }return count}"""))
 e('V3I18n.setLang("zh-Hant");act("start",{mode:"quest",quest:0,cl:0})')
 wait(850)
 print(e("""()=>{let r=structuredClone(S.room); r.game.enemy.hp=1;
 for(let i=4;i<=24;i+=5){
   r.quest=i;const d=document.createElement('div');d.innerHTML=questBoard(r);
   if(!d.querySelector('.cd-taint .cd-whisper'))throw Error('warning '+i);
 }return 'boss cues OK'}"""))
 # Chinese films must carry every word of the script, in order.
 e('V3I18n.setLang("zh-Hant")')
 print(e("""()=>{let n=0;for(let i=0;i<30;i++)for(const part of i%5===4?['before','after','memory']:['before','after']){
   const f=Cine.mainFilm(i,part),got=f.shots.filter(s=>s.k!=='title'&&s.k!=='note').map(s=>s.text).join('');
   if(got!==DuelStories[i][part].map(l=>l.text.zh).join(''))throw Error('film '+i+part);
   if(f.shots.some(s=>s.text&&s.text.length>48))throw Error('long '+i+part+f.shots.map(s=>s.text));n++}
   if(DuelStories.length)0;for(let i=0;i<30;i++)if(!DuelStories[i].hook.zh||!DuelStories[i].hook.en)throw Error('hook '+i);return n+' films match'}"""))
 assert not errors,errors
 print('PASS')
