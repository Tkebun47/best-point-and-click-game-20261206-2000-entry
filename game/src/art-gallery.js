// Scene 2, the Gallery: the lighthouse balcony in the storm — moon, racing
// clouds, sea and rocks below, the mail boat closing in, telescope, the
// gull's nest with the crystal prism, and the brass crank mechanism. When
// the beam turns, it sweeps the whole scene and the boat turns safe.
import { G, W, H, FLOOR_Y, rr, vgrad, glow, ellipse, seeded } from './config.js';
import { drawGull } from './character.js';

export const GALLERY_POS = {
  telescope: { x: 268, y: 392 },
  nest: { x: 618, y: 318 },
  mechanism: { x: 902, y: 404 },
  crank: { x: 902, y: 404 },
  doorBack: { x: 26, y: 150, w: 118, h: 398 },
  boat: { x: 1058, y: 392 },
};

export function drawGallery(ctx) {
  const t = G.t;
  drawNightSky(ctx, t);
  drawSeaAndRocks(ctx, t);
  drawBoat(ctx, t);
  drawBalcony(ctx, t);
  drawTelescope(ctx);
  drawNestPost(ctx, t);
  drawMechanism(ctx, t);
  if (G.beamOn) drawBeam(ctx, t);
  drawRain(ctx, t);
}

function drawNightSky(ctx, t) {
  const sky = vgrad(ctx, 0, 0, 430, [[0, '#0a1428'], [0.6, '#16283f'], [1, '#24405e']]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 440);
  const rnd = seeded(555);
  for (let i = 0; i < 90; i += 1) {
    const x = rnd() * W;
    const y = rnd() * 300;
    const tw = 0.35 + Math.abs(Math.sin(t * 1.4 + i * 2.1)) * 0.6;
    ctx.fillStyle = `rgba(230,240,255,${tw * 0.8})`;
    ctx.beginPath();
    ctx.arc(x, y, rnd() * 1.7 + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // moon with halo, half-veiled by racing cloud
  glow(ctx, 1086, 104, 150, 'rgba(215,230,255,0.85)', 0.4);
  ellipse(ctx, 1086, 104, 40, 40, '#eef3fb');
  ellipse(ctx, 1072, 92, 9, 9, 'rgba(180,196,220,0.55)');
  ellipse(ctx, 1100, 118, 7, 7, 'rgba(180,196,220,0.5)');
  ellipse(ctx, 1096, 88, 5.5, 5.5, 'rgba(180,196,220,0.5)');
  for (let i = 0; i < 7; i += 1) {
    const cx = ((i * 263 + t * (26 + i * 7)) % (W + 420)) - 210;
    const cy = 44 + i * 34;
    ellipse(ctx, cx, cy, 150, 24, 'rgba(13,22,40,0.78)');
    ellipse(ctx, cx + 80, cy + 12, 110, 19, 'rgba(13,22,40,0.66)');
    ellipse(ctx, cx - 90, cy + 10, 96, 17, 'rgba(20,32,54,0.6)');
  }
}

function drawSeaAndRocks(ctx, t) {
  const horizon = 408;
  const sea = vgrad(ctx, 0, horizon, 180, [[0, '#2b4f70'], [1, '#10253c']]);
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, W, H - horizon);
  // moon glitter path
  const rnd = seeded(808);
  for (let i = 0; i < 60; i += 1) {
    const y = horizon + 8 + rnd() * 130;
    const spread = 26 + (y - horizon) * 0.55;
    const x = 1086 + (rnd() - 0.5) * spread * 2 + Math.sin(t * 2 + i) * 6;
    ctx.strokeStyle = `rgba(220,236,255,${0.18 + rnd() * 0.4})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.stroke();
  }
  // whitecaps everywhere
  ctx.strokeStyle = 'rgba(205,228,250,0.5)';
  ctx.lineWidth = 2.2;
  const caps = seeded(1212);
  for (let i = 0; i < 44; i += 1) {
    const x = caps() * W;
    const y = horizon + 14 + caps() * 140;
    const drift = Math.sin(t * 1.8 + i * 1.3) * 7;
    ctx.beginPath();
    ctx.moveTo(x + drift, y);
    ctx.quadraticCurveTo(x + 13 + drift, y - 4.5, x + 27 + drift, y);
    ctx.stroke();
  }
  // jagged rocks with foam, left and right of the channel
  drawRock(ctx, 150, 520, 210, 130, t);
  drawRock(ctx, 1150, 545, 240, 120, t + 2);
  drawRock(ctx, 760, 575, 150, 80, t + 4);
}

function drawRock(ctx, x, y, w, h, t) {
  ctx.save();
  const rock = vgrad(ctx, x, y - h, h, [[0, '#33404f'], [1, '#141e2a']]);
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x - w * 0.3, y - h * 0.72);
  ctx.lineTo(x - w * 0.08, y - h);
  ctx.lineTo(x + w * 0.22, y - h * 0.6);
  ctx.lineTo(x + w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,238,255,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.3, y - h * 0.72);
  ctx.lineTo(x - w * 0.08, y - h);
  ctx.lineTo(x + w * 0.22, y - h * 0.6);
  ctx.stroke();
  // foam collar breathing against the stone
  ctx.strokeStyle = `rgba(235,246,255,${0.5 + Math.sin(t * 2.2) * 0.2})`;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.ellipse(x, y + 4, w * 0.56 + Math.sin(t * 2.2) * 5, 13, 0, 0.12, Math.PI - 0.12);
  ctx.stroke();
  ctx.restore();
}

function drawBoat(ctx, t) {
  // Before the beam: closing on the rocks. After: turned away, safe.
  const safe = G.beamOn;
  const bx = GALLERY_POS.boat.x + (safe ? 66 : Math.sin(t * 0.5) * 5);
  const by = GALLERY_POS.boat.y + Math.sin(t * 1.7) * 4 + (safe ? 10 : 0);
  ctx.save();
  ctx.translate(bx, by);
  if (safe) ctx.scale(-1, 1);
  ctx.fillStyle = '#0b1524';
  ctx.beginPath();
  ctx.moveTo(-58, 18);
  ctx.lineTo(62, 18);
  ctx.lineTo(44, 38);
  ctx.lineTo(-40, 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-34, -6, 52, 24); // cabin
  ctx.fillRect(24, -22, 9, 40); // funnel
  ctx.fillRect(-52, -38, 4, 56); // mast
  // lit portholes
  ctx.fillStyle = '#ffd98a';
  for (const px of [-24, -8, 8]) {
    ctx.beginPath(); ctx.arc(px, 6, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  // mast lantern: the light Mira is racing
  glow(ctx, -50, -44, 44, 'rgba(255,196,110,0.95)', 0.7 + Math.sin(t * 4.4) * 0.18);
  ellipse(ctx, -50, -44, 4.4, 5.6, '#ffe2a8');
  // wake
  ctx.strokeStyle = 'rgba(220,238,255,0.55)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(58, 34);
  ctx.quadraticCurveTo(96, 40 + Math.sin(t * 3) * 3, 132, 34);
  ctx.stroke();
  ctx.restore();
}

function drawBalcony(ctx, t) {
  // tower wall behind, left: the lamp room door back inside
  const { doorBack } = GALLERY_POS;
  ctx.fillStyle = vgrad(ctx, 0, 0, FLOOR_Y, [[0, '#3a3444'], [1, '#262130']]);
  ctx.fillRect(0, 0, 196, FLOOR_Y + 4);
  const rnd = seeded(606);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row += 1) {
    const y = 30 + row * 60;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(196, y); ctx.stroke();
    for (let x = (row % 2) * 48; x < 196; x += 96) {
      ctx.beginPath(); ctx.moveTo(x + rnd() * 10, y); ctx.lineTo(x, y + 60); ctx.stroke();
    }
  }
  // open door, warm lamplight spilling out
  const spill = vgrad(ctx, doorBack.x, doorBack.y, doorBack.h, [[0, '#8a5a30'], [1, '#c98d45']]);
  ctx.fillStyle = spill;
  rr(ctx, doorBack.x, doorBack.y, doorBack.w, doorBack.h, 12);
  ctx.fill();
  // the lamp room glimpsed inside: shelf silhouettes against the warm light
  ctx.save();
  rr(ctx, doorBack.x, doorBack.y, doorBack.w, doorBack.h, 12);
  ctx.clip();
  ctx.fillStyle = 'rgba(58,36,20,0.85)';
  ctx.fillRect(doorBack.x + 14, doorBack.y + 96, 74, 9);
  ctx.fillRect(doorBack.x + 14, doorBack.y + 168, 74, 9);
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(doorBack.x + 18 + i * 14, doorBack.y + 62 - (i % 2) * 6, 10, 34 + (i % 2) * 6);
  }
  ctx.beginPath();
  ctx.ellipse(doorBack.x + 66, doorBack.y + 150, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // hanging lantern glow inside
  glow(ctx, doorBack.x + 88, doorBack.y + 52, 66, 'rgba(255,224,170,0.95)', 0.65);
  ellipse(ctx, doorBack.x + 88, doorBack.y + 52, 7, 10, '#ffe9bd');
  ctx.strokeStyle = 'rgba(58,36,20,0.9)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(doorBack.x + 88, doorBack.y); ctx.lineTo(doorBack.x + 88, doorBack.y + 42); ctx.stroke();
  // floorboards of the threshold
  ctx.fillStyle = 'rgba(58,36,20,0.55)';
  ctx.fillRect(doorBack.x, doorBack.y + doorBack.h - 54, doorBack.w, 54);
  ctx.restore();
  glow(ctx, doorBack.x + doorBack.w / 2, doorBack.y + 200, 190, 'rgba(255,176,84,0.8)', 0.34);
  // the door itself, swung open: planks, iron bands, ring handle
  ctx.fillStyle = '#4a3524';
  ctx.beginPath();
  ctx.moveTo(doorBack.x + doorBack.w, doorBack.y);
  ctx.lineTo(doorBack.x + doorBack.w + 30, doorBack.y + 24);
  ctx.lineTo(doorBack.x + doorBack.w + 30, doorBack.y + doorBack.h);
  ctx.lineTo(doorBack.x + doorBack.w, doorBack.y + doorBack.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (const fy of [0.16, 0.5, 0.84]) {
    ctx.beginPath();
    ctx.moveTo(doorBack.x + doorBack.w + 2, doorBack.y + doorBack.h * fy);
    ctx.lineTo(doorBack.x + doorBack.w + 28, doorBack.y + doorBack.h * fy + 8);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d8b45e';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(doorBack.x + doorBack.w + 16, doorBack.y + 216, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e8d9b0';
  rr(ctx, doorBack.x + 8, doorBack.y - 42, 104, 28, 7);
  ctx.fill();
  ctx.fillStyle = '#4a3524';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP ROOM', doorBack.x + 60, doorBack.y - 23);
  // balcony deck: wet planks with moon sheen
  const deck = vgrad(ctx, 0, FLOOR_Y, H - FLOOR_Y, [[0, '#4d3b2c'], [1, '#2b2019']]);
  ctx.fillStyle = deck;
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const y = FLOOR_Y + 16 + i * 34;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(190,216,245,0.1)';
  for (let i = 0; i < 8; i += 1) {
    ellipse(ctx, 240 + i * 128 + Math.sin(t + i) * 4, FLOOR_Y + 26 + (i % 3) * 30, 44, 6, 'rgba(190,216,245,0.1)');
  }
  // iron railing across the front of the deck (foreground depth)
  ctx.strokeStyle = '#1a2230';
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(196, 470); ctx.lineTo(W, 470); ctx.stroke();
  ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(196, 512); ctx.lineTo(W, 512); ctx.stroke();
  ctx.lineWidth = 5;
  for (let x = 216; x < W; x += 54) {
    ctx.beginPath(); ctx.moveTo(x, 466); ctx.lineTo(x, FLOOR_Y + 4); ctx.stroke();
    ellipse(ctx, x, 464, 5, 5, '#2c3a4e');
  }
  ctx.strokeStyle = 'rgba(190,216,245,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(196, 467); ctx.lineTo(W, 467); ctx.stroke();
}

function drawTelescope(ctx) {
  const { x, y } = GALLERY_POS.telescope;
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, FLOOR_Y - y + 4, 56, 9, 'rgba(0,0,0,0.42)');
  // tripod
  ctx.strokeStyle = '#4a3524';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  for (const [dx, dy] of [[-44, FLOOR_Y - y], [6, FLOOR_Y - y], [48, FLOOR_Y - y - 6]]) {
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(dx, dy); ctx.stroke();
  }
  // brass tube angled up at the boat's approach
  ctx.save();
  ctx.rotate(-0.42);
  const tube = ctx.createLinearGradient(0, -15, 0, 15);
  tube.addColorStop(0, '#e8c078');
  tube.addColorStop(0.5, '#b8893e');
  tube.addColorStop(1, '#7a5a28');
  ctx.fillStyle = tube;
  rr(ctx, -58, -14, 128, 28, 12);
  ctx.fill();
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(-24, -16, 12, 32);
  ctx.fillRect(34, -16, 12, 32);
  ctx.fillStyle = '#274b6b';
  ctx.beginPath(); ctx.ellipse(70, 0, 7, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,240,255,0.8)';
  ctx.beginPath(); ctx.ellipse(71, -4, 2.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d2a18';
  rr(ctx, -76, -8, 20, 16, 5);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawNestPost(ctx, t) {
  const { x, y } = GALLERY_POS.nest;
  ctx.save();
  // weathered post the gull claimed years ago
  ctx.fillStyle = '#3d2f24';
  ctx.fillRect(x - 11, y + 16, 22, FLOOR_Y - y - 16);
  ctx.fillStyle = 'rgba(190,216,245,0.16)';
  ctx.fillRect(x - 11, y + 16, 5, FLOOR_Y - y - 16);
  ellipse(ctx, x, FLOOR_Y + 4, 34, 8, 'rgba(0,0,0,0.42)');
  // rope coil at its foot
  ctx.strokeStyle = '#8a7350';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + 44, FLOOR_Y - 6 - i * 7, 26 - i * 4, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // nest: woven twigs, the prism glinting inside until taken
  const nest = vgrad(ctx, x, y - 6, 44, [[0, '#7a5c38'], [1, '#4a3820']]);
  ctx.fillStyle = nest;
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 64, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,32,16,0.75)';
  ctx.lineWidth = 3;
  const rnd = seeded(1717);
  for (let i = 0; i < 16; i += 1) {
    const a = rnd() * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x - 58 + rnd() * 30, y + 6 + Math.sin(a) * 16);
    ctx.quadraticCurveTo(x + (rnd() - 0.5) * 60, y - 4 + rnd() * 10, x + 30 + rnd() * 30, y + 8 + rnd() * 14);
    ctx.stroke();
  }
  if (!G.bag.includes('prism') && !G.prismFitted) {
    // crystal prism half-buried at the nest's rim, catching moonlight —
    // clear of the gull's body so the prize reads at a glance
    const px = x - 48;
    const py = y - 6;
    const crystal = ctx.createLinearGradient(px - 14, py - 26, px + 16, py + 12);
    crystal.addColorStop(0, '#e6f4ff');
    crystal.addColorStop(0.5, '#8fd0ff');
    crystal.addColorStop(1, '#c9a0ff');
    ctx.fillStyle = crystal;
    ctx.beginPath();
    ctx.moveTo(px, py - 30);
    ctx.lineTo(px + 17, py + 10);
    ctx.lineTo(px - 17, py + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const tw = 0.5 + Math.sin(t * 3.8) * 0.5;
    glow(ctx, px, py - 12, 52, 'rgba(160,215,255,0.9)', 0.42 * tw);
  }
  drawGull(ctx, x + 14, y - 8);
  ctx.restore();
}

function drawMechanism(ctx, t) {
  const { x, y } = GALLERY_POS.mechanism;
  ctx.save();
  ellipse(ctx, x, FLOOR_Y + 5, 86, 11, 'rgba(0,0,0,0.45)');
  // cast-iron stand
  ctx.fillStyle = '#232b38';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 44);
  ctx.lineTo(x + 34, y + 44);
  ctx.lineTo(x + 52, FLOOR_Y);
  ctx.lineTo(x - 52, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
  // brass housing with an empty prism socket on top
  const housing = vgrad(ctx, x, y - 58, 108, [[0, '#a87c38'], [0.5, '#8a652c'], [1, '#5d4420']]);
  ctx.fillStyle = housing;
  rr(ctx, x - 58, y - 44, 116, 92, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,160,0.5)';
  ctx.lineWidth = 2;
  rr(ctx, x - 58, y - 44, 116, 92, 16);
  ctx.stroke();
  // socket: dark diamond until the prism seats, then it blazes
  ctx.save();
  ctx.translate(x, y - 66);
  if (G.prismFitted) {
    const crystal = ctx.createLinearGradient(-20, -30, 20, 22);
    crystal.addColorStop(0, '#fff3cf');
    crystal.addColorStop(0.5, '#ffd98a');
    crystal.addColorStop(1, '#ff9d4d');
    ctx.fillStyle = crystal;
    ctx.beginPath();
    ctx.moveTo(0, -34); ctx.lineTo(21, 18); ctx.lineTo(-21, 18); ctx.closePath();
    ctx.fill();
    glow(ctx, 0, -8, 96, 'rgba(255,196,110,0.95)', G.beamOn ? 0.75 : 0.45 + Math.sin(t * 3) * 0.1);
  } else {
    ctx.fillStyle = '#171126';
    ctx.beginPath();
    ctx.moveTo(0, -30); ctx.lineTo(19, 16); ctx.lineTo(-19, 16); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,0.65)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
  // gear window
  ctx.fillStyle = '#171126';
  ctx.beginPath(); ctx.arc(x - 26, y + 8, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.stroke();
  const gearAngle = G.beamOn ? t * 1.6 : 0.4;
  ctx.save();
  ctx.translate(x - 26, y + 8);
  ctx.rotate(gearAngle);
  ctx.fillStyle = '#c9a86a';
  for (let i = 0; i < 8; i += 1) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2);
    ctx.fillRect(-3.4, -19, 6.8, 9);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4420';
  ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // the crank itself: wheel + handle, turns when the beam runs
  const crankAngle = G.beamOn ? t * 1.6 : -0.7;
  ctx.save();
  ctx.translate(x + 34, y + 10);
  ctx.strokeStyle = '#d8b45e';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.rotate(crankAngle);
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i += 1) {
    ctx.save();
    ctx.rotate((i / 3) * Math.PI * 2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.ellipse(0, -38, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ellipse(ctx, x + 34, y + 10, 7, 7, '#5d4420');
  // label plate
  ctx.fillStyle = '#e8d9b0';
  rr(ctx, x - 52, y + 52, 104, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#4a3524';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BEAM CRANK', x, y + 68);
  ctx.restore();
}

function drawBeam(ctx, t) {
  // The great rotating beam from the prism, sweeping sea and sky.
  const { x, y } = GALLERY_POS.mechanism;
  const ox = x;
  const oy = y - 74;
  const angle = Math.sin(t * 0.55) * 0.62 - 0.08;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const dir of [1, -1]) {
    const a = dir === 1 ? angle : angle + Math.PI;
    const len = 980;
    const spread = 0.085;
    const grad = ctx.createLinearGradient(ox, oy, ox + Math.cos(a) * len, oy + Math.sin(a) * len);
    grad.addColorStop(0, 'rgba(255,236,190,0.85)');
    grad.addColorStop(0.35, 'rgba(255,205,130,0.34)');
    grad.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(a - spread) * len, oy + Math.sin(a - spread) * len);
    ctx.lineTo(ox + Math.cos(a + spread) * len, oy + Math.sin(a + spread) * len);
    ctx.closePath();
    ctx.fill();
  }
  glow(ctx, ox, oy, 130, 'rgba(255,226,170,0.95)', 0.8);
  ctx.restore();
}

function drawRain(ctx, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(190,216,245,0.34)';
  ctx.lineWidth = 1.7;
  const rnd = seeded(2468);
  for (let i = 0; i < 70; i += 1) {
    const baseX = rnd() * (W + 120) - 60;
    const speed = 340 + rnd() * 220;
    const y = (rnd() * H + t * speed) % (H + 40) - 20;
    const x = baseX - y * 0.16;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 21);
    ctx.stroke();
  }
  ctx.restore();
}
