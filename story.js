'use strict';
// Episode keys use the existing zero-based stage index. No progression or rewards live here.
// Every title / setting / speaker / line carries {zh, en}; read them through DuelStoryText.loc().
window.DuelStories = {
  0:{
    title:{zh:'靜林中的低鳴',en:'A Hum in the Silent Wood'},
    setting:{zh:'第一章 · 苔光林地',en:'Chapter I · Mossy Glade'},
    before:[
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "第十三聲鐘響，月亮碎了。世人忘了十秒，你卻連自己的名字都想不起來。", "en": "At the thirteenth toll, the moon broke. Everyone lost ten seconds. You lost even your name."}},
      {"who": {"zh": "女孩", "en": "Girl"}, "text": {"zh": "救命！我把項鍊丟了，牠們還在追我！", "en": "Help! I threw away my necklace, but they’re still coming!"}},
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "你胸口的碎片亮起。苔蘑菇越過項鍊，朝你撲來。女孩就在你身後。", "en": "A shard glows in your chest. The mushrooms rush past the necklace at you. The girl is right behind you."}},
      {"who": {"zh": "你", "en": "You"}, "text": {"zh": "往鐘樓跑！我和同行的英雄攔住牠們。", "en": "Run to the bell tower! My ally and I will hold them off."}}
    ],
    after:[
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "低鳴散了。女孩撿回項鍊，指向鐘樓。藤蔓正從窗縫裡往外鑽。", "en": "The hum fades. The girl retrieves her necklace and points at vines spilling from the tower windows."}},
      {"who": {"zh": "女孩", "en": "Girl"}, "text": {"zh": "爸爸還在裡面！他說鐘要是再響，就把這顆星石扔進湖裡。", "en": "Dad’s still inside! He said if the bell rang again, I should throw this Starstone into the lake."}}
    ]
  },
  1:{
    title:{zh:'停擺的鐘',en:'The Stopped Bell'},art:'bell',
    setting:{zh:'第一章 · 苔光林地',en:'Chapter I · Mossy Glade'},
    before:[
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "藤蔓纏緊守鐘人的手腕，逼他敲響了停擺的鐘。", "en": "Vines coil around the bell keeper’s wrists, forcing him to ring the silent bell."}},
      {"who": {"zh": "你", "en": "You"}, "text": {"zh": "抓住欄杆！我來斬斷藤蔓。", "en": "Hold on to the rail! I’ll cut you loose."}}
    ],
    after:[
      {"who": {"zh": "守鐘人", "en": "Bell Keeper"}, "text": {"zh": "那晚第十三聲一響，湖底就亮了。快，把星石丟下去！", "en": "The lake lit up at the thirteenth toll that night. Quick, throw the stone in!"}},
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "星石落水，鐘聲戛然而止。湖面浮出一道人影，胸口的光和你一模一樣。", "en": "The stone hits the water. The bell falls silent. A figure appears on the lake, its chest glowing just like yours."}}
    ]
  },
  2:{
    title:{zh:'湖底的倒影',en:'Reflection on the Lakebed'},art:'lake',
    setting:{zh:'第一章 · 苔光林地',en:'Chapter I · Mossy Glade'},
    before:[
      {"who": {"zh": "女孩", "en": "Girl"}, "text": {"zh": "那是你嗎？可你明明站在我旁邊呀。", "en": "Is that you? But you’re standing right here."}},
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "史萊姆群正吞沒發光的星石。再不趕走牠們，你唯一的記憶線索就要消失了。", "en": "Slimes close over the glowing stone. Drive them back before your only clue to the past disappears."}}
    ],
    after:[
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "水面映出王城尖塔。你把一枚軍徽塞進守鐘人手裡，身後站著戴王冠的人。", "en": "The water shows the royal spire. You press a crest into the keeper’s palm. A crowned figure stands behind you."}},
      {"who": {"zh": "守鐘人", "en": "Bell Keeper"}, "text": {"zh": "我不記得見過你……可這枚軍徽一直在我口袋裡。上頭刻著遠征隊的路標。", "en": "I don’t remember you… but that crest is in my pocket. It bears the expedition’s trail mark."}}
    ]
  },
  3:{
    title:{zh:'樹皮上的倒數',en:'A Countdown in the Bark'},art:'hollow',
    setting:{zh:'第一章 · 苔光林地',en:'Chapter I · Mossy Glade'},
    before:[
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "循著路標，你在古樹下找到一名受傷的斥候。樹皮熊正朝他胸前的星石揮爪。", "en": "The marks lead to a wounded scout beneath an ancient tree. A Bark Bear swipes at the stone on his chest."}},
      {"who": {"zh": "你", "en": "You"}, "text": {"zh": "趴下！把星石滑給我，我引開牠。", "en": "Get down! Slide me the stone. I’ll draw it away."}}
    ],
    after:[
      {"who": {"zh": "斥候", "en": "Scout"}, "text": {"zh": "王宮要我們帶回第一枚月核。可每靠近一步，林子裡的魔物就更瘋狂。", "en": "The palace sent us for the first Mooncore. With every step closer, the beasts grew wilder."}},
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "樹皮上的倒數只剩「一」。林地深處傳來一聲低鳴，身後的村子也跟著震動。", "en": "The countdown carved in the bark ends at one. A hum rises deep in the woods. The village shakes."}}
    ]
  },
  4:{
    title:{zh:'第一枚月核',en:'The First Mooncore'},art:'king',
    setting:{zh:'第一章 · 首領',en:'Chapter I · Boss'},
    before:[
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "史萊姆王壓住月核。你胸口的碎片跟著搏動，每一下都震裂村裡的石牆。", "en": "The Slime King pins down the core. Your shard pulses in time with it. Each beat cracks the village walls."}},
      {"who": {"zh": "史萊姆王", "en": "Slime King"}, "text": {"zh": "別再靠近……上一次，你答應過我。", "en": "Stay back… You promised me last time."}},
      {"who": {"zh": "你", "en": "You"}, "text": {"zh": "我不記得了。但牆快倒了！讓我隔開兩塊碎片，先讓共鳴停下來。", "en": "I don’t remember. But the walls are giving way! Let me separate the shards and stop the resonance."}}
    ],
    after:[
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "你用披風裹住月核，震動停了。布下透出王室工坊的序號，和軍徽背面的數字相同。", "en": "You wrap the core in your cloak. The shaking stops. A royal serial number shines through, matching the crest."}},
      {"who": {"zh": "史萊姆王", "en": "Slime King"}, "text": {"zh": "別交回王座……去北方凍原。問問你的遠征隊，誰下令回收月核。", "en": "Don’t give it to the throne… Go north to the ice fields. Ask your expedition who ordered the recovery."}},
      {who:{zh:'陌生的聲音',en:'Unknown voice'},text:{zh:'碎片裡傳來一聲耳語。「你答應過我……不要讓他們把月亮拼回去。」',en:'A whisper rises from the shard. “You promised me… Don’t let them put the moon back together.”'}},
      {"who": {"zh": "你", "en": "You"}, "text": {"zh": "我的遠征隊？……先去凍原找人。在查清那十秒發生了什麼之前，我不會把月核交給任何人。", "en": "My expedition? I’ll find them in the north. Until I know what happened in those ten seconds, the core stays with me."}}
    ]
  },
  9:{
    title:{zh:'凍住的軍徽',en:'The Frozen Crest'},
    setting:{zh:'第二章 · 首領',en:'Chapter II · Boss'},
    before:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'霜牙狼王伏在冰層之下，身下壓著第二枚月核。',en:'The Frostfang Wolf King lies upon the ice, the second Mooncore pinned beneath it.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'牠頸間的冰晶裡，封著一枚王都軍徽。',en:'Frozen in the crystal at its throat is a royal army crest.'}},
      {who:{zh:'宮廷魔法師',en:'Court Mage'},side:'left',face:'mage',text:{zh:'上一支遠征隊的徽記……他們從未回到王都。',en:'The mark of the last expedition… They never returned to the capital.'}}
    ],
    after:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'冰層裂開，露出一面凍結的旗幟，旗上寫著：「奉王座之命，回收。」',en:'The ice splits, revealing a frozen banner: "By order of the throne: recover."'}},
      {who:{zh:'下班騎士',en:'Off-duty Knight'},side:'left',face:'knight',text:{zh:'他們不是來拯救這裡的。',en:'They did not come here to save anything.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'灰燼礦坑的深處，傳來第三枚月核的脈動。',en:'Deep in the Ashen Mine, the third Mooncore begins to pulse.'}}
    ]
  },
  14:{
    title:{zh:'熔爐中的序號',en:'Serials in the Forge'},
    setting:{zh:'第三章 · 首領',en:'Chapter III · Boss'},
    before:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'熔岩巨像守著礦坑最深的熔爐，胸口嵌著第三枚月核。',en:'The Lava Golem guards the mine’s deepest forge, the third Mooncore set into its chest.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'爐壁上排列著數十個煉金序號，每一個都被劃去。',en:'Dozens of alchemical serials line the forge walls. Every one is struck through.'}},
      {who:{zh:'宮廷魔法師',en:'Court Mage'},side:'left',face:'mage',text:{zh:'這些序號……和我腰間星石上的一樣。',en:'These serials… match the one on the Starstone at my belt.'}}
    ],
    after:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'巨像崩解，爐底露出一份燒焦的名冊：「召喚名冊 · 第三次」。',en:'The golem crumbles. Beneath the forge lies a scorched ledger: "Summoning Roll · Third."'}},
      {who:{zh:'下班騎士',en:'Off-duty Knight'},side:'left',face:'knight',text:{zh:'第三次……那我們，是第幾次？',en:'Third… Then which attempt are we?'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'名冊最後一頁，被蛛絲封住了。',en:'The ledger’s final page is sealed shut with spider silk.'}}
    ]
  },
  19:{
    title:{zh:'被織住的十秒',en:'Ten Seconds in Silk'},
    setting:{zh:'第四章 · 首領',en:'Chapter IV · Boss'},
    before:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'幽絲洞窟的頂端，毒蛛女王懸在第四枚月核織成的網中。',en:'At the cavern’s crown, the Venom Spider Queen hangs in a web spun around the fourth Mooncore.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'每一根絲線上，都纏著一小段發光的記憶。',en:'Every thread holds a small, glowing fragment of memory.'}},
      {who:{zh:'宮廷魔法師',en:'Court Mage'},side:'left',face:'mage',text:{zh:'全城失去的那十秒……原來被藏在這裡。',en:'The ten seconds the city lost… They were hidden here.'}}
    ],
    after:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'蛛網斷裂，記憶如螢火般升起：尖塔之上，一名戴冠者舉起了手。',en:'The web snaps and memories rise like fireflies: atop the spire, a crowned figure raises a hand.'}},
      {who:{zh:'下班騎士',en:'Off-duty Knight'},side:'left',face:'knight',text:{zh:'然後，另一道光從天而降——不，是從更深的地方。',en:'Then another light falls from the sky—no. From somewhere far deeper.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'龍焰之巔上，最後一枚月核正在燃燒。',en:'On Dragonfire Peak, the final Mooncore is burning.'}}
    ]
  },
  24:{
    title:{zh:'古龍的最後一句話',en:'The Dragon’s Last Words'},
    setting:{zh:'第五章 · 首領',en:'Chapter V · Boss'},
    before:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'赤焰古龍盤踞在最後一枚月核上，胸口烙著王都的徽記。',en:'The Ancient Flame Dragon coils upon the last Mooncore, the royal crest branded into its chest.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'牠曾是封印的看守者。直到那一夜，王座命令牠沉默。',en:'Once it kept the seal. Until the night the throne commanded it to be silent.'}},
      {who:{zh:'宮廷魔法師',en:'Court Mage'},side:'left',face:'mage',text:{zh:'如果碎片回到王座……封印會重新合上嗎？',en:'If the shards return to the throne… will the seal close again?'}}
    ],
    after:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'古龍倒下前低語：「你們不是第一次把碎片送回去。」',en:'As it falls, the dragon whispers: "You are not the first to carry the shards back."'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'五枚月核在你掌中同時亮起，指向南方——王城尖塔。',en:'The five Mooncores flare together in your palm, pointing south—to the royal spire.'}},
      {who:{zh:'下班騎士',en:'Off-duty Knight'},side:'left',face:'knight',text:{zh:'我們是在拯救世界，還是在重蹈覆轍？',en:'Are we saving the world, or repeating an old mistake?'}}
    ]
  }
};
window.DuelStoryText = {
  loc(v){ return v && typeof v === 'object' ? ((window.I18n && I18n.isEn()) ? (v.en ?? v.zh) : (v.zh ?? v.en)) : (v ?? ''); }
};
