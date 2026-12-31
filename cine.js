'use strict';
/* 動態漫畫引擎：把劇本畫成影片。render() 只看時間，所以遊戲裡即時播放和輸出 mp4 是同一套畫面。
   虛擬高度固定 1920，寬度依螢幕比例。 */
window.Cine = (() => {
  const VH = 1920, FONT = '"Noto Serif TC","Noto Serif CJK TC","Songti TC","PMingLiU",serif', SANS = '"Noto Sans TC","Noto Sans CJK TC","PingFang TC",sans-serif';
  const TONES = [
    { bg: 'story-woods.webp', dark: '#04161f', mid: '#0d4a4a', glow: '#8dffd0', p: 'fly' },
    { bg: 'arena.webp', dark: '#051530', mid: '#1c5a96', glow: '#b9ecff', p: 'snow' },
    { bg: 'moon-court.webp', dark: '#210803', mid: '#8a3208', glow: '#ffb35c', p: 'ember' },
    { bg: 'arena.webp', dark: '#12052a', mid: '#5a1f96', glow: '#d79bff', p: 'dust' },
    { bg: 'moon-court.webp', dark: '#260308', mid: '#981c1c', glow: '#ff8a5c', p: 'ember' },
    { bg: 'eclipse.webp', dark: '#0b0620', mid: '#3a2270', glow: '#ffdc94', p: 'dust' },
    // chapter 6, one place per stage: [picture, x, y, w, h] in fractions
    { bg: 'arena.webp', cut: [.3, 0, .42, 1], dark: '#0a0524', mid: '#43209a', glow: '#d9b0ff', p: 'ember' },
    { bg: 'moon-court.webp', cut: [0, 0, .42, 1], dark: '#04122a', mid: '#1d5a94', glow: '#a9e2ff', p: 'dust' },
    { bg: 'eclipse.webp', cut: [.05, .5, .9, .26], dark: '#02191c', mid: '#0f6a6a', glow: '#8dfff0', p: 'snow' },
    { bg: 'regions.webp', cut: [.5, 0, .5, .5], dark: '#1c1002', mid: '#7a5208', glow: '#ffd877', p: 'ember' },
    { bg: 'moon-court.webp', cut: [.29, 0, .42, 1], dark: '#14030f', mid: '#6d1438', glow: '#ffc27a', p: 'dust' }
  ];
  // chapters 2 to 5 have their own painted scenery, four pictures in one sheet
  const scenery = (tone, T) => { if (T.cut) { const i = img(T.bg), [x, y, w, h] = T.cut; return i && bake('region' + tone + 'c', () => { const c = cv(i.width * w | 0, i.height * h | 0); c.getContext('2d').drawImage(i, i.width * x, i.height * y, i.width * w, i.height * h, 0, 0, c.width, c.height); return c; }); } const n = tone - 1, s = n >= 0 && n < 4 && img('regions.webp'); if (!s) return null; return bake('region' + n, () => { const w = s.width / 2, h = s.height / 2, c = cv(w, h); c.getContext('2d').drawImage(s, n % 2 * w, (n >> 1) * h, w, h, 0, 0, w, h); return c; }); };
  const imgs = new Map(), baked = new Map();
  const load = (src) => { if (!imgs.has(src)) imgs.set(src, new Promise((ok) => { const i = new Image(); i.onload = () => { i.ok = true; ok(i); }; i.onerror = () => ok(i); i.src = src; imgs.set('=' + src, i); })); return imgs.get(src); };
  const img = (src) => { const i = imgs.get('=' + src); return i?.ok ? i : null; };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const bake = (key, f) => { if (!baked.has(key)) { const r = f(); if (!r) return null; if (baked.size > 40) baked.delete(baked.keys().next().value); baked.set(key, r); } return baked.get(key); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
  const out = (x) => 1 - Math.pow(1 - cl(x), 3), back = (x) => { x = cl(x) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; }, io = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const bustSrc = (id) => 'hd/bust-' + id + '.webp', fullSrc = (id) => 'full-' + id + '.webp';
  const BOSS = { 4: 0, 9: 1, 14: 2, 19: 3, 24: 4 };
  // monster portraits live in two sheets
  function mobTile(s) {
    return bake('mob' + s, () => {
      if (s > 24) { const sh = img('mobs6.webp'); if (!sh) return null; const w = sh.width / 5, c = cv(w, sh.height); c.getContext('2d').drawImage(sh, (s - 25) * w, 0, w, sh.height, 0, 0, w, sh.height); return c; }
      const boss = s in BOSS, sh = img(mobFile(s)); if (!sh) return null;
      const n = s - Math.floor(s / 5), cw = sh.width / 5, ch = sh.height, x = boss ? BOSS[s] : n % 5, y = 0, m = 6;
      const c = cv(cw - m * 2 | 0, ch - m * 2 | 0); c.getContext('2d').drawImage(sh, x * cw + m, y * ch + m, cw - m * 2, ch - m * 2, 0, 0, c.width, c.height); return c;
    });
  }
  // Which picture file holds a stage's monster: bosses, then one file per row of five.
  function mobFile(s) { return s > 24 ? 'mobs6.webp' : s in BOSS ? 'wild-2.webp' : 'mobs-' + Math.floor((s - Math.floor(s / 5)) / 5) + '.webp'; }
  function needs(f) {
    const a = new Set([TONES[f.tone].bg, 'eclipse.webp']); if (f.main) { if (f.tone > 0 && f.tone < 5) a.add('regions.webp'); if (f.shots.some((s) => s.sil === 'traveler')) a.add('traveler.webp'); }
    for (const s of f.shots) for (const w of [s.who, s.other, s.sil]) if (typeof w === 'number') { a.add(bustSrc(w)); a.add(fullSrc(w)); } else if (typeof w === 'string') a.add(mobFile(+w.slice(1)));
    return [...a];
  }
  // colour-filled, blurred copy of a cut-out: glow behind a hero, or a black silhouette
  function shape(src, col, blur) {
    return bake(src + col + blur, () => {
      const i = img(src); if (!i) return null;
      const w = 512, h = Math.round(w * i.height / i.width), a = cv(w, h), x = a.getContext('2d');
      x.drawImage(i, 0, 0, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h);
      if (!blur) return a;
      const s = cv(Math.max(8, w / blur | 0) + 6, Math.max(8, h / blur | 0) + 6), y = s.getContext('2d'); y.drawImage(a, 3, 3, s.width - 6, s.height - 6);
      const o = cv(w, h), z = o.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(s, 0, 0, w, h); return o;
    });
  }
  function soft(src, tile) { // blurred backdrop
    return bake('soft' + src, () => { const i = tile || img(src); if (!i) return null; const s = cv(40, Math.round(40 * i.height / i.width)); s.getContext('2d').drawImage(i, 0, 0, s.width, s.height); const o = cv(480, Math.round(480 * i.height / i.width)), z = o.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(s, 0, 0, o.width, o.height); return o; });
  }
  function cover(c, i, x, y, w, h, z = 1, px = .5, py = .5) { if (!i) return; const k = Math.max(w / i.width, h / i.height) * z, iw = i.width * k, ih = i.height * k; c.drawImage(i, x - (iw - w) * px, y - (ih - h) * py, iw, ih); }

  function backdrop(c, W, t, tone, seed, blur) {
    const T = TONES[tone], own = scenery(tone, T), i = blur ? soft(own ? 'region' + tone : T.bg, own) : own || img(T.bg), d = seed % 2 ? 1 : -1;
    c.fillStyle = T.dark; c.fillRect(0, 0, W, VH);
    cover(c, i, 0, 0, W, VH, 1.12 + t * .012, .5 + d * (.18 - t * .02), .5);
    const g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, T.dark + 'aa'); g.addColorStop(.35, T.mid + '44'); g.addColorStop(.62, T.dark + '88'); g.addColorStop(1, T.dark);
    c.fillStyle = g; c.fillRect(0, 0, W, VH);
  }
  function lines(c, cx, cy, W, H, t, col, n = 46, inner = .36, a = .5) { // radial speed lines
    c.save(); c.globalAlpha *= a; c.fillStyle = col; const R = Math.hypot(W, H), f = Math.floor(t * 14);
    c.beginPath();
    for (let i = 0; i < n; i++) { const an = (i + rnd(i + f * 7)) / n * 6.283, w = .006 + rnd(i * 3 + f) * .02, r = R * (inner + rnd(i * 5 + f) * .2); c.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); c.lineTo(cx + Math.cos(an - w) * R, cy + Math.sin(an - w) * R); c.lineTo(cx + Math.cos(an + w) * R, cy + Math.sin(an + w) * R); }
    c.fill(); c.restore();
  }
  function motes(c, W, t, kind, col, n = 44, a = 1) {
    c.save(); c.fillStyle = kind === 'snow' ? '#fff' : col; if (kind !== 'snow') c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const z = .4 + rnd(i) * 1.5, sp = (kind === 'snow' ? 150 : kind === 'ember' ? -230 : -46) * z, y = (((rnd(i * 7) * VH + t * sp) % VH) + VH) % VH, x = (rnd(i * 13) * 1.1 - .05) * W + Math.sin(t * (.6 + rnd(i) * .9) + i) * 46 * z;
      c.globalAlpha = a * (kind === 'snow' ? .75 : .25 + .7 * Math.abs(Math.sin(t * 1.7 + i * 2.1))) * cl(y / 160) * cl((VH - y) / 160); const r = (kind === 'snow' ? 5 : 4) * z;
      if (kind === 'ember') { c.save(); c.translate(x, y); c.rotate(.3); c.fillRect(-r * .5, -r * 1.8, r, r * 3.6); c.restore(); } else { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (kind !== 'snow') { c.globalAlpha *= .22; c.beginPath(); c.arc(x, y, r * 3.4, 0, 7); c.fill(); } }
    }
    c.restore();
  }
  // a cut-out with breathing and a slight sway, so it never looks like a frozen sticker
  function puppet(c, i, x, y, w, h, t, sway = 1) {
    if (!i) return; const br = 1 + Math.sin(t * 1.9) * .006, n = 24, sh = i.height / n, dh = h * br / n;
    for (let k = 0; k < n; k++) { const f = 1 - k / n, dx = Math.sin(t * 1.5 + k * .24) * w * .005 * sway * (.4 + Math.abs(k / n - .45) * 2); c.drawImage(i, 0, k * sh, i.width, sh, x - w / 2 + dx, y - h * br + k * dh, w, dh + 1.2); }
  }
  const FULL_HEAD = .13;
  function heroFull(c, W, id, t, o) { const i = img(fullSrc(id)); if (!i) return; const h = o.h, w = h / 2, g = shape(fullSrc(id), o.glow, 26); if (g) { c.save(); c.globalAlpha *= .85; c.globalCompositeOperation = 'lighter'; c.drawImage(g, o.x - w * .6, o.y - h * 1.06, w * 1.2, h * 1.12); c.restore(); } puppet(c, i, o.x, o.y, w, h, t); }
  function heroBust(c, W, id, t, o) { const i = img(bustSrc(id)); if (!i) return; const w = o.w, h = w * i.height / i.width, g = shape(bustSrc(id), o.glow, 26); if (g) { c.save(); c.globalAlpha *= .8; c.globalCompositeOperation = 'lighter'; c.drawImage(g, o.x - w * .58, o.y - h * 1.08, w * 1.16, h * 1.16); c.restore(); } puppet(c, i, o.x, o.y, w, h, t, .7); }

  function wrap(c, s, max) { // break on punctuation first, never start a line with it
    const out = []; let l = '';
    if (/^[\x00-\x7f\u2010-\u2027]+$/.test(s)) { for (const w of s.split(' ')) { if (l && c.measureText(l + ' ' + w).width > max) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; } return [...out, l]; } // English breaks between words
    for (const ch of s) { if (l && c.measureText(l + ch).width > max && !/[，。！？、；：」』）…]/.test(ch)) { const p = Math.max(l.lastIndexOf('，'), l.lastIndexOf('。'), l.lastIndexOf('？'), l.lastIndexOf('！')); if (p > l.length * .5 && p < l.length - 1) { out.push(l.slice(0, p + 1)); l = l.slice(p + 1); } else { out.push(l); l = ''; } } l += ch; }
    if (l) out.push(l); return out;
  }
  // words land one by one, big and heavy
  function speech(c, W, s, t, o = {}) {
    let size = o.size || Math.min(86, W * .078); if (o.fit) { c.font = '900 ' + size + 'px ' + FONT; size = Math.min(size, size * W * .92 / c.measureText(s).width); } const max = o.fit ? 1e5 : Math.min(W * .88, 1180), y0 = o.y || 1640; c.save(); c.font = '900 ' + size + 'px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    let L = wrap(c, s, max); if (L.length > 1) { let best = -1e9; const n = L.length; for (let m = max; m > max * .45; m -= max * .03) { const q = wrap(c, s, m); if (q.length > n) break; const ws = q.map((l) => c.measureText(l).width), sc = q.filter((l) => /[，。！？：…]$/.test(l)).length * 2 - (Math.max(...ws) - Math.min(...ws)) / max; if (sc > best) { best = sc; L = q; } } } const lh = size * 1.38; let n = 0, y = y0 - (L.length - 1) * lh;
    for (const l of L) { const w = c.measureText(l).width; let x = o.left != null ? o.left : (W - w) / 2;
      for (const ch of l) { const cw = c.measureText(ch).width, k = cl((t - n * (o.step || .045)) / .16); n++; if (k > 0) { const z = mix(1.7, 1, out(k)); c.save(); c.globalAlpha *= k; c.translate(x + cw / 2, y); c.scale(z, z); c.strokeStyle = o.stroke || '#08031a'; c.lineWidth = size * .2; c.strokeText(ch, -cw / 2, 0); c.fillStyle = o.fill || '#fff'; c.fillText(ch, -cw / 2, 0); c.restore(); } x += cw; }
      y += lh; }
    c.restore(); return y0 - (L.length - 1) * lh - lh / 2;
  }
  const textTime = (s) => [...s].length * .045 + .2;
  function slab(c, W, name, t, y, col) { // slanted name plate
    const k = back(t / .3), size = Math.min(54, W * .05); c.save(); c.font = '800 ' + size + 'px ' + SANS; const w = c.measureText(name).width + 72, h = size * 1.62, x = W * .06, q = 13;
    c.translate(-(1 - k) * (w + 200), 0); const p = (d) => { c.beginPath(); c.moveTo(x + q + d, y - h / 2 + d); c.lineTo(x + w + q + d, y - h / 2 + d); c.lineTo(x + w - q + d, y + h / 2 + d); c.lineTo(x - q + d, y + h / 2 + d); c.closePath(); c.fill(); };
    c.fillStyle = '#000a'; p(9); c.fillStyle = col; p(0); c.fillStyle = '#170a22'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(name, x + 36, y + 2); c.restore();
  }
  function floor(c, W, tone, k = 1) { const g = c.createLinearGradient(0, 1080, 0, VH); g.addColorStop(0, '#0000'); g.addColorStop(.45, '#050212c0'); g.addColorStop(1, '#050212f4'); c.save(); c.globalAlpha *= k; c.fillStyle = g; c.fillRect(0, 1080, W, VH - 1080); c.restore(); }
  function moon(size = 900) {
    return bake('moon', () => { const m = cv(size, size), x = m.getContext('2d'), r = size / 2 - 4, d = x.createImageData(size, size), P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = rnd(i * 1.37 + .5);
      const nz = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = io(a - i), v = io(b - j), q = (p, s) => P[((p & 255) + (s & 255) * 256)]; return mix(mix(q(i, j), q(i + 1, j), u), mix(q(i, j + 1), q(i + 1, j + 1), u), v); }, fb = (a, b) => { let s = 0, w = .5; for (let o = 0; o < 6; o++) { s += nz(a, b) * w; a = a * 2.03 + 17; b = b * 2.03 + 31; w *= .5; } return s; };
      const cr = Array.from({ length: 120 }, (_, i) => { const e = 5 + Math.pow(rnd(i + 200), 6) * 74; return [rnd(i + 1) * size, rnd(i + 90) * size, e, .5 + rnd(i + 400) * .5]; });
      for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const u = (i - size / 2) / r, v = (j - size / 2) / r, q = u * u + v * v; if (q > 1) continue; const z = Math.sqrt(1 - q), px = u / (z * .5 + .62), py = v / (z * .5 + .62), warp = fb(px * 2 + 40, py * 2 + 8), mare = io((fb(px * 1.5 + warp * 1.3 + 3, py * 1.5 + warp + 11) - .4) * 5.5), fine = fb(px * 9 + 5, py * 9) - .5; let s = mix(.9, .55, mare) + fine * .3;
        for (const [a, b, e, g] of cr) { const X = i - a, Y = j - b; if (Math.abs(X) > e * 1.6 || Math.abs(Y) > e * 1.6) continue; const h = Math.hypot(X, Y) / e, side = (X + Y) / (e * 1.42 * Math.max(h, .3)); if (h < 1.5) s += g * (h < 1 ? side * h * h * .2 - .05 : (1.5 - h) * (.16 - side * .12)); }
        const lit = cl(z * .8 - u * .34 - v * .3 + .38), p = (j * size + i) * 4; s = cl(s * (.32 + .62 * lit)); d.data[p] = 255 * cl(s * 1.06); d.data[p + 1] = 255 * cl(s * 1.01); d.data[p + 2] = 255 * cl(s * .9 + .08); d.data[p + 3] = 255 * cl((1 - Math.sqrt(q)) * r); }
      x.putImageData(d, 0, 0); return m; });
  }
  function halo(c, x, y, r, col, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }

  // ---- one shot ----
  const nameOf = (s) => s.name || (s.card ? window.CDScript.names[s.who] || '' : '') || (typeof s.who === 'number' ? (window.CDScript.titles?.[s.who] || '') + (window.CDScript.names[s.who] ? '・' + window.CDScript.names[s.who] : '') : '');
  function portrait(c, W, who, t, T, o) { if (typeof who === 'number') heroBust(c, W, who, t, { ...o, glow: T.glow }); }
  function shot(c, W, f, s, t, i) {
    const T = TONES[f.tone], d = i % 2 ? 1 : -1, hit = Math.exp(-t * 9) * (s.big ? 34 : 14); c.save(); c.translate(Math.sin(t * 90) * hit, Math.cos(t * 77) * hit);
    if (s.k === 'title') {
      backdrop(c, W, t, f.tone, i, false); motes(c, W, t, T.p, T.glow); c.fillStyle = '#05021288'; c.fillRect(0, 0, W, VH);
      const k = out(t / .5); c.fillStyle = T.glow; c.globalAlpha = .9; c.fillRect(W / 2 - W * .4 * k, 800, W * .8 * k, 4); c.fillRect(W / 2 - W * .4 * k, 1120, W * .8 * k, 4); c.globalAlpha = 1;
      c.font = '800 46px ' + SANS; c.textAlign = 'center'; c.fillStyle = T.glow; c.globalAlpha = k; c.fillText(s.sub, W / 2, 770); c.globalAlpha = 1; speech(c, W, s.text, t - .15, { y: 1000, size: Math.min(128, W * .86 / Math.max(5, [...s.text].length)), step: .07, fill: '#fff3cf' });
    } else if (s.k === 'note') { // plain-words board: what we know, what to find out, what we found
      backdrop(c, W, t, f.tone, i, true); c.fillStyle = '#050212b8'; c.fillRect(0, 0, W, VH); motes(c, W, t, T.p, T.glow, 24);
      let y = s.rows.length > 1 ? 600 : 760, n = 0; const x = W * .08, size = Math.min(76, W * .068);
      for (const [label, text] of s.rows) { const k = t - n * 1.1, a = out(k / .35); if (k > 0) { c.save(); c.globalAlpha *= a; c.font = '800 44px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'middle'; const w = c.measureText(label).width + 48; c.fillStyle = T.glow; c.fillRect(x, y - 38, w * a, 76); c.fillStyle = '#170a22'; c.fillText(label, x + 24, y + 2);
          c.font = '900 ' + size + 'px ' + FONT; c.fillStyle = '#fff'; const L = wrap(c, text, W * .84); L.forEach((q, j) => c.fillText(q, x, y + 120 + j * size * 1.42)); c.restore(); } c.font = '900 ' + size + 'px ' + FONT; y += 120 + wrap(c, text, W * .84).length * size * 1.42 + 90; n++; }
      if (s.dots != null) for (let j = 0; j < 5; j++) { const X = W / 2 + (j - 2) * 110, on = j < s.dots, p = on && j === s.dots - 1 ? back((t - 1) / .4) : 1; c.save(); c.translate(X, 1500); c.scale(p, p); if (on) { halo(c, 0, 0, 90, '#ffe9a8cc', .7); c.drawImage(moon(), -38, -38, 76, 76); } else { c.strokeStyle = '#ffffff55'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.stroke(); } c.restore(); }
      if (s.dots != null) { c.font = '700 40px ' + SANS; c.textAlign = 'center'; c.fillStyle = '#ffe9a8'; c.fillText((f.main ? '月核 ' : '月亮碎片 ') + s.dots + ' / 5', W / 2, 1600); }
    } else if (s.k === 'mob') {
      const m = mobTile(+s.who.slice(1)); cover(c, soft('m' + s.who, m), 0, 0, W, VH, 1.1); c.fillStyle = T.dark + '88'; c.fillRect(0, 0, W, VH); lines(c, W / 2, 760, W, VH, t, T.glow, 40, .3, .4);
      const z = back(t / .32) * (1 + t * .02), w = Math.min(W * 1.02, 1180), h = w * 1.02; c.save(); c.translate(W / 2 + Math.sin(t * 1.3) * 8, 790); c.rotate(-.035 * d); c.scale(z, z);
      c.beginPath(); c.moveTo(-w * .5, -h * .46); c.lineTo(w * .5, -h * .54); c.lineTo(w * .5, h * .46); c.lineTo(-w * .5, h * .54); c.closePath(); c.shadowColor = T.glow; c.shadowBlur = 40; c.fillStyle = T.glow; c.fill(); c.shadowBlur = 0; c.save(); c.clip(); if (m) cover(c, m, -w * .5, -h * .54, w, h * 1.08, 1.08 + Math.sin(t * 2.2) * .02); c.restore(); c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke(); c.restore();
      floor(c, W, f.tone); motes(c, W, t, T.p, T.glow, 30);
    } else if (s.k === 'memory') { // a five-second recording from the moon
      backdrop(c, W, t, 5, 1, false); c.fillStyle = '#5f86c855'; c.globalCompositeOperation = 'color'; c.fillStyle = '#5c7fc0'; c.fillRect(0, 0, W, VH); c.globalCompositeOperation = 'source-over';
      if (s.sil === 'moon') { const m = moon(), r = 360 + t * 10; halo(c, W / 2, 700, 640, '#bcd4ffcc', .7); c.drawImage(m, W / 2 - r, 700 - r, r * 2, r * 2); c.save(); c.beginPath(); c.arc(W / 2, 700, r, 0, 7); c.clip(); for (let b = 0; b < 7; b++) { const a = t * (.7 + b * .13) + b * .9, q = 95 + 55 * Math.sin(t * 2 + b), gx = W / 2 + Math.cos(a) * r * .32, gy = 700 + Math.sin(a * 1.3) * r * .32, g = c.createRadialGradient(gx, gy, 0, gx, gy, q * 1.7); g.addColorStop(0, '#05010ff0'); g.addColorStop(1, '#05010f00'); c.fillStyle = g; c.fillRect(gx - q * 2, gy - q * 2, q * 4, q * 4); } c.restore(); }
      else if (s.sil === 'traveler') { cover(c, img('traveler.webp'), 0, 0, W, VH, 1.04 + t * .012, .5, .3); c.fillStyle = '#0a1a4a66'; c.fillRect(0, 0, W, VH); }
      else if (typeof s.sil === 'number') { const g = shape(fullSrc(s.sil), '#070316', 0), h = 900 + t * 26; halo(c, W / 2, 700, 700, '#dbe7ffcc', .75); if (g) { c.save(); c.translate(s.walk ? (t - 2) * 26 : 0, s.walk ? -t * 14 : 0); puppet(c, g, W / 2, 1290, h / 2, h, t, 2); c.restore(); } }
      floor(c, W, 5); c.save(); c.globalAlpha = .13; c.fillStyle = '#fff'; for (let y = (t * 120) % 9; y < VH; y += 9) c.fillRect(0, y, W, 2); c.globalAlpha = .5; const gy = rnd(Math.floor(t * 9)) * VH; c.fillStyle = '#cfe0ff33'; c.fillRect(0, gy, W, 26); c.restore();
      c.font = '700 40px ' + SANS; c.fillStyle = '#ff5b6e'; c.globalAlpha = Math.sin(t * 6) > -.3 ? 1 : .2; c.beginPath(); c.arc(74, 250, 14, 0, 7); c.fill(); c.globalAlpha = 1; c.fillStyle = '#dfeaff'; c.textBaseline = 'middle'; c.fillText((f.main ? f.main + '　00:0' : '月之記憶　04:00:0') + Math.min(f.main ? 9 : 5, Math.floor(t * 1.2)), 106, 252); motes(c, W, t, 'dust', '#bcd4ff', 30);
    } else if (s.k === 'you') {
      c.fillStyle = '#020008'; c.fillRect(0, 0, W, VH); const z = 1 + t * .12; halo(c, W / 2, 820, 700 * z, '#7d4bffcc', .5); lines(c, W / 2, 820, W, VH, t, '#b79bff', 50, .3, .5); speech(c, W, '你', t - .5, { y: 860, size: 520 * z, fill: '#fff' }); floor(c, W, f.tone);
    } else if (s.k === 'duo') { // slanted two-panel page, the speaker gets the bigger half
      const T2 = TONES[(f.tone + 3) % 6], up = s.side === 0, sp = mix(870, up ? 1010 : 640, back(t / .34)), sl = 92, A = up ? s.who : s.other, B = up ? s.other : s.who;
      for (const [who, top] of [[A, true], [B, false]]) { const on = top === up, tn = top ? T : T2; c.save(); c.beginPath(); if (top) { c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, sp - sl); c.lineTo(0, sp + sl); } else { c.moveTo(0, sp + sl); c.lineTo(W, sp - sl); c.lineTo(W, VH); c.lineTo(0, VH); } c.clip();
        const y0 = top ? 0 : sp - sl, h = top ? sp + sl : VH - y0, m = typeof who === 'string' ? mobTile(+who.slice(1)) : null; c.fillStyle = tn.dark; c.fillRect(0, y0, W, h); const g = c.createRadialGradient(W * .5, y0 + h * .4, 20, W * .5, y0 + h * .4, W); g.addColorStop(0, tn.mid); g.addColorStop(1, tn.dark); c.fillStyle = g; c.fillRect(0, y0, W, h);
        if (on) lines(c, W * .5, y0 + h * .45, W, h, t, tn.glow, 36, .3, .32); if (m) cover(c, m, 0, y0, W, h, 1.05 + t * .01); else { const w = Math.max(W * 1.18, Math.min(W * 1.24, 1340)) * (1 + (on ? t * .012 : 0)); heroBust(c, W, who, t, { w, x: W * (top ? .56 : .44) + (1 - out(t / .3)) * (top ? 260 : -260) * (s.fresh || on ? 1 : 0), y: top ? w * 1.2 + (on ? 0 : -60) : sp + w * 1.2, glow: tn.glow }); }
        if (!on) { c.fillStyle = '#06021699'; c.fillRect(0, y0, W, h); } c.restore(); }
      c.save(); c.lineWidth = 16; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(-20, sp + sl); c.lineTo(W + 20, sp - sl); c.stroke(); c.restore(); floor(c, W, f.tone); motes(c, W, t, T.p, T.glow, 26);
    } else if (typeof s.who === 'number') {
      const v = s.v ?? i % 3, id = s.who, e = out(t / .34);
      backdrop(c, W, t, f.tone, i, v !== 1);
      if (v === 1) { halo(c, W / 2, 900, 900, T.glow + '88', .35); const h = Math.min(1780, W * 1.72); heroFull(c, W, id, t, { x: W / 2 + d * W * .04 * (1 - t * .1) + d * (1 - e) * 500, y: 260 + h, h: h * (1.02 + t * .008), glow: T.glow }); }
      else { const w = Math.max(W * 1.16, Math.min(W * (v ? 1.3 : 1.16), 1420)) * (1 + t * .016), x = W / 2 + d * W * (v ? .1 : .04) + d * (1 - e) * 620; if (v === 2 || s.big) lines(c, W / 2, 760, W, VH, t, T.glow, 48, .32, .42);
        c.save(); c.globalAlpha = .1; c.font = '900 ' + W * .5 + 'px ' + FONT; c.fillStyle = T.glow; c.textAlign = 'center'; c.textBaseline = 'middle'; const nm = [...(window.CDScript.names[id] || '')]; nm.slice(-2).forEach((q, j) => c.fillText(q, W * (d > 0 ? .24 : .76) - d * t * 9, 430 + j * W * .5)); c.restore();
        if (e < 1) { c.save(); c.globalAlpha = .3 * (1 - e); heroBust(c, W, id, t, { w, x: x + d * 190, y: w * 1.25 + 70, glow: T.glow }); c.restore(); } heroBust(c, W, id, t, { w, x, y: w * 1.25 + (v ? 110 : 70), glow: T.glow }); }
      floor(c, W, f.tone); motes(c, W, t, T.p, T.glow);
    } else { // narration over the scene
      backdrop(c, W, t, f.tone, i, false); halo(c, W / 2, 500, 700, T.glow + '99', .3 + .1 * Math.sin(t * 2)); motes(c, W, t, T.p, T.glow, 60); floor(c, W, f.tone);
    }
    c.restore();
    if (s.text && s.k !== 'title' && s.k !== 'note') { const nar = s.who == null, y = s.who == null && !s.k ? 1180 : 1700, top = speech(c, W, s.text, t - .22, { y, fill: nar ? '#fff0c4' : '#fff' }), nm = nameOf(s); if (nm) slab(c, W, nm, t - .08, top - 62, T.glow); }
  }
  function render(c, w, h, f, time) {
    const W = VH * w / h, k = h / VH; c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high';
    let i = 0; while (i < f.shots.length - 1 && time >= f.shots[i + 1].at) i++; const s = f.shots[i], t = Math.max(0, time - s.at);
    shot(c, W, f, s, t, i);
    if (i && t < .3) { // slash cut: the last picture is torn away along a diagonal
      const p = f.shots[i - 1], q = out(t / .3), x = mix(-.45, 1.45, q) * W; c.save(); c.beginPath(); c.moveTo(x + 260, 0); c.lineTo(W * 2, 0); c.lineTo(W * 2, VH); c.lineTo(x - 260, VH); c.clip(); shot(c, W, f, p, p.d, i - 1); c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = TONES[f.tone].glow; c.lineWidth = 60 * (1 - q) + 6; c.beginPath(); c.moveTo(x + 260, 0); c.lineTo(x - 260, VH); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 14; c.stroke(); c.restore(); }
    if (s.big && t < .22) { c.fillStyle = 'rgba(255,255,255,' + (.75 * (1 - t / .22)) + ')'; c.fillRect(0, 0, W, VH); }
    if (time < .4) { c.fillStyle = 'rgba(3,0,10,' + (1 - time / .4) + ')'; c.fillRect(0, 0, W, VH); }
    c.restore();
  }

  // ---- films ----
  const SIL = { 4: 57, 14: 'moon', 19: 13 };
  function shots(ls, o = {}) {
    const a = []; let at = o.at || 0; const add = (s, d) => { s.at = at; s.d = d; at += d; a.push(s); };
    if (o.title) add({ k: 'title', text: o.title, sub: o.sub }, 1.9);
    if (o.rows) add({ k: 'note', rows: o.rows }, 1.6 + o.rows.length * 1.1 + o.rows.reduce((n, q) => n + q[1].length, 0) * .09);
    ls.forEach(([who, text, name, tag], i) => {
      const s = { who, text, name, card: tag === 'card' }, talk = (l) => l && l[0] != null && l[3] !== 'card', prev = ls[i - 1], next = ls[i + 1];
      if (typeof who === 'string') s.k = 'mob'; else if (who == null && (tag || /段記憶|播出/.test(text))) { s.k = 'memory'; s.sil = tag || SIL[o.stage]; s.walk = o.stage === 19; } else if (who == null && /看向你。$/.test(text)) s.k = 'you';
      const other = [prev, next].find((l) => talk(l) && l[0] !== who); // a conversation becomes a two-panel page
      if (s.card) s.v = 1; else if (typeof who === 'number' && other && ls.length > 1) { s.k = 'duo'; s.other = other[0]; const ids = [who, other[0]]; s.side = o.pair ? (o.pair.a.includes(who) ? 0 : 1) : ids.indexOf(ls.find((l) => talk(l) && ids.includes(l[0]))[0]); }
      s.big = i === ls.length - 1 || /！$/.test(text); add(s, Math.max(2.8, textTime(text) + 1.5 + [...text].length * .075));
    });
    if (o.found) add({ k: 'note', rows: [['查到了', o.found]], dots: o.dots }, 3.2 + o.found.length * .09);
    return { shots: a, dur: at };
  }
  // Music follows the scene. Two letters per stage: before / after the fight.
  const MOOD = { F: 'funny', S: 'suspense', C: 'scary', D: 'sad', T: 'tense', W: 'wonder' };
  const SCORE = 'FW SC FF FS FW  SW CD FF CW TD  FS TD FS SD TC  SS FD WD CT FD  FS TC FS CD TC'.split(/\s+/);
  const HERO_SCORE = { 93: 'CDD', 13: 'WSC', 97: 'WSD', 95: 'SCC', 66: 'SCD', 96: 'SDD', 55: 'TDD', 24: 'WSD', 87: 'WDD', 1: 'FSD', 69: 'WCD', 98: 'WCC', 35: 'SCC', 88: 'SCC' };
  const score = (f, code) => { f.shots.forEach((s) => { s.mood = MOOD[code]; }); return f; };
  // ---- main story: the five Mooncores (story.js). Long lines are cut into sentences, quotes stay whole.
  const cut = (s) => { const a = []; let l = '', q = 0; for (const ch of s) { l += ch; if (ch === '「') q++; if (ch === '」') q--; if (!q && (/[。！？…]/.test(ch) || (ch === '」' && /[。！？]」$/.test(l)))) { a.push(l); l = ''; } } if (l) a.push(l); return a.reduce((o, x) => { if (o.length && (o.at(-1) + x).length <= 24) o[o.length - 1] += x; else o.push(x); return o; }, []); };
  const NUM = ['一', '二', '三', '四', '五', '六'];
  function mainFilm(n, part) {
    const D = window.DuelStories[n], ls = [], ch = Math.floor(n / 5), boss = n % 5 === 4, end = part === 'after', mem = part === 'memory';
    for (const l of D[part]) { const who = l.who.zh, nar = who === '旁白'; for (const x of cut(l.text.zh)) ls.push(l.pic && !mem ? [l.pic === 'm' ? 'm' + n : l.pic, x, nar ? null : who] : mem ? [null, x, who === '你' ? '你' : null, 'traveler'] : [/王$|巨像|女王|古龍/.test(who) ? 'm' + n : null, x, nar ? null : who]); }
    if (part === 'before') { const i = ls.findLastIndex((l) => !l[2]); if (i >= 0) ls[i][0] = 'm' + n; } // the last thing told before a fight is who you are fighting
    const f = { tone: mem ? 5 : ch === 5 ? 6 + n % 5 : ch, main: '月之記憶', ...shots(ls, { title: end ? null : mem ? '月之記憶' : D.title.zh, sub: mem ? D.warning.zh : '第' + NUM[ch] + '章　' + (n % 5 + 1) + '／5', rows: part === 'before' ? [['這關要查', D.hook.zh]] : null, found: end && boss ? D.found.zh : null, dots: end && boss && ch < 5 ? ch + 1 : null }) };
    return score(f, mem ? 'D' : end ? (boss ? 'W' : 'S') : boss ? 'C' : n % 2 ? 'T' : 'S');
  }
  const mainOpening = (en) => { const f = { tone: 5, main: en ? 'MOON MEMORY' : '月之記憶', ...shots(window.MoonOpening.map(([z, e, who, tag]) => [who || null, en ? e : z, null, tag]), { title: en ? 'The Lost Ten Seconds' : '消失的十秒', sub: en ? 'MOONLIGHT' : '月光英雄錄' }) }; f.shots.forEach((s, i) => { s.mood = i < 2 ? 'wonder' : i < 6 ? 'suspense' : 'scary'; }); return f; };
  const stageFilm = (n, part) => score(stageShots(n, part), SCORE[n][part === 'after' ? 1 : 0]);
  const stageShots = (n, part) => { const D = window.CDScript, s = D.stages[n], end = part === 'after', sub = '第 ' + (Math.floor(n / 5) + 1) + ' 片月亮　' + (n % 5 + 1) + '／5';
    const rows = [['目前知道', n ? D.stages[n - 1].c : '婚禮那晚，月亮碎了，新郎不見了。'], ['這關要查', s.g]];
    return { tone: Math.floor(n / 5), ...shots(s[end ? 'a' : 'b'], { stage: n, title: end ? null : s.t, sub, rows: end ? null : rows, found: end ? s.c : null, dots: end ? Math.floor((n + 1) / 5) : null }) }; };
  const openingFilm = () => { const f = { tone: 5, ...shots(window.CDScript.opening, { title: '新郎不見了', sub: '先花一分鐘，看懂這個故事' }) }; // calm wedding, then the moon breaks, then the delivery man turns up
    f.shots.forEach((s, i) => { s.mood = i < 6 ? 'wonder' : i < 10 ? 'scary' : i < 12 ? 'funny' : 'tense'; }); return f; };
  const heroFilm = (id, k) => { const l = window.CDScript.heroes[id], r = shots([[id, l[k]]], { title: ['他的說法', '露出破綻', '說出實話'][k], sub: window.CDScript.names[id] }); return score({ tone: 5, ...r }, (HERO_SCORE[id] || 'FSD')[k]); };
  const duelFilm = (d) => score({ tone: 5, ...shots(d.l, { pair: d }) }, 'T');
  return { VH, TONES, load, img, needs, render, shot, shots, openingFilm, stageFilm, mainFilm, mainOpening, heroFilm, duelFilm, speech, slab, moon, halo, lines, motes, backdrop, cover, heroFull, heroBust, puppet, shape, floor, soft, mobTile, out, back, io, cl, mix, rnd, bake, cv, fullSrc, bustSrc, FONT, SANS };
})();
