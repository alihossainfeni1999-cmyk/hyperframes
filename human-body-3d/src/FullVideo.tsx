import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BodyState, CameraRig, Environment} from './three/Body';
import {RealBody, LOOK} from './three/RealBody';
import * as O from './Overlays';
import TL from './timeline.json';
import WORDS from './words.json';

const FPS = 30;
export const FULL_SECONDS = TL.total;
const {clamp, ramp, smooth, win} = O;
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
type V3 = [number, number, number];

type Scene = (typeof TL.scenes)[number];
const SCENES: Scene[] = TL.scenes;

// ---------- per-visual configuration ----------
type Cam = {t: V3; r: number; ang: number; cy: number; lat: number};
const FULL: Cam = {t: [0, 1.0, 0], r: 3.3, ang: 0.25, cy: 1.15, lat: -0.42};
const CAMS: Record<string, Cam> = {
  heart: {t: [0.02, 1.25, 0.03], r: 1.35, ang: 0.35, cy: 1.3, lat: -0.13},
  lungs: {t: [0, 1.26, 0.01], r: 1.35, ang: 0.2, cy: 1.3, lat: -0.17},
  brain: {t: [0, 1.58, 0], r: 1.0, ang: 0.45, cy: 1.62, lat: -0.11},
  eyes: {t: [0, 1.55, 0.05], r: 0.55, ang: 0.3, cy: 1.57, lat: -0.07},
  gut: {t: [0, 0.97, 0.02], r: 1.3, ang: 0.2, cy: 1.05, lat: -0.16},
  liver: {t: [-0.02, 1.12, 0.02], r: 1.0, ang: -0.3, cy: 1.18, lat: -0.12},
  kidneys: {t: [0, 1.07, -0.03], r: 1.1, ang: 2.9, cy: 1.12, lat: -0.14},
  chest: {t: [0, 1.2, 0], r: 1.9, ang: 0.3, cy: 1.25, lat: -0.25},
  full: FULL,
  wide: {t: [0, 1.0, 0], r: 4.2, ang: 0.6, cy: 1.35, lat: 0},
};
type Cfg = {cam: string; hl?: Record<string, number>; dim?: number; cells?: number; skel?: number; muscle?: number; head?: number; explode?: number; sugar?: number; bpm?: number; flow?: number; spin?: number};
const CFG: Record<string, Cfg> = {
  title: {cam: 'full', cells: 0.6},
  body: {cam: 'full', cells: 0.5},
  cells: {cam: 'full', cells: 1, flow: 1.5},
  dna: {cam: 'chest', cells: 0.6, dim: 0.3},
  chapter: {cam: 'wide', dim: 0.45, cells: 0.4},
  heart: {cam: 'heart', hl: {heart: 1}, dim: 0.6},
  heartbeat: {cam: 'heart', hl: {heart: 1}, dim: 0.7, bpm: 80},
  vessels: {cam: 'full', cells: 1, flow: 2},
  blood: {cam: 'chest', cells: 1, flow: 2.2, hl: {heart: 0.4}},
  lungs: {cam: 'lungs', hl: {lung: 1}, dim: 0.5},
  alveoli: {cam: 'lungs', hl: {lung: 1}, dim: 0.6},
  brain: {cam: 'brain', hl: {brain: 1}, head: 1, dim: 0.5},
  neurons: {cam: 'brain', hl: {brain: 1}, head: 1, dim: 0.5, flow: 2.5},
  brainsleep: {cam: 'brain', hl: {brain: 0.6}, head: 0.4, dim: 0.6},
  gut: {cam: 'gut', hl: {gut: 1, stomach: 1}, dim: 0.5},
  gutbrain: {cam: 'chest', hl: {gut: 1, brain: 0.8}, head: 0.6, dim: 0.4},
  liver: {cam: 'liver', hl: {liver: 1}, dim: 0.6},
  kidneys: {cam: 'kidneys', hl: {kidney: 1}, dim: 0.6},
  skeleton: {cam: 'full', skel: 1, dim: 0.4},
  bone: {cam: 'full', skel: 1, dim: 0.5, cells: 0.6},
  muscle: {cam: 'full', muscle: 1},
  immune: {cam: 'full', cells: 1, flow: 1.6, dim: 0.2},
  memory: {cam: 'chest', cells: 0.8, dim: 0.3},
  skin: {cam: 'full', cells: 0.3},
  eye: {cam: 'eyes', head: 1, dim: 0.5},
  hormones: {cam: 'chest', hl: {kidney: 0.7, brain: 0.5, liver: 0.4}, dim: 0.3, flow: 1.5},
  clock: {cam: 'full', head: 0.6, flow: 0.8},
  stress: {cam: 'chest', hl: {heart: 1, lung: 0.8, liver: 0.6}, sugar: 1, muscle: 0.8, bpm: 125, flow: 2.5},
  integration: {cam: 'full', hl: {heart: 0.7, lung: 0.7, brain: 0.7, gut: 0.7, liver: 0.7, kidney: 0.7}, muscle: 0.5, bpm: 110, flow: 2, cells: 1},
  calm: {cam: 'full', bpm: 62, cells: 0.4},
  finale: {cam: 'full', explode: 0.0, cells: 1, flow: 1.4},
};
const cfgOf = (s: Scene): Cfg => CFG[s.visual] ?? {cam: 'full'};

// organ anchor points for callouts
const ANCHOR: Record<string, V3> = {
  heart: [0.022, 1.251, 0.026], heartbeat: [0.022, 1.251, 0.026], lungs: [0.09, 1.3, 0.02], alveoli: [0.09, 1.3, 0.02],
  brain: [0, 1.6, 0.0], neurons: [0, 1.6, 0], brainsleep: [0, 1.6, 0], gut: [0, 0.95, 0.06], gutbrain: [0, 0.95, 0.06],
  liver: [-0.06, 1.13, 0.05], kidneys: [0.06, 1.07, -0.04], eye: [0.03, 1.545, 0.07], stress: [0.022, 1.251, 0.026],
};
const COLORS: Record<string, string> = {
  heart: '#ff3b4a', heartbeat: '#ff3b4a', lungs: '#38e1ff', alveoli: '#38e1ff', brain: '#ff7ac8', neurons: '#b89cff', brainsleep: '#8fb8ff',
  gut: '#ffb347', gutbrain: '#ffb347', liver: '#ff7a4a', kidneys: '#c77dff', eye: '#7cf0ff', stress: '#ff3b4a',
};

// ---------- timeline helpers ----------
const sceneAt = (t: number) => {
  let i = 0;
  while (i < SCENES.length - 1 && t >= SCENES[i + 1].start - 0.35) i++;
  return i;
};
const camFor = (s: Scene, t: number) => {
  const c = CAMS[cfgOf(s).cam] ?? FULL;
  const local = t - s.start;
  return {...c, ang: c.ang + local * (cfgOf(s).cam === 'wide' ? 0.06 : 0.012)};
};
const camPose = (c: Cam): {pos: V3; target: V3} => {
  const pos: V3 = [c.t[0] + Math.sin(c.ang) * c.r + c.lat * Math.cos(c.ang), c.cy, c.t[2] + Math.cos(c.ang) * c.r - c.lat * Math.sin(c.ang)];
  const target: V3 = [c.t[0] + c.lat * Math.cos(c.ang), c.t[1], c.t[2] - c.lat * Math.sin(c.ang)];
  return {pos, target};
};
const blendCam = (t: number) => {
  const i = sceneAt(t);
  const cur = camFor(SCENES[i], t);
  if (i === 0) {
    // opening: push in from far
    const k = smooth(ramp(t, 0, 6));
    return camPose({...cur, r: lerp(5.2, cur.r, k), ang: cur.ang - 0.25 * (1 - k)});
  }
  const prev = camFor(SCENES[i - 1], t);
  const k = smooth(ramp(t, SCENES[i].start - 0.35, SCENES[i].start + 1.4));
  // ease through a slightly wider arc when switching between close-ups
  const arc = Math.sin(k * Math.PI) * 0.35 * Math.min(1, Math.abs(prev.r - cur.r) + 0.4);
  const c: Cam = {
    t: [lerp(prev.t[0], cur.t[0], k), lerp(prev.t[1], cur.t[1], k), lerp(prev.t[2], cur.t[2], k)],
    r: lerp(prev.r, cur.r, k) + arc,
    ang: lerp(prev.ang, cur.ang, k),
    cy: lerp(prev.cy, cur.cy, k),
    lat: lerp(prev.lat, cur.lat, k),
  };
  const p = camPose(c);
  const k2 = impactAt(t) * 0.025;
  p.pos = [p.pos[0] + Math.sin(t * 83) * k2, p.pos[1] + Math.cos(t * 71) * k2, p.pos[2]] as V3;
  return p;
};
const blendNum = (t: number, f: (c: Cfg) => number) => {
  const i = sceneAt(t);
  const cur = f(cfgOf(SCENES[i]));
  if (i === 0) return cur;
  const k = smooth(ramp(t, SCENES[i].start - 0.35, SCENES[i].start + 1.0));
  return lerp(f(cfgOf(SCENES[i - 1])), cur, k);
};
const HL_KEYS = ['heart', 'lung', 'brain', 'gut', 'stomach', 'liver', 'kidney'];

// heart & breath phase integration (cached per frame step)
const phaseCache: {f: number; heart: number; breath: number; flow: number} = {f: -1, heart: 0, breath: 0, flow: 0};
const phases = (frame: number) => {
  if (phaseCache.f > frame || phaseCache.f < 0) Object.assign(phaseCache, {f: 0, heart: 0, breath: 0, flow: 0});
  while (phaseCache.f < frame) {
    const t = phaseCache.f / FPS;
    phaseCache.heart += blendNum(t, (c) => c.bpm ?? 68) / 60 / FPS;
    phaseCache.breath += (blendNum(t, (c) => (c.bpm ?? 68) > 100 ? 24 : 13)) / 60 / FPS;
    phaseCache.flow += 0.45 * blendNum(t, (c) => c.flow ?? 1) / FPS;
    phaseCache.f++;
  }
  return phaseCache;
};

// captions from Whisper word timings (absolute)
const CAPS: Array<[number, number, string]> = [];
for (const s of SCENES) {
  const ws = (WORDS as Record<string, Array<[number, number, string]>>)[s.id] ?? [];
  for (const [a, b, w] of ws) CAPS.push([s.start + a, s.start + b, w]);
}
const CHUNKS = O.buildChunksFromWords(CAPS);
const wordTime = (id: string, re: RegExp) => {
  const s = SCENES.find((x) => x.id === id)!;
  const w = ((WORDS as any)[id] ?? []).find((x: any) => re.test(x[2]));
  return w ? s.start + w[0] : -100;
};
const HORN1 = wordTime('s02', /^horn/i);
const HORN2 = wordTime('s33', /^horn/i);
const FREEZE = wordTime('s02', /^freeze/i);
const UNFREEZE = wordTime('s32', /^unfreeze/i);
// "hit" moments: title slam, every chapter card, horn & freeze slams
export const IMPACTS: number[] = [1.45, ...SCENES.filter((x) => x.visual === 'chapter').map((x) => x.start - 0.05), HORN1, HORN2, FREEZE, UNFREEZE].filter((x) => x > 0);
const impactAt = (t: number) => {
  let v = 0;
  for (const a of IMPACTS) if (t >= a && t < a + 0.8) v = Math.max(v, Math.exp(-(t - a) * 6));
  return v;
};

// ---------- overlays specific to the long video ----------
const DISPLAY = '"Anton", Impact, sans-serif';
const HEAVY = '"MontserratX", "Arial Black", sans-serif';

const ChapterCard: React.FC<{t: number; s: Scene}> = ({t, s}) => {
  const a = s.start - 0.3;
  const b = s.start + s.dur + 0.6;
  const o = win(t, a, b, 0.35);
  if (o <= 0) return null;
  const p = clamp((t - a) / 0.5);
  const back = 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2);
  const line = smooth(ramp(t, a + 0.2, a + 0.9));
  return (
    <AbsoluteFill style={{opacity: o, alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at center, rgba(2,10,24,0.35) 0%, rgba(2,7,15,0.75) 100%)'}}>
      <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 40, letterSpacing: 16, color: O.YELLOW, transform: `translateY(${(1 - back) * -40}px)`}}>{s.label}</div>
      <div style={{width: 520 * line, height: 5, background: O.RED, margin: '18px 0 10px', boxShadow: `0 0 20px ${O.RED}`}} />
      <div style={{fontFamily: DISPLAY, fontSize: 170, color: '#fff', textTransform: 'uppercase', transform: `scale(${0.6 + 0.4 * back})`, textShadow: '0 0 40px rgba(80,180,255,0.6), 0 10px 0 rgba(0,0,0,0.6)', WebkitTextStroke: '3px rgba(0,0,0,0.4)'}}>{s.sub}</div>
    </AbsoluteFill>
  );
};

const SceneTag: React.FC<{t: number; s: Scene}> = ({t, s}) => {
  if (s.visual === 'chapter' || s.visual === 'title') return null;
  const a = s.start + 0.4;
  const b = Math.min(s.start + 7.5, s.start + s.dur);
  const o = win(t, a, b, 0.35);
  if (o <= 0) return null;
  const p = clamp((t - a) / 0.45);
  return (
    <div style={{position: 'absolute', left: 110, top: 150, opacity: o, transform: `translateX(${(1 - smooth(p)) * -60}px)`}}>
      <div style={{fontFamily: HEAVY, fontWeight: 800, fontSize: 22, letterSpacing: 8, color: '#7fd6ff'}}>● FACTOMIND 3D · BODY SCAN</div>
      <div style={{fontFamily: DISPLAY, fontSize: 96, color: '#fff', lineHeight: '104px', textShadow: '0 0 30px rgba(80,180,255,0.5), 0 6px 0 rgba(0,0,0,0.6)'}}>{s.label}</div>
      <div style={{display: 'inline-block', marginTop: 8, background: O.YELLOW, color: '#000', fontFamily: HEAVY, fontWeight: 900, fontSize: 30, padding: '6px 16px', borderRadius: 8, textTransform: 'uppercase'}}>{s.sub}</div>
    </div>
  );
};

const Helix: React.FC<{t: number; s: Scene}> = ({t, s}) => {
  if (s.visual !== 'dna') return null;
  const o = win(t, s.start + 0.5, s.start + s.dur, 0.6);
  if (o <= 0) return null;
  const n = 26;
  const pts = Array.from({length: n}, (_, i) => {
    const y = 300 + i * 22;
    const ph = i * 0.5 + t * 2.2;
    return {y, x1: 320 + Math.sin(ph) * 90, x2: 320 + Math.sin(ph + Math.PI) * 90, z: Math.cos(ph)};
  });
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o * 0.95}}>
      {pts.map((p, i) => (
        <g key={i}>
          <line x1={p.x1} y1={p.y} x2={p.x2} y2={p.y} stroke={i % 2 ? '#ffd400' : '#38e1ff'} strokeWidth={3} opacity={0.55} />
          <circle cx={p.x1} cy={p.y} r={7 + 3 * p.z} fill="#ff7ac8" />
          <circle cx={p.x2} cy={p.y} r={7 - 3 * p.z} fill="#7cf0ff" />
        </g>
      ))}
    </svg>
  );
};

// ---------- main composition ----------
export const FullVideo: React.FC = () => {
  LOOK.mode = 'xray';
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const i = sceneAt(t);
  const s = SCENES[i];
  const ph = phases(frame);
  const hl: Record<string, number> = {};
  for (const k of HL_KEYS) hl[k] = blendNum(t, (c) => c.hl?.[k] ?? 0) * (0.85 + 0.15 * Math.sin(t * 3));
  const last = SCENES[SCENES.length - 1];
  const finaleExplode = win(t, last.start + 3, last.start + last.dur - 6, 2.5) * 0.8;
  const state: BodyState = {
    reveal: lerp(-0.05, 1.7, smooth(ramp(t, 0.2, 4.2))) + (t > 4.3 ? 10 : 0),
    explode: finaleExplode,
    heartPhase: ph.heart,
    breathPhase: ph.breath,
    flowTime: ph.flow,
    sugar: blendNum(t, (c) => c.sugar ?? 0),
    muscle: blendNum(t, (c) => c.muscle ?? 0),
    hl,
    dim: blendNum(t, (c) => c.dim ?? 0),
    head: blendNum(t, (c) => c.head ?? 0),
    spin: 0,
    cells: blendNum(t, (c) => c.cells ?? 0.35) * 0.85,
    skel: blendNum(t, (c) => c.skel ?? 0),
  };
  const {pos, target} = blendCam(t);
  const anchor = ANCHOR[s.visual];
  const ap = anchor ? O.project(anchor, pos, target, 35) : null;
  const flash = Math.max(win(t, HORN1, HORN1 + 0.6, 0.05), win(t, HORN2, HORN2 + 0.6, 0.05));
  const freeze = win(t, FREEZE, UNFREEZE + 1, 0.5) * 0.6;
  const outroStart = TL.total - 4.6;

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 45%, #0b2a4a 0%, #061527 45%, #02070f 100%)'}}>
      <AbsoluteFill style={{transform: `scale(${1 + 0.045 * impactAt(t)})`}}>
      <O.Fonts />
      <ThreeCanvas width={1920} height={1080} camera={{fov: 35, near: 0.02, far: 100, position: [0, 1.2, 5]}} gl={{antialias: true, alpha: true}}>
        <CameraRig pos={pos} target={target} fov={35} />
        <Environment t={ph.flow} road={win(t, SCENES[1].start, HORN1 + 20, 0.6) * (t < SCENES[3].start ? 1 : 0)} horn={t >= HORN1 && t < HORN1 + 3 ? 1 : t >= HORN2 && t < HORN2 + 3 ? 1 : 0} hornAge={t >= HORN2 ? t - HORN2 : Math.max(0, t - HORN1)} tint={0} />
        <RealBody s={state} />
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 80% 40%, rgba(255,40,40,${0.35 * flash}) 0%, rgba(255,0,0,${0.12 * flash}) 60%, rgba(0,0,0,0) 100%)`}} />
      <AbsoluteFill style={{background: `rgba(120,220,255,${0.08 * freeze})`, mixBlendMode: 'screen'}} />
      <O.HudFrame t={t} />
      <O.KineticTitle t={t} />
      <Helix t={t} s={s} />
      {s.visual === 'chapter' ? <ChapterCard t={t} s={s} /> : null}
      <SceneTag t={t} s={s} />
      {ap && s.visual !== 'chapter' ? (
        <O.Callout t={t} a={s.start + 1.2} b={Math.min(s.start + 9, s.start + s.dur)} x={ap.x} y={ap.y} label={s.label.replace(/^THE /, '')} color={COLORS[s.visual] ?? '#7cf0ff'} side={1} r={Math.max(40, Math.min(150, 4000 / Math.max(1, ap.z * 100)))} />
      ) : null}
      <O.Slam t={t} a={HORN1} b={HORN1 + 1.1} text="BEEEP!" color={O.RED} />
      <O.Slam t={t} a={HORN2} b={HORN2 + 1.1} text="BEEEP!" color={O.RED} />
      <O.Slam t={t} a={FREEZE} b={FREEZE + 1.4} text="TIME FROZEN" color="#9fe8ff" top={70} />
      <O.Slam t={t} a={UNFREEZE} b={UNFREEZE + 1.3} text="UNFREEZE" color={O.YELLOW} top={70} />
      <O.KineticCaption t={t} chunks={CHUNKS} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: 0.55 * Math.pow(impactAt(t), 2), mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${220 * impactAt(t)}px rgba(120,220,255,${0.6 * impactAt(t)})`}} />
      <O.Watermark t={t} />
      <div style={{position: 'absolute', right: 40, bottom: 18, fontFamily: 'Inter, Arial', fontSize: 14, color: 'rgba(160,200,230,0.45)'}}>3D anatomy: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 JP</div>
      <AbsoluteFill style={{background: '#000', opacity: 1 - smooth(ramp(t, 0, 1.0))}} />
      <O.Outro t={t} start={outroStart} goal="full" />
      <Audio src={staticFile('full_mix.m4a')} />
    </AbsoluteFill>
  );
};
