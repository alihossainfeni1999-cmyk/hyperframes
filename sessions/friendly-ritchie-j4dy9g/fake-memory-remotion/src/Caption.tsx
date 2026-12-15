import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  Easing,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

export const CAPTION_FONT = "InterDisplayBlackItalic";

loadFont({
  family: CAPTION_FONT,
  url: staticFile("fonts/InterDisplay-BlackItalic.otf"),
  weight: "900",
  style: "italic",
});

export const WHITE = "#FFFFFF";
export const YELLOW = "#FFD640";
export const RED = "#FF3B3B";
export const BLUE = "#3BA3FF";
export const GOLD = "#FFC83C";

/** Bottom-third caption row. Fades out just before the scene cut. */
export const CaptionRow: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Caption"
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1330,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 22,
        opacity: interpolate(frame, [142, 148], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        ...style,
      }}
    >
      {children}
    </Interactive.Div>
  );
};

/** One caption word that pops in at `delay` frames: 40% -> 118% -> 100%. */
export const Word: React.FC<{
  children: string;
  delay: number;
  color?: string;
  strokeColor?: string;
  style?: React.CSSProperties;
}> = ({ children, delay, color = WHITE, strokeColor = "#000000", style }) => {
  const frame = useCurrentFrame();
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: CAPTION_FONT,
        fontStyle: "italic",
        fontWeight: 900,
        fontSize: 118,
        lineHeight: 1.05,
        letterSpacing: 2,
        color,
        WebkitTextStroke: `18px ${strokeColor}`,
        paintOrder: "stroke fill",
        textShadow: "0 8px 0 rgba(0,0,0,0.55), 0 0 28px rgba(0,0,0,0.55)",
        opacity: frame >= delay ? 1 : 0,
        scale: interpolate(frame, [delay, delay + 5, delay + 8], [0.4, 1.18, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
        ...style,
      }}
    >
      {children}
    </span>
  );
};
