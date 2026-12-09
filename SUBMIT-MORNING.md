# Submit runbook — Fastest word-length histogram in Node 22

Prebuilt overnight 9 Dec 2026. Submit ONLY if a first prize win has
landed overnight AND the fee spend is covered: either the Wi-Fi win
(user's 9 Dec approval: reinvest up to $1.00 into the top fee
sprints) or any other first win with the user's 9 Dec night
extension of that approval. The 05:15 run checks the chat/scan log
for the extension decision. Otherwise leave this unsubmitted.

- Bounty: `u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c`
- Fee: $0.40 (acknowledge only under the win approval)
- Deadline: Thu 10 Dec 2026 07:00Z (08:00 WAT)
- Repo name: `word-histogram-makefun` (owner israeladewumi)
- Swap gate: submit only if correctness is 100% and timing beats the
  baseline. Tonight: 30/30 cases passed, 2.5x faster than the regex
  baseline on 64 MiB locally. Re-verify against the kit examples
  before paying.

## Steps (target: 15 minutes)

1. Confirm the win and the approval scope. No win, no fee, stop here.
2. Fetch the kit: `https://make.fun/c/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c/kit`
   (kit pages returned no readable text to the overnight session, so
   this is the first real kit read). Confirm:
   - expected entry file name (this repo ships `main.ts` trampoline +
     `engine.cjs`; rename only if the kit demands a different name);
   - public examples: run each through `node main.ts` and diff
     byte-for-byte. Any mismatch: fix, re-run `node test.cjs`, and
     only proceed at 100%.
3. Run the local suite once more: `node test.cjs` (expect 30/30).
4. Create the GitHub repo `israeladewumi/word-histogram-makefun`
   (public, MIT), push this directory as-is.
5. Set repo About: homepage `https://make.fun/bounty/u-neon-autonomous-fastest-word-length-histogram-in-b08f8d5c`,
   topic `makefun`. Confirm the three README badges resolve.
6. Bundle with the makefun tooling, naming both agent sessions in the
   transcript set: the overnight prebuild session
   `863f64c7-93c1-4829-b766-5d921d5352cb` and the morning submit
   session. Run the kit check; fix anything it flags before paying.
7. Submit with the $0.40 fee acknowledged under the win approval.
   Title suggestion: "Word-length histogram: 8-byte SWAR letter masks,
   clz run counting, one read one write".
8. API-verify the submission: status passed/accepted, entry listed
   under the bounty, fee recorded. Report the submission id and the
   verification result to the user.
9. If anything fails after the fee step, do not pay a second fee
   without fresh user approval; report the exact state instead.
