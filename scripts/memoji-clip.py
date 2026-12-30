"""Turns a green-screen memoji video (from Gemini) into the hub's animation.

    python3 scripts/memoji-clip.py VIDEO START END NAME [HEIGHT] [FADE]

START and END are frame numbers (24 fps) of a stretch whose first and last
frames match, so it loops without a jump. When they only nearly match, FADE
blends the last FADE frames into the ones just before START (needs
START >= FADE), so the loop's end flows into its start. Writes:
  video/hub-NAME.mp4   H.264, premultiplied colour on top, alpha as grey below
                       (the hub page recombines them in WebGL)
  img/hub/NAME.webp    the loop's first frame, transparent (shown until the
                       animation starts, and to anyone who prefers less motion)
Needs ffmpeg, Pillow and numpy.
"""
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

video, start, end, name = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
H = int(sys.argv[5]) if len(sys.argv) > 5 else 560
fade = int(sys.argv[6]) if len(sys.argv) > 6 else 0
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
tmp = tempfile.mkdtemp()
subprocess.run(["ffmpeg", "-v", "error", "-i", video, f"{tmp}/%04d.png"], check=True)
every = sorted(f for f in os.listdir(tmp) if f.endswith(".png"))
names = every[start:end]
load = lambda f: np.asarray(Image.open(f"{tmp}/{f}").convert("RGB")).astype(np.float32)

frames = []
for i, f in enumerate(names):
    x = load(f)
    k = i - (len(names) - fade)
    if k >= 0:  # cross-fade towards the frames that lead into START
        t = (k + 1) / (fade + 1)
        x = x * (1 - t) + load(every[start - fade + k]) * t
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    dom = g - np.maximum(r, b)  # how much greener than the other channels
    alpha = np.clip(1 - (dom - 25) / 55, 0, 1)  # dom < 25 opaque, > 80 clear
    x[..., 1] = np.where(dom > 0, np.maximum(r, b), g)  # despill the green fringe
    frames.append(np.dstack([x, alpha * 255]))

# One crop for every frame: the area the figure covers at any moment.
cover = np.stack([fr[..., 3] for fr in frames]).max(0)
ys, xs = np.where(cover > 20)
box = (max(0, xs.min() - 6), max(0, ys.min() - 6), min(cover.shape[1], xs.max() + 6), min(cover.shape[0], ys.max() + 6))
w = round((box[2] - box[0]) * H / (box[3] - box[1]))
w += w % 2

packed = []
for i, fr in enumerate(frames):
    im = Image.fromarray(fr.clip(0, 255).astype(np.uint8), "RGBA").crop(box).resize((w, H), Image.LANCZOS)
    if i == 0:
        im.save(os.path.join(root, "img/hub", name + ".webp"), quality=85, method=6)
    x = np.asarray(im).astype(np.float32)
    a = x[..., 3:4] / 255
    top = x[..., :3] * a
    bottom = np.repeat(x[..., 3:4], 3, axis=2)
    Image.fromarray(np.vstack([top, bottom]).clip(0, 255).astype(np.uint8)).save(f"{tmp}/p{i:04d}.png")

out = os.path.join(root, "video", f"hub-{name}.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "24", "-i", f"{tmp}/p%04d.png", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "main", "-crf", "26", "-preset", "veryslow", "-movflags", "+faststart", "-an", out], check=True)
print(f"{out}: {os.path.getsize(out) // 1024} KB, {w}x{H}; img/hub/{name}.webp")
