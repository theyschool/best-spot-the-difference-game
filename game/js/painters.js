// Primitive painters: every scene element is drawn from code, centred on (x, y)
// and scaled by s. Each painter takes (ctx, item) where item carries colours
// c (main), c2 (accent) and a stable seed for tiny per-item variation.

const TAU = Math.PI * 2;
function circle(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); }
function rect(ctx, x, y, w, h, fill, r = 0) {
  ctx.fillStyle = fill; ctx.beginPath();
  if (r > 0 && ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
// Deterministic pseudo-random from an integer seed, for stable decoration.
export function rng(seed) { let a = seed >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }

export const PAINTERS = {
  sun(ctx, it) {
    const { x, y, s, c } = it;
    ctx.strokeStyle = c; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 26 * s, y + Math.sin(a) * 26 * s);
      ctx.lineTo(x + Math.cos(a) * 38 * s, y + Math.sin(a) * 38 * s);
      ctx.stroke();
    }
    circle(ctx, x, y, 24 * s, c);
    circle(ctx, x - 8 * s, y - 3 * s, 3 * s, '#7a4a12'); circle(ctx, x + 8 * s, y - 3 * s, 3 * s, '#7a4a12');
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.arc(x, y + 3 * s, 9 * s, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  moon(ctx, it) {
    const { x, y, s, c, bg } = it;
    circle(ctx, x, y, 26 * s, c);
    circle(ctx, x + 13 * s, y - 8 * s, 22 * s, bg || '#1b2450');
    circle(ctx, x - 12 * s, y + 8 * s, 4 * s, '#00000022'); circle(ctx, x - 4 * s, y - 14 * s, 3 * s, '#00000022');
  },
  cloud(ctx, it) {
    const { x, y, s, c } = it;
    ellipse(ctx, x, y, 34 * s, 17 * s, c); ellipse(ctx, x - 20 * s, y + 4 * s, 22 * s, 13 * s, c);
    ellipse(ctx, x + 22 * s, y + 4 * s, 24 * s, 14 * s, c); ellipse(ctx, x + 2 * s, y - 10 * s, 22 * s, 15 * s, c);
  },
  star(ctx, it) {
    const { x, y, s, c } = it;
    ctx.fillStyle = c; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 ? 6 : 14) * s, a = (i / 10) * TAU - Math.PI / 2;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  },
  bird(ctx, it) {
    const { x, y, s, c, flip } = it; const f = flip ? -1 : 1;
    ellipse(ctx, x, y, 17 * s, 11 * s, c, -0.25 * f);
    circle(ctx, x + 15 * f * s, y - 8 * s, 8 * s, c);
    tri(ctx, x + 21 * f * s, y - 10 * s, x + 31 * f * s, y - 6 * s, x + 21 * f * s, y - 3 * s, '#f4a259');
    circle(ctx, x + 17 * f * s, y - 10 * s, 2.2 * s, '#222');
    ellipse(ctx, x - 3 * f * s, y - 2 * s, 11 * s, 6 * s, '#00000030', -0.5 * f);
    tri(ctx, x - 15 * f * s, y, x - 28 * f * s, y - 8 * s, x - 26 * f * s, y + 5 * s, c);
  },
  tree(ctx, it) {
    const { x, y, s, c, c2 } = it;
    rect(ctx, x - 6 * s, y + 8 * s, 12 * s, 42 * s, '#7a4a2b', 4 * s);
    circle(ctx, x, y - 22 * s, 34 * s, c); circle(ctx, x - 26 * s, y - 2 * s, 24 * s, c);
    circle(ctx, x + 26 * s, y - 2 * s, 24 * s, c); circle(ctx, x, y - 44 * s, 24 * s, c);
    const r = rng(it.seed || 7);
    for (let i = 0; i < 7; i++) circle(ctx, x + (r() - 0.5) * 66 * s, y - 16 * s + (r() - 0.5) * 52 * s, 4.5 * s, c2);
  },
  pine(ctx, it) {
    const { x, y, s, c, c2 } = it;
    rect(ctx, x - 5 * s, y + 26 * s, 10 * s, 24 * s, '#6b4226', 3 * s);
    tri(ctx, x, y - 62 * s, x - 24 * s, y - 18 * s, x + 24 * s, y - 18 * s, c);
    tri(ctx, x, y - 42 * s, x - 30 * s, y + 4 * s, x + 30 * s, y + 4 * s, c);
    tri(ctx, x, y - 20 * s, x - 36 * s, y + 28 * s, x + 36 * s, y + 28 * s, c);
    if (c2) { const r = rng(it.seed || 3); for (let i = 0; i < 6; i++) circle(ctx, x + (r() - 0.5) * 44 * s, y - 34 * s + r() * 54 * s, 3.4 * s, c2); }
  },
  flower(ctx, it) {
    const { x, y, s, c, c2 } = it;
    line(ctx, x, y + 26 * s, x, y, '#3d8b4f', 4 * s);
    ellipse(ctx, x + 9 * s, y + 16 * s, 9 * s, 4.5 * s, '#4da65f', -0.6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      ellipse(ctx, x + Math.cos(a) * 11 * s, y - 4 * s + Math.sin(a) * 11 * s, 8.5 * s, 8.5 * s, c);
    }
    circle(ctx, x, y - 4 * s, 7 * s, c2);
  },
  mushroom(ctx, it) {
    const { x, y, s, c } = it;
    rect(ctx, x - 8 * s, y, 16 * s, 24 * s, '#f3e5cf', 6 * s);
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y + 2 * s, 24 * s, Math.PI, 0); ctx.closePath(); ctx.fill();
    circle(ctx, x - 11 * s, y - 10 * s, 4.5 * s, '#fff'); circle(ctx, x + 7 * s, y - 16 * s, 5.5 * s, '#fff');
    circle(ctx, x + 14 * s, y - 5 * s, 3.5 * s, '#fff');
  },
  house(ctx, it) {
    const { x, y, s, c, c2 } = it;
    rect(ctx, x - 52 * s, y - 6 * s, 104 * s, 72 * s, c, 4 * s);
    tri(ctx, x - 62 * s, y - 4 * s, x, y - 58 * s, x + 62 * s, y - 4 * s, c2);
    rect(ctx, x + 30 * s, y - 52 * s, 14 * s, 26 * s, '#9b6b4a');
    rect(ctx, x - 13 * s, y + 22 * s, 26 * s, 44 * s, '#7a4a2b', 10 * s);
    circle(ctx, x + 7 * s, y + 45 * s, 3 * s, '#ffd166');
    rect(ctx, x - 42 * s, y + 10 * s, 22 * s, 22 * s, '#bfe9ff', 3 * s);
    rect(ctx, x + 20 * s, y + 10 * s, 22 * s, 22 * s, '#bfe9ff', 3 * s);
    line(ctx, x - 31 * s, y + 10 * s, x - 31 * s, y + 32 * s, '#fff', 3 * s);
    line(ctx, x + 31 * s, y + 10 * s, x + 31 * s, y + 32 * s, '#fff', 3 * s);
  },
  fence(ctx, it) {
    const { x, y, s, c } = it;
    rect(ctx, x - 58 * s, y - 6 * s, 116 * s, 7 * s, c); rect(ctx, x - 58 * s, y + 12 * s, 116 * s, 7 * s, c);
    for (let i = -2; i <= 2; i++) {
      const px = x + i * 26 * s;
      rect(ctx, px - 6 * s, y - 20 * s, 12 * s, 48 * s, c, 3 * s);
      tri(ctx, px - 6 * s, y - 20 * s, px, y - 30 * s, px + 6 * s, y - 20 * s, c);
    }
  },
  balloon(ctx, it) {
    const { x, y, s, c, c2 } = it;
    ellipse(ctx, x, y - 14 * s, 22 * s, 27 * s, c);
    ellipse(ctx, x - 8 * s, y - 24 * s, 7 * s, 12 * s, '#ffffff55', -0.4);
    tri(ctx, x - 5 * s, y + 12 * s, x + 5 * s, y + 12 * s, x, y + 19 * s, c2 || c);
    ctx.strokeStyle = '#00000055'; ctx.lineWidth = 2 * s; ctx.beginPath();
    ctx.moveTo(x, y + 19 * s); ctx.quadraticCurveTo(x + 8 * s, y + 34 * s, x - 2 * s, y + 50 * s); ctx.stroke();
  },
  boat(ctx, it) {
    const { x, y, s, c, c2, flip } = it; const f = flip ? -1 : 1;
    line(ctx, x, y - 52 * s, x, y + 8 * s, '#7a4a2b', 5 * s);
    tri(ctx, x + 4 * f * s, y - 50 * s, x + 4 * f * s, y - 4 * s, x + 38 * f * s, y - 4 * s, c2);
    tri(ctx, x - 4 * f * s, y - 42 * s, x - 4 * f * s, y - 4 * s, x - 28 * f * s, y - 4 * s, '#ffffff');
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x - 46 * s, y + 6 * s); ctx.lineTo(x + 46 * s, y + 6 * s);
    ctx.lineTo(x + 32 * s, y + 28 * s); ctx.lineTo(x - 32 * s, y + 28 * s); ctx.closePath(); ctx.fill();
    rect(ctx, x - 46 * s, y + 2 * s, 92 * s, 7 * s, '#00000033');
  },
  umbrella(ctx, it) {
    const { x, y, s, c, c2 } = it;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? c2 : c; ctx.beginPath();
      ctx.moveTo(x, y - 34 * s);
      ctx.arc(x, y, 52 * s, Math.PI + (i / 6) * Math.PI, Math.PI + ((i + 1) / 6) * Math.PI);
      ctx.closePath(); ctx.fill();
    }
    line(ctx, x, y - 38 * s, x, y + 44 * s, '#8a5a33', 5 * s);
  },
  fish(ctx, it) {
    const { x, y, s, c, flip } = it; const f = flip ? -1 : 1;
    ellipse(ctx, x, y, 24 * s, 13 * s, c);
    tri(ctx, x - 20 * f * s, y, x - 36 * f * s, y - 13 * s, x - 36 * f * s, y + 13 * s, c);
    circle(ctx, x + 13 * f * s, y - 3 * s, 3.4 * s, '#fff'); circle(ctx, x + 14 * f * s, y - 3 * s, 2 * s, '#222');
    ctx.strokeStyle = '#00000033'; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.arc(x + 4 * f * s, y, 10 * s, -1, 1); ctx.stroke();
  },
  crab(ctx, it) {
    const { x, y, s, c } = it;
    ellipse(ctx, x, y, 24 * s, 16 * s, c);
    circle(ctx, x - 30 * s, y - 14 * s, 11 * s, c); circle(ctx, x + 30 * s, y - 14 * s, 11 * s, c);
    circle(ctx, x - 8 * s, y - 16 * s, 5 * s, '#fff'); circle(ctx, x + 8 * s, y - 16 * s, 5 * s, '#fff');
    circle(ctx, x - 8 * s, y - 16 * s, 2.6 * s, '#222'); circle(ctx, x + 8 * s, y - 16 * s, 2.6 * s, '#222');
    ctx.strokeStyle = c; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x + d * 18 * s, y + 8 * s);
      ctx.lineTo(x + d * (32 + i * 4) * s, y + (16 + i * 5) * s); ctx.stroke();
    }
  },
  shell(ctx, it) {
    const { x, y, s, c, c2 } = it;
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y + 8 * s, 20 * s, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c2; ctx.lineWidth = 3 * s;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x, y + 10 * s); ctx.lineTo(x + i * 9 * s, y - 10 * s); ctx.stroke(); }
    rect(ctx, x - 20 * s, y + 6 * s, 40 * s, 6 * s, c2, 3 * s);
  },
  wave(ctx, it) {
    const { x, y, s, c } = it;
    ctx.strokeStyle = c; ctx.lineWidth = 5 * s; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = x - 44 * s + (i / 40) * 88 * s, py = y + Math.sin(i / 40 * TAU * 1.5) * 7 * s;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
  },
  building(ctx, it) {
    const { x, y, s, c, c2, seed } = it;
    const w = 62 * s, h = 150 * s;
    rect(ctx, x - w / 2, y - h / 2, w, h, c, 4 * s);
    rect(ctx, x - w / 2, y - h / 2, w, 10 * s, '#00000033');
    const r = rng(seed || 11);
    for (let row = 0; row < 6; row++) for (let col = 0; col < 3; col++) {
      const lit = r() > 0.42;
      rect(ctx, x - w / 2 + 9 * s + col * 19 * s, y - h / 2 + 18 * s + row * 22 * s, 12 * s, 14 * s, lit ? c2 : '#2a3358', 2 * s);
    }
  },
  lamp(ctx, it) {
    const { x, y, s, c } = it;
    line(ctx, x, y + 52 * s, x, y - 30 * s, '#2e3550', 6 * s);
    const glow = ctx.createRadialGradient(x, y - 40 * s, 2, x, y - 40 * s, 42 * s);
    glow.addColorStop(0, c + 'cc'); glow.addColorStop(1, c + '00');
    circle(ctx, x, y - 40 * s, 42 * s, glow);
    circle(ctx, x, y - 40 * s, 11 * s, c);
    rect(ctx, x - 14 * s, y - 58 * s, 28 * s, 7 * s, '#2e3550', 3 * s);
  },
  car(ctx, it) {
    const { x, y, s, c, flip } = it; const f = flip ? -1 : 1;
    rect(ctx, x - 52 * s, y - 8 * s, 104 * s, 26 * s, c, 10 * s);
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x - 32 * s, y - 8 * s); ctx.lineTo(x - 18 * s, y - 30 * s);
    ctx.lineTo(x + 20 * s, y - 30 * s); ctx.lineTo(x + 36 * s, y - 8 * s); ctx.closePath(); ctx.fill();
    rect(ctx, x - 16 * s, y - 27 * s, 15 * s, 16 * s, '#bfe9ff', 3 * s);
    rect(ctx, x + 3 * s, y - 27 * s, 15 * s, 16 * s, '#bfe9ff', 3 * s);
    circle(ctx, x - 32 * s, y + 18 * s, 12 * s, '#22283f'); circle(ctx, x + 32 * s, y + 18 * s, 12 * s, '#22283f');
    circle(ctx, x - 32 * s, y + 18 * s, 5.5 * s, '#cfd6ea'); circle(ctx, x + 32 * s, y + 18 * s, 5.5 * s, '#cfd6ea');
    circle(ctx, x + 50 * f * s, y + 2 * s, 5 * s, '#ffe9a3');
  },
  clock(ctx, it) {
    const { x, y, s, c, c2, seed } = it;
    circle(ctx, x, y, 30 * s, c); circle(ctx, x, y, 25 * s, '#fff8ea');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      circle(ctx, x + Math.cos(a) * 20 * s, y + Math.sin(a) * 20 * s, i % 3 ? 1.6 * s : 2.8 * s, '#8a7a5c');
    }
    const r = rng(seed || 5), ha = r() * TAU, ma = r() * TAU;
    line(ctx, x, y, x + Math.cos(ha) * 13 * s, y + Math.sin(ha) * 13 * s, '#333', 4.5 * s);
    line(ctx, x, y, x + Math.cos(ma) * 19 * s, y + Math.sin(ma) * 19 * s, c2 || '#c0392b', 3 * s);
    circle(ctx, x, y, 3.4 * s, '#333');
  },
  cup(ctx, it) {
    const { x, y, s, c } = it;
    ctx.strokeStyle = '#ffffff88'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    for (const dx of [-8, 6]) {
      ctx.beginPath(); ctx.moveTo(x + dx * s, y - 26 * s);
      ctx.quadraticCurveTo(x + (dx + 7) * s, y - 38 * s, x + dx * s, y - 50 * s); ctx.stroke();
    }
    rect(ctx, x - 20 * s, y - 16 * s, 40 * s, 34 * s, c, 6 * s);
    ctx.strokeStyle = c; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.arc(x + 26 * s, y, 11 * s, -1.2, 1.2); ctx.stroke();
    ellipse(ctx, x, y + 24 * s, 30 * s, 6 * s, '#00000026');
  },
  book(ctx, it) {
    const { x, y, s, c, c2 } = it;
    rect(ctx, x - 16 * s, y - 26 * s, 32 * s, 52 * s, c, 4 * s);
    rect(ctx, x - 16 * s, y - 26 * s, 7 * s, 52 * s, '#00000030');
    rect(ctx, x - 4 * s, y - 16 * s, 16 * s, 5 * s, c2, 2 * s);
    rect(ctx, x - 4 * s, y - 6 * s, 16 * s, 5 * s, '#ffffffaa', 2 * s);
    circle(ctx, x + 4 * s, y + 14 * s, 6 * s, c2);
  },
  plant(ctx, it) {
    const { x, y, s, c, c2 } = it;
    ctx.fillStyle = c2; ctx.beginPath();
    ctx.moveTo(x - 18 * s, y + 6 * s); ctx.lineTo(x + 18 * s, y + 6 * s);
    ctx.lineTo(x + 13 * s, y + 34 * s); ctx.lineTo(x - 13 * s, y + 34 * s); ctx.closePath(); ctx.fill();
    rect(ctx, x - 20 * s, y, 40 * s, 9 * s, c2, 3 * s);
    for (let i = -2; i <= 2; i++) {
      const a = -Math.PI / 2 + i * 0.42;
      ellipse(ctx, x + Math.cos(a) * 22 * s, y + Math.sin(a) * 22 * s, 8 * s, 17 * s, c, a + Math.PI / 2);
    }
  },
  picture(ctx, it) {
    const { x, y, s, c, c2 } = it;
    rect(ctx, x - 34 * s, y - 27 * s, 68 * s, 54 * s, '#8a5a33', 3 * s);
    rect(ctx, x - 28 * s, y - 21 * s, 56 * s, 42 * s, c);
    circle(ctx, x + 14 * s, y - 10 * s, 8 * s, c2);
    tri(ctx, x - 28 * s, y + 21 * s, x - 6 * s, y - 6 * s, x + 10 * s, y + 21 * s, '#3d8b4f');
    tri(ctx, x - 4 * s, y + 21 * s, x + 14 * s, y - 2 * s, x + 28 * s, y + 21 * s, '#2f7040');
  },
  chair(ctx, it) {
    const { x, y, s, c } = it;
    rect(ctx, x - 24 * s, y - 44 * s, 48 * s, 12 * s, c, 5 * s);
    rect(ctx, x - 24 * s, y - 44 * s, 9 * s, 46 * s, c); rect(ctx, x + 15 * s, y - 44 * s, 9 * s, 46 * s, c);
    rect(ctx, x - 28 * s, y, 56 * s, 11 * s, c, 4 * s);
    rect(ctx, x - 25 * s, y + 11 * s, 8 * s, 34 * s, '#00000040'); rect(ctx, x + 17 * s, y + 11 * s, 8 * s, 34 * s, '#00000040');
  },
  cat(ctx, it) {
    const { x, y, s, c, flip } = it; const f = flip ? -1 : 1;
    ellipse(ctx, x, y + 12 * s, 24 * s, 17 * s, c);
    circle(ctx, x + 18 * f * s, y - 8 * s, 15 * s, c);
    tri(ctx, x + 7 * f * s, y - 18 * s, x + 11 * f * s, y - 30 * s, x + 17 * f * s, y - 19 * s, c);
    tri(ctx, x + 20 * f * s, y - 20 * s, x + 27 * f * s, y - 30 * s, x + 29 * f * s, y - 16 * s, c);
    circle(ctx, x + 14 * f * s, y - 9 * s, 2.4 * s, '#222'); circle(ctx, x + 24 * f * s, y - 9 * s, 2.4 * s, '#222');
    ctx.strokeStyle = c; ctx.lineWidth = 7 * s; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(x - 22 * f * s, y + 16 * s);
    ctx.quadraticCurveTo(x - 42 * f * s, y + 6 * s, x - 36 * f * s, y - 18 * s); ctx.stroke();
  },
  snowman(ctx, it) {
    const { x, y, s, c, c2 } = it;
    circle(ctx, x, y + 26 * s, 26 * s, '#ffffff'); circle(ctx, x, y - 12 * s, 19 * s, '#ffffff');
    circle(ctx, x - 6 * s, y - 16 * s, 2.6 * s, '#222'); circle(ctx, x + 6 * s, y - 16 * s, 2.6 * s, '#222');
    tri(ctx, x, y - 12 * s, x + 17 * s, y - 9 * s, x, y - 7 * s, '#f4842c');
    rect(ctx, x - 15 * s, y - 42 * s, 30 * s, 6 * s, c, 3 * s); rect(ctx, x - 10 * s, y - 58 * s, 20 * s, 17 * s, c, 3 * s);
    rect(ctx, x - 13 * s, y + 2 * s, 26 * s, 8 * s, c2, 4 * s);
    circle(ctx, x, y + 20 * s, 3 * s, '#333'); circle(ctx, x, y + 32 * s, 3 * s, '#333');
  },
  stall(ctx, it) {
    const { x, y, s, c, c2 } = it;
    rect(ctx, x - 52 * s, y + 6 * s, 104 * s, 52 * s, '#a9713f', 4 * s);
    rect(ctx, x - 52 * s, y + 6 * s, 104 * s, 12 * s, '#8a5a33');
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? c2 : c; ctx.beginPath();
      const x0 = x - 60 * s + i * 20 * s;
      ctx.moveTo(x0, y - 8 * s); ctx.lineTo(x0 + 10 * s, y - 40 * s);
      ctx.lineTo(x0 + 20 * s, y - 40 * s); ctx.lineTo(x0 + 20 * s, y - 8 * s);
      ctx.arc(x0 + 10 * s, y - 8 * s, 10 * s, 0, Math.PI, true); ctx.closePath(); ctx.fill();
    }
    const r = rng(it.seed || 9);
    for (let i = 0; i < 8; i++) circle(ctx, x - 40 * s + i * 11.5 * s, y + 30 * s + (r() - 0.5) * 8 * s, 6 * s, ['#ef476f', '#ffd166', '#06d6a0', '#f4842c'][i % 4]);
  },
  lantern(ctx, it) {
    const { x, y, s, c } = it;
    line(ctx, x, y - 46 * s, x, y - 26 * s, '#00000066', 2.5 * s);
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 44 * s);
    glow.addColorStop(0, c + 'aa'); glow.addColorStop(1, c + '00');
    circle(ctx, x, y, 44 * s, glow);
    ellipse(ctx, x, y, 19 * s, 25 * s, c);
    ctx.strokeStyle = '#00000030'; ctx.lineWidth = 2 * s;
    for (const dx of [-11, 0, 11]) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(dx) * s + 3 * s, 25 * s, 0, 0, TAU); ctx.stroke(); }
    rect(ctx, x - 9 * s, y - 29 * s, 18 * s, 6 * s, '#7a4a2b', 2 * s);
    line(ctx, x, y + 25 * s, x, y + 40 * s, '#c0392b', 3.5 * s);
  },
  gift(ctx, it) {
    const { x, y, s, c, c2 } = it;
    rect(ctx, x - 22 * s, y - 8 * s, 44 * s, 36 * s, c, 4 * s);
    rect(ctx, x - 25 * s, y - 18 * s, 50 * s, 13 * s, c, 4 * s);
    rect(ctx, x - 5 * s, y - 18 * s, 10 * s, 46 * s, c2);
    ellipse(ctx, x - 10 * s, y - 24 * s, 10 * s, 6 * s, c2, -0.6);
    ellipse(ctx, x + 10 * s, y - 24 * s, 10 * s, 6 * s, c2, 0.6);
  },
  lighthouse(ctx, it) {
    const { x, y, s, c, c2 } = it;
    ctx.fillStyle = '#f4f1e6'; ctx.beginPath();
    ctx.moveTo(x - 20 * s, y + 70 * s); ctx.lineTo(x - 13 * s, y - 40 * s);
    ctx.lineTo(x + 13 * s, y - 40 * s); ctx.lineTo(x + 20 * s, y + 70 * s); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    rect(ctx, x - 22 * s, y - 22 * s, 44 * s, 20 * s, c); rect(ctx, x - 22 * s, y + 16 * s, 44 * s, 20 * s, c);
    ctx.restore();
    rect(ctx, x - 16 * s, y - 58 * s, 32 * s, 19 * s, c2, 3 * s);
    tri(ctx, x - 20 * s, y - 58 * s, x, y - 76 * s, x + 20 * s, y - 58 * s, '#333a55');
    circle(ctx, x, y - 48 * s, 7 * s, '#ffe9a3');
    rect(ctx, x - 7 * s, y + 44 * s, 14 * s, 26 * s, '#7a4a2b', 6 * s);
  },
  mountain(ctx, it) {
    const { x, y, s, c } = it;
    tri(ctx, x - 95 * s, y + 55 * s, x, y - 75 * s, x + 95 * s, y + 55 * s, c);
    tri(ctx, x - 26 * s, y - 38 * s, x, y - 75 * s, x + 26 * s, y - 38 * s, '#ffffff');
    tri(ctx, x - 26 * s, y - 38 * s, x - 8 * s, y - 26 * s, x + 6 * s, y - 38 * s, '#ffffff');
  },
};
