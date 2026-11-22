import {AbsoluteFill} from 'remotion';
// import {Audio} from '@remotion/media';
// import {staticFile} from 'remotion';
import {Scene} from './Scene';
import {Captions} from './Captions';

export const Main: React.FC = () => (
  <AbsoluteFill>
    <Scene />
    <Captions />
    {/* Put your file in public/ then uncomment:
        <Audio src={staticFile('voiceover.mp3')} /> */}
  </AbsoluteFill>
);
