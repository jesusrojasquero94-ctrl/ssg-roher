"""Builds the home hero background video from SSG Roher's real field photos.

Slow push-in / pan on each photo, cross-dissolves between shots, 1280x720 H.264.
Usage: python3 scripts/make-video.py  (reads assets-src/, writes docs/assets/roher-campo.mp4)
"""
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src"
OUT = ROOT / "docs" / "assets" / "roher-campo.mp4"
W, H, FPS = 1280, 720, 30
SHOT, FADE = 3.2, 0.8  # seconds per shot, cross-dissolve length

# (photo, start centre x, start centre y, end centre x, end centre y, start zoom, end zoom)
# Centres are fractions of the cropped area; the crop keeps away from the watermark corners.
SHOTS = [
    ("hero.webp", 0.50, 0.55, 0.46, 0.52, 1.00, 1.10),
    ("proyecto-12.webp", 0.48, 0.52, 0.54, 0.50, 1.04, 1.14),
    ("cta-band.webp", 0.40, 0.50, 0.50, 0.48, 1.00, 1.08),
    ("proyecto-13.webp", 0.50, 0.50, 0.46, 0.54, 1.10, 1.02),
    ("proyecto-lineas.webp", 0.52, 0.50, 0.46, 0.50, 1.02, 1.12),
    ("about.webp", 0.50, 0.42, 0.50, 0.52, 1.00, 1.08),
]


def load(name, margin):
    img = cv2.imread(str(SRC / name), cv2.IMREAD_COLOR)
    if img is None:
        sys.exit(f"cannot read {name}")
    h, w = img.shape[:2]
    # Trim the edges where the collage watermark (top-left) and label (bottom-right) live.
    mx, my = int(w * margin), int(h * margin)
    img = img[my:h - my, mx:w - mx]
    # Fit to 16:9 by cropping the long side.
    h, w = img.shape[:2]
    if w / h > W / H:
        nw = int(h * W / H)
        x0 = (w - nw) // 2
        img = img[:, x0:x0 + nw]
    else:
        nh = int(w * H / W)
        y0 = (h - nh) // 2
        img = img[y0:y0 + nh]
    return img


def frame(img, cx, cy, zoom):
    h, w = img.shape[:2]
    scale = (W / w) * zoom
    # Affine: scale about the chosen centre, then place that centre in the middle of the frame.
    px, py = cx * w, cy * h
    tx = W / 2 - px * scale
    ty = H / 2 - py * scale
    # Clamp so the frame never shows outside the photo.
    tx = min(0, max(W - w * scale, tx))
    ty = min(0, max(H - h * scale, ty))
    m = np.float32([[scale, 0, tx], [0, scale, ty]])
    return cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def ease(t):
    return t * t * (3 - 2 * t)


def shot_frames(spec):
    name, x0, y0, x1, y1, z0, z1 = spec
    margin = 0.0 if name in ("hero.webp", "cta-band.webp", "about.webp") else 0.12
    img = load(name, margin)
    n = int((SHOT + FADE) * FPS)
    for i in range(n):
        t = ease(i / (n - 1))
        yield frame(img, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t)


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "27", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", "-an", str(OUT),
    ]
    enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    fade_n = int(FADE * FPS)
    gens = [list(shot_frames(s)) for s in SHOTS]
    # Close the loop: the tail of the last shot dissolves into the head of the first.
    total = 0
    for k, frames in enumerate(gens):
        body = frames[fade_n:-fade_n] if k else frames[fade_n:-fade_n]
        for f in body:
            enc.stdin.write(f.tobytes()); total += 1
        nxt = gens[(k + 1) % len(gens)]
        for i in range(fade_n):
            a = ease((i + 1) / (fade_n + 1))
            f = cv2.addWeighted(frames[-fade_n + i], 1 - a, nxt[i], a, 0)
            enc.stdin.write(f.tobytes()); total += 1
    enc.stdin.close()
    enc.wait()
    # Poster frame = first frame of the loop.
    cv2.imwrite(str(OUT.with_suffix(".jpg")), gens[0][fade_n], [cv2.IMWRITE_JPEG_QUALITY, 82])
    print(f"{OUT} · {total / FPS:.1f}s · {OUT.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
