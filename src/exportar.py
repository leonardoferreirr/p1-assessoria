"""Gera os dois pacotes para hospedar fora da Vercel: o site e a landing, cada um num zip independente.
Os caminhos viram relativos, então funcionam na raiz de um domínio ou numa pasta (ex.: dominio.com.br/lp).
Uso: python3 src/exportar.py <pasta de saída dos zips> [pasta de trabalho] [--imersao]
Com --imersao, gera só o pacote da página da imersão."""
import os, re, shutil, subprocess, sys, zipfile

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(R, 'src')
SO_IMERSAO = '--imersao' in sys.argv
ARGS = [a for a in sys.argv[1:] if a != '--imersao']
SAIDA = os.path.abspath(ARGS[0])
TRAB = os.path.abspath(ARGS[1]) if len(ARGS) > 1 else os.path.join(SAIDA, '.montagem')
ler = lambda p: open(p, encoding='utf-8').read()

subprocess.run([sys.executable, os.path.join(S, 'build.py')], check=True, cwd=R, stdout=subprocess.DEVNULL)

# se a página abrir numa pasta sem a barra final (dominio.com.br/lp), completa a barra para os caminhos relativos acharem os arquivos
BARRA = "<script>if(!/\\/$|\\.html?$/.test(location.pathname))location.replace(location.pathname+'/'+location.search+location.hash)</script>"


def relativo(h):
    h = re.sub(r'(?<=["\'(\s,])/assets/', 'assets/', h)
    h = re.sub(r'\s*<link rel="canonical"[^>]*>', '', h)
    h = re.sub(r'\s*<meta property="og:url"[^>]*>', '', h)
    h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + BARRA, 1)
    assert '"/assets/' not in h and '(/assets/' not in h, 'caminho absoluto sobrando'
    return h


def arquivos(h, extra=()):
    achados = set(re.findall(r'(?<![\w/.])assets/[\w./-]+\.\w+', h)) | set(extra)
    return sorted(achados)


def montar(nome, paginas, extra, leia):
    pasta = os.path.join(TRAB, nome)
    shutil.rmtree(pasta, ignore_errors=True)
    os.makedirs(pasta)
    usados = set()
    for destino, html in paginas:
        open(os.path.join(pasta, destino), 'w', encoding='utf-8').write(html)
        usados |= set(arquivos(html, extra))
    for a in sorted(usados):
        origem = os.path.join(R, a)
        assert os.path.isfile(origem), 'arquivo faltando: ' + a
        os.makedirs(os.path.dirname(os.path.join(pasta, a)), exist_ok=True)
        shutil.copy2(origem, os.path.join(pasta, a))
    open(os.path.join(pasta, 'LEIA-ME.txt'), 'w', encoding='utf-8').write(leia)
    return pasta, sorted(usados)


def zipar(pasta, destino):
    if os.path.exists(destino):
        os.remove(destino)
    with zipfile.ZipFile(destino, 'w', zipfile.ZIP_DEFLATED) as z:
        for raiz, _, nomes in os.walk(pasta):
            for n in sorted(nomes):
                if n.startswith('.'):
                    continue
                cam = os.path.join(raiz, n)
                z.write(cam, os.path.relpath(cam, pasta))


LEIA_SITE = """P1 Assessoria · site

O QUE TEM AQUI
- index.html: o site.
- assets: imagens, fontes, logo e o código das animações.

COMO PUBLICAR
1. Descompacte este arquivo.
2. Envie o index.html e a pasta assets, juntos, para a pasta pública do domínio (na Hostinger, por exemplo, é a public_html).
3. Abra o domínio no navegador e confira.
Este LEIA-ME não precisa ir para o servidor.

ANTES DE PUBLICAR, CONFIRA
1. Botões de contato: hoje levam para o direct do Instagram @grupo.p1.
   Para trocar pelo WhatsApp, abra assets/main.js e mude a linha
     var CONTATO = 'https://ig.me/m/grupo.p1';
   para o link do WhatsApp, no formato https://wa.me/55DDDNUMERO (só números).
2. Imagem de compartilhamento (a que aparece quando mandam o link no WhatsApp ou Instagram):
   no index.html, a linha com og:image aponta para https://p1assessoria.vercel.app/assets/img/og.jpg.
   Depois que o site estiver no domínio, troque esse começo pelo domínio novo,
   por exemplo https://www.seudominio.com.br/assets/img/og.jpg. A imagem já está em assets/img.

Prévia online: https://p1assessoria.vercel.app
"""

LEIA_LP = """P1 Assessoria · landing page

O QUE TEM AQUI
- index.html: a página.
- obrigado.html: a página que abre depois que a pessoa envia o formulário. É nela que entra o pixel ou a tag de conversão dos anúncios.
- assets: imagens, fontes e o código do formulário.

COMO PUBLICAR
Pode ir na raiz de um domínio (lp.seudominio.com.br) ou numa pasta (seudominio.com.br/lp).
Envie o index.html, o obrigado.html e a pasta assets, sempre juntos, na mesma pasta.
Este LEIA-ME não precisa ir para o servidor.
A página está escondida do Google de propósito, porque é para tráfego pago.

IMPORTANTE: O FORMULÁRIO AINDA NÃO SALVA OS CONTATOS
Hoje ele confere os campos e leva para a página de obrigado, mas os dados não vão para lugar nenhum.
Antes de rodar anúncio, ligue o formulário na ferramenta que vai receber os contatos (CRM, planilha, Make, Zapier, n8n):
1. Crie na ferramenta um endereço que recebe dados (webhook).
2. Abra assets/lp.js e coloque esse endereço entre as aspas da linha
     var ENVIO = '';
3. Faça um envio de teste pela página e confira se o contato chegou.
Os campos enviados são: nome, email, whatsapp (com +55), clinica, faturamento, pagina, enviado_em
e, quando a pessoa vem de anúncio: utm_source, utm_medium, utm_campaign, utm_content, utm_term, fbclid e gclid.

PIXEL E TAGS
O código do pixel do Meta ou do Google Tag Manager vai dentro do <head> do index.html e do obrigado.html.
A conversão (Lead) deve ser marcada no obrigado.html.

Prévia online: https://p1assessoria.vercel.app/lp
"""

LEIA_IM = """P1 Assessoria · página da imersão

O QUE TEM AQUI
- index.html: a página de vendas da imersão.
- obrigado.html: a página que abre depois que a pessoa envia o formulário. É nela que entra o pixel ou a tag de conversão dos anúncios.
- assets: imagens, fontes e o código do formulário.

COMO PUBLICAR
Pode ir na raiz de um domínio (imersao.seudominio.com.br) ou numa pasta (seudominio.com.br/imersao).
Envie o index.html, o obrigado.html e a pasta assets, sempre juntos, na mesma pasta.
Este LEIA-ME não precisa ir para o servidor.

IMPORTANTE: O FORMULÁRIO AINDA NÃO SALVA OS CONTATOS
Hoje ele confere os campos e leva para a página de obrigado, mas os dados não vão para lugar nenhum.
Antes de divulgar, ligue o formulário na ferramenta que vai receber os contatos (CRM, planilha, Make, Zapier, n8n):
1. Crie na ferramenta um endereço que recebe dados (webhook).
2. Abra assets/lp.js e coloque esse endereço entre as aspas da linha
     var ENVIO = '';
3. Faça um envio de teste pela página e confira se o contato chegou.
Os campos enviados são: nome, email, whatsapp (com +55), clinica, faturamento, pagina, enviado_em
e, quando a pessoa vem de anúncio: utm_source, utm_medium, utm_campaign, utm_content, utm_term, fbclid e gclid.
O campo "pagina" mostra de qual página veio o contato, para separar da landing.

Prévia online: https://p1assessoria.vercel.app/imersao
"""


def pacote_imersao():
    im_html = relativo(ler(os.path.join(R, 'imersao/index.html')))
    assert 'data-obrigado="/imersao/obrigado/"' in im_html
    im_html = im_html.replace('data-obrigado="/imersao/obrigado/"', 'data-obrigado="obrigado.html"')
    ok_im = relativo(ler(os.path.join(R, 'imersao/obrigado/index.html')))
    pasta, usados = montar('imersao', [('index.html', im_html), ('obrigado.html', ok_im)], ['assets/img/og.jpg'], LEIA_IM)
    os.makedirs(SAIDA, exist_ok=True)
    zipar(pasta, os.path.join(SAIDA, 'P1 Assessoria - Imersão.zip'))
    print('imersão:', len(usados), 'arquivos |', pasta)


if SO_IMERSAO:
    pacote_imersao()
    sys.exit(0)

# site
site_html = relativo(ler(os.path.join(R, 'index.html')))
pasta_site, usados_site = montar('site', [('index.html', site_html)], ['assets/img/og.jpg'], LEIA_SITE)

# landing
lp_html = relativo(ler(os.path.join(R, 'lp/index.html')))
ok_html = relativo(ler(os.path.join(R, 'lp/obrigado/index.html')))
pasta_lp, usados_lp = montar('lp', [('index.html', lp_html), ('obrigado.html', ok_html)], ['assets/img/og.jpg'], LEIA_LP)
js = ler(os.path.join(pasta_lp, 'assets/lp.js'))
assert "var OBRIGADO = '/lp/obrigado/';" in js
open(os.path.join(pasta_lp, 'assets/lp.js'), 'w', encoding='utf-8').write(js.replace("var OBRIGADO = '/lp/obrigado/';", "var OBRIGADO = 'obrigado.html';"))

os.makedirs(SAIDA, exist_ok=True)
zipar(pasta_site, os.path.join(SAIDA, 'P1 Assessoria - Site.zip'))
zipar(pasta_lp, os.path.join(SAIDA, 'P1 Assessoria - LP.zip'))
print('site:', len(usados_site), 'arquivos |', pasta_site)
print('lp:', len(usados_lp), 'arquivos |', pasta_lp)
pacote_imersao()
