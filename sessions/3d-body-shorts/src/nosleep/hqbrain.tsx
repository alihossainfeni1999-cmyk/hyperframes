// High-quality brain rendering: glossy PBR deep structures + crisp Fresnel "x-ray glass" cortex.
// Geometry: BodyParts3D (© DBCLS, CC BY-SA 2.1 JP), shared with the night Short.
import {useMemo} from 'react';
import * as THREE from 'three';
import {BRAIN, BRAIN_CENTER, brainGeo, type PartKey} from '../night/brain';

export const ALL = (Object.keys(BRAIN) as PartKey[]).filter((k) => k !== 'skin');
export const DEEP: PartKey[] = ['amyg_l', 'amyg_r', 'hipp_l', 'hipp_r', 'thal_l', 'thal_r', 'caud_l', 'caud_r', 'put_l', 'put_r', 'cc'];

export type PartStyle = {mode: 'solid' | 'glass' | 'hidden'; color: string; glow?: number; rim?: number};

const VERT = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uPower; uniform float uAmount;
varying vec3 vN; varying vec3 vV;
void main() {
  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower);
  gl_FragColor = vec4(uColor * (0.06 + 1.6 * f) * uAmount, 1.0);
}`;

const Glass: React.FC<{geo: THREE.BufferGeometry; color: string; amount: number}> = ({geo, color, amount}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {uColor: {value: new THREE.Color(color)}, uPower: {value: 2.6}, uAmount: {value: amount}},
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  mat.uniforms.uColor.value.set(color);
  mat.uniforms.uAmount.value = amount;
  return <mesh geometry={geo} material={mat} renderOrder={3} />;
};

/** Brain at the origin, body space (mm, z-up) -> world, scaled. `style` decides each part's look. */
export const HQBrain: React.FC<{scale: number; style: (k: PartKey) => PartStyle}> = ({scale, style}) => (
  <group rotation={[-Math.PI / 2, 0, 0]} scale={scale}>
    <group position={[-BRAIN_CENTER[0], -BRAIN_CENTER[1], -BRAIN_CENTER[2]]}>
      {ALL.map((k) => {
        const geo = brainGeo(k);
        const s = style(k);
        if (!geo || s.mode === 'hidden') return null;
        if (s.mode === 'glass') return <Glass key={k} geo={geo} color={s.color} amount={s.rim ?? 1} />;
        return (
          <mesh key={k} geometry={geo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={s.color}
              emissive={s.color}
              emissiveIntensity={s.glow ?? 0}
              roughness={0.42}
              metalness={0}
              clearcoat={0.7}
              clearcoatRoughness={0.22}
              sheen={0.5}
              sheenRoughness={0.5}
              sheenColor="#ffd9cf"
              specularIntensity={0.6}
            />
          </mesh>
        );
      })}
    </group>
  </group>
);

/** Studio lighting rig: warm key with soft shadows, two coloured rims, low fill. */
export const HQLights: React.FC<{rimA?: string; rimB?: string; key?: number}> = ({rimA = '#5fd4ff', rimB = '#ff5f8f', key = 2.6}) => (
  <>
    <ambientLight intensity={0.12} />
    <hemisphereLight args={['#bcd7ff', '#2a1a14', 0.35]} />
    <directionalLight
      position={[3.5, 5, 4.5]}
      intensity={key}
      color="#fff1e2"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-radius={6}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-camera-left={-3}
      shadow-camera-right={3}
      shadow-camera-top={3}
      shadow-camera-bottom={-3}
    />
    <directionalLight position={[-4, 1.5, -3]} intensity={2.2} color={rimA} />
    <directionalLight position={[4, -1, -3.5]} intensity={1.4} color={rimB} />
    <pointLight position={[0, -3, 3]} intensity={6} color="#ffd2b8" />
  </>
);
