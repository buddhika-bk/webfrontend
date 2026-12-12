"""
Generate src/styles/dashboard-skin.css: a dark-glass layer for the light dashboard pages.

It reads the dashboard stylesheets, finds every rule that sets a colour (backgrounds,
text, borders, svg fills) and re-emits it scoped under `.wpd` with a glass-theme
equivalent. Re-run after changing a dashboard stylesheet:

    python scripts/build-dashboard-skin.py
"""
import colorsys
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [
    'src/components/Layout/Sidebar.css',
    'src/screen/Pages/admin/AdminDashboard.css',
    'src/screen/Pages/admin/AdminUsers.css',
    *sorted(str(p.relative_to(ROOT)).replace('\\', '/') for p in (ROOT / 'src/screen/Pages/business').glob('*.css')),
    *sorted(str(p.relative_to(ROOT)).replace('\\', '/') for p in (ROOT / 'src/screen/Pages/personal').glob('*.css')),
]
OUT = ROOT / 'src/styles/dashboard-skin.css'

NAMED = {'white': (255, 255, 255), 'black': (0, 0, 0), '#fff': (255, 255, 255), '#000': (0, 0, 0)}
COLOR_RE = re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b')
COLOR_PROPS = {'color', 'background', 'background-color', 'background-image', 'border', 'border-color',
               'border-top', 'border-bottom', 'border-left', 'border-right', 'border-top-color',
               'border-bottom-color', 'border-left-color', 'border-right-color', 'outline', 'fill', 'stroke',
               'box-shadow'}
CONTAINER_HINT = re.compile(r'card|panel|modal|box|section|wrap|table|form|chip|item|tile|block|container|header|bar|sidebar|content', re.I)


def parse_color(tok):
    t = tok.lower()
    if t in NAMED:
        return (*NAMED[t], 1.0)
    if t.startswith('#'):
        h = t[1:]
        if len(h) in (3, 4):
            h = ''.join(c * 2 for c in h)
        r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return (r, g, b, a)
    nums = re.findall(r'[\d.]+%?', t)
    if len(nums) < 3:
        return None
    r, g, b = (float(n.rstrip('%')) * (2.55 if n.endswith('%') else 1) for n in nums[:3])
    a = float(nums[3].rstrip('%')) / (100 if nums[3].endswith('%') else 1) if len(nums) > 3 else 1.0
    return (r, g, b, a)


def hls(c):
    r, g, b, _ = c
    return colorsys.rgb_to_hls(r / 255, g / 255, b / 255)


def rgba(r, g, b, a):
    return f'rgba({round(r)},{round(g)},{round(b)},{round(a, 3)})'


def from_hls(h, l, s, a):
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return rgba(r * 255, g * 255, b * 255, a)


def map_bg(c):
    h, l, s = hls(c)
    a = c[3]
    if a < 0.04:
        return None
    if l > 0.88 and s < 0.3 or l > 0.96:
        return rgba(255, 255, 255, 0.09 * max(a, 0.6))           # white surfaces -> glass
    if l > 0.72:
        return from_hls(h, 0.56, min(1, s + 0.25), 0.16)            # pastel tints -> translucent tint
    if l < 0.22:
        return rgba(255, 255, 255, 0.08)                             # dark panels -> light glass
    return None                                                     # saturated (buttons) stay


def map_text(c):
    h, l, s = hls(c)
    if l > 0.85:
        return None                                                 # already light
    if s < 0.3:
        return '#eef3ff' if l < 0.42 else 'rgba(220,230,255,0.66)'  # neutral greys
    return from_hls(h, max(0.7, l), min(1, s + 0.1), 1)              # coloured text -> readable tint


def map_border(c):
    h, l, s = hls(c)
    if l > 0.7 and s < 0.5 or l > 0.85:
        return rgba(255, 255, 255, 0.18)
    if l < 0.3 and s < 0.3:
        return rgba(255, 255, 255, 0.14)
    return None


def map_value(prop, value):
    if 'var(' in value and not COLOR_RE.search(value):
        return None
    if prop == 'box-shadow':
        return '0 18px 44px -26px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)' if COLOR_RE.search(value) else None
    fn = map_text if prop in ('color', 'fill', 'stroke') else map_border if prop.startswith(('border', 'outline')) else map_bg
    changed = False

    def sub(m):
        nonlocal changed
        c = parse_color(m.group(0))
        if not c:
            return m.group(0)
        out = fn(c)
        if out is None:
            return m.group(0)
        changed = True
        return out

    new = COLOR_RE.sub(sub, value)
    return new if changed else None


def scope(selectors):
    out = []
    for sel in selectors.split(','):
        sel = sel.strip()
        if not sel or sel.startswith(('html', 'body', ':root', '@', 'from', 'to')) or re.match(r'^\d+%$', sel):
            return None
        out.append(f'.wpd {sel}')
    return ', '.join(out)


def strip_comments(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    return re.sub(r'@import\s+url\([^)]*\)[^;]*;|@(import|charset)[^;]*;', '', css)  # statement at-rules have no block


def rules(css):
    """Yield (prelude, body) for top-level rules and rules inside @media."""
    i, n = 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            break
        prelude = css[i:j].strip()
        depth, k = 1, j + 1
        while k < n and depth:
            depth += {'{': 1, '}': -1}.get(css[k], 0)
            k += 1
        body = css[j + 1:k - 1]
        if prelude.startswith('@media'):
            inner = list(rules(body))
            if inner:
                yield prelude, inner
        elif not prelude.startswith('@'):
            yield prelude, body
        i = k


def convert_rule(prelude, body):
    scoped = '.wpd' if prelude.strip() == ':root' else scope(prelude)
    if not scoped:
        return ''
    decls = []
    for d in body.split(';'):
        if ':' not in d:
            continue
        prop, val = d.split(':', 1)
        prop, val = prop.strip().lower(), val.replace('!important', '').strip()
        if prop.startswith('--'):
            c = COLOR_RE.search(val)
            if c:
                pc = parse_color(c.group(0))
                if pc:
                    h, l, s = hls(pc)
                    name = prop.lower()
                    if re.search(r'text|ink|dark|title|heading|fg|navy|slate', name):
                        nv = map_text(pc)
                    elif re.search(r'border|line|stroke', name):
                        nv = map_border(pc)
                    else:
                        nv = map_bg(pc) if l > 0.6 else map_text(pc) if l < 0.35 and s < 0.3 else None
                    if nv:
                        decls.append(f'{prop}: {nv}')
            continue
        if prop not in COLOR_PROPS:
            continue
        nv = map_value(prop, val)
        if nv:
            decls.append(f'{prop}: {nv} !important')
            if prop.startswith('background') and 'rgba(255,255,255,0.0' in nv and CONTAINER_HINT.search(prelude):
                decls.append('backdrop-filter: blur(16px) saturate(150%)')
                decls.append('-webkit-backdrop-filter: blur(16px) saturate(150%)')
    if not decls:
        return ''
    return f'{scoped} {{ ' + '; '.join(decls) + '; }\n'


def main():
    out = ['/* GENERATED by scripts/build-dashboard-skin.py — do not edit by hand. */\n',
           '/* Dark-glass equivalents of the light dashboard stylesheets, scoped under .wpd */\n']
    for src in SOURCES:
        css = strip_comments((ROOT / src).read_text(encoding='utf-8'))
        chunk = []
        for prelude, body in rules(css):
            if isinstance(body, list):
                inner = ''.join(convert_rule(p, b) for p, b in body if not isinstance(b, list))
                if inner:
                    chunk.append(f'{prelude} {{\n{inner}}}\n')
            else:
                chunk.append(convert_rule(prelude, body))
        text = ''.join(chunk)
        if text:
            out.append(f'\n/* ── {src} ── */\n{text}')
    OUT.write_text(''.join(out), encoding='utf-8')
    print(f'wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB) from {len(SOURCES)} files')


if __name__ == '__main__':
    main()
