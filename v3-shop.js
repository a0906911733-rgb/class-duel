'use strict';
/* Class Duel V3.0 — Phase 8: Commercial-Ready Shop & Simulated Recharge System
 * STRICT GUARD: ENABLE_REAL_PAYMENTS === false, ENABLE_PAID_GACHA === false.
 * All USD & Paid-Diamond transactions are 100% simulated test-currency flows.
 * Zero dark patterns: no fake timers, no misleading discount claims, no hidden odds.
 */
(function () {
  const V3 = window.ClassDuelV3;
  const t = (k, v) => (window.V3I18n ? window.V3I18n.t(k, v) : k);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lang = () => (window.V3I18n ? window.V3I18n.lang : 'zh-Hant');
  const loc = (obj) => (obj ? (obj[lang()] || obj['zh-Hant'] || obj.en || '') : '');

  const todayStr = () => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const monthKey = () => todayStr().slice(0, 7);

  // ---------- Configurable Product Catalog (Candidate Dev Parameters) ----------
  const CATALOG = Object.freeze({
    version: V3.VERSION,
    realPaymentsEnabled: false,
    paidGachaEnabled: false,
    currencyNote: 'Candidate development catalog. All USD prices are test-mode simulation entries only.',

    topups: [
      { id: 'topup_099', category: 'topup', priceUsd: 0.99, currency: 'usd_sim', cost: 0.99, diamonds: 60,
        name: { 'zh-Hant': '微光鑽石袋（60 測試鑽）', 'zh-Hans': '微光钻石袋（60 测试钻）', en: 'Glimmer Diamond Pouch (60 Test)', ja: '微光ダイヤ袋（60テスト）', ko: '미광 다이아 주머니 (60 테스트)' },
        desc: { 'zh-Hant': '獲得 60 付費鑽石（測試模擬）', 'zh-Hans': '获得 60 付费钻石（测试模拟）', en: 'Grants 60 Test Paid Diamonds', ja: 'テスト有償ダイヤ 60 を獲得', ko: '테스트 유료 다이아 60 지급' } },
      { id: 'topup_499', category: 'topup', priceUsd: 4.99, currency: 'usd_sim', cost: 4.99, diamonds: 300,
        name: { 'zh-Hant': '星輝鑽石箱（300 測試鑽）', 'zh-Hans': '星辉钻石箱（300 测试钻）', en: 'Starlight Diamond Box (300 Test)', ja: '星輝ダイヤ箱（300テスト）', ko: '별빛 다이아 상자 (300 테스트)' },
        desc: { 'zh-Hant': '獲得 300 付費鑽石（測試模擬）', 'zh-Hans': '获得 300 付费钻石（测试模拟）', en: 'Grants 300 Test Paid Diamonds', ja: 'テスト有償ダイヤ 300 を獲得', ko: '테스트 유료 다이아 300 지급' } },
      { id: 'topup_999', category: 'topup', priceUsd: 9.99, currency: 'usd_sim', cost: 9.99, diamonds: 680,
        name: { 'zh-Hant': '蒼穹鑽石匣（680 測試鑽）', 'zh-Hans': '苍穹钻石匣（680 测试钻）', en: 'Azure Diamond Casket (680 Test)', ja: '蒼穹ダイヤ匣（680テスト）', ko: '창공 다이아 함 (680 테스트)' },
        desc: { 'zh-Hant': '獲得 680 付費鑽石（測試模擬）', 'zh-Hans': '获得 680 付费钻石（测试模拟）', en: 'Grants 680 Test Paid Diamonds', ja: 'テスト有償ダイヤ 680 を獲得', ko: '테스트 유료 다이아 680 지급' } },
      { id: 'topup_1999', category: 'topup', priceUsd: 19.99, currency: 'usd_sim', cost: 19.99, diamonds: 1480,
        name: { 'zh-Hant': '銀月鑽石庫（1,480 測試鑽）', 'zh-Hans': '银月钻石库（1,480 测试钻）', en: 'Silver Moon Vault (1,480 Test)', ja: '銀月ダイヤ庫（1,480テスト）', ko: '은월 다이아 금고 (1,480 테스트)' },
        desc: { 'zh-Hant': '獲得 1,480 付費鑽石（測試模擬）', 'zh-Hans': '获得 1,480 付费钻石（测试模拟）', en: 'Grants 1,480 Test Paid Diamonds', ja: 'テスト有償ダイヤ 1,480 を獲得', ko: '테스트 유료 다이아 1,480 지급' } },
      { id: 'topup_4999', category: 'topup', priceUsd: 49.99, currency: 'usd_sim', cost: 49.99, diamonds: 3880,
        name: { 'zh-Hant': '王庭鑽石寶庫（3,880 測試鑽）', 'zh-Hans': '王庭钻石宝库（3,880 测试钻）', en: 'Royal Treasury (3,880 Test)', ja: '王庭ダイヤ宝庫（3,880テスト）', ko: '왕정 다이아 보물고 (3,880 테스트)' },
        desc: { 'zh-Hant': '獲得 3,880 付費鑽石（測試模擬）', 'zh-Hans': '获得 3,880 付费钻石（测试模拟）', en: 'Grants 3,880 Test Paid Diamonds', ja: 'テスト有償ダイヤ 3,880 を獲得', ko: '테스트 유료 다이아 3,880 지급' } },
      { id: 'topup_9999', category: 'topup', priceUsd: 99.99, currency: 'usd_sim', cost: 99.99, diamonds: 8080,
        name: { 'zh-Hant': '聖月秘庫（8,080 測試鑽）', 'zh-Hans': '圣月秘库（8,080 测试钻）', en: 'Sacred Moon Hoard (8,080 Test)', ja: '聖月秘庫（8,080テスト）', ko: '성월 비고 (8,080 테스트)' },
        desc: { 'zh-Hant': '獲得 8,080 付費鑽石（測試模擬）', 'zh-Hans': '获得 8,080 付费钻石（测试模拟）', en: 'Grants 8,080 Test Paid Diamonds', ja: 'テスト有償ダイヤ 8,080 を獲得', ko: '테스트 유료 다이아 8,080 지급' } }
    ],

    passes: [
      { id: 'monthly_card', category: 'pass', priceUsd: 4.99, currency: 'usd_sim', cost: 4.99, days: 30, immediateDiamonds: 300, dailyStars: 100, dailyGold: 500,
        name: { 'zh-Hant': '月光祝福月卡（30日）', 'zh-Hans': '月光祝福月卡（30日）', en: 'Moonlight Monthly Card (30d)', ja: '月光祝福パス（30日）', ko: '달빛 축복 월정액 (30일)' },
        desc: { 'zh-Hant': '立即獲得 300 測試鑽石，並連續 30 天每日可領取 100 星石 + 500 金幣。', 'zh-Hans': '立即获得 300 测试钻石，并连续 30 天每日可领取 100 星石 + 500 金币。', en: 'Instant 300 Test Diamonds + claim 100 Starstones & 500 Gold daily for 30 days.', ja: '即時300テストダイヤ＋30日間毎日100星石＆500ゴールド受取可能。', ko: '즉시 300 테스트 다이아 + 30일간 매일 100 별석 & 500 골드 수령.' } },
      { id: 'battle_pass', category: 'pass', priceUsd: 9.99, currency: 'usd_sim', cost: 9.99,
        tiers: [
          { lv: 1, reqPlayerLv: 1, rewards: { gold: 1000, weaponOre: 20 } },
          { lv: 2, reqPlayerLv: 1, rewards: { stars: 120, heroTickets: 2 } },
          { lv: 3, reqPlayerLv: 2, rewards: { weaponCore: 6, weaponTickets: 2 } },
          { lv: 4, reqPlayerLv: 3, rewards: { stars: 200, gold: 2000 } },
          { lv: 5, reqPlayerLv: 4, rewards: { heroTickets: 3, weaponTickets: 3, weaponCore: 10 } }
        ],
        name: { 'zh-Hant': '星輝戰鬥通行證', 'zh-Hans': '星辉战斗通行证', en: 'Starlight Battle Pass', ja: '星輝バトルパス', ko: '별빛 배틀패스' },
        desc: { 'zh-Hant': '解鎖 5 階冒險獎勵（金幣、星石、召喚券與武器養成素材），免費主線仍可完整通關。', 'zh-Hans': '解锁 5 阶冒险奖励（金币、星石、召唤券与武器养成素材），免费主线仍可完整通关。', en: 'Unlocks 5 progression reward tiers (Gold, Starstones, Tickets, Weapon Materials).', ja: '5段階の冒険報酬（ゴールド、星石、召喚券、武器素材）を解放。', ko: '5단계 모험 보상(골드, 별석, 소환권, 무기 소재)을 해금합니다.' } },
      { id: 'starter_pack', category: 'pass', priceUsd: 0.99, currency: 'usd_sim', cost: 0.99, oneTime: true,
        rewards: { gold: 1500, weaponOre: 25, weaponCore: 6, heroTickets: 3, weaponTickets: 3 },
        name: { 'zh-Hant': '冒險者新手禮包（限購 1 次）', 'zh-Hans': '冒险者新手礼包（限购 1 次）', en: 'Adventurer Starter Pack (1x)', ja: '冒険者スターターパック（1回限）', ko: '모험가 스타터 팩 (1회 한정)' },
        desc: { 'zh-Hant': '金幣×1500、精煉礦石×25、突破核心×6、角色券×3、武器券×3。', 'zh-Hans': '金币×1500、精炼矿石×25、突破核心×6、角色券×3、武器券×3。', en: '1,500 Gold, 25 Weapon Ore, 6 Weapon Cores, 3 Hero Tickets, 3 Weapon Tickets.', ja: 'ゴールド×1500、精錬鉱×25、突破コア×6、キャラ券×3、武器券×3。', ko: '골드×1500, 제련 광석×25, 돌파 코어×6, 영웅권×3, 무기권×3.' } }
    ],

    skins: [
      { id: 'skin_silver_moon', category: 'skin', currency: 'stars', cost: 120, altDiamonds: 60, accent: '#b7dcff', filter: 'drop-shadow(0 0 18px rgba(140,210,255,.85)) saturate(1.15)',
        name: { 'zh-Hant': '銀月禮服', 'zh-Hans': '银月礼服', en: 'Silver Moon Regalia', ja: '銀月の礼服', ko: '은월 예복' },
        desc: { 'zh-Hant': '純外觀：為主畫面主角賦予銀月光環與霜藍星輝。', 'zh-Hans': '纯外观：为主画面主角赋予银月光环与霜蓝星辉。', en: 'Cosmetic only: Silver moonlight aura on your main hero.', ja: '純外観：メインキャラに銀月の光環を付与。', ko: '순수 외형: 메인 영웅에게 은월 오라 부여.' } },
      { id: 'skin_champagne_gold', category: 'skin', currency: 'paidDiamonds', cost: 180, accent: '#ffd46e', filter: 'drop-shadow(0 0 20px rgba(255,212,110,.9)) contrast(1.06)',
        name: { 'zh-Hant': '曜金王庭戰甲', 'zh-Hans': '曜金王庭战甲', en: 'Champagne Royal Armor', ja: '曜金王庭アーマー', ko: '요금 왕정 갑주' },
        desc: { 'zh-Hant': '純外觀：香檳金聖輝護光與王庭紋章特效。', 'zh-Hans': '纯外观：香槟金圣辉护光与王庭纹章特效。', en: 'Cosmetic only: Champagne gold radiant halo.', ja: '純外観：シャンパンゴールドの聖輝エフェクト。', ko: '순수 외형: 샴페인 골드 성휘 오라.' } },
      { id: 'skin_starry_violet', category: 'skin', currency: 'stars', cost: 150, accent: '#c58bff', filter: 'drop-shadow(0 0 20px rgba(190,120,255,.9)) hue-rotate(8deg)',
        name: { 'zh-Hant': '星空紫幻衣', 'zh-Hans': '星空紫幻衣', en: 'Starry Violet Mantle', ja: '星空紫のマント', ko: '별빛 보라 망토' },
        desc: { 'zh-Hant': '純外觀：星空紫流光與虛空微塵環繞。', 'zh-Hans': '纯外观：星空紫流光与虚空微尘环绕。', en: 'Cosmetic only: Cosmic violet shimmer aura.', ja: '純外観：星空紫のオーラエフェクト。', ko: '순수 외형: 별빛 보라빛 오라.' } },
      { id: 'skin_crimson_shrine', category: 'skin', currency: 'paidDiamonds', cost: 240, accent: '#ff7066', filter: 'drop-shadow(0 0 20px rgba(255,100,90,.88)) saturate(1.2)',
        name: { 'zh-Hant': '緋紅神殿祭裝', 'zh-Hans': '绯红神殿祭装', en: 'Crimson Shrine Vestment', ja: '緋紅神殿の祭服', ko: '진홍 신전 제복' },
        desc: { 'zh-Hant': '純外觀：熾紅火蓮光暈與神殿金邊。', 'zh-Hans': '纯外观：炽红火莲光晕与神殿金边。', en: 'Cosmetic only: Crimson temple glow.', ja: '純外観：緋紅の神殿オーラ。', ko: '순수 외형: 진홍빛 신전 오라.' } },
      { id: 'skin_emerald_grove', category: 'skin', currency: 'stars', cost: 100, accent: '#52e3a4', filter: 'drop-shadow(0 0 18px rgba(82,227,164,.85))',
        name: { 'zh-Hant': '翡翠秘境旅裝', 'zh-Hans': '翡翠秘境旅装', en: 'Emerald Grove Attire', ja: '翡翠秘境の旅装', ko: '에메랄드 비경 여행복' },
        desc: { 'zh-Hant': '純外觀：森林翠光與精靈葉影特效。', 'zh-Hans': '纯外观：森林翠光与精灵叶影特效。', en: 'Cosmetic only: Forest emerald shimmer.', ja: '純外観：翠光の精霊オーラ。', ko: '순수 외형: 숲의 에메랄드 빛 오라.' } },
      { id: 'skin_aurora_blade', category: 'skin', currency: 'paidDiamonds', cost: 300, accent: '#72f5ff', filter: 'drop-shadow(0 0 22px rgba(114,245,255,.95)) brightness(1.06)',
        name: { 'zh-Hant': '極光蒼穹禮裝（限定外觀）', 'zh-Hans': '极光苍穹礼装（限定外观）', en: 'Aurora Sky Formal (Limited Look)', ja: '極光蒼穹フォーマル（限定外観）', ko: '오로라 창공 예장 (한정 외형)' },
        desc: { 'zh-Hant': '純外觀：極光幻彩光幕，不影響任何戰鬥數值。', 'zh-Hans': '纯外观：极光幻彩光幕，不影响任何战斗数值。', en: 'Cosmetic only: Aurora prismatic glow; zero stat advantage.', ja: '純外観：極光オーラ（ステータス補正なし）。', ko: '순수 외형: 오로라 광채 (전투 능력치 변화 없음).' } }
    ],

    weaponAppearances: [
      { id: 'wapp_star_rune', category: 'weaponAppearance', currency: 'stars', cost: 90, color: '#7ec8ff',
        name: { 'zh-Hant': '星輝刃紋', 'zh-Hans': '星辉刃纹', en: 'Starlight Rune Etching', ja: '星輝の刃紋', ko: '별빛 룬 각인' },
        desc: { 'zh-Hant': '純外觀：為武器加上蒼藍星紋光芒。', 'zh-Hans': '纯外观：为武器加上苍蓝星纹光芒。', en: 'Cosmetic: Azure starlight blade glow.', ja: '外観：武器に蒼藍の星紋光を追加。', ko: '외형: 무기에 푸른 별빛 문양 추가.' } },
      { id: 'wapp_gilded_crest', category: 'weaponAppearance', currency: 'paidDiamonds', cost: 120, color: '#ffd46e',
        name: { 'zh-Hant': '曜金銘刻', 'zh-Hans': '曜金铭刻', en: 'Gilded Royal Crest', ja: '曜金の銘刻', ko: '요금 왕실 각인' },
        desc: { 'zh-Hant': '純外觀：香檳金流光刃面。', 'zh-Hans': '纯外观：香槟金流光刃面。', en: 'Cosmetic: Champagne gold blade luster.', ja: '外観：シャンパンゴールドの刃光。', ko: '외형: 샴페인 골드 검신 광택.' } },
      { id: 'wapp_void_flame', category: 'weaponAppearance', currency: 'paidDiamonds', cost: 160, color: '#c47dff',
        name: { 'zh-Hant': '虛空紫焰', 'zh-Hans': '虚空紫焰', en: 'Void Violet Flame', ja: '虚空の紫炎', ko: '공허의 보라 불꽃' },
        desc: { 'zh-Hant': '純外觀：纏繞紫黑色虛空炎光。', 'zh-Hans': '纯外观：缠绕紫黑色虚空炎光。', en: 'Cosmetic: Swirling violet void flame.', ja: '外観：虚空の紫炎エフェクト。', ko: '외형: 보라빛 공허 화염 효과.' } },
      { id: 'wapp_frost_glass', category: 'weaponAppearance', currency: 'stars', cost: 110, color: '#8ff6ff',
        name: { 'zh-Hant': '寒霜琉璃', 'zh-Hans': '寒霜琉璃', en: 'Frost Crystal Sheen', ja: '寒霜の琉璃', ko: '서리 유리 광택' },
        desc: { 'zh-Hant': '純外觀：清透冰晶折射質感。', 'zh-Hans': '纯外观：清透冰晶折射质感。', en: 'Cosmetic: Crystalline frost refraction.', ja: '外観：氷晶の透明感エフェクト。', ko: '외형: 맑은 얼음 결정 광채.' } }
    ],

    battleFx: [
      { id: 'bfx_eclipse', category: 'battleFx', currency: 'stars', cost: 100, color: '#b47aff',
        name: { 'zh-Hant': '月蝕斬擊特效', 'zh-Hans': '月蚀斩击特效', en: 'Lunar Eclipse Slash FX', ja: '月蝕スラッシュ演出', ko: '월식 참격 이펙트' },
        desc: { 'zh-Hant': '純視覺：戰鬥與主畫面套用月蝕紫金光效。', 'zh-Hans': '纯视觉：战斗与主画面套用月蚀紫金光效。', en: 'Visual FX: Eclipse violet-gold aura theme.', ja: '視覚演出：月蝕の紫金テーマを適用。', ko: '시각 효과: 월식 보라-금빛 테마 적용.' } },
      { id: 'bfx_stardust', category: 'battleFx', currency: 'stars', cost: 100, color: '#7ee6ff',
        name: { 'zh-Hant': '星塵爆裂特效', 'zh-Hans': '星尘爆裂特效', en: 'Stardust Burst FX', ja: 'スターダスト演出', ko: '스타더스트 폭발 이펙트' },
        desc: { 'zh-Hant': '純視覺：星塵粒子與高對比冷光邊框。', 'zh-Hans': '纯视觉：星尘粒子与高对比冷光边框。', en: 'Visual FX: Cool stardust shimmer theme.', ja: '視覚演出：星塵の冷光テーマを適用。', ko: '시각 효과: 별먼지 빛 테마 적용.' } },
      { id: 'bfx_thunder', category: 'battleFx', currency: 'paidDiamonds', cost: 150, color: '#ffe066',
        name: { 'zh-Hant': '雷霆領域特效', 'zh-Hans': '雷霆领域特效', en: 'Thunder Domain FX', ja: '雷霆領域演出', ko: '뇌정 영역 이펙트' },
        desc: { 'zh-Hant': '純視覺：金白雷紋戰鬥視覺風格。', 'zh-Hans': '纯视觉：金白雷纹战斗视觉风格。', en: 'Visual FX: Golden lightning battle theme.', ja: '視覚演出：黄金雷紋のバトルテーマ。', ko: '시각 효과: 황금 번개 전투 테마.' } },
      { id: 'bfx_seraph', category: 'battleFx', currency: 'paidDiamonds', cost: 180, color: '#fff0b3',
        name: { 'zh-Hant': '聖光羽翼特效', 'zh-Hans': '圣光羽翼特效', en: 'Sacred Wings FX', ja: '聖光ウイング演出', ko: '성광 날개 이펙트' },
        desc: { 'zh-Hant': '純視覺：柔暖聖光光暈與羽輝氛圍。', 'zh-Hans': '纯視覺：柔暖圣光光晕与羽辉氛围。', en: 'Visual FX: Warm radiant halo atmosphere.', ja: '視覚演出：柔らかな聖光ハロー演出。', ko: '시각 효과: 따스한 성광 후광 테마.' } }
    ],

    materials: [
      { id: 'mat_gold_pouch', category: 'material', currency: 'stars', cost: 40, rewards: { gold: 1500 },
        name: { 'zh-Hant': '金幣補給袋（1,500 金幣）', 'zh-Hans': '金币补给袋（1,500 金币）', en: 'Gold Supply Pouch (1,500 Gold)', ja: 'ゴールド補給袋（1,500G）', ko: '골드 보급 주머니 (1,500 골드)' },
        desc: { 'zh-Hant': '角色升級與武器強化用日常金幣。', 'zh-Hans': '角色升级与武器强化用日常金币。', en: 'Daily gold for hero & weapon upgrades.', ja: 'キャラ・武器強化用のゴールド。', ko: '영웅 및 무기 강화용 골드.' } },
      { id: 'mat_weapon_ore', category: 'material', currency: 'stars', cost: 50, rewards: { weaponOre: 30 },
        name: { 'zh-Hant': '武器精煉礦石包（×30）', 'zh-Hans': '武器精炼矿石包（×30）', en: 'Weapon Ore Bundle (×30)', ja: '武器精錬鉱パック（×30）', ko: '무기 제련 광석 팩 (×30)' },
        desc: { 'zh-Hant': '用於提升專屬武器等級。', 'zh-Hans': '用于提升专属武器等级。', en: 'Used to level up signature weapons.', ja: '専用武器のレベル強化に使用。', ko: '전용 무기 레벨업에 사용.' } },
      { id: 'mat_weapon_core', category: 'material', currency: 'stars', cost: 70, rewards: { weaponCore: 8 },
        name: { 'zh-Hant': '武器突破核心組（×8）', 'zh-Hans': '武器突破核心组（×8）', en: 'Weapon Core Set (×8)', ja: '武器突破コアセット（×8）', ko: '무기 돌파 코어 세트 (×8)' },
        desc: { 'zh-Hant': '用於專屬武器階級突破。', 'zh-Hans': '用于专属武器阶级突破。', en: 'Used for weapon tier breakthroughs.', ja: '専用武器の限界突破に使用。', ko: '전용 무기 돌파에 사용.' } },
      { id: 'mat_hero_ticket', category: 'material', currency: 'stars', cost: 50, rewards: { heroTickets: 1 },
        name: { 'zh-Hant': '角色召喚券（×1）', 'zh-Hans': '角色召唤券（×1）', en: 'Hero Summon Ticket (×1)', ja: 'キャラ召喚券（×1）', ko: '영웅 소환권 (×1)' },
        desc: { 'zh-Hant': '可用於常駐或限定角色卡池單抽。', 'zh-Hans': '可用于常驻或限定角色卡池单抽。', en: '1 pull on Standard or Limited Hero banner.', ja: '恒常・限定キャラガチャ1回分。', ko: '상시 또는 한정 영웅 소환 1회.' } },
      { id: 'mat_weapon_ticket', category: 'material', currency: 'stars', cost: 50, rewards: { weaponTickets: 1 },
        name: { 'zh-Hant': '武器召喚券（×1）', 'zh-Hans': '武器召唤券（×1）', en: 'Weapon Summon Ticket (×1)', ja: '武器召喚券（×1）', ko: '무기 소환권 (×1)' },
        desc: { 'zh-Hant': '可用於專屬武器卡池單抽。', 'zh-Hans': '可用于专属武器卡池单抽。', en: '1 pull on the Signature Weapon banner.', ja: '専用武器ガチャ1回分。', ko: '전용 무기 소환 1회.' } },
      { id: 'mat_stamina', category: 'material', currency: 'stars', cost: 30, rewards: { stamina: 60 },
        name: { 'zh-Hant': '月露體力藥水（+60 體力）', 'zh-Hans': '月露体力药水（+60 体力）', en: 'Moondew Stamina Elixir (+60)', ja: '月露スタミナ薬（+60）', ko: '달이슬 스태미나 물약 (+60)' },
        desc: { 'zh-Hant': '立即補充 60 點冒險體力。', 'zh-Hans': '立即补充 60 点冒险体力。', en: 'Instantly restores 60 adventure stamina.', ja: '冒険スタミナを即時60回復。', ko: '모험 스태미나 60 즉시 회복.' } }
    ],

    avatars: [
      { id: 'ava_crescent', category: 'avatar', currency: 'gold', cost: 300, bg: '#13224a', accent: '#ffe18c', symbol: '🌙',
        name: { 'zh-Hant': '銀月紋章頭像', 'zh-Hans': '银月纹章头像', en: 'Silver Crescent Emblem', ja: '銀月紋章アイコン', ko: '은월 문장 아바타' } },
      { id: 'ava_dragon', category: 'avatar', currency: 'stars', cost: 60, bg: '#2b1228', accent: '#ff7d6b', symbol: '🐉',
        name: { 'zh-Hant': '蒼龍印記頭像', 'zh-Hans': '苍龙印记头像', en: 'Dragon Seal Avatar', ja: '蒼龍の印アイコン', ko: '창룡 인장 아바타' } },
      { id: 'ava_astrolabe', category: 'avatar', currency: 'stars', cost: 80, bg: '#1a1542', accent: '#a88bff', symbol: '✦',
        name: { 'zh-Hant': '秘法星盤頭像', 'zh-Hans': '秘法星盘头像', en: 'Arcane Astrolabe Avatar', ja: '秘法星盤アイコン', ko: '비법 성반 아바타' } },
      { id: 'ava_sanctuary', category: 'avatar', currency: 'paidDiamonds', cost: 90, bg: '#2c2210', accent: '#ffd46e', symbol: '⚜',
        name: { 'zh-Hant': '聖殿之翼頭像', 'zh-Hans': '圣殿之翼头像', en: 'Sanctuary Wings Avatar', ja: '聖殿の翼アイコン', ko: '성전의 날개 아바타' } },
      { id: 'ava_void_eye', category: 'avatar', currency: 'paidDiamonds', cost: 120, bg: '#160d29', accent: '#e47bff', symbol: '👁',
        name: { 'zh-Hant': '虛空之眼頭像', 'zh-Hans': '虚空之眼头像', en: 'Void Eye Avatar', ja: '虚空の瞳アイコン', ko: '공허의 눈 아바타' } }
    ],

    backgrounds: [
      { id: 'bg_deep_cosmos', category: 'background', currency: 'gold', cost: 400, css: 'linear-gradient(135deg, #0b1838 0%, #1d2f6f 55%, #3c2468 100%)', border: '#7ec8ff',
        name: { 'zh-Hant': '深藍星穹名片背景', 'zh-Hans': '深蓝星穹名片背景', en: 'Deep Cosmos Card BG', ja: '深藍星穹プロフィール背景', ko: '심해 별하늘 프로필 배경' } },
      { id: 'bg_obsidian_throne', category: 'background', currency: 'stars', cost: 70, css: 'linear-gradient(135deg, #10121c 0%, #262236 50%, #4d3a1f 100%)', border: '#ffd46e',
        name: { 'zh-Hant': '黑曜王座名片背景', 'zh-Hans': '黑曜王座名片背景', en: 'Obsidian Throne Card BG', ja: '黒曜王座プロフィール背景', ko: '흑요석 왕좌 프로필 배경' } },
      { id: 'bg_champagne_hall', category: 'background', currency: 'stars', cost: 90, css: 'linear-gradient(135deg, #2b2112 0%, #5c431f 50%, #291c3d 100%)', border: '#ffe599',
        name: { 'zh-Hant': '香檳聖殿名片背景', 'zh-Hans': '香槟圣殿名片背景', en: 'Champagne Hall Card BG', ja: 'シャンパン聖殿背景', ko: '샴페인 성전 프로필 배경' } },
      { id: 'bg_violet_sea', category: 'background', currency: 'paidDiamonds', cost: 100, css: 'linear-gradient(135deg, #1c0f38 0%, #4d227a 55%, #192d5e 100%)', border: '#d99bff',
        name: { 'zh-Hant': '紫夜月海名片背景', 'zh-Hans': '紫夜月海名片背景', en: 'Violet Moonsea Card BG', ja: '紫夜月海プロフィール背景', ko: '보랏빛 달바다 프로필 배경' } },
      { id: 'bg_emerald_sanctum', category: 'background', currency: 'gold', cost: 500, css: 'linear-gradient(135deg, #0b2620 0%, #165445 55%, #132a47 100%)', border: '#66f0bc',
        name: { 'zh-Hant': '翠光秘境名片背景', 'zh-Hans': '翠光秘境名片背景', en: 'Emerald Sanctum Card BG', ja: '翠光秘境プロフィール背景', ko: '에메랄드 비경 프로필 배경' } }
    ]
  });

  const firstPack = {
    id: 'first_topup_099', category: 'first_topup', currency: 'usd_sim', cost: 0.99,
    name: { 'zh-Hant': '首儲破冰禮包', en: 'First Top-Up Pack' },
    heroId: 78, weaponId: 'w78', rewards: { stars: 300, gold: 2000 }
  };
  const ALL_ITEMS = [firstPack,
    ...CATALOG.topups, ...CATALOG.passes, ...CATALOG.skins,
    ...CATALOG.weaponAppearances, ...CATALOG.battleFx,
    ...CATALOG.materials, ...CATALOG.avatars, ...CATALOG.backgrounds
  ];
  const ITEM_MAP = new Map(ALL_ITEMS.map((it) => [it.id, it]));

  // In-flight idempotency guard
  const inFlightOrders = new Set();

  function me() { return V3?.me?.() || (typeof S !== 'undefined' ? S?.me : null) || {}; }
  function ensureShop(m) {
    if (!m.shop || typeof m.shop !== 'object') m.shop = {};
    const s = m.shop;
    if (!Array.isArray(s.transactions)) s.transactions = [];
    if (!Array.isArray(s.skins)) s.skins = [];
    if (!s.equippedSkins || typeof s.equippedSkins !== 'object') s.equippedSkins = {};
    if (!Array.isArray(s.weaponAppearances)) s.weaponAppearances = [];
    if (!Array.isArray(s.battleFx)) s.battleFx = [];
    if (!Array.isArray(s.avatars)) s.avatars = [];
    if (!Array.isArray(s.backgrounds)) s.backgrounds = [];
    if (!s.monthlySpentUsd || typeof s.monthlySpentUsd !== 'object') s.monthlySpentUsd = {};
    if (!Array.isArray(s.refundRequests)) s.refundRequests = [];
    if (!m.currencies || typeof m.currencies !== 'object') m.currencies = { gold: m.coins || 0, stars: m.stars || 0, paidDiamonds: 0, heroTickets: 5, weaponTickets: 5 };
    if (!m.materials || typeof m.materials !== 'object') m.materials = {};
    return s;
  }

  function transactionMonth(tx) {
    if (tx.month) return tx.month;
    const d = new Date(tx.at);
    return Number.isFinite(d.getTime()) ? d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') : monthKey();
  }

  // V3.4 used a separate, unmetered first-purchase record. Convert once,
  // preserving the receipt, existing rewards and any later refund.
  // Weapon looks and battle effects changed nothing on screen, so they are off sale until they really work.
  const RETIRED = new Set(['weaponAppearance', 'battleFx']);
  // Anyone who bought one gets the price back once, by mail. Paid diamonds come back as Starstones, the only kind still in use.
  function returnRetired(m, s) {
    const ids = [...s.weaponAppearances, ...s.battleFx]; if (!ids.length) return;
    const back = { stars: 0, gold: 0 };
    for (const id of ids) {
      const it = ITEM_MAP.get(id), tx = s.transactions.find((x) => x?.itemId === id && x.status !== 'returned'); if (!it && !tx) continue;
      const cost = Number(tx?.cost ?? it?.cost) || 0, cur = tx?.currency || it?.currency;
      if (cur === 'gold') back.gold += cost; else back.stars += cur === 'paidDiamonds' ? Math.round(cost * 0.15) * 10 : cost;
      if (tx) tx.status = 'returned';
    }
    s.weaponAppearances = []; s.battleFx = []; s.equippedWeaponAppearance = null; s.equippedBattleFx = null;
    if (!Array.isArray(m.mail)) m.mail = [];
    m.mail.unshift({ id: 'fx_refund_' + Date.now(), kind: 'fxRefund', claimed: false, rewards: Object.fromEntries(Object.entries(back).filter(([, v]) => v)), at: Date.now() });
  }

  function normalizeOrders(m) {
    const s = ensureShop(m);
    returnRetired(m, s);
    syncMonthly(m);
    for (const tx of s.transactions) {
      if (tx?.itemId !== firstPack.id) continue;
      s.firstTopupClaimed = true;
      if (tx.currency === 'usd_sim' && tx.itemName && tx.cost != null && tx.status) continue;
      const missingCharge = tx.currency == null && tx.cost == null;
      const month = transactionMonth(tx);
      const cost = Number(tx.cost ?? tx.priceUsd) || firstPack.cost;
      Object.assign(tx, {
        itemName: tx.itemName || loc(tx.name) || loc(firstPack.name), category: firstPack.category,
        cost, month, currency: 'usd_sim', grantedDiamonds: 0, simulated: true,
        status: tx.refundedAt ? 'refunded_sim' : tx.status || 'completed_sim'
      });
      if (missingCharge && tx.status === 'completed_sim') {
        s.monthlySpentUsd[month] = Math.round(((Number(s.monthlySpentUsd[month]) || 0) + cost) * 100) / 100;
      }
    }
    // Old first orders could add hero 78 before the player ever opened the armory.
    if (s.firstTopupClaimed && !m.starterWeaponsGranted && m.starterWeaponHeroId == null) {
      m.starterWeaponHeroId = m.owned?.[0] === firstPack.heroId ? 0 : (m.owned?.[0] ?? 0);
    }
  }

  function makeOrderId(itemId) {
    const rnd = Math.random().toString(36).slice(2, 7).toUpperCase();
    return 'SIM-' + todayStr().replace(/-/g, '') + '-' + itemId.slice(0, 6).toUpperCase() + '-' + rnd;
  }

  function currencyLabel(cur, cost) {
    if (cur === 'usd_sim') return 'US$' + Number(cost).toFixed(2) + ' (' + t('shopPaidCurrency') + ')';
    if (cur === 'paidDiamonds') return '💠 ' + cost;
    if (cur === 'stars') return '💎 ' + cost;
    if (cur === 'gold') return '🪙 ' + cost;
    return String(cost);
  }

  function getBalance(m, cur) {
    if (cur === 'gold') return Number(m.coins) || 0;
    if (cur === 'stars') return Number(m.stars) || 0;
    if (cur === 'paidDiamonds') return Number(m.currencies?.paidDiamonds) || 0;
    return 0;
  }

  function isOwned(m, item) {
    const s = m.shop || {};
    if (item.category === 'skin') return Array.isArray(s.skins) && s.skins.includes(item.id);
    if (item.category === 'weaponAppearance') return Array.isArray(s.weaponAppearances) && s.weaponAppearances.includes(item.id);
    if (item.category === 'battleFx') return Array.isArray(s.battleFx) && s.battleFx.includes(item.id);
    if (item.category === 'avatar') return Array.isArray(s.avatars) && s.avatars.includes(item.id);
    if (item.category === 'background') return Array.isArray(s.backgrounds) && s.backgrounds.includes(item.id);
    if (item === firstPack) return !!s.firstTopupClaimed;
    if (item.id === 'starter_pack') return !!s.starterPackBought;
    if (item.id === 'battle_pass') return !!s.battlePass?.active;
    return false;
  }

  function grantRewards(m, rw) {
    if (!rw) return;
    ensureShop(m);
    if (rw.gold) m.coins = (Number(m.coins) || 0) + rw.gold;
    if (rw.stars) m.stars = (Number(m.stars) || 0) + rw.stars;
    if (rw.paidDiamonds) m.currencies.paidDiamonds = (Number(m.currencies.paidDiamonds) || 0) + rw.paidDiamonds;
    if (rw.heroTickets) m.currencies.heroTickets = (Number(m.currencies.heroTickets) || 0) + rw.heroTickets;
    if (rw.weaponTickets) m.currencies.weaponTickets = (Number(m.currencies.weaponTickets) || 0) + rw.weaponTickets;
    if (rw.weaponOre) m.materials.weaponOre = (Number(m.materials.weaponOre) || 0) + rw.weaponOre;
    if (rw.weaponCore) m.materials.weaponCore = (Number(m.materials.weaponCore) || 0) + rw.weaponCore;
    if (rw.stamina) {
      if (!m.stamina) m.stamina = { cur: 60, max: 60 };
      m.stamina.cur = (Number(m.stamina.cur) || 0) + rw.stamina;
    }
  }

  /** Idempotent simulated purchase execution. Never triggers real payments. */
  async function executeOrder(orderId, itemId) {
    // Hard safety guard
    if (window.ENABLE_REAL_PAYMENTS !== false) window.ENABLE_REAL_PAYMENTS = false;
    const item = ITEM_MAP.get(itemId);
    if (!item || RETIRED.has(item.category)) return { ok: false, reason: 'unknown_item' };
    if (!orderId || inFlightOrders.has(orderId)) return { ok: false, duplicate: true, reason: 'duplicate_order' };

    inFlightOrders.add(orderId);
    let outcome = { ok: false, reason: 'unknown' };
    try {
      await V3.mutate((m) => {
        const s = ensureShop(m);
        // Duplicate-order idempotency check against persisted transactions
        if (s.transactions.some((tx) => tx.orderId === orderId)) {
          outcome = { ok: false, duplicate: true, reason: 'duplicate_order' };
          return;
        }
        // Parental lock blocks USD simulation & paid diamond purchases
        if (s.parentalLock && (item.currency === 'usd_sim' || item.currency === 'paidDiamonds')) {
          outcome = { ok: false, reason: 'parental_lock' };
          return;
        }
        // Monthly simulated USD spending limit check
        if (item.currency === 'usd_sim' && Number(s.spendingLimit) > 0) {
          const mk = monthKey();
          const spent = Number(s.monthlySpentUsd[mk]) || 0;
          if (spent + item.cost > Number(s.spendingLimit) + 1e-6) {
            outcome = { ok: false, reason: 'spending_limit', limit: s.spendingLimit };
            return;
          }
        }
        // Ownership / one-time guard
        if (isOwned(m, item) && item.category !== 'topup' && item.category !== 'material' && item.id !== 'monthly_card') {
          outcome = { ok: false, reason: 'already_owned' };
          return;
        }
        if (item === firstPack && window.V3Weapons?.getById(item.weaponId)?.ownerHeroId !== item.heroId) {
          outcome = { ok: false, reason: 'missing_weapon' };
          return;
        }
        // Never sell stamina to someone who has no room for it.
        if (item.rewards?.stamina && (Number(m.stamina?.cur) || 0) >= 60) {
          outcome = { ok: false, reason: 'stamina_full' };
          return;
        }
        // Balance check for in-game currencies
        if (item.currency !== 'usd_sim') {
          const bal = getBalance(m, item.currency);
          if (bal < item.cost) {
            outcome = { ok: false, reason: 'insufficient_balance' };
            return;
          }
          if (item.currency === 'gold') m.coins = bal - item.cost;
          else if (item.currency === 'stars') m.stars = bal - item.cost;
          else if (item.currency === 'paidDiamonds') m.currencies.paidDiamonds = bal - item.cost;
        } else {
          const mk = monthKey();
          s.monthlySpentUsd[mk] = Math.round(((Number(s.monthlySpentUsd[mk]) || 0) + item.cost) * 100) / 100;
        }

        // Grant item
        let grantedDiamonds = 0;
        if (item === firstPack) {
          // Remember which signature weapon the player qualified for before this order.
          if (!m.starterWeaponsGranted) m.starterWeaponHeroId = m.owned[0] ?? 0;
          m.v3Weapons.push(window.V3Weapons.makeInstance(item.weaponId));
          if (!m.owned.includes(item.heroId)) m.owned.push(item.heroId);
          window.V3Heroes.ensureProg(m, item.heroId);
          s.firstTopupClaimed = true;
          grantRewards(m, item.rewards);
        } else if (item.category === 'topup') {
          m.currencies.paidDiamonds = (Number(m.currencies.paidDiamonds) || 0) + item.diamonds;
          grantedDiamonds = item.diamonds;
        } else if (item.id === 'monthly_card') {
          m.currencies.paidDiamonds = (Number(m.currencies.paidDiamonds) || 0) + item.immediateDiamonds;
          grantedDiamonds = item.immediateDiamonds;
          // Days belong to the order that paid for them (see syncMonthly), so one refund never touches another card.
          s.monthlyCard = { active: true, daysLeft: 0, loose: 0, ...(s.monthlyCard || {}) };
        } else if (item.id === 'battle_pass') {
          s.battlePass = { active: true, claimedTiers: [] };
        } else if (item.id === 'starter_pack') {
          s.starterPackBought = true;
          grantRewards(m, item.rewards);
        } else if (item.category === 'skin') {
          if (!s.skins.includes(item.id)) s.skins.push(item.id);
        } else if (item.category === 'weaponAppearance') {
          if (!s.weaponAppearances.includes(item.id)) s.weaponAppearances.push(item.id);
        } else if (item.category === 'battleFx') {
          if (!s.battleFx.includes(item.id)) s.battleFx.push(item.id);
        } else if (item.category === 'avatar') {
          if (!s.avatars.includes(item.id)) s.avatars.push(item.id);
        } else if (item.category === 'background') {
          if (!s.backgrounds.includes(item.id)) s.backgrounds.push(item.id);
        } else if (item.category === 'material') {
          grantRewards(m, item.rewards);
        }

        s.transactions.unshift({
          orderId,
          itemId: item.id,
          itemName: loc(item.name),
          category: item.category,
          currency: item.currency,
          cost: item.cost,
          grantedDiamonds, month: monthKey(),
          ...(item.id === 'monthly_card' ? { daysLeft: item.days, days: item.days } : {}),
          simulated: true,
          status: 'completed_sim',
          at: Date.now()
        });
        if (s.transactions.length > 100) s.transactions = s.transactions.filter((tx, i) => i < 100 || tx.daysLeft > 0 || (tx.itemId === 'battle_pass' && tx.status === 'completed_sim'));
        syncMonthly(m);
        outcome = { ok: true, orderId, itemId: item.id };
      });
    } finally {
      inFlightOrders.delete(orderId);
    }
    applyCosmeticsToDocument();
    return outcome;
  }

  // The card's days are the sum of what every paid order still has left, plus days from very old saves without an order.
  function syncMonthly(m) {
    const s = m.shop, c = s?.monthlyCard;
    const cards = (s?.transactions || []).filter((tx) => tx.itemId === 'monthly_card' && tx.status === 'completed_sim');
    if (c && cards.some((tx) => !Number.isInteger(tx.daysLeft))) { // saves from before V4 only kept one total: newest orders own the days
      let rest = Math.max(0, Math.floor(Number(c.daysLeft) || 0));
      for (const tx of cards) { tx.days = tx.days || 30; tx.daysLeft = Math.min(tx.days, rest); rest -= tx.daysLeft; }
      c.loose = rest;
    } else if (c && c.loose == null) c.loose = cards.length ? 0 : Math.max(0, Math.floor(Number(c.daysLeft) || 0));
    if (!c) return;
    c.daysLeft = cards.reduce((a, tx) => a + tx.daysLeft, 0) + (c.loose || 0);
    c.active = c.daysLeft > 0;
  }

  // days: for a monthly card, give back only this many unused days. Leave it out for a full refund.
  async function requestRefund(orderId, days) {
    let ok = false;
    await V3.mutate((m) => {
      const s = ensureShop(m);
      const tx = s.transactions.find((x) => x.orderId === orderId);
      if (!tx || tx.status !== 'completed_sim' || tx.currency !== 'usd_sim') return;
      let share = 1; // how much of the order goes back
      if (tx.itemId === 'monthly_card') {
        syncMonthly(m);
        if (days != null) {
          if (!Number.isInteger(days) || days <= 0 || days > tx.daysLeft) return;
          if (days < tx.daysLeft) { share = days / tx.days; tx.daysLeft -= days; tx.refundedDays = (tx.refundedDays || 0) + days; }
        }
        if (share === 1) tx.daysLeft = 0;
      }
      if (share === 1) { tx.status = 'refunded_sim'; tx.refundedAt = Date.now(); }
      if (tx.itemId === 'battle_pass' && !s.transactions.some((x) => x !== tx && x.itemId === 'battle_pass' && x.status === 'completed_sim') && s.battlePass) s.battlePass.active = false;
      const gone = share === 1 ? tx.grantedDiamonds : Math.floor(tx.grantedDiamonds * share);
      if (gone > 0) {
        m.currencies.paidDiamonds = Math.max(0, (Number(m.currencies.paidDiamonds) || 0) - gone);
        tx.grantedDiamonds -= gone;
      }
      const cash = Math.round((share === 1 ? tx.cost - (tx.refundedCash || 0) : tx.cost * share) * 100) / 100;
      tx.refundedCash = Math.round(((tx.refundedCash || 0) + cash) * 100) / 100;
      if (tx.itemId === 'monthly_card') syncMonthly(m);
      const mk = transactionMonth(tx);
      if (s.monthlySpentUsd[mk]) {
        s.monthlySpentUsd[mk] = Math.max(0, Math.round((s.monthlySpentUsd[mk] - cash) * 100) / 100);
      }
      s.refundRequests.unshift({ orderId, at: Date.now(), reason: 'simulated_user_request' });
      ok = true;
    });
    return ok;
  }

  async function claimMonthlyDaily() {
    let claimed = false;
    await V3.mutate((m) => {
      const s = ensureShop(m);
      syncMonthly(m);
      if (!s.monthlyCard || !s.monthlyCard.active || s.monthlyCard.daysLeft <= 0) return;
      if (s.monthlyCard.lastClaim === todayStr()) return;
      const def = ITEM_MAP.get('monthly_card');
      grantRewards(m, { stars: def.dailyStars, gold: def.dailyGold });
      s.monthlyCard.lastClaim = todayStr();
      // Use up the oldest card first.
      const tx = s.transactions.filter((x) => x.itemId === 'monthly_card' && x.status === 'completed_sim' && x.daysLeft > 0).at(-1);
      if (s.monthlyCard.loose > 0) s.monthlyCard.loose--; else if (tx) tx.daysLeft--;
      syncMonthly(m);
      claimed = true;
    });
    return claimed;
  }

  async function claimBattlePassTier(lv) {
    let claimed = false;
    await V3.mutate((m) => {
      const s = ensureShop(m);
      if (!s.battlePass?.active) return;
      if (!Array.isArray(s.battlePass.claimedTiers)) s.battlePass.claimedTiers = [];
      if (s.battlePass.claimedTiers.includes(lv)) return;
      const bp = ITEM_MAP.get('battle_pass');
      const tier = bp.tiers.find((x) => x.lv === lv);
      if (!tier || V3.playerLevel(m) < tier.reqPlayerLv) return;
      grantRewards(m, tier.rewards);
      s.battlePass.claimedTiers.push(lv);
      claimed = true;
    });
    return claimed;
  }

  async function toggleEquip(category, itemId) {
    let equipped = false;
    await V3.mutate((m) => {
      const s = ensureShop(m);
      if (category === 'skin') {
        const hid = window.V3Home?.mainHero?.() ?? 0;
        if (s.equippedSkins[hid] === itemId) { delete s.equippedSkins[hid]; equipped = false; }
        else { s.equippedSkins[hid] = itemId; equipped = true; }
      } else if (category === 'weaponAppearance') {
        if (s.equippedWeaponAppearance === itemId) { s.equippedWeaponAppearance = null; equipped = false; }
        else { s.equippedWeaponAppearance = itemId; equipped = true; }
      } else if (category === 'battleFx') {
        if (s.equippedBattleFx === itemId) { s.equippedBattleFx = null; equipped = false; }
        else { s.equippedBattleFx = itemId; equipped = true; }
      } else if (category === 'avatar') {
        if (s.equippedAvatar === itemId) { s.equippedAvatar = null; equipped = false; }
        else { s.equippedAvatar = itemId; equipped = true; }
      } else if (category === 'background') {
        if (s.equippedBackground === itemId) { s.equippedBackground = null; equipped = false; }
        else { s.equippedBackground = itemId; equipped = true; }
      }
    });
    applyCosmeticsToDocument();
    return equipped;
  }

  // ---------- Cosmetic Visual Helpers (used by v3-home.js & document.body) ----------
  function getAvatarSvg(avatarId) {
    const it = ITEM_MAP.get(avatarId);
    if (!it || it.category !== 'avatar') return null;
    return '<svg class="v3ShopAvaSvg" viewBox="0 0 48 48" width="36" height="36" aria-hidden="true">' +
      '<defs><radialGradient id="ag_' + it.id + '" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="' + it.accent + '" stop-opacity=".45"/><stop offset="100%" stop-color="' + it.bg + '"/></radialGradient></defs>' +
      '<circle cx="24" cy="24" r="22" fill="url(#ag_' + it.id + ')" stroke="' + it.accent + '" stroke-width="2"/>' +
      '<text x="24" y="30" text-anchor="middle" font-size="20" fill="' + it.accent + '">' + it.symbol + '</text></svg>';
  }

  function getBgStyle(bgId) {
    const it = ITEM_MAP.get(bgId);
    if (!it || it.category !== 'background') return null;
    return { background: it.css, borderColor: it.border };
  }

  function getSkinStyle(skinId) {
    const it = ITEM_MAP.get(skinId);
    if (!it || it.category !== 'skin') return null;
    return { filter: it.filter, accent: it.accent, name: loc(it.name) };
  }

  function applyCosmeticsToDocument() {
    try {
      const m = me();
      const bfx = m.shop?.equippedBattleFx || '';
      if (bfx) document.body.dataset.v3Bfx = bfx;
      else delete document.body.dataset.v3Bfx;
    } catch (_) {}
  }

  // Nothing is sold for real money yet, so dollar products stay out of sight (?shop=preview shows them to us),
  // and what used to cost paid diamonds can be bought with Starstones.
  const PREVIEW = new URLSearchParams(location.search).get('shop') === 'preview';
  if (!PREVIEW) for (const it of ITEM_MAP.values()) if (it.currency === 'paidDiamonds') { it.currency = 'stars'; it.cost = Math.round(it.cost * 0.15) * 10; }
  // ---------- UI Rendering inside dedicated #v3ShopDlg ----------
  let activeTab = PREVIEW ? 'featured' : 'materials';
  let pendingConfirm = null; // { orderId, item }
  let isOpen = false;
  let shopDlg = null;
  function modal() {
    if (shopDlg && document.body.contains(shopDlg)) return shopDlg;
    shopDlg = document.getElementById('v3ShopDlg');
    if (!shopDlg) {
      shopDlg = document.createElement('dialog');
      shopDlg.id = 'v3ShopDlg';
      shopDlg.className = 'v3Dlg';
      shopDlg.addEventListener('click', (e) => { if (e.target === shopDlg) close(); });
      shopDlg.addEventListener('close', () => { isOpen = false; pendingConfirm = null; });
      document.body.append(shopDlg);
    }
    return shopDlg;
  }

  const ico = (n, c = 'cdIco') => '<img class="' + c + '" src="ui/' + n + '.svg?v=1" alt="" draggable="false">';
  function currencyBarHtml(m) {
    return '<div class="v3ShopCurBar v3ShopCur2">' +
      '<span class="v3ShopCur free" title="' + esc(t('gold')) + '">' + ico('coin') + ' <b>' + (m.coins || 0).toLocaleString() + '</b></span>' +
      '<span class="v3ShopCur free" title="' + esc(t('stars')) + '">' + ico('gem') + ' <b>' + (m.stars || 0).toLocaleString() + '</b></span>' +
    '</div>';
  }

  const TAB_PIC = { featured: 'chest', passes: 'heroticket', topup: 'diamond', skins: 'moon', weaponFx: 'weaponticket', materials: 'ore', profile: 'trophy', records: 'letter' };
  function tabsHtml() {
    const tabs = [
      ['featured', '🔥', 'featured'],
      ['passes', '🎟', 'shopTabPasses'],
      ['topup', '💠', 'shopTabTopup'],
      ['skins', '✨', 'shopTabSkins'],
      ['weaponFx', '⚔️', 'shopTabWeaponFx'],
      ['materials', '⛏', 'shopTabMaterials'],
      ['profile', '🖼', 'shopTabProfile'],
      ['records', '🛡', 'shopTabRecords']
    ].filter(([id]) => id !== 'weaponFx').filter(([id]) => PREVIEW || !['featured', 'passes', 'topup', 'records'].includes(id));
    return '<div class="v3ShopTabs" role="tablist">' + tabs.map(([id, ico, key]) =>
      '<button type="button" role="tab" aria-selected="' + (activeTab === id) + '" class="v3ShopTab ' + (activeTab === id ? 'on' : '') + '" data-v3shop-tab="' + id + '">' + '<img class="cdIco" src="ui/' + TAB_PIC[id] + '.svg?v=1" alt=""> ' + esc(key === 'featured' ? (lang() === 'en' ? 'Featured' : '超值精選') : t(key)) + '</button>'
    ).join('') + '</div>';
  }

  function equipBtnHtml(category, itemId, equipped) {
    return '<button type="button" class="' + (equipped ? 'v3ShopEqOn' : 'v3Gold') + '" data-v3shop-equip="' + category + ':' + itemId + '">' + esc(equipped ? t('shopEquipped') : t('shopEquip')) + '</button>';
  }

  function renderFeatured(m) {
    const en = lang() === 'en';
    const s = m.shop || {};
    const firstDone = !!s.firstTopupClaimed;
    const heroId = 78; // Astral Spellblade (SSR)
    const heroArt = window.V3Heroes?.portraitHtml ? window.V3Heroes.portraitHtml(heroId, 'v3FtHeroImg') : '';
    const heroTitle = window.V3Heroes?.heroDisplayName ? window.V3Heroes.heroDisplayName(heroId) : 'Astral Spellblade';
    return '<div class="v3ShopFeatWrap">' +
      '<div class="v3ShopAnchor48h">' +
        '<b>' + esc(en ? 'Newcomer pack · one per player' : '新手禮包 · 每人限一次') + '</b>' +
      '</div>' +

      '<div class="v3FirstTopupCard">' +
        '<div class="v3FtArt">' + heroArt + '<span class="v3RarTag" style="background:#ffd452">SSR</span></div>' +
        '<div class="v3FtBody">' +
          '<span class="v3FtTag">👑 ' + esc(en ? 'FIRST TOP-UP PACK' : '首儲破冰禮包') + '</span>' +
          '<h4>' + esc(heroTitle) + ' + ' + esc(en ? 'Signature Weapon' : '專屬武器') + '</h4>' +
          '<ul class="v3FtPerks">' +
            '<li>' + ico('heroticket') + ' SSR ' + esc(heroTitle) + '</li>' +
            '<li><img class="cdIco" style="border-radius:5px" src="weapon/w78.webp?v=2" alt=""> ' + esc(en ? 'SSR Signature Weapon ×1' : 'SSR 專屬武器 ×1') + '</li>' +
            '<li>' + ico('gem') + ' +300 ' + esc(t('stars')) + '</li><li>' + ico('coins') + ' +2,000 ' + esc(t('gold')) + '</li>' +
          '</ul>' +
          (firstDone
            ? '<button type="button" class="v3ShopOwnedBtn" disabled>✓ ' + esc(en ? 'Claimed (Simulated)' : '已領取（模擬）') + '</button>'
            : '<button type="button" class="v3Gold v3FtBtn" data-v3shop-firsttopup>US$0.99 · ' + esc(en ? 'Unlock (Demo)' : '立即領取（模擬）') + '</button>') +
        '</div>' +
      '</div>' +

      renderPasses(m, false) + '</div>';
  }

  function renderTopup(m) {
    return '<p class="v3ShopSimTag">🧪 ' + esc(t('shopTestCurrencyTag')) + '</p>' +
      '<div class="v3ShopGrid">' + CATALOG.topups.map((it) =>
        '<div class="v3ShopCard topup" data-item="' + it.id + '">' +
          '<div class="v3ShopBadgeSim">TEST</div>' +
          ico('diamond', 'cdShopPic') +
          '<b>' + esc(loc(it.name)) + '</b>' +
          '<small>' + esc(loc(it.desc)) + '</small>' +
          '<button type="button" class="v3Gold v3ShopBuyBtn" data-v3shop-buy="' + it.id + '">US$' + it.priceUsd.toFixed(2) + ' · ' + esc(t('shopSimBuy')) + '</button>' +
        '</div>'
      ).join('') + '</div>';
  }

  function renderPasses(m, showStarter = true) {
    const s = m.shop || {};
    const mc = CATALOG.passes[0], bp = CATALOG.passes[1], sp = CATALOG.passes[2];
    const mcActive = s.monthlyCard?.active && s.monthlyCard.daysLeft > 0;
    const mcClaimed = mcActive && s.monthlyCard.lastClaim === todayStr();
    const bpActive = !!s.battlePass?.active;
    const claimedTiers = s.battlePass?.claimedTiers || [];

    return '<div class="v3ShopCol">' +
      '<div class="v3ShopWide cdPass moon">' + ico('moon', 'cdShopPic') +
        '<div><b>' + esc(loc(mc.name)) + '</b><p>' + esc(loc(mc.desc)) + '</p></div>' +
        '<div class="v3ShopWideAct">' +
          (mcActive ? (mcClaimed
            ? '<button type="button" disabled>' + esc(t('shopMonthlyClaimed', { d: s.monthlyCard.daysLeft })) + '</button>'
            : '<button type="button" class="v3Gold" data-v3shop-mcclaim>' + esc(t('shopMonthlyClaim')) + '</button>') : '') +
          '<button type="button" class="v3Gold" data-v3shop-buy="monthly_card">US$' + mc.priceUsd.toFixed(2) + ' · ' + esc(t('shopSimBuy')) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="v3ShopWide cdPass star">' + ico('trophy', 'cdShopPic') +
        '<div><b>' + esc(loc(bp.name)) + '</b><p>' + esc(loc(bp.desc)) + '</p>' +
          '<div class="v3ShopPassRow">' + bp.tiers.map((tr) => {
            const done = claimedTiers.includes(tr.lv);
            const locked = V3.playerLevel(m) < tr.reqPlayerLv;
            const label = done ? '✓ T' + tr.lv : locked || !bpActive
              ? 'T' + tr.lv + ' · Lv.' + tr.reqPlayerLv : t('shopPassClaim', { lv: tr.lv });
            return '<button type="button" ' + (done || locked || !bpActive ? 'disabled' : 'class="v3Gold" data-v3shop-bpclaim="' + tr.lv + '"') + '>' + esc(label) + '</button>';
          }).join('') + '</div>' +
        '</div>' +
        '<div class="v3ShopWideAct">' +
          (bpActive ? '<span class="v3ShopOwnedTag">' + esc(t('shopOwned')) + '</span>' : '<button type="button" class="v3Gold" data-v3shop-buy="battle_pass">US$' + bp.priceUsd.toFixed(2) + ' · ' + esc(t('shopSimBuy')) + '</button>') +
        '</div>' +
      '</div>' +
      (showStarter ? '<div class="v3ShopWide">' +
        '<div><b>🎁 ' + esc(loc(sp.name)) + '</b><p>' + esc(loc(sp.desc)) + '</p></div>' +
        '<div class="v3ShopWideAct">' +
          (s.starterPackBought ? '<span class="v3ShopOwnedTag">' + esc(t('shopOwned')) + '</span>' : '<button type="button" class="v3Gold" data-v3shop-buy="starter_pack">US$' + sp.priceUsd.toFixed(2) + ' · ' + esc(t('shopSimBuy')) + '</button>') +
        '</div>' +
      '</div>' : '') +
    '</div>';
  }

  function renderSkins(m) {
    const hid = window.V3Home?.mainHero?.() ?? 0;
    const eq = m.shop?.equippedSkins?.[hid];
    return '<div class="v3ShopGrid">' + CATALOG.skins.map((it) => {
      const owned = isOwned(m, it);
      return '<div class="v3ShopCard" style="--ac:' + it.accent + '">' +
        '<div class="v3ShopSwatch" style="background:radial-gradient(circle,' + it.accent + '66, #0a1026 75%);border-color:' + it.accent + '">✨</div>' +
        '<b>' + esc(loc(it.name)) + '</b><small>' + esc(loc(it.desc)) + '</small>' +
        (owned ? equipBtnHtml('skin', it.id, eq === it.id) : '<button type="button" class="v3Gold v3ShopBuyBtn" data-v3shop-buy="' + it.id + '">' + esc(currencyLabel(it.currency, it.cost)) + '</button>') +
      '</div>';
    }).join('') + '</div>';
  }

  function renderMaterials(m) {
    return '<div class="v3ShopGrid">' + CATALOG.materials.map((it) =>
      '<div class="v3ShopCard">' +
        ico(it.rewards?.gold ? 'coins' : it.rewards?.weaponCore ? 'core' : it.rewards?.weaponOre ? 'ore' : it.rewards?.weaponTickets ? 'weaponticket' : it.rewards?.heroTickets ? 'heroticket' : 'chest', 'cdShopPic') +
        '<b>' + esc(loc(it.name)) + '</b><small>' + esc(loc(it.desc)) + '</small>' +
        '<button type="button" class="v3Gold v3ShopBuyBtn" data-v3shop-buy="' + it.id + '">' + esc(currencyLabel(it.currency, it.cost)) + '</button>' +
      '</div>'
    ).join('') + '</div>';
  }

  function renderProfileCosmetics(m) {
    const eqAva = m.shop?.equippedAvatar;
    const eqBg = m.shop?.equippedBackground;
    return '<h4>👤 ' + esc(t('shopSecAvatars')) + '</h4><div class="v3ShopGrid">' + CATALOG.avatars.map((it) => {
      const owned = isOwned(m, it);
      return '<div class="v3ShopCard">' +
        '<div class="v3ShopAvaPrev">' + getAvatarSvg(it.id) + '</div>' +
        '<b>' + esc(loc(it.name)) + '</b>' +
        (owned ? equipBtnHtml('avatar', it.id, eqAva === it.id) : '<button type="button" class="v3Gold v3ShopBuyBtn" data-v3shop-buy="' + it.id + '">' + esc(currencyLabel(it.currency, it.cost)) + '</button>') +
      '</div>';
    }).join('') + '</div>' +
    '<h4>🖼 ' + esc(t('shopSecBgs')) + '</h4><div class="v3ShopGrid">' + CATALOG.backgrounds.map((it) => {
      const owned = isOwned(m, it);
      return '<div class="v3ShopCard">' +
        '<div class="v3ShopBgPrev" style="background:' + it.css + ';border-color:' + it.border + '"></div>' +
        '<b>' + esc(loc(it.name)) + '</b>' +
        (owned ? equipBtnHtml('background', it.id, eqBg === it.id) : '<button type="button" class="v3Gold v3ShopBuyBtn" data-v3shop-buy="' + it.id + '">' + esc(currencyLabel(it.currency, it.cost)) + '</button>') +
      '</div>';
    }).join('') + '</div>';
  }

  function renderRecords(m) {
    const s = m.shop || {};
    const spent = Number(s.monthlySpentUsd?.[monthKey()] || 0).toFixed(2);
    const lim = Number(s.spendingLimit) || 0;
    const txs = Array.isArray(s.transactions) ? s.transactions : [];
    const txRows = txs.length ? txs.slice(0, 25).map((tx) =>
      '<div class="v3ShopTxRow">' +
        '<div><b>' + esc(tx.itemName) + '</b><small>' + esc(tx.orderId) + ' · ' + esc(currencyLabel(tx.currency, tx.cost)) + '</small></div>' +
        '<div class="v3ShopTxRight">' +
          '<span class="v3ShopTxStat ' + (tx.status === 'refunded_sim' ? 'ref' : 'ok') + '">' + esc(/^re(funded|turned)/.test(tx.status) ? t('shopRefunded') : t('shopCompleted')) + '</span>' +
          (tx.currency === 'usd_sim' && tx.status === 'completed_sim' ? '<button type="button" class="v3ShopRefBtn" data-v3shop-refund="' + esc(tx.orderId) + '">' + esc(t('shopRefundBtn')) + '</button>' : '') +
        '</div>' +
      '</div>'
    ).join('') : '<p class="v3Note">' + esc(t('shopNoTx')) + '</p>';

    return '<div class="v3ShopProtect">' +
      '<h4>🛡 ' + esc(t('shopProtectTitle')) + '</h4>' +
      '<p class="v3Note">' + esc(t('shopMonthlySpent', { amt: spent })) + '</p>' +
      '<label class="v3Row"><span>' + esc(t('shopSpendingLimit')) + '</span>' +
        '<select class="v3ShopSel" data-v3shop-limit>' +
          [0, 10, 30, 50, 100].map((v) => '<option value="' + v + '"' + (lim === v ? ' selected' : '') + '>' + (v === 0 ? esc(t('shopLimitNone')) : 'US$' + v) + '</option>').join('') +
        '</select></label>' +
      '<label class="v3Row"><span>' + esc(t('shopParentalToggle')) + '</span>' +
        '<input type="checkbox" data-v3shop-parental' + (s.parentalLock ? ' checked' : '') + '></label>' +
      '<p class="v3Note warn">' + esc(t('shopComplianceNote')) + '</p>' +
    '</div>' +
    '<h4>📜 ' + esc(t('shopTxHistory')) + '</h4><div class="v3ShopTxList">' + txRows + '</div>';
  }

  function confirmModalHtml(m) {
    if (!pendingConfirm) return '';
    const { orderId, item } = pendingConfirm;
    let balLine = t('shopTestCurrencyTag');
    if (item.currency !== 'usd_sim') {
      const curBal = getBalance(m, item.currency);
      const after = curBal - item.cost;
      balLine = curBal + ' → ' + after;
    }
    return '<div class="v3ShopConfirmBack" role="alertdialog" aria-modal="true">' +
      '<div class="v3ShopConfirmBox">' +
        '<h4>' + esc(t('shopConfirmTitle')) + '</h4>' +
        '<p><b>' + esc(loc(item.name)) + '</b></p>' +
        '<p class="v3Note">' + esc(loc(item.desc) || '') + '</p>' +
        '<div class="v3ShopConfMeta">' +
          '<div><span>' + esc(t('shopOrderId')) + ':</span> <code>' + esc(orderId) + '</code></div>' +
          '<div><span>' + esc(t('shopBalanceChange')) + ':</span> <b>' + esc(balLine) + '</b></div>' +
          '<div><span>' + esc(lang() === 'zh-Hans' ? '价格' : lang() === 'zh-Hant' ? '價格' : lang() === 'ja' ? '価格' : lang() === 'ko' ? '가격' : 'Cost') + ':</span> <b>' + esc(currencyLabel(item.currency, item.cost)) + '</b></div>' +
        '</div>' +
        '<div class="v3ShopConfBtns">' +
          '<button type="button" data-v3shop-cancel>' + esc(t('shopCancelBtn')) + '</button>' +
          '<button type="button" class="v3Gold" data-v3shop-confirm>' + esc(t('shopConfirmBtn')) + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function render() {
    const dlg = modal();
    if (!dlg || !isOpen) return;
    const m = me();
    ensureShop(m);
    let body = '';
    if (activeTab === 'featured') body = renderFeatured(m);
    else if (activeTab === 'topup') body = renderTopup(m);
    else if (activeTab === 'passes') body = renderPasses(m);
    else if (activeTab === 'skins') body = renderSkins(m);
    else if (activeTab === 'materials') body = renderMaterials(m);
    else if (activeTab === 'profile') body = renderProfileCosmetics(m);
    else body = renderRecords(m);

    dlg.innerHTML = '<div class="v3Modal v3ShopModal cdStagePanel" tabindex="-1" autofocus>' +
      '<div class="v3MH"><h3>' + esc(t('shopTitle')) + '</h3><button type="button" class="v3X" data-v3shop-close aria-label="' + esc(t('close')) + '">✕</button></div>' +
      (PREVIEW ? '<div class="v3ShopSimBanner">' + esc(t('shopBannerSim')) + '</div>' : '') +
      currencyBarHtml(m) +
      tabsHtml() +
      '<div class="v3MB v3ShopBody">' + body + '</div>' +
      confirmModalHtml(m) +
    '</div>';
  }

  function open(tab) {
    try { window.MoonGuideUpdate?.(); } catch (_) {}
    const dlg = modal();
    if (!dlg) return;
    if (tab) activeTab = tab === 'weaponFx' ? 'skins' : tab;
    pendingConfirm = null;
    isOpen = true;
    render();
    if (!dlg.open) dlg.showModal();
  }

  function close() {
    isOpen = false;
    pendingConfirm = null;
    const dlg = modal();
    if (dlg && dlg.open) dlg.close();
    window.V3Home?.show?.();
  }

  // Event delegation on #modal
  document.addEventListener('click', async (ev) => {
    if (!isOpen) return;
    const el = ev.target.closest('[data-v3shop-close],[data-v3shop-tab],[data-v3shop-firsttopup],[data-v3shop-buy],[data-v3shop-confirm],[data-v3shop-cancel],[data-v3shop-equip],[data-v3shop-mcclaim],[data-v3shop-bpclaim],[data-v3shop-refund]');
    if (!el) return;

    if (el.hasAttribute('data-v3shop-close')) { close(); return; }
    if (el.hasAttribute('data-v3shop-tab')) { activeTab = el.getAttribute('data-v3shop-tab'); pendingConfirm = null; render(); return; }
    if (el.hasAttribute('data-v3shop-cancel')) { pendingConfirm = null; render(); return; }

    if (el.hasAttribute('data-v3shop-firsttopup')) {
      const res = await executeOrder(makeOrderId(firstPack.id), firstPack.id);
      if (res.ok) window.V3Home?.toast?.('✅ ' + t('shopPurchaseOk'));
      else if (res.reason === 'stamina_full') window.V3Home?.toast?.(lang() === 'en' ? 'Stamina is already full. Nothing was spent.' : '月光值已經滿了，沒有扣星石。');
      else if (res.reason === 'parental_lock') window.V3Home?.toast?.('🔒 ' + t('shopParentalBlocked'));
      else if (res.reason === 'spending_limit') window.V3Home?.toast?.('⚠️ ' + t('shopLimitBlocked', { limit: me().shop.spendingLimit }));
      render();
      return;
    }

    if (el.hasAttribute('data-v3shop-buy')) {
      const itemId = el.getAttribute('data-v3shop-buy');
      const item = ITEM_MAP.get(itemId);
      if (!item) return;
      pendingConfirm = { orderId: makeOrderId(itemId), item };
      render();
      return;
    }

    if (el.hasAttribute('data-v3shop-confirm') && pendingConfirm) {
      const { orderId, item } = pendingConfirm;
      pendingConfirm = null;
      const res = await executeOrder(orderId, item.id);
      if (res.ok) window.V3Home?.toast?.('✅ ' + t('shopPurchaseOk'));
      else if (res.duplicate) window.V3Home?.toast?.('⚠️ ' + t('shopDuplicateOrder'));
      else if (res.reason === 'stamina_full') window.V3Home?.toast?.(lang() === 'en' ? 'Stamina is already full. Nothing was spent.' : '月光值已經滿了，沒有扣星石。');
      else if (res.reason === 'parental_lock') window.V3Home?.toast?.('🔒 ' + t('shopParentalBlocked'));
      else if (res.reason === 'spending_limit') window.V3Home?.toast?.('⚠️ ' + t('shopLimitBlocked', { limit: res.limit }));
      else window.V3Home?.toast?.('❌ ' + t('shopNotEnough'));
      render();
      return;
    }

    if (el.hasAttribute('data-v3shop-equip')) {
      const [cat, id] = el.getAttribute('data-v3shop-equip').split(':');
      const on = await toggleEquip(cat, id);
      window.V3Home?.toast?.(on ? '✨ ' + t('shopAppliedToast') : t('shopUnequippedToast'));
      render();
      return;
    }

    if (el.hasAttribute('data-v3shop-mcclaim')) {
      const ok = await claimMonthlyDaily();
      if (ok) window.V3Home?.toast?.('🎁 +100 💎  +500 🪙');
      render();
      return;
    }

    if (el.hasAttribute('data-v3shop-bpclaim')) {
      const lv = Number(el.getAttribute('data-v3shop-bpclaim'));
      const ok = await claimBattlePassTier(lv);
      if (ok) window.V3Home?.toast?.('⭐ Tier ' + lv + ' ' + t('claimed'));
      render();
      return;
    }

    if (el.hasAttribute('data-v3shop-refund')) {
      const oid = el.getAttribute('data-v3shop-refund');
      const ok = await requestRefund(oid);
      if (ok) window.V3Home?.toast?.(lang() === 'en' ? 'Simulated refund recorded.' : '已記錄模擬退款。');
      render();
      return;
    }
  });

  document.addEventListener('change', async (ev) => {
    if (!isOpen) return;
    if (ev.target.matches('[data-v3shop-limit]')) {
      const v = Number(ev.target.value) || 0;
      await V3.mutate((m) => { ensureShop(m).spendingLimit = v; });
      render();
    }
  });

  // Rendering can replace the checkbox before the browser dispatches change.
  document.addEventListener('click', async (ev) => {
    if (!isOpen || !ev.target.matches('[data-v3shop-parental]')) return;
    const on = ev.target.checked;
    await V3.mutate((m) => { ensureShop(m).parentalLock = on; });
    if (isOpen) render();
  }, true);

  window.addEventListener('v3:lang', () => { if (isOpen && shopDlg && shopDlg.open) render(); });
  document.addEventListener('DOMContentLoaded', () => setTimeout(applyCosmeticsToDocument, 100));

  window.V3Shop = {
    CATALOG,
    normalizeOrders,
    getCatalog: () => CATALOG,
    open,
    close,
    executeOrder,
    requestRefund,
    claimMonthlyDaily,
    claimBattlePassTier,
    toggleEquip,
    getAvatarSvg,
    getBgStyle,
    getSkinStyle,
    applyCosmeticsToDocument
  };
})();
