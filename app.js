const IMG = { floral: "images/sudadera-floral.jpg", azul: "images/sudadera-azul.jpg", rosa: "images/sudadera-rosa.jpg", metal: "images/sudadera-metalica.jpg" };
  const WHATSAPP = "https://wa.me/573170238512";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fmt = n => '$' + Number(n).toLocaleString('es-CO');

  // Tallas
  $$('.tallas').forEach(grupo => {
    const p = grupo.closest('.producto');
    $$('.talla', grupo).forEach(b => b.addEventListener('click', () => {
      $$('.talla', grupo).forEach(x => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      p.dataset.talla = b.dataset.talla;
      $('.msg', p).textContent = '';
    }));
  });

  // Colores de la línea leopardo
  const leopardo = $('.producto[data-id="leopardo"]');
  const fotoLeo = $('#foto-leopardo');
  $$('.sw', leopardo).forEach(sw => sw.addEventListener('click', () => {
    $$('.sw', leopardo).forEach(b => b.setAttribute('aria-checked', 'false'));
    sw.setAttribute('aria-checked', 'true');
    leopardo.dataset.color = sw.dataset.color;
    leopardo.dataset.precio = sw.dataset.precio;
    $('.color-activo', leopardo).textContent = sw.dataset.color;
    $('.precio-valor', leopardo).textContent = fmt(sw.dataset.precio);
    fotoLeo.style.opacity = 0;
    setTimeout(() => {
      fotoLeo.src = IMG[sw.dataset.img];
      fotoLeo.alt = 'Busos en ' + sw.dataset.color.toLowerCase();
      fotoLeo.style.opacity = 1;
    }, 200);
  }));

  // Carrito / pago
  let carrito = [];
  const lista = $('#lista');
  const contador = $('#contador');
  const enviarBtn = $('#enviar');
  const totalEl = $('#total');
  const notaPago = $('#nota-pago');
  const unidades = () => carrito.reduce((n, i) => n + i.qty, 0);
  const subtotal = () => carrito.reduce((n, i) => n + i.qty * i.precio, 0);
  const metodo = () => { const r = $('input[name="pago"]:checked'); return r ? r.value : ''; };

  // Flujo de pago: 0 = carrito, 1 = formas de pago, 2 = proceso de pago
  let paso = 0;
  const pagosEl = $('#pagos');
  const procesoEl = $('#proceso');
  const INSTRUCCIONES = {
    'Nequi': 'Te enviaremos el número de Nequi de la tienda por WhatsApp. Haz el pago por ese número y envíanos el comprobante.',
    'Daviplata': 'Te enviaremos el número de Daviplata de la tienda por WhatsApp. Haz el pago por ese número y envíanos el comprobante.',
    'Transferencia bancaria': 'Te enviaremos los datos de la cuenta por WhatsApp. Haz la transferencia del valor total y envíanos el comprobante.',
    'Pago contra entrega': 'Confirma tu dirección y tu ciudad por WhatsApp. Pagas en efectivo al recibir tu pedido.',
    'Tarjeta': 'Te enviaremos un link de pago seguro por WhatsApp. Paga con tu tarjeta débito o crédito.'
  };

  function mostrarProceso() {
    const m = metodo();
    procesoEl.innerHTML = '';
    const titulo = document.createElement('h3');
    titulo.textContent = 'Proceso de pago · ' + m;
    const texto = document.createElement('p');
    texto.textContent = INSTRUCCIONES[m] || '';
    const total = document.createElement('p');
    total.className = 'total-proceso';
    total.textContent = 'Total a pagar: ' + fmt(subtotal());
    procesoEl.append(titulo, texto, total);
    procesoEl.hidden = false;
  }

  function actualizarPago() {
    if (carrito.length === 0) {
      paso = 0;
      pagosEl.hidden = true;
      procesoEl.hidden = true;
    }
    if (paso === 0) {
      enviarBtn.textContent = 'Confirma pago';
      enviarBtn.disabled = carrito.length === 0;
      notaPago.textContent = carrito.length === 0 ? 'Agrega productos para continuar.' : 'Confirma tu pago para ver las formas de pago.';
    } else if (paso === 1) {
      enviarBtn.textContent = 'Continuar';
      enviarBtn.disabled = metodo() === '';
      notaPago.textContent = metodo() ? 'Pagarás con ' + metodo() + '.' : 'Elige una forma de pago.';
    } else {
      enviarBtn.textContent = 'Enviar comprobante por WhatsApp';
      enviarBtn.disabled = false;
      notaPago.textContent = 'Sigue las instrucciones y envía el comprobante por WhatsApp.';
    }
  }

  function render() {
    contador.textContent = unidades();
    contador.classList.toggle('visible', unidades() > 0);
    totalEl.textContent = fmt(subtotal());
    if (carrito.length === 0) {
      lista.innerHTML = '<p class="vacio">Tu carrito está vacío. Agrega una prenda para empezar.</p>';
    } else {
      lista.innerHTML = carrito.map((i, idx) => `
        <div class="linea">
          ${i.img ? `<img src="${i.img}" alt="${i.nombre}">` : '<div class="miniatura"></div>'}
          <div>
            <h4>${i.nombre}</h4>
            <small>${i.color} · Talla ${i.talla}</small>
            <p class="linea-precio">${fmt(i.precio * i.qty)}</p>
            <div class="cantidad">
              <button data-act="menos" data-idx="${idx}" aria-label="Quitar uno">−</button>
              <span>${i.qty}</span>
              <button data-act="mas" data-idx="${idx}" aria-label="Agregar uno">+</button>
            </div>
          </div>
          <button class="quitar" data-act="quitar" data-idx="${idx}">Quitar</button>
        </div>`).join('');
    }
    actualizarPago();
  }

  lista.addEventListener('click', e => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const i = +b.dataset.idx;
    if (b.dataset.act === 'mas') carrito[i].qty++;
    if (b.dataset.act === 'menos') carrito[i].qty--;
    if (b.dataset.act === 'quitar' || carrito[i].qty <= 0) carrito.splice(i, 1);
    render();
  });

  document.querySelectorAll('input[name="pago"]').forEach(r => r.addEventListener('change', () => {
    if (paso === 2) mostrarProceso();
    actualizarPago();
  }));

  function agregar(p) {
    const msg = $('.msg', p);
    const talla = p.dataset.talla;
    if (!talla) { msg.textContent = 'Elige una talla para continuar.'; return; }
    const color = p.dataset.color;
    const precio = +p.dataset.precio;
    let img = '';
    if (p.dataset.id === 'leopardo') img = IMG[$('.sw[aria-checked="true"]', p).dataset.img];
    else if (p.dataset.img) img = IMG[p.dataset.img];
    const id = [p.dataset.id, color, talla].join('|');
    const existente = carrito.find(i => i.id === id);
    if (existente) existente.qty += +(p.dataset.cantidad || 1);
    else carrito.push({ id, nombre: p.dataset.nombre, color, talla, precio, img, qty: +(p.dataset.cantidad || 1) });
    render();
    mostrarAviso('Agregado: ' + p.dataset.nombre + ' · Talla ' + talla);
  }
  $$('.producto').forEach(p => $('.agregar', p).addEventListener('click', () => agregar(p)));

  function abrirCarrito(abierto) {
    $('#carrito').classList.toggle('abierto', abierto);
    $('#velo').classList.toggle('visible', abierto);
    $('#carrito').setAttribute('aria-hidden', String(!abierto));
  }
  $('#abrir-carrito').addEventListener('click', () => abrirCarrito(true));
  $('#cerrar-carrito').addEventListener('click', () => abrirCarrito(false));
  $('#velo').addEventListener('click', () => abrirCarrito(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') abrirCarrito(false); });

  enviarBtn.addEventListener('click', () => {
    if (paso === 0 && carrito.length > 0) {
      paso = 1;
      pagosEl.hidden = false;
      pagosEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      actualizarPago();
    } else if (paso === 1 && metodo()) {
      paso = 2;
      mostrarProceso();
      actualizarPago();
      procesoEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (paso === 2) {
      const lineas = carrito.map(i => `- ${i.nombre} (${i.color}, talla ${i.talla}) x${i.qty}: ${fmt(i.precio * i.qty)}`).join('\n');
      const texto = 'Hola, quiero enviar el comprobante de mi pago.\n' + lineas + '\n\nTotal: ' + fmt(subtotal()) + '\nForma de pago: ' + metodo();
      window.open(WHATSAPP + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    }
  });

  // Filtros
  const botonesFiltro = $$('.filtro');
  botonesFiltro.forEach(btn => btn.addEventListener('click', () => {
    botonesFiltro.forEach(b => b.setAttribute('aria-pressed', 'false'));
    btn.setAttribute('aria-pressed', 'true');
    const f = btn.dataset.filtro;
    $$('.producto').forEach(p => {
      p.style.display = (f === 'todo' || p.dataset.cat.split(' ').includes(f)) ? '' : 'none';
    });
  }));

  // Preguntas frecuentes
  $$('.item').forEach(item => $('button', item).addEventListener('click', () => {
    const abierto = item.classList.toggle('abierto');
    item.setAttribute('aria-expanded', String(abierto));
  }));

  let tAviso;
  function mostrarAviso(texto) {
    const a = $('#aviso');
    a.textContent = texto;
    a.classList.add('visible');
    clearTimeout(tAviso);
    tAviso = setTimeout(() => a.classList.remove('visible'), 2200);
  }


  // Consultar prenda por WhatsApp
  const cerrarVisor = () => { $('#visor').hidden = true; };
  $('#visor-cerrar').addEventListener('click', cerrarVisor);
  $('#visor').addEventListener('click', e => { if (e.target.id === 'visor') cerrarVisor(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarVisor(); });

  // Calificación y comentarios
  const estrellas = $$('.estrella');
  const comentarios = [];
  let calif = 0;
  function pintarEstrellas(n) {
    estrellas.forEach((b, i) => {
      b.textContent = i < n ? '★' : '☆';
      b.setAttribute('aria-checked', String(i + 1 === n));
    });
  }
  estrellas.forEach(b => {
    b.addEventListener('click', () => { calif = +b.dataset.valor; pintarEstrellas(calif); $('#calif-error').textContent = ''; });
    b.addEventListener('mouseenter', () => pintarEstrellas(+b.dataset.valor));
  });
  $('.estrellas-input').addEventListener('mouseleave', () => pintarEstrellas(calif));
  pintarEstrellas(0);

  function actualizarPromedio() {
    const p = $('#promedio');
    if (!comentarios.length) { p.textContent = 'Aún sin calificaciones'; return; }
    const avg = comentarios.reduce((a, b) => a + b, 0) / comentarios.length;
    p.textContent = '★ ' + avg.toFixed(1) + ' de 5 · ' + comentarios.length + (comentarios.length === 1 ? ' comentario' : ' comentarios');
  }
  actualizarPromedio();

  const formComentario = $('#form-comentario');
  formComentario.addEventListener('submit', e => {
    e.preventDefault();
    if (!calif) { $('#calif-error').textContent = 'Elige una calificación de 1 a 5 estrellas.'; return; }
    const art = document.createElement('article');
    art.className = 'comentario';
    art.innerHTML = '<div class="com-top"><strong></strong><span class="com-estrellas"></span></div><p class="com-texto"></p>';
    art.querySelector('strong').textContent = formComentario.nombre.value.trim();
    art.querySelector('.com-estrellas').textContent = '★'.repeat(calif) + '☆'.repeat(5 - calif);
    art.querySelector('.com-texto').textContent = formComentario.comentario.value.trim();
    $('#lista-comentarios').prepend(art);
    comentarios.push(calif);
    actualizarPromedio();
    $('#estado').hidden = true;
    formComentario.reset();
    calif = 0;
    pintarEstrellas(0);
    mostrarAviso('Gracias por tu comentario');
  });
  render();

(() => {
  document.querySelectorAll('.producto').forEach(p => {
    p.dataset.cantidad = '1';
    const qty = p.querySelector('.qty');
    const fijar = n => { p.dataset.cantidad = String(n); qty.textContent = n; };
    p.querySelector('.mas-card').addEventListener('click', () => fijar(+p.dataset.cantidad + 1));
    p.querySelector('.menos-card').addEventListener('click', () => { if (+p.dataset.cantidad > 1) fijar(+p.dataset.cantidad - 1); });
    p.querySelector('.agregar').addEventListener('click', () => { if (p.querySelector('.msg').textContent === '') fijar(1); });
  });
})();

(() => {
  const root = document.documentElement;
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js-anim');

  // Elementos que se revelan al entrar en pantalla, con retraso escalonado
  const grupos = [
    '.ventajas > .ventaja',
    '.cabecera',
    '.filtros',
    '.grid-productos > .producto',
    '.estilo > *',
    '.pasos-wrap > *',
    '.pasos > .paso',
    '.faq > *',
    '.comentarios > *',
    '.nota-catalogo'
  ];
  const elementos = [];
  grupos.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.setProperty('--d', (Math.min(i, 6) * 0.08).toFixed(2) + 's');
      elementos.push(el);
    });
  });

  if (reducir || !('IntersectionObserver' in window)) {
    elementos.forEach(el => el.classList.add('visible'));
  } else {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    elementos.forEach(el => obs.observe(el));
    // Respaldo: si el scroll no activa la animación, todo se muestra igual
    setTimeout(() => elementos.forEach(el => el.classList.add('visible')), 2500);
  }

  // Encabezado con sombra al hacer scroll
  const header = document.querySelector('header.nav');
  let pendiente = false;
  const actualizarHeader = () => {
    header.classList.toggle('scrolled', window.scrollY > 24);
    pendiente = false;
  };
  window.addEventListener('scroll', () => {
    if (!pendiente) { pendiente = true; requestAnimationFrame(actualizarHeader); }
  }, { passive: true });
  actualizarHeader();

  // Efecto de presión en botones (solo en dispositivos táctiles o clic)
  document.querySelectorAll('.btn, .agregar').forEach(b => {
    b.addEventListener('pointerdown', () => b.classList.add('presionado'));
    b.addEventListener('pointerup', () => b.classList.remove('presionado'));
    b.addEventListener('pointerleave', () => b.classList.remove('presionado'));
  });
})();
