"""Images 3D -> MP4 1080x1920 : sous-titres mot actif jaune, incrustations, bruitages."""
import glob, math, os, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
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
        dr.text((o[0], o[1] + 4), s, font=f, fill=bord, stroke_width=contour, stroke_fill=bord)     # épaisseur en bas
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
    """Mot actif jaune vif et plus gros, petit rebond à l'arrivée du groupe et à chaque mot."""
    g = None
    for q in G:
        if q[0]["a"] <= t: g = q
    if not g or t > G[-1][-1]["b"] + .9: return
    act = max([i for i, m in enumerate(g) if m["a"] <= t] or [0]); u = t - g[0]["a"]; v = t - g[act]["a"]
    ims = [image_texte(m["m"], 106, "#ffee00" if i == act else "#ffffff", 13) for i, m in enumerate(g)]
    k = [1.1 + .09 * math.sin(math.pi * min(1, v / .16)) if i == act else 1. for i in range(len(g))]
    esp = 18; L = sum(i.width * 1.0 for i in ims) + esp * (len(ims) - 1); z = min(1, 930 / (L + ims[act].width * .1))
    z *= .55 + .52 * u / .07 if u < .07 else 1.07 - .07 * min(1, (u - .07) / .08)
    x = W / 2 - L * z / 2; P = []
    for i in ims: P.append(x + i.width * z / 2); x += (i.width + esp) * z
    for j in sorted(range(len(g)), key=lambda j: j == act): colle(im, ims[j], P[j], y, z * k[j])

def sous_titres_simples(im, ms, t, y, taille=92):
    """Un seul mot à la fois, blanc, sans contour ni ponctuation, ombre douce."""
    m = next((q for q in reversed(ms) if q["a"] <= t), None)
    if not m or t > m["b"] + .9: return
    s = m["m"].strip(" ?!,.…:;«»\u00a0"); k = ("simple", s, taille)
    if not s: return
    if k not in _t:
        f = police(taille, "Poppins-Bold.ttf"); L = int(f.getlength(s)) + 80; o = Image.new("L", (L, taille * 2), 0)
        ImageDraw.Draw(o).text((L / 2, taille + 4), s, font=f, fill=255, anchor="mm", stroke_width=3)
        o = o.filter(ImageFilter.GaussianBlur(7)).point(lambda v: min(235, int(v * 1.5)))
        c = Image.new("RGBA", o.size, (0, 0, 0, 0)); c.putalpha(o)
        h = Image.new("RGBA", o.size, (255, 255, 255, 0)); ImageDraw.Draw(h).text((L / 2, taille), s, font=f, fill="#fff", anchor="mm"); _t[k] = Image.alpha_composite(c, h)
    i = _t[k]; colle(im, i, W / 2, y, min(1, 980 / i.width))

def incrustation(im, o, t):
    """types : titre, etiquette, tampon, jour, chrono, nom"""
    u = t - o["a"]
    if u < 0 or t >= o.get("b", 1e9): return
    k, s = o["type"], o.get("texte", ""); z = ressort(u / .35)
    if k == "titre": colle(im, image_texte(s, o.get("taille", 130), o.get("couleur", "#ffd21a"), 16), W / 2, o.get("y", 420), z * min(1, 980 / image_texte(s, o.get("taille", 130), o.get("couleur", "#ffd21a"), 16).width), o.get("rot", 3))
    elif k in ("etiquette", "chrono", "nom", "tampon", "jour"):
        if k == "chrono": s = "%02d:%05.2f" % divmod(max(0, o.get("de", 0) + u * o.get("vitesse", 1)), 60)
        t_ = dict(etiquette=72, chrono=74, nom=58, tampon=120, jour=110)[k]; f = police(t_); a, b, c, d = f.getbbox(s); w, h = c - a + 56, t_ + 44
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
    if nom == "plongee":                     # descente de caméra : souffle qui tombe puis impact doux
        t = n(1.5); x = np.fft.irfft(np.fft.rfft(R.normal(size=len(t))) * (np.fft.rfftfreq(len(t), 1 / SR) < 2600), len(t)); e = np.sin(np.pi * np.minimum(1, t / 1.5)) ** 1.5
        return .2 * x * e + .07 * np.sin(2 * np.pi * (520 * t - 150 * t * t)) * e
    if nom == "boum": t = n(.8); return .9 * np.sin(2 * np.pi * (45 * t + 9 * (1 - np.exp(-t * 14)))) * np.exp(-t * 5) + .22 * R.normal(size=len(t)) * np.exp(-t * 16)
    if nom == "ding": t = n(.9); return .28 * sum(np.sin(2 * np.pi * f * t) / (i + 1) for i, f in enumerate((1320, 2640, 3960))) * np.exp(-t * 5)
    if nom == "tampon": t = n(.25); return .8 * np.sin(2 * np.pi * 85 * t) * np.exp(-t * 20) + .3 * R.normal(size=len(t)) * np.exp(-t * 60)
    if nom == "criquets": t = n(1.4); return .07 * np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > 0) * (np.sin(2 * np.pi * 2.2 * t) > 0)
    if nom == "sonnerie":                    # vieux téléphone : deux timbres battus
        t = n(1.1); return .13 * (np.sin(2 * np.pi * 1180 * t) + .7 * np.sin(2 * np.pi * 1490 * t) + .3 * np.sin(2 * np.pi * 2960 * t)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 22 * t))) * np.minimum(1, (1.1 - t) * 6)
    if nom == "vibreur": t = n(.35); return .3 * np.sin(2 * np.pi * 145 * t) * (.6 + .4 * np.sin(2 * np.pi * 31 * t)) * np.sin(np.pi * t / .35) ** .5
    if nom == "toc":
        y = np.zeros(int(SR * .5))
        for a in (0, .15, .3): t = n(.12); i = int(a * SR); y[i:i + len(t)] += .75 * np.sin(2 * np.pi * (190 * t - 300 * t * t)) * np.exp(-t * 45) + .2 * R.normal(size=len(t)) * np.exp(-t * 160)
        return y
    if nom == "marteau":
        y = np.zeros(int(SR * .6))
        for a in (0, .24): t = n(.3); i = int(a * SR); y[i:i + len(t)] += .85 * np.sin(2 * np.pi * 260 * t) * np.exp(-t * 32) + .3 * R.normal(size=len(t)) * np.exp(-t * 110)
        return y
    if nom == "coeur":
        y = np.zeros(int(SR * 3.4))
        for k in range(5):
            for d, g in ((0, 1), (.19, .7)): t = n(.22); i = int((k * .64 + d) * SR); y[i:i + len(t)] += .75 * g * np.sin(2 * np.pi * (62 * t - 40 * t * t)) * np.exp(-t * 17)
        return y
    if nom == "sirene": t = n(1.3); f = np.where((t * 1.7) % 1 < .5, 435., 580.); return .12 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t * 10) * np.minimum(1, (1.3 - t) * 3)
    if nom == "grille": t = n(.9); return .5 * sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((210, 9), (547, 6), (1213, 8), (2390, 12))) * .5 + .35 * R.normal(size=len(t)) * np.exp(-t * 45)
    raise ValueError(nom)

def fond_musical(style, duree):
    """Petite musique originale (marimba, contrebasse, shaker) : malice, mystere ou triomphe."""
    bpm, acc, mel = dict(
        malice=(118, [(48, (64, 67, 72)), (53, (65, 69, 72)), (55, (62, 67, 71)), (48, (64, 67, 72))], [76, 0, 79, 76, 0, 74, 72, 0, 77, 0, 81, 77, 0, 76, 74, 0, 79, 0, 77, 74, 0, 71, 74, 0, 76, 72, 0, 67, 72, 0, 0, 0]),
        mystere=(96, [(45, (57, 60, 64)), (45, (57, 60, 64)), (41, (57, 60, 65)), (40, (56, 59, 64))], [69, 0, 0, 72, 0, 71, 0, 0, 69, 0, 0, 76, 0, 75, 0, 0, 77, 0, 0, 76, 0, 72, 0, 0, 71, 0, 68, 0, 64, 0, 0, 0]),
        triomphe=(126, [(48, (64, 67, 72)), (55, (62, 67, 71)), (57, (64, 69, 72)), (53, (65, 69, 72))], [72, 0, 76, 79, 0, 84, 0, 79, 74, 0, 79, 83, 0, 86, 0, 83, 76, 0, 81, 84, 0, 88, 0, 84, 81, 0, 84, 81, 79, 0, 77, 0]))[style]
    c = 30 / bpm; n = int((duree + 1) * SR); y = np.zeros(n); R = np.random.default_rng(2)
    def note(t, m, a, d, h):
        i = int(t * SR); k = min(n - i, int(d * 4 * SR))
        if k > 0: q = np.arange(k) / SR; f = 440 * 2 ** ((m - 69) / 12); y[i:i + k] += a * sum(p * np.sin(2 * np.pi * f * r * q) * np.exp(-q / d * w) for r, p, w in h) * np.minimum(1, q / .003)
    mar = ((1, 1, 1), (4, .35, 3), (9.2, .08, 8)); bas = ((1, 1, 1), (2, .45, 1.6), (3, .15, 3))
    for i in range(int(duree / c) + 1):
        t = i * c; b, ac = acc[i // 8 % 4]
        if i % 4 == 0: note(t, b - (0 if i % 8 == 0 else 5), .9, .28, bas)
        if i % 4 == 2:
            for m in ac: note(t, m, .2, .12, mar)
        if mel[i % 32]: note(t, mel[i % 32], .5, .2, mar)
        j = int(t * SR); k = min(n - j, 1800)
        if k > 0: y[j:j + k] += (.09 if i % 2 else .04) * np.diff(R.normal(size=k + 1)) * np.exp(-np.arange(k) / 420)
    y = y[:int(duree * SR)]; m = min(len(y) // 3, int(.12 * SR)); y[-m:] *= np.linspace(1, 0, m); return y / np.sqrt((y ** 2).mean())

def _image(n):
    H_, vig, T = _ctx; f, t, ms, inc, d = T[n]
    im = Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS)
    if getattr(H_, "FIN", False): im = im.filter(ImageFilter.UnsharpMask(1.6, 70, 2))
    lum = im.resize((W // 6, H // 6)).point(lambda v: max(0, v - 205) * 3).filter(ImageFilter.GaussianBlur(9)).resize((W, H))   # halo
    im = Image.fromarray(np.minimum(255, np.asarray(im).astype("uint16") + np.asarray(lum) // 5).astype("uint8")); im.paste(Image.new("RGB", (W, H), "black"), (0, 0), vig)
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(getattr(H_, "SATURATION", 1.22))).enhance(1.07)
    for o in inc: incrustation(im, o, t)
    if getattr(H_, "STYLE_SOUS_TITRES", "jaune") == "simple": sous_titres_simples(im, ms, t + .03, d.get("y_st", getattr(H_, "Y_SOUS_TITRES", 1190)))
    else: sous_titres(im, groupes(ms), t + .03, d.get("y_st", getattr(H_, "Y_SOUS_TITRES", 1235)))
    return im.tobytes()

def monte(H_, projet, plans, sortie):
    y = np.load(f"{projet}/voix.npy").astype(np.float64); fps = H_.FPS
    for p, d in zip(plans, H_.PLANS):
        for t, nom in d.get("sons", lambda p: [])(p):
            x = bruit(nom); i = int((p["debut"] + t) * SR); n = min(len(x), len(y) - i)
            if n > 0: y[i:i + n] += x[:n]
    deb = {p["nom"]: p for p in plans}
    for a, b, style in getattr(H_, "FOND", []):      # (premier plan, dernier plan, style)
        i = int(deb[a]["debut"] * SR); x = fond_musical(style, deb[b]["debut"] + deb[b]["duree"] - deb[a]["debut"]); n = min(len(x), len(y) - i); y[i:i + n] += x[:n] * getattr(H_, "VOL_FOND", .032)
    y = np.tanh(y * 1.1); wf = wave.open(f"{projet}/son.wav", "wb"); wf.setparams((1, 2, SR, 0, "NONE", "")); wf.writeframes((y * 32000).astype("<i2").tobytes()); wf.close()
    yy, xx = np.mgrid[0:H, 0:W]; v = ((xx / W - .5) ** 2 * 1.1 + (yy / H - .5) ** 2 * 1.0); vig = Image.fromarray((255 * np.clip((v - .16) * .95, 0, .4)).astype("uint8"))
    noir = Image.new("RGB", (W, H), "black")
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-i", f"{projet}/son.wav",
        "-af", ("loudnorm=I=-14:TP=-1.5:LRA=9," if np.abs(y).max() > .01 else "") + "aresample=44100", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", sortie], stdin=subprocess.PIPE)
    import multiprocessing as mp
    global _ctx; T = []
    for p, d in zip(plans, H_.PLANS):
        ms = [m for m in p["mots"] if m["m"].strip(" ?!,.…\u00a0").lower() not in getattr(H_, "SANS_SOUS_TITRE", ())]
        inc = d.get("incrustations", lambda p: [])(p)
        T += [(f"{projet}/images/{p['nom']}/{i:04d}.png", i / fps, ms, inc, d) for i in range(round(p["duree"] * fps))]
    _ctx = (H_, vig, T)
    with mp.get_context("fork").Pool(os.cpu_count()) as pool:      # images composées en parallèle, écrites dans l'ordre
        for o in pool.imap(_image, range(len(T)), chunksize=4): ff.stdin.write(o)
    ff.stdin.close(); ff.wait()
    if ff.returncode: raise SystemExit("ffmpeg a échoué")
