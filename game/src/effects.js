// effects.js — damage numbers that land, ember particles, screen shake and
// the little banner that announces a turn. Pure juice, no rules.
export function newEffects() {
  return { floaters: [], particles: [], shake: 0, banner: null, bannerT: 0 };
}

export function spawnFloater(fx, x, y, text, color, big) {
  fx.floaters.push({ x, y, text, color, big: !!big, t: 0, life: big ? 2.4 : 1.7 });
}

export function spawnBurst(fx, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * 6.283;
    const speed = 40 + Math.random() * 190;
    fx.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      t: 0, life: 0.5 + Math.random() * 0.7, color, size: 2 + Math.random() * 4,
    });
  }
}

export function showBanner(fx, text) { fx.banner = text; fx.bannerT = 0; }
export function addShake(fx, amount) { fx.shake = Math.min(14, fx.shake + amount); }

export function updateEffects(fx, dt) {
  for (const f of fx.floaters) { f.t += dt; f.y -= dt * 46; }
  fx.floaters = fx.floaters.filter((f) => f.t < f.life);
  for (const p of fx.particles) {
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
  }
  fx.particles = fx.particles.filter((p) => p.t < p.life);
  fx.shake = Math.max(0, fx.shake - dt * 42);
  if (fx.banner) { fx.bannerT += dt; if (fx.bannerT > 1.5) fx.banner = null; }
}

export function drawEffects(ctx, fx) {
  for (const p of fx.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of fx.floaters) {
    const pop = f.t < 0.16 ? 0.6 + (f.t / 0.16) * 0.55 : 1.15 - Math.min(0.15, (f.t - 0.16) * 0.2);
    const size = (f.big ? 54 : 34) * pop;
    ctx.globalAlpha = f.t > f.life - 0.4 ? Math.max(0, (f.life - f.t) / 0.4) : 1;
    ctx.font = `bold ${size}px Georgia, serif`;
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,12,6,0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  if (fx.banner) {
    const a = fx.bannerT < 0.2 ? fx.bannerT / 0.2 : fx.bannerT > 1.15 ? Math.max(0, (1.5 - fx.bannerT) / 0.35) : 1;
    ctx.globalAlpha = a * 0.92;
    ctx.fillStyle = '#241407';
    ctx.fillRect(340, 300, 600, 74);
    ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 2; ctx.strokeRect(340, 300, 600, 74);
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 38px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(fx.banner, 640, 350);
    ctx.globalAlpha = 1;
  }
}
