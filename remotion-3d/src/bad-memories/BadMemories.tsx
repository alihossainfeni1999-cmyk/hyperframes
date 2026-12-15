import { useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { SCENES } from "./Scenes";

export const SCENE_FRAMES = 150; // 5 s at 30 fps
export const TOTAL_FRAMES = SCENE_FRAMES * 7;

const FONT = "Inter, 'Inter Display', Helvetica, Arial, sans-serif";

const SCENE_META: { title: string; accent: string; note?: string }[] = [
  { title: "THAT MEMORY AGAIN?", accent: "#ff4d63" },
  { title: "NEGATIVITY BIAS", accent: "#ff4d63", note: "Symbolic visualization" },
  { title: "DANGER = SURVIVAL?", accent: "#ffd23a", note: "A likely evolutionary explanation" },
  { title: "EMOTION BOOSTS MEMORY", accent: "#ff9a4d", note: "Conceptual illustration, not real brain activity" },
  { title: "VIVID ≠ ACCURATE", accent: "#c79bff" },
  { title: "GOOD MEMORIES LAST TOO", accent: "#ffc44d" },
  { title: "IT'S TRYING TO PROTECT YOU", accent: "#b9a8ff" },
];

type Word = { text: string; startMs: number; endMs: number };

export const BadMemories: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#05050a" }}>
      {SCENES.map((S, i) => (
        <Sequence key={i} from={i * SCENE_FRAMES} durationInFrames={SCENE_FRAMES} name={`Scene ${i + 1}`}>
          <S />
          <Vignette />
          <SceneTitle index={i} />
          {i === 3 ? <Legend /> : null}
        </Sequence>
      ))}
      <Subtitles />
      <Flashes />
      <Sequence from={TOTAL_FRAMES - 50}>
        <EndCard />
      </Sequence>
      <Audio src={staticFile("bad-memories/mix.wav")} />
    </AbsoluteFill>
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)",
      pointerEvents: "none",
    }}
  />
);

const SceneTitle: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const meta = SCENE_META[index];
  const s = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 160 } });
  const out = interpolate(frame, [SCENE_FRAMES - 8, SCENE_FRAMES], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 78,
          letterSpacing: -1,
          color: "white",
          textAlign: "center",
          maxWidth: 940,
          lineHeight: 1.05,
          opacity: out,
          transform: `scale(${interpolate(s, [0, 1], [0.7, 1])}) translateY(${interpolate(s, [0, 1], [-40, 0])}px)`,
          textShadow: `0 0 40px ${meta.accent}aa, 0 6px 18px rgba(0,0,0,0.8)`,
        }}
      >
        {meta.title}
      </div>
      <div style={{ width: interpolate(s, [0, 1], [0, 260]), height: 8, borderRadius: 4, marginTop: 22, background: meta.accent, opacity: out, boxShadow: `0 0 24px ${meta.accent}` }} />
      {meta.note ? (
        <div
          style={{
            position: "absolute",
            bottom: 150,
            fontFamily: FONT,
            fontWeight: 500,
            fontSize: 30,
            color: "rgba(255,255,255,0.6)",
            letterSpacing: 1,
            opacity: out * interpolate(frame, [10, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {meta.note}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Legend: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [25, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const item = (c: string, label: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 28, height: 28, borderRadius: 14, background: c, boxShadow: `0 0 20px ${c}` }} />
      <span>{label}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 220, opacity: o }}>
      <div style={{ display: "flex", gap: 60, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "white" }}>
        {item("#ff8a3d", "AMYGDALA")}
        {item("#4fc3ff", "HIPPOCAMPUS")}
      </div>
    </AbsoluteFill>
  );
};

/** Word-by-word subtitles from Whisper timings, max 3 words per page. */
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [words, setWords] = useState<Word[] | null>(null);
  const [handle] = useState(() => delayRender("captions"));
  useEffect(() => {
    fetch(staticFile("bad-memories/captions.json"))
      .then((r) => r.json())
      .then((w: Word[]) => {
        setWords(w);
        continueRender(handle);
      });
  }, [handle]);
  const pages = useMemo(() => {
    if (!words) return [];
    const out: Word[][] = [];
    let cur: Word[] = [];
    words.forEach((w, i) => {
      const prev = words[i - 1];
      const sceneBreak = prev && Math.floor(prev.startMs / 5000) !== Math.floor(w.startMs / 5000);
      const sentenceBreak = prev && /[.?!,:]$/.test(prev.text.trim());
      if (cur.length && (cur.length >= 3 || sceneBreak || sentenceBreak)) {
        out.push(cur);
        cur = [];
      }
      cur.push(w);
    });
    if (cur.length) out.push(cur);
    return out;
  }, [words]);
  const ms = (frame / fps) * 1000;
  const page = pages.find((p, i) => {
    const end = Math.min(pages[i + 1]?.[0].startMs ?? Infinity, p[p.length - 1].endMs + 500);
    return ms >= p[0].startMs - 60 && ms < end;
  });
  if (!page) return null;
  const local = ms - page[0].startMs;
  const pop = interpolate(local, [-60, 90], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingTop: 900 }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 22px",
          maxWidth: 940,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 86,
          lineHeight: 1.1,
          textTransform: "uppercase",
          transform: `scale(${pop})`,
        }}
      >
        {page.map((w) => {
          const active = ms >= w.startMs && ms < w.endMs + 80;
          return (
            <span
              key={w.startMs}
              style={{
                color: active ? "#ffd84d" : "white",
                WebkitTextStroke: "12px black",
                paintOrder: "stroke",
                textShadow: "0 8px 20px rgba(0,0,0,0.6)",
              }}
            >
              {w.text.trim().replace(/[,.]$/, "")}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Quick white flash on every scene cut. */
const Flashes: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = Math.round(frame / SCENE_FRAMES) * SCENE_FRAMES;
  if (cut === 0 || cut >= TOTAL_FRAMES) return null;
  const d = frame - cut;
  const o = interpolate(d, [-4, 0, 7], [0, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "white", opacity: o, pointerEvents: "none" }} />;
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 15 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 380 }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 64,
          letterSpacing: 6,
          color: "white",
          opacity: s,
          transform: `translateY(${(1 - s) * 40}px)`,
          textShadow: "0 0 30px #8f7bff",
        }}
      >
        FACTOMIND 3D
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 34, color: "rgba(255,255,255,0.75)", marginTop: 12, opacity: s }}>
        Follow for more brain science
      </div>
    </AbsoluteFill>
  );
};
