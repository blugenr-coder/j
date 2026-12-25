// s18 "Don't Move When The Music Stops" - OUR HOUSE INSIDE (web/story/m18/rooms18.js). DESIGN part block-in.
// THE LIVING ROOM (line 9 "Dad's TV, mid-game. MIA, THE PLUG!") at SET.MAP.Living18 = world (300, 0, -400): the s8 / s11
// gd_living_room shell (x -8 .. 8, z -6.5 .. 6.5, the front wall z +6.5 with two windows, stairs on the left wall), the couch
// (z -0.6, facing +Z: 6.6 m from the TV), coffee table, rug, floor lamp, bookshelf; THE TV on its stand against the front wall (z 6.0, screen facing
// -Z = the couch), its black cord running down the wall to a BIG readable WALL SOCKET (plate 0.34 x 0.5, at x +1.75, y 0.55 on
// the front wall) with the white PLUG in it. SET.livPlug.pull(k): k 0 in the socket .. 1 yanked out in Mia's fist (the plug part
// attaches it to her hand; here a pure pose by k). SET.tvOn(k) the screen (game picture) 1 .. 0 black.
// The kitchen (blender, lines 8 / 10) and the bathroom mirror (6) + the school trophy shelf (7) are listed in docs/ASSETS.md for
// the sets / props parts (crib: s13 cw_kitchen_room + world17 tile floor).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const R18_OWN = ['gd_living_room', 'gd_couch', 'gd_tv_stand', 'gd_coffee_table', 'in_lamp_floor', 'in_rug', 'in_bookshelf_full', 'in_plant_pot', 'gd_remote'];
const LOADED = {};
await Promise.all(R18_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('rooms18: no ' + n); } }));

export function rooms18(E, ST) {
  const { THREE, PI, v3, world, SET, place, canvasTex } = E;
  Object.assign(E.G, LOADED);
  const L0 = SET.MAP.Living18 = v3(300, 0, -400);
  const LV = SET.lv = (x, y, z) => v3(L0.x + x, L0.y + y, L0.z + z);
  const G = new THREE.Group(); G.name = 'Living18'; G.position.copy(L0); world.add(G); G.updateMatrixWorld(true);   // (floors are measured in world space)
  const at = (n, x, y, z, ry, s = 1, rc = null) => place(n, v3(x, y, z), ry, s, rc, { parent: G, shadow: true });
  const room = SET.living18 = at('gd_living_room', 0, 0, 0, 0);
  room.traverse(n => { if (n.isMesh && /FloorWater/.test(n.name)) n.visible = false; });
  { const f = room.getObjectByName('Floor') || room.getObjectByName('FloorSlab'); if (f) { if (SET.addFloor) SET.addFloor(f); else { f.updateMatrixWorld(true); (SET.FLOORS = SET.FLOORS || []).push({ m: f, box: new THREE.Box3().setFromObject(f) }); } } }
  SET.couch18 = at('gd_couch', 0, 0, -0.6, 0, 1, { CouchFabric: 0x7aa0c8 });
  at('gd_coffee_table', 0, 0, 1.6, 0.05); at('in_rug', 0, 0.004, 1.4, 0, 1.6, { RugWool: 0xe0a0b8 });
  at('in_lamp_floor', 2.9, 0, -1.4, 0); at('in_bookshelf_full', 7.6, 0, -2.0, -PI / 2); at('in_plant_pot', 6.3, 0, 5.85, 0.6);
  const tv = SET.tv18 = at('gd_tv_stand', 0, 0, 6.0, PI);
  // the TV picture: a ball game (green pitch, a scoreboard) on the screen; tvOn(k) dims it to black
  let scr = null; tv.traverse(n => { if (n.isMesh && n.material.name === 'GlowScreen') { n.material = n.material.clone(); scr = n; } });
  const game = canvasTex(512, 300, (g, w, h) => { g.fillStyle = '#2f9a48'; g.fillRect(0, 0, w, h); g.fillStyle = '#3aac56'; for (let k = 0; k < 8; k++) g.fillRect(k * 64, 0, 32, h);
    g.strokeStyle = '#f4f4f4'; g.lineWidth = 5; g.strokeRect(20, 30, w - 40, h - 60); g.beginPath(); g.arc(w / 2, h / 2, 50, 0, 2 * PI); g.stroke(); g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w / 2, h - 30); g.stroke();
    for (const [x, y, c] of [[150, 120, '#e03a3a'], [190, 170, '#e03a3a'], [340, 140, '#3a6ae0'], [300, 200, '#3a6ae0']]) { g.fillStyle = c; g.fillRect(x - 7, y - 16, 14, 26); g.fillStyle = '#f2d0b0'; g.fillRect(x - 5, y - 26, 10, 10); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(258, 150, 7, 0, 2 * PI); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(16, 10, 150, 34); g.fillStyle = '#fff'; g.font = '700 24px Fred'; g.fillText('2 - 2   89:59', 24, 36); });
  if (scr) { scr.material.map = game; scr.material.emissive = new THREE.Color(0xffffff); scr.material.emissiveMap = game; scr.material.emissiveIntensity = 0.9; scr.material.color.setHex(0xffffff); scr.material.needsUpdate = true; }
  SET.tvOn18 = k => { if (!scr) return; scr.material.emissiveIntensity = 0.9 * k; scr.material.color.setScalar(k > 0.02 ? 1 : 0.02); };
  // the WALL SOCKET (big, readable) + the cord from the TV's back down the wall + the PLUG in the socket
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
  const plate = M(0xf6f2ea, { name: 'R18Socket' }), hole = M(0x2a2a2e, { name: 'R18SocketHole' }), cordM = M(0x18181c, { name: 'R18Cord' }), plugM = M(0xfafafa, { name: 'R18Plug' });
  const WZ = 6.44;   // the inner face of the front wall (measured on the render: the TV stand's back is at z 6.36)
  const SK = new THREE.Group(); SK.position.set(1.75, 0.55, WZ); SK.scale.setScalar(1.4); G.add(SK); SK.name = 'WallSocket';
  const ad = (geo, m, x, y, z, p) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  { const RB = new THREE.BoxGeometry(0.34, 0.5, 0.03); ad(RB, plate, 0, 0, -0.015, SK);
    for (const y of [0.11, -0.11]) { ad(new THREE.BoxGeometry(0.03, 0.07, 0.01), hole, -0.05, y, -0.031, SK); ad(new THREE.BoxGeometry(0.03, 0.07, 0.01), hole, 0.05, y, -0.031, SK); } }
  const PLUG = new THREE.Group(); PLUG.name = 'LivPlug'; G.add(PLUG);
  ad(new THREE.BoxGeometry(0.22, 0.19, 0.13), plugM, 0, 0, -0.065, PLUG); ad(new THREE.BoxGeometry(0.14, 0.12, 0.09), plugM, 0, 0, -0.17, PLUG);
  const CORD = new THREE.Mesh(new THREE.BufferGeometry(), cordM); CORD.castShadow = true; G.add(CORD);
  const tvBack = v3(0.55, 1.05, 6.3);
  SET.livPlug = { socket: LV(1.75, 0.70, WZ - 0.05), plug: PLUG,
    pull(k, hand) {   // k 0 in the socket (upper outlet) .. 1 out (at `hand`, a world point, or 0.9 m out from the wall)
      const s = v3(1.75, 0.70, WZ - 0.05), out = hand ? G.worldToLocal(hand.clone()) : v3(1.4, 0.95, WZ - 0.9);
      const p = s.clone().lerp(out, k); PLUG.position.copy(p); PLUG.rotation.set(0, 0, k * 0.6);
      const mid = tvBack.clone().lerp(p, 0.5); mid.y = Math.min(tvBack.y, p.y) - 0.35 * (1 - k) - 0.1; mid.z = WZ - 0.03 - 0.4 * k;
      const pts = [tvBack, v3(tvBack.x + 0.15, 0.25, WZ - 0.03), mid, p.clone().add(v3(0, 0, -0.18))];
      CORD.geometry.dispose(); CORD.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.018, 6, false); } };
  SET.livPlug.pull(0);
  MAP_SPOTS(SET, LV);
  return G;
}
function MAP_SPOTS(SET, LV) {
  const MAP = SET.MAP;
  MAP.LivCouch = LV(0, 0, -0.6);          // Dad on the couch (gd_couch SitL / SitR nodes: the sit points)
  MAP.LivMia = LV(1.55, 0, 5.2);          // Mia crouched at the socket, facing +Z (yank: she turns to the lens with the plug)
  MAP.LivTV = LV(0, 0, 6.0);
}
