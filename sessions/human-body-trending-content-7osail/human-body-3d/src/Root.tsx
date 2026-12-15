import React from 'react';
import {Composition} from 'remotion';
import {Demo, DEMO_SECONDS} from './Demo';
import {FullVideo, FULL_SECONDS} from './FullVideo';
import {FullVideoV2} from './FullVideoV2';
import {TrailerEnd, TRAILER_END_SECONDS} from './TrailerEnd';
import {ShortVideo, SHORT_SECONDS} from './ShortVideo';
import {ShortVideoV3, SHORT_V3_SECONDS} from './ShortVideoV3';
import {ShortVideoBnV3, SHORT_BN_V3_SECONDS} from './ShortVideoBnV3';
import {ShortVideoBn, SHORT_BN_SECONDS} from './ShortVideoBn';
import {ThumbBn} from './ThumbBn';
import {ThumbEn} from './ThumbEn';
import {IllusionShort, ILLUSION_SECONDS} from './IllusionShort';
import {IllusionShortV3, ILLUSION_V3_FRAMES} from './IllusionShortV3';
import {FoodShort, FOOD_FRAMES} from './FoodShort';
import {FoodShortBn, FOOD_BN_FRAMES} from './FoodShortBn';
import {FoodShortV2, FOOD_V2_FRAMES} from './FoodShortV2';
import {CutawayTest} from './CutawayTest';
import {ThumbFood} from './ThumbFood';
import {FoodShortAI, FOOD_AI_FRAMES} from './FoodShortAI';
import {HeelTest} from './blister/HeelTest';
import {CutTest} from './blister/CutTest';
import {BlisterShort, BLISTER_FRAMES} from './blister/BlisterShort';
import {BlisterCover} from './blister/BlisterCover';
export const FPS = 30;
export const Root: React.FC = () => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={Math.round(DEMO_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="Full" component={FullVideo} durationInFrames={Math.round(FULL_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="FullV2" component={FullVideoV2} durationInFrames={Math.round(FULL_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="TrailerEnd" component={TrailerEnd} durationInFrames={Math.round(TRAILER_END_SECONDS * 30)} fps={30} width={1920} height={1080} />
    <Composition id="Short" component={ShortVideo} durationInFrames={SHORT_SECONDS * 30} fps={30} width={1080} height={1920} />
    <Composition id="ShortBn" component={ShortVideoBn} durationInFrames={Math.round(SHORT_BN_SECONDS * 30)} fps={30} width={1080} height={1920} />
    <Composition id="ThumbBn" component={ThumbBn} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Illusion" component={IllusionShort} durationInFrames={ILLUSION_SECONDS * 30} fps={30} width={1080} height={1920} />
    <Composition id="IllusionV3" component={IllusionShortV3} durationInFrames={ILLUSION_V3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FoodShort" component={FoodShort} durationInFrames={FOOD_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FoodShortBn" component={FoodShortBn} durationInFrames={FOOD_BN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FoodShortV2" component={FoodShortV2} durationInFrames={FOOD_V2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CutawayTest" component={CutawayTest} durationInFrames={4} fps={30} width={1080} height={1920} />
    <Composition id="ThumbFood" component={ThumbFood} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="FoodShortAI" component={FoodShortAI} durationInFrames={FOOD_AI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HeelTest" component={HeelTest} durationInFrames={4} fps={30} width={1080} height={1920} />
    <Composition id="CutTest" component={CutTest} durationInFrames={4} fps={30} width={1080} height={1920} />
    <Composition id="Blister9x16" component={BlisterShort} defaultProps={{layout: "9x16" as const}} durationInFrames={BLISTER_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Blister4x5" component={BlisterShort} defaultProps={{layout: "4x5" as const}} durationInFrames={BLISTER_FRAMES} fps={30} width={1080} height={1350} />
    <Composition id="Blister16x9" component={BlisterShort} defaultProps={{layout: "16x9" as const}} durationInFrames={BLISTER_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="BlisterCover" component={BlisterCover} defaultProps={{layout: "9x16" as const}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ThumbEn" component={ThumbEn} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ShortV3" component={ShortVideoV3} durationInFrames={Math.round(SHORT_V3_SECONDS * 30)} fps={30} width={1080} height={1920} />
    <Composition id="ShortBnV3" component={ShortVideoBnV3} durationInFrames={Math.round(SHORT_BN_V3_SECONDS * 30)} fps={30} width={1080} height={1920} />
  </>
);
