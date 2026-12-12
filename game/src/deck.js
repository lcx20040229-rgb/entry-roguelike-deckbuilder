// deck.js — draw pile, hand, discard pile and the shuffle between them.
// A seeded rng keeps demo runs (and therefore screenshots) reproducible.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function newPiles(deckIds, rng) {
  return { draw: shuffle(deckIds, rng), hand: [], discard: [], exhausted: [] };
}

export function drawCards(piles, count, rng) {
  const drawn = [];
  for (let n = 0; n < count; n++) {
    if (piles.draw.length === 0) {
      if (piles.discard.length === 0) break;
      piles.draw = shuffle(piles.discard, rng);
      piles.discard = [];
    }
    const card = piles.draw.pop();
    piles.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function discardHand(piles) {
  piles.discard.push(...piles.hand);
  piles.hand = [];
}

export function pileCounts(piles) {
  return { draw: piles.draw.length, hand: piles.hand.length, discard: piles.discard.length };
}
