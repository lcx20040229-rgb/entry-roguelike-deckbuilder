// main.js — Emberledger's conductor: scene flow (title → map → combat →
// reward → … → boss → end), player actions, the frame loop, and an
// auto-play demo (?demo=cover|map|reward|boss) that plays real fights with
// the same rules so screenshots are genuine mid-game frames.
import { CARDS, cardDef } from './cards.js';
import { encounterFor } from './enemies.js';
import { reachableFrom } from './map-gen.js';
import { startCombat, playCard, endPlayerTurn, canPlay, livingEnemies, usePotion } from './combat.js';
import { newRun, rollCardRewards, rollRelicChoices, gainRelic, afterFight, takeRewardCard, RELICS, POTIONS } from './run.js';
import { newEffects, updateEffects, drawEffects, showBanner } from './effects.js';
import { attachInput } from './input.js';
import { ensureAudio, sfx } from './audio.js';
import {
  drawTitle, drawMap, drawCombat, drawReward, drawChoice, drawEnd,
  drawDeckOverlay, enemyPositions, PLAYER_AT,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  scene: 'title',
  run: newRun(20261212),
  combat: null,
  fx: newEffects(),
  hits: [],
  hoverCard: null,
  selectedCard: null,
  openNodeIds: [],
  rewardCards: [],
  rewardGold: 0,
  choiceTitle: '', choiceSubtitle: '', choices: [], onChoice: null,
  deckOpen: false,
  positions: new Map(),
  cardDef,
};
window.__ember = state;

function refreshOpenNodes() {
  state.openNodeIds = reachableFrom(state.run.map, state.run.currentNodeId).map((n) => n.id);
}

function clearFx() {
  state.fx.floaters = [];
  state.fx.particles = [];
  state.fx.banner = null;
}

function goMap() {
  clearFx();
  state.scene = 'map';
  state.combat = null;
  state.selectedCard = null;
  refreshOpenNodes();
}

function enterRoom(nodeId) {
  const run = state.run;
  const node = run.map.byId.get(nodeId);
  if (!node || !state.openNodeIds.includes(nodeId)) return;
  run.currentNodeId = nodeId;
  node.visited = true;
  run.floor = Math.max(0, node.floor);
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const enemies = encounterFor(node.type, run.floor, run.rng);
    state.combat = startCombat(run, enemies, node.type);
    state.scene = 'combat';
    if (!state.demo) showBanner(state.fx, node.type === 'boss' ? '❄ THE LONG WINTER ❄' : node.type === 'elite' ? '♛ ELITE FIGHT' : '⚔ BATTLE');
  } else if (node.type === 'rest') {
    offerChoice('♨ HEARTH REST', 'The furnace sighs. Warm your hands, keeper.', [
      { icon: '♥', title: 'Rest', text: `Heal ${Math.floor(run.maxHp * 0.3)} HP (now ${run.hp}/${run.maxHp}).` },
      { icon: '▲', title: 'Forge', text: 'Gain +6 max HP and heal 6. A bigger ledger.' },
      { icon: '✎', title: 'Study', text: 'Add a Chimney Draft (draw 3) to your deck.' },
    ], (i) => {
      if (i === 0) run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
      if (i === 1) { run.maxHp += 6; run.hp += 6; }
      if (i === 2) takeRewardCard(run, 'chimney_draft');
      sfx.coin(); goMap();
    });
  } else if (node.type === 'shop') {
    const card = rollCardRewards(run, 1)[0];
    offerChoice('◉ CINDER SHOP', `A soot-faced merchant. You carry ${run.gold} gold.`, [
      { icon: CARDS[card].icon, title: `${CARDS[card].name} — 50g`, text: CARDS[card].text },
      { icon: '♨', title: 'Ember Tonic — 30g', text: 'Potion: deal 12 to ALL foes.' },
      { icon: '→', title: 'Leave', text: 'Keep your gold for a colder day.' },
    ], (i) => {
      if (i === 0 && run.gold >= 50) { run.gold -= 50; takeRewardCard(run, card); }
      if (i === 1 && run.gold >= 30) { run.gold -= 30; run.potion = 'ember_tonic'; }
      sfx.coin(); goMap();
    });
  } else {
    offerChoice('? A FROZEN LEDGER', 'Someone else kept accounts here. Their last page is blank.', [
      { icon: '✎', title: 'Finish their page', text: 'Take 8 damage. Gain a random relic.' },
      { icon: '◉', title: 'Pry out the coins', text: 'Gain 45 gold. A Cold Debt joins your deck.' },
      { icon: '→', title: 'Walk on', text: 'Some debts are not yours.' },
    ], (i) => {
      if (i === 0) {
        run.hp -= 8;
        const relic = rollRelicChoices(run, 1)[0];
        if (relic) gainRelic(run, relic);
      }
      if (i === 1) { run.gold += 45; run.deck.push('cold_debt'); }
      sfx.coin();
      if (run.hp <= 0) endRun(false); else goMap();
    });
  }
}

function offerChoice(title, subtitle, choices, onChoice) {
  clearFx();
  state.scene = 'choice';
  state.choiceTitle = title;
  state.choiceSubtitle = subtitle;
  state.choices = choices;
  state.onChoice = onChoice;
  state.hoverCard = null;
}

function afterCombatWon() {
  const run = state.run;
  const roomType = state.combat.roomType;
  if (roomType === 'boss') { endRun(true); return; }
  state.rewardGold = afterFight(run, roomType);
  const offerCards = () => {
    clearFx();
    state.rewardCards = rollCardRewards(run, 3);
    state.scene = 'reward';
    state.hoverCard = null;
  };
  if (roomType === 'elite') {
    const relics = rollRelicChoices(run, run.relics.includes('cinder_crown') ? 3 : 2);
    if (relics.length) {
      offerChoice('♛ ELITE SPOILS — TAKE A RELIC', 'Relics bend the rules for the rest of the run.', relics.map((id) => ({
        icon: RELICS[id].icon, title: RELICS[id].name, text: RELICS[id].text,
      })), (i) => { gainRelic(run, relics[i]); sfx.win(); offerCards(); });
      return;
    }
  }
  offerCards();
}

function endRun(victory) {
  state.run.over = true;
  state.run.victory = victory;
  state.scene = 'end';
  if (victory) sfx.win(); else sfx.lose();
}

function needsTarget(def) {
  return !!(def.dmg || def.vuln || def.weak || def.burn || def.dmgPerBurn);
}

function tryPlayCard(handIndex, target) {
  const combat = state.combat;
  if (!combat || combat.over || !canPlay(combat, handIndex)) return false;
  const def = CARDS[combat.piles.hand[handIndex]];
  const foes = livingEnemies(combat);
  if (needsTarget(def) && !target && foes.length > 1) {
    state.selectedCard = state.selectedCard === handIndex ? null : handIndex;
    return false;
  }
  const played = playCard(state.run, combat, handIndex, target || foes[0], state.fx, enemyPositions(combat));
  state.selectedCard = null;
  if (played && combat.over) setTimeout(() => (combat.won ? afterCombatWon() : endRun(false)), 900);
  return played;
}

function doEndTurn() {
  const combat = state.combat;
  if (!combat || combat.over || state.scene !== 'combat') return;
  state.selectedCard = null;
  endPlayerTurn(state.run, combat, state.fx, enemyPositions(combat), PLAYER_AT);
  if (combat.over) setTimeout(() => (combat.won ? afterCombatWon() : endRun(false)), 900);
}

function startFreshRun(seed) {
  state.run = newRun(seed);
  state.combat = null;
  state.fx = newEffects();
  goMap();
}

const handlers = {
  onAction(action, data) {
    ensureAudio();
    if (state.deckOpen) { state.deckOpen = false; return; }
    if (action === 'start') startFreshRun(Date.now() % 100000000);
    else if (action === 'restart') { state.scene = 'title'; state.run = newRun(Date.now() % 100000000); }
    else if (action === 'room') enterRoom(data);
    else if (action === 'card' || action === 'cardKey') { if (state.scene === 'combat') tryPlayCard(data); }
    else if (action === 'target') {
      if (state.scene === 'combat' && state.selectedCard !== null) tryPlayCard(state.selectedCard, data);
    } else if (action === 'endTurn' || action === 'endTurnKey') doEndTurn();
    else if (action === 'rewardCard') {
      takeRewardCard(state.run, state.rewardCards[data]);
      sfx.coin(); goMap();
    } else if (action === 'skipReward') goMap();
    else if (action === 'choice') { if (state.onChoice) state.onChoice(data); }
    else if (action === 'deckKey') state.deckOpen = true;
    else if (action === 'closeDeck') state.deckOpen = false;
    else if (action === 'potionKey') {
      if (state.scene === 'combat' && state.combat) {
        usePotion(state.run, state.combat, state.fx, enemyPositions(state.combat));
        if (state.combat.over) setTimeout(() => (state.combat.won ? afterCombatWon() : endRun(false)), 900);
      }
    } else if (action === 'escapeKey') state.selectedCard = null;
  },
};
attachInput(canvas, state, handlers);

// --- auto-play demo: real fights through the same rules, for screenshots ---
function greedyStep() {
  const combat = state.combat;
  if (!combat || combat.over) return false;
  const foes = livingEnemies(combat).slice().sort((a, b) => a.hp - b.hp);
  let best = -1; let bestScore = -1;
  combat.piles.hand.forEach((id, i) => {
    if (!canPlay(combat, i)) return;
    const def = CARDS[id];
    const incoming = foes.reduce((sum, e) => sum + (e.intent && e.intent.type === 'attack' ? e.intent.value : 0), 0);
    let score = (def.dmg || 0) * (def.hits || 1) + (def.dmgAll || 0) * foes.length
      + (def.vuln || 0) * 4 + (def.burn || 0) * 3 + (def.strength || 0) * 5
      + (def.draw || 0) * 3 + (def.energy || 0) * 4 + (def.power ? 9 : 0)
      + (incoming > combat.block ? (def.block || 0) * 1.2 : (def.block || 0) * 0.3);
    if (def.cost === 0) score += 2;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  if (best >= 0) return tryPlayCard(best, foes[0]);
  doEndTurn();
  return true;
}

function autoFight(done, intervalMs = 420) {
  const timer = setInterval(() => {
    if (!state.combat || state.combat.over || state.scene !== 'combat') {
      clearInterval(timer);
      setTimeout(done, 1100);
      return;
    }
    greedyStep();
  }, intervalMs);
}

function firstOpenRoom(types) {
  const nodes = state.openNodeIds.map((id) => state.run.map.byId.get(id));
  return nodes.find((n) => types.includes(n.type)) || nodes[0];
}

function setupDemo(mode) {
  state.demo = true;
  if (mode === 'cover') {
    for (let seed = 20261212; seed < 20261212 + 400; seed++) {
      state.run = newRun(seed);
      refreshOpenNodes();
      const room = firstOpenRoom(['battle']);
      const run = state.run;
      run.currentNodeId = room.id; room.visited = true; run.floor = room.floor;
      const enemies = encounterFor('battle', run.floor, run.rng);
      state.combat = startCombat(run, enemies, 'battle');
      const hand = state.combat.piles.hand;
      if (enemies.length === 2 && hand.includes('crack_the_ice') && hand.length === 5) break;
    }
    state.scene = 'combat';
    setTimeout(() => {
      const idx = state.combat.piles.hand.indexOf('crack_the_ice');
      const foes = livingEnemies(state.combat);
      tryPlayCard(idx, foes[0]);
      window.__shotReady = true;
    }, 650);
  } else if (mode === 'map') {
    startFreshRun(20261212);
    const step = (left) => {
      if (left === 0) { window.__shotReady = true; return; }
      const room = firstOpenRoom(['battle', 'elite', 'event', 'rest', 'shop']);
      enterRoom(room.id);
      if (state.scene === 'combat') {
        autoFight(() => {
          if (state.scene === 'reward') handlers.onAction('rewardCard', 0);
          else if (state.scene === 'choice') handlers.onAction('choice', 0);
          setTimeout(() => step(left - 1), 250);
        }, 300);
      } else if (state.scene === 'choice') {
        handlers.onAction('choice', 0);
        setTimeout(() => step(left - 1), 250);
      } else step(left - 1);
    };
    setTimeout(() => step(2), 300);
  } else if (mode === 'reward') {
    startFreshRun(20261212);
    const room = firstOpenRoom(['battle']);
    enterRoom(room.id);
    autoFight(() => { window.__shotReady = state.scene === 'reward'; }, 330);
  } else if (mode === 'boss') {
    startFreshRun(20261212);
    const run = state.run;
    for (const id of ['bellows', 'chain_of_coals', 'ledger_slam', 'ember_wall', 'kindling', 'audit']) takeRewardCard(run, id);
    gainRelic(run, 'ember_bell');
    run.hp = 64;
    const preBoss = run.map.nodes.filter((n) => n.floor === run.map.floors - 1)[0];
    run.currentNodeId = preBoss.id; preBoss.visited = true;
    for (const node of run.map.nodes) if (node.floor >= 0 && node.floor < run.map.floors - 1) node.visited = node.col < 2;
    refreshOpenNodes();
    enterRoom(run.map.bossId);
    let steps = 0;
    const timer = setInterval(() => {
      steps += 1;
      if (steps <= 2 && state.combat && !state.combat.over) greedyStep();
      else { clearInterval(timer); window.__shotReady = true; }
    }, 480);
  }
}

const demo = new URLSearchParams(location.search).get('demo');
if (demo) setupDemo(demo);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  updateEffects(state.fx, dt);
  if (state.combat) for (const enemy of state.combat.enemies) enemy.flash = Math.max(0, enemy.flash - dt);
  state.hits = [];
  ctx.save();
  if (state.fx.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.fx.shake, (Math.random() - 0.5) * state.fx.shake);
  }
  if (state.scene === 'title') drawTitle(ctx, state, t);
  else if (state.scene === 'map') drawMap(ctx, state, t);
  else if (state.scene === 'combat') drawCombat(ctx, state, t);
  else if (state.scene === 'reward') drawReward(ctx, state, t);
  else if (state.scene === 'choice') drawChoice(ctx, state, t);
  else if (state.scene === 'end') drawEnd(ctx, state, t);
  drawEffects(ctx, state.fx);
  ctx.restore();
  if (state.deckOpen) { state.hits = []; drawDeckOverlay(ctx, state); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
