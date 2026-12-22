# FOG R10: the Fog is real fog now

User note on the sets sheet: "Make the fog look like actual fog." The cartoon cloud wall (lumpy grey puffs, two wings, two big
almond eyes) is gone. The Fog is now a **ground-hugging fog bank drawn in code** (web/story/sets.js, the Fog block). It has
no mesh and no silhouette. Before / after sheet: `/tmp/claude-0/s/949951425115/scratchpad/s10/fog/fog_before_after.jpg`.

## What it is
- A volume of density: thick at the ground and thinning upward (scale height ~9 u, ragged top, gone by y ~45). It has a soft
  leading edge that creeps toward the town along the ground, and low tendrils that roll toward the balustrade. It fades away
  far beyond the board (x -/+330).
- It is drawn as a real integral along each view ray:
  1. **The patched fog step.** `THREE.ShaderChunk.fog_fragment` is patched once in build(), so every material with `fog: true`
     gets it. Geometry inside or behind the bank is fogged by the amount of bank between the lens and the fragment. The grey
     Fog board sinks into it with distance, and so do the stone pawns. Nothing else changes: a ray that never reaches z >
     front - 24 does no work, so the town and the cast are untouched.
  2. **A back-face box** (`FogVolume`, a child of `SET.fog`) runs the same integral against the sky.
- **The drift is animated from the frame time `t` only** (no Math.random / Date): renders are reproducible frame by frame. The
  noise drifts sideways, billows up and creeps toward the town at about 1 u/s. In the 360x640 clips, consecutive frames differ
  by 0.02-0.12 mean luma and the drift is smooth, with no flicker.
- **The light changes per look** (`ST.fogLook` in sets.js: density, height, lit / deep colour, forward glow toward the key, eye
  strength):
  - day: pale silver
  - greyday: darker than the sky
  - sunset: warm pink with a glow toward the sun
  - midnight: a faint moonlit blue-silver glow, still readable
  - indoor looks: the bank is off
- **The eyes.** Two faint warm glows hang 12 u deep in the bank at y 9 (anchors `FogEyeL` / `FogEyeR`). They are camera-facing
  and dimmed by the fog in front of them, and you only notice them on a second look. There are no sockets and no almonds.
- `ch_fog.glb` (src/models/ch_fog.py) now holds only the anchors: the empties `FogFront`, `FogEyeL` (-7, 9, 12) and `FogEyeR`
  (7, 9, 12).
- The FogSquare darkening (`fogFade`) now runs before the fog step, so the bank covers the board instead of leaving dark tiles.

## The API is unchanged
`SET.fog` (the group: moving or hiding it moves or hides the whole bank, eyes included) · `SET.fogAt(z)` (front 78 / 90; the
slide-back still works, and you can animate it) · `SET.fogRoll(k)` (front - 2k) · `SET.fogEyes(k, open)` (glow, default 0.6;
open 1 .. 0.2 squashes the glow) · `SET.pawns` · `MAP.FogEyeL / R` (now (-/+7, 9, 90) at front 78, where the glows are).

## Framing tips (act authors, glitch hunters)
- **The front z is the same, but the bank is lower and softer than the old cloud wall.**
  - From the dais (lens y 2-5), the fog reads as a pale wall from the balustrade up to about 15-25 u, with clear sky above.
  - A lens aimed high at the old eyes (y 24) now sees mostly sky. To show the Fog, keep the horizon in the upper middle of the
    frame.
  - For "the eyes", look at `MAP.FogEyeL / R` (y 9) and pass `fogEyes(1.0-1.4)`. Even then they stay faint by design.
- **Stone pawns.** The home row (z 66) is half veiled, and the bases sit in low tendrils. Pawns beyond z ~72 are lost in the fog
  and pawns in front of z ~62 are clear. A pawn rolled from 75 to 60 visibly comes out of the fog.
- **A lens inside the bank** (z > ~64) works, because the volume is integrated from the lens: it looks out through real fog.
- **Luma** (540x960, fog check views, `web/test/fog10.js`): every frame is >= 65.
  - The darkest is 90 (tower at night). Day fog views are 150-185, and their p99 stays <= 231, with no more clipped pixels than
    before.
  - Day views got about 5-20 brighter because the bank is pale. If a day frame feels milky, frame more town and less bank, or
    use greyday.
- **Cost.** It adds about 0.1 s per frame at 360x640 on views full of fog (6 + 6 samples per ray), and nothing on town-only
  views.
- **Check sheet:** `TEST=fog10 STILLS=<dir> SHOTS=0,...,27 FRAC=0.5 node src/render.js stills 540 960` (views of the Fog in all
  four looks, the roll, the slide-back, pawns coming out, and a lens inside the bank).
