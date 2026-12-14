import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { Stage, Shot } from '../Stage';
import { Void, Wedding, Chair, RoadSet } from '../Sets';
import { GateSet, Spot, Trunk, WEnv, Rickshaw, FactorySet, SewTable, NameList, Pen } from '../Props';
import { Desk, NAMES } from '../scenes/s1';
import { CU } from '../ks/k';
import { X } from '../scenes/c';
import { A } from '../scenes/u';
import { clamp, lerp, popIn } from '../lib';
import { walk, mv } from '../scenes/u';

export const SFPS = 24;
export const SDUR = 58.5;
const BN = 'NotoBn';
const OUT = '#2b1d14';
const lin = (t: number, a: number, b: number) => clamp((t - a) / Math.max(0.001, b - a));

/* cast (same puppets as the long video) */
const BT = (x: number, o: any = {}) => A('bubuT', x, { id: 'bubu', ...o });
const BG = (x: number, o: any = {}) => A('bubuG', x, { id: 'bubuG', ...o });
const BB = (x: number, o: any = {}) => A('bhaiB', x, { id: 'bhai', ...o });
const SH = (x: number, o: any = {}) => A('shoshurG', x, { id: 'shoshur', ...o });
const AB = (x: number, o: any = {}) => A('abbaR', x, { id: 'abba', ...o });

/** a 9:16 window onto the 1920x1080 world: centre x, top y, height h */
type Crop = { x: number; y: number; h: number };
type VS = { shot: Shot; crop: Crop; bubble?: { text: string; s: number; e: number; y?: number }; text?: { text: string; s: number; e?: number; y?: number; size?: number }[]; grade?: string; sign?: boolean };

/* audience silhouettes in front of the stage */
const Crowd: React.FC<{ from?: number; to?: number }> = ({ from = 0, to = 14 }) => (
  <g>{Array.from({ length: 14 }).slice(from, to).map((_, k) => {
    const i = k + from;
    const x = 70 + i * 138 + (i % 2) * 30, y = 1010 + (i % 3) * 18;
    return <g key={i} transform={`translate(${x} ${y})`}><path d="M-70 120 Q-70 20 0 14 Q70 20 70 120 Z" fill="#2a0a10" /><circle cx={0} cy={-30} r={42} fill="#2a0a10" />{i % 3 === 0 && <path d="M-44 -40 Q0 -100 44 -40 Z" fill="#3a0f18" />}</g>;
  })}</g>
);
/* garments ID card on a lanyard (drawn at the chest of a standing puppet at x, s=1) */
const IdCard: React.FC<{ x: number; y?: number }> = ({ x, y = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-22 652 L-6 676 M22 652 L6 676" stroke="#1f6fb5" strokeWidth={4} fill="none" />
    <rect x={-22} y={674} width={44} height={58} rx={5} fill="#fff" stroke={OUT} strokeWidth={3} />
    <rect x={-22} y={674} width={44} height={14} rx={4} fill="#1f6fb5" />
    <circle cx={0} cy={704} r={8} fill="#c9b49a" /><rect x={-14} y={716} width={28} height={4} fill="#888" />
  </g>
);
const Mic: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} 0)`}><path d={`M0 900 V${y + 40} L-34 ${y + 6}`} stroke="#333" strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M-30 905 H30" stroke="#333" strokeWidth={8} strokeLinecap="round" /><g transform={`translate(-40 ${y}) rotate(-35)`}><rect x={-7} y={-4} width={14} height={34} rx={5} fill="#222" /><ellipse cx={0} cy={-8} rx={13} ry={15} fill="#666" stroke="#111" strokeWidth={3} /></g></g>
);
/* stack of white envelopes inside the trunk */
const EnvPile: React.FC<{ p: number }> = ({ p }) => (
  <g opacity={clamp(p * 4)} transform={`translate(0 ${(1 - p) * 140})`}>{Array.from({ length: 18 }).map((_, i) => {
    const row = Math.floor(i / 5), col = i % 5;
    return <WEnv key={i} x={960 + (col - 2) * 78 + ((i * 29) % 30) - 15 + (row % 2) * 30 - 15} y={770 - row * 46 - ((i * 17) % 22)} s={0.5} rot={((i * 47) % 25) - 12} />;
  })}</g>
);

const scene = (t: number, f: number): VS => {
  // 1. 0–6.1: the guest list; the pen stops at the empty line
  if (t < 6.12) {
    const p = lin(t, 0.4, 2.6);
    const n = p * NAMES.length, row = Math.min(4, Math.floor(n)), fr = n - Math.floor(n);
    const stop = t > 2.7;
    const K = 0.84;
    const px = stop ? 960 + (-260 + 60) * K : 960 + (-260 + 40 + fr * 260) * K;
    const py = stop ? 620 + (-262 + 5 * 74) * K - 6 : 620 + (-262 + row * 74) * K - 6;
    return {
      shot: { set: <Desk><NameList x={960} y={620} s={0.84} names={NAMES} p={p} blankAt={5} blankP={lin(t, 2.7, 3.4)} /></Desk>, fx: <Pen x={px + 6} y={py} s={0.75} rot={28 + (stop ? 0 : Math.sin(t * 22) * 3)} />, vignette: 0.6 },
      crop: { x: 960, y: 0, h: 1080 },
      text: [{ text: 'আমার বুবুর।', s: 4.72, y: 1330, size: 76 }],
    };
  }
  // 2. 6.1–13.6: wedding day; bubu outside the gate in her old tant sari, sweets in hand
  if (t < 13.58) {
    const g1 = walk(t, 6.2, 9.6, 1500, 720), g2 = walk(t, 8.4, 12.2, 1560, 720);
    const look = t > 11.7 ? -0.9 : t > 9.5 ? 0.3 : -0.6;
    return {
      shot: {
        set: <GateSet f={f} signs={false} />,
        actors: [
          X('guestM', g2.x, { walking: g2.walking, flip: true, s: 0.95, op: clamp(lin(g2.x, 720, 880)) }),
          X('shashuri', g1.x, { walking: g1.walking, flip: true, s: 0.95, op: clamp(lin(g1.x, 720, 880)) }),
          BT(1040, { flip: true, armR: 'hold', itemR: 'sweetbox', expr: t > 11.6 ? 'worry' : 'sad', look }),
        ],
        front: <IdCard x={1040} />,
        noBubble: true,
      },
      crop: { x: 900, y: 200, h: 880 },
      text: [{ text: 'বিয়ার দিন', s: 6.2, e: 8.5, y: 175, size: 60 }],
      sign: true,
    };
  }
  // 3. 13.6–18.0: father-in-law's frown (close-up)
  if (t < 18.0) {
    return {
      shot: CU({ c: 'shoshurG', f, t, expr: t > 15.8 ? 'angry' : 'worry', talking: t > 15.8 && t < 17.7, look: 0.6, bg: ['#7a2030', '#2a0a10'] }),
      crop: { x: 960, y: 0, h: 1080 },
      bubble: { text: 'উনি কে? কার্ডে তো নাই।', s: 15.75, e: 17.95, y: 1180 },
    };
  }
  // 4. 18.0–21.3: the groom comes down from the stage and takes her hand
  if (t < 21.3) {
    const w = walk(t, 18.1, 19.9, 760, 1000);
    const hold = t > 20.1;
    return {
      shot: {
        set: <Wedding f={f} />,
        actors: [
          BB(w.x, { walking: w.walking, expr: 'sad', look: 1, armR: hold ? 'give' : 'down' }),
          BT(1200, { flip: true, armR: hold ? 'give' : 'hold', itemR: hold ? undefined : 'sweetbox', itemL: hold ? 'sweetbox' : undefined, armL: hold ? 'hold' : 'down', expr: hold ? 'shock' : 'worry', look: -1 }),
        ],
        front: <g><IdCard x={1200} /><Crowd from={4} to={11} /></g>,
        noBubble: true,
      },
      crop: { x: 1060, y: 220, h: 860 },
    };
  }
  // 5. 21.3–27.0: bubu close-up: wet eyes, a small smile
  if (t < 27.0) {
    return {
      shot: CU({ c: 'bubuT', f, t, expr: 'tearsmile', talking: t > 22.8 && t < 26.9 && Math.floor(t * 7) % 2 === 0, look: -0.3, bg: ['#7a2030', '#2a0a10'] }),
      crop: { x: 960, y: 0, h: 1080 },
      bubble: { text: 'তোর অনুষ্ঠান, আমারে ডাকিস নাই, মিষ্টিটা দিয়া চইলা যামু।', s: 22.8, e: 27.0, y: 1150 },
    };
  }
  // 6. 27.0–34.35: in front of the stage, mic in hand
  if (t < 34.35) {
    const w = walk(t, 27.1, 28.9, 1240, 1060), wg = walk(t, 27.1, 28.9, 1060, 880);
    const mic = t > 29.3;
    return {
      shot: {
        set: <Wedding f={f} />,
        actors: [
          BB(wg.x, { walking: wg.walking, expr: mic ? 'neutral' : 'sad', look: mic ? 0 : 1, armR: mic ? 'open' : 'give', talking: t > 30.1 && t < 34.3 }),
          BT(w.x, { flip: true, walking: w.walking, armR: 'hold', itemR: 'sweetbox', expr: t > 33.0 ? 'shock' : 'worry', look: -0.8 }),
        ],
        front: <g>{mic && <Mic x={wg.x + 85} y={600} />}<IdCard x={w.x} /><Crowd from={4} to={12} /></g>,
        noBubble: true,
      },
      crop: { x: 975, y: 220, h: 860 },
      bubble: { text: 'কার্ডে একটা নাম বাদ পড়ছে। ইনি আমার বুবু।', s: 30.15, e: 34.35, y: 330 },
    };
  }
  // 7. 34.35–39.15: flash: fourteen-year-old bubu at the factory sewing machine
  if (t < 39.15) {
    return {
      shot: { set: <FactorySet f={f} clockH={22} night banner={false} />, actors: [BG(940, { pose: 'sit', y: 880, armR: 'reach', armL: 'reach', expr: 'tired', look: 0.4, lookY: 0.6 })], front: <SewTable x={1000} f={f} run />, vignette: 0.5, noBubble: true },
      crop: { x: 970, y: 160, h: 920 },
      text: [{ text: '১৪ বছর বয়সে', s: 34.45, y: 330, size: 70 }],
      grade: 'rgba(255,170,70,0.16)',
    };
  }
  // 8. 39.15–41.22: flash: abba pulling the rickshaw, coughing
  if (t < 41.22) {
    const x = mv(t, 39.15, 41.3, 1120, 940);
    return {
      shot: { set: <RoadSet f={f} speed={3} />, actors: [AB(x - 120, { walking: true, flip: true, armR: 'reach', cough: t > 40.1 && t < 41.0, expr: 'tired', look: -0.5 })], front: <Rickshaw x={x + 110} s={0.8} f={f} moving flip />, noBubble: true },
      crop: { x: 1000, y: 200, h: 880 },
      text: [{ text: 'আব্বা — রিক্সা', s: 39.25, y: 330, size: 70 }],
      grade: 'rgba(255,170,70,0.16)',
    };
  }
  // 9. 41.22–44.38: the groom's close-up
  if (t < 44.38) {
    return {
      shot: CU({ c: 'bhaiB', f, t, expr: 'teary', talking: t > 41.3 && t < 44.3 && Math.floor(t * 7) % 2 === 0, look: 0.2, bg: ['#7a2030', '#2a0a10'] }),
      crop: { x: 960, y: 0, h: 1080 },
      text: [{ text: 'আইজ কইলাম।', s: 42.95, y: 1330, size: 76 }],
    };
  }
  // 10. 44.38–46.12: the whole pandal is silent
  if (t < 46.12) {
    return {
      shot: {
        set: <Wedding f={f} />,
        actors: [X('guestM', 700, { expr: 'shock', look: 1, s: 0.95 }), BB(900, { expr: 'teary', look: 1 }), BT(1060, { flip: true, armR: 'cover', expr: 'cry', look: -1 }), X('shashuri', 1240, { flip: true, expr: 'shock', look: -1, s: 0.95 })],
        front: <g><IdCard x={1060} /><Crowd from={3} to={12} /></g>,
        noBubble: true,
      },
      crop: { x: 975, y: 220, h: 860 },
      text: [{ text: 'পুরা প্যান্ডেল চুপ', s: 44.45, y: 330, size: 64 }],
    };
  }
  // 11. 46.12–50.75: father-in-law gives up his own chair: "আপা, বসেন।"
  if (t < 50.75) {
    const up = t > 46.9;
    const w = walk(t, 47.2, 48.4, 860, 960);
    return {
      shot: {
        set: <g><Wedding f={f} /><Chair x={790} c="#c9a24a" /></g>,
        actors: [
          up ? SH(w.x, { walking: w.walking, flip: true, armR: t > 48.3 ? 'give' : 'down', expr: 'sad', look: -1, talking: t > 48.9 && t < 50.4 }) : SH(790, { pose: 'sit', expr: 'shock', look: 1 }),
          BT(1130, { flip: true, armR: 'hold', itemR: 'sweetbox', expr: t > 49.5 ? 'tearsmile' : 'shock', look: -1 }),
        ],
        front: <g><IdCard x={1130} /><Crowd from={4} to={11} /></g>,
        noBubble: true,
      },
      crop: { x: 960, y: 220, h: 860 },
      bubble: { text: 'আপা, বসেন।', s: 48.9, e: 50.75, y: 330 },
    };
  }
  // 12. 50.75–end: the old tin trunk opens: full of white envelopes
  const op = mv(t, 51.0, 52.4, 0, 1);
  const rise = clamp(lin(t, 51.4, 53.0));
  return {
    shot: { set: <Spot glow="#6b4a32" />, front: <g><EnvPile p={rise} /><Trunk x={960} y={1000} s={1.5} open={op} inside={false} /></g>, vignette: 0.5, noBubble: true },
    crop: { x: 960, y: 0, h: 1080 },
    bubble: { text: 'খালি খামটা ফেরত নিতো কেন?', s: 53.0, e: 56.0, y: 860 },
  };
};

const Sign: React.FC<{ top: number }> = ({ top }) => (
  <div style={{ position: 'absolute', top, width: 1080, textAlign: 'center' }}>
    <div style={{ display: 'inline-block', background: '#8a1c2c', border: `5px solid ${OUT}`, borderRadius: 18, padding: '4px 40px 12px', fontFamily: BN, fontWeight: 800, fontSize: 62, color: '#f6d365' }}>শুভ বিবাহ</div>
  </div>
);
const VBubble: React.FC<{ text: string; t: number; s: number; y: number }> = ({ text, t, s, y }) => {
  const p = popIn(t, s - 0.1, 0.3);
  return (
    <div style={{ position: 'absolute', left: 70, width: 940, top: y, display: 'flex', justifyContent: 'center', opacity: clamp(p * 3), transform: `scale(${0.7 + 0.3 * p})` }}>
      <div style={{ background: '#fff', border: `5px solid ${OUT}`, borderRadius: 36, padding: '18px 34px 24px', fontFamily: BN, fontWeight: 800, fontSize: 54, lineHeight: 1.35, color: '#1b120c', textAlign: 'center', boxShadow: '0 8px 0 rgba(0,0,0,0.25)' }}>{text}</div>
    </div>
  );
};
const VText: React.FC<{ text: string; t: number; s: number; y: number; size: number }> = ({ text, t, s, y, size }) => {
  const p = popIn(t, s, 0.35);
  return (
    <div style={{ position: 'absolute', left: 60, width: 960, top: y, display: 'flex', justifyContent: 'center', opacity: clamp(p * 3), transform: `scale(${0.7 + 0.3 * p})` }}>
      <div style={{ background: '#fffaf0', border: `5px solid ${OUT}`, borderRadius: 22, padding: '6px 30px 14px', fontFamily: BN, fontWeight: 800, fontSize: size, color: '#1b120c', boxShadow: '0 6px 0 rgba(0,0,0,0.3)' }}>{text}</div>
    </div>
  );
};

export const Short: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / SFPS;
  const v = scene(t, f);
  const k = 1920 / v.crop.h;
  const w = 1080 / k;
  const x0 = clamp(v.crop.x - w / 2, 0, 1920 - w);
  const cta = t > 56.05;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <Audio src={staticFile('mix.wav')} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${k}) translate(${-x0}px, ${-v.crop.y}px)` }}>
        <Stage shot={{ ...v.shot, noBubble: true }} t={t} f={f} lines={[]} />
      </div>
      {v.grade && <AbsoluteFill style={{ background: v.grade }} />}
      {v.sign && <Sign top={300} />}
      {v.text?.map((x, i) => (t >= x.s && t <= (x.e ?? 1e9)) && <VText key={i} text={x.text} t={t} s={x.s} y={x.y ?? 330} size={x.size ?? 64} />)}
      {v.bubble && t >= v.bubble.s - 0.1 && t <= v.bubble.e && <VBubble text={v.bubble.text} t={t} s={v.bubble.s} y={v.bubble.y ?? 330} />}
      {/* small title on top */}
      <div style={{ position: 'absolute', top: 60, width: 1080, textAlign: 'center', fontFamily: BN }}>
        <div style={{ display: 'inline-block', background: 'rgba(13,11,16,0.72)', borderRadius: 24, padding: '4px 30px 10px', fontWeight: 800, fontSize: 52, color: '#fff3c4' }}>বুবুর বেতনের খাম</div>
      </div>
      
      {cta && <div style={{ position: 'absolute', top: 1180, width: 1080, textAlign: 'center', fontFamily: BN, opacity: clamp((t - 56.05) / 0.3), transform: `scale(${0.8 + 0.2 * popIn(t, 56.05, 0.4)})` }}>
        <div style={{ display: 'inline-block', background: '#d63031', border: '6px solid #2b1d14', borderRadius: 34, padding: '12px 50px 20px', fontWeight: 800, fontSize: 76, color: '#fff', boxShadow: '0 8px 0 rgba(0,0,0,0.35)' }}>পুরা গল্প চ্যানেলে</div>
      </div>}
    </AbsoluteFill>
  );
};

/* 9:16 cover: bubu with a brown envelope, the wedding gate behind */
export const Cover: React.FC = () => {
  const f = 30;
  const shot: Shot = { set: <GateSet f={f} signs={false} />, actors: [BT(900, { flip: true, armR: 'give', expr: 'tearsmile', look: -0.4 })], front: <g><IdCard x={900} /><g transform="translate(790 676) rotate(-10)"><rect x={-58} y={-36} width={116} height={72} rx={6} fill="#FFFFFF" stroke="#000" strokeWidth={5} /><path d="M-55 -33 L0 6 L55 -33" fill="none" stroke="#000" strokeWidth={4} /></g></g>, noBubble: true };
  const k = 1920 / 760, w = 1080 / k, x0 = 880 - w / 2;
  const stroke = { WebkitTextStroke: '10px #000', paintOrder: 'stroke fill' } as any;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${k}) translate(${-x0}px, ${-260}px)` }}>
        <Stage shot={shot} t={1.2} f={f} lines={[]} />
      </div>
      <AbsoluteFill style={{ background: 'linear-gradient(rgba(0,0,0,0.75), rgba(0,0,0,0.35) 22%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.6))' }} />
      <div style={{ position: 'absolute', top: 120, width: 1080, textAlign: 'center', fontFamily: BN, fontWeight: 800 }}>
        <div style={{ fontSize: 150, color: '#FFB300', lineHeight: 1.15, ...stroke }}>কার্ডে নাম নাই</div>
        <div style={{ fontSize: 64, color: '#fff', marginTop: 18, ...{ WebkitTextStroke: '7px #000', paintOrder: 'stroke fill' } } as any}>খাম কিন্তু বুবুর</div>
      </div>
    </AbsoluteFill>
  );
};
