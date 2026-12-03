"""Writes Capsule token files (W3C DTCG format, Tokens Studio compatible) from the values in Pharmora's src/index.css.
Run once to seed tokens/. After that, tokens/*.json is the source of truth (edited from Figma via Tokens Studio)."""
import json, math, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'tokens')

def oklch(L, C, H):
    a, b = C*math.cos(math.radians(H)), C*math.sin(math.radians(H))
    l_, m_, s_ = L+0.3963377774*a+0.2158037573*b, L-0.1055613458*a-0.0638541728*b, L-0.0894841775*a-1.2914855480*b
    l, m, s = l_**3, m_**3, s_**3
    rgb = [4.0767416621*l-3.3077115913*m+0.2309699292*s, -1.2684380046*l+2.6097574011*m-0.3413193965*s, -0.0041960863*l-0.7034186147*m+1.7076147010*s]
    def g(x):
        x = min(1, max(0, x)); return 12.92*x if x <= 0.0031308 else 1.055*x**(1/2.4)-0.055
    return '#' + ''.join(f'{round(g(c)*255):02X}' for c in rgb)

STEPS = [50,100,200,300,400,500,600,700,800,900]
def ramp(anchors, hue):
    """anchors: {step: (L, C[, H])}; interpolate the rest in OKLCH."""
    pts = sorted((s, v[0], v[1], v[2] if len(v) > 2 else hue) for s, v in anchors.items())
    out = {}
    for s in STEPS:
        lo = max([p for p in pts if p[0] <= s], default=pts[0]); hi = min([p for p in pts if p[0] >= s], default=pts[-1])
        t = 0 if hi[0] == lo[0] else (s-lo[0])/(hi[0]-lo[0])
        out[str(s)] = {'$type': 'color', '$value': oklch(*(lo[i]+(hi[i]-lo[i])*t for i in (1, 2, 3)))}
    return out

def c(hexv): return {'$type': 'color', '$value': hexv}
color = {
  'white': c('#FFFFFF'), 'black': c('#000000'),
  # warm paper neutrals; the dark end leans green to match the ink colour
  'neutral': {'0': c(oklch(0.998,0.002,90)), '50': c(oklch(0.984,0.004,90)), '75': c(oklch(0.971,0.006,95)),
              '100': c(oklch(0.958,0.006,95)), '200': c(oklch(0.928,0.006,110)), '300': c(oklch(0.885,0.009,95)),
              '400': c(oklch(0.72,0.02,105)), '500': c(oklch(0.6,0.01,90)), '600': c(oklch(0.47,0.016,120)),
              '700': c(oklch(0.42,0.012,90)), '800': c(oklch(0.29,0.02,160)), '900': c(oklch(0.235,0.014,160)),
              '950': c(oklch(0.18,0.012,160)), '1000': c(oklch(0.14,0.01,160))},
  # brand: the logo greens (700 = primary, 600 = focus ring, 400 = bright, 200 = mint, 50 = accent)
  'green': {'50': c('#E3F6EE'), '100': c('#C6EEDD'), '200': c('#93E0C4'), '300': c('#5FD3AB'), '400': c('#0ED095'),
            '500': c('#04A57A'), '600': c('#017A5D'), '700': c('#025A3F'), '800': c('#024632'), '900': c('#013324')},
  'emerald': ramp({50:(0.955,0.035), 500:(0.6,0.13), 700:(0.42,0.09,158), 900:(0.3,0.06,158)}, 155),
  'red':     ramp({50:(0.955,0.028), 500:(0.53,0.19), 700:(0.45,0.16), 900:(0.32,0.11)}, 27),
  'amber':   ramp({50:(0.96,0.045,88), 400:(0.72,0.14), 700:(0.45,0.1,70), 900:(0.32,0.07,70)}, 80),
  'orange':  ramp({50:(0.955,0.04,60), 500:(0.56,0.15), 700:(0.47,0.13), 900:(0.33,0.09)}, 48),
  'yellow':  ramp({50:(0.965,0.06,100), 300:(0.8,0.14), 700:(0.44,0.09,90), 900:(0.32,0.06,90)}, 95),
  'violet':  ramp({50:(0.95,0.03), 500:(0.55,0.15), 700:(0.43,0.15), 900:(0.3,0.1)}, 295),
}
def n(v, t='number'): return {'$type': t, '$value': v}
def px(d): return {k: n(v, 'dimension') for k, v in d.items()}
primitives = {
  'color': color,
  'spacing': px({'0':'0px','2xs':'2px','xs':'4px','sm':'8px','md':'12px','lg':'16px','xl':'20px','2xl':'24px','3xl':'32px','4xl':'40px','5xl':'48px','6xl':'64px'}),
  'radius': px({'none':'0px','xs':'6px','sm':'8px','md':'10px','lg':'12px','xl':'14px','2xl':'18px','3xl':'20px','full':'999px'}),
  'font': {
    'family': {'sans': n('Geist','fontFamilies'), 'mono': n('Geist Mono','fontFamilies')},
    'size': px({'xs':'12px','sm':'13.5px','md':'14.5px','lg':'16px','xl':'18px','2xl':'21px','3xl':'24px','4xl':'30px'}),
    'weight': {'regular': n(400,'fontWeights'), 'medium': n(500,'fontWeights'), 'semibold': n(600,'fontWeights'), 'bold': n(650,'fontWeights')},
    'lineHeight': {'tight': n(1.2,'lineHeights'), 'normal': n(1.45,'lineHeights')},
  },
  'shadow': {
    'card': {'$type':'shadow','$value':[{'x':'0','y':'1px','blur':'1px','spread':'0','color':'#1E2E2808'},{'x':'0','y':'2px','blur':'6px','spread':'-2px','color':'#1E2E280D'},{'x':'0','y':'14px','blur':'32px','spread':'-20px','color':'#1E2E282E'}]},
    'float': {'$type':'shadow','$value':[{'x':'0','y':'1px','blur':'2px','spread':'0','color':'#1E2E280D'},{'x':'0','y':'8px','blur':'20px','spread':'-8px','color':'#1E2E2824'},{'x':'0','y':'32px','blur':'64px','spread':'-24px','color':'#1E2E284D'}]},
  },
  'motion': {'duration': {'fast': n('120ms','duration'), 'base': n('160ms','duration'), 'slow': n('240ms','duration')},
             'easing': {'out-soft': n([0.22,1,0.36,1],'cubicBezier')}},
  'breakpoint': px({'mobile':'360px','tablet':'768px','desktop':'1024px','wide':'1440px'}),
}
def a(path): return {'$type': 'color', '$value': '{color.' + path + '}'}
def theme(dark):
    d = dark
    fam = lambda f, base='500': {'default': a(f'{f}.{"400" if d else base}'), 'subtle': a(f'{f}.{"900" if d else "50"}'), 'text': a(f'{f}.{"300" if d else "700"}')}
    return {
      'surface': {'background': a('neutral.1000' if d else 'neutral.50'), 'raised': a('neutral.950' if d else 'neutral.0'),
                  'subtle': a('neutral.900' if d else 'neutral.100'), 'sidebar': a('neutral.950' if d else 'neutral.75')},
      'text': {'default': a('neutral.50' if d else 'neutral.900'), 'strong': a('neutral.0' if d else 'neutral.800'),
               'muted': a('neutral.400' if d else 'neutral.600'), 'on-brand': a('neutral.1000' if d else 'white'),
               'brand': a('green.300' if d else 'green.700')},
      'border': {'default': a('neutral.800' if d else 'neutral.200'), 'input': a('neutral.700' if d else 'neutral.300'),
                 'focus': a('green.400' if d else 'green.600')},
      'brand': {'primary': a('green.400' if d else 'green.700'), 'primary-hover': a('green.300' if d else 'green.800'),
                'mid': a('green.500' if d else 'green.600'), 'bright': a('green.400'), 'mint': a('green.200'),
                'subtle': a('green.900' if d else 'green.50'), 'subtle-text': a('green.200' if d else 'green.700')},
      'feedback': {'danger': fam('red'), 'warning': fam('amber'), 'success': fam('emerald'), 'info': fam('violet')},
      # Pharmora's own classification: how a medicine's stock or expiry reads at a glance
      'stock': {'critical': fam('red'), 'low': fam('amber', '400'), 'expiring': fam('orange'), 'soon': fam('yellow', '300'),
                'healthy': fam('emerald'), 'out': {'default': a('neutral.500'), 'subtle': a('neutral.900' if d else 'neutral.100'), 'text': a('neutral.300' if d else 'neutral.700')}},
      'chart': {'1': a('green.400' if d else 'green.700'), '2': a('neutral.400'), '3': a('amber.400'), '4': a('green.600'), '5': a('green.200')},
    }
def screen(mobile):
    m = mobile
    return {'control': {'height': {'sm': n('36px' if m else '32px','dimension'), 'md': n('44px' if m else '36px','dimension'), 'lg': n('48px' if m else '44px','dimension')}},
            'text': {'body': n('{font.size.lg}' if m else '{font.size.md}','dimension'), 'title': n('{font.size.xl}' if m else '{font.size.2xl}','dimension')},
            'layout': {'gutter': n('{spacing.md}' if m else '{spacing.lg}','dimension'), 'card-radius': n('{radius.xl}' if m else '{radius.2xl}','dimension')}}

def w(p, d): json.dump(d, open(os.path.join(OUT, p), 'w'), indent=2); print('wrote', p)
w('primitives.json', primitives)
w('theme/light.json', theme(False)); w('theme/dark.json', theme(True))
w('screen/desktop.json', screen(False)); w('screen/mobile.json', screen(True))
w('$metadata.json', {'tokenSetOrder': ['primitives', 'theme/light', 'theme/dark', 'screen/desktop', 'screen/mobile']})
w('$themes.json', [
  {'id': 'light', 'name': 'Light', 'group': 'Theme', 'selectedTokenSets': {'primitives': 'source', 'theme/light': 'enabled'}},
  {'id': 'dark', 'name': 'Dark', 'group': 'Theme', 'selectedTokenSets': {'primitives': 'source', 'theme/dark': 'enabled'}},
  {'id': 'desktop', 'name': 'Desktop', 'group': 'Screen size', 'selectedTokenSets': {'primitives': 'source', 'screen/desktop': 'enabled'}},
  {'id': 'mobile', 'name': 'Mobile', 'group': 'Screen size', 'selectedTokenSets': {'primitives': 'source', 'screen/mobile': 'enabled'}}])
