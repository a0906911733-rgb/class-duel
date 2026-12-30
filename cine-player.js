'use strict';
/* 影片播放器：把 cine.js 的畫面放進遊戲（關卡前後、遺物對決、角色故事），開場則播 mp4。點一下跳到下一句，右上角可以整段跳過。 */
window.CinePlayer = (() => {
  const en = () => !!window.I18n?.isEn?.(), L = (z, e) => (en() ? e : z);
  const cfg = () => window.V3Settings?.get?.() || {}, seen = (k) => { try { return localStorage.getItem('cd-film-' + k) === '1'; } catch { return false; } }, mark = (k) => { try { localStorage.setItem('cd-film-' + k, '1'); } catch { /* private mode */ } };
  const S = window.CDScript; S.titles = Object.fromEntries((window.V3_HEROES_DATA || []).map((h) => [h.id, h.nameZh.split('・')[0]]));
  // The wedding tale (CDScript) is a side story; stages, map and journal use the Mooncore story in story.js.

  // ---- sound ----
  let ac = null, gain = null, loop = null; const buf = {};
  async function sound(name) { if (!ac) return null; return (buf[name] ||= fetch('sfx/' + name + '.m4a').then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).catch(() => null)); }
  const volume = () => { const c = cfg(); return c.muted ? 0 : (c.master ?? 80) / 100; };
  function wake() { try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); gain = ac.createGain(); gain.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); gain.gain.value = volume(); } catch { ac = null; } }
  async function hit(name, v = 1) { const b = await sound(name); if (!b || !ac || ac.state !== 'running' || !el) return; const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = b; g.gain.value = v * (cfg().ui ?? 70) / 100; n.connect(g); g.connect(gain); n.start(); }
  // One loop per mood, each stored with two spare seconds so it can repeat without a gap.
  const LEN = { suspense: 32, funny: 30.72, scary: 36, sad: 28.8, tense: 27.82608, wonder: 33.6 }, LOUD = { suspense: .95, funny: 1.15, scary: 1.05, sad: .75, tense: .88, wonder: 1 };
  let mood = '';
  async function music(want) {
    if (!want || want === mood) return; mood = want; const me = el, b = await sound(want); if (!b || !ac || el !== me || !me || mood !== want) return;
    fade(.35); const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = b; n.loop = true; n.loopStart = .5; n.loopEnd = .5 + LEN[want]; g.gain.value = 0; g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime((cfg().bgm ?? 60) / 100 * .8 * LOUD[want], ac.currentTime + .7);
    n.connect(g); g.connect(gain); n.start(); loop = { n, g };
  }
  function fade(t) { if (!loop) return; const { n, g } = loop; loop = null; try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, t); n.stop(ac.currentTime + t * 5); } catch { /* already stopped */ } }
  function hush() { mood = ''; fade(.12); }

  function cue(s) {
    const soft = s.mood === 'funny' || s.mood === 'sad' || s.mood === 'wonder'; // no horror stings over a joke or a goodbye
    if (s.k === 'title') { hit('boom', soft ? .3 : .6); if (!soft) hit('bell', .5); } else if (s.k === 'note') hit('boom', .3); else if (s.k === 'mob') { hit('growl', .55); } else if (s.k === 'memory') hit('shimmer', 1); else if (s.k === 'you') hit('sting', 1); else if (s.big && !soft) hit('sting', .55); else if (s.big && s.mood === 'wonder') hit('shimmer', .5); else hit('whoosh', .2); }

  let el = null, raf = 0, quality = 1;
  function shell(html) {
    const d = document.createElement('dialog'); d.id = 'cineDlg'; d.setAttribute('aria-label', L('劇情影片', 'Story film')); d.innerHTML = html + '<button type="button" class="cineSkip">' + L('跳過', 'Skip') + ' ▸▸</button>'; document.body.append(d); document.body.classList.add('readingStory'); d.showModal(); return d;
  }
  function close(d) { cancelAnimationFrame(raf); hush(); document.body.classList.remove('readingStory'); if (d.open) d.close(); d.remove(); if (el === d) el = null; }

  async function play(film, done) {
    if (el) return void el.addEventListener('close', () => play(film, done)); // one at a time: wait for the film on screen
    wake();
    const d = el = shell('<canvas></canvas><div class="cineDots" aria-hidden="true">' + film.shots.map(() => '<i><b></b></i>').join('') + '</div><div class="cineLive" aria-live="polite"></div>');
    let over = false, time = 0, last = 0, at = -1, q = Math.max(.4, quality), slow = 0; const cv = d.querySelector('canvas'), c = cv.getContext('2d', { alpha: false }), dots = [...d.querySelectorAll('.cineDots b')], live = d.querySelector('.cineLive');
    const end = () => { if (over) return; over = true; removeEventListener('resize', size); close(d); done?.(); };
    const size = () => { const w = d.clientWidth || innerWidth, h = d.clientHeight || innerHeight, k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1500000 / (w * h))) * q; cv.width = Math.round(w * k); cv.height = Math.round(h * k); };
    const next = () => { const s = film.shots[at]; if (!s) return; const full = s.at + Math.min(s.d - .4, [...(s.text || '')].length * .045 + .5); if (time < full) time = full; else if (at === film.shots.length - 1) end(); else time = film.shots[at + 1].at; };
    d.addEventListener('cancel', (e) => { e.preventDefault(); end(); });
    d.addEventListener('click', (e) => { e.stopPropagation(); wake(); if (e.target.closest('.cineSkip')) end(); else next(); });
    d.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('.cineSkip')) { e.preventDefault(); next(); } });
    size(); addEventListener('resize', size); music(film.shots[0]?.mood || 'suspense');
    await Promise.race([Promise.all(Cine.needs(film).map(Cine.load)), new Promise((r) => setTimeout(r, 6000))]); if (over) return;
    const w = document.createElement('canvas'); w.width = 54; w.height = 96; const wc = w.getContext('2d'); for (const s of film.shots) Cine.render(wc, 54, 96, film, s.at + .5); // warm the caches so the first cut does not stutter
    const still = cfg().reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (now) => { if (over) return; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; time += dt; slow = slow * .9 + dt * .1; if (slow > .042 && q > .45 && at >= 0) { q *= .78; quality = q; slow = 0; size(); } // slow phone: fewer pixels, same motion
      let i = 0; while (i < film.shots.length - 1 && time >= film.shots[i + 1].at) i++; if (i !== at) { at = i; const s = film.shots[i]; live.textContent = s.rows ? s.rows.map((r) => r.join('：')).join(' ') : (s.name || (typeof s.who === 'number' ? S.titles[s.who] : '') || '') + ' ' + (s.text || ''); cue(s); music(s.mood); }
      const s = film.shots[at]; dots.forEach((b, j) => { b.style.transform = 'scaleX(' + (j < at ? 1 : j > at ? 0 : Math.min(1, (time - s.at) / s.d)) + ')'; });
      Cine.render(c, cv.width, cv.height, film, still ? s.at + s.d - .01 : time); if (time > film.dur + .5) return end(); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  let openingOn = false;
  const opening = (done) => {
    if (openingOn && el) return void el.addEventListener('close', () => done?.()); // asked twice: play it once
    openingOn = true; return play(Cine.mainOpening(en()), () => { openingOn = false; done?.(); });
  };

  // ---- table rivals ----
  function duel(a, b) {
    const i = S.duels.findIndex((d) => (d.a.includes(a) && d.b.includes(b)) || (d.a.includes(b) && d.b.includes(a))); return i < 0 || seen('duel' + i) ? null : i;
  }
  const playDuel = (i, done) => { mark('duel' + i); play(Cine.duelFilm(S.duels[i]), done); };

  // ---- hero stories ----
  const NEED = [10, 20, 30];
  function heroHtml(id, lv, owned) {
    const st = S.heroes[id]; if (!st) return '';
    return '<section class="cineHero"><h3>' + L('角色故事', 'Character story') + (S.names[id] ? '：' + S.names[id] : '') + '</h3><div class="cineCards">' + [0, 1, 2].map((k) => { const plot = k === 2 && st[3], ok = owned && lv >= NEED[k] && !plot; return '<button type="button" data-film="h' + id + '-' + k + '"' + (ok ? '' : ' disabled') + ' style="--i:url(bust-' + id + '.webp)"><b>' + [L('他的說法', 'The claim'), L('露出破綻', 'The crack'), L('說出實話', 'The truth')][k] + '</b><small>' + (ok ? '▶ ' + L('播放', 'Play') : plot ? L('主線第 50 章後', 'After chapter 50') : 'Lv.' + NEED[k]) + '</small></button>'; }).join('') + '</div></section>';
  }

  // ---- film library ----
  const row = (kind, i, name, open, won) => '<div class="cineRow' + (open ? '' : ' off') + '"><span><small>' + (Math.floor(i / 5) + 1) + '-' + (i % 5 + 1) + '</small><b>' + name + '</b></span><button type="button" data-film="' + kind + i + '-before"' + (open ? '' : ' disabled') + '>' + L('開打前', 'Before') + '</button><button type="button" data-film="' + kind + i + '-after"' + (won ? '' : ' disabled') + '>' + L('打贏後', 'After') + '</button>' + (kind === 'm' && i % 5 === 4 ? '<button type="button" data-film="m' + i + '-memory"' + (won ? '' : ' disabled') + ' aria-label="' + L('月之記憶', 'Moon Memory') + '">☾</button>' : '') + '</div>';
  let lib = null;
  function library() {
    const j = window.ClassDuelV3?.me?.()?.journey || window.S?.me?.journey || { open: 0, score: {} }, area = (n) => (window.I18n ? I18n.areaName(n, Duel.stages[n * 5].area) : Duel.stages[n * 5].area);
    if (!lib) { lib = document.createElement('dialog'); lib.id = 'cineLib'; lib.className = 'v3Dlg'; lib.addEventListener('click', (e) => { if (e.target === lib || e.target.closest('[data-x]')) lib.close(); if (e.target.closest('[data-notes]')) { lib.close(); handle('journal'); } }); document.body.append(lib); }
    lib.innerHTML = '<div class="v3Panel v3Wide"><div class="v3PanelHead"><h2>' + L('劇情影片', 'Story films') + '</h2><button type="button" class="v3Close" data-x aria-label="' + L('關閉', 'Close') + '">✕</button></div><div class="v3PanelBody">' +
      '<button type="button" class="cineBig" data-film="opening"><b>' + L('先看這個：故事的開頭', 'Start here: how it began') + '</b><small>▶ ' + L('消失的十秒', 'The Lost Ten Seconds') + '</small></button>' +
      '<button type="button" class="v3Gold cineNotes" data-notes>☾ ' + L('調查筆記 · 月之記憶', 'Journal · Moon Memories') + '</button>' +
      [0, 1, 2, 3, 4, 5].map((n) => '<h3>' + L('第 ' + (n + 1) + ' 章　', 'Chapter ' + (n + 1) + ' · ') + area(n) + '</h3><div class="cineRows">' + [0, 1, 2, 3, 4].map((k) => { const i = n * 5 + k, open = i <= j.open, won = !!j.score[i]; return row('m', i, open ? DuelStoryText.loc(DuelStories[i].title) : '？？？', open, won); }).join('') + '</div>').join('') +
      '<details class="caseBox"><summary>' + L('支線：第十三桌', 'Side story: Table Thirteen') + '</summary>' + (j.score[4] ?
        '<p>' + L('月亮碎掉的前一晚，王城有一場婚宴。新郎不見了。第十三桌的客人，每個都有祕密。', 'The night before the moon broke there was a wedding. The groom vanished, and every guest at table thirteen has a secret.') + '</p><div class="cineRows"><div class="cineRow"><span><b>' + L('一分鐘看懂', 'In a minute') + '</b></span><button type="button" data-film="side">▶</button></div>' +
        S.stages.map((s, i) => { const open = i <= j.open, won = !!j.score[i]; return row('s', i, open ? s.t : '？？？', open, won); }).join('') + '</div>' +
        '<details class="caseBox"><summary>' + L('案情筆記', 'Case notes') + '</summary><ol>' + S.stages.map((s, i) => (j.score[i] ? '<li>' + s.c + '</li>' : '')).join('') + '</ol></details>'
        : '<p>' + L('通關第一章後開放。', 'Opens after Chapter 1.') + '</p>') + '</details>' +
      '<details class="caseBox"><summary>' + L('人物表：誰是誰', 'Who is who') + '</summary>' + S.cast.map((g) => '<h4>' + g[0] + '</h4>' + (g[1] ? '<p>' + g[1] + '</p>' : '') + '<div class="caseCast">' + g[2].map(([id, who]) => '<div><img src="bust-' + id + '.webp" alt="" loading="lazy"><b>' + (S.names[id] || '裂隙行者') + '</b><small>' + who + '</small></div>').join('') + '</div>').join('') + '</details>' +
      '<h3>' + L('對手恩怨', 'Rival feuds') + '</h3><div class="cineRows">' + S.duels.map((d, i) => { const ok = seen('duel' + i), nm = (l) => l.map((x) => S.names[x] || S.titles[x]).join(L('、', ', ')); return '<div class="cineRow' + (ok ? '' : ' off') + '"><span><b>' + (ok ? nm(d.a) + L(' 對 ', ' vs ') + nm(d.b) : L('在遺物對決遇到仇人就會解鎖', 'Meet this rival in a Relic Duel')) + '</b></span>' + (ok ? '<button type="button" data-film="d' + i + '">▶</button>' : '') + '</div>'; }).join('') + '</div></div></div>';
    if (!lib.open) lib.showModal();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-film]'); if (!b || b.disabled) return; e.preventDefault(); const k = b.dataset.film, m = k.match(/^([hsdm])(\d+)(?:-(\w+))?$/);
    if (k === 'opening') opening(); else if (k === 'side') play(Cine.openingFilm()); else if (m[1] === 'm') StoryPlayer.replay(+m[2], m[3]); else if (m[1] === 'h') play(Cine.heroFilm(+m[2], +m[3])); else if (m[1] === 's') play(Cine.stageFilm(+m[2], m[3])); else play(Cine.duelFilm(S.duels[+m[2]]));
  });
  return { play, opening, duel, playDuel, heroHtml, library, isOpen: () => !!el };
})();
// Preview link for the owner: ?film=6 plays every film of that chapter in order. Remove before launch (see TODO.md).
(() => {
  const ch = Number(new URLSearchParams(location.search).get('film')); if (!(ch >= 1 && ch <= 6)) return;
  const t = setInterval(() => {
    if (document.querySelector('#opening') || !window.DuelStories?.[ch * 5 - 1]) return; clearInterval(t);
    for (let n = ch * 5 - 5; n < ch * 5; n++) for (const k of n % 5 === 4 ? ['before', 'after', 'memory'] : ['before', 'after']) CinePlayer.play(Cine.mainFilm(n, k));
  }, 400);
})();
