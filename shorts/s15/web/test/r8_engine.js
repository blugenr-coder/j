// r8 engine test (not story): TEST=r8_engine. Lines 15-16 re-shot with the r8 camera grammar on top of act 2's staging:
//   one shot across both lines (cont), drift, a crash dolly-in on "No", a snap pull-out + crane on "They", a whip onto Daniel
//   on "bed", a 0.15 s dissolve into a second angle on "She", the one shake on "hers" with a crash-in and depth of field.
// Also line 22 as a single wide shot with a crash-in on "stop" and a hard face swap carried into line 23 (face timeline),
// and an SFX caption over the gap. Run: TEST=r8_engine T0=38.9 T1=46 node src/render_range.js video 360 640 24
export default function (E, T) {
  const { B } = E;
  T.SUB[15] = [
    { tag: 'ots', fr: 'UP', L: [15.7, 1.3, 0], a: -68, e: 6, head: 0.06, hm: 0.41, fov: 85, ease: 'out', drift: 0.2, dof: true,
      beats: [B.crashIn('no', 0.38, { lead: -0.05 }), B.pullOut('they', 2.8, 22)] },
  ];
  T.SUB[16] = [
    { cont: true, beats: [B.whip('bed', 40)] },
    { at: 'she', fr: 'UP', L: [16.9, 1.25, 0.25], trk: ['mia', [0, 1.15, 0], 1], a: -100, e: 10, head: 0.07, hm: 0.41, fov: 85, dis: 0.15,
      dof: true, riser: 0.4, shakeAt: 'hers', beats: [B.crashIn('hers', 0.4, { lead: -0.35 })] },
  ];
  // 19-21: a whip-and-push chain in the moonlit hall, then a near-still dread beat
  T.SUB[19] = [
    { trk: ['dan', [0, 1.35, 0], 1], L: [0, 0, 0], a: -110, e: 14, head: 0.07, fov: 85, ease: 'inOut',
      beats: [B.orbit('leaned', 35, { dur: 0.9 }), B.push('opened', 0.7, 0.8)] },
  ];
  T.SUB[20] = [
    { fr: 'UP', P: [0.6, 2.4, 1.2], L: [8, 0.6, 0], fov: 85, dis: 0.12,
      beats: [B.track('mia', [14.5, 0.9, 0], 1.1), B.crashIn('edge', 0.45, { lead: -0.2 })] },
  ];
  T.SUB[21] = [
    { trk: ['mia', [0, 1.0, 0], 1], L: [0, 0, 0], a: -95, e: 30, head: 0.045, fov: 85, drift: { v: 0.07 } },
  ];
  T.SUB[22] = [
    { fr: 'UP', L: [16.6, 1.3, 0.2], a: -80, e: 12, head: 0.05, hm: 0.41, fov: 85, drift: { v: 0.2, mode: 'wander' },
      beats: [B.crashIn('stop', 0.36, { lead: -0.1 }), B.pullOut('screaming', 2.5, 15)] },
  ];
  E.faceTL('mia', [[[22, 'stop'], 'f_c_scream'], [[23, 'nobody'], 'f_c_worried']], { force: true });
  E.sfxCap([16, 'hers', 0.3], 0.5, 'thud');
}
