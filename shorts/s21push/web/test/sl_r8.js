// docs/shotlist_r8.md as runnable sub-shot lists (TEST=sl_r8): the r8 cut, 47 shots, every camera key of the shot list.
// This is the camera half only. It sits on top of the CURRENT act staging (the shot functions of act1-3), so where the r8 cut
// asks for new staging (the hook 0-1, the ending 39-41, the continuous shots) the stills show the old staging; lines 0-1 get a
// minimal stand-in staging here (Daniel at the hall window, then on his bed) so the hook's framing can be judged, and line 35
// holds Daniel on the bear (Land spot 13.0) until "Not".
// The act authors copy these lists into their acts (docs/shotlist_r8.md is the authority; tags here are the OLD staging tags
// the act code switches on, so the stills pick the right set).
// Run: TEST=sl_r8 STILLS=<dir> SHOTS=<list> FRAC=0.5 node src/render.js stills 540 960
export default function (E, T) {
  const { B, v3, PI, CUR, SET, S, look, clamp, lerp, ease } = E;
  const SUB = T.SUB;
  const M = 0.41;                       // Mia's head mesh (hm)
  // drift presets: the engine drift ORBITS around L, so a long shot or a far L walks the lens through the hall walls
  // (measured on the first pass: z 3.5-4.6 u, outside the 2.2 u hall). D0 = bounded wander for near L, DF = far L, DR = dread.
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' }, DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const DAN = (y = 0) => ['dan', [0, y, 0], 1], MIA = (y = 0) => ['mia', [0, y, 0], 1];

  // ------------------------------------------------------------------ ACT 1 (lines 0-13)
  // S01 HOOK (0.00-6.12 on the 13:28 user-voice timing, lines 0 + 1 up to "Nobody"): Daniel at the hall window at sunset in frame 1; push past him to the window,
  // whip down to the floor as the black spreads, travel low along the hall after him to his bed, his toe touches the black.
  SUB[0] = [
    { tag: 'hook', fr: 'UP', P: [9.3, 1.55, 1.4], L: [7.3, 2.05, -1.6], drift: DF, ease: 'out',
      beats: [B.push('town', 0.62, 1.1, { ease: 'out' }),
        B.whipTo('every', [3.2, 0.1, 0.3], { dur: 0.55, lead: -0.05 }),
        { at: 'turns', P: [3.0, 0.55, -0.6], dur: 1.0, ease: 'inOut' },   // the -Z side: his open door leaf (+Z wall) stays out of frame
        B.whipTo('black', [-0.4, 1.9, 0.0], { dur: 0.7, ease: 'out' })] },
  ];
  SUB[1] = [
    { cont: true, tag: 'hook', beats: [B.push('touch', 0.72, 1.0, { ease: 'out' }), B.crane('pulls', -8, { dur: 0.8 })] },
    { at: 'nobody', tag: 'still', fr: 'UP', P: [2.4, 0.32, 1.2], L: [9.0, 0.12, -0.9], drift: DR },                // S02 dread 1
  ];
  // S03 + S04 (line 2): the LR couch at sunset, then a whip that dissolves mid-move into another house's kitchen
  SUB[2] = [
    { tag: 'couch', fr: 'LIV', P: [1.7, 0.75, 0.6], L: [0.0, 1.55, -3.4], drift: D0,
      beats: [B.crane('sunset', 9, { dur: 0.6 }), B.whip('wherever', -38, { dur: 0.6, lead: 0.2 })] },
    { at: 'you#1', tag: 'kid', fr: 'KIT', P: [6.0, 1.35, 5.2], L: [3.6, 1.45, 3.3], dis: 0.15, drift: D0,
      beats: [B.whipTo(0, [2.5, 1.35, 2.7], { dur: 0.55, ease: 'out' })] },
  ];
  // S05 (line 3): high over the LR islands, crane down to the floaters at water level
  SUB[3] = [
    { tag: 'wide', fr: 'LIV', P: [6.6, 3.6, 5.6], L: [-0.5, 0.5, -1.6], drift: DF,
      beats: [B.orbit('islands', 14, { dur: 0.8 }), { at: 'small', P: [3.6, 0.55, 2.6], dur: 0.9, ease: 'out' },
        B.whipTo('small', [1.2, 0.15, 0.4], { dur: 0.9, ease: 'out' })] },
  ];
  // S06 (line 4): ground level on the robot and the sneaker, dissolved in during S05's crane
  SUB[4] = [
    { tag: 'count', fr: 'LIV', P: [2.5, 0.42, 2.3], L: [0.95, 0.35, -0.1], dis: 0.15, drift: D0,
      beats: [B.push('three', 0.8, 1.1, { ease: 'in' }), B.crane('sinks', -14, { dur: 0.7, lead: -0.1 })] },
  ];
  // S07 (line 5 + line 6 to "He"): the neighbour's hops, tracked; whip back to the boxes sinking behind him
  SUB[5] = [
    { tag: 'nbr', fr: 'KIT', trk: ['nbr', [0, 1.6, 0], 1], L: [0, 0, 0], a: 48, e: 12, head: 0.055, hm: 0.58, drift: DF,
      beats: [B.orbit('fridge', -20, { dur: 0.8 }), B.crane('snack', -8, { dur: 0.5 })] },
  ];
  SUB[6] = [
    { cont: true, tag: 'sink', beats: [B.whipTo('every', [-2.5, 0.3, -1.8], { dur: 0.65 }), B.push('behind', 0.85, 0.8)] },
    { at: 'he', tag: 'sleep', fr: 'KIT', P: [-2.6, 3.4, -2.2], L: [-5.4, 3.3, -5.3], drift: D0,                     // S08 sunrise
      beats: [B.push('fridge', 0.8, 1.0)] },
  ];
  // S09 + S10 (line 7): Daniel walks to the lens and trips on nothing; dissolve to the imagined box
  SUB[7] = [
    { tag: 'walk', fr: 'UP', P: [6.6, 1.15, 1.1], L: [2.2, 1.45, 0], drift: D0,
      beats: [B.crane('trip', -14, { dur: 0.6 }), B.push('everything', 0.75, 0.7, { ease: 'out' })] },
    { at: "i'd", tag: 'box', fr: 'KIT', P: [-0.4, 0.45, 1.6], L: [-1.9, 0.6, -0.8], dis: 0.18, drift: D0,
      beats: [B.whipTo(0, [-1.9, 1.6, -0.8], { dur: 0.8, ease: 'out' })] },
  ];
  // S11 (line 8): past the nightlight onto Mia, snap pull-out + crane up on "scared of the dark"
  SUB[8] = [
    { tag: 'mia', fr: 'UP', P: [20.5, 1.5, -2.35], L: [19.3, 1.6, 0.0], dis: 0.15, drift: D0,
      beats: [B.pullOut('scared', 2.0, 18, { dur: 0.8 })] },
  ];
  // S12 (line 9): the promise two-shot at her door, orbit to the OTS onto Mia
  SUB[9] = [
    { tag: 'side', fr: 'UP', L: [15.15, 1.55, 0.0], a: -48, e: 2, r: 3.2, drift: D0,
      beats: [B.orbit('if', -16, { dur: 0.8 }), B.push('scream', 0.8, 1.0)] },
  ];
  // S13 (line 10): from behind Daniel (dissolve in during the orbit), push onto the crossed fingers
  SUB[10] = [
    { tag: 'behind', fr: 'UP', P: [11.9, 1.05, -1.0], L: [14.6, 1.25, 0.0], dis: 0.12, drift: D0,
      beats: [{ at: 'with', lookTo: [14.3, 0.95, 0.05], dolly: 0.55, dur: 0.9, ease: 'inOut' }] },
  ];
  // S14 (line 11): THE PLANT, ground level along the line from his door, crane up on "from my door to hers"
  SUB[11] = [
    { tag: 'row', fr: 'UP', P: [0.35, 0.42, -0.95], L: [9.0, 0.45, 0.3], drift: DF,
      beats: [B.track('down', [10.2, 0.45, 0.3], 1.0), { at: 'from', P: [1.6, 3.7, 1.0], dur: 0.9, ease: 'out' }] },
  ];
  // S15 (line 12): Mia salutes the bunny, low; push as she turns to the lens
  SUB[12] = [
    { fr: 'UP', P: [2.5, 0.85, 1.35], L: [5.1, 1.2, 0.4], drift: D0, beats: [B.push('for', 0.75, 0.9), B.orbit('for', 15)] },
  ];
  // S16 (line 13): sunrise, a 3/4 leading track as he stumbles over a guard every two steps
  SUB[13] = [
    { tag: 'out', fr: 'UP', trk: DAN(1.0), L: [0, 0, 0], a: 108, e: 6, head: 0.065, drift: DF,   // the -Z side of the hall: his half-open door leaf stays at the left edge
      beats: [B.crane('guard', -10, { dur: 0.45 }), B.orbit('steps', -14, { dur: 0.6 })] },
  ];

  // ------------------------------------------------------------------ ACT 2 (lines 14-27)
  SUB[14] = [
    // S17 ground level at the duck: the foot, the squeak, flat on his face toward the lens
    { fr: 'UP', P: [3.1, 0.38, -0.5], L: [1.0, 0.45, 0.0], drift: D0,
      beats: [{ at: 'sent', P: [4.2, 0.9, -0.6], lookTo: [2.4, 0.7, 0.0], dur: 0.7, ease: 'out' }] },
    // S18 past her headboard: the guards land on her bed in the foreground
    { at: 'i', tag: 'throw', fr: 'UP', P: [20.7, 3.1, 1.45], L: [16.2, 1.45, 0.0], drift: DF, beats: [B.crane('guard', -8, { dur: 0.6 })] },
  ];
  // S19 (line 15): OTS over Daniel onto Mia, CRASH 1 on "No!", snap pull-out on "They"
  SUB[15] = [
    { tag: 'ots', fr: 'UP', trk: MIA(1.5), L: [0, 0, 0], a: -75, e: 6, head: 0.06, hm: M, drift: D0, dof: true,
      beats: [B.crashIn('no', 0.26, { lead: -0.06, dur: 0.42 }), B.pullOut('they', 3.0, 12, { dur: 0.55 })] },
  ];
  // S20 (line 16): from the window, the sun goes, tilt to the black floor, whip to his bed, whip to hers
  SUB[16] = [
    { tag: 'win', fr: 'UP', P: [7.5, 1.0, 1.7], L: [7.2, 2.7, -2.2], drift: DF,
      beats: [B.whipTo('down', [6.4, 0.0, -0.6], { dur: 0.6, ease: 'out' }), B.whipTo('i', [-0.9, 2.4, 0.0], { dur: 0.6 }),
        B.whipTo('she', [16.9, 1.9, 0.3], { dur: 0.7 }), B.push('hers', 0.75, 0.8, { ease: 'out' })] },
  ];
  // S21 (line 17): DREAD 2, the clock and the nightlight in the foreground, Mia beyond; it dies on "died"
  SUB[17] = [
    { fr: 'UP', P: [20.45, 1.3, -3.05], L: [19.3, 1.7, 0.1], drift: DR },
  ];
  // S22 (line 18): CRASH 2 on "DANNY!" (opens moving), snap pull-out + crane on "I'm coming to you!"
  SUB[18] = [
    { fr: 'UP', L: [19.2, 2.1, 0.1], a: -90, e: 5, head: 0.085, hm: M, drift: D0, dof: true,
      // on "I'm" she drops to crawl toward her door (-X, x 18.9 -> 16.9 by the cut): the snap pull-out goes up and round to her
      // -Z side, so the lens never backs into the door wall (x 16.2) and she crawls toward it (act2 crawl() moves the model, not
      // the group, so a trk on 'mia' would aim at the hall: keep L explicit)
      beats: [B.crashIn(0, 0.34, { dur: 0.42, ease: 'out' }), { at: "i'm", P: [18.9, 2.5, -1.7], lookTo: [17.2, 1.4, 0.3], dur: 0.7, ease: 'out' }] },
  ];
  // S23 (line 19 + line 20 to "Mia"): his bed at his door, orbit as he leans, push out through the door into the moonlit hall
  SUB[19] = [
    { fr: 'UP', P: [-3.5, 2.5, 3.6], L: [-0.8, 1.9, 0.1], drift: { v: 0.1, yaw: 0.1, pitch: 0.05, push: 0.3, mode: 'wander' },
      beats: [B.orbit('leaned', -40, { dur: 0.8 }), { at: 'opened', P: [1.1, 1.7, 0.0], dur: 1.2, ease: 'inOut' },   // through the doorway on its centre line
        B.whipTo('opened', [9.0, 0.6, -0.4], { dur: 1.2 })] },
  ];
  SUB[20] = [
    { cont: true, tag: 'pov', beats: [{ at: 'black', P: [2.4, 1.0, 0.0], lookTo: [9.0, 0.3, -0.2], dur: 0.8, ease: 'out' }] },   // forward and down over the black (a crane round the far L swung the lens back into his room)
    // S24 (line 20 "Mia..." + line 21): low over the black water at her doorway; DREAD 3 creep
    { at: 'mia', fr: 'UP', P: [13.35, 0.45, 0.95], L: [16.0, 1.6, 0.2], dis: 0.12, drift: DR,
      beats: [B.push('crawling', 0.85, 2.2, { ease: 'inOut' })] },
  ];
  SUB[21] = [{ cont: true }];
  // S25 (line 22 to "She"): CRASH 3 on "STOP!", snap pull-out before the cut;  S26: Mia at the edge
  SUB[22] = [
    { tag: 'dan', fr: 'UP', L: [-0.1, 2.1, 0.0], a: 90, e: -8, head: 0.07, drift: D0, dof: true,
      beats: [B.crashIn('stop', 0.3, { lead: -0.1, dur: 0.45 }), B.pullOut('stop', 2.6, 10, { lead: 0.42, dur: 0.38 })] },
    { at: 'she', tag: 'mia', fr: 'UP', L: [15.95, 1.9, 0.3], a: -95, e: -6, head: 0.09, hm: M, drift: D0,
      beats: [B.orbit('loud', 20, { dur: 0.6 })] },
  ];
  // S27 (line 23 to "It"): LR, high on the couch island and the black stairs;  S28: me or nobody, snap pull-out + crane
  SUB[23] = [
    { tag: 'liv', fr: 'LIV', P: [4.4, 3.2, 3.0], L: [-1.6, 1.4, -2.8], drift: DF, beats: [B.crane('stuck', -12, { dur: 0.7 }), B.push('stuck', 0.8, 0.8)] },
    { at: 'it', tag: 'dan', fr: 'UP', L: [-0.3, 2.1, 0.0], a: 80, e: -6, head: 0.15, drift: D0,
      beats: [B.pullOut('nobody', 3.3, 28, { dur: 0.6, lead: -0.05 })] },
  ];
  // S29 (line 24): over her pillow, the pile, Mia's back; whip down through her door to his warm doorway (dissolve in)
  SUB[24] = [
    { tag: 'pile', fr: 'UP', P: [20.6, 3.3, -1.05], L: [17.1, 1.3, 0.0], dis: 0.15, drift: DF,
      beats: [B.whipTo('where', [1.0, 2.0, 0.0], { dur: 0.6 }), B.push('thrown', 0.8, 0.8)] },
  ];
  // S30 (line 25): from the hall at his door, he throws; the camera flies back and up as the four things land in a line
  SUB[25] = [
    { tag: 'line', fr: 'UP', P: [4.2, 1.6, -1.25], L: [0.0, 1.9, 0.0], drift: DF,
      beats: [{ at: 'door', P: [9.6, 3.2, 1.0], dur: 1.3, ease: 'inOut' }, B.whipTo('door', [3.6, 0.3, 0.0], { dur: 1.3 }),
        B.crane('two', -6, { dur: 0.5 })] },
  ];
  // S31 (line 26): 3/4 leading track, he hops toward the lens
  SUB[26] = [
    { fr: 'UP', trk: ['dan', [0, 1.2, 0], 0.75], L: [3.2, 1.2, 0], a: 74, e: 4, head: 0.055, drift: DF,
      beats: [B.orbit('backpack', 10, { dur: 0.6 }), B.crane('shoe', 8, { dur: 0.5 })] },
  ];
  // S32 (line 27 to "She"): OTS over Mia down the hall to him;  S33: DREAD 4, she freezes
  SUB[27] = [
    { tag: 'ots', fr: 'UP', P: [17.7, 2.55, 0.75], L: [6.6, 1.9, 0.0], drift: DF, beats: [B.push('coming', 0.8, 0.7)] },
    { at: 'she', tag: 'mia', fr: 'UP', L: [16.0, 1.9, 0.25], a: -100, e: -4, head: 0.1, hm: M, drift: DR },
  ];

  // ------------------------------------------------------------------ ACT 3 (lines 28-41)
  // S34 (line 28): low ahead of him looking back at the sinking line; snap pull-out + crane on "Halfway there"
  SUB[28] = [
    { fr: 'UP', P: [9.7, 0.5, 0.55], L: [4.6, 1.15, -0.2], drift: DF,
      beats: [B.pullOut('halfway', 1.5, 18, { dur: 0.7 })] },
  ];
  // S35 (line 29): ground level on the sinking shoe, crane up his body on "One"; DREAD 5 through "Two." and the silence
  SUB[29] = [
    { fr: 'UP', P: [7.35, 0.3, 0.6], L: [6.6, 0.22, 0.0], drift: DR,
      beats: [{ at: 'one', P: [8.4, 0.5, 0.9], lookTo: [6.6, 1.85, 0.0], dur: 1.0, ease: 'out' }] },
  ];
  // S36 (line 30): CRASH 4 on "THROW THEM!", snap pull-out before the cut
  SUB[30] = [
    { fr: 'UP', L: [6.6, 1.95, 0.0], a: 90, e: -6, head: 0.06, drift: D0, dof: true,
      beats: [B.crashIn('throw', 0.26, { lead: -0.08, dur: 0.45 }), B.pullOut('them', 2.8, 12, { lead: 0.32, dur: 0.36 })] },
  ];
  // S37 (line 31): OTS over Mia as she throws, the camera flies out after the duck to land in front of him
  SUB[31] = [
    { fr: 'UP', P: [18.5, 2.6, -0.95], L: [8.4, 1.0, 0.0], drift: DF,
      beats: [{ at: 'duck', P: [11.0, 1.55, 0.85], dur: 1.0, ease: 'inOut' }, B.push('jump', 0.8, 0.6)] },
  ];
  // S38 (line 32): 3/4 leading track over bunny and frog, crane up on "Each one" to show the even spacing
  SUB[32] = [
    { fr: 'UP', P: [14.2, 0.85, 0.55], L: [8.4, 1.6, 0.0], drift: { v: 0.08, yaw: 0.1, pitch: 0.05, push: 0.4, mode: 'wander' },   // a tracked lens ran past the hall end into her door frame
      beats: [B.whipTo('frog', [10.2, 1.3, 0.0], { dur: 0.65 }), { at: 'each', P: [14.4, 3.3, 1.0], lookTo: [8.0, 0.2, -0.2], dur: 0.9, ease: 'out' }] },
  ];
  // S39 (line 33): OTS behind Daniel on the frog onto Mia heaving the bear; tilt down with the short landing
  SUB[33] = [
    { fr: 'UP', P: [10.5, 3.0, -1.1], L: [16.4, 1.6, 0.1], drift: DF,
      beats: [B.whipTo('heavy', [13.1, 0.3, 0.1], { dur: 0.7 }), B.push('short', 0.8, 0.7)] },
  ];
  // S40 (line 34 to "The"): behind him onto the bear, snap pull-out + crane on "two jumps away"
  SUB[34] = [
    { fr: 'UP', L: [13.0, 2.0, 0.0], a: -112, e: 18, head: 0.09, drift: D0,
      beats: [B.pullOut('two', 1.65, 20, { dur: 0.7 })] },
    // S41 (line 34 "The bear..." + line 35 to "Not"): DREAD 6 low on the sinking bear; CRASH 5 on "jump"; pull-out on "everything"
    { at: 'the', fr: 'UP', P: [14.6, 0.5, 1.3], L: [13.0, 1.75, 0.0], drift: DR, dof: true,
      beats: [] },
  ];
  SUB[35] = [
    { cont: true, beats: [B.crashIn('jump', 0.42, { lead: -0.05, dur: 0.45 }), B.pullOut('everything', 2.2, 14, { dur: 0.5 })] },
    // S42: the leap; the lens low at her doorway, the look follows him over the lens into her room (riser into the next cut)
    { at: 'not', fr: 'UP', P: [14.1, 0.7, -1.25], L: [0, 0, 0], trk: DAN(1.0), drift: 0 },
  ];
  // S43 (line 36): THE SHAKE on "crashed", side of her bed, hard cut with a riser
  SUB[36] = [
    { fr: 'UP', L: [18.4, 1.6, 0.2], a: 0, e: 8, head: 0.07, drift: D0, riser: 0.45, thump: 1.4, shakeAt: 'crashed' },
  ];
  // S44 (line 37 to "They're#1"): the hug, orbit to the OTS over Daniel onto Mia
  SUB[37] = [
    { fr: 'UP', L: [17.8, 2.0, 0.05], a: -30, e: 4, head: 0.09, hm: M, drift: D0,
      beats: [B.orbit("they're", 62, { dur: 0.9 }), B.crane("they're", 12, { dur: 0.9 })] },
    // S45: THE TWIST, through her doorway onto Daniel; CRASH 6 on "path"; pull-out on "come"
    { at: "they're#1", fr: 'UP', P: [13.9, 1.95, 0.35], L: [18.1, 2.2, 0.3], drift: DF, dof: true,
      beats: [B.crashIn('path', 0.24, { lead: -0.06, dur: 0.48 }), B.pullOut('come', 2.0, 8, { dur: 0.55 })] },
  ];
  // S46 (line 38): the night line from his bed foot, the camera hops one jump per beat, then rises to above the hall
  const HOP = k => ({ at: 0.12 + 0.5 * k, move: [1.8, 0, 0], dur: 0.46, ease: 'inOut' });
  SUB[38] = [
    { tag: 'b', fr: 'UP', P: [-0.2, 2.0, 0.35], L: [9.0, 0.35, 0.0], drift: DF,
      beats: [HOP(0), HOP(1), HOP(2), HOP(3), { at: 'exactly', P: [6.0, 13.5, 0.0], lookTo: [8.6, 0.0, 0.0], dur: 1.0, ease: 'inOut' }] },
  ];
  // S47 ENDING (lines 39-41, 7.8 s, no fade): low profile from the -Z wall as he crosses the frame stumbling over a guard every
  // two steps (the remembered mornings), pan with him; on "Now" up and round to his door end: the two of them kneel facing the
  // lens setting guards down, the line receding behind them; on "No" (lead 0.12) down to a low 3/4 behind Daniel (the move hides
  // the act's shift of the pair along the line) and an 'in'-eased push past his open hand down the evenly spaced line to Mia.
  SUB[39] = [
    { fr: 'UP', P: [3.4, 0.45, -1.75], L: [1.8, 1.0, 0.3], drift: { v: 0.1, yaw: 0.2, pitch: 0.1, push: 0.2, mode: 'wander' },   // low profile: he crosses the frame, a stumble every two steps
      beats: [{ at: 'tripping', lookTo: [4.6, 0.9, 0.3], dur: 1.3, ease: 'inOut' }] },
  ];
  SUB[40] = [{ cont: true, beats: [{ at: 'now', P: [2.2, 1.45, -0.6], lookTo: [5.8, 0.9, 0.0], dur: 0.8, ease: 'out' },   // round to his door end: they kneel facing the lens, the line behind them
    B.push('and', 0.85, 1.0, { ease: 'inOut' })] }];
  SUB[41] = [{ cont: true, beats: [{ at: 'no', lead: -0.12, P: [4.4, 0.5, -1.4], lookTo: [9.0, 0.7, 0.2], dur: 0.7, ease: 'inOut' },   // low 3/4 down the line
    B.push('fingers', 0.8, 1.3, { ease: 'in' })] }];

  // faces (hard swaps on keywords, carried across cuts), the SFX caption
  E.faceTL('mia', [[[15, 'screamed'], 'f_c_scream'], [[18, 'danny'], 'f_c_scream'], [[27, 'froze'], 'f_c_gasp']]);
  E.sfxCap([31, 'jump', 0.08], 0.5, 'SQUEAK');

  // stand-in staging for the hook (lines 0-1) so its framing can be judged: Daniel at the hall window, then on his bed foot
  const stand = i => (u, t) => {
    const Tn = CUR.T, O = E.FRAMES.UP, U = (x, y, z) => v3(x, y, z).add(O);
    look(Tn < 1.6 ? 'sunset' : 'evening', U(7.2, 0, 0));
    const tE = 1.95, tB = 2.95;
    if (SET.danDoorOpen) SET.danDoorOpen(1);
    if (Tn < tE) S('dan', U(7.0, 0, -1.0), -2.5, { t: Tn, face: 'normal' });   // 3/4 to the lens, the window behind him
    else if (Tn < tB) { const k = clamp((Tn - tE) / (tB - tE)); S('dan', U(lerp(7.0, -0.3, ease(k)), 0.6 * Math.sin(PI * k) * (k > 0.7 ? 1 : 0) + (k > 0.85 ? 1.03 * (k - 0.85) / 0.15 : 0), 0), PI / 2, { t: Tn, run: true, face: 'shock' }); }
    else S('dan', U(-0.3, 1.03, 0), -PI / 2 + 0.2, { t: Tn, face: Tn > 3.5 ? 'worried' : 'shock' });
    if (SET.floorFront) { const k = clamp((Tn - 1.85) / 1.2); if (k > 0) SET.floorFront('up', ease(k), U(7.2, 0, -2.2)); }
    E.cam();
  };
  // stand-in for line 35 (the r8 cut needs him to hold on the sinking bear until "Not"; the current act3 has him leap on "Biggest")
  const orig35 = T.SHOTS[35];
  T.SHOTS[35] = (u, t, d, i) => { orig35(u, t, d, i); const tn = E.lineWordTime(35, 'not', 0) ?? 108.3;
    if (CUR.T < tn - 0.05) { const O = E.FRAMES.UP; S('dan', v3(13.0, 0.1, 0).add(O), -PI / 2, { t: CUR.T, face: 'worried' }); E.cam(); } };
  const orig1 = T.SHOTS[1];
  T.SHOTS[0] = stand(0); T.SHOTS[1] = (u, t, d, i) => (CUR.T < 6.1 ? stand(1)(u, t) : orig1(u, t, d, i));   // the hook segment runs to "Nobody"
}
