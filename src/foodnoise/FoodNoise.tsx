import {AbsoluteFill, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import type {Caption} from '@remotion/captions';
import {Dust, Lights, ramp} from '../short/organs';
import {useBrainLoaded} from '../night/brain';
import {useCinematicAssets} from '../mosquito/assets';
import {useRocketbox} from '../mosquito/rocketbox';
import {useFoodReady} from './food';
import {HookScene, ThoughtsScene, DefinitionScene, RewardScene, Glp1Scene, EvidenceScene, OutroScene} from './scenes';
import timeline from './timeline.json';
import capEn from './captions_en.json';

const SCENES = [HookScene, ThoughtsScene, DefinitionScene, RewardScene, Glp1Scene, EvidenceScene, OutroScene];
const RIM = ['#ffb020', '#ff7ab6', '#8aa0ff', '#ffb020', '#5fb4ff', '#5fb4ff', '#ffd6a8'];
const BG = [
  '#000',
  'radial-gradient(ellipse at 50% 42%, #3b1d3f 0%, #0d0712 72%)',
  'radial-gradient(ellipse at 50% 42%, #1c2240 0%, #070912 72%)',
  'radial-gradient(ellipse at 50% 45%, #3d2a10 0%, #0c0804 72%)',
  'radial-gradient(ellipse at 50% 45%, #10263f 0%, #04080f 72%)',
  'radial-gradient(ellipse at 50% 45%, #102a3a 0%, #04090d 72%)',
  '#000',
];
const HEAD = ['FULL… BUT STILL THINKING ABOUT FOOD?', 'NONSTOP FOOD THOUGHTS', 'NOT A DIAGNOSIS', 'FOOD CUES → REWARD', 'GLP-1 & FOOD CUES', 'QUIETER… BUT EARLY DATA', 'YOUR BRAIN, YOUR HEALTH'];
const FONT = '"Inter Display", "Arial Black", sans-serif';
const caps = capEn as (Caption & {line: number})[];

export const FoodNoise: React.FC = () => {
  const S = timeline.sections.en;
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const sec = frame / fps;
  let idx = S.findIndex((s, i) => sec >= s && sec < S[i + 1]);
  if (idx < 0) idx = SCENES.length - 1;
  const local = sec - S[idx];
  const d = S[idx + 1] - S[idx];
  const Scene = SCENES[idx];
  const a = useCinematicAssets();
  const b = useBrainLoaded();
  const c = useFoodReady();
  const people = useRocketbox();

  return (
    <AbsoluteFill style={{background: BG[idx], fontFamily: FONT, fontWeight: 900}}>
      {a && b && c && people && (
        <ThreeCanvas width={width} height={height} camera={{position: [0, 0.3, 7.2], fov: 45}} shadows>
          <Lights rim={RIM[idx]} />
          {idx >= 1 && idx <= 5 && <Dust t={sec} />}
          <Scene t={local} d={d} />
        </ThreeCanvas>
      )}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <Headline text={HEAD[idx]} local={local} />
      {idx === 2 && <DefinitionCard local={local} />}
      {(idx === 3 || idx === 4) && <Note text="Conceptual illustration, not real brain activity" />}
      {idx === 4 && <Pill local={local} text="GLP-1 drugs (e.g., semaglutide)" color="#5fb4ff" top={430} />}
      {idx === 5 && <Pill local={local} text="EARLY · MOSTLY SELF-REPORTED EVIDENCE" color="#ffcf4a" top={430} />}
      {idx === 6 && <Outro local={local} />}
      <div style={{position: 'absolute', top: 40, left: 44, fontSize: 30, color: 'rgba(255,255,255,0.8)', letterSpacing: 2}}>FACTOMIND 3D</div>
      <Captions ms={sec * 1000} />
      <div style={{position: 'absolute', bottom: 0, left: 0, height: 12, width: `${(frame / durationInFrames) * 100}%`, background: 'linear-gradient(90deg,#ffb020,#ff4f8b)'}} />
      <Audio src={staticFile('foodnoise/en/mix.wav')} />
    </AbsoluteFill>
  );
};

const stroke = (px: number): React.CSSProperties => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,0.85)'});

const Headline: React.FC<{text: string; local: number}> = ({text, local}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: Math.round(local * fps), fps, config: {damping: 11}});
  return (
    <div style={{position: 'absolute', top: 140, width: '100%', padding: '0 60px', boxSizing: 'border-box', textAlign: 'center', transform: `scale(${pop})`}}>
      <div style={{fontSize: text.length > 24 ? 70 : 84, lineHeight: 1.05, color: '#ffd84d', ...stroke(6)}}>{text}</div>
    </div>
  );
};

const glass: React.CSSProperties = {background: 'rgba(255,255,255,0.10)', border: '2px solid rgba(255,255,255,0.35)', borderRadius: 36, backdropFilter: 'blur(18px)', boxShadow: '0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.4)'};

const DefinitionCard: React.FC<{local: number}> = ({local}) => {
  const inA = ramp(local, 0.4, 1.0);
  const stamp = ramp(local, timeline.cues.s3_stamp - 0.08, timeline.cues.s3_stamp + 0.12);
  return (
    <div style={{position: 'absolute', top: 560, left: 110, right: 110, padding: '54px 50px', textAlign: 'center', opacity: inA, transform: `translateY(${(1 - inA) * 60}px) rotate(${(1 - inA) * -3}deg)`, ...glass}}>
      <div style={{fontSize: 40, color: 'rgba(255,255,255,0.7)', letterSpacing: 4}}>"FOOD NOISE"</div>
      <div style={{fontSize: 58, color: 'white', marginTop: 20}}>Medical diagnosis?</div>
      <div style={{fontSize: 34, color: 'rgba(255,255,255,0.75)', marginTop: 26, fontWeight: 600}}>No single agreed definition yet</div>
      <div style={{position: 'absolute', top: '100%', marginTop: 40, left: '50%', transform: `translateX(-50%) rotate(-8deg) scale(${2.2 - 1.2 * stamp})`, opacity: stamp, border: '8px solid #ff3b5c', color: '#ff3b5c', borderRadius: 18, padding: '8px 30px', fontSize: 70, whiteSpace: 'nowrap', background: 'rgba(20,0,5,0.55)', boxShadow: '0 0 40px rgba(255,59,92,0.45)'}}>NOT A DIAGNOSIS</div>
    </div>
  );
};

const Pill: React.FC<{local: number; text: string; color: string; top: number}> = ({local, text, color, top}) => {
  const a = ramp(local, 0.7, 1.2);
  return (
    <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 20}px)`}}>
      <span style={{display: 'inline-block', padding: '14px 34px', borderRadius: 60, border: `3px solid ${color}`, color: 'white', fontSize: 38, fontWeight: 800, ...glass}}>{text}</span>
    </div>
  );
};

const Note: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', fontSize: 26, fontWeight: 600, color: 'rgba(255,255,255,0.6)'}}>{text}</div>
);

const Outro: React.FC<{local: number}> = ({local}) => {
  const a = ramp(local, 0.5, 1.1);
  const b = ramp(local, 3.0, 3.5);
  return (
    <>
      <div style={{position: 'absolute', top: 1180, left: 120, right: 120, padding: '34px 40px', textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 40}px)`, ...glass}}>
        <div style={{fontSize: 56, color: 'white'}}>🩺 Talk to a doctor</div>
        <div style={{fontSize: 30, color: 'rgba(255,255,255,0.75)', marginTop: 14, fontWeight: 600}}>Educational content, not medical advice</div>
      </div>
      <div style={{position: 'absolute', top: 400, width: '100%', textAlign: 'center', opacity: b}}>
        <span style={{fontSize: 50, color: 'white', ...stroke(4)}}>FOLLOW </span>
        <span style={{fontSize: 50, color: '#ffb020', ...stroke(4)}}>FACTOMIND 3D</span>
      </div>
    </>
  );
};

const Captions: React.FC<{ms: number}> = ({ms}) => {
  const i = caps.findIndex((c) => ms >= c.startMs && ms < c.endMs);
  if (i === -1) return null;
  const lineWords = caps.filter((c) => c.line === caps[i].line);
  const pos = lineWords.indexOf(caps[i]);
  const group = lineWords.slice(Math.floor(pos / 3) * 3, Math.floor(pos / 3) * 3 + 3);
  return (
    <div style={{position: 'absolute', top: 1540, width: '100%', padding: '0 60px', boxSizing: 'border-box', textAlign: 'center', fontSize: 80, lineHeight: 1.2, color: 'white', textTransform: 'uppercase', ...stroke(5)}}>
      {group.map((w) => (
        <span key={w.startMs} style={{color: w === caps[i] ? '#ffd84d' : 'white', display: 'inline-block', margin: '0 16px', transform: `scale(${w === caps[i] ? 1.1 : 1})`}}>
          {w.text.replace(/[.,!?:"]+/g, '')}
        </span>
      ))}
    </div>
  );
};

export const foodNoiseDuration = Math.round(timeline.duration.en * timeline.fps);
