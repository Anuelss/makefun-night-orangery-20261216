// The Night Orangery — a spot-the-difference hunt in a glasshouse after dark.
// Two paintings of the same room hang side by side; ten small things differ.
// Click either picture (or steer the brass reticle with the arrow keys and
// press Enter) to mark a difference before the lanterns burn down.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { paintScene } from './paint.js';
import { chimeFound, thudMiss, hintShimmer, fanfare, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

const PANELS = [
  { x: 24, y: 112, w: 588, h: 470 },
  { x: 668, y: 112, w: 588, h: 470 },
];
const SX = PANELS[0].w / PANEL_W;
const SY = PANELS[0].h / PANEL_H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  levelIndex: 0,
  found: new Set(),
  wrong: [],            // {x, y, side, at}
  hintAt: null,         // {key, at}
  hintsLeft: 3,
  secondsLeft: 240,
  score: 0,
  streak: 0,
  misses: 0,
  phase: 'playing',     // playing | won | lost
  toast: '',
  toastAt: 0,
  reticle: { x: 300, y: 240 },
  showReticle: false,
  startedAt: performance.now(),
  frozen: false,
};

function level() {
  return LEVELS[state.levelIndex];
}

function remaining() {
  return level().differences.length - state.found.size;
}

function startLevel(index, keepScore = false) {
  state.levelIndex = index;
  state.found = new Set();
  state.wrong = [];
  state.hintAt = null;
  state.hintsLeft = level().hints;
  state.secondsLeft = level().seconds;
  state.streak = 0;
  state.misses = 0;
  state.phase = 'playing';
  state.toast = level().name + ' — find all ' + level().differences.length + ' differences.';
  state.toastAt = performance.now();
  if (!keepScore) state.score = 0;
}

function guess(px, py, side) {
  if (state.phase !== 'playing' || state.frozen) return;
  const hit = level().differences.find((d) =>
    !state.found.has(d.key) && Math.hypot(d.x - px, d.y - py) <= d.r + 6);
  const already = level().differences.find((d) =>
    state.found.has(d.key) && Math.hypot(d.x - px, d.y - py) <= d.r + 6);
  if (hit) {
    state.found.add(hit.key);
    state.streak += 1;
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.toast = 'Found: ' + hit.label + '  +' + gained;
    state.toastAt = performance.now();
    if (state.hintAt && state.hintAt.key === hit.key) state.hintAt = null;
    chimeFound(state.streak);
    if (remaining() === 0) {
      state.phase = 'won';
      const bonus = Math.round(state.secondsLeft) * 5;
      state.score += bonus;
      state.toast = 'Every difference found. Lantern bonus +' + bonus + '.';
      state.toastAt = performance.now();
      fanfare();
    }
  } else if (!already) {
    state.misses += 1;
    state.streak = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - 5);
    state.score = Math.max(0, state.score - 30);
    state.wrong.push({ x: px, y: py, side, at: performance.now() });
    state.toast = 'Nothing changed there — five seconds of lantern light lost.';
    state.toastAt = performance.now();
    thudMiss();
  }
}

function useHint() {
  if (state.phase !== 'playing' || state.frozen || state.hintsLeft <= 0) return;
  const open = level().differences.filter((d) => !state.found.has(d.key));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintAt = { key: pick.key, at: performance.now() };
  state.toast = 'A firefly circles somewhere worth a second look…';
  state.toastAt = performance.now();
  hintShimmer();
}

// ---- drawing -------------------------------------------------------------

function roundRect(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function text(str, x, y, font, colour, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawHeader(now) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#16302a');
  g.addColorStop(1, '#0a1c17');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);

  text('THE NIGHT ORANGERY', 28, 34, '700 34px Georgia, serif', '#f3e9cf');
  text(level().name + '  ·  spot the difference', 30, 70, 'italic 19px Georgia, serif', '#c9b98f');

  // The counter the whole hunt hangs on: how many remain, big and central.
  const left = remaining();
  roundRect(520, 14, 240, 72, 36, left === 0 ? '#2e7d4f' : '#f3e9cf');
  text(left === 0 ? 'ALL FOUND' : left + ' LEFT', 640, 42, '800 38px Georgia, serif',
    left === 0 ? '#f3e9cf' : '#22301f', 'center');
  const total = level().differences.length;
  for (let i = 0; i < total; i++) {
    const x = 640 + (i - (total - 1) / 2) * 19;
    ctx.beginPath();
    ctx.arc(x, 70, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? '#57a86b' : 'rgba(34,48,31,0.25)';
    ctx.fill();
  }

  // Lantern timer.
  const secs = Math.max(0, Math.ceil(state.secondsLeft));
  const clock = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
  const urgent = secs <= 30 && state.phase === 'playing';
  text('🕯 ' + clock, 1252, 34, '700 32px Georgia, serif', urgent ? '#ff9d7a' : '#f3e9cf', 'right');
  roundRect(1012, 58, 240, 12, 6, 'rgba(243,233,207,0.18)');
  const frac = Math.max(0, Math.min(1, state.secondsLeft / level().seconds));
  if (frac > 0) roundRect(1012, 58, 240 * frac, 12, 6, urgent ? '#e06a4a' : '#e8b34b');
  text('Score ' + state.score, 1252, 88, '600 18px Georgia, serif', '#c9b98f', 'right');
  if (state.streak >= 2) {
    text('streak ×' + state.streak, 28, 94, 'italic 16px Georgia, serif', '#ffd98a');
  }
  void now;
}

function drawPanel(side, now) {
  const p = PANELS[side];
  // Brass frame.
  roundRect(p.x - 7, p.y - 7, p.w + 14, p.h + 14, 14, '#8a6a34');
  roundRect(p.x - 3, p.y - 3, p.w + 6, p.h + 6, 10, '#c9a45c');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, p.h, 7);
  ctx.clip();
  ctx.translate(p.x, p.y);
  ctx.scale(SX, SY);
  const variants = side === 1
    ? new Set(level().differences.map((d) => d.key))
    : new Set();
  paintScene(ctx, level(), variants);

  // Found markers ring the spot in both pictures.
  for (const d of level().differences) {
    if (!state.found.has(d.key)) continue;
    const pulse = 1 + Math.sin(now / 320 + d.x) * 0.05;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.92 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe27a';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 0.92 * pulse + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(46,125,79,0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const bx = d.x + d.r * 0.66, by = d.y - d.r * 0.66;
    ctx.beginPath();
    ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#2e7d4f';
    ctx.fill();
    ctx.strokeStyle = '#f3e9cf';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bx - 6, by);
    ctx.lineTo(bx - 1.5, by + 5);
    ctx.lineTo(bx + 7, by - 5.5);
    ctx.stroke();
  }

  // A hint is a firefly circling the neighbourhood, never the exact spot.
  if (state.hintAt) {
    const d = level().differences.find((x) => x.key === state.hintAt.key);
    if (d && !state.found.has(d.key)) {
      const age = (now - state.hintAt.at) / 1000;
      if (age < 4 || state.frozen) {
        const rr = d.r * 2.1 + Math.sin(now / 240) * 7;
        ctx.beginPath();
        ctx.arc(d.x, d.y, rr, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,226,122,0.95)';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([11, 9]);
        ctx.lineDashOffset = -now / 28;
        ctx.stroke();
        ctx.setLineDash([]);
        const a = now / 420;
        ctx.beginPath();
        ctx.arc(d.x + Math.cos(a) * rr, d.y + Math.sin(a) * rr, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#ffe27a';
        ctx.fill();
      }
    }
  }

  // Wrong guesses fade as a chalk cross.
  state.wrong = state.wrong.filter((w) => now - w.at < 1100 || state.frozen);
  for (const w of state.wrong) {
    if (w.side !== side) continue;
    const alpha = state.frozen ? 0.95 : Math.max(0, 1 - (now - w.at) / 1100);
    ctx.strokeStyle = 'rgba(255,110,90,' + alpha + ')';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w.x - 13, w.y - 13);
    ctx.lineTo(w.x + 13, w.y + 13);
    ctx.moveTo(w.x + 13, w.y - 13);
    ctx.lineTo(w.x - 13, w.y + 13);
    ctx.stroke();
  }

  // The brass reticle mirrors across both pictures for keyboard hunters.
  if (state.showReticle && state.phase === 'playing') {
    const { x, y } = state.reticle;
    ctx.strokeStyle = '#ffe27a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
      ctx.moveTo(x + dx * 0.72, y + dy * 0.72);
      ctx.lineTo(x + dx, y + dy);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe27a';
    ctx.fill();
  }
  ctx.restore();
  text(side === 0 ? 'BEFORE' : 'AFTER', p.x + 16, p.y + 22, '700 15px Georgia, serif',
    'rgba(243,233,207,0.92)');
}

const BUTTONS = [
  { id: 'hint', x: 24, y: 648, w: 196, h: 48, label: () => '✦ Hint (' + state.hintsLeft + ')  [H]' },
  { id: 'restart', x: 236, y: 648, w: 196, h: 48, label: () => '↺ Restart  [R]' },
  { id: 'mute', x: 448, y: 648, w: 150, h: 48, label: () => (isMuted() ? '♪ Muted  [M]' : '♪ Sound  [M]') },
];

function drawFooter(now) {
  const toastAge = now - state.toastAt;
  if (state.toast && (toastAge < 5200 || state.frozen || state.phase !== 'playing')) {
    text(state.toast, 640, 618, 'italic 21px Georgia, serif', '#f3e9cf', 'center');
  } else {
    text('Click a difference in either picture — or steer with ← ↑ ↓ → and press Enter.',
      640, 618, 'italic 19px Georgia, serif', 'rgba(243,233,207,0.75)', 'center');
  }
  for (const b of BUTTONS) {
    const dim = b.id === 'hint' && state.hintsLeft <= 0;
    roundRect(b.x, b.y, b.w, b.h, 12, dim ? 'rgba(243,233,207,0.08)' : 'rgba(243,233,207,0.14)',
      'rgba(201,164,92,0.7)');
    text(b.label(), b.x + b.w / 2, b.y + b.h / 2 + 1, '600 18px Georgia, serif',
      dim ? 'rgba(243,233,207,0.4)' : '#f3e9cf', 'center');
  }
  // Evening tabs.
  LEVELS.forEach((lv, i) => {
    const x = 830 + i * 142;
    const active = i === state.levelIndex;
    roundRect(x, 648, 130, 48, 12, active ? '#e8b34b' : 'rgba(243,233,207,0.12)',
      'rgba(201,164,92,0.7)');
    text((i + 1) + ' · ' + lv.short, x + 65, 673, '700 18px Georgia, serif',
      active ? '#22301f' : '#f3e9cf', 'center');
  });

  if (state.phase === 'won' || state.phase === 'lost') {
    ctx.fillStyle = 'rgba(6,18,15,0.62)';
    ctx.fillRect(0, 104, 1280, 492);
    const won = state.phase === 'won';
    text(won ? 'The orangery is whole again.' : 'The lanterns have burned down.',
      640, 320, '700 44px Georgia, serif', '#f3e9cf', 'center');
    text(won
      ? 'Score ' + state.score + ' · misses ' + state.misses + ' — press N for the next evening, R to replay.'
      : remaining() + ' differences were still hiding. Press R to light the lanterns again.',
    640, 366, 'italic 21px Georgia, serif', '#c9b98f', 'center');
  }
}

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.phase === 'playing' && !state.frozen) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      state.phase = 'lost';
      state.toast = 'Time. The remaining differences keep their secrets tonight.';
      state.toastAt = now;
      thudMiss();
    }
  }
  drawHeader(now);
  drawPanel(0, now);
  drawPanel(1, now);
  drawFooter(now);
  requestAnimationFrame(frame);
}

// ---- input ---------------------------------------------------------------

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const pt = canvasPoint(event);
  for (const b of BUTTONS) {
    if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
      if (b.id === 'hint') useHint();
      if (b.id === 'restart') startLevel(state.levelIndex);
      if (b.id === 'mute') setMuted(!isMuted());
      return;
    }
  }
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 830 + i * 142;
    if (pt.x >= x && pt.x <= x + 130 && pt.y >= 648 && pt.y <= 696) {
      startLevel(i, true);
      return;
    }
  }
  PANELS.forEach((p, side) => {
    if (pt.x >= p.x && pt.x <= p.x + p.w && pt.y >= p.y && pt.y <= p.y + p.h) {
      state.showReticle = false;
      guess((pt.x - p.x) / SX, (pt.y - p.y) / SY, side);
    }
  });
});

canvas.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 46 : 16;
  const k = event.key;
  if (k.startsWith('Arrow')) {
    event.preventDefault();
    state.showReticle = true;
    if (k === 'ArrowLeft') state.reticle.x -= step;
    if (k === 'ArrowRight') state.reticle.x += step;
    if (k === 'ArrowUp') state.reticle.y -= step;
    if (k === 'ArrowDown') state.reticle.y += step;
    state.reticle.x = Math.max(8, Math.min(PANEL_W - 8, state.reticle.x));
    state.reticle.y = Math.max(8, Math.min(PANEL_H - 8, state.reticle.y));
  } else if (k === 'Enter' || k === ' ') {
    event.preventDefault();
    state.showReticle = true;
    guess(state.reticle.x, state.reticle.y, 0);
  } else if (k === 'h' || k === 'H') useHint();
  else if (k === 'r' || k === 'R') startLevel(state.levelIndex);
  else if (k === 'm' || k === 'M') setMuted(!isMuted());
  else if (k === 'n' || k === 'N') {
    startLevel((state.levelIndex + 1) % LEVELS.length, true);
  } else if (['1', '2', '3'].includes(k)) {
    startLevel(Number(k) - 1, true);
  }
});

// ---- screenshot staging ----------------------------------------------------
// ?shot=cover|rain|midnight|hunt freezes a real mid-hunt moment: markers on
// the differences already found, several still hiding, the counter mid-count.

function stageShot(name) {
  state.frozen = true;
  if (name === 'rain') {
    startLevel(1);
    state.found = new Set(['birdGone', 'cupColour', 'signLetter']);
    state.secondsLeft = 138;
    state.score = 375;
    state.streak = 3;
    state.hintsLeft = 2;
    state.hintAt = { key: 'telescopeLens', at: performance.now() };
    state.toast = 'Found: The plaque lost a letter  +150';
  } else if (name === 'midnight') {
    startLevel(2);
    state.found = new Set(['moonCrater', 'catBell', 'bulbColour', 'fernFrond', 'clockSecond']);
    state.secondsLeft = 96;
    state.score = 725;
    state.streak = 5;
    state.hintsLeft = 1;
    state.toast = 'Found: The fern grew a frond  +200';
  } else if (name === 'hunt') {
    startLevel(0);
    state.found = new Set(['moonFull', 'vaseFlowers']);
    state.secondsLeft = 201;
    state.score = 225;
    state.streak = 2;
    state.showReticle = true;
    state.reticle = { x: 404, y: 330 };
    state.wrong = [{ x: 250, y: 250, side: 1, at: performance.now() }];
    state.toast = 'Found: The vase changed its blooms  +125';
  } else {
    startLevel(0);
    state.found = new Set(['moonFull', 'lanternOut', 'clockHands', 'catAsleep']);
    state.secondsLeft = 192;
    state.score = 550;
    state.streak = 4;
    state.toast = 'Found: Marmalade fell asleep  +175';
  }
  state.toastAt = performance.now();
}

if (shot) stageShot(shot);
else startLevel(0);
canvas.focus();
requestAnimationFrame(frame);
