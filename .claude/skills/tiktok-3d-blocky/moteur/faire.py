"""Usage :
  python faire.py HISTOIRE.py PROJET apercu [plan ...]   -> PROJET/apercu.png (2 images par plan)
  python faire.py HISTOIRE.py PROJET rendu  [plan ...]   -> images manquantes seulement (reprise automatique)
  python faire.py HISTOIRE.py PROJET montage             -> PROJET/video.mp4
"""
import importlib.util, json, os, sys, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.dirname(os.path.abspath(sys.argv[1])))
import voix, montage
src, proj, mode = sys.argv[1:4]; choix = sys.argv[4:]
sp = importlib.util.spec_from_file_location("histoire", src); H = importlib.util.module_from_spec(sp); sp.loader.exec_module(H)
ch = f"{proj}/chronologie.json"
if mode == "montage" and os.path.exists(ch): plans = json.load(open(ch))      # même minutage que les images
else: plans = voix.prepare(H, proj)
print("durée totale %.1f s" % sum(p["duree"] for p in plans), flush=True)

def mot(p, s, defaut=0.):
    for m in p["mots"]:
        if s.lower() in m["m"].lower(): return m["a"]
    return defaut
if mode in ("apercu", "rendu"):
    import blocky as B, bpy
    vign = []
    for d, p in zip(H.PLANS, plans):
        if choix and p["nom"] not in choix: continue
        N = round(p["duree"] * H.FPS); dos = f"{proj}/images/{p['nom']}"; os.makedirs(dos, exist_ok=True)
        L = ([int(N * float(x)) for x in os.environ["INSTANTS"].split(",")] if "INSTANTS" in os.environ else [int(N * .4), int(N * .92)]) if mode == "apercu" else [i for i in range(N) if not os.path.exists(f"{dos}/{i:04d}.png")]
        if not L: continue
        random.seed(p["nom"]); B.reset(); B.reglages(*((288, 512, 4) if mode == "apercu" else (*getattr(H, "RESOLUTION", (576, 1024)), getattr(H, "ECHANTILLONS", 4))), fin=getattr(H, "FIN", False))
        B.BPM = getattr(H, 'MUSIQUE', {}).get('bpm', 144.); B.TEMPS0 = p.get('beat0', 0.); P = d["scene"](p, lambda s, x=0.: mot(p, s, x)); t0 = time.time()
        for i in L:
            P.anim(i / H.FPS); f = f"{proj}/_a_{p['nom']}_{i}.png" if mode == "apercu" else f"{dos}/{i:04d}.png"
            bpy.context.scene.render.filepath = f + ".tmp.png"; bpy.ops.render.render(write_still=True); os.replace(f + ".tmp.png", f); vign.append((p, i, f))
        print("PLAN %s : %d images, %.2f s/image" % (p["nom"], len(L), (time.time() - t0) / len(L)), flush=True)
    if mode == "apercu":
        from PIL import Image
        n = len(vign); c = min(6, n); S = Image.new("RGB", (c * 288, -(-n // c) * 512))
        for k, (p, i, f) in enumerate(vign):
            im = Image.open(f).convert("RGB").resize((montage.W, montage.H)); im = montage.ImageEnhance.Contrast(montage.ImageEnhance.Color(im).enhance(getattr(H, "SATURATION", 1.22))).enhance(1.07); t = i / H.FPS; d = H.PLANS[plans.index(p)]
            for o in d.get("incrustations", lambda p: [])(p): montage.incrustation(im, o, t)
            montage.sous_titres(im, montage.groupes(p["mots"]), t, d.get("y_st", getattr(H, "Y_SOUS_TITRES", 1235))); S.paste(im.resize((288, 512)), (k % c * 288, k // c * 512)); os.remove(f)
        S.save(f"{proj}/apercu.png")
else: montage.monte(H, proj, plans, f"{proj}/video.mp4")
