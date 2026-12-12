// render.js — every scene drawn with canvas paths: the furnace hall, the
// keeper, the cold things with their intent banners, the branching map,
// reward cards and the end of a run. No images anywhere; it is all code.
import { drawTopBar, drawEnergyOrb, drawPile, drawCardFace, drawHpBar, roundRect, wrapText } from './hud.js';
import { intentText } from './enemies.js';
import { ROOM_ICON, ROOM_NAME } from './map-gen.js';
import { RELICS, POTIONS } from './run.js';
import { pileCounts } from './deck.js';

export const W = 1280; export const H = 720;
export const PLAYER_AT = { x: 225, y: 360 };

export function enemyPositions(combat) {
  const map = new Map();
  const foes = combat.enemies;
  foes.forEach((enemy, i) => {
    const spread = foes.length === 1 ? 0 : (i - (foes.length - 1) / 2) * 265;
    map.set(enemy, { x: 905 + spread, y: enemy.shape === 'winter' ? 305 : 325 });
  });
  return map;
}

function furnaceHall(ctx, t, cold) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, cold ? '#16202e' : '#2a1a10');
  grad.addColorStop(0.62, cold ? '#1d2c3e' : '#3d2413');
  grad.addColorStop(1, '#17100a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 7; i++) ctx.fillRect(60 + i * 185, 90, 54, 400);
  const glow = ctx.createRadialGradient(225, 430, 20, 225, 430, 420);
  glow.addColorStop(0, 'rgba(255,150,50,0.34)'); glow.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  const coldGlow = ctx.createRadialGradient(980, 300, 20, 980, 300, 460);
  coldGlow.addColorStop(0, 'rgba(140,200,255,0.20)'); coldGlow.addColorStop(1, 'rgba(140,200,255,0)');
  ctx.fillStyle = coldGlow; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#241708'; ctx.fillRect(0, 492, W, H - 492);
  ctx.fillStyle = 'rgba(255,170,80,0.16)'; ctx.fillRect(0, 492, W, 4);
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + ((t * 14 * (1 + (i % 5) * 0.3)) % 1300)) % 1300 - 10;
    const y = 660 - ((i * 97 + t * (18 + (i % 7) * 6)) % 560);
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 2 + i));
    ctx.fillStyle = i % 3 ? '#ffb35c' : '#cfe8ff';
    ctx.beginPath(); ctx.arc(x, y, i % 3 ? 2.2 : 2.8, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawKeeper(ctx, run, combat, t) {
  const { x, y } = PLAYER_AT;
  const bob = Math.sin(t * 2.2) * 4;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(x, y + 118, 86, 18, 0, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#5c3a1a';
  ctx.beginPath();
  ctx.moveTo(x - 58, y + 112); ctx.lineTo(x - 34, y - 38 + bob); ctx.lineTo(x + 34, y - 38 + bob);
  ctx.lineTo(x + 58, y + 112); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a20';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 38 + bob); ctx.lineTo(x + 34, y - 38 + bob); ctx.lineTo(x + 22, y + 60); ctx.lineTo(x - 22, y + 60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x, y - 66 + bob, 30, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#3a2410';
  ctx.beginPath(); ctx.arc(x, y - 82 + bob, 33, Math.PI, 6.283); ctx.fill();
  ctx.fillRect(x - 40, y - 86 + bob, 80, 9);
  ctx.fillStyle = '#2c1c0e';
  ctx.beginPath(); ctx.arc(x - 10, y - 64 + bob, 3.4, 0, 6.283); ctx.arc(x + 12, y - 64 + bob, 3.4, 0, 6.283); ctx.fill();
  ctx.strokeStyle = '#8a5a28'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 2, y - 50 + bob, 9, 0.25, Math.PI - 0.25); ctx.stroke();
  const flicker = 1 + Math.sin(t * 11) * 0.12;
  ctx.save(); ctx.translate(x + 66, y + 6 + bob); ctx.scale(flicker, flicker);
  const flame = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
  flame.addColorStop(0, '#fff3c0'); flame.addColorStop(0.5, '#ff9a2e'); flame.addColorStop(1, 'rgba(200,60,20,0)');
  ctx.fillStyle = flame;
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(24, -6, 12, 18); ctx.quadraticCurveTo(0, 30, -12, 18);
  ctx.quadraticCurveTo(-24, -6, 0, -40); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#4a2f14'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + 40, y + 44); ctx.lineTo(x + 66, y + 16 + bob); ctx.stroke();
  ctx.fillStyle = '#f7ead0'; roundRect(ctx, x - 86, y + 18, 52, 68, 5); ctx.fill();
  ctx.strokeStyle = '#7a4a20'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#b9a888'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 78, y + 34 + i * 13); ctx.lineTo(x - 42, y + 34 + i * 13); ctx.stroke(); }
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('THE KEEPER', x, y - 118 + bob);
  drawHpBar(ctx, x - 92, y + 126, 184, run.hp, run.maxHp, combat ? combat.block : 0);
  if (combat && (combat.strength > 0 || combat.powers.length)) {
    ctx.fillStyle = '#ffd23d'; ctx.font = 'bold 18px Georgia, serif';
    const bits = [];
    if (combat.strength > 0) bits.push(`▲ Strength ${combat.strength}`);
    if (combat.powers.includes('stoke')) bits.push('♜ Stoke');
    if (combat.powers.includes('grate')) bits.push('▤ Iron Grate');
    if (combat.powers.includes('heart')) bits.push('♥ Furnace Heart');
    ctx.fillText(bits.join('   '), x, y + 172);
  }
}

function drawEnemyBody(ctx, enemy, x, y, t) {
  const bob = Math.sin(t * 1.8 + enemy.bobSeed) * 6;
  const s = enemy.shape === 'winter' ? 1.55 : enemy.shape === 'ox' ? 1.2 : 1;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 112 - bob, 80, 16, 0, 0, 6.283); ctx.fill();
  const body = enemy.flash > 0 ? '#ffffff' : enemy.hue;
  ctx.fillStyle = body;
  if (enemy.shape === 'mite' || enemy.shape === 'imp') {
    ctx.beginPath(); ctx.ellipse(0, 30, 58, 66, 0, 0, 6.283); ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 22, -28); ctx.lineTo(i * 22 + 8, -72 - Math.abs(i) * -6); ctx.lineTo(i * 22 + 16, -28); ctx.fill();
    }
  } else if (enemy.shape === 'hound' || enemy.shape === 'ox') {
    ctx.beginPath(); ctx.ellipse(0, 42, 84, 52, 0, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-72, 4, 38, 32, 0, 0, 6.283); ctx.fill();
    ctx.fillRect(-58, 74, 16, 44); ctx.fillRect(40, 74, 16, 44);
    ctx.beginPath(); ctx.moveTo(-96, -22); ctx.lineTo(-124, -58); ctx.lineTo(-78, -34); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-52, -26); ctx.lineTo(-40, -64); ctx.lineTo(-30, -28); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-56, 112); ctx.lineTo(-30, -52); ctx.lineTo(30, -52); ctx.lineTo(56, 112); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -74, 32, 0, 6.283); ctx.fill();
    if (enemy.shape === 'winter') {
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(i * 20 - 9, -96); ctx.lineTo(i * 20, -150 + Math.abs(i) * 12); ctx.lineTo(i * 20 + 9, -96); ctx.fill();
      }
    } else if (enemy.shape === 'witch' || enemy.shape === 'herald') {
      ctx.beginPath(); ctx.moveTo(-46, -88); ctx.lineTo(6, -158); ctx.lineTo(40, -88); ctx.closePath(); ctx.fill();
      ctx.fillRect(-52, -94, 104, 10);
    } else {
      ctx.fillRect(-38, -118, 76, 26);
      ctx.fillRect(-52, -52, 20, 92); ctx.fillRect(32, -52, 20, 92);
    }
  }
  ctx.fillStyle = '#12222e';
  const eyeY = enemy.shape === 'hound' || enemy.shape === 'ox' ? -2 : enemy.shape === 'mite' || enemy.shape === 'imp' ? 8 : -74;
  const eyeX = enemy.shape === 'hound' || enemy.shape === 'ox' ? -84 : -13;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, 5, 0, 6.283); ctx.arc(eyeX + 26, eyeY, 5, 0, 6.283); ctx.fill();
  ctx.strokeStyle = '#12222e'; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(eyeX - 8, eyeY - 14); ctx.lineTo(eyeX + 6, eyeY - 7);
  ctx.moveTo(eyeX + 34, eyeY - 14); ctx.lineTo(eyeX + 20, eyeY - 7);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(eyeX + 13, eyeY + 22, 10, Math.PI + 0.4, -0.4); ctx.stroke();
  ctx.restore();
  return bob;
}

function statusLine(enemy) {
  const bits = [];
  if (enemy.vuln > 0) bits.push(`VULNERABLE ${enemy.vuln}`);
  if (enemy.weak > 0) bits.push(`WEAK ${enemy.weak}`);
  if (enemy.burn > 0) bits.push(`BURN ${enemy.burn}`);
  if (enemy.strength > 0) bits.push(`STR +${enemy.strength}`);
  return bits.join('  ·  ');
}

export function drawCombat(ctx, state, t) {
  const { run, combat } = state;
  furnaceHall(ctx, t, combat.roomType === 'boss');
  drawTopBar(ctx, run, combat.roomType === 'boss' ? '❄ FINAL ROOM' : combat.roomType === 'elite' ? '♛ ELITE FIGHT' : `Floor ${run.floor + 1} · Turn ${combat.turn}`);
  drawKeeper(ctx, run, combat, t);
  const positions = enemyPositions(combat);
  state.positions = positions;
  for (const enemy of combat.enemies) {
    const at = positions.get(enemy);
    if (enemy.dead) {
      ctx.globalAlpha = 0.25; drawEnemyBody(ctx, enemy, at.x, at.y + 26, t); ctx.globalAlpha = 1;
      ctx.fillStyle = '#cfe3f5'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('MELTED', at.x, at.y + 150);
      continue;
    }
    const intent = intentText(enemy);
    const intentColor = enemy.intent && enemy.intent.type === 'attack' ? '#ff5c4a' : enemy.intent && enemy.intent.type === 'curse' ? '#c9a8e8' : '#ffd23d';
    ctx.font = 'bold 27px Georgia, serif';
    const w = ctx.measureText(intent).width + 44;
    const iy = Math.max(70, at.y - (enemy.shape === 'winter' ? 258 : 196));
    ctx.fillStyle = 'rgba(18,10,6,0.92)'; roundRect(ctx, at.x - w / 2, iy, w, 46, 12); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = intentColor; ctx.stroke();
    ctx.fillStyle = intentColor; ctx.textAlign = 'center';
    ctx.fillText(intent, at.x, iy + 33);
    drawEnemyBody(ctx, enemy, at.x, at.y, t);
    ctx.font = 'bold 22px Georgia, serif';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,12,6,0.9)';
    ctx.strokeText(enemy.name, at.x, at.y + 130);
    ctx.fillStyle = '#fff2d8';
    ctx.fillText(enemy.name, at.x, at.y + 130);
    drawHpBar(ctx, at.x - 92, at.y + 138, 184, enemy.hp, enemy.maxHp, enemy.block);
    const status = statusLine(enemy);
    if (status) {
      ctx.fillStyle = '#ffb35c'; ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText(status, at.x, iy <= 70 ? iy + 64 : iy - 10);
    }
    state.hits.push({ x: at.x - 95, y: at.y - 150, w: 190, h: 270, action: 'target', data: enemy });
  }
  const counts = pileCounts(combat.piles);
  drawPile(ctx, 66, 592, counts.draw, 'DRAW PILE', '#e8a33d');
  drawPile(ctx, 1214, 592, counts.discard, 'DISCARD', '#9a8a70');
  drawEnergyOrb(ctx, combat.energy, combat.maxEnergy, 168, 606);
  const hand = combat.piles.hand;
  const cardW = 158; const cardH = 218;
  const totalW = hand.length * (cardW - 26);
  const startX = 640 - totalW / 2;
  hand.forEach((cardId, i) => {
    const lift = state.hoverCard === i ? -34 : 0;
    const angle = (i - (hand.length - 1) / 2) * 0.045;
    const x = startX + i * (cardW - 26);
    const y = 490 + Math.abs(i - (hand.length - 1) / 2) * 7 + lift;
    const def = state.cardDef(cardId);
    drawCardFace(ctx, cardId, x, y, cardW, cardH, {
      angle, hover: state.hoverCard === i,
      dim: def.unplayable || def.cost > combat.energy,
      keyLabel: String(i + 1),
    });
    state.hits.push({ x, y, w: cardW, h: cardH, action: 'card', data: i });
  });
  const canEnd = !combat.over;
  ctx.fillStyle = canEnd ? '#c1442e' : '#5c5548';
  roundRect(ctx, 1092, 398, 164, 58, 14); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd98a'; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 23px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('END TURN ⏎', 1174, 435);
  state.hits.push({ x: 1092, y: 398, w: 164, h: 58, action: 'endTurn' });
  if (state.selectedCard !== null && hand[state.selectedCard]) {
    ctx.fillStyle = 'rgba(18,10,6,0.9)'; roundRect(ctx, 420, 440, 440, 40, 10); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('Now click a foe to strike — or the card again to cancel', 640, 467);
  }
}

export function drawMap(ctx, state, t) {
  const { run } = state;
  furnaceHall(ctx, t, true);
  drawTopBar(ctx, run, 'Choose your road');
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 40px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('THE ROAD OF ROOMS', 640, 112);
  ctx.fillStyle = '#e8dcc0'; ctx.font = '20px Georgia, serif';
  ctx.fillText('Every road ends at THE LONG WINTER. Glowing rooms are open to you.', 640, 142);
  const pos = (node) => ({ x: 210 + node.col * 215, y: 642 - (node.floor + 1) * 46 });
  const open = new Set(state.openNodeIds);
  ctx.lineWidth = 3;
  for (const node of run.map.nodes) {
    for (const nextId of node.next) {
      const a = pos(node); const b = pos(run.map.byId.get(nextId));
      ctx.strokeStyle = open.has(nextId) && node.id === run.currentNodeId ? '#ffd23d' : 'rgba(232,220,192,0.32)';
      ctx.setLineDash(open.has(nextId) && node.id === run.currentNodeId ? [] : [6, 7]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  for (const node of run.map.nodes) {
    const { x, y } = pos(node);
    const isOpen = open.has(node.id);
    const isCurrent = node.id === run.currentNodeId;
    const r = node.type === 'boss' ? 38 : 24;
    const pulse = isOpen ? 1 + Math.sin(t * 4) * 0.1 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(pulse, pulse);
    ctx.fillStyle = node.type === 'boss' ? '#274b66' : isCurrent ? '#7a4a20' : node.visited ? '#3a3128' : '#241a10';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill();
    ctx.lineWidth = isOpen ? 4.5 : 2.5;
    ctx.strokeStyle = isOpen ? '#ffd23d' : node.type === 'boss' ? '#9fd4e8' : '#8a7a5c';
    ctx.stroke();
    ctx.fillStyle = node.type === 'boss' ? '#eaf6ff' : isOpen ? '#ffd98a' : '#cbbd9c';
    ctx.font = `${node.type === 'boss' ? 38 : 27}px Georgia, serif`; ctx.textAlign = 'center';
    ctx.fillText(ROOM_ICON[node.type], 0, node.type === 'boss' ? 14 : 10);
    ctx.restore();
    if (isOpen || node.type === 'boss' || isCurrent) {
      ctx.fillStyle = node.type === 'boss' ? '#eaf6ff' : '#ffd98a';
      ctx.font = `bold ${node.type === 'boss' ? 19 : 15}px Georgia, serif`; ctx.textAlign = 'center';
      ctx.fillText(isCurrent ? 'YOU ARE HERE' : ROOM_NAME[node.type], x, node.type === 'boss' ? y - r - 12 : y + r + 20);
    }
    if (isOpen) state.hits.push({ x: x - 36, y: y - 36, w: 72, h: 72, action: 'room', data: node.id });
  }
  ctx.fillStyle = '#b9a888'; ctx.font = '17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('⚔ Battle    ♛ Elite (relic)    ? Event    ♨ Rest & heal    ◉ Shop    ❄ Boss — the run ends there', 640, 702);
}

function choicePanel(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(14,9,5,0.78)'; ctx.fillRect(0, 61, W, H - 61);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(title, 640, 140);
  ctx.fillStyle = '#e8dcc0'; ctx.font = '21px Georgia, serif';
  ctx.fillText(subtitle, 640, 176);
}

export function drawReward(ctx, state, t) {
  const { run } = state;
  furnaceHall(ctx, t, false);
  drawTopBar(ctx, run, 'Spoils of the fight');
  choicePanel(ctx, 'VICTORY — TAKE ONE CARD', `+${state.rewardGold} gold · your deck grows to ${run.deck.length + 1} cards · combos you pick now decide the boss fight`);
  state.rewardCards.forEach((cardId, i) => {
    const x = 300 + i * 245; const y = 225;
    const hover = state.hoverCard === i;
    drawCardFace(ctx, cardId, x, y, 205, 285, { hover });
    state.hits.push({ x, y, w: 205, h: 285, action: 'rewardCard', data: i });
  });
  ctx.fillStyle = '#3a2812'; roundRect(ctx, 515, 548, 250, 52, 12); ctx.fill();
  ctx.strokeStyle = '#8a7a5c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Skip — keep deck lean', 640, 582);
  state.hits.push({ x: 515, y: 548, w: 250, h: 52, action: 'skipReward' });
}

export function drawChoice(ctx, state, t) {
  const { run } = state;
  furnaceHall(ctx, t, false);
  drawTopBar(ctx, run, state.choiceTitle);
  choicePanel(ctx, state.choiceTitle, state.choiceSubtitle);
  state.choices.forEach((choice, i) => {
    const x = 640 - state.choices.length * 165 + i * 330;
    const y = 240;
    ctx.fillStyle = state.hoverCard === i ? '#3d2812' : '#241708';
    roundRect(ctx, x, y, 300, 250, 18); ctx.fill();
    ctx.lineWidth = state.hoverCard === i ? 4 : 2.5;
    ctx.strokeStyle = state.hoverCard === i ? '#ffd23d' : '#8a6a3c'; ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.font = '64px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(choice.icon, x + 150, y + 92);
    ctx.font = 'bold 27px Georgia, serif'; ctx.fillStyle = '#fff2d8';
    wrapText(ctx, choice.title, x + 150, y + 140, 270, 32);
    ctx.font = '19px Georgia, serif'; ctx.fillStyle = '#cbbd9c';
    wrapText(ctx, choice.text, x + 150, y + 196, 264, 25);
    state.hits.push({ x, y, w: 300, h: 250, action: 'choice', data: i });
  });
}

export function drawTitle(ctx, state, t) {
  furnaceHall(ctx, t, false);
  drawKeeper(ctx, state.run, null, t);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('EMBERLEDGER', 720, 190);
  ctx.fillStyle = '#ff9a5c'; ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('Keep the furnace. Balance the ledger. Outlast the Long Winter.', 720, 232);
  ctx.fillStyle = '#e8dcc0'; ctx.font = '21px Georgia, serif';
  const lines = [
    'A roguelike deckbuilder: pick a road of rooms, read each foe’s intent,',
    'spend 3 Energy a turn, and grow a 10-card deck into a combo engine.',
    'Vulnerable + Burn + Strength stack — if the cards you draft agree.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 720, 300 + i * 32));
  ctx.fillStyle = '#c1442e'; roundRect(ctx, 560, 430, 320, 72, 16); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd98a'; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('▶  START THE RUN', 720, 477);
  state.hits.push({ x: 560, y: 430, w: 320, h: 72, action: 'start' });
  ctx.fillStyle = '#b9a888'; ctx.font = '18px Georgia, serif';
  ctx.fillText('Mouse or keys 1-9 · Space ends turn · D deck · P potion', 720, 548);
}

export function drawEnd(ctx, state, t) {
  const { run } = state;
  furnaceHall(ctx, t, !run.victory);
  drawTopBar(ctx, run, run.victory ? 'The ledger balances' : 'The furnace goes cold');
  ctx.textAlign = 'center';
  ctx.fillStyle = run.victory ? '#ffd23d' : '#9fd4e8';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText(run.victory ? '☀ SPRING, AT LAST' : '❄ THE LONG WINTER WINS', 640, 210);
  ctx.fillStyle = '#e8dcc0'; ctx.font = '24px Georgia, serif';
  const lines = [
    run.victory ? 'The Long Winter melts. Every debt is paid in warmth.' : 'The keeper’s ledger closes on an unpaid page.',
    `Fights won: ${run.fightsWon}   ·   Cards drafted: ${run.cardsTaken}   ·   Final deck: ${run.deck.length} cards`,
    `Relics: ${run.relics.length ? run.relics.map((id) => RELICS[id].name).join(', ') : 'none'}   ·   Gold left: ${run.gold}`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 285 + i * 40));
  ctx.fillStyle = '#c1442e'; roundRect(ctx, 480, 450, 320, 70, 16); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd98a'; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('↻  NEW RUN', 640, 496);
  state.hits.push({ x: 480, y: 450, w: 320, h: 70, action: 'restart' });
}

export function drawDeckOverlay(ctx, state) {
  const { run } = state;
  ctx.fillStyle = 'rgba(10,6,3,0.92)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 38px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(`YOUR DECK — ${run.deck.length} CARDS`, 640, 64);
  ctx.fillStyle = '#b9a888'; ctx.font = '18px Georgia, serif';
  ctx.fillText('Click anywhere or press D to close', 640, 94);
  const sorted = run.deck.slice().sort();
  sorted.forEach((cardId, i) => {
    const col = i % 8; const row = Math.floor(i / 8);
    drawCardFace(ctx, cardId, 52 + col * 150, 118 + row * 196, 132, 182, {});
  });
  state.hits.push({ x: 0, y: 0, w: W, h: H, action: 'closeDeck' });
}

export function potionLabel(run) {
  return run.potion ? `${POTIONS[run.potion].icon} ${POTIONS[run.potion].name}` : 'no potion';
}
