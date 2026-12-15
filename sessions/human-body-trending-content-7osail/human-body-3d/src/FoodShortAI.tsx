import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import * as O from './Overlays';
import W from './food_v2_words.json';
import M from './food_v2_marks.json';

export const FOOD_AI_FRAMES = Math.ceil(M.total_len * 30);
const FPS = 30;
const W_ = 1080, H_ = 1920;
const {clamp, ramp, smooth, win} = O;
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const backOut = (x: number) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
type V3 = [number, number, number];
const DISPLAY = '"Anton", Impact, sans-serif';
const HEAVY = '"MontserratX", "Arial Black", sans-serif';
const END = M.total_len;

// ---------- sections ----------
type Cam = {t: V3; r: number; ang: number; cy: number};
type Sec = {key: string; a: number; title?: string; chip?: string; color: string; cam: Cam; stop: number; clock: string};
const SECS: Sec[] = [
  {key: 'hook', a: 0, color: O.YELLOW, cam: {t: [0, 1.47, 0.05], r: 0.5, ang: 0.35, cy: 1.49}, stop: 0, clock: '0 SEC'},
  {key: 'mouth', a: M.mouth, title: 'MOUTH', chip: 'Teeth crush · saliva starts digesting', color: '#ffd447', cam: {t: [0, 1.47, 0.05], r: 0.5, ang: 0.35, cy: 1.49}, stop: 0, clock: '0 SEC'},
  {key: 'swallow', a: M.swallow, title: 'ESOPHAGUS', chip: 'Muscle waves push it down', color: '#ff8fa3', cam: {t: [0, 1.33, 0], r: 0.78, ang: 1.1, cy: 1.36}, stop: 1, clock: '8 SEC'},
  {key: 'stomach', a: M.stomach, title: 'STOMACH', chip: 'Acid bath · 2–4 hours', color: '#b6ff3a', cam: {t: [0.045, 1.135, 0.04], r: 0.55, ang: 0.45, cy: 1.16}, stop: 2, clock: '2–4 HRS'},
  {key: 'small', a: M.small, title: 'SMALL INTESTINE', chip: 'Pulls nutrients into the blood', color: '#ffd447', cam: {t: [0.005, 0.97, 0.05], r: 0.72, ang: -0.15, cy: 1.0}, stop: 3, clock: '~6 HRS'},
  {key: 'liver', a: M.liver, title: 'LIVER', chip: 'Checks · stores · sorts', color: '#ff7a5a', cam: {t: [-0.03, 1.12, 0.04], r: 0.8, ang: -0.55, cy: 1.15}, stop: 3, clock: '~6 HRS'},
  {key: 'large', a: M.large, title: 'LARGE INTESTINE', chip: 'Water gets squeezed out', color: '#5cc8ff', cam: {t: [0, 0.95, 0.02], r: 0.85, ang: 0.25, cy: 0.98}, stop: 4, clock: '6+ HRS'},
  {key: 'total', a: M.total, color: O.YELLOW, cam: {t: [0, 1.0, 0], r: 2.75, ang: 0.0, cy: 1.02}, stop: 5, clock: '1–3 DAYS'},
  {key: 'cta', a: M.cta, color: O.YELLOW, cam: {t: [0, 1.0, 0], r: 2.75, ang: 0.0, cy: 1.02}, stop: 5, clock: '1–3 DAYS'},
];
const HITS: [number, number][] = [[0.5, 0.7], [M.mouth, 0.8], [M.w_crush, 0.7], [M.swallow, 0.9], [M.w_eight, 0.7], [M.stomach, 0.9], [M.w_acid, 0.6], [M.small, 0.9], [M.w_six, 0.6], [M.liver, 0.25], [M.large, 0.25], [M.total, 0.6], [M.w_one, 1]];
const secIdx = (t: number) => {
  let i = 0;
  while (i < SECS.length - 1 && t >= SECS[i + 1].a - 0.25) i++;
  return i;
};
const impactAt = (t: number) => {
  let v = 0;
  for (const [a, w] of HITS) if (t >= a - 0.02 && t < a + 0.8) v = Math.max(v, w * Math.exp(-(t - a + 0.02) * 6));
  return v;
};
const on = (key: string, f = 0.4) => {
  const i = SECS.findIndex((x) => x.key === key);
  return win(0 + _t, SECS[i].a - 0.2, (SECS[i + 1]?.a ?? END) + 0.2, f);
};
let _t = 0;

// ---------- AI scenes: images with motion + one AI video clip ----------
type Shot = {a: number; b: number; src: string; video?: boolean; vFrom?: number; z0: number; z1: number; x0: number; x1: number; y0: number; y1: number};
const SHOTS: Shot[] = [
  {a: 0, b: M.mouth, src: 'food/ai/eso_clip.mp4', video: true, vFrom: 0, z0: 1.0, z1: 1.06, x0: 0, x1: 0, y0: 0, y1: 0},
  {a: M.mouth, b: M.swallow, src: 'food/ai/mouth.png', z0: 1.04, z1: 1.16, x0: 0, x1: -20, y0: 0, y1: 10},
  {a: M.swallow, b: M.stomach, src: 'food/ai/eso.png', z0: 1.04, z1: 1.2, x0: 0, x1: 0, y0: -40, y1: 50},
  {a: M.stomach, b: M.small, src: 'food/ai/stomach.png', z0: 1.03, z1: 1.15, x0: 10, x1: -10, y0: 0, y1: 0},
  {a: M.small, b: M.liver, src: 'food/ai/small.png', z0: 1.15, z1: 1.04, x0: 0, x1: 0, y0: 20, y1: -20},
  {a: M.liver, b: M.large, src: 'food/ai/liver.png', z0: 1.04, z1: 1.14, x0: -15, x1: 15, y0: 0, y1: 0},
  {a: M.large, b: M.total, src: 'food/ai/large.png', z0: 1.04, z1: 1.14, x0: 0, x1: 0, y0: -10, y1: 15},
  {a: M.total, b: END + 1, src: 'food/ai/body_front.png', z0: 1.18, z1: 1.0, x0: 0, x1: 0, y0: 60, y1: 0},
];
const XF = 0.22; // crossfade
const Scenes: React.FC<{t: number}> = ({t}) => (
  <>
    {SHOTS.map((s, i) => {
      if (t < s.a - XF || t > s.b + XF) return null;
      const k = clamp((t - s.a) / Math.max(0.1, s.b - s.a));
      const e = k * k * (3 - 2 * k);
      const z = lerp(s.z0, s.z1, e), x = lerp(s.x0, s.x1, e), y = lerp(s.y0, s.y1, e);
      const o = i === 0 ? clamp((s.b + XF - t) / XF) : clamp((t - s.a + XF) / XF) * (t > s.b ? clamp((s.b + XF - t) / XF) : 1);
      const punch = 1 + 0.06 * Math.exp(-Math.max(0, t - s.a) * 6) * (i === 0 ? 0 : 1);
      const style: React.CSSProperties = {position: 'absolute', inset: 0, width: W_, height: H_, objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${z * punch})`};
      return (
        <AbsoluteFill key={i} style={{opacity: o}}>
          {s.video ? (
            <Sequence from={Math.round((s.a - (s.vFrom ?? 0)) * FPS)} layout="none">
              <OffthreadVideo src={staticFile(s.src)} muted style={style} />
            </Sequence>
          ) : (
            <Img src={staticFile(s.src)} style={style} />
          )}
        </AbsoluteFill>
      );
    })}
  </>
);
// floating golden particles + slow light sweep over the stills
const Motes: React.FC<{t: number}> = ({t}) => (
  <svg width={W_} height={H_} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
    {Array.from({length: 46}, (_, i) => {
      const r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = (Math.sin(i * 78.233) * 12543.123) % 1;
      const x = Math.abs(r1) * W_ + Math.sin(t * 0.6 + i) * 30;
      const y = (H_ + Math.abs(r2) * H_ - t * (25 + (i % 6) * 10)) % H_;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
      return <circle key={i} cx={x} cy={y} r={1.5 + (i % 4)} fill={i % 3 ? '#ffd27a' : '#9fd6ff'} opacity={0.55 * tw} />;
    })}
  </svg>
);

// ---------- captions ----------
type Wd = {w: string; a: number; b: number; key: boolean};
const KEYW = /^(food|body|bite|mouth|teeth|crush|saliva|starch|swallow|muscle|stomach|eight|seconds|acid|strong|lining|small|intestine|six|meters|nutrients|blood|liver|large|water|squeezed|one|three|days|subscribe|factomind)$/i;
const CHUNKS: {words: Wd[]; a: number; b: number}[] = (() => {
  const out: {words: Wd[]; a: number; b: number}[] = [];
  let cur: Wd[] = [];
  (W as Array<[number, number, string]>).forEach(([a, b, raw], i, arr) => {
    const clean = raw.replace(/[^\w']/g, '');
    cur.push({w: raw.replace(/[.,:;!?]+$/, ''), a, b, key: KEYW.test(clean)});
    const len = cur.reduce((x, y) => x + y.w.length + 1, 0);
    const next = arr[i + 1];
    if (cur.length >= 3 || len > 15 || /[.,:;!?]$/.test(raw) || !next || next[0] - b > 0.3) {
      out.push({words: cur, a: cur[0].a, b: cur[cur.length - 1].b});
      cur = [];
    }
  });
  return out;
})();
const Caption: React.FC<{t: number}> = ({t}) => {
  if (t >= M.cta - 0.05) return null;
  const idx = CHUNKS.findIndex((c, i) => t >= c.a - 0.05 && t < Math.min(c.b + 0.3, CHUNKS[i + 1] ? CHUNKS[i + 1].a - 0.05 : c.b + 0.3));
  if (idx < 0) return null;
  const c = CHUNKS[idx];
  const enter = backOut(clamp((t - c.a + 0.05) / 0.14));
  return (
    <div style={{position: 'absolute', left: 50, right: 170, top: 1250, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 30px', maxWidth: 860, transform: `scale(${0.7 + 0.3 * enter})`}}>
        {c.words.map((wd, i) => {
          const active = t >= wd.a - 0.03 && t < (c.words[i + 1] ? c.words[i + 1].a - 0.03 : wd.b + 0.05);
          const pop = active ? backOut(clamp((t - wd.a + 0.03) / 0.12)) : 0;
          return (
            <span key={i} style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 78, textTransform: 'uppercase', color: active ? O.YELLOW : wd.key ? '#FFE766' : '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', display: 'inline-block', transform: `scale(${1 + 0.1 * pop}) rotate(${-2 * pop}deg)`, textShadow: active ? '0 0 30px rgba(255,212,0,0.6), 0 7px 0 #000' : '0 7px 0 #000'}}>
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
  const o = 1 - smooth(ramp(t, M.mouth - 0.3, M.mouth));
  if (o <= 0) return null;
  // full on frame 0; slams again on the cut to the mouth
  const k = t < 0.5 ? 1 : backOut(clamp((t - 0.5) / 0.28));
  const sc = t < 0.5 ? 1 : 0.6 + 0.4 * k;
  const g = t >= 0.5 && t < 0.9 ? Math.sin(t * 95) * 9 * (1 - (t - 0.5) / 0.4) : 0;
  return (
    <div style={{position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: 150, lineHeight: '160px', color: '#fff', transform: `scale(${sc}) translateX(${g}px)`, textShadow: `${g}px 0 rgba(255,40,80,.85), ${-g}px 0 rgba(40,220,255,.85), 0 8px 0 rgba(0,0,0,.6)`, ...stroke(5)}}>FOLLOW</div>
      <div style={{fontFamily: DISPLAY, fontSize: 190, lineHeight: '195px', color: O.YELLOW, transform: `scale(${sc}) rotate(-2deg)`, textShadow: '0 0 45px rgba(255,212,0,.55), 0 10px 0 rgba(0,0,0,.6)', ...stroke(6)}}>ONE BITE</div>
    </div>
  );
};

const SectionHeader: React.FC<{t: number; s: Sec; end: number}> = ({t, s, end}) => {
  if (!s.title) return null;
  const o = win(t, s.a - 0.05, end - 0.1, 0.2);
  if (o <= 0) return null;
  const p = backOut(clamp((t - s.a) / 0.32));
  const fs = Math.min(170, Math.floor(1500 / s.title.length));
  return (
    <div style={{position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: fs, lineHeight: `${fs + 10}px`, color: s.color, transform: `scale(${0.4 + 0.6 * p})`, textShadow: `0 0 50px ${s.color}88, 0 10px 0 rgba(0,0,0,.6)`, ...stroke(5)}}>{s.title}</div>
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
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: 64, color: '#fff', ...stroke(4)}}>{Math.floor(sec)}s</div>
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
    <div style={{position: 'absolute', left: 110, right: 190, top: 1110, opacity: o}}>
      <div style={{height: 46, borderRadius: 8, background: '#ffd447', border: '4px solid #000', width: `${k * 100}%`, position: 'relative', overflow: 'hidden', boxShadow: '0 0 20px rgba(255,212,0,.6)'}}>
        {Array.from({length: 61}, (_, i) => <div key={i} style={{position: 'absolute', left: `${(i / 60) * 100 / Math.max(k, 0.01)}%`, top: 0, width: 3, height: i % 10 === 0 ? 30 : 14, background: '#000'}} />)}
      </div>
      <div style={{fontFamily: DISPLAY, fontSize: 84, color: O.YELLOW, textAlign: 'right', marginTop: -6, ...stroke(5), textShadow: '0 6px 0 rgba(0,0,0,.6)'}}>{m.toFixed(1)} M</div>
    </div>
  );
};

const JourneyBar: React.FC<{t: number}> = ({t}) => {
  const i = secIdx(t);
  const s = SECS[i];
  const prev = SECS[Math.max(0, i - 1)];
  const stop = lerp(prev.stop, s.stop, smooth(ramp(t, s.a, s.a + 0.8)));
  const o = smooth(ramp(t, M.mouth - 0.2, M.mouth + 0.3)) * (1 - smooth(ramp(t, M.total - 0.2, M.total + 0.2)));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', top: 150, left: 110, right: 110, opacity: o, display: 'flex', alignItems: 'center', gap: 20}}>
      <div style={{flex: 1, height: 14, borderRadius: 7, background: 'rgba(255,255,255,.14)', border: '2px solid rgba(255,255,255,.3)'}}>
        <div style={{width: `${Math.min(1, stop / 4) * 100}%`, height: '100%', borderRadius: 7, background: `linear-gradient(90deg, ${O.RED}, ${O.YELLOW})`, boxShadow: `0 0 14px ${O.YELLOW}`}} />
      </div>
      <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 34, color: O.YELLOW, whiteSpace: 'nowrap', ...stroke(6)}}>⏱ {s.clock}</div>
    </div>
  );
};

const Finale: React.FC<{t: number}> = ({t}) => {
  const a = M.w_one - 0.05;
  const o = smooth(ramp(t, M.total, M.total + 0.2));
  if (o <= 0) return null;
  const p0 = backOut(clamp((t - M.total) / 0.3));
  const p = backOut(clamp((t - a) / 0.3));
  const g = t > a && t - a < 0.5 ? Math.sin(t * 90) * 10 * (1 - (t - a) / 0.5) : 0;
  return (
    <div style={{position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: 230, lineHeight: '230px', color: O.YELLOW, transform: `scale(${t > a ? p : 0}) translateX(${g}px) rotate(-3deg)`, textShadow: `${g}px 0 rgba(255,40,80,.9), ${-g}px 0 rgba(40,220,255,.9), 0 0 60px rgba(255,212,0,.6), 0 12px 0 rgba(0,0,0,.6)`, ...stroke(6)}}>1–3 DAYS</div>
    </div>
  );
};

const CTA: React.FC<{t: number}> = ({t}) => {
  const a = M.cta;
  const o = smooth(ramp(t, a - 0.05, a + 0.25));
  if (o <= 0) return null;
  const p = backOut(clamp((t - a) / 0.3));
  return (
    <div style={{position: 'absolute', left: 50, right: 170, top: 1270, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(2,8,20,.82)', border: `3px solid ${O.RED}`, borderRadius: 40, padding: '14px 30px', transform: `scale(${p})`, boxShadow: '0 0 26px rgba(255,59,74,.45)'}}>
        <div style={{width: 46, height: 32, borderRadius: 9, background: O.RED, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 0, height: 0, borderLeft: '13px solid #fff', borderTop: '8px solid transparent', borderBottom: '8px solid transparent', marginLeft: 3}} />
        </div>
        <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 38, color: '#fff'}}>Subscribe for more 3D science</div>
      </div>
    </div>
  );
};

// ---------- main ----------
export const FoodShortAI: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  _t = t;
  const i = secIdx(t);
  const s = SECS[i];
  const end = SECS[i + 1] ? SECS[i + 1].a : END;
  const imp = impactAt(t);
  return (
    <AbsoluteFill style={{background: '#02070f'}}>
      <O.Fonts />
      <AbsoluteFill style={{transform: `scale(${1 + 0.06 * imp})`}}>
        <Scenes t={t} />
        <Motes t={t} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
        <Hook t={t} />
        <SectionHeader t={t} s={s} end={end} />
        <Sticker t={t} at={M.w_crush} until={M.swallow - 0.1} text="CRUNCH!" color="#ffd447" x={560} y={1060} rot={6} />
        <Stopwatch t={t} />
        <Sticker t={t} at={M.w_eight} until={M.stomach} text="≈ 8 SEC" color="#ff8fa3" x={600} y={1060} rot={4} size={100} />
        <Sticker t={t} at={M.w_acid} until={M.small} text="pH ≈ 2" color="#b6ff3a" x={470} y={1070} rot={-5} size={110} />
        <Tape t={t} />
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
      <Audio src={staticFile('food/mix_ai.wav')} />
    </AbsoluteFill>
  );
};
