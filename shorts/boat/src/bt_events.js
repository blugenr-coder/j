// node src/bt_events.js [out=build/events.json]
// Dumps the sound cues without rendering: the same list buildEvents() in web/scene.js builds (the acts' events(E, C), rewritten
// by web/story/sound.js refine(), plus sound.js events()), from build/timing.json. The acts' events() read only E.TIMING.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
(async () => {
  const out = process.argv[2] || path.join(ROOT, 'build/events.json');
  const TIMING = JSON.parse(fs.readFileSync(path.join(ROOT, 'build/timing.json'), 'utf8'));
  const TOTAL = TIMING.total + 1.6;                       // as scene.js boot()
  const acts = await Promise.all(['act1', 'act2', 'act3'].map(a => import(path.join(ROOT, 'web/story', a + '.js'))));
  const SOUND = await import(path.join(ROOT, 'web/story/sound.js'));
  const E = { TIMING };
  let ev = [];
  for (const m of acts) if (m.events) for (const e of m.events(E, {}) || []) if (e) ev.push(e);
  if (SOUND.refine) ev = SOUND.refine(ev, E);
  if (SOUND.events) ev.push(...(SOUND.events(E, {}) || []));
  ev = ev.filter(e => e && e.t >= 0 && e.t < TOTAL).sort((a, b) => a.t - b.t);
  fs.writeFileSync(out, JSON.stringify({ total: TOTAL, events: ev }, null, 1));
  const ids = {}; for (const e of ev) ids[e.id] = (ids[e.id] || 0) + 1;
  console.log(ev.length, 'cues ->', out); console.log(JSON.stringify(ids));
})().catch(e => { console.error(e); process.exit(1); });
