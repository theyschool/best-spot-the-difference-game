// Six hand-composed scenes. Each is a painted backdrop plus a list of items;
// differences.js mutates a few items on the twin panel. Item fields:
// t type, x/y centre in panel space (560x420), s scale, c/c2 colours, seed.

function sky(ctx, top, bottom, ground, groundY) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 560, 420);
  if (ground) { ctx.fillStyle = ground; ctx.fillRect(0, groundY, 560, 420 - groundY); }
}
function hills(ctx, colour, y, amp) {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(0, 420);
  for (let x = 0; x <= 560; x += 20) ctx.lineTo(x, y + Math.sin(x / 90) * amp);
  ctx.lineTo(560, 420); ctx.closePath(); ctx.fill();
}
function speckles(ctx, colour, n, y0, y1, seed) {
  let a = seed >>> 0; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
  ctx.fillStyle = colour;
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(r() * 560, y0 + r() * (y1 - y0), 1.6 + r() * 2.2, 0, 7); ctx.fill(); }
}

export const SCENES = [
  {
    name: 'Sunny Garden', diffs: 5, time: 90,
    backdrop(ctx) {
      sky(ctx, '#7ec8f7', '#dff4ff', '#69b455', 300);
      hills(ctx, '#7cc464', 302, 14); hills(ctx, '#5da34b', 340, 10);
      speckles(ctx, '#ffffff66', 40, 320, 415, 41); speckles(ctx, '#ffd16688', 26, 330, 415, 97);
    },
    items: [
      { t: 'sun', x: 492, y: 62, s: 1, c: '#ffd93b' },
      { t: 'cloud', x: 120, y: 58, s: 1, c: '#ffffff' },
      { t: 'cloud', x: 330, y: 42, s: 0.75, c: '#f2f8ff' },
      { t: 'bird', x: 238, y: 96, s: 0.9, c: '#4cc9f0' },
      { t: 'bird', x: 420, y: 128, s: 0.7, c: '#ef476f', flip: true },
      { t: 'house', x: 150, y: 238, s: 1.15, c: '#fdf0d5', c2: '#c0392b' },
      { t: 'tree', x: 392, y: 232, s: 1.25, c: '#3d8b4f', c2: '#e63946', seed: 21 },
      { t: 'tree', x: 508, y: 262, s: 0.85, c: '#4da65f', c2: '#ffd166', seed: 33 },
      { t: 'fence', x: 300, y: 332, s: 1, c: '#f7f3e8' },
      { t: 'flower', x: 66, y: 356, s: 1, c: '#ef476f', c2: '#ffd166' },
      { t: 'flower', x: 128, y: 382, s: 0.85, c: '#9b5de5', c2: '#ffffff' },
      { t: 'flower', x: 452, y: 372, s: 1, c: '#f4842c', c2: '#7a2e0e' },
      { t: 'mushroom', x: 512, y: 356, s: 0.9, c: '#e63946' },
      { t: 'balloon', x: 262, y: 168, s: 0.85, c: '#ef476f', c2: '#c9184a' },
      { t: 'cat', x: 208, y: 368, s: 0.95, c: '#f4a259' },
    ],
  },
  {
    name: 'Sandy Beach', diffs: 6, time: 85,
    backdrop(ctx) {
      sky(ctx, '#5db9ec', '#cdeffb', null, 0);
      ctx.fillStyle = '#1d8fc1'; ctx.fillRect(0, 196, 560, 96);
      ctx.fillStyle = '#27a8d8'; ctx.fillRect(0, 196, 560, 14);
      ctx.fillStyle = '#f6dd9f'; ctx.fillRect(0, 292, 560, 128);
      speckles(ctx, '#e5c87e', 70, 300, 415, 55); speckles(ctx, '#ffffff55', 30, 210, 285, 71);
    },
    items: [
      { t: 'sun', x: 70, y: 60, s: 1, c: '#ffd93b' },
      { t: 'cloud', x: 300, y: 52, s: 0.9, c: '#ffffff' },
      { t: 'cloud', x: 478, y: 88, s: 0.7, c: '#f2f8ff' },
      { t: 'bird', x: 196, y: 104, s: 0.8, c: '#ffffff' },
      { t: 'boat', x: 150, y: 222, s: 1, c: '#c0392b', c2: '#ffd166' },
      { t: 'boat', x: 438, y: 238, s: 0.72, c: '#4361ee', c2: '#ffffff', flip: true },
      { t: 'wave', x: 300, y: 262, s: 1, c: '#bfe9ff' },
      { t: 'wave', x: 84, y: 272, s: 0.8, c: '#8fd8f7' },
      { t: 'fish', x: 330, y: 226, s: 0.8, c: '#f4842c' },
      { t: 'umbrella', x: 150, y: 330, s: 1.1, c: '#ef476f', c2: '#ffffff' },
      { t: 'umbrella', x: 428, y: 344, s: 0.9, c: '#4361ee', c2: '#ffd166' },
      { t: 'crab', x: 292, y: 376, s: 1, c: '#e63946' },
      { t: 'shell', x: 72, y: 392, s: 0.9, c: '#ffb4c8', c2: '#ef7fa5' },
      { t: 'shell', x: 512, y: 398, s: 0.75, c: '#cdb4f6', c2: '#9b5de5' },
      { t: 'star', x: 366, y: 404, s: 0.85, c: '#f4842c' },
    ],
  },
  {
    name: 'Cozy Kitchen', diffs: 6, time: 80,
    backdrop(ctx) {
      ctx.fillStyle = '#f3e2c7'; ctx.fillRect(0, 0, 560, 420);
      ctx.fillStyle = '#e8cf9f'; for (let x = 0; x < 560; x += 56) ctx.fillRect(x, 0, 3, 300);
      ctx.fillStyle = '#b07a45'; ctx.fillRect(0, 300, 560, 120);
      ctx.fillStyle = '#9c6838'; for (let x = 0; x < 560; x += 70) ctx.fillRect(x, 300, 3, 120);
      ctx.fillStyle = '#8a5a33'; ctx.fillRect(0, 292, 560, 10);
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.ellipse(280, 378, 190, 30, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e06a5a'; ctx.beginPath(); ctx.ellipse(280, 378, 150, 21, 0, 0, 7); ctx.fill();
    },
    items: [
      { t: 'picture', x: 96, y: 84, s: 1.1, c: '#a8ddf5', c2: '#ffd93b' },
      { t: 'clock', x: 452, y: 78, s: 1.15, c: '#7a4a2b', c2: '#c0392b', seed: 14 },
      { t: 'plant', x: 520, y: 196, s: 1, c: '#3d8b4f', c2: '#c96f4a' },
      { t: 'plant', x: 44, y: 206, s: 0.85, c: '#4da65f', c2: '#4361ee' },
      { t: 'book', x: 196, y: 150, s: 1, c: '#4361ee', c2: '#ffd166' },
      { t: 'book', x: 236, y: 150, s: 1, c: '#e63946', c2: '#ffffff' },
      { t: 'book', x: 276, y: 150, s: 1, c: '#2a9d8f', c2: '#ffd166' },
      { t: 'cup', x: 150, y: 262, s: 1.05, c: '#ef476f' },
      { t: 'cup', x: 410, y: 262, s: 1.05, c: '#4361ee' },
      { t: 'chair', x: 96, y: 322, s: 1.1, c: '#a9713f' },
      { t: 'chair', x: 464, y: 322, s: 1.1, c: '#a9713f' },
      { t: 'cat', x: 280, y: 356, s: 1.1, c: '#8d99ae' },
      { t: 'flower', x: 336, y: 250, s: 0.9, c: '#ffd166', c2: '#c0392b' },
      { t: 'gift', x: 492, y: 356, s: 0.9, c: '#9b5de5', c2: '#ffd166' },
    ],
  },
  {
    name: 'Night City', diffs: 7, time: 80,
    backdrop(ctx) {
      sky(ctx, '#131c42', '#2b3a67', '#1a2145', 348);
      speckles(ctx, '#ffffff', 90, 8, 220, 123);
      ctx.fillStyle = '#232c57'; ctx.fillRect(0, 348, 560, 72);
      ctx.fillStyle = '#ffd166'; for (let x = 16; x < 560; x += 64) ctx.fillRect(x, 382, 34, 5);
    },
    items: [
      { t: 'moon', x: 492, y: 62, s: 1, c: '#f7ead1', bg: '#1a2450' },
      { t: 'star', x: 90, y: 56, s: 0.9, c: '#ffd166' },
      { t: 'star', x: 210, y: 34, s: 0.7, c: '#ffffff' },
      { t: 'star', x: 356, y: 74, s: 0.8, c: '#ffe9a3' },
      { t: 'building', x: 82, y: 252, s: 1.25, c: '#2e3a6e', c2: '#ffd166', seed: 31 },
      { t: 'building', x: 196, y: 272, s: 1, c: '#3a2e5e', c2: '#ffe9a3', seed: 47 },
      { t: 'building', x: 312, y: 242, s: 1.4, c: '#27335f', c2: '#ffd166', seed: 59 },
      { t: 'building', x: 442, y: 276, s: 0.95, c: '#33295c', c2: '#bfe9ff', seed: 67 },
      { t: 'lamp', x: 140, y: 316, s: 0.95, c: '#ffd166' },
      { t: 'lamp', x: 386, y: 316, s: 0.95, c: '#ffd166' },
      { t: 'car', x: 240, y: 372, s: 1.05, c: '#e63946' },
      { t: 'car', x: 478, y: 392, s: 0.8, c: '#4cc9f0', flip: true },
      { t: 'cat', x: 66, y: 384, s: 0.85, c: '#22283f' },
      { t: 'balloon', x: 520, y: 176, s: 0.8, c: '#ffd166', c2: '#f4842c' },
    ],
  },
  {
    name: 'Harbor Dawn', diffs: 7, time: 75,
    backdrop(ctx) {
      sky(ctx, '#f7b267', '#f4845f', null, 0);
      ctx.fillStyle = '#f9c784'; ctx.beginPath(); ctx.arc(280, 252, 120, 0, 7); ctx.fill();
      ctx.fillStyle = '#2e6f8e'; ctx.fillRect(0, 252, 560, 168);
      speckles(ctx, '#ffd9a066', 46, 262, 410, 83);
      ctx.fillStyle = '#6b4a2f'; ctx.fillRect(0, 356, 560, 14);
      ctx.fillStyle = '#54381f'; for (let x = 20; x < 560; x += 76) ctx.fillRect(x, 356, 10, 64);
    },
    items: [
      { t: 'sun', x: 280, y: 196, s: 1.5, c: '#ffe3a3' },
      { t: 'cloud', x: 110, y: 62, s: 0.9, c: '#f9c5b8' },
      { t: 'cloud', x: 448, y: 48, s: 0.75, c: '#f6b8a6' },
      { t: 'bird', x: 178, y: 118, s: 0.8, c: '#5b3a5e' },
      { t: 'bird', x: 382, y: 96, s: 0.65, c: '#5b3a5e', flip: true },
      { t: 'lighthouse', x: 84, y: 252, s: 1.15, c: '#e63946', c2: '#ffd166' },
      { t: 'boat', x: 252, y: 300, s: 1.05, c: '#4361ee', c2: '#ffffff' },
      { t: 'boat', x: 452, y: 316, s: 0.8, c: '#2a9d8f', c2: '#ffd166', flip: true },
      { t: 'wave', x: 150, y: 336, s: 0.9, c: '#9fd8e8' },
      { t: 'fish', x: 356, y: 356, s: 0.75, c: '#f4842c' },
      { t: 'lantern', x: 168, y: 330, s: 0.8, c: '#ffd166' },
      { t: 'lantern', x: 516, y: 330, s: 0.8, c: '#ff9e6d' },
      { t: 'gift', x: 316, y: 392, s: 0.85, c: '#c0392b', c2: '#ffd166' },
      { t: 'cat', x: 66, y: 388, s: 0.9, c: '#f4f1e6' },
    ],
  },
  {
    name: 'Winter Market', diffs: 8, time: 75,
    backdrop(ctx) {
      sky(ctx, '#27407c', '#7fa8d9', '#eef4fb', 308);
      speckles(ctx, '#ffffff', 110, 6, 400, 201);
      ctx.fillStyle = '#dbe9f7'; ctx.beginPath(); ctx.ellipse(120, 420, 260, 66, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e6f0fa'; ctx.beginPath(); ctx.ellipse(470, 424, 260, 58, 0, 0, 7); ctx.fill();
    },
    items: [
      { t: 'moon', x: 66, y: 58, s: 0.95, c: '#f7ead1', bg: '#33508c' },
      { t: 'star', x: 220, y: 44, s: 0.8, c: '#ffd166' },
      { t: 'star', x: 420, y: 66, s: 0.7, c: '#ffffff' },
      { t: 'mountain', x: 452, y: 196, s: 1.15, c: '#5b7bab' },
      { t: 'pine', x: 60, y: 238, s: 1.3, c: '#2f6b4f', c2: '#ffd166', seed: 17 },
      { t: 'pine', x: 516, y: 252, s: 1.05, c: '#35805e', c2: '#ef476f', seed: 29 },
      { t: 'stall', x: 196, y: 300, s: 1.15, c: '#c0392b', c2: '#ffffff', seed: 43 },
      { t: 'stall', x: 392, y: 312, s: 0.95, c: '#2a9d8f', c2: '#ffd166', seed: 53 },
      { t: 'snowman', x: 96, y: 348, s: 1, c: '#22283f', c2: '#e63946' },
      { t: 'lantern', x: 300, y: 196, s: 0.9, c: '#ffd166' },
      { t: 'lantern', x: 140, y: 160, s: 0.75, c: '#ff9e6d' },
      { t: 'gift', x: 286, y: 386, s: 0.95, c: '#4361ee', c2: '#ffd166' },
      { t: 'gift', x: 486, y: 392, s: 0.8, c: '#e63946', c2: '#ffffff' },
      { t: 'bird', x: 330, y: 108, s: 0.75, c: '#e63946' },
      { t: 'cat', x: 180, y: 394, s: 0.85, c: '#f4842c' },
    ],
  },
];
