// run.js — one whole run of Emberledger: the keeper, the deck that grows,
// relics, potions, gold, and the rewards that make each run differ.
import { STARTER_DECK, REWARD_POOL, CARDS } from './cards.js';
import { makeRng, shuffle } from './deck.js';
import { generateMap } from './map-gen.js';

export const RELICS = {
  brass_lung:   { name: 'Brass Lung',   icon: '◍', text: '+1 Energy every turn.' },
  ember_bell:   { name: 'Ember Bell',   icon: '♩', text: '+1 Strength on turn 1.' },
  coal_heart:   { name: 'Coal Heart',   icon: '♥', text: 'Heal 6 after each fight.' },
  ledger_clasp: { name: 'Ledger Clasp', icon: '▣', text: 'Start each run with +20 gold.' },
  frost_ward:   { name: 'Frost Ward',   icon: '❄', text: '+12 max HP.' },
  cinder_crown: { name: 'Cinder Crown', icon: '♛', text: 'Elites drop a second relic choice.' },
};

export const POTIONS = {
  ember_tonic:    { name: 'Ember Tonic',    icon: '♨', text: 'Deal 12 to ALL foes.' },
  hearth_broth:   { name: 'Hearth Broth',   icon: '◉', text: 'Heal 14 HP.' },
  bellows_draught: { name: 'Bellows Draught', icon: '≋', text: '+2 Energy, draw 2.' },
};

export function newRun(seed) {
  const rng = makeRng(seed);
  const map = generateMap(rng);
  return {
    seed, rng, map, currentNodeId: map.startId,
    hp: 72, maxHp: 72, gold: 45,
    deck: STARTER_DECK.slice(),
    relics: [], potion: 'ember_tonic',
    floor: 0, fightsWon: 0, cardsTaken: 0, over: false, victory: false,
  };
}

export function rollCardRewards(run, count) {
  const weighted = [];
  for (const id of REWARD_POOL) {
    const rarity = CARDS[id].rarity;
    const copies = rarity === 'rare' ? 1 : rarity === 'uncommon' ? 3 : 6;
    for (let i = 0; i < copies; i++) weighted.push(id);
  }
  const picks = [];
  const bag = shuffle(weighted, run.rng);
  for (const id of bag) {
    if (!picks.includes(id)) picks.push(id);
    if (picks.length >= count) break;
  }
  return picks;
}

export function rollRelicChoices(run, count) {
  const owned = new Set(run.relics);
  const pool = shuffle(Object.keys(RELICS).filter((id) => !owned.has(id)), run.rng);
  return pool.slice(0, count);
}

export function gainRelic(run, relicId) {
  if (run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'frost_ward') { run.maxHp += 12; run.hp += 12; }
  if (relicId === 'ledger_clasp') run.gold += 20;
}

export function afterFight(run, roomType) {
  run.fightsWon += 1;
  const gold = roomType === 'elite' ? 38 + Math.floor(run.rng() * 20) : 16 + Math.floor(run.rng() * 14);
  run.gold += gold;
  if (run.relics.includes('coal_heart')) run.hp = Math.min(run.maxHp, run.hp + 6);
  if (!run.potion && run.rng() < 0.4) {
    const kinds = Object.keys(POTIONS);
    run.potion = kinds[Math.floor(run.rng() * kinds.length)];
  }
  return gold;
}

export function takeRewardCard(run, cardId) {
  run.deck.push(cardId);
  run.cardsTaken += 1;
}
