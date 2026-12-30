# Evolved pets: stage 2 and 3 repainted from companions.webp. Cool line gets fierce eyes and dark flames,
# cute line gets pastel light, ribbons and hearts. Run from the project root; writes pets-2.webp and pets-3.webp (4x2 tiles).
import cv2, math, random, numpy as np
from PIL import Image
N = 512; K = N / 440
src = cv2.imread('companions.webp'); w, h = src.shape[1] // 4, src.shape[0] // 2
blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
hexc = lambda s: np.array([int(s[i:i + 2], 16) for i in (5, 3, 1)], np.float32)
screen = lambda a, b: 255 - (255 - a) * (255 - np.clip(b, 0, 255)) / 255
def mix(a, col, m): return a * (1 - m[..., None]) + np.asarray(col, np.float32) * m[..., None]
def poly(pts, soft=0):
    m = np.zeros((N, N), np.uint8); cv2.fillPoly(m, [np.round(np.array(pts) * 8).astype(np.int32)], 255, cv2.LINE_AA, 3); m = m.astype(np.float32) / 255; return blur(m, soft) if soft else m
def line(pts, th):
    m = np.zeros((N, N), np.uint8); cv2.polylines(m, [np.round(np.array(pts) * 8).astype(np.int32)], False, 255, th, cv2.LINE_AA, 3); return m.astype(np.float32) / 255
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
# tile, line, eyes (x, y, r), nose x, form-3 hue shift, glow
COOL = {0: dict(eyes=[(191, 184, 33), (322, 162, 27)], nose=262, lo='#12020a', mid='#8c0a1c', hi='#ffc24a', glow='#ff3b1f', k=.62),
        3: dict(eyes=[(174, 172, 30), (290, 209, 26)], nose=228, lo='#05020e', mid='#4a0f9e', hi='#ff8df0', glow='#ff2fb0', k=.6),
        4: dict(eyes=[(263, 130, 22)], nose=330, lo='#03130f', mid='#0a5c56', hi='#ffe9a0', glow='#4dffd0', k=.62),
        7: dict(eyes=[(170, 164, 31), (300, 150, 26)], nose=240, lo='#0c0620', mid='#5b23c8', hi='#ffe86a', glow='#a86bff', k=.66)}
TILE = {0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 6: 5, 7: 6, 8: 7}
CUTE = {1: dict(bow=(338, 92, 1.0, 12), blush=[(172, 262), (356, 222)], tint='#c9ffd8', main='#ff8fb8', halo=(262, 60)),
        2: dict(bow=(318, 96, .9, 14), blush=[(178, 262), (300, 232)], tint='#ffe0f4', main='#ff9ad0', halo=(228, 40)),
        6: dict(bow=(140, 150, .95, -28), blush=[(172, 236), (322, 216)], tint='#dff0ff', main='#ff9ed8', halo=(238, 66)),
        8: dict(bow=(250, 78, .95, 4), blush=[(150, 214), (338, 186)], tint='#fff0d8', main='#ff7fa6', halo=(236, 34))}
def tile(i):
    t = TILE[i]; a = src[t // 4 * h:(t // 4 + 1) * h, t % 4 * w:(t % 4 + 1) * w]; return cv2.resize(a, (N, N), interpolation=cv2.INTER_CUBIC).astype(np.float32)
def grade(a, lo, mid, hi, k):
    l = (a @ np.array([.114, .587, .299], np.float32)) / 255; l = np.clip((l - .08) / .84, 0, 1); lo, mid, hi = hexc(lo), hexc(mid), hexc(hi)
    g = np.where(l[..., None] < .5, lo + (mid - lo) * (l[..., None] * 2), mid + (hi - mid) * (l[..., None] * 2 - 1)); return a * (1 - k) + g * k
def cool(i, st):
    c = COOL[i]; a = tile(i); orig = a.copy(); g = hexc(c['glow'])
    a = grade(a, c['lo'], c['mid'], c['hi'], c['k'] if st == 3 else .24); a = (a / 255) ** (1.22 if st == 3 else 1.1) * 255 * 1.08
    for ex, ey, r in c['eyes']:
        ex, ey, r = ex * K, ey * K, r * K; d = np.hypot((xx - ex) / r, (yy - ey) / (r * 1.05)); iris = np.clip(1.25 - d, 0, 1)
        a = a * (1 - np.clip(iris * 1.4, 0, 1)[..., None]) + np.clip(orig * .5 + g * .75 * (orig.mean(-1, keepdims=True) / 200), 0, 255) * np.clip(iris * 1.4, 0, 1)[..., None]
        if i != 4:  # a slanted lid turns a round eye into a sharp one
            s = 1 if c['nose'] * K > ex else -1; cut = .30 if st == 3 else .62
            top = [(ex - s * r * 1.45, ey - r * (1.02)), (ex + s * r * 1.30, ey - r * (cut - .18))]
            p = [(ex - s * r * 1.5, ey - r * 1.5), (ex + s * r * 1.3, ey - r * 1.5), top[1], (ex + s * r * .2, ey - r * (cut + .22)), top[0]]
            down = np.roll(a, int(r * .62), 0); fade = np.clip((yy - (ey - r * 1.42)) / (r * .55), 0, 1); shade = np.clip((yy - (ey - r * 1.1)) / r, 0, 1)[..., None]  # pull the brow down over the eye
            side = np.clip((r * 1.45 - np.abs(xx - ex)) / (r * .35), 0, 1); m = poly(p, 1.0) * fade * side; a = a * (1 - m[..., None]) + blur(down, .8) * (1 - .42 * shade) * m[..., None]
            e = line([top[0], (ex + s * r * .2, ey - r * (cut + .22)), top[1]], int(5 * K)); a = mix(a, (6, 2, 10), blur(e, .8) * .95)
        fl = np.zeros((N, N), np.float32); s = 1 if c['nose'] * K > ex else -1  # light trailing from the outer corner
        for q in range(4 if st == 3 else 2):
            pts = [(ex - s * r * (.7 + t * (1.9 - q * .3)), ey - r * (.25 + t * t * (1.5 - q * .28)) + math.sin(t * 5 + q) * r * .10) for t in np.linspace(0, 1, 12)]; fl = np.maximum(fl, line(pts, 3 - q // 2) * (1 - q * .18))
        core = np.exp(-(np.hypot(xx - ex, yy - ey) / (r * .85)) ** 2); a = screen(a, (blur(fl, 7) * 2.6 + core * (.55 if st == 3 else .3))[..., None] * g); a = screen(a, blur(fl, .9)[..., None] * (g * .4 + 153))
    rnd = random.Random(i * 5 + st); em = np.zeros((N, N), np.float32)
    for _ in range(90 if st == 3 else 44):
        x, y = rnd.randrange(N), rnd.randrange(N)
        if math.hypot(x - N * .52, y - N * .45) < N * .36: continue
        cv2.circle(em, (x, y), rnd.choice((1, 1, 2, 2, 3)), 1.0, -1, cv2.LINE_AA)
    a = screen(a, blur(em, 5)[..., None] * g * 1.5); a = screen(a, em[..., None] * (g * .4 + 150))
    r = np.hypot((xx - N * .5) / N, (yy - N * .46) / N)
    if st == 3:  # dark flames licking in from the frame, and a ring of claws of light behind the head
        fl = np.zeros((N, N), np.float32)
        for q in range(30):
            an = q / 30 * math.tau; R0 = N * .72; L = rnd.uniform(.16, .30) * N; b = .05
            p0 = (N / 2 + math.cos(an) * R0, N * .5 + math.sin(an) * R0); p1 = (N / 2 + math.cos(an + .12) * (R0 - L), N * .5 + math.sin(an + .12) * (R0 - L)); n = (-math.sin(an) * N * b, math.cos(an) * N * b)
            fl = np.maximum(fl, poly([(p0[0] + n[0], p0[1] + n[1]), p1, (p0[0] - n[0], p0[1] - n[1])], 2.5))
        a = a * (1 - np.clip(fl, 0, 1)[..., None] * .8); a = screen(a, np.clip(blur(fl, 5) - fl * .75, 0, 1)[..., None] * g * 1.3)
    a *= (1 - np.clip((r - .36) * (1.7 if st == 3 else 1.0), 0, .75))[..., None]
    return a
def heart(x, y, s, rot=0):
    t = np.linspace(0, math.tau, 40); px = 16 * np.sin(t) ** 3; py = -(13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)); c, q = math.cos(rot), math.sin(rot); return np.stack([x + (px * c - py * q) * s, y + (px * q + py * c) * s], 1)
def star(x, y, r): return [(x + math.cos(k * math.pi / 4 - math.pi / 2) * (r if k % 2 == 0 else r * .22), y + math.sin(k * math.pi / 4 - math.pi / 2) * (r if k % 2 == 0 else r * .22)) for k in range(8)]
def bow(a, x, y, s, deg, col):
    c, q = math.cos(math.radians(deg)), math.sin(math.radians(deg)); T = lambda P: [(x + (px * c - py * q) * s, y + (px * q + py * c) * s) for px, py in P]; col = hexc(col)
    def curve(P, n=14):  # closed Catmull-Rom
        P = np.array(P, np.float32); o = []
        for k in range(len(P)):
            p0, p1, p2, p3 = P[k - 1], P[k], P[(k + 1) % len(P)], P[(k + 2) % len(P)]
            for t in np.linspace(0, 1, n, endpoint=False): o.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
        return [tuple(v) for v in o]
    parts = [([(-6, 6), (-30, 34), (-44, 62), (-24, 56), (-14, 62), (0, 14)], .82), ([(6, 6), (30, 34), (44, 62), (24, 56), (14, 62), (0, 14)], .82),
             ([(-4, -4), (-34, -32), (-66, -34), (-72, 0), (-62, 30), (-30, 24), (-4, 8)], 1), ([(4, -4), (34, -32), (66, -34), (72, 0), (62, 30), (30, 24), (4, 8)], 1), ([(-13, -13), (13, -13), (16, 0), (13, 15), (-13, 15), (-16, 0)], .95)]
    sh = np.zeros((N, N), np.float32)
    for P, _ in parts: sh = np.maximum(sh, poly(T(curve(P))))
    a = a * (1 - blur(np.roll(sh, 7, 0), 7)[..., None] * .5)
    for P, k in parts:
        P = curve(P); m = poly(T(P)); out = np.clip(cv2.dilate(m, np.ones((5, 5))) - m, 0, 1); a = mix(a, col * .38, out); lx = (xx - x) * c + (yy - y) * q; ly = -(xx - x) * q + (yy - y) * c
        sh2 = np.clip(1.1 - ly / (70 * s) * .55 - np.exp(-(np.abs(lx) / (17 * s)) ** 2) * .32, .5, 1.25)[..., None]; a = a * (1 - m[..., None]) + np.clip(col * k * sh2, 0, 255) * m[..., None]
        hl = poly(T([(px * .72 + (-4 if px < 0 else 4), py * .55 - 9) for px, py in P]), 5) * m; a = screen(a, hl[..., None] * 70)
    return a
def cute(i, st):
    c = CUTE[i]; a = tile(i); t = hexc(c['tint']); a = 255 * (a / 255) ** (.84 if st == 3 else .92); l = a.mean(-1, keepdims=True) / 255
    a = a * (1 - (.30 if st == 3 else .12)) + (t * (.35 + .75 * l)) * (.30 if st == 3 else .12); a = screen(a, blur(np.clip(a - 150, 0, 255), 14) * (.75 if st == 3 else .4)); m = hexc(c['main'])
    if st == 3:  # a soft rainbow mist around the edge
        r = np.hypot(xx - N / 2, yy - N / 2) / N; an = np.arctan2(yy - N / 2, xx - N / 2); hsv = np.stack([((an / math.tau + .5) * 180) % 180, np.full_like(r, 95), np.full_like(r, 255)], -1).astype(np.uint8); rb = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR).astype(np.float32); k = np.clip((r - .34) * 2.6, 0, .62)[..., None]; a = a * (1 - k) + (a * .35 + rb * .65) * k
    for bx, by in c['blush']: a = mix(a, np.array([165, 125, 255], np.float32), np.exp(-(((xx - bx * K) / (25 * K)) ** 2 + ((yy - by * K) / (15 * K)) ** 2)) * (.55 if st == 3 else .42))
    rnd = random.Random(i * 11 + st)
    for _ in range(13 if st == 3 else 6):
        an = rnd.uniform(0, math.tau); R = rnd.uniform(.40, .49) * N; x, y = N / 2 + math.cos(an) * R, N / 2 + math.sin(an) * R; s = rnd.uniform(.55, 1.35); p = poly(heart(x, y, s, rnd.uniform(-.4, .4))); a = screen(a, blur(p, 7)[..., None] * m * .8); a = mix(a, m * .8 + 51, p * .95); a = screen(a, poly(heart(x - s * 4, y - s * 4, s * .35), 1)[..., None] * 170)
    sp = np.zeros((N, N), np.float32)
    for _ in range(34 if st == 3 else 16):
        x, y = rnd.randrange(20, N - 20), rnd.randrange(20, N - 20)
        if math.hypot(x - N * .52, y - N * .47) > N * .33: sp = np.maximum(sp, poly(star(x, y, rnd.uniform(6, 19))) * rnd.uniform(.6, 1))
    x, y, s, d = c['bow']; a = bow(a, x * K, y * K, s * (1.02 if st == 3 else .74), d, c['main'])
    if st == 3:  # halo
        hx, hy = c['halo']; R = 74 * K; hal = np.zeros((N, N), np.uint8); cv2.ellipse(hal, (int(hx * K), int(max(hy, 30) * K)), (int(R), int(R * .24)), -8, 0, 360, 255, int(6 * K), cv2.LINE_AA); hal = hal.astype(np.float32) / 255; a = screen(a, blur(hal, 10)[..., None] * np.array([90, 200, 255], np.float32) * 1.7); a = mix(a, (190, 240, 255), hal * .95)
    a = screen(a, blur(sp, 6)[..., None] * 190); return screen(a, sp[..., None] * 255)
for st in (2, 3):
    S = np.zeros((N * 2, N * 4, 3), np.uint8)
    for i, t in TILE.items(): S[t // 4 * N:(t // 4 + 1) * N, t % 4 * N:(t % 4 + 1) * N] = np.clip((cool if i in COOL else cute)(i, st), 0, 255).astype(np.uint8)
    cv2.imwrite(f'pets-{st}.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 86])
    cv2.imwrite(f'/tmp/au/pets{st}.jpg', cv2.resize(S, (1760, 880), interpolation=cv2.INTER_AREA))
