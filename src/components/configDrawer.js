// Quick Live Configuration Slide-Over Drawer (accessible from any screen)

import { icon } from '../icons.js';
import { BACKDROPS } from '../data/seed.js';
import {
  escapeHtml,
  resetAllConfig,
  setView,
  toggleConfigDrawer,
  updateConfig,
} from '../store.js';

export function renderConfigDrawer(state) {
  const root = document.getElementById('drawer-root');
  if (!root) return;

  if (!state.configDrawerOpen) {
    root.innerHTML = '';
    return;
  }

  const cfg = state.config;

  root.innerHTML = `
    <div class="gp-overlay" id="cfg-drawer-overlay" role="dialog" aria-modal="true" aria-label="Quick Glass & Checkout Configurator">
      <aside class="gp-drawer">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <h2 style="font-family:var(--font-display);font-size:19px;font-weight:700;">Quick configurator</h2>
            <p style="font-size:12px;color:var(--ink-muted);">Live-adjust glass optics & checkout settings</p>
          </div>
          <button type="button" class="g-pill g-pill-sm" id="btn-close-drawer" aria-label="Close configurator">
            ${icon('x')}
          </button>
        </div>

        <div class="g-subcard" style="display:flex;flex-direction:column;gap:10px;">
          <span class="g-label">Accent palette</span>
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div class="g-swatches">
              ${['lagoon', 'ember', 'ocean', 'violet', 'onyx']
                .map(
                  (t) => `<button type="button" class="g-swatch ${cfg.theme === t ? 'is-active' : ''}" data-swatch="${t}" data-dr-theme="${t}" aria-label="${t}"></button>`
                )
                .join('')}
            </div>
            <span style="font-size:12px;font-weight:700;text-transform:capitalize;">${escapeHtml(cfg.theme)}</span>
          </div>
        </div>

        <div class="g-subcard" style="display:flex;flex-direction:column;gap:10px;">
          <span class="g-label">Glass mode & backdrop</span>
          <div class="g-segmented" style="width:100%;">
            <button type="button" class="g-seg-btn ${cfg.surface === 'warm' ? 'is-active' : ''}" style="flex:1;" data-dr-surface="warm">Warm Light</button>
            <button type="button" class="g-seg-btn ${cfg.surface === 'dark' ? 'is-active' : ''}" style="flex:1;" data-dr-surface="dark">Smoked Dark</button>
          </div>
          <div class="backdrop-grid">
            ${BACKDROPS.map(
              (b) => `
              <button
                type="button"
                class="backdrop-card ${cfg.backdrop === b.id ? 'is-active' : ''}"
                style="background-image:url('${b.url}');height:62px;"
                data-dr-backdrop="${b.id}"
                data-dr-rec="${b.recommendedSurface}"
              >
                <span>${escapeHtml(b.name)}</span>
              </button>
            `
            ).join('')}
          </div>
        </div>

        <div class="g-subcard" style="display:flex;flex-direction:column;gap:12px;">
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:5px;">
              <span>Backdrop blur</span>
              <span style="font-family:var(--font-mono);">${cfg.blurPx}px</span>
            </div>
            <input type="range" class="g-range" id="dr-blur" min="10" max="44" step="2" value="${cfg.blurPx}" />
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:5px;">
              <span>Frost opacity</span>
              <span style="font-family:var(--font-mono);">${cfg.frostLevel}%</span>
            </div>
            <input type="range" class="g-range" id="dr-frost" min="18" max="58" step="2" value="${cfg.frostLevel}" />
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:5px;">
              <span>Checkout tax rate</span>
              <span style="font-family:var(--font-mono);">${cfg.taxRate}%</span>
            </div>
            <input type="range" class="g-range" id="dr-tax" min="0" max="20" step="0.5" value="${cfg.taxRate}" />
          </div>
        </div>

        <div class="g-list">
          <div class="g-subcard" style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:12.5px;font-weight:600;">Cursor spotlight glow</span>
            <button type="button" class="g-switch ${cfg.spotlight ? 'is-on' : ''}" data-dr-toggle="spotlight"></button>
          </div>
          <div class="g-subcard" style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:12.5px;font-weight:600;">Ambient color orbs</span>
            <button type="button" class="g-switch ${cfg.ambientOrbs ? 'is-on' : ''}" data-dr-toggle="ambientOrbs"></button>
          </div>
          <div class="g-subcard" style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:12.5px;font-weight:600;">Compact density</span>
            <button type="button" class="g-switch ${cfg.density === 'compact' ? 'is-on' : ''}" id="dr-density"></button>
          </div>
        </div>

        <div style="margin-top:auto;display:flex;flex-direction:column;gap:8px;padding-top:10px;">
          <button type="button" class="g-btn-primary" id="dr-open-studio">
            ${icon('sliders')}
            <span>Full Configuration Studio</span>
          </button>
          <button type="button" class="g-pill" style="justify-content:center;" id="dr-reset">
            ${icon('refresh')}
            <span>Restore Defaults</span>
          </button>
        </div>
      </aside>
    </div>
  `;

  root.querySelector('#btn-close-drawer')?.addEventListener('click', () => toggleConfigDrawer(false));
  root.querySelector('#cfg-drawer-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'cfg-drawer-overlay') toggleConfigDrawer(false);
  });

  root.querySelectorAll('[data-dr-theme]').forEach((b) => {
    b.addEventListener('click', () => updateConfig({ theme: b.dataset.drTheme }));
  });
  root.querySelectorAll('[data-dr-surface]').forEach((b) => {
    b.addEventListener('click', () => updateConfig({ surface: b.dataset.drSurface }));
  });
  root.querySelectorAll('[data-dr-backdrop]').forEach((b) => {
    b.addEventListener('click', () =>
      updateConfig({ backdrop: b.dataset.drBackdrop, surface: b.dataset.drRec })
    );
  });
  root.querySelector('#dr-blur')?.addEventListener('input', (e) => {
    updateConfig({ blurPx: Number(e.target.value) });
  });
  root.querySelector('#dr-frost')?.addEventListener('input', (e) => {
    updateConfig({ frostLevel: Number(e.target.value) });
  });
  root.querySelector('#dr-tax')?.addEventListener('input', (e) => {
    updateConfig({ taxRate: Number(e.target.value) });
  });
  root.querySelectorAll('[data-dr-toggle]').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.drToggle;
      updateConfig({ [k]: !state.config[k] });
    });
  });
  root.querySelector('#dr-density')?.addEventListener('click', () => {
    updateConfig({ density: state.config.density === 'compact' ? 'comfortable' : 'compact' });
  });
  root.querySelector('#dr-open-studio')?.addEventListener('click', () => {
    toggleConfigDrawer(false);
    setView('config');
  });
  root.querySelector('#dr-reset')?.addEventListener('click', () => resetAllConfig());
}
