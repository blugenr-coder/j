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
