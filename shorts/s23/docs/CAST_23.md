# CAST_23: the cast of #23 "Never Look Back"

Code: `web/story/cast23.js` (installed in `web/story/sets.js` cast() right after `fix22`, castAfter23 after castAfter21).
Models: `src/models/t23_cast.py` -> `assets/t23_cast.glb`. Faces: `src/faces_r23.py` -> `faces/r23_*.png`, `faces/dg_r23_*.png`.
Proof harness: `web/test/cast23t.js` (shots 0-3 lineup day/dusk front/back, 4-12 pose sheets).

    TEST=cast23t STILLS=<dir> SHOTS=0,1,...,12 FRAC=0.5 node src/render.js stills 540 960
    TEST=cast23t LINES=4-12 STEP=0.0333 node src/qa22.js

```
s23 "Never Look Back": THE CAST layer (cast part). Installed by sets.js cast() right AFTER fix22 (cast22.js), so every helper
here goes through the #22 safety layer (reach clamps, eased switches, sit gating, the R6 head clamp, the arm net). Docs:
docs/CAST_23.md. Proof: web/test/cast23t.js (TEST=cast23t: lineup + pose sheets; LINES=0-N node src/qa22.js on every pose).
Modelled parts: src/models/t23_cast.py -> assets/t23_cast.glb (flat cap, neck brace, Zoe's hair + ponytail + hood + backpack,
the briefcase, the bread bag); faces: src/faces_r23.py -> faces/r23_* + dg_r23_* (squeeze, twitch, stiff, cheer, gasp, point).
LIB props read (never written): assets/gd_plush_bunny.glb (Mia's bunny), assets/t14_prop_boule.glb (the baker's biggest loaf),
cast17's Shoe17 sneaker meshes (Mia's small YELLOW shoes + the loose shoe prop), cast15's walking stick (Grandpa's cane),
cast19's broom (SET.broomProp).

WHO (ids)  avatar        #23 look                                                                                 height (x Daniel)
  dan      av2_daniel    GLASSES on every face (dg_ automatic, the r23 faces too), DARK hair, the blue hoodie, jeans, red
                         sneakers (all older layers, unchanged). Mia's yellow shoe in his hoodie pocket: SET.pocketShoe23(true)   1.00
  mia      av2_sophie    yellow overalls + two pigtails (older layers), BOTH feet in small YELLOW shoes (cast17's sneaker,
                         recoloured); SET.miaShoe23(1) = her LEFT shoe gone (the white sock shows): lines 14 ->. Bunny:
                         SET.carry23('mia', 'ArmL', 'bunny')                                                              0.81
  mom      av2_mom       the GREEN CARDIGAN + brown bun (cast21); the paper BREAD BAG: SET.carry23('mom', 'ArmR', 'breadbag')  1.19
  gpa      av_crowd_20   GRANDPA: white hair, a MAROON CARDIGAN (painted over cast15's coat: V over a white shirt, buttons,
                         pockets), the BIG WHITE NECK BRACE (bpy, on the torso: his head is locked inside it, yaw +-0.08,
                         pitch +-0.08: the tank gag), the CANE = cast15's stick (SET.stickAt). cast15's scarf + bag hidden   1.16
  pike     av_crowd_04   MR. PIKE: tall, a long BROWN COAT (painted: lapels, a cream shirt + a dark tie, buttons, pockets,
                         cuffs), dark grey trousers, the FLAT CAP (bpy tweed, fitted over his hair), his mustache; the
                         BRIEFCASE: SET.carry23('pike', 'ArmR', 'briefcase')                                              1.33
  baker    av_lunchlady  MR. PIKE's WIFE, the baker (cast15): white chef's jacket + the baker's hat (toque); a WHITE APRON is
                         painted over the lower jacket + the legs top (a waist band + a pocket)                          1.20
  zoe      av_zoe        ZOE (Daniel's classmate): a PURPLE HOODIE (painted body + bpy hood + drawstrings, a kangaroo pocket),
                         blue jeans, dark brown hair + a high PONYTAIL (bpy; her pink buns hidden), the PINK BACKPACK worn
                         (bpy; SET.pack23(false) takes it off: the act drops SET.propAt23('pack', ...))                   0.97
  townsfolk v0..v35, t1..t6, k1..k8 (older layers): brooms (SET.broom23), the robot walk, the rooftop crew (lieProne23, cheer23)

FACES. SET.face23(id, mood) -> a face name. New r23 faces: 'squeeze' (Daniel 22: eyes squeezed shut, bracing), 'twitch' (Mia 5),
  'stiff' (the robot walk 3), 'cheer' (rooftops 24-25), 'gasp' (the nest 33), 'point' (Daniel 17 "Me.").
  Older: 'friendly'/'normal' calm, 'fright'/'huge' scared, 'realise' (r21), 'brave', 'happy'/'grin', 'flour' (the beaming baker),
  'yep' (r22, eyes wide), 'whisper', 'closed', 'shout' (r21), 'awe' (r21: looking up).

POSE HELPERS: every one is a PURE function of its arguments (call it every frame), grounds the feet on o.gy (default SET.gy) or
  declares its contact (SET.qaState22: 'air' when off the ground), and returns { ch, ... measurements }. Turns and switches are
  eased over >= 0.25 s inside the helper (SET.ramp22 / sm), so the act passes plain word times.
  SET.robotWalk23(id, p0, ry, t, o)       THE ROBOT WALK (3): walking straight ahead along ry from p0 (o.speed 1.05 m/s x size,
                                         o.dist overrides), stiff: arms locked straight down with a tiny swing, head locked
                                         forward, eyes front ('stiff'). Returns { ch, p }
  SET.turn23(id, p, ry0, ry1, t, t0, o)  TURNING AROUND on the spot from ry0 to ry1, starting at t0 over o.dur (0.8 s, eased),
                                         the feet stepping round (alternate small leg lifts, no foot below the ground), the head
                                         leads a little (within the clamp). o.stiff (Grandpa: the whole body, the head locked,
                                         slow shuffles = the TANK gag), o.face / o.face1 (after the turn). Returns { ch, ry }
  SET.twitch23(id, p, ry, t, times, o)    MIA's HEAD TWITCH (5): at each time in times a sideways head jerk (yaw 0.32 + roll
                                         0.12, up 0.25 s / hold 0.1 / back 0.3 s) with the 'twitch' face while it lasts
  SET.steady23(dan, mia, t, o)            DANIEL STEADIES HER HEAD with two fingers (5): Daniel at o.side (+1 = on Mia's right)
                                         facing her; his near arm up, the hand 'two', the two fingertips ON her temple (the head
                                         cylinder): the stance distance is solved so the gap is 0..1 cm. Returns { gap, tip }
  SET.fingerUp23(id, p, ry, t, o)         GRANDPA's raised finger (6): the right forearm... (R6: the whole arm) up in front, the
                                         hand 'point' straight up, face 'normal'; o.wag a small wag
  SET.pikeTurn23(id, p, ry, k, t, o)      MR. PIKE (0, 2, 34): k 0 = walking along ry .. 1 = STOPPED MID-STRIDE, HALF-TURNED back
                                         (the body turned o.turn = 1.25 rad toward his left shoulder / the church), the FRONT
                                         foot raised o.hover (6 cm) over the ground ahead (the rear foot carries him: 'feet'),
                                         the briefcase in his right hand (o.case !== false). Returns { ch, front } (front = the
                                         front sole centre, world: put the ajar cover under it)
  SET.held23(id, C, ry, t, o)             HELD AROUND THE TORSO by the talons (0, 10, 13, 15, 34): the torso centre at C, facing
                                         ry, o.tilt, arms o.arms ('up' | 'limp' | 'reach'), legs dangling + kicking (o.kick);
                                         declares 'air'. (= SET.grabbed22 with the torso anchor + the #23 faces)
  SET.hangFrom23(id, X, t, o)             HANGING by o.arms ('R' | 'L' | 'both') from world point X (a claw toe, Mia's foot), the
                                         arm(s) straight up, the body below, legs swinging; declares 'air'. o.swing, o.face
  SET.grabHand23(a, aArm, b, bArm, o)     after both are posed: hand in hand (the two arms solved to one meeting point, cast15
                                         handInHand), both hands 'fist'. Returns { gap } (m, hand ends)
  SET.land23(id, p, ry, t, tLand, o)      LANDING (14): before tLand hanging / dropping is the act's; from tLand a crouch that
                                         rises back to standing over 0.5 s, feet on the ground every frame
  SET.pointSelf23(id, p, ry, t, o)        "Me." (17): the right arm across in front of him (R6 arms are rigid: the hand end one arm
                                         length from the shoulder, clear of the hoodie by the arm's half width), the index finger
                                         turned back at his chest as far as the tip stays >= 1.5 cm in front of it, face 'point'.
                                         Returns { hand (m off the target), tipFront (m in front of the chest) }
  SET.kneeKnock23(id, p, ry, t, o)        "My legs shake" (20): the legs shake fast (alternate small pitch + an inward roll,
                                         clash-checked), the body trembles, feet grounded every frame; o.k 0..1
  SET.stumbleBack23(id, p0, ry, t, t0, o) STUMBLING BACK (25): from t0 a few quick steps backwards (o.dist 0.9 m) facing ry,
                                         leaning back, both arms up in front (fending), face 'fright'. Returns { p }
  SET.liftNet23(id, A, B, t, o)           LIFTING THE NET EDGE (31): both fists ON the edge points A, B (sorted to his left / right),
                                         facing o.dir, the stance distance solved so both are in reach (o.lean). Returns { errL, errR, back }
  SET.lieProne23(id, P, N, dir, t, o)     LYING FLAT face down on a (roof) plane P, N, head toward dir, chin up looking ahead,
                                         arms forward flat; the torso front ON the plane (+4 mm). Declares 'lie'
  SET.cheer23(id, p, ry, t, o)            CHEERING (24-25): both arms pumping up, little hops (o.hop), face 'cheer'; o.gy
  SET.broom23(id, p, ry, t, o)            A TOWNSPERSON WITH A BROOM (16): the broom upright at his right side like a spear, the
                                         bristles on the ground, the right hand round the handle. Returns { broom }
  SET.ripNet23(id, p, ry, k, t, o)        GRANDPA RIPS THE NET OFF THE WALL (16): both hands forward at o.at (world, the net's
                                         grip line) k 0 reaching .. 1 pulled back + leaning back; returns { hl, hr }
  SET.jumpUp23(id, p, ry, t, t0, o)       MIA JUMPS UP (33): from t0 a crouch -> hop (o.h 0.45 m) -> land, arms up, 'gasp';
                                         'air' while off the ground
  SET.holdUp23(id, p, ry, t, o)           THE BAKER HOLDS UP THE BIGGEST LOAF (35): both arms up-forward, the loaf between the
                                         hands (placed), face 'flour'. Returns { loaf }
  SET.wave23(id, p, ry, t, o)             WAVING UP (36): the right arm up waving, the head up (within the clamp), 'happy'
PROPS (pooled, reset every frame; each returns the Object3D):
  SET.carry23(id, arm, kind, o)           after the pose: kind ('briefcase' | 'breadbag' | 'bunny' | 'shoe' | 'loaf') in that hand:
                                         the grip ON the hand end, hanging props hang plumb (no part inside the leg)
  SET.propAt23(kind, P, Q, o)             kind at a world transform ('pack' = Zoe's loose backpack too)
  SET.drop23(kind, P0, Q0, t, t0, o)      a prop let go at t0 from P0/Q0: falls (g), lands ON o.gy (lowest point +2 mm), bounces
                                         once a little, the briefcase spins on the cobbles (o.spin); declares qaRest when down
DRESSING SWITCHES (this frame, reset each frame): SET.miaShoe23(2|1), SET.pocketShoe23(on), SET.pack23(on) (Zoe, default on),
  SET.brace23(on) (default on), SET.cap23(on) (default on)
```

## Model review 2 (cast + poses + contact beats with the creatures)
Harness: `web/test/rv23cast.js` (the REAL town: world23 + creatures23, the docs/STAGING.md lenses; views 0-24 = hook, Pike grab,
briefcase, robot walk, tank turn, steady, finger, Zoe strike / carry, Mia hand + strike, Daniel lifted by Mia's hand, shoe, "Me.",
legs shake, turn, net claw, open claw, net lift, hanging + worm snap, nest, bread, wave, rooftop crew, "Me." 3/4, Grandpa close).
Before / after: docs/review23_1.jpg. Evidence: /tmp/claude-0/s/949951425115/scratchpad/s23/rev2/.
- GRANDPA's BRACE hid his EYES and mouth (its top at z 4.62 + a 7 cm chin cup, the eyes at ~4.5): it read as a muzzle. t23_cast.py
  now scales the collar's height by the angle round the neck: top z ~4.33 at the FRONT (under the mouth), ~4.52 at the back (a real
  cervical collar). Eyes + mouth read; the brace still sits outside the head cylinder (inner r 0.66), so his head can turn inside it.
- NEW web/story/m23/contact23.js (installed by creatures23()): the person + parrot contact beats posed TOGETHER and measured.
  `SET.talonGrab23(id, C, ry, t, o)`: the act must use this instead of SET.held23 + PAR.carry by hand. Measured by hand-combining
  before: Pike's head 0.22 m inside the parrot (its leg), the toes 0.07-0.26 m inside Zoe / Mia / Pike. Now: the person is carried
  SLANTED (tilt 1.1, legs trailing, like prey); the toes wrap the lower 55 % of the torso + arms; the drop (parrot hip -> torso) is
  scanned + bisected per person/frame (continuous) until the head clears legs / feet / toes and no toe is inside the box. Upright
  (tilt 0) is still possible but the toes then sit beside the head: it reads as a HEAD grab (rejected).
  `SET.talonStrike23(at, ry, t, u, o)`: the strike on a cover with o.avoid people: o.face turns the parrot to face the victim (the
  body lands beyond the cover), the body slides back / the head comes up until they are >= 5 cm clear.
  `SET.hangClaw23(id, pose, t, o)`: Daniel hanging by both hands under a foot, the toes closed round his hands (grip 8 cm, the head
  avoided).
- STAGING notes for the act (geometry, measured): (10) Zoe must stand >= 1.8 m from cover 87.8 (at 1.3 m the parrot's claw meets her
  head: -0.10 m whatever the body does); with face:'zoe' and Zoe at 1.8 m the strike is 6.6 cm clear without any push. (13) Daniel
  beside Mia (1.05 m, left hand in left hand, gap 5.8 cm fist to fist), strike face:'mia', avoid both: >= 3 cm clear. (31) the dropped
  net's south edge is z 102.31 and the netted parrot reaches z 102.97: Daniel lifts the edge at z ~102.45 from z ~103.3 (at z 100.6 he
  stood INSIDE the parrot, -0.74 m). (35) the bakery roof is 10.2 m high (beak 15.5 m, 13 m from the loaf): the parrot cannot take
  bread from a roof. Stage it standing on the cobbles in front of the bakery with PAR.bread depth 2 (beak tip 2.1 m above the street,
  the loaf held up at 2.4 m). (32) PAR.burst must be lifted so the sneakers are ~1 m up before the worm snaps (else he hangs in the hole).
- "Me." (17): R6 arms are rigid; the hand stays ~0.5 m off the ideal target, the arm forward-across. It reads from a 3/4 lens on his
  LEFT (view 23), poorly head-on (view 12).
- STILL OPEN after review 2 (measured, NOT fixed, do not ship as is):
  (14) Daniel lifted holding Mia's hand while she is in the talons: with Mia slanted (tilt 1.1 / 1.5) and arms 'reach', Daniel's raised
  arm goes 0.39 m into the parrot's left foot / toes (her hand is right beside the foot); tilt 0.45 finds no drop where the toes hold
  her (fallback: head -0.15). Needs a held-hand pose for Mia that points her arm straight DOWN out of the grip (grabbed22 accepts an
  arms function), or Daniel holding her ankle below the toes.
  (35) bread: with the beak tip 0.3 m from the loaf the parrot's upper beak is 1.0 m INSIDE the baker (she stands in the beak's path).
  Stage her side-on to the beak (the loaf held out to her side) or drop the hand-over to a toss; measure SET.parClear23('baker').
- COST: talonGrab23 scans up to ~34 parrot poses per frame (more when no drop fits): fine for stills / 360 clips; for a long held
  flight cache the solved drop at the first frame of the shot (it is stable: Pike 2.35, Zoe 3.03 at every second measured).
- qa22 on the review harness (TEST=rv23cast, STEP 1/30): L1 (Pike carried) FLAGGED 0; L7-8 (Zoe strike + carry) first FLAGGED 3: a
  0.77 m one-frame SNAP of the parrot (talonStrike23 solved its push per frame: fixed, now solved once on the planted pose) and the
  dropped backpack starting inside Zoe (harness only; the act must start the drop at the worn pack's world matrix). After: FLAGGED 0,
  page errors 0. NOTE for every editor: `node --check` does NOT parse these ES modules (package.json has no "type": "module");
  check with `node --input-type=module --check < file.js`.
