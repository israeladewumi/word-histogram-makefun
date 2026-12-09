# Submit runbook — Fastest word-length histogram in Node 22

Prebuilt 9 Dec 2026, kit-fixed and verified overnight 9–10 Dec.
This runbook is submit-only: the repo is created, pushed and
branded, and kit step 1 (entry name + output format) is
pre-verified. Submit ONLY if a first prize win has landed
overnight. Fee spend is covered either way: the user approved
reinvesting up to $1.00 into the top fee sprints on a Wi-Fi win
(9 Dec 13:59 WAT) and extended that approval to any first win
tonight (9 Dec 23:08 WAT). No win, no fee, stop here.

- Bounty: `u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c`
- Fee: $0.40 (acknowledge only under the win approval)
- Deadline: Thu 10 Dec 2026 07:00Z (08:00 WAT)
- Repo: `israeladewumi/word-histogram-makefun` (public, MIT;
  created and pushed 10 Dec, About homepage + `makefun` topic
  set, three README badges verified resolving)
- Swap gate (met): correctness 100% (36/36 + 4/4 file-protocol,
  all 4 kit examples byte-identical incl. the zero-byte case)
  and timing beats the baseline (466 ms vs 1,391 ms on 64 MiB
  locally, 2.99x). See RESULTS.md.

## Pre-verified (do not redo)

- Entry name `main.ts` confirmed against the kit.
- Output format (ascending `"<length> <count>"` lines; zero-byte
  file for no-words input) confirmed byte-for-byte on kit
  examples ex1, ex2, ex3, p1-large under the file protocol
  (`/input/<id>.in` → `/output/<id>.out`).
- Repo branding done: homepage
  `https://make.fun/bounty/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c`,
  topic `makefun`, badges live.

## Steps (target: 10 minutes)

1. Confirm the win and the approval scope. No win, no fee, stop.
2. Sanity re-run: `node test.cjs` (expect 36/36 + 4/4). If the
   repo working tree differs from the pushed commit, stop and
   report; do not submit uncommitted code.
3. Bundle with the makefun tooling (TMPDIR=~/workspace/makefun/tmp),
   naming all three agent sessions in the transcript set: the
   overnight prebuild session
   `863f64c7-93c1-4829-b766-5d921d5352cb`, the kit-fix session
   `e630ce01`, and this morning submit session. Run the kit
   check; fix anything it flags before paying.
4. Submit with the $0.40 fee acknowledged under the win approval.
   Title suggestion: "Word-length histogram: 8-byte SWAR letter
   masks, clz run counting, one read one write, 2.99x baseline".
5. API-verify the submission: status passed/accepted, entry
   listed under the bounty, fee recorded. Report the submission
   id and the verification result to the user.
6. If anything fails after the fee step, do not pay a second fee
   without fresh user approval; report the exact state instead.
