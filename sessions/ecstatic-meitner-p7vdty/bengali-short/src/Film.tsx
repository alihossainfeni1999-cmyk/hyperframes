import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, continueRender, delayRender} from 'remotion';
import {FPS, S} from './timeline';
import {RafiqRoom, MotherHome, CAM} from './scenes/Scenes';
import {Subtitles, FONT} from './subtitles/Subtitles';
import {keys, clamp} from './animations/ease';

// Bengali font with proper shaping (Noto Sans Bengali, bundled locally)
const fontHandle = delayRender('font');
Promise.all([700, 800].map((w) => new FontFace('Noto Sans Bengali', `url(${staticFile(`fonts/noto-sans-bengali-bengali-${w}-normal.woff2`)})`, {weight: String(w)}).load().then((f) => document.fonts.add(f))))
  .then(() => continueRender(fontHandle)).catch(() => continueRender(fontHandle));

const Fade: React.FC<{t: number; a: number; b: number; fi?: number; fo?: number; children: React.ReactNode}> = ({t, a, b, fi = 0.0, fo = 0.0, children}) => {
  if (t < a || t >= b) return null;
  const o = (fi ? clamp((t - a) / fi) : 1) * (fo ? clamp((b - t) / fo) : 1);
  return <g opacity={o}>{children}</g>;
};

const Grain: React.FC<{frame: number}> = ({frame}) => (
  <g opacity={0.05}>
    <rect width={1080} height={1920} fill="#000" />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i * 211 + frame * 37) % 1080} cy={(i * 347 + frame * 53) % 1920} r={1.4} fill="#fff" />)}
  </g>
);

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const inR = (r: readonly number[]) => t >= r[0] && t < r[1];

  let scene: React.ReactNode = null;
  if (inR(S.s1a)) scene = <RafiqRoom t={t} frame={frame} cam={CAM.s1a} />;
  else if (inR(S.s1b)) scene = <MotherHome t={t} frame={frame} cam={CAM.s1b} />;
  else if (inR(S.s2)) scene = <RafiqRoom t={t} frame={frame} cam={CAM.s2} par={0} />;
  else if (inR([S.s3[0], S.s4[1]])) scene = <MotherHome t={t} frame={frame} cam={t < S.s4[0] ? CAM.s3 : CAM.s4} />;
  else if (inR(S.s5)) scene = <RafiqRoom t={t} frame={frame} cam={CAM.s5} />;
  else if (t >= S.s6[0]) {
    const dark = keys([[47, 0.0], [48.4, 0.42], [50, 0.5]], t);
    scene = (
      <g>
        <g>
          <clipPath id="halfL"><rect x={0} y={0} width={538} height={1920} /></clipPath>
          <clipPath id="halfR"><rect x={542} y={0} width={538} height={1920} /></clipPath>
          <g clipPath="url(#halfL)"><g transform="translate(-270 0)"><RafiqRoom t={t} frame={frame} cam={CAM.s6L} /></g></g>
          <g clipPath="url(#halfR)"><g transform="translate(272 0)"><MotherHome t={t} frame={frame} cam={CAM.s6R} /></g></g>
          <rect x={538} y={0} width={4} height={1920} fill="#0b0b0e" />
        </g>
        <rect width={1080} height={1920} fill="#05060a" opacity={dark} />
        {/* keep faces readable: lift a soft spotlight over the upper half */}
        <rect y={1180} width={1080} height={740} fill="#05060a" opacity={clamp((t - 47.2) / 1.2) * 0.5} />
      </g>
    );
  }

  // hard-cut flash-free: only soft fades at the very start/end of the film
    const fadeOut = clamp((50 - t) / 0.4);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g opacity={fadeOut}>
          {scene}
          <Grain frame={frame} />
          <Subtitles t={t} />
        </g>
      </svg>
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};
