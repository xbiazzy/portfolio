(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var WHATS = '5547999643902';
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
    function montar() {
      var tipo = $('input[name="tipo"]:checked', box).value;
      var qtd = $('input[name="qtd"]:checked', box).value;
      var texto = 'Olá, vim pelo site e quero um orçamento de ' + tipo + '.';
      texto += qtd === '1' ? ' É para 1 ambiente.' : ' São ' + qtd + ' ambientes.';
      var m = medidas.value.replace(/\s+/g, ' ').trim().slice(0, 80);
      if (m) texto += ' Medidas: ' + m + '.';
      link.href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(texto);
    }
    box.addEventListener('change', montar);
    medidas.addEventListener('input', montar);
    montar();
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

  status();
  pedido();
  mapa();
})();
