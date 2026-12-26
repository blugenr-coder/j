// act1 author's scratch hook (TEST=a18x): exposes E as window.A1E for lens exploration (act1.js reads window.A1OVR[tag] =
// { P: [x,y,z], L: [x,y,z] } as a lens override when set). Not used by the real render.
export default function (E) { window.A1E = E; }
