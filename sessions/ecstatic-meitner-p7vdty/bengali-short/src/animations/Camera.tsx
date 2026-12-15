import React from 'react';
import {keys, wobble, easeInOut, Key} from './ease';

export interface CamKeys {x: Key[]; y: Key[]; z: Key[]; r?: Key[]}

/** Virtual camera: centre (x,y) in world space, zoom z, roll r. Adds gentle handheld drift. */
export const Camera: React.FC<{t: number; cam: CamKeys; shake?: number; ease?: (x: number) => number; children: React.ReactNode}> = ({t, cam, shake = 1, ease = easeInOut, children}) => {
  const x = keys(cam.x, t, ease) + wobble(t * 0.7, 1) * 3 * shake;
  const y = keys(cam.y, t, ease) + wobble(t * 0.6, 2) * 3 * shake;
  const z = keys(cam.z, t, ease);
  const r = (cam.r ? keys(cam.r, t, ease) : 0) + wobble(t * 0.4, 3) * 0.12 * shake;
  return <g transform={`translate(540 960) rotate(${r}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
};
