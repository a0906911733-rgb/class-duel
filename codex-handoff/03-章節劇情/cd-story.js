/*!
 * cd-story.js — Class Duel 劇情引擎（電影畫面 + 旁白 + 角色對話）
 * 每一章只要寫一份劇本陣列，呼叫 CDStory.play(劇本, 選項)。
 *
 * 劇本的每一行可以是：
 *   { scene:'forest', fx:['fireflies','fog'] }       換場景（可同時加持續特效）
 *   { card:'第一章', sub:'苔光林地' }                  章節標題卡
 *   { narr:'旁白文字' }                                旁白字幕（電影式，置中）
 *   { who:'leo', say:'台詞', show:['leo'], hide:[] }  角色說話（出現在對話框）
 *   { fx:'bells13' }                                   一次性特效（可和上面任何一行合併）
 *   { memory:true } / { memory:false }                 進入／離開「月之記憶」畫面
 *   { note:'證詞：……' }                                調查筆記更新提示
 *   { choice:'問題', options:[{label:'選項', go:'標籤'}] }、{ id:'標籤' }、{ go:'標籤' }
 *   { wait:1500 }                                      停一下
 * 文字中用〈〉包住的字會發金光。
 *
 * 場景：forest market village mine city harbor plateau tower dream cathedral observatory temple moon memory
 * 持續特效：stars fireflies fog rain embers snow lanterns shards
 * 一次性特效：bells13 shatter meteors rise eyes lightning summon flash shake rumble
 */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ───────── 樣式 ─────────
  const CSS = `
  .cds{position:fixed;inset:0;max-width:520px;margin:auto;overflow:hidden;background:#02040a;color:#f3ecd6;user-select:none;cursor:pointer;
    font-family:"Noto Sans TC",system-ui,sans-serif;z-index:100}
  .cds *{box-sizing:border-box}
  .cds-cam{position:absolute;inset:0}
  .cds-bg{position:absolute;inset:-8%;opacity:0;transition:opacity 1.2s ease}
  .cds-bg.on{opacity:1;animation:cds-push 16s ease-out forwards}
  .cds-bg svg{width:100%;height:100%;display:block}
  .cds-bg .img{position:absolute;inset:0;background-size:cover;background-position:center}
  @keyframes cds-push{from{transform:scale(1.1) translateY(2%)}to{transform:none}}
  .cds-memory .cds-bg,.cds-memory .cds-chars{filter:grayscale(1) sepia(.3) hue-rotate(170deg) saturate(2.2) brightness(.9) contrast(1.1)}
  .cds-scan{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s;z-index:12;background:repeating-linear-gradient(0deg,rgba(255,255,255,.06) 0 1px,transparent 1px 3px)}
  .cds-memory .cds-scan{opacity:1;animation:cds-glitch 2.5s steps(1) infinite}
  @keyframes cds-glitch{0%,92%{transform:none}93%{transform:translateX(-4px)}95%{transform:translateX(5px)}97%{transform:none}}
  .cds-memtag{position:absolute;top:13%;left:0;right:0;text-align:center;z-index:13;font-size:12px;letter-spacing:6px;color:#bfe6ff;opacity:0;transition:opacity .5s;text-shadow:0 0 8px #4fb6ff}
  .cds-memory .cds-memtag{opacity:1;animation:cds-blink 1.4s infinite}
  @keyframes cds-blink{50%{opacity:.3}}
  .cds canvas{position:absolute;inset:0;pointer-events:none;z-index:8}
  .cds-bar{position:absolute;left:0;right:0;height:7%;background:#000;z-index:20}.cds-bar.t{top:0}.cds-bar.b{bottom:0}
  .cds-chars{position:absolute;left:0;right:0;bottom:30%;height:44%;pointer-events:none;z-index:9}
  .cds-ch{position:absolute;bottom:0;width:34%;height:100%;display:flex;align-items:flex-end;justify-content:center;opacity:0;transform:translateY(20px);transition:opacity .35s,filter .35s,transform .35s}
  .cds-ch.on{opacity:1;transform:none}.cds-ch.dim{filter:brightness(.4) saturate(.6)}.cds-ch.talk{transform:translateY(-6px)}
  .cds-ch.left{left:2%}.cds-ch.center{left:33%}.cds-ch.right{right:2%}
  .cds-fig{width:96%;aspect-ratio:3/4;border-radius:50% 50% 14px 14px;border:2px solid rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;
    font-size:46px;font-weight:800;color:rgba(255,255,255,.9);box-shadow:0 10px 30px rgba(0,0,0,.6);overflow:hidden}
  .cds-fig img{width:100%;height:100%;object-fit:cover}
  .cds-ch.shake{animation:cds-chs .35s}
  @keyframes cds-chs{25%{transform:translateX(-6px)}50%{transform:translateX(6px)}75%{transform:translateX(-3px)}}
  .cds-narr{position:absolute;left:7%;right:7%;bottom:12%;z-index:21;text-align:center;font-family:"Noto Serif TC","Songti TC",serif;font-size:19px;line-height:1.9;
    letter-spacing:2px;text-shadow:0 2px 6px #000,0 0 18px rgba(0,0,0,.95);min-height:4em;opacity:0;transition:opacity .4s}
  .cds-narr.on{opacity:1}
  .cds-box{position:absolute;left:3%;right:3%;bottom:9%;height:22%;border-radius:14px;padding:24px 18px 12px;z-index:21;opacity:0;transform:translateY(10px);transition:opacity .3s,transform .3s;
    background:linear-gradient(180deg,rgba(14,20,44,.92),rgba(8,12,28,.96));border:1px solid #6b5a2e;box-shadow:0 0 0 1px rgba(201,165,86,.25) inset,0 10px 30px rgba(0,0,0,.6)}
  .cds-box.on{opacity:1;transform:none}
  .cds-name{position:absolute;left:16px;top:-14px;padding:4px 16px;border-radius:8px;font-weight:800;font-size:15px;letter-spacing:2px;color:#2a1c04;background:linear-gradient(180deg,#ffe8a8,#d9a640)}
  .cds-text{font-size:17px;line-height:1.75;letter-spacing:1px}
  .cds em{font-style:normal;color:#ffd77a;text-shadow:0 0 8px rgba(255,190,80,.7)}
  .cds .c{display:inline-block;opacity:0;animation:cds-ch .45s forwards}
  @keyframes cds-ch{from{opacity:0;filter:blur(4px);transform:translateY(4px)}to{opacity:1;filter:none;transform:none}}
  .cds-card{position:absolute;inset:0;z-index:22;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;pointer-events:none;opacity:0}
  .cds-card.on{animation:cds-card 4s ease forwards}
  .cds-card small{font-size:13px;letter-spacing:8px;color:#c9a556}
  .cds-card b{font-family:"Noto Serif TC",serif;font-size:44px;letter-spacing:10px;color:#fff3cf;text-shadow:0 0 22px rgba(255,200,110,.8),0 4px 10px #000}
  .cds-card i{width:200px;height:1px;background:linear-gradient(90deg,transparent,#c9a556,transparent)}
  @keyframes cds-card{0%{opacity:0;letter-spacing:20px}20%{opacity:1}80%{opacity:1}100%{opacity:0}}
  .cds-count{position:absolute;top:14%;left:0;right:0;text-align:center;z-index:14;font-family:"Noto Serif TC",serif;font-size:60px;color:#fff3cf;opacity:0;text-shadow:0 0 24px rgba(255,210,120,.9)}
  .cds-count.pop{animation:cds-pop .5s ease-out forwards}.cds-count.red{color:#ff9a9a;text-shadow:0 0 30px #ff3a3a}
  @keyframes cds-pop{0%{opacity:0;transform:scale(1.6)}30%{opacity:1;transform:none}100%{opacity:.85}}
  .cds-eye{position:absolute;display:flex;gap:12px;z-index:9;opacity:0;animation:cds-eye 6s ease-in-out forwards}
  .cds-eye b{width:12px;height:5px;border-radius:50%;background:#ff3a3a;box-shadow:0 0 12px 4px #ff1a1a}
  @keyframes cds-eye{0%{opacity:0;transform:scaleY(.1)}15%{opacity:1;transform:none}40%{opacity:1}43%{transform:scaleY(.1)}46%{transform:none}100%{opacity:1}}
  .cds-toast{position:absolute;left:50%;top:17%;transform:translateX(-50%);z-index:24;padding:9px 16px;border-radius:10px;font-size:13px;white-space:nowrap;
    background:rgba(14,20,44,.95);border:1px solid #6fb4ff;color:#bfe3ff;opacity:0;transition:opacity .3s,transform .3s}
  .cds-toast.on{opacity:1;transform:translate(-50%,6px)}
  .cds-choices{position:absolute;left:8%;right:8%;top:30%;display:none;flex-direction:column;gap:12px;z-index:25}
  .cds-choices.on{display:flex}
  .cds-choices button{padding:14px;border-radius:12px;border:1px solid #c9a556;background:rgba(14,20,44,.95);color:#f3e3b0;font:inherit;font-size:16px;cursor:pointer}
  .cds-tools{position:absolute;top:calc(7% + 10px);right:10px;display:flex;gap:6px;z-index:30}
  .cds-tools button{padding:6px 11px;border-radius:14px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);color:#fff;font:inherit;font-size:12px;cursor:pointer}
  .cds-tools button[aria-pressed="true"]{border-color:#e0b450;color:#ffe08a}
  .cds-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:19}
  .cds-fade{position:absolute;inset:0;background:#000;opacity:1;transition:opacity 1s;pointer-events:none;z-index:40}
  .cds-log{position:absolute;inset:0;z-index:35;background:rgba(4,8,20,.96);padding:70px 18px 20px;overflow-y:auto;display:none}
  .cds-log.on{display:block}.cds-log p{margin:0 0 12px;font-size:14px;line-height:1.6;color:#cfd8f5}.cds-log b{color:#e0b450;margin-right:6px}
  .cds-gate{position:absolute;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#02040a}
  .cds-gate h2{font-family:"Noto Serif TC",serif;font-size:28px;letter-spacing:6px;color:#fff3cf;margin:0}
  .cds-gate p{font-size:13px;color:#8d97b8;letter-spacing:2px;text-align:center;line-height:1.9;margin:0}
  .cds-gate button{padding:12px 34px;border-radius:10px;border:1px solid #c9a556;background:linear-gradient(180deg,#ffe8a8,#e0b450);color:#3b2206;font:inherit;font-weight:800;font-size:16px;letter-spacing:3px;cursor:pointer}
  .cds-win{animation:cds-wn 4s ease-in-out infinite}@keyframes cds-wn{50%{opacity:.35}}
  .cds-sway{animation:cds-sw 3s ease-in-out infinite;transform-origin:top}@keyframes cds-sw{50%{transform:rotate(4deg)}}
  .cds-bell{transform-origin:200px 300px;animation:cds-bs 1.2s ease-in-out infinite}@keyframes cds-bs{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
  .cds-spin{transform-origin:200px 360px;animation:cds-spin 30s linear infinite}@keyframes cds-spin{to{transform:rotate(360deg)}}
  @media (prefers-reduced-motion:reduce){.cds *{animation-duration:.01ms!important;animation-iteration-count:1!important}}`;

  // ───────── 場景（共用的程式插圖） ─────────
  const sky = (id, stops, cy = '20%') => `<defs><radialGradient id="${id}" cx="50%" cy="${cy}" r="95%">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</radialGradient></defs><rect width="400" height="720" fill="url(#${id})"/>`;
  const moonCrack = (x = 200, y = 120, r = 46) => `<path d="M${x - 30} ${y - 50} L${x - 8} ${y - 8} L${x - 20} ${y + 4} L${x + 10} ${y + 36} L${x} ${y + 44} L${x + 30} ${y + 80}" stroke="#cfefff" stroke-width="2" fill="none" opacity=".85" style="filter:drop-shadow(0 0 6px #8fd8ff)"/>`;
  const trees = (fill = '#030805') => `<g fill="${fill}"><path d="M0 720V430l22 50 12-70 16 60 10-110 14 120 18-40 6 270z"/><path d="M400 720V420l-22 60-12-80-16 70-10-110-14 130-16-40-4 240z"/><path d="M110 720l18-150 12 40 14-90 12 100 20-50 10 150z" opacity=".85"/><path d="M230 720l15-120 15 50 10-90 15 110 15-40 8 90z" opacity=".85"/></g>`;
  const city = (fill = '#07102a', lights = true) => `<path fill="${fill}" d="M0 720V560l30-10 20 18 26-24 34 8 18-30 10 10 10-50 10 50 12-12 8-56 6-40 6 40 8 56 12 12 10-50 10 50 10-10 18 30 34-8 26 24 20-18 30 10v160z"/>${lights ? '<g fill="#ffd77a"><rect class="cds-win" x="197" y="490" width="6" height="9"/><rect class="cds-win" x="170" y="540" width="3" height="5" style="animation-delay:1s"/><rect class="cds-win" x="228" y="536" width="3" height="5" style="animation-delay:2s"/></g>' : ''}`;
  const SCENES = {
    forest: () => sky('s-for', ['#1a3a4a', '#0b1630', '#0d2418', '#050a06'], '10%') + moonCrack(200, 90) + trees() + '<ellipse cx="200" cy="690" rx="260" ry="80" fill="rgba(60,120,70,.25)"/>',
    market: () => sky('s-mk', ['#2a1a3a', '#120c24', '#0a0812']) + trees('#06040c') +
      '<g>' + [60, 130, 200, 270, 340].map((x, i) => `<g class="cds-sway" style="animation-delay:${i * .4}s"><line x1="${x}" y1="430" x2="${x}" y2="470" stroke="#3a2a1a" stroke-width="2"/><ellipse cx="${x}" cy="480" rx="14" ry="18" fill="#ff9a4a" opacity=".9" style="filter:drop-shadow(0 0 12px #ffb05a)"/></g>`).join('') + '</g>' +
      '<g fill="#140a10"><path d="M20 720V560h80l10-30h-100zM130 720V570h70l10-30h-90zM230 720V560h80l10-30h-100zM320 720V570h70l10-30h-90z"/></g>',
    village: () => sky('s-vl', ['#1f2f5a', '#0e1838', '#060a18']) + moonCrack(290, 110, 30) + '<g fill="#0a0f22"><path d="M30 720V560l50-40 50 40v160zM150 720V580l40-34 40 34v140zM260 720V570l50-44 50 44v150z"/></g><g fill="#ffd77a"><rect class="cds-win" x="70" y="600" width="12" height="14"/><rect class="cds-win" x="300" y="610" width="12" height="14" style="animation-delay:1.5s"/></g>',
    mine: () => sky('s-mn', ['#4a1a0a', '#2a0c06', '#0a0402'], '90%') + '<path d="M0 0 H400 V200 Q300 260 200 230 Q100 260 0 200Z" fill="#120604"/><path d="M0 720 V520 Q100 470 200 500 Q300 470 400 520 V720Z" fill="#1a0804"/><ellipse cx="200" cy="560" rx="160" ry="40" fill="rgba(255,120,40,.35)" style="filter:blur(12px)"/>',
    city: () => sky('s-ct', ['#2a3a6a', '#141c3a', '#060814']) + city('#0a1230'),
    harbor: () => sky('s-hb', ['#3a4a5a', '#1a2430', '#0a0e14']) + '<rect y="520" width="400" height="200" fill="#0c1620"/><path d="M60 520 V440 l40-30 V520z M90 520 l50-90 V520z" fill="#060a10"/><path d="M260 540 h100 l-10 20 h-80z M300 540 V460 M300 470 l40 30 h-40" stroke="#060a10" stroke-width="4" fill="#060a10"/>',
    plateau: () => sky('s-pl', ['#3a3a4a', '#1a1a2a', '#0a0a12']) + '<path d="M0 720 V560 L80 520 L160 550 L240 500 L320 540 L400 510 V720Z" fill="#14141e"/>',
    tower: () => sky('s-tw', ['#3a2a6a', '#140c33', '#03020a']) + '<defs><radialGradient id="cds-mg" cx="38%" cy="38%"><stop offset="0" stop-color="#fbfffd"/><stop offset=".55" stop-color="#c8f2ea"/><stop offset="1" stop-color="#6cc3c4"/></radialGradient></defs><circle class="cds-moon" cx="300" cy="190" r="52" fill="url(#cds-mg)" style="filter:drop-shadow(0 0 26px rgba(150,235,225,.7));transition:opacity .2s"/><path fill="#0a0820" d="M120 720V300l20-30h120l20 30v420z"/><path fill="#0d0a2a" d="M130 270 L200 150 L270 270 Z"/><rect x="150" y="300" width="100" height="120" fill="#05040f"/><g class="cds-bell"><line x1="200" y1="300" x2="200" y2="320" stroke="#c9a556" stroke-width="4"/><path d="M168 380 Q168 320 200 318 Q232 320 232 380 L240 392 H160 Z" fill="#c9a556"/></g>',
    dream: () => sky('s-dr', ['#6a5aa8', '#3a2a6a', '#1a1238']) + '<g fill="rgba(255,220,255,.18)"><circle cx="80" cy="200" r="60"/><circle cx="320" cy="320" r="90"/><circle cx="160" cy="520" r="70"/></g>',
    cathedral: () => sky('s-ca', ['#2b2f6e', '#0e1233', '#03040c'], '50%') + '<g fill="#0a0d2a"><rect x="20" width="34" height="720"/><rect x="346" width="34" height="720"/><path d="M120 0 H280 V200 Q200 120 120 200Z"/></g><g class="cds-spin" fill="none" stroke="#bfe6ff" stroke-width="1.4" opacity=".7"><circle cx="200" cy="360" r="140"/><path d="M200 220 L321 430 L79 430 Z M200 500 L79 290 L321 290 Z"/></g>',
    observatory: () => sky('s-ob', ['#0a2a4a', '#081830', '#02040a']) + '<path d="M90 720 V460 Q200 360 310 460 V720Z" fill="#081022"/><path d="M200 380 L320 300" stroke="#1a2a4a" stroke-width="16"/>',
    temple: () => sky('s-te', ['#1a4a5a', '#0a2a3a', '#02080c']) + '<g fill="#061a22"><rect x="60" y="300" width="24" height="420"/><rect x="316" y="300" width="24" height="420"/><path d="M40 300 H360 L200 200Z"/></g>',
    moon: () => sky('s-mo', ['#cfefff', '#5ab6ff', '#0b2a4a', '#02040a'], '50%'),
    memory: () => sky('s-me', ['#3a5a7a', '#1a2a4a', '#0a1020']) + '<path fill="#0a1020" d="M150 720V340l50-120 50 120v380z"/><path d="M186 216 a10 10 0 1 1 28 0 l6 30 h-40z" fill="#cfefff" opacity=".9"/>',
  };

  // ───────── 角色預設（遊戲可以用 CDStory.chars 補上自己的角色） ─────────
  const CHARS = {
    narr: { name: '', voice: { pitch: .9, rate: .86, gender: 'female' } },
    me: { name: '你', pos: 'left', glyph: '你', bg: 'radial-gradient(circle at 40% 30%,#5b6fb5,#1c2550)', voice: { pitch: 1.05, rate: 1, gender: 'male' } },
  };

  // ───────── 狀態 ─────────
  let el, cv, cx, P = [], loops = new Set(), shakeT = 0, shakeA = 0, last = 0, ac, synth = window.speechSynthesis, voices = [];
  let script = [], idx = 0, opts = {}, voiceOn = true, auto = true, busy = false, typing = false, advanceTimer = null, logLines = [], resolveEnd;

  function build() {
    if (!$('#cds-css')) { const s = document.createElement('style'); s.id = 'cds-css'; s.textContent = CSS; document.head.appendChild(s); }
    el = document.createElement('div'); el.className = 'cds';
    el.innerHTML = `<div class="cds-cam"><div class="cds-bgs"></div><canvas></canvas><div class="cds-eyes"></div>
      <div class="cds-chars"><div class="cds-ch left"><div class="cds-fig"></div></div><div class="cds-ch center"><div class="cds-fig"></div></div><div class="cds-ch right"><div class="cds-fig"></div></div></div></div>
      <div class="cds-scan"></div><div class="cds-memtag">— 月 之 記 憶 —</div><div class="cds-count"></div>
      <div class="cds-bar t"></div><div class="cds-bar b"></div>
      <div class="cds-card"><small></small><b></b><i></i></div>
      <div class="cds-narr" aria-live="polite"></div>
      <div class="cds-box"><div class="cds-name"></div><div class="cds-text" aria-live="polite"></div></div>
      <div class="cds-choices"></div><div class="cds-toast"></div>
      <div class="cds-tools"><button data-t="voice" aria-pressed="true">語音</button><button data-t="auto" aria-pressed="true">自動</button><button data-t="log">記錄</button><button data-t="skip">跳過</button></div>
      <div class="cds-flash"></div><div class="cds-log"></div><div class="cds-fade"></div>
      <div class="cds-gate"><h2></h2><p>建議開啟聲音<br>旁白與對話會用裝置內建的語音朗讀</p><button>開始</button></div>`;
    document.body.appendChild(el);
    cv = $('canvas', el); cx = cv.getContext('2d');
    const fit = () => { const r = devicePixelRatio || 1; cv.width = el.clientWidth * r; cv.height = el.clientHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); };
    fit(); addEventListener('resize', fit);
    el.addEventListener('click', e => { if (e.target.closest('button,.cds-gate')) return; if ($('.cds-log', el).classList.contains('on')) { $('.cds-log', el).classList.remove('on'); return; } tap(); });
    $('.cds-tools', el).addEventListener('click', e => { const t = e.target.dataset.t; if (!t) return; e.stopPropagation();
      if (t === 'voice') { voiceOn = !voiceOn; e.target.setAttribute('aria-pressed', voiceOn); if (!voiceOn) synth && synth.cancel(); }
      if (t === 'auto') { auto = !auto; e.target.setAttribute('aria-pressed', auto); if (auto && !typing && !busy) schedule(800); }
      if (t === 'log') { const l = $('.cds-log', el); l.innerHTML = logLines.map(([n, s]) => `<p>${n ? `<b>${n}</b>` : ''}${s.replace(/</g, '&lt;')}</p>`).join('') + '<p style="text-align:center;color:#8d97b8">點一下關閉</p>'; l.classList.add('on'); l.scrollTop = l.scrollHeight; }
      if (t === 'skip') { synth && synth.cancel(); finish(); } });
    if (synth) { const lv = () => voices = synth.getVoices().filter(v => /zh|cmn/i.test(v.lang)); lv(); synth.onvoiceschanged = lv; }
    last = performance.now(); requestAnimationFrame(loop);
  }

  // ───────── 粒子與持續特效 ─────────
  const W = () => el.clientWidth, H = () => el.clientHeight;
  function add(p) { P.push(Object.assign({ life: 0, max: 800, vx: 0, vy: 0, g: 0, dr: 1, s: 2, c: '#fff', t: 'dot' }, p)); }
  function burst(x, y, n, c, sp = 5) { for (let i = 0; i < n; i++) { const a = rnd(0, 7), s = rnd(1, sp); add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, g: .08, dr: .97, s: rnd(1, 3), c, max: rnd(400, 900) }); } }
  const LOOPS = {
    stars: () => { if (P.filter(p => p.t === 'star').length < 80) add({ t: 'star', x: rnd(0, W()), y: rnd(0, H() * .55), s: rnd(.6, 1.8), ph: rnd(0, 7), max: 1e9 }); },
    fireflies: () => { if (Math.random() < .08) add({ x: rnd(0, W()), y: rnd(H() * .45, H() * .85), vx: rnd(-.3, .3), vy: rnd(-.4, -.1), s: rnd(1.5, 2.5), c: '#d8ff9a', max: rnd(3000, 5000), t: 'glow' }); },
    fog: () => { if (Math.random() < .05) add({ t: 'smoke', x: -60, y: rnd(H() * .55, H() * .85), vx: rnd(.3, .7), s: rnd(40, 70), c: 'rgba(170,180,220,1)', max: 9000 }); },
    rain: () => { for (let i = 0; i < 3; i++) add({ t: 'line', x: rnd(-40, W()), y: -20, vx: 2, vy: rnd(14, 18), s: 1, c: 'rgba(190,210,255,.6)', max: 900 }); },
    embers: () => { if (Math.random() < .3) add({ x: rnd(0, W()), y: H() + 10, vx: rnd(-.4, .4), vy: rnd(-2.5, -1), s: rnd(1, 2.5), c: '#ffb05a', max: rnd(2000, 4000), t: 'glow' }); },
    snow: () => { if (Math.random() < .4) add({ x: rnd(0, W()), y: -10, vx: rnd(-.5, .5), vy: rnd(.6, 1.6), s: rnd(1, 2.5), c: '#fff', max: 9000 }); },
    lanterns: () => { if (Math.random() < .03) add({ x: rnd(0, W()), y: H(), vx: rnd(-.2, .2), vy: rnd(-.8, -.4), s: rnd(3, 5), c: '#ffb05a', max: 9000, t: 'glow' }); },
    shards: () => { if (Math.random() < .06) add({ t: 'shard', x: rnd(W() * .3, W() * .7), y: -10, vx: rnd(-.6, .6), vy: rnd(1, 2), r: 0, vr: rnd(-.05, .05), s: rnd(3, 6), c: '#bfefff', max: 8000 }); },
  };
  function loop(t) {
    const dt = Math.min(40, t - last); last = t; if (!el) return;
    if (!reduce()) loops.forEach(k => LOOPS[k] && LOOPS[k]());
    cx.clearRect(0, 0, W(), H());
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt; if (p.life > p.max || p.y > H() + 80 || p.x > W() + 100) { P.splice(i, 1); continue; }
      const k = 1 - p.life / p.max;
      if (p.t === 'star') { cx.globalAlpha = .4 + .6 * Math.abs(Math.sin(p.ph + t / 900)); cx.fillStyle = '#fff'; cx.fillRect(p.x, p.y, p.s, p.s); continue; }
      p.vx *= p.dr; p.vy = p.vy * p.dr + p.g; p.x += p.vx * dt / 16; p.y += p.vy * dt / 16;
      cx.globalAlpha = Math.max(0, Math.min(1, k * 3, k));
      if (p.t === 'line') { cx.strokeStyle = p.c; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx, p.y - p.vy * 1.4); cx.stroke(); }
      else if (p.t === 'smoke') { cx.globalAlpha = .22 * Math.sin(Math.PI * p.life / p.max); const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); g.addColorStop(0, 'rgba(170,180,220,.5)'); g.addColorStop(1, 'rgba(170,180,220,0)'); cx.fillStyle = g; cx.beginPath(); cx.ellipse(p.x, p.y, p.s * 1.8, p.s * .7, 0, 0, 7); cx.fill(); }
      else if (p.t === 'glow') { cx.globalAlpha *= .6 + .4 * Math.sin(t / 300 + p.x); cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 10; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fill(); cx.shadowBlur = 0; }
      else if (p.t === 'shard') { p.r += p.vr * dt / 16; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.shadowColor = '#bff0ff'; cx.shadowBlur = 12;
        cx.beginPath(); cx.moveTo(0, -p.s * 2); cx.lineTo(p.s, 0); cx.lineTo(0, p.s * 2); cx.lineTo(-p.s, 0); cx.closePath(); cx.fill(); cx.restore(); cx.shadowBlur = 0; }
      else if (p.t === 'meteor') { cx.strokeStyle = p.c; cx.lineWidth = p.s; cx.shadowColor = '#9fe0ff'; cx.shadowBlur = 12; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 9, p.y - p.vy * 9); cx.stroke(); cx.shadowBlur = 0;
        if (p.y > p.ground) { burst(p.x, p.ground, 8, '#bfefff'); P.splice(i, 1); } }
      else if (p.t === 'ring') { cx.strokeStyle = p.c; cx.lineWidth = 3 * k; cx.beginPath(); cx.arc(p.x, p.y, p.R * (1 - k) + 5, 0, 7); cx.stroke(); }
      else if (p.t === 'bolt') { cx.strokeStyle = '#fff27a'; cx.shadowColor = '#fff27a'; cx.shadowBlur = 16; cx.lineWidth = 5 * k; cx.beginPath(); p.pts.forEach((q, j) => j ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.stroke(); cx.shadowBlur = 0; }
      else { cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.s * (.4 + .6 * k), 0, 7); cx.fill(); }
    }
    cx.globalAlpha = 1;
    if (shakeT > 0) { shakeT -= dt; const a = shakeA * Math.max(0, shakeT) / 400; $('.cds-cam', el).style.transform = `translate(${rnd(-a, a)}px,${rnd(-a, a)}px)`; if (shakeT <= 0) $('.cds-cam', el).style.transform = ''; }
    requestAnimationFrame(loop);
  }

  // ───────── 聲音 ─────────
  const A = () => { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); return ac; };
  function tone(f, t, d, v, type = 'sine') { if (!voiceOn) return; const a = A(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, a.currentTime + t); g.gain.linearRampToValueAtTime(v, a.currentTime + t + .01); g.gain.exponentialRampToValueAtTime(.0005, a.currentTime + t + d); o.connect(g).connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + d + .1); }
  function noise(t, d, v, f = 800) { if (!voiceOn) return; const a = A(), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length); const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); fl.type = 'lowpass'; fl.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(fl).connect(g).connect(a.destination); s.start(a.currentTime + t); }
  const bell = (v = .14) => [[196, v], [396, v * .4], [541, v * .25], [797, v * .12]].forEach(([f, a]) => tone(f, 0, 3, a));
  let pad; function startPad() { const a = A(), g = a.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(.035, a.currentTime + 4); g.connect(a.destination); [55, 82.4, 110, 164.8].forEach((f, i) => { const o = a.createOscillator(); o.frequency.value = f; o.detune.value = i * 3; const lg = a.createGain(); lg.gain.value = .25; o.connect(lg).connect(g); o.start(); }); pad = g; }

  // ───────── 一次性特效 ─────────
  const FX = {
    flash: () => $('.cds-flash', el).animate([{ opacity: .9 }, { opacity: 0 }], { duration: 700 }),
    shake: () => { shakeA = 10; shakeT = 500; },
    rumble: () => { shakeA = 5; shakeT = 1200; tone(50, 0, 1.6, .2, 'sawtooth'); },
    async bells13() { const c = $('.cds-count', el), R = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];
      for (let i = 0; i < 13; i++) { c.textContent = R[i]; c.className = 'cds-count pop' + (i === 12 ? ' red' : ''); void c.offsetWidth; bell(i === 12 ? .22 : .12);
        add({ t: 'ring', x: W() / 2, y: H() * .45, R: i === 12 ? 220 : 110, c: i === 12 ? '#ff9a9a' : '#ffe08a', max: 900 }); if (i === 12) { shakeA = 6; shakeT = 500; } await wait(i === 12 ? 900 : 330); }
      c.className = 'cds-count'; },
    shatter: () => { let x = W() / 2, y = H() * .2; const m = el.querySelector('.cds-bg.on .cds-moon'); if (m) { const a = m.getBoundingClientRect(), b = el.getBoundingClientRect(); x = a.left - b.left + a.width / 2; y = a.top - b.top + a.height / 2; m.style.opacity = 0; } FX.flash(); noise(0, 1.4, .45, 1200); tone(45, 0, 2.4, .35); shakeA = 16; shakeT = 700;
      for (let i = 0; i < 40; i++) { const a = rnd(0, 7), s = rnd(1.5, 7); add({ t: 'shard', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, g: .06, dr: .99, r: rnd(0, 7), vr: rnd(-.1, .1), s: rnd(3, 7), c: ['#f8fffb', '#c8f2ea', '#9fe0ff'][i % 3], max: rnd(2200, 3600) }); } },
    meteors: () => { for (let i = 0; i < 20; i++) setTimeout(() => add({ t: 'meteor', x: rnd(-40, W() * .8), y: rnd(-60, -10), vx: rnd(2, 4), vy: rnd(5, 8), s: rnd(1.5, 3), c: '#e8fbff', ground: rnd(H() * .6, H() * .8), max: 4000 }), i * 200); },
    rise: () => { for (let i = 0; i < 3; i++) setTimeout(() => add({ t: 'meteor', x: W() / 2 + rnd(-10, 10), y: H() * .75, vx: rnd(-.4, .4), vy: -9, s: 3, c: '#e8fbff', ground: 1e9, max: 2200 }), i * 500); tone(880, 0, 2, .05); tone(1320, .2, 2, .03); },
    eyes: () => { const box = $('.cds-eyes', el); box.innerHTML = [[20, 62], [64, 57], [44, 70], [8, 74], [80, 72]].map(([l, t], i) => `<div class="cds-eye" style="left:${l}%;top:${t}%;animation-delay:${i * .5}s"><b></b><b></b></div>`).join(''); tone(70, .3, 1.5, .1, 'sawtooth'); },
    lightning: () => { const x = rnd(W() * .2, W() * .8), pts = [[x, 0]]; for (let i = 1; i < 10; i++) pts.push([x + rnd(-30, 30), H() * .6 * i / 9]); add({ t: 'bolt', pts, max: 260 }); FX.flash(); noise(.05, 1.2, .3, 500); },
    summon: () => { add({ t: 'ring', x: W() / 2, y: H() * .5, R: 180, c: '#bfe6ff', max: 1400 }); for (let k = 0; k < 7; k++) tone([523, 659, 784, 1046, 1318, 1568, 2093][k], k * .15, 2, .05); },
    clearEyes: () => { $('.cds-eyes', el).innerHTML = ''; },
  };

  // ───────── 文字 ─────────
  function typeInto(box, text, speed = 60) {
    box.innerHTML = ''; const tmp = document.createElement('div');
    tmp.innerHTML = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>').replace(/〈(.+?)〉/g, '<em>$1</em>'); let n = 0;
    const walk = (s, d) => s.childNodes.forEach(nd => { if (nd.nodeType === 3)[...nd.textContent].forEach(ch => { const sp = document.createElement('span'); sp.className = 'c'; sp.textContent = ch; sp.style.animationDelay = (n++ * speed) + 'ms'; d.appendChild(sp); });
      else if (nd.nodeName === 'BR') d.appendChild(document.createElement('br')); else { const c = nd.cloneNode(false); d.appendChild(c); walk(nd, c); } });
    walk(tmp, box); return n * speed + 450;
  }
  function pickVoice(g) { if (!voices.length) return null; const tw = voices.filter(v => /TW|Hant/i.test(v.lang + v.name)), pool = tw.length ? tw : voices;
    const re = g === 'male' ? /male(?!.*female)|男|Zhiwei|Yunjhe|Kangkang|Yunxi|Liang/i : /female|女|Mei|Meijia|HsiaoChen|Yating|Hanhan|Xiaoxiao/i; return pool.find(v => re.test(v.name)) || pool[0]; }
  function speak(text, who, audio) {
    if (!voiceOn) return Promise.resolve();
    if (audio) return new Promise(r => { const a = new Audio(audio); a.onended = a.onerror = r; a.play().catch(r); });
    if (!synth) return Promise.resolve();
    return new Promise(r => { synth.cancel(); const c = CHARS[who] || CHARS.narr, u = new SpeechSynthesisUtterance(text.replace(/[〈〉\n]/g, '').replace(/——/g, '，'));
      const v = pickVoice(c.voice.gender); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'zh-TW'; u.pitch = c.voice.pitch; u.rate = c.voice.rate;
      let ok = false; const end = () => { if (!ok) { ok = true; r(); } }; u.onend = u.onerror = end; setTimeout(end, text.length * 420 + 3000); synth.speak(u); });
  }

  // ───────── 角色 ─────────
  function setChar(key, on) { const c = CHARS[key]; if (!c || !c.pos) return; const ch = $(`.cds-ch.${c.pos}`, el);
    if (on) { const f = $('.cds-fig', ch); f.style.background = c.bg || '#223'; f.innerHTML = c.img ? `<img src="${c.img}" alt="${c.name}">` : (c.glyph || c.name[0]); ch.dataset.who = key; ch.classList.add('on'); }
    else if (ch.dataset.who === key) ch.classList.remove('on'); }
  function highlight(who) { el.querySelectorAll('.cds-ch').forEach(ch => { const me = ch.dataset.who === who; ch.classList.toggle('talk', me); ch.classList.toggle('dim', !!who && !me); }); }

  // ───────── 播放 ─────────
  function setScene(name, fx) {
    const bgs = $('.cds-bgs', el); const old = [...bgs.children]; const d = document.createElement('div'); d.className = 'cds-bg';
    const custom = opts.images && opts.images[name];
    d.innerHTML = custom ? `<div class="img" style="background-image:url('${custom}')"></div>` : `<svg viewBox="0 0 400 720" preserveAspectRatio="xMidYMid slice">${(SCENES[name] || SCENES.forest)()}</svg>`;
    bgs.appendChild(d); requestAnimationFrame(() => d.classList.add('on')); setTimeout(() => old.forEach(o => o.remove()), 1400);
    loops = new Set(fx || []); P = P.filter(p => p.t !== 'star'); FX.clearEyes();
  }
  function schedule(ms) { clearTimeout(advanceTimer); if (auto) advanceTimer = setTimeout(() => next(), ms); }
  function tap() { if (busy) return; if (typing) { el.querySelectorAll('.cds .c').forEach(c => c.style.animationDelay = '0ms'); typing = false; return; } clearTimeout(advanceTimer); synth && synth.cancel(); next(); }

  async function show(i) {
    idx = i; const L = script[i]; if (!L) return finish();
    clearTimeout(advanceTimer);
    if (L.id && !L.say && !L.narr && !L.scene && !L.card && !L.fx) return show(i + 1);
    if (L.scene) setScene(L.scene, L.fx && Array.isArray(L.fx) ? L.fx : (L.loops || []));
    if (L.memory === true) el.classList.add('cds-memory'); if (L.memory === false) el.classList.remove('cds-memory');
    (L.show || []).forEach(k => setChar(k, true)); (L.hide || []).forEach(k => setChar(k, false));
    if (L.fx && !Array.isArray(L.fx) && FX[L.fx]) FX[L.fx]();
    if (L.shake) { const c = CHARS[L.shake]; if (c && c.pos) { const ch = $(`.cds-ch.${c.pos}`, el); ch.classList.remove('shake'); void ch.offsetWidth; ch.classList.add('shake'); } }
    if (L.note) setTimeout(() => { const t = $('.cds-toast', el); t.textContent = '調查筆記已更新　' + L.note.split('：')[0]; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2200); }, 400);
    if (L.choice) return choose(L);
    if (L.card) { $('.cds-narr', el).classList.remove('on'); $('.cds-box', el).classList.remove('on'); const c = $('.cds-card', el); $('small', c).textContent = L.card; $('b', c).textContent = L.sub || ''; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); tone(196, 0, 3, .08); tone(293.7, .1, 3, .05);
      busy = true; await wait(3600); busy = false; return show(i + 1); }
    if (L.wait) { busy = true; await wait(L.wait); busy = false; return show(i + 1); }
    if (L.narr) { $('.cds-box', el).classList.remove('on'); highlight(null); const n = $('.cds-narr', el); n.classList.add('on'); logLines.push(['', L.narr]);
      typing = true; const tt = typeInto(n, L.narr, 75); const t0 = performance.now();
      await Promise.all([speak(L.narr, 'narr', L.audio), wait(tt)]); typing = false; if (idx !== i) return;
      return schedule(Math.max(900, (L.hold || 1500) - (performance.now() - t0 - tt))); }
    if (L.say) { $('.cds-narr', el).classList.remove('on'); const b = $('.cds-box', el); b.classList.add('on'); const c = CHARS[L.who] || { name: L.who };
      $('.cds-name', b).textContent = c.name; $('.cds-name', b).style.display = c.name ? '' : 'none'; highlight(L.who); logLines.push([c.name, L.say]);
      typing = true; const tt = typeInto($('.cds-text', b), L.say, L.who === 'voice' ? 100 : 50);
      await Promise.all([speak(L.say, L.who, L.audio), wait(tt)]); typing = false; if (idx !== i) return; return schedule(L.hold || 900); }
    return show(i + 1);
  }
  const find = id => script.findIndex(x => x.id === id);
  function next() { const L = script[idx]; if (L && L.go) return show(find(L.go));
    let n = idx + 1; while (script[n] && script[n].branch) n = find(script[n].skipTo || 'end');
    show(n); }
  function choose(L) { busy = true; synth && synth.cancel(); $('.cds-box', el).classList.remove('on'); const n = $('.cds-narr', el); n.classList.add('on'); n.textContent = L.choice;
    const box = $('.cds-choices', el); box.innerHTML = ''; L.options.forEach(o => { const b = document.createElement('button'); b.textContent = o.label;
      b.onclick = e => { e.stopPropagation(); box.classList.remove('on'); busy = false; logLines.push(['選擇', o.label]); show(find(o.go)); }; box.appendChild(b); });
    box.classList.add('on'); }
  function finish() { if (!el) return; synth && synth.cancel(); clearTimeout(advanceTimer); $('.cds-fade', el).style.opacity = 1;
    setTimeout(() => { if (pad) { pad.gain.linearRampToValueAtTime(0, A().currentTime + .5); } el.remove(); el = null; P = []; resolveEnd && resolveEnd(); opts.onEnd && opts.onEnd(); }, 1100); }

  /**
   * 播放一章劇情。回傳 Promise，播完才 resolve。
   * opts.title   ：開始畫面上的標題
   * opts.chars   ：這一章用到的角色 { key:{ name, pos:'left|center|right', glyph, bg, img, voice:{pitch,rate,gender} } }
   * opts.images  ：用自己的插圖取代某個場景 { forest:'圖片網址' }
   * opts.onEnd   ：播完後呼叫（例如進入戰鬥）
   * opts.gate    ：false 時不顯示「開始」畫面（已在使用者點擊後呼叫時使用）
   */
  function play(lines, o = {}) {
    if (el) el.remove(); opts = o; script = lines; logLines = []; idx = 0; Object.assign(CHARS, o.chars || {}); build();
    $('.cds-gate h2', el).textContent = o.title || '劇情';
    const begin = () => { A().resume(); startPad(); if (synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } $('.cds-gate', el).remove(); $('.cds-fade', el).style.opacity = 0; setTimeout(() => show(0), 300); };
    if (o.gate === false) begin(); else $('.cds-gate button', el).onclick = e => { e.stopPropagation(); begin(); };
    return new Promise(r => resolveEnd = r);
  }

  window.CDStory = { play, scenes: SCENES, chars: CHARS, fx: FX };
})();
