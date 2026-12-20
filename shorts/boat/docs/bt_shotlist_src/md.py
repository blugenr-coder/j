import json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__))
lint = subprocess.run([sys.executable, os.path.join(H, 'build.py')], capture_output=True, text=True).stdout
rows = json.load(open(os.path.join(H, 'rows.json')))
T = json.load(open('/home/user/j/shorts/boat/build/timing.json'))
CLS = {'creep': 'creep', 'npush': 'narrative push', 'dolly': 'BIG dolly', 'pull': 'pull', 'bigpull': 'BIG pull / crane', 'arc': 'arc',
       'follow': 'follow / truck / lead', 'orbit': 'overhead', 'insert': 'insert', 'scale': 'BIG scale (creature)', 'static': 'static'}
o = []
w = o.append
w("# Dad's New Boat (#5): shot list")
w('')
w('Generated from `build/timing.json` (provisional voice, 59 lines, %.2f s) and checked by the lint at the end. Every cut sits **0.06 s before** the onset of the word in the "cut" column (`word#1` = its 2nd occurrence in the line); shot 1 starts at 0.00 and the last shot runs to the end, then whips (4 frames) into shot 1 at the loop seam. When the user records the real voice, re-run the generator: the cuts follow the words. Source and lint: `docs/bt_shotlist_src/` (`shots.py` = the data, `build.py` = times + lint, `md.py` = writes this file; run `python3 -I docs/bt_shotlist_src/md.py`). Cast, faces and caption colours: `docs/bt_cast.md`, `web/lib/bt_cast.js`.' % T['total'])
w('')
w('**Rules this list is written to** (REFERENCE_V2 §11-§14, FIX_PLAN, CAMERA_DIAG §4, ANIM_DIAG):')
w('- **Lens 70° on every shot** unless the camera column says `fov:55` (the 3 key MCUs) or `insert` (the engine uses 55 for inserts). No zoom inside a shot: every push is a dolly. `head` stays at the default 0.40, so heads land at 0.34-0.40 from the top, never in the caption band.')
w('- **Shot size:** "MS" = knees-up, head 8-11 %% of the frame height (`r` 3.8-4.8 for Daniel/adults at 70°); "FULL" = whole body (verbs); MCU only on the 3 key lines. Only the jaws and the DANIEL letters are allowed ECU (`ecu:true`).')
w('- **Camera height** chest to just above the head (e +3..+12°). Low angles (`low:true`) only for the creature shots. The camera never stands inside the crowd, under the dock, inside the boat or within 1.2 u of a character; the water shots keep the lens 0.4-0.6 u above the flat water plane.')
w('- **One idea per shot**, linear, moving on frame 1 and still moving at the cut. Arcs are the only roll (pan ±8, roll ±6, push 0.08), signs alternate in shot order. Shake only on the 3 peril shots (the crash, the bubbles, the snap).')
w('- **Animation:** Roblox speeds (walk 4.6 u/s, run 9 u/s, scaled by size; Daniel ×0.8, Mia ×0.7), walk cycle ≤ 0.95 s, run ≤ 0.55 s; pose-to-pose snaps of 0.07-0.3 s then a dead hold; heads within ±0.45 rad of the torso (a bigger look = a 0.4 s body turn); one acting layer at a time (a talker = flaps + ONE held gesture); props welded to the `Grip`; contacts touch. Every verb in CAPS below is the visible action of the shot.')
w('- **Faces:** a whole-face swap in 1 frame on the named word; every character in frame has a face (listeners too); fear = white eyes. "flaps" = mouth flaps at 4.5 Hz on that character\'s quoted words using the MOUTH pair named. Daniel wears the `dn_` (glasses) faces **until line 26, when his glasses fly off**; from shot 57 on he uses the plain `c_` faces (identity = the blue hoodie).')
w('- **Captions:** one word, hard swap, at 72 %% (79 %% when a face or the letters sit low). Narration white; quoted words in the speaker\'s colour (Daniel `#7CCBFF`, Mia `#FF92C8`, Mom `#FFB27A`, Dad `#FFE066`, mayor `#FF6B5E`, fishermen `#8FE8C8`); the tags ("she said", "he said") go back to white.')
w('')
w('## The story on one watch: every rule and clue is a picture')
w('| idea the viewer must get | the image that carries it | shots |')
w('|---|---|---|')
for a, b, c in [
 ('the rule: every 7 years a kid goes into the sea, so the monster spares the boats', 'the bell; two fishermen\'s arms swinging at the dock edge (no kid shown); a splash ring with the shape under it; a shadow bigger than the boats gliding under them', '2-7'),
 ('this year it is Daniel', 'the crowd steps back and leaves him alone in a ring; big dolly onto his face', '8-9'),
 ('clue 1: Dad\'s old boat broke, "we can\'t buy a new one"', 'the crash on the rocks, Dad in the surf by the two halves, the empty wallet', '15-19'),
 ('the promise', 'Daniel\'s arm round Mia in bed: "Then I\'ll jump in for you"', '26'),
 ('clue 2: favourite pancakes, but Mom will not look at him', 'the LOCKED kitchen two-shot: Mom turns her whole body to the window (planted; the move is repeated at the boat in shot 74)', '29-31'),
 ('clue 3: Dad paints something under a tarp and hides it', 'Dad happy on the ladder; the huge tarp; Dad yanks it down and stands in front of it', '34-37'),
 ('clue 4: the mayor never reaches into the bowl', 'the bowl heaped with names; the PLANTED insert of his hand beside the rim (repeated in shot 71)', '40-43'),
 ('clue 5: Mom\'s "I\'m sorry"', 'key MCU, eyes down, Dad beside her looking at the boat', '51'),
 ('the twist', 'the tarp rips off: DANIEL in fresh white paint (big dolly); the mayor hands Dad the boat key; Dad pats the hull; the bowl pushed over', '60-76'),
 ('the threat', 'a shape under the boats (shot 5) -> under Daniel -> wider than the dock -> the jaws rise and snap on empty water', '5-6, 77-81, 92-94'),
 ('the payoff', 'Mia on the boat, the rope, the knife cutting the mooring; Dad yelling for the BOAT; past the old wreck on the rocks; "And Mia is eight" MCU; Dad at the empty slip; Mia\'s empty bed', '84-117')]:
    w(f'| {a} | {b} | {c} |')
w('')
w('## Sets, looks, runtime')
loc = {}
for r in rows: k = r['set'].split('-')[0]; loc[k] = loc.get(k, 0) + r['d']
SETS = {
 'DOCK': ('The Picking-Day dock: long WoodPlanks pier, the mayor\'s crate, bunting on banner poles, lifebuoy posts, the crowd (60), the black water off the end. Backed by the harbor houses and the cliff so no void shows at 70°.', 'day (overcast but bright, p50 105-130); suspense mix from shot 77 (the shape); dusk for shot 115'),
 'BOAT': ('Dad\'s new boat moored at the dock end: white hull with DANIEL in big white letters on the side (text 1), a mast + furled sail (Cloth sail that fills), rail, deck, tackle box, bow cleat + mooring rope, the tarp (flat mid-blue `#3a5f96`, never Daniel\'s saturated blue), ladder, paint can.', 'day; suspense from shot 92'),
 'HOME': ('Kitchen (table, 3 chairs, stove + pan, window on the harbor, coat hook) and Daniel\'s bedroom (bed with blanket, window on the harbor, door). Small and closed.', 'night (navy + warm lamp) for the bedroom and line 7; interiorDay for the morning kitchen'),
 'WATER': ('Flat water plane (`#0A1522`-`#2E4A5C`, white foam box strips, no waves), the dock pilings and hull side as backdrop; an underwater variant (dark gradient, light shafts as `Beam*`); the creature = dark smooth shape + two white eyes + cream teeth (jaws).', 'day -> suspense'),
 'HARBOR': ('The working harbor: quay with crates and nets, the bell post, fishing boats, the slip where Dad builds the boat, the black rocks with the old boat in two halves.', 'morning / day; cold (storm) for shots 15-17; night for shot 11; dusk for shot 115'),
 'SEA': ('Open sea at sunset past the black rocks: the boat sailing, flat cut-out cliff town behind, 2-stop sunset sky.', 'dusk -> hope'),
 'TOWN': ('The aerial establishing set: grey cliff town of toy houses (2 wall / 3 ridge), harbor, boats (can be the HARBOR set seen from high).', 'day'),
}
w('| set | what | look | runtime |')
w('|---|---|---|---|')
for k, v in sorted(loc.items(), key=lambda x: -x[1]):
    w(f'| {k} | {SETS[k][0]} | {SETS[k][1]} | {v:.1f} s ({v / T["total"]:.0%}) |')
w('')
w('**Props the sets agent must build (kit_v3, `bt_` prefix, every GLB through `node src/model_qa.js --gate --look` = PASS + the sheet looked at):** `bt_boat_new` (white hull, DANIEL letters as a +2 mm proud decal, mast, sail as `Cloth*`, rail, tackle box, cleat), `bt_boat_old` (brown patched wooden boat, plus a split variant in two halves), `bt_tarp` (thin box cloth, flat mid-blue), `bt_ladder`, `bt_paint_can` (white drip), `bt_brush` (Grip), `bt_bowl` (wide opaque silver-plastic bowl heaped with white paper slips, Grip on the rim), `bt_key` (big brass key, flat `#FFC93C`, Grip), `bt_fishing_knife` (chunky box blade, wooden handle, Grip), `bt_rope_coil` + `bt_rope` (24-sided tube), `bt_crate` (mayor\'s crate; `kv3_crate` passes the gate and may do), `bt_bell_post` (or `fs_bell_post` if it passes), `bt_wallet` (Grip), `bt_pancakes` (stack on a plate), `bt_pan` (Grip), `bt_glasses` (round black wire frames for the 1-shot fly-off), `bt_jaws` + `bt_shape` (the creature, dark smooth parts, cream teeth, white eye discs), `bt_rocks`, `bt_dock`, `bt_bunting` (`Bunting*` cards). Reuse only after a PASS: `fs_rowboat`, `fs_banner_pole`, `fs_lifebuoy_post`, `fs_lantern_string`, `kv3_crate`, `kv3_lamp_post`.')
w('')
w('**Sound arc** (v3\'s, REFERENCE_V2 §7): a light sea-shanty-ish bed (accordion/plucks) under the voice at -7 dB through the set-up; a low drone layer enters with the shape (shot 5) and comes back at shot 77; the bed **drops out** on "it said" (shot 65) and stays out through the 0.7 s pause, returning with one low boom on the letters (shot 66); it thins at "I\'m sorry"; a heavy low layer from "something huge" to the snap; a swell under the escape; near silence from "Now it\'s just me and Mia" to the end, a whoosh on the loop whip. No stingers. Every SFX below names its on-screen source.')
w('')
w('## Shots')
w('Columns: **#**, **cut** (word @ onset), **time** (start-end, length), **framing**, **camera** (class, then the ENGINE_V2 `SUB` spec: `L` look-at, `a` azimuth, `e` elevation, `r` distance, `push` = subject growth), **WHO DOES WHAT** (CAPS = the visible verb), **faces** (snap on the named word), **set**, **sound source**. Flags after the number: `still` = no visible body motion, `F` = a face beat shown 3/4-front MS or closer, `D` = Daniel in frame, `T` = text insert, `K` = key MCU at fov 55, `S` = shake.')
cur = None
for r in rows:
    if r['ln'] != cur:
        cur = r['ln']; L = T['timing'][cur - 1]
        w(''); w(f"### Line {cur} - {L['start']:.2f}-{L['end']:.2f} s - {T['lines'][cur - 1]}"); w('')
        w('| # | cut | time | framing | camera | WHO DOES WHAT | faces | set | sound |'); w('|---|---|---|---|---|---|---|---|---|')
    fl = ' '.join(([] if 'M' in r['fl'] else ['still']) + [x if x != 'H' else 'D' for x in r['fl'] if x in 'FHTKS'])
    on = '0.00' if r['i'] == 1 else f"{r['t0'] + 0.06:.2f}"
    cam = r['cam'].replace('|', '/')
    w(f"| {r['i']} {fl} | {r['cw']} @{on} | {r['t0']:.2f}-{r['t1']:.2f} ({r['d']:.2f}) | {r['fr']} | **{CLS[r['cls']]}** `{cam}` | {r['act']} | {r['faces']} | {r['set']} | {r['snd']} |")
w('')
w('## Lint (vs REFERENCE_V2 / CAMERA_DIAG §4 targets)')
w('```'); w(lint.strip()); w('```')
w('')
from collections import Counter
c = Counter(r['cls'] for r in rows); N = len(rows)
w('Camera class mix: ' + ', '.join(f'{CLS[k]} {v} ({v / N:.0%})' for k, v in c.most_common()) + '.')
w('')
w('What the lint above cannot check (the act builders must): `node src/lint_cam.js` on every act (head size 8-11 %%, head y, occluders, through-geometry, the void at 70°, characters within 1.2 u of the lens) and `node src/lint_anim.js` (cadence, head-torso yaw, overshoot, sliding, weld distance, interpenetration), then 15 fps strips at 540x960 of the action moments (the throw 52-56, the fall 57, the climb 90-91, the snap 94, the tumble 95, Mia\'s run 86, Dad\'s run 103) next to `docs/fix_b`/`anim_diag/ref`.')
w('')
w('Notes for the builders')
w('- **Water shots:** the lens sits 0.4-0.6 u above the water plane; Daniel is posed with his root 1.0 u under the surface (only chest and head out). The lint\'s through-geometry check will flag the plane if the camera dips: keep `e` ≥ 3.')
w('- **The throw (shots 52-56):** fish1 at Daniel\'s shoulders, fish2 at his knees, Daniel lying (horizontal pose) with both men\'s hands welded to his arm / leg boxes; the swing is a 0.5 s pendulum of the whole group root (no IK). Release = `IX push` style 0.27 s linear flight, then `MV.fall`.')
w('- **Glasses:** shot 57 swaps Daniel\'s face from `dn_scream` to `c_scream` on "flew" and spawns `bt_glasses` at his head, flying off on a 0.6 s arc. Every Daniel face after that is the plain set.')
w('- **Crowd:** `BT_CROWDS.dock` (60, seed 5). One group state at a time: walk (shot 39), stand, look (shots 46, 84), part (shot 8), cheer as polite applause (shot 67), freeze -> part (shot 80), walk to the edge (shot 101). Faces all `c_shock` from shot 77 on.')
w('- **Mia\'s outfits:** `mia_pj` (dotted coral pyjamas) for shots 21-26 only; `mia` (coral jacket) everywhere else. Both use the auburn bob (eyes clear).')
open('/home/user/j/shorts/boat/docs/bt_shotlist.md', 'w').write(('\n'.join(o) + '\n').replace('%%', '%'))
print('written', len(rows), 'shots')
