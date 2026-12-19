# fx: integrating `web/lib/fx.js` into `scene.js`

Particles and surface effects. **Deterministic in t**: every effect is a pure function of `(t - t0)` plus seeded hashes, with no
state carried between frames. I checked this by rendering t = 1.0, 0.3, 1.0, 1.4, 0.1, 1.4 in one page for `wave`, `heal` and
`storm`: the repeated times gave identical image hashes.

**Cost.** There are 6 fixed draw objects, however many effects are live:
- 2 `THREE.Points` pools: soft (normal blend) and additive;
- 1 lit `InstancedMesh` of boxes for chips, splinters, paper and flakes (it casts shadows);
- 1 additive `InstancedMesh` for spark streaks and light rays;
- 2 wave meshes, drawn only while a wave is on.

The crust/stone effect is a shader chunk injected into the materials you patch. It does nothing until its group has a source,
because the noise sits behind a uniform branch and a distance test. In the lab at 270x480 on a shared CPU (load about 5), the heaviest test (the wave: 7 statues, the town crust, 260 motes, the peel)
averaged 260 ms per frame end to end through Playwright. The lightest test (one dust ring) averaged 154 ms, so a full climax adds
about 0.1 s per frame at this size. I did not measure it at 1080x1920.

## API

```js
import { createFX } from './lib/fx.js';
const FX = createFX(THREE, world, { renderer });       // opts: softCap 1500, addCap 2500, chipCap 700, streakCap 500, chipShadows true

FX.begin(t)          // once per frame, before the shot code: empties every pool and switches every crust group off
FX.end(camera)       // once per frame, after the shot code and before renderer.render: uploads the buffers, sets point scale

// All functions take (…, t0, t, o) in the SAME timebase (in scene.js: shot-local seconds, so t0 = wd('word') and t = the shot's t).
// pos arguments may be a Vector3 or () => Vector3 (follow a hand or a chest).
FX.dust(pos, t0, t, o)        // a dirt puff. o: n 18, spread 1, ring 1 (1 flat landing ring, 0 round cloud), rise .7, size .7, life 1.4, color 0xcdbb9c, dir, alpha .85, seed
FX.chips(pos, t0, t, o)       // debris: o.kind 'stone' | 'wood' | 'paper' | 'flake'; n 14, size, speed, up, dir, cone, ground (y), g, bounce,
                              //   life 3 (Infinity = they stay on the ground), fade .4, wind (paper/flakes), to (a colour they turn into and glow), glowK 2.2, seed
FX.sparks(pos, t0, t, o)      // hot streaks. o: n 16, speed 7, up .55, dir, g 9, life .45, len .05, w .018, color, hot, flash 1, seed
FX.glow(pos, t, o)            // a halo. o: size .8, color 0xffe2a0, k 1, pulse (Hz)
FX.flow(from, to, t0, t, o)   // motes flowing from one body to another (healing light). o: n 40, emit 1.2, travel .9, arc .6, swirl .25,
                              //   width .15, size .09, color 0xfff0a0, color2 0xb8ffd8, halo 1. RETURNS 0..1, how much has arrived
FX.embers(box, t, o)          // continuous rising embers in box {min, max}. o: n 60, rise 1.2, life 2.2, size .05, drift .4, color, hot, k
FX.motes(box, t, o)           // slow floating specks (sunbeam dust, magic in the air). o: n 50, size .035, speed .12, color, k .8
FX.wave(origin, t0, t, o)     // the climax: a wall of light expanding at o.speed 14 m/s, with a ground ring, rising motes and rays.
                              //   o: height 9, maxR 120, color 0xffe7a8, k 1, ringK .3, motes 260, rays 40, band 1.6. RETURNS the radius
FX.peel(obj, t0, t, o)        // flakes come off obj's surface (mesh bounding boxes) and turn into light. o: n 40, dur .8, order 'up',
                              //   wind (0,1.2,0), life 1.6, kind 'flake', color, to 0xffe7a8, size, ground
// crust / stone
const G = FX.crustGroup(name, o)   // one shared world-space field. o: stone 0x85888c, edge 0xff9a50, edgeK 1.4, clearEdge 0xffe0a0, clearK 2.2,
                                   //   scale 1.4 (grain per m), jag .5 (m, how fingered the front is), width .1 (m, edge glow), crack .55, keep .6, persist false
G.add(object3D, { clone })         // patch every Standard/Lambert/Phong material under it, in place (clone:true to copy them first)
G.set({ src: [[pos, r], …4], level: y | null, clear: [pos, r] | null, amt 1, jag, width, glow, clearGlow })   // per frame
FX.stone(obj, u, o)                // a character (or any object) turns to stone, u 0..1. o.from 'feet' | 'head' | Vector3 (radial from a touch),
                                   //   o.clear [pos, r] (light removes it), stone, edge, scale 3.5, jag .08, width .05, keep .7, crack .38
// presets
FX.hit(pos, t0, t, o)     // pickaxe on stone: stone chips + sparks + a little dust. o: dir (back toward the swinger), ground, n, sparks, size, seed
FX.land(pos, t0, t, o)    // a landing or a body hitting the ground: a dust ring. o: big 1 (2-3 = a heavy fall or a toppling statue), chips, seed
FX.creak(pos, t0, t, o)   // the Grey reaching a new spot: a short crackle of sparks low on the ground and grey dust
```

The field: stone where `max(r_i - |p - o_i|, level - p.y) + noise > 0`, unless `rc - |p - oc| + noise > 0` (the clear sphere).
Both fronts get a flickering crackle glow: `edge` on the creeping front, `clearEdge` (warm gold) where light pushes the stone back.
Stone keeps a trace of the original texture (`keep`): faces, shirts and print show faintly, as carved.

## Code changes in scene.js

**1. Import** (top of the file, after the three imports):
```diff
 import { Reflector } from 'three/addons/objects/Reflector.js';
+import { createFX } from './lib/fx.js';
```

**2. Create it in `boot()`**, after the sets and the cast are built. It must come after `buildCast()` so that a crust group can also
patch people:
```diff
   buildTown(); buildShopInside(); buildRuizRoom(); buildBedroom(); buildCast(); extraProps(); buildLampFx();
+  FX = createFX(THREE, world, { renderer });
+  GREY = FX.crustGroup('grey', { stone: 0x85888c, edge: 0xff9a50, scale: 0.9, jag: 0.7, width: 0.18 });
+  for (const o of [/* the new sets: ground, wall, houses, the Stone… */]) GREY.add(o);
```
and declare them near `PR`: `let FX, GREY;`. Patch only the sets the Grey can reach, because each patched material gets a
slightly bigger shader. Patching shared materials (from `place()`) is fine: the field is in world space, so every house that uses a
material shows stone exactly where the front has reached.

**3. `stage(t)`**: clear the pools before the shot runs. It goes next to the other per-frame resets, after `allChars.forEach(resetChar)`:
```diff
   allChars.forEach(resetChar);
+  FX.begin(t);
   for (const k of RESET_PR) if (PR[k]) PR[k].visible = false;
```

**4. `renderFrame(t)`**: commit after the poses (`lifePass`/`lookPass`) and before rendering:
```diff
   lifePass(); lookPass();
+  FX.end(camera);
   const macro = camera.position.distanceTo(_c0) < 1.4;
```

**5. Optional: the old `dust()` helper** (`PR.dust` sprites, line ~1365) can become `FX.land(c, t0, t, { big: spread })`. The old
`PR.motes` and `stars` stay as they are.

**6. Sound** (`buildEvents`): the effects are keyed to words, so push the SFX at the same words, for example
`push(W(i, 'struck'), 'pick_hit')` next to an `FX.hit(..., wd('struck'), t)`.

Nothing else is touched. `begin()` switches every crust group off each frame, so a shot that does not call `G.set` / `FX.stone` shows
no stone. The other reset rule of scene.js holds too: a shot only shows what it asks for.

**Notes:**
- `setOpacity()` and `ch.setFace()` keep working on patched materials, because `onBeforeCompile` survives recompiles. `tint()` keeps
  working because materials are patched in place.
- The canvas bloom in `grade()` picks up the glows, sparks and wave on its own, so keep `k` moderate. No effect is a screen flash
  (rule §0.3). The wave fades its wall where it passes close to the lens or under a high camera.
- The stone grain per metre is `scale`: use 0.8-1.4 for the town and 3-4 for bodies. A finer grain aliases at 1080 wide unless it is
  kept moderate. The fine cracks fade out by `fwidth` before they alias.

## Usage in shot terms (SUBS / SHOTS)

```js
// "He struck the Stone — CRACK." Pickaxe hit keyed to the word, chips thrown back toward Daniel
SHOTS[n] = (u, t) => { …
  FX.hit(STONE_TOP, wd('crack'), t, { dir: v3(0, 0.25, 0.5), ground: 0.02 });
  FX.hit(STONE_TOP, wd('again'), t, { dir: v3(0, 0.25, 0.5), ground: 0.02, seed: 2 }); };

// "The Grey crept over the wall." The town front grows linearly across the shot from where it broke in (it keeps growing across cuts:
// drive r from absolute time curT, not u, so the next shot continues it)
const greyR = T => lerp(0, 40, clamp((T - T_BREACH) / 30));
SHOTS[n] = (u, t) => { … GREY.set({ src: [[WALL_GAP, greyR(curT)]] }); FX.creak(frontPointNearCamera, wd('crept'), t); };

// "Mia froze. Her feet went grey, then her knees…" She turns to stone from the feet up on the word, edge crackling
SHOTS[n] = (u, t) => { S('mia', P, ry, { face: 'f_terror' }); FX.stone(CH.mia.g, ease(seg(t, wd('grey'), wd('grey') + 1.3))); };

// "Daniel put his hand on her chest and the light poured out of it." Healing flow; the stone clears from the chest out
SHOTS[n] = (u, t) => { …
  const hand = () => handPos('dan', 'R'), chest = () => CH.mia.P.Torso.localToWorld(v3(0, 0.6, -0.5));
  FX.glow(hand, t, { size: 0.32, k: ease(seg(t, 0, 0.3)) * 0.9, pulse: 3 });
  const got = FX.flow(hand, chest, wd('light'), t, { emit: 1.0, travel: 0.55, n: 46, arc: 0.25, swirl: 0.16 });
  FX.stone(CH.mia.g, 1, { clear: [chest(), 1.6 * ease(got)] });
  FX.peel(CH.mia.g, wd('light') + 0.5, t, { n: 46, dur: 1.0, wind: v3(0.3, 1.0, 0.2) }); };

// Climax: "…and the light swept across the whole town." The wave clears the town and every statue as its front passes them
SHOTS[n] = (u, t) => { const t0 = wd('swept'), R = FX.wave(STONE_POS, t0, t, { speed: 9, height: 8, maxR: 60 });
  GREY.set({ src: [[STONE_POS, 40]], clear: [STONE_POS, R] });
  for (const id of STATUES) { const g = CH[id].g, d = g.position.distanceTo(STONE_POS);
    FX.stone(g, 1, { clear: [STONE_POS, R] }); FX.peel(g, t0 + d / 9 - 0.05, t, { n: 24, dur: 0.35, wind: awayFromStone(g).setY(1.4) }); } };
// The wave is LINEAR (constant speed), like the reference big moves; pair it with a crane-up pull-out (§2.2).

// Landing from the wall, a forge at night, a sunbeam
FX.land(feet, wd('landed'), t, { big: 1.2 });
FX.embers({ min: v3(-0.5, 0.3, -0.5).add(FORGE), max: v3(0.5, 4, 0.5).add(FORGE) }, t, { n: 70 });
FX.motes({ min, max }, t, { n: 50, k: 0.6 });
// The v4 "paper like snow" payoff: sheets that stay on the street
FX.chips(body, wd('blew'), t, { kind: 'paper', n: 50, wind: v3(2.2, 0.2, 0.5), size: 0.3, ground: 0.01, life: Infinity });
```

## Lab and test strips

- Lab: `web/lab/fx/index.html` and `lab.js`. This is a small stand-in for `scene.js` with the same renderer settings (ACES, sRGB,
  PCF soft shadows, day/night lights), the R6 rigs from `assets/rbx`, and a set made of grass, a cobbled square, a wall stretch, 4
  houses and the Stone. `scene_copy.js` is the unmodified copy. It cannot boot in the lab, because it needs `build/timing.json`,
  which is empty in roles/.
- Driver: `/tmp/claude-0/s/949951425115/scratchpad/refv/eng_fx/run.js`
  (`node run.js <test> t0 t1 fps [W H]`). It serves files through Playwright `page.route` and uses no ports. `det.js` is the
  determinism check (`TS=1,0.3,1 node det.js wave 0 0 1`).
- Strips (270x480, 19 frames each, every other frame shown), in `/tmp/claude-0/s/949951425115/scratchpad/refv/eng_fx/`:
  - `land_sheet.jpg`: jump off a crate, dust ring on landing;
  - `pick_sheet.jpg`: two pickaxe hits, with chips, sparks and dust; the chips bounce and lie on the ground;
  - `stone_sheet.jpg`: Mia turns to stone from the feet up, the edge crackling;
  - `crust_sheet.jpg`: the Grey creeps from the foot of the wall over the wall and the square;
  - `heal_sheet.jpg`: a light flow from Daniel's hand to Mia's chest; her stone clears from the chest out and flakes peel off as light;
  - `storm_sheet.jpg`: a statue breaks apart in the wind as a stream of flakes and paper, v4 style;
  - `wave_sheet.jpg`: the climax light wave sweeps the square, the Grey clears behind it, the statues come back and cheer;
  - `embers_sheet.jpg`: night forge embers, a glow and anvil sparks.
- Overview of all strips: `overview.jpg`. Side by side with the references: `cmp_v4storm_vs_peel.jpg` (v4 129.6-137.5 s paper storm)
  and `cmp_v1debris_vs_hit.jpg` (v1 82.0-83.2 s floor-break debris). The reference strips are in `ref/`.
