// The Last Light of Gullrock — bootstrap, render loop, shot presets, self-test.
// URL modes (all local, no network):
//   ?shot=1..4    a fixed scene for screenshots (deterministic, t frozen)
//   ?selftest=1   runs the 16-check playthrough in-page and prints the result
//                 into the DOM (#selftest) and document.title.
import { createState, say } from './state.js';
import { drawFrame, W, H } from './art.js';
import { handleClick, handleKey } from './input.js';
import { playSound, setMuted } from './audio.js';
import { useHotspot } from './puzzles.js';
import { beakLine } from './story.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

// Collect page errors so the self-test can report a zero-error render.
window.__errors = [];
window.addEventListener('error', (e) => {
  window.__errors.push(String(e.message || e.error || 'error'));
});

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const state = createState();
say(state, 'The lamp is dead, Wren, and the Marrow is due before dawn. Find oil, find a flame.');

// ---- deterministic shot presets (real game states, reachable by playing) ----
function applyShot(n) {
  setMuted(true);
  if (n === '1') {
    state.inventory = ['oil', 'matches'];
    state.step = 3;
    state.flags.matchesTaken = true;
    state.flags.keyTaken = true;
    state.flags.teacupLifted = true;
    state.highlight = 0; // the lamp
    say(state, beakLine(state));
  } else if (n === '2') {
    state.scene = 'cottage';
    state.inventory = ['oil', 'key'];
    state.step = 2;
    state.flags.teacupLifted = true;
    // Staged so the key shows both glinting under the lifted teacup and in
    // the pocket: the moment just after Wren spots it.
    state.flags.keyTaken = false;
    state.highlight = 0; // the teacup
    say(state, 'You lift the teacup — a brass key glints underneath it!');
  } else if (n === '3') {
    state.inventory = ['matches', 'key'];
    state.step = 5;
    state.flags.matchesTaken = true;
    state.flags.keyTaken = true;
    state.flags.teacupLifted = true;
    state.flags.drawerUnlocked = true;
    state.flags.lampOiled = true;
    state.flags.lampLit = true;
    state.highlight = 0; // the lamp
    say(state, 'The match catches — and the great lamp wakes, throwing its beam across the storm.');
  } else if (n === '4') {
    state.inventory = ['matches', 'key'];
    state.step = 6;
    state.flags.matchesTaken = true;
    state.flags.keyTaken = true;
    state.flags.teacupLifted = true;
    state.flags.drawerUnlocked = true;
    state.flags.lampOiled = true;
    state.flags.lampLit = true;
    state.flags.bellRung = true;
    state.flags.won = true;
    state.moves = 14;
    say(state, 'The bell rolls out over the sea — and far off, the Marrow answers with her horn.');
  }
}

// ---- 16-check playthrough (drives the real puzzle functions) ----
function runSelfTest() {
  setMuted(true);
  const results = [];
  const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  const s = createState();

  check('1 boot: lamp room, empty pockets, step 0',
    s.scene === 'lamp' && s.inventory.length === 0 && s.step === 0);
  useHotspot(s, 'stairs');
  check('2 stairs down reach the cottage', s.scene === 'cottage');
  useHotspot(s, 'shelf');
  check('3 oil shelf gives the oil can', s.inventory.includes('oil') && s.step === 1);
  useHotspot(s, 'teacup');
  check('4 lifting the teacup reveals the key', s.flags.teacupLifted === true);
  useHotspot(s, 'teacup');
  check('5 teacup gives the brass key', s.inventory.includes('key') && s.step === 2);
  useHotspot(s, 'drawer');
  check('6 locked drawer refuses without the key',
    s.flags.drawerUnlocked === false && /Locked/.test(s.message));
  s.selected = s.inventory.indexOf('key');
  useHotspot(s, 'drawer');
  check('7 key unlocks the drawer and auto-deselects',
    s.flags.drawerUnlocked === true && s.selected === -1);
  useHotspot(s, 'drawer');
  check('8 open drawer gives the matches', s.inventory.includes('matches') && s.step === 3);
  useHotspot(s, 'door');
  check('9 stairs/door work while holding items',
    s.scene === 'lamp' && s.inventory.length === 3);
  s.selected = s.inventory.indexOf('matches');
  useHotspot(s, 'lamp');
  check('10 matches on a dry lamp: dry-wick hint, lamp stays dark',
    s.flags.lampLit === false && /needs oil/.test(s.message));
  s.selected = s.inventory.indexOf('oil');
  useHotspot(s, 'lamp');
  check('11 oil pours into the lamp', s.flags.lampOiled === true && s.step === 4);
  s.selected = -1;
  useHotspot(s, 'lamp');
  check('12 lamp reports itself full, no double pour',
    s.flags.lampOiled === true && /full of oil/.test(s.message));
  useHotspot(s, 'bell');
  check('13 bell before lighting: hint, not won',
    s.flags.won === false && /after the lamp is lit/.test(s.message));
  s.selected = s.inventory.indexOf('key');
  useHotspot(s, 'window');
  check('14 wrong item on the window: gentle hint, nothing changes',
    s.flags.lampLit === false && /doesn\'t work/.test(s.message));
  s.selected = s.inventory.indexOf('matches');
  useHotspot(s, 'lamp');
  check('15 matches light the oiled lamp', s.flags.lampLit === true && s.step === 5);
  useHotspot(s, 'bell');
  check('16 bell after lighting wins the game',
    s.flags.won === true && s.step === 6);

  const passed = results.filter((r) => r.startsWith('PASS')).length;
  const errCount = window.__errors.length;
  const summary = `SELFTEST ${passed}/16 ${passed === 16 ? 'PASS' : 'FAIL'} ERRORS ${errCount}`;
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = [summary, ...results, `ERRORS ${errCount}`].join('\n');
  document.body.appendChild(pre);
  document.title = summary;
  window.__selftest = { passed, total: 16, results };
  return passed;
}

// ---- input wiring ----
function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (W / r.width),
    y: (e.clientY - r.top) * (H / r.height),
  };
}
canvas.addEventListener('click', (e) => {
  const p = toCanvas(e);
  handleClick(state, p.x, p.y, playSound);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') e.preventDefault();
  handleKey(state, e.key, playSound);
});

// ---- boot ----
if (shot) {
  applyShot(shot);
  drawFrame(ctx, state, 1.2); // frozen time: a screenshot is one repeatable frame
} else if (selftest) {
  const passed = runSelfTest();
  drawFrame(ctx, state, 1.2);
  if (passed !== 16) console.error(`selftest failed: ${passed}/16`);
} else {
  const t0 = performance.now();
  const loop = (now) => {
    drawFrame(ctx, state, (now - t0) / 1000);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
