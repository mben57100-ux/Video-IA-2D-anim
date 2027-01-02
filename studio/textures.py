"""Dessine les textures du décor (papier peint, lambris, zellige, tapis). usage: textures.py"""
import os, math, random
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)) + '/../assets/tex/'; random.seed(3)
def grain(im, n, a, col=(20, 12, 8)):
    d = ImageDraw.Draw(im, 'RGBA'); w, h = im.size
    for _ in range(n): x, y = random.randrange(w), random.randrange(h); L = random.randint(10, 70); d.line([(x, y), (x + random.randint(-3, 3), y + L)], fill=col + (random.randint(5, a),), width=1)
    return im
def papier():
    w, h = 1024, 1024; im = Image.new('RGB', (w, h), '#5d6148'); d = ImageDraw.Draw(im, 'RGBA')
    for k in range(4):
        x0 = k * 256; d.rectangle([x0 + 150, 0, x0 + 230, h], fill=(70, 74, 52, 150)); d.line([(x0 + 150, 0), (x0 + 150, h)], fill=(38, 38, 24, 170), width=3); d.line([(x0 + 230, 0), (x0 + 230, h)], fill=(38, 38, 24, 170), width=3)
        P = [(x0 + 70 + 26 * math.sin(2 * math.pi * y / 256), y) for y in range(-8, h + 9, 8)]; d.line(P, fill=(34, 40, 24, 210), width=5, joint='curve')
        for j in range(8):
            y = j * 128 + 30; s = 1 if j % 2 else -1; x = x0 + 70 + 26 * math.sin(2 * math.pi * y / 256)
            for a, r in ((.5, 46), (-.35, 38)):
                c = (x + s * r * .7 * math.cos(a), y - r * math.sin(a)); f = [(c[0] + s * r * .5 * math.cos(t) * math.cos(a) + r * .2 * math.sin(t) * math.sin(a), c[1] - r * .5 * math.cos(t) * math.sin(a) + r * .22 * math.sin(t)) for t in [2 * math.pi * q / 20 for q in range(20)]]
                d.polygon(f, fill=(44, 54, 30, 230), outline=(24, 28, 14, 255)); d.line([(x, y), c], fill=(28, 32, 18, 220), width=3)
            d.ellipse([x - s * 34 - 9, y + 44, x - s * 34 + 9, y + 62], fill=(122, 62, 44, 230), outline=(40, 18, 12, 255))
    grain(im, 1500, 60).save(D + 'papier.png')
def bois(nom, base, fonce, planches):
    w, h = 1024, 1024; im = Image.new('RGB', (w, h), base); d = ImageDraw.Draw(im, 'RGBA'); pw = w / planches
    for k in range(planches):
        v = random.randint(-14, 14); d.rectangle([k * pw, 0, (k + 1) * pw, h], fill=(0, 0, 0, 24 + v) if v > 0 else (255, 200, 150, -v))
        for _ in range(26):
            x = k * pw + random.uniform(8, pw - 8); A = random.uniform(1, 7); f = random.choice((1, 2)); ph = random.uniform(0, 6); d.line([(x + A * math.sin(2 * math.pi * f * y / h + ph), y) for y in range(0, h + 1, 16)], fill=fonce + (random.randint(50, 170),), width=random.choice((1, 2, 2, 3)))
        d.line([(k * pw, 0), (k * pw, h)], fill=(12, 6, 4, 255), width=7); d.line([(k * pw + 6, 0), (k * pw + 6, h)], fill=(255, 190, 130, 46), width=3)
    im.save(D + nom)
def zellige():
    n = 4; c = 256; im = Image.new('RGB', (n * c, n * c), '#cdbb93'); d = ImageDraw.Draw(im, 'RGBA'); P = ['#1f5a5c', '#7a2f22', '#b9822f', '#27453a']
    for i in range(n):
        for j in range(n):
            x, y = i * c + c / 2, j * c + c / 2
            def et(r1, r2, k=8, o=0): return [(x + (r1 if q % 2 == 0 else r2) * math.cos(math.pi * q / k + o), y + (r1 if q % 2 == 0 else r2) * math.sin(math.pi * q / k + o)) for q in range(2 * k)]
            d.polygon(et(126, 84), fill=P[(i + j) % 4], outline='#17100c'); d.polygon(et(78, 52, 8, .39), fill='#d9c79c', outline='#17100c'); d.polygon(et(46, 24), fill=P[(i + 2 * j + 1) % 4], outline='#17100c'); d.rectangle([i * c, j * c, i * c + c, j * c + c], outline='#17100c', width=5)
            for a, b in ((0, 0), (1, 0), (0, 1), (1, 1)): d.polygon([(i * c + a * c + 26 * math.cos(t), j * c + b * c + 26 * math.sin(t)) for t in (0, math.pi / 2, math.pi, 3 * math.pi / 2)], fill='#7a2f22', outline='#17100c')
    grain(im, 1400, 70).save(D + 'zellige.png')
def tapis():
    w, h = 1024, 1536; im = Image.new('RGB', (w, h), '#5e1d1a'); d = ImageDraw.Draw(im, 'RGBA')
    for k, (c, e) in enumerate((('#1d2b38', 44), ('#b08a4a', 12), ('#7c2a20', 54), ('#d2bb86', 8), ('#1f3a3a', 40), ('#b08a4a', 10))):
        o = sum(x for _, x in (('', 44), ('', 12), ('', 54), ('', 8), ('', 40), ('', 10))[:k]); d.rectangle([o, o, w - o, h - o], fill=c)
    o = 168; d.rectangle([o, o, w - o, h - o], fill='#6b211c')
    for q in range(26):
        for X, Y in ((84 - 6, 90 + q * 54), (w - 84 + 6, 90 + q * 54)): d.polygon([(X, Y - 20), (X + 20, Y), (X, Y + 20), (X - 20, Y)], fill='#d2bb86' if q % 2 else '#2c5a58', outline='#1a0e0a')
    for q in range(17):
        for Y in (78, h - 78): X = 90 + q * 53; d.polygon([(X, Y - 20), (X + 20, Y), (X, Y + 20), (X - 20, Y)], fill='#d2bb86' if q % 2 else '#2c5a58', outline='#1a0e0a')
    for cy in (h * .3, h * .7):
        for r, c in ((210, '#1d2b38'), (180, '#b08a4a'), (165, '#7c2a20'), (120, '#2c5a58'), (86, '#d2bb86'), (52, '#6b211c')): d.polygon([(w / 2 + r * (1 if k % 2 else .84) * math.cos(math.pi * k / 12), cy + r * 1.05 * (1 if k % 2 else .84) * math.sin(math.pi * k / 12)) for k in range(24)], fill=c, outline='#160b08')
    for _ in range(5200): x, y = random.randrange(w), random.randrange(h); d.line([(x, y), (x + 9, y)], fill=(0, 0, 0, random.randint(20, 80)))
    im.save(D + 'tapis.png')
def pyjama():
    n = 512; im = Image.new('RGB', (n, n), '#2f4f86'); d = ImageDraw.Draw(im, 'RGBA'); J, E = '#f0c04a', '#14203c'
    def etoile(x, y, r): d.polygon([(x + r * (1 if k % 2 == 0 else .45) * math.sin(math.pi * k / 5), y - r * (1 if k % 2 == 0 else .45) * math.cos(math.pi * k / 5)) for k in range(10)], fill=J, outline=E)
    def lune(x, y, r):
        a = [(x + r * math.cos(t), y + r * math.sin(t)) for t in [math.pi * (.30 + 1.4 * k / 24) for k in range(25)]]; b = [(x + r * .42 + r * .80 * math.cos(t), y + r * .80 * math.sin(t)) for t in [math.pi * (1.62 - 1.24 * k / 24) for k in range(25)]]; d.polygon(a + b, fill=J, outline=E)
    for x, y in ((110, 110), (366, 366)): lune(x, y, 62)
    for x, y in ((366, 110), (110, 366)): etoile(x, y, 56)
    for x, y in ((238, 20), (238, 238), (20, 238), (238, 480), (490, 238)): d.ellipse([x - 11, y - 11, x + 11, y + 11], fill='#dfe6f2')
    grain(im, 500, 50, (8, 12, 30)).save(D + 'pyjama.png')
def plaid():
    n = 512; im = Image.new('RGB', (n, n), '#8c2f24'); d = ImageDraw.Draw(im, 'RGBA')
    for a, b, c in ((40, 150, (30, 56, 58, 150)), (190, 210, (226, 190, 110, 190)), (290, 400, (30, 56, 58, 150)), (440, 452, (226, 190, 110, 190))): d.rectangle([a, 0, b, n], fill=c); d.rectangle([0, a, n, b], fill=c)
    for _ in range(3500): x, y = random.randrange(n), random.randrange(n); d.line([(x, y), (x + 5, y + 5)], fill=(0, 0, 0, random.randint(15, 60)))
    im.save(D + 'plaid.png')
def brocart():
    n = 512; im = Image.new('RGB', (n, n), '#3a5a4c'); d = ImageDraw.Draw(im, 'RGBA')
    for cx in (0, 256, 512):
        for cy in (0, 256, 512):
            for X, Y in ((cx, cy), (cx + 128, cy + 128)):
                for r, c in ((92, '#c09a4c'), (80, '#2b463b'), (54, '#c09a4c'), (42, '#7a2f28'), (18, '#d9c088')): d.polygon([(X + r * (1 if k % 2 else .68) * math.cos(math.pi * k / 8), Y + r * (1 if k % 2 else .68) * math.sin(math.pi * k / 8)) for k in range(16)], fill=c)
    grain(im, 700, 70).save(D + 'brocart.png')
if __name__ == '__main__': papier(); bois('lambris.png', '#54301c', (28, 14, 8), 6); bois('plancher.png', '#4a2e20', (22, 12, 8), 7); zellige(); tapis(); plaid(); brocart(); pyjama()
