"""Turns a green-screen memoji video (from Gemini) into the hub's animation.

    python3 scripts/memoji-clip.py VIDEO START END NAME [HEIGHT] [FADE]
        [--variant VIDEO START END SUFFIX [FADE]]...

START and END are frame numbers (24 fps) of a stretch whose first and last
frames match, so it loops without a jump. When they only nearly match, FADE
blends the last FADE frames into the ones just before START (needs
START >= FADE), so the loop's end flows into its start.

A variant is a one-off clip that starts on the loop's first frame and ends
back on it (made from that frame with Gemini). Its last FADE frames (12 by
default) are blended into the loop's first frame, so the loop takes over
without a jump. All clips share one crop, so the figure stays put when the
page switches between them. Stray specks (Gemini sometimes draws debris) are
dropped: only the figure, the biggest shape, is kept. Writes:
  video/hub-NAME.mp4         the loop: H.264, premultiplied colour on top,
                             alpha as grey below (recombined in WebGL)
  video/hub-NAME-SUFFIX.mp4  each variant, packed the same way
  img/hub/NAME.webp          the loop's first frame, transparent (shown until
                             the animation starts, and with reduced motion)
Needs ffmpeg, Pillow, numpy and scipy.
"""
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage

args = sys.argv[1:]
variants = []
while "--variant" in args:
    i = args.index("--variant")
    rest = args[i + 1:]
    n = 5 if len(rest) > 4 and rest[4].isdigit() else 4
    variants.append(rest[:n])
    args = args[:i] + rest[n:]
video, start, end, name = args[0], int(args[1]), int(args[2]), args[3]
H = int(args[4]) if len(args) > 4 else 560
fade = int(args[5]) if len(args) > 5 else 0
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


def frames_of(path):
    tmp = tempfile.mkdtemp()
    subprocess.run(["ffmpeg", "-v", "error", "-i", path, f"{tmp}/%04d.png"], check=True)
    every = sorted(f for f in os.listdir(tmp) if f.endswith(".png"))
    return lambda i: np.asarray(Image.open(f"{tmp}/{every[i]}").convert("RGB")).astype(np.float32)


def key(x):
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    dom = g - np.maximum(r, b)  # how much greener than the other channels
    alpha = np.clip(1 - (dom - 25) / 55, 0, 1)  # dom < 25 opaque, > 80 clear
    x = x.copy()
    x[..., 1] = np.where(dom > 0, np.maximum(r, b), g)  # despill the green fringe
    # Keep the biggest shape (the figure) and drop specks around it.
    labels, n = ndimage.label(ndimage.binary_dilation(alpha > 0.1, iterations=3))
    if n > 1:
        sizes = ndimage.sum(alpha > 0.1, labels, range(1, n + 1))
        alpha = alpha * (labels == 1 + int(np.argmax(sizes)))
    return np.dstack([x, alpha * 255])


load = frames_of(video)
loop = []
for i in range(start, end):
    x = load(i)
    k = i - start - (end - start - fade)
    if k >= 0:  # cross-fade towards the frames that lead into START
        t = (k + 1) / (fade + 1)
        x = x * (1 - t) + load(start - fade + k) * t
    loop.append(key(x))
first = load(start)

clips = [(f"hub-{name}", loop)]
for spec in variants:
    vload = frames_of(spec[0])
    vs, ve, suffix = int(spec[1]), int(spec[2]), spec[3]
    vfade = int(spec[4]) if len(spec) > 4 else 12
    out = []
    for i in range(vs, ve):
        x = vload(i)
        k = i - vs - (ve - vs - vfade)
        if k >= 0:  # cross-fade into the loop's first frame
            t = (k + 1) / (vfade + 1)
            x = x * (1 - t) + first * t
        out.append(key(x))
    clips.append((f"hub-{name}-{suffix}", out))

# One crop for every frame of every clip: the area the figure ever covers.
cover = np.stack([fr[..., 3] for _, c in clips for fr in c]).max(0)
ys, xs = np.where(cover > 20)
box = (max(0, xs.min() - 6), max(0, ys.min() - 6), min(cover.shape[1], xs.max() + 6), min(cover.shape[0], ys.max() + 6))
w = round((box[2] - box[0]) * H / (box[3] - box[1]))
w += w % 2

for j, (out_name, frames) in enumerate(clips):
    tmp = tempfile.mkdtemp()
    for i, fr in enumerate(frames):
        im = Image.fromarray(fr.clip(0, 255).astype(np.uint8), "RGBA").crop(box).resize((w, H), Image.LANCZOS)
        if j == 0 and i == 0:
            im.save(os.path.join(root, "img/hub", name + ".webp"), quality=85, method=6)
        x = np.asarray(im).astype(np.float32)
        a = x[..., 3:4] / 255
        Image.fromarray(np.vstack([x[..., :3] * a, np.repeat(x[..., 3:4], 3, axis=2)]).clip(0, 255).astype(np.uint8)).save(f"{tmp}/p{i:04d}.png")
    out = os.path.join(root, "video", out_name + ".mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "24", "-i", f"{tmp}/p%04d.png", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "main", "-crf", "26", "-preset", "veryslow", "-movflags", "+faststart", "-an", out], check=True)
    print(f"{out}: {os.path.getsize(out) // 1024} KB, {w}x{H}, {len(frames)} frames")
print(f"img/hub/{name}.webp")
