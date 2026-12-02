// Cutest Kitten Picture Showdown — entry program.
// Copies the AI-generated kitten picture (kitten.png, 1024x1024) to
// /output/entry.png. Deterministic: same input bytes, same output bytes.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "kitten.png");
const outDir = "/output";
const out = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(src, out);

// Validate the gate before finishing: whole PNG, <=1 MiB, 1024x1024.
const buf = readFileSync(out);
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!buf.subarray(0, 8).equals(PNG_SIG)) {
  throw new Error("entry.png is not a PNG");
}
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}
if (buf.length > 1048576) {
  throw new Error(`entry.png is ${buf.length} bytes, over the 1 MiB cap`);
}
if (!buf.subarray(buf.length - 12).equals(Buffer.concat([Buffer.from([0, 0, 0, 0]), Buffer.from("IEND"), Buffer.from([0xae, 0x42, 0x60, 0x82])]))) {
  throw new Error("entry.png is missing a valid IEND chunk");
}
const size = statSync(out).size;
console.log(`wrote ${out} (${size} bytes, ${width}x${height})`);
