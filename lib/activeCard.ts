/** Lightweight pub-sub syncing the left IdentityCard deck with the WorkGallery scroll. */

export type CardState = {
  index: number;
  dir: number;
  seq: number;
};

let state: CardState = { index: 0, dir: 1, seq: 0 };
const listeners = new Set<() => void>();

export function setActiveCard(nextIndex: number) {
  if (nextIndex === state.index) return;
  const prev = state.index;
  // Returning to Identity from the end flips cleanly forward like finishing a deck.
  const dir = nextIndex === 0 && prev >= 2 ? 1 : nextIndex > prev ? 1 : -1;
  state = { index: nextIndex, dir, seq: state.seq + 1 };
  for (const cb of listeners) cb();
}

export function getActiveCard(): CardState {
  return state;
}

export function subscribeActiveCard(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
