// Screenshot presets behind ?shot=cover|gallery|key|win. Each one poses a
// real, reachable game state (same flags, bag and dialogue the puzzle itself
// produces) so the four screenshots are honest renders of play, never mockups.
import { G, resetGame } from './config.js';
import { say } from './dialogue.js';

export function applyShot(name) {
  resetGame();
  if (name === 'cover') {
    // Mid-puzzle in the lamp room: oil and matches in the satchel, oil in
    // hand, three labelled hotspots, Biscuit mid-hint.
    G.bag = ['oil', 'matches'];
    G.selected = 'oil';
    G.mira.x = 628;
    G.mira.face = 1;
    G.hover = 'lamp';
    G.labelIds = ['lamp', 'door', 'biscuit'];
    G.objective = 'Fill the great lamp with oil, then light it.';
    say('Biscuit', 'Oil first, then the match, Mira. The boat will not wait for either of us.', 60);
  } else if (name === 'gallery') {
    // Out on the balcony: the gull, her prism, the crank, the boat closing.
    G.scene = 'gallery';
    G.lampFilled = true;
    G.lampLit = true;
    G.doorOpen = true;
    G.bag = ['sardine'];
    G.selected = 'sardine';
    G.mira.x = 452;
    G.mira.face = 1;
    G.hover = 'gull';
    G.labelIds = ['gull', 'telescope', 'mechanism'];
    G.objective = 'Recover the crystal prism from the gull\u2019s nest.';
    say('Gull', 'KRAA. (She is sitting on the prism, and she is clearly, pointedly hungry.)', 60);
  } else if (name === 'key') {
    // The lamplight moment: key just found, sardines still in the satchel.
    G.lampFilled = true;
    G.lampLit = true;
    G.keySeen = true;
    G.bag = ['key', 'sardine'];
    G.selected = 'key';
    G.mira.x = 692;
    G.mira.face = 1;
    G.hover = 'door';
    G.labelIds = ['door', 'biscuit', 'lamp'];
    G.objective = 'Unlock the gallery door with the brass key.';
    say('Mira', 'The gallery key! Hiding in the lamplight all along. Out we go, Biscuit.', 60);
  } else if (name === 'win') {
    // The beam turning, the boat safe, the summary panel up.
    G.scene = 'gallery';
    G.lampFilled = true;
    G.lampLit = true;
    G.doorOpen = true;
    G.gullFed = true;
    G.prismFitted = true;
    G.beamOn = true;
    G.won = true;
    G.clicks = 14;
    G.startedAt = performance.now() - 164000;
    G.winAt = performance.now() - 4000;
    G.bag = [];
    G.mira.x = 268;
    G.mira.face = 1;
    G.objective = 'The last light is lit. The boat is safe.';
    say('Narrator', 'The beam sweeps the water — and the mail boat turns, safe, away from the rocks.', 60);
  }
  return ['cover', 'gallery', 'key', 'win'].includes(name);
}
