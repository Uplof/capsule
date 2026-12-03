"""Capsule v2 tokens, taken from the live Pharmora Lab (pharmora-lab/counter-sale/tokens.css + style.css).
Theme names are the Lab's own names, so the Lab can import Capsule instead of its tokens.css.
Run once to seed tokens/. After that tokens/*.json is the source of truth (synced with Figma)."""
import json, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'tokens')
def c(h): return {'$type': 'color', '$value': h}
def n(v, t='number'): return {'$type': t, '$value': v}
def d(v): return n(v, 'dimension')

# Primitives: every colour the Lab uses, grouped by hue, steps ordered light (low) to dark (high).
color = {
  'white': c('#FFFFFF'),
  'sage': {'25': c('#F3F6F0'), '50': c('#F0F5EC'), '75': c('#EBEFE7'), '100': c('#E6EEE1'), '125': c('#E2E8DD'), '150': c('#E1E7DC'),
           '175': c('#DDE4D8'), '200': c('#D9E8D0'), '250': c('#C6D2BE'), '300': c('#C3CFBB'), '500': c('#6E8463'), '600': c('#55604F'),
           '700': c('#3C4637'), '800': c('#34422D'), '900': c('#263121'), '950': c('#161D12')},
  'green': {'50': c('#EEF6F1'), '75': c('#E2F5E7'), '100': c('#D6EBDE'), '200': c('#9CCDAE'), '250': c('#8FDFA4'),
            '600': c('#237445'), '700': c('#17613A'), '800': c('#1B5C36')},
  'lime': {'300': c('#CFE56A')},
  'yellow': {'100': c('#FFF4C7')},
  'olive': {'400': c('#7C8A76')},
  'brown': {'600': c('#8A4B2C')},
  'orange': {'50': c('#FFF1E3'), '400': c('#D08A4E'), '600': c('#B4540A'), '700': c('#A84A06'), '800': c('#8A3C04')},
  'red': {'50': c('#FCEBEA'), '600': c('#B3261E'), '700': c('#A11D17')},
  'blue': {'50': c('#E8EEFB'), '600': c('#1F5FA8'), '700': c('#1F4FA3')},
  'teal': {'600': c('#1B6E73')}, 'violet': {'600': c('#6B4397')}, 'rose': {'600': c('#A33A58')}, 'slate': {'600': c('#4B5563')},
}
primitives = {
  'color': color,
  'radius': {'none': d('0px'), 'round': d('999px')},   # square everywhere; round only for icon circles
  'font': {'family': {'head': n('Outfit', 'fontFamilies'), 'text': n('Instrument Sans', 'fontFamilies'), 'mono': n('ui-monospace', 'fontFamilies')},
           'weight': {'regular': n(400, 'fontWeights'), 'medium': n(500, 'fontWeights'), 'semibold': n(600, 'fontWeights'), 'bold': n(700, 'fontWeights')}},
  'shadow': {'dialog': {'$type': 'shadow', '$value': [
      {'x': '0', 'y': '0', 'blur': '0', 'spread': '1px', 'color': '#2631211A'},
      {'x': '0', 'y': '10px', 'blur': '28px', 'spread': '0', 'color': '#26312124'},
      {'x': '0', 'y': '36px', 'blur': '90px', 'spread': '0', 'color': '#2631214D'}]}},
  'breakpoint': {'mobile-max': d('1000px'), 'compact-max': d('1279px'), 'large-min': d('1900px')},
}
def a(p): return {'$type': 'color', '$value': '{color.' + p + '}'}
theme = {
  'bg': {'nav': a('sage.900'), 'page': a('sage.25'), 'tab': a('sage.125'), 'sheet': a('white'), 'panel': a('sage.50'), 'strip': a('sage.100'),
         'field': a('white'), 'focus': a('green.75'), 'disabled': a('sage.150'), 'money': a('lime.300'), 'entry': a('yellow.100')},
  'nav': {'mint': a('green.250'), 'field': a('sage.800'), 'ink': a('sage.200'), 'line': a('sage.500')},
  'line': {'soft': a('sage.75'), 'soft-2': a('sage.250'), 'panel': a('sage.175'), 'field': a('sage.175'), 'strong': a('sage.300'), 'focus': a('green.600')},
  'ink': {'1': a('sage.950'), '2': a('sage.700'), '3': a('sage.600'), '4': a('olive.400'), 'on-dark': a('white'), 'disabled': a('sage.600')},
  'careful': {'bg': a('orange.50'), 'line': a('orange.400'), 'ink': a('orange.700'), 'ink-2': a('orange.800')},
  'stop': {'bg': a('red.50'), 'line': a('red.600'), 'ink': a('red.700')},
  'good': {'bg': a('green.75'), 'line': a('green.200'), 'ink': a('green.700')},
  'return': {'bg': a('blue.50'), 'ink': a('blue.700')},
  'action': {'bg': a('green.600'), 'hover': a('green.800'), 'ink': a('green.800'), 'line': a('sage.250'), 'soft': a('green.50'), 'on': a('white'), 'on-2': a('green.100')},
  'group': {'buy': a('blue.600'), 'stock': a('orange.600'), 'money': a('teal.600'), 'reports': a('violet.600'), 'people': a('rose.600'), 'settings': a('slate.600'), 'masters': a('brown.600')},
}
# Screen size: the Lab's one unit u. Every size is a multiple of it. Values resolved per mode (Figma has no calc).
MODES = {'desktop': 4, 'compact': 3, 'large': 5, 'mobile': 4}
def screen(mode):
    u = MODES[mode]
    px = lambda k: d(f'{round(k * u, 2):g}px')
    out = {'u': px(1),
           'ctl': px(9), 'ctl-s': px(8), 'h-row': px(10), 'h-field': px(11), 'h-pay': px(15), 'h-save': px(11),
           'gap': px(2),
           'space': {k: px(m) for k, m in [('1', 1), ('2', 2), ('3', 3), ('4', 4), ('6', 6), ('1-5', 1.5), ('2-5', 2.5)]}}  # space keys in JS order (numeric keys first) so the Figma plugin writes byte-identical files
    # type sizes t1..t7: the Lab's final values (later CSS rules win)
    t = {'desktop': [12, 14, 14, 16, 20, 24, 32], 'mobile': [12, 14, 14, 16, 20, 24, 32],
         'compact': [12, 12, 12, 14, 16, 20, 24], 'large': [14, 16, 16, 20, 24, 28, 36]}[mode]
    out['t'] = {str(i + 1): d(f'{v:g}px') for i, v in enumerate(t)}
    return out

def w(p, data):
    os.makedirs(os.path.dirname(os.path.join(OUT, p)), exist_ok=True)
    json.dump(data, open(os.path.join(OUT, p), 'w'), indent=2); print('wrote', p)
for old in ['theme/dark.json', 'screen/mobile.json', 'screen/desktop.json']:
    pth = os.path.join(OUT, old)
    if os.path.exists(pth): os.remove(pth)
w('primitives.json', primitives)
w('theme/light.json', theme)
for m in MODES: w(f'screen/{m}.json', screen(m))
w('$metadata.json', {'tokenSetOrder': ['primitives', 'theme/light'] + [f'screen/{m}' for m in MODES]})
w('$themes.json', [{'id': 'light', 'name': 'Light', 'group': 'Theme', 'selectedTokenSets': {'primitives': 'source', 'theme/light': 'enabled'}}] +
  [{'id': m, 'name': m.title(), 'group': 'Screen size', 'selectedTokenSets': {'primitives': 'source', f'screen/{m}': 'enabled'}} for m in MODES])
