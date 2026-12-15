// main.ts — hand-in program for Dua Cermin Nusantara (make.fun spot
// the difference). Copies game/ and screenshots/ into the output
// directory and writes dossier.json through the kit vendor library.
// Node 22 standard library only, no network, deterministic output.
import { chmodSync, cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Empty the output directory's contents, never the directory itself:
// in the grader /output is a root-owned mount (0777) and this program
// runs as user 65534, which may clear what is inside but cannot
// remove, rename or chmod the mount point.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

for (const part of ["game", "screenshots"]) {
  const source = join(repoDir, part);
  if (readdirSync(source).length === 0) {
    throw new Error("main.ts: " + part + "/ is empty");
  }
  cpSync(source, join(outDir, part), { recursive: true });
}

// The repository is read-only in the grader, so copied files can land
// with 0444 modes. Normalise everything we wrote: dirs 0755, files 0644.
function normaliseModes(dir: string): void {
  for (const entry of readdirSync(dir).sort()) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      chmodSync(path, 0o755);
      normaliseModes(path);
    } else {
      chmodSync(path, 0o644);
    }
  }
}
normaliseModes(outDir);

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outDir, "dossier.json"), dossier);
chmodSync(join(outDir, "dossier.json"), 0o644);
console.log("dua-cermin: game/, screenshots/ and dossier.json (" +
  dossier.length + " bytes) written to " + outDir);
