// Configuration Studio — Adjust Glass Aesthetics, Commerce Rules, Payment Rails & Export JSON

import { icon } from '../icons.js';
import { BACKDROPS, CURRENCIES } from '../data/seed.js';
import { splitWords } from '../motion.js';
import {
  escapeHtml,
  pushToast,
  resetAllConfig,
  setView,
  updateConfig,
} from '../store.js';

export function renderConfigView(state) {
  const cfg = state.config;

  return `
    <header class="g-panel-header">
      <div class="g-panel-title-wrap">
        <h1>${splitWords('Configuration studio')}</h1>
        <p class="g-panel-subtitle rv" style="--i:1;">
          <span>Every adjustment updates both the Admin Dashboard and Live Checkout v2 immediately</span>
        </p>
      </div>
      <div class="g-header-pills">
        <button type="button" class="g-pill" id="btn-copy-json">
          ${icon('copy')}
          <span>Copy JSON</span>
        </button>
        <button type="button" class="g-pill" id="btn-download-json">
          ${icon('download')}
          <span>Export Config</span>
        </button>
        <button type="button" class="g-pill" id="btn-reset-config">
          ${icon('refresh')}
          <span>Reset Defaults</span>
        </button>
        <button type="button" class="g-pill g-pill-dark" data-cfg-go="checkout">
          <span>Preview Checkout v2</span>
          ${icon('arrowUpRight')}
        </button>
      </div>
    </header>

    <section class="config-grid">
      <!-- Card 1: Glassmorphism & Atmosphere -->
      <article class="g-card anim-card" style="--d:60ms;display:flex;flex-direction:column;gap:16px;">
        <div class="g-card-header" style="margin-bottom:0;">
          <div>
            <h2 class="g-card-title">Glassmorphism & atmosphere</h2>
            <p class="g-card-sub">Tune surface frost, backdrop photography, accent hue, and optical depth</p>
          </div>
          <span class="g-badge g-badge-accent">Live CSS</span>
        </div>

        <div class="g-field">
          <span class="g-label">Signature accent theme (5 Vertix presets)</span>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;" class="g-subcard">
            <div class="g-swatches">
              ${['lagoon', 'ember', 'ocean', 'violet', 'onyx']
                .map(
                  (t) => `<button type="button" class="g-swatch ${cfg.theme === t ? 'is-active' : ''}" data-swatch="${t}" data-cfg-theme="${t}" aria-label="${t}"></button>`
                )
                .join('')}
            </div>
            <span style="font-size:12.5px;font-weight:700;text-transform:capitalize;">${escapeHtml(cfg.theme)}</span>
          </div>
        </div>

        <div class="g-field">
          <span class="g-label">Interior architectural backdrop</span>
          <div class="backdrop-grid">
            ${BACKDROPS.map(
              (b) => `
              <button
                type="button"
                class="backdrop-card ${cfg.backdrop === b.id ? 'is-active' : ''}"
                style="background-image:url('${b.url}');"
                data-cfg-backdrop="${b.id}"
                data-rec-surface="${b.recommendedSurface}"
              >
                <span>${escapeHtml(b.name)}</span>
              </button>
            `
            ).join('')}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="g-subcard" style="display:flex;flex-direction:column;gap:8px;">
            <span class="g-label">Glass tone</span>
            <div class="g-segmented" style="width:100%;">
              <button type="button" class="g-seg-btn ${cfg.surface === 'warm' ? 'is-active' : ''}" style="flex:1;" data-cfg-surface="warm">Warm Frosted</button>
              <button type="button" class="g-seg-btn ${cfg.surface === 'dark' ? 'is-active' : ''}" style="flex:1;" data-cfg-surface="dark">Smoked Dark</button>
            </div>
          </div>

          <div class="g-subcard" style="display:flex;flex-direction:column;gap:8px;">
            <span class="g-label">Layout density</span>
            <div class="g-segmented" style="width:100%;">
              <button type="button" class="g-seg-btn ${cfg.density === 'comfortable' ? 'is-active' : ''}" style="flex:1;" data-cfg-density="comfortable">Airy</button>
              <button type="button" class="g-seg-btn ${cfg.density === 'compact' ? 'is-active' : ''}" style="flex:1;" data-cfg-density="compact">Compact</button>
            </div>
          </div>
        </div>

        <div class="g-subcard" style="display:flex;flex-direction:column;gap:14px;">
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;margin-bottom:6px;">
              <span>Backdrop blur intensity</span>
              <span style="font-family:var(--font-mono);">${cfg.blurPx}px</span>
            </div>
            <input type="range" class="g-range" id="cfg-blur" min="10" max="44" step="2" value="${cfg.blurPx}" />
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;margin-bottom:6px;">
              <span>Panel frost opacity</span>
              <span style="font-family:var(--font-mono);">${cfg.frostLevel}%</span>
            </div>
            <input type="range" class="g-range" id="cfg-frost" min="18" max="58" step="2" value="${cfg.frostLevel}" />
          </div>
        </div>

        <div class="g-list">
          ${renderToggleRow('Cursor-tracking radial spotlight', 'Dynamic white sheen following your pointer over the frosted glass', 'spotlight', cfg.spotlight)}
          ${renderToggleRow('Ambient floating depth orbs', 'Subtle animated color bokeh behind the frosted panel', 'ambientOrbs', cfg.ambientOrbs)}
          ${renderToggleRow('Rotating topbar status ticker', 'Animated iridescent orb typing live telemetry & checkout tips', 'liveTicker', cfg.liveTicker)}
          ${renderToggleRow('Reduced motion mode', 'Disable spring choreography and ambient animations', 'reducedMotion', Boolean(cfg.reducedMotion))}
        </div>
      </article>

      <!-- Card 2: Storefront, Pricing & Payment Rails -->
      <article class="g-card anim-card" style="--d:140ms;display:flex;flex-direction:column;gap:16px;">
        <div class="g-card-header" style="margin-bottom:0;">
          <div>
            <h2 class="g-card-title">Storefront & payment rules</h2>
            <p class="g-card-sub">Adjust branding, tax/shipping calculation, and active payment channels</p>
          </div>
          <span class="g-badge g-badge-ok">Persisted</span>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="g-field">
            <label class="g-label" for="cfg-store-name">Store / Brand name</label>
            <input id="cfg-store-name" class="g-input" value="${escapeHtml(cfg.storeName)}" />
          </div>
          <div class="g-field">
            <label class="g-label" for="cfg-currency">Display currency</label>
            <select id="cfg-currency" class="g-select">
              ${Object.values(CURRENCIES)
                .map(
                  (c) => `<option value="${c.code}" ${cfg.currency === c.code ? 'selected' : ''}>${c.code} (${c.symbol})</option>`
                )
                .join('')}
            </select>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="g-field">
            <label class="g-label" for="cfg-headline">Checkout headline</label>
            <input id="cfg-headline" class="g-input" value="${escapeHtml(cfg.checkoutHeadline)}" />
          </div>
          <div class="g-field">
            <label class="g-label" for="cfg-delivery">Delivery estimate</label>
            <input id="cfg-delivery" class="g-input" value="${escapeHtml(cfg.deliveryEstimate)}" />
          </div>
        </div>

        <div class="g-subcard" style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;margin-bottom:6px;">
              <span>Sales tax rate</span>
              <span style="font-family:var(--font-mono);">${cfg.taxRate}%</span>
            </div>
            <input type="range" class="g-range" id="cfg-tax" min="0" max="20" step="0.5" value="${cfg.taxRate}" />
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;margin-bottom:6px;">
              <span>Free shipping min</span>
              <span style="font-family:var(--font-mono);">$${cfg.freeShippingThreshold}</span>
            </div>
            <input type="range" class="g-range" id="cfg-ship-min" min="0" max="1500" step="50" value="${cfg.freeShippingThreshold}" />
          </div>
        </div>

        <div class="g-list">
          ${renderMethodToggle('Credit / Debit Card rail', '3D flippable card preview + live validation & autofill', 'card', cfg.methods.card)}
          ${renderMethodToggle('Face ID Biometric Wallet', 'One-tap saved card scan ring in Checkout v2', 'faceId', cfg.methods.faceId)}
          ${renderMethodToggle('Instant Bank Transfer', 'Direct Meridian / Northwind / Harbor checking settlement', 'bank', cfg.methods.bank)}
          ${renderMethodToggle('Promo Code Engine', 'Allow customers to apply discount codes & chips', 'promo', cfg.methods.promo)}
          ${renderMethodToggle('3-D Secure Floating Pill', 'Display floating security verification badge over card', 'threeDSecureBadge', cfg.methods.threeDSecureBadge)}
        </div>
      </article>
    </section>
  `;
}

function renderToggleRow(title, sub, key, isOn) {
  return `
    <div class="g-subcard" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
      <div>
        <div style="font-weight:700;font-size:13px;">${title}</div>
        <div style="font-size:11.5px;color:var(--ink-muted);">${sub}</div>
      </div>
      <button type="button" class="g-switch ${isOn ? 'is-on' : ''}" data-cfg-toggle="${key}" aria-label="Toggle ${title}"></button>
    </div>
  `;
}

function renderMethodToggle(title, sub, key, isOn) {
  return `
    <div class="g-subcard" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
      <div>
        <div style="font-weight:700;font-size:13px;">${title}</div>
        <div style="font-size:11.5px;color:var(--ink-muted);">${sub}</div>
      </div>
      <button type="button" class="g-switch ${isOn ? 'is-on' : ''}" data-cfg-method="${key}" aria-label="Toggle ${title}"></button>
    </div>
  `;
}

export function bindConfigViewEvents(container, state) {
  container.querySelector('[data-cfg-go="checkout"]')?.addEventListener('click', () => setView('checkout'));

  container.querySelectorAll('[data-cfg-theme]').forEach((btn) => {
    btn.addEventListener('click', () => updateConfig({ theme: btn.dataset.cfgTheme }));
  });

  container.querySelectorAll('[data-cfg-backdrop]').forEach((btn) => {
    btn.addEventListener('click', () =>
      updateConfig({
        backdrop: btn.dataset.cfgBackdrop,
        surface: btn.dataset.recSurface || state.config.surface,
      })
    );
  });

  container.querySelectorAll('[data-cfg-surface]').forEach((btn) => {
    btn.addEventListener('click', () => updateConfig({ surface: btn.dataset.cfgSurface }));
  });

  container.querySelectorAll('[data-cfg-density]').forEach((btn) => {
    btn.addEventListener('click', () => updateConfig({ density: btn.dataset.cfgDensity }));
  });

  container.querySelector('#cfg-blur')?.addEventListener('input', (e) => {
    updateConfig({ blurPx: Number(e.target.value) });
  });

  container.querySelector('#cfg-frost')?.addEventListener('input', (e) => {
    updateConfig({ frostLevel: Number(e.target.value) });
  });

  container.querySelector('#cfg-tax')?.addEventListener('input', (e) => {
    updateConfig({ taxRate: Number(e.target.value) });
  });

  container.querySelector('#cfg-ship-min')?.addEventListener('input', (e) => {
    updateConfig({ freeShippingThreshold: Number(e.target.value) });
  });

  container.querySelector('#cfg-store-name')?.addEventListener('change', (e) => {
    updateConfig({ storeName: e.target.value.trim() || 'Vertix Home' });
  });

  container.querySelector('#cfg-headline')?.addEventListener('change', (e) => {
    updateConfig({ checkoutHeadline: e.target.value.trim() || 'Complete your order' });
  });

  container.querySelector('#cfg-delivery')?.addEventListener('change', (e) => {
    updateConfig({ deliveryEstimate: e.target.value.trim() || 'Arrives Fri, Dec 11' });
  });

  container.querySelector('#cfg-currency')?.addEventListener('change', (e) => {
    updateConfig({ currency: e.target.value });
  });

  container.querySelectorAll('[data-cfg-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.cfgToggle;
      updateConfig({ [k]: !state.config[k] });
    });
  });

  container.querySelectorAll('[data-cfg-method]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.cfgMethod;
      updateConfig({ methods: { [k]: !state.config.methods[k] } });
    });
  });

  container.querySelector('#btn-reset-config')?.addEventListener('click', () => resetAllConfig());

  container.querySelector('#btn-copy-json')?.addEventListener('click', async () => {
    const json = JSON.stringify(state.config, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      pushToast('Configuration JSON copied to clipboard');
    } catch {
      pushToast('Clipboard blocked — use Export Config to download JSON');
    }
  });

  container.querySelector('#btn-download-json')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vertix-glassy-config.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Downloaded vertix-glassy-config.json');
  });
}
