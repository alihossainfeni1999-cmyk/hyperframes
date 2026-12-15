import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

/** Deterministic random generator so every frame renders identically. */
export const rng = (seed: number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

export type V3 = [number, number, number];

/** Places the camera from props on every render (frame-driven, never clock-driven). */
export const Cam: React.FC<{ pos: V3; look?: V3; fov?: number }> = ({ pos, look = [0, 0, 0], fov = 40 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 200;
    camera.updateProjectionMatrix();
    camera.lookAt(look[0], look[1], look[2]);
  });
  return null;
};

let glowTex: THREE.Texture | null = null;
/** Soft round sprite for glowing particles. */
export const getGlowTexture = () => {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.8)");
  grd.addColorStop(0.6, "rgba(255,255,255,0.15)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
};

/**
 * Glowing additive particles. `fn(i)` returns position + colour + brightness (0..1)
 * for particle i at the current frame; it is re-evaluated every render.
 */
export const Particles: React.FC<{
  count: number;
  size: number;
  fn: (i: number) => { p: V3; c: THREE.Color; a: number };
}> = ({ count, size, fn }) => {
  const { pos, col } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    return { pos, col };
  }, [count]);
  for (let i = 0; i < count; i++) {
    const { p, c, a } = fn(i);
    pos[i * 3] = p[0];
    pos[i * 3 + 1] = p[1];
    pos[i * 3 + 2] = p[2];
    col[i * 3] = c.r * a;
    col[i * 3 + 1] = c.g * a;
    col[i * 3 + 2] = c.b * a;
  }
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  geo.setAttribute("position", new THREE.BufferAttribute(pos.slice(), 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col.slice(), 3));
  geo.computeBoundingSphere();
  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial
        size={size}
        map={getGlowTexture()}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
};

/** Holographic rim-light (fresnel) material. */
export const FresnelMaterial: React.FC<{ color: string; power?: number; intensity?: number }> = ({
  color,
  power = 2.2,
  intensity = 1.4,
}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          c: { value: new THREE.Color(color) },
          p: { value: power },
          k: { value: intensity },
        },
        vertexShader: `varying vec3 vN; varying vec3 vV;
          void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
        fragmentShader: `uniform vec3 c; uniform float p; uniform float k; varying vec3 vN; varying vec3 vV;
          void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))), p); gl_FragColor = vec4(c*(f*k+0.04), 1.); }`,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  mat.uniforms.c.value.set(color);
  mat.uniforms.p.value = power;
  mat.uniforms.k.value = intensity;
  return <primitive object={mat} attach="material" />;
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
