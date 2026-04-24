/* ========================================================
   SISTEMA DE PEDIDOS - EXTREME BURGERS
   ======================================================== */

// --- ESTILOS DE ANIMACIÓN INYECTADOS DINÁMICAMENTE ---
const estilosAnimacion = document.createElement('style');
estilosAnimacion.innerHTML = `
    .flying-item {
        position: fixed;
        z-index: 9999;
        color: #de8f2d; /* Color actualizado */
        font-size: 26px;
        /* Duración de 2.2s para que sea lento y visible */
        transition: all 2.2s cubic-bezier(0.19, 1, 0.22, 1);
        pointer-events: none;
    }
    .cart-pop {
        animation: pop 0.4s ease-in-out;
    }
    @keyframes pop {
        0% { transform: scale(1); }
        50% { transform: scale(1.4); }
        100% { transform: scale(1); }
    }
    .shake {
        animation: shake 0.5s;
    }
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25%, 75% { transform: translateX(-5px); }
        50% { transform: translateX(5px); }
    }
`;
document.head.appendChild(estilosAnimacion);

// --- 1. BASE DE DATOS ---
const productos = [
    {
        id: 1,
        nombre: "Burger 1",
        descripcion: "Solo cheddar. Incluye porción de papas fritas.",
        precioBase: 12000, 
        categoria: "BURGERS",
        img: "",
        variantes: [
            { nombre: "Simple", precio: 12000 },
            { nombre: "Doble", precio: 14000 },
            { nombre: "Triple", precio: 16000 }
        ],
        extras: [
            { nombre: "Extra Cheddar", precio: 1500 },
            { nombre: "Extra Bacon", precio: 2000 },
            { nombre: "Medallón Adicional", precio: 3500 }
        ],
        removibles: ["Sin Papas Fritas"]
    },
    {
        id: 2,
        nombre: "Burger 2",
        descripcion: "Cheddar, ketchup, mostaza y cebollita en cubos. Incluye papas fritas.",
        precioBase: 12000,
        categoria: "BURGERS",
        img: "",
        variantes: [
            { nombre: "Simple", precio: 12000 },
            { nombre: "Doble", precio: 14000 },
            { nombre: "Triple", precio: 16000 }
        ],
        extras: [
            { nombre: "Extra Cheddar", precio: 1500 },
            { nombre: "Extra Bacon", precio: 2000 },
            { nombre: "Medallón Adicional", precio: 3500 }
        ],
        removibles: ["Sin Cebolla", "Sin Salsas", "Sin Papas Fritas"]
    },
    {
        id: 3,
        nombre: "Burger 3",
        descripcion: "Cheddar, tomate, lechuga y salsa Tasty. Incluye papas fritas.",
        precioBase: 12000,
        categoria: "BURGERS",
        img: "",
        variantes: [
            { nombre: "Simple", precio: 12000 },
            { nombre: "Doble", precio: 14000 },
            { nombre: "Triple", precio: 16000 }
        ],
        extras: [
            { nombre: "Extra Cheddar", precio: 1500 },
            { nombre: "Extra Bacon", precio: 2000 },
            { nombre: "Medallón Adicional", precio: 3500 }
        ],
        removibles: ["Sin Tomate", "Sin Lechuga", "Sin Salsa Tasty", "Sin Papas Fritas"]
    },
    {
        id: 4,
        nombre: "Burger 4",
        descripcion: "Cheddar, cebolla caramelizada y bacon. Incluye papas fritas.",
        precioBase: 12000,
        categoria: "BURGERS",
        img: "", 
        variantes: [
            { nombre: "Simple", precio: 12000 },
            { nombre: "Doble", precio: 14000 },
            { nombre: "Triple", precio: 16000 }
        ],
        extras: [
            { nombre: "Extra Cheddar", precio: 1500 },
            { nombre: "Extra Bacon", precio: 2000 },
            { nombre: "Medallón Adicional", precio: 3500 }
        ],
        removibles: ["Sin Cebolla Caramelizada", "Sin Bacon", "Sin Papas Fritas"]
    },
    {
        id: 5,
        nombre: "Burger 5",
        descripcion: "Cheddar, Roquefort y queso Danbo. Incluye papas fritas.",
        precioBase: 12000,
        categoria: "BURGERS",
        img: "", 
        variantes: [
            { nombre: "Simple", precio: 12000 },
            { nombre: "Doble", precio: 14000 },
            { nombre: "Triple", precio: 16000 }
        ],
        extras: [
            { nombre: "Extra Cheddar", precio: 1500 },
            { nombre: "Extra Bacon", precio: 2000 },
            { nombre: "Medallón Adicional", precio: 3500 }
        ],
        removibles: ["Sin Roquefort", "Sin Queso Danbo", "Sin Papas Fritas"]
    }
];

// --- 2. ESTADO GLOBAL ---
const AppState = { 
    carrito: [],
    productoActual: null, 
    cantidadActual: 1,
    filtroActual: 'TODOS'
};

// --- 3. SELECTORES DOM ---
const DOM = {
    grid: document.getElementById('product-grid'),
    filtrosContainer: document.querySelector('.scrollbar-hide'),
    modal: document.getElementById('product-modal'),
    modalWrapper: document.getElementById('modal-content-wrapper'),
    cartOverlay: document.getElementById('cart-overlay'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartItemsContainer: document.getElementById('cart-items-container'),
    mainView: document.getElementById('main-view'),
    checkoutView: document.getElementById('checkout-view'),
    navCartBtn: document.getElementById('nav-cart-btn'),
    navCartQty: document.getElementById('nav-cart-qty'),
    navCartTotal: document.getElementById('nav-cart-total'),
    drawerTotalPrice: document.getElementById('drawer-total-price'),
    checkoutTotalPrice: document.getElementById('checkout-total-price'),
    selLogistica: document.getElementById('chk-logistica'),
    contDireccion: document.getElementById('container-direccion') 
};

// --- 4. RENDERIZADO CATÁLOGO ---
function renderizarCatalogo() {
    let productosFiltrados = productos;
    if (AppState.filtroActual !== 'TODOS') {
        productosFiltrados = productos.filter(p => p.categoria === AppState.filtroActual);
    }

    DOM.grid.innerHTML = productosFiltrados.map(prod => {
        const precioAMostrar = prod.variantes ? `Desde $${prod.variantes[0].precio.toLocaleString('es-AR')}` : `$${prod.precioBase.toLocaleString('es-AR')}`;
        const imagenSegura = prod.img && prod.img.trim() !== "" ? prod.img : "img/imagen-card.png";

        return `
        <article class="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex items-center gap-3 hover:shadow-md transition group">
            <div class="relative w-24 h-24 flex-shrink-0">
                <img src="${imagenSegura}" alt="${prod.nombre}" class="w-full h-full object-cover rounded-lg group-hover:scale-105 transition duration-300 bg-gray-100">
            </div>
            <div class="flex-1">
                <h3 class="font-black text-base leading-tight mb-0.5">${prod.nombre}</h3>
                <p class="text-gray-500 text-[11px] mb-2 line-clamp-2 leading-tight">${prod.descripcion}</p>
                <div class="font-black text-lg text-brand-black">${precioAMostrar}</div>
            </div>
            <button onclick="abrirModal(${prod.id})" class="w-9 h-9 bg-brand-yellow text-white rounded-full flex items-center justify-center font-bold text-base hover:bg-opacity-80 transition shadow-sm transform group-hover:scale-110">
                <i class="fa-solid fa-plus"></i>
            </button>
        </article>
        `;
    }).join('');
}

function inicializarFiltros() {
    const botonesFiltro = DOM.filtrosContainer.querySelectorAll('button');
    botonesFiltro.forEach(btn => {
        btn.addEventListener('click', (e) => {
            botonesFiltro.forEach(b => b.className = "bg-white text-gray-600 font-bold text-sm px-5 py-1.5 rounded-full whitespace-nowrap border hover:border-brand-yellow hover:text-brand-black transition-colors");
            e.target.className = "bg-brand-yellow text-white font-bold text-sm px-5 py-1.5 rounded-full whitespace-nowrap shadow-sm transition-colors";
            AppState.filtroActual = e.target.textContent.trim();
            renderizarCatalogo();
        });
    });
}

// --- 5. LÓGICA DEL MODAL ---
window.abrirModal = function(id) {
    const p = productos.find(x => x.id === id);
    AppState.productoActual = p; AppState.cantidadActual = 1;
    document.getElementById('modal-img').src = p.img || "img/imagen-card.png";
    document.getElementById('modal-title').textContent = p.nombre;
    document.getElementById('modal-desc').textContent = p.descripcion;
    document.getElementById('modal-qty').textContent = "1";

    const varCont = document.getElementById('modal-variants-container');
    const varList = document.getElementById('modal-variants-list');
    if(p.variantes) {
        varCont.style.display = 'block';
        varList.innerHTML = p.variantes.map((v, i) => `
            <label class="flex-1 text-center bg-gray-50 p-1.5 rounded-lg border border-transparent cursor-pointer transition-colors relative">
                <input type="radio" name="variante" class="radio-variante absolute opacity-0" value="${v.precio}" data-nombre="${v.nombre}" ${i === 0 ? 'checked' : ''}>
                <div class="variant-box font-bold text-xs text-gray-600 p-1.5 border-2 border-transparent rounded-md transition-colors">${v.nombre}</div>
            </label>`).join('');
        document.querySelectorAll('.radio-variante').forEach(r => {
            r.addEventListener('change', (e) => {
                document.querySelectorAll('.variant-box').forEach(b => b.className = "variant-box font-bold text-xs text-gray-600 p-1.5 border-2 border-transparent rounded-md transition-colors");
                e.target.nextElementSibling.className = "variant-box font-bold text-xs text-brand-black p-1.5 border-2 border-brand-yellow rounded-md transition-colors";
                actualizarPrecioModal();
            });
            if(r.checked) r.nextElementSibling.className = "variant-box font-bold text-xs text-brand-black p-1.5 border-2 border-brand-yellow rounded-md transition-colors";
        });
    } else varCont.style.display = 'none';

    document.getElementById('modal-extras-list').innerHTML = (p.extras || []).map(e => `
        <label class="flex justify-between items-center bg-gray-50 p-2.5 rounded-lg border border-transparent hover:border-gray-200 cursor-pointer transition-colors">
            <div class="flex items-center space-x-2"><input type="checkbox" class="cb-extra w-4 h-4 accent-brand-yellow" data-precio="${e.precio}" data-nombre="${e.nombre}"><span class="text-xs font-semibold">${e.nombre}</span></div>
            <span class="text-xs font-bold text-gray-600">+$${e.precio.toLocaleString('es-AR')}</span>
        </label>`).join('');

    document.getElementById('modal-removables-list').innerHTML = (p.removibles || []).map(r => `
        <label class="flex items-center space-x-2 bg-gray-50 p-2.5 rounded-lg border border-transparent hover:border-gray-200 cursor-pointer transition-colors">
            <input type="checkbox" class="cb-removible w-4 h-4 accent-brand-black" data-nombre="${r}"><span class="text-xs font-semibold">${r}</span>
        </label>`).join('');

    actualizarPrecioModal();
    document.querySelectorAll('.cb-extra').forEach(c => c.addEventListener('change', actualizarPrecioModal));
    DOM.modal.classList.remove('hidden'); 
    document.body.classList.add('overflow-hidden');
    setTimeout(() => { DOM.modal.classList.add('opacity-100'); DOM.modalWrapper.classList.remove('scale-95'); }, 10);
};

function cerrarModal() {
    DOM.modal.classList.remove('opacity-100'); DOM.modalWrapper.classList.add('scale-95');
    setTimeout(() => { DOM.modal.classList.add('hidden'); document.body.classList.remove('overflow-hidden'); }, 300);
}

function actualizarPrecioModal() {
    let pD = AppState.productoActual.precioBase;
    const vS = document.querySelector('.radio-variante:checked');
    if(vS) pD = parseInt(vS.value);
    document.querySelectorAll('.cb-extra:checked').forEach(c => pD += parseInt(c.dataset.precio));
    document.getElementById('modal-total-price').textContent = (pD * AppState.cantidadActual).toLocaleString('es-AR');
}

document.getElementById('btn-qty-plus').addEventListener('click', () => { AppState.cantidadActual++; document.getElementById('modal-qty').textContent = AppState.cantidadActual; actualizarPrecioModal(); });
document.getElementById('btn-qty-minus').addEventListener('click', () => { if(AppState.cantidadActual > 1) { AppState.cantidadActual--; document.getElementById('modal-qty').textContent = AppState.cantidadActual; actualizarPrecioModal(); }});

// --- 6. GESTIÓN DEL CARRITO Y ANIMACIÓN LENTA ---
document.getElementById('btn-add-to-cart').addEventListener('click', () => {
    const exs = Array.from(document.querySelectorAll('.cb-extra:checked')).map(c => ({ nombre: c.dataset.nombre, precio: parseInt(c.dataset.precio) }));
    const rems = Array.from(document.querySelectorAll('.cb-removible:checked')).map(c => c.dataset.nombre);
    const costExs = exs.reduce((a, b) => a + b.precio, 0);

    let nF = AppState.productoActual.nombre;
    let pV = AppState.productoActual.precioBase;
    const vS = document.querySelector('.radio-variante:checked');
    if(vS) { nF = `${AppState.productoActual.nombre} (${vS.dataset.nombre})`; pV = parseInt(vS.value); }

    // --- ANIMACIÓN "FLY TO CART" ---
    const cartBtn = document.getElementById('nav-cart-btn');
    const addBtn = document.getElementById('btn-add-to-cart'); 
    if (addBtn && cartBtn) {
        const bR = addBtn.getBoundingClientRect();
        const cR = cartBtn.getBoundingClientRect();
        const fly = document.createElement('div');
        fly.innerHTML = '<i class="fa-solid fa-burger"></i>';
        fly.className = 'flying-item'; 
        fly.style.left = `${bR.left + (bR.width / 2) - 15}px`;
        fly.style.top = `${bR.top + (bR.height / 2) - 15}px`;
        document.body.appendChild(fly);
        void fly.offsetWidth;
        fly.style.left = `${cR.left + (cR.width / 2) - 15}px`;
        fly.style.top = `${cR.top + (cR.height / 2) - 15}px`;
        fly.style.opacity = '0';
        fly.style.transform = 'scale(0.3) rotate(720deg)'; 
        setTimeout(() => { 
            fly.remove(); 
            cartBtn.classList.add('cart-pop'); 
            setTimeout(() => cartBtn.classList.remove('cart-pop'), 800);
        }, 2200); // Duración alineada con el CSS (2.2s)
    }

    AppState.carrito.push({
        idUnico: Date.now().toString(), 
        nombreMostrar: nF, 
        imagen: AppState.productoActual.img || "img/imagen-card.png",
        cantidad: AppState.cantidadActual,
        extras: exs, removibles: rems, 
        precioTotal: (pV + costExs) * AppState.cantidadActual
    });
    
    cerrarModal(); 
    actualizarCarritoUI(); 
});

function actualizarCarritoUI() {
    let tP = 0, tI = 0;
    if (AppState.carrito.length === 0) {
        DOM.cartItemsContainer.innerHTML = `<div class="flex flex-col items-center justify-center h-full text-gray-400 opacity-70 mt-5"><i class="fa-solid fa-basket-shopping text-5xl mb-3"></i><p class="font-bold text-sm">Carrito vacío</p></div>`;
        document.getElementById('btn-goto-checkout').classList.add('hidden');
    } else {
        document.getElementById('btn-goto-checkout').classList.remove('hidden');
        DOM.cartItemsContainer.innerHTML = AppState.carrito.map(i => {
            tP += i.precioTotal; tI += i.cantidad;
            return `
            <div class="flex items-start gap-3 bg-white p-3 rounded-lg border relative pr-8 shadow-sm">
                <img src="${i.imagen}" class="w-12 h-12 object-cover rounded-md bg-gray-100">
                <div class="flex-1">
                    <h4 class="font-black text-xs leading-tight text-brand-black">${i.cantidad}x ${i.nombreMostrar}</h4>
                    ${i.extras.length ? `<p class="text-[10px] text-green-600 font-bold mt-0.5">+ ${i.extras.map(e=>e.nombre).join(', ')}</p>` : ''}
                    ${i.removibles.length ? `<p class="text-[10px] text-red-500 font-bold mt-0.5">- ${i.removibles.join(', ')}</p>` : ''}
                    <div class="font-black mt-1 text-sm text-brand-black">$${i.precioTotal.toLocaleString('es-AR')}</div>
                </div>
                <button onclick="eliminarDelCarrito('${i.idUnico}')" class="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition-colors"><i class="fa-solid fa-trash-can text-base"></i></button>
            </div>`;
        }).join('');
    }
    const s = tP.toLocaleString('es-AR'); 
    DOM.navCartQty.textContent = tI; DOM.navCartTotal.textContent = s;
    DOM.drawerTotalPrice.textContent = s; DOM.checkoutTotalPrice.textContent = s;
}

window.eliminarDelCarrito = (id) => { AppState.carrito = AppState.carrito.filter(x => x.idUnico !== id); actualizarCarritoUI(); };
function abrirCarrito() { DOM.cartOverlay.classList.remove('hidden'); document.body.classList.add('overflow-hidden'); setTimeout(() => { DOM.cartOverlay.classList.add('opacity-100'); DOM.cartDrawer.classList.remove('translate-x-full'); }, 10); }
function cerrarCarrito() { DOM.cartOverlay.classList.remove('opacity-100'); DOM.cartDrawer.classList.add('translate-x-full'); setTimeout(() => { DOM.cartOverlay.classList.add('hidden'); document.body.classList.remove('overflow-hidden'); }, 300); }

// --- 7. CHECKOUT Y LÓGICA DE DELIVERY ---
document.getElementById('btn-goto-checkout').addEventListener('click', () => { 
    cerrarCarrito(); DOM.mainView.classList.add('hidden'); DOM.checkoutView.classList.remove('hidden'); 
    DOM.navCartBtn.classList.add('hidden'); window.scrollTo(0,0); renderizarCheckoutItems(); 
});

document.getElementById('btn-back-menu').addEventListener('click', () => { DOM.checkoutView.classList.add('hidden'); DOM.mainView.classList.remove('hidden'); DOM.navCartBtn.classList.remove('hidden'); });

function renderizarCheckoutItems() {
    document.getElementById('checkout-items').innerHTML = AppState.carrito.map(i => `
        <div class="flex justify-between items-start border-b border-gray-100 pb-2 last:border-0 last:pb-0">
            <div class="flex-1 pr-3">
                <span class="font-black text-sm text-brand-black">${i.cantidad}x ${i.nombreMostrar}</span>
                ${i.extras.length ? `<div class="text-[10px] text-gray-500 font-semibold">+ ${i.extras.map(e=>e.nombre).join(', ')}</div>` : ''}
                ${i.removibles.length ? `<div class="text-[10px] text-gray-500 font-semibold">- ${i.removibles.join(', ')}</div>` : ''}
            </div>
            <span class="font-black text-sm text-brand-black">$${i.precioTotal.toLocaleString('es-AR')}</span>
        </div>`).join('');
}

// Lógica de mostrar u ocultar la dirección y limpiar campo
if(DOM.selLogistica) {
    DOM.selLogistica.addEventListener('change', (e) => {
        if(DOM.contDireccion) {
            if(e.target.value === 'envio_domicilio') {
                DOM.contDireccion.classList.remove('hidden');
            } else { 
                DOM.contDireccion.classList.add('hidden'); 
                const dirInput = document.getElementById('chk-direccion'); 
                if(dirInput) dirInput.value = ""; 
            }
        }
    });
}

// Validación visual y envío de WhatsApp
document.getElementById('btn-confirm-whatsapp').addEventListener('click', () => {
    const elN = document.getElementById('chk-nombre');
    const elC = document.getElementById('chk-celular');
    const elD = document.getElementById('chk-dni');
    const elDir = document.getElementById('chk-direccion');
    
    const logVal = DOM.selLogistica ? DOM.selLogistica.value : 'retiro_local';
    
    // Arrays de campos a validar dinámicamente
    const camposValidar = [elN, elC, elD].filter(Boolean);
    if(logVal === 'envio_domicilio' && elDir) {
        camposValidar.push(elDir);
    }

    // Limpiar errores previos
    camposValidar.forEach(el => el.classList.remove('border-red-500', 'bg-red-50', 'ring-2', 'ring-red-500', 'shake'));

    let valido = true;
    const marcarError = (el) => { 
        el.classList.add('border-red-500', 'bg-red-50', 'ring-2', 'ring-red-500', 'shake'); 
        valido = false; 
    };

    // Validaciones
    if(!elN.value.trim()) marcarError(elN);
    if(!elC.value.trim()) marcarError(elC);
    if(!elD.value.trim()) marcarError(elD);
    
    // Validar dirección SI Y SÓLO SI es envío a domicilio
    if(logVal === 'envio_domicilio' && elDir && !elDir.value.trim()) {
        marcarError(elDir);
    }

    // Frenar ejecución si faltan datos
    if(!valido) { 
        setTimeout(() => camposValidar.forEach(el => el.classList.remove('shake')), 500); 
        return; 
    }

    // Armar resumen
    let sP = "";
    AppState.carrito.forEach(i => {
        sP += `%0A🍔 ${i.cantidad}x ${i.nombreMostrar}`;
        if(i.extras.length) sP += `%0A   ↳ Extras: ${i.extras.map(e=>e.nombre).join(', ')}`;
        if(i.removibles.length) sP += `%0A   ↳ Quitar: ${i.removibles.join(', ')}`;
    });

    const lTxt = logVal === 'envio_domicilio' ? `Envío a Domicilio (${elDir ? elDir.value : ''})` : 'Retiro por el Local';
    const msg = `¡Hola! Mi nombre es ${elN.value}.%0A(Cel: ${elC.value} - DNI: ${elD.value})%0A%0A*Mi Pedido:*${sP}%0A%0A*Total:* $${DOM.checkoutTotalPrice.textContent}%0A*Pago:* ${document.getElementById('chk-pago').value}%0A*Entrega:* ${lTxt}%0A*Notas:* ${document.getElementById('chk-notas').value || 'Ninguna'}`;
    
    AppState.carrito = [];
    window.open(`https://wa.me/541122454518?text=${msg}`, '_blank');
    location.reload(); 
});

// --- 8. INICIALIZACIÓN ---
document.getElementById('nav-cart-btn').addEventListener('click', abrirCarrito);
document.getElementById('btn-close-cart').addEventListener('click', cerrarCarrito);
document.getElementById('cart-overlay').addEventListener('click', cerrarCarrito);
document.getElementById('btn-close-modal').addEventListener('click', cerrarModal);
document.getElementById('btn-continue-shopping').addEventListener('click', cerrarCarrito);
document.addEventListener('DOMContentLoaded', () => { inicializarFiltros(); renderizarCatalogo(); actualizarCarritoUI(); });