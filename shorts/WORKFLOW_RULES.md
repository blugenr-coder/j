# Standing rules from the user (2026-12-22)
## Model / visual reviews: who decides
- DAYTIME (user's local time, 10:00-22:00; the user's clock is UTC+1 (they said 20:09 at 19:09 UTC), so day = 09:00-21:00 UTC): do NOT run
  automated model-revision rounds (cold viewers, judges, extra upgrade rounds). Send the user screenshots of the models /
  sets and WAIT for the user's own revision notes, then apply exactly those.
- NIGHT (22:00-10:00 user time = 21:00-09:00 UTC, confirmed by the user) or when the user says they are away/asleep: do the revision rounds automatically
  (critic/judge/cold viewers + fixes) and send the screenshots when done.
- The user can override either way in the chat at any time ("do it yourself" / "send me first").
## Rendering
- Final renders use src/render_par.js (parallel, proved byte-identical: s12/docs/PARALLEL_RENDER.md), after a quick
  PAR_TEST identity check on the project's new rigs.
## Speed
- Ask for model quality up front, avoid two builds at once on the 4-core machine, reuse the model library between videos.
## Story format rotation (user, 2026-12-27, from #25 on)
- Alternate two formats, one per video:
  A) "WE DO X BECAUSE OF Y": the whole town does a strange everyday thing because of a threat (#21 pushing, #22 We Sleep
     Standing Up). The user wants these REALLY CREATIVE: an unusual, visual, funny habit nobody has done before.
  B) "THE RULE IN A TOWN" with a creature/danger (#23 Never Look Back, #24 Get To The Bank).
- #24 = B, so #25 = A, #26 = B, #27 = A ...
- The twist rotation keeps going inside it: type 1 the feared thing protects, type 2 the safe thing is the trap,
  type 3 the rule was missing a word. #23 = 1, #24 = 2, so #25 = 3, #26 = 1, #27 = 2 ...
- Keep the blind twist tests (concepts + script); split clues across innocent-looking moments.
