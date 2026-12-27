"""Miniature : Q=mini=2 node engine3d/render3d.js histoires/zeyro-06-aicha-kandicha preview 22, Q=mini=3 … preview 23, puis ce script (réchauffe la peau de Zeyro, éclaire Aïcha)."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
D = Path(__file__).parent; im = Image.open(D / 'build/preview/t022.00.png').convert('RGB'); a = np.asarray(im).astype(float) / 255; hh, ww = a.shape[:2]
y, x = np.mgrid[0:hh, 0:ww] * (1080 / ww); R, G, B = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a.max(2), a.min(2)
ell = lambda cx, cy, rx, ry: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1
sil = np.asarray(Image.open(D / 'build/preview/t023.00.png').convert('L')); zone = sil > 200
clair = Image.fromarray(((zone & (mx > .62) & (R >= G - .01) & (G >= B - .02)) * 255).astype('uint8')).copy()
for px, py in ((560, 1130), (640, 920), (395, 1100), (852, 1100)):             # joue, front, oreilles : tout ce qui y est relié est de la peau (le texte, cerné de noir, ne l'est pas)
    q = (int(px * ww / 1080), int(py * hh / 1920))
    if clair.getpixel(q) == 255: ImageDraw.floodfill(clair, q, 128)
peau = (np.asarray(clair) == 128) | ((sil > 90) & (y > 1675) & (mx > .16))
yeux = (ell(552, 1058, 56, 27) & (y > 1047)) | (ell(746, 1048, 54, 27) & (y > 1036))       # le blanc et le bleu des yeux restent intacts
m = Image.fromarray(((peau & ~yeux) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1)); m = np.asarray(m)[..., None] / 255
t = np.power(a, 1.18) * np.array([1.0, .80, .64]); a = a * (1 - m) + t * m
g = np.exp(-(((x - 535) / 230) ** 2 + ((y - 430) / 230) ** 2) ** 2)[..., None]; a = a * (1 - g) + np.power(a, .8) * 1.06 * g
Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(D / 'miniature.png')
