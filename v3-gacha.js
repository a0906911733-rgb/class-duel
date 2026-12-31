'use strict';
/* Class Duel V3.0 — Phase 5: 5-Banner Hero & Weapon Gacha System, Hard Pity, Animation & 100% Inventory Parity */
(function () {
  const V3 = window.ClassDuelV3;
  const RARITIES = ['R', 'SR', 'SSR', 'UR', 'LR'];
  const RARITY_RANK = { R: 0, SR: 1, SSR: 2, UR: 3, LR: 4 };
  const RARITY_COLOR = { R: '#5bb8ff', SR: '#b87aff', SSR: '#ffd452', UR: '#ff6448', LR: '#ff6ce8' };

  // Initial development test probabilities (must total 1.0)
  const BASE_RATES = Object.freeze({ R: 0.70, SR: 0.24, SSR: 0.05, UR: 0.008, LR: 0.002 });
  const PITY = Object.freeze({ SR: 10, SSR: 70, UR: 150 });
  const pct = (x) => +(x * 100).toFixed(2) + '%';

  const BANNERS = Object.freeze([
    {
      id: 'standard',
      kind: 'hero',
      titleKey: 'banner_standard',
      accent: '#63a8ff',
      featuredIds: [98, 39, 88],
      singleCost: { ticket: 'heroTickets', ticketQty: 1, stars: 50 },
      tenCost: { ticket: 'heroTickets', ticketQty: 10, stars: 450 },
      rateUpShare: 0,
      hasInheritance: false,
      maxPulls: 0,
      isDailyFree: false,
    },
    {
      id: 'limited',
      kind: 'hero',
      titleKey: 'banner_limited',
      accent: '#ff6ce8',
      featuredIds: [97, 87, 90], // LR Luna, UR Starfall Emperor, UR Phantom Sovereign
      singleCost: { ticket: 'heroTickets', ticketQty: 1, stars: 50 },
      tenCost: { ticket: 'heroTickets', ticketQty: 10, stars: 450 },
      rateUpShare: 0.5,
      hasInheritance: true,
      maxPulls: 0,
      isDailyFree: false,
    },
    {
      id: 'weapon',
      kind: 'weapon',
      titleKey: 'banner_weapon',
      accent: '#ffd452',
      featuredIds: ['w97', 'w98', 'w99'],
      singleCost: { ticket: 'weaponTickets', ticketQty: 1, stars: 50 },
      tenCost: { ticket: 'weaponTickets', ticketQty: 10, stars: 450 },
      rateUpShare: 0.5,
      hasInheritance: false,
      maxPulls: 0,
      isDailyFree: false,
    },
    {
      id: 'newbie',
      kind: 'hero',
      titleKey: 'banner_newbie',
      accent: '#5ce3b8',
      featuredIds: [24, 69, 38],
      singleCost: { ticket: 'heroTickets', ticketQty: 1, stars: 35 },
      tenCost: { ticket: 'heroTickets', ticketQty: 6, stars: 300 },
      rateUpShare: 0,
      hasInheritance: false,
      maxPulls: 20,
      isDailyFree: false,
    },
    {
      id: 'daily_free',
      kind: 'hero',
      titleKey: 'banner_daily_free',
      accent: '#9cf2ff',
      featuredIds: [0, 1, 4],
      singleCost: { free: true },
      tenCost: null,
      rateUpShare: 0,
      hasInheritance: false,
      maxPulls: 0,
      isDailyFree: true,
    },
  ]);

  const BANNER_MAP = new Map(BANNERS.map((b) => [b.id, b]));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (k, v) => (window.V3I18n ? window.V3I18n.t(k, v) : k);
  const isEn = () => window.V3I18n?.getLang?.() === 'en';
  const todayStr = () => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };

  function getMe() {
    return V3?.me?.() || window.S?.me || null;
  }

  function ensureGachaState(m) {
    if (!m.gacha || typeof m.gacha !== 'object') m.gacha = {};
    if (!m.gacha.pity || typeof m.gacha.pity !== 'object') m.gacha.pity = {};
    for (const b of BANNERS) {
      if (!m.gacha.pity[b.id] || typeof m.gacha.pity[b.id] !== 'object') {
        m.gacha.pity[b.id] = { sr: 0, ssr: 0, ur: 0 };
      } else {
        m.gacha.pity[b.id].sr = Number(m.gacha.pity[b.id].sr) || 0;
        m.gacha.pity[b.id].ssr = Number(m.gacha.pity[b.id].ssr) || 0;
        m.gacha.pity[b.id].ur = Number(m.gacha.pity[b.id].ur) || 0;
      }
    }
    if (!Array.isArray(m.gacha.history)) m.gacha.history = [];
    if (!Number.isFinite(Number(m.gacha.newbiePulls))) m.gacha.newbiePulls = 0;
    if (typeof m.gacha.newbieGotSsr !== 'boolean') m.gacha.newbieGotSsr = false;
    if (!Number.isFinite(Number(m.gacha.totalPulls))) m.gacha.totalPulls = m.gacha.history.length;
    if (!m.currencies || typeof m.currencies !== 'object') m.currencies = { gold: 0, stars: 0, paidDiamonds: 0, heroTickets: 0, weaponTickets: 0 };
    if (!Array.isArray(m.owned)) m.owned = [];
    if (!m.v3Heroes || typeof m.v3Heroes !== 'object') m.v3Heroes = {};
    if (!Array.isArray(m.v3Weapons)) m.v3Weapons = [];
    if (!m.materials || typeof m.materials !== 'object') m.materials = {};
    return m.gacha;
  }

  function getPoolByRarity(banner) {
    const src = banner.kind === 'weapon' ? (window.V3Weapons?.DATA || []) : (window.V3Heroes?.DATA || []);
    const byR = { R: [], SR: [], SSR: [], UR: [], LR: [] };
    for (const it of src) {
      if (byR[it.rarity]) byR[it.rarity].push(it);
    }
    return byR;
  }

  // Both the public rates and the sampler consume the same conditional weights.
  // If a whole tier is featured (all three LR weapons), its full mass is uniform.
  function itemWeights(banner, list) {
    const featured = list.filter(x => banner.featuredIds.includes(x.id)).length;
    const split = banner.rateUpShare > 0 && featured > 0 && featured < list.length;
    return list.map(item => {
      const up = split && banner.featuredIds.includes(item.id);
      const share = !split ? 1 / list.length : up
        ? banner.rateUpShare / featured
        : (1 - banner.rateUpShare) / (list.length - featured);
      return { item, share, up };
    });
  }

  function nextOdds(banner, state) {
    const p = state.pity[banner.id] || {};
    const newbie = banner.id === 'newbie' && !state.newbieGotSsr && state.newbiePulls >= 9;
    const [trigger, floor] = p.ur >= PITY.UR - 1 ? ['UR_' + PITY.UR, 'UR']
      : newbie ? ['NEWBIE_10', 'SSR']
      : p.ssr >= PITY.SSR - 1 ? ['SSR_' + PITY.SSR, 'SSR']
      : p.sr >= 9 ? ['SR_10', 'SR'] : [null, 'R'];
    const tiers = RARITIES.slice(RARITY_RANK[floor]);
    const total = tiers.reduce((sum, r) => sum + BASE_RATES[r], 0);
    return { trigger, tiers: tiers.map(item => ({ item, share: BASE_RATES[item] / total })) };
  }

  function pick(rows, rng) {
    const roll = rng();
    let high = 0;
    for (const row of rows) {
      high += row.share;
      if (roll < high) return row.item;
    }
    return rows[rows.length - 1]?.item;
  }

  function rollOne(bannerId, gachaState, rng = Math.random) {
    const banner = BANNER_MAP.get(bannerId) || BANNERS[0];
    const p = gachaState.pity[banner.id] ||= { sr: 0, ssr: 0, ur: 0 };
    const { trigger: pityTrigger, tiers } = nextOdds(banner, gachaState);
    const rarity = pick(tiers, rng);
    const item = pick(itemWeights(banner, getPoolByRarity(banner)[rarity]), rng);
    p.sr++;
    p.ssr++;
    p.ur++;

    // Reset pity counters according to rolled tier
    const rank = RARITY_RANK[rarity];
    if (rank >= RARITY_RANK.SR) p.sr = 0;
    if (rank >= RARITY_RANK.SSR) {
      p.ssr = 0;
      if (banner.id === 'newbie') gachaState.newbieGotSsr = true;
    }
    if (rank >= RARITY_RANK.UR) p.ur = 0;

    if (banner.id === 'newbie') gachaState.newbiePulls = (Number(gachaState.newbiePulls) || 0) + 1;
    gachaState.totalPulls = (Number(gachaState.totalPulls) || 0) + 1;

    return { bannerId: banner.id, kind: banner.kind, rarity, pityTrigger, item };
  }

  function simulatePity(bannerId = 'standard', count = 300) {
    const mock = {
      pity: { [bannerId]: { sr: 0, ssr: 0, ur: 0 } },
      newbiePulls: 0,
      newbieGotSsr: false,
      totalPulls: 0,
    };
    let maxNoSr = 0, curNoSr = 0;
    let maxNoSsr = 0, curNoSsr = 0;
    let maxNoUr = 0, curNoUr = 0;
    const counts = { R: 0, SR: 0, SSR: 0, UR: 0, LR: 0 };
    for (let i = 0; i < count; i++) {
      const res = rollOne(bannerId, mock, Math.random);
      counts[res.rarity]++;
      const rk = RARITY_RANK[res.rarity];
      curNoSr = rk >= 1 ? 0 : curNoSr + 1;
      curNoSsr = rk >= 2 ? 0 : curNoSsr + 1;
      curNoUr = rk >= 3 ? 0 : curNoUr + 1;
      if (curNoSr > maxNoSr) maxNoSr = curNoSr;
      if (curNoSsr > maxNoSsr) maxNoSsr = curNoSsr;
      if (curNoUr > maxNoUr) maxNoUr = curNoUr;
    }
    return { count, counts, maxNoSr, maxNoSsr, maxNoUr };
  }

  function canAfford(banner, count, m) {
    const g = ensureGachaState(m);
    if (banner.isDailyFree) {
      if (count !== 1) return { ok: false, reason: 'dailyFreeDone' };
      if (g.dailyFreeLastDate === todayStr()) return { ok: false, reason: 'dailyFreeDone' };
      return { ok: true, payWith: 'free', amount: 0 };
    }
    if (banner.maxPulls > 0 && (g.newbiePulls + count) > banner.maxPulls) {
      return { ok: false, reason: 'newbieCapReached' };
    }
    const cfg = count === 10 ? banner.tenCost : banner.singleCost;
    if (!cfg) return { ok: false, reason: 'notEnoughSummonRes' };
    const tickets = Number(m.currencies?.[cfg.ticket]) || 0;
    if (tickets >= cfg.ticketQty) return { ok: true, payWith: cfg.ticket, amount: cfg.ticketQty };
    const stars = Number(m.stars) || 0;
    if (stars >= cfg.stars) return { ok: true, payWith: 'stars', amount: cfg.stars };
    // Never spend paidDiamonds while ENABLE_PAID_GACHA === false
    return { ok: false, reason: 'notEnoughSummonRes' };
  }

  async function executePull(bannerId, count) {
    const banner = BANNER_MAP.get(bannerId);
    if (!banner) return { error: 'Unknown banner' };
    // Only the two priced options exist. Anything else used to draw many times for one ticket.
    count = Number(count);
    if (count !== 1 && count !== 10) return { error: 'badCount' };
    let out = null;
    let errKey = null;

    await V3.mutate((m) => {
      const g = ensureGachaState(m);
      const check = canAfford(banner, count, m);
      if (!check.ok) { errKey = check.reason; return; }

      // Deduct cost (never touches paidDiamonds)
      if (check.payWith === 'free') {
        g.dailyFreeLastDate = todayStr();
      } else if (check.payWith === 'stars') {
        m.stars = Math.max(0, (Number(m.stars) || 0) - check.amount);
      } else {
        m.currencies[check.payWith] = Math.max(0, (Number(m.currencies[check.payWith]) || 0) - check.amount);
      }

      const results = [];
      for (let i = 0; i < count; i++) {
        const rolled = rollOne(banner.id, g, Math.random);
        const it = rolled.item;
        if (!it) continue;

        let entry;
        if (banner.kind === 'hero') {
          const alreadyOwned = m.owned.includes(it.id);
          if (!alreadyOwned) {
            m.owned.push(it.id);
            window.V3Heroes.ensureProg(m, it.id);
            entry = {
              id: 'gh_' + Date.now().toString(36) + '_' + i + '_' + Math.random().toString(36).slice(2, 6),
              at: Date.now(),
              banner: banner.id,
              kind: 'hero',
              itemId: it.id,
              nameZh: it.nameZh,
              nameEn: it.nameEn,
              rarity: it.rarity,
              isNew: true,
              shardsGained: 0,
              pityTrigger: rolled.pityTrigger,
            };
          } else {
            const dup = window.V3Heroes.addDuplicate(m, it.id);
            entry = {
              id: 'gh_' + Date.now().toString(36) + '_' + i + '_' + Math.random().toString(36).slice(2, 6),
              at: Date.now(),
              banner: banner.id,
              kind: 'hero',
              itemId: it.id,
              nameZh: it.nameZh,
              nameEn: it.nameEn,
              rarity: it.rarity,
              isNew: false,
              shardsGained: dup.shards,
              goldGained: dup.gold,
              shardHave: dup.have,
              shardNeed: dup.need,
              pityTrigger: rolled.pityTrigger,
            };
          }
        } else {
          // Weapon pull -> immediate 1:1 instance in me.v3Weapons
          const inst = window.V3Weapons
            ? window.V3Weapons.makeInstance(it.id)
            : { uid: 'wi_' + it.id + '_' + Date.now().toString(36) + '_' + i, weaponId: it.id, lv: 1, bt: 0, refine: 1, locked: false, at: Date.now() };
          const hadBefore = m.v3Weapons.some((w) => w.weaponId === it.id);
          m.v3Weapons.push(inst);
          entry = {
            id: 'gw_' + Date.now().toString(36) + '_' + i + '_' + Math.random().toString(36).slice(2, 6),
            at: Date.now(),
            banner: banner.id,
            kind: 'weapon',
            itemId: it.id,
            uid: inst.uid,
            nameZh: it.nameZh,
            nameEn: it.nameEn,
            rarity: it.rarity,
            isNew: !hadBefore,
            shardsGained: 0,
            pityTrigger: rolled.pityTrigger,
          };
        }

        results.push(entry);
        g.history.unshift(entry);
      }
      if (g.history.length > 200) g.history.length = 200;
      out = { ok: true, bannerId: banner.id, results };
    });

    if (errKey) {
      if (typeof notify === 'function') notify(t(errKey));
      return { error: errKey };
    }
    return out;
  }

  // One line for a duplicate: shards and progress to the next star, or gold at six stars.
  function dupText(r) {
    if (r.goldGained) return isEn() ? 'Max stars · +' + r.goldGained + ' Gold' : '已滿星 · 金幣 +' + r.goldGained;
    if (!r.shardsGained) return '';
    const ready = r.shardNeed && r.shardHave >= r.shardNeed;
    return (isEn() ? 'Shards +' : '碎片 +') + r.shardsGained + (r.shardNeed ? ' · ' + (ready ? (isEn() ? 'Star up ready!' : '可以升星！') : r.shardHave + '/' + r.shardNeed) : '');
  }

  // ---------- Summon sound ----------
  // wait: seconds of build-up. steps: when the circle jumps to a better colour. Both match the recordings (tools/film/summon_sound.py).
  const SUMMON = {
    R: { key: 'sr', wait: 1.6, steps: [] }, SR: { key: 'sr', wait: 1.6, steps: [0.95] }, SSR: { key: 'ssr', wait: 2.3, steps: [0.8, 1.5] },
    UR: { key: 'ur', wait: 2.8, steps: [0.75, 1.35, 2.0] }, LR: { key: 'lr', wait: 3.4, steps: [0.7, 1.25, 1.8, 2.45] },
  };
  const COLOUR_UP = ['R', 'SR', 'SSR', 'UR', 'LR'];
  let stopWait = null;
  const clip = (name, o) => window.DuelFXControl?.clip?.(name, o) || (() => {});
  const loadSounds = () => window.DuelFXControl?.loadClips?.(['sr', 'ssr', 'ur', 'lr'].flatMap((k) => ['sum-wait-' + k, 'sum-hit-' + k]));
  function hushWait(fade) { stopWait?.(fade); stopWait = null; }
  const hitSound = (rarity, from = 0) => clip('sum-hit-' + SUMMON[rarity].key, { gain: { SR: 1.4, R: 1.2 }[rarity] || 1.6, from, hush: 2 });

  // ---------- Summon Animation Overlay ----------
  let animOverlay = null;
  let animRaf = 0;

  function closeAnim() {
    hushWait();
    if (animRaf) { cancelAnimationFrame(animRaf); animRaf = 0; }
    if (animOverlay) { animOverlay.remove(); animOverlay = null; }
  }

  function itemArtHtml(entry) {
    if (entry.kind === 'hero' && window.V3Heroes) return window.V3Heroes.portraitHtml(entry.itemId, 'v3GachaArt', 1);
    if (entry.kind === 'pet' && window.V3Pets) return '<span class="pBig v3GachaArt">' + window.V3Pets.img(entry.itemId, entry.petLv || 1) + '</span>';
    if (entry.kind === 'weapon' && window.V3Weapons) return window.V3Weapons.weaponArtHtml(entry.itemId, 'v3GachaArt');
    return '';
  }

  function showSummonAnimation(results, onDone) {
    closeAnim();
    const top = results.reduce((best, r) => (RARITY_RANK[r.rarity] > RARITY_RANK[best.rarity] ? r : best), results[0]);
    const finalColor = RARITY_COLOR[top.rarity] || '#ffd452'; let topColor = finalColor;
    const highItems = results.filter((r) => RARITY_RANK[r.rarity] >= RARITY_RANK.SSR);
    const reduced = !!window.V3Settings?.get?.()?.reducedMotion;

    const ov = document.createElement('div');
    ov.id = 'v3GachaAnim';
    ov.className = 'v3GachaAnim';
    ov.innerHTML =
      '<canvas class="v3GachaCanvas"></canvas>' +
      '<div class="v3GachaStage">' +
        '<div class="v3GachaShowcase" hidden></div>' +
        '<div class="v3GachaResults" hidden></div>' +
      '</div>' +
      '<div class="v3GachaAnimBar">' +
        '<button type="button" class="v3Btn" data-v3gskip>' + esc(t('skipAnim')) + ' ⏭</button>' +
      '</div>';
    document.body.append(ov);
    animOverlay = ov;

    const cvs = ov.querySelector('.v3GachaCanvas');
    const ctx = cvs.getContext('2d');
    const showcaseEl = ov.querySelector('.v3GachaShowcase');
    const resultsEl = ov.querySelector('.v3GachaResults');
    const skipBtn = ov.querySelector('[data-v3gskip]');

    function resize() {
      cvs.width = Math.max(320, window.innerWidth);
      cvs.height = Math.max(320, window.innerHeight);
    }
    resize();

    let phase = reduced ? 'results' : 'circle'; // circle -> burst -> showcase -> results
    const { wait: CHARGE, steps } = SUMMON[top.rarity] || SUMMON.R; // seconds of build-up before the burst
    let lastHit = null;
    let t0 = performance.now();

    function renderResultsGrid() {
      phase = 'results';
      showcaseEl.hidden = true;
      resultsEl.hidden = false;
      skipBtn.hidden = true;
      const cards = results.map((r) => {
        const rc = RARITY_COLOR[r.rarity];
        const nm = isEn() ? r.nameEn : r.nameZh;
        const badge = r.isNew
          ? '<span class="v3NewBadge">' + esc(t('newTag')) + '</span>'
          : (r.shardsGained ? '<span class="v3ShardBadge">✨+' + r.shardsGained + '</span>' : '');
        return '<div class="v3GachaCard' + (results.length === 1 ? ' single' : ' many') + '" style="--rc:' + esc(rc) + '">' +
          '<div class="v3GachaCardArt">' + (r.kind === 'hero' && window.V3Heroes?.bustHtml ? window.V3Heroes.bustHtml(r.itemId, 'v3GachaBust', 1) : itemArtHtml(r)) + '<span class="v3RarTag" style="background:' + rc + '">' + r.rarity + '</span>' + badge + '</div>' +
          '<div class="v3GachaCardMeta"><b>' + esc(nm) + '</b><small>' + (r.kind === 'pet' ? '🐾 ' : r.kind === 'weapon' ? '🗡️ ' : '🛡️ ') + esc(r.petNote || dupText(r) || r.rarity) + '</small></div>' +
        '</div>';
      }).join('');
      resultsEl.innerHTML =
        '<h3>✦ ' + esc(t('summonResultTitle')) + ' (' + results.length + ') ✦</h3>' +
        '<div class="v3GachaResGrid">' + cards + '</div>' +
        '<div class="v3GachaResFoot"><button type="button" class="v3Gold" data-v3gdone>' + esc(t('close')) + '</button></div>';
      resultsEl.querySelector('[data-v3gdone]')?.addEventListener('click', () => {
        closeAnim();
        if (onDone) onDone();
      });
    }

    function showHighShowcase(idx) {
      if (idx >= highItems.length) { renderResultsGrid(); return; }
      phase = 'showcase';
      const r = highItems[idx];
      const rc = RARITY_COLOR[r.rarity];
      const nm = isEn() ? r.nameEn : r.nameZh;
      const sub = isEn() ? r.nameZh : r.nameEn;
      showcaseEl.hidden = false;
      if (idx) { lastHit?.(0.12); lastHit = hitSound(r.rarity, 0.6); } // the next hero gets an entrance too
      const hObj = r.kind === 'hero' ? window.V3Heroes?.getById?.(r.itemId) : null;
      const metaBadges = hObj
        ? '<div class="v3ShowBadges"><span>' + esc(window.V3Heroes.classLabel(hObj.classKey)) + '</span><span>' + esc(window.V3Heroes.elemLabel(hObj.element)) + '</span></div>'
        : '';
      const stars = { SSR: 3, UR: 4, LR: 5 }[r.rarity] || 3;
      const shift = r.kind === 'hero' ? (window.V3_ART_CENTER?.[r.itemId] || 0) : 0;
      const sparks = Array.from({ length: 14 }, (_, k) =>
        '<i style="--x:' + (8 + (k * 61) % 84) + '%;--d:' + (k * 0.23).toFixed(2) + 's;--s:' + (3 + (k % 4)) + 'px"></i>').join('');
      showcaseEl.innerHTML =
        '<div class="v3ShowCard v3ShowDramatic cdReveal r' + r.rarity + '" style="--rc:' + rc + ';--shift:' + shift + '%">' +
          '<div class="v3ShowRays" aria-hidden="true"></div>' +
          '<div class="cdPillar" aria-hidden="true"></div>' +
          '<div class="cdSparks" aria-hidden="true">' + sparks + '</div>' +
          '<span class="v3ShowRar" style="background:' + rc + '">' + r.rarity + ' ✦ ' + esc(isEn() ? 'FEATURED REVEAL' : '高稀有登場') + '</span>' +
          '<div class="cdStars" aria-label="' + stars + ' stars">' + '<b>★</b>'.repeat(stars) + '</div>' +
          '<div class="v3ShowArt">' + itemArtHtml(r) + '<div class="cdFlash" aria-hidden="true"></div></div>' +
          '<h2>' + esc(nm) + '</h2>' +
          '<p class="v3SubEn">' + esc(sub) + '</p>' +
          metaBadges +
          (dupText(r) ? '<p class="cdDup">' + (isEn() ? 'Duplicate · ' : '重複角色 · ') + esc(dupText(r)) + '</p>' : '') +
          '<button type="button" class="v3Gold v3ShowNextBtn" data-v3gnext>' + (idx + 1 < highItems.length ? (isEn() ? 'Next Reveal ▶' : '下一位登場 ▶') : esc(t('summonResultTitle'))) + '</button>' +
        '</div>';
      showcaseEl.querySelector('[data-v3gnext]')?.addEventListener('click', () => showHighShowcase(idx + 1));
    }

    skipBtn.addEventListener('click', () => { if (phase === 'circle') { hushWait(); hitSound(top.rarity); } renderResultsGrid(); });
    if (reduced) lastHit = hitSound(top.rarity); else stopWait = clip('sum-wait-' + SUMMON[top.rarity].key, { gain: top.rarity === 'R' ? 1.1 : 1.4, hush: 1 });

    if (reduced) {
      renderResultsGrid();
    }

    const particles = Array.from({ length: 44 }, (_, i) => ({
      a: (Math.PI * 2 * i) / 44,
      r: 180 + Math.random() * 140,
      sp: 0.7 + Math.random() * 1.4,
      sz: 2 + Math.random() * 3.5,
    }));

    function draw(now) {
      if (!animOverlay) return;
      const dt = (now - t0) / 1000;
      const w = cvs.width, h = cvs.height, cx = w / 2, cy = h / 2;
      const up = steps.filter((x) => dt >= x).length, since = up ? dt - steps[up - 1] : 9; // always starts blue; every jump may be the last
      topColor = phase === 'circle' ? RARITY_COLOR[COLOUR_UP[up]] : finalColor;
      const shown = phase === 'circle' ? COLOUR_UP[up] : top.rarity;
      ctx.clearRect(0, 0, w, h);

      // Deep cosmos backdrop
      const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.7);
      bg.addColorStop(0, shown === 'LR' ? 'rgba(130,45,190,0.45)' : 'rgba(20,30,68,0.92)');
      bg.addColorStop(1, 'rgba(6,10,24,0.97)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Rotating magic circle: swells on every colour jump, then holds its breath just before the burst
      const kick = phase === 'circle' && since < 0.35 ? 1 - since / 0.35 : 0, breath = phase === 'circle' && CHARGE - dt < 0.2 ? 0.82 : 1;
      const baseR = Math.min(w, h) * 0.24 * (1 + kick * 0.2) * breath;
      if (kick) {
        ctx.strokeStyle = topColor; ctx.lineWidth = 7 * kick + 1; ctx.globalAlpha = kick;
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(w, h) * (0.24 + (1 - kick) * 0.34), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(dt * 1.1);
      ctx.strokeStyle = topColor;
      ctx.globalAlpha = phase === 'results' ? 0.25 : 0.85;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, baseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 0.76, 0, Math.PI * 2);
      ctx.stroke();
      // Hexagram runes
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let v = 0; v < 3; v++) {
          const ang = (k * Math.PI / 3) + (v * Math.PI * 2 / 3);
          const x = Math.cos(ang) * baseR * 0.94;
          const y = Math.sin(ang) * baseR * 0.94;
          if (v === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      // Counter-rotating outer rune ring and a charge glow that grows until the burst
      if (phase === 'circle' || phase === 'burst') {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-dt * 0.7);
        ctx.strokeStyle = topColor; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 10]); ctx.beginPath(); ctx.arc(0, 0, baseR * 1.18, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.beginPath(); ctx.arc(Math.cos(a) * baseR * 1.18, Math.sin(a) * baseR * 1.18, 3, 0, Math.PI * 2); ctx.fillStyle = topColor; ctx.fill(); }
        ctx.restore();
        const charge = Math.min(1, dt / CHARGE);
        const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, baseR * (0.4 + charge * 0.8));
        glow.addColorStop(0, 'rgba(255,255,255,' + (0.15 + charge * 0.55) + ')'); glow.addColorStop(0.4, topColor); glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.35 + charge * 0.45; ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
      }
      // Embers drifting up behind the showcase card
      if (phase === 'showcase') {
        for (const p of particles) {
          const y = (h + 40) - ((now * 0.04 * p.sp + p.r * 3) % (h + 80));
          const x = cx + Math.cos(p.a) * Math.min(w * 0.48, p.r * 1.2) + Math.sin(now / 700 + p.a) * 14;
          ctx.globalAlpha = 0.55; ctx.fillStyle = top.rarity === 'LR' ? ('hsl(' + Math.round((now * 0.2 + p.a * 60) % 360) + ', 95%, 72%)') : topColor;
          ctx.beginPath(); ctx.arc(x, y, p.sz * 0.7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Energy convergence particles
      for (const p of particles) {
        const prog = phase === 'circle' ? Math.max(0, 1 - dt / CHARGE) : 0.15;
        const rad = p.r * prog + (phase === 'burst' ? (dt - CHARGE) * 420 : 0);
        const ang = p.a + dt * p.sp;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        ctx.fillStyle = shown === 'LR'
          ? ('hsl(' + Math.round((now * 0.2 + p.a * 60) % 360) + ', 95%, 72%)')
          : topColor;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(px, py, p.sz, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Phase transitions
      if (phase === 'circle' && dt >= CHARGE) {
        phase = 'burst'; hushWait(0.01); lastHit = hitSound(top.rarity);
        try { navigator.vibrate?.(highItems.length ? [30, 40, 60] : 25); } catch (_) {}
        if (!reduced) { ov.classList.remove('cdQuake'); void ov.offsetWidth; ov.classList.add('cdQuake'); }
      } else if (phase === 'burst') {
        const bProg = Math.min(1, (dt - CHARGE) / 0.6);
        // three shockwave rings
        for (let k = 0; k < 3; k++) {
          const q = Math.max(0, bProg - k * 0.15);
          if (!q) continue;
          ctx.strokeStyle = k === 1 ? '#ffffff' : topColor; ctx.lineWidth = 6 * (1 - q) + 1; ctx.globalAlpha = 1 - q;
          ctx.beginPath(); ctx.arc(cx, cy, baseR * (0.3 + q * 3), 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        const flash = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(w, h) * 0.7 * bProg);
        flash.addColorStop(0, '#ffffff');
        flash.addColorStop(0.35, topColor);
        flash.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = Math.max(0, 1 - bProg * 0.7);
        ctx.fillStyle = flash;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
        if (dt >= CHARGE + 0.65) {
          if (highItems.length > 0) showHighShowcase(0);
          else renderResultsGrid();
        }
      }

      animRaf = requestAnimationFrame(draw);
    }
    animRaf = requestAnimationFrame(draw);
  }

  // ---------- Main Gacha UI Modal ----------
  let gachaDlg = null;
  let activeBannerId = 'standard';
  let subView = 'main'; // main | history | rates

  function ensureDlg() {
    if (gachaDlg) return gachaDlg;
    gachaDlg = document.createElement('dialog');
    gachaDlg.id = 'v3GachaDlg';
    gachaDlg.className = 'v3Dlg';
    gachaDlg.addEventListener('click', (e) => { if (e.target === gachaDlg) gachaDlg.close(); });
    document.body.append(gachaDlg);
    return gachaDlg;
  }

  function renderBannerMain(banner, m, g) {
    const p = g.pity[banner.id] || { sr: 0, ssr: 0, ur: 0 };
    const srLeft = Math.max(1, 10 - p.sr);
    const newbiePity = banner.id === 'newbie' && !g.newbieGotSsr;
    const ssrLeft = Math.max(1, newbiePity ? 10 - g.newbiePulls : PITY.SSR - p.ssr);
    const urLeft = Math.max(1, PITY.UR - p.ur);

    const leadId = banner.featuredIds[0];
    const leadIsWpn = banner.kind === 'weapon';
    const leadObj = leadIsWpn ? window.V3Weapons?.getById?.(leadId) : window.V3Heroes?.getById?.(leadId);
    const promoted = leadObj && itemWeights(banner, getPoolByRarity(banner)[leadObj.rarity])
      .some(row => row.item.id === leadId && row.up);
    const leadName = leadObj ? (isEn() ? leadObj.nameEn : leadObj.nameZh) : t(banner.titleKey);
    const leadRar = leadObj?.rarity || 'SSR';
    const leadRc = RARITY_COLOR[leadRar] || '#ffd452';
    const leadArt = leadObj
      ? (leadIsWpn ? window.V3Weapons.weaponArtHtml(leadObj.id, 'v3BannerLeadImg') : window.V3Heroes.portraitHtml(leadObj.id, 'v3BannerLeadImg', 1))
      : '';
    const subChips = banner.featuredIds.slice(1).map((fid) => {
      const obj = leadIsWpn ? window.V3Weapons?.getById?.(fid) : window.V3Heroes?.getById?.(fid);
      if (!obj) return '';
      return '<span class="v3BannerSubChip" style="--rc:' + RARITY_COLOR[obj.rarity] + '"><b style="color:' + RARITY_COLOR[obj.rarity] + '">' + obj.rarity + '</b> ' + esc(isEn() ? obj.nameEn : obj.nameZh) + '</span>';
    }).join('');
    const mates = leadIsWpn ? [] : banner.featuredIds.slice(1, 3);
    const trioHtml = leadObj && !leadIsWpn
      ? '<div class="cdTrio" style="--rc:' + leadRc + '">' +
          mates.map((id, k) => window.V3Heroes.portraitHtml(id, 'cdTrioMate m' + k)).join('') + window.V3Heroes.portraitHtml(leadObj.id, 'cdTrioLead') +
          '<span class="v3BannerTag" style="background:' + leadRc + '">' + leadRar + ' · ' + esc(promoted ? (isEn() ? 'RATE UP' : '機率提升') : (isEn() ? 'Spotlight' : '精選展示')) + '</span>' +
          '<div class="cdTrioName"><small>' + esc(t(banner.titleKey)) + '</small><h3>' + esc(leadName) + '</h3>' + (subChips ? '<div class="v3BannerSubs">' + subChips + '</div>' : '') + '</div>' +
        '</div>' : '';
    const pityBar = (r, now, max, left) => '<div class="cdPity" style="--rc:' + RARITY_COLOR[r] + '"><b>' + r + '</b><span role="img" aria-label="' + now + '/' + max + '"><i style="width:' + Math.min(100, now / max * 100) + '%"></i></span><small>' + (isEn() ? 'in ' + left + ' or less' : '最多再 ' + left + ' 抽') + '</small></div>';
    const featuredHtml = trioHtml ||
      '<div class="v3GachaShowcaseBanner" style="--accent:' + banner.accent + ';--rc:' + leadRc + '">' +
        '<div class="v3BannerBgGlow" aria-hidden="true"></div>' +
        '<div class="v3BannerArtWrap">' + leadArt + '</div>' +
        '<div class="v3BannerInfo">' +
          '<span class="v3BannerTag" style="background:' + leadRc + '">' + leadRar + ' · ' + esc(promoted ? (isEn() ? 'RATE UP' : '機率提升') : (isEn() ? 'Spotlight' : '精選展示')) + '</span>' +
          '<h3 class="v3BannerTitle">' + esc(t(banner.titleKey)) + '</h3>' +
          '<div class="v3BannerLeadName">' + esc(leadName) + '</div>' +
          (subChips ? '<div class="v3BannerSubs">' + subChips + '</div>' : '') +
        '</div>' +
      '</div>';

    const c = m.currencies || {};
    const tKey = banner.kind === 'weapon' ? 'weaponTickets' : 'heroTickets';
    const tImg = '<img class="cdIco" src="ui/' + (banner.kind === 'weapon' ? 'weapon' : 'hero') + 'ticket.svg?v=1" alt=""> ', gImg = '<img class="cdIco" src="ui/gem.svg?v=1" alt=""> ';
    const ticketCount = Number(c[tKey]) || 0;

    let actionBtns = '';
    if (banner.isDailyFree) {
      const done = g.dailyFreeLastDate === todayStr();
      actionBtns = '<button type="button" class="v3Gold v3PullBtn" data-v3pull="1"' + (done ? ' disabled' : '') + '>' +
        (done ? '✓ ' + esc(t('dailyFreeDone')) : '✨ ' + esc(t('pullFreeDaily'))) + '</button>';
    } else {
      const capped = banner.maxPulls > 0 && g.newbiePulls >= banner.maxPulls;
      const can10 = !(banner.maxPulls > 0 && g.newbiePulls + 10 > banner.maxPulls);
      const sCost = banner.singleCost;
      const tCost = banner.tenCost;
      const sLabel = ticketCount >= sCost.ticketQty ? (tImg + sCost.ticketQty) : (gImg + sCost.stars);
      const tLabel = ticketCount >= tCost.ticketQty ? (tImg + tCost.ticketQty) : (gImg + tCost.stars);
      actionBtns =
        '<button type="button" class="v3DarkPull v3PullBtn" data-v3pull="1"' + (capped ? ' disabled' : '') + '><b>' + esc(t('pull1')) + '</b><small>' + sLabel + '</small></button>' +
        '<button type="button" class="v3Gold v3PullBtn" data-v3pull="10"' + (!can10 ? ' disabled' : '') + '><b>' + esc(t('pull10')) + '</b><small>' + tLabel + '</small></button>';
    }

    const extraRule = banner.hasInheritance
      ? '<p class="v3Note v3GachaRule">🔁 ' + esc(t('limitedInheritRule')) + '</p>'
      : banner.id === 'newbie'
        ? '<p class="v3Note v3GachaRule">🌱 ' + esc(t('newbieDesc')) + ' (' + g.newbiePulls + ' / ' + banner.maxPulls + ')</p>'
        : '';

    return '<div class="v3GachaHero" style="--accent:' + banner.accent + '">' +
      '<div class="v3GachaTopMeta">' +
        '<span><img class="cdIco" src="ui/gem.svg?v=1" alt=""> ' + esc(t('stars')) + ' <b>' + (m.stars || 0).toLocaleString() + '</b></span>' +
        '<span><img class="cdIco" src="ui/' + (banner.kind === 'weapon' ? 'weapon' : 'hero') + 'ticket.svg?v=1" alt=""> ' + esc(t(tKey)) + ' <b>' + ticketCount + '</b></span>' +
      '</div>' +
      '<div class="v3GachaFeatRow">' + featuredHtml + '</div>' +
      extraRule +
      '<div class="v3PityBox">' +
        '<b>' + esc(t('pityProgress')) + '</b>' +
        pityBar('SR', p.sr, 10, srLeft) + (newbiePity ? pityBar('SSR', g.newbiePulls, 10, ssrLeft) : pityBar('SSR', p.ssr, PITY.SSR, ssrLeft)) + pityBar('UR', p.ur, PITY.UR, urLeft) +
      '</div>' +
      '<div class="v3GachaActions">' + actionBtns + '</div>' +
      '<div class="v3GachaSubBar">' +
        '<button type="button" class="v3MiniBtn" data-v3gsub="history">📜 ' + esc(t('gachaHistory')) + ' (' + g.history.length + ')</button>' +
        '<button type="button" class="v3MiniBtn" data-v3gsub="rates">📊 ' + esc(t('gachaRates')) + '</button>' +
      '</div>' +
      '<p class="v3Note v3GachaRateNote">' + esc(t('gachaTestNotice', { rates: RARITIES.map(r => r + ' ' + pct(BASE_RATES[r])).join(' / ') })) + '</p>' +
    '</div>';
  }

  function renderHistory(g) {
    const rows = g.history.slice(0, 80).map((h) => {
      const rc = RARITY_COLOR[h.rarity] || '#fff';
      const b = BANNER_MAP.get(h.banner);
      const dt = new Date(h.at).toLocaleString();
      return '<div class="v3Item">' +
        '<div class="v3ItemMain"><b><span class="v3RarInline" style="color:' + esc(rc) + '">[' + esc(h.rarity) + ']</span> ' + esc(isEn() ? h.nameEn : h.nameZh) + '</b>' +
        '<small>' + esc(b ? t(b.titleKey) : h.banner) + ' · ' + esc(dt) + (h.shardsGained ? ' · ✨+' + h.shardsGained : h.isNew ? ' · NEW' : '') + '</small></div>' +
      '</div>';
    }).join('');
    return '<div class="v3ActBar"><button type="button" class="v3Btn" data-v3gsub="main">◀ ' + esc(t('back')) + '</button><h3>📜 ' + esc(t('gachaHistory')) + ' (' + g.history.length + ')</h3></div>' +
      (rows ? '<div class="v3List v3GachaScroll">' + rows + '</div>' : '<p class="v3Note">' + esc(t('noPullHistory')) + '</p>');
  }

  function renderRates(banner, g) {
    const byR = getPoolByRarity(banner);
    const { trigger, tiers } = nextOdds(banner, g);
    const pct = n => (n * 100).toFixed(4) + '%';
    const tierRows = RARITIES.slice().reverse().map(r => {
      const rows = itemWeights(banner, byR[r]);
      const next = tiers.find(x => x.item === r)?.share || 0;
      const names = rows.map(({ item, up, share }) =>
        '<span class="v3RateChip' + (up ? ' up' : '') + '">' + esc(isEn() ? item.nameEn : item.nameZh) +
        ' <small>' + pct(BASE_RATES[r] * share) + (trigger ? ' → ' + pct(next * share) : '') + '</small></span>'
      ).join('');
      return '<div class="v3RateTier"><div class="v3RateHead"><b style="color:' + RARITY_COLOR[r] + '">' +
        r + ' · ' + pct(BASE_RATES[r]) + (trigger ? ' → ' + pct(next) : '') + '</b><small>× ' + rows.length +
        '</small></div><div class="v3RateList">' + names + '</div></div>';
    }).join('');
    return '<div class="v3ActBar"><button type="button" class="v3Btn" data-v3gsub="main">◀ ' + esc(t('back')) + '</button><h3>📊 ' + esc(t('gachaRates')) + ' · ' + esc(t(banner.titleKey)) + '</h3></div>' +
      '<p class="v3Note">' + esc(t('gachaTestNotice', { rates: RARITIES.map(r => r + ' ' + pct(BASE_RATES[r])).join(' / ') })) + '</p>' +
      (trigger ? '<p class="v3Note">' + (isEn() ? 'Base → Next pull (pity)' : '基礎機率 → 下一抽保底機率') + '</p>' : '') +
      (banner.hasInheritance ? '<p class="v3Note">🔁 ' + esc(t('limitedInheritRule')) + '</p>' : '') +
      '<div class="v3GachaScroll">' + tierRows + '</div>';
  }

  function renderModal() {
    const dlg = ensureDlg();
    const m = getMe();
    if (!m) return;
    const g = ensureGachaState(m);
    const banner = BANNER_MAP.get(activeBannerId) || BANNERS[0];

    const mainTabLabels = {
      standard: isEn() ? 'Standard' : (window.V3I18n?.lang === 'ja' ? '恒常' : window.V3I18n?.lang === 'ko' ? '상시' : '常駐'),
      limited: isEn() ? 'Limited' : (window.V3I18n?.lang === 'ja' ? '限定' : window.V3I18n?.lang === 'ko' ? '한정' : '限定'),
      weapon: isEn() ? 'Weapons' : '武器',
      pet: isEn() ? 'Pets' : '寵物'
    };
    const petTab = activeBannerId === 'pet' && window.V3Pets;
    const tabs = ['standard', 'limited', 'weapon', 'pet'].map((bid) =>
      '<button type="button" class="v3TabBtn' + (bid === (petTab ? 'pet' : banner.id) ? ' on' : '') + '" data-v3gban="' + bid + '">' + esc(mainTabLabels[bid]) + '</button>'
    ).join('');

    const body = petTab ? window.V3Pets.summonHtml() : subView === 'history'
      ? renderHistory(g)
      : subView === 'rates'
        ? renderRates(banner, g)
        : renderBannerMain(banner, m, g);

    dlg.innerHTML =
      '<div class="v3Panel v3Wide cdStagePanel" tabindex="-1" autofocus>' +
        '<div class="v3PanelHead"><h2>' + esc(t('gachaTitle')) + '</h2><button type="button" class="v3Close" data-v3gx aria-label="' + esc(t('close')) + '">✕</button></div>' +
        '<div class="v3PanelBody">' +
          '<div class="v3Tabs v3GachaTabs">' + tabs + '</div>' +
          body +
        '</div>' +
      '</div>';

    if (!dlg.open) dlg.showModal();

    dlg.querySelector('[data-v3gx]')?.addEventListener('click', () => dlg.close());
    dlg.querySelectorAll('[data-v3gban]').forEach((btn) => btn.addEventListener('click', () => {
      activeBannerId = btn.dataset.v3gban;
      subView = 'main';
      renderModal();
    }));
    dlg.querySelectorAll('[data-v3gsub]').forEach((btn) => btn.addEventListener('click', () => {
      subView = btn.dataset.v3gsub;
      renderModal();
    }));
    dlg.querySelectorAll('[data-v3pull]').forEach((btn) => btn.addEventListener('click', async () => {
      const cnt = Number(btn.dataset.v3pull) || 1;
      const res = await executePull(banner.id, cnt);
      if (res && res.ok && res.results.length) {
        dlg.close();
        showSummonAnimation(res.results, () => open(banner.id));
      }
    }));
  }

  function open(bannerId) {
    try { window.MoonGuideUpdate?.(); } catch (_) {}
    if (bannerId && (bannerId === 'pet' || BANNER_MAP.has(bannerId))) activeBannerId = bannerId;
    subView = 'main'; loadSounds();
    renderModal();
  }

  window.V3Gacha = {
    __show: showSummonAnimation, // test hook: play the reveal for a given result list
    BANNERS,
    BASE_RATES,
    PITY,
    rollHero: (rng = Math.random) => { const pool = getPoolByRarity(BANNERS[0]); return pick(itemWeights(BANNERS[0], pool[pick(RARITIES.map((item) => ({ item, share: BASE_RATES[item] })), rng)]), rng).id; },
    open,
    executePull,
    simulatePity,
    _rollOne: rollOne,
    closeAnim,
  };
})();
