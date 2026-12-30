# Advanced looks for the 50 heroes: form 2 (moonlit silver) and form 3 (awakened, dark and gold with wings).
# Repaints the existing art; run from the project root:  python3 tools/art/forms.py [ids...]   (writes form/)
import cv2, json, math, os, re, sys, random
import numpy as np
BOX = json.load(open(os.path.join(os.path.dirname(__file__), 'forms-box.json')))  # where the 4:5 portrait sits in the full art
H = {h['id']: h for h in json.loads(re.search(r'window\.V3_HEROES_DATA\s*=\s*(\[.*\]);', open('v3-heroes-data.js').read(), re.S)[1])}
#        aura / glow        cloth hue of form 3 (OpenCV 0-179)
EL = {'fire': ('#ff6a2a', 4), 'water': ('#38a8ff', 104), 'ice': ('#8fe4ff', 96), 'wind': ('#4dffb4', 76), 'earth': ('#ffb347', 16), 'nature': ('#8dff5a', 50),
      'thunder': ('#b07bff', 128), 'lightning': ('#b07bff', 128), 'light': ('#ffe08a', 120), 'dark': ('#c04dff', 142), 'void': ('#ff4fae', 160), 'moon': ('#a9b8ff', 115)}
# faces the colour test cannot find (cool or shaded skin): x, y, half width, half height inside the portrait
FACES = {97: [(.36, .335, .085, .085)], 90: [(.66, .27, .085, .095)]}
HUE3 = {24: 6, 89: 6, 92: 6, 98: 6}  # cream gowns turn rose-gold: no hard edge where cloth meets skin
ALL_CLOTH = {96}  # solid gold armour: the gold itself changes
OMBRE = {tuple(BOX[str(i)][1:]) for i in HUE3}
FIX = {tuple(BOX[str(i)][1:]): v for i, v in FACES.items()}
rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (5, 3, 1)], np.float32)
blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
def smooth(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def skin(bgr, a, box):
    ycc = cv2.cvtColor(bgr, cv2.COLOR_BGR2YCrCb).astype(np.float32); hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(np.float32)
    cr, cb, hh, ss, vv = ycc[..., 1], ycc[..., 2], hsv[..., 0], hsv[..., 1], hsv[..., 2]
    m = ((cr > 136) & (cr < 176) & (cb > 96) & (cb < 128) & (hh < 19) & (ss > 34) & (ss < 165) & (vv > 85)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); keep = np.zeros(n, bool); keep[1:] = st[1:, 4] > 260
    k = keep[lab].astype(np.uint8); x, y, w = box; h = int(w * 1.25)
    # pale skin around the face, neck and chest: looser test, only inside the portrait, only the patch that belongs to the face
    x0, x1, y0, y1 = max(0, x + int(w * .16)), min(1024, x + int(w * .84)), max(0, y + int(h * .12)), min(2048, y + int(h * .98))
    L = ((cr > 129.5) & (cr < 178) & (cb < 131) & ((hh < 23) | (hh > 168)) & (ss > 7) & (ss < 150) & (vv > 88)).astype(np.uint8)[y0:y1, x0:x1]
    L = cv2.morphologyEx(L, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); L = cv2.morphologyEx(L, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); n, lab, st, ce = cv2.connectedComponentsWithStats(L)
    best = 0; score = 0
    for q in range(1, n):
        d = math.hypot((ce[q][0] + x0 - x - w * .5) / w, (ce[q][1] + y0 - y - h * .4) / h); v = st[q, 4] * math.exp(-(d / .22) ** 2)
        if v > score: best, score = q, v
    if best and st[best, 4] > w * w * .008:
        p = (lab == best).astype(np.uint8); cn, _ = cv2.findContours(p, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(p, cn, -1, 1, -1); p = cv2.dilate(p, np.ones((5, 5), np.uint8)).astype(np.float32); py, px = np.mgrid[y0:y1, x0:x1]
        near = 1 - smooth(np.hypot((px - x - w * .5) / (w * .36), (py - y - h * .42) / (h * .42)), .95, 1.5)  # cream dresses are not skin
        K = k.astype(np.float32); K[y0:y1, x0:x1] = np.maximum(K[y0:y1, x0:x1], p * near)
    else: K = k.astype(np.float32)
    if box in OMBRE:  # cream gown: keep face and shoulders, then let the colour deepen smoothly down the dress
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; K = 1 - smooth(np.hypot((xx - x - w * .5) / (w * .42), (yy - y - h * .42) / (h * .50)), .55, 1.45)
    if FIX.get(box): yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    for fx, fy, rx, ry in FIX.get(box, ()): K = np.maximum(K, 1 - smooth(np.hypot((xx - x - w * fx) / (w * rx), (yy - y - h * fy) / (h * ry)), .7, 1.25))
    return np.clip(blur(K, 3.2) * 1.12, 0, 1)
def paint(h, s, v): return cv2.cvtColor(np.stack([np.clip(np.broadcast_to(np.float32(h), v.shape), 0, 179), np.clip(s, 0, 1) * 255, np.clip(v, 0, 1) * 255], -1).astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
def recolor(bgr, a, sk, form, hue, rose=False, solid=False):
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(np.float32); h, s, v = hsv[..., 0], hsv[..., 1] / 255, hsv[..., 2] / 255
    gold = blur(smooth(s, .28, .5) * smooth(v, .35, .6) * np.exp(-((h - 21) / 8.5) ** 2), .8)[..., None]; w = ((1 - sk) * .94)[..., None]
    mean = float((v * a).sum() / a.sum())
    if solid: gold = gold * (0 if form == 2 else smooth(v, .72, .9)[..., None])
    if form == 2:  # silver cloth with a breath of the element, trims like pale moonlight
        cloth = paint(112 if hue in (16, 120) else hue, s * .26 + .07, .14 + .9 * np.power(v, .62 if mean < .6 else .9)); trim = paint(22, np.full_like(v, .30), v * 1.18)
    else:          # deep cloth lit by the element, trims of bright gold
        p = max(1.3, math.log(.36) / math.log(min(.9, mean)) if mean > .5 else 1.3); cloth = paint(hue, .64 + s * .33 - smooth(v, .72, 1) * .36, np.power(v, min(p, 2.6)) * .9 + .03); trim = paint(21, np.full_like(v, .72), v * 1.22)
        if rose: cloth = paint(hue, .50 - smooth(v, .8, 1) * .1, np.power(v, 1.5) * .96)
    o = cloth * (1 - gold) + trim * gold
    return bgr.astype(np.float32) * (1 - w) + o * w
def over(dst, col, al):  # premultiplied canvas (h, w, 4)
    al = np.clip(al, 0, 1)[..., None]; dst[..., :3] = dst[..., :3] * (1 - al) + np.asarray(col, np.float32) * al; dst[..., 3:] = dst[..., 3:] * (1 - al) + al
def blade(shape, p0, ang, ln, wd, bend):
    t = np.linspace(0, 1, 26); d = np.array([math.cos(ang), math.sin(ang)]); nrm = np.array([-d[1], d[0]])
    mid = np.array(p0) + np.outer(t * ln, d) + np.outer(np.sin(t * math.pi / 2) ** 2 * bend, nrm); half = np.outer(wd * np.sin(np.pi * np.clip(t, 0.02, 1) ** .62) * (1 - t * .35), nrm)
    m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.round(np.concatenate([mid + half, (mid - half)[::-1]]) * 8).astype(np.int32)], 255, cv2.LINE_AA, 3); e = np.zeros(shape, np.uint8)
    cv2.polylines(e, [np.round(mid * 8).astype(np.int32)], False, 255, 2, cv2.LINE_AA, 3); return m.astype(np.float32) / 255, e.astype(np.float32) / 255
def behind(shape, box, form, col, seed):
    c = np.zeros((*shape, 4), np.float32); x, y, w = box; cx, cy = x + w * .5, y + w * .42; rnd = random.Random(seed); hi = col * .35 + 255 * .65
    ring = np.zeros(shape, np.uint8); R = w * (.40 if form == 2 else .47); C = (int(cx * 8), int(cy * 8))
    cv2.circle(ring, C, int(R * 8), 255, 5, cv2.LINE_AA, 3); cv2.circle(ring, C, int(R * .89 * 8), 170, 2, cv2.LINE_AA, 3)
    n = 12 if form == 2 else 24
    for i in range(n):
        a = i / n * math.tau - math.pi / 2; r0, r1 = R * 1.03, R * (1.10 if i % 2 else 1.2) + (R * .16 if form == 3 and i % 6 == 0 else 0)
        p = [(cx + math.cos(a - .035) * r0, cy + math.sin(a - .035) * r0), (cx + math.cos(a) * r1, cy + math.sin(a) * r1), (cx + math.cos(a + .035) * r0, cy + math.sin(a + .035) * r0)]
        cv2.fillPoly(ring, [np.round(np.array(p) * 8).astype(np.int32)], 235, cv2.LINE_AA, 3)
    if form == 3:
        sx, sy = cx, y + w * .86
        for side in (-1, 1):
            for layer, (cnt, k, op) in enumerate(((9, 1.0, .74), (7, .68, .86))):
                for i in range(cnt):
                    q = i / (cnt - 1); up = math.radians(-74 + q * 104); ln = w * k * (1.22 + .16 * math.sin(q * 3.1) - .62 * q); an = math.pi - up if side < 0 else up
                    m, e = blade(shape, (sx + side * w * .10, sy + q * w * .10), an, ln, w * .072 * k, side * w * .30)
                    yy = np.linspace(1, 0, shape[0])[:, None]; over(c, col * .55 + 20, blur(m, 9) * .35); over(c, col * (.62 + .2 * layer) + 38, m * op); over(c, hi, e * .9)
    r = ring.astype(np.float32) / 255; g = 224 if form == 3 else 0; gold = np.array([120, 214, 255], np.float32) if form == 3 else hi
    over(c, col, blur(r, 16) * 1.1); over(c, gold, blur(r, 3) * .8); over(c, gold * .4 + 255 * .6, r)
    ex = np.minimum(np.arange(shape[1]), np.arange(shape[1])[::-1]).astype(np.float32); fade = smooth(ex, 0, 46)[None, :, None] * smooth(np.arange(shape[0], dtype=np.float32), 0, 46)[:, None, None]
    return c * fade
def make(i, form, save=True):
    im = cv2.imread(f'full-{i}.webp', cv2.IMREAD_UNCHANGED); a = im[..., 3].astype(np.float32) / 255; bgr = im[..., :3]; _, x, y, w = BOX[str(i)]; el = H[i]['element']; hexc, hue = EL[el]; col = rgb(hexc)
    f = recolor(bgr, a, a * 0 if i in ALL_CLOTH else skin(bgr, a, (x, y, w)), form, HUE3.get(i, hue) if form == 3 else hue, i in HUE3, i in ALL_CLOTH)
    inner = np.clip(1 - blur(a, 9 if form == 2 else 12), 0, 1) * a; lum = f.mean(-1, keepdims=True) / 255; f = f + (col * .5 + 127) * (inner * (1.0 if form == 2 else 1.35))[..., None]  # rim light
    glow = np.clip(blur(a, 14) * 1.15 - a * .2, 0, 1); c = behind(a.shape, (x, y, w), form, col, i); over(c, col, glow * (.34 if form == 2 else .5) * (1 - a))
    al = a[..., None]; c[..., :3] = c[..., :3] * (1 - al) + np.clip(f, 0, 255) * al; c[..., 3:] = c[..., 3:] * (1 - al) + al
    # sparks in front
    rnd = random.Random(i * 7 + form); sp = np.zeros(a.shape, np.float32)
    for _ in range(26 if form == 2 else 44): px, py, r = rnd.randrange(60, 964), rnd.randrange(max(0, y - 60), 1980), rnd.uniform(2, 6 if form == 2 else 8); cv2.circle(sp, (px, py), int(r), 1.0, -1, cv2.LINE_AA)
    over(c, col, blur(sp, 9) * 1.6); over(c, np.array([255] * 3), blur(sp, 1.2) * .95)
    A = c[..., 3:]; out = np.concatenate([np.clip(np.where(A > 1e-3, c[..., :3] / np.maximum(A, 1e-3), 0), 0, 255), A * 255], -1).astype(np.uint8)
    if save:
        os.makedirs('form', exist_ok=True); Q = [cv2.IMWRITE_WEBP_QUALITY, 74]
        cv2.imwrite(f'form/full-{i}-{form}.webp', cv2.resize(out, (768, 1536), interpolation=cv2.INTER_AREA), Q)
        p = cv2.copyMakeBorder(out, 400, 400, 400, 400, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))[y + 400:y + 400 + int(w * 1.25), x + 400:x + 400 + w]
        cv2.imwrite(f'form/bust-{i}-{form}.webp', cv2.resize(p, (512, 640), interpolation=cv2.INTER_AREA), Q)
    return out
if __name__ == '__main__':
    for i in [int(x) for x in sys.argv[1:]] or [int(k) for k in BOX]:
        for form in (2, 3): make(i, form)
        print(i, end=' ', flush=True)
