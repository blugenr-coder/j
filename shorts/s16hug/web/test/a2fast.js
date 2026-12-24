// act2 author's preview helper (TEST=a2fast): the sound dry run (buildEvents, every frame at 60 Hz) skips the shot staging, so a
// still / clip pass boots in seconds instead of minutes. Frames that are DRAWN run the real shots unchanged. Not for final renders.
let RENDER = false;
if (!window.__rfA2) { window.__rfA2 = 1; let rf = null;
  Object.defineProperty(window, 'renderFrame', { configurable: true, set(f) { rf = f; }, get() { return rf && (t => { RENDER = true; try { return rf(t); } finally { RENDER = false; } }); } }); }
export default function (E, T_) {
  for (let i = 0; i < T_.SHOTS.length; i++) { const f = T_.SHOTS[i]; if (!f) continue; T_.SHOTS[i] = (...a) => { if (RENDER) return f(...a); }; }
}
