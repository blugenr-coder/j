# LOOK_WORLD.md: how the world looks in the 5 inspirations, and the rules for video #5 (Dad's New Boat)

Scope: sets, materials, sky, light, grade, effects. Not characters, camera or animation (other docs).
Evidence tags: **[M]** measured on frames, **[O]** seen by eye on full-size frames, **[I]** inferred (no reference shows it).

Sources looked at:
- v1-v4: every 0.5 s frame of `/tmp/claude-0/s/949951425115/scratchpad/refv/v1..v4/v.mp4` (324 / 346 / 365 / 297 frames, ~500x870).
- #5: the 115 stills `/tmp/claude-0/s/949951425115/scratchpad/qa/ref/r*.jpg`. They are only **160x293**, so #5 gives palette, light
  and layout, not material detail.
- Ours: every 0.5 s frame of `/home/user/j/shorts/roles/out/golden_ticket_final.mp4` (261 frames; "GT" below).

Pictures (all in `/home/user/j/shorts/boat/docs/look_world/`):

| file | what it shows |
|---|---|
| `ext_day.jpg` | 4 reference day exteriors (top) against 4 GT day exteriors (bottom) |
| `materials.jpg` | material crops: 12 reference surfaces (rows 1-2), 6 GT surfaces (row 3) |
| `sky_scale.jpg` | skies: 8 reference (v1 day, v4 day, v4 stars, #5, v3 dusk, v2 moon, v3 night), 4 GT |
| `fx.jpg` | fog, the monster hand, the abyss, torch cone, floodlight beams, night street, night crowd, snow |
| `gt_full.jpg` | 10 GT frames at full size |
| `regrade.jpg` | reference / GT as shipped / GT with a 2D regrade, for day, rich side, interior, night |
| `v1_00 v1_01 v2_00 v2_01 v3_01 v4_00 v4_01 r5_00 r5_02 gt_00 gt_01 gt_02 .jpg` | contact sheets (frame number in yellow = 0.5 s index) |
| `stats_colour.md`, `stats_black_vig_edge.md` | the two measurement tables below |
| `tools/*.py` | the scripts (run with `python3 -I` from the scratch folder `.../scratchpad/wl`, they use relative paths) |

---

## 1. Verdict in six lines

1. **The references are hard, clean and punchy. GT is soft, hazy and muted.** Same kind of world (blocky parts, R6 people), a
   different finish.
2. **GT blacks are grey.** Darkest 1% of pixels: references 0-4 in day shots, GT **17-24** [M]. That is the screened `lift`
   plus the soft-light `tone` plus haze. It is the single biggest "not similar" cause in the grade.
3. **GT has almost no vivid colour.** Pixels that are both saturated and bright (S > 0.5, V > 120): references **14-34%** in
   day, gold and interior scenes, GT **3-9%** [M]. Mean saturation is the same (34 vs 36), so the fix is the **palette of the
   parts**, not a global saturation push.
4. **GT surfaces carry half the detail.** Edge energy in day exteriors: v1 8.0, v4 9.1, GT **4.2-4.4** [M]. The references show
   crisp Roblox material textures (planks, brick, cobble, pavers) and hard part edges. GT shows flat fills, blur and blotches.
5. **GT skies are soft paintings** (airbrushed clouds, hazy mountain washes, bokeh blobs at night). Reference skies are flat and
   graphic: a plain blue with blocky clouds, a plain grey, a navy with a hard white moon disc, a hard star field.
6. **GT's poor-side set is dark brown on dark brown** (median luma 56 in a day scene; reference day medians are 105-152) [M].
   A grade cannot fix that. The set's base colours are too dark and too close together.

---

## 2. Measurements

Mask: rows 9-58% and 78-96% of the frame (drops the player buttons and the caption). Luma is Rec.709, 0-255.
`sat` = mean HSV S x 100. `vivid` = share with S > 0.5 and max(RGB) > 120. `dark` = luma < 40. `bright` = luma > 215.
`R-B` = mean red minus blue. Top hues are 30-degree bins weighted by S x V.

### 2.1 Colour per scene type [M]

| set | n | Y mean | p2 | p50 | p98 | sat | vivid | R-B | dark | bright | top hues |
|---|---|---|---|---|---|---|---|---|---|---|---|
| v1 day town (blue sky) | 35 | 119 | 5 | 120 | 218 | 36 | 14% | +6 | 9% | 3% | orange-red 35%, cyan 23%, blue 15% |
| v1 cold fog day | 31 | 126 | 6 | 152 | 213 | 35 | 8% | -3 | 9% | 2% | orange-red 31%, blue 22%, cyan 20% |
| v1 night fog + hand | 19 | 74 | 9 | 59 | 212 | 37 | 1% | +2 | 31% | 2% | orange-red 44%, blue 27% |
| v1 gold door / sand plaza | 33 | 129 | 6 | 138 | 216 | 49 | 25% | +59 | 10% | 2% | yellow-orange 70% |
| v2 night street | 37 | 49 | 0 | 27 | 221 | 50 | 1% | -10 | 61% | 3% | cyan 28%, blue 23%, **yellow 22%** |
| v2 warm interior (shop) | 15 | 60 | 1 | 46 | 211 | 57 | 10% | +13 | 44% | 2% | orange-red 47%, blue 17% |
| v2 night porch / lamps | 16 | 72 | 1 | 53 | 215 | 49 | 8% | +21 | 40% | 2% | orange-red 47%, yellow 20% |
| v2 stadium floodlit | 16 | 96 | 0 | 84 | 238 | 44 | 7% | -18 | 29% | 5% | blue 47%, green 16% |
| v3 beige fog day | 36 | 98 | 10 | 105 | 189 | 34 | 6% | +37 | 10% | 0% | orange-red 62%, yellow 35% |
| v3 night blue | 8 | 48 | 2 | 39 | 177 | 55 | 6% | -32 | 50% | 0% | blue 66%, violet 23% |
| v3 dusk red | 11 | 67 | 5 | 62 | 166 | 61 | 14% | +56 | 33% | 0% | orange-red 92% |
| v4 night street / porch | 33 | 94 | 0 | 80 | 241 | 40 | 5% | +33 | 26% | 8% | orange-red 52%, yellow 46% |
| v4 warm interior | 20 | 100 | 1 | 86 | 241 | 66 | 33% | +74 | 29% | 7% | yellow 57%, orange 37% |
| v4 overcast day street | 10 | 116 | 1 | 114 | 234 | 34 | 4% | +28 | 20% | 10% | yellow 62%, orange 32% |
| #5 golden-hour square | 115 | 96 | 1 | 85 | 224 | 66 | 34% | +78 | 22% | 4% | orange 56%, yellow 39% |
| **GT poor side day** | 27 | 87 | **12** | **56** | 238 | 34 | **3%** | +26 | 28% | 9% | orange-red 69% |
| **GT rich side day** | 11 | **157** | **19** | 177 | 240 | 31 | 7% | +39 | 8% | **21%** | yellow 49% |
| **GT interior poor** | 5 | 73 | 9 | 70 | 207 | 50 | 4% | +33 | 35% | 1% | orange 42%, yellow 42% |
| **GT hospital interior** | 12 | 122 | 0 | 134 | 209 | 39 | 9% | +38 | 16% | 1% | yellow 59% |
| **GT night** | 22 | 59 | 2 | 60 | 185 | 52 | 3% | -29 | 42% | 1% | **blue 85%** |
| **GT red alarm** | 6 | 55 | 2 | 54 | 124 | 64 | 16% | +19 | 41% | 0% | magenta-red 83% |

What the table says:
- **Every reference scene has two hue families.** Warm parts (wood, brick, skin, lamps) against a cool sky or night, or the
  reverse. v2's night is 51% blue-cyan with **22% yellow** from windows and road lines. GT night is 85% one blue.
- **Reference days sit at p50 105-152 with p2 at 0-10.** GT poor side is p50 56, GT rich side is 177 with 21% near-white.
  Both are outside the reference range, in opposite directions.
- **Whites clip a little, on purpose.** p98 is 211-241 in every reference. White trim, lamp glass and the moon are true white.

### 2.2 Black level, vignette, edge detail, sky colour [M]

| set | black (p1) | corners / centre luma | edge energy | sky colour (top band median RGB) |
|---|---|---|---|---|
| v1 day town | 3 | 1.06 | 8.0 | 140,165,183 |
| v1 cold fog day | 4 | 0.93 | 4.9 | 131,160,185 |
| v1 night fog + hand | 9 | 1.08 | 3.5 | 24,37,53 |
| v1 gold door / sand plaza | 4 | 1.07 | 6.4 | 127,124,84 |
| v2 night street | 1 | 0.58 | 3.7 | 6,14,26 |
| v2 warm interior | 1 | 0.52 | 5.2 | (ceiling) |
| v2 night porch / lamps | 1 | 0.74 | 6.1 | 40,30,44 |
| v3 beige fog day | 10 | 1.05 | 4.0 | 124,113,103 |
| v3 night blue | 0 | 0.63 | 4.9 | 2,6,90 |
| v3 dusk red | 4 | 0.99 | 4.7 | 104,69,53 |
| v4 night street / porch | 0 | 0.83 | 8.9 | (porch ceiling) |
| v4 warm interior | 0 | 1.01 | 7.7 | (wall) |
| v4 overcast day street | 0 | 0.93 | 9.1 | 133,128,116 |
| #5 golden-hour square | 3 | 1.46 | 5.2 (160 px source) | 139,103,56 |
| **GT poor side day** | **17** | 0.99 | **4.4** | 82,53,42 (walls fill the top) |
| **GT rich side day** | **24** | 1.11 | **4.2** | 208,202,174 |
| **GT interior poor** | 9 | 0.64 | 3.6 | |
| **GT hospital** | 2 | 1.21 | **3.0** | |
| **GT night** | 4 | 0.83 | **2.2** | 70,78,97 |
| **GT red alarm** | 2 | 0.88 | **1.4** | |

- **No lens vignette in day scenes.** Corners / centre is 0.93-1.08 in v1, v3 and v4 day. The low values at night (0.52-0.74)
  come from the light itself (a lamp pool in a black street), not from a post effect.
- **Fog is the only thing that lifts blacks** in the references (v3 road p1 10, v1 night fog p1 9). Everything else has true
  black: black trousers, door gaps and window holes read 0-4.
- **Edge energy drops to 3.5-5 only in fog and night.** GT is at fog level in clear daylight, and below it at night.

### 2.3 What a 2D regrade of GT can and cannot do [M]

`regrade.jpg`, columns 2-3, 5-6. Levels (black point, white point), gamma, then saturation, applied to the shipped frames:

| GT set | regrade (black, white, sat, gamma) | before | after | reference to match |
|---|---|---|---|---|
| poor side day | 16, 245, x1.35, 1.0 | p2 12, p50 56, vivid 3%, dark 28% | p2 1, p50 **42**, vivid 10%, dark **48%** | v1 day: p2 5, p50 120, vivid 14%, dark 9% |
| rich side day | 24, 250, x1.45, 1.25 | Y 157, p2 19, vivid 7%, bright 21% | Y 137, p2 0, vivid **33%**, bright 17% | v1 gold: Y 129, p2 6, vivid 25% |
| hospital | 4, 215, x1.3, 1.1 | p98 209, vivid 9% | p98 245, vivid 17% | v4 interior: p98 241, vivid 33% |
| night | 4, 200, x1.0, 1.15 | p98 185, bright 1% | p98 230, bright 3% | v2 night: p98 221, bright 3% |

- The rich side comes into range with the grade alone. So does the night's white point.
- **The poor side gets worse** (48% dark). Its parts are too dark. It needs lighter, more varied base colours.
- No grade adds the missing texture detail or the missing second hue.

---

## 3. Catalogue: how the reference worlds are built [O unless tagged]

### 3.1 Build style
- **Roblox parts.** Boxes, wedges (roofs), cylinders (columns, tanks, lamp posts), a few spheres. Edges are sharp. No bevels,
  no sagging, no organic sculpting on sets. Trees are a box trunk with 2-3 stacked green blocks (v1) or a bare branch mesh (v3, v4).
- **Two finishes only:**
  - **Roblox material textures on big surfaces**: WoodPlanks (v1 decks, v2 counters, v4 floors), Brick (v1 chimney, v2 shop,
    v4 houses), Cobblestone (v2 porch yard, #5 square), Pavement / pavers (v4 paths), Slate / Concrete (v1 cliffs, stairs), Grass,
    Asphalt with painted lines (v2), Marble or Sand with veins (v1 plaza), Fabric (v4 giant). The texture is crisp, tiled,
    evenly lit and readable at phone size. See `materials.jpg` rows 1-2.
  - **Flat SmoothPlastic on everything else**: trims, window frames, roofs, lamps, props, vehicles, monsters.
- **No studs** in any of the 5. No dirt, rust, stains, cracks, decals of grime, puddles or litter textures. A "poor" or "scary"
  place is told by colour and light (v3's bare road, v2's black street), never by grunge.
- **Texture scale** [O, by eye]: one brick course is about 1/8 of a character's height, one plank is about 1/3 of a character
  wide, one cobble is about a head wide.

### 3.2 Set size and emptiness
- A set is **one small place**, built only where the camera looks: v1 a plank plaza about 12 characters wide with 4-6 toy houses
  around it; v2 one street block, one shop counter, one porch, one field; v3 one road; v4 one porch, one street, 3 rooms;
  #5 one cobble square with one row of houses, plus 3 rooms.
- **The ground is one material**, edge to edge, flat. v3's road is a grey strip on flat beige ground running into fog.
- **Background is always closed off** by something simple: a row of house fronts with lit windows (v1, v2, v4, #5), layered flat
  mountain silhouettes in 2-3 blue-greys (v1), fog (v1, v3), or black (v2).
- **Prop count is low and every prop is big.** A typical frame has 3-8 props besides people: a lamp post, bunting, a counter, a
  tray of batteries, a desk. Small clutter is absent. Interiors have a floor, 2 walls, one furniture group and a ceiling lamp.
- **Repetition is fine.** v2 repeats one battery 20 times, v4 one desk 12 times, v1 one bunting flag in 5 colours.

### 3.3 Scale against characters [O, by eye]
| thing | height in character heights |
|---|---|
| door | 1.3-1.5 |
| v1 toy house (wall / ridge) | 2 / 3 |
| v4 and #5 two-storey house (ridge) | 4.5-5.5 |
| lamp post | 2-2.5 |
| v2 water tower | 10+ |
| v1 golden door arch | 5-6 |
| v4 giant | 3.5-4 |
| v1 monster hand | one finger = 1 character; whole hand = 4-5 characters wide |
| v2 monster | body 2 characters long, eyes as big as a character's head and a half |
| hand props (torch, battery, chain link) | oversized 1.5-2x so they read (a battery is half a torso) |

### 3.4 Sky (`sky_scale.jpg`)
| mood | what it is | colour |
|---|---|---|
| v1 day | flat light blue, **blocky low-res white clouds**, flat grey-blue mountain cut-outs | 140,165,183 `#8CA5B7` |
| v1 cold fog | the same sky seen through pale fog | 131,160,185 `#83A0B9` |
| v4 day | plain overcast grey, no clouds drawn | 133,128,116 `#858074` |
| v3 day | no sky at all: fog colour top to bottom | 124,113,103 `#7C7167` |
| v3 dusk / #5 golden hour | orange band at the horizon into grey or teal above; #5 has hard-edged white clouds and dark pines | 104,69,53 / 139,103,56 |
| v2 night | near-black navy, **hard white moon disc, no glow**, a few 1-px stars | 6,14,26 `#060E1A` |
| v3 night | saturated blue gradient, small stars | 2,6,90 `#02065A` |
| v4 night | black with a dense field of large white star dots | ~0,0,10 |

### 3.5 Light
- **One sun, crisp shadows.** Characters and posts cast a clear dark shadow with a sharp edge (v1 0053, v4 0107, #5 r006).
  Shadows are short to medium: sun about 40-60 degrees up in v1 and v4, about 15-25 degrees in #5's golden hour. [O]
- **Shaded faces of parts stay coloured.** A brick wall in shade is still red-brown, not grey: strong, slightly cool ambient.
- **No bloom on daylight.** White shirts and white porch rails are clean, without halos. Bloom shows only as a small tight glow
  on lamp glass, the moon torch and v1's golden doorway. [O]
- **No depth of field, no lens vignette, no film grain, no haze in clear scenes.** Far houses are as sharp as near ones.
- **Night is lit by objects in the scene.** Yellow emissive windows (flat `#FFE94D`-like rectangles), lamp glass, a torch, a
  moon. Each lamp makes a visible warm pool on the ground. Faces at night are still readable (lit to about luma 120-160).
- **Interiors are bright and warm** (v4: Y 100, R-B +74, 33% vivid): cream or yellow walls, orange wood floor, a white ceiling
  lamp, no visible falloff (corners / centre 1.01). v2's shop is the dark version: a brick wall, one warm lamp, vignette 0.52.

### 3.6 Effects (`fx.jpg`)
- **Fog (v1, v3):** flat, one colour, no texture or with very soft large swirls. It starts close: things fade out within about
  one house height below the deck (v1 0085) or 20-30 character heights along the road (v3 0107). Fog colour = sky colour.
- **The abyss / "sea" of v1:** nothing but that fog colour. Cliffs are plain slate blocks going down into it.
- **Creature in fog (v1 0189, 0201):** a dark navy smooth shape with **cream-white claws**, seen at reduced contrast through
  the fog, then at full contrast when it breaks out. Dark body + one bright feature is the whole design. v2's monster: smooth
  grey-white body, huge white emissive eyes. v3's mouth: a dark red ring with cream cone teeth.
- **Light beams (v2):** a **solid translucent white cone or trapezoid part** with a hard edge, plus a bright ellipse on the
  ground. No volumetric noise, no dust.
- **Lamps / fire:** a yellow emissive box inside a black frame. No flame mesh, no particles, no flicker glow on walls in any of
  the 5. v1's doorway glow is a flat yellow plane with soft vertical shafts.
- **Particles:** snow as sparse white dots (v2), paper sheets as white quads (v4), a few gold flecks (v1). Nothing else.
- **Water, sea, rain, splashes: not shown in any of the 5.** Everything about water below is [I].

### 3.7 What is NOT there
No studs. No grunge, rust, cracks, stains or puddles. No normal-mapped fine relief. No reflections or metal (gold is flat
yellow `#F0C23C`-like). No glass you can see through (windows are flat yellow at night, flat dark or pale blue by day). No lens
effects (DOF, vignette, grain, flares, chromatic aberration). No soft painted backdrops. No colour wash over the frame. No
clutter under hand size. No empty black voids in day scenes.

---

## 4. Where GT differs, with pictures

| # | GT | reference | picture |
|---|---|---|---|
| 1 | Grey blacks: p1 17-24 in day | p1 0-4 | `regrade.jpg` col 2 vs 3, `ext_day.jpg` |
| 2 | Vivid pixels 3-9% | 14-34% | `ext_day.jpg` top row vs bottom row |
| 3 | Poor side is brown on brown, p50 56 | day p50 105-152, two hue families | `gt_00.jpg` vs `v1_00.jpg` |
| 4 | Rich side is washed: 21% of pixels above 215 | 2-10% | `gt_full.jpg` GT0137, `regrade.jpg` col 5-6 |
| 5 | Flat untextured floors and walls (hospital tile, mansion wall), blotchy stains on poor walls | crisp tiled materials, no stains | `materials.jpg` row 3 vs rows 1-2 |
| 6 | Airbrushed cloud sky, hazy mountains, bokeh blobs at night | flat graphic sky, hard moon, hard stars | `sky_scale.jpg` row 2 right vs the rest |
| 7 | Night is one blue (85%), sky 70,78,97, nothing above luma 185 | navy sky 6,14,26, yellow windows and lamps, whites to 221 | `gt_02.jpg` rows 1-2 vs `v2_00.jpg`, `v2_01.jpg` |
| 8 | Soft look: edge energy 4.2-4.4 by day, 2.2 at night | 8-9 by day, 3.7 at night | `gt_full.jpg` vs `ext_day.jpg` top row |
| 9 | Dark frame edges in the poor interior and under walls | no lens vignette by day (0.93-1.08) | `gt_full.jpg` GT0043, GT0095 |
| 10 | Whole-frame colour wash (red alarm 83% one hue, edge energy 1.4) | light changes come from visible lamps, parts keep their own colours | `gt_02.jpg` row 3 |

What GT already gets right: blocky parts, R6 scale, a closed background, low prop count, hard cuts between distinct looks.

---

## 5. Rules for video #5 (harbor town, dock, sea, boats, house)

### 5.1 Global rules (every scene)
1. **True black.** p1 of the frame <= 6 in clear scenes, <= 12 in fog. `lift` = `[0,0,0]` in every look.
2. **Two hue families per scene**, one warm and one cool, each at least 15% of the hue weight. Third colours only as accents.
3. **Vivid accents 10-30% by day and indoors, 1-8% at night.** Get them from part colours: roofs, hulls, bunting, doors, the
   tarp, buoys, clothes. Not from the grade.
4. **Day median luma 105-150.** No day set may have p50 under 95. If it does, lighten the ground and walls, do not raise exposure.
5. **Whites reach 215-240, on at most 10% of the frame.** White trim and lamp glass are real white. Sky is never white.
6. **Big surfaces: one crisp kit material each, at stud scale.** Everything else flat colour. No grunge maps, no stains, no
   puddles, no noise.
7. **Sky is flat and graphic.** One plain colour or a 2-stop gradient, hard-edged blocky clouds or none, flat cut-out hills.
   Moon is a hard white disc. Stars are hard dots.
8. **No lens vignette by day** (`vig.a` 0). At night the darkness comes from light falloff, `vig.a` <= 0.15.
9. **No soft-light wash stronger than 0.06 alpha.** No whole-frame tint for alarms or moods: use a visible lamp and its pool.
10. **Bloom only on emitters.** Threshold high enough that white shirts, white hulls and the sky do not glow.
11. **Fog only when the story says fog.** Clear scenes: far limit beyond the set so the back row of houses is as sharp as the front.
12. **Shadows crisp and dark** (shadow on the ground about 45-60% of the lit ground's luma, by eye), sun 35-55 degrees up by day.
13. **Sets are small and closed.** One ground material, 3-8 big props in frame, a back row of simple house fronts or flat hills.
    Nothing built where the camera never looks.
14. **Acceptance:** each scene's frames must land inside its row in 5.3, measured with the same mask as section 2.

### 5.2 Sets and materials
Sizes in character heights (1 ch = 2.28 u).

| set | build | materials and colours |
|---|---|---|
| **Fishing town on the cliff (aerial)** | 8-12 toy houses (wall 2 ch, ridge 3 ch) in 2 rows on a slate cliff block; one church or lighthouse 6-8 ch as the landmark; cliff is 3-4 plain blocks stepping into the water | walls flat white `#EDE8DC`, cream `#E8D9A8`, pale blue `#9FC3D6`; roofs **red `#C0392B`, teal `#2E8C8C`, navy `#2D4B7A`**, one colour per house; cliff Slate `#6E7780`; grass top `#5FA043`; windows flat yellow `#FFE066` when lit, `#2E3A48` when not |
| **Harbor and dock** | one plank dock 5-6 ch wide, 20-25 ch long, on round posts 0.4 ch thick; 4-6 bollards; 2 lamp posts 2.2 ch; bunting on Picking Day (5 flags a span: red, yellow, teal, white, orange); a crate stack; back row of 4-5 house fronts | deck WoodPlanks `#B07A45` (warm, mid-light, like v1's deck); posts `#5A3D28`; lamp frame black, glass `#FFE066`; rope `#D8C9A0` |
| **Boats** | hull = 5-8 boxes and wedges, 3-4 ch long, 1 ch freeboard; cabin a box with one window; mast a cylinder; **one flat hull colour + one white stripe + flat dark bottom**; name letters 0.35 ch tall, white, 2 mm proud | fleet hulls red `#C0392B`, blue `#2F6DB5`, green `#2E8B57`, white `#F2F2F2`; Dad's old boat faded `#8FA7B5` with bare-plank patches; **new boat brightest thing in the harbor**: `#F5C518` yellow or `#E63946` red with white name; tarp flat `#1F6FE0` |
| **Sea** [I] | one flat plane to the horizon, no wave mesh; 6-10 thin white box strips (0.1 ch x 1-2 ch) as foam at hulls, posts and rocks; black rocks = 3-5 stacked dark blocks 2-4 ch | grey day `#2E4A5C`; sunset `#3A2A3A` with an orange sun-path strip; night `#0A1522`; rocks `#1E2126`; roughness 0.25-0.35 so the sun gives one soft sheen band, no reflections of objects |
| **Sea monster** [I, after v1's hand] | a **dark navy smooth shape** (`#141C2E`) 15-25 ch long under the surface, drawn as a flat dark patch 1 shade darker than the water with a soft edge; when it breaks the surface: a jaw 6-8 ch tall with **cream wedge teeth `#EDE3C8`** 1 ch each and two flat white eyes if eyes are shown | never textured; dark body + one bright feature; seen through water at low contrast first (like v1 0189), full contrast only on the reveal (like v1 0201) |
| **Home: kitchen** | floor 6x6 ch, 2 walls 2.6 ch high, one window, a table 0.45 ch high with 3 chairs, a stove box, one shelf, a white ceiling lamp; pancakes = 3 flat cylinders on a white plate, oversized (plate 0.5 ch) | walls flat cream `#EAD9A0` or yellow `#E6C86A`; floor WoodPlanks orange `#B86A2E`; trim white; table darker wood `#7A4A2A`; one accent (red cloth, blue door) |
| **Home: bedroom at night** | bed (frame + flat blanket box + one pillow box), window 1.2 ch wide with a 4-pane white frame, a rug, a lamp | walls `#3A4A6A` in moonlight, blanket a saturated colour (`#C0392B`), lamp glass `#FFE066`; through the window: navy sky, hard moon, harbor lamps as yellow dots |

Texture scale for all: one plank 0.3-0.35 ch wide, one brick course about 0.12 ch, at least 64 px per stud.

### 5.3 Per-scene targets (reference row to match)

| scene | reference | Y mean | p2 | p50 | p98 | sat | vivid | R-B | dark | hue split |
|---|---|---|---|---|---|---|---|---|---|---|
| Town aerial, harbor, grey day | v1 cold fog day + v4 overcast | 110-130 | 0-6 | 110-150 | 210-235 | 32-38 | 6-12% | -5 to +10 | 8-20% | cool sky and sea 40-50%, warm roofs / wood / skin 30-45% |
| Dock on Picking Day (noon) | v1 day town | 112-128 | 0-6 | 110-130 | 212-225 | 34-40 | 12-18% | 0 to +12 | 6-12% | warm deck + bunting 35-45%, cyan-blue sky and sea 35-45% |
| Harbor slip, the new boat | v1 day town / v1 gold | 115-130 | 0-6 | 115-140 | 212-225 | 36-50 | 14-25% | +5 to +30 | 6-12% | boat colour and tarp blue are the two families |
| Kitchen, morning | v4 warm interior | 95-115 | 0-3 | 85-110 | 230-242 | 55-68 | 25-35% | +55 to +78 | 20-30% | yellow-orange 85-95%, one cool accent |
| Bedroom / harbor, night | v2 night street | 45-60 | 0-2 | 25-45 | 210-225 | 45-55 | 1-4% | -15 to -5 | 50-62% | blue-cyan 50-60%, **yellow 15-25%** |
| Open sea at sunset | v3 dusk red + #5 golden hour | 65-95 | 1-5 | 60-85 | 165-225 | 58-66 | 14-34% | +55 to +78 | 22-33% | orange-red 80-92%, dark navy water and rocks as the dark mass |
| Underwater / the shadow | v1 night fog + hand | 65-80 | 5-10 | 50-65 | 200-215 | 35-40 | 0-2% | -10 to +2 | 28-35% | blue 60%+, skin and clothes the only warm |
| The jaws (reveal) | v3 maw / v1 0201 | 55-75 | 0-5 | 45-65 | 200-220 | 50-60 | 8-14% | 0 to +30 | 30-45% | dark navy + cream teeth + red mouth |

### 5.4 Suggested look values (the `looks.js` `LK` shape)

Status: **starting values, not yet rendered.** `looks.js` is being edited by another agent, so nothing was changed or tested in
the engine. They are derived from the measured gaps: section 2.2 (blacks, vignette), 2.1 (white point, hue split) and the
2D regrade in 2.3. Tune each against its row in 5.3 with the frame meter.

Fields: `fog [colour, near, far]`, `hemi [sky, ground, intensity]`, `sun [colour, intensity, direction]`, `exp`, `css`,
`bloom [brightness, contrast, strength]`, `tone [top, bottom]`, `lift`, `vig`.

| scene | sky | sun | hemi | fog | exp | css | bloom | tone / lift / vig |
|---|---|---|---|---|---|---|---|---|
| **Town aerial / harbor, grey day** (`harborGrey`, from `cold`) | flat `#83A0B9`, no drawn clouds or 3-4 blocky ones, flat hills `#6F8494` | `0xf2f4ff`, 2.4, `[30, 40, -20]` (53 deg up) | `[0xcfe0f2, 0x7a828c, 1.6]` | `[0x9db4c6, 90, 420]` | 1.05 | `saturate(1.12) contrast(1.10)` | `[0.82, 3.2, 0.15]` | tone both <= 0.06 alpha, cool; lift `[0,0,0]`; vig a 0 |
| **Dock, Picking Day noon** (`day`) | flat `#8CA5B7` to `#7FB2DC` at the top, blocky white clouds | `0xfff1d6`, 3.4, `[28, 34, -12]` (48 deg) | `[0xc4dcff, 0x8a7a62, 1.5]` | `[0xb4c8d8, 120, 500]` | 1.05 | `saturate(1.15) contrast(1.10)` | `[0.82, 3.2, 0.15]` | tone `rgba(255,225,180,0.06)` / `rgba(160,170,200,0.04)`; lift 0; vig a 0 |
| **Harbor slip, new boat** | same as the dock | same | same | same | 1.05 | `saturate(1.18) contrast(1.10)` | same | same |
| **Kitchen, morning** (`interiorDay`) | window shows the day sky | `0xfff0d8`, 2.2, `[20, 30, 30]` through the window | `[0xfff0d6, 0x8a5a30, 1.5]` | none | 1.08 | `saturate(1.20) contrast(1.08)` | `[0.84, 3.2, 0.12]` | tone top `rgba(255,214,160,0.06)`; lift 0; **vig a 0** (v4 interiors: 1.01); `prac` 1.6 from one white ceiling lamp |
| **Bedroom / harbor, night** (`night`) | flat `#060E1A` to `#0C1A30` at the horizon, hard moon disc `#EAF2FF` without halo, 40-80 hard stars | moon `0xb8c8f0`, 1.3, `[-30, 50, -40]` | `[0x6878a8, 0x14161e, 0.7]` | `[0x08101e, 40, 220]` | 0.95 | `saturate(1.05) contrast(1.12)` | `[0.74, 3.6, 0.35]` | lift `[0,0,0]` (was a blue lift); vig a 0.15; windows 1, lamps on with warm ground pools `#FFD27A`; face fill 0.7 kept |
| **Open sea at sunset** (`dusk`) | 2-stop gradient: `#E8843C` at the horizon to `#5A5468` above, sun = hard disc `#FFE2A0` | `0xff9a52`, 3.4, `[-50, 16, -40]` (14 deg) | `[0xd8a0a0, 0x4a2c30, 1.4]` | `[0x8a5448, 80, 360]` | 1.1 | `saturate(1.12) contrast(1.10)` | `[0.74, 3.2, 0.3]` | tone <= 0.08; lift 0; vig a 0.1 |
| **Underwater / shadow** (`suspense`, fog on) | none: fog colour everywhere | `0x9ab4d8`, 1.2, `[0, 80, 10]` (from above) | `[0x4a6a8a, 0x0a1420, 1.0]` | `[0x1a3448, 6, 60]` (close, like v1's fog) | 1.0 | `saturate(0.95) contrast(1.12)` | `[0.74, 3.8, 0.25]` | lift `[4,7,10]` at most (fog is the one case with raised blacks); vig a 0.2 |

Notes on the numbers:
- **`lift` to zero** is the direct fix for finding 2 (p1 17-24). The current `day` look screens `[12,13,16]` and `hope` `[14,9,3]`
  over the frame, on top of fog and a 0.26-alpha warm soft-light.
- **`tone` alpha 0.26 -> 0.06**: the wash pulls every part toward one hue, which is why GT has one hue family per scene.
- **Bloom strength 0.4-0.6 -> 0.12-0.35 and a higher brightness threshold**: reference whites have no halo by day.
- **Fog far 290-330 -> 420-500 in clear scenes**: reference back rows are as sharp and dark as the front.
- **Sun higher (48-53 deg, not 34-37)** for the day scenes: v1 and v4 shadows are short to medium. Keep the low sun for sunset only.
- **`css saturate` 1.12-1.20** breaks the current comment "saturate stays 1.0-1.08". It is a small push; the main colour must
  come from the palette in 5.2. Check the result stays under REFERENCE_V2 section 5's cap (highly saturated pixels <= 40%).
- **Hemisphere stays strong** so shaded brick and wood keep their colour (3.5).

### 5.5 Do / don't

| do | picture | don't | picture |
|---|---|---|---|
| Saturated part colours on a warm plank deck, blue sky behind | `ext_day.jpg` top, 1 and 2 | Brown crowd on brown walls on brown ground | `ext_day.jpg` bottom, 1 and 4 |
| True black trousers and door gaps | `regrade.jpg` col 1, 3 | Grey-brown blacks | `regrade.jpg` col 2 |
| Crisp planks, brick, cobble, pavers | `materials.jpg` rows 1-2 | Flat blurred fills, stains, blotches | `materials.jpg` row 3 |
| Flat sky, blocky clouds, cut-out hills, hard moon, hard stars | `sky_scale.jpg` tiles 1, 2, 4, 7, 8 | Airbrushed clouds, hazy hills, bokeh night blobs | `sky_scale.jpg` tiles 9-12 |
| Night = navy + yellow windows + lamp pools + readable faces | `fx.jpg` row 2; `v2_00.jpg`, `v2_01.jpg` | Night = one blue wash, grey-blue sky, no warm light | `gt_02.jpg` rows 1-2 |
| Beam = hard translucent cone + ground ellipse | `fx.jpg` row 2, tiles 1-2 | Soft volumetric glow, beams that cast shadows | (MODEL_DIAG #6) |
| Monster = dark smooth shape + cream teeth or claws, low contrast in fog first | `fx.jpg` row 1, tiles 1-3 | Textured, detailed or fully lit creature from its first shot | |
| Fog = one flat colour, starts close, equals the sky colour | `fx.jpg` row 1, tiles 4-5 | Haze in clear scenes | `gt_full.jpg` GT0137 |
| Warm bright interior, cream walls, orange floor, even light | `regrade.jpg` row 2 col 1; `v4_01.jpg` rows 2-4 | Pale flat interior with a dim white point (p98 209), or dark corners | `gt_full.jpg` GT0149, GT0095 |
| A mood change by a visible lamp switching | `v2_01.jpg` row 3 (floodlights) | Tinting the whole frame red or pink | `gt_02.jpg` row 3 |
| Small closed set, 3-8 big props | `v1_00.jpg`, `r5_00.jpg` | Wide empty lots with scattered small debris | `gt_full.jpg` GT0005 |

---

## 6. Limits of this study
- #5 exists only as 160x293 stills: no material detail, no motion.
- No reference shows water, rain, fire or a boat. Section 5.2's sea and boats and the water looks in 5.4 are inferences from
  v1's fog abyss and its creature, and from the general build style.
- Scale figures in 3.3 and texture scale in 3.1 are by eye.
- Reference frames are ~500 px wide screen recordings; GT was scaled to 540 px for the same statistics. Edge energy is
  comparable to about +-15%.
- The look values in 5.4 were not rendered. The 2D regrade in 2.3 was measured.
