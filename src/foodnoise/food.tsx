// Food icons as 3D sprites (Noto Color Emoji drawn to canvas textures) + soft glow halos.
import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, random} from 'remotion';
import * as THREE from 'three';

export const FOODS = ['🍕', '🍩', '🍔', '🍟', '🍫', '🍪', '🧁', '🍦', '🍰', '🌮'];
const tex = new Map<string, THREE.Texture>();
let halo: THREE.Texture | null = null;

const draw = (emoji: string) => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '200px "Noto Color Emoji"';
  g.fillText(emoji, 128, 140);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

export const useFoodReady = () => {
  const [ready, setReady] = useState(tex.size === FOODS.length);
  const [handle] = useState(() => (ready ? null : delayRender('emoji font')));
  useEffect(() => {
    if (ready) return;
    document.fonts
      .load('200px "Noto Color Emoji"', FOODS.join(''))
      .then(() => {
        FOODS.forEach((f) => tex.set(f, draw(f)));
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const g = c.getContext('2d')!;
        const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, 'rgba(255,255,255,0.9)');
        gr.addColorStop(0.4, 'rgba(255,255,255,0.25)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 128, 128);
        halo = new THREE.CanvasTexture(c);
        setReady(true);
        if (handle !== null) continueRender(handle);
      }, cancelRender);
  }, [ready, handle]);
  return ready;
};

export const Food: React.FC<{emoji: string; position: [number, number, number]; scale?: number; opacity?: number; glow?: string; spin?: number}> = ({
  emoji, position, scale = 0.5, opacity = 1, glow = '#ffb347', spin = 0,
}) => {
  const t = tex.get(emoji);
  if (!t || opacity <= 0.01) return null;
  return (
    <group position={position}>
      {halo && (
        <sprite scale={scale * 2.2}>
          <spriteMaterial map={halo} color={glow} transparent opacity={0.45 * opacity} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      )}
      <sprite scale={scale}>
        <spriteMaterial map={t} transparent opacity={opacity} depthWrite={false} rotation={spin} toneMapped={false} />
      </sprite>
    </group>
  );
};

/** A cloud of food icons orbiting a centre; `appear` 0..1 reveals them one by one. */
export const FoodOrbit: React.FC<{t: number; center: [number, number, number]; n?: number; radius?: number; appear?: number; speed?: number; scale?: number; fade?: number; seed?: string}> = ({
  t, center, n = 10, radius = 1.6, appear = 1, speed = 0.5, scale = 0.45, fade = 1, seed = 'o',
}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const vis = Math.min(1, Math.max(0, appear * n - i));
      if (vis <= 0) return null;
      const ph = random(`${seed}p${i}`) * Math.PI * 2;
      const tilt = (random(`${seed}t${i}`) - 0.5) * 1.4;
      const r = radius * (0.75 + 0.45 * random(`${seed}r${i}`));
      const a = ph + t * speed * (0.7 + 0.6 * random(`${seed}s${i}`));
      const pos: [number, number, number] = [center[0] + Math.cos(a) * r, center[1] + Math.sin(a) * r * tilt * 0.6 + Math.sin(t * 2 + i) * 0.08, center[2] + Math.sin(a) * r * 0.8];
      return <Food key={i} emoji={FOODS[i % FOODS.length]} position={pos} scale={scale * (0.6 + 0.4 * vis) * (0.85 + 0.3 * random(`${seed}z${i}`))} opacity={vis * fade} spin={0.2 * Math.sin(t + i)} />;
    })}
  </>
);
