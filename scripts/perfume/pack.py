"""Packs the rendered perfume film into public/images/demo/perfume (webp). Usage: python pack.py <renderDir>
renderDir holds f00..f95.png and p_<bottle>.png from bottle.js, and set/<plate>-2184x1040.rgba from set.cjs."""
import os
import sys
from PIL import Image, ImageFilter

src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'images', 'demo', 'perfume')
W, H = 2184, 1040
U = H / 7.2                      # pixels per world unit in the plates
FOOT = 5.43 / 5.65               # where the bottle's foot sits in its own picture
for d in ('', 'l', 's'):
    os.makedirs(os.path.join(out, d), exist_ok=True)


def save(img, name, q=82):
    img.save(os.path.join(out, name + '.webp'), 'WEBP', quality=q, alpha_quality=88, method=6)


def plate(n):
    with open(f'{src}/set/{n}-{W}x{H}.rgba', 'rb') as f:
        return Image.frombytes('RGBA', (W, H), f.read())


for i in range(96):
    im = Image.open(f'{src}/f{i:02d}.png').convert('RGBA')
    save(im, f'l/f{i:02d}', 78)
    save(im.resize((300, 652), Image.LANCZOS), f's/f{i:02d}', 76)

for n in ('amber', 'dusk'):
    save(plate(n).convert('RGB'), n, 80)
    save(plate(n + '-wood'), n + '-wood', 82)

shots = {k: Image.open(f'{src}/p_{k}.png').convert('RGBA') for k in ('soleil', 'blanc', 'noir', 'rose', 'vert')}
for k, im in shots.items():
    save(im.resize((480, 1043), Image.LANCZOS), k, 84)
shots['lumiere'] = Image.open(f'{src}/f00.png').convert('RGBA')

# bag pictures: the bottle on black
for k, im in shots.items():
    card = Image.new('RGBA', (600, 700), (9, 7, 6, 255))
    glow = Image.new('RGBA', (600, 700), (0, 0, 0, 0))
    glow.paste((120, 66, 26, 120), (140, 180, 460, 620))
    card.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    b = im.resize((285, 619), Image.LANCZOS)
    card.alpha_composite(b, (158, 34))
    save(card.convert('RGB'), 'card-' + k, 84)

# gift picture: all five standing in the amber set
scene = plate('amber')
wood = plate('amber-wood').transform((W, H), Image.AFFINE, (1, 0, -330, 0, 1, 14), Image.BICUBIC)
scene.alpha_composite(wood)
h = 560
w = round(h * 2.6 / 5.65)
for k, x, y in (('vert', 1180, 850), ('rose', 1790, 850), ('blanc', 1330, 884), ('noir', 1645, 884), ('soleil', 1488, 922)):
    b = shots[k].resize((w, h), Image.LANCZOS)
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sh.paste((40, 14, 2, 170), (x - 96, y - 14, x + 130, y + 12))
    scene.alpha_composite(sh.filter(ImageFilter.GaussianBlur(13)))
    scene.alpha_composite(b, (x - w // 2, round(y - h * FOOT)))
save(scene.convert('RGB'), 'card-set-wide', 82)
save(scene.convert('RGB').crop((1488 - 420, 60, 1488 + 420, 1040)).resize((600, 700), Image.LANCZOS), 'card-set', 84)
for n in ('amber', 'dusk'):
    print(n, 'top colour', plate(n).convert('RGB').resize((1, 20)).getpixel((0, 1)))
