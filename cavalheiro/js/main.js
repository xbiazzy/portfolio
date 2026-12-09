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
  /* 6. Links internos sem "#" na barra de endereço */
  (function () {
    function irPara(id, foco) {
      var alvo = document.getElementById(id);
      if (!alvo) return false;
      alvo.scrollIntoView({ behavior: menosMovimento ? 'auto' : 'smooth', block: 'start' });
      if (foco) {
        if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
        alvo.focus({ preventScroll: true });
      }
      return true;
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      if (irPara(id, true)) e.preventDefault();
    });
    // quem chega com um #endereco antigo: rola até lá e limpa a URL
    if (location.hash.length > 1) {
      var id = decodeURIComponent(location.hash.slice(1));
      history.replaceState(null, '', location.pathname + location.search);
      window.addEventListener('load', function () { irPara(id, false); });
    }
  })();

  /* 7. Passos do agendamento acendem em sequência */
  (function () {
    var secao = document.querySelector('[data-agendar]');
    var passos = document.querySelectorAll('[data-passo]');
    if (!secao || !passos.length) return;
    if (menosMovimento || !('IntersectionObserver' in window)) {
      passos.forEach(function (p) { p.classList.add('ativo'); });
      return;
    }
    var empilhado = window.matchMedia('(max-width: 760px)').matches;
    if (empilhado) {
      // celular: cada passo acende ao chegar no meio da tela e continua aceso
      var obs = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('ativo'); obs.unobserve(en.target); } });
      }, { rootMargin: '-40% 0px -40% 0px' });
      passos.forEach(function (p) { obs.observe(p); });
    } else {
      // computador: 1, 2, 3 em sequência quando a seção aparece
      var obsS = new IntersectionObserver(function (ents) {
        if (!ents[0].isIntersecting) return;
        passos.forEach(function (p, i) { setTimeout(function () { p.classList.add('ativo'); }, 250 + i * 650); });
        obsS.disconnect();
      }, { threshold: .35 });
      obsS.observe(secao);
    }
    setTimeout(function () { passos.forEach(function (p) { p.classList.add('ativo'); }); }, 12000);
  })();

  /* 8. Comanda: o cliente escolhe o serviço e vê duração e valor */
  (function () {
    var caixa = document.querySelector('[data-comanda]');
    if (!caixa) return;
    var chips = caixa.querySelectorAll('.chip');
    var campos = {
      servico: caixa.querySelector('[data-c-servico]'),
      tempo: caixa.querySelector('[data-c-tempo]'),
      preco: caixa.querySelector('[data-c-preco]'),
      btn: caixa.querySelector('[data-c-btn]')
    };
    function trocar(el, txt) {
      if (!el || el.textContent === txt) return;
      el.textContent = txt;
      el.classList.remove('troca'); void el.offsetWidth; el.classList.add('troca');
    }
    function escolher(chip, foco) {
      chips.forEach(function (c) {
        var sel = c === chip;
        c.setAttribute('aria-checked', sel ? 'true' : 'false');
        c.tabIndex = sel ? 0 : -1;
      });
      if (foco) chip.focus();
      var s = chip.getAttribute('data-servico');
      trocar(campos.servico, s);
      trocar(campos.tempo, chip.getAttribute('data-tempo'));
      trocar(campos.preco, 'R$ ' + chip.getAttribute('data-preco'));
      if (campos.btn) campos.btn.textContent = 'Agendar ' + s.charAt(0).toLowerCase() + s.slice(1);
    }
    chips.forEach(function (c, i) {
      c.tabIndex = c.getAttribute('aria-checked') === 'true' ? 0 : -1;
      c.addEventListener('click', function () { escolher(c, false); });
      c.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        escolher(chips[(i + d + chips.length) % chips.length], true);
      });
    });
  })();

  /* 9. Carrossel de avaliações (só anda quando a pessoa clica ou arrasta) */
  (function () {
    var trilho = document.querySelector('[data-trilho]');
    if (!trilho) return;
    var ant = document.querySelector('[data-ant]');
    var prox = document.querySelector('[data-prox]');
    var cont = document.querySelector('[data-contador]');
    var cards = trilho.children;
    function passo() { var c = cards[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(trilho).columnGap || 0) : trilho.clientWidth; }
    function porTela() { return Math.max(1, Math.round(trilho.clientWidth / passo())); }
    function atualizar() {
      var max = trilho.scrollWidth - trilho.clientWidth - 2;
      if (ant) ant.disabled = trilho.scrollLeft <= 2;
      if (prox) prox.disabled = trilho.scrollLeft >= max;
      if (cont) {
        var primeiro = Math.round(trilho.scrollLeft / passo()) + 1;
        var ultimo = Math.min(cards.length, primeiro + porTela() - 1);
        cont.textContent = (primeiro === ultimo ? primeiro : primeiro + '–' + ultimo) + ' de ' + cards.length;
      }
    }
    function mover(d) { trilho.scrollBy({ left: d * passo() * porTela(), behavior: menosMovimento ? 'auto' : 'smooth' }); }
    if (ant) ant.addEventListener('click', function () { mover(-1); });
    if (prox) prox.addEventListener('click', function () { mover(1); });
    trilho.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
    });
    var t;
    trilho.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(atualizar, 60); }, { passive: true });
    window.addEventListener('resize', atualizar);
    atualizar();

    // cartão entra com um leve "flip" de comanda quando o carrossel aparece
    if (!menosMovimento && 'IntersectionObserver' in window) {
      raiz.classList.add('anim');
      var o = new IntersectionObserver(function (ents) {
        if (!ents[0].isIntersecting) return;
        [].forEach.call(cards, function (c, i) { setTimeout(function () { c.classList.add('visto'); }, i * 90); });
        o.disconnect();
      }, { threshold: .25 });
      o.observe(trilho);
      setTimeout(function () { [].forEach.call(cards, function (c) { c.classList.add('visto'); }); }, 5000);
    }
  })();
  /* 10. Lousa interativa: toque num serviço e o preço ganha um círculo de giz */
  (function () {
    var itens = document.querySelectorAll('.lousa .lista > div');
    if (!itens.length) return;
    var chips = document.querySelectorAll('[data-comanda] .chip');
    var dica = document.querySelector('[data-lousa-dica]');
    function marcar(item) {
      var ja = item.classList.contains('marcado');
      itens.forEach(function (i) {
        i.classList.remove('marcado');
        i.setAttribute('aria-pressed', 'false');
        var l = i.querySelector('.lousa-agendar'); if (l) l.remove();
      });
      if (ja) return;
      item.classList.add('marcado');
      item.setAttribute('aria-pressed', 'true');
      var nome = item.querySelector('dt').textContent.trim();
      var a = document.createElement('a');
      a.className = 'lousa-agendar';
      a.href = 'https://agendas.link/ocavalheiro';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = 'Agendar ' + nome.charAt(0).toLowerCase() + nome.slice(1);
      a.addEventListener('click', function (e) { e.stopPropagation(); });
      item.appendChild(a);
      // se o serviço existir na comanda, já deixa escolhido lá também
      chips.forEach(function (c) { if (c.getAttribute('data-servico') === nome && c.getAttribute('aria-checked') !== 'true') c.click(); });
      if (dica) dica.hidden = true;
    }
    itens.forEach(function (item) {
      item.tabIndex = 0;
      item.setAttribute('role', 'button');
      item.setAttribute('aria-pressed', 'false');
      item.addEventListener('click', function () { marcar(item); });
      item.addEventListener('keydown', function (e) {
        if (e.target !== item) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); marcar(item); }
      });
    });
  })();
})();
