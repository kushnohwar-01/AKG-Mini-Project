/* ==============================
   CART UTILITIES
============================== */
const Cart = {
  KEY: 'estore_cart',

  get() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },

  save(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    this.updateNavCount();
  },

  add(product, qty = 1) {
    const items = this.get();
    const idx = items.findIndex(i => i.id === product.id);
    if (idx > -1) {
      items[idx].qty = Math.min(items[idx].qty + qty, product.stock || 99);
    } else {
      items.push({
        id:                 product.id,
        title:              product.title,
        price:              product.price,
        discountPercentage: product.discountPercentage || 0,
        thumbnail:          product.thumbnail,
        stock:              product.stock || 99,
        qty
      });
    }
    this.save(items);
    toast(`Added to cart: ${product.title.slice(0, 30)}`, 'success');
  },

  remove(id) {
    this.save(this.get().filter(i => i.id !== id));
  },

  updateQty(id, qty) {
    const items = this.get();
    const item  = items.find(i => i.id === id);
    if (!item) return;
    if (qty <= 0) { this.remove(id); return; }
    item.qty = Math.min(qty, item.stock);
    this.save(items);
  },

  clear() {
    localStorage.removeItem(this.KEY);
    this.updateNavCount();
  },

  totalCount() {
    return this.get().reduce((s, i) => s + i.qty, 0);
  },

  updateNavCount() {
    const el = document.getElementById('cart-count');
    if (!el) return;
    const n = this.totalCount();
    el.textContent = n;
    el.style.display = n > 0 ? 'flex' : 'none';
  }
};

/* ==============================
   HELPERS
============================== */
function finalPrice(price, discount) {
  return price - (price * discount / 100);
}

function fmt(price) {
  return '$' + price.toFixed(2);
}

function starsHTML(rating) {
  let html = '<span class="stars">';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.round(rating)) {
      html += '<span class="star-filled">★</span>';
    } else {
      html += '<span class="star-empty">★</span>';
    }
  }
  html += `<span class="rating-text">${Number(rating).toFixed(1)}</span></span>`;
  return html;
}

function categoryLabel(cat) {
  if (!cat) return '';
  return cat.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/* ==============================
   TOAST
============================== */
function toast(msg, type = 'success') {
  let wrap = document.getElementById('toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'toast-wrap';
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

/* ==============================
   INIT NAVBAR CART COUNT
============================== */
document.addEventListener('DOMContentLoaded', () => {
  Cart.updateNavCount();
});