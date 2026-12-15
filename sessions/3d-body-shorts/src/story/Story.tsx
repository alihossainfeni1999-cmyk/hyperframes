import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {Bubble, bubbleHeight, Character, SPECS, type Gesture, type Mood, type Who} from './characters';
import {Card, Clinic, Complex, Courtyard, Desk} from './backgrounds';
import timeline from './timeline.json';
import mouthJson from './mouth.json';
import script from './script.json';

type Line = {i: number; who: string; text: string; start: number; end: number; mood?: string; gesture?: string};
type Scene = {id: string; bg: string; time: string; cast: string[]; walk: boolean; start: number; end: number; lines: Line[]};
const SCENES = timeline.scenes as Scene[];
const MOUTH = mouthJson as Record<string, number[]>;
const FONT = "'Noto Sans Bengali', sans-serif";
const GROUND = 905;
const SCALE = 1.3;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

// Where everyone stands in each scene (x positions), who faces whom.
type Stage = Partial<Record<Who, {x: number; facing: 1 | -1}>>;
const STAGE: Record<string, Stage> = {
  home_fever: {sohel: {x: 760, facing: 1}, rahima: {x: 1040, facing: -1}, karim: {x: 1380, facing: -1}},
  advice: {dadi: {x: 520, facing: 1}, sohel: {x: 800, facing: 1}, rahima: {x: 1060, facing: -1}, salma: {x: 1420, facing: -1}},
  walk: {rahima: {x: 980, facing: 1}, sohel: {x: 820, facing: 1}},
  doctor: {doctor: {x: 840, facing: 1}, nurse: {x: 380, facing: 1}, sohel: {x: 1230, facing: -1}, rahima: {x: 1430, facing: -1}},
  healthy: {dadi: {x: 560, facing: 1}, sohel: {x: 860, facing: 1}, rahima: {x: 1160, facing: -1}},
};

const blinkAt = (t: number, seed: number) => {
  const period = 3.3 + (seed % 5) * 0.37;
  const ph = (t + seed * 0.71) % period;
  return ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) : 0;
};

export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const scene = SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[SCENES.length - 1];
  const local = t - scene.start;
  const dur = scene.end - scene.start;
  const line = scene.lines.find((l) => t >= l.start && t < l.end + 0.15);
  const fade = Math.min(ease(local / 0.4), ease((scene.end - t) / 0.35));
  const zoom = 1 + 0.035 * ease(local / dur);

  const mouthOf = (who: string) => {
    if (!line || line.who !== who) return 0;
    const env = MOUTH[String(line.i)] ?? [];
    return env[Math.max(0, Math.floor((t - line.start) * fps))] ?? 0;
  };

  const stage = STAGE[scene.id] ?? {};
  const people = (Object.keys(stage) as Who[]).map((who, k) => {
    const st = stage[who]!;
    let x = st.x;
    let facing = st.facing;
    let walk: number | null = null;
    let yJump = 0;
    const speaking = line?.who === who;
    // turn toward whoever is talking
    if (line && line.who !== who && stage[line.who as Who]) facing = stage[line.who as Who]!.x > x ? 1 : -1;
    // scene-specific movement
    if (scene.id === 'advice' && who === 'salma') {
      const p = ease(local / 1.8);
      x = 2150 + (st.x - 2150) * p;
      if (p < 1) {
        walk = local * 9;
        facing = -1;
      }
    }
    if (scene.id === 'walk') {
      const p = ease(local / (dur - 1.2));
      x = -260 + (st.x + 260) * p;
      if (p < 0.98) walk = local * 8.5 + k;
    }
    if (scene.id === 'healthy' && who === 'sohel') {
      const lastEnd = scene.lines[scene.lines.length - 1].end;
      yJump = -Math.abs(Math.sin(t * 5)) * 18;
      if (t > lastEnd) {
        const p = ease((t - lastEnd) / 1.4);
        x = st.x + 1300 * p;
        walk = t * 12;
        facing = 1;
        yJump = 0;
      }
    }
    // Karim (father) leaves for the field right after his line
    if (scene.id === 'home_fever' && who === 'karim') {
      const myLine = scene.lines.find((l) => l.who === 'karim');
      if (myLine && t > myLine.end + 0.2) {
        const p = ease((t - myLine.end - 0.2) / 2.2);
        x = st.x + 800 * p;
        walk = t * 9;
        facing = 1;
      }
    }
    const sick = who === 'sohel' && ['home_fever', 'advice', 'walk', 'doctor'].includes(scene.id);
    // acting: the speaker uses the line's mood + gesture; listeners react
    let mood: Mood = sick ? 'sick' : scene.id === 'healthy' ? 'happy' : 'neutral';
    let gesture: Gesture = sick && scene.id !== 'walk' && !speaking ? 'forehead' : 'none';
    if (speaking && line) {
      mood = sick && line.mood !== 'happy' ? 'sick' : ((line.mood as Mood) ?? 'neutral');
      gesture = (line.gesture as Gesture) ?? 'explain';
    } else if (line && !sick) {
      if (who === 'rahima' && ['home_fever', 'advice'].includes(scene.id)) mood = 'worried';
      if (who === 'rahima' && scene.id === 'doctor' && line.who === 'doctor') mood = 'worried';
      if (who === 'dadi' && line.who === 'salma') mood = 'stern';
      if (who === 'nurse' || who === 'doctor') mood = 'neutral';
    }
    if (walk !== null) gesture = 'none';
    if (who === 'doctor' && !speaking) gesture = 'write';
    const speakerX = line && stage[line.who as Who] ? stage[line.who as Who]!.x : null;
    const gaze = speakerX === null || speakerX === x ? 0.3 : (speakerX > x ? 1 : -1) * facing;
    return {who, x, facing, walk, yJump, speaking, mood, gesture, gaze, k};
  });

  const bubbleFor = () => {
    if (!line || line.who === 'narrator') return null;
    const p = people.find((q) => q.who === line.who);
    if (!p) return null;
    const headTop = GROUND - SPECS[p.who].H * SCALE;
    const bx = clamp(p.x + (p.x < 960 ? 260 : -260), 430, 1490);
    // keep the whole bubble above every head on stage, so it never covers a face
    const topHead = Math.min(...people.map((q) => GROUND - SPECS[q.who].H * SCALE));
    const h = bubbleHeight(line.text);
    const by = Math.max(h / 2 + 24, Math.min(headTop - 150, topHead - 36 - h / 2));
    const appear = ease((t - line.start) / 0.25) * ease((line.end + 0.15 - t) / 0.2);
    return <Bubble text={line.text} x={bx} y={by} tailX={p.x + (bx > p.x ? 40 : -40)} tailY={headTop - 20} appear={appear} />;
  };

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{opacity: fade}}>
        <g transform={`translate(960 540) scale(${zoom}) translate(-960 -540)`}>
          {scene.bg === 'courtyard' && <Courtyard t={t} time={scene.time} />}
          {scene.bg === 'complex' && <Complex t={t} />}
          {scene.bg === 'clinic' && <Clinic t={t} />}
          {scene.bg === 'card' && <Card t={t} />}
          {people.map((p) => (
            <Character
              key={p.who}
              who={p.who}
              x={p.x}
              y={(p.who === 'doctor' ? GROUND - 40 : GROUND) + p.yJump}
              scale={SCALE}
              facing={p.facing}
              pose={{t, mouth: mouthOf(p.who), speaking: p.speaking, blink: blinkAt(t, p.k * 3 + p.who.length), walk: p.walk, mood: p.mood, gesture: p.gesture, gaze: p.gaze}}
            />
          ))}
          {scene.bg === 'clinic' && <Desk />}
        </g>
        {bubbleFor()}
      </svg>

      {/* narrator banner */}
      {line?.who === 'narrator' && scene.bg !== 'card' && (
        <div style={{position: 'absolute', left: 160, right: 160, bottom: 50, padding: '22px 40px', borderRadius: 24, background: 'rgba(20,16,12,0.72)', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 44, textAlign: 'center', opacity: ease((t - line.start) / 0.25) * ease((line.end + 0.15 - t) / 0.2)}}>
          {line.text}
        </div>
      )}

      <Audio src={staticFile('story/mix.wav')} />

      {/* opening title */}
      {t < 4.2 && (
        <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', opacity: ease(t / 0.5) * ease((4.2 - t) / 0.5)}}>
          <span style={{display: 'inline-block', padding: '18px 54px', borderRadius: 26, background: '#e0553a', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 70, boxShadow: '0 10px 0 #9e3420', border: '5px solid #2b1d16'}}>
            {script.title}
          </span>
        </div>
      )}

      {/* final message card */}
      {scene.bg === 'card' && <MessageCard t={local} />}
    </AbsoluteFill>
  );
};

const MessageCard: React.FC<{t: number}> = ({t}) => {
  const items = [
    {icon: '🚫💊', text: 'ডাক্তারের পরামর্শ ছাড়া অ্যান্টিবায়োটিক নয়', at: 0.6},
    {icon: '🦠', text: 'ভাইরাসজনিত জ্বরে অ্যান্টিবায়োটিক কাজ করে না', at: 2.4},
    {icon: '👨‍⚕️', text: 'ডাক্তার যতদিন বলবেন, ততদিন ওষুধ খান', at: 5.2},
  ];
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: FONT, color: '#fff'}}>
      <div style={{fontSize: 74, fontWeight: 800, marginBottom: 50, opacity: ease(t / 0.5)}}>মনে রাখবেন</div>
      {items.map((it) => {
        const a = ease((t - it.at) / 0.4);
        return (
          <div key={it.text} style={{display: 'flex', alignItems: 'center', gap: 30, margin: '16px 0', padding: '20px 44px', borderRadius: 26, background: 'rgba(255,255,255,0.12)', border: '3px solid rgba(255,255,255,0.35)', width: 1420, opacity: a, transform: `translateX(${(1 - a) * -60}px)`}}>
            <span style={{fontSize: 64, fontFamily: "'Noto Color Emoji'"}}>{it.icon}</span>
            <span style={{fontSize: 48, fontWeight: 700, whiteSpace: 'nowrap'}}>{it.text}</span>
          </div>
        );
      })}
      <div style={{marginTop: 40, fontSize: 28, opacity: 0.7 * ease((t - 6) / 0.5)}}>শিক্ষামূলক ভিডিও — চিকিৎসার জন্য ডাক্তারের পরামর্শ নিন</div>
    </div>
  );
};

export const storyDuration = Math.ceil(timeline.duration * 30);
