import {AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import type {Caption} from '@remotion/captions';
import {Dust, Lights, ramp} from '../short/organs';
import {StudioEnvironment} from '../short/anatomy';
import {useBrainLoaded} from './brain';
import {HookScene, NoDistractionScene, NetworkScene, TiredScene, ThreeAmScene, FixScene, OutroScene} from './scenes';
import timeline from './timeline.json';
import capEn from './captions_en.json';
import capBn from './captions_bn.json';

export type Lang = 'en' | 'bn';
type Cap = Caption & {line: number};

const SCENES = [HookScene, NoDistractionScene, NetworkScene, TiredScene, ThreeAmScene, FixScene, OutroScene];
const COLORS = ['#38e1ff', '#ffb020', '#38e1ff', '#ff3355', '#ff6b6b', '#3ddc84', '#38e1ff'];

const TEXT = {
  en: {
    font: '"Inter Display", "Arial Black", sans-serif', weight: 900, upper: true, capSize: 88,
    title: ['WHY DO WE', 'OVERTHINK AT NIGHT?'],
    badge: ['#1', '#2', '#3', '#4', '✓'],
    names: ['NO DISTRACTIONS', 'THE WANDERING NETWORK', 'THE TIRED BRAIN', '3 A.M. STRESS', 'THE FIX'],
    facts: ['The mind turns inward', 'Default mode network', 'The alarm system gets louder', 'Cortisol rises before dawn', 'Calm your brain before bed'],
    clock: '3:00', ampm: 'AM', graph: 'CORTISOL', graphX: ['10 PM', '3 AM', '7 AM'],
    fix: ['Write worries down', 'Put the phone away', 'Slow, deep breaths'],
    outro: ['FOLLOW FOR MORE', 'BRAIN FACTS'],
    captions: capEn as Cap[],
  },
  bn: {
    font: '"Noto Sans Bengali", sans-serif', weight: 800, upper: false, capSize: 80,
    title: ['রাতে কেন', 'এত চিন্তা আসে?'],
    badge: ['#১', '#২', '#৩', '#৪', '✓'],
    names: ['কোনো ব্যস্ততা নেই', 'ঘুরে বেড়ানো নেটওয়ার্ক', 'ক্লান্ত মস্তিষ্ক', 'ভোররাতের স্ট্রেস', 'সমাধান'],
    facts: ['মন নিজের ভেতরে ঢোকে', 'ডিফল্ট মোড নেটওয়ার্ক', 'মস্তিষ্কের অ্যালার্ম জোরালো হয়', 'ভোরের আগে কর্টিসল বাড়ে', 'ঘুমের আগে মস্তিষ্ক শান্ত করুন'],
    clock: '৩:০০', ampm: 'রাত', graph: 'কর্টিসল', graphX: ['রাত ১০টা', 'রাত ৩টা', 'সকাল ৭টা'],
    fix: ['দুশ্চিন্তা লিখে ফেলুন', 'ফোন দূরে রাখুন', 'ধীরে গভীর শ্বাস নিন'],
    outro: ['আরও তথ্যের জন্য', 'ফলো করুন'],
    captions: capBn as Cap[],
  },
};
type Txt = (typeof TEXT)['en'];

export const Night: React.FC<{lang?: Lang}> = ({lang = 'en'}) => {
  const T: Txt = TEXT[lang];
  const S = timeline.sections[lang];
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const sec = frame / fps;
  let idx = S.findIndex((s, i) => sec >= s && sec < S[i + 1]);
  if (idx < 0) idx = SCENES.length - 1;
  const local = sec - S[idx];
  const d = S[idx + 1] - S[idx];
  const Scene = SCENES[idx];
  const ready = useBrainLoaded();

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #142a52 0%, #060912 72%)', fontFamily: T.font, fontWeight: T.weight}}>
      {ready && (
        <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 7.2], fov: 45}}>
          <StudioEnvironment />
          <Lights rim={COLORS[idx]} />
          <Dust t={sec} />
          <Scene t={local} d={d} />
        </ThreeCanvas>
      )}

      {idx === 0 && <Title local={local} d={d} T={T} />}
      {idx >= 1 && idx <= 5 && <Badge local={local} i={idx - 1} T={T} color={COLORS[idx]} />}
      {idx === 4 && <ClockGraph local={local} d={d} T={T} />}
      {idx === 5 && <FixList local={local} T={T} />}
      {idx === 6 && <Outro local={local} T={T} />}
      <Captions ms={sec * 1000} T={T} />
      <div style={{position: 'absolute', bottom: 0, left: 0, height: 12, width: `${(frame / durationInFrames) * 100}%`, background: 'linear-gradient(90deg,#38e1ff,#b388ff)'}} />

      <Audio src={staticFile(`night/${lang}/mix.wav`)} />
    </AbsoluteFill>
  );
};

const stroke = (px: number): React.CSSProperties => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,0.85)'});

const Title: React.FC<{local: number; d: number; T: Txt}> = ({local, d, T}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: Math.round(local * fps), fps, config: {damping: 12}});
  const out = 1 - ramp(local, d - 0.4, d);
  return (
    <div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', lineHeight: 1.05, transform: `scale(${pop})`, opacity: out}}>
      <div style={{fontSize: 96, color: 'white', ...stroke(5)}}>{T.title[0]}</div>
      <div style={{fontSize: 104, color: '#ffd84d', ...stroke(6)}}>{T.title[1]}</div>
    </div>
  );
};

const Badge: React.FC<{local: number; i: number; T: Txt; color: string}> = ({local, i, T, color}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: Math.round(local * fps), fps, config: {damping: 11}});
  const factIn = ramp(local, 1.2, 1.8);
  return (
    <div style={{position: 'absolute', top: 170, width: '100%', textAlign: 'center', padding: '0 40px', boxSizing: 'border-box'}}>
      <div style={{transform: `scale(${pop})`}}>
        <span style={{fontSize: 120, color, textShadow: `0 0 45px ${color}`, marginRight: 22}}>{T.badge[i]}</span>
        <span style={{fontSize: T.upper ? 76 : 72, color: 'white', ...stroke(4)}}>{T.names[i]}</span>
      </div>
      <div>
        <div style={{display: 'inline-block', marginTop: 12, padding: '12px 32px', borderRadius: 60, background: 'rgba(255,255,255,0.1)', border: `3px solid ${color}`, color: 'white', fontSize: 42, fontWeight: 700, opacity: factIn, transform: `translateY(${(1 - factIn) * 30}px)`}}>
          {T.facts[i]}
        </div>
      </div>
    </div>
  );
};

const ClockGraph: React.FC<{local: number; d: number; T: Txt}> = ({local, d, T}) => {
  const clockIn = ramp(local, 0.3, 0.9);
  const draw = ramp(local, 1.6, d - 1.2);
  const blink = Math.floor(local * 2) % 2 === 0 ? 1 : 0.25;
  // cortisol: low around midnight, climbing from ~3 AM towards morning
  const pts = Array.from({length: 41}, (_, k) => {
    const x = k / 40;
    const y = x < 0.35 ? 0.12 + 0.03 * Math.sin(x * 9) : 0.12 + Math.pow((x - 0.35) / 0.65, 1.6) * 0.78;
    return [40 + x * 720, 300 - y * 260];
  });
  const shown = pts.slice(0, Math.max(2, Math.round(draw * pts.length)));
  return (
    <>
      <div style={{position: 'absolute', top: 1035, width: '100%', textAlign: 'center', opacity: clockIn, transform: `scale(${0.8 + clockIn * 0.2})`}}>
        <span style={{fontFamily: '"DejaVu Sans Mono", monospace', fontWeight: 700, fontSize: 130, color: '#ff4060', textShadow: '0 0 40px #ff2040'}}>
          {T.clock.split(':')[0]}<span style={{opacity: blink}}>:</span>{T.clock.split(':')[1]}
        </span>
        <span style={{fontSize: 52, color: '#ff8090', marginLeft: 18}}>{T.ampm}</span>
      </div>
      <svg width={800} height={340} style={{position: 'absolute', top: 1190, left: 140, opacity: ramp(local, 1.2, 1.8) * 0 + ramp(local, 1.2, 1.8)}}>
        <line x1={40} y1={300} x2={760} y2={300} stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
        {T.graphX.map((l, k) => (
          <text key={k} x={40 + k * 360} y={334} fill="rgba(255,255,255,0.75)" fontSize={26} textAnchor={k === 0 ? 'start' : k === 2 ? 'end' : 'middle'} fontFamily={T.font}>{l}</text>
        ))}
        <polyline points={shown.map((p) => p.join(',')).join(' ')} fill="none" stroke="#ffb020" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 10px #ffb020)'}} />
        <text x={40} y={36} fill="#ffb020" fontSize={34} fontWeight={800} fontFamily={T.font}>{T.graph} ↑</text>
      </svg>
    </>
  );
};

const FixList: React.FC<{local: number; T: Txt}> = ({local, T}) => {
  const at = [timeline.cues.s5_write, timeline.cues.s5_phone, timeline.cues.s5_breath];
  return (
    <div style={{position: 'absolute', top: 1170, left: 120, right: 120}}>
      {T.fix.map((txt, k) => {
        const a = ramp(local, at[k] - 0.2, at[k] + 0.3);
        return (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 26, margin: '18px 0', opacity: a, transform: `translateX(${(1 - a) * -60}px)`}}>
            <div style={{width: 64, height: 64, borderRadius: 32, background: '#3ddc84', color: '#062', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontFamily: 'DejaVu Sans', fontWeight: 700, boxShadow: '0 0 30px #3ddc84'}}>✓</div>
            <div style={{fontSize: 54, color: 'white', ...stroke(3)}}>{txt}</div>
          </div>
        );
      })}
    </div>
  );
};

const Outro: React.FC<{local: number; T: Txt}> = ({local, T}) => {
  const a = ramp(local, 0.2, 0.8);
  return (
    <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', opacity: a, transform: `scale(${0.85 + 0.15 * a})`, lineHeight: 1.1}}>
      <div style={{fontSize: 78, color: 'white', ...stroke(4)}}>{T.outro[0]}</div>
      <div style={{fontSize: 96, color: '#38e1ff', ...stroke(5), textShadow: '0 0 40px #38e1ff'}}>{T.outro[1]}</div>
    </div>
  );
};

const Captions: React.FC<{ms: number; T: Txt}> = ({ms, T}) => {
  const caps = T.captions;
  const i = caps.findIndex((c) => ms >= c.startMs && ms < c.endMs);
  if (i === -1) return null;
  const lineWords = caps.filter((c) => c.line === caps[i].line);
  const pos = lineWords.indexOf(caps[i]);
  const group = lineWords.slice(Math.floor(pos / 3) * 3, Math.floor(pos / 3) * 3 + 3);
  return (
    <div style={{position: 'absolute', top: 1560, width: '100%', padding: '0 60px', boxSizing: 'border-box', textAlign: 'center', fontSize: T.capSize, lineHeight: 1.25, color: 'white', textTransform: T.upper ? 'uppercase' : 'none', ...stroke(4)}}>
      {group.map((w) => (
        <span key={w.startMs} style={{color: w === caps[i] ? '#ffd84d' : 'white', display: 'inline-block', margin: '0 18px', transform: `scale(${w === caps[i] ? 1.1 : 1})`}}>
          {w.text.replace(/[.,।!?:]+$/, '')}
        </span>
      ))}
    </div>
  );
};

export const nightDuration = (lang: Lang) => Math.round(timeline.duration[lang] * timeline.fps);
export {interpolate};
