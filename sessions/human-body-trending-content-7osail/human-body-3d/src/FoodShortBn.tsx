import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BodyState, CameraRig, Environment} from './three/Body';
import {RealBody} from './three/RealBody';
import {GutParts, GutState, ROUTES} from './three/GutParts';
import * as O from './Overlays';
import W from './food_bn_words.json';
import M from './food_bn_marks.json';

export const FOOD_BN_FRAMES = Math.ceil(M.total_len * 30);
const FPS = 30;
const W_ = 1080, H_ = 1920;
const {clamp, ramp, smooth, win} = O;
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const backOut = (x: number) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
type V3 = [number, number, number];
const DISPLAY = '"BnDisplay", "Anton", sans-serif';
const HEAVY = '"BnDisplay", "MontserratX", sans-serif';
const bn = (n: number | string) => String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const END = M.total_len;

// ---------- sections ----------
type Cam = {t: V3; r: number; ang: number; cy: number};
type Sec = {key: string; a: number; title?: string; chip?: string; color: string; cam: Cam; stop: number; clock: string};
const SECS: Sec[] = [
  {key: 'hook', a: 0, color: O.YELLOW, cam: {t: [0, 1.05, 0], r: 3.3, ang: 0.2, cy: 1.1}, stop: 0, clock: '০ সেকেন্ড'},
  {key: 'mouth', a: M.mouth, title: 'মুখ', chip: 'দাঁতে পেষা · লালায় হজম শুরু', color: '#ffd447', cam: {t: [0, 1.47, 0.05], r: 0.5, ang: 0.35, cy: 1.49}, stop: 0, clock: '০ সেকেন্ড'},
  {key: 'swallow', a: M.swallow, title: 'খাদ্যনালী', chip: 'পেশির ঢেউ নিচে ঠেলে দেয়', color: '#ff8fa3', cam: {t: [0, 1.33, 0], r: 0.78, ang: 1.1, cy: 1.36}, stop: 1, clock: '৮ সেকেন্ড'},
  {key: 'stomach', a: M.stomach, title: 'পাকস্থলী', chip: 'অ্যাসিডে গোসল · ২–৪ ঘণ্টা', color: '#b6ff3a', cam: {t: [0.045, 1.135, 0.04], r: 0.55, ang: 0.45, cy: 1.16}, stop: 2, clock: '২–৪ ঘণ্টা'},
  {key: 'small', a: M.small, title: 'ক্ষুদ্রান্ত্র', chip: 'পুষ্টি যায় রক্তে', color: '#ffd447', cam: {t: [0.005, 0.97, 0.05], r: 0.72, ang: -0.15, cy: 1.0}, stop: 3, clock: '~৬ ঘণ্টা'},
  {key: 'liver', a: M.liver, title: 'লিভার', chip: 'যাচাই · জমা · বাছাই', color: '#ff7a5a', cam: {t: [-0.03, 1.12, 0.04], r: 0.8, ang: -0.55, cy: 1.15}, stop: 3, clock: '~৬ ঘণ্টা'},
  {key: 'large', a: M.large, title: 'বৃহদন্ত্র', chip: 'পানি শুষে নেওয়া হয়', color: '#5cc8ff', cam: {t: [0, 0.95, 0.02], r: 0.85, ang: 0.25, cy: 0.98}, stop: 4, clock: '১–৩ দিন'},
  {key: 'total', a: M.total, color: O.YELLOW, cam: {t: [0, 1.13, 0], r: 1.55, ang: 0.0, cy: 1.15}, stop: 5, clock: '১–৩ দিন'},
  {key: 'cta', a: M.cta, color: O.RED, cam: {t: [0, 1.0, 0], r: 3.1, ang: 0.8, cy: 1.05}, stop: 5, clock: '১–৩ দিন'},
];
const HITS = [M.w_bite, M.mouth, M.w_crush, M.swallow, M.w_eight, M.stomach, M.w_acid, M.small, M.w_six, M.liver, M.large, M.w_water, M.total, M.w_one, M.cta];
const secIdx = (t: number) => {
  let i = 0;
  while (i < SECS.length - 1 && t >= SECS[i + 1].a - 0.25) i++;
  return i;
};
const impactAt = (t: number) => {
  let v = 0;
  for (const a of HITS) if (t >= a - 0.02 && t < a + 0.8) v = Math.max(v, Math.exp(-(t - a + 0.02) * 6));
  return v;
};
const on = (key: string, f = 0.4) => {
  const i = SECS.findIndex((x) => x.key === key);
  return win(0 + _t, SECS[i].a - 0.2, (SECS[i + 1]?.a ?? END) + 0.2, f);
};
let _t = 0;

// bolus position along the route for the current time
const bolusAt = (t: number): GutState['bolus'] => {
  if (t < M.w_bite - 0.2) return null;
  if (t < M.swallow) return {route: 'mouth', p: 0.08 * smooth(ramp(t, M.w_bite, M.mouth + 1)) + 0.04 * Math.sin(t * 9) * (t > M.w_crush && t < M.w_saliva ? 1 : 0) + 0.04, on: smooth(ramp(t, M.w_bite - 0.2, M.w_bite + 0.2))};
  if (t < M.swallow + 1.2) return {route: 'mouth', p: lerp(0.1, 1, smooth(ramp(t, M.swallow, M.swallow + 1.2))), on: 1};
  if (t < M.stomach) return {route: 'eso', p: smooth(ramp(t, M.swallow + 1.2, M.w_eight + 0.6)), on: 1};
  if (t < M.small) return {route: 'stomach', p: 0.15 + 0.35 * smooth(ramp(t, M.stomach, M.stomach + 1)) + 0.08 * Math.sin(t * 2.2) + 0.35 * smooth(ramp(t, M.small - 1.3, M.small)), on: 1};
  if (t < M.liver) return {route: 'small', p: smooth(ramp(t, M.small, M.liver + 0.5)), on: 1};
  if (t < M.large) return {route: 'small', p: 1, on: 1 - smooth(ramp(t, M.liver, M.liver + 0.5))};
  if (t < M.total) return {route: 'large', p: smooth(ramp(t, M.large, M.total)), on: smooth(ramp(t, M.large, M.large + 0.4))};
  return null;
};

const camAt = (t: number) => {
  const i = secIdx(t);
  const cur = SECS[i].cam;
  const prev = SECS[Math.max(0, i - 1)].cam;
  const k = i === 0 ? 1 : smooth(ramp(t, SECS[i].a - 0.25, SECS[i].a + 0.6));
  const local = t - SECS[i].a;
  let r = lerp(prev.r, cur.r, k) + Math.sin(k * Math.PI) * 0.15;
  let cy = lerp(prev.cy, cur.cy, k);
  let tt: V3 = [lerp(prev.t[0], cur.t[0], k), lerp(prev.t[1], cur.t[1], k), lerp(prev.t[2], cur.t[2], k)];
  if (i === 0) {
    // hook: slow push-in, then dive to the mouth on "one bite"
    const dive = smooth(ramp(t, M.w_bite - 0.3, M.mouth + 0.2));
    r = lerp(lerp(3.6, 2.6, smooth(ramp(t, 0, 3))), 0.5, dive);
    tt = [0, lerp(1.05, 1.47, dive), lerp(0, 0.05, dive)];
    cy = lerp(1.1, 1.49, dive);
  }
  if (SECS[i].key === 'swallow') {
    // follow the bite down the neck
    const b = bolusAt(t);
    if (b) {
      const q = ROUTES[b.route].getPointAt(Math.min(1, b.p));
      const f = smooth(ramp(t, M.swallow, M.swallow + 0.8));
      tt = [lerp(tt[0], q.x, f), lerp(tt[1], q.y, f), lerp(tt[2], q.z, f)];
      cy = lerp(cy, q.y + 0.02, f);
    }
  }
  const ang = lerp(prev.ang, cur.ang, k) + local * 0.04;
  const sh = impactAt(t) * 0.012;
  const pos: V3 = [tt[0] + Math.sin(ang) * r + Math.sin(t * 83) * sh, cy + Math.cos(t * 71) * sh, tt[2] + Math.cos(ang) * r];
  return {pos, target: tt};
};

// ---------- captions ----------
type Wd = {w: string; a: number; b: number; key: boolean};
const KEYW = /^(খাবার|কামড়ের|দাঁত|পিষে|লালা|শর্করা|গিলে|পেশির|আট|সেকেন্ডে|পাকস্থলীতে|পাকস্থলীর|অ্যাসিড|আস্তরণ|ছয়|মিটার|ক্ষুদ্রান্ত্র|পুষ্টি|রক্তে|রক্ত|লিভারে|বৃহদন্ত্রে|পানি|এক|তিন|দিন|ফলো|ফ্যাক্টোমাইন্ড|থ্রি-ডি)$/;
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
  if (t >= M.cta - 0.1) return null;
  const idx = CHUNKS.findIndex((c, i) => t >= c.a - 0.05 && t < Math.min(c.b + 0.3, CHUNKS[i + 1] ? CHUNKS[i + 1].a - 0.05 : c.b + 0.3));
  if (idx < 0) return null;
  const c = CHUNKS[idx];
  const enter = backOut(clamp((t - c.a + 0.05) / 0.14));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 40px', maxWidth: 960, transform: `scale(${0.7 + 0.3 * enter})`}}>
        {c.words.map((wd, i) => {
          const active = t >= wd.a - 0.03 && t < (c.words[i + 1] ? c.words[i + 1].a - 0.03 : wd.b + 0.05);
          const pop = active ? backOut(clamp((t - wd.a + 0.03) / 0.12)) : 0;
          return (
            <span key={i} style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 80, lineHeight: '118px', color: active ? O.YELLOW : wd.key ? '#FFE766' : '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', display: 'inline-block', transform: `scale(${1 + 0.1 * pop}) rotate(${-2 * pop}deg)`, textShadow: active ? '0 0 30px rgba(255,212,0,0.6), 0 7px 0 #000' : '0 7px 0 #000'}}>
              {wd.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- text graphics ----------
const stroke = (w: number): React.CSSProperties => ({WebkitTextStroke: `${w}px #000`, paintOrder: 'stroke fill'});

const Hook: React.FC<{t: number}> = ({t}) => {
  const o = 1 - smooth(ramp(t, M.mouth - 0.35, M.mouth));
  if (o <= 0) return null;
  // complete on the very first frame (scroll-stopping), then a glitch kick
  const p1 = 1 + 0.04 * Math.sin(t * 3);
  const p2 = 1 + 0.05 * Math.sin(t * 3 + 1);
  const g = t > 0.05 && t < 0.7 ? Math.sin(t * 95) * 10 * (1 - t / 0.7) : 0;
  const tease = ['৯ মিটার', '৩ দিন', '১ কামড়'];
  return (
    <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: 110, lineHeight: '140px', color: '#fff', transform: `scale(${p1}) translateX(${g}px)`, textShadow: `${g}px 0 rgba(255,40,80,.85), ${-g}px 0 rgba(40,220,255,.85), 0 8px 0 rgba(0,0,0,.6)`, ...stroke(4)}}>খাবার খাওয়ার পর</div>
      <div style={{fontFamily: DISPLAY, fontSize: 140, lineHeight: '175px', color: O.YELLOW, transform: `scale(${p2}) rotate(-2deg)`, textShadow: '0 0 45px rgba(255,212,0,.55), 0 10px 0 rgba(0,0,0,.6)', ...stroke(5)}}>ভেতরে কী ঘটে?</div>
      <div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 22}}>
        {tease.map((x, i) => {
          const d = 1.15 + i * 0.45;
          const p = i === 2 ? backOut(clamp((t - d) / 0.3)) : 1;
          return <div key={x} style={{background: i === 2 ? O.RED : '#000c', border: `4px solid ${i === 2 ? '#000' : O.YELLOW}`, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 40, padding: '10px 20px', borderRadius: 14, transform: `scale(${p}) rotate(${(i - 1) * 3}deg)`, opacity: clamp(p)}}>{x}</div>;
        })}
      </div>
    </div>
  );
};

const SectionHeader: React.FC<{t: number; s: Sec; end: number}> = ({t, s, end}) => {
  if (!s.title) return null;
  const o = win(t, s.a - 0.05, end - 0.1, 0.2);
  if (o <= 0) return null;
  const p = backOut(clamp((t - s.a) / 0.32));
  const c = backOut(clamp((t - s.a - 0.3) / 0.3));
  const fs = Math.min(170, Math.floor(1700 / s.title.length));
  return (
    <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: fs, lineHeight: `${fs + 10}px`, color: s.color, transform: `scale(${0.4 + 0.6 * p})`, textShadow: `0 0 50px ${s.color}88, 0 10px 0 rgba(0,0,0,.6)`, ...stroke(5)}}>{s.title}</div>
      <div style={{display: 'inline-block', marginTop: 14, background: '#000c', border: `3px solid ${s.color}`, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 38, padding: '10px 22px', borderRadius: 14, transform: `scale(${c})`, maxWidth: 940}}>{s.chip}</div>
    </div>
  );
};

// pop-up sticker synced to a spoken word
const Sticker: React.FC<{t: number; at: number; until: number; text: string; sub?: string; color: string; x: number; y: number; rot?: number; size?: number}> = ({t, at, until, text, sub, color, x, y, rot = -6, size = 110}) => {
  const o = win(t, at - 0.03, until, 0.15);
  if (o <= 0) return null;
  const p = backOut(clamp((t - at + 0.03) / 0.22));
  const wob = Math.sin((t - at) * 10) * 2 * Math.exp(-(t - at) * 2);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${(2 - p) * 0.5 + 0.5 * p}) rotate(${rot + wob}deg)`, opacity: o, textAlign: 'center'}}>
      <div style={{fontFamily: DISPLAY, fontSize: size, lineHeight: `${size * 1.05}px`, color, textShadow: `0 0 40px ${color}aa, 0 8px 0 rgba(0,0,0,.6)`, ...stroke(5), whiteSpace: 'nowrap'}}>{text}</div>
      {sub ? <div style={{display: 'inline-block', marginTop: 6, background: '#000d', border: `3px solid ${color}`, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 34, padding: '6px 16px', borderRadius: 12, whiteSpace: 'nowrap'}}>{sub}</div> : null}
    </div>
  );
};

const Stopwatch: React.FC<{t: number}> = ({t}) => {
  const a = M.swallow + 1.0;
  const o = win(t, a, M.stomach, 0.2);
  if (o <= 0) return null;
  const sec = Math.min(8, Math.max(0, ((t - a) / (M.w_eight + 0.3 - a)) * 8));
  const C = 2 * Math.PI * 70;
  return (
    <div style={{position: 'absolute', left: 120, top: 760, width: 180, height: 180, opacity: o}}>
      <svg width={180} height={180}>
        <circle cx={90} cy={90} r={70} fill="rgba(2,8,20,.75)" stroke="rgba(255,255,255,.25)" strokeWidth={12} />
        <circle cx={90} cy={90} r={70} fill="none" stroke="#ff8fa3" strokeWidth={12} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - sec / 8)} transform="rotate(-90 90 90)" style={{filter: 'drop-shadow(0 0 8px #ff8fa3)'}} />
        <rect x={80} y={4} width={20} height={14} rx={4} fill="#ff8fa3" />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: 64, color: '#fff', ...stroke(4)}}>{bn(Math.floor(sec))}</div>
    </div>
  );
};

const Tape: React.FC<{t: number}> = ({t}) => {
  const a = M.w_six - 0.1;
  const o = win(t, a, M.liver, 0.2);
  if (o <= 0) return null;
  const k = smooth(ramp(t, a, a + 1.1));
  const m = 6 * k;
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 1130, opacity: o}}>
      <div style={{height: 46, borderRadius: 8, background: '#ffd447', border: '4px solid #000', width: `${k * 100}%`, position: 'relative', overflow: 'hidden', boxShadow: '0 0 20px rgba(255,212,0,.6)'}}>
        {Array.from({length: 61}, (_, i) => <div key={i} style={{position: 'absolute', left: `${(i / 60) * 100 / Math.max(k, 0.01)}%`, top: 0, width: 3, height: i % 10 === 0 ? 30 : 14, background: '#000'}} />)}
      </div>
      <div style={{fontFamily: DISPLAY, fontSize: 84, color: O.YELLOW, textAlign: 'right', marginTop: -6, ...stroke(5), textShadow: '0 6px 0 rgba(0,0,0,.6)'}}>{bn(m.toFixed(1))} মি</div>
    </div>
  );
};

const JourneyBar: React.FC<{t: number}> = ({t}) => {
  const i = secIdx(t);
  const s = SECS[i];
  const prev = SECS[Math.max(0, i - 1)];
  const stop = lerp(prev.stop, s.stop, smooth(ramp(t, s.a, s.a + 0.8)));
  const o = smooth(ramp(t, M.mouth - 0.2, M.mouth + 0.3)) * (1 - smooth(ramp(t, M.cta - 0.2, M.cta)));
  if (o <= 0) return null;
  const labels = ['মুখ', 'গলা', 'পাকস্থলী', 'অন্ত্র', 'শেষ'];
  return (
    <div style={{position: 'absolute', top: 92, left: 80, right: 80, opacity: o}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: HEAVY, fontWeight: 800, fontSize: 24, color: '#9fd6ff', marginBottom: 8}}>
        <span>খাবারের যাত্রা</span>
        <span style={{color: O.YELLOW}}>⏱ {s.clock}</span>
      </div>
      <div style={{position: 'relative', height: 16, borderRadius: 8, background: 'rgba(255,255,255,.14)', border: '2px solid rgba(255,255,255,.3)'}}>
        <div style={{width: `${Math.min(1, stop / 4) * 100}%`, height: '100%', borderRadius: 8, background: `linear-gradient(90deg, ${O.RED}, ${O.YELLOW})`, boxShadow: `0 0 16px ${O.YELLOW}`}} />
        {labels.map((l, k) => (
          <div key={l} style={{position: 'absolute', left: `${(k / 4) * 100}%`, top: -6, transform: 'translateX(-50%)', textAlign: 'center'}}>
            <div style={{width: 24, height: 24, borderRadius: 12, margin: '0 auto', background: stop >= k + 0.5 ? O.YELLOW : '#0b2440', border: '3px solid #fff'}} />
            <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 18, color: stop >= k + 0.5 ? O.YELLOW : '#bcd6ee', marginTop: 2}}>{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Finale: React.FC<{t: number}> = ({t}) => {
  const a = M.w_one - 0.05;
  const o = win(t, M.total + 0.1, M.cta, 0.2);
  if (o <= 0) return null;
  const p0 = backOut(clamp((t - M.total) / 0.3));
  const p = backOut(clamp((t - a) / 0.3));
  const g = t > a && t - a < 0.5 ? Math.sin(t * 90) * 10 * (1 - (t - a) / 0.5) : 0;
  return (
    <div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: 100, lineHeight: '130px', marginBottom: 30, color: '#fff', transform: `scale(${p0})`, textShadow: '0 8px 0 rgba(0,0,0,.6)', ...stroke(4)}}>পুরো যাত্রা</div>
      <div style={{fontFamily: DISPLAY, fontSize: 230, lineHeight: '230px', color: O.YELLOW, transform: `scale(${t > a ? p : 0}) translateX(${g}px) rotate(-3deg)`, textShadow: `${g}px 0 rgba(255,40,80,.9), ${-g}px 0 rgba(40,220,255,.9), 0 0 60px rgba(255,212,0,.6), 0 12px 0 rgba(0,0,0,.6)`, ...stroke(6)}}>১–৩ দিন</div>
    </div>
  );
};

const CTA: React.FC<{t: number}> = ({t}) => {
  const a = M.cta;
  const o = smooth(ramp(t, a - 0.1, a + 0.25));
  if (o <= 0) return null;
  const p1 = backOut(clamp((t - a) / 0.3));
  const fill = smooth(ramp(t, a + 0.2, a + 1.5));
  const pulse = 1 + 0.06 * Math.sin((t - a) * 8);
  const subs = Math.round(48 + (1000 - 48) * fill);
  return (
    <div style={{position: 'absolute', inset: 0, paddingTop: 200, textAlign: 'center', opacity: o, background: 'radial-gradient(ellipse at 50% 30%, rgba(2,7,15,.88) 0%, rgba(2,7,15,.6) 45%, rgba(2,7,15,0) 75%)'}}>
      <div style={{fontFamily: DISPLAY, fontSize: 120, color: '#fff', transform: `scale(${p1})`, ...stroke(4), textShadow: '0 8px 0 rgba(0,0,0,.6)'}}>আমাদের লক্ষ্য</div>
      <div style={{fontFamily: DISPLAY, fontSize: 170, lineHeight: '170px', color: O.YELLOW, transform: `scale(${p1})`, ...stroke(5), textShadow: '0 0 50px rgba(255,212,0,.6), 0 10px 0 rgba(0,0,0,.6)'}}>১,০০০</div>
      <div style={{fontFamily: DISPLAY, fontSize: 110, color: '#fff', transform: `scale(${p1})`, ...stroke(4)}}>ফলোয়ার</div>
      <div style={{width: 860, height: 34, margin: '26px auto 0', borderRadius: 17, background: 'rgba(255,255,255,.14)', border: '3px solid rgba(255,255,255,.4)', overflow: 'hidden'}}>
        <div style={{width: `${(subs / 1000) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${O.RED}, ${O.YELLOW})`, boxShadow: `0 0 20px ${O.YELLOW}`}} />
      </div>
      <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 40, color: '#dff3ff', marginTop: 10}}>{bn(subs)} / ১,০০০</div>
      <div style={{display: 'inline-block', marginTop: 30, background: O.RED, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 56, padding: '18px 44px', borderRadius: 18, transform: `scale(${backOut(clamp((t - a - 0.3) / 0.3)) * pulse})`, boxShadow: `0 0 40px ${O.RED}`}}>ফলো করুন</div>
      <div style={{fontFamily: HEAVY, fontWeight: 800, fontSize: 42, color: O.YELLOW, marginTop: 18}}>{O.HANDLE}</div>
    </div>
  );
};

// ---------- main ----------
export const FoodShortBn: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  _t = t;
  const i = secIdx(t);
  const s = SECS[i];
  const end = SECS[i + 1] ? SECS[i + 1].a : END;
  const imp = impactAt(t);
  const gutFocus = Math.max(on('mouth'), on('swallow'), on('stomach'), on('small'), on('liver'), on('large'), on('total'));
  const state: BodyState = {
    reveal: 10, explode: 0, heartPhase: t * 1.2, breathPhase: t * 0.25, flowTime: t * 0.7, sugar: 0, muscle: 0,
    hl: {heart: 0, brain: 0, liver: on('liver') + 0.3 * on('small'), lung: 0, gut: 0, stomach: 0, kidney: 0},
    dim: 0.65 * gutFocus, skinFade: Math.max(on('mouth'), on('swallow'), on('stomach'), 0.6 * on('small'), 0.6 * on('liver'), 0.5 * on('large')), head: on('mouth') * 0.3, spin: 0, cells: 0.35 * (1 - gutFocus), skel: 0, gi: 1,
  };
  const g: GutState = {
    t,
    hl: {
      teeth: on('mouth'), esophagus: on('swallow'), stomach_hd: on('stomach'),
      smallint: Math.max(on('small'), 0.4 * on('liver')), largeint: on('large'),
      gallbladder: 0.4 * on('liver'), pancreas: 0.3 * on('liver'),
    },
    dim: 0.55 * Math.max(on('mouth'), on('swallow'), on('stomach'), on('small'), on('liver'), on('large')),
    flow: t * 1.1,
    gold: smooth(ramp(t, M.w_nutrients - 0.2, M.w_nutrients + 0.6)) * (t < M.large + 0.3 ? 1 : 0),
    bolus: bolusAt(t),
    trace: smooth(ramp(t, M.total + 0.1, M.w_one + 0.2)) * (1 - smooth(ramp(t, M.cta - 0.2, M.cta + 0.3))),
    acid: win(t, M.stomach + 0.2, M.small, 0.4) * (0.5 + 0.5 * smooth(ramp(t, M.w_acid - 0.1, M.w_acid + 0.3))),
    nutrients: win(t, M.w_nutrients - 0.1, M.large, 0.4),
    water: win(t, M.w_water - 0.2, M.total + 0.3, 0.3),
    crumbs: win(t, M.w_crush - 0.05, M.swallow, 0.2),
  };
  const {pos, target} = camAt(t);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #0d3157 0%, #061527 50%, #02070f 100%)'}}>
      <O.Fonts />
      <style>{`@font-face { font-family: 'BnDisplay'; src: url(${staticFile('fonts/noto-sans-bengali-bengali-900-normal.woff2')}) format('woff2'); font-weight: 400 900; }`}</style>
      <AbsoluteFill style={{transform: `scale(${1 + 0.06 * imp})`}}>
        <ThreeCanvas width={W_} height={H_} camera={{fov: 35, near: 0.01, far: 100, position: [0, 1.2, 5]}} gl={{antialias: true, alpha: true}}>
          <CameraRig pos={pos} target={target} fov={35} />
          <Environment t={t * 0.5} road={0} horn={0} hornAge={0} tint={0} />
          <GutParts g={g} />
          <RealBody s={state} />
        </ThreeCanvas>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)'}} />
        <Hook t={t} />
        <SectionHeader t={t} s={s} end={end} />
        <Sticker t={t} at={M.w_crush} until={M.w_saliva + 0.9} text="কচমচ!" color="#ffd447" x={760} y={1040} rot={8} />
        <Sticker t={t} at={M.w_saliva} until={M.swallow} text="লালা" sub="শর্করা ভাঙা শুরু" color="#7cf0ff" x={330} y={880} rot={-6} size={90} />
        <Stopwatch t={t} />
        <Sticker t={t} at={M.w_eight} until={M.stomach} text="≈ ৮ সেকেন্ড" color="#ff8fa3" x={700} y={850} rot={5} />
        <Sticker t={t} at={M.w_acid} until={M.small} text="pH ≈ ২" sub="লেবুর রসের মতো টক" color="#b6ff3a" x={300} y={1060} rot={-7} size={100} />
        <Sticker t={t} at={M.w_lining} until={M.small} text="নতুন আস্তরণ" sub="কয়েক দিন পরপর" color="#ffffff" x={740} y={830} rot={6} size={80} />
        <Tape t={t} />
        <Sticker t={t} at={M.w_nutrients} until={M.liver} text="পুষ্টি" sub="→ রক্তে" color="#ffd447" x={540} y={830} rot={-4} size={90} />
        <Sticker t={t} at={M.w_storing} until={M.large} text="জমা · বাছাই" color="#ff7a5a" x={540} y={1090} rot={-3} size={88} />
        <Sticker t={t} at={M.w_water} until={M.total} text="💧 পানি শোষণ" color="#5cc8ff" x={540} y={1090} rot={4} size={92} />
        <Finale t={t} />
        <CTA t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: 0.22 * imp * imp, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${150 * imp}px ${s.color}`}} />
      <JourneyBar t={t} />
      <Caption t={t} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontFamily: DISPLAY, fontSize: 40, color: '#fff', letterSpacing: 2, textShadow: '0 0 14px rgba(80,180,255,.7), 0 3px 0 #000'}}>
        FACTOMIND <span style={{color: O.YELLOW}}>3D</span>
      </div>
      <Audio src={staticFile('food/mix_bn.wav')} />
    </AbsoluteFill>
  );
};
