'use strict';
/* Live heroes: breathing, hair, cloth and weapon energy, drawn from the still art plus a small motion mask.
   mask channels: R hair, G cloth, B energy. Heroes without a mask keep their still picture. */
(() => {
  // bust = where the 4:5 bust sits in the 1024x2048 art (x, y, width); spark = segment the motes rise from
  const LIVE = { 69: { bust: [320, 308, 582], spark: [70, 1880, 230, 1080], tint: [0.55, 0.85, 1] } };
  const VS = 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 u;uniform sampler2D art,mask;uniform float t;uniform vec3 crop,tint;uniform float asp;uniform vec4 spark;
  float h(float n){return fract(sin(n*91.7)*4375.85);}
  void main(){
    vec2 P=crop.xy+vec2(u.x,u.y*asp)*crop.z;
    vec3 w=texture2D(mask,P/vec2(1024.,2048.)).rgb;
    float gust=.75+.25*sin(t*.43)+.18*sin(t*1.07+1.);
    vec2 d=vec2(0.);
    d+=w.r*gust*vec2(18.*sin(t*1.5-P.x*.012+P.y*.005)-10.,25.*sin(t*1.25-P.x*.0125+.8)+5.*sin(t*2.3-P.x*.026));
    d+=w.g*gust*vec2(21.*sin(t*1.2-P.y*.009-P.x*.003)-10.,17.*sin(t*1.05-P.x*.012)+4.*sin(t*2.1-P.x*.022-P.y*.01));
    d+=w.b*vec2(6.*sin(t*2.6+P.y*.028)+3.*sin(t*4.1+P.y*.061),5.*sin(t*2.9+P.x*.05));
    float br=sin(t*1.7),up=1.-smoothstep(640.,1180.,P.y);
    d.y-=5.5*up*br;
    d.x+=4.5*(1.-smoothstep(430.,1010.,P.y))*sin(t*.85);
    d.x+=(P.x-500.)*.007*br*exp(-pow((P.y-700.)/130.,2.));
    vec2 q=((P-d)-crop.xy)/crop.z;q.y/=asp;
    vec4 c=(q.x<0.||q.x>1.||q.y<0.||q.y>1.)?vec4(0.):texture2D(art,q);
    float l=dot(c.rgb,vec3(.3,.5,.2)),e=smoothstep(.02,.5,w.b);
    float y=mod(P.y+t*430.,1500.)-750.;
    c.rgb+=e*l*tint*(.03+.05*sin(t*2.2)+.42*exp(-y*y/9000.))*c.a;
    float g=0.;
    for(int i=0;i<12;i++){
      float k=float(i),T=t*(.16+.1*h(k+3.))+h(k),n=floor(T),f=T-n;
      vec2 s=mix(spark.xy,spark.zw,h(k*7.+n))+vec2((h(k+n*3.)-.5)*150.+22.*sin(t*1.4+k),-f*330.);
      float r=5.+7.*h(k+9.);vec2 z=(P-s)/r;
      g+=exp(-dot(z,z))*sin(3.1416*f)*.95+exp(-dot(z,z)*.09)*sin(3.1416*f)*.16;
    }
    c.rgb=min(c.rgb+tint*g,1.);c.a=min(1.,max(c.a,c.a+g*.9));
    gl_FragColor=c;
  }`;
  const reduced = () => document.body?.classList.contains('v3-reduced-motion') || matchMedia('(prefers-reduced-motion:reduce)').matches;
  let gl, glc, loc, broken = false;
  const tex = new Map(), live = new Set();

  function init() {
    if (gl || broken) return !!gl;
    glc = document.createElement('canvas');
    gl = glc.getContext('webgl2', { premultipliedAlpha: true, antialias: false }); // webgl2: mipmaps for the 640x800 busts
    if (!gl) { broken = true; return false; }
    glc.addEventListener('webglcontextlost', (e) => { e.preventDefault(); broken = true; stopAll(); });
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { broken = true; gl = null; return false; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(prog, 'a')); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
    loc = {}; for (const n of ['art', 'mask', 't', 'crop', 'tint', 'asp', 'spark']) loc[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(loc.art, 0); gl.uniform1i(loc.mask, 1);
    return true;
  }
  function texture(src, premul) {
    let e = tex.get(src);
    if (e) return e;
    e = { t: null, img: new Image() }; tex.set(src, e);
    e.img.onload = () => {
      if (broken) return;
      e.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, e.t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, premul ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e.img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      e.w = e.img.naturalWidth; e.h = e.img.naturalHeight; e.img = null; scan(); wake();
    };
    e.img.onerror = () => { e.img = null; };
    e.img.src = src;
    return e;
  }
  const parse = (img) => /^(?:.*\/)?(?:(full)|(hd\/)?bust)-(\d+)(?:-\d)?\.webp/.exec(img.getAttribute('src') || '');

  function attach(img) {
    const m = parse(img), cfg = m && LIVE[m[3]];
    if (!cfg || !init()) return;
    const src = img.getAttribute('src'), art = texture(src, true), mask = texture('anim/m-' + m[3] + '.png?v=1', false);
    if (!art.t || !mask.t) return; // the still shows until both are ready
    const c = document.createElement('canvas');
    c.className = img.className + ' heroLive'; c.width = art.w; c.height = art.h;
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', img.alt || '');
    const st = img.getAttribute('style'); if (st) c.setAttribute('style', st);
    const o = { img, c, x: c.getContext('2d'), art, mask, cfg, src, crop: m[1] ? [0, 0, 1024] : cfg.bust };
    size(o); draw(o, performance.now());
    img.classList.add('heroStill'); img.after(c); img._live = o; live.add(o);
  }
  function size(o) {
    const r = (o.c.isConnected ? o.c : o.img).getBoundingClientRect(); if (!r.width) return;
    // The canvas keeps the picture's proportions, so object-fit places it exactly like the still.
    const k = Math.min(1, Math.max(r.width / o.art.w, r.height / o.art.h) * Math.min(devicePixelRatio || 1, 2.5) * 1.05);
    const w = Math.round(o.art.w * k / 8) * 8, h = Math.round(w * o.art.h / o.art.w);
    if (Math.abs(w - o.c.width) > 24) { o.c.width = w; o.c.height = h; }
  }
  function detach(o) { live.delete(o); o.c.remove(); o.img.classList.remove('heroStill'); o.img._live = null; }
  function stopAll() { [...live].forEach(detach); }
  function draw(o, now) {
    const { width: w, height: h } = o.c;
    if (glc.width !== w || glc.height !== h) { glc.width = w; glc.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.art.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.mask.t); gl.activeTexture(gl.TEXTURE0);
    gl.uniform1f(loc.t, now / 1000 % 3600); gl.uniform3fv(loc.crop, o.crop); gl.uniform3fv(loc.tint, o.cfg.tint);
    gl.uniform1f(loc.asp, o.art.h / o.art.w); gl.uniform4fv(loc.spark, o.cfg.spark);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    o.x.clearRect(0, 0, w, h); o.x.drawImage(glc, 0, 0);
  }
  function scan() {
    for (const o of live) if (!o.img.isConnected || !o.c.isConnected || o.img.getAttribute('src') !== o.src || reduced()) detach(o);
    if (broken || reduced()) return;
    document.querySelectorAll('img.v3HeroImg,img.combatHeroImg,.v3DetailPort img').forEach((i) => { if (!i._live) attach(i); });
    wake();
  }
  let raf = 0, last = 0, tick = 0;
  function loop(now) {
    raf = 0; if (!live.size || document.hidden) return;
    raf = requestAnimationFrame(loop);
    if (now - last < 30) return; last = now; tick++; // about 30 fps saves battery, and the motion is slow
    const cover = document.querySelector('dialog[open]');
    for (const o of live) {
      if (cover && !cover.contains(o.c)) continue; // paused behind a window
      if (tick % 30 === 0) size(o);
      draw(o, now);
    }
  }
  function wake() { if (!raf && live.size) raf = requestAnimationFrame(loop); }
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  new MutationObserver(scan).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.HeroLive = { LIVE, live, draw };
  scan();
})();
