// The cast, painted with canvas shapes: Mira the apprentice lantern-keeper
// (large, silhouette-readable, breathing/blinking idle, leg-and-arm walk),
// Biscuit the cat who remembers everything, and the gallery gull.
import { G, FLOOR_Y, ellipse } from './config.js';

// Mira is drawn around her feet point (x, FLOOR_Y), ~238px tall, facing
// G.mira.face. Everything hangs off a breathing offset so she never freezes.
export function drawMira(ctx) {
  const m = G.mira;
  const t = G.t;
  const breathe = Math.sin(t * 1.9) * 2.2;
  const walkPhase = m.walking ? t * 11 : 0;
  const legSwing = m.walking ? Math.sin(walkPhase) * 17 : 0;
  const armSwing = m.walking ? Math.sin(walkPhase) * 13 : Math.sin(t * 1.9) * 2.5;
  const bob = m.walking ? Math.abs(Math.sin(walkPhase)) * 5 : 0;
  const react = m.react > 0 ? Math.sin((0.45 - m.react) / 0.45 * Math.PI) * 9 : 0;
  const blink = (t % 3.7) > 3.55;

  ctx.save();
  ctx.translate(m.x, FLOOR_Y);
  // contact shadow
  ellipse(ctx, 0, 4, 52, 11, 'rgba(0,0,0,0.42)');
  ctx.scale(m.face, 1);
  ctx.translate(0, -bob - react);

  // back leg + boot
  limb(ctx, -7, -92, -7 - legSwing, -6, '#3c3550', 17);
  boot(ctx, -7 - legSwing, -4);
  // coat skirt (deep teal keeper's coat, warm rim on the lamp side)
  const coat = ctx.createLinearGradient(-44, -190, 46, -60);
  coat.addColorStop(0, '#1d4a52');
  coat.addColorStop(0.65, '#27616b');
  coat.addColorStop(1, '#37909c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-27, -188 + breathe);
  ctx.quadraticCurveTo(-48, -120, -42, -58);
  ctx.quadraticCurveTo(0, -44, 44, -58);
  ctx.quadraticCurveTo(42, -128, 25, -188 + breathe);
  ctx.closePath();
  ctx.fill();
  // coat trim + buttons + belt with brass buckle
  ctx.strokeStyle = 'rgba(255,205,130,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -186 + breathe);
  ctx.quadraticCurveTo(4, -120, 2, -56);
  ctx.stroke();
  ctx.fillStyle = '#e8b84b';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(11, -168 + i * 26 + breathe, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(-34, -122 + breathe, 70, 13);
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 3;
  ctx.strokeRect(-6, -121 + breathe, 15, 11);
  // front leg + boot
  limb(ctx, 9, -92, 9 + legSwing, -6, '#463d5e', 17);
  boot(ctx, 9 + legSwing, -4);
  // satchel on her hip
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.ellipse(-36, -104 + breathe, 17, 20, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96602f';
  ctx.beginPath();
  ctx.ellipse(-36, -112 + breathe, 17, 11, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // back arm
  limb(ctx, -22, -178 + breathe, -34 - armSwing * 0.7, -108 + breathe, '#1d4a52', 15);
  hand(ctx, -34 - armSwing * 0.7, -104 + breathe);
  // scarf (mustard, wind-blown tail)
  const flutter = Math.sin(t * 3.1) * 5;
  ctx.fillStyle = '#e0a83c';
  ctx.beginPath();
  ctx.moveTo(-16, -196 + breathe);
  ctx.quadraticCurveTo(-52, -186 + flutter, -58, -152 + flutter);
  ctx.quadraticCurveTo(-38, -150, -20, -172 + breathe);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -194 + breathe, 21, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f0bc52';
  ctx.fill();
  // head: warm skin, dark bob hair, one amber hairpin
  const hy = -222 + breathe;
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.ellipse(2, hy, 24, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  // hair: a dark bob — mass behind the head, cap on top, fringe swept clear
  // of the eye so her face reads at a glance
  ctx.fillStyle = '#2b2033';
  ctx.beginPath();
  ctx.ellipse(-15, hy + 4, 18, 30, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1, hy - 13, 25, 17, -0.08, Math.PI * 0.95, Math.PI * 2.02);
  ctx.quadraticCurveTo(14, hy - 20, -2, hy - 17);
  ctx.quadraticCurveTo(-18, hy - 14, -24, hy - 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-24, hy - 6);
  ctx.quadraticCurveTo(-28, hy + 18, -16, hy + 30);
  ctx.quadraticCurveTo(-12, hy + 10, -14, hy - 8);
  ctx.closePath();
  ctx.fill();
  // face: eye (blinks), brow, nose hint, determined mouth, cheek blush
  ctx.strokeStyle = '#2b2033';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(8, hy - 8);
  ctx.quadraticCurveTo(14, hy - 11, 19, hy - 8);
  ctx.stroke();
  if (blink) {
    ctx.beginPath(); ctx.moveTo(9, hy - 1); ctx.lineTo(18, hy - 1); ctx.stroke();
  } else {
    ctx.fillStyle = '#241a2e';
    ctx.beginPath(); ctx.ellipse(14, hy - 1, 3.4, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(15.4, hy - 2.8, 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(160,90,60,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(23, hy + 3);
  ctx.quadraticCurveTo(26, hy + 7, 22, hy + 9);
  ctx.stroke();
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(10, hy + 16);
  ctx.quadraticCurveTo(16, hy + (m.react > 0 ? 20 : 17), 21, hy + 15);
  ctx.stroke();
  ellipse(ctx, 6, hy + 10, 6.5, 4, 'rgba(240,140,110,0.45)');
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(-14, hy - 18, 4, 0, Math.PI * 2); ctx.fill();
  // front arm reaching toward whatever she faces
  limb(ctx, 22, -178 + breathe, 38 + armSwing, -112 + breathe, '#27616b', 15);
  hand(ctx, 38 + armSwing, -108 + breathe);
  ctx.restore();
}

function limb(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2 + 4, (y1 + y2) / 2, x2, y2);
  ctx.stroke();
}

function hand(ctx, x, y) {
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(x, y, 7.5, 0, Math.PI * 2);
  ctx.fill();
}

function boot(ctx, x, y) {
  ctx.fillStyle = '#33241a';
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 12);
  ctx.lineTo(x + 8, y - 12);
  ctx.quadraticCurveTo(x + 19, y - 6, x + 18, y + 1);
  ctx.lineTo(x - 9, y + 1);
  ctx.closePath();
  ctx.fill();
}

// Biscuit: ginger cat loafing on his cushion, tail tip flicking, eyes that
// follow Mira. Drawn at cushion centre (x, y).
export function drawBiscuit(ctx, x, y) {
  const t = G.t;
  const flick = Math.sin(t * 2.3) * 7;
  const blink = (t % 4.3) > 4.14;
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 26, 74, 16, 'rgba(0,0,0,0.4)');
  // cushion
  const cush = ctx.createLinearGradient(0, -6, 0, 34);
  cush.addColorStop(0, '#8a3b4d');
  cush.addColorStop(1, '#5d2436');
  ctx.fillStyle = cush;
  ctx.beginPath();
  ctx.ellipse(0, 16, 72, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,130,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 13, 62, 18, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // tail curling round the front, tip flicking
  ctx.strokeStyle = '#d97e36';
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-48, 8);
  ctx.quadraticCurveTo(-58, 26, -18, 28);
  ctx.quadraticCurveTo(16, 30, 34 + flick, 16);
  ctx.stroke();
  ctx.strokeStyle = '#a85a24';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(20, 29);
  ctx.quadraticCurveTo(30, 25, 34 + flick, 16);
  ctx.stroke();
  // loaf body with stripes
  const body = ctx.createLinearGradient(0, -42, 0, 22);
  body.addColorStop(0, '#eda04e');
  body.addColorStop(1, '#cf742c');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(-6, -8, 52, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,74,26,0.65)';
  ctx.lineWidth = 5;
  for (const dx of [-38, -20, -2]) {
    ctx.beginPath();
    ctx.moveTo(dx, -38);
    ctx.quadraticCurveTo(dx + 4, -20, dx, -4);
    ctx.stroke();
  }
  // tucked paws
  ellipse(ctx, 26, 16, 15, 8, '#f4c07a');
  ellipse(ctx, 2, 19, 15, 8, '#f4c07a');
  // head, turned toward Mira
  const look = G.mira.x > x ? 1 : -1;
  ctx.save();
  ctx.translate(34, -34);
  ctx.fillStyle = '#eda04e';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 8 - 8, -14);
    ctx.lineTo(s * 14, -34);
    ctx.lineTo(s * 20, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2a7a0';
    ctx.beginPath();
    ctx.moveTo(s * 11 - 3, -15);
    ctx.lineTo(s * 14, -27);
    ctx.lineTo(s * 17, -13);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eda04e';
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, 4, 10, 14, 9, '#f7d9a8');
  // eyes track Mira; slow blink
  for (const dx of [-9, 11]) {
    if (blink) {
      ctx.strokeStyle = '#5d3a16';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(dx - 5, -3); ctx.lineTo(dx + 5, -3); ctx.stroke();
    } else {
      ctx.fillStyle = '#2e5d3a';
      ctx.beginPath(); ctx.ellipse(dx + look * 2.4, -3, 4.6, 5.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#16281a';
      ctx.beginPath(); ctx.ellipse(dx + look * 2.4, -3, 1.8, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = '#c45a6a';
  ctx.beginPath();
  ctx.moveTo(1, 5); ctx.lineTo(8, 5); ctx.lineTo(4.5, 9); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.4;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(s * 12, 6 + i * 3);
      ctx.lineTo(s * 30, 3 + i * 5);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.restore();
}

// The gallery gull: white, unbothered, sitting on the prism nest until fed.
// Drawn at nest centre (x, y); hops aside once G.gullFed.
export function drawGull(ctx, x, y) {
  const t = G.t;
  const fed = G.gullFed;
  const hop = fed ? 1 : 0;
  const gx = x + hop * 118;
  const gy = y - hop * 6 + Math.sin(t * 2.1) * 1.6;
  ctx.save();
  ctx.translate(gx, gy);
  if (fed) ctx.scale(-1, 1);
  // tail + body
  ctx.fillStyle = '#dfe8f2';
  ctx.beginPath();
  ctx.moveTo(-34, -6);
  ctx.lineTo(-58, -16);
  ctx.lineTo(-52, 2);
  ctx.closePath();
  ctx.fill();
  const body = ctx.createLinearGradient(0, -34, 0, 14);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(1, '#c3d2e2');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -10, 40, 26, -0.12, 0, Math.PI * 2);
  ctx.fill();
  // folded wing with grey mantle
  ctx.fillStyle = '#9db4c9';
  ctx.beginPath();
  ctx.ellipse(-8, -14, 30, 15, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,95,120,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, -8);
  ctx.quadraticCurveTo(-8, -22, 18, -12);
  ctx.stroke();
  // head, beady eye, long amber beak; head tilts when hungry
  const tilt = fed ? Math.sin(t * 1.7) * 0.08 : Math.sin(t * 0.9) * 0.16;
  ctx.save();
  ctx.translate(34, -30);
  ctx.rotate(tilt);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0a83c';
  ctx.beginPath();
  ctx.moveTo(13, -3);
  ctx.lineTo(42, 2);
  ctx.lineTo(13, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c45a2e';
  ctx.beginPath(); ctx.arc(30, 5, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.beginPath(); ctx.arc(6, -4, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(7.2, -5.4, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // feet gripping the nest rim
  ctx.strokeStyle = '#e08a3c';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (const dx of [-8, 12]) {
    ctx.beginPath();
    ctx.moveTo(dx, 12);
    ctx.lineTo(dx, 22);
    ctx.stroke();
  }
  ctx.restore();
}
