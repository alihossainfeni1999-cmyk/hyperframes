// Preview of the full BodyParts3D install: every part, coloured by body system.
import {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import catalog from '../../public/models/all/catalog.json';
import {StudioEnvironment} from './anatomy';

type Part = {file: string; system: string; name: string};
const COLORS: Record<string, string> = {
  skeleton: '#efe6d2', muscles: '#c0392b', nervous: '#f5c542', vessels: '#e0245e', heart: '#a3122a',
  digestive: '#e8a07a', respiratory: '#ff9fb2', urinary: '#b5651d', reproductive: '#d98cb3',
  endocrine_lymph: '#8e44ad', eye_ear: '#7fdcff', other: '#9aa5b1',
};

export const Atlas: React.FC<{systems?: string[]; rotY?: number}> = ({systems, rotY = 0.5}) => {
  const {width, height} = useVideoConfig();
  const [meshes, setMeshes] = useState<{geo: THREE.BufferGeometry; color: string}[] | null>(null);
  const [handle] = useState(() => delayRender('load atlas', {timeoutInMilliseconds: 240000}));
  useEffect(() => {
    const parts = (catalog.parts as Part[]).filter((p) => p.system !== 'skin' && (!systems || systems.includes(p.system)));
    const loader = new GLTFLoader();
    Promise.all(parts.map((p) => loader.loadAsync(staticFile(p.file)).then((g) => {
      let geo: THREE.BufferGeometry | null = null;
      g.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && !geo) geo = (o as THREE.Mesh).geometry; });
      geo!.computeVertexNormals();
      return {geo: geo!, color: COLORS[p.system] ?? '#999'};
    }))).then((m) => { setMeshes(m); continueRender(handle); });
  }, [handle, systems]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #1a3a66 0%, #070b16 70%)'}}>
      {meshes && (
        <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 7.2], fov: 45}}>
          <StudioEnvironment />
          <ambientLight intensity={0.4} />
          <directionalLight position={[3, 4, 5]} intensity={2.5} />
          <pointLight position={[-3, 2, -3]} intensity={30} color="#38e1ff" />
          <group rotation={[0, rotY, 0]}>
            <group rotation={[-Math.PI / 2, 0, 0]} scale={0.0031}>
              <group position={[0, 0, -870]}>
                {meshes.map((m, i) => (
                  <mesh key={i} geometry={m.geo}>
                    <meshStandardMaterial color={m.color} roughness={0.5} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        </ThreeCanvas>
      )}
    </AbsoluteFill>
  );
};
