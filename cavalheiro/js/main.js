/* O Cavalheiro Barbearia — Camargo Tech & Design */
(function () {
  'use strict';
  var raiz = document.documentElement;
  var menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Menu do celular */
  (function () {
    var btn = document.querySelector('.menu-btn');
    var menu = document.getElementById('menu');
    if (!btn || !menu) return;
    function fechar() {
      menu.classList.remove('aberto');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Abrir menu');
    }
    btn.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      btn.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) fechar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
  })();

  /* 2. Poste de barbeiro como barra de progresso da leitura */
  (function () {
    var barra = document.querySelector('.poste-progresso');
    if (!barra) return;
    var pendente = false;
    function atualizar() {
      pendente = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
      barra.style.setProperty('--prog', p.toFixed(1) + '%');
    }
    window.addEventListener('scroll', function () {
      if (!pendente) { pendente = true; requestAnimationFrame(atualizar); }
    }, { passive: true });
    atualizar();
  })();

  /* 3. Hora de Ponta Grossa: letreiro aberto/fechado e "hoje" na tabela */
  (function () {
    // 0 = domingo ... 6 = sábado; minutos desde 0h
    var horarios = { 1: [540, 1170], 2: [540, 1170], 3: [540, 1170], 4: [540, 1170], 5: [540, 1170], 6: [540, 1050] };
    var nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    function fmt(min) { var h = Math.floor(min / 60), m = min % 60; return h + 'h' + (m ? String(m).padStart(2, '0') : ''); }
    var agora;
    try {
      var partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var map = {};
      partes.forEach(function (p) { map[p.type] = p.value; });
      var dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(map.weekday);
      agora = { dia: dia, min: parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10) };
    } catch (e) { return; }
    if (agora.dia < 0) return;

    document.querySelectorAll('.horarios tr[data-dias]').forEach(function (tr) {
      if (tr.getAttribute('data-dias').split(',').indexOf(String(agora.dia)) > -1) tr.classList.add('hoje');
    });

    var placa = document.querySelector('[data-status]');
    var texto = document.querySelector('[data-status-texto]');
    if (!placa || !texto) return;
    var h = horarios[agora.dia];
    if (h && agora.min >= h[0] && agora.min < h[1]) {
      placa.classList.add('aberto');
      texto.textContent = 'Aberto até ' + fmt(h[1]);
    } else {
      var d = agora.dia, prox;
      if (h && agora.min < h[0]) { prox = 'hoje às ' + fmt(h[0]); }
      else {
        for (var i = 1; i <= 7; i++) {
          var nd = (d + i) % 7;
          if (horarios[nd]) { prox = (i === 1 ? 'amanhã' : nomes[nd]) + ' às ' + fmt(horarios[nd][0]); break; }
        }
      }
      placa.classList.add('fechado');
      texto.textContent = 'Fechado, abre ' + prox;
    }
    placa.hidden = false;
  })();

  /* 4. Revelações: giz na lousa e espelhos de LED */
  (function () {
    var giz = document.querySelectorAll('.giz');
    var espelhos = document.querySelectorAll('[data-espelho]');
    if (menosMovimento || !('IntersectionObserver' in window)) {
      espelhos.forEach(function (e) { e.classList.add('aceso'); });
      return;
    }
    raiz.classList.add('anim');
    // segurança: se algo falhar, tudo aparece depois de 4 s
    setTimeout(function () { giz.forEach(function (g) { g.classList.add('visto'); }); }, 4000);

    var obsGiz = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var lista = [].slice.call(en.target.parentNode.children).filter(function (c) { return c.classList.contains('giz'); });
        var atraso = Math.max(0, lista.indexOf(en.target)) * 90;
        setTimeout(function () { en.target.classList.add('visto'); }, atraso);
        obsGiz.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    giz.forEach(function (g) { obsGiz.observe(g); });

    var tocavel = window.matchMedia('(hover: none)').matches;
    if (tocavel) {
      // celular: o espelho acende quando passa pelo meio da tela
      var obsEsp = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) { en.target.classList.toggle('aceso', en.isIntersecting); });
      }, { rootMargin: '-35% 0px -35% 0px' });
      espelhos.forEach(function (e) { obsEsp.observe(e); });
    } else {
      espelhos.forEach(function (e) {
        e.addEventListener('mouseenter', function () { e.classList.add('aceso'); });
        e.addEventListener('mouseleave', function () { e.classList.remove('aceso'); });
      });
      // o espelho grande do salão já entra aceso
      var alto = document.querySelector('.espelho-alto');
      if (alto) {
        var obsAlto = new IntersectionObserver(function (ents) {
          if (ents[0].isIntersecting) { alto.classList.add('aceso'); obsAlto.disconnect(); }
        }, { threshold: .4 });
        obsAlto.observe(alto);
      }
    }
  })();

  /* 5. Mapa do Google só depois do clique (privacidade) */
  (function () {
    var caixa = document.querySelector('[data-mapa]');
    var btn = document.querySelector('[data-mapa-btn]');
    if (!caixa || !btn) return;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=O+Cavalheiro+Barbearia+PG,+Av.+General+Carlos+Cavalcanti,+3380,+Ponta+Grossa&output=embed';
      f.title = 'Mapa com a localização d’O Cavalheiro Barbearia';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      caixa.innerHTML = '';
      caixa.appendChild(f);
    });
  })();
})();
