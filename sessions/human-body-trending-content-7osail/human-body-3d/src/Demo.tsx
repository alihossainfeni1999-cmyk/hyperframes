import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BodyState, CameraRig, Environment} from './three/Body';
import {RealBody, LOOK} from './three/RealBody';
import * as O from './Overlays';

const CHUNKS_CACHE: {v: any} = {v: null};

export const DEMO_SECONDS = 78.5;
const FPS = 30;

// ---------- helpers ----------
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);
const win = (t: number, a: number, b: number, f = 0.4) => smooth(ramp(t, a, a + f)) * (1 - smooth(ramp(t, b - f, b)));
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

// ---------- timeline (absolute seconds) ----------
const S2 = 39.7; // offset: s02 file time + S2 = absolute
const HORN = 48.25;
const FREEZE = 70.0;

const CAPTIONS: Array<[number, number, string]> = [
  [1.6, 5.5, 'Right now, you are living inside the most complex machine in the known universe.'],
  [6.3, 9.1, 'It is running thousands of processes at the same time,'],
  [10.0, 12.2, 'it is repairing itself while you watch this,'],
  [13.0, 15.8, 'and almost all of it is happening without you noticing.'],
  [16.7, 20.8, 'Most videos about the human body treat it like a box of separate parts.'],
  [21.8, 22.4, 'A heart here.'],
  [23.2, 23.8, 'A brain there.'],
  [24.6, 26.9, 'But that is not how your body actually works.'],
  [27.6, 28.4, 'In the next twenty minutes,'],
  [29.1, 31.2, 'we are going to take the whole thing apart,'],
  [32.1, 33.2, 'system by system,'],
  [33.9, 35.1, 'and then put it back together,'],
  [35.8, 38.7, 'so you can see how every piece talks to every other piece,'],
  [39.5, 40.9, 'every single second.'],
  [2.73 + S2, 4.33 + S2, "Let's start with a single moment."],
  [4.78 + S2, 7.52 + S2, 'You are crossing a street.'],
  [8.02 + S2, 10.68 + S2, 'A car horn blasts right next to you.'],
  [11.02 + S2, 13.6 + S2, 'Before you have even had a conscious thought,'],
  [13.92 + S2, 15.46 + S2, 'your heart is already beating faster,'],
  [15.85 + S2, 17.21 + S2, 'your pupils have widened,'],
  [17.51 + S2, 19.38 + S2, 'your breathing has changed,'],
  [19.72 + S2, 21.44 + S2, 'sugar is pouring into your blood,'],
  [21.9 + S2, 24.76 + S2, 'and your muscles are ready to jump.'],
  [25.44 + S2, 28.0 + S2, 'All of that happens in well under a second.'],
  [28.37 + S2, 29.89 + S2, 'To understand how that is even possible,'],
  [30.25 + S2, 31.41 + S2, 'we need to freeze time, and zoom in.'],
];
// end padding of each caption (keep on screen until shortly after phrase)
const capHold = 0.45;

const VITALS = [
  {t: 13.92 + S2, k: 'HEART RATE', from: '72', to: '128 BPM', c: '#ff4d6d'},
  {t: 15.85 + S2, k: 'PUPILS', from: '3 mm', to: '7 mm', c: '#7cf0ff'},
  {t: 17.51 + S2, k: 'BREATHING', from: '14', to: '26 /min', c: '#38e1ff'},
  {t: 19.72 + S2, k: 'BLOOD GLUCOSE', from: 'NORMAL', to: 'RISING', c: '#ffd34d'},
  {t: 21.9 + S2, k: 'MUSCLES', from: 'RELAXED', to: 'PRIMED', c: '#ff9a3d'},
];

const SYSTEMS: Array<[number, string, string, string]> = [
  [29.1, 'CIRCULATORY', '#ff4d6d', 'heart'],
  [29.9, 'RESPIRATORY', '#38e1ff', 'lung'],
  [30.7, 'NERVOUS', '#ff7ac8', 'brain'],
  [31.5, 'DIGESTIVE', '#ffb347', 'gut'],
  [32.3, 'FILTERS', '#c77dff', 'kidney'],
  [33.1, 'METABOLIC', '#ff6b3d', 'liver'],
];

// simulation speed (1 = normal, 0 = frozen)
const simSpeed = (t: number) => 1 - smooth(ramp(t, FREEZE - 0.2, FREEZE + 0.6));
const bpm = (t: number) => lerp(66, 128, smooth(ramp(t, 13.9 + S2, 16 + S2)));
const brpm = (t: number) => lerp(13, 26, smooth(ramp(t, 17.5 + S2, 19.5 + S2)));

const integrate = (t: number, f: (x: number) => number) => {
  let acc = 0;
  const dt = 1 / FPS;
  for (let x = 0; x < t; x += dt) acc += f(x) * simSpeed(x) * dt;
  return acc;
};

// camera keyframes: [t, radius, angle, targetY, targetX, camY]
const KEYS: Array<[number, number, number, number, number, number]> = [
  [0, 5.4, 0.15, 1.0, -0.55, 1.25],
  [6, 4.4, 0.3, 1.0, -0.5, 1.2],
  [16.5, 4.2, 0.45, 1.0, -0.5, 1.2],
  [20.5, 4.9, 0.55, 1.05, -0.6, 1.3],
  [25.4, 4.9, 0.6, 1.05, -0.6, 1.3],
  [33.6, 4.8, 0.7, 1.05, -0.6, 1.3],
  [36.0, 4.0, 0.8, 1.0, -0.5, 1.2],
  [41.5, 3.9, 0.9, 1.0, -0.5, 1.15],
  [43.0, 4.6, 0.55, 0.95, -0.45, 1.05],
  [47.6, 4.4, 0.5, 0.95, -0.45, 1.05],
  [53.4, 3.9, 0.35, 1.05, -0.45, 1.15],
  [54.6, 1.5, 0.25, 1.25, -0.15, 1.3],
  [55.7, 1.5, 0.2, 1.25, -0.15, 1.3],
  [56.4, 1.1, 0.12, 1.56, -0.12, 1.6],
  [57.3, 1.1, 0.08, 1.56, -0.12, 1.6],
  [58.2, 2.3, 0.0, 1.28, -0.2, 1.33],
  [59.6, 2.3, -0.1, 1.28, -0.2, 1.33],
  [60.8, 3.7, -0.2, 1.0, -0.45, 1.15],
  [62.3, 3.4, -0.3, 0.95, -0.45, 1.1],
  [66.0, 3.8, -0.35, 1.0, -0.5, 1.15],
  [70.6, 3.8, -0.4, 1.05, -0.5, 1.2],
  [74.0, 0.35, -0.4, 1.24, 0.02, 1.25],
  [75, 0.3, -0.4, 1.24, 0.02, 1.25],
];

const camAt = (t: number) => {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const x = smooth(ramp(t, a[0], b[0]));
  const r = lerp(a[1], b[1], x) * 0.8;
  const ang = lerp(a[2], b[2], x) + Math.sin(t * 0.15) * 0.04;
  const ty = lerp(a[3], b[3], x);
  const tx = lerp(a[4], b[4], x);
  const cy = lerp(a[5], b[5], x);
  // horn shake
  const sh = win(t, HORN, HORN + 0.9, 0.05) * 0.03;
  const shx = Math.sin(t * 90) * sh;
  const shy = Math.cos(t * 77) * sh;
  // lateral offset rotates with view so body sits right-of-centre
  let pos: [number, number, number] = [Math.sin(ang) * r + tx * Math.cos(ang) + shx, cy + shy, Math.cos(ang) * r - tx * Math.sin(ang)];
  let target: [number, number, number] = [tx * Math.cos(ang), ty, -tx * Math.sin(ang)];
  // focus shots on the exploded heart / brain
  const foci: Array<[number, number, [number, number, number], number, number, number]> = [
    [21.45, 23.15, [0.472, 1.331, 0.446], 0.95, 0.95, -0.25],
    [23.0, 24.75, [0, 1.879, -0.005], 0.85, 0.45, -0.22],
  ];
  for (const [a, b, c, fr, fa, off] of foci) {
    const w = win(t, a, b, 0.55);
    if (w <= 0) continue;
    const fang = fa + (t - a) * 0.05;
    const fp: [number, number, number] = [c[0] + Math.sin(fang) * fr + off * Math.cos(fang), c[1] + 0.05, c[2] + Math.cos(fang) * fr - off * Math.sin(fang)];
    const ft: [number, number, number] = [c[0] + off * Math.cos(fang), c[1], c[2] - off * Math.sin(fang)];
    pos = pos.map((v, i) => lerp(v, fp[i], w)) as any;
    target = target.map((v, i) => lerp(v, ft[i], w)) as any;
  }
  return {pos, target};
};

// ---------- overlay UI ----------
const font = '"Inter", "Helvetica Neue", Arial, sans-serif';

const Caption: React.FC<{t: number}> = ({t}) => {
  const c = CAPTIONS.find(([a, b]) => t >= a - 0.1 && t <= b + capHold);
  if (!c) return null;
  const o = win(t, c[0] - 0.1, c[1] + capHold, 0.15);
  return (
    <div style={{position: 'absolute', bottom: 70, width: '100%', display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{fontFamily: font, fontSize: 40, fontWeight: 600, color: '#fff', background: 'rgba(3,10,22,0.62)', padding: '12px 26px', borderRadius: 12, maxWidth: 1640, textAlign: 'center', letterSpacing: 0.2, textShadow: '0 2px 8px rgba(0,0,0,0.6)'}}>
        {c[2]}
      </div>
    </div>
  );
};

const Title: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 1.4, 15.8, 0.8);
  if (o <= 0) return null;
  const y = (1 - smooth(ramp(t, 1.4, 3))) * 30;
  return (
    <div style={{position: 'absolute', left: 120, top: 300, opacity: o, transform: `translateY(${y}px)`, fontFamily: font}}>
      <div style={{fontSize: 22, letterSpacing: 8, color: '#5fd3ff', fontWeight: 600}}>A 20-MINUTE JOURNEY</div>
      <div style={{fontSize: 104, lineHeight: 1.0, fontWeight: 800, color: '#fff', marginTop: 16, textShadow: '0 0 40px rgba(60,180,255,0.45)'}}>
        THE ENTIRE
        <br />
        HUMAN BODY
      </div>
      <div style={{width: 120 * smooth(ramp(t, 2.5, 4)), height: 4, background: '#38e1ff', marginTop: 26, boxShadow: '0 0 18px #38e1ff'}} />
      <div style={{fontSize: 30, color: '#cfe9ff', marginTop: 22, fontWeight: 400}}>How every system works together</div>
    </div>
  );
};

const Chip: React.FC<{t: number; a: number; b: number; label: string; color: string; sub?: string}> = ({t, a, b, label, color, sub}) => {
  const o = win(t, a, b, 0.25);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 120, top: 380, opacity: o, fontFamily: font, transform: `translateX(${(1 - o) * -30}px)`}}>
      <div style={{fontSize: 20, letterSpacing: 6, color, fontWeight: 700}}>● ORGAN</div>
      <div style={{fontSize: 88, fontWeight: 800, color: '#fff', textShadow: `0 0 30px ${color}`}}>{label}</div>
      {sub ? <div style={{fontSize: 28, color: '#cfe9ff'}}>{sub}</div> : null}
    </div>
  );
};

const Systems: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 28.8, 36.2, 0.4);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 120, top: 260, opacity: o, fontFamily: font}}>
      <div style={{fontSize: 22, letterSpacing: 6, color: '#5fd3ff', fontWeight: 700, marginBottom: 18}}>SYSTEM BY SYSTEM</div>
      {SYSTEMS.map(([st, name, c], i) => {
        const a = smooth(ramp(t, st, st + 0.35));
        const active = t >= st && t < (SYSTEMS[i + 1]?.[0] ?? 34);
        return (
          <div key={name} style={{opacity: a, transform: `translateX(${(1 - a) * -24}px)`, display: 'flex', alignItems: 'center', margin: '10px 0'}}>
            <div style={{width: 14, height: 14, borderRadius: 7, background: c, boxShadow: `0 0 14px ${c}`, marginRight: 18}} />
            <div style={{fontSize: active ? 46 : 38, fontWeight: 700, color: active ? '#fff' : 'rgba(220,240,255,0.7)'}}>{name}</div>
          </div>
        );
      })}
    </div>
  );
};

const Hud: React.FC<{t: number; sim: number}> = ({t, sim}) => {
  const o = win(t, HORN + 0.6, 73.4, 0.4);
  if (o <= 0) return null;
  // slow-motion clock: 0.5 s of real body-time stretched over the narration
  const ms = clamp(((t - HORN) / (FREEZE - HORN)) * 0.48, 0, 0.48);
  const frozen = t > FREEZE;
  return (
    <div style={{position: 'absolute', left: 110, top: 200, opacity: o, fontFamily: font, width: 560}}>
      <div style={{fontSize: 20, letterSpacing: 6, color: '#ff6b6b', fontWeight: 700}}>● STRESS RESPONSE</div>
      <div style={{fontSize: 96, fontWeight: 800, color: frozen ? '#9fe8ff' : '#fff', fontVariantNumeric: 'tabular-nums', marginTop: 4}}>
        T+{ms.toFixed(3)}s
      </div>
      <div style={{fontSize: 22, color: '#9fc6e6', marginBottom: 24}}>{frozen ? 'TIME FROZEN' : 'SLOW MOTION · REAL TIME < 1 SECOND'}</div>
      {VITALS.map((v) => {
        const a = smooth(ramp(t, v.t, v.t + 0.35));
        if (a <= 0) return null;
        const flip = ramp(t, v.t + 0.3, v.t + 1.0) > 0.5;
        return (
          <div key={v.k} style={{opacity: a, transform: `translateX(${(1 - a) * -24}px)`, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid rgba(120,190,255,0.25)', padding: '12px 0'}}>
            <div style={{fontSize: 24, letterSpacing: 3, color: v.c, fontWeight: 700}}>{v.k}</div>
            <div style={{fontSize: 34, fontWeight: 700, color: '#fff'}}>
              <span style={{color: 'rgba(255,255,255,0.45)', fontSize: 26}}>{v.from} → </span>
              {countVal(v.from, v.to, ramp(t, v.t + 0.3, v.t + 1.4), flip)}
            </div>
          </div>
        );
      })}
      {t > 25.4 + S2 ? (
        <div style={{marginTop: 26, fontSize: 30, fontWeight: 700, color: '#ffd34d', opacity: smooth(ramp(t, 25.4 + S2, 25.9 + S2))}}>ALL IN WELL UNDER ONE SECOND</div>
      ) : null}
      <div style={{display: 'none'}}>{sim}</div>
    </div>
  );
};

const countVal = (from: string, to: string, p: number, flip: boolean) => {
  const a = parseFloat(from), m = to.match(/^([\d.]+)(.*)$/);
  if (!isNaN(a) && m) {
    const b = parseFloat(m[1]);
    return `${Math.round(a + (b - a) * smooth(p))}${p > 0 ? m[2] : ''}`;
  }
  return flip ? to : from;
};

const Tag: React.FC<{t: number; a: number; b: number; small: string; big: string}> = ({t, a, b, small, big}) => {
  const o = win(t, a, b, 0.4);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 120, top: 360, opacity: o, fontFamily: font}}>
      <div style={{fontSize: 22, letterSpacing: 8, color: '#5fd3ff', fontWeight: 700}}>{small}</div>
      <div style={{fontSize: 92, fontWeight: 800, color: '#fff', textShadow: '0 0 30px rgba(60,180,255,0.5)'}}>{big}</div>
    </div>
  );
};

// ---------- main ----------
export const Demo: React.FC = () => {
  LOOK.mode = 'xray';
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const sim = integrate(t, () => 1);
  const heartPhase = integrate(t, (x) => bpm(x) / 60);
  const breathPhase = integrate(t, (x) => brpm(x) / 60);

  const explode = smooth(ramp(t, 17.0, 20.3)) * (1 - smooth(ramp(t, 33.9, 35.6)));
  const sysHl = (key: string) => {
    const s = SYSTEMS.find((q) => q[3] === key);
    if (!s) return 0;
    const i = SYSTEMS.indexOf(s);
    const end = SYSTEMS[i + 1]?.[0] ?? 34;
    return win(t, s[0], end + 0.2, 0.25);
  };
  const state: BodyState = {
    reveal: lerp(-0.05, 1.7, smooth(ramp(t, 0.2, 4.2))) + (t > 4.3 ? 10 : 0),
    explode,
    heartPhase,
    breathPhase,
    flowTime: sim * 0.45 * (1 + 0.8 * smooth(ramp(t, 13.9 + S2, 16 + S2))),
    sugar: smooth(ramp(t, 19.72 + S2, 21.2 + S2)),
    muscle: smooth(ramp(t, 21.9 + S2, 23.0 + S2)) + win(t, 35.8, 40.4, 0.4) * 0.35,
    hl: {
      heart: Math.max(win(t, 21.7, 23.1, 0.25), win(t, 54.4, 55.9, 0.3), sysHl('heart')),
      brain: Math.max(win(t, 23.1, 24.6, 0.25), win(t, 56.2, 57.4, 0.3), sysHl('brain')),
      lung: Math.max(win(t, 57.6, 59.6, 0.3), sysHl('lung')),
      gut: sysHl('gut'),
      kidney: sysHl('kidney'),
      liver: Math.max(sysHl('liver'), win(t, 59.7, 61.3, 0.3) * 0.7),
      stomach: sysHl('gut'),
    },
    dim: Math.max(win(t, 21.6, 24.7, 0.3), win(t, 28.9, 34.1, 0.4) * 0.8, win(t, 54.3, 59.8, 0.4) * 0.6),
    head: win(t, 56.0, 57.6, 0.3),
    spin: 0,
    cells: win(t, 3.5, 73.6, 1.2) * 0.85,
  };

  const {pos, target} = camAt(t);
  const e = smooth(explode);
  const P = (p: [number, number, number]) => O.project(p, pos, target, 35);
  const heartP = P([0.022 + 0.45 * e, 1.251 + 0.08 * e, 0.026 + 0.42 * e]);
  const brainP = P([0, 1.579 + 0.3 * e, -0.005]);
  const eyeP = P([0.0, 1.545, 0.07]);
  const lungP = P([0.09, 1.3, 0.02]);
  const liverP = P([-0.04, 1.13, 0.05]);
  if (!CHUNKS_CACHE.v) CHUNKS_CACHE.v = O.buildChunks(CAPTIONS);
  const flash = win(t, HORN, HORN + 0.7, 0.05);
  const freeze = smooth(ramp(t, FREEZE - 0.2, FREEZE + 0.6));
  const endFade = smooth(ramp(t, 73.6, 74.6));
  const startFade = 1 - smooth(ramp(t, 0, 1.0));

  // heartbeat SFX times (from heart phase crossings) during the stress section
  const beats: number[] = [];
  {
    let acc = 0;
    let last = 0;
    const dt = 1 / FPS;
    for (let x = 0; x < DEMO_SECONDS; x += dt) {
      acc += (bpm(x) / 60) * simSpeed(x) * dt;
      if (Math.floor(acc) > last) {
        last = Math.floor(acc);
        if (x > 53.8 && x < FREEZE) beats.push(x);
      }
    }
  }

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 45%, #0b2a4a 0%, #061527 45%, #02070f 100%)'}}>
      <ThreeCanvas width={1920} height={1080} camera={{fov: 35, near: 0.02, far: 100, position: [0, 1.2, 5]}} gl={{antialias: true, alpha: true}}>
        <CameraRig pos={pos} target={target} fov={35} />
        <Environment t={sim} road={win(t, 44.3, 69.5, 0.6)} horn={t >= HORN ? 1 : 0} hornAge={Math.max(0, t - HORN)} tint={freeze} />
        <RealBody s={state} />
      </ThreeCanvas>

      {/* horn flash + vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 80% 40%, rgba(255,40,40,${0.35 * flash}) 0%, rgba(255,0,0,${0.12 * flash}) 60%, rgba(0,0,0,0) 100%)`}} />
      {/* freeze tint */}
      <AbsoluteFill style={{background: `rgba(120,220,255,${0.08 * freeze})`, mixBlendMode: 'screen'}} />
      {freeze > 0 ? (
        <AbsoluteFill style={{border: `${6 * freeze}px solid rgba(140,230,255,${0.5 * freeze})`, boxSizing: 'border-box'}} />
      ) : null}

      <O.Fonts />
      <O.HudFrame t={t} />
      <O.KineticTitle t={t} />
      <O.Callout t={t} a={21.75} b={23.1} x={heartP.x} y={heartP.y} label="HEART" sub="here..." color="#ff3b4a" side={-1} r={110} />
      <O.Callout t={t} a={23.15} b={24.7} x={brainP.x} y={brainP.y} label="BRAIN" sub="...there" color="#ff7ac8" side={-1} r={110} />
      <O.Callout t={t} a={54.5} b={55.9} x={heartP.x} y={heartP.y} label="HEART" sub="beating faster" color="#ff3b4a" side={1} r={60} />
      <O.Callout t={t} a={56.0} b={57.4} x={eyeP.x} y={eyeP.y} label="PUPILS" sub="widen" color="#7cf0ff" side={1} r={55} />
      <O.Callout t={t} a={57.6} b={59.6} x={lungP.x} y={lungP.y} label="LUNGS" sub="faster breathing" color="#38e1ff" side={1} r={80} />
      <O.Callout t={t} a={59.8} b={61.6} x={liverP.x} y={liverP.y} label="LIVER" sub="releases sugar" color="#FFD400" side={1} r={60} />
      <Systems t={t} />
      <Tag t={t} a={42.2} b={47.6} small="CHAPTER 0" big="ONE MOMENT" />
      <Hud t={t} sim={sim} />
      <O.KineticCaption t={t} chunks={CHUNKS_CACHE.v} />
      <O.Slam t={t} a={47.95} b={49.0} text="BEEEP!" color="#FF3B4A" />
      <O.Slam t={t} a={70.0} b={71.3} text="TIME FROZEN" color="#9fe8ff" top={70} />
      <O.Watermark t={t} />

      <div style={{position: 'absolute', right: 40, bottom: 18, fontFamily: font, fontSize: 14, color: 'rgba(160,200,230,0.45)'}}>3D anatomy: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 JP</div>

      <AbsoluteFill style={{background: '#000', opacity: Math.max(startFade, endFade * 0.0)}} />
      <AbsoluteFill style={{background: '#eaf8ff', opacity: endFade * 0.9}} />
      <O.Outro t={t} start={74.4} />

      {/* audio */}
      <Audio src={staticFile('sfx/pad.wav')} volume={(f) => 0.22 * (1 - smooth(ramp(f / FPS, FREEZE, FREEZE + 1.5))) + 0.08} />
      <Sequence from={Math.round(0.5 * FPS)}>
        <Audio src={staticFile('vo/s01.mp3')} />
      </Sequence>
      <Sequence from={Math.round((S2 + 2.1) * FPS)}>
        <Audio src={staticFile('vo/s02.mp3')} startFrom={Math.round(2.1 * FPS)} />
      </Sequence>
      <Sequence from={Math.round(16.8 * FPS)} durationInFrames={60}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
      </Sequence>
      <Sequence from={Math.round(33.6 * FPS)} durationInFrames={60}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={Math.round(HORN * FPS)} durationInFrames={40}>
        <Audio src={staticFile('sfx/horn.wav')} volume={0.5} />
      </Sequence>
      {beats.map((b, i) => (
        <Sequence key={i} from={Math.round(b * FPS)} durationInFrames={20}>
          <Audio src={staticFile('sfx/beat.wav')} volume={0.32} />
        </Sequence>
      ))}
      <Sequence from={Math.round((FREEZE - 0.1) * FPS)} durationInFrames={60}>
        <Audio src={staticFile('sfx/freeze.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={Math.round(72.6 * FPS)} durationInFrames={60}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------- reused by the full documentary's opening (scene 1) ----------
export const demoCamAt = camAt;
export const DemoSystems = Systems;
export const DemoHud = Hud;
export const DemoTitle = Title;
export const DEMO_FREEZE = FREEZE;
export const demoOpeningState = (t: number) => {
  const explode = smooth(ramp(t, 17.0, 20.3)) * (1 - smooth(ramp(t, 33.9, 35.6)));
  const sysHl = (key: string) => {
    const s = SYSTEMS.find((q) => q[3] === key);
    if (!s) return 0;
    const i = SYSTEMS.indexOf(s);
    const end = SYSTEMS[i + 1]?.[0] ?? 34;
    return win(t, s[0], end + 0.2, 0.25);
  };
  const hl = {
    heart: Math.max(win(t, 21.7, 23.1, 0.25), win(t, 54.4, 55.9, 0.3), sysHl('heart')),
    brain: Math.max(win(t, 23.1, 24.6, 0.25), win(t, 56.2, 57.4, 0.3), sysHl('brain')),
    lung: Math.max(win(t, 57.6, 59.6, 0.3), sysHl('lung')),
    gut: sysHl('gut'),
    kidney: sysHl('kidney'),
    liver: Math.max(sysHl('liver'), win(t, 59.7, 61.3, 0.3) * 0.7),
    stomach: sysHl('gut'),
  };
  return {
    explode,
    hl,
    dim: Math.max(win(t, 21.6, 24.7, 0.3), win(t, 28.9, 34.1, 0.4) * 0.8, win(t, 54.3, 59.8, 0.4) * 0.6),
    muscle: win(t, 35.8, 40.4, 0.4) * 0.35 + smooth(ramp(t, 21.9 + S2, 23.0 + S2)),
    sugar: smooth(ramp(t, 19.72 + S2, 21.2 + S2)),
    head: win(t, 56.0, 57.6, 0.3),
    road: win(t, 44.3, 69.5, 0.6),
    heartP: (e: number) => [0.022 + 0.45 * e, 1.251 + 0.08 * e, 0.026 + 0.42 * e] as [number, number, number],
    brainP: (e: number) => [0, 1.579 + 0.3 * e, -0.005] as [number, number, number],
  };
};
