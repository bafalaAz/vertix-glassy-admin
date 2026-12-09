// Lightweight celebration confetti burst (for promo code application & completed checkout)

export function burstConfetti() {
  const canvas = document.getElementById('gp-confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.scale(dpr, dpr);

  const colors = ['#3fc4ae', '#14917f', '#f57d4c', '#5aa7ff', '#b18cff', '#fbbf24', '#ffffff'];
  const pieces = Array.from({ length: 72 }, () => {
    const angle = (Math.random() * Math.PI * 1.4) - Math.PI * 1.2;
    const speed = 5 + Math.random() * 10;
    return {
      x: w * (0.45 + Math.random() * 0.2),
      y: h * 0.48,
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 6,
      vy: Math.sin(angle) * speed - 4,
      size: 5 + Math.random() * 6,
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 14,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
    };
  });

  let frame = 0;
  function tick() {
    frame += 1;
    ctx.clearRect(0, 0, w, h);
    let alive = false;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= 0.012;
      if (p.life > 0 && p.y < h + 40) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
        ctx.restore();
      }
    }
    if (alive && frame < 140) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, w, h);
    }
  }
  requestAnimationFrame(tick);
}
