#!/usr/bin/env python3
"""用 ffmpeg 合成宣传片：开场卡 + 两段生成镜头 + 产品卡 + 功能卡 + 结尾卡，叠加字幕与配乐"""
import os
import subprocess
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN = os.path.join(ROOT, "assets/gen")
CARDS = os.path.join(GEN, "cards")
TMP = "/tmp/chaolima_video"
FF = imageio_ffmpeg.get_ffmpeg_exe()
os.makedirs(TMP, exist_ok=True)

V = ["-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", "30", "-an"]


def run(args):
    cmd = [FF, "-y", "-hide_banner", "-loglevel", "error"] + args
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("ffmpeg failed:\n" + " ".join(cmd) + "\n" + r.stderr[-1500:])


def still(img, frames, dur, zoom_expr, fade_in, fade_out, out):
    vf = (
        "zoompan=z='" + zoom_expr + "':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=" + str(frames) +
        ":s=1080x1920:fps=30,"
        "fade=t=in:st=0:d=" + str(fade_in) + ","
        "fade=t=out:st=" + str(round(dur - fade_out, 3)) + ":d=" + str(fade_out) + ","
        "format=yuv420p"
    )
    run(["-i", img, "-vf", vf, "-frames:v", str(frames)] + V + [out])


def clip_with_caption(clip, caption, dur, out):
    fc = (
        "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30[bg];"
        "[1:v]format=rgba[ov];"
        "[bg][ov]overlay=0:0:shortest=1,format=yuv420p,"
        "fade=t=in:st=0:d=0.3,fade=t=out:st=" + str(round(dur - 0.3, 3)) + ":d=0.3[v]"
    )
    run(["-t", str(dur), "-i", clip, "-loop", "1", "-t", str(dur), "-i", caption,
         "-filter_complex", fc, "-map", "[v]", "-t", str(dur)] + V + [out])


# 0) 开场卡 2.5s
still(os.path.join(CARDS, "hook.png"), 75, 2.5, "min(zoom+0.0006,1.05)", 0.3, 0.3, os.path.join(TMP, "seg0.mp4"))
# 1) 面试现场 5.0s
clip_with_caption(os.path.join(GEN, "clip-interview.mp4"), os.path.join(CARDS, "caption_a.png"), 5.0, os.path.join(TMP, "seg1.mp4"))
# 2) 走出大楼 5.0s
clip_with_caption(os.path.join(GEN, "clip-walkout.mp4"), os.path.join(CARDS, "caption_b.png"), 5.0, os.path.join(TMP, "seg2.mp4"))
# 3) 产品卡 5.0s
still(os.path.join(CARDS, "product.png"), 150, 5.0, "min(zoom+0.00035,1.055)", 0.3, 0.3, os.path.join(TMP, "seg3.mp4"))
# 4) 功能卡 3.5s
still(os.path.join(CARDS, "features.png"), 105, 3.5, "min(zoom+0.0004,1.045)", 0.25, 0.25, os.path.join(TMP, "seg4.mp4"))
# 5) 结尾卡 4.0s
still(os.path.join(CARDS, "end.png"), 120, 4.0, "min(zoom+0.0003,1.035)", 0.3, 0.5, os.path.join(TMP, "seg5.mp4"))

# 拼接
lst = os.path.join(TMP, "list.txt")
with open(lst, "w") as f:
    for i in range(6):
        f.write("file '%s'\n" % os.path.join(TMP, "seg%d.mp4" % i))
run(["-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", os.path.join(TMP, "noaudio.mp4")])

# 混入配乐
out = os.path.join(ROOT, "assets", "promo-chaolima.mp4")
run(["-i", os.path.join(TMP, "noaudio.mp4"), "-i", os.path.join(GEN, "music.wav"),
     "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "44100",
     "-t", "25.0", "-movflags", "+faststart", out])
print("built", out, round(os.path.getsize(out) / 1024 / 1024, 2), "MB")
