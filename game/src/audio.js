// Small WebAudio chimes, made on the spot: no files, no network.
// A found difference rings a soft bell; a miss thuds like a fingertip on glass.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function chimeFound(streak) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.5, 'sine', 0.16);
  tone(base * 2, 0.02, 0.34, 'sine', 0.06);
}

export function thudMiss() {
  tone(150, 0, 0.16, 'triangle', 0.12);
  tone(96, 0.01, 0.2, 'sine', 0.1);
}

export function hintShimmer() {
  tone(1180, 0, 0.4, 'sine', 0.07);
  tone(1560, 0.09, 0.45, 'sine', 0.06);
}

export function fanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.7, 'sine', 0.14));
}
