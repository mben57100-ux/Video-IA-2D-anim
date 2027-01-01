"""Habillage et montage. Usage : python montage_judas.py images mix.wav police.ttf sortie.mp4 duree [apercu.png t]"""
import math, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
src, mix, fp, dst, DUR = *sys.argv[1:5], float(sys.argv[5])
FPS, LAST = 12, 101; W, H = 1080, 1920; rng = np.random.default_rng(1)
y, x = np.mgrid[0:H, 0:W]; d = np.hypot((x - 540) / 640, (y - 900) / 1010)
v = np.clip((1.14 - d) / .32, 0, 1); V = (v * v * (3 - 2 * v))[..., None].astype(np.float32)
GR = [rng.normal(0, 4, (H, W, 1)).astype(np.float32) for _ in range(4)]
FT = {}; F = lambda s: FT.setdefault(s, ImageFont.truetype(fp, s))
WHITE, RED, CYAN = (255, 255, 255), (255, 84, 72), (90, 220, 255)
SUB = [(.12, 1.1, "TOC TOC TOC", WHITE, 1), (1.25, 2.5, "OUVRE-MOI, MON CHÉRI.", RED, 0), (2.5, 4.0, "C'EST MAMAN.", RED, 0),
       (4.15, 5.0, "N'OUVRE PAS !", CYAN, 0), (5.0, 6.5, "JE SUIS ENCORE AU TRAVAIL !", CYAN, 0)]
def frame(f):
    t = f / FPS; k = f
    if k > LAST: q = (k - 90) % 22; k = 90 + (q if q <= 11 else 22 - q)
    a = np.asarray(Image.open(f"{src}/{k:04d}.png").convert("RGB").resize((W, H), Image.LANCZOS)).astype(np.float32)
    im = Image.fromarray(np.clip(a * V + GR[f % 4], 0, 255).astype(np.uint8)); D = ImageDraw.Draw(im)
    def txt(s, cx, cy, size, c, st=8): D.text((cx, cy), s, font=F(size), fill=c, anchor="mm", stroke_width=st, stroke_fill="black")
    for a0, a1, s, c, shake in SUB:
        if a0 <= t < a1:
            size = 84
            while F(size).getlength(s) > 860: size -= 2
            pop = 1 + .14 * max(0, 1 - (t - a0) * 8); txt(s, 540, 1390, int(size * pop), c)
    if t < 4.0: txt("02:47", 540, 250, 64, WHITE)
    elif t < 6.5: txt("MAMAN  -  APPEL EN COURS", 540, 250, 46, CYAN)
    if t >= 7.5:
        s = 1 + .03 * math.sin((t - 7.5) * 7); txt("QUI DIT LA VÉRITÉ ?", 540, 1190, 62, WHITE)
        for cx, n, l1, l2, c in ((310, "1", "OUVRE", "LA PORTE", WHITE), (770, "2", "ÉTEINS", "LA LUMIÈRE", CYAN)):
            if n == "2" and t < 7.75: continue
            w, h = 205 * s, 105 * s
            D.rounded_rectangle((cx - w, 1400 - h, cx + w, 1400 + h), 28, fill=(8, 8, 12), outline=c, width=6)
            D.ellipse((cx - 40, 1295 - 40, cx + 40, 1295 + 40), fill=c); D.text((cx, 1295), n, font=F(46), fill="black", anchor="mm")
            D.text((cx, 1382), l1, font=F(48), fill=c, anchor="mm"); D.text((cx, 1446), l2, font=F(48), fill=c, anchor="mm")
        if t >= 8: txt("COMMENTE 1 OU 2", 540, 1560, 46, WHITE, 7)
    return im
if len(sys.argv) > 6: frame(int(float(sys.argv[7]) * FPS)).save(sys.argv[6]); sys.exit()
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", mix,
    "-r", "24", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "44100", "-c:a", "aac", "-b:a", "192k",
    "-t", str(DUR), "-movflags", "+faststart", dst], stdin=subprocess.PIPE)
for f in range(int(DUR * FPS)): ff.stdin.write(frame(f).tobytes())
ff.stdin.close(); sys.exit(ff.wait())
