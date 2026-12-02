(function () {
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      btn.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.classList.remove('aberto');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Abrir menu');
      }
    });
  }

  var form = document.getElementById('form-orc');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var amb = form.ambiente.value;
      var bairro = form.bairro.value.trim();
      var msg = form.mensagem.value.trim();
      var texto = 'Olá, vim pelo site da JS Marcenaria e gostaria de um orçamento.\n\nAmbiente: ' + amb;
      if (bairro) texto += '\nBairro: ' + bairro;
      if (msg) texto += '\n\n' + msg;
      window.open('https://wa.me/5542998557779?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    });
  }
})();
