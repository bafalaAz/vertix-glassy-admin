// Catalog & Promo Codes Manager — Live-synced with Glassy Checkout v2

import { icon } from '../icons.js';
import { attachMagneticCta, splitWords } from '../motion.js';
import {
  addProduct,
  addPromo,
  deletePromo,
  escapeHtml,
  formatMoney,
  setView,
  toggleProductInCheckout,
  togglePromo,
  updateProductPrice,
} from '../store.js';

export function renderCatalog(state) {
  const inCheckoutCount = state.products.filter((p) => p.inCheckout).length;
  const activePromoCount = state.promos.filter((p) => p.active).length;

  return `
    <header class="g-panel-header">
      <div class="g-panel-title-wrap">
        <h1>${splitWords('Catalog & promo codes')}</h1>
        <p class="g-panel-subtitle rv" style="--i:1;">
          <span>${state.products.length} curated products (${inCheckoutCount} live in Checkout)</span>
          <span>·</span>
          <span>${activePromoCount} active discount codes</span>
        </p>
      </div>
      <div class="g-header-pills">
        <button type="button" class="g-pill g-pill-dark" data-action="go-checkout">
          <span>Preview in Checkout v2</span>
          ${icon('arrowUpRight')}
        </button>
      </div>
    </header>

    <section class="catalog-grid">
      <!-- Left: Store Products -->
      <article class="g-card anim-card" style="--d:60ms;display:flex;flex-direction:column;gap:16px;">
        <div class="g-card-header" style="margin-bottom:0;">
          <div>
            <h2 class="g-card-title">${escapeHtml(state.config.storeName)} inventory</h2>
            <p class="g-card-sub">Toggle products to include them in the live Glassy Checkout order summary</p>
          </div>
          <span class="g-badge g-badge-accent">${inCheckoutCount} active in bag</span>
        </div>

        <div class="product-cards-grid">
          ${state.products
            .map(
              (p) => `
              <div class="g-subcard" style="display:flex;flex-direction:column;gap:12px;">
                <div style="display:flex;align-items:flex-start;gap:11px;">
                  <div class="co-item-thumb" style="background:${p.tint};color:${p.iconColor};">
                    ${icon(p.icon)}
                  </div>
                  <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)}</div>
                    <div style="font-size:11.5px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.variant)}</div>
                    <div style="margin-top:4px;display:flex;align-items:center;gap:6px;">
                      <span class="g-badge g-badge-info" style="font-size:10.5px;padding:2px 7px;">${escapeHtml(p.category)}</span>
                      <span style="font-size:11px;color:var(--ink-muted);">${p.stock} in stock</span>
                    </div>
                  </div>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:8px;border-top:1px solid var(--divider);">
                  <label style="display:flex;align-items:center;gap:5px;font-size:12px;font-weight:600;">
                    <span style="color:var(--ink-muted);">$</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      class="g-input"
                      style="width:86px;height:32px;padding:0 9px;border-radius:10px;font-size:13px;font-weight:700;"
                      value="${p.price}"
                      data-price-id="${escapeHtml(p.id)}"
                      aria-label="Price for ${escapeHtml(p.name)}"
                    />
                  </label>
                  <div style="display:flex;align-items:center;gap:7px;">
                    <span style="font-size:11.5px;color:var(--ink-muted);">Checkout</span>
                    <button
                      type="button"
                      class="g-switch ${p.inCheckout ? 'is-on' : ''}"
                      data-toggle-checkout="${escapeHtml(p.id)}"
                      aria-label="Toggle ${escapeHtml(p.name)} in checkout"
                    ></button>
                  </div>
                </div>
              </div>
            `
            )
            .join('')}
        </div>

        <!-- Add New Product Inline Form -->
        <form id="add-product-form" class="g-subcard" style="display:grid;grid-template-columns:1.3fr 1.2fr 0.7fr auto;gap:10px;align-items:end;">
          <div class="g-field">
            <label class="g-label" for="new-prod-name">Add catalog item</label>
            <input id="new-prod-name" class="g-input" style="height:38px;" placeholder="e.g. Sculpted Marble Vase" required />
          </div>
          <div class="g-field">
            <label class="g-label" for="new-prod-variant">Finish / Details</label>
            <input id="new-prod-variant" class="g-input" style="height:38px;" placeholder="Matte alabaster · 32cm" />
          </div>
          <div class="g-field">
            <label class="g-label" for="new-prod-price">Price (USD)</label>
            <input id="new-prod-price" type="number" min="1" class="g-input" style="height:38px;" placeholder="185" required />
          </div>
          <button type="submit" class="g-btn-primary is-inline" style="height:38px;">
            ${icon('plus')}
            <span>Add</span>
          </button>
        </form>
      </article>

      <!-- Right: Promo Campaigns -->
      <article class="g-card anim-card" style="--d:140ms;display:flex;flex-direction:column;gap:16px;">
        <div class="g-card-header" style="margin-bottom:0;">
          <div>
            <h2 class="g-card-title">Promo & discount codes</h2>
            <p class="g-card-sub">Codes apply instantaneously in Checkout v2 with confetti</p>
          </div>
          <span class="g-badge g-badge-ok">${activePromoCount} active</span>
        </div>

        <div class="g-list">
          ${state.promos
            .map(
              (pr) => `
              <div class="g-subcard" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                <div style="min-width:0;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span style="font-family:var(--font-mono);font-weight:700;font-size:14px;">${escapeHtml(pr.code)}</span>
                    <span class="g-badge ${pr.active ? 'g-badge-accent' : 'g-badge-warn'}">${pr.percent}% OFF</span>
                  </div>
                  <div style="font-size:11.5px;color:var(--ink-muted);margin-top:3px;">
                    ${escapeHtml(pr.note)} · ${pr.uses} redemptions
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <button
                    type="button"
                    class="g-switch ${pr.active ? 'is-on' : ''}"
                    data-toggle-promo="${escapeHtml(pr.id)}"
                    aria-label="Toggle ${escapeHtml(pr.code)}"
                  ></button>
                  <button
                    type="button"
                    class="g-pill g-pill-sm"
                    style="padding:6px;color:var(--danger-text);"
                    data-delete-promo="${escapeHtml(pr.id)}"
                    aria-label="Delete ${escapeHtml(pr.code)}"
                  >
                    ${icon('trash')}
                  </button>
                </div>
              </div>
            `
            )
            .join('')}
        </div>

        <form id="add-promo-form" class="g-subcard" style="display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:12.5px;font-weight:700;">Create campaign promo</div>
          <div style="display:grid;grid-template-columns:1fr 90px;gap:8px;">
            <input id="new-promo-code" class="g-input" style="height:38px;font-family:var(--font-mono);text-transform:uppercase;" placeholder="WELCOME25" required />
            <input id="new-promo-pct" type="number" min="1" max="75" class="g-input" style="height:38px;" placeholder="25%" value="15" required />
          </div>
          <input id="new-promo-note" class="g-input" style="height:38px;" placeholder="Short campaign description..." />
          <button type="submit" class="g-btn-primary g-btn-magnetic" id="cat-publish-promo" style="padding:10px 16px;font-size:13px;">
            ${icon('tag')}
            <span>Publish Promo Code</span>
            <span class="g-btn-go">${icon('arrowUpRight')}</span>
          </button>
        </form>

        <div class="g-subcard" style="display:flex;align-items:center;justify-content:space-between;">
          <span style="font-size:12px;color:var(--ink-secondary);">Store currency display</span>
          <strong style="font-size:13px;">${formatMoney(100, true)}</strong>
        </div>
      </article>
    </section>
  `;
}

export function bindCatalogEvents(container) {
  attachMagneticCta(container.querySelector('#cat-publish-promo'));
  container.querySelector('[data-action="go-checkout"]')?.addEventListener('click', () => {
    setView('checkout');
  });

  container.querySelectorAll('[data-toggle-checkout]').forEach((btn) => {
    btn.addEventListener('click', () => toggleProductInCheckout(btn.dataset.toggleCheckout));
  });

  container.querySelectorAll('[data-price-id]').forEach((inp) => {
    inp.addEventListener('change', () => updateProductPrice(inp.dataset.priceId, inp.value));
  });

  container.querySelector('#add-product-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = container.querySelector('#new-prod-name').value;
    const variant = container.querySelector('#new-prod-variant').value;
    const price = container.querySelector('#new-prod-price').value;
    addProduct({ name, variant, price, inCheckout: true });
  });

  container.querySelectorAll('[data-toggle-promo]').forEach((btn) => {
    btn.addEventListener('click', () => togglePromo(btn.dataset.togglePromo));
  });

  container.querySelectorAll('[data-delete-promo]').forEach((btn) => {
    btn.addEventListener('click', () => deletePromo(btn.dataset.deletePromo));
  });

  container.querySelector('#add-promo-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = container.querySelector('#new-promo-code').value;
    const pct = container.querySelector('#new-promo-pct').value;
    const note = container.querySelector('#new-promo-note').value;
    addPromo(code, pct, note);
  });
}
