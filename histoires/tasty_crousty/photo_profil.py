"""Photo de profil 1080x1080 (cadrée pour le rond TikTok) : python3 photo_profil.py SORTIE.png MIMIQUE FOND1 FOND2"""
import sys, os, math
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(ICI, "../../.claude/skills/tiktok-3d-blocky/moteur"), ICI]
import blocky as B, bpy, histoire as H, numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
sortie, mimique, c1, c2 = sys.argv[1:5]; N = 1080
B.reset(); B.reglages(N, N, 48); B.ambiance("jour")
P = B.Perso(**H.SAMI).place(0, 0).joue("six_sept").mine(mimique); P.anim(.33)
B.Camera([(0, (.4, -3.1, 1.75), (.0, 0, 1.66), 72)]).anim(0)
sc = bpy.context.scene; sc.render.film_transparent = True; sc.render.image_settings.color_mode = "RGBA"; sc.render.filepath = sortie + ".brut.png"; bpy.ops.render.render(write_still=True)
im = Image.open(sortie + ".brut.png").convert("RGBA"); a = im.split()[3]
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
y, x = np.mgrid[0:N, 0:N] - N / 2; r = np.hypot(x, y) / (N / 2); ray = (np.sin(np.arctan2(y, x) * 14) > 0) * .16
k = np.clip(r * .75 + ray, 0, 1)[..., None]; fond = Image.fromarray((rgb(c1) * (1 - k) + rgb(c2) * k).astype("uint8")).filter(ImageFilter.GaussianBlur(1)).convert("RGBA")
fond.paste((0, 0, 0, 255), (0, 14), a.filter(ImageFilter.GaussianBlur(26)).point(lambda v: v * .45))
fond.paste((255, 255, 255, 255), (0, 0), a.filter(ImageFilter.MaxFilter(23)).filter(ImageFilter.GaussianBlur(1.5))); fond.alpha_composite(im)
o = ImageEnhance.Contrast(ImageEnhance.Color(fond.convert("RGB")).enhance(1.22)).enhance(1.07); o.save(sortie); os.remove(sortie + ".brut.png")
