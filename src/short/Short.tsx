import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import type {Caption} from '@remotion/captions';
import {Dust, Lights, ramp} from './organs';
import {StudioEnvironment, useAllOrgansLoaded} from './anatomy';
import {HookScene, AppendixScene, GallbladderScene, SpleenScene, KidneyScene, LungScene, EndScene} from './scenes';
import captionsJson from './captions.json';

const captions = captionsJson as (Caption & {line: number})[];

// Section boundaries in seconds — keep in sync with tools/make_voice.py
const SECTIONS = [
  {start: 0, end: 6, Scene: HookScene, rim: '#38e1ff'},
  {start: 6, end: 15, Scene: AppendixScene, num: 5, name: 'APPENDIX', fact: 'Removal → normal life', color: '#ffb020', rim: '#ffb020'},
  {start: 15, end: 24, Scene: GallbladderScene, num: 4, name: 'GALLBLADDER', fact: 'Bile flows straight to the gut', color: '#3ddc84', rim: '#3ddc84'},
  {start: 24, end: 32, Scene: SpleenScene, num: 3, name: 'SPLEEN', fact: 'Liver takes over part of its job', color: '#b388ff', rim: '#9b5cff'},
  {start: 32, end: 40, Scene: KidneyScene, num: 2, name: 'ONE KIDNEY', fact: 'The other one grows bigger', color: '#ff5470', rim: '#ff5470'},
  {start: 40, end: 50, Scene: LungScene, num: 1, name: 'ONE LUNG', fact: 'One lung does the job of two', color: '#ff8fa3', rim: '#38e1ff'},
  {start: 50, end: 60, Scene: EndScene, rim: '#38e1ff'},
];

const FONT = '"Arial Black", "Helvetica Neue", Arial, sans-serif';

export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const sec = frame / fps;
  const idx = SECTIONS.findIndex((s) => sec >= s.start && sec < s.end);
  const section = SECTIONS[idx === -1 ? SECTIONS.length - 1 : idx];
  const local = sec - section.start;
  const {Scene} = section;
  const modelsReady = useAllOrgansLoaded();

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #13294a 0%, #070b16 70%)'}}>
      {modelsReady && (
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 7.2], fov: 45}}>
        <StudioEnvironment />
        <Lights rim={section.rim} />
        <Dust t={sec} />
        <Scene t={local} d={section.end - section.start} />
      </ThreeCanvas>
      )}

      <Header sec={sec} />
      {section.num && (
        <Badge local={local} num={section.num} name={section.name!} fact={section.fact!} color={section.color!} />
      )}
      {section === SECTIONS[SECTIONS.length - 1] && <Outro local={local} />}
      <Captions ms={sec * 1000} />
      <div
        style={{
          position: 'absolute', bottom: 0, left: 0, height: 12,
          width: `${(frame / durationInFrames) * 100}%`,
          background: 'linear-gradient(90deg,#38e1ff,#ff4fa3)',
        }}
      />

      <Audio src={staticFile('short/voice.wav')} />
      <Audio src={staticFile('short/music.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};

const Header: React.FC<{sec: number}> = ({sec}) => {
  // big centred title during the hook, then shrinks to a small top label
  const shrink = ramp(sec, 5.4, 6.2);
  const appear = ramp(sec, 0, 0.6);
  const hide = ramp(sec, 49.6, 50.2);
  return (
    <div
      style={{
        position: 'absolute', width: '100%', textAlign: 'center',
        top: interpolate(shrink, [0, 1], [170, 90]),
        opacity: appear * (1 - hide), fontFamily: FONT, color: 'white',
        transform: `scale(${interpolate(shrink, [0, 1], [1, 0.55])})`,
        textShadow: '0 6px 30px rgba(0,0,0,0.7)',
      }}
    >
      <div style={{fontSize: 120, lineHeight: 1, color: '#38e1ff'}}>5 BODY PARTS</div>
      <div style={{fontSize: 64, marginTop: 14}}>YOU CAN LIVE WITHOUT</div>
    </div>
  );
};

const Badge: React.FC<{local: number; num: number; name: string; fact: string; color: string}> = ({
  local, num, name, fact, color,
}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: Math.round(local * fps), fps, config: {damping: 11}});
  const factIn = ramp(local, 1.2, 1.8);
  return (
    <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: FONT}}>
      <div style={{transform: `scale(${pop})`, display: 'inline-flex', alignItems: 'center', gap: 28}}>
        <span style={{fontSize: 170, color, textShadow: `0 0 50px ${color}`}}>#{num}</span>
        <span style={{fontSize: 92, color: 'white', textShadow: '0 6px 30px rgba(0,0,0,0.8)'}}>{name}</span>
      </div>
      <div
        style={{
          margin: '10px auto 0', display: 'inline-block', padding: '14px 34px', borderRadius: 60,
          background: 'rgba(255,255,255,0.1)', border: `3px solid ${color}`,
          color: 'white', fontSize: 44, fontFamily: 'Arial, sans-serif', fontWeight: 700,
          opacity: factIn, transform: `translateY(${(1 - factIn) * 30}px)`,
        }}
      >
        {fact}
      </div>
    </div>
  );
};

const Outro: React.FC<{local: number}> = ({local}) => {
  const a = ramp(local, 0.3, 1.0);
  const b = ramp(local, 4.6, 5.3);
  return (
    <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: FONT, color: 'white'}}>
      <div style={{fontSize: 96, opacity: a, transform: `scale(${0.8 + a * 0.2})`, textShadow: '0 0 40px #38e1ff'}}>
        BUILT WITH <span style={{color: '#38e1ff'}}>BACKUPS</span>
      </div>
      <div style={{fontSize: 60, marginTop: 20, opacity: b, color: '#ffd84d'}}>FOLLOW FOR MORE BODY FACTS</div>
    </div>
  );
};

// TikTok-style captions: groups of up to 3 words, active word highlighted
const Captions: React.FC<{ms: number}> = ({ms}) => {
  const i = captions.findIndex((c) => ms >= c.startMs && ms < c.endMs);
  if (i === -1) return null;
  const line = captions[i].line;
  const lineWords = captions.filter((c) => c.line === line);
  const pos = lineWords.indexOf(captions[i]);
  const group = lineWords.slice(Math.floor(pos / 3) * 3, Math.floor(pos / 3) * 3 + 3);
  return (
    <div
      style={{
        position: 'absolute', top: 1350, width: '100%', padding: '0 70px', boxSizing: 'border-box',
        textAlign: 'center', fontFamily: FONT, fontSize: 92, lineHeight: 1.15, color: 'white',
        textTransform: 'uppercase', WebkitTextStroke: '4px #000', paintOrder: 'stroke fill',
        textShadow: '0 8px 24px rgba(0,0,0,0.9)',
      }}
    >
      {group.map((w) => {
        const active = w === captions[i];
        return (
          <span
            key={w.startMs}
            style={{
              color: active ? '#ffd84d' : 'white', display: 'inline-block', margin: '0 22px',
              transform: `scale(${active ? 1.12 : 1})`,
            }}
          >
            {w.text.replace(/[.,]$/, '')}
          </span>
        );
      })}
    </div>
  );
};
