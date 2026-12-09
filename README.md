# Fastest word-length histogram in Node 22

[![make.fun](https://make.fun/badge/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c/israeladewumi/word-histogram-makefun/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c/israeladewumi/word-histogram-makefun/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c)

Entry for the make.fun bounty
[u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c](https://make.fun/bounty/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c).

The program reads text (up to 64 MiB) and writes a histogram of
word lengths, where a word is a maximal run of ASCII letters. For
every length that occurs it writes one line `"<length> <count>"`,
sorted by length ascending. Input with no words writes a zero-byte
answer. Under the make.fun file protocol it reads `/input/<id>.in`
and writes `/output/<id>.out` (directories overridable via
`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`), creating the output
file even when it is zero bytes; with no input file present it
falls back to stdin/stdout.

## How it works

- One `fs.readFileSync(0)` reads the whole input; one `writeSync`
  writes the whole output. No other I/O, no imports beyond `node:fs`.
- The bulk scan processes 32 bytes at a time. Eight SWAR letter masks
  (four bytes each, borrow-safe range checks against `a`..`z` after
  case folding) are gathered into a 32-bit letter mask, and the runs
  of set bits in that mask are measured with `Math.clz32` bit tricks.
  A run touching either edge of a block carries into the next block,
  so words spanning block boundaries count once at full length.
- The final partial block (and any input under 32 bytes) uses a
  256-entry letter table byte loop.
- Word counts live in a `Uint32Array` that doubles on demand, so a
  single word of any length up to the input size counts correctly.
  Index 0 is a junk bucket for separators between words.
- `main.ts` is a one-line CommonJS trampoline into `engine.cjs`, which
  keeps startup lean under the Node 22 harness.

## Run it

```sh
printf 'Hello, world! Hello Node.\n' | node main.ts
# 4 1
# 5 3
```
