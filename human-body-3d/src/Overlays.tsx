import React from 'react';
import {staticFile} from 'remotion';

// ---------- shared helpers ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const win = (t: number, a: number, b: number, f = 0.4) => smooth(ramp(t, a, a + f)) * (1 - smooth(ramp(t, b - f, b)));
const backOut = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const CHANNEL = 'FACTOMIND 3D';
export const HANDLE = '@factomind3d';
export const YELLOW = '#FFD400';
export const RED = '#FF3B4A';
const DISPLAY = '"Anton", Impact, sans-serif';
const HEAVY = '"MontserratX", "Arial Black", sans-serif';
const BODY = '"Inter", "Helvetica Neue", Arial, sans-serif';

export const Fonts: React.FC = () => (
  <style>{`
    @font-face { font-family: 'Anton'; src: url(${staticFile('fonts/anton-latin-400-normal.woff2')}) format('woff2'); font-weight: 400; }
    @font-face { font-family: 'MontserratX'; src: url(${staticFile('fonts/montserrat-latin-900-normal.woff2')}) format('woff2'); font-weight: 900; }
    @font-face { font-family: 'MontserratX'; src: url(${staticFile('fonts/montserrat-latin-800-normal.woff2')}) format('woff2'); font-weight: 800; }
  `}</style>
);

// ---------- 3D -> screen projection ----------
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const project = (p: V3, pos: V3, target: V3, fov = 35, w = 1920, h = 1080) => {
  const f = norm(sub(target, pos));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const d = sub(p, pos);
  const z = dot(d, f);
  const th = Math.tan((fov * Math.PI) / 360);
  const nx = dot(d, r) / (z * th * (w / h));
  const ny = dot(d, u) / (z * th);
  return {x: ((nx + 1) / 2) * w, y: ((1 - ny) / 2) * h, z};
};

// ---------- kinetic captions ----------
const KEYWORDS = /^(heart|brain|universe|machine|complex|separate|parts|works|apart|together|piece|second|seconds|minutes|twenty|thousands|moment|horn|faster|pupils|widened|breathing|sugar|blood|muscles|jump|freeze|zoom|conscious|repairing|noticing|system|under)$/i;
type Word = {w: string; a: number; b: number; key: boolean};
type Chunk = {words: Word[]; a: number; b: number};

export const buildChunks = (caps: Array<[number, number, string]>): Chunk[] => {
  const chunks: Chunk[] = [];
  for (const [a, b, text] of caps) {
    const raw = text.split(/\s+/).filter(Boolean);
    const weights = raw.map((w) => w.replace(/[^\w']/g, '').length + 2);
    const tot = weights.reduce((x, y) => x + y, 0);
    let acc = 0;
    const words: Word[] = raw.map((w, i) => {
      const wa = a + ((b - a) * acc) / tot;
      acc += weights[i];
      const wb = a + ((b - a) * acc) / tot;
      const clean = w.replace(/[^\w']/g, '');
      return {w: w.replace(/[.,]$/, ''), a: wa, b: wb, key: KEYWORDS.test(clean) || /\d/.test(clean)};
    });
    let cur: Word[] = [];
    words.forEach((wd, i) => {
      cur.push(wd);
      const len = cur.reduce((x, y) => x + y.w.length + 1, 0);
      const punct = /[,.!?]$/.test(raw[i]);
      if (cur.length >= 4 || len > 20 || punct || i === words.length - 1) {
        chunks.push({words: cur, a: cur[0].a, b: cur[cur.length - 1].b});
        cur = [];
      }
    });
  }
  return chunks;
};

export const KineticCaption: React.FC<{t: number; chunks: Chunk[]}> = ({t, chunks}) => {
  const idx = chunks.findIndex((c, i) => t >= c.a - 0.06 && t < Math.min(c.b + 0.35, chunks[i + 1] ? chunks[i + 1].a - 0.06 : c.b + 0.35));
  if (idx < 0) return null;
  const c = chunks[idx];
  const enter = backOut(clamp((t - (c.a - 0.06)) / 0.16));
  const exit = 1 - smooth(ramp(t, c.b + 0.2, c.b + 0.35));
  return (
    <div style={{position: 'absolute', bottom: 92, width: '100%', display: 'flex', justifyContent: 'center', opacity: exit}}>
      <div style={{display: 'flex', gap: 36, transform: `scale(${0.75 + 0.25 * enter})`, transformOrigin: 'center bottom'}}>
        {c.words.map((wd, i) => {
          const active = t >= wd.a - 0.03 && t < wd.b + 0.02;
          const said = t >= wd.a - 0.03;
          const pop = active ? backOut(clamp((t - wd.a + 0.03) / 0.12)) : 0;
          const color = active ? YELLOW : wd.key ? (said ? '#FFE766' : '#ffffff') : '#ffffff';
          return (
            <span
              key={i}
              style={{
                fontFamily: HEAVY,
                fontWeight: 900,
                fontSize: 70,
                textTransform: 'uppercase',
                color,
                WebkitTextStroke: '9px #000',
                paintOrder: 'stroke fill',
                letterSpacing: 0.5,
                display: 'inline-block',
                transform: `scale(${1 + 0.16 * pop}) rotate(${active ? -2 * pop : 0}deg) translateY(${-6 * pop}px)`,
                textShadow: active ? '0 0 28px rgba(255,212,0,0.55), 0 6px 0 #000' : '0 6px 0 #000',
                opacity: said ? 1 : 0.92,
              }}
            >
              {wd.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- title ----------
export const KineticTitle: React.FC<{t: number}> = ({t}) => {
  const o = 1 - smooth(ramp(t, 14.8, 15.8));
  if (t < 0.6 || o <= 0) return null;
  const line = (start: number) => backOut(clamp((t - start) / 0.5));
  const glitch = t < 2.3 && t > 1.5 ? Math.sin(t * 90) * 6 * (1 - ramp(t, 1.5, 2.3)) : 0;
  const pre = smooth(ramp(t, 0.6, 1.2));
  const letters = 'PRESENTS';
  return (
    <div style={{position: 'absolute', left: 120, top: 250, opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: 34, letterSpacing: 4 + 6 * pre, color: YELLOW, opacity: pre, textShadow: '0 0 18px rgba(255,212,0,0.5)'}}>
        {CHANNEL} <span style={{color: '#cfe9ff', fontFamily: BODY, fontSize: 20, letterSpacing: 8, fontWeight: 600}}>{letters}</span>
      </div>
      {['THE ENTIRE', 'HUMAN BODY'].map((txt, i) => {
        const p = line(1.4 + i * 0.25);
        return (
          <div key={txt} style={{overflow: 'hidden', height: 150, marginTop: i ? -8 : 10}}>
            <div
              style={{
                fontFamily: DISPLAY,
                fontSize: 150,
                lineHeight: '150px',
                color: i ? YELLOW : '#fff',
                transform: `translateY(${(1 - p) * 160}px) translateX(${i ? -glitch : glitch}px)`,
                textShadow: `${glitch * 0.8}px 0 rgba(255,40,80,0.8), ${-glitch * 0.8}px 0 rgba(40,220,255,0.8), 0 8px 0 rgba(0,0,0,0.65)`,
                WebkitTextStroke: '3px rgba(0,0,0,0.5)',
              }}
            >
              {txt}
            </div>
          </div>
        );
      })}
      <div style={{display: 'flex', alignItems: 'center', marginTop: 22, opacity: smooth(ramp(t, 2.4, 3.0))}}>
        <div style={{width: 160 * smooth(ramp(t, 2.4, 3.4)), height: 6, background: RED, boxShadow: `0 0 18px ${RED}`}} />
        <div style={{fontFamily: HEAVY, fontWeight: 800, fontSize: 32, color: '#fff', marginLeft: 22, textTransform: 'uppercase', letterSpacing: 2}}>How every system works together</div>
      </div>
    </div>
  );
};

// ---------- organ callout (ring + leader line + label) ----------
export const Callout: React.FC<{t: number; a: number; b: number; x: number; y: number; label: string; sub?: string; color: string; side?: 1 | -1; r?: number}> = ({t, a, b, x, y, label, sub, color, side = -1, r = 70}) => {
  const o = win(t, a, b, 0.25);
  if (o <= 0) return null;
  const ring = backOut(clamp((t - a) / 0.35));
  const line = smooth(ramp(t, a + 0.15, a + 0.55));
  const lab = backOut(clamp((t - a - 0.45) / 0.3));
  const ex = x + side * 260;
  const ey = y - 170;
  const ex2 = ex + side * 60;
  const len = Math.hypot(ex - x, ey - y) + 60;
  const rot = (t - a) * 60;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${x} ${y})`}>
          <circle r={r * ring} fill="none" stroke={color} strokeWidth={3} strokeDasharray="14 10" transform={`rotate(${rot})`} opacity={0.95} />
          <circle r={r * 1.22 * ring} fill="none" stroke={color} strokeWidth={1.5} strokeDasharray="3 9" transform={`rotate(${-rot * 0.7})`} opacity={0.6} />
          <circle r={7} fill={color} />
          <circle r={7 + 14 * ((t * 1.5) % 1)} fill="none" stroke={color} strokeWidth={2} opacity={1 - ((t * 1.5) % 1)} />
        </g>
        <polyline
          points={`${x + side * r * 0.7},${y - r * 0.7} ${ex},${ey} ${ex2},${ey}`}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeDasharray={len}
          strokeDashoffset={len * (1 - line)}
          style={{filter: `drop-shadow(0 0 6px ${color})`}}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          top: ey - 58,
          left: side > 0 ? ex2 + 12 : undefined,
          right: side < 0 ? 1920 - ex2 + 12 : undefined,
          transform: `scale(${lab})`,
          transformOrigin: side > 0 ? 'left center' : 'right center',
          textAlign: side > 0 ? 'left' : 'right',
        }}
      >
        <div style={{fontFamily: DISPLAY, fontSize: 64, color: '#fff', lineHeight: '70px', WebkitTextStroke: '2px rgba(0,0,0,0.6)', textShadow: `0 0 24px ${color}, 0 5px 0 rgba(0,0,0,0.7)`}}>{label}</div>
        {sub ? (
          <div style={{display: 'inline-block', marginTop: 4, background: color, color: '#000', fontFamily: HEAVY, fontWeight: 900, fontSize: 24, padding: '4px 12px', borderRadius: 6, textTransform: 'uppercase'}}>{sub}</div>
        ) : null}
      </div>
    </div>
  );
};

// ---------- screen HUD frame ----------
export const HudFrame: React.FC<{t: number}> = ({t}) => {
  const o = smooth(ramp(t, 0.8, 2.0)) * 0.9;
  const c = 'rgba(120,210,255,0.55)';
  const L = 46;
  const corner = (style: React.CSSProperties) => <div style={{position: 'absolute', width: L, height: L, ...style}} />;
  const scanY = ((t * 0.18) % 1) * 1080;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none'}}>
      {corner({left: 36, top: 36, borderLeft: `3px solid ${c}`, borderTop: `3px solid ${c}`})}
      {corner({right: 36, top: 36, borderRight: `3px solid ${c}`, borderTop: `3px solid ${c}`})}
      {corner({left: 36, bottom: 36, borderLeft: `3px solid ${c}`, borderBottom: `3px solid ${c}`})}
      {corner({right: 36, bottom: 36, borderRight: `3px solid ${c}`, borderBottom: `3px solid ${c}`})}
      <div style={{position: 'absolute', left: 0, right: 0, top: scanY, height: 2, background: 'linear-gradient(90deg, transparent, rgba(120,210,255,0.25), transparent)'}} />
      <div style={{position: 'absolute', left: 52, top: 1080 - 66, fontFamily: BODY, fontSize: 14, letterSpacing: 4, color: 'rgba(160,215,255,0.6)'}}>
        SCAN {String(Math.floor(t * 30) % 10000).padStart(4, '0')} · BIO-SYSTEMS ONLINE
      </div>
    </div>
  );
};

// ---------- watermark (anti re-upload) ----------
export const Watermark: React.FC<{t: number}> = ({t}) => {
  const x = 960 + 640 * Math.sin(t * 0.11 + 0.6);
  const y = 520 + 330 * Math.sin(t * 0.17 + 1.9);
  return (
    <>
      <div style={{position: 'absolute', right: 70, top: 50, fontFamily: DISPLAY, fontSize: 38, letterSpacing: 2, color: '#fff', opacity: 0.9, textShadow: '0 0 16px rgba(80,180,255,0.6), 0 3px 0 rgba(0,0,0,0.6)'}}>
        FACTOMIND <span style={{color: YELLOW}}>3D</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          transform: 'translate(-50%,-50%) rotate(-12deg)',
          fontFamily: HEAVY,
          fontWeight: 900,
          fontSize: 44,
          color: 'rgba(255,255,255,0.13)',
          letterSpacing: 3,
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}
      >
        {HANDLE} · {CHANNEL}
      </div>
    </>
  );
};

// ---------- centre slam text ----------
export const Slam: React.FC<{t: number; a: number; b: number; text: string; color?: string; top?: number}> = ({t, a, b, text, color = '#fff', top}) => {
  const o = win(t, a, b, 0.2);
  if (o <= 0) return null;
  const p = backOut(clamp((t - a) / 0.25));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: top ?? 0, bottom: top === undefined ? 0 : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o}}>
      <div style={{fontFamily: DISPLAY, fontSize: 170, color, transform: `scale(${2.2 - 1.2 * p})`, letterSpacing: 4, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(120,220,255,0.7), 0 10px 0 rgba(0,0,0,0.6)'}}>{text}</div>
    </div>
  );
};

// ---------- outro card ----------
export const Outro: React.FC<{t: number; start: number; goal?: 'trailer' | 'full'}> = ({t, start, goal}) => {
  const o = smooth(ramp(t, start, start + 0.6));
  if (o <= 0) return null;
  const p1 = backOut(clamp((t - start - 0.3) / 0.5));
  const p2 = backOut(clamp((t - start - 0.8) / 0.5));
  const pulse = 1 + 0.05 * Math.sin((t - start) * 7);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, background: 'radial-gradient(ellipse at center, #0d3460 0%, #061527 55%, #02070f 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: DISPLAY, fontSize: 190, color: '#fff', transform: `scale(${p1})`, lineHeight: 1, textShadow: '0 0 50px rgba(80,180,255,0.7), 0 10px 0 rgba(0,0,0,0.6)'}}>
        FACTOMIND <span style={{color: YELLOW}}>3D</span>
      </div>
      <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 40, color: '#cfe9ff', letterSpacing: 10, marginTop: 18, opacity: p1}}>SCIENCE &amp; FACTS</div>
      <div style={{marginTop: 54, transform: `scale(${p2 * pulse})`, background: RED, color: '#fff', fontFamily: HEAVY, fontWeight: 900, fontSize: 44, padding: '18px 46px', borderRadius: 14, boxShadow: `0 0 40px ${RED}`}}>{goal === 'full' ? 'SUBSCRIBE FOR MORE 3D JOURNEYS' : 'SUBSCRIBE FOR THE FULL 20-MINUTE JOURNEY'}</div>
      <div style={{fontFamily: HEAVY, fontWeight: 800, fontSize: 34, color: YELLOW, marginTop: 30, opacity: p2}}>{HANDLE}</div>
      {goal ? <GoalBar t={t - start} goal={goal} /> : null}
    </div>
  );
};

// Chunks from real word timestamps (Whisper): [absStart, absEnd, word]
export const buildChunksFromWords = (ws: Array<[number, number, string]>): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  ws.forEach(([a, b, raw], i) => {
    const clean = raw.replace(/[^\w']/g, '');
    cur.push({w: raw.replace(/[.,;:!?]+$/, ''), a, b, key: KEYWORDS.test(clean) || /\d/.test(clean)});
    const next = ws[i + 1];
    const len = cur.reduce((x, y) => x + y.w.length + 1, 0);
    const punct = /[,.;:!?]$/.test(raw);
    const gap = next ? next[0] - b > 0.35 : true;
    if (cur.length >= 4 || len > 20 || punct || gap) {
      chunks.push({words: cur, a: cur[0].a, b: cur[cur.length - 1].b});
      cur = [];
    }
  });
  return chunks;
};

const GoalBar: React.FC<{t: number; goal: 'trailer' | 'full'}> = ({t, goal}) => {
  const o = smooth(ramp(t, 1.2, 1.8));
  const fill = smooth(ramp(t, 1.6, 3.4));
  return (
    <div style={{marginTop: 46, opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{fontFamily: DISPLAY, fontSize: 64, color: '#fff', letterSpacing: 2, textShadow: '0 4px 0 rgba(0,0,0,0.6)'}}>
        OUR GOAL: <span style={{color: YELLOW}}>1,000 SUBSCRIBERS</span> + <span style={{color: RED}}>1,000 LIKES</span>
      </div>
      <div style={{width: 900, height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.35)', marginTop: 16, overflow: 'hidden'}}>
        <div style={{width: `${6 + 94 * fill}%`, height: '100%', background: `linear-gradient(90deg, ${RED}, ${YELLOW})`, boxShadow: `0 0 18px ${YELLOW}`}} />
      </div>
      <div style={{fontFamily: HEAVY, fontWeight: 800, fontSize: 30, color: '#dff3ff', marginTop: 18, maxWidth: 1300, textAlign: 'center', lineHeight: 1.35}}>
        {goal === 'trailer'
          ? "Help this trailer reach 1,000 subscribers & 1,000 likes, and we'll release the FULL 20\u2011minute video!"
          : 'Help us reach 1,000 subscribers & 1,000 likes. More 3D journeys are coming!'}
      </div>
    </div>
  );
};
