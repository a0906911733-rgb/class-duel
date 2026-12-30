'use strict';
// The page owns one mixer. A blocked audio route must never delay a game action.
window.DuelAudio=function({effects=true,music=false,sfxVol=.75,musicVol=.45,ready=()=>{},fallback=()=>{},status=()=>{}}={}){
  let ac,out,mix,track,loop,legacy,started=false,away=false,pending='',retry,observer;
  let checkTimer,makeTrack,route=false,interrupted=false;
  const clamp01=v=>Math.max(0,Math.min(1,Number.isFinite(v)?v:.5));
  sfxVol=clamp01(sfxVol);musicVol=clamp01(musicVol);
  const wanted=()=>started&&(effects||music)&&!away&&!document.hidden;
  const live=()=>wanted()&&ac?.state==='running';
  const T=(zh,en)=>window.I18n?window.I18n.t(zh,en):zh;

  function requestRoute(){
    if(route)return;
    try{
      if('audioSession' in navigator&&navigator.audioSession){
        navigator.audioSession.type='playback';
        route=true;
        return;
      }
    }catch{}
    const isIOS=/iP(hone|od|ad)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(!isIOS)return;
    // Older iOS without navigator.audioSession: tiny inline silent looping WAV unlocks Web Audio past hardware silent switch.
    try{
      if(!legacy){
        const bytes=new Uint8Array(8044),v=new DataView(bytes.buffer);
        const tag=(i,s)=>Array.from(s,(ch,j)=>bytes[i+j]=ch.charCodeAt(0));
        tag(0,'RIFF');v.setUint32(4,8036,true);tag(8,'WAVEfmt ');v.setUint32(16,16,true);
        v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);
        v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);
        tag(36,'data');v.setUint32(40,8000,true);bytes.fill(128,44);
        legacy=new Audio('data:audio/wav;base64,'+btoa(String.fromCharCode(...bytes)));
        legacy.loop=true;legacy.playsInline=true;legacy.setAttribute('playsinline','');
      }
      if(legacy.paused)legacy.play()?.catch(()=>{});
    }catch{}
  }

  // V3 volume buses: master -> destination; battle/ui/voice -> sfx category -> out; music -> mix
  const v3={master:1,bgm:1,battle:1,ui:1,voice:1,mute:false,bgMute:true};
  let master=null,battleBus=null,uiBus=null,voiceBus=null,duck=null;
  const clips={};
  const UI_KEYS=new Set(['tap','coin','flip','turn']);
  function applyGains(){
    const m=(v3.mute||(v3.bgMute&&document.hidden))?0:v3.master;
    if(master)master.gain.value=m;
    if(out)out.gain.value=effects?(0.5*sfxVol):0;
    if(mix)mix.gain.value=music?(0.3*musicVol*v3.bgm):0;
    if(battleBus)battleBus.gain.value=v3.battle;
    if(uiBus)uiBus.gain.value=v3.ui;
    if(voiceBus)voiceBus.gain.value=v3.voice;
  }
  function setVolumes(v={}){
    for(const k of ['master','bgm','battle','ui','voice'])if(typeof v[k]==='number'&&Number.isFinite(v[k]))v3[k]=clamp01(v[k]);
    if(typeof v.mute==='boolean')v3.mute=v.mute;
    if(typeof v.bgMute==='boolean')v3.bgMute=v.bgMute;
    applyGains();
  }
  function busFor(key){return (UI_KEYS.has(key)?uiBus:battleBus)||out}
  document.addEventListener('visibilitychange',()=>{applyGains();});

  function hideRetry(){
    clearTimeout(checkTimer);observer?.disconnect();observer=null;retry?.remove();retry=null;
  }

  function retryLabel(){
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/></svg>'+T('點一下開啟聲音','Tap for sound');
  }

  function showRetry(){
    // v3.2.0: floating 'Tap for sound' pill removed; audio unlocks silently on the first pointerdown anywhere.
    return;
    if(!(effects||music)||away||document.hidden||live()||retry)return;
    retry=document.createElement('button');retry.type='button';retry.className='audioRetry';
    retry.innerHTML=retryLabel();
    retry.addEventListener('click',e=>{
      e.stopPropagation();
      started=true;
      if(effects&&!pending)pending='turn';
      unlock();
    });
    function place(){
      const dialogs=document.querySelectorAll('dialog[open]'),top=dialogs[dialogs.length-1]||document.body;
      if(retry&&retry.parentElement!==top)top.append(retry);
    }
    place();observer=new MutationObserver(place);
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    status(T('請再點一下開啟聲音','Tap to enable sound'));
  }

  function syncMusic(){
    if(!live()||!music||track||makeTrack||!window.SFX?.lullaby)return;
    makeTrack=setTimeout(()=>{
      makeTrack=0;if(!live()||!music||track)return;
      try{
        loop=loop||window.SFX.lullaby(ac);
        const src=ac.createBufferSource();src.buffer=loop;src.loop=true;src.connect(mix);
        src.start();track=src;
      }catch{}
    },70);
  }

  function dispatchSound(key,rate){
    if(!effects||!live())return;
    try{if(window.SFX&&window.SFX.play(ac,busFor(key),key,rate))return;}catch{}
    fallback(key);
  }

  function play(key,rate){
    if(!effects)return;
    if(!live()){
      if(!pending)pending=key;
      if(!away&&!document.hidden)unlock();
      return;
    }
    dispatchSound(key,rate);
  }

  // Recorded effects in sfx/. The name is loaded once; clip() returns a function that stops it.
  function loadClip(name){
    if(!ac||ac.state==='closed')return Promise.resolve(null);
    const c=ac;return clips[name]||=fetch('sfx/'+name+'.m4a?v=1').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).catch(()=>{delete clips[name];return null});
  }
  function clip(name,{gain=1,from=0,hush=0}={}){
    let stopped=false,node=null,level=null;
    const quiet=(v,s)=>{if(duck&&ac){const t=ac.currentTime;duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(v,t,s);}};
    if(!effects||!live())return ()=>{};
    const asked=performance.now(),c=ac;
    loadClip(name).then(b=>{
      const late=(performance.now()-asked)/1000,at=from+(late>.05?late:0);
      if(!b||stopped||c!==ac||!live()||at>=b.duration)return; // came too late to match the picture
      node=ac.createBufferSource();level=ac.createGain();node.buffer=b;level.gain.value=gain;node.connect(level);level.connect(uiBus||out);
      if(hush)quiet(.12,.12);
      node.onended=()=>{if(!stopped&&hush===2)quiet(1,.6);};
      node.start(0,at);
    });
    return (fade=.05)=>{if(stopped)return;stopped=true;try{if(node){level.gain.setTargetAtTime(0,ac.currentTime,fade);node.stop(ac.currentTime+fade*5);}}catch{}if(hush)quiet(1,.4);};
  }

  function connected(){
    if(!wanted())return;
    if(!live()){
      clearTimeout(checkTimer);checkTimer=setTimeout(showRetry,500);return;
    }
    hideRetry();interrupted=false;
    applyGains();
    if(pending){const first=pending;pending='';dispatchSound(first);}
    syncMusic();status(T('音訊已啟動','Audio active'));
  }

  function unlock(){
    if(!effects&&!music)return;
    started=true;if(!wanted())return;
    if(live()&&!interrupted&&!retry&&!pending&&(!legacy||!legacy.paused))return;
    requestRoute();
    try{
      if(!ac||ac.state==='closed'){
        const AudioEngine=window.AudioContext||window.webkitAudioContext;
        if(!AudioEngine)return showRetry();
        ac=new AudioEngine();master=ac.createGain();out=ac.createGain();mix=ac.createGain();
        master.connect(ac.destination);out.connect(master);duck=ac.createGain();mix.connect(duck);duck.connect(master);for(const k in clips)delete clips[k];
        battleBus=ac.createGain();uiBus=ac.createGain();voiceBus=ac.createGain();
        battleBus.connect(out);uiBus.connect(out);voiceBus.connect(out);
        applyGains();
        track=loop=null;ready(ac,out);
        ac.onstatechange=()=>{
          if(live())connected();
          else if(wanted()){interrupted=true;connected();}
        };
      }
      if(live())return connected();
      clearTimeout(checkTimer);checkTimer=setTimeout(showRetry,650);
      // Retry on each permitted gesture even when an earlier resume promise is pending.
      Promise.resolve(ac.resume()).then(connected,showRetry);
    }catch{showRetry();}
  }

  function checkUnlock(){
    if(!(effects||music)||away||document.hidden)return;
    if(!ac||ac.state!=='running')showRetry();
  }

  function sleep(){
    if(!v3.bgMute&&document.hidden&&!away){applyGains();return;}
    pending='';interrupted=true;hideRetry();
    if(out)out.gain.value=0;
    if(mix)mix.gain.value=0;
    try{legacy?.pause();if(route&&navigator.audioSession)navigator.audioSession.type='auto';}catch{}
    route=false;
    try{if(ac&&ac.state!=='closed')ac.suspend()?.catch(()=>{});}catch{}
    status(effects||music?T('音訊已暫停','Audio paused'):T('音訊已關閉','Audio off'));
  }

  function configure(fx,bgm,sVol,mVol){
    effects=!!fx;music=!!bgm;
    if(sVol!==undefined)sfxVol=clamp01(sVol);
    if(mVol!==undefined)musicVol=clamp01(mVol);
    if(!effects)pending='';
    if(!music&&track){try{track.stop();track.disconnect();}catch{}track=null;}
    if(!effects&&!music)return sleep();
    applyGains();
    unlock();connected();
  }

  function wake(){
    away=false;
    if(started&&document.visibilityState==='visible')unlock();
  }
  window.addEventListener('pagehide',()=>{away=true;sleep();});
  window.addEventListener('pageshow',wake);
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible')wake();
    else sleep();
  });
  window.addEventListener('focus',()=>{if(started&&!away&&(!live()||legacy?.paused))wake();});
  for(const name of ['pointerdown','touchend','click','keydown'])document.addEventListener(name,e=>{
    if(e.target.closest?.('.audioRetry'))return;
    unlock();
  },{passive:true,capture:true});
  window.I18n?.onChange(()=>{if(retry)retry.innerHTML=retryLabel();});
  return {unlock,play,clip,loadClip,configure,setVolumes,volumes:()=>({...v3}),buses:()=>({master:master?.gain.value,sfx:out?.gain.value,music:mix?.gain.value,battle:battleBus?.gain.value,ui:uiBus?.gain.value,voice:voiceBus?.gain.value,context:ac?.state||'none'}),voiceBus:()=>voiceBus,context:()=>ac,checkUnlock,state:()=>ac?.state||'uninitialized'};
};
