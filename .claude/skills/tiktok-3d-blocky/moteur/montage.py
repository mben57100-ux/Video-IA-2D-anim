"""Images 3D -> MP4 1080x1920 : sous-titres mot actif jaune, incrustations, bruitages."""
import glob, math, os, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 1080, 1920; SR = 44100
ICI = os.path.dirname(os.path.abspath(__file__)); _f = {}; _t = {}
def police(t, nom="LilitaOne-Regular.ttf"):
    return _f.setdefault((t, nom), ImageFont.truetype(os.path.join(ICI, "..", "polices", nom), t))
def ressort(u): return 1 if u >= 1 else 1 + 2 ** (-9 * u) * math.sin((u * 6 - .75) * 2.1) if u > 0 else 0.55

def image_texte(s, taille, col, contour=12, bord=(12, 10, 10)):
    k = (s, taille, col, contour)
    if k not in _t:
        f = police(taille); a, b, c, d = f.getbbox(s, stroke_width=contour); asc = f.getmetrics()[0]
        im = Image.new("RGBA", (c - a + 16, int(taille * 1.35) + 2 * contour + 14), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        o = (8 - a, contour + 2)
        dr.text((o[0], o[1] + 6), s, font=f, fill=bord, stroke_width=contour, stroke_fill=bord)     # épaisseur en bas
        dr.text(o, s, font=f, fill=col, stroke_width=contour, stroke_fill=bord); _t[k] = im
    return _t[k]

def colle(base, im, cx, cy, z=1., rot=0, alpha=1.):
    if z != 1: im = im.resize((max(1, int(im.width * z)), max(1, int(im.height * z))), Image.BICUBIC)
    if rot: im = im.rotate(rot, Image.BICUBIC, expand=True)
    if alpha < 1: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    base.alpha_composite(im, (0, 0)) if False else base.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2)), im)

def groupes(ms, n=3, car=17):
    G = []
    for m in ms:
        if G and len(G[-1]) < n and len(" ".join(x["m"] for x in G[-1]) + m["m"]) < car and G[-1][-1]["m"][-1] not in ".!?,:…" and G[-1][-1]["qui"] == m["qui"]: G[-1].append(m)
        else: G.append([m])
    return G

def sous_titres(im, G, t, y):
    g = None
    for q in G:
        if q[0]["a"] <= t: g = q
    if not g: return
    act = max([i for i, m in enumerate(g) if m["a"] <= t] or [0])
    ims = [image_texte(m["m"], 80 if i != act else 88, "#ffe21a" if i == act else "#ffffff") for i, m in enumerate(g)]
    esp = 2; L = sum(i.width for i in ims) + esp * (len(ims) - 1)
    z = min(1, 940 / L) * (.72 + .28 * min(1, (t - g[0]["a"]) / .09)); x = W / 2 - L * z / 2
    for i in ims: colle(im, i, x + i.width * z / 2, y, z); x += (i.width + esp) * z

def incrustation(im, o, t):
    """types : titre, etiquette, tampon, jour, chrono, nom"""
    u = t - o["a"]
    if u < 0 or t >= o.get("b", 1e9): return
    k, s = o["type"], o.get("texte", ""); z = ressort(u / .35)
    if k == "titre": colle(im, image_texte(s, o.get("taille", 130), o.get("couleur", "#ffd21a"), 16), W / 2, o.get("y", 420), z * min(1, 980 / image_texte(s, o.get("taille", 130), o.get("couleur", "#ffd21a"), 16).width), o.get("rot", 3))
    elif k in ("etiquette", "chrono", "nom", "tampon", "jour"):
        if k == "chrono": s = "%02d:%05.2f" % divmod(max(0, o.get("de", 0) + u * o.get("vitesse", 1)), 60)
        t_ = dict(etiquette=46, chrono=74, nom=58, tampon=120, jour=110)[k]; f = police(t_); a, b, c, d = f.getbbox(s); w, h = c - a + 56, t_ + 44
        if k == "jour": w = max(w, 230); h = 250
        sous = o.get("sous") if k == "nom" else None
        c1 = Image.new("RGBA", (w + 12, h + 12), (0, 0, 0, 0)); dr = ImageDraw.Draw(c1); R = (6, 6, w + 5, h + 5)
        if k == "jour":
            dr.rounded_rectangle(R, 26, fill="#ffffff"); dr.rounded_rectangle((6, 6, w + 5, 86), 26, fill="#e0363c"); dr.rectangle((6, 60, w + 5, 86), fill="#e0363c")
            dr.text((w / 2 + 6, 46), "JOUR", font=police(48), fill="#fff", anchor="mm"); dr.text((w / 2 + 6, 168), s, font=f, fill="#15151a", anchor="mm")
        elif k == "tampon":
            dr.rounded_rectangle(R, 14, outline="#ef2d2d", width=11); dr.text((w / 2 + 6, h / 2 + 6), s, font=f, fill="#ef2d2d", anchor="mm")
        else:
            col = dict(etiquette=("#17171c", "#ffd21a"), chrono=("#17171c", o.get("couleur", "#ffffff")), nom=("#ffd21a", "#17171c"))[k]
            dr.rounded_rectangle(R, 18, fill=col[0], outline=col[1] if k == "chrono" else None, width=5); dr.text((w / 2 + 6, h / 2 + 6), s, font=f, fill=col[1], anchor="mm")
        if sous:                             # métier sous le nom
            g = police(40); ws = int(g.getlength(sous)) + 40; c2 = Image.new("RGBA", (max(c1.width, ws + 12), c1.height + 66), (0, 0, 0, 0)); c2.paste(c1, (0, 0)); dr = ImageDraw.Draw(c2)
            dr.rounded_rectangle((6, c1.height - 2, 6 + ws, c1.height + 58), 14, fill="#17171c"); dr.text((6 + ws / 2, c1.height + 28), sous, font=g, fill="#fff", anchor="mm"); c1 = c2; w = c1.width - 12
        P = dict(etiquette=(60 + w / 2, 290), chrono=(W / 2, 330), nom=(70 + w / 2, 1420), tampon=(W / 2, 560), jour=(230, 360))[k]
        colle(im, c1, *o.get("pos", P), (z if k != "tampon" else 1 + 1.2 * max(0, 1 - u / .12)), dict(tampon=9, jour=3).get(k, 0))
    elif k == "flash": im.paste(Image.blend(im, Image.new("RGB", im.size, "white"), max(0, .8 * (1 - u / .22))))

# ---- bruitages synthétiques
def bruit(nom):
    R = np.random.default_rng(1); n = lambda d: np.arange(int(SR * d)) / SR
    if nom == "pop": t = n(.12); return .5 * np.sin(2 * np.pi * (380 * t + 2600 * t * t)) * np.exp(-t * 32)
    if nom == "whoosh":
        t = n(.42); x = R.normal(size=len(t)); y = np.zeros_like(x); a = .02 + .25 * np.sin(np.pi * t / .42) ** 2; s = 0.
        for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
        return .45 * y * np.sin(np.pi * t / .42) ** 2
    if nom == "boum": t = n(.8); return .9 * np.sin(2 * np.pi * (45 * t + 9 * (1 - np.exp(-t * 14)))) * np.exp(-t * 5) + .22 * R.normal(size=len(t)) * np.exp(-t * 16)
    if nom == "ding": t = n(.9); return .28 * sum(np.sin(2 * np.pi * f * t) / (i + 1) for i, f in enumerate((1320, 2640, 3960))) * np.exp(-t * 5)
    if nom == "tampon": t = n(.25); return .8 * np.sin(2 * np.pi * 85 * t) * np.exp(-t * 20) + .3 * R.normal(size=len(t)) * np.exp(-t * 60)
    if nom == "criquets": t = n(1.4); return .07 * np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > 0) * (np.sin(2 * np.pi * 2.2 * t) > 0)
    raise ValueError(nom)

def monte(H_, projet, plans, sortie):
    y = np.load(f"{projet}/voix.npy").astype(np.float64); fps = H_.FPS
    for p, d in zip(plans, H_.PLANS):
        for t, nom in d.get("sons", lambda p: [])(p):
            x = bruit(nom); i = int((p["debut"] + t) * SR); n = min(len(x), len(y) - i)
            if n > 0: y[i:i + n] += x[:n]
    y = np.tanh(y * 1.1); wf = wave.open(f"{projet}/son.wav", "wb"); wf.setparams((1, 2, SR, 0, "NONE", "")); wf.writeframes((y * 32000).astype("<i2").tobytes()); wf.close()
    yy, xx = np.mgrid[0:H, 0:W]; v = ((xx / W - .5) ** 2 * 1.1 + (yy / H - .5) ** 2 * 1.0); vig = Image.fromarray((255 * np.clip((v - .16) * .95, 0, .4)).astype("uint8"))
    noir = Image.new("RGB", (W, H), "black")
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-i", f"{projet}/son.wav",
        "-af", ("loudnorm=I=-14:TP=-1.5:LRA=9," if np.abs(y).max() > .01 else "") + "aresample=44100", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", sortie], stdin=subprocess.PIPE)
    for p, d in zip(plans, H_.PLANS):
        G = groupes(p["mots"]); inc = d.get("incrustations", lambda p: [])(p)
        for i in range(round(p["duree"] * fps)):
            f = f"{projet}/images/{p['nom']}/{i:04d}.png"
            im = Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS); t = i / fps
            lum = im.resize((W // 6, H // 6)).point(lambda v: max(0, v - 205) * 3).filter(ImageFilter.GaussianBlur(9)).resize((W, H))   # halo
            im = Image.fromarray(np.minimum(255, np.asarray(im).astype("uint16") + np.asarray(lum) // 5).astype("uint8")); im.paste(noir, (0, 0), vig)
            for o in inc: incrustation(im, o, t)
            sous_titres(im, G, t + .03, d.get("y_st", getattr(H_, "Y_SOUS_TITRES", 1235))); ff.stdin.write(im.tobytes())
    ff.stdin.close(); ff.wait()
    if ff.returncode: raise SystemExit("ffmpeg a échoué")
