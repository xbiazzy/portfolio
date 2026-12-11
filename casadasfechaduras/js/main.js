(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var WHATS = '5542999077777';
  var HORARIOS = { 0: null, 1: [540, 1080], 2: [540, 1080], 3: [540, 1080], 4: [540, 1080], 5: [540, 1080], 6: [540, 780] };

  function agoraEmPG() {
    try {
      var partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var m = {};
      partes.forEach(function (p) { m[p.type] = p.value; });
      var h = parseInt(m.hour, 10) % 24;
      return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(m.weekday), min: h * 60 + parseInt(m.minute, 10) };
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
    var el = document.querySelector('[data-status]');
    if (!el) return;
    var agora = agoraEmPG();
    var faixa = HORARIOS[agora.dia];
    var texto;
    if (faixa && agora.min >= faixa[0] && agora.min < faixa[1]) {
      texto = 'Aberto agora, até as ' + hora(faixa[1]);
      el.classList.add('aberto');
    } else {
      el.classList.remove('aberto');
      var dia = agora.dia, passos = 0;
      if (faixa && agora.min < faixa[0]) {
        texto = 'Fechado agora. Abre hoje às ' + hora(faixa[0]);
      } else {
        do { dia = (dia + 1) % 7; passos++; } while (!HORARIOS[dia] && passos < 7);
        var nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
        texto = 'Fechado agora. Abre ' + (passos === 1 ? 'amanhã' : nomes[dia]) + ' às ' + hora(HORARIOS[dia][0]);
      }
    }
    el.querySelector('[data-status-texto]').textContent = texto;
    el.hidden = false;

    var linhas = document.querySelectorAll('.horarios tr[data-dias]');
    linhas.forEach(function (tr) {
      var dias = tr.getAttribute('data-dias').split(',').map(Number);
      tr.classList.toggle('hoje', dias.indexOf(agora.dia) !== -1);
    });
  }

  function pedido() {
    var caixa = document.querySelector('[data-pedido]');
    if (!caixa) return;
    var link = caixa.querySelector('[data-pedido-link]');
    var carro = caixa.querySelector('#carro');
    var local = caixa.querySelector('[data-local]');

    function montar() {
      var escolha = caixa.querySelector('input[name="situacao"]:checked');
      var msg = 'Olá, vim pelo site do Chaveiro Casa das Fechaduras.\n' + (escolha ? escolha.value : 'Preciso de um orçamento') + '.';
      var c = carro.value.trim();
      if (c) msg += '\nCarro: ' + c + '.';
      if (local.checked) msg += '\nO carro está parado na rua, preciso de atendimento no local. Vou mandar a localização.';
      link.href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(msg);
    }

    caixa.addEventListener('change', montar);
    carro.addEventListener('input', montar);
    montar();
  }

  function mapa() {
    var caixa = document.querySelector('[data-mapa]');
    var btn = document.querySelector('[data-mapa-btn]');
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

  status();
  setInterval(status, 60000);
  pedido();
  mapa();
})();
