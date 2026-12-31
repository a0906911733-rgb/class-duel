/*!
 * cd-fx.js — Class Duel 戰鬥演出模組
 * 把「招式動畫、打擊感、傷害跳字、狀態特效、技能切入」加到任何戰鬥畫面。
 * 不依賴其他套件，載入後使用全域物件 CDFX。
 *
 * 快速使用：
 *   CDFX.mount(document.querySelector('#battle'));      // 戰鬥畫面的最外層容器
 *   await CDFX.skill({ from: 玩家頭像元素, to: 怪物頭像元素, element: '火', kind: 'attack',
 *                      hits: 1, onHit: i => { 扣血(); CDFX.damage(怪物頭像元素, 5); } });
 *
 * element：'地' '火' '風' '水' '雷' '光' '暗'
 * kind   ：'attack' 單發 / 'multi' 多段 / 'heavy' 重擊 / 'guard' 防禦 / 'buff' 增益 / 'ult' 奧義
 */
(function () {
  'use strict';

  // ───────── 元素配色與預設攻擊風格 ─────────
  const EL = {
    '風': { c: ['#bfefff', '#5fe0d0', '#ffffff'], style: 'melee' },
    '地': { c: ['#e0b070', '#8a5a2a', '#fff0c0'], style: 'melee' },
    '火': { c: ['#ffd27a', '#ff6a2a', '#ff3a1a'], style: 'magic' },
    '水': { c: ['#e8fbff', '#9fd8ff', '#4aa8f0'], style: 'magic' },
    '雷': { c: ['#fff27a', '#ffffff', '#c8a8ff'], style: 'magic' },
    '光': { c: ['#fff8d0', '#ffe08a', '#ffffff'], style: 'magic' },
    '暗': { c: ['#c08aff', '#5a2a9a', '#ff5aa0'], style: 'melee' },
  };

  const CSS = `
  .cdfx-root{position:relative}
  main[aria-busy=true] .hand{pointer-events:none;opacity:.72}
  main[aria-busy=true] #cardDetailSheet{display:none!important}
  main .cdfx-cutin{left:0;right:0;box-shadow:0 0 24px #140929ab;border-block:2px solid #ffde98}
  main .cdfx-cutin .bd:after{content:"";position:absolute;inset:0;background:linear-gradient(95deg,#16102a55,transparent 15%,#150f2ced 47%,#0e1026ce)}
  main .cdfx-cutin .ln{opacity:.36}
  main .cdfx-cutin .fc{left:8%;width:min(29vw,110px);height:min(29vw,110px);top:50%;margin-top:max(-14.5vw,-55px);border-color:#ffe6aa;background:#1d152f;box-shadow:0 0 15px #211329}
  main .cdfx-cutin .tx{left:41%;right:12px;top:50%;translate:0 -50%;color:#fff6db}
  main .cdfx-cutin .tx small{color:#ffd57a;font-weight:800;margin-bottom:4px;opacity:1}
  main .cdfx-cutin .tx b{font-size:clamp(17px,5vw,31px);letter-spacing:1px}
  main .cdfx-banner{left:50%;right:auto;top:0;width:max-content;max-width:min(92%,420px);box-sizing:border-box;translate:-50% 0;font-size:16px;line-height:20px;letter-spacing:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:3px 26px;border-radius:99px;
    background:linear-gradient(90deg,rgba(10,16,40,.2),rgba(10,16,40,.96) 18%,rgba(10,16,40,.96) 82%,rgba(10,16,40,.2))}
  main .cdfx-float,main .cdfx-combo{animation-duration:calc(.9s / var(--cd-speed,1) / var(--cd-rush,1))}
  main .cdfx-banner{animation-duration:calc(1s / var(--cd-speed,1) / var(--cd-rush,1))}
  main .cdfx-cutin,main .cdfx-cutin .fc,main .cdfx-cutin .tx{animation-duration:calc(1.3s / var(--cd-speed,1))}
  main .cdfx-float.c{font-size:clamp(23px,7vw,34px)}
  main .cdfx-float.t{animation-duration:calc(1.25s / var(--cd-speed,1))}
  .cdfx-combo.k3{color:#ffd36a;text-shadow:0 0 12px #f0a020,0 2px 0 #000}.cdfx-combo.k4{color:#ffa94d;text-shadow:0 0 14px #ff7a1a,0 2px 0 #000}
  .cdfx-combo.k5{color:#ff7a5c;text-shadow:0 0 16px #ff3a2a,0 2px 0 #000}
  main .cdfx-float.c small{line-height:1.1}
  main .cdfx-float{line-height:1.15}
  @media(max-height:480px){main .cdfx-cutin{top:20%;height:108px}}
  @media(prefers-reduced-motion:reduce){main [class*="cdfx-"]{animation:none!important}}
  .v3-reduced-motion main [class*="cdfx-"],.no-shake main .cdfx-charging{animation:none!important}
  @media(prefers-reduced-motion:reduce){main .cdfx-hit:after{animation:none!important}}
  .v3-reduced-motion main .cdfx-hit:after{animation:none!important}
  .cdfx-canvas{position:absolute;left:0;top:0;pointer-events:none;z-index:9000}
  .cdfx-layer{position:absolute;inset:0;pointer-events:none;z-index:8999;opacity:0}
  .cdfx-vign{box-shadow:inset 0 0 80px 30px rgba(255,0,30,.7)}
  .cdfx-frost{background:radial-gradient(ellipse at center,transparent 40%,rgba(190,240,255,.8));transition:opacity .4s}
  .cdfx-dark{background:radial-gradient(ellipse at center,transparent 30%,rgba(20,0,40,.85));transition:opacity .3s}
  .cdfx-hit::after{content:"";position:absolute;inset:0;border-radius:inherit;background:#fff;pointer-events:none;opacity:0;animation:cdfx-hf .22s ease-out}
  @keyframes cdfx-hf{0%{opacity:.62}100%{opacity:0}}
  .cdfx-float{position:absolute;left:50%;top:20%;transform:translateX(-50%);font-weight:900;pointer-events:none;white-space:nowrap;
    font-family:inherit;-webkit-text-stroke:1px #2a0c18;paint-order:stroke fill;
    text-shadow:0 3px 0 #1a0710,0 0 8px #000a,0 0 2px #000;animation:cdfx-up .95s cubic-bezier(.22,1,.36,1) forwards;z-index:9001}
  .cdfx-float.n,.cdfx-float.c{animation-name:cdfx-cry}
  @keyframes cdfx-cry{0%{opacity:0;transform:translate(-50%,-4px) scale(1.8) rotate(-6deg);filter:blur(4px)}
    14%{opacity:1;transform:translate(-50%,-6px) scale(1) rotate(0);filter:blur(0)}30%{transform:translate(-50%,-9px) scale(1.05)}
    80%{opacity:1;transform:translate(-50%,-34px) scale(1)}100%{opacity:0;transform:translate(-50%,-44px) scale(.95)}}
  .cdfx-float.t{color:#fff3c4;font-size:40px;text-shadow:0 3px 0 #4a2600,0 0 14px #ffb84d,0 0 2px #000}
  .cdfx-float.t small{display:block;font-size:12px;letter-spacing:.2em;color:#ffd77a;text-align:center;-webkit-text-stroke:0}
  .cdfx-float.t{animation-name:cdfx-total;animation-duration:1.25s}
  @keyframes cdfx-total{0%{opacity:0;transform:translate(-50%,0) scale(.3)}20%{opacity:1;transform:translate(-50%,-10px) scale(1.25)}
    34%{transform:translate(-50%,-12px) scale(1)}80%{opacity:1;transform:translate(-50%,-22px) scale(1)}100%{opacity:0;transform:translate(-50%,-34px) scale(.95)}}
  .cdfx-float.n{color:#fff;font-size:26px}.cdfx-float.c{color:#ffb02e;font-size:36px}
  .cdfx-float.c small{display:block;font-size:12px;color:#ffe08a;text-align:center}
  .cdfx-float.b{color:#9fd8ff;font-size:17px}.cdfx-float.h{color:#7dff9a;font-size:22px}.cdfx-float.s{color:#ffe08a;font-size:16px}
  .cdfx-float.p{color:#b6ff8a;font-size:20px}.cdfx-float.f{color:#ffb07a;font-size:20px}.cdfx-float.d{color:#d8b4ff;font-size:20px}
  @keyframes cdfx-up{0%{opacity:0;transform:translate(-50%,8px) scale(.4)}16%{opacity:1;transform:translate(-50%,-4px) scale(1.22)}
    28%{transform:translate(-50%,-8px) scale(1)}72%{opacity:1;transform:translate(-50%,-30px) scale(1)}100%{opacity:0;transform:translate(-50%,-40px) scale(.92)}}
  .cdfx-combo{position:absolute;right:8px;top:30%;z-index:9002;font-weight:900;font-style:italic;color:#ffe08a;font-size:30px;
    text-shadow:0 0 10px #e0a020,0 2px 0 #000;pointer-events:none;animation:cdfx-combo .9s ease-out forwards}
  .cdfx-combo small{font-size:14px;margin-left:2px}
  @keyframes cdfx-combo{0%{opacity:0;transform:scale(2)}15%{opacity:1;transform:scale(1)}75%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}
  .cdfx-banner{position:absolute;left:0;right:0;top:40%;z-index:9003;text-align:center;pointer-events:none;font-size:24px;font-weight:900;
    letter-spacing:4px;color:#fff;padding:10px 0;background:linear-gradient(90deg,transparent,rgba(10,16,40,.92) 20%,rgba(10,16,40,.92) 80%,transparent);
    border-top:1px solid #c9a556;border-bottom:1px solid #c9a556;text-shadow:0 0 12px #c9a556;animation:cdfx-ban 1s ease forwards}
  .cdfx-banner.chain{color:#ffe9a8;border-color:#ffd36a;text-shadow:0 0 12px #ffb93d}.cdfx-banner.venom{color:#d8ff9a;border-color:#b6f06a}.cdfx-banner.crack{color:#d6f4ff;border-color:#9fdcff}
  .cdfx-banner.foe{color:#ffb0b8;border-color:#ff6b7d;text-shadow:0 0 12px #ff4d6d}
  @keyframes cdfx-ban{0%{opacity:0;transform:scaleY(0)}15%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0}}
  .cdfx-cutin{position:absolute;left:-10%;right:-10%;top:30%;height:130px;z-index:9004;pointer-events:none;transform:skewY(-8deg);overflow:hidden;
    animation:cdfx-cb 1.3s ease forwards}
  .cdfx-cutin .bd{position:absolute;inset:0;opacity:.95}
  .cdfx-cutin .ln{position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 40px,rgba(255,255,255,.18) 40px 42px);animation:cdfx-sp .3s linear infinite}
  .cdfx-cutin .fc{position:absolute;left:12%;top:10px;width:110px;height:110px;border-radius:50%;border:3px solid #fff;overflow:hidden;display:flex;
    align-items:center;justify-content:center;font-size:44px;font-weight:900;color:#fff;transform:skewY(8deg);animation:cdfx-fi 1.3s ease forwards}
  .cdfx-cutin .fc img{width:100%;height:100%;object-fit:cover}
  .cdfx-cutin .tx{position:absolute;left:42%;top:26px;transform:skewY(8deg);color:#fff;animation:cdfx-ti 1.3s ease forwards}
  .cdfx-cutin .tx small{display:block;font-size:13px;letter-spacing:4px;opacity:.85}
  .cdfx-cutin .tx b{display:block;font-size:34px;letter-spacing:4px;text-shadow:0 0 14px rgba(255,255,255,.8),0 3px 0 rgba(0,0,0,.5)}
  @keyframes cdfx-cb{0%{clip-path:inset(50% 0 50% 0)}12%{clip-path:inset(0)}85%{clip-path:inset(0);opacity:1}100%{clip-path:inset(0);opacity:0}}
  @keyframes cdfx-sp{to{background-position:-42px 0}}
  @keyframes cdfx-fi{0%{transform:skewY(8deg) translateX(-200px)}20%{transform:skewY(8deg)}85%{transform:skewY(8deg) translateX(14px)}}
  @keyframes cdfx-ti{0%{opacity:0;transform:skewY(8deg) translateX(200px)}25%{opacity:1;transform:skewY(8deg)}85%{transform:skewY(8deg) translateX(-14px)}}
  .cdfx-charging{box-shadow:0 0 0 3px #ff8a2e,0 0 30px 8px rgba(255,120,40,.7)!important;animation:cdfx-tr .12s infinite}
  @keyframes cdfx-tr{50%{translate:2px 0}}
  .cdfx-frozen{filter:hue-rotate(160deg) saturate(.5) brightness(1.3)}
  `;

  // ───────── 內部狀態 ─────────
  let power = 1, root, stage, cv, cx, layers = {}, P = [], shakeAmt = 0, shakeT = 0, shakeMax = 1, shakePh = 0, last = 0, combo = 0, chain = { n: 0, sum: 0 }, rushK = 1;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.body.classList.contains('v3-reduced-motion');
  const speed = () => (Number(document.documentElement.dataset.battleSpeed) || 1) * rushK;
  const T = (zh, en) => window.I18n?.isEn?.() ? en : zh;
  // Words the effects draw themselves, in the five languages of the game (same source of truth as battle.js).
  const WORDS = { burn: ['燃燒', '燃烧', 'Burn', '炎上', '화상'], freeze: ['冰凍！', '冰冻！', 'Frozen!', '凍結！', '빙결!'], poison: ['中毒', '中毒', 'Poison', '毒', '중독'],
    curse: ['詛咒', '诅咒', 'Curse', '呪い', '저주'], ult: ['奧義', '奥义', 'Ultimate', '奥義', '오의'] };
  const W = k => { const l = window.V3I18n?.lang, i = l ? ['zh-Hant', 'zh-Hans', 'en', 'ja', 'ko'].indexOf(l) : window.I18n?.isEn?.() ? 2 : 0; return WORDS[k][Math.max(0, i)]; };
  /** Tap-to-skip: play the rest of the current show fast. */
  const rush = on => { rushK = on ? 4 : 1; document.documentElement.style.setProperty('--cd-rush', rushK); };
  // Visual noise must never advance the game's random stream.
  let seed = (performance.now() * 1000 | 0) || 1;
  function random() {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  }
  let observer, raf = 0;
  const flying = new Set(); // projectiles on their way: { id, done }
  function wake() {
    if (!raf && root?.isConnected) {last=performance.now(); raf=requestAnimationFrame(loop);}
  }
  function unmount() {
    observer?.disconnect();
    if (raf) cancelAnimationFrame(raf);
    // Stop projectiles in mid-air, and let whoever is waiting for them go on.
    for (const f of flying) { cancelAnimationFrame(f.id); f.done(); }
    flying.clear();
    raf=0; P.length=0; shakeT=shakeAmt=combo=0; chain={n:0,sum:0};
    if (stage) stage.style.translate='';
    if (root) {
      root.querySelectorAll('.cdfx-canvas,.cdfx-layer,.cdfx-banner,.cdfx-float,.cdfx-combo,.cdfx-cutin,.cdfx-bloom,.cdfx-set,.cdfx-lb').forEach(n=>n.remove());
      root.classList.remove('cdfx-root');
    }
    stage=root=cv=cx=null; layers={};
  }
  const wait = ms => new Promise(r => setTimeout(r, (reduce()?Math.min(100,ms):ms) / speed()));
  /** Hit-stop: freeze attacker and target for a beat so the blow lands. Never shorter than 40ms, even at 2x. */
  async function hitStop(ms, ...els) {
    if (reduce() || !ms) return;
    const list = els.filter(Boolean).flatMap(el => el.getAnimations ? el.getAnimations() : []);
    list.forEach(a => { try { a.pause(); } catch {} });
    await new Promise(r => setTimeout(r, Math.max(40, ms / speed())));
    list.forEach(a => { try { a.play(); } catch {} });
  }
  const rnd = (a, b) => a + random() * (b - a);
  const pick = a => a[(random() * a.length) | 0];

  function mount(container, opts = {}) {
    if (!document.getElementById('cdfx-css')) {
      const s = document.createElement('style'); s.id = 'cdfx-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    if (root===container && cv?.isConnected) return;
    unmount();
    root = container; stage = opts.shakeTarget || container;
    if (getComputedStyle(root).position === 'static') root.classList.add('cdfx-root');
    cv = document.createElement('canvas'); cv.className = 'cdfx-canvas'; root.appendChild(cv); cx = cv.getContext('2d');
    for (const k of ['flash', 'vign', 'frost', 'dark']) {
      const d = document.createElement('div'); d.className = 'cdfx-layer cdfx-' + k; root.appendChild(d); layers[k] = d;
    }
    const fit = () => { const w = root.clientWidth, h = root.clientHeight, r = Math.min(2, devicePixelRatio || 1);
      cv.width = w * r; cv.height = h * r; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cx.setTransform(r, 0, 0, r, 0, 0); };
    fit();
    observer=new ResizeObserver(fit);
    observer.observe(root);
  }

  function pos(el) {
    const a = el.getBoundingClientRect(), b = root.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height };
  }

  // ───────── 粒子 ─────────
  function add(p) { if (P.length>320 || (reduce() && P.length>24) || document.body.classList.contains('v3-no-particles')) return; wake(); P.push(Object.assign({ life: 0, max: 500, size: 4, vx: 0, vy: 0, g: 0, drag: 1, type: 'dot', color: '#fff' }, p)); }
  function burst(x, y, o = {}) {
    // During a player skill everything is a little denser and bigger (power = 1.6).
    const n = reduce() ? Math.ceil((o.n || 20) / 3) : Math.round((o.n || 20) * power);
    for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), s = rnd(o.min || 1, o.speed || 6);
      add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + (o.up || 0), max: rnd(300, o.life || 700), size: rnd(1.5, o.size || 4),
        color: Array.isArray(o.color) ? o.color[i % o.color.length] : (o.color || '#fff'), g: o.g || 0, drag: o.drag || .94, type: o.type || 'dot' }); }
  }
  const ring = (x, y, color, r = 80, max = 450, w = 4) => add({ type: 'ring', x, y, r: r * (power > 1 ? 1.25 : 1), max, color, w: w * (power > 1 ? 1.3 : 1) });
  /** Soft additive glow that swells and fades at a point: the "bloom" behind a strong hit. */
  function bloom(x, y, color, r = 90, ms = 380) {
    if (reduce() || !root) return;
    const d = document.createElement('div'); d.className = 'cdfx-bloom';
    d.style.cssText = `position:absolute;left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;pointer-events:none;z-index:8999;mix-blend-mode:screen;background:radial-gradient(circle,#fff 0,${color} 28%,${color}55 46%,transparent 66%)`;
    root.appendChild(d);
    d.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: .95, transform: 'scale(1)', offset: .25 }, { opacity: 0, transform: 'scale(1.45)' }], { duration: ms / speed(), easing: 'ease-out', paced: 1 }).finished.then(() => d.remove(), () => d.remove());
  }
  /** HP loss: the lost slice of an HP bar cracks into crystal shards that spin and fall. */
  function crystal(bar, from, to, tint = '#9fd8ff') {
    if (!root || !bar || !(from > to) || reduce()) return;
    const r = pos(bar), x0 = r.x - r.w / 2 + r.w * to, x1 = r.x - r.w / 2 + r.w * from;
    const cols = ['#e8f6ff', '#9fd8ff', '#ffd1e6', '#ffffff', tint];
    const n = Math.max(7, Math.min(26, Math.round((x1 - x0) / 3.5) + 6));
    for (let i = 0; i < n; i++) add({ type: 'crystal', x: x0 + Math.random() * (x1 - x0), y: r.y + rnd(-r.h / 3, r.h / 3),
      vx: rnd(-2.2, 2.2), vy: rnd(-3.5, -1), g: .16, drag: .99, rot: rnd(0, 6.3), vr: rnd(-.15, .15), max: rnd(800, 1200), size: rnd(3, 6), color: pick(cols), ph: rnd(0, 9) });
    add({ type: 'ring', x: (x0 + x1) / 2, y: r.y, r: 50, max: 380, color: '#bfe6ff', w: 3 });
  }
  /* ── Ultimate set pieces ─────────────────────────────────────────── */
  const el$ = (css, parent = root) => { const d = document.createElement('div'); d.className = 'cdfx-set'; d.style.cssText = 'position:absolute;pointer-events:none;' + css; parent.appendChild(d); return d; };
  const play = (d, kf, ms, ease = 'ease-out') => d.animate(kf, { duration: ms / speed(), easing: ease, fill: 'forwards', paced: 1 });
  /** Cinematic black bars that slide in from top and bottom. */
  function letterbox(on) {
    if (!root || reduce()) return;
    root.querySelectorAll('.cdfx-lb').forEach(b => { play(b, [{ transform: b.style.transform }, { transform: b.dataset.out }], 260).finished.then(() => b.remove(), () => b.remove()); });
    if (!on) return;
    for (const top of [true, false]) {
      const b = el$(`left:0;right:0;height:9%;${top ? 'top:0' : 'bottom:0'};background:#000;z-index:9100`);
      b.className = 'cdfx-lb'; b.dataset.out = top ? 'translateY(-100%)' : 'translateY(100%)';
      play(b, [{ transform: b.dataset.out }, { transform: 'translateY(0)' }], 260, 'cubic-bezier(.2,.9,.3,1)');
    }
  }
  /** A spinning rune circle under the caster while power gathers. */
  function runeCircle(target, color, ms) {
    if (!target || reduce()) return;
    const c = pos(target), r = Math.max(c.w, c.h) * .62;
    const d = el$(`left:${c.x - r}px;top:${c.y - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;z-index:8998;mix-blend-mode:screen;
      border:2px solid ${color};box-shadow:0 0 18px ${color},inset 0 0 22px ${color}88;
      background:repeating-conic-gradient(from 0deg,${color}55 0 4deg,transparent 4deg 22deg),radial-gradient(circle,transparent 52%,${color}33 53%,transparent 60%,${color}44 61%,transparent 64%)`);
    play(d, [{ opacity: 0, transform: 'scale(.4) rotate(0deg)' }, { opacity: 1, transform: 'scale(1) rotate(120deg)', offset: .3 }, { opacity: 1, transform: 'scale(1.04) rotate(300deg)', offset: .85 }, { opacity: 0, transform: 'scale(1.5) rotate(360deg)' }], ms, 'linear')
      .finished.then(() => d.remove(), () => d.remove());
  }
  /** A vertical beam of light crashing down on a point. */
  function pillar(x, y, color, w = 120) {
    if (reduce()) return;
    const d = el$(`left:${x - w / 2}px;top:0;width:${w}px;height:${y + 40}px;z-index:8999;mix-blend-mode:screen;transform-origin:50% 0;
      background:linear-gradient(90deg,transparent,${color}66 25%,#fff 50%,${color}66 75%,transparent)`);
    play(d, [{ opacity: 0, transform: 'scaleX(.2) scaleY(0)' }, { opacity: 1, transform: 'scaleX(1) scaleY(1)', offset: .25 }, { opacity: .9, transform: 'scaleX(.7) scaleY(1)', offset: .6 }, { opacity: 0, transform: 'scaleX(.1) scaleY(1)' }], 560)
      .finished.then(() => d.remove(), () => d.remove());
  }
  /** A bright diagonal slash streak across the target. */
  function streak(x, y, color, deg) {
    if (reduce()) return;
    const L = 260, d = el$(`left:${x - L / 2}px;top:${y - 4}px;width:${L}px;height:8px;border-radius:8px;z-index:9000;mix-blend-mode:screen;
      background:linear-gradient(90deg,transparent,${color} 30%,#fff 50%,${color} 70%,transparent);box-shadow:0 0 16px ${color}`);
    play(d, [{ opacity: 0, transform: `rotate(${deg}deg) scaleX(0)` }, { opacity: 1, transform: `rotate(${deg}deg) scaleX(1)`, offset: .35 }, { opacity: 0, transform: `rotate(${deg}deg) scaleX(1.1) scaleY(.2)` }], 300)
      .finished.then(() => d.remove(), () => d.remove());
  }
  /** Whole-board punch-in: a quick zoom that settles, sold with the hit-stop. */
  function punch(k = 1.05) { if (!stage || reduce()) return; play(stage, [{ scale: 1 }, { scale: k, offset: .25 }, { scale: 1 }], 380, 'cubic-bezier(.2,.9,.3,1)'); }
  /** Embers that keep drifting up after the finisher. */
  function embers(colors, n = 40) {
    if (!root) return; const W = root.clientWidth, H = root.clientHeight;
    for (let i = 0; i < n; i++) add({ type: 'spark', x: rnd(0, W), y: rnd(H * .35, H * .9), vx: rnd(-.4, .4), vy: rnd(-1.6, -.5), max: rnd(900, 1700), size: rnd(1.5, 3.5), color: pick(colors) });
  }
  /** Energy drawn in toward the caster just before release. */
  function gather(el, colors, n = 22, ms = 260) {
    if (!el) return; const c = pos(el);
    for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), d = rnd(60, 110), f = ms / 16;
      add({ type: 'spark', x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d, vx: -Math.cos(a) * d / f, vy: -Math.sin(a) * d / f, max: ms, size: rnd(2, 4.5), color: colors[i % colors.length] }); }
    ring(c.x, c.y, colors[0], 70, ms, 3);
  }
  const slash = (x, y, ang, len, color, w = 7, max = 260) => add({ type: 'slash', x, y, ang, len, color, w, max });
  function bolt(x1, y1, x2, y2, color = '#fff27a', max = 260) {
    const pts = [[x1, y1]]; for (let i = 1; i < 9; i++) { const t = i / 9; pts.push([x1 + (x2 - x1) * t + rnd(-22, 22), y1 + (y2 - y1) * t]); }
    pts.push([x2, y2]); add({ type: 'bolt', pts, color, max });
  }
  const beam = (x, y, color, w = 50, max = 600) => add({ type: 'beam', x, y, color, w, max });
  const hex = (x, y, r, color, fill, max = 900) => add({ type: 'hex', x, y, r, color, fill, max });
  function shake(a, ms) { if (reduce() || document.body.classList.contains('no-shake')) return; wake();
    if (a >= shakeAmt * Math.max(0, shakeT) / shakeMax) { shakeAmt = a; shakeT = shakeMax = ms; shakePh = 0; } }

  function loop(t) {
    raf=0;
    if (!root?.isConnected) return;
    // The first RAF timestamp can precede wake() in the same browser frame.
    const dt = Math.max(0, Math.min(50, (t - last) * speed())); last = t; cx.clearRect(0, 0, root.clientWidth, root.clientHeight);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.life += dt; if (p.life >= p.max) { P.splice(i, 1); continue; }
      const k = 1 - p.life / p.max; cx.globalAlpha = Math.max(0, k);
      if (['dot', 'spark', 'smoke', 'shard', 'flame', 'rock'].includes(p.type)) {
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx * dt / 16; p.y += p.vy * dt / 16; cx.fillStyle = p.color;
        if (p.type === 'spark') { cx.strokeStyle = p.color; cx.lineWidth = p.size * .6; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2); cx.stroke(); }
        else if (p.type === 'shard') { cx.save(); cx.translate(p.x, p.y); cx.rotate(Math.atan2(p.vy, p.vx)); cx.beginPath(); cx.moveTo(p.size * 2, 0); cx.lineTo(0, p.size * .6); cx.lineTo(-p.size * 2, 0); cx.lineTo(0, -p.size * .6); cx.fill(); cx.restore(); }
        else if (p.type === 'rock') { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.life / 80); cx.fillRect(-p.size, -p.size, p.size * 2, p.size * 1.6); cx.restore(); }
        else if (p.type === 'smoke') { cx.globalAlpha = k * .35; cx.beginPath(); cx.arc(p.x, p.y, p.size * (2 - k), 0, 7); cx.fill(); }
        else if (p.type === 'flame') { cx.globalCompositeOperation = 'lighter'; cx.beginPath(); cx.arc(p.x, p.y, p.size * k + 1, 0, 7); cx.fill(); cx.globalCompositeOperation = 'source-over'; }
        else { cx.beginPath(); cx.arc(p.x, p.y, p.size * (.4 + .6 * k), 0, 7); cx.fill(); }
      } else if (p.type === 'ring') { cx.strokeStyle = p.color; cx.lineWidth = p.w * k + .5; cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - k) + 4, 0, 7); cx.stroke(); }
      else if (p.type === 'slash') { const L = p.len * Math.min(1, p.life / (p.max * .35)); cx.save(); cx.translate(p.x, p.y); cx.rotate(p.ang); cx.globalCompositeOperation = 'lighter';
        const g = cx.createLinearGradient(-L / 2, 0, L / 2, 0); g.addColorStop(0, 'transparent'); g.addColorStop(.5, p.color); g.addColorStop(1, 'transparent');
        cx.fillStyle = g; cx.beginPath(); cx.ellipse(0, 0, L / 2 + .1, p.w * k + .1, 0, 0, 7); cx.fill();
        cx.fillStyle = 'rgba(255,255,255,' + k + ')'; cx.beginPath(); cx.ellipse(0, 0, L / 2.2 + .1, p.w * k * .35 + .1, 0, 0, 7); cx.fill(); cx.restore(); cx.globalCompositeOperation = 'source-over'; }
      else if (p.type === 'bolt') { cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = p.color; cx.shadowColor = p.color; cx.shadowBlur = 14;
        for (const w of [7, 2]) { cx.lineWidth = w * k; cx.beginPath(); p.pts.forEach((q, j) => j ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.stroke(); cx.strokeStyle = '#fff'; }
        cx.shadowBlur = 0; cx.globalCompositeOperation = 'source-over'; }
      else if (p.type === 'beam') { cx.globalCompositeOperation = 'lighter'; const w = p.w * Math.sin(Math.PI * Math.min(1, p.life / p.max));
        const g = cx.createLinearGradient(p.x - w, 0, p.x + w, 0); g.addColorStop(0, 'transparent'); g.addColorStop(.5, p.color); g.addColorStop(1, 'transparent');
        cx.globalAlpha = 1; cx.fillStyle = g; cx.fillRect(p.x - w, 0, w * 2, p.y + 40); cx.globalCompositeOperation = 'source-over'; }
      else if (p.type === 'proj') { cx.globalCompositeOperation = 'lighter'; const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
        g.addColorStop(0, '#fff'); g.addColorStop(.35, p.color); g.addColorStop(1, 'transparent'); cx.fillStyle = g; cx.globalAlpha = 1;
        cx.beginPath(); cx.arc(p.x, p.y, p.size * 2, 0, 7); cx.fill(); cx.globalCompositeOperation = 'source-over'; }
      else if (p.type === 'hex') { cx.strokeStyle = p.color; cx.fillStyle = p.fill; cx.lineWidth = 2; const R = p.r * Math.min(1, p.life / 150); cx.beginPath();
        for (let j = 0; j < 6; j++) { const a = Math.PI / 3 * j + Math.PI / 6; cx[j ? 'lineTo' : 'moveTo'](p.x + Math.cos(a) * R, p.y + Math.sin(a) * R); }
        cx.closePath(); cx.fill(); cx.stroke(); }
      else if (p.type === 'crystal') {                 // HP-loss crystal shard: spins, falls, glints
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx * dt / 16; p.y += p.vy * dt / 16; p.rot += p.vr * dt / 16;
        const life = p.life / p.max; cx.globalAlpha = life > .65 ? 1 - (life - .65) / .35 : 1;
        const z = p.size; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
        cx.beginPath(); cx.moveTo(0, -z * 1.6); cx.lineTo(z * .8, 0); cx.lineTo(0, z * 1.2); cx.lineTo(-z * .7, -z * .2); cx.closePath();
        const g = cx.createLinearGradient(-z, -z, z, z); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, p.color); g.addColorStop(1, p.color + '88');
        cx.fillStyle = g; cx.fill(); cx.lineWidth = .8; cx.strokeStyle = '#ffffffcc'; cx.stroke();
        if (Math.sin(p.life / 70 + p.ph) > .85) { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, -z * .4, z * .5, 0, 7); cx.fill(); cx.globalCompositeOperation = 'source-over'; }
        cx.restore(); }
    }
    cx.globalAlpha = 1;
    // Decaying sine instead of random jitter: reads as weight, not noise.
    if (shakeT > 0) { shakeT -= dt; shakePh += dt; const k = Math.max(0, shakeT) / shakeMax, a = shakeAmt * k * k;
      stage.style.translate = `${(a * Math.sin(shakePh * .09)).toFixed(2)}px ${(a * .55 * Math.sin(shakePh * .12 + 1.3)).toFixed(2)}px`;
      if (shakeT <= 0) { stage.style.translate = ''; shakeAmt = 0; } }
    if (P.length || shakeT>0) raf=requestAnimationFrame(loop);
  }

  function projectile(a, b, { color = '#ff8a3a', size = 10, dur = 380, arc = -60, trail = 'flame', trailColor } = {}) {
    if(reduce()) return wait(90);
    dur /= speed();
    return new Promise(res => { const job = { id: 0, done: res }; flying.add(job); const p = { type: 'proj', x: a.x, y: a.y, size, color, max: dur + 40, life: 0 }; wake(); P.push(p); const t0 = performance.now();
      (function step() { const t = Math.min(1, (performance.now() - t0) / dur); p.x = a.x + (b.x - a.x) * t; p.y = a.y + (b.y - a.y) * t + arc * Math.sin(Math.PI * t);
        add({ type: trail, x: p.x + rnd(-3, 3), y: p.y + rnd(-3, 3), vx: rnd(-.5, .5), vy: rnd(-.5, .5), size: size * .7, max: 260, color: trailColor || color, drag: .9 });
        if (t < 1) job.id = requestAnimationFrame(step); else { flying.delete(job); p.life = p.max; res(); } })(); });
  }
  function flash(color = '#fff', a = .8, ms = 180) { if(reduce())return; const f = layers.flash; f.style.background = color; f.animate([{ opacity: a }, { opacity: 0 }], { duration: ms / speed(), easing: 'ease-out', paced: 1 }); }

  // ───────── 角色動作 ─────────
  const anim = (el, k, ms) => reduce() ? Promise.resolve() : el.animate(k, { duration: ms/speed(), easing: 'cubic-bezier(.3,0,.3,1)', paced: 1 }).finished.catch(() => {});
  function dash(el, to) { const a = pos(el), b = pos(to); const dx = (b.x - a.x) * .55, dy = (b.y - a.y) * .55;
    return anim(el, [{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(1.12)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(1.12)`, offset: .6 }, { transform: 'none' }], 520); }
  const windUp = el => anim(el, [{ transform: 'none' }, { transform: 'translateY(8px) scale(.95)' }, { transform: 'translateY(-6px) scale(1.08)' }], 260);
  const cast = el => anim(el, [{ transform: 'none', filter: 'none' }, { transform: 'scale(1.12)', filter: 'brightness(1.6) drop-shadow(0 0 12px #fff)', offset: .6 }, { transform: 'none', filter: 'none' }], 420);
  function knock(el, from) { const a = pos(el), b = from ? pos(from) : { x: a.x, y: a.y + 1 }; const l = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    return anim(el, [{ transform: 'none' }, { transform: `translate(${(a.x - b.x) / l * 12}px,${(a.y - b.y) / l * 12}px) rotate(3deg)`, offset: .25 }, { transform: 'none' }], 320); }

  // ───────── 公開的小功能 ─────────
  function pop(el, html, cls = 'n', dx = 0, size = 0, lane = null) {
    const d = document.createElement('div'); d.className = 'cdfx-float ' + cls; d.innerHTML = html;
    if (size) d.style.fontSize = size + 'px';
    // Keep at most four numbers on one unit so they never bury the portrait.
    const mine = [...root.querySelectorAll('.cdfx-float')].filter(x => x.unit === el);
    if (mine.length >= 4) mine[0].remove();
    // Floats belong above the clipped portrait, in board coordinates.
    const c=pos(el);
    d.style.left=Math.max(54,Math.min(root.clientWidth-54,c.x+dx))+'px';
    d.unit=el;
    // The chain total sits in the open space beside the target, never over a face.
    if (cls === 't') { d.style.top = (c.y + c.h * .5 + 6) + 'px'; d.style.left = Math.max(54, Math.min(root.clientWidth - 54, c.x)) + 'px'; }
    else {
      // Each extra number on the same unit steps up 30px, so a chain reads like rising beats.
      const n = lane ?? [...root.querySelectorAll('.cdfx-float')].filter(x => x !== d && x.unit === el).length;
      d.style.top = Math.max(40, c.y - Math.min(28, c.h * .18) - (n % 3) * 24) + 'px';
    }
    root.appendChild(d); setTimeout(() => d.remove(), (cls === 't' ? 1250 : 950) / speed());
  }
  function hitFlash(el) { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.classList.remove('cdfx-hit'); void el.offsetWidth; el.classList.add('cdfx-hit'); }

  /** 對 target 顯示傷害：跳字、閃白、擊退、火花、震動。由遊戲在扣血後呼叫。 */
  async function damage(target, amount, { crit = false, weak = false, blocked = 0, from = null, isPlayer = false, heavy = false } = {}) {
    const c = pos(target);
    if (blocked) { pop(target, T('格擋 ', 'Block ') + blocked, 'b', 0, 0, amount > 0 ? -1 : 0); burst(c.x, c.y - 10, { n: 12, color: '#9fd8ff', type: 'spark', speed: 6 }); ring(c.x, c.y, '#8fd0ff', 70, 300); }
    if (amount > 0) {
      const big = crit || weak;
      const size = Math.round((amount >= 10 ? 42 : amount >= 5 ? 34 : 28) * (crit ? 1.2 : 1));
      hitFlash(target);
      burst(c.x, c.y, { n: crit ? 30 : big || heavy ? 22 : 12, color: ['#fff', '#ffe08a'], type: 'spark', speed: heavy ? 11 : 7, drag: .9 });
      ring(c.x, c.y, crit ? '#ffd36a' : '#ffffffaa', crit ? 120 : 80, 280, crit ? 4 : 2);
      if (crit) setTimeout(() => root && ring(c.x, c.y, '#fff3c4', 150, 320, 3), 60 / speed());
      // The number pops in on contact; the knock-back waits for the hit-stop to release.
      const k = isPlayer ? 0 : chain.n % 3;
      pop(target, (crit ? '<small>' + T('暴擊！', 'CRIT!') + '</small>' : '') + '-' + amount + (weak ? '<small>' + T('弱點', 'WEAK') + '</small>' : ''),
        big ? 'c' : 'n', blocked ? 0 : [0, 34, -34][k], size, blocked ? 1 : k);
      await hitStop(crit ? 110 : heavy ? 80 : isPlayer ? 60 : 50, target, from);
      knock(target, from);
      if (isPlayer && !reduce()) { layers.vign.animate([{ opacity: .8 }, { opacity: 0 }], { duration: 420 / speed(), easing: 'ease-out', paced: 1 }); shake(7, 260); }
      else if (crit) shake(9, 260); else if (heavy) shake(7, 220); else shake(3, 130);
      if (!isPlayer) { combo++; chain.n++; chain.sum += amount; if (combo >= 2) showCombo(); }
    }
  }
  function showCombo() { root.querySelector('.cdfx-combo')?.remove(); const d = document.createElement('div'); d.className = 'cdfx-combo k' + Math.min(5, combo); d.innerHTML = combo + '<small>HIT</small>'; root.appendChild(d); setTimeout(() => d.remove(), 900 / speed()); }
  const resetCombo = () => { combo = 0; };
  function heal(target, amount) { const c = pos(target); pop(target, '+' + amount, 'h'); burst(c.x, c.y + 20, { n: 18, color: ['#7dff9a', '#e0ffe8'], type: 'dot', speed: 2, up: -2, size: 3 }); }
  /** Put the turn banner in the free spot nearest the middle of the board: it must never hide a bar, a face or the enemy's plan. */
  function placeBanner(b) {
    const o = root.getBoundingClientRect(), bw = b.offsetWidth, bh = b.offsetHeight, box = s => root.querySelector(s)?.getBoundingClientRect();
    const keep = [...root.querySelectorAll('.vitals,.frame,.tell,.status,.tChips,.unitName,.energyPill,.fightTop button,.endTurnBtn,.tacBar,.hand,.battleHint,header button,.topbar button,.unit h2,.unit h3,.pane h2,.pane h3')]
      .map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
    const foe = box('#f2') || box('#f1'), mine = box('.team') || box('#f0'), stacked = foe && mine && mine.top >= foe.bottom - 4;
    const cx0 = o.left + o.width / 2, want = stacked ? (foe.bottom + mine.top) / 2 : foe ? foe.bottom + bh / 2 + 6 : o.top + o.height * .4;
    let best = null;
    for (let y = o.top + 2; y + bh < o.bottom - 2; y += 2) for (const dx of [0, -60, 60, -120, 120]) {
      const l = cx0 + dx - bw / 2; if (l < o.left + 4 || l + bw > o.right - 4) continue;
      let hidden = 0;
      for (const r of keep) hidden += Math.max(0, Math.min(l + bw, r.right) - Math.max(l, r.left)) * Math.max(0, Math.min(y + bh, r.bottom) - Math.max(y, r.top));
      const cost = hidden * 50 + Math.abs(y + bh / 2 - want) + Math.abs(dx) * .4;
      if (!best || cost < best.cost) best = { cost, y, dx };
    }
    if (best) { b.style.top = (best.y - o.top) + 'px'; b.style.left = (o.width / 2 + best.dx) + 'px'; }
  }
  function banner(text, foe = false, kind = '') { root.querySelector('.cdfx-banner')?.remove(); const b = document.createElement('div'); b.className = 'cdfx-banner' + (foe ? ' foe' : '') + (kind ? ' ' + kind : ''); b.textContent = text; root.appendChild(b); placeBanner(b); return wait(1000).then(() => b.remove()); }
  async function cutin(name, { element = '光', face = '', sub = W('ult') } = {}) {
    const c = (EL[element] || EL['光']).c; const d = document.createElement('div'); d.className = 'cdfx-cutin';
    d.innerHTML = `<div class="bd" style="background:linear-gradient(90deg,${c[1]},${c[0]})"></div><div class="ln"></div>
      <div class="fc" style="background:${c[1]}">${/^(https?:|data:|\.|\/)/.test(face) ? `<img src="${face}" alt="">` : face}</div>
      <div class="tx"><small>${sub}</small><b></b></div>`;
    d.querySelector('b').textContent = name.replace(/^(奧義|奥义|奥義|오의|Ultimate)[・：:· ]*/i, ''); root.appendChild(d); flash('#fff', .5, 200); await wait(1250); d.remove();
  }
  /** 狀態特效：'burn' 燃燒、'freeze' 冰凍、'poison' 中毒、'curse' 詛咒、'unfreeze' 解凍 */
  function status(target, kind) {
    const c = pos(target);
    if (kind === 'burn') { for (let i = 0; i < 20; i++) add({ type: 'flame', x: c.x + rnd(-c.w / 3, c.w / 3), y: c.y + c.h / 3, vy: rnd(-5, -2), size: 6, color: pick(['#ff8a3a', '#ffd27a']), max: 600 }); pop(target, W('burn'), 'f', 30); }
    if (kind === 'freeze') { target.classList.add('cdfx-frozen'); burst(c.x, c.y, { n: 24, color: ['#fff', '#bfefff'], type: 'shard', speed: 6 }); pop(target, W('freeze'), 'b', 30); }
    if (kind === 'unfreeze') { target.classList.remove('cdfx-frozen'); burst(c.x, c.y, { n: 16, color: '#bfefff', type: 'shard', speed: 5 }); }
    if (kind === 'poison') { burst(c.x, c.y, { n: 14, color: '#8fe06a', type: 'smoke', speed: 2, size: 8 }); pop(target, W('poison'), 'p', 30); }
    if (kind === 'curse') { burst(c.x, c.y, { n: 16, color: ['#c08aff', '#5a2a9a'], type: 'smoke', speed: 2, size: 8 }); pop(target, W('curse'), 'd', 30); }
  }
  /** 怪物蓄力提示（下回合大招）。on = false 取消 */
  const charging = (el, on = true) => el.classList.toggle('cdfx-charging', on);

  // ───────── 各元素的命中特效 ─────────
  async function impact(el, a, b, i, total, heavy) {
    const c = EL[el].c, x = b.x + rnd(-14, 14), y = b.y + rnd(-14, 14);
    switch (el) {
      case '風': slash(x, y, total > 1 ? [-.6, .6, 0, -1.1, 1.1][i % 5] : -.5, heavy ? 280 : 210, c[0], heavy ? 12 : 8, heavy ? 340 : 230); break;
      case '暗': for (const dx of [-16, 0, 16]) slash(x + dx, y, 1.15, heavy ? 190 : 140, c[0], 5, 260); burst(x, y, { n: 10, color: c, type: 'smoke', speed: 2, size: 7 }); break;
      case '地': for (let k = 0; k < (heavy ? 7 : 4); k++) add({ type: 'shard', x: x + rnd(-40, 40), y: b.y + b.h / 2, vx: rnd(-.5, .5), vy: rnd(-10, -6), size: rnd(5, 9), color: pick(c), max: 500, g: .4, drag: .98 });
        burst(x, b.y + b.h / 2, { n: 16, color: c, type: 'rock', speed: 6, up: -4, g: .3, size: 4 }); break;
      case '火': await projectile({ x: a.x, y: a.y - 30 }, { x, y }, { color: c[1], size: heavy ? 16 : 11, dur: 360, arc: -60 });
        burst(x, y, { n: heavy ? 40 : 24, color: c, type: 'flame', speed: heavy ? 9 : 7, size: 6, g: -.05 }); ring(x, y, '#ffb07a', 90, 350); break;
      case '水': await projectile({ x: a.x + rnd(-30, 30), y: a.y - 40 }, { x, y }, { color: c[0], size: 6, dur: 260, arc: -20, trail: 'shard', trailColor: c[1] });
        burst(x, y, { n: 12, color: c, type: 'shard', speed: 6 }); break;
      case '雷': bolt(x + rnd(-40, 40), -10, x, y, c[0]); flash('#fff27a', .35, 90); burst(x, y, { n: 18, color: c, type: 'spark', speed: 9 }); break;
      case '光': beam(x, y, 'rgba(255,240,180,.9)', heavy ? 70 : 42, 500); burst(x, y, { n: 20, color: c, type: 'dot', speed: 4, up: -2, size: 3 }); flash('#fff8d0', .3, 120); break;
    }
  }

  /**
   * 播放一招。
   * @param {object} o
   *   from, to   ：施放者與目標的元素（DOM）
   *   element    ：'地' '火' '風' '水' '雷' '光' '暗'
   *   kind       ：'attack' | 'multi' | 'heavy' | 'guard' | 'buff' | 'ult'
   *   hits       ：段數（multi / ult 用）
   *   onHit(i)   ：每一段命中時呼叫，遊戲在這裡扣血並呼叫 CDFX.damage()
   *   style      ：'melee' 衝過去打 / 'magic' 原地施法（不填就依元素決定）
   *   name, face ：奧義名稱與切入用的頭像（文字或圖片網址）
   */
  async function skill(o) {
    const el = EL[o.element] ? o.element : '光', C = EL[el], style = o.style || C.style, kind = o.kind || 'attack';
    const from = o.from, to = o.to, hits = o.hits || (kind === 'multi' ? 3 : kind === 'ult' ? 5 : 1), onHit = o.onHit || (() => {});
    resetCombo(); chain = { n: 0, sum: 0 }; power = 1.6;
    try {
    if (kind === 'guard') { await cast(from); const c = pos(to||from);
      if (el === '火') for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; add({ type: 'flame', x: c.x + Math.cos(a) * c.w * .7, y: c.y + Math.sin(a) * c.h * .6, vy: -1.5, size: 6, color: C.c[1], max: 700 }); }
      else { hex(c.x, c.y, Math.max(c.w, c.h) * .65, C.c[0], 'rgba(160,210,255,.14)'); ring(c.x, c.y, C.c[0], 90, 500); }
      await onHit(0); return; }
    if (kind === 'buff') { await cast(from); const c = pos(to||from);
      if (el === '雷') for (let i = 0; i < 4; i++) bolt(c.x + rnd(-50, 50), c.y - 90, c.x + rnd(-20, 20), c.y - 20, '#c8a8ff', 300);
      ring(c.x, c.y, C.c[0], 100, 500, 5); burst(c.x, c.y, { n: 24, color: C.c, type: 'spark', speed: 5, up: -2 }); await onHit(0); return; }
    if (kind === 'ult') {
      await cutin(o.name || W('ult'), { element: el, face: o.face || '' });
      if (el === '暗' || el === '雷') layers.dark.style.opacity = 1; if (el === '水') layers.frost.style.opacity = 1;
      // Charge-up: bars slide in, the board dims, a rune circle spins under the caster and the world rushes inward.
      letterbox(true); layers.dark.style.opacity = Math.max(.55, Number(layers.dark.style.opacity) || 0);
      runeCircle(from, C.c[0], 900); gather(from, C.c, 46, 620); setTimeout(() => root && gather(from, ['#fff', ...C.c], 30, 420), 260 / speed());
      shake(2.5, 600); await wait(620);
    }
    const melee = style === 'melee';
    if (melee) { await windUp(from); dash(from, to); await wait(220); }
    else { gather(from, C.c); bloom(pos(from).x, pos(from).y, C.c[0], 70, 420); await cast(from); }
    for (let i = 0; i < hits; i++) {
      const a = pos(from), b = pos(to), heavy = kind === 'heavy' || (kind === 'ult' && i === hits - 1);
      if (el === '火' && kind === 'ult' && i === hits - 1) {           // 火的奧義最後一擊：隕石
        await projectile({ x: b.x + 160, y: -40 }, b, { color: '#ff5a1a', size: 28, dur: 600, arc: 0, trailColor: '#ffb07a' });
        flash('#fff', .9, 260); burst(b.x, b.y, { n: 80, color: ['#fff', ...C.c], type: 'flame', speed: 13, size: 9, drag: .92 });
      } else await impact(el, a, b, i, hits, heavy);
      // Every hit gets an elemental bloom, a tinted screen pulse and a second wave of element particles.
      bloom(b.x, b.y, C.c[0], heavy ? 130 : 95, heavy ? 480 : 360);
      flash(C.c[0], heavy ? .4 : .14, heavy ? 160 : 110);
      burst(b.x, b.y, { n: heavy ? 26 : 14, color: C.c, type: el === '火' ? 'flame' : 'spark', speed: heavy ? 10 : 7, size: 5, drag: .9 });
      ring(b.x, b.y, C.c[1] || C.c[0], heavy ? 120 : 75, heavy ? 420 : 280, heavy ? 5 : 3);
      if (heavy) { shake(kind === 'ult' ? 14 : 9, 340); ring(b.x, b.y, C.c[0], 150, 450, 6); setTimeout(() => root && ring(b.x, b.y, '#fff', 190, 420, 2), 80 / speed()); }
      if (kind === 'ult' && !heavy) streak(b.x, b.y, C.c[0], i % 2 ? 28 : -28);
      if (kind === 'ult' && heavy) {
        // Finisher: white-out, a pillar of light, three shockwaves, a giant bloom, a board punch-in.
        flash('#fff', .95, 220); setTimeout(() => root && flash(C.c[0], .45, 320), 120 / speed());
        pillar(b.x, b.y, C.c[0]); bloom(b.x, b.y, C.c[0], 230, 700); punch(1.06);
        [0, 110, 230].forEach((t, k) => setTimeout(() => root && ring(b.x, b.y, k === 1 ? '#fff' : C.c[k % C.c.length], 160 + k * 70, 520, 6 - k), t / speed()));
        burst(b.x, b.y, { n: 60, color: ['#fff', ...C.c], type: el === '火' ? 'flame' : 'spark', speed: 14, size: 7, drag: .91 });
        streak(b.x, b.y, '#fff', -28); streak(b.x, b.y, C.c[0], 28);
      }
      await onHit(i);
      // Multi-hits speed up 180 → 140 → 110ms, then the last one lingers a beat.
      await wait(kind === 'ult' ? 120 : hits > 1 ? (i === hits - 1 ? 120 : Math.max(100, 180 - 40 * i)) : 60);
    }
    if (chain.n > 1 && chain.sum > 0 && to) pop(to, chain.sum + '<small>' + T('總傷害', 'TOTAL') + '</small>', 't', 0);
    if (kind === 'ult') { embers(['#fff', ...C.c], 44); await wait(260); layers.dark.style.opacity = 0; layers.frost.style.opacity = 0; letterbox(false); }
    } finally { power = 1; if (kind === 'ult') letterbox(false); }
  }

  /** 怪物招式：'bite' 撲咬、'spit' 吐射、'spore' 孢子、'charge' 蓄力、'slam' 猛撞、'roar' 咆哮 */
  async function monster(kind, { from, to, element = '地', onHit = () => {} } = {}) {
    const a = pos(from), b = pos(to), C = (EL[element] || EL['地']).c;
    const lunge = () => anim(from, [{ transform: 'none' }, { transform: 'translateY(-14px) scale(.96)', offset: .3 }, { transform: `translate(${(b.x - a.x) * .55}px,${(b.y - a.y) * .55}px) scale(1.12)`, offset: .6 }, { transform: 'none' }], 520);
    resetCombo();
    if (kind === 'bite') { const l = lunge(); await wait(300); for (const dx of [-18, 0, 18]) slash(b.x + dx, b.y, 1.2, 120, '#ff6a7a', 5, 260); await onHit(0); await l; }
    else if (kind === 'spit') { await cast(from); await projectile(a, b, { color: C[1], size: 10, dur: 400, arc: -40 }); burst(b.x, b.y, { n: 18, color: C, speed: 6 }); await onHit(0); }
    else if (kind === 'spore') { await cast(from); for (let i = 0; i < 50; i++) add({ type: 'smoke', x: a.x + rnd(-30, 30), y: a.y + rnd(-20, 20), vx: (b.x - a.x) / 40 + rnd(-1, 1), vy: (b.y - a.y) / 40 + rnd(-1, 1), size: rnd(6, 12), color: '#8fe06a', max: 1100, drag: .995 });
      await wait(800); await onHit(0); }
    else if (kind === 'charge') { charging(from, true); ring(a.x, a.y, '#ffb02e', 100, 600, 5); burst(a.x, a.y, { n: 20, color: '#ffb02e', type: 'spark', speed: 3 }); pop(from, T('蓄力', 'Charging'), 's'); await wait(700); }
    else if (kind === 'slam') { charging(from, false); await wait(120); const l = lunge(); await wait(300); flash('#ff3a3a', .35, 150);
      burst(b.x, b.y, { n: 40, color: ['#fff', '#ff8a7a'], type: 'spark', speed: 12 }); ring(b.x, b.y, '#ff6a7a', 110, 400, 6); shake(12, 420); await wait(120); await onHit(0); await l; }
    else if (kind === 'roar') { await anim(from, [{ transform: 'none' }, { transform: 'scale(1.15)' }, { transform: 'none' }], 500); for (let k = 0; k < 3; k++) { ring(a.x, a.y, '#ff8a7a', 160, 600, 5); await wait(120); } shake(8, 400); await onHit(0); }
  }

  window.CDFX = { mount, unmount, pop, hitStop, bloom, gather, crystal, rush, get rate() { return speed(); }, comboCount: () => combo, skill, monster, damage, heal, status, banner, cutin, charging, shake, flash, burst, ring, projectile, pos, resetCombo, ELEMENTS: Object.keys(EL) };
})();
