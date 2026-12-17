"""Genera sticker fustellati e texture del quaderno in public/notebook/.
uso: python3 scripts/notebook/bake.py <cartella-ritagli> <cartella-sorgenti>
I ritagli arrivano da cutout.swift."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance, ImageChops
from scipy import ndimage as nd
CUT, SRC = sys.argv[1], sys.argv[2]
SVG = sys.argv[3] if len(sys.argv) > 3 else None   # PNG rasterizzati degli SVG
SHOTS = sys.argv[4] if len(sys.argv) > 4 else None  # schermate mobile dei siti (mobile-shots.py)
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'public')
OUT = os.path.join(ROOT, 'notebook'); os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def save(im, name, q=82):
    im.save(os.path.join(OUT, name + '.webp'), quality=q, method=6)

def diecut(im, name, h=460, border=11, boost=1.0, q=80):
    im = im.convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    im = im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)
    if boost != 1:
        a = im.getchannel('A'); rgb = ImageEnhance.Brightness(im.convert('RGB')).enhance(boost); rgb.putalpha(a); im = rgb
    p = border + 4
    c = Image.new('RGBA', (im.width + 2 * p, im.height + 2 * p)); c.paste(im, (p, p))
    a = np.asarray(c.getchannel('A')) > 110
    # bordo tondo tramite distanza + chiusura dei buchi: come una vera fustella
    d = nd.distance_transform_edt(~a)
    ring = nd.binary_fill_holes(d < border)
    ring = nd.gaussian_filter(ring.astype(float), 2.2)
    ring = np.clip((ring - .5) * 3 + .5, 0, 1)
    base = Image.new('RGBA', c.size, (252, 251, 247, 255)); base.putalpha(Image.fromarray((ring * 255).astype('uint8')))
    base.alpha_composite(c); save(base, name, q)

def cut(n): return Image.open(f'{CUT}/{n}.png')
diecut(cut('danilo-profile'), 's-danilo', 482, 10, 1.12)
diecut(cut('danilo-websummit'), 's-walk', 520, 9, 1.15)
diecut(cut('budokan-hero'), 's-karate', 440, 10, 1.05)
diecut(cut('fist'), 's-fist', 460, 10, 1.45)
diecut(cut('palm'), 's-palm', 460, 9, 1.2)
diecut(cut('trop'), 's-tropical', 340, 10)
diecut(cut('phone'), 's-phone', 480, 10)
diecut(Image.open(f'{ROOT}/danilo-avatar.png'), 's-avatar', 440, 11)
lg = Image.open(f'{ROOT}/budokan-logo.png').convert('RGBA'); diecut(lg.crop((0, 0, 104, lg.height)), 's-shield', 260, 9)

def mascot(f, name):
    im = Image.open(f'{SRC}/{f}.png').convert('RGB'); a = np.asarray(im).astype(int)
    m = (a.min(2) < 215); ys, xs = np.where(m); b = (xs.min() - 4, ys.min() - 4, xs.max() + 4, ys.max() + 4)
    im = im.crop(b); a = np.asarray(im).astype(int); m = nd.binary_fill_holes(a.min(2) < 225)
    r = im.convert('RGBA'); r.putalpha(Image.fromarray((nd.gaussian_filter(m.astype(float), .8) * 255).astype('uint8'))); diecut(r, name, 300, 12)
mascot('masc1', 's-shades'); mascot('masc2', 's-smile')

# loghi e sticker vettoriali (SVG → PNG → fustellati)
if SVG:
    L = Image.open(f'{SVG}/cbe.png').convert('RGBA'); D = 760; disc = Image.new('RGBA', (D, D), (0, 0, 0, 0)); ImageDraw.Draw(disc).ellipse([0, 0, D - 1, D - 1], fill=(20, 22, 30, 255))
    L.thumbnail((int(D * .86), int(D * .86)), Image.LANCZOS); disc.alpha_composite(L, ((D - L.width) // 2, (D - L.height) // 2)); disc.save(f'{SVG}/cbe.png')
    for n, h, b in [('cbe', 400, 12), ('mopass', 400, 12), ('v-night', 420, 3), ('v-knows', 360, 3), ('v-ticket', 330, 3), ('v-go-out', 250, 3), ('v-friend', 300, 3), ('v-friends', 400, 3)]:
        diecut(Image.open(f'{SVG}/{n}.png'), 's-' + n, h, b)
# anteprime mobile dei siti: cornice telefono disegnata a runtime
if SHOTS:
    for n in ['vibesout', 'mopass', 'tropicalontour', 'dottordifonza', 'budokan']:
        im = Image.open(f'{SHOTS}/{n}.png').convert('RGB'); im = im.resize((520, round(520 * im.height / im.width)), Image.LANCZOS)
        save(im, 'ph-' + n, 74)

# copertina del video mascotte: primo piano su lime
m = Image.open(f'{OUT}/s-shades.webp').convert('RGBA'); m = m.resize((520, round(520 * m.height / m.width)), Image.LANCZOS)
bg = Image.new('RGB', (960, 540), (19, 23, 12)); dr = ImageDraw.Draw(bg)
for i in range(24):
    if i % 2: dr.pieslice([480 - 900, 290 - 900, 480 + 900, 290 + 900], i * 15, i * 15 + 15, fill=(34, 42, 20))
bg.paste(m, (220, 270 - m.height // 2), m); save(bg, 'poster-mascotte')

c_ = Image.open(f'{ROOT}/restyle/campobasso-day.jpg').convert('RGB'); c_.thumbnail((760, 760), Image.LANCZOS); save(c_, 'p-campobasso', 78)

# badge: raddrizzato, QR oscurato
b = cut('badge').rotate(180, expand=True); A = np.asarray(b)
W, H = b.size; q = (int(W * .42), int(H * .38), int(W * .66), int(H * .64))
px = b.crop(q).resize((5, 5), Image.BILINEAR).resize((q[2] - q[0], q[3] - q[1]), Image.BILINEAR); b.paste(px, q)
b = ImageEnhance.Brightness(b.convert('RGB')).enhance(1.7); b.putalpha(cut('badge').rotate(180, expand=True).getchannel('A'))
b.thumbnail((480, 480)); save(b, 's-badge')

# ---------- materiali ----------
def noise(h, w, s, wrap=True):
    n = nd.gaussian_filter(rng.standard_normal((h, w)), s, mode='wrap'); return (n - n.mean()) / n.std()
def gray(a, name, q=78): save(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).convert('RGB'), name, q)
N = 512
fib = Image.new('L', (N * 3, N * 3), 0); d = ImageDraw.Draw(fib)
for _ in range(900):
    x, y = rng.uniform(0, N * 3, 2); t = rng.uniform(0, 6.28); l = rng.uniform(12, 50)
    d.line([x, y, x + l * np.cos(t), y + l * np.sin(t)], fill=int(rng.uniform(30, 110)), width=1)
fib = np.asarray(fib.crop((N, N, 2 * N, 2 * N)).filter(ImageFilter.GaussianBlur(.7))).astype(float)
gray(246 + noise(N, N, .7) * 2.3 + noise(N, N, 3) * 1.4 + noise(N, N, 40) * 2.2 - fib * .10, 't-paper')

def crumple(w, h, k, amp):
    z = np.zeros((h, w)); yy, xx = np.mgrid[0:h, 0:w]
    for _ in range(k):  # pieghe: somma di semipiani con spigolo vivo
        t = rng.uniform(0, 6.28); px_, py_ = rng.uniform(0, w), rng.uniform(0, h)
        dist = (xx - px_) * np.cos(t) + (yy - py_) * np.sin(t)
        z += np.abs(dist) * rng.uniform(-1, 1) * np.exp(-((-(xx - px_) * np.sin(t) + (yy - py_) * np.cos(t)) / (w * .35)) ** 2)
    gx, gy = np.gradient(nd.gaussian_filter(z, 1.1)); s = (gx + gy); s -= nd.gaussian_filter(s, 60); return s / s.std() * amp
gray(238 + crumple(N, N, 46, 9) + noise(N, N, .8) * 2, 't-crumple')

g = nd.gaussian_filter1d(rng.standard_normal((N, N * 2)), 60, axis=1, mode='wrap'); g /= g.std()
g2 = nd.gaussian_filter1d(rng.standard_normal((N, N * 2)), 9, axis=1, mode='wrap'); g2 /= g2.std()
g3 = nd.gaussian_filter1d(noise(N, N * 2, .01), 220, axis=1, mode='wrap'); g3 /= g3.std()
gray((118 + g * 8 + g2 * 3.5 + g3 * 7 + noise(N, N * 2, 70) * 4)[:, :N * 2], 't-brushed', 84)

def torn(w, h, amp):
    e1 = nd.gaussian_filter1d(rng.standard_normal(h), 1.5) * amp + nd.gaussian_filter1d(rng.standard_normal(h), 9) * amp * 3
    e2 = nd.gaussian_filter1d(rng.standard_normal(h), 1.5) * amp + nd.gaussian_filter1d(rng.standard_normal(h), 9) * amp * 3
    xx = np.arange(w)[None, :]; return np.clip(np.minimum(xx - 12 - e1[:, None], w - 12 - xx - e2[:, None]), 0, 1)
def tape(name, w, h, k):
    s = crumple(w, h, k, 17); yy, xx = np.mgrid[0:h, 0:w]
    weave = ((xx % 5 == 0) | (yy % 5 == 0)) * -5.
    v = 176 + s + weave + noise(h, w, 18) * 9 + noise(h, w, .6) * 4
    v[:3] += 25; v[-3:] -= 30
    rgb = np.stack([v, v + 1, v + 5], 2)
    im = np.dstack([np.clip(rgb, 0, 255), torn(w, h, 6) * 255]).astype('uint8'); save(Image.fromarray(im, 'RGBA'), name, 80)
tape('m-duct1', 420, 130, 30); tape('m-duct2', 300, 120, 24)

w, h = 420, 170; im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).rounded_rectangle([6, 6, w - 6, h - 6], 78, fill=255)
al = np.asarray(im).astype(float); n = noise(h, w, 1.1); wear = nd.gaussian_filter((np.abs(noise(h, w, 22)) > 1.25).astype(float), 8)
v = 17 + np.abs(noise(h, w, 2)) * 4; sp = (n > 2.35 - wear * 1.4); v = np.where(sp, 225, v)
scr = Image.new('L', (w, h), 0); dd = ImageDraw.Draw(scr)
for _ in range(26):
    x, y = rng.uniform(0, w), rng.uniform(0, h); t = rng.normal(1.9, .35); l = rng.uniform(20, 170); dd.line([x, y, x + l * np.cos(t), y + l * np.sin(t)], fill=int(rng.uniform(90, 255)), width=1)
v = np.maximum(v, np.asarray(scr)); save(Image.fromarray(np.dstack([v, v, v, al]).clip(0, 255).astype('uint8'), 'RGBA'), 'm-vinyl', 80)

tot = 0
for f in sorted(os.listdir(OUT)):
    k = os.path.getsize(f'{OUT}/{f}') / 1024; tot += k; print(f'{k:6.1f} KB {f} {Image.open(f"{OUT}/{f}").size}')
print(f'TOT {tot:.0f} KB')
