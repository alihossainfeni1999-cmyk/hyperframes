import {ramp} from './organs';
import {BodySpace, HoloSkin, Organ, center, midpoint, type OrganName} from './anatomy';

// Each scene receives local time t (seconds) and its duration d.
type P = {t: number; d: number};
const inOut = (t: number, d: number) => ramp(t, 0, 0.7) * (1 - ramp(t, d - 0.45, d));

const Turntable: React.FC<P & {children: React.ReactNode; speed?: number; y?: number; swing?: number; tilt?: number}> = ({
  t,
  d,
  children,
  speed = 0.35,
  y = -0.1,
  swing = 0.6,
  tilt = 0.12,
}) => (
  <group position={[0, y, 0]} scale={inOut(t, d) * 0.72} rotation={[tilt, Math.sin(t * speed) * swing, 0]}>
    {children}
  </group>
);

// Whole body: hologram skin with real organs in their true positions
const Body: React.FC<{t: number; glow: number}> = ({t, glow}) => {
  const pulse = (i: number) => glow * (0.6 + 0.4 * Math.sin(t * 5 + i));
  const featured: OrganName[] = ['appendix', 'gallbladder', 'spleen', 'kidney_l', 'kidney_r', 'lung_l', 'lung_r'];
  return (
    <BodySpace on={center('skin')} mmToUnits={0.0026}>
      <HoloSkin />
      <Organ name="heart" />
      <Organ name="liver" opacity={0.85} />
      <Organ name="stomach" />
      <Organ name="colon" />
      <Organ name="trachea" />
      {featured.map((n, i) => (
        <Organ key={n} name={n} glow={pulse(i)} />
      ))}
    </BodySpace>
  );
};

// 0–6 s: hook — hologram body, the five organs light up
export const HookScene: React.FC<P> = ({t, d}) => (
  <group scale={inOut(t, d)} rotation={[0, Math.sin(t * 0.5) * 0.9, 0]} position={[0, -0.25, 0]}>
    <Body t={t} glow={0.15 + ramp(t, 3, 4.5) * 0.6} />
  </group>
);

// #5 Appendix: real large intestine; the appendix inflames, then detaches
export const AppendixScene: React.FC<P> = ({t, d}) => {
  const inflamed = ramp(t, 2.4, 3.6);
  const removed = ramp(t, 4.6, 5.8);
  const throb = 1 + inflamed * 0.25 * (1 + 0.2 * Math.sin(t * 14));
  return (
    <Turntable t={t} d={d}>
      <BodySpace on={midpoint('colon')} mmToUnits={0.012}>
        <Organ name="colon" />
        <group position={[-removed * 90, -removed * 60, -removed * 80]}>
          <Organ
            name="appendix"
            pivotScale={1.8 * throb * (1 - ramp(t, 5.4, 6.2) * 0.9)}
            color={inflamed > 0.5 ? '#e0301e' : undefined}
            glow={inflamed * 0.9}
            opacity={1 - ramp(t, 5.6, 6.3)}
          />
        </group>
      </BodySpace>
    </Turntable>
  );
};

// #4 Gallbladder: bile drips from the gallbladder; after removal it flows straight from the liver
export const GallbladderScene: React.FC<P> = ({t, d}) => {
  const gone = ramp(t, 4.3, 5.3);
  const gb = center('gallbladder');
  const start = [gb[0] + 25 * gone, gb[1] + 10 * gone, gb[2] + 30 * gone];
  return (
    <Turntable t={t} d={d} y={0.15} swing={0.5} tilt={0.55}>
      <BodySpace on={midpoint('liver', 'gallbladder')} mmToUnits={0.0135}>
        <Organ name="liver" opacity={0.6 + gone * 0.4} />
        <Organ name="gallbladder" pivotScale={1 - gone * 0.95} glow={0.35 + (1 - gone) * 0.3} opacity={1 - ramp(t, 4.8, 5.4)} />
        {Array.from({length: 8}, (_, i) => {
          const p = (t * 0.55 + i / 8) % 1;
          return (
            <mesh key={i} position={[start[0], start[1] - 8, start[2] - 20 - p * 110]}>
              <sphereGeometry args={[3.2, 10, 8]} />
              <meshStandardMaterial color="#9dff6e" emissive="#5fd13a" emissiveIntensity={1.4} />
            </mesh>
          );
        })}
      </BodySpace>
    </Turntable>
  );
};

// #3 Spleen: blood cells stream through; spleen leaves, the liver slides in to help
export const SpleenScene: React.FC<P> = ({t, d}) => {
  const gone = ramp(t, 3.4, 4.4);
  const liver = ramp(t, 4.2, 5.4);
  return (
    <Turntable t={t} d={d} speed={0.25}>
      <BodySpace on={center('spleen')} mmToUnits={0.026}>
        <Organ name="spleen" pivotScale={1 - gone * 0.97} opacity={1 - ramp(t, 4.0, 4.5)} glow={0.1} />
      </BodySpace>
      <group position={[2.6 - liver * 2.6, 0, -0.2]} scale={Math.max(liver, 0.001)}>
        <BodySpace on={center('liver')} mmToUnits={0.012}>
          <Organ name="liver" glow={0.15} />
        </BodySpace>
      </group>
      {Array.from({length: 14}, (_, i) => {
        const p = (t * 0.35 + i / 14) % 1;
        return (
          <mesh key={i} position={[-2 + p * 4, Math.sin(i * 2.1) * 0.6, 0.8]} rotation={[t * 2 + i, i, 0]}>
            <torusGeometry args={[0.08, 0.045, 8, 16]} />
            <meshPhysicalMaterial color="#c8102e" emissive="#ff2d55" emissiveIntensity={0.25} clearcoat={0.8} roughness={0.4} />
          </mesh>
        );
      })}
    </Turntable>
  );
};

// #2 Kidney: real kidneys with ureters; one slides away, the other grows
export const KidneyScene: React.FC<P> = ({t, d}) => {
  const leave = ramp(t, 1.6, 2.8);
  const grow = ramp(t, 3.4, 4.8);
  const mid = midpoint('kidney_l', 'kidney_r');
  const kl = center('kidney_l');
  return (
    <Turntable t={t} d={d} speed={0.3} y={-0.25}>
      <BodySpace on={mid} mmToUnits={0.0105}>
        <group position={[(kl[0] - mid[0]) * leave * 2.2, 0, 0]}>
          <Organ name="kidney_l" opacity={1 - leave} />
        </group>
        <group position={[(mid[0] - center('kidney_r')[0]) * grow, 0, 0]}>
          <Organ name="kidney_r" pivotScale={1 + grow * 0.35} glow={grow * 0.35} />
        </group>
      </BodySpace>
    </Turntable>
  );
};

// #1 Lung: real lungs breathing; one fades, the other works harder
export const LungScene: React.FC<P> = ({t, d}) => {
  const gone = ramp(t, 2.2, 3.3);
  const solo = ramp(t, 3.3, 4.5);
  const breath = 1 + Math.sin(t * 2.6) * (0.035 + solo * 0.05);
  const mid = midpoint('lung_l', 'lung_r', 'trachea');
  return (
    <Turntable t={t} d={d} speed={0.2} y={-0.1}>
      <BodySpace on={mid} mmToUnits={0.0098}>
        <Organ name="trachea" />
        <Organ name="lung_l" pivotScale={breath * (1 - gone * 0.2)} opacity={1 - gone} />
        <group position={[(mid[0] - center('lung_r')[0]) * solo * 0.5, 0, 0]}>
          <Organ name="lung_r" pivotScale={breath * (1 + solo * 0.12)} glow={solo * 0.3} />
        </group>
      </BodySpace>
    </Turntable>
  );
};

// Ending: hologram body, organs glow, protective shield appears
export const EndScene: React.FC<P> = ({t, d}) => {
  const shield = ramp(t, 1, 2.5);
  return (
    <group scale={inOut(t, d + 1)} rotation={[0, t * 0.5, 0]} position={[0, -0.25, 0]}>
      <Body t={t} glow={0.7} />
      <mesh position={[0, 0.3, 0]} scale={1.8 * shield} rotation={[t * 0.2, t * 0.3, 0]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color="#38e1ff" wireframe transparent opacity={0.35 * shield} />
      </mesh>
    </group>
  );
};
