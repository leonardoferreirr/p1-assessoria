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
      mesItens.forEach(function (li) { li.classList.toggle('on', li.getBoundingClientRect().top + ini <= alvo); });
    };
    var pedeLinha = function () { if (vendoM && !rafM) rafM = requestAnimationFrame(linha); };
    if (temIO) new IntersectionObserver(function (es) { vendoM = es[0].isIntersecting; pedeLinha(); }).observe(meses);
    w.addEventListener('scroll', pedeLinha, { passive: true });
    w.addEventListener('resize', pedeLinha);
    linha();
  }

  /* botão fixo (celular): aparece depois que o formulário do topo sai da tela, rolando para baixo */
  var barra = d.getElementById('barraCta'), formTopo = d.getElementById('formulario');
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
