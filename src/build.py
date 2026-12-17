"""Monta o index.html final a partir de src/: CSS embutido, SVGs embutidos e marcações do hero.
Uso: python3 src/build.py (a partir da raiz do projeto)."""
import os, re, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
import marcas

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(R, 'src')
ler = lambda p: open(p, encoding='utf-8').read()

html = ler(os.path.join(S, 'index.src.html'))
def mini(c):
    c = re.sub(r'/\*.*?\*/', '', c, flags=re.S)
    c = re.sub(r'\s*\n\s*', '', c)
    c = re.sub(r'\s*([{};,])\s*', r'\1', c).replace(';}', '}')
    return c.replace('url(assets/', 'url(/assets/')
base_css = ler(os.path.join(S, 'style.css'))
css = mini(base_css)

logo = ler(os.path.join(R, 'assets/logo/logo-h.svg')).replace('<svg ', '<svg aria-hidden="true" focusable="false" ', 1)
logo = logo.replace(' role="img" aria-label="P1 Assessoria"', '')
marca_d = re.search(r' d="([^"]+)"', ler(os.path.join(R, 'assets/logo/marca.svg'))).group(1)
simbolo = f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="mk" viewBox="405 480 1350 1200"><path d="{marca_d}" fill-rule="evenodd"/></symbol></svg>'
marca = '<svg viewBox="0 0 1350 1200" aria-hidden="true" focusable="false"><use href="#mk"/></svg>'
icone = marca

itens = ['Comercial', 'Anúncios', 'Gestão', 'Sistemas', 'Equipe', 'Processos', 'Atendimento no WhatsApp', 'Precificação', 'Agenda cheia']
faixa = ''.join(f'<span>{t}{icone}</span>' for t in itens) * 2

svg_marcas, pontos = marcas.svg()
poeira = ';'.join(f'{x},{y}' for x, y in pontos)

html = html.replace('/*CSS*/', css)
html = html.replace('<body>', '<body>' + simbolo, 1)
html = html.replace('<!--LOGO-->', logo).replace('<!--MARCA-->', marca)
html = html.replace('<!--FAIXA-->', faixa).replace('<!--MARCAS-->', svg_marcas)
html = html.replace('id="poeira" aria-hidden="true"', f'id="poeira" data-p="{poeira}" aria-hidden="true"')
assert '<!--' not in html.replace('<!-- ', ''), 'placeholder sobrando'

open(os.path.join(R, 'index.html'), 'w', encoding='utf-8').write(html)
shutil.copy(os.path.join(S, 'main.js'), os.path.join(R, 'assets/main.js'))
fav = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="405 480 1350 1200"><path fill="#32AD36" fill-rule="evenodd" d="{marca_d}"/></svg>'
open(os.path.join(R, 'assets/logo/favicon.svg'), 'w').write(fav)
print('index.html', len(html.encode()), 'bytes; css', len(css))

# landing /lp e página de obrigado
PROGRAMA = 'Simetria'  # nome da imersão: trocar aqui troca na /lp e no obrigado
# WhatsApp da P1 para os botões da /lp: só números, com 55 e DDD (ex.: '5534900000000').
# Enquanto estiver vazio, os botões levam para o direct do Instagram da P1, como no site.
WHATSAPP = ''
MENSAGEM = f'Olá! Vim pela página da {PROGRAMA} e quero saber sobre a minha vaga.'
from urllib.parse import quote
CONTATO = f'https://wa.me/{WHATSAPP}?text={quote(MENSAGEM)}' if WHATSAPP else 'https://ig.me/m/grupo.p1'

def paginas(css_pag, pares, trocas=()):
    for src, out in pares:
        h = ler(os.path.join(S, src)).replace('/*CSS*/', css_pag)
        for a, b in trocas:
            h = h.replace(a, b)
        if '<use href="#mk"/>' in marca and '<!--MARCA-->' in h:
            h = re.sub(r'(<body class="lp[^"]*">)', lambda m: m.group(1) + simbolo, h, count=1)
        h = h.replace('<!--LOGO-->', logo).replace('<!--MARCA-->', marca)
        assert '<!--' not in h.replace('<!-- ', ''), 'placeholder sobrando em ' + src
        assert '{{' not in h, 'variável sobrando em ' + src
        os.makedirs(os.path.dirname(os.path.join(R, out)), exist_ok=True)
        open(os.path.join(R, out), 'w', encoding='utf-8').write(h)
        print(out, len(h.encode()), 'bytes')

# desde 17/12 a /lp é a página de vendas da imersão; a /imersao redireciona para cá (vercel.json).
# lp.src.html e obrigado.src.html são a landing antiga do diagnóstico, guardadas só como referência.
css_im = mini(base_css + '\n' + ler(os.path.join(S, 'lp.css')) + '\n' + ler(os.path.join(S, 'imersao.css')))
paginas(css_im, (('imersao.src.html', 'lp/index.html'), ('imersao-obrigado.src.html', 'lp/obrigado/index.html')),
        (('{{PROGRAMA}}', PROGRAMA), ('{{CONTATO}}', CONTATO), ('<!--MARCAS-->', svg_marcas)))
shutil.copy(os.path.join(S, 'lp.js'), os.path.join(R, 'assets/lp.js'))
