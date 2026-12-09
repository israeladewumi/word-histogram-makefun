'use strict';
// Correctness suite for the word-length histogram entry.
// Every case runs the real entry (node main.ts) and compares its stdout
// byte-for-byte against a slow, obviously-correct reference.

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ENTRY = path.join(__dirname, 'main.ts');

function reference(buf) {
  const counts = new Map();
  let run = 0;
  const flush = () => { if (run > 0) { counts.set(run, (counts.get(run) || 0) + 1); run = 0; } };
  for (const b of buf) {
    const letter = (b >= 65 && b <= 90) || (b >= 97 && b <= 122);
    if (letter) run++; else flush();
  }
  flush();
  return [...counts.keys()].sort((a, b) => a - b).map((l) => l + ' ' + counts.get(l) + '\n').join('');
}

function runEntry(buf) {
  const r = spawnSync(process.execPath, [ENTRY], { input: buf, maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error('entry exited ' + r.status + ': ' + r.stderr);
  return r.stdout.toString('latin1');
}

// Deterministic PRNG so the suite is reproducible.
let seed = 0x9e3779b9;
function rnd() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; }

const cases = [];
const add = (name, buf) => cases.push([name, Buffer.isBuffer(buf) ? buf : Buffer.from(buf, 'latin1')]);

add('empty input', '');
add('no letters: digits and punctuation', '123 4567 !!! --- 89.0 \t\r\n');
add('no letters: only separators', ' \n\n\t  ,,,;;;');
add('single letter, no trailing newline', 'a');
add('single letters separated', 'a b c D E f');
add('mixed case words', 'Hello WORLD hElLo WoRlD');
add('digits as separators', 'abc123def45g');
add('punctuation as separators', "don't stop,believing;hold-on");
add('no trailing newline, word at EOF', 'one two three');
add('trailing newline', 'one two three\n');
add('crlf separators', 'ab\r\ncd\r\nef');
add('word longer than 1024 (counts growth)', 'x'.repeat(5000) + ' y ' + 'z'.repeat(3000));
add('word longer than 65536', 'q'.repeat(200000));
add('all letters, one word, 1 MiB', 'm'.repeat(1024 * 1024));
add('high bytes are separators', Buffer.from([0x61, 0x80, 0x62, 0xff, 0x63, 0xc3, 0xa9, 0x64]));
add('bytes around letter ranges', Buffer.from([0x40, 0x41, 0x5a, 0x5b, 0x60, 0x61, 0x7a, 0x7b, 0x7f]));
add('exactly 31 bytes (tail path)', 'a'.repeat(30) + '!');
add('exactly 32 bytes (one SWAR block)', 'a'.repeat(31) + '!');
add('exactly 33 bytes', 'a'.repeat(32) + '!');
add('word spanning block boundary', ' '.repeat(30) + 'abcdefghij' + ' '.repeat(30));
add('separator exactly at block edge', 'a'.repeat(32) + ' ' + 'b'.repeat(32));
add('alternating letter separator x1000', 'a '.repeat(1000));
add('long separator run then word', ' '.repeat(10000) + 'end');

// Random fuzz cases at several sizes, full byte range.
for (const size of [17, 100, 1000, 65536, 300000]) {
  const b = Buffer.alloc(size);
  for (let i = 0; i < size; i++) b[i] = Math.floor(rnd() * 256);
  add('random bytes ' + size, b);
}
// Letter-heavy fuzz (long runs, block spanning).
for (const size of [4096, 100000]) {
  const b = Buffer.alloc(size);
  for (let i = 0; i < size; i++) b[i] = rnd() < 0.85 ? 97 + Math.floor(rnd() * 26) : 32;
  add('letter-heavy ' + size, b);
}

let passed = 0;
const failures = [];
for (const [name, buf] of cases) {
  const want = reference(buf);
  const got = runEntry(buf);
  if (got === want) { passed++; } else {
    failures.push(name);
    console.log('FAIL: ' + name);
    console.log('  want: ' + JSON.stringify(want.slice(0, 200)));
    console.log('  got:  ' + JSON.stringify(got.slice(0, 200)));
  }
}
console.log('histogram correctness: ' + passed + '/' + cases.length + ' passed');
if (failures.length) process.exit(1);
