// s14 REDO r2 (CAST part): Dad's clean face, Mia's ledge poses (SET.edgePeek / slipOff / slipping), the hand grip (SET.holdBread /
// SET.holdProp). No captions. Run: TEST=rv14c2 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
//   0 Dad close (happy)   1 Dad close (talk)   2 Dad close (normal)   3 Dad medium   4 Dad 'smile' (line 37)  5 Dad close 3/4
//   6 Mia peek (side)   7 Mia peek (front, from the drop)   8 teeter (slipOff k 0.2)   9 slip k 0.45   10 slip k 0.7 (side)
//   11 loaves held: Daniel (hanging), Mia (out), Dad burnt (up)   12 eatBread at the mouth (k 1) + away (k 0)   13 loaf close-up
import { nocap } from './rv14_nocap.js';
export default function (E, T) {
  nocap();
  const { v3, PI, look, cam, S, SET, THREE } = E;
  const Z0 = 8, LH = 2.0;
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(4, LH, 3), new THREE.MeshStandardMaterial({ color: 0x6a5a50, roughness: 0.95 }));
  const LX = -300, LZ = 300;   // the open model-sheet lot (village14's), clear of the street lanterns
  ledge.position.set(LX - 2.0, LH / 2, LZ); ledge.castShadow = ledge.receiveShadow = true; ledge.visible = false; E.world.add(ledge);
  const P = v3(LX - 0.22, LH, LZ), OUT = v3(1, 0, 0);
  const Lp = (x, y, z) => [LX + x, y, LZ + z];
  const V = {};
  const dad = (face, ry = PI) => t => S('dad', v3(0, 0, Z0), ry, { t, face, calm: true });
  V[0] = { look: 'mday', P: [0.3, 2.55, Z0 + 1.7], L: [0, 2.45, Z0], fn: dad('happy') };
  V[1] = { look: 'mday', P: [0.3, 2.55, Z0 + 1.7], L: [0, 2.45, Z0], fn: dad('talk') };
  V[2] = { look: 'mdawn', P: [0.3, 2.55, Z0 + 1.7], L: [0, 2.45, Z0], fn: dad('normal') };
  V[3] = { look: 'mday', P: [0.6, 2.0, Z0 + 4.6], L: [0, 1.7, Z0], fn: dad('happy') };
  V[4] = { look: 'mdawn', P: [0.3, 2.55, Z0 + 1.7], L: [0, 2.45, Z0], fn: dad('smile') };
  V[5] = { look: 'mhome', P: [1.3, 2.5, Z0 + 1.4], L: [0, 2.42, Z0], fn: dad('grin') };
  const led = fn => t => { ledge.visible = true; fn(t); };
  V[6] = { look: 'mday', P: Lp(-0.6, 3.2, 3.6), L: Lp(-0.3, 2.8, 0), fn: led(t => SET.edgePeek('mia', P, OUT, t)) };
  V[7] = { look: 'mday', P: Lp(2.6, 2.9, 0.9), L: Lp(-0.2, 2.75, 0), fn: led(t => SET.slipOff('mia', P, OUT, 0, t, { face: 'happy' })) };
  V[8] = { look: 'mday', P: Lp(1.6, 3.1, 3.4), L: Lp(-0.1, 2.8, 0), fn: led(t => SET.slipOff('mia', P, OUT, 0.2, t, { face: 'scared' })) };
  V[9] = { look: 'mday', P: Lp(1.2, 2.8, 4.2), L: Lp(0.4, 2.4, 0), fn: led(t => SET.slipOff('mia', P, OUT, 0.45, t, { face: 'scared', drop: 1.5, fwd: 2.0 })) };
  V[10] = { look: 'mday', P: Lp(1.2, 2.4, 4.6), L: Lp(1.0, 1.9, 0), fn: led(t => SET.slipOff('mia', P, OUT, 0.7, t, { face: 'scared', drop: 1.5, fwd: 2.0 })) };
  V[11] = { look: 'mdawn', P: [0.2, 1.9, Z0 + 5.4], L: [0.2, 1.5, Z0], fn: t => {
    S('dan', v3(-1.6, 0, Z0), PI, { t, face: 'happy', calm: true }); SET.aim('dan', 'ArmR', 0.15, 0, 0.1); SET.holdBread('dan', 'ArmR', { steam: 1, t });
    S('mia', v3(0.2, 0, Z0 + 0.3), PI, { t, face: 'happy', calm: true }); SET.aim('mia', 'ArmR', 1.2, 0, 0.1); SET.holdBread('mia', 'ArmR', { steam: 1, t });
    S('dad', v3(2.0, 0, Z0), PI, { t, face: 'happy', calm: true }); SET.aim('dad', 'ArmR', 2.2, 0, 0.25); SET.holdBread('dad', 'ArmR', { burnt: true, t, roll: 0.25, s: 1.2 }); } };
  V[12] = { look: 'mdawn', P: [0.2, 1.8, Z0 + 3.8], L: [0, 1.55, Z0], fn: t => {
    SET.eatBread('dan', v3(-0.9, 0, Z0), PI + 0.25, t, { burnt: true, brows: 'burnt', k: 1 }); SET.eatBread('mia', v3(0.9, 0, Z0), PI - 0.25, t, { steam: 1, k: 0 }); } };
  V[13] = { look: 'mdawn', P: [1.7, 1.75, Z0 + 2.2], L: [0.55, 1.55, Z0 + 0.6], fn: t => {
    S('dan', v3(0, 0, Z0), PI + 0.3, { t, face: 'happy', calm: true }); SET.aim('dan', 'ArmR', 1.3, 0, 0.15); SET.holdBread('dan', 'ArmR', { burnt: true, t, roll: 0.25, s: 1.2 }); } };
  for (const [i, v] of Object.entries(V)) {
    T.SHOTS[i] = (u, t) => { ledge.visible = false; const f = v3(...v.L); look(v.look, f); v.fn(t); E.CUR.fill = 0.7;
      E.warm.position.copy(f).add(v3(-1.5, 2.5, 3)); E.warm.intensity = 2.0; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
