const places = [
  {
    id:1, title:"Paris, Francia", price:1200, desc:"Ciudad del amor y la gastronomía.", img:"img/paris.jpg"},
  { id:2, title:"Nueva York, USA", price:1100, desc:"La ciudad que nunca duerme.", img:"img/newyork.jpg"},
  { id:3, title:"Roma, Italia", price:1000, desc:"Historia, arte y comida increíble.", img:"img/roma.jpg" },
  { id:4, title:"Tokio, Japón", price:1500, desc:"Tren bala, modernidad y tradición.", img: "img/tokyo.jpg" },
];

// carrito local (se puede sincronizar con server)
let cart = JSON.parse(localStorage.getItem('tourCart') || '[]');

const placesGrid = document.getElementById('placesGrid');
const placeTemplate = document.getElementById('placeTemplate');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');
const cartBtn = document.getElementById('cartBtn');
const reserveBtn = document.getElementById('reserveBtn');
const cartCount = document.getElementById('cartCount');

function renderPlaces(){
  placesGrid.innerHTML = '';
  for(const p of places){
    const clone = placeTemplate.content.cloneNode(true);
    clone.querySelector('.place-img').src = p.img;
    clone.querySelector('.place-img').alt = p.title;
    clone.querySelector('.place-title').textContent = p.title;
    clone.querySelector('.place-desc').textContent = p.desc;
    clone.querySelector('.viewBtn').addEventListener('click', ()=> openDetail(p));
    clone.querySelector('.addBtn').addEventListener('click', ()=> addToCart(p));
    placesGrid.appendChild(clone);
  }
}

function openDetail(place){
  modalBody.innerHTML = `
    <div class="place-detail">
      <img src="${place.img}" alt="${place.title}">
      <div>
        <h2>${place.title}</h2>
        <p>${place.desc}</p>
        <p><strong>Precio por persona:</strong> $${place.price}</p>
        <div class="footer-actions">
          <button class="btn" id="detailAdd">Agregar al carrito</button>
          <button class="btn primary" id="detailReserve">Reservar ahora</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('detailAdd').addEventListener('click', ()=> { addToCart(place); closeModalFn();});
  document.getElementById('detailReserve').addEventListener('click', ()=> { openReserveModal(place);});
  showModal();
}

function addToCart(place){
  const found = cart.find(i=>i.id===place.id);
  if(found) found.qty += 1;
  else cart.push({...place, qty:1});
  saveCart();
  updateCartCount();
  alert(`${place.title} agregado al carrito.`);
}

// Modal show/hide
function showModal(){ modal.classList.remove('hidden'); }
function closeModalFn(){ modal.classList.add('hidden'); }
closeModal.addEventListener('click', closeModalFn);
modal.addEventListener('click', (e)=> { if(e.target === modal) closeModalFn(); });

function updateCartCount(){
  const count = cart.reduce((s,i)=>s+i.qty,0);
  cartCount.textContent = count;
  localStorage.setItem('tourCart', JSON.stringify(cart));
}
updateCartCount();

cartBtn.addEventListener('click', ()=> {
  // mostrar modal con carrito
  renderCartInModal();
  showModal();
});

reserveBtn.addEventListener('click', ()=> {
  // mismo comportamiento que ver carrito pero ir a reservar
  renderCartInModal(true);
  showModal();
});

function renderCartInModal(reserveMode = false){
  if(cart.length === 0){
    modalBody.innerHTML = `<p>Tu carrito está vacío.</p>`;
    return;
  }
  const itemsHtml = cart.map(i=>`
    <li class="cart-item">
      <img src="${i.img}" alt="${i.title}" style="width:64px;height:48px;object-fit:cover;border-radius:6px">
      <div style="flex:1">
        <strong>${i.title}</strong><br/>
        $${i.price} x ${i.qty}
      </div>
      <div>
        <button class="btn small" data-id="${i.id}" data-action="minus">-</button>
        <button class="btn small" data-id="${i.id}" data-action="plus">+</button>
        <button class="btn" data-id="${i.id}" data-action="remove">Eliminar</button>
      </div>
    </li>
  `).join('');
  const total = cart.reduce((s,i)=>s + i.price * i.qty, 0);
  modalBody.innerHTML = `
    <div>
      <h2>Carrito</h2>
      <ul class="cart-list">${itemsHtml}</ul>
      <div class="total">Total: $${total}</div>
      <div class="footer-actions">
        <button class="btn" id="clearCart">Vaciar carrito</button>
        <button class="btn primary" id="checkoutBtn">${reserveMode ? 'Reservar ahora' : 'Ir a Reservación'}</button>
      </div>
    </div>
  `;

  modalBody.querySelectorAll('button[data-action]').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = Number(btn.dataset.id);
      const action = btn.dataset.action;
      const item = cart.find(x=>x.id===id);
      if(!item) return;
      if(action==='minus'){ item.qty = Math.max(1, item.qty-1); }
      if(action==='plus'){ item.qty += 1; }
      if(action==='remove'){ cart = cart.filter(x=>x.id!==id); }
      saveCart(); updateCartCount(); renderCartInModal(reserveMode);
    });
  });

  document.getElementById('clearCart').addEventListener('click', ()=>{
    if(confirm('Vaciar carrito?')){ cart = []; saveCart(); updateCartCount(); renderCartInModal(); }
  });
  document.getElementById('checkoutBtn').addEventListener('click', ()=> {
    openReserveModal();
  });
}

function openReserveModal(singlePlace){
  // formulario simple de reserva
  const items = singlePlace ? [{...singlePlace, qty:1}] : cart;
  if(items.length===0){ alert('Carrito vacío.'); return; }

  const total = items.reduce((s,i)=>s + i.price * i.qty, 0);
  modalBody.innerHTML = `
    <div>
      <h2>Reservación</h2>
      <form id="reserveForm">
        <label>Nombre completo<br/><input required name="name" /></label><br/><br/>
        <label>Email<br/><input type="email" required name="email" /></label><br/><br/>
        <label>Teléfono<br/><input name="phone" /></label><br/><br/>
        <label>Comentarios<br/><textarea name="notes"></textarea></label><br/><br/>
        <div class="total">Total a pagar: $${total}</div>
        <div class="footer-actions">
          <button type="submit" class="btn primary">Confirmar reserva</button>
        </div>
      </form>
    </div>
  `;
  document.getElementById('reserveForm').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const form = new FormData(e.target);
    const payload = {
      name: form.get('name'),
      email: form.get('email'),
      phone: form.get('phone'),
      notes: form.get('notes'),
      items: items
    };
    // Enviar a /api/reserve.php
    try{
      const res = await fetch('../api/reserve.php', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if(data.success){
        alert('Reserva confirmada. ID: ' + data.reserve_id);
        cart = []; saveCart(); updateCartCount(); closeModalFn();
      } else {
        alert('Error: ' + (data.message || 'No se pudo completar la reserva.'));
      }
    }catch(err){
      console.error(err);
      alert('Error enviando la reserva al servidor.');
    }
  });
}

function saveCart(){
  localStorage.setItem('tourCart', JSON.stringify(cart));
}

renderPlaces();
updateCartCount();// ========== VARIABLES ==========
const carritoBtn = document.getElementById('carrito-btn');
const modalCarrito = document.getElementById('modal-carrito');
const modalReserva = document.getElementById('modal-reserva');
const cerrarBtns = document.querySelectorAll('.cerrar');
const listaCarrito = document.getElementById('lista-carrito');
const finalizarCompraBtn = document.getElementById('finalizar-compra');
const formReserva = document.getElementById('form-reserva');
const btnsCarrito = document.querySelectorAll('.btn-carrito');
const btnsReservar = document.querySelectorAll('.btn-reservar');

let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

// ========== FUNCIONES ==========

// Mostrar modal
function abrirModal(modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// Cerrar modal
function cerrarModal(modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Mostrar carrito
function renderizarCarrito() {
    listaCarrito.innerHTML = '';

    if (carrito.length === 0) {
        listaCarrito.innerHTML = '<p>Tu carrito está vacío 👜</p>';
        return;
    }

    carrito.forEach((item, index) => {
        const li = document.createElement('li');
        li.classList.add('item-carrito');
        li.innerHTML = `
            <span>${item.nombre}</span>
            <button class="eliminar" data-index="${index}">❌</button>
        `;
        listaCarrito.appendChild(li);
    });
}

// Agregar destino al carrito
function agregarAlCarrito(nombre) {
    carrito.push({ nombre });
    localStorage.setItem('carrito', JSON.stringify(carrito));
    renderizarCarrito();
    mostrarNotificacion(`"${nombre}" se agregó al carrito 🛒`);
}

// Eliminar destino del carrito
listaCarrito.addEventListener('click', (e) => {
    if (e.target.classList.contains('eliminar')) {
        const index = e.target.getAttribute('data-index');
        carrito.splice(index, 1);
        localStorage.setItem('carrito', JSON.stringify(carrito));
        renderizarCarrito();
    }
});

// Vaciar carrito
finalizarCompraBtn.addEventListener('click', () => {
    if (carrito.length === 0) {
        mostrarNotificacion('Tu carrito está vacío 😅');
        return;
    }
    carrito = [];
    localStorage.removeItem('carrito');
    renderizarCarrito();
    mostrarNotificacion('Compra finalizada con éxito 🎉');
});

// Reservar destino
btnsReservar.forEach((btn) => {
    btn.addEventListener('click', () => abrirModal(modalReserva));
});

// Enviar formulario de reserva
formReserva.addEventListener('submit', (e) => {
    e.preventDefault();
    cerrarModal(modalReserva);
    formReserva.reset();
    mostrarNotificacion('Reserva confirmada ✈️ ¡Prepárate para viajar!');
});

// Cerrar modales
cerrarBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        cerrarModal(modalCarrito);
        cerrarModal(modalReserva);
    });
});

// Abrir modal del carrito
carritoBtn.addEventListener('click', () => {
    renderizarCarrito();
    abrirModal(modalCarrito);
});

// Cerrar modal haciendo clic fuera del contenido
window.addEventListener('click', (e) => {
    if (e.target === modalCarrito) cerrarModal(modalCarrito);
    if (e.target === modalReserva) cerrarModal(modalReserva);
});

// Agregar al carrito
btnsCarrito.forEach((btn) => {
    btn.addEventListener('click', (e) => {
        const nombre = e.target.parentElement.parentElement.querySelector('h3').textContent;
        agregarAlCarrito(nombre);
    });
});

// Notificación flotante
function mostrarNotificacion(mensaje) {
    const notificacion = document.createElement('div');
    notificacion.className = 'notificacion';
    notificacion.textContent = mensaje;
    document.body.appendChild(notificacion);

    setTimeout(() => {
        notificacion.classList.add('visible');
    }, 100);

    setTimeout(() => {
        notificacion.classList.remove('visible');
        setTimeout(() => notificacion.remove(), 500);
    }, 3000);
}

// Inicializar
document.addEventListener('DOMContentLoaded', renderizarCarrito);