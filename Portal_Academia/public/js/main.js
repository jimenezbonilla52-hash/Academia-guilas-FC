document.addEventListener('DOMContentLoaded', () => {
    
    // LÓGICA DE LOGIN
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Evita que la página se recargue sola

            // 1. Obtener el rol seleccionado
            const roleSelect = document.getElementById('roleSelect');
            const selectedRole = roleSelect.value;

            // Validación simple
            if (!selectedRole) {
                alert("⚠️ Por favor, selecciona tu tipo de perfil.");
                return;
            }

            // 2. Simulación de carga (Feedback visual)
            const btn = loginForm.querySelector('button');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> INGRESANDO...';
            btn.style.opacity = "0.8";

            setTimeout(() => {
                // 3. Guardar sesión y Redirigir
                localStorage.setItem('userRole', selectedRole);
                
                if (selectedRole === 'admin') {
                    window.location.href = 'admin_dashboard.html'; 
                } else if (selectedRole === 'coach') {
                    window.location.href = 'portal_entrenador.html';
                } else if (selectedRole === 'tutor') {
                    window.location.href = 'portal_tutor.html';
                }
            }, 1500); // Espera 1.5 segundos
        });
    }

    // Aquí agregaremos más funciones globales en el futuro (Navbar, Tabs, etc.)
});

/* =========================================
   LÓGICA DE MODALES (POP-UPS)
   ========================================= */

// Abrir un modal específico por su ID
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Evita scroll en el fondo
    }
}

// Cerrar un modal específico
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto'; // Restaura scroll
    }
}

// Cerrar modal si se hace clic fuera de la caja (en el fondo oscuro)
window.onclick = function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        event.target.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// Simulación de "Guardar" o "Enviar"
function handleSubmit(event, modalId, successMessage) {
    event.preventDefault(); // Evita que la página se recargue
    
    // Aquí iría la lógica real de backend
    
    // Simular carga
    const btn = event.target.querySelector('button[type="submit"]');
    const originalText = btn.innerText;
    btn.innerText = "Procesando...";
    
    setTimeout(() => {
        btn.innerText = originalText;
        closeModal(modalId);
        showNotification(successMessage); // Muestra mensaje de éxito
        event.target.reset(); // Limpia el formulario
    }, 1000);
}

// Notificación Flotante (Toast) - Reutilizable
function showNotification(message) {
    // Crear el elemento si no existe
    let toast = document.getElementById('toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-notification';
        toast.style.cssText = `
            position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
            background: #10b981; color: white; padding: 12px 24px; border-radius: 50px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3); font-weight: 600; z-index: 3000;
            opacity: 0; transition: opacity 0.3s, bottom 0.3s;
        `;
        document.body.appendChild(toast);
    }
    
    toast.innerText = message;
    toast.style.opacity = '1';
    toast.style.bottom = '40px';
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.bottom = '30px';
    }, 3000);
}

/* =========================================
   LÓGICA COMPLETA (MENÚ + TIENDA + ARREGLOS)
   ========================================= */

let cart = [];
try {
    cart = JSON.parse(localStorage.getItem('academyCart')) || [];
    // Validación anti-errores
    if (cart.length > 0 && (cart[0].qty === undefined || isNaN(cart[0].qty))) {
        cart = []; localStorage.removeItem('academyCart');
    }
} catch (e) { cart = []; }

let currentProduct = {};

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cargar Menú
    const pageType = document.body.dataset.pageType || 'public';
    if (typeof loadNavbar === 'function') loadNavbar(pageType);
    
    // 2. Renderizar Carrito
    renderCart();
});

/* -----------------------------------------
   2. LÓGICA DE LA TIENDA (MODAL Y STOCK)
   ----------------------------------------- */

function openStoreModal(title, price, img, type) {
    currentProduct = { title, price, img };

    document.getElementById('m-img').src = img;
    document.getElementById('m-title').innerText = title;
    document.getElementById('m-price').innerText = '$' + price.toFixed(2);
    
    // Simular Stock
    const stock = Math.floor(Math.random() * 15) + 2;
    const stockEl = document.getElementById('m-stock');
    if(stock < 5) stockEl.innerHTML = `<span class="stock-low">⚠️ Solo quedan ${stock} unidades</span>`;
    else stockEl.innerHTML = `<span class="stock-ok">✅ En Stock (${stock} disponibles)</span>`;

    // --- GENERACIÓN DE SELECTORES ---
    const container = document.getElementById('m-selectors');
    container.innerHTML = '';

    if (type === 'unico') {
        // CASO 1: PRODUCTOS SIN TALLA (Mochila, Cinta)
        // Mostramos un texto fijo en lugar de un selector
        container.innerHTML = `
            <div style="margin-bottom:20px;">
                <label class="form-label">Especificaciones</label>
                <div style="padding:12px; background:#f1f5f9; border-radius:6px; color:#475569; font-size:0.95rem; border:1px solid #e2e8f0;">
                    Talla Única / Estándar
                </div>
                <input type="hidden" id="sel-size" value="Estándar">
            </div>
        `;
    } else {
        // CASO 2: ROPA Y GUANTES (CON TALLA)
        let sizes = type === 'guantes' ? ['7','8','9','10'] : ['S','M','L','XL'];
        
        container.innerHTML += `
            <div style="margin-bottom:15px;">
                <label class="form-label">Talla</label>
                <select id="sel-size" class="form-select">
                    <option value="" disabled selected>Seleccionar...</option>
                    ${sizes.map(s => `<option value="${s}">${s}</option>`).join('')}
                </select>
            </div>`;
    }

    // Selector de Color (SOLO GUANTES)
    if(type === 'guantes') {
        container.innerHTML += `
            <div style="margin-bottom:15px;">
                <label class="form-label">Color</label>
                <select id="sel-color" class="form-select">
                    <option>Blanco</option><option>Naranja</option><option>Negro</option>
                </select>
            </div>`;
    }

    // Reset cantidad
    document.getElementById('m-qty').value = 1;
    
    // Mostrar
    document.getElementById('modal-tienda').classList.add('active');
}

function closeStoreModal() {
    document.getElementById('modal-tienda').classList.remove('active');
}

/* -----------------------------------------
   3. GESTIÓN DE CANTIDAD Y CARRITO
   ----------------------------------------- */

function modalQty(delta) {
    const input = document.getElementById('m-qty');
    let val = parseInt(input.value) + delta;
    if(val < 1) val = 1;
    input.value = val;
}

function addToCart() {
    const sizeElement = document.getElementById('sel-size');
    const colorElement = document.getElementById('sel-color');
    const qty = parseInt(document.getElementById('m-qty').value);

    // Validaciones
    if(!sizeElement.value) { alert("Por favor selecciona una opción."); return; }
    if(colorElement && !colorElement.value) { alert("Selecciona un color"); return; }

    let variant = sizeElement.value;
    if(colorElement) variant += ` / ${colorElement.value}`;

    // Verificar si ya existe para sumar cantidad
    const existing = cart.find(p => p.title === currentProduct.title && p.variant === variant);
    if(existing) {
        existing.qty += qty;
    } else {
        cart.push({ ...currentProduct, variant, qty });
    }

    saveCart();
    closeStoreModal();
    showToast("Producto agregado al carrito"); 
}

function toggleCart() {
    document.getElementById('cartSidebar').classList.toggle('open');
}

function cartQty(index, delta) {
    cart[index].qty += delta;
    if(cart[index].qty <= 0) {
        if(confirm("¿Eliminar producto?")) cart.splice(index, 1);
        else cart[index].qty = 1;
    }
    saveCart();
}

function removeCartItem(index) {
    cart.splice(index, 1);
    saveCart();
}

function saveCart() {
    localStorage.setItem('academyCart', JSON.stringify(cart));
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cartItems');
    if(!container) return;
    container.innerHTML = '';
    let subtotal = 0;

    if(cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#999; margin-top:40px;">Tu carrito está vacío.</p>';
    }

    cart.forEach((item, index) => {
        const q = Number(item.qty) || 1;
        const p = Number(item.price) || 0;
        const itemTotal = p * q;
        subtotal += itemTotal;

        container.innerHTML += `
            <div class="cart-item">
                <img src="${item.img}">
                <div class="cart-info" style="flex-grow:1;">
                    <h4>${item.title}</h4>
                    <span>${item.variant}</span>
                    <div class="mini-qty">
                        <button class="btn-mini" onclick="cartQty(${index}, -1)">-</button>
                        <span style="font-weight:bold; color:#333;">${q}</span>
                        <button class="btn-mini" onclick="cartQty(${index}, 1)">+</button>
                    </div>
                </div>
                <div style="text-align:right;">
                    <div class="cart-price">$${itemTotal.toFixed(2)}</div>
                    <button onclick="removeCartItem(${index})" style="border:none; background:none; color:red; cursor:pointer; font-size:1.2rem;">&times;</button>
                </div>
            </div>`;
    });

    const tax = subtotal * 0.07;
    const total = subtotal + tax;

    document.getElementById('cartSubtotal').innerText = '$' + subtotal.toFixed(2);
    document.getElementById('cartTax').innerText = '$' + tax.toFixed(2);
    document.getElementById('cartTotal').innerText = '$' + total.toFixed(2);
    
    const totalCount = cart.reduce((a, b) => a + (Number(b.qty) || 0), 0);
    const badge = document.getElementById('cartCount');
    if(badge) badge.innerText = totalCount;
}

function showToast(msg) {
    let t = document.getElementById('toast');
    if(t) {
        t.innerText = msg;
        t.classList.add('show');
        setTimeout(() => t.classList.remove('show'), 3000);
    }
}

/* -----------------------------------------
   6. PESTAÑAS (TABS) - ¡ESTO ARREGLA TU BOTÓN!
   ----------------------------------------- */
function openTab(tabName) {
    // 1. Ocultar todos los contenidos
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(c => c.classList.remove('active'));

    // 2. Desactivar botones
    const btns = document.querySelectorAll('.tab-btn');
    btns.forEach(b => b.classList.remove('active'));

    // 3. Activar contenido seleccionado
    const target = document.getElementById(tabName);
    if(target) target.classList.add('active');
    
    // 4. Activar botón
    if(event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
}