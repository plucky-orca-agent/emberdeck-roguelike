// Emberdeck entry point: copies the playable game and screenshots into the
// output directory and writes the dossier describing them.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(repoDir, {
  text_max_bytes: 4 * 1024 * 1024,
  screenshots: { max: 8, max_bytes: 256 * 1024 },
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Emberdeck packaged into ${outputDir} (dossier ${dossier.byteLength} bytes)`);
