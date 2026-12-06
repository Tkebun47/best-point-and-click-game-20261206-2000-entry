// Ember & the Last Light — entry point. Owns the canvas, the frame loop,
// mouse + keyboard input, Mira's walking, scene fades, and the UI frame
// (title, objective, win panel). Painting lives in art-*.js, the puzzle in
// scenes.js, dialogue in dialogue.js, the satchel in inventory.js.
import { G, W, H, FLOOR_Y, WALK_MIN, WALK_MAX, clamp, rr, finishFrame, resetGame } from './config.js';
import { drawLampRoom } from './art-lamproom.js';
import { drawGallery } from './art-gallery.js';
import { drawMira } from './character.js';
import { drawDialogue, say, biscuitHint } from './dialogue.js';
import { drawInventory, clickInventory, cycleSelection } from './inventory.js';
import { hotspotAt, sceneHotspots, drawHotspotMarkers } from './scenes.js';
import { unlockAudio, setMuted, sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) applyShot(shotName);
else {
  resetGame();
  say('Biscuit', 'Storm took the light, Mira. Oil can, matches, great lamp — in that order.', 6);
}

// Letterboxed 1280x720 stage, crisp on any desktop window.
function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * devicePixelRatio);
  canvas.height = Math.round(H * scale * devicePixelRatio);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
}
addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

const WIN_BUTTON = { x: W / 2 - 110, y: 452, w: 220, h: 52 };
function winPanelUp() {
  return G.won && performance.now() - G.winAt > 1400;
}

function walkTo(x, pending = null) {
  G.mira.targetX = clamp(x, WALK_MIN, WALK_MAX);
  G.mira.pending = pending;
  G.mira.face = G.mira.targetX >= G.mira.x ? 1 : -1;
}

function useHotspot(hotspot) {
  if (Math.abs(G.mira.x - hotspot.walkX) < 34) {
    G.mira.face = hotspot.rect.x + hotspot.rect.w / 2 >= G.mira.x ? 1 : -1;
    hotspot.act();
  } else {
    walkTo(hotspot.walkX, hotspot);
  }
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  G.mouse = p;
  const hotspot = p.y < 548 ? hotspotAt(p.x, p.y) : null;
  G.hover = hotspot ? hotspot.id : null;
  canvas.style.cursor = hotspot || p.y >= 640 ? 'pointer' : 'default';
  if (hotspot) status.textContent = hotspot.label();
});

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const p = toGame(event);
  G.clicks += 1;
  if (winPanelUp()) {
    if (p.x >= WIN_BUTTON.x && p.x <= WIN_BUTTON.x + WIN_BUTTON.w && p.y >= WIN_BUTTON.y && p.y <= WIN_BUTTON.y + WIN_BUTTON.h) {
      restart();
    }
    return;
  }
  if (clickInventory(p.x, p.y)) return;
  const hotspot = hotspotAt(p.x, p.y);
  if (hotspot) {
    sfx.click();
    useHotspot(hotspot);
  } else if (p.y < 548) {
    // click the floor: walk there and put the selected item away
    G.selected = null;
    walkTo(p.x);
  }
});

const keys = new Set();
addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  if (key === 'm') {
    setMuted(!G.muted);
    say('Mira', G.muted ? 'Quiet, then. Just the storm.' : 'Sound back on. Hear that rain?', 2.4);
    return;
  }
  if (key === 'r') { restart(); return; }
  if (key === 'h') { sfx.meow(); say('Biscuit', biscuitHint(), 5.2); return; }
  if (key === 'i' || key === 'tab') { event.preventDefault(); cycleSelection(event.shiftKey ? -1 : 1); return; }
  if (key === 'enter' || key === ' ') {
    const hovered = sceneHotspots().find((h) => h.id === G.hover);
    const nearest = hovered || sceneHotspots()
      .slice()
      .sort((a, b) => Math.abs(a.walkX - G.mira.x) - Math.abs(b.walkX - G.mira.x))[0];
    if (nearest) { G.clicks += 1; useHotspot(nearest); }
    return;
  }
  keys.add(key);
});
addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

function restart() {
  const muted = G.muted;
  resetGame();
  G.muted = muted;
  say('Biscuit', 'Storm took the light, Mira. Oil can, matches, great lamp — in that order.', 6);
  sfx.click();
}

let last = performance.now();
let stepTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.t += dt;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

function update(dt) {
  const m = G.mira;
  if (m.react > 0) m.react -= dt;
  // keyboard walking overrides a click-walk
  const dir = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
  if (dir !== 0 && !G.fadeTo) {
    m.targetX = null;
    m.pending = null;
    m.face = dir;
    m.x = clamp(m.x + dir * 330 * dt, WALK_MIN, WALK_MAX);
    m.walking = true;
  } else if (m.targetX !== null) {
    const dx = m.targetX - m.x;
    const step = 430 * dt;
    if (Math.abs(dx) <= step) {
      m.x = m.targetX;
      m.targetX = null;
      m.walking = false;
      const pending = m.pending;
      m.pending = null;
      if (pending) {
        m.face = pending.rect.x + pending.rect.w / 2 >= m.x ? 1 : -1;
        pending.act();
      }
    } else {
      m.x += Math.sign(dx) * step;
      m.walking = true;
    }
  } else {
    m.walking = false;
  }
  if (m.walking) {
    stepTimer -= dt;
    if (stepTimer <= 0) { sfx.step(); stepTimer = 0.31; }
  }
  // scene fade: out, swap, in
  if (G.fadeTo) {
    G.fade = Math.min(1, G.fade + dt * 3.2);
    if (G.fade >= 1) {
      G.scene = G.fadeTo.scene;
      G.mira.x = G.fadeTo.arriveX;
      G.mira.targetX = null;
      G.mira.pending = null;
      G.hover = null;
      G.fadeTo = null;
    }
  } else if (G.fade > 0) {
    G.fade = Math.max(0, G.fade - dt * 3.2);
  }
}

function draw() {
  const scaleX = canvas.width / W;
  const scaleY = canvas.height / H;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  if (G.scene === 'lamp') drawLampRoom(ctx);
  else drawGallery(ctx);
  drawMira(ctx);
  drawHotspotMarkers(ctx);
  finishFrame(ctx);
  drawTitleAndObjective(ctx);
  drawDialogue(ctx);
  drawInventory(ctx);
  drawControlsHint(ctx);
  if (winPanelUp()) drawWinPanel(ctx);
  if (G.fade > 0) {
    ctx.fillStyle = `rgba(5,4,12,${G.fade})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawTitleAndObjective(ctx) {
  ctx.save();
  // title plate, top-left
  ctx.fillStyle = 'rgba(14,10,24,0.78)';
  rr(ctx, 22, 18, 424, 62, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('EMBER & THE LAST LIGHT', 42, 50);
  ctx.fillStyle = 'rgba(232,221,255,0.85)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(G.scene === 'lamp' ? 'Chapter one — the lamp room' : 'Chapter two — the gallery', 42, 71);
  // objective, top-right
  ctx.font = '17px Georgia, serif';
  const w = Math.min(520, ctx.measureText(G.objective).width + 44);
  ctx.fillStyle = 'rgba(14,10,24,0.72)';
  rr(ctx, W - w - 22, 18, w, 44, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(168,230,201,0.45)';
  ctx.stroke();
  ctx.fillStyle = '#d9f2e4';
  ctx.textAlign = 'right';
  ctx.fillText(G.objective, W - 44, 46, w - 36);
  ctx.restore();
}

function drawControlsHint(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(232,221,255,0.62)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click: walk / use item', 26, H - 34);
  ctx.fillText('← → walk · I satchel · H hint', 26, H - 14);
  ctx.textAlign = 'right';
  ctx.fillText('M mute · R restart', W - 26, H - 34);
  ctx.fillText(G.muted ? 'sound off' : 'sound on', W - 26, H - 14);
  ctx.restore();
}

function drawWinPanel(ctx) {
  const seconds = Math.max(1, Math.round((G.winAt - G.startedAt) / 1000));
  const mins = Math.floor(seconds / 60);
  const secs = String(seconds % 60).padStart(2, '0');
  ctx.save();
  ctx.fillStyle = 'rgba(6,5,16,0.45)';
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 300;
  const y = 168;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  rr(ctx, x + 5, y + 8, 600, 368, 22);
  ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + 368);
  g.addColorStop(0, 'rgba(44,34,58,0.97)');
  g.addColorStop(1, 'rgba(24,18,38,0.97)');
  ctx.fillStyle = g;
  rr(ctx, x, y, 600, 368, 22);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE LAST LIGHT BURNS', W / 2, y + 72);
  ctx.fillStyle = '#f7efe0';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('The beam turns, the gull is fed, and the mail boat', W / 2, y + 118);
  ctx.fillText('slides past the rocks with her lantern swinging.', W / 2, y + 148);
  ctx.fillStyle = '#a8e6c9';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Biscuit supervised. He wants that on the record.', W / 2, y + 188);
  ctx.fillStyle = '#e8ddff';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`Time ${mins}:${secs}    ·    Clicks ${G.clicks}    ·    Hints ${G.talkedToBiscuit}`, W / 2, y + 238);
  // Play again button
  const b = WIN_BUTTON;
  const hovered = G.mouse.x >= b.x && G.mouse.x <= b.x + b.w && G.mouse.y >= b.y && G.mouse.y <= b.y + b.h;
  const bg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  bg.addColorStop(0, hovered ? '#e8a84e' : '#c98d45');
  bg.addColorStop(1, hovered ? '#c97e32' : '#a86e2e');
  ctx.fillStyle = bg;
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffe9bd';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#2b1c0c';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('Play again', W / 2, b.y + 34);
  ctx.restore();
}

requestAnimationFrame(frame);

// A handle for the maker's own play-test: read the state, never cheat it.
window.__ember = { state: G, hotspots: sceneHotspots };
