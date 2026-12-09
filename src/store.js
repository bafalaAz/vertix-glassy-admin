// Reactive state & localStorage-backed configuration store

import {
  BACKDROPS,
  CURRENCIES,
  DEFAULT_CONFIG,
  DEFAULT_ORDERS,
  DEFAULT_PRODUCTS,
  DEFAULT_PROMOS,
} from './data/seed.js';

const STORAGE_KEY = 'vertix_glassy_admin_v2_state';

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function createInitialCart(products) {
  const cart = {};
  products.forEach((p) => {
    if (p.inCheckout) {
      cart[p.id] = p.defaultQty || 1;
    }
  });
  return cart;
}

const saved = loadSavedState();

const initialProducts = saved?.products?.length ? saved.products : deepClone(DEFAULT_PRODUCTS);

const urlViewParam = new URLSearchParams(window.location.search).get('view');
const VALID_VIEWS = ['overview', 'orders', 'catalog', 'config', 'checkout'];
const initialView = VALID_VIEWS.includes(urlViewParam) ? urlViewParam : 'overview';

const state = {
  activeView: initialView, // overview | orders | catalog | config | checkout
  period: '30D',
  configDrawerOpen: false,
  selectedOrderId: null,
  config: {
    ...deepClone(DEFAULT_CONFIG),
    ...(saved?.config || {}),
    methods: {
      ...DEFAULT_CONFIG.methods,
      ...(saved?.config?.methods || {}),
    },
  },
  products: initialProducts,
  promos: saved?.promos?.length ? saved.promos : deepClone(DEFAULT_PROMOS),
  orders: saved?.orders?.length ? saved.orders : deepClone(DEFAULT_ORDERS),
  cart: saved?.cart || createInitialCart(initialProducts),
  appliedPromo: null,

  // Checkout interactive state
  checkoutMethod: 'card', // card | faceId | bank
  checkoutStep: 'payment', // payment | processing | done
  cardFlipped: false,
  previousTheme: null,
  themeChangeTick: 0,
  lastQtyAnim: null, // { id, dir: 'up' | 'down', tick }
  cardForm: {
    holder: 'CODEXR',
    number: '4242 4242 4242 4242',
    expiry: '12/28',
    cvv: '842',
    showCvv: false,
    saveCard: saved?.config?.methods?.saveCardDefault ?? true,
  },
  selectedBank: 'meridian',

  // Filters
  orderSearch: '',
  orderStatusFilter: 'All',
  orderMethodFilter: 'All',
};

const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        config: state.config,
        products: state.products,
        promos: state.promos,
        orders: state.orders,
        cart: state.cart,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function applyVisualConfig(cfg = state.config) {
  const root = document.documentElement;
  root.setAttribute('data-theme', cfg.theme || 'lagoon');
  root.setAttribute('data-surface', cfg.surface || 'warm');
  root.setAttribute('data-density', cfg.density || 'comfortable');
  root.setAttribute('data-motion', cfg.reducedMotion ? 'reduced' : 'full');
  root.style.setProperty('--glass-blur', `${cfg.blurPx}px`);
  root.style.setProperty('--panel-frost', (cfg.frostLevel / 100).toFixed(2));
  root.style.setProperty('--card-frost', Math.min(0.82, cfg.frostLevel / 100 + 0.1).toFixed(2));

  const backdropObj = BACKDROPS.find((b) => b.id === cfg.backdrop) || BACKDROPS[0];
  const imgEl = document.getElementById('gp-backdrop-img');
  if (imgEl) {
    imgEl.style.backgroundImage = `url('${backdropObj.url}')`;
  }

  const orbsEl = document.getElementById('gp-ambient-orbs');
  if (orbsEl) {
    orbsEl.classList.toggle('is-hidden', !cfg.ambientOrbs);
  }
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify() {
  applyVisualConfig(state.config);
  persist();
  listeners.forEach((fn) => fn(state));
}

export function setView(view) {
  state.activeView = view;
  window.scrollTo({ top: 0, behavior: 'instant' });
  notify();
}

export function setPeriod(period) {
  state.period = period;
  notify();
}

export function updateConfig(patch) {
  if (patch.theme && patch.theme !== state.config.theme) {
    state.previousTheme = state.config.theme;
    state.themeChangeTick += 1;
  }
  state.config = {
    ...state.config,
    ...patch,
    methods: {
      ...state.config.methods,
      ...(patch.methods || {}),
    },
  };
  // Ensure active checkout method stays valid if a method is toggled off
  if (!state.config.methods[state.checkoutMethod]) {
    const fallback = ['card', 'faceId', 'bank'].find((m) => state.config.methods[m]) || 'card';
    state.checkoutMethod = fallback;
  }
  notify();
}

export function resetAllConfig() {
  state.config = deepClone(DEFAULT_CONFIG);
  notify();
  pushToast('Configuration restored to Vertix defaults');
}

export function toggleConfigDrawer(force) {
  state.configDrawerOpen = typeof force === 'boolean' ? force : !state.configDrawerOpen;
  notify();
}

export function setSelectedOrder(orderId) {
  state.selectedOrderId = orderId;
  notify();
}

export function formatMoney(amountUsd, showCode = false) {
  const cur = CURRENCIES[state.config.currency] || CURRENCIES.USD;
  const converted = Number(amountUsd || 0) * cur.rate;
  const formatted = `${cur.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
  return showCode ? `${formatted} ${cur.code}` : formatted;
}

export function getCartMetrics() {
  const items = state.products
    .filter((p) => p.inCheckout && (state.cart[p.id] || 0) > 0)
    .map((p) => ({
      ...p,
      qty: state.cart[p.id] || 0,
      lineTotal: p.price * (state.cart[p.id] || 0),
    }));

  const itemCount = items.reduce((acc, i) => acc + i.qty, 0);
  const subtotal = items.reduce((acc, i) => acc + i.lineTotal, 0);

  let promoObj = null;
  if (state.appliedPromo && state.config.methods.promo) {
    promoObj = state.promos.find(
      (pr) => pr.code.toUpperCase() === state.appliedPromo.toUpperCase() && pr.active
    );
  }
  const discount = promoObj ? subtotal * (promoObj.percent / 100) : 0;
  const taxable = Math.max(0, subtotal - discount);
  const shipping =
    subtotal === 0 || subtotal >= state.config.freeShippingThreshold
      ? 0
      : Number(state.config.standardShippingFee || 0);
  const tax = taxable * (Number(state.config.taxRate || 0) / 100);
  const total = taxable + shipping + tax;

  return { items, itemCount, subtotal, discount, promoObj, shipping, tax, total };
}

export function adjustCartQty(productId, delta) {
  const current = state.cart[productId] || 0;
  const next = Math.max(0, Math.min(20, current + delta));
  state.lastQtyAnim = {
    id: productId,
    dir: delta >= 0 ? 'up' : 'down',
    tick: Date.now(),
  };
  if (next === 0) {
    // Keep at least 1 item in cart or remove cleanly
    delete state.cart[productId];
  } else {
    state.cart[productId] = next;
  }
  notify();
}

export function toggleProductInCheckout(productId) {
  const prod = state.products.find((p) => p.id === productId);
  if (!prod) return;
  prod.inCheckout = !prod.inCheckout;
  if (prod.inCheckout && !state.cart[prod.id]) {
    state.cart[prod.id] = 1;
  }
  notify();
  pushToast(
    prod.inCheckout
      ? `${prod.name} added to Live Checkout`
      : `${prod.name} removed from Live Checkout`
  );
}

export function addProduct(productData) {
  const id = `prod-${Date.now()}`;
  const tints = [
    ['linear-gradient(135deg, rgba(245, 206, 152, 0.55), rgba(235, 185, 120, 0.35))', '#9a621c'],
    ['linear-gradient(135deg, rgba(167, 224, 184, 0.6), rgba(126, 202, 152, 0.35))', '#1f6f43'],
    ['linear-gradient(135deg, rgba(212, 222, 240, 0.6), rgba(176, 196, 232, 0.35))', '#31548c'],
    ['linear-gradient(135deg, rgba(226, 198, 242, 0.55), rgba(196, 162, 226, 0.35))', '#693c91'],
  ];
  const [tint, iconColor] = tints[state.products.length % tints.length];
  const item = {
    id,
    name: productData.name.trim(),
    variant: productData.variant.trim() || 'Signature Edition',
    category: productData.category || 'Living',
    price: Math.max(1, Number(productData.price) || 99),
    stock: Math.max(0, Number(productData.stock) || 12),
    icon: productData.icon || 'package',
    tint,
    iconColor,
    inCheckout: Boolean(productData.inCheckout),
    defaultQty: 1,
  };
  state.products.unshift(item);
  if (item.inCheckout) {
    state.cart[id] = 1;
  }
  notify();
  pushToast(`Added "${item.name}" to catalog`);
}

export function updateProductPrice(productId, newPrice) {
  const prod = state.products.find((p) => p.id === productId);
  if (!prod) return;
  const val = Number(newPrice);
  if (!Number.isNaN(val) && val > 0) {
    prod.price = val;
    notify();
  }
}

export function addPromo(code, percent, note) {
  const clean = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!clean) return false;
  if (state.promos.some((p) => p.code === clean)) {
    pushToast(`Promo ${clean} already exists`);
    return false;
  }
  state.promos.unshift({
    id: `promo-${Date.now()}`,
    code: clean,
    percent: Math.min(75, Math.max(1, Number(percent) || 10)),
    active: true,
    uses: 0,
    note: note.trim() || 'Custom campaign code',
  });
  notify();
  pushToast(`Promo code ${clean} created`);
  return true;
}

export function togglePromo(promoId) {
  const promo = state.promos.find((p) => p.id === promoId);
  if (!promo) return;
  promo.active = !promo.active;
  if (!promo.active && state.appliedPromo === promo.code) {
    state.appliedPromo = null;
  }
  notify();
}

export function deletePromo(promoId) {
  const promo = state.promos.find((p) => p.id === promoId);
  state.promos = state.promos.filter((p) => p.id !== promoId);
  if (promo && state.appliedPromo === promo.code) {
    state.appliedPromo = null;
  }
  notify();
  pushToast('Promo code removed');
}

export function applyPromoCode(rawCode) {
  const clean = String(rawCode || '').trim().toUpperCase();
  const found = state.promos.find((p) => p.code === clean && p.active);
  if (!found) {
    pushToast(`Code "${clean || 'empty'}" is invalid or inactive`);
    return null;
  }
  state.appliedPromo = found.code;
  notify();
  return found;
}

export function removeAppliedPromo() {
  state.appliedPromo = null;
  notify();
}

export function updateOrderStatus(orderId, nextStatus) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.status = nextStatus;
  notify();
  pushToast(`Order ${orderId} marked as ${nextStatus}`);
}

export function completeCheckoutOrder(methodLabel) {
  const metrics = getCartMetrics();
  if (metrics.items.length === 0) {
    pushToast('Add at least one item to checkout first');
    return null;
  }
  const num = 9049 + state.orders.length;
  const orderId = `VTX-${num}`;
  const digits = state.cardForm.number.replace(/\D/g, '');
  const last4 = methodLabel === 'Bank' ? '2210' : digits.slice(-4) || '4242';
  const summaryNames = metrics.items.slice(0, 2).map((i) => i.name).join(', ');
  const extra = metrics.items.length > 2 ? ` +${metrics.items.length - 2}` : '';

  if (metrics.promoObj) {
    metrics.promoObj.uses += 1;
  }

  const newOrder = {
    id: orderId,
    customer: state.cardForm.holder.trim() || 'CODEXR Guest',
    email: `${(state.cardForm.holder || 'guest').toLowerCase().replace(/[^a-z0-9]/g, '')}@vertix.vip`,
    itemsSummary: `${summaryNames}${extra}`,
    itemCount: metrics.itemCount,
    method: methodLabel,
    cardLast4: last4,
    promoCode: metrics.promoObj ? metrics.promoObj.code : null,
    subtotal: Number(metrics.subtotal.toFixed(2)),
    discount: Number(metrics.discount.toFixed(2)),
    tax: Number(metrics.tax.toFixed(2)),
    total: Number(metrics.total.toFixed(2)),
    status: 'Paid',
    date: 'Just now',
  };

  state.orders.unshift(newOrder);
  state.checkoutStep = 'done';
  notify();
  pushToast(`Payment captured! Order ${orderId} synced to Admin Dashboard`);
  return newOrder;
}

// Toast helper (non-blocking floating notification)
export function pushToast(message) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'gp-toast';
  el.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:var(--accent-light);flex-shrink:0;"></span><span>${escapeHtml(message)}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(16px)';
    el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
