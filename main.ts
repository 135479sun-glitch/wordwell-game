// Wordwell entry point: stage the game and its screenshots into the output
// directory, then ask the vendor dossier builder to describe them.
//
// Run directly with Node: `node main.ts`. The output directory comes from
// MAKEFUN_OUTPUT_DIR and falls back to /output.

import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
} from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// The directory holding this file is the entry; everything it stages sits
// beside it.
const entryDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The scorer's caps for this bounty.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function utf8Length(text: string): number {
  return Buffer.byteLength(text, 'utf8');
}

function isPngOrJpeg(bytes: Uint8Array): boolean {
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= png.length && png.every((b, i) => bytes[i] === b)) return true;
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

// Walk the staged game/ and screenshots/ and list every way they break the
// caps, so a refusal can say what is wrong instead of only that the dossier
// builder said no.
function findRefusals(): string[] {
  const found: string[] = [];
  const gameDir = join(outDir, 'game');
  const shotsDir = join(outDir, 'screenshots');

  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(
    caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES,
    DOSSIER_MAX_BYTES,
  );

  let gameStat;
  try {
    gameStat = lstatSync(gameDir);
  } catch {
    gameStat = undefined;
  }
  if (gameStat === undefined) {
    found.push('game/ is missing');
  } else if (!gameStat.isDirectory()) {
    found.push('game/ is not a directory');
  } else {
    const indexPath = join(gameDir, 'index.html');
    if (!existsSync(indexPath)) {
      found.push('game/index.html is missing');
    } else {
      const indexBytes = lstatSync(indexPath).size;
      if (indexBytes > INDEX_HTML_MAX_BYTES) {
        found.push(
          `game/index.html is ${indexBytes} bytes, over the ${INDEX_HTML_MAX_BYTES} byte cap`,
        );
      }
    }

    let entries = 0;
    let totalBytes = 0;
    const walk = (dir: string, rel: string): void => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        const relPath = rel === '' ? name : `${rel}/${name}`;
        const stat = lstatSync(path);
        if (stat.isSymbolicLink()) {
          found.push(`${relPath}: symlink under game/`);
          continue;
        }
        entries += 1;
        if (utf8Length(relPath) > GAME_PATH_MAX_BYTES) {
          found.push(
            `${relPath}: path is ${utf8Length(relPath)} bytes, over the ${GAME_PATH_MAX_BYTES} byte cap`,
          );
        }
        if (stat.isDirectory()) {
          walk(path, relPath);
        } else if (stat.isFile()) {
          totalBytes += stat.size;
        }
      }
    };
    walk(gameDir, '');

    if (caps.game_max_files !== undefined && entries > caps.game_max_files) {
      found.push(`game/ holds ${entries} files and directories, over the ${caps.game_max_files} cap`);
    }
    if (caps.game_max_bytes !== undefined && totalBytes > caps.game_max_bytes) {
      found.push(`game/ totals ${totalBytes} bytes, over the ${caps.game_max_bytes} byte cap`);
    }
  }

  let shotsStat;
  try {
    shotsStat = lstatSync(shotsDir);
  } catch {
    shotsStat = undefined;
  }
  if (shotsStat === undefined) {
    found.push('screenshots/ is missing');
  } else if (!shotsStat.isDirectory()) {
    found.push('screenshots/ is not a directory');
  } else {
    const names = readdirSync(shotsDir);
    if (names.length > maxShots) {
      found.push(`screenshots/ holds ${names.length} files, over the ${maxShots} cap`);
    }
    for (const name of names) {
      const path = join(shotsDir, name);
      const stat = lstatSync(path);
      if (stat.isSymbolicLink()) {
        found.push(`screenshots/${name}: symlink`);
        continue;
      }
      if (!stat.isFile()) {
        found.push(`screenshots/${name}: not a file`);
        continue;
      }
      if (stat.size > maxShotBytes) {
        found.push(`screenshots/${name} is ${stat.size} bytes, over the ${maxShotBytes} byte cap`);
      }
      if (!isPngOrJpeg(readFileSync(path))) {
        found.push(`screenshots/${name}: not a PNG or JPEG image`);
      }
    }
  }

  return found;
}

mkdirSync(outDir, { recursive: true });
cpSync(join(entryDir, 'game'), join(outDir, 'game'), { recursive: true });
const shotsSrc = join(entryDir, 'screenshots');
if (existsSync(shotsSrc)) {
  cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
} catch (error) {
  if (error instanceof DossierError) {
    const refusals = findRefusals();
    console.error('entry refused:');
    for (const refusal of refusals) console.error(`  - ${refusal}`);
    console.error(`buildDossier: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
