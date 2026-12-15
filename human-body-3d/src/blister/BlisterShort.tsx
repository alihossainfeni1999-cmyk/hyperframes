// Factomind 3D — "Where Does the Liquid in a Blister Come From?"
// One composition, three layouts: 9x16 (1080x1920), 4x5 (1080x1350), 16x9 (1920x1080 split screen).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {CameraRig} from '../three/Body';
import * as O from '../Overlays';
import {Heel, HeelState, BP, BN} from './Heel';
import {Cut, CutState} from './Cut';
import W from '../blister_words.json';
import M from '../blister_marks.json';

export const BLISTER_FRAMES = Math.ceil(M.total * 30);
const FPS = 30;
const {clamp, ramp, smooth} = O;
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const backOut = (x: number) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
type V3 = [number, number, number];
const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const DISPLAY = '"Anton", Impact, sans-serif';
const HEAVY = '"MontserratX", "Arial Black", sans-serif';
const W_LIQUID = 2.73;
const XF = 0.35;

// ---------- cameras ----------
type Cam = {pos: V3; t: V3; fov: number};
const v3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
const CLOSE: Cam = {pos: v3(BP.clone().addScaledVector(BN, 0.095).add(new THREE.Vector3(-0.03, 0.006, 0.0))), t: v3(BP.clone().add(new THREE.Vector3(0, 0.006, 0))), fov: 30};
const DIVE: Cam = {pos: v3(BP.clone().addScaledVector(BN, 0.016)), t: v3(BP), fov: 30};
const SIDE: Cam = {pos: [-0.36, 0.13, -0.36], t: [-0.072, 0.052, -0.075], fov: 30};
const HEEL_IN: Cam = {pos: v3(BP.clone().addScaledVector(BN, 0.03).add(new THREE.Vector3(-0.01, 0.004, 0))), t: v3(BP), fov: 30};
const CUT_A: Cam = {pos: [0.55, 1.55, 5.6], t: [0, 0.12, 0], fov: 30};
const CUT_A_CLOSE: Cam = {pos: [0.55, 1.55, 5.6], t: [0, 0.24, 0], fov: 20};
const CUT_SIDE: Cam = {pos: [2.9, 1.25, 4.3], t: [0, 0.22, 0], fov: 30};
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({pos: L3(a.pos, b.pos, k), t: L3(a.t, b.t, k), fov: lerp(a.fov, b.fov, k)});

// two steps of shear, then a compressed third
const pulse = (t: number, a: number, d: number) => (t < a || t > a + d ? 0 : Math.sin(((t - a) / d) * Math.PI));
const steps = (t: number, a: number, n: number, d: number, amp: number) => {
  let v = 0;
  for (let i = 0; i < n; i++) v += pulse(t, a + i * d, d * 0.8) * amp;
  return v;
};

type Frame = {ext: HeelState & {cam: Cam}; cut: CutState & {cam: Cam}; extO: number; label: {txt: string; at: number; until: number; color: string} | null; rewind: number; flash: number};
const stateAt = (t: number, wide: boolean): Frame => {
  const ext = {blister: 1, lift: 0, shoe: 1, key: 0.5, cam: CLOSE};
  const cut: CutState & {cam: Cam} = {shear: 0, gap: 0, fill: 0, dome: 0, markers: 0, guide: 0, collar: 0, t, drops: 0, cam: CUT_A};
  let extO = 1;
  let label: Frame['label'] = null;
  let rewind = 0;
  let flash = 0;
  if (t < M.s2) {
    // 1 — extreme close-up; the light sweeps over the dome; dive in on "liquid"
    ext.key = lerp(-0.4, 0.9, smooth(ramp(t, 0, 3)));
    const dive = smooth(ramp(t, W_LIQUID - 0.1, M.s2 - 0.15));
    ext.cam = mixCam(CLOSE, DIVE, dive);
    Object.assign(cut, {gap: 1, fill: 1, dome: 1, cam: CUT_A_CLOSE});
    extO = 1 - smooth(ramp(t, M.s2 - 0.55, M.s2 - 0.15));
    label = {txt: 'WHERE DID IT|COME FROM?', at: -1, until: M.s2 - 0.3, color: O.YELLOW};
  } else if (t < M.s3) {
    // 2 — rewind to intact skin; a step from the side; dive into the heel where the shoe edge sits
    rewind = 1 - smooth(ramp(t, M.s2, M.s2 + 0.6));
    ext.blister = 0;
    const stepT = t - M.s2;
    ext.lift = 0.22 * Math.max(0, Math.sin(stepT * 1.25 - 0.6));
    const into = smooth(ramp(t, M.w_under - 0.4, M.w_under + 0.5));
    ext.cam = mixCam(SIDE, HEEL_IN, into);
    extO = 1 - smooth(ramp(t, M.w_under + 0.2, M.w_under + 0.6));
    Object.assign(cut, {collar: 1, shear: steps(t, M.w_under, 4, 1.25, 0.08), markers: smooth(ramp(t, M.w_watch - 1.3, M.w_watch - 0.8)), guide: smooth(ramp(t, M.w_watch - 0.9, M.w_watch - 0.4)), cam: CUT_A});
    label = {txt: 'WATCH|THE DOTS', at: M.w_watch, until: M.s3 - 0.1, color: '#29e6ff'};
  } else if (t < M.s4) {
    // 3 — fixed camera: two steps, then a compressed third that opens the gap
    extO = 0;
    const g = smooth(ramp(t, M.w_separate, M.w_outer + 0.4));
    Object.assign(cut, {collar: 1, markers: 1, guide: 1 - 0.4 * g, shear: steps(t, M.s3 + 0.5, 2, 1.6, 0.2) + steps(t, M.w_enough - 0.2, 1, 0.9, 0.22) + 0.12 * g, gap: g, cam: CUT_A});
    label = {txt: 'A TINY GAP|OPENS', at: M.w_outer + 0.35, until: M.s4 - 0.05, color: O.YELLOW};
  } else if (t < M.s5) {
    // 4 — same angle, closer: the empty gap, then fluid from nearby tissue
    extO = 0;
    const f = smooth(ramp(t, M.w_fluid, M.w_clear + 1.2));
    const z = smooth(ramp(t, M.s4, M.s4 + 1.0));
    Object.assign(cut, {collar: 1 - z, markers: 1, guide: 0.6, shear: 0.12, gap: 1, fill: 0.6 * f, dome: 0.15 * f, drops: smooth(ramp(t, M.w_fluid - 0.2, M.w_fluid + 0.4)), cam: mixCam(CUT_A, CUT_A_CLOSE, z)});
    label = {txt: 'FLUID FROM|NEARBY TISSUE', at: M.w_fluid, until: M.s5 - 0.05, color: '#86dcff'};
  } else if (t < M.s6) {
    // 5 — side view, the dome rises; then pull out to the heel from scene 1
    const f = smooth(ramp(t, M.s5, M.w_rises + 0.8));
    const side = smooth(ramp(t, M.s5 - 0.2, M.s5 + 1.2));
    Object.assign(cut, {markers: 1 - side, guide: 0, shear: 0.12, gap: 1, fill: 0.6 + 0.4 * f, dome: 0.15 + 0.85 * f, drops: 1 - f, cam: mixCam(CUT_A_CLOSE, CUT_SIDE, side)});
    const out = smooth(ramp(t, M.w_outside - 0.5, M.w_outside + 0.3));
    extO = out;
    ext.cam = mixCam(DIVE, CLOSE, smooth(ramp(t, M.w_outside - 0.5, M.w_outside + 1.4)));
    label = {txt: 'THE BLISTER|RISES', at: M.s5 + 0.3, until: M.s6 - 0.1, color: O.YELLOW};
  } else {
    // 6 — replay on the same fixed cutaway: SHIFT, GAP, FILL; last second back to the first frame
    const g = smooth(ramp(t, M.w_gap2 - 0.1, M.w_gap2 + 0.6));
    const f = smooth(ramp(t, M.w_fluid2 - 0.1, M.w_bubble2));
    const inn = smooth(ramp(t, M.s6, M.s6 + 0.5));
    extO = 1 - inn;
    Object.assign(cut, {markers: 1, guide: 1 - g * 0.5, shear: steps(t, M.w_shift - 0.2, 1, 0.9, 0.2) + 0.12 * g, gap: g, fill: f, dome: f, drops: f > 0 && f < 0.95 ? 1 : 0, cam: CUT_A});
    const back = smooth(ramp(t, M.total - 1.15, M.total - 0.75));
    extO = Math.max(extO, back);
    ext.cam = CLOSE;
    ext.key = -0.4; // matches frame 1 so the loop is seamless
    if (t < M.w_gap2 - 0.05) label = {txt: 'SHIFT', at: M.w_shift - 0.05, until: M.w_gap2 - 0.05, color: '#29e6ff'};
    else if (t < M.w_fluid2 - 0.05) label = {txt: 'GAP', at: M.w_gap2 - 0.05, until: M.w_fluid2 - 0.05, color: O.YELLOW};
    else label = {txt: 'FILL', at: M.w_fluid2 - 0.05, until: M.total - 1.2, color: '#86dcff'};
  }
  if (wide) extO = 1;
  // a soft flash on the dive-in and the pull-out
  flash = Math.max(Math.exp(-Math.abs(t - (M.s2 - 0.35)) * 9), Math.exp(-Math.abs(t - M.w_outside) * 9)) * 0.35;
  return {ext, cut, extO, label, rewind, flash};
};

// ---------- captions: max two lines ----------
type Wd = {w: string; a: number; b: number};
const CHUNKS: {words: Wd[]; a: number; b: number}[] = (() => {
  const out: {words: Wd[]; a: number; b: number}[] = [];
  let cur: Wd[] = [];
  (W as Array<[number, number, string]>).forEach(([a, b, w], i, arr) => {
    cur.push({w, a, b});
    const len = cur.reduce((s, x) => s + x.w.length + 1, 0);
    const next = arr[i + 1];
    if (/[.?!]$/.test(w) || len > 26 || !next || next[0] - b > 0.45 || (/,$/.test(w) && len > 12)) {
      out.push({words: cur, a: cur[0].a, b: cur[cur.length - 1].b});
      cur = [];
    }
  });
  return out;
})();
const Captions: React.FC<{t: number; top: number; left: number; right: number; size: number}> = ({t, top, left, right, size}) => {
  const i = CHUNKS.findIndex((c, k) => t >= c.a - 0.05 && t < Math.min(c.b + 0.35, CHUNKS[k + 1] ? CHUNKS[k + 1].a - 0.05 : c.b + 0.6));
  if (i < 0) return null;
  const c = CHUNKS[i];
  if (c.words[0].w === 'Where' && c.a < 4) return null;
  const enter = backOut(clamp((t - c.a + 0.05) / 0.16));
  return (
    <div style={{position: 'absolute', top, left, right, display: 'flex', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', maxWidth: '100%', transform: `scale(${0.85 + 0.15 * enter})`, opacity: clamp(enter)}}>
        {c.words.map((w, k) => {
          const on = t >= w.a - 0.03 && t < (c.words[k + 1] ? c.words[k + 1].a - 0.03 : w.b + 0.1);
          return (
            <span key={k} style={{fontFamily: HEAVY, fontWeight: 900, fontSize: size, lineHeight: `${size * 1.2}px`, color: on ? O.YELLOW : '#fff', WebkitTextStroke: `${size * 0.11}px #000`, paintOrder: 'stroke fill', textShadow: '0 5px 0 rgba(0,0,0,.65)', marginRight: size * 0.28, display: 'inline-block'}}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Label: React.FC<{t: number; l: Frame['label']; top: number; left: number; right: number; size: number}> = ({t, l, top, left, right, size}) => {
  if (!l) return null;
  const o = clamp((t - l.at + 0.05) / 0.15) * (1 - clamp((t - l.until) / 0.2));
  if (o <= 0) return null;
  const p = backOut(clamp((t - l.at + 0.05) / 0.3));
  return (
    <div style={{position: 'absolute', top, left, right, textAlign: 'center', opacity: o}}>
      {l.txt.split('|').map((line, i) => (
        <div key={i} style={{fontFamily: DISPLAY, fontSize: size, lineHeight: `${size * 1.08}px`, color: i === 0 ? '#fff' : l.color, transform: `scale(${p})`, WebkitTextStroke: `${size * 0.045}px #000`, paintOrder: 'stroke fill', textShadow: `0 0 30px ${l.color}66, 0 7px 0 rgba(0,0,0,.6)`}}>{line}</div>
      ))}
    </div>
  );
};

const Rewind: React.FC<{k: number; w: number; h: number}> = ({k, w, h}) => {
  if (k <= 0.01) return null;
  return (
    <AbsoluteFill style={{opacity: k}}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0px, rgba(255,255,255,.07) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 6px)'}} />
      <div style={{position: 'absolute', left: w * 0.08, top: h * 0.08, fontFamily: HEAVY, fontWeight: 900, fontSize: Math.min(w, h) * 0.07, color: '#fff', textShadow: '0 0 20px #29e6ff'}}>◀◀ REWIND</div>
    </AbsoluteFill>
  );
};

const BG = 'radial-gradient(ellipse at 50% 42%, #14335f 0%, #081a36 55%, #030a18 100%)';

const ExtView: React.FC<{f: Frame; w: number; h: number; dx?: number}> = ({f, w, h, dx = 0}) => (
  <ThreeCanvas width={w} height={h} style={{position: 'absolute', left: dx, top: 0}} camera={{fov: 30, near: 0.001, far: 10, position: [0, 0.1, 1]}} gl={{antialias: true, alpha: true}}>
    <CameraRig pos={f.ext.cam.pos} target={f.ext.cam.t} fov={f.ext.cam.fov} />
    <Heel s={f.ext} />
  </ThreeCanvas>
);
const CutView: React.FC<{f: Frame; w: number; h: number; dx?: number}> = ({f, w, h, dx = 0}) => (
  <ThreeCanvas width={w} height={h} style={{position: 'absolute', left: dx, top: 0}} camera={{fov: 30, near: 0.01, far: 50, position: [0, 0.6, 5]}} gl={{antialias: true, alpha: true}}>
    <CameraRig pos={f.cut.cam.pos} target={f.cut.cam.t} fov={f.cut.cam.fov} />
    <Cut s={f.cut} />
  </ThreeCanvas>
);

export const BlisterShort: React.FC<{layout: '9x16' | '4x5' | '16x9'}> = ({layout}) => {
  const t = useCurrentFrame() / FPS;
  const {width: w, height: h} = useVideoConfig();
  const wide = layout === '16x9';
  const f = stateAt(t, wide);
  const brand = (
    <div style={{position: 'absolute', left: 0, right: wide ? 0 : 120, top: wide ? 24 : 40, textAlign: 'center', fontFamily: DISPLAY, fontSize: wide ? 34 : 38, color: '#fff', letterSpacing: 2, textShadow: '0 0 14px rgba(80,180,255,.7), 0 3px 0 #000'}}>
      FACTOMIND <span style={{color: O.YELLOW}}>3D</span>
    </div>
  );
  if (wide) {
    const half = w / 2;
    return (
      <AbsoluteFill style={{background: BG}}>
        <O.Fonts />
        <ExtView f={f} w={half} h={h} />
        <CutView f={f} w={half} h={h} dx={half} />
        <div style={{position: 'absolute', left: half - 2, top: 90, width: 4, height: h - 180, background: 'linear-gradient(180deg, rgba(41,230,255,0), rgba(41,230,255,.7), rgba(41,230,255,0))'}} />
        <div style={{position: 'absolute', left: 40, top: 80, fontFamily: HEAVY, fontWeight: 900, fontSize: 30, color: '#cfe8ff'}}>OUTSIDE</div>
        <div style={{position: 'absolute', left: half + 40, top: 80, fontFamily: HEAVY, fontWeight: 900, fontSize: 30, color: '#cfe8ff'}}>SAME SPOT, INSIDE</div>
        <Label t={t} l={f.label} top={150} left={half} right={0} size={78} />
        <Rewind k={f.rewind} w={half} h={h} />
        <AbsoluteFill style={{background: '#fff', opacity: f.flash * 0.6, mixBlendMode: 'screen'}} />
        <Captions t={t} top={h - 190} left={160} right={160} size={50} />
        {brand}
        <Audio src={staticFile('blister/mix.wav')} />
      </AbsoluteFill>
    );
  }
  const tall = layout === '9x16';
  // subject sits left of centre in 9x16 (clear of the Shorts buttons); centred in 4x5
  const shift = tall ? -55 : 0;
  const lab = f.label && layout === '4x5' && f.label.txt.startsWith('WHERE DID') ? {...f.label, txt: "WHAT'S|INSIDE?"} : f.label;
  return (
    <AbsoluteFill style={{background: BG}}>
      <O.Fonts />
      {f.extO < 0.999 ? <CutView f={f} w={w} h={h} dx={shift} /> : null}
      {f.extO > 0.001 ? (
        <AbsoluteFill style={{opacity: f.extO}}>
          <AbsoluteFill style={{background: BG}} />
          <ExtView f={f} w={w} h={h} dx={shift} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)'}} />
      <Rewind k={f.rewind} w={w} h={h} />
      <AbsoluteFill style={{background: '#fff', opacity: f.flash, mixBlendMode: 'screen'}} />
      <Label t={t} l={lab} top={tall ? 200 : 95} left={tall ? 40 : 40} right={tall ? 150 : 40} size={tall ? 104 : 92} />
      <Captions t={t} top={tall ? 1290 : 1110} left={tall ? 50 : 60} right={tall ? 190 : 60} size={tall ? 58 : 52} />
      {brand}
      <Audio src={staticFile('blister/mix.wav')} />
    </AbsoluteFill>
  );
};
