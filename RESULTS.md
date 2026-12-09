# Results — word-length histogram (kit-verified)

Built 9 Dec 2026 (evening); kit fixes applied and verified
overnight 9–10 Dec 2026 (fix session e630ce01). Entry name
`main.ts` confirmed correct against the downloaded kit. Output
format confirmed against the kit examples: one `"<length> <count>"`
line per occurring length, ascending; input with no words writes
a zero-byte answer.

## Kit fixes applied

- File protocol: the engine now checks `MAKEFUN_INPUT_DIR`
  (default `/input`) for a `<id>.in` file; when present it reads
  that file and writes `MAKEFUN_OUTPUT_DIR/<id>.out` (default
  `/output`). With no input file it falls back to stdin/stdout,
  so the local suite runs unchanged.
- Zero-byte case: in file mode the `.out` file is written
  unconditionally, so a no-words input produces the required
  zero-byte file rather than no file at all.

## Correctness

`node test.cjs`: 36/36 passed (30 original + kit examples +
UTF-8/100k-word cases) plus 4/4 file-protocol cases including
zero-byte `.out` creation, byte-identical to a slow reference.
Kit examples under the file protocol are byte-identical: ex1,
ex2, ex3 (0 bytes), p1-large. Cases cover empty input, no
letters, single letters, mixed case, digits/punctuation
separators, no trailing newline, CRLF, words spanning 32-byte
SWAR block boundaries, words over 1024 / 65536 / 1 MiB letters
(overflow Map path), high-byte separators, letter-range boundary
bytes, random full-range fuzz up to 300 KB, letter-heavy fuzz.

Two real bugs were caught and fixed by the suite during the
build: a JS shift-by-32 wrap that looped forever on all-letter
blocks, and trailing separator bits vanishing when the mask
shifted to zero.

## Timing (local VM, Node 24, 64 MiB, median of 5)

- Entry: 466 ms
- Regex `matchAll` baseline: 1,391 ms
- Speedup: 2.99x; outputs byte-identical

At kit scale: worst shapes ≤194 ms incl. startup (cap 2 s),
p1-large 160 ms. The grader times CPU net of a do-nothing
control on faster hardware, so local wall numbers are a floor
for relative comparison, not a prediction.

## Weakest leg

Per-run `Math.clz32` pair in the mask scan: inputs dense with
short words (alternating letter/space) cost roughly 1.7x the
prose time per byte. A 256-entry run table over 8-bit masks
could shave this, at real complexity risk; the current design
already sits in the same technique class as the leading
competitor titles (SWAR masks, one read, one write). Startup is
a fixed ~0.23 s locally (Node + spawn); the harness nets out its
control, and the CJS trampoline keeps the entry's own startup
minimal.
