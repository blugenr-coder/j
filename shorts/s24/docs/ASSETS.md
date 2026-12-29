# #24 "Get To The Bank": ASSETS (design part)

Story: docs/SCRIPT.md. Staging: docs/STAGING.md. Proof stills: docs/design24/ (contact sheet d24_contact_sheet.jpg).
Harness: `TEST=design24` (web/test/design24.js). Set code: web/story/m24/town24.js. Creature: web/story/m24/ram24.js.
LIB = library asset (assets/*.glb or an existing cast id), reused as is. NEW = made for #24 (three.js code in web/story/m24/; no
new GLB written yet, so nothing under assets/t24_* exists). Units: metres, R6 scale (Daniel 2.24 m, Mia 1.73 m, Dad rig 2.77 m
measured).

## 1. Sets

| Set | Lines | Built from | Status |
|---|---|---|---|
| MAIN STREET (one straight road, gate z 0 to plaza z 140, grade 12 m over z 4..146) | 0-25, 37 | NEW town24.js: cobble road x ±6, walks to ±9.5, 2-storey shop blocks both sides (x ±9.6, depth 12; textured brick/plaster, windows with glow per look, shutters, doors, signs), back rows, far ranges, low hills. LIB props: st_lamp_classic (every 16 m both sides), st_bench_park, st_planter, st_trashcan | built, dressed; proof d24_04, d24_05, d24_06 |
| LIBRARY with window nook (west, z 10-30) | 2, 13-14, 18 | NEW front with 6.0 m window, nook seat + cushion. LIB: in_bookshelf_full x4, in_rug, in_lamp_table, in_plant_pot, gd_pillow, t21_book_red / t21_book_yellow (T24.libBooks) | built; Mia not yet placed in the nook (d24_14) |
| BARBER (west, z 42-54) | 4, 12, 18 | NEW front, mirror. LIB: t21_barber_pole (by the door), t19_armchair (red chair) | built |
| BAKERY (west, z 66-78) | 12, 18 | NEW front. LIB: t14_prop_bread_rack, t22_bread, t14_prop_boule, t14_prop_baguette on a window shelf | built |
| Other shops (HATS, TOYS, GROCER, POST OFFICE, CAFE, TAILOR, BOOKS west; INN, FLOWERS, CLOCKS, SHOES, HARDWARE, CANDY, FABRIC, BOOTS, MARKET, HOTEL, BANK ST east) | all street shots | NEW, sign text from a list (spelled, checked) | built |
| ICE-CREAM TRUCK at the east kerb (4.1, gh, 100), nose downhill | 10-11, 23, 28 | NEW truck24() in town24.js: pink box, mint cab, cream skirt, chrome bumpers, chrome side panel 'TruckChrome' facing the street, serving window, ICE CREAM sign, cone on the roof, 4 wheels with hubcaps. T.crush(k): one horn-shaped dent by vertex deform | built; the crush does NOT read yet at 540 (d24_15): needs a deeper dent + crumpled chrome |
| OVERHEAD line (12) | 12, 29 | the same set from y 175 / y 62 | proof d24_06, d24_19 |
| PLAZA (z 140-171, x ±22, flat y 0) | 0-1, 19-34 | NEW cobbles, lamps, benches, planters, plaza buildings. Banner GET TO THE BANK (in-world title) | built |
| THE BANK (front wall z 176, x ±9) | 0-1, 5-9, 21-37 | NEW: stone block building, 4 steps z 171-176 (rise 0.3, platform y 1.2), 4 columns x ±4.6 / ±8.1 at z 174.6, entablature with BANK lettering, pediment, two barred glowing windows x ±6.35, interior hall (counter, grille, light) | built; proof d24_01, d24_07, d24_10, d24_12 |
| THE DOOR (centre (0, 4.3, 176), r 3.0, 0.6 thick, hinge east edge) | 0-1, 5-8, 21-37 | NEW door24(): steel disc with a Reflector (shader 'BankSteel24': 6 horn-shaped double-lobe dents, brushed steel texture, warp/blur/contrast/paint/shade uniforms, fog), rim, 28 instanced bolts, hinge knuckles, inner spoked wheel 'DoorWheel'. In-world text (banner, shop signs, town sign) is hidden in the mirror's own render only, so it never reads mirrored | built; proof d24_07/08 (reveal), d24_01 (subtle) |
| AWNING (hinge y 8.6 at z 175.7, 7.2 x 7.35) | 0-1, 30-36 | NEW rigid striped panel on a frame; propped 120 deg; latch cleat on the west inner column (-4.6, 3.9, 174.0) with the rope from the panel ring; down = 11 deg out from the wall (room for a child between canvas and door) | built; proof d24_09 |
| ALLEY (east = screen-left looking at the bank, x 9.2-13.2) | 31-32 | NEW cobbled lane, side building, flat cardboard box pile at (11.2, 0, 173.8), T24.boxTop() | built (no proof still yet) |
| MOUNTAIN GATE (z 0, opening x -7..7, h 10.5, towers x ±9.5, wall h 9) | 2, 13, 15-16, 37 | NEW stone wall + towers + wooden double gate (T24.leaves, bar), SET.gate24(k) bursts the leaves open | built; proof d24_13 |
| MOUNTAIN (c (0,0,-300), r 300, peak 360) | 0, 4, 15, 35, 37 | NEW vertex-coloured cone (grass/rock/snow), zig-zag dirt path ribbon, LIB nt_pine_tall, t14_mtn_rocks (single nodes), far ranges | built; proof d24_04 |
| THE LEDGE (26, mtnH, -150) | 35 | LIB t14_mtn_ledge x2.2 + rocks + pine, LedgeTop registered as floor (top y 129.5) | PROBLEM: the GLB has an orange glowing lava crack, and the cliff behind is a flat wall. Needs a NEW t24_ledge (bpy) with plain rock and a view down to the town (d24_11) |
| TOWN SIGN (-13.2, 0, 166.5), facing north | 37 | NEW wooden posts + board, text NOBODY POLISHES / THE BANK DOOR (spelled right, d24_17); SET.townSign24(k) | built |

## 2. Props

| Prop | Lines | Source | Notes |
|---|---|---|---|
| Grocery bags x2 | 0-1, 34 | LIB t18_grocery (scale 1.1) | mid-air in the hook; a banana sticking out still TODO (no banana asset found: NEW small banana in three.js or bpy) |
| Spilled oranges x7, baguette | 0, 34 | LIB t18_orange (x1.8), t14_prop_baguette | rolling on the cobbles in the hook (d24_01) |
| Mrs. Dove's banana | 1, 35 | NEW (TODO) | in her hand on the Ram's back and on the ledge |
| Mr. Platt's rag (grey block), keys ring, white earbuds | 6, 21, 29, 36 | NEW (TODO, cast part) | rag circles on the steel |
| Paint roller + tray, brown paint | 36 | NEW (TODO) | the door's paint state is done: SET.door24({paint:1}) (d24_12) |
| Mia's red book | 13, 17, 20 | LIB t21_book_red (0.24 m, scale up ~1.6) | flies (20), stomped flat by a hoof (scale y 0.1, eased) |
| Mia's pink headphones | 13-14 | cast23 / cast part (TODO check) | |
| Barber cape (rigid) + half haircut | 4 | NEW (TODO, cast part) | |
| Pebbles bouncing | 2, 15 | NEW instanced small rocks (TODO) | |
| Dust puff at the gate | 15-16 | NEW sprite cards (TODO) | |
| The bus | design only | LIB t19_bus (12.25 m) | yardstick in the scale proof (d24_02) |

## 3. Characters

| Who | Cast id | Look notes | Status |
|---|---|---|---|
| Daniel | dan | glasses ALWAYS, dark hair, blue hoodie, jeans | LIB as is |
| Mia | mia | yellow outfit, pigtails, pink headphones, red book | LIB; headphones to check |
| Mom | mom | green cardigan, brown bun | LIB |
| Dad | dad | plaid shirt, beard | LIB |
| Mrs. Dove | gma (cast18 grandma, lavender cardigan) | needs a LILAC COAT and a GREY BUN: recolour/hat part on gma (TODO) | stand-in in the proofs |
| Mr. Platt | pike (av_crowd_04) as stand-in | thin, grey suit, droopy tie, block comb-over, earbuds, rag, keys: NEW dress-up on a thin townsperson (TODO) | stand-in only |
| Half-haircut man | t-series townsperson + NEW cape/haircut part | | TODO |
| Townsfolk | v0-v35, t1-t6, b1-b5 | runners, door haulers | LIB |
| THE RAM | NEW ram24.js | see section 4 | block-out built |

## 4. The Ram (creature contract, ram24.js)

- Size (measured, D24 log): standing h 10.7-11.0 m, length 15.3 m, width 6.4 m; charging h 10.0 m with the forehead at y ~7; bodyY 5.75.
  Daniel 2.24 m reaches the knee; the bus (3.1 m) reaches the belly. "Bigger than a bus": proof d24_02.
- Look: off-white chunky wool blocks on an ellipsoid shell (10 x 20 blocks + chest bib + neck mane), grey tapered legs with knee
  balls and woolly "pants", black cloven hooves the size of boulders (two blocks + dewclaws), long grey face with a Roman-nose arch,
  cheeks, dark nose pad, jaw (opens), yellow eyes with HORIZONTAL pupil bars, lids and heavy brows, small ears, huge curled ridged
  brown horns (tapered tube 140 x 20, 18 ridges, vertex colours, pale tips). Proof d24_03, d24_18.
- Rig nodes: Root > Body > Neck > Head > Jaw / EyeR,L (Pupil, Lid) / EarR,L / HornR,L; Body > LegFR,FL,BR,BL > Knee > Hoof; Tail.
- API: `RAM.pose({p, ry, bodyY, lift, pitch, roll, neck[], head[], jaw, lid / lidAll, look[x,y], ear, legs{FR..}, tail})`;
  helpers HEADLOW, gallop(ph), walk(ph), stand(o), butt(u), bleat(u), sniff(u), yawn(u), lie(u), mix(a,b,k), ramp(t0,t1,t) (>= 0.25 s);
  measures box(), headC(), noseTip(), foreheadC(), hornTips(), hoofP(k); reset() parks it at y -500. ry 0 faces -Z (north, uphill),
  ry PI faces the bank.
- It never looks at people: look[] is aimed at the door (or forward) in every shot; the pupils never track a character.
- Known: the bleat pose (15) points the face straight up (reads as a donkey bray: tune to 45 deg); the horn base still sits close
  to the neck mane at extreme neck bends (check per shot); hoof ground contact must use RAM.hoofP + groundFeet-style correction on
  the 12 m grade (pitch SL is applied in the harness).

## 5. Looks (sets.js, unchanged placeholders from #23; window glow per look via SET.frame24)

| Look | Lines | Measured luma (540x960) |
|---|---|---|
| fdusk (orange-purple dusk) | 0-34, 37 | 111-141 (d24_01..09, 13-19) |
| fnight | 8 (the spring flash), 28 flash | 103 (d24_10) |
| fday | 35-36 | 114 (ledge), 122 (brown door) |

Rules: day >= 80, night >= 60: all pass. The day look is pale; the dusk sky reads orange-purple as wanted.

## 6. TODO by part
- Cast part: Mrs. Dove (lilac coat, grey bun), Mr. Platt dress-up (suit, tie, comb-over, earbuds, rag, keys), half-haircut man,
  Mia's headphones check, banana, Daniel-under-the-awning pose clearance.
- Set part: deeper truck crush + crumpled chrome; NEW ledge (bpy, src/models/t24_ledge.py -> assets/t24_ledge.glb) without lava;
  pebbles, dust; book stomp; bpy GLB versions of the bank door / truck if the act part wants them (currently detailed three.js).
- Creature part: bleat head angle, gallop hoof contact on the grade, carry pose (Mrs. Dove on its back, 1 and 34), skid + sparks (33),
  walk home (33, 37), yawn + lie down at the gate (37).

## 7. WORLD part (world24.js, built; supersedes town24.js for the acts)
- Build: `import { world24 } from './m24/world24.js'; const T24 = world24(E);` once per act (after boot, before cast). town24.js is untouched.
- New bpy GLBs (src/models/t24_world.py): t24_ledge, t24_grocery, t24_bag2, t24_banana, t24_banana_peel, t24_rag, t24_keys,
  t24_earbuds (BudL/BudR), t24_roller (Grip/Roll), t24_tray, t24_boxes (top = floor 'BoxTop24').
- Looks (looks24, mutated in place): fdusk = sky dusk24 (orange west + purple), fnight, fday = sky day24 (ground half = fog colour, fog
  closes at the 900 m far plane: no seam from the ledge). Warm windows follow the look through a proxy in E.windowMats.
- Per-frame defaults: SET.worldReset24() (chained into SET.qaReset22). Props hidden until SET.prop24(name, {p, rx, ry, rz, s, flat,
  parent}); SET.grip24(name); SET.bookFlat24(k); SET.libBooks24(age); SET.truck: T24.truck.set({ crush 0..1, mirror });
  SET.door24({ open, wheel, refl, warp, blur, con, shade, paint, band, dent, glint, gpos, shake, mirror }); SET.boom24(age);
  SET.awning24(k, {bounce}) + SET.awningDrop24(age); SET.gate24(k) / SET.gateBurst24(age); SET.fx24.{sparks, dust, pebbles,
  splinters, ring}; SET.rumble24(t, amp) -> camera offset; SET.chargeLine24(k); SET.townSign24(k); SET.barber24(t).
- Ground for feet: SET.gy (world24 override inside the town: highest world24 floor under (x, z)). T24.nook (cushion top),
  T24.boxTop(), T24.ledgeSeat, SET.MAP.BankWin24.
- Test sheet: TEST=world24 (web/test/world24.js, views 0..30 = lines).

## Review 0 (world + creature + props) changes
- `assets/t24_truck.glb` (NEW, `src/models/t24_truck.py`): a modelled ice-cream van (rounded panels, wheel arches, lathe tyres,
  chrome trim, kerb-side hatch + counter + menu, roof cone sign `Cone24`, chrome panel `Chrome24` on the street side) with a shape
  key `Crush` (V-squash of the serving box + a ridged horn-curl dent on the street side). `world24.js truck24` loads it; API
  unchanged (`T24.truck.set({ crush, mirror })`). Morph normals are rebuilt in JS (exported ones were degenerate).
- `assets/t24_tray.glb`: the paint tin is a bare-metal tin with rims, a wire bail, a printed DULL BROWN label and brown drips.
- `assets/t24_ram.glb`: Mouth / Tongue moved inside the skin (they poked out under the chin as a dark-red blob).
- `world24.js`: shop signboards face the street (they were blank from outside); window glass clearer; dressed roofs (parapet,
  gravel, chimney, hatch, vent); barber pole mounted facing out, core re-centred in its glass; slope round the ledge dressed.
- `creature24.js`: bleat / yawn head pitch eased (the face pointed at the sky).
