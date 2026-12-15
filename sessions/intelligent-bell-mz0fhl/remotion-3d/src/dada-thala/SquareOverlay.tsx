import React from "react";
import { AbsoluteFill } from "remotion";
import { useBanglaFont } from "../mayer-bank/Story";

const F = "'Hind Siliguri', sans-serif";

/** Transparent 1080x1080 overlay: title + hook above the 16:9 picture, channel tag below. */
export const SquareOverlay: React.FC = () => {
  useBanglaFont();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 236, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F, fontWeight: 700 }}>
        <div style={{ fontSize: 96, lineHeight: 1.15, color: "#ffd23a", WebkitTextStroke: "7px #140a04", paintOrder: "stroke", textShadow: "0 5px 16px rgba(0,0,0,0.7)" }}>দাদার টিনের থালা</div>
        <div style={{ fontSize: 46, lineHeight: 1.2, color: "#fff", marginTop: 6, WebkitTextStroke: "5px #140a04", paintOrder: "stroke" }}>বুড়া হইলে তোমারেও এই থালায় খাইতে দিমু!</div>
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 236, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, fontFamily: F, fontWeight: 700 }}>
        <div style={{ fontSize: 52, color: "#fff", background: "#c0392b", border: "4px solid #fff", borderRadius: 16, padding: "0 28px", lineHeight: "80px" }}>বাংলা ক্লিপস</div>
        <div style={{ fontSize: 44, color: "#fff", background: "#d62828", borderRadius: 10, padding: "0 20px", lineHeight: "66px" }}>পুরা গল্প</div>
      </div>
    </AbsoluteFill>
  );
};
