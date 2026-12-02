import { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Caption } from "@remotion/captions";

const KEY = new Set([
  "cold", "heart", "slows", "nerves", "brainstem", "vagus", "10", "25", "percent", "squeeze", "oxygen-rich",
  "spleen", "red", "cells", "burning", "oxygen", "carbon", "dioxide", "diaphragm", "spasm", "mammalian", "dive",
  "reflex", "seals", "whales", "wired",
]);
const DISPLAY: Record<string, string> = { ten: "10", "twenty-five": "25" };

type Word = { text: string; key: boolean; start: number; end: number };
type Page = { words: Word[]; start: number; end: number };

const clean = (s: string) => s.trim().toLowerCase().replace(/[.,?!]+$/, "");

const paginate = (caps: Caption[]): Page[] => {
  const pages: Page[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) pages.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  caps.forEach((c, i) => {
    const raw = c.text.trim();
    const base = clean(raw);
    const shown = (DISPLAY[base] ?? raw.replace(/\.\.\.$/, "")).replace(/[.]$/, "");
    if (cur.length && c.startMs - caps[i - 1].endMs > 380) flush();
    cur.push({ text: shown, key: KEY.has(clean(shown)), start: c.startMs / 1000, end: c.endMs / 1000 });
    if (cur.length >= 3 || /[.?!]$/.test(raw) || (/,$/.test(raw) && cur.length >= 2)) flush();
  });
  flush();
  return pages;
};

export const DiveCaptions: React.FC<{ src: string }> = ({ src }) => {
  const [caps, setCaps] = useState<Caption[] | null>(null);
  const [handle] = useState(() => delayRender("Loading captions"));
  useEffect(() => {
    fetch(src)
      .then((r) => r.json())
      .then((j) => setCaps(j as Caption[]))
      .catch(() => setCaps([]))
      .finally(() => continueRender(handle));
  }, [src, handle]);
  const pages = useMemo(() => (caps ? paginate(caps) : []), [caps]);
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const idx = pages.findIndex((p, i) => t >= p.start - 0.05 && t < (pages[i + 1]?.start ?? p.end + 0.6) - 0.05);
  if (idx < 0) return null;
  const page = pages[idx];
  const local = Math.max(0, Math.round((t - page.start + 0.05) * fps));
  const enter = spring({ frame: local, fps, config: { damping: 200 }, durationInFrames: 5 });
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 1180,
          width: width - 200,
          left: 100,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 30,
          fontFamily: "Inter, Helvetica, Arial, sans-serif",
          fontWeight: 900,
          fontSize: 86,
          lineHeight: 1.08,
          textTransform: "uppercase",
          transform: `scale(${interpolate(enter, [0, 1], [0.86, 1])}) translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
        }}
      >
        {page.words.map((w, i) => {
          const active = t >= w.start - 0.04 && t < (page.words[i + 1]?.start ?? page.end + 0.4);
          const s = active ? 1.07 : 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: w.key ? "#ffd23f" : "white",
                WebkitTextStroke: "12px #000",
                paintOrder: "stroke",
                textShadow: active ? "0 0 26px rgba(255,210,63,0.55), 0 8px 18px rgba(0,0,0,0.85)" : "0 8px 18px rgba(0,0,0,0.85)",
                transform: `scale(${s})`,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
