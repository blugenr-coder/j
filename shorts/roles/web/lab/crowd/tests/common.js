const { camera, look, v3, THREE } = L;
const D = { THREE, RBX: L.RBX, AVMETA: L.AVMETA, headTex: L.headTex, faceVar: L.faceVar, parent: L.world, AV_SCALE: 0.407 };
const H = { clip: L.clip, rot: L.rot, aim: L.aim, CLIPS: L.CLIPS };
const shot = (C, t, TL, cp, ct, fov = 50) => { L.frame(() => { look('day'); camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(...cp); camera.lookAt(...ct); C && (C.stats = CR.crowdFrame(C, t, TL, camera, H)); }); };
const strip = async (C, name, TL, cp, ct, t0, t1, n, fov) => { for (let k = 0; k < n; k++) { const t = t0 + (t1 - t0) * k / Math.max(1, n - 1); shot(C, t, TL, typeof cp === 'function' ? cp(t) : cp, typeof ct === 'function' ? ct(t) : ct, fov); await snap(`${name}/f${String(k).padStart(3, '0')}.png`); } };
