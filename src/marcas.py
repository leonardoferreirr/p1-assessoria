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
    o.append('<path class="g e" d="M950 410 L1014 740" style="--t:.9s"/>')
    # linhas desenhadas
    o.append(f'<path class="l" pathLength="1" d="{poly(JAW)}" style="--t:{t(996)}s"/>')
    o.append(f'<path class="l z" pathLength="1" d="{poly(ZYG)}" style="--t:{t(1100)}s"/>')
    # nomes das marcações, do lado de fora do rosto, como a profissional anota antes de aplicar
    for y, txt, ty in ((300, 'Terços faciais', 0.9), (352, 'Linha zigomática', t(1318) + 0.45), (606, 'Contorno mandibular', t(1306) + 0.45)):
        o.append(f'<text class="nome" x="1360" y="{y}" style="--t:{ty}s">{txt}</text>')
    o.append(f'<path class="g guia" d="M1372 312 H1400" style="--t:.9s"/>')
    o.append(f'<path class="g guia" d="M1322 452 L1356 358" style="--t:{t(1318)+0.35}s"/>')
    o.append(f'<path class="g guia" d="M1310 588 L1324 601 H1356" style="--t:{t(1306)+0.35}s"/>')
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
