// cards.js — the Emberledger card catalogue: 24 original cards, their costs,
// kinds, rarity, rules text and effect numbers. Combat reads these numbers;
// nothing here touches the canvas.
export const CARD_KINDS = { attack: '#c1442e', skill: '#2e7d6b', power: '#7a4fa3', status: '#5c5548' };

export const CARDS = {
  coal_strike:   { name: 'Coal Strike',   cost: 1, kind: 'attack', rarity: 'starter', icon: '◆', text: 'Deal 7 damage.', dmg: 7 },
  ash_guard:     { name: 'Ash Guard',     cost: 1, kind: 'skill',  rarity: 'starter', icon: '⬟', text: 'Gain 6 Block.', block: 6 },
  tally_mark:    { name: 'Tally Mark',    cost: 0, kind: 'skill',  rarity: 'starter', icon: '✎', text: 'Draw 1 card. Gain 1 Energy.', draw: 1, energy: 1 },
  crack_the_ice: { name: 'Crack the Ice', cost: 1, kind: 'attack', rarity: 'common',  icon: '❄', text: 'Deal 5. Apply 2 Vulnerable.', dmg: 5, vuln: 2 },
  twin_sparks:   { name: 'Twin Sparks',   cost: 1, kind: 'attack', rarity: 'common',  icon: '✦', text: 'Deal 4 damage twice.', dmg: 4, hits: 2 },
  bellows:       { name: 'Bellows',       cost: 1, kind: 'skill',  rarity: 'common',  icon: '≋', text: 'Gain 2 Strength.', strength: 2 },
  soot_screen:   { name: 'Soot Screen',   cost: 1, kind: 'skill',  rarity: 'common',  icon: '☁', text: 'Gain 5 Block. Apply 1 Weak.', block: 5, weak: 1 },
  kindling:      { name: 'Kindling',      cost: 0, kind: 'attack', rarity: 'common',  icon: '♨', text: 'Deal 3. Apply 2 Burn.', dmg: 3, burn: 2 },
  ledger_slam:   { name: 'Ledger Slam',   cost: 2, kind: 'attack', rarity: 'common',  icon: '▣', text: 'Deal 14 damage.', dmg: 14 },
  warm_hands:    { name: 'Warm Hands',    cost: 1, kind: 'skill',  rarity: 'common',  icon: '✋', text: 'Heal 4. Draw 1 card.', heal: 4, draw: 1 },
  chimney_draft: { name: 'Chimney Draft', cost: 1, kind: 'skill',  rarity: 'common',  icon: '↑', text: 'Draw 3 cards.', draw: 3 },
  ember_wall:    { name: 'Ember Wall',    cost: 2, kind: 'skill',  rarity: 'common',  icon: '▦', text: 'Gain 13 Block.', block: 13 },
  frostbite_fee: { name: 'Frostbite Fee', cost: 1, kind: 'attack', rarity: 'common',  icon: '§', text: 'Deal 6. Gain 4 Block.', dmg: 6, block: 4 },
  stoke:         { name: 'Stoke',         cost: 1, kind: 'power',  rarity: 'uncommon', icon: '♜', text: 'Power: +1 Strength each turn.', power: 'stoke' },
  iron_grate:    { name: 'Iron Grate',    cost: 1, kind: 'power',  rarity: 'uncommon', icon: '▤', text: 'Power: Block is kept between turns.', power: 'grate' },
  pyre_account:  { name: 'Pyre Account',  cost: 2, kind: 'attack', rarity: 'uncommon', icon: '☰', text: 'Deal 5 per Burn on the foe.', dmgPerBurn: 5 },
  chain_of_coals: { name: 'Chain of Coals', cost: 2, kind: 'attack', rarity: 'uncommon', icon: '⛓', text: 'Deal 5 to ALL foes. 2 Burn.', dmgAll: 5, burnAll: 2 },
  second_wind:   { name: 'Second Wind',   cost: 1, kind: 'skill',  rarity: 'uncommon', icon: '↻', text: 'Gain 1 Energy. Draw 2.', energy: 1, draw: 2 },
  debt_collector: { name: 'Debt Collector', cost: 2, kind: 'attack', rarity: 'uncommon', icon: '⚖', text: 'Deal 9. Heal half the damage.', dmg: 9, drain: 0.5 },
  audit:         { name: 'The Audit',     cost: 1, kind: 'skill',  rarity: 'uncommon', icon: '⌕', text: 'Apply 3 Vulnerable, 2 Weak.', vuln: 3, weak: 2 },
  furnace_heart: { name: 'Furnace Heart', cost: 2, kind: 'power',  rarity: 'rare',    icon: '♥', text: 'Power: gain 1 Energy each turn.', power: 'heart' },
  grand_closing: { name: 'Grand Closing', cost: 3, kind: 'attack', rarity: 'rare',    icon: '✜', text: 'Deal 26 damage.', dmg: 26 },
  winter_ledger: { name: 'Winter Ledger', cost: 2, kind: 'skill',  rarity: 'rare',    icon: '❧', text: 'Gain 8 Block. Draw 2. +1 Energy.', block: 8, draw: 2, energy: 1 },
  cold_debt:     { name: 'Cold Debt',     cost: 1, kind: 'status', rarity: 'status',  icon: '✕', text: 'Unplayable. Clogs your hand.', unplayable: true },
};

export const STARTER_DECK = [
  'coal_strike', 'coal_strike', 'coal_strike', 'coal_strike',
  'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard',
  'tally_mark', 'crack_the_ice',
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => CARDS[id].rarity !== 'starter' && CARDS[id].rarity !== 'status',
);

export function cardDef(id) { return CARDS[id]; }
export function playableCards() { return REWARD_POOL.slice(); }
