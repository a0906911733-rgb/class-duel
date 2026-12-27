"""The 50 signature weapons. Local units: y up, tip near +7.5, pommel near -7."""
import sys,os,math,numpy as np
sys.path.insert(0,os.path.dirname(__file__));from forge import *
EL=dict(fire=('#ff5a1a','#ffb14a','#7a1606'),water=('#1f8dff','#7fdcff','#062f7a'),ice=('#58b8ff','#cdf4ff','#0b3a6e'),wind=('#1fe0a8','#a8ffe0','#06503f'),earth=('#ff9a2e','#ffd27a','#5a3208'),lightning=('#4a7bff','#a9d4ff','#1c1a80'),nature=('#46d84a','#c8ff8a','#0d4a1c'),light=('#ffc23a','#fff0b0','#6b4408'),dark=('#ff1f3d','#ff7a6a','#4e0514'),void=('#9a3dff','#dca8ff','#30086a'))
GEM=dict(fire=('#5a0a00','#ff8a2a'),water=('#04206a','#4ac8ff'),ice=('#0c3f80','#b8efff'),wind=('#00483a','#5affc8'),earth=('#5a2a00','#ffb040'),lightning=('#101a80','#7ab4ff'),nature=('#04401a','#86ff5a'),light=('#7a4a00','#ffe48a'),dark=('#4a0010','#ff3a50'),void=('#2a0068','#c070ff'))
def new(e,rot=-38,seed=1):f=Forge(EL[e],rot,seed);f.gc=GEM[e];return f
def rune(y0,y1,n,w=.16,seed=0):
    r=np.random.default_rng(seed);o=[(np.array([(0,y0),(0,y1)]),.035)]
    for y in np.linspace(y0,y1,n+2)[1:-1]:
        k=r.integers(0,4);h=w*.9;o+=[(np.array(q)+[0,y],.045) for q in ([[(-w,-h),(0,0),(w,-h)]],[[(-w,0),(0,h),(w,0),(0,-h),(-w,0)]],[[(-w,h),(w,-h)],[(-w,-h),(w,h)]],[[(-w,-h),(-w,h*.4),(0,h)],[(w,-h),(w,h*.4),(0,h)]])[k]]
    return o
def grip(f,y0=-2.6,y1=-5.6,w=.42,mat='leather',ring_='gold'):
    f.part(mir([(w*.42,y0),(w*.5,(y0+y1)/2),(w*.42,y1)]),mat,'round',w*.45,1.2,wrap=.34)
    for y in(y0-.1,(y0+y1)/2,y1+.1):f.part(mir([(w*.62,y+.1),(w*.62,y-.1)]),ring_,'round',.1)
def pommel(f,y=-6,m='gold',r=.36,k='spike'):
    if k=='spike':f.part(mir(path((.22,y+.45),(r*1.25,y),[(r*1.0,y-.2),(.2,y-.6),(0,y-1.25)])),m,'ridge',1,.9)
    f.gem((0,y),r*.62,6,30,m)
def haft(f,y0=2.5,y1=-7.6,w=.3,mat='dark',ring_='gold',bands=(1.4,-1.2,-1.6,-4.6,-5)):
    f.part(mir([(w/2,y0),(w/2,y1)]),mat,'round',w*.5,1.3)
    f.part(mir([(w*.52,-1.6),(w*.52,-4.6)]),'leather','round',w*.5,1.2,wrap=.3)
    for y in bands:f.part(mir([(w*.95,y+.13),(w*.72,y),(w*.95,y-.13)]),ring_,'round',.1)
    f.part(mir(path((w*.7,y1+.5),(w*1.3,y1+.2),(0,y1-.9))),ring_,'ridge',1,.9)
both=lambda *p:[q for a in p for q in(a,flip(a))]

def sword(f,out,outer='steel',trim='gold',inner='black',e=.16,t=.06,runes=6,y=(-1.4,5.2),slope=1.0,seed=1,w=.16):
    f.plated(out,outer,trim,inner,e,t,w,grooves=rune(*y,runes,.17,seed),glow=2.2,slope=slope)

W={}
def reg(i,e,rank,fx=(),ang=-38,scale=1,off=(0,0),dual=None,persp=.16):
    def d(fn):W[i]=(e,rank,fx,ang,scale,off,dual,persp,fn);return fn
    return d
# ---------------- great swords ----------------
@reg(0,'earth',0,('shard','ember'))
def _(f): # iron-oath: a slab with a chipped, stepped edge
    out=mir(path((.95,-2),(1.15,-.6),(.92,-.3),(1.2,1.4),(.98,1.7),(1.28,3.6),(1.05,3.9),(1.3,5.4),(0,7.6)))
    sword(f,out,'steel','bronze','dark',.24,.07,5,(-1,4.6),w=.24);f.part(both(spike((.3,-2.1),-8,2.5,.85,38),spike((.4,-2.4),-38,1.5,.5,20)),'bronze','ridge',1,.8);f.part(mir(path((.75,-1.5),(1.0,-2.1),(.5,-2.9))),'iron','bevel',.14);f.gem((0,-2.05),.34);grip(f,-2.9,-5.6,.5,ring_='bronze');pommel(f,-6,'bronze',.42)
@reg(87,'lightning',3,('bolt','shard','aura'))
def _(f): # star-fall thunder emperor blade: split tip, jagged back
    L=path((.0,-2),(-.9,-2),(-1.05,-.4),(-.72,.2),(-1.3,1.7),(-.86,2.2),(-1.42,4),(-.8,4.3),(-.95,6.1),(-.15,5.2));R=path((.12,3.9),(.3,8.1),[(1.0,6.2),(1.2,3.6),(.95,1),(1.1,-.6)],(.9,-2))
    f.part(mir(path((.2,-2),(.42,2),(.2,6.3))),'white','ridge',1,1,gem=GEM['lightning']+(2,));f.plated([np.vstack([L,R])],'steel','gold','black',.17,.05,.17,hole=[path((-.1,-.6),(.18,-.6),(.24,3.7),(-.1,4.9))],grooves=[(path((-.52,-1.4),(-.6,.3),(-.78,1.7),(-.55,2.3),(-.82,3.8)),.05),(path((.55,-1.4),(.62,1),(.78,3.4),(.62,5.4)),.05)],glow=2.4)
    f.part(both(spike((.3,-2.2),12,3.0,.8,58),spike((.4,-2.5),-12,2.1,.6,36),spike((.4,-2.8),-42,1.3,.45,10)),'gold','ridge',1,.85);f.part(mir(path((.7,-1.6),(.95,-2.2),(.4,-3.1))),'black','bevel',.12);f.gem((0,-2.25),.42);grip(f,-3.1,-5.8,.46,'darkwood');pommel(f,-6.2)
# ---------------- staff ----------------
@reg(97,'void',4,('ribbon','shard','aura'))
def _(f): # eternal moon wheel
    haft(f,2.2,-7.4,.3,'white','gold');C=(0,4.6)
    f.part(ring(C,2.45,.16),'gold','round',.08);f.part(ngon(C,2.62,12,0,2.36),'gold','round',.07,hole=[circ(C,2.3)])
    f.plated(circ(C,2.12),'white','gold','violet',.13,.05,.16,hole=[circ((.0,5.35),1.62)],grooves=[(ring(C,1.62,.01,-62,-118)[:90],.05)],glow=2.2)
    f.part(both(spike((.2,2.3),18,2.9,.6,62),spike((.2,2.0),-18,1.9,.5,42)),'gold','ridge',1,.9);f.light([circ((0,4.75),.95)],'#b070ff',.55,.18);f.part(circ((0,4.75),.72),'white','round',.72,1,gem=GEM['void']+(2.2,));f.part(both(spike((0,7.1),62,1.2,.34)),'gold','ridge',1,.9);f.part(spike((0,6.95),90,1.6,.4),'white','ridge',1,1);f.gem((0,2.15),.36)
# ---------------- axe ----------------
@reg(93,'dark',3,('flame','ember','shard'))
def _(f): # black dragon world-ender
    haft(f,6.2,-7.4,.36,'black','red')
    bl_=path((.3,5.9),[(1.2,6.0),(2.6,6.9),(3.5,8.0)],[(3.75,6.4),(3.7,4.4),(3.0,2.6),(1.9,1.1)],[(1.9,2.3),(1.3,3.1),(.3,3.4)])
    hl=path([(1.5,5.0),(2.1,5.1),(2.5,5.5)],[(2.6,4.6),(2.3,3.8)],[(1.9,4.2),(1.5,4.3)])
    for m in(lambda p:p,flip):f.plated(m(bl_),'steel','red','black',.3,.06,.3,hole=[m(hl)],grooves=[(m(path([(.8,5.4),(1.5,5.5),(2.9,6.5)])),.05),(m(path([(.8,3.9),(1.8,3.5),(2.6,3.0)])),.05),(m(path([(2.95,6.2),(3.05,4.8),(2.7,3.5)])),.06)],glow=2.6)
    f.part(both(spike((.2,6.2),62,2.6,.6,-34),spike((.2,3.3),-28,1.5,.5,-30)),'black','ridge',1,1);f.part(mir(path((.2,3),(.75,3.6),(.55,4.6),(.8,5.7),(.3,6.6),(0,8.3))),'black','ridge',1,.8);f.gem((0,4.75),.46,6,30,'red');f.part(both(spike((.12,2.4),-30,1.2,.34,-40)),'black','ridge',1,1)
# ---------------- bow ----------------
def bow(f,limb,mat,trim,wing,inner='black',gem=(0,0),tip=(2.2,7.2),arrow=None,wm='gold'):
    y=lambda p:np.array(p)*[1,-1];T=np.array(tip)
    f.light([stroke([tip,(tip[0]+.02,-tip[1])],[.05,.05])],None,1.2)
    for m in(lambda p:np.array(p,float),y):
        f.part([m(w) for w in wing],wm,'ridge',1,.9);f.plated(m(limb),mat,trim,inner,.1,.045,.14,grooves=None)
    f.part(path([(-1.9,1.1),(-1.65,.5),(-1.62,-.5),(-1.9,-1.1)],[(-1.2,-.9),(-1.05,0),(-1.2,.9)]),'leather','round',.24,1.2,wrap=.3)
    if arrow:
        f.part(stroke([(-5.0,0),(tip[0]+.1,0)],[.13,.13]),'gold','round',.06);f.part(path((-4.6,.55),(-6.0,0),(-4.6,-.55),(-4.95,0)),'white','ridge',1,1,gem=arrow+(2.4,));f.part([path((tip[0]-.9,.06),(tip[0]-.4,.5),(tip[0]+.3,.5),(tip[0]+.05,.0),(tip[0]+.3,-.5),(tip[0]-.4,-.5),(tip[0]-.9,-.06))],'white','ridge',1,.8)
    f.gem((-1.5,0),.34)
@reg(89,'light',3,('ray','feather','ember'),ang=28,persp=.05)
def _(f): # sun-piercer, winged
    limb=stroke([(-1.5,.7),(-1.75,2.2),(-.9,4.2),(.7,5.6),(2.2,7.2)],[.75,.95,.8,.6,.1]);w=[spike((-1.5,1.5+i*.62),158-i*13,2.9-i*.2,.62,-34) for i in range(6)]
    bow(f,limb,'white','gold',w,'gold',arrow=GEM['light'])


def staffhead(f,m='gold',y=3,n=2):
    f.part(both(*[spike((.15,y-.2-i*.35),24-i*26,2.0-i*.5,.5,58) for i in range(n)]),m,'ridge',1,.9)
@reg(39,'fire',3,('flame','ember','ray'))
def _(f): # solar judgement
    out=mir(path([(.8,-2),(1.0,-.6),(.72,.6)],[(1.15,1.7),(.8,2.8),(1.3,4.0)],[(.85,5.0),(.95,6.0),(0,8.1)]));sword(f,out,'gold','white','red',.2,.06,5,(-.8,4.8),w=.2)
    f.part([ngon((0,-2.3),2.0,14,0,1.25)],'gold','ridge',1,.8);f.part(both(*[spike((.6,-2.3),a,1.9,.55,20) for a in(35,0,-35)]),'gold','ridge',1,.9);f.part(ring((0,-2.3),1.05,.22),'red','round',.11);f.gem((0,-2.3),.55,8,22);grip(f,-3.4,-5.8,.46);pommel(f,-6.2)
@reg(69,'water',2,('wave','snow','shard'))
def _(f): # sea-cleaving dragon: a long curved blade held in a dragon's jaw
    out=path([(-.62,-1.8),(-.8,1),(-.6,3.6),(.15,6.0),(1.7,8.2)],[(1.35,6.4),(.95,4.2),(.75,2),(.7,.2)],(1.15,-.4),(.65,-.7),(.95,-1.3),(.6,-1.9));f.plated(out,'white','gold','blue',.2,.06,.22,grooves=[(path([(-.1,-1.4),(-.12,1.2),(.12,3.6),(.75,5.7)]),.06)]+[(path([(-.35,y),(-.02,y+.28),(.3,y)]),.045) for y in np.arange(-.8,4.6,.62)],glow=2.2)
    f.part([spike((-.35,-2.0),150,2.7,.75,-70),spike((.35,-2.0),28,2.7,.75,74),spike((-.45,-2.4),190,1.7,.5,-50),spike((.45,-2.4),-12,1.7,.5,50)],'gold','ridge',1,.9);f.part(both(path((.1,-1.0),(.8,-1.2),(1.1,-2.0),(.7,-2.9),(.1,-3.2))),'blue','ridge',1,.8);f.part(both(path((.25,-1.75),(.72,-1.6),(.6,-1.95))),'white','ridge',1,gem=GEM['water']+(3,));f.gem((0,-2.55),.26);grip(f,-3.2,-6,.42,'darkwood');pommel(f,-6.4)
@reg(8,'earth',0,('shard','ember'),ang=-16,dual=None,scale=1,persp=.05)
def _(f): # rock-breaker gauntlet
    f.part(mir(path((1.5,-6.6),(1.9,-3.2),(1.55,-2.6),(1.2,-6.9))),'leather','bevel',.3,hammer=.5);f.plated(mir(path((1.35,-6.2),(1.9,-3.0),(0,-2.3))),'bronze','gold','dark',.16,.06,.2,grooves=rune(-5.4,-3.1,2,.3),glow=2)
    f.part(both(path((.2,-2.6),(2.1,-2.5),(2.5,-.6),(2.25,1.3),(.1,1.6))),'iron','bevel',.35,hammer=.5);f.plated(mir(path((2.3,-1.9),(2.75,.1),(2.3,1.7),(0,2.1))),'bronze','gold','dark',.2,.06,.22)
    for x in(-1.8,-.6,.6,1.8):f.part(mir(path((.62,-.6),(.62,.9),(0,1.2)))+[x,1.3],'iron','bevel',.25);f.part(spike((x,2.2),90+x*-5,3.6-abs(x)*.5,1.0,0),'white' if 0 else 'steel','ridge',1,1.1);f.part(mir(path((.55,0),(.4,.55),(0,.75)))+[x,1.95],'gold','ridge',1,.9)
    f.part(both(spike((2.3,-2.2),40,2.4,.8,40)),'bronze','ridge',1,.9);f.gem((0,-.1),.8)
def tome(f,cover,trim,emblem,spk=0):
    f.part(path((-2.9,-4.4),(3.3,-4.75),(3.3,4.35),(-2.9,4.75)),'dark','bevel',.2)
    f.part(path((-2.8,-4.2),(3.15,-4.5),(3.15,4.2),(-2.8,4.5)),'paper','bevel',.05,grooves=[(np.array([(2.7+i*.07,-4.5),(2.7+i*.07,4.3)]),.018) for i in range(7)])
    f.plated(path((-3.1,-4.3),(2.6,-4.3),(2.6,4.6),(-3.1,4.6)),trim,trim,cover,.12,.05,.16);f.part(path((-3.35,-4.4),(-2.45,-4.4),(-2.45,4.7),(-3.35,4.7)),cover,'round',.45,1)
    for y in(-3.2,-1.1,1.4,3.5):f.part(path((-3.45,y-.2),(-2.35,y-.2),(-2.35,y+.2),(-3.45,y+.2)),trim,'round',.2)
    c=np.array([.05,.15])
    for sx in(-1,1):
        for sy in(-1,1):
            o=np.array([.05+sx*2.5,.15+sy*4.4]);p=path((0,0),(-1.7,0),[(-1.2,-.35),(-.5,-.55),(-.4,-1.2)],(0,-1.9))*[sx,sy]+o;f.part(p,trim,'ridge',1,.8)
            if spk:f.part(spike(o-[sx*.3,sy*.3],math.degrees(math.atan2(sy,sx)),1.5,.7,0),trim,'ridge',1,.9)
    emblem(c);f.part(path((2.2,-.45),(3.6,-.45),(3.6,.75),(2.2,.75)),trim,'bevel',.16);f.part(ngon((3.0,.15),.3,6),trim,'ridge',1,gem=f.gc)
@reg(9,'wind',0,('leaf','ember','mist'),ang=-14,persp=.10)
def _(f):
    def em(c):f.part(both(*[spike((.0,-1.8),70-a,3.4-a*.012,.6,46) for a in(0,26,52)]),'gold','ridge',1,.9);f.part(circ(c+[0,.2],.95),'gold','round',.2);f.part(circ(c+[0,.2],.7),'white','round',.7,gem=GEM['wind'])
    tome(f,'green','gold',em)
@reg(18,'nature',1,('leaf','ember','mist'),ang=-14,persp=.10)
def _(f):
    def em(c):f.part(ring(c,1.9,.2),'copper','round',.1);f.part(ngon(c,1.8,3,90),'copper','round',.1,hole=[ngon(c,1.45,3,90)]);f.part(ngon(c,1.8,3,-90),'gold','round',.1,hole=[ngon(c,1.45,3,-90)]);f.gem(c,.72,6,30,'copper')
    tome(f,'darkwood','copper',em)
@reg(32,'water',1,('wave','leaf'),ang=-14,persp=.10)
def _(f):
    def em(c):f.part([spike(c+[0,-1.9],90+a,3.7-abs(a)*.012,1.15,a*.7) for a in(-62,62,-32,32,0)],'jade','ridge',1,.8);f.gem(c+[0,-1.2],.62,6,30,'gold')
    tome(f,'blue','bone',em)
@reg(63,'void',1,('flame','ember'),ang=-14,persp=.10)
def _(f): # an eye that opens, held by claws
    def em(c):f.part(both(*[spike((1.9,.15+y),180-y*16,1.5,.6,y*12) for y in(-1.6,0,1.6)]),'bone','ridge',1,.9);f.part(mir(cat([(0,1.35),(.9,.95),(1.75,.15),(.9,-.65),(0,-1.05)],14)),'black','bevel',.2);f.part(mir(cat([(0,1.05),(.75,.75),(1.4,.15),(.75,-.45),(0,-.75)],14)),'white','round',.7,gem=GEM['void']+(2,));f.part(mir(cat([(0,1.0),(.22,.15),(0,-.7)],14)),'black','ridge',1)
    tome(f,'black','iron',em,1)
@reg(92,'light',3,('ray','feather','ember'),ang=-14,persp=.10)
def _(f):
    f.part(both(*[spike((2.2,2.4-i*1.3),42-i*16,4.4-i*.45,1.0,-26) for i in range(5)]),'white','ridge',1,.8)
    def em(c):f.part(ngon(c,2.3,16,0,1.5),'gold','ridge',1,.8);f.part(ring(c,1.3,.22),'white','round',.11);f.part(circ(c,.98),'white','round',.98,gem=GEM['light']+(2.4,));f.part(ngon(c,.8,4,0,.2),'gold','ridge',1)
    tome(f,'white','gold',em,1)
# ---------------- staves and sceptres ----------------
@reg(1,'fire',0,('flame','ember'))
def _(f):
    haft(f,3.2,-7.4,.32,'wood');staffhead(f,'gold',3,2);f.part([spike((-.4,3.2),118,3.6,.7,-62),spike((.4,3.2),62,3.6,.7,62)],'gold','ridge',1,.9);f.light([circ((0,4.9),1.1)],None,.5,.25);f.part(ngon((0,4.9),1.0,7,20),'white','ridge',1,gem=GEM['fire']+(2,));f.gem((0,3.05),.3)
@reg(34,'fire',2,('flame','ember','shard'))
def _(f): # phoenix wings around a burning core
    haft(f,3,-7.4,.32,'black');f.part(both(*[spike((.2,2.6+i*.42),2+i*15,3.5-i*.12,.72,64-i*8) for i in range(5)]),'copper','ridge',1,.9);f.part(both(*[spike((.2,3.0+i*.45),18+i*17,2.1,.5,50) for i in range(3)]),'gold','ridge',1,.9);f.light([circ((0,5.2),1.2)],None,.6,.3);f.part(mir(path([(0,3.8),(.95,4.5),(.8,5.6)],(0,7.6))),'white','ridge',1,gem=GEM['fire']+(2.4,));f.gem((0,2.9),.42)
@reg(67,'water',1,('wave','snow'))
def _(f): # a curling wave
    haft(f,3,-7.4,.3,'white');f.plated(stroke([(.1,2.2),(-1.3,3.4),(-1.8,5.3),(-.6,7.0),(1.2,6.9),(1.9,5.5),(1.0,4.5),(.2,5.1)],[.5,.95,1.15,1.05,.85,.6,.4,.1]),'white','gold','blue',.12,.05,.2,grooves=[(cat([(-.9,3.4),(-1.45,5.2),(-.4,6.6),(1.0,6.5)]),.05)],glow=2);f.part([spike((-1.5,5.9),125,1.8,.5,-40),spike((-1.8,4.8),160,1.6,.45,-40),spike((-.6,7),95,1.5,.45,-40)],'white','ridge',1,gem=GEM['water']);f.part(circ((.15,4.95),.62),'white','round',.62,gem=GEM['water']+(2.5,));staffhead(f,'gold',2.7,2);f.gem((0,2.4),.3)
@reg(88,'ice',3,('snow','shard','mist','aura'))
def _(f): # frozen king's sceptre
    haft(f,3,-7.4,.34,'steel','blue');r=np.random.default_rng(4)
    f.part(both(*[spike((.2,3.1),a,L,w,0,.7) for a,L,w in((14,2.4,.6),(34,3.2,.8),(52,3.9,.95),(70,4.4,1.0))]),'white','ridge',1,1.1,gem=GEM['ice']+(1.5,));f.part(mir(path((.5,3),(.78,5.2),(0,8.4))),'white','ridge',1,1.1,gem=GEM['ice']+(2,));f.part(both(spike((.25,2.9),-6,2.4,.7,60),spike((.25,2.5),-30,1.7,.5,40)),'steel','ridge',1,.9);f.part(mir(path((.9,2.3),(1.15,3.4),(.55,3.0),(.35,3.8),(0,3.1))),'gold','ridge',1,.9);f.gem((0,2.6),.4)
@reg(4,'light',0,('ray','ember'))
def _(f):
    haft(f,3,-7.4,.3,'white');C=(0,5);f.part(ring(C,1.75,.34),'gold','round',.17);f.part([ngon(C,2.9,4,0,.5)],'gold','ridge',1,.8);f.part(circ(C,1.2),'white','bevel',.2,hole=[circ((0,5.55),.86)]);f.part(circ((0,5.35),.6),'white','round',.6,gem=GEM['light']+(2,));staffhead(f,'gold',2.9,2);f.gem((0,2.7),.3)
@reg(21,'nature',1,('leaf','ember'))
def _(f): # living root cage
    haft(f,2.4,-7.4,.36,'wood','bronze');f.light([circ((0,5),1.1)],None,.5,.3);f.part(ngon((0,5),.95,8,10),'white','ridge',1,gem=GEM['nature']+(2.2,));f.part([stroke([(.1,1.4),(1.4,3),(1.75,5),(.9,6.7),(-.3,7.4)],[.6,.55,.45,.3,.05]),stroke([(-.1,1.4),(-1.4,3),(-1.7,5.2),(-.6,7.0),(.9,7.8)],[.6,.55,.45,.3,.05]),stroke([(0,1.6),(-.6,3.3),(.35,4.6),(.6,6.2)],[.5,.35,.25,.05])],'wood','round',.24,1.2,hammer=.7);f.part([spike((1.7,5),20,1.5,.7,40),spike((-1.65,5.3),165,1.5,.7,-40),spike((1.3,3.1),-10,1.4,.6,40),spike((-1.3,3),195,1.3,.6,-40),spike((.8,7.7),40,1.1,.55,20)],'green','ridge',1,.8)
@reg(38,'light',2,('ray','feather'))
def _(f): # purifying wand with paper streamers and bells
    haft(f,3.4,-7.4,.3,'red');f.part(mir(path((2.4,4.2),(2.9,4.9),(1.2,4.75),(0,5.0))),'red','bevel',.16);f.part(mir(path((2.0,3.2),(2.0,3.6),(0,3.6))),'red','bevel',.14);f.part(both(path((1.35,-.0),(1.75,0),(1.75,4.6),(1.45,4.6))+[0,2.4]*np.array([[1]])*0),'red','bevel',.1) if 0 else None
    for m in(lambda p:np.array(p,float),flip):
        f.part(m(path((1.5,3.2),(2.4,3.2),(2.1,2.3),(3.0,2.3),(2.6,1.2),(3.4,1.2),(2.8,-.6),(2.2,.4),(1.6,.4),(2.0,1.6),(1.2,1.6))),'white','bevel',.08,grooves=[(m(np.array([(1.8,2.9),(2.4,1.0)])),.03)],glow=1.5);f.part(m(circ((1.0,3.0),.38)),'gold','round',.38)
    f.part(ngon((0,5.9),1.7,16,0,1.15),'gold','ridge',1,.8);f.part(circ((0,5.9),.85),'white','round',.85,gem=GEM['light']+(2.2,));f.part(both(spike((.4,6.8),60,1.7,.4,-20)),'gold','ridge',1);f.gem((0,3.4),.36,6,30,'gold',GEM['dark'])
@reg(91,'nature',3,('leaf','ember','ray'))
def _(f): # world tree
    haft(f,2.4,-7.4,.36,'bone');f.light([circ((0,5.0),1.6)],None,.5,.4)
    B=[stroke([(.05,1.6),(.5,3.2),(1.9,4.0),(2.9,5.6)],[.6,.45,.3,.05]),stroke([(.1,2),(.6,4),(1.5,5.4),(1.7,7.2)],[.5,.4,.25,.05]),stroke([(0,2),(.05,4.2),(-.1,6),(.2,8)],[.55,.42,.3,.05])];f.part(B+[flip(b) for b in B[:2]],'gold','round',.22,1.2)
    r=np.random.default_rng(9)
    for x,y in((2.9,5.6),(1.7,7.2),(2.2,4.5),(1.2,5.3),(.2,8),(2.5,6.5)):f.part(both(*[spike((x,y),a,1.05,.5,20) for a in r.uniform(0,360,3)]),'jade','ridge',1,.8)
    f.part(mir(cat([(0,3.6),(.75,4.6),(0,6.2)],14)),'white','ridge',1,gem=GEM['nature']+(2.6,));f.part(both(spike((.2,2.2),-5,2.4,.7,62),spike((.2,1.8),-30,1.6,.5,40)),'gold','ridge',1);f.gem((0,1.9),.36)
@reg(24,'light',2,('ray','feather','ember'))
def _(f): # winged holy lance
    haft(f,2.6,-7.4,.3,'white');sword(f,mir(path((.35,2),(.95,3.4),(.7,4.4),(0,8.3))),'white','gold','gold',.14,.05,3,(2.9,5.8));f.part(both(*[spike((.2,2.2-i*.36),50-i*15,3.6-i*.4,.66,-26) for i in range(5)]),'white','ridge',1,.8);f.part(both(spike((.2,2.4),10,1.6,.5,50)),'gold','ridge',1);f.gem((0,2.2),.42)
# ---------------- swords with runes ----------------
@reg(29,'lightning',2,('bolt','shard'))
def _(f):
    L=path((-.75,-2),(-.7,.2),(-1.25,.7),(-.78,1.0),(-.72,2.7),(-1.3,3.3),(-.7,3.5),(-.5,5.8));f.plated(np.vstack([L,[(.1,8.2)],path((.55,5.4),(.75,3.9),(1.3,4.3),(.8,2.2),(.85,-.2),(1.35,.2),(.75,-2))]),'steel','gold','black',.15,.05,.2,grooves=[(path((0,-1.6),(-.22,.2),(.2,1),(-.15,2.6),(.18,3.6),(0,6.2)),.08)],glow=3)
    f.part(both(spike((.2,-2.1),20,2.8,.8,-46),spike((.3,-2.5),-25,1.6,.55,-20)),'gold','ridge',1);f.gem((0,-2.1),.4,3,90);grip(f,-2.8,-5.8,.42,'darkwood');pommel(f,-6.2)
@reg(57,'ice',0,('mist','snow'))
def _(f):
    f.plated(path([(-.55,-2),(-.75,1),(-.45,4),(.5,6.6)],(1.35,8),[(1.05,5.8),(.75,3),(.65,-.2)],(.6,-2)),'steel','blue','black',.17,.05,.2,grooves=rune(-1.4,3.6,4,.17,5),glow=2.4);f.plated(circ((0,-2.2),1.35),'steel','blue','black',.1,.05,.14,hole=[circ((0,-1.45),1.05)]);f.gem((0,-2.6),.34);grip(f,-3.3,-5.8,.4,ring_='steel');pommel(f,-6.2,'steel')
@reg(78,'void',2,('ribbon','shard','aura'))
def _(f): # floating broken blade held together by star light
    f.light([mir(path((.18,-1.8),(.34,3),(0,7.6)))],None,1.1,.05)
    for y0,y1,a,b,x in((-1.9,.9,1.05,1.0,0),(1.25,3.5,1.02,.88,.12),(3.85,5.8,.88,.7,-.1)):f.plated(mir(path((0,y0+.0),(a,y0-.35 if y0>-1 else y0),(a+.22,y0+.75),(b,y0+1.0),(b,y1-.45),(0,y1)))+[x,0],'steel','violet','black',.18,.05,.22,grooves=[(path((x,y0+.45),(x,y1-.45)),.07),(path((x-.38,y1-1.1),(x,y1-.75),(x+.38,y1-1.1)),.045)],glow=2.6)
    f.plated(mir(path((0,6.1),(.72,5.75),(.95,6.4),(0,8.5))),'steel','violet','black',.16,.05,.2);f.part(both(spike((.3,-2.2),22,3.2,.8,40),spike((.3,-2.5),-20,2.0,.55,-30)),'steel','ridge',1);f.part(ring((0,-2.3),.95,.2),'gold','round',.1);f.gem((0,-2.3),.5,8,22);grip(f,-3.2,-5.8,.4,'darkwood');pommel(f,-6.2,'steel')
@reg(95,'dark',3,('flame','ember','shard'))
def _(f): # twin spirals, black and red
    A=stroke([(-.55,-2),(-1.0,-.2),(.1,1.8),(-.75,3.8),(-.05,5.8),(-.45,8.2)],[.9,1.15,1.05,.95,.7,0]);B=stroke([(.55,-2),(1.0,-.2),(-.1,1.8),(.75,3.8),(.1,5.6),(.5,7.4)],[.9,1.15,1.05,.95,.7,0])
    f.plated(A,'steel','gold','red',.16,.05,.2,grooves=[(cat([(-.6,-1.6),(-1.0,-.2),(.1,1.8),(-.75,3.8),(-.05,5.8)]),.06)],glow=2.6);f.plated(B,'dark','red','black',.16,.05,.2,grooves=[(cat([(.6,-1.6),(1.0,-.2),(-.1,1.8),(.75,3.8),(.1,5.6)]),.06)],glow=2.6)
    f.part(both(spike((.3,-2.1),30,3.2,.95,66),spike((.4,-2.4),-5,2.4,.7,46),spike((.4,-2.8),-34,1.6,.5,20)),'black','ridge',1,1);f.gem((0,-2.2),.52,6,30,'red');grip(f,-3.1,-5.9,.44,'black','red');pommel(f,-6.3,'red')
@reg(98,'light',4,('ray','ribbon','ember','feather'))
def _(f): # the sword that made the stars
    f.plated(mir(path((.55,-1.8),(.95,-.4),(.62,.6),(.98,3.4),(.7,5.3),(0,8.4))),'white','gold','blue',.16,.06,.2,grooves=rune(-.9,5.0,6,.18,8),glow=2.8);f.part(both(*[spike((.25,-1.9-i*.16),60-i*24,3.5-i*.42,.72,-34) for i in range(5)]),'white','ridge',1,.8);f.part(both(spike((.2,-1.8),30,2.0,.6,56)),'gold','ridge',1)
    f.part(ngon((0,-2.2),1.35,8,0,.62),'gold','ridge',1,.9);f.light([circ((0,-2.2),.7)],None,.5,.15);f.part(ngon((0,-2.2),.58,8,22),'white','ridge',1,gem=GEM['lightning']+(2.5,));grip(f,-3.2,-5.9,.42,'white');pommel(f,-6.3);f.light([ngon((0,7.6),1.3,4,0,.1)],None,1.2)
# ---------------- twin blades ----------------
DU=dict(ang=-30,dual=(30,(0,0)),persp=.08)
def dag(f,out,o,t,i,g,gm='gold',gd=()):
    f.plated(out,o,t,i,.15,.05,.18,grooves=g,glow=2.4)
    if len(gd):f.part(list(gd),gm,'ridge',1,.9)
    f.gem((0,-2.1),.42,6,30,gm);grip(f,-2.8,-5.4,.5,ring_=gm);pommel(f,-5.9,gm,.4)
@reg(3,'dark',0,('ember','mist'),**DU)
def _(f):dag(f,path([(-.7,-1.8),(-.95,1),(-.5,3.6)],(.9,6.4),[(.85,3.6),(.75,.8)],(1.1,.2),(.6,-1.8)),'steel','red','black',[(cat([(-.05,-1.3),(-.1,1.5),(.3,4.2)]),.07)],'iron',both(spike((.2,-2.0),-6,1.9,.7,44)))
@reg(13,'void',2,('ribbon','aura','shard'),ang=-24,dual=(24,(0,0)),persp=.05)
def _(f): # three-taloned phantom claw
    f.plated(mir(path((1.5,-5.8),(1.95,-2.2),(0,-1.5))),'dark','violet','black',.14,.05,.2,grooves=rune(-5,-2.3,3,.3),glow=2.4);f.plated(mir(path((2.1,-2.5),(2.45,-.7),(1.6,.5),(0,.8))),'steel','violet','black',.16,.05,.2)
    for x,a,L in((-1.5,104,5.6),(0,90,6.9),(1.5,76,5.6)):f.part(spike((x,-.1),a+(-8 if x else 0),L,1.15,-14),'steel','ridge',1,1);f.light([spike((x,.2),a+(-8 if x else 0),L*.86,.16,-14)],None,.9,.02);f.part(ngon((x,.1),.5,6),'violet','ridge',1)
    f.gem((0,-1.1),.55,6,30,'steel')
@reg(20,'dark',1,('mist','ember'),**DU)
def _(f): # silent kunai
    dag(f,mir(path((.35,-1.8),(1.5,.6),(.95,1.0),(0,7.6))),'dark','red','black',[(np.array([(0,-.8),(0,5.6)]),.08)],'iron',both(spike((.2,-1.9),12,1.3,.5,40)));f.part(ring((0,-6.7),.75,.3),'iron','round',.15);f.part([stroke([(.3,-7),(1.3,-7.4),(1.6,-8.2)],[.4,.6,.1]),stroke([(.1,-7.1),(.3,-7.8),(-.4,-8.4)],[.4,.5,.1])],'red','bevel',.1)
@reg(35,'dark',2,('flame','ember'),**DU)
def _(f):dag(f,path([(-.6,-1.8),(-1.2,.6),(-.6,2.6)],[(-1.1,4.0),(-.3,5.6),(1.2,7.6)],[(.9,5.4),(.35,4.2),(.95,2.4)],[(.5,1.2),(.75,-.4),(.6,-1.8)]),'red','gold','black',[(cat([(-.1,-1.4),(-.4,.7),(.1,2.5),(-.2,4.1),(.5,5.9)]),.08)],'gold',both(spike((.2,-1.9),40,2.5,.8,-70),spike((.3,-2.3),-14,1.8,.55,-30)))
@reg(66,'ice',1,('snow','shard','mist'),**DU)
def _(f):
    f.part(path((-.6,-1.8),(-1.0,1.4),(-.7,4.2),(.7,7.4),(.55,4.6),(1.0,2.4),(.65,-.2),(.6,-1.8)),'white','ridge',1,1.1,gem=GEM['ice']+(1.4,));f.part(both(spike((.2,-1.7),34,2.4,.7,20),spike((.2,-2.0),2,1.9,.55,20)),'white','ridge',1,1.1,gem=GEM['ice']);f.gem((0,-2.1),.42,6,30,'steel');grip(f,-2.8,-5.4,.5,ring_='steel');pommel(f,-5.9,'steel',.4)
@reg(90,'void',3,('ribbon','flame','ember'),**DU)
def _(f): # seven shadows: ghost blades fanned behind
    for a,k in((26,.16),(17,.26),(9,.42)):f.light([turn(spike((0,-1.8),90,9,1.5,-12),a,(0,0))],None,k,.05)
    dag(f,path([(-.55,-1.8),(-1.05,1.6),(-.55,4.6),(1.3,8.2)],[(.75,5.2),(.55,3)],(1.25,2.2),(.55,1.6),(1.1,.4),(.6,-1.8)),'steel','violet','black',[(cat([(-.1,-1.3),(-.25,1.8),(.15,4.4),(.75,6.3)]),.08)],'black',both(spike((.2,-1.9),24,2.6,.8,-66),spike((.3,-2.2),-20,1.9,.6,-26)))
# ---------------- axes ----------------
def axe(f,bl_,hole,mats,both_=1,g=(),e=.26,back=None):
    for m in([lambda p:np.array(p,float),flip] if both_ else [lambda p:np.array(p,float)]):f.plated(m(bl_),*mats,e,.06,.28,hole=[m(h) for h in hole],grooves=[(m(q),.055) for q in g],glow=2.4)
    if back is not None:f.part(back,mats[0],'ridge',1,1)
@reg(46,'nature',0,('leaf','ember'))
def _(f):
    haft(f,6.2,-7.4,.4,'wood','copper');axe(f,path((.2,5.6),[(1.4,5.9),(2.8,7.2)],[(3.6,5.4),(3.5,3.2),(2.4,1.2)],[(1.6,2.6),(.9,3.1),(.2,3.2)]),[],('copper','gold','dark'),0,[path([(.8,5.0),(1.8,5.3),(2.7,6.1)]),path([(.8,3.8),(1.8,3.5),(2.4,2.8)])],back=[spike((-.1,5.0),168,2.8,1.1,38),spike((-.1,3.8),196,1.6,.7,-20)]);f.part(mir(path((.5,2.9),(.62,5.9),(.3,6.4),(0,7.7))),'bronze','ridge',1);f.gem((0,4.4),.42,6,30,'gold')
@reg(49,'water',0,('wave','snow'))
def _(f): # anchor axe
    haft(f,5,-6.6,.42,'iron','bronze');f.plated(stroke([(-3.6,6.6),(-3.0,4.4),(-1.2,2.9),(0,2.6),(1.2,2.9),(3.0,4.4),(3.6,6.6)],[.2,1.1,1.6,1.8,1.6,1.1,.2])*[1,-1]+[0,8.2],'steel','bronze','dark',.2,.06,.28,grooves=[(cat([(-2.7,4.2),(-1.1,5.35),(0,5.6),(1.1,5.35),(2.7,4.2)]),.06)],glow=2.4);f.part(both(path((2.6,2.6),(4.5,1.2),(4.0,3.6))),'steel','ridge',1);f.part(path((-1.9,1.2),(1.9,1.2),(1.9,1.7),(-1.9,1.7)),'bronze','round',.25);f.part(spike((0,5.9),90,2.0,.9),'steel','ridge',1);f.gem((0,5.1),.44,6,30,'bronze');f.part(ring((0,-7.1),.7,.3),'iron','round',.15)
    for i,(x,y) in enumerate(((.9,-7.4),(1.7,-7.0),(2.5,-6.9),(3.3,-7.2))):f.part(ring((x,y),.42,.17),'iron','round',.085)
@reg(55,'wind',0,('leaf','wave'),ang=-33,off=(-60,0),dual=(33,(60,0)),persp=.05)
def _(f):
    haft(f,5.6,-6.4,.42,'darkwood','gold',bands=(1.4,-1.2,-4.8));f.plated(flip(path((.2,5.5),[(1.3,5.8),(2.5,7.5)],[(3.6,5.4),(3.4,2.9),(1.8,.8)],[(1.9,2.4),(1.1,3.1),(.2,3.1)])),'steel','gold','green',.26,.06,.28,grooves=[(flip(path([(.8,4.9),(1.7,5.2),(2.6,6.2)])),.06),(flip(path([(.8,3.8),(1.8,3.4),(2.4,2.5)])),.06),(flip(path((1.3,4.4),(2.0,4.8),(2.6,4.3),(2.0,3.9),(1.3,4.4))),.05)],glow=2.4);f.part([spike((.1,4.9),20,2.0,.8,-40),spike((.1,3.8),-12,1.4,.6,30)],'gold','ridge',1);f.part(mir(path((.55,2.8),(.65,5.4),(0,7.4))),'gold','ridge',1);f.gem((0,4.2),.42)
@reg(64,'lightning',1,('bolt','ember'))
def _(f):
    haft(f,6,-7.4,.4,'dark','gold');axe(f,path((.3,5.8),(1.7,6.1),(1.5,6.9),(3.3,7.7),(3.0,6.2),(3.8,5.6),(3.1,4.6),(3.7,3.6),(2.8,3.0),(2.7,1.3),(1.5,2.5),(1.4,3.2),(.3,3.4)),[],('steel','gold','black'),1,[path((.9,5.2),(1.8,5.4),(1.7,5.9),(2.7,6.6)),path((.9,4.0),(1.9,3.7),(1.9,3.2),(2.5,2.6))]);f.part(mir(path((.6,3),(.75,4.6),(.55,6.2),(0,8.1))),'gold','ridge',1);f.gem((0,4.6),.5)
# ---------------- lances ----------------
@reg(19,'earth',1,('shard','ember'))
def _(f):
    haft(f,2,-7.4,.42,'iron','bronze');f.plated(mir(path((1.05,.8),(1.35,1.6),(.75,4.6),(0,8.2))),'steel','bronze','dark',.18,.06,.26,grooves=rune(1.7,5.4,3,.2),glow=2.2);f.part(both(path((.5,.2),(2.6,.5),(3.1,1.7),(2.1,1.5),(1.9,2.3),(1.2,1.4),(.4,1.6))),'iron','ridge',1,.9);f.part(mir(path((.9,-.7),(1.2,.4),(.6,1.2),(0,1.3))),'bronze','bevel',.18);f.gem((0,.4),.42,6,30,'bronze')
@reg(37,'water',3,('wave','snow','shard'))
def _(f): # abyssal trident
    haft(f,2.4,-7.4,.34,'blue','gold');f.plated(mir(path((.42,1.6),(.62,3.4),(.95,4.0),(.5,4.7),(0,8.4))),'white','gold','blue',.13,.05,.18,grooves=[(np.array([(0,2.2),(0,6.6)]),.07)],glow=2.6)
    for m in(lambda p:np.array(p,float),flip):f.plated(m(path([(.2,1.5),(1.5,1.7),(2.5,2.9),(2.5,4.6)],(3.2,4.9),(2.5,5.3),(1.9,7.6),(1.75,5.2),(1.2,4.7),[(1.65,4.0),(1.35,2.9),(.3,2.5)])),'white','gold','blue',.12,.05,.18,grooves=[(m(cat([(.7,2.0),(1.8,2.8),(2.05,4.5),(1.95,6)])),.05)],glow=2.4)
    f.part(both(spike((.2,1.9),-14,2.4,.7,52),spike((.2,1.5),-36,1.8,.55,40)),'gold','ridge',1);f.gem((0,1.8),.46)
@reg(70,'nature',2,('leaf','ember','aura'))
def _(f):
    haft(f,2.4,-7.4,.32,'jade','gold');sword(f,mir(path([(.3,1.9),(1.15,3.1),(.95,4.8)],(0,8.4))),'jade','gold','green',.17,.05,4,(2.6,6.0));f.part([stroke([(.2,-.6),(1.1,.4),(.3,1.6),(1.6,2.6),(2.5,4.4)],[.2,.45,.5,.5,0]),stroke([(-.2,-.2),(-1.1,.8),(-.2,1.9),(-1.7,2.8),(-2.4,5)],[.2,.45,.5,.5,0])],'gold','round',.2,1.1);f.part(both(*[spike((.6+i*.45,2.2+i*.5),0+i*18,1.7,.65,40) for i in range(3)]),'green','ridge',1);f.gem((0,2.1),.42)
@reg(96,'earth',3,('shard','ember','aura'))
def _(f): # primal rock lance
    haft(f,1.6,-7.4,.46,'stone','gold');f.part(path((-.9,.4),(-1.7,1.6),(-1.1,2.2),(-1.6,3.4),(-.9,4.2),(-1.0,5.6),(.1,8.4),(.7,6.0),(1.3,5.1),(.95,4.0),(1.7,2.9),(1.1,1.9),(1.6,1.0),(.8,.3)),'stone','ridge',1,.9,hammer=1.1,tex=.5,grooves=[(path((-.1,.8),(.35,2.0),(-.3,3.2),(.25,4.4),(-.05,6.4)),.10),(path((.35,2.0),(1.0,2.6)),.06),(path((-.3,3.2),(-1.0,3.6)),.06),(path((.25,4.4),(.8,4.9)),.06)],glow=2.8,gd=.1)
    f.part(both(path((.3,.9),(2.0,.7),(3.0,2.1),(2.9,.2),(1.8,-.7),(.4,-.6))),'gold','ridge',1);f.part(both(spike((.4,-.4),-28,1.9,.7,30)),'stone','ridge',1,hammer=.8);f.gem((0,.2),.55)
@reg(99,'fire',4,('flame','ember','ray','shard'))
def _(f): # dragon emperor lance: the blade is spat out by a horned head
    haft(f,1.8,-7.4,.36,'red','gold');f.plated(mir(path((.4,1.6),(1.25,3.0),(.7,3.5),(1.15,4.7),(.6,5.2),(0,8.5))),'gold','white','red',.17,.05,.22,grooves=[(np.array([(0,2.4),(0,7)]),.09)],glow=3);f.part(both(spike((.5,1.4),18,3.8,.95,70),spike((.5,.9),-6,2.9,.75,58),spike((.45,.3),-30,2.0,.6,44)),'gold','ridge',1)
    f.part(both(path((0,2.7),(.55,2.4),(1.15,1.5),(1.0,.4),(.45,-.6),(0,-.9))),'red','ridge',1,.9);f.part(both(path((.25,1.25),(.85,1.55),(.75,1.05))),'white','ridge',1,gem=GEM['light']+(3,));f.part(both(*[spike((.25+i*.25,2.45-i*.2),92-i*8,.75,.24) for i in range(3)]),'bone','ridge',1);f.gem((0,.25),.36)
# ---------------- bows ----------------
BW=dict(ang=28,persp=.05)
@reg(2,'wind',0,('leaf','wave'),**BW)
def _(f):bow(f,stroke([(-1.5,.7),(-1.5,2.4),(-.3,4.6),(1.6,5.9),(2.2,7.2)],[.6,.75,.65,.45,.1]),'jade','gold',[spike((-1.4,2.0),130,1.9,.6,-40),spike((-.6,4.1),105,1.8,.6,-40),spike((.8,5.4),80,1.5,.5,-40)],'darkwood',arrow=GEM['wind'],wm='green')
@reg(41,'ice',0,('snow','mist'),**BW)
def _(f):bow(f,stroke([(-1.5,.7),(-1.9,2.4),(-1.0,4.4),(.9,5.5),(2.2,6.6)],[.65,.8,.7,.5,.1]),'bone','steel',[spike((-1.8,2.2),150,1.7,.6,-20),spike((-1.2,3.9),128,1.7,.55,-20)],'blue',tip=(2.2,6.6),arrow=GEM['ice'],wm='bone')
@reg(50,'ice',0,('snow','shard'),**BW)
def _(f):bow(f,stroke([(-1.5,.7),(-1.7,2.4),(-.6,4.6),(1.2,5.6),(2.2,7.4)],[.8,1.0,.85,.6,.1]),'steel','blue',[spike((-1.7,1.7),160,2.0,.75,0),spike((-1.3,3.2),140,2.2,.75,0),spike((-.5,4.7),116,2.0,.65,0)],'black',arrow=GEM['ice'],wm='steel')
@reg(60,'lightning',1,('bolt','ember'),**BW)
def _(f):bow(f,path((-1.8,.7),(-2.2,2.5),(-1.2,2.9),(-1.6,4.7),(.2,4.6),(.3,6.0),(2.2,7.4),(1.0,5.0),(.6,3.8),(-.5,3.7),(-.5,2.2),(-1.2,1.9),(-1.1,.7)),'steel','gold',[spike((-1.9,2.0),166,2.6,.7,-24),spike((-1.5,3.4),148,2.5,.65,-24),spike((-.8,4.6),128,2.2,.6,-24)],'black',arrow=GEM['lightning'])
# ---------------- guns: barrel along +y, stock at the bottom ----------------
def rifle(f,body,trim,inner,scope=1,fins=0,L=8):
    f.part(path((-.34,1),(.34,1),(.3,L-.6),(-.3,L-.6)),'dark','round',.3,1.1);f.light([path((-.06,1.4),(.06,1.4),(.06,L-.9),(-.06,L-.9))],None,1.2)
    for y in(2.6,4.2,5.8):f.part(path((-.5,y),(.5,y),(.42,y+.42),(-.42,y+.42)),trim,'bevel',.12)
    f.part(path((-.62,L-1.2),(.62,L-1.2),(.45,L),(.16,L+.25),(-.16,L+.25),(-.45,L)),trim,'ridge',1,.8)
    f.plated(path((-.75,2.6),(-.45,3.2),(.62,3.2),(.95,1.4),(.8,-1.2),(1.7,-2.4),(2.3,-6.6),(.5,-7.2),(.1,-4.0),(-.6,-2.2),(-.85,0)),body,trim,inner,.16,.05,.22,grooves=[(path((0,2.6),(0,.4),(.3,-1.4),(.8,-2.6),(1.2,-5.8)),.06),(path((.4,1.8),(.4,-.4)),.05)],glow=2.4)
    f.part(stroke([(-.6,-.6),(-1.9,-1.4),(-2.5,-3.0)],[.8,.7,.55]),'leather','round',.32,1.2,wrap=.3);f.part(ring((-1.35,-.05),.6,.16),trim,'round',.08);f.part(both()+[path((-.8,2.4),(-2.1,1.9),(-2.0,.7),(-.8,.9))],trim,'bevel',.14)
    if scope:f.part(path((1.0,-.4),(1.75,-.4),(1.75,2.6),(1.0,2.6)),'dark','round',.36);f.part([path((.9,2.3),(1.9,2.3),(2.0,3.1),(.8,3.1)),path((.9,-.7),(1.85,-.7),(1.85,-.1),(.9,-.1))],trim,'round',.3);f.part(ngon((1.4,3.1),.42,10)*[1,.5]+[0,1.55],'white','round',.3,gem=f.gc+(3,))
    for i in range(fins):f.part([spike((-.5,3.0+i*.9),130,2.3-i*.3,.6,-30),spike((.6,3.2+i*.9),50,2.0-i*.3,.55,30)],trim,'ridge',1,.9)
    f.gem((.05,.9),.42,6,30,trim)
GN=dict(ang=-52,persp=.10)
@reg(10,'lightning',1,('bolt','ember','shard'),**GN)
def _(f):rifle(f,'steel','gold','blue',1,2)
@reg(68,'void',1,('aura','ember','shard'),**GN)
def _(f):rifle(f,'dark','violet','black',1,3,8.6)
def pistol(f,body,trim,inner,wing):
    f.part(path((-.46,1),(.46,1),(.4,6.6),(-.4,6.6)),'dark','round',.4,1.1);f.light([path((-.08,1),(.08,1),(.08,6.2),(-.08,6.2))],None,1.3);f.part(path((-1.0,2),(-.62,2),(-.62,5.4),(-.82,5.8),(-1.0,5.4)),trim,'round',.18)
    for y in(4.6,5.3,6.0):f.part(path((-.62,y),(.62,y+.2),(.62,y+.5),(-.62,y+.3)),trim,'bevel',.12)
    f.part(path((-.75,6.3),(.75,6.3),(.95,7.0),(.45,7.9),(.3,7.2),(-.3,7.2),(-.45,7.9),(-.95,7.0)),trim,'ridge',1,.9)
    f.plated(path((-1.15,-.9),(-1.25,1.6),(-.85,3.4),(-.4,4.4),(.75,4.4),(1.25,3.0),(1.35,.6),(1.75,-.6),(1.1,-1.8),(.1,-1.7)),body,trim,inner,.17,.05,.25,grooves=[(path((.1,3.8),(.1,1.9)),.07),(path((.75,3.2),(.85,-.6)),.05),(path((-.75,2.4),(-.7,-.4)),.05)],glow=2.6)
    f.part(path((-1.0,-.5),(.3,-1.5),(.1,-2.6),(-1.5,-5.0),(-2.7,-4.4),(-1.9,-2.4)),'leather','bevel',.35,wrap=.36);f.part(path((-1.4,-4.7),(-2.7,-4.1),(-3.1,-4.8),(-1.5,-5.6)),trim,'ridge',1);f.part(ring((-1.75,.0),.75,.2),trim,'round',.1);f.part(spike((-1.35,.35),205,.9,.3,60),trim,'ridge',1)
    f.part([spike((1.0,3.2-i*1.25),58-i*12,3.0-i*.35,.8,-26*wing) for i in range(3)]+[spike((1.4,-1.0),-50,1.6,.6,-40)],trim,'ridge',1,.9);f.gem((.1,.6),.62,6,30,trim)
PN=dict(ang=-58,off=(130,-215),dual=(-58,(-110,215)),persp=.05)
@reg(62,'earth',1,('ember','shard'),**PN)
def _(f):pistol(f,'bronze','gold','dark',1)
@reg(94,'wind',3,('wave','ember','aura'),**PN)
def _(f):pistol(f,'white','gold','green',-1)

FX={}
def render(i,out):
    e,rank,fx,ang,scale,off,dual,persp,fn=W[i];el=[hexc(x) for x in EL[e]];r=np.random.default_rng(i*3+5);f=new(e,ang,i+2);fn(f)
    fit=(.80 if dual[0]>0 else .70) if dual and off!=(0,0) else .93;L=place(f,ang,scale,off,persp,fit=fit)
    if dual:
        b=new(e,dual[0],i+2);fn(b);L=over(place(b,dual[0],scale,dual[1],persp,dual[0]>0,fit),L)
    bg=backdrop(el,i*11+3,rank);add=np.zeros((OH,OW,3),F);d=np.array([math.sin(math.radians(ang)),-math.cos(math.radians(ang))]);d=d*[1,1];C=np.array([OW/2,OH/2]);n=np.array([-d[1],d[0]]);inv=(1-L[1])[...,None]
    if 'ray' in fx:
        yy,xx=np.mgrid[0:OH,0:OW].astype(F);t=np.arctan2(yy-OH*.42,xx-OW*.5);R=np.hypot(yy-OH*.42,xx-OW*.5)/OW;bg+=el[0]*((np.clip(np.sin(t*14)*.5+np.sin(t*23+1)*.5,0,1)**2)*np.clip(.75-R,0,1)*.3)[...,None]
    if rank>=2:
        m=np.zeros((OH,OW),np.uint8);c=(OW//2,OH//2)
        for R,w in((520,3),(496,2),(400,2)):cv2.ellipse(m,c,(R,int(R*.94)),0,0,360,255,w,cv2.LINE_AA)
        for k in range(36):a=k*math.pi/18;cv2.line(m,(int(c[0]+math.cos(a)*(R0:=500)),int(c[1]+math.sin(a)*470)),(int(c[0]+math.cos(a)*516),int(c[1]+math.sin(a)*486)),255,2,cv2.LINE_AA)
        for k in range(3):cv2.polylines(m,[np.round((ngon((0,0),400,3,k*40+i*17)*[1,.94]+c)*16).astype(np.int32)],True,150,2,cv2.LINE_AA,4)
        q=m.astype(F)/255;bg+=(q*.26+bl(q,5)*.4)[...,None]*el[0]*(.45+.2*(rank-2))
    if 'flame' in fx:bg+=flames(L[1],el[0],i,190,1.0)
    if 'aura' in fx:bg+=flames(L[1],el[0]*1.1,i,120,.8,1.6)
    if 'mist' in fx:bg+=el[1]*(np.clip(noise(OH,OW,300,i,6)-.45,0,1)*2*np.clip(bl(L[1],60)*2,0,1))[...,None]*.6
    if 'bolt' in fx:
        l=[]
        for k in range(6):
            a=C+d*r.uniform(-60,560)+n*r.uniform(-60,60);b=a+d*r.uniform(60,360)+n*r.choice([-1,1])*r.uniform(160,380);p=bolt(a,b,r);l.append((p,4 if k<3 else 2));j=len(p)//2;l.append((bolt(p[j],p[j]+(b-a)*.5+n*r.normal()*90,r),2))
        B=bolts(el[1]*[.55,.75,1.25],l);bg+=B;add+=B*.55*L[1][...,None]*(noise(OH,OW,120,i)>.5)[...,None]
    if 'ribbon' in fx or 'wave' in fx:
        for k,(amp,ph,w) in enumerate(((210,0,30),(250,2.2,16),(170,4.1,10))):
            t=np.linspace(-1.1,1.1,140);p=C+d*(t*720)[:,None]+n*(np.sin(t*3.3+ph)*amp)[:,None];z=np.cos(t*3.3+ph);m=np.zeros((2,OH,OW),np.uint8)
            for a in range(139):cv2.line(m[int(z[a]>0)],tuple(int(v) for v in p[a]),tuple(int(v) for v in p[a+1]),int(90+165*abs(math.cos(t[a]*1.5))),max(1,int(w*(.35+.65*math.cos(t[a]*1.35)**2))),cv2.LINE_AA)
            for s_ in(0,1):
                q=m[s_].astype(F)/255;q=np.clip(q-bl(q,w*.22+.6)*.72,0,1);G=(q*1.0)[...,None]*(el[1]*.9+.12)+bl(q,14)[...,None]*el[0]*1.3
                if s_:add+=G*(1-.6*L[1][...,None])
                else:bg+=G
    if 'ember' in fx:bg+=sparks(el[1],i,60);add+=sparks(el[1],i+50,16)
    if 'snow' in fx:bg+=sparks(el[1],i,80,'dot');add+=sparks(el[1],i+50,22,'dot')
    for k,nm in(('shard','shard'),('leaf','leaf'),('feather','leaf')):
        if k in fx:c,a=shards(el if k!='feather' else [el[0],np.array([1,.93,.75],F),el[2]],i*5+1,9+rank*4,nm);bg=bg*(1-a[...,None])+c
    finish(bg,L,add,el,out,rank)
if __name__=='__main__':
    ids=[int(x) for x in sys.argv[2:]] or sorted(W)
    for i in ids:render(i,f'{sys.argv[1]}/w{i}.webp')
