// combat.js — one fight, turn by turn: energy, playing cards onto a target,
// status arithmetic (Vulnerable, Weak, Burn, Strength, Block), enemy turns
// that follow the intent they telegraphed, and who is still standing.
import { CARDS } from './cards.js';
import { newPiles, drawCards, discardHand } from './deck.js';
import { rollIntent } from './enemies.js';
import { spawnFloater, spawnBurst, showBanner, addShake } from './effects.js';
import { sfx } from './audio.js';

export function startCombat(run, enemies, roomType) {
  const combat = {
    roomType, enemies, piles: newPiles(run.deck, run.rng),
    energy: 0, maxEnergy: 3 + (run.relics.includes('brass_lung') ? 1 : 0),
    block: 0, strength: 0, powers: [], turn: 0, over: false, won: false,
    log: [], playedThisTurn: 0,
  };
  for (const enemy of enemies) rollIntent(enemy);
  beginPlayerTurn(run, combat);
  return combat;
}

export function beginPlayerTurn(run, combat) {
  combat.turn += 1;
  combat.playedThisTurn = 0;
  if (!combat.powers.includes('grate')) combat.block = 0;
  combat.energy = combat.maxEnergy + (combat.powers.includes('heart') ? 1 : 0);
  if (combat.powers.includes('stoke')) combat.strength += 1;
  if (run.relics.includes('ember_bell') && combat.turn === 1) combat.strength += 1;
  drawCards(combat.piles, 5, run.rng);
  sfx.draw();
}

export function livingEnemies(combat) { return combat.enemies.filter((e) => !e.dead); }

export function damageEnemy(run, combat, enemy, raw, fx, at) {
  let amount = raw;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = 0.25;
  if (at) {
    spawnFloater(fx, at.x, at.y - 58, dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt >= 14 ? '#ffd23d' : '#ff9a5c', dealt >= 14);
    spawnBurst(fx, at.x, at.y - 30, '#ffb35c', dealt >= 14 ? 26 : 14);
  }
  addShake(fx, dealt >= 14 ? 7 : 3);
  sfx.hit();
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    if (at) spawnBurst(fx, at.x, at.y - 30, enemy.hue, 40);
    combat.log.push(`${enemy.name} melts into the ledger.`);
  }
  return dealt;
}

export function canPlay(combat, handIndex) {
  const id = combat.piles.hand[handIndex];
  if (!id) return false;
  const def = CARDS[id];
  return !def.unplayable && def.cost <= combat.energy && !combat.over;
}

export function playCard(run, combat, handIndex, target, fx, positions) {
  if (!canPlay(combat, handIndex)) return false;
  const id = combat.piles.hand[handIndex];
  const def = CARDS[id];
  const foes = livingEnemies(combat);
  const foe = target && !target.dead ? target : foes[0];
  combat.energy -= def.cost;
  combat.piles.hand.splice(handIndex, 1);
  combat.piles.discard.push(id);
  combat.playedThisTurn += 1;
  sfx.cardPlay();
  const at = foe ? positions.get(foe) : null;
  const swing = (enemy, base) => damageEnemy(run, combat, enemy, base + combat.strength, fx, positions.get(enemy));
  if (def.dmg && foe) for (let h = 0; h < (def.hits || 1); h++) swing(foe, def.dmg);
  if (def.dmgAll) for (const enemy of livingEnemies(combat)) swing(enemy, def.dmgAll);
  if (def.dmgPerBurn && foe) swing(foe, def.dmgPerBurn * Math.max(1, foe.burn));
  if (def.drain && foe) run.hp = Math.min(run.maxHp, run.hp + Math.floor((def.dmg + combat.strength) * def.drain));
  if (foe && def.vuln) foe.vuln += def.vuln;
  if (foe && def.weak) foe.weak += def.weak;
  if (foe && def.burn) foe.burn += def.burn;
  if (def.burnAll) for (const enemy of livingEnemies(combat)) enemy.burn += def.burnAll;
  if (def.block) { combat.block += def.block; sfx.block(); }
  if (def.strength) combat.strength += def.strength;
  if (def.energy) combat.energy += def.energy;
  if (def.heal) run.hp = Math.min(run.maxHp, run.hp + def.heal);
  if (def.draw) drawCards(combat.piles, def.draw, run.rng);
  if (def.power && !combat.powers.includes(def.power)) combat.powers.push(def.power);
  combat.log.push(`Played ${def.name}.`);
  checkCombatEnd(run, combat);
  return true;
}

export function endPlayerTurn(run, combat, fx, positions, playerAt) {
  if (combat.over) return;
  discardHand(combat.piles);
  for (const enemy of livingEnemies(combat)) {
    if (enemy.burn > 0) {
      damageEnemy(run, combat, enemy, enemy.burn, fx, positions.get(enemy));
      enemy.burn = Math.max(0, enemy.burn - 1);
    }
  }
  checkCombatEnd(run, combat);
  if (combat.over) return;
  for (const enemy of livingEnemies(combat)) actOnIntent(run, combat, enemy, fx, positions, playerAt);
  for (const enemy of combat.enemies) {
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    enemy.weak = Math.max(0, enemy.weak - 1);
    if (!enemy.dead) rollIntent(enemy);
  }
  if (run.hp <= 0) { combat.over = true; combat.won = false; return; }
  showBanner(fx, `TURN ${combat.turn + 1} — YOUR MOVE`);
  sfx.turn();
  beginPlayerTurn(run, combat);
}

function actOnIntent(run, combat, enemy, fx, positions, playerAt) {
  const intent = enemy.intent;
  if (!intent) return;
  if (intent.type === 'attack') {
    let amount = intent.value;
    if (enemy.weak > 0) amount = Math.floor(amount * 0.75);
    const blocked = Math.min(combat.block, amount);
    combat.block -= blocked;
    const dealt = amount - blocked;
    run.hp -= dealt;
    enemy.flash = 0.2;
    spawnFloater(fx, playerAt.x, playerAt.y - 110, dealt > 0 ? `-${dealt}` : 'BLOCKED', '#ff6b5c', dealt >= 12);
    if (dealt > 0) { addShake(fx, 5); sfx.hurt(); }
    combat.log.push(`${enemy.name} hits for ${dealt}.`);
  } else if (intent.type === 'defend') {
    enemy.block += intent.value;
    const at = positions.get(enemy);
    if (at) spawnFloater(fx, at.x, at.y - 112, `+${intent.value} GUARD`, '#9fd4e8', false);
  } else if (intent.type === 'buff') {
    enemy.strength += intent.value;
    const at = positions.get(enemy);
    if (at) spawnFloater(fx, at.x, at.y - 112, `+${intent.value} STRENGTH`, '#ffd23d', false);
  } else if (intent.type === 'curse') {
    for (let i = 0; i < intent.value; i++) combat.piles.discard.push('cold_debt');
    spawnFloater(fx, playerAt.x + 150, playerAt.y - 150, 'COLD DEBT!', '#b8c9e0', false);
    combat.log.push(`${enemy.name} slips Cold Debt into your discard.`);
  }
}

export function checkCombatEnd(run, combat) {
  if (livingEnemies(combat).length === 0) { combat.over = true; combat.won = true; }
  if (run.hp <= 0) { combat.over = true; combat.won = false; }
  return combat.over;
}

export function usePotion(run, combat, fx, positions) {
  if (!run.potion || combat.over) return false;
  const kind = run.potion;
  run.potion = null;
  if (kind === 'ember_tonic') {
    for (const enemy of livingEnemies(combat)) damageEnemy(run, combat, enemy, 12, fx, positions.get(enemy));
  } else if (kind === 'hearth_broth') {
    run.hp = Math.min(run.maxHp, run.hp + 14);
  } else if (kind === 'bellows_draught') {
    combat.energy += 2; drawCards(combat.piles, 2, run.rng);
  }
  sfx.coin();
  checkCombatEnd(run, combat);
  return true;
}
