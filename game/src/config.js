// Ember & the Last Light — shared constants, the one game state, and small
// canvas-painting helpers every scene painter uses. No logic lives here:
// scenes.js owns the puzzle, main.js owns input and the frame loop.

export const W = 1280;
export const H = 720;
export const FLOOR_Y = 548; // where Mira's feet rest in both scenes
export const WALK_MIN = 90;
export const WALK_MAX = 1190;

// Every carryable object, named the way the inventory strip labels it.
export const ITEMS = {
  oil: { name: 'Oil can', examine: 'Lamp oil, heavy and sloshing. Enough for one honest flame.' },
  matches: { name: 'Matchbox', examine: 'Dry matches. Biscuit hid them on the high shelf again.' },
  sardine: { name: 'Sardine tin', examine: 'Sardines in tomato. Emergency rations — or a bribe.' },
  key: { name: 'Brass key', examine: 'The gallery key. It was hiding in the lamplight all along.' },
  prism: { name: 'Crystal prism', examine: 'The focusing prism. Cold, heavy, and faintly rainbow.' },
};

// The whole game in one plain object, so shots.js can pose real states and
// the play-test can read window.__ember.state and know exactly where it is.
export function freshState() {
  return {
    scene: 'lamp', // 'lamp' | 'gallery'
    t: 0, // seconds since start, drives every idle animation
    clicks: 0,
    startedAt: 0,
    won: false,
    winAt: 0,
    fade: 0, // scene-change fade, 1 = black
    fadeTo: null,
    // puzzle flags, in the order the story needs them
    lampFilled: false,
    lampLit: false,
    keySeen: false,
    doorOpen: false,
    gullFed: false,
    prismFitted: false,
    beamOn: false,
    talkedToBiscuit: 0,
    lookedAtBoat: false,
    // inventory
    bag: [],
    selected: null,
    // Mira
    mira: { x: 520, targetX: null, face: 1, walking: false, pending: null, react: 0 },
    // dialogue: { who, text, until } — until is state.t based
    line: null,
    hover: null, // hotspot id under the cursor
    labelIds: [], // hotspots whose label tags are pinned visible (screenshots)
    mouse: { x: -99, y: -99 },
    muted: false,
    objective: 'Relight the great lamp before the mail boat reaches the rocks.',
  };
}

export const G = freshState();

export function resetGame() {
  const keepMuted = G.muted;
  Object.assign(G, freshState());
  G.muted = keepMuted;
  G.startedAt = performance.now();
}

// ---- painting helpers -------------------------------------------------------

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function vgrad(ctx, x, y, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function ellipse(ctx, x, y, rx, ry, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Deterministic pseudo-random from a seed, so painted texture (stone, grain,
// stars) is identical every frame instead of boiling.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Film grain + vignette over a finished scene: the "painted" finish.
let grainCanvas = null;
export function finishFrame(ctx) {
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 256;
    grainCanvas.height = 256;
    const g = grainCanvas.getContext('2d');
    const img = g.createImageData(256, 256);
    const rnd = seeded(1234567);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 110 + Math.floor(rnd() * 90);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.globalCompositeOperation = 'overlay';
  const pat = ctx.createPattern(grainCanvas, 'repeat');
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,2,10,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
