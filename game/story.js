// The Last Light of Gullrock — story copy, dialogue and hotspot definitions.
// All names, places and lines are original to this game.
import { hasItem } from './state.js';

function hasOil(state) { return hasItem(state, 'oil'); }

// Captain Beak's dialogue remembers how far Wren has got.
export function beakLine(state) {
  const f = state.flags;
  if (f.won) return 'Beak: "She\'s turning for the harbour, Wren. You did it, keeper."';
  if (f.lampLit) return 'Beak: "The beam is up! Now ring the fog bell so she knows it\'s us."';
  if (f.lampOiled) return 'Beak: "Oil\'s in. Strike a match, Wren — the Marrow is nearly on the rocks."';
  if (f.matchesTaken && hasOil(state)) return 'Beak: "Oil and matches both! Pour the oil in, then strike the flame."';
  if (f.matchesTaken) return 'Beak: "Matches! Now the lamp needs oil first, or the wick just smokes."';
  if (f.keyTaken) return 'Beak: "A key! The drawer by the hearth — that\'s where I saw the matches."';
  if (f.teacupLifted) return 'Beak: "Under the teacup, Wren! A brass key, shiny as a fish."';
  if (hasOil(state)) return 'Beak: "Oil! Good. But a lamp needs a flame too — check the cottage drawer."';
  return 'Beak: "The lamp is dead, Wren, and the Marrow is due before dawn. Find oil, find a flame."';
}

export const INTRO =
  'Wren, keeper of the Gullrock lighthouse. The great lamp has died in the storm, ' +
  'and the mail ship Marrow is due before dawn. Find oil, find a flame, light the lamp, ' +
  'ring the fog bell, and guide her home.';

// Hotspots: rects in the 1280x800 canvas. The scene area is y 0..640.
export const HOTSPOTS = {
  lamp: [
    { id: 'lamp', label: 'The Great Lamp', x: 520, y: 120, w: 240, h: 330,
      idle: 'The great lamp. Cold glass, a dry wick, and no light at all.' },
    { id: 'bell', label: 'Fog Bell Rope', x: 1080, y: 90, w: 110, h: 260,
      idle: 'The fog bell rope, swaying in the draught.' },
    { id: 'beak', label: 'Captain Beak', x: 830, y: 380, w: 170, h: 150,
      idle: 'A gull in a captain\'s hat, perched on the rail, watching you.' },
    { id: 'window', label: 'Storm Window', x: 60, y: 110, w: 300, h: 280,
      idle: 'Rain hammers the glass. Somewhere out there, the Marrow.' },
    { id: 'stairs', label: 'Stairs Down', x: 60, y: 480, w: 220, h: 140,
      idle: 'Stone stairs curling down to the keeper\'s cottage.' },
  ],
  cottage: [
    { id: 'teacup', label: 'Teacup', x: 640, y: 380, w: 150, h: 110,
      idle: 'Your teacup, still warm. Something glints underneath it.' },
    { id: 'drawer', label: 'Locked Drawer', x: 880, y: 380, w: 220, h: 180,
      idle: 'The dresser drawer. Locked, with a small brass keyhole.' },
    { id: 'shelf', label: 'Oil Shelf', x: 120, y: 180, w: 220, h: 180,
      idle: 'The shelf where the lamp oil lives.' },
    { id: 'hearth', label: 'Cold Hearth', x: 1120, y: 400, w: 140, h: 160,
      idle: 'The hearth is cold. The storm blew the fire out hours ago.' },
    { id: 'door', label: 'Door to Lamp Room', x: 380, y: 180, w: 180, h: 380,
      idle: 'The door up to the lamp room, banging in the wind.' },
  ],
};

export function hotspotsFor(scene) {
  return HOTSPOTS[scene];
}

export function hotspotById(scene, id) {
  return HOTSPOTS[scene].find((h) => h.id === id) || null;
}

// Wrong-item / wrong-order replies. Gentle, specific, never a dead end.
export const HINTS = {
  dryWick: 'Wren strikes a match — the wick only smokes. It needs oil first.',
  alreadyOiled: 'The lamp is already full of oil. It needs a flame now.',
  alreadyLit: 'The lamp is already burning bright. The beam sweeps the sea.',
  bellTooSoon: 'Beak: "Ring it after the lamp is lit, Wren — or she won\'t know it\'s us."',
  drawerLocked: 'Locked tight. The keyhole is small and brass.',
  drawerNoKey: 'Locked. Something small and brass would open this.',
  drawerAlreadyOpen: 'The drawer stands open. The matches are already in your pocket.',
  noMatch: 'That doesn\'t work here. Try another object — or just look.',
  hearthCold: 'No fire to borrow here. The storm killed the hearth hours ago.',
  windowStorm: 'Rain, black sea, and somewhere out there the Marrow, running blind.',
  windowLit: 'The beam cuts the rain — and there she is, the Marrow, turning for home.',
  stairsNote: 'The stairs are yours, whatever you carry.',
};
