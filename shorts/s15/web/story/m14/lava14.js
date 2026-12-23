// s14 "Never Climb the Mountain" - THE LAVA LOOK (web/story/m14/lava14.js). Design part.
// One ShaderMaterial for every lava surface (the crater pool, the eruption's river, the glowing cracks on the path): a dark
// cooling crust in plates, broken by hot orange / yellow veins that flow; emissive in HDR (> 1) so the r8 bloom catches it,
// tone mapped + fogged like every other material. EVERYTHING IS A PURE FUNCTION OF uTime (set from the shot's time every frame:
// SET.lavaT(t)); no state is carried from frame to frame.
//   lavaMat(E, o)   o: { mode: 'world' (noise on world XZ: pools) | 'uv' (noise along the ribbon's uv: rivers flow along their
//                   length), scale (noise cells per unit, world mode), uvScale [across, along] (uv mode), flow [x, z] (world units /
//                   s, world mode) | flow (uv.y per s, uv mode), heat (emissive gain, 1 = default), crust (the crust THRESHOLD on the noise: LOW = mostly
//                   crust (0.25), HIGH = mostly molten (0.8); sets r1: the old note had it backwards), swirl (world mode: slow rotation of the noise field, rad / s), edge (uv mode: hotter, thinner crust at
//                   the front and the banks), front (uv mode: uv.y of the flow front; fragments past it are discarded; the rig
//                   drives it) }
//   returns the material; mat.uniforms.{uTime, uHeat, uCrust, uFront, uFlowK} are live
//   lavaAll(t)      sets uTime on every lava material made (SET.lavaT = lavaAll in sets)
const MATS = [];
const NOISE = `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p) { float a = 0.5, s = 0.0; mat2 r = mat2(0.8, -0.6, 0.6, 0.8); for (int k = 0; k < 5; k++) { s += a * vnoise(p); p = r * p * 2.03 + 11.7; a *= 0.5; } return s; }
// cellular distance (F2 - F1): the crust plates' cracks
vec2 cell(vec2 p) { vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y); vec2 o = vec2(h21(i + g), h21(i + g + 17.1)); vec2 r = g + o - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  return vec2(sqrt(d1), sqrt(d2)); }
`;
export function lavaMat(E, o = {}) {
  const { THREE } = E;
  const uv = o.mode === 'uv';
  const U = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uTime: { value: 0 }, uHeat: { value: o.heat ?? 1 }, uCrust: { value: o.crust ?? 0.55 }, uScale: { value: o.scale ?? 0.35 },
    uFlow: { value: new THREE.Vector2(...(Array.isArray(o.flow) ? o.flow : [0, 0])) }, uFlowK: { value: typeof o.flow === 'number' ? o.flow : 0.25 },
    uUvScale: { value: new THREE.Vector2(...(o.uvScale || [2, 12])) }, uSwirl: { value: o.swirl ?? 0.02 }, uEdge: { value: o.edge ?? 1 },
    uFront: { value: o.front ?? 9 }, uCenter: { value: new THREE.Vector2(...(o.center || [0, 0])) } }]);
  const fogOn = o.fog !== false;   // (sets r1: o.fog false = no distance fog: far glowing lava (the eruption) stays vivid)
  const m = new THREE.ShaderMaterial({
    uniforms: U, fog: fogOn, toneMapped: !!o.agx, side: o.side ?? THREE.FrontSide,
    vertexShader: `
      varying vec3 vW; varying vec2 vUv;
      #include <fog_pars_vertex>
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vUv = uv;
        vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime, uHeat, uCrust, uScale, uFlowK, uSwirl, uEdge, uFront; uniform vec2 uFlow, uUvScale, uCenter;
      varying vec3 vW; varying vec2 vUv;
      #include <common>
      #include <fog_pars_fragment>
      ${NOISE}
      void main() {
        vec2 p; float edge = 0.0, crustBank = 0.0;
        ${uv ? `
        if (vUv.y > uFront - ${(o.ragged ?? 0).toFixed(3)} * (0.25 + 0.75 * fbm(vec2(vUv.x * 14.0, vUv.y * 9.0 - uTime * 1.7)))) discard;   // (review14_0: o.ragged = a torn top, the column)
        // along the ribbon: x across (0..1), y along (0 at the source); the field moves toward +y
        p = vec2(vUv.x * uUvScale.x, (vUv.y - uTime * uFlowK) * uUvScale.y);
        float bank = 1.0 - smoothstep(0.0, 0.16, min(vUv.x, 1.0 - vUv.x));
        float tip = 1.0 - smoothstep(0.0, 0.006, uFront - vUv.y);
        edge = tip * uEdge; crustBank = bank;` : `
        vec2 q = vW.xz - uCenter; float a = uSwirl * uTime; q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
        p = (q - uFlow * uTime) * uScale;`}
        // domain warp (slow churn) + crust plates
        vec2 w = vec2(fbm(p * 0.7 + uTime * 0.11), fbm(p * 0.7 - uTime * 0.09 + 5.2));
        vec2 pp = p + (w - 0.5) * 1.6;
        vec2 c = cell(pp * 1.25);
        float gap = c.y - c.x;
        float crack = 1.0 - smoothstep(0.0, 0.06 + 0.07 * (1.0 - uCrust), gap);             // thin hot cracks between the plates
        float n = fbm(pp * 1.9 + 3.1);
        float crustM = smoothstep(uCrust - 0.16, uCrust + 0.04, n) * (1.0 - edge) + 0.6 * crustBank * (1.0 - edge);   // 1 = cooled crust
        crustM = clamp(crustM, 0.0, 1.0);
        float pulse = 0.88 + 0.12 * sin(uTime * 2.1 + fbm(pp * 0.5) * 9.0);                 // slow throbbing heat
        float molten = clamp(max(1.0 - crustM, crack * (1.0 - 0.5 * crustBank)) * pulse, 0.0, 1.0);
        // (review14_0) anti-alias: where the crust cells get smaller than ~2 px (far rivers, the slope seen from the town) the
        // pattern fades to its mean, so distant lava reads as a glowing band, not orange glitter
        float fwA = smoothstep(0.16, 0.6, length(fwidth(pp)) * 1.25);
        molten = mix(molten, 0.3 + 0.45 * uCrust, fwA);
        // (AgX turns bright saturated colours pastel: the hot core stays near 1.2, the bloom does the glow)
        vec3 hot = mix(vec3(0.55, 0.05, 0.005), vec3(1.0, 0.3, 0.025), smoothstep(0.15, 0.6, molten));
        hot = mix(hot, vec3(1.0, 0.6, 0.12), smoothstep(0.75, 1.0, molten) * 0.55 * max(crack, 0.3));   // (review14_0: 0.8 -> 0.55: the boiling pool went cream under AgX)
        float lum = 0.33 + 0.72 * molten;   // (review14_0: 0.85 -> 0.72: keep the orange saturated under AgX; the bloom glows)
        vec3 crustC = vec3(0.028, 0.011, 0.009) + vec3(0.03, 0.012, 0.01) * smoothstep(0.4, 0.8, n)
                    + vec3(0.22, 0.025, 0.0) * smoothstep(0.35, 0.0, gap) * crustM;            // the crust glows red near its cracks
        vec3 col = mix(crustC, hot * lum * uHeat, smoothstep(0.08, 0.5, molten));
        ${o.agx ? `gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>` : `// (review14_0) VIVID: a hue-preserving soft clip instead of the scene's AgX (AgX x exposure turned every molten area cream /
        // pastel: the boiling pool, the eruption's jet). The brightest channel goes through 1 - exp(-1.5 m); the ratios stay, so molten
        // stays orange and the veins yellow. o.agx = true restores the old path.
        float mC = max(max(col.r, col.g), col.b); col *= mC > 1e-4 ? (1.0 - exp(-1.5 * mC)) / mC : 1.0;
        gl_FragColor = vec4(col, 1.0);`}
        #include <colorspace_fragment>
        ${fogOn ? '#include <fog_fragment>' : ''}
      }`,
  });
  m.name = 'Lava'; m.userData.lava = true; MATS.push(m); return m;
}
export function lavaAll(t) { for (const m of MATS) m.uniforms.uTime.value = t; }

// LAVA BUBBLES (the crater pool, the eruption): n bubble domes on a disc (centre c, radius r, surface y) that swell, burst and
// spatter, each on its own period / phase from a hash of its index: bubbles(t, k) is a pure function of time (k 0..2 = calm ..
// boiling; the eruption's "lava bubbled up" ramps k). Returns { g, set(t, k) }.
export function lavaBubbles(E, c, r, n = 18, mat = null) {
  const { THREE } = E;
  const g = new THREE.Group(); g.name = 'LavaBubbles';
  mat = mat || lavaMat(E, { mode: 'world', scale: 1.4, crust: 0.6, heat: 1.2, center: [c.x, c.z] });   // (review14_0: 0.25 -> 0.6: molten domes, not dark cookies)
  const geo = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const B = [];
  for (let i = 0; i < n; i++) { const h = E.hash(i, 141), h2 = E.hash(i, 142), h3 = E.hash(i, 143);
    const a = h * Math.PI * 2, rr = Math.sqrt(h2) * r * 0.85;
    const m = new THREE.Mesh(geo, mat); m.position.set(c.x + Math.cos(a) * rr, c.y, c.z + Math.sin(a) * rr); g.add(m);
    B.push({ m, per: 1.6 + 2.2 * h3, ph: E.hash(i, 144), size: 0.5 + 1.1 * E.hash(i, 145) }); }
  const set = (t, k = 1) => { for (let i = 0; i < B.length; i++) { const b = B[i];
    const on = i < B.length * Math.min(1, 0.35 + 0.33 * k);
    const u = ((t / (b.per / (0.6 + 0.4 * k)) + b.ph) % 1 + 1) % 1;   // 0 .. 1: swell (0 .. 0.85), burst (0.85 .. 1)
    const s = on ? (u < 0.85 ? Math.pow(u / 0.85, 0.7) : 1 - (u - 0.85) / 0.15) * b.size * (0.7 + 0.5 * Math.min(k, 2)) : 0;
    b.m.visible = s > 0.02; b.m.scale.set(s, s * (u < 0.85 ? 0.75 : 0.35), s); } };
  set(0, 1);
  return { g, set, mat };
}
