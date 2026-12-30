'use strict';
/* Class Duel V3.0 — Phases 6-7: On-Demand Cinematic Video & Original Animated Storyboard Player, First-Time Flow & 11-Chapter Archive */
(function () {
  const V3 = window.ClassDuelV3;
  const CHAPTERS = window.V3_STORY_CHAPTERS || [];
  const BY_ID = new Map(CHAPTERS.map((c) => [c.id, c]));

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (k, v) => (window.V3I18n ? window.V3I18n.t(k, v) : k);
  const getLang = () => window.V3I18n?.getLang?.() || 'zh-Hant';
  const loc = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    const lg = getLang();
    return obj[lg] || obj['zh-Hant'] || obj.en || '';
  };

  function getMe() { return V3?.me?.() || window.S?.me || null; }
  function getSettings() {
    return window.V3Settings?.get?.() || { master: 80, bgm: 60, ui: 70, voice: 80, muted: false, bgMute: true, subtitles: true, subtitleSize: 'medium', storyQuality: 'auto', reducedMotion: false, fps: 60 };
  }

  // ---------- Procedural Web Audio BGM Pad (Autoplay-Policy Compliant) ----------
  let audioCtx = null;
  let audioGain = null;
  let oscNodes = [];
  let audioBlocked = false;

  function stopAudio() {
    for (const o of oscNodes) { try { o.stop(); o.disconnect(); } catch (_) {} }
    oscNodes = [];
    if (audioGain) { try { audioGain.disconnect(); } catch (_) {} audioGain = null; }
    if (audioCtx) { try { audioCtx.close(); } catch (_) {} audioCtx = null; }
    audioBlocked = false;
  }

  function syncAudioVolume() {
    if (!audioGain || !audioCtx) return;
    const cfg = getSettings();
    const silent = cfg.muted || (cfg.bgMute && document.hidden);
    const v = silent ? 0.0001 : Math.max(0.0001, (cfg.master / 100) * (cfg.bgm / 100) * 0.06);
    try { audioGain.gain.setTargetAtTime(v, audioCtx.currentTime, 0.08); } catch (_) {}
  }

  function startAudioPad(chapterOrder) {
    stopAudio();
    try {
      const cfg = getSettings();
      if (cfg.muted || cfg.master === 0 || cfg.bgm === 0) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      audioGain = audioCtx.createGain();
      audioGain.gain.value = 0.0001;
      audioGain.connect(audioCtx.destination);
      const roots = [130.8, 146.8, 164.8, 174.6, 196.0, 220.0];
      const base = roots[chapterOrder % roots.length];
      const chord = [base, base * 1.25, base * 1.5, base * 2];
      oscNodes = chord.map((f, i) => {
        const osc = audioCtx.createOscillator();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        const g = audioCtx.createGain();
        g.gain.value = i === 0 ? 0.45 : 0.18;
        osc.connect(g);
        g.connect(audioGain);
        osc.start();
        return osc;
      });
      if (audioCtx.state === 'suspended') {
        audioBlocked = true;
        audioCtx.resume().then(() => { audioBlocked = false; syncAudioVolume(); updateAudioHint(); }).catch(() => { updateAudioHint(); });
      } else {
        syncAudioVolume();
      }
    } catch (_) {
      audioBlocked = false;
    }
  }

  document.addEventListener('visibilitychange', () => syncAudioVolume());

  // ---------- Canvas Cinematic Storyboard Renderer ----------
  function drawSceneArt(ctx, w, h, shot, elapsedInShot, totalShotSec, reduced) {
    const prog = Math.min(1, Math.max(0, elapsedInShot / Math.max(1, totalShotSec)));
    const [cTop, cBot, cAcc] = shot.palette || ['#070d20', '#1c2b56', '#ffd46e'];

    // Ken Burns camera transform
    ctx.save();
    if (!reduced) {
      let scale = 1.04, tx = 0, ty = 0;
      if (shot.camera === 'zoom_in') scale = 1.0 + prog * 0.14;
      else if (shot.camera === 'zoom_out') scale = 1.14 - prog * 0.12;
      else if (shot.camera === 'pan_right') { scale = 1.12; tx = (0.5 - prog) * w * 0.08; }
      else if (shot.camera === 'pan_left') { scale = 1.12; tx = (prog - 0.5) * w * 0.08; }
      else if (shot.camera === 'tilt_up') { scale = 1.12; ty = (prog - 0.5) * h * 0.08; }
      else if (shot.camera === 'orbit_pulse') { scale = 1.06 + Math.sin(prog * Math.PI * 2) * 0.04; }
      ctx.translate(w / 2 + tx, h / 2 + ty);
      ctx.scale(scale, scale);
      ctx.translate(-w / 2, -h / 2);
    }

    // Static scenery uses CSS cover, independent of canvas pixel density.
    ctx.clearRect(-w, -h, 3*w, 3*h);
    const eclipse = shot.sceneType === 'moon_shatter' || shot.sceneType === 'final_destiny';
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, cTop);
    sky.addColorStop(1, cBot);
    ctx.globalAlpha = eclipse ? 0.06 : 0.42;
    ctx.fillStyle = sky;
    ctx.fillRect(-w, -h, 3*w, 3*h);
    ctx.globalAlpha = 1;

    // Stars
    ctx.fillStyle = '#fff9e6';
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197 + 31) % 1000) / 1000 * w;
      const sy = ((i * 313 + 71) % 620) / 1000 * h;
      const twinkle = 0.35 + 0.55 * Math.abs(Math.sin(elapsedInShot * 1.4 + i));
      ctx.globalAlpha = twinkle;
      ctx.fillRect(sx, sy, (i % 3) + 1, (i % 3) + 1);
    }
    ctx.globalAlpha = 1;

    // Scene-specific iconic silhouette & lighting
    const cx = w * 0.5, cy = h * 0.38;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(w, h) * 0.45);
    glow.addColorStop(0, cAcc + '66');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    if (shot.sceneType === 'chrono_rift') {
      // Rotating Clockwork Rings
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(elapsedInShot * 0.25);
      ctx.strokeStyle = cAcc; ctx.lineWidth = 2; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.arc(0, 0, Math.min(w, h) * 0.22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, Math.min(w, h) * 0.15, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * Math.min(w, h) * 0.15, Math.sin(a) * Math.min(w, h) * 0.15);
        ctx.lineTo(Math.cos(a) * Math.min(w, h) * 0.22, Math.sin(a) * Math.min(w, h) * 0.22);
        ctx.stroke();
      }
      ctx.restore();
    } else if (shot.sceneType === 'abyss_descent' || shot.sceneType === 'shadow_march') {
      // Swirling Void Rift
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-elapsedInShot * 0.35);
      for (let ring = 0; ring < 4; ring++) {
        ctx.strokeStyle = cAcc;
        ctx.globalAlpha = 0.65 - ring * 0.12;
        ctx.lineWidth = 3 - ring * 0.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.min(w, h) * (0.24 - ring * 0.04), Math.min(w, h) * (0.09 - ring * 0.015), ring * 0.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Floating atmospheric particles
    ctx.fillStyle = cAcc;
    for (let i = 0; i < 24; i++) {
      const px = ((i * 89 + elapsedInShot * (14 + (i % 5) * 6)) % (w + 40)) - 20;
      const py = h - ((i * 67 + elapsedInShot * (18 + (i % 4) * 7)) % (h + 40));
      ctx.globalAlpha = 0.35 + (i % 4) * 0.15;
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Cinematic letterbox vignette
    const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(3,5,14,0.72)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  // ---------- Cinema Player Overlay ----------
  let overlay = null;
  let rafId = 0;
  let stageObserver = null;
  let state = null;

  function updateAudioHint() {
    const btn = overlay?.querySelector('[data-v3saudio]');
    if (!btn) return;
    btn.hidden = !audioBlocked;
  }

  function closePlayer() {
    stageObserver?.disconnect();
    stageObserver = null;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    stopAudio();
    if (overlay) { overlay.remove(); overlay = null; }
    state = null;
    try { window.MoonGuideUpdate?.(); } catch (_) {}
  }

  async function markWatched(chapterId) {
    await V3.mutate((m) => {
      if (!m.story || typeof m.story !== 'object') m.story = { watched: {}, chapter: 0, prologueWatched: false };
      if (!m.story.watched || typeof m.story.watched !== 'object') m.story.watched = {};
      m.story.watched[chapterId] = Date.now();
      if (chapterId === 'prologue') m.story.prologueWatched = true;
      const ch = BY_ID.get(chapterId);
      if (ch && ch.order > (m.story.chapter || 0)) m.story.chapter = ch.order;
    });
  }

  function startQuest(stageId, heroId, tutorial = false) {
    const start = () => act('start', { mode: 'quest', quest: stageId, cl: heroId });
    if (!window.StoryPlayer) return start();
    StoryPlayer.before(stageId, start);
    const label = document.querySelector('#episode .storyTop span');
    if (tutorial && label) label.prepend('2/7 · ');
  }

  function canLaunch(chapter) {
    return chapter.stageId <= (Number(getMe()?.journey?.open) || 0);
  }

  function launchLinkedBattle(chapter) {
    closePlayer();
    const m = getMe();
    const heroId = window.V3Home?.mainHero?.() ?? (m?.owned?.[0] ?? 0);
    if (typeof act === 'function') {
      if (canLaunch(chapter)) {
        startQuest(chapter.stageId, heroId);
      } else {
        handle('stages');
      }
    }
  }

  /** First-time onboarding Hero Intro card shown right after Prologue */
  function showHeroIntroModal() {
    const m = getMe();
    const starterId = (m?.owned && m.owned.length) ? m.owned[0] : 0;
    const hero = window.V3Heroes?.getById?.(starterId);
    const dlg = document.createElement('dialog');
    dlg.id = 'v3HeroIntroDlg';
    dlg.className = 'v3Dlg';
    const port = window.V3Heroes ? window.V3Heroes.portraitHtml(starterId, 'v3IntroPort') : '';
    const lg = getLang();
    const nm = hero ? (window.V3Heroes ? window.V3Heroes.heroDisplayName(starterId) : (lg === 'en' ? hero.nameEn : hero.nameZh)) : 'Vanguard Fighter';
    const quote = (lg === 'zh-Hant' || lg === 'zh-Hans')
      ? (window.CDScript?.heroes?.[starterId]?.[0] || hero?.lines?.intro || '')
      : (lg === 'ja'
          ? ('私は' + nm + '。砕かれた月の下で、共に戦おう！')
          : lg === 'ko'
          ? ('나는 ' + nm + '. 부서진 달 아래서 함께 싸우겠다!')
          : ('"I am ' + nm + ' — sworn to stand beside you beneath the fractured moon!"'));
    dlg.innerHTML =
      '<div class="v3Panel">' +
        '<div class="v3PanelHead"><h2>⚔️ ' + esc(t('storyHeroIntroTitle')) + '</h2><button type="button" class="v3Close" data-v3ix>✕</button></div>' +
        '<div class="v3PanelBody v3IntroBody">' +
          '<div class="v3IntroArt">' + port + '</div>' +
          '<h3>' + esc(nm + (lg.startsWith('zh') && window.CDScript?.names?.[starterId] ? '・' + window.CDScript.names[starterId] : '')) + '</h3>' +
          '<p class="v3Quote">' + esc(quote) + '</p>' +
          '<div class="v3BtnCol">' +
            '<button type="button" class="v3Gold" data-v3iact="tut">1/7 · ' + esc(t('storyStartTutBattle')) + '</button>' +
            '<button type="button" class="v3Btn" data-v3iact="summon">✨ ' + esc(t('storyGoFirstSummon')) + '</button>' +
            '<button type="button" class="v3Btn" data-v3iact="home">🏠 ' + esc(t('storyGoHome')) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.append(dlg);
    dlg.showModal();
    const finish = () => { dlg.close(); dlg.remove(); };
    dlg.querySelector('[data-v3ix]')?.addEventListener('click', finish);
    dlg.querySelector('[data-v3iact="home"]')?.addEventListener('click', finish);
    dlg.querySelector('[data-v3iact="summon"]')?.addEventListener('click', () => {
      finish();
      const curMe = getMe();
      if (!curMe?.starter && typeof act === 'function') {
        act('first');
      } else if (window.V3Gacha) {
        window.V3Gacha.open('newbie');
      }
    });
    dlg.querySelector('[data-v3iact="tut"]')?.addEventListener('click', async () => {
      finish();
      if (typeof act === 'function') startQuest(0, starterId, true);
    });
  }

  function play(chapterId, opts = {}) {
    if (window.CinePlayer) {
      try { window.MoonGuideUpdate?.(); } catch (_) {}
      CinePlayer.opening(async () => { await markWatched('prologue'); try { window.MoonGuideUpdate?.(); } catch (_) {} if (opts.isOnboarding) showHeroIntroModal(); opts.onComplete?.({ skipped: false }); });
      return;
    }
    const ch = BY_ID.get(chapterId) || CHAPTERS[0];
    if (!ch) return;
    closePlayer();

    const cfg = getSettings();
    const isOnboarding = !!opts.isOnboarding;
    const onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : null;

    // On-demand <video> check: only attach if real MP4/WebM URL is present for quality
    const q = cfg.storyQuality || 'auto';
    const hasRealVideo = q !== 'storyboard' && Boolean(ch.videoSources?.mp4_720p || ch.videoSources?.webm_720p || ch.videoSources?.mp4_480p);

    try { window.MoonGuideUpdate?.(); } catch (_) {}
    const ov = document.createElement('div');
    ov.id = 'v3StoryOverlay';
    ov.className = 'v3StoryOverlay';
    ov.dataset.subsize = cfg.subtitleSize || 'medium';

    const langOpts = (window.V3I18n?.LANGS || []).map((l) =>
      '<option value="' + l.id + '"' + (l.id === getLang() ? ' selected' : '') + '>' + esc(l.label) + '</option>'
    ).join('');

    ov.innerHTML =
      '<div class="v3StoryTop">' +
        '<div class="v3StoryTitleBox">' +
          '<b data-v3stitle>' + esc(loc(ch.title)) + '</b>' +
          '<small data-v3ssub>' + esc(loc(ch.subtitle)) + '</small>' +
        '</div>' +
        '<div class="v3StoryTopRight">' +
          '' +
          '<button type="button" class="v3MiniBtn" data-v3saudio hidden>🔊 ' + esc(t('storyTapAudio')) + '</button>' +
          '<button type="button" class="v3MiniBtn gameSkip" data-v3sskip>' + esc(t('storySkip')) + ' ⏭</button>' +
        '</div>' +
      '</div>' +
      '<div class="v3StoryStage">' +
        (hasRealVideo
          ? '<video class="v3StoryVideo" playsinline preload="metadata" controlsList="nodownload"></video>'
          : '<canvas class="v3StoryCanvas"></canvas>') +
        '<div class="v3StoryPortrait" data-v3sport></div>' +
        '<div class="v3StorySubBox" data-v3ssubbox>' +
          '<div class="v3StorySpeaker" data-v3sspk></div>' +
          '<div class="v3StoryNar" data-v3snar></div>' +
          '<div class="v3StoryDial" data-v3sdial></div>' +
        '</div>' +
        '<div class="v3StoryEndCard" data-v3send hidden>' +
          '<h3 data-v3sendtitle>' + esc(loc(ch.title)) + '</h3>' +
          '<div class="v3StoryEndBtns">' +
            '<button type="button" class="v3Gold" data-v3sbattle>⚔️ ' + esc(t(canLaunch(ch) ? 'storyLaunchBattle' : 'storyOpenMap')) + '</button>' +
            '<button type="button" class="v3Btn" data-v3sreplay>↻ ' + esc(t('storyReplay')) + '</button>' +
            '<button type="button" class="v3Btn" data-v3sclose>' + esc(t('close')) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="v3StoryCtrl">' +
        '<div class="v3StoryProgWrap" data-v3sbar><div class="v3StoryProgFill" data-v3sfill></div></div>' +
        '<div class="v3StoryCtrlRow">' +
          '<button type="button" class="v3MiniBtn" data-v3sprev aria-label="Prev">⏮</button>' +
          '<button type="button" class="v3MiniBtn" data-v3spause>⏸ ' + esc(t('storyPause')) + '</button>' +
          '<button type="button" class="v3MiniBtn" data-v3snext aria-label="Next">⏭</button>' +
          '<span class="v3StoryTime" data-v3stime>0:00 / 0:00</span>' +
          '<button type="button" class="v3MiniBtn" data-v3ssubtog>' + esc(cfg.subtitles ? t('storySubOn') : t('storySubOff')) + '</button>' +
          '<select class="v3Sel v3StoryLang" data-v3slang aria-label="Language">' + langOpts + '</select>' +
          '<select class="v3Sel v3StoryQual" data-v3squal aria-label="Quality">' +
            '<option value="auto"' + (q === 'auto' ? ' selected' : '') + '>Auto</option>' +
            '<option value="720p"' + (q === '720p' ? ' selected' : '') + '>720p</option>' +
            '<option value="480p"' + (q === '480p' ? ' selected' : '') + '>480p</option>' +
            '<option value="storyboard"' + (q === 'storyboard' ? ' selected' : '') + '>Storyboard</option>' +
          '</select>' +
        '</div>' +
      '</div>';

    document.body.append(ov);
    overlay = ov;

    const cvs = ov.querySelector('.v3StoryCanvas');
    const ctx = cvs ? cvs.getContext('2d') : null;
    const portEl = ov.querySelector('[data-v3sport]');
    const subBox = ov.querySelector('[data-v3ssubbox]');
    const spkEl = ov.querySelector('[data-v3sspk]');
    const narEl = ov.querySelector('[data-v3snar]');
    const dialEl = ov.querySelector('[data-v3sdial]');
    const endCard = ov.querySelector('[data-v3send]');
    const fillEl = ov.querySelector('[data-v3sfill]');
    const timeEl = ov.querySelector('[data-v3stime]');
    const pauseBtn = ov.querySelector('[data-v3spause]');
    const subTogBtn = ov.querySelector('[data-v3ssubtog]');

    // Precompute shot start timestamps
    const offsets = [];
    let acc = 0;
    for (const s of ch.shots) { offsets.push(acc); acc += s.durationSec; }
    const totalSec = acc || ch.durationSec || 150;

    state = {
      ch,
      paused: false,
      ended: false,
      elapsed: 0,
      lastNow: performance.now(),
      curShotIdx: -1,
      subtitlesOn: cfg.subtitles !== false,
      isOnboarding,
    };

    function fmtTime(sec) {
      const s = Math.max(0, Math.floor(sec));
      return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }

    let stageWidth, stageHeight;
    function resize() {
      if (!cvs) return;
      const box = cvs.parentElement.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2400000 / Math.max(1, box.width * box.height)));
      cvs.width = Math.max(1, Math.round(box.width * density));
      cvs.height = Math.max(1, Math.round(box.height * density));
      ctx.setTransform(density, 0, 0, density, 0, 0);
      stageWidth = box.width;
      stageHeight = box.height;
    }
    resize();
    if (cvs && window.ResizeObserver) {
      stageObserver = new ResizeObserver(resize);
      stageObserver.observe(cvs.parentElement);
    }

    function applyShotText(idx) {
      const s = ch.shots[idx];
      if (!s) return;
      if (cvs) cvs.dataset.scene = s.sceneType;
      ov.querySelector('[data-v3stitle]').textContent = loc(ch.title);
      ov.querySelector('[data-v3ssub]').textContent = loc(ch.subtitle);
      const badge = ov.querySelector('[data-v3sbadge]');
      if (badge) badge.textContent = '🎬 ' + t('storyStoryboardBadge');
      spkEl.textContent = loc(s.speaker);
      narEl.textContent = loc(s.narration);
      dialEl.textContent = loc(s.dialogue);
      subBox.hidden = !state.subtitlesOn || state.ended;
      if (s.heroId !== null && s.heroId !== undefined && window.V3Heroes) {
        portEl.innerHTML = window.V3Heroes.portraitHtml(s.heroId, 'v3StoryHeroImg');
        portEl.hidden = false;
      } else {
        portEl.innerHTML = '';
        portEl.hidden = true;
      }
    }

    async function finishChapter(skipped) {
      state.ended = true;
      state.paused = true;
      subBox.hidden = true;
      await markWatched(ch.id);
      if (isOnboarding) {
        closePlayer();
        showHeroIntroModal();
        if (onComplete) onComplete({ skipped });
        return;
      }
      if (skipped) {
        closePlayer();
        if (onComplete) onComplete({ skipped: true });
        return;
      }
      endCard.hidden = false;
      if (onComplete) onComplete({ skipped: false });
    }

    // Bind controls
    ov.querySelector('[data-v3saudio]')?.addEventListener('click', () => {
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().then(() => { audioBlocked = false; syncAudioVolume(); updateAudioHint(); }).catch(() => {});
      } else {
        startAudioPad(ch.order);
      }
    });

    pauseBtn.addEventListener('click', () => {
      if (state.ended) return;
      state.paused = !state.paused;
      state.lastNow = performance.now();
      pauseBtn.textContent = state.paused ? ('▶ ' + t('storyPlay')) : ('⏸ ' + t('storyPause'));
    });

    ov.querySelector('[data-v3sprev]')?.addEventListener('click', () => {
      const target = Math.max(0, state.curShotIdx - 1);
      state.elapsed = offsets[target] || 0;
      state.ended = false; endCard.hidden = true;
      state.curShotIdx = -1;
    });

    ov.querySelector('[data-v3snext]')?.addEventListener('click', () => {
      const target = state.curShotIdx + 1;
      if (target >= ch.shots.length) { finishChapter(false); return; }
      state.elapsed = offsets[target] || 0;
      state.curShotIdx = -1;
    });

    ov.querySelector('[data-v3sbar]')?.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
      state.elapsed = ratio * totalSec;
      state.ended = false; endCard.hidden = true;
      state.curShotIdx = -1;
    });

    ov.querySelector('[data-v3sskip]')?.addEventListener('click', () => finishChapter(true));
    ov.querySelector('[data-v3sclose]')?.addEventListener('click', () => closePlayer());
    ov.querySelector('[data-v3sbattle]')?.addEventListener('click', () => launchLinkedBattle(ch));
    ov.querySelector('[data-v3sreplay]')?.addEventListener('click', () => {
      state.elapsed = 0; state.ended = false; state.paused = false; state.curShotIdx = -1;
      endCard.hidden = true;
      pauseBtn.textContent = '⏸ ' + t('storyPause');
      state.lastNow = performance.now();
    });

    subTogBtn.addEventListener('click', () => {
      state.subtitlesOn = !state.subtitlesOn;
      subBox.hidden = !state.subtitlesOn || state.ended;
      subTogBtn.textContent = state.subtitlesOn ? t('storySubOn') : t('storySubOff');
      try { window.V3Settings?.set?.('subtitles', state.subtitlesOn); } catch (_) {}
    });

    ov.querySelector('[data-v3slang]')?.addEventListener('change', (e) => {
      window.V3I18n?.setLang?.(e.target.value);
      pauseBtn.textContent = state.paused ? ('▶ ' + t('storyPlay')) : ('⏸ ' + t('storyPause'));
      subTogBtn.textContent = state.subtitlesOn ? t('storySubOn') : t('storySubOff');
      ov.querySelector('[data-v3sskip]').textContent = t('storySkip') + ' ⏭';
      ov.querySelector('[data-v3sbattle]').textContent = '⚔️ ' + t(canLaunch(ch) ? 'storyLaunchBattle' : 'storyOpenMap');
      ov.querySelector('[data-v3sreplay]').textContent = '↻ ' + t('storyReplay');
      ov.querySelector('[data-v3sclose]').textContent = t('close');
      applyShotText(Math.max(0, state.curShotIdx));
    });

    ov.querySelector('[data-v3squal]')?.addEventListener('change', (e) => {
      try { window.V3Settings?.set?.('storyQuality', e.target.value); } catch (_) {}
    });

    startAudioPad(ch.order);
    updateAudioHint();

    function tick(now) {
      if (!overlay || !state) return;
      const dt = Math.min(0.25, (now - state.lastNow) / 1000);
      state.lastNow = now;
      if (!state.paused && !state.ended) {
        state.elapsed += dt;
        if (state.elapsed >= totalSec) {
          state.elapsed = totalSec;
          finishChapter(false);
        }
      }

      // Find current shot
      let idx = 0;
      for (let i = 0; i < offsets.length; i++) {
        if (state.elapsed >= offsets[i]) idx = i;
      }
      if (idx !== state.curShotIdx) {
        state.curShotIdx = idx;
        applyShotText(idx);
      }

      const shot = ch.shots[idx];
      const shotElapsed = Math.max(0, state.elapsed - offsets[idx]);
      if (ctx && shot) {
        drawSceneArt(ctx, stageWidth, stageHeight, shot, shotElapsed, shot.durationSec, !!getSettings().reducedMotion);
      }

      fillEl.style.width = ((state.elapsed / totalSec) * 100).toFixed(2) + '%';
      timeEl.textContent = fmtTime(state.elapsed) + ' / ' + fmtTime(totalSec);

      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  // ---------- 11-Chapter Story Archive & Prompts Inspector ----------
  let archiveDlg = null;

  function ensureArchiveDlg() {
    if (archiveDlg) return archiveDlg;
    archiveDlg = document.createElement('dialog');
    archiveDlg.id = 'v3StoryArchiveDlg';
    archiveDlg.className = 'v3Dlg';
    archiveDlg.addEventListener('click', (e) => { if (e.target === archiveDlg) archiveDlg.close(); });
    document.body.append(archiveDlg);
    return archiveDlg;
  }

  function openPromptsInspector(chapterId) {
    const ch = BY_ID.get(chapterId);
    if (!ch) return;
    const dlg = ensureArchiveDlg();
    const shotsHtml = ch.shots.map((s, i) =>
      '<div class="v3PromptCard">' +
        '<b>Shot ' + (i + 1) + ' (' + s.durationSec + 's · ' + esc(s.camera) + ' · ' + esc(s.sceneType) + ')</b>' +
        '<p><b>' + esc(loc(s.speaker)) + ':</b> ' + esc(loc(s.dialogue)) + '</p>' +
        '<p class="v3Note">' + esc(loc(s.narration)) + '</p>' +
        '<code class="v3PromptCode">' + esc(s.aiVideoPrompt) + '</code>' +
      '</div>'
    ).join('');

    dlg.innerHTML =
      '<div class="v3Panel v3Wide">' +
        '<div class="v3PanelHead"><h2>🎬 ' + esc(loc(ch.title)) + '</h2><button type="button" class="v3Close" data-v3ax>✕</button></div>' +
        '<div class="v3PanelBody">' +
          '<div class="v3ActBar"><button type="button" class="v3Btn" data-v3aback>◀ ' + esc(t('back')) + '</button><span>🎵 ' + esc(ch.musicPlan.bgmMood) + ' (' + ch.musicPlan.bpm + ' BPM)</span></div>' +
          '<div class="v3GachaScroll">' + shotsHtml + '</div>' +
        '</div>' +
      '</div>';
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('[data-v3ax]')?.addEventListener('click', () => dlg.close());
    dlg.querySelector('[data-v3aback]')?.addEventListener('click', () => openArchive());
  }

  function openArchive() {
    if (window.CinePlayer) return CinePlayer.library();
    const dlg = ensureArchiveDlg();
    const m = getMe();
    const watched = m?.story?.watched || {};
    const rows = CHAPTERS.map((ch) => {
      const isWatched = !!watched[ch.id];
      return '<div class="v3Item v3StoryRow ' + (isWatched ? 'claimed' : '') + '">' +
        '<div class="v3ItemMain">' +
          '<b>' + esc(loc(ch.title)) + ' <span class="v3Tag ' + (isWatched ? '' : 'dim') + '">' + esc(isWatched ? t('storyWatched') : t('storyUnwatched')) + '</span></b>' +
          '<small>' + esc(loc(ch.subtitle)) + ' · ' + ch.durationSec + 's · ' + esc(loc(ch.battleLabel)) + '</small>' +
        '</div>' +
        '<div class="v3StoryRowBtns">' +
          '<button type="button" class="v3Gold v3MiniBtn" data-v3swatch="' + ch.id + '">▶ ' + esc(isWatched ? t('storyReplay') : t('storyWatch')) + '</button>' +
          '<button type="button" class="v3MiniBtn" data-v3sbatt="' + ch.id + '">⚔️ ' + esc(t(canLaunch(ch) ? 'storyLaunchBattle' : 'storyOpenMap')) + '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    dlg.innerHTML =
      '<div class="v3Panel v3Wide">' +
        '<div class="v3PanelHead"><h2>📖 ' + esc(t('storyArchiveTitle')) + '</h2><button type="button" class="v3Close" data-v3ax aria-label="' + esc(t('close')) + '">✕</button></div>' +
        '<div class="v3PanelBody">' +
          '<button type="button" class="v3Gold" data-cd-notes>☾ ' + (getLang().startsWith('zh') ? '調查筆記 · 月之記憶' : 'Journal · Moon Memories') + '</button>' +
          '<div class="v3List v3GachaScroll">' + rows + '</div>' +
          '<div class="v3ActBar" style="margin-top:10px">' +
            '<button type="button" class="v3Btn" data-v3amap>🗺️ ' + esc(t('storyOpenMap')) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    if (!dlg.open) dlg.showModal();

    dlg.querySelector('[data-v3ax]')?.addEventListener('click', () => dlg.close());
    dlg.querySelector('[data-cd-notes]').onclick = () => { dlg.close(); handle('journal'); };
    dlg.querySelector('[data-v3amap]')?.addEventListener('click', () => {
      dlg.close();
      if (typeof handle === 'function') handle('stages');
    });
    dlg.querySelectorAll('[data-v3swatch]').forEach((b) => b.addEventListener('click', () => {
      dlg.close();
      play(b.dataset.v3swatch, { isOnboarding: false });
    }));
    dlg.querySelectorAll('[data-v3sbatt]').forEach((b) => b.addEventListener('click', () => {
      const ch = BY_ID.get(b.dataset.v3sbatt);
      dlg.close();
      if (ch) launchLinkedBattle(ch);
    }));
    dlg.querySelectorAll('[data-v3sprompt]').forEach((b) => b.addEventListener('click', () => {
      openPromptsInspector(b.dataset.v3sprompt);
    }));
  }

  // ---------- First-Time Automatic Prologue Launch ----------
  let onboardingChecked = false, firstFight = false;

  function checkFirstTimeOpening() {
    if (firstFight) return true;
    if (onboardingChecked) return false;
    const m = getMe();
    if (!m) return false;
    const watched = Boolean(m.story?.prologueWatched);
    // Brand-new players fight first. The story film waits until they are back home.
    if (!watched && !m.story?.introAfter && !m.played && !m.guidedOnboardingV1Done && typeof act === 'function') {
      try { document.getElementById('opening')?.remove(); } catch (_) {}
      firstFight = true;
      V3.mutate((x) => { x.story = { watched: {}, chapter: 0, prologueWatched: false, ...(x.story || {}), introAfter: 1 }; }).then(() => act('start', { mode: 'quest', quest: 0, cl: m.owned?.[0] ?? 0 })).finally(() => { firstFight = false; });
      return true;
    }
    onboardingChecked = true;
    if (!watched) {
      // Dismiss legacy splash cleanly so brand-new players enter Prologue directly with zero menu clutter
      try { document.getElementById('opening')?.remove(); } catch (_) {}
      play('prologue', { isOnboarding: !m.story?.introAfter });
      return true;
    }
    return false;
  }

  window.V3StoryPlayer = {
    CHAPTERS,
    getById: (id) => BY_ID.get(id) || null,
    play,
    close: closePlayer,
    openArchive,
    openPromptsInspector,
    launchLinkedBattle,
    checkFirstTimeOpening,
    isOpen: () => !!overlay || !!window.CinePlayer?.isOpen(),
  };
})();
