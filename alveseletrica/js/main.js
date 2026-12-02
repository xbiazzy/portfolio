document.documentElement.classList.add('js');

(function () {
  // Topo ganha borda ao rolar
  var topo = document.getElementById('topo');
  if (topo) {
    var marcaTopo = function () { topo.classList.toggle('solido', window.scrollY > 10); };
    marcaTopo();
    window.addEventListener('scroll', marcaTopo, { passive: true });
  }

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

  // Lâmpadas da galeria e estrelas acendem quando aparecem na tela
  var alvos = document.querySelectorAll('.lampada, .placar');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('acesa'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.35 });
    alvos.forEach(function (a) { obs.observe(a); });
  } else {
    alvos.forEach(function (a) { a.classList.add('acesa'); });
  }

  // Quadro de serviços (disjuntores)
  var G = 'https://lh3.googleusercontent.com/gps-cs-s/';
  var T = '=w900-h700-k-no';
  var ZAP = 'https://wa.me/5542988737182?text=';
  var servicos = {
    quadro: {
      titulo: 'Quadro de disjuntores',
      desc: 'Montagem, troca e organização de quadros, com disjuntor do tamanho certo para cada circuito, DR e DPS para proteger a casa e quem mora nela. Tudo identificado, do jeito que deve ser.',
      img: 'ANWiy9R3kxcT6EpymFWWA_MRs-hJBd5a0T2qMleoLEjE_S0nQkk2Ca1g6OJT6FQs9-vfipLxZzCRJQUnT1mYK2uOQXyDQ1PTkgebAlGVdr3Q-sSx9r-xD5x0PQRnYuHT7aMnoBeEYINuETCvnGNR',
      alt: 'Quadro de disjuntores montado e organizado pela Alves Elétrica',
      msg: 'quadro%20de%20disjuntores'
    },
    led: {
      titulo: 'Iluminação e LED',
      desc: 'Perfis de LED, sancas, spots, lustres e luminárias. Projeto de luz para sala, cozinha, loja e fachada, com acabamento caprichado.',
      img: 'ANWiy9S6Vz49z0CNIkWCgpVHiMEFInBdds78zLU7nsTHrVpYLSQKgpvfOWiv8JvzZen7YwsOaLQJDiFOuUfP2xaBbS3uilg1JpccicBzNCfrrTgCIM8y5ciQ5GnDz-1FV715x1ra2BgpUn0JvGY7',
      alt: 'Teto com perfis de LED formando quadrados de luz',
      msg: 'ilumina%C3%A7%C3%A3o%20e%20LED'
    },
    fiacao: {
      titulo: 'Tomadas e fiação',
      desc: 'Pontos novos de tomada e interruptor, troca de fiação antiga, ponto para chuveiro e ar-condicionado e revisão da instalação para evitar curto e sobrecarga.',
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
      desc: 'Faltou luz só na sua casa, o disjuntor não para de desarmar ou sentiu cheiro de queimado? Chame a qualquer hora, inclusive de madrugada e no fim de semana.',
      img: 'ANWiy9TlgmWsItGKqNTnxDC7d8PmOkyGutVTE7VdQZMhuptT_TwiXxN32OX0dBEL_OKbwpCFZPmH1qlVXVFmpc20NrP8gllzpU-v5sNGTU0HyvHm2svy0RWGw52AH51N_6FOMVRjIq_th739i4o',
      alt: 'Quadro elétrico aberto durante manutenção',
      msg: 'uma%20emerg%C3%AAncia'
    }
  };

  var botoes = document.querySelectorAll('.disj');
  var painel = document.getElementById('painel');
  var img = document.getElementById('painel-img');
  var titulo = document.getElementById('painel-titulo');
  var desc = document.getElementById('painel-desc');
  var link = document.getElementById('painel-btn');
  if (!botoes.length || !painel) return;

  // Pré-carrega as fotos para a troca ser imediata
  Object.keys(servicos).forEach(function (k) { var i = new Image(); i.src = G + servicos[k].img + T; });

  var quadro = document.getElementById('quadro');
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ligar(b, automatico) {
    if (b.classList.contains('ligado')) return;
    var s = servicos[b.dataset.servico];
    if (!s) return;
    botoes.forEach(function (o) {
      if (o.classList.contains('ligado')) {
        o.classList.add('desligou');
        setTimeout(function () { o.classList.remove('desligou'); }, 320);
      }
      o.classList.remove('ligado');
      o.setAttribute('aria-pressed', 'false');
    });
    if (quadro) {
      quadro.classList.remove('clack');
      void quadro.offsetWidth;
      quadro.classList.add('clack');
    }
    b.classList.add('ligado');
    b.setAttribute('aria-pressed', 'true');
    img.src = G + s.img + T;
    img.alt = s.alt;
    titulo.textContent = s.titulo;
    desc.textContent = s.desc;
    link.href = ZAP + 'Ol%C3%A1%2C%20Alves%20El%C3%A9trica!%20Gostaria%20de%20um%20or%C3%A7amento%20para%20' + s.msg + '.';
    painel.classList.remove('troca');
    void painel.offsetWidth;
    painel.classList.add('troca');
    // No celular, mostra o painel logo abaixo do quadro
    if (!automatico && window.innerWidth < 1000) {
      var r = painel.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.6) {
        painel.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'center' });
      }
    }
  }

  botoes.forEach(function (b) {
    b.addEventListener('click', function () { ligar(b); });
  });

  // O primeiro disjuntor começa desligado e "liga sozinho" quando o quadro aparece na tela
  if (!reduz && quadro && 'IntersectionObserver' in window) {
    var primeiro = botoes[0];
    primeiro.classList.remove('ligado');
    primeiro.setAttribute('aria-pressed', 'false');
    var obsQ = new IntersectionObserver(function (ent) {
      if (ent[0].isIntersecting) {
        obsQ.disconnect();
        setTimeout(function () {
          if (!document.querySelector('.disj.ligado')) ligar(primeiro, true);
        }, 450);
      }
    }, { threshold: 0.5 });
    obsQ.observe(quadro);
  }
})();
