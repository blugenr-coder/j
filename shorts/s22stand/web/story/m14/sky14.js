// s14 "Never Climb the Mountain" - THE SKY (web/story/m14/sky14.js). Volcano redo (REDO_PLAN V10; audit rows 5.9 / 8.5 / 77.5 /
// 112.5 "clouds are blurred sphere sprites that look like dirt on the lens", 54.5 "the moon is a stretched oval", 53.5 "the sky
// goes back to blue one beat after 'the sky turned red'").
// Painted equirect domes (2048 x 1024, x = azimuth, y = elevation, the same mapping as the engine's paintSky), DITHERED (no
// 8-bit banding in the dark gradients):
//   SKIES.night     (replaces the engine's) deep blue, a faint milky band, ~2600 stars (a few with soft glints), the moon's cold
//                   halo, LOW painterly cloud BANKS (flat-bottomed, layered, moonlit tops), far hills.
//   SKIES.volcano   (new; looks mpath + mcrater use it) the same night with the cloud undersides lit red-orange by the crater,
//                   a red glow on the horizon toward the mountain and a dark ash shelf overhead: the sky STAYS red on the path
//                   and at the summit.
//   SKIES.sunrise   (replaces world14's) peach-gold horizon to clear blue, gold-rimmed cloud banks, the low sun ENE.
// The dome, the moon and world14's red-sky dome FOLLOW THE CAMERA every render (they were centred on the origin, so from the
// summit (240 away) the moon was seen edge-on: a stretched oval); the moon is a painted disc (maria + rim) facing the lens.
export function sky14(E, ST) {
  const { THREE, PI, v3, SET } = E;
  const MAP = SET.MAP;
  const W = 2048, H = 1024, HZ = H / 2;
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const dirXY = d => { d = d.clone().normalize(); const phi = Math.atan2(d.z, -d.x), el = Math.asin(d.y); return [((phi / (2 * PI)) % 1 + 1) % 1 * W, (0.5 - el / PI) * H]; };
  const wrap = (x, f) => { for (const dx of [-W, 0, W]) f(x + dx); };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function paint(o) {
    seed = o.seed;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, HZ); o.grad.forEach(([s, col]) => gr.addColorStop(s, col)); g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
    g.fillStyle = o.below; g.fillRect(0, HZ, W, HZ);
    // a warm / red glow on the horizon toward a direction (the crater, the sun)
    for (const gl of o.glows || []) { const [gx, gy] = dirXY(gl.dir); wrap(gx, x => { g.save(); g.translate(x, gy); g.scale(gl.sx || 2.2, 1);
      for (const [r, col] of gl.stops) { const rg = g.createRadialGradient(0, 0, 0, 0, 0, r); rg.addColorStop(0, col); rg.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = rg; g.fillRect(-r, -r, 2 * r, 2 * r); }
      g.restore(); }); }
    // the milky band (a soft diagonal smear of tiny stars)
    if (o.milky) { g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2600; i++) { const f = rnd(), x = f * W, y = 90 + 160 * Math.sin(f * PI * 2 + 0.7) * 0.5 + 120 * f * 0 + (rnd() - 0.5) * 70 * (0.6 + rnd()); const a = 0.035 * rnd();
        g.fillStyle = `rgba(150,170,230,${a})`; g.beginPath(); g.arc(x, y, 3 + 9 * rnd(), 0, 2 * PI); g.fill(); }
      g.restore(); }
    // stars
    for (let i = 0; i < (o.stars || 0); i++) { const x = rnd() * W, y = Math.pow(rnd(), 1.15) * HZ * 0.86, b = Math.pow(rnd(), 3.2);
      g.fillStyle = `rgba(232,238,255,${0.22 + 0.78 * b})`; const s = b > 0.7 ? 2 : 1; g.fillRect(x, y, s, s);
      if (b > 0.88) { const rg = g.createRadialGradient(x, y, 0, x, y, 7); rg.addColorStop(0, 'rgba(200,215,255,0.45)'); rg.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = rg; g.fillRect(x - 7, y - 7, 14, 14); } }
    // the moon / sun halo
    if (o.halo) { const [sx, sy] = dirXY(o.halo.dir); wrap(sx, x => { for (const [r, col] of o.halo.stops) { const rg = g.createRadialGradient(x, sy, 0, x, sy, r); rg.addColorStop(0, col); rg.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = rg; g.fillRect(x - r, sy - r, 2 * r, 2 * r); } }); }
    // CLOUD BANKS (redo14r2: painterly, not rows of puffs): each bank is painted on its own scratch canvas: a few long soft
    // stratus streaks, then 2-6 uneven cumulus HEADS (one big lump + a scatter of smaller lumps of very different sizes, with
    // gaps between the heads), shaded base -> body -> lit cap toward the light; the bottom is feathered with a torn alpha edge
    // (no ruled clip line) and the whole bank goes onto the dome with its distance fade. Banks low in the sky = flatter / smaller.
    const C = o.clouds;
    const BC = document.createElement('canvas'), bg = BC.getContext('2d');
    if (C) for (let i = 0; i < C.n; i++) {
      const cx = rnd() * W, el = 0.05 + Math.pow(rnd(), 1.4) * C.top, cy = HZ - el * HZ, pers = 0.4 + 0.6 * el / C.top;
      const len = (220 + 640 * rnd()) * (0.6 + 0.5 * pers), hgt = (13 + 26 * rnd()) * pers, squash = 0.8 + 0.2 * rnd();
      const fade = Math.min(1, el / 0.05) * (C.alpha ?? 1);
      const lit = (C.litDir ? (() => { const [lx] = dirXY(C.litDir); let dx = lx - cx; if (dx > W / 2) dx -= W; if (dx < -W / 2) dx += W; return Math.max(0, 1 - Math.abs(dx) / (W * 0.35)); })() : 0.5);
      const style = rnd();   // < 0.2: mostly streaks (stratus); else cumulus heads over a streak base
      // the lumps: [x, y, rx, ry, kind] (kind 0 = streak, 1 = head lump)
      const L = [];
      const ns = 2 + Math.floor(rnd() * 4);
      for (let k = 0; k < ns; k++) { const rx = len * (0.18 + 0.32 * rnd()), x = (rnd() - 0.5) * (len - rx), ry = hgt * (0.25 + 0.35 * rnd()); L.push([x, -ry * 0.6 - rnd() * hgt * 0.4, rx, ry, 0]); }
      const nh = style < 0.2 ? Math.floor(rnd() * 2) : 2 + Math.floor(rnd() * 5);
      let hx = -len * 0.45 + rnd() * len * 0.15;
      for (let k = 0; k < nh && hx < len * 0.45; k++) {
        const R0 = hgt * (0.8 + 1.1 * rnd() ** 1.5);
        L.push([hx, -R0 * 0.75, R0 * (1.1 + 0.5 * rnd()), R0, 1]);
        const nsub = 3 + Math.floor(rnd() * 8);
        for (let j = 0; j < nsub; j++) { const a = PI * (0.1 + 0.8 * rnd()), d = R0 * (0.5 + 0.6 * rnd()), r = R0 * (0.18 + 0.5 * rnd() ** 1.3);
          L.push([hx + Math.cos(a) * d * 1.3, -R0 * 0.75 - Math.sin(a) * d * 0.8, r * (1.0 + 0.4 * rnd()), r, 1]); }
        hx += R0 * (1.6 + 2.6 * rnd()) + len * 0.06 * rnd();   // uneven gaps between the heads
      }
      // paint the bank on the scratch canvas (bank frame: x centre = cw / 2, the bottom line at y = by)
      const cw = Math.ceil(len * 1.5 + hgt * 6), ch = Math.ceil(hgt * 6.5), ox = cw / 2, by = ch - hgt * 1.2;
      BC.width = cw; BC.height = ch; bg.clearRect(0, 0, cw, ch);
      const blob = (x, y, rx, ry, col, k0, a = 1) => { bg.save(); bg.translate(x, y); bg.scale(1, ry / rx); bg.globalAlpha = a;
        const rg = bg.createRadialGradient(0, 0, rx * k0, 0, 0, rx); rg.addColorStop(0, col); rg.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
        bg.fillStyle = rg; bg.beginPath(); bg.arc(0, 0, rx, 0, 2 * PI); bg.fill(); bg.restore(); };
      const ls = C.litSide || (lit > 0.5 ? 0.25 : -0.15);
      for (const [x, y, rx, ry, kd] of L) blob(ox + x, by + y * squash + ry * 0.25, rx * 1.12, ry * squash * 1.15, C.base, kd ? 0.55 : 0.15);
      for (const [x, y, rx, ry, kd] of L) blob(ox + x, by + y * squash - ry * 0.12, rx * 0.95, ry * squash * 0.95, C.body, kd ? 0.62 : 0.1, kd ? 1 : 0.8);
      for (const [x, y, rx, ry, kd] of L) if (kd) blob(ox + x + rx * ls * 0.5, by + y * squash - ry * squash * 0.45, rx * 0.6, ry * squash * 0.55, C.top2 || C.rim, 0.05, 0.18 + 0.35 * lit);
      for (const [x, y, rx, ry, kd] of L) if (kd && rnd() < 0.7) blob(ox + x + rx * ls * 0.8, by + y * squash - ry * squash * 0.7, rx * 0.34, ry * squash * 0.3, C.rim, 0.0, 0.12 + 0.35 * lit);
      // feather + tear the bottom: alpha fades over ~0.5 hgt below a wavy line, a few soft bites out of the base
      bg.save(); bg.globalCompositeOperation = 'destination-out';
      const fg = bg.createLinearGradient(0, by - hgt * 0.15, 0, by + hgt * 0.4); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)');
      bg.fillStyle = fg; bg.fillRect(0, by - hgt * 0.15, cw, ch);
      for (let k = 0; k < 8; k++) { const x = rnd() * cw, r = hgt * (0.4 + 0.9 * rnd()); bg.save(); bg.translate(x, by + hgt * 0.1); bg.scale(2.2, 0.45);
        const rg = bg.createRadialGradient(0, 0, 0, 0, 0, r); rg.addColorStop(0, 'rgba(0,0,0,0.75)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); bg.fillStyle = rg; bg.fillRect(-r, -r, 2 * r, 2 * r); bg.restore(); }
      bg.restore();
      wrap(cx, X => { g.save(); g.globalAlpha = fade; g.drawImage(BC, X - ox, cy - by); g.restore();
        if (C.under) { g.save(); g.globalAlpha = fade * 0.75; for (const [x, y, rx, ry, kd] of L) { if (!kd) continue; g.save(); g.translate(X + x, cy - hgt * 0.12); g.scale(1, 0.3);
          const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx * 1.1); rg.addColorStop(0, C.under); rg.addColorStop(1, C.under.replace(/[\d.]+\)$/, '0)')); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rx * 1.1, 0, 2 * PI); g.fill(); g.restore(); }
          g.restore(); } });
    }
    // an ash shelf overhead (volcano): a dark ragged layer, lit red at its lower edge
    if (o.ash) for (let i = 0; i < 60; i++) { const x = rnd() * W, y = 40 + rnd() * 150, r = 60 + 120 * rnd();
      wrap(x, X => { const rg = g.createRadialGradient(X, y, r * 0.2, X, y, r); rg.addColorStop(0, o.ash[0]); rg.addColorStop(0.7, o.ash[1]); rg.addColorStop(1, o.ash[1].replace(/[\d.]+\)$/, '0)'));
        g.fillStyle = rg; g.beginPath(); g.ellipse(X, y, r * 1.8, r * 0.5, 0, 0, 2 * PI); g.fill(); }); }
    // horizon haze + the far hills
    const hz = g.createLinearGradient(0, HZ - 70, 0, HZ); hz.addColorStop(0, o.haze.replace(/[\d.]+\)$/, '0)')); hz.addColorStop(1, o.haze); g.fillStyle = hz; g.fillRect(0, HZ - 70, W, 70);
    for (const [col, hgt, step, sd] of o.hills || []) { seed = sd * 977 + 3; g.fillStyle = col; g.beginPath(); g.moveTo(0, HZ + 4);
      for (let x = 0; x <= W; x += step) { const hl = hgt * (0.55 + 0.45 * Math.sin(x / W * 2 * PI * 3 + sd) * Math.sin(x / W * 2 * PI * 7 + sd * 2)); const y = HZ - hl - rnd() * hgt * 0.3; g.lineTo(x, y); g.lineTo(x + step * 0.5, y - rnd() * hgt * 0.22); }
      g.lineTo(W, HZ + 4); g.closePath(); g.fill(); }
    // DITHER: +-1.5 levels of hashed noise (kills the 8-bit banding of the dark gradients)
    const id = g.getImageData(0, 0, W, H), d = id.data; let s2 = 9781;
    for (let i = 0; i < d.length; i += 4) { s2 = (s2 * 1103515245 + 12345) & 0x7fffffff; const n = ((s2 >> 8) & 255) / 255 * 3 - 1.5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(id, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; return t;
  }
  const MOON = E.MOON_AT, CRATER = v3(0, 10, -240);
  const night = { seed: 37, below: '#141e36', haze: 'rgba(36,54,92,0.85)', stars: 2600, milky: true,
    grad: [[0, '#03060f'], [0.35, '#061230'], [0.7, '#0f2148'], [0.9, '#1d3462'], [1, '#2a4572']],
    halo: { dir: MOON, stops: [[380, 'rgba(80,110,180,0.28)'], [120, 'rgba(160,184,236,0.35)'], [40, 'rgba(220,230,255,0.4)']] },
    clouds: { n: 14, top: 0.3, base: 'rgba(12,20,42,0.85)', body: 'rgba(22,36,68,0.85)', top2: 'rgba(40,56,96,0.8)', rim: 'rgba(130,150,200,0.5)', litDir: MOON, alpha: 0.8 },
    hills: [['rgba(14,22,40,0.9)', 22, 22, 3], ['rgba(6,10,22,0.97)', 12, 12, 7]] };
  const volcano = { ...night, seed: 71,
    grad: [[0, '#0a0410'], [0.35, '#1a0a1e'], [0.65, '#3a1222'], [0.85, '#6a1e1e'], [1, '#9a3a22']], below: '#2a1010', haze: 'rgba(150,50,30,0.8)',
    glows: [{ dir: CRATER, sx: 2.6, stops: [[520, 'rgba(200,60,30,0.35)'], [200, 'rgba(255,110,50,0.35)']] }], stars: 900, milky: false,
    halo: { dir: MOON, stops: [[200, 'rgba(160,90,90,0.22)'], [60, 'rgba(240,200,190,0.3)']] },
    clouds: { n: 22, top: 0.4, base: 'rgba(50,14,14,0.95)', body: 'rgba(70,26,32,0.95)', top2: 'rgba(48,26,40,0.95)', rim: 'rgba(255,120,60,0.55)', under: 'rgba(255,90,40,0.75)', litDir: CRATER, alpha: 1 },
    ash: ['rgba(20,10,14,0.55)', 'rgba(40,14,16,0.35)'],
    hills: [['rgba(40,14,16,0.9)', 22, 22, 3], ['rgba(18,6,8,0.97)', 12, 12, 7]] };
  const SUN = v3(70, 7, -60);
  const sunrise = { seed: 61, below: '#e0a07a', haze: 'rgba(255,184,130,0.95)',
    grad: [[0, '#2c58a8'], [0.35, '#4f7cc4'], [0.6, '#86a2d0'], [0.78, '#d8aab4'], [0.9, '#f8b88a'], [1, '#ffb066']],
    glows: [{ dir: SUN, sx: 1.6, stops: [[700, 'rgba(255,150,80,0.5)'], [240, 'rgba(255,200,130,0.75)'], [60, 'rgba(255,240,210,1)'], [30, 'rgba(255,255,246,1)']] }],
    clouds: { n: 20, top: 0.38, base: 'rgba(150,104,130,0.95)', body: 'rgba(240,186,180,0.97)', top2: 'rgba(255,220,206,0.97)', rim: 'rgba(255,214,140,0.95)', litDir: SUN, alpha: 0.95 },
    hills: [['rgba(120,100,120,0.55)', 22, 22, 3], ['rgba(80,70,80,0.75)', 12, 12, 7]] };
  E.SKIES.night = paint(night); E.SKIES.volcano = paint(volcano); E.SKIES.sunrise = paint(sunrise);
  for (const n of ['mpath', 'mcrater']) if (E.LOOKS[n]) E.LOOKS[n].sky = 'volcano';
  // the moon: a painted disc (maria, a soft limb), always facing the lens
  const mt = E.canvasTex(256, 256, (g, w) => { const c = w / 2; const rg = g.createRadialGradient(c * 0.9, c * 0.9, 0, c, c, c); rg.addColorStop(0, '#fffdf2'); rg.addColorStop(0.85, '#eeead8'); rg.addColorStop(1, '#cfcab4');
    g.fillStyle = rg; g.beginPath(); g.arc(c, c, c - 1, 0, 2 * PI); g.fill(); seed = 5;
    for (const [x, y, r, a] of [[0.38, 0.4, 0.17, 0.16], [0.6, 0.33, 0.12, 0.13], [0.55, 0.62, 0.2, 0.12], [0.33, 0.66, 0.09, 0.1], [0.7, 0.55, 0.07, 0.1]]) { g.fillStyle = `rgba(150,150,140,${a})`; g.beginPath(); g.arc(x * w, y * w, r * w, 0, 2 * PI); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = (0.15 + 0.7 * rnd()) * w, y = (0.15 + 0.7 * rnd()) * w, r = (0.01 + 0.03 * rnd()) * w; g.strokeStyle = 'rgba(140,138,126,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.stroke(); } });
  const moon = E.moon; moon.material.map = mt; moon.material.transparent = true; moon.material.color.setHex(0xffffff); moon.material.needsUpdate = true;
  moon.geometry.dispose(); moon.geometry = new THREE.CircleGeometry(9, 48);
  const sky = moon.parent, moonDir = MOON.clone().normalize();
  ST.frameHooks = ST.frameHooks || [];
  if (!ST.frameHooksOn) { ST.frameHooksOn = true; const prev = E.scene.onBeforeRender;
    E.scene.onBeforeRender = function (r, s, cam, rt) { if (prev) prev.call(this, r, s, cam, rt); for (const f of ST.frameHooks) f(cam); }; }
  ST.frameHooks.push(cam => { sky.position.copy(cam.position); sky.updateMatrixWorld(true);
    moon.position.copy(moonDir).multiplyScalar(440); moon.quaternion.copy(cam.quaternion); moon.updateMatrixWorld(true);
    if (SET.redSky) { SET.redSky.position.copy(cam.position); SET.redSky.updateMatrixWorld(true);
      // (redo14r2) copies of the red dome (act2's line-16 RED2 is a clone that copies redSky's position during the shot, i.e. the
      // PREVIOUS render's camera: the first render of a shot drew it off-centre): every clone follows this render's camera too
      if (ST.redClonesN !== E.scene.children.length) { ST.redClonesN = E.scene.children.length; ST.redClones = E.scene.children.filter(o => o !== SET.redSky && o.geometry && o.geometry === SET.redSky.geometry); }
      for (const d of ST.redClones) { d.position.copy(cam.position); d.updateMatrixWorld(true); } } });
}
