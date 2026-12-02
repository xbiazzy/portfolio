(function () {
  // Menu mobile
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (btn && menu) {
    var fechar = function () {
      menu.classList.remove('aberto');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Abrir menu');
    };
    btn.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      btn.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', fechar); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
  }

  // Quadro de serviços (disjuntores)
  var G = 'https://lh3.googleusercontent.com/gps-cs-s/';
  var T = '=w800-h800-k-no';
  var ZAP = 'https://wa.me/5542988737182?text=';
  var servicos = {
    quadro: {
      titulo: 'Quadro de disjuntores',
      desc: 'Montagem, troca e organização de quadros, com disjuntores do tamanho certo para cada circuito, DR e DPS para proteger a casa e quem mora nela. Quadro identificado, do jeito que deve ser.',
      img: 'ANWiy9R3kxcT6EpymFWWA_MRs-hJBd5a0T2qMleoLEjE_S0nQkk2Ca1g6OJT6FQs9-vfipLxZzCRJQUnT1mYK2uOQXyDQ1PTkgebAlGVdr3Q-sSx9r-xD5x0PQRnYuHT7aMnoBeEYINuETCvnGNR',
      alt: 'Quadro de disjuntores montado e organizado pela Alves Elétrica',
      msg: 'quadro de disjuntores'
    },
    led: {
      titulo: 'Iluminação e LED',
      desc: 'Perfis de LED, sancas, spots, lustres e luminárias. Projetos de luz para sala, cozinha, loja e fachada, com acabamento caprichado.',
      img: 'ANWiy9S6Vz49z0CNIkWCgpVHiMEFInBdds78zLU7nsTHrVpYLSQKgpvfOWiv8JvzZen7YwsOaLQJDiFOuUfP2xaBbS3uilg1JpccicBzNCfrrTgCIM8y5ciQ5GnDz-1FV715x1ra2BgpUn0JvGY7',
      alt: 'Teto com perfis de LED formando quadrados de luz',
      msg: 'ilumina%C3%A7%C3%A3o%20e%20LED'
    },
    fiacao: {
      titulo: 'Tomadas e fiação',
      desc: 'Pontos novos de tomada e interruptor, troca de fiação antiga, tomada para chuveiro e ar-condicionado, e revisão da instalação para evitar curto e sobrecarga.',
      img: 'ANWiy9REqgxLzTZ_Y7XyhP0a_ibv30Z9QqRzBXngOqOjqBFA_xoQR6pv9HKdfzr90ZumFWz7lgtGRabcTu_90Nz4CqVzFYxr4ldZkbn-doHr3BqTPqUl10Geq4wo3_wgIQGtB64tvrDp7s40xFye',
      alt: 'Caixa de ligação com fiação organizada',
      msg: 'tomadas%20e%20fia%C3%A7%C3%A3o'
    },
    carregador: {
      titulo: 'Carregador de carro elétrico',
      desc: 'Instalação do carregador na garagem, com circuito exclusivo, disjuntor e proteção adequados para carregar o carro com segurança.',
      img: 'ANWiy9QIVcmxrxwCpmH2pT5bdjOGgSrQbJOSIWfGTcPpRmpsqnSVE_XGRTm51g2KrComeVsDwkvWEZ8v5qEo8qBwRAmGCMhkvZEZ9v7bQua1fGIQnI-LOY4YUShZLOvqe316WgNlEdoHDeGXgKQ6',
      alt: 'Carregador de carro elétrico instalado na parede com quadro de proteção',
      msg: 'instala%C3%A7%C3%A3o%20de%20carregador%20de%20carro%20el%C3%A9trico'
    },
    comercial: {
      titulo: 'Comércio e galpão',
      desc: 'Instalações completas para lojas, igrejas, salões e galpões: iluminação de grandes áreas, fachadas, quadros de distribuição e execução do projeto do início ao fim.',
      img: 'ANWiy9SRZ4SHmb5uz2cLbWowaqOONb4sNksGqe0wdBw75UasMIsq7-BtmdHNXda81ReN9_1NDm2Wj3T_eFli34W3gOMGaqUUjOV6AXvlOZQ4iNinoFPC2R0FECzvOqdWUMLxxOP5aKoB5rEdcCde',
      alt: 'Salão grande com cadeiras e teto iluminado',
      msg: 'obra%20comercial'
    },
    emergencia: {
      titulo: 'Emergência 24 horas',
      desc: 'Faltou luz só na sua casa, o disjuntor não para de desarmar ou sentiu cheiro de queimado? Chame a qualquer hora, inclusive à noite e no fim de semana.',
      img: 'ANWiy9TlgmWsItGKqNTnxDC7d8PmOkyGutVTE7VdQZMhuptT_TwiXxN32OX0dBEL_OKbwpCFZPmH1qlVXVFmpc20NrP8gllzpU-v5sNGTU0HyvHm2svy0RWGw52AH51N_6FOMVRjIq_th739i4o',
      alt: 'Quadro elétrico aberto durante manutenção',
      msg: 'uma%20emerg%C3%AAncia'
    }
  };

  var botoes = document.querySelectorAll('.disjuntor');
  var img = document.getElementById('detalhe-img');
  var titulo = document.getElementById('detalhe-titulo');
  var desc = document.getElementById('detalhe-desc');
  var link = document.getElementById('detalhe-btn');
  var detalhe = document.getElementById('detalhe');
  if (!botoes.length || !img) return;

  // Pré-carrega as fotos para a troca ser imediata
  Object.keys(servicos).forEach(function (k) { var i = new Image(); i.src = G + servicos[k].img + T; });

  function ligar(b) {
    var s = servicos[b.dataset.servico];
    if (!s) return;
    botoes.forEach(function (o) {
      o.classList.remove('ligado');
      o.setAttribute('aria-pressed', 'false');
    });
    b.classList.add('ligado');
    b.setAttribute('aria-pressed', 'true');
    img.src = G + s.img + T;
    img.alt = s.alt;
    titulo.textContent = s.titulo;
    desc.textContent = s.desc;
    link.href = ZAP + 'Ol%C3%A1%2C%20Alves%20El%C3%A9trica!%20Gostaria%20de%20um%20or%C3%A7amento%20para%20' + s.msg + '.';
    detalhe.classList.remove('acende');
    void detalhe.offsetWidth;
    detalhe.classList.add('acende');
  }

  botoes.forEach(function (b) {
    b.addEventListener('click', function () { ligar(b); });
  });
})();
