"""Cleans the rendered pictures and saves them as WebP for the website"""
import sys, glob, os, numpy as np
from PIL import Image

def clean(path):
    a = np.asarray(Image.open(path)).astype(np.float32) / 255
    rgb, alpha = a[..., :3], a[..., 3:]
    # The floor only gives a shadow: black, and as strong as it makes a white page darker.
    # Solid pixels are the object itself and stay as they are.
    solid = np.clip((alpha - .86) / .13, 0, 1); solid = solid * solid * (3 - 2 * solid)
    shadow = np.clip(alpha - (rgb * alpha).mean(-1, keepdims=True), 0, 1)
    out = shadow + (alpha - shadow) * solid
    color = rgb * alpha * solid / np.maximum(out, 1e-4)
    # Shadows fade out before the edge of the picture
    h, w = alpha.shape[:2]; y, x = np.mgrid[0:h, 0:w]
    near = np.minimum(np.minimum(x, w - 1 - x) / (w * .14), np.minimum(y, h - 1 - y) / (h * .14)).clip(0, 1)[..., None]; near = near * near * (3 - 2 * near)
    out *= near + (1 - near) * solid
    return Image.fromarray((np.concatenate([color.clip(0, 1), out], -1) * 255 + .5).astype(np.uint8))

for name in sys.argv[1:] or [os.path.basename(p)[:-4] for p in sorted(glob.glob('/tmp/gym/*.png'))]:
    a = clean(f'/tmp/gym/{name}.png'); path = f'../public/images/{name}.webp'
    a.save(path, quality=88, alpha_quality=92, method=6); print(name, a.size, os.path.getsize(path) // 1024, 'KB')
