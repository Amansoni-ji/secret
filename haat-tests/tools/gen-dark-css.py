#!/usr/bin/env python3
"""Regenerates the website's admin dark-mode block in haat/styles.css.

Every rule that sets a colour (outside the storefront .sf, print and the dark block itself) gets a
dark copy under html[data-theme=dark], with each colour mapped: light surfaces become dark surfaces
(order kept, so cards stay a step lighter than the page), dark text becomes light text, tinted badge
colours keep their hue with lightness flipped. Hand-tuned rules live after the generated block, between
/* DARK:HAND */ and /* DARK:END */, and are kept as they are.
Usage: python3 haat-tests/tools/gen-dark-css.py   (run from the repo root, then check screenshots)
"""
import re, colorsys, pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'haat' / 'styles.css'
css = P.read_text()
GS, HS, END = '/* DARK:GEN */', '/* DARK:HAND */', '/* DARK:END */'
if GS in css:
    head, rest = css.split(GS, 1); gen_old, rest = rest.split(HS, 1); hand, tail = rest.split(END, 1)
else:
    head, hand, tail = css, '\n', '\n'
SKIP_SEL = re.compile(r'(^|[\s,>+~(])\.sf\b|#pslip|\.lp|\.band|\.lpft|\.shero|\.auth\b|\.acard|^\.tb\b|^\.tsrch|^\.tbic|^\.tbacc|\.av\b|^\.savebar|^\.setx-tb|\.setx-t\b')
KEEP = {'--top', '--brand', '--viz', '--viz2', '--hd', '--bd', '--r'}
HEX = re.compile(r'#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b')

def mapL(L, s):
    if s >= 0.18:                      # tinted colours: flip lightness, keep hue
        return min(0.86, max(0.16, 1 - L))
    if L >= 0.9:  return 0.07 + (L - 0.9) / 0.1 * 0.065     # surfaces: page .07 .. card .135
    if L >= 0.5:  return 0.42 - (L - 0.5) / 0.4 * 0.2       # borders/mid greys: .42 .. .22
    return 0.95 - L * 0.6                                   # text: #303030 -> light

def mapc(m):
    h = m.group(1)
    if len(h) in (3, 4): h = ''.join(c * 2 for c in h)
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)); a = h[6:8]
    H, L, S = colorsys.rgb_to_hls(r, g, b); L2 = mapL(L, S)
    if a and S < 0.18:                 # translucent greys: shadows and scrims stay black, white highlights stay faint white
        return '#' + h if L < 0.5 else '#ffffff' + ('14' if int(a, 16) > 0x14 else a)
    r, g, b = colorsys.hls_to_rgb(H, L2, S)
    return '#%02x%02x%02x' % tuple(round(x * 255) for x in (r, g, b)) + a

def blocks(text):
    """yields (prelude, body) at top level"""
    i, n, out = 0, len(text), []
    while i < n:
        j = text.find('{', i)
        if j < 0: break
        pre = text[i:j].strip(); d, k = 1, j + 1
        while d and k < n:
            d += {'{': 1, '}': -1}.get(text[k], 0); k += 1
        out.append((pre, text[j + 1:k - 1])); i = k
    return out

def gen(text, wrap=None):
    out = []
    for pre, body in blocks(text):
        if pre.startswith('@media'):
            if 'print' in pre: continue
            inner = gen(body)
            if inner: out.append(pre + '{' + ''.join(inner) + '}')
            continue
        if pre.startswith('@'): continue
        sels = [s.strip() for s in pre.split(',')]
        if any(SKIP_SEL.search(s) for s in sels): continue
        decls = [d.strip() for d in body.split(';') if d.strip()]
        if pre == ':root':
            dd = [d for d in decls if d.split(':')[0].strip() not in KEEP and HEX.search(d)]
            dd = [d.split(':', 1)[0] + ':' + HEX.sub(mapc, d.split(':', 1)[1]) for d in dd]
            if dd: out.append('html[data-theme=dark]{color-scheme:dark;' + ';'.join(dd) + '}')
            continue
        dd = [d for d in decls if HEX.search(d) and not d.lstrip().startswith('--') and 'url(' not in d]
        if not dd: continue
        dd = [d.split(':', 1)[0] + ':' + HEX.sub(mapc, d.split(':', 1)[1]) for d in dd]
        ns = ','.join('html[data-theme=dark] ' + s for s in sels)
        out.append(ns + '{' + ';'.join(dd) + '}')
    return out

src = re.sub(r'/\*.*?\*/', '', head, flags=re.S)
g = gen(src)
P.write_text(head.rstrip('\n') + '\n' + GS + '\n' + '\n'.join(g) + '\n' + HS + hand + END + tail)
print(len(g), 'dark rules written to', P)
