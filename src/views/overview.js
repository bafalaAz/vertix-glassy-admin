// Admin Dashboard Overview — KPIs, Interactive Revenue Chart, Payment Rails & Recent Orders

import { icon } from '../icons.js';
import { ANALYTICS_SERIES } from '../data/seed.js';
import {
  attachCardTilt,
  attachMagneticCta,
  splitWords,
  tweenMoneyElements,
} from '../motion.js';
import {
  escapeHtml,
  formatMoney,
  getCartMetrics,
  setPeriod,
  setSelectedOrder,
  setView,
  toggleConfigDrawer,
  updateConfig,
} from '../store.js';

const THEME_GRADIENTS = {
  lagoon: 'linear-gradient(140deg, #3fc4ae 0%, #14917f 48%, #0b6e60 100%)',
  ember: 'linear-gradient(140deg, #f57d4c 0%, #ef6537 48%, #e2521f 100%)',
  ocean: 'linear-gradient(140deg, #5aa7ff 0%, #3a6ff0 48%, #2448c9 100%)',
  violet: 'linear-gradient(140deg, #b18cff 0%, #7d50ea 48%, #5b2fc9 100%)',
  onyx: 'linear-gradient(140deg, #4b4b52 0%, #26262a 48%, #0f0f11 100%)',
};

function statusBadgeClass(status) {
  switch (status) {
    case 'Paid': return 'g-badge-ok';
    case 'Shipped': return 'g-badge-accent';
    case 'Processing': return 'g-badge-warn';
    case 'Refunded': return 'g-badge-danger';
    default: return 'g-badge-info';
  }
}

function buildSparkline(points) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const w = 140;
  const h = 34;
  const step = w / (points.length - 1);
  const coords = points.map((v, i) => [
    (i * step).toFixed(1),
    (h - 4 - ((v - min) / span) * (h - 9)).toFixed(1),
  ]);
  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c[0]},${c[1]}`).join(' ');
  const area = `${line} L${w},${h} L0,${h} Z`;
  const gid = `sp-${Math.random().toString(36).slice(2, 7)}`;
  return `
    <svg class="kpi-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32" />
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#${gid})" />
      <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `;
}

function buildRevenueChart(series, extraRevenue) {
  const vals = series.revenue.map((v, idx) =>
    idx === series.revenue.length - 1 ? v + extraRevenue : v
  );
  const w = 560;
  const h = 215;
  const padL = 44;
  const padR = 14;
  const padT = 18;
  const padB = 30;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const maxV = Math.max(...vals) * 1.12;
  const minV = Math.min(...vals) * 0.72;
  const span = maxV - minV || 1;

  const pts = vals.map((v, i) => {
    const x = padL + (i / (vals.length - 1)) * chartW;
    const y = padT + chartH - ((v - minV) / span) * chartH;
    return { x, y, v, label: series.labels[i], orders: series.orders[i] };
  });

  // Smooth cubic bezier path
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const area = `${d} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + chartH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + chartH).toFixed(1)} Z`;

  // 4 horizontal gridlines
  const gridLines = [0, 0.33, 0.66, 1].map((t) => {
    const y = padT + chartH * (1 - t);
    const val = minV + span * t;
    const label = val >= 1000 ? `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k` : Math.round(val);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="var(--divider)" stroke-dasharray="4 4" />
      <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-size="10.5" font-weight="500">${label}</text>
    `;
  }).join('');

  const xLabels = pts.map((p) => `
    <text x="${p.x.toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="var(--ink-muted)" font-size="11" font-weight="500">${escapeHtml(p.label)}</text>
  `).join('');

  const dots = pts.map((p, idx) => `
    <g class="chart-hit" data-idx="${idx}" data-label="${escapeHtml(p.label)}" data-rev="${p.v}" data-orders="${p.orders}" style="cursor:pointer;">
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="16" fill="transparent" />
      <circle class="chart-dot-ring" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="var(--accent)" opacity="0.22" />
      <circle class="chart-dot-core" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.6" fill="#ffffff" stroke="var(--accent)" stroke-width="2.4" />
    </g>
  `).join('');

  return `
    <div class="chart-wrap">
      <div class="chart-tooltip" id="rev-chart-tooltip"></div>
      <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Revenue trend chart">
        <defs>
          <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.36" />
            <stop offset="85%" stop-color="var(--accent-light)" stop-opacity="0.04" />
            <stop offset="100%" stop-color="var(--accent-light)" stop-opacity="0" />
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${area}" fill="url(#revAreaGrad)" />
        <path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round" />
        ${xLabels}
        ${dots}
      </svg>
    </div>
  `;
}

let lastOverviewSkinTick = 0;

export function renderOverview(state) {
  const series = ANALYTICS_SERIES[state.period] || ANALYTICS_SERIES['30D'];
  const liveOrders = state.orders.filter((o) => o.date === 'Just now');
  const extraRev = liveOrders.reduce((s, o) => s + o.total, 0);
  const periodRev = series.revenue.reduce((a, b) => a + b, 0) + extraRev;
  const periodOrders = series.orders.reduce((a, b) => a + b, 0) + liveOrders.length;
  const paidOrders = state.orders.filter((o) => o.status !== 'Refunded');
  const aov = paidOrders.length
    ? paidOrders.reduce((s, o) => s + o.total, 0) / paidOrders.length
    : 0;

  // Payment rail shares from real orders
  const totalCount = state.orders.length || 1;
  const cardCount = state.orders.filter((o) => o.method === 'Card').length;
  const faceCount = state.orders.filter((o) => o.method === 'Face ID').length;
  const bankCount = state.orders.filter((o) => o.method === 'Bank').length;
  const cardPct = Math.round((cardCount / totalCount) * 100);
  const facePct = Math.round((faceCount / totalCount) * 100);
  const bankPct = Math.max(0, 100 - cardPct - facePct);

  const activePromos = state.promos.filter((p) => p.active);
  const cartMetrics = getCartMetrics();
  const shouldWipe =
    state.previousTheme &&
    state.previousTheme !== state.config.theme &&
    state.themeChangeTick !== lastOverviewSkinTick;
  const prevGrad = shouldWipe ? THEME_GRADIENTS[state.previousTheme] : null;
  const curGrad = THEME_GRADIENTS[state.config.theme] || THEME_GRADIENTS.lagoon;

  return `
    <header class="g-panel-header">
      <div class="g-panel-title-wrap">
        <h1>${splitWords('Commerce command center')}</h1>
        <p class="g-panel-subtitle rv" style="--i:1;">
          <span>${escapeHtml(state.config.storeName)}</span>
          <span>·</span>
          <span>${state.orders.length} orders tracked</span>
          <span>·</span>
          <span>Live Checkout v2 synced</span>
        </p>
      </div>
      <div class="g-header-pills rv" style="--i:2;">
        <div class="g-pill" title="Accent theme swatches">
          <span style="font-size:11.5px;color:var(--ink-muted);margin-right:4px;">Accent</span>
          <div class="g-swatches" role="radiogroup" aria-label="Dashboard accent theme">
            ${['lagoon', 'ember', 'ocean', 'violet', 'onyx']
              .map(
                (t) => `<button type="button" class="g-swatch ${state.config.theme === t ? 'is-active' : ''}" data-swatch="${t}" data-action="set-theme" data-val="${t}" aria-label="${t} theme"></button>`
              )
              .join('')}
          </div>
        </div>
        <button type="button" class="g-pill g-pill-accent" data-action="open-config-drawer">
          ${icon('sliders')}
          <span>Tune Glass</span>
        </button>
        <button type="button" class="g-pill g-pill-dark" data-action="go-view" data-val="checkout">
          <span>Live Checkout v2</span>
          ${icon('arrowUpRight')}
        </button>
      </div>
    </header>

    <!-- 4 Frosted KPI Metric Cards -->
    <section class="kpi-grid" aria-label="Key performance metrics">
      <article class="g-card kpi-card anim-card" style="--d:40ms;">
        <div class="kpi-top">
          <div class="kpi-icon">${icon('dollar')}</div>
          <span class="g-badge g-badge-ok">${icon('trendingUp')} ${series.revDelta}</span>
        </div>
        <div>
          <div class="kpi-value" data-tween-key="ov-rev" data-tween-usd="${periodRev}">${formatMoney(periodRev)}</div>
          <div class="kpi-label">Gross Revenue (${state.period})</div>
        </div>
        ${buildSparkline(series.revenue)}
      </article>

      <article class="g-card kpi-card anim-card" style="--d:110ms;">
        <div class="kpi-top">
          <div class="kpi-icon">${icon('orders')}</div>
          <span class="g-badge g-badge-ok">${series.ordDelta}</span>
        </div>
        <div>
          <div class="kpi-value">${periodOrders.toLocaleString()}</div>
          <div class="kpi-label">Captured Orders (${state.period})</div>
        </div>
        ${buildSparkline(series.orders)}
      </article>

      <article class="g-card kpi-card anim-card" style="--d:180ms;">
        <div class="kpi-top">
          <div class="kpi-icon">${icon('activity')}</div>
          <span class="g-badge g-badge-accent">${series.convDelta}</span>
        </div>
        <div>
          <div class="kpi-value">${series.conversion.toFixed(1)}%</div>
          <div class="kpi-label">Glassy Checkout Conversion</div>
        </div>
        ${buildSparkline([3.4, 3.7, 3.6, 4.1, 4.3, 4.5, series.conversion])}
      </article>

      <article class="g-card kpi-card anim-card" style="--d:250ms;">
        <div class="kpi-top">
          <div class="kpi-icon">${icon('tag')}</div>
          <span class="g-badge g-badge-ok">${series.aovDelta}</span>
        </div>
        <div>
          <div class="kpi-value" data-tween-key="ov-aov" data-tween-usd="${aov}">${formatMoney(aov)}</div>
          <div class="kpi-label">Average Order Value</div>
        </div>
        ${buildSparkline([880, 940, 1020, 990, 1140, 1210, Math.round(aov)])}
      </article>
    </section>

    <!-- Main Analytics + Payment Rails Card Showcase -->
    <section class="dash-main-grid">
      <article class="g-card anim-card" style="--d:290ms;">
        <div class="g-card-header">
          <div>
            <h2 class="g-card-title">Revenue & checkout velocity</h2>
            <p class="g-card-sub">Hover any point to inspect period settlement totals</p>
          </div>
          <div class="g-segmented" role="tablist" aria-label="Analytics timeframe">
            ${['7D', '30D', '90D', '12M']
              .map(
                (p) => `<button type="button" class="g-seg-btn ${state.period === p ? 'is-active' : ''}" data-action="set-period" data-val="${p}">${p}</button>`
              )
              .join('')}
          </div>
        </div>
        ${buildRevenueChart(series, extraRev)}
        <div class="chart-legend">
          <span class="chart-legend-item">
            <span class="legend-swatch" style="background:var(--accent);"></span>
            Settled Gross Volume (${state.config.currency})
          </span>
          <span class="chart-legend-item">
            <span class="legend-swatch" style="background:var(--ok-dot);"></span>
            99.98% Gateway Uptime
          </span>
          ${liveOrders.length ? `<span class="g-badge g-badge-ok">+${liveOrders.length} live test order${liveOrders.length > 1 ? 's' : ''}</span>` : ''}
        </div>
      </article>

      <article class="g-card anim-card" style="--d:360ms;display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
        <div class="g-card-header" style="margin-bottom:0;">
          <div>
            <h2 class="g-card-title">Payment rails mix</h2>
            <p class="g-card-sub">Vertix Platinum settlement channels</p>
          </div>
          <span class="g-badge g-badge-accent">PCI-DSS L1</span>
        </div>

        <!-- Mini 3D Interactive Vertix Platinum Card with Tilt, Specular Glare, Twinkling Stars, Sheen & Skin Wipe -->
        <div class="pc-tilt-wrap" id="ov-treasury-card" style="perspective:1000px;animation:none;">
          <div class="pc-tilt" style="border-radius:18px;padding:16px 18px;color:#fff;background:var(--card-shine), ${prevGrad || curGrad};box-shadow:0 16px 32px -12px rgba(var(--accent-rgb), 0.5), inset 0 1px 1px rgba(255,255,255,0.42);position:relative;overflow:hidden;cursor:default;">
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

            <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <div class="co-emv-chip" style="width:30px;height:22px;border-radius:5px;"></div>
                <span class="co-platinum-pill" style="font-size:10px;padding:3px 8px;">Treasury</span>
              </div>
              <span class="co-visa-logo" style="font-size:16px;">VISA</span>
            </div>
            <div style="position:relative;z-index:2;font-size:11px;opacity:0.78;letter-spacing:0.06em;text-transform:uppercase;">Live Settled Pool</div>
            <div style="position:relative;z-index:2;font-family:var(--font-display);font-size:22px;font-weight:700;letter-spacing:-0.02em;margin-top:2px;" data-tween-key="ov-pool" data-tween-usd="${paidOrders.reduce((s, o) => s + o.total, 0)}" data-tween-code="true">
              ${formatMoney(paidOrders.reduce((s, o) => s + o.total, 0), true)}
            </div>
          </div>
        </div>

        <div class="method-bars">
          <div class="method-row">
            <div class="method-row-head">
              <span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;">${icon('creditCard')} Card Payments ${!state.config.methods.card ? '<span class="g-badge g-badge-warn" style="padding:2px 6px;font-size:10px;">Off</span>' : ''}</span>
              <span style="white-space:nowrap;">${cardPct}% (${cardCount})</span>
            </div>
            <div class="method-track"><div class="method-fill" style="width:${cardPct}%;"></div></div>
          </div>
          <div class="method-row">
            <div class="method-row-head">
              <span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;">${icon('scanFace')} Face ID Wallet ${!state.config.methods.faceId ? '<span class="g-badge g-badge-warn" style="padding:2px 6px;font-size:10px;">Off</span>' : ''}</span>
              <span style="white-space:nowrap;">${facePct}% (${faceCount})</span>
            </div>
            <div class="method-track"><div class="method-fill" style="width:${facePct}%;opacity:0.82;"></div></div>
          </div>
          <div class="method-row">
            <div class="method-row-head">
              <span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;">${icon('landmark')} Bank Transfer ${!state.config.methods.bank ? '<span class="g-badge g-badge-warn" style="padding:2px 6px;font-size:10px;">Off</span>' : ''}</span>
              <span style="white-space:nowrap;">${bankPct}% (${bankCount})</span>
            </div>
            <div class="method-track"><div class="method-fill" style="width:${bankPct}%;opacity:0.62;"></div></div>
          </div>
        </div>
      </article>
    </section>

    <!-- Bottom Row: Recent Orders Table + Active Checkout Config Snapshot -->
    <section class="dash-bottom-grid">
      <article class="g-card anim-card" style="--d:420ms;">
        <div class="g-card-header">
          <div>
            <h2 class="g-card-title">Recent transactions</h2>
            <p class="g-card-sub">Click any order row to inspect receipt & update fulfillment</p>
          </div>
          <button type="button" class="g-pill g-pill-sm" data-action="go-view" data-val="orders">
            <span>View all (${state.orders.length})</span>
            ${icon('arrowUpRight')}
          </button>
        </div>

        <div class="g-table-wrap">
          <table class="g-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${state.orders
                .slice(0, 5)
                .map((o) => {
                  const initials = o.customer
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return `
                    <tr data-action="inspect-order" data-id="${escapeHtml(o.id)}">
                      <td>
                        <div style="font-family:var(--font-mono);font-weight:700;font-size:12.5px;">${escapeHtml(o.id)}</div>
                        <div style="font-size:11px;color:var(--ink-muted);">${escapeHtml(o.date)}</div>
                      </td>
                      <td>
                        <div style="display:flex;align-items:center;gap:9px;">
                          <span class="g-avatar">${initials}</span>
                          <div>
                            <div style="font-weight:600;">${escapeHtml(o.customer)}</div>
                            <div style="font-size:11px;color:var(--ink-muted);max-width:138px;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(o.itemsSummary)}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--ink-secondary);">
                          ${o.method === 'Face ID' ? icon('scanFace') : o.method === 'Bank' ? icon('landmark') : icon('creditCard')}
                          ${escapeHtml(o.method)} ··${escapeHtml(o.cardLast4)}
                        </span>
                      </td>
                      <td style="font-weight:700;">${formatMoney(o.total)}</td>
                      <td>
                        <span class="g-badge ${statusBadgeClass(o.status)}">
                          <span class="g-badge-dot"></span>
                          ${escapeHtml(o.status)}
                        </span>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </article>

      <article class="g-card anim-card" style="--d:480ms;display:flex;flex-direction:column;gap:14px;">
        <div class="g-card-header" style="margin-bottom:0;">
          <div>
            <h2 class="g-card-title">Live Checkout v2 config</h2>
            <p class="g-card-sub">Synced directly to storefront preview</p>
          </div>
          <span class="g-badge g-badge-ok"><span class="g-badge-dot"></span>Active</span>
        </div>

        <div class="g-list">
          <div class="g-subcard" style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:12px;color:var(--ink-muted);">Active checkout cart</div>
              <div style="font-weight:700;font-size:15px;">${cartMetrics.itemCount} items · ${formatMoney(cartMetrics.total)}</div>
            </div>
            <button type="button" class="g-pill g-pill-sm" data-action="go-view" data-val="checkout">Open</button>
          </div>

          <div class="g-subcard" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <div style="font-size:11.5px;color:var(--ink-muted);">Tax Rate</div>
              <div style="font-weight:700;font-size:14px;">${state.config.taxRate}% (${state.config.currency})</div>
            </div>
            <div>
              <div style="font-size:11.5px;color:var(--ink-muted);">Free Shipping</div>
              <div style="font-weight:700;font-size:14px;">Over ${formatMoney(state.config.freeShippingThreshold)}</div>
            </div>
            <div>
              <div style="font-size:11.5px;color:var(--ink-muted);">Glass Frost / Blur</div>
              <div style="font-weight:700;font-size:14px;">${state.config.frostLevel}% · ${state.config.blurPx}px</div>
            </div>
            <div>
              <div style="font-size:11.5px;color:var(--ink-muted);">Active Promos</div>
              <div style="font-weight:700;font-size:14px;">${activePromos.length} live</div>
            </div>
          </div>

          <div class="g-subcard">
            <div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:8px;">Enabled promo codes</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${
                activePromos.length
                  ? activePromos
                      .map(
                        (p) => `<span class="g-badge g-badge-accent" style="font-family:var(--font-mono);">${escapeHtml(p.code)} · ${p.percent}% OFF</span>`
                      )
                      .join('')
                  : '<span style="font-size:12px;color:var(--ink-muted);">No active codes</span>'
              }
            </div>
          </div>
        </div>

        <button type="button" class="g-btn-primary g-btn-magnetic" id="ov-open-studio-btn" data-action="go-view" data-val="config">
          ${icon('sliders')}
          <span>Open Configuration Studio</span>
          <span class="g-btn-go">${icon('arrowUpRight')}</span>
        </button>
      </article>
    </section>
  `;
}

export function bindOverviewEvents(container, state) {
  lastOverviewSkinTick = state?.themeChangeTick ?? lastOverviewSkinTick;
  container.querySelectorAll('[data-action="set-period"]').forEach((btn) => {
    btn.addEventListener('click', () => setPeriod(btn.dataset.val));
  });

  container.querySelectorAll('[data-action="set-theme"]').forEach((btn) => {
    btn.addEventListener('click', () => updateConfig({ theme: btn.dataset.val }));
  });

  container.querySelectorAll('[data-action="open-config-drawer"]').forEach((btn) => {
    btn.addEventListener('click', () => toggleConfigDrawer(true));
  });

  container.querySelectorAll('[data-action="go-view"]').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.val));
  });

  container.querySelectorAll('[data-action="inspect-order"]').forEach((row) => {
    row.addEventListener('click', () => setSelectedOrder(row.dataset.id));
  });

  // 3D mouse-tracking tilt on Treasury card + magnetic CTA + money count-up tweens
  attachCardTilt(container.querySelector('#ov-treasury-card'), 8, 11);
  attachMagneticCta(container.querySelector('#ov-open-studio-btn'));
  tweenMoneyElements(container, formatMoney);

  // Chart point hover tooltips anchored above hovered point
  const tooltip = container.querySelector('#rev-chart-tooltip');
  const wrap = container.querySelector('.chart-wrap');
  if (tooltip && wrap) {
    container.querySelectorAll('.chart-hit').forEach((node) => {
      node.addEventListener('mouseenter', () => {
        const label = node.dataset.label;
        const rev = Number(node.dataset.rev);
        const orders = node.dataset.orders;
        tooltip.innerHTML = `
          <div style="font-weight:700;margin-bottom:2px;">${escapeHtml(label)}</div>
          <div style="color:var(--accent-light);font-weight:700;">${formatMoney(rev)}</div>
          <div style="opacity:0.75;font-size:11px;">${escapeHtml(orders)} completed orders</div>
        `;
        const wrapRect = wrap.getBoundingClientRect();
        const dotRect = node.getBoundingClientRect();
        const rawLeft = dotRect.left - wrapRect.left + dotRect.width / 2 - 72;
        const clampedLeft = Math.max(8, Math.min(wrapRect.width - 156, rawLeft));
        const rawTop = dotRect.top - wrapRect.top - 74;
        const clampedTop = Math.max(4, rawTop);
        tooltip.style.right = 'auto';
        tooltip.style.left = `${clampedLeft.toFixed(0)}px`;
        tooltip.style.top = `${clampedTop.toFixed(0)}px`;
        tooltip.classList.add('is-visible');
      });
      node.addEventListener('mouseleave', () => {
        tooltip.classList.remove('is-visible');
      });
    });
  }
}
