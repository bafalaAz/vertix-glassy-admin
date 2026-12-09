// Main Application Shell — Persistent Choreographed Chrome, Smooth Sliding Rail & Dock,
// 3-Layer Spinning Iridescent Orb & Real Character-by-Character Typewriter Ticker

import { icon } from './icons.js';
import { triggerSpotlightRing } from './motion.js';
import {
  applyVisualConfig,
  escapeHtml,
  getCartMetrics,
  getState,
  pushToast,
  setSelectedOrder,
  setView,
  subscribe,
  toggleConfigDrawer,
  updateConfig,
} from './store.js';
import { bindOverviewEvents, renderOverview } from './views/overview.js';
import { bindOrdersEvents, renderOrders } from './views/orders.js';
import { bindCatalogEvents, renderCatalog } from './views/catalog.js';
import { bindConfigViewEvents, renderConfigView } from './views/config.js';
import { bindCheckoutEvents, renderCheckout } from './views/checkout.js';
import { renderConfigDrawer } from './components/configDrawer.js';
import { renderOrderModal } from './components/orderModal.js';
import { closeInstallModal, openInstallModal } from './components/installModal.js';

const RAIL_ITEMS = [
  { id: 'overview', label: 'Overview', ic: 'dashboard', sepBefore: false },
  { id: 'orders', label: 'Orders', ic: 'orders', sepBefore: false },
  { id: 'catalog', label: 'Catalog & Promos', ic: 'package', sepBefore: false },
  { id: 'config', label: 'Config Studio', ic: 'sliders', sepBefore: false },
  { id: 'checkout', label: 'Live Checkout v2', ic: 'creditCard', sepBefore: true },
];

const TICKER_MESSAGES = [
  'Protected by the Vertix buyer guarantee…',
  'Use code CODEXR20 for 20% off checkout…',
  'Card details are encrypted end-to-end…',
  'Press C anytime to tune glass & themes…',
  'Pay with Face ID in a single hold…',
];

let countdownSeconds = 12 * 60 + 11;
let lastDockMode = null;
let lastRenderedView = null;

function formatCountdown(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getRailIndicatorOffset(activeId) {
  const idx = RAIL_ITEMS.findIndex((i) => i.id === activeId);
  if (idx < 0) return 0;
  const extraSep = RAIL_ITEMS[idx].sepBefore ? 11 : 0;
  return idx * 46 + extraSep;
}

function positionDockIndicator() {
  const dock = document.getElementById('g-dock-nav');
  const ind = document.getElementById('g-tabs-ind');
  if (!dock || !ind) return;
  const activeBtn = dock.querySelector('.g-dock-item.is-active');
  if (!activeBtn) {
    ind.style.opacity = '0';
    return;
  }
  ind.style.opacity = '1';
  ind.style.width = `${activeBtn.offsetWidth}px`;
  ind.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
}

function renderDockInner(state) {
  const isCheckout = state.activeView === 'checkout';
  if (isCheckout) {
    const isDone = state.checkoutStep === 'done';
    const isProc = state.checkoutStep === 'processing';
    return `
      <span class="g-tabs-ind" id="g-tabs-ind" aria-hidden="true"></span>
      <button type="button" class="g-dock-item" style="--i:0;" data-dock-view="overview" title="Return to Admin Dashboard">
        ${icon('arrowLeft')}
        <span>Admin</span>
      </button>
      <button type="button" class="g-dock-item" style="--i:1;" data-co-dock="bag">
        <span class="g-dock-check">${icon('check')}</span>
        <span>Bag</span>
      </button>
      <button type="button" class="g-dock-item" style="--i:2;" data-co-dock="delivery">
        <span class="g-dock-check">${icon('check')}</span>
        <span>Delivery</span>
      </button>
      <button type="button" class="g-dock-item ${!isDone ? 'is-active' : ''}" style="--i:3;" data-co-dock="payment">
        ${isDone ? `<span class="g-dock-check">${icon('check')}</span>` : ''}
        <span>${isProc ? 'Securing' : 'Payment'}</span>
      </button>
      <button type="button" class="g-dock-item ${isDone ? 'is-active' : 'is-disabled'}" style="--i:4;">
        ${isDone ? `<span class="g-dock-check">${icon('check')}</span>` : ''}
        <span>Done</span>
      </button>
      <button type="button" class="g-dock-shield ${state.configDrawerOpen ? 'is-open' : ''}" id="dock-shield-btn" title="256-bit security & quick config">
        ${icon('shieldCheck')}
      </button>
    `;
  }

  return `
    <span class="g-tabs-ind" id="g-tabs-ind" aria-hidden="true"></span>
    ${RAIL_ITEMS.map((item, idx) => {
      const active = state.activeView === item.id;
      const shortLabel =
        item.id === 'catalog'
          ? 'Catalog'
          : item.id === 'config'
          ? 'Config'
          : item.id === 'checkout'
          ? 'Checkout v2'
          : item.label;
      return `
        <button type="button" class="g-dock-item ${active ? 'is-active' : ''}" style="--i:${idx};" data-dock-view="${item.id}">
          <span class="${item.id === 'checkout' ? 'g-dock-dot' : 'g-dock-check'}" style="${item.id !== 'checkout' ? 'width:15px;height:15px;background:var(--accent);' : ''}">
            ${item.id !== 'checkout' ? icon('check') : ''}
          </span>
          <span>${shortLabel}</span>
        </button>
      `;
    }).join('')}
    <button type="button" class="g-dock-shield ${state.configDrawerOpen ? 'is-open' : ''}" id="dock-shield-btn" title="Quick Glass & Security Configurator">
      ${icon('shieldCheck')}
    </button>
  `;
}

function bindDockListeners() {
  const dock = document.getElementById('g-dock-nav');
  if (!dock) return;

  dock.querySelectorAll('[data-dock-view]').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.dockView));
  });

  dock.querySelector('#dock-shield-btn')?.addEventListener('click', () => toggleConfigDrawer());

  // Checkout bottom dock spotlight highlights (exact Glassy Checkout v2 `.co-spot`!)
  dock.querySelectorAll('[data-co-dock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.coDock;
      if (target === 'delivery') {
        const el = document.getElementById('co-delivery-card');
        if (el) triggerSpotlightRing(el);
        pushToast('White-glove delivery verified for this order');
      } else if (target === 'payment') {
        const el = document.getElementById('co-payment-card');
        if (el) triggerSpotlightRing(el);
      } else if (target === 'bag') {
        const el = document.getElementById('co-summary-card');
        if (el) {
          triggerSpotlightRing(el);
        } else {
          setView('catalog');
        }
      }
    });
  });
}

function mountPersistentShell(state) {
  const app = document.getElementById('app');
  if (!app) return;

  const indY = getRailIndicatorOffset(state.activeView);

  app.innerHTML = `
    <!-- Floating Top Frosted Pill Bar (.g-topbar) -->
    <header class="g-topbar">
      <div class="g-brand" id="topbar-brand" role="button" tabindex="0" aria-label="Go to Overview">
        <div class="g-brand-badge">${icon('brandV')}</div>
        <div class="g-brand-text">
          <span class="g-brand-name" id="topbar-brand-name"></span>
          <span class="g-brand-sub" id="topbar-brand-sub"></span>
        </div>
      </div>

      <div class="g-ask" aria-live="polite">
        <span class="g-orb-wrap" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="g-typed" id="g-typed" data-rest=""></span>
        <span class="g-timer-pill" id="g-timer-pill" title="Session / Checkout reservation timer">
          ${icon('timer')}
          <span id="g-timer-val">${formatCountdown(countdownSeconds)}</span>
        </span>
      </div>

      <div class="g-topbar-actions">
        <button type="button" class="g-chrome-btn" id="btn-app-install" title="Install App (macOS, Windows, Linux, iOS, Android) & Share">
          ${icon('download')}
          <span class="g-btn-label-desktop">App</span>
        </button>
        <button type="button" class="g-chrome-btn" id="btn-surface-quick" title="Switch Warm Frosted / Smoked Dark Glass"></button>
        <button type="button" class="g-chrome-btn" id="btn-config-quick" title="Quick Configurator (C)">
          ${icon('sliders')}
          <span class="g-btn-label-desktop">Tune</span>
        </button>
        <button type="button" class="g-bag-btn" id="btn-bag-quick">
          ${icon('orders')}
          <span class="g-bag-count" id="g-bag-count">0</span>
        </button>
      </div>
    </header>

    <!-- Main Stage: Left Floating Rail + Frosted Glass Panel -->
    <div class="g-stage">
      <nav class="g-rail" id="g-rail" aria-label="Primary navigation">
        <span class="g-rail-ind" id="g-rail-ind" style="transform:translateY(${indY}px);"></span>
        ${RAIL_ITEMS.map(
          (item, idx) => `
          ${item.sepBefore ? '<span class="g-rail-sep" aria-hidden="true"></span>' : ''}
          <button
            type="button"
            class="g-rail-btn ${state.activeView === item.id ? 'is-active' : ''}"
            style="--i:${idx};"
            data-rail-view="${item.id}"
            aria-label="${item.label}"
          >
            ${icon(item.ic)}
            <span class="g-rail-tooltip">${item.label}</span>
          </button>
        `
        ).join('')}
      </nav>

      <main class="g-panel" id="g-main-panel">
        <div class="g-panel-light" aria-hidden="true"></div>
        <div class="g-panel-inner" id="g-view-mount"></div>
      </main>
    </div>

    <div class="g-dock-wrap">
      <nav class="g-dock" id="g-dock-nav" aria-label="Workspace switcher"></nav>
    </div>
  `;

  // Cursor-tracking radial spotlight on main frosted panel (exact Glassy Checkout v2 % vars)
  const panel = document.getElementById('g-main-panel');
  if (panel) {
    panel.addEventListener('pointermove', (e) => {
      if (!getState().config.spotlight) return;
      const rect = panel.getBoundingClientRect();
      const px = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
      const py = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
      panel.style.setProperty('--mx', `${px}%`);
      panel.style.setProperty('--my', `${py}%`);
    });
  }

  document.getElementById('topbar-brand')?.addEventListener('click', () => setView('overview'));
  document.getElementById('btn-app-install')?.addEventListener('click', () => openInstallModal());
  document.getElementById('btn-config-quick')?.addEventListener('click', () => toggleConfigDrawer());

  document.getElementById('btn-surface-quick')?.addEventListener('click', () => {
    const cur = getState();
    const next = cur.config.surface === 'dark' ? 'warm' : 'dark';
    updateConfig({
      surface: next,
      backdrop: next === 'dark' ? 'twilight-lounge' : 'warm-living',
    });
  });

  document.getElementById('btn-bag-quick')?.addEventListener('click', () => {
    const isCheckout = getState().activeView === 'checkout';
    setView(isCheckout ? 'orders' : 'checkout');
  });

  document.querySelectorAll('[data-rail-view]').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.railView));
  });

  // Mark shell settled after initial choreographed mount so subsequent view switches feel instant & snappy
  setTimeout(() => app.classList.add('settled'), 1250);

  // Recalculate sliding dock pill width on window resize and once webfonts finish loading
  window.addEventListener('resize', () => requestAnimationFrame(positionDockIndicator));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(positionDockIndicator));
  }
}

function updateChrome(state) {
  const isCheckout = state.activeView === 'checkout';
  const cartMetrics = getCartMetrics();

  // Topbar labels & icons
  const nameEl = document.getElementById('topbar-brand-name');
  const subEl = document.getElementById('topbar-brand-sub');
  if (nameEl) nameEl.textContent = isCheckout ? state.config.checkoutBrand : state.config.adminBrand;
  if (subEl) subEl.textContent = `${state.config.storeName} · ${state.config.surface === 'dark' ? 'Smoked Glass' : 'Frosted Glass'}`;

  const surfBtn = document.getElementById('btn-surface-quick');
  if (surfBtn) surfBtn.innerHTML = icon(state.config.surface === 'dark' ? 'sun' : 'moon');

  const bagBtn = document.getElementById('btn-bag-quick');
  const bagCount = document.getElementById('g-bag-count');
  if (bagBtn) bagBtn.title = isCheckout ? 'View Orders in Admin' : 'Open Live Checkout v2';
  if (bagCount) bagCount.textContent = String(isCheckout ? cartMetrics.itemCount : state.orders.length);

  // Panel spotlight toggle
  const panel = document.getElementById('g-main-panel');
  if (panel) panel.classList.toggle('no-spotlight', !state.config.spotlight);

  // Slide left vertical rail active white indicator smoothly!
  const railInd = document.getElementById('g-rail-ind');
  if (railInd) {
    railInd.style.transform = `translateY(${getRailIndicatorOffset(state.activeView)}px)`;
  }
  document.querySelectorAll('[data-rail-view]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.railView === state.activeView);
  });

  // Update bottom dock (only rebuild inner HTML when switching between Admin dock <-> Checkout stepper dock,
  // otherwise slide the existing `.g-tabs-ind` pill cleanly!)
  const dock = document.getElementById('g-dock-nav');
  const dockMode = isCheckout ? `checkout-${state.checkoutStep}` : 'admin';
  if (dock) {
    if (lastDockMode !== dockMode) {
      lastDockMode = dockMode;
      dock.innerHTML = renderDockInner(state);
      bindDockListeners();
    } else {
      dock.querySelectorAll('[data-dock-view]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.dockView === state.activeView);
      });
      dock.querySelector('#dock-shield-btn')?.classList.toggle('is-open', state.configDrawerOpen);
    }
    requestAnimationFrame(positionDockIndicator);
  }
}

function renderActiveView(state) {
  const mount = document.getElementById('g-view-mount');
  if (!mount) return;

  const isViewChange = lastRenderedView !== state.activeView;
  lastRenderedView = state.activeView;

  let viewHtml = '';
  if (state.activeView === 'overview') viewHtml = renderOverview(state);
  else if (state.activeView === 'orders') viewHtml = renderOrders(state);
  else if (state.activeView === 'catalog') viewHtml = renderCatalog(state);
  else if (state.activeView === 'config') viewHtml = renderConfigView(state);
  else if (state.activeView === 'checkout') viewHtml = renderCheckout(state);

  mount.innerHTML = viewHtml;

  // Avoid re-playing entrance card stagger on minor in-view interactions (like slider drag)
  if (!isViewChange && document.getElementById('app')?.classList.contains('settled')) {
    mount.querySelectorAll('.anim-card, .co-word, .rv').forEach((el) => {
      el.style.animation = 'none';
    });
  }

  if (state.activeView === 'overview') bindOverviewEvents(mount, state);
  else if (state.activeView === 'orders') bindOrdersEvents(mount, state);
  else if (state.activeView === 'catalog') bindCatalogEvents(mount, state);
  else if (state.activeView === 'config') bindConfigViewEvents(mount, state);
  else if (state.activeView === 'checkout') bindCheckoutEvents(mount, state);
}

function syncApp(state) {
  updateChrome(state);
  renderActiveView(state);
  renderConfigDrawer(state);
  renderOrderModal(state);
}

// Authentic Character-by-Character Typewriter Loop (45ms forward, pause, 15ms erase, ghosted suffix)
function startTypewriterLoop() {
  let msgIdx = 0;
  let charIdx = 0;
  let phase = 'type'; // type | hold | erase | pause

  function tick() {
    const state = getState();
    const el = document.getElementById('g-typed');
    if (!el) {
      setTimeout(tick, 200);
      return;
    }

    const full = TICKER_MESSAGES[msgIdx];

    if (!state.config.liveTicker) {
      el.textContent = full;
      el.setAttribute('data-rest', '');
      setTimeout(tick, 600);
      return;
    }

    if (phase === 'type') {
      charIdx += 1;
      el.textContent = full.slice(0, charIdx);
      el.setAttribute('data-rest', full.slice(charIdx));
      if (charIdx >= full.length) {
        phase = 'hold';
        setTimeout(tick, 2300);
      } else {
        setTimeout(tick, 44);
      }
    } else if (phase === 'hold') {
      phase = 'erase';
      setTimeout(tick, 18);
    } else if (phase === 'erase') {
      charIdx = Math.max(0, charIdx - 1);
      el.textContent = full.slice(0, charIdx);
      el.setAttribute('data-rest', full.slice(charIdx));
      if (charIdx <= 0) {
        msgIdx = (msgIdx + 1) % TICKER_MESSAGES.length;
        phase = 'pause';
        el.textContent = '';
        el.setAttribute('data-rest', TICKER_MESSAGES[msgIdx]);
        setTimeout(tick, 280);
      } else {
        setTimeout(tick, 15);
      }
    } else {
      phase = 'type';
      setTimeout(tick, 44);
    }
  }

  setTimeout(tick, 620);
}

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === 'Escape') {
    toggleConfigDrawer(false);
    setSelectedOrder(null);
    closeInstallModal();
  } else if (e.key.toLowerCase() === 'c') {
    toggleConfigDrawer();
  } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
    const item = RAIL_ITEMS[Number(e.key) - 1];
    if (item) setView(item.id);
  }
});

// Live 1-second reservation countdown timer
setInterval(() => {
  countdownSeconds = countdownSeconds > 0 ? countdownSeconds - 1 : 12 * 60 + 11;
  const el = document.getElementById('g-timer-val');
  if (el) el.textContent = formatCountdown(countdownSeconds);
}, 1000);

// Native Desktop App (Electron) integration & PWA Service Worker registration
if (window.vertixDesktop) {
  document.documentElement.classList.add('is-electron');
  if (window.vertixDesktop.platform === 'darwin') {
    document.documentElement.classList.add('is-macos');
  }
  window.vertixDesktop.onNavigate?.((view) => {
    if (view === 'tune') toggleConfigDrawer();
    else setView(view);
  });
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Boot
const initialState = getState();
applyVisualConfig(initialState.config);
mountPersistentShell(initialState);
subscribe(syncApp);
syncApp(initialState);
startTypewriterLoop();
