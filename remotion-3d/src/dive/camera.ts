import * as THREE from "three";
import { ShotId, easeInOut, lerp, shotAt, TL, eventGlow } from "./timeline";

export type V3 = [number, number, number];
export type CamState = { pos: V3; target: V3; fov: number };

// Anatomical landmarks (metres, body upright, feet at y=0, +z anterior, +x patient's left).
export const P = {
  heart: [0.022, 1.305, 0.023] as V3,
  brainstem: [0, 1.585, -0.027] as V3,
  face: [0, 1.6, 0.06] as V3,
  spleen: [0.085, 1.165, -0.007] as V3,
  lungs: [0.005, 1.27, 0] as V3,
  diaphragm: [0, 1.17, 0.015] as V3,
  brain: [0, 1.626, -0.021] as V3,
};

const L = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const orbit = (c: V3, r: number, deg: number, dy: number): V3 => {
  const a = (deg * Math.PI) / 180;
  return [c[0] + Math.sin(a) * r, c[1] + dy, c[2] + Math.cos(a) * r];
};

/** Camera for every shot, a pure function of time. */
export const camAt = (t: number): CamState => {
  const s = shotAt(t);
  const e = easeInOut(s.p);
  const lin = s.p;
  let c: CamState;
  switch (s.id as ShotId) {
    case "A_plunge": // underwater, looking up at the face breaking the surface (body prone)
      c = { pos: L([0.22, -0.78, 1.98], [0.12, -0.52, 1.8], e), target: L([0, 0.0, 1.62], [0, -0.06, 1.6], e), fov: 38 };
      break;
    case "B_heart": { // dolly through the chest wall to the heart
      const k = easeInOut(Math.min(1, s.p * 1.15));
      c = { pos: L([0.42, 1.45, 1.45], [0.12, 1.34, 0.43], k), target: L([0.02, 1.33, 0.0], P.heart, k), fov: lerp(34, 30, k) };
      break;
    }
    case "C_trigeminal": // face macro, orbit from 3/4 front to profile
      c = { pos: orbit([0, 1.6, 0.02], lerp(0.62, 0.5, e), lerp(38, 72, e), lerp(0.04, 0.0, e)), target: [0, 1.595, 0.02], fov: 30 };
      break;
    case "D1_vagus": // subject tracking: follow the signal down the neck
      c = { pos: L([0.48, 1.6, 0.34], [0.44, 1.37, 0.5], e), target: L([0.0, 1.56, -0.02], [0.02, 1.36, 0.01], e), fov: 32 };
      break;
    case "D2_heartdrop": // macro orbit around the heart
      c = { pos: orbit(P.heart, lerp(0.44, 0.36, e), lerp(25, -20, e), 0.03), target: P.heart, fov: 28 };
      break;
    case "E1_limbs": // wide full-body reveal
      c = { pos: orbit([0, 0.9, 0], lerp(3.0, 2.75, e), lerp(-6, 16, e), lerp(0.1, 0.05, e)), target: [0, 0.88, 0], fov: 40 };
      break;
    case "E2_reroute": // push in to heart + brain
      c = { pos: L([0.55, 1.32, 1.5], [0.24, 1.45, 0.8], e), target: L([0, 1.38, 0], [0, 1.45, 0], e), fov: 36 };
      break;
    case "F_spleen": // orbit to the left flank, macro on spleen
      c = { pos: orbit(P.spleen, lerp(0.62, 0.42, e), lerp(35, 95, e), lerp(0.08, 0.03, e)), target: P.spleen, fov: 32 };
      break;
    case "F2_cells": // micro: inside the splenic vein, red cells flood past
      c = { pos: [100 + Math.sin(lin * 3) * 0.2, -0.1 + Math.cos(lin * 2) * 0.1, lerp(4, 0.5, lin)], target: [100.15, 0, lerp(-1, -4, lin)], fov: 58 };
      break;
    case "G_urge": // lungs: front then low-angle tilt
      c = { pos: L([0.0, 1.33, 0.95], [0.22, 1.14, 0.72], e), target: L([0.0, 1.28, 0.0], [0.0, 1.3, 0.0], e), fov: 34 };
      break;
    case "H_co2": // inside a blood vessel (separate micro world at x=100)
      c = { pos: [100 + Math.sin(lin * 2) * 0.15, Math.cos(lin * 1.7) * 0.12, lerp(6, -1.5, lin)], target: [100, 0, lerp(2, -6, lin)], fov: 60 };
      break;
    case "I_diaphragm": // low angle under the lungs
      c = { pos: orbit([0, 1.12, 0], lerp(0.72, 0.6, e), lerp(30, 12, e), lerp(-0.06, -0.02, e)), target: [0, 1.2, 0], fov: 34 };
      break;
    case "J1_title": // hero low-angle orbit, all systems lit
      c = { pos: orbit([0, 0.7, 0], lerp(2.55, 2.35, e), lerp(-28, 20, e), 0), target: [0, 0.98, 0], fov: 40 };
      break;
    case "J2_seals": // deep water, diver with seals and a whale
      c = { pos: L([0.55, -1.45, 2.3], [0.3, -1.3, 1.95], e), target: L([-0.25, 1.0, -1.8], [-0.45, 1.15, -2.2], e), fov: 52 };
      break;
    case "K_wired": // final push from chest to the heart
    default: {
      const k = easeInOut(Math.min(1, s.p * 1.2));
      c = { pos: L([0.0, 1.42, 1.5], [0.07, 1.34, 0.56], k), target: L([0.0, 1.42, 0.0], P.heart, k), fov: 34 };
    }
  }
  // Subtle hand-held drift + diaphragm spasm shake
  const amp = s.id === "H_co2" || s.id === "F2_cells" ? 0 : 0.0025;
  const shake = s.id === "I_diaphragm" ? eventGlow(t, TL.spasms, 9) * 0.006 : 0;
  c.pos = [
    c.pos[0] + Math.sin(t * 1.3) * amp + Math.sin(t * 37) * shake,
    c.pos[1] + Math.sin(t * 1.7 + 1) * amp + Math.cos(t * 41) * shake,
    c.pos[2] + Math.sin(t * 0.9 + 2) * amp,
  ];
  return c;
};

/** Content is shifted up so the subject sits above the caption zone. */
export const VIEW_SHIFT = 0.06;

export const applyCam = (cam: THREE.PerspectiveCamera, c: CamState, w: number, h: number) => {
  cam.position.set(...c.pos);
  cam.fov = c.fov;
  cam.aspect = w / h;
  cam.near = 0.005;
  cam.far = 400;
  cam.setViewOffset(w, h, 0, h * VIEW_SHIFT, w, h);
  cam.lookAt(...c.target);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
};

const scratch = new THREE.PerspectiveCamera();
/** Project a world point to pixel coordinates for HUD labels. */
export const project = (t: number, p: V3, w: number, h: number) => {
  applyCam(scratch, camAt(t), w, h);
  const v = new THREE.Vector3(...p).project(scratch);
  return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, visible: v.z < 1 };
};
