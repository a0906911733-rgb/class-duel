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
      {"who": {"zh": "旁白", "en": "Narrator"}, "text": {"zh": "水面映出王城尖塔。你把半枚軍徽塞進守鐘人手裡，身後站著戴王冠的人。", "en": "The water shows the royal spire. You press half a crest into the keeper’s palm. A crowned figure stands behind you."}},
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
  }
};
window.DuelStoryText = {
  loc(v){ return v && typeof v === 'object' ? ((window.I18n && I18n.isEn()) ? (v.en ?? v.zh) : (v.zh ?? v.en)) : (v ?? ''); }
};

// The five campaign regions share the same zero-based indices as the battle map.
(()=>{
  const pair=(zh,en)=>({zh,en});
  const line=(zh,en,who=pair('旁白','Narrator'))=>({who,text:pair(zh,en)});
  const regions=[pair('第二章 · 凍原小徑','II · Frost Trail'),pair('第三章 · 灰燼礦坑','III · Ashen Mine'),pair('第四章 · 幽絲洞窟','IV · Gossamer Caves'),pair('第五章 · 龍焰之巔','V · Dragonfire Summit')];
  // Title, before, after (Traditional Chinese and English for each).
  const episodes=[
    ["雪中的回信", "A reply in snow", "斥候帶你到了凍原，雪狐卻叼起他的信袋往冰河拖。你得在冰面裂開前奪回信袋。", "The scout leads you north. A fox drags his satchel across cracking ice. Get it back before it sinks.", "信裡只有一枚凍硬的哨子。背面刻著「隊長，吹兩短一長」。", "Inside is a frozen whistle. Engraved on it are the words “Captain, two short notes and a long one.”"],
    ["隔冰之聲", "Under the ice", "哨音引來冰晶蝠。牠們的尖鳴蓋過冰下的敲擊聲。趕走牠們，聽清回訊。", "Crystal bats drown out a tapping beneath the ice. Drive them off and listen.", "兩短一長。你循聲掃開積雪，露出一扇堵死的救生門。", "Two short, one long. You brush snow off a jammed rescue hatch."],
    ["最後一盞燈", "The last lamp", "冰原熊撞翻了吊架。先引開牠，才能轉動絞盤，救出門下的人。", "A bear has toppled the hoist. Draw it away so the crew can crank the hatch open.", "獲救的老兵抓住你的衣袖。「隊長，你又回來了。上次你走後，狼群就守住了軍旗。」", "A rescued veteran grabs your sleeve. “Captain, you came back. Wolves have guarded our banner since you left.”"],
    ["守旗者", "The standard bearers", "霜牙狼群圍住傷兵。你吹響銅哨，把牠們引離救生門。", "Frostfang wolves surround the wounded. You whistle to draw them away from the hatch.", "狼群退到旗旁，竟然排成遠征隊的護衛陣形。狼王頸間閃著一枚軍徽。", "The pack falls back into expedition guard formation. A crest gleams at the wolf king’s throat."],
    ["冰封的命令", "Orders under ice", "第二枚月核正把救生門凍死。狼王咬住纜繩不放，你只能先逼牠鬆口。", "The second core is freezing the hatch shut. Force the wolf king to release the rescue cable.", "取下月核，冰層裂開。「奉王座之命，回收。」旗角另有一行你的字跡。「查灰燼礦坑的熔爐。」", "The core comes free. Beneath the ice the banner reads “Recover by royal order.” Your handwriting adds “Search the Ashen Mine furnace.”"],
    ["火線", "The fuse", "老兵帶你抵達礦坑。火鼠沿著火藥線往礦工的避難所竄去。截住牠們，讓老兵剪斷引線。", "The veteran guides you to the mine. Fire rats race along a fuse toward the miners’ shelter. Hold them off while the veteran cuts it.", "引線盡頭沒有炸藥，只有一箱待銷毀的軍徽。每枚都刻著同一個號碼。", "The fuse leads to a crate of crests marked for destruction. Every one bears the same number."],
    ["冷卻渠", "Coolant channel", "熔岩蟲堵住水渠。再不疏通，軍徽上的鑄字就要熔掉了。", "Lava worms clog the sluice. Clear them before the inscriptions melt.", "冷水澆下，徽背浮出第二層字。「召喚批次」。號碼記的是批次，那人名在哪裡？", "Cold water reveals a second engraving. “Summoning batch.” If the number marks a batch, where are the names?"],
    ["偷走名字的人", "The name thief", "哥布林抱著刻名銅版往爐口跑。你橫劍擋住牠的去路。", "A goblin runs for the furnace with a nameplate. Block its path.", "「我是怕他們再用它叫你回來！」牠把銅版翻過來。你的名字被刮了三遍。", "“I can’t let them call you back again!” It turns the plate over. Your name has been scratched out three times."],
    ["第三道刻痕", "The third cut", "爆裂石怪把銅版當成引火石。打落牠手裡的火星，保住最後一道刻痕。", "A blast golem strikes sparks off the plate. Disarm it to save the last inscription.", "刻痕是你慣用的反手刀法。你曾親手刮掉自己的名字。爐底還壓著一張紙。", "The cut matches your backhand stroke. You erased your own name. A page lies trapped under the furnace."],
    ["灰燼名冊", "The ash ledger", "熔岩巨像舉起第三枚月核，準備焚毀整座工坊。壓制它，讓礦工撤離。", "The magma colossus lifts the third core to burn the workshop. Hold it back while the miners escape.", "你取回月核，撿起「第三次召喚名冊」。最後一欄寫著「記憶寄存處，幽絲洞窟」。", "You recover the core and the Third Summoning Roll. Its last column reads “Memories held in the Gossamer Caves.”"],
    ["啞鈴", "A silent bell", "獲救的礦工帶你找到洞口。洞口掛著一串無舌鈴。毒蝙蝠衝向帶路的礦工，護住他手中的解毒燈。", "The rescued miner leads you past silent bells. Venom bats dive. Shield the miner’s antidote lamp.", "燈光穿過鈴孔，照出一條銀絲。你碰了碰它，耳邊竟響起第十三聲鐘。", "Lamplight through the bells reveals a silver thread. One touch and you hear the thirteenth toll."],
    ["會痛的線", "A thread that hurts", "洞穴蜘蛛正在剪斷銀絲。每斷一根，老兵就忘掉一名同伴。攔住牠們！", "Cave spiders cut the threads. With each cut the veteran forgets a comrade. Stop them!", "你接回一根線。老兵哭著喊出妹妹的名字。記憶還在網裡。", "You tie a strand together. The veteran sobs his sister’s name. The web still holds the memories."],
    ["影子的口供", "The shadow speaks", "影蛛披著你的影子，命令老兵割網。擊散幻影，別讓他動刀。", "A shadow spider wears your shape and orders the veteran to cut the web. Break the illusion before he obeys.", "幻影散去，命令卻還在重複。老兵說：「這是你那晚親口說的。」", "The illusion fades. The order keeps repeating. “Those were your words that night,” says the veteran."],
    ["繭中人", "Inside the cocoon", "繭繞屍骸被黑絲牽動，正用斷劍割網。斬斷操縱它的絲線。", "Black strands jerk a wrapped corpse into sawing through the web. Sever its puppet strings.", "屍骸掌中攥著你的半枚軍徽。另一半的斷口，正好吻合守鐘人那枚。", "The hand holds half your crest. Its torn edge matches the bell keeper’s half."],
    ["被藏起來的十秒", "Ten hidden seconds", "毒蛛女王將第四枚月核裹進網心。絲線開始勒緊活人，先救出繭裡的人。", "The spider queen seals the fourth core into her web. The strands tighten around living captives. Free them.", "月核鬆脫。十秒記憶浮現，戴冠者站在塔頂，光從腳下升起。畫面邊緣有一隻龍眼。", "The core falls loose. Ten seconds surface. Light rises beneath a crowned figure on the spire. A dragon’s eye watches from the edge."],
    ["逆流的火", "Fire against the wind", "村民認出龍眼，帶你趕往龍焰之巔。山間索橋著火了。火蜥蜴纏著橋索，趕走牠們，讓獲救的村民下山。", "The villagers recognize the eye and lead you up Dragonfire Summit. The bridge burns. Drive fire lizards off the ropes so the freed villagers can cross.", "火焰逆風指向山巔。你看見那隻龍眼再次眨動，和記憶裡一模一樣。", "Flames lean uphill against the wind. The eye on the summit blinks exactly as it did in the memory."],
    ["拒絕通行", "No passage", "龍人兵認出軍徽，舉矛封路。「上次你奉命帶走月核。這次呢？」你收劍，用劍鞘格開長矛。", "A dragon soldier bars the path. “Last time you came for the cores. And now?” Parry the spear with your scabbard.", "「我要找回那十秒。」士兵讓路，交給你一片記錄誓言的龍鱗。", "“I want those ten seconds back.” The soldier steps aside and gives you a scale that records oaths."],
    ["被奪走的誓言", "The stolen oath", "熔岩鷹叼走龍鱗，飛向熔池。逼牠降低高度，接住掉落的鱗片。", "A lava hawk snatches the scale and dives toward molten rock. Force it lower and catch the scale.", "你的聲音從鱗片裡傳出。「若我忘了，就讓我每一次都重新選。」", "Your own voice rises from the scale. “If I forget, let me choose again. Every time.”"],
    ["最後一道門", "The last gate", "龍之守衛把老兵擋在噴火口。你用軍徽引開守衛，替他爭取脫身的時間。", "A dragon guard traps the veteran over a fire vent. Distract it with the crest so he can escape.", "守衛放下兵器。「你終於先救人了。前兩次，你都先去拿月核。」", "The guard lowers its blade. “You saved him first this time. Twice before, you went straight for the core.”"],
    ["第三次選擇", "The third choice", "第五枚月核烙進古龍胸口，王室印記正逼牠焚村。擊破印記，讓牠能自己開口。", "The fifth core burns in the dragon’s chest. A royal brand compels it to burn the village. Break the brand so it can speak.", "「你們不是第一次把碎片送回去。」五核指向王城。你把它們分交同伴。「這次，讓證人一起回去。」", "“You’ve returned the shards before.” Five cores point to the capital. You divide them among your allies. “This time the witnesses come too.”"]
  ];
  episodes.forEach(([title,en,intro,start,ending,end],i)=>{
    DuelStories[i+5]={title:pair(title,en),setting:regions[Math.floor(i/5)],before:[line(intro,start)],after:[line(ending,end)]};
  });
  const memories=[
    ['別把它交回去。','Keep it from the throne.','一隻沾滿墨水的手把半枚軍徽交給守鐘人。','An ink-stained hand passes half a crest to the keeper.','我認得那道疤。那是我的手。','I know that scar. That hand is mine.'],
    ['聽，兩短一長。','Listen. Two short, one long.','雪地裡，你吹響撤退的哨音。狼群轉身護住傷員。','You whistle a retreat in the snow. Wolves turn to shield the injured.','我下令撤退，誰又下令回收？','I ordered a retreat. Who ordered recovery?'],
    ['這是第三次了。','This is the third time.','爐火裡，三張名冊疊在一起。三次簽名都出自你手。','Firelight reveals three rolls. All three signatures are yours.','每次回來，我都得重新認識自己嗎？','Must I learn who I am each time I return?'],
    ['看清楚，誰在拉線？','Who pulls the strings?','塔頂的人舉起雙手，手腕也纏著絲線。光從塔底射向月亮。','The crowned figure raises both hands. Threads bind both wrists. Light shoots up from below.','王冠證明了有人在場，卻不能證明是誰動手。','The crown places someone there. It cannot prove who fired.'],
    ['你還記得誓言嗎？','Remember your oath?','前兩次，你把五核放回塔座。每次亮光過後，所有證人都忘了那一夜。','Twice you set five cores into the tower. Each flash erased that night from every witness.','第三次，我親手刮掉名字，讓王宮無法再召我回塔。這次我要帶著證詞回王城，查出誰啟動了塔。','The third time I erased my name so the palace could never summon me back. Now I’ll take the testimony to the capital and find who activated the tower.']
  ];
  memories.forEach(([zh,en,a,b,c,d],i)=>{
    const boss=DuelStories[i*5+4];
    boss.warning=pair(zh,en);
    boss.memory=[line(a,b,pair('月之記憶','Moon Memory')),line(c,d,pair('你','You'))];
  });
})();

// One question per stage for the home button and film titles; one finding when a chapter closes.
(()=>{
 const hooks=[{"zh": "魔物為什麼只追著你？", "en": "Why do they only chase you?"}, {"zh": "停擺的鐘是誰在敲？", "en": "Who rings the stopped bell?"}, {"zh": "湖底的人影為什麼像你？", "en": "Why does the reflection look like you?"}, {"zh": "遠征隊出了什麼事？", "en": "What happened to the expedition?"}, {"zh": "你答應過史萊姆王什麼？", "en": "What did you promise the Slime King?"}, {"zh": "搶回來的信袋裡有什麼？", "en": "What is in the satchel?"}, {"zh": "冰下有人在敲門", "en": "Someone is knocking under the ice"}, {"zh": "門下的人還活著嗎？", "en": "Are they still alive down there?"}, {"zh": "狼群為什麼守著軍旗？", "en": "Why do wolves guard a banner?"}, {"zh": "是誰下令回收月核？", "en": "Who ordered the recovery?"}, {"zh": "這條火線通到哪裡？", "en": "Where does the fuse lead?"}, {"zh": "軍徽上的號碼是什麼？", "en": "What is the number on the crest?"}, {"zh": "誰偷走了你的名字？", "en": "Who stole your name?"}, {"zh": "是誰把名字刮掉的？", "en": "Who scratched it out?"}, {"zh": "你被召喚過幾次？", "en": "How often were you summoned?"}, {"zh": "沒有鈴舌的鈴為什麼會響？", "en": "How does a silent bell ring?"}, {"zh": "線斷了，會忘記誰？", "en": "Cut the thread, forget whom?"}, {"zh": "影子在學你說話", "en": "The shadow has your voice"}, {"zh": "繭裡的人是誰？", "en": "Who is inside the cocoon?"}, {"zh": "那十秒發生了什麼？", "en": "What happened in those ten seconds?"}, {"zh": "火為什麼往山上燒？", "en": "Why does fire run uphill?"}, {"zh": "上一次你做了什麼？", "en": "What did you do last time?"}, {"zh": "你發過什麼誓？", "en": "What did you swear?"}, {"zh": "先救人，還是先拿月核？", "en": "Save him, or take the core?"}, {"zh": "這次還要把月核交回去嗎？", "en": "Will you give the cores back?"}];
 const found=[{"zh": "月核上刻著王室工坊的號碼。", "en": "The core carries a royal workshop number."}, {"zh": "下令的是王座，可是旗上有你的字。", "en": "The throne gave the order, but your handwriting is on the banner."}, {"zh": "你被召喚過三次。名字是你自己刮掉的。", "en": "You were summoned three times. You erased your own name."}, {"zh": "戴王冠的人，手上也纏著線。", "en": "The crowned figure is bound by threads too."}, {"zh": "前兩次，把月核放回去的都是你。", "en": "Twice before, you were the one who put the cores back."}];
 hooks.forEach((h,i)=>{DuelStories[i].hook=h});
 found.forEach((f,i)=>{DuelStories[i*5+4].found=f});
 window.MoonOpening=[
  ['那一晚，王城的鐘敲了第十三下。','That night the royal bell struck thirteen.'],
  ['月亮碎了。','The moon broke.',null,'moon'],
  ['每個人都忘了十秒。','Everyone lost ten seconds.'],
  ['只有你，連自己的名字也忘了。','You lost even your own name.'],
  ['月亮裂成五枚月核，掉進五個地方。','Five Mooncores fell across five lands.'],
  ['碰到月核的生物，全都發了狂。','Every creature that touched one went mad.','m9'],
  ['可是牠們看見你，都像認得你。','Yet they look at you as if they know you.','m19'],
  ['「上一次，你答應過我。」','“You promised me last time.”','m4'],
  ['你答應過什麼？','What did you promise?'],
  ['找齊五枚月核，找回那十秒。','Find five Mooncores. Take back those ten seconds.']
 ];
})();

// Chapter 6: the witnesses reach the capital. Voice cloning, queue touts, rented memories and a failed bank, told as a mystery.
(()=>{
 const who={n:['旁白','Narrator'],y:['你','You'],g:['女孩','Girl'],v:['老兵','Veteran'],c:['職員','Clerk'],k:['無面之王','Faceless King']};
 const P=(zh,en)=>({zh,en}),L=(a)=>a.map(([w,zh,en,pic])=>({who:P(...who[w]),text:P(zh,en),...(pic?{pic}:{})})); // pic: 'm' shows this stage's enemy, 'traveler' shows you
 const setting=P('第六章 · 無聲王城','VI · Silent Capital');
 const eps=[
  {t:['你打來的求救','A Call for Help from You'],h:['那通求救，真的是你打的嗎？','Was that call really from you?'],
   b:[['n','進城前一晚，五個同伴的傳聲貝同時響了。打來的人，都是你。','The night before you enter the city, five friends’ calling shells ring at once. Every call is from you.'],
      ['n','「我被抓了！快把月核送到東門，別告訴別人！」連喘氣都像你。可是你就坐在營火旁，一句話也沒說。','“They caught me! Bring the cores to the east gate. Tell no one!” Even the breathing is yours. But you are sitting by the fire, silent.','traveler'],
      ['y','別聽聲音，對暗號！兩短一長，它吹不出來。','Forget the voice. Ask for our signal! Two short, one long. It can’t whistle that.'],
      ['n','黑影收起你的聲音，朝營火撲了過來。','The shadow swallows your voice and lunges at the fire.']],
   a:[['n','竊影散開，掉出一只錄音貝。裡面存了三百多人的聲音，每個都標著價錢。','The thief scatters and drops a recording shell. It holds over three hundred voices, each with a price.'],
      ['n','最舊的那一段，標籤寫著「國王」。','The oldest one is labelled “The King.”']]},
  {t:['排了三年的隊','Three Years in Line'],h:['排在最前面的人是誰？','Who is first in line?'],
   b:[['n','王城只開一道門，沒有號碼牌不能進。廣場上排了上千人，最前面那幾個，三年沒動過。','One gate is open, and no one enters without a number. A thousand people wait. The first few have not moved in three years.'],
      ['g','我想進去找媽媽。可是有人在賣號碼牌，一張要爸爸一整年的工錢。','I want to find my mom. But they’re selling the numbers. One costs a whole year of Dad’s pay.'],
      ['n','你掀開第一個人的斗篷。裡面是空的。整排都是占位子的人偶。','You lift the first cloak. It is empty. The whole front row is dolls, holding places.','m']],
   a:[['n','人偶倒下，隊伍終於往前走了。號碼牌背面印著賣家的名字：王宮事務所。','The dolls fall and the line moves at last. The seller’s name is printed on the back of each number: the Palace Office.'],
      ['n','原來是王宮自己不想讓人進城。你推開大門，街上一個人都沒有。','The palace itself wanted no one inside. You push the gate open. The streets are empty.']]},
  {t:['每晚都在的妹妹','The Sister Who Always Answers'],h:['妹妹為什麼答不出來？','Why can’t his sister answer?'],
   b:[['n','整條街只有一間店亮著燈。招牌寫著：「想念的人，每晚陪你說話。月租九枚月幣。」','One shop is lit on the whole street. “Talk every night with the one you miss. Nine moon coins a month.”'],
      ['n','老兵停在鏡子前。他過世的妹妹在鏡子裡笑著，喊了他一聲哥哥。','The veteran stops at a mirror. Inside it his late sister smiles and calls him brother.','m'],
      ['v','我付得起。讓我再跟她說一句話就好。','I can pay. Just let me talk to her once more.'],
      ['y','那你問她，你們小時候養的狗叫什麼名字？','Then ask her. What was your dog called when you were kids?'],
      ['n','她一直笑，沒有回答。鏡子裡伸出一隻手，抓住了老兵。','She keeps smiling and says nothing. A hand reaches out of the mirror and grabs him.']],
   a:[['n','鏡子碎了。月租收的不只是錢。每聊一晚，就會拿走一段真正的回憶。','The mirror breaks. The rent was never only money. Every night of talk took away one real memory.'],
      ['v','小白。那隻狗叫小白。我差一點，連這個都給出去了。','Snowy. The dog was called Snowy. I almost gave that away too.'],
      ['n','帳單最下面有一行小字：回憶代管，月光銀行。','Small print at the foot of the bill: memories held by Moonlight Bank.']]},
  {t:['歸零的存摺','The Empty Passbook'],h:['大家的回憶存到哪去了？','Where did all the memories go?'],
   b:[['n','月光銀行說，把回憶存進來，一年後加倍還你。今天早上，它倒了。','Moonlight Bank promised to double any memory in a year. This morning it closed for good.'],
      ['n','門口擠滿了人。有人想不起自己家在哪。金庫裡，一個小職員被反鎖著，拼命拍門。','A crowd fills the steps. Some cannot remember where they live. A young clerk is locked in the vault, pounding on the door.'],
      ['y','先救人！帳等一下再算。','Get them out first! The books can wait.'],
      ['n','守金庫的石衛醒了。它肚子裡裝的，全是別人的一輩子。','The vault keeper wakes. Its belly is full of other people’s lives.']],
   a:[['n','石衛倒下，回憶像雪一樣飄回街上。有人哭了，他想起家裡還有人在等他吃飯。','The keeper falls and memories drift over the street like snow. A man weeps. He remembers someone is keeping dinner warm for him.'],
      ['c','我偷偷留了最後一頁帳！所有回憶都匯進同一個戶頭。','I kept the last page! Every memory went into one account.'],
      ['n','戶名寫著「國王」。地址不在王座，在塔底。','The name on it is “The King.” The address is not the throne. It is beneath the tower.']]},
  {t:['沒有臉的國王','The King Without a Face'],h:['王冠底下到底是誰？','Who is under the crown?'],
   b:[['n','王座上的人穿著盔甲，戴著王冠，一動也不動。','A figure sits on the throne in armor and crown, perfectly still.','m'],
      ['k','把月核還給我。你每一次，都還了。','Return the cores to me. You always have.'],
      ['n','這聲音和錄音貝裡的「國王」一模一樣，連停頓的地方都一樣。','It is the King from the recording shell. Even the pauses are the same.'],
      ['n','你走上前，掀開面甲。裡面沒有人，只有一把絲線。','You step up and lift the visor. No one is inside. Only threads.']],
   a:[['n','盔甲散了一地。真正的國王早就不在了。這三年下命令的，只是一段學他說話的聲音。','The armor falls apart. The real king is long gone. For three years, the orders came from a voice that had learned to sound like him.'],
      ['n','絲線往下，一路伸進塔底。黑暗裡，有東西正在練習說話。','The threads run down beneath the tower. In the dark, something is practicing how to talk.'],
      ['n','它練習的那兩個字，是你的名字。','The word it is practicing is your name.'],
      ['n','第十三聲鐘又響了。塔底的門打開，走出一個和你一模一樣的人。','The thirteenth bell tolls again. The door below opens, and out steps someone exactly like you.','traveler']]}
 ];
 eps.forEach((e,i)=>{DuelStories[25+i]={title:P(...e.t),setting,before:L(e.b),after:L(e.a),hook:P(...e.h)}});
 const boss=DuelStories[29];
 boss.found=P('國王早就不在了。下命令的，是一段學他說話的聲音。','The king is long gone. A voice that learned to sound like him gave the orders.');
 boss.warning=P('他上一次眨眼，是什麼時候？','When did he last blink?');
 boss.memory=[{who:P('月之記憶','Moon Memory'),text:P('月亮碎掉的那一晚，真正的國王推開塔底的門。「別怕。我只是想再聽她說一次話。」','The night the moon broke, the real king opened the door beneath the tower. “Don’t be afraid. I only want to hear her speak once more.”')},
  {who:P('你','You'),text:P('所以沒有人想毀掉月亮。是有人捨不得放手。','So no one meant to destroy the moon. Someone could not let go.')}];
})();
