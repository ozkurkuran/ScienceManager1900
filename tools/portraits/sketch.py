"""Turns a portrait photo or engraving into a pencil-sketch SVG (vector, no raster)."""
from __future__ import annotations
import cv2
import numpy as np

W, H = 240, 300  # output viewBox
CASCADES = ["haarcascade_frontalface_default.xml", "haarcascade_frontalface_alt2.xml", "haarcascade_profileface.xml"]


EYES = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_eye.xml")


def has_eyes(gray: np.ndarray, box) -> bool:
    x, y, w, h = box
    top = gray[y : y + int(h * 0.62), x : x + w]
    return len(EYES.detectMultiScale(top, 1.08, 3, minSize=(max(8, w // 10),) * 2)) >= 1


def find_face(gray: np.ndarray):
    """Largest frontal or profile face; frontal hits must show an eye, which weeds out textures."""
    best = None
    for name in CASCADES:
        det = cv2.CascadeClassifier(cv2.data.haarcascades + name)
        for neighbours in (8, 5):
            for flip in (False, True):
                img = cv2.flip(gray, 1) if flip else gray
                for (x, y, w, h) in det.detectMultiScale(img, 1.1, neighbours, minSize=(max(40, gray.shape[1] // 12),) * 2):
                    if flip:
                        x = gray.shape[1] - x - w
                    box = (x, y, w, h)
                    if "profile" not in name and not has_eyes(gray, box):
                        continue
                    if best is None or w * h > best[2] * best[3]:
                        best = box
            if best:
                return best
    return None


def crop_portrait(img: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    ih, iw = gray.shape
    face = find_face(gray)
    if face:
        x, y, w, h = face
        cw = w * 2.1
        ch = cw * H / W
        cx, cy = x + w / 2, y + h * 0.62
    else:  # no face found: upper centre of the picture
        cw = min(iw, ih * W / H * 0.9)
        ch = cw * H / W
        cx, cy = iw / 2, ch * 0.5
    x0 = int(round(cx - cw / 2)); y0 = int(round(cy - ch / 2))
    pad = int(max(cw, ch))
    padded = cv2.copyMakeBorder(img, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(235, 235, 235))
    crop = padded[y0 + pad : y0 + pad + int(ch), x0 + pad : x0 + pad + int(cw)]
    return cv2.resize(crop, (W * 2, H * 2), interpolation=cv2.INTER_AREA)


def drop_frames(mask: np.ndarray) -> np.ndarray:
    """Erase strokes that hug the border or run straight across it (photo frames, mounts, edges)."""
    h, w = mask.shape
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    out = mask.copy()
    m = int(min(h, w) * 0.05)
    for i in range(1, n):
        x, y, bw, bh, area = stats[i]
        touches = x <= m or y <= m or x + bw >= w - m or y + bh >= h - m
        long_thin = max(bw, bh) > 0.35 * min(h, w) and area < 0.25 * bw * bh
        if (touches and long_thin) or (touches and area < 0.002 * h * w):
            out[lab == i] = 0
    return out


def contours_to_path(mask: np.ndarray, eps: float, min_area: float) -> str:
    cnts, hier = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    for c in cnts:
        if cv2.contourArea(c) < min_area:
            continue
        a = cv2.approxPolyDP(c, eps, True)[:, 0, :] / 2.0  # back to the 240x300 box
        if len(a) < 3:
            continue
        pts = " ".join(f"{p[0]:.1f} {p[1]:.1f}" if i == 0 else f"{p[0]:.1f} {p[1]:.1f}" for i, p in enumerate(a))
        out.append("M" + pts.replace(" ", " ", 1) + "Z")
    return "".join(out)


def sketch_svg(img: np.ndarray) -> str:
    crop = crop_portrait(img)
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    gray = cv2.createCLAHE(2.0, (6, 6)).apply(gray)
    smooth = cv2.bilateralFilter(gray, 7, 40, 7)
    inv = 255 - smooth
    blur = cv2.GaussianBlur(inv, (0, 0), 9)
    dodge = np.clip(smooth.astype(np.float32) * 256.0 / (255.0 - blur.astype(np.float32) + 1), 0, 255).astype(np.uint8)
    # vignette: sketch fades towards the edges like a drawn study
    yy, xx = np.mgrid[0:dodge.shape[0], 0:dodge.shape[1]]
    d = np.sqrt(((xx - dodge.shape[1] / 2) / (dodge.shape[1] * 0.47)) ** 2 + ((yy - dodge.shape[0] * 0.5) / (dodge.shape[0] * 0.52)) ** 2)
    fade = np.clip((1.05 - d) / 0.35, 0, 1)
    dodge = (255 - (255 - dodge) * fade).astype(np.uint8)
    dodge = cv2.GaussianBlur(dodge, (0, 0), 1.2)
    layers = []
    for thr, col, op in ((205, "#7d6f5f", 0.40), (150, "#4a3f35", 0.70), (95, "#1f1a16", 1.0)):
        mask = (dodge < thr).astype(np.uint8) * 255
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        mask = drop_frames(mask)
        d = contours_to_path(mask, 1.1, 14)
        if d:
            layers.append(f'<path fill="{col}" fill-opacity="{op}" fill-rule="evenodd" d="{d}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">' + "".join(layers) + "</svg>"
