import { useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/** 0→1 between a and b (seconds), smoothstep eased */
export const ramp = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** deterministic pseudo random */
export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Sets the camera every frame from pure values (Remotion-safe). */
export const Cam: React.FC<{ pos: V3; target: V3; up?: V3; fov?: number }> = ({ pos, target, up = [0, 1, 0], fov = 40 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.up.set(...up).normalize();
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.01;
    camera.far = 60;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  });
  return null;
};

// ---------- X-ray aware material ----------
const XRAY = new THREE.Color("#5fd4ff");

// Fresnel "x-ray" shell: only silhouettes glow, the inside stays see-through.
const XRAY_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const XRAY_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6);
    float a = (f * 0.9 + 0.015) * uStrength;
    gl_FragColor = vec4(uColor * (0.35 + f * 1.1), a);
  }
`;

const XrayMat: React.FC<{ strength: number }> = ({ strength }) => {
  const uniforms = useMemo(() => ({ uColor: { value: XRAY.clone() }, uStrength: { value: 0 } }), []);
  uniforms.uStrength.value = strength;
  return (
    <shaderMaterial
      vertexShader={XRAY_VERT}
      fragmentShader={XRAY_FRAG}
      uniforms={uniforms}
      transparent
      depthWrite={false}
      blending={THREE.AdditiveBlending}
    />
  );
};

/** Solid body that dissolves into a fresnel x-ray shell as `xray` goes 0 -> 1. */
export const BodyMat: React.FC<{ color: string; xray?: number; rough?: number }> = ({ color, xray = 0, rough = 0.75 }) => {
  if (xray > 0.5) return <XrayMat strength={(xray - 0.5) * 2} />;
  const opacity = 1 - 1.7 * xray;
  return (
    <meshStandardMaterial
      color={color}
      roughness={rough}
      emissive={XRAY}
      emissiveIntensity={xray * 0.6}
      transparent={xray > 0.001}
      opacity={opacity}
      depthWrite={xray < 0.25}
    />
  );
};

const Capsule: React.FC<{ r: number; len: number; position?: V3; color: string; xray: number }> = ({ r, len, position, color, xray }) => (
  <mesh position={position} castShadow>
    <capsuleGeometry args={[r, len, 6, 14]} />
    <BodyMat color={color} xray={xray} />
  </mesh>
);

/** Foot: ankle at origin, toes along +x, sole at y≈-0.09 */
export const Foot: React.FC<{ color?: string; xray?: number }> = ({ color = "#2d3446", xray = 0 }) => (
  <group>
    <RoundedBox args={[0.27, 0.085, 0.1]} radius={0.035} smoothness={4} position={[0.07, -0.05, 0]} castShadow>
      <BodyMat color={color} xray={xray} />
    </RoundedBox>
    <mesh position={[0, 0.0, 0]} castShadow>
      <sphereGeometry args={[0.058, 16, 12]} />
      <BodyMat color={color} xray={xray} />
    </mesh>
  </group>
);

export type Pose = { hipR: number; kneeR: number; ankleR: number; hipL: number; kneeL: number; ankleL: number };
export const RELAXED: Pose = { hipR: 0.12, kneeR: 0.2, ankleR: 0.5, hipL: 0.06, kneeL: 0.12, ankleL: 0.55 };

const Leg: React.FC<{ z: number; hip: number; knee: number; ankle: number; xray: number; pants: string; sock: string }> = ({
  z,
  hip,
  knee,
  ankle,
  xray,
  pants,
  sock,
}) => (
  <group position={[0, -0.04, z]} rotation={[0, 0, hip]}>
    <Capsule r={0.078} len={0.36} position={[0, -0.22, 0]} color={pants} xray={xray} />
    <group position={[0, -0.45, 0]} rotation={[0, 0, -knee]}>
      <Capsule r={0.058} len={0.36} position={[0, -0.21, 0]} color={pants} xray={xray} />
      <group position={[0, -0.45, 0]} rotation={[0, 0, -ankle]}>
        <Foot color={sock} xray={xray} />
      </group>
    </group>
  </group>
);

/**
 * Low-poly sleeper. Built standing (hips at origin, +y up, facing +x).
 * Wrap in rotation [0,0,PI/2] to lie on the back with head toward -x.
 */
export const Person: React.FC<{
  pose?: Pose;
  eyes?: number; // 0 closed, 1 open
  xray?: number;
  blanket?: number; // 0..1 opacity
}> = ({ pose = RELAXED, eyes = 0, xray = 0, blanket = 0 }) => {
  const skin = "#c99b7e";
  const shirt = "#3b4f7a";
  const pants = "#33406a";
  const sock = "#2a3042";
  const eyeOpen = Math.max(0.08, eyes);
  return (
    <group>
      {/* pelvis + torso */}
      <RoundedBox args={[0.22, 0.18, 0.36]} radius={0.06} smoothness={4} position={[0, 0.0, 0]} castShadow>
        <BodyMat color={pants} xray={xray} />
      </RoundedBox>
      <RoundedBox args={[0.25, 0.54, 0.42]} radius={0.08} smoothness={4} position={[0, 0.33, 0]} castShadow>
        <BodyMat color={shirt} xray={xray} />
      </RoundedBox>
      {/* arms */}
      <Capsule r={0.05} len={0.46} position={[0.01, 0.34, 0.26]} color={shirt} xray={xray} />
      <Capsule r={0.05} len={0.46} position={[0.01, 0.34, -0.26]} color={shirt} xray={xray} />
      {/* neck + head */}
      <mesh position={[0, 0.64, 0]}>
        <cylinderGeometry args={[0.05, 0.055, 0.1, 14]} />
        <BodyMat color={skin} xray={xray} />
      </mesh>
      <mesh position={[0, 0.79, 0]} castShadow>
        <sphereGeometry args={[0.135, 28, 20]} />
        <BodyMat color={skin} xray={xray} />
      </mesh>
      {/* hair cap */}
      <mesh position={[-0.02, 0.83, 0]} rotation={[0, 0, 0.5]}>
        <sphereGeometry args={[0.14, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
        <BodyMat color="#2a1f1b" xray={xray} />
      </mesh>
      {/* nose */}
      <mesh position={[0.135, 0.78, 0]}>
        <sphereGeometry args={[0.022, 10, 8]} />
        <BodyMat color={skin} xray={xray} />
      </mesh>
      {/* eyes */}
      {[0.048, -0.048].map((ez) => (
        <group key={ez} position={[0.118, 0.815, ez]} scale={[1, eyeOpen, 1]}>
          <mesh>
            <sphereGeometry args={[0.022, 14, 10]} />
            <meshStandardMaterial color={eyes > 0.2 ? "#f4f4f4" : "#8a6a58"} transparent opacity={Math.max(0, 1 - xray * 2)} />
          </mesh>
          {eyes > 0.2 ? (
            <mesh position={[0.017, 0, 0]}>
              <sphereGeometry args={[0.009, 10, 8]} />
              <meshBasicMaterial color="#111" transparent opacity={Math.max(0, 1 - xray * 2)} />
            </mesh>
          ) : null}
        </group>
      ))}
      {/* legs */}
      <Leg z={0.095} hip={pose.hipR} knee={pose.kneeR} ankle={pose.ankleR} xray={xray} pants={pants} sock={sock} />
      <Leg z={-0.095} hip={pose.hipL} knee={pose.kneeL} ankle={pose.ankleL} xray={xray} pants={pants} sock={sock} />
      {/* blanket over the torso */}
      {blanket > 0.01 ? (
        <RoundedBox args={[0.36, 0.78, 0.66]} radius={0.12} smoothness={4} position={[0.04, 0.2, 0]}>
          <meshStandardMaterial color="#5a6f9c" roughness={0.95} transparent={blanket < 1} opacity={blanket} />
        </RoundedBox>
      ) : null}
    </group>
  );
};

/** Bed + bedroom set. Person should be placed at PERSON_POS lying on the back. */
export const PERSON_POS: V3 = [0, 0.62, 0];
export const LYING: V3 = [0, 0, Math.PI / 2];

export const Bedroom: React.FC<{ dim?: number }> = ({ dim = 1 }) => (
  <group>
    {/* floor + walls */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[12, 12]} />
      <meshStandardMaterial color="#141a2b" roughness={0.95} />
    </mesh>
    <mesh position={[0, 3, -1.6]} receiveShadow>
      <planeGeometry args={[12, 6]} />
      <meshStandardMaterial color="#1a2238" roughness={1} />
    </mesh>
    <mesh position={[-2.2, 3, 0]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[12, 6]} />
      <meshStandardMaterial color="#182035" roughness={1} />
    </mesh>
    {/* window glow on the back wall */}
    <mesh position={[0.9, 1.9, -1.58]}>
      <planeGeometry args={[1.1, 1.3]} />
      <meshBasicMaterial color="#3f6aa8" transparent opacity={0.55 * dim} />
    </mesh>
    <mesh position={[0.9, 1.9, -1.575]}>
      <planeGeometry args={[0.05, 1.3]} />
      <meshBasicMaterial color="#141a2b" />
    </mesh>
    {/* bed frame, mattress, sheet, pillow */}
    <mesh position={[-0.05, 0.17, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.35, 0.3, 1.3]} />
      <meshStandardMaterial color="#3a2d27" roughness={0.8} />
    </mesh>
    <RoundedBox args={[2.25, 0.2, 1.22]} radius={0.06} smoothness={4} position={[-0.05, 0.4, 0]} receiveShadow>
      <meshStandardMaterial color="#c7d2e8" roughness={0.9} />
    </RoundedBox>
    <RoundedBox args={[0.42, 0.12, 0.7]} radius={0.05} smoothness={4} position={[-0.92, 0.55, 0]} receiveShadow castShadow>
      <meshStandardMaterial color="#e1e7f4" roughness={0.9} />
    </RoundedBox>
    <mesh position={[-1.25, 0.65, 0]} castShadow>
      <boxGeometry args={[0.08, 1.0, 1.34]} />
      <meshStandardMaterial color="#3a2d27" roughness={0.8} />
    </mesh>
  </group>
);

/** Canvas texture showing a digital clock reading. */
export const useClockTexture = (text: string) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#05070c";
    g.fillRect(0, 0, 512, 256);
    g.font = "bold 170px 'JetBrains Mono', monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "#ff6a3d";
    g.shadowBlur = 30;
    g.fillStyle = "#ff8a5c";
    g.fillText(text, 256, 136);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [text]);
