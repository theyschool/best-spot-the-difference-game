// Builds the twin panel: copies the scene items, then mutates a seeded subset.
// A difference records where it is (for hit-testing and markers) and how it
// changed, so the twin always differs fairly but never trivially.

import { rng } from './painters.js';

const SWAPS = {
  '#ffd93b': '#ff9e3b', '#ffffff': '#ffd6e8', '#f2f8ff': '#ffe3b3', '#4cc9f0': '#9b5de5',
  '#ef476f': '#06d6a0', '#fdf0d5': '#d5ecfd', '#c0392b': '#2a9d8f', '#3d8b4f': '#7fb069',
  '#4da65f': '#2f7040', '#f7f3e8': '#f7d8e8', '#9b5de5': '#ef476f', '#f4842c': '#4361ee',
  '#e63946': '#4361ee', '#f4a259': '#8d99ae', '#4361ee': '#f4842c', '#2a9d8f': '#e63946',
  '#ffd166': '#ef476f', '#ffb4c8': '#b4e3ff', '#cdb4f6': '#ffd6a5', '#7a4a2b': '#4361ee',
  '#a9713f': '#5e8c61', '#8d99ae': '#f4a259', '#f7ead1': '#ffe3a3', '#2e3a6e': '#5e2e6e',
  '#ffe3a3': '#ffb3a3', '#f9c5b8': '#c5d9f9', '#5b3a5e': '#2a9d8f', '#22283f': '#6e3a2e',
  '#2f6b4f': '#35805e', '#35805e': '#2f6b4f', '#5b7bab': '#7b5bab', '#f4f1e6': '#f4c95d',
};
const KINDS = ['colour', 'gone', 'grow', 'shrink', 'shift', 'flip', 'accent'];

export function buildTwin(scene, count, seed) {
  const rand = rng(seed);
  const twin = scene.items.map((it) => ({ ...it }));
  const order = scene.items.map((_, i) => i).sort(() => rand() - 0.5);
  const diffs = [];
  for (const idx of order) {
    if (diffs.length >= count) break;
    const orig = scene.items[idx];
    // Keep differences apart so markers never overlap confusingly.
    if (diffs.some((d) => Math.hypot(d.x - orig.x, d.y - orig.y) < 78)) continue;
    let kind = KINDS[Math.floor(rand() * KINDS.length)];
    if (kind === 'flip' && !['bird', 'boat', 'fish', 'car', 'cat'].includes(orig.t)) kind = 'colour';
    if (kind === 'accent' && !orig.c2) kind = 'colour';
    if (kind === 'gone' && ['house', 'building', 'stall', 'lighthouse'].includes(orig.t)) kind = 'colour';
    const it = twin[idx];
    if (kind === 'colour') it.c = SWAPS[orig.c] || '#ef476f';
    if (kind === 'accent') it.c2 = SWAPS[orig.c2] || '#06d6a0';
    if (kind === 'gone') it.hidden = true;
    if (kind === 'grow') it.s = orig.s * 1.38;
    if (kind === 'shrink') it.s = orig.s * 0.64;
    if (kind === 'shift') it.x = orig.x + (orig.x > 280 ? -30 : 30);
    if (kind === 'flip') it.flip = !orig.flip;
    diffs.push({
      x: orig.x, y: orig.y, kind, found: false,
      r: Math.max(30, 40 * orig.s),
    });
  }
  return { twin, diffs };
}
