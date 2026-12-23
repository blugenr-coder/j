// s15 ("Every Raindrop = 1 Year", video #15) SETUP STUB: one placeholder shot per line so the project renders end to end on the
// PLACEHOLDER draft voice with 0 page errors. NOT the cut: the act authors replace act1-3.js wholesale (#12 / #13 are the
// reference: /home/user/j/shorts/s12/web/story/act*.js, /home/user/j/shorts/s13/web/story/act*.js, docs/shotlist_12_ref.md).
// Each line: Daniel (and Mia / Mom on some lines) standing at SET.MAP.Stub (sets.js's stub ground) under one of the
// placeholder looks, an r8 sub-shot (fov 85 = CAM.fov, head ~9 % of the frame height, eased orbit + the default drift).
// The one thing that MUST survive into the real acts: everything is keyed on WORDS (words.js W(line, 'word')), never on
// absolute seconds. Here Daniel's face turns on a word of each line (STUB_TABLE's 4th entry) to show the pattern.
// Table entry: [look, Daniel's face, who else is in shot ('' | 'mia' | 'mom' | 'both'), [word, face from that word]?].
import { words } from './words.js';
export function stubAct(E, lines, table) {
  const { v3, S, look, cam, SET } = E;
  const { W } = words(E, 'stub');
  const shots = {}, sub = {};
  for (let i = lines[0]; i <= lines[1]; i++) {
    const [lk, face, who, turn] = table[i] || ['rnight', 'normal', ''];
    const tw = turn ? W(i, turn[0]) : Infinity;     // checked at load: a wrong word is a page error
    shots[i] = (u, t) => {
      const T0 = E.CUR.T;                           // story time (the act's shot fn gets (u, line time, line dur, i))
      const feet = SET.MAP.Stub.clone();
      look(lk, feet);
      S('dan', feet, Math.PI, { t, face: T0 >= tw ? turn[1] : face, calm: true });   // rotY 0 faces -Z: PI faces the lens (+Z)
      if (who === 'mia' || who === 'both') S('mia', feet.clone().add(v3(1.8, 0, -0.5)), Math.PI - 0.3, { t: t + 1, face: 'normal', calm: true });
      if (who === 'mom' || who === 'both') S('mom', feet.clone().add(v3(-1.9, 0, -0.6)), Math.PI + 0.3, { t: t + 2, face: 'normal', calm: true });
      cam();
    };
    const st = SET.MAP.Stub, dx = who === 'mia' ? 0.9 : who === 'mom' ? -0.9 : 0;
    sub[i] = [{ tag: 'stub', L: [st.x + dx, st.y + 1.3, st.z], a: (i % 2 ? 10 : -10), e: 4, head: who === 'both' ? 0.07 : 0.09, ease: 'inOut' }];
  }
  return { lines, shots, sub };
}
// the placeholder look of every line (the story's places): the town in the rain at night (rnight), home / the bedroom (rhome),
// the flashback (rflash), the shelter (rshelter), the rainy ending (rgrey)
export const STUB_TABLE = {
  0: ['rnight', 'normal', '', ['older', 'worried']], 1: ['rnight', 'worried', '', ['gone', 'scared']], 2: ['rnight', 'normal'], 3: ['rnight', 'sad', '', ['hat', 'worried']],
  4: ['rnight', 'normal', 'mia', ['mia', 'happy']], 5: ['rnight', 'normal', 'mia', ['drags', 'worried']], 6: ['rnight', 'normal', 'mia'], 7: ['rhome', 'normal'],
  8: ['rhome', 'normal', 'mia'], 9: ['rhome', 'normal', 'mia'], 10: ['rhome', 'normal', 'mia'], 11: ['rhome', 'normal'], 12: ['rhome', 'normal', 'mom'],
  13: ['rhome', 'worried', 'both'], 14: ['rhome', 'worried'], 15: ['rhome', 'scared', '', ['cracked', 'shock']], 16: ['rhome', 'scared'], 17: ['rhome', 'shock', 'mia'],
  18: ['rhome', 'shock', 'mia'], 19: ['rhome', 'scared', 'both'], 20: ['rflash', 'normal', 'mom'], 21: ['rflash', 'normal', 'mom'], 22: ['rhome', 'shock', 'both', ['twin', 'shock']],
  23: ['rhome', 'sad', 'both'], 24: ['rhome', 'sad', 'mia'], 25: ['rhome', 'sad', 'mia'], 26: ['rnight', 'scared', 'both', ['ripped', 'shock']], 27: ['rnight', 'scared', 'both'],
  28: ['rnight', 'scared', 'mia'], 29: ['rnight', 'scared', 'mia'], 30: ['rnight', 'sad', 'mia'], 31: ['rnight', 'brave', 'mia'], 32: ['rnight', 'brave', 'mia'],
  33: ['rnight', 'brave', 'mia'], 34: ['rnight', 'brave', 'mia'], 35: ['rnight', 'brave', 'mia'], 36: ['rshelter', 'normal', 'both'], 37: ['rshelter', 'happy', 'mia'],
  38: ['rshelter', 'happy', 'mia', ['mustache', 'smile']], 39: ['rshelter', 'happy', 'both'], 40: ['rgrey', 'happy', 'mia'], 41: ['rgrey', 'happy', 'mia', ['side', 'smile']],
};
