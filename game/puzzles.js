// The Last Light of Gullrock — puzzle logic.
// One entry point: useHotspot(state, id) applies the selected inventory object
// (if any) to a hotspot and updates the state. Navigation never checks the
// inventory, so a held item can never soft-lock the player. The brass key
// auto-deselects after unlocking the drawer, so the drawer can be opened for
// the matches.
import { addItem, hasItem, note, removeItem, say, selectedItem } from './state.js';
import { HINTS, beakLine, hotspotById } from './story.js';

export function useHotspot(state, id) {
  const f = state.flags;
  const held = selectedItem(state);
  note(state, `use ${id}${held ? ' with ' + held : ''}`);

  // Win screen: any click restarts.
  if (f.won) {
    restart(state);
    return;
  }

  switch (state.scene) {
    case 'lamp':
      return useLampRoom(state, id, held);
    case 'cottage':
      return useCottage(state, id, held);
    default:
      return;
  }
}

function useLampRoom(state, id, held) {
  const f = state.flags;
  switch (id) {
    case 'stairs':
      state.scene = 'cottage';
      state.highlight = 0;
      say(state, 'Down the curling stairs to the cottage. The wind chases you all the way.');
      return;
    case 'beak':
      f.metBeak = true;
      say(state, beakLine(state));
      return;
    case 'window':
      if (held) {
        say(state, HINTS.noMatch, 'hint');
        return;
      }
      say(state, f.lampLit ? HINTS.windowLit : HINTS.windowStorm);
      return;
    case 'bell':
      if (f.lampLit) {
        f.bellRung = true;
        f.won = true;
        state.step = 6;
        say(state, 'The bell rolls out over the sea — and far off, the Marrow answers with her horn.', 'system');
      } else {
        say(state, HINTS.bellTooSoon, 'hint');
      }
      return;
    case 'lamp':
      if (f.lampLit) {
        say(state, HINTS.alreadyLit);
        return;
      }
      if (held === 'oil') {
        if (f.lampOiled) {
          say(state, HINTS.alreadyOiled, 'hint');
          return;
        }
        f.lampOiled = true;
        state.step = 4;
        removeItem(state, 'oil');
        say(state, 'Glug, glug. The lamp drinks the oil. Now it needs a flame.');
        return;
      }
      if (held === 'matches') {
        if (!f.lampOiled) {
          say(state, HINTS.dryWick, 'hint');
          return;
        }
        f.lampLit = true;
        state.step = 5;
        say(state, 'The match catches — and the great lamp wakes, throwing its beam across the storm.', 'system');
        return;
      }
      if (held) {
        say(state, HINTS.noMatch, 'hint');
        return;
      }
      say(state, f.lampOiled
        ? 'The lamp is full of oil, waiting for a flame.'
        : 'The great lamp. Cold glass, a dry wick. It needs oil, then a flame.');
      return;
    default:
      say(state, hotspotById('lamp', id)?.idle || '');
  }
}

function useCottage(state, id, held) {
  const f = state.flags;
  switch (id) {
    case 'door':
      state.scene = 'lamp';
      state.highlight = 0;
      say(state, 'Up the stairs to the lamp room. The storm rattles the glass.');
      return;
    case 'shelf':
      if (hasItem(state, 'oil')) {
        say(state, 'The shelf is empty now — the oil can is in your pocket.');
        return;
      }
      addItem(state, 'oil');
      if (state.step < 1) state.step = 1;
      say(state, 'The oil can, half full and heavy. One step closer to light.');
      return;
    case 'teacup':
      if (!f.teacupLifted) {
        f.teacupLifted = true;
        say(state, 'You lift the teacup — a brass key glints underneath it!');
        return;
      }
      if (!f.keyTaken) {
        addItem(state, 'key');
        f.keyTaken = true;
        if (state.step < 2) state.step = 2;
        say(state, 'The brass key, warm from the teacup. It looks like a drawer key.');
        return;
      }
      say(state, 'Just a teacup now, and cold tea. The key is in your pocket.');
      return;
    case 'drawer':
      if (!f.drawerUnlocked) {
        if (held === 'key') {
          f.drawerUnlocked = true;
          // The key auto-deselects after unlocking, so the drawer can be
          // opened for the matches without the key blocking the click.
          state.selected = -1;
          say(state, 'Click. The drawer unlocks — and the key slips back to your pocket, free of the lock.');
          return;
        }
        say(state, held ? HINTS.drawerNoKey : HINTS.drawerLocked, 'hint');
        return;
      }
      if (!f.matchesTaken) {
        addItem(state, 'matches');
        f.matchesTaken = true;
        if (state.step < 3) state.step = 3;
        say(state, 'Inside: a dry box of matches. Three left — enough for one good flame.');
        return;
      }
      say(state, HINTS.drawerAlreadyOpen);
      return;
    case 'hearth':
      say(state, HINTS.hearthCold, 'hint');
      return;
    default:
      say(state, hotspotById('cottage', id)?.idle || '');
  }
}

// Fresh state, keeping the same object identity the renderer holds.
export function restart(state) {
  state.scene = 'lamp';
  state.step = 0;
  state.inventory = [];
  state.selected = -1;
  state.flags = {
    teacupLifted: false,
    keyTaken: false,
    drawerUnlocked: false,
    matchesTaken: false,
    lampOiled: false,
    lampLit: false,
    bellRung: false,
    won: false,
    metBeak: false,
  };
  state.message = '';
  state.messageKind = 'dialogue';
  state.highlight = 0;
  state.moves = 0;
  state.startedAt = Date.now();
  state.log = [];
  say(state, 'A new stormy night at Gullrock. The lamp is dead — and the Marrow is due before dawn.');
}
