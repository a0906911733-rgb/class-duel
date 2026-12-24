'use strict';
// Episode keys use the existing zero-based stage index. No progression or rewards live here.
// Every title / setting / speaker / line carries {zh, en}; read them through DuelStoryText.loc().
window.DuelStories = {
  0:{
    title:{zh:'靜林中的低鳴',en:'A Hum in the Silent Wood'},
    setting:{zh:'第一章 · 苔光林地',en:'Chapter I · Mossy Glade'},
    before:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'第一枚月核墜入苔光林地。自那夜起，林中再沒有風。',en:'The first Mooncore fell into the Mossy Glade. Since that night, no wind has moved the forest.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'苔蘑菇群在霧裡低鳴，重複著同一段旋律。',en:'The moss mushrooms hum beneath the fog, repeating a single melody.'}},
      {who:{zh:'宮廷魔法師',en:'Court Mage'},side:'left',face:'mage',text:{zh:'這是王室封印的禱詞……野生的魔物，不該知道它。',en:'That is the royal sealing chant… No wild creature should know it.'}}
    ],
    after:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'最後一朵蘑菇倒下，低鳴仍在孢子裡迴盪。',en:'The last mushroom falls, yet the hum lingers in the drifting spores.'}},
      {who:{zh:'下班騎士',en:'Off-duty Knight'},side:'left',face:'knight',text:{zh:'旋律朝北方延伸，像在替什麼東西指路。',en:'The melody drifts north, as if guiding something onward.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'遠處，一座被藤蔓纏住的鐘樓，靜得反常。',en:'In the distance, a bell tower strangled by vines stands strangely still.'}}
    ]
  },
  1:{
    title:{zh:'停擺的鐘',en:'The Stopped Bell'},art:'bell',
    setting:{zh:'第一章 · 苔光林地',en:'Chapter I · Mossy Glade'},
    before:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'傾頹的鐘樓被藤蔓纏得密不透風。',en:'The ruined bell tower is bound tight in vines.'}},
      {who:{zh:'藤蔓精',en:'Vine Spirit'},side:'right',face:'vine',text:{zh:'別碰它。它停在月亮墜落的那一秒。',en:'Do not touch it. It stopped at the very second the moon fell.'}},
      {who:{zh:'宮廷魔法師',en:'Court Mage'},side:'left',face:'mage',text:{zh:'全城都忘了那十秒。這口鐘，卻記得。',en:'The whole city forgot those ten seconds. This bell remembers.'}}
    ],
    after:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'藤蔓鬆開，鐘壁內側刻著一行細字：「光，自下方而來。」',en:'The vines loosen. Inside the bell, thin letters read: "The light came from below."'}},
      {who:{zh:'藤蔓精',en:'Vine Spirit'},side:'right',face:'vine',text:{zh:'我纏住它，是怕有人再聽見它響。',en:'I bound it so no one would ever hear it ring again.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'湖底深處，有一點金光正在閃爍。',en:'Deep on the lakebed, a fleck of gold is flickering.'}}
    ]
  },
  2:{
    title:{zh:'湖底的倒影',en:'Reflection on the Lakebed'},art:'lake',
    setting:{zh:'第一章 · 苔光林地',en:'Chapter I · Mossy Glade'},
    before:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'湖心深處，一枚星石碎片靜靜躺在淤泥裡。',en:'Far out in the lake, a Starstone shard lies still in the silt.'}},
      {who:{zh:'小史萊姆',en:'Little Slime'},side:'right',face:'little',text:{zh:'別看水面。裡面有人在看我們。',en:'Do not look at the water. Someone inside is watching us.'}},
      {who:{zh:'宮廷魔法師',en:'Court Mage'},side:'left',face:'mage',text:{zh:'碎片映出的，不是湖底。',en:'What the shard reflects is not the lakebed.'}}
    ],
    after:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'碎片翻轉，映出一座高塔——以及塔頂一個戴著王冠的剪影。',en:'The shard turns, revealing a tall spire—and atop it, a silhouette wearing a crown.'}},
      {who:{zh:'下班騎士',en:'Off-duty Knight'},side:'left',face:'knight',text:{zh:'那道光，是從王城尖塔射上去的。',en:'That beam was fired upward from the royal spire.'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'王冠的主人，至今仍坐在王座上。',en:'The crown’s owner still sits upon the throne.'}}
    ]
  },
  3:{
    title:{zh:'樹皮上的倒數',en:'A Countdown in the Bark'},art:'hollow',
    setting:{zh:'第一章 · 苔光林地',en:'Chapter I · Mossy Glade'},
    before:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'古樹的樹皮上，爪痕一道道向下排列。',en:'Claw marks run down the bark of an ancient tree, line after line.'}},
      {who:{zh:'樹皮熊',en:'Bark Bear'},side:'right',face:'bear',text:{zh:'這些不是警告外人的記號。',en:'These are not warnings to outsiders.'}},
      {who:{zh:'樹皮熊',en:'Bark Bear'},side:'right',face:'bear',text:{zh:'是上一支遠征隊，刻下的倒數。',en:'They are a countdown, carved by the last expedition.'}}
    ],
    after:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'倒數停在「一」。旁邊的名字，全被劃掉了。',en:'The count stops at one. Every name beside it has been crossed out.'}},
      {who:{zh:'宮廷魔法師',en:'Court Mage'},side:'left',face:'mage',text:{zh:'他們也來收集碎片……也都以為自己在拯救世界。',en:'They came to gather the shards too… and they too believed they were saving the world.'}},
      {who:{zh:'樹皮熊',en:'Bark Bear'},side:'right',face:'bear',text:{zh:'最後一筆，沒有刻完。',en:'The final stroke was never finished.'}}
    ]
  },
  4:{
    title:{zh:'第一枚月核',en:'The First Mooncore'},art:'king',
    setting:{zh:'第一章 · 首領',en:'Chapter I · Boss'},
    before:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'林地盡頭，森林史萊姆王盤踞在第一枚月核之上。',en:'At the forest’s end, the Forest Slime King coils atop the first Mooncore.'}},
      {who:{zh:'森林史萊姆王',en:'Forest Slime King'},side:'right',face:'slime',text:{zh:'回去……不要把它帶回王座。',en:'Turn back… Do not carry it back to the throne.'}},
      {who:{zh:'宮廷魔法師',en:'Court Mage'},side:'left',face:'mage',text:{zh:'牠不是在守護碎片。牠在阻止我們帶走它。',en:'It is not guarding the shard. It is stopping us from taking it.'}}
    ],
    after:[
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'月核表面浮出一串煉金序號——來自王城尖塔的工坊。',en:'An alchemical serial surfaces on the Mooncore—from the workshops of the royal spire.'}},
      {who:{zh:'森林史萊姆王',en:'Forest Slime King'},side:'right',face:'slime',text:{zh:'別……交回王座……',en:'Do not… return it to the throne…'}},
      {who:{zh:'旁白',en:'Narrator'},text:{zh:'碎片漸漸冷卻。北方的凍原上，第二枚月核正在等待。',en:'The shard grows cold. On the northern tundra, the second Mooncore waits.'}}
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
