// hud.js — the furniture every screen shares: top bar with HP, gold, deck
// and relics; the energy orb; draw/discard piles; and the card face itself,
// drawn big enough that cost, name and effect read at a glance.
import { CARDS, CARD_KINDS } from './cards.js';
import { RELICS, POTIONS } from './run.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawTopBar(ctx, run, label) {
  const grad = ctx.createLinearGradient(0, 0, 0, 58);
  grad.addColorStop(0, '#2c1c0e'); grad.addColorStop(1, '#1d1208');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = '#e8a33d'; ctx.fillRect(0, 58, 1280, 3);
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px Georgia, serif'; ctx.fillStyle = '#ffd98a';
  ctx.fillText('♨ EMBERLEDGER', 18, 39);
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillStyle = '#ff8a7a'; ctx.fillText(`♥ ${Math.max(0, run.hp)}/${run.maxHp}`, 300, 39);
  ctx.fillStyle = '#ffd23d'; ctx.fillText(`◉ ${run.gold} gold`, 440, 39);
  ctx.fillStyle = '#cfe3f5'; ctx.fillText(`▤ Deck ${run.deck.length} cards`, 590, 39);
  ctx.fillStyle = '#b9a888'; ctx.fillText(label, 820, 39);
  let x = 1080;
  for (const id of run.relics) {
    ctx.fillStyle = '#3a2812'; roundRect(ctx, x, 10, 38, 38, 8); ctx.fill();
    ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.font = '22px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(RELICS[id].icon, x + 19, 37);
    ctx.textAlign = 'left'; x += 46;
  }
  if (run.potion) {
    ctx.fillStyle = '#173a30'; roundRect(ctx, 1018, 10, 52, 38, 8); ctx.fill();
    ctx.strokeStyle = '#3fae8c'; ctx.stroke();
    ctx.fillStyle = '#a8e8d0'; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(`${POTIONS[run.potion].icon} P`, 1044, 37);
    ctx.textAlign = 'left';
  }
}

export function drawEnergyOrb(ctx, energy, maxEnergy, x, y) {
  const grad = ctx.createRadialGradient(x - 14, y - 16, 6, x, y, 52);
  grad.addColorStop(0, '#ffe9a8'); grad.addColorStop(0.55, '#f59a2e'); grad.addColorStop(1, '#b35c12');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, 50, 0, 6.283); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#5c3408'; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(`${energy}/${maxEnergy}`, x, y + 8);
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#5c3408';
  ctx.fillText('ENERGY', x, y + 30);
}

export function drawPile(ctx, x, y, count, label, color) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.06);
  ctx.fillStyle = '#241a10'; roundRect(ctx, -34, -48, 68, 96, 8); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = color; ctx.font = '30px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('▤', 0, -4);
  ctx.font = 'bold 26px Georgia, serif'; ctx.fillStyle = '#fff2d8';
  ctx.fillText(String(count), 0, 30);
  ctx.restore();
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x, y + 72);
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = ''; let yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawCardFace(ctx, cardId, x, y, w, h, opts = {}) {
  const def = CARDS[cardId];
  const kindColor = CARD_KINDS[def.kind];
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opts.angle) ctx.rotate(opts.angle);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = opts.hover ? 22 : 10; ctx.shadowOffsetY = 5;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, opts.dim ? '#4a4238' : '#f7ead0');
  grad.addColorStop(1, opts.dim ? '#38312a' : '#e8d5ae');
  ctx.fillStyle = grad; roundRect(ctx, 0, 0, w, h, 14); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.hover ? 5 : 3.5;
  ctx.strokeStyle = opts.hover ? '#ffd23d' : kindColor;
  roundRect(ctx, 0, 0, w, h, 14); ctx.stroke();
  ctx.fillStyle = kindColor; roundRect(ctx, 0, 0, w, h * 0.30, 14); ctx.fill();
  ctx.fillRect(0, h * 0.22, w, h * 0.08);
  ctx.fillStyle = '#fff6dd'; ctx.textAlign = 'center';
  ctx.font = `${Math.round(h * 0.17)}px Georgia, serif`;
  ctx.fillText(def.icon, w / 2, h * 0.235);
  ctx.fillStyle = '#2c1c0e';
  ctx.font = `bold ${Math.round(w * 0.115)}px Georgia, serif`;
  wrapText(ctx, def.name, w / 2, h * 0.43, w - 14, w * 0.13);
  ctx.fillStyle = kindColor;
  ctx.font = `bold ${Math.round(w * 0.085)}px Georgia, serif`;
  ctx.fillText(def.kind.toUpperCase(), w / 2, h * 0.60);
  ctx.fillStyle = '#3a2a16';
  ctx.font = `${Math.round(w * 0.098)}px Georgia, serif`;
  wrapText(ctx, def.text, w / 2, h * 0.72, w - 18, w * 0.125);
  const cx = w * 0.16; const cy = h * 0.085; const cr = w * 0.145;
  const orb = ctx.createRadialGradient(cx - 5, cy - 6, 3, cx, cy, cr);
  orb.addColorStop(0, '#ffe9a8'); orb.addColorStop(1, '#d97c16');
  ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.283); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#5c3408'; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.font = `bold ${Math.round(cr * 1.25)}px Georgia, serif`;
  ctx.fillText(String(def.cost), cx, cy + cr * 0.45);
  if (opts.keyLabel) {
    ctx.fillStyle = 'rgba(28,18,8,0.85)';
    roundRect(ctx, w - 34, h - 32, 26, 24, 6); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(opts.keyLabel, w - 21, h - 14);
  }
  ctx.restore();
}

export function drawHpBar(ctx, x, y, w, hp, maxHp, block) {
  ctx.fillStyle = 'rgba(16,10,6,0.85)'; roundRect(ctx, x, y, w, 24, 7); ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  ctx.fillStyle = frac > 0.45 ? '#c1442e' : '#e03a2a';
  if (frac > 0) { roundRect(ctx, x + 2, y + 2, (w - 4) * frac, 20, 5); ctx.fill(); }
  ctx.fillStyle = '#fff2d8'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(`${Math.max(0, hp)} / ${maxHp}${block > 0 ? `   ⬟ ${block}` : ''}`, x + w / 2, y + 18);
}
