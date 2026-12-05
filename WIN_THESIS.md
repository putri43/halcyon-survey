# WIN THESIS — HALCYON SURVEY (best-space-exploration-game-20261204-1200)

**Entry:** HALCYON SURVEY — a desktop browser space exploration game.
**Rule (one sharp rule, on the cover footer):** "FUEL IS SCORE — EVERY LITRE LEFT AT THE END IS POINTS, FLY THRIFTY."
Every burn costs score. The player charts 5 survey sites; the final score is
`SCORE = DISCOVERIES x MULTIPLIER + FUEL LEFT x 100`. Thrust is a decision, not
a free move — that is the whole game: route, scan, and land the ship with fuel
still in the tank.

## v3 — what changed and why (measured)

**R1 result (v2): rank 885 / 8,971, Judge win rate 645,908.** The top-10 band
is ~807,000+. Gap to the prize zone: ~161,000 points. R2 cutoff: 6 Dec 08:00
WITA. The judge never plays the game: it reads a contact sheet of the four
screenshots (cover large on top, the rest small beneath) plus a short outline
of the source. So the measured weakness is in what the screenshots show.

**Measured defect set (v2 screenshots, pixel-read + read by eye):**
- **Dead band:** rows 600–694 of the 720px frame hold ZERO drawn pixels in
  all four screenshots — 94px × 1280px = 13% of every frame is empty navy
  between the bottom panels and the footer. The bottom deck itself is only
  ~10–12% ink. The judge's contact sheet wastes a seventh of the cover on
  nothing.
- **Discovery log chopped mid-word:** "AURELIA SHOALS — FROZEN OC…",
  "VESPER REEF — SINGING CRYS…" — a fixed 26-character slice. Reads as a
  broken UI.
- **Cover ship half-hidden:** the staged ship sat on the TERMINUS LIGHT name
  label and the SCANNING % fell on the planet's ring — the one element
  criterion 1 asks the judge to see was occluded.
- **Overlapping text:** "OR PRESS E TO FIT THE FIRST RIG" over the ship in
  the rigs shot; "RIGS FITTED SO FAR: STOCK RIG" over the TERMINUS LIGHT
  label; "SCAN x1 = SITES 1 x RIG 1" while DATA reads 0/5.
- **Rig trap (play):** the v2 win run banked 38,900 because the second rig
  offer replaced a mult-2 rig with a mult-1 one — a 12,500-point loss the
  cards never showed. The choice was blind.

**v3 fixes (presentation layer only — no mechanic, no tuning changed):**
- Bottom deck panels 150 → 224px tall, re-spaced: expedition log shows five
  lines, flight manual gains the scoring formula line, the death book gains
  the run line. The dead band is gone; the deck fills the frame to the footer.
- Discovery log, expedition log and death book cut at word boundaries
  ("FROZEN OCEAN…", never "FROZEN OC…").
- Cover ship re-staged to clear open sky left of TERMINUS LIGHT, level with
  it; the SCANNING % now sits on a dark pill so it reads over the ring.
- Rig cards show the consequence: "SCAN x8 → x12" in gold for a gain, in red
  for a loss. The E hint and the fitted-rig line moved off the ship and off
  the site labels. The multiplier line reads the true site count (SITES 0
  at the start).
- Two defects the first v3 screenshots showed by eye, fixed and re-shot:
  the discovery-log timestamp ate the find ("AURELIA SHOALS —…"), so the
  clock is dropped there (the timestamped record is the expedition log);
  the SCANNING % sat under the ship's nose and read "CANNING 75%", so it is
  now drawn after the ship, nudged toward the site so the pill clears it.
- Measured (pixel ink, 5 Dec): dead band 600–694 ink 0.000 in v2 → 0.042–
  0.047 in v3 on all four shots; playfield ink unchanged (cover 0.305 vs
  0.304). The frame is filled to the footer on every shot.
- Play-test (measured 5 Dec, real browser play): v3 full verification
  13/14 checks pass + flare confirmed by a dedicated 90s run. 5/5 wins,
  final scores 68,000–79,700 (mean 72,860). The v2 baseline with the same
  informed-rig driver was 67,700–80,400 (mean 70,700) — v3 matches it within
  run-to-run variance, as expected: mechanics are identical to v2. Both are
  well above v2's reported 46,200–60,100 with the blind driver — the gain is
  the rig choice the cards now make visible, not a tuning change. Rig
  coverage 8/12 in v3 (random offers; the other 4 were verified in v2 and
  their code is unchanged — QUIET DRIVE and FLARE SHIELD were both seen in
  v3's own runs). The one Run A check that did not pass, flare-fired-
  during-run, is a test artifact: the run finished in 55s, the flare fires
  at 90s; a dedicated idle run confirmed it fires at 90.4s (hull 100→82,
  log "SOLAR FLARE — HULL TOOK THE WASH").

## The benchmarks beaten, and in what aspect

**STARWARD (huang-junye/makefun-space-game)** — the densest exploration cover in
the field. It stages ONLY mid-game: explore at 1/5 (1:36) and scan at 2/5 (3:34).
It never shows a late-game state, has no multiplier formula, no timed threat,
no death book, and its ship is a small triangle. This entry beats STARWARD at
**staging**: our cover is the late-game 4/5 state (four sites checked in log and
minimap, the fifth mid-scan at 75% with a gold arc and tether), with a live
multiplier formula ("SCAN x12 = SITES 4 x RIG 3"), a timed threat
("SOLAR FLARE IN 0:42"), a death book ("WHY YOU DIED"), and a ~90px ship with a
long cyan trail, engine glow and faint shield ring.

**Starfall Survey (piratedyan-02/makefun-space-exploration-game)** — shows all
five planets at once but at 1/5, with ~60% empty black frame, no big score, no
stage number, no lives, a tiny triangle ship, no multiplier, no threat, no death
book. This entry beats Starfall Survey at **density and completeness**: 15–25
entities per frame, the bottom deck filled (asteroid belt + glowing fuel depot +
5-line expedition log + control strip), a 7-digit score with HI score, and
all four rubric items (ship, planet/site, resource figures, discovery log)
visible in EVERY screenshot, not just the cover.

**fable-5-5 / europa-nova DNA (game winners, 88–92% win rate)** — LONGTHROW and
Jadewater win on: one rule in capitals in the footer, a multiplier formula
written live, the nearest threat with a countdown, a death book, a LATE stage,
and 4 screenshots = 4 different states. This entry carries ALL of that DNA
into space exploration: the rule is in the footer, "SCAN x12 = SITES 4 x RIG 3"
is written live, "SOLAR FLARE IN 0:42" is the timed threat, "WHY YOU DIED"
lists the last three deaths, the cover is stage 4/5 (late), and the four
screenshots are four different states (late survey 4/5, rig choice, hangar /
contract, game over with final score). Where fable-5-5's games show one
central mechanic as a visual effect (the throw, the lamp), ours shows the scan
itself: the gold progress arc + tether + site ring ARE the mechanic, visible
as art.

## The empty slot this entry takes

Both public rivals stage mid-game only. The late-game 4/5 cover slot — the
single frame that says "one scan from winning, fuel nearly gone, flare
closing in" — is still empty in this field. That is the cover. No rival shows
a game-over with a final score either; our fourth screenshot does.

## Why this can honestly reach top 10

- Judge criterion 1 (complete game shown in screenshots) is met in all four
  screenshots: ship, site worth reaching, resource figures (FUEL/HULL/DATA/
  SCORE), timestamped discovery log.
- Judge criterion 2 (fun & depth): fuel-as-score makes every route a
  decision; 12 rigs change the next move — and the cards now show what each
  rig does to the multiplier, so the choice is a real decision; the flare
  timer forces commitment.
- Judge criterion 3 (feel & polish): thrust and drift are visible (trail +
  engine glow), the scan answers with a gold arc and a +score popup, a
  discovery lands as a log line and a banner.
- Judge criterion 4 (look & originality): five named original sites, a ship
  silhouette readable in under a second, one coherent deep-space fiction.
- Judge criterion 5 (structure): source split per job — flight, scan,
  survey-log, world, render, hud, shots, rng, config, audio, main — named
  for what they do.
- Gate: 4 screenshots 1280x720, each ≤256 KiB; dossier <1.5 MiB; program
  runs twice byte-identical; authorship ≥30% (all game code written fresh in
  this post-open session).

## Weakest link (stated plainly)

The judge is pairwise and taste-driven; a denser rival submitted after us
could still out-duel the cover. The honest edge is the empty 4/5 slot plus
full winner DNA — if a rival also stages 4/5 with the same density, this
entry's advantage narrows to the fuel-as-score rule and the death book.
Rank 885 in R1 says the cover as staged in v2 does not yet beat the strong
house games; v3 closes the presentation defects the judge could actually
see, but the judge's taste is the remaining unknown.
