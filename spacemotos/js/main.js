(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var WHATS = '5542999757172';
  var HORARIOS = {
    0: [],
    1: [[510, 690], [780, 1080]],
    2: [[510, 690], [780, 1080]],
    3: [[510, 690], [780, 1080]],
    4: [[510, 690], [780, 1080]],
    5: [[510, 690], [780, 1080]],
    6: [[510, 690]]
  };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  function agoraEmPG() {
    try {
      var partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var m = {};
      partes.forEach(function (p) { m[p.type] = p.value; });
      return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(m.weekday), min: (parseInt(m.hour, 10) % 24) * 60 + parseInt(m.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { dia: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function hora(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return h + 'h' + (m ? String(m).padStart(2, '0') : '');
  }

  function status() {
    var el = $('[data-status]');
    if (!el) return;
    var agora = agoraEmPG();
    var faixas = HORARIOS[agora.dia];
    var texto = null, i;
    for (i = 0; i < faixas.length; i++) {
      if (agora.min >= faixas[i][0] && agora.min < faixas[i][1]) {
        texto = 'Aberto agora, até as ' + hora(faixas[i][1]);
        el.classList.add('aberto');
      }
    }
    if (!texto) {
      el.classList.remove('aberto');
      for (i = 0; i < faixas.length; i++) {
        if (agora.min < faixas[i][0]) { texto = 'Fechado agora. Abre hoje às ' + hora(faixas[i][0]); break; }
      }
      if (!texto) {
        var dia = agora.dia, passos = 0;
        do { dia = (dia + 1) % 7; passos++; } while (!HORARIOS[dia].length && passos < 7);
        var nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
        texto = 'Fechado agora. Abre ' + (passos === 1 ? 'amanhã' : nomes[dia]) + ' às ' + hora(HORARIOS[dia][0][0]);
      }
    }
    $('[data-status-texto]', el).textContent = texto;
    el.hidden = false;
    $$('.horarios tr[data-dias]').forEach(function (tr) {
      var dias = tr.getAttribute('data-dias').split(',').map(Number);
      tr.classList.toggle('hoje', dias.indexOf(agora.dia) !== -1);
    });
  }

  function topo() {
    var t = $('[data-topo]');
    var botao = $('[data-menu-botao]');
    var menu = $('[data-menu]');
    function rolar() { t.classList.toggle('rolou', window.scrollY > 40); }
    window.addEventListener('scroll', rolar, { passive: true });
    rolar();
    function fechar() {
      menu.classList.remove('aberto');
      botao.setAttribute('aria-expanded', 'false');
      $('.sr', botao).textContent = 'Abrir menu';
    }
    botao.addEventListener('click', function () {
      var abrir = botao.getAttribute('aria-expanded') !== 'true';
      menu.classList.toggle('aberto', abrir);
      botao.setAttribute('aria-expanded', String(abrir));
      $('.sr', botao).textContent = abrir ? 'Fechar menu' : 'Abrir menu';
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', fechar); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
  }

  function marchas() {
    var visor = $('[data-marcha-atual]');
    var links = $$('[data-menu] a');
    var pontos = $$('.cambio-marchas li');
    var secoes = $$('[data-marcha]');
    var atual = 'N';
    function trocar(g) {
      if (g === atual) return;
      atual = g;
      visor.textContent = g;
      visor.classList.remove('troca');
      void visor.offsetWidth;
      visor.classList.add('troca');
      links.forEach(function (a) { a.classList.toggle('atual', $('span', a).textContent === g); });
      pontos.forEach(function (li) { li.classList.toggle('ativa', li.getAttribute('data-g') === g && g !== 'N'); });
    }
    if (!('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) { if (i.isIntersecting) trocar(i.target.getAttribute('data-marcha')); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secoes.forEach(function (s) { obs.observe(s); });
  }

  function revelar() {
    var els = $$('.revela');
    if (!('IntersectionObserver' in window) || calmo) { els.forEach(function (e) { e.classList.add('visivel'); }); return; }
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) {
        if (i.isIntersecting) { i.target.classList.add('visivel'); obs.unobserve(i.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e) { obs.observe(e); });
  }

  function fotoHero() {
    var fig = $('.hero-foto');
    if (!fig) return;
    var img = $('img', fig);
    function ok() { fig.classList.add('carregou'); }
    if (img.complete) ok(); else img.addEventListener('load', ok);
  }

  function pedido() {
    var p = $('[data-pedido]');
    if (!p) return;
    var link = $('[data-pedido-link]', p);
    var moto = $('#moto', p);
    function montar() {
      var marcado = $('input[name="servico"]:checked', p);
      var servico = marcado ? marcado.value : 'um serviço';
      var modelo = moto.value.replace(/\s+/g, ' ').trim().slice(0, 60);
      var texto = 'Olá, vim pelo site e quero um orçamento de ' + servico + (modelo ? ' para a minha ' + modelo : ' para a minha moto') + '.';
      link.href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(texto);
    }
    $$('input', p).forEach(function (i) { i.addEventListener('input', montar); i.addEventListener('change', montar); });
    montar();
  }

  function mapa() {
    var m = $('[data-mapa]');
    if (!m) return;
    $('[data-mapa-btn]', m).addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=Space%20Motos%2C%20Av.%20Visconde%20de%20Taunay%2C%202601%2C%20Ponta%20Grossa%20PR&output=embed';
      f.title = 'Mapa com a localização da Space Motos';
      f.loading = 'lazy';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      m.innerHTML = '';
      m.classList.add('carregado');
      m.appendChild(f);
    });
  }

  function motoProgresso() {
    var moto = $('[data-moto]');
    var feita = $('[data-trilha-feita]');
    if (!moto) return;
    var svg = $('.moto-svg', moto);
    var rodas = $$('.roda', moto);
    var ultimoY = window.scrollY;
    var ultimoT = performance.now();
    var grau = 0;
    var parado = null;
    var pedido = false;

    function desenhar() {
      pedido = false;
      var y = window.scrollY;
      var total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, y / total));
      var largura = moto.parentNode.clientWidth;
      var margem = moto.offsetWidth / 2;
      var x = margem + p * (largura - margem * 2);
      moto.style.transform = 'translateX(' + x + 'px)';
      feita.style.width = (p * 100) + '%';

      var agora = performance.now();
      var dt = Math.max(16, agora - ultimoT);
      var vel = (y - ultimoY) / dt;
      if (y !== ultimoY) moto.classList.toggle('volta', y < ultimoY);
      ultimoY = y;
      ultimoT = agora;

      rodas.forEach(function (r) { r.style.transform = 'rotate(' + (y * 1.2) + 'deg)'; });

      if (!calmo) {
        var alvo = Math.min(38, Math.abs(vel) * 14);
        grau = Math.max(alvo, grau * .85);
        svg.style.transform = 'rotate(' + (-grau) + 'deg)';
        moto.classList.add('andando');
        clearTimeout(parado);
        parado = setTimeout(function () {
          grau = 0;
          svg.style.transform = 'rotate(0deg)';
          moto.classList.remove('andando');
        }, 180);
      }
    }

    function pedir() {
      if (!pedido) { pedido = true; requestAnimationFrame(desenhar); }
    }
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    desenhar();
    moto.classList.remove('andando');
  }

  function parallax() {
    var foto = $('.hero-foto');
    if (!foto || calmo) return;
    var pedido = false;
    window.addEventListener('scroll', function () {
      if (pedido) return;
      pedido = true;
      requestAnimationFrame(function () {
        pedido = false;
        var y = window.scrollY;
        if (y < window.innerHeight * 1.2) foto.style.transform = 'translateY(' + (y * .12) + 'px)';
      });
    }, { passive: true });
  }

  function contagiros() {
    var c = $('[data-contagiros]');
    if (!c) return;
    var ponteiro = $('[data-ponteiro]', c);
    var marcha = -100;
    var alvo = -100;
    var giro = -100;
    var ultimoY = window.scrollY;
    var ultimoT = performance.now();
    var acelerando = false;
    function por(v) { ponteiro.style.transform = 'rotate(' + v + 'deg)'; }
    if (calmo) { por(marcha); return; }
    por(-135);
    setTimeout(function () {
      acelerando = true;
      var inicio = performance.now();
      function arranque(t) {
        var p = Math.min(1, (t - inicio) / 1400);
        var v = p < .45 ? -135 + (p / .45) * 245 : 110 - ((p - .45) / .55) * 210;
        por(v);
        if (p < 1) requestAnimationFrame(arranque); else { acelerando = false; giro = marcha; requestAnimationFrame(laco); }
      }
      requestAnimationFrame(arranque);
    }, 900);
    window.addEventListener('scroll', function () {
      var agora = performance.now();
      var vel = Math.abs(window.scrollY - ultimoY) / Math.max(16, agora - ultimoT);
      ultimoY = window.scrollY;
      ultimoT = agora;
      alvo = Math.min(118, marcha + vel * 90);
    }, { passive: true });
    function laco(t) {
      if (!acelerando) {
        alvo += (marcha - alvo) * .04;
        giro += (alvo - giro) * .18;
        por(giro + Math.sin(t / 70) * 1.2);
      }
      requestAnimationFrame(laco);
    }
  }

  function provador() {
    var p = $('[data-provador]');
    if (!p) return;
    var base = $('.camada-base', p).parentNode;
    var nova = $('.provador-nova', p);
    var spray = $('.spray', p);
    var nome = $('[data-provador-nome]', p);
    var botoes = $$('[data-escolha]', p);
    var cores = { azul: 'rgba(111,141,255,.6)', candy: 'rgba(255,31,90,.6)', cromo: 'rgba(230,236,248,.7)', hidro: 'rgba(120,125,140,.6)', laranja: 'rgba(255,122,26,.6)', verde: 'rgba(120,220,60,.6)' };
    var ocupado = false;
    var fila = null;
    function pintar(btn) {
      var tinta = btn.getAttribute('data-escolha');
      if (base.getAttribute('data-tinta') === tinta && !ocupado) return;
      if (ocupado) { fila = btn; return; }
      botoes.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      nome.textContent = btn.textContent.trim();
      nome.classList.remove('troca'); void nome.offsetWidth; nome.classList.add('troca');
      nova.setAttribute('data-tinta', tinta);
      if (calmo) { base.setAttribute('data-tinta', tinta); return; }
      ocupado = true;
      spray.style.setProperty('--cor-spray', cores[tinta]);
      nova.classList.remove('pintando'); spray.classList.remove('vai'); p.classList.remove('treme');
      void nova.offsetWidth;
      nova.classList.add('pintando'); spray.classList.add('vai'); p.classList.add('treme');
      setTimeout(function () {
        base.setAttribute('data-tinta', tinta);
        nova.classList.remove('pintando');
        spray.classList.remove('vai');
        p.classList.remove('treme');
        ocupado = false;
        if (fila) { var f = fila; fila = null; pintar(f); }
      }, 1150);
    }
    botoes.forEach(function (b) { b.addEventListener('click', function () { pintar(b); }); });
    if ('IntersectionObserver' in window && !calmo) {
      var demo = new IntersectionObserver(function (itens) {
        if (itens[0].isIntersecting) {
          demo.disconnect();
          setTimeout(function () { if (base.getAttribute('data-tinta') === 'azul') pintar($('[data-escolha="candy"]', p)); }, 900);
        }
      }, { threshold: .5 });
      demo.observe(p);
    }
  }

  function pneus() {
    var els = $$('.pneu');
    if (!('IntersectionObserver' in window) || calmo) { els.forEach(function (e) { e.classList.add('visivel'); }); return; }
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) { if (i.isIntersecting) { i.target.classList.add('visivel'); obs.unobserve(i.target); } });
    }, { threshold: 1 });
    els.forEach(function (e) { obs.observe(e); });
  }

  function inclinar() {
    if (calmo || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    $$('.galeria figure, .foto-grande, .pintura-dupla figure, .foto-mecanica').forEach(function (el) {
      el.classList.add('inclina');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5;
        var y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(800px) rotateY(' + (x * 9) + 'deg) rotateX(' + (-y * 9) + 'deg) scale(1.02)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  function carrossel() {
    var trilho = $('[data-trilho]');
    if (!trilho) return;
    var ant = $('[data-ant]');
    var prox = $('[data-prox]');
    var cont = $('[data-contador]');
    var cards = trilho.children;
    function passo() { var c = cards[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(trilho).columnGap || 0) : trilho.clientWidth; }
    function porTela() { return Math.max(1, Math.round(trilho.clientWidth / passo())); }
    function atualizar() {
      var max = trilho.scrollWidth - trilho.clientWidth - 2;
      ant.disabled = trilho.scrollLeft <= 2;
      prox.disabled = trilho.scrollLeft >= max;
      var primeiro = Math.round(trilho.scrollLeft / passo()) + 1;
      var ultimo = Math.min(cards.length, primeiro + porTela() - 1);
      cont.textContent = (primeiro === ultimo ? primeiro : primeiro + '–' + ultimo) + ' de ' + cards.length;
    }
    function mover(d) { trilho.scrollBy({ left: d * passo() * porTela(), behavior: calmo ? 'auto' : 'smooth' }); }
    ant.addEventListener('click', function () { mover(-1); });
    prox.addEventListener('click', function () { mover(1); });
    trilho.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
    });
    var t;
    trilho.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(atualizar, 60); }, { passive: true });
    window.addEventListener('resize', atualizar);
    atualizar();
    var mostrar = function () { [].forEach.call(cards, function (c, i) { setTimeout(function () { c.classList.add('visto'); }, calmo ? 0 : i * 110); }); };
    if (calmo || !('IntersectionObserver' in window)) { mostrar(); return; }
    var o = new IntersectionObserver(function (ents) {
      if (!ents[0].isIntersecting) return;
      mostrar();
      o.disconnect();
    }, { threshold: .2 });
    o.observe(trilho);
  }

  status();
  topo();
  contagiros();
  provador();
  pneus();
  inclinar();
  carrossel();
  motoProgresso();
  parallax();
  marchas();
  revelar();
  fotoHero();
  pedido();
  mapa();
}());
