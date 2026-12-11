(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var WHATS = '5542999077777';
  var HORARIOS = { 0: null, 1: [540, 1080], 2: [540, 1080], 3: [540, 1080], 4: [540, 1080], 5: [540, 1080], 6: [540, 780] };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  function agoraEmPG() {
    try {
      var partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var m = {};
      partes.forEach(function (p) { m[p.type] = p.value; });
      return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(m.weekday), min: (parseInt(m.hour, 10) % 24) * 60 + parseInt(m.minute, 10), h: (parseInt(m.hour, 10) % 24), m: parseInt(m.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { dia: d.getDay(), min: d.getHours() * 60 + d.getMinutes(), h: d.getHours(), m: d.getMinutes() };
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
    var faixa = HORARIOS[agora.dia];
    var texto;
    if (faixa && agora.min >= faixa[0] && agora.min < faixa[1]) {
      texto = 'Aberto agora, até as ' + hora(faixa[1]);
      el.classList.add('aberto');
    } else {
      el.classList.remove('aberto');
      if (faixa && agora.min < faixa[0]) {
        texto = 'Fechado agora. Abre hoje às ' + hora(faixa[0]);
      } else {
        var dia = agora.dia, passos = 0;
        do { dia = (dia + 1) % 7; passos++; } while (!HORARIOS[dia] && passos < 7);
        var nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
        texto = 'Fechado agora. Abre ' + (passos === 1 ? 'amanhã' : nomes[dia]) + ' às ' + hora(HORARIOS[dia][0]);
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

    var links = $$('a[href^="#"]', menu);
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (itens) {
        itens.forEach(function (i) {
          if (!i.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('atual', a.getAttribute('href') === '#' + i.target.id); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      links.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) obs.observe(s); });
    }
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

  function contadores() {
    $$('[data-conta]').forEach(function (el) {
      var alvo = parseFloat(el.getAttribute('data-conta'));
      var casas = parseInt(el.getAttribute('data-casas') || '0', 10);
      if (calmo) return;
      var inicio = null, dur = 1600;
      el.textContent = (0).toFixed(casas).replace('.', ',');
      setTimeout(function () {
        function passo(t) {
          if (!inicio) inicio = t;
          var p = Math.min((t - inicio) / dur, 1);
          var e = 1 - Math.pow(1 - p, 3);
          el.textContent = (alvo * e).toFixed(casas).replace('.', ',');
          if (p < 1) requestAnimationFrame(passo);
        }
        requestAnimationFrame(passo);
      }, 700);
    });
  }

  function fotoHero() {
    var fig = $('.hero-foto');
    var img = $('img', fig);
    function ok() { fig.classList.add('carregou'); }
    if (img.complete) ok(); else img.addEventListener('load', ok);
  }

  function chave() {
    var c = $('[data-chave]');
    if (!c) return;
    var aviso = $('[data-chave-aviso]', c);
    var dica = $('[data-chave-dica]', c);
    var textos = { trancar: 'Trancado', destravar: 'Destravado', 'porta-malas': 'Porta-malas aberto' };
    setTimeout(function () { c.classList.add('aberta'); }, calmo ? 0 : 1700);

    function acao(btn) {
      var tipo = btn.getAttribute('data-acao');
      btn.classList.add('apertado');
      setTimeout(function () { btn.classList.remove('apertado'); }, 140);
      dica.classList.add('some');
      if (navigator.vibrate) { try { navigator.vibrate(18); } catch (e) {} }
      if (tipo === 'lamina') {
        c.classList.toggle('aberta');
        mostrar(c.classList.contains('aberta') ? 'Lâmina aberta' : 'Lâmina fechada');
        return;
      }
      c.classList.remove('pisca');
      void c.offsetWidth;
      c.classList.add('pisca');
      mostrar(textos[tipo]);
    }
    function mostrar(t) {
      aviso.textContent = t;
      aviso.classList.remove('mostra');
      void aviso.offsetWidth;
      aviso.classList.add('mostra');
    }
    $$('[data-acao]', c).forEach(function (b) {
      b.addEventListener('click', function () { acao(b); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); acao(b); }
      });
    });
  }

  function servicos() {
    $$('[data-servico]').forEach(function (s) {
      var b = $('.servico-cabeca', s);
      b.addEventListener('click', function () {
        var abrir = !s.classList.contains('aberto');
        s.classList.toggle('aberto', abrir);
        b.setAttribute('aria-expanded', String(abrir));
      });
    });
  }

  var wizard = null;

  function pedido() {
    var w = $('[data-wizard]');
    if (!w) return;
    var estado = { passo: 1, situacao: null, texto: '', marca: '' };
    var paineis = $$('[data-painel]', w);
    var indicadores = $$('[data-indicador]');
    var barra = $('[data-barra]', w);
    var modelo = $('#modelo');
    var detalhe = $('#detalhe');
    var local = $('[data-local]', w);
    var balao = $('[data-balao]', w);
    var link = $('[data-pedido-link]', w);
    var digitando = null;

    function ir(n, voltar) {
      paineis.forEach(function (p) {
        var ativo = Number(p.getAttribute('data-painel')) === n;
        p.hidden = !ativo;
        p.classList.remove('entra', 'entra-volta');
        if (ativo && !calmo) { void p.offsetWidth; p.classList.add(voltar ? 'entra-volta' : 'entra'); }
      });
      indicadores.forEach(function (li) {
        var i = Number(li.getAttribute('data-indicador'));
        li.classList.toggle('ativo', i === n);
        li.classList.toggle('feito', i < n);
      });
      barra.style.width = (n / 3 * 100) + '%';
      estado.passo = n;
      var titulo = $('[data-painel="' + n + '"] .painel-titulo', w);
      if (titulo && document.activeElement && w.contains(document.activeElement)) titulo.focus({ preventScroll: true });
      if (n === 3) mostrarMensagem();
    }

    function escolher(valor) {
      var btn = $('[data-situacao="' + valor + '"]', w);
      if (!btn) return;
      $$('.situacao', w).forEach(function (b) { b.setAttribute('aria-checked', String(b === btn)); });
      estado.situacao = valor;
      estado.texto = btn.getAttribute('data-texto');
      var casa = valor === 'casa';
      $('[data-parte-carro]', w).hidden = casa;
      $('[data-parte-casa]', w).hidden = !casa;
      $('[data-titulo-2]', w).textContent = casa ? 'Conte um pouco mais' : 'Qual é o carro?';
    }

    $$('.situacao', w).forEach(function (b) {
      b.addEventListener('click', function () {
        escolher(b.getAttribute('data-situacao'));
        setTimeout(function () { ir(2); }, calmo ? 0 : 260);
      });
    });

    $$('.chip', w).forEach(function (c) {
      c.addEventListener('click', function () {
        var ja = c.getAttribute('aria-checked') === 'true';
        $$('.chip', w).forEach(function (o) { o.setAttribute('aria-checked', 'false'); });
        c.setAttribute('aria-checked', String(!ja));
        estado.marca = ja ? '' : c.textContent.trim();
        if (!ja) modelo.focus({ preventScroll: true });
      });
    });

    $$('[data-voltar]', w).forEach(function (b) { b.addEventListener('click', function () { ir(estado.passo - 1, true); }); });
    $('[data-avancar]', w).addEventListener('click', function () { ir(3); });
    modelo.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ir(3); } });
    detalhe.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ir(3); } });

    function montar() {
      var msg = 'Olá, vim pelo site da Casa das Fechaduras.\n' + (estado.texto || 'Preciso de um orçamento') + '.';
      if (estado.situacao === 'casa') {
        var d = detalhe.value.trim();
        if (d) msg += '\n' + d.charAt(0).toUpperCase() + d.slice(1) + (/[.!?]$/.test(d) ? '' : '.');
      } else {
        var carro = [estado.marca === 'Outra' ? '' : estado.marca, modelo.value.trim()].filter(Boolean).join(' ');
        if (carro) msg += '\nCarro: ' + carro + '.';
        if (local.checked) msg += '\nO carro está parado na rua, preciso de atendimento no local. Vou mandar a localização.';
      }
      return msg;
    }

    function mostrarMensagem() {
      var msg = montar();
      link.href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(msg);
      var agora = agoraEmPG();
      $('[data-hora]', w).textContent = String(agora.h).padStart(2, '0') + ':' + String(agora.m).padStart(2, '0');
      clearInterval(digitando);
      var statusConversa = $('[data-conversa-status]', w);
      if (calmo) { balao.textContent = msg; return; }
      balao.textContent = '';
      balao.classList.add('digitando');
      statusConversa.textContent = 'digitando...';
      var i = 0;
      digitando = setInterval(function () {
        i += 2;
        balao.textContent = msg.slice(0, i);
        if (i >= msg.length) {
          clearInterval(digitando);
          balao.textContent = msg;
          balao.classList.remove('digitando');
          statusConversa.textContent = 'online';
        }
      }, 16);
    }

    wizard = {
      escolher: function (valor, comLocal) {
        escolher(valor);
        if (comLocal) local.checked = true;
        ir(2);
      }
    };
  }

  function atalhosServico() {
    $$('[data-escolhe]').forEach(function (a) {
      a.addEventListener('click', function () {
        if (wizard) wizard.escolher(a.getAttribute('data-escolhe'), a.hasAttribute('data-local-sim'));
      });
    });
  }

  function galeria() {
    var lista = $('[data-galeria]');
    if (!lista) return;
    $$('[data-galeria-seta]').forEach(function (b) {
      b.addEventListener('click', function () {
        var item = $('li', lista);
        var passo = item ? item.getBoundingClientRect().width + 16 : 300;
        lista.scrollBy({ left: passo * Number(b.getAttribute('data-galeria-seta')), behavior: calmo ? 'auto' : 'smooth' });
      });
    });

    var visor = $('[data-visor]');
    var img = $('[data-visor-img]', visor);
    var legenda = $('[data-visor-legenda]', visor);
    var fotos = $$('.foto', lista);
    var atual = 0;
    var origem = null;

    function mostrar(i) {
      atual = (i + fotos.length) % fotos.length;
      var f = $('img', fotos[atual]);
      img.src = f.getAttribute('data-grande');
      img.alt = f.alt;
      legenda.textContent = $('span', fotos[atual]).textContent;
      img.style.animation = 'none';
      void img.offsetWidth;
      img.style.animation = '';
    }
    fotos.forEach(function (f, i) {
      f.addEventListener('click', function () {
        origem = f;
        mostrar(i);
        if (typeof visor.showModal === 'function') visor.showModal(); else visor.setAttribute('open', '');
        document.body.classList.add('travado');
      });
    });
    function fechar() {
      if (visor.open && typeof visor.close === 'function') visor.close(); else visor.removeAttribute('open');
    }
    visor.addEventListener('close', function () {
      document.body.classList.remove('travado');
      if (origem) origem.focus();
    });
    $('[data-visor-fechar]', visor).addEventListener('click', fechar);
    $$('[data-visor-seta]', visor).forEach(function (b) {
      b.addEventListener('click', function () { mostrar(atual + Number(b.getAttribute('data-visor-seta'))); });
    });
    visor.addEventListener('click', function (e) { if (e.target === visor) fechar(); });
    visor.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') mostrar(atual + 1);
      if (e.key === 'ArrowLeft') mostrar(atual - 1);
    });
    var x0 = null;
    visor.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    visor.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  function carrossel() {
    var c = $('[data-carrossel]');
    if (!c) return;
    var trilho = $('[data-trilho]', c);
    var slides = $$('.depoimento', trilho);
    var pontos = $('[data-pontos]', c);
    var atual = 0, timer = null, pausado = false;
    slides.forEach(function (s, i) {
      s.setAttribute('aria-roledescription', 'avaliação');
      s.setAttribute('aria-label', (i + 1) + ' de ' + slides.length);
      var p = document.createElement('button');
      p.type = 'button';
      p.className = 'ponto';
      p.setAttribute('aria-label', 'Mostrar avaliação ' + (i + 1));
      p.addEventListener('click', function () { ir(i); reiniciar(); });
      pontos.appendChild(p);
    });
    var bolinhas = $$('.ponto', pontos);
    function ir(i) {
      atual = (i + slides.length) % slides.length;
      trilho.style.transform = 'translateX(' + (-100 * atual) + '%)';
      slides.forEach(function (s, j) { s.setAttribute('aria-hidden', String(j !== atual)); });
      bolinhas.forEach(function (b, j) { b.setAttribute('aria-current', String(j === atual)); });
    }
    function reiniciar() {
      clearInterval(timer);
      if (calmo) return;
      timer = setInterval(function () { if (!pausado) ir(atual + 1); }, 5500);
    }
    c.addEventListener('mouseenter', function () { pausado = true; });
    c.addEventListener('mouseleave', function () { pausado = false; });
    c.addEventListener('focusin', function () { pausado = true; });
    c.addEventListener('focusout', function () { pausado = false; });
    var x0 = null;
    trilho.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; pausado = true; }, { passive: true });
    trilho.addEventListener('touchend', function (e) {
      if (x0 !== null) {
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) { ir(atual + (dx < 0 ? 1 : -1)); reiniciar(); }
      }
      x0 = null;
      pausado = false;
    });
    ir(0);
    reiniciar();
  }

  function mapa() {
    var caixa = $('[data-mapa]');
    var btn = $('[data-mapa-btn]');
    if (!caixa || !btn) return;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=Chaveiro+Casa+das+Fechaduras,+Av.+Bonif%C3%A1cio+Vilela,+113,+Ponta+Grossa+PR&output=embed';
      f.title = 'Mapa com a localização do Chaveiro Casa das Fechaduras';
      f.loading = 'lazy';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      caixa.innerHTML = '';
      caixa.appendChild(f);
      caixa.classList.add('carregado');
    });
  }

  function balaoWhats() {
    var b = $('[data-whats-balao]');
    if (!b) return;
    var fechado = false;
    $('[data-whats-balao-fechar]', b).addEventListener('click', function () { fechado = true; b.hidden = true; });
    setTimeout(function () { if (!fechado) b.hidden = false; }, 6000);
    setTimeout(function () { b.hidden = true; }, 18000);
  }

  status();
  setInterval(status, 60000);
  topo();
  revelar();
  contadores();
  fotoHero();
  chave();
  servicos();
  pedido();
  atalhosServico();
  galeria();
  carrossel();
  mapa();
  balaoWhats();
})();
