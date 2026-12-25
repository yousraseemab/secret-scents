function formatPrice(price) {
  return 'Rs. ' + Number(price).toLocaleString('en-PK');
}

function getCart() {
  return JSON.parse(localStorage.getItem('secretScentsCart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('secretScentsCart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach((el) => {
    el.textContent = count;
  });
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find((item) => item.product_id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      product_id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1,
    });
  }
  saveCart(cart);
  alert(product.name + ' added to cart');
}

function productCard(product) {
  const visual = product.image_url
    ? `<img src="${product.image_url}" alt="${product.name}">`
    : product.name.charAt(0);
  return `
    <div class="col-md-6 col-lg-4">
      <div class="product-card">
        <div class="product-visual">${visual}</div>
        <div class="product-body">
          <div class="product-category">${product.category_name || 'Secret Scents'}</div>
          <div class="product-name">${product.name}</div>
          <p class="product-notes">${product.fragrance_notes || ''}</p>
          <div class="d-flex justify-content-between align-items-center">
            <span class="product-price">${formatPrice(product.price)}</span>
            <span class="text-muted">${product.size_ml || 50} ml</span>
          </div>
          <div class="d-flex gap-2 mt-3">
            <a class="btn btn-outline-dark flex-fill" href="product.html?id=${product.id}">View</a>
            <button class="btn btn-gold flex-fill" onclick='addToCart(${JSON.stringify(product)})'>Add to Cart</button>
          </div>
        </div>
      </div>
    </div>`;
}

async function loadFeatured() {
  const container = document.getElementById('featuredProducts');
  if (!container) return;
  try {
    const response = await fetch('/api/products?featured=true');
    const result = await response.json();
    container.innerHTML = result.data.map(productCard).join('');
  } catch (error) {
    container.innerHTML = '<p class="text-center text-danger">Products could not be loaded.</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  loadFeatured();
});