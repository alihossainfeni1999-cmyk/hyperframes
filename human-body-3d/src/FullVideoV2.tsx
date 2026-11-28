import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BodyState, CameraRig, Environment} from './three/Body';
import {RealBody, LOOK} from './three/RealBody';
import * as O from './Overlays';
import TL from './timeline.json';
import {demoCamAt, DemoSystems, DemoHud, demoOpeningState} from './Demo';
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
const OPEN_MAP: Array<[number, number]> = [
  [0, 0], [6.073, 6.3], [16.428, 16.7], [21.047, 21.8], [22.429, 23.2], [23.684, 24.6], [26.908, 27.6],
  [28.871, 29.1], [31.781, 32.1], [33.312, 33.9], [35.445, 35.8], [39.914, 39.5],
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
            <path d={d} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={13} strokeDasharray={`${total * grow} ${total}`} strokeLinecap="round" />
            <path d={d} fill="none" stroke={f.color} strokeWidth={7} strokeDasharray={`${total * grow} ${total}`} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${f.color})`}} />
            {grow > 0.99 ? Array.from({length: 4}, (_, q) => { const p = at(((t - b.t) * 0.55 + q / 4) % 1); return <circle key={q} cx={p.x} cy={p.y} r={st.r} fill="#fff" stroke={f.color} strokeWidth={4} />; }) : null}
            <polygon points={`0,0 -26,-13 -26,13`} fill={f.color} transform={`translate(${head.x} ${head.y}) rotate(${(head.a * 180) / Math.PI})`} stroke="#000" strokeWidth={2} />
          </g>
        );
      })}
    </svg>
  );
};
const StatChip: React.FC<{t: number}> = ({t}) => {
  const {b, i} = activeBeat(t);
  if (!b?.stat) return null;
  // keep the same stat on screen if the following beats repeat it
  const o = win(t, b.t, beatEnd(i) + 0.15, 0.25);
  const p = clamp((t - b.t) / 0.35);
  const back = 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2);
  return (
    <div style={{position: 'absolute', left: 70, top: 58, opacity: o, transform: `scale(${0.7 + 0.3 * back})`, transformOrigin: 'left top'}}>
      <div style={{fontFamily: DISPLAY, fontSize: 92, lineHeight: '96px', color: b.stat.color, textShadow: `0 0 28px ${b.stat.color}88, 0 6px 0 rgba(0,0,0,.7)`, WebkitTextStroke: '2px rgba(0,0,0,.5)'}}>{b.stat.big}</div>
      <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 32, color: '#fff', letterSpacing: 2, textShadow: '0 3px 0 #000'}}>{b.stat.small}</div>
    </div>
  );
};
const InsetLayer: React.FC<{t: number}> = ({t}) => {
  const {b, i} = activeBeat(t);
  if (!b?.inset) return null;
  // the panel keeps running (no restart) while consecutive beats show the same diagram
  let k = i;
  while (k > 0 && BEATS[k - 1].inset && BEATS[k - 1].inset!.split(':')[0] === b.inset.split(':')[0] && BEATS[k - 1].inset === b.inset && b.t - BEATS[k - 1].t < 15) k--;
  const start = BEATS[k].t;
  const o = win(t, start, beatEnd(i) + 0.15, 0.25);
  return <Inset id={b.inset} lt={t - b.t} t={t} o={o} />;
};
const LabelLayer: React.FC<{t: number; pos: V3; target: V3}> = ({t, pos, target}) => {
  const {b, i} = activeBeat(t);
  if (!b) return null;
  const end = Math.max(beatEnd(i), b.t + 0.6);
  const out: React.ReactNode[] = [];
  [b.label, b.label2].forEach((l, j) => {
    if (!l) return;
    const p = O.project(ANC[l.at], pos, target, 35);
    if (p.z < 0.02 || p.x < 80 || p.x > 1840 || p.y < 120 || p.y > 900) return;
    let side = l.side ?? (b.inset ? 1 : -1);
    if (j === 1) side = (l.side ?? 1) as 1 | -1;
    if (side < 0 && p.x < 560) side = 1;
    if (side > 0 && p.x > 1450) side = -1;
    const r = Math.max(34, Math.min(120, 3.2 / Math.max(0.05, p.z) * 9));
    out.push(<O.Callout key={j} t={t} a={b.t + 0.05 + j * 0.2} b={end} x={p.x} y={p.y} label={l.text} sub={l.sub} color={l.color} side={side as 1 | -1} r={r} />);
  });
  return <>{out}</>;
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
      <O.HudFrame t={t} />
      <O.KineticTitle t={t} />
      <Helix t={t} s={s} />
      {s.visual === 'chapter' ? <ChapterCard t={t} s={s} /> : null}
      {/* scene titles replaced by word-synced labels and stat cards */}
      {false && ap && s.visual !== 'chapter' ? (
        <O.Callout t={t} a={s.start + 1.2} b={Math.min(s.start + 9, s.start + s.dur)} x={ap.x} y={ap.y} label={s.label.replace(/^THE /, '')} color={COLORS[s.visual] ?? '#7cf0ff'} side={1} r={Math.max(40, Math.min(150, 4000 / Math.max(1, ap.z * 100)))} />
      ) : null}
      <O.Slam t={t} a={HORN1} b={HORN1 + 1.1} text="BEEEP!" color={O.RED} />
      <O.Slam t={t} a={HORN2} b={HORN2 + 1.1} text="BEEEP!" color={O.RED} />
      <O.Slam t={t} a={FREEZE} b={FREEZE + 1.4} text="TIME FROZEN" color="#9fe8ff" top={70} />
      <O.Slam t={t} a={UNFREEZE} b={UNFREEZE + 1.3} text="UNFREEZE" color={O.YELLOW} top={70} />
      {heartOP ? <O.Callout t={td} a={21.75} b={23.1} x={heartOP.x} y={heartOP.y} label="HEART" sub="here..." color="#ff3b4a" side={-1} r={110} /> : null}
      {brainOP ? <O.Callout t={td} a={23.15} b={24.7} x={brainOP.x} y={brainOP.y} label="BRAIN" sub="...there" color="#ff7ac8" side={-1} r={110} /> : null}
      {ow > 0 ? <DemoSystems t={td} /> : null}
      {ow > 0 ? <DemoHud t={td} sim={0} /> : null}
      {opening && heartOP ? <O.Callout t={td} a={54.5} b={55.9} x={heartOP.x} y={heartOP.y} label="HEART" sub="beating faster" color="#ff3b4a" side={1} r={60} /> : null}
      {opening ? <O.Callout t={td} a={56.0} b={57.4} x={O.project([0.0, 1.545, 0.07], pos, target, 35).x} y={O.project([0.0, 1.545, 0.07], pos, target, 35).y} label="PUPILS" sub="widen" color="#7cf0ff" side={1} r={55} /> : null}
      {opening ? <O.Callout t={td} a={57.6} b={59.6} x={O.project([0.09, 1.3, 0.02], pos, target, 35).x} y={O.project([0.09, 1.3, 0.02], pos, target, 35).y} label="LUNGS" sub="faster breathing" color="#38e1ff" side={1} r={80} /> : null}
      {opening ? <O.Callout t={td} a={59.8} b={61.6} x={O.project([-0.04, 1.13, 0.05], pos, target, 35).x} y={O.project([-0.04, 1.13, 0.05], pos, target, 35).y} label="LIVER" sub="releases sugar" color="#FFD400" side={1} r={60} /> : null}
      {ow < 1 ? <FlowLayer t={t} pos={pos} target={target} /> : null}
      {ow < 1 ? <InsetLayer t={t} /> : null}
      {ow < 1 ? <LabelLayer t={t} pos={pos} target={target} /> : null}
      {ow < 1 ? <StatChip t={t} /> : null}
      {/* burned-in captions removed at the creator's request; subtitles ship as a separate SRT for YouTube CC */}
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
