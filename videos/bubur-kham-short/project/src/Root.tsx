import React from 'react';
import { Composition, staticFile } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { Main } from './Main';
import { Sheet } from './Sheet';
import { Options } from './Options';
import { Thumb } from './Thumb';
import { Poses } from './Poses';
import { SetsQA } from './SetsQA';
import TL from './timeline.json';
import { TeaserBg } from './TeaserBg';
import { ShortOverlay } from './ShortOverlay';
import { Short, Cover, SFPS, SDUR } from './short/Short';

const fonts = [
  ['noto-sans-bengali-bengali-400-normal.woff2', '400'],
  ['noto-sans-bengali-bengali-700-normal.woff2', '700'],
  ['noto-sans-bengali-bengali-800-normal.woff2', '800'],
];
fonts.forEach(([f, w]) => loadFont({ family: 'NotoBn', url: staticFile('fonts/' + f), weight: w }));

export const FPS = 24;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={Math.ceil(TL.duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Sheet" component={Sheet} durationInFrames={60} fps={FPS} width={1920} height={1080} />
    <Composition id="Thumb" component={Thumb} durationInFrames={20} fps={FPS} width={1920} height={1080} />
    <Composition id="Poses" component={Poses} durationInFrames={20} fps={FPS} width={1920} height={1080} />
    <Composition id="SetsQA" component={SetsQA} durationInFrames={20} fps={FPS} width={1920} height={1080} />
    <Composition id="Options" component={Options} durationInFrames={60} fps={FPS} width={1920} height={1080} />
    <Composition id="Short" component={Short} durationInFrames={Math.ceil(SDUR * SFPS)} fps={SFPS} width={1080} height={1920} />
    <Composition id="Cover" component={Cover} durationInFrames={1} fps={SFPS} width={1080} height={1920} />
    <Composition id="ShortOverlay" component={ShortOverlay} durationInFrames={20} fps={FPS} width={1080} height={1920} />
    <Composition id="TeaserBg" component={TeaserBg} durationInFrames={20} fps={FPS} width={1080} height={1920} />
  </>
);
