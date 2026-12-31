'use strict';
/* 月相與連攜的數值都在這裡，調整平衡只改這個檔。規則本身在 tactics.js。
   mode: 'v4' 新版月相；'classic' 舊版（每回合換一次，只有屬性 +50%，沒有連攜與首領護膜）。
   試玩時網址加 ?moon=classic 可切回舊版比較。遺物對決固定用 classic。每場戰鬥開始時決定，打到一半不會變。 */
window.MoonConfig = {
  mode: 'v4',
  turns: 2,             // 每個月相維持幾回合
  element: 1.5,         // 屬性符合月相時的傷害倍率（敵我相同）
  // 順序：新月、上弦、滿月、下弦
  phases: [
    { id: 'new', hide: 3, control: 1 },        // 打出控制或閃避牌：下一張攻擊 +hide，控制多 control 層
    { id: 'waxing', refund: 1 },               // 每回合第一張 2 能量以上的牌：退回 refund 能量
    { id: 'full', ult: 1.25, beam: 1 },         // 奧義傷害倍率；每回合第一張攻擊牌追加 beam 點月光
    { id: 'waning', guard: 1.2, soften: 0.9 } // 護甲與治療倍率；受到的傷害倍率
  ],
  // 第二章起，怪物也借用月亮：power 傷害倍率、armor 每回合護甲（會依關卡強度放大）
  foe: { from: 1, phases: [{ power: 1.1 }, { power: 1.1 }, { power: 1.25 }, { armor: 3 }] },
  chains: {
    venom: { burn: 3, poison: 2, mult: 1.25 },  // 毒焰爆發：剩餘燃燒、中毒的每回合傷害 × 倍率，立刻結算
    crack: { mult: 1.2, cost: 1 },             // 冰雷碎裂：對感電、被削弱、剛被碎冰或月蝕的敵人
    sanctum: { soften: 0.7 }                   // 聖域守護：同一回合得到護甲又回血，下一次受到的傷害
  },
  slimeKing: { film: 6, filmFull: 2, lone: 0.6, heal: 3 } // 第一章首領：護膜、滿月加厚、只剩一隻時的攻擊倍率、下弦回復
};
try { const q = new URLSearchParams(location.search).get('moon'); if (q === 'classic' || q === 'v4') window.MoonConfig.mode = q; } catch (_) {}
