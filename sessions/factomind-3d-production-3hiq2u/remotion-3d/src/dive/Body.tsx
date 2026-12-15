import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { staticFile } from "remotion";
import { P, V3 } from "./camera";
import { addSqueeze, makeFlowMaterial, makeHoloMaterial } from "./materials";
import { ShotId, TL, eventGlow, heartPulse, lerp, ramp, rand, shotAt } from "./timeline";

const GLB = staticFile("dive-reflex/anatomy.glb");
useGLTF.preload(GLB);

type OrganName =
  | "skin" | "heart" | "brain" | "brainstem" | "lungs" | "trachea" | "diaphragm" | "spleen"
  | "splenic_vessels" | "liver" | "stomach" | "core_arteries" | "veins" | "limb_arteries";

const phys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color("#ffb3b3"), ...o });

// Opacity per shot for context organs (1 = solid). Keeps the focus organ readable.
const OP: Record<string, Partial<Record<ShotId, number>>> = {
  lungs: { A_plunge: 0, B_heart: 0.1, C_trigeminal: 0, D1_vagus: 0.12, D2_heartdrop: 0.08, E1_limbs: 0.3, E2_reroute: 0.18, F_spleen: 0.12, G_urge: 0.95, I_diaphragm: 0.85, J1_title: 0.35, J2_seals: 0.3, K_wired: 0.15 },
  diaphragm: { A_plunge: 0, B_heart: 0.2, C_trigeminal: 0, D1_vagus: 0.2, D2_heartdrop: 0.35, E1_limbs: 0.3, E2_reroute: 0.25, F_spleen: 0.1, G_urge: 0.4, I_diaphragm: 1, J1_title: 0.35, J2_seals: 0.3, K_wired: 0.25 },
  gut: { A_plunge: 0, B_heart: 0.15, C_trigeminal: 0, D1_vagus: 0.15, D2_heartdrop: 0.2, E1_limbs: 0.3, E2_reroute: 0.25, F_spleen: 0.22, G_urge: 0.2, I_diaphragm: 0.35, J1_title: 0.3, J2_seals: 0.25, K_wired: 0.2 },
};
const op = (k: keyof typeof OP, id: ShotId) => OP[k][id] ?? 0.3;

// ---- Nerve paths (u = 0 at origin of the signal) ----
const mirror = (pts: V3[], s: number) => pts.map(([x, y, z]) => new THREE.Vector3(x * s, y, z));
const TRIG: V3[][] = [
  [[0.026, 1.662, 0.072], [0.03, 1.636, 0.068], [0.028, 1.615, 0.045], [0.024, 1.602, 0.012], [0.019, 1.599, -0.01], [0.011, 1.6, -0.022]],
  [[0.033, 1.588, 0.078], [0.031, 1.592, 0.06], [0.027, 1.596, 0.03], [0.022, 1.598, 0.004], [0.011, 1.6, -0.022]],
  [[0.022, 1.523, 0.072], [0.036, 1.535, 0.05], [0.042, 1.556, 0.02], [0.032, 1.585, 0.0], [0.022, 1.596, -0.006], [0.011, 1.6, -0.022]],
];
const VAGUS: V3[] = [[0.006, 1.566, -0.032], [0.026, 1.556, -0.025], [0.028, 1.52, -0.008], [0.027, 1.47, 0.004], [0.03, 1.42, 0.004], [0.028, 1.38, 0.0], [0.014, 1.345, 0.012], [0.02, 1.322, 0.03]];

export const useBodyCurves = () =>
  useMemo(() => {
    const trig = [1, -1].flatMap((s) => TRIG.map((p) => new THREE.CatmullRomCurve3(mirror(p, s))));
    const vagus = [1, -1].map((s) => new THREE.CatmullRomCurve3(mirror(VAGUS, s).map((v, i, a) => (i === a.length - 1 ? new THREE.Vector3(0.02, v.y, v.z) : v))));
    return { trig, vagus };
  }, []);

const sampleVerts = (g: THREE.BufferGeometry, n: number, seed: number) => {
  const pos = g.getAttribute("position");
  const out = new Float32Array(n * 3);
  const seeds = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.floor(rand(i * 7.3 + seed) * pos.count);
    out[i * 3] = pos.getX(k);
    out[i * 3 + 1] = pos.getY(k);
    out[i * 3 + 2] = pos.getZ(k);
    seeds[i] = rand(i * 3.1 + seed * 2);
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute("position", new THREE.BufferAttribute(out, 3));
  bg.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  return bg;
};

export const Body: React.FC<{ t: number; height: number }> = ({ t, height }) => {
  const { scene } = useGLTF(GLB);
  const curves = useBodyCurves();

  const geo = useMemo(() => {
    const m: Partial<Record<OrganName, THREE.BufferGeometry>> = {};
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        const name = (mesh.name || mesh.parent?.name || "") as OrganName;
        const g = mesh.geometry as THREE.BufferGeometry;
        g.computeVertexNormals();
        m[name] = g;
      }
    });
    return m as Record<OrganName, THREE.BufferGeometry>;
  }, [scene]);

  const mats = useMemo(() => {
    const limb = phys("#c8141c", { emissive: new THREE.Color("#ff1a1a"), emissiveIntensity: 0.4, roughness: 0.3 });
    const squeeze = addSqueeze(limb);
    return {
      skinReal: new THREE.MeshPhysicalMaterial({ color: "#e0ad92", roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color("#ffd0c0"), clearcoat: 0.25, clearcoatRoughness: 0.4, transparent: true }),
      holo: makeHoloMaterial(),
      heart: phys("#8f1616", { emissive: new THREE.Color("#ff2020"), emissiveIntensity: 0.2, roughness: 0.32, clearcoat: 0.8 }),
      brain: phys("#d9a1a0", { emissive: new THREE.Color("#ff7ab0"), emissiveIntensity: 0.05, roughness: 0.55 }),
      brainstem: phys("#e2b4a4", { emissive: new THREE.Color("#46e6ff"), emissiveIntensity: 0.0 }),
      lungs: phys("#e58d97", { transparent: true, roughness: 0.62, emissive: new THREE.Color("#ff5a1f"), emissiveIntensity: 0 }),
      trachea: phys("#e9d2c2", { transparent: true }),
      diaphragm: phys("#9a2a2c", { transparent: true, emissive: new THREE.Color("#ff3030"), emissiveIntensity: 0.0, roughness: 0.5 }),
      spleen: phys("#6e1636", { emissive: new THREE.Color("#ff2a6a"), emissiveIntensity: 0.05, roughness: 0.35, clearcoat: 0.9 }),
      splenic: phys("#b3122a", { emissive: new THREE.Color("#ff2244"), emissiveIntensity: 0.3 }),
      liver: phys("#6b2316", { transparent: true, roughness: 0.4 }),
      stomach: phys("#c9877a", { transparent: true, roughness: 0.5 }),
      core: phys("#d0161e", { emissive: new THREE.Color("#ff1a1a"), emissiveIntensity: 0.35, roughness: 0.3 }),
      veins: phys("#2448c9", { emissive: new THREE.Color("#2a5cff"), emissiveIntensity: 0.25, roughness: 0.3 }),
      limb,
      squeeze,
      trigNerve: new THREE.MeshBasicMaterial({ color: "#46e6ff", transparent: true, toneMapped: false }),
      vagusNerve: new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, toneMapped: false }),
      flowLimb: makeFlowMaterial("#ff3b3b", 0.0045),
      flowCore: makeFlowMaterial("#ff5a4a", 0.0045),
      spark: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4), toneMapped: false }),
    };
  }, []);

  const nerveGeo = useMemo(
    () => ({
      trig: curves.trig.map((c) => new THREE.TubeGeometry(c, 64, 0.0009, 8)),
      vagus: curves.vagus.map((c) => new THREE.TubeGeometry(c, 96, 0.0012, 8)),
    }),
    [curves],
  );
  const flowGeo = useMemo(
    () => ({ limb: sampleVerts(geo.limb_arteries, 2600, 1), core: sampleVerts(geo.core_arteries, 2200, 2) }),
    [geo],
  );

  // ---------- per-frame state ----------
  const s = shotAt(t);
  const id = s.id;
  const hp = heartPulse(t);
  const micro = id === "H_co2" || id === "F2_cells";

  // Skin: realistic in the hook, dissolves into a hologram as we enter the chest
  const realO = id === "A_plunge" ? 1 : id === "B_heart" ? 1 - ramp(t, 1.85, 2.75) : 0;
  mats.skinReal.opacity = realO;
  mats.skinReal.depthWrite = realO > 0.99;
  mats.skinReal.visible = realO > 0.001;
  const macro = id === "C_trigeminal" || id === "D2_heartdrop" || id === "F_spleen" || id === "I_diaphragm";
  const holoO = id === "A_plunge" ? 0 : id === "B_heart" ? ramp(t, 1.95, 2.8) * 0.9 : macro ? 0.55 : 1;
  mats.holo.uniforms.uOpacity.value = holoO;
  mats.holo.uniforms.uTime.value = t;
  mats.holo.uniforms.uColor.value.set(id === "J2_seals" ? "#7fe8ff" : "#4fd8ff");

  // Heart: beats from the shared beat list; flashes when vagal signals arrive
  const vagArrive = eventGlow(t, TL.vagusPulses, 5, 1.0);
  const heartFocus = id === "B_heart" || id === "D2_heartdrop" || id === "K_wired" || id === "E2_reroute";
  mats.heart.emissiveIntensity = 0.12 + hp * (heartFocus ? 0.9 : 0.5) + vagArrive * 0.5 + (id === "E2_reroute" ? ramp(t, 17.6, 19.4) * 0.5 : 0);
  const heartScale = 1 + hp * 0.07;

  // Brain / brainstem
  const trigArrive = eventGlow(t, TL.trigPulses, 6, 0.55);
  mats.brainstem.emissiveIntensity = trigArrive * 1.4 + (id === "D1_vagus" ? 0.6 * eventGlow(t, TL.vagusPulses, 4) : 0);
  mats.brain.emissiveIntensity = 0.05 + (id === "E2_reroute" ? ramp(t, 17.8, 19.9) * 0.9 : 0) + (id === "K_wired" || id === "J1_title" ? 0.25 : 0);
  mats.brain.transparent = id === "C_trigeminal" || id === "D1_vagus";
  mats.brain.opacity = mats.brain.transparent ? 0.16 : 1;
  mats.brain.depthWrite = !mats.brain.transparent;

  // Vasoconstriction in the limbs (E1), blood rerouted to core (E2)
  const sq = id === "E1_limbs" ? ramp(t, 15.9, 16.9) : t > 16.9 && t < 35.2 ? 1 : id === "J1_title" ? 1 - ramp(t, 36.5, 37.9) : 0;
  mats.squeeze.value = sq * 0.0011;
  mats.limb.color.set(new THREE.Color("#c8141c").lerp(new THREE.Color("#3a0a10"), sq * 0.75));
  mats.limb.emissiveIntensity = lerp(0.45, 0.04, sq);
  const flowShow = id === "E1_limbs" || id === "E2_reroute" || id === "J1_title";
  mats.flowLimb.uniforms.uFlow.value = lerp(1, 0.12, sq);
  mats.flowCore.uniforms.uFlow.value = lerp(0.7, 1.6, sq);
  for (const f of [mats.flowLimb, mats.flowCore]) {
    f.uniforms.uTime.value = t;
    f.uniforms.uScale.value = height * 0.55;
    f.uniforms.uOpacity.value = flowShow ? 1 : 0;
  }
  mats.core.emissiveIntensity = 0.3 + sq * 0.5 + hp * 0.2;

  // Spleen contraction (F): squeezes in pulses
  const spl = id === "F_spleen" ? ramp(t, 20.75, 21.6) : t >= 22.9 && t < 35.2 ? 1 : 0;
  const splPulse = id === "F_spleen" ? 0.04 * Math.max(0, Math.sin((t - 20.75) * 9)) * (1 - ramp(t, 22.2, 22.9)) : 0;
  const splScale = 1 - spl * 0.16 - splPulse;
  mats.spleen.emissiveIntensity = 0.05 + (id === "F_spleen" ? 0.5 * ramp(t, 20.6, 21.2) : 0);
  mats.splenic.emissiveIntensity = 0.3 + (id === "F_spleen" ? ramp(t, 21.3, 22.2) * 1.3 : 0);

  // Lungs "burning" (G), diaphragm spasms (I)
  const burn = id === "G_urge" ? ramp(t, 25.3, 26.4) * (0.6 + 0.4 * Math.sin(t * 10)) : id === "I_diaphragm" ? 0.35 : 0;
  mats.lungs.opacity = op("lungs", id);
  mats.lungs.visible = mats.lungs.opacity > 0.01;
  mats.lungs.depthWrite = mats.lungs.opacity > 0.9;
  mats.lungs.emissiveIntensity = burn * 0.9;
  mats.trachea.opacity = op("lungs", id);
  mats.trachea.visible = mats.trachea.opacity > 0.01;
  const sp = id === "I_diaphragm" ? eventGlow(t, TL.spasms, 10) : 0;
  mats.diaphragm.opacity = op("diaphragm", id);
  mats.diaphragm.visible = mats.diaphragm.opacity > 0.01;
  mats.diaphragm.depthWrite = mats.diaphragm.opacity > 0.9;
  mats.diaphragm.emissiveIntensity = sp * 1.1;
  const gutO = op("gut", id);
  mats.liver.opacity = gutO;
  mats.stomach.opacity = gutO;
  mats.liver.visible = mats.stomach.visible = gutO > 0.01;

  // Nerves
  const trigOn = id === "C_trigeminal" ? ramp(t, 4.8, 5.2) : ["D1_vagus", "J1_title", "K_wired"].includes(id) ? 0.8 : 0;
  mats.trigNerve.opacity = trigOn;
  mats.trigNerve.visible = trigOn > 0.01;
  mats.trigNerve.color.setRGB(0.27 * (1 + trigArrive * 2), 0.9 * (1 + trigArrive), 1.0 * (1 + trigArrive));
  const vagOn = id === "D1_vagus" ? ramp(t, 8.35, 8.7) : ["D2_heartdrop", "J1_title", "K_wired", "E2_reroute"].includes(id) ? 0.85 : 0;
  mats.vagusNerve.opacity = vagOn;
  mats.vagusNerve.visible = vagOn > 0.01;
  mats.vagusNerve.color.setRGB(1.2, 0.82, 0.25);

  // Signal sparks travelling along the nerves
  const sparks: { p: THREE.Vector3; s: number }[] = [];
  if (trigOn > 0) {
    TL.trigPulses.forEach((pt, i) => {
      const u = (t - pt) / 0.55;
      if (u >= 0 && u <= 1) for (const side of [0, 3]) sparks.push({ p: curves.trig[(i % 3) + side].getPointAt(u), s: 0.0024 });
    });
    if (id === "K_wired") {
      const u = ((t - 41.1) / 0.7) % 1;
      curves.trig.forEach((c) => sparks.push({ p: c.getPointAt(u), s: 0.0018 }));
    }
  }
  if (vagOn > 0) {
    const pulses = id === "K_wired" || id === "J1_title" ? [36.0, 36.9, 41.3, 42.1, 42.9] : TL.vagusPulses;
    pulses.forEach((pt) => {
      const u = (t - pt) / 1.0;
      if (u >= 0 && u <= 1) for (const c of curves.vagus) for (let k = 0; k < 4; k++) {
        const uu = u - k * 0.025;
        if (uu >= 0) sparks.push({ p: c.getPointAt(uu), s: 0.0026 * (1 - k * 0.22) });
      }
    });
  }

  if (micro) return null;
  // J2: the diver becomes a clean hologram so the seals and whale read clearly
  const minimal = id === "J2_seals";
  const skinOnly = id === "A_plunge";
  if (minimal) {
    mats.lungs.opacity = 0.25;
  }

  return (
    <group>
      <mesh geometry={geo.skin} material={mats.skinReal} renderOrder={1} />
      {realO > 0.001
        ? [1, -1].map((sd) => (
            <mesh key={sd} material={mats.skinReal} position={[sd * 0.031, 1.616, 0.06]} scale={[0.017, 0.0095, 0.011]} renderOrder={1}>
              <sphereGeometry args={[1, 24, 16]} />
            </mesh>
          ))
        : null}
      <mesh geometry={geo.skin} material={mats.holo} renderOrder={10} visible={holoO > 0.001} />
      <group visible={!skinOnly}>
      <group position={P.heart} scale={heartScale}>
        <mesh geometry={geo.heart} material={mats.heart} position={P.heart.map((v) => -v) as V3} />
      </group>
      <mesh geometry={geo.brain} material={mats.brain} renderOrder={mats.brain.transparent ? 5 : 0} />
      <mesh geometry={geo.brainstem} material={mats.brainstem} />
      <mesh geometry={geo.lungs} material={mats.lungs} renderOrder={4} scale={[1 + sp * 0.012, 1 + sp * 0.02, 1 + sp * 0.012]} />
      <mesh geometry={geo.trachea} material={mats.trachea} renderOrder={4} />
      <group position={P.diaphragm} scale={[1, 1 - sp * 0.09, 1]}>
        <mesh visible={!minimal} geometry={geo.diaphragm} material={mats.diaphragm} position={P.diaphragm.map((v) => -v) as V3} renderOrder={3} />
      </group>
      <group position={P.spleen} scale={splScale} visible={!minimal}>
        <mesh geometry={geo.spleen} material={mats.spleen} position={P.spleen.map((v) => -v) as V3} />
      </group>
      <group visible={!minimal}>
        <mesh geometry={geo.splenic_vessels} material={mats.splenic} />
        <mesh geometry={geo.liver} material={mats.liver} renderOrder={2} />
        <mesh geometry={geo.stomach} material={mats.stomach} renderOrder={2} />
        <mesh geometry={geo.core_arteries} material={mats.core} />
        <mesh geometry={geo.veins} material={mats.veins} />
        <mesh geometry={geo.limb_arteries} material={mats.limb} />
      </group>
      <points geometry={flowGeo.limb} material={mats.flowLimb} renderOrder={12} visible={flowShow} />
      <points geometry={flowGeo.core} material={mats.flowCore} renderOrder={12} visible={flowShow} />
      {nerveGeo.trig.map((g, i) => (
        <mesh key={`t${i}`} geometry={g} material={mats.trigNerve} renderOrder={11} />
      ))}
      {nerveGeo.vagus.map((g, i) => (
        <mesh key={`v${i}`} geometry={g} material={mats.vagusNerve} renderOrder={11} />
      ))}
      {sparks.map((k, i) => (
        <mesh key={`s${i}`} position={k.p} scale={k.s} material={mats.spark} renderOrder={13}>
          <sphereGeometry args={[1, 12, 12]} />
        </mesh>
      ))}
      </group>
      <SpleenStream t={t} on={id === "F_spleen"} />
    </group>
  );
};

/** Red cells leaving the contracting spleen along the splenic vein toward the portal vein. */
const SpleenStream: React.FC<{ t: number; on: boolean }> = ({ t, on }) => {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3([new THREE.Vector3(0.07, 1.165, 0.0), new THREE.Vector3(0.05, 1.155, 0.012), new THREE.Vector3(0.025, 1.148, 0.02), new THREE.Vector3(0.0, 1.145, 0.025), new THREE.Vector3(-0.02, 1.15, 0.03)]),
    [],
  );
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.15, 0.2), toneMapped: false }), []);
  if (!on) return null;
  const k = ramp(t, 21.2, 21.8);
  const items = [];
  for (let i = 0; i < 70; i++) {
    const u = ((t - 21.2) * 0.45 + rand(i) ) % 1;
    if (u < 0 || rand(i + 9) > k) continue;
    const p = curve.getPointAt(u);
    const j = 0.004;
    items.push(
      <mesh key={i} position={[p.x + (rand(i + 1) - 0.5) * j, p.y + (rand(i + 2) - 0.5) * j, p.z + (rand(i + 3) - 0.5) * j]} scale={0.0016} material={mat}>
        <sphereGeometry args={[1, 8, 8]} />
      </mesh>,
    );
  }
  return <group>{items}</group>;
};
