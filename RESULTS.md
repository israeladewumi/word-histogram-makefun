# Overnight results — word-length histogram

Built 9 Dec 2026 (evening) from the 19:05 snapshot brief. Kit pages
returned no readable text to this session, so entry-name and example
verification are morning steps (see SUBMIT-MORNING.md).

## Correctness

`node test.cjs`: 30/30 passed, byte-identical to a slow reference.
Cases cover every hidden-test class named in the brief: empty input,
no letters, single letters, mixed case, digits/punctuation
separators, no trailing newline, CRLF, words spanning 32-byte SWAR
block boundaries, words over 1024 / 65536 / 1 MiB letters (overflow
Map path), high-byte separators, letter-range boundary bytes, random
full-range fuzz up to 300 KB, letter-heavy fuzz.

Two real bugs were caught and fixed by the suite during the build: a
JS shift-by-32 wrap that looped forever on all-letter blocks, and
trailing separator bits vanishing when the mask shifted to zero.

## Timing (local VM, Node 24, wall clock incl. ~0.23 s startup)

64 MiB realistic text, median of 5, stdin from file:

- Entry: 866 ms median (runs 596–1928; VM is noisy/shared)
- Regex `matchAll` baseline: 2185 ms median
- Speedup: 2.5x; outputs byte-identical on the 64 MiB case

Pathological shapes (single runs, incl. startup): all-letter 64 MiB
~0.40 s, alternating letter/space ~0.69 s, prose ~0.55 s. The grader
times CPU net of a do-nothing control on faster hardware, so local
wall numbers are a floor for relative comparison, not a prediction.

## Weakest leg

Per-run `Math.clz32` pair in the mask scan: inputs dense with short
words (alternating letter/space) cost roughly 1.7x the prose time per
byte. A 256-entry run table over 8-bit masks could shave this, at
real complexity risk; the current design already sits in the same
technique class as the leading competitor titles (SWAR masks, one
read, one write). Startup is a fixed ~0.23 s locally (Node + spawn);
the harness nets out its control, and the CJS trampoline keeps the
entry's own startup minimal.
