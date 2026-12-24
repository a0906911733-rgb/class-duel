# 《職業對決 Class Duel V3.0》11 章完整劇情腳本、分鏡與 AI 影片生成提示詞

> 狀態說明：目前尚未串接正式預渲染 MP4/WebM 影片檔案；遊戲內建之 `v3-story-player.js` 以「原創動態分鏡預覽（待串接正式影片）」方式呈現，並保留按需載入 `<video>` MP4/WebM 多畫質介面。

共計 **11 章**（序章 + 第一章至第十章），每章約 145–180 秒，涵蓋 5 語系字幕、角色對話、旁白、鏡頭運動、光影、音樂／音效規劃與英文 AI 影片生成提示詞。

## 序章｜世界崩壞 (Prologue | The Shattered World)
- **章節 ID**: `prologue` | **規劃時長**: 150 秒 | **關聯關卡**: Stage #0 (序章試煉 · 苔光林地初戰)
- **副標題**: 蒼白之月碎裂之夜，十秒記憶自世間抹去
- **出場英雄 ID**: 0, 1, 4, 97
- **音樂與音效規劃**: Solemn orchestral prelude rising to tragic brass crescendo (78 BPM) · 編制：Solo cello, ethereal choir, deep taiko, harp arpeggios · 環境音效：High-altitude wind, crystalline fracture, distant thunder

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`prologue_s1`, 25s · 運鏡: `zoom_in` · 場景: `moon_shatter`)
- **光影 / 音效**: Silver moonlight halo with floating astral dust / `wind_chime`
- **旁白**: 千年以來，蒼白之月高懸王都之上，以五枚月核鎮壓著地底深淵。
- **旁白**: 人們以為，這份銀白寧靜會延續至永恆。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, panoramic night sky over a medieval fantasy citadel, giant luminous pale moon cracked with faint golden runes, camera zoom in, lighting: Silver moonlight halo with floating astral dust, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`prologue_s2`, 25s · 運鏡: `tilt_up` · 場景: `moon_shatter`)
- **光影 / 音效**: Blinding violet-gold beam piercing clouds upward / `beam_surge`
- **旁白**: 直到那道來自王室尖塔的紫金光柱貫穿天穹——蒼月當空崩解。
- **旁白**: 全大陸所有生靈的腦海中，憑空消失了整整十秒的記憶。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, massive arcane energy beam erupting from gothic royal spire into the moon, shockwave shattering lunar crust into five glowing meteors, camera tilt up, lighting: Blinding violet-gold beam piercing clouds upward, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`prologue_s3`, 25s · 運鏡: `pan_right` · 場景: `moon_shatter`)
- **光影 / 音效**: Five meteor trails streaking across starlit ruins / `meteor_fall`
- **旁白**: 五枚月核化作流星墜落四方，星界與深淵的界線開始崩塌。
- **月神化身・露娜**: 「聆聽月光的旅人啊……尋回五枚月核，拼湊出被埋葬的那十秒真相吧。」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, ethereal moon goddess silhouette floating amidst shattered lunar fragments, silver hair billowing in cosmic wind, camera pan right, lighting: Five meteor trails streaking across starlit ruins, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`prologue_s4`, 25s · 運鏡: `zoom_in` · 場景: `moss_glade`)
- **光影 / 音效**: Bioluminescent forest spores glowing in mist / `sword_draw`
- **旁白**: 第一枚月核墜入苔光林地，林間魔物受深淵低鳴影響開始暴走。
- **鬥士**: 「別退縮！握緊你的武器，我們必須守住通往王都的最後一道防線！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, determined armored vanguard warrior drawing glowing greatsword in misty bioluminescent forest, golden sparks, camera zoom in, lighting: Bioluminescent forest spores glowing in mist, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`prologue_s5`, 25s · 運鏡: `pan_left` · 場景: `moss_glade`)
- **光影 / 音效**: Warm arcane runes illuminating mossy stone circle / `magic_cast`
- **旁白**: 來自不同職業的英雄們在月光指引下集結，展開命運的職業對決。
- **魔法師**: 「這段低鳴是王室封印的禱詞……前方有魔物正試圖吞噬月核！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, robed arcane mage conjuring glowing fire and starlight runes beside a moonlight cleric in ancient forest glade, camera pan left, lighting: Warm arcane runes illuminating mossy stone circle, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`prologue_s6`, 25s · 運鏡: `orbit_pulse` · 場景: `moss_glade`)
- **光影 / 音效**: Golden dawn rays breaking through lunar eclipse / `battle_horn`
- **旁白**: 你的故事，就此拉開序幕。
- **牧師**: 「願月光庇佑你的劍鋒——旅人，準備好迎接第一場戰鬥了嗎？」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, heroic party standing ready on cliff overlooking glowing mooncore crater, dramatic rim lighting, epic RPG title moment, camera orbit pulse, lighting: Golden dawn rays breaking through lunar eclipse, volumetric dust particles, crisp linework, zero text overlay.`

## 第一章｜命運的覺醒 (Chapter 1 | Awakening of Destiny)
- **章節 ID**: `ch1` | **規劃時長**: 145 秒 | **關聯關卡**: Stage #0 (第一章戰鬥 · 苔光林地)
- **副標題**: 苔光林地的停擺鐘樓與第一枚月核共鳴
- **出場英雄 ID**: 0, 1, 2, 4
- **音樂與音效規劃**: Hopeful fantasy adventure theme with flute & strings (108 BPM) · 編制：Celtic flute, acoustic lute, orchestral strings, snare · 環境音效：Forest breeze, distant bronze bell toll, rustling leaves

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch1_s1`, 24s · 運鏡: `pan_right` · 場景: `moss_glade`)
- **光影 / 音效**: Emerald sunbeams through ancient canopy / `forest_wind`
- **旁白**: 擊退初襲的苔蘚魔物後，微弱的月核頻率引領眾人走向林地深處的古鐘樓。
- **旁白**: 鐘擺停在月碎的那一秒——彷彿時間也在此凍結。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, ancient mossy stone bell tower overgrown with glowing emerald vines in misty woodland, camera pan right, lighting: Emerald sunbeams through ancient canopy, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch1_s2`, 24s · 運鏡: `zoom_in` · 場景: `moss_glade`)
- **光影 / 音效**: Blue wind trails swirling around arrows / `bow_draw`
- **旁白**: 林梢間傳來銳利的破風聲，哨兵們發現了潛伏的異變獵手。
- **弓箭手**: 「北側樹冠有三個黑影！別讓牠們靠近月核共鳴點！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, agile fantasy archer perched on high mossy branch aiming wind-infused arrow, dynamic angle, camera zoom in, lighting: Blue wind trails swirling around arrows, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch1_s3`, 24s · 運鏡: `orbit_pulse` · 場景: `moss_glade`)
- **光影 / 音效**: Golden resonance ring expanding from hero chest / `resonance`
- **旁白**: 當旅人觸碰第一枚月核碎片，沉睡於血脈中的職業印記驟然覺醒。
- **鬥士**: 「這股力量……十種職業的戰技都在與月核呼應！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, golden runic crest glowing in midair around a warrior holding a luminous moon shard, camera orbit pulse, lighting: Golden resonance ring expanding from hero chest, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch1_s4`, 24s · 運鏡: `zoom_out` · 場景: `moss_glade`)
- **光影 / 音效**: Warm firelight pushing back purple mist / `flame_burst`
- **旁白**: 封印禱詞的殘頁在鐘樓祭壇浮現，指向下一個失落的古老王國。
- **魔法師**: 「有人刻意篡改了封印陣式……這絕非天災，而是預謀。」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, mage examining floating glowing parchment runes inside ancient stone bell chamber, camera zoom out, lighting: Warm firelight pushing back purple mist, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch1_s5`, 24s · 運鏡: `pan_left` · 場景: `moss_glade`)
- **光影 / 音效**: Moonlight barrier shimmering over party / `heal_chime`
- **旁白**: 治癒聖光撫平了眾人的疲憊，旅團正式立下尋回五枚月核的誓言。
- **牧師**: 「無論前方藏著什麼陰謀，我都會守在你們身後。」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, radiant moonlight cleric casting golden healing dome over four fantasy heroes, camera pan left, lighting: Moonlight barrier shimmering over party, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch1_s6`, 25s · 運鏡: `zoom_in` · 場景: `moss_glade`)
- **光影 / 音效**: Giant shadow rising behind bell tower silhouette / `boss_roar`
- **旁白**: 林地守護獸已被深淵侵蝕——唯有以策略與默契擊敗它，才能淨化第一枚月核！
- **旁白**: 命運的覺醒之戰，現在開始！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, towering moss-covered forest golem with glowing purple abyssal cracks rising before heroes, camera zoom in, lighting: Giant shadow rising behind bell tower silhouette, volumetric dust particles, crisp linework, zero text overlay.`

## 第二章｜失落的王國 (Chapter 2 | The Lost Kingdom)
- **章節 ID**: `ch2` | **規劃時長**: 150 秒 | **關聯關卡**: Stage #5 (第二章戰鬥 · 沉沒古都)
- **副標題**: 沉沒於月潮之下的舊王都與海王的試煉
- **出場英雄 ID**: 37, 69, 0, 1
- **音樂與音效規劃**: Melancholic aquatic strings with deep brass swells (92 BPM) · 編制：Glass harmonica, harp, cello ensemble, timpani · 環境音效：Ocean waves, underwater echo, distant stone creaking

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch2_s1`, 25s · 運鏡: `pan_right` · 場景: `sunken_kingdom`)
- **光影 / 音效**: Caustic aquamarine light dancing on marble columns / `ocean_tide`
- **旁白**: 月碎引發的潮汐退去，塵封三百年的舊王國遺址自海底浮現。
- **旁白**: 斷裂的拱門下，第二枚月核正散發著冰冷的藍光。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, breathtaking sunken gothic marble kingdom emerging from glowing bioluminescent ocean tide at twilight, camera pan right, lighting: Caustic aquamarine light dancing on marble columns, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch2_s2`, 25s · 運鏡: `zoom_in` · 場景: `sunken_kingdom`)
- **光影 / 音效**: Silver-blue water aura circling drawn blade / `water_slash`
- **旁白**: 守護遺址的傳奇劍客自水霧中現身，測試旅團是否配得上王國遺產。
- **蒼龍劍聖**: 「舊王國因傲慢沉沒……若連我的水龍斬都接不下，就別妄想踏入深處！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, azure-armored fantasy swordmaster summoning swirling water dragon around katana in flooded marble hall, camera zoom in, lighting: Silver-blue water aura circling drawn blade, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch2_s3`, 25s · 運鏡: `tilt_up` · 場景: `sunken_kingdom`)
- **光影 / 音效**: Towering tidal trident illuminating coral throne / `thunder_wave`
- **旁白**: 王座之上，沉眠的海王被失控月核喚醒，掀起吞沒遺址的巨浪。
- **海王**: 「凡人再次驚擾了深海的盟約——便讓潮汐洗淨這片背叛之地！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, majestic aquatic knight sovereign holding glowing trident on sunken coral throne surrounded by giant waves, camera tilt up, lighting: Towering tidal trident illuminating coral throne, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch2_s4`, 25s · 運鏡: `pan_left` · 場景: `sunken_kingdom`)
- **光影 / 音效**: Ancient mural glowing with golden inscriptions / `stone_shift`
- **旁白**: 潮水退開的壁畫上，刻著「十秒空白」並非首次發生——三百年前亦曾如此。
- **魔法師**: 「看這座石碑！舊王國不是毀於海嘯，而是毀於『暗影軍團』的奪核之戰！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, ancient carved stone mural glowing gold underwater showing shadowy legion besieging a lunar spire, camera pan left, lighting: Ancient mural glowing with golden inscriptions, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch2_s5`, 25s · 運鏡: `orbit_pulse` · 場景: `sunken_kingdom`)
- **光影 / 音效**: Water and lightning sparks colliding in arena / `clash_steel`
- **旁白**: 水與雷的元素交鋒在神殿中迴盪，蒼龍劍聖選擇與旅團並肩作戰。
- **鬥士**: 「我們不是掠奪者！我們是來終結這場三百年詛咒的！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, two warriors clashing blades amidst crashing glowing sea spray inside sunken temple, camera orbit pulse, lighting: Water and lightning sparks colliding in arena, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch2_s6`, 25s · 運鏡: `zoom_in` · 場景: `sunken_kingdom`)
- **光影 / 音效**: Second Mooncore levitating above swirling whirlpool / `battle_horn`
- **旁白**: 怒濤翻湧，海王的最終試煉已經展開——奪回第二枚月核！
- **旁白**: 迎戰深海霸主！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, colossal water vortex framing the glowing second mooncore and armored sea sovereign, camera zoom in, lighting: Second Mooncore levitating above swirling whirlpool, volumetric dust particles, crisp linework, zero text overlay.`

## 第三章｜暗影軍團 (Chapter 3 | The Shadow Legion)
- **章節 ID**: `ch3` | **規劃時長**: 155 秒 | **關聯關卡**: Stage #8 (第三章戰鬥 · 暗影峽谷)
- **副標題**: 無月之夜的刺客突襲與幻夜影神的真相
- **出場英雄 ID**: 90, 3, 13, 35
- **音樂與音效規劃**: Tense stealth percussion escalating into dark violin duel (126 BPM) · 編制：Pizzicato strings, dark synth bass, solo violin, sharp percussion · 環境音效：Whispering shadows, dagger clink, raven wings

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch3_s1`, 26s · 運鏡: `pan_left` · 場景: `shadow_march`)
- **光影 / 音效**: Violet eclipse fog creeping over canyon / `shadow_whisper`
- **旁白**: 離開沉沒古都的當晚，黑霧籠罩峽谷——暗影軍團的旗幟在無月夜空下展開。
- **旁白**: 他們不是野獸，而是受過嚴密訓練的月核獵殺部隊。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, army of hooded shadow knights marching through purple mist-filled canyon beneath torn black banners, camera pan left, lighting: Violet eclipse fog creeping over canyon, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch3_s2`, 26s · 運鏡: `zoom_in` · 場景: `shadow_march`)
- **光影 / 音效**: Twin crimson-violet daggers glinting in dark / `dagger_clash`
- **旁白**: 暗影統帥自虛空裂隙步出，每一道分身都帶著致命寒光。
- **幻夜影神**: 「交出月核，或許還能留你們全屍——這世界本就該歸於永夜。」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, enigmatic void assassin sovereign emerging from purple dimensional portal with twin glowing shadow blades, camera zoom in, lighting: Twin crimson-violet daggers glinting in dark, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch3_s3`, 26s · 運鏡: `pan_right` · 場景: `shadow_march`)
- **光影 / 音效**: Flash of silver steel parrying three shadows / `steel_spark`
- **旁白**: 千鈞一髮之際，曾屬暗影部隊的叛逃者現身擋下致命暗殺。
- **裂隙行者**: 「影神！你們只是深淵教團的棋子，醒醒吧！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, agile void strider deflecting shadow daggers with glowing violet energy arc, sparks flying, camera pan right, lighting: Flash of silver steel parrying three shadows, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch3_s4`, 26s · 運鏡: `zoom_out` · 場景: `shadow_march`)
- **光影 / 音效**: Crimson crescent moon glow over cliffside / `dark_pulse`
- **旁白**: 暗影軍團的真正雇主浮出水面——王都內閣竟與深淵暗中交易。
- **血族**: 「那消失的十秒……正是王室尖塔開啟深淵之門的代價。」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, crimson-cloaked noble silhouette standing on gothic cliff against blood-tinted nebula, camera zoom out, lighting: Crimson crescent moon glow over cliffside, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch3_s5`, 25s · 運鏡: `orbit_pulse` · 場景: `shadow_march`)
- **光影 / 音效**: Lantern flares illuminating ambush perimeter / `flare_burst`
- **旁白**: 旅團識破了暗影陣型的破綻，以火光與破甲反擊包圍網。
- **盜賊**: 「論藏在陰影裡，我可不輸給正規軍團！大家跟上！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, nimble rogue throwing golden flash bomb illuminating dozens of shadow assassins in canyon, camera orbit pulse, lighting: Lantern flares illuminating ambush perimeter, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch3_s6`, 26s · 運鏡: `zoom_in` · 場景: `shadow_march`)
- **光影 / 音效**: Phantom Sovereign unsheathing void eclipse blade / `battle_horn`
- **旁白**: 幻夜影神親自迎戰——唯有擊碎他的虛空領域，才能衝出暗影峽谷！
- **旁白**: 暗影對決，一觸即發！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, dramatic face-off between heroes and phantom sovereign under swirling violet void vortex, camera zoom in, lighting: Phantom Sovereign unsheathing void eclipse blade, volumetric dust particles, crisp linework, zero text overlay.`

## 第四章｜元素戰爭 (Chapter 4 | War of Elements)
- **章節 ID**: `ch4` | **規劃時長**: 150 秒 | **關聯關卡**: Stage #10 (第四章戰鬥 · 元素焦土)
- **副標題**: 焰與冰的百年裂痕，第三枚月核引爆元素失衡
- **出場英雄 ID**: 39, 88, 34, 87
- **音樂與音效規劃**: Heroic dual-theme clash: fiery brass vs crystalline piano (134 BPM) · 編制：Brass fanfare, driving strings, crystalline glockenspiel, war drums · 環境音效：Crackling magma, shattering ice, thunderbolts

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch4_s1`, 25s · 運鏡: `pan_right` · 場景: `elemental_clash`)
- **光影 / 音效**: Half molten crimson sky, half glacial sapphire storm / `element_storm`
- **旁白**: 第三枚月核墜落在火之帝國與極冰聯邦的交界，原本脆弱的停戰協議瞬間瓦解。
- **旁白**: 烈焰與暴雪席捲平原，元素精靈陷入狂亂。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, split battlefield where volcanic magma river collides with towering crystalline glacier under lightning sky, camera pan right, lighting: Half molten crimson sky, half glacial sapphire storm, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch4_s2`, 25s · 運鏡: `zoom_in` · 場景: `elemental_clash`)
- **光影 / 音效**: Blazing solar corona behind armored emperor / `solar_flare`
- **旁白**: 烈焰陣營的統治者日皇高舉聖劍，誓言以火之霸權奪取月核。
- **日皇**: 「唯有太陽之火能焚盡深淵！極冰的懦夫，讓開道路！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, regal flame-armored solar emperor raising incandescent greatsword amidst swirling embers, camera zoom in, lighting: Blazing solar corona behind armored emperor, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch4_s3`, 25s · 運鏡: `zoom_in` · 場景: `elemental_clash`)
- **光影 / 音效**: Frozen aurora beams refracting through ice crown / `ice_shatter`
- **旁白**: 極冰之主永恆冰皇展開萬里冰壁，寸步不讓。
- **永恆冰皇**: 「盲目的烈焰只會加速月核崩解——唯有絕對零度能凍結災厄！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, frost mage sovereign conjuring crystalline ice spikes and aurora halo on frozen battlefield, camera zoom in, lighting: Frozen aurora beams refracting through ice crown, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch4_s4`, 25s · 運鏡: `tilt_up` · 場景: `elemental_clash`)
- **光影 / 音效**: Golden lightning bolt cleaving fire and ice apart / `thunder_strike`
- **旁白**: 雷霆劃破長空，星隕劍帝降臨戰場中央，以十屬性共鳴斬斷雙皇攻勢。
- **星隕劍帝**: 「愚蠢！你們互相消耗的每一分魔力，都在餵養地底甦醒的古龍！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, lightning-wreathed sword emperor descending from storm clouds between walls of fire and ice, camera tilt up, lighting: Golden lightning bolt cleaving fire and ice apart, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch4_s5`, 25s · 運鏡: `orbit_pulse` · 場景: `elemental_clash`)
- **光影 / 音效**: Ten elemental sigils forming balanced star circle / `magic_harmony`
- **旁白**: 旅團以屬性克制與隊伍共鳴穩住了暴走的元素脈絡。
- **焰術師**: 「火、水、風、雷、冰、岩……當十種元素歸位，第三枚月核就能重鑄！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, ten elemental runes glowing in a circular magic array above a united squad of heroes, camera orbit pulse, lighting: Ten elemental sigils forming balanced star circle, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch4_s6`, 25s · 運鏡: `zoom_in` · 場景: `elemental_clash`)
- **光影 / 音效**: Elemental titan emerging from core crater / `battle_horn`
- **旁白**: 失控的元素聚合體現身！展現你的屬性策略，平息元素戰爭！
- **旁白**: 以元素共鳴奪取勝利！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, colossal fire-and-ice elemental golem towering over glowing crater as heroes charge, camera zoom in, lighting: Elemental titan emerging from core crater, volumetric dust particles, crisp linework, zero text overlay.`

## 第五章｜龍族復甦 (Chapter 5 | Awakening of the Dragons)
- **章節 ID**: `ch5` | **規劃時長**: 160 秒 | **關聯關卡**: Stage #14 (第五章戰鬥 · 龍脊火山)
- **副標題**: 焦土裂縫下的古龍咆哮與天災龍騎的現身
- **出場英雄 ID**: 99, 93, 96, 69
- **音樂與音效規劃**: Colossal brass & low choir dragon anthem (118 BPM) · 編制：French horns, low choir, anvil hits, pounding war drums · 環境音效：Earthquake rumble, dragon roar, volcanic ash wind

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch5_s1`, 27s · 運鏡: `tilt_up` · 場景: `dragon_wake`)
- **光影 / 音效**: Volcanic ash clouds lit orange from below / `quake_roar`
- **旁白**: 元素戰爭釋放的龐大魔力震裂了龍脊火山，沉睡千年的太古龍巢甦醒。
- **旁白**: 炙熱的龍息將整片夜空染成赤紅。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, giant volcanic caldera erupting with glowing magma rivers as colossal dragon wings unfold through ash clouds, camera tilt up, lighting: Volcanic ash clouds lit orange from below, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch5_s2`, 27s · 運鏡: `zoom_in` · 場景: `dragon_wake`)
- **光影 / 音效**: Burning crimson aura around berserker dragon lord / `dragon_roar`
- **旁白**: 被深淵怨念吞噬的滅世狂龍衝破岩層，視一切凡人為仇敵。
- **滅世狂龍**: 「鎖住吾族千年的月核碎了——如今，輪到人類品嚐滅絕的滋味！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, ferocious dark-flame dragon berserker lord swinging colossal obsidian battleaxe amidst lava plumes, camera zoom in, lighting: Burning crimson aura around berserker dragon lord, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch5_s3`, 27s · 運鏡: `orbit_pulse` · 場景: `dragon_wake`)
- **光影 / 音效**: Golden dragon-scale lance glowing through ash / `lance_charge`
- **旁白**: 傳說中的 LR 龍騎士索倫駕馭炎龍俯衝而下，一槍震退狂暴龍群。
- **天災龍騎・索倫**: 「龍族的榮耀不在屠殺弱者！想要毀滅世界，先跨過我的龍槍！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, legendary golden-crimson dragon knight diving from fiery clouds wielding glowing draconic lance, camera orbit pulse, lighting: Golden dragon-scale lance glowing through ash, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch5_s4`, 26s · 運鏡: `pan_left` · 場景: `dragon_wake`)
- **光影 / 音效**: Earth monolith shield absorbing meteor flame / `shield_wall`
- **旁白**: 岩神守護者築起千丈巨岩壁，為旅團撐出反擊的關鍵十秒。
- **岩神守護者**: 「穩住陣腳！龍族的逆鱗在胸口月紋——集中破甲攻擊！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, colossal earth-armored knight holding up glowing rune stone barrier against torrent of dragonfire, camera pan left, lighting: Earth monolith shield absorbing meteor flame, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch5_s5`, 26s · 運鏡: `zoom_out` · 場景: `dragon_wake`)
- **光影 / 音效**: Mooncore light calming ancient dragon eyes / `resonance`
- **旁白**: 在月核淨化光輝的照耀下，龍族長老吐露了神殿深處的古老秘密。
- **天災龍騎・索倫**: 「蒼白之月下藏著諸神遺留的審判神殿……有人正準備重啟它。」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, knight conversing with ancient glowing dragon spirit amidst floating golden embers, camera zoom out, lighting: Mooncore light calming ancient dragon eyes, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch5_s6`, 27s · 運鏡: `zoom_in` · 場景: `dragon_wake`)
- **光影 / 音效**: Inferno dragon boss spreading wings over caldera / `battle_horn`
- **旁白**: 鎮壓狂暴龍魂，贏得龍族盟約——龍脊火山決戰開始！
- **旁白**: 向太古龍皇發起挑戰！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, epic boss reveal of massive obsidian-and-lava dragon roaring across glowing caldera bridge, camera zoom in, lighting: Inferno dragon boss spreading wings over caldera, volumetric dust particles, crisp linework, zero text overlay.`

## 第六章｜神殿的秘密 (Chapter 6 | Secrets of the Temple)
- **章節 ID**: `ch6` | **規劃時長**: 150 秒 | **關聯關卡**: Stage #15 (第六章戰鬥 · 星光神殿)
- **副標題**: 星光聖殿的禁書庫與月神露娜的記憶碎片
- **出場英雄 ID**: 97, 91, 92, 24
- **音樂與音效規劃**: Sacred mystical choir with celestial bells (86 BPM) · 編制：Angel choir, celesta, pipe organ, gentle strings · 環境音效：Echoing marble footsteps, turning pages, harmonic chimes

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch6_s1`, 25s · 運鏡: `tilt_up` · 場景: `ancient_temple`)
- **光影 / 音效**: Shafts of golden starlight piercing cathedral dome / `temple_chime`
- **旁白**: 循著龍族指引，旅團踏入雲端之上的星光神殿——那裡供奉著第四枚月核。
- **旁白**: 神殿內外寂靜無聲，唯有星圖在穹頂緩緩轉動。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, breathtaking floating white-marble fantasy cathedral above golden clouds with giant glowing celestial astrolabe, camera tilt up, lighting: Shafts of golden starlight piercing cathedral dome, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch6_s2`, 25s · 運鏡: `zoom_in` · 場景: `ancient_temple`)
- **光影 / 音效**: Emerald life petals floating around priestess / `heal_chime`
- **旁白**: 神殿守護者生命女神使開啟禁書庫，揭露蒼白之月誕生的真相。
- **生命女神使**: 「蒼白之月並非自然星辰……它是千年前十位初代職業者以靈魂鑄成的牢籠。」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, serene nature priestess opening glowing golden grimoire inside luminous marble library, camera zoom in, lighting: Emerald life petals floating around priestess, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch6_s3`, 25s · 運鏡: `orbit_pulse` · 場景: `ancient_temple`)
- **光影 / 音效**: Spectral spirit projections surrounding arch summoner / `spirit_call`
- **旁白**: 萬靈天尊喚出千年前的殘影，重現了那場震撼世界的「十秒真相」。
- **萬靈天尊**: 「王室尖塔的光柱不是為了摧毀月亮——是為了阻止深淵主宰從月核內部破殼！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, robed arch summoner projecting holographic starry memory visions across temple hall, camera orbit pulse, lighting: Spectral spirit projections surrounding arch summoner, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch6_s4`, 25s · 運鏡: `zoom_in` · 場景: `ancient_temple`)
- **光影 / 音效**: Silver-violet moonlight enveloping Luna / `lunar_echo`
- **旁白**: 一直以微光引導旅人的露娜現出真身，她正是蒼月封印最後的意識化身。
- **月神化身・露娜**: 「我抹去了世人的十秒記憶，因為直視深淵真名者將瞬間發狂……」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, luminous moon incarnate sorceress hovering in cathedral center surrounded by orbiting silver rings, camera zoom in, lighting: Silver-violet moonlight enveloping Luna, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch6_s5`, 25s · 運鏡: `pan_right` · 場景: `ancient_temple`)
- **光影 / 音效**: Angelic wings unfurling as corrupted temple statues wake / `statue_crack`
- **旁白**: 就在此刻，深淵污染侵入神殿防禦傀儡，聖殿鐘聲發出刺耳警報！
- **天使**: 「神殿結界遭到從內部破壞！各位，守護第四枚月核！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, radiant winged seraph raising golden staff against awakening dark-veined marble temple guardians, camera pan right, lighting: Angelic wings unfurling as corrupted temple statues wake, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch6_s6`, 25s · 運鏡: `zoom_in` · 場景: `ancient_temple`)
- **光影 / 音效**: Corrupted astrolabe guardian descending from dome / `battle_horn`
- **旁白**: 淨化星光神殿的墮落守護者，揭開深淵降臨的序幕！
- **旁白**: 星光聖殿防衛戰，開始！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, giant celestial astrolabe golem with purple cracks descending in dramatic spotlight inside cathedral, camera zoom in, lighting: Corrupted astrolabe guardian descending from dome, volumetric dust particles, crisp linework, zero text overlay.`

## 第七章｜深淵降臨 (Chapter 7 | Descent of the Abyss)
- **章節 ID**: `ch7` | **規劃時長**: 165 秒 | **關聯關卡**: Stage #19 (第七章戰鬥 · 深淵裂谷)
- **副標題**: 大裂谷吞噬大地，混沌魔劍與創世魔劍的宿命交鋒
- **出場英雄 ID**: 95, 98, 29, 94
- **音樂與音效規劃**: Apocalyptic dark symphonic rock & choral fury (142 BPM) · 編制：Distorted cello, brass stabs, epic choir, double bass drums · 環境音效：Rift tearing, gravity hum, dark lightning

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch7_s1`, 28s · 運鏡: `zoom_out` · 場景: `abyss_descent`)
- **光影 / 音效**: Inverted black-violet sky tearing open above plains / `rift_tear`
- **旁白**: 第五枚月核尚未尋回，王都正下方已裂開無底深淵——紫黑天幕吞沒了白晝。
- **旁白**: 無數深淵魔軍自裂縫湧出，末日鐘聲響徹大陸。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, apocalyptic giant violet dimensional chasm splitting a fantasy continent, floating debris sucked upward, camera zoom out, lighting: Inverted black-violet sky tearing open above plains, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch7_s2`, 28s · 運鏡: `zoom_in` · 場景: `abyss_descent`)
- **光影 / 音效**: Dark crimson runes crawling up obsidian runeblade / `dark_slash`
- **旁白**: 深淵先鋒混沌魔劍皇踏出裂谷，以一劍斬斷王都外城壁。
- **混沌魔劍皇**: 「虛假的秩序終究會崩塌！唯有混沌能賜予真正的自由！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, menacing dark-armored chaos spellblade unleashing crimson-violet crescent energy wave, camera zoom in, lighting: Dark crimson runes crawling up obsidian runeblade, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch7_s3`, 28s · 運鏡: `orbit_pulse` · 場景: `abyss_descent`)
- **光影 / 音效**: Blinding white-gold genesis light splitting darkness / `holy_clash`
- **旁白**: 一道純白聖芒自雲端墜落——傳說 LR 英雄創世魔劍・阿爾忒正面迎擊！
- **創世魔劍・阿爾忒**: 「混沌與創世本是同源之刃……今天，由我親手替這場宿命畫下句點！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, radiant golden-white legendary spellblade hero clashing swords with dark chaos lord, massive shockwave, camera orbit pulse, lighting: Blinding white-gold genesis light splitting darkness, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch7_s4`, 27s · 運鏡: `pan_right` · 場景: `abyss_descent`)
- **光影 / 音效**: Wind-charged arcane bullets shredding abyssal swarm / `gun_barrage`
- **旁白**: 蒼穹魔銃皇率領空中砲擊隊覆蓋裂谷邊緣，壓制源源不絕的深淵魔潮。
- **蒼穹魔銃皇**: 「火力網已就緒！旅人，趁現在直衝裂谷核心！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, stylish wind-element fantasy gunslinger hovering above chasm firing twin luminous arcane cannons, camera pan right, lighting: Wind-charged arcane bullets shredding abyssal swarm, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch7_s5`, 27s · 運鏡: `pan_left` · 場景: `abyss_descent`)
- **光影 / 音效**: Fifth Mooncore pulsing dimly inside abyssal altar / `heartbeat_low`
- **旁白**: 裂谷最深處，第五枚月核正被深淵鎖鏈拖向時空彼端。
- **魔劍士**: 「不能讓第五枚月核落入深淵！就算撕裂時空也要追上去！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, glowing golden mooncore bound in violet chains sinking into swirling abyssal portal, camera pan left, lighting: Fifth Mooncore pulsing dimly inside abyssal altar, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch7_s6`, 27s · 運鏡: `zoom_in` · 場景: `abyss_descent`)
- **光影 / 音效**: Abyssal Vanguard raising twin chaos blades / `battle_horn`
- **旁白**: 擊潰混沌魔劍皇的封鎖線，奪回第五枚月核的線索！
- **旁白**: 深淵降臨之戰，全力迎擊！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, heroes charging across crumbling bridge toward towering chaos spellblade boss, camera zoom in, lighting: Abyssal Vanguard raising twin chaos blades, volumetric dust particles, crisp linework, zero text overlay.`

## 第八章｜時空裂縫 (Chapter 8 | The Chrono Rift)
- **章節 ID**: `ch8` | **規劃時長**: 155 秒 | **關聯關卡**: Stage #20 (第八章戰鬥 · 時空迴廊)
- **副標題**: 破碎時間軸中的記憶迷宮與十秒真相的完整拼圖
- **出場英雄 ID**: 97, 89, 13, 38
- **音樂與音效規劃**: Surreal ticking-clock polyrhythm with ethereal synth & strings (116 BPM) · 編制：Grand clockwork percussion, reverse harp, soaring strings, choir · 環境音效：Ticking gears, glass chimes, time-warp whoosh

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch8_s1`, 26s · 運鏡: `orbit_pulse` · 場景: `chrono_rift`)
- **光影 / 音效**: Floating clockwork rings and fractured mirror shards / `clock_tick`
- **旁白**: 追入裂谷的旅團墜入時空裂縫——過去、現在與未來的記憶碎片在空中漂浮。
- **旁白**: 每一面破碎鏡影裡，都映照著不同結局的《職業對決》。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, surreal cosmic corridor of giant floating golden clockwork gears and glowing memory mirrors in deep space, camera orbit pulse, lighting: Floating clockwork rings and fractured mirror shards, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch8_s2`, 26s · 運鏡: `zoom_in` · 場景: `chrono_rift`)
- **光影 / 音效**: Celestial bowstring glowing with starlight threads / `bow_draw`
- **旁白**: 守護時間軸的蒼穹箭神射出星軌箭矢，為迷失的旅團鎖定正確航道。
- **蒼穹箭神**: 「別直視錯位的幻影！沿著我的光軌前進，那就是那消失的十秒！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, radiant light-element archer drawing bow of pure starlight atop floating clockwork platform, camera zoom in, lighting: Celestial bowstring glowing with starlight threads, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch8_s3`, 26s · 運鏡: `pan_right` · 場景: `chrono_rift`)
- **光影 / 音效**: Shrine talismans sealing unstable time rifts / `talisman_ring`
- **旁白**: 巫女以神樂鈴安撫暴走的時間回音，終於揭開最後一塊記憶拼圖。
- **巫女**: 「原來如此……旅人，在那十秒裡，是你親手接住了墜落的月神意志！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, graceful light shrine maiden shaking glowing golden kagura bells surrounded by floating talismans, camera pan right, lighting: Shrine talismans sealing unstable time rifts, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch8_s4`, 26s · 運鏡: `zoom_in` · 場景: `chrono_rift`)
- **光影 / 音效**: Luna’s crystal tear crystallizing into fifth Mooncore / `resonance`
- **旁白**: 五枚月核的共鳴終於完整，塵封的諸神領域之門在時空盡頭開啟。
- **月神化身・露娜**: 「謝謝你沒有忘記月光。接下來，我們將直面製造這場輪迴的諸神。」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, five glowing mooncores orbiting Luna in a brilliant golden-violet ring before giant astral gate, camera zoom in, lighting: Luna’s crystal tear crystallizing into fifth Mooncore, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch8_s5`, 25s · 運鏡: `pan_left` · 場景: `chrono_rift`)
- **光影 / 音效**: Chrono guardians emerging from shattered hourglass / `glass_shatter`
- **旁白**: 時空審判者現身阻攔，試圖將眾人永遠放逐於時間夾縫。
- **裂隙行者**: 「沒時間猶豫了！擊破時空守衛，衝進神域大門！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, heroes leaping across shattering floating clockwork platforms toward glowing portal, camera pan left, lighting: Chrono guardians emerging from shattered hourglass, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch8_s6`, 26s · 運鏡: `zoom_in` · 場景: `chrono_rift`)
- **光影 / 音效**: Giant hourglass boss glowing blue and gold / `battle_horn`
- **旁白**: 跨越時空裂縫的最終屏障，邁向諸神之戰！
- **旁白**: 時空迴廊突破戰！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, colossal crystalline hourglass sentinel boss surrounded by orbiting clock hands, camera zoom in, lighting: Giant hourglass boss glowing blue and gold, volumetric dust particles, crisp linework, zero text overlay.`

## 第九章｜諸神之戰 (Chapter 9 | War of the Gods)
- **章節 ID**: `ch9` | **規劃時長**: 170 秒 | **關聯關卡**: Stage #23 (第九章戰鬥 · 諸神星域)
- **副標題**: 星界神域全面開戰，百位英雄並肩對抗舊神審判
- **出場英雄 ID**: 97, 98, 99, 87, 91
- **音樂與音效規劃**: Monumental full orchestra & twin choir war symphony (148 BPM) · 編制：Full symphony orchestra, brass fanfare, mixed choir, thunderous percussion · 環境音效：Celestial thunder, clashing divine weapons, cosmic winds

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch9_s1`, 29s · 運鏡: `zoom_out` · 場景: `gods_war`)
- **光影 / 音效**: Golden nebulae and shattered celestial pillars / `cosmic_thunder`
- **旁白**: 神域大門開啟，映入眼簾的是燃燒中的星界——舊神已下達「重啟世界」的審判。
- **旁白**: 他們寧可抹除所有凡人，也不願承認自己當年封印深淵的失敗。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, colossal golden celestial pantheon floating in cosmic nebula, giant divine statues awakening with blinding light, camera zoom out, lighting: Golden nebulae and shattered celestial pillars, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch9_s2`, 28s · 運鏡: `pan_right` · 場景: `gods_war`)
- **光影 / 音效**: Hundred hero silhouettes charging across rainbow starbridge / `army_charge`
- **旁白**: 十種職業、百名英雄在星橋之上集結，專屬武器同時綻放共鳴之光！
- **創世魔劍・阿爾忒**: 「凡人的命運不該由冷酷的諸神書寫！全軍——隨我迎戰神明！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, epic wide shot of fantasy heroes of ten classes charging across luminous starlight bridge wielding glowing weapons, camera pan right, lighting: Hundred hero silhouettes charging across rainbow starbridge, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch9_s3`, 28s · 運鏡: `orbit_pulse` · 場景: `gods_war`)
- **光影 / 音效**: Dragonfire and lightning spiraling around divine colossus / `divine_clash`
- **旁白**: 索倫與星隕劍帝雙翼突擊，撕裂舊神降下的審判雷網。
- **天災龍騎・索倫**: 「神明又如何？只要會流血、會動搖，就一樣能被擊敗！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, dragon knight and lightning sword emperor slicing through massive golden beams in space, camera orbit pulse, lighting: Dragonfire and lightning spiraling around divine colossus, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch9_s4`, 28s · 運鏡: `zoom_in` · 場景: `gods_war`)
- **光影 / 音效**: Radiant green-gold sanctuary shielding allies / `heal_chime`
- **旁白**: 牧師與召喚師們以生命結界守護全軍，將眾人的信念匯聚至旅人手中。
- **生命女神使**: 「我們不是為了毀滅而戰，而是為了守護每個平凡的黎明！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, priestess and summoners weaving golden-emerald light dome protecting warriors beneath falling stars, camera zoom in, lighting: Radiant green-gold sanctuary shielding allies, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch9_s5`, 28s · 運鏡: `tilt_up` · 場景: `gods_war`)
- **光影 / 音效**: Abyssal Eclipse God rising behind shattered pantheon / `boss_roar`
- **旁白**: 就在舊神防線潰散之際，吞噬諸神與深淵的終極存在「蝕月原初神」甦醒了。
- **月神化身・露娜**: 「那是當年未能徹底封印的原初之暗……旅人，準備迎向最終決戰吧！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, colossal cosmic eclipse deity made of black holes and golden rings rising over ruined astral temple, camera tilt up, lighting: Abyssal Eclipse God rising behind shattered pantheon, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch9_s6`, 29s · 運鏡: `zoom_in` · 場景: `gods_war`)
- **光影 / 音效**: Divine warlords standing before Eclipse throne / `battle_horn`
- **旁白**: 擊破諸神衛隊，踏上通往最終命運的星階！
- **旁白**: 諸神之戰，決死突圍！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, heroic vanguard facing three towering golden-and-void divine bosses on shattered starlight arena, camera zoom in, lighting: Divine warlords standing before Eclipse throne, volumetric dust particles, crisp linework, zero text overlay.`

## 第十章｜最終命運 (Chapter 10 | Final Destiny)
- **章節 ID**: `ch10` | **規劃時長**: 180 秒 | **關聯關卡**: Stage #24 (最終章決戰 · 蝕月王座)
- **副標題**: 五枚月核重鑄新月，屬於旅人的終章對決與黎明
- **出場英雄 ID**: 97, 98, 99, 0, 1, 4
- **音樂與音效規劃**: Climactic operatic finale transitioning into serene sunrise piano & strings (152 BPM) · 編制：Full orchestra, soprano solo, grand piano, chimes, victorious brass · 環境音效：Cosmic implosion, crystal chime, gentle morning breeze

### 分鏡腳本與 AI 影片提示詞
#### Shot 1 (`ch10_s1`, 30s · 運鏡: `zoom_in` · 場景: `final_destiny`)
- **光影 / 音效**: Total lunar eclipse framing obsidian throne in space / `cosmic_hum`
- **旁白**: 星界盡頭的蝕月王座前，五枚月核懸浮在旅人周身，照亮了無盡黑暗。
- **旁白**: 世界崩壞的起點與終點，此刻交會於同一瞬間。
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, lone hero standing with five orbiting golden mooncores facing colossal eclipsed moon throne in deep space, camera zoom in, lighting: Total lunar eclipse framing obsidian throne in space, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 2 (`ch10_s2`, 30s · 運鏡: `pan_right` · 場景: `final_destiny`)
- **光影 / 音效**: Starter heroes standing shoulder to shoulder with LR legends / `sword_draw`
- **旁白**: 從苔光林地一路並肩作戰的夥伴們齊聚於此，無論稀有度高低，每個人都是無可取代的光。
- **鬥士**: 「還記得我們的第一場戰鬥嗎？走吧，一起把真正的月亮還給這個世界！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, diverse lineup of starter heroes and legendary LR heroes standing together bathed in golden aura, camera pan right, lighting: Starter heroes standing shoulder to shoulder with LR legends, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 3 (`ch10_s3`, 30s · 運鏡: `orbit_pulse` · 場景: `final_destiny`)
- **光影 / 音效**: Prismatic lunar mandala expanding across cosmos / `resonance`
- **旁白**: 露娜將五枚月核與百位英雄的羈絆融為「新月聖印」，正面迎擊蝕月原初神。
- **月神化身・露娜**: 「這一次，不再需要任何犧牲與遺忘——這就是我們選擇的命運！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, breathtaking prismatic crescent moon mandala blasting cosmic darkness with radiant golden-violet beam, camera orbit pulse, lighting: Prismatic lunar mandala expanding across cosmos, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 4 (`ch10_s4`, 30s · 運鏡: `zoom_out` · 場景: `final_destiny`)
- **光影 / 音效**: Genesis Blade, Cataclysm Lance & Moon Staff striking together / `ultimate_burst`
- **旁白**: 創世魔劍、天災龍槍與月神星光三芒合一，斬裂永夜！
- **創世魔劍・阿爾忒**: 「十職業共鳴・終極奧義——破曉之裁！」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, three legendary heroes executing synchronized ultimate golden-crimson-violet slash across starry sky, camera zoom out, lighting: Genesis Blade, Cataclysm Lance & Moon Staff striking together, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 5 (`ch10_s5`, 30s · 運鏡: `tilt_up` · 場景: `final_destiny`)
- **光影 / 音效**: Pure intact silver-gold moon rising over peaceful capital / `dawn_chime`
- **旁白**: 深淵散盡，嶄新的銀金圓月升上王都夜空，失落的十秒記憶化作祝福歸還世間。
- **牧師**: 「看啊，風再次吹過苔光林地了……新的冒險，正等著我們呢。」
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, serene sunrise over restored fantasy royal capital with intact luminous golden-silver moon fading into dawn sky, camera tilt up, lighting: Pure intact silver-gold moon rising over peaceful capital, volumetric dust particles, crisp linework, zero text overlay.`

#### Shot 6 (`ch10_s6`, 30s · 運鏡: `zoom_in` · 場景: `final_destiny`)
- **光影 / 音效**: Final boss Eclipse Sovereign ready for ultimate duel / `battle_horn`
- **旁白**: 一切伏筆匯聚於此——踏上蝕月王座，迎戰《職業對決》最終命運之戰！
- **旁白**: 最終命運決戰，開啟！
- **AI Video Prompt**: `High-budget original anime fantasy RPG cinematic, 24fps, 16:9 widescreen, deep obsidian blue and champagne gold palette, climactic final RPG boss arena in cosmos with heroes facing the Eclipse Sovereign, camera zoom in, lighting: Final boss Eclipse Sovereign ready for ultimate duel, volumetric dust particles, crisp linework, zero text overlay.`
