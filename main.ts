// Dua Cermin Nusantara — make.fun entry program (Node 22, standard library
// only). The game is the static site under game/ (canvas, no build step, no
// network); this program hands it in: it copies game/ and screenshots/ from
// beside this file into the output directory (/output in the grader,
// MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json with the vendored
// make.fun library, exactly as the kit requires.
//
// The output directory itself is never removed — the grader mounts it — so
// only its previous contents are cleared before the fresh copy lands.
// Permissions are normalised (dirs 0755, files 0644) so the sealed scorer,
// running as another user, can read everything regardless of umask.

import {
  chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync,
  statSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });

// A previous run may have left read-only copies behind; make them deletable
// first. Best-effort: entries owned by someone else are left to rmSync.
function makeWritable(path: string): void {
  try {
    const st = statSync(path);
    chmodSync(path, st.isDirectory() ? 0o755 : 0o644);
    if (st.isDirectory()) {
      for (const entry of readdirSync(path)) makeWritable(join(path, entry));
    }
  } catch { /* not ours to chmod */ }
}
for (const entry of readdirSync(out)) {
  makeWritable(join(out, entry));
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

function normaliseModes(dir: string): void {
  // Never chmod the output root itself: the grader owns that mount, and
  // chmod on a directory we do not own is EPERM. Children are ours.
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { chmodSync(path, 0o755); normaliseModes(path); }
    else if (entry.isFile()) chmodSync(path, 0o644);
  }
}
normaliseModes(out);

// The bounty's scorer caps: dossier text budget plus the gate limits for
// screenshots and the game tree. Passing the same caps makes this program
// refuse exactly what the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
chmodSync(join(out, 'dossier.json'), 0o644);

const gameBytes = statSync(join(out, 'game', 'index.html')).size;
console.log(`Dua Cermin Nusantara handed in: game/index.html ${gameBytes} bytes, ` +
  `dossier.json written to ${join(out, 'dossier.json')}`);
