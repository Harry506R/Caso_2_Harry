<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title> Caso 2</title>
    <link rel="stylesheet" href="css/app.css">
</head>
<body>
    <header>
        <div class="container">
            <h1> SkengStore by Harry Orozco</h1>
        </div>
    </header>

    <main class="container">
        <section class="products-section">
            <h2>Catálogo de Productos</h2>
            <div class="filter-container">
                <select id="categoryFilter" aria-label="Filtrar por categoría">
                    <option value="all">Todas las categorias</option>
                </select>
            </div>
            <div id="loading" class="loading">
                <div class="spinner"></div>
                <p>Cargando productos...</p>
            </div>
            <div id="productsGrid" class="products-grid"></div>
        </section>

        <aside class="cart-section">
            <h2>Carrito de Compras</h2>
            <div id="cartItems" class="cart-items"></div>
            <div class="cart-total">
                <h3>Total: $<span id="cartTotal">0.00</span></h3>
            </div>

            <form id="orderForm" class="order-form">
                <h3>Finalizar Pedido</h3>
                <div class="form-group">
                    <label for="customerName">Nombre completo</label>
                    <input type="text" id="customerName" name="customerName" required>
                </div>
                <div class="form-group">
                    <label for="customerEmail">Email</label>
                    <input type="email" id="customerEmail" name="customerEmail" required>
                </div>
                <button type="submit" class="btn btn-primary">Guardar Pedido</button>
            </form>
        </aside>
    </main>

    <footer>
        <div class="container" style="display: flex; justify-content: center; align-items: center; padding: 30px 0;">
            <p style="font-size: 1.15rem; color: #333333; margin: 0;">&copy; 2025 SkengStore</p>
        </div>
    </footer>

    <div id="modal" class="modal">
        <div class="modal-content">
            <span class="close">&times;</span>
            <div id="modalMessage"></div>
        </div>
    </div>

    <script src="js/cart.js"></script>
</body>
</html>