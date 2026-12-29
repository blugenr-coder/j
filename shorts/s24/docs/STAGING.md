# #24 "Get To The Bank": STAGING (design part)

Assets: docs/ASSETS.md. Proof stills: docs/design24/ (section C). Story: docs/SCRIPT.md. Voice: the user's recording
(build/voice.wav + build/timing.json, 125.1 s; never touched, docs/VOICE_24_INSTALLED.md).

## A. Rules for every line
- THE WORDS DO NOT CHANGE. Every cue is `W(line,'word')` with the word as it appears in build/timing.json, never seconds. Shots
  start on sentence starts.
- Grammar #23 + #22 + #15 + #13: the camera is never still (eased drift / push / orbit), crash-ins on PEAK words, fov ~85 (the hook
  84; 60-70 only for the close-ups marked), shot median 2-2.3 s.
- Captions: one lower-case word. NO UI except captions. In-world text (banner, shop signs, BANK, the town sign) is fine and spelled
  right; it is hidden in the door mirror so it never reads backwards.
- Framing: eyes in the top 30-45 % of frame, named faces 15-35 % of frame height (the hook wide is the exception: Mrs. Dove ~15 %),
  zoomed out, heads never cut by the frame edge. The caption sits at ~48 % height: no face behind it.
- Every change eased >= 0.25 s. No limb or prop through a body; feet on floors (SET.groundFeet on the 12 m street grade; the bank
  platform y 1.2; LedgeTop is a floor). No camera inside geometry (the lamps every 16 m and the banner poles are the traps). No
  z-fighting. Daniel ALWAYS glasses + dark hair.
- The Ram never looks at people: eyes on the door / forward. Its reflection: subtle (dark warped shape, refl <= 0.3, warp 0.6, blur
  0.5) in 0-25 wides; no glints before 26; clear from 26 (refl 0.92, warp 0.25, blur 0).
- CONTACT = touching bodies / props: measure (boxes, hoofP, noseTip) and hold clearance >= 0. HAND-OVER = a prop changes parent on
  one frame with the world matrix kept.
- Looks: fdusk 0-34 and 37; fnight for the 8 flash and the 28 night flash; fday 35-36.

## B. Layout plan (town frame `SET.tn(x,y,z)` = world (0,0,-4000) + (x,y,z); x east, y up, -z north/uphill, +z south/downhill)
Looking down the street at the bank (south), screen-left = east (+x), screen-right = west (-x).

| Thing | Coordinates |
|---|---|
| Ground | street y = gh24(z) = 12 * (1 - clamp((z - 4) / 142)): 12 at the gate, 0 from z 146 (plaza) |
| Mountain | cone centre (0, 0, -300), r 300, peak y 360; dirt path points (x,z) [0,0] [0,-14] [38,-40] [-30,-70] [40,-104] [-26,-140] [30,-172] [-18,-206] [16,-236] [0,-262] |
| Ledge | (26, mtnH, -150); top y 129.5; box x 18.8..31.7, z -158.8..-142.8 |
| Mountain gate | z 0; opening x -7..7, h 10.5; towers x ±9.5; wall h 9; leaves hinge at x ±7 |
| Road / walks | road x ±6; walks x ±6..±9.5 (+0.15); shop fronts x ±9.6, depth 12 |
| West shops | LIBRARY z 10-30 (window w 6.0; nook centre (-8.96, gh+0.44, 21.6)); HATS 30-42; BARBER 42-54 (pole by the door); TOYS 54-66; BAKERY 66-78; GROCER; POST OFFICE; CAFE; TAILOR; BOOKS 126-140 |
| East shops | INN 10-22; FLOWERS; CLOCKS; SHOES; HARDWARE; CANDY; FABRIC; BOOTS; MARKET; HOTEL; BANK ST 130-140 |
| Lamps | z 14, 30, ... 126 both sides on the walks at x ±6.7 (lens traps for low street lenses) |
| Ice-cream truck | (4.1, gh, 100), nose +z, pitched by the grade; chrome side panel faces the street |
| Plaza | z 140-171, x ±22, y 0 |
| Banner GET TO THE BANK | z 170.2, y 8.9, centre x 2.2, poles x -3.4 and 7.8 (moved for the hook lens; the poles are lens traps for the steps shots) |
| Bank | front wall z 176, x ±9; back wall z 194; steps z 171-176 (4 x 0.3, platform y 1.2); columns x ±4.6, ±8.1 at z 174.6; entablature y 11.2-12.6 (BANK); barred windows x ±6.35 |
| Door | centre (0, 4.3, 176), r 3.0, thick 0.6, hinge at the east edge x +3.0 (free edge west x -3.0); open k: rotation.y = -1.75 k |
| Awning | hinge y 8.6 at z 175.7; panel 7.2 x 7.35; propped 120 deg; down = 11 deg out (canvas z = 175.7 - (8.6 - y) * 0.192); latch cleat (-4.6, 3.9, 174.0) |
| Alley | east, x 9.2-13.2, z 176-206; box pile (11.2, 0, 173.8) |
| Town sign | (-13.2, 0, 166.5), board faces north |
| Charge line | x 0 from the gate (z 0) to the door (z 176): 176 m, one straight line |

## C. Design proof (540x960 stills, `TEST=design24 STILLS=... SHOTS=... FRAC=0.5 node src/render.js stills 540 960`, page errors 0)

| Still | What it proves | Luma |
|---|---|---|
| d24_01_hook_line0_dusk.jpg | HOOK frame 0: low lens behind the Ram's right foreleg; the Ram's head LOWERED (eye + horn top-right), Mrs. Dove (stand-in gma) mid-sprint ten steps from the door with bags in the air and oranges rolling, the round door nearly shut (open 0.09) with a townsperson at the gap, the banner GET TO THE BANK, the door's reflection only a pale warped blur | 112 |
| d24_22_hook_alt_west_lens.jpg | the mirrored alternative (lens west of the Ram) | 112 |
| d24_02_ram_true_scale_bus_daniel.jpg | TRUE SCALE: the Ram (11 m) beside the t19 bus (3.1 m) with Daniel, Mia, Dad at its forelegs | 119 |
| d24_03_ram_head_close.jpg | the creature reads up close: yellow eyes, horizontal pupils, ridged horns, nose pad, wool blocks | 123 |
| d24_18_ram_gallop_side_line19.jpg | gallop, side wide on the street | 125 |
| d24_04 / d24_05 | MAIN STREET at dusk, up to the gate + mountain / down to the bank | 121 / 127 |
| d24_06, d24_19 | the overhead straight line (12) and the top-down line diagram (29) | 116 / 125 |
| d24_07_reveal_line26_pov.jpg | REVEAL: Daniel's POV ten steps out: the whole street and the Ram, clear, in the steel | 133 |
| d24_08_reveal_reflection_close.jpg | the reflection close (27): the lowered head, the horns, aimed at itself | 113 |
| d24_09_awning_down_line33.jpg | awning down flat, the Ram's nose on the canvas | 140 |
| d24_10_bank_night_line8.jpg | night look: the Ram butting the door, the empty plaza | 103 |
| d24_11_ledge_day_line35.jpg | ledge by day, Mrs. Dove sitting (needs a new ledge asset) | 114 |
| d24_12_brown_door_day_line36.jpg | the brown painted door + Mr. Platt stand-in by day | 122 |
| d24_13_gate_burst_line15.jpg | the gate burst open, the Ram coming through | 120 |
| d24_14_library_nook_line13.jpg | library window, Daniel at the glass | 141 |
| d24_15 / d24_16 | the crushed truck / the shiny truck with the Ram | 126 / 130 |
| d24_17_town_sign_line37.jpg | NOBODY POLISHES / THE BANK DOOR, spelled right | 121 |

## D. Per line (start-end s from timing.json; P = camera, L = look-at, both in tn())

0 (0.14-3.92) "In this town, when the Ram comes down the mountain, it takes whoever's outside." fdusk. HOOK.
  Action: frame 0 = d24_01: Mrs. Dove sprinting toward the door (x 2.2, z 167.6 -> 171), body toward the door, head turned back
  over her shoulder; the two bags flung (one up beside her, one falling), oranges rolling toward the lens; the Ram galloping
  (root z 156.5, x -1.3), HEADLOW + neck 1.0 / head 0.3, horns forward; townsfolk v3, v8, t2 on the platform hauling the door
  (open 0.09 -> 0.05, eased). Door refl 0.3 warp 0.6 blur 0.5: a dark warped shape only.
  Camera: P (3.9, 1.45, 157.0) L (-0.25, 2.5, 172.0), fov 84; slow push in + slight rise. Cut at W(0,'it') to a high wide
  (P (4.6, 7.0, 151) L (0.4, 3.0, 172)) as the Ram closes. [CONTACT] Dove's feet on cobbles; bags never through her.
1 (4.5-8.34) "It's bigger than a bus. Last week it took Mrs. Dove, ten steps from the bank." fdusk.
  W(1,'It's'): plaza side wide on the Ram at full size (scale reads against the 4-step bank and the people, as in d24_02 but
  without the bus: no bus in the story).
  W(1,'took'): [CONTACT] the right horn hooks Mrs. Dove under the arms (hornTips within 0.05 of her torso box, no penetration),
  flip onto the wool (ramp 0.5 s), she sits on its back holding the wool; [HAND-OVER] Dove parented to RAM Body with world matrix
  kept. W(1,'steps'): BOOM on the door: forehead to door centre (foreheadC at z 175.4), new dent (dent map uniform +1), door shake
  eased 0.3 s. W(1,'bank'): it turns (ry PI -> 0 over 0.6 s) and bounds away; banana visible in her hand.
2 (8.82-12.34) "Now the mountain's rumbling again. And my little sister Mia is still at the library." fdusk.
  Wide from the plaza up the street (d24_04 lens P (-2.5, 3.2, 150) L (0.5, 16, 40)); pebbles bounce; mountain rumble shake (0.03 m).
  W(2,'And'): bank steps: Daniel with Mom and Dad on the platform (y 1.2), Mom looks around. W(2,'library'): cut-in the library
  window far up the street (telephoto fov 55 from z 120).
3 (12.91-15.15) "I'm Daniel. And I'm running the wrong way." W(3,'I'm'): Daniel close (face 25 %), glasses. W(3,'running'): he
  turns (body, not neck) and sprints uphill against the crowd; camera trucks backward ahead of him (P 4 m ahead, y 2.0).
4 (15.53-18.8) "Everyone's running down Main Street to the bank. One guy has half a haircut." Runners pass both sides (no contact
  with Daniel: 0.6 m clearance). W(4,'One'): GAG crash-in on the half-haircut man in a rigid cape (PEAK 'haircut').
5 (19.09-22.54) "The bank's the strongest building in town. Its round door has never broken." Over Daniel's shoulder: low angle
  back down at the bank and the door (refl 0.25). W(5,'Its'): slow push on the door; no glints.
6 (22.83-26.8) "Mr. Platt has the key. He wipes that door for fun. Most boring man alive." fdusk. Mr. Platt at the door, earbuds,
  keys; W(6,'wipes'): [CONTACT] the rag on the steel (rag face within 0.01 of the door surface, circles r 0.25 m, 0.8 Hz);
  people rush past. W(6,'Most'): push in to his bored face (PEAK 'boring').
7 (27.18-30.57) "The Ram always grabs the last one outside. Then it slams that door." Cut-in replay of the hook (the line 0 lens,
  a beat later: Dove on its back). W(7,'slams'): BOOM (as 1), crash-in on the door (PEAK 'slams').
8 (31.05-34.13) "Last spring, everybody made it in. It hit the door until dark." Over Daniel running: the door's dents close.
  W(8,'It'): 1 s night flash (fnight, d24_10): the Ram butting the closed door (RAM.butt), the plaza empty.
9 (34.42-36.35) "Dad said, "It's angry it missed us."" Dad's face at the barred bank window (x -6.35) by night, insert; back to
  Daniel on 'missed'.
10 (36.83-40.04) "I pass the ice-cream truck, crushed flat. The Ram did that last summer." Daniel runs past the crushed truck
  (crush 1); W(10,'crushed'): low push along the dent, the chrome panel peeking.
11 (40.23-41.73) "Mia says it hates ice cream." GAG insert: Mia glaring at the truck, arms crossed (no arm through torso).
12 (42.11-45.45) "Bakery. Barber. It's the only road off the mountain. Straight to the bank." W(12,'Bakery'): bakery window whip;
  W(12,'Barber'): spinning pole; W(12,'It's'): OVERHEAD (d24_06, P (0, 175, 80)) slow tilt along the line, gate to bank.
13 (45.73-49.38) "Library. Mia's at the window, headphones on, reading. She hasn't heard a thing." The nook (T24.nook): Mia sitting
  on the cushion, headphones, red book, legs swinging; [CONTACT] seated on the nook floor (sit pose on SET.addFloor). Camera
  outside the glass, fov 65.
14 (49.57-51.26) ""MIA! OUT! NOW!"" Daniel bangs on the glass: [CONTACT] palms on the window plane (0.01 clearance), PEAK 'OUT';
  Mia pulls her headphones off (headphones move with the hand: [HAND-OVER] head -> hand on W(14,'NOW')).
15 (51.64-54.78) "The ground jumps. At the top of the street, the mountain gate bursts open." Books fall off the shelves (eased
  gravity, land on the rug). W(15,'bursts'): SET.gate24 0 -> 1 over 0.35 s, bar flies, dust; the Ram bleats (d24_13 lens).
16 (55.26-57.88) "The Ram. Curled horns. Hooves like boulders." W(16,'Curled'): horn close (fov 60); W(16,'Hooves'): hoof slam
  close (hoofP on the cobble y gh, no sinking); low angle, the yellow eyes on the street ahead, never on Daniel.
17 (58.35-59.91) "I grab Mia's hand, and we run." [CONTACT] Daniel's right hand to Mia's left hand (hands within 0.02, no
  overlap > 0.01), they run downhill.
18 (60.09-61.6) "Library. Barber. Bakery." Three whips past the fronts, one per word (W keys).
19 (61.79-63.74) "The hooves get louder. It's coming straight at us." Behind them, the Ram head lowered, gaining (d24_18 side wide,
  then Daniel's POV back up the line on 'straight').
20 (64.03-66.44) "Mia trips. I yank her up. Her book goes flying." W(20,'trips'): Mia falls forward (hands to the cobbles);
  W(20,'yank'): [CONTACT] hand to hand, pull up. W(20,'book'): [HAND-OVER] book leaves Mia's hand (world matrix kept), spins, lands;
  a hoof stomps it flat (scale y 1 -> 0.12 over 0.25 s, hoof above the book, no overlap).
21 (66.72-68.82) "Down at the bank, Mr. Platt starts turning the big wheel." Inside the door: Platt at the wheel
  ([CONTACT] both hands on the rim, SET.door24({wheel})), the door starts to swing (open 0.6 -> 0.25).
22 (69.01-72.09) ""WAIT!" Dad jams his arm in the gap. "My kids are out there!"" [CONTACT] Dad's forearm in the gap between the
  door's free edge (x -3.0) and the frame: the door stops at the arm (open clamp so the edge touches the arm box, no overlap).
  Mom behind him. (The gap proof still is not framed yet: see E.)
23 (72.37-75.73) "Ice-cream truck. The door keeps closing. Mia's breathing like a squeaky toy." Truck flashes past; the gap narrows;
  Mia panting close.
24 (76.02-78.38) "We're the last ones outside. Just like Mrs. Dove." Wide from the bank steps = the hook framing repeated (line 0
  lens), only Daniel and Mia on the line, the Ram right behind them.
25 (78.86-81.89) "Its shadow swallows us. It smells like wet wool and rocks." The Ram's shadow covers them (sun behind the Ram);
  close on Daniel's glasses (fov 60).
26 (82.36-85.49) "Ten steps from the door, I see it. The Ram. In the steel." Music cuts. REVEAL = d24_07: Daniel's POV
  P (0.9, 3.0, 167.5) L (0, 4.2, 176), the door refl 0.92 warp 0.25 blur 0; W(26,'Ram'): slow push; first glint allowed here.
27 (86.06-88.62) "Its head is down. Not at us. At the Ram in the door." Close on the reflection (d24_08): the lowered head, eyes on
  its own image.
28 (89.09-92.16) "Rams fight other rams. It's not chasing us. It's chasing the door." Flash cuts 0.3 s each: BOOM (1), the night
  butt (8), the shiny truck with a Ram in its chrome (d24_16, crush 0) then CRUNCH (crush 0 -> 1 over 0.25 s).
29 (92.54-95.74) "And Mr. Platt wipes it shiny every morning. We're standing right in between." Flash: the rag circling. W(29,'We're'):
  the top-down line diagram (d24_19): Ram, Daniel + Mia, door on x 0.
30 (96.22-98.24) "So I break the rule. I don't run inside." Daniel's face, decided (face 30 %); he stops at the steps.
31 (98.43-102.01) "I shove Mia into the alley, jump, and yank down the bank's big striped awning." W(31,'shove'): [CONTACT] Daniel's
  hands on Mia's shoulders, she tumbles east into the alley onto the flat boxes (lands on T24.boxTop(), no sinking).
  W(31,'jump'): he jumps to the rope; W(31,'yank'): [CONTACT] hand on the rope at the cleat; [HAND-OVER] rope end from the cleat to
  his hand; the latch releases.
32 (102.2-104.63) "It slams flat over the door. The other Ram is gone." W(32,'slams'): SET.awning24 0 -> 1 over 0.4 s with the
  bounce settle; THWUMP; no steel visible. Daniel drops onto the platform under the canvas (cower, z 175.45, between canvas and door).
33 (105.01-109.22) "The Ram skids to a stop, nose on the canvas. Sniff. Snort. It walks home." Skid with sparks (eased decel over
  1.2 s); W(33,'nose'): [CONTACT] noseTip on the canvas plane (computed z, d24_09), 0.0-0.02 clearance, Daniel's head 0.2 below
  under the canvas; W(33,'Sniff') / W(33,'Snort'): RAM.sniff, ear flick; W(33,'walks'): turn (0.8 s) and walk home (RAM.walk).
34 (109.79-114.39) "Then I saw it again. From behind the Ram, the door grows huge. Mrs. Dove was just in the way." SECOND LOOK:
  shot 0 replayed from behind the horns: P (0, 9.0, root z - 2) low over the horns, L the door; door refl 0.92 (clear now), the
  reflection grows; W(34,'Mrs'): Dove runs across into the middle, [CONTACT] hooked + flipped (as 1); BOOM on its own reflection.
35 (114.96-118.08) "Next day, we found her on a mountain ledge, eating a banana. Alive." fday. The family climbing the path;
  Mrs. Dove sitting cross-legged on LedgeTop (sit pose on the floor), banana in hand.
36 (118.46-121.27) "Mr. Platt painted the door the dullest brown ever. He loves it." fday. Platt with the roller ([CONTACT] roller
  on the door surface), door paint 0 -> 1 in a wiped band; earbuds; happy face. The awning down beside him.
37 (121.74-124.16) "Now, in this town, nobody polishes the bank door." fdusk. Daniel and Mia walking past the bank; far up at the
  gate the Ram glances at the brown door, yawns, lies down (RAM.yawn, RAM.lie). W(37,'nobody'): the town sign for 1 s (d24_17).

## E. Not done / known (design part)
- The gap shot (22) and the alley tumble (31) have no proof still yet; the harness view 20 (gap) did not frame the people.
- d24_12: a banner pole stands in the lens; move the lens (or the act's lens) off x -3.4.
- The ledge GLB has a lava crack and a flat cliff behind (d24_11): needs a new t24_ledge.
- The truck crush does not read at 540 (d24_15); the shiny truck (d24_16) does not show the Ram in its chrome yet (no Reflector on
  the chrome panel: needs a small Reflector or a cube-camera env map for the 28 flash).
- Mrs. Dove and Mr. Platt are stand-ins (gma, pike). Mia is not placed in the nook (d24_14).
- No clips rendered, no motion checked: everything here is stills.
