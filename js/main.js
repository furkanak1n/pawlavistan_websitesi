/* ===== PAWLAVISTAN MAIN JS ===== */

// ──────────────────────────────────────────────
// SNACKBAR
// ──────────────────────────────────────────────
function showSnackbar(msg) {
  let sb = document.getElementById('snackbar');
  if (!sb) {
    sb = document.createElement('div');
    sb.id = 'snackbar';
    sb.className = 'snackbar';
    document.body.appendChild(sb);
  }
  sb.textContent = msg;
  sb.classList.add('show');
  clearTimeout(sb._timer);
  sb._timer = setTimeout(() => sb.classList.remove('show'), 2800);
}

// ──────────────────────────────────────────────
// CART (localStorage)
// ──────────────────────────────────────────────
const CART_KEY = 'pawlavistan_cart';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(product) {
  const cart = getCart();
  const idx = cart.findIndex(i => i.id === product.id);
  if (idx >= 0) { cart[idx].qty += 1; }
  else { cart.push({ ...product, qty: 1 }); }
  saveCart(cart);
  updateCartBadge();
}

function removeFromCart(productId) {
  const cart = getCart().filter(i => i.id !== productId);
  saveCart(cart);
  updateCartBadge();
}

function changeQty(productId, delta) {
  const cart = getCart();
  const idx = cart.findIndex(i => i.id === productId);
  if (idx < 0) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart(cart);
  updateCartBadge();
  renderCartItems();
}

function updateCartBadge() {
  const cart = getCart();
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(el => {
    el.textContent = totalQty;
    el.classList.toggle('visible', totalQty > 0);
  });
}

function renderCartItems() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total-price');
  if (!container) return;
  const cart = getCart();
  if (cart.length === 0) {
    container.innerHTML = `<div class="cart-empty"><i class="fa-solid fa-cart-shopping"></i><p>Sepetiniz boş</p></div>`;
    if (totalEl) totalEl.textContent = '0,00 ₺';
    return;
  }
  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.imageUrl}" alt="${item.name}" onerror="this.src='images/logomuz.png'">
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">${formatPrice(item.price * item.qty)}</div>
      </div>
      <div class="ci-qty">
        <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
      </div>
    </div>
  `).join('');
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  if (totalEl) totalEl.textContent = formatPrice(total);
}

function formatPrice(p) {
  return p.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
}

function initCart() {
  updateCartBadge();
  const cartBtn = document.getElementById('cart-open-btn');
  const overlay = document.getElementById('cart-overlay');
  const closeBtn = document.getElementById('cart-close');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (cartBtn) cartBtn.addEventListener('click', () => {
    overlay.classList.add('open');
    renderCartItems();
  });
  if (closeBtn) closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
  if (overlay) overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
  if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
    showSnackbar('Ödeme sayfası yakında! 🎉');
  });
}

// ──────────────────────────────────────────────
// PRODUCT FILTER
// ──────────────────────────────────────────────
const PRODUCTS = [
  { id: 'd1', name: 'Premium Köpek Maması 3kg', imageUrl: 'https://images.unsplash.com/photo-1596495578065-8da21b6c89d9?w=600', price: 269.90, category: 'dogFood' },
  { id: 'd2', name: 'Tahılsız Köpek Maması 12kg', imageUrl: 'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=600', price: 1399.00, category: 'dogFood' },
  { id: 'c1', name: 'Yetişkin Kedi Maması 2kg', imageUrl: 'https://images.unsplash.com/photo-1596495577886-d920f1fb7238?w=600', price: 219.90, category: 'catFood' },
  { id: 'c2', name: 'Sterilised Kedi Maması 10kg', imageUrl: 'https://images.unsplash.com/photo-1494256997604-768d1f608cac?w=600', price: 1049.00, category: 'catFood' },
  { id: 't1', name: 'Kauçuk Top Oyuncak', imageUrl: 'https://images.unsplash.com/photo-1568645522329-1c1f6f52ff07?w=600', price: 89.90, category: 'toy' },
  { id: 't2', name: 'Püsküllü Kedi Oyuncağı', imageUrl: 'https://images.unsplash.com/photo-1601758124510-52d02bd6b0ae?w=600', price: 64.90, category: 'toy' },
  { id: 'co1', name: 'Deri Tasma (M)', imageUrl: 'https://images.unsplash.com/photo-1583511655826-05700d52f4d9?w=600', price: 149.90, category: 'collar' },
  { id: 'co2', name: 'Reflektörlü Gezdirme Tasması', imageUrl: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?w=600', price: 199.90, category: 'collar' },
];

const CATEGORY_LABELS = { all: 'Tümü', dogFood: 'Köpek Maması', catFood: 'Kedi Maması', toy: 'Oyuncaklar', collar: 'Tasmalar' };

function initProductFilter() {
  const grid = document.getElementById('products-grid');
  const searchInput = document.getElementById('product-search');
  const chipContainer = document.getElementById('category-filters');
  if (!grid) return;

  let activeCategory = 'all';
  let searchTerm = '';

  Object.entries(CATEGORY_LABELS).forEach(([key, label]) => {
    const chip = document.createElement('button');
    chip.className = 'category-chip' + (key === 'all' ? ' active' : '');
    chip.textContent = label;
    chip.addEventListener('click', () => {
      activeCategory = key;
      document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderProducts();
    });
    chipContainer.appendChild(chip);
  });

  function renderProducts() {
    const cart = getCart();
    const cartIds = new Set(cart.map(i => i.id));
    let filtered = PRODUCTS;
    if (activeCategory !== 'all') filtered = filtered.filter(p => p.category === activeCategory);
    if (searchTerm) filtered = filtered.filter(p => p.name.toLowerCase().includes(searchTerm));
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="no-results"><i class="fa-solid fa-magnifying-glass" style="font-size:32px;opacity:.3;display:block;margin-bottom:8px;"></i>Sonuç bulunamadı</div>`;
      return;
    }
    grid.innerHTML = filtered.map(p => {
      const inCart = cartIds.has(p.id);
      return `
        <div class="product-card">
          <img src="${p.imageUrl}" alt="${p.name}" loading="lazy">
          <div class="product-info">
            <div class="product-name">${p.name}</div>
            <div class="product-price">${formatPrice(p.price)}</div>
            <button class="add-to-cart-btn ${inCart ? 'in-cart' : ''}"
              data-id="${p.id}"
              onclick="handleAddToCart('${p.id}')">
              ${inCart ? '<i class="fa-solid fa-check"></i> Sepette' : '<i class="fa-solid fa-plus"></i> Sepete Ekle'}
            </button>
          </div>
        </div>`;
    }).join('');
  }

  if (searchInput) {
    searchInput.addEventListener('input', e => {
      searchTerm = e.target.value.toLowerCase().trim();
      renderProducts();
    });
  }

  renderProducts();
  window._renderProducts = renderProducts;
}

window.handleAddToCart = function(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  const cart = getCart();
  if (cart.find(i => i.id === id)) {
    showSnackbar(`${product.name} zaten sepette`);
    return;
  }
  addToCart(product);
  showSnackbar(`${product.name} sepete eklendi ✓`);
  if (window._renderProducts) window._renderProducts();
};

// ──────────────────────────────────────────────
// VACCINATION CALENDAR
// ──────────────────────────────────────────────
const PETS = [
  { name: 'Duman', type: 'Kedi', photo: 'images/kedifoto.png' },
  { name: 'Alex', type: 'Köpek', photo: 'images/alexfoto.png' },
  { name: 'Pars', type: 'Kedi', photo: 'images/parsfoto.png' },
];

const now = new Date();
const VACCINES = [
  { petName: 'Duman', title: 'Gençlik Hastalığı', day: 10, month: now.getMonth(), year: now.getFullYear(), important: true },
  { petName: 'Alex', title: 'Kuduz', day: 16, month: now.getMonth(), year: now.getFullYear(), important: false },
  { petName: 'Pars', title: 'Lösemi', day: 22, month: now.getMonth(), year: now.getFullYear(), important: false },
];

const TR_MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const TR_DAYS = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];

function initVaccinationCalendar() {
  const petSelector = document.getElementById('pet-selector');
  const calGrid = document.getElementById('vac-cal-grid');
  const calTitle = document.getElementById('vac-cal-title');
  const vaccineListEl = document.getElementById('vaccine-list');
  const prevBtn = document.getElementById('cal-prev');
  const nextBtn = document.getElementById('cal-next');
  if (!petSelector) return;

  let currentPet = PETS[0];
  let viewYear = now.getFullYear();
  let viewMonth = now.getMonth();

  PETS.forEach((pet, i) => {
    const chip = document.createElement('button');
    chip.className = 'pet-chip' + (i === 0 ? ' active' : '');
    chip.innerHTML = `<img src="${pet.photo}" alt="${pet.name}"><span>${pet.name}</span>`;
    chip.addEventListener('click', () => {
      currentPet = pet;
      document.querySelectorAll('.pet-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderCal();
    });
    petSelector.appendChild(chip);
  });

  prevBtn && prevBtn.addEventListener('click', () => {
    viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCal();
  });
  nextBtn && nextBtn.addEventListener('click', () => {
    viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCal();
  });

  function renderCal() {
    const vaccines = VACCINES.filter(v => v.petName === currentPet.name && v.month === viewMonth && v.year === viewYear);
    const vacDays = vaccines.reduce((acc, v) => { acc[v.day] = v; return acc; }, {});

    calTitle.textContent = `${TR_MONTHS[viewMonth]} ${viewYear}`;

    const firstDay = new Date(viewYear, viewMonth, 1);
    let startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const todayDay = (now.getFullYear() === viewYear && now.getMonth() === viewMonth) ? now.getDate() : -1;

    let html = '';
    for (let i = 0; i < startOffset; i++) html += `<div class="cal-day empty"></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const vac = vacDays[d];
      let cls = 'cal-day';
      if (d === todayDay) cls += ' today';
      if (vac) { cls += ' vaccine-day'; if (vac.important) cls += ' important'; }
      html += `<div class="${cls}">${d}${vac ? '<div class="dot"></div>' : ''}</div>`;
    }
    calGrid.innerHTML = html;

    if (vaccines.length === 0) {
      vaccineListEl.innerHTML = `<p style="color:var(--text-muted);font-size:14px;text-align:center;padding:20px 0;">Bu ayda aşı planlanmamış.</p>`;
    } else {
      vaccineListEl.innerHTML = vaccines.map(v => {
        const dateStr = `${String(v.day).padStart(2,'0')} ${TR_MONTHS[v.month]} ${v.year}`;
        return `
          <div class="vaccine-item">
            <div class="vaccine-dot ${v.important ? 'important' : 'normal'}"></div>
            <div>
              <div class="v-title">${v.title}</div>
              <div class="v-date">${dateStr} · ${currentPet.name}</div>
            </div>
            <span class="v-badge ${v.important ? 'important' : 'normal'}">${v.important ? 'Önemli' : 'Normal'}</span>
          </div>`;
      }).join('');
    }
  }

  renderCal();
}

// ──────────────────────────────────────────────
// APPOINTMENT CALENDAR
// ──────────────────────────────────────────────
const VETS = [
  { id: 'v1', name: 'Dr. Haydar', city: 'İstanbul', rating: 4.8, photo: 'https://i.pravatar.cc/150?img=12' },
  { id: 'v2', name: 'Dr. Zeynep', city: 'İstanbul', rating: 4.9, photo: 'https://i.pravatar.cc/150?img=32' },
  { id: 'v3', name: 'Dr. Berk', city: 'İstanbul', rating: 4.7, photo: 'https://i.pravatar.cc/150?img=5' },
];
const SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30','16:00','16:30'];

function initAppointmentCalendar() {
  const calGrid = document.getElementById('appt-cal-grid');
  const calTitle = document.getElementById('appt-cal-title');
  const prevBtn = document.getElementById('appt-prev');
  const nextBtn = document.getElementById('appt-next');
  const slotsSection = document.getElementById('slots-section');
  const slotsGrid = document.getElementById('slots-grid');
  const vetList = document.getElementById('vet-list');
  const bookBtn = document.getElementById('book-btn');
  if (!calGrid) return;

  let viewYear = now.getFullYear();
  let viewMonth = now.getMonth();
  let selectedDate = null;
  let selectedSlot = null;
  let selectedVet = null;

  prevBtn && prevBtn.addEventListener('click', () => {
    const prev = new Date(viewYear, viewMonth - 1, 1);
    if (prev < new Date(now.getFullYear(), now.getMonth(), 1)) return;
    viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderApptCal();
  });
  nextBtn && nextBtn.addEventListener('click', () => {
    viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderApptCal();
  });

  function renderApptCal() {
    calTitle.textContent = `${TR_MONTHS[viewMonth]} ${viewYear}`;
    const firstDay = new Date(viewYear, viewMonth, 1);
    let startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let html = '';
    for (let i = 0; i < startOffset; i++) html += `<div class="cal-day empty"></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const thisDate = new Date(viewYear, viewMonth, d);
      const isPast = thisDate < todayDate;
      const isSelected = selectedDate && selectedDate.getDate() === d && selectedDate.getMonth() === viewMonth && selectedDate.getFullYear() === viewYear;
      const isToday = thisDate.getTime() === todayDate.getTime();
      let cls = 'cal-day selectable';
      if (isPast) cls += ' past';
      if (isSelected) cls += ' selected';
      if (isToday && !isSelected) cls += ' today';
      html += `<div class="${cls}" data-d="${d}">${d}</div>`;
    }
    calGrid.innerHTML = html;

    calGrid.querySelectorAll('.cal-day.selectable:not(.past)').forEach(el => {
      el.addEventListener('click', () => {
        selectedDate = new Date(viewYear, viewMonth, parseInt(el.dataset.d));
        selectedSlot = null;
        renderApptCal();
        renderSlots();
        updateBookBtn();
        slotsSection.classList.remove('hidden');
      });
    });
  }

  function renderSlots() {
    slotsGrid.innerHTML = SLOTS.map(s => `
      <button class="slot-chip ${selectedSlot === s ? 'selected' : ''}" data-slot="${s}">${s}</button>
    `).join('');
    slotsGrid.querySelectorAll('.slot-chip').forEach(el => {
      el.addEventListener('click', () => {
        selectedSlot = el.dataset.slot;
        renderSlots();
        updateBookBtn();
      });
    });
  }

  function renderVets() {
    if (!vetList) return;
    vetList.innerHTML = VETS.map(v => `
      <div class="vet-card ${selectedVet === v.id ? 'selected' : ''}" data-vet="${v.id}">
        <img src="${v.photo}" alt="${v.name}">
        <div class="vet-info">
          <h4>${v.name}</h4>
          <p><i class="fa-solid fa-location-dot" style="font-size:11px;"></i> ${v.city}</p>
        </div>
        <div class="vet-rating"><i class="fa-solid fa-star"></i> ${v.rating}</div>
      </div>
    `).join('');
    vetList.querySelectorAll('.vet-card').forEach(el => {
      el.addEventListener('click', () => {
        selectedVet = el.dataset.vet;
        renderVets();
        updateBookBtn();
      });
    });
  }

  function updateBookBtn() {
    if (!bookBtn) return;
    const ready = selectedDate && selectedSlot;
    bookBtn.classList.toggle('active', ready);
    bookBtn.disabled = !ready;
  }

  bookBtn && bookBtn.addEventListener('click', () => {
    if (!selectedDate || !selectedSlot) return;
    const dateStr = `${selectedDate.getDate()} ${TR_MONTHS[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
    const vet = VETS.find(v => v.id === selectedVet);
    const vetStr = vet ? ` · ${vet.name}` : '';
    showSnackbar(`Randevu alındı! ${dateStr} – ${selectedSlot}${vetStr} ✓`);
    selectedDate = null; selectedSlot = null; selectedVet = null;
    renderApptCal();
    slotsSection.classList.add('hidden');
    renderVets();
    updateBookBtn();
  });

  renderApptCal();
  renderVets();
}

// ──────────────────────────────────────────────
// APP NAVBAR (hamburger + mobile drawer)
// ──────────────────────────────────────────────
function initNavbar() {
  const hamburger = document.getElementById('hamburger');
  const drawer = document.getElementById('mobile-drawer');
  const overlay = document.getElementById('drawer-overlay');
  const drawerClose = document.getElementById('drawer-close');

  function openDrawer() {
    drawer && drawer.classList.add('open');
    overlay && overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    drawer && drawer.classList.remove('open');
    overlay && overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger && hamburger.addEventListener('click', openDrawer);
  drawerClose && drawerClose.addEventListener('click', closeDrawer);
  overlay && overlay.addEventListener('click', closeDrawer);
}

// ──────────────────────────────────────────────
// MARKETING NAVBAR (scroll effect + smooth scroll)
// ──────────────────────────────────────────────
function initMarketingNavbar() {
  const navbar = document.querySelector('.mkt-navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: offset, behavior: 'smooth' });
      }
    });
  });
}

// ──────────────────────────────────────────────
// LOGIN FORM
// ──────────────────────────────────────────────
function initLoginForm() {
  const form = document.getElementById('login-form');
  if (!form) return;

  // Password toggle
  document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (!input) return;
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.innerHTML = isText
        ? '<i class="fa-solid fa-eye"></i>'
        : '<i class="fa-solid fa-eye-slash"></i>';
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailErr = document.getElementById('email-error');
    const passwordErr = document.getElementById('password-error');

    let valid = true;

    // Reset
    emailInput.classList.remove('invalid');
    passwordInput.classList.remove('invalid');
    if (emailErr) emailErr.classList.remove('show');
    if (passwordErr) passwordErr.classList.remove('show');

    // Email validation
    const emailVal = emailInput.value.trim();
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      emailInput.classList.add('invalid');
      if (emailErr) emailErr.classList.add('show');
      valid = false;
    }

    // Password validation
    const pwVal = passwordInput.value;
    if (!pwVal || pwVal.length < 6) {
      passwordInput.classList.add('invalid');
      if (passwordErr) passwordErr.classList.add('show');
      valid = false;
    }

    if (!valid) return;

    // Simulate login
    const btn = form.querySelector('.btn-login');
    btn.textContent = 'Giriş yapılıyor...';
    btn.disabled = true;

    setTimeout(() => {
      showSnackbar('Giriş başarılı! Yönlendiriliyorsunuz... ✓');
      btn.textContent = 'Giriş Yap';
      btn.disabled = false;
      setTimeout(() => { window.location.href = 'asi-takvimi.html'; }, 1200);
    }, 1000);
  });
}

// ──────────────────────────────────────────────
// INIT ON DOM READY
// ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  initCart();
  initNavbar();

  const page = document.body.dataset.page;
  if (page === 'vaccination') initVaccinationCalendar();
  if (page === 'appointment') initAppointmentCalendar();
  if (page === 'store') initProductFilter();
  if (page === 'landing') initMarketingNavbar();
  if (page === 'login') initLoginForm();
});
