// 3D Dhaka street for "রিকশার গল্প" (1080x1920). tools/build.py inlines this after
// `const DATA = {LINES, DURATION, W, H}`. render(t) is a pure function of time.
(function () {
  const { LINES, DURATION, W, H } = DATA;
  const L = LINES.map((l) => ({ s: l.start, e: l.end }));
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (e) => e * e * (3 - 2 * e);
  const ramp = (t, a, d) => smooth(clamp((t - a) / d, 0, 1));
  const lerp = (a, b, k) => a + (b - a) * k;
  const win = (t, a, b, f) => ramp(t, a, f || 0.5) * (1 - ramp(t, b, f || 0.5));
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const rnd = mulberry32(2023);
  const R = (a, b) => a + (b - a) * rnd();
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const col = (h) => new THREE.Color(h);
  const std = (c, x) => new THREE.MeshStandardMaterial(Object.assign({ color: col(c), flatShading: true, roughness: 0.8, metalness: 0 }, x || {}));
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  const canvas = document.getElementById("v3-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = col("#1E2A4A");
  scene.fog = new THREE.Fog(col("#1E2A4A"), 30, 90);
  const camera = new THREE.PerspectiveCamera(52, W / H, 0.2, 200);
  const hemi = new THREE.HemisphereLight(0xfff4e0, 0x5a4a3a, 1.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.2);
  sun.position.set(-10, 20, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 }); sun.shadow.bias = -0.0008;
  scene.add(sun); scene.add(sun.target);
  function add(m, p) { (p || scene).add(m); return m; }
  const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  const mesh = (g, m, p) => add(sh(new THREE.Mesh(g, m)), p);

  // ---------- painted textures (drawn once into canvases)
  function tex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const artTex = tex(512, 360, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#F7B24A"); sky.addColorStop(0.6, "#F27A6A"); sky.addColorStop(1, "#5AA6C8");
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = "#2E8FB0"; g.fillRect(0, h * 0.72, w, h * 0.28);                     // river
    g.fillStyle = "#FFFFFF";                                                          // Taj Mahal
    g.fillRect(170, 150, 172, 110); g.beginPath(); g.arc(256, 150, 52, Math.PI, 0); g.fill();
    g.fillRect(250, 80, 12, 22); g.beginPath(); g.arc(256, 104, 8, 0, 6.3); g.fill();
    [[190, 150, 18], [322, 150, 18]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.fill(); });
    [140, 372].forEach((x) => { g.fillRect(x, 110, 12, 150); g.beginPath(); g.arc(x + 6, 110, 9, Math.PI, 0); g.fill(); });
    g.fillStyle = "#3A2A6A"; g.beginPath(); g.moveTo(236, 260); g.lineTo(236, 205); g.arc(256, 205, 20, Math.PI, 0); g.lineTo(276, 260); g.fill();
    g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(170, h * 0.75, 172, 30);         // reflection
    g.strokeStyle = "#2A1D12"; g.lineWidth = 5; g.lineCap = "round";                  // birds
    [[90, 60], [130, 82], [400, 70], [440, 50]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 16, y); g.quadraticCurveTo(x - 8, y - 12, x, y); g.quadraticCurveTo(x + 8, y - 12, x + 16, y); g.stroke(); });
    const flower = (x, y, c) => { g.fillStyle = c; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + Math.cos(k) * 11, y + Math.sin(k) * 11, 9, 0, 6.3); g.fill(); } g.fillStyle = "#F7D23A"; g.beginPath(); g.arc(x, y, 7, 0, 6.3); g.fill(); };
    for (let x = 24; x < w; x += 48) { flower(x, 22, x % 96 ? "#E0315A" : "#2E9A5A"); flower(x, h - 22, x % 96 ? "#2E9A5A" : "#E0315A"); }
    g.strokeStyle = "#F7D23A"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  });
  const hoodTex = tex(256, 256, (g, w, h) => {
    const cs = ["#C8222E", "#1F5FA8", "#F2C81E", "#2E9A5A"];
    for (let i = 0; i < 8; i++) { g.fillStyle = cs[i % 4]; g.fillRect(0, i * 32, w, 32); }
    g.fillStyle = "#FFFFFF"; for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(16 + k * 32, 16 + i * 32, 5, 0, 6.3); g.fill(); }
  });
  const sideTex = tex(256, 128, (g, w, h) => {
    g.fillStyle = "#1F5FA8"; g.fillRect(0, 0, w, h);
    const flower = (x, y, c) => { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 12, y + Math.sin(k * 1.26) * 12, 10, 0, 6.3); g.fill(); } g.fillStyle = "#F7D23A"; g.beginPath(); g.arc(x, y, 7, 0, 6.3); g.fill(); };
    flower(50, 64, "#E0315A"); flower(128, 64, "#FFFFFF"); flower(206, 64, "#E0315A");
    g.strokeStyle = "#F7D23A"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  });
  const signTex = (txt, bg, fg) => tex(512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = "700 64px 'Hind Siliguri', 'Noto Sans Bengali', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 4); });

  // ---------- the street (a 60 m pattern, built twice so it can scroll without a seam)
  const street = add(new THREE.Group());
  const road = add(new THREE.Mesh(new THREE.PlaneGeometry(400, 9), std("#4A4A4E", { roughness: 0.6 }))); road.rotation.x = -Math.PI / 2; road.receiveShadow = true;
  const roadWet = road.material;
  const walkMat = std("#9A938A");
  const PERIOD = 60;
  const winMats = [];
  const buildingCols = ["#E8B4B8", "#B8D8C8", "#F2E2B8", "#C8C2E2", "#F2C8A0", "#D8E2E8", "#E8D0A8"];
  const signs = [["চা স্টল", "#C8222E", "#FFFFFF"], ["মুদি দোকান", "#1F5FA8", "#FFFFFF"], ["ফার্মেসি", "#2E9A5A", "#FFFFFF"], ["সেলুন", "#F2C81E", "#2A1D12"], ["হোটেল", "#E9732A", "#FFFFFF"]].map(([t, b, f]) => new THREE.MeshBasicMaterial({ map: signTex(t, b, f) }));
  const poleMat = std("#6E6A66"), wireMat = std("#1A1A1A");
  const lampMats = [];
  for (const copy of [-PERIOD, 0, PERIOD]) {
    const grp = add(new THREE.Group(), street); grp.position.x = copy;
    const rr = mulberry32(77);                                  // the same pattern in every copy
    const RR = (a, b) => a + (b - a) * rr();
    // far side buildings (z<0) and near side (z>0, lower, seen only from far shots)
    for (const side of [-1, 1]) {
      let x = 0;
      while (x < PERIOD) {
        const w = RR(3.2, 5.4), h = side < 0 ? RR(5, 13) : RR(3.5, 7), d = 5;
        const b = mesh(new THREE.BoxGeometry(w - 0.2, h, d), std(buildingCols[Math.floor(rr() * buildingCols.length)]), grp);
        b.position.set(x + w / 2, h / 2, side * (7.2 + d / 2));
        const rows = Math.floor(h / 2.2), cols = Math.max(1, Math.floor(w / 1.6));
        for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) {
          const m = new THREE.MeshStandardMaterial({ color: col("#3A4A5A"), emissive: col("#FFC870"), emissiveIntensity: 0, roughness: 0.4 });
          m.userData.on = rr(); winMats.push(m);
          const wdw = add(new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), m), grp);
          wdw.position.set(x + (c + 0.5) * (w / cols), r * 2.2 + 0.4, side * 7.18); wdw.rotation.y = side < 0 ? 0 : Math.PI;
        }
        if (side < 0 && rr() < 0.55) {                          // shop sign and awning at street level
          const s = add(new THREE.Mesh(new THREE.PlaneGeometry(Math.min(3.2, w - 0.4), 0.8), signs[Math.floor(rr() * signs.length)]), grp); s.position.set(x + w / 2, 2.9, -7.15);
          const aw = mesh(new THREE.BoxGeometry(w - 0.4, 0.08, 1.2), std(pick(["#C8222E", "#1F5FA8", "#2E9A5A", "#F2C81E"])), grp); aw.position.set(x + w / 2, 2.35, -6.6); aw.rotation.x = -0.25;
        }
        x += w;
      }
    }
    // sidewalks
    [-1, 1].forEach((s) => { const sw = mesh(new THREE.BoxGeometry(PERIOD, 0.2, 2.6), walkMat, grp); sw.position.set(PERIOD / 2, 0.1, s * 5.8); });
    // electric poles with tangled wires (far side)
    const poleX = [4, 14, 24, 34, 44, 54];
    poleX.forEach((px) => {
      mesh(new THREE.CylinderGeometry(0.12, 0.16, 8, 6), poleMat, grp).position.set(px, 4, -5.2);
      const cross = mesh(new THREE.BoxGeometry(0.12, 0.12, 1.4), poleMat, grp); cross.position.set(px, 7.4, -5.2);
      const lamp = new THREE.MeshStandardMaterial({ color: col("#DDDDDD"), emissive: col("#FFD48A"), emissiveIntensity: 0 }); lampMats.push(lamp);
      const bulb = add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), lamp), grp); bulb.position.set(px, 6.6, -4.4);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.9), poleMat), grp).position.set(px, 6.8, -4.75);
    });
    for (let i = 0; i < poleX.length; i++) {
      const a = poleX[i], b = (poleX[(i + 1) % poleX.length] + (i + 1 === poleX.length ? PERIOD : 0));
      for (let k = 0; k < 6; k++) {                              // sagging wires, a few per span
        const y0 = 7.0 + rr() * 0.8, sag = 0.4 + rr() * 1.1, z0 = -5.2 + (rr() - 0.5) * 1.2;
        const pts = []; for (let s = 0; s <= 12; s++) { const u = s / 12; pts.push(V(lerp(a, b, u), y0 - Math.sin(u * Math.PI) * sag, z0 + Math.sin(u * 6 + k) * 0.08)); }
        add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.025, 4), wireMat), grp);
      }
    }
    // tea stall with a kettle on the far sidewalk, a few parked rickshaws added later
    const stall = add(new THREE.Group(), grp); stall.position.set(28, 0, -6.0);
    mesh(new THREE.BoxGeometry(1.8, 1.0, 1.0), std("#8A5A30"), stall).position.y = 0.6;
    mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.4, 10), std("#B0B4B8", { metalness: 0.5, roughness: 0.3 }), stall).position.set(-0.4, 1.3, 0);
    mesh(new THREE.BoxGeometry(2.2, 0.08, 1.6), std("#2E9A5A"), stall).position.set(0, 2.3, 0.2);
    // Rahim's tin-roof home at x = 2 (near side, by the garage)
    const home = add(new THREE.Group(), grp); home.position.set(1.5, 0, -8.2);
    mesh(new THREE.BoxGeometry(5, 3.0, 3.2), std("#8FA2A6", { metalness: 0.3, roughness: 0.5 }), home).position.y = 1.5;
    const tin = mesh(new THREE.BoxGeometry(5.6, 0.1, 3.8), std("#A9B2B6", { metalness: 0.5, roughness: 0.4 }), home); tin.position.set(0, 3.2, 0.2); tin.rotation.x = 0.12;
    const homeWin = new THREE.MeshStandardMaterial({ color: col("#2A3A4A"), emissive: col("#FFB24A"), emissiveIntensity: 0 }); homeWin.userData.home = true; winMats.push(homeWin);
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), homeWin), home).position.set(-1.2, 1.8, 1.61);
    add(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), std("#5A3A22")), home).position.set(0.9, 1.0, 1.61);
  }

  // ---------- the rickshaw (faces -x; passenger seat and the painted back at +x)
  const rick = add(new THREE.Group());
  const metal = std("#C8CCD0", { metalness: 0.6, roughness: 0.35 });
  const blackM = std("#1A1A1A");
  function wheel(r) {
    const w = add(new THREE.Group());
    mesh(new THREE.TorusGeometry(r, 0.06, 6, 24), blackM, w);
    mesh(new THREE.TorusGeometry(r - 0.07, 0.025, 4, 24), metal, w);
    for (let k = 0; k < 12; k++) { const s = mesh(new THREE.CylinderGeometry(0.01, 0.01, r * 2 - 0.1, 3), metal, w); s.rotation.z = (k / 12) * Math.PI; }
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 8), metal, w).rotation.x = Math.PI / 2;
    return w;
  }
  const rw1 = wheel(0.62), rw2 = wheel(0.62), fw = wheel(0.5);
  [rw1, rw2].forEach((w, i) => { rick.add(w); w.position.set(0.6, 0.62, i ? 0.62 : -0.62); });
  rick.add(fw); fw.position.set(-1.9, 0.5, 0);
  mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 6), metal, rick).rotation.x = Math.PI / 2; rick.children[rick.children.length - 1].position.set(0.6, 0.62, 0);
  const bar = (a, b, r) => { const d = b.clone().sub(a); const m = mesh(new THREE.CylinderGeometry(r || 0.035, r || 0.035, d.length(), 6), std("#2A5A9A", { metalness: 0.3 }), rick); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
  bar(V(-1.9, 0.5, 0), V(-1.75, 1.35, 0)); bar(V(-1.75, 1.35, 0), V(-0.4, 1.0, 0)); bar(V(-1.6, 0.85, 0), V(0.3, 0.75, 0)); bar(V(-0.6, 0.75, 0), V(-0.55, 1.05, 0));
  const saddle = mesh(new THREE.BoxGeometry(0.35, 0.08, 0.22), std("#2A1D12"), rick); saddle.position.set(-0.55, 1.1, 0);
  const hbar = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 6), metal, rick); hbar.rotation.x = Math.PI / 2; hbar.position.set(-1.75, 1.4, 0);
  const bell = mesh(new THREE.SphereGeometry(0.07, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), std("#D8D8D8", { metalness: 0.8, roughness: 0.2 }), rick); bell.position.set(-1.75, 1.45, 0.25);
  const tassels = []; [-0.38, 0.38].forEach((z) => { for (let k = 0; k < 4; k++) { const t = mesh(new THREE.BoxGeometry(0.03, 0.3, 0.03), std(["#C8222E", "#F2C81E", "#2E9A5A", "#E0315A"][k]), rick); t.position.set(-1.75, 1.25, z + (k - 1.5) * 0.04); tassels.push(t); } });
  // body: footboard, seat, sides, back panel with the painting
  mesh(new THREE.BoxGeometry(0.7, 0.06, 1.0), std("#6B4426"), rick).position.set(0.05, 0.75, 0);
  const box = mesh(new THREE.BoxGeometry(0.9, 0.76, 1.1), std("#1F5FA8"), rick); box.position.set(0.75, 0.95, 0);
  mesh(new THREE.BoxGeometry(0.75, 0.14, 1.12), std("#C8222E"), rick).position.set(0.7, 1.32, 0);           // cushion
  const backrest = mesh(new THREE.BoxGeometry(0.12, 0.7, 1.12), std("#C8222E"), rick); backrest.position.set(1.12, 1.7, 0); backrest.rotation.z = -0.12;
  const art = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.78), new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.6 })), rick); art.position.set(1.21, 0.98, 0); art.scale.setScalar(0.92); art.rotation.y = Math.PI / 2;
  [-1, 1].forEach((s) => { const p = add(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.6, side: THREE.DoubleSide })), rick); p.position.set(0.75, 1.0, s * 0.56); });
  // folding hood: a half cylinder that lifts in the rain
  const hood = add(new THREE.Group(), rick); hood.position.set(1.12, 1.45, 0);
  const hoodM = new THREE.MeshStandardMaterial({ map: hoodTex, side: THREE.DoubleSide, roughness: 0.7 });
  const hoodMesh = add(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.16, 16, 1, true, 0, Math.PI), hoodM)), hood);
  hoodMesh.rotation.x = Math.PI / 2; hoodMesh.position.set(-0.35, 0.0, 0); hoodMesh.scale.set(1, 1, 1.25);
  // lantern under the seat
  const lanternM = new THREE.MeshStandardMaterial({ color: col("#FFE6A0"), emissive: col("#FFB24A"), emissiveIntensity: 0, transparent: true, opacity: 0.85 });
  const lantern = add(new THREE.Group(), rick); lantern.position.set(0.3, 0.45, 0.35);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 8), lanternM), lantern);
  mesh(new THREE.TorusGeometry(0.06, 0.012, 4, 10), metal, lantern).position.y = 0.14;
  const lanternLight = new THREE.PointLight(0xffb24a, 0, 6, 1.6); lantern.add(lanternLight);

  // ---------- people
  function person(o) {
    const g = add(new THREE.Group()); const skin = std(o.skin || "#8D5A3B"); const u = {};
    const hip = add(new THREE.Group(), g); hip.position.y = 0.75; u.hip = hip;
    u.legL = add(new THREE.Group(), hip); u.legL.position.z = 0.1; u.legR = add(new THREE.Group(), hip); u.legR.position.z = -0.1;
    [u.legL, u.legR].forEach((lg) => { u[lg === u.legL ? "shinL" : "shinR"] = add(new THREE.Group(), lg); const th = mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.4, 6), std(o.legs || o.lower), lg); th.position.y = -0.2; const sn = u[lg === u.legL ? "shinL" : "shinR"]; sn.position.y = -0.4; mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.38, 6), skin, sn).position.y = -0.19; });
    if (o.kind === "woman") mesh(new THREE.ConeGeometry(0.42, 0.9, 8), std(o.cloth), hip).position.y = -0.15;
    else if (o.lungi) mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.5, 8), std(o.lower), hip).position.y = -0.15;
    const torso = add(new THREE.Group(), hip); u.torso = torso;
    mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.62, 8), std(o.top || o.cloth), torso).position.y = 0.31;
    u.head = mesh(new THREE.SphereGeometry(0.18, 12, 10), skin, torso); u.head.position.y = 0.82;
    const hair = add(new THREE.Mesh(new THREE.SphereGeometry(o.kind === "woman" ? 0.13 : 0.19, 8, 8), std("#1E1A1A")), torso);
    if (o.kind === "woman") hair.position.set(0.15, 0.86, 0); else { hair.position.set(0.02, 0.9, 0); hair.scale.set(1, 0.55, 1); }
    u.armL = add(new THREE.Group(), torso); u.armL.position.set(0, 0.56, 0.26); u.armR = add(new THREE.Group(), torso); u.armR.position.set(0, 0.56, -0.26);
    [u.armL, u.armR].forEach((a) => mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 6), skin, a).position.y = -0.27);
    g.userData = u; g.scale.setScalar(o.scale || 1); return g;
  }
  const rahim = person({ top: "#F1EBDD", lower: "#2F5E8A", lungi: true });
  const gamchha = add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 6, 12), std("#C8222E")), rahim.userData.torso); gamchha.position.y = 0.95; gamchha.rotation.x = Math.PI / 2;
  const plasticSheet = add(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 8, 1, true), std("#2E7AB8", { transparent: true, opacity: 0.75, side: THREE.DoubleSide, roughness: 0.2 })), rahim.userData.torso); plasticSheet.position.y = 0.45;
  const kids = [0, 1].map((i) => { const k = person({ top: "#FFFFFF", lower: "#1F3F6A", legs: "#1F3F6A", scale: 0.72 }); mesh(new THREE.BoxGeometry(0.3, 0.38, 0.4), std(i ? "#E9732A" : "#C8222E"), k.userData.torso).position.set(0.24, 0.35, 0); return k; });
  const shopper = person({ kind: "woman", cloth: "#7A3E8A", top: "#E0315A" });
  const bag = mesh(new THREE.BoxGeometry(0.3, 0.32, 0.18), std("#2E9A5A"), shopper.userData.armL); bag.position.set(0, -0.6, 0);
  const office = person({ top: "#D8E8F8", lower: "#2A2A3A", legs: "#2A2A3A" });
  const brief = mesh(new THREE.BoxGeometry(0.38, 0.28, 0.1), std("#3A2A1A"), office.userData.armL); brief.position.set(0, -0.62, 0);
  const passengers = [kids[0], kids[1], shopper, office];
  // parked rickshaws for the heritage line
  const parked = [0, 1, 2].map((i) => { const c = rick.clone(true); c.traverse((o) => { if (o.isPointLight) o.intensity = 0; }); add(c); c.position.set(-4 - i * 3.6, 0, -3.6); c.rotation.y = 0.15; return c; });
  // rain
  const DROPS = 1400;
  const rainMat = new THREE.MeshBasicMaterial({ color: col("#DDE6EA"), transparent: true, opacity: 0.7 });
  const rain = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 0.6, 0.025), rainMat, DROPS));
  const drops = []; for (let i = 0; i < DROPS; i++) drops.push([R(-12, 12), R(0, 14), R(-8, 8)]);
  const dummy = new THREE.Object3D();
  const puddleMat = std("#8A9AA4", { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0 });
  const puddles = []; for (let i = 0; i < 8; i++) { const p = add(new THREE.Mesh(new THREE.CircleGeometry(R(0.6, 1.4), 18), puddleMat)); p.rotation.x = -Math.PI / 2; p.position.set(R(-12, 12), 0.015, R(-3.5, 3.5)); p.scale.y = 0.6; puddles.push(p); }

  // ---------- time of day: sky, light, lamps
  const SKY = [[0, "#1E2A4A"], [L[1].s, "#3A4A7A"], [L[2].s + 1, "#F2B27A"], [L[3].s + 1, "#A8D4EE"], [L[5].s - 1.2, "#A8D4EE"], [L[5].s - 0.2, "#6E7A82"], [L[6].s - 0.8, "#6E7A82"], [L[6].s + 1.5, "#B8D8E8"], [L[7].s - 1.5, "#F3C98B"], [L[7].s + 1.5, "#E8875A"], [L[8].s, "#2A2E52"], [L[8].s + 2, "#141C34"], [DURATION, "#141C34"]];
  function skyAt(t) {
    for (let i = 0; i + 1 < SKY.length; i++) { const [a, ca] = SKY[i], [b, cb] = SKY[i + 1]; if (t <= b) return col(ca).lerp(col(cb), smooth(clamp((t - a) / Math.max(0.001, b - a), 0, 1))); }
    return col(SKY[SKY.length - 1][1]);
  }

  // riding distance: speed by phase, integrated once at load (pure lookup afterwards)
  function speed(t) {
    const ride = ramp(t, L[3].s + 0.6, 1.2);
    const parkedK = win(t, L[6].s - 0.6, L[7].s - 0.8, 0.8);
    const rainSlow = win(t, L[5].s - 0.5, L[6].s - 0.5, 0.6);
    const garage = win(t, L[1].s, L[2].s - 0.3, 0.4) * 0.8;
    return garage + ride * (3.2 - 1.2 * rainSlow) * (1 - parkedK);
  }
  const DT = 1 / 120, DIST = [0];
  for (let i = 1; i <= Math.ceil(DURATION / DT) + 2; i++) DIST.push(DIST[i - 1] + speed(i * DT) * DT);
  const distAt = (t) => { const f = clamp(t, 0, DURATION) / DT; const i = Math.floor(f); return lerp(DIST[i], DIST[i + 1], f - i); };

  // ---------- camera shots (relative to the rickshaw at the origin)
  const SHOT = {
    home:   { p: V(-2.5, 2.2, 6.5), q: V(0.5, 2.0, -8), d: V(0.6, 0, -0.6) },
    garage: { p: V(-4.5, 1.8, 4.2), q: V(-0.2, 1.1, 0), d: V(0.4, 0, -0.5) },
    art:    { p: V(3.3, 1.05, 0.2), q: V(1.2, 0.98, 0), d: V(-0.9, 0, 0) },
    bell:   { p: V(-2.6, 1.75, 1.1), q: V(-1.75, 1.42, 0.2), d: V(-0.2, 0, 0.6) },
    ride:   { p: V(-1.0, 1.7, 4.6), q: V(-0.3, 1.4, 0), d: V(0.8, 0, 0) },
    rideF:  { p: V(-5.2, 1.6, 1.8), q: V(0, 1.4, 0), d: V(0, 0, -0.8) },
    wheel:  { p: V(1.6, 0.55, 2.4), q: V(0.3, 0.7, 0), d: V(-0.4, 0.1, 0) },
    parked: { p: V(4.0, 2.4, 6.0), q: V(-3, 1.2, -2), d: V(-2.5, 0, 0) },
    lamp:   { p: V(1.4, 0.75, 1.6), q: V(0.3, 0.5, 0.35), d: V(-0.2, 0, 0.2) },
    night:  { p: V(5.5, 3.0, 5.5), q: V(-1, 1.3, 0), d: V(0.6, 0.4, 0) },
    wideUp: { p: V(6, 9, 13), q: V(-2, 2.5, -2), d: V(0, 2, 2) },
  };
  const PLAN = [
    [0, "home"], [L[1].s - 0.4, "garage"], [L[2].s - 0.4, "art"], [L[3].s - 0.4, "bell"], [L[3].s + 1.4, "ride"],
    [L[4].s - 0.3, "rideF"], [L[5].s - 0.4, "wheel"], [L[6].s - 0.4, "parked"], [L[6].s + 3.0, "art"],
    [L[7].s - 0.4, "lamp"], [L[8].s - 0.4, "night"], [L[9].s - 0.4, "wideUp"],
  ];
  const tq = V(0, 0, 0);
  function shotAt(i, t, P, Q) { const [s, k] = PLAN[i]; const sh = SHOT[k]; const e = clamp((t - s) / 6, 0, 1); P.copy(sh.p).addScaledVector(sh.d, e); Q.copy(sh.q).addScaledVector(sh.d, e * 0.3); }
  function cameraAt(t) {
    let i = 0; while (i + 1 < PLAN.length && t >= PLAN[i + 1][0]) i++;
    shotAt(i, t, camera.position, tq);
    const g = i > 0 ? clamp((t - PLAN[i][0]) / 0.9, 0, 1) : 1;
    if (g < 1) { const p2 = V(0, 0, 0), q2 = V(0, 0, 0); shotAt(i - 1, t, p2, q2); const e = smooth(g); camera.position.lerpVectors(p2, camera.position.clone(), e); tq.lerpVectors(q2, tq.clone(), e); }
    camera.lookAt(tq);
  }

  function pedal(p, ang) {
    const u = p.userData;
    u.legL.rotation.z = -1.1 + Math.sin(ang) * 0.45; u.legR.rotation.z = -1.1 + Math.sin(ang + Math.PI) * 0.45;
    u.shinL.rotation.z = 1.0 + Math.cos(ang) * 0.4; u.shinR.rotation.z = 1.0 + Math.cos(ang + Math.PI) * 0.4;
    u.armL.rotation.z = 1.2; u.armR.rotation.z = 1.2; u.torso.rotation.z = 0.35;
  }
  function sit(p) { const u = p.userData; u.legL.rotation.z = -1.5; u.legR.rotation.z = -1.5; u.shinL.rotation.z = 1.5; u.shinR.rotation.z = 1.5; u.armL.rotation.z = 0.3; u.armR.rotation.z = 0.2; u.torso.rotation.z = -0.1; }
  function walk(p, ph) { const u = p.userData; const s = Math.sin(ph) * 0.5; u.legL.rotation.z = s; u.legR.rotation.z = -s; u.shinL.rotation.z = 0; u.shinR.rotation.z = 0; u.armL.rotation.z = -s * 0.8; u.armR.rotation.z = s * 0.8; u.torso.rotation.z = 0; }

  function render(t) {
    t = clamp(t, 0, DURATION);
    const sky = skyAt(t);
    const night = Math.max(1 - ramp(t, L[1].s, 4), ramp(t, L[7].s + 1, 3));
    const rainK = win(t, L[5].s - 0.3, L[6].s - 0.2, 0.6);
    const flash = Math.max(0, 1 - Math.abs(t - (L[5].s + 0.6)) / 0.06) * 0.8;
    scene.background.copy(sky).lerp(col("#FFFFFF"), flash * 0.5);
    scene.fog.color.copy(scene.background); scene.fog.near = lerp(30, 14, rainK); scene.fog.far = lerp(90, 50, rainK);
    sun.intensity = lerp(2.4, 0.15, night) * (1 - 0.7 * rainK) + flash * 2;
    sun.color.set("#FFF0D0").lerp(col("#FF9A5A"), win(t, L[2].s - 1, L[3].s + 2, 1) * 0.6 + win(t, L[7].s - 2, L[8].s, 1) * 0.7);
    hemi.intensity = lerp(1.05, 0.35, night) - 0.2 * rainK + flash;
    hemi.color.copy(sky).lerp(col("#FFFFFF"), 0.5);
    winMats.forEach((m) => { m.emissiveIntensity = m.userData.home ? (1 - ramp(t, L[1].s + 0.5, 1)) * 1.4 + ramp(t, L[8].s, 2) * 1.4 : (m.userData.on < 0.55 ? night * 1.2 : 0); });
    lampMats.forEach((m) => (m.emissiveIntensity = night * 2));
    roadWet.color.set("#4A4A4E").lerp(col("#2E3236"), rainK);
    roadWet.roughness = lerp(0.6, 0.15, rainK);

    // rickshaw motion
    const dist = distAt(t);
    street.position.x = ((dist % PERIOD) + PERIOD) % PERIOD;     // the world moves +x as the rickshaw rides -x
    const garageOut = t < L[2].s ? lerp(4, 0, ramp(t, L[1].s - 0.2, 2.4)) : 0;
    rick.position.set(garageOut, 0, 0);
    const spinR = dist / 0.62, spinF = dist / 0.5;
    rw1.rotation.z = spinR; rw2.rotation.z = spinR; fw.rotation.z = spinF;
    rick.position.y = Math.abs(Math.sin(dist * 2.1)) * 0.015;
    // hood up in the rain and at night
    const hoodUp = Math.max(rainK, ramp(t, L[8].s - 0.5, 1));
    hood.rotation.z = lerp(-0.35, 0, hoodUp); hood.scale.set(lerp(0.32, 1, hoodUp), lerp(0.55, 1, hoodUp), 1); hood.position.y = lerp(1.62, 1.45, hoodUp);
    const ring = win(t, L[3].s + 0.2, L[3].s + 1.3, 0.1);
    bell.rotation.x = Math.sin(t * 60) * 0.35 * ring;
    tassels.forEach((s, i) => { s.rotation.x = Math.sin(t * 7 + i) * 0.25 * (0.3 + ramp(t, L[3].s + 0.6, 1)); });
    lanternM.emissiveIntensity = ramp(t, L[7].s + 0.6, 0.8) * 2.2; lanternLight.intensity = ramp(t, L[7].s + 0.6, 0.8) * 3;
    parked.forEach((c, i) => { c.visible = win(t, L[6].s - 0.6, L[7].s - 0.8, 0.3) > 0.01; });

    // Rahim: walks out of his home, pushes the rickshaw from the garage, then pedals
    const u = rahim.userData;
    if (t < L[1].s - 0.4) { rahim.position.set(lerp(1.2, -1.0, ramp(t, 1.2, 2.5)), 0, lerp(-6.4, -2.0, ramp(t, 1.2, 2.5))); rahim.rotation.y = -Math.PI / 2 + 0.6; walk(rahim, t * 7 * (t > 1.2 && t < 3.7 ? 1 : 0)); }
    else if (t < L[3].s + 0.6) { rahim.position.set(garageOut - 0.9, 0, 0.7); rahim.rotation.y = Math.PI; walk(rahim, t * 7 * (t < L[2].s ? 1 : 0)); u.armL.rotation.z = 1.2; }
    else { rahim.position.set(-0.55, 0.36, 0); rahim.rotation.y = Math.PI; pedal(rahim, dist / 0.62 * 1.2); }
    plasticSheet.visible = rainK > 0.05;
    // passengers by phrase (school kids, market bag, office), then empty through the rain
    const ph = [L[4].s - 0.3, L[4].s + 1.1, L[4].s + 2.3, L[5].s - 0.4];
    const which = t < ph[0] ? -1 : t < ph[1] ? 0 : t < ph[2] ? 1 : t < ph[3] ? 2 : t < L[6].s - 0.5 ? 2 : -1;
    passengers.forEach((p) => (p.visible = false));
    if (which === 0) { kids[0].visible = kids[1].visible = true; kids.forEach((k, i) => { k.position.set(0.72, 0.62, i ? 0.25 : -0.25); k.rotation.y = Math.PI; sit(k); }); }
    if (which === 1) { shopper.visible = true; shopper.position.set(0.72, 0.6, 0); shopper.rotation.y = Math.PI; sit(shopper); }
    if (which === 2) { office.visible = true; office.position.set(0.72, 0.6, 0); office.rotation.y = Math.PI; sit(office); }

    // rain
    rainMat.opacity = 0.7 * rainK; rain.visible = rainK > 0.01;
    if (rain.visible) { for (let i = 0; i < DROPS; i++) { const [x, y0, z] = drops[i]; const y = (((y0 - t * 16) % 14) + 14) % 14; dummy.position.set(x + y * 0.05, y, z); dummy.rotation.set(0, 0, 0.05); dummy.updateMatrix(); rain.setMatrixAt(i, dummy.matrix); } rain.instanceMatrix.needsUpdate = true; }
    puddleMat.opacity = 0.85 * Math.max(rainK, win(t, L[6].s - 0.5, L[7].s, 1.5) * 0.6);
    puddles.forEach((p, i) => { p.visible = puddleMat.opacity > 0.01; p.position.x = ((p.userData.x0 === undefined ? (p.userData.x0 = p.position.x) : p.userData.x0) + street.position.x + 12) % 24 - 12; });

    sun.position.set(-10 + camera.position.x * 0, 20, 14); sun.target.position.set(0, 0, 0);
    cameraAt(t);
    renderer.render(scene, camera);
  }

  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady["street"] = Promise.resolve();
  window.__v3render = render;
  window.addEventListener("hf-seek", (e) => render(e.detail.time));
  render(0);
})();
