import React from "react";
import { AbsoluteFill } from "remotion";
import { Person2, PatternDefs } from "../story2d/CharacterV2";
import { Room, TinPlate } from "../story2d/SetsRoom";
import { useBanglaFont } from "../mayer-bank/Story";

const F = "'Hind Siliguri', sans-serif";

/** 1:1 Facebook thumbnail in the story-channel style. */
export const DadaThumbSquare: React.FC = () => {
  useBanglaFont();
  const t = 1.25;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg viewBox="0 0 1080 1080" width="100%" height="100%">
        <PatternDefs />
        <g transform="translate(-700,-120) scale(1.25)">
          <Room t={t} light="night" />
        </g>
        <rect width={1080} height={1080} fill="#1b0f08" opacity={0.2} />
        <g transform="translate(420,1150) scale(2.05)">
          <Person2 kind="father" x={0} y={0} t={t} sit expr="cry" seed={1} tears tremble arm="hold" armL="hold" headTilt={5} />
        </g>
        <TinPlate x={452} y={1030} s={2.4} food />
        <g transform="translate(880,1215) scale(2.2)">
          <Person2 kind="boy" x={0} y={0} t={t} expr="worried" seed={7} facing={-1} headTilt={-7} />
        </g>
        <defs>
          <linearGradient id="topPanel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d0704" stopOpacity={0.96} />
            <stop offset="0.3" stopColor="#0d0704" stopOpacity={0.82} />
            <stop offset="0.46" stopColor="#0d0704" stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect width={1080} height={1080} fill="url(#topPanel)" />
        <foreignObject x={30} y={26} width={1020} height={420}>
          <div style={{ fontFamily: F, fontWeight: 700, textAlign: "center" }}>
            <div style={{ fontSize: 120, lineHeight: 1.2, color: "#ffd23a", WebkitTextStroke: "8px #140a04", paintOrder: "stroke", textShadow: "0 6px 18px rgba(0,0,0,0.6)" }}>দাদার টিনের থালা</div>
            <div style={{ fontSize: 62, lineHeight: 1.25, color: "#fff", marginTop: 8, WebkitTextStroke: "5px #140a04", paintOrder: "stroke" }}>
              বুড়া হইলে তোমারেও
              <br />
              এই থালায় খাইতে দিমু!
            </div>
          </div>
        </foreignObject>
        <foreignObject x={0} y={960} width={1080} height={100}>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "0 30px", fontFamily: F, fontWeight: 700 }}>
            <div style={{ fontSize: 44, color: "#fff", background: "#d62828", borderRadius: 10, padding: "0 22px", lineHeight: "70px" }}>পুরা গল্প</div>
            <div style={{ fontSize: 44, color: "#fff", background: "#c0392b", border: "4px solid #fff", borderRadius: 14, padding: "0 22px", lineHeight: "66px" }}>বাংলা ক্লিপস</div>
          </div>
        </foreignObject>
      </svg>
    </AbsoluteFill>
  );
};
