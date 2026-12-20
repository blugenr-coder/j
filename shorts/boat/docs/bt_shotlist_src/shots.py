# Shot list data for video #5 "Dad's New Boat" (docs/bt_shotlist.md). One tuple per sub-shot:
# (line 1-based, cut word ('w' or 'w#1'), framing, cls, cam, who does what, faces, set, sound, flags)
# cls: creep npush dolly pull bigpull arc follow orbit insert scale static
# flags: M = visible body/crowd/prop motion; F = a face beat (quote or face change) shown 3/4-front MS or closer;
#        H = hero (Daniel) in frame; T = text insert; K = key-MCU lens 55; S = shake (peril); L = low angle allowed (threat/scale)
S = []
def s(*a): S.append(a)

# ---- HOOK + RULE ------------------------------------------------------------------------------------------------------------
s(1, 'In', 'WIDE aerial, high 3/4: grey cliff town, toy houses, the harbor and its boats, dark sea', 'npush',
  "{mv:'npush', L:[harbor], a:-25, e:30, r:26}", 'boats bob at their moorings; tiny townsfolk walk the quay (crowd walk 4.6 u/s); gulls cross', '-', 'TOWN', 'gulls, water slap (boats)', 'M')
s(1, 'every', 'MS-FULL, eye level: the Picking-Day bell post on the quay, an old fisherman beside it', 'arc',
  "{mv:'arc', L:[bell chest], a:20, e:6, r:4.6, pan:+8, roll:+6}", 'the old fisherman (fishers crowd, av_crowd_15) PULLS the bell rope twice (0.3 s snaps); townsfolk WALK past behind toward the dock', 'fisherman c_stern', 'TOWN', 'bell clang x2 (bell in frame)', 'M')
s(1, 'throw', 'MS, eye level from the dock end: fish1 + fish2 side by side, arms out over the edge (Daniel NOT shown)', 'creep',
  "{mv:'push', L:[mid chest], a:-15, e:6, r:4.4, push:.08}", 'fish1 + fish2 SWING their arms forward and release (one 0.27 s linear swing, then hold), an empty dock edge in front of them', 'fish1 c_stern, fish2 c_stern', 'DOCK', 'whoosh (arms)', 'M')
s(1, 'into', 'WIDE high (e 40) over the black water off the dock end', 'creep',
  "{mv:'push', L:[splash], a:0, e:40, r:7, push:.07}", 'a white splash ring opens on the black water; far below, the giant dark shape slides past (low contrast)', '-', 'WATER', 'splash (in frame)', 'M')
s(2, 'That', 'OVERHEAD top-down: four little fishing boats on dark water', 'orbit',
  "{mv:'orbit', L:[boats], e:84, r:16, pan:10}", 'a dark shape BIGGER than the boats glides under them, left to right (1.5 u/s)', '-', 'TOWN', 'low drone layer enters', 'M')
s(2, 'monster', 'WIDE at water level (e 3), the shape rising under the lens', 'creep',
  "{mv:'push', L:[shape], a:30, e:3, r:5, push:.08, fg:'threat', low:true}", 'the creature back slides past just under the surface; foam strips part', '-', 'WATER', 'deep whoomp (the shape)', 'M L')
s(2, 'boats', 'MS 3/4 front: an old fisherman in a rowboat', 'arc',
  "{mv:'arc', L:[fisher chest], a:-25, e:8, r:4.2, pan:-8, roll:-6}", 'the rowboat rocks once as the shape passes; on "alone" he lets his shoulders drop and goes back to his net (one 0.25 s pose change)', 'fisherman c_shock -> c_neutral on "alone"', 'TOWN', 'creak (rowboat)', 'M F')
s(3, 'This', 'WIDE, high 3/4: the dock on Picking Day, crowd packed, bunting', 'npush',
  "{mv:'npush', L:[dan], a:15, e:18, r:11}", 'the crowd STEPS BACK in one ring (crowd part, 0.4 s): a gap opens around one small blue figure', 'crowd c_neutral', 'DOCK', 'crowd shuffle', 'M H')
s(3, 'it', 'MS knees-up -> MCU, Daniel 3/4 front, crowd heads soft behind', 'dolly',
  "{mv:'dolly', L:[dan neck], a:-15, e:5, r:4.2, push:.45, who:'dan'}", 'Daniel stands alone, ARMS DOWN, looks left then right (two 1-frame head snaps <=0.4 rad)', 'Daniel dn_worried, snap dn_c_shock on "me"', 'DOCK', 'bed drops a layer', 'M F H')
s(4, 'And', 'MS knees-up, Daniel 3/4 front at his bedroom window (night), the window frame at the edge', 'creep',
  "{mv:'push', L:[dan neck], a:-30, e:6, r:4.0, push:.07}", 'Daniel KNEELS on the bed under the window and looks down and out (one 0.3 s tween, hold)', 'Daniel dn_worried', 'HOME-bed', 'night crickets / far waves', 'M F H')
s(4, 'who', 'WIDE from the window height: the harbor at night, one lamp pool on the slip', 'npush',
  "{mv:'npush', L:[tarp boat], a:180, e:22, r:12}", 'below, the boat under the big tarp; Dad (yellow coat) CLIMBS the ladder with a lantern (climb cycle)', '-', 'HARBOR', 'ladder creak (far)', 'M')
s(5, 'Everybody', 'WIDE, eye level, the quay in the morning: boats, nets, crates', 'npush',
  "{mv:'npush', L:[quay], a:20, e:10, r:10}", 'fishermen (fishers crowd) WALK the quay carrying crates; boats rock', '-', 'HARBOR', 'gulls, footsteps', 'M')
s(5, 'fishes', 'MS-FULL 3/4: one fisherman on a boat deck', 'creep',
  "{mv:'push', L:[fisher chest], a:25, e:8, r:4.5, push:.08}", 'he HAULS a net up hand over hand (arm cycle 0.4 s), fish flop in it', 'fisherman c_grin', 'HARBOR', 'net drip, fish flop', 'M')
s(5, 'My', 'MS knees-up, Dad 3/4 front on his OLD wooden boat (patched, brown)', 'arc',
  "{mv:'arc', L:[dad neck], a:-20, e:6, r:4.6, pan:+8, roll:+6}", 'Dad WAVES at the lens (arm raise 0.2 s, 2 waves at 0.5 s)', 'Dad c_joy', 'HARBOR', 'boat creak', 'M F')
s(6, 'But', 'WIDE, winter storm (cold look): the old boat pitching toward black rocks', 'follow',
  "{mv:'truck', path:boatPath, a:-90, r:9}", 'the old boat PITCHES through waves (hull roll 0.25 rad at 1 Hz); Dad at the tiller leans', 'Dad c_worried', 'HARBOR', 'wind, waves (sea in frame)', 'M')
s(6, 'hit', 'WIDE, eye level from the rocks', 'creep',
  "{mv:'push', L:[bow], a:30, e:6, r:9, push:.09, shake:.6}", 'the bow SLAMS the rocks: the boat stops dead and tips 20 deg in 0.15 s, Dad jolts forward', 'Dad c_worried (too small to read a swap)', 'HARBOR', 'crack + crunch (hull on rocks)', 'M S')
s(6, 'broke', 'FULL, Dad standing in the surf beside the two halves', 'pull',
  "{mv:'pull', L:[dad chest], a:-10, e:8, r:5, push:-.10}", 'the two halves sit split on the rocks; Dad stands in the surf, arms hanging, then drops his head (0.2 s)', 'Dad c_sad', 'HARBOR', 'surf', 'M F')
s(7, 'We', 'MS two-shot, kitchen (night): Dad seated 3/4 front, Mom standing behind him', 'creep',
  "{mv:'push', L:[dad neck], a:-20, e:8, r:4.0, push:.07}", 'Dad SHAKES his head once (0.25 s each way) and talks; ONE held gesture: both hands open on the table', 'Dad c_sad (flaps c_sad/c_sad_open on the quote); Mom sad', 'HOME-kitchen', '-', 'M F')
s(7, 'And', 'MS two-shot reversed, Dad 3/4 front, Mom behind his shoulder', 'arc',
  "{mv:'arc', L:[dad neck], a:20, e:8, r:4.2, pan:-8, roll:-6}", 'Dad flips an empty wallet open toward Mom (0.2 s, hold); Mom looks DOWN (head 0.3 rad)', 'Dad c_sad (flaps); Mom c_sad', 'HOME-kitchen', 'wallet flap', 'M F')
# ---- SET-UP: the night, the morning, the tarp ------------------------------------------------------------------------------
s(8, 'The', 'WIDE, night (navy, warm lamps): the dock being dressed for Picking Day', 'npush',
  "{mv:'npush', L:[dock], a:-30, e:12, r:12}", 'two townsfolk HANG bunting on the banner poles (arms up, step along); the empty mayor crate in the middle', '-', 'HARBOR', 'hammer taps (in frame)', 'M')
s(8, 'my', 'FULL, Daniel\'s bedroom (night): the door at frame right, bed at left', 'creep',
  "{mv:'push', L:[mia chest], a:-25, e:10, r:4.6, push:.08}", 'the door swings open (0.3 s); Mia (pyjamas) WALKS in on tiptoe toward the bed (walk 4.6 x 0.7)', 'Mia worried', 'HOME-bed', 'door creak (door in frame)', 'M F')
s(8, 'climbed', 'MS high 3/4 (e 22) over the bed', 'arc',
  "{mv:'arc', L:[bed head], a:30, e:22, r:4.4, pan:+8, roll:+6}", 'Mia CLIMBS onto the bed (knee up, 0.3 s) and slides under the blanket beside Daniel; Daniel, lying, turns his head to her', 'Mia worried; Daniel dn_c_neutral -> dn_worried on "bed"', 'HOME-bed', 'blanket rustle', 'M F H')
s(9, 'She\'s', 'MS, Mia 3/4 front in bed, holding the blanket edge', 'creep',
  "{mv:'push', L:[mia neck], a:-15, e:10, r:3.8, push:.07}", 'Mia pulls the blanket up to her chin (0.25 s, hold)', 'Mia worried', 'HOME-bed', '-', 'M F')
s(9, 'and', 'MS tighter (head ~13%), Mia front', 'npush',
  "{mv:'npush', L:[mia neck], a:-5, e:8, r:3.4}", 'Mia SHIVERS (torso yaw +/-0.03 rad at 8 Hz, the only layer)', 'Mia c_worried_open on "shaking"', 'HOME-bed', 'wind on the window', 'M F')
s(10, 'What', 'OTS: Daniel\'s shoulder at frame left edge, Mia 3/4 front, moonlight from the window', 'creep',
  "{mv:'ots', fg:[dan head], L:[mia face], push:.07}", 'Mia whispers; one held gesture: she grips Daniel\'s sleeve', 'Mia c_worried (flaps c_worried/c_worried_open on the quote)', 'HOME-bed', '-', 'F H')
s(11, 'Then', 'MS two-shot, high 3/4 (e 20), both in bed', 'arc',
  "{mv:'arc', L:[pair], a:-30, e:20, r:4.4, pan:-8, roll:-6}", 'Daniel puts his arm round Mia\'s shoulder (reach 0.25 s, hand ON her shoulder box), talks; Mia leans in (0.25 s)', 'Daniel dn_happy (flaps dn_happy/dn_grin on the quote); Mia worried -> c_neutral on "you"', 'HOME-bed', '-', 'M F H')
s(12, 'In', 'WIDE, kitchen morning (interiorDay): table, window on the harbor, stove', 'follow',
  "{mv:'truck', path:danKitchen, a:90, e:10, r:5.5}", 'Daniel WALKS in from the hall and SITS at the table (walk, then sit 0.3 s)', 'Daniel dn_c_neutral', 'HOME-kitchen', 'chair scrape', 'M H')
s(12, 'Mom', 'MS 3/4, Mom at the stove, her back half to Daniel', 'creep',
  "{mv:'push', L:[mom neck], a:35, e:8, r:4.2, push:.07}", 'Mom FLIPS a pancake (pan jerk 0.15 s, the pancake flips in the air, lands)', 'Mom c_sad', 'HOME-kitchen', 'sizzle (pan in frame)', 'M F')
s(12, 'pancakes', 'MS, Daniel at the table 3/4 front, the plate low in frame', 'creep',
  "{mv:'push', L:[dan neck], a:-15, e:12, r:4.0, push:.07}", 'Mom\'s arm SLIDES a tall pancake stack in front of him (0.3 s); he sits up', 'Daniel dn_happy', 'HOME-kitchen', 'plate on wood', 'M F H')
s(13, 'But', 'LOCKED two-shot (the planted framing, reused in line 34): Daniel seated left, Mom standing right, window behind her', 'creep',
  "{mv:'push', L:[mid], a:0, e:10, r:5.2, push:.06}", 'Daniel looks UP at Mom (head 0.3 rad); on "look" Mom TURNS her whole body to the window (0.4 s linear)', 'Daniel dn_c_neutral; Mom c_sad', 'HOME-kitchen', '-', 'M F H')
s(13, 'Not', 'MCU Mom at the window, face 3/4 to the lens (key MCU, fov 55)', 'creep',
  "{mv:'push', L:[mom face], a:-35, e:5, r:2.6, fov:55, push:.06}", 'Mom stands still, eyes down; she does not turn back', 'Mom c_sad', 'HOME-kitchen', '-', 'F K')
s(14, 'Dad', 'MS, Daniel 3/4 front at the table, Dad\'s empty chair and empty coat hook in the foreground edge', 'pull',
  "{mv:'pull', L:[dan neck], a:20, e:10, r:4.4, push:-.08}", 'Daniel turns his head to the empty chair (1 frame)', 'Daniel dn_worried', 'HOME-kitchen', 'clock tick (clock in frame)', 'F H')
s(15, 'I', 'FULL, Daniel walking down the harbor slip toward the lens (morning, grey)', 'follow',
  "{mv:'follow', path:danSlip, a:180, e:8, r:5.5, lead:true}", 'Daniel WALKS (4.6 x 0.8 u/s) down the slip, the boat yard behind', 'Daniel dn_c_neutral', 'HARBOR', 'footsteps on planks', 'M H')
s(15, 'painting', 'MS, Dad 3/4 front on the ladder at chest height, brush in his fist', 'creep',
  "{mv:'push', L:[dad neck], a:-30, e:5, r:4.2, push:.08}", 'Dad PAINTS (two brush strokes, 0.3 s each); paint can hooked on the ladder', 'Dad c_joy', 'HARBOR', 'brush strokes', 'M F')
s(15, 'big', 'WIDE: the new boat under a huge blue tarp (dull mid-blue, not Daniel\'s), ladder, paint can', 'npush',
  "{mv:'npush', L:[tarp], a:25, e:12, r:11}", 'the tarp corners flap in the wind (Cloth tarp, 2 corners at 1.2 Hz); Dad small on the ladder', '-', 'HARBOR', 'tarp flap (in frame)', 'M')
s(16, 'When', 'MS, Dad on the ladder 3/4 front, Daniel small at frame left foot', 'creep',
  "{mv:'push', L:[dad neck], a:-20, e:5, r:4.6, push:.08}", 'Dad TURNS his upper body to Daniel (0.3 s) and freezes mid-stroke', 'Dad c_joy -> c_shock on "saw"; Daniel dn_c_neutral', 'HARBOR', '-', 'M F H')
s(16, 'he#1', 'FULL, the boat side, Dad + ladder whole in frame', 'arc',
  "{mv:'arc', L:[dad chest], a:25, e:8, r:6, pan:+8, roll:+6}", 'Dad YANKS the tarp down over the fresh paint (arm pull 0.15 s, tarp drop 0.3 s), climbs down two rungs and stands in front of it, arms out', 'Dad c_worried -> c_neutral (fake calm) on "fast"', 'HARBOR', 'tarp whump', 'M F')
# ---- PICKING DAY ------------------------------------------------------------------------------------------------------------
s(17, 'At', 'MS-FULL: the bell post (same framing as shot 2)', 'arc',
  "{mv:'arc', L:[bell chest], a:20, e:6, r:4.6, pan:-8, roll:-6}", 'the old fisherman PULLS the bell rope twice', 'fisherman c_stern', 'HARBOR', 'bell clang x2', 'M')
s(17, 'whole', 'WIDE high: the dock filling with the whole town, bunting overhead, dark sea behind', 'npush',
  "{mv:'npush', L:[dock mid], a:15, e:30, r:14}", 'the crowd WALKS onto the dock (4.6 u/s, one direction) and fills it', 'crowd c_neutral', 'DOCK', 'crowd footsteps, murmur', 'M')
s(18, 'The', 'MS knees-up, the mayor on his crate, 3/4 front, eye level to his chest', 'creep',
  "{mv:'push', L:[mayor neck], a:-15, e:4, r:4.6, push:.08}", 'the mayor RAISES the bowl over his head with both arms (0.25 s, hold)', 'mayor c_stern', 'DOCK', 'crowd hush', 'M F')
s(18, 'bowl', 'INSERT, high (e 35): the wide silver-plastic bowl heaped with folded white paper names', 'insert',
  "{mv:'insert', prop:'bowl', a:0, e:35}", 'the bowl turns slightly in his hands (0.1 rad)', '-', 'DOCK', 'paper rustle', 'M')
s(19, 'But', 'MS, the mayor 3/4 front, bowl at his chest in the left arm, right hand down', 'creep',
  "{mv:'push', L:[mayor neck], a:20, e:5, r:4.4, push:.07}", 'the mayor scans the crowd (body turn 0.4 s, 25 deg); his right hand stays down', 'mayor c_sus', 'DOCK', '-', 'M F')
s(19, 'hand', 'INSERT (planted framing, reused in 32): the bowl rim and the mayor\'s hand beside it', 'insert',
  "{mv:'insert', prop:'bowl+hand', a:-20, e:20}", 'the hand hovers by the rim, then drops away (0.2 s); the papers are untouched', '-', 'DOCK', '-', 'M')
s(20, 'He', 'MS, the mayor 3/4 front', 'creep',
  "{mv:'push', L:[mayor neck], a:-10, e:4, r:4.2, push:.07}", 'the mayor\'s head SNAPS to the lens-side (1 frame), then his body follows (0.3 s)', 'mayor c_stern', 'DOCK', '-', 'M F')
s(20, 'right', 'MS knees-up, Daniel 3/4 front in the crowd gap', 'npush',
  "{mv:'npush', L:[dan neck], a:15, e:5, r:4.4}", 'Daniel FREEZES (one 0.1 s flinch, then dead still)', 'Daniel dn_c_neutral -> dn_c_shock on "me"', 'DOCK', '-', 'F H')
s(20, 'Daniel', 'MS, the mayor 3/4 front, crowd behind him', 'arc',
  "{mv:'arc', L:[mayor neck], a:-20, e:5, r:4.6, pan:+8, roll:+6}", 'the mayor POINTS (0.15 s, held) and says the name; the crowd behind TURNS to look (crowd look, 1 frame each, +/-0.1 s)', 'mayor c_stern (flaps c_stern/c_angry_open on "Daniel"); crowd c_shock', 'DOCK', 'crowd gasp', 'M F')
s(21, 'Mia', 'MS, Mia (coral jacket) 3/4 front at the crowd edge', 'npush',
  "{mv:'npush', L:[mia neck], a:-15, e:6, r:3.6}", 'Mia SCREAMS, arms straight down at her sides, rising on her toes (0.1 s)', 'Mia c_scream on "screamed"', 'DOCK', 'scream (Mia)', 'M F')
s(21, 'She', 'MS three-shot 3/4 high: the guard holding Daniel\'s arm, Mia at the guard', 'arc',
  "{mv:'arc', L:[guard arm], a:25, e:12, r:4.6, pan:-8, roll:-6}", 'the guard GRABS Daniel\'s arm (IX grab); Mia lunges and BITES the guard\'s forearm (head to the arm in 0.12 s)', 'guard c_stern -> c_squeeze_open on "bit"; Mia c_furious; Daniel dn_c_terror', 'DOCK', 'yelp (guard)', 'M F H')
s(21, 'who', 'MS, the guard 3/4 front, Daniel in his grip', 'creep',
  "{mv:'push', L:[guard neck], a:-20, e:6, r:4.4, push:.08}", 'the guard SHAKES the bitten hand (2 shakes) but keeps the other hand locked on Daniel; Mia is pulled back by a townsman', 'guard c_angry; Daniel dn_c_terror', 'DOCK', 'scuffle', 'M F H')
s(22, 'I', 'MS knees-up, Daniel 3/4 front, held by the arm', 'creep',
  "{mv:'push', L:[dan neck], a:15, e:5, r:4.2, push:.08}", 'Daniel TURNS his whole body toward Mom (0.4 s linear)', 'Daniel dn_c_terror -> dn_worried on "Mom"', 'DOCK', '-', 'M F H')
s(23, 'I\'m', 'MCU Mom in the crowd, eyes down (key MCU, fov 55); Dad beside her, looking away at the boat', 'creep',
  "{mv:'push', L:[mom face], a:-10, e:4, r:2.6, fov:55, push:.06}", 'Mom says it without lifting her eyes; one held gesture: hands clasped', 'Mom c_sad (flaps c_sad/c_sad_open); Dad c_neutral', 'DOCK', 'bed thins', 'F K')
s(24, 'Two', 'MS 3/4 high (e 15): fish1 + fish2 step in on both sides of Daniel', 'arc',
  "{mv:'arc', L:[dan chest], a:-30, e:15, r:4.8, pan:+8, roll:+6}", 'fish1 GRABS his arms, fish2 GRABS his legs (two IX grabs, 0.15 s apart)', 'fish1 + fish2 c_stern; Daniel dn_c_terror', 'DOCK', 'boots on planks', 'M F H')
s(24, 'arms', 'FULL, side 3/4: the two men lift Daniel flat between them', 'creep',
  "{mv:'push', L:[dan chest], a:70, e:10, r:5.4, push:.08}", 'they LIFT him to waist height (0.3 s): fish1 at the shoulders, fish2 at the knees, Daniel horizontal and kicking (legs 3 Hz)', 'Daniel dn_scream', 'DOCK', 'grunt', 'M F H')
s(24, 'swung', 'WIDE from a moored boat, eye level: the dock edge, the black water in front', 'npush',
  "{mv:'npush', L:[dan], a:-150, e:6, r:7}", 'the men SWING him back and forth over the edge (0.5 s period), the crowd behind watching', 'Daniel dn_scream; crowd c_neutral', 'DOCK', 'whoosh x2', 'M H')
s(25, 'One', 'MS, the two fishermen 3/4 front, Daniel between them', 'creep',
  "{mv:'push', L:[pair heads], a:-20, e:8, r:4.8, push:.10}", 'swing one, swing two (0.37 s each)', 'fish1 c_stern (flaps on the count: c_stern/c_angry_open); fish2 c_stern held (his beard covers the mouth: no flaps)', 'DOCK', 'whoosh', 'M F H')
s(25, 'three', 'WIDE from the water: the dock edge, the crowd above', 'creep',
  "{mv:'push', L:[dan], a:180, e:8, r:7, push:.09}", 'they LET GO: Daniel flies off the edge (0.27 s linear flight, T arms), crowd still', 'Daniel dn_scream', 'DOCK', 'whoosh', 'M H')
s(26, 'My', 'MS mid-air against the grey sky, the camera falling with him', 'follow',
  "{mv:'follow', path:danFall, a:20, e:5, r:4.6}", 'Daniel FALLS (MV.fall, arms up); on "glasses" the 3D glasses (bt_glasses) fly off his face and tumble out of frame; from here his face set has NO glasses', 'Daniel dn_scream -> c_scream on "flew" (glasses gone)', 'WATER', 'wind rush', 'M F H')
s(26, 'hit', 'WIDE high (e 40), same framing as shot 4', 'creep',
  "{mv:'push', L:[splash], a:0, e:40, r:7, push:.07}", 'Daniel HITS the black water: a big white splash ring', '-', 'WATER', 'splash (in frame)', 'M H')
s(27, 'I', 'MS at water level (e 4), Daniel 3/4 front, hair wet', 'creep',
  "{mv:'push', L:[dan neck], a:-15, e:4, r:4.0, push:.08}", 'Daniel BURSTS up (rise 0.3 s), coughs (torso jerks x2), arms sweep the water (treading, 1 Hz)', 'Daniel c_squeeze_open on "came", c_squeeze/c_squeeze_open cycling on "coughing"', 'WATER', 'splash, cough', 'M F H')
s(28, 'And', 'WIDE, low from the water: the dock, the bunting, the tarp boat moored at the end', 'npush',
  "{mv:'npush', L:[boat], a:-30, e:6, r:12}", 'a GUST: the bunting snaps sideways, hats lift, the tarp balloons (0.3 s)', 'crowd c_neutral', 'BOAT', 'wind gust', 'M')
s(28, 'wind', 'MS-FULL: the boat side with the tarp', 'arc',
  "{mv:'arc', L:[tarp], a:30, e:8, r:6, pan:-8, roll:-6}", 'the tarp RIPS off and flies out of frame right (0.5 s, linear, tumbling)', '-', 'BOAT', 'rip + flap', 'M')
s(28, 'Dad\'s', 'MS at water level, Daniel 3/4 front looking up', 'creep',
  "{mv:'push', L:[dan neck], a:25, e:4, r:4.0, push:.08}", 'Daniel stops treading and looks UP at the boat (head 0.3 rad)', 'Daniel c_neutral -> c_shock on "boat"', 'WATER', '-', 'F H')
s(29, 'On', 'WIDE: the bare hull, tarp gone, painted side away from us', 'pull',
  "{mv:'pull', L:[hull], a:40, e:8, r:9, push:-.08}", 'the torn tarp slides off the stern into the water', '-', 'BOAT', 'water lap', 'M')
s(29, 'fresh', 'INSERT: the white paint can on the dock, brush across it, a white drip', 'insert',
  "{mv:'insert', prop:'paintcan', a:-20, e:25}", 'a white drip runs down the can (0.6 s)', '-', 'BOAT', 'drip', 'M')
s(29, 'it', 'MS at water level, Daniel front', 'creep',
  "{mv:'push', L:[dan neck], a:-5, e:4, r:3.8, push:.08}", 'Daniel stares, mouth open, still', 'Daniel c_shock', 'WATER', 'music drops out (0.7 s pause follows)', 'F H')
s(29, 'DANIEL', 'INSERT -> the hull letters DANIEL in big white paint, whole word inside the frame with a 10% margin', 'dolly',
  "{mv:'dolly', L:[letters], a:0, e:4, r:9, push:.5, ecu:true}  # TEXT 1", 'the letters still wet (one drip runs from the L)', '-', 'BOAT', 'one low boom', 'T')
# ---- THE TWIST ---------------------------------------------------------------------------------------------------------------
s(30, 'That\'s', 'MS two-shot 3/4 at the new boat\'s mooring (dock end, hull behind): the mayor hands Dad a big brass key', 'arc',
  "{mv:'arc', L:[hands], a:-25, e:6, r:4.6, pan:+8, roll:+6}", 'the mayor gives Dad the key; they SHAKE hands (2 pumps, 0.25 s); the crowd behind CLAPS (cheer clip, 0.5 s period)', 'Dad c_joy; mayor c_smug', 'BOAT', 'polite applause (crowd in frame)', 'M F')
s(31, 'Give', 'OVERHEAD top-down: Daniel small in the black water beside the dock edge', 'orbit',
  "{mv:'orbit', L:[dan], e:82, r:9, pan:10}", 'Daniel treads water (arms 1 Hz); far below, the dark shape circles', 'Daniel c_worried', 'WATER', '-', 'M H')
s(31, 'and', 'MS, Dad 3/4 front holding the key up, Mom beside him', 'creep',
  "{mv:'push', L:[dad neck], a:15, e:5, r:4.4, push:.08}", 'Dad holds the key up to the light (0.2 s, hold)', 'Dad c_joy; Mom c_sad', 'BOAT', 'key jingle', 'M F')
s(31, 'brand', 'WIDE 3/4 from the dock: the DANIEL boat, new and shiny, sail furled', 'npush',
  "{mv:'npush', L:[boat], a:30, e:10, r:11}", 'the boat rocks gently (0.08 rad at 0.6 Hz); gulls land on the mast', '-', 'BOAT', 'gulls', 'M')
s(32, 'The', 'INSERT, the planted framing of shot 43: the bowl on the crate, the mayor\'s hand beside it', 'insert',
  "{mv:'insert', prop:'bowl+hand', a:-20, e:20}", 'the mayor SETS the full bowl down on the crate (0.2 s); his hand lifts away', '-', 'DOCK', 'clunk', 'M')
s(33, 'My', 'MS two-shot, symmetric: Dad and Mom side by side in front of the DANIEL hull, facing the lens', 'dolly',
  "{mv:'dolly', L:[pair necks], a:0, e:5, r:6, push:.45}", 'both stand still; Dad holds the key; Mom does not look up', 'Dad c_neutral; Mom c_sad', 'BOAT', '-', 'F')
s(33, 'They', 'MS, Dad 3/4 front at the new hull', 'creep',
  "{mv:'push', L:[dad neck], a:-30, e:5, r:4.4, push:.07}", 'Dad PATS the new hull with his free hand (2 pats, hand ON the hull), not looking at the water', 'Dad c_joy', 'BOAT', 'pat on wood (0.6 s pause follows)', 'M F')
s(34, 'That\'s', 'MS, Mom 3/4 front beside the hull (the line-13 move mirrored)', 'creep',
  "{mv:'push', L:[mom neck], a:20, e:6, r:4.2, push:.07}", 'Mom TURNS her whole body away from the water (0.4 s, as in shot 30) and cries', 'Mom c_sad -> c_tears on "look"', 'BOAT', '-', 'M F')
s(35, 'That\'s', 'MS, the mayor 3/4 front beside the crate', 'creep',
  "{mv:'push', L:[mayor neck], a:-15, e:5, r:4.4, push:.08}", 'the mayor glances at the bowl (head 0.3 rad) and smirks', 'mayor c_smug', 'DOCK', '-', 'F')
s(35, 'didn\'t', 'INSERT high: the bowl on the crate', 'insert',
  "{mv:'insert', prop:'bowl', a:20, e:35}", 'his hand PUSHES the bowl over the crate edge: it tips and the paper names spill and flutter onto the planks (FXS.chips paper)', '-', 'DOCK', 'bowl clatter, paper', 'M')
# ---- THE MONSTER + ESCAPE ----------------------------------------------------------------------------------------------------
s(36, 'Then', 'MS at water level, Daniel 3/4 front (suspense look begins)', 'creep',
  "{mv:'push', L:[dan neck], a:20, e:4, r:4.0, push:.09}", 'Daniel stops dead, looks DOWN (head 0.3 rad down)', 'Daniel c_worried -> c_terror on "moved"', 'WATER', 'deep rumble (the shape)', 'F H')
s(36, 'moved', 'UNDERWATER, low (threat): Daniel\'s legs kicking at the top of frame, a huge dark shape below', 'npush',
  "{mv:'npush', L:[shape], a:10, e:-25, r:8, low:true, fg:'threat'}", 'Daniel\'s legs KICK (2 Hz); the shape glides under him, its two white eyes open (1 frame)', '-', 'WATER', 'muffled rumble', 'M L H')
s(37, 'It', 'OVERHEAD high: the dock, the boat and Daniel; a shadow WIDER than the dock slides beneath', 'bigpull',
  "{mv:'crane', L:[dan], a:0, r:6}", 'the shadow slides under the whole dock (2 u/s); Daniel a small blue dot', '-', 'WATER', 'rumble grows', 'M H')
s(37, 'whole', 'WIDE from the water: the dock crowd', 'creep',
  "{mv:'push', L:[crowd], a:170, e:6, r:9, push:.08}", 'the crowd STEPS BACK from the edge as one (crowd freeze -> part, 0.3 s)', 'crowd c_shock', 'DOCK', 'crowd gasp', 'M')
s(38, 'And', 'MS at water level, Daniel front, bubbles rising round him', 'npush',
  "{mv:'npush', L:[dan neck], a:-10, e:4, r:3.8, shake:.4}", 'bubbles RISE round Daniel (FXS.motes, white); he paddles backward (arms 2 Hz)', 'Daniel c_terror', 'WATER', 'bubbling', 'M F H S')
s(39, 'Then', 'WIDE from the water: the boat rail above, the sky', 'creep',
  "{mv:'push', L:[rail], a:-40, e:10, r:8, push:.10}", 'a coiled rope FLIES out over the rail and arcs down (0.5 s)', '-', 'BOAT', 'rope whip', 'M')
s(39, 'splashed', 'MS at water level, Daniel 3/4 front, the rope landing beside him', 'creep',
  "{mv:'push', L:[dan neck], a:25, e:4, r:4.0, push:.09}", 'the rope SMACKS the water at his right (splash); he turns his whole body to it (0.3 s)', 'Daniel c_terror -> c_shock on "next"', 'WATER', 'rope slap', 'M F H')
s(40, 'While', 'WIDE low from the water: the crowd on the dock staring down', 'pull',
  "{mv:'pull', L:[crowd faces], a:160, e:4, r:9, push:-.08}", 'the whole crowd stands frozen, leaning to look down at the water (crowd look)', 'crowd c_shock', 'DOCK', '-', 'M')
s(40, 'Mia', 'FULL, the DANIEL boat\'s rail from the dock side', 'creep',
  "{mv:'push', L:[mia chest], a:-35, e:8, r:5.2, push:.08}", 'Mia CLIMBS over the rail onto the deck (knee up, swing over, 0.5 s)', 'Mia c_brave', 'BOAT', 'boots on wood', 'M F')
s(40, 'onto', 'FULL, running along the deck', 'follow',
  "{mv:'follow', path:miaDeck, a:-30, e:8, r:5.6}", 'Mia RUNS along the deck (9 x 0.7 u/s, run cycle 0.44 s) to the rope coil', 'Mia c_brave', 'BOAT', 'running steps', 'M F')
s(41, 'She', 'MS, Mia at the rail 3/4 front', 'creep',
  "{mv:'push', L:[mia neck], a:20, e:6, r:4.0, push:.10}", 'Mia THROWS the rope overarm (wind-free snap 0.12 s, hold the follow-through)', 'Mia c_brave', 'BOAT', 'rope whip', 'M F')
s(41, 'rope', 'MS at water level, Daniel 3/4 front', 'creep',
  "{mv:'push', L:[dan neck], a:-20, e:4, r:4.0, push:.10}", 'Daniel GRABS the rope with both hands (reach 0.15 s, the rope welded in both fists)', 'Daniel c_brave', 'WATER', 'grab', 'M F H')
s(42, 'Climb', 'MS, Mia over the rail, camera on the hull at her chest height', 'npush',
  "{mv:'npush', L:[mia neck], a:-10, e:3, r:4.0}", 'Mia shouts down, one held gesture: both hands hauling the rope', 'Mia c_furious (flaps c_furious/c_angry_open on the quote)', 'BOAT', 'shout (Mia)', 'M F')
s(43, 'I', 'MS side 3/4, Daniel on the hull', 'follow',
  "{mv:'follow', path:danClimb, a:60, e:6, r:4.6}", 'Daniel CLIMBS hand over hand (arm cycle 0.3 s, feet on the hull)', 'Daniel c_brave', 'BOAT', 'rope creak', 'M F H')
s(43, 'fast', 'WIDE side: the hull, Daniel halfway up, Mia hauling, the water below darkening', 'npush',
  "{mv:'npush', L:[dan], a:80, e:5, r:9}", 'Daniel climbs; Mia leans back hauling; the black water bulges under him', 'Daniel c_terror; Mia c_brave', 'BOAT', 'water churn', 'M H')
s(44, 'A', 'WIDE low over the surface below the hull (threat)', 'creep',
  "{mv:'push', L:[water below], a:20, e:-8, r:6, push:.10, low:true}", 'the water BULGES and turns black, foam strips spread', '-', 'WATER', 'deep swell', 'M L')
s(44, 'came', 'SCALE, low: giant jaws rising out of the water, Daniel small on the hull at the top of frame', 'scale',
  "{mv:'scale', kid:'dan', top:[jaws top], r:9, az:20, push:-.35, low:true}", 'the jaws RISE out of the water (slow linear lift 1.0 s): dark smooth shape, cream teeth, no gore', 'Daniel c_terror (small)', 'WATER', 'roar swell (no stinger)', 'M L H')
s(45, 'It', 'MS: Daniel\'s dangling feet at the top, the jaws closing below', 'creep',
  "{mv:'push', L:[feet], a:30, e:2, r:5, push:.10, shake:.6, fg:'threat'}", 'the jaws SNAP shut (0.35 s) on empty water just under his feet; Daniel yanks his knees up (0.1 s)', '-', 'WATER', 'SNAP (jaws in frame)', 'M S H')
s(45, 'right', 'FULL, high 3/4 over the deck', 'arc',
  "{mv:'arc', L:[deck], a:-30, e:20, r:5.4, pan:+8, roll:+6}", 'Daniel TUMBLES over the rail onto the deck (MV.fall land back); Mia pulls him by the hoodie', 'Daniel c_terror -> c_shock on "been"; Mia c_brave', 'BOAT', 'thud on deck', 'M F H')
s(46, 'Mia', 'FULL, Mia running to the tackle box at the mast', 'follow',
  "{mv:'follow', path:miaBox, a:30, e:8, r:5.2}", 'Mia RUNS 3 steps (run cycle) and snatches Dad\'s fishing knife from the tackle box', 'Mia c_brave', 'BOAT', 'box lid bang', 'M F')
s(46, 'knife', 'INSERT: the knife (bt_fishing_knife) in Mia\'s fist, held up', 'insert',
  "{mv:'insert', prop:'knife', a:-15, e:6}", 'the fist raises the knife into frame (0.15 s, hold)', '-', 'BOAT', 'metal tick', 'M')
s(46, 'cut', 'MS high 3/4: Mia at the bow cleat, the dock rope taut to the dock', 'creep',
  "{mv:'push', L:[mia chest], a:35, e:18, r:4.4, push:.08}", 'Mia SAWS the rope (arm 4 Hz)', 'Mia c_furious', 'BOAT', 'rope sawing', 'M F')
s(46, 'boat', 'WIDE: the bow, the snapping rope, the dock', 'npush',
  "{mv:'npush', L:[bow], a:-40, e:10, r:9}", 'the rope SNAPS (end whips 0.2 s); a gap of black water opens between boat and dock', '-', 'BOAT', 'snap', 'M')
s(47, 'The', 'MS low 3/4 on the deck, the sail above', 'arc',
  "{mv:'arc', L:[dan chest], a:25, e:6, r:4.8, pan:-8, roll:-6}", 'the sail DROPS and FILLS (Cloth sail scales out in 0.3 s); Daniel hauls the sheet line', 'Daniel c_brave; Mia c_brave', 'BOAT', 'sail whump', 'M F H')
s(47, 'and', 'WIDE: the boat pulling away from the dock, the crowd behind', 'follow',
  "{mv:'truck', path:boatAway, a:-90, r:12}", 'the boat moves off (3 u/s); the crowd on the dock surges to the edge (crowd walk)', 'crowd c_shock', 'SEA', 'water rush', 'M H')
s(48, 'Stop', 'MS, the mayor 3/4 front on the dock', 'npush',
  "{mv:'npush', L:[mayor neck], a:-15, e:5, r:4.2}", 'the mayor POINTS and YELLS (pointShout 0.15 s, held); the guard runs past behind him', 'mayor c_furious (flaps c_furious/c_angry_open)', 'DOCK', 'yell', 'M F')
s(49, 'Dad', 'FULL, Dad running down the dock toward the lens', 'follow',
  "{mv:'follow', path:dadRun, a:180, e:8, r:6.5, lead:true}", 'Dad RUNS (9 u/s, run cycle 0.44 s, arms pumping) down the dock', 'Dad c_furious', 'DOCK', 'boots pounding', 'M F')
s(49, 'yelling', 'MS, Dad at the dock end, 3/4 front', 'creep',
  "{mv:'push', L:[dad neck], a:15, e:5, r:4.2, push:.10}", 'Dad stops at the edge (legs together), arms out, yelling (mouth flaps, no words)', 'Dad c_furious (flaps)', 'DOCK', 'yell (Dad)', 'M F')
s(50, 'But', 'MS two-shot at the stern, Daniel and Mia 3/4 front looking back', 'pull',
  "{mv:'pull', L:[pair necks], a:-15, e:6, r:4.6, push:-.08}", 'Daniel and Mia stand at the stern rail looking back (still)', 'Daniel c_neutral -> c_sad on "name"; Mia c_worried', 'SEA', '-', 'F H')
s(51, 'He', 'MS, Dad 3/4 front, arms out past them', 'npush',
  "{mv:'npush', L:[dad neck], a:20, e:5, r:4.2}", 'Dad REACHES both arms toward the hull (0.2 s, hold), yelling', 'Dad c_furious (flaps)', 'DOCK', 'yell (Dad)', 'M F')
s(51, 'boat', 'INSERT: the DANIEL letters on the departing hull, whole word in frame, Dad small on the dock behind', 'insert',
  "{mv:'insert', prop:'letters', a:-25, e:6}  # TEXT 2 (same word)", 'the hull slides past (2 u/s)', '-', 'SEA', 'water rush', 'M T')
s(52, 'Mom', 'MS, Mom standing at the dock end, crowd around her', 'pull',
  "{mv:'pull', L:[mom neck], a:-10, e:5, r:4.4, push:-.10}", 'Mom stands still and cries (the only motion: crowd heads turning to follow the boat)', 'Mom c_cry', 'DOCK', 'bed swells', 'M F')
# ---- ENDING ------------------------------------------------------------------------------------------------------------------
s(53, 'We', 'WIDE, sunset (dusk look): the boat sailing past the black rocks with the old boat\'s two halves still on them', 'follow',
  "{mv:'truck', path:boatSea, a:-90, r:14}", 'the DANIEL boat sails past the rocks (3 u/s), sail full', '-', 'SEA', 'waves, wind', 'M H')
s(53, 'and', 'WIDE, behind the boat: the town on its cliff shrinking', 'bigpull',
  "{mv:'pull', L:[boat], a:160, e:12, r:10, push:-.45}", 'the little boat sails on; the town gets small', '-', 'SEA', 'bed thins', 'M H')
s(54, 'I', 'MS high 3/4, Daniel and Mia sitting on the deck against the mast', 'arc',
  "{mv:'arc', L:[pair necks], a:30, e:15, r:4.4, pan:+8, roll:+6}", 'Mia LEANS her head on Daniel\'s shoulder (0.25 s, head ON the shoulder box)', 'Daniel c_neutral; Mia c_neutral', 'SEA', '-', 'M F H')
s(55, 'But', 'MS two-shot 3/4 front', 'creep',
  "{mv:'push', L:[pair necks], a:-20, e:8, r:4.2, push:.08}", 'Mia sits up and grins, holding up the cut rope end; Daniel LAUGHS (shoulders 2 bounces)', 'Mia c_grin on "saved"; Daniel c_happy on "first"', 'SEA', 'laugh', 'M F H')
s(56, 'Now', 'WIDE high, slow: two kids alone on the open sea, Daniel at the tiller', 'bigpull',
  "{mv:'crane', L:[boat], a:20, r:6}", 'Daniel steers (tiller 0.1 rad sway), Mia at the bow', '-', 'SEA', 'open-sea wind', 'M H')
s(57, 'And', 'MCU Mia, eight, looking up at Daniel (key MCU, fov 55)', 'creep',
  "{mv:'push', L:[mia face], a:-15, e:6, r:2.4, fov:55, push:.06}", 'Mia looks up (head 0.2 rad up), still', 'Mia c_neutral -> happy on "eight"', 'SEA', '-', 'F K')
s(58, 'In', 'MS, Dad alone at the empty slip where he built the boat, dusk, 3/4 front', 'pull',
  "{mv:'pull', L:[dad neck], a:20, e:5, r:4.4, push:-.10}", 'Dad stares at the empty water, the cut rope at his feet; he lets the key drop (0.3 s fall)', 'Dad c_stern', 'HARBOR', 'key clink', 'M F')
s(58, 'Dad', 'INSERT, night: Mia\'s empty bed at home, her pillow, moonlight', 'insert',
  "{mv:'insert', prop:'bed', a:15, e:30}", 'the curtain moves in the draft (one sway)', '-', 'HOME-bed', 'wind', 'M')
s(59, 'So', 'WIDE behind the boat, low sun: the DANIEL boat heading into the horizon', 'follow',
  "{mv:'follow', path:boatSea, a:200, e:10, r:9, lead:true}  # ends on the 4-frame whip into shot 1 (loop seam)", 'Daniel and Mia at the stern look back at the lens and grin, then turn forward (0.4 s)', 'Daniel c_grin; Mia c_grin', 'SEA', 'whoosh on the whip', 'M F H')

# arcs alternate sign in shot order (camera grammar: pan +-8, roll +-6, sign alternating)
_k = 0
for _i, _r in enumerate(S):
    if _r[3] == 'arc':
        _sg = '+' if _k % 2 == 0 else '-'; _k += 1
        _c = _r[4].replace('pan:+8', 'pan:%s8' % _sg).replace('pan:-8', 'pan:%s8' % _sg).replace('roll:+6', 'roll:%s6' % _sg).replace('roll:-6', 'roll:%s6' % _sg)
        S[_i] = _r[:4] + (_c,) + _r[5:]
