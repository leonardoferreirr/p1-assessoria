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

  /* método: o mapa da clínica */
  var DADOS = {
    comercial: { t: 'Comercial', p: 'Do primeiro oi no WhatsApp à avaliação marcada e ao procedimento fechado.', l: ['Roteiro de atendimento para a recepção', 'Como apresentar valor sem baixar o preço', 'Como recuperar a paciente que sumiu'] },
    anuncios: { t: 'Anúncios', p: 'As campanhas certas para o momento da sua clínica, com o investimento que cabe no caixa.', l: ['Quais campanhas rodar e quando', 'Quanto investir por mês', 'O que evitar para a conta não ser bloqueada'] },
    sistemas: { t: 'Sistemas', p: 'Agenda, CRM e rotina organizados, para nada depender da sua memória.', l: ['Agenda e confirmações sem furo', 'Um CRM simples para acompanhar cada paciente', 'Rotina de retorno e manutenção'] },
    gestao: { t: 'Gestão', p: 'Os números que mostram se a clínica está crescendo ou só ficando mais cheia.', l: ['Faturamento, custo e lucro por procedimento', 'Quanto custa trazer cada paciente', 'Meta do mês com acompanhamento semanal'] },
    equipe: { t: 'Equipe', p: 'Uma recepção que vende e uma equipe que sabe o que fazer sem você do lado.', l: ['Treinamento da secretária', 'Metas claras para cada pessoa', 'Como acompanhar sem fazer por elas'] }
  };
  var ORDEM = ['comercial', 'anuncios', 'sistemas', 'gestao', 'equipe'];
  /* onde cada frente nasce no rosto (coordenadas da foto do topo) */
  var ROSTO = { centro: [1206, 438], anuncios: [1181, 312], comercial: [1108, 566], gestao: [1070, 716], sistemas: [1306, 584], equipe: [962, 470] };

  var palco = d.getElementById('palco');
  if (palco) {
    var painel = d.getElementById('painel'), fios = d.getElementById('fios'), poeira = d.getElementById('poeira');
    var nos = [].slice.call(palco.querySelectorAll('.no')).map(function (el) {
      var cs = el.getAttribute('style');
      return { el: el, id: el.getAttribute('data-no'), hx: parseFloat(/--x:([\d.]+)/.exec(cs)[1]) / 100, hy: parseFloat(/--y:([\d.]+)/.exec(cs)[1]) / 100, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    });
    var porId = {}; nos.forEach(function (n) { porId[n.id] = n; });
    var W = 0, H = 0, ativo = 'comercial', vivo = false, morph = 0;

    /* fios: centro até cada frente e o anel entre elas */
    var ns = 'http://www.w3.org/2000/svg', linhas = [];
    ORDEM.forEach(function (id, i) {
      var a = d.createElementNS(ns, 'path'); a.setAttribute('class', 'anel'); fios.appendChild(a);
      linhas.push({ el: a, a: id, b: ORDEM[(i + 1) % ORDEM.length] });
    });
    ORDEM.forEach(function (id) {
      var p = d.createElementNS(ns, 'path'); fios.appendChild(p);
      linhas.push({ el: p, a: 'centro', b: id, raio: true });
    });

    /* pontinhos do rosto que viram as frentes */
    var grao = (poeira.getAttribute('data-p') || '').split(';').filter(Boolean).map(function (s) {
      var c = s.split(',').map(Number), melhor = 'centro', md = 1e9;
      Object.keys(ROSTO).forEach(function (k) { var dd = Math.hypot(ROSTO[k][0] - c[0], ROSTO[k][1] - c[1]); if (dd < md) { md = dd; melhor = k; } });
      var i = d.createElement('i'); poeira.appendChild(i);
      return { el: i, fx: c[0], fy: c[1], dono: melhor };
    });

    var rostoXY = function (px, py) {
      var S = Math.min(W, H) * 0.86;
      return [W / 2 + (px - 1150) / 500 * S, H / 2 + (py - 520) / 500 * S];
    };
    var medirPalco = function () {
      var r = palco.getBoundingClientRect(); W = r.width; H = r.height;
      fios.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      nos.forEach(function (n) {
        var meia = (n.el.querySelector('.rot') ? n.el.querySelector('.rot').offsetWidth + 50 : 70) / 2 + 12;
        n.homeX = Math.max(meia, Math.min(W - meia, n.hx * W)); n.homeY = n.hy * H; n.faceXY = rostoXY(ROSTO[n.id][0], ROSTO[n.id][1]);
      });
      grao.forEach(function (g) { g.faceXY = rostoXY(g.fx, g.fy); });
    };
    var ease = function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };
    var pintar = function () {
      nos.forEach(function (n) { n.el.style.setProperty('--px', n.x.toFixed(1) + 'px'); n.el.style.setProperty('--py', n.y.toFixed(1) + 'px'); });
      linhas.forEach(function (l) {
        var A = porId[l.a], B = porId[l.b];
        l.el.setAttribute('d', 'M' + A.x.toFixed(1) + ' ' + A.y.toFixed(1) + 'L' + B.x.toFixed(1) + ' ' + B.y.toFixed(1));
        if (l.raio) l.el.setAttribute('class', l.b === ativo ? 'ativo' : '');
      });
      fios.style.opacity = morph.toFixed(3);
      var k = ease(morph);
      grao.forEach(function (g) {
        var dono = porId[g.dono], x = g.faceXY[0] + (dono.x - g.faceXY[0]) * k, y = g.faceXY[1] + (dono.y - g.faceXY[1]) * k;
        g.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
        g.el.style.opacity = (1 - k * 1.1 > 0 ? (1 - k * 1.1) * 0.9 : 0).toFixed(3);
      });
    };

    /* física: cada frente volta para casa como se estivesse presa por um elástico */
    var arrastando = null, loop = 0;
    var passo = function () {
      loop = 0; var mexendo = false;
      nos.forEach(function (n) {
        if (n === arrastando) return;
        var ax = (n.tx - n.x) * 0.11, ay = (n.ty - n.y) * 0.11;
        n.vx = (n.vx + ax) * 0.8; n.vy = (n.vy + ay) * 0.8;
        n.x += n.vx; n.y += n.vy;
        if (Math.abs(n.vx) + Math.abs(n.vy) + Math.abs(n.tx - n.x) + Math.abs(n.ty - n.y) > 0.15) mexendo = true;
        else { n.x = n.tx; n.y = n.ty; }
      });
      pintar();
      if (mexendo || arrastando) loop = requestAnimationFrame(passo);
    };
    var acordar = function () { if (!loop) loop = requestAnimationFrame(passo); };
    var alvos = function () {
      nos.forEach(function (n) {
        n.tx = n.homeX; n.ty = n.homeY;
        if (arrastando && n !== arrastando) { n.tx += (arrastando.x - arrastando.homeX) * 0.14; n.ty += (arrastando.y - arrastando.homeY) * 0.14; }
      });
    };

    var montar = function () {
      medirPalco(); palco.classList.add('vivo'); vivo = true;
      nos.forEach(function (n) { n.x = n.faceXY[0]; n.y = n.faceXY[1]; n.tx = n.homeX; n.ty = n.homeY; });
      morph = 0; pintar();
    };
    var abrir = function () {
      if (reduz) { morph = 1; nos.forEach(function (n) { n.x = n.homeX; n.y = n.homeY; }); palco.classList.add('pronto'); pintar(); return; }
      var t0 = performance.now(), dur = 1700, espera = 450;
      var anim = function (agora) {
        var t = Math.max(0, (agora - t0 - espera) / dur), k = ease(t);
        morph = Math.min(1, t);
        nos.forEach(function (n) { n.x = n.faceXY[0] + (n.homeX - n.faceXY[0]) * k; n.y = n.faceXY[1] + (n.homeY - n.faceXY[1]) * k; });
        if (t > 0.35) palco.classList.add('pronto');
        pintar();
        if (t < 1) requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    };

    if (temIO) {
      montar();
      var ioP = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { ioP.disconnect(); abrir(); }
      }, { threshold: 0.45 });
      ioP.observe(palco);
    } else { montar(); morph = 1; palco.classList.add('pronto'); nos.forEach(function (n) { n.x = n.homeX; n.y = n.homeY; }); pintar(); }

    var rz = 0;
    w.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () {
        var ow = W; medirPalco(); if (ow === W) return;
        nos.forEach(function (n) { n.x = n.tx = n.homeX; n.y = n.ty = n.homeY; });
        if (morph < 1) { morph = 1; palco.classList.add('pronto'); }
        pintar();
      }, 120);
    });

    /* arrastar e escolher */
    var ini = null;
    nos.forEach(function (n) {
      if (n.id === 'centro') return;
      n.el.addEventListener('pointerdown', function (e) {
        if (!palco.classList.contains('pronto')) return;
        var r = palco.getBoundingClientRect();
        ini = { x: e.clientX, y: e.clientY, ox: e.clientX - r.left - n.x, oy: e.clientY - r.top - n.y, mov: false };
        arrastando = n; n.el.setPointerCapture(e.pointerId); n.el.style.willChange = 'transform';
        alvos(); acordar();
      });
      n.el.addEventListener('pointermove', function (e) {
        if (arrastando !== n || !ini) return;
        if (!ini.mov && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 6) ini.mov = true;
        if (!ini.mov) return;
        var r = palco.getBoundingClientRect();
        n.x = Math.max(20, Math.min(W - 20, e.clientX - r.left - ini.ox));
        n.y = Math.max(20, Math.min(H - 20, e.clientY - r.top - ini.oy));
        n.vx = n.vy = 0; alvos(); acordar();
      });
      var soltar = function () {
        if (arrastando !== n) return;
        n.arrastou = !!(ini && ini.mov);
        arrastando = null; ini = null; n.el.style.willChange = '';
        alvos(); acordar();
      };
      n.el.addEventListener('pointerup', soltar);
      n.el.addEventListener('pointercancel', soltar);
      /* toque, clique, Enter e espaço chegam aqui; arrastar não troca a frente */
      n.el.addEventListener('click', function () {
        if (n.arrastou) { n.arrastou = false; return; }
        escolher(n.id);
      });
    });

    var escolher = function (id) {
      if (id === ativo) return;
      ativo = id;
      nos.forEach(function (n) { if (n.id !== 'centro') n.el.setAttribute('aria-pressed', n.id === id ? 'true' : 'false'); });
      var dd = DADOS[id];
      d.getElementById('pn').textContent = '0' + (ORDEM.indexOf(id) + 1) + ' de 05';
      d.getElementById('pt').textContent = dd.t;
      d.getElementById('pp').textContent = dd.p;
      d.getElementById('pl').innerHTML = dd.l.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      painel.classList.remove('troca-anim'); void painel.offsetWidth; painel.classList.add('troca-anim');
      pintar();
    };
  }

  /* fases da clínica */
  var FASES = [
    { t: 'Primeiro, a base.', p: 'Antes de anunciar mais, a conversa precisa virar avaliação. A gente começa pelo atendimento, pela agenda e pela indicação, que é onde a clínica nessa fase mais perde paciente.' },
    { t: 'Hora de colocar tráfego pago na operação.', p: 'Com o atendimento redondo, o anúncio passa a dar retorno. Você aprende quais campanhas rodar, quanto investir e como ler o resultado sem depender de ninguém.' },
    { t: 'Gestão e equipe entram no jogo.', p: 'Com mais pacientes, o que segura o crescimento são os números e as pessoas. Precificação revisada, metas semanais e uma recepção que vende sem você do lado.' },
    { t: 'Crescer sem depender só de você.', p: 'Novos procedimentos, mais agendas e processos que fazem a clínica rodar no mesmo padrão, esteja você na sala ou não.' }
  ];
  var regua = d.querySelector('.regua');
  if (regua) {
    var card = d.getElementById('faseCard'), estreito = w.matchMedia('(max-width: 900px)'), atual = 0;
    var posicionar = function () {
      regua.style.setProperty('--fx', estreito.matches ? atual % 2 : atual);
      regua.style.setProperty('--fy', estreito.matches ? Math.floor(atual / 2) : 0);
    };
    regua.addEventListener('change', function (e) {
      atual = +e.target.value; posicionar();
      d.getElementById('faseNum').textContent = atual + 1;
      d.getElementById('faseT').textContent = FASES[atual].t;
      d.getElementById('faseP').textContent = FASES[atual].p;
      card.classList.remove('troca-anim'); void card.offsetWidth; card.classList.add('troca-anim');
    });
    if (estreito.addEventListener) estreito.addEventListener('change', posicionar);
    posicionar();
  }
})();
