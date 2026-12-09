// Faithful Interactive Glassy Checkout v2 with Complete Original Animation Choreography
// 3D Tilt + Glare, Radial Skin Wipe, Twinkle Stars, Sheen, Autofill Focus Underline,
// Face ID Hold-Fill + Laser Scan, Conic Processing Ring, Emerald Sonar Confirmation & Count-Up Tweens

import { icon } from '../icons.js';
import { BANK_ACCOUNTS } from '../data/seed.js';
import { burstConfetti } from '../components/confetti.js';
import {
  attachCardTilt,
  attachMagneticCta,
  splitWords,
  tweenMoneyElements,
} from '../motion.js';
import {
  adjustCartQty,
  applyPromoCode,
  completeCheckoutOrder,
  escapeHtml,
  formatMoney,
  getCartMetrics,
  notify,
  removeAppliedPromo,
  setSelectedOrder,
  setView,
  updateConfig,
} from '../store.js';

const THEME_GRADIENTS = {
  lagoon: 'linear-gradient(140deg, #3fc4ae 0%, #14917f 48%, #0b6e60 100%)',
  ember: 'linear-gradient(140deg, #f57d4c 0%, #ef6537 48%, #e2521f 100%)',
  ocean: 'linear-gradient(140deg, #5aa7ff 0%, #3a6ff0 48%, #2448c9 100%)',
  violet: 'linear-gradient(140deg, #b18cff 0%, #7d50ea 48%, #5b2fc9 100%)',
  onyx: 'linear-gradient(140deg, #4b4b52 0%, #26262a 48%, #0f0f11 100%)',
};

let autofillRunning = false;
let lastOrderCreated = null;
let processingMethod = 'Card';
let lastAppliedSkinTick = 0;

function formatCardDisplay(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 16);
  if (!digits) return '•••• •••• •••• ••••';
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

function renderAnimatedDigits(text, animate = false) {
  if (!animate) return escapeHtml(text);
  return Array.from(text)
    .map((ch) =>
      ch === ' '
        ? ' '
        : `<span class="pc-digit">${escapeHtml(ch)}</span>`
    )
    .join('');
}

function startProcessingSequence(state, methodLabel) {
  const metrics = getCartMetrics();
  if (metrics.items.length === 0) {
    completeCheckoutOrder(methodLabel); // triggers empty-bag toast
    return;
  }
  processingMethod = methodLabel;
  state.checkoutStep = 'processing';
  notify();

  setTimeout(() => {
    const order = completeCheckoutOrder(methodLabel);
    if (order) {
      lastOrderCreated = order;
      burstConfetti();
      notify();
    } else {
      state.checkoutStep = 'payment';
      notify();
    }
  }, 1900);
}

export function renderCheckout(state) {
  const cfg = state.config;
  const metrics = getCartMetrics();
  const activePromoHint = state.promos.find((p) => p.active);

  const shouldWipeSkin =
    state.previousTheme &&
    state.previousTheme !== cfg.theme &&
    state.themeChangeTick !== lastAppliedSkinTick;
  const prevGrad = shouldWipeSkin ? THEME_GRADIENTS[state.previousTheme] : null;
  const curGrad = THEME_GRADIENTS[cfg.theme] || THEME_GRADIENTS.lagoon;

  const methodTabs = [
    cfg.methods.card && { id: 'card', label: 'Card', ic: 'creditCard' },
    cfg.methods.faceId && { id: 'faceId', label: 'Face ID', ic: 'scanFace' },
    cfg.methods.bank && { id: 'bank', label: 'Bank', ic: 'landmark' },
  ].filter(Boolean);

  // Stage 2: Processing Conic Ring Choreography
  if (state.checkoutStep === 'processing') {
    return `
      <header class="g-panel-header">
        <div class="g-panel-title-wrap">
          <h1>${splitWords('Securing your payment')}</h1>
          <p class="g-panel-subtitle rv" style="--i:1;">
            <span>${escapeHtml(cfg.storeName)}</span>
            <span>·</span>
            <span>Tokenizing ${escapeHtml(processingMethod)} authorization…</span>
          </p>
        </div>
        <div class="g-header-pills">
          <span class="g-pill g-pill-accent">${icon('shieldCheck')} <span>256-bit vault active</span></span>
        </div>
      </header>

      <section class="co-proc-stage">
        <div class="co-proc-card-shell">
          <div class="co-proc-conic" aria-hidden="true"></div>
          <div class="co-card-face" style="position:relative;height:100%;z-index:1;background:var(--card-shine), ${curGrad};">
            <div class="pc-sheen" aria-hidden="true"></div>
            <span class="pc-spark s1" aria-hidden="true"></span>
            <span class="pc-spark s2" aria-hidden="true"></span>
            <div class="co-card-top">
              <div class="co-chip-group">
                <div class="co-emv-chip"></div>
                <span class="co-platinum-pill">Platinum</span>
              </div>
              <span class="co-visa-logo">VISA</span>
            </div>
            <div class="co-card-number">${formatCardDisplay(state.cardForm.number)}</div>
            <div class="co-card-bottom">
              <div>
                <div class="co-card-meta-label">AUTHORIZING</div>
                <div class="co-card-meta-val">${formatMoney(metrics.total, true)}</div>
              </div>
              <div style="text-align:right;">
                <div class="co-card-meta-label">RAIL</div>
                <div class="co-card-meta-val">${escapeHtml(processingMethod.toUpperCase())}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="co-proc-bar" role="progressbar" aria-label="Securing payment"><i></i></div>
        <p style="font-size:13px;color:var(--ink-secondary);font-weight:500;">
          Verifying 3-D Secure cryptographic signature & syncing to Vertix Admin…
        </p>
      </section>
    `;
  }

  // Stage 3: Emerald Sonar Confirmation & Staggered Receipt
  if (state.checkoutStep === 'done' && lastOrderCreated) {
    return `
      <header class="g-panel-header">
        <div class="g-panel-title-wrap">
          <h1>${splitWords('Order confirmed')}</h1>
          <p class="g-panel-subtitle rv" style="--i:1;">
            <span>${escapeHtml(cfg.storeName)}</span>
            <span>·</span>
            <span>Synced instantly to Admin Dashboard</span>
          </p>
        </div>
        <div class="g-header-pills">
          <span class="g-pill g-pill-accent">${icon('shieldCheck')} <span>256-bit verified</span></span>
          <button type="button" class="g-pill" data-co-action="back-admin">${icon('arrowLeft')} <span>Back to Admin</span></button>
        </div>
      </header>

      <section class="g-card anim-card" style="--d:40ms;max-width:580px;margin:14px auto;text-align:center;padding:34px 28px;display:flex;flex-direction:column;align-items:center;gap:14px;">
        <div class="co-sonar-wrap">
          <span class="co-sonar" aria-hidden="true"></span>
          <span class="co-sonar s2" aria-hidden="true"></span>
          <div class="co-ok-circle">${icon('check')}</div>
        </div>

        <span class="g-badge g-badge-ok rv" style="--i:1;font-family:var(--font-mono);">${escapeHtml(lastOrderCreated.id)} · Paid via ${escapeHtml(lastOrderCreated.method)}</span>
        <h2 class="rv" style="--i:2;font-family:var(--font-display);font-size:24px;font-weight:700;">Thank you, ${escapeHtml(lastOrderCreated.customer)}!</h2>

        <div class="g-subcard rv" style="--i:3;width:100%;max-width:430px;text-align:left;display:flex;flex-direction:column;gap:8px;font-size:13px;">
          <div style="display:flex;justify-content:space-between;">
            <span style="color:var(--ink-secondary);">Items captured</span>
            <strong>${lastOrderCreated.itemCount} item${lastOrderCreated.itemCount > 1 ? 's' : ''}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="color:var(--ink-secondary);">Payment method</span>
            <strong>${escapeHtml(lastOrderCreated.method)} ···· ${escapeHtml(lastOrderCreated.cardLast4)}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;padding-top:6px;border-top:1px solid var(--divider);font-size:14.5px;">
            <span>Total settled</span>
            <strong style="color:var(--ok-text);">${formatMoney(lastOrderCreated.total, true)}</strong>
          </div>
        </div>

        <div class="rv" style="--i:4;display:flex;gap:10px;margin-top:6px;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="g-btn-primary g-btn-magnetic is-inline" id="btn-inspect-created" data-co-action="view-created-order">
            <span>Inspect Receipt in Admin</span>
            <span class="g-btn-go">${icon('arrowUpRight')}</span>
          </button>
          <button type="button" class="g-pill" data-co-action="reset-checkout">
            ${icon('refresh')}
            <span>Run Another Checkout</span>
          </button>
        </div>
      </section>
    `;
  }

  // Stage 1: Default 3-Column Glassy Checkout v2
  return `
    <header class="g-panel-header">
      <div class="g-panel-title-wrap">
        <h1>${splitWords(cfg.checkoutHeadline)}</h1>
        <p class="g-panel-subtitle rv" style="--i:1;">
          <span>${escapeHtml(cfg.storeName)}</span>
          <span>·</span>
          <span>${metrics.itemCount} item${metrics.itemCount === 1 ? '' : 's'}</span>
          <span>·</span>
          <span>Protected end-to-end</span>
        </p>
      </div>
      <div class="g-header-pills rv" style="--i:2;">
        <span class="g-pill g-pill-accent">${icon('shieldCheck')} <span>256-bit secured</span></span>
        <button type="button" class="g-pill" data-co-action="back-admin">
          ${icon('arrowLeft')}
          <span>Back to Admin</span>
        </button>
      </div>
    </header>

    <!-- 3-Column Glassy Checkout v2 Grid -->
    <section class="co-grid">
      <!-- Column 1: 3D Mouse-Tracking Tilt + Flippable Vertix Platinum Card & Color Swatches -->
      <div class="co-card-col">
        <div class="co-swatch-bar anim-card" style="--d:40ms;">
          <div>
            <div style="font-size:11px;color:var(--ink-muted);font-weight:500;">Paying with</div>
            <div style="font-family:var(--font-display);font-weight:700;font-size:14.5px;">Vertix Platinum</div>
          </div>
          <div class="g-swatches" role="radiogroup" aria-label="Card colour">
            ${['lagoon', 'ember', 'ocean', 'violet', 'onyx']
              .map(
                (t) => `<button type="button" class="g-swatch ${cfg.theme === t ? 'is-active' : ''}" data-swatch="${t}" data-co-swatch="${t}" aria-label="${t} card color"></button>`
              )
              .join('')}
          </div>
        </div>

        <div class="co-card-stage">
          <div class="co-ghost-card co-ghost-2" aria-hidden="true"></div>
          <div class="co-ghost-card co-ghost-1" aria-hidden="true"></div>

          ${
            cfg.methods.threeDSecureBadge
              ? `<div class="co-float-badge co-float-tl">${icon('shieldCheck')} <span>3-D Secure</span></div>`
              : ''
          }
          <div class="co-float-badge co-float-br">${icon('wifi')} <span>Tap to pay</span></div>

          <div class="pc-tilt-wrap" id="co-tilt-wrap">
            <div class="pc-tilt">
              <div class="co-card-3d ${state.cardFlipped ? 'is-flipped' : ''}" id="co-card-3d" title="Click to flip card">
                <!-- Card Front -->
                <div class="co-card-face co-card-front" style="background:var(--card-shine), ${prevGrad || curGrad};">
                  ${
                    prevGrad
                      ? `<div class="pc-skin-overlay" style="background:var(--card-shine), ${curGrad};"></div>`
                      : ''
                  }
                  <div class="pc-sheen" aria-hidden="true"></div>
                  <div class="pc-glare" aria-hidden="true"></div>
                  <span class="pc-spark s1" aria-hidden="true"></span>
                  <span class="pc-spark s2" aria-hidden="true"></span>
                  <span class="pc-spark s3" aria-hidden="true"></span>

                  <div class="co-card-top">
                    <div class="co-chip-group">
                      <div class="co-emv-chip"></div>
                      <span style="opacity:0.8;display:grid;place-items:center;">${icon('wifi')}</span>
                      <span class="co-platinum-pill">Platinum</span>
                    </div>
                    <span class="co-visa-logo">VISA</span>
                  </div>

                  <div class="co-card-number" id="co-preview-number">${formatCardDisplay(state.cardForm.number)}</div>

                  <div class="co-card-bottom">
                    <div>
                      <div class="co-card-meta-label">CARD HOLDER</div>
                      <div class="co-card-meta-val" id="co-preview-holder">${escapeHtml((state.cardForm.holder || 'YOUR NAME').toUpperCase())}</div>
                    </div>
                    <div style="text-align:right;">
                      <div class="co-card-meta-label">EXPIRES</div>
                      <div class="co-card-meta-val" id="co-preview-expiry">${escapeHtml(state.cardForm.expiry || 'MM/YY')}</div>
                    </div>
                  </div>
                </div>

                <!-- Card Back -->
                <div class="co-card-face co-card-back" style="background:var(--card-shine), ${curGrad};">
                  <div class="pc-glare" aria-hidden="true"></div>
                  <div class="co-magstripe"></div>
                  <div class="co-sig-strip" id="co-sig-strip">
                    <span style="font-style:italic;opacity:0.65;">${escapeHtml(state.cardForm.holder || 'CODEXR')}</span>
                    <span id="co-preview-cvv">${state.cardForm.showCvv ? escapeHtml(state.cardForm.cvv || '•••') : '•••'}</span>
                  </div>
                  <div style="padding:0 20px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;">
                    <p style="font-size:9.5px;opacity:0.74;line-height:1.35;max-width:190px;">
                      Issued by Vertix Financial · Protected by 256-bit tokenized vaulting.
                    </p>
                    <span class="co-visa-logo" style="font-size:16px;">VISA</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="rv" style="--i:2;display:flex;flex-direction:column;align-items:center;gap:12px;">
          <button type="button" class="g-pill co-flip-btn ${state.cardFlipped ? 'is-flipped' : ''}" id="btn-flip-card">
            ${icon('refresh')}
            <span>${state.cardFlipped ? 'Show Front' : 'Flip to CVV'}</span>
          </button>

          <div class="co-security-row">
            <span class="g-pill g-pill-sm" style="pointer-events:none;font-weight:500;">
              ${icon('shieldCheck')} <span>256-Bit SSL Encrypted</span>
            </span>
            <span class="g-pill g-pill-sm" style="pointer-events:none;font-weight:500;">
              ${icon('lock')} <span>PCI-DSS Level 1</span>
            </span>
          </div>
        </div>
      </div>

      <!-- Column 2: Payment Method Tabs + Active Form -->
      <article class="g-card anim-card" style="--d:110ms;display:flex;flex-direction:column;gap:16px;" id="co-payment-card">
        ${
          methodTabs.length > 1
            ? `<div class="g-segmented" style="width:100%;justify-content:space-between;" role="tablist" aria-label="Payment method">
                ${methodTabs
                  .map(
                    (m) => `<button type="button" class="g-seg-btn ${state.checkoutMethod === m.id ? 'is-active' : ''}" style="flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;" data-co-method="${m.id}">${icon(m.ic)} <span>${m.label}</span></button>`
                  )
                  .join('')}
              </div>`
            : ''
        }

        <div id="co-pane-body" class="rv" style="--i:0;display:flex;flex-direction:column;gap:15px;">
          ${
            state.checkoutMethod === 'faceId'
              ? renderFaceIdPanel(metrics)
              : state.checkoutMethod === 'bank'
              ? renderBankPanel(state, metrics)
              : renderCardPanel(state, metrics)
          }
        </div>
      </article>

      <!-- Column 3: Order Summary, Rolling Steppers, Promo & Count-Up Totals -->
      <article class="g-card anim-card" style="--d:190ms;display:flex;flex-direction:column;gap:14px;" id="co-summary-card">
        <div class="g-card-header" style="margin-bottom:0;">
          <div>
            <h2 class="g-card-title">Order summary</h2>
            <p class="g-card-sub">${escapeHtml(cfg.storeName)} · ${escapeHtml(cfg.collectionLabel)}</p>
          </div>
          <span class="g-pill g-pill-sm" style="pointer-events:none;">${metrics.itemCount} item${metrics.itemCount === 1 ? '' : 's'}</span>
        </div>

        <div class="g-list">
          ${
            metrics.items.length
              ? metrics.items
                  .map((item) => {
                    const animDir =
                      state.lastQtyAnim &&
                      state.lastQtyAnim.id === item.id &&
                      Date.now() - state.lastQtyAnim.tick < 600
                        ? state.lastQtyAnim.dir
                        : '';
                    return `
                      <div class="co-item-row">
                        <div class="co-item-thumb" style="background:${item.tint};color:${item.iconColor};">
                          ${icon(item.icon)}
                        </div>
                        <div style="flex:1;min-width:0;">
                          <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.name)}</div>
                          <div style="font-size:11.5px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.variant)}</div>
                          <div style="font-weight:700;font-size:13px;margin-top:2px;" data-tween-key="item-${escapeHtml(item.id)}" data-tween-usd="${item.lineTotal}">${formatMoney(item.lineTotal)}</div>
                        </div>
                        <div class="co-stepper">
                          <button type="button" class="co-step-btn" data-qty-id="${escapeHtml(item.id)}" data-qty-delta="-1" aria-label="Decrease quantity">−</button>
                          <span class="co-qty-val ${animDir}">${item.qty}</span>
                          <button type="button" class="co-step-btn" data-qty-id="${escapeHtml(item.id)}" data-qty-delta="1" aria-label="Increase quantity">+</button>
                        </div>
                      </div>
                    `;
                  })
                  .join('')
              : `<div class="g-subcard" style="text-align:center;color:var(--ink-muted);font-size:13px;">
                  Bag is empty. <button type="button" style="color:var(--accent);font-weight:700;text-decoration:underline;" data-co-action="go-catalog">Enable items in Catalog</button>
                </div>`
          }
        </div>

        ${
          cfg.methods.promo
            ? metrics.promoObj
              ? `<div class="g-subcard co-promo-on" style="background:var(--ok-bg);border-color:rgba(34,197,94,0.35);display:flex;align-items:center;justify-content:space-between;gap:10px;">
                  <div style="display:flex;align-items:center;gap:8px;color:var(--ok-text);font-size:12.5px;font-weight:700;">
                    <span class="co-promo-ic" style="display:inline-grid;place-items:center;">${icon('tag')}</span>
                    <span>${escapeHtml(metrics.promoObj.code)} · ${metrics.promoObj.percent}% off applied</span>
                  </div>
                  <button type="button" id="btn-remove-promo" style="color:var(--ok-text);display:grid;place-items:center;" aria-label="Remove promo">${icon('x')}</button>
                </div>`
              : `<div style="display:flex;flex-direction:column;gap:8px;">
                  <form id="co-promo-form" style="display:flex;gap:8px;">
                    <div class="g-input-wrap" style="flex:1;">
                      <span class="g-input-icon">${icon('tag')}</span>
                      <input type="text" id="co-promo-input" class="g-input has-icon" style="height:40px;font-size:13px;" placeholder="Promo code" />
                    </div>
                    <button type="submit" class="g-pill" style="height:40px;padding:0 16px;">Apply</button>
                  </form>
                  ${
                    activePromoHint
                      ? `<div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink-muted);">
                          <span>Try</span>
                          <button type="button" class="g-badge g-badge-accent" id="btn-try-promo" data-code="${escapeHtml(activePromoHint.code)}" style="font-family:var(--font-mono);cursor:pointer;">${escapeHtml(activePromoHint.code)}</button>
                        </div>`
                      : ''
                  }
                </div>`
            : ''
        }

        <div style="display:flex;flex-direction:column;gap:8px;padding-top:8px;border-top:1px solid var(--divider);font-size:13px;">
          <div style="display:flex;justify-content:space-between;">
            <span style="color:var(--ink-secondary);">Subtotal</span>
            <span style="font-weight:600;" data-tween-key="co-sub" data-tween-usd="${metrics.subtotal}">${formatMoney(metrics.subtotal)}</span>
          </div>
          ${
            metrics.discount > 0
              ? `<div style="display:flex;justify-content:space-between;color:var(--ok-text);font-weight:600;">
                  <span>Discount</span>
                  <span data-tween-key="co-disc" data-tween-usd="${metrics.discount}" data-tween-prefix="-">-${formatMoney(metrics.discount)}</span>
                </div>`
              : ''
          }
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="color:var(--ink-secondary);">Shipping</span>
            ${
              metrics.shipping === 0
                ? '<span class="g-badge g-badge-ok" style="padding:2px 9px;font-size:11.5px;">Free</span>'
                : `<span style="font-weight:600;">${formatMoney(metrics.shipping)}</span>`
            }
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="color:var(--ink-secondary);">Tax (${cfg.taxRate}%)</span>
            <span style="font-weight:600;" data-tween-key="co-tax" data-tween-usd="${metrics.tax}">${formatMoney(metrics.tax)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;padding-top:10px;border-top:1px solid var(--divider);">
            <strong style="font-size:15px;">Total</strong>
            <strong style="font-family:var(--font-display);font-size:17px;" data-tween-key="co-tot" data-tween-usd="${metrics.total}" data-tween-code="true">${formatMoney(metrics.total, true)}</strong>
          </div>
        </div>

        <div class="g-subcard" id="co-delivery-card" style="display:flex;align-items:center;gap:11px;">
          <div class="kpi-icon co-eta-truck" style="width:36px;height:36px;flex-shrink:0;">${icon('truck')}</div>
          <div>
            <div style="font-weight:700;font-size:13px;">${escapeHtml(cfg.deliveryEstimate)}</div>
            <div style="font-size:11.5px;color:var(--ink-muted);">${escapeHtml(cfg.deliverySubtext)}</div>
          </div>
        </div>
      </article>
    </section>
  `;
}

function renderCardPanel(state, metrics) {
  return `
    <div class="g-card-header" style="margin-bottom:0;">
      <div>
        <h2 class="g-card-title">Payment details</h2>
        <p class="g-card-sub">Enter your card to complete the purchase</p>
      </div>
      <button type="button" class="g-pill g-pill-sm co-autofill-btn" id="btn-autofill">
        ${icon('sparkles')}
        <span>Autofill</span>
      </button>
    </div>

    <form id="co-card-form" style="display:flex;flex-direction:column;gap:13px;">
      <div class="g-field">
        <label class="g-label" for="co-holder">Cardholder name</label>
        <div class="g-input-wrap" id="wrap-holder">
          <span class="g-input-icon">${icon('user')}</span>
          <input id="co-holder" class="g-input has-icon" value="${escapeHtml(state.cardForm.holder)}" placeholder="CODEXR" required />
        </div>
      </div>

      <div class="g-field">
        <label class="g-label" for="co-number">Card number</label>
        <div class="g-input-wrap" id="wrap-number">
          <span class="g-input-icon">${icon('creditCard')}</span>
          <input id="co-number" class="g-input has-icon has-trailing" style="font-family:var(--font-mono);" value="${escapeHtml(state.cardForm.number)}" placeholder="4242 4242 4242 4242" maxlength="19" required />
          <span class="g-input-trailing" style="font-family:var(--font-display);font-style:italic;font-weight:800;font-size:12px;color:#1d4ed8;">VISA</span>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="g-field">
          <label class="g-label" for="co-expiry">Expiry</label>
          <div class="g-input-wrap" id="wrap-expiry">
            <span class="g-input-icon">${icon('calendar')}</span>
            <input id="co-expiry" class="g-input has-icon" style="font-family:var(--font-mono);" value="${escapeHtml(state.cardForm.expiry)}" placeholder="12/28" maxlength="5" required />
          </div>
        </div>
        <div class="g-field">
          <label class="g-label" for="co-cvv">CVV</label>
          <div class="g-input-wrap" id="wrap-cvv">
            <span class="g-input-icon">${icon('lock')}</span>
            <input id="co-cvv" type="${state.cardForm.showCvv ? 'text' : 'password'}" class="g-input has-icon has-trailing" style="font-family:var(--font-mono);" value="${escapeHtml(state.cardForm.cvv)}" placeholder="•••" maxlength="4" required />
            <button type="button" class="g-input-trailing" id="btn-toggle-cvv" aria-label="Toggle CVV visibility">
              ${icon(state.cardForm.showCvv ? 'eyeOff' : 'eye')}
            </button>
          </div>
        </div>
      </div>

      <div class="g-subcard" style="display:flex;align-items:center;gap:12px;">
        <button type="button" class="g-switch ${state.cardForm.saveCard ? 'is-on' : ''}" id="btn-save-card" aria-label="Save card for next time"></button>
        <div>
          <div style="font-weight:700;font-size:12.5px;">Save card for next time</div>
          <div style="font-size:11.5px;color:var(--ink-muted);">Stored as an encrypted token, never the raw number</div>
        </div>
      </div>

      <button type="submit" class="g-btn-primary g-btn-magnetic" id="co-pay-cta">
        ${icon('lock')}
        <span data-tween-key="co-pay-btn" data-tween-usd="${metrics.total}" data-tween-prefix="Pay ">Pay ${formatMoney(metrics.total)}</span>
        <span class="g-btn-go">${icon('arrowUpRight')}</span>
      </button>
    </form>
  `;
}

function renderFaceIdPanel(metrics) {
  return `
    <div class="g-card-header" style="margin-bottom:0;">
      <div>
        <h2 class="g-card-title">Face ID wallet</h2>
        <p class="g-card-sub">Your saved card, confirmed with a glance</p>
      </div>
    </div>

    <div class="faceid-stage" style="padding:10px 0;">
      <div class="faceid-orb-shell" id="faceid-orb-shell">
        <span class="faceid-pulse" aria-hidden="true"></span>
        <span class="faceid-pulse p2" aria-hidden="true"></span>
        <svg class="faceid-ring-svg" viewBox="0 0 132 132" aria-hidden="true">
          <circle class="track" cx="66" cy="66" r="58" />
          <circle class="arc" cx="66" cy="66" r="58" pathLength="100" />
        </svg>
        <button type="button" class="faceid-core" id="btn-faceid-scan" aria-label="Hold to pay with Face ID">
          <span class="faceid-scan-laser" aria-hidden="true"></span>
          <span class="faceid-icon-face">${icon('scanFace')}</span>
          <span class="faceid-icon-ok">${icon('check')}</span>
        </button>
      </div>
      <div style="text-align:center;">
        <div style="font-weight:700;font-size:14px;" id="faceid-status-label">Hold to pay with Face ID</div>
        <div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">Press & hold 1s (or tap) to verify biometric token</div>
      </div>
    </div>

    <div class="g-subcard" style="display:flex;align-items:center;justify-content:space-between;">
      <div style="display:flex;align-items:center;gap:10px;">
        <div class="kpi-icon" style="width:34px;height:34px;">${icon('creditCard')}</div>
        <div>
          <div style="font-weight:700;font-size:13px;">Vertix Platinum · Visa •••• 4242</div>
          <div style="font-size:11.5px;color:var(--ink-muted);">Default encrypted wallet card</div>
        </div>
      </div>
      <span class="g-badge g-badge-accent">Default</span>
    </div>

    <button type="button" class="g-btn-primary co-hold-btn" id="btn-faceid-pay">
      <span class="co-hold-fill" aria-hidden="true"></span>
      ${icon('scanFace')}
      <span data-tween-key="co-fid-btn" data-tween-usd="${metrics.total}" data-tween-prefix="Hold to pay ">Hold to pay ${formatMoney(metrics.total)}</span>
    </button>
  `;
}

function renderBankPanel(state, metrics) {
  return `
    <div class="g-card-header" style="margin-bottom:0;">
      <div>
        <h2 class="g-card-title">Bank transfer</h2>
        <p class="g-card-sub">Pay straight from your account</p>
      </div>
    </div>

    <div class="g-list">
      ${BANK_ACCOUNTS.map(
        (b, idx) => `
        <button type="button" class="bank-option rv ${state.selectedBank === b.id ? 'is-selected' : ''}" style="--i:${idx};" data-bank-id="${b.id}">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="kpi-icon" style="width:34px;height:34px;">${icon('landmark')}</div>
            <div>
              <div style="font-weight:700;font-size:13px;">${escapeHtml(b.name)}</div>
              <div style="font-size:11.5px;color:var(--ink-muted);">${escapeHtml(b.type)}</div>
            </div>
          </div>
          <span class="g-badge g-badge-ok">${escapeHtml(b.speed)}</span>
        </button>
      `
      ).join('')}
    </div>

    <div class="g-subcard" style="font-size:12px;color:var(--ink-secondary);line-height:1.5;">
      <strong>Instant rail protection:</strong> Your bank login never touches this page. Settlement clears with zero wire fees.
    </div>

    <button type="button" class="g-btn-primary g-btn-magnetic" id="btn-bank-pay">
      ${icon('landmark')}
      <span data-tween-key="co-bank-btn" data-tween-usd="${metrics.total}" data-tween-prefix="Pay by bank ">Pay by bank ${formatMoney(metrics.total)}</span>
      <span class="g-btn-go">${icon('arrowUpRight')}</span>
    </button>
  `;
}

export function bindCheckoutEvents(container, state) {
  // Consume skin wipe tick so it plays once cleanly per swatch click
  lastAppliedSkinTick = state.themeChangeTick;

  // Attach 3D mouse-tracking tilt + specular glare + magnetic CTAs + smooth money tweens
  attachCardTilt(container.querySelector('#co-tilt-wrap'), 9, 12);
  attachMagneticCta(container.querySelector('#co-pay-cta'));
  attachMagneticCta(container.querySelector('#btn-bank-pay'));
  attachMagneticCta(container.querySelector('#btn-inspect-created'));
  tweenMoneyElements(container, formatMoney);

  container.querySelectorAll('[data-co-action="back-admin"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.checkoutStep = 'payment';
      setView('overview');
    });
  });

  container.querySelector('[data-co-action="go-catalog"]')?.addEventListener('click', () => {
    setView('catalog');
  });

  container.querySelector('[data-co-action="view-created-order"]')?.addEventListener('click', () => {
    const id = lastOrderCreated?.id;
    state.checkoutStep = 'payment';
    setView('orders');
    if (id) setSelectedOrder(id);
  });

  container.querySelector('[data-co-action="reset-checkout"]')?.addEventListener('click', () => {
    state.checkoutStep = 'payment';
    lastOrderCreated = null;
    notify();
  });

  // Theme swatches (triggers radial clip-path skinWipe on next paint!)
  container.querySelectorAll('[data-co-swatch]').forEach((btn) => {
    btn.addEventListener('click', () => updateConfig({ theme: btn.dataset.coSwatch }));
  });

  // Payment method tabs with smooth blur/fade out before switching
  container.querySelectorAll('[data-co-method]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.coMethod;
      if (next === state.checkoutMethod) return;
      const pane = container.querySelector('#co-pane-body');
      if (pane) {
        pane.style.transition = 'opacity 0.16s ease, filter 0.16s ease, transform 0.16s ease';
        pane.style.opacity = '0';
        pane.style.filter = 'blur(5px)';
        pane.style.transform = 'translateY(8px)';
        setTimeout(() => {
          state.checkoutMethod = next;
          state.cardFlipped = false;
          notify();
        }, 150);
      } else {
        state.checkoutMethod = next;
        state.cardFlipped = false;
        notify();
      }
    });
  });

  // 0.75s Spring Overshoot 3D Card Flip (in-place without tearing down DOM!)
  const toggleFlip = () => {
    state.cardFlipped = !state.cardFlipped;
    container.querySelector('#co-card-3d')?.classList.toggle('is-flipped', state.cardFlipped);
    const flipBtn = container.querySelector('#btn-flip-card');
    if (flipBtn) {
      flipBtn.classList.toggle('is-flipped', state.cardFlipped);
      const lbl = flipBtn.querySelector('span');
      if (lbl) lbl.textContent = state.cardFlipped ? 'Show Front' : 'Flip to CVV';
    }
  };
  container.querySelector('#btn-flip-card')?.addEventListener('click', toggleFlip);
  container.querySelector('#co-card-3d')?.addEventListener('click', toggleFlip);

  // Quantity steppers (triggers rolling digit + count-up total tween!)
  container.querySelectorAll('[data-qty-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adjustCartQty(btn.dataset.qtyId, Number(btn.dataset.qtyDelta));
    });
  });

  // Promo code
  container.querySelector('#co-promo-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = container.querySelector('#co-promo-input')?.value;
    if (applyPromoCode(val)) burstConfetti();
  });

  container.querySelector('#btn-try-promo')?.addEventListener('click', (e) => {
    const code = e.currentTarget.dataset.code;
    if (applyPromoCode(code)) burstConfetti();
  });

  container.querySelector('#btn-remove-promo')?.addEventListener('click', () => {
    removeAppliedPromo();
  });

  // Card inputs live update with animated digits/chars & glowing CVV box
  const holderInp = container.querySelector('#co-holder');
  const numInp = container.querySelector('#co-number');
  const expInp = container.querySelector('#co-expiry');
  const cvvInp = container.querySelector('#co-cvv');
  const sigStrip = container.querySelector('#co-sig-strip');

  holderInp?.addEventListener('input', (e) => {
    state.cardForm.holder = e.target.value;
    const prev = container.querySelector('#co-preview-holder');
    if (prev) prev.textContent = (e.target.value || 'YOUR NAME').toUpperCase();
  });

  numInp?.addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    e.target.value = formatted;
    state.cardForm.number = formatted;
    const prev = container.querySelector('#co-preview-number');
    if (prev) prev.textContent = formatCardDisplay(formatted);
  });

  expInp?.addEventListener('input', (e) => {
    let digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) digits = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    e.target.value = digits;
    state.cardForm.expiry = digits;
    const prev = container.querySelector('#co-preview-expiry');
    if (prev) prev.textContent = digits || 'MM/YY';
  });

  cvvInp?.addEventListener('focus', () => {
    if (!state.cardFlipped) toggleFlip();
    sigStrip?.classList.add('is-lit');
  });
  cvvInp?.addEventListener('blur', () => {
    sigStrip?.classList.remove('is-lit');
    if (state.cardFlipped) toggleFlip();
  });
  cvvInp?.addEventListener('input', (e) => {
    const clean = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = clean;
    state.cardForm.cvv = clean;
    const prev = container.querySelector('#co-preview-cvv');
    if (prev) prev.textContent = state.cardForm.showCvv ? clean || '•••' : '•••';
  });

  container.querySelector('#btn-toggle-cvv')?.addEventListener('click', () => {
    state.cardForm.showCvv = !state.cardForm.showCvv;
    notify();
  });

  container.querySelector('#btn-save-card')?.addEventListener('click', () => {
    state.cardForm.saveCard = !state.cardForm.saveCard;
    notify();
  });

  // Animated Sequential Autofill with active underline + live card digit pop-in
  container.querySelector('#btn-autofill')?.addEventListener('click', async (e) => {
    if (autofillRunning) return;
    autofillRunning = true;
    const btn = e.currentTarget;
    btn.classList.add('is-running');
    btn.innerHTML = `${icon('sparkles')} <span>Typing...</span>`;

    const typeInto = async (inputEl, wrapEl, previewEl, targetText, key, isCardNum = false) => {
      if (!inputEl) return;
      wrapEl?.classList.add('is-focus');
      inputEl.classList.add('is-typing');
      inputEl.value = '';
      state.cardForm[key] = '';
      for (let i = 1; i <= targetText.length; i++) {
        const slice = targetText.slice(0, i);
        inputEl.value = slice;
        state.cardForm[key] = slice;
        if (previewEl) {
          const textVal = isCardNum ? formatCardDisplay(slice) : slice;
          previewEl.innerHTML = renderAnimatedDigits(textVal, true);
          previewEl.classList.add('is-lit');
        }
        await new Promise((r) => setTimeout(r, isCardNum ? 30 : 38));
      }
      wrapEl?.classList.remove('is-focus');
      inputEl.classList.remove('is-typing');
      previewEl?.classList.remove('is-lit');
    };

    await typeInto(holderInp, container.querySelector('#wrap-holder'), container.querySelector('#co-preview-holder'), 'CODEXR', 'holder');
    await typeInto(numInp, container.querySelector('#wrap-number'), container.querySelector('#co-preview-number'), '4242 4242 4242 4242', 'number', true);
    await typeInto(expInp, container.querySelector('#wrap-expiry'), container.querySelector('#co-preview-expiry'), '12/28', 'expiry');
    await typeInto(cvvInp, container.querySelector('#wrap-cvv'), container.querySelector('#co-preview-cvv'), '424', 'cvv');

    btn.classList.remove('is-running');
    btn.innerHTML = `${icon('sparkles')} <span>Autofill</span>`;
    autofillRunning = false;
  });

  // Card Submit -> Conic Processing -> Emerald Sonar Done
  container.querySelector('#co-card-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    startProcessingSequence(state, 'Card');
  });

  // Face ID Hold-to-Pay (1.1s SVG ring fill -> 1.1s laser scan -> emerald checkmark -> processing)
  const shell = container.querySelector('#faceid-orb-shell');
  const holdBtn = container.querySelector('#btn-faceid-pay');
  const coreBtn = container.querySelector('#btn-faceid-scan');
  const statusLbl = container.querySelector('#faceid-status-label');
  let holdTimer = null;
  let faceRunning = false;

  const runFaceScanAndComplete = () => {
    if (!shell || faceRunning) return;
    faceRunning = true;
    shell.classList.remove('is-hold');
    holdBtn?.classList.remove('is-holding');
    shell.classList.add('is-scan');
    if (statusLbl) statusLbl.textContent = 'Scanning Face ID…';

    setTimeout(() => {
      shell.classList.remove('is-scan');
      shell.classList.add('is-ok');
      if (statusLbl) statusLbl.textContent = 'Face ID verified';
      setTimeout(() => {
        startProcessingSequence(state, 'Face ID');
      }, 650);
    }, 1050);
  };

  const startHold = () => {
    if (!shell || faceRunning) return;
    shell.classList.add('is-hold');
    holdBtn?.classList.add('is-holding');
    if (statusLbl) statusLbl.textContent = 'Keep holding…';
    holdTimer = setTimeout(runFaceScanAndComplete, 1100);
  };

  const cancelHold = () => {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    if (!faceRunning && shell?.classList.contains('is-hold')) {
      // Allow quick tap to also initiate cleanly for mouse users!
      shell.classList.remove('is-hold');
      holdBtn?.classList.remove('is-holding');
      runFaceScanAndComplete();
    }
  };

  [coreBtn, holdBtn].forEach((el) => {
    el?.addEventListener('pointerdown', startHold);
    el?.addEventListener('pointerup', cancelHold);
    el?.addEventListener('pointerleave', () => {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
        shell?.classList.remove('is-hold');
        holdBtn?.classList.remove('is-holding');
        if (statusLbl) statusLbl.textContent = 'Hold to pay with Face ID';
      }
    });
  });

  // Bank selection & pay
  container.querySelectorAll('[data-bank-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedBank = btn.dataset.bankId;
      notify();
    });
  });

  container.querySelector('#btn-bank-pay')?.addEventListener('click', () => {
    startProcessingSequence(state, 'Bank');
  });
}
