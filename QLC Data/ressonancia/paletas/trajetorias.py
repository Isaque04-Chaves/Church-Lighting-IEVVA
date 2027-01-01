"""Curvas de palco em OKLCH. RGB linear aproxima a resposta dos canais DMX."""
from math import atan2, cos, hypot, pi, sin

# Contrapontos de sombra e de luz em RGB DMX. O centro usa a dominante
# do catálogo. Os extremos ficam mais distantes nas partituras de alto contraste.
EXTREMOS = {
    'majestade':  ((19, 0, 174), (255, 169, 0)),   # índigo → ouro
    'presenca':   ((0, 35, 206), (234, 74, 110)),  # azul profundo → orquídea
    'gloria':     ((182, 4, 0), (242, 230, 169)), # cobre → champanhe
    'avivamento': ((139, 0, 222), (255, 102, 0)),   # magenta → chama
    'eternidade': ((47, 0, 199), (0, 252, 66)),   # ultravioleta → água
    'graca':      ((73, 8, 210), (255, 100, 12)),  # lilás → coral
    'esperanca':  ((0, 92, 175), (198, 255, 0)),   # petróleo → lima
    'santidade':  ((1, 28, 178), (245, 165, 54)),  # glacial → marfim quente
}


def polar(rgb):
    r, g, b = (v / 255 for v in rgb)
    l = (.41222147*r + .53633254*g + .05144599*b)**(1/3)
    m = (.21190350*r + .68069955*g + .10739696*b)**(1/3)
    s = (.08830246*r + .28171884*g + .62997870*b)**(1/3)
    a = 1.9779985*l - 2.4285922*m + .4505937*s
    b = .025904*l + .7827718*m - .8086758*s
    return .2104543*l + .7936178*m - .0040721*s, hypot(a,b), atan2(b,a)


def blend(start, end, t):
    l, c, h = polar(start)
    light, chroma, angle = polar(end)
    l += (light-l)*t
    c += (chroma-c)*t
    h += ((angle-h+pi) % (2*pi)-pi)*t
    a, b = c*cos(h), c*sin(h)
    x = (l+.39633778*a+.21580376*b)**3
    y = (l-.10556135*a-.06385417*b)**3
    z = (l-.08948418*a-1.29148555*b)**3
    rgb = (4.07674166*x-3.30771159*y+.23096993*z,
           -1.268438*x+2.6097574*y-.3413194*z,
           -.00419609*x-.70341861*y+1.7076147*z)
    # Preservar o pico entre os dois alvos, sem criar vales de luz no percurso.
    gain = (max(start)*(1-t)+max(end)*t)/max(rgb)
    return [max(0,round(v*gain)) for v in rgb]


def gradients(palettes):
    result = {}
    for p in palettes:
        low, high = EXTREMOS[p['id']]
        center = p['par'][1 if p['id']=='santidade' else 0][:3]
        result[p['id']] = ([blend(low,center,i/16) for i in range(16)] +
                           [blend(center,high,i/16) for i in range(17)])
    return result
