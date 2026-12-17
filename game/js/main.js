// Twin Worlds — spot the difference across six procedurally painted scenes.
// Click a difference on either panel. Wrong clicks cost 5 seconds and your
// combo; hints are limited and cool down; the clock is always ticking.
import { SCENES } from './scenes.js';
import { buildTwin } from './differences.js';
import { drawPanel, burst } from './render.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const leftCtx = $('left').getContext('2d'), rightCtx = $('right').getContext('2d');
const params = new URLSearchParams(location.search);

const game = {
  level: 0, score: 0, combo: 0, bestCombo: 0, hints: 3,
  timeLeft: 0, timeTotal: 1, playing: false, paused: false,
  scene: null, twin: [], diffs: [], hintReadyAt: 0, lastTickSec: -1,
  fx: { diffs: [], wrong: [], particles: [], hint: null, shake: 0 },
};

function startLevel(level, seed = (Date.now() % 100000) + level * 7919) {
  game.level = level;
  game.scene = SCENES[level % SCENES.length];
  const extra = Math.floor(level / SCENES.length); // endless rounds get denser
  const { twin, diffs } = buildTwin(game.scene, game.scene.diffs + extra, seed);
  game.twin = twin; game.diffs = diffs;
  game.timeTotal = Math.max(45, game.scene.time - extra * 8);
  game.timeLeft = game.timeTotal;
  game.combo = 0; game.hints = 3; game.hintReadyAt = 0; game.lastTickSec = -1;
  game.fx = { diffs, wrong: [], particles: [], hint: null, shake: 0 };
  game.playing = true; game.paused = false;
  $('levelName').textContent = `Level ${level + 1} · ${game.scene.name}`;
  hideOverlay(); syncHud(true);
}

function left() { return game.diffs.filter((d) => !d.found).length; }

function syncHud(pop = false) {
  $('leftNum').textContent = left();
  $('score').textContent = game.score.toLocaleString('en-US');
  const combo = $('combo');
  // Praise escalates with the streak so a long run feels different from the first lucky find.
  const praise = ['', '', 'Nice!', 'Sharp eyes!', 'On fire!', 'Unstoppable!', 'Eagle-eyed!', 'Legendary!', 'Twin-vision!'];
  const word = praise[Math.min(game.combo, praise.length - 1)];
  combo.textContent = (word ? word + ' ' : '') + '×' + (1 + Math.min(game.combo, 9));
  combo.className = game.combo >= 2 ? 'hot' : '';
  $('hintCount').textContent = game.hints;
  $('hintBtn').disabled = game.hints <= 0 || !game.playing;
  const dots = $('dots');
  dots.innerHTML = game.diffs.map((d) => `<span class="dot${d.found ? ' found' : ''}"></span>`).join('');
  if (pop) { const c = $('counter'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
}

function showOverlay(title, text, button, onClick) {
  $('ovTitle').textContent = title;
  $('ovText').innerHTML = text;
  const btn = $('ovBtn');
  btn.textContent = button;
  btn.onclick = () => { sfx.click(); onClick(); };
  $('overlay').classList.remove('hidden');
}
function hideOverlay() { $('overlay').classList.add('hidden'); }

function levelClear() {
  game.playing = false;
  const bonus = Math.ceil(game.timeLeft) * 10;
  game.score += bonus;
  sfx.clear(); syncHud();
  const last = game.level === SCENES.length - 1;
  showOverlay(
    last ? '🏆 Twin Master!' : '✨ Scene Cleared!',
    `${game.scene.name} solved with ${Math.ceil(game.timeLeft)}s to spare.<br>` +
    `Time bonus <b>+${bonus}</b> · Score <b>${game.score.toLocaleString('en-US')}</b> · Best combo ×${1 + Math.min(game.bestCombo, 9)}` +
    (last ? '<br>Every world matched. Keep going — the twins get trickier.' : ''),
    last ? 'Keep Playing ▸' : `Next: ${SCENES[game.level + 1].name} ▸`,
    () => startLevel(game.level + 1),
  );
}

function timeUp() {
  game.playing = false;
  sfx.over();
  showOverlay(
    '⏰ Time Up!',
    `${left()} difference${left() === 1 ? '' : 's'} stayed hidden in ${game.scene.name}.<br>` +
    `Score <b>${game.score.toLocaleString('en-US')}</b> · Best combo ×${1 + Math.min(game.bestCombo, 9)}`,
    'Try Again ▸',
    () => startLevel(game.level),
  );
}

function onPick(x, y) {
  if (!game.playing || game.paused) return;
  const hit = game.diffs.find((d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (hit) {
    hit.found = true; hit.foundAt = performance.now();
    game.combo += 1; game.bestCombo = Math.max(game.bestCombo, game.combo);
    game.score += 100 * (1 + Math.min(game.combo - 1, 9));
    burst(game.fx, hit.x, hit.y);
    sfx.found(game.combo);
    syncHud(true);
    if (left() === 0) setTimeout(levelClear, 650);
  } else {
    game.combo = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.fx.wrong.push({ x, y, at: performance.now() });
    game.fx.shake = 1;
    sfx.wrong(); syncHud();
    if (game.timeLeft <= 0) timeUp();
  }
}

function useHint() {
  const now = performance.now();
  if (!game.playing || game.paused || game.hints <= 0 || now < game.hintReadyAt) return;
  const pool = game.diffs.filter((d) => !d.found);
  if (!pool.length) return;
  const d = pool[Math.floor(Math.random() * pool.length)];
  game.hints -= 1;
  game.hintReadyAt = now + 8000;
  game.fx.hint = { x: d.x, y: d.y, r: d.r, until: now + 1600 };
  sfx.hint(); syncHud();
}

function togglePause() {
  if (!game.playing) return;
  game.paused = !game.paused;
  $('pauseBtn').textContent = game.paused ? '▶' : '⏸';
  if (game.paused) showOverlay('⏸ Paused', 'The twins wait for no one… well, just this once.', 'Resume ▸', togglePause);
  else hideOverlay();
}

for (const id of ['left', 'right']) {
  $(id).addEventListener('pointerdown', (e) => {
    const r = e.target.getBoundingClientRect();
    onPick((e.clientX - r.left) * (560 / r.width), (e.clientY - r.top) * (420 / r.height));
  });
}
$('hintBtn').onclick = useHint;
$('pauseBtn').onclick = togglePause;
$('restartBtn').onclick = () => { if (game.scene) startLevel(game.level); };
$('soundBtn').onclick = () => { $('soundBtn').textContent = sfx.toggleMute() ? '🔇' : '🔊'; };
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === ' ') { e.preventDefault(); togglePause(); }
  else if (k === 'r') { if (game.scene) startLevel(game.level); }
  else if (k === 'm') $('soundBtn').click();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (game.playing && !game.paused) {
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec !== game.lastTickSec && sec > 0) { game.lastTickSec = sec; sfx.tick(); }
    if (game.timeLeft <= 0) { game.timeLeft = 0; timeUp(); }
  }
  game.fx.shake = Math.max(0, game.fx.shake - dt * 3.2);
  game.fx.wrong = game.fx.wrong.filter((w) => now - w.at < 700);
  game.fx.particles = game.fx.particles.filter((p) => now - p.at < 800);
  if (game.scene) {
    drawPanel(leftCtx, game.scene, game.scene.items, game.fx, now);
    drawPanel(rightCtx, game.scene, game.twin, game.fx, now);
  }
  const clock = $('clock');
  clock.textContent = `${Math.floor(game.timeLeft / 60)}:${String(Math.floor(game.timeLeft % 60)).padStart(2, '0')}`;
  clock.className = game.timeLeft <= 15 && game.playing ? 'danger' : '';
  const fill = $('timefill');
  fill.style.width = `${(game.timeLeft / game.timeTotal) * 100}%`;
  fill.className = game.timeLeft <= 15 ? 'low' : '';
  requestAnimationFrame(frame);
}

// Screenshot presets (?shot=1..4): real gameplay states for the dossier —
// a level in progress with some differences already marked.
const shot = params.get('shot');
if (shot) {
  const presets = [
    { level: 0, found: 2, seed: 1234, score: 300, combo: 2, time: 64 },
    { level: 3, found: 3, seed: 777, score: 1450, combo: 3, time: 47 },
    { level: 5, found: 4, seed: 31337, score: 2900, combo: 4, time: 38 },
    { level: 1, found: 2, seed: 9001, score: 800, combo: 2, time: 58 },
  ];
  const p = presets[(Number(shot) - 1) % presets.length];
  startLevel(p.level, p.seed);
  game.score = p.score; game.combo = p.combo; game.bestCombo = p.combo;
  game.timeLeft = p.time;
  game.diffs.slice(0, p.found).forEach((d, i) => {
    d.found = true; d.foundAt = performance.now() - 400 - i * 60;
  });
  burst(game.fx, game.diffs[p.found - 1].x, game.diffs[p.found - 1].y);
  syncHud();
} else {
  game.scene = SCENES[0];
  const { twin, diffs } = buildTwin(game.scene, game.scene.diffs, 4242);
  game.twin = twin; game.diffs = diffs; game.fx.diffs = diffs;
  game.timeTotal = game.scene.time; game.timeLeft = game.scene.time;
  syncHud();
  showOverlay(
    'Twin Worlds',
    'Two pictures, almost identical. Hunt every hidden difference<br>before the clock runs out — wrong clicks cost 5 seconds!',
    '▶ Start Hunting',
    () => startLevel(0),
  );
}
requestAnimationFrame(frame);
