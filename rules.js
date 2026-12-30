'use strict';
const Duel=(()=>{
const C=[], K={}, extra={}, hooks=[],strategy={};
function cardCost(f){
  if(!f)return 1;
  if(typeof f.e==='number')return f.e;
  if(f.cost)return 0;
  const dmg=(f.d||0)*(f.hits||1);
  if(!f.d&&!f.ar&&!f.heal&&!f.dg&&!f.ps&&!f.wk)return 0;
  const power=dmg+(f.pierce?1.4:0)+(f.back?f.back*0.45:0)
    +(f.ar||0)*0.9+(f.heal||0)*0.95
    +(f.leech||0)*0.75+(f.drain||0)*0.75
    +(f.wk||0)*0.55+(f.bo||0)*0.55
    +(f.ps||0)*0.65+(f.draw||0)*0.85
    +(f.dg?3.5:0)+(f.discard?0.8:0)+(f.steal?1.2:0);
  if(power>=9.0)return 3;
  if(power>=5.7)return 2;
  return 1;
}
function add(n,h,tag,color,rows,id=C.length){
  const deck=[],keys=[];
  rows.forEach(([name,desc,copies,fx],i)=>{
    const k='c'+id+'_'+i; K[k]={name,desc,...fx,e:cardCost(fx)}; keys.push(k); for(let j=0;j<copies;j++)deck.push(k);
  });
  // Ensure every class deck has at least 5 cheap (0-1 energy) cards for smooth 3-energy play
  if(deck.filter(k=>K[k].e<=1).length<5){
    const twos=keys.filter(k=>K[k].e===2).sort((a,b)=>((K[a].d||0)*(K[a].hits||1)+(K[a].ar||0)+(K[a].heal||0))-((K[b].d||0)*(K[b].hits||1)+(K[b].ar||0)+(K[b].heal||0)));
    if(twos.length)K[twos[0]].e=1;
  }
  C[id]={id,n,h,tag,color,deck};
}
add('鬥士',31,'重甲蓄力','#f68b69',[
 ['重擊','造成 6 點傷害',5,{d:6}],['舉盾','護甲 +5',4,{ar:5}],['怒吼','下次攻擊 +4',3,{bo:4}]]);
add('魔法師',21,'冰火爆發','#c5a1ff',[
 ['火球','造成 7 點傷害',4,{d:7}],['冰箭','傷害 4 · 敵下次攻擊 −3',4,{d:4,wk:3}],['魔力湧動','傷害 2 · 抽 2 張牌',4,{d:2,draw:2}]]);
add('弓箭手',23,'穿甲連擊','#79e4af',[
 ['精準射擊','穿甲傷害 4',4,{d:4,pierce:1}],['連射','攻擊 2 次 · 每次 3',6,{d:3,hits:2}],['閃避','閃避下次攻擊',2,{dg:1}]]);
add('盜賊',23,'偷牌施毒','#76d9ff',[
 ['背刺','傷害 4 · 敵無甲時 7',4,{d:4,back:3}],['偷竊','偷取隨機 1 張敵牌',3,{steal:1}],['毒刃','傷害 2 · 中毒 3 回合',5,{d:2,ps:3}]]);
add('牧師',31,'聖光治癒','#ffd999',[
 ['聖光','造成 4 點傷害',5,{d:4}],['治療','回復 6 點生命',4,{heal:6}],['神聖護盾','護甲 +6',3,{ar:6}]]);
add('狂戰士',24,'浴血反擊','#ff7958',[
 ['嗜血斬','傷害 4 · 命中回復 2',5,{d:4,leech:2}],['狂怒','自損 3 · 下次攻擊 +4',3,{cost:3,bo:4}],['旋風斬','攻擊 2 次 · 每次 3',4,{d:3,hits:2}]]);
add('死靈法師',23,'詛咒吸魂','#9cde7c',[
 ['吸魂','傷害 4 · 傷及生命回 2',5,{d:4,drain:2}],['詛咒','中毒 3 回合 · 敵攻擊 −2',4,{ps:3,wk:2}],['骨盾','護甲 +5',3,{ar:5}]]);
add('聖騎士',29,'攻守兼備','#95c8ff',[
 ['審判','造成 5 點傷害',5,{d:5}],['聖盾','護甲 +6',4,{ar:6}],['祈禱','回復 3 · 護甲 +3',3,{heal:3,ar:3}]]);
add('武僧',24,'連拳化勁','#ffbd62',[
 ['連環拳','攻擊 3 次 · 每次 2',6,{d:2,hits:3}],['運氣','下次攻擊 +3 · 抽 1 張',3,{bo:3,draw:1}],['化勁','閃避下次攻擊',3,{dg:1}]]);
add('吟遊詩人',26,'擾亂削弱','#ff96ce',[
 ['不和諧音','傷害 4 · 命中棄敵牌 1',6,{d:4,discard:1}],['戰歌','回復 3 · 下次攻擊 +4',3,{heal:3,bo:4}],['安眠曲','傷害 2 · 敵下次攻擊 −4',3,{d:2,wk:4}]]);
// Stable identifiers keep existing decks and saved progress compatible.
const roster=[0,1,2,3,4,5,6,7,8,9,...Array.from({length:25},(_,k)=>15+k)];
const monsters=[100,101,102,103,104];
function describe(f){
 const parts=[];
 if(f.d)parts.push((f.pierce?'穿甲 ':'傷害 ')+f.d+(f.hits?' × '+f.hits:'')+(f.back?' · 無甲 +'+f.back:''));
 for(const [k,t] of [['ar','護甲 +'],['heal','回復 '],['leech','命中回 '],['drain','吸血 '],['wk','敵攻擊 −'],['bo','下次攻擊 +'],['draw','抽牌 '],['cost','自損 ']])if(f[k])parts.push(t+f[k]);
 if(f.ps)parts.push('中毒 '+f.ps+' 回合');
 if(f.dg)parts.push('閃避一次');
 if(f.discard)parts.push('棄敵牌 1');
 if(f.steal)parts.push('偷牌 1');
 return parts.join(' · ');
}
function job(id,name,hp,tag,color,...cards){
 add(name,hp,tag,color,cards.map(([n,num,f])=>[n,describe(f),num,f]),id)
}
job(15,'劍豪',24,'拔刀反擊','#8db2ff',['居合',5,{d:5,back:2}],['架勢',4,{ar:4,bo:2}],['燕返',3,{d:2,hits:3}]);
job(16,'冰術師',24,'霜甲遲滯','#88e6fd',['霜刃',5,{d:5,wk:1}],['冰壁',4,{ar:6,draw:1}],['極寒',3,{d:3,wk:3}]);
job(17,'雷祭司',23,'引雷蓄電','#c192ff',['閃電鏈',5,{d:3,hits:2}],['引雷',3,{bo:4,heal:2}],['天罰',4,{d:5,pierce:1}]);
job(18,'鍊金師',24,'毒霧煉藥','#ace87d',['酸蝕瓶',5,{d:3,ps:2}],['活力藥劑',3,{heal:5,draw:1}],['銀汞彈',4,{d:5,ar:1}]);
job(19,'重盾兵',30,'鐵壁推進','#90c2ed',['盾擊',6,{d:4,ar:1}],['壁壘',3,{ar:7}],['列陣',3,{ar:3,bo:3}]);
job(20,'忍者',23,'暗器致盲','#ea8aa3',['手裏劍',5,{d:2,hits:3}],['煙幕',3,{dg:1,draw:1}],['封喉',4,{d:4,wk:2}]);
job(21,'德魯伊',26,'森靈復甦','#80df9e',['荊棘',5,{d:4,drain:2}],['藤甲',4,{ar:4,heal:2}],['孢子',3,{ps:3,draw:1}]);
job(22,'槍騎兵',26,'破陣穿刺','#85c8ee',['破陣槍',5,{d:5,pierce:1}],['突進',4,{d:4,bo:2}],['鐵騎',3,{ar:5,bo:1}]);
job(23,'海盜',25,'劫掠壓制','#e8bf80',['火銃',5,{d:6}],['劫掠',3,{d:2,steal:1}],['砲火',4,{d:3,hits:2}]);
job(24,'天使',25,'光翼庇佑','#ffe4a3',['光矛',5,{d:5,heal:1}],['天羽',3,{dg:1,heal:1}],['祝禱',4,{heal:4,bo:2}]);
job(25,'鍛造師',27,'鍛甲強襲','#ffa06a',['戰錘',5,{d:5,ar:1}],['淬鍊',3,{ar:3,bo:3}],['熔渣',4,{d:4,wk:1}]);
job(26,'潮舞者',24,'迴潮連舞','#60e5df',['潮湧',5,{d:3,hits:2}],['回浪',4,{d:3,heal:3}],['踏波',3,{dg:1,bo:1}]);
job(27,'沙刃客',24,'沙幕奇襲','#ffcc78',['彎刀',5,{d:4,back:3}],['沙幕',4,{wk:3,ar:2}],['流沙',3,{d:4,ps:1}]);
job(28,'幻術師',24,'迷霧控牌','#bf95fa',['幻彈',5,{d:4,discard:1}],['迷蹤',3,{dg:1,draw:1}],['夢魘',4,{d:4,wk:2}]);
job(29,'魔劍士',25,'血契魔刃','#ef7e72',['魔刃',5,{d:5,drain:1}],['血祭',3,{cost:2,bo:6,draw:1}],['魔鎧',4,{ar:4,bo:2}]);
job(30,'馴鷹師',25,'空襲偵察','#f2cd75',['鷹爪',5,{d:5,draw:1}],['俯衝',4,{d:4,back:3}],['護翼',3,{ar:4,wk:2}]);
job(31,'風劍士',24,'疾風追擊','#67f5e1',['風切',5,{d:2,hits:3}],['瞬步',3,{dg:1,bo:1}],['風壓',4,{d:5,wk:1}]);
job(32,'巫醫',25,'蠱毒續命','#99e294',['蠱刺',5,{d:2,ps:3}],['還魂',3,{heal:4,ar:2}],['怨火',4,{d:5,drain:1}]);
job(33,'疫醫',25,'瘟疫隔離','#fbcb92',['病灶',4,{d:3,ps:2}],['隔離',4,{ar:4,wk:2}],['手術刀',4,{d:4,pierce:1,heal:1}]);
job(34,'焰術師',22,'烈火爆燃','#ff8352',['炎爆',5,{d:7}],['灼痕',4,{d:4,ps:1}],['燃魂',3,{d:2,bo:4}]);
job(35,'血族',23,'汲血誓約','#ef8ba5',['夜吻',6,{d:4,drain:2}],['蝠群',4,{d:2,hits:3}],['血霧',2,{dg:1,heal:1}]);
job(36,'砲擊手',25,'裝填轟炸','#f5c380',['榴彈',4,{d:7}],['裝填',4,{bo:4,ar:1,draw:1}],['散彈',4,{d:2,hits:3}]);
job(37,'海王',27,'深潮鎮壓','#73d3fb',['三叉戟',5,{d:5,wk:1}],['海嘯',4,{d:6}],['潮盾',3,{ar:5,heal:1}]);
job(38,'巫女',25,'符咒結界','#ffacc7',['破魔符',5,{d:4,pierce:1,bo:1}],['結界',3,{ar:6,heal:1}],['鎮魂',4,{d:3,wk:3}]);
job(39,'日皇',26,'日冕裁決','#f9ce71',['日輪',5,{d:5,bo:1}],['曙光',4,{heal:4,bo:2}],['聖焰',3,{d:5,pierce:1}]);
job(100,'森林史萊姆',14,'苔光林地','#7fe9a0',['彈跳',6,{d:2}],['黏液',3,{wk:1}],['分裂',3,{heal:2}]);
job(101,'霜牙狼',24,'凍原小徑','#8adaff',['撕咬',6,{d:5}],['嚎叫',3,{bo:2}],['撲擊',3,{d:3,hits:2}]);
job(102,'熔岩巨像',26,'灰燼礦坑','#ffa85f',['碎石',5,{d:6}],['石殼',4,{ar:4}],['震地',3,{d:3,wk:1}]);
job(103,'毒蛛女王',27,'幽絲洞窟','#d998ff',['毒牙',4,{d:2,ps:2}],['蛛網',4,{d:3,wk:2}],['飛撲',4,{d:5}]);
job(104,'赤焰古龍',27,'龍焰之巔','#fc8355',['龍焰',5,{d:6}],['龍爪',4,{d:3,hits:2}],['熔岩鎧',3,{ar:5,bo:1}]);
// Measured against both starting orders. Override only the count of each existing card.
function tune(table){
 for(const [id,stats] of Object.entries(table)){
  const c=C[id];c.h=stats[0];
  if(stats.length>1)c.deck=stats.slice(1).flatMap((n,j)=>Array(n).fill('c'+id+'_'+j));
 }
}
tune({"0":[32,5,3,4],"1":[21,5,4,3],"2":[23,3,6,3],"3":[23],"4":[31,4,4,4],"5":[25,6,3,3],"6":[24,4,4,4],"7":[31,6,3,3],"8":[24,7,1,4],"9":[28,7,3,2],"15":[22],"16":[29],"17":[23,6,3,3],"18":[23,3,5,4],"19":[35,6,4,2],"20":[24,6,3,3],"21":[25,5,5,2],"22":[25],"23":[25,4,4,4],"24":[24,4,3,5],"25":[29],"26":[22],"27":[22],"28":[27,5,2,5],"29":[31],"30":[24],"31":[24,5,2,5],"32":[23,6,3,3],"33":[25],"34":[22,4,4,4],"35":[23,5,5,2],"36":[22,5,5,2],"37":[25,5,5,2],"38":[25],"39":[23]});
const wheel='水火風地雷光暗',colors=['#73d8ff','#ff9870','#71eec2','#edbd84','#efafff','#fff3a2','#c7a5ff'];
[[16,26,23,37,32,101],[1,5,34,25,39,102,104],[2,9,15,31,30],[0,8,19,21,18,27,100],[17,22,29,36],[4,7,24,38],[3,6,20,28,33,35,103]].forEach((a,i)=>a.forEach(id=>C[id].el=wheel[i]));
const strong=(a,b)=>{
 if(!a||!b)return false;
 if(typeof window!=='undefined'&&window.V3Heroes?.elemMultiplier)return window.V3Heroes.elemMultiplier(a,b)>1;
 return '火風地雷水暗光'[wheel.indexOf(a)]===b;
};
const weak=b=>{
 if(!b)return undefined;
 if(typeof window!=='undefined'&&window.V3Heroes?.elemMultiplier){
   const keys=['fire','water','wind','earth','lightning','light','dark','nature','ice','void'];
   const found=keys.find(k=>window.V3Heroes.elemMultiplier(k,b)>1);
   if(found)return found;
 }
 return [...wheel].find(a=>'火風地雷水暗光'[wheel.indexOf(a)]===b);
};
function element(g,p,q,n){
 if(n<=0)return n;
 if(typeof window!=='undefined'&&window.V3Heroes){
  const aEl=C[p.cl]?.v3El||C[p.cl]?.el, dEl=q.el||C[q.cl]?.v3El||C[q.cl]?.el;
  const mult=window.V3Heroes.elemMultiplier(aEl,dEl);
  if(mult>1){const eff=mult+(p.kit?.v3Combat?.elemExtra||0);g.edge=true;if(!p.spent){p.spent=true;log(g,'屬性剋制 ×'+eff.toFixed(2)+'！'+C[p.cl].n);}return Math.max(n+1,Math.round(n*eff));}
  if(mult<1){return Math.max(1,Math.round(n*mult));}
 }
 if(!p.spent&&strong(C[p.cl].el,q.el||C[q.cl].el)){
  p.spent=true;g.edge=true;log(g,'效果絕佳！'+C[p.cl].n+' 剋制 +1');return n+1
 }
 return n
}


const chapters=[
 ['苔光林地','地','苔蘑菇 藤蔓精 小史萊姆群 樹皮熊 森林史萊姆王',[13,16,20,23,40],
 ['只會普通攻擊，點一張攻擊牌試試','每兩輪吸取 1 生命','第 3、6 輪各回復 2','開場樹皮護甲 4','半血以下分裂，兩個分身都要打倒'],['彈跳','雙重彈跳','沉重壓頂',8],4,'林間拾光者',
 '林地的低鳴停了。第一枚月核底下，壓著一串王室序號，和一句低語：「不要把它交回王座。」'],
 ['凍原小徑','水','雪狐 冰晶蝠 冰原熊 霜牙狼群 霜牙狼王',[21,24,27,30,50],
 ['開場閃避一次','每輪吸血 1','每三輪冰甲 +3','半血以下攻擊 +2','每三輪凍結一張手牌一輪。第二階段狼群追擊 +2'],['雪爪','狼群撲擊','冰牙撕咬',10],1,'踏雪先鋒',
 '冰層吐出一面凍結的旗幟：「奉王座之命，回收。」上一支遠征隊，再也沒有回到王都。'],
 ['灰燼礦坑','火','火鼠 熔岩蟲 礦坑哥布林 爆裂石怪 熔岩巨像',[28,31,34,38,60],
 ['首擊多 2 傷害','每輪護甲 +1，水可消甲','每三輪削弱 2','每三輪爆裂 +3','每輪熔岩護甲 +1（結伴 +3），水攻擊破甲。火山爆發無法削弱'],['石拳','灼熱重錘','火山爆發',14],0,'熔火鍛星者',
 '熔爐底下露出一份燒焦的名冊：「召喚名冊 · 第三次」。那麼，我們是第幾次？'],
 ['幽絲洞窟','暗','毒蝙蝠 洞穴蜘蛛 影蛛 繭繞屍骸 毒蛛女王',[35,38,41,45,65],
 ['每兩輪施毒一次','每三輪結網，攻擊 −2','首擊閃避','每三輪回復 4','奇數輪的蛛網讓最高傷害牌 −2。毒卵出現後兩輪內打出 8 傷，否則女王回復 8'],['毒牙','蛛絲絞殺','劇毒風暴',12],3,'破繭之光',
 '斷裂的蛛網升起被奪走的十秒：尖塔上戴冠的身影，以及一道自下方升起的光。'],
 ['龍焰之巔','火','火蜥蜴 龍人兵 熔岩鷹 龍之守衛 赤焰古龍',[43,47,51,56,90],
 ['半血以下攻擊 +2','開場護甲 5','每三輪俯衝 +4','每兩輪護甲 +3','火轉暗，弱點水轉光。絕望之焰每輪削減 1 護甲上限'],['龍爪','絕望之焰','烈焰吐息',18],7,'月輝守護者',
 '古龍最後的低語：「你們不是第一次把碎片送回去。」五枚月核同時亮起，指向南方的王城尖塔。'],
 ['無聲王城','光','回聲竊影 占位人偶 租來的影子 吞帳石衛 無面之王',[60,64,68,72,110],
 ['每三輪迷惑一張手牌，那張暫時不能出','開場護甲 8，每兩輪再補護甲','每輪偷走 3 生命','每三輪護甲增加，並削弱你 2','奇數輪讓你傷害最高的牌 −2。半血以下換成暗屬性，每三輪再迷惑一張手牌'],['學舌','假聲連擊','第十三聲鐘',20],2,'識聲之人',
 '王座上只剩一副空盔甲。這三年下命令的，是一段學國王說話的聲音。絲線往下，伸進塔底。']
];
// Solo encounter stats: HP, base hit, optional fourth-round finisher.
// Keep the original co-op health and special attack values.
const soloStats=[
 [32,4], [44,5], [62,5.5], [69,5], [68,5,8],
 [170,6], [191,6.5], [170,8], [183,8], [230,9,15],
 [244,9.5], [247,10], [245,14.5], [270,14], [306,16,26],
 [349,16], [379,20.5], [401,19.5], [433,23], [539,27,44],
 [533,21.5], [599,26.5], [576,35], [617,32], [754,41,68],
 [700,35], [720,37], [760,39], [780,40], [840,42,69]
];
// Recommended level per stage. Chapters 2-5 expect a hero who has been trained along the way.
const stageLv=[1,1,2,2,3, 5,6,7,8,10, 12,14,16,18,20, 23,26,29,32,35, 39,43,47,51,56, 57,58,59,60,60];
const stages=chapters.flatMap(([area,el,names,hps,tips,moves,egg,title,scene],ch)=>names.split(' ').map((name,k)=>({
 name,ch,k,area,el,hp:soloStats[5*ch+k][0],attack:soloStats[5*ch+k][1],
 partyHp:ch?Math.round(soloStats[5*ch+k][0]*1.6):Math.round(hps[k]*1.7),partyBig:ch?Math.round((soloStats[5*ch+k][2]??moves[3])*.8):moves[3],tip:tips[k],
 moves:[...moves.slice(0,3),soloStats[5*ch+k][2]??moves[3]],egg,title,scene,boss:k===4,lv:stageLv[5*ch+k],index:5*ch+k
})));

const pets=[
 ['小火龍','每 4 回合噴火 2 傷',1,1,'火','第三章首領','第 4 回合噴火 1'],
 ['岩甲龜','開局護甲 +4',0,0,'地','第二章首領','第 3 回合出牌後護甲 +1'],
 ['光精靈','每 5 回合回復 3',4,2,'光','寵物池','第 4 回合回復 1'],
 ['影貓','首次受擊閃避',3,1,'暗','第四章首領','第 6 回合多抽 1 張'],
 ['疾風鷹','開局多抽 1 張',2,0,'風','第一章首領','第 5 回合多抽 1 張'],
 ['毒蛙','首次命中附加中毒 1 回合',6,3,'暗','舊版夥伴 · 寵物池','第 5 回合後首次命中附加中毒 1'],
 ['霜狐','每輪首次受擊 −1',16,-1,'水','寵物池累積 1 抽','第 4 回合後減傷 1 次 1 點'],
 ['雷鼬','每 3 次攻擊後下次 +2',17,-1,'雷','寵物池累積 3 抽','第 4 張攻擊 +1'],
 ['幸運兔','勝利星石 +20%',23,-1,'無','累積 3 枚努力章','勝利星石 +20%']
];
const bonds=[
 [30,4,'雙翼同心','鷹爪再抽 1 張','你看左邊，我看右邊。'],
 [34,0,'薪火相傳','每 3 回合噴火','看好，我們一起點火！'],
 [16,6,'永凍之誓','霜狐基礎減傷改為 2','我們聽得懂彼此的雪聲。'],
 [19,1,'不動如山','護甲上限 +4','把你的背交給我。'],
 [17,7,'驚雷共鳴','每 2 次攻擊充能','聽到了嗎？同一聲雷。'],
 [24,2,'聖光庇佑','每 4 回合治療','光落在手心，剛好兩份。'],
 [20,3,'影分身','可閃避 2 次','屋瓦上留下兩對腳印吧。'],
 [21,1,'森林守望','每回合回復 1','這片林子，交給我們守。'],
 [23,8,'寶藏獵人','勝利星石改為 +40%','那座小島，藏著你的紅蘿蔔。'],
 [0,4,'逆風前行','低於半血時攻擊 +2','風大正好，借我一雙翅膀！']
];
const link=(cl,id)=>bonds.findIndex(b=>b[0]===cl&&b[1]===id);
const tiers=['N','R','SR','SSR'];
function mix(a,r=Math.random){
  for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
function draw(p,n,r){
  while(n--&&p.h.length<6){
    if(!p.dk.length)p.dk=mix(p.ds.splice(0),r);
    if(!p.dk.length)break;
    p.h.push(p.dk.pop());
  }
}
function heal(p,n){p.hp=Math.min(p.max,p.hp+n)}
function armor(p,n){p.ar=Math.min(p.limit??10,p.ar+n)}
function log(g,s){g.log.unshift([g.t,s]);g.log.length=Math.min(24,g.log.length)}
function setup(cl,i,kit={},r=Math.random){
  const c=C[cl], max=c.h+2*i+(kit.bonus||0);
  const p={cl,max,hp:max,ar:Math.min(10,kit.v3Combat?.startArmor||0),bo:0,wk:0,dg:0,ps:0,h:[],dk:mix([...(kit.deck||c.deck)],r),ds:[],turns:0,kit,pet:kit.pet??-1};
  
  draw(p,3+i,r);
  return p;
}
function finish(g,i,reason){
  if(g.phase==='over')return;
  g.phase='over';g.winner=i;g.reason=reason;g.seq++;log(g,reason+' · '+C[g.p[i].cl].n+' 勝出');
}
function check(g,msg){
  let a=g.cur;
  if(g.p[a].hp<=0||g.p[1-a].hp<=0){
    const w=g.p[a].hp<=0?1-a:a;
    g.p.forEach(p=>p.hp=Math.max(0,p.hp));finish(g,w,msg);return true
  }
  return false;
}
function protectOpeningHand(p,r=Math.random){
  if(!p||!p.h||!p.h.length)return;
  const isAtk=k=>!!(K[k]&&K[k].d>0);
  const counts={};
  for(const k of p.h)counts[k]=(counts[k]||0)+1;
  for(let idx=0;idx<p.h.length;idx++){
    const k=p.h[idx];
    if(counts[k]>2){
      const swapIdx=p.dk.findIndex(dk=>(counts[dk]||0)<2&&dk!==k);
      if(swapIdx>=0){
        const rep=p.dk[swapIdx];
        p.dk[swapIdx]=k;p.h[idx]=rep;
        counts[k]--;counts[rep]=(counts[rep]||0)+1;
      }
    }
  }
  if(!p.h.some(isAtk)){
    const atkIdx=p.dk.findIndex(isAtk);
    if(atkIdx>=0){
      let replacePos=p.h.length-1,maxCount=0;
      for(let i=0;i<p.h.length;i++){
        const c=counts[p.h[i]]||1;
        if(c>=maxCount){maxCount=c;replacePos=i}
      }
      const oldCard=p.h[replacePos];
      p.h[replacePos]=p.dk[atkIdx];
      p.dk[atkIdx]=oldCard;
    }
  }
  mix(p.dk,r);
}
function beginTurn(g,r=Math.random){
  while(g.phase!=='over'){
    let p=g.p[g.cur],q=g.p[1-g.cur];
    g.t++;g.seq++;p.turns++;p.ar=Math.max(0,p.ar-2);
    if(p.ps>0){p.hp-=2;p.ps--;log(g,C[p.cl].n+' 中毒 −2');if(check(g,'中毒倒下'))return}
    if(g.t>16){const n=Math.ceil((g.t-16)/2);p.hp-=n;log(g,'決戰 · '+C[p.cl].n+' −'+n);if(check(g,'決戰時刻'))return}
    for(const fn of hooks)fn(g,p,q);
    if(p.awake!==false&&p.pet===0&&p.turns===4){q.hp-=1+p.kit.up;log(g,'小火龍噴火 −'+(1+p.kit.up))}
    if(p.awake!==false&&p.pet===2&&p.turns===4){heal(p,1+p.kit.up);log(g,'光精靈回復生命')}
    if(check(g,'回合效果'))return;
    draw(p,(p.awake!==false&&p.pet===3&&p.turns===6||p.awake!==false&&p.pet===4&&p.turns===5)?2:1,r);
    if(p.turns===1)protectOpeningHand(p,r);
    if(p.h.length&&!p.skip){g.phase='play';return}
    p.skip=0;log(g,C[p.cl].n+' 跳過此回合');g.cur=1-g.cur;
  }
}
function startMatch(a,b,kits=[],r=Math.random){
  const g={phase:'start',cur:0,t:0,seq:0,log:[],p:[setup(a,0,kits[0],r),setup(b,1,kits[1],r)]};
  for(const p of g.p)if(p.pet>=0&&p.pet<8){
    p.awake=r()<(.08+.02*(p.kit.petLv||1));
    if(p.awake)log(g,C[p.cl].n+' · '+pets[p.pet][0]+' 準備支援');
  }
  log(g,C[a].n+' 先攻 · '+C[b].n+' 後攻');beginTurn(g,r);return g;
}
// Optional presentation data accompanies only the last visible play. No deck or hand data.
function apply(g,key,r,depth=0,cue){
  const p=g.p[g.cur],q=g.p[1-g.cur],k=K[key];
  if(!k||depth>1)return;
  let f={...k};
  if(extra[key])extra[key]({g,p,q,f,r,copy:x=>apply(g,x,r,depth+1,cue),draw,heal,armor,mix,log});
  if(f.cost)p.hp-=f.cost;
  const recipient=g.aid||p,startAr=recipient.ar,startHp=recipient.hp;
  if(f.ar)armor(g.aid||p,f.ar);
  if(f.heal)heal(g.aid||p,f.heal);
  if(f.bo)(g.aid||p).bo+=f.bo;
  if(cue){
    cue.armor+=recipient.ar-startAr;
    cue.heal+=recipient.hp-startHp;
    cue.boost+=f.bo||0;
  }
  if(f.dg)p.dg=1;
  if(f.draw)draw(p,f.draw,r);
  if(f.steal&&q.h.length&&p.h.length<6)p.h.push(q.h.splice(Math.floor(r()*q.h.length),1)[0]);
  let hit=true,bleed=0;
  if(f.d){
    const v3c=p.kit?.v3Combat, qv3c=q.kit?.v3Combat;
    const isCrit=!!(v3c&&v3c.critChance>0&&r()<v3c.critChance);
    let bonus=p.bo-p.wk+(v3c?.atkBonus||0)+(p.awake!==false&&!g.quest&&p.pet===7&&p.attacks===3?1:0)+(q.ar?0:f.back||0)+(g.power||0);
    p.attacks=(p.attacks||0)+1;
    p.bo=0;p.attacked=true;p.wk=p.more||0;p.more=0;
    if(q.dg){if(cue)cue.dodge=true;hit=false;q.dg=0;log(g,C[q.cl].n+' 閃避成功')}
    else{
      let total=0;
      if(!g.quest&&q.awake!==false&&q.pet===6&&q.turns>=4&&!q.usedFox){q.usedFox=true;bonus--}
      for(let j=0;j<(f.hits||1);j++){
        let raw=Math.max(0,f.d+(j===0?Math.max(0,bonus):0)-Math.max(0,-bonus-j*f.d));
        if(j===0&&isCrit)raw=Math.max(raw+1,Math.round(raw*(v3c.critMult||1.35)));
        if(j===0&&qv3c?.defReduce)raw=Math.max(1,raw-qv3c.defReduce);
        const n=element(g,p,q,raw),pierceAdd=(j===0&&v3c?.pierceBonus)?v3c.pierceBonus:0,blocked=f.pierce?0:Math.min(q.ar,n);
        if(pierceAdd){q.hp-=pierceAdd;bleed+=pierceAdd;total+=pierceAdd;}
        if(cue)cue.hits.push({amount:Math.min(Math.max(q.hp,0),n-blocked),block:blocked,edge:n>raw,crit:j===0&&isCrit});
        q.ar-=blocked;q.hp-=n-blocked;bleed+=n-blocked;total+=n;
      }
      hit=total>0;
      if(hit&&q.reflect){p.hp-=q.reflect;q.reflect=0}
      const hurtHp=p.hp;
      if(hit&&f.leech)heal(p,f.leech);
      if(hit&&v3c?.lifesteal)heal(p,v3c.lifesteal);
      if(bleed&&f.drain)heal(p,f.drain);
      if(cue)cue.drain+=p.hp-hurtHp;
      if(hit&&p.awake!==false&&p.pet===5&&(g.quest||p.turns>=5)&&!p.frog){p.frog=1;q.ps=Math.max(q.ps,1+p.kit.up)}
      if(hit&&f.discard&&q.h.length)q.ds.push(q.h.splice(Math.floor(r()*q.h.length),1)[0]);
    }
  }
  if(hit&&f.ps)q.ps=Math.max(q.ps,f.ps);
  if(hit&&f.wk)q.wk=Math.max(q.wk,f.wk);
}
const visualCue=()=>({hits:[],armor:0,heal:0,drain:0,boost:0});
function playCard(g,i,index,r=Math.random){
  const p=g.p[i];
  if(g.phase!=='play'||i!==g.cur||!Number.isInteger(index)||index<0||index>=p.h.length)throw Error('現在不能出這張牌');
  const key=p.h.splice(index,1)[0],before=g.p.map(x=>x.hp);
  const cue=visualCue();g.edge=false;apply(g,key,r,0,cue);if(p.awake!==false&&p.pet===1&&!p.shell&&p.turns===3){p.shell=1;armor(p,1+p.kit.up)}p.ds.push(key);p.last=key;
  const delta=g.p.map((x,j)=>Math.max(0,x.hp)-before[j]);
  g.last={i,key,delta,t:g.t,edge:g.edge,cue};
  log(g,C[p.cl].n+' · '+K[key].name+(delta[1-i]?'　對手 '+delta[1-i]:'')+(delta[i]?'　自己 '+(delta[i]>0?'+':'')+delta[i]:''));
  if(check(g,'生命歸零'))return;
  g.cur=1-i;beginTurn(g,r);
}
function bot(g,r=Math.random){
  const p=g.p[g.cur],q=g.p[1-g.cur];
  // Evaluate public information and our own hand only.
  let best=-Infinity,index=0;
  p.h.forEach((key,i)=>{
    const f=K[key], dmg=f.d?Math.max(0,f.d*(f.hits||1)+p.bo-p.wk+(q.ar?0:f.back||0)):0;
    const hurt=q.dg?0:Math.max(0,dmg-(f.pierce?0:q.ar));
    let s=(hurt>=q.hp?100:0)+hurt+(q.dg&&f.d?2:0)+(dmg-hurt)*.43;
    s+=Math.min(p.max-p.hp,(f.heal||0)+(hurt?f.drain||0:0)+(dmg?f.leech||0:0))*.94;
    s+=Math.min(10-p.ar,f.ar||0)*.78+(f.bo||0)*.88+(f.wk||0)*.71+(f.dg&&!p.dg?4.5:0);
    s+=Math.max(0,(f.ps||0)-q.ps)*1.65+(f.draw||0)*.65+(f.discard&&q.h.length?.8:0)+(f.steal&&q.h.length?2:0);
    s-=f.cost>=p.hp?100:f.cost||0;
    if(strategy[key])s=strategy[key](p,q,s);
    s+=.35*r();
    if(s>best){best=s;index=i}
  });return index;
}
function project(g,i,visible=true){
  return {...g,p:g.p.map((p,j)=>({cl:p.cl,awake:p.awake,spent:!!p.spent,max:p.max,hp:p.hp,ar:p.ar,bo:p.bo,wk:p.wk,dg:p.dg,ps:p.ps,pet:p.pet,petLv:p.kit.petLv,
    skin:p.kit.skin||0,h:j===i&&visible?[...p.h]:[],count:p.h.length,left:p.dk.length,turns:p.turns,
    statuses:[p.reflect?'反彈 '+p.reflect:'',p.turret?'砲台 '+p.turret:'',p.skip?'暫停一回':''].filter(Boolean)}))};
}
return {C,K,cardCost,visualCue,LAST:stages.length-1,stages,chapters,link,bonds,wheel,colors,strong,weak,apply,log,add,tune,roster,monsters,extra,hooks,strategy,pets,tiers,mix,draw,protectOpeningHand,setup,startMatch,beginTurn,playCard,finish,bot,project};
})();
if(typeof module!=='undefined')module.exports=Duel;
