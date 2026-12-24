'use strict';
/* Moonlight v3.0 — complete settings system. Every control is wired to a real engine behaviour. */
(function () {
  const KEY = 'cd-v3-settings';
  const V3 = window.ClassDuelV3, I = window.V3I18n;
  const t = (k, v) => I.t(k, v);
  const DEF = () => ({ ...V3.DEFAULT_SETTINGS });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function readStored() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return s; } catch (_) {}
    const me = V3.me();
    if (me && me.v3Settings && me.v3Settings._saved) return me.v3Settings;
    return null;
  }
  let S = { ...DEF(), ...(readStored() || {}) };
  let hadStored = !!readStored();
  if (!hadStored) {
    try {
      const a = JSON.parse(localStorage.getItem('cd-audio'));
      if (a && typeof a === 'object') { if (typeof a.sfxVol === 'number') { S.battle = S.ui = Math.round(a.sfxVol * 100); } if (typeof a.musicVol === 'number') S.bgm = Math.round(a.musicVol * 100); }
      if (JSON.parse(localStorage.getItem('cd-fx-still')) === true) S.shake = false;
    } catch (_) {}
  }

  const listeners = new Set();
  function persist() {
    S._saved = true;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {}
    const me = V3.me();
    if (me) { me.v3Settings = { ...S }; try { window.LocalEngine.v3Commit(); } catch (_) {} }
  }

  // ---------- FPS cap: throttle requestAnimationFrame callbacks ----------
  const rafOrig = window.requestAnimationFrame.bind(window);
  let lastFrame = 0;
  window.requestAnimationFrame = function (cb) {
    if (effectiveFps() >= 60) return rafOrig(cb);
    return rafOrig(function tick(ts) {
      const min = 1000 / 30 - 2;
      if (ts - lastFrame >= min) { lastFrame = ts; cb(ts); }
      else rafOrig(tick);
    });
  };
  function effectiveFps() { return S.powerSaver ? 30 : S.fps; }

  // ---------- battle speed: scale Web Animations + CSS animations ----------
  const animOrig = Element.prototype.animate;
  Element.prototype.animate = function (kf, opts) {
    const sp = Number(S.battleSpeed) || 1;
    if (sp !== 1 && this.closest && this.closest('#fx, .journey, .battle, #root')) {
      if (typeof opts === 'number') opts = opts / sp;
      else if (opts && typeof opts === 'object') { opts = { ...opts }; if (typeof opts.duration === 'number') opts.duration /= sp; if (typeof opts.delay === 'number') opts.delay /= sp; }
    }
    return animOrig.call(this, kf, opts);
  };

  function autoPresetLevel() {
    const mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
    const mobile = matchMedia('(pointer:coarse)').matches;
    if (mem <= 2 || cores <= 2) return 'low';
    if (mobile && (mem <= 4 || cores <= 4)) return 'medium';
    if (!mobile && cores >= 8 && mem >= 8) return 'ultra';
    return 'high';
  }
  const PRESET_FX = { low: 1, medium: 2, high: 3, ultra: 3 };

  function applyAudio() {
    const C = window.DuelFXControl;
    if (C) C.setAudio({ sfx: true, music: S.bgm > 0, sfxVol: 1, musicVol: 1 });
    const A = window.__moonAudio;
    if (A?.setVolumes) A.setVolumes({ master: S.master / 100, bgm: S.bgm / 100, battle: S.battle / 100, ui: S.ui / 100, voice: S.voice / 100, mute: !!S.muted, bgMute: !!S.bgMute });
  }

  function apply() {
    const html = document.documentElement, body = document.body;
    const preset = S.preset === 'auto' ? autoPresetLevel() : S.preset;
    html.dataset.v3Preset = S.preset; html.dataset.v3PresetEff = preset;
    const C = window.DuelFXControl;
    if (C && C.getQuality() !== PRESET_FX[preset]) C.setQuality(PRESET_FX[preset]);
    if (C && C.getStill() !== !S.shake) C.setStill(!S.shake);
    const lowFx = preset === 'low' || S.powerSaver;
    body.classList.toggle('v3-no-particles', !S.particles || S.powerSaver || preset === 'low');
    body.classList.toggle('v3-no-shadows', !S.shadows || lowFx);
    body.classList.toggle('v3-no-battlefx', !S.battleFx);
    body.classList.toggle('v3-power-saver', !!S.powerSaver);
    const reduced = !!S.reducedMotion || !!S.powerSaver;
    body.classList.toggle('v3-reduced-motion', reduced);
    html.dataset.v3Fps = String(effectiveFps());
    html.dataset.storyQuality = S.storyQuality;
    body.classList.toggle('v3-storyboard', S.storyQuality === 'storyboard');
    body.classList.toggle('v3-story-480', S.storyQuality === '480p');
    body.classList.toggle('v3-subs-off', !S.subtitles);
    html.dataset.subSize = S.subtitleSize;
    html.style.setProperty('--v3-speed', String(S.battleSpeed));
    html.dataset.battleSpeed = String(S.battleSpeed);
    html.dataset.cb = S.colorblind;
    applyAudio();
    for (const fn of listeners) { try { fn(S); } catch (_) {} }
  }

  function set(k, v) { S[k] = v; persist(); apply(); }
  function reset() { S = DEF(); persist(); apply(); }

  // ---------- voice (character lines use speech synthesis, scaled by master × voice) ----------
  function speak(text) {
    try {
      if (!('speechSynthesis' in window) || S.muted || !S.voice || !S.master) return false;
      if (S.bgMute && document.hidden) return false;
      const u = new SpeechSynthesisUtterance(String(text).replace(/[「」]/g, ''));
      u.volume = clamp((S.master / 100) * (S.voice / 100), 0, 1);
      u.lang = { 'zh-Hant': 'zh-TW', 'zh-Hans': 'zh-CN', en: 'en-US', ja: 'ja-JP', ko: 'ko-KR' }[I.lang] || 'en-US';
      u.rate = 1.02;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
      return true;
    } catch (_) { return false; }
  }
  function uiSound() { try { if (!S.muted) window.DuelFXControl?.play('tap'); } catch (_) {} }

  // ---------- auto battle ----------
  let autoTimer = 0;
  function autoTick() {
    autoTimer = 0;
    if (!S.autoBattle) return;
    const sp = Number(S.battleSpeed) || 1;
    try {
      const guide = document.getElementById('moonGuide');
      const guideOn = guide && !guide.hidden;
      if (!document.querySelector('dialog[open]') && !guideOn && !window.StoryPlayer?.isOpen?.()) {
        const card = document.querySelector('.journey button[data-do^="cast:"]:not(:disabled)') || document.querySelector('.hand button[data-do^="play:"]:not(:disabled)');
        if (card) card.click();
        else { const end = document.querySelector('button[data-do="endTurn"]:not(:disabled)'); if (end) end.click(); }
      }
    } catch (_) {}
    autoTimer = setTimeout(autoTick, 850 / sp);
  }
  function syncAuto() { if (S.autoBattle && !autoTimer) autoTimer = setTimeout(autoTick, 900); }

  // ---------- dialog helpers ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function slider(k, label) {
    return '<label class="v3Row v3Slider"><span>' + esc(label) + '</span><input type="range" min="0" max="100" step="1" value="' + S[k] + '" data-v3set="' + k + '" aria-label="' + esc(label) + '"><b data-v3val="' + k + '">' + S[k] + '</b></label>';
  }
  function toggle(k, label) {
    const on = !!S[k];
    return '<button type="button" class="v3Row v3Toggle ' + (on ? 'on' : '') + '" data-v3toggle="' + k + '" role="switch" aria-checked="' + on + '"><span>' + esc(label) + '</span><i class="v3Sw"><em></em></i><b>' + (on ? t('on') : t('off')) + '</b></button>';
  }
  function choice(k, label, opts) {
    return '<div class="v3Row v3ChoiceRow"><span>' + esc(label) + '</span><div class="v3Choice">' + opts.map(([v, l]) => '<button type="button" data-v3choice="' + k + '" data-v="' + esc(v) + '" class="' + (String(S[k]) === String(v) ? 'active' : '') + '" aria-pressed="' + (String(S[k]) === String(v)) + '">' + esc(l) + '</button>').join('') + '</div></div>';
  }
  let tab = 'audio';
  function panelHtml() {
    const tabs = [['audio', 'setAudio'], ['graphics', 'setGraphics'], ['lang', 'setLanguage'], ['access', 'setAccess'], ['system', 'setSystem']];
    let body = '';
    if (tab === 'audio') {
      body = slider('master', t('master')) + slider('bgm', t('bgm')) + slider('battle', t('battleSfx')) + slider('voice', t('voice')) + slider('ui', t('uiSfx')) +
        '<button type="button" class="v3Row v3Toggle ' + (S.muted ? 'on' : '') + '" data-v3mute role="switch" aria-checked="' + !!S.muted + '"><span>🔇 ' + t('muteAll') + '</span><i class="v3Sw"><em></em></i><b>' + (S.muted ? t('on') : t('off')) + '</b></button>' +
        toggle('bgMute', t('bgMute')) +
        '<div class="v3BtnRow"><button type="button" data-v3test="battle">♪ ' + t('testSound') + ' · ' + t('battleSfx') + '</button><button type="button" data-v3test="ui">♪ ' + t('testSound') + ' · ' + t('uiSfx') + '</button><button type="button" data-v3test="voice">♪ ' + t('testSound') + ' · ' + t('voice') + '</button></div>';
    } else if (tab === 'graphics') {
      const eff = document.documentElement.dataset.v3PresetEff;
      body = choice('preset', t('preset'), [['auto', t('auto')], ['low', t('low')], ['medium', t('medium')], ['high', t('high')], ['ultra', t('ultra')]]) +
        (S.preset === 'auto' ? '<p class="v3Note">' + t('auto') + ' → ' + t(eff || 'high') + '</p>' : '') +
        choice('fps', t('fps'), [[30, '30 FPS'], [60, '60 FPS']]) +
        toggle('particles', t('particles')) + toggle('shadows', t('shadows')) + toggle('battleFx', t('battleFx')) + toggle('shake', t('shake')) + toggle('powerSaver', t('powerSaver')) +
        choice('storyQuality', t('storyQuality'), [['auto', t('auto')], ['720p', '720p'], ['480p', '480p'], ['storyboard', t('storyboard')]]) +
        '<p class="v3Note">' + t('currentFx') + ': ' + (window.DuelFXControl ? window.DuelFXControl.level() : '-') + ' / 3</p>';
    } else if (tab === 'lang') {
      body = '<div class="v3LangList">' + I.LANGS.map((l) => '<button type="button" data-v3lang="' + l.id + '" class="' + (I.lang === l.id ? 'active' : '') + '" lang="' + l.id + '" aria-pressed="' + (I.lang === l.id) + '">' + l.label + '</button>').join('') + '</div>';
    } else if (tab === 'access') {
      body = toggle('subtitles', t('subtitles')) +
        choice('subtitleSize', t('subtitleSize'), [['small', t('small')], ['medium', t('medium')], ['large', t('large')]]) +
        '<p class="v3SubPreview" aria-hidden="true">「' + t('welcomeMail') + '」</p>' +
        choice('battleSpeed', t('battleSpeed'), [[1, '1x'], [1.5, '1.5x'], [2, '2x']]) +
        toggle('autoBattle', t('autoBattle')) + toggle('reducedMotion', t('reducedMotion')) +
        choice('colorblind', t('colorblind'), [['off', t('off')], ['protanopia', t('cb_protanopia')], ['deuteranopia', t('cb_deuteranopia')], ['tritanopia', t('cb_tritanopia')]]) +
        '<div class="v3CbSample" aria-hidden="true"><i class="e-fire">▲</i><i class="e-water">●</i><i class="e-wind">◆</i><i class="e-light">★</i><i class="e-dark">■</i></div>';
    } else {
      const me = V3.me() || {};
      body = '<div class="v3BtnCol">' +
        '<button type="button" data-v3act="replay">↻ ' + t('replayTutorial') + '</button>' +
        '<button type="button" data-v3act="archive">📖 ' + t('storyArchive') + '</button>' +
        '<button type="button" data-v3act="save">💾 ' + t('saveMgmt') + '</button>' +
        '<button type="button" data-v3act="account">👤 ' + t('account') + '</button>' +
        '<a class="v3Link" href="privacy.html" target="_blank" rel="noopener">🔒 ' + t('privacy') + '</a>' +
        '<a class="v3Link" href="terms.html" target="_blank" rel="noopener">📜 ' + t('terms') + '</a>' +
        '<button type="button" data-v3act="support">✉ ' + t('support') + '</button>' +
        '<button type="button" data-v3act="version">ℹ ' + t('versionInfo') + '</button>' +
        '<button type="button" data-v3act="legacy">⚙ ' + t('legacySettings') + '</button>' +
        '<button type="button" class="v3Danger" data-v3act="reset">⟲ ' + t('resetDefaults') + '</button>' +
        '<button type="button" class="v3Danger" data-v3act="resetSave">🗑️ ' + t('resetSave') + '</button>' +
      '</div><p class="v3Note">' + t('saveInfo', { h: (me.owned || []).length, s: me.stars || 0, c: Object.keys(me.journey?.score || {}).length, v: me.v3Version || 2 }) + '</p>';
    }
    return '<div class="v3Panel v3Settings" role="document"><header class="v3PHead"><h2>⚙ ' + t('settings') + '</h2><button type="button" class="v3X" data-v3close aria-label="' + t('close') + '">✕</button></header>' +
      '<nav class="v3Tabs">' + tabs.map(([id, k]) => '<button type="button" data-v3tab="' + id + '" class="' + (tab === id ? 'active' : '') + '">' + t(k) + '</button>').join('') + '</nav>' +
      '<div class="v3PBody">' + body + '</div><footer class="v3PFoot"><small>Moonlight v' + V3.VERSION + ' · Build ID ' + V3.BUILD_ID + '</small><button type="button" class="v3Gold" data-v3close>' + t('close') + '</button></footer></div>';
  }

  let dlg = null;
  function ensureDlg() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog'); dlg.id = 'v3SettingsDlg'; dlg.className = 'v3Dlg';
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    document.body.append(dlg);
    return dlg;
  }
  function paint() { if (dlg?.open && dlg.dataset.view !== 'info') { const top = dlg.querySelector('.v3PBody')?.scrollTop || 0; dlg.innerHTML = panelHtml(); const b = dlg.querySelector('.v3PBody'); if (b) b.scrollTop = top; } }
  function open(which) { if (which) tab = which; const d = ensureDlg(); d.dataset.view = 'main'; d.innerHTML = panelHtml(); if (!d.open) d.showModal(); }

  function saveJson() { const st = V3.store(); return JSON.stringify(st, null, 2); }
  function download(name, text) {
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); } catch (_) {}
  }
  async function copyText(text, btnEl) {
    try { await navigator.clipboard.writeText(text); } catch (_) { const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch (_) {} ta.remove(); }
    if (btnEl) { const old = btnEl.textContent; btnEl.textContent = t('copied'); setTimeout(() => (btnEl.textContent = old), 1200); }
  }
  function infoPanel(title, html) {
    const d = ensureDlg(); d.dataset.view = 'info';
    d.innerHTML = '<div class="v3Panel" role="document"><header class="v3PHead"><h2>' + esc(title) + '</h2><button type="button" class="v3X" data-v3close aria-label="' + t('close') + '">✕</button></header><div class="v3PBody">' + html + '</div><footer class="v3PFoot"><button type="button" data-v3back>‹ ' + t('back') + '</button><button type="button" class="v3Gold" data-v3close>' + t('close') + '</button></footer></div>';
    if (!d.open) d.showModal();
  }
  function saveInfoText() { const me = V3.me() || {}; return t('saveInfo', { h: (me.owned || []).length, s: me.stars || 0, c: Object.keys(me.journey?.score || {}).length, v: me.v3Version || 2 }); }
  function diagnostics() {
    const me = V3.me() || {};
    return JSON.stringify({
      game: 'Class Duel', version: V3.VERSION, buildId: V3.BUILD_ID, platform: V3.platform, provider: window.PlatformSDK?.getProvider?.() || 'none',
      flags: V3.flags, language: I.lang, settings: S, save: { v3Version: me.v3Version, heroes: (me.owned || []).length, stars: me.stars, stagesCleared: Object.keys(me.journey?.score || {}).length },
      screen: innerWidth + 'x' + innerHeight + '@' + devicePixelRatio, ua: navigator.userAgent, time: new Date().toISOString()
    }, null, 2);
  }

  document.addEventListener('input', (e) => {
    const el = e.target.closest?.('input[data-v3set]'); if (!el) return;
    const k = el.dataset.v3set; S[k] = clamp(Number(el.value) || 0, 0, 100);
    const b = dlg?.querySelector('[data-v3val="' + k + '"]'); if (b) b.textContent = S[k];
    persist(); apply();
  });
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('[data-v3close],[data-v3tab],[data-v3toggle],[data-v3choice],[data-v3mute],[data-v3lang],[data-v3test],[data-v3act],[data-v3back],[data-v3copy],[data-v3download],[data-v3import]');
    if (!el) return;
    const ds = el.dataset;
    if ('v3close' in ds) { dlg?.close(); return; }
    if (ds.v3tab) { tab = ds.v3tab; uiSound(); paint(); return; }
    if (ds.v3toggle) { set(ds.v3toggle, !S[ds.v3toggle]); uiSound(); syncAuto(); paint(); return; }
    if ('v3mute' in ds) { set('muted', !S.muted); paint(); return; }
    if (ds.v3choice) { let v = ds.v; if (ds.v3choice === 'fps' || ds.v3choice === 'battleSpeed') v = Number(v); set(ds.v3choice, v); uiSound(); syncAuto(); paint(); return; }
    if (ds.v3lang) { I.setLang(ds.v3lang); paint(); return; }
    if (ds.v3test) { if (ds.v3test === 'voice') speak(t('welcomeMail')); else window.DuelFXControl?.play(ds.v3test === 'ui' ? 'tap' : 'burst'); return; }
    if ('v3back' in ds) { open(); return; }
    if ('v3copy' in ds) { copyText(ds.v3copy === 'save' ? saveJson() : diagnostics(), el); return; }
    if ('v3download' in ds) { download('class-duel-save.json', saveJson()); return; }
    if ('v3import' in ds) {
      const txt = dlg.querySelector('.v3ImportText')?.value || '';
      try {
        let obj = JSON.parse(txt);
        if (obj && obj.me === undefined && obj.stars !== undefined) obj = { me: obj, history: [] };
        if (!obj || typeof obj.me !== 'object') throw new Error('bad');
        window.PlatformSDK.storage.set('class_duel_save', obj);
        alert(t('importOk')); location.reload();
      } catch (_) { alert(t('importBad')); }
      return;
    }
    if (ds.v3act) {
      const a = ds.v3act;
      if (a === 'replay') { dlg.close(); if (typeof handle === 'function') handle('replayTutorial'); }
      else if (a === 'archive') { dlg.close(); window.V3Home?.openStoryArchive?.(); }
      else if (a === 'legacy') { dlg.close(); if (typeof FX !== 'undefined') FX.options?.(); }
      else if (a === 'reset') { reset(); syncAuto(); paint(); window.V3Home?.toast?.(t('resetDone')); }
      else if (a === 'resetSave') {
        if (!window.confirm(t('resetSaveConfirm'))) return;
        dlg.close();
        Promise.resolve(typeof act === 'function' ? act('resetSave') : (localStorage.removeItem('class_duel_save'), window.PlatformSDK?.storage?.remove?.('class_duel_save'))).then(() => {
          try { sessionStorage.removeItem('cd_tut_step'); } catch (_) {}
          if (window.MoonGuide) { window.MoonGuide.active = false; window.MoonGuide.step = 0; }
          if (typeof render === 'function') render();
          window.V3Home?.toast?.(t('resetSaveDone'));
        }).catch(() => {});
      }
      else if (a === 'save') infoPanel(t('saveMgmt'), '<p class="v3Note">' + saveInfoText() + '</p><textarea class="v3SaveText" readonly rows="6">' + esc(saveJson()) + '</textarea><div class="v3BtnRow"><button type="button" data-v3copy="save">' + t('copy') + '</button><button type="button" data-v3download>' + t('download') + '</button></div><h3>' + t('importSave') + '</h3><textarea class="v3ImportText" rows="4" placeholder="{ ... }"></textarea><div class="v3BtnRow"><button type="button" data-v3import>' + t('importApply') + '</button></div>');
      else if (a === 'account') infoPanel(t('account'), '<p>' + t('accountBody') + '</p>');
      else if (a === 'support') infoPanel(t('support'), '<p>' + t('supportBody') + '</p><textarea class="v3SaveText" readonly rows="10">' + esc(diagnostics()) + '</textarea><div class="v3BtnRow"><button type="button" data-v3copy="diag">' + t('copy') + '</button></div>');
      else if (a === 'version') infoPanel(t('versionInfo'), '<p><b>Moonlight v' + V3.VERSION + '</b></p><p>Build ID ' + V3.BUILD_ID + '</p><p>' + t('platform') + ': ' + V3.platform + '</p><p>ENABLE_ONLINE_PVP = ' + V3.flags.ENABLE_ONLINE_PVP + ' · ENABLE_REAL_PAYMENTS = ' + V3.flags.ENABLE_REAL_PAYMENTS + ' · ENABLE_PAID_GACHA = ' + V3.flags.ENABLE_PAID_GACHA + '</p>');
    }
  });
  I.onChange(() => paint());

  window.V3Settings = {
    get: (k) => (k ? S[k] : { ...S }),
    set, reset, apply, open, speak, syncAuto,
    onChange: (fn) => listeners.add(fn),
    audioState: () => window.__moonAudio?.buses?.() || null,
    effectivePreset: () => document.documentElement.dataset.v3PresetEff
  };

  const boot = () => { apply(); syncAuto(); const me = V3.me(); if (me && (!me.v3Settings || !me.v3Settings._saved) && hadStored === false) { me.v3Settings = { ...S, _saved: true }; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', () => { apply(); syncAuto(); });
})();
