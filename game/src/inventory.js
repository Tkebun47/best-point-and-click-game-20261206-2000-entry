// The inventory strip along the bottom: labelled slots, drawn item icons,
// click to select (then click a hotspot to use), click again to examine.
import { G, ITEMS, rr, W } from './config.js';
import { say } from './dialogue.js';
import { sfx } from './audio.js';

export const STRIP = { y: 648, h: 64, slot: 118, gap: 12 };

export function slotRect(index) {
  const total = 5 * STRIP.slot + 4 * STRIP.gap;
  const x0 = (W - total) / 2;
  return { x: x0 + index * (STRIP.slot + STRIP.gap), y: STRIP.y, w: STRIP.slot, h: STRIP.h };
}

export function give(item) {
  if (!G.bag.includes(item)) G.bag.push(item);
}

export function take(item) {
  G.bag = G.bag.filter((i) => i !== item);
  if (G.selected === item) G.selected = null;
}

export function has(item) {
  return G.bag.includes(item);
}

// Returns true when the click landed on the strip (handled here).
export function clickInventory(mx, my) {
  for (let i = 0; i < G.bag.length; i += 1) {
    const r = slotRect(i);
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
      const item = G.bag[i];
      if (G.selected === item) {
        say('Mira', ITEMS[item].examine);
        sfx.click();
      } else {
        G.selected = item;
        say('Mira', `${ITEMS[item].name} in hand. Now — where does it belong?`, 2.8);
        sfx.click();
      }
      return true;
    }
  }
  return my >= STRIP.y - 4;
}

export function cycleSelection(dir = 1) {
  if (G.bag.length === 0) return;
  const i = G.bag.indexOf(G.selected);
  G.selected = G.bag[(i + dir + G.bag.length) % G.bag.length];
  say('Mira', `${ITEMS[G.selected].name} in hand.`, 2.2);
  sfx.click();
}

// One small painted icon per item, drawn at (cx, cy) inside a slot.
export function drawItemIcon(ctx, item, cx, cy, s = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (item === 'oil') {
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, -13, -16, 26, 34, 5); ctx.fill();
    ctx.fillStyle = '#c98d45';
    rr(ctx, -13, -16, 10, 34, 5); ctx.fill();
    ctx.fillStyle = '#5d3c1a';
    ctx.fillRect(-4, -24, 8, 9);
    ctx.strokeStyle = '#e8b96a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, -8); ctx.quadraticCurveTo(24, 0, 13, 12); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(0, 2, 6, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'matches') {
    ctx.fillStyle = '#b8452e';
    rr(ctx, -20, -11, 40, 24, 4); ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    rr(ctx, -20, -11, 40, 9, 4); ctx.fill();
    ctx.strokeStyle = '#7a2c1c';
    ctx.lineWidth = 2;
    for (const dx of [-11, 0, 11]) {
      ctx.beginPath(); ctx.moveTo(dx, 9); ctx.lineTo(dx, -4); ctx.stroke();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(dx, -7, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (item === 'sardine') {
    ctx.fillStyle = '#9fb4c4';
    rr(ctx, -22, -13, 44, 27, 7); ctx.fill();
    ctx.fillStyle = '#c8452e';
    rr(ctx, -22, -4, 44, 12, 3); ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.beginPath(); ctx.ellipse(0, 2, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(17, -3); ctx.lineTo(17, 7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d7284';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(14, -13, 5, Math.PI, Math.PI * 2); ctx.stroke();
  } else if (item === 'key') {
    ctx.strokeStyle = '#e8b84b';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-13, -8, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(19, 15); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(12, 9); ctx.lineTo(19, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(17, 14); ctx.lineTo(24, 9); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,200,0.9)';
    ctx.beginPath(); ctx.arc(-16, -12, 2.6, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'prism') {
    const g = ctx.createLinearGradient(-16, -20, 16, 18);
    g.addColorStop(0, '#cfeaff');
    g.addColorStop(0.5, '#8fd0ff');
    g.addColorStop(1, '#d9b8ff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -21); ctx.lineTo(17, 14); ctx.lineTo(-17, 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(0, 14); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath(); ctx.arc(-5, -8, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawInventory(ctx) {
  ctx.save();
  // strip backing
  const total = 5 * STRIP.slot + 4 * STRIP.gap;
  const x0 = (W - total) / 2;
  ctx.fillStyle = 'rgba(12,9,20,0.82)';
  rr(ctx, x0 - 16, STRIP.y - 8, total + 32, STRIP.h + 16, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const r = slotRect(i);
    const item = G.bag[i];
    const selected = item && G.selected === item;
    const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    g.addColorStop(0, selected ? 'rgba(122,84,32,0.95)' : 'rgba(46,38,62,0.92)');
    g.addColorStop(1, selected ? 'rgba(84,56,20,0.95)' : 'rgba(28,22,42,0.92)');
    ctx.fillStyle = g;
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = selected ? 2.6 : 1.2;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + 30, r.y + r.h / 2);
      ctx.fillStyle = selected ? '#ffe9bd' : '#e8ddff';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'left';
      const words = ITEMS[item].name.split(' ');
      words.forEach((word, wi) => ctx.fillText(word, r.x + 56, r.y + 25 + wi * 18 - (words.length - 1) * 8));
      if (selected) {
        ctx.fillStyle = '#ffd98a';
        ctx.font = 'italic 12px Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillText('in hand', r.x + r.w - 9, r.y + r.h - 7);
        ctx.textAlign = 'left';
      }
    } else {
      ctx.fillStyle = 'rgba(232,221,255,0.22)';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', r.x + r.w / 2, r.y + r.h / 2 + 5);
    }
  }
  ctx.restore();
}
