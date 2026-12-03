"""Flattens tokens/*.json into the payload the Figma variables script uses (also used by the docs build)."""
import json, os, re
T = os.path.join(os.path.dirname(__file__), '..', 'tokens')
def load(p): return json.load(open(os.path.join(T, p)))
def flat(d, pre=()):
    for k, v in d.items():
        if isinstance(v, dict) and '$value' in v: yield '/'.join(pre+(k,)), v
        elif isinstance(v, dict): yield from flat(v, pre+(k,))
def num(v):
    if isinstance(v, (int, float)): return v
    m = re.match(r'^(-?[\d.]+)(px|ms)?$', str(v)); return float(m.group(1)) if m else None
prims = []
for name, t in flat(load('primitives.json')):
    ty, v = t['$type'], t['$value']
    if ty == 'color': prims.append([name, 'COLOR', v])
    elif ty == 'shadow': continue
    elif ty == 'cubicBezier': prims.append([name, 'STRING', 'cubic-bezier(%s)' % ', '.join(map(str, v))])
    elif ty == 'fontFamilies': prims.append([name, 'STRING', v])
    else: prims.append([name, 'FLOAT', num(v)])
def ref(v): return v[1:-1].replace('.', '/') if isinstance(v, str) and v.startswith('{') else None
L, D = dict(flat(load('theme/light.json'))), dict(flat(load('theme/dark.json')))
theme = [[n, ref(L[n]['$value']), ref(D[n]['$value'])] for n in L]
S, M = dict(flat(load('screen/desktop.json'))), dict(flat(load('screen/mobile.json')))
def sv(v): r = ref(v); return ['ref', r] if r else ['num', num(v)]
screen = [[n, sv(S[n]['$value']), sv(M[n]['$value'])] for n in S]
shadows = {n: t['$value'] for n, t in flat(load('primitives.json')) if t['$type'] == 'shadow'}
print(json.dumps({'prims': prims, 'theme': theme, 'screen': screen, 'shadows': shadows}))
