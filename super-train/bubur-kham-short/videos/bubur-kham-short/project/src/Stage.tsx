import React from 'react';
import { Actor, ActorSpec, headTop } from './Puppet';
import { Line, clamp, popIn, lerp, easeIO } from './lib';

export type Cam = { z?: number; x?: number; y?: number };
export type Shot = {
  set: React.ReactNode; // svg (world coords)
  actors?: ActorSpec[];
  front?: React.ReactNode; // svg drawn over actors (world)
  fx?: React.ReactNode; // svg drawn over all in world
  cam?: Cam;
  anchors?: Record<string, { x: number; y: number; side?: 'up' | 'left' | 'right' }>;
  over?: React.ReactNode; // html, screen space
  dark?: number; // 0..1 overlay
  vignette?: number;
  pill?: string | null; // extra label pill
  noBubble?: boolean;
  cut?: boolean; // opt-in: cut in to the speaker during quotes (off: one stable frame)
  thought?: string[]; // ids whose bubbles are thought bubbles
  says?: { who: string; s: number; e: number; text: string; thought?: boolean; side?: 'up' | 'left' | 'right' }[];
};

export const camLerp = (t: number, a: number, b: number, c0: Cam, c1: Cam): Cam => {
  const p = easeIO(clamp((t - a) / Math.max(0.001, b - a)));
  return { z: lerp(c0.z ?? 1, c1.z ?? 1, p), x: lerp(c0.x ?? 960, c1.x ?? 960, p), y: lerp(c0.y ?? 540, c1.y ?? 540, p) };
};

const fixCam = (c?: Cam) => {
  const z = Math.max(1, c?.z ?? 1);
  const hw = 960 / z, hh = 540 / z;
  const x = clamp(c?.x ?? 960, hw, 1920 - hw);
  const y = clamp(c?.y ?? 540, hh, 1080 - hh);
  return { z, x, y };
};

const toScreen = (p: { x: number; y: number }, c: { z: number; x: number; y: number }) => ({ x: (p.x - c.x) * c.z + 960, y: (p.y - c.y) * c.z + 540 });

type Side = 'up' | 'left' | 'right';
/** where a bubble lands on screen (same maths as <Bubble>) */
const bubbleBox = (text: string, at: { x: number; y: number }, side?: Side) => {
  const len = [...text].length;
  const fs = 42, maxW = 640, perLine = 22;
  const lines = Math.max(1, Math.ceil(len / perLine));
  const w = Math.min(maxW, Math.max(200, (len / lines) * fs * 0.62 + 70));
  const h = lines * fs * 1.45 + 44;
  let sd: Side = side ?? 'up';
  let bx = at.x - w / 2, by = at.y - 40 - h;
  if (sd === 'up' && by < 92) sd = at.x > 960 ? 'left' : 'right';
  if (sd === 'left') { bx = at.x - 70 - w; by = at.y - h * 0.5 - 40; }
  if (sd === 'right') { bx = at.x + 70; by = at.y - h * 0.5 - 40; }
  bx = clamp(bx, 30, 1890 - w);
  by = clamp(by, 92, 1050 - h);
  return { bx, by, w, h, sd };
};
const Bubble: React.FC<{ text: string; at: { x: number; y: number }; pop: number; thought?: boolean; side?: 'up' | 'left' | 'right' }> = ({ text, at, pop, thought, side }) => {
  const len = [...text].length;
  const fs = 42;
  const maxW = 640;
  const perLine = 22;
  const lines = Math.max(1, Math.ceil(len / perLine));
  const w = Math.min(maxW, Math.max(200, (len / lines) * fs * 0.62 + 70));
  const h = lines * fs * 1.45 + 44;
  let sd = side ?? 'up';
  let bx = at.x - w / 2;
  let by = at.y - 40 - h;
  if (sd === 'up' && by < 92) sd = at.x > 960 ? 'left' : 'right';
  if (sd === 'left') { bx = at.x - 70 - w; by = at.y - h * 0.5 - 40; }
  if (sd === 'right') { bx = at.x + 70; by = at.y - h * 0.5 - 40; }
  bx = clamp(bx, 30, 1890 - w);
  by = clamp(by, 92, 1050 - h);
  const tailX = clamp(at.x, bx + 40, bx + w - 40);
  const sc = 0.6 + 0.4 * pop;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: clamp(pop * 3) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {!thought && sd === 'up' && <path d={`M${tailX - 22} ${by + h - 4} L${at.x} ${at.y - 8} L${tailX + 22} ${by + h - 4} Z`} fill="#fff" stroke="#2b1d14" strokeWidth={4} strokeLinejoin="round" />}
        {!thought && sd === 'left' && <path d={`M${bx + w - 4} ${by + h / 2 - 20} L${at.x - 16} ${at.y + 10} L${bx + w - 4} ${by + h / 2 + 20} Z`} fill="#fff" stroke="#2b1d14" strokeWidth={4} strokeLinejoin="round" />}
        {!thought && sd === 'right' && <path d={`M${bx + 4} ${by + h / 2 - 20} L${at.x + 16} ${at.y + 10} L${bx + 4} ${by + h / 2 + 20} Z`} fill="#fff" stroke="#2b1d14" strokeWidth={4} strokeLinejoin="round" />}
        {thought && <g fill="#fff" stroke="#2b1d14" strokeWidth={4}><circle cx={lerp(tailX, at.x, 0.4)} cy={lerp(by + h, at.y, 0.4) + 6} r={14} /><circle cx={lerp(tailX, at.x, 0.75)} cy={lerp(by + h, at.y, 0.75)} r={9} /></g>}
      </svg>
      <div
        style={{
          position: 'absolute', left: bx, top: by, width: w, minHeight: h, boxSizing: 'border-box',
          background: '#fff', border: '4px solid #2b1d14', borderRadius: thought ? 60 : 34, padding: '18px 26px',
          fontFamily: 'NotoBn', fontWeight: 700, fontSize: fs, lineHeight: 1.4, color: '#1b120c', textAlign: 'center',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${sc})`, transformOrigin: `${tailX - bx}px ${h}px`, boxShadow: '0 6px 0 rgba(0,0,0,0.18)',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Pill: React.FC<{ text: string; op: number; color?: string }> = ({ text, op, color = '#fffaf0' }) => (
  <div style={{ position: 'absolute', top: 26, left: 0, width: 1920, display: 'flex', justifyContent: 'center', opacity: op, transform: `translateY(${(1 - op) * -30}px)` }}>
    <div style={{ background: color, border: '4px solid #2b1d14', borderRadius: 40, padding: '6px 38px', fontFamily: 'NotoBn', fontWeight: 800, fontSize: 40, color: '#1b120c', boxShadow: '0 5px 0 rgba(0,0,0,0.25)' }}>{text}</div>
  </div>
);

export const Stage: React.FC<{ shot: Shot; t: number; f: number; lines: Line[] }> = ({ shot, t, f, lines }) => {
  let cam = fixCam({ z: 1 }); // locked wide: whole scene in one frame, no zoom
  // active dialogue
  const cur = lines.find((l) => l.k === 'd' && t >= l.s - 0.15 && t <= l.e + 0.45);
  const sq = (shot.says ?? []).find((q) => !q.thought && t >= q.s && t <= q.e);
  const speaking = sq ? ({ s: sq.s, e: sq.e, who: sq.who } as any) : lines.find((l) => l.k === 'd' && t >= l.s && t <= l.e);
  const spkAct = speaking ? (shot.actors ?? []).find((a) => (a.id ?? a.c) === speaking.who) : undefined;
  const actors = (shot.actors ?? []).map((a, idx) => {
    const isSpk = !!speaking && (a.id ?? a.c) === speaking.who;
    const r: any = { ...a, frame: f, talking: a.talking ?? isSpk };
    // speakers talk with their hands: a new gesture every beat (puppet-style pose swaps)
    if (isSpk && !a.lie && !a.walking) {
      const beat = Math.floor((t - speaking!.s) / 0.85);
      const seed = (idx * 7 + Math.floor(speaking!.s * 3)) % 5;
      const G: any[] = ['open', 'down', 'explain', 'open', 'chest', 'down'];
      const g = G[(beat + seed) % G.length];
      const free = (x: any) => x === undefined || x === 'down';
      if (t > speaking!.s + 0.25) {
        if (free(a.armR) && !a.itemR) r.armR = g === 'down' && a.pose === 'sit' ? 'lap' : g;
        else if (free(a.armL) && !a.itemL && beat % 2 === 1) r.armL = g === 'chest' ? 'open' : g;
      }
    }
    // listeners react: eyes toward the speaker + small, slow nods (natural, not robotic)
    if (spkAct && !isSpk && !a.lie && (a.op ?? 1) > 0.5 && a.expr !== 'sleep') {
      const ramp = clamp((t - speaking!.s) / 0.4) * clamp((speaking!.e + 0.3 - t) / 0.4);
      if (a.look === undefined) r.look = Math.sign(spkAct.x - a.x || 1) * (a.flip ? -1 : 1) * 0.85;
      if (a.nod === undefined) r.nod = ramp * (2.2 * Math.sin(t * 2.6 + idx * 1.7) + 1.2);
    }
    return r;
  });
  // dialogue coverage: cut in to the speaker for each quote, back to the wide after it
  const cutSay = (shot.says ?? []).find((q) => !q.thought && t >= q.s - 0.1 && t <= q.e + 0.25);
  if (cutSay && shot.cut && cam.z < 1.3 && !shot.anchors?.[cutSay.who]) {
    const act = actors.find((a) => (a.id ?? a.c) === cutSay.who);
    if (act && !act.walking && (act.op ?? 1) > 0.5) {
      const others = actors.filter((a) => a !== act && (a.op ?? 1) > 0.5);
      const near = others.sort((a, b) => Math.abs(a.x - act.x) - Math.abs(b.x - act.x))[0];
      const dir = near ? Math.sign(near.x - act.x) || 1 : 0;
      const h = headTop(act);
      const z = 1.55 + 0.12 * clamp((t - cutSay.s) / 4);
      cam = fixCam({ z, x: act.x + dir * 100, y: h.y + 170 });
    }
  }
  let bubble: React.ReactNode = null;
  const say = (shot.says ?? []).find((q) => t >= q.s - 0.15 && t <= q.e + 0.35);
  if (say) {
    const anc = shot.anchors?.[say.who];
    const act = actors.find((a) => (a.id ?? a.c) === say.who);
    let p: { x: number; y: number } | null = null;
    let side: any = say.side;
    if (anc) { p = toScreen(anc, cam); side = side ?? anc.side; }
    else if (act) {
      p = toScreen(headTop(act), cam);
      // try up / left / right; keep the first spot that covers nobody's face
      if (!side) {
        const faces = actors.filter((a) => a !== act && (a.op ?? 1) > 0.5).map((a) => {
          const ht = toScreen(headTop(a), cam);
          const r = 70 * cam.z * (a.s ?? 1);
          return { x0: ht.x - r, x1: ht.x + r, y0: ht.y - 10, y1: ht.y + 2.1 * r };
        });
        const hits = (sd: Side) => {
          const b = bubbleBox(say.text, p!, sd);
          return faces.filter((f) => f.x1 > b.bx && f.x0 < b.bx + b.w && f.y1 > b.by && f.y0 < b.by + b.h).length;
        };
        const order: Side[] = ['up', p.x > 960 ? 'left' : 'right', p.x > 960 ? 'right' : 'left'];
        side = order.find((sd) => hits(sd) === 0) ?? order.sort((a, b) => hits(a) - hits(b))[0];
      }
    }
    if (p) bubble = <Bubble text={say.text} at={p} pop={popIn(t, say.s - 0.15, 0.3)} thought={say.thought} side={side} />;
  }
  if (!bubble && cur && !shot.noBubble) {
    const anc = shot.anchors?.[cur.who!];
    const act = actors.find((a) => (a.id ?? a.c) === cur.who);
    let p: { x: number; y: number } | null = null;
    let side: any = undefined;
    if (anc) { p = toScreen(anc, cam); side = anc.side; }
    else if (act) { p = toScreen(headTop(act), cam); }
    if (p) bubble = <Bubble text={cur.t} at={p} pop={popIn(t, cur.s - 0.15, 0.3)} thought={shot.thought?.includes(cur.who!)} side={side} />;
  }
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g transform={`translate(960 540) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
          {shot.set}
          {actors.map((a, i) => <Actor key={i} {...a} />)}
          {shot.front}
          {shot.fx}
        </g>
        {shot.vignette ? (
          <>
            <defs>
              <radialGradient id="vgn" cx="50%" cy="50%" r="72%">
                <stop offset="0.45" stopColor="#1a0f08" stopOpacity={0} />
                <stop offset="1" stopColor="#1a0f08" stopOpacity={1} />
              </radialGradient>
            </defs>
            <rect x={0} y={0} width={1920} height={1080} fill="url(#vgn)" opacity={shot.vignette} />
          </>
        ) : null}
        {shot.dark ? <rect x={0} y={0} width={1920} height={1080} fill="#0d0805" opacity={shot.dark} /> : null}
      </svg>
      {shot.over}
      {bubble}
    </div>
  );
};
