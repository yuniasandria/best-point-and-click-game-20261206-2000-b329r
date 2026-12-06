// The Last Light of Gullrock — canvas painting.
// Every pixel is drawn with the 2D canvas API: no images, no network, no fonts
// beyond the system stack. Canvas is 1280x800: scene 0..640, dialogue 640..720,
// inventory strip 720..800. `t` is seconds; shot mode passes a fixed t so a
// render is repeatable.
import { HOTSPOTS, INTRO } from './story.js';
import { ITEMS } from './state.js';

export const W = 1280;
export const H = 800;

// Small deterministic hash so rain and embers never need Math.random.
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function pill(ctx, x, y, text, active) {
  ctx.font = '600 15px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = active ? 'rgba(255, 196, 66, 0.95)' : 'rgba(10, 16, 28, 0.78)';
  ctx.strokeStyle = active ? '#fff3c4' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x - w / 2, y, w, 24, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = active ? '#231a00' : '#f4ead2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 13);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

// ---- characters & props -------------------------------------------------

function drawBeak(ctx, x, y, s, t) {
  // Captain Beak the gull, perched, head bobbing slightly.
  const bob = Math.sin(t * 1.4) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  // tail + body
  ctx.fillStyle = '#f2f4f6';
  ctx.beginPath();
  ctx.ellipse(0, 0, 46, 34, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath();
  ctx.ellipse(-6, -4, 34, 18, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // head
  ctx.fillStyle = '#f7f8fa';
  ctx.beginPath();
  ctx.arc(34, -26, 20, 0, Math.PI * 2);
  ctx.fill();
  // beak
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(50, -30);
  ctx.lineTo(72, -22);
  ctx.lineTo(50, -18);
  ctx.closePath();
  ctx.fill();
  // eye
  ctx.fillStyle = '#101828';
  ctx.beginPath();
  ctx.arc(38, -30, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // captain's hat
  ctx.fillStyle = '#1e3a5f';
  ctx.beginPath();
  ctx.ellipse(34, -44, 24, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(14, -58, 40, 16);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(14, -46, 40, 4);
  // legs
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, 30);
  ctx.lineTo(-12, 44);
  ctx.moveTo(10, 30);
  ctx.lineTo(10, 44);
  ctx.stroke();
  ctx.restore();
}

function drawMarrow(ctx, x, y, s, lit) {
  // The mail ship Marrow, a small steamer with one lit porthole row.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#1a2433';
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(70, 0);
  ctx.lineTo(52, 22);
  ctx.lineTo(-52, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22344a';
  ctx.fillRect(-34, -26, 68, 26);
  ctx.fillStyle = '#31465e';
  ctx.fillRect(-10, -48, 14, 24);
  ctx.fillStyle = lit ? '#ffd166' : '#5a6b80';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-26 + i * 18, -12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d8dee6';
  ctx.beginPath();
  ctx.moveTo(30, -48);
  ctx.lineTo(30, -26);
  ctx.lineTo(44, -26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLamp(ctx, x, y, lit, t) {
  // The great lamp: brass pedestal, glass housing, flame when lit.
  const flick = lit ? Math.sin(t * 9) * 3 + Math.sin(t * 23) * 1.5 : 0;
  if (lit) {
    const glow = ctx.createRadialGradient(x, y - 60, 10, x, y - 60, 260);
    glow.addColorStop(0, 'rgba(255, 214, 110, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 110, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 60, 260, 0, Math.PI * 2);
    ctx.fill();
  }
  // pedestal
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(x - 70, y + 60, 140, 26);
  ctx.fillStyle = '#6d551f';
  ctx.fillRect(x - 46, y + 10, 92, 52);
  // glass housing
  ctx.fillStyle = lit ? 'rgba(255, 226, 140, 0.9)' : 'rgba(120, 140, 165, 0.55)';
  ctx.beginPath();
  ctx.moveTo(x - 62, y + 10);
  ctx.lineTo(x - 46, y - 110);
  ctx.lineTo(x + 46, y - 110);
  ctx.lineTo(x + 62, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d2f10';
  ctx.lineWidth = 5;
  ctx.stroke();
  // frame bars
  ctx.strokeStyle = '#3d2f10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 112);
  ctx.lineTo(x, y + 10);
  ctx.stroke();
  // flame
  if (lit) {
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.ellipse(x + flick, y - 52, 16, 30 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.ellipse(x + flick, y - 44, 9, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2c3542';
    ctx.beginPath();
    ctx.ellipse(x, y - 46, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // cap
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 110);
  ctx.lineTo(x, y - 150);
  ctx.lineTo(x + 52, y - 110);
  ctx.closePath();
  ctx.fill();
}

function drawRain(ctx, t, x0, y0, w, h) {
  ctx.strokeStyle = 'rgba(180, 205, 235, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const rx = x0 + hash(i * 3 + 1) * w;
    const ry = y0 + ((hash(i * 7 + 2) * h + t * 260) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 8, ry + 22);
    ctx.stroke();
  }
}

function drawBeam(ctx, x, y, t) {
  // The lit beam sweeping out of the storm window toward the sea.
  const sweep = Math.sin(t * 0.5) * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5 + sweep);
  const grad = ctx.createLinearGradient(0, 0, -420, 0);
  grad.addColorStop(0, 'rgba(255, 226, 140, 0.85)');
  grad.addColorStop(1, 'rgba(255, 226, 140, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(-420, -110);
  ctx.lineTo(-420, 110);
  ctx.lineTo(0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---- scenes --------------------------------------------------------------

function drawLampRoom(ctx, state, t) {
  const f = state.flags;
  // walls + floor
  const wall = ctx.createLinearGradient(0, 0, 0, 640);
  wall.addColorStop(0, f.lampLit ? '#2c3a52' : '#1d2735');
  wall.addColorStop(1, f.lampLit ? '#3d4c66' : '#232f40');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 640);
  ctx.fillStyle = f.lampLit ? '#4a3a28' : '#2e2a22';
  ctx.fillRect(0, 560, W, 80);
  // stone courses
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 60; y < 560; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // storm window + sea
  ctx.fillStyle = '#0b1524';
  ctx.fillRect(60, 110, 300, 280);
  const sea = ctx.createLinearGradient(0, 300, 0, 390);
  sea.addColorStop(0, '#12283f');
  sea.addColorStop(1, '#0a1626');
  ctx.fillStyle = sea;
  ctx.fillRect(72, 300, 276, 78);
  ctx.strokeStyle = 'rgba(200,220,240,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wy = 312 + i * 14;
    ctx.beginPath();
    ctx.moveTo(80 + hash(i + 9) * 40, wy);
    ctx.quadraticCurveTo(160 + Math.sin(t * 1.2 + i) * 12, wy - 6, 340 - hash(i + 4) * 30, wy);
    ctx.stroke();
  }
  drawRain(ctx, t, 72, 122, 276, 170);
  drawMarrow(ctx, 210, 330, 0.85, f.lampLit);
  // window frame
  ctx.strokeStyle = '#6d551f';
  ctx.lineWidth = 10;
  ctx.strokeRect(60, 110, 300, 280);
  ctx.beginPath();
  ctx.moveTo(210, 110);
  ctx.lineTo(210, 390);
  ctx.moveTo(60, 250);
  ctx.lineTo(360, 250);
  ctx.stroke();
  if (f.lampLit) drawBeam(ctx, 360, 250, t);

  // stairs down (bottom left)
  ctx.fillStyle = '#3a332a';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(60 + i * 8, 500 + i * 18, 220 - i * 16, 16);
  }
  ctx.fillStyle = '#54483a';
  ctx.fillRect(60, 486, 220, 14);

  // the great lamp, centre
  drawLamp(ctx, 640, 330, f.lampLit, t);

  // bell rope (right)
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(1135, 90);
  ctx.lineTo(1135, 300 + Math.sin(t * 0.8) * 4);
  ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(1135, 312 + Math.sin(t * 0.8) * 4, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.arc(1135, 84, 26, 0, Math.PI);
  ctx.fill();
  ctx.fillRect(1109, 78, 52, 10);

  // Captain Beak on the rail
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(800, 520, 240, 16);
  ctx.fillRect(820, 536, 14, 40);
  ctx.fillRect(1000, 536, 14, 40);
  drawBeak(ctx, 905, 500, 1, t);

  // title plaque
  ctx.fillStyle = 'rgba(10,16,28,0.7)';
  roundRect(ctx, 440, 18, 400, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Lamp Room — Gullrock Light', 640, 41);
}

function drawCottage(ctx, state, t) {
  const f = state.flags;
  // wooden walls + floor
  const wall = ctx.createLinearGradient(0, 0, 0, 640);
  wall.addColorStop(0, '#5a4128');
  wall.addColorStop(1, '#3f2d1b');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 640);
  ctx.fillStyle = '#2c1f12';
  ctx.fillRect(0, 560, W, 80);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 80; x < W; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  // rug
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 590, 300, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 590, 260, 26, 0, 0, Math.PI * 2);
  ctx.stroke();

  // oil shelf (left)
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(120, 340, 220, 16);
  ctx.fillRect(120, 180, 220, 16);
  ctx.fillRect(132, 196, 12, 144);
  ctx.fillRect(316, 196, 12, 144);
  if (!hasItemOil(state)) {
    // oil can on the shelf
    ctx.fillStyle = '#3f6d8e';
    ctx.fillRect(190, 268, 64, 72);
    ctx.fillStyle = '#2c4f68';
    ctx.beginPath();
    ctx.moveTo(254, 288);
    ctx.lineTo(286, 268);
    ctx.lineTo(286, 300);
    ctx.lineTo(254, 312);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(214, 252, 16, 18);
  }
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.arc(292, 320, 12, 0, Math.PI * 2);
  ctx.fill();

  // door to the lamp room
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(380, 180, 180, 380);
  ctx.strokeStyle = '#2c1f12';
  ctx.lineWidth = 6;
  ctx.strokeRect(380, 180, 180, 380);
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath();
  ctx.arc(526, 380, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 120, 0.12)';
  ctx.fillRect(390, 190, 160, 360);

  // table + teacup
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(600, 470, 250, 18);
  ctx.fillRect(620, 488, 16, 72);
  ctx.fillRect(814, 488, 16, 72);
  // teacup
  if (!f.teacupLifted) {
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath();
    ctx.arc(715, 448, 26, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(689, 448, 52, 8);
    ctx.strokeStyle = '#e8e2d4';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(744, 440, 12, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else {
    // teacup tipped on its side, key glinting where it hid
    ctx.fillStyle = '#e8e2d4';
    ctx.save();
    ctx.translate(758, 452);
    ctx.rotate(1.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8e2d4';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(22, 0, 9, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.restore();
    if (!f.keyTaken) {
      const glint = 0.6 + Math.sin(t * 3) * 0.4;
      ctx.fillStyle = `rgba(255, 209, 102, ${glint})`;
      ctx.beginPath();
      ctx.arc(700, 452, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d8b25a';
      ctx.beginPath();
      ctx.arc(700, 452, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a6d2f';
      ctx.fillRect(706, 448, 16, 5);
      ctx.beginPath();
      ctx.arc(726, 450, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // dresser + drawer
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(880, 380, 220, 180);
  ctx.strokeStyle = '#2c1f12';
  ctx.lineWidth = 5;
  ctx.strokeRect(880, 380, 220, 180);
  ctx.fillStyle = f.drawerUnlocked ? '#5a4028' : '#3a2818';
  ctx.fillRect(898, 400, 175, 70);
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 2;
  ctx.strokeRect(898, 400, 175, 70);
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath();
  ctx.arc(985, 435, 7, 0, Math.PI * 2);
  ctx.fill();
  if (f.drawerUnlocked && !f.matchesTaken) {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(950, 414, 65, 42);
    ctx.fillStyle = '#f4ead2';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 982, 439);
  }
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(898, 490, 175, 50);
  ctx.strokeStyle = '#2c1f12';
  ctx.strokeRect(898, 490, 175, 50);

  // cold hearth (right)
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(1120, 380, 140, 180);
  ctx.fillStyle = '#171717';
  ctx.beginPath();
  ctx.arc(1190, 500, 48, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(1130, 330, 120, 50);
  ctx.fillStyle = '#777';
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('cold ashes', 1190, 540);

  // title plaque
  ctx.fillStyle = 'rgba(10,16,28,0.7)';
  roundRect(ctx, 440, 18, 400, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("The Keeper's Cottage", 640, 41);
}

function hasItemOil(state) {
  return state.inventory.includes('oil');
}

// ---- inventory icons ------------------------------------------------------

export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'oil') {
    ctx.fillStyle = '#3f6d8e';
    ctx.fillRect(-16, -12, 32, 36);
    ctx.fillStyle = '#2c4f68';
    ctx.beginPath();
    ctx.moveTo(16, -2);
    ctx.lineTo(30, -12);
    ctx.lineTo(30, 4);
    ctx.lineTo(16, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(-6, -20, 10, 10);
  } else if (id === 'key') {
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-8, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.lineTo(26, 0);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 9);
    ctx.moveTo(26, 0);
    ctx.lineTo(26, 9);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-18, -14, 36, 28);
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(-18, -4, 36, 8);
    ctx.fillStyle = '#f4ead2';
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCH', 0, 14);
  }
  ctx.restore();
}

// ---- frame -----------------------------------------------------------------

export function drawFrame(ctx, state, t) {
  if (state.scene === 'lamp') drawLampRoom(ctx, state, t);
  else drawCottage(ctx, state, t);

  // hotspot labels (highlighted one glows)
  const spots = HOTSPOTS[state.scene];
  spots.forEach((h, i) => {
    const active = i === state.highlight;
    if (active) {
      ctx.strokeStyle = 'rgba(255, 196, 66, 0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, h.x, h.y, h.w, h.h, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    pill(ctx, h.x + h.w / 2, h.y - 30, h.label, active);
  });

  // dialogue bar
  ctx.fillStyle = '#101623';
  ctx.fillRect(0, 640, W, 80);
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(W, 640);
  ctx.stroke();
  ctx.fillStyle = '#f4ead2';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const msg = state.message || INTRO;
  wrapText(ctx, msg, 24, 668, W - 48, 24);

  // inventory strip
  ctx.fillStyle = '#0a0f1a';
  ctx.fillRect(0, 720, W, 80);
  ctx.fillStyle = '#8a93a6';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKETS  ·  click an object to hold it  ·  Tab cycles, Enter uses, 1–3 select, Esc closes', 24, 742);
  for (let i = 0; i < 3; i++) {
    const sx = 24 + i * 120;
    const sy = 752;
    ctx.fillStyle = state.selected === i ? 'rgba(255, 196, 66, 0.25)' : 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = state.selected === i ? '#ffc442' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = state.selected === i ? 3 : 1.5;
    roundRect(ctx, sx, sy, 108, 40, 8);
    ctx.fill();
    ctx.stroke();
    const id = state.inventory[i];
    if (id) {
      drawItemIcon(ctx, id, sx + 24, sy + 20, 0.8);
      ctx.fillStyle = '#f4ead2';
      ctx.font = '600 14px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(ITEMS[id].name, sx + 44, sy + 25);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText('— empty —', sx + 12, sy + 25);
    }
    ctx.fillStyle = '#8a93a6';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(String(i + 1), sx + 96, sy + 14);
  }
  ctx.fillStyle = '#8a93a6';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Gullrock Light · night of the storm', W - 24, 742);
  ctx.fillText(`Step ${Math.min(state.step, 5)} of 5 — ${state.flags.won ? 'the Marrow is safe' : 'guide her home'}`, W - 24, 772);

  // win overlay
  if (state.flags.won) {
    ctx.fillStyle = 'rgba(8, 12, 24, 0.82)';
    ctx.fillRect(0, 0, W, 640);
    const grad = ctx.createLinearGradient(0, 120, 0, 520);
    grad.addColorStop(0, '#f7d774');
    grad.addColorStop(1, '#e8a93c');
    ctx.fillStyle = grad;
    roundRect(ctx, 290, 130, 700, 380, 18);
    ctx.fill();
    ctx.fillStyle = '#231a00';
    ctx.font = '700 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE MARROW IS SAFE', 640, 200);
    ctx.font = '20px Georgia, serif';
    wrapText(ctx, 'The beam found her in the storm, the bell called her home, and Captain Beak is already bragging about it to the waves.', 360, 248, 560, 28);
    drawMarrow(ctx, 640, 360, 0.9, true);
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText(`Finished in ${state.moves} moves — Wren, keeper of Gullrock Light.`, 640, 440);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Click anywhere to play again.', 640, 478);
  }
}
