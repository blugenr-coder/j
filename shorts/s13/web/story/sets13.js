// s13 "Don't Blink" - THE SETS (sets part). Called once from sets.js build(E) after the #12 kit (buildKit + the lantern helper).
// Modules (web/story/m13/):
//   util13.js    helpers (materials, merged meshes, canvas textures: dirt, burlap, grain, shingles, stone, puffs)
//   props13.js   HELD PROPS (wooden shovels, sacks of gold, hand lanterns, loose nuggets) + the practical-light pool (SET.light13)
//   ground13.js  ONE ground for the whole outdoor world + THE DIG SITE (the hole, heaps, gold, cart, sack pile, rim lanterns, ladders)
//   tower13.js   THE BELL TOWER + THE BELL (two halves) + SET.bellRing(t) + THE COLLAPSE RIG SET.towerDrop(k)
//   tunnel13.js  MIA'S TUNNEL (mouth, lid, corridor, chamber, THE LAST POST: SET.tunnel13.kick(u))
//   woods13.js   THE WOODS (giant trees, small trees, undergrowth, path lanterns, the mist)
//   town13.js    THE TOWN AT NIGHT (the street, houses with lit windows, the family's home, lamps, lantern strings, props)
//   home13.js    THE INTERIORS: the bedroom (two beds, night) and the kitchen (by day), far from the town
// The design / staging contract (anchors, sizes, who calls what) is docs/SETS_13.md.
import { util13 } from './m13/util13.js';
import { props13 } from './m13/props13.js';
import { ground13 } from './m13/ground13.js';
import { tower13 } from './m13/tower13.js';
import { tunnel13 } from './m13/tunnel13.js';
import { woods13 } from './m13/woods13.js';
import { town13 } from './m13/town13.js';
import { home13 } from './m13/home13.js';

export const ASSETS13 = ['bt_lantern', 'bt_lantern_post', 't12_trunk_lantern', 't12_cart', 'nt_pine_tall', 'nt_oak', 'nt_oak2', 'nt_birch', 'nt_bush_round',
  'nt_bush_flower', 'nt_grass_tuft', 'nt_log', 'nt_mushrooms',
  // the town
  'house_a', 'house_b', 'house_c', 'house_d', 't12_home', 't12_cabin_a', 't12_cabin_b', 't12_cabin_c', 't12_kerb', 't12_well', 't12_washline', 't12_market',
  'st_lamp_classic', 'st_picket_fence', 'st_flowerbed', 'st_bench_park', 'st_planter', 'st_crates', 'bt2_barrels', 'st_hedge', 'st_postbox', 'st_trashcan', 't12_paper_lantern',
  // the interiors
  'gd_upstairs', 'cw_kitchen_room', 'bed', 'nightstand', 'in_wardrobe', 'in_rug', 'in_toy_box', 'gd_duvet', 'gd_pillow', 'gd_nightlight', 'in_lamp_table',
  'gd_plush_bear', 'gd_plush_bunny', 'in_bookshelf_full', 'in_poster', 'bt2_kitchen_table', 'bt2_kitchen_counter', 'cw_kitchen_chair', 'cw_fridge', 'bt2_pancakes', 'in_plant_pot', 'ho_clock_wall'];

export function buildSets13(E, ST) {
  const U = util13(E);
  ST.reset13 = [];
  props13(E, ST, U);
  ground13(E, ST, U);
  tower13(E, ST, U);
  tunnel13(E, ST, U);
  woods13(E, ST, U);
  town13(E, ST, U);
  home13(E, ST, U);
}
export function reset13(E, ST, t) { for (const f of ST.reset13 || []) f(t); }
export function after13(E, ST) { if (ST.after13) ST.after13(E); }
