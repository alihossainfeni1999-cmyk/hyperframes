import React from 'react';
import {Composition} from 'remotion';
import {Demo, DEMO_SECONDS} from './Demo';
import {FullVideo, FULL_SECONDS} from './FullVideo';
import {TrailerEnd, TRAILER_END_SECONDS} from './TrailerEnd';
export const FPS = 30;
export const Root: React.FC = () => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={Math.round(DEMO_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Full" component={FullVideo} durationInFrames={Math.round(FULL_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="TrailerEnd" component={TrailerEnd} durationInFrames={Math.round(TRAILER_END_SECONDS * 30)} fps={30} width={1920} height={1080} />
  </>
);
