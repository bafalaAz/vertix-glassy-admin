// Cross-Platform App Install & Public Review Share Modal
// Supports 1-click PWA Install (Chrome/Edge macOS/Win/Linux/Android), iPhone Safari Add-to-Home-Screen,
// Native Desktop/Mobile Builds links, and Share Link for Manager Review

import { icon } from '../icons.js';
import { escapeHtml, pushToast } from '../store.js';

let deferredPrompt = null;
let modalOpen = false;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const badge = document.getElementById('btn-app-install');
  if (badge) badge.classList.add('can-install');
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  pushToast('Vertix Admin installed as a standalone app!');
  closeInstallModal();
});

function detectPlatform() {
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'iOS';
  }
  if (/Android/i.test(ua)) return 'Android';
  if (/Mac/i.test(ua)) return 'macOS';
  if (/Win/i.test(ua)) return 'Windows';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Web';
}

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    Boolean(window.vertixDesktop)
  );
}

export function openInstallModal() {
  modalOpen = true;
  renderInstallModal();
}

export function closeInstallModal() {
  modalOpen = false;
  const root = document.getElementById('install-modal-root');
  if (root) root.innerHTML = '';
}

export function renderInstallModal() {
  const root = document.getElementById('install-modal-root');
  if (!root) return;
  if (!modalOpen) {
    root.innerHTML = '';
    return;
  }

  const platform = detectPlatform();
  const installed = isStandalone();
  const shareUrl = window.location.href;
  const canNativeInstall = Boolean(deferredPrompt);

  root.innerHTML = `
    <div class="gp-modal-wrap" id="install-modal-overlay" role="dialog" aria-modal="true" aria-label="Install Vertix Admin App">
      <div class="gp-modal" style="max-width:600px;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="./assets/icons/icon-192.png" alt="Vertix Admin icon" style="width:46px;height:46px;border-radius:12px;box-shadow:0 8px 18px -6px rgba(var(--accent-rgb),0.5);" />
            <div>
              <h2 style="font-family:var(--font-display);font-size:20px;font-weight:700;">Get Vertix App & Share</h2>
              <p style="font-size:12.5px;color:var(--ink-muted);">Detected device: <strong>${escapeHtml(platform)}</strong> ${installed ? '· Running as App' : '· Browser mode'}</p>
            </div>
          </div>
          <button type="button" class="g-pill g-pill-sm" id="btn-close-install" aria-label="Close">
            ${icon('x')}
          </button>
        </div>

        <!-- Primary Action: Instant Install or iPhone Guide -->
        <div class="g-subcard" style="margin-bottom:14px;display:flex;flex-direction:column;gap:10px;">
          ${
            installed
              ? `<div style="display:flex;align-items:center;gap:8px;color:var(--ok-text);font-weight:700;font-size:13.5px;">
                  ${icon('check')}
                  <span>Already running in standalone App mode!</span>
                </div>`
              : canNativeInstall
              ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                  <div>
                    <div style="font-weight:700;font-size:14px;">Instant 1-Click Install (${escapeHtml(platform)})</div>
                    <div style="font-size:12px;color:var(--ink-muted);">Adds Vertix Admin to your Dock / Start Menu / Home Screen with offline support</div>
                  </div>
                  <button type="button" class="g-btn-primary is-inline" id="btn-trigger-pwa-install">
                    ${icon('download')}
                    <span>Install App Now</span>
                  </button>
                </div>`
              : platform === 'iOS'
              ? `<div>
                  <div style="font-weight:700;font-size:14px;margin-bottom:4px;">Install on iPhone / iPad (2 steps)</div>
                  <ol style="padding-left:18px;font-size:12.5px;color:var(--ink-secondary);line-height:1.6;">
                    <li>Tap Safari's <strong>Share</strong> button at the bottom of your screen.</li>
                    <li>Scroll down and tap <strong>Add to Home Screen</strong> → <strong>Add</strong>.</li>
                  </ol>
                </div>`
              : `<div>
                  <div style="font-weight:700;font-size:14px;margin-bottom:4px;">Install as Standalone App on ${escapeHtml(platform)}</div>
                  <p style="font-size:12.5px;color:var(--ink-secondary);line-height:1.5;">
                    Open the public HTTPS link in Chrome, Edge, Brave, or Safari and click the <strong>Install App</strong> icon in the address bar (or <em>File → Add to Dock</em> on macOS Safari).
                  </p>
                </div>`
          }
        </div>

        <!-- All 6 Supported Platforms Overview -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(145px, 1fr));gap:9px;margin-bottom:14px;">
          ${[
            ['macOS', '.dmg + Safari Dock', 'https://github.com/bafalaAz/vertix-glassy-admin/releases/latest'],
            ['Windows', '.exe NSIS + Edge PWA', 'https://github.com/bafalaAz/vertix-glassy-admin/releases/latest'],
            ['Linux', '.AppImage / .deb', 'https://github.com/bafalaAz/vertix-glassy-admin/releases/latest'],
            ['Android', '.apk + Chrome PWA', 'https://github.com/bafalaAz/vertix-glassy-admin/releases/latest'],
            ['iPhone / iOS', 'Xcode + Safari App', 'https://github.com/bafalaAz/vertix-glassy-admin/releases/latest'],
            ['Webpage', 'Public HTTPS Review', 'https://bafalaaz.github.io/vertix-glassy-admin/'],
          ]
            .map(
              ([os, fmt, href]) => `
              <a href="${href}" target="_blank" rel="noopener noreferrer" class="g-subcard" style="padding:10px 11px;display:block;transition:transform 0.16s ease, background 0.16s ease;">
                <div style="font-weight:700;font-size:12.5px;display:flex;align-items:center;justify-content:space-between;">
                  <span>${os}</span>
                  <span style="width:7px;height:7px;border-radius:50%;background:var(--ok-dot);"></span>
                </div>
                <div style="font-size:11px;color:var(--ink-muted);margin-top:3px;">${fmt}</div>
              </a>
            `
            )
            .join('')}
        </div>

        <div style="margin-bottom:14px;">
          <a href="https://github.com/bafalaAz/vertix-glassy-admin/releases/latest" target="_blank" rel="noopener noreferrer" class="g-btn-primary" style="text-decoration:none;">
            ${icon('download')}
            <span>Download Native Installers (macOS / Win / Linux / Android)</span>
            ${icon('arrowUpRight')}
          </a>
        </div>

        <!-- Share Link with Manager -->
        <div class="g-subcard" style="display:flex;flex-direction:column;gap:8px;">
          <div style="font-size:12px;font-weight:700;">Share review link with your manager</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" class="g-input" style="flex:1;height:38px;font-family:var(--font-mono);font-size:12px;min-width:180px;" value="${escapeHtml(shareUrl)}" readonly id="share-url-input" />
            <button type="button" class="g-pill" style="height:38px;" id="btn-copy-share-url">
              ${icon('copy')}
              <span>Copy Link</span>
            </button>
            ${
              navigator.share
                ? `<button type="button" class="g-pill g-pill-dark" style="height:38px;" id="btn-native-share">
                    ${icon('external')}
                    <span>Share</span>
                  </button>`
                : ''
            }
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#btn-close-install')?.addEventListener('click', closeInstallModal);
  root.querySelector('#install-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'install-modal-overlay') closeInstallModal();
  });

  root.querySelector('#btn-trigger-pwa-install')?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      pushToast('Installing Vertix Admin…');
    }
    deferredPrompt = null;
    renderInstallModal();
  });

  root.querySelector('#btn-copy-share-url')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      pushToast('Review link copied to clipboard');
    } catch {
      const inp = root.querySelector('#share-url-input');
      inp?.select();
      pushToast('Selected URL — press Ctrl/Cmd+C to copy');
    }
  });

  root.querySelector('#btn-native-share')?.addEventListener('click', async () => {
    try {
      await navigator.share({
        title: 'Vertix Glassy Admin Dashboard & Checkout v2',
        text: 'Preview the frosted-glass Vertix Admin Dashboard and live Checkout v2 studio:',
        url: shareUrl,
      });
    } catch {
      // User dismissed share sheet
    }
  });
}
