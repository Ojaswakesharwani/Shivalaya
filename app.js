import { BUSINESS_INFO, MENU_CATEGORIES, MENU_ITEMS, ROOMS } from './data.js';

// Strict Indian Hospitality Checkout Validators
export const NAME_REGEX = /^[A-Za-z\u0900-\u097F]+(?:\s+[A-Za-z\u0900-\u097F]+)*$/;
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export function normalizeIndianMobile(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function validateGuestName(raw) {
  const value = String(raw || '').trim();
  if (!value) return 'Please enter your full name.';
  if (value.length < 2) return 'Name must be at least 2 letters.';
  if (!NAME_REGEX.test(value)) return 'Please use letters only (no numbers or symbols).';
  return '';
}

export function validateIndianPhone(raw) {
  const normalized = normalizeIndianMobile(raw);
  if (!normalized) return 'Please enter a 10-digit Indian mobile number.';
  if (!INDIAN_MOBILE_REGEX.test(normalized)) {
    return 'Enter a valid 10-digit Indian mobile starting with 6, 7, 8, or 9.';
  }
  return '';
}

export function validateAddress(raw) {
  const value = String(raw || '').trim();
  if (!value) return 'Please enter your delivery address in Beohari.';
  if (value.length < 12) return 'Include house/shop no., street or nearby landmark (min 12 chars).';
  return '';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

// Application State
const state = {
  activeCategory: 'All',
  searchQuery: '',
  cart: [], // [{ id, qty }]
  checkoutStep: 'bag', // 'bag' | 'details' | 'otp' | 'confirmed'
  checkoutDraft: {
    name: '',
    phone: '',
    address: '',
    notes: ''
  },
  generatedOtp: '',
  otpError: '',
  lastOrder: null
};

// DOM References
const els = {
  heroImg: document.getElementById('heroParallaxImg'),
  categoryTabs: document.getElementById('menuCategoryTabs'),
  searchInput: document.getElementById('menuSearchInput'),
  menuGrid: document.getElementById('menuGrid'),
  headerBagBtn: document.getElementById('headerBagBtn'),
  headerBagCount: document.getElementById('headerBagCount'),
  mobileBagBar: document.getElementById('mobileBagBar'),
  mobileBagCount: document.getElementById('mobileBagCount'),
  mobileBagTotal: document.getElementById('mobileBagTotal'),
  cartBackdrop: document.getElementById('cartBackdrop'),
  cartDrawer: document.getElementById('cartDrawer'),
  closeCartBtn: document.getElementById('closeCartBtn'),
  cartDrawerBody: document.getElementById('cartDrawerBody'),
  cartDrawerFooter: document.getElementById('cartDrawerFooter'),
  checkInInput: document.getElementById('checkInInput'),
  checkOutInput: document.getElementById('checkOutInput'),
  guestsSelect: document.getElementById('guestsSelect'),
  staySummaryPill: document.getElementById('staySummaryPill'),
  roomsGrid: document.getElementById('roomsGrid'),
  roomModalBackdrop: document.getElementById('roomModalBackdrop'),
  roomModalContent: document.getElementById('roomModalContent'),
  toastPill: document.getElementById('toastPill')
};

let toastTimer = null;
function showToast(msg) {
  if (!els.toastPill) return;
  els.toastPill.textContent = msg;
  els.toastPill.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toastPill.classList.remove('is-visible'), 2200);
}

// 1. Subtle Hero Parallax & Scroll Reveal
function initMotion() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealTargets = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  if (els.heroImg && !prefersReduced) {
    let ticking = false;
    const updateParallax = () => {
      ticking = false;
      const offset = Math.min(window.scrollY * 0.08, 34);
      els.heroImg.style.setProperty('--parallax-y', `${-offset}px`);
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
  }
}

// 2. Menu Rendering & 3D Tilt Hover
function getCartQty(dishId) {
  return state.cart.find((c) => c.id === dishId)?.qty || 0;
}

function getCartTotals() {
  const items = state.cart
    .map((entry) => {
      const dish = MENU_ITEMS.find((m) => m.id === entry.id);
      return dish ? { ...dish, qty: entry.qty, lineTotal: dish.price * entry.qty } : null;
    })
    .filter(Boolean);

  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const freeThreshold = BUSINESS_INFO.freeDeliveryThreshold;
  const deliveryFee = subtotal === 0 || subtotal >= freeThreshold ? 0 : BUSINESS_INFO.deliveryFee;
  const grandTotal = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);

  return { items, count, subtotal, deliveryFee, grandTotal, remainingForFree };
}

function renderCategoryTabs() {
  els.categoryTabs.innerHTML = MENU_CATEGORIES.map((cat) => {
    const active = state.activeCategory === cat;
    return `<button type="button" role="tab" aria-selected="${active}" class="cat-tab ${active ? 'is-active' : ''}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
  }).join('');
}

function attachCardTilt(card) {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || reduced) return;

  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-3px)`;
  });

  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
  });
}

function renderMenu() {
  const query = state.searchQuery.trim().toLowerCase();
  const filtered = MENU_ITEMS.filter((item) => {
    const matchCat = state.activeCategory === 'All' || item.category === state.activeCategory;
    const matchSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  if (!filtered.length) {
    els.menuGrid.innerHTML = `<div class="empty-menu-box">No dishes matched "<strong>${escapeHtml(state.searchQuery)}</strong>". Try clearing the search or switching categories.</div>`;
    return;
  }

  els.menuGrid.innerHTML = filtered
    .map((dish) => {
      const qty = getCartQty(dish.id);
      const actionHtml =
        qty > 0
          ? `<div class="qty-stepper" aria-label="Quantity for ${escapeHtml(dish.name)}">
               <button type="button" data-qty-delta="-1" data-dish-id="${dish.id}" aria-label="Decrease ${escapeHtml(dish.name)}">−</button>
               <span class="tabular">${qty}</span>
               <button type="button" data-qty-delta="1" data-dish-id="${dish.id}" aria-label="Increase ${escapeHtml(dish.name)}">+</button>
             </div>`
          : `<button type="button" class="add-btn" data-add-dish="${dish.id}">Add to bag</button>`;

      return `
        <article class="dish-card">
          <div class="dish-media">
            <img src="${escapeHtml(dish.image)}" alt="${escapeHtml(dish.name)}" loading="lazy" />
            ${dish.popular ? '<span class="dish-tag">House Favourite</span>' : ''}
          </div>
          <div class="dish-body">
            <div class="dish-meta-row">
              <span class="veg-mark"><span class="veg-box" aria-hidden="true"></span>Pure Veg</span>
              <span class="dish-unit">${escapeHtml(dish.category)} · ${escapeHtml(dish.unit)}</span>
            </div>
            <h3>${escapeHtml(dish.name)}</h3>
            <p class="dish-desc">${escapeHtml(dish.description)}</p>
            <div class="dish-footer">
              <span class="dish-price tabular">${formatINR(dish.price)}</span>
              ${actionHtml}
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  els.menuGrid.querySelectorAll('.dish-card').forEach(attachCardTilt);
}

// 3. Cart & Progressive-Disclosure OTP Checkout
function updateCartIndicators() {
  const { count, grandTotal } = getCartTotals();
  els.headerBagCount.textContent = String(count);
  els.mobileBagCount.textContent = String(count);
  els.mobileBagTotal.textContent = formatINR(grandTotal);
  els.mobileBagBar.hidden = count === 0;
}

function adjustCart(dishId, delta) {
  const existing = state.cart.find((c) => c.id === dishId);
  if (existing) {
    existing.qty += delta;
    if (existing.qty <= 0) {
      state.cart = state.cart.filter((c) => c.id !== dishId);
    }
  } else if (delta > 0) {
    state.cart.push({ id: dishId, qty: delta });
  }

  if (state.cart.length === 0 && state.checkoutStep !== 'confirmed') {
    state.checkoutStep = 'bag';
  } else if (state.checkoutStep === 'confirmed' && delta > 0) {
    state.checkoutStep = 'bag';
  }

  updateCartIndicators();
  renderMenu();
  if (els.cartDrawer.classList.contains('is-open')) {
    renderCartDrawer();
  } else if (delta > 0) {
    const dish = MENU_ITEMS.find((m) => m.id === dishId);
    if (dish) showToast(`Added ${dish.name} to bag`);
  }
}

function openCart() {
  els.cartBackdrop.classList.add('is-open');
  els.cartDrawer.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  renderCartDrawer();
}

function closeCart() {
  els.cartBackdrop.classList.remove('is-open');
  els.cartDrawer.classList.remove('is-open');
  document.body.style.overflow = '';
}

function generateFourDigitOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function renderCartDrawer() {
  const totals = getCartTotals();

  // Confirmed Receipt State
  if (state.checkoutStep === 'confirmed' && state.lastOrder) {
    const o = state.lastOrder;
    els.cartDrawerBody.innerHTML = `
      <div class="receipt-card">
        <div class="receipt-head">
          <span class="receipt-badge">OTP Verified · Order Received</span>
          <h4 style="font-size:1.35rem; color:var(--maroon-deep);">${escapeHtml(BUSINESS_INFO.name)}</h4>
          <p class="receipt-biz-meta">
            ${escapeHtml(BUSINESS_INFO.address)}<br />
            Phone: ${escapeHtml(BUSINESS_INFO.phoneDisplay)} · Ref: <strong>${escapeHtml(o.orderRef)}</strong><br />
            ${escapeHtml(o.timestamp)}
          </p>
        </div>

        <div class="receipt-rows">
          <div class="receipt-row"><span>Guest</span><strong>${escapeHtml(o.name)}</strong></div>
          <div class="receipt-row"><span>Mobile</span><strong class="tabular">+91 ${escapeHtml(o.phone)}</strong></div>
          <div class="receipt-row"><span>Deliver to</span><span style="text-align:right; max-width:60%;">${escapeHtml(o.address)}</span></div>
        </div>

        <div class="receipt-rows" style="border-top:1px dashed var(--border-warm); padding-top:10px;">
          ${o.items
            .map(
              (item) => `
              <div class="receipt-row">
                <span>${escapeHtml(item.name)} × ${item.qty}</span>
                <span class="tabular">${formatINR(item.lineTotal)}</span>
              </div>`
            )
            .join('')}
          <div class="receipt-row" style="margin-top:6px;">
            <span>Delivery (${o.deliveryFee === 0 ? 'Free ₹499+' : 'Beohari Local'})</span>
            <span class="tabular">${o.deliveryFee === 0 ? 'FREE' : formatINR(o.deliveryFee)}</span>
          </div>
          <div class="receipt-row" style="margin-top:8px; padding-top:8px; border-top:1px solid var(--border-warm); font-weight:700; color:var(--maroon-deep); font-size:1rem;">
            <span>Payable (Cash on Delivery)</span>
            <span class="tabular">${formatINR(o.grandTotal)}</span>
          </div>
        </div>

        <div class="receipt-thanks">
          <strong>Dhanyavaad — Thank you for your business.</strong><br />
          Your food is being prepared fresh. Need changes? Call <a href="${BUSINESS_INFO.phoneHref}" style="text-decoration:underline; font-weight:600;">${escapeHtml(BUSINESS_INFO.phoneDisplay)}</a>.
        </div>
      </div>
    `;
    els.cartDrawerFooter.innerHTML = `
      <button type="button" class="btn-primary" style="width:100%;" id="doneOrderBtn">Back to Menu</button>
    `;
    document.getElementById('doneOrderBtn').addEventListener('click', () => {
      state.checkoutStep = 'bag';
      state.lastOrder = null;
      closeCart();
    });
    return;
  }

  // Empty Bag State (Progressive Disclosure: no checkout form shown!)
  if (!totals.items.length) {
    els.cartDrawerBody.innerHTML = `
      <div class="cart-empty">
        <h4>Your bag is waiting</h4>
        <p>Select starters, paneer mains, rotis, or a complete thali from the menu to begin your order.</p>
      </div>
    `;
    els.cartDrawerFooter.innerHTML = `
      <a href="#menu" class="btn-primary" style="width:100%;" id="browseMenuFromEmpty">Browse Kitchen Menu</a>
    `;
    document.getElementById('browseMenuFromEmpty').addEventListener('click', closeCart);
    return;
  }

  const meterPct = Math.min(100, Math.round((totals.subtotal / BUSINESS_INFO.freeDeliveryThreshold) * 100));
  const meterHtml =
    totals.remainingForFree === 0
      ? `<div class="delivery-meter is-unlocked"><strong>Free Beohari home delivery unlocked</strong> (order ₹${BUSINESS_INFO.freeDeliveryThreshold}+).</div>`
      : `<div class="delivery-meter">
           Add <strong class="tabular">${formatINR(totals.remainingForFree)}</strong> more for <strong>free delivery</strong> (orders ₹${BUSINESS_INFO.freeDeliveryThreshold}+).
           <div class="meter-track"><div class="meter-fill" style="width:${meterPct}%"></div></div>
         </div>`;

  const itemsHtml = totals.items
    .map(
      (item) => `
      <div class="cart-item-row">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
        <div class="cart-item-info">
          <strong>${escapeHtml(item.name)}</strong>
          <span class="tabular">${formatINR(item.price)} each</span>
        </div>
        <div class="cart-item-actions">
          <div class="qty-stepper">
            <button type="button" data-cart-delta="-1" data-dish-id="${item.id}" aria-label="Decrease ${escapeHtml(item.name)}">−</button>
            <span class="tabular">${item.qty}</span>
            <button type="button" data-cart-delta="1" data-dish-id="${item.id}" aria-label="Increase ${escapeHtml(item.name)}">+</button>
          </div>
          <span class="tabular" style="font-size:0.84rem; font-weight:600; color:var(--maroon);">${formatINR(item.lineTotal)}</span>
        </div>
      </div>`
    )
    .join('');

  const totalsHtml = `
    <div class="cart-totals">
      <div class="cart-total-line"><span>Items Subtotal</span><span class="tabular">${formatINR(totals.subtotal)}</span></div>
      <div class="cart-total-line"><span>Home Delivery (Beohari)</span><span class="tabular">${totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}</span></div>
      <div class="cart-total-line is-grand"><span>Total Payable</span><span class="tabular">${formatINR(totals.grandTotal)}</span></div>
    </div>
  `;

  let stepHtml = '';
  if (state.checkoutStep === 'details') {
    stepHtml = `
      <form class="checkout-panel" id="checkoutDetailsForm" novalidate>
        <h4>Delivery Details</h4>
        <p class="checkout-sub">We verify your number with a quick 4-digit code before sending your order to the kitchen.</p>

        <div class="field-group">
          <label for="custName">Full Name *</label>
          <input id="custName" name="name" type="text" class="field-input" autocomplete="name" placeholder="e.g. Rajesh Tiwari" value="${escapeHtml(state.checkoutDraft.name)}" required />
          <p class="field-error" id="errName"></p>
        </div>

        <div class="field-group">
          <label for="custPhone">10-Digit Mobile Number *</label>
          <input id="custPhone" name="phone" type="tel" inputmode="numeric" class="field-input" autocomplete="tel" placeholder="e.g. 9876543210" value="${escapeHtml(state.checkoutDraft.phone)}" required />
          <p class="field-error" id="errPhone"></p>
        </div>

        <div class="field-group">
          <label for="custAddress">Beohari Delivery Address *</label>
          <textarea id="custAddress" name="address" rows="2" class="field-input" placeholder="House/Shop no., Ward/Mohalla, near Civil Hospital..." required>${escapeHtml(state.checkoutDraft.address)}</textarea>
          <p class="field-error" id="errAddress"></p>
        </div>

        <div class="field-group" style="margin-bottom:0;">
          <label for="custNotes">Kitchen Note (optional)</label>
          <input id="custNotes" name="notes" type="text" class="field-input" placeholder="Less spicy, extra chutney..." value="${escapeHtml(state.checkoutDraft.notes)}" />
        </div>
      </form>
    `;
  } else if (state.checkoutStep === 'otp') {
    const maskedPhone = normalizeIndianMobile(state.checkoutDraft.phone);
    stepHtml = `
      <form class="checkout-panel" id="otpVerifyForm" novalidate>
        <h4>Confirm via Mobile OTP</h4>
        <p class="checkout-sub">Enter the 4-digit code sent to <strong>+91 ${escapeHtml(maskedPhone)}</strong>.</p>
        <div class="otp-banner" role="status">
          <strong>Demo SMS Preview:</strong> Your Shivalaya verification code is <strong class="tabular" style="font-size:1rem;">${escapeHtml(state.generatedOtp)}</strong>
        </div>
        <div class="otp-digits" aria-label="4-digit verification code">
          <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" data-otp-idx="0" aria-label="Digit 1" />
          <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" data-otp-idx="1" aria-label="Digit 2" />
          <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" data-otp-idx="2" aria-label="Digit 3" />
          <input type="text" inputmode="numeric" maxlength="1" class="otp-digit" data-otp-idx="3" aria-label="Digit 4" />
        </div>
        <p class="field-error" id="errOtp">${escapeHtml(state.otpError)}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-size:0.82rem;">
          <button type="button" class="btn-quiet" id="editDetailsBtn" style="font-size:0.82rem;">← Edit details</button>
          <button type="button" class="btn-quiet" id="resendOtpBtn" style="font-size:0.82rem;">Resend code</button>
        </div>
      </form>
    `;
  }

  els.cartDrawerBody.innerHTML = meterHtml + itemsHtml + totalsHtml + stepHtml;

  // Footer Primary Action (Single CTA per screen)
  if (state.checkoutStep === 'bag') {
    els.cartDrawerFooter.innerHTML = `
      <button type="button" class="btn-primary" style="width:100%;" id="startCheckoutBtn">
        Proceed to Checkout · ${formatINR(totals.grandTotal)}
      </button>
    `;
    document.getElementById('startCheckoutBtn').addEventListener('click', () => {
      state.checkoutStep = 'details';
      renderCartDrawer();
      document.getElementById('custName')?.focus();
    });
  } else if (state.checkoutStep === 'details') {
    els.cartDrawerFooter.innerHTML = `
      <button type="submit" form="checkoutDetailsForm" class="btn-brass" style="width:100%;">
        Send Verification OTP
      </button>
    `;
    wireCheckoutValidation();
  } else if (state.checkoutStep === 'otp') {
    els.cartDrawerFooter.innerHTML = `
      <button type="submit" form="otpVerifyForm" class="btn-primary" style="width:100%;">
        Verify &amp; Confirm Order · ${formatINR(totals.grandTotal)}
      </button>
    `;
    wireOtpForm(totals);
  }
}

function wireCheckoutValidation() {
  const form = document.getElementById('checkoutDetailsForm');
  if (!form) return;

  const fields = {
    name: { input: document.getElementById('custName'), err: document.getElementById('errName'), fn: validateGuestName },
    phone: { input: document.getElementById('custPhone'), err: document.getElementById('errPhone'), fn: validateIndianPhone },
    address: { input: document.getElementById('custAddress'), err: document.getElementById('errAddress'), fn: validateAddress }
  };

  Object.entries(fields).forEach(([key, cfg]) => {
    cfg.input.addEventListener('input', () => {
      state.checkoutDraft[key] = cfg.input.value;
      if (cfg.input.classList.contains('is-invalid')) {
        const msg = cfg.fn(cfg.input.value);
        cfg.err.textContent = msg;
        cfg.input.classList.toggle('is-invalid', Boolean(msg));
      }
    });
  });

  document.getElementById('custNotes').addEventListener('input', (e) => {
    state.checkoutDraft.notes = e.target.value;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    Object.entries(fields).forEach(([key, cfg]) => {
      state.checkoutDraft[key] = cfg.input.value;
      const msg = cfg.fn(cfg.input.value);
      cfg.err.textContent = msg;
      cfg.input.classList.toggle('is-invalid', Boolean(msg));
      if (msg && !firstInvalid) firstInvalid = cfg.input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    state.generatedOtp = generateFourDigitOtp();
    state.otpError = '';
    state.checkoutStep = 'otp';
    renderCartDrawer();
  });
}

function wireOtpForm(totals) {
  const form = document.getElementById('otpVerifyForm');
  const inputs = [...form.querySelectorAll('.otp-digit')];
  inputs[0]?.focus();

  inputs.forEach((input, idx) => {
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(-1);
      if (input.value && idx < inputs.length - 1) {
        inputs[idx + 1].focus();
      }
      state.otpError = '';
      document.getElementById('errOtp').textContent = '';
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && idx > 0) {
        inputs[idx - 1].focus();
      }
    });
  });

  document.getElementById('editDetailsBtn').addEventListener('click', () => {
    state.checkoutStep = 'details';
    renderCartDrawer();
  });

  document.getElementById('resendOtpBtn').addEventListener('click', () => {
    state.generatedOtp = generateFourDigitOtp();
    state.otpError = '';
    renderCartDrawer();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = inputs.map((el) => el.value).join('');
    if (entered.length < 4) {
      state.otpError = 'Please enter all 4 digits of the verification code.';
      document.getElementById('errOtp').textContent = state.otpError;
      return;
    }
    if (entered !== state.generatedOtp) {
      state.otpError = `Incorrect code. Expected ${state.generatedOtp} (see demo SMS box above).`;
      document.getElementById('errOtp').textContent = state.otpError;
      return;
    }

    state.lastOrder = {
      orderRef: `SHV-${String(Math.floor(10000 + Math.random() * 90000))}`,
      timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      name: state.checkoutDraft.name.trim(),
      phone: normalizeIndianMobile(state.checkoutDraft.phone),
      address: state.checkoutDraft.address.trim(),
      items: totals.items,
      deliveryFee: totals.deliveryFee,
      grandTotal: totals.grandTotal
    };
    state.cart = [];
    state.checkoutStep = 'confirmed';
    updateCartIndicators();
    renderMenu();
    renderCartDrawer();
  });
}

// Event Listeners
els.categoryTabs.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-category]');
  if (!btn) return;
  state.activeCategory = btn.dataset.category;
  renderCategoryTabs();
  renderMenu();
});

els.searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderMenu();
});

els.menuGrid.addEventListener('click', (e) => {
  const addBtn = e.target.closest('[data-add-dish]');
  if (addBtn) {
    adjustCart(Number(addBtn.dataset.addDish), 1);
    return;
  }
  const qtyBtn = e.target.closest('[data-qty-delta]');
  if (qtyBtn) {
    adjustCart(Number(qtyBtn.dataset.dishId), Number(qtyBtn.dataset.qtyDelta));
  }
});

els.cartDrawerBody.addEventListener('click', (e) => {
  const qtyBtn = e.target.closest('[data-cart-delta]');
  if (qtyBtn) {
    adjustCart(Number(qtyBtn.dataset.dishId), Number(qtyBtn.dataset.cartDelta));
  }
});

els.headerBagBtn.addEventListener('click', openCart);
els.mobileBagBar.addEventListener('click', openCart);
els.closeCartBtn.addEventListener('click', closeCart);
els.cartBackdrop.addEventListener('click', closeCart);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && els.cartDrawer.classList.contains('is-open')) {
    closeCart();
  }
  if (e.key === 'Escape' && els.roomModalBackdrop.classList.contains('is-open')) {
    closeRoomModal();
  }
});

// 4. Hotel Room Availability & Booking Request Modal
function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(isoStr, days) {
  const d = new Date(`${isoStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

function getStayDetails() {
  const checkIn = els.checkInInput.value;
  const checkOut = els.checkOutInput.value;
  const guests = Number(els.guestsSelect.value || 2);
  const diff = Math.round((new Date(`${checkOut}T00:00:00`) - new Date(`${checkIn}T00:00:00`)) / 86400000);
  const nights = Math.max(1, Number.isFinite(diff) ? diff : 1);
  return { checkIn, checkOut, guests, nights };
}

function initStayDates() {
  const today = new Date();
  const todayIso = toIsoDate(today);
  const tomorrowIso = addDays(todayIso, 1);

  els.checkInInput.min = todayIso;
  els.checkInInput.value = todayIso;
  els.checkOutInput.min = tomorrowIso;
  els.checkOutInput.value = tomorrowIso;

  const syncDates = () => {
    const minOut = addDays(els.checkInInput.value || todayIso, 1);
    els.checkOutInput.min = minOut;
    if (!els.checkOutInput.value || els.checkOutInput.value <= els.checkInInput.value) {
      els.checkOutInput.value = minOut;
    }
    renderRooms();
  };

  els.checkInInput.addEventListener('change', syncDates);
  els.checkOutInput.addEventListener('change', syncDates);
  els.guestsSelect.addEventListener('change', renderRooms);
}

function renderRooms() {
  const stay = getStayDetails();
  els.staySummaryPill.innerHTML = `
    <strong class="tabular">${stay.nights} ${stay.nights === 1 ? 'Night' : 'Nights'} · ${stay.guests} ${stay.guests === 1 ? 'Guest' : 'Guests'}</strong>
    <span>Pay at hotel counter · 24×7 Check-in</span>
  `;

  const eligible = ROOMS.filter((r) => r.maxGuests >= stay.guests);
  els.roomsGrid.innerHTML = eligible
    .map((room) => {
      const estTotal = room.price * stay.nights;
      return `
        <article class="room-card">
          <div class="room-media">
            <img src="${escapeHtml(room.image)}" alt="${escapeHtml(room.name)} at Shivalaya Hotel Beohari" loading="lazy" />
            <span class="room-avail">Available · ${room.availableCount} rooms</span>
          </div>
          <div class="room-body">
            <div class="room-head">
              <div>
                <span class="room-cat">${escapeHtml(room.category)} · ${escapeHtml(room.size)}</span>
                <h3>${escapeHtml(room.name)}</h3>
              </div>
              <div class="room-rate">
                <strong class="tabular">${formatINR(room.price)}</strong>
                <span>per night</span>
              </div>
            </div>
            <p class="room-desc">${escapeHtml(room.description)}</p>
            <div class="amenity-list">
              <span class="amenity-chip">Up to ${room.maxGuests} Guests</span>
              ${room.amenities.map((a) => `<span class="amenity-chip">${escapeHtml(a)}</span>`).join('')}
            </div>
            <div class="room-footer">
              <div class="room-stay-est">
                <span>${stay.nights} ${stay.nights === 1 ? 'night' : 'nights'} estimate</span>
                <strong class="tabular">${formatINR(estTotal)}</strong>
              </div>
              <button type="button" class="btn-primary" data-book-room="${escapeHtml(room.id)}" style="padding:10px 18px; font-size:0.86rem;">
                Request Booking
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function openRoomModal(roomId) {
  const room = ROOMS.find((r) => r.id === roomId);
  if (!room) return;
  const stay = getStayDetails();
  const total = room.price * stay.nights;

  els.roomModalContent.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:14px;">
      <div>
        <span class="eyebrow">Room Reservation Request</span>
        <h3 id="roomModalTitle" style="font-size:1.5rem; color:var(--maroon-deep); margin-top:6px;">${escapeHtml(room.name)}</h3>
      </div>
      <button type="button" class="icon-close-btn" id="closeRoomModalBtn" aria-label="Close room booking">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <div class="cart-totals" style="margin-top:0; margin-bottom:16px;">
      <div class="cart-total-line"><span>Check-In → Check-Out</span><strong class="tabular">${escapeHtml(stay.checkIn)} → ${escapeHtml(stay.checkOut)}</strong></div>
      <div class="cart-total-line"><span>Duration &amp; Guests</span><span>${stay.nights} ${stay.nights === 1 ? 'Night' : 'Nights'} · ${stay.guests} ${stay.guests === 1 ? 'Guest' : 'Guests'}</span></div>
      <div class="cart-total-line is-grand"><span>Estimated Total (Pay at Hotel)</span><span class="tabular">${formatINR(total)}</span></div>
    </div>

    <form id="roomBookingForm" novalidate>
      <div class="field-group">
        <label for="roomGuestName">Guest Full Name *</label>
        <input id="roomGuestName" type="text" class="field-input" placeholder="e.g. Ananya Shukla" required />
        <p class="field-error" id="errRoomName"></p>
      </div>
      <div class="field-group">
        <label for="roomGuestPhone">10-Digit Indian Mobile *</label>
        <input id="roomGuestPhone" type="tel" inputmode="numeric" class="field-input" placeholder="e.g. 9876543210" required />
        <p class="field-error" id="errRoomPhone"></p>
      </div>
      <button type="submit" class="btn-primary" style="width:100%;">Confirm Room Request</button>
    </form>
  `;

  els.roomModalBackdrop.classList.add('is-open');
  document.body.style.overflow = 'hidden';

  document.getElementById('closeRoomModalBtn').addEventListener('click', closeRoomModal);
  document.getElementById('roomGuestName').focus();

  const form = document.getElementById('roomBookingForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('roomGuestName');
    const phoneEl = document.getElementById('roomGuestPhone');
    const errName = validateGuestName(nameEl.value);
    const errPhone = validateIndianPhone(phoneEl.value);

    document.getElementById('errRoomName').textContent = errName;
    document.getElementById('errRoomPhone').textContent = errPhone;
    nameEl.classList.toggle('is-invalid', Boolean(errName));
    phoneEl.classList.toggle('is-invalid', Boolean(errPhone));

    if (errName || errPhone) {
      (errName ? nameEl : phoneEl).focus();
      return;
    }

    const ref = `SHV-RM-${Math.floor(10000 + Math.random() * 90000)}`;
    const cleanPhone = normalizeIndianMobile(phoneEl.value);
    els.roomModalContent.innerHTML = `
      <div class="receipt-card" style="border:none; padding:4px;">
        <div class="receipt-head">
          <span class="receipt-badge">Booking Request Logged</span>
          <h4 style="font-size:1.38rem; color:var(--maroon-deep);">${escapeHtml(BUSINESS_INFO.name)}</h4>
          <p class="receipt-biz-meta">
            ${escapeHtml(BUSINESS_INFO.address)}<br />
            Front Desk: ${escapeHtml(BUSINESS_INFO.phoneDisplay)} · Ref: <strong>${ref}</strong>
          </p>
        </div>
        <div class="receipt-rows">
          <div class="receipt-row"><span>Room</span><strong>${escapeHtml(room.name)}</strong></div>
          <div class="receipt-row"><span>Guest</span><strong>${escapeHtml(nameEl.value.trim())} (+91 ${escapeHtml(cleanPhone)})</strong></div>
          <div class="receipt-row"><span>Dates</span><span class="tabular">${escapeHtml(stay.checkIn)} to ${escapeHtml(stay.checkOut)} (${stay.nights} nights)</span></div>
          <div class="receipt-row"><span>Payment</span><strong>Pay at Hotel Counter</strong></div>
          <div class="receipt-row" style="font-weight:700; color:var(--maroon-deep); margin-top:6px;"><span>Stay Estimate</span><span class="tabular">${formatINR(total)}</span></div>
        </div>
        <div class="receipt-thanks">
          <strong>Dhanyavaad — Thank you for choosing Shivalaya.</strong><br />
          Our 24×7 front desk will confirm arrival details on +91 ${escapeHtml(cleanPhone)}.
        </div>
        <button type="button" class="btn-primary" style="width:100%; margin-top:16px;" id="doneRoomBtn">Done</button>
      </div>
    `;
    document.getElementById('doneRoomBtn').addEventListener('click', closeRoomModal);
  });
}

function closeRoomModal() {
  els.roomModalBackdrop.classList.remove('is-open');
  document.body.style.overflow = '';
}

els.roomsGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-book-room]');
  if (btn) openRoomModal(btn.dataset.bookRoom);
});

els.roomModalBackdrop.addEventListener('click', (e) => {
  if (e.target === els.roomModalBackdrop) closeRoomModal();
});

// Boot
initMotion();
renderCategoryTabs();
renderMenu();
updateCartIndicators();
initStayDates();
renderRooms();
