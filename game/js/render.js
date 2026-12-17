// Panel rendering: backdrop, items, found markers, hint pulse, particles.
import { PAINTERS } from './painters.js';

export function drawPanel(ctx, scene, items, fx, now) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 560, 420); ctx.clip();
  if (fx.shake > 0) {
    const m = fx.shake * 7;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  scene.backdrop(ctx);
  for (const it of items) if (!it.hidden) PAINTERS[it.t](ctx, it);

  // Hint: a soft pulsing ring around one unfound difference.
  if (fx.hint && now < fx.hint.until) {
    const p = 1 + Math.sin(now / 130) * 0.16;
    ring(ctx, fx.hint.x, fx.hint.y, fx.hint.r * p, '#ffd166', 4, 0.95);
    ring(ctx, fx.hint.x, fx.hint.y, fx.hint.r * p + 9, '#ffd166', 2, 0.45);
  }
  // Found markers: satisfying double ring with a check, popping in.
  for (const d of fx.diffs) {
    if (!d.found) continue;
    const age = Math.min(1, (now - d.foundAt) / 260);
    const pop = 1 + Math.sin(age * Math.PI) * 0.28;
    ring(ctx, d.x, d.y, d.r * pop, '#06d6a0', 5, 1);
    ring(ctx, d.x, d.y, d.r * pop + 6, '#ffffff', 2, 0.75);
    ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x - 11, d.y + 1); ctx.lineTo(d.x - 3, d.y + 9); ctx.lineTo(d.x + 13, d.y - 10);
    ctx.stroke();
  }
  // Wrong-click crosses fade out.
  for (const w of fx.wrong) {
    const a = Math.max(0, 1 - (now - w.at) / 650);
    if (a <= 0) continue;
    ctx.strokeStyle = `rgba(239,71,111,${a})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w.x - 14, w.y - 14); ctx.lineTo(w.x + 14, w.y + 14);
    ctx.moveTo(w.x + 14, w.y - 14); ctx.lineTo(w.x - 14, w.y + 14);
    ctx.stroke();
  }
  // Celebration particles.
  for (const p of fx.particles) {
    const t = (now - p.at) / 750;
    if (t > 1) continue;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t * 90, p.y + p.vy * t * 90 + t * t * 46, p.r * (1 - t * 0.5), 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function ring(ctx, x, y, r, colour, width, alpha) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = colour; ctx.lineWidth = width;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
}

export function burst(fx, x, y) {
  const colours = ['#ffd166', '#06d6a0', '#4cc9f0', '#ef476f', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 0.35 + Math.random() * 0.85;
    fx.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.35,
      r: 2.5 + Math.random() * 3.5, colour: colours[i % colours.length], at: performance.now(),
    });
  }
}
