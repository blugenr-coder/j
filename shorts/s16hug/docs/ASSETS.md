# #16 "Hug Before Midnight": ASSETS (design r1)

What every line needs on screen, which library asset provides it, and what is NEW for #16. The layout, the anchors and the
staging per line are in `docs/STAGING.md`. #14's asset notes moved to `docs/ASSETS_14_ref.md`, #12's are `docs/ASSETS_12_ref.md`.

Status words: **REUSE** = the asset exists and is loaded (sets.js ASSETS / RBX_ASSETS). **CRIB** = copy the approach or code from
another project into s16hug (never edit the source). **BUILT r1** = made in this design part (bpy GLB or m16 module), final in
intent, to be refined by the models / sets / fx parts. **NEW** = not built yet (owner part named).

Rule from the #14 audit (s14/docs/audit14/AUDIT_14.md): every new thing is a real modelled asset (bpy `src/models/t16_*.py` ->
`assets/t16_*.glb`, or careful detailed three.js), never bare primitives; no empty exteriors; no flat untextured ground.

Design proof stills (540x960, page errors 0): `/tmp/claude-0/s/949951425115/scratchpad/s16hug/design/` (see STAGING.md "Design proof").
Lenses: `web/test/design16.js` (`TEST=design16 ... SHOTS=0..12`).

---

## 1. The library (reused)

| need | source | status |
|---|---|---|
| R6 cast: Daniel `av2_daniel` (glasses on EVERY face, blue hoodie), Mia `av2_sophie` x0.76, Mom `av2_mom`, Dad `av2_dad` (hat / satchel hidden) | sets.js `cast()` + cast14.js | REUSE (cast part: Dad's #14 apron + burnt brows OFF; Mia's pink coat) |
| R6 poses / clips (idle, walk, run, point, reach, scared, cheer, clap...) `E.act`, `E.poseSeq` | engine + `anims/r6.json` | REUSE |
| hug / contact helpers: `SET.hug` (big hugs small, clash-searched), `SET.reach`, `SET.aim`, `SET.hand`, `SET.clash`, `SET.selfClash`, `SET.sneeze`, `SET.nose` | cast12.js / cast14.js / kit12.js | REUSE (the chain hug = NEW, see C7) |
| crowd avatars: VILLAGERS v0..v27 (adults) v28..v35 (kids), TOWN t1..t6 | m14/town14v.js, cast14.js | REUSE (driven by the NEW crowd16) |
| houses with lit windows (`house_a..d`, `t12_home`, `t12_shop`, `t12_cabin_a/b/c`) | lake + #12 | REUSE (snow via snowCap) |
| lamps / practicals: `st_lamp_classic` (engine halo + pool), `SET.lantern` (bt_lantern_post), #12 paper-lantern strings `SET.kit.lanternString` | lake / #12 | REUSE |
| stalls + street props: `fs_stall`, `t12_market`, `t14_town_breadstall`, `st_bench_park`, `st_trashcan`, `fs_picnic_table`, `nt_pine_tall` | lake / #12 / #14 | REUSE |
| the painted night sky (no sphere clouds, moon disc facing the lens, far hills, dithered) | `m14/sky14.js` | REUSE (called by square16) |
| faces: `r_sneeze` (lady), `c_shock`, `c_terror`, `c_cry`, `c_tears`, `c_scream`, `happy`, `grin`, `dg_*` (Daniel's glasses versions) | faces/ | REUSE |
| rigs as pure functions of rig time (crack / shard approach) | `m12/destruct.js` | CRIB (Leo's crack-out, C6) |
| camera grammar, captions, cut thumps | engine r8, `docs/shotlist_12_ref.md`, `docs/shotlist_14_ref.md` | REUSE |

Not used (and why): `cw_clock_tower` (s7): small 2.6 u faces, louvred belfry with no visible bell, no snow: T1 is its #16 fork.
`cw_fountain` (it would block the run path). #13's `tower13.js` is a timber bell tower (wrong building).

## 2. BUILT in design r1

| id | thing | file | notes |
|---|---|---|---|
| T1 | **THE CLOCK TOWER** 27.5 high: stepped stone plinth, brick shaft + quoins, glowing lancet windows, door with wreath + bow, clock stage with FOUR BIG backlit faces (r 1.9, bold Roman numerals, emissive dial), gilt bezels, evergreen garlands + red bows, OPEN BELFRY (round arches, balustrades) with a bronze BELL on a timber yoke + a lamp, copper spire, dormers, finial, vane, modelled SNOW on every ledge | `src/models/t16_clock_tower.py` -> `assets/t16_clock_tower.glb` (34.6k tris) | nodes: `HourHand_S/N/E/W`, `MinuteHand_*` (pivot at the face centre, 12 at rotation 0), `BellPivot` (swing about X), `FaceS`, `BellAt`. `SET.clock(h, m)`, `SET.clockAt(T0, T1, t)` (11:58 -> 12:00), `SET.bell(t, t0)` |
| P1 | Mia's **PINK MITTEN** (rib-knit texture, ribbed cuff, pom-pom) | `src/models/t16_props.py` -> `t16_mitten.glb` | on Mia: `SET.statueHold('mia', m, arm, { at: [0, 0.72, 0], sv: [6.2, 2.7, 10.8] })` fits it over the arm block end. In Leo's fist: crumpled small, cuff end out (`sv [3.4, 1.75, 5.2]`) = the ambiguous pink blob |
| P2 | phone (lit screen) | `t16_phone.glb` | iced with `SET.iceProp` for the phone statue |
| P3 | toilet paper roll + a trailing ribbon of sheets | `t16_tp_roll.glb` | Mr. Fenn's hand (raised) |
| G1 | **ground**: cobble photo texture (stones ~0.4 u) + a SNOW layer by world noise: thin trodden slush in the middle, slush lanes along the walking lines, drifts at the plaza edge / kerbs / outside, frayed edges, snow in the cobble joints | `web/story/m16/snow16.js` `snowGround` | one 170 x 170 subdivided plane; kerb ring of stone blocks with street gaps |
| G2 | **snow on everything**: an onBeforeCompile layer, up-facing surfaces of every world material get a noisy snow cover (roofs, ledges, branches, benches, stall canopies, lamp tops) | `snow16.js` `snowCap` / `snowCapWorld` | skips glow / glass / window / bulb / ice materials; statues get it too (`SET.ice(..., { snow })`) |
| G3 | falling snow (2400 flakes in a box that follows the lens, pure function of t) | `snow16.js` `snowFall` | `SET.snowK` (0..1, reset 1) |
| S1 | **the square** layout + dressing: 16 houses round the plaza + 18 in a second ring, 10 lamp posts, 6 benches, 5 stalls with warm lights, trash cans, picnic tables, 12 pines + 64 in a belt + 90 on the hills, snowy hills r 74-260, the big **New Year tree** (pine x1.55, a 140-bulb spiral, a star), the **festoon canopy** (10 bulb strings from the clock stage to the house eaves), lamp-to-lamp bulb strings, 2 paper-lantern strings | `web/story/m16/square16.js` | anchors in `SET.MAP` (STAGING.md §1) |
| C1 | **the crowd** (42 extras): slots nearest the lens inside its view (dense in every lens), pairs turned side-on so both faces read; modes `hug` / `pair` (pairing up, staggered on o.k) / `look` (at the fireworks, heads up, some pointing) / `scatter` (last year, running from the firework); keep-out circles + the run path | `web/story/m16/crowd16.js` `SET.crowd16(t, o)` | adult + kid = `SET.hug`; adult + adult = `SET.ADULT_HUG` preset |
| C5 | **FROST CLIMBING** a live R6 as a param 0..1 (feet -> head): crystalline white-blue frost below a ragged front, a bright crusty rim at the front, sparkles, the clothes' shapes kept under it, the whole body + face going pale blue (`o.pale`) | `web/story/m16/ice16.js` `SET.frost(id, k, o)` | per character uniforms; reset every frame |
| C6 | **ICE STATUE** material: MeshPhysical transmission (translucent, refracts), ior 1.31, blue attenuation, clearcoat, fresnel rim, trapped-air clouds, cracks, sparkles, the original face / clothes as a faint engraving (a statue still reads as WHO it was), snow on its top surfaces | `ice16.js` `SET.ice(id, 1, { snow })`, `SET.iceProp(obj)` | hard swap at k 0.5 (the lock-in is covered by frost 1 + a flash) |
| F1 | **FIREWORKS**: peony / willow / ring / crackle bursts, rocket trails, streak sparks (7 samples each), white-hot start -> colour -> fade, halos; they LIGHT the square (2 PointLights at the brightest bursts + the sky fill nudged to the colour, on the burst's flash envelope) | `web/story/m16/fx16.js` `SET.fireworks(t, list, o)`, `SET.fwList(seed, t0, t1, o)` | pure function of t |

## 2b. BUILT by the WORLD part (r1) - web/story/m16/world16.js + src/models/t16_world.py

| id | thing | file | notes / API |
|---|---|---|---|
| T2 | the **restroom kiosk** (brick on a stone plinth, shingled gable with modelled snow + icicles, "RESTROOM" board, WC roundel, green plank door with a crescent-moon cut-out on hinge node `RestroomDoor`, a lit interior with a toilet + paper holder, lamp over the door, frosted lit side windows) | `t16_restroom.glb` (7.6k tris) | placed so its threshold (`DoorAt`) is on MAP.RestroomDoor, door facing the square (SE). `SET.restroomDoor(k)` 0 shut .. 1 open (default 0.55 ajar, set every frame by reset). `MAP.RestroomFace` = outward normal |
| T3 | **HAPPY NEW YEAR banner** over the south street (2 garlanded posts with lanterns, double-sided red cloth banner, bunting) | `t16_banner.glb` | at (0, 0, 23.3), posts x +-4.6; reads from the square and the street |
| W1 | 4 fire **braziers** (iron basket, logs, coals, flames node `Flames`) + a warm PointLight + an additive glow each, flicker = pure function of t, off by day | `t16_brazier.glb` | at (-11.2, 13.6), (12.6, 12.4), (-13.6, -8.6), (10.8, -16.2) |
| W2 | 3 **snowmen**, 3 **sleds**, 3 **gift piles** under the NY tree, barrels + crates by the stalls, 2 lantern posts at the tower door | `t16_snowman.glb`, `t16_sled.glb`, `t16_gifts.glb` (+ lake `bt2_barrels`, `st_crates`, `SET.lantern`) | `SET.WORLD_KEEP` lists every prop / stall / bench / lamp footprint; `SET.crowd16` is wrapped to always add them to o.clear |
| F2 | **SMOKE** bank + the **skidding firework** | `t16_fwshell.glb` + world16 | `SET.skid(t, { T0 (hits the cobbles; 0.8 s fall before), T1 (ground burst), from, to })`: shell tumbling along the cobbles, fizzing sparks, smoke trail, ground burst (ring of crackling sparks, flash, warm light scaled by the lens distance). `SET.smoke(t, { at, T0, Tclear, clearDur, r, h, n, k, drift, lit, litCol, litK, near, haze })`: top-lit cauliflower puffs (billboards, ground + near-lens fade), billowing out from T0, drifting off + fading from Tclear; `haze` adds a 2D wash for a lens inside the bank |
| F5 | **breath fog** | world16 | `SET.breath(id, t, { period 2.3, at: [abs times], k, fwd, up })` from the mouth (Head node = neck: mouth = +0.42 up, 0.7 forward in R6 scale) |
| F6 | **BIG chime numbers: REMOVED (user notes: no on-screen UI but the one-word captions; `SET.chimes` is a no-op)** | world16 (2D overlay) | `SET.chimes(t, [[T, n], ...], { x, y 0.2, size 0.17, hold 1.5, big [1, 12] })`: Fredoka bold, gold-to-white gradient, dark outline + hard shadow, pop 1.7x -> 1x with overshoot, BONG ones bigger + shake, fade on an offscreen layer. `SET.overlay(fn)` for any other 2D layer |
| F7 | **last-year / Mia / day** variants | world16 | automatic on the look name: `hflash` -> cool soft-light wash + soft vignette; `hmia` (when the looks part adds it) -> cool + a pale dreamy edge + a warm glow on one side; `hday` -> string lights / stall / kiosk / brazier lights off, snowK <= 0.35. `SET.flashTint('last' | 'mia' | null, k)` forces it on any look |
| F1+ | fireworks queue + show | world16 | `SET.fw(list, t)` queues bursts drawn once in after() at the caller's clock; `SET.fwShow(t, { seed, T0, T1, every, r, area })` a deterministic show over MAP.FwSky |
| T1+ | clock / bell helpers | world16 | `SET.clockStory(t, T0, T1)` (11:58 -> 12:00), `SET.bellAt(t, [chime times])` |

Proof (540x960 stills, page errors 0, mean luma 90-159 per frame): `/tmp/claude-0/s/949951425115/scratchpad/s16hug/world/r4/`
(contact.jpg; lenses `web/test/world16.js`, `TEST=world16 ... SHOTS=0..14`); 360x640 clips `.../world/clip_r1.mp4` (lines 6-12 lenses:
skid, burst, smoke, clearing, inside the smoke, chimes 5-8 + breath, BONG 12), `.../world/clip_r2.mp4` (skid + burst, after the
light fix).

## 3. NEW (not built yet) - owner part

| id | thing | lines | owner / approach |
|---|---|---|---|
| T2 | the **restroom kiosk** (public WC, brick + timber, a door that bursts open, a WC / RESTROOM sign, a lamp) at MAP.RestroomDoor | 3, 33 | models: `t16_restroom.py` (door pivot node `RestroomDoor`) |
| T3 | a **HAPPY NEW YEAR** banner across the south street + a small stage / bandstand by the tower (optional) | 0, 32 | models |
| C2 | **Mia's PINK COAT** (pink puffer over av2_sophie's top, hood trim) + the mittens on her in EVERY Mia shot (P1); line 7 / 15-16 / 18 / 19: she has ONE mitten (the right one gone, her bare right hand visible in 19) | 5, 7, 9, 13-16, 18-19, 21, 27-29, 34 | cast part (cast16.js) |
| C3 | **Leo** (av2_friend, 12, Daniel's size): normal (6, 15-18 flashback, 31-35) + statue (11-13, 17-19, 23-30): the POINTING/PUSH pose (right arm out ~25° above horizontal toward the tower / sky, left fist down-forward with the pink blob), snow 0.7 on the statue | 6, 10-13, 15-19, 23-35 | cast part; pose in STAGING §3 |
| C4 | **Mr. Fenn** (av_gary): ice, mid-step out of the restroom door, toilet paper raised in his right hand, ribbon trailing; 33: melted, looks at the roll, puts it down | 3, 33 | cast part |
| C7 | **the chain hug rig**: Daniel hugging Leo from Leo's LEFT side (Leo's arm stays free), Mia slammed into Daniel's back (arms round his waist), Mom + Dad wrapping round all three; clash-searched like SET.hug | 23-31 | cast part (`SET.chainHug(ids, base, ry, t, o)`) |
| C8 | Daniel's **glasses flying off** (27, 34: a prop copy of the glasses ring leaves the face on an arc, the face swaps to a no-glasses face for those frames only) and **Leo catching them** (35) | 5, 27, 34, 35 | cast part: a glasses prop (crib `bt_glasses` / faces_glasses.py geometry) + `nog_` face set |
| F2 | **SMOKE**: last year's firework skidding into the crowd (a fizzing shell, sparks, a ground burst) and a thick drifting smoke bank (sprites with lit edges, pure function of t) that hides then clears (10) | 7, 9, 10, 15, 16 | fx part (crib fog sprites from m12/fog.js) |
| F3 | **the golden WARMTH**: a warm glow travelling Mia -> Daniel -> Leo along the chain (shader uniform on each body: a gold rim + emissive band moving up the arms; a soft gold light) | 29-30 | fx part (same per-character uniform hook as SET.frost) |
| F4 | **Leo cracking out**: crack lines growing over the ice (shader), then the shell breaking into shards (pre-split shard geometry of his R6 parts, flying out as a pure function of rig time), frost falling off Daniel like snow (sprites) | 30-31 | fx + models (crib m12/destruct.js) |
| F5 | **breath fog** puffs at the mouth (SET.nose) on cold lines | 14, 19, 23-26 | fx part |
| F6 | **REMOVED (user notes)** BIG chime numbers 1..12 on screen (2D overlay, PIL-free: canvas text in the caption layer, a pop-in + shake, the BONG ones bigger) | 20-28 | engine / act part |
| F7 | the **last-year flashback look** (`hflash`: cool, desaturated, a soft vignette) + **Mia's flashback** look (warmer-cool, a dreamy edge) + the **daytime** square (`hday`, line 13) | 6-12, 15-18, 13 | looks part (sets.js LOOKS) |
| F8 | statues melting in the chain hugs next year (32): the ice material crossfading to the person (frost 1 -> 0 + drips) | 32-33 | fx part |

## 4. Per line (what is on screen, and where it comes from)

| line | needs | from |
|---|---|---|
| 0 | the clock tower at 11:59 over the full square, the crowd PAIRING into hugs, a lone man outside them | T1, S1, C1 'pair', G1-G3 |
| 1 | the lone man: frost climbing his legs chime by chime, locks into ice on "twelfth" | C5 (k on the chime words) -> C6 |
| 2 | pan across the statues: man on his phone, lady mid-sneeze | C6 + P2 + `r_sneeze` face |
| 3 | Mr. Fenn bursting out of the restroom door, frozen mid-step, toilet paper raised | T2, C4, P3, C6 |
| 4 | a woman hugs a statue alone; the frost climbs HER | `s_hugger` + a statue, C5 |
| 5 | Daniel + Mia (pink mittens) hug, his glasses pop off | SET.hug, C2, C8 |
| 6 | Leo hugging with Daniel's family last year, grinning | C3 normal, F7 hflash |
| 7 | last year: a firework skids into the crowd, everyone scatters, Mia's mittened hand slips from Daniel's | F1, F2, C1 'scatter', C2 |
| 8 | Daniel screaming, the clock face behind him starting to chime | T1 (SET.bell), F7 |
| 9 | Mia shoots out of the smoke into Dad's arms (fast), Daniel grabs Mom | F2, SET.hug |
| 10 | the smoke drifts away from a new statue shape | F2, C3 statue |
| 11 | Leo statue: arm out (reads as POINTING at the fireworks over the tower), zoom on the other fist: a small pink blob (could be candy); Daniel shrugs "candy" | C3, P1 (blob), F1 over the tower |
| 12 | Daniel turns his back, walks away; days pass (the light changes) | hnight -> hday |
| 13 | daytime: Mia hugging the statue's leg, Daniel far away | hday, C3, C2 |
| 14 | this year, 11:58: Mia's chin wobbling, crying | T1 (11:58), C2, faces `c_cry` / `c_tears`, F5 |
| 15 | Mia's flashback: lost, crying in the smoke, Leo appears through it | F2, F7 Mia look, C3 normal |
| 16 | Leo drags her, shoves her toward Dad; the crowd closes over him; Mia looks back | C1 'scatter', C3, C2 (one mitten) |
| 17 | REVEAL: the push pose = the statue pose (match cut) | C3 (the same joint angles in both) |
| 18 | his hand closes on Mia's mitten as she flies away; cut to the statue fist: the pink MITTEN | P1 (full mitten, cuff + thumb visible now), C3 |
| 19 | Daniel looks at Mia's bare hand, then the statue | C2 (one bare hand) |
| 20-28 | the chimes: BIG numbers 1..12, the bell swinging, the hands at 12 | F6, T1 |
| 21 | Daniel pushes Mia to Dad (mirror of Leo's push), sprints | C3 pose mirrored on Daniel |
| 22 | weaving through the hugging crowd | C1 'hug' + o.path = his run line |
| 23 | Daniel throws his arms round ice Leo, breath fog | C7, F5 |
| 24 | frost climbs Daniel's shoes and legs | C5 k 0.1 -> 0.35 |
| 25 | Daniel alone hugging ice, no one around him | C1 clear ring r 6 |
| 26 | frost at his chest, his face pale blue | C5 k 0.7, pale |
| 27 | Mia slams into his back, glasses fly | C7, C8 |
| 28 | Mom + Dad wrap round everyone. BONG 12 | C7, F6, T1 bell |
| 29 | the golden warmth Mia -> Daniel -> Leo (slow, readable) | F3 |
| 30 | Daniel's frost falls like snow; Leo's ice cracks | F4 |
| 31 | Leo bursts out like a chick, blinking: "Did I miss midnight?" | F4, C3 normal |
| 32 | next year: families in chains round statues, statues melting one by one | C1 + C7 variants, F8 |
| 33 | Mr. Fenn unfreezes, looks at the toilet paper, puts it down | C4, P3, T2 |
| 34 | Mia hugs Daniel, glasses fly off | C8 |
| 35 | Leo catches them | C8 |
