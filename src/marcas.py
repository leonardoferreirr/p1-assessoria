"""Gera o SVG das marcações de harmonização sobre a foto do hero (coordenadas da foto 1536x1024)
e os pontos normalizados que o mapa do método usa. Rodado pelo build.py."""
import json

JAW = [(996,648),(1022,694),(1070,716),(1150,700),(1220,656),(1272,618),(1306,584)]
ZYG = [(1100,446),(1152,434),(1206,438),(1262,449),(1318,458)]
LIPS = [(1004,548),(1056,550),(1108,566),(1042,612)]
NASO = [(1068,510),(1090,536)]
MARI = [(1120,600),(1132,640)]
BROW = [(1181,312),(1240,334)]
NOSE = [(962,470)]
ACENTO = {(1206,438),(1108,566),(1306,584)}

def t(x):  # tempo em que o scanner passa pelo ponto
    return round(0.35 + (x - 860) / 560 * 1.5, 2)

def poly(pts):
    return 'M' + ' L'.join(f'{x} {y}' for x, y in pts)

def svg():
    o = []
    # terços e régua (finos, entram por opacidade)
    for i, y in enumerate((312, 505, 716)):
        o.append(f'<path class="g" d="M868 {y} H1372" style="--t:{0.2 + i*0.15}s"/>')
    o.append('<path class="g" d="M1392 312 V716 M1384 312 H1400 M1386 505 H1398 M1384 716 H1400" style="--t:.6s"/>')
    o.append('<path class="g e" d="M950 410 L1014 740" style="--t:.9s"/>')
    # linhas desenhadas
    o.append(f'<path class="l" pathLength="1" d="{poly(JAW)}" style="--t:{t(996)}s"/>')
    o.append(f'<path class="l z" pathLength="1" d="{poly(ZYG)}" style="--t:{t(1100)}s"/>')
    for (x1,y1),(x2,y2) in (((1108,566),(1236,472)), ((1150,700),(1270,582)), ((1181,312),(1222,266))):
        o.append(f'<path class="l v" pathLength="1" d="M{x1} {y1} L{x2} {y2}" style="--t:{t(x1)+0.5}s"/>')
        # ponta da seta
        import math
        a = math.atan2(y2-y1, x2-x1); s = 11
        p1 = (x2 - s*math.cos(a-0.5), y2 - s*math.sin(a-0.5)); p2 = (x2 - s*math.cos(a+0.5), y2 - s*math.sin(a+0.5))
        o.append(f'<path class="ponta" d="M{p1[0]:.1f} {p1[1]:.1f} L{x2} {y2} L{p2[0]:.1f} {p2[1]:.1f}" style="--t:{t(x1)+1.2}s"/>')
    # pontos
    todos = JAW + ZYG + LIPS + NASO + MARI + BROW + NOSE
    for x, y in todos:
        c = ' a' if (x, y) in ACENTO else ''
        r = 6 if c else 4.2
        o.append(f'<circle class="d{c}" cx="{x}" cy="{y}" r="{r}" style="--t:{t(x)}s"/>')
    return '\n'.join(o), todos

if __name__ == '__main__':
    s, todos = svg()
    print(len(todos), 'pontos'); print(s[:300])
