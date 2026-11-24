import React, { useEffect, useState } from "react";
import { AbsoluteFill, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Bubble, INK, Person } from "./Character";
import { Bedroom, Bus, ClayBank, Courtyard, Defs, Dubai, Lantern, NightRoom, Road, ShopFront } from "./Sets";

export const FPS = 30;
const LEAD = 0.4; // narration starts this long after the cut
const TAIL = 0.9;

/** Narration lines (seconds measured from the trimmed ElevenLabs takes). */
const LINES: { d: number; text: string; quote?: string }[] = [
  { d: 9.44, text: "বাবা মারা যাওয়ার পর, মা একা হাতে আমাগো দুই ভাইরে মানুষ করছে। মাইনষের বাড়িতে কাম কইরা, হাঁস-মুরগি পাইলা।" },
  { d: 8.09, text: "রাইতে কুপির আলোয় মা পাশে বইসা থাকত, আর কইত, পড়ালেখা কইরা বড় মানুষ হইস, বাবা।", quote: "পড়ালেখা কইরা বড় মানুষ হইস, বাবা।" },
  { d: 6.85, text: "বড় ভাই বিয়া করার পর সংসারে টানাটানি বাড়ল। তাই জমি বন্ধক রাইখা, আমি দুবাই গেলাম।" },
  { d: 9.41, text: "যাওয়ার দিন, মা বাসের জানালা ধইরা কানতে কানতে কইল, ঠিকমতো খাইস বাবা, আমার লাইগা চিন্তা করিস না।", quote: "ঠিকমতো খাইস বাবা, আমার লাইগা চিন্তা করিস না।" },
  { d: 5.3, text: "দুবাইয়ের রোদে সারাদিন কাম করতাম। মাস শেষে সব টাকা ভাইয়ের কাছে পাঠাইতাম।" },
  { d: 4.69, text: "সেই টাকায় ভাই মোটরসাইকেল কিনল, ভাবী নতুন গয়না বানাইল।" },
  { d: 6.33, text: "আর মা? ভাবী মায়েরে খাওয়ার খোটা দিত। বইসা বইসা খাওয়া ছাড়া আর কী কাম আপনার?", quote: "বইসা বইসা খাওয়া ছাড়া আর কী কাম আপনার?" },
  { d: 5.84, text: "আমি ফোন দিলে, মা খালি কইত, আমি ভালো আছি বাবা, খুব ভালো আছি।", quote: "আমি ভালো আছি বাবা, খুব ভালো আছি।" },
  { d: 6.49, text: "পরে জানছি, মা আমার পাঠানো টাকা থেকে লুকাইয়া, দুই-চার টাকা একটা মাটির ব্যাংকে জমাইত।" },
  { d: 6.63, text: "পাঁচ বছর পর হঠাৎ বাড়ি ফিরলাম। ঘরে ঢুইকা দেখি, মা বিছানায় পইড়া আছে।" },
  { d: 8.54, text: "মা কাঁপা কাঁপা হাতে মাটির ব্যাংকটা আমার হাতে দিয়া কইল, তোর লাইগা রাখছি। দেশে একটা দোকান দিস।", quote: "তোর লাইগা রাখছি। দেশে একটা দোকান দিস।" },
  { d: 9.69, text: "সেইদিন বুঝলাম, আমি টাকা পাঠাইছি, কিন্তু মায়ের পাশে থাকাটা পাঠাইতে পারি নাই। আর বিদেশ যামু না, মা।", quote: "আর বিদেশ যামু না, মা।" },
  { d: 6.47, text: "এখন গ্রামেই ছোট একটা দোকান চালাই। আর প্রতিদিন দুপুরে, মায়েরে নিজ হাতে খাওয়াই।" },
  { d: 4.64, text: "বাবা-মায়ের টাকার দরকার নাই। দরকার, আপনার একটু সময়।" },
];

const EXTRA_END = 2.5; // hold on the final card

export const SCENES = LINES.map((l, i) => {
  const dur = l.d + LEAD + TAIL + (i === LINES.length - 1 ? EXTRA_END : 0);
  const quoteAt = l.quote ? LEAD + (l.d * l.text.indexOf(l.quote)) / l.text.length : null;
  return { ...l, frames: Math.round(dur * FPS), quoteAt, file: `mayer-bank/vo${String(i + 1).padStart(2, "0")}.wav` };
});
export const TOTAL = SCENES.reduce((a, s) => a + s.frames, 0);

type SP = { t: number; dur: number; q: number | null };
const pop = (t: number, q: number | null) => (q === null ? 0 : interpolate(t, [q - 0.15, q + 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
const talkWin = (t: number, q: number | null, d: number) => q !== null && t > q && t < LEAD + d;

/* ----------------------------- scenes ----------------------------- */

const S1: React.FC<SP> = ({ t }) => (
  <Courtyard t={t}>
    <Person kind="mother" x={760} y={930} t={t} arm="scatter" expr="smile" seed={1} />
    {[...Array(10)].map((_, i) => {
      const k = ((t * 1.1 + i * 0.1) % 1);
      return <ellipse key={i} cx={880 + i * 9 + k * 60} cy={720 + k * 230} rx={5} ry={3} fill="#e8c65a" opacity={1 - k * 0.3} />;
    })}
    <Person kind="boyBrother" x={1080} y={960} t={t} expr="smile" seed={2} facing={-1} />
    <Person kind="boyRafiq" x={1190} y={970} t={t} expr="smile" seed={3} facing={-1} arm="wave" />
  </Courtyard>
);

const S2: React.FC<SP> = ({ t, dur, q }) => (
  <NightRoom
    t={t}
    front={<Bubble x={240} y={110} w={760} text={SCENES[1].quote!} tx={700} ty={520} pop={pop(t, q)} />}
  >
    <Person kind="mother" x={720} y={980} t={t} expr="smile" talking={talkWin(t, q, SCENES[1].d)} seed={1} arm="hold" />
    <Person kind="boyRafiq" x={980} y={960} t={t} expr="neutral" seed={3} facing={-1} size={1.25} arm="hold" />
    {/* open book on the table */}
    <g transform="translate(900,820)">
      <path d="M-80,0 L0,-16 L80,0 L80,-10 L0,-26 L-80,-10 Z" fill="#fbf6e6" stroke={INK} strokeWidth={3} />
    </g>
  </NightRoom>
);

const RicePot: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={0} rx={70} ry={20} fill="rgba(0,0,0,0.2)" />
    <path d="M-60,-10 Q-74,-80 -40,-104 L40,-104 Q74,-80 60,-10 Z" fill="#9aa0a6" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-104} rx={44} ry={12} fill="#5a5f63" stroke={INK} strokeWidth={4} />
  </g>
);

const S3: React.FC<SP> = ({ t, dur }) => {
  const leaving = interpolate(t, [dur * 0.55, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Courtyard t={t}>
      <RicePot x={620} y={960} />
      <Person kind="brother" x={1240} y={930} t={t} expr="worried" seed={4} facing={-1} arm="hips" />
      <Person kind="bhabi" x={1420} y={940} t={t} expr="angry" seed={5} facing={-1} />
      <Person kind="mother" x={880} y={940} t={t} expr="sad" seed={1} />
      <Person
        kind="rafiq"
        x={420 - leaving * 600}
        y={960}
        t={t}
        expr="sad"
        seed={6}
        arm="bag"
        facing={leaving > 0 ? -1 : 1}
        walk={leaving > 0 ? t * 1.6 : null}
      />
    </Courtyard>
  );
};

const S4: React.FC<SP> = ({ t, dur, q }) => {
  const go = interpolate(t, [dur - 1.6, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const busX = 700 + go * go * 1400;
  return (
    <Road t={t}>
      <Bus
        x={busX}
        y={900}
        t={t}
        moving={go > 0}
        windowContent={
          <g>
            <clipPath id="win">
              <rect x={40} y={-390} width={180} height={150} rx={14} />
            </clipPath>
            <g clipPath="url(#win)">
              <Person kind="rafiq" x={130} y={-40} t={t} expr="cry" seed={6} size={0.55} hideLegs />
            </g>
          </g>
        }
      />
      <Person kind="mother" x={560 + go * 40} y={1000} t={t} expr="cry" seed={1} arm="reach" talking={talkWin(t, q, SCENES[3].d)} />
      <Bubble x={120} y={90} w={900} text={SCENES[3].quote!} tx={560} ty={560} pop={pop(t, q) * (1 - go)} />
    </Road>
  );
};

const S5: React.FC<SP> = ({ t, dur }) => {
  const walkX = interpolate(t, [0, dur], [300, 1400]);
  const sent = interpolate(t, [dur * 0.55, dur * 0.65], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Dubai t={t}>
      <Person kind="rafiq" x={walkX} y={1000} t={t} expr="worried" seed={6} helmet walk={t * 1.3} arm="helmet" />
      <rect x={walkX + 40} y={560} width={110} height={60} fill="#b5502e" stroke={INK} strokeWidth={4} transform={`rotate(-8, ${walkX + 90}, 590)`} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${walkX + 70 + i * 16},${600 - ((t * 60 + i * 20) % 50)} q-6,12 0,16 q6,-4 0,-16 z`} fill="#8fd0ff" />
      ))}
      <g transform={`translate(1500,${380 - sent * 20})`} opacity={sent}>
        <rect x={-160} y={-260} width={320} height={500} rx={36} fill="#1f2a36" stroke={INK} strokeWidth={6} />
        <rect x={-138} y={-220} width={276} height={410} rx={16} fill="#e9f7ee" />
        <circle cx={0} cy={-90} r={60} fill="#2eaa5c" />
        <path d="M-28,-92 l20,22 l36,-44" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <foreignObject x={-130} y={-10} width={260} height={180}>
          <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, fontSize: 40, textAlign: "center", color: "#1d3a26", lineHeight: 1.3 }}>
            টাকা পাঠানো
            <br />
            হয়েছে
          </div>
        </foreignObject>
      </g>
    </Dubai>
  );
};

const Motorbike: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y})`}>
    {[-150, 150].map((wx) => (
      <g key={wx} transform={`translate(${wx},-60)`}>
        <circle r={62} fill="#222" stroke={INK} strokeWidth={5} />
        <circle r={26} fill="#aaa" />
      </g>
    ))}
    <path d="M-160,-70 L-60,-150 L90,-150 L170,-70 Z" fill="#2c4f8c" stroke={INK} strokeWidth={5} />
    <rect x={-70} y={-180} width={140} height={34} rx={14} fill="#1a1a1a" />
    <line x1={150} y1={-70} x2={120} y2={-230} stroke="#555" strokeWidth={10} />
    <line x1={90} y1={-230} x2={160} y2={-230} stroke="#222" strokeWidth={12} strokeLinecap="round" />
    <circle cx={170} cy={-200} r={18} fill="#ffe88a" stroke={INK} strokeWidth={3} opacity={0.6 + Math.sin(t * 4) * 0.4} />
  </g>
);

const S6: React.FC<SP> = ({ t }) => (
  <Courtyard t={t} noCow>
    <Motorbike x={1320} y={980} t={t} />
    <Person kind="brother" x={1300} y={930} t={t} expr="smile" seed={4} hideLegs facing={1} arm="reach" />
    <Person kind="bhabi" x={860} y={950} t={t} expr="smile" seed={5} jewelry arm="hips" />
    <Person kind="mother" x={420} y={900} t={t} expr="sad" seed={1} size={0.8} />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M${820 + i * 30},${665 + Math.sin(t * 6 + i) * 4} l6,-14 l6,14 l-6,6 z`} fill="#fff8c0" opacity={(Math.sin(t * 5 + i * 1.7) + 1) / 2} />
    ))}
  </Courtyard>
);

const S7: React.FC<SP> = ({ t, q }) => (
  <Courtyard t={t}>
    <Person kind="bhabi" x={1180} y={950} t={t} expr="angry" seed={5} facing={-1} arm="point" talking={talkWin(t, q, SCENES[6].d)} jewelry />
    <Person kind="mother" x={760} y={950} t={t} expr="sad" seed={1} arm="hold" />
    <g transform="translate(800,742)">
      <ellipse cx={0} cy={0} rx={60} ry={16} fill="#e8e8e8" stroke={INK} strokeWidth={4} />
      <ellipse cx={-6} cy={-4} rx={24} ry={7} fill="#fbf6e8" />
    </g>
    <Bubble x={980} y={120} w={820} text={SCENES[6].quote!} tx={1190} ty={470} pop={pop(t, q)} />
  </Courtyard>
);

const S8: React.FC<SP> = ({ t, q }) => (
  <Courtyard t={t} night>
    <Lantern x={720} y={730} t={t} s={0.8} />
    <Person kind="mother" x={960} y={950} t={t} expr="sad" seed={1} arm="phone" talking={talkWin(t, q, SCENES[7].d)} tears={t > 3} />
    <Bubble x={1060} y={150} w={760} text={SCENES[7].quote!} tx={1040} ty={480} pop={pop(t, q)} />
  </Courtyard>
);

const S9: React.FC<SP> = ({ t, dur }) => {
  const hits = [1.0, 2.2, 3.3, 4.4, 5.4];
  return (
    <g>
      <rect width={1920} height={1080} fill="#3a2618" />
      <rect x={0} y={760} width={1920} height={320} fill="#5e3e26" />
      <Lantern x={1420} y={760} t={t} />
      <ClayBank x={900} y={800} s={1.9} shake={hits.some((h) => t > h && t < h + 0.15) ? 2 : 0} />
      {hits.map((h, i) => {
        const k = interpolate(t, [h - 0.6, h], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        if (t > h + 0.02 || k <= 0) return null;
        return (
          <g key={i} transform={`translate(900,${80 + k * 270}) rotate(${k * 300})`}>
            <ellipse rx={30} ry={30} fill="#d8d8d0" stroke="#6a6a60" strokeWidth={4} />
            <foreignObject x={-30} y={-24} width={60} height={50}>
              <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, fontSize: 32, textAlign: "center", color: "#555" }}>৳</div>
            </foreignObject>
          </g>
        );
      })}
    </g>
  );
};

const S10: React.FC<SP> = ({ t, dur }) => {
  const split = dur * 0.5;
  if (t < split) {
    const x = interpolate(t, [0, split], [-100, 760]);
    return (
      <Courtyard t={t}>
        <Person kind="rafiq" x={x} y={960} t={t} expr="smile" seed={6} walk={t * 1.6} arm="bag" />
      </Courtyard>
    );
  }
  const tt = t - split;
  return (
    <Bedroom
      bedContent={<LyingMother t={t} sick raise={0} />}
    >
      <Person kind="rafiq" x={1560} y={1000} t={t} expr={tt > 0.4 ? "shock" : "smile"} seed={6} facing={-1} arm="bag" />
    </Bedroom>
  );
};

/** Mother lying in bed under a blanket; `raise` lifts her head/torso a little. */
export const LyingMother: React.FC<{ t: number; sick?: boolean; raise: number; reach?: number }> = ({ t, raise, reach = 0 }) => {
  const breathe = Math.sin(t * 1.6) * 3;
  return (
    <g>
      <g transform={`translate(700,${520 - raise * 40}) rotate(${-70 + raise * 30})`}>
        <Person kind="mother" x={0} y={0} t={t} expr="sad" seed={1} hideLegs size={0.9} />
      </g>
      <path d={`M760,${520 + breathe} Q1000,${470 + breathe} 1340,${520} L1340,575 L760,575 Z`} fill="#6c8fbf" stroke={INK} strokeWidth={5} />
      <path d={`M800,${540 + breathe} L1320,540`} stroke="#5a7aa8" strokeWidth={6} />
      {reach > 0 ? (
        <g>
          <path d={`M820,500 Q${900 + reach * 120},${460 - reach * 40} ${960 + reach * 180},${430 - reach * 50}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={`M820,500 Q${900 + reach * 120},${460 - reach * 40} ${960 + reach * 180},${430 - reach * 50}`} stroke="#e8b48a" strokeWidth={14} fill="none" strokeLinecap="round" />
          <ClayBank x={960 + reach * 180} y={450 - reach * 50} s={0.45} shake={Math.sin(t * 30) * 2} />
        </g>
      ) : null}
    </g>
  );
};

const S11: React.FC<SP> = ({ t, q }) => {
  const reach = interpolate(t, [0.6, 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Bedroom bedContent={<LyingMother t={t} raise={0.6} reach={reach} />}>
      <Person kind="rafiq" x={1420} y={1000} t={t} expr="sad" seed={6} facing={-1} arm="reach" />
      <Bubble x={260} y={70} w={880} text={SCENES[10].quote!} tx={680} ty={330} pop={pop(t, q)} />
    </Bedroom>
  );
};

const S12: React.FC<SP> = ({ t, q }) => (
  <g>
    <rect width={1920} height={1080} fill="#c9b18e" />
    <rect x={0} y={820} width={1920} height={260} fill="#8f6e4c" />
    <g transform="translate(980,1380) scale(2.1)">
      <Person kind="mother" x={-130} y={0} t={t} expr="cry" seed={1} hideLegs headTilt={8} />
      <Person kind="rafiq" x={130} y={0} t={t} expr="cry" seed={6} hideLegs facing={-1} headTilt={-8} talking={talkWin(t, q, SCENES[11].d)} />
    </g>
    <Bubble x={1080} y={60} w={700} text={SCENES[11].quote!} tx={1180} ty={250} pop={pop(t, q)} />
  </g>
);

const S13: React.FC<SP> = ({ t }) => (
  <Courtyard t={t} noCow>
    <ShopFront />
    <Person kind="mother" x={1180} y={950} t={t} expr="smile" seed={1} talking={Math.sin(t * 2.4) > 0.6} />
    <Person kind="rafiq" x={920} y={960} t={t} expr="smile" seed={6} arm="feed" armL="hold" />
    <g transform="translate(905,770)">
      <ellipse cx={0} cy={0} rx={60} ry={16} fill="#e8e8e8" stroke={INK} strokeWidth={4} />
      <ellipse cx={-4} cy={-6} rx={36} ry={10} fill="#fbf6e8" />
    </g>
    <rect width={1920} height={1080} fill="#ffb347" opacity={0.08} />
  </Courtyard>
);

const S14: React.FC<SP> = ({ t }) => {
  const a = interpolate(t, [0.2, 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b = interpolate(t, [2.4, 3.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g>
      <rect width={1920} height={1080} fill="#2b1d14" />
      <g opacity={0.35}>
        <Person kind="mother" x={1500} y={1060} t={t} expr="smile" seed={1} size={1.1} />
        <Person kind="rafiq" x={1720} y={1070} t={t} expr="smile" seed={6} size={1.1} facing={-1} />
      </g>
      <foreignObject x={160} y={300} width={1300} height={520}>
        <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, color: "#fbefd6", textAlign: "left", lineHeight: 1.35 }}>
          <div style={{ fontSize: 82, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>বাবা-মায়ের টাকার দরকার নাই,</div>
          <div style={{ fontSize: 96, color: "#f6c453", opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>দরকার আপনার সময়।</div>
        </div>
      </foreignObject>
    </g>
  );
};

const SCENE_COMPONENTS: React.FC<SP>[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14];
// slow push-in focal points per scene
const FOCUS: [number, number][] = [
  [900, 700], [800, 600], [900, 700], [700, 650], [900, 700], [1000, 700], [1000, 650],
  [1000, 650], [900, 600], [960, 650], [900, 550], [960, 540], [1000, 650], [960, 540],
];

const SceneFrame: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = SCENES[i];
  const t = frame / fps;
  const dur = sc.frames / fps;
  const zoom = 1 + 0.06 * (t / dur);
  const [fx, fy] = FOCUS[i];
  const C = SCENE_COMPONENTS[i];
  const fadeIn = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [sc.frames - 8, sc.frames], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, i === SCENES.length - 1 ? 1 : fadeOut), backgroundColor: "#000" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <Defs />
        <g transform={`translate(${fx},${fy}) scale(${zoom}) translate(${-fx},${-fy})`}>
          <C t={t} dur={dur} q={sc.quoteAt} />
        </g>
        <rect width={1920} height={1080} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};

export const useBanglaFont = () => {
  const [handle] = useState(() => delayRender("bangla font"));
  useEffect(() => {
    const faces = [500, 700].map(
      (w) => new FontFace("Hind Siliguri", `url(${staticFile(`mayer-bank/fonts/hind-siliguri-bengali-${w}-normal.woff2`)})`, { weight: String(w) }),
    );
    Promise.all(faces.map((f) => f.load()))
      .then((loaded) => {
        loaded.forEach((f) => document.fonts.add(f));
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
  }, [handle]);
};

export const MayerBank: React.FC = () => {
  useBanglaFont();
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SCENES.map((s, i) => {
        const start = from;
        from += s.frames;
        return (
          <Sequence key={i} from={start} durationInFrames={s.frames} name={`Scene ${i + 1}`}>
            <SceneFrame i={i} />
          </Sequence>
        );
      })}
      <Audio src={staticFile("mayer-bank/mix.wav")} />
    </AbsoluteFill>
  );
};
