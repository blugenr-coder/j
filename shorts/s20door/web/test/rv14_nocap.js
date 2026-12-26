// s14 MODEL REVIEW stills (docs/audit14/review): no word captions on the output canvas (only the #out 2D context is muted;
// sign / clock canvas textures are separate contexts). Used by the rv14_*.js wrappers.
export function nocap() { const c = document.getElementById('out').getContext('2d'); c.fillText = () => {}; c.strokeText = () => {}; }
