"""Signature weapon art: 50 original weapons drawn as layered vector paintings, rendered by Chrome to weapon/<id>.webp (360x400)."""
import math,random,sys,os,base64
from playwright.sync_api import sync_playwright
R='/home/claude/class-duel/'
E={'fire':('#fff0b0','#ff7a1e','#7a1204','#2a0604'),'wind':('#e6fff4','#3fe0ac','#0b6e62','#04211f'),'water':('#d8f4ff','#2f9bff','#0c3aa8','#040f36'),'lightning':('#fff8b8','#a56bff','#4a1ba0','#150733'),'ice':('#f2fdff','#79cdff','#2a6cc0','#071a3a'),'earth':('#ffe9ae','#e09a3e','#7a4412','#241206'),'light':('#fffdf0','#ffd66b','#b57a1a','#33230a'),'dark':('#ffb3c6','#e0245a','#6b0a2c','#1c0310'),'nature':('#eaffb0','#6fd64a','#23762a','#07230d'),'void':('#eecbff','#a548ff','#4a10a8','#12042e')}
RC={'R':'#7ec8ff','SR':'#c89bff','SSR':'#ffd46e','UR':'#ff8a6b','LR':'#ff6ce8'}
METAL={'steel':('#f6f9ff','#aebbd0','#5d6a84','#283149'),'dark':('#8d93b0','#474c69','#23263c','#0d0e1a'),'gold':('#fff4bd','#efb94a','#a86a16','#54300a'),'bronze':('#ffd9ae','#cf8248','#84461e','#3d1c0a'),'bone':('#fffbea','#ded1ac','#9c8a62','#4a3e28'),'wood':('#d9a873','#8d5a30','#54331a','#2a180b'),'silver':('#ffffff','#d4dcec','#8b98b4','#404b66')}
def lin(i,c,x2=1,y2=0):return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{k/(len(c)-1):.2f}" stop-color="{v}"/>' for k,v in enumerate(c))+'</linearGradient>'
O='stroke="#0c0716" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"'
def cat(pts):  # smooth path through points
    d=f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(len(pts)-1):
        p0=pts[max(0,i-1)];p1=pts[i];p2=pts[i+1];p3=pts[min(len(pts)-1,i+2)]
        d+=f'C{p1[0]+(p2[0]-p0[0])/6:.1f} {p1[1]+(p2[1]-p0[1])/6:.1f} {p2[0]-(p3[0]-p1[0])/6:.1f} {p2[1]-(p3[1]-p1[1])/6:.1f} {p2[0]:.1f} {p2[1]:.1f}'
    return d
def pl(pts):return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)
class W:
    def __init__(s,el,metal='steel',trim='gold',seed=0):s.el=E[el];s.m=METAL[metal];s.t=METAL[trim];s.o=[];s.r=random.Random(seed)
    def add(s,x):s.o.append(x)
    def mir(s,x):s.o.append(f'<g>{x}</g><g transform="scale(-1 1)">{x}</g>')
    def gem(s,x,y,r,sy=1.25):s.add(f'<g transform="translate({x} {y})"><ellipse rx="{r+4}" ry="{(r+4)*sy}" fill="url(#t)" {O}/><ellipse rx="{r}" ry="{r*sy}" fill="url(#gem)"/><path d="M{-r*.55} {-r*.35*sy}A{r*.7} {r*.8*sy} 0 0 1 {r*.1} {-r*.75*sy}" stroke="#fff" stroke-width="{r*.24:.1f}" fill="none" stroke-linecap="round"/></g>')
    def blade(s,prof,smooth=True,core=True,edge=0,bend=0):
        """prof: (half width, y) from tip to base"""
        b=lambda y:bend*((prof[-1][1]-y)/(prof[-1][1]-prof[0][1]))**2
        f=cat if smooth else pl
        L=[(b(y)-w,y) for w,y in prof];RR=[(b(y)+w,y) for w,y in prof];mid=[(b(y)+w*.06,y) for w,y in prof]
        def face(side,g):
            d=f(side)+'L'+f(mid[::-1])[1:]+'Z';return f'<path d="{d}" fill="url(#{g})"/>'
        out=f(L)+'L'+f(RR[::-1])[1:]+'Z'
        s.add(f'<path d="{out}" fill="none" stroke="{s.el[1]}" stroke-width="16" opacity=".55" filter="url(#bl)"/><path d="{out}" {O} fill="#223"/>'+face(L,'ma')+face(RR,'mb'))
        e2=[(b(y)-w*.72,y+3) for w,y in prof];s.add(f'<path d="{f(e2)}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".75"/>')
        if core:
            q=[(b(y),y) for w,y in prof];n=len(q);k=max(1,n//5)
            s.add(f'<path d="{f(q[k:])}" fill="none" stroke="{s.el[1]}" stroke-width="8" stroke-linecap="round" filter="url(#gl)"/><path d="{f(q[k:])}" fill="none" stroke="{s.el[0]}" stroke-width="3" stroke-linecap="round"/>')
        return out
    def grip(s,y0,y1,w=8):
        s.add(f'<rect x="{-w}" y="{y0}" width="{2*w}" height="{y1-y0}" rx="4" fill="url(#lea)" {O}/>'+''.join(f'<path d="M{-w} {y+7}L{w} {y}" stroke="{s.t[1]}" stroke-width="2.6"/>' for y in range(int(y0)+4,int(y1)-6,10)))
    def pommel(s,y,r=9):s.gem(0,y,r,1)
    def guard(s,y,k,w=62):
        P={'wing':f'M0 {y-12}C{w*.4} {y-16} {w*.7} {y-34} {w} {y-46}C{w*.92} {y-24} {w*.95} {y-14} {w*.74} {y-6}C{w*.72} {y+2} {w*.55} {y+4} {w*.46} {y+4}C{w*.3} {y+14} 12 {y+16} 0 {y+16}Z','bar':f'M0 {y-10}L{w*.8} {y-8}L{w} {y}L{w*.8} {y+9}L0 {y+12}Z','horn':f'M0 {y-12}C{w*.5} {y-14} {w*.9} {y-8} {w} {y-44}C{w*1.16} {y-4} {w*.7} {y+20} 0 {y+16}Z','fang':f'M0 {y-12}L{w*.6} {y-14}L{w} {y+24}L{w*.55} {y+8}L{w*.42} {y+22}L{w*.24} {y+10}L0 {y+18}Z','cres':f'M0 {y-8}C{w*.6} {y+2} {w} {y-20} {w*.96} {y-56}C{w*1.36} {y+4} {w*.6} {y+30} 0 {y+18}Z','leaf':f'M0 {y-10}C{w*.3} {y-32} {w*.8} {y-30} {w} {y-20}C{w*.8} {y-6} {w*.5} {y-2} {w*.3} {y+4}C{w*.6} {y+2} {w*.76} {y+14} {w*.7} {y+22}C{w*.4} {y+24} {w*.2} {y+18} 0 {y+16}Z'}[k]
        s.mir(f'<path d="{P}" fill="url(#t)" {O}/><path d="M8 {y-4}C{w*.4} {y-8} {w*.6} {y-10} {w*.82} {y-20}" stroke="{s.t[0]}" stroke-width="2.6" fill="none" stroke-linecap="round"/>')
        s.gem(0,y+2,10)
    def shaft(s,y0,y1,w=6,wood=True):
        s.add(f'<rect x="{-w}" y="{y0}" width="{2*w}" height="{y1-y0}" rx="{w*.7}" fill="url(#{"wd" if wood else "ma2"})" {O}/><path d="M{-w*.35} {y0+8}V{y1-8}" stroke="#fff" stroke-width="2" opacity=".4"/>'+''.join(f'<rect x="{-w-3}" y="{y}" width="{2*w+6}" height="10" rx="3" fill="url(#t)" {O}/>' for y in (y0+6,(y0+y1)*.5+20,y1-22))+f'<path d="M{-w-1} {y1-6}L0 {y1+20}L{w+1} {y1-6}Z" fill="url(#t)" {O}/>')
    def orb(s,x,y,r):s.add(f'<circle cx="{x}" cy="{y}" r="{r*1.55}" fill="{s.el[1]}" opacity=".5" filter="url(#bl)"/><circle cx="{x}" cy="{y}" r="{r}" fill="url(#gem)" {O}/><path d="M{x-r*.6} {y-r*.2}A{r*.65} {r*.65} 0 0 1 {x} {y-r*.68}" stroke="#fff" stroke-width="{r*.2:.1f}" fill="none" stroke-linecap="round"/><circle cx="{x+r*.35}" cy="{y+r*.4}" r="{r*.13}" fill="#fff" opacity=".8"/>')
    def crystal(s,x,y,w,h,a=0):s.add(f'<g transform="translate({x} {y}) rotate({a})"><path d="M0 {-h}L{w} {-h*.45}L{w*.7} {h*.35}L0 {h*.5}L{-w*.7} {h*.35}L{-w} {-h*.45}Z" fill="url(#cr)" {O}/><path d="M0 {-h}L{w*.25} {-h*.4}L0 {h*.5}L{-w} {-h*.45}Z" fill="#fff" opacity=".4"/><path d="M{w*.25} {-h*.4}L{w} {-h*.45}" stroke="#fff" stroke-width="1.6" opacity=".7"/></g>')
    def spearhead(s,k,y=-60):
        if k=='trident':
            s.mir(f'<path d="M0 {y+4}C40 {y+4} 46 {y-22} 40 {y-62}L58 {y-104}L66 {y-54}C70 {y+4} 44 {y+28} 0 {y+26}Z" fill="url(#ma)" {O}/><path d="M53 {y-88}C60 {y-40} 54 {y} 22 {y+12}" stroke="{s.el[0]}" stroke-width="2.6" fill="none"/>');s.blade([(1,y-138),(15,y-92),(11,y-50),(16,y-10),(10,y+16)])
        elif k=='heavy':s.blade([(1,y-126),(26,y-66),(34,y-10),(30,y+22),(14,y+34)],False)
        elif k=='leaf':s.blade([(1,y-130),(20,y-80),(27,y-34),(16,y+8),(9,y+26)])
        elif k=='flame':s.blade([(1,y-136),(16,y-104),(12,y-78),(28,y-48),(18,y-22),(32,y+6),(10,y+30)])
        elif k=='rock':s.blade([(2,y-120),(30,y-84),(24,y-54),(40,y-22),(30,y+4),(36,y+24),(10,y+36)],False)
def fin(w,rot=30,sc=1.,dx=0,dy=0):return f'<g transform="translate({180+dx} {200+dy}) rotate({rot}) scale({sc})">'+''.join(w.o)+'</g>'
def sword(w,prof,g,gw=60,bend=0,smooth=True,teeth=None,extra=None):
    if extra:extra(w)
    w.blade(prof,smooth,bend=bend)
    y=prof[-1][1]+6;w.grip(y+12,y+66);w.guard(y,g,gw);w.pommel(y+74)
def runes(w,ys,c=None):
    for y in ys:
        k=w.r.randrange(4);p=['M-5 -7L5 0L-5 7','M0 -8V8M-5 -3L5 3','M-5 -6H5L-5 6H5','M0 -8L6 0L0 8L-6 0Z'][k];w.add(f'<path transform="translate(0 {y})" d="{p}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>')
def small(el,m,t,seed,prof,g,gw,bend=0,smooth=True):
    w=W(el,m,t,seed);w.blade(prof,smooth,bend=bend);y=prof[-1][1]+5;w.grip(y+9,y+50,7);w.guard(y,g,gw);w.pommel(y+57,7);return ''.join(w.o)
def pair(a,b,ax=24,sc=.86,dx=26):return f'<g transform="translate(180 200)"><g transform="translate({dx} 6) rotate({-ax}) scale({-sc} {sc})">{b}</g><g transform="translate({-dx} 6) rotate({ax}) scale({sc})">{a}</g></g>'
def axehead(w,k,y=-90,s=1.):
    P={'broad':f'M4 {y-34}C40 {y-48} 74 {y-62} 88 {y-76}C108 {y-20} 104 {y+42} 74 {y+78}C62 {y+44} 36 {y+30} 4 {y+30}Z','spike':f'M4 {y-28}L52 {y-40}L70 {y-92}C112 {y-34} 112 {y+36} 68 {y+92}L58 {y+44}L38 {y+48}L30 {y+24}L4 {y+28}Z','round':f'M4 {y-24}C34 {y-22} 44 {y-60} 60 {y-70}C102 {y-34} 104 {y+34} 58 {y+70}C44 {y+58} 34 {y+22} 4 {y+24}Z'}[k]
    edge={'broad':f'M88 {y-76}C108 {y-20} 104 {y+42} 74 {y+78}','spike':f'M70 {y-92}C112 {y-34} 112 {y+36} 68 {y+92}','round':f'M60 {y-70}C102 {y-34} 104 {y+34} 58 {y+70}'}[k]
    return f'<path d="{P}" fill="none" stroke="{w.el[1]}" stroke-width="14" opacity=".5" filter="url(#bl)"/><path d="{P}" fill="url(#ax)" {O}/><path d="{edge}" fill="none" stroke="#fff" stroke-width="5" opacity=".9" transform="translate(-4 0)"/><path d="M16 {y}C36 {y-8} 52 {y-22} 64 {y-40}M16 {y+4}C36 {y+10} 50 {y+22} 62 {y+40}M30 {y}H76" stroke="{w.el[1]}" stroke-width="4" fill="none" stroke-linecap="round" filter="url(#gl)"/><path d="M30 {y}H76" stroke="{w.el[0]}" stroke-width="2.4"/>'
def bow(w,k):
    F={'long':'M-20 -168C46 -132 62 -56 26 0','wing':'M-34 -164C-6 -170 70 -120 30 -62C54 -46 48 -20 26 0','horn':'M-40 -150C-16 -176 40 -150 50 -96C54 -60 30 -40 26 0'}[k];tip={'long':(-20,-168),'wing':(-34,-164),'horn':(-40,-150)}[k]
    for sy in (1,-1):
        g=f'<path d="{F}" fill="none" stroke="{w.el[1]}" stroke-width="30" opacity=".45" filter="url(#bl)"/><path d="{F}" fill="none" stroke="#0c0716" stroke-width="22" stroke-linecap="round"/><path d="{F}" fill="none" stroke="{w.m[2]}" stroke-width="16" stroke-linecap="round"/><path d="{F}" fill="none" stroke="{w.m[1]}" stroke-width="10" stroke-linecap="round" transform="translate(-2 0)"/><path d="{F}" fill="none" stroke="{w.m[0]}" stroke-width="3.4" stroke-linecap="round" transform="translate(-4 0)"/>'
        if k!='long':g+=f'<path d="M40 -98C70 -112 84 -138 86 -160C98 -118 82 -78 46 -70Z" fill="url(#t)" {O}/><path d="M46 -64C72 -66 88 -80 96 -96C96 -62 76 -42 42 -42Z" fill="url(#t)" {O}/>'
        g+=f'<circle cx="34" cy="-56" r="8" fill="url(#gem)" {O}/><path d="M22 -32L42 -26L40 -12L20 -16Z" fill="url(#t)" {O}/>';w.add(f'<g transform="scale(1 {sy})">{g}</g>')
    x,y=tip;w.add(f'<path d="M{x} {y}L-46 0L{x} {-y}" fill="none" stroke="{w.el[0]}" stroke-width="2.6"/><rect x="16" y="-22" width="20" height="44" rx="7" fill="url(#lea)" {O}/>')
    w.add(f'<g><path d="M-58 0H104" stroke="{w.el[1]}" stroke-width="16" opacity=".6" filter="url(#bl)"/><path d="M-58 0H104" stroke="#0c0716" stroke-width="9"/><path d="M-58 0H104" stroke="{w.t[1]}" stroke-width="4.500"/><path d="M96 -15L140 0L96 15L106 0Z" fill="url(#cr)" {O}/><path d="M-62 0L-84 -13H-56L-40 0L-56 13H-84Z" fill="{w.el[1]}" {O}/></g>')
def rifle(w,k):
    L=dict(long=150,scope=160)[k]
    w.add(f'<path d="M-60 -10H{L}" stroke="{w.el[1]}" stroke-width="26" opacity=".45" filter="url(#bl)"/><path d="M-150 -8L-96 -20L-40 -16V16L-62 20L-92 18L-146 44Q-160 20 -150 -8Z" fill="url(#wdv)" {O}/><path d="M-138 2L-96 -8L-60 -6" stroke="#fff" stroke-width="2.6" opacity=".4" fill="none"/><rect x="40" y="-14" width="{L-40}" height="14" rx="4" fill="url(#mav)" {O}/><path d="M-50 -22H56L66 -12V10L40 20H-34L-50 12Z" fill="url(#mav)" {O}/><path d="M-44 20L-26 20L-34 58L-58 56Z" fill="url(#lea)" {O}/><path d="M-24 20C-22 38 4 38 6 20" fill="none" stroke="{w.t[1]}" stroke-width="5"/><path d="M-36 -8H44" stroke="{w.el[1]}" stroke-width="8" filter="url(#gl)" stroke-linecap="round"/><path d="M-36 -8H44" stroke="{w.el[0]}" stroke-width="3"/><path d="M{L-6} -20H{L+14}L{L+8} 6H{L-6}Z" fill="url(#t)" {O}/><path d="M66 0H112L104 12H66Z" fill="url(#t)" {O}/>');w.gem(-16,4,8,1)
    if k=='scope':w.add(f'<rect x="-34" y="-46" width="74" height="18" rx="8" fill="url(#mav)" {O}/><circle cx="42" cy="-37" r="10" fill="url(#gem)" {O}/><path d="M-18 -28V-20M22 -28V-20" stroke="{w.t[1]}" stroke-width="6"/>')
    else:w.add(f'<path d="M-30 -22C-20 -44 10 -44 30 -24Z" fill="url(#t)" {O}/>')
def pistol(w):
    w.add(f'<path d="M-44 -12H112" stroke="{w.el[1]}" stroke-width="26" opacity=".5" filter="url(#bl)"/><path d="M-60 -20H30L38 -8V10L6 16H-40L-60 0Z" fill="url(#mav)" {O}/><rect x="30" y="-18" width="82" height="15" rx="4" fill="url(#mav)" {O}/><path d="M104 -24H122L116 4H104Z" fill="url(#t)" {O}/><path d="M-58 -4L-34 14L-48 66Q-64 72 -78 58Z" fill="url(#lea)" {O}/><path d="M-60 12L-50 52" stroke="{w.t[1]}" stroke-width="3"/><path d="M-30 16C-28 34 -4 34 -4 16" stroke="{w.t[1]}" stroke-width="5" fill="none"/><path d="M-60 -20L-76 -34L-52 -28Z" fill="url(#t)" {O}/><path d="M-40 -8H22" stroke="{w.el[1]}" stroke-width="8" filter="url(#gl)" stroke-linecap="round"/><path d="M-40 -8H22" stroke="{w.el[0]}" stroke-width="3"/>');w.gem(-12,3,6,1);return ''.join(w.o)
def book(w,emb,rot=-10):
    w.add(f'<rect x="-92" y="-112" width="190" height="228" rx="12" fill="{w.el[1]}" opacity=".5" filter="url(#bl)"/><path d="M-78 -96H98V122H-78Z" fill="{w.m[3]}" {O}/><path d="M-70 -104H92V110H-70Z" fill="#fff3d6" {O}/>'+''.join(f'<path d="M92 {y}H-60" stroke="#c9b083" stroke-width="1.4"/>' for y in range(100,112,4))+f'<rect x="-86" y="-114" width="170" height="218" rx="10" fill="url(#cov)" {O}/><rect x="-86" y="-114" width="26" height="218" rx="8" fill="#000" opacity=".28"/><rect x="-50" y="-100" width="122" height="190" rx="6" fill="none" stroke="{w.t[1]}" stroke-width="4"/><rect x="-43" y="-93" width="108" height="176" rx="4" fill="none" stroke="{w.t[0]}" stroke-width="1.6" opacity=".8"/>')
    for x,y,a in ((-86,-114,0),(84,-114,90),(84,104,180),(-86,104,270)):w.add(f'<g transform="translate({x} {y}) rotate({a})"><path d="M-4 -4H40C30 8 22 10 18 18C10 22 8 30 -4 40Z" fill="url(#t)" {O}/><circle cx="10" cy="10" r="4" fill="{w.el[0]}"/></g>')
    w.add(f'<g transform="translate(11 -6)"><circle r="42" fill="{w.el[3]}" stroke="{w.t[1]}" stroke-width="5"/><circle r="34" fill="none" stroke="{w.el[1]}" stroke-width="2" stroke-dasharray="6 5"/>{emb}</g>');return f'<g transform="translate(180 200) rotate({rot})">'+''.join(w.o)+'</g>'
def bg(el,rar,seed):
    e=E[el];r=random.Random(seed);o=f'<rect width="360" height="400" fill="url(#bg)"/><g transform="translate(180 200)">'
    n=RAR.index(rar)
    if n>=2:o+=''.join(f'<path d="M0 0L{420*math.cos(a-.05):.0f} {420*math.sin(a-.05):.0f}L{420*math.cos(a+.05):.0f} {420*math.sin(a+.05):.0f}Z" fill="{e[1]}" opacity=".16"/>' for a in [k*math.tau/(10+n*2)+seed for k in range(10+n*2)])
    o+=f'<circle r="118" fill="{e[1]}" opacity=".32" filter="url(#bb)"/>'
    if n>=1:o+=f'<circle r="140" fill="none" stroke="{e[1]}" stroke-width="2" opacity=".6"/>'
    if n>=2:
        k=5+n;o+=f'<circle r="150" fill="none" stroke="{e[0]}" stroke-width="1.4" opacity=".5"/><g stroke="{e[1]}" stroke-width="1.8" opacity=".5" fill="none">'+''.join(f'<path d="M{140*math.cos(a):.0f} {140*math.sin(a):.0f}L{140*math.cos(b):.0f} {140*math.sin(b):.0f}"/>' for a,b in [(j*math.tau/k,(j+2)*math.tau/k) for j in range(k)])+'</g>'
    o+='</g>'
    for _ in range(12+n*9):
        x,y,s=r.uniform(8,352),r.uniform(8,392),r.uniform(1,3.4);o+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{s:.1f}" fill="{e[0]}" opacity="{r.uniform(.3,.95):.2f}"/>'
    if n>=3:
        for _ in range(9):
            x,y,a,s=r.uniform(10,350),r.uniform(10,390),r.uniform(0,360),r.uniform(6,15)
            if abs(x-180)+abs(y-200)*.4>95:o+=f'<path transform="translate({x:.0f} {y:.0f}) rotate({a:.0f})" d="M0 {-s*1.6:.1f}L{s*.6:.1f} 0L0 {s:.1f}L{-s*.6:.1f} 0Z" fill="{e[1]}" stroke="{e[0]}" stroke-width="1.4"/>'
    return o
RAR=['R','SR','SSR','UR','LR']
def defs(w):
    m,t,e=w.m,w.t,w.el
    return '<defs>'+lin('ma',[m[1],m[0],m[1]])+lin('mb',[m[1],m[2],m[3]])+lin('ma2',[m[0],m[1],m[3]])+lin('mav',[m[0],m[1],m[2],m[3]],0,1)+lin('t',[t[0],t[1],t[2]],.6,1)+lin('lea',['#7b4a34','#4a2620','#22100f'])+lin('wd',METAL['wood'][:3] if w.m is not METAL['dark'] else m[:3])+lin('wdv',METAL['wood'],0,1)+lin('cr',[e[0],e[1],e[2]],.5,1)+lin('cov',[e[1],e[2],e[3]],.8,1)+lin('ax',[m[3],m[2],m[1],m[0]])+f'<radialGradient id="gem" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="{e[0]}"/><stop offset=".65" stop-color="{e[1]}"/><stop offset="1" stop-color="{e[2]}"/></radialGradient><radialGradient id="bg" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="{e[2]}"/><stop offset=".7" stop-color="{e[3]}"/><stop offset="1" stop-color="#05030c"/></radialGradient><filter id="bl" x="-60%" y="-60%" width="220%" height="220%" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="9"/></filter><filter id="bb" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="34"/></filter><filter id="gl" x="-300" y="-300" width="600" height="600" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="3.500"/></filter><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#000" flood-opacity=".7"/></filter></defs>'.replace('<filter id="bl" x="-60%" y="-60%" width="220%" height="220%"','<filter id="bl" x="-320" y="-320" width="640" height="640"')
def svg(i,el,rar,draw):
    w=draw[0];body=draw[1]
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="720" height="800" viewBox="0 0 360 400">{defs(w)}{bg(el,rar,i+1)}<g filter="url(#sh)">{body}</g></svg>'
D={}
def d(i,el,rar,f):D[i]=(el,rar,f)
def S(i,el,rar,m,t,prof,g,gw=60,bend=0,smooth=True,sc=.98,rn=(),extra=None,after=None,dy=0):
    def f():
        w=W(el,m,t,i);sword(w,prof,g,gw,bend,smooth,None,extra);runes(w,rn);after and after(w);return w,fin(w,32,sc,0,dy)
    d(i,el,rar,f)
def ST(i,el,rar,m,t,head,sc=.98,y0=-70,wood=False):
    def f():
        w=W(el,m,t,i);w.shaft(y0,168,6,wood);head(w);return w,fin(w,28,sc)
    d(i,el,rar,f)
G='url(#t)'
# swords
S(0,'earth','R','steel','bronze',[(3,-176),(26,-146),(30,-90),(28,-20),(32,40)],'bar',58,rn=(-96,-62,-28))
S(29,'lightning','SSR','dark','gold',[(1,-180),(16,-140),(11,-112),(24,-92),(15,-58),(27,-34),(18,0),(26,40)],'fang',66,smooth=False)
S(39,'fire','UR','gold','gold',[(1,-184),(18,-150),(15,-118),(27,-84),(19,-46),(30,-10),(24,40)],'wing',78,after=lambda w:w.add(''.join(f'<path transform="translate(0 46) rotate({a})" d="M-6 -24L0 -52L6 -24Z" fill="url(#t)" {O}/>' for a in (-125,-100,100,125))))
S(57,'ice','R','steel','silver',[(1,-172),(15,-130),(18,-70),(14,-10),(20,40)],'horn',50,bend=22)
def drag(w):w.add(''.join(f'<path d="{p}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" opacity="{op}"/>' for c,sw,op in ((w.el[1],15,.55),(w.el[0],6,.95)) for p in ('M40 30C96 -10 -66 -40 -40 -84C-20 -120 66 -112 40 -168','M-44 24C-84 -8 70 -52 46 -96')))
S(69,'water','SSR','silver','silver',[(1,-186),(20,-140),(27,-84),(22,-26),(26,38)],'cres',58,bend=-26,extra=drag)
S(78,'void','SSR','dark','silver',[(1,-184),(22,-150),(12,-120),(24,-96),(16,-40),(28,-12),(20,40)],'fang',70,smooth=False,rn=(-70,-30))
S(87,'lightning','UR','silver','gold',[(1,-188),(28,-150),(33,-96),(20,-62),(32,-34),(36,38)],'wing',84,smooth=False,rn=(-110,-20,8))
def twin(w):
    for x,c in((-15,'ma'),(15,'mb')):w.add(f'<path d="M{x*2.1} 40L{x*2.4} -90L{x*1.5} -184L{x*.35} -110L{x*.35} 40Z" fill="url(#{c})" {O}/>')
S(95,'dark','UR','dark','gold',[(1,-150),(8,-110),(8,-30),(12,40)],'horn',72,extra=twin,rn=(-60,-26))
S(98,'light','LR','silver','gold',[(1,-190),(20,-156),(17,-104),(25,-60),(18,-14),(28,40)],'wing',92,rn=(-96,-60,-24),after=lambda w:w.add(f'<path d="M0 -218L6 -198L26 -192L6 -186L0 -166L-6 -186L-26 -192L-6 -198Z" fill="{w.el[0]}" filter="url(#gl)"/><path d="M0 -214L4 -196L22 -192L4 -188L0 -170L-4 -188L-22 -192L-4 -196Z" fill="#fff"/>'))
# paired small blades
def P(i,el,rar,m,t,prof,g,gw,bend=0,smooth=True,ax=28,sc=1.2):
    def f():
        a=small(el,m,t,i,prof,g,gw,bend,smooth);return W(el,m,t,i),pair(a,a,ax,sc)
    d(i,el,rar,f)
P(3,'dark','R','steel','bronze',[(1,-128),(15,-84),(18,-30),(13,34)],'bar',34)
P(35,'dark','SSR','silver','gold',[(1,-138),(13,-104),(10,-74),(19,-44),(12,-8),(17,34)],'cres',34,bend=-24)
P(66,'ice','SR','silver','silver',[(1,-140),(17,-88),(11,-60),(20,-22),(13,34)],'fang',38,smooth=False)
P(90,'void','UR','dark','silver',[(1,-142),(16,-100),(20,-48),(10,-20),(17,34)],'horn',40,bend=26)
def claws(w):
    o=''
    for x,h,a in((-34,130,-9),(0,152,0),(34,130,9)):o+=f'<g transform="translate({x} 20) rotate({a})"><path d="M-10 0C-16 -50 -4 -100 14 {-h}C16 -90 16 -40 11 0Z" fill="none" stroke="{w.el[1]}" stroke-width="12" opacity=".5" filter="url(#bl)"/><path d="M-10 0C-16 -50 -4 -100 14 {-h}C16 -90 16 -40 11 0Z" fill="url(#mb)" {O}/><path d="M-6 -6C-10 -50 0 -90 11 {-h+14}" stroke="{w.el[0]}" stroke-width="3" fill="none"/></g>'
    w.add(o+f'<path d="M-52 14C-30 2 30 2 52 14L46 74C30 90 -30 90 -46 74Z" fill="url(#t)" {O}/><path d="M-42 82L42 82L34 128L-34 128Z" fill="url(#lea)" {O}/><path d="M-40 96H40M-37 112H37" stroke="{w.t[1]}" stroke-width="4"/>');w.gem(0,44,13)
def C13():
    a=W('void','dark','silver',13);claws(a);b=''.join(a.o);return a,pair(b,b,-14,.98,72)
d(13,'void','SSR',C13)
def kun(w):
    w.blade([(1,-140),(24,-62),(9,-22)],False);w.grip(-20,54,7);w.add(f'<circle cx="0" cy="74" r="16" fill="none" stroke="#0c0716" stroke-width="13"/><circle cx="0" cy="74" r="16" fill="none" stroke="{w.m[1]}" stroke-width="7"/>')
def C20():
    a=W('dark','dark','bronze',20);kun(a);k=''.join(a.o);s=W('dark','steel','gold',2)
    st=''.join(f'<g transform="rotate({q})"><path d="M-14 -14L0 -72L14 -14Z" fill="url(#ma)" {O}/><path d="M0 -72L14 -14H0Z" fill="url(#mb)"/></g>' for q in(0,90,180,270))+f'<circle r="20" fill="url(#mav)" {O}/><circle r="9" fill="{s.el[3]}" stroke="{s.el[1]}" stroke-width="3"/>'
    return s,pair(k,k,32,1.)+f'<g transform="translate(180 262) rotate(18) scale(.98)">{st}</g>'
d(20,'dark','SR',C20)
def C8():
    a=W('earth','bronze','gold',8)
    a.add(f'<path d="M-46 -34L-34 -118L-22 -40L-10 -134L4 -40L16 -126L28 -40L42 -104L50 -30Z" fill="none" stroke="{a.el[1]}" stroke-width="12" opacity=".5" filter="url(#bl)"/><path d="M-46 -34L-34 -118L-22 -40L-10 -134L4 -40L16 -126L28 -40L42 -104L50 -30Z" fill="url(#ma)" {O}/><path d="M-54 -40C-20 -56 30 -56 56 -38L58 24C50 50 -44 52 -54 26Z" fill="url(#mav)" {O}/><path d="M-46 -6C-20 -16 24 -16 50 -4" stroke="{a.el[1]}" stroke-width="7" filter="url(#gl)" fill="none"/><path d="M-46 -6C-20 -16 24 -16 50 -4" stroke="{a.el[0]}" stroke-width="3" fill="none"/>'+''.join(f'<path d="M{x-9} -42H{x+9}V-20H{x-9}Z" fill="url(#t)" {O}/>' for x in(-36,-12,12,36))+f'<path d="M-46 46L50 44L42 124L-36 126Z" fill="url(#lea)" {O}/><path d="M-43 66L47 64M-40 86L45 84M-38 106L43 104" stroke="{a.t[1]}" stroke-width="6"/>');a.gem(1,20,12);b=''.join(a.o);return a,pair(b,b,-12,1.05,74)
d(8,'earth','R',C8)
# staffs
def h1(w):w.add(f'<path d="M0 -62C-52 -74 -56 -150 -8 -166C-34 -136 -26 -104 0 -92C26 -104 34 -136 8 -166C56 -150 52 -74 0 -62Z" fill="url(#t)" {O}/>');w.orb(0,-122,22)
ST(1,'fire','R','bronze','gold',h1,wood=True)
def h34(w):w.mir(f'<path d="M0 -58C54 -60 74 -104 52 -138C52 -118 42 -112 36 -112C48 -138 34 -168 14 -182C22 -150 4 -140 0 -140Z" fill="url(#t)" {O}/>');w.orb(0,-108,27);w.add(f'<path d="M0 -150C-10 -168 4 -178 0 -198C16 -182 14 -164 0 -150Z" fill="{w.el[1]}" stroke="{w.el[0]}" stroke-width="3"/>')
ST(34,'fire','SSR','dark','gold',h34)
def h67(w):
    w.add(f'<path d="M-6 -66C-66 -84 -62 -178 6 -178C52 -178 62 -120 20 -110C46 -130 28 -156 2 -154C-34 -150 -32 -96 6 -82Z" fill="url(#cr)" {O}/><path d="M-34 -100C-42 -140 -20 -166 8 -166" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>');w.orb(8,-126,16);w.crystal(-34,-70,9,24,-40);w.crystal(32,-70,9,24,40)
ST(67,'water','SR','silver','silver',h67)
def h88(w):
    for x,y,a,k in((-34,-84,-48,34),(34,-84,48,34),(-26,-104,-24,48),(26,-104,24,48)):w.crystal(x,y,13,k,a)
    w.crystal(0,-116,20,72);w.add(f'<path d="M-40 -62C-20 -76 20 -76 40 -62L26 -44H-26Z" fill="url(#t)" {O}/>');w.gem(0,-58,9)
ST(88,'ice','UR','silver','silver',h88)
def h97(w):
    w.add(f'<circle cy="-120" r="66" fill="{w.el[1]}" opacity=".5" filter="url(#bl)"/><path d="M34 -178A66 66 0 1 0 60 -92A50 50 0 1 1 34 -178Z" fill="url(#t)" {O}/><path d="M-4 -180A60 60 0 0 0 -40 -76" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/><circle cy="-120" r="78" fill="none" stroke="{w.el[0]}" stroke-width="2.6" stroke-dasharray="3 9"/>');w.orb(14,-124,22)
    for a in(-70,-20,30,150,200):x,y=78*math.cos(math.radians(a)),-120+78*math.sin(math.radians(a));w.add(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="5" fill="#fff" stroke="{w.el[1]}" stroke-width="2"/>')
ST(97,'void','LR','silver','gold',h97,.92,-56)
def h4(w):w.add(f'<circle cy="-114" r="44" fill="none" stroke="#0c0716" stroke-width="17"/><circle cy="-114" r="44" fill="none" stroke="{w.t[1]}" stroke-width="11"/><circle cy="-114" r="46" fill="none" stroke="{w.t[0]}" stroke-width="3"/><path d="M-8 -60V-104H-34V-120H-8V-162H8V-120H34V-104H8V-60Z" fill="url(#t)" {O}/>');w.gem(0,-112,12,1)
ST(4,'light','R','silver','gold',h4)
def h21(w):
    w.mir(f'<path d="M0 -50C34 -66 52 -96 44 -128C62 -130 72 -146 70 -164C54 -160 46 -152 40 -142C40 -160 30 -176 18 -184C22 -158 24 -120 0 -92Z" fill="url(#wd)" {O}/>');w.orb(0,-118,20)
    for x,y,a in((56,-96,40),(-56,-96,-40),(30,-190,20),(-30,-190,-20),(70,-130,70),(-70,-130,-70)):w.add(f'<path transform="translate({x} {y}) rotate({a})" d="M0 12C-14 0 -8 -18 0 -26C8 -18 14 0 0 12ZM0 10V-18" fill="{w.el[1]}" stroke="#0c2a0c" stroke-width="2.6"/>')
ST(21,'nature','SR','bronze','bronze',h21,wood=True)
def h91(w):
    h21(w);w.add(f'<circle cy="-118" r="72" fill="none" stroke="{w.t[1]}" stroke-width="5"/><circle cy="-118" r="72" fill="none" stroke="{w.t[0]}" stroke-width="1.6"/>');[w.gem(72*math.cos(a),-118+72*math.sin(a),7,1) for a in (-1.57,0,3.14,-.6,-2.54)]
ST(91,'nature','UR','gold','gold',h91,.92,-56,True)
def h38(w):
    w.add(f'<path d="M-44 -150H44V-138H-44Z" fill="url(#t)" {O}/><path d="M-7 -170H7V-60H-7Z" fill="url(#t)" {O}/>');w.mir(f'<path d="M20 -138H46L38 -110H58L48 -80H66L52 -44L34 -70H46L30 -102H40Z" fill="#fff" {O}/><path d="M36 -134L30 -106M50 -106L42 -78" stroke="#c8b9b0" stroke-width="2.4"/>');w.orb(0,-172,15);w.add(f'<path d="M-6 -50C-30 -30 -26 0 -38 20M6 -50C30 -30 26 0 38 20" stroke="#c22744" stroke-width="7" fill="none" stroke-linecap="round"/>')
ST(38,'light','SSR','silver','gold',h38)
# polearms
def PL(i,el,rar,m,t,k,sc=.95,ex=None,y=-46):
    def f():
        w=W(el,m,t,i);w.shaft(y+10,172,6,False);ex and ex(w);w.spearhead(k,y);w.gem(0,y+34,10);return w,fin(w,30,sc)
    d(i,el,rar,f)
wing=lambda s,y=-22:(lambda w:w.mir(f'<path d="M4 {y+24}C{30*s} {y+20} {58*s} {y} {64*s} {y-48*s}C{50*s} {y-34*s} {44*s} {y-32*s} {38*s} {y-30*s}C{40*s} {y-46*s} {36*s} {y-60*s} {30*s} {y-72*s}C{24*s} {y-40*s} {14*s} {y-20*s} 4 {y-6}Z" fill="url(#t)" {O}/><path d="M12 {y+12}C{30*s} {y+6} {48*s} {y-10} {56*s} {y-30*s}" stroke="{w.t[0]}" stroke-width="2.6" fill="none"/>'))
PL(19,'earth','SR','steel','bronze','heavy');PL(24,'light','SSR','silver','gold','leaf',ex=wing(1.15));PL(37,'water','UR','gold','gold','trident',.92)
PL(70,'nature','SSR','gold','gold','leaf',ex=lambda w:(wing(.9)(w),w.add(f'<path d="M-9 150C14 120 -14 100 9 70C-12 44 14 24 -6 4" stroke="{w.el[1]}" stroke-width="5" fill="none"/>')))
PL(96,'earth','UR','bronze','gold','rock',.92,ex=lambda w:[w.crystal(s*32,-14,12,34,s*38) for s in(-1,1)]);PL(99,'fire','LR','dark','gold','flame',.94,ex=wing(1.4))
# bows
for i,el,r,m,t,k in((2,'wind','R','wood','bronze','long'),(41,'ice','R','wood','silver','long'),(50,'ice','R','steel','silver','horn'),(60,'lightning','SR','dark','gold','wing'),(89,'light','UR','gold','gold','wing')):
    d(i,el,r,(lambda i=i,el=el,m=m,t=t,k=k:(lambda w:(bow(w,k),(w,fin(w,-32,1.0,-14)))[1])(W(el,m,t,i))))
# guns
for i,el,r,m,k in((10,'lightning','SR','dark','scope'),(68,'void','SR','dark','scope')):
    d(i,el,r,(lambda i=i,el=el,m=m,k=k:(lambda w:(rifle(w,k),(w,fin(w,-28,.98,-2,0)))[1])(W(el,m,'gold' if i==10 else 'silver',i))))
for i,el,r,m,t in((62,'earth','SR','bronze','gold'),(94,'wind','UR','silver','gold')):
    d(i,el,r,(lambda i=i,el=el,m=m,t=t:(lambda w:(lambda b:(w,f'<g transform="translate(180 200)"><g transform="translate(20 -50) rotate(-22) scale(-1.12 1.12)">{b}</g><g transform="translate(-20 52) rotate(-14) scale(1.12)">{b}</g></g>'))(pistol(w)))(W(el,m,t,i))))
# axes
def AX(i,el,r,m,t,k,dbl=True,sc=.96,ex=None):
    def f():
        w=W(el,m,t,i);w.shaft(-150,172,7,True);h=axehead(w,k)
        if dbl:w.mir(h)
        else:w.add(h);w.add(f'<path d="M-4 -108L-58 -92L-4 -74Z" fill="url(#ma)" {O}/>')
        w.add(f'<rect x="-13" y="-126" width="26" height="72" rx="6" fill="url(#t)" {O}/>');w.gem(0,-90,10);w.add(f'<path d="M-9 -148L0 -186L9 -148Z" fill="url(#ma)" {O}/>');ex and ex(w);return w,fin(w,30,sc)
    d(i,el,r,f)
AX(46,'nature','R','bronze','bronze','broad',False);AX(64,'lightning','SR','steel','gold','round');AX(93,'dark','UR','dark','gold','spike',sc=.94)
def C49():
    w=W('water','steel','bronze',49);w.shaft(-140,150,7,False);w.mir(f'<path d="M0 -70C46 -66 78 -96 84 -140L112 -96L92 -98C84 -50 44 -22 0 -24Z" fill="none" stroke="{w.el[1]}" stroke-width="12" opacity=".5" filter="url(#bl)"/><path d="M0 -70C46 -66 78 -96 84 -140L112 -96L92 -98C84 -50 44 -22 0 -24Z" fill="url(#ax)" {O}/><path d="M8 -46C44 -46 72 -70 82 -100" stroke="{w.el[0]}" stroke-width="3" fill="none"/>');w.gem(0,-46,12);w.add(f'<circle cy="172" r="18" fill="none" stroke="#0c0716" stroke-width="13"/><circle cy="172" r="18" fill="none" stroke="{w.t[1]}" stroke-width="7"/><path d="M-46 74H46V88H-46Z" fill="url(#t)" {O}/>'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="8" ry="12" transform="rotate({a} {x} {y})" fill="none" stroke="{w.m[2]}" stroke-width="5"/>' for x,y,a in((24,176,60),(38,160,20),(44,138,-10),(40,116,30))));return w,fin(w,28,.95,0,-6)
d(49,'water','R',C49)
def C55():
    w=W('wind','steel','bronze',55);w.shaft(-120,130,6,True);w.add(axehead(w,'round',-74)+f'<rect x="-11" y="-104" width="22" height="60" rx="5" fill="url(#t)" {O}/>');w.gem(0,-74,8,1);b=''.join(w.o);return w,pair(b,b,34,.98)
d(55,'wind','R',C55)
# books
em={9:lambda w:f'<path d="M-20 -22C-26 6 -14 18 0 20C14 18 26 6 20 -22C16 -12 14 -10 12 -10H-12C-14 -10 -16 -12 -20 -22Z" fill="url(#t)" {O}/><path d="M-6 -8V18M0 -8V19M6 -8V18" stroke="{w.el[0]}" stroke-width="2"/>',18:lambda w:f'<path d="M-7 -26H7V-10L22 16Q22 24 14 24H-14Q-22 24 -22 16L-7 -10Z" fill="#dff7ff" {O}/><path d="M-14 6H14L20 18Q18 22 14 22H-14Q-18 22 -20 18Z" fill="{w.el[1]}"/><circle cx="4" cy="12" r="3" fill="#fff"/>',32:lambda w:f'<path d="M0 24C-24 8 -18 -14 0 -28C18 -14 24 8 0 24ZM0 22V-16M0 8L-10 -2M0 0L10 -8" fill="#4fd08a" stroke="#0c3a2a" stroke-width="3"/>',63:lambda w:f'<path d="M-26 0C-12 -20 12 -20 26 0C12 20 -12 20 -26 0Z" fill="#fff" {O}/><circle r="11" fill="{w.el[1]}"/><path d="M0 -10V10" stroke="#12042e" stroke-width="6" stroke-linecap="round"/>',92:lambda w:''.join(f'<path transform="rotate({a})" d="M-6 -12L0 -30L6 -12Z" fill="url(#t)" {O}/>' for a in range(0,360,45))+f'<circle r="13" fill="url(#gem)" {O}/>'}
for i,el,r,t in((9,'wind','R','bronze'),(18,'nature','SR','gold'),(32,'water','SR','silver'),(63,'void','SR','silver'),(92,'light','UR','gold')):
    d(i,el,r,(lambda i=i,el=el,t=t:(lambda w:(w,book(w,em[i](w))))(W(el,'steel',t,i))))
def main(ids=None):
    import cv2,numpy as np
    os.makedirs(R+'weapon',exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/google-chrome');p=b.new_page(viewport={'width':720,'height':800})
        for i in ids or sorted(D):
            el,r,f=D[i];p.set_content('<style>*{margin:0}svg{display:block}</style>'+svg(i,el,r,f()));im=cv2.imdecode(np.frombuffer(p.screenshot(),np.uint8),1)
            cv2.imwrite(f'{R}weapon/w{i}.webp',cv2.resize(im,(432,480),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,86])
        b.close()
    t=[cv2.resize(cv2.imread(f'{R}weapon/w{i}.webp'),(216,240),interpolation=cv2.INTER_AREA) for i in sorted(D)]
    for k,i in zip(t,sorted(D)):cv2.putText(k,str(i),(6,20),0,.6,(255,255,255),2)
    while len(t)%10:t.append(np.zeros_like(t[0]))
    cv2.imwrite('/tmp/w.jpg',np.vstack([np.hstack(t[k:k+10]) for k in range(0,len(t),10)]))
if __name__=='__main__':main([int(x) for x in sys.argv[1:]]);print(len(D))
