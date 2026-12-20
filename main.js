// ===== ONYX SNEAKERS — MAIN JAVASCRIPT =====

// ===== 1. CART SYSTEM =====
const CART_KEY = 'onyxCart';

function loadCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch(e) { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatPrice(n) {
  return 'Rp ' + parseInt(n).toLocaleString('id-ID');
}

function getCartTotal(cart) {
  return cart.reduce((s, i) => s + i.price * i.qty, 0);
}

function updateCartCount() {
  const cart = loadCart();
  const total = cart.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('#cartCount').forEach(el => el.textContent = total);
}

function addToCart(name, price, img) {
  const cart = loadCart();
  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price: parseInt(price), qty: 1, img: img || '' });
  }
  saveCart(cart);
  updateCartCount();
  renderCart();
  showToast('Ditambahkan: ' + name);
}

function changeQty(name, delta) {
  const cart = loadCart();
  const item = cart.find(i => i.name === name);
  if (item) {
    item.qty = Math.max(1, item.qty + delta);
    saveCart(cart);
    updateCartCount();
    renderCart();
  }
}

function removeFromCart(name) {
  let cart = loadCart();
  cart = cart.filter(i => i.name !== name);
  saveCart(cart);
  updateCartCount();
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('cartCheckoutBtn');
  const clearBtn = document.getElementById('cartClearBtn');
  if (!container) return;

  const cart = loadCart();

  if (cart.length === 0) {
    container.innerHTML =
      '<div class="text-center py-5">' +
        '<i class="bi bi-bag" style="font-size:3rem;color:var(--gold)"></i>' +
        '<p class="mt-3 text-secondary">Keranjang kamu kosong</p>' +
        '<a href="products.html" class="btn btn-outline-gold btn-sm mt-2">Mulai Belanja</a>' +
      '</div>';
    if (totalEl) totalEl.textContent = 'Rp 0';
    if (checkoutBtn) checkoutBtn.style.display = 'none';
    if (clearBtn) clearBtn.style.display = 'none';
    return;
  }

  var html = '';
  cart.forEach(function(item) {
    var safeName = item.name.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
    html +=
      '<div class="cart-item d-flex gap-3 align-items-start mb-2">' +
        '<img src="' + (item.img || 'img/Logo.png') + '"' +
             ' onerror="this.src=\'img/Logo.png\'"' +
             ' style="width:62px;height:62px;object-fit:cover;border-radius:6px;border:1px solid rgba(201,168,76,0.2);flex-shrink:0;"' +
             ' alt="' + item.name + '">' +
        '<div style="flex:1;min-width:0;">' +
          '<p class="cart-item-name mb-1" style="font-size:0.85rem;line-height:1.3;">' + item.name + '</p>' +
          '<p class="cart-item-price mb-2" style="font-size:0.85rem;">' + formatPrice(item.price) + '</p>' +
          '<div class="d-flex align-items-center gap-2">' +
            '<button onclick="changeQty(\'' + safeName + '\',-1)" style="background:rgba(201,168,76,0.1);border:1px solid rgba(201,168,76,0.3);color:var(--gold);width:26px;height:26px;border-radius:4px;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center;padding:0;">&#8722;</button>' +
            '<span style="min-width:20px;text-align:center;font-size:0.85rem;color:#fff;">' + item.qty + '</span>' +
            '<button onclick="changeQty(\'' + safeName + '\',1)" style="background:rgba(201,168,76,0.1);border:1px solid rgba(201,168,76,0.3);color:var(--gold);width:26px;height:26px;border-radius:4px;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center;padding:0;">&#43;</button>' +
            '<span style="margin-left:auto;font-size:0.85rem;" class="gold-text fw-bold">' + formatPrice(item.price * item.qty) + '</span>' +
            '<button onclick="removeFromCart(\'' + safeName + '\')" style="background:none;border:none;color:#666;cursor:pointer;font-size:0.9rem;padding:0 2px;" title="Hapus">&#10005;</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<hr style="border-color:rgba(201,168,76,0.08);margin:8px 0;">';
  });
  container.innerHTML = html;

  var total = getCartTotal(cart);
  if (totalEl) totalEl.textContent = formatPrice(total);
  if (checkoutBtn) checkoutBtn.style.display = '';
  if (clearBtn) clearBtn.style.display = '';
}

// ===== 2. TOAST NOTIFICATION =====
function showToast(message) {
  const toastEl = document.getElementById('cartToast');
  const msgEl = document.getElementById('toastMessage');
  if (!toastEl) return;
  if (msgEl) msgEl.textContent = message;
  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3000 });
  toast.show();
}

// ===== 3. COUNTDOWN TIMER =====
function startCountdown() {
  const end = new Date();
  end.setHours(end.getHours() + 8);
  function tick() {
    const diff = end - new Date();
    if (diff <= 0) return;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const pad = n => String(n).padStart(2, '0');
    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-mins');
    const sEl = document.getElementById('cd-secs');
    if (hEl) hEl.textContent = pad(h);
    if (mEl) mEl.textContent = pad(m);
    if (sEl) sEl.textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);
}

// ===== 4. PRODUCT FILTER =====
function initProductFilter() {
  const btns = document.querySelectorAll('#productFilter .nav-link');
  const items = document.querySelectorAll('.product-item');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      items.forEach(item => {
        if (filter === 'all' || item.dataset.brand === filter) {
          item.style.display = '';
          item.style.animation = 'fadeIn 0.4s ease both';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
}

// ===== 5. SCROLL ANIMATIONS & NAVBAR =====
function initScrollBehavior() {
  const navbar = document.querySelector('.onyx-navbar');
  const backTop = document.getElementById('backToTop');
  const statNums = document.querySelectorAll('.stat-num');
  let statsAnimated = false;
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', scrollY > 60);
    if (backTop) backTop.classList.toggle('visible', scrollY > 400);
    if (!statsAnimated && statNums.length > 0) {
      const rect = statNums[0].getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        statsAnimated = true;
        statNums.forEach(el => animateCount(el));
      }
    }
  });
}

// ===== 6. NUMBER COUNTER ANIMATION =====
function animateCount(el) {
  if (!el.dataset.count) return; // skip elements without data-count (handled by their own page script)
  const target = parseInt(el.dataset.count);
  let current = 0;
  const step = Math.ceil(target / 60);
  const timer = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(timer); }
    el.textContent = current.toLocaleString('id-ID');
  }, 30);
}

// ===== 7. SMOOTH SCROLL TO TOP =====
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== 8. NEWSLETTER SUBSCRIBE =====
function subscribeNewsletter() {
  const emailEl = document.getElementById('newsletterEmail');
  if (!emailEl) return;
  const email = emailEl.value.trim();
  if (!email || !email.includes('@')) {
    showToast('Masukkan alamat email yang valid!');
    return;
  }
  emailEl.value = '';
  showToast('Berhasil! Cek email kamu untuk konfirmasi.');
}

// ===== 9. HERO SHOE TILT EFFECT =====
function initHeroTilt() {
  const shoe = document.getElementById('heroShoe');
  if (!shoe) return;
  document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 10;
    const y = (e.clientY / window.innerHeight - 0.5) * 8;
    shoe.style.transform = `rotate(${-x * 0.5}deg) translateY(${-y * 2}px)`;
  });
}

// ===== 10. TOOLTIPS & POPOVERS =====
function initBootstrapComponents() {
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
  document.querySelectorAll('[data-bs-toggle="popover"]').forEach(el => new bootstrap.Popover(el));
}

// ===== 11. SEARCH BAR TOGGLE =====
function initSearch() {
  const searchBtn = document.getElementById('searchToggle');
  const searchBar = document.getElementById('searchBar');
  if (!searchBtn || !searchBar) return;
  searchBtn.addEventListener('click', () => {
    searchBar.classList.toggle('active');
    if (searchBar.classList.contains('active')) {
      searchBar.querySelector('input').focus();
    }
  });
}

// ===== 12. ADD TO CART BUTTONS (static .add-cart) =====
function initCartButtons() {
  document.querySelectorAll('.add-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card, .product-slide-item, [class*="col-"]');
      let img = '';
      if (card) {
        const imgEl = card.querySelector('img.product-img, img[class*="product"], img');
        if (imgEl) img = imgEl.src;
      }
      addToCart(btn.dataset.name, btn.dataset.price, img);
    });
  });
}

// ===== 13. CART OFFCANVAS =====
function initCartOffcanvas() {
  const cartIcon = document.getElementById('cartIcon');
  if (cartIcon) {
    cartIcon.addEventListener('click', (e) => {
      e.preventDefault();
      renderCart();
      const offcanvasEl = document.getElementById('cartOffcanvas');
      if (!offcanvasEl) return;
      bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl).show();
    });
  }
  // Also re-render cart whenever offcanvas is shown (safety net for all pages)
  const offcanvasEl = document.getElementById('cartOffcanvas');
  if (offcanvasEl) {
    offcanvasEl.addEventListener('show.bs.offcanvas', () => {
      renderCart();
    });
  }
  const checkoutBtn = document.getElementById('cartCheckoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      window.location.href = 'checkout.html';
    });
  }
  const clearBtn = document.getElementById('cartClearBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      saveCart([]);
      updateCartCount();
      renderCart();
    });
  }
}

// ===== 14. WISHLIST HEART TOGGLE =====
function initWishlist() {
  document.querySelectorAll('.btn-action').forEach(btn => {
    if (btn.querySelector('.bi-heart')) {
      btn.addEventListener('click', () => {
        const icon = btn.querySelector('i');
        icon.classList.toggle('bi-heart');
        icon.classList.toggle('bi-heart-fill');
        if (icon.classList.contains('bi-heart-fill')) {
          icon.style.color = '#e74c3c';
          showToast('Ditambahkan ke wishlist!');
        } else {
          icon.style.color = '';
          showToast('Item dihapus dari wishlist.');
        }
      });
    }
  });
}

// ===== 15. SIZE SELECTOR =====
function selectSize(el) {
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
}

// ===== 16. CHECKOUT PAGE =====
function initCheckoutPage() {
  const listEl = document.getElementById('checkoutItemsList');
  const subtotalEl = document.getElementById('checkoutSubtotal');
  const totalEl = document.getElementById('checkoutTotal');
  if (!listEl) return;

  const cart = loadCart();
  if (cart.length === 0) {
    listEl.innerHTML = '<p class="text-secondary text-center py-3">Keranjang kosong. <a href="products.html" class="gold-text">Kembali belanja</a></p>';
    return;
  }

  var html = '';
  cart.forEach(function(item) {
    html +=
      '<div class="d-flex justify-content-between align-items-center py-2" style="border-bottom:1px solid rgba(201,168,76,0.1);">' +
        '<div class="d-flex align-items-center gap-2">' +
          '<img src="' + (item.img || 'img/Logo.png') + '" onerror="this.src=\'img/Logo.png\'"' +
               ' style="width:44px;height:44px;object-fit:cover;border-radius:5px;border:1px solid rgba(201,168,76,0.2);" alt="' + item.name + '">' +
          '<div>' +
            '<p class="mb-0 small fw-semibold" style="color:#fff;">' + item.name + '</p>' +
            '<p class="mb-0 small" style="color:rgba(255,255,255,0.5);">x' + item.qty + '</p>' +
          '</div>' +
        '</div>' +
        '<span class="gold-text fw-bold small">' + formatPrice(item.price * item.qty) + '</span>' +
      '</div>';
  });
  listEl.innerHTML = html;

  const total = getCartTotal(cart);
  if (subtotalEl) subtotalEl.textContent = formatPrice(total);
  if (totalEl) totalEl.textContent = formatPrice(total);
}

function selectMethod(method) {
  ['Email','WA','Both'].forEach(function(m) {
    var btn = document.getElementById('method' + m);
    if (btn) btn.classList.remove('active-method');
  });
  var key = method.charAt(0).toUpperCase() + method.slice(1);
  var active = document.getElementById('method' + key);
  if (active) active.classList.add('active-method');
  var hidden = document.getElementById('selectedMethod');
  if (hidden) hidden.value = method;
}

// ===== INIT ALL =====
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  renderCart();
  startCountdown();
  initProductFilter();
  initScrollBehavior();
  initBootstrapComponents();
  initSearch();
  initCartButtons();
  initCartOffcanvas();
  initWishlist();
  initHeroTilt();
  initCheckoutPage();

  // Event delegation for dynamic buttons
  // Note: products.html has its own event delegation for .add-cart-btn and #modalAddCart
  // to avoid double-firing, we skip those when window.allProducts is defined (products.html)
  document.addEventListener('click', function(e) {
    // .add-cart-btn (static pages only — products.html handles its own)
    if (!window.allProducts) {
      var cartBtn = e.target.closest('.add-cart-btn');
      if (cartBtn) {
        var card = cartBtn.closest('[class*="col-"], .product-card');
        var img = '';
        if (card) { var imgEl = card.querySelector('img'); if (imgEl) img = imgEl.src; }
        addToCart(cartBtn.dataset.name, parseInt(cartBtn.dataset.price), img);
        return;
      }
    }
    // collection.html (.add-to-cart-btn)
    var collBtn = e.target.closest('.add-to-cart-btn');
    if (collBtn) {
      var card2 = collBtn.closest('[class*="col-"], .product-card, .card');
      var img2 = '';
      if (card2) { var imgEl2 = card2.querySelector('img'); if (imgEl2) img2 = imgEl2.src; }
      addToCart(collBtn.dataset.name, parseInt(collBtn.dataset.price), img2);
      renderCart();
      var offcanvasEl = document.getElementById('cartOffcanvas');
      if (offcanvasEl) bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl).show();
      return;
    }
    // modal add cart (static pages only — products.html handles its own)
    if (!window.allProducts && e.target.closest('#modalAddCart')) {
      if (window.activeProduct) {
        var imgEl3 = document.getElementById('modalProductImg');
        var img3 = imgEl3 ? imgEl3.src : '';
        addToCart(window.activeProduct.name, window.activeProduct.priceVal, img3);
        renderCart();
        var offEl = document.getElementById('cartOffcanvas');
        if (offEl) bootstrap.Offcanvas.getOrCreateInstance(offEl).show();
      }
      return;
    }
  });

  // Checkout form submit
  var payForm = document.getElementById('checkoutForm');
  if (payForm) {
    payForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var name = document.getElementById('payName').value.trim();
      var email = document.getElementById('payEmail').value.trim();
      var phone = document.getElementById('payPhone').value.trim();
      var address = document.getElementById('payAddress').value.trim();
      if (!name || !email || !phone || !address) {
        alert('Harap lengkapi semua field yang wajib diisi (*)');
        return;
      }
      payForm.style.display = 'none';
      var successEl = document.getElementById('checkoutSuccess');
      if (successEl) successEl.classList.remove('d-none');
      saveCart([]);
      updateCartCount();
    });
  }
});
