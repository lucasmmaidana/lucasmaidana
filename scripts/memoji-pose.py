"""Turns green-screen stills of a memoji (from Gemini) into poses for the hub.

    python3 scripts/memoji-pose.py NAME IMAGE POSE [IMAGE POSE]... [--mirror POSE]

Each IMAGE is keyed like the animations (scripts/memoji-clip.py) and lined up
with the loop's first frame, img/hub/NAME.webp: scaled so the head is as wide,
the head over the head and the feet on the same floor. Gemini frames each
still its own way, so all the poses of one figure share the average scale.
--mirror flips a pose left to right (say, to push the wall on the other side).
Writes img/hub/NAME-POSE.webp, cropped to the figure, and prints where each
sits over the figure's box, in % of its width and height, for scripts/hub.mjs.
Needs Pillow, numpy and scipy.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

args = sys.argv[1:]
mirror = set()
while "--mirror" in args:
    i = args.index("--mirror")
    mirror.add(args[i + 1])
    del args[i : i + 2]
name, pairs = args[0], list(zip(args[1::2], args[2::2]))
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


def key(x):
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    dom = g - np.maximum(r, b)
    alpha = np.clip(1 - (dom - 25) / 55, 0, 1)
    x = x.copy()
    x[..., 1] = np.where(dom > 0, np.maximum(r, b), g)  # despill
    labels, n = ndimage.label(ndimage.binary_dilation(alpha > 0.1, iterations=3))
    if n > 1:  # keep the figure, drop specks
        sizes = ndimage.sum(alpha > 0.1, labels, range(1, n + 1))
        alpha = alpha * (labels == 1 + int(np.argmax(sizes)))
    return x, alpha


def measure(alpha):
    """The figure's top and bottom, and its head's centre and width (the
    top 16% of its height, above where the hands usually reach)."""
    ys, xs = np.where(alpha > 0.5)
    top, bottom = ys.min(), ys.max()
    hx = np.where(alpha[top : top + int((bottom - top) * 0.16)] > 0.5)[1]
    return top, bottom, hx.mean(), np.percentile(hx, 98) - np.percentile(hx, 2)


still = np.asarray(Image.open(os.path.join(root, "img/hub", name + ".webp")).convert("RGBA")).astype(np.float32)
H, W = still.shape[:2]
_, floor, head_x, head_w = measure(still[..., 3] / 255)

poses = []
for path, pose in pairs:
    im = Image.open(path).convert("RGB")
    if pose in mirror:
        im = ImageOps.mirror(im)
    colour, alpha = key(np.asarray(im).astype(np.float32))
    poses.append((pose, colour, alpha, measure(alpha)))
scale = np.mean([head_w / m[3] for *_, m in poses])

place = {}
for pose, colour, alpha, (top, bottom, hx, hw) in poses:
    ys, xs = np.where(alpha > 0.02)
    l, r, t, b = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    out = Image.fromarray(np.dstack([colour, alpha * 255])[t:b, l:r].clip(0, 255).astype(np.uint8), "RGBA")
    w, h = round((r - l) * scale), round((b - t) * scale)
    out.resize((w, h), Image.LANCZOS).save(os.path.join(root, "img/hub", f"{name}-{pose}.webp"), quality=86, method=6)
    x0 = head_x - (hx - l) * scale
    y0 = floor - (bottom - t) * scale
    place[pose] = {"left": round(x0 / W * 100, 2), "top": round(y0 / H * 100, 2), "width": round(w / W * 100, 2), "height": round(h / H * 100, 2)}
    print(f"img/hub/{name}-{pose}.webp: {w}x{h}, {os.path.getsize(os.path.join(root, 'img/hub', f'{name}-{pose}.webp')) // 1024} KB")
print(f"scale {scale:.3f}")
print(json.dumps(place))
