// Scene 1, the Lamp Room: painted procedurally every frame — stone wall,
// arched storm window, stocked shelves, the great Fresnel lamp, rug, locked
// gallery door. Warm light pools grow once the lamp is lit; dust motes drift
// in them. Layout constants are exported for scenes.js hotspot rectangles.
import { G, W, H, FLOOR_Y, rr, vgrad, glow, ellipse, seeded } from './config.js';
import { drawBiscuit } from './character.js';
import { drawItemIcon } from './inventory.js';

export const LAMP_POS = {
  window: { x: 118, y: 74, w: 238, h: 318 },
  shelf: { x: 428, y: 150, w: 232, h: 196 },
  matchbox: { x: 556, y: 182 },
  sardine: { x: 482, y: 272 },
  lamp: { x: 845, flameY: 248, glassTop: 138, glassBottom: 338 },
  oilTable: { x: 700, y: 478 },
  door: { x: 1072, y: 142, w: 156, h: 406 },
  rug: { x: 838, y: 526 },
  key: { x: 742, y: 534 },
  biscuit: { x: 222, y: 494 },
};

export function drawLampRoom(ctx) {
  const t = G.t;
  const lit = G.lampLit;
  const flicker = lit ? 0.9 + Math.sin(t * 11) * 0.05 + Math.sin(t * 23.7) * 0.05 : 0;

  drawStoneWall(ctx, lit);
  drawWindow(ctx, t);
  drawShelves(ctx);
  drawChartAndPlant(ctx, t);
  drawFloor(ctx, lit);
  drawRug(ctx);
  drawDoor(ctx, t);
  drawOilTable(ctx);
  drawGreatLamp(ctx, t, flicker);
  drawBiscuit(ctx, LAMP_POS.biscuit.x, LAMP_POS.biscuit.y);
  if (lit) {
    // the key only glints once lamplight reaches the rug's edge
    if (!G.bag.includes('key') && !G.doorOpen) drawKeyGlint(ctx, t);
    glow(ctx, LAMP_POS.lamp.x, LAMP_POS.lamp.flameY, 430, 'rgba(255,176,84,0.85)', 0.34 * flicker);
    glow(ctx, LAMP_POS.lamp.x, FLOOR_Y, 380, 'rgba(255,150,60,0.7)', 0.16 * flicker);
    drawDustMotes(ctx, t);
  } else {
    // cold storm light from the window is all there is
    glow(ctx, 240, 230, 360, 'rgba(120,160,220,0.55)', 0.13);
  }
}

function drawStoneWall(ctx, lit) {
  const wall = vgrad(ctx, 0, 0, H, lit
    ? [[0, '#4a3a34'], [0.55, '#5d463a'], [1, '#3a2c28']]
    : [[0, '#2c3140'], [0.55, '#39404f'], [1, '#232833']]);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, FLOOR_Y + 6);
  // stone courses with seeded variation
  const rnd = seeded(4242);
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row += 1) {
    const y = 26 + row * 60;
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (row % 2) * 70; x < W; x += 140) {
      const jx = x + rnd() * 22;
      ctx.beginPath(); ctx.moveTo(jx, y); ctx.lineTo(jx + rnd() * 8 - 4, y + 60); ctx.stroke();
      ctx.fillStyle = `rgba(255,240,220,${0.02 + rnd() * 0.035})`;
      ctx.fillRect(jx + 3, y + 3, 128, 24);
    }
  }
  // ceiling beams
  ctx.fillStyle = '#2e2019';
  ctx.fillRect(0, 0, W, 34);
  for (let x = 60; x < W; x += 210) {
    ctx.fillStyle = '#3d2b1f';
    ctx.fillRect(x, 0, 34, 52);
    ctx.fillStyle = 'rgba(255,210,160,0.1)';
    ctx.fillRect(x, 48, 34, 4);
  }
}

function drawWindow(ctx, t) {
  const { x, y, w, h } = LAMP_POS.window;
  ctx.save();
  // arched opening
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = vgrad(ctx, x, y, h, [[0, '#101c33'], [0.55, '#1d3355'], [1, '#2b4a6e']]);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y - 50, w, h + 50);
  // storm clouds sliding past
  ctx.fillStyle = 'rgba(16,24,42,0.85)';
  for (let i = 0; i < 5; i += 1) {
    const cx = x + ((i * 97 + t * (9 + i * 3)) % (w + 160)) - 80;
    ellipse(ctx, cx, y + 34 + i * 22, 74, 17, 'rgba(16,24,42,0.8)');
  }
  // moon behind cloud
  glow(ctx, x + w - 52, y + 58, 62, 'rgba(220,232,255,0.9)', 0.5);
  ellipse(ctx, x + w - 52, y + 58, 19, 19, '#e8eef8');
  ellipse(ctx, x + w - 44, y + 52, 16, 16, 'rgba(29,51,85,0.55)');
  // sea with whitecaps, rocks, and the mail boat's tiny light
  const seaY = y + h - 96;
  ctx.fillStyle = vgrad(ctx, x, seaY, 96, [[0, '#274b6b'], [1, '#12283f']]);
  ctx.fillRect(x, seaY, w, 96);
  ctx.strokeStyle = 'rgba(210,232,255,0.55)';
  ctx.lineWidth = 2;
  const rnd = seeded(777);
  for (let i = 0; i < 26; i += 1) {
    const wx = x + rnd() * w;
    const wy = seaY + 8 + rnd() * 80;
    const drift = Math.sin(t * 1.6 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(wx + drift, wy);
    ctx.quadraticCurveTo(wx + 9 + drift, wy - 3.5, wx + 19 + drift, wy);
    ctx.stroke();
  }
  ctx.fillStyle = '#0c1624';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h);
  ctx.lineTo(x + 52, seaY + 34);
  ctx.lineTo(x + 96, y + h);
  ctx.closePath();
  ctx.fill();
  // the boat: hull silhouette + one brave lantern
  const bx = x + w - 62 + Math.sin(t * 0.7) * 4;
  const by = seaY + 30 + Math.sin(t * 1.9) * 3;
  ctx.fillStyle = '#0a1220';
  ctx.beginPath();
  ctx.moveTo(bx - 26, by);
  ctx.lineTo(bx + 28, by);
  ctx.lineTo(bx + 18, by + 11);
  ctx.lineTo(bx - 16, by + 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(bx - 2, by - 26, 3.4, 26);
  glow(ctx, bx, by - 30, 26, 'rgba(255,190,100,0.95)', 0.75 + Math.sin(t * 5) * 0.15);
  ellipse(ctx, bx, by - 30, 3.6, 4.6, '#ffd98a');
  // rain streaks slanting down the glass
  ctx.strokeStyle = 'rgba(190,216,245,0.5)';
  ctx.lineWidth = 1.6;
  const rain = seeded(31337);
  for (let i = 0; i < 42; i += 1) {
    const rx = x + rain() * w;
    const speed = 130 + rain() * 90;
    const ry = y + ((rain() * h + t * speed) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 17);
    ctx.stroke();
  }
  ctx.restore();
  // frame + mullions + sill
  ctx.strokeStyle = '#3d2b1f';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 6);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 4, y + h * 0.52);
  ctx.lineTo(x + w - 4, y + h * 0.52);
  ctx.stroke();
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(x - 14, y + h, w + 28, 15);
}

function drawShelves(ctx) {
  const { x, y, w } = LAMP_POS.shelf;
  ctx.save();
  // shadowed alcove behind
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  rr(ctx, x - 12, y - 16, w + 24, 216, 14);
  ctx.fill();
  for (const boardY of [y + 58, y + 148, y + 196]) {
    ctx.fillStyle = '#5a4028';
    ctx.fillRect(x - 8, boardY, w + 16, 13);
    ctx.fillStyle = 'rgba(255,214,160,0.18)';
    ctx.fillRect(x - 8, boardY, w + 16, 3);
  }
  // books on the top board
  const bookColors = ['#7a3b3b', '#2e5d5a', '#8a6a2e', '#4a3a6e', '#6e4a2e', '#37506e'];
  let bx = x + 6;
  bookColors.forEach((color, i) => {
    const bh = 44 + (i % 3) * 5;
    ctx.fillStyle = color;
    ctx.fillRect(bx, y + 58 - bh, 19, bh);
    ctx.fillStyle = 'rgba(255,230,190,0.55)';
    ctx.fillRect(bx + 3, y + 58 - bh + 6, 13, 3);
    bx += 22;
  });
  // jars with corks
  for (const [jx, tint] of [[x + 168, '#7fb0a0'], [x + 198, '#c9a86a']]) {
    ctx.fillStyle = tint;
    rr(ctx, jx, y + 22, 24, 36, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    rr(ctx, jx + 4, y + 26, 6, 26, 3);
    ctx.fill();
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(jx + 6, y + 15, 12, 9);
  }
  // middle board: teapot, folded charts, candle stub
  ctx.fillStyle = '#37506e';
  ctx.beginPath(); ctx.ellipse(x + 150, y + 128, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 170, y + 122); ctx.lineTo(x + 190, y + 110); ctx.lineTo(x + 174, y + 134); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#37506e';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x + 128, y + 126, 11, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(x + 52, y + 132, 52, 15);
  ctx.strokeStyle = 'rgba(120,90,50,0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 58, y + 140);
  ctx.quadraticCurveTo(x + 78, y + 133, x + 98, y + 141);
  ctx.stroke();
  // takeable items sit on the boards until carried away
  if (!G.bag.includes('matches') && !G.lampLit) {
    drawItemIcon(ctx, 'matches', LAMP_POS.matchbox.x, LAMP_POS.matchbox.y, 1.25);
    glow(ctx, LAMP_POS.matchbox.x, LAMP_POS.matchbox.y, 40, 'rgba(255,190,110,0.8)', 0.16 + Math.sin(G.t * 3) * 0.05);
  }
  if (!G.bag.includes('sardine') && !G.gullFed) {
    drawItemIcon(ctx, 'sardine', LAMP_POS.sardine.x, LAMP_POS.sardine.y, 1.25);
    glow(ctx, LAMP_POS.sardine.x, LAMP_POS.sardine.y, 40, 'rgba(255,190,110,0.8)', 0.16 + Math.sin(G.t * 3 + 1.4) * 0.05);
  }
  ctx.restore();
}

function drawChartAndPlant(ctx, t) {
  // pinned sea chart between window and shelves
  ctx.save();
  ctx.translate(394, 176);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#e3d3ac';
  rr(ctx, -34, -46, 68, 92, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,82,44,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-26, 30);
  ctx.quadraticCurveTo(-6, -8, 14, -30);
  ctx.quadraticCurveTo(24, -40, 28, -44);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70,110,150,0.7)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-28, -28 + i * 16);
    ctx.quadraticCurveTo(-14, -34 + i * 16, 0, -28 + i * 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#b8452e';
  ctx.beginPath(); ctx.arc(16, -26, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // potted herb on the sill, leaves swaying in the draught
  ctx.save();
  ctx.translate(322, 402);
  ctx.fillStyle = '#9a5138';
  ctx.beginPath();
  ctx.moveTo(-17, 0); ctx.lineTo(17, 0); ctx.lineTo(12, 26); ctx.lineTo(-12, 26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f7a4a';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    const sway = Math.sin(t * 2 + i * 1.3) * 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo((i - 3) * 6 + sway, -20, (i - 3) * 9 + sway, -34 - (i % 3) * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFloor(ctx, lit) {
  const floor = vgrad(ctx, 0, FLOOR_Y, H - FLOOR_Y, lit
    ? [[0, '#6b4a30'], [1, '#3d2a1c']]
    : [[0, '#4a3c34'], [1, '#2a211c']]);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const y = FLOOR_Y + 16 + i * 34;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  const rnd = seeded(99);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  for (let i = 0; i < 30; i += 1) {
    const x = rnd() * W;
    const y = FLOOR_Y + 8 + rnd() * 150;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + rnd() * 60, y); ctx.stroke();
  }
}

function drawRug(ctx) {
  const { x, y } = LAMP_POS.rug;
  ctx.save();
  ellipse(ctx, x, y + 8, 218, 34, 'rgba(0,0,0,0.35)');
  const rug = ctx.createRadialGradient(x, y, 20, x, y, 220);
  rug.addColorStop(0, '#8a3b4d');
  rug.addColorStop(0.75, '#6e2c3e');
  rug.addColorStop(1, '#4d1e2c');
  ctx.fillStyle = rug;
  ctx.beginPath(); ctx.ellipse(x, y, 214, 33, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,130,0.65)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y, 192, 27, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, 130, 17, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,205,130,0.5)';
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 162, y + Math.sin(a) * 22, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDoor(ctx, t) {
  const { x, y, w, h } = LAMP_POS.door;
  ctx.save();
  // stone arch
  ctx.fillStyle = '#241d22';
  rr(ctx, x - 14, y - 18, w + 28, h + 18, 18);
  ctx.fill();
  if (G.doorOpen) {
    // open doorway: night sky and sea beyond, door swung inward
    const night = vgrad(ctx, x, y, h, [[0, '#0e1a30'], [0.6, '#1d3355'], [1, '#274b6b']]);
    ctx.fillStyle = night;
    rr(ctx, x, y, w, h, 12);
    ctx.fill();
    ellipse(ctx, x + w - 36, y + 52, 15, 15, '#e8eef8');
    ctx.strokeStyle = 'rgba(210,232,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i += 1) {
      const wy = y + h - 70 + i * 10;
      ctx.beginPath();
      ctx.moveTo(x + 12 + Math.sin(t * 2 + i) * 5, wy);
      ctx.quadraticCurveTo(x + 40, wy - 4, x + 70, wy);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a3524';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + 34, y + 26); ctx.lineTo(x + 34, y + h); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
  } else {
    const wood = vgrad(ctx, x, y, h, [[0, '#5d4128'], [1, '#3d2a18']]);
    ctx.fillStyle = wood;
    rr(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2.4;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 4) * i, y + 8);
      ctx.lineTo(x + (w / 4) * i, y + h - 6);
      ctx.stroke();
    }
    // iron bands + ring handle + keyhole plate
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(x + 4, y + 52, w - 8, 15);
    ctx.fillRect(x + 4, y + h - 78, w - 8, 15);
    ctx.fillStyle = '#c9ccd4';
    for (const ry of [y + 59, y + h - 71]) {
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath(); ctx.arc(x + 18 + i * 30, ry, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = '#d8b45e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + 34, y + 218, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#d8b45e';
    rr(ctx, x + 24, y + 248, 20, 34, 6); ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(x + 34, y + 260, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + 32, y + 260, 4.4, 11);
    // small round window in the door, storm beyond
    ellipse(ctx, x + w / 2 + 18, y + 96, 27, 27, '#1d3355');
    ctx.strokeStyle = '#2c2c34';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + w / 2 + 18, y + 96, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,216,245,0.55)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i += 1) {
      const rx = x + w / 2 + 2 + i * 9;
      const ry = y + 78 + ((i * 23 + t * 90) % 34);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 10); ctx.stroke();
    }
  }
  // sign
  ctx.fillStyle = '#e8d9b0';
  rr(ctx, x + w / 2 - 52, y - 46, 104, 28, 7);
  ctx.fill();
  ctx.fillStyle = '#4a3524';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GALLERY', x + w / 2, y - 27);
  ctx.restore();
}

function drawOilTable(ctx) {
  const { x, y } = LAMP_POS.oilTable;
  ctx.save();
  ellipse(ctx, x, FLOOR_Y + 6, 62, 10, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(x - 52, y, 104, 12);
  ctx.fillRect(x - 44, y + 12, 10, FLOOR_Y - y - 12);
  ctx.fillRect(x + 34, y + 12, 10, FLOOR_Y - y - 12);
  ctx.fillStyle = 'rgba(255,214,160,0.2)';
  ctx.fillRect(x - 52, y, 104, 3);
  if (!G.bag.includes('oil') && !G.lampFilled) {
    drawItemIcon(ctx, 'oil', x - 14, y - 26, 1.5);
    glow(ctx, x - 14, y - 26, 46, 'rgba(255,190,110,0.8)', 0.16 + Math.sin(G.t * 3 + 2.8) * 0.05);
  }
  // spare wick jar + folded cloth stay on the table either way
  ctx.fillStyle = '#7fb0a0';
  rr(ctx, x + 22, y - 30, 22, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(x + 27, y - 37, 12, 8);
  ctx.restore();
}

function drawGreatLamp(ctx, t, flicker) {
  const { x, flameY, glassTop, glassBottom } = LAMP_POS.lamp;
  const lit = G.lampLit;
  ctx.save();
  // pedestal column
  const ped = vgrad(ctx, x, glassBottom, FLOOR_Y - glassBottom, [[0, '#5d4a30'], [1, '#33261a']]);
  ctx.fillStyle = ped;
  ctx.beginPath();
  ctx.moveTo(x - 30, glassBottom + 8);
  ctx.lineTo(x + 30, glassBottom + 8);
  ctx.lineTo(x + 46, FLOOR_Y);
  ctx.lineTo(x - 46, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(x - 52, FLOOR_Y - 12, 104, 12);
  ctx.fillRect(x - 40, glassBottom, 80, 12);
  // brass base tank (the part you fill)
  const tank = vgrad(ctx, x, glassBottom - 42, 44, [[0, '#c9984e'], [0.5, '#a87c38'], [1, '#7a5a28']]);
  ctx.fillStyle = tank;
  ctx.beginPath();
  ctx.ellipse(x, glassBottom - 20, 62, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c078';
  ctx.beginPath(); ctx.ellipse(x - 20, glassBottom - 30, 22, 8, -0.4, 0, Math.PI * 2); ctx.fill();
  // filler cap, open while empty
  ctx.fillStyle = '#5d4420';
  ctx.beginPath(); ctx.ellipse(x + 44, glassBottom - 34, 11, 6, 0.3, 0, Math.PI * 2); ctx.fill();
  // Fresnel glass: stacked prism rings around the flame
  const glassW = 86;
  for (let i = 0; i < 7; i += 1) {
    const gy = glassTop + 16 + i * 26;
    const bulge = Math.sin((i / 6) * Math.PI) * 16;
    const ring = ctx.createLinearGradient(x - glassW, gy, x + glassW, gy);
    if (lit) {
      ring.addColorStop(0, 'rgba(255,150,60,0.34)');
      ring.addColorStop(0.5, `rgba(255,224,160,${0.62 * flicker})`);
      ring.addColorStop(1, 'rgba(255,150,60,0.34)');
    } else {
      ring.addColorStop(0, 'rgba(140,175,215,0.16)');
      ring.addColorStop(0.5, 'rgba(200,225,250,0.3)');
      ring.addColorStop(1, 'rgba(140,175,215,0.16)');
    }
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.ellipse(x, gy + 13, glassW + bulge, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lit ? 'rgba(255,190,110,0.4)' : 'rgba(190,216,245,0.3)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  // vertical ribs over the rings, so the glass reads as a Fresnel lens
  ctx.strokeStyle = lit ? 'rgba(255,214,150,0.35)' : 'rgba(200,225,250,0.28)';
  ctx.lineWidth = 2;
  for (const fx of [-0.72, -0.38, 0, 0.38, 0.72]) {
    ctx.beginPath();
    ctx.moveTo(x + fx * glassW * 0.82, glassTop + 22);
    ctx.quadraticCurveTo(x + fx * glassW * 1.12, (glassTop + glassBottom) / 2, x + fx * glassW * 0.82, glassBottom - 26);
    ctx.stroke();
  }
  // burner + flame
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(x - 13, flameY + 34, 26, 30);
  if (lit) {
    const sway = Math.sin(t * 7.3) * 3.4;
    const fh = 58 + Math.sin(t * 13) * 5;
    const flame = ctx.createRadialGradient(x, flameY + 26, 2, x, flameY + 10, 56);
    flame.addColorStop(0, 'rgba(255,246,214,0.98)');
    flame.addColorStop(0.45, 'rgba(255,196,96,0.92)');
    flame.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(x - 17, flameY + 36);
    ctx.quadraticCurveTo(x - 15 + sway, flameY - fh * 0.4, x + sway, flameY + 36 - fh);
    ctx.quadraticCurveTo(x + 15 + sway, flameY - fh * 0.4, x + 17, flameY + 36);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, x + sway * 0.5, flameY + 22, 7, 13, 'rgba(255,252,238,0.95)');
  } else {
    // cold wick, a thread of old smoke
    ctx.strokeStyle = 'rgba(200,205,220,0.35)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, flameY + 32);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.8) * 7, flameY + 2, x + Math.sin(t * 1.2) * 11, flameY - 26);
    ctx.stroke();
    ctx.fillStyle = '#241c14';
    ctx.fillRect(x - 3, flameY + 26, 6, 10);
  }
  // cap + chimney + hanging chain
  ctx.fillStyle = '#6e542e';
  ctx.beginPath();
  ctx.moveTo(x - 96, glassTop + 14);
  ctx.quadraticCurveTo(x, glassTop - 52, x + 96, glassTop + 14);
  ctx.quadraticCurveTo(x, glassTop + 30, x - 96, glassTop + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 15, glassTop - 66, 30, 34);
  ctx.strokeStyle = 'rgba(216,180,94,0.8)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x + 88, glassTop + 8);
  ctx.quadraticCurveTo(x + 112, glassTop + 90, x + 96, glassTop + 168);
  ctx.stroke();
  ctx.restore();
}

function drawKeyGlint(ctx, t) {
  const { x, y } = LAMP_POS.key;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.arc(-13, 0, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(19, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(13, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(19, 6); ctx.stroke();
  ctx.restore();
  const tw = 0.55 + Math.sin(t * 4.6) * 0.45;
  glow(ctx, x, y - 4, 44, 'rgba(255,214,120,0.95)', 0.5 * tw);
  ctx.strokeStyle = `rgba(255,240,200,${tw})`;
  ctx.lineWidth = 2.2;
  const r = 13 + Math.sin(t * 4.6) * 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 4 - r); ctx.lineTo(x, y - 4 + r);
  ctx.moveTo(x - r, y - 4); ctx.lineTo(x + r, y - 4);
  ctx.stroke();
}

function drawDustMotes(ctx, t) {
  ctx.save();
  const rnd = seeded(2024);
  for (let i = 0; i < 46; i += 1) {
    const baseX = 560 + rnd() * 560;
    const baseY = 120 + rnd() * 400;
    const x = baseX + Math.sin(t * 0.4 + i * 1.7) * 16;
    const y = baseY + Math.sin(t * 0.3 + i * 2.3) * 12;
    ctx.fillStyle = `rgba(255,224,170,${0.14 + (i % 5) * 0.05})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
