// ========== TOAST SYSTEM ==========
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-${type === 'success' ? 'solid fa-check-circle' : 'solid fa-exclamation-circle'}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ========== MOBILE MENU ==========
document.getElementById('hamburgerBtn').addEventListener('click', function() {
  document.getElementById('mobileMenu').classList.toggle('open');
});
document.querySelectorAll('#mobileMenu a').forEach(link => {
  link.addEventListener('click', () => document.getElementById('mobileMenu').classList.remove('open'));
});

// ========== NAVBAR SCROLL ==========
window.addEventListener('scroll', function() {
  const nav = document.getElementById('navbar');
  if (window.scrollY > 20) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
  const btn = document.getElementById('scrollTop');
  if (window.scrollY > 400) btn.style.display = 'block';
  else btn.style.display = 'none';
});
document.getElementById('scrollTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ========== REVEAL ON SCROLL ==========
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
    }
  });
}, { threshold: 0.15 });
reveals.forEach(el => observer.observe(el));

// ========== CART LOGIC ==========
let cart = [];
const cartCountEl = document.getElementById('cartCount');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartTotalWrap = document.getElementById('cartTotalWrap');
const checkoutBtn = document.getElementById('checkoutBtn');

function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = count;
  if (count === 0) {
    cartItemsEl.innerHTML = `<div class="cart-empty"><i class="fa-regular fa-face-frown"></i><p data-lang-en="Your cart is empty." data-lang-sw="Rukwama yako ni tupu.">Your cart is empty.</p></div>`;
    cartTotalWrap.style.display = 'none';
    checkoutBtn.style.display = 'none';
    document.getElementById('cartSub').textContent = currentLang === 'en' ? 'Items you’ve selected' : 'Vitu ulivyochagua';
    return;
  }
  let html = '';
  let total = 0;
  cart.forEach((item, index) => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    html += `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <span>TZS ${item.price.toLocaleString()} × ${item.qty}</span>
        </div>
        <div class="cart-item-actions">
          <button onclick="changeQty(${index}, -1)"><i class="fa-solid fa-minus"></i></button>
          <span style="font-weight:600;margin:0 6px;">${item.qty}</span>
          <button onclick="changeQty(${index}, 1)"><i class="fa-solid fa-plus"></i></button>
          <button onclick="removeItem(${index})" style="color:#ef4444;"><i class="fa-regular fa-trash-can"></i></button>
        </div>
      </div>
    `;
  });
  cartItemsEl.innerHTML = html;
  cartTotalEl.textContent = `TZS ${total.toLocaleString()}`;
  cartTotalWrap.style.display = 'flex';
  checkoutBtn.style.display = 'block';
  document.getElementById('cartSub').textContent = currentLang === 'en' ? `${count} item${count > 1 ? 's' : ''} in your cart` : `${count} kitu${count > 1 ? '' : ''} kwenye rukwama`;
}

function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  updateCartUI();
  showToast(currentLang === 'en' ? `${name} added to cart!` : `${name} imeongezwa kwenye rukwama!`, 'success');
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  updateCartUI();
}

function removeItem(index) {
  cart.splice(index, 1);
  updateCartUI();
}

// ========== CART MODAL ==========
const cartModal = document.getElementById('cartModal');
document.getElementById('openCartBtn').addEventListener('click', () => {
  cartModal.classList.add('active');
});
document.getElementById('closeCartBtn').addEventListener('click', () => {
  cartModal.classList.remove('active');
});
cartModal.addEventListener('click', (e) => {
  if (e.target === cartModal) cartModal.classList.remove('active');
});

document.getElementById('checkoutBtn').addEventListener('click', () => {
  if (cart.length === 0) return;
  showToast(currentLang === 'en' ? 'Checkout coming soon!' : 'Malipo yanakuja hivi karibuni!', 'success');
  cartModal.classList.remove('active');
});

// ========== LANGUAGE TOGGLE ==========
let currentLang = localStorage.getItem('komanya_lang') || 'en';

function toggleLanguage() {
  currentLang = currentLang === 'en' ? 'sw' : 'en';
  localStorage.setItem('komanya_lang', currentLang);
  applyLanguage(currentLang);
  document.getElementById('langLabel').textContent = currentLang.toUpperCase();
}

function applyLanguage(lang) {
  document.documentElement.lang = lang;
  const elements = document.querySelectorAll('[data-lang-en][data-lang-sw]');
  elements.forEach(el => {
    const text = el.getAttribute(`data-lang-${lang}`);
    if (text !== null) {
      // Preserve inner HTML if there are nested elements (like <span>), but we use innerText safely here.
      // For simplicity, we use innerText for direct text nodes. But careful with buttons that have icons.
      // We'll use a safer approach: check if it's a button with nested icons.
      if (el.tagName === 'BUTTON' || el.tagName === 'A') {
        // For buttons/links with icons, we want to replace the text node only.
        // A simpler way: we'll target specific text nodes via childNodes.
        // Since we don't have complex nesting, we can just set innerHTML carefully.
        // To avoid breaking icons, we'll wrap the text in a span or use a different method.
        // Quick fix: replace content, but preserve children like <i>.
        // Let's clone the children and replace text.
        const childNodes = el.childNodes;
        let hasIcon = false;
        let iconHTML = '';
        childNodes.forEach(node => {
          if (node.nodeType === 1 && node.tagName === 'I') {
            hasIcon = true;
            iconHTML = node.outerHTML;
          }
        });
        if (hasIcon) {
          el.innerHTML = iconHTML + ' ' + text;
        } else {
          el.innerText = text;
        }
      } else {
        el.innerText = text;
      }
    }
  });
  // Update placeholder texts if needed (optional)
}

// Init language
applyLanguage(currentLang);
document.getElementById('langLabel').textContent = currentLang.toUpperCase();

// Language toggle button event
document.getElementById('langToggle').addEventListener('click', toggleLanguage);

// ========== DARK MODE TOGGLE ==========
let darkMode = localStorage.getItem('komanya_dark') === 'true';

function toggleDarkMode() {
  darkMode = !darkMode;
  localStorage.setItem('komanya_dark', darkMode);
  applyDarkMode(darkMode);
}

function applyDarkMode(isDark) {
  const icon = document.getElementById('darkIcon');
  if (isDark) {
    document.body.classList.add('dark-mode');
    icon.className = 'fa-solid fa-sun';
  } else {
    document.body.classList.remove('dark-mode');
    icon.className = 'fa-regular fa-moon';
  }
}

// Init dark mode
applyDarkMode(darkMode);

document.getElementById('darkToggle').addEventListener('click', toggleDarkMode);