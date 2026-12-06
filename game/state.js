// The Last Light of Gullrock — game state.
// A plain state machine: two scenes, an inventory of at most three objects,
// and a five-step story chain (oil can -> flame -> lit lamp -> bell -> win).
// Nothing here touches the DOM or the canvas; art.js paints this state.

export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Heavy, sloshing, half full.' },
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm from the teacup.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A dry box, three left.' },
};

export const SCENES = ['lamp', 'cottage'];

export function createState() {
  return {
    scene: 'lamp',
    step: 0, // 0 start, 1 oil held, 2 key held, 3 matches held, 4 lamp oiled, 5 lamp lit, 6 bell rung (won)
    inventory: [], // array of item ids, in pickup order
    selected: -1, // index into inventory, -1 = nothing selected
    flags: {
      teacupLifted: false,
      keyTaken: false,
      drawerUnlocked: false,
      matchesTaken: false,
      lampOiled: false,
      lampLit: false,
      bellRung: false,
      won: false,
      metBeak: false,
    },
    message: '',
    messageKind: 'dialogue', // 'dialogue' | 'hint' | 'system'
    highlight: 0, // index of the highlighted hotspot in the current scene
    moves: 0,
    startedAt: Date.now(),
    log: [],
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function selectedItem(state) {
  if (state.selected < 0 || state.selected >= state.inventory.length) return null;
  return state.inventory[state.selected];
}

export function addItem(state, id) {
  if (hasItem(state, id)) return false;
  if (state.inventory.length >= 3) return false;
  state.inventory.push(id);
  return true;
}

export function removeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i === -1) return false;
  state.inventory.splice(i, 1);
  if (state.selected >= state.inventory.length) state.selected = -1;
  return true;
}

export function say(state, text, kind = 'dialogue') {
  state.message = text;
  state.messageKind = kind;
}

export function clearMessage(state) {
  state.message = '';
}

export function note(state, text) {
  state.log.push(text);
  state.moves += 1;
}
