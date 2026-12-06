// The Last Light of Gullrock — mouse + keyboard input.
// Mouse: click a hotspot to use it, click a pocket slot to hold that object.
// Keyboard: Tab cycles hotspots, Enter uses the highlighted one, 1-3 select a
// pocket object, Esc closes the message. A held item never blocks navigation:
// stairs and doors work with any selection.
import { hotspotsFor } from './story.js';
import { clearMessage, say } from './state.js';
import { restart, useHotspot } from './puzzles.js';

export function hotspotAt(state, x, y) {
  return hotspotsFor(state.scene).find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

export function pocketAt(x, y) {
  if (y < 752 || y > 792) return -1;
  for (let i = 0; i < 3; i++) {
    const sx = 24 + i * 120;
    if (x >= sx && x <= sx + 108) return i;
  }
  return -1;
}

export function handleClick(state, x, y, playSound) {
  // Win screen: any click restarts.
  if (state.flags.won) {
    restart(state);
    playSound('click');
    return;
  }
  const pocket = pocketAt(x, y);
  if (pocket !== -1) {
    if (pocket < state.inventory.length) {
      state.selected = state.selected === pocket ? -1 : pocket;
      const id = state.inventory[state.selected];
      if (id) say(state, `Holding the ${itemName(id)}. Click a hotspot to use it.`, 'system');
      else clearMessage(state);
      playSound('click');
    }
    return;
  }
  const spot = hotspotAt(state, x, y);
  if (spot) {
    state.highlight = hotspotsFor(state.scene).indexOf(spot);
    useHotspot(state, spot.id);
    playSound(state.flags.lampLit ? 'flame' : 'click');
  }
}

export function handleKey(state, key, playSound) {
  const spots = hotspotsFor(state.scene);
  if (key === 'Escape') {
    clearMessage(state);
    return;
  }
  if (key === 'Tab') {
    state.highlight = (state.highlight + 1) % spots.length;
    playSound('click');
    return;
  }
  if (key === 'Enter') {
    const spot = spots[state.highlight];
    if (spot) {
      useHotspot(state, spot.id);
      playSound('click');
    }
    return;
  }
  if (key >= '1' && key <= '3') {
    const i = Number(key) - 1;
    if (i < state.inventory.length) {
      state.selected = state.selected === i ? -1 : i;
      const id = state.inventory[state.selected];
      if (id) say(state, `Holding the ${itemName(id)}. Click a hotspot to use it.`, 'system');
      else clearMessage(state);
      playSound('click');
    }
    return;
  }
}

function itemName(id) {
  return { oil: 'Oil Can', key: 'Brass Key', matches: 'Matches' }[id] || id;
}
