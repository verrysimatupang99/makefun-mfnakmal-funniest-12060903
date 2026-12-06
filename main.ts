import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertGateDimensions } from './src/image-gate.ts';

const repositoryRoot = dirname(fileURLToPath(import.meta.url));
const artifactPath = join(repositoryRoot, 'assets', 'entry.png');
const outputDirectory = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const outputPath = join(outputDirectory, 'entry.png');

if (!existsSync(outputDirectory)) mkdirSync(outputDirectory, { recursive: true });

const before = assertGateDimensions(artifactPath);
copyFileSync(artifactPath, outputPath);
const after = assertGateDimensions(outputPath);

const hash = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
if (hash(artifactPath) !== hash(outputPath)) {
  throw new Error('the written entry.png is not byte-identical to the repository artifact');
}

console.log(JSON.stringify({
  output: outputPath,
  format: after.kind,
  width: after.width,
  height: after.height,
  bytes: after.bytes,
  sourceBytes: before.bytes,
  sha256: hash(outputPath),
}));
