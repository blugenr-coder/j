// s14 "Never Climb the Mountain": the DRAGON FX (web/story/dragonfx14.js), used by dragons14.js (the B "detailed" dragons).
// Real-looking fire instead of round blobs: every flame is a lathe mesh (a jet or a rising tongue) with a shader that is fed only
// the time and the life k, so every frame is a pure function of (t, k):
//   - layered flame shapes: an outer normal-blended body (red / orange, ragged sides and tip from scrolling 3D fbm noise, a soft
//     silhouette from the view angle so it reads as a volume from any side) + an additive inner core (yellow / white-hot)
//   - embers (soft points, hashed per index, flying along / rising), a heat glow sprite, dark smoke billows at the end
// Smoke is a noise billow texture (soft edges everywhere: no hard-edged billboard).
//
//   const FX = makeFX(E, parent, home)
//   FX.jet(id).set(p, dir, k, o)      a fire jet from p along dir (k 0..1 its life: grows 0-0.15, burns, the base lets go 0.82-1)
//                                     o = { len, rad, t, smoke 0..1, embers 0..1, glow 0..1 }
//   FX.tongue(id).set(p, up, h, r, k, t, o)   one rising flame tongue (h height, r radius, k 0..1 intensity)
//   FX.embers(id, n).set(fn, k)       n points; fn(i) -> { p, size, a, c: [r, g, b] } | null
//   FX.glow(id).set(p, s, a, color)   a soft additive glow sprite
//   FX.smoke(id).set(p, s, a, rot, color)   one smoke billow sprite (normal blend)
//   FX.lava(id).set(a, b, r, k, t)    a lava stream from a to b (radius r), scrolling toward b (the gulp: lava going into the mouth)
//   FX.hide()                         hides everything (each part is shown again by its own set() this frame)
// Parts are created on first use under one id and reused every frame (no allocation per frame after the first).

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const hsh = (x, y = 0, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

const NOISE3 = /* glsl */`
float h13(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s / 0.9375; }
vec3 fireRamp(float h){ vec3 c0 = vec3(0.10,0.012,0.0), c1 = vec3(0.80,0.10,0.015), c2 = vec3(1.0,0.38,0.04), c3 = vec3(1.0,0.72,0.20), c4 = vec3(1.0,0.95,0.78);
  if (h < 0.25) return mix(c0, c1, h / 0.25); if (h < 0.5) return mix(c1, c2, (h - 0.25) / 0.25); if (h < 0.78) return mix(c2, c3, (h - 0.5) / 0.28); return mix(c3, c4, clamp((h - 0.78) / 0.3, 0.0, 1.0)); }
`;

// a flame shader: core = additive white-hot inner layer, else the outer normal-blended body
function flameMat(THREE, core) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uCut: { value: 1 }, uBase: { value: 0 }, uK: { value: 1 }, uAlpha: { value: 1 }, uBright: { value: core ? 1.1 : 1.0 }, uSeed: { value: 0 },
      uFreq: { value: new THREE.Vector3(2.2, 3.0, 2.2) }, uSpeed: { value: 2.2 }, uCool: { value: 0.6 } },
    vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vPos = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform float uTime, uCut, uBase, uK, uAlpha, uBright, uSeed, uSpeed, uCool; uniform vec3 uFreq; varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying vec3 vV;
      ${NOISE3}
      void main(){ float along = vUv.y;
        vec3 q = vPos * uFreq + vec3(uSeed, uSeed * 1.7 - uTime * uSpeed, uSeed * 0.6);
        float n = fbm(q), n2 = fbm(q * 2.3 + vec3(4.0, -uTime * uSpeed * 1.4, 2.0));
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 0.9);
        float cut = uCut + (n - 0.5) * 0.6;
        float tip = 1.0 - smoothstep(cut - 0.45, cut, along);
        float base = smoothstep(uBase, uBase + 0.18, along + (n2 - 0.5) * 0.12);
        // density: the shape (view-angle volume x tip x base), eroded by the noise -> ragged licks, holes near the edges
        float dens = edge * tip * base;
        float er = dens * (0.45 + 0.9 * n) + (n2 - 0.5) * 0.35;
        float shape = smoothstep(${core ? '0.55, 0.85' : '0.3, 0.58'}, er);
        float heat = shape * (0.25 + 0.85 * dens) * (1.0 - uCool * along * 0.8) * uK;
        ${core ? 'heat = heat * 0.95;' : 'heat *= 0.8;'}
        vec3 col = fireRamp(heat) * uBright;
        float a = clamp(shape * ${core ? '0.8' : '1.3'} * (0.2 + heat), 0.0, 1.0) * uAlpha;
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: core ? THREE.AdditiveBlending : THREE.NormalBlending,
    toneMapped: false,   // (review) AgX bleached the flame to cream / white: the ramp is shown as is (orange body, yellow-white core)
  });
}

// lava (the gulp stream): opaque-ish glowing rock, dark crust plates scrolling toward the mouth
function lavaMat(THREE) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uK: { value: 1 }, uLen: { value: 1 } },
    vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vPos = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform float uTime, uK, uLen; varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying vec3 vV;
      ${NOISE3}
      void main(){ vec3 q = vec3(vPos.x * 3.0, vPos.y * uLen * 1.6 - uTime * 3.5, vPos.z * 3.0);
        float n = fbm(q), crust = smoothstep(0.55, 0.7, fbm(q * 1.7 + 3.0));
        float edge = abs(dot(normalize(vN), normalize(vV)));
        float h = 0.55 + 0.55 * n - 0.45 * crust;
        // (review) brighter, molten: deep orange in the body, yellow-hot veins, thin dark crust (it read as a brown speckled post)
        // (not tone-mapped: AgX bleached every bright orange to cream; linear values here, sRGB-encoded below)
        vec3 hot = mix(vec3(1.0, 0.14, 0.0), vec3(1.0, 0.55, 0.04), smoothstep(0.6, 1.1, h));
        hot = mix(hot, vec3(1.0, 0.85, 0.35), smoothstep(1.0, 1.12, h) * 0.6);
        vec3 col = mix(hot, vec3(0.16, 0.02, 0.0), crust * 0.75);
        col *= 0.7 + 0.3 * edge;
        float a = uK * smoothstep(0.0, 0.08, vUv.y) * (1.0 - smoothstep(0.9, 1.0, vUv.y));
        if (a < 0.01) discard;
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: true, side: THREE.FrontSide, toneMapped: false,
  });
}

function emberMat(THREE) {
  return new THREE.ShaderMaterial({
    uniforms: { uPx: { value: 600 } },
    vertexShader: /* glsl */`attribute float aSize; attribute float aA; attribute vec3 aC; varying float vA; varying vec3 vC;
      void main(){ vA = aA; vC = aC; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = max(1.0, aSize * 600.0 / max(0.1, -mv.z)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`varying float vA; varying vec3 vC;
      void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; float a = (1.0 - smoothstep(0.2, 1.0, r)) * vA; if (a < 0.01) discard;
        gl_FragColor = vec4(vC * (0.85 + 0.6 * (1.0 - r)), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
}

// canvas textures: a soft glow, smoke billows (fbm noise * a soft radial falloff: never a hard edge)
function texKit(THREE) {
  const cache = {};
  const mk = (key, draw) => { if (cache[key]) return cache[key]; const c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (cache[key] = t); };
  const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const h = (a, b) => hsh(a, b, s); return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v; };
  const fbm2 = (x, y, s) => { let a = 0.5, r = 0; for (let i = 0; i < 5; i++) { r += a * vnoise(x, y, s + i * 7); x *= 2.02; y *= 2.02; a *= 0.5; } return r / 0.96875; };
  return {
    glow: () => mk('glow', x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
      g.addColorStop(0.6, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
    smoke: (v = 0) => mk('smoke' + v, x => { const im = x.createImageData(128, 128);
      for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const dx = (i - 64) / 64, dy = (j - 64) / 64, r = Math.hypot(dx, dy);
        const n = fbm2(i / 22 + v * 3.1, j / 22, 11 + v), lobes = fbm2(i / 40, j / 40 + v, 5 + v);
        const fall = 1 - ss(0.25 + 0.35 * lobes, 0.95, r + (n - 0.5) * 0.35);
        const a = cl(fall * ss(0.2, 0.65, n * (0.6 + 0.6 * lobes)) * 1.25), k = (j * 128 + i) * 4, sh = 0.78 + 0.22 * (1 - dy * 0.5) * n;
        im.data[k] = im.data[k + 1] = im.data[k + 2] = Math.round(255 * cl(sh)); im.data[k + 3] = Math.round(255 * a); }
      x.putImageData(im, 0, 0); }),
  };
}

// lathe profiles (x = radius, y = 0..1 along)
function latheGeo(THREE, prof, segs = 40, around = 28) {
  const pts = []; for (let i = 0; i <= segs; i++) { const v = i / segs; pts.push(new THREE.Vector2(Math.max(1e-3, prof(v)), v)); }
  const g = new THREE.LatheGeometry(pts, around); g.computeVertexNormals(); return g; }

export function makeFX(E, parent, home) {
  const { THREE, v3 } = E;
  const root = new THREE.Group(); root.name = 'DragonFX14'; parent.add(root); if (home) home(root, true);
  const TX = texKit(THREE);
  const GEO = {
    jet: latheGeo(THREE, v => (0.1 + 0.9 * Math.pow(v, 0.6)) * Math.sqrt(Math.max(0, 1 - Math.pow(v, 5)))),
    core: latheGeo(THREE, v => (0.08 + 0.6 * Math.pow(v, 0.7)) * Math.sqrt(Math.max(0, 1 - Math.pow(v, 3)))),
    tongue: latheGeo(THREE, v => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.5)), 0.9) * (1 - 0.15 * v)),
    lava: latheGeo(THREE, v => 0.7 + 0.3 * Math.cos(v * Math.PI * 2) * 0.3 - 0.25 * v, 24, 16),
  };
  const parts = [];
  const reg = o => { o.frustumCulled = false; root.add(o); parts.push(o); o.visible = false; return o; };
  const pool = {};
  const get = (key, mk) => pool[key] || (pool[key] = mk());
  const _q = new THREE.Quaternion(), Y = v3(0, 1, 0);
  const orient = (m, p, dir, len, rad) => { m.position.copy(p); m.quaternion.setFromUnitVectors(Y, dir.clone().normalize()); m.scale.set(rad, len, rad); };

  const flame = (geo, core) => { const m = reg(new THREE.Mesh(geo, flameMat(THREE, core))); m.renderOrder = core ? 8 : 7; return m; };
  const FX = { root, TX };
  // ---- one rising flame tongue (or any flame along `up`)
  FX.tongue = id => get('tg' + id, () => { const o = flame(GEO.tongue, false), c = flame(GEO.tongue, true), s0 = hsh(id.length, id.charCodeAt(0) || 1) * 40;
    return { set(p, up, h, r, k, t, so = {}) { if (k <= 0.003 || h <= 1e-3) return;
      for (const [m, kk, rr] of [[o, 1, 1], [c, 0.9, 0.5]]) { orient(m, p, up, h * (m === c ? 0.75 : 1), r * rr); m.visible = true; const U = m.material.uniforms;
        U.uTime.value = t; U.uK.value = k * kk * (so.heat ?? 1); U.uCut.value = so.cut ?? 1.05; U.uBase.value = so.base ?? 0; U.uSeed.value = s0 + (so.seed || 0);
        U.uSpeed.value = so.speed ?? 2.6; U.uFreq.value.set(4.2, 2.4, 4.2); U.uCool.value = 0.55; U.uAlpha.value = so.alpha ?? 1; } } }; });
  // ---- embers (additive points)
  FX.embers = (id, n = 48) => get('em' + id, () => { const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(n), 1)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const pts = reg(new THREE.Points(g, emberMat(THREE))); pts.renderOrder = 9;
    return { set(fn, k = 1) { if (k <= 0.003) return; const P = g.attributes.position, Sz = g.attributes.aSize, A = g.attributes.aA, C = g.attributes.aC; let any = false;
      for (let i = 0; i < n; i++) { const e = fn(i); if (!e) { A.setX(i, 0); continue; } any = true; P.setXYZ(i, e.p.x, e.p.y, e.p.z); Sz.setX(i, e.size); A.setX(i, e.a * k); C.setXYZ(i, ...(e.c || [1, 0.55, 0.15])); }
      P.needsUpdate = Sz.needsUpdate = A.needsUpdate = C.needsUpdate = true; pts.visible = any; } }; });
  // ---- glow sprite
  FX.glow = id => get('gl' + id, () => { const s = reg(new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow(), color: 0xff8a30, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    s.renderOrder = 6; return { set(p, sc, a, color) { if (a <= 0.003) return; s.visible = true; s.position.copy(p); s.scale.setScalar(sc); s.material.opacity = a; if (color !== undefined) s.material.color.set(color); } }; });
  // ---- smoke billow sprite
  FX.smoke = (id, v = 0) => get('sm' + id, () => { const s = reg(new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.smoke(v % 4), color: 0xbdbcc2, transparent: true, depthWrite: false })));
    s.renderOrder = 5; return { set(p, sc, a, rot = 0, color) { if (a <= 0.003) return; s.visible = true; s.position.copy(p); s.scale.setScalar(sc); s.material.opacity = cl(a); s.material.rotation = rot; if (color !== undefined) s.material.color.set(color); } }; });
  // ---- a lava stream a -> b
  FX.lava = id => get('lv' + id, () => { const m = reg(new THREE.Mesh(GEO.lava, lavaMat(THREE))); m.renderOrder = 4;
    return { set(a, b, r, k, t) { if (k <= 0.01) return; const d = b.clone().sub(a), L = d.length(); orient(m, a, d, L, r); m.visible = true; m.material.uniforms.uTime.value = t; m.material.uniforms.uK.value = cl(k); m.material.uniforms.uLen.value = L / Math.max(0.2, r); } }; });

  // ---- a fire JET from p along dir: two layered flames (body + white-hot core), embers flung along it, heat glow at the nozzle,
  // dark smoke rolling off the end. k: 0-0.15 it shoots out to full length, burns (flickering), 0.82-1 the base lets go and the
  // last of it flies off and burns out.
  FX.jet = id => get('jet' + id, () => { const body = flame(GEO.jet, false), core = flame(GEO.core, true), lick = flame(GEO.jet, false);
    const em = FX.embers('jet' + id, 56), gl = FX.glow('jet' + id), gl2 = FX.glow('jet2' + id), sm = [0, 1, 2, 3, 4, 5].map(i => FX.smoke(id + 'js' + i, i));
    return { set(p, dir, k, o = {}) { if (k <= 0 || k >= 1) return; const t = o.t || 0, len = o.len ?? 3, rad = o.rad ?? len * 0.16; dir = dir.clone().normalize();
      const grow = ss(0, 0.15, k), die = ss(0.82, 1, k), L = len * (0.15 + 0.85 * grow) * (1 + 0.35 * die), base = die * 0.9;
      const fl = 1 + 0.06 * Math.sin(t * 31) + 0.04 * Math.sin(t * 17.3);
      const setF = (m, l, r, K, seed, cut) => { orient(m, p, dir, l, r); m.visible = true; const U = m.material.uniforms; U.uTime.value = t; U.uK.value = K; U.uCut.value = cut; U.uBase.value = base;
        U.uSeed.value = seed; U.uSpeed.value = 2.2 + 4.0 * (o.speed ?? 1); U.uFreq.value.set(3.6, 1.6 + 0.2 * l / Math.max(0.2, r), 3.6); U.uCool.value = 0.55; U.uAlpha.value = 1; };
      setF(body, L * fl, rad * (0.9 + 0.25 * grow), 1.15, 3.1, 1.02);
      setF(core, L * 0.72 * fl, rad * 0.55, 1.1 * (1 - 0.5 * die), 7.7, 0.95);
      // a second, offset body layer (a lick curling off the jet's top side) breaks the symmetry
      const d2 = dir.clone().add(v3(0, 0.18, 0)).normalize(); orient(lick, p.clone().addScaledVector(dir, L * 0.12), d2, L * 0.75, rad * 0.75); lick.visible = true;
      { const U = lick.material.uniforms; U.uTime.value = t * 1.1 + 3; U.uK.value = 0.85; U.uCut.value = 0.95; U.uBase.value = Math.max(0.15, base); U.uSeed.value = 13.3; U.uSpeed.value = 6; U.uFreq.value.set(2.4, 3.2, 2.4); U.uCool.value = 0.6; U.uAlpha.value = 0.8; }
      // embers: flung along the jet, spreading and rising, each on its own loop (a pure function of t)
      const sd = v3().crossVectors(dir, v3(0, 1, 0)); if (sd.lengthSq() < 1e-4) sd.set(1, 0, 0); sd.normalize(); const upv = v3().crossVectors(sd, dir).normalize();
      em.set(i => { const h = hsh(i, 1.3), u = (t * (0.9 + 0.6 * h) + hsh(i, 7.7)) % 1, d = L * (0.25 + 1.15 * u);
        if (d > len * 1.5 * (0.2 + 0.8 * grow)) return null;
        const a = (hsh(i, 3.3) - 0.5) * 2, b = (hsh(i, 5.1) - 0.5) * 2, spread = rad * (0.4 + 2.4 * u);
        const q = p.clone().addScaledVector(dir, d).addScaledVector(sd, a * spread).addScaledVector(upv, b * spread * 0.7).add(v3(0, u * u * len * 0.35, 0));
        return { p: q, size: (0.012 + 0.03 * hsh(i, 9.9)) * len * (1 - 0.6 * u), a: Math.sin(Math.PI * u) * (0.6 + 0.4 * hsh(i, 2.2)), c: u < 0.4 ? [1, 0.75, 0.3] : [1, 0.42, 0.1] }; }, 1 - die * 0.5);
      gl.set(p.clone().addScaledVector(dir, rad * 0.8), rad * 5.5 * (0.6 + 0.4 * grow) * fl, (o.glow ?? 1) * 0.65 * grow * (1 - die), 0xff7a28);
      gl2.set(p.clone().addScaledVector(dir, L * 0.5), L * 1.25, (o.glow ?? 1) * 0.28 * grow * (1 - die * 0.7), 0xff5a18);
      // smoke rolling off the end (dark, it billows up)
      const smk = o.smoke ?? 0.8;
      sm.forEach((s, i) => { const u = ((t * 0.55 + i / sm.length) % 1), w = ss(0.0, 0.25, u) * (1 - ss(0.6, 1, u)) * ss(0.05, 0.3, k);
        const q = p.clone().addScaledVector(dir, L * (0.85 + 0.4 * u)).add(v3(0, len * 0.45 * u, 0)).addScaledVector(sd, (hsh(i, 4) - 0.5) * rad * 2);
        s.set(q, rad * (2.2 + 4.5 * u), w * 0.55 * smk, i * 1.7 + u * 0.8, 0x4a4446); }); } }; });
  FX.hide = () => { for (const o of parts) o.visible = false; };
  return FX;
}
