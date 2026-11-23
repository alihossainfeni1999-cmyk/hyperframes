// 3D diorama for "বাংলার ছয় ঋতু". Inlined into compositions/village3d.html by tools/build.py,
// which defines DATA = { PAL, SEASON_T, END_AT, DURATION } before this file.
// Every frame is a pure function of t (render(t)); nothing reads the clock.
(function () {
  const { PAL, SEASON_T, END_AT, DURATION } = DATA;
  const W = 1920, H = 1080;

  // ---------- helpers
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (e) => e * e * (3 - 2 * e);
  const ramp = (t, a, d) => smooth(clamp((t - a) / d, 0, 1));
  const lerp = (a, b, k) => a + (b - a) * k;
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

  // season index: 0 grishma, 1 barsha, 2 sharat, 3 hemanta, 4 sheet, 5 basanta
  // SEASON_T[i] = start of season i's line; changes begin 0.45 s earlier and take 0.9 s
  const on = (t, i) => (i === 0 ? 1 : ramp(t, SEASON_T[i] - 0.45, 0.9));
  const weight = (t, i) => on(t, i) - (i < 5 ? on(t, i + 1) : ramp(t, END_AT + 0.1, 0.4));

  const P = PAL.map((row) => row.map(col)); // [season][sky, hills, field, ground, canopy]
  const END_SEQ = [1, 2, 3, 4, 5, 0];
  function palette(t) {
    const out = P[0].map((c) => c.clone());
    for (let i = 1; i < 6; i++) { const k = on(t, i); out.forEach((c, j) => c.lerp(P[i][j], k)); }
    END_SEQ.forEach((s, j) => { const k = ramp(t, END_AT + 0.1 + j * 0.3, 0.22); out.forEach((c, n) => c.lerp(P[s][n], k)); });
    return out;
  }

  // ---------- renderer, scene, camera
  const canvas = document.getElementById("v3-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = col(PAL[0][0]);
  scene.fog = new THREE.Fog(col(PAL[0][0]), 60, 140);
  const camera = new THREE.PerspectiveCamera(34, W / H, 0.5, 300);

  const hemi = new THREE.HemisphereLight(0xfff4e0, 0x6b4a2e, 1.1);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight(0xfff0d0, 2.4);
  sunLight.position.set(14, 22, 10);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  Object.assign(sunLight.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 70 });
  sunLight.shadow.bias = -0.0008;
  sunLight.shadow.radius = 4;
  scene.add(sunLight);

  const shadow = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const add = (m, parent) => { (parent || scene).add(m); return m; };

  // ---------- island
  const groundTop = std(PAL[0][3]);
  const islandSide = std("#7A5232");
  const island = add(new THREE.Mesh(new THREE.CylinderGeometry(13, 11.6, 2.4, 40), [islandSide, groundTop, islandSide]));
  island.position.y = -1.2; island.receiveShadow = true;
  const rim = add(new THREE.Mesh(new THREE.CylinderGeometry(11.4, 9.5, 1.6, 40), std("#5E3E22")));
  rim.position.y = -3.1;

  // hills at the back edge
  const hillMat = std(PAL[0][1]);
  [[-7, -9.5, 3.4], [-1, -10.4, 4.2], [6, -9.8, 3.6]].forEach(([x, z, r]) => {
    const h = add(shadow(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), hillMat)));
    h.position.set(x, -0.6, z); h.scale.set(1.3, 0.75, 0.55);
  });

  // paddy field: a raised slab of soil with instanced stalks
  const fieldMat = std(PAL[0][2]);
  const field = add(shadow(new THREE.Mesh(new THREE.BoxGeometry(17, 0.3, 4.2), std("#8A6A3A"))));
  field.position.set(-0.5, 0.15, -6.6);
  const STALKS = 760;
  const stalkGeo = new THREE.BoxGeometry(0.07, 1, 0.07); stalkGeo.translate(0, 0.5, 0);
  const stalks = add(new THREE.InstancedMesh(stalkGeo, fieldMat, STALKS));
  stalks.castShadow = true;
  const stalkPos = [];
  for (let i = 0; i < STALKS; i++) stalkPos.push([R(-8.7, 7.7), R(-8.5, -4.7), R(0.85, 1.15), R(0, 6.28)]);
  const dummy = new THREE.Object3D();

  // ---------- hut
  const hut = add(new THREE.Group());
  hut.position.set(-6.2, 0, 1.2); hut.rotation.y = 0.35;
  add(shadow(new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.3, 3.9), std("#9C6440"))), hut).position.y = 0.15;
  add(shadow(new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 3.3), std("#B9774A"))), hut).position.y = 1.55;
  const roof = add(shadow(new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.4, 4), std("#C9A15A"))), hut);
  roof.position.y = 4.0; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.86);
  const door = add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.05), std("#5A3A22")), hut); door.position.set(0, 1.1, 1.68);
  [-1.4, 1.4].forEach((x) => { const w = add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.05), std("#5A3A22")), hut); w.position.set(x, 1.8, 1.68); });

  // paddy sheaves by the hut (late autumn)
  const sheafMat = std("#E1B23A");
  const sheaves = [[-2.6, 3.3], [-1.8, 3.9], [-3.3, 4.1], [-2.4, 4.7]].map(([x, z]) => {
    const s = add(shadow(new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 6), sheafMat))); s.position.set(x, 0.75, z); return s;
  });

  // ---------- mango tree (the hero)
  const tree = add(new THREE.Group()); tree.position.set(2.6, 0, -1.2);
  const barkMat = std("#6B4426");
  const trunk = add(shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.58, 3.6, 7), barkMat)), tree); trunk.position.y = 1.8;
  [[-0.9, 3.3, 0.2, 0.7], [0.9, 3.4, -0.2, -0.7]].forEach(([x, y, z, rz]) => {
    const b = add(shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 1.9, 6), barkMat)), tree); b.position.set(x, y, z); b.rotation.z = rz;
  });
  const canopyMat = std(PAL[0][4]);
  const blobs = [[0, 4.9, 0, 2.3], [-1.6, 4.3, 0.4, 1.7], [1.7, 4.4, 0.2, 1.8], [-0.6, 6.2, -0.4, 1.6], [0.9, 6.0, 0.4, 1.6], [0.1, 4.4, 1.6, 1.4], [0.2, 4.6, -1.7, 1.5]];
  blobs.forEach(([x, y, z, r]) => { const m = add(shadow(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), canopyMat)), tree); m.position.set(x, y, z); });
  // points on the canopy surface facing the viewer
  function canopyPoint(lowOnly) {
    for (;;) {
      const [x, y, z, r] = blobs[Math.floor(rnd() * blobs.length)];
      const th = R(0, Math.PI * 2), ph = R(lowOnly ? 1.6 : 0.3, lowOnly ? 2.5 : 2.4);
      const p = new THREE.Vector3(x + r * Math.sin(ph) * Math.cos(th), y + r * Math.cos(ph), z + r * Math.sin(ph) * Math.sin(th));
      if (p.z > (lowOnly ? 0.5 : -0.4)) return p;
    }
  }
  const mangoMat = std("#9DB43E", { roughness: 0.55 });
  const mangoes = [];
  for (let i = 0; i < 22; i++) {
    const m = add(shadow(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), mangoMat)), tree);
    m.position.copy(canopyPoint(true)).add(new THREE.Vector3(0, -0.15, 0)); m.scale.set(1, 1.35, 1); mangoes.push(m);
  }
  const fallMango = add(shadow(new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), std("#F08A1C", { roughness: 0.55 }))));
  fallMango.scale.set(1, 1.35, 1);
  const blossomMat = std("#F2DE8A");
  const blossoms = [];
  for (let i = 0; i < 46; i++) {
    const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), blossomMat), tree);
    b.position.copy(canopyPoint(false)); blossoms.push(b);
  }
  const cuckoo = add(new THREE.Group(), tree);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), std("#1E1A1A")), cuckoo).scale.set(1.4, 0.9, 0.9);
  const ch = add(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), std("#1E1A1A")), cuckoo); ch.position.set(0.36, 0.2, 0);
  const tail = add(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 5), std("#1E1A1A")), cuckoo); tail.position.set(-0.5, -0.05, 0); tail.rotation.z = Math.PI / 2 + 0.3;
  const eye = add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), std("#D6362A")), cuckoo); eye.position.set(0.46, 0.26, 0.12);

  // ---------- date palm with the sap pot
  const palm = add(new THREE.Group()); palm.position.set(8.4, 0, -2.6);
  const palmBark = std("#7A5230");
  let top = new THREE.Vector3(0, 0, 0);
  for (let i = 0; i < 7; i++) {
    const seg = add(shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 1.05, 7), palmBark)), palm);
    top = new THREE.Vector3(i * i * 0.012, 0.5 + i * 1.0, 0); seg.position.copy(top); seg.rotation.z = -0.02 * i;
  }
  top.y += 0.6;
  const frondMat = std("#3E6B2E");
  for (let i = 0; i < 9; i++) {
    const f = add(new THREE.Group(), palm); f.position.copy(top); f.rotation.y = (i / 9) * Math.PI * 2;
    const leaf = add(shadow(new THREE.Mesh(new THREE.ConeGeometry(0.42, 3.2, 4), frondMat)), f);
    leaf.scale.set(1, 1, 0.25); leaf.rotation.z = -Math.PI / 2 + 0.55; leaf.position.set(1.4, 0.35, 0);
  }
  const pot = add(new THREE.Group(), palm); pot.position.set(top.x + 0.42, top.y - 0.9, 0.3);
  add(shadow(new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), std("#9A4A2A"))), pot);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.24, 10), std("#7E3A20")), pot).position.y = 0.42;

  // ---------- sky things
  const sun = add(new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: col("#F26A2E"), fog: false, transparent: true })));
  const cloudMat = std("#FFFFFF", { roughness: 1, transparent: true });
  const clouds = [[-7, 9.2, -10], [3, 10.2, -14], [11, 8.8, -9]].map(([x, y, z], i) => {
    const g = add(new THREE.Group()); g.userData.base = new THREE.Vector3(x, y, z);
    for (let k = 0; k < 5; k++) { const c = add(new THREE.Mesh(new THREE.IcosahedronGeometry(R(1.2, 2.0), 1), cloudMat), g); c.position.set(k * 1.5 - 3, R(-0.3, 0.6), R(-0.5, 0.5)); c.scale.y = 0.7; }
    return g;
  });
  const stormMat = std("#4E5A61", { roughness: 1 });
  const storm = add(new THREE.Group());
  for (let k = 0; k < 16; k++) { const c = add(shadow(new THREE.Mesh(new THREE.IcosahedronGeometry(R(2.2, 3.4), 1), stormMat)), storm); c.position.set(R(-16, 16), R(-0.6, 0.8), R(-12, 6)); c.scale.y = 0.55; }

  // rain: instanced streaks, position is a pure function of t
  const DROPS = 1400;
  const rainMat = new THREE.MeshBasicMaterial({ color: col("#E4ECEF"), transparent: true, opacity: 0.7 });
  const rain = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.7, 0.03), rainMat, DROPS));
  const dropPos = []; for (let i = 0; i < DROPS; i++) dropPos.push([R(-15, 15), R(0, 15), R(-12, 14)]);

  const puddleMat = std("#A9BCC4", { roughness: 0.2, metalness: 0.1 });
  const puddles = [[-1.2, 4.6, 2.2], [5.4, 6.4, 1.6], [-8, 6.2, 1.3]].map(([x, z, r]) => {
    const p = add(new THREE.Mesh(new THREE.CircleGeometry(r, 24), puddleMat)); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.02, z); p.scale.set(1, 0.55, 1); p.receiveShadow = true; return p;
  });
  const rippleMat = new THREE.MeshBasicMaterial({ color: col("#EEF4F6"), transparent: true });
  const ripples = []; puddles.forEach((p, i) => { for (let k = 0; k < 3; k++) { const r = add(new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 24), rippleMat.clone())); r.rotation.x = -Math.PI / 2; r.position.set(p.position.x + R(-0.8, 0.8), 0.04, p.position.z + R(-0.4, 0.4)); r.userData.ph = rnd(); ripples.push(r); } });

  // kash flowers (autumn), instanced plumes along the field edge
  const KASH = 110;
  const plumeGeo = new THREE.ConeGeometry(0.16, 0.9, 6); plumeGeo.translate(0, 1.6, 0);
  const stemGeo = new THREE.CylinderGeometry(0.025, 0.03, 1.2, 4); stemGeo.translate(0, 0.6, 0);
  const plumes = add(new THREE.InstancedMesh(plumeGeo, std("#FFFFFF", { roughness: 1 }), KASH));
  const stems = add(new THREE.InstancedMesh(stemGeo, std("#7E8F4A"), KASH));
  const kashPos = []; for (let i = 0; i < KASH; i++) { const side = i % 3; kashPos.push(side === 0 ? [R(-9, 8), R(-4.6, -4.1)] : side === 1 ? [R(-11.5, -9), R(-3, 4)] : [R(9.6, 11.6), R(-1, 5)]); }

  // fog banks (winter) on top of scene fog
  const fogMat = new THREE.MeshBasicMaterial({ color: col("#FFFFFF"), transparent: true, opacity: 0, depthWrite: false });
  const fogBanks = [[-5, 1.0, 4], [4, 1.4, 1], [0, 0.8, 7], [-2, 2.2, -4]].map(([x, y, z]) => { const f = add(new THREE.Mesh(new THREE.SphereGeometry(5, 16, 10), fogMat)); f.position.set(x, y, z); f.scale.set(2.2, 0.35, 0.9); f.userData.base = f.position.clone(); return f; });

  // hut smoke (winter)
  const smokeMat = new THREE.MeshStandardMaterial({ color: col("#F4F1EA"), transparent: true, roughness: 1, flatShading: true, depthWrite: false });
  const puffs = [0, 1, 2, 3].map(() => add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), smokeMat.clone())));

  // girl with a red umbrella (monsoon)
  const girl = add(new THREE.Group());
  const skin = std("#8D5A3B");
  [-0.12, 0.12].forEach((x) => { const l = add(shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 6), std("#5A3A22"))), girl); l.position.set(0, 0.3, x); });
  const sari = add(shadow(new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 8), std("#1F8A7A"))), girl); sari.position.y = 1.05;
  const band = add(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.06, 6, 12), std("#E9B23A")), girl); band.position.y = 1.0; band.rotation.x = Math.PI / 2;
  const head = add(shadow(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skin)), girl); head.position.y = 1.78;
  const hair = add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), std("#1E1A1A")), girl); hair.position.set(-0.18, 1.86, 0);
  const handle = add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 5), std("#2A1D12")), girl); handle.position.set(0.25, 2.0, 0);
  const umbrella = add(shadow(new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.5, 10), std("#C8322B", { roughness: 0.6 }))), girl); umbrella.position.set(0.25, 2.75, 0);
  girl.scale.setScalar(1.35);

  // birds (summer) and butterflies (spring)
  const birdMat = std("#2A1D12");
  const birds = [0, 1].map(() => { const g = add(new THREE.Group()); const wl = add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.3), birdMat), g); const wr = wl.clone(); g.add(wr); wl.position.x = -0.42; wr.position.x = 0.42; g.userData = { wl, wr }; return g; });
  const flies = ["#F08A1C", "#E9D24A"].map((c) => { const g = add(new THREE.Group()); const m = new THREE.MeshStandardMaterial({ color: col(c), side: THREE.DoubleSide, roughness: 0.7 }); const wl = add(new THREE.Mesh(new THREE.CircleGeometry(0.32, 8), m), g); const wr = wl.clone(); g.add(wr); wl.position.x = -0.3; wr.position.x = 0.3; g.userData = { wl, wr }; return g; });

  // ---------- the frame at time t
  const camTarget = new THREE.Vector3();
  function render(t) {
    t = clamp(t, 0, DURATION);
    const pal = palette(t);
    const w = [0, 1, 2, 3, 4, 5].map((i) => weight(t, i));
    const endBack = ramp(t, END_AT + 1.8, 0.5); // summer returns at the end

    // camera: one slow arc around the island, closing in, easing back for the end title
    const a = lerp(-0.42, 0.28, smooth(clamp(t / DURATION, 0, 1)));
    const pull = ramp(t, END_AT + 0.2, 2.5);
    const rad = lerp(lerp(25, 20.5, smooth(clamp(t / (END_AT), 0, 1))), 25, pull);
    const ht = lerp(lerp(8.6, 7.2, smooth(clamp(t / END_AT, 0, 1))), 8.8, pull);
    camera.position.set(Math.sin(a) * rad + 0.5, ht, Math.cos(a) * rad);
    camTarget.set(-1.6, 3.4, -1.2);
    camera.lookAt(camTarget);

    // light and sky
    const flash = Math.max(0, 1 - Math.abs(t - (SEASON_T[1] + 0.33)) / 0.06) * 0.9 + Math.max(0, 1 - Math.abs(t - (SEASON_T[1] + 0.56)) / 0.05) * 0.5;
    scene.background.copy(pal[0]).lerp(col("#FFFFFF"), flash * 0.6);
    const fogNear = lerp(60, 12, w[4]), fogFar = lerp(140, 58, w[4]);
    scene.fog.color.copy(pal[0]); scene.fog.near = fogNear; scene.fog.far = fogFar;
    sunLight.intensity = (2.4 - 1.5 * w[1] - 1.1 * w[4] + 0.2 * w[0]) + flash * 2;
    sunLight.color.set("#FFF0D0").lerp(col("#FFD39A"), w[3]);
    hemi.intensity = 1.1 + flash * 1.5 - 0.2 * w[1];
    groundTop.color.copy(pal[3]); hillMat.color.copy(pal[1]); fieldMat.color.copy(pal[2]); canopyMat.color.copy(pal[4]);

    // sun
    const sunVis = clamp(w[0] + w[2] * 0.9 + w[3] + w[4] * 0.45 + w[5] + ramp(t, END_AT + 0.1, 0.4), 0, 1) * (1 - w[1]);
    const sunH = lerp(12, 10, w[3]);
    sun.position.set(11, sunH - (1 - sunVis) * 6, -24);
    sun.scale.setScalar(lerp(1, 1.25, ramp(t, SEASON_T[0] - 0.45, 0.9)) * (1 - w[1]));
    sun.material.opacity = sunVis;
    sun.material.color.set("#F26A2E").lerp(col("#F4EFE0"), w[4]);

    // paddy: grows, turns gold, sways in the harvest, cut in winter
    const hgt = 0.55 * w[0] + 0.75 * w[1] + 0.95 * w[2] + 1.15 * w[3] + 0.18 * w[4] + 0.45 * w[5] + 0.55 * ramp(t, END_AT + 0.1, 0.4) * 0;
    for (let i = 0; i < STALKS; i++) {
      const [x, z, s, ph] = stalkPos[i];
      dummy.position.set(x, 0.3, z);
      dummy.rotation.set(0, ph, Math.sin(t * 2.2 + x * 0.7) * (0.04 + 0.12 * w[3]));
      dummy.scale.set(1, Math.max(0.05, hgt * s), 1);
      dummy.updateMatrix(); stalks.setMatrixAt(i, dummy.matrix);
    }
    stalks.instanceMatrix.needsUpdate = true;

    // mangoes: ripen in summer, gone in the monsoon, back at the end
    const ripe = ramp(t, SEASON_T[0] - 0.15, 1.2);
    mangoMat.color.set("#9DB43E").lerp(col("#F08A1C"), Math.max(ripe, endBack));
    const mVis = Math.max(1 - on(t, 1), endBack);
    mangoes.forEach((m, i) => { const k = i < 0 ? 1 : Math.max(1 - on(t, 1), ramp(t, END_AT + 1.8 + i * 0.04, 0.3)); m.scale.set(k, 1.35 * k, k); m.visible = k > 0.01; });
    // the falling mango (hook)
    const fall = clamp((t - 0.7) / 0.55, 0, 1);
    const bounce = t > 1.25 ? Math.sin(clamp((t - 1.25) / 0.25, 0, 1) * Math.PI) * 0.25 : 0;
    fallMango.position.set(2.6 + 0.9, lerp(3.6, 0.28, fall * fall) + bounce, -1.2 + 2.1);
    fallMango.rotation.z = fall * 1.2;
    const fm = 1 - on(t, 1); fallMango.scale.set(fm, 1.35 * fm, fm); fallMango.visible = fm > 0.01;

    // blossoms and the cuckoo (spring)
    blossoms.forEach((b, i) => { const k = ramp(t, SEASON_T[5] + 0.2 + i * 0.03, 0.35) * (1 - ramp(t, END_AT + 1.5, 0.4)); b.scale.setScalar(Math.max(k, 0.001)); b.visible = k > 0.01; });
    const cIn = ramp(t, SEASON_T[5] + 1.4, 1.2);
    cuckoo.visible = cIn > 0.001;
    cuckoo.position.set(lerp(9, 3.2, cIn), lerp(9, 3.6, cIn), lerp(4, 1.2, cIn));

    // sap pot (winter)
    const pk = ramp(t, SEASON_T[4] + 1.6, 0.5) * (1 - on(t, 5)); pot.scale.setScalar(Math.max(pk, 0.001)); pot.visible = pk > 0.01;
    // sheaves (late autumn)
    sheaves.forEach((s, i) => { const k = ramp(t, SEASON_T[3] + 1.8 + i * 0.18, 0.45) * (1 - on(t, 4)); s.scale.setScalar(Math.max(k, 0.001)); s.visible = k > 0.01; });

    // clouds: white in autumn (drifting), storm in the monsoon
    clouds.forEach((g, i) => {
      const k = w[2]; const b = g.userData.base;
      g.position.set(b.x + lerp(-30, 0, ramp(t, SEASON_T[2] - 0.2 + i * 0.15, 1.0)) + (t - SEASON_T[2]) * 0.35 + lerp(0, 30, on(t, 3)), b.y, b.z);
      g.visible = k > 0.01 || (t > SEASON_T[2] - 0.5 && t < SEASON_T[3] + 0.8);
    });
    const st = w[1];
    storm.position.set(0, lerp(24, 11, st), 0); storm.visible = st > 0.01;

    // rain
    rainMat.opacity = 0.7 * st; rain.visible = st > 0.01;
    if (rain.visible) {
      for (let i = 0; i < DROPS; i++) {
        const [x, y0, z] = dropPos[i];
        const y = (((y0 - t * 17) % 15) + 15) % 15;
        dummy.position.set(x + y * 0.06, y, z); dummy.rotation.set(0, 0, 0.06); dummy.scale.set(1, 1, 1);
        dummy.updateMatrix(); rain.setMatrixAt(i, dummy.matrix);
      }
      rain.instanceMatrix.needsUpdate = true;
    }
    puddles.forEach((p, i) => { const k = ramp(t, SEASON_T[1] + 0.3 + i * 0.25, 1.2) * (1 - on(t, 2)); p.scale.set(Math.max(k, 0.001), 0.55 * Math.max(k, 0.001), 1); p.visible = k > 0.01; });
    ripples.forEach((r) => { const ph = ((t * 1.4 + r.userData.ph) % 1); const k = st * ramp(t, SEASON_T[1] + 0.9, 0.4); r.scale.setScalar(0.4 + ph * 2.2); r.material.opacity = (1 - ph) * 0.9 * k; r.visible = k > 0.01; });

    // girl with the umbrella walks across the courtyard in the rain
    const gk = clamp((t - (SEASON_T[1] - 0.1)) / (SEASON_T[2] - SEASON_T[1] - 0.2), 0, 1);
    girl.visible = st > 0.05 && gk > 0 && gk < 1;
    girl.position.set(lerp(-11, -4.6, gk), Math.abs(Math.sin(t * 9)) * 0.08, lerp(5.0, 3.8, gk));
    girl.rotation.y = -0.2;

    // kash flowers
    for (let i = 0; i < KASH; i++) {
      const [x, z] = kashPos[i];
      const k = Math.max(0.001, ramp(t, SEASON_T[2] + 0.4 + (i % 20) * 0.03, 0.5) * (1 - on(t, 3)));
      dummy.position.set(x, 0, z); dummy.rotation.set(0, 0, Math.sin(t * 1.8 + x) * 0.08); dummy.scale.set(1, k, 1);
      dummy.updateMatrix(); plumes.setMatrixAt(i, dummy.matrix); stems.setMatrixAt(i, dummy.matrix);
    }
    plumes.instanceMatrix.needsUpdate = true; stems.instanceMatrix.needsUpdate = true;
    plumes.visible = stems.visible = w[2] > 0.01;

    // winter fog banks and hut smoke
    fogMat.opacity = 0.32 * w[4];
    fogBanks.forEach((f, i) => { f.visible = w[4] > 0.01; f.position.set(f.userData.base.x + (t - SEASON_T[4]) * (0.5 + i * 0.15), f.userData.base.y, f.userData.base.z); });
    puffs.forEach((p, i) => {
      const ph = (((t - SEASON_T[4]) * 0.45 + i / 4) % 1 + 1) % 1;
      p.position.set(-6.6 + ph * 0.8, 5.4 + ph * 4, 0.6); p.scale.setScalar(0.6 + ph * 2.2);
      p.material.opacity = (1 - ph) * 0.8 * w[4]; p.visible = w[4] > 0.01;
    });

    // summer birds
    birds.forEach((g, i) => {
      const k = clamp((t - (SEASON_T[0] - 0.2) - i * 0.4) / 4.4, 0, 1);
      g.visible = k > 0 && k < 1;
      g.position.set(lerp(-26, 24, k), 12.5 + i * 1.3 + Math.sin(k * 6) * 0.4, -6 - i * 2);
      const fl = Math.sin(t * 16 + i) * 0.6; g.userData.wl.rotation.z = fl; g.userData.wr.rotation.z = -fl;
      g.rotation.y = 0.3;
    });
    // spring butterflies
    flies.forEach((g, i) => {
      const k = clamp((t - SEASON_T[5] - 0.3 - i * 0.5) / 3.6, 0, 1);
      g.visible = k > 0 && k < 1 && t < END_AT + 0.4;
      g.position.set(lerp(11, -2, k) + Math.sin(k * 9 + i) * 0.8, 2.4 + Math.sin(k * 13 + i) * 0.7 + i * 0.6, lerp(6, 4, k));
      const fl = Math.sin(t * 22 + i) * 1.1; g.userData.wl.rotation.y = fl; g.userData.wr.rotation.y = -fl;
      g.rotation.x = -0.6;
    });

    renderer.render(scene, camera);
  }

  window.__hf = window.__hf || {};
  window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady["village3d"] = Promise.resolve();
  window.__v3render = render;
  window.addEventListener("hf-seek", (e) => render(e.detail.time));
  render(0);
})();
