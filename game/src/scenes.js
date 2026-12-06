// The puzzle itself: hotspot rectangles for both scenes and what happens
// when Mira uses each one, bare-handed or with the selected satchel item.
// The chain is story-shaped: oil -> match -> lamplight finds the key ->
// gallery -> sardines bribe the gull -> prism -> crank -> the beam turns.
import { G, rr } from './config.js';
import { LAMP_POS } from './art-lamproom.js';
import { GALLERY_POS } from './art-gallery.js';
import { say, biscuitHint } from './dialogue.js';
import { give, take, has } from './inventory.js';
import { sfx } from './audio.js';

function react() {
  G.mira.react = 0.45;
}

function setObjective(text) {
  G.objective = text;
}

// Each hotspot: where it is, where Mira stands to use it, the label the
// cursor shows, whether it currently exists, and the interaction.
export const HOTSPOTS = [
  // ---- Scene 1: the Lamp Room -------------------------------------------
  {
    id: 'oilcan', scene: 'lamp', walkX: 648,
    rect: { x: 652, y: 408, w: 76, h: 74 },
    label: () => 'Take the oil can',
    visible: () => !has('oil') && !G.lampFilled,
    act() {
      give('oil');
      react();
      sfx.pickup();
      say('Mira', 'Oil can. Heavy, sloshing, exactly what a thirsty lamp wants.');
      setObjective('Fill the great lamp with oil, then light it.');
    },
  },
  {
    id: 'matchbox', scene: 'lamp', walkX: 556,
    rect: { x: 518, y: 152, w: 80, h: 62 },
    label: () => 'Take the matchbox',
    visible: () => !has('matches') && !G.lampLit,
    act() {
      give('matches');
      react();
      sfx.pickup();
      say('Mira', 'Matches, dry as Biscuit\u2019s wit. Good.');
    },
  },
  {
    id: 'sardine', scene: 'lamp', walkX: 482,
    rect: { x: 442, y: 242, w: 82, h: 60 },
    label: () => 'Take the sardine tin',
    visible: () => !has('sardine') && !G.gullFed,
    act() {
      give('sardine');
      react();
      sfx.pickup();
      say('Mira', 'Sardines. Emergency rations. Or, knowing this coast, a bribe.');
    },
  },
  {
    id: 'lamp', scene: 'lamp', walkX: 742,
    rect: { x: 748, y: 96, w: 194, h: 262 },
    label: () => (G.selected === 'oil' ? 'Great lamp — pour the oil' : G.selected === 'matches' ? 'Great lamp — strike a match' : 'The great lamp'),
    visible: () => true,
    act() {
      if (G.lampLit) {
        say('Mira', 'Burning steady and proud. Now she needs her prism and her crank.');
        return;
      }
      if (G.selected === 'oil' || (has('oil') && !G.lampFilled && !G.selected)) {
        G.lampFilled = true;
        take('oil');
        react();
        sfx.pour();
        say('Mira', 'Glug, glug. There — a full belly. Now, a flame.');
        setObjective('Strike a match and light the great lamp.');
        return;
      }
      if (G.selected === 'matches' || (has('matches') && G.lampFilled && !G.selected)) {
        if (!G.lampFilled) {
          sfx.denied();
          say('Biscuit', 'A dry lamp only smokes, Mira. Oil first. I keep saying.');
          return;
        }
        G.lampLit = true;
        G.keySeen = true;
        take('matches');
        react();
        sfx.matchStrike();
        setTimeout(() => sfx.flame(), 180);
        say('Mira', 'There she is. Oh — look low. Something brass is glinting by the rug.');
        setObjective('Lamplight found something by the rug. Take it.');
        return;
      }
      if (G.selected) return wrongCombo('lamp');
      say('Mira', G.lampFilled
        ? 'Full of oil and waiting. She just needs a match.'
        : 'Cold and dark since the storm. She needs oil, then a match.');
    },
  },
  {
    id: 'rugkey', scene: 'lamp', walkX: 712,
    rect: { x: 694, y: 500, w: 104, h: 56 },
    label: () => 'Take the brass key',
    visible: () => G.lampLit && !has('key') && !G.doorOpen,
    act() {
      give('key');
      react();
      sfx.keyJingle();
      say('Mira', 'The gallery key! Hiding in the lamplight all along.');
      setObjective('Unlock the gallery door with the brass key.');
    },
  },
  {
    id: 'door', scene: 'lamp', walkX: 1024,
    rect: { x: LAMP_POS.door.x, y: LAMP_POS.door.y, w: LAMP_POS.door.w, h: LAMP_POS.door.h },
    label: () => (G.doorOpen ? 'Out to the gallery' : G.selected === 'key' ? 'Gallery door — unlock it' : 'Gallery door (locked)'),
    visible: () => true,
    act() {
      if (G.doorOpen) {
        goToScene('gallery', 300);
        say('Mira', 'Mind the wind. And the gull. Especially the gull.');
        return;
      }
      if (G.selected === 'key' || (has('key') && !G.selected)) {
        G.doorOpen = true;
        take('key');
        react();
        sfx.unlock();
        setTimeout(() => sfx.doorCreak(), 160);
        say('Mira', 'Click. The gallery, the gull, and one very smug prism await.');
        setObjective('Out on the gallery: recover the crystal prism from the gull\u2019s nest.');
        return;
      }
      if (G.selected) return wrongCombo('door');
      sfx.denied();
      say('Mira', 'Locked fast. The key must be somewhere in this room.');
    },
  },
  {
    id: 'biscuit', scene: 'lamp', walkX: 348,
    rect: { x: 138, y: 428, w: 172, h: 112 },
    label: () => 'Talk to Biscuit',
    visible: () => true,
    act() {
      G.talkedToBiscuit += 1;
      sfx.meow();
      if (G.selected === 'sardine') {
        say('Biscuit', 'Tempting. But someone out there needs bribing more than I do.');
        G.selected = null;
        return;
      }
      say('Biscuit', biscuitHint(), 5.2);
    },
  },
  {
    id: 'window', scene: 'lamp', walkX: 300,
    rect: { x: LAMP_POS.window.x, y: LAMP_POS.window.y, w: LAMP_POS.window.w, h: LAMP_POS.window.h },
    label: () => 'Look out at the storm',
    visible: () => true,
    act() {
      G.lookedAtBoat = true;
      say('Mira', 'The mail boat\u2019s lantern, coming straight for the rocks. Hurry, Mira.');
    },
  },
  // ---- Scene 2: the Gallery ---------------------------------------------
  {
    id: 'gull', scene: 'gallery', walkX: 540,
    rect: { x: 548, y: 238, w: 168, h: 118 },
    label: () => (G.selected === 'sardine' ? 'The gull — offer the sardines' : G.gullFed ? 'The gull (bribed)' : 'The gull on her nest'),
    visible: () => true,
    act() {
      if (G.gullFed) {
        sfx.gullHappy();
        say('Gull', 'Kree. (Translation: the sardines were adequate. The prism is yours.)');
        return;
      }
      if (G.selected === 'sardine' || (has('sardine') && !G.selected)) {
        G.gullFed = true;
        take('sardine');
        react();
        sfx.gullSquawk();
        setTimeout(() => sfx.gullHappy(), 420);
        say('Mira', 'One tin of sardines, madam. She hops off like she planned it all along.');
        setObjective('The nest is clear. Take the crystal prism.');
        return;
      }
      if (G.selected) return wrongCombo('gull');
      sfx.gullSquawk();
      say('Gull', 'KRAA. (She is sitting on the prism, and she is clearly, pointedly hungry.)');
    },
  },
  {
    id: 'prism', scene: 'gallery', walkX: 560,
    rect: { x: 556, y: 262, w: 92, h: 84 },
    label: () => (G.gullFed ? 'Take the crystal prism' : 'Crystal prism (under the gull)'),
    visible: () => !has('prism') && !G.prismFitted,
    act() {
      if (!G.gullFed) {
        sfx.gullSquawk();
        say('Mira', 'Reach under a gull? I like my fingers. She needs distracting — feeding.');
        return;
      }
      give('prism');
      react();
      sfx.pickup();
      say('Mira', 'The focusing prism. Cold, heavy, faintly rainbow. Into the mechanism you go.');
      setObjective('Fit the prism into the brass mechanism by the crank.');
    },
  },
  {
    id: 'mechanism', scene: 'gallery', walkX: 812,
    rect: { x: GALLERY_POS.mechanism.x - 66, y: GALLERY_POS.mechanism.y - 112, w: 132, h: 168 },
    label: () => (G.selected === 'prism' ? 'Brass mechanism — seat the prism' : G.prismFitted ? 'Turn the beam crank' : 'Beam crank mechanism'),
    visible: () => true,
    act() {
      if (G.beamOn) {
        say('Mira', 'Round and round she goes, and the boat goes safe. We did it.');
        return;
      }
      if (!G.prismFitted) {
        if (G.selected === 'prism' || (has('prism') && !G.selected)) {
          G.prismFitted = true;
          take('prism');
          react();
          sfx.prismFit();
          say('Mira', 'Seated with a glassy click. The prism drinks the lamplight. Now the crank!');
          setObjective('Turn the crank and send the beam across the water.');
          return;
        }
        if (G.selected) return wrongCombo('mechanism');
        sfx.crank();
        say('Mira', 'The crank turns, but with no prism the beam has nothing to focus. Empty socket, see?');
        return;
      }
      // prism fitted: the crank wins the game
      G.beamOn = true;
      G.won = true;
      G.winAt = performance.now();
      react();
      sfx.crank();
      setTimeout(() => sfx.win(), 650);
      say('Narrator', 'The beam sweeps the water — and the mail boat turns, safe, away from the rocks.', 6.5);
      setObjective('The last light is lit. The boat is safe.');
    },
  },
  {
    id: 'telescope', scene: 'gallery', walkX: 372,
    rect: { x: 196, y: 316, w: 150, h: 150 },
    label: () => 'Look through the telescope',
    visible: () => true,
    act() {
      G.lookedAtBoat = true;
      say('Mira', G.beamOn
        ? 'She is turning away, lantern swinging. Safe. Actually safe.'
        : 'There she is — closer than I hoped, heading for the rocks. No time to waste.');
    },
  },
  {
    id: 'doorback', scene: 'gallery', walkX: 250,
    rect: { x: GALLERY_POS.doorBack.x, y: GALLERY_POS.doorBack.y, w: GALLERY_POS.doorBack.w + 34, h: GALLERY_POS.doorBack.h },
    label: () => 'Back into the lamp room',
    visible: () => true,
    act() {
      goToScene('lamp', 1000);
      say('Biscuit', biscuitHint(), 5.2);
    },
  },
];

// Using the wrong thing on the wrong place gets a story answer, never a
// dead "that doesn't work" — and the item stays in hand.
const WRONG = {
  lamp: {
    sardine: 'Sardines in the lamp? The boat would smell us before it saw us.',
    key: 'The key does not light lamps, Mira. Oil and matches do.',
    prism: 'The prism focuses light — but first there must be light to focus.',
  },
  door: {
    oil: 'Oiling the hinges will not unlock it. A key might.',
    matches: 'We are not burning the door down. Biscuit would never forgive me.',
    sardine: 'The door is not hungry. Something out there might be, though.',
    prism: 'A prism is not a key, however shiny.',
  },
  gull: {
    oil: 'Lamp oil for a gull? She would be waterproof and furious.',
    matches: 'No. We do not set the gull on fire. We feed her.',
    key: 'She does not want the key. She wants lunch.',
    prism: 'She is already sitting on one. That is rather the problem.',
  },
  mechanism: {
    oil: 'The mechanism is greased enough. It is missing its prism.',
    matches: 'Matches near the crank? The lamp room is where fire belongs.',
    sardine: 'Sardines in the gears. Tempting, but the gull has first claim.',
    key: 'The key opened the door. The crank needs the prism.',
  },
};

function wrongCombo(target) {
  const item = G.selected;
  const line = (WRONG[target] && WRONG[target][item]) || 'That does not belong there. Story first, combining second.';
  sfx.denied();
  say('Mira', line);
}

export function goToScene(scene, arriveX) {
  G.fadeTo = { scene, arriveX };
}

export function sceneHotspots() {
  return HOTSPOTS.filter((h) => h.scene === G.scene && h.visible());
}

export function hotspotAt(mx, my) {
  // smallest matching rectangle wins, so the prism beats the gull around it —
  // unless the item in hand belongs to one of the hits (sardines to the gull),
  // which is what the player plainly means by clicking there
  const hits = sceneHotspots()
    .filter((h) => mx >= h.rect.x && mx <= h.rect.x + h.rect.w && my >= h.rect.y && my <= h.rect.y + h.rect.h)
    .sort((a, b) => a.rect.w * a.rect.h - b.rect.w * b.rect.h);
  const itemTarget = { oil: 'lamp', matches: 'lamp', key: 'door', sardine: 'gull', prism: 'mechanism' }[G.selected];
  return hits.find((h) => h.id === itemTarget) || hits[0] || null;
}

// Pulsing marker + label tag: the cursor always says what answers back.
export function drawHotspotMarkers(ctx) {
  const t = G.t;
  for (const h of sceneHotspots()) {
    const cx = h.rect.x + h.rect.w / 2;
    const cy = h.rect.y + 14;
    const isHover = G.hover === h.id;
    const pinned = G.labelIds.includes(h.id);
    const pulse = 0.55 + Math.sin(t * 3.2 + cx * 0.01) * 0.3;
    ctx.save();
    if (isHover) {
      ctx.strokeStyle = 'rgba(255,217,138,0.85)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 6]);
      rr(ctx, h.rect.x + 3, h.rect.y + 3, h.rect.w - 6, h.rect.h - 6, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // glowing diamond marker
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    const s = isHover ? 8.5 : 6.5;
    ctx.fillStyle = `rgba(255,217,138,${isHover ? 1 : pulse})`;
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.strokeStyle = 'rgba(60,38,10,0.8)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.restore();
    if (isHover || pinned) drawLabelTag(ctx, h.label(), cx, h.rect.y - 12);
  }
}

function drawLabelTag(ctx, text, cx, y) {
  ctx.save();
  ctx.font = 'bold 18px Georgia, serif';
  const w = ctx.measureText(text).width + 30;
  const x = Math.max(10, Math.min(1280 - w - 10, cx - w / 2));
  const top = Math.max(64, y - 34);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 3, top + 4, w, 36, 10);
  ctx.fill();
  const g = ctx.createLinearGradient(x, top, x, top + 36);
  g.addColorStop(0, 'rgba(52,40,66,0.96)');
  g.addColorStop(1, 'rgba(30,22,44,0.96)');
  ctx.fillStyle = g;
  rr(ctx, x, top, w, 36, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#ffe9bd';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, top + 24);
  ctx.restore();
}
