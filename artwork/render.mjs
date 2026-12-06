import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const html = join(here, 'index.html');
const final = process.argv[2] ? resolve(process.argv[2]) : join(root, 'assets', 'entry.png');
const scratch = join(root, 'build');
mkdirSync(scratch, { recursive: true });
const raw = join(scratch, 'entry-render-raw.png');
const chrome = process.env.CHROME_PATH ?? '/root/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome';

const shot = spawnSync(chrome, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--window-size=1024,1146',
  '--virtual-time-budget=1200',
  `--screenshot=${raw}`,
  `file://${html}`,
], { encoding: 'utf8' });

if (shot.status !== 0) {
  process.stderr.write(shot.stderr);
  process.stdout.write(shot.stdout);
  throw new Error(`chromium exited with status ${shot.status}`);
}

const crop = spawnSync('python3', ['-c', [
  'from PIL import Image',
  'import sys',
  'src, dst = sys.argv[1:3]',
  'im = Image.open(src).convert("RGB")',
  'im.crop((0, 0, 1024, 1024)).save(dst, optimize=True)',
].join(';'), raw, final], { encoding: 'utf8' });

if (crop.status !== 0) {
  process.stderr.write(crop.stderr);
  throw new Error(`crop step exited with status ${crop.status}`);
}

console.log(`rendered ${final}`);
