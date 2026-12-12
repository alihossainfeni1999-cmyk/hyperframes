import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const Root: React.FC = () => (
  <Composition id="Film" component={Film} durationInFrames={1500} fps={FPS} width={W} height={H} />
);
