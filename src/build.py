"""Monta o index.html final a partir de src/: CSS embutido, SVGs embutidos e marcações do hero.
Uso: python3 src/build.py (a partir da raiz do projeto)."""
import os, re, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
import marcas

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(R, 'src')
ler = lambda p: open(p, encoding='utf-8').read()

html = ler(os.path.join(S, 'index.src.html'))
css = ler(os.path.join(S, 'style.css'))
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
css = re.sub(r'\s*\n\s*', '', css)
css = re.sub(r'\s*([{};,])\s*', r'\1', css).replace(';}', '}')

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
