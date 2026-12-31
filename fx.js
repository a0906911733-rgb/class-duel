'use strict';
// This presentation adapter only reads snapshots. It never submits actions or rolls outcomes.
window.DuelFX = function createEffects({pic,icon,btn,dialog,symbol,C,K}){

  const $=s=>document.querySelector(s),root=$('#root'),body=document.body,canvas=$('#particles'),ctx=canvas.getContext('2d'),screen=$('#fx');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'),tau=Math.PI*2;
  const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
  const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
  let setting=Number(get('cd-fx-level',3)),noShake=get('cd-fx-still',false),cap=3,level=3,mutedMotion=false;
  const rawAudio=get('cd-audio',null);
  const legacyMusic=get('cd-music',null);
  let audioOn=typeof rawAudio==='object'&&rawAudio!==null?(rawAudio.sfx??true):(typeof rawAudio==='boolean'?rawAudio:true);
  let musicOn=typeof rawAudio==='object'&&rawAudio!==null?(rawAudio.music??true):(typeof legacyMusic==='boolean'?legacyMusic:audioOn);
  let sfxVol=typeof rawAudio==='object'&&rawAudio!==null&&typeof rawAudio.sfxVol==='number'?rawAudio.sfxVol:.75;
  let musicVol=typeof rawAudio==='object'&&rawAudio!==null&&typeof rawAudio.musicVol==='number'?rawAudio.musicVol:.45;
  const saveAudio=()=>set('cd-audio',{sfx:audioOn,music:musicOn,sfxVol,musicVol});
  let W=0,H=0,dpr=1,slow=0,fast=0,prev=0,frame=0,lastPaint=0,age=0,beat=0,lowHP=false,peak=0;
  let ac,output,noise,sdkMuted=false;
  const rand=Math.random,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mix=(a,b,k)=>a+(b-a)*k;
  const rect=e=>{let b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,w:b.width,h:b.height}};
  function add(cls,html='',parent=screen,tag='div'){
    const el=document.createElement(tag);el.className=cls;el.innerHTML=html;parent.append(el);return el
  }
  const place=(el,x,y)=>{el.style.left=x+'px';el.style.top=y+'px';return el};
  function move(el,keys,ms,delay=0,cleanup=false,easing='cubic-bezier(.2,.7,.26,1)'){
    if(!el)return;
    if(!level||!el.animate){if(cleanup)el.remove();return}
    if(mutedMotion){keys=[{opacity:.63},{opacity:1}];ms=Math.min(180,ms)}
    const a=el.animate(keys,{duration:ms,delay,easing,fill:'backwards'});
    if(cleanup)a.onfinish=a.oncancel=()=>el.remove();
    return a
  }
  const mixer=window.DuelAudio?.({
    effects:audioOn,music:musicOn,sfxVol,musicVol,fallback:classic,
    ready(context,bus){
      ac=context;output=bus;
      noise=ac.createBuffer(1,Math.floor(ac.sampleRate*.35),ac.sampleRate);
      const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=rand()*2-1
    }
  });
  const unlock=()=>mixer?.unlock();
  const sound=(key,rate)=>mixer?.play(key,rate);
  function tone(f,end,d=.16,amp=.16,wave='sine',time=0){
    if(!audioOn||!ac||ac.state!=='running'||document.hidden||!output)return;
    const n=wave==='noise',o=n?ac.createBufferSource():ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+time;
    if(n){
      o.buffer=noise;const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=f;filter.frequency.exponentialRampToValueAtTime(end,t+d);
      o.connect(filter);filter.connect(v)
    }else{
      o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);o.connect(v)
    }
    v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(amp,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+d);
    v.connect(output);o.start(t);o.stop(t+d+.02)
  }
  function chord(notes,step=.078,d=.42,g=.15){
    notes.forEach((n,i)=>tone(n,n*1.002,d,g,'sine',step*i))
  }
  function classic(key){
    if(!audioOn)return;
    switch(key){
      case 'tap':tone(850,540,.095,.1);tone(240,115,.07,.12,'triangle');break;
      case 'charge':tone(90,640,.92,.25,'triangle');chord([330,495,660,990],.13,.6,.13);break;
      case 'drop':tone(170,44,.34,.43);tone(2700,170,.2,.23,'noise');break;
      case 'flip':tone(5100,500,.14,.18,'noise');tone(395,850,.16,.12);break;
      case 'burst':chord([660,988,1320,1976],.04,.38,.13);tone(105,37,.31,.32);break;
      case 'hurt':tone(190,38,.24,.36,'triangle');tone(4100,240,.18,.34,'noise');break;
      case 'heal':chord([523,659,784],.063);break;
      case 'shield':tone(800,300,.17,.18);tone(1430,1440,.35,.14);break;
      case 'debuff':tone(440,102,.4,.17,'triangle');break;
      case 'turn':chord([494,740],.055,.19,.09);break;
      case 'victory':chord([392,523,659,784,1047,1319],.093,.72,.22);break;
      case 'defeat':chord([330,294,247,165],.14,.67,.18);break;
      case 'heartbeat':tone(91,46,.21,.23);tone(82,49,.17,.19,'sine',.19);break;
      case 'coin':tone(1120,1500,.12,.075);break
    }
  }
  function resize(){
    W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,[1,.84,1.07,1.38][level],Math.sqrt(1230000/Math.max(1,W*H)));
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0)
  }
  // One fixed pool, including projectiles, fragments, coins and confetti.
  const pool=Array.from({length:152},()=>({active:false})),limits=[0,20,68,152];
  const lights=Array.from({length:46},()=>({x:rand(),y:rand(),s:rand()*18+9,p:rand()*tau}));
  let count=0;
  function fxLevel(){
    mutedMotion=reduce.matches;level=Math.min(mutedMotion?1:3,cap,clamp(setting,0,3));body.dataset.power=level;
    body.classList.toggle('no-shake',noShake||mutedMotion||level<2);
    for(const p of pool)if(p.active&&(level<2||count>limits[level]||mutedMotion)){p.active=false;count--}
    resize();prev=0;slow=fast=0;refreshFrame()
  }
  function particle(type,x,y,color,life=600,vx=0,vy=0,size=3,gravity=0,delay=0,tx=0,ty=0){
    if(level<2||!ctx||mutedMotion||count>=limits[level])return;
    const p=pool.find(i=>!i.active);if(!p)return;
    p.active=true;p.type=type;p.x=x;p.y=y;p.color=color;p.life=life;p.vx=vx;p.vy=vy;p.size=size;p.g=gravity;
    p.start=performance.now()+delay;p.ph=rand()*tau;p.tx=tx;p.ty=ty;count++;peak=Math.max(peak,count);refreshFrame()
  }
  function burst(x,y,n,color='#ffd777',type='spark',v=175){
    n=Math.ceil(n*[0,.22,.58,1][level]);
    for(let i=0;i<n;i++){
      const t=rand()*tau,k=(.26+rand())*v;
      const rise=type==='bubble'||type==='plus',fall=type==='ribbon'||type==='shard';
      particle(type,x+(rise?(rand()-.5)*87:0),y,rand()<.2?'#fffbe0':color,330+rand()*500+(type==='ribbon'?610:0),
        Math.cos(t)*k*(rise?.2:1),rise?-k:Math.sin(t)*k-(fall?105:0),type==='spark'?1+rand()*2:3+rand()*5,fall?550:rise?-40:100)
    }
  }
  function poly(n,r,angle=0){
    ctx.beginPath();for(let i=0;i<n;i++){const a=angle+tau*i/n;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath()
  }
  function line(x,y,a,b){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
  function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,tau)}
  function draw(p,t){
    let ms=t-p.start;if(ms<0)return;
    if(ms>=p.life){p.active=false;count--;return}
    const k=ms/p.life,s=ms*.001,r=p.size,fly=p.type==='gem'||p.type==='coin';
    let x=p.x+s*p.vx,y=p.y+s*p.vy+p.g*s*s/2;
    if(fly){x=mix(p.x,p.tx,k)+Math.sin(k*Math.PI)*p.vx;y=mix(p.y,p.ty,k)-Math.sin(k*Math.PI)*p.vy}
    ctx.save();ctx.translate(x,y);ctx.fillStyle=ctx.strokeStyle=p.color;ctx.globalAlpha=fly?1:Math.min(1,2*(1-k));ctx.lineWidth=2;
    switch(p.type){
      case 'coin':case 'gem':
        ctx.scale(.4+Math.abs(Math.sin(k*7))*.6,1);
        if(p.type==='coin')circle(0,0,r);else poly(4,r*1.25);
        ctx.fill();ctx.strokeStyle='#fff7cd';ctx.stroke();line(-r*.5,0,r*.35,-r*.45);break;
      case 'bubble':circle(0,0,r*(1+k));ctx.stroke();ctx.fillRect(-r*.6,-r*.6,2,2);break;
      case 'plus':ctx.fillRect(-r,-2,r*2,4);ctx.fillRect(-2,-r,4,r*2);break;
      case 'ribbon':ctx.rotate(p.ph+9*k);ctx.fillRect(-r,-r*.4,r*2,r*.75);break;
      case 'shard':ctx.rotate(p.ph+12*k);poly(3,r);ctx.fill();ctx.strokeStyle='#effaff';ctx.lineWidth=1;ctx.stroke();break;
      case 'ring':circle(0,0,r*(.3+.8*k));ctx.lineWidth=4*(1-k);ctx.stroke();break;
      case 'hex':
        for(let h=0;h<2;h++){poly(6,r*(.89+.16*k-h*.12),Math.PI/6);ctx.globalAlpha=.16*(1-k);ctx.fill();ctx.globalAlpha=1-k*k;ctx.stroke()}
        for(let i=0;i<7;i++){ctx.save();if(i)ctx.translate(Math.cos(i*tau/6)*r*.47,Math.sin(i*tau/6)*r*.47);poly(6,r*.26,Math.PI/6);ctx.stroke();ctx.restore()}break;
      case 'halo':ctx.scale(1,.32);circle(0,0,r*(.72+.35*k));ctx.lineWidth=5;ctx.stroke();ctx.lineWidth=1;circle(0,0,r);ctx.stroke();break;
      case 'web':
        ctx.scale(.4+.6*Math.min(1,k*4),.4+.6*Math.min(1,k*4));
        for(let i=1;i<=4;i++){poly(9,r*i/4,p.ph);ctx.stroke()}
        for(let i=0;i<9;i++)line(0,0,Math.cos(p.ph+i*tau/9)*r,Math.sin(p.ph+i*tau/9)*r);break;
      case 'crosscut':case 'claw':case 'slash':{
        const amount=p.type==='claw'?3:1;
        ctx.rotate(p.type==='crosscut'?.78:-.78);ctx.scale(Math.min(1,k*6),1);
        for(let j=0;j<amount;j++){
          ctx.translate(0,j?15:-7*(amount-1));ctx.beginPath();ctx.moveTo(-r,12);ctx.quadraticCurveTo(0,-24,r,2);ctx.quadraticCurveTo(0,-5,-r,12);ctx.fill();
          ctx.strokeStyle='#fff';ctx.lineWidth=1.8;ctx.stroke()
        }break
      }
      case 'rock':ctx.rotate(p.ph+k*5);poly(6,r);ctx.fill();ctx.strokeStyle='#ffba5e';ctx.lineWidth=3;ctx.stroke();line(-r*.6,-r*.1,r*.1,r*.2);line(r*.1,r*.2,r*.1,r);break;
      case 'fire':circle(0,0,r*(1.15-k));ctx.fill();ctx.fillStyle='#ffe08a';circle(0,0,r*(1-k)*.62);ctx.fill();break;
      case 'ice':case 'arrow':
        ctx.rotate(Math.atan2(p.vy,p.vx));ctx.lineWidth=3;line(-r*2,0,0,0);
        ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(-r,r*.43);ctx.lineTo(p.type==='ice'?-r*1.8:-r*.55,0);ctx.lineTo(-r,-r*.43);ctx.closePath();ctx.fill();ctx.strokeStyle='white';ctx.stroke();break;
      default:ctx.rotate(p.ph+k*5);ctx.fillRect(-r,-r,r*2,r*2);ctx.globalAlpha*=.25;ctx.fillRect(-r*2,-r*2,r*4,r*4)
    }
    ctx.restore()
  }
  function refreshFrame(){if(!frame&&!document.hidden&&ctx&&(level>1&&!mutedMotion||lowHP&&audioOn))frame=requestAnimationFrame(tick)}

  // Static scenery is built only on a change of area. All weather reuses the existing light pool.
  let biome=-1,intro;
  const lands=[
    ['grove','#86f1b1','#134e51','月核墜落無風之林。深處傳來王室封印的低鳴。','噓……小的剛睡著。'],
    ['frost','#9aefff','#21458a','最後一封信，停在沒有人走過的雪線。','要過雪線，就跟上我的腳步。'],
    ['forge','#ffb052','#882d1d','熄滅的鍛爐深處，還有兩聲不同的心跳。','兩個人都鬆了手，誰來接住這把劍？'],
    ['silk','#d99aff','#49276c','一根銀絲穿過黑暗，牽著沒織完的星空。','拆了十七次的夢，還要再拆一次嗎？'],
    ['summit','#ff9781','#8f233b','王都最後的守望者，在雲層上方等你。','我曾發誓要保護的城，還在嗎？'],
    ['capital','#ffd98a','#3b2a63','街上一個人都沒有，每扇窗後面卻都有聲音。','王冠還在，戴王冠的人呢？']
  ];
  function borderArt(ch){
    const shapes=[
      `<path d="M0 0H405Q339 51 266 38L221 57L165 65L130 130L100 217L134 181L246 158L144 205L104 262L70 410L87 608L178 695H0Z"/>
       <path d="M0 600Q94 501 158 598Q230 547 291 652H0ZM0 38L83 53L57 258L32 195Z"/>
       <g fill="#315944"><circle cx="56" cy="77" r="71"/><circle cx="143" cy="21" r="76"/><circle cx="226" cy="19" r="51"/><circle cx="206" cy="154" r="43"/><circle cx="161" cy="134" r="55"/><circle cx="84" cy="161" r="51"/></g>
       <path d="M210 22Q202 173 160 253T124 430M241 10Q257 122 222 200T215 286" stroke="#265649" stroke-width="5" fill="none"/>
       <path d="M203 241q-29-40-12-60q25 27 12 60M151 296q27-46 51-31q-6 22-51 31M145 369q-38-9-33-60q39 23 33 60M211 251q20-38 42-30q-7 23-42 30" fill="#86ac67"/>`,
      `<path d="M0 365L76 295L127 343L247 186L422 406L471 363L682 575H0Z" fill="#496888"/>
       <path d="M117 357L247 186L342 306L297 286L275 292L249 254L222 285L214 272Z" fill="#b8e3fb"/>
       <path id="fir" d="M33 552L77 458L47 471L85 389L62 401L104 302L140 401L122 390L152 470L134 465L174 552Z"/><use href="#fir" transform="translate(121 95) scale(.84)"/><use href="#fir" transform="translate(-120 -170) scale(1.5)"/>
       <path d="M0 556Q72 514 181 548T552 637H0Z" fill="#a6d6f1"/>`,
      `<path d="M0 635V0H585L442 85L380 82L293 188L171 142L123 359L178 409L139 520L291 700Z"/>
       <path d="M4 102L408 258M90 133L44 603M154 150L106 613M15 372L254 198" stroke="#231320" stroke-width="20"/>
       <path d="M328 255V351M258 221V281" stroke="#1a1419" stroke-width="7" stroke-dasharray="10 3"/>
       <path d="M305 348H351L337 411H318ZM241 281H275L266 319H249Z" fill="#ffc368" stroke="#492b26" stroke-width="6"/>
       <path d="M0 436L75 401L33 459L123 505L82 524L256 613L76 540L88 514L16 474Z" fill="#ff8527"/>`,
      `<path d="M0 0H562L457 43L392 203L350 77L314 84L254 259L221 129L178 197L89 360L59 500L191 681H0Z"/>
       <g fill="none" stroke="#dab8ff" stroke-width="1.65" opacity=".68"><path d="M25 31L134 477M25 31L510 105M25 31L448 375M25 31L271 483M56 149Q110 112 87 145Q116 120 120 108Q125 46 150 50M93 311Q127 245 187 329Q171 248 247 212Q198 155 314 75M115 399Q171 318 239 423Q227 318 325 274Q288 168 427 92"/></g>
       <path d="M0 595L179 304L131 561L254 496L188 719H0Z" fill="#352451"/>`,
      `<path d="M0 346L155 257L232 295L355 208L558 481L661 581H0Z" fill="#532c4e"/>
       <path d="M175 330L355 208L476 367L392 304L363 282L355 250L324 275L303 268Z" fill="#fc8b63"/>
       <path d="M0 245L80 114L116 156L97 192L153 195L100 225L144 343L207 381L226 423L151 412L316 681H0Z"/>
       <path d="M148 326Q274 244 331 157Q279 199 211 189L239 160L184 162L196 133L76 108L131 147L74 180Z"/>
       <path d="M150 363L67 394L116 471L52 565" fill="none" stroke="#ea6641" stroke-width="5"/>`,
      `<path d="M0 700V300H40V230L62 176L84 230V330H120V250H150V150L176 60L202 150V280H240V350H262V240L284 190L306 240V400H350V470H380V380L400 340L420 380V520H480V610H560V700Z"/>
       <g fill="#ffd98a"><path d="M56 262h12v22h-12zM168 176h16v28h-16zM168 232h16v28h-16zM278 262h12v22h-12zM394 402h12v20h-12z"/></g>
       <path d="M176 60V0M62 176V0M284 190V0" stroke="#ff5470" stroke-width="2"/>`
    ];
    return `<svg viewBox="0 0 1200 760" aria-hidden="true" preserveAspectRatio="none">
      <defs><g id="cliffs" fill="#061221">${shapes[ch]}</g></defs>
      <use href="#cliffs"/><use href="#cliffs" transform="translate(1200 -58) scale(-.86 1.13)"/>
    </svg>`
  }
  function region(s){
    const n=s?.ch??-1;
    if(n===biome)return;
    biome=n;
    const land=lands[n],bg=$('.back');
    if(!bg)return;
    if(!land){delete body.dataset.land;bg.replaceChildren();return}
    const [name,light,shade]=land;
    body.dataset.land=name;
    bg.style.setProperty('--flare',light);bg.style.setProperty('--tint',shade);
    bg.innerHTML=borderArt(n)
  }
  function weather(l,i,u,x,y){
    ctx.globalAlpha=.45+.28*Math.sin(u*1.7+l.p);
    if(biome===0){
      const top=(l.y*H+u*l.s*1.7)%H,dx=Math.sin(l.p+u*2)*5;
      ctx.fillStyle=i%3?'#b6ec66':'#ffdf73';
      ctx.beginPath();ctx.moveTo(x,top);ctx.quadraticCurveTo(x+dx+6,top+2,x+dx,top+9);ctx.quadraticCurveTo(x-3,top+6,x,top);ctx.fill()
    }else if(biome===1){
      ctx.fillStyle=i%2?'#fff9eb':'#b7f4ff';circle(x+12*Math.sin(u+l.p),H-y,i%4===0?2.6:1.5);ctx.fill()
    }else if(biome===2){
      ctx.fillStyle=i%2?'#ffab37':'#ff5d37';ctx.fillRect(x,y,1.7,3+i%5)
    }else if(biome===3){
      ctx.fillStyle=i%2?'#a4ffab':'#c291ff';ctx.globalAlpha*=.32;circle(x,y,5+i%13);ctx.fill();ctx.globalAlpha*=.68;circle(x-4,y-4,3);ctx.fill()
    }else{
      ctx.fillStyle=i%4?'#d5b4b1':'#ff7649';ctx.fillRect(x,H-y,2+i%3,2.1)
    }
  }
  function entrance(r,s){
    if(!s.boss&&s.k!==0||level<2||mutedMotion||r.game.seq>0||splash)return false;
    const land=lands[s.ch],boss=s.boss;
    const isEn=window.I18n?.isEn();
    const area=isEn?I18n.areaName(s.ch,s.area):s.area;
    const sNm=isEn?I18n.stageName(s.index,s.name):s.name;
    const subEn=['A Mooncore fell into the windless glade. A royal seal hums below.','Cold winds sweep the frozen trail.','Embers glow beneath the ash mines.','Silent webs hang deep in the cavern.','Ancient flames crown the dragon peak.','The streets are empty, yet every window whispers.'];
    const el=intro=add('fx-entrance'+(boss?' isBoss':''),`<div><small>✦ ${boss?area+(isEn?' · BOSS':' · 首領降臨'):(isEn?'Chapter '+(s.ch+1):'第'+'一二三四五六'[s.ch]+'章')} ✦</small>
      <strong>${boss?sNm:area}</strong><p>${isEn?subEn[s.ch]:land[boss?4:3]}</p></div>`);
    el.style.setProperty('--aura',land[1]);
    const time=r.game.online?1130:boss?2030:1700;
    move(el,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.82},{opacity:0}],time,0,true,'linear');
    move(el.querySelector('strong'),[{opacity:0,transform:`scale(${boss?1.48:.87})`},{opacity:1,transform:'scale(.96)',offset:.66},{transform:'scale(1)'}],410);
    if(boss){sound('drop');shake(el.firstElementChild,8)}else chord([330,440,659],.103,.39,.12);
    const key=serial;
    later(frameOf(2),()=>{if(key===serial)onTurnStart(r)},time);
    return true
  }
  function tick(t){
    frame=0;if(document.hidden)return;
    const dt=t-prev;prev=t;
    if(t<freezeUntil){refreshFrame();return}
    if(dt>0&&dt<220){
      age+=dt;
      if(dt>23){slow++;fast=0}else{slow=Math.max(0,slow-.45);if(dt<19)fast++}
      if(slow>9&&level>1){cap=level-1;fxLevel()}
      if(fast>600&&cap<3){cap++;fxLevel()}
    }
    if(lowHP&&t>beat&&audioOn){sound('heartbeat');beat=t+965}
    if(level>1&&!mutedMotion&&(count||t-lastPaint>[0,80,48,30][level])){
      lastPaint=t;ctx.clearRect(0,0,W,H);
      for(let i=0;i<[0,0,23,46][level];i++){
        const l=lights[i],u=age*.001,x=l.x*W+14*Math.sin(l.p+u*.73),y=(l.y*H-u*l.s%H+H)%H;
        if(biome>=0&&i%3===0){weather(l,i,u,x,y);continue}
        ctx.fillStyle=i%4?'#ffda83':'#a2eeff';ctx.globalAlpha=.27+.22*Math.sin(l.p+u*1.8);
        ctx.fillRect(x-1,y-1,2.2,2.2);ctx.globalAlpha*=.19;circle(x,y,4.2);ctx.fill()
      }
      ctx.globalAlpha=1;for(const p of pool)if(p.active)draw(p,t)
    }
    refreshFrame()
  }
  addEventListener('resize',resize,{passive:true});
  if(reduce.addEventListener)reduce.addEventListener('change',fxLevel);else reduce.addListener?.(fxLevel);
  document.addEventListener('visibilitychange',()=>{prev=0;if(document.hidden){cancelAnimationFrame(frame);frame=0}else refreshFrame()});
  fxLevel();


  let splash=$('#opening'),pendingGuide=false,scene=null,openingTimer;
  const busy=()=>{if(splash&&!splash.isConnected){clearTimeout(openingTimer);splash=null;root.inert=!!scene;body.classList.toggle('fx-lock',!!scene);}return !!(splash||scene);};
  function toggleLock(){root.inert=busy();body.classList.toggle('fx-lock',busy())}
  function tutorial(i=0){
    if(!i)set('cd-fx-guide',true);
    const T=(zh,en)=>window.I18n?I18n.t(zh,en):zh;
    const steps=[
      [T('選職業','Choose a Hero'),T('免費首抽取得第一位英雄。點選已擁有的職業，挑戰魔物或單人對戰。','Claim your free first hero, then pick a class to hunt monsters or duel AI.'),`<div class="fx-demo-hero">${pic(2)}</div>`],
      [T('點牌打出','Play a Card'),T('輪到你時，點一張手牌就會立刻出牌。攻擊、護甲或回復，每回合選一張。','On your turn, tap a card to play it immediately. Attack, guard, or heal — one card per turn.'),`<div class="fx-demo-card">${icon('strike',40)}${T('重擊','Strike')}</div>`],
      [T('把對手血打到 0','Drop Foe to 0 HP'),T('先讓對手的生命歸零就獲勝。完成討伐可累積經驗和星石。','Reduce your opponent to 0 HP to win. Clear stages to earn XP and Starstones.'),`<div class="fx-demo-hp">${icon('heart',28)} 0</div>`]
    ],a=steps[i];
    dialog(T('對決入門','Quick Guide'),`<section class="fx-guide"><div class="fx-lesson">${a[2]}</div><small>0${i+1} / 03</small><h2>${a[0]}</h2><p>${a[1]}</p>
      <div class="fx-dots">${steps.map((_,j)=>`<i class="${i===j?'lit':''}"></i>`).join('')}</div>
      ${btn(i===2?'close':'guide:'+(i+1),i===2?T('開始遊戲','Play Now'):T('下一步','Next'),'gold')}${i===2?'':btn('close',T('跳過教學','Skip'),'plain')}</section>`)
  }
  function ready(state){
    pendingGuide=false;
    window.I18n?.applyDocumentLang();
  }
  function showGuide(){if(!splash&&pendingGuide&&!$('#modal').open){pendingGuide=false;tutorial()}}
  function enter(){
    if(!splash)return;clearTimeout(openingTimer);splash.remove();splash=null;
    toggleLock();showGuide();setTimeout(()=>{if(!sdkMuted)mixer?.checkUnlock()},350)
  }
  function opening(files){
    toggleLock();
    const bar=$('.fx-load i'),label=$('.fx-load small'),fan=$('.fx-fan');
    window.I18n?.applyDocumentLang();
    fan.innerHTML=[3,2,0,1,4].map((n,i)=>`<div class="fx-showcard" style="--i:${i-2};--step:${i}">${pic(n)}<b>${window.I18n?I18n.className(n,C[n].n):C[n].n}</b></div>`).join('');
    let n=0;
    function update(){if(!splash)return;const pc=Math.round(++n/files.length*100);bar.style.transform=`scaleX(${pc/100})`;label.textContent=`${pc}%`}
    function start(){
      if(!splash||splash.classList.contains('show'))return;
      splash.classList.add('show');
      openingTimer=setTimeout(enter,level>1&&!mutedMotion?7600:1600);
      if(level>1&&!mutedMotion){
        setTimeout(()=>{if(splash){sound('flip');burst(W*.5,H*.43,14,'#abedff','shard')}},2030);
        setTimeout(()=>{if(splash){sound('drop');burst(W*.5,H*.3,38)}},4390)
      }
    }
    splash.onclick=enter;
    splash.querySelector('button').focus({preventScroll:true});
    // v3.2.0: returning players (opening story already completed/skipped) get the clean title
    // screen right away — the SHARDS prologue text is not replayed.
    try{
      const raw=JSON.parse(localStorage.getItem('class_duel_save')||'null');
      const me=raw&&(raw.me||raw);
      const returning=!!(me&&((me.story&&me.story.prologueWatched)||me.guidedOnboardingV1Done||me.starter));
      splash.classList.toggle('returningTitle',returning);
    }catch(_){}
    Promise.all(files.map(file=>new Promise(resolve=>{
      const im=new Image();im.onload=im.onerror=()=>{update();resolve()};im.src=file
    }))).then(start);
    setTimeout(start,3600)
  }
  function options(){
    const T=(zh,en)=>window.I18n?I18n.t(zh,en):zh;
    const isEn=window.I18n?.isEn();
    const lvNames=[T('關閉','Off'),T('低','Low'),T('中','Med'),T('高','High')];
    dialog(T('設定與語言','Settings & Language'),`<div class="fx-options">
      <h3>${T('語言 / Language','Language / 語言')}</h3>
      <div class="fx-choice">${btn('lang:en','English',isEn?'active':'')}${btn('lang:zh-Hant','繁體中文',!isEn?'active':'')}</div>
      <h3>${T('特效強度','Visual Effects')}</h3>
      <div class="fx-choice">${[3,2,1,0].map(n=>btn('quality:'+n,lvNames[n],setting===n?'active':'',`aria-pressed="${setting===n}"`)).join('')}</div>
      <p>${!setting?T('不播放特效，保留所有操作與結果。','Effects off. All gameplay intact.'):mutedMotion?T('系統已開啟減少動態效果，目前使用低強度並停用震動。','Reduced motion active.'):T('目前強度：','Current: ')+lvNames[level]}</p>
      ${btn('still',`${T('關閉畫面震動','Reduce Screen Shake')} <b>${noShake?T('已開啟','On'):T('未開啟','Off')}</b>`,'opt '+(noShake?'active':''),`aria-pressed="${noShake}"`)}
      ${btn('fxsound',`${T('遊戲音效','Sound Effects')} <b>${audioOn?T('開','On'):T('關','Off')}</b>`,'opt '+(audioOn?'active':''),`aria-pressed="${audioOn}"`)}
      <label class="fx-vol-row"><span>${T('音效音量','SFX Volume')}</span><input type="range" class="fx-vol-slider" data-vol="sfx" min="0" max="100" value="${Math.round(sfxVol*100)}" ${audioOn?'':'disabled'}><b>${Math.round(sfxVol*100)}%</b></label>
      ${btn('fxmusic',`${T('背景音樂','Music / BGM')} <b>${musicOn?T('開','On'):T('關','Off')}</b>`,'opt '+(musicOn?'active':''),`aria-pressed="${musicOn}"`)}
      <label class="fx-vol-row"><span>${T('音樂音量','Music Volume')}</span><input type="range" class="fx-vol-slider" data-vol="music" min="0" max="100" value="${Math.round(musicVol*100)}" ${musicOn?'':'disabled'}><b>${Math.round(musicVol*100)}%</b></label>
      ${btn('fxtest',T('試聽音效　♪','Test Sound ♪'),'listen',audioOn?'':'disabled')}
      ${btn('replayTutorial',T('重玩新手教學','Replay Tutorial'),'opt')}
      ${btn('close',T('完成','Done'),'gold')}</div>`)
  }
  function config(what,value){
    if(what==='quality'){setting=value;cap=3;set('cd-fx-level',value)}
    if(what==='still'){noShake=!noShake;set('cd-fx-still',noShake)}
    if(what==='fxtest'){sound('heal');return}
    if(what==='fxsound'||what==='fxmusic'){
      if(what==='fxsound'){audioOn=!audioOn}
      else{musicOn=!musicOn}
      saveAudio();
      if(!sdkMuted)mixer?.configure(audioOn,musicOn,sfxVol,musicVol);
      if(what==='fxsound'&&audioOn)sound('heal')
    }
    fxLevel();options()
  }
  document.addEventListener('input',e=>{
    const el=e.target;
    if(!el?.classList?.contains('fx-vol-slider'))return;
    const v=Math.max(0,Math.min(1,Number(el.value)/100));
    if(el.dataset.vol==='sfx')sfxVol=v;
    else if(el.dataset.vol==='music')musicVol=v;
    const readout=el.nextElementSibling;
    if(readout)readout.textContent=Math.round(v*100)+'%';
    saveAudio();
    if(!sdkMuted)mixer?.configure(audioOn,musicOn,sfxVol,musicVol);
  });
  function press(e){
    const b=e.target.closest?.('button');
    if(!b){if(e.target.closest?.('#opening'))sound('tap');return}
    if(b.disabled||b.matches('.audioRetry'))return;
    if(b.dataset.do!=='fxtest')sound('tap');
    if(level>0&&!mutedMotion){
      const d=b.getBoundingClientRect(),inside=b.closest('dialog');
      const wave=add('fx-wave','',inside?b:screen);
      if(inside){wave.style.position='absolute';place(wave,e.clientX-d.x,e.clientY-d.y)}else place(wave,e.clientX,e.clientY);
      move(wave,[{transform:'translate(-50%,-50%) scale(.2)',opacity:.78},{transform:'translate(-50%,-50%) scale(3)',opacity:0}],365,0,true);
      move(b,[{scale:'1'},{scale:'.948',offset:.3},{scale:'1'}],190)
    }
  }
  document.addEventListener(window.PointerEvent?'pointerdown':'click',press,true);
  document.addEventListener('keydown',e=>{
    if(!busy())return;
    if(['Escape','Enter',' '].includes(e.key)){
      e.preventDefault();e.stopImmediatePropagation();unlock();if(splash)enter();else finishSummon()
    }else if(/^[1-6]$/.test(e.key))e.stopImmediatePropagation()
  },true);
  const tierColors=['#f2f9ff','#58bcff','#cb88ff','#ffdb6b','#ff324d'];
  const _t=(zh,en)=>window.I18n?window.I18n.t(zh,en):zh;
  const _cName=id=>window.V3Heroes?window.V3Heroes.heroDisplayName(id):(window.I18n?window.I18n.className(id,C[id]?.n):C[id]?.n);
  const getTierName=(idx)=>[_t('一般','Common'),_t('稀有','Rare'),_t('史詩','Epic'),_t('傳說','Legendary'),_t('神秘','Mythic')][idx]||_t('一般','Common');
  function beginSummon(){
    if(scene||!level)return;
    const layer=add('fx-summon',`<button class="fx-skip" type="button">${_t('跳過','Skip')}</button>
      <div class="fx-stage"><div class="fx-column"></div><div class="fx-sigil"><div></div><b>✦</b></div>
      <div class="fx-deck"></div><div class="fx-summon-name" aria-live="polite"></div></div><small>${_t('召喚中…','Summoning...')}</small>`,body);
    scene={layer,step:0,timer:0,fast:false,skip:false,done:null};
    toggleLock();scene.hush=window.DuelFXControl?.clip('sum-wait-sr',{gain:1.3,hush:1});
    layer.onclick=e=>{
      if(e.target.closest('button')){finishSummon();return}
      if(!scene)return;scene.fast=true;layer.classList.add('quick');
      if(scene.advance){clearTimeout(scene.timer);scene.timer=setTimeout(scene.advance,45)}
    };
    layer.querySelector('button').focus({preventScroll:true})
  }
  function finishSummon(cancel=false){
    if(!scene)return;
    if(!scene.done&&!cancel){
      scene.skip=true;scene.layer.classList.add('fx-wait');scene.layer.querySelector('small').textContent=_t('確認召喚結果中…','Confirming summon result...');return
    }
    const old=scene;scene=null;clearTimeout(old.timer);if(!old.hit){old.hush?.();if(!cancel&&!document.hidden)window.DuelFXControl?.clip('sum-hit-sr',{gain:1.2,hush:2});}old.layer.remove();toggleLock();
    if(!cancel)old.done?.()
  }
  function onSummon(out,before,done){
    if(!scene)return done();
    const sc=scene;sc.done=done;
    if(sc.skip||!level||document.hidden)return finishSummon();
    const known=new Set(before.me.owned),ten=out.length>1;
    const deck=$('.fx-deck'),name=$('.fx-summon-name'),layer=sc.layer;
    layer.classList.toggle('ten',ten);
    layer.querySelector('small').textContent=ten?_t('點擊加速','Tap to speed up'):_t('點擊加速 · 跳過可直接看結果','Tap to speed up · Skip for results');
    const cards=out.map((o,i)=>{
      const isHero=o.pool===2,isNew=isHero&&!known.has(o.cl);
      if(isHero)known.add(o.cl);
      const n=isHero?_cName(o.cl):o.name,face=isHero?pic(o.cl):o.pet!=null?petArt(o.pet,1):icon(o.pool?'star':'strike',56);
      const node=add('fx-wrap',`<div class="fx-flipper"><div class="fx-back"><span>✦</span></div><div class="fx-face">${face}<em>${getTierName(o.tier)}</em><b>${n}</b>${isNew?'<strong>NEW</strong>':''}</div></div>`,deck);
      node.style.setProperty('--order',i);
      return {node,o,n}
    });
    function after(fn,ms){
      sc.advance=()=>{if(sc===scene){sc.advance=null;fn()}};
      sc.timer=setTimeout(sc.advance,mutedMotion?Math.min(ms,105):sc.fast?Math.min(ms,105):ms)
    }
    function flip(){
      if(sc.step===cards.length)return after(()=>finishSummon(),ten?1100:930);
      const {node,o,n}=cards[sc.step++],color=tierColors[o.tier];
      const m=rect(node);
      layer.style.setProperty('--tint',color);
      node.style.setProperty('--tint',color);
      layer.dataset.rarity=o.tier;node.dataset.rarity=o.tier;
      node.classList.add('flipped');sound('flip');
      if(ten)layer.querySelector('small').textContent=sc.step+' / '+out.length+(sc.fast?_t(' 快速揭曉',' Fast Reveal'):_t(' 點擊加速',' Tap to speed up'));
      after(()=>{
        node.classList.add('stamped');
        name.innerHTML=`<span>${getTierName(o.tier)}</span><b>${n}</b>`;
        move(name,[{transform:'scale(1.55)',opacity:0},{transform:'scale(.95)',opacity:1,offset:.66},{transform:'scale(1)'}],260);
        move($('.fx-column'),[{opacity:0,transform:'scaleX(.1)'},{opacity:.91,offset:.26},{transform:'scaleX(1.6)',opacity:0}],480);
        if(ten)sound('burst');else{sc.hit=true;sc.hush?.();window.DuelFXControl?.clip(['sum-hit-sr','sum-hit-sr','sum-hit-ssr','sum-hit-ur','sum-hit-lr'][o.tier]||'sum-hit-sr',{gain:1.5,hush:2});}
        if(o.tier===4){sound('drop');shake(layer,8)}
        burst(m.x,m.y,ten?17:56,color);particle('ring',m.x,m.y,color,500,0,0,m.w*.92);
        after(flip,ten?255:250)
      },ten?175:330)
    }
    after(()=>{layer.classList.add('fall');sound('drop');after(flip,ten?780:570)},level===1?150:ten?530:660) // the first card turns on the beat the wait is building to
  }


  let source=null,lastEnd='',lastTurn='';
  const frameOf=i=>$('#f'+i+' .frame');
  const shakeOK=()=>!noShake&&!mutedMotion&&level>1;
  function shake(el,px){
    if(!el||!shakeOK())return;
    move(el,[0,-1,.85,-.55,.32,-.17,0].map((a,i)=>({transform:`translate(${px*a}px,${px*a*(i%2?.33:-.43)}px)`})),238,0,false,'linear')
  }
  let serial=0;
  function later(el,fn,time){
    const ticket=serial;
    if(!time)return fn();
    setTimeout(()=>{if(el?.isConnected&&(ticket===serial||!el.classList.contains('frame')))fn()},time)
  }
  function label(i,txt,clr,kind='tag',off=0,dx=0){
    if(!level||!frameOf(i))return;
    const b=rect(frameOf(i)),el=place(add('fx-label '+kind),clamp(b.x+dx,37,W-37),b.y+off);
    el.textContent=txt;el.style.color=clr;
    move(el,[{scale:'.45',opacity:0},{scale:'1.3',opacity:1,offset:.16},{scale:'1',opacity:1,offset:.36},{transform:'translateY(-16px)',opacity:1,offset:.73},{transform:'translateY(-36px)',opacity:0}],mutedMotion?400:740,0,true,'linear')
  }
  function onDamage(i,n,edge=false,dx=0,index=-1){
    const f=frameOf(i);if(!f||!n)return;
    const b=rect(f);sound('hurt');shake(f,n>=8?9:5);
    if(shakeOK()&&typeof navigator.vibrate==='function')try{navigator.vibrate(n>=8?[30,20,26]:18)}catch{}
    burst(b.x,b.y,22,'#ff8159');
    const flash=add('fx-white','',f);
    move(flash,[{opacity:.82},{opacity:0}],230,0,true);
    label(i,'−'+n,edge?'#ff9d45':'#fff',`hit${n>=8?' big':''}${edge?' critical':''}${index>=0?' chain':''}`,index>=0?-8+index*12:0,dx);
    if(n>=8&&level>1&&!mutedMotion){
      shake(root,7);
      // Freeze only the visual timeline. Network, input and game time keep running.
      const held=[...f.getAnimations({subtree:true}),...screen.getAnimations({subtree:true})].filter(x=>x.playState==='running');
      for(const a of held)a.pause();
      const start=performance.now();canvas.style.opacity='1';
      freezeUntil=Math.max(freezeUntil,start+80);
      setTimeout(()=>{for(const a of held)if(a.playState==='paused'&&a.effect?.target?.isConnected)a.play()},80)
    }
  }

  const gapFor=cue=>level<2||mutedMotion?0:Math.max(0,(cue?.hits.length||0)-1)*135;
  function strikes(i,cue,total,edge){
    const hits=cue?.hits||[],span=gapFor(cue);
    let left=Math.max(0,total),stopped=0;
    if(!span){
      const blocked=hits.reduce((n,h)=>n+h.block,0);
      if(blocked)onShield(i,true,blocked);
      if(left)onDamage(i,left,edge&&!hits.length||hits.some(h=>h.edge&&h.amount));
      return
    }
    for(const [j,h] of hits.entries()){
      const amount=Math.min(left,h.amount);
      left-=amount;stopped+=h.block;
      const f=frameOf(i),dx=(j-(hits.length-1)/2)*Math.min(61,W*.145);
      later(f,()=>{
        const b=rect(f);
        particle(j%2?'crosscut':'slash',b.x+dx*.23,b.y+(j-1)*12,'#8edaff',213,0,0,b.w*.77);
        tone(3000-j*315,570,.12,.14,'noise');
        if(amount)onDamage(i,amount,h.edge,dx,j)
      },j*135)
    }
    if(stopped)onShield(i,true,stopped);
    if(left)later(frameOf(i),()=>onDamage(i,left,false,0,1),span+119)
  }
  function vanish(i,delay){
    const f=frameOf(i);
    if(!f||level<2||mutedMotion)return;
    later(f,()=>{
      const b=rect(f);
      burst(b.x,b.y,28,'#fffbe3','spark',141);
      f.style.opacity='0';
      move(f,[{opacity:1,filter:'brightness(1)'},{opacity:1,filter:'brightness(3) saturate(0)',offset:.33},{opacity:0,filter:'brightness(5)',scale:'.9'}],335)
    },delay)
  }
  function onHeal(i,n){
    const f=frameOf(i),b=rect(f);sound('heal');
    burst(b.x,b.y+18,14,'#64ffc3','plus',125);
    particle('halo',b.x,b.y+32,'#64ffc3',490,0,-105,b.w*.52);
    if(n)label(i,'+'+n,'#81ffbc','hit',-14);else label(i,'回復','#81ffbc','tag',-18)
  }
  function onShield(i,block=false,n=0){
    const b=rect(frameOf(i));sound('shield');
    particle('hex',b.x,b.y,'#6ddfff',block?340:630,0,-10,b.w*.5);

    const w=$('#f'+i+' .ward'),bar=$('#f'+i+' .meter');
    if(block){
      burst(b.x,b.y,21,'#75dfff','shard',151);
      shake(w,6)
    }else move(w,[{scale:'.73'},{scale:'1.32',offset:.4},{scale:'1'}],360);
    move(bar,[{boxShadow:'0 0 17px 4px #58bcff'},{boxShadow:'0 0 0 transparent'}],480);
    move(w,[{opacity:1,filter:'brightness(2)'},{opacity:1,filter:'brightness(1)'}],385);
    label(i,(block?'格擋':'護盾')+(n?(block?' ':' +')+n:''),'#93eaff','tag',block?43:32)
  }
  function onBuff(i,txt='強化'){
    const b=rect(frameOf(i));chord([494,659,988]);
    for(let j=0;j<3;j++)particle('halo',b.x,b.y+b.h*.3,'#ffda65',540,0,-b.h*1.08,b.w*.58,0,j*80);
    burst(b.x,b.y,10);label(i,txt,'#ffe497','tag',-48)
  }
  function onDebuff(i,poison){
    const b=rect(frameOf(i));sound('debuff');
    burst(b.x,b.y+35,11,'#cf71ff','bubble',109);burst(b.x,b.y+25,8,'#8fff65','bubble',107);
    label(i,poison?'中毒':'削弱',poison?'#b3ff89':'#efb0ff','tag',-45)
  }
  function onDodge(i,used){
    const f=frameOf(i),b=rect(f),dir=i?1:-1;
    tone(1800,360,.19,.2,'noise');label(i,used?'閃避！':'閃避準備','#9ff5ff','tag',-26);
    if(level<2||mutedMotion)return;
    for(let n=1;n<=2;n++){
      const image=place(add('fx-ghost',f.querySelector('.art')?.outerHTML||''),b.x-b.w*.5,b.y-b.h*.5);
      image.style.width=b.w+'px';image.style.height=b.h+'px';
      move(image,[{transform:'translateX(0)',opacity:.61},{transform:`translateX(${-dir*30*n}px)`,opacity:0}],290,n*48,true)
    }
    move(f,[{transform:'none'},{transform:`translateX(${dir*24}px) skew(-6deg)`},{transform:'none'}],335)
  }
  function remember(n){
    const el=document.querySelectorAll('.playCard')[n];
    source=el?{...rect(el),html:el.innerHTML}:null
  }
  function element(cl,f){
    if(cl>=100)return ['slime','claw','rock','web','breath'][cl-100];
    if(cl===16||/冰|霜/.test(f.name))return 'ice';
    if([1,11,34,36,39].includes(cl))return 'fire';
    if([2,22,23,30].includes(cl))return 'arrow';
    if([3,5,8,12,20,35].includes(cl))return 'claw';
    return 'slash'
  }
  function projectile(cl,i,card,ms,target=1-i){
    const a=frameOf(i),b=frameOf(target),p=rect(a),q=rect(b),kind=element(cl,card);
    const color=cl===101?'#88ebff':C[cl].color;
    tone(2300,400,.17,.14,'noise');

    if(cl>=100&&level>1&&!mutedMotion){
      const dx=(q.x-p.x)*.38,dy=(q.y-p.y)*.37;
      move(a,[{transform:'none'},{transform:kind==='slime'?'translateY(13%) scale(1.17,.75)':'scale(.93)',offset:.22},{transform:`translate(${dx}px,${dy}px) scale(${kind==='slime'?'.87,1.15':'1.08'})`,offset:.59},{transform:'none'}],ms+131)
    }
    if(kind==='slime'){
      burst(q.x,q.y,10,'#9dff59','bubble');return
    }
    if(card.hits>1&&kind==='slash')return;
    if(kind==='rock'){
      for(let j=0;j<4;j++)particle('rock',q.x+(j-1.5)*23,q.y-172,'#934d38',ms+74,0,172000/ms,13+j,0,j*19);
      return
    }
    if(kind==='web'){particle('web',q.x,q.y,'#e3c1ff',790,0,0,q.w*.62);return}
    if(kind==='breath'){
      const breath=add('fx-breath');breath.style.setProperty('--x',p.x+'px');breath.style.setProperty('--y',p.y+'px');
      move(breath,[{opacity:0,clipPath:`circle(0% at ${p.x}px ${p.y}px)`},{opacity:1,offset:.42,clipPath:`circle(110% at ${p.x}px ${p.y}px)`},{opacity:0}],ms+485,0,true);
      tone(440,2300,.32,.38,'noise');
      for(let j=0;j<29;j++){
        const a=(q.x-p.x)*(1.1+rand()),v=rand()*H-H*.4;
        particle('fire',p.x,p.y,j%2?'#ff5a0a':'#ffb540',480,a*2.4,v*2,19+rand()*22,-130,j*6)
      }
      return
    }
    if(kind==='ice'||kind==='arrow'||kind==='fire'){
      const dx=q.x-p.x,dy=q.y-p.y;
      for(let j=0;j<(kind==='fire'?11:card.hits||1);j++){
        particle(kind,p.x,p.y+(kind==='fire'?rand()*16-8:j*16),kind==='fire'?'#ff571e':kind==='ice'?'#8be9ff':'#66ffbf',ms+20,dx*1000/ms,dy*1000/ms,kind==='fire'?24-j:16,0,j*(kind==='fire'?7:31))
      }
      return
    }
    particle(kind,q.x,q.y,color,370,0,0,q.w*.67,0,ms*.47);
    if(kind==='claw'&&cl===101)burst(q.x,q.y,13,color,'shard')
  }
  function onCardPlay(card,cl,i,origin,attack,final,target=1-i){

    const f=frameOf(i),to=rect(frameOf(attack?target:i)),from=origin||rect(f);
    const mid={x:W*.5,y:clamp((to.y+from.y)*.5,104,H*.59)};
    const time=mutedMotion?0:level===1?100:final?500:258;
    const casting=place(add('fx-casting',origin?.html||`${symbol(card)}<b>${card.name}</b>`),mid.x,mid.y);
    casting.dataset.kind=cardKind(card);
    casting.style.setProperty('--accent',C[cl].color);
    const tx=from.x-mid.x,ty=from.y-mid.y;
    move(casting,[{opacity:.58,transform:`translate(${tx}px,${ty}px) rotate(-12deg) scale(.62)`},{opacity:1,transform:'scale(1.09)',offset:.47},{opacity:1,transform:'scale(1)',offset:.66},{opacity:0,transform:`translate(${to.x-mid.x}px,${to.y-mid.y}px) rotate(8deg) scale(.2)`}],time+45,0,true);
    sound('flip');
    if(attack)later(frameOf(i),()=>projectile(cl,i,card,Math.max(110,time*.48),target),time*.52);
    return time
  }

  function banner(who,rival){
    if(!level||!who)return;
    screen.querySelectorAll('.fx-turn.phase').forEach(n=>n.remove());
    const el=add('fx-turn phase',`<i></i> ${who} <i></i>`);el.classList.toggle('rival',rival);
    el.style.top=clamp(document.querySelector('.duelLine')?rect($('.duelLine')).y-28:(document.querySelector('.turn')?.getBoundingClientRect().top||H*.41)-23,74,H*.69)+'px';
    move(el,[{transform:'translateX(-57%)',opacity:0},{transform:'none',opacity:1,offset:.23},{transform:'none',opacity:1,offset:.71},{transform:'translateX(46%)',opacity:0}],rival?465:598,0,true)
  }
  function onTurnStart(r){
    const T=(zh,en)=>window.I18n?I18n.t(zh,en):zh;
    const g=r.game;let who=g.cur===r.mine?T('你的回合','Your Turn'):g.enemy?T('隊友回合','Ally Turn'):r.mode==='hunt'?T('魔物回合','Boss Turn'):r.mode==='bot'?T('電腦回合','AI Turn'):T('對手回合','Rival Turn');
    const key=[r.id,r.round,g.t,g.cur,r.mine].join('-');if(key===lastTurn)return;lastTurn=key;
    const M=window.Tactics,rise=g.enemy&&g.cur===r.mine&&g.t>1&&M?.isV4?.(g)&&M.moonLeft(g)===window.MoonConfig.turns; // a new moon is up
    if(rise){const x=M.moonAt(g);who=x.ico+' '+T(x.zh+'升起',x.en+' moon rises');setTimeout(()=>window.DuelFXControl?.play?.('heal',1.25),120)}
    if(!window.BattleShow?.turn(who,g.cur!==r.mine))banner(who,g.cur!==r.mine);
    if(g.cur===r.mine)sound('turn')
  }
  function blood(i,before,now,delay){
    const bar=$('#f'+i+' .meter span');if(!bar||before.hp===now.hp)return;
    const ratio=Math.max(0,before.hp)/now.max,goal=now.hp/now.max;
    const frames=[{transform:`scaleX(${ratio})`},{transform:`scaleX(${goal})`}];
    bar.style.width='100%';bar.style.transform=`scaleX(${goal})`;
    if(now.hp<before.hp){
      const late=add('fx-trail','',bar.parentElement,'em');
      late.style.width='100%';move(late,frames,380,delay+148,true)
    }
    move(bar,frames,now.hp>before.hp?290:95,delay)
  }


  function coins(r){
    const win=r.game.winner,a=rect(frameOf(1-win)),b=rect(frameOf(win));
    for(let i=0;i<2;i++)particle('coin',a.x,a.y,'#ffac17',480,0,54+i*32,10,0,i*82,b.x,b.y);
    label(win,'金幣 +2','#ffe06f','tag',39);label(1-win,'金幣 −2','#ffe0ac','tag',39);sound('coin')
  }
  function rewards(state,prev,win,delay){
    const r=state.room,g=r.game,me=state.me,cl=g.p[r.mine].cl,a=r.reward,panel=$('.end'),cover=$('.cover');
    if(!panel)return;
    const stars=me.stars,earned=a?.stars||0,xp=me.xp[cl]||0,from=prev?.me.xp[cl]||0;
    const progress=a?.xp&&prev&&from<=xp;
    const fresh=a?.fresh||win&&r.mode==='hunt'&&prev&&!prev.me.firstClears.includes(r.stage)&&me.firstClears.includes(r.stage);
    const next=win&&r.mode==='hunt'&&r.stage<4?Duel.monsters[r.stage+1]:-1;
    const levelUp=progress&&Math.floor(from/60)<Math.floor(xp/60);
    const stats=panel.querySelector('p');
    const meter=add('fx-earned','',panel);stats.after(meter);
    if(a?.xp){
      meter.innerHTML=`<div class="fx-exp"><b></b><span></span></div><div class="fx-expbar"><i></i></div>`;
      const finalLv=Math.max(a?.newLv||1, Math.min(60, 1+Math.floor(xp/60)), window.V3Heroes?window.V3Heroes.getProg(cl,me).lv:1);
      function show(value){
        const full=value>=3540,l=Math.max(Math.min(60,1+Math.floor(value/60)), value>=xp?finalLv:1);
        meter.querySelector('b').textContent='Lv. '+l;
        meter.querySelector('span').textContent=full?'MAX':(value%60)+' / 60';
        meter.querySelector('i').style.transform=`scaleX(${full?1:(value%60)/60})`
      }
      show(xp);
      if(progress){
        later(panel,()=>{
          let start=performance.now(),last=0;
          function inc(now){
            if(!panel.isConnected)return;
            const k=clamp((now-start)/1090,0,1);
            if(k===1||now-last>=29){show(from+Math.round((xp-from)*k));last=now}
            if(k<1)requestAnimationFrame(inc)
          }
          requestAnimationFrame(inc)
        },delay+160)
      }
    }
    if(fresh)add('fx-badge',_t('✦ 首次通關','✦ First Clear'),panel);
    if(levelUp){
      const up=add('fx-level','LEVEL UP',meter);
      move(up,[{opacity:0,transform:'scale(1.95)'},{opacity:1,transform:'scale(.9)',offset:.52},{transform:'scale(1)'}],415,delay+620);
      later(panel,()=>chord([659,988,1319]),delay+640)
    }
    if(next>=0){
      const teaser=add('fx-next',`<span class="avatar">${pic(next)}</span><b>${_t('下一關 ','Next: ')}${_cName(next)}</b>`,panel);
      meter.after(teaser)
    }
    if(earned&&prev){
      const star=$('header button.money');
      if(star){
        const number=star.lastChild;
        if(number?.nodeType===3) number.textContent=stars;
        later(panel,()=>{
          const a=rect(meter),b=rect(star),n=Math.min(level===1?3:6,earned);
          for(let j=1;j<=n;j++) particle('gem',a.x,a.y,'#57dcff',420,(rand()-.5)*120,45+rand()*45,9,0,j*45,b.x,b.y);
          sound('coin');move(star,[{scale:'1.2'},{scale:'1'}],220);
        },delay+60);
      }
    }
    const isTutWin=win&&state.room?.mode==='quest'&&state.room?.quest===0&&(!me.guidedOnboardingV1Done||window.MoonGuide?.active||window.MoonGuide?.step===7);
    if(isTutWin)delay=0;
    if(delay){
      cover.style.visibility='hidden';
      later(cover,()=>{cover.style.visibility='visible'},delay)
    }
    if(!isTutWin)move(cover,[{opacity:0},{opacity:1}],230,delay);
    move(panel.querySelector('h1'),[{transform:'scale(2.1)',opacity:0},{transform:'scale(.92)',opacity:1,offset:.69},{transform:'none'}],395,delay+55);
    move(panel.querySelector('.winner'),[{transform:'rotate(-19deg) scale(.35)',opacity:0},{transform:'rotate(4deg) scale(1.1)',opacity:1,offset:.74},{transform:'none'}],530,delay+63);

    if(win&&level>1&&!mutedMotion)panel.querySelectorAll('.medals .lit').forEach((star,j)=>{
      const time=delay+390+185*j;
      move(star,[{opacity:0,transform:'scale(2) rotate(-27deg)'},{opacity:1,transform:'scale(.81)',offset:.67},{opacity:1,transform:'none'}],311,time);
      later(star,()=>{tone([622,784,932][j],1175,.21,.11);const b=rect(star);burst(b.x,b.y,9,'#ffdb76')},time+147)
    });
    cover.classList.add(win?'fx-win':'fx-loss')
  }
  function onVictory(state,prev,delay){
    rewards(state,prev,true,delay);
    later($('.end'),()=>{
      sound('victory');
      for(let i=1;i<=5;i++)burst(i*W/6,H*.22,20,i%2?'#ffc83b':'#fff1be','ribbon',245)
    },delay)
  }
  function onDefeat(state,prev,delay){
    rewards(state,prev,false,delay);
    const panel=$('.end');
    const tip=add('fx-tip',window.I18n?I18n.t('下次試試先疊護甲，再用強化牌接攻擊。','Tip: Stack Armor first, then chain a Buff into an Attack.'):'下次試試先疊護甲，再用強化牌接攻擊。',panel);
    if(state.room.mode==='quest'||state.room.reward?.hint||panel.querySelector('.fx-tip'))tip.remove();else panel.querySelector('.fx-earned').after(tip);
    add('fx-cracks','<svg viewBox="0 0 400 660" preserveAspectRatio="none"><path d="M0 90L52 137L48 155L92 186L119 245L110 201L157 228 M52 137L88 126L125 151 M400 92L332 152L337 184L302 207L271 260 M332 152L303 143L278 167 M0 635L52 542L74 533L117 464 M400 630L367 550L313 520L303 490L284 471 M367 550L365 503L381 467"/></svg>',panel);
    later(panel,()=>sound('defeat'),delay)
  }
  let hiddenRound=null,freezeUntil=0;
  function syncDanger(r){
    const p=r?.game?.p?.[r.mine];
    lowHP=!!(p&&!r.shield&&r.phase==='play'&&p.hp>0&&p.hp<p.max*.25);
    body.classList.toggle('fx-danger',lowHP);refreshFrame()
  }


  function hitFlash(selector){
    if(level===0||mutedMotion||noShake)return;
    const el=$(selector);
    if(!el)return;
    el.classList.remove('fx-hit-flash');
    void el.offsetWidth;
    el.classList.add('fx-hit-flash');
    setTimeout(()=>el.classList.remove('fx-hit-flash'),210);
  }
  function comboBurst(combo){
    if(!combo)return;
    const text=window.I18n?.isEn()?combo.en:combo.zh;
    const el=add('fx-combo-burst',text);
    move(el,[{opacity:0,transform:'translate(-50%,-50%) scale(.72)'},{opacity:1,transform:'translate(-50%,-62%) scale(1.08)',offset:.25},{opacity:1,transform:'translate(-50%,-72%) scale(1)',offset:.78},{opacity:0,transform:'translate(-50%,-95%) scale(.96)'}],760,0,true);
    if(level>0&&!mutedMotion){
      const b=rect(frameOf(2));
      if(b)burst(b.x,b.y,20,'#ffd76a');
    }
    chord([523,659,784],.08,.24,.14);
  }

  function expedition(old,state,source){
    const r=state.room,g=r.game,prior=old?.room,prev=prior?.game,s=r.stageData||Duel.stages[r.quest];
    if(!prev||prior.round!==r.round||prior.id!==r.id){
      if(r.phase==='play'&&!entrance(r,s))onTurnStart(r);return
    }
    if(g.seq===prev.seq&&prior.phase===r.phase)return;

    intro?.remove();intro=null;
    serial++;
    const complete=r.phase==='over',thin=level<2||mutedMotion;
    let delay=0,enemyTurn=false;
    const impacts=[];
    for(const ev of (g.events||[])){
      const t=delay,i=ev.i;
      if(ev.key){
        const f=K[ev.key],p=g.p[i],o=i===r.mine?source:null,c=ev.cue;
        later(frameOf(i),()=>{
          const d=onCardPlay(f,p.cl,i,o,ev.n>0||f.d,complete&&g.won,2);
          later(frameOf(2),()=>{
            strikes(2,c,c?.loss??ev.n,ev.edge);
            if(ev.dodge)onDodge(2,true);
            if(c?c.armor>0:f.ar)onShield(ev.to,false,c?.armor);
            if(c?.heal)onHeal(ev.to,c.heal);
            if(c?.drain)onHeal(i,c.drain);
            if(!c&&(f.heal||f.leech||f.drain))onHeal(ev.to,Math.max(0,g.p[ev.to].hp-prev.p[ev.to].hp));
            if(c?.boost||f.bo||f.draw)onBuff(ev.to,f.draw?'抽牌':'強化');
            if(f.wk||f.ps)onDebuff(2,!!f.ps);
            if(f.dg)onDodge(i,false)
          },d)
        },t);
        delay+=(thin?104:complete&&g.won?510:270)+gapFor(c);
        if(c?.heal)impacts[ev.to]=delay;
        if(c?.drain)impacts[i]=delay;
      }else if(ev.boss){
        if(!enemyTurn&&!thin)delay+=164;
        const bossTime=delay;
        const first=!enemyTurn;
        enemyTurn=true;
        later(frameOf(i),()=>{
          if(first&&!thin)banner('魔物回合',true);
          if(!thin)projectile(Duel.monsters[s.ch],2,{},181,i);
          later(frameOf(i),()=>{
            if(ev.dodge)onDodge(i,true);
            if(ev.block)onShield(i,true,ev.block);
            if(ev.n)onDamage(i,ev.n)
          },thin?5:163)
        },bossTime);
        impacts[i]=bossTime+(thin?5:163);
        delay+=thin?40:185
      }else if(ev.phase||ev.combo){
        later(frameOf(2),()=>{
          const el=add('fx-turn duo',ev.combo?`<div class="portrait">${pic(g.p[0].cl)}</div>合擊 +4<div class="portrait">${pic(g.p[1].cl)}</div>`:'✦ 第二階段 ✦');
          el.style.top='32%';move(el,[{scale:1.5,opacity:0},{scale:1,opacity:1,offset:.3},{opacity:1,offset:.8},{opacity:0}],630,0,true);
          const b=rect(frameOf(2));burst(b.x,b.y,33,'#ffc965');sound('drop')
        },t)
      }else if(ev.rescue)later(frameOf(i),()=>onHeal(1-i,g.p[1-i].hp),t)
    }
    if(g.last?.cue?.hits?.some(h=>h.amount>0)||g.enemy.hp<prev.enemy.hp){
      hitFlash('#f2 .frame');
      if(level>0)sound('hit');
    }
    if(g.last?.cue?.combo){
      comboBurst(g.last.cue.combo);
    }
    if((g.lastEnemyHit||0)>0||g.p[0].hp<prev.p[0].hp){
      hitFlash('#f0 .frame');
      if(level>0)sound('hit');
    }
    for(let j=0;j<g.p.length;j++)blood(j,prev.p[j],g.p[j],impacts[j]??Math.min(delay,330));
    blood(2,prev.enemy,g.enemy,thin?50:complete&&g.won?490:249);
    if(complete){
      syncDanger(null);
      if(g.won){
        vanish(2,delay+95);
        const reveal=delay+(thin?35:435);
        onVictory(state,old,reveal);
        return reveal
      }else onDefeat(state,old,delay+90)
    }else later(frameOf(g.cur),()=>onTurnStart(r),delay+(!thin&&enemyTurn?288:65))
  }

  function transition(old,state,op,presented){
    const r=state.room,g=r?.game,from=source;source=null;
    syncDanger(r);
    region(g?.enemy?(r.stageData||Duel.stages[r.quest]):null);
    if(old?.room?.id!==r?.id||old?.room?.round!==r?.round||!level||!g){
      serial++;intro?.remove();intro=null;
      screen.querySelectorAll('.fx-turn,.fx-label,.fx-casting,.fx-ghost,.fx-breath').forEach(n=>n.remove())
    }
    if(!level||!g){hiddenRound=null;return}
    if(presented){
      serial++;intro?.remove();intro=null;hiddenRound=null;
      if(r.phase==='over'){
        lastEnd=r.id+'-'+r.round;
        syncDanger(null);
        if(g.enemy?g.won:r.mine===g.winner||r.mode==='local')onVictory(state,old,90);
        else onDefeat(state,old,90);
        return 90;
      }
      if(!r.shield)onTurnStart(r);
      return;
    }
    if(g.enemy)return expedition(old,state,from);
    if(r.shield){if(op==='play')hiddenRound={old,from};return}
    const replay=op==='reveal'&&hiddenRound;
    if(replay)old=replay.old;
    hiddenRound=null;
    const prior=old?.room,same=prior?.id===r.id&&prior.round===r.round,prev=same&&prior.game;
    const last=g.last,played=prev&&last&&last.t!==prev.last?.t,over=r.phase==='over';
    let impact=0;
    if(played){
      serial++;
      const i=last.i,j=1-i,c=K[last.key],p=g.p[i],q=g.p[j],before=prev.p[j];
      const dodged=last.cue?!!last.cue.dodge:!!(before.dg&&!q.dg&&g.log.some(([t,m])=>t===last.t&&m.includes('閃避成功')));
      const attack=!!(c.d||last.delta[j]<0||dodged||c.ps||c.wk||c.discard||c.steal);
      impact=onCardPlay(c,p.cl,i,replay?replay.from:from,attack,over);
      for(let k=0;k<2;k++)blood(k,prev.p[k],g.p[k],impact);
      later(frameOf(i),()=>{
        if(dodged)onDodge(j,true);
        else {
          if(!last.cue&&before.ar>0&&!c.pierce&&attack&&before.ar-2*Math.max(0,q.turns-before.turns)>q.ar)onShield(j,true);
          if(q.ps>before.ps||q.wk>before.wk||c.ps||c.wk||c.discard||c.steal||q.statuses?.includes('暫停一回'))onDebuff(j,!!c.ps||q.ps>before.ps)
        }
        if(last.cue?.armor||p.ar>prev.p[i].ar)onShield(i,false,last.cue?.armor);
        if(c.bo||p.bo>prev.p[i].bo||c.draw||p.statuses?.length>prev.p[i].statuses?.length)onBuff(i,c.draw&&!c.bo?'抽牌':'強化');
        if(c.dg)onDodge(i,false);
        for(let k=0;k<2;k++){
          const delta=last.delta[k],after=g.p[k].hp-prev.p[k].hp-delta;
          if(k===j)strikes(k,last.cue,-delta,last.edge);
          else if(delta<0)onDamage(k,-delta);
          if(delta>0)onHeal(k,delta);
          if(k===i&&c.heal&&!delta)onHeal(k,0);
          if(after)later(frameOf(k),()=>after>0?onHeal(k,after):onDamage(k,-after),delta?148+gapFor(last.cue):0)
        }
      },impact);
      impact+=gapFor(last.cue)
    }
    if(over){
      const endKey=r.id+'-'+r.round;
      if(endKey===lastEnd||!prev||prior.phase==='over')return;
      lastEnd=endKey;syncDanger(null);
      const multi=r.mode==='room'||r.mode==='local';
      if(r.mode==='hunt'&&r.mine===g.winner)vanish(1-g.winner,impact+42);
      if(multi)later(frameOf(g.winner),()=>coins(r),impact+170);
      const delay=mutedMotion?0:impact+(multi?745:365);
      if(r.mine===g.winner||r.mode==='local')onVictory(state,old,delay);else onDefeat(state,old,delay)
    }else if(!splash&&r.phase==='play')later(frameOf(g.cur),()=>onTurnStart(r),impact+(played?138:12))
  }
  window.__moonAudio=mixer;
  function setMuted(muted){sdkMuted=!!muted;mixer?.configure(sdkMuted?false:audioOn,sdkMuted?false:musicOn,sfxVol,musicVol)}
  // Class Duel V3: runtime control of the existing FX / audio settings (same state the legacy settings dialog edits)
  window.DuelFXControl={
    setQuality(n){setting=clamp(Number(n)||0,0,3);cap=3;set('cd-fx-level',setting);fxLevel();},
    getQuality:()=>setting,
    setStill(v){noShake=!!v;set('cd-fx-still',noShake);fxLevel();},
    getStill:()=>!!noShake,
    setAudio({sfx,music,sfxVol:sv,musicVol:mv}={}){
      if(typeof sfx==='boolean')audioOn=sfx; if(typeof music==='boolean')musicOn=music;
      if(typeof sv==='number')sfxVol=clamp(sv,0,1); if(typeof mv==='number')musicVol=clamp(mv,0,1);
      saveAudio(); if(!sdkMuted)mixer?.configure(audioOn,musicOn,sfxVol,musicVol);
    },
    getAudio:()=>({sfx:audioOn,music:musicOn,sfxVol,musicVol}),
    beginCast(){serial++;intro?.remove();intro=null;},
    play:(k,r)=>sound(k,r),
    clip:(name,o)=>mixer?.clip?.(name,o)||(()=>{}),
    loadClips:names=>names.forEach(n=>mixer?.loadClip?.(n)),
    level:()=>level
  };
  return {opening,ready,beginSummon,onSummon,abort:()=>finishSummon(true),tutorial,options,config,remember,busy,transition,setMuted,
    metrics:()=>({level,cap,count,peak,limit:limits[level],reduce:mutedMotion,shake:shakeOK()})}

};
