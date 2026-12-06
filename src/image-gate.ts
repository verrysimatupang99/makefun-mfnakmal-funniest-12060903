import { readFileSync, statSync } from 'node:fs';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8]);
const GATE_WIDTH = 1024;
const GATE_HEIGHT = 1024;
const GATE_BYTES = 1_048_576;

export interface GateReport {
  kind: 'png' | 'jpeg';
  width: number;
  height: number;
  bytes: number;
}

function readPngBox(data: Buffer): { width: number; height: number } {
  if (data.length < 26) throw new Error('PNG is truncated before its IHDR dimensions');
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}

function readJpegFrame(data: Buffer): { width: number; height: number } {
  let offset = 2;
  while (offset + 9 < data.length) {
    while (data[offset] === 0xff) offset += 1;
    const marker = data[offset++];
    if (marker === undefined) break;
    if ((marker >= 0xd0 && marker <= 0xd9) || marker === 0x01) continue;
    if (offset + 2 > data.length) break;
    const length = data.readUInt16BE(offset);
    if (length < 2 || offset + length > data.length) break;
    const frameHeader = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (frameHeader) {
      return { height: data.readUInt16BE(offset + 3), width: data.readUInt16BE(offset + 5) };
    }
    offset += length;
  }
  throw new Error('JPEG frame dimensions were not found');
}

export function inspectRaster(path: string): GateReport {
  const data = readFileSync(path);
  const bytes = statSync(path).size;
  if (bytes === 0 || data.length === 0) throw new Error('entry image is empty');
  if (data.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return { kind: 'png', ...readPngBox(data), bytes };
  }
  if (data.subarray(0, 2).equals(JPEG_SIGNATURE)) {
    return { kind: 'jpeg', ...readJpegFrame(data), bytes };
  }
  throw new Error('entry image is not a PNG or JPEG');
}

export function assertGateDimensions(path: string): GateReport {
  const report = inspectRaster(path);
  if (report.width !== GATE_WIDTH || report.height !== GATE_HEIGHT) {
    throw new Error(`entry image is ${report.width}x${report.height}; the gate requires 1024x1024`);
  }
  if (report.bytes > GATE_BYTES) {
    throw new Error(`entry image is ${report.bytes} bytes; the gate allows at most ${GATE_BYTES}`);
  }
  return report;
}
