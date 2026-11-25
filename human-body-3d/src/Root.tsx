import React from 'react';
import {Composition} from 'remotion';
import {Demo, DEMO_SECONDS} from './Demo';
export const FPS = 30;
export const Root: React.FC = () => (
  <Composition id="Demo" component={Demo} durationInFrames={Math.round(DEMO_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
);
