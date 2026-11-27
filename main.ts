// One Emoji, One Dream Vacation, round 4 (make.fun, program/v1).
//
// The entry is a single emoji in one-line.txt: one palm tree, a whole
// postcard for a tropical trip, no words at all. This program reads it,
// checks it is exactly one emoji — one grapheme, one pictograph, 1 to 8
// characters — and writes it to entry.txt for the sealed scorer. Only
// entry.txt is judged, so a program that merely printed the emoji would
// score Valid 0.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function reject(why: string): never {
  console.error(`not one emoji: ${why}`);
  process.exit(1);
}

const raw = readFileSync(new URL("./one-line.txt", import.meta.url), "utf8");
const emoji = raw.endsWith("\n") ? raw.slice(0, -1) : raw;

if (emoji.length === 0) reject("the file is empty");
if (emoji.length > 8) reject(`the entry is ${emoji.length} characters, over the 8 limit`);
if (/\s/.test(emoji)) reject("the entry holds whitespace");
// One grapheme cluster: a flag or a joined sequence would be several
// code points pretending to be one picture, so it fails here, not at the gate.
const clusters = [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(emoji)];
if (clusters.length !== 1) reject("the entry is not a single grapheme");
if ([...emoji].length !== 1) reject("the entry is not one character");
if (!/\p{Extended_Pictographic}/u.test(emoji)) reject("the entry is not an emoji");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, emoji, "utf8");
// Read it back: what the judge reads must be byte for byte the emoji.
if (readFileSync(entryPath, "utf8") !== emoji) reject("entry.txt differs from the gated emoji");
console.log(emoji);
console.log("one emoji, written to entry.txt");
