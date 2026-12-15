import React, { useMemo } from "react";
import { Easing, interpolate } from "remotion";
import * as THREE from "three";
import { makeMemoryTexture } from "./memoryTexture";

const COLS = 4;
const ROWS = 5;
const SIZE = 0.34;
const GAP = 0.025;
const CENTER_Y = 0.75;
const CRACKED = new Set([5, 10, 14]); // tiles that turn red and break away

const RED = new THREE.Color("#ff3b3b");
const WHITE = new THREE.Color("#ffffff");
const EDGE = new THREE.Color("#ffc23c");

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Stable pseudo-random value per tile index. */
const hash = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * A birthday "memory" cut into 20 glowing puzzle tiles.
 * 0-2 s: floats as one picture. 2-3.5 s: three tiles crack red and fly at the camera.
 * 5-7.5 s: every tile flies, one by one, into the brain.
 */
export const MemoryTiles: React.FC<{ frame: number }> = ({ frame }) => {
  // one texture, and one UV window into it per tile
  const tileTextures = useMemo(() => {
    const base = makeMemoryTexture();
    return Array.from({ length: COLS * ROWS }, (_, i) => {
      const t = base.clone();
      t.repeat.set(1 / COLS, 1 / ROWS);
      t.offset.set((i % COLS) / COLS, 1 - (Math.floor(i / COLS) + 1) / ROWS);
      t.needsUpdate = true;
      return t;
    });
  }, []);

  const tiles = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const home: [number, number, number] = [
      (col - (COLS - 1) / 2) * (SIZE + GAP),
      ((ROWS - 1) / 2 - row) * (SIZE + GAP) + CENTER_Y,
      0,
    ];
    const float = Math.sin(frame / 18 + i) * 0.012;
    const cracked = CRACKED.has(i);

    // crack: tint red, then fly toward the camera
    const redness = cracked ? interpolate(frame, [55, 68], [0, 1], clamp) : 0;
    const flyOut = cracked
      ? interpolate(frame, [70, 105], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
      : 0;

    // rebuild: tiles stream into the brain, staggered
    const start = 150 + i * 3;
    const intoBrain = cracked
      ? 0
      : interpolate(frame, [start, start + 28], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const brainTarget: [number, number, number] = [
      (hash(i, 1) - 0.5) * 1.2,
      (hash(i, 2) - 0.5) * 0.9 + 0.45,
      (hash(i, 3) - 0.5) * 1.4,
    ];

    const x = home[0] + (brainTarget[0] - home[0]) * intoBrain + (hash(i, 4) - 0.5) * 3 * flyOut;
    const y =
      home[1] + float + (brainTarget[1] - home[1]) * intoBrain + (hash(i, 5) - 0.3) * 2 * flyOut;
    const z = home[2] + (brainTarget[2] - home[2]) * intoBrain + 6 * flyOut;

    const scale = 1 - intoBrain * 0.8;
    const spin = flyOut * 6 + intoBrain * 4 * (hash(i, 6) - 0.5);
    const tint = WHITE.clone().lerp(RED, redness);
    const edge = EDGE.clone().lerp(RED, redness);
    const visible = scale > 0.02 && z < 5.5;

    tiles.push(
      <group
        key={i}
        position={[x, y, z]}
        rotation={[spin * 0.6, spin, spin * 0.3]}
        scale={scale}
        visible={visible}
      >
        {/* picture face */}
        <mesh>
          <boxGeometry args={[SIZE, SIZE, 0.05]} />
          <meshStandardMaterial
            map={tileTextures[i]}
            emissiveMap={tileTextures[i]}
            emissive={tint}
            emissiveIntensity={0.55 + redness * 0.5}
            color={tint}
            metalness={0.1}
            roughness={0.45}
          />
        </mesh>
        {/* glowing gold rim behind each piece */}
        <mesh position={[0, 0, -0.03]}>
          <boxGeometry args={[SIZE + 0.022, SIZE + 0.022, 0.02]} />
          <meshBasicMaterial color={edge} />
        </mesh>
      </group>,
    );
  }
  return <group>{tiles}</group>;
};
