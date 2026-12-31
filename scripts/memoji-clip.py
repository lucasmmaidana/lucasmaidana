"""Turns a green-screen memoji video (from Gemini) into the hub's animation.

    python3 scripts/memoji-clip.py VIDEO START END NAME [HEIGHT] [FADE]
        [--variant VIDEO START END SUFFIX [FADE | loopN | 0]]...

START and END are frame numbers (24 fps) of a stretch whose first and last
frames match, so it loops without a jump. When they only nearly match, FADE
blends the last FADE frames into the ones just before START (needs
START >= FADE), so the loop's end flows into its start.

A variant is a one-off clip that starts on the loop's first frame and ends
back on it (made from that frame with Gemini). Its last FADE frames (12 by
default) are blended into the loop's first frame, so the loop takes over
without a jump. A variant can instead loop on itself (loopN: its last N
frames blend into the ones just before its START) or end as it is (0), for
clips that hand over to each other, like the wall reaction's way in, hold
and way out. All clips share one crop, so the figure stays put when the
page switches between them. A variant made at another size or framing (say,
from a vertical first frame) is scaled and moved so its first frame lines up
with the loop's. Gemini also drifts in colour from one video to the next, so
each variant's colours are matched to the loop's: a per-channel gain and
offset fitted on the figure in the loop's first frame and the variant
video's first frame (frame 0, whatever START is). Stray specks (Gemini
sometimes draws debris) are dropped: only the figure, the biggest shape, is
kept. Writes:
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
    n = 5 if len(rest) > 4 and (rest[4].isdigit() or rest[4].startswith("loop")) else 4
    variants.append(rest[:n])
    args = args[:i] + rest[n:]
video, start, end, name = args[0], int(args[1]), int(args[2]), args[3]
H = int(args[4]) if len(args) > 4 else 560
fade = int(args[5]) if len(args) > 5 else 0
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


def frames_of(path, cache={}):
    if path in cache:  # several variants can come from one video
        return cache[path]
    tmp = tempfile.mkdtemp()
    subprocess.run(["ffmpeg", "-v", "error", "-i", path, f"{tmp}/%04d.png"], check=True)
    every = sorted(f for f in os.listdir(tmp) if f.endswith(".png"))
    cache[path] = lambda i: np.asarray(Image.open(f"{tmp}/{every[i]}").convert("RGB")).astype(np.float32)
    return cache[path]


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
first = load(start)
fh, fw = first.shape[:2]
green = first[2, 2].copy()  # the background, to fill around a moved variant
work = tempfile.mkdtemp()
cover = None


def keep(tag, i, rgba):
    """Writes a keyed frame to disk and grows the area the figure covers."""
    global cover
    a = rgba[..., 3]
    cover = a.copy() if cover is None else np.maximum(cover, a)
    Image.fromarray(rgba.clip(0, 255).astype(np.uint8), "RGBA").save(f"{work}/{tag}-{i:04d}.png")


def bbox(alpha):
    ys, xs = np.where(alpha > 128)
    return xs.min(), ys.min(), xs.max(), ys.max()


clips = [(f"hub-{name}", "loop", end - start)]
for i in range(start, end):
    x = load(i)
    k = i - start - (end - start - fade)
    if k >= 0:  # cross-fade towards the frames that lead into START
        t = (k + 1) / (fade + 1)
        x = x * (1 - t) + load(start - fade + k) * t
    keep("loop", i - start, key(x))

ref = key(first)
rb = bbox(ref[..., 3])
for n, spec in enumerate(variants):
    vload = frames_of(spec[0])
    vs, ve, suffix = int(spec[1]), int(spec[2]), spec[3]
    mode = spec[4] if len(spec) > 4 else "12"
    self_loop = mode.startswith("loop")
    vfade = int(mode[4:] if self_loop else mode)
    # Line the video's first frame (made from the loop's) up with the loop's:
    # same height, same feet. Works in the loop video's frame size.
    vb = bbox(key(vload(0))[..., 3])
    scale = (rb[3] - rb[1]) / (vb[3] - vb[1])
    ox = (rb[0] + rb[2]) / 2 - scale * (vb[0] + vb[2]) / 2
    oy = rb[3] - scale * vb[3]
    # Gemini's own first frames are off by a pixel or two: leave those alone.
    moved = abs(scale - 1) > 0.02 or abs(ox) > 6 or abs(oy) > 6 or vload(0).shape[:2] != (fh, fw)

    def place(x):
        if not moved:
            return x
        im = Image.fromarray(x.clip(0, 255).astype(np.uint8))
        im = im.transform((fw, fh), Image.AFFINE, (1 / scale, 0, -ox / scale, 0, 1 / scale, -oy / scale), Image.BICUBIC, fillcolor=tuple(int(c) for c in green))
        return np.asarray(im).astype(np.float32)

    # Colour: fit each channel of the variant's first frame to the loop's.
    v0 = key(place(vload(0)))
    m = (v0[..., 3] > 240) & (ref[..., 3] > 240)
    gain, off = [], []
    for c in range(3):
        g, o = np.polyfit(v0[..., c][m], ref[..., c][m], 1)
        gain.append(g)
        off.append(o)
    gain, off = np.array(gain), np.array(off)
    print(f"{suffix}: scale {scale:.3f}, shift {ox:.0f},{oy:.0f}; colour gain {np.round(gain, 3)}, offset {np.round(off, 1)}")
    for i in range(vs, ve):
        x = place(vload(i))
        k = i - vs - (ve - vs - vfade) if vfade else -1
        if k >= 0:
            t = (k + 1) / (vfade + 1)
            # into the frames that lead into its own START, or into the
            # loop's first frame
            x = x * (1 - t) + (place(vload(vs - vfade + k)) if self_loop else first) * t
        y = key(x)
        y[..., :3] = y[..., :3] * gain + off
        if k >= 0 and not self_loop:  # the end blends into the loop's own colours
            y[..., :3] = y[..., :3] * (1 - t) + key(x)[..., :3] * t
        keep(f"v{n}", i - vs, y)
    clips.append((f"hub-{name}-{suffix}", f"v{n}", ve - vs))

# One crop for every frame of every clip: the area the figure ever covers.
ys, xs = np.where(cover > 20)
box = (max(0, xs.min() - 6), max(0, ys.min() - 6), min(cover.shape[1], xs.max() + 6), min(cover.shape[0], ys.max() + 6))
w = round((box[2] - box[0]) * H / (box[3] - box[1]))
w += w % 2

for j, (out_name, tag, count) in enumerate(clips):
    tmp = tempfile.mkdtemp()
    for i in range(count):
        im = Image.open(f"{work}/{tag}-{i:04d}.png").crop(box).resize((w, H), Image.LANCZOS)
        if j == 0 and i == 0:
            im.save(os.path.join(root, "img/hub", name + ".webp"), quality=85, method=6)
        x = np.asarray(im).astype(np.float32)
        a = x[..., 3:4] / 255
        Image.fromarray(np.vstack([x[..., :3] * a, np.repeat(x[..., 3:4], 3, axis=2)]).clip(0, 255).astype(np.uint8)).save(f"{tmp}/p{i:04d}.png")
    out = os.path.join(root, "video", out_name + ".mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "24", "-i", f"{tmp}/p%04d.png", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "main", "-crf", "26", "-preset", "veryslow", "-movflags", "+faststart", "-an", out], check=True)
    print(f"{out}: {os.path.getsize(out) // 1024} KB, {w}x{H}, {count} frames")
print(f"img/hub/{name}.webp")
