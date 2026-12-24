/*
 * chapters.js — 每一章的劇本
 * 新增一章：在 CHAPTERS 裡加一個 { id, title, chars, lines }，照下面的格式寫就好。
 * 格式說明在 cd-story.js 開頭。
 */

// 全書共用角色（之後的章節直接用）
const CAST = {
  me:   { name:'你',    pos:'left',   glyph:'你', bg:'radial-gradient(circle at 40% 30%,#5b6fb5,#1c2550)', voice:{pitch:1.05,rate:1.0,gender:'male'} },
  cast: { name:'卡司特', pos:'right',  glyph:'卡', bg:'radial-gradient(circle at 40% 30%,#6a5aa8,#1a1238)', voice:{pitch:.6,rate:.85,gender:'male'} },
  leo:  { name:'雷歐',   pos:'center', glyph:'雷', bg:'radial-gradient(circle at 40% 30%,#a8884a,#3a2a10)', voice:{pitch:.85,rate:1.08,gender:'male'} },
  voice:{ name:'？？？',                                                                              voice:{pitch:1.45,rate:.78,gender:'female'} },
  auntie:{ name:'攤販阿姨', pos:'right', glyph:'姨', bg:'radial-gradient(circle at 40% 30%,#c87a4a,#4a2010)', voice:{pitch:1.2,rate:1.15,gender:'female'} },
};

const CHAPTERS = [
  // ───────────── 第一章 苔光林地 ─────────────
  { id:'ch1', title:'第一章　苔光林地', chars:CAST, lines:[
    {scene:'forest', fx:['stars','fireflies','fog']},
    {card:'第 一 章', sub:'苔光林地'},
    {narr:'碎月之夜後的第三天。'},
    {narr:'月光消失之後，森林第一次這麼黑。'},
    {who:'leo', show:['leo'], say:'醒了？你在森林邊倒了整整一天。'},
    {who:'me', show:['me'], say:'……這裡是哪裡？我……什麼都想不起來。'},
    {who:'cast', show:['cast'], say:'別勉強。被〈星石召喚〉來的人，多少都會失去一些記憶。我是宮廷占星師，卡司特。'},
    {who:'leo', say:'騎士團長，雷歐。王宮下令，要我們把你平安送回王都。'},
    {narr:'你抬起頭。夜空中沒有月亮，只剩一道細細的裂痕。'},
    {who:'cast', say:'三天前的深夜，王城的鐘樓敲了〈十三下〉。'},

    // 回憶：鐘樓與月碎
    {scene:'tower', fx:['stars'], hide:['me','leo','cast']},
    {narr:'——三天前。王城。', hold:800},
    {fx:'bells13', narr:'一、二、三……\n鐘聲一直響，沒有停在十二。', hold:5600},
    {fx:'shatter', narr:'然後，月亮碎了。', hold:2200},

    {scene:'forest', fx:['stars','fireflies','fog'], show:['me','leo','cast']},
    {who:'me', say:'十三下？鐘不是最多只敲十二下嗎？'},
    {who:'leo', say:'……那天晚上，我什麼都沒看到。'},
    {narr:'沒有人問他。他卻回答得太快了。', note:'證詞：雷歐「那天晚上什麼都沒看到」'},

    {fx:'eyes', narr:'樹林深處，亮起了一雙雙紅色的眼睛。'},
    {who:'leo', fx:'rumble', shake:'leo', say:'退後！是魔物。碎月之後，牠們只攻擊身上帶著〈星石〉的人。'},
    {who:'cast', say:'而你的口袋裡，正好有一顆。'},

    // 月之記憶：神秘的聲音
    {scene:'memory', memory:true, hide:['leo','cast']},
    {who:'voice', say:'……不要讓月亮，拼回去。'},
    {who:'voice', say:'答應我。'},
    {scene:'forest', fx:['stars','fireflies','fog'], memory:false, show:['leo','cast']},
    {who:'me', say:'剛剛……有人在說話嗎？'},
    {who:'cast', say:'我什麼都沒聽到。'},
    {narr:'卡司特笑了笑。那個笑容，和三天前一樣溫和。', note:'疑點：鐘為什麼敲了十三下？'},

    {choice:'要怎麼做？', options:[{label:'追問雷歐那一夜的事', go:'ask'},{label:'先應付眼前的魔物', go:'fight'}]},
    {id:'ask', branch:true, who:'me', say:'雷歐，那一夜你在哪裡？'},
    {who:'leo', say:'在王城巡邏。我說了，我什麼都沒看到。'},
    {narr:'他握著劍的手，在微微發抖。', note:'矛盾：雷歐在發抖。他真的什麼都沒看到嗎？', go:'end'},
    {id:'fight', branch:true, who:'cast', say:'明智的選擇。有些問題，等活下來再問也不遲。', go:'end'},
    {id:'end', fx:'flash', hide:['me','leo','cast'], narr:'第一章　苔光林地\n—— 戰鬥開始 ——', hold:1800},
  ]},

  // ───────────── 第二章 螢光夜市 ─────────────
  { id:'ch2', title:'第二章　螢光夜市', chars:CAST, lines:[
    {scene:'market', fx:['lanterns','fireflies']},
    {card:'第 二 章', sub:'螢光夜市'},
    {narr:'森林邊的螢光夜市，是附近三個村子唯一還亮著的地方。'},
    {narr:'沒有月光，大家只能靠燈籠，把夜晚撐過去。'},
    {who:'auntie', show:['auntie'], say:'少年仔，要不要來一串烤星菇？今天剩最後幾串了。'},
    {who:'me', show:['me'], say:'阿姨，最近夜市是不是常被魔物搶？'},
    {who:'auntie', say:'對啊！而且你知道嗎，牠們別的都不拿，只搶〈星石〉做的飾品。'},
    {who:'auntie', say:'我跟你說喔——碎月那天晚上，我收攤收得比較晚。'},
    {who:'auntie', say:'我親眼看到，有一道光，從〈王城〉那邊往天上飛過去。'},

    // 月之記憶：那道光
    {scene:'city', fx:['stars'], memory:true, hide:['auntie','me']},
    {fx:'rise', narr:'一道銀白色的光，從王城升起。', hold:2600},
    {narr:'它不是往下掉。\n它是〈往上〉飛的。', hold:2200},
    {scene:'market', fx:['lanterns','fireflies'], memory:false, show:['auntie','me']},

    {who:'me', say:'往上飛……？'},
    {who:'auntie', say:'對啦，我老公都說我眼花。可是我很確定。', note:'證詞：攤販阿姨「那道光從王城往天上飛」'},
    {narr:'月亮碎掉的時候，碎片應該往下掉才對。\n那道往上飛的光，是什麼？', note:'疑點：那道光為什麼往上飛？'},
    {fx:'eyes', narr:'燈籠一盞一盞熄滅。夜市的另一頭，傳來翅膀拍動的聲音。'},
    {who:'auntie', fx:'shake', shake:'auntie', say:'又來了！是偷星蛾！'},
    {fx:'flash', hide:['auntie','me'], narr:'第二章　螢光夜市\n—— 戰鬥開始 ——', hold:1800},
  ]},
];
