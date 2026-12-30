# Chapter 6 enemies: impostors made from retired hero art. Run from the project root; writes mobs6.webp (5 tiles).
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont, ImageOps
import math, random
N = 480; random.seed(6)
sky = Image.open('eclipse.webp').convert('RGB')
def bg(box, col, dark=.5):
    b = sky.crop(box).resize((N, N), Image.LANCZOS).filter(ImageFilter.GaussianBlur(5))
    g = ImageOps.colorize(ImageOps.grayscale(b), '#05030f', col)
    b = Image.blend(b, g, .75); return Image.blend(b, Image.new('RGB', (N, N), '#05030f'), dark).convert('RGBA')
def bust(n, cx, cy, w):  # crop a square of width w around (cx, cy) in the 640x800 art
    a = Image.open(f'hd/bust-{n}.webp').convert('RGBA'); c = Image.new('RGBA', (N, N)); k = N / w
    a = a.resize((int(a.width * k), int(a.height * k)), Image.LANCZOS); c.paste(a, (int(N / 2 - cx * k), int(N / 2 - cy * k)), a); return c
def tint(a, lo, hi, k):
    t = ImageOps.colorize(ImageOps.autocontrast(ImageOps.grayscale(a.convert('RGB'))), lo, hi).convert('RGBA'); t.putalpha(a.getchannel('A')); return Image.blend(a, t, k)
def backed(a, col):  # fill the holes of the cut-out with its own dark shape
    m = a.getchannel('A').filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MinFilter(21)).filter(ImageFilter.GaussianBlur(3))
    b = Image.new('RGBA', a.size, col); b.putalpha(m); return Image.alpha_composite(b, a)
def glow(base, layer, r, n=1):
    b = layer.filter(ImageFilter.GaussianBlur(r))
    for _ in range(n): base = Image.alpha_composite(base, b)
    return Image.alpha_composite(base, layer)
def halo(im, a, col, r=16):
    h = Image.new('RGBA', a.size, col); h.putalpha(a.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(r))); return Image.alpha_composite(im, h)
def void(im, x, y, w, h, eye='#ffffff', eyes=True):  # the face is missing
    l = Image.new('RGBA', im.size); d = ImageDraw.Draw(l); d.ellipse((x - w, y - h, x + w, y + h), fill='#030108'); im = Image.alpha_composite(im, l.filter(ImageFilter.GaussianBlur(5)))
    if eyes:
        l = Image.new('RGBA', im.size); d = ImageDraw.Draw(l)
        for s in (-1, 1): d.polygon([(x + s * w * .2, y - 2), (x + s * w * .72, y - 13), (x + s * w * .66, y + 5)], fill=eye)
        im = glow(im, l, 9, 3)
    return im
def shade(im):
    v = Image.new('L', (N, N), 0); d = ImageDraw.Draw(v); d.ellipse((-70, -70, N + 70, N + 70), fill=255); v = v.filter(ImageFilter.GaussianBlur(70)); return Image.composite(im, Image.new('RGBA', (N, N), '#04020c'), v)
def echo():  # 1: a thief that speaks in other people's voices
    im = bg((100, 200, 700, 800), '#b06cff', .35); a = backed(tint(bust(44, 300, 190, 390), '#0a0416', '#c79bff', .55), '#0b0518')
    for dx, al in ((-74, 70), (74, 70)):
        g = ImageChops.offset(a, dx, 6); g.putalpha(g.getchannel('A').point(lambda v, al=al: v * al // 255)); im = Image.alpha_composite(im, g)
    im = Image.alpha_composite(halo(im, a, '#9a4dffb0'), a); im = void(im, 244, 196, 56, 62, '#f3d9ff')
    l = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(l)
    for i in range(5):
        r = 52 + i * 44
        for s in (0, 180): d.arc((244 - r, 236 - r, 244 + r, 236 + r), s - 32, s + 32, fill=(236, 190, 255, 230 - i * 38), width=7 - i)
    for i in range(15):
        h = 6 + 16 * abs(math.sin(i * 1.3)) * (1 - abs(i - 7) / 9); d.rounded_rectangle((244 - 38 + i * 5.2, 240 - h / 2, 244 - 35 + i * 5.2, 240 + h / 2), 2, fill='#ffffff')
    return shade(glow(im, l, 8, 2))
def queue():  # 2: empty coats holding a place in the line
    im = bg((0, 700, 500, 1200), '#5ec8ff', .4); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
    for n, (x, y, k, no) in enumerate(((78, 300, 1.75, '0415'), (388, 300, 1.75, '0416'), (232, 236, 1.05, '0417'))):
        a = backed(tint(bust(73, 300, 150, 420 * k), '#04101e', '#9fdcff', .6), '#050d1a'); m = Image.new('RGBA', (N, N)); m.paste(a, (x - 240, y - 240 + (30 if n == 2 else 0)), a); im = Image.alpha_composite(halo(im, m, '#2f8fd8a0', 12), m)
        fx, fy = x, y - int(12 / k) + (30 if n == 2 else 0) - (0 if n == 2 else 4)
        im = void(im, fx + int(26 / k), fy + int(4 / k), int(54 / k), int(56 / k), eyes=False)
        t = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(t); s = 1 / k ** .5; w, h = 62 * s, 27 * s; ty = fy + 122 / k; d.rounded_rectangle((fx - w, ty - h, fx + w, ty + h), 7, fill='#fff3cf', outline='#b98535', width=3)
        ft = f.font_variant(size=int(42 * s)); d.text((fx, ty), no, fill='#7a1626', font=ft, anchor='mm'); im = Image.alpha_composite(im, t)
    return shade(im)
def rented():  # 3: a rented shade, the picture keeps tearing
    im = bg((440, 250, 940, 750), '#62ffe4', .5); a = backed(tint(bust(53, 420, 230, 400), '#04211f', '#d8fff8', .8), '#041a1b'); im = halo(im, a, '#3dffdca0', 22); g = Image.new('RGBA', (N, N)); y = 0
    while y < N:
        h = random.choice((10, 16, 26, 40, 58)); dx = random.choice((0, 0, 0, 0, 12, -12, 34, -30)); g.paste(a.crop((0, y, N, min(N, y + h))), (dx, y)); y += h
    for dx, c in ((-9, '#ff4f8a'), (9, '#39d7ff')):
        e = Image.new('RGBA', (N, N), c); e.putalpha(ImageChops.offset(g, dx, 0).getchannel('A').point(lambda v: v * 70 // 255)); im = Image.alpha_composite(im, e)
    im = Image.alpha_composite(im, g); l = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(l)
    for y in range(0, N, 6): d.line((0, y, N, y), fill=(0, 20, 20, 74), width=2)
    for _ in range(26): x, y, w = random.randrange(N), random.randrange(210, N), random.randrange(6, 30); d.rectangle((x, y, x + w, y + 7), fill=(150, 255, 236, 150))
    return shade(Image.alpha_composite(im, l))
def vault():  # 4: the vault keeper that swallows savings
    im = bg((0, 300, 520, 820), '#ffb647', .5); a = backed(tint(bust(86, 330, 210, 440), '#120802', '#ffd27a', .85), '#120802'); im = Image.alpha_composite(halo(im, a, '#ff9a2ca8', 20), a)
    l = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(l); X, Y = 246, 330
    for i in range(46):
        an, r = i * 2.4, 30 + i * 4.6; x, y = X + math.cos(an) * r, Y + math.sin(an) * r * .62; q = 4 + i * .17; d.ellipse((x - q, y - q * .8, x + q, y + q * .8), fill='#ffe79a', outline='#a8640f', width=2)
    im = glow(im, l, 7, 1); l = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(l); d.ellipse((X - 36, Y - 26, X + 36, Y + 26), fill='#050208', outline='#ffd27a', width=5); return shade(glow(im, l, 6, 1))
def king():  # 5: a crown, an armour, no face, and strings
    im = bg((180, 60, 760, 640), '#ffd98a', .25); a = backed(tint(bust(76, 376, 190, 420), '#0b0512', '#ffe2a0', .35), '#0a0610'); im = halo(im, a, '#ffc860a0', 24)
    l = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(l)
    for x0, x1, y1 in ((60, 70, 250), (150, 112, 190), (330, 372, 200), (430, 424, 262), (240, 240, 40)): d.line((x0, 0, x1, y1), fill='#ff5470', width=4)
    im = glow(im, l, 6, 2); im = Image.alpha_composite(im, a); im = void(im, 243, 196, 54, 66, eyes=False)
    l = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(l); d.ellipse((243 - 15, 192 - 15, 243 + 15, 192 + 15), fill='#ffe9b0'); d.ellipse((243 - 4, 192 - 19, 243 + 22, 192 + 11), fill='#030108'); return shade(glow(im, l, 10, 3))
S = Image.new('RGB', (N * 5, N))
for i, f in enumerate((echo, queue, rented, vault, king)): S.paste(f().convert('RGB'), (i * N, 0))
S.save('mobs6.webp', quality=86, method=6); S.save('/tmp/au/mobs6.png')
