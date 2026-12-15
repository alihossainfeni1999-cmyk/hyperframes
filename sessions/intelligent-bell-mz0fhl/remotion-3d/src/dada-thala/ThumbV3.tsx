import React from "react";
import { AbsoluteFill } from "remotion";
import { Person2, PatternDefs } from "../story2d/CharacterV2";
import { Room, TinPlate } from "../story2d/SetsRoom";
import { useBanglaFont } from "../mayer-bank/Story";

const F = "'Hind Siliguri', sans-serif";

/**
 * Story-channel style thumbnail: dark left panel with a short yellow title, a two-line white hook
 * and a red "পুরা গল্প" tag; big close-up of the characters on the right (same art as the video).
 */
export const DadaThumbV3: React.FC<{ hook1: string; hook2: string }> = ({ hook1, hook2 }) => {
  useBanglaFont();
  const t = 1.25;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <PatternDefs />
        {/* background: the night room from the video, pushed in */}
        <g transform="translate(-380,-260) scale(1.45)">
          <Room t={t} light="night" />
        </g>
        <rect width={1920} height={1080} fill="#1b0f08" opacity={0.25} />
        {/* characters, big on the right */}
        <g transform="translate(1260,1110) scale(1.95)">
          <Person2 kind="father" x={0} y={0} t={t} sit expr="cry" seed={1} tears tremble arm="hold" armL="hold" headTilt={5} />
        </g>
        <TinPlate x={1290} y={1000} s={2.2} food />
        <g transform="translate(1730,1150) scale(2.1)">
          <Person2 kind="boy" x={0} y={0} t={t} expr="worried" seed={7} facing={-1} headTilt={-7} />
        </g>
        {/* dark gradient panel on the left for the text */}
        <defs>
          <linearGradient id="leftPanel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0d0704" stopOpacity={0.95} />
            <stop offset="0.42" stopColor="#0d0704" stopOpacity={0.85} />
            <stop offset="0.62" stopColor="#0d0704" stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#leftPanel)" />
        <foreignObject x={70} y={0} width={1100} height={1080}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: 1080 }}>
          <div style={{ fontFamily: F, fontWeight: 700 }}>
            <div style={{ fontSize: 150, lineHeight: 1.2, color: "#ffd23a", WebkitTextStroke: "8px #140a04", paintOrder: "stroke", textShadow: "0 6px 18px rgba(0,0,0,0.6)" }}>দাদার টিনের থালা</div>
            <div style={{ fontSize: 96, lineHeight: 1.25, color: "#ffffff", marginTop: 26, WebkitTextStroke: "6px #140a04", paintOrder: "stroke" }}>
              {hook1}
              <br />
              {hook2}
            </div>
            <div style={{ display: "inline-block", marginTop: 34, fontSize: 52, color: "#fff", background: "#d62828", borderRadius: 10, padding: "0 24px", lineHeight: "78px" }}>পুরা গল্প</div>
          </div>
          </div>
        </foreignObject>
        <g transform="translate(1530,995)">
          <rect x={0} y={0} width={360} height={66} rx={14} fill="rgba(0,0,0,0.55)" />
          <foreignObject x={0} y={0} width={360} height={66}>
            <div style={{ fontFamily: F, fontWeight: 700, fontSize: 40, color: "#fff", textAlign: "center", lineHeight: "66px" }}>▶ বাংলা ক্লিপস</div>
          </foreignObject>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
