import React from "react";
import { AbsoluteFill } from "remotion";
import { Person2, PatternDefs } from "../story2d/CharacterV2";
import { TinPlate } from "../story2d/SetsRoom";
import { useBanglaFont } from "../mayer-bank/Story";

/** YouTube thumbnail: crying grandfather with the tin plate, innocent grandson, big title. */
export const DadaThumb: React.FC = () => {
  useBanglaFont();
  const t = 1.3;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <PatternDefs />
        <defs>
          <radialGradient id="tbg" cx="0.5" cy="0.6" r="0.75">
            <stop offset="0" stopColor="#f3c98a" />
            <stop offset="1" stopColor="#6b4226" />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#tbg)" />
        <g transform="translate(560,1560) scale(2.5)">
          <Person2 kind="father" x={0} y={0} t={t} expr="cry" seed={1} tears arm="hold" armL="hold" headTilt={6} />
        </g>
        <TinPlate x={600} y={930} s={2.3} food />
        <g transform="translate(1420,1650) scale(2.9)">
          <Person2 kind="boy" x={0} y={0} t={t} expr="smile" seed={7} facing={-1} headTilt={-6} />
        </g>
        <foreignObject x={40} y={10} width={1840} height={300}>
          <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, fontSize: 168, lineHeight: 1.25, color: "#ffd23a", textAlign: "center", WebkitTextStroke: "14px #1a0f08", paintOrder: "stroke" }}>
            দাদার টিনের থালা
          </div>
        </foreignObject>
        <g transform="translate(60,930)">
          <rect x={0} y={0} width={470} height={100} rx={22} fill="#c0392b" stroke="#fff" strokeWidth={6} />
          <foreignObject x={0} y={0} width={470} height={100}>
            <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, fontSize: 62, color: "#fff", textAlign: "center", lineHeight: "100px" }}>বাংলা ক্লিপস</div>
          </foreignObject>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
