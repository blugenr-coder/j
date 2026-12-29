// s12 kit (web/story/m12): the shared helpers of the kit modules (split out of kit12.js, behaviour unchanged).
//   M(colour, opts)              a MeshStandardMaterial, roughness 0.85 unless opts says otherwise
//   mesh(geo, mat, parent, cast) a mesh added to parent (casts shadows unless cast = false; always receives them)
export function kitUtil(E) {
  const { THREE } = E;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const mesh = (geo, mat, parent, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  return { M, mesh };
}
