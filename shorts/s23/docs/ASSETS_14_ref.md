# #14 "Never Climb the Mountain": ASSETS (design r1)

What every line needs on screen, which #12 / lake / s13 asset provides it, and what is NEW for #14. The world layout, the
coordinates and the staging per line are in `docs/STAGING.md`. #12's own asset notes were moved to `docs/ASSETS_12_ref.md`.

Status words: **REUSE** = the asset exists and is already loaded (sets.js ASSETS / RBX_ASSETS). **CRIB** = copy the approach or code
from another project into s14 (never edit the source). **BLOCKOUT** = built in design r1 (`web/story/m14/*`), shape and rig final in
intent, to be refined by the models / sets parts. **NEW** = not built yet.

Design proof (all 540x960, page errors 0): `/tmp/claude-0/s/949951425115/scratchpad/s14/design/r7/proof_a_dragons.jpg`,
`proof_b_mountain.jpg`, `proof_c_lava.jpg` (stills `shot00-14.jpg` in the same folder; the lenses are `web/test/design14.js`).

---

## 1. The library (what is reused, and from where)

| need | source | status |
|---|---|---|
| R6 cast: Daniel (glasses on every face, blue hoodie), Mia (av2_sophie at 0.76 = #12's little sister + hair fix), Mom (av2_mom), Dad (av2_dad, hat / satchel hidden) | sets.js `cast()` + cast12.js `castSetup` | REUSE |
| R6 poses / clips (idle, walk, run, sneak, climb, crouch, sit, sleep, hold, point, cheer, laugh, eat, whoa, relief...) | `anims/r6.json`, engine `pose()` options, `E.act` / `E.poseSeq` | REUSE |
| contact helpers: `SET.hug`, `SET.ridePiggy`, `SET.aim`, `SET.hand`, `SET.reach`, `SET.prone`, `SET.piggy` | kit12.js / cast12.js | REUSE |
| houses for the living (east) half: lake `house_a..d`, #12 cabins `t12_cabin_a/b/c` | assets (symlinks) | REUSE |
| the family home: `t12_home` (front porch, door, lit windows, lantern strings) | #12 houses.js | REUSE (x1.2, faces north) |
| the bakery front: `t12_shop` (shop window, awning) | #12 townbuildings | REUSE (+ the OVEN BROKEN sign: BLOCKOUT) |
| lanterns / lamp halos (warm practicals at night): `SET.lantern` (bt_lantern_post), `t12_paper_lantern`, `fs_lantern_string`, `t12_trunk_lantern` | village.js lanternKit | REUSE |
| street dressing: `t12_well`, `t12_cart`, `t12_washline`, `t12_market`, `t12_kerb`, `st_bench_park`, `st_flowerbed`, `st_picket_fence`, `st_planter`, `bt2_barrels`, `st_crates`, lake trees / bushes | ASSETS list | REUSE |
| the night street layout (one street, houses both sides, cobbles + kerbs, gardens, lamps, the square) | s13 `web/story/m13/town13.js` | CRIB (the sets part) |
| the bedroom set far from town (two beds, nightstand + lamp, window to the town, rug, toys): `gd_upstairs`, `bed` | s13 `m13/home13.js` (MAP.Bedroom (300, 0, 0), MAP.BedDan / BedMia) | CRIB (add `gd_upstairs`, `bed`, `gd_nightlight`, `gd_alarm_clock` to ASSETS; all are in assets/) |
| the rigid "pure function of rig time" approach for things that break / fall | `web/story/m12/destruct.js` | CRIB for the eruption |
| the r8 looks, PMREM fill, desat, night softening, `SET.flash(k)` | sets.js | REUSE (looks tuned in design r1) |

## 2. New for #14 (design r1 built the blockouts)

| asset | file / handle | status | notes |
|---|---|---|---|
| **THE MOUNTAIN** (volcano height field, ridges, the south gully + the old SW gully, rim notch, boulders, crater bowl) | `m14/world14.js` `SET.mountain`, `SET.mtnY(x, z)` (= the engine ground: `setGround`) | BLOCKOUT | peak rim y 138 at MAP.Mtn (0, 0, -240), base r 175. Refine: more rock detail (vertex colour / a rock texture), a few cliff faces, scrub at the foot |
| **THE CRATER LAVA POOL** (animated, emissive, crust plates + flowing veins, bubbles) | `m14/lava14.js` `lavaMat` (mode 'world'), `lavaBubbles`; `SET.lavaPool`, `SET.lavaBubbles` | BLOCKOUT (look approved in proof c) | pure function of time: `SET.lavaT(t)` (called by reset() every frame) |
| crater glow from town (light, halo sprite that fades near, red sky glow behind the peak, smoke plume lit orange) | `SET.craterLight`, `SET.craterHalo`, `SET.skyGlow`, `SET.plume(t, k)` | BLOCKOUT | the plume `k` can grow for the eruption |
| **RED SKY** (path + summit looks) | `SET.redSky` dome; looks `mpath` / `mcrater` have `redSky: k` | BLOCKOUT | "The sky turned red" (16) = ramp `redSky` from 0 to 0.8 over the line |
| **THE PATH** (switchbacks up the SE face), glowing cracks beside the upper path | `SET.path.at(u)`, `SET.path.curve` | BLOCKOUT | feet: `SET.path.at(u)` (y = slope + 0.12). The cracks get denser / hotter with u |
| **TURN BACK sign** (two posts, painted board, red border) | `SET.turnBack` at MAP.TurnBack (8.6, 0, -60.5) | BLOCKOUT | canvas text DejaVu Sans Bold |
| Mia's **tiny footprints** past the sign | NEW | decals (canvas footprint pair, instanced along `SET.path.at(0..0.08)`) |
| **FLASHLIGHT** (in Daniel's right hand + beam cone + spot) | NEW | a small cylinder parented to Daniel's hand (`SET.hand('dan','ArmR')`), additive cone + a SpotLight; beam must not pass through the cast |
| **THE BURNED HALF** (charred houses west of the street, scorched ground) | world14 town block: `SET.townHouses[].burned` | BLOCKOUT | charred = a clone of the house materials, map removed, charcoal colour, slight tilt / sink. Refine: broken roofs, burnt beams, soot gradients, dead trees |
| **MELTED SWING SET** | `SET.swing` at MAP.Swing (-13, 0, -13.5) | BLOCKOUT | sagging top bar, folded leg, chain drips, seats melted to a puddle |
| **THE BAKERY** + **OVEN BROKEN** sign | `t12_shop` at (14, 0, 16) + `SET.ovenSign` | BLOCKOUT | refine: a bread shop window display (cold, dark), a chimney with no smoke, a baker's sign (a loaf) |
| **HOT BREAD** (a loaf in hands, a basket, steam wisps) | NEW | small rounded loaves (RoundedBox / capsule, golden brown, scored top), steam = 3 sprites on a t loop; "Mine's a little burnt" = a darker loaf with black ends |
| **Dad's apron + flour** (human) | NEW (cast part) | an apron plate on av2_dad's torso (white, tied), flour dots on the face / hands; his face texture with **no eyebrows** (and Daniel's with none at the end) |
| **THE RED DRAGON (Dad)** | `dragons14.js` (models r2; wired into sets.js in review14_2) `makeDragons(E)` -> `SET.dragons.dad` | MODELS r2 | head top ~12.6 u (R6 Dad 2.7: x4.6), wingspan ~17; no eyebrows (bald brow ridges + soot smudges), flour puffs on the chest, ivory claws, curled horns, 4-segment neck |
| **THE BLUE DRAGON (Daniel)** | `SET.dragons.dan` (dragons14.js) | MODELS r2 | head top ~5.3 u (Daniel 2.1: x2.5), bigger wings (x1.45) to carry Mia; glasses rings + bridge, dark eyebrow tufts (`brows: 0` after the lava), hoodie-blue belly + hood collar with drawstrings |
| dragon actions | `d.pose({ t, gulp / gulps, dip, roar, wing, flap, fly, dive, clawR/L, look, brows, glow, smoke, spicy })` | MODELS r2 (+ SET.dragons.holdMia / rideMia / catchOpts / transform / sneeze / flyAlong, dragons14.js header) | every joint set from scratch each call (pure). Handles: `d.palm('R')`, `d.back()`, `d.mouth()` |
| **THE ERUPTION RIG** (pool bubbles up -> the blast -> a lava river rolls down the south gully and the street, stops one step from the door) | `SET.lavaRoute` (the curve), `SET.lavaRiver.set(front)` (uv-mode lava ribbon, front 0..1 = MAP.LavaStop) | PARTLY (the river + its front); NEW: the blast | the eruption part: `SET.erupt(k)` = pure function of rig time (crib destruct.js): bubbles k 0->2, the lava column + rocks (ballistic, hashed), flash + THE ONE SHAKE, river front easing to 1.0 (stops at MAP.LavaStop (0, 0, 27.4)), the front as a rounded glowing lobe, steam where it stops |
| **TRANSFORMATION** (sneeze -> fire puff, hands glow, wings sprout, grows into the blue dragon, flash) | NEW | pure function of k: 0.0-0.15 sneeze (head snap) + fire cone from the nose; 0.15-0.4 hands glow (emissive spheres on the R6 hands); 0.4-0.7 small wings sprout from the back (the dragon wing rig, scale 0.2 -> 0.6); 0.7-0.8 `SET.flash(1)` + a ring of light; 0.8 swap to `SET.dragons.dan` (scale pop 0.85 -> 1.0 eased) |
| **FIRE / SMOKE PUFFS** | dragon `smoke` option (nostril wisps) | PARTLY | fire: an additive cone of 3-4 sprites (yellow core, orange edge) on a t loop; the sneeze smoke (12) = 2 grey puffs |
| **SUNRISE SKY** | engine sky 'dawn' (look `mdawn`) | REUSE | tune `mdawn` for the fly-home (36), porch (37) |
| bedroom set (two beds, Mom's window) | crib s13 home13 | NEW (sets part) | Mom's window = the home's front window from outside (25: Mom asleep inside, a lit lamp off) |
| bread on the hot rocks (40) | NEW | flat glowing rocks near the summit path (lava material, crust 0.75) with loaves on them |
| music / sfx: roar, gulps, eruption, lava hiss, sneeze, fire whoosh, wing flaps | NEW (sound part) | music flat ~10 dB under the voice |

## 3. Per line: what is on screen and where it comes from

| # | line (short) | sets / props | characters | new things |
|---|---|---|---|---|
| 0 | every midnight the mountain roars; nobody may climb | world: the street + the mountain (crater glow, plume), TURN BACK sign | Daniel | roar shake? NO (the one shake is the eruption): the roar = plume pulse + glow flare + sound |
| 1 | a dragon lives on top | the summit from the town (long lens up the slope), the halo | (a dragon silhouette in the plume: Dad dragon `fly`, far, backlit) | silhouette (SET.silhouette or a dark material swap) |
| 2 | fifty years ago a kid climbed it; lava on half the town | the old SW gully + the burned west half (a flashback tint) | a kid (crowd extra, small) on the path | flashback lava: the river ribbon along an OLD route into the west half (second lavaRiver on the SW gully: NEW, same code) |
| 3 | that half is still black; burned houses; melted swing set | burned half, MeltedSwing | Daniel (looking) | (refine the charred houses) |
| 4 | I'm Daniel; dad's a baker, night shift | home exterior / kitchen; the bakery | Daniel, Dad (apron, flour) | Dad's apron + flour |
| 5 | 11:59 he kisses Mia "Night, peanut", leaves | bedroom (crib s13), a clock 11:59 | Dad, Mia (in bed), Daniel (in his bed) | wall clock showing 11:59 (canvas) |
| 6 | one minute later the roar; at sunrise hot bread | the window -> the mountain (glow flare); kitchen at sunrise | Dad with bread, Mia, Daniel | bread loaves + steam |
| 7 | eyebrows burned off; Mia laughs | kitchen (mdawn) | Dad (no eyebrows face), Mia laughing | Dad face without brows |
| 8 | hands hot like a heater; Mia warms her feet | living room / kitchen chair | Dad sitting, Mia's feet on his hands | heat shimmer (sprites) |
| 9 | Dad's never tucked me in | bedroom | Daniel alone in bed | — |
| 10 | the bakery sign: OVEN BROKEN | bakery front by day (mday) | Daniel | OVEN BROKEN sign (BLOCKOUT) |
| 11 | so where does the hot bread come from? | bakery window (dark, cold) | Daniel | — |
| 12 | when I sneeze, a little smoke | bedroom / street | Daniel sneezes | smoke puff from the nose |
| 13 | after Dad left, Mia's bed empty | bedroom | Daniel | — |
| 14 | tiny footprints past TURN BACK | path foot, sign | — | footprints |
| 15 | grabbed a flashlight and climbed | path | Daniel + flashlight | flashlight |
| 16 | the rocks got hotter, the sky turned red | upper path, cracks glowing, red sky ramp | Daniel | redSky ramp |
| 17 | giant hole of lava; huge red dragon gulping it | crater, pool, bubbles | Dad dragon (`dip` + `gulps`), Daniel on the rim | — |
| 18 | Mia on the edge; rock cracks; she slips | MAP.Edge ledge (a breakable rock lip) | Mia | the cracking lip (2-3 rigid chunks, pure function) |
| 19 | the dragon spins and catches her in one claw | crater | Dad dragon (`clawR: reach/up/close`), Mia in the palm (`d.palm('R')`) | — |
| 20 | "Got you, peanut." | crater, close | Dad dragon (head), Mia | — |
| 21 | no eyebrows, flour on its chest: Dad | crater, the chest + brow inserts (NOT hands) | Dad dragon | — |
| 22 | behind him the lava bubbled up; he'd stopped gulping | crater, `lavaBubbles.set(t, 2)` | Dad dragon, Mia | eruption rig k 0..0.3 |
| 23 | the mountain was a volcano and it blew | the mountain from the town (THE SHAKE) | — | eruption blast (column, rocks, flash) |
| 24 | like fifty years ago, the kid made the dragon look away | flashback: the old SW gully + the burned half (tinted) | the kid | (reuse line 2's flashback) |
| 25 | lava rolled down straight at our house, Mom sleeping | the river down the gully / street, the home, Mom in the window | Mom (sleeping, inside) | river front 0 -> 0.8 |
| 26 | Dad gulped and gulped; too much lava | the river in the street, Dad dragon at the front | Dad dragon (`dip`, `gulps` rate 1.4) | — |
| 27 | so scared I sneezed: fire | street / slope above the house | Daniel | fire puff |
| 28 | hands glowed; I grew wings | — | Daniel transforming | transformation k 0.15-0.7 |
| 29 | I was a dragon, small, blue, rings like glasses | — | Daniel dragon (reveal, the glasses rings) | transformation flash + swap |
| 30 | Dad roared "Swallow with me, son!" | street | Dad dragon (`roar`) | — |
| 31 | dove at the lava and swallowed. Gulp x3 | street, the river front | Daniel dragon (`fly` + `dive`, then `dip` + `gulps` n 3) | throat bulges (BLOCKOUT) |
| 32 | spiciest soup in the world | — | Daniel dragon (`spicy`) | — |
| 33 | the lava stopped one step from our front door | the home's door, MAP.LavaStop | — | river front = 1.0, crust over (heat down), steam |
| 34 | the roar we fear is Dad gulping so it never spills | the cooling town from the slope (night) | both dragons | — |
| 35 | every night he was tucking in the whole town | the town wide, lit windows, Dad dragon over it | Dad dragon | — |
| 36 | at sunrise two dragons flew home; Mia on my back | sunrise sky over the town | both dragons `fly` + `flap`, Mia riding (`d.back()`) | — |
| 37 | Mom on the porch laughed "There go your eyebrows"; she always knew | the porch (MAP.Porch) at sunrise | Mom, Daniel (human, no eyebrows), Dad | Daniel face without brows |
| 38 | at six a.m. Dad tucked me in, first time | bedroom (morning light through curtains) | Dad (human), Daniel in bed | clock 6:00 |
| 39 | now I work the night shift too | the mountain at night, two dragon silhouettes on the rim | both dragons | — |
| 40 | we bake the bread on the hot rocks | upper path / rim: hot rocks with loaves | both dragons (or humans) | hot rocks + bread |
| 41 | every morning Mia gets warm bread | kitchen (mdawn) | Mia, Dad | bread |
| 42 | mine's a little burnt | kitchen | Mia biting the burnt loaf, Daniel grinning | burnt loaf |
