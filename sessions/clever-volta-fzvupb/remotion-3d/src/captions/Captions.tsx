import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { createTikTokStyleCaptions, type Caption, type TikTokPage } from "@remotion/captions";

// How often captions switch pages. Higher = more words on screen at once.
const SWITCH_CAPTIONS_EVERY_MS = 1200;

export const Captions: React.FC<{ src: string }> = ({ src }) => {
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const [handle] = useState(() => delayRender("Loading captions"));
  const { fps } = useVideoConfig();

  const load = useCallback(async () => {
    try {
      const res = await fetch(src);
      setCaptions((await res.json()) as Caption[]);
    } catch (e) {
      console.warn("Could not load captions", e);
      setCaptions([]);
    }
    continueRender(handle);
  }, [src, handle]);

  useEffect(() => {
    load();
  }, [load]);

  const pages = useMemo(() => {
    if (!captions) return [];
    return createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: SWITCH_CAPTIONS_EVERY_MS,
    }).pages;
  }, [captions]);

  return (
    <AbsoluteFill>
      {pages.map((page, i) => {
        const next = pages[i + 1] ?? null;
        const from = Math.round((page.startMs / 1000) * fps);
        const endMs = next ? next.startMs : page.startMs + page.durationMs;
        const duration = Math.max(1, Math.round((endMs / 1000) * fps) - from);
        return (
          <Sequence key={i} from={from} durationInFrames={duration} layout="none">
            <CaptionPage page={page} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const HIGHLIGHT = "#ffd84d";

const CaptionPage: React.FC<{ page: TikTokPage }> = ({ page }) => {
  const frame = useCurrentFrame(); // relative to the Sequence start
  const { fps, width, height } = useVideoConfig();
  const vertical = height > width;
  const timeMs = (frame / fps) * 1000 + page.startMs; // absolute time

  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 6 });

  return (
    <AbsoluteFill
      style={{
        justifyContent: vertical ? "center" : "flex-end",
        alignItems: "center",
        paddingBottom: vertical ? 0 : 110,
        paddingTop: vertical ? height * 0.35 : 0,
      }}
    >
      <div
        style={{
          fontFamily: "Inter, Helvetica, Arial, sans-serif",
          fontWeight: 900,
          fontSize: vertical ? 92 : 72,
          textAlign: "center",
          lineHeight: 1.1,
          maxWidth: width * 0.86,
          color: "white",
          textTransform: "uppercase",
          WebkitTextStroke: "10px black",
          paintOrder: "stroke",
          transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])}) translateY(${interpolate(enter, [0, 1], [30, 0])}px)`,
        }}
      >
        {page.tokens.map((token) => {
          const active = token.fromMs <= timeMs && token.toMs > timeMs;
          return (
            <span key={token.fromMs} style={{ color: active ? HIGHLIGHT : "white", whiteSpace: "pre" }}>
              {token.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
