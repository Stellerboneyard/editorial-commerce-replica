import os
import math
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps

ROOT = "/Users/aryanqbz/.gemini/antigravity/scratch/editorial-commerce-replica"
BRAIN = "/Users/aryanqbz/.gemini/antigravity/brain/2d35f86e-a396-4c21-9fa0-dbf3dd894f6c"

SHOE_01_SRC = os.path.join(BRAIN, "shoe_01_1796386963161.jpg")
SHOE_04_SRC = os.path.join(BRAIN, "shoe_04_1796386992830.jpg")
ANATOMY_02_SRC = os.path.join(BRAIN, "anatomy_ch02_1796386980255.jpg")


def ensure_dirs():
    for d in [
        "public/assets/shoes",
        "public/assets/looks",
        "public/assets/garments",
        "public/assets/hero",
        "public/assets/anatomy",
        "public/frames/desktop",
    ]:
        os.makedirs(os.path.join(ROOT, d), exist_ok=True)


def flood_cutout_white_bg(img_path: str, threshold: int = 216) -> Image.Image:
    """Remove border-connected bright studio background while preserving white leather inside shoe."""
    im = Image.open(img_path).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape
    rgb = arr[:, :, :3].astype(np.int16)
    lum = rgb.mean(axis=2)
    max_diff = rgb.max(axis=2) - rgb.min(axis=2)
    is_bg_candidate = (lum > threshold) & (max_diff < 22)

    # BFS flood fill from all 4 image edges
    visited = np.zeros((h, w), dtype=bool)
    stack = []
    for x in range(w):
        if is_bg_candidate[0, x]:
            visited[0, x] = True
            stack.append((0, x))
        if is_bg_candidate[h - 1, x]:
            visited[h - 1, x] = True
            stack.append((h - 1, x))
    for y in range(h):
        if is_bg_candidate[y, 0]:
            visited[y, 0] = True
            stack.append((y, 0))
        if is_bg_candidate[y, w - 1]:
            visited[y, w - 1] = True
            stack.append((y, w - 1))

    while stack:
        cy, cx = stack.pop()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg_candidate[ny, nx]:
                visited[ny, nx] = True
                stack.append((ny, nx))

    alpha = np.where(visited, 0, 255).astype(np.uint8)
    # Strip faint edge fringe using subtle morphological erosion of alpha mask
    alpha_img = Image.fromarray(alpha, mode="L").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(radius=0.8))
    arr[:, :, 3] = np.array(alpha_img)

    # Trim transparent bounding box with small padding
    out = Image.fromarray(arr, mode="RGBA")
    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)
    canvas = Image.new("RGBA", (900, 620), (0, 0, 0, 0))
    out.thumbnail((800, 520), Image.Resampling.LANCZOS)
    canvas.paste(out, ((900 - out.width) // 2, (620 - out.height) // 2), out)
    return canvas


def recolor_shoe(base: Image.Image, mode: str) -> Image.Image:
    arr = np.array(base).astype(np.float32)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    lum = 0.299 * r + 0.587 * g + 0.114 * b

    if mode == "cobalt_high":
        # Shift red panels to rich cobalt blue
        red_mask = np.clip((r - np.maximum(g, b)) / 90.0, 0.0, 1.0)
        nr = r * (1 - red_mask) + (r * 0.18) * red_mask
        ng = g * (1 - red_mask) + (r * 0.36) * red_mask
        nb = b * (1 - red_mask) + (r * 0.96) * red_mask
    elif mode == "stealth_black":
        # Triple black matte finish preserving edge highlights
        nr = np.clip(lum * 0.20 + 6, 0, 110)
        ng = np.clip(lum * 0.20 + 6, 0, 112)
        nb = np.clip(lum * 0.21 + 8, 0, 118)
    elif mode == "tech_charcoal":
        # Charcoal upper with crisp grey midsole
        sole_mask = np.zeros_like(lum)
        sole_mask[int(arr.shape[0] * 0.64) :, :] = 1.0
        upper_r = np.clip(lum * 0.26 + 10, 0, 130)
        upper_g = np.clip(lum * 0.26 + 10, 0, 132)
        upper_b = np.clip(lum * 0.28 + 12, 0, 136)
        sole_v = np.clip(lum * 0.72 + 28, 0, 210)
        nr = upper_r * (1 - sole_mask) + sole_v * sole_mask
        ng = upper_g * (1 - sole_mask) + sole_v * sole_mask
        nb = upper_b * (1 - sole_mask) + (sole_v + 4) * sole_mask
    elif mode == "slate_low":
        # Matte tonal slate grey
        nr = np.clip(lum * 0.54 + 28, 0, 195)
        ng = np.clip(lum * 0.55 + 30, 0, 198)
        nb = np.clip(lum * 0.58 + 34, 0, 205)
    elif mode == "bone_olive":
        # Warm bone leather with muted olive panels
        dark_mask = np.clip((170 - lum) / 110.0, 0.0, 1.0)
        bone_r, bone_g, bone_b = np.clip(lum * 0.94 + 14, 0, 240), np.clip(lum * 0.92 + 11, 0, 234), np.clip(lum * 0.85 + 6, 0, 218)
        ol_r, ol_g, ol_b = 72.0 + lum * 0.12, 86.0 + lum * 0.14, 62.0 + lum * 0.10
        nr = bone_r * (1 - dark_mask) + ol_r * dark_mask
        ng = bone_g * (1 - dark_mask) + ol_g * dark_mask
        nb = bone_b * (1 - dark_mask) + ol_b * dark_mask
    else:
        nr, ng, nb = r, g, b

    out = np.stack([nr, ng, nb, a], axis=-1).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, mode="RGBA")


def build_shoes():
    shoe1 = flood_cutout_white_bg(SHOE_01_SRC, threshold=224)
    shoe4 = flood_cutout_white_bg(SHOE_04_SRC, threshold=214)

    shoe1.save(os.path.join(ROOT, "public/assets/shoes/shoe-01-cutout.png"))
    recolor_shoe(shoe4, "tech_charcoal").save(os.path.join(ROOT, "public/assets/shoes/shoe-02-cutout.png"))
    recolor_shoe(shoe4, "slate_low").save(os.path.join(ROOT, "public/assets/shoes/shoe-03-cutout.png"))
    shoe4.save(os.path.join(ROOT, "public/assets/shoes/shoe-04-cutout.png"))
    recolor_shoe(shoe4, "stealth_black").save(os.path.join(ROOT, "public/assets/shoes/shoe-05-cutout.png"))
    recolor_shoe(shoe1, "cobalt_high").save(os.path.join(ROOT, "public/assets/shoes/shoe-06-cutout.png"))
    recolor_shoe(shoe4, "bone_olive").save(os.path.join(ROOT, "public/assets/shoes/shoe-07-cutout.png"))


def draw_shaded_garment(w, h, kind: str) -> Image.Image:
    """Create crisp studio garment cutouts with realistic fabric folds and rim shading."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)

    if kind == "hoodie":
        # Hood + dropped-shoulder boxy hoodie silhouette
        body = [(160, 145), (235, 115), (365, 115), (440, 145), (505, 360), (445, 385), (418, 250),
                (422, 505), (178, 505), (182, 250), (155, 385), (95, 360)]
        draw.polygon(body, fill=(20, 20, 22, 255))
        draw.ellipse([240, 62, 360, 160], fill=(14, 14, 16, 255))
        draw.ellipse([265, 84, 335, 145], fill=(38, 38, 42, 255))
        # Subtle ribbed cuffs/hem & tonal crest
        draw.rectangle([182, 482, 418, 505], fill=(28, 28, 32, 255))
        draw.ellipse([274, 210, 326, 262], outline=(78, 78, 84, 180), width=2)
        draw.line([(300, 198), (300, 274)], fill=(78, 78, 84, 140), width=2)
        draw.line([(262, 236), (338, 236)], fill=(78, 78, 84, 140), width=2)
    elif kind == "tshirt":
        # Hanger + structured boxy tee
        draw.line([(240, 108), (300, 74), (360, 108)], fill=(55, 55, 58, 255), width=6)
        draw.arc([286, 44, 314, 76], 180, 360, fill=(75, 75, 80, 255), width=5)
        body = [(195, 112), (252, 96), (348, 96), (405, 112), (485, 210), (442, 254), (398, 208),
                (402, 500), (198, 500), (202, 208), (158, 254), (115, 210)]
        draw.polygon(body, fill=(18, 18, 20, 255))
        draw.arc([252, 86, 348, 128], 0, 180, fill=(48, 48, 52, 255), width=6)
        draw.rectangle([252, 212, 348, 238], fill=(215, 215, 218, 220))
    elif kind == "knit":
        # Olive chunky ribbed crewneck
        body = [(170, 130), (242, 105), (358, 105), (430, 130), (496, 380), (436, 400), (412, 240),
                (416, 495), (184, 495), (188, 240), (164, 400), (104, 380)]
        draw.polygon(body, fill=(58, 72, 46, 255))
        draw.arc([246, 92, 354, 132], 0, 180, fill=(44, 56, 34, 255), width=10)
        for rx in range(195, 410, 14):
            draw.line([(rx, 145), (rx, 490)], fill=(42, 54, 32, 110), width=3)
    elif kind == "trousers":
        # Wide-leg espresso corduroy trousers
        draw.polygon([(195, 75), (405, 75), (432, 525), (318, 525), (300, 235), (282, 525), (168, 525)], fill=(58, 45, 36, 255))
        draw.rectangle([195, 75, 405, 102], fill=(44, 34, 27, 255))
        draw.line([(300, 102), (300, 225)], fill=(35, 26, 20, 255), width=3)
        for wx in range(180, 420, 12):
            draw.line([(wx, 110), (wx - 8 if wx < 300 else wx + 8, 520)], fill=(40, 30, 23, 85), width=2)

    return im.filter(ImageFilter.GaussianBlur(radius=0.4))


def build_garments():
    specs = [
        ("hoodie-black-cutout.png", "hoodie"),
        ("tshirt-black-cutout.png", "tshirt"),
        ("knit-olive-cutout.png", "knit"),
        ("trousers-brown-cutout.png", "trousers"),
    ]
    for fname, kind in specs:
        im = draw_shaded_garment(600, 600, kind)
        im.save(os.path.join(ROOT, "public/assets/garments", fname))


def build_look_portraits():
    """Render 6 consistent full-body editorial cyclorama portraits on uniform #ECECEC."""
    looks = [
        # (filename, skin, top_color, top_style, pant_color, shoe_color, glasses)
        ("look-01.png", (198, 160, 134), (62, 66, 70), "crew", (42, 64, 92), (140, 144, 148), False),
        ("look-02.png", (86, 56, 42), (242, 242, 242), "tee", (84, 108, 122), (35, 35, 38), False),
        ("look-03.png", (206, 168, 142), (56, 70, 44), "knit", (56, 42, 32), (96, 68, 46), False),
        ("look-04.png", (76, 50, 38), (22, 22, 24), "tee", (128, 162, 190), (242, 242, 244), True),
        ("look-05.png", (192, 154, 130), (74, 34, 30), "crew", (68, 70, 74), (24, 24, 26), False),
        ("look-06.png", (156, 118, 92), (192, 196, 200), "crew", (108, 144, 174), (240, 240, 242), False),
    ]

    W, H = 900, 1200
    for idx, (fname, skin, top_c, top_style, pant_c, shoe_c, glasses) in enumerate(looks):
        bg = Image.new("RGBA", (W, H), (236, 236, 236, 255))
        # Subtle cyclorama horizon gradient + floor shadow
        grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(grad)
        gd.ellipse([255, 1055, 645, 1125], fill=(0, 0, 0, 56))
        grad = grad.filter(ImageFilter.GaussianBlur(radius=22))
        bg.alpha_composite(grad)

        fig = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(fig)

        # Hair & head
        d.ellipse([416, 138, 484, 224], fill=(*skin, 255))
        if idx == 1:  # locs
            d.ellipse([410, 128, 490, 190], fill=(24, 22, 22, 255))
            for lx in range(408, 494, 10):
                d.line([(lx, 155), (lx - 4 if lx < 450 else lx + 4, 228)], fill=(20, 18, 18, 255), width=6)
        else:
            d.chord([414, 126, 486, 185], 175, 365, fill=(28, 24, 22, 255))

        if glasses:
            d.rectangle([422, 166, 447, 179], fill=(12, 12, 14, 255))
            d.rectangle([453, 166, 478, 179], fill=(12, 12, 14, 255))
            d.line([(447, 171), (453, 171)], fill=(12, 12, 14, 255), width=3)

        # Neck
        d.rectangle([436, 214, 464, 248], fill=(max(0, skin[0]-14), max(0, skin[1]-14), max(0, skin[2]-14), 255))

        # Torso & sleeves
        if top_style == "tee":
            torso = [(348, 255), (420, 236), (480, 236), (552, 255), (594, 405), (550, 422), (534, 345),
                     (538, 540), (362, 540), (366, 345), (350, 422), (306, 405)]
            d.polygon(torso, fill=(*top_c, 255))
            # Lower arms into pockets
            d.polygon([(318, 412), (356, 418), (368, 545), (336, 545)], fill=(*skin, 255))
            d.polygon([(582, 412), (544, 418), (532, 545), (564, 545)], fill=(*skin, 255))
        else:
            # Long-sleeve knit/crewneck
            torso = [(342, 256), (420, 236), (480, 236), (558, 256), (584, 535), (540, 542), (532, 360),
                     (534, 540), (366, 540), (368, 360), (360, 542), (316, 535)]
            d.polygon(torso, fill=(*top_c, 255))
            # White under-tee peek
            d.rectangle([374, 536, 526, 550], fill=(242, 242, 242, 255))
            # Hands
            d.ellipse([322, 536, 354, 568], fill=(*skin, 255))
            d.ellipse([546, 536, 578, 568], fill=(*skin, 255))
            if top_style == "knit":
                for kx in range(372, 532, 13):
                    d.line([(kx, 260), (kx, 536)], fill=(max(0, top_c[0]-18), max(0, top_c[1]-18), max(0, top_c[2]-18), 150), width=3)

        # Wide-leg trousers/denim
        d.polygon([(362, 544), (538, 544), (556, 1072), (456, 1072), (450, 725), (444, 1072), (344, 1072)], fill=(*pant_c, 255))
        # Subtle highlight down front leg crease for studio dimension
        hi = (min(255, pant_c[0] + 24), min(255, pant_c[1] + 24), min(255, pant_c[2] + 24), 110)
        d.polygon([(380, 580), (420, 580), (414, 1045), (368, 1045)], fill=hi)
        d.polygon([(480, 580), (520, 580), (532, 1045), (486, 1045)], fill=hi)

        # Shoes
        d.rounded_rectangle([356, 1064, 434, 1094], radius=12, fill=(*shoe_c, 255))
        d.rounded_rectangle([466, 1064, 544, 1094], radius=12, fill=(*shoe_c, 255))

        fig = fig.filter(ImageFilter.GaussianBlur(radius=0.5))
        bg.alpha_composite(fig)
        bg.convert("RGB").save(os.path.join(ROOT, "public/assets/looks", fname), quality=92)


def build_lumina_hero():
    W, H = 1600, 900
    im = Image.new("RGB", (W, H), (162, 168, 174))
    arr = np.zeros((H, W, 3), dtype=np.float32)
    y_idx, x_idx = np.mgrid[0:H, 0:W]
    # Studio atmospheric gradient
    arr[:, :, 0] = 195 - 75 * (y_idx / H) - 35 * (x_idx / W)
    arr[:, :, 1] = 198 - 75 * (y_idx / H) - 35 * (x_idx / W)
    arr[:, :, 2] = 202 - 72 * (y_idx / H) - 32 * (x_idx / W)
    im = Image.fromarray(arr.clip(0, 255).astype(np.uint8))

    # High-contrast silhouette portrait on right-center
    sil = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(sil)
    # Shoulders & neck
    d.chord([620, 680, 1340, 1280], 180, 360, fill=(10, 10, 12, 255))
    d.rectangle([885, 560, 1085, 760], fill=(12, 12, 14, 255))
    # Head silhouette
    d.ellipse([825, 220, 1145, 620], fill=(8, 8, 10, 255))
    # Glowing amber visor + horizontal motion streak blur
    streak = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(streak)
    sd.rounded_rectangle([120, 345, 1135, 425], radius=38, fill=(210, 88, 22, 210))
    sd.rounded_rectangle([320, 362, 1130, 410], radius=24, fill=(255, 135, 42, 240))
    # Horizontal blur simulation via wide resize-blur
    streak = streak.filter(ImageFilter.GaussianBlur(radius=24))

    visor = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    vd = ImageDraw.Draw(visor)
    vd.rounded_rectangle([820, 345, 1142, 422], radius=26, outline=(255, 148, 56, 255), width=5, fill=(165, 58, 14, 220))

    im = im.convert("RGBA")
    im.alpha_composite(sil.filter(ImageFilter.GaussianBlur(radius=1.5)))
    im.alpha_composite(streak)
    im.alpha_composite(visor)
    im.convert("RGB").save(os.path.join(ROOT, "public/assets/hero/lumina-hero.png"), quality=92)


def build_anatomy_keyframes_and_frames():
    W, H = 1280, 720
    out_dir = os.path.join(ROOT, "public/assets/anatomy")

    def base_obsidian():
        arr = np.zeros((H, W, 3), dtype=np.float32)
        y, x = np.mgrid[0:H, 0:W]
        dist = np.sqrt(((x - W * 0.5) / (W * 0.45)) ** 2 + ((y - H * 0.48) / (H * 0.45)) ** 2)
        glow = np.exp(-dist * dist * 1.45)
        arr[:, :, 0] = 3 + 12 * glow
        arr[:, :, 1] = 7 + 44 * glow
        arr[:, :, 2] = 14 + 108 * glow
        return Image.fromarray(arr.clip(0, 255).astype(np.uint8)).convert("RGBA")

    # Save genuine AI-generated ch02 resized cleanly
    ch02 = Image.open(ANATOMY_02_SRC).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    ch02.save(os.path.join(out_dir, "ch02.png"))

    # ch00: Glowing wireframe anatomical silhouette over reflective blue horizon
    im0 = base_obsidian()
    # Soft radial water reflection plane at bottom
    horizon = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hd = ImageDraw.Draw(horizon)
    hd.ellipse([160, 525, 1120, 645], fill=(38, 128, 255, 125))
    hd.ellipse([360, 548, 920, 610], fill=(105, 195, 255, 175))
    im0.alpha_composite(horizon.filter(ImageFilter.GaussianBlur(radius=24)))

    wire = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    wd = ImageDraw.Draw(wire)
    # Sculpted anatomical silhouette curves (head, shoulders, pectoral contour, waist, arms, legs)
    wd.ellipse([604, 118, 676, 206], outline=(110, 200, 255, 240), width=3)
    wd.line([(624, 206), (620, 232), (542, 254), (566, 396), (714, 396), (738, 254), (660, 232), (656, 206)], fill=(110, 200, 255, 240), width=3)
    wd.line([(542, 254), (496, 386), (518, 392), (558, 286)], fill=(90, 180, 255, 220), width=3)
    wd.line([(738, 254), (784, 386), (762, 392), (722, 286)], fill=(90, 180, 255, 220), width=3)
    wd.line([(572, 396), (582, 566), (618, 566), (634, 424), (646, 424), (662, 566), (698, 566), (708, 396)], fill=(95, 185, 255, 230), width=3)
    # Subtle anatomical wireframe rib/core lines
    wd.arc([584, 248, 696, 336], 15, 165, fill=(95, 190, 255, 140), width=2)
    wd.line([(640, 232), (640, 396)], fill=(95, 190, 255, 130), width=2)
    im0.alpha_composite(wire.filter(ImageFilter.GaussianBlur(radius=12)))
    im0.alpha_composite(wire)
    im0.convert("RGB").save(os.path.join(out_dir, "ch00.png"))

    # ch01: Exploded white cotton dress shirt (derived cleanly by extracting bright shirt from ch02 & exploding sleeves)
    im1 = base_obsidian()
    ch2_arr = np.array(ch02)
    # Isolate bright white collar & sleeves region from center of ch02
    shirt_mask = (ch2_arr[:, :, 0] > 140) & (ch2_arr[:, :, 1] > 155)
    shirt_rgba = np.zeros((H, W, 4), dtype=np.uint8)
    shirt_rgba[:, :, :3] = ch2_arr
    shirt_rgba[:, :, 3] = np.where(shirt_mask, 245, 0)
    shirt_layer = Image.fromarray(shirt_rgba, mode="RGBA")
    # Center white shirt body + exploded detached sleeves & cuffs
    d1 = ImageDraw.Draw(im1)
    # Crisp floating shirt torso
    d1.polygon([(545, 180), (735, 180), (725, 470), (555, 470)], fill=(215, 232, 252, 245))
    d1.polygon([(588, 145), (640, 175), (692, 145), (710, 185), (640, 208), (570, 185)], fill=(235, 244, 255, 255))
    # Detached left & right sleeves + floating cuffs
    d1.polygon([(465, 200), (508, 212), (455, 455), (398, 442)], fill=(205, 224, 248, 235))
    d1.polygon([(815, 200), (772, 212), (825, 455), (882, 442)], fill=(205, 224, 248, 235))
    d1.rounded_rectangle([378, 485, 434, 535], radius=6, fill=(175, 205, 240, 235))
    d1.rounded_rectangle([846, 485, 902, 535], radius=6, fill=(175, 205, 240, 235))
    im1.alpha_composite(shirt_layer.filter(ImageFilter.GaussianBlur(radius=1)), dest=(0, 0))
    im1.convert("RGB").save(os.path.join(out_dir, "ch01.png"))

    # ch03: Exploded full-canvas suit jacket panels with cobalt rim highlights
    im3 = base_obsidian()
    # Use dark-toned & split jacket wings from ch02 + exploded canvas chest & shoulder pads
    ch2_dark = ImageEnhance.Brightness(ch02).enhance(0.82).convert("RGBA")
    im3.alpha_composite(ch2_dark)
    ov3 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d3 = ImageDraw.Draw(ov3)
    d3.polygon([(468, 165), (562, 142), (558, 195), (462, 205)], fill=(12, 22, 42, 230), outline=(85, 170, 255, 210), width=2)
    d3.polygon([(812, 165), (718, 142), (722, 195), (818, 205)], fill=(12, 22, 42, 230), outline=(85, 170, 255, 210), width=2)
    d3.line([(555, 210), (636, 390), (725, 210)], fill=(120, 195, 255, 200), width=3)
    im3.alpha_composite(ov3)
    im3.convert("RGB").save(os.path.join(out_dir, "ch03.png"))

    # ch04: Assembled bespoke silhouette adjusting cufflinks (zoomed dramatic chiaroscuro of ch02)
    im4 = ch02.crop((140, 20, 1140, 582)).resize((W, H), Image.Resampling.LANCZOS)
    im4 = ImageEnhance.Contrast(im4).enhance(1.22)
    im4.save(os.path.join(out_dir, "ch04.png"))

    # ch05 & ch06: Wet nocturnal street procession (4 suited figures + fedora silhouettes + bokeh streetlamps)
    for fname, scale in [("ch05.png", 1.0), ("ch06.png", 1.24)]:
        im_st = base_obsidian()
        bokeh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        bd = ImageDraw.Draw(bokeh)
        for bx in [110, 210, 320, 960, 1080, 1180]:
            bd.ellipse([bx - 18, 290, bx + 18, 340], fill=(130, 190, 255, 95))
            bd.rectangle([bx - 4, 480, bx + 4, 650], fill=(95, 165, 245, 50))
        bokeh = bokeh.filter(ImageFilter.GaussianBlur(radius=14))
        im_st.alpha_composite(bokeh)

        # 4 suited figures (slate, ivory, burgundy, center obsidian)
        figs = [
            (370, (128, 142, 158), 0.78),
            (890, (218, 224, 232), 0.78),
            (1055, (72, 26, 32), 0.72),
            (640, (10, 14, 22), 1.05 * scale),
        ]
        for fx, suit_c, fs in figs:
            fw, fh = int(170 * fs), int(380 * fs)
            cy = 240 if fs > 0.9 else 270
            fd = ImageDraw.Draw(im_st)
            # Hat + brim
            fd.ellipse([fx - int(38 * fs), cy - int(35 * fs), fx + int(38 * fs), cy - int(8 * fs)], fill=(12, 16, 26, 255), outline=(95, 165, 255, 160))
            fd.chord([fx - int(22 * fs), cy - int(58 * fs), fx + int(22 * fs), cy - int(18 * fs)], 180, 360, fill=(14, 18, 28, 255))
            # Suit torso
            fd.polygon([
                (fx - fw // 2, cy + int(28 * fs)),
                (fx + fw // 2, cy + int(28 * fs)),
                (fx + int(fw * 0.42), cy + fh),
                (fx - int(fw * 0.42), cy + fh),
            ], fill=(*suit_c, 250), outline=(110, 180, 255, 140))
            # Crisp shirt V + tie
            fd.polygon([(fx - int(22 * fs), cy + int(28 * fs)), (fx + int(22 * fs), cy + int(28 * fs)), (fx, cy + int(115 * fs))], fill=(225, 235, 248, 245))
            fd.polygon([(fx - 5, cy + int(32 * fs)), (fx + 5, cy + int(32 * fs)), (fx, cy + int(112 * fs))], fill=(14, 16, 22, 255))
        im_st.convert("RGB").save(os.path.join(ROOT, "public/assets/anatomy", fname))

    # ch07: Macro wool cuff, pick-stitching, 4 horn buttons, luminous satin sleeve
    im7 = base_obsidian()
    d7 = ImageDraw.Draw(im7)
    # Dark wool diagonal sleeve
    d7.polygon([(260, 0), (1280, 0), (1280, 480), (480, 360)], fill=(14, 18, 28, 255))
    # Luminous satin lower cuff
    d7.polygon([(210, 495), (680, 385), (765, 635), (275, 720)], fill=(165, 205, 248, 235))
    # Pick-stitching dashes
    for sx in range(470, 940, 22):
        sy = int(340 - (sx - 470) * 0.22)
        d7.line([(sx, sy), (sx + 10, sy - 2)], fill=(175, 210, 250, 170), width=2)
    # 4 glossy hand-shanked horn buttons
    for b_idx in range(4):
        bx = 795 + b_idx * 42
        by = 305 - b_idx * 34
        d7.ellipse([bx - 18, by - 18, bx + 18, by + 18], fill=(12, 16, 24, 255), outline=(120, 190, 255, 230), width=2)
        d7.ellipse([bx - 10, by - 10, bx + 10, by + 10], outline=(80, 140, 210, 180), width=1)
    # Cufflink on satin
    d7.ellipse([580, 505, 628, 548], fill=(10, 14, 22, 255), outline=(195, 225, 255, 240), width=2)
    im7.convert("RGB").save(os.path.join(out_dir, "ch07.png"))

    # Synthesize 180-frame smooth WebP sequence using linear + easing cross-dissolves + subtle push zoom
    keyframes = [Image.open(os.path.join(out_dir, f"ch0{i}.png")).convert("RGB") for i in range(8)]
    total_frames = 180
    frames_dir = os.path.join(ROOT, "public/frames/desktop")

    for f in range(total_frames):
        t = (f / (total_frames - 1)) * 7.0
        idx_a = min(6, int(math.floor(t)))
        idx_b = idx_a + 1
        frac = t - idx_a
        # Smoothstep easing between keyframes
        alpha = frac * frac * (3 - 2 * frac)
        blended = Image.blend(keyframes[idx_a], keyframes[idx_b], alpha)
        # Subtle breathing zoom (1.0 -> 1.045) within each beat
        zoom = 1.0 + 0.04 * math.sin(frac * math.pi)
        if zoom > 1.001:
            zw, zh = int(W / zoom), int(H / zoom)
            left, top = (W - zw) // 2, (H - zh) // 2
            blended = blended.crop((left, top, left + zw, top + zh)).resize((W, H), Image.Resampling.BILINEAR)
        blended.save(os.path.join(frames_dir, f"frame_{f + 1:04d}.webp"), format="WEBP", quality=82, method=4)


if __name__ == "__main__":
    ensure_dirs()
    build_shoes()
    build_garments()
    build_look_portraits()
    build_lumina_hero()
    build_anatomy_keyframes_and_frames()
    print("All studio assets and 180 WebP scroll frames generated successfully.")
