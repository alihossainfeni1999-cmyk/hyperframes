import React from "react";
import { AbsoluteFill } from "remotion";
import { Person } from "./Character";
import { ClayBank, Defs } from "./Sets";
import { useBanglaFont } from "./Story";

/** YouTube thumbnail for "মায়ের মাটির ব্যাংক" (render as a still). */
export const MayerBankThumb: React.FC = () => {
  useBanglaFont();
  const t = 1.6; // a frame where both are mid-expression
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <Defs />
        <rect width={1920} height={1080} fill="#c9b18e" />
        <circle cx={960} cy={700} r={620} fill="#f3d7a0" opacity={0.55} />
        <g transform="translate(960,1640) scale(2.6)">
          <Person kind="mother" x={-150} y={0} t={t} expr="cry" seed={1} hideLegs headTilt={8} />
          <Person kind="rafiq" x={150} y={0} t={t} expr="cry" seed={6} hideLegs facing={-1} headTilt={-8} />
        </g>
        <ClayBank x={960} y={1060} s={1.5} />
        <rect width={1920} height={1080} fill="url(#vig)" />
        <foreignObject x={40} y={10} width={1840} height={300}>
          <div
            style={{
              fontFamily: "'Hind Siliguri', sans-serif",
              fontWeight: 700,
              fontSize: 175,
              lineHeight: 1.25,
              color: "#ffd23a",
              textAlign: "center",
              WebkitTextStroke: "14px #1a0f08",
              paintOrder: "stroke",
            }}
          >
            মায়ের জমানো টাকা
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
