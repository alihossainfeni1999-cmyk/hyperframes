import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useBanglaFont } from "../mayer-bank/Story";

/** Thumbnail: AI-painted background + crisp Bangla title and channel badge drawn on top. */
export const DadaThumbAI: React.FC<{ src: string }> = ({ src }) => {
  useBanglaFont();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,6,3,0.72) 0%, rgba(10,6,3,0.25) 30%, rgba(0,0,0,0) 45%, rgba(0,0,0,0) 80%, rgba(10,6,3,0.45) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 0 }}>
        <div
          style={{
            fontFamily: "'Hind Siliguri', sans-serif",
            fontWeight: 700,
            fontSize: 116,
            lineHeight: 1.25,
            color: "#ffd23a",
            WebkitTextStroke: "12px #140a04",
            paintOrder: "stroke",
            textShadow: "0 8px 24px rgba(0,0,0,0.7)",
          }}
        >
          দাদার টিনের থালা
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 34,
          bottom: 30,
          fontFamily: "'Hind Siliguri', sans-serif",
          fontWeight: 700,
          fontSize: 46,
          color: "#fff",
          background: "#c0392b",
          border: "5px solid #fff",
          borderRadius: 18,
          padding: "0 26px",
          lineHeight: "74px",
          boxShadow: "0 6px 18px rgba(0,0,0,0.5)",
        }}
      >
        বাংলা ক্লিপস
      </div>
    </AbsoluteFill>
  );
};
