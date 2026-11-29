import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BedCloseShot, BedroomShot, MuscleShot, NervesShot, StairsShot, TableShot, XrayShot } from "./Shots";
import { DURATION_S, FPS, SHOTS, WORDS, wordTime } from "./timing";

const f = (s: number) => Math.round(s * FPS);

const SHOT_LIST: [keyof typeof SHOTS, React.FC][] = [
  ["stairs", StairsShot],
  ["bedClose", BedCloseShot],
  ["bedroom", BedroomShot],
  ["xray", XrayShot],
  ["nerves", NervesShot],
  ["muscle", MuscleShot],
  ["table", TableShot],
];

type Cap = { from: number; to: number; text: string; accent?: string; sub?: string };
const CAPTIONS: Cap[] = [
  { from: 0, to: 4.0, text: "FALLING", accent: "BEFORE SLEEP?" },
  { from: 4.0, to: 8.6, text: "SUDDEN", accent: "LEG KICK" },
  { from: wordTime("hypnic", 8) - 0.1, to: 14.15, text: "HYPNIC JERK", sub: "≈70% OF ADULTS" },
  { from: 14.15, to: 21.83, text: "POSSIBLE", accent: "NERVE MISFIRE" },
  { from: 21.83, to: 25.45, text: "RELAXING…", accent: "OR FALLING?" },
  { from: 25.45, to: 27.74, text: "A HARMLESS", accent: "REFLEX" },
];

const FONT = "Inter, 'Inter Display', Arial, sans-serif";

const KeyCaption: React.FC<{ cap: Cap }> = ({ cap }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const dur = f(cap.to - cap.from);
  const out = interpolate(frame, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 430 }}>
      <div
        style={{
          opacity: out,
          transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          lineHeight: 1.02,
          letterSpacing: -1,
          textShadow: "0 6px 24px rgba(0,0,0,0.75)",
        }}
      >
        <div style={{ fontSize: 104, color: "white", WebkitTextStroke: "3px rgba(0,0,0,0.6)" }}>{cap.text}</div>
        {cap.accent ? <div style={{ fontSize: 104, color: "#ffc857", WebkitTextStroke: "3px rgba(0,0,0,0.6)" }}>{cap.accent}</div> : null}
        {cap.sub ? <Counter /> : null}
      </div>
    </AbsoluteFill>
  );
};

// "≈70% OF ADULTS" with a count-up and 10 figures, 7 lit
const Counter: React.FC = () => {
  const frame = useCurrentFrame();
  const startF = f(wordTime("seventy", 10) - wordTime("hypnic", 8) + 0.1);
  const k = interpolate(frame, [startF, startF + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ marginTop: 26, opacity: k > 0 ? 1 : 0 }}>
      <div style={{ fontSize: 76, color: "#7fe0ff" }}>≈{Math.round(70 * k)}% OF ADULTS</div>
      <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 18 }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const on = i < 7 && frame > startF + 6 + i * 3;
          return (
            <svg key={i} width={46} height={80} viewBox="0 0 46 80">
              <circle cx={23} cy={13} r={11} fill={on ? "#ffc857" : "rgba(255,255,255,0.22)"} />
              <rect x={9} y={28} width={28} height={50} rx={12} fill={on ? "#ffc857" : "rgba(255,255,255,0.22)"} />
            </svg>
          );
        })}
      </div>
    </div>
  );
};

// Last shot: CAFFEINE • STRESS • FATIGUE pops in word by word
const TriggerList: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const base = SHOTS.table[0];
  const items: [string, number][] = [
    ["CAFFEINE", wordTime("caffeine", 27)],
    ["STRESS", wordTime("stress", 27)],
    ["FATIGUE", wordTime("poor", 27)],
  ];
  const fade = interpolate(frame, [f(33.0 - base), f(33.8 - base)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 450, opacity: fade }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, fontFamily: FONT, fontWeight: 900 }}>
        {items.map(([w, at], i) => {
          const s = spring({ frame: frame - f(at - base), fps, config: { damping: 13, stiffness: 170 } });
          return (
            <div
              key={w}
              style={{
                fontSize: 96,
                color: i === 0 ? "#ffc857" : "white",
                opacity: s,
                transform: `translateY(${(1 - s) * 40}px) scale(${0.8 + 0.2 * s})`,
                textShadow: "0 6px 24px rgba(0,0,0,0.75)",
                WebkitTextStroke: "3px rgba(0,0,0,0.6)",
              }}
            >
              {w}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Small word-by-word subtitle line under the key caption (safe zone, away from feet + Shorts UI)
const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  // group words into chunks of ~3 words
  const chunks: (typeof WORDS)[] = [];
  WORDS.forEach((w, i) => {
    const last = chunks[chunks.length - 1];
    if (!last || last.length >= 3 || w.start - last[last.length - 1].end > 0.25 || /[,.?]$/.test(WORDS[i - 1]?.text ?? "")) chunks.push([w]);
    else last.push(w);
  });
  const chunk = chunks.find((c, i) => t >= c[0].start && t < (chunks[i + 1]?.[0].start ?? c[c.length - 1].end + 0.4));
  if (!chunk || t > chunk[chunk.length - 1].end + 0.4) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1060 }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 54,
          color: "white",
          background: "rgba(5,8,18,0.55)",
          padding: "10px 26px",
          borderRadius: 18,
          maxWidth: 900,
          textAlign: "center",
        }}
      >
        {chunk.map((w) => (
          <span key={w.start} style={{ color: t >= w.start && t < w.end + 0.05 ? "#ffc857" : "white" }}>
            {w.text}{" "}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// White flash on the match cut, soft dips between scenes, vignette
const Fx: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cut = Math.max(0, 1 - Math.abs(t - SHOTS.bedClose[0]) / 0.12) * 0.55;
  const dips = [SHOTS.xray[0], SHOTS.nerves[0], SHOTS.muscle[0], SHOTS.table[0]]
    .map((c) => Math.max(0, 1 - Math.abs(t - c) / 0.18))
    .reduce((a, b) => Math.max(a, b), 0);
  const end = interpolate(t, [33.2, DURATION_S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spark = Math.max(0, 1 - Math.abs(t - wordTime("sparking", 25) - 0.05) / 0.12) * 0.35;
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: "#e8f2ff", opacity: cut }} />
      <AbsoluteFill style={{ backgroundColor: "#ffd27a", opacity: spark }} />
      <AbsoluteFill style={{ backgroundColor: "black", opacity: Math.max(dips * 0.85, end) }} />
    </>
  );
};

export const HypnicJerk: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070e" }}>
      {SHOT_LIST.map(([key, Shot]) => {
        const [a, b] = SHOTS[key];
        return (
          <Sequence key={key} from={f(a)} durationInFrames={f(b) - f(a)} name={key}>
            <Shot />
          </Sequence>
        );
      })}
      {CAPTIONS.map((c) => (
        <Sequence key={c.from} from={f(c.from)} durationInFrames={f(c.to) - f(c.from)} layout="none">
          <KeyCaption cap={c} />
        </Sequence>
      ))}
      <Sequence from={f(SHOTS.table[0])} durationInFrames={f(DURATION_S - SHOTS.table[0])} layout="none">
        <TriggerList />
      </Sequence>
      <Subtitles />
      <Fx />
    </AbsoluteFill>
  );
};

export const HYPNIC_FRAMES = f(DURATION_S);
