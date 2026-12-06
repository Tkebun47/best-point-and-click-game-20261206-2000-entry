// Ember & the Last Light — make.fun hand-in program (Node 22, standard
// library only). The game itself is the static site under game/ (canvas,
// ES modules, no library, no network request); this program copies game/
// and screenshots/ beside this file into /output and writes the dossier
// the judge reads, using the kit's vendored buildDossier unchanged.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally with `node serve.ts`, then open the printed address.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps, so a local run refuses exactly what grading refuses:
// at most 4 screenshots of 256 KiB, game/ within 993 entries / 48 MiB /
// 1000-byte paths, and the dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes) to ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    // The grader keeps a run's output from the entrant, so say it plainly
    // here: which cap refused, and what to shrink before submitting.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error('Check screenshots/ (3-4 images, each at most 256 KiB) and game/ (at most 993 entries, 48 MiB).');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
