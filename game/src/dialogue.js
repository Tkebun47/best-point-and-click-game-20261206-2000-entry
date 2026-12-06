// Dialogue: one line at a time in the box above the inventory, with a speaker
// name plate. Biscuit the cat is the memory of the game — his hint line always
// reflects exactly how far the puzzle chain has got.
import { G, rr, W } from './config.js';

export const BOX = { x: 150, y: 556, w: 980, h: 84 };

const SPEAKERS = {
  Mira: '#ffd98a',
  Biscuit: '#a8e6c9',
  Gull: '#bcd8ff',
  Narrator: '#e8ddff',
};

export function say(who, text, seconds = 4.6) {
  G.line = { who, text, until: G.t + seconds };
}

export function currentLine() {
  if (G.line && G.t < G.line.until) return G.line;
  return null;
}

// Biscuit remembers: every flag the player sets moves his advice one step on.
export function biscuitHint() {
  if (G.won) return 'You did it. I supervised. We are both heroes now.';
  if (G.prismFitted) return 'Prism seated. Now wind the crank and let her shine.';
  if (G.bag.includes('prism')) return 'That prism belongs in the brass mechanism by the crank.';
  if (G.doorOpen && !G.gullFed) return 'The gull on the prism nest looks hungry. Suspiciously hungry.';
  if (G.doorOpen) return 'Gallery is open. Mind the wind, and the gull.';
  if (G.bag.includes('key')) return 'Key in hand. The gallery door is right there, Mira.';
  if (G.lampLit) return 'Warm light. Look low — lamplight finds what shadows hide.';
  if (G.lampFilled) return 'Oil is in. A match would finish the sentence.';
  if (G.bag.includes('oil') && G.bag.includes('matches')) return 'Oil first, then the match. The boat will not wait for either of us.';
  if (G.bag.includes('oil')) return 'Good, the oil. Matches live on the high shelf. I put them there. Sorry.';
  if (G.bag.includes('matches')) return 'Matches, yes. But a dry lamp only smokes. Find the oil can.';
  return 'Storm took the light, Mira. Oil can, matches, great lamp — in that order.';
}

export function drawDialogue(ctx) {
  const line = currentLine();
  const { x, y, w, h } = BOX;
  ctx.save();
  // soft shadow, then the parchment-dark box
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 4, y + 6, w, h, 16);
  ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(34,26,44,0.94)');
  g.addColorStop(1, 'rgba(20,15,30,0.96)');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (!line) {
    ctx.fillStyle = 'rgba(232,221,255,0.5)';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Click a glowing thing to use it. Biscuit (or H) always knows the next step.', W / 2, y + h / 2 + 7);
    ctx.restore();
    return;
  }
  // speaker name plate
  const color = SPEAKERS[line.who] || '#ffffff';
  ctx.font = 'bold 17px Georgia, serif';
  const plateW = ctx.measureText(line.who.toUpperCase()).width + 34;
  ctx.fillStyle = '#171126';
  rr(ctx, x + 22, y - 15, plateW, 30, 9);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(line.who.toUpperCase(), x + 22 + plateW / 2, y + 6);
  // the line itself, wrapped to two rows at most
  ctx.fillStyle = '#f7efe0';
  ctx.font = '23px Georgia, serif';
  ctx.textAlign = 'left';
  const words = line.text.split(' ');
  const rows = [];
  let row = '';
  for (const word of words) {
    if (ctx.measureText(`${row} ${word}`).width > w - 70 && row) {
      rows.push(row);
      row = word;
    } else {
      row = row ? `${row} ${word}` : word;
    }
  }
  if (row) rows.push(row);
  rows.slice(0, 2).forEach((r, i) => ctx.fillText(r, x + 34, y + 40 + i * 28));
  ctx.restore();
}
