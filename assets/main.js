/* P1 Assessoria: interações do site. Sem bibliotecas. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduz = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Contato: troque pelo WhatsApp da P1 quando o número chegar.
     Exemplo: 'https://wa.me/5534999999999?text=' + encodeURIComponent('Oi, vim pelo site da P1 Assessoria.') */
  var CONTATO = 'https://ig.me/m/grupo.p1';
  d.querySelectorAll('[data-contato]').forEach(function (a) {
    a.href = CONTATO; a.target = '_blank'; a.rel = 'noopener';
  });

  /* topo com fundo ao rolar */
  var topo = d.getElementById('topo'), rolouRaf = 0;
  function rolou() { rolouRaf = 0; topo.classList.toggle('rolou', w.scrollY > 40); }
  w.addEventListener('scroll', function () { if (!rolouRaf) rolouRaf = requestAnimationFrame(rolou); }, { passive: true });
  rolou();

  var temIO = 'IntersectionObserver' in w;

  /* revelar no scroll */
  var rvs = d.querySelectorAll('.rv');
  if (temIO && !reduz) {
    var ioRv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ioRv.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { ioRv.observe(el); });
  } else rvs.forEach(function (el) { el.classList.add('in'); });

  /* troque isso, por isso */
  var trocas = d.querySelectorAll('.troca');
  if (temIO && !reduz) {
    var ioT = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); ioT.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -22% 0px', threshold: 0.6 });
    trocas.forEach(function (el) { ioT.observe(el); });
  } else trocas.forEach(function (el) { el.classList.add('on'); });

  /* pausar enfeites fora da tela */
  var hero = d.querySelector('.hero'), faixa = d.querySelector('.faixa');
  if (temIO) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle(e.target === faixa ? 'parada' : 'fora', !e.isIntersecting); });
    }).observe(hero);
    var ioF = new IntersectionObserver(function (es) { faixa.classList.toggle('parada', !es[0].isIntersecting); });
    ioF.observe(faixa);
  }

  /* hero: pontos crescem perto do cursor */
  var marcas = d.querySelector('.marcas');
  if (marcas && !reduz && w.matchMedia('(hover: hover)').matches) {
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

  /* método: as cinco frentes giram em volta da clínica */
  var orbita = d.getElementById('orbita'), roteiro = d.querySelector('.roteiro');
  if (orbita) {
    var chips = [].slice.call(orbita.querySelectorAll('.orb-chip'));
    var itensR = roteiro ? [].slice.call(roteiro.children) : [];
    var aneis = orbita.querySelectorAll('.orb-aneis ellipse'), svgA = orbita.querySelector('.orb-aneis');
    var OW = 0, OH = 0, rx = 0, ry = 0, giro = 0, ultimo = 0, oRaf = 0, visivel = false, parado = false, frente = '';
    var medirO = function () {
      var r = orbita.getBoundingClientRect(); OW = r.width; OH = r.height;
      var meia = 0; chips.forEach(function (c) { meia = Math.max(meia, c.offsetWidth / 2); });
      rx = Math.min(OW * 0.44, OW / 2 - meia - 6); ry = OH * (OW < 700 ? 0.4 : 0.36);
      svgA.setAttribute('viewBox', '0 0 ' + OW + ' ' + OH); svgA.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      var esc = [[1, 1], [0.72, 0.66], [1.1, 1.24]];
      for (var i = 0; i < aneis.length; i++) {
        aneis[i].setAttribute('cx', OW / 2); aneis[i].setAttribute('cy', OH / 2);
        aneis[i].setAttribute('rx', rx * esc[i][0]); aneis[i].setAttribute('ry', ry * esc[i][1]);
      }
    };
    var acender = function (id) {
      if (id === frente) return; frente = id;
      chips.forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-f') === id); });
      itensR.forEach(function (li) { li.classList.toggle('on', li.getAttribute('data-f') === id); });
    };
    var posicionarO = function () {
      var maisPerto = null, py = -2;
      chips.forEach(function (c, i) {
        var a = giro + i / chips.length * Math.PI * 2 + Math.PI / 2, sx = Math.cos(a), sy = Math.sin(a);
        var x = OW / 2 + sx * rx, y = OH / 2 + sy * ry, prof = (sy + 1) / 2;
        c.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + (0.8 + prof * 0.2).toFixed(3) + ')';
        c.style.opacity = (0.72 + prof * 0.28).toFixed(3);
        var z = sy < -0.05 ? '3' : '8'; if (c.style.zIndex !== z) c.style.zIndex = z;
        if (sy > py) { py = sy; maisPerto = c; }
      });
      if (!parado && maisPerto) acender(maisPerto.getAttribute('data-f'));
    };
    var rodar = function (t) {
      oRaf = 0;
      if (ultimo) giro += Math.min(t - ultimo, 50) * 0.0001;
      ultimo = t; posicionarO();
      if (visivel && !parado && !reduz) oRaf = requestAnimationFrame(rodar);
    };
    var tocar = function () { ultimo = 0; if (!oRaf && visivel && !parado && !reduz) oRaf = requestAnimationFrame(rodar); };
    medirO(); posicionarO(); orbita.classList.add('viva');
    if (temIO) new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; tocar(); }).observe(orbita);
    var rzO = 0;
    w.addEventListener('resize', function () { clearTimeout(rzO); rzO = setTimeout(function () { medirO(); posicionarO(); }, 120); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { medirO(); posicionarO(); });
    /* passar o mouse numa frente do roteiro para a órbita e acende a frente */
    if (w.matchMedia('(hover: hover)').matches) {
      itensR.forEach(function (li) {
        li.addEventListener('mouseenter', function () { parado = true; acender(li.getAttribute('data-f')); });
        li.addEventListener('mouseleave', function () { parado = false; tocar(); });
      });
    }
  }

  /* fases da clínica */
  var FASES = [
    { t: 'Primeiro, a base.', p: 'Antes de anunciar mais, a conversa precisa virar avaliação. A gente começa pelo atendimento, pela agenda e pela indicação, que é onde a clínica nessa fase mais perde paciente.', f: ['Atendimento no WhatsApp', 'Agenda', 'Indicação'] },
    { t: 'Hora de colocar tráfego pago na operação.', p: 'Com o atendimento redondo, o anúncio passa a dar retorno. Você aprende quais campanhas rodar, quanto investir e como ler o resultado sem depender de ninguém.', f: ['Campanhas certas', 'Investimento por mês', 'Leitura do resultado'] },
    { t: 'Gestão e equipe entram no jogo.', p: 'Com mais pacientes, o que segura o crescimento são os números e as pessoas. Precificação revisada, metas semanais e uma recepção que vende sem você do lado.', f: ['Precificação', 'Metas semanais', 'Recepção que vende'] },
    { t: 'Crescer sem depender só de você.', p: 'Novos procedimentos, mais agendas e processos que fazem a clínica rodar no mesmo padrão, esteja você na sala ou não.', f: ['Novos procedimentos', 'Mais agendas', 'Processos'] }
  ];
  var regua = d.querySelector('.regua');
  if (regua) {
    var card = d.querySelector('.fase-card'), estreito = w.matchMedia('(max-width: 900px)'), atual = 0;
    var degraus = [].slice.call(d.querySelectorAll('#degraus i'));
    var posicionar = function () {
      regua.style.setProperty('--fx', estreito.matches ? atual % 2 : atual);
      regua.style.setProperty('--fy', estreito.matches ? Math.floor(atual / 2) : 0);
      degraus.forEach(function (g, i) { g.className = i < atual ? 'feito' : i === atual ? 'agora' : ''; });
    };
    regua.addEventListener('change', function (e) {
      atual = +e.target.value; posicionar();
      d.getElementById('faseT').textContent = FASES[atual].t;
      d.getElementById('faseP').textContent = FASES[atual].p;
      d.getElementById('faseF').innerHTML = FASES[atual].f.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      card.classList.remove('troca-anim'); void card.offsetWidth; card.classList.add('troca-anim');
    });
    if (estreito.addEventListener) estreito.addEventListener('change', posicionar);
    posicionar();
  }
})();
