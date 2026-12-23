// s15 "Every Raindrop = 1 Year" - sound cues: SETUP STUB. Only ambience(): a placeholder bed by look (rnight -> 'night',
// rhome / rshelter -> 'room_night' / 'room_day', rflash -> 'night', rgrey -> 'day': src/audio.py amb()). The sound part writes
// dry() / beats() the s12-s14 way (s14's file: /tmp/claude-0/s/949951425115/scratchpad/s15/setup/s14_story_orig/cues.js,
// /home/user/j/shorts/s14/web/story/cues.js): every cue keyed on a WORD (build/timing.json), object cues gated on the screen.
// Useful ids src/audio.py already knows: 'rain' (bed: dur, inten, kind 'ground'), 'thunder' (kind 'big'), 'radio', 'amb' kinds.
const AMB = [[/^rnight/, 'night'], [/^rhome/, 'room_night'], [/^rshelter/, 'room_day'], [/^rflash/, 'night'], [/^rgrey/, 'day']];
export function ambience(E, H, st) {
  const lk = E.curLookName || '', m = AMB.find(([re]) => re.test(lk));
  st.amb = m ? m[1] : 'night';
  st.lake = false;   // no lake in this film
}
