// Frosted Glass Order Receipt & Fulfillment Inspector Modal

import { icon } from '../icons.js';
import {
  escapeHtml,
  formatMoney,
  setSelectedOrder,
  updateOrderStatus,
} from '../store.js';

export function renderOrderModal(state) {
  const root = document.getElementById('modal-root');
  if (!root) return;

  if (!state.selectedOrderId) {
    root.innerHTML = '';
    return;
  }

  const order = state.orders.find((o) => o.id === state.selectedOrderId);
  if (!order) {
    root.innerHTML = '';
    return;
  }

  root.innerHTML = `
    <div class="gp-modal-wrap" id="order-modal-overlay" role="dialog" aria-modal="true" aria-label="Order receipt ${escapeHtml(order.id)}">
      <div class="gp-modal">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:18px;">
          <div>
            <span class="g-badge g-badge-accent" style="font-family:var(--font-mono);margin-bottom:6px;">${escapeHtml(order.id)}</span>
            <h2 style="font-family:var(--font-display);font-size:21px;font-weight:700;">${escapeHtml(order.customer)}</h2>
            <p style="font-size:12.5px;color:var(--ink-muted);">${escapeHtml(order.email)} · ${escapeHtml(order.date)}</p>
          </div>
          <button type="button" class="g-pill g-pill-sm" id="btn-close-order-modal" aria-label="Close modal">
            ${icon('x')}
          </button>
        </div>

        <div class="g-list" style="margin-bottom:18px;">
          <div class="g-subcard">
            <div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:4px;">Order items (${order.itemCount})</div>
            <div style="font-weight:600;font-size:14px;">${escapeHtml(order.itemsSummary)}</div>
          </div>

          <div class="g-subcard" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <div style="font-size:11.5px;color:var(--ink-muted);">Payment rail</div>
              <div style="font-weight:600;margin-top:2px;">${escapeHtml(order.method)} ···· ${escapeHtml(order.cardLast4)}</div>
            </div>
            <div>
              <div style="font-size:11.5px;color:var(--ink-muted);">Promo applied</div>
              <div style="font-weight:600;margin-top:2px;">${order.promoCode ? escapeHtml(order.promoCode) : 'None'}</div>
            </div>
          </div>

          <div class="g-subcard" style="display:flex;flex-direction:column;gap:8px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;">
              <span style="color:var(--ink-secondary);">Subtotal</span>
              <span>${formatMoney(order.subtotal)}</span>
            </div>
            ${
              order.discount > 0
                ? `<div style="display:flex;justify-content:space-between;color:var(--ok-text);font-weight:600;">
                    <span>Discount (${escapeHtml(order.promoCode || 'Promo')})</span>
                    <span>-${formatMoney(order.discount)}</span>
                  </div>`
                : ''
            }
            <div style="display:flex;justify-content:space-between;">
              <span style="color:var(--ink-secondary);">Tax</span>
              <span>${formatMoney(order.tax)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--divider);font-weight:700;font-size:15px;">
              <span>Total Settled</span>
              <span>${formatMoney(order.total, true)}</span>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="font-size:12px;font-weight:600;color:var(--ink-muted);">Update fulfillment status</div>
          <div style="display:grid;grid-template-columns:repeat(4, 1fr);gap:8px;">
            ${['Paid', 'Processing', 'Shipped', 'Refunded']
              .map(
                (st) => `
                <button
                  type="button"
                  class="g-pill ${order.status === st ? 'g-pill-dark' : ''}"
                  style="justify-content:center;padding:8px 10px;font-size:12px;"
                  data-modal-status="${st}"
                >
                  ${st}
                </button>
              `
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#btn-close-order-modal')?.addEventListener('click', () => setSelectedOrder(null));
  root.querySelector('#order-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'order-modal-overlay') setSelectedOrder(null);
  });
  root.querySelectorAll('[data-modal-status]').forEach((btn) => {
    btn.addEventListener('click', () => updateOrderStatus(order.id, btn.dataset.modalStatus));
  });
}
