// s15 MODEL REVIEW 1 (sets / rain / roof rip): lenses on the set pieces from the angles docs/STAGING.md uses.
// Run: TEST=rev15s STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960   (logs 'REV15S <json>' once)
export default function (E, T) {
  const { v3, PI, look, cam, S, SET } = E;
  const M = SET.MAP, HZ = SET.HZ, R = SET.rain15;
  let logged = false;
  const info = () => { if (logged || !window.READY) return; logged = true; const hb = SET.hat15Obj ? new E.THREE.Box3().setFromObject(SET.hat15Obj) : null;
    console.warn('REV15S ' + JSON.stringify({ crawlA: M.FlashCrawl && [M.FlashCrawl.a.toArray(), R.open(M.FlashCrawl.a.x, M.FlashCrawl.a.z)], crawlB: M.FlashCrawl && [M.FlashCrawl.b.toArray(), R.open(M.FlashCrawl.b.x, M.FlashCrawl.b.z)],
      yard: [M.FlashYard.toArray(), R.open(M.FlashYard.x, M.FlashYard.z)], hat: hb && [hb.min.toArray().map(x => +x.toFixed(2)), hb.max.toArray().map(x => +x.toFixed(2))], home: M.Home && M.Home.toArray(), HZ, wet: (() => { const o = []; E.world.traverse(n => { if (n.isMesh && /Street|Square|Sidewalk|Cobble/i.test(n.name)) { const m = Array.isArray(n.material) ? n.material[0] : n.material; o.push([n.name, m.roughness, m.metalness, m.envMapIntensity, !!m.roughnessMap, m.userData.wet15]); } }); return o; })() })); };
  const roofA = u => ({ look: 'rnight', P: [-3.2, 1.5, HZ + 4.5], L: [12.7, 5.2, HZ], fn: () => { R.draw({ k: 'storm', wind: [0.35, 0.1] }); SET.roof15(u); if (u >= 0 && u < 0.9) R.lightning(u, { az: 0.5, seed: 3 }); } });
  const roofB = u => ({ look: 'rnight', P: [8.6, 1.4, HZ + 4.6], L: [12.7, 5.5, HZ - 0.5], fn: () => { R.draw({ k: 'storm', wind: [0.35, 0.1] }); SET.roof15(u); } });
  const V = {
    0: roofA(-1), 1: roofA(0.15), 2: roofA(0.45), 3: roofA(0.9), 4: roofA(1.6),
    5: roofB(0.3), 6: roofB(0.9),
    7: { look: 'rnight', P: [0.3, 1.6, HZ + 10], L: [0, 1.5, HZ - 6], fn: () => R.draw({ k: 'storm', wind: [0.35, 0.1] }) },
    8: { look: 'rnight', P: [0.3, 1.6, HZ + 10], L: [0, 1.5, HZ - 6], fn: () => R.draw({ k: 'drizzle' }) },
    9: { look: 'rflash', P: [9.2, 0.6, HZ + 4.8], L: [7.6, 0.25, HZ + 1.6], fn: () => { SET.flashYard15(true); R.draw({ k: 0.4 }); } },
    10: { look: 'rshelter', P: [-13.9, 1.75, HZ + 1.0], L: [-6.9, 1.4, HZ - 0.2], fn: () => { SET.shelterDoor15(1); SET.shelterPane15('storm'); R.draw({ k: 'storm', wind: [0.35, 0.1] }); } },
    11: { look: 'rshelter', P: [-11.5, 2.6, HZ - 0.2], L: [-9.6, 0, HZ + 1.8], fn: () => {} },
    12: { look: 'rnight', P: [1.4, 0.55, -11.6], L: [0.5, 0.15, -12.75], fn: () => { R.draw({ k: 0.7 }); SET.hat15(0.6, { k: 1 }); } },
    13: { look: 'rnight', P: [M.FlashYard.x - 2.2, 1.0, HZ + 5.2], L: [M.FlashYard.x + 0.4, 0.3, HZ + 1.8], fn: () => { R.draw({ k: 'storm', wind: [0.35, 0.1] }); } },
  };
  for (const [i, v] of Object.entries(V)) { T.SHOTS[i] = (u, t) => { look(v.look, v3(...v.L)); v.fn(t); info(); cam(); }; T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }]; }
}
