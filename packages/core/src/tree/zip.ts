/**
 * A `BuildTarget` that collects the structure in memory and packs it as a
 * zip, for places that cannot write folders directly (most browsers).
 *
 * Entries are stored uncompressed: a built structure is empty files plus at
 * most a README, so compression would buy nothing.
 */

import type { BuildTarget } from "./build.js";

interface MemoryEntry {
  isDir: boolean;
  data: Uint8Array;
}

export class MemoryTarget implements BuildTarget {
  readonly entries = new Map<string, MemoryEntry>();

  async mkdir(path: string): Promise<void> {
    let current = "";
    for (const part of path.split("/")) {
      current = current ? `${current}/${part}` : part;
      if (!this.entries.has(current)) this.entries.set(current, { isDir: true, data: new Uint8Array() });
    }
  }

  async stat(path: string): Promise<{ isDir: boolean; size: number } | null> {
    const entry = this.entries.get(path);
    return entry ? { isDir: entry.isDir, size: entry.data.length } : null;
  }

  async writeFile(path: string, contents: string): Promise<void> {
    this.entries.set(path, { isDir: false, data: new TextEncoder().encode(contents) });
  }

  toZip(date = new Date()): Uint8Array {
    return createZip(
      [...this.entries].map(([path, entry]) => ({ path: entry.isDir ? `${path}/` : path, data: entry.data })),
      date,
    );
  }
}

let crcTable: Uint32Array | null = null;

function crc32(data: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date: Date): [number, number] {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = (Math.max(0, date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return [time, day];
}

/** A stored (uncompressed) zip archive. Directory paths end with `/`. */
export function createZip(files: { path: string; data: Uint8Array }[], date = new Date()): Uint8Array {
  const encoder = new TextEncoder();
  const [time, day] = dosDateTime(date);
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = encoder.encode(file.path);
    const crc = crc32(file.data);
    const size = file.data.length;
    const isDir = file.path.endsWith("/");

    const local = new Uint8Array(30 + name.length + size);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true); // version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 names
    lv.setUint16(8, 0, true); // stored
    lv.setUint16(10, time, true);
    lv.setUint16(12, day, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, name.length, true);
    local.set(name, 30);
    local.set(file.data, 30 + name.length);

    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 0x031e, true); // made by Unix, spec 3.0
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, day, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, name.length, true);
    // Unix permissions in the high bits, MS-DOS directory flag in the low.
    cv.setUint32(38, (isDir ? 0o40755 : 0o100644) * 0x10000 + (isDir ? 0x10 : 0), true);
    cv.setUint32(42, offset, true);
    central.set(name, 46);

    locals.push(local);
    centrals.push(central);
    offset += local.length;
  }

  const centralSize = centrals.reduce((total, part) => total + part.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const out = new Uint8Array(offset + centralSize + end.length);
  let position = 0;
  for (const part of [...locals, ...centrals, end]) {
    out.set(part, position);
    position += part.length;
  }
  return out;
}
