#!/usr/bin/env python3
"""生成「超离马 · 面试体感墙」宣传海报（3:4 信息流版 + 9:16 故事版）"""
import os
import qrcode
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, "assets/gen/chaolima-poster-art.png")
OUT_DIR = os.path.join(ROOT, "assets")
SHARE_URL = "https://interview-vibe.app.workbuddy.host/?sharecode=OOVRXRI77R"

BG = (10, 11, 13)
CREAM = (242, 239, 231)
LIME = (201, 242, 78)
INK = (13, 17, 4)
TEXT2 = (169, 166, 158)
TEXT3 = (110, 108, 103)
RED = (255, 92, 69)


def F_BOLD(s):
    return ImageFont.truetype("/System/Library/Fonts/Hiragino Sans GB.ttc", s, index=2)


def F_REG(s):
    return ImageFont.truetype("/System/Library/Fonts/Hiragino Sans GB.ttc", s, index=0)


def F_DIN(s):
    return ImageFont.truetype("/System/Library/Fonts/Supplemental/DIN Alternate Bold.ttf", s)


def F_MONO(s, bold=False):
    return ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", s, index=1 if bold else 0)


def text_w(draw, text, font, stroke=0):
    box = draw.textbbox((0, 0), text, font=font, stroke_width=stroke)
    return box[2] - box[0], box[3] - box[1]


def draw_tracked(draw, xy, text, font, fill, tracking=2):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + tracking


def make_qr(size):
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=12, border=1)
    qr.add_data(SHARE_URL)
    qr.make(fit=True)
    img = qr.make_image(fill_color=(10, 11, 13), back_color=(255, 255, 255)).convert("RGB")
    return img.resize((size, size), Image.NEAREST)


def rotated_stamp(text, font, color, pad_x=26, pad_y=14, angle=8, border=3, alpha_fill=18):
    tmp = Image.new("RGBA", (10, 10))
    d = ImageDraw.Draw(tmp)
    tw, th = text_w(d, text, font)
    w, h = tw + pad_x * 2 + 8, th + pad_y * 2 + 14
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.rounded_rectangle([1, 1, w - 2, h - 2], radius=14, fill=color + (alpha_fill,), outline=color + (255,), width=border)
    bbox = ld.textbbox((0, 0), text, font=font)
    tx = (w - (bbox[2] - bbox[0])) // 2 - bbox[0]
    ty = (h - (bbox[3] - bbox[1])) // 2 - bbox[1]
    ld.text((tx, ty), text, font=font, fill=color + (255,))
    return layer.rotate(angle, expand=True, resample=Image.BICUBIC)


def make_poster(W, H, out_path, story=False):
    art = Image.open(ART).convert("RGB")
    aw, ah = art.size
    scale = max(W / aw, H / ah)
    rw, rh = int(round(aw * scale)), int(round(ah * scale))
    art = art.resize((rw, rh), Image.LANCZOS)
    cx = (rw - W) // 2
    cy = 0 if not story else (rh - H) // 2
    canvas = art.crop((cx, cy, cx + W, cy + H)).convert("RGBA")

    # 顶部压暗渐变，保证大字可读
    grad_h = int(H * (0.36 if not story else 0.30))
    grad = Image.new("L", (1, grad_h))
    for y in range(grad_h):
        t = y / grad_h
        grad.putpixel((0, y), int(232 * (1 - t) ** 1.6))
    grad = grad.resize((W, grad_h))
    overlay = Image.new("RGBA", (W, grad_h), BG + (0,))
    overlay.putalpha(grad)
    canvas.alpha_composite(overlay, (0, 0))

    draw = ImageDraw.Draw(canvas)

    top = 44 if not story else 92
    # ---------- 顶部品牌栏 ----------
    mark = 58
    tile = Image.new("RGBA", (mark + 16, mark + 16), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    td.rounded_rectangle([8, 8, 8 + mark, 8 + mark], radius=17, fill=LIME + (255,))
    f_mark = F_BOLD(36)
    mb = td.textbbox((0, 0), "马", font=f_mark)
    td.text((8 + (mark - (mb[2] - mb[0])) / 2 - mb[0], 8 + (mark - (mb[3] - mb[1])) / 2 - mb[1]), "马", font=f_mark, fill=INK + (255,))
    tile = tile.rotate(5, expand=True, resample=Image.BICUBIC)
    canvas.alpha_composite(tile, (58, top - 6))

    draw.text((138, top - 2), "超离马", font=F_BOLD(38), fill=CREAM)
    draw_tracked(draw, (140, top + 47), "CHAOLIMA", F_MONO(14, True), TEXT3, tracking=2)
    f_mono_b = F_MONO(14, True)
    cw0 = sum(draw.textlength(c, font=f_mono_b) + 2 for c in "CHAOLIMA")
    draw.text((140 + cw0 + 2, top + 44), "· 面试体感墙", font=F_REG(17), fill=TEXT3)

    # ---------- 右上角印章 ----------
    stamp = rotated_stamp("差评不删", F_BOLD(34), LIME, angle=8)
    canvas.alpha_composite(stamp, (W - stamp.width - 46, top + (96 if not story else 120)))

    # ---------- 巨型品牌字 ----------
    title_y = top + 86
    f_title = F_BOLD(232 if not story else 240)
    x = 56
    for ch, color in [("超", CREAM), ("离", CREAM), ("马", LIME)]:
        draw.text((x, title_y), ch, font=f_title, fill=color, stroke_width=4, stroke_fill=color)
        x += draw.textlength(ch, font=f_title) + 2

    # ---------- 副标条：深色底板 + 标签 ----------
    sub_y = title_y + 270
    f_pill = F_BOLD(30)
    f_sub = F_REG(28)
    pill_text = "面试体感墙"
    pw, ph = text_w(draw, pill_text, f_pill)
    sub_text = "匿名投稿  ·  差评不删  ·  真实面试体感"
    sw, sh = text_w(draw, sub_text, f_sub)
    plate_w = 24 + pw + 40 + 22 + sw + 26
    plate_h = 62
    plate = Image.new("RGBA", (plate_w, plate_h), (0, 0, 0, 0))
    pd = ImageDraw.Draw(plate)
    pd.rounded_rectangle([0, 0, plate_w - 1, plate_h - 1], radius=18, fill=(10, 11, 13, 205), outline=(255, 255, 255, 28), width=1)
    pd.rounded_rectangle([16, 11, 16 + pw + 34, plate_h - 11], radius=999, fill=LIME + (255,))
    pb = pd.textbbox((0, 0), pill_text, font=f_pill)
    pd.text((16 + (pw + 34 - (pb[2] - pb[0])) / 2 - pb[0], (plate_h - (pb[3] - pb[1])) / 2 - pb[1]), pill_text, font=f_pill, fill=INK + (255,))
    sb = pd.textbbox((0, 0), sub_text, font=f_sub)
    pd.text((16 + pw + 34 + 22 - sb[0], (plate_h - (sb[3] - sb[1])) / 2 - sb[1]), sub_text, font=f_sub, fill=CREAM + (235,))
    canvas.alpha_composite(plate, (62, sub_y))

    # ---------- 底部柠檬绿信息条 ----------
    band_h = 286
    band_x, band_w = 36, W - 72
    band_y = H - band_h - 36
    band = Image.new("RGBA", (band_w, band_h), (0, 0, 0, 0))
    bd = ImageDraw.Draw(band)
    bd.rounded_rectangle([0, 0, band_w - 1, band_h - 1], radius=36, fill=LIME + (255,))

    # 二维码白卡
    qr_size = 170
    qr_card_w, qr_card_h = 210, 246
    qx = band_w - qr_card_w - 26
    qy = (band_h - qr_card_h) // 2
    bd.rounded_rectangle([qx, qy, qx + qr_card_w, qy + qr_card_h], radius=22, fill=(255, 255, 255, 255))
    band.paste(make_qr(qr_size), (qx + (qr_card_w - qr_size) // 2, qy + 16))
    f_cap = F_BOLD(22)
    cap = "扫码开写 →"
    cw, chh = text_w(bd, cap, f_cap)
    bd.text((qx + (qr_card_w - cw) / 2, qy + qr_size + 26), cap, font=f_cap, fill=INK + (255,))

    # 左侧文案
    tx = 40
    f_slogan = F_BOLD(60)
    bd.text((tx, 34), "公司面完你，你来面它。", font=f_slogan, fill=INK + (255,), stroke_width=1, stroke_fill=INK + (255,))
    f_line = F_REG(27)
    bd.text((tx + 2, 126), "把真实体感记下来。你的三分钟，是下一个人的避雷针。", font=f_line, fill=(13, 17, 4, 190))
    # 数据小标
    f_num = F_DIN(34)
    f_lab = F_REG(21)
    stats = [("390", "家 公司库"), ("145", "个 岗位细分"), ("22", "个 行业分栏")]
    sx = tx + 2
    for num, lab in stats:
        bd.text((sx, 182), num, font=f_num, fill=INK + (255,))
        nw = bd.textlength(num, font=f_num)
        bd.text((sx + nw + 6, 194), lab, font=f_lab, fill=(13, 17, 4, 175))
        sx += nw + 6 + bd.textlength(lab, font=f_lab) + 28
    draw_tracked(bd, (tx + 2, 238), "interview-vibe.app.workbuddy.host", F_MONO(18, True), (13, 17, 4, 165), tracking=1)

    canvas.alpha_composite(band, (band_x, band_y))

    # 细颗粒噪点，贴近站点质感
    canvas = canvas.convert("RGB")
    canvas.save(out_path, quality=95)
    print("saved", out_path, canvas.size)


if __name__ == "__main__":
    os.makedirs(OUT_DIR, exist_ok=True)
    make_poster(1080, 1440, os.path.join(OUT_DIR, "poster-chaolima-3x4.png"), story=False)
    make_poster(1080, 1920, os.path.join(OUT_DIR, "poster-chaolima-9x16.png"), story=True)
