import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import * as O from './Overlays';
import WORDS from './illusion_words.json';

export const ILLUSION_SECONDS = 22;
const FPS = 30;
const {clamp, ramp, smooth, win} = O;
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const backOut = (x: number) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const HEAVY = '"MontserratX", "Arial Black", sans-serif';
const DISPLAY = '"Anton", Impact, sans-serif';

// ---------- geometry (px) — same proportions as the Blender scene (120 px per unit) ----------
const U = 120;
const CY = 905;                    // group centre y (middle band, clear of titles and captions)
const AX = 540 - 2.7 * U;          // 216
const BX = 540 + 2.05 * U;         // 786
const MEET = (AX + BX) / 2;
const R = 0.55 * U;                // orange radius — ONE constant for both discs
const SMALL = {n: 8, r: 0.2 * U, d: 0.92 * U};
const LARGE = {n: 6, r: 0.7 * U, d: 1.48 * U};

// ---------- timeline ----------
const T = {fadeOut: [5.0, 6.0], slide: [6.0, 8.0], snap: 8.0, back: [9.3, 11.0], inA: 11.0, inB: 11.9, name: 14.4, end: 18.0};
const IMPACTS = [0.05, T.snap, T.name, T.end];
const impact = (t: number) => {
  let v = 0;
  for (const a of IMPACTS) if (t >= a && t < a + 0.7) v = Math.max(v, Math.exp(-(t - a) * 7));
  return v;
};
const orangeX = (t: number, home: number) => {
  if (t < T.slide[0]) return home;
  if (t < T.slide[1]) return lerp(home, MEET, easeIO(ramp(t, T.slide[0], T.slide[1])));
  if (t < T.back[0]) return MEET;
  return lerp(MEET, home, easeIO(ramp(t, T.back[0], T.back[1])));
};

// ---------- discs ----------
const Defs: React.FC = () => (
  <defs>
    <radialGradient id="gOrange" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stopColor="#ffd27a" />
      <stop offset="35%" stopColor="#ff9a1f" />
      <stop offset="100%" stopColor="#e2560a" />
    </radialGradient>
    <radialGradient id="gBlue" cx="35%" cy="30%" r="80%">
      <stop offset="0%" stopColor="#7d9fcf" />
      <stop offset="60%" stopColor="#4c6c9c" />
      <stop offset="100%" stopColor="#2e4a76" />
    </radialGradient>
    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="7" dy="11" stdDeviation="9" floodColor="#000" floodOpacity="0.6" />
    </filter>
    <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
  </defs>
);
const Disc: React.FC<{x: number; y: number; r: number; kind: 'o' | 'b'; o?: number; glow?: number}> = ({x, y, r, kind, o = 1, glow = 0}) => (
  <g opacity={o}>
    {glow > 0 ? <circle cx={x} cy={y} r={r * 1.25} fill="#ff8a1f" opacity={0.45 * glow} filter="url(#glow)" /> : null}
    <circle cx={x} cy={y} r={r} fill={kind === 'o' ? 'url(#gOrange)' : 'url(#gBlue)'} filter="url(#shadow)" />
    <circle cx={x} cy={y} r={r - 2} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={2} />
    <ellipse cx={x - r * 0.32} cy={y - r * 0.38} rx={r * 0.38} ry={r * 0.2} fill="#fff" opacity={0.28} transform={`rotate(-30 ${x - r * 0.32} ${y - r * 0.38})`} />
  </g>
);

const BlueRing: React.FC<{t: number; cx: number; ring: typeof SMALL; inAt: number; seed: number}> = ({t, cx, ring, inAt, seed}) => {
  const out = ramp(t, T.fadeOut[0], T.fadeOut[1]);
  const els: React.ReactNode[] = [];
  for (let k = 0; k < ring.n; k++) {
    const a = (2 * Math.PI * k) / ring.n - Math.PI / 2;
    const x = cx + Math.cos(a) * ring.d;
    const y = CY + Math.sin(a) * ring.d;
    // pop back in, staggered
    const pin = backOut(clamp((t - inAt - k * 0.07) / 0.3));
    let o = 1, s = 1;
    if (t >= T.fadeOut[0] && t < inAt) { o = 1 - smooth(out); s = 1 - 0.25 * out; }
    if (t >= inAt) { o = clamp(pin); s = Math.max(0, pin); }
    if (s > 0.01 && o > 0.01) els.push(<g key={k} transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}><Disc x={x} y={y} r={ring.r} kind="b" o={o} /></g>);
    // particle burst when dissolving
    if (t >= T.fadeOut[0] && t < T.fadeOut[1] + 0.6) {
      const p = ramp(t, T.fadeOut[0], T.fadeOut[1] + 0.6);
      for (let j = 0; j < 9; j++) {
        const ang = a + (j - 4) * 0.35 + seed;
        const dist = ring.r * 0.6 + p * (80 + ((j * 37 + k * 11) % 60));
        els.push(<circle key={`p${k}_${j}`} cx={x + Math.cos(ang) * dist} cy={y + Math.sin(ang) * dist} r={(3 + (j % 3) * 2) * (1 - p)} fill="#a9c6ff" opacity={(1 - p) * 0.9} />);
      }
    }
  }
  return <g>{els}</g>;
};

// ---------- texts ----------
const stroke = (w: number): React.CSSProperties => ({WebkitTextStroke: `${w}px #000`, paintOrder: 'stroke fill'});

const Hook: React.FC<{t: number}> = ({t}) => {
  const o = 1 - smooth(ramp(t, 4.7, 5.1));
  if (o <= 0) return null;
  const p1 = backOut(clamp(t / 0.3));
  const p2 = backOut(clamp((t - 0.25) / 0.35));
  const g = t < 0.9 ? Math.sin(t * 90) * 12 * (1 - t / 0.9) : 0;
  return (
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: 130, lineHeight: '140px', color: '#fff', transform: `scale(${p1}) translateX(${g}px)`, textShadow: `${g}px 0 rgba(255,40,80,.9), ${-g}px 0 rgba(40,220,255,.9), 0 8px 0 rgba(0,0,0,.6)`, ...stroke(4)}}>WHICH ORANGE IS</div>
      <div style={{fontFamily: DISPLAY, fontSize: 190, lineHeight: '190px', color: O.YELLOW, transform: `scale(${p2}) rotate(-3deg)`, textShadow: '0 0 50px rgba(255,212,0,.55), 0 10px 0 rgba(0,0,0,.6)', ...stroke(5)}}>BIGGER?</div>
    </div>
  );
};

const Labels: React.FC<{t: number}> = ({t}) => {
  const vis = t < T.fadeOut[0] + 0.3 ? 1 - smooth(ramp(t, T.fadeOut[0], T.fadeOut[0] + 0.3)) : smooth(ramp(t, T.back[1], T.back[1] + 0.4));
  if (vis <= 0) return null;
  const pop = (d: number) => backOut(clamp((t - d) / 0.35));
  const badge = (x: number, txt: string, d: number) => (
    <div key={txt} style={{position: 'absolute', left: x - 55, top: CY - 345, width: 110, height: 110, borderRadius: 55, background: txt === 'A' ? O.YELLOW : '#ffffff', border: '6px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: 78, color: '#000', transform: `scale(${pop(d) * vis})`, boxShadow: '0 8px 0 rgba(0,0,0,.5), 0 0 30px rgba(255,255,255,.3)'}}>{txt}</div>
  );
  return <>{badge(AX, 'A', 0.35)}{badge(BX, 'B', 0.5)}</>;
};

const Countdown: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 1.9, 5.0, 0.2);
  if (o <= 0) return null;
  const n = t < 3 ? 3 : t < 4 ? 2 : 1;
  const local = t - Math.floor(t);
  const p = backOut(clamp(local / 0.25));
  const prog = clamp((t - 2) / 3);
  const C = 2 * Math.PI * 120;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1215, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o}}>
      <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 54, color: '#fff', letterSpacing: 4, marginBottom: 14, ...stroke(8)}}>PICK ONE!</div>
      <div style={{position: 'relative', width: 280, height: 280, transform: 'scale(.82)', transformOrigin: 'top center'}}>
        <svg width={280} height={280} style={{position: 'absolute', inset: 0}}>
          <circle cx={140} cy={140} r={120} fill="rgba(2,8,20,.75)" stroke="rgba(255,255,255,.18)" strokeWidth={16} />
          <circle cx={140} cy={140} r={120} fill="none" stroke={O.YELLOW} strokeWidth={16} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * prog} transform="rotate(-90 140 140)" style={{filter: 'drop-shadow(0 0 10px #ffd400)'}} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: 170, color: '#fff', transform: `scale(${1.6 - 0.6 * p})`, opacity: clamp(p), ...stroke(6)}}>{n}</div>
      </div>
    </div>
  );
};

const SameSize: React.FC<{t: number}> = ({t}) => {
  const o = win(t, T.snap - 0.02, T.back[0] + 0.2, 0.15);
  if (o <= 0) return null;
  const p = backOut(clamp((t - T.snap) / 0.28));
  const line = smooth(ramp(t, T.snap + 0.15, T.snap + 0.55));
  return (
    <>
      <div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', opacity: o}}>
        <div style={{fontFamily: DISPLAY, fontSize: 150, lineHeight: '150px', color: O.YELLOW, transform: `scale(${2 - p})`, textShadow: '0 0 50px rgba(255,212,0,.7), 0 10px 0 rgba(0,0,0,.6)', ...stroke(5)}}>EXACT SAME</div>
        <div style={{fontFamily: DISPLAY, fontSize: 190, lineHeight: '200px', color: '#fff', transform: `scale(${2 - p})`, ...stroke(5)}}>SIZE!</div>
      </div>
      {/* measuring bar across the diameter */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
        <line x1={MEET - R} y1={CY - R - 44} x2={MEET - R + 2 * R * line} y2={CY - R - 44} stroke="#7cf0ff" strokeWidth={6} />
        <line x1={MEET - R} y1={CY - R - 64} x2={MEET - R} y2={CY - R - 24} stroke="#7cf0ff" strokeWidth={6} />
        <line x1={MEET + R} y1={CY - R - 64} x2={MEET + R} y2={CY - R - 24} stroke="#7cf0ff" strokeWidth={6} opacity={line} />
        <line x1={MEET - R} y1={CY - R - 44} x2={MEET - R} y2={CY + R} stroke="#7cf0ff" strokeWidth={2} strokeDasharray="8 8" opacity={0.7 * line} />
        <line x1={MEET + R} y1={CY - R - 44} x2={MEET + R} y2={CY + R} stroke="#7cf0ff" strokeWidth={2} strokeDasharray="8 8" opacity={0.7 * line} />
      </svg>
      <div style={{position: 'absolute', left: MEET - 150, top: CY - R - 130, width: 300, textAlign: 'center', fontFamily: HEAVY, fontWeight: 900, fontSize: 40, color: '#7cf0ff', opacity: line * o, ...stroke(7)}}>A = B</div>
    </>
  );
};

const NameCard: React.FC<{t: number}> = ({t}) => {
  const o = win(t, T.name - 0.05, T.end, 0.3);
  if (o <= 0) return null;
  const p = backOut(clamp((t - T.name) / 0.35));
  const g = t - T.name < 0.6 ? Math.sin(t * 80) * 10 * (1 - (t - T.name) / 0.6) : 0;
  return (
    <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 44, letterSpacing: 10, color: '#9fd6ff', ...stroke(6)}}>IT'S CALLED THE</div>
      <div style={{fontFamily: DISPLAY, fontSize: 150, lineHeight: '160px', color: O.YELLOW, transform: `scale(${p}) translateX(${g}px)`, textShadow: `${g}px 0 rgba(255,40,80,.9), ${-g}px 0 rgba(40,220,255,.9), 0 0 50px rgba(255,212,0,.5), 0 10px 0 rgba(0,0,0,.6)`, ...stroke(5)}}>EBBINGHAUS</div>
      <div style={{fontFamily: DISPLAY, fontSize: 130, lineHeight: '130px', color: '#fff', transform: `scale(${p})`, ...stroke(5)}}>ILLUSION</div>
    </div>
  );
};

const EndCard: React.FC<{t: number}> = ({t}) => {
  const o = smooth(ramp(t, T.end - 0.05, T.end + 0.3));
  if (o <= 0) return null;
  const p = backOut(clamp((t - T.end) / 0.35));
  const pulse = 1 + 0.06 * Math.sin((t - T.end) * 7);
  return (
    <>
      <div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', opacity: o}}>
        <div style={{fontFamily: DISPLAY, fontSize: 120, lineHeight: '130px', color: '#fff', transform: `scale(${p})`, ...stroke(4)}}>STILL LOOKS</div>
        <div style={{fontFamily: DISPLAY, fontSize: 170, lineHeight: '170px', color: O.YELLOW, transform: `scale(${p}) rotate(-3deg)`, textShadow: '0 0 50px rgba(255,212,0,.55), 0 10px 0 rgba(0,0,0,.6)', ...stroke(5)}}>BIGGER?</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 150, top: 1455, display: 'flex', justifyContent: 'center', opacity: o}}>
        <div style={{background: O.RED, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 48, padding: '16px 40px', borderRadius: 18, border: '5px solid #000', transform: `scale(${backOut(clamp((t - T.end - 0.6) / 0.35)) * pulse})`, boxShadow: '0 0 40px rgba(255,59,74,.7)'}}>COMMENT: A or B?</div>
      </div>
    </>
  );
};

// word-by-word captions synced to the voiceover
type W = {w: string; a: number; b: number};
const CH: {words: W[]; a: number; b: number}[] = (() => {
  const out: {words: W[]; a: number; b: number}[] = [];
  let cur: W[] = [];
  (WORDS as Array<[number, number, string]>).forEach(([a, b, raw], i, arr) => {
    cur.push({w: raw.replace(/[.,!?]+$/, ''), a, b});
    const next = arr[i + 1];
    if (cur.length >= 3 || /[.,!?]$/.test(raw) || !next || next[0] - b > 0.35) {
      out.push({words: cur, a: cur[0].a, b: cur[cur.length - 1].b});
      cur = [];
    }
  });
  return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  const i = CH.findIndex((c, k) => t >= c.a - 0.05 && t < Math.min(c.b + 0.3, CH[k + 1] ? CH[k + 1].a - 0.05 : c.b + 0.3));
  if (i < 0) return null;
  const c = CH[i];
  const enter = backOut(clamp((t - c.a + 0.05) / 0.14));
  return (
    <div style={{position: 'absolute', left: 40, right: 150, top: 1255, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 46px', transform: `scale(${0.7 + 0.3 * enter})`}}>
        {c.words.map((w, k) => {
          const act = t >= w.a - 0.03 && t < w.b + 0.03;
          const pop = act ? backOut(clamp((t - w.a + 0.03) / 0.12)) : 0;
          return <span key={k} style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 76, textTransform: 'uppercase', color: act ? O.YELLOW : '#fff', display: 'inline-block', transform: `scale(${1 + 0.08 * pop}) rotate(${-2 * pop}deg)`, textShadow: '0 7px 0 #000', ...stroke(10)}}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

const Background: React.FC<{t: number}> = ({t}) => {
  const off = (t * 30) % 90;
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, #123a66 0%, #08203f 40%, #030914 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.18}}>
        {Array.from({length: 14}, (_, i) => <line key={'v' + i} x1={i * 90 - off} y1={0} x2={i * 90 - off} y2={1920} stroke="#5fb4ff" strokeWidth={1.5} />)}
        {Array.from({length: 24}, (_, i) => <line key={'h' + i} x1={0} y1={i * 90 + off} x2={1080} y2={i * 90 + off} stroke="#5fb4ff" strokeWidth={1.5} />)}
      </svg>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 40}, (_, i) => {
          const x = (i * 263) % 1080;
          const y = (1920 + ((i * 457) % 1920) - t * (20 + (i % 5) * 8)) % 1920;
          return <circle key={i} cx={x} cy={y} r={1.5 + (i % 3)} fill="#9fd6ff" opacity={0.25 + (i % 4) * 0.1} />;
        })}
      </svg>
      {/* slow light sweep */}
      <AbsoluteFill style={{background: `linear-gradient(115deg, rgba(255,255,255,0) ${30 + ((t * 9) % 140) - 40}%, rgba(120,200,255,.07) ${40 + ((t * 9) % 140) - 40}%, rgba(255,255,255,0) ${50 + ((t * 9) % 140) - 40}%)`}} />
    </>
  );
};

// ---------- main ----------
export const IllusionShort: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const imp = impact(t);
  const shake = imp * 10;
  const ax = orangeX(t, AX), bx = orangeX(t, BX);
  const moving = (t > T.slide[0] && t < T.slide[1]) || (t > T.back[0] && t < T.back[1]);
  const vel = (h: number) => orangeX(t, h) - orangeX(t - 1 / FPS, h);
  const snapA = ramp(t, T.snap, T.snap + 0.6);
  const ringOn = win(t, T.snap, T.back[0] + 0.1, 0.1);
  return (
    <AbsoluteFill style={{background: '#030914'}}>
      <O.Fonts />
      <Background t={t} />
      <AbsoluteFill style={{transform: `translate(${Math.sin(t * 87) * shake}px, ${Math.cos(t * 73) * shake}px) scale(${1 + 0.05 * imp})`}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <Defs />
          <BlueRing t={t} cx={AX} ring={SMALL} inAt={T.inA} seed={0.2} />
          <BlueRing t={t} cx={BX} ring={LARGE} inAt={T.inB} seed={1.1} />
          {/* motion trails */}
          {moving
            ? [ax, bx].map((x, idx) =>
                [1, 2, 3, 4].map((k) => <circle key={`${idx}${k}`} cx={x - vel(idx ? BX : AX) * k * 2.2} cy={CY} r={R} fill="#ff9a1f" opacity={0.16 - k * 0.035} />),
              )
            : null}
          {moving
            ? [0, 1, 2, 3, 4].map((k) => <line key={'sp' + k} x1={MEET - 360 + k * 30} y1={CY - 90 + k * 45} x2={MEET - 260 + k * 30} y2={CY - 90 + k * 45} stroke="#ffffff" strokeWidth={3} opacity={0.25} />)
            : null}
          <Disc x={ax} y={CY} r={R} kind="o" glow={0.6 + 0.4 * Math.sin(t * 4)} />
          <Disc x={bx} y={CY} r={R} kind="o" glow={0.6 + 0.4 * Math.sin(t * 4 + 1)} />
          {/* snap: shockwave + alignment ring */}
          {t >= T.snap && t < T.snap + 0.8 ? <circle cx={MEET} cy={CY} r={R + 300 * snapA} fill="none" stroke="#fff" strokeWidth={14 * (1 - snapA)} opacity={1 - snapA} /> : null}
          {ringOn > 0 ? <circle cx={MEET} cy={CY} r={R + 9} fill="none" stroke="#fff" strokeWidth={7} opacity={ringOn} style={{filter: 'drop-shadow(0 0 12px #fff)'}} /> : null}
        </svg>
        <Labels t={t} />
        <Hook t={t} />
        <Countdown t={t} />
        <SameSize t={t} />
        <NameCard t={t} />
        <EndCard t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: 0.55 * imp * imp, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${200 * imp}px rgba(120,220,255,${0.7 * imp})`}} />
      <Captions t={t} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 44, textAlign: 'center', fontFamily: DISPLAY, fontSize: 42, color: '#fff', letterSpacing: 2, textShadow: '0 0 14px rgba(80,180,255,.7), 0 3px 0 #000'}}>
        FACTOMIND <span style={{color: O.YELLOW}}>3D</span> <span style={{fontSize: 28, color: '#9fd6ff'}}>· BRAIN TRICK #1</span>
      </div>
      <AbsoluteFill style={{background: '#000', opacity: 1 - smooth(ramp(t, 0, 0.2))}} />
      <Audio src={staticFile('illusion/mix_v2.wav')} />
    </AbsoluteFill>
  );
};
