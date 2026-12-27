import fs from 'fs';
import path from 'path';

/** public/ にある画像（webp / png / svg）の本当の大きさ。読めない形式なら null */
export function getImageSize(src: string): { width: number; height: number } | null {
  const file = path.join(process.cwd(), 'public', src.split(/[?#]/)[0]);
  if (!fs.existsSync(file)) {
    throw new Error(`記事の画像が見つかりません: ${src}`);
  }
  const b = fs.readFileSync(file);
  if (file.endsWith('.svg')) {
    const box = b.toString('utf8').match(/viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/);
    return box ? { width: Math.round(Number(box[1])), height: Math.round(Number(box[2])) } : null;
  }
  if (file.endsWith('.png')) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (file.endsWith('.webp')) {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8X') return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
    if (kind === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  }
  return null;
}
