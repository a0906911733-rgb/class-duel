'use strict';

/**
 * PlatformSDK — CrazyGames SDK v3 / Poki SDK v2 / Standalone 共用轉接層
 * 適用：《職業對決 · Class Duel》
 *
 * 特色：
 * 1. 自動偵測 CrazyGames / Poki / 本機獨立模式
 * 2. 嚴格防呆：gameplayStart / gameplayStop 絕不連續重複觸發（Poki 硬性要求）
 * 3. 廣告期間自動鎖定點擊與呼叫靜音，結束或失敗時必恢復，絕不卡死
 * 4. 處理 adsDisabled / Basic Launch / AdBlock：自動隱藏獎勵廣告按鈕，插頁失敗直接放行
 * 5. 內建 storage.get / set：CrazyGames 自動走 SDK Data Module，其餘回退 localStorage
 */
// Class Duel V3 platform profiles & locked monetization flags
window.PLATFORM_WEB = 'PLATFORM_WEB'; window.PLATFORM_CRAZYGAMES = 'PLATFORM_CRAZYGAMES'; window.PLATFORM_POKI = 'PLATFORM_POKI'; window.PLATFORM_MOBILE = 'PLATFORM_MOBILE';
if (window.ENABLE_REAL_PAYMENTS === undefined) window.ENABLE_REAL_PAYMENTS = false;
if (window.ENABLE_PAID_GACHA === undefined) window.ENABLE_PAID_GACHA = false;

window.PlatformSDK = (() => {
  let provider = 'none'; // 'crazygames' | 'poki' | 'none'
  let initialized = false;
  let initPromise = null;
  let playing = false;
  let adActive = false;
  let adsDisabled = false;
  let loadingDone = false;

  let hooks = {
    onMute: () => {},
    onUnmute: () => {},
    onAdsStateChange: () => {},
  };

  let blockerEl = null;

  function setInputLocked(locked) {
    if (typeof document === 'undefined' || !document.body) return;
    if (locked) {
      if (!blockerEl) {
        blockerEl = document.createElement('div');
        blockerEl.id = 'platform-ad-blocker';
        blockerEl.setAttribute('aria-hidden', 'true');
        Object.assign(blockerEl.style, {
          position: 'fixed',
          inset: '0',
          zIndex: '2147483647',
          background: 'rgba(0, 0, 0, 0.01)',
          cursor: 'wait',
          pointerEvents: 'auto',
        });
      }
      if (!blockerEl.parentNode) document.body.appendChild(blockerEl);
    } else if (blockerEl && blockerEl.parentNode) {
      blockerEl.parentNode.removeChild(blockerEl);
    }
  }

  function detectProvider() {
    if (typeof window === 'undefined') return 'none';
    if (window.CrazyGames && window.CrazyGames.SDK) return 'crazygames';
    if (window.PokiSDK) return 'poki';
    return 'none';
  }

  function safeMute() {
    try { hooks.onMute(); } catch (_) {}
  }

  function safeUnmute() {
    try { hooks.onUnmute(); } catch (_) {}
  }

  function markAdsDisabled() {
    if (!adsDisabled) {
      adsDisabled = true;
      try { hooks.onAdsStateChange({ adsDisabled: true }); } catch (_) {}
    }
  }

  /**
   * 初始化 SDK（重複呼叫只會執行一次）
   * @param {{ onMute?: () => void, onUnmute?: () => void, onAdsStateChange?: (s: { adsDisabled: boolean }) => void }} options
   */
  function init(options = {}) {
    hooks = { ...hooks, ...options };
    if (initPromise) return initPromise;

    provider = detectProvider();

    initPromise = (async () => {
      try {
        if (provider === 'crazygames') {
          await window.CrazyGames.SDK.init();
          // 若在 Basic Launch / Kids Mode / 離線時，CrazyGames 會在首次 requestAd 回 adsDisabled
          // 可額外偵測環境：env === 'disabled' 時直接隱藏獎勵廣告
          const env = window.CrazyGames.SDK.environment;
          if (env === 'disabled') markAdsDisabled();
        } else if (provider === 'poki') {
          await window.PokiSDK.init();
        }
      } catch (err) {
        // 即使 SDK init 失敗（例如被 AdBlock 擋住），遊戲也必須能正常玩
        console.warn('[PlatformSDK] init fallback to none:', err);
        provider = 'none';
        markAdsDisabled();
      }
      initialized = true;
      return provider;
    })();

    return initPromise;
  }

  /**
   * 載入完成（Poki 必填；CrazyGames 選填，安全無副作用）
   */
  function loadingFinished() {
    if (loadingDone) return;
    loadingDone = true;
    try {
      if (provider === 'poki' && window.PokiSDK?.gameLoadingFinished) {
        window.PokiSDK.gameLoadingFinished();
      } else if (provider === 'crazygames' && window.CrazyGames?.SDK?.game?.loadingStop) {
        window.CrazyGames.SDK.game.loadingStop();
      }
    } catch (_) {}
  }

  /**
   * 玩家開始／恢復遊玩（不可連續觸發兩次，廣告期間不觸發）
   */
  function gameplayStart() {
    if (playing || adActive) return;
    playing = true;
    try {
      if (provider === 'crazygames') {
        window.CrazyGames.SDK.game.gameplayStart();
      } else if (provider === 'poki') {
        window.PokiSDK.gameplayStart();
      }
    } catch (_) {}
  }

  /**
   * 玩家暫停／結束關卡／回選單／戰敗（不可連續觸發兩次，廣告期間不觸發）
   */
  function gameplayStop() {
    if (!playing || adActive) return;
    playing = false;
    try {
      if (provider === 'crazygames') {
        window.CrazyGames.SDK.game.gameplayStop();
      } else if (provider === 'poki') {
        window.PokiSDK.gameplayStop();
      }
    } catch (_) {}
  }

  /**
   * 是否應顯示「看廣告領獎勵」按鈕
   * Basic Launch / adsDisabled / 本機無平台時回傳 false，避免出現無效按鈕被退件
   */
  function canShowRewarded() {
    return provider !== 'none' && !adsDisabled && !adActive;
  }

  /**
   * 請求插頁廣告（只放在過關點「下一關」、戰敗點「再試一次」、對戰點「再戰一局」前）
   * 永遠 resolve，不會拋錯卡死遊戲
   * @returns {Promise<{ shown: boolean, reason?: string }>}
   */
  async function showMidgame() {
    if (!initialized) await init();
    if (adActive) return { shown: false, reason: 'busy' };
    if (provider === 'none' || adsDisabled) return { shown: false, reason: 'disabled' };

    // 廣告前確保先停止 gameplay 狀態
    if (playing) gameplayStop();

    adActive = true;
    setInputLocked(true);

    try {
      if (provider === 'crazygames') {
        return await new Promise((resolve) => {
          let settled = false;
          const finish = (res) => {
            if (settled) return;
            settled = true;
            safeUnmute();
            resolve(res);
          };
          window.CrazyGames.SDK.ad.requestAd('midgame', {
            adStarted: () => {
              // CrazyGames 要求：廣告真的開始播才靜音
              safeMute();
            },
            adFinished: () => finish({ shown: true }),
            adError: (error, errorData) => {
              const code = errorData?.code || (typeof error === 'string' ? error : 'error');
              if (code === 'adsDisabled') markAdsDisabled();
              finish({ shown: false, reason: code });
            },
          });
        });
      }

      if (provider === 'poki') {
        await window.PokiSDK.commercialBreak(() => {
          safeMute();
        });
        safeUnmute();
        return { shown: true };
      }

      return { shown: false, reason: 'none' };
    } catch (err) {
      safeUnmute();
      return { shown: false, reason: err?.message || 'exception' };
    } finally {
      adActive = false;
      setInputLocked(false);
    }
  }

  /**
   * 請求獎勵廣告（玩家主動點擊「看廣告領獎勵」時呼叫）
   * @param {'small' | 'medium' | 'large'} size Poki 獎勵規模提示，預設 'medium'
   * @returns {Promise<{ rewarded: boolean, reason?: string }>}
   */
  async function showRewarded(size = 'medium') {
    if (!initialized) await init();
    if (adActive) return { rewarded: false, reason: 'busy' };
    if (provider === 'none' || adsDisabled) return { rewarded: false, reason: 'disabled' };

    if (playing) gameplayStop();

    adActive = true;
    setInputLocked(true);

    try {
      if (provider === 'crazygames') {
        return await new Promise((resolve) => {
          let settled = false;
          const finish = (res) => {
            if (settled) return;
            settled = true;
            safeUnmute();
            resolve(res);
          };
          window.CrazyGames.SDK.ad.requestAd('rewarded', {
            adStarted: () => {
              safeMute();
            },
            adFinished: () => finish({ rewarded: true }),
            adError: (error, errorData) => {
              const code = errorData?.code || (typeof error === 'string' ? error : 'error');
              if (code === 'adsDisabled') markAdsDisabled();
              finish({ rewarded: false, reason: code });
            },
          });
        });
      }

      if (provider === 'poki') {
        const success = await window.PokiSDK.rewardedBreak({
          size,
          onStart: () => {
            safeMute();
          },
        });
        safeUnmute();
        return { rewarded: Boolean(success), reason: success ? undefined : 'skipped' };
      }

      return { rewarded: false, reason: 'none' };
    } catch (err) {
      safeUnmute();
      return { rewarded: false, reason: err?.message || 'exception' };
    } finally {
      adActive = false;
      setInputLocked(false);
    }
  }

  /**
   * 跨平台存檔（CrazyGames 優先走 Data Module，上限 1 MB；其餘走 localStorage）
   */
  const storage = {
    get(key, fallback = null) {
      try {
        let raw = null;
        if (provider === 'crazygames' && window.CrazyGames?.SDK?.data?.getItem) {
          raw = window.CrazyGames.SDK.data.getItem(key);
        }
        if (raw == null && typeof localStorage !== 'undefined') {
          raw = localStorage.getItem(key);
        }
        return raw == null ? fallback : JSON.parse(raw);
      } catch (_) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        const raw = JSON.stringify(value);
        if (provider === 'crazygames' && window.CrazyGames?.SDK?.data?.setItem) {
          window.CrazyGames.SDK.data.setItem(key, raw);
        }
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(key, raw);
        }
        return true;
      } catch (_) {
        return false;
      }
    },
    remove(key) {
      try {
        if (provider === 'crazygames' && window.CrazyGames?.SDK?.data?.removeItem) {
          window.CrazyGames.SDK.data.removeItem(key);
        }
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(key);
        }
      } catch (_) {}
    },
  };

  const PLATFORMS = Object.freeze({
    WEB: 'PLATFORM_WEB',
    CRAZYGAMES: 'PLATFORM_CRAZYGAMES',
    POKI: 'PLATFORM_POKI',
    MOBILE: 'PLATFORM_MOBILE',
  });

  const FLAGS = Object.freeze({
    ENABLE_ONLINE_PVP: false,
    ENABLE_REAL_PAYMENTS: false,
    ENABLE_PAID_GACHA: false,
  });

  const PROFILES = Object.freeze({
    PLATFORM_WEB: Object.freeze({
      id: 'PLATFORM_WEB',
      label: 'Standalone Web / itch.io',
      saveBackend: 'localStorage',
      adProvider: 'none',
      allowsExternalPayments: false, // Locked while ENABLE_REAL_PAYMENTS === false
      allowsExternalLinks: true,
      videoLoadMode: 'on-demand',
    }),
    PLATFORM_CRAZYGAMES: Object.freeze({
      id: 'PLATFORM_CRAZYGAMES',
      label: 'CrazyGames Portal',
      saveBackend: 'crazygames-data-module',
      adProvider: 'crazygames-sdk-v3',
      allowsExternalPayments: false, // Portal policy: no unauthorized 3rd-party checkout
      allowsExternalLinks: false,
      videoLoadMode: 'on-demand-low-bandwidth',
    }),
    PLATFORM_POKI: Object.freeze({
      id: 'PLATFORM_POKI',
      label: 'Poki Portal',
      saveBackend: 'localStorage',
      adProvider: 'poki-sdk-v2',
      allowsExternalPayments: false, // Portal policy: no external payment gateways
      allowsExternalLinks: false,
      videoLoadMode: 'on-demand-low-bandwidth',
    }),
    PLATFORM_MOBILE: Object.freeze({
      id: 'PLATFORM_MOBILE',
      label: 'Android / iOS Wrapper',
      saveBackend: 'localStorage-or-native',
      adProvider: 'native-mediation',
      allowsExternalPayments: false, // Store IAP required only after explicit approval
      allowsExternalLinks: true,
      videoLoadMode: 'on-demand-adaptive',
    }),
  });

  function getPlatform() {
    try {
      const forced = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('platform') : null;
      if (forced && PROFILES[forced]) return forced;
    } catch (_) {}
    const p = provider !== 'none' ? provider : detectProvider();
    if (p === 'crazygames') return PLATFORMS.CRAZYGAMES;
    if (p === 'poki') return PLATFORMS.POKI;
    if (typeof window !== 'undefined' && (window.Capacitor || /ClassDuelApp|wv\)/.test(navigator.userAgent || ''))) {
      return PLATFORMS.MOBILE;
    }
    return PLATFORMS.WEB;
  }

  function getProfile() {
    return PROFILES[getPlatform()] || PROFILES.PLATFORM_WEB;
  }

  const audio = {
    mute: () => safeMute(),
    unmute: () => safeUnmute(),
    isAdMuted: () => adActive,
  };

  const purchase = {
    isRealPaymentsEnabled: () => false,
    isPaidGachaEnabled: () => false,
    getMode: () => 'simulated-test-only',
    requestRealPurchase: async () => ({
      ok: false,
      simulated: true,
      reason: 'ENABLE_REAL_PAYMENTS_DISABLED',
    }),
  };

  return {
    PLATFORMS,
    PROFILES,
    flags: FLAGS,
    getPlatform,
    getProfile,
    audio,
    purchase,
    init,
    loadingFinished,
    gameplayStart,
    gameplayStop,
    canShowRewarded,
    showMidgame,
    showRewarded,
    showRewardedAd: (placement, size) => showRewarded(size || (placement === "stamina_refill" ? "medium" : "medium")),
    storage,
    getProvider: () => provider,
    isAdsDisabled: () => adsDisabled,
    isAdActive: () => adActive,
  };
})();
