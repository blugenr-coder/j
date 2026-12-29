# #23 "Never Look Back": STAGING (design part)

(The #22 staging file it replaces is kept as docs/STAGING_22_ref.md.)
Assets: docs/ASSETS.md. Proof stills: docs/design23/ (section C). Story: /home/user/j/shorts/stories/r12/s23/SCRIPT.md.

## A. Rules for every line
- Cue keys are `W(line,'word')`, never seconds (the Piper placeholder voice will be replaced). A shot starts on a sentence start.
- Grammar #22 + #21 + #15 + #13: the camera is never still (eased drift / push / orbit), crash-ins on the peak words marked PEAK, fov ~85 (60-70 only for the window and the close-ups listed), median shot ~2-2.3 s.
- Captions: one lower-case word only. NO OTHER UI. Copied voices are audio only: SCRIPT.md's "bubbles" are NOT drawn; the beak opening (plus an optional in-world sound-wave ribbon from the beak) shows who speaks.
- Framing: eyes in the top 30-45 % of the frame, named faces 15-35 % of frame height, zoomed-out, heads never cut by the frame edge.
- Every change is eased >= 0.25 s; no limb or prop through a body; feet on floors (`SET.groundFeet` / the nest floor is registered); no extreme R6 head turns (the cast22 head clamp is on: turn the body, not the neck); Daniel ALWAYS has glasses and dark hair.
- CONTACT = a beat with touching bodies / props: measure it (toeSamples / boxes) and hold clearance >= 0. HAND-OVER = a prop changes parent: switch on one frame only with the world matrix kept (no jump).
- Looks: fdusk 0-17 and 36, fsunset 18-32, froom 8-9 (inside), fdusk for the nest 33, fday 35. Luma: day >= 80, dusk / night >= 60 (measured 104-160, see ASSETS.md 5).

## B. Layout plan (town frame `SET.tn(x,y,z)` = world (0,0,-3000) + (x,y,z); x east, -z north/uphill, +z south/downhill)
| Thing | Coordinates |
|---|---|
| Ground | y = gh23(z): 4.5 for z < -16, smoothstep to 0 at z 28, then 0 |
| Square (cobbles) | x -26..26, z -40..-14, y 4.5 |
| Church | (0, 4.5, -60), scale 1.7; tower top / parapet (0, 26.9, -42) |
| Nest | centre (0, 26.9, -42), r 7.0, inner r 5.0, floor y 27.7 |
| Town sign | (-8.8, gh, -11), facing the street |
| Hill road | x -5..5, z -14..28; plinth houses at z -6, 6, 18 (x ±13.7) |
| Banner NEVER LOOK BACK | z 30, y 7.2, poles x ±7.3 |
| Bakery Street road | x -5..5, z 28..122; walks to x ±8.4 (retaining walls) |
| Houses | west lots z 36, 46, 56, 66, 76, 96, 106, 116; east lots z 36, 46, 56, 76, 96, 106, 116; x ±13.7 |
| Bakery | (13.9, 0, 66), ry -PI/2, scale 1.25; shop window centre (10.2, 2.4, 64.9) |
| Mailbox | (7.0, 0.12, 74) |
| Drain covers | x 0, z 33.8 + 6k (k 0..14) up to 117.8 |
| Pike's cover | z 45.8 (Pike stops at z 44.2, front foot over it) |
| Mia's cover | z 57.8 (Mom at the bakery door, z ~66) |
| Zoe's cover | z 87.8 |
| Daniel's turn spot | (0, 0, 104.0); his cover 105.8 (1.8 m ahead in his walking direction = behind his heels once he turns) |
| Net (strung) | x -9.6..9.6, z 90..102, y 7.0, sag 1.2; rooftop crews on the houses at z 96 |
| Net (dropped) | dome over the parrot at (0, 0.05, 96.2); the parrot lies between Daniel (104) and the church |
| Daniel's house | (0, 0, 130), ry PI; his window (1.6, 4.4, 126.5), room floor y 2.33 |
| Lanes | z 86, x ±18.5; turning circle z 121 |

## C. Design proof (all 540x960 stills from `TEST=design23 ... node src/render.js stills 540 960`, page errors 0)
| Still | What it proves |
|---|---|
| docs/design23/hook.jpg | Hook frame (line 0): dusk, the parrot diving down the street at Pike, Pike half-turned at z 44.2, the drain covers in the cobbles, street + houses. Known: the parrot's head is turned away from the lens and the ajar crescent is small; the act must pick a lens where the head and the crescent both read |
| docs/design23/scale_sunset.jpg | True scale: Daniel 2.24 m, the parrot 8.1 m, the worm 14.3 m above the street, at the turn spot, sunset |
| docs/design23/parrot_side.jpg, parrot_front.jpg | Parrot turnaround next to Daniel (day light, neutral) |
| docs/design23/parrot_flight_top.jpg, parrot_dive.jpg | Spread wings (span 25.8 m) and the dive with open talons |
| docs/design23/parrot_head.jpg | The perched head close-up (line 7): beak, eye, face patch |
| docs/design23/grab.jpg | The torso grab (13, 14, 31-32): toes around Pike's torso, measured -0.006 m (box contact) |
| docs/design23/dusk_upstreet.jpg | Main set look 1, dusk up the street to the church + nest, banner readable, DON'T TURN sign |
| docs/design23/sunset_downstreet.jpg | Main set look 2, sunset crossing down the street (18-22) |
| docs/design23/day.jpg | Main set look 3, day (35) with the bakery |
| docs/design23/reveal.jpg | The reveal (27): the worm risen from the open cover behind Daniel's heels, the netted parrot beyond, sunset |
| docs/design23/worm_side.jpg, worm_open.jpg, worm_mouth.jpg | The worm reads as a creature: segmented pale body with saddle and bristles, a round mouth of blocky teeth |
| docs/design23/bedroom_window.jpg | Over Daniel's shoulder out of his bedroom window, straight up the street to the steeple (8-9) |
| docs/design23/nest_inside.jpg | The nest interior on the real tower (33): blankets, loaves, people standing on the lining floor |
| docs/design23/_sheet.jpg | Contact sheet of all of the above |

## D. Per line
Format: ACTION / POSES (R6) / CAMERA / LOOK / CUES. [CONTACT] and [HAND-OVER] marks are the beats that need a measured check.

**0. "In this town, turn when your name is called, and the Parrot takes you."** (HOOK, frame 0 mid-action)
- Action: Pike at (0.35, 0, 44.2), stopped mid-stride and half-turned toward the church; his front foot over cover 45.8, which is AJAR (0.1). The parrot is already diving from the north at about (0, 4-8, 38), wings spread, talons forward. The wife (baker) in the bakery window, small. On "takes" the talons close round Pike's torso and it climbs away; the cover clanks shut (cover23 0.1 -> 0 over 0.25 s). The banner NEVER LOOK BACK is the in-world title: frame it in the first 1.5 s.
- Poses: Pike walk freeze, body turned -1.25, head turned within the clamp, face scared; baker standing at the window, face scared.
- Camera: behind and above the diving parrot's back looking south, P ~tn(-6.6, 8, 31) -> L tn(1.2, 2.4, 48.5), fov 72, pushing in with the dive; on W(0,'takes') a crash-in on the talons. Shot 2: W(0,'turn') can stay in the same move.
- Look fdusk. Cues: W(0,'In') dive already moving; W(0,'called') Pike turned; W(0,'takes') grab + lift; the cover clank on the lift.
- [CONTACT] talons around Pike's torso (toeSamples >= 0). [HAND-OVER] Pike's parent: world -> the parrot's feet at W(0,'takes').

**1. "It's bigger than a bus. It lives on the church steeple."**
- Action: the parrot lands on the tower top next to the nest, huge against the sky. Optional cut-in: a bus-length comparison is NOT used (no bus in town); use the people in the square below for scale.
- Camera: low angle from the square, P ~tn(4, 5.5, -20) looking up at tn(0, 30, -42), fov 85, slow tilt up. Sentence cut on W(1,'It's') (second).
- Look fdusk. Cues: W(1,'bigger') wings fold as it lands (eased 0.4 s); W(1,'lives') the nest framed.

**2. "Mr. Pike heard his wife behind him. "Peter!" He turned. Gone."**
- Action: fast replay from the side: Pike walking south; "Peter!" in his wife's voice from behind (audio; the parrot's beak opens on the steeple in a 0.5 s cut-in); he stops and turns; a whoosh; his briefcase spins on the cobbles at cover 45.8.
- Camera: side tracking at walk speed, P tn(-7, 1.8, z) parallel; W(2,'Peter') cut-in to the beak (fov 60); W(2,'He') back; W(2,'Gone') crash-in on the spinning briefcase.
- Look fdusk. [HAND-OVER] the briefcase leaves his hand at W(2,'Gone') (world matrix kept, then it spins + lands, no sinking).

**3. "So nobody turns around. We walk home like robots."**
- Action: kids walking home down the hill road + Bakery Street, stiff-necked, eyes forward; Daniel and Mia among them (gag).
- Poses: walk with calm:true, arms stiff, faces flat; no head turns.
- Camera: from the front, walking backwards ahead of the group, P at child-eye height, fov 85; W(3,'robots') a small crash-in on Daniel + Mia.
- Look fdusk. Cues: W(3,'So'), W(3,'We').

**4. "Every corner has a DON'T TURN sign. Grandpa wears a neck brace."**
- Action: a red DON'T TURN sign at a corner (the square or the lane corner z 86) fills the frame; then Grandpa in a huge neck brace turning his whole body like a tank to look at something.
- Camera: push on the sign (text must be readable for >= 0.8 s); cut on W(4,'Grandpa'); orbit while he rotates (body ry eased over 1 s, no head turn).
- Look fdusk. Gag.

**5. "I'm Daniel. My sister Mia is seven. Say her name, and her head twitches."**
- Action: Daniel (glasses, blue hoodie) with Mia on the street; a kid behind says "Mia?" (to another Mia); her head twitches; Daniel steadies it with two fingers.
- Camera: two-shot, faces 15-35 % of the frame; W(5,'Mia') reframe to her; W(5,'twitches') crash-in.
- Poses: Mia head twitch (small yaw, within the clamp, 0.25 s each way); Daniel arm up, two fingers on her temple.
- [CONTACT] Daniel's fingers on Mia's head: the hand stops at the head surface (no penetration).

**6. "Grandpa says parrots copy voices. This one hears the whole town."**
- Action: Grandpa, finger raised; cut-in of the parrot on the steeple with in-world sound-wave ribbons flowing up to it from all over town.
- Camera: Grandpa medium; W(6,'This') wide from above the square, the ribbons converging on the tower top.
- Look fdusk.

**7. "It sits on the steeple all day, staring down. Choosing."**
- Action: close-up of the parrot perched on the parapet, head angled DOWN at the street (at the cobbles, not at people: the CLUE); one eye narrows on W(7,'Choosing').
- Camera: P ~tn(5.5, 33, -36) looking at the head, fov 60, slow push; see docs/design23/parrot_head.jpg (built at street level; the act places it on the tower).
- Poses: parrot pitch 0.32, neck [0.35, 0], head [0.6, 0.2, 0], eye L 0.5 at 'Choosing'.

**8. "From my window, I watched my classmate Zoe walk home."**
- Action: Daniel at his bedroom window (house at z 130, room floor y 2.33); down the street Zoe (purple hoodie, pink backpack) walks south toward cover 87.8.
- Camera: over Daniel's shoulder, P = Win23 + (0.05, 0.45, 2.95), L = Win23 + (0.1, -0.4, -30), fov 62 (docs/design23/bedroom_window.jpg); W(8,'Zoe') a snap zoom down the street to her (fov 25).
- Look froom inside / fdusk outside. Daniel's back of head at the frame bottom, never cut at the top.

**9. "Its beak opened, and her dad's voice came out. "Zoe! Dinner!""**
- Action: wide from the window up to the steeple: the beak opens wide (beak 1.0) on W(9,'opened'); "Zoe! Dinner!" in her dad's voice.
- Camera: W(9,'Its') snap zoom to the steeple from the window (fov 20); W(9,'Zoe') cut back to Zoe in the street.
- Cue: W(9,'Dinner') Zoe slows.

**10. "She turned. Wings. Talons. Its claws hit the ground so hard, sparks flew."**
- Action: Zoe stops and turns at z 86.5 (cover 87.8 one step ahead, ajar); wings and talons fill the frame; the talons hit the cobbles ON the cover: SPARKS + CLANG (the cover shuts).
- Camera: W(10,'She') street level; W(10,'Wings') PEAK crash-in; W(10,'Talons') PEAK; W(10,'sparks') low close on the iron disc.
- [CONTACT] talons on the cover (claw tips at the lid top, no sinking). [CONTACT] grab of Zoe's torso.

**11. "Her backpack hit the street. Nobody ever comes back."**
- Action: the pink backpack drops on the cobbles beside cover 87.8; the street is empty.
- Camera: low close on the backpack landing; W(11,'Nobody') pull back, wide and empty, the steeple far up the street.
- [HAND-OVER] the backpack leaves Zoe at the lift (world matrix kept), falls, lands flat (no float / sink).

**12. "Then, walking home, Mia heard Mom behind us. "Mia! Cookies!""**
- Action: Daniel and Mia walking south past z 50; "Mia! Cookies!" in Mom's voice from BEHIND (the steeple). Ahead, Mom stands at the bakery door (z ~66) with a bread bag: it reads as "it copies".
- Camera: from the front walking backwards; W(12,'Mia') second shot shows Mom ahead in the same frame (proof the voice is fake).
- Look fdusk.

**13. "She spun around. I grabbed her hand. CLANG! Talons."**
- Action: Mia spins at z 56.5 (cover 57.8 ajar one step ahead); Daniel grabs her hand; the talons slam the cobbles in front of them on the cover: CLANG (ajar -> shut).
- Camera: W(13,'She') medium; W(13,'grabbed') close on the hands; W(13,'CLANG') PEAK crash-in on the cover with sparks.
- [CONTACT] Daniel's hand holds Mia's hand (hand-to-hand, measured). [CONTACT] talons on the cover. [CONTACT] talons around Mia's torso.

**14. "It almost took me too. I kept her shoe. Just her shoe."**
- Action: Daniel lifted off his feet for a second (still holding Mia's hand), then drops; he lands holding one small yellow shoe.
- Camera: W(14,'It') wide, him lifted ~1 m; W(14,'kept') close on the shoe in his hand.
- [HAND-OVER] the shoe: Mia's foot -> Daniel's hand as their hands slip apart. Feet back on the ground (no sink) on landing.

**15. "The parrot carried my little sister up into its nest."**
- Action: Daniel's POV up the street: the parrot flying Mia up to the steeple nest.
- Camera: POV from Daniel's eye height at z 58 looking north, slow tilt up; fov 70.

**16. "Grandpa grabbed a fishing net. "At sunset, we catch it. We need bait.""**
- Action: Grandpa rips a fishing net off a wall; townsfolk with brooms gather.
- Camera: W(16,'Grandpa') medium on the rip; W(16,'At') group shot; W(16,'bait') push on Grandpa.
- [HAND-OVER] the net: wall -> Grandpa's hands.

**17. "I said, "Me. If it takes me, I'm going where Mia is.""**
- Action: Daniel steps forward, the shoe in his hoodie pocket, and points at himself.
- Camera: W(17,'Me') crash-in on Daniel; faces 15-35 %.
- [CONTACT] the finger to his chest. The shoe visible in the pocket (attached to the torso).

**18. "Sunset. I walk down Bakery Street alone. The town hides on the rooftops with the net."**
- Action: Daniel alone walking south down the middle of the street from z ~70; up on the two rooftops at z 96, the town lies flat with the net strung between them.
- Camera: W(18,'Sunset') wide high behind him (docs/design23/sunset_downstreet.jpg); W(18,'The') tilt up to the rooftops and the net.
- Look fsunset. Keep cover 105.8 in frame but CLOSED in 18-22.

**19. "Bakery. Mailbox. DON'T TURN sign. Keep walking."**
- Action: present-tense count: he passes the bakery (66), the mailbox (74), the DON'T TURN sign at the lane corner (z 86); covers pass under his feet.
- Camera: three quick tracking shots, each cut on the word: W(19,'Bakery'), W(19,'Mailbox'), W(19,'DON'T'); W(19,'Keep') low behind his sneakers.

**20. "My legs shake so hard the street feels like it's shaking."**
- Action: close-up of his sneakers; the cobbles tremble; tiny dust puffs; his knees knock (it reads as fear). PLANT: the rumble is the worm.
- Camera: ground level, fov 60, a small shake (eased, no snaps). Daniel at z ~102.

**21. "Then, right behind me: "Daniel! Help!" Mia's voice."**
- Action: behind him, up at the steeple, the beak opens: "Daniel! Help!" in Mia's voice. Daniel stops at the turn spot (0, 0, 104).
- Camera: W(21,'Then') on Daniel from the front; W(21,'Daniel') cut-in to the beak opening on the tower (fov 50).

**22. "Everything in me screams don't turn. I turn."**
- Action: Daniel stops, eyes squeezed shut, then turns around on purpose (body ry 0 -> PI eased over ~0.8 s, the feet step round) to face the church.
- Camera: W(22,'Everything') close on his face (glasses); W(22,'I') orbit with the turn.

**23. "The parrot drops off the steeple, straight at me."**
- Action: the parrot drops off the tower and dives down the street straight at him.
- Camera: over Daniel's shoulder looking north as it grows; W(23,'straight') PEAK crash-in.

**24. "The net falls. CRASH! "GOT IT!""**
- Action: the net drops from the rooftops (rigid, as one piece: SET.net23 sag 1.2 -> dome 4.6) onto the parrot at (0, 0, 96.2), between Daniel and the church. Townsfolk shout "GOT IT!".
- Camera: W(24,'net') high from a rooftop; W(24,'CRASH') PEAK impact; W(24,'GOT') rooftop crew.
- [CONTACT] the net lies on the parrot (no rope through the body: the dome + lumps sit above its box; measure).

**25. "Everyone cheers. But it's still clawing through the net, reaching for me."**
- Action: rooftops cheering; the parrot screeching, one claw pushing through the net toward Daniel's chest; Daniel stumbles back (toward the cover at 105.8).
- Camera: W(25,'But') low, the claw toward the lens; must read as an ATTACK: fast claw (0.25-0.35 s), Daniel stumbles.
- [CONTACT] the claw passes through a net cell (a gap, not through rope); Daniel's heels stop before the cover rim.

**26. "Then, right behind my heels, a drain cover slides open."**
- Action: music cuts; low angle at cobble level: right behind Daniel's heels, cover 105.8 slides aside (cover23 0 -> 1 over ~1 s, eased).
- Camera: cobble level, P ~tn(1.5, 0.3, 108.5) looking at the heels and the cover, fov 60.

**27. "A giant white worm rises out. All mouth. Bigger than the parrot."** (REVEAL)
- Action: the worm rises straight up out of the hole (rise 0 -> 1 over ~1.5 s), towering over Daniel and the netted parrot; its round toothy mouth opens on W(27,'mouth').
- Camera: P ~tn(6.8, 1.3, 111.5) -> L tn(-0.6, 5.6, 99.5), fov 85, tilting up with the rise (docs/design23/reveal.jpg); W(27,'Bigger') wide with the parrot in frame for the comparison.
- Look fsunset.

**28. "The street WAS shaking. If it hadn't called me, I'd have stepped in."**
- Action: quick flashback (0.5 s) of the shaking sneakers (20); then the hole one step from where he stopped.
- Camera: W(28,'The') flash; W(28,'If') top-down on the open hole and his feet.

**29. "The parrot isn't reaching to grab me. It's reaching to save me."**
- Action: close-up of the parrot's claw, open, reaching, not grabbing; Daniel's eyes widen behind his glasses.
- Camera: W(29,'The') claw close; W(29,'save') Daniel close (glasses visible).

**30. "It only calls people one step from that worm. Your name stops you. Then it lifts you out."**
- Action: FLASH cuts 0.3 s each: Pike's foot over the ajar cover (0); sparks off the iron disc (10); CLANG at Mia's feet (13).
- Camera: reuse the 0 / 10 / 13 lenses, desaturated (SET.desatWorld); cuts on W(30,'It'), W(30,'Your'), W(30,'Then').

**31. "The worm lunges. I don't run. I yank up the net and grab that claw."**
- Action: the worm lunges down (aim at Daniel, bend 0.5); Daniel runs TOWARD the parrot, lifts the edge of the net with both arms and grabs the claw.
- Camera: W(31,'worm') PEAK; W(31,'I') tracking with him; W(31,'grab') close on hand + claw.
- [CONTACT] both hands on the net edge (net23 lift drives the edge to the hands). [CONTACT] hand around the claw. [HAND-OVER] Daniel's parent: world -> the parrot's foot at W(31,'grab').

**32. "WHOOSH. We fly up. The worm bites the air under my sneakers."**
- Action: the parrot bursts out from under the net (net slides off, rigid) and climbs; the worm's mouth snaps shut right under Daniel's dangling sneakers (gap >= 0.3 m); it sinks back down (rise 1 -> 0) and the cover stays open.
- Camera: W(32,'WHOOSH') low wide; W(32,'bites') close under the sneakers, the teeth closing.
- [CONTACT] Daniel hangs from the claw (hand on toe, measured); no tooth through a shoe.

**33. "Up in the nest: Mia! Zoe! Mr. Pike! All alive. It's a bird. It couldn't get us down."**
- Action: the nest on the tower: Mia jumps up, Zoe, Mr. Pike and three others on blanket blocks among loaves, all alive (T23.nestInside visible).
- Camera: W(33,'Up') high orbit over the rim; W(33,'Mia') / W(33,'Zoe') / W(33,'Mr.') quick reframes on each face; W(33,'bird') wide (docs/design23/nest_inside.jpg).
- Look fdusk. Feet on the lining floor (registered).

**34. "Then I saw it again. The first night: Mr. Pike's next step, over an open drain."**
- Action: SECOND LOOK: shot 0 replays from OVERHEAD (the steeple's view): Pike walking; the cover slides open one step ahead; the worm's mouth rises; the parrot calls, Pike stops, talons lift him; the worm snaps on air; the cover clanks down.
- Camera: top-down from ~tn(0, 30, 44); W(34,'next') push to the drain.
- Look fdusk, slightly desaturated.

**35. "Now the drains are bolted, and the baker saves the Parrot the best bread."**
- Action: daylight; iron bars bolted over every cover; the baker holds up the biggest loaf to the parrot perched on a low roof (the bakery roof); Pike next to his wife.
- Camera: W(35,'Now') low on a barred cover; W(35,'baker') wide (docs/design23/day.jpg area).
- Look fday. [HAND-OVER] the loaf: baker's hands -> the parrot's beak.

**36. "Now, in this town, when the Parrot calls your name, you turn around and wave."**
- Action: dusk; Daniel and Mia walk home; "Daniel!" from the steeple; they turn around and wave up at the parrot. The painted TOWN SIGN shows for ~1 s inside the line (SET.townSign23(1)).
- Camera: W(36,'Now') behind them walking; W(36,'calls') the sign; W(36,'wave') wide from behind the parrot on the tower down to the two waving.
- Look fdusk. Turns eased over ~0.6 s (body, not neck).

## E. Not done / known (design part)
- The hook still shows the parrot from behind with its head turned away; the act needs the head + the ajar crescent to read.
- Grab clearance measured on boxes is -0.006 m (touching); the act must re-measure on mesh samples and hold >= 0.
- fsunset is too close to fdusk; the bedroom lamp cord shows at the top of bedroom_window.jpg; the iron bars (35) are not built; Pike and Zoe have no rigs.
