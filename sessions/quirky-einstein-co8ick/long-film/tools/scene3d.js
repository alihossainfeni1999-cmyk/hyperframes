// 3D village for the long "বাংলার ছয় ঋতু" film (1440x1080).
// tools/build_long.py inlines this file after `const DATA = {...}` (PAL, LINES, SECTIONS, DURATION).
// Every frame is render(t): a pure function of timeline time. Random placement uses a fixed seed.
(function () {
  const { PAL, LINES, SECTIONS, DURATION, W, H } = DATA;
  const L = LINES.map((l) => ({ s: l.start, e: l.end }));
  const SEC = SECTIONS; // {name: {start, end}}
  const ORDER = ["grishma", "barsha", "sharat", "hemanta", "sheet", "basanta"];

  // ---------- helpers
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (e) => e * e * (3 - 2 * e);
  const ramp = (t, a, d) => smooth(clamp((t - a) / d, 0, 1));
  const lerp = (a, b, k) => a + (b - a) * k;
  const win = (t, a, b, f) => ramp(t, a, f || 0.6) * (1 - ramp(t, b, f || 0.6)); // on between a and b
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(1952);
  const R = (a, b) => a + (b - a) * rnd();
  const col = (h) => new THREE.Color(h);
  const std = (c, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: col(c), flatShading: true, roughness: 0.85, metalness: 0 }, extra || {}));
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // season weights: each season switches on 1.5 s before its section starts, over 1.8 s
  const SON = ORDER.map((n) => SEC[n].start - 1.5);
  const OUTRO_ON = SEC.outro.start - 1.5;
  const on = (t, i) => (i === 0 ? 1 : ramp(t, SON[i], 1.8));
  const back = (t) => ramp(t, OUTRO_ON, 1.8); // summer again in the outro
  function weights(t) {
    const w = ORDER.map((_, i) => on(t, i) - (i < 5 ? on(t, i + 1) : 0));
    const b = back(t);
    w[5] *= 1 - b; w[0] = b > 0 ? b : w[0];
    return w;
  }
  const P = PAL.map((row) => row.map(col)); // [season][sky, hills, field, ground, canopy]
  function palette(t, w) {
    const out = [0, 1, 2, 3, 4].map(() => new THREE.Color(0, 0, 0));
    w.forEach((k, i) => out.forEach((c, j) => { c.r += P[i][j].r * k; c.g += P[i][j].g * k; c.b += P[i][j].b * k; }));
    return out;
  }

  // ---------- renderer
  const canvas = document.getElementById("v3-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = col(PAL[0][0]);
  scene.fog = new THREE.Fog(col(PAL[0][0]), 60, 160);
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.3, 300);
  const hemi = add(new THREE.HemisphereLight(0xfff4e0, 0x6b4a2e, 1.1));
  const sunLight = new THREE.DirectionalLight(0xfff0d0, 2.4);
  sunLight.position.set(14, 22, 10);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  Object.assign(sunLight.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
  sunLight.shadow.bias = -0.0008;
  scene.add(sunLight);
  const fireLight = new THREE.PointLight(0xff8a3a, 0, 14, 1.6);
  fireLight.position.set(0, 1.2, 5.5);
  scene.add(fireLight);

  function add(m, parent) { (parent || scene).add(m); return m; }
  const shadow = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const mesh = (geo, mat, parent) => add(shadow(new THREE.Mesh(geo, mat)), parent);
  const show = (o, k, base) => { const s = Math.max(k, 0.0001) * (base || 1); o.scale.setScalar(s); o.visible = k > 0.005; };

  // ---------- island, hills, field
  const groundTop = std(PAL[0][3]);
  const islandSide = std("#7A5232");
  const island = add(new THREE.Mesh(new THREE.CylinderGeometry(15, 13.2, 2.6, 48), [islandSide, groundTop, islandSide]));
  island.position.y = -1.3; island.receiveShadow = true;
  add(new THREE.Mesh(new THREE.CylinderGeometry(13, 10.5, 1.8, 48), std("#5E3E22"))).position.y = -3.4;
  const hillMat = std(PAL[0][1]);
  [[-8, -11.3, 3.6], [-1, -12.2, 4.4], [7, -11.6, 3.8]].forEach(([x, z, r]) => {
    const h = mesh(new THREE.IcosahedronGeometry(r, 1), hillMat); h.position.set(x, -0.6, z); h.scale.set(1.3, 0.75, 0.55);
  });
  const fieldSoil = std("#8A6A3A");
  mesh(new THREE.BoxGeometry(18, 0.3, 4.6), fieldSoil).position.set(-0.8, 0.15, -7.4);
  const fieldWater = add(new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.05, 4.3), std("#7F98A0", { roughness: 0.2, transparent: true, opacity: 0.8 })));
  fieldWater.position.set(-0.8, 0.33, -7.4);
  // crop stalks (paddy, seedlings, mustard): one instanced field
  const fieldMat = std(PAL[0][2]);
  const STALKS = 900;
  const stalkGeo = new THREE.BoxGeometry(0.07, 1, 0.07); stalkGeo.translate(0, 0.5, 0);
  const stalks = add(new THREE.InstancedMesh(stalkGeo, fieldMat, STALKS)); stalks.castShadow = true;
  const stalkPos = []; for (let i = 0; i < STALKS; i++) stalkPos.push([R(-9.4, 7.8), R(-9.4, -5.4), R(0.85, 1.15), R(0, 6.28)]);
  const mustardMat = std("#F2C81E");
  const mustard = add(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 0), mustardMat, STALKS));
  const dummy = new THREE.Object3D();

  // ---------- hut, clay stove, mat
  const hut = add(new THREE.Group()); hut.position.set(-6.8, 0, 0.8); hut.rotation.y = 0.35;
  mesh(new THREE.BoxGeometry(4.8, 0.3, 3.9), std("#9C6440"), hut).position.y = 0.15;
  mesh(new THREE.BoxGeometry(4.2, 2.5, 3.3), std("#B9774A"), hut).position.y = 1.55;
  const roof = mesh(new THREE.ConeGeometry(3.6, 2.4, 4), std("#C9A15A"), hut); roof.position.y = 4.0; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.86);
  add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.05), std("#5A3A22")), hut).position.set(0, 1.1, 1.68);
  [-1.4, 1.4].forEach((x) => add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.05), std("#5A3A22")), hut).position.set(x, 1.8, 1.68));

  const stove = add(new THREE.Group()); stove.position.set(-3.6, 0, 4.2);
  mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.6, 10), std("#A0623A"), stove).position.y = 0.3;
  const pan = mesh(new THREE.CylinderGeometry(0.75, 0.45, 0.3, 14), std("#3A3A3A", { roughness: 0.5 }), stove); pan.position.y = 0.75;
  const panFill = add(new THREE.Mesh(new THREE.CircleGeometry(0.68, 14), std("#C9772A")), stove); panFill.rotation.x = -Math.PI / 2; panFill.position.y = 0.88;
  const steamMat = new THREE.MeshStandardMaterial({ color: col("#F4F1EA"), transparent: true, roughness: 1, flatShading: true, depthWrite: false });
  const steam = [0, 1, 2, 3, 4].map(() => add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), steamMat.clone()))); // over the stove

  const mat = add(new THREE.Group()); mat.position.set(-1.2, 0.03, 5.2); mat.rotation.y = -0.2;
  add(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 2.0), std("#D9B36A")), mat).receiveShadow = true;
  [[-0.9, -0.4], [0, 0.3], [0.9, -0.3], [-0.3, -0.6]].forEach(([x, z], i) => {
    const plate = mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.08, 14), std(i % 2 ? "#E8E2D4" : "#B85C2E"), mat); plate.position.set(x, 0.07, z);
    for (let k = 0; k < 4; k++) { const p = mesh(new THREE.SphereGeometry(0.11, 8, 6), std(i === 1 ? "#F4EAD0" : "#D9A24A"), mat); p.position.set(x + Math.cos(k * 1.6) * 0.16, 0.16, z + Math.sin(k * 1.6) * 0.16); p.scale.y = 0.6; }
  });

  // ---------- mango tree
  const tree = add(new THREE.Group()); tree.position.set(2.4, 0, -1.6);
  const barkMat = std("#6B4426");
  mesh(new THREE.CylinderGeometry(0.4, 0.6, 3.6, 7), barkMat, tree).position.y = 1.8;
  [[-0.9, 3.3, 0.2, 0.7], [0.9, 3.4, -0.2, -0.7]].forEach(([x, y, z, rz]) => { const b = mesh(new THREE.CylinderGeometry(0.16, 0.26, 1.9, 6), barkMat, tree); b.position.set(x, y, z); b.rotation.z = rz; });
  const canopy = add(new THREE.Group(), tree); canopy.position.y = 0;
  const canopyMat = std(PAL[0][4]);
  const blobs = [[0, 4.9, 0, 2.3], [-1.6, 4.3, 0.4, 1.7], [1.7, 4.4, 0.2, 1.8], [-0.6, 6.2, -0.4, 1.6], [0.9, 6.0, 0.4, 1.6], [0.1, 4.4, 1.6, 1.4], [0.2, 4.6, -1.7, 1.5]];
  blobs.forEach(([x, y, z, r]) => { mesh(new THREE.IcosahedronGeometry(r, 1), canopyMat, canopy).position.set(x, y, z); });
  function canopyPoint(lowOnly) {
    for (;;) {
      const [x, y, z, r] = blobs[Math.floor(rnd() * blobs.length)];
      const th = R(0, Math.PI * 2), ph = R(lowOnly ? 1.6 : 0.3, lowOnly ? 2.5 : 2.4);
      const p = V(x + r * Math.sin(ph) * Math.cos(th), y + r * Math.cos(ph), z + r * Math.sin(ph) * Math.sin(th));
      if (p.z > (lowOnly ? 0.5 : -0.4)) return p;
    }
  }
  const mangoMat = std("#9DB43E", { roughness: 0.55 });
  const mangoes = [];
  for (let i = 0; i < 24; i++) { const m = mesh(new THREE.SphereGeometry(0.3, 12, 10), mangoMat, canopy); m.position.copy(canopyPoint(true)).add(V(0, -0.15, 0)); mangoes.push(m); }
  const falling = [0, 1, 2, 3, 4].map((i) => { const m = mesh(new THREE.SphereGeometry(0.3, 12, 10), std("#9DB43E", { roughness: 0.55 })); m.userData.p = mangoes[i * 4].position.clone().add(tree.position); m.userData.d = V(R(-1.5, 1.5), 0, R(0.5, 2.5)); return m; });
  const blossoms = []; for (let i = 0; i < 50; i++) { const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), std("#F2DE8A")), canopy); b.position.copy(canopyPoint(false)); blossoms.push(b); }
  const newLeaves = []; for (let i = 0; i < 40; i++) { const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), std("#A7D65A")), canopy); b.position.copy(canopyPoint(false)); newLeaves.push(b); }
  const cuckoo = add(new THREE.Group());
  add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), std("#1E1A1A")), cuckoo).scale.set(1.4, 0.9, 0.9);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), std("#1E1A1A")), cuckoo).position.set(0.38, 0.22, 0);
  const tail = add(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 5), std("#1E1A1A")), cuckoo); tail.position.set(-0.55, -0.05, 0); tail.rotation.z = Math.PI / 2 + 0.3;
  add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), std("#D6362A")), cuckoo).position.set(0.5, 0.28, 0.13);

  // ---------- flower tree by the pond: kadam (monsoon), shiuli (autumn), shimul (spring)
  const ftree = add(new THREE.Group()); ftree.position.set(10.2, 0, 3.2);
  mesh(new THREE.CylinderGeometry(0.3, 0.45, 4.2, 7), barkMat, ftree).position.y = 2.1;
  const fBranches = [[-0.8, 3.8, 0.1, 0.8], [0.8, 4.0, 0, -0.8], [0, 4.6, 0.6, 0.2]].map(([x, y, z, rz]) => { const b = mesh(new THREE.CylinderGeometry(0.1, 0.18, 2.0, 6), barkMat, ftree); b.position.set(x, y, z); b.rotation.z = rz; return b; });
  const fCanopyMat = std("#3F7A30");
  const fCanopy = add(new THREE.Group(), ftree);
  [[0, 5.2, 0, 1.7], [-1.2, 4.7, 0.3, 1.2], [1.2, 4.8, 0, 1.3], [0, 6.2, 0, 1.2]].forEach(([x, y, z, r]) => mesh(new THREE.IcosahedronGeometry(r, 1), fCanopyMat, fCanopy).position.set(x, y, z));
  const fPts = []; for (let i = 0; i < 36; i++) { const th = R(0, 6.28), ph = R(0.4, 2.1); fPts.push(V(1.75 * Math.sin(ph) * Math.cos(th), 5.3 + 1.75 * Math.cos(ph), 1.75 * Math.sin(ph) * Math.sin(th))); }
  const kadam = fPts.map((p) => { const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), std("#F3E27A")), ftree); b.position.copy(p); return b; });
  const shimul = fPts.map((p) => { const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), std("#D8321F")), ftree); b.position.copy(p).multiplyScalar(1).add(V(0, 0, 0)); return b; });
  const shiuli = []; for (let i = 0; i < 120; i++) { const s = add(new THREE.Mesh(new THREE.CircleGeometry(0.17, 6), std(i % 5 ? "#FFFFFF" : "#F08A1C"))); s.rotation.x = -Math.PI / 2; s.position.set(10.2 + R(-2.4, 2.4), 0.03, 3.2 + R(-1.6, 2.4)); shiuli.push(s); }

  // ---------- pond and boat
  const pondBed = add(new THREE.Mesh(new THREE.CircleGeometry(3.4, 32), std("#6B5A3A"))); pondBed.rotation.x = -Math.PI / 2; pondBed.position.set(5.6, 0.015, 6.4); pondBed.scale.set(1, 0.7, 1);
  const water = add(new THREE.Mesh(new THREE.CircleGeometry(3.3, 32), std("#7FA6B4", { roughness: 0.15, metalness: 0.1 }))); water.rotation.x = -Math.PI / 2; water.position.set(5.6, 0.03, 6.4); water.receiveShadow = true;
  const boat = add(new THREE.Group());
  const lens = new THREE.Shape(); lens.moveTo(-1.7, 0); lens.quadraticCurveTo(0, 0.85, 1.7, 0); lens.quadraticCurveTo(0, -0.85, -1.7, 0);
  const hullGeo = new THREE.ExtrudeGeometry(lens, { depth: 0.38, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 1, curveSegments: 10 });
  const hull = mesh(hullGeo, std("#7A4E2A"), boat); hull.rotation.x = -Math.PI / 2; hull.position.y = -0.1;
  const inner = add(new THREE.Mesh(new THREE.ShapeGeometry(lens, 10), std("#4E3018")), boat); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.37; inner.scale.set(0.88, 0.7, 1);
  [-0.6, 0.6].forEach((x) => mesh(new THREE.BoxGeometry(0.12, 0.06, 0.95), std("#9A6A3A"), boat).position.set(x, 0.42, 0));
  const chhoi = mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.0, 10, 1, true, 0, Math.PI), std("#C9A15A", { side: THREE.DoubleSide }), boat); chhoi.rotation.z = Math.PI / 2; chhoi.rotation.y = Math.PI / 2; chhoi.position.set(0, 0.4, 0);

  // ---------- date palm
  const palm = add(new THREE.Group()); palm.position.set(9.0, 0, -3.4);
  const palmBark = std("#7A5230");
  let top = V(0, 0, 0);
  for (let i = 0; i < 7; i++) { const seg = mesh(new THREE.CylinderGeometry(0.3, 0.36, 1.05, 7), palmBark, palm); top = V(i * i * 0.012, 0.5 + i * 1.0, 0); seg.position.copy(top); seg.rotation.z = -0.02 * i; }
  top.y += 0.6;
  for (let i = 0; i < 9; i++) { const f = add(new THREE.Group(), palm); f.position.copy(top); f.rotation.y = (i / 9) * Math.PI * 2; const leaf = mesh(new THREE.ConeGeometry(0.42, 3.2, 4), std("#3E6B2E"), f); leaf.scale.set(1, 1, 0.25); leaf.rotation.z = -Math.PI / 2 + 0.55; leaf.position.set(1.4, 0.35, 0); }
  const pot = add(new THREE.Group());
  mesh(new THREE.SphereGeometry(0.42, 12, 10), std("#9A4A2A"), pot);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.24, 10), std("#7E3A20")), pot).position.y = 0.42;
  const potTop = palm.position.clone().add(V(top.x + 0.45, top.y - 1.0, 0.3));
  const potRope = add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 4), std("#3A2A1A")));

  // ---------- fair: bunting and a stall
  const buntA = V(-4.4, 3.6, 2.4), buntB = V(1.0, 3.8, 0.6), buntC = V(8.2, 3.4, 2.4);
  const flags = [];
  [[buntA, buntB], [buntB, buntC]].forEach(([a, b]) => {
    for (let i = 0; i < 12; i++) {
      const k = (i + 0.5) / 12; const p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * 0.6;
      const f = add(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 3), new THREE.MeshStandardMaterial({ color: col("#ffffff"), flatShading: true, roughness: 0.8 })));
      f.position.copy(p).add(V(0, -0.25, 0)); f.rotation.x = Math.PI; f.scale.z = 0.25; f.userData.i = i; flags.push(f);
    }
  });
  const FLAG_SETS = { boishakh: ["#D8321F", "#F2C81E", "#1F8A7A", "#E9732A", "#FFFFFF"], sharod: ["#FFFFFF", "#D8321F"], basanta: ["#F2C81E", "#E9732A", "#D8321F"] };
  const stall = add(new THREE.Group()); stall.position.set(-1.0, 0, 6.6); stall.rotation.y = -0.25;
  mesh(new THREE.BoxGeometry(2.6, 1.0, 1.2), std("#8A5A30"), stall).position.y = 0.5;
  [[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.5], [1.2, 0.5]].forEach(([x, z]) => mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 5), std("#5A3A22"), stall).position.set(x, 1.2, z));
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.46, 0.06, 1.5), std(i % 2 ? "#FFFFFF" : "#D8321F"), stall).position.set(-1.15 + i * 0.46, 2.45, 0);
  const ledger = mesh(new THREE.BoxGeometry(0.6, 0.12, 0.45), std("#B3261E"), stall); ledger.position.set(0.3, 1.07, 0.1);
  [-0.8, -0.4].forEach((x, i) => mesh(new THREE.SphereGeometry(0.16, 8, 6), std(i ? "#E9B23A" : "#F08A1C"), stall).position.set(x, 1.14, 0.1));

  // fruit basket (Joishtho): mango, jackfruit, litchi, jam
  const basket = add(new THREE.Group()); basket.position.set(-2.2, 0, 3.6);
  mesh(new THREE.CylinderGeometry(0.9, 0.6, 0.55, 12, 1, true), std("#B8893E", { side: THREE.DoubleSide }), basket).position.y = 0.28;
  const jack = mesh(new THREE.SphereGeometry(0.42, 10, 8), std("#8FA33A"), basket); jack.position.set(-0.2, 0.62, 0); jack.scale.set(1, 1.4, 1);
  [[0.35, 0.6, 0.25, "#F08A1C"], [0.4, 0.62, -0.3, "#F2A23A"], [-0.5, 0.6, 0.35, "#C2262E"], [-0.55, 0.62, -0.2, "#C2262E"], [0.05, 0.65, 0.5, "#4A2A5A"], [0.2, 0.66, -0.55, "#4A2A5A"]].forEach(([x, y, z, c]) => mesh(new THREE.SphereGeometry(c === "#4A2A5A" || c === "#C2262E" ? 0.14 : 0.24, 8, 6), std(c), basket).position.set(x, y, z));

  // cracks in the dry earth (Boishakh noon)
  const crackMat = new THREE.MeshBasicMaterial({ color: col("#6B4426"), transparent: true });
  const cracks = []; for (let i = 0; i < 40; i++) { const c = add(new THREE.Mesh(new THREE.PlaneGeometry(R(0.6, 1.6), 0.06), crackMat)); c.rotation.x = -Math.PI / 2; c.rotation.z = R(0, 3.14); c.position.set(R(-6, 4), 0.02, R(2, 9)); cracks.push(c); }

  // ---------- sky things
  const sun = add(new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 16), new THREE.MeshBasicMaterial({ color: col("#F26A2E"), fog: false, transparent: true })));
  const cloudMat = std("#FFFFFF", { roughness: 1 });
  const clouds = [[-9, 10, -12], [2, 11.5, -16], [11, 9.6, -10], [-3, 12, -20]].map(([x, y, z]) => {
    const g = add(new THREE.Group()); g.userData.base = V(x, y, z);
    for (let k = 0; k < 5; k++) { const c = add(new THREE.Mesh(new THREE.IcosahedronGeometry(R(1.2, 2.0), 1), cloudMat), g); c.position.set(k * 1.5 - 3, R(-0.3, 0.6), R(-0.5, 0.5)); c.scale.y = 0.7; }
    return g;
  });
  const stormGroup = add(new THREE.Group());
  const stormMat = std("#4E5A61", { roughness: 1 });
  for (let k = 0; k < 18; k++) { const c = mesh(new THREE.IcosahedronGeometry(R(2.2, 3.6), 1), stormMat, stormGroup); c.position.set(R(-18, 18), R(-0.6, 0.8), R(-14, 8)); c.scale.y = 0.55; }
  const DROPS = 1500;
  const rainMat = new THREE.MeshBasicMaterial({ color: col("#E4ECEF"), transparent: true, opacity: 0.7 });
  const rain = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.7, 0.03), rainMat, DROPS));
  const dropPos = []; for (let i = 0; i < DROPS; i++) dropPos.push([R(-17, 17), R(0, 15), R(-14, 16)]);
  const leafMat = std("#4E8A2E");
  const flyLeaves = []; for (let i = 0; i < 40; i++) { const l = add(new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), leafMat)); l.userData = { y: R(1, 7), z: R(-6, 9), ph: rnd(), sp: R(5, 9) }; flyLeaves.push(l); }
  const rippleMat = new THREE.MeshBasicMaterial({ color: col("#EEF4F6"), transparent: true });
  const ripples = []; for (let k = 0; k < 9; k++) { const r = add(new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 24), rippleMat.clone())); r.rotation.x = -Math.PI / 2; r.position.set(5.6 + R(-2.4, 2.4), 0.06, 6.4 + R(-1.6, 1.6)); r.userData.ph = rnd(); ripples.push(r); }

  // kash flowers along the field edge and the pond
  const KASH = 140;
  const plumeGeo = new THREE.ConeGeometry(0.16, 0.9, 6); plumeGeo.translate(0, 1.6, 0);
  const stemGeo = new THREE.CylinderGeometry(0.025, 0.03, 1.2, 4); stemGeo.translate(0, 0.6, 0);
  const plumes = add(new THREE.InstancedMesh(plumeGeo, std("#FFFFFF", { roughness: 1 }), KASH));
  const stems = add(new THREE.InstancedMesh(stemGeo, std("#7E8F4A"), KASH));
  const kashPos = []; for (let i = 0; i < KASH; i++) { const s = i % 3; kashPos.push(s === 0 ? [R(-9.5, 8), R(-10.2, -9.7)] : s === 1 ? [R(1.8, 9.4), R(9.2, 10.6)] : [R(-13, -10.5), R(-4, 5)]); }
  // dew
  const dew = []; for (let i = 0; i < 90; i++) { const d = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: col("#FFFFFF") }))); d.position.set(R(-9, 7), 0.07, R(-4.6, 3)); dew.push(d); }

  // fog banks, smoke, fire
  const fogMat = new THREE.MeshBasicMaterial({ color: col("#FFFFFF"), transparent: true, opacity: 0, depthWrite: false });
  const fogBanks = [[-5, 1.0, 4], [4, 1.4, 1], [0, 0.8, 8], [-2, 2.2, -5], [8, 1.2, -2]].map(([x, y, z]) => { const f = add(new THREE.Mesh(new THREE.SphereGeometry(5, 16, 10), fogMat)); f.position.set(x, y, z); f.scale.set(2.2, 0.35, 0.9); f.userData.base = f.position.clone(); return f; });
  const fire = add(new THREE.Group()); fire.position.set(0, 0, 5.5);
  for (let i = 0; i < 6; i++) { const lg = mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 5), std("#5A3A22"), fire); lg.rotation.z = Math.PI / 2; lg.rotation.y = (i / 6) * Math.PI; lg.position.y = 0.1; }
  const flames = [0, 1, 2, 3].map((i) => { const f = add(new THREE.Mesh(new THREE.ConeGeometry(0.35 - i * 0.05, 1.1, 6), new THREE.MeshBasicMaterial({ color: col(i % 2 ? "#F2C81E" : "#F0702A"), transparent: true, opacity: 0.92 })), fire); f.position.set(Math.cos(i * 1.7) * 0.18, 0.6, Math.sin(i * 1.7) * 0.18); return f; });

  // ---------- people
  function person(o) {
    const g = add(new THREE.Group());
    const skin = std(o.skin || "#8D5A3B");
    const parts = {};
    const hip = add(new THREE.Group(), g); hip.position.y = 0.72;
    parts.legL = add(new THREE.Group(), hip); parts.legL.position.set(0, 0, 0.12);
    parts.legR = add(new THREE.Group(), hip); parts.legR.position.set(0, 0, -0.12);
    [parts.legL, parts.legR].forEach((lg) => mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.72, 6), o.legs ? std(o.legs) : skin, lg).position.y = -0.36);
    const torso = add(new THREE.Group(), hip); parts.torso = torso;
    if (o.kind === "woman") { mesh(new THREE.ConeGeometry(0.5, 1.05, 8), std(o.cloth), hip).position.y = -0.2; }
    else { mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.6, 8), std(o.lower || o.cloth), hip).position.y = -0.18; }
    mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.7, 8), std(o.top || o.cloth), torso).position.y = 0.35;
    if (o.band) { const b = add(new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.05, 6, 12), std(o.band)), torso); b.position.y = 0.35; b.rotation.x = Math.PI / 2; b.rotation.y = 0.6; }
    parts.head = mesh(new THREE.SphereGeometry(0.21, 12, 10), skin, torso); parts.head.position.y = 0.92;
    const hair = add(new THREE.Mesh(new THREE.SphereGeometry(o.kind === "woman" ? 0.15 : 0.22, 8, 8), std("#1E1A1A")), torso);
    if (o.kind === "woman") hair.position.set(-0.17, 0.98, 0); else { hair.position.set(-0.03, 1.0, 0); hair.scale.set(1, 0.55, 1); }
    parts.armL = add(new THREE.Group(), torso); parts.armL.position.set(0, 0.62, 0.3);
    parts.armR = add(new THREE.Group(), torso); parts.armR.position.set(0, 0.62, -0.3);
    [parts.armL, parts.armR].forEach((a) => mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.62, 6), skin, a).position.y = -0.3);
    g.userData = parts;
    g.scale.setScalar(o.scale || 1.35);
    return g;
  }
  function pose(p, walk, bend, armUp) {
    const u = p.userData; const sw = Math.sin(walk) * 0.5 * (walk === 0 ? 0 : 1);
    u.legL.rotation.z = sw; u.legR.rotation.z = -sw;
    u.armL.rotation.z = -sw * 0.8 + (armUp || 0); u.armR.rotation.z = sw * 0.8 + (armUp || 0);
    u.torso.rotation.z = -(bend || 0);
  }
  const girl = person({ kind: "woman", cloth: "#1F8A7A", band: "#E9B23A", scale: 1.05 });
  const umbrella = add(new THREE.Group(), girl.userData.armL);
  mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 5), std("#2A1D12"), umbrella).position.y = 0.0;
  mesh(new THREE.ConeGeometry(0.95, 0.45, 10), std("#C8322B", { roughness: 0.6 }), umbrella).position.y = 0.7;
  umbrella.position.set(0, -0.55, 0); umbrella.rotation.z = Math.PI;
  const farmer = person({ kind: "man", top: "#F1EBDD", lower: "#2F6B4A", legs: null });
  const gamchha = add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 12), std("#C8322B")), farmer.userData.torso); gamchha.position.y = 1.06; gamchha.rotation.x = Math.PI / 2;
  const sickle = add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 4, 10, Math.PI * 1.2), std("#9AA0A6", { metalness: 0.4, roughness: 0.4 })), farmer.userData.armR); sickle.position.set(0.15, -0.62, 0);
  const headSheaf = mesh(new THREE.ConeGeometry(0.4, 1.2, 6), std("#E1B23A"), farmer.userData.torso); headSheaf.position.set(0, 1.35, 0); headSheaf.rotation.z = Math.PI / 2;
  const seedlingBundle = mesh(new THREE.ConeGeometry(0.16, 0.4, 5), std("#7BC24A"), farmer.userData.armL); seedlingBundle.position.set(0, -0.7, 0);
  const gachhi = person({ kind: "man", top: "#D9C9A8", lower: "#4A5A8A" });
  const woman = person({ kind: "woman", cloth: "#F2C81E", band: "#D8321F", top: "#E9732A" });
  const garland = add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 14), std("#F08A1C")), woman.userData.torso); garland.position.y = 0.72; garland.rotation.x = Math.PI / 2;
  const flowerTiara = add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 6, 14), std("#D8321F")), woman.userData.torso); flowerTiara.position.y = 1.08; flowerTiara.rotation.x = Math.PI / 2;
  const sitters = [["#7A3E8A", "woman"], ["#2F6B4A", "man"], ["#C8322B", "woman"]].map(([c, k], i) => {
    const p = person({ kind: k, cloth: c, top: k === "man" ? "#F1EBDD" : c, lower: c, scale: 1.2 });
    const a = (i / 3) * Math.PI * 2 + 0.4; p.position.set(Math.cos(a) * 1.7, -0.35, 5.5 + Math.sin(a) * 1.7); p.rotation.y = -a + Math.PI; return p;
  });
  // shawls for winter sitters
  sitters.forEach((p) => { const s = add(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 8), std("#8A5A3A")), p.userData.torso); s.position.y = 0.45; });
  const birds = [0, 1, 2].map(() => { const g = add(new THREE.Group()); const wl = add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.3), std("#2A1D12")), g); const wr = wl.clone(); g.add(wr); wl.position.x = -0.42; wr.position.x = 0.42; g.userData = { wl, wr }; return g; });

  // ---------- camera shots
  const SHOT = {
    wide:   { p: V(4, 8.6, 25), q: V(-1, 3.0, -0.8), d: V(-3, -0.4, -2) },
    wide2:  { p: V(-14, 8, 20), q: V(0, 2.6, 0), d: V(3, -0.3, -1) },
    hut:    { p: V(-1.6, 3.2, 9.5), q: V(-6.6, 2.2, 0.8), d: V(-0.8, 0, -1.2) },
    tree:   { p: V(5.2, 4.2, 8.5), q: V(2.4, 4.4, -1.6), d: V(-1.2, 0.2, -1) },
    treeLow:{ p: V(3.8, 1.5, 6.2), q: V(2.4, 3.6, -1.4), d: V(-0.8, 0, -0.6) },
    field:  { p: V(-1.5, 5.5, -2.6), q: V(-2.5, 0.6, -7.6), d: V(-3, 0, 0) },
    fieldLow:{ p: V(-5, 1.6, -3.2), q: V(-2, 0.6, -7.6), d: V(3, 0, 0) },
    cut:    { p: V(-7.8, 2.4, -2.4), q: V(-3.6, 1.0, -6.8), d: V(3.5, 0, 0) },
    ftreeLow:{ p: V(13.8, 2.4, 9.0), q: V(10.2, 0.6, 3.6), d: V(-1, 0, -0.6) },
    pond:   { p: V(11, 3.6, 14), q: V(5.6, 0.4, 6.4), d: V(-1.5, -0.3, -1) },
    ftree:  { p: V(14.5, 4.2, 10), q: V(10.2, 4.6, 3.2), d: V(-1, 0, -1) },
    palm:   { p: V(4.2, 3.8, 4.8), q: V(9.0, 3.4, -3.4), d: V(0.8, 0.3, -0.6) },
    court:  { p: V(-0.6, 3.6, 14), q: V(-2, 1.0, 4.6), d: V(1.2, -0.3, -1.2) },
    stall:  { p: V(0.6, 2.1, 11), q: V(-1.0, 1.2, 6.6), d: V(-0.6, 0, -0.8) },
    basket: { p: V(-0.6, 2.2, 7.6), q: V(-2.2, 0.5, 3.6), d: V(-0.4, 0, -0.5) },
    stove:  { p: V(-1.2, 2.4, 8.4), q: V(-3.6, 0.9, 4.2), d: V(-0.5, 0, -0.6) },
    fire:   { p: V(3.2, 3.2, 11.5), q: V(0, 0.8, 5.5), d: V(-1, -0.3, -1) },
    sky:    { p: V(0, 2.5, 17), q: V(1, 10.5, -10), d: V(-2, 0, 0) },
  };
  // one shot per line (index into LINES); glide 1.3 s from the previous shot
  const PLAN = [
    "wide", "hut", "wide2", "sky", "court",                                    // intro
    "wide", "court", "stall", "wide2", "sky", "treeLow", "tree", "basket",      // grishma
    "wide", "pond", "ftree", "court", "pond", "field", "stove",                 // barsha
    "sky", "sky", "field", "ftreeLow", "court", "wide2", "field",               // sharat
    "field", "fieldLow", "field", "cut", "court", "court", "wide",              // hemanta
    "wide", "sky", "palm", "palm", "stove", "field", "court", "fire",           // sheet
    "wide", "tree", "ftree", "tree", "tree", "court", "wide2",                  // basanta
    "wide", "tree", "wide2", "wide",                                            // outro
  ];
  const shotStart = PLAN.map((_, i) => (i === 0 ? 0 : L[i].s - 0.6));
  const tmpP = V(0, 0, 0), tmpQ = V(0, 0, 0);
  function shotAt(i, t, outP, outQ) {
    const s = SHOT[PLAN[i]]; const k = clamp((t - shotStart[i]) / 12, 0, 1);
    outP.copy(s.p).addScaledVector(s.d, k); outQ.copy(s.q).addScaledVector(s.d, k * 0.4);
  }
  function cameraAt(t) {
    let i = 0; while (i + 1 < PLAN.length && t >= shotStart[i + 1]) i++;
    shotAt(i, t, camera.position, tmpQ);
    const g = i > 0 ? clamp((t - shotStart[i]) / 1.3, 0, 1) : 1;
    if (g < 1) { const pq = V(0, 0, 0); shotAt(i - 1, t, tmpP, pq); const e = smooth(g); camera.position.lerpVectors(tmpP, camera.position.clone(), e); tmpQ.lerpVectors(pq, tmpQ.clone(), e); }
    // the end: a slow pull back
    const end = ramp(t, L[52].s, 6);
    camera.position.multiplyScalar(1 + end * 0.25);
    camera.lookAt(tmpQ);
  }

  // ---------- the frame at time t
  function render(t) {
    t = clamp(t, 0, DURATION);
    const w = weights(t);
    const pal = palette(t, w);
    const S = (n) => SEC[n];

    // intro dawn: warm low light that rises
    const dawn = 1 - ramp(t, 0.5, 6);
    const storm = win(t, L[9].s - 0.4, L[11].s + 0.2, 1.0);        // Kalboishakhi
    const chaitra = win(t, L[48].s - 0.3, S("basanta").end + 0.8, 1.2);
    const flash = Math.max(0, 1 - Math.abs(t - (L[9].s + 1.2)) / 0.06) * 0.9 + Math.max(0, 1 - Math.abs(t - (S("barsha").start + 0.5)) / 0.06) * 0.8 + Math.max(0, 1 - Math.abs(t - (S("barsha").start + 0.75)) / 0.05) * 0.4;
    const sky = pal[0].clone().lerp(col("#E9A96A"), dawn * 0.6).lerp(col("#5A6268"), storm * 0.85).lerp(col("#F0A46A"), chaitra * 0.55).lerp(col("#FFFFFF"), flash * 0.6);
    scene.background.copy(sky);
    scene.fog.color.copy(sky);
    const fogK = w[4] * (0.65 + 0.35 * (1 - ramp(t, L[36].s, 3)));
    scene.fog.near = lerp(60, 6, fogK); scene.fog.far = lerp(160, 42, fogK);
    const wetness = w[1];
    sunLight.intensity = 2.4 - 1.5 * wetness - 1.0 * w[4] - 1.6 * storm + 0.3 * w[0] - 0.8 * dawn + flash * 2;
    sunLight.color.set("#FFF0D0").lerp(col("#FFC27A"), Math.max(w[3] * 0.6, dawn, chaitra * 0.8));
    hemi.intensity = 1.1 + flash * 1.5 - 0.25 * wetness - 0.3 * storm;
    groundTop.color.copy(pal[3]).lerp(col("#C88A4A"), win(t, L[8].s - 0.3, S("barsha").start - 1, 0.8) * 0.3);
    hillMat.color.copy(pal[1]); canopyMat.color.copy(pal[4]).lerp(col("#7FBF3A"), win(t, L[43].s, S("basanta").end + 1, 1.2) * 0.45);
    fCanopyMat.color.copy(pal[4]);

    // camera
    cameraAt(t);

    // sun
    const sunVis = clamp(w[0] + w[2] + w[3] + w[4] * 0.5 + w[5], 0, 1) * (1 - wetness) * (1 - storm);
    const sunY = lerp(lerp(13.5, 10.5, Math.max(w[3], chaitra)), 7.5, Math.max(dawn, w[4] * (1 - ramp(t, L[36].s, 4))));
    sun.position.set(12, sunY - (1 - sunVis) * 8, -26);
    sun.scale.setScalar(Math.max(0.001, 1 + 0.25 * w[0] * (1 - dawn)));
    sun.material.opacity = sunVis; sun.visible = sunVis > 0.01;
    sun.material.color.set("#F26A2E").lerp(col("#F4EFE0"), w[4]);

    // field: stubble (summer) -> flooded with seedlings (monsoon) -> tall green -> gold -> cut -> mustard -> young green
    const flood = win(t, L[18].s - 0.4, S("sharat").start, 0.8) + w[1] * 0.4;
    fieldWater.visible = flood > 0.02; fieldWater.material.opacity = clamp(flood, 0, 0.8);
    const seed = ramp(t, L[18].s, 1.5);
    let hgt = 0.18 * w[0] + (0.08 + 0.25 * seed) * w[1] + lerp(0.6, 1.05, ramp(t, L[26].s - 2, 4)) * w[2] + 1.15 * w[3] + 0.6 * w[4] + 0.45 * w[5];
    const fcol = pal[2].clone();
    if (w[0] > 0.5) fcol.lerp(col("#B79A5A"), 0.6);
    fieldMat.color.copy(fcol);
    const cutX = lerp(-6, 6, ramp(t, L[30].s - 0.3, 7));               // harvest line moves across the field
    const mustardK = ramp(t, L[39].s - 0.5, 1.2) * w[4];
    const cutActive = t > L[30].s && t < S("sheet").start;
    for (let i = 0; i < STALKS; i++) {
      const [x, z, s, ph] = stalkPos[i];
      let h = hgt * s;
      if (cutActive && x < cutX) h = 0.12;
      if (w[4] > 0.5) h = lerp(0.12, 0.6, mustardK) * s;
      dummy.position.set(x, 0.3, z);
      dummy.rotation.set(0, ph, Math.sin(t * 2.2 + x * 0.7) * (0.04 + 0.12 * w[3] + 0.25 * storm));
      dummy.scale.set(1, Math.max(0.05, h), 1);
      dummy.updateMatrix(); stalks.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 0.3 + Math.max(0.05, h), z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(mustardK);
      dummy.updateMatrix(); mustard.setMatrixAt(i, dummy.matrix);
    }
    stalks.instanceMatrix.needsUpdate = true; mustard.instanceMatrix.needsUpdate = true; mustard.visible = mustardK > 0.01;

    // mango tree: sway in the storm, mangoes, falling green mangoes, blossom, new leaves, cuckoo
    canopy.rotation.z = Math.sin(t * 3.1) * 0.07 * storm; canopy.rotation.x = Math.sin(t * 2.3) * 0.04 * storm;
    const ripe = Math.max(ramp(t, L[11].s, 2.5), ramp(t, L[50].s, 1.5));
    mangoMat.color.set("#9DB43E").lerp(col("#F08A1C"), ripe);
    mangoes.forEach((m, i) => {
      const k = Math.max(win(t, 0, S("barsha").start - 1.0, 0.6) * (i % 4 === 0 ? 1 - ramp(t, L[10].s + (i / 4) * 0.35, 0.05) : 1), ramp(t, L[50].s + 0.4 + i * 0.05, 0.4));
      show(m, k); m.scale.y *= 1.35;
    });
    falling.forEach((m, i) => {
      const t0 = L[10].s + i * 0.35; const f = clamp((t - t0) / 0.6, 0, 1);
      const vis = t > t0 && t < S("barsha").start - 1;
      m.visible = vis; if (!vis) return;
      m.position.copy(m.userData.p).addScaledVector(m.userData.d, f); m.position.y = lerp(m.userData.p.y, 0.3, f * f);
      m.rotation.z = f * 2;
    });
    blossoms.forEach((b, i) => show(b, ramp(t, L[45].s + i * 0.03, 0.35) * (1 - ramp(t, L[50].s + i * 0.02, 0.4))));
    newLeaves.forEach((b, i) => show(b, ramp(t, L[43].s + i * 0.04, 0.5) * (1 - ramp(t, S("outro").start - 1, 1.5))));
    const cIn = ramp(t, L[46].s - 0.3, 1.3) * (1 - ramp(t, S("outro").end + 2, 1));
    cuckoo.visible = cIn > 0.001;
    cuckoo.position.copy(tree.position).add(V(lerp(9, 2.9, cIn), lerp(9, 3.7, cIn), lerp(6, 1.6, cIn)));
    cuckoo.rotation.z = Math.sin(t * 6) * 0.08 * cIn;

    // flower tree
    const kd = ramp(t, L[15].s - 0.2, 1.2) * (1 - on(t, 2));
    kadam.forEach((b, i) => show(b, ramp(t, L[15].s - 0.2 + i * 0.02, 0.4) * (1 - on(t, 2))));
    const shim = ramp(t, L[44].s - 0.2, 1.0) * (1 - back(t));
    shimul.forEach((b, i) => show(b, ramp(t, L[44].s - 0.2 + i * 0.025, 0.35) * (1 - back(t))));
    fCanopy.scale.setScalar(Math.max(0.001, 1 - 0.75 * shim)); fCanopy.visible = shim < 0.99;
    const sh = ramp(t, L[23].s - 0.3, 1.0) * (1 - on(t, 3));
    shiuli.forEach((s, i) => { const k = ramp(t, L[23].s - 0.3 + i * 0.012, 0.3) * (1 - on(t, 3)); s.visible = k > 0.01; s.scale.setScalar(Math.max(k, 0.001)); });

    // pond: low in summer, brim-full in the rains
    const lvl = 0.55 * w[0] + 1.0 * w[1] * ramp(t, L[14].s - 0.5, 3) + 0.62 * w[1] * (1 - ramp(t, L[14].s - 0.5, 3)) + 0.95 * w[2] + 0.85 * w[3] + 0.7 * w[4] + 0.65 * w[5];
    water.scale.set(lvl, lvl * 0.7, 1); water.position.y = 0.03 + lvl * 0.03;
    water.material.color.set("#7FA6B4").lerp(col("#9FB2B8"), w[4]).lerp(col("#6E8E9A"), wetness * 0.5);
    const bk = ramp(t, L[17].s - 0.5, 4);
    boat.position.set(lerp(3.6, lerp(4.2, 6.8, bk), w[1]), 0.12 + lvl * 0.03 + Math.sin(t * 1.7) * 0.03 * w[1], lerp(5.2, 6.4, w[1] + w[2] * 0.5));
    boat.rotation.y = 0.3 + Math.sin(t * 0.6) * 0.05; boat.rotation.z = Math.sin(t * 1.3) * 0.03;

    // the fair (Boishakh), autumn festival, spring festival
    const fairK = win(t, L[6].s - 0.4, S("barsha").start - 1.2, 0.7);
    const sharodK = win(t, L[25].s - 0.4, S("hemanta").start - 1, 0.7);
    const basK = win(t, L[47].s - 0.4, S("outro").start - 0.5, 0.7);
    const flagK = Math.max(fairK, sharodK, basK);
    const set = fairK > 0.01 ? FLAG_SETS.boishakh : sharodK > 0.01 ? FLAG_SETS.sharod : FLAG_SETS.basanta;
    flags.forEach((f, i) => { f.material.color.set(set[i % set.length]); show(f, flagK); f.scale.z *= 0.25; f.rotation.z = Math.sin(t * 4 + i) * 0.15 * (1 + storm * 3); });
    show(stall, win(t, L[6].s, S("barsha").start - 1.2, 0.6));
    show(basket, win(t, L[11].s + 0.3, S("barsha").start - 1.2, 0.5));
    crackMat.opacity = win(t, L[8].s - 0.2, S("barsha").start - 1, 0.8) * 0.8; cracks.forEach((c) => (c.visible = crackMat.opacity > 0.01));

    // clouds: white in autumn and spring, storm in Kalboishakhi and the rains
    const whiteK = Math.max(w[2], w[5] * 0.6, w[0] * 0.3 * (1 - storm));
    clouds.forEach((g, i) => { const b = g.userData.base; g.position.set(b.x + ((t * 0.35 + i * 7) % 30) - 15 + 6, b.y, b.z); g.visible = whiteK > 0.05; g.scale.setScalar(Math.max(0.001, whiteK)); });
    const stormK = Math.max(wetness, storm);
    stormGroup.position.set(Math.sin(t * 0.2) * 2, lerp(26, 11.5, stormK), 0); stormGroup.visible = stormK > 0.01;

    // rain
    const rainK = clamp(wetness * (1 - ramp(t, L[19].s + 1.0, 2.5) * 0.5) + storm * 0.6 * ramp(t, L[10].s - 0.4, 0.6), 0, 1);
    rainMat.opacity = 0.7 * rainK; rain.visible = rainK > 0.01;
    if (rain.visible) {
      for (let i = 0; i < DROPS; i++) {
        const [x, y0, z] = dropPos[i]; const y = (((y0 - t * 17) % 15) + 15) % 15;
        dummy.position.set(x + y * 0.06, y, z); dummy.rotation.set(0, 0, 0.06 + storm * 0.4); dummy.scale.set(1, 1, 1);
        dummy.updateMatrix(); rain.setMatrixAt(i, dummy.matrix);
      }
      rain.instanceMatrix.needsUpdate = true;
    }
    ripples.forEach((r) => { const ph = ((t * 1.4 + r.userData.ph) % 1); const k = rainK * w[1]; r.scale.setScalar(0.4 + ph * 2.2); r.material.opacity = (1 - ph) * 0.9 * k; r.visible = k > 0.01; });
    flyLeaves.forEach((l, i) => { const u = l.userData; const ph = ((t * 0.5 + u.ph) % 1); l.visible = storm > 0.05; l.position.set(-16 + ph * 32, u.y + Math.sin(t * u.sp + i) * 0.5, u.z); l.rotation.set(t * u.sp, t * 3 + i, 0); });

    // kash
    const kashOn = (i) => ramp(t, L[22].s - 0.3 + (i % 25) * 0.025, 0.5) * (1 - on(t, 3));
    for (let i = 0; i < KASH; i++) {
      const [x, z] = kashPos[i];
      dummy.position.set(x, 0, z); dummy.rotation.set(0, 0, Math.sin(t * 1.8 + x) * 0.09); dummy.scale.set(1, Math.max(0.001, kashOn(i)), 1);
      dummy.updateMatrix(); plumes.setMatrixAt(i, dummy.matrix); stems.setMatrixAt(i, dummy.matrix);
    }
    plumes.instanceMatrix.needsUpdate = true; stems.instanceMatrix.needsUpdate = true;
    plumes.visible = stems.visible = w[2] > 0.01 && t > L[22].s - 0.5;
    const dewK = win(t, L[28].s - 0.3, L[30].s, 0.5);
    dew.forEach((d, i) => { d.visible = dewK > 0.01; d.scale.setScalar(Math.max(0.001, dewK * (0.6 + 0.4 * Math.abs(Math.sin(t * 3 + i))))); });

    // winter fog banks, the stove, the mat, the fire
    fogMat.opacity = 0.38 * w[4] * (1 - 0.5 * ramp(t, L[36].s, 3));
    fogBanks.forEach((f, i) => { f.visible = w[4] > 0.01; f.position.set(f.userData.base.x + (t - S("sheet").start) * (0.4 + i * 0.12), f.userData.base.y, f.userData.base.z); });
    const cook = Math.max(win(t, L[19].s - 0.4, S("barsha").end + 1.5, 0.6), win(t, L[38].s - 0.4, L[39].s + 0.6, 0.6));
    panFill.material.color.set(t < S("sharat").start ? "#D9B24A" : "#8A4A1E");
    steam.forEach((p, i) => { const ph = ((t * 0.5 + i / 5) % 1); p.position.set(-3.6 + Math.sin(ph * 4 + i) * 0.3, 1.0 + ph * 3, 4.2); p.scale.setScalar(0.25 + ph * 0.8); p.material.opacity = (1 - ph) * 0.55 * cook; p.visible = cook > 0.01; });
    const matK = Math.max(win(t, L[24].s - 0.4, L[25].s + 0.3, 0.5), win(t, L[32].s - 0.4, S("hemanta").end + 1.5, 0.5), win(t, L[40].s - 0.4, L[41].s, 0.5));
    show(mat, matK);
    const fireK = win(t, L[41].s - 0.5, S("sheet").end + 2, 0.6);
    show(fire, fireK);
    flames.forEach((f, i) => { f.scale.set(1, 0.8 + 0.35 * Math.abs(Math.sin(t * 9 + i * 1.3)), 1); f.rotation.y = t * 2 + i; });
    fireLight.intensity = fireK * (6 + Math.sin(t * 13) * 1.5);
    sitters.forEach((p) => { p.visible = fireK > 0.3; pose(p, 0, 0.0, 1.0); });

    // people
    const gw = clamp((t - (L[16].s - 0.9)) / (L[17].s - L[16].s + 2.4), 0, 1);
    girl.visible = gw > 0 && gw < 1;
    girl.position.set(lerp(-5.5, 2.5, gw), 0, lerp(8.6, 7.4, gw)); girl.rotation.y = -0.15; pose(girl, t * 9, 0, 0);
    girl.userData.armL.rotation.z = Math.PI;      // holding the umbrella up

    // farmer: plants seedlings (monsoon), cuts paddy, carries a sheaf home (late autumn)
    const plant = win(t, L[18].s - 0.3, L[19].s + 0.3, 0.3);
    const cut = win(t, L[30].s - 0.3, L[31].s - 0.1, 0.2);
    const carry = clamp((t - (L[31].s - 0.1)) / (L[32].s - L[31].s + 0.6), 0, 1);
    const carrying = t > L[31].s - 0.1 && t < L[32].s + 0.5;
    farmer.visible = plant > 0.01 || cut > 0.01 || carrying;
    seedlingBundle.visible = plant > 0.01; sickle.visible = cut > 0.01; headSheaf.visible = carrying;
    if (plant > 0.01) { farmer.position.set(lerp(-6, -2, ramp(t, L[18].s, 5)), 0.2, -7.0); farmer.rotation.y = 0; pose(farmer, 0, 0.9 + Math.sin(t * 4) * 0.15, 0.4); }
    else if (cut > 0.01) { farmer.position.set(cutX, 0.2, -6.2); farmer.rotation.y = 0; pose(farmer, 0, 0.8, Math.sin(t * 7) * 0.6); }
    else if (carrying) { farmer.position.set(lerp(-2, -3.4, carry), 0, lerp(-4.6, 3.2, carry)); farmer.rotation.y = -Math.PI / 2; pose(farmer, t * 8, 0, 0); farmer.userData.armL.rotation.z = Math.PI * 0.95; }
    // gachhi at the palm, the sap pot
    const gk = win(t, L[36].s - 0.4, L[38].s - 0.2, 0.5);
    gachhi.visible = gk > 0.01;
    gachhi.position.set(palm.position.x + 0.9, 0, palm.position.z + 0.9); gachhi.rotation.y = 2.4; pose(gachhi, 0, 0, Math.PI * 0.75);
    const potOn = ramp(t, L[36].s + 0.8, 0.5) * (1 - on(t, 5));
    const lower = ramp(t, L[37].s, 2.0);
    pot.visible = potOn > 0.01; pot.scale.setScalar(Math.max(potOn, 0.001));
    pot.position.copy(potTop).lerp(palm.position.clone().add(V(1.0, 1.4, 1.2)), lower);
    potRope.visible = pot.visible && lower > 0.02 && lower < 0.98; potRope.position.copy(pot.position).add(V(0, 1.6, 0)); potRope.scale.y = 3;
    // spring festival
    const wk = win(t, L[47].s - 0.4, S("basanta").end + 1.0, 0.5);
    woman.visible = wk > 0.01;
    const ww = clamp((t - L[47].s + 0.4) / 5, 0, 1);
    woman.position.set(lerp(-6, -2.4, ww), 0, lerp(8.5, 5.6, ww)); woman.rotation.y = -0.8; pose(woman, ww < 1 ? t * 8 : 0, 0, 0.2);
    // birds in summer and spring
    birds.forEach((g, i) => {
      const t0 = i < 2 ? S("grishma").start + 2 + i * 0.5 : L[42].s + 0.6;
      const k = clamp((t - t0) / 6, 0, 1);
      g.visible = k > 0 && k < 1;
      g.position.set(lerp(-30, 26, k), 11.5 + i * 1.2 + Math.sin(k * 6) * 0.4, -8 - i * 2);
      const fl = Math.sin(t * 16 + i) * 0.6; g.userData.wl.rotation.z = fl; g.userData.wr.rotation.z = -fl; g.rotation.y = 0.3;
    });

    renderer.render(scene, camera);
  }

  window.__hf = window.__hf || {};
  window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady["village3dlong"] = Promise.resolve();
  window.__v3render = render;
  window.addEventListener("hf-seek", (e) => render(e.detail.time));
  render(0);
})();
