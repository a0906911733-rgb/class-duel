'use strict';
/* Class Duel V3.0 — core namespace, platform config, feature flags, v2 -> v3 save migration */
(function () {
  const VERSION = '3.4.1';
  const BUILD_ID = 'ML-341-QA.1';
  const PLATFORMS = Object.freeze({ WEB: 'PLATFORM_WEB', CRAZYGAMES: 'PLATFORM_CRAZYGAMES', POKI: 'PLATFORM_POKI', MOBILE: 'PLATFORM_MOBILE' });

  function detectPlatform() {
    try {
      const forced = new URLSearchParams(location.search).get('platform');
      if (forced && Object.values(PLATFORMS).includes(forced)) return forced;
      const p = window.PlatformSDK?.getProvider?.();
      if (p === 'crazygames') return PLATFORMS.CRAZYGAMES;
      if (p === 'poki') return PLATFORMS.POKI;
      if (window.Capacitor || /ClassDuelApp|wv\)/.test(navigator.userAgent)) return PLATFORMS.MOBILE;
    } catch (_) {}
    return PLATFORMS.WEB;
  }

  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);

  const DEFAULT_SETTINGS = Object.freeze({
    master: 80, bgm: 60, battle: 80, voice: 80, ui: 70, muted: false, bgMute: true,
    preset: 'auto', fps: 60, particles: true, shadows: true, battleFx: true, shake: true, powerSaver: false, storyQuality: 'auto',
    subtitles: true, subtitleSize: 'medium', battleSpeed: 1, autoBattle: false, reducedMotion: false, colorblind: 'off'
  });

  function defaultV3(me) {
    return {
      v3Version: 3,
      currencies: { gold: num(me.coins, 0), stars: num(me.stars, 0), paidDiamonds: 0, heroTickets: 5, weaponTickets: 5 },
      player: { name: '', level: 1, exp: 0, avatarId: null },
      v3Heroes: {},
      v3Weapons: [],
      v3Team: [],
      gacha: { pity: { standard: { sr: 0, ssr: 0, ur: 0 }, limited: { sr: 0, ssr: 0, ur: 0 }, weapon: { sr: 0, ssr: 0, ur: 0 }, newbie: { sr: 0, ssr: 0, ur: 0 }, daily_free: { sr: 0, ssr: 0, ur: 0 } }, newbiePulls: 0, newbieGotSsr: false, dailyFreeLastDate: null, totalPulls: 0, history: [] },
      story: { watched: {}, chapter: 0, prologueWatched: false },
      shop: {
        transactions: [],
        monthlyCard: null,
        battlePass: null,
        skins: [],
        equippedSkins: {},
        weaponAppearances: [],
        equippedWeaponAppearance: null,
        battleFx: [],
        equippedBattleFx: null,
        avatars: [],
        equippedAvatar: null,
        backgrounds: [],
        equippedBackground: null,
        starterPackBought: false,
        firstTopupClaimed: false,
        newcomerStartAt: Date.now(),
        spendingLimit: 0,
        parentalLock: false,
        monthlySpentUsd: {},
        refundRequests: []
      },
      v3Settings: { ...DEFAULT_SETTINGS },
      achievements: {},
      mail: [{ id: 'welcome_v3', kind: 'welcome', claimed: false, rewards: { stars: 100, gold: 500 }, at: Date.now() }],
      checkin: { day: 0, lastClaim: null, total: 0 },
      materials: {},
      events: { launchClaimed: false },
      stats: { battles: 0 }
    };
  }

  /** Backward-compatible migration. Never removes or lowers legacy progress. */
  function migrateSaveV3(save) {
    if (!isObj(save)) save = { me: {}, history: [] };
    if (!isObj(save.me)) save.me = {};
    const me = save.me;
    const d = defaultV3(me);
    if (me.v3Version !== 3) {
      // First upgrade: carry over legacy values
      me.v3MigratedFrom = me.v3Version || me.version || 2;
      me.v3MigratedAt = Date.now();
    }
    const hadPreExistingProgress = Boolean(me.tutorialDone || num(me.played, 0) > 0 || (Array.isArray(me.owned) && me.owned.length > 1) || (isObj(me.journey) && num(me.journey.open, 0) > 0));
    const hadExplicitPrologueFlag = isObj(me.story) && typeof me.story.prologueWatched === 'boolean';
    for (const k of Object.keys(d)) if (me[k] === undefined || me[k] === null) me[k] = d[k];
    // Deep-fill nested objects without overwriting existing values
    const fill = (target, def) => { if (!isObj(target)) return structuredClone(def); for (const k of Object.keys(def)) { if (target[k] === undefined) target[k] = structuredClone(def[k]); else if (isObj(def[k]) && isObj(target[k])) fill(target[k], def[k]); } return target; };
    for (const k of ['currencies', 'player', 'gacha', 'story', 'shop', 'v3Settings', 'checkin', 'events', 'stats']) me[k] = fill(me[k], d[k]);
    if (!hadExplicitPrologueFlag && hadPreExistingProgress) { me.story.prologueWatched = true; me.guidedOnboardingV1Done = true; }
    for (const k of ['v3Weapons', 'v3Team', 'mail']) if (!Array.isArray(me[k])) me[k] = d[k];
    for (const k of ['v3Heroes', 'achievements', 'materials']) if (!isObj(me[k])) me[k] = {};
    me.v3Version = 3;
    if (me.version !== 2) me.version = 2; // legacy readers require version 2
    if (!Array.isArray(me.owned)) me.owned = [];
    if (window.retireOldHeroes) {
      const act = new Set(window.V3_ACTIVE_HEROES);
      if (me.owned.some((id) => !act.has(Number(id)))) { // keep one untouched copy of the save before the exchange
        try { if (!localStorage.getItem('cd-save-before-swap')) localStorage.setItem('cd-save-before-swap', JSON.stringify(save)); } catch (_) {}
      }
      window.retireOldHeroes(me);
    }
    for (const id of me.owned) {
      if (window.V3Heroes?.getById(id)) window.V3Heroes.ensureProg(me, id);
    }
    window.V3Shop?.normalizeOrders(me);
    syncBeforePersist(me);
    return save;
  }

  /** Keep mirrored currencies in sync with the legacy fields (legacy fields stay authoritative). */
  function syncBeforePersist(me) {
    if (!isObj(me) || !isObj(me.currencies)) return;
    me.currencies.stars = num(me.stars, 0);
    me.currencies.gold = num(me.coins, 0);
  }

  const V3 = window.ClassDuelV3 = {
    VERSION, BUILD_ID,
    PLATFORMS,
    platform: detectPlatform(),
    flags: Object.freeze({ ENABLE_ONLINE_PVP: false, ENABLE_REAL_PAYMENTS: false, ENABLE_PAID_GACHA: false }),
    DEFAULT_SETTINGS,
    migrateSaveV3,
    syncBeforePersist,
    store() { return window.LocalEngine?.v3Store?.() || null; },
    me() { return this.store()?.me || null; },
    playerLevel(m) {
      const xp = Object.values(m.xp || {}).reduce((a, b) => a + (Number(b) || 0), 0);
      return Math.min(99, 1 + Math.floor(xp / 120) + Object.keys(m.journey?.score || {}).length);
    },
    stageCleared(idx) {
      const m = this.me();
      if (!m) return false;
      const sc = m.journey?.score || {};
      return sc[idx] != null || sc[String(idx)] != null || num(m.journey?.open, 0) > idx;
    },
    isModeUnlocked(mode) {
      if (mode === 'arena') return this.stageCleared(2);   // Stage 1-3
      if (mode === 'boss') return this.stageCleared(4);    // Stage 1-5
      if (mode === 'dungeon') return this.stageCleared(5); // Stage 2-1
      return true;
    },
    modeUnlockLabel(mode, en) {
      if (mode === 'arena') return en ? 'Clear Stage 1-3 to unlock' : '通關 1-3 解鎖';
      if (mode === 'boss') return en ? 'Clear Stage 1-5 to unlock' : '通關 1-5 解鎖';
      if (mode === 'dungeon') return en ? 'Clear Stage 2-1 to unlock' : '通關 2-1 解鎖';
      return '';
    },
    isAutoUnlocked() {
      return this.stageCleared(4); // Chapter 1 (Stage 1-5) clear
    },
    /** Mutate the authoritative save then persist + refresh the UI snapshot. */
    async mutate(fn) {
      const st = this.store();
      if (!st) return null;
      const res = fn(st.me, st);
      st.me && syncBeforePersist(st.me);
      window.LocalEngine.v3Commit();
      if (typeof act === 'function') await act('state', {}, true);
      return res;
    }
  };
  // Keep legacy globals present & false (never enable without explicit approval)
  if (window.ENABLE_ONLINE_PVP === undefined) window.ENABLE_ONLINE_PVP = false;
  window.ENABLE_REAL_PAYMENTS = false;
  window.ENABLE_PAID_GACHA = false;
})();
