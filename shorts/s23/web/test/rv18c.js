// s18 MODEL REVIEW 2 (cast + poses): the cast18 check views with no word captions (review stills only).
import base from './cast18.js';
import { nocap } from './rv14_nocap.js';
export default function (E, T) { nocap(); base(E, T); }
