'use strict';
// Word-length histogram, Node 22, standard library only.
//
// Reads one text input (up to 64 MiB), counts words by length where
// a word is a maximal run of ASCII letters (A-Z, a-z), and writes
// one line per occurring length: "<length> <count>", ascending.
// Input with no words produces a zero-byte answer.
//
// Input/output follow the make.fun file protocol: when an input
// directory (MAKEFUN_INPUT_DIR, default /input) holds a `<id>.in`
// file, that file is the input and the answer goes to
// MAKEFUN_OUTPUT_DIR/<id>.out (default /output), created even when
// it is zero bytes. Otherwise the program reads stdin and writes
// stdout, which keeps local test harnesses working unchanged.

const fs = require('node:fs');
const path = require('node:path');

function acquireInput() {
  const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  let names = null;
  try { names = fs.readdirSync(inDir); } catch { names = null; }
  if (names !== null) {
    const ins = names.filter((x) => x.endsWith('.in')).sort();
    if (ins.length > 0) {
      const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
      return {
        buf: fs.readFileSync(path.join(inDir, ins[0])),
        outPath: path.join(outDir, ins[0].slice(0, -3) + '.out'),
      };
    }
  }
  return { buf: fs.readFileSync(0), outPath: null };
}

const acquired = acquireInput();
const buf = acquired.buf;
const n = buf.length;

// Letter classification table for the byte tail: 1 for A-Z and a-z.
const IS_LETTER = new Uint8Array(256);
for (let c = 65; c <= 90; c++) IS_LETTER[c] = 1;
for (let c = 97; c <= 122; c++) IS_LETTER[c] = 1;

// counts[len] = number of finished words of that length. The table is
// a fixed 2^20 slots (4 MiB): real words never reach it, and a fixed
// table keeps the hot loop free of growth checks. Word lengths beyond
// the table (a single word over a million letters) fall into a Map so
// they still count exactly. Index 0 is a junk bucket for separators
// seen while no word is open; it is ignored when printing.
const CAP = 1 << 20;
const counts = new Uint32Array(CAP);
const overflow = new Map();

let run = 0; // length of the word currently open, 0 when between words
let maxLen = 0; // longest finished word held in the table

function bump(len) {
  if (len < CAP) {
    counts[len]++;
    if (len > maxLen) maxLen = len;
  } else {
    overflow.set(len, (overflow.get(len) || 0) + 1);
  }
}

// --- SWAR letter mask -------------------------------------------------
// For a 32-bit word holding 4 input bytes, produce a 4-bit mask whose
// bit k is 1 exactly when byte k is an ASCII letter.
//
// x = w | 0x20202020 folds A-Z onto a-z (and also sets bit 5 of every
// other byte, which the range checks below absorb). A byte b of x is a
// letter iff 0x61 <= b <= 0x7a. Setting the high bit of every byte
// before subtracting (x | 0x80808080) guarantees no borrow crosses a
// byte boundary, so each byte's comparison stays independent:
//   ge61: ((x|HI) - 0x61616161) has the high bit set iff b >= 0x61,
//         masked by ~x so bytes >= 0x80 never qualify;
//   gt7a: ((x|HI) - 0x7b7b7b7b) has the high bit set iff b > 0x7a.
// letter bytes = ge61 & ~gt7a, high bits gathered into 4 mask bits.
function letterMask4(w) {
  const x = (w | 0x20202020) >>> 0;
  const xh = (x | 0x80808080) >>> 0;
  const ge61 = ((xh - 0x61616161) & ~x) >>> 0;
  const gt7a = (xh - 0x7b7b7b7b) >>> 0;
  const m = (ge61 & ~gt7a & 0x80808080) >>> 0;
  // Gather the four high bits (positions 7, 15, 23, 31) into bits
  // 0..3: after >>> 7 they sit at positions 0, 8, 16, 24, and one
  // multiply by 0x01020408 collects them at positions 24..27 with no
  // overlapping partial products, hence no carries to disturb them.
  const t = (m >>> 7) & 0x01010101;
  return ((t * 0x01020408) >>> 24) & 0xf;
}

// The SWAR path needs a 4-byte-aligned view of the input. readFileSync
// normally returns an unpooled, aligned buffer; copy only if not.
let words = null;
if (n >= 32) {
  const aligned = (buf.byteOffset & 3) === 0 ? buf : Buffer.from(buf);
  words = new Uint32Array(aligned.buffer, aligned.byteOffset, aligned.length >>> 2);
}

let i = 0;
if (words !== null) {
  const blockEnd = (n >>> 5) << 5; // whole 32-byte blocks
  for (; i < blockEnd; i += 32) {
    const w = i >>> 2;
    let m = (letterMask4(words[w]) |
      (letterMask4(words[w + 1]) << 4) |
      (letterMask4(words[w + 2]) << 8) |
      (letterMask4(words[w + 3]) << 12) |
      (letterMask4(words[w + 4]) << 16) |
      (letterMask4(words[w + 5]) << 20) |
      (letterMask4(words[w + 6]) << 24) |
      (letterMask4(words[w + 7]) << 28)) >>> 0;

    // Count the runs of 1 bits in this 32-bit letter mask. A run that
    // starts at bit 0 continues the word left open by the previous
    // block; a run that reaches bit 31 stays open for the next.
    if (m === 0) {
      if (run !== 0) { bump(run); run = 0; }
      continue;
    }
    if ((m & 1) === 0 && run !== 0) { bump(run); run = 0; }
    let left = 32; // bits of this block not yet consumed
    while (m !== 0) {
      // Skip separator bits.
      const zeros = 31 - Math.clz32(m & -m);
      m = (m >>> zeros) >>> 0;
      left -= zeros;
      // Measure the letter run now at bit 0.
      const inv = (~m) >>> 0;
      const ones = inv === 0 ? left : 31 - Math.clz32(inv & -inv);
      run += ones;
      left -= ones;
      // Shift counts wrap modulo 32 in JS, so a run filling the whole
      // block must clear the mask explicitly instead of shifting by 32.
      m = ones >= 32 ? 0 : (m >>> ones) >>> 0;
      // The run is finished only when a separator bit follows it
      // inside this block. When left reaches 0 the run touches the
      // block end and stays open; m === 0 with left > 0 means the
      // remaining bits are all separators, which also finishes it.
      if (left > 0) { bump(run); run = 0; }
    }
  }
}

// Byte tail: fewer than 32 bytes remain (or the whole input is small).
for (; i < n; i++) {
  if (IS_LETTER[buf[i]]) {
    run++;
  } else {
    bump(run);
    run = 0;
  }
}
bump(run); // a word may run right up to EOF with no separator

let out = '';
for (let len = 1; len <= maxLen; len++) {
  const c = counts[len];
  if (c !== 0) out += len + ' ' + c + '\n';
}
if (overflow.size !== 0) {
  const lens = [...overflow.keys()].sort((a, b) => a - b);
  for (const len of lens) out += len + ' ' + overflow.get(len) + '\n';
}
if (acquired.outPath !== null) {
  // File protocol: the .out file must exist even when the answer is
  // zero bytes (input with no words), so the write is unconditional.
  fs.writeFileSync(acquired.outPath, out);
} else if (out.length !== 0) {
  fs.writeSync(1, out);
}
