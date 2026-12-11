(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var WHATS = '5547999643902';
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HORARIOS = { 0: [], 1: [[480, 1080]], 2: [[480, 1080]], 3: [[480, 1080]], 4: [[480, 1080]], 5: [[480, 1080]], 6: [] };

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  function agora() {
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
    var a = agora();
    var faixas = HORARIOS[a.dia];
    var texto = null, i;
    for (i = 0; i < faixas.length; i++) {
      if (a.min >= faixas[i][0] && a.min < faixas[i][1]) {
        texto = 'Aberto agora, até as ' + hora(faixas[i][1]);
        el.classList.add('aberto');
      }
    }
    if (!texto) {
      for (i = 0; i < faixas.length; i++) {
        if (a.min < faixas[i][0]) { texto = 'Fechado agora. Abre hoje às ' + hora(faixas[i][0]); break; }
      }
    }
    if (!texto) {
      var dia = a.dia, passos = 0;
      do { dia = (dia + 1) % 7; passos++; } while (!HORARIOS[dia].length && passos < 7);
      var nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
      texto = 'Fechado agora. Abre ' + (passos === 1 ? 'amanhã' : nomes[dia]) + ' às ' + hora(HORARIOS[dia][0][0]);
    }
    $('[data-status-texto]', el).textContent = texto;
    el.hidden = false;
    $$('.horarios tr[data-dias]').forEach(function (tr) {
      var dias = tr.getAttribute('data-dias').split(',').map(Number);
      tr.classList.toggle('hoje', dias.indexOf(a.dia) !== -1);
    });
  }

  function pedido() {
    var box = $('[data-pedido]');
    if (!box) return;
    var link = $('[data-pedido-link]', box);
    var medidas = $('#medidas', box);
    var soBox = $('[data-so-box]', box);
    var sim = $('[data-simulador]', box);
    function val(n) { return $('input[name="' + n + '"]:checked', box).value; }
    function montar() {
      var tipo = val('tipo');
      var ehBox = tipo === 'box de banheiro';
      soBox.classList.toggle('fechado', !ehBox);
      $$('input', soBox).forEach(function (i) { i.disabled = !ehBox; });
      var texto = 'Olá, vim pelo site e quero um orçamento de ' + tipo;
      if (ehBox) texto += ' ' + val('modelo') + ', porta ' + val('porta') + ', perfil ' + val('perfil');
      texto += '.';
      var qtd = val('qtd');
      texto += qtd === '1' ? ' É para 1 ambiente.' : ' São ' + qtd + ' ambientes.';
      var m = medidas.value.replace(/\s+/g, ' ').trim().slice(0, 80);
      if (m) texto += ' Medidas: ' + m + '.';
      link.href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(texto);
      if (sim) {
        sim.setAttribute('data-modelo', val('modelo') === 'com grade' ? 'grade' : 'liso');
        sim.setAttribute('data-porta', val('porta') === 'de abrir' ? 'abrir' : 'correr');
        sim.setAttribute('data-perfil', val('perfil').split(' ')[0]);
      }
    }
    box.addEventListener('change', function (e) {
      montar();
      if (sim && e.target.name === 'porta') demo();
    });
    medidas.addEventListener('input', montar);
    montar();
    if (!sim) return;
    var timer;
    function demo() {
      if (calmo) return;
      clearTimeout(timer);
      sim.classList.remove('aberto');
      timer = setTimeout(function () {
        sim.classList.add('aberto');
        timer = setTimeout(function () { sim.classList.remove('aberto'); }, 1800);
      }, 250);
    }
    $('[data-sim-abrir]', sim).addEventListener('click', function () { clearTimeout(timer); sim.classList.toggle('aberto'); });
    if (!calmo && 'IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (ents) {
        if (!ents[0].isIntersecting) return;
        o.disconnect();
        setTimeout(demo, 400);
      }, { threshold: 0.6 });
      o.observe(sim);
    }
  }

  function mapa() {
    var caixa = $('[data-mapa]');
    if (!caixa) return;
    $('[data-mapa-btn]', caixa).addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=Kitbox%20Glass%2C%20R.%20Willy%20Tilp%2C%201050%2C%20Nova%20Bras%C3%ADlia%2C%20Joinville%20SC&output=embed';
      f.title = 'Mapa com a localização da Kitbox Glass';
      f.loading = 'lazy';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      caixa.innerHTML = '';
      caixa.classList.add('carregado');
      caixa.appendChild(f);
    });
  }


  function revelar() {
    var els = $$('.revela, .revela-filhos');
    if (!('IntersectionObserver' in window) || calmo) { els.forEach(function (e) { e.classList.add('visivel'); }); return; }
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        if (it.isIntersecting) { it.target.classList.add('visivel'); obs.unobserve(it.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e) { obs.observe(e); });
  }

  function trena() {
    var fita = $('[data-trena-fita]');
    var caixa = $('[data-trena-caixa]');
    var valor = $('[data-trena-valor]');
    if (!fita) return;
    var barra = fita.parentNode;
    var pedido = false;
    function medir() {
      pedido = false;
      var y = window.scrollY;
      var total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var prog = Math.min(1, Math.max(0, y / total));
      var largura = barra.clientWidth;
      var x = prog * largura;
      fita.style.width = x + 'px';
      var cx = Math.min(x, largura - caixa.offsetWidth);
      caixa.style.left = Math.max(0, cx) + 'px';
      var metros = (y / 1000).toFixed(2).replace('.', ',');
      valor.textContent = metros + ' m';
      barra.classList.toggle('ativa', y > 20);
    }
    function pedir() { if (!pedido) { pedido = true; window.requestAnimationFrame(medir); } }
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    medir();
  }

  function contar() {
    var el = $('[data-conta]');
    if (!el || calmo || !('IntersectionObserver' in window)) return;
    var alvo = parseInt(el.getAttribute('data-conta'), 10);
    el.textContent = '0';
    var obs = new IntersectionObserver(function (itens) {
      if (!itens[0].isIntersecting) return;
      obs.disconnect();
      var n = 0;
      var t = setInterval(function () {
        n++;
        el.textContent = String(n);
        el.classList.remove('trocou');
        void el.offsetWidth;
        el.classList.add('trocou');
        if (n >= alvo) clearInterval(t);
      }, 170);
    }, { threshold: 0.6 });
    obs.observe(el);
  }

  function heroFoto() {
    var f = $('[data-hero-foto]');
    if (!f) return;
    if (calmo || !('IntersectionObserver' in window)) { f.classList.add('ativo'); return; }
    var o = new IntersectionObserver(function (ents) {
      if (!ents[0].isIntersecting) return;
      f.classList.add('ativo');
      o.disconnect();
    }, { threshold: 0.45 });
    o.observe(f);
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
    }, { threshold: 0.2 });
    o.observe(trilho);
  }

  status();
  pedido();
  mapa();
  revelar();
  trena();
  contar();
  heroFoto();
  carrossel();
})();
