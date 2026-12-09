// Reusable Motion Physics Helpers (3D Tilt + Glare, Magnetic CTA + Ripple, Money Count-Up, Word Split)

import { escapeHtml } from './store.js';

/**
 * Splits a headline into staggered `.co-word` spans matching Glassy Checkout v2's `wordIn` blur-rise
 */
export function splitWords(text, baseDelayOffset = 0) {
  return String(text || '')
    .split(/\s+/)
    .filter(Boolean)
    .map(
      (word, idx) =>
        `<span class="co-word-wrap"><span class="co-word" style="--i:${idx + baseDelayOffset};">${escapeHtml(word)}</span></span>`
    )
    .join(' ');
}

/**
 * Attaches real-time 3D mouse-tracking tilt (--rx, --ry) and specular glare (--gx, --gy)
 */
export function attachCardTilt(wrapperEl, maxRx = 9, maxRy = 12) {
  if (!wrapperEl) return;
  const onEnter = () => wrapperEl.classList.add('live');
  const onMove = (e) => {
    const rect = wrapperEl.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const rx = ((0.5 - py) * 2 * maxRx).toFixed(2);
    const ry = ((px - 0.5) * 2 * maxRy).toFixed(2);
    wrapperEl.style.setProperty('--rx', `${rx}deg`);
    wrapperEl.style.setProperty('--ry', `${ry}deg`);
    wrapperEl.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    wrapperEl.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };
  const onLeave = () => {
    wrapperEl.classList.remove('live');
    wrapperEl.style.setProperty('--rx', '0deg');
    wrapperEl.style.setProperty('--ry', '0deg');
  };

  wrapperEl.addEventListener('pointerenter', onEnter);
  wrapperEl.addEventListener('pointermove', onMove);
  wrapperEl.addEventListener('pointerleave', onLeave);
}

/**
 * Attaches magnetic cursor pull (--tx, --ty) and click ripple wave to primary CTA buttons
 */
export function attachMagneticCta(btnEl) {
  if (!btnEl) return;
  btnEl.addEventListener('pointermove', (e) => {
    const rect = btnEl.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 10;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 6;
    btnEl.style.setProperty('--tx', `${dx.toFixed(1)}px`);
    btnEl.style.setProperty('--ty', `${dy.toFixed(1)}px`);
  });
  btnEl.addEventListener('pointerleave', () => {
    btnEl.style.setProperty('--tx', '0px');
    btnEl.style.setProperty('--ty', '0px');
  });
  btnEl.addEventListener('pointerdown', (e) => {
    const rect = btnEl.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'co-ripple';
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    btnEl.appendChild(ripple);
    setTimeout(() => ripple.remove(), 750);
  });
}

/**
 * Smooth requestAnimationFrame money count-up tween (420ms quintic ease-out)
 */
const prevNumericValues = new Map();

export function tweenMoneyElements(root, formatFn) {
  if (!root) return;
  root.querySelectorAll('[data-tween-usd]').forEach((el) => {
    const key = el.dataset.tweenKey || '';
    const target = Number(el.dataset.tweenUsd);
    const showCode = el.dataset.tweenCode === 'true';
    const prefix = el.dataset.tweenPrefix || '';
    if (!key || Number.isNaN(target)) return;

    const from = prevNumericValues.has(key) ? prevNumericValues.get(key) : target;
    prevNumericValues.set(key, target);

    if (Math.abs(target - from) < 0.005) return;

    const start = performance.now();
    const duration = 420;
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = from + (target - from) * eased;
      el.textContent = `${prefix}${formatFn(val, showCode)}`;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${formatFn(target, showCode)}`;
      }
    }
    requestAnimationFrame(step);
  });
}

/**
 * Triggers the pulsing `.co-spot` accent halo on a target section card
 */
export function triggerSpotlightRing(el) {
  if (!el) return;
  el.classList.remove('co-spot');
  void el.offsetWidth;
  el.classList.add('co-spot');
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => el.classList.remove('co-spot'), 1550);
}
