// The Last Light of Gullrock — synthesized WebAudio sounds.
// No audio files, no network: every sound is built from oscillators and
// filtered noise. The AudioContext is created lazily on the first user gesture
// (browsers block audio before one); shot and self-test modes never call this.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function audio() {
  if (muted || typeof window === 'undefined') return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(ac, freq, dur, type = 'sine', gain = 0.12, when = 0) {
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(ac, dur, filterFreq, gain = 0.08, when = 0) {
  const t0 = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(ac.destination);
  src.start(t0);
}

// name: 'click' | 'flame' | 'bell' | 'win' | 'pour'
export function playSound(name) {
  const ac = audio();
  if (!ac) return;
  try {
    switch (name) {
      case 'click':
        tone(ac, 660, 0.08, 'triangle', 0.08);
        break;
      case 'pour':
        noise(ac, 0.5, 900, 0.1);
        break;
      case 'flame':
        noise(ac, 0.7, 2400, 0.07);
        tone(ac, 220, 0.4, 'sine', 0.05);
        break;
      case 'bell':
        tone(ac, 392, 1.6, 'sine', 0.16);
        tone(ac, 587, 1.4, 'sine', 0.1, 0.02);
        tone(ac, 784, 1.0, 'sine', 0.06, 0.04);
        break;
      case 'win':
        [523, 659, 784, 1047].forEach((f, i) => tone(ac, f, 0.5, 'triangle', 0.1, i * 0.14));
        tone(ac, 392, 1.4, 'sine', 0.1, 0.56);
        break;
      default:
        break;
    }
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}
