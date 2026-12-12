// CREASE & CINDER — The Origami War. Entry program (Node 22, no dependencies):
// copies the static game and its screenshots to the output directory and writes
// the dossier the scorer recomputes from exactly those files.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
const parsed = JSON.parse(new TextDecoder().decode(dossier));
console.log('CREASE & CINDER — The Origami War');
console.log('dossier: ' + dossier.length + ' bytes, schema ' + (parsed.schema ?? 'makefun/dossier/v1')
  + ' -> ' + join(out, 'dossier.json'));
console.log('open game/index.html in desktop Chrome to play (offline, keyboard + mouse).');
