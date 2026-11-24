import {AbsoluteFill, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import type {Caption} from '@remotion/captions';
import {Dust, Lights, ramp} from '../short/organs';
import {useCinematicAssets} from './assets';
import {useRocketbox} from './rocketbox';
import {HookScene, Co2Scene, HeatScene, StudyScene, OilScene, MonthsScene, OutroScene} from './scenes';
import timeline from './timeline.json';
import capEn from './captions_en.json';

const SCENES = [HookScene, Co2Scene, HeatScene, StudyScene, OilScene, MonthsScene, OutroScene];
const RIM = ['#ffb020', '#7fd3ff', '#ff8a3d', '#7fd3ff', '#b38cff', '#ff4060', '#ffb020'];
const BG = [
  'radial-gradient(ellipse at 50% 30%, #3a2a4a 0%, #120c1a 75%)',
  'radial-gradient(ellipse at 50% 30%, #0f2240 0%, #050a14 75%)',
  'radial-gradient(ellipse at 50% 60%, #3a1f18 0%, #0d0706 75%)',
  'radial-gradient(ellipse at 50% 40%, #e9f1f8 0%, #9fb3c8 80%)',
  'radial-gradient(ellipse at 50% 60%, #3d2414 0%, #0e0805 75%)',
  'radial-gradient(ellipse at 50% 40%, #2a1630 0%, #0b0610 75%)',
  'radial-gradient(ellipse at 50% 30%, #3a2a4a 0%, #120c1a 75%)',
];
const CAPTION = ['WHY YOU… NOT THEM?', 'CO₂ = ROUTE MAP', 'HEAT + SCENT', '"MOSQUITO MAGNETS"', 'SKIN OILS + BACTERIA', 'BLOOD TYPE? MIXED', 'YOUR SCENT, YOUR SCORE'];
const FONT = '"Inter Display", "Arial Black", sans-serif';
const caps = capEn as (Caption & {line: number})[];

export const MosquitoShort: React.FC = () => {
  const S = timeline.sections.en;
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const sec = frame / fps;
  let idx = S.findIndex((s, i) => sec >= s && sec < S[i + 1]);
  if (idx < 0) idx = SCENES.length - 1;
  const local = sec - S[idx];
  const d = S[idx + 1] - S[idx];
  const Scene = SCENES[idx];
  const hdr = useCinematicAssets();
  const people = useRocketbox();
  const ready = hdr && people;
  const light = idx === 3;

  return (
    <AbsoluteFill style={{background: BG[idx], fontFamily: FONT, fontWeight: 900}}>
      {ready && (
        <ThreeCanvas width={width} height={height} camera={{position: [0, 0.3, 7.2], fov: 45}} shadows>
          <Lights rim={RIM[idx]} />
          {idx === 1 || idx === 4 ? <Dust t={sec} /> : null}
          <Scene t={local} d={d} />
        </ThreeCanvas>
      )}
      {/* cinematic vignette */}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
      <Headline text={CAPTION[idx]} local={local} dark={light} />
      {idx === 3 && <StudyLabels local={local} />}
      {idx === 4 && <Tag local={local} text="CARBOXYLIC ACIDS (illustration)" top={560} color="#ffb347" />}
      {idx === 5 && <MonthsOverlay local={local} />}
      {idx === 6 && <Outro local={local} />}
      <div style={{position: 'absolute', top: 40, left: 44, fontSize: 30, color: light ? '#0b1a2b' : 'rgba(255,255,255,0.75)', letterSpacing: 2}}>FACTOMIND 3D</div>
      <Captions ms={sec * 1000} />
      <div style={{position: 'absolute', bottom: 0, left: 0, height: 12, width: `${(frame / durationInFrames) * 100}%`, background: 'linear-gradient(90deg,#ffb020,#ff4060)'}} />
      <Audio src={staticFile('mosquito/en/mix.wav')} />
    </AbsoluteFill>
  );
};

const stroke = (px: number): React.CSSProperties => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,0.85)'});

const Headline: React.FC<{text: string; local: number; dark: boolean}> = ({text, local}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: Math.round(local * fps), fps, config: {damping: 11}});
  return (
    <div style={{position: 'absolute', top: 150, width: '100%', padding: '0 50px', boxSizing: 'border-box', textAlign: 'center', transform: `scale(${pop})`}}>
      <div style={{display: 'inline-block', fontSize: 84, lineHeight: 1.05, color: '#ffd84d', ...stroke(6)}}>{text}</div>
    </div>
  );
};

const Tag: React.FC<{local: number; text: string; top: number; color: string; left?: string}> = ({local, text, top, color, left}) => {
  const a = ramp(local, 0.8, 1.3);
  return (
    <div style={{position: 'absolute', top, width: left ? undefined : '100%', left, textAlign: 'center', opacity: a}}>
      <span style={{display: 'inline-block', padding: '10px 28px', borderRadius: 40, border: `3px solid ${color}`, background: 'rgba(0,0,0,0.45)', color: 'white', fontSize: 38, fontWeight: 800}}>{text}</span>
    </div>
  );
};

const StudyLabels: React.FC<{local: number}> = ({local}) => (
  <>
    <Tag local={local} text="2022 STUDY · CELL" top={390} color="#38a8ff" />
    <div style={{position: 'absolute', top: 1310, left: 0, right: 0, display: 'flex', justifyContent: 'space-around', padding: '0 70px', opacity: ramp(local, 3.2, 3.8)}}>
      <span style={{fontSize: 44, color: '#ff4060', ...stroke(4)}}>MAGNET</span>
      <span style={{fontSize: 44, color: 'white', ...stroke(4)}}>NOT A MAGNET</span>
    </div>
  </>
);

const MonthsOverlay: React.FC<{local: number}> = ({local}) => {
  const months = ['JAN', 'MAR', 'MAY', 'JUL', 'SEP', 'NOV'];
  const m = Math.min(months.length - 1, Math.floor(Math.max(0, local - 0.3) / 0.28));
  const vials = ramp(local, timeline.cues.s6_vials - 0.3, timeline.cues.s6_vials + 0.3);
  return (
    <>
      <div style={{position: 'absolute', top: 330, right: 90, width: 220, borderRadius: 18, overflow: 'hidden', background: 'white', boxShadow: '0 10px 40px rgba(0,0,0,0.5)', opacity: 1 - vials * 0.8, textAlign: 'center'}}>
        <div style={{background: '#ff4060', color: 'white', fontSize: 34, padding: '6px 0'}}>{months[m]}</div>
        <div style={{fontSize: 80, color: '#222', padding: '6px 0'}}>🦟</div>
      </div>
      <>
        {['O', 'A', 'B', 'AB'].map((b, k) => <span key={b} style={{position: 'absolute', top: 1140, left: 120 + k * 280 - 50, width: 100, textAlign: 'center', fontSize: 52, color: 'white', opacity: vials, ...stroke(4)}}>{b}</span>)}
      </>
    </>
  );
};

const Outro: React.FC<{local: number}> = ({local}) => (
  <div style={{position: 'absolute', top: 400, width: '100%', textAlign: 'center', opacity: ramp(local, 3.0, 3.5)}}>
    <span style={{fontSize: 50, color: 'white', ...stroke(4)}}>FOLLOW </span>
    <span style={{fontSize: 50, color: '#ffb020', ...stroke(4)}}>FACTOMIND 3D</span>
  </div>
);

const Captions: React.FC<{ms: number}> = ({ms}) => {
  const i = caps.findIndex((c) => ms >= c.startMs && ms < c.endMs);
  if (i === -1) return null;
  const lineWords = caps.filter((c) => c.line === caps[i].line);
  const pos = lineWords.indexOf(caps[i]);
  const group = lineWords.slice(Math.floor(pos / 3) * 3, Math.floor(pos / 3) * 3 + 3);
  return (
    <div style={{position: 'absolute', top: 1500, width: '100%', padding: '0 60px', boxSizing: 'border-box', textAlign: 'center', fontSize: 82, lineHeight: 1.2, color: 'white', textTransform: 'uppercase', ...stroke(5)}}>
      {group.map((w) => (
        <span key={w.startMs} style={{color: w === caps[i] ? '#ffd84d' : 'white', display: 'inline-block', margin: '0 16px', transform: `scale(${w === caps[i] ? 1.1 : 1})`}}>
          {w.text.replace(/[.,!?:"]+/g, '')}
        </span>
      ))}
    </div>
  );
};

export const mosquitoDuration = Math.round(timeline.duration.en * timeline.fps);
