let products = [];
let cart = [];
let categories = new Set();
const productsGrid = document.getElementById('productsGrid');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const loading = document.getElementById('loading');
const orderForm = document.getElementById('orderForm');
const categoryFilter = document.getElementById('categoryFilter');
const modal = document.getElementById('modal');
const modalMessage = document.getElementById('modalMessage');
const closeModal = document.querySelector('.close');
document.addEventListener('DOMContentLoaded', () => {
   loadProducts();
   setupEventListeners();
   loadCartFromStorage();
});
function setupEventListeners() {
   orderForm.addEventListener('submit', handleOrderSubmit);
   closeModal.addEventListener('click', closeModalWindow);
   categoryFilter.addEventListener('change', filterByCategory);
   window.addEventListener('click', (e) => {
       if (e.target === modal) {
           closeModalWindow();
       }
   });
}
async function loadProducts() {
   try {
       loading.style.display = 'block';
       const response = await fetch('https://fakestoreapi.com/products');
       if (!response.ok) {
           throw new Error('Error al cargar los productos');
       }
       products = await response.json();
       products.forEach(product => categories.add(product.category));
       populateCategoryFilter();
       displayProducts(products);
       loading.style.display = 'none';
   } catch (error) {
       loading.innerHTML = `
<div class="modal-error">
<h3>Fallo la ejecución</h3>
<p>No cargaron los productos. Intenta nuevamente.</p>
<p style="color: #999; font-size: 0.9rem;">${error.message}</p>
</div>
       `;
   }
}
function populateCategoryFilter() {
   categories.forEach(category => {
       const option = document.createElement('option');
       option.value = category;
       option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
       categoryFilter.appendChild(option);
   });
}
function filterByCategory(e) {
   const selectedCategory = e.target.value;
   if (selectedCategory === 'all') {
       displayProducts(products);
   } else {
       const filtered = products.filter(p => p.category === selectedCategory);
       displayProducts(filtered);
   }
}
function displayProducts(productsToShow) {
   productsGrid.innerHTML = '';
   if (productsToShow.length === 0) {
       productsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 2rem; color: #999;">No se encontraron productos en esta categoría.</p>';
       return;
   }
   productsToShow.forEach(product => {
       const card = createProductCard(product);
       productsGrid.appendChild(card);
   });
}
function createProductCard(product) {
   const article = document.createElement('article');
   article.className = 'product-card';
   article.innerHTML = `
<img src="${product.image}" alt="${product.title}" class="product-image" loading="lazy">
<span class="product-category">${product.category}</span>
<h3 class="product-title">${product.title}</h3>
<p class="product-price">$${product.price.toFixed(2)}</p>
<button class="btn btn-add" onclick="addToCart(${product.id})">
           Agregar al Pedido
</button>
   `;
   return article;
}
function addToCart(productId) {
   const product = products.find(p => p.id === productId);
   if (!product) return;
   const existingItem = cart.find(item => item.id === productId);
   if (existingItem) {
       existingItem.quantity++;
       existingItem.subtotal = existingItem.quantity * existingItem.price;
   } else {
       cart.push({
           id: product.id,
           title: product.title,
           price: product.price,
           image: product.image,
           quantity: 1,
           subtotal: product.price
       });
   }
   saveCartToStorage();
   updateCartDisplay();
   showNotification('Producto agregado al carrito');
}
function updateQuantity(productId, change) {
   const item = cart.find(item => item.id === productId);
   if (!item) return;
   item.quantity += change;
   if (item.quantity <= 0) {
       removeFromCart(productId);
       return;
   }
   item.subtotal = item.quantity * item.price;
   saveCartToStorage();
   updateCartDisplay();
}
function removeFromCart(productId) {
   cart = cart.filter(item => item.id !== productId);
   saveCartToStorage();
   updateCartDisplay();
   showNotification('Producto eliminado del carrito');
}
function updateCartDisplay() {
   if (cart.length === 0) {
       cartItems.innerHTML = '<div class="empty-cart">El carrito está vacío</div>';
       cartTotal.textContent = '0.00';
       return;
   }
   cartItems.innerHTML = '';
   let total = 0;
   cart.forEach(item => {
       total += item.subtotal;
       const cartItem = document.createElement('div');
       cartItem.className = 'cart-item';
       cartItem.innerHTML = `
<img src="${item.image}" alt="${item.title}" class="cart-item-image">
<div class="cart-item-details">
<div class="cart-item-title">${item.title}</div>
<div class="cart-item-price">$${item.price.toFixed(2)}</div>
<div class="cart-item-controls">
<button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
<span class="quantity-display">${item.quantity}</span>
<button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
<button class="btn-remove" onclick="removeFromCart(${item.id})">Eliminar</button>
</div>
<div style="margin-top: 0.5rem; font-weight: 600;">
                   Subtotal: $${item.subtotal.toFixed(2)}
</div>
</div>
       `;
       cartItems.appendChild(cartItem);
   });
   cartTotal.textContent = total.toFixed(2);
}
async function handleOrderSubmit(e) {
   e.preventDefault();
   const customerName = document.getElementById('customerName').value.trim();
   const customerEmail = document.getElementById('customerEmail').value.trim();
   if (!customerName || !customerEmail) {
       showModal('error', 'Por favor complete todos los campos del formulario.');
       return;
   }
   if (cart.length === 0) {
       showModal('error', 'Debes agregar al menos un producto al pedido.');
       return;
   }
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
   if (!emailRegex.test(customerEmail)) {
       showModal('error', 'Por favor ingresa un email válido.');
       return;
   }
   const total = cart.reduce((sum, item) => sum + item.subtotal, 0);
   const orderData = {
       customer_name: customerName,
       customer_email: customerEmail,
       total: total,
       items: cart
   };
   const submitBtn = orderForm.querySelector('button[type="submit"]');
   submitBtn.disabled = true;
   submitBtn.textContent = 'Guardando...';
   try {
       const response = await fetch('../app/controllers/OrderController.php', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify(orderData)
       });
       const result = await response.json();
       if (result.success) {
           showModal('success', `¡Pedido #${result.order_id} guardado!<br>Gracias por tu compra, ${customerName}.`);
           cart = [];
           saveCartToStorage();
           updateCartDisplay();
           orderForm.reset();
       } else {
           showModal('error', result.message || 'Error al guardar el pedido.');
       }
   } catch (error) {
       showModal('error', 'Error de conexión.');
       console.error('Error:', error);
   } finally {
       submitBtn.disabled = false;
       submitBtn.textContent = 'Guardar Pedido';
   }
}
function showModal(type, message) {
   const icon = type === 'success' ? '✅' : '❌';
   const className = type === 'success' ? 'modal-success' : 'modal-error';
   modalMessage.innerHTML = `
<div class="${className}">
<h3>${icon} ${type === 'success' ? 'Exito' : 'Error'}</h3>
<p>${message}</p>
</div>
   `;
   modal.style.display = 'block';
}
function closeModalWindow() {
   modal.style.display = 'none';
}
function showNotification(message) {
   const notification = document.createElement('div');
   notification.style.cssText = `
       position: fixed;
       top: 20px;
       right: 20px;
       background: #4da3ff !important; 
       color: white;
       padding: 1rem 1.5rem;
       border-radius: 8px;
       box-shadow: 0 2px 10px rgba(10, 10, 10, 1);
       z-index: 2000;
       animation: slideIn 0.3s ease;
   `;
   notification.textContent = message;
   document.body.appendChild(notification);
   setTimeout(() => {
       notification.remove();
   }, 2000);
}
function saveCartToStorage() {
   localStorage.setItem('cart', JSON.stringify(cart));
}
function loadCartFromStorage() {
   const savedCart = localStorage.getItem('cart');
   if (savedCart) {
       cart = JSON.parse(savedCart);
       updateCartDisplay();
   }
}
const style = document.createElement('style');
style.textContent = `
   @keyframes slideIn {
       from {
           transform: translateX(100%);
           opacity: 0;
       }
       to {
           transform: translateX(0);
           opacity: 1;
       }
   }
`;
document.head.appendChild(style);
