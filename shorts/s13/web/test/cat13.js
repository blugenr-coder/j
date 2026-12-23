// s13 sets part: an ASSET CATALOGUE (not story). Each line index shows one candidate GLB, auto-framed, by day.
// TEST=cat13 STILLS=<dir> SHOTS=... FRAC=0.5 node src/render.js stills 540 960
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const NAMES = (new URLSearchParams(location.search).get('cat') || 'bt_bedroom,gd_upstairs,gt_home_int,cw_kitchen_room,bt_kitchen,bt2_kitchen_table,bt2_kitchen_counter,t12_home,t12_cabin_a,t12_cabin_b,t12_cabin_c,house_a,house_b,house_c,house_d,t12_kerb,st_cobble_path,bed,nightstand,in_wardrobe,in_window_frame,gd_duvet,gd_pillow,t12_cart,t12_trunk_lantern,nt_pine_tall,nt_oak,bt_lantern_post,st_lamp_classic,in_rug,in_toy_box,cw_kitchen_chair,cw_fridge,gd_nightlight,t12_well,t12_washline,t12_market,nt_log,nt_bush_round,nt_mushrooms,bt_town,gt_poor_lane,bt_lantern').split(',');
const LOADED = {};
{ const L = new GLTFLoader(); await Promise.all(NAMES.map(async n => { try { LOADED[n] = await L.loadAsync(new URL(`../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('cat13 missing', n); } })); }
export default function (E, T) {
  const { THREE, v3, look, cam } = E;
  NAMES.forEach((n, i) => { if (!LOADED[n]) return; E.G[n] = E.G[n] || LOADED[n];
    const o = E.place(n, v3(2000 + i * 400, 0, 0), 0.6, 1); o.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o), c = b.getCenter(v3()), s = b.getSize(v3()), R = Math.max(s.x, s.y, s.z);
    console.warn('cat13', i, n, 'size', s.x.toFixed(2), s.y.toFixed(2), s.z.toFixed(2), 'min', b.min.x.toFixed(1), b.min.y.toFixed(2), b.min.z.toFixed(1));
    const P = [c.x + R * 0.55, c.y + R * 0.45, c.z + R * 0.95];
    T.SHOTS[i] = (u, t) => { look('bday', c); E.CUR.fill = 1; cam(); };
    T.SUB[i] = [{ tag: 'c', P, L: [c.x, c.y, c.z], drift: 0 }]; });
}
