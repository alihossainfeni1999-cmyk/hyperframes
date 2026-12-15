import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Caption} from '@remotion/captions';

// Caption format from @remotion/captions (times in ms).
// Replace with real captions, e.g. from Whisper via @remotion/install-whisper-cpp.
export const captions: Caption[] = [
  {text: 'Hello ', startMs: 0, endMs: 800, timestampMs: null, confidence: null},
  {text: 'from ', startMs: 800, endMs: 1500, timestampMs: null, confidence: null},
  {text: 'Three.js ', startMs: 1500, endMs: 2800, timestampMs: null, confidence: null},
  {text: 'and Remotion!', startMs: 2800, endMs: 5000, timestampMs: null, confidence: null},
];

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 100,
        width: '100%',
        textAlign: 'center',
        fontSize: 72,
        fontWeight: 800,
        fontFamily: 'sans-serif',
        color: 'white',
        textShadow: '0 4px 20px rgba(0,0,0,0.8)',
        whiteSpace: 'pre',
      }}
    >
      {captions.map((c) => (
        <span key={c.startMs} style={{color: ms >= c.startMs && ms < c.endMs ? '#ffd84d' : 'white'}}>
          {c.text}
        </span>
      ))}
    </div>
  );
};
