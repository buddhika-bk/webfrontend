"""Builds the hero globe's textures from NASA's Black Marble 2016 map.
Source: https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144898/BlackMarble_2016_3km.jpg
Credit: NASA Earth Observatory (Joshua Stevens, Miguel Roman).
Usage:  python pack.py BlackMarble_2016_3km.jpg ../../public/images/earth
  lights.webp / lights-m.webp  city lights (grey)
  surface.webp                 R = land tone, G = clouds (generated), B = soft glow around cities
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((8192, 4096), Image.LANCZOS)
a = np.asarray(im, np.float32)
R, B = a[..., 0], a[..., 2]
lights = np.clip((R - 56) / 190, 0, 1) + np.clip((R - B * 0.98 - 5) / 110, 0, 1) * 0.6
lights = np.clip(lights, 0, 1)
img = lambda x: Image.fromarray((np.clip(x, 0, 1) * 255 + 0.5).astype(np.uint8))
# average + local peak, so single towns survive the downscale
L8 = img(lights)
avg = np.asarray(L8.resize((4096, 2048), Image.LANCZOS), np.float32) / 255
peak = lights.reshape(2048, 2, 4096, 2).max((1, 3))
L4 = img(np.clip(avg * 0.9 + peak * 0.4, 0, 1))
L4.save(f'{out}/lights.webp', quality=74, method=6)
L4.resize((2048, 1024), Image.LANCZOS).point(lambda v: min(255, int(v * 1.35))).save(f'{out}/lights-m.webp', quality=74, method=6)

W, H = 2048, 1024
land = np.asarray(img(np.where(lights > 0.04, 0.32, np.clip((B - 14) / 85, 0, 1))).filter(ImageFilter.MedianFilter(5)).resize((W, H), Image.LANCZOS), np.float32) / 255
g = L4.resize((W, H), Image.BOX)
ext = Image.new('L', (W + 128, H)); ext.paste(g, (64, 0)); ext.paste(g.crop((W - 64, 0, W, H)), (0, 0)); ext.paste(g.crop((0, 0, 64, H)), (W + 64, 0))
blur = lambda r: np.asarray(ext.filter(ImageFilter.GaussianBlur(r)).crop((64, 0, 64 + W, H)), np.float32) / 255
glow = np.clip(blur(3) * 1.3 + blur(9) * 1.5, 0, 1)

# seamless clouds: domain-warped noise sampled on the sphere
rng = np.random.default_rng(7); G = rng.random((64, 64, 64), np.float32)
def noise(p):
    i = np.floor(p).astype(int); f = (p - i).astype(np.float32); f = f * f * (3 - 2 * f); i &= 63; j = (i + 1) & 63
    r = 0
    for x in (0, 1):
        for y in (0, 1):
            for z in (0, 1):
                w = (f[0] if x else 1 - f[0]) * (f[1] if y else 1 - f[1]) * (f[2] if z else 1 - f[2])
                r = r + w * G[(j if x else i)[0], (j if y else i)[1], (j if z else i)[2]]
    return r
def fbm(p, n):
    s = t = 0; k = .5
    for _ in range(n):
        s = s + k * noise(p); t += k; k *= .55; p = p * 2.03 + 11.7
    return s / t
lon = (np.arange(W) + .5) / W * 2 * np.pi; lat = (0.5 - (np.arange(H) + .5) / H) * np.pi
lon, lat = np.meshgrid(lon, lat)
P = np.stack([np.cos(lat) * np.cos(lon), np.sin(lat) * 1.7, np.cos(lat) * np.sin(lon)]) * 2.4 + 20
q = np.stack([fbm(P + o, 4) for o in (0, 5.2, 9.1)]) - .5
c = fbm(P * 1.3 + q * 5.5, 7)
belt = 0.02 + 0.05 * np.cos(lat * 6) ** 2
clouds = np.clip((c + belt - 0.53) / 0.24, 0, 1) ** 1.3
Image.fromarray((np.stack([land, clouds, glow], -1) * 255).astype(np.uint8)).save(f'{out}/surface.webp', quality=80, method=6)
