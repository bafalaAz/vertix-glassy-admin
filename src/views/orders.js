// Orders & Transactions Manager — Search, Filters, Status Cycling, Receipt Modal & CSV Export

import { icon } from '../icons.js';
import { splitWords } from '../motion.js';
import {
  escapeHtml,
  formatMoney,
  notify,
  pushToast,
  setSelectedOrder,
  setView,
  updateOrderStatus,
} from '../store.js';

function statusBadgeClass(status) {
  switch (status) {
    case 'Paid': return 'g-badge-ok';
    case 'Shipped': return 'g-badge-accent';
    case 'Processing': return 'g-badge-warn';
    case 'Refunded': return 'g-badge-danger';
    default: return 'g-badge-info';
  }
}

export function renderOrders(state) {
  const q = state.orderSearch.trim().toLowerCase();
  const filtered = state.orders.filter((o) => {
    const matchStatus =
      state.orderStatusFilter === 'All' || o.status === state.orderStatusFilter;
    const matchMethod =
      state.orderMethodFilter === 'All' || o.method === state.orderMethodFilter;
    const matchQuery =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customer.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      o.itemsSummary.toLowerCase().includes(q) ||
      (o.promoCode && o.promoCode.toLowerCase().includes(q));
    return matchStatus && matchMethod && matchQuery;
  });

  const settledTotal = filtered
    .filter((o) => o.status !== 'Refunded')
    .reduce((s, o) => s + o.total, 0);

  return `
    <header class="g-panel-header">
      <div class="g-panel-title-wrap">
        <h1>${splitWords('Orders & settlements')}</h1>
        <p class="g-panel-subtitle rv" style="--i:1;">
          <span>${filtered.length} matching order${filtered.length === 1 ? '' : 's'}</span>
          <span>·</span>
          <span>${formatMoney(settledTotal, true)} net settled</span>
        </p>
      </div>
      <div class="g-header-pills">
        <button type="button" class="g-pill" id="btn-export-csv">
          ${icon('download')}
          <span>Export CSV</span>
        </button>
        <button type="button" class="g-pill g-pill-dark" data-action="go-checkout">
          ${icon('plus')}
          <span>New Test Order</span>
        </button>
      </div>
    </header>

    <section class="g-card anim-card" style="--d:60ms;display:flex;flex-direction:column;gap:16px;">
      <!-- Search & Filter Toolbar -->
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div class="g-input-wrap" style="flex:1;min-width:220px;max-width:360px;">
          <span class="g-input-icon">${icon('search')}</span>
          <input
            type="search"
            id="orders-search"
            class="g-input has-icon"
            placeholder="Search ID, customer, item, promo..."
            value="${escapeHtml(state.orderSearch)}"
          />
        </div>

        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <div class="g-segmented" role="tablist" aria-label="Filter by status">
            ${['All', 'Paid', 'Processing', 'Shipped', 'Refunded']
              .map(
                (st) => `<button type="button" class="g-seg-btn ${state.orderStatusFilter === st ? 'is-active' : ''}" data-filter-status="${st}">${st}</button>`
              )
              .join('')}
          </div>

          <div class="g-segmented" role="tablist" aria-label="Filter by payment method">
            ${['All', 'Card', 'Face ID', 'Bank']
              .map(
                (m) => `<button type="button" class="g-seg-btn ${state.orderMethodFilter === m ? 'is-active' : ''}" data-filter-method="${m}">${m}</button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Orders Table -->
      <div class="g-table-wrap">
        <table class="g-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Payment</th>
              <th>Promo</th>
              <th>Total</th>
              <th>Status</th>
              <th>Quick Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              filtered.length
                ? filtered
                    .map((o) => {
                      const initials = o.customer
                        .split(' ')
                        .map((w) => w[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();
                      const nextAction =
                        o.status === 'Paid'
                          ? ['Processing', 'Start Pack']
                          : o.status === 'Processing'
                          ? ['Shipped', 'Mark Shipped']
                          : o.status === 'Shipped'
                          ? ['Refunded', 'Refund']
                          : ['Paid', 'Restore'];
                      return `
                        <tr data-inspect-order="${escapeHtml(o.id)}">
                          <td>
                            <div style="font-family:var(--font-mono);font-weight:700;">${escapeHtml(o.id)}</div>
                            <div style="font-size:11px;color:var(--ink-muted);">${escapeHtml(o.date)}</div>
                          </td>
                          <td>
                            <div style="display:flex;align-items:center;gap:9px;">
                              <span class="g-avatar">${initials}</span>
                              <div>
                                <div style="font-weight:600;">${escapeHtml(o.customer)}</div>
                                <div style="font-size:11px;color:var(--ink-muted);">${escapeHtml(o.email)}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style="font-weight:500;max-width:210px;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(o.itemsSummary)}</div>
                            <div style="font-size:11px;color:var(--ink-muted);">${o.itemCount} item${o.itemCount > 1 ? 's' : ''}</div>
                          </td>
                          <td>
                            <span style="display:inline-flex;align-items:center;gap:5px;font-weight:600;font-size:12px;">
                              ${o.method === 'Face ID' ? icon('scanFace') : o.method === 'Bank' ? icon('landmark') : icon('creditCard')}
                              ${escapeHtml(o.method)} ··${escapeHtml(o.cardLast4)}
                            </span>
                          </td>
                          <td>
                            ${
                              o.promoCode
                                ? `<span class="g-badge g-badge-accent" style="font-family:var(--font-mono);">${escapeHtml(o.promoCode)}</span>`
                                : '<span style="color:var(--ink-faint);font-size:12px;">—</span>'
                            }
                          </td>
                          <td style="font-weight:700;">${formatMoney(o.total)}</td>
                          <td>
                            <span class="g-badge ${statusBadgeClass(o.status)}">
                              <span class="g-badge-dot"></span>
                              ${escapeHtml(o.status)}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              class="g-pill g-pill-sm"
                              data-cycle-order="${escapeHtml(o.id)}"
                              data-next-status="${nextAction[0]}"
                            >
                              ${nextAction[1]}
                            </button>
                          </td>
                        </tr>
                      `;
                    })
                    .join('')
                : `<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--ink-muted);">No orders match your current filters.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function bindOrdersEvents(container, state) {
  const search = container.querySelector('#orders-search');
  if (search) {
    search.addEventListener('input', (e) => {
      state.orderSearch = e.target.value;
      const pos = e.target.selectionStart;
      notify();
      const nextInput = document.getElementById('orders-search');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
    });
  }

  container.querySelectorAll('[data-filter-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.orderStatusFilter = btn.dataset.filterStatus;
      notify();
    });
  });

  container.querySelectorAll('[data-filter-method]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.orderMethodFilter = btn.dataset.filterMethod;
      notify();
    });
  });

  container.querySelectorAll('[data-cycle-order]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      updateOrderStatus(btn.dataset.cycleOrder, btn.dataset.nextStatus);
    });
  });

  container.querySelectorAll('[data-inspect-order]').forEach((row) => {
    row.addEventListener('click', () => setSelectedOrder(row.dataset.inspectOrder));
  });

  container.querySelector('[data-action="go-checkout"]')?.addEventListener('click', () => {
    setView('checkout');
  });

  container.querySelector('#btn-export-csv')?.addEventListener('click', () => {
    const headers = ['Order ID', 'Date', 'Customer', 'Email', 'Items', 'Method', 'Promo', 'Total USD', 'Status'];
    const rows = state.orders.map((o) => [
      o.id,
      o.date,
      o.customer,
      o.email,
      `"${o.itemsSummary.replace(/"/g, '""')}"`,
      o.method,
      o.promoCode || '',
      o.total.toFixed(2),
      o.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vertix-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`Exported ${state.orders.length} orders to CSV`);
  });
}
