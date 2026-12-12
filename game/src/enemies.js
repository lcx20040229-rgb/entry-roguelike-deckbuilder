// enemies.js — the cold things that come for the furnace, and the intent
// each one telegraphs before it acts. Seven kinds plus the boss, each with
// its own move pattern so the intent icon really drives planning.
export const ENEMY_KINDS = {
  rime_mite:   { name: 'Rime Mite',    hp: 26, hue: '#9fd4e8', shape: 'mite',   moves: [['attack', 6], ['attack', 7], ['buff', 2]] },
  frost_hound: { name: 'Frost Hound',  hp: 34, hue: '#b8c9e0', shape: 'hound',  moves: [['attack', 8], ['attack', 5], ['attack', 11]] },
  sleet_witch: { name: 'Sleet Witch',  hp: 30, hue: '#c9a8e8', shape: 'witch',  moves: [['curse', 1], ['attack', 7], ['defend', 9]] },
  ice_warden:  { name: 'Ice Warden',   hp: 48, hue: '#8fb8d8', shape: 'warden', moves: [['defend', 12], ['attack', 10], ['buff', 3]] },
  hail_imp:    { name: 'Hail Imp',     hp: 22, hue: '#a8e0d8', shape: 'imp',    moves: [['attack', 4], ['attack', 4], ['curse', 1]] },
  glacier_ox:  { name: 'Glacier Ox',   hp: 62, hue: '#d8e4f0', shape: 'ox',     moves: [['buff', 3], ['attack', 15], ['defend', 10]] },
  storm_herald: { name: 'Storm Herald', hp: 44, hue: '#e8d8a8', shape: 'herald', moves: [['attack', 9], ['curse', 1], ['attack', 12]] },
  the_long_winter: { name: 'THE LONG WINTER', hp: 150, hue: '#eaf6ff', shape: 'winter', moves: [['attack', 14], ['curse', 2], ['defend', 16], ['attack', 19], ['buff', 4]] },
};

export const INTENT_LABEL = {
  attack: (v) => `⚔ ATTACK ${v}`,
  defend: (v) => `⬟ GUARD ${v}`,
  buff: (v) => `▲ GROW +${v}`,
  curse: (v) => `✕ COLD DEBT ×${v}`,
};

export function spawnEnemy(kindId, floor, rng) {
  const def = ENEMY_KINDS[kindId];
  const hp = Math.round(def.hp * (1 + floor * 0.06) * (0.92 + rng() * 0.16));
  return {
    kind: kindId, name: def.name, hue: def.hue, shape: def.shape,
    hp, maxHp: hp, block: 0, strength: 0,
    vuln: 0, weak: 0, burn: 0, moveIndex: Math.floor(rng() * def.moves.length),
    intent: null, flash: 0, dead: false, bobSeed: rng() * 6.28,
  };
}

export function rollIntent(enemy) {
  const def = ENEMY_KINDS[enemy.kind];
  const [type, value] = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex += 1;
  enemy.intent = { type, value: type === 'attack' ? value + enemy.strength : value };
  return enemy.intent;
}

export function intentText(enemy) {
  if (!enemy.intent) return '…';
  return INTENT_LABEL[enemy.intent.type](enemy.intent.value);
}

const EARLY = [['rime_mite'], ['frost_hound'], ['rime_mite', 'hail_imp'], ['sleet_witch'], ['hail_imp', 'rime_mite']];
const LATE = [['ice_warden'], ['glacier_ox'], ['storm_herald', 'hail_imp'], ['sleet_witch', 'frost_hound'], ['ice_warden', 'rime_mite']];
const ELITES = [['glacier_ox', 'hail_imp'], ['storm_herald', 'sleet_witch'], ['ice_warden', 'frost_hound']];

export function encounterFor(roomType, floor, rng) {
  if (roomType === 'boss') return [spawnEnemy('the_long_winter', 0, rng)];
  const table = roomType === 'elite' ? ELITES : (floor >= 5 ? LATE : EARLY);
  const picks = table[Math.floor(rng() * table.length)];
  return picks.map((kind) => spawnEnemy(kind, floor, rng));
}
