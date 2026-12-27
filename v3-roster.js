'use strict';
/* Active hero roster (50 of 100). Only these appear in the gacha, hero list, codex and as random opponents.
   The other heroes' data is kept for story scenes; a save that owns one is exchanged by retireOldHeroes below.
   To bring a hero back, add its id here. */
window.V3_ACTIVE_HEROES = [0, 1, 2, 3, 4, 8, 9, 10, 13, 18, 19, 20, 21, 24, 29, 32, 34, 35, 37, 38, 39, 41, 46, 49, 50, 55, 57, 60, 62, 63, 64, 66, 67, 68, 69, 70, 78, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99];

/* Heroes outside the 50 leave a save: each owned one becomes an active hero of the same rarity (same class when
   possible, one the player does not have yet), and level, stars, shards, card mastery, relic and weapon move along. */
window.retireOldHeroes = (me) => {
  const all = window.V3_HEROES_DATA || [], by = new Map(all.map((h) => [h.id, h])), active = new Set(window.V3_ACTIVE_HEROES);
  const old = (id) => by.has(Number(id)) && !active.has(Number(id));
  me.owned = (me.owned || []).map(Number);
  const gone = me.owned.filter(old), map = { ...(me.heroSwap || {}) }, obj = (k) => (me[k] && typeof me[k] === 'object' ? me[k] : (me[k] = {}));
  const pickFor = (id) => {
    const h = by.get(id), same = all.filter((x) => active.has(x.id) && x.rarity === h.rarity);
    const free = same.filter((x) => !me.owned.includes(x.id));
    const from = free.length ? free : same;
    return { to: (from.find((x) => x.classKey === h.classKey) || from[id % from.length]).id, isNew: free.length > 0 };
  };
  const swaps = [];
  for (const id of gone) {
    const { to, isNew } = pickFor(id), prog = obj('v3Heroes'), xp = obj('xp'), mats = obj('materials'), a = prog[id];
    map[id] = to; swaps.push([id, to]);
    me.owned = me.owned.filter((x) => x !== id);
    if (isNew) {
      me.owned.push(to);
      if (a) prog[to] = a;
    } else {
      // Every hero of that rarity is already here: keep the better upgrades and pay the copy out as shards.
      const b = window.V3Heroes?.ensureProg(me, to) || (prog[to] ||= {});
      if (a) {
        for (const k of ['lv', 'bt', 'star', 'gear', 'awake', 'affinity']) b[k] = Math.max(Number(b[k]) || 0, Number(a[k]) || 0);
        b.shards = (Number(b.shards) || 0) + (Number(a.shards) || 0);
        if (!b.weaponUid) b.weaponUid = a.weaponUid || null;
      }
      window.V3Heroes?.addDuplicate(me, to);
    }
    if (prog[to]?.shards) mats['shard_' + to] = prog[to].shards;
    xp[to] = Math.max(Number(xp[to]) || 0, Number(xp[id]) || 0);
    delete prog[id]; delete xp[id]; delete mats['shard_' + id];
    for (const k of [0, 1, 2]) {
      const m = me.mastery, n = m?.['c' + id + '_' + k];
      if (n) { m['c' + to + '_' + k] = (m['c' + to + '_' + k] || 0) + n; delete m['c' + id + '_' + k]; }
    }
    const sk = me.shop?.equippedSkins;
    if (sk?.[id]) { sk[to] ||= sk[id]; delete sk[id]; }
    const eq = me.relics?.equip;
    if (eq?.[id]) { if (!eq[to]) eq[to] = eq[id]; delete eq[id]; }
  }
  // Leftover shards of old heroes (never owned) and signature weapons follow the same rule.
  const target = (id) => map[id] ?? pickFor(Number(id)).to;
  for (const w of me.v3Weapons || []) {
    const id = Number(String(w?.weaponId).slice(1));
    if (old(id)) w.weaponId = 'w' + target(id);
  }
  if (Array.isArray(me.v3Team)) me.v3Team = [...new Set(me.v3Team.map((id) => (old(id) ? map[id] : Number(id))))].filter((id) => me.owned.includes(id));
  if (Object.keys(map).length) me.heroSwap = map;
  if (swaps.length) {
    me.heroSwapNew = [...(me.heroSwapNew || []), ...swaps];
    try {
      const st = window.PlatformSDK?.storage, sel = Number(st?.get('cd-hero', null) ?? JSON.parse(localStorage.getItem('cd-hero')));
      if (map[sel] !== undefined) { st?.set?.('cd-hero', map[sel]); localStorage.setItem('cd-hero', JSON.stringify(map[sel])); }
    } catch (_) {}
  }
  return swaps;
};
