(function (w, d) {
  'use strict';

  /* Para onde vão os contatos do formulário (endereço do CRM ou da planilha do Luiz).
     Enquanto estiver vazio, o formulário valida e leva para a página de obrigado, mas os dados não chegam a lugar nenhum. */
  var ENVIO = '';
  var OBRIGADO = '/lp/obrigado/';

  var reduz = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var temIO = 'IntersectionObserver' in w;

  /* topo vira cápsula ao rolar */
  var topo = d.getElementById('topo'), raf = 0;
  function rolou() { raf = 0; topo.classList.toggle('rolou', w.scrollY > 40); }
  w.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(rolou); }, { passive: true });
  rolou();

  /* revelar no scroll */
  var rvs = d.querySelectorAll('.rv');
  if (temIO && !reduz) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else rvs.forEach(function (el) { el.classList.add('in'); });

  /* roteiro: acende uma frente de cada vez, na ordem */
  var frentes = [].slice.call(d.querySelectorAll('.roteiro > li')), vez = 0, relogio = 0;
  function acende() {
    frentes.forEach(function (li, i) { li.classList.toggle('on', i === vez); });
    vez = (vez + 1) % frentes.length;
  }
  if (frentes.length && temIO && !reduz) {
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (!relogio) { acende(); relogio = setInterval(acende, 2200); } }
      else if (relogio) { clearInterval(relogio); relogio = 0; }
    }, { threshold: 0.3 }).observe(d.querySelector('.roteiro'));
  }

  /* topo com as marcações do rosto (mesmo do site): pausa o pulso fora da tela e os pontos crescem perto do cursor */
  var hero = d.querySelector('.hero'), marcas = d.querySelector('.marcas');
  if (hero && temIO) new IntersectionObserver(function (es) { hero.classList.toggle('fora', !es[0].isIntersecting); }).observe(hero);
  if (hero && marcas && !reduz && w.matchMedia('(hover: hover)').matches) {
    var pts = [].slice.call(marcas.querySelectorAll('.d')), pos = null, mx = 0, my = 0, hRaf = 0;
    var medir = function () {
      pos = pts.map(function (c) { var r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2 + w.scrollY]; });
    };
    var aplicar = function () {
      hRaf = 0; if (!pos) medir();
      for (var i = 0; i < pts.length; i++) {
        var dist = Math.hypot(pos[i][0] - mx, pos[i][1] - my);
        var s = dist < 170 ? 1 + (1 - dist / 170) * 1.7 : 1;
        s = Math.round(s * 20) / 20;
        if (pts[i]._s !== s) { pts[i]._s = s; pts[i].style.transform = s === 1 ? '' : 'scale(' + s + ')'; }
      }
    };
    hero.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY + w.scrollY; if (!hRaf) hRaf = requestAnimationFrame(aplicar); }, { passive: true });
    hero.addEventListener('pointerleave', function () { pts.forEach(function (c) { c._s = 1; c.style.transform = ''; }); });
    w.addEventListener('resize', function () { pos = null; });
    d.querySelector('.hero-midia').addEventListener('animationend', function () { pos = null; });
  }

  /* troca (hoje x depois): risca o "hoje" quando a linha entra na tela */
  var trocas = d.querySelectorAll('.troca');
  if (trocas.length && temIO && !reduz) {
    var ioT = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); ioT.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -22% 0px', threshold: 0.6 });
    trocas.forEach(function (el) { ioT.observe(el); });
  } else trocas.forEach(function (el) { el.classList.add('on'); });

  /* os 6 meses: a linha verde desce com a página e acende cada mês que passou */
  var meses = d.querySelector('.meses');
  if (meses) {
    var mesItens = [].slice.call(meses.children), rafM = 0, vendoM = !temIO;
    var linha = function () {
      rafM = 0;
      var r = meses.getBoundingClientRect(), alvo = w.innerHeight * 0.62, ini = 62;
      var p = Math.min(1, Math.max(0, (alvo - r.top - ini) / Math.max(1, r.height - ini * 2)));
      meses.style.setProperty('--p', p.toFixed(4));
      var atual = null;
      mesItens.forEach(function (li) { var on = li.getBoundingClientRect().top + ini <= alvo; li.classList.toggle('on', on); if (on) atual = li; });
      mesItens.forEach(function (li) { li.classList.toggle('agora', li === atual); });
    };
    var pedeLinha = function () { if (vendoM && !rafM) rafM = requestAnimationFrame(linha); };
    if (temIO) new IntersectionObserver(function (es) { vendoM = es[0].isIntersecting; pedeLinha(); }).observe(meses);
    w.addEventListener('scroll', pedeLinha, { passive: true });
    w.addEventListener('resize', pedeLinha);
    linha();
  }

  /* títulos entram palavra por palavra */
  if (!reduz) {
    d.querySelectorAll('.im .cab h2, .im .final h2, .im .duvidas h2').forEach(function (h) {
      var i = 0;
      (function partir(no) {
        [].slice.call(no.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = d.createDocumentFragment();
            n.nodeValue.split(/([ \t\n\r]+)/).forEach(function (p) {
              if (!p) return;
              if (/^[ \t\n\r]+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
              var fora = d.createElement('span'), dentro = d.createElement('span');
              fora.className = 'w'; dentro.textContent = p; dentro.style.setProperty('--i', i++);
              fora.appendChild(dentro); frag.appendChild(fora);
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1 && n.tagName !== 'BR') partir(n);
        });
      })(h);
      h.classList.add('pal');
    });
  }

  /* fotos de fundo andam um pouco mais devagar que a página (só com mouse, para não pesar no celular) */
  var pxs = [].slice.call(d.querySelectorAll('.px'));
  if (pxs.length && temIO && !reduz && w.matchMedia('(pointer: fine)').matches) {
    var rafP = 0;
    var moveP = function () {
      rafP = 0; var vh = w.innerHeight;
      pxs.forEach(function (sec) {
        if (!sec._v) return;
        var r = sec.getBoundingClientRect(), p = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
        sec.style.setProperty('--py', (p * r.height * -0.12).toFixed(1) + 'px');
      });
    };
    var pedeP = function () { if (!rafP) rafP = requestAnimationFrame(moveP); };
    var ioP = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._v = e.isIntersecting; }); pedeP(); });
    pxs.forEach(function (sec) { sec.classList.add('px-on'); ioP.observe(sec); });
    w.addEventListener('scroll', pedeP, { passive: true });
    w.addEventListener('resize', pedeP);
  }

  /* botão fixo (celular): aparece depois que o formulário (ou o botão) do topo sai da tela, rolando para baixo */
  var barra = d.getElementById('barraCta'), formTopo = d.getElementById('formulario') || d.getElementById('ctaTopo');
  if (barra && formTopo && temIO) {
    new IntersectionObserver(function (es) {
      barra.classList.toggle('on', !es[0].isIntersecting && es[0].boundingClientRect.top < 0);
    }).observe(formTopo);
  }

  /* formulário */
  var f = d.getElementById('formulario');
  if (!f) return;
  if (f.getAttribute('data-obrigado')) OBRIGADO = f.getAttribute('data-obrigado');
  var erro = d.getElementById('formErro'), botao = f.querySelector('button[type="submit"]');
  var tel = f.elements.whatsapp;

  tel.addEventListener('input', function () {
    var v = tel.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 2) v = '(' + v.slice(0, 2) + ') ' + v.slice(2);
    if (v.length > 13) v = v.replace(/(\(\d{2}\) \d{5})(\d)/, '$1-$2');
    else if (v.length > 9) v = v.replace(/(\(\d{2}\) \d{4})(\d)/, '$1-$2');
    tel.value = v;
  });

  var regras = {
    nome: function (v) { return v.trim().length >= 2; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
    whatsapp: function (v) { var n = v.replace(/\D/g, ''); return n.length === 10 || n.length === 11; },
    clinica: function (v) { return v.trim().length >= 2; },
    faturamento: function (v) { return !!v; }
  };

  f.addEventListener('input', function (e) {
    var c = e.target.closest('.campo');
    if (c && c.classList.contains('erro') && regras[e.target.name](e.target.value)) c.classList.remove('erro');
  });
  f.addEventListener('change', function (e) {
    var c = e.target.closest('.campo');
    if (c && regras[e.target.name] && regras[e.target.name](e.target.value)) c.classList.remove('erro');
  });

  var enviando = false;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (enviando) return;
    var primeiro = null;
    Object.keys(regras).forEach(function (k) {
      var campo = f.elements[k], ok = regras[k](campo.value);
      campo.closest('.campo').classList.toggle('erro', !ok);
      campo.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !primeiro) primeiro = campo;
    });
    if (primeiro) {
      erro.textContent = 'Confira os campos destacados.';
      primeiro.focus();
      return;
    }
    erro.textContent = '';
    enviando = true;
    botao.disabled = true;
    botao.firstChild.nodeValue = 'Enviando…';

    var q = new URLSearchParams(w.location.search), dados = {
      nome: f.elements.nome.value.trim(),
      email: f.elements.email.value.trim(),
      whatsapp: '+55' + tel.value.replace(/\D/g, ''),
      clinica: f.elements.clinica.value.trim(),
      faturamento: f.elements.faturamento.value,
      pagina: w.location.origin + w.location.pathname,
      enviado_em: new Date().toISOString()
    };
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach(function (k) {
      if (q.get(k)) dados[k] = q.get(k);
    });

    var foi = false;
    function seguir() { if (foi) return; foi = true; w.location.href = OBRIGADO; }
    if (!ENVIO) { seguir(); return; }
    setTimeout(seguir, 4000);
    /* envio como formulário comum: qualquer webhook (CRM, Make, Zapier, n8n) entende, sem bloqueio do navegador */
    fetch(ENVIO, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(dados), keepalive: true })
      .then(seguir, seguir);
  });
})(window, document);
