import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BodyState, CameraRig, Environment} from './three/Body';
import {RealBody, LOOK} from './three/RealBody';
import * as O from './Overlays';
import TL from './timeline.json';
import {demoCamAt, DemoHud, DemoTitle, demoOpeningState} from './Demo';
import {EXPLODE_DIR} from './three/RealBody';
import {BEATS, Beat, Cam as BCam, FULL as BFULL} from './v2/beats';
import {A as ANC, V3 as AV3} from './v2/anchors';
import {Inset} from './v2/Insets';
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
  if (t >= 0) return 0; // V2: no hit effects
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

// ---------- opening (scene 1) = the approved 1:15 demo's animation, retimed to this narration ----------
// [full-video time, demo time] anchors at the same spoken phrase
// anchored on the actual spoken words (Whisper on the final mix), not on sentence starts:
// "heart" is spoken at 22.22 s and "brain" at 23.66 s, so the demo's heart close-up/label (fully visible at demo 22.05)
// and brain close-up/label (fully visible at demo 23.6) land exactly on the word; the zoom starts ~0.6 s before it.
const OPEN_MAP: Array<[number, number]> = [
  // heart close-up 21.75–23.05 s, label to ~23.2 s ("A heart here" = 22.00–23.14); brain close-up 23.55–24.9 s, label to 25.4 s ("A brain there" = 23.46–24.54)
  [0, 0], [6.073, 6.3], [17.02, 16.7], [21.75, 22.0], [23.0, 22.6], [23.33, 23.55], [24.9, 24.2], [25.4, 24.45], [27.3, 27.6],
  [28.9, 29.1], [32.3, 32.1], [34.1, 33.9], [35.42, 35.8], [39.6, 39.5],
];
// scene 2: [word time inside s02, demo time of the same word]
const S2W: Array<[number, number]> = [[0.0, 42.43], [2.6, 44.48], [4.8, 47.72], [7.8, 50.72], [11.0, 53.62], [13.9, 55.55], [15.8, 57.21], [17.5, 59.42], [19.7, 61.6], [21.8, 65.14], [25.4, 68.07], [29.0, 70.0], [30.7, 71.6]];
OPEN_MAP.push(...S2W.map(([r, d]) => [SCENES[1].start + r, d] as [number, number]));
const toDemo = (t: number) => {
  if (t <= 0) return 0;
  for (let k = 0; k < OPEN_MAP.length - 1; k++) {
    const [a, da] = OPEN_MAP[k], [b, db] = OPEN_MAP[k + 1];
    if (t <= b) return da + ((t - a) / (b - a)) * (db - da);
  }
  const [a, da] = OPEN_MAP[OPEN_MAP.length - 1];
  return da + (t - a);
};
const S3_START = SCENES[2].start;
// "take the whole thing apart, system by system": one system at a time (27.35–34.45 s, ≈1.2 s each)
// spread evenly over "we are going to take the whole thing apart, system by system" (spoken 29.10–34.55 s);
// the narration does not name the individual systems, so each gets an equal ~0.94 s slot ending at "put it back together"
const SYS_START = 28.9, SYS_END = 34.55, SYS_STEP = (SYS_END - SYS_START) / 6;
const SYS_FULL: Array<[number, string, string, string, string, keyof typeof ANC]> = ([
  ['CIRCULATORY', 'heart & blood vessels', '#ff3b4a', 'heart', 'heart'],
  ['RESPIRATORY', 'lungs & airways', '#38e1ff', 'lung', 'leftLung'],
  ['NERVOUS', 'brain & nerves', '#ff7ac8', 'brain', 'brain'],
  ['DIGESTIVE', 'stomach & intestines', '#ffb347', 'gut', 'smallInt'],
  ['FILTERS', 'kidneys', '#c77dff', 'kidney', 'leftKidney'],
  ['METABOLIC', 'liver', '#ff7a4a', 'liver', 'liver'],
] as Array<[string, string, string, string, keyof typeof ANC]>).map((x, i) => [SYS_START + i * SYS_STEP, ...x] as [number, string, string, string, string, keyof typeof ANC]);
const sysAt = (t: number) => {
  if (t < SYS_FULL[0][0] - 0.2 || t > SYS_END + 0.2) return -1;
  let k = 0;
  while (k < SYS_FULL.length - 1 && t >= SYS_FULL[k + 1][0]) k++;
  return k;
};
// weight of the demo opening: 1 through scenes 1–2, then hands over to the word-synced beats
const openW = (t: number) => 1 - smooth(ramp(t, S3_START - 0.35, S3_START + 1.2));

// ---------- word-synced beats (scenes 3–37) ----------
const sceneOfT = (t: number) => SCENES[sceneAt(t)];
const beatIdx = (t: number) => {
  let lo = -1;
  for (let k = 0; k < BEATS.length; k++) { if (BEATS[k].t <= t) lo = k; else break; }
  return lo;
};
// a beat only applies inside its own scene; at a new scene before its first word, fall back to the full body
const activeBeat = (t: number): {b: Beat | null; i: number} => {
  const i = beatIdx(t);
  if (i < 0) return {b: null, i};
  const sc = sceneOfT(t);
  if (BEATS[i].t < sc.start - 0.4 || sc.visual === 'chapter') return {b: null, i};
  return {b: BEATS[i], i};
};
const beatEnd = (i: number) => {
  const sc = sceneOfT(BEATS[i].t + 0.01);
  const nxt = BEATS[i + 1]?.t ?? 1e9;
  return Math.min(nxt, sc.start + sc.dur + 0.3);
};
const camOfBeat = (t: number): BCam => {
  const {b, i} = activeBeat(t);
  const cur = b?.cam ?? BFULL;
  if (!b) return cur;
  const prevA = activeBeat(b.t - 0.02);
  const prev = prevA.b?.cam ?? BFULL;
  const k = smooth(ramp(t, b.t - 0.1, b.t + 0.85));
  const arc = Math.sin(k * Math.PI) * 0.18 * Math.min(1, Math.abs(prev.r - cur.r) + 0.3);
  const L = (x: number, y: number) => x + (y - x) * k;
  return {t: [L(prev.t[0], cur.t[0]), L(prev.t[1], cur.t[1]), L(prev.t[2], cur.t[2])], r: L(prev.r, cur.r) + arc, ang: L(prev.ang, cur.ang) + (t - b.t) * 0.012, cy: L(prev.cy, cur.cy), lat: L(prev.lat, cur.lat)};
};
const numOfBeat = (t: number, f: (b: Beat) => number | undefined, dflt: number) => {
  const {b} = activeBeat(t);
  if (!b) return dflt;
  const pa = activeBeat(b.t - 0.02).b;
  const k = smooth(ramp(t, b.t - 0.1, b.t + 0.6));
  return lerp(pa ? f(pa) ?? dflt : dflt, f(b) ?? dflt, k);
};
const P3 = (k: keyof typeof ANC | AV3): AV3 => (typeof k === 'string' ? ANC[k] : k);
const FLOWCOL: Record<string, {r: number; dash: string}> = {blood: {r: 9, dash: '18 12'}, nerve: {r: 7, dash: '6 10'}, hormone: {r: 10, dash: '4 14'}, air: {r: 8, dash: '22 10'}, food: {r: 11, dash: '20 14'}, light: {r: 7, dash: '30 8'}};
const FlowLayer: React.FC<{t: number; pos: V3; target: V3}> = ({t, pos, target}) => {
  const {b, i} = activeBeat(t);
  if (!b?.flows) return null;
  const end = beatEnd(i);
  const o = win(t, b.t, end + 0.2, 0.3);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
      {b.flows.map((f, j) => {
        const pts = f.pts.map((p) => O.project(P3(p), pos, target, 35)).filter((p) => p.z > 0.02);
        if (pts.length < 2) return null;
        const d = 'M ' + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ');
        const segs = pts.slice(1).map((p, k) => Math.hypot(p.x - pts[k].x, p.y - pts[k].y));
        const total = segs.reduce((a, c) => a + c, 0) || 1;
        const grow = smooth(ramp(t, b.t + 0.05 + j * 0.25, b.t + 0.9 + j * 0.25));
        const at = (u: number) => {
          let dd = u * total;
          for (let k = 0; k < segs.length; k++) {
            if (dd <= segs[k]) { const r = dd / (segs[k] || 1); return {x: pts[k].x + (pts[k + 1].x - pts[k].x) * r, y: pts[k].y + (pts[k + 1].y - pts[k].y) * r, a: Math.atan2(pts[k + 1].y - pts[k].y, pts[k + 1].x - pts[k].x)}; }
            dd -= segs[k];
          }
          const n = pts.length - 1; return {x: pts[n].x, y: pts[n].y, a: 0};
        };
        const st = FLOWCOL[f.kind];
        const head = at(grow);
        return (
          <g key={j}>
            <path d={d} fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={8} strokeDasharray={`${total * grow} ${total}`} strokeLinecap="round" />
            <path d={d} fill="none" stroke={f.color} strokeWidth={4.5} strokeDasharray={`${total * grow} ${total}`} strokeLinecap="round" style={{filter: `drop-shadow(0 0 6px ${f.color})`}} />
            {grow > 0.99 ? Array.from({length: 4}, (_, q) => { const p = at(((t - b.t) * 0.55 + q / 4) % 1); return <circle key={q} cx={p.x} cy={p.y} r={st.r * 0.7} fill="#fff" stroke={f.color} strokeWidth={3} />; }) : null}
            <polygon points={`0,0 -20,-10 -20,10`} fill={f.color} transform={`translate(${head.x} ${head.y}) rotate(${(head.a * 180) / Math.PI})`} />
          </g>
        );
      })}
    </svg>
  );
};
// ---------- first-demo style overlays ----------
const FONT = '"Inter", "Helvetica Neue", Arial, sans-serif';
const fadeOf = (t: number, a: number, b: number) => win(t, a, b, 0.25);
/** Left column like the demo: "● ORGAN / NAME / sub", then the number row, then the diagram. */
// header word above each name: only real organs say ORGAN
const TAGS: Array<[string, string[]]> = [
  ['ORGAN', ['HEART', 'BRAIN', 'LUNGS', 'LIVER', 'KIDNEY', 'KIDNEYS', 'STOMACH', 'SMALL INTESTINE', 'GUT', 'PANCREAS', 'SKIN', 'EYE', 'THYROID', 'EARS']],
  ['HORMONE', ['MELATONIN', 'CORTISOL', 'ADRENALINE', 'SEROTONIN', 'HORMONES', 'SLOW: HORMONES']],
  ['SIGNAL', ['FAST: NERVES', 'NERVES', 'VAGUS NERVE', 'GUT NERVES', 'REST & DIGEST']],
  ['BODY CLOCK', ['MASTER CLOCK', 'LIVER CLOCK', 'GUT CLOCK', 'CLOCKS & MESSENGERS', 'MORNING LIGHT']],
  ['ITS JOB', ['THE PUMP', 'THE CONTROL CENTRE', 'THE AIR EXCHANGE', 'THE DEFENCE FORCE', 'THE FRAME', 'THE SECOND BRAIN']],
  ['HEARTBEAT', ['LUB', 'DUB']],
  ['WHAT HAPPENS', ['O₂ IN', 'CO₂ OUT', 'AIR ↔ BLOOD', 'TO THE BODY', 'TO THE LUNGS', 'BREATHING SLOWS', 'HEART RATE ↓', 'O₂ + NUTRIENTS OUT', 'BLOOD BACK TO GUT', 'TEMPERATURE', 'RED · HOT · SWOLLEN', 'PLANNING', 'TOUCH & MOVEMENT', 'VISION']],
  ['ON YOUR BODY', ['DEMODEX MITES']],
];
const tagOf = (text: string) => { for (const [k, list] of TAGS) if (list.includes(text)) return k; return 'BODY PART'; };
// shrink a one-line headline so it never wraps into the line below
const fitPx = (text: string, max: number, width: number) => Math.min(max, Math.floor(width / (Math.max(1, text.length) * 0.64)));
const LeftPanel: React.FC<{t: number}> = ({t}) => {
  const {b, i} = activeBeat(t);
  if (!b) return null;
  const end = Math.max(beatEnd(i), b.t + 0.6);
  const o = fadeOf(t, b.t, end + 0.15);
  if (o <= 0) return null;
  const slide = (1 - smooth(clamp((t - b.t) / 0.35))) * -24;
  let y = 150;
  const items: React.ReactNode[] = [];
  [b.label, b.label2].forEach((l, j) => {
    if (!l) return;
    const big = j === 0;
    items.push(
      <div key={'l' + j} style={{position: 'absolute', left: 110, top: y, opacity: smooth(clamp((t - b.t - j * 0.2) / 0.3)), transform: `translateX(${slide}px)`, fontFamily: FONT}}>
        <div style={{fontSize: 20, letterSpacing: 6, color: l.color, fontWeight: 700}}>● {big ? tagOf(l.text) : 'ALSO'}</div>
        <div style={{fontSize: fitPx(l.text, big ? 84 : 56, 640), whiteSpace: 'nowrap', lineHeight: 1.05, fontWeight: 800, color: '#fff', textShadow: `0 0 30px ${l.color}`}}>{l.text}</div>
        {l.sub ? <div style={{fontSize: big ? 30 : 26, color: '#cfe9ff', marginTop: 4}}>{l.sub}</div> : null}
      </div>,
    );
    y += big ? (l.sub ? 165 : 128) : (l.sub ? 122 : 92);
  });
  if (b.stat) {
    const st = b.stat;
    const first = !b.label;
    items.push(
      <div key="st" style={{position: 'absolute', left: 110, top: y + (first ? 0 : 8), width: 560, opacity: smooth(clamp((t - b.t - 0.15) / 0.3)), transform: `translateX(${slide}px)`, fontFamily: FONT}}>
        {first ? (
          <>
            <div style={{fontSize: 20, letterSpacing: 6, color: st.color, fontWeight: 700, whiteSpace: 'nowrap'}}>● {st.small}</div>
            <div style={{fontSize: fitPx(st.big, 88, 640), lineHeight: 1.05, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{st.big}</div>
          </>
        ) : (
          <div style={{borderBottom: '1px solid rgba(120,190,255,0.3)', padding: '8px 0 10px'}}>
            <div style={{fontSize: fitPx(st.big, 44, 600), fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', lineHeight: 1.1}}>{st.big}</div>
            <div style={{fontSize: 22, letterSpacing: 3, color: st.color, fontWeight: 700, whiteSpace: 'nowrap', marginTop: 2}}>{st.small}</div>
          </div>
        )}
      </div>,
    );
    y += first ? 130 : 100;
  }
  if (b.inset) {
    let k = i;
    while (k > 0 && BEATS[k - 1].inset === b.inset && b.t - BEATS[k - 1].t < 15) k--;
    const top = Math.max(y + 16, 260);
    const room = 860 - top;
    const sc = Math.min(1, room / 470);
    items.push(<Inset key="in" id={b.inset} lt={t - b.t} t={t} o={fadeOf(t, BEATS[k].t, end + 0.15)} top={top} scale={sc} />);
  }
  return <div style={{position: 'absolute', inset: 0, opacity: o}}>{items}</div>;
};
/** Thin ring on the named structure + a fine line to its name (demo-clean, no heavy callouts). */
const Pointers: React.FC<{t: number; pos: V3; target: V3}> = ({t, pos, target}) => {
  const {b, i} = activeBeat(t);
  if (!b) return null;
  const end = Math.max(beatEnd(i), b.t + 0.6);
  const o = fadeOf(t, b.t + 0.1, end + 0.15);
  if (o <= 0) return null;
  const els: React.ReactNode[] = [];
  let y = 150;
  [b.label, b.label2].forEach((l, j) => {
    if (!l) return;
    const p = O.project(ANC[l.at], pos, target, 35);
    const big = j === 0;
    const ty = y + (big ? 60 : 40);
    y += big ? (l.sub ? 165 : 128) : (l.sub ? 122 : 92);
    if (p.z < 0.02 || p.x < 0 || p.x > 1920 || p.y < 0 || p.y > 1080) return;
    const r = Math.max(26, Math.min(80, (3.2 / Math.max(0.05, p.z)) * 6));
    const ring = smooth(clamp((t - b.t - j * 0.2) / 0.35));
    const line = smooth(clamp((t - b.t - 0.25 - j * 0.2) / 0.45));
    const x0 = 560, x1 = p.x - r * 0.9, y1 = p.y;
    els.push(
      <g key={j} opacity={o}>
        <circle cx={p.x} cy={p.y} r={r * ring} fill="none" stroke={l.color} strokeWidth={2.5} style={{filter: `drop-shadow(0 0 6px ${l.color})`}} />
        <circle cx={p.x} cy={p.y} r={5} fill={l.color} />
        {x1 > x0 + 40 ? <polyline points={`${x0},${ty} ${x0 + (x1 - x0) * 0.35},${ty} ${x0 + (x1 - x0) * 0.35 + (x1 - x0) * 0.65 * line},${ty + (y1 - ty) * line}`} fill="none" stroke={l.color} strokeWidth={1.8} opacity={0.85} /> : null}
      </g>,
    );
  });
  return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{els}</svg>;
};
/** The demo's "● ORGAN / HEART / here..." chips for the opening. */
const OpeningChip: React.FC<{td: number}> = ({td}) => {
  const chips: Array<[number, number, string, string, string]> = [[21.75, 23.1, 'HEART', 'here...', '#ff3b4a'], [23.15, 24.7, 'BRAIN', '...there', '#ff7ac8']];
  return (
    <>
      {chips.map(([a, b, label, sub, color]) => {
        const o = win(td, a, b, 0.25);
        if (o <= 0) return null;
        return (
          <div key={label} style={{position: 'absolute', left: 120, top: 380, opacity: o, fontFamily: FONT, transform: `translateX(${(1 - o) * -30}px)`}}>
            <div style={{fontSize: 20, letterSpacing: 6, color, fontWeight: 700}}>● ORGAN</div>
            <div style={{fontSize: 88, fontWeight: 800, color: '#fff', textShadow: `0 0 30px ${color}`}}>{label}</div>
            <div style={{fontSize: 28, color: '#cfe9ff'}}>{sub}</div>
          </div>
        );
      })}
    </>
  );
};
/** System overview: one big "● SYSTEM / NAME / sub" at a time + a ring on the matching (separated) organ. */
const SystemSpot: React.FC<{t: number; pos: V3; target: V3; explode: number}> = ({t, pos, target, explode}) => {
  const k = sysAt(t);
  if (k < 0) return null;
  const [a0, name, sub, color, , at] = SYS_FULL[k];
  const nxt = SYS_FULL[k + 1]?.[0] ?? SYS_END;
  const o = win(t, a0 - 0.05, nxt + 0.05, 0.15);
  const e = explode * explode * (3 - 2 * explode);
  const dirKey: Record<string, string> = {heart: 'heart', leftLung: 'lungs', brain: 'brain', smallInt: 'gut', leftKidney: 'kidneys', liver: 'liver'};
  const d = EXPLODE_DIR[dirKey[at]] ?? [0, 0, 0];
  const c = ANC[at];
  const p = O.project([c[0] + d[0] * e, c[1] + d[1] * e, c[2] + d[2] * e], pos, target, 35);
  const ring = smooth(clamp((t - a0) / 0.3));
  return (
    <>
      <div style={{position: 'absolute', left: 120, top: 330, opacity: o, fontFamily: FONT, transform: `translateX(${(1 - o) * -30}px)`}}>
        <div style={{fontSize: 22, letterSpacing: 7, color: '#5fd3ff', fontWeight: 700}}>SYSTEM {k + 1} OF 6</div>
        <div style={{fontSize: 22, letterSpacing: 6, color, fontWeight: 700, marginTop: 14}}>● SYSTEM</div>
        <div style={{fontSize: 96, lineHeight: 1.05, fontWeight: 800, color: '#fff', textShadow: `0 0 30px ${color}`}}>{name}</div>
        <div style={{fontSize: 32, color: '#cfe9ff', marginTop: 4}}>{sub}</div>
      </div>
      {p.z > 0.02 ? (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
          <circle cx={p.x} cy={p.y} r={46 * ring} fill="none" stroke={color} strokeWidth={3} style={{filter: `drop-shadow(0 0 8px ${color})`}} />
          <circle cx={p.x} cy={p.y} r={6} fill={color} />
          {p.x - 50 > 700 ? <polyline points={`700,${445} ${700 + (p.x - 50 - 700) * ring},${445 + (p.y - 445) * ring}`} fill="none" stroke={color} strokeWidth={2} opacity={0.85} /> : null}
        </svg>
      ) : null}
    </>
  );
};
/** Chapter card in the demo's "CHAPTER 0 / ONE MOMENT" style. */
const ChapterTag: React.FC<{t: number; s: Scene}> = ({t, s}) => {
  const a = s.start - 0.3, b = s.start + s.dur + 0.6;
  const o = win(t, a, b, 0.4);
  if (o <= 0) return null;
  const y = (1 - smooth(ramp(t, a, a + 0.8))) * 24;
  return (
    <AbsoluteFill style={{opacity: o, background: 'linear-gradient(90deg, rgba(2,7,15,0.75) 0%, rgba(2,7,15,0.35) 45%, rgba(2,7,15,0) 70%)'}}>
      <div style={{position: 'absolute', left: 120, top: 380, transform: `translateY(${y}px)`, fontFamily: FONT}}>
        <div style={{fontSize: 22, letterSpacing: 8, color: '#5fd3ff', fontWeight: 700}}>{s.label}</div>
        <div style={{fontSize: 100, fontWeight: 800, color: '#fff', textShadow: '0 0 30px rgba(60,180,255,0.5)', textTransform: 'uppercase'}}>{s.sub}</div>
        <div style={{width: 120 * smooth(ramp(t, a + 0.4, a + 1.2)), height: 4, background: '#38e1ff', marginTop: 18, boxShadow: '0 0 18px #38e1ff'}} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- main composition ----------
export const FullVideoV2: React.FC = () => {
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
  const ow = openW(t);
  const td = toDemo(t);
  let {pos, target} = ow < 1 ? camPose(camOfBeat(t)) : blendCam(t);
  if (ow < 1) {
    const {b} = activeBeat(t);
    const lv = (f: (x: Beat) => number | undefined, d: number) => numOfBeat(t, f, d);
    state.dim = lv((x) => x.dim, 0);
    state.head = lv((x) => x.head, 0);
    state.cells = lv((x) => x.cells, 0.35) * 0.85;
    state.skel = lv((x) => x.skel, 0);
    state.muscle = lv((x) => x.muscle, 0);
    state.sugar = lv((x) => x.sugar, 0);
    for (const k of HL_KEYS) state.hl[k] = lv((x) => x.hl?.[k], 0) * (0.85 + 0.15 * Math.sin(t * 3));
    // fade the glass skin while an organ is in focus so it reads clearly on a phone
    state.skinFade = Math.min(0.85, state.dim * 1.1);
    if (!b) { // chapter cards and scene openings: the documentary's original per-scene look
      for (const k of HL_KEYS) state.hl[k] = hl[k];
    }
  }
  if (ow > 0) {
    const d = demoCamAt(td);
    pos = pos.map((v, k) => lerp(v, d.pos[k], ow)) as V3;
    target = target.map((v, k) => lerp(v, d.target[k], ow)) as V3;
    const o = demoOpeningState(td);
    state.explode = lerp(state.explode, o.explode, ow);
    const sk = sysAt(t);
    if (sk >= 0) {
      const [a0, , , , key] = SYS_FULL[sk];
      const nxt = SYS_FULL[sk + 1]?.[0] ?? SYS_END;
      const w = win(t, a0 - 0.05, nxt + 0.05, 0.15);
      for (const k of Object.keys(o.hl)) (o.hl as Record<string, number>)[k] = 0;
      (o.hl as Record<string, number>)[key] = w;
      if (key === 'gut') (o.hl as Record<string, number>).stomach = w;
      o.dim = Math.max(o.dim, 0.75);
    }
    state.dim = lerp(state.dim, o.dim, ow);
    state.muscle = lerp(state.muscle, o.muscle, ow);
    state.sugar = lerp(state.sugar, o.sugar, ow);
    state.head = lerp(state.head, o.head, ow);
    for (const k of Object.keys(o.hl)) state.hl[k] = lerp(state.hl[k] ?? 0, (o.hl as Record<string, number>)[k], ow);
  }
  const opening = ow > 0 ? demoOpeningState(td) : null;
  const e = opening ? smooth(opening.explode) : 0;
  const heartOP = opening ? O.project(opening.heartP(e), pos, target, 35) : null;
  const brainOP = opening ? O.project(opening.brainP(e), pos, target, 35) : null;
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
      <DemoTitle t={t} />
      {/* old v1 helix removed: it drew over the DNA diagram */}
      {s.visual === 'chapter' ? <ChapterTag t={t} s={s} /> : null}
      {/* scene titles replaced by word-synced labels and stat cards */}
      {false && ap && s.visual !== 'chapter' ? (
        <O.Callout t={t} a={s.start + 1.2} b={Math.min(s.start + 9, s.start + s.dur)} x={ap.x} y={ap.y} label={s.label.replace(/^THE /, '')} color={COLORS[s.visual] ?? '#7cf0ff'} side={1} r={Math.max(40, Math.min(150, 4000 / Math.max(1, ap.z * 100)))} />
      ) : null}
      {ow > 0 ? <OpeningChip td={td} /> : null}
      {ow > 0 ? <SystemSpot t={t} pos={pos} target={target} explode={state.explode} /> : null}
      {ow > 0 ? <DemoHud t={td} sim={0} /> : null}
      {ow < 1 ? <FlowLayer t={t} pos={pos} target={target} /> : null}
      {ow < 1 ? <Pointers t={t} pos={pos} target={target} /> : null}
      {ow < 1 ? <LeftPanel t={t} /> : null}
      {/* burned-in captions removed at the creator's request; subtitles ship as a separate SRT for YouTube CC */}
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: 0.55 * Math.pow(impactAt(t), 2), mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${220 * impactAt(t)}px rgba(120,220,255,${0.6 * impactAt(t)})`}} />
      <div style={{position: 'absolute', right: 44, top: 30, fontFamily: FONT, fontSize: 18, letterSpacing: 6, color: 'rgba(220,240,255,0.75)', fontWeight: 600}}>FACTOMIND 3D · HUMAN BODY</div>
      <div style={{position: 'absolute', right: 40, bottom: 18, fontFamily: 'Inter, Arial', fontSize: 14, color: 'rgba(160,200,230,0.45)'}}>3D anatomy: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 JP</div>
      <AbsoluteFill style={{background: '#000', opacity: 1 - smooth(ramp(t, 0, 1.0))}} />
      <O.Outro t={t} start={outroStart} goal="full" />
      <Audio src={staticFile('full_mix_v2.m4a')} />
    </AbsoluteFill>
  );
};
