#!/usr/bin/env python3
"""生成宣传片所需画面素材：开场卡、字幕遮罩、产品卡、功能卡、结尾卡"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_poster import (make_qr, F_BOLD, F_REG, F_DIN, F_MONO, draw_tracked,
                         BG, CREAM, LIME, INK, TEXT2, TEXT3, RED)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN = os.path.join(ROOT, "assets/gen")
OUT = os.path.join(GEN, "cards")
W, H = 1080, 1920


def base():
    return Image.new("RGB", (W, H), BG)


def add_glow(canvas, cx, cy, radius, color, strength):
    arr = np.asarray(canvas).astype(np.float32)
    h, w = arr.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    m = np.clip(1 - dist / radius, 0, 1) ** 2 * strength
    c = np.array(color, dtype=np.float32)
    arr = arr * (1 - m[..., None]) + c * m[..., None]
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8), "RGB")


def text_w(draw, text, font):
    b = draw.textbbox((0, 0), text, font=font)
    return b[2] - b[0], b[3] - b[1]


def pill_tile(text, font, bg, fg, border=None, pad_x=26, pad_y=16, radius=999, angle=0, border_w=2):
    tmp = Image.new("RGBA", (10, 10))
    d = ImageDraw.Draw(tmp)
    tw, th = text_w(d, text, font)
    w, h = tw + pad_x * 2, th + pad_y * 2 + 6
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.rounded_rectangle([1, 1, w - 2, h - 2], radius=min(radius, h // 2), fill=bg, outline=border, width=border_w if border else 0)
    b = ld.textbbox((0, 0), text, font=font)
    ld.text(((w - (b[2] - b[0])) / 2 - b[0], (h - (b[3] - b[1])) / 2 - b[1]), text, font=font, fill=fg)
    if angle:
        layer = layer.rotate(angle, expand=True, resample=Image.BICUBIC)
    return layer


def center_text(draw, y, text, font, fill, stroke=0, stroke_fill=None):
    w, _ = text_w(draw, text, font)
    draw.text(((W - w) / 2, y), text, font=font, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)


def brand_row(canvas, d, top=96):
    tile = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    td.rounded_rectangle([8, 8, 56, 56], radius=15, fill=LIME + (255,))
    f = F_BOLD(30)
    b = td.textbbox((0, 0), "马", font=f)
    td.text((32 - (b[2] - b[0]) / 2 - b[0], 32 - (b[3] - b[1]) / 2 - b[1]), "马", font=f, fill=INK + (255,))
    tile = tile.rotate(5, expand=True, resample=Image.BICUBIC)
    canvas.paste(tile, (56, top - 8), tile)
    d.text((128, top - 2), "超离马", font=F_BOLD(34), fill=CREAM)
    draw_tracked(d, (130, top + 42), "CHAOLIMA", F_MONO(13, True), TEXT3, tracking=2)
    fmb = F_MONO(13, True)
    cw = sum(d.textlength(c, font=fmb) + 2 for c in "CHAOLIMA")
    d.text((130 + cw + 2, top + 39), "· 面试体感墙", font=F_REG(15), fill=TEXT3)


# ---------------- 0. 开场卡 ----------------
def make_hook():
    c = base()
    c = add_glow(c, 140, 260, 920, LIME, 0.13)
    c = add_glow(c, 1000, 1820, 820, RED, 0.07)
    d = ImageDraw.Draw(c)
    brand_row(c, d, 92)
    draw_tracked(d, (64, 408), "面试体感 · 大型吐槽现场", F_BOLD(34), LIME, tracking=5)
    d.text((52, 470), "面试体感，", font=F_BOLD(160), fill=CREAM, stroke_width=3, stroke_fill=CREAM)
    d.text((52, 650), "谁懂？", font=F_BOLD(236), fill=LIME, stroke_width=4, stroke_fill=LIME)
    d.text((64, 985), "面试官什么态度、流程拖多久、", font=F_REG(44), fill=TEXT2)
    d.text((64, 1050), "JD 和薪资差多少——把真实体感记下来。", font=F_REG(44), fill=TEXT2)

    red_bg, red_fg, red_bd = (255, 92, 69, 30), (255, 138, 117, 255), (255, 92, 69, 120)
    rows = [
        (["已读不回", "KPI面", "PUA打压", "白嫖方案"], 1170, [-3, 2, -2, 3]),
        (["压薪", "画大饼", "流程拖沓", "群面海面"], 1268, [2, -2, 3, -3]),
    ]
    for tags, y, angles in rows:
        x = 60
        for t, ang in zip(tags, angles):
            tile = pill_tile(t, F_BOLD(38), red_bg, red_fg, border=red_bd, pad_x=28, pad_y=16, angle=ang)
            c.paste(tile, (x, y + (8 if ang > 0 else 0)), tile)
            x += tile.width + 6

    d.text((64, 1640), "别憋着，往下看。", font=F_BOLD(56), fill=LIME)
    d.text((64, 1730), "匿名投稿 · 差评不删 · 手机 / 电脑 / 平板 都能看", font=F_REG(32), fill=TEXT3)
    c.save(os.path.join(OUT, "hook.png"))


# ---------------- 1/2. 字幕遮罩 ----------------
def make_caption(name, idx, line1, line2, small):
    grad = np.zeros((H, W, 4), dtype=np.uint8)
    for y in range(H):
        if y < 1100:
            a = 0
        else:
            a = int(min(228, (y - 1100) / 380 * 228))
        grad[y, :, :] = (10, 11, 13, a)
    ov = Image.fromarray(grad, "RGBA")
    d = ImageDraw.Draw(ov)
    d.text((72, 1352), idx, font=F_BOLD(34), fill=LIME)
    d.text((68, 1408), line1, font=F_BOLD(78), fill=CREAM, stroke_width=3, stroke_fill=(10, 11, 13, 235))
    d.text((68, 1506), line2, font=F_BOLD(78), fill=CREAM, stroke_width=3, stroke_fill=(10, 11, 13, 235))
    d.text((74, 1632), small, font=F_REG(34), fill=TEXT2)
    ov.save(os.path.join(OUT, name))


# ---------------- 3. 产品卡（真机截图） ----------------
def make_product():
    c = base()
    c = add_glow(c, 540, 1000, 980, LIME, 0.16)
    c = add_glow(c, 120, 120, 600, LIME, 0.08)
    d = ImageDraw.Draw(c)
    draw_tracked(d, (64, 82), "超离马 · 面试体感墙", F_BOLD(30), LIME, tracking=4)
    d.text((52, 132), "把真实体感，", font=F_BOLD(104), fill=CREAM, stroke_width=3, stroke_fill=CREAM)
    d.text((52, 254), "钉在墙上。", font=F_BOLD(104), fill=LIME, stroke_width=3, stroke_fill=LIME)

    # 手机壳 + 截图
    shot = Image.open(os.path.join(GEN, "site-mobile.png")).convert("RGB")
    sw, sh = shot.size
    new_w = 436
    new_h = int(sh * new_w / sw)
    shot = shot.resize((new_w, new_h), Image.LANCZOS)
    mask = Image.new("L", (new_w, new_h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, new_w - 1, new_h - 1], radius=42, fill=255)
    pad = 15
    fw, fh = new_w + pad * 2, new_h + pad * 2
    frame = Image.new("RGBA", (fw + 64, fh + 64), (0, 0, 0, 0))
    glow = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).rounded_rectangle([32 - 6, 32 - 6, 32 + fw + 6, 32 + fh + 6], radius=66, fill=(201, 242, 78, 95))
    glow = glow.filter(ImageFilter.GaussianBlur(26))
    frame.alpha_composite(glow)
    fd = ImageDraw.Draw(frame)
    fd.rounded_rectangle([32, 32, 32 + fw, 32 + fh], radius=58, fill=(26, 29, 35, 255), outline=(255, 255, 255, 42), width=2)
    frame.paste(shot, (32 + pad, 32 + pad), mask)
    c.paste(frame, ((W - frame.width) // 2, 424), frame)

    # 漂浮评分胶囊
    chips = [
        ("2.7 快逃", F_BOLD(40), (255, 92, 69, 38), (255, 138, 117, 255), (255, 92, 69, 120), 30, 470, -7),
        ("8.5 香", F_BOLD(40), (201, 242, 78, 32), LIME + (255,), (201, 242, 78, 130), 848, 560, 6),
        ("已读不回 ×13", F_BOLD(34), (255, 92, 69, 30), (255, 138, 117, 255), (255, 92, 69, 100), 22, 1150, 4),
        ("390 家公司库", F_BOLD(34), (20, 23, 28, 235), CREAM + (255,), (255, 255, 255, 40), 806, 1240, -4),
    ]
    for text, font, bg, fg, bd, x, y, ang in chips:
        tile = pill_tile(text, font, bg, fg, border=bd, pad_x=26, pad_y=15, angle=ang)
        c.paste(tile, (x, y), tile)

    center_text(d, 1530, "匿名投稿 · 差评不删 · 3 分钟写一条", F_BOLD(46), CREAM)
    center_text(d, 1608, "手机 · 电脑 · 平板 都能看", F_REG(34), TEXT2)
    draw_tracked(d, ((W - 520) // 2, 1672), "INTERVIEW-VIBE.APP.WORKBUDDY.HOST", F_MONO(21, True), TEXT3, tracking=1)
    c.save(os.path.join(OUT, "product.png"))


# ---------------- 4. 功能卡 ----------------
def make_features():
    c = base()
    c = add_glow(c, 960, 160, 760, LIME, 0.10)
    c = add_glow(c, 80, 1880, 700, RED, 0.05)
    d = ImageDraw.Draw(c)
    draw_tracked(d, (64, 104), "MORE THAN A WALL", F_MONO(24, True), LIME, tracking=4)
    d.text((54, 146), "不止是吐槽墙。", font=F_BOLD(98), fill=CREAM, stroke_width=3, stroke_fill=CREAM)
    d.text((64, 282), "四个入口，把一家公司看清楚。", font=F_REG(38), fill=TEXT2)

    cards = [
        ("墙", "体感墙", ["VIBE INDEX 体感温度计", "搜公司、岗位、部门、雷点"]),
        ("榜", "红黑榜", ["黑榜红榜 TOP6 + 单项奖", "分数全是面过的人打出来的"]),
        ("库", "公司库", ["390 家公司 · 22 个行业", "145 个岗位，按细分栏点选"]),
        ("写", "写评价", ["1–10 体感分 + 5 个分项", "实时预览，匿名发布", "发出后不可修改删除"]),
    ]
    cw, ch, gap = 474, 486, 24
    x0, y0 = 48, 392
    for i, (ch_char, title, lines) in enumerate(cards):
        cx = x0 + (i % 2) * (cw + gap)
        cy = y0 + (i // 2) * (ch + gap)
        d.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=34, fill=(20, 23, 28), outline=(255, 255, 255, 22), width=2)
        d.rounded_rectangle([cx + 34, cy + 34, cx + 34 + 92, cy + 34 + 92], radius=24, fill=LIME)
        f = F_BOLD(54)
        b = d.textbbox((0, 0), ch_char, font=f)
        d.text((cx + 34 + 46 - (b[2] - b[0]) / 2 - b[0], cy + 34 + 46 - (b[3] - b[1]) / 2 - b[1]), ch_char, font=f, fill=INK)
        d.text((cx + 36, cy + 152), title, font=F_BOLD(58), fill=CREAM)
        for j, ln in enumerate(lines):
            d.text((cx + 36, cy + 258 + j * 56), ln, font=F_REG(32), fill=TEXT2)

    center_text(d, 1530, "先查一查，再决定去不去。", F_BOLD(50), CREAM, stroke=2, stroke_fill=CREAM)
    center_text(d, 1616, "差评不删 · 你的三分钟，是下一个人的避雷针", F_REG(32), TEXT3)
    c.save(os.path.join(OUT, "features.png"))


# ---------------- 5. 结尾卡 ----------------
def make_end():
    c = base()
    c = add_glow(c, 540, 460, 900, LIME, 0.15)
    c = add_glow(c, 120, 1800, 760, RED, 0.06)
    d = ImageDraw.Draw(c)

    f_title = F_BOLD(262)
    widths = [d.textlength(ch, font=f_title) for ch in "超离马"]
    total = sum(widths) + 4
    x = (W - total) / 2
    for ch, color, wch in zip("超离马", [CREAM, CREAM, LIME], widths):
        d.text((x, 220), ch, font=f_title, fill=color, stroke_width=4, stroke_fill=color)
        x += wch + 2

    # 副标
    f_pill = F_BOLD(36)
    pill_text = "面试体感墙"
    pw, ph = text_w(d, pill_text, f_pill)
    sub_text = "匿名投稿  ·  差评不删  ·  真实面试体感"
    f_sub = F_REG(34)
    sw, _ = text_w(d, sub_text, f_sub)
    total_w = 36 + pw + 30 + sw
    sx = (W - total_w) / 2
    d.rounded_rectangle([sx, 566, sx + pw + 44, 566 + 64], radius=32, fill=LIME)
    b = d.textbbox((0, 0), pill_text, font=f_pill)
    d.text((sx + 22 - b[0], 566 + (64 - (b[3] - b[1])) / 2 - b[1]), pill_text, font=f_pill, fill=INK)
    b2 = d.textbbox((0, 0), sub_text, font=f_sub)
    d.text((sx + pw + 74 - b2[0], 566 + (64 - (b2[3] - b2[1])) / 2 - b2[1]), sub_text, font=f_sub, fill=CREAM)

    center_text(d, 672, "公司面完你，你来面它。", F_BOLD(78), CREAM, stroke=2, stroke_fill=CREAM)

    # 二维码白卡
    card_w, card_h = 330, 392
    cx, cy = (W - card_w) // 2, 838
    d.rounded_rectangle([cx, cy, cx + card_w, cy + card_h], radius=30, fill=(255, 255, 255))
    qr = make_qr(252)
    c.paste(qr, (cx + (card_w - 252) // 2, cy + 24))
    cap = "扫码开写 · 30 秒匿名投稿"
    f_cap = F_BOLD(22)
    b3 = d.textbbox((0, 0), cap, font=f_cap)
    d.text((cx + (card_w - (b3[2] - b3[0])) / 2 - b3[0], cy + 296), cap, font=f_cap, fill=INK)

    center_text(d, 1284, "interview-vibe.app.workbuddy.host", F_MONO(31, True), CREAM)
    center_text(d, 1690, "手机 · 电脑 · 平板 都能看", F_REG(36), TEXT2)
    center_text(d, 1762, "超离马 · 面试体感墙", F_REG(28), TEXT3)
    c.save(os.path.join(OUT, "end.png"))


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    make_hook()
    make_caption("caption_a.png", "01 · 面试现场", "面试官什么态度？", "流程拖多久？", "面试官迟到 / 全程看手机 / 疯狂打断")
    make_caption("caption_b.png", "02 · 面试之后", "JD 和薪资差多少？", "有没有回音？", "已读不回 / 压薪 / 画大饼 / 白嫖方案")
    make_product()
    make_features()
    make_end()
    print("cards done:", sorted(os.listdir(OUT)))
