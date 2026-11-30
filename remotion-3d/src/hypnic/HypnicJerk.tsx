import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BedCloseShot, BedroomShot, MuscleShot, NervesShot, StairsShot, TableShot, XrayShot } from "./Shots";
import "@fontsource/noto-sans-bengali/800.css";
import "@fontsource/noto-sans-bengali/900.css";
import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { CTA_START, CUES, DURATION_S, FPS, LANG, SHOTS, WORDS } from "./timing";

const BN = LANG === "bn";
const bnDigits = (s: string) => (BN ? s.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]) : s);
const TXT = BN
  ? {
      adults: "প্রাপ্তবয়স্কের",
      triggers: ["ক্যাফেইন", "মানসিক চাপ", "ঘুমের ঘাটতি"],
      q1: "আপনারও কি",
      q2: "এমন হয়েছে?",
      tagline: "বিজ্ঞান ও মজার তথ্য",
      like: "লাইক",
      comment: "কমেন্ট",
      sub: "ফলো করুন",
      subbed: "ফলো করছেন",
    }
  : {
      adults: "OF ADULTS",
      triggers: ["CAFFEINE", "STRESS", "FATIGUE"],
      q1: "HAS THIS",
      q2: "HAPPENED TO YOU?",
      tagline: "Science & Facts",
      like: "LIKE",
      comment: "COMMENT",
      sub: "SUBSCRIBE",
      subbed: "SUBSCRIBED",
    };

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
const CAPTIONS: Cap[] = BN
  ? [
      { from: 0, to: SHOTS.bedroom[0], text: "ঘুমের আগে", accent: "পড়ে যাচ্ছেন?" },
      { from: SHOTS.bedroom[0], to: SHOTS.xray[0], text: "হঠাৎ", accent: "পায়ের ঝাঁকুনি" },
      { from: CUES.hypnic - 0.1, to: SHOTS.nerves[0], text: "হিপনিক জার্ক", sub: "yes" },
      { from: SHOTS.nerves[0], to: SHOTS.muscle[0], text: "সম্ভাব্য", accent: "স্নায়ুর ভুল সংকেত" },
      { from: SHOTS.muscle[0], to: CUES.spark - 0.1, text: "শিথিলতা…", accent: "নাকি পড়ে যাওয়া?" },
      { from: CUES.spark - 0.1, to: SHOTS.table[0], text: "একটি নিরীহ", accent: "রিফ্লেক্স" },
    ]
  : [
      { from: 0, to: SHOTS.bedroom[0], text: "FALLING", accent: "BEFORE SLEEP?" },
      { from: SHOTS.bedroom[0], to: SHOTS.xray[0], text: "SUDDEN", accent: "LEG KICK" },
      { from: CUES.hypnic - 0.1, to: SHOTS.nerves[0], text: "HYPNIC JERK", sub: "yes" },
      { from: SHOTS.nerves[0], to: SHOTS.muscle[0], text: "POSSIBLE", accent: "NERVE MISFIRE" },
      { from: SHOTS.muscle[0], to: 25.45, text: "RELAXING…", accent: "OR FALLING?" },
      { from: 25.45, to: SHOTS.table[0], text: "A HARMLESS", accent: "REFLEX" },
    ];

const FONT = "Inter, 'Inter Display', 'Noto Sans Bengali', Arial, sans-serif";

/** Hold the render until the Bengali webfont is ready (it ships via @fontsource). */
const useBengaliFont = () => {
  const [handle] = useState(() => (BN ? delayRender("Loading Noto Sans Bengali") : null));
  useEffect(() => {
    if (handle === null) return;
    Promise.all([document.fonts.load('800 60px "Noto Sans Bengali"'), document.fonts.load('900 60px "Noto Sans Bengali"')])
      .catch(() => undefined)
      .then(() => continueRender(handle));
  }, [handle]);
};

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
  const startF = f(CUES.seventy - CUES.hypnic + 0.1);
  const k = interpolate(frame, [startF, startF + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ marginTop: 26, opacity: k > 0 ? 1 : 0 }}>
      <div style={{ fontSize: 76, color: "#7fe0ff" }}>≈{bnDigits(String(Math.round(70 * k)))}% {TXT.adults}</div>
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
    [TXT.triggers[0], CUES.caffeine],
    [TXT.triggers[1], CUES.stress],
    [TXT.triggers[2], CUES.poor],
  ];
  const fade = interpolate(frame, [f(SHOTS.table[1] - 0.6 - base), f(SHOTS.table[1] - base)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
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
    if (!last || last.length >= 3 || w.start - last[last.length - 1].end > 0.25 || /[,.?।]$/.test(WORDS[i - 1]?.text ?? "")) chunks.push([w]);
    else last.push(w);
  });
  const chunk = chunks.find((c, i) => t >= c[0].start && t < (chunks[i + 1]?.[0].start ?? c[c.length - 1].end + 0.4));
  if (!chunk || t > chunk[chunk.length - 1].end + 0.4 || t >= SHOTS.endCard[0]) return null;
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
  const dips = [SHOTS.xray[0], SHOTS.nerves[0], SHOTS.muscle[0], SHOTS.table[0], SHOTS.endCard[0]]
    .map((c) => Math.max(0, 1 - Math.abs(t - c) / 0.18))
    .reduce((a, b) => Math.max(a, b), 0);
  const end = interpolate(t, [DURATION_S - 0.7, DURATION_S], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spark = Math.max(0, 1 - Math.abs(t - CUES.spark - 0.05) / 0.12) * 0.35;
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: "#e8f2ff", opacity: cut }} />
      <AbsoluteFill style={{ backgroundColor: "#ffd27a", opacity: spark }} />
      <AbsoluteFill style={{ backgroundColor: "black", opacity: Math.max(dips * 0.85, end) }} />
    </>
  );
};

// ---------------------------------------------------------------- Outro: comment / like / subscribe
const T_COMMENT = CUES.comment;
const T_LIKE = CUES.like;
const T_SUB = CUES.sub;
const T_CLICK = T_SUB + 0.75;

const ThumbIcon: React.FC<{ fill: string }> = ({ fill }) => (
  <svg width={64} height={64} viewBox="0 0 24 24">
    <path fill={fill} d="M2 21h4V9H2v12zm20-11c0-1.1-.9-2-2-2h-6.3l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L13.17 1 6.59 7.59C6.22 7.95 6 8.45 6 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
  </svg>
);
const CommentIcon: React.FC<{ fill: string }> = ({ fill }) => (
  <svg width={64} height={64} viewBox="0 0 24 24">
    <path fill={fill} d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18zM18 14H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
  </svg>
);
const BellIcon: React.FC<{ fill: string }> = ({ fill }) => (
  <svg width={56} height={56} viewBox="0 0 24 24">
    <path fill={fill} d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
  </svg>
);

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = SHOTS.endCard[0] + frame / fps;
  const at = (s: number) => frame - f(s - SHOTS.endCard[0]);
  const sp = (s: number, cfg = { damping: 12, stiffness: 160 }) => spring({ frame: at(s), fps, config: cfg });
  const enter = sp(SHOTS.endCard[0] + 0.05, { damping: 200, stiffness: 120 });
  const q = sp(CTA_START + 0.05);
  const like = sp(T_LIKE);
  const comment = sp(T_COMMENT);
  const sub = sp(T_SUB - 0.3);
  const clicked = t >= T_CLICK;
  const press = clicked ? 1 - 0.08 * Math.exp(-(t - T_CLICK) * 14) : 1;
  const bellRing = clicked ? Math.sin((t - T_CLICK) * 28) * Math.exp(-(t - T_CLICK) * 3) * 22 : 0;
  // cursor glides to the subscribe button, clicks, then fades
  const cur = interpolate(t, [T_SUB - 0.3, T_CLICK - 0.05], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const curE = cur * cur * (3 - 2 * cur);
  const curOp = interpolate(t, [T_SUB - 0.3, T_SUB, T_CLICK + 0.6, T_CLICK + 1.0], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = (s: number) => {
    const k = t - s;
    return k > 0 && k < 0.6 ? 1 + 0.12 * Math.sin((k / 0.6) * Math.PI) : 1;
  };
  const card = (on: number, active: boolean, children: React.ReactNode, scale = 1) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "22px 34px",
        borderRadius: 999,
        background: active ? "rgba(255,200,87,0.16)" : "rgba(255,255,255,0.08)",
        border: `3px solid ${active ? "#ffc857" : "rgba(255,255,255,0.18)"}`,
        opacity: on,
        transform: `translateY(${(1 - on) * 60}px) scale(${scale})`,
      }}
    >
      {children}
    </div>
  );
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 38%, #18264a 0%, #0a0f1f 55%, #04060c 100%)",
        opacity: enter,
        fontFamily: FONT,
        color: "white",
      }}
    >
      {/* drifting dust */}
      {Array.from({ length: 40 }).map((_, i) => {
        const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const y = (Math.sin(i * 78.233) * 12345.678) % 1;
        const yy = (((Math.abs(y) * 1920 - t * (12 + (i % 5) * 6)) % 1920) + 1920) % 1920;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: Math.abs(x) * 1080,
              top: yy,
              width: 4 + (i % 3) * 2,
              height: 4 + (i % 3) * 2,
              borderRadius: 99,
              background: i % 4 === 0 ? "#ffc857" : "#7fe0ff",
              opacity: 0.25,
            }}
          />
        );
      })}
      <AbsoluteFill style={{ alignItems: "center", top: 430 }}>
        <div style={{ opacity: q, transform: `scale(${0.8 + 0.2 * q})`, textAlign: "center", fontWeight: 900, lineHeight: 1.04 }}>
          <div style={{ fontSize: 92 }}>{TXT.q1}</div>
          <div style={{ fontSize: 92, color: "#ffc857" }}>{TXT.q2}</div>
        </div>
        {/* channel badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 70, opacity: enter }}>
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 999,
              background: "linear-gradient(135deg, #5fd4ff, #2b5bd7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: 44,
              boxShadow: "0 0 40px rgba(95,212,255,0.45)",
            }}
          >
            F3D
          </div>
          <div>
            <div style={{ fontSize: 58, fontWeight: 900 }}>Factomind 3D</div>
            <div style={{ fontSize: 36, fontWeight: 600, opacity: 0.7 }}>{TXT.tagline}</div>
          </div>
        </div>
        {/* buttons */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34, marginTop: 70 }}>
          <div style={{ display: "flex", gap: 30 }}>
            {card(
              like,
              t >= T_LIKE,
              <>
                <ThumbIcon fill={t >= T_LIKE ? "#ffc857" : "white"} />
                <span style={{ fontSize: 50, fontWeight: 800 }}>{TXT.like}</span>
              </>,
              pulse(T_LIKE),
            )}
            {card(
              comment,
              t >= T_COMMENT,
              <>
                <CommentIcon fill={t >= T_COMMENT ? "#ffc857" : "white"} />
                <span style={{ fontSize: 50, fontWeight: 800 }}>{TXT.comment}</span>
              </>,
              pulse(T_COMMENT),
            )}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 22,
              opacity: sub,
              transform: `translateY(${(1 - sub) * 60}px) scale(${press * pulse(T_CLICK)})`,
            }}
          >
            <div
              style={{
                padding: "30px 64px",
                borderRadius: 999,
                fontSize: 60,
                fontWeight: 900,
                letterSpacing: 1,
                background: clicked ? "#3a3f4d" : "#ff1f2d",
                color: clicked ? "#cfd5e2" : "white",
                boxShadow: clicked ? "none" : "0 0 50px rgba(255,31,45,0.55)",
              }}
            >
              {clicked ? TXT.subbed : TXT.sub}
            </div>
            <div style={{ transform: `rotate(${bellRing}deg)`, opacity: clicked ? 1 : 0.0, transformOrigin: "50% 10%" }}>
              <BellIcon fill="#ffc857" />
            </div>
          </div>
        </div>
      </AbsoluteFill>
      {/* cursor */}
      <svg
        width={90}
        height={90}
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          left: interpolate(curE, [0, 1], [880, 600]),
          top: interpolate(curE, [0, 1], [1600, 1120]),
          opacity: curOp,
          transform: `scale(${clicked && t - T_CLICK < 0.15 ? 0.85 : 1})`,
          filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))",
        }}
      >
        <path fill="white" stroke="#111" strokeWidth={1.2} d="M5 2l14 11.5-6.2.9 3.6 6.9-2.9 1.5-3.6-7L5 20z" />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * flow=false: Three.js shots. flow=true: Google Flow (Veo) footage pre-cut to the same
 * shot timings (public/flow/base.mp4, built by hypnic-jerk/flow-clips/build_base.sh).
 */
export const HypnicJerk: React.FC<{ flow?: boolean }> = ({ flow = false }) => {
  useBengaliFont();
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070e" }}>
      {flow ? (
        <Sequence from={0} durationInFrames={f(SHOTS.table[1])} name="flow-footage">
          <OffthreadVideo src={staticFile(BN ? "flow/base_bn.mp4" : "flow/base.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
      ) : (
        SHOT_LIST.map(([key, Shot]) => {
          const [a, b] = SHOTS[key];
          return (
            <Sequence key={key} from={f(a)} durationInFrames={f(b) - f(a)} name={key}>
              <Shot />
            </Sequence>
          );
        })
      )}
      {CAPTIONS.map((c) => (
        <Sequence key={c.from} from={f(c.from)} durationInFrames={f(c.to) - f(c.from)} layout="none">
          <KeyCaption cap={c} />
        </Sequence>
      ))}
      <Sequence from={f(SHOTS.table[0])} durationInFrames={f(SHOTS.table[1] - SHOTS.table[0])} layout="none">
        <TriggerList />
      </Sequence>
      <Sequence from={f(SHOTS.endCard[0])} durationInFrames={f(DURATION_S - SHOTS.endCard[0])} name="endCard">
        <EndCard />
      </Sequence>
      <Subtitles />
      <Fx />
    </AbsoluteFill>
  );
};

export const HYPNIC_FRAMES = f(DURATION_S);
