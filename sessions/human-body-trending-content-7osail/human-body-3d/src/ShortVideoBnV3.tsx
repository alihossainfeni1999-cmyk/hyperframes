import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BodyState, CameraRig, Environment} from './three/Body';
import {RealBody} from './three/RealBody';
import * as O from './Overlays';
import W from './short_bn_v3_words.json';
import M from './short_bn_v3_marks.json';

export const SHORT_BN_V3_SECONDS = M.total;
const SHORT_SECONDS = M.total;
const bn = (n: number | string) => String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const FPS = 30;
const W_ = 1080, H_ = 1920;
const {clamp, ramp, smooth, win} = O;
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const backOut = (x: number) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
type V3 = [number, number, number];
const DISPLAY = '"BnDisplay", "Anton", sans-serif';
const HEAVY = '"BnDisplay", "MontserratX", sans-serif';

// ---------- sections ----------
type Sec = {key: string; a: number; title?: string; chip?: string; color: string; cam: {t: V3; r: number; ang: number; cy: number}; day: number};
const SECS: Sec[] = [
  {key: 'hook', a: 0, color: O.YELLOW, cam: {t: [0, 0.98, 0], r: 3.4, ang: 0.15, cy: 1.05}, day: 0},
  {key: 'day1', a: M.day1, title: '১ম দিন', chip: 'রক্তে চিনির ওঠানামা থামে', color: O.YELLOW, cam: {t: [0.02, 1.2, 0.02], r: 1.55, ang: 0.35, cy: 1.25}, day: 1},
  {key: 'days25', a: M.days25, title: '২–৫ দিন', chip: 'মিষ্টির টান · মাথাব্যথা · মন খারাপ', color: '#ff7ac8', cam: {t: [0, 1.6, 0], r: 0.95, ang: 0.55, cy: 1.64}, day: 5},
  {key: 'week2', a: M.week2, title: '২য় সপ্তাহ', chip: 'টান কমে · ফল আরও মিষ্টি লাগে', color: '#7cf0ff', cam: {t: [0, 1.53, 0.05], r: 0.75, ang: 0.08, cy: 1.55}, day: 14},
  {key: 'week3', a: M.week3, title: '৩য় সপ্তাহ', chip: 'ভালো ঘুম · সকালে ক্লান্তি কম', color: '#b89cff', cam: {t: [0, 1.58, 0], r: 1.15, ang: -0.35, cy: 1.66}, day: 21},
  {key: 'week4', a: M.week4, title: '৪র্থ সপ্তাহ', chip: 'লিভারের চর্বি কমে · শক্তি স্থির', color: '#ff8a3d', cam: {t: [-0.03, 1.12, 0.03], r: 1.0, ang: -0.45, cy: 1.16}, day: 28},
  {key: 'cta', a: M.cta, color: O.RED, cam: {t: [0, 0.98, 0], r: 3.3, ang: 0.9, cy: 1.1}, day: 30},
];
const SHORT_IMPACTS = SECS.map((s) => Math.max(0.05, s.a - 0.04));
const secAt = (t: number) => {
  let i = 0;
  while (i < SECS.length - 1 && t >= SECS[i + 1].a - 0.25) i++;
  return i;
};
const impactAt = (t: number) => {
  let v = 0;
  for (const a of SHORT_IMPACTS) if (t >= a && t < a + 0.8) v = Math.max(v, Math.exp(-(t - a) * 6));
  return v;
};
const camAt = (t: number) => {
  const i = secAt(t);
  const cur = SECS[i].cam;
  const prev = SECS[Math.max(0, i - 1)].cam;
  const k = i === 0 ? 1 : smooth(ramp(t, SECS[i].a - 0.25, SECS[i].a + 0.55));
  const local = t - SECS[i].a;
  let r = lerp(prev.r, cur.r, k) + Math.sin(k * Math.PI) * 0.4;
  if (i === 0) r = lerp(4.6, cur.r, smooth(ramp(t, 0, 3.5)));
  const ang = lerp(prev.ang, cur.ang, k) + local * 0.05;
  const tt: V3 = [lerp(prev.t[0], cur.t[0], k), lerp(prev.t[1], cur.t[1], k), lerp(prev.t[2], cur.t[2], k)];
  const cy = lerp(prev.cy, cur.cy, k);
  const sh = impactAt(t) * 0.02;
  const pos: V3 = [tt[0] + Math.sin(ang) * r + Math.sin(t * 83) * sh, cy + Math.cos(t * 71) * sh, tt[2] + Math.cos(ang) * r];
  return {pos, target: tt};
};

// ---------- captions (short chunks for vertical) ----------
type Wd = {w: string; a: number; b: number; key: boolean};
const KEYW = /^(ঘুম|ক্লান্তি|ত্রিশ|চিনি|চিনির|রক্তে|ওঠানামা|মিষ্টির|তীব্র|মাথাব্যথা|মস্তিষ্ক|লিভার|চর্বি|শক্তি|স্থির|ফলোয়ার|ফলো|হাজার|দিন|সপ্তাহ|মিষ্টি|ফল|ফ্যাক্টোমাইন্ড|থ্রি-ডি)$/;
const CHUNKS: {words: Wd[]; a: number; b: number}[] = (() => {
  const out: {words: Wd[]; a: number; b: number}[] = [];
  let cur: Wd[] = [];
  (W as Array<[number, number, string]>).forEach(([a, b, raw], i, arr) => {
    const clean = raw.replace(/[,.:;!?।]/g, '');
    cur.push({w: raw.replace(/[.,:;!?।]+$/, ''), a, b, key: KEYW.test(clean)});
    const len = cur.reduce((x, y) => x + y.w.length + 1, 0);
    const next = arr[i + 1];
    if (cur.length >= 3 || len > 15 || /[.,:;!?।]$/.test(raw) || !next || next[0] - b > 0.3) {
      out.push({words: cur, a: cur[0].a, b: cur[cur.length - 1].b});
      cur = [];
    }
  });
  return out;
})();
const Caption: React.FC<{t: number}> = ({t}) => {
  const idx = CHUNKS.findIndex((c, i) => t >= c.a - 0.05 && t < Math.min(c.b + 0.3, CHUNKS[i + 1] ? CHUNKS[i + 1].a - 0.05 : c.b + 0.3));
  if (idx < 0) return null;
  const c = CHUNKS[idx];
  const enter = backOut(clamp((t - c.a + 0.05) / 0.14));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 44px', maxWidth: 980, transform: `scale(${0.7 + 0.3 * enter})`}}>
        {c.words.map((wd, i) => {
          const active = t >= wd.a - 0.03 && t < wd.b + 0.02;
          const pop = active ? backOut(clamp((t - wd.a + 0.03) / 0.12)) : 0;
          return (
            <span key={i} style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 80, lineHeight: '120px', color: active ? O.YELLOW : wd.key ? '#FFE766' : '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', display: 'inline-block', transform: `scale(${1 + 0.1 * pop}) rotate(${-2 * pop}deg)`, textShadow: active ? '0 0 30px rgba(255,212,0,0.6), 0 7px 0 #000' : '0 7px 0 #000'}}>
              {wd.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- graphics ----------
const HookTitle: React.FC<{t: number}> = ({t}) => {
  const o = 1 - smooth(ramp(t, M.day1 - 0.4, M.day1));
  if (o <= 0) return null;
  const p1 = backOut(clamp(t / 0.35));
  const p2 = backOut(clamp((t - 0.5) / 0.4));
  const g = t < 0.9 ? Math.sin(t * 95) * 10 * (1 - t / 0.9) : 0;
  return (
    <div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: 150, lineHeight: '150px', color: '#fff', transform: `scale(${p1}) translateX(${g}px)`, textShadow: `${g}px 0 rgba(255,40,80,.85), ${-g}px 0 rgba(40,220,255,.85), 0 8px 0 rgba(0,0,0,.6)`, WebkitTextStroke: '4px #000'}}>চিনি ছাড়ুন</div>
      <div style={{fontFamily: DISPLAY, fontSize: 150, lineHeight: '160px', color: O.YELLOW, transform: `scale(${p2})`, WebkitTextStroke: '4px #000', textShadow: '0 0 40px rgba(255,212,0,.5), 0 8px 0 rgba(0,0,0,.6)'}}>টানা ৩০ দিন</div>
      <div style={{display: 'inline-block', marginTop: 18, background: O.RED, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 40, padding: '10px 24px', borderRadius: 12, opacity: smooth(ramp(t, 1.4, 1.8)), transform: `scale(${backOut(clamp((t - 1.4) / 0.3))})`}}>শরীরের ভেতরে কী ঘটে?</div>
    </div>
  );
};

const SectionHeader: React.FC<{t: number; s: Sec; end: number}> = ({t, s, end}) => {
  if (!s.title) return null;
  const o = win(t, s.a - 0.05, end - 0.1, 0.2);
  if (o <= 0) return null;
  const p = backOut(clamp((t - s.a) / 0.32));
  const c = backOut(clamp((t - s.a - 0.3) / 0.3));
  return (
    <div style={{position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: 190, lineHeight: '190px', color: s.color, transform: `scale(${0.4 + 0.6 * p})`, WebkitTextStroke: '5px #000', textShadow: `0 0 50px ${s.color}88, 0 10px 0 rgba(0,0,0,.6)`}}>{s.title}</div>
      <div style={{display: 'inline-block', marginTop: 14, background: '#000c', border: `3px solid ${s.color}`, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 40, padding: '10px 22px', borderRadius: 14, transform: `scale(${c})`, textTransform: 'uppercase', maxWidth: 940}}>{s.chip}</div>
    </div>
  );
};

const TimelineBar: React.FC<{t: number}> = ({t}) => {
  const i = secAt(t);
  const target = SECS[i].day;
  const prev = SECS[Math.max(0, i - 1)].day;
  const day = lerp(prev, target, smooth(ramp(t, SECS[i].a, SECS[i].a + 0.8)));
  const o = smooth(ramp(t, 0.8, 1.3));
  return (
    <div style={{position: 'absolute', top: 92, left: 90, right: 90, opacity: o}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: HEAVY, fontWeight: 800, fontSize: 24, color: '#9fd6ff', marginBottom: 8}}>
        <span>চিনি ছাড়া</span>
        <span style={{color: O.YELLOW}}>দিন {bn(Math.round(day))}/৩০</span>
      </div>
      <div style={{height: 16, borderRadius: 8, background: 'rgba(255,255,255,.14)', overflow: 'hidden', border: '2px solid rgba(255,255,255,.3)'}}>
        <div style={{width: `${(day / 30) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${O.RED}, ${O.YELLOW})`, boxShadow: `0 0 16px ${O.YELLOW}`}} />
      </div>
    </div>
  );
};

const SugarGraph: React.FC<{t: number}> = ({t}) => {
  const a = M.day1, b = M.days25;
  const o = win(t, a + 0.3, b, 0.3);
  if (o <= 0) return null;
  const calm = smooth(ramp(t, a + 0.8, b - 0.6));
  const n = 60;
  const pts = Array.from({length: n}, (_, i) => {
    const x = 40 + (i / (n - 1)) * 820;
    const spike = Math.sin(i * 0.55 + t * 4) * 70 + Math.sin(i * 1.7) * 40;
    return `${x},${130 - spike * (1 - calm)}`;
  }).join(' ');
  const reveal = smooth(ramp(t, a + 0.3, a + 1.1));
  return (
    <div style={{position: 'absolute', top: 1010, left: 90, width: 900, height: 260, opacity: o, background: 'rgba(2,10,24,.65)', border: '2px solid rgba(120,210,255,.4)', borderRadius: 20}}>
      <div style={{position: 'absolute', left: 24, top: 14, fontFamily: HEAVY, fontWeight: 800, fontSize: 24, color: '#9fd6ff'}}>রক্তে চিনি</div>
      <div style={{position: 'absolute', right: 24, top: 14, fontFamily: HEAVY, fontWeight: 900, fontSize: 24, color: calm > 0.6 ? '#5dff9a' : O.RED}}>{calm > 0.6 ? 'স্থির ✓' : 'ওঠানামা'}</div>
      <svg width={900} height={260} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={40} y1={130} x2={860} y2={130} stroke="rgba(255,255,255,.2)" strokeDasharray="8 8" />
        <polyline points={pts} fill="none" stroke={calm > 0.6 ? '#5dff9a' : O.YELLOW} strokeWidth={6} strokeDasharray={2000} strokeDashoffset={2000 * (1 - reveal)} style={{filter: 'drop-shadow(0 0 8px rgba(255,212,0,.8))'}} />
      </svg>
    </div>
  );
};

const Lightning: React.FC<{t: number}> = ({t}) => {
  const o = win(t, M.days25 + 0.2, M.week2, 0.3);
  if (o <= 0) return null;
  const bolts = [0, 1, 2, 3, 4].map((k) => {
    const on = Math.sin(t * 9 + k * 2.1) > 0.55;
    if (!on) return null;
    const cx = 540, cy = 900;
    const ang = k * 1.26 + Math.floor(t * 3) * 0.7;
    let x = cx + Math.cos(ang) * 230, y = cy + Math.sin(ang) * 260;
    const pts = [`${x},${y}`];
    for (let s = 0; s < 6; s++) {
      x += Math.cos(ang) * 45 + Math.sin(s * 3.1 + k + Math.floor(t * 8)) * 30;
      y += Math.sin(ang) * 45 + Math.cos(s * 2.3 + k + Math.floor(t * 8)) * 30;
      pts.push(`${x},${y}`);
    }
    return <polyline key={k} points={pts.join(' ')} fill="none" stroke="#ffb3e6" strokeWidth={5} style={{filter: 'drop-shadow(0 0 10px #ff7ac8)'}} />;
  });
  return <svg width={W_} height={H_} style={{position: 'absolute', inset: 0, opacity: o}}>{bolts}</svg>;
};

const Sparkles: React.FC<{t: number}> = ({t}) => {
  const o = win(t, M.week2 + 0.3, M.week3, 0.3);
  if (o <= 0) return null;
  return (
    <svg width={W_} height={H_} style={{position: 'absolute', inset: 0, opacity: o}}>
      {Array.from({length: 24}, (_, i) => {
        const ph = (t * 0.8 + i * 0.137) % 1;
        const x = 540 + Math.cos(i * 2.4) * (200 + 180 * ph);
        const y = 950 + Math.sin(i * 2.4) * (200 + 180 * ph);
        const s = 10 + 14 * Math.sin(ph * Math.PI);
        return <path key={i} d={`M${x},${y - s} L${x + s * 0.25},${y} L${x},${y + s} L${x - s * 0.25},${y} Z M${x - s},${y} L${x},${y + s * 0.25} L${x + s},${y} L${x},${y - s * 0.25} Z`} fill="#bff6ff" opacity={Math.sin(ph * Math.PI)} />;
      })}
    </svg>
  );
};

const FatBubbles: React.FC<{t: number}> = ({t}) => {
  const o = win(t, M.week4 + 0.3, M.cta, 0.3);
  if (o <= 0) return null;
  return (
    <svg width={W_} height={H_} style={{position: 'absolute', inset: 0, opacity: o}}>
      {Array.from({length: 22}, (_, i) => {
        const ph = (t * 0.45 + i * 0.173) % 1;
        const x = 380 + ((i * 97) % 340) + Math.sin(t * 2 + i) * 20;
        const y = 1180 - ph * 520;
        const r = 10 + (i % 4) * 6;
        return <circle key={i} cx={x} cy={y} r={r * (1 - ph * 0.6)} fill="none" stroke="#ffb347" strokeWidth={4} opacity={Math.sin(ph * Math.PI)} style={{filter: 'drop-shadow(0 0 8px #ff8a3d)'}} />;
      })}
    </svg>
  );
};

const Zzz: React.FC<{t: number}> = ({t}) => {
  const o = win(t, M.week3 + 0.3, M.week4, 0.3);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ph = (t * 0.35 + i / 6) % 1;
        return <div key={i} style={{position: 'absolute', left: 620 + i * 26 + Math.sin(t * 2 + i) * 30, top: 900 - ph * 420, fontFamily: DISPLAY, fontSize: 60 + i * 16, color: '#cbb8ff', opacity: Math.sin(ph * Math.PI), WebkitTextStroke: '4px #000', paintOrder: 'stroke fill', textShadow: '0 0 20px #b89cff'}}>Z</div>;
      })}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d="M 230 620 a 90 90 0 1 0 110 120 a 70 70 0 1 1 -110 -120 z" fill="#ffe9a8" opacity={0.9} style={{filter: 'drop-shadow(0 0 25px #ffe9a8)'}} />
      </svg>
    </div>
  );
};

const CTA: React.FC<{t: number}> = ({t}) => {
  const a = M.cta;
  const o = smooth(ramp(t, a - 0.1, a + 0.3));
  if (o <= 0) return null;
  const p1 = backOut(clamp((t - a) / 0.35));
  const fill = smooth(ramp(t, a + 0.25, a + 1.6));
  const pulse = 1 + 0.06 * Math.sin((t - a) * 8);
  const subs = Math.round(48 + (1000 - 48) * fill);
  return (
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, paddingTop: 170, textAlign: 'center', opacity: o, background: 'radial-gradient(ellipse at 50% 30%, rgba(2,7,15,.85) 0%, rgba(2,7,15,.55) 45%, rgba(2,7,15,0) 75%)'}}>
      <div style={{fontFamily: DISPLAY, fontSize: 120, color: '#fff', transform: `scale(${p1})`, WebkitTextStroke: '4px #000', textShadow: '0 8px 0 rgba(0,0,0,.6)'}}>আমাদের লক্ষ্য</div>
      <div style={{fontFamily: DISPLAY, fontSize: 170, lineHeight: '170px', color: O.YELLOW, transform: `scale(${p1})`, WebkitTextStroke: '5px #000', textShadow: '0 0 50px rgba(255,212,0,.6), 0 10px 0 rgba(0,0,0,.6)'}}>১,০০০</div>
      <div style={{fontFamily: DISPLAY, fontSize: 110, color: '#fff', transform: `scale(${p1})`, WebkitTextStroke: '4px #000'}}>ফলোয়ার</div>
      <div style={{width: 860, height: 34, margin: '26px auto 0', borderRadius: 17, background: 'rgba(255,255,255,.14)', border: '3px solid rgba(255,255,255,.4)', overflow: 'hidden'}}>
        <div style={{width: `${(subs / 1000) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${O.RED}, ${O.YELLOW})`, boxShadow: `0 0 20px ${O.YELLOW}`}} />
      </div>
      <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 40, color: '#dff3ff', marginTop: 10}}>{bn(subs)} / ১,০০০</div>
      <div style={{display: 'inline-block', marginTop: 30, background: O.RED, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 56, padding: '18px 44px', borderRadius: 18, transform: `scale(${backOut(clamp((t - a - 0.35) / 0.3)) * pulse})`, boxShadow: `0 0 40px ${O.RED}`}}>ফলো করুন</div>
      <div style={{fontFamily: HEAVY, fontWeight: 800, fontSize: 42, color: O.YELLOW, marginTop: 18}}>{O.HANDLE}</div>
    </div>
  );
};

// ---------- main ----------
export const ShortVideoBnV3: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const i = secAt(t);
  const s = SECS[i];
  const end = SECS[i + 1] ? SECS[i + 1].a : SHORT_SECONDS;
  const imp = impactAt(t);
  const on = (key: string, f = 0.5) => win(t, SECS.find((x) => x.key === key)!.a - 0.2, (SECS[SECS.findIndex((x) => x.key === key) + 1]?.a ?? SHORT_SECONDS) + 0.2, f);
  const sugar = Math.max(win(t, 0, M.day1 + 0.6, 0.3), 1 - smooth(ramp(t, M.day1 + 0.6, M.days25 - 0.5))) * (t < M.days25 ? 1 : 0);
  const state: BodyState = {
    reveal: 10,
    explode: 0,
    heartPhase: t * (t < M.days25 ? 1.5 : 1.15),
    breathPhase: t * 0.25,
    flowTime: t * (0.6 + 0.8 * sugar),
    sugar,
    muscle: on('cta') * 0.4,
    hl: {heart: on('day1') * 0.5, brain: Math.max(on('days25') * (0.7 + 0.3 * Math.sin(t * 12)), on('week3') * 0.6), liver: on('week4'), lung: 0, gut: 0, stomach: 0, kidney: 0},
    dim: Math.max(on('days25') * 0.5, on('week2') * 0.4, on('week3') * 0.55, on('week4') * 0.6),
    head: Math.max(on('days25'), on('week2') * 0.7),
    spin: 0,
    cells: 0.6 + 0.4 * sugar,
    skel: 0,
  };
  const {pos, target} = camAt(t);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #0d3157 0%, #061527 50%, #02070f 100%)'}}>
      <O.Fonts />
      <style>{`@font-face { font-family: 'BnDisplay'; src: url(${staticFile('fonts/noto-sans-bengali-bengali-900-normal.woff2')}) format('woff2'); font-weight: 400 900; }`}</style>
      <AbsoluteFill style={{transform: `scale(${1 + 0.06 * imp})`}}>
        <ThreeCanvas width={W_} height={H_} camera={{fov: 35, near: 0.02, far: 100, position: [0, 1.2, 5]}} gl={{antialias: true, alpha: true}}>
          <CameraRig pos={pos} target={target} fov={35} />
          <Environment t={t * 0.5} road={0} horn={0} hornAge={0} tint={0} />
          <RealBody s={state} />
        </ThreeCanvas>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)'}} />
        <SugarGraph t={t} />
        <Lightning t={t} />
        <Sparkles t={t} />
        <Zzz t={t} />
        <FatBubbles t={t} />
        <HookTitle t={t} />
        <SectionHeader t={t} s={s} end={end} />
        <CTA t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: 0.6 * imp * imp, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${240 * imp}px ${s.color}`}} />
      <TimelineBar t={t} />
      <Caption t={t} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 40, color: '#fff', letterSpacing: 2, textShadow: '0 0 14px rgba(80,180,255,.7), 0 3px 0 #000'}}>
        FACTOMIND <span style={{color: O.YELLOW}}>3D</span>
      </div>
      <AbsoluteFill style={{background: '#000', opacity: 1 - smooth(ramp(t, 0, 0.25))}} />
      <Audio src={staticFile('short_bn/mix_v3.wav')} />
    </AbsoluteFill>
  );
};
