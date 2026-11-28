import {AbsoluteFill} from 'remotion';
import {Character, type Gesture, type Mood, type Who} from './characters';

const ROW1: [Who, Mood, Gesture][] = [['rahima', 'worried', 'chest'], ['sohel', 'sick', 'forehead'], ['salma', 'happy', 'explain'], ['dadi', 'stern', 'point'], ['karim', 'happy', 'wave']];
const ROW2: [Who, Mood, Gesture][] = [['doctor', 'neutral', 'explain'], ['nurse', 'happy', 'none'], ['shopkeeper', 'surprised', 'hips'], ['sohel', 'happy', 'wave'], ['rahima', 'happy', 'pray']];
const NAMES: Record<Who, string> = {rahima: 'রহিমা', sohel: 'সোহেল', salma: 'সালমা চাচি', dadi: 'দাদি', doctor: 'ডাক্তার', karim: 'করিম (বাবা)', nurse: 'নার্স', shopkeeper: 'দোকানদার'};

export const CharacterSheet: React.FC = () => (
  <AbsoluteFill style={{background: '#f6efe2'}}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      {[ROW1, ROW2].map((row, ri) =>
        row.map(([who, mood, gesture], i) => (
          <g key={`${ri}${i}`}>
            <Character who={who} x={200 + i * 380} y={500 + ri * 520} scale={1.1} facing={1} pose={{t: 1.3 + i, mood, gesture, mouth: i % 2 ? 0.6 : 0, gaze: 0.3}} />
            <text x={200 + i * 380} y={540 + ri * 520} textAnchor="middle" fontFamily="'Noto Sans Bengali'" fontWeight={700} fontSize={30} fill="#2a1c15">{NAMES[who]} · {mood}</text>
          </g>
        )),
      )}
    </svg>
  </AbsoluteFill>
);
