// Twin Peeks: 6 Scenes, 43 Differences — a spot-the-difference game. Two
// near-identical pictures sit side by side; click every difference on either
// picture before time runs out. Six hand-drawn levels hiding 43 differences
// in all, plus hints, a magnifier, score, streaks and sound.
import { LEVELS, SCENE_W, SCENE_H } from './scenes.js';
import { ensureAudio, sfx } from './audio.js';

const W = 1280, H = 720;
const PANELS = [
  { x: 36, y: 158 },
  { x: 664, y: 158 },
];
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const BEST_KEY = 'twin-peeks.best';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  screen: 'title', // title | play | levelwin | gameover | champion
  level: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hints: 3,
  timeLeft: 0,
  hintPulse: null, // {x, y, until}
  ripples: [],     // {x, y, born, good}
  toast: '',
  toastUntil: 0,
  mouse: { x: -999, y: -999 },
  magnifier: false,
  paused: false,
  best: Number(localStorage.getItem(BEST_KEY) || 0),
  lastTick: 0,
};

function level() { return LEVELS[game.level]; }
function remaining() { return level().diffs.length - game.found.size; }

function startLevel(index, keepScore = true) {
  game.level = index;
  game.found = new Set();
  game.hints = 3;
  game.streak = 0;
  game.timeLeft = level().time;
  game.hintPulse = null;
  game.ripples = [];
  game.paused = false;
  if (!keepScore) { game.score = 0; game.mistakes = 0; }
  game.screen = 'play';
  announce(`${level().name}. Find ${level().diffs.length} differences.`);
}
function announce(text) { statusEl.textContent = text; }
function toast(text) { game.toast = text; game.toastUntil = performance.now() + 2600; }

// --------------------------------------------------------------- drawing
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(str, x, y, size, fill, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}
function button(x, y, w, h, label, fill = '#ff5d8f') {
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  rr(x, y, w, h, 14);
  ctx.fillStyle = hover ? shade(fill, 24) : fill; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 21, '#ffffff', 'center', 800);
  return { x, y, w, h };
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (n >> 16) + amt), g = Math.min(255, ((n >> 8) & 255) + amt), b = Math.min(255, (n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}
const buttons = [];

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a45'); g.addColorStop(1, '#141021');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.globalAlpha = 0.12 + ((i * 37) % 40) / 160;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPanel(panel, side) {
  // frame + shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rr(panel.x - 8, panel.y - 8, SCENE_W + 16, SCENE_H + 16, 20);
  ctx.fillStyle = '#fff8ec'; ctx.fill();
  ctx.restore();
  ctx.save();
  rr(panel.x, panel.y, SCENE_W, SCENE_H, 12); ctx.clip();
  ctx.translate(panel.x, panel.y);
  const active = side === 1 ? new Set(level().diffs.map((d) => d.id)) : new Set();
  level().draw(ctx, active);
  ctx.restore();
  // found markers ring both pictures
  for (const d of level().diffs) {
    if (!game.found.has(d.id)) continue;
    const x = panel.x + d.x, y = panel.y + d.y;
    ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, Math.min(d.r, 52), 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, Math.min(d.r, 52) + 4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2ee66b';
    ctx.beginPath(); ctx.arc(x + Math.min(d.r, 52) * 0.72, y - Math.min(d.r, 52) * 0.72, 13, 0, Math.PI * 2); ctx.fill();
    text('✓', x + Math.min(d.r, 52) * 0.72, y - Math.min(d.r, 52) * 0.72 + 1, 17, '#0c2b16', 'center', 900);
  }
}

function drawHud() {
  text('👀 TWIN PEEKS', 40, 44, 34, '#ffffff', 'left', 900);
  text(`Level ${game.level + 1}/${LEVELS.length} · ${level().name}`, 40, 84, 21, '#cdbcf5');
  // remaining counter, big and central
  const left = remaining();
  rr(500, 22, 280, 74, 18); ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill();
  text(`${left}`, 596, 60, 46, left <= 2 ? '#ffd166' : '#ffffff', 'center', 900);
  text(left === 1 ? 'difference left' : 'differences left', 596, 60 + 0, 1, 'rgba(0,0,0,0)');
  text('LEFT TO FIND', 688, 60, 17, '#cdbcf5', 'center', 800);
  // found pips
  level().diffs.forEach((d, i) => {
    const x = 640 - (level().diffs.length - 1) * 15 + i * 30;
    ctx.fillStyle = game.found.has(d.id) ? '#2ee66b' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(x, 122, 9, 0, Math.PI * 2); ctx.fill();
    if (game.found.has(d.id)) text('✓', x, 123, 12, '#0c2b16', 'center', 900);
  });
  // timer bar
  const frac = Math.max(0, game.timeLeft / level().time);
  rr(852, 34, 240, 20, 10); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill();
  rr(852, 34, 240 * frac, 20, 10); ctx.fillStyle = frac < 0.22 ? '#ff5964' : '#ffd166'; ctx.fill();
  text(`⏱ ${Math.ceil(game.timeLeft)}s`, 972, 76, 22, '#ffffff', 'center', 800);
  text(`Score ${game.score}`, 1240, 44, 26, '#ffd166', 'right', 900);
  text(game.streak > 1 ? `🔥 streak x${game.streak}` : `Best ${game.best}`, 1240, 80, 19, '#cdbcf5', 'right');
  buttons.length = 0;
  buttons.push({ ...button(852, 98, 150, 44, `💡 Hint (${game.hints})`, '#7c5cbf'), id: 'hint' });
  buttons.push({ ...button(1016, 98, 110, 44, game.magnifier ? '🔍 On' : '🔍 Zoom', '#4361ee'), id: 'zoom' });
  buttons.push({ ...button(1140, 98, 100, 44, game.paused ? '▶ Play' : '⏸ Pause', '#5e8c7b'), id: 'pause' });
  if (game.toast && performance.now() < game.toastUntil) {
    rr(390, 676, 500, 38, 19); ctx.fillStyle = 'rgba(20,16,33,0.85)'; ctx.fill();
    text(game.toast, 640, 696, 20, '#ffe9a8', 'center', 700);
  }
}

function drawMagnifier() {
  if (!game.magnifier || game.screen !== 'play') return;
  const { x, y } = game.mouse;
  const panel = PANELS.find((p) => x >= p.x && x <= p.x + SCENE_W && y >= p.y && y <= p.y + SCENE_H);
  if (!panel) return;
  const R = 92, zoom = 2.1;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-x, -y);
  ctx.translate(panel.x, panel.y);
  const side = PANELS.indexOf(panel);
  level().draw(ctx, side === 1 ? new Set(level().diffs.map((d) => d.id)) : new Set());
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  line2(x + R * 0.72, y + R * 0.72, x + R * 0.72 + 44, y + R * 0.72 + 44, '#ffd166', 12);
}
function line2(x1, y1, x2, y2, stroke, w) {
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function drawRipples(now) {
  game.ripples = game.ripples.filter((r) => now - r.born < 650);
  for (const r of game.ripples) {
    const t = (now - r.born) / 650;
    ctx.strokeStyle = r.good ? `rgba(46,230,107,${1 - t})` : `rgba(255,89,100,${1 - t})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(r.x, r.y, 14 + t * 44, 0, Math.PI * 2); ctx.stroke();
    if (!r.good) text('✕', r.x, r.y, 30, `rgba(255,89,100,${1 - t})`, 'center', 900);
  }
  if (game.hintPulse && now < game.hintPulse.until) {
    const t = (now % 700) / 700;
    for (const panel of PANELS) {
      ctx.strokeStyle = `rgba(255,209,102,${1 - t})`; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(panel.x + game.hintPulse.x, panel.y + game.hintPulse.y, 24 + t * 46, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function overlay(title, lines, btnLabel, btnId) {
  ctx.fillStyle = 'rgba(16,12,30,0.72)'; ctx.fillRect(0, 0, W, H);
  rr(340, 170, 600, 380, 28); ctx.fillStyle = '#fff8ec'; ctx.fill();
  text(title, 640, 248, 46, '#2b2140', 'center', 900);
  lines.forEach((ln, i) => text(ln, 640, 312 + i * 38, 23, '#5a4a7a', 'center', 600));
  buttons.length = 0;
  buttons.push({ ...button(490, 452, 300, 62, btnLabel), id: btnId });
}

function drawTitle() {
  // live preview of level 1 behind the card, a few already ringed
  const keep = game.found;
  game.found = new Set(level().diffs.slice(0, 3).map((d) => d.id));
  drawPanel(PANELS[0], 0); drawPanel(PANELS[1], 1);
  game.found = keep;
  overlay('👀 Twin Peeks', [
    'Two pictures. A handful of sneaky differences.',
    'Click a difference on either picture to ring it.',
    'Wrong clicks cost 5 seconds. Hints are precious!',
    'Clear all 6 scenes — 43 differences — to become Champion Peeker.',
  ], '▶  Start spotting', 'start');
}

function draw(now) {
  drawBackground();
  if (game.screen === 'title') { drawTitle(); return; }
  drawHud();
  drawPanel(PANELS[0], 0);
  drawPanel(PANELS[1], 1);
  drawRipples(now);
  drawMagnifier();
  if (game.paused && game.screen === 'play') {
    overlay('⏸ Paused', ['Take a breath. The pictures wait.'], '▶  Keep peeking', 'resume');
  } else if (game.screen === 'levelwin') {
    overlay('🎉 Scene cleared!', [
      `Every difference in ${level().name} found.`,
      `Score ${game.score} · Mistakes ${game.mistakes}`,
      game.level + 1 < LEVELS.length ? `Next: ${LEVELS[game.level + 1].name}` : '',
    ], 'Next scene ▶', 'next');
  } else if (game.screen === 'gameover') {
    overlay('⏰ Time up!', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${level().name}.`,
      `Score ${game.score}`,
    ], '↻  Try again', 'retry');
  } else if (game.screen === 'champion') {
    overlay('🏆 Champion Peeker!', [
      'All six scenes cleared. Nothing hides from you.',
      `Final score ${game.score} · Mistakes ${game.mistakes}`,
      `Best score ${game.best}`,
    ], '↻  Play again', 'again');
  }
}

// --------------------------------------------------------------- logic
function panelAt(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + SCENE_W && y >= p.y && y <= p.y + SCENE_H) {
      return { side: i, sx: x - p.x, sy: y - p.y };
    }
  }
  return null;
}
function clickPicture(x, y) {
  const hit = panelAt(x, y);
  if (!hit) return;
  let best = null, bestDist = Infinity;
  for (const d of level().diffs) {
    if (game.found.has(d.id)) continue;
    const dist = Math.hypot(hit.sx - d.x, hit.sy - d.y);
    if (dist <= Math.max(d.r, 34) && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    game.found.add(best.id);
    game.streak += 1;
    const pts = 100 + (game.streak - 1) * 25;
    game.score += pts;
    game.ripples.push({ x, y, born: performance.now(), good: true });
    toast(`✓ ${best.label}  +${pts}`);
    announce(`${best.label}. ${remaining()} left.`);
    sfx.found();
    if (remaining() === 0) levelCleared();
  } else {
    game.mistakes += 1;
    game.streak = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.ripples.push({ x, y, born: performance.now(), good: false });
    toast('✕ Not there — minus 5 seconds!');
    sfx.miss();
    if (game.timeLeft <= 0) gameOver();
  }
}
function levelCleared() {
  const bonus = Math.ceil(game.timeLeft) * 5;
  game.score += bonus;
  toast(`Scene cleared! Time bonus +${bonus}`);
  if (game.level + 1 >= LEVELS.length) {
    game.screen = 'champion';
    if (game.score > game.best) { game.best = game.score; localStorage.setItem(BEST_KEY, String(game.best)); }
    sfx.win();
  } else {
    game.screen = 'levelwin';
    sfx.win();
  }
}
function gameOver() {
  game.screen = 'gameover';
  if (game.score > game.best) { game.best = game.score; localStorage.setItem(BEST_KEY, String(game.best)); }
  sfx.lose();
}
function useHint() {
  if (game.screen !== 'play' || game.paused) return;
  if (game.hints <= 0) { toast('No hints left in this scene!'); return; }
  const left = level().diffs.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  game.hints -= 1;
  game.score = Math.max(0, game.score - 40);
  game.hintPulse = { x: d.x, y: d.y, until: performance.now() + 2400 };
  toast('💡 Look where the rings pulse… (−40)');
  sfx.hint();
}
function pressButton(id) {
  ensureAudio(); sfx.click();
  if (id === 'start') startLevel(0, false);
  else if (id === 'next') startLevel(game.level + 1);
  else if (id === 'retry') startLevel(game.level, false);
  else if (id === 'again') startLevel(0, false);
  else if (id === 'hint') useHint();
  else if (id === 'zoom') game.magnifier = !game.magnifier;
  else if (id === 'pause') game.paused = !game.paused;
  else if (id === 'resume') game.paused = false;
}

// --------------------------------------------------------------- input
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
}
canvas.addEventListener('pointermove', (e) => { game.mouse = toGame(e); });
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const p = toGame(e); game.mouse = p;
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { pressButton(b.id); return; }
  }
  if (game.screen === 'play' && !game.paused) clickPicture(p.x, p.y);
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'z') game.magnifier = !game.magnifier;
  else if (k === 'p' || k === ' ') { if (game.screen === 'play') game.paused = !game.paused; e.preventDefault(); }
  else if (k === 'enter') {
    if (game.screen === 'title') pressButton('start');
    else if (game.screen === 'levelwin') pressButton('next');
    else if (game.screen === 'gameover') pressButton('retry');
    else if (game.screen === 'champion') pressButton('again');
  }
});
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

// Screenshot staging: ?shot=play|orbit|city|end renders a deterministic
// scene — the real game mid-play, some differences already ringed green on
// both pictures, several still hiding, counter/streak/timer mid-action.
// The first screenshot is the cover, so it is the densest gameplay frame,
// never the title screen.
if (shot) {
  const stage = (index, foundIds, opts = {}) => {
    startLevel(index, false);
    game.found = new Set(foundIds);
    game.score = opts.score ?? 0;
    game.streak = opts.streak ?? 0;
    game.timeLeft = opts.timeLeft ?? level().time;
    game.hints = opts.hints ?? 3;
    if (opts.hintId) {
      const d = level().diffs.find((diff) => diff.id === opts.hintId);
      game.hintPulse = { x: d.x, y: d.y, until: performance.now() + 60000 };
    }
    if (opts.magnifierAt) { game.magnifier = true; game.mouse = opts.magnifierAt; }
    if (opts.toastText) toast(opts.toastText);
  };
  if (shot === 'play') {
    // Harbor Morning, half cleared: four ringed, four still hiding.
    stage(0, ['sunface', 'cloud', 'bird', 'sail'], {
      score: 550, streak: 4, timeLeft: 96, hintId: 'flag',
      toastText: '✓ The big sail changed colour  +175',
    });
  } else if (shot === 'orbit') {
    // Cat in Orbit: planet, alien and rocket fin found, hint pulsing.
    stage(3, ['planet', 'alien', 'fin'], {
      score: 1450, streak: 3, timeLeft: 88, hints: 2, hintId: 'flag',
      toastText: '✓ A rocket fin turned blue  +150',
    });
  } else if (shot === 'city') {
    // City Night finale with the magnifier zoomed on the lit billboard.
    stage(5, ['billboard', 'bus', 'hydrant'], {
      score: 2310, streak: 3, timeLeft: 74, hints: 2, hintId: 'antenna',
      magnifierAt: { x: PANELS[1].x + 377, y: PANELS[1].y + 172 },
      toastText: '✓ The bus turned blue  +150',
    });
  } else if (shot === 'end') {
    // Champion screen over the fully ringed final scene.
    stage(5, LEVELS[5].diffs.map((d) => d.id), { score: 2840, timeLeft: 41 });
    game.mistakes = 4; game.best = 2840;
    game.screen = 'champion';
  } else {
    game.screen = 'title';
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - game.lastTick) / 1000 || 0);
  game.lastTick = now;
  if (game.screen === 'play' && !game.paused && !shot) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) { game.timeLeft = 0; gameOver(); }
  }
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const dpr = canvas.width / r.width;
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale,
    dpr * (r.width - W * scale) / 2, dpr * (r.height - H * scale) / 2);
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
