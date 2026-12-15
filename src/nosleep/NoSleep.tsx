// "What if you stop sleeping?" — Factomind 3D Short. Live-action clips (user-made in Google Flow) + 3D brain shots.
import {AbsoluteFill, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import type {Caption} from '@remotion/captions';
import {Dust, ramp} from '../short/organs';
import {HQLights} from './hqbrain';
import {StudioEnvironment} from '../short/anatomy';
import {useBrainLoaded} from '../night/brain';
import {AmygdalaScene, FlushScene, OutroScene} from './scenes3d';
import timeline from './timeline.json';
import capEn from './captions_en.json';
import capBn from './captions_bn.json';

const FONT = '"Inter Display", "Arial Black", sans-serif';
type Cap = Caption & {line: number};
const CAPS = {en: capEn as Cap[], bn: capBn as Cap[]};
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const SECTIONS = timeline.sections as Record<'en' | 'bn', number[]>;
const HOURS = timeline.cues.hours;

type Shot = {from: number; to: number; clip?: string; at?: number; three?: 'amy' | 'flush' | 'outro'; fx?: 'blackout' | 'halluc'};
// global seconds; `at` = where to start inside the source clip
const makeShots = (S: number[]): Shot[] => [
  {from: 0, to: S[1], clip: 'v1', at: 0.2},
  {from: S[1], to: S[2], clip: 'v2', at: 0.4},
  {from: S[2], to: S[3], clip: 'v5', at: 0.8, fx: 'blackout'},
  {from: S[3], to: 17.6, clip: 'v3', at: 2.4},
  {from: 17.6, to: S[4], three: 'amy'},
  {from: S[4], to: S[5], three: 'flush'},
  {from: S[5], to: S[6], clip: 'v4', at: 0.0, fx: 'halluc'},
  {from: S[6], to: S[7], three: 'outro'},
];
const SHOTS_BY = {en: makeShots(SECTIONS.en), bn: makeShots(SECTIONS.bn)};
const HEAD_EN = ['WHAT IF YOU STOP SLEEPING?', '24 HOURS: LIKE BEING DRUNK', '36 HOURS: MICROSLEEPS', '48 HOURS: EMOTIONS OVERLOAD', '60 HOURS: NO BRAIN CLEANUP', '72 HOURS: HALLUCINATIONS', 'THE WORLD RECORD'];
const NOTE_EN = [
  '',
  'Dawson & Reid, Nature 1997 · ≈0.10% BAC performance',
  'Brief lapses of a few seconds',
  'Yoo et al., 2007 · after a sleepless night · conceptual glow',
  'Shown in mice (Xie et al., 2013) · conceptual illustration',
  'Perceptual distortions are common after ~3 days awake',
  'Randy Gardner, 1964 · do not try this',
];

const TXT = {
  en: {
    head: HEAD_EN, note: NOTE_EN, num: (n: number | string) => String(n), font: FONT,
    awake: 'AWAKE', hours: (h: string) => `${h} H`, amy: 'AMYGDALA REACTION', waste: 'WASTE OUT', wasteSub: 'WHILE YOU SLEEP',
    days: (d: string) => `${d} DAYS`, daysSub: '264 HOURS WITHOUT SLEEP', sleep: '😴 GO TO SLEEP', sub: '🔔 SUBSCRIBE · FACTOMIND 3D', brand: 'FACTOMIND 3D', pre: '', capSize: 82,
  },
  bn: {
    head: ['ঘুম বন্ধ করলে কী হবে?', '২৪ ঘণ্টা: মাতালের মতো', '৩৬ ঘণ্টা: মাইক্রোস্লিপ', '৪৮ ঘণ্টা: আবেগ বেসামাল', '৬০ ঘণ্টা: মগজ পরিষ্কার হয় না', '৭২ ঘণ্টা: হ্যালুসিনেশন', 'বিশ্ব রেকর্ড'],
    note: ['', 'Dawson & Reid, Nature 1997 · রক্তে ~০.১০% অ্যালকোহলের সমান', 'কয়েক সেকেন্ডের অজান্তে ঘুম', 'Yoo et al., 2007 · এক রাত না ঘুমানোর পর · প্রতীকী আলো', 'ইঁদুরের গবেষণা (Xie et al., 2013) · প্রতীকী চিত্র', 'প্রায় ৩ দিন না ঘুমালে দৃষ্টিভ্রম দেখা দিতে পারে', 'Randy Gardner, 1964 · নিজে চেষ্টা করবেন না'],
    num: bnNum, font: '"Noto Sans Bengali", "Inter Display", sans-serif',
    awake: 'জেগে আছেন', hours: (h: string) => `${h} ঘণ্টা`, amy: 'অ্যামিগডালার সাড়া', waste: 'বর্জ্য বাইরে', wasteSub: 'ঘুমের সময়',
    days: (d: string) => `${d} দিন`, daysSub: '২৬৪ ঘণ্টা না ঘুমিয়ে', sleep: '😴 এখনই ঘুমাতে যান', sub: '🔔 FACTOMIND 3D BANGLA', brand: 'FACTOMIND 3D BANGLA', pre: 'ঘুমানোর আগে ফলো করুন 👇', capSize: 78,
  },
};
type L = (typeof TXT)['en'];

export const NoSleep: React.FC<{lang?: 'en' | 'bn'}> = ({lang = 'en'}) => {
  const L = TXT[lang] as L;
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const sec = frame / fps;
  const S = SECTIONS[lang];
  const SHOTS = SHOTS_BY[lang];
  let idx = S.findIndex((s, i) => sec >= s && sec < S[i + 1]);
  if (idx < 0) idx = 6;
  const local = sec - S[idx];
  const shot = SHOTS.find((s) => sec >= s.from && sec < s.to) ?? SHOTS[SHOTS.length - 1];
  const sl = sec - shot.from;
  const brain = useBrainLoaded();
  const bg = shot.three === 'amy' ? 'radial-gradient(ellipse at 50% 45%, #3a0d14 0%, #0b0306 72%)' : shot.three === 'flush' ? 'radial-gradient(ellipse at 50% 45%, #0c2a40 0%, #03080e 72%)' : 'radial-gradient(ellipse at 50% 30%, #13204a 0%, #04060f 75%)';

  return (
    <AbsoluteFill style={{background: '#000', fontFamily: L.font, fontWeight: 900}}>
      {SHOTS.filter((s) => s.clip).map((s) => (
        <Sequence key={s.clip} from={Math.round(s.from * fps)} durationInFrames={Math.round((s.to - s.from) * fps)}>
          <ClipLayer shot={s} />
        </Sequence>
      ))}
      {shot.three && (
        <AbsoluteFill style={{background: bg}}>
          {brain && (
            <ThreeCanvas width={width} height={height} camera={{position: [0, 0.3, 7.2], fov: 45}} dpr={2} shadows gl={{antialias: true, toneMappingExposure: 1.05}}>
              <HQLights rimA={shot.three === 'amy' ? '#ff4040' : '#5fd4ff'} rimB={shot.three === 'outro' ? '#7f9fff' : '#ff5f8f'} />
              <StudioEnvironment />
              {shot.three !== 'outro' && <Dust t={sec} />}
              {shot.three === 'amy' && <AmygdalaScene t={sl} d={shot.to - shot.from} />}
              {shot.three === 'flush' && <FlushScene t={sl} d={shot.to - shot.from} />}
              {shot.three === 'outro' && <OutroScene t={sl} d={shot.to - shot.from} />}
            </ThreeCanvas>
          )}
        </AbsoluteFill>
      )}
      {/* cut flash */}
      <AbsoluteFill style={{background: 'white', opacity: SHOTS.slice(1).reduce((o, s) => Math.max(o, 0.35 * (1 - ramp(sec, s.from, s.from + 0.18)) * (sec >= s.from ? 1 : 0)), 0), pointerEvents: 'none'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)'}} />
      <AwakeCounter sec={sec} idx={idx} local={local} L={L} />
      <Headline text={L.head[idx]} local={local} />
      {shot.three === 'amy' && <Big text={`+${L.num(Math.round(60 * ramp(sl, 0.4, 1.8)))}%`} sub={L.amy} color="#ff4a4a" sl={sl} />}
      {shot.three === 'flush' && <Big text={L.waste} sub={L.wasteSub} color="#5fd4ff" sl={sl} />}
      {shot.three === 'outro' && <Outro sl={sl} L={L} />}
      {L.note[idx] && <Note text={L.note[idx]} />}
      <div style={{position: 'absolute', top: 44, left: 44, fontSize: 28, color: 'rgba(255,255,255,0.8)', letterSpacing: 2}}>{L.brand}</div>
      <Captions ms={sec * 1000} caps={CAPS[lang]} size={L.capSize} />
      <div style={{position: 'absolute', bottom: 0, left: 0, height: 12, width: `${(frame / durationInFrames) * 100}%`, background: 'linear-gradient(90deg,#5fd4ff,#ff4a4a)'}} />
      <Audio src={staticFile(`nosleep/${lang}/mix.wav`)} />
    </AbsoluteFill>
  );
};

const ClipLayer: React.FC<{shot: Shot}> = ({shot}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const d = shot.to - shot.from;
  const zoom = 1.02 + 0.06 * (t / d);
  let filter = 'contrast(1.06) saturate(1.05)';
  let tx = 0;
  let black = 0;
  if (shot.fx === 'halluc') {
    const g = Math.sin(t * 23) > 0.93 ? 1 : 0;
    filter = `contrast(1.12) saturate(${1.1 + 0.3 * Math.sin(t * 2)}) hue-rotate(${8 * Math.sin(t * 1.7)}deg)`;
    tx = g * 14 * Math.sin(t * 97);
  }
  if (shot.fx === 'blackout') black = ramp(t, 2.1, 2.35) * (1 - ramp(t, 3.0, 3.25)); // microsleep "blackout"
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translateX(${tx}px) scale(${zoom}) ${shot.fx === 'halluc' ? `skewX(${0.8 * Math.sin(t * 3)}deg)` : ''}`, filter}}>
        <Video src={staticFile(`nosleep/clips/${shot.clip}.mp4`)} trimBefore={Math.round((shot.at ?? 0) * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {shot.fx === 'halluc' && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(20,0,40,0.65) 100%)', opacity: 0.7 + 0.3 * Math.sin(t * 4)}} />}
      <AbsoluteFill style={{background: '#000', opacity: black}} />
    </AbsoluteFill>
  );
};

const stroke = (px: number): React.CSSProperties => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,0.85)'});
const glass: React.CSSProperties = {background: 'rgba(10,14,24,0.55)', border: '2px solid rgba(255,255,255,0.3)', borderRadius: 40, backdropFilter: 'blur(14px)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'};

const AwakeCounter: React.FC<{sec: number; idx: number; local: number; L: L}> = ({sec, idx, local, L}) => {
  const prev = idx === 0 ? 0 : HOURS[idx - 1];
  const h = Math.round(prev + (HOURS[idx] - prev) * ramp(local, 0, 0.8));
  const hot = Math.min(1, h / 72);
  const blink = sec % 1 < 0.5 ? 1 : 0.35;
  return (
    <div style={{position: 'absolute', top: 96, width: '100%', textAlign: 'center'}}>
      <span style={{display: 'inline-flex', alignItems: 'center', gap: 18, padding: '10px 30px', ...glass, borderColor: `rgba(255,${Math.round(200 - 140 * hot)},${Math.round(200 - 140 * hot)},0.7)`}}>
        <span style={{width: 18, height: 18, borderRadius: 9, background: '#ff3b3b', opacity: blink, boxShadow: '0 0 14px #ff3b3b'}} />
        <span style={{fontSize: 34, color: 'rgba(255,255,255,0.85)', letterSpacing: L.capSize === 82 ? 3 : 0}}>{L.awake}</span>
        <span style={{fontSize: 46, color: 'white', fontVariantNumeric: 'tabular-nums'}}>{L.hours(L.num(h))}</span>
      </span>
    </div>
  );
};

const Headline: React.FC<{text: string; local: number}> = ({text, local}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: Math.round(local * fps), fps, config: {damping: 11}});
  return (
    <div style={{position: 'absolute', top: 200, width: '100%', padding: '0 60px', boxSizing: 'border-box', textAlign: 'center', transform: `scale(${pop})`}}>
      <div style={{fontSize: text.length > 22 ? 72 : 84, lineHeight: 1.05, color: '#ffd84d', ...stroke(6)}}>{text}</div>
    </div>
  );
};

const Big: React.FC<{text: string; sub: string; color: string; sl: number}> = ({text, sub, color, sl}) => {
  const a = ramp(sl, 0.3, 0.7);
  return (
    <div style={{position: 'absolute', top: 1180, width: '100%', textAlign: 'center', opacity: a, transform: `scale(${0.85 + 0.15 * a})`}}>
      <div style={{fontSize: 150, color, ...stroke(6), lineHeight: 1}}>{text}</div>
      <div style={{fontSize: 40, color: 'white', letterSpacing: /[^\x00-\x7F]/.test(sub) ? 0 : 4, marginTop: 8, ...stroke(3)}}>{sub}</div>
    </div>
  );
};

const Outro: React.FC<{sl: number; L: L}> = ({sl, L}) => {
  const a = ramp(sl, 0.2, 0.7);
  const b = ramp(sl, 2.6, 3.1);
  const days = Math.round(11 * ramp(sl, 0.2, 1.4));
  return (
    <>
      <div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', opacity: a}}>
        <div style={{fontSize: 190, color: 'white', lineHeight: 1, ...stroke(6)}}>{L.days(L.num(days))}</div>
        <div style={{fontSize: 40, color: 'rgba(255,255,255,0.85)', letterSpacing: L.capSize === 82 ? 3 : 0, marginTop: 10, ...stroke(3)}}>{L.daysSub}</div>
      </div>
      {L.pre ? (
        <FollowFirst sl={sl} L={L} />
      ) : (
      <div style={{position: 'absolute', top: 1270, left: 130, right: 130, padding: '24px 36px', textAlign: 'center', opacity: b, transform: `translateY(${(1 - b) * 40}px)`, ...glass}}>
        <div style={{fontSize: 60, color: 'white'}}>{L.sleep}</div>
        <div style={{display: 'inline-block', marginTop: 14, padding: '8px 28px', borderRadius: 14, background: '#ff0033', color: 'white', fontSize: L.sub.length > 30 ? 32 : 36, whiteSpace: 'nowrap'}}>{L.sub}</div>
      </div>
      )}
    </>
  );
};

// Bangla outro: "follow before you sleep" first, then "go to sleep now".
const FollowFirst: React.FC<{sl: number; L: L}> = ({sl, L}) => {
  const a = ramp(sl, 2.2, 2.6);
  const p = ramp(sl, 2.5, 2.9);
  const pop = 0.6 + 0.4 * p + 0.12 * Math.sin(Math.PI * p);
  const beat = sl > 2.9 ? 1 + 0.04 * Math.max(0, Math.sin((sl - 2.9) * 7)) : 1;
  const z = ramp(sl, 3.5, 3.9);
  return (
    <>
      <div style={{position: 'absolute', top: 1180, left: 90, right: 90, padding: '24px 30px 26px', textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 40}px)`, ...glass}}>
        <div style={{fontSize: 56, color: '#ffd84a', ...stroke(3)}}>{L.pre}</div>
        <div style={{display: 'inline-block', marginTop: 16, padding: '12px 34px', borderRadius: 18, background: '#ff0033', color: 'white', fontSize: 46, whiteSpace: 'nowrap', letterSpacing: 1, transform: `scale(${pop * beat})`, boxShadow: `0 0 ${30 + 30 * (beat - 1) * 25}px rgba(255,0,51,0.7)`, opacity: p}}>{L.sub}</div>
        <div style={{marginTop: 18, height: 64 * z, overflow: 'hidden', fontSize: 52, color: 'white', opacity: z, transform: `scale(${0.85 + 0.15 * z})`}}>{L.sleep}</div>
      </div>
    </>
  );
};

const Note: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', bottom: 60, width: '100%', textAlign: 'center', fontSize: 26, fontWeight: 600, color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 8px #000'}}>{text}</div>
);

const Captions: React.FC<{ms: number; caps: Cap[]; size: number}> = ({ms, caps, size}) => {
  const i = caps.findIndex((c) => ms >= c.startMs && ms < c.endMs);
  if (i === -1) return null;
  // phrase chunks: break after punctuation, or after 4 words
  const lineWords = caps.filter((c) => c.line === caps[i].line);
  const chunks: Cap[][] = [[]];
  lineWords.forEach((w, k) => {
    chunks[chunks.length - 1].push(w);
    if ((/[!?।,.]$/.test(w.text) || chunks[chunks.length - 1].length === 4) && k < lineWords.length - 1) chunks.push([]);
  });
  const group = chunks.find((c) => c.includes(caps[i]))!;
  const pop = Math.min(1, (ms - group[0].startMs) / 120);
  return (
    <div style={{position: 'absolute', top: 1520, width: '100%', padding: '0 60px', boxSizing: 'border-box', textAlign: 'center', fontSize: size, lineHeight: 1.25, color: 'white', textTransform: 'uppercase', transform: `scale(${0.85 + 0.15 * pop})`, ...stroke(6)}}>
      {group.map((w) => (
        <span key={w.startMs} style={{color: w === caps[i] ? '#ffd84d' : 'white', display: 'inline-block', margin: '0 16px', transform: `scale(${w === caps[i] ? 1.1 : 1})`}}>
          {w.text.replace(/[.,!?:"।]+/g, '')}
        </span>
      ))}
    </div>
  );
};

export const noSleepDuration = Math.round(timeline.duration.en * timeline.fps);
