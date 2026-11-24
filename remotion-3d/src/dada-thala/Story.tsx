import React from "react";
import { AbsoluteFill, Sequence, interpolate, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Person2, PatternDefs, moveAlong, INK2, type Expr2 } from "../story2d/CharacterV2";
import { Courtyard2, Vignette2 } from "../story2d/SetsV2";
import { Bowl, Bunting, Glass, Kupi, Leaves, LightOverlay, Mat, Plate, Room, SchoolRoad, TinPlate, Veranda } from "../story2d/SetsRoom";
import { Bubble } from "../mayer-bank/Character";
import { useBanglaFont } from "../mayer-bank/Story";
import { FPS, LEAD, TIMING, TOTAL } from "./timing";

export { TOTAL, FPS };

type SP = { t: number; dur: number; q: number | null; qd: number; n: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (t: number, q: number | null) => (q === null ? 0 : interpolate(t, [q - 0.15, q + 0.2], [0, 1], clamp));
const talk = (p: SP) => p.q !== null && p.t > p.q && p.t < p.q + p.qd;
const narrTalk = (p: SP, from = 0, to = 1) => p.t > LEAD + p.n * from && p.t < LEAD + p.n * to;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });

const BUB: Record<number, string> = {
  3: "দাদু, আরেকটা গল্প কও না!",
  4: "এই ঘর আমি নিজের হাতে বানাইছি রে দাদাভাই।",
  8: "আব্বা, একটু দেইখা খাইতে পারেন না?",
  11: "তোমার বাপের লাইগা আমি আর পারুম না। উনারে আলাদা খাইতে দাও।",
  15: "আমি ঠিক আছি দাদাভাই, তুই যা, খা গিয়া।",
  19: "এইটা তোর ঈদের সালামি, দাদাভাই।",
  21: "কী করস রাহাত? থালাটা এত যত্ন কইরা রাখতেছস ক্যান?",
  22: "রাইখা দিতেছি আব্বা। তুমি আর আম্মা বুড়া হইলে, এইটাতেই তো খাইতে দিমু।",
  25: "আব্বা, আমারে মাফ কইরা দেন।",
  27: "আমার পোলা আমারে আবার খাওয়াইতেছে।",
};

/* --------------------------------- helpers -------------------------------- */

const FallingRice: React.FC<{ t: number; t0: number; x: number; y: number }> = ({ t, t0, x, y }) => (
  <g>
    {[...Array(9)].map((_, i) => {
      const k = (t - t0 - i * 0.05) / 0.5;
      if (k <= 0) return null;
      const kk = Math.min(1, k);
      return <ellipse key={i} cx={x + (i - 4) * 7 + kk * (i - 4) * 4} cy={y + kk * 110} rx={4} ry={2.4} fill="#fffdf4" stroke="#cfc8b4" strokeWidth={0.8} />;
    })}
  </g>
);

const Puddle: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k > 0 ? <ellipse cx={x} cy={y} rx={70 * k} ry={14 * k} fill="#9fd0e8" opacity={0.7} stroke="#6fa6c4" strokeWidth={1.5} /> : null;

const Caption: React.FC<{ text: string; o: number; y?: number }> = ({ text, o, y = 60 }) => (
  <foreignObject x={0} y={y} width={1920} height={110} opacity={o}>
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, fontSize: 52, color: "#fff7e6", background: "rgba(30,18,10,0.62)", padding: "6px 34px", borderRadius: 18 }}>{text}</div>
    </div>
  </foreignObject>
);

/* --------------------------------- scenes --------------------------------- */

const S1: React.FC<SP> = ({ t }) => <Room t={t} light="evening" plateOnWall />;

const S2: React.FC<SP> = ({ t, dur }) => {
  const m = moveAlong(t, 0.3, dur - 0.6, 120, 1000, 150);
  return (
    <SchoolRoad t={t}>
      <Person2 kind="father" x={m.x} y={1010} t={t} walk={m.walk} expr="smile" seed={1} talking={t > 3 && t < 5} />
      <Person2 kind="boy" x={m.x + 150} y={1025} t={t} walk={m.walk === null ? null : m.walk * 1.3} expr="laugh" seed={7} holdR="packet" arm="hold" />
    </SchoolRoad>
  );
};

const S3: React.FC<SP> = (p) => {
  const { t, q } = p;
  return (
    <Room t={t} light="night">
      <Mat x={380} y={840} w={1100} h={190} />
      <Person2 kind="boy" x={640} y={1000} t={t} sit expr="smile" seed={7} facing={1} />
      <Person2 kind="father" x={930} y={995} t={t} sit expr="smile" seed={1} talking={!talk(p) && t < (q ?? 99)} />
      <Person2 kind="girl" x={1200} y={1005} t={t} sit expr={talk(p) ? "laugh" : "smile"} seed={3} facing={-1} talking={talk(p)} arm={talk(p) ? "wave" : "down"} />
      <Bubble x={1060} y={160} w={640} text={BUB[3]} tx={1200} ty={640} pop={pop(t, q)} />
    </Room>
  );
};

const S4: React.FC<SP> = (p) => (
  <Courtyard2 t={p.t}>
    <Person2 kind="father" x={680} y={1000} t={p.t} expr="smile" seed={1} arm="point" talking={talk(p)} />
    <Person2 kind="boy" x={1000} y={1020} t={p.t} expr="smile" seed={7} facing={-1} headTilt={-6} />
    <Bubble x={300} y={110} w={820} text={BUB[4]} tx={680} ty={470} pop={pop(p.t, p.q)} />
  </Courtyard2>
);

const S5: React.FC<SP> = ({ t }) => (
  <g>
    <Courtyard2 t={t}>
      <Person2 kind="father" x={960} y={985} t={t} sit expr="sad" seed={1} headTilt={-4} armL="hold" arm="hold" />
      <Leaves t={t} strength={0.4} />
    </Courtyard2>
    <LightOverlay light="evening" />
  </g>
);

const S6: React.FC<SP> = ({ t }) => (
  <g>
    <Room t={t} light="day" />
    <rect width={1920} height={1080} fill="#c7ab7d" opacity={0.55} />
    <g transform="translate(960,1390) scale(2.25)">
      <Person2 kind="father" x={0} y={0} t={t} expr="worried" seed={1} tremble arm="hold" armL="hold" headTilt={Math.sin(t * 0.7) * 3} />
    </g>
  </g>
);

const Dinner: React.FC<{ t: number; dadaArm?: "eat" | "down" | "hold"; dadaExpr?: Expr2; bowDada?: number; famExpr?: Expr2; ammaProps?: Partial<React.ComponentProps<typeof Person2>>; abbaProps?: Partial<React.ComponentProps<typeof Person2>>; puddle?: number; glassTip?: number; stain?: number; children?: React.ReactNode; light?: "day" | "night" }> = ({ t, dadaArm = "eat", dadaExpr = "neutral", bowDada = 0, famExpr = "neutral", ammaProps = {}, abbaProps = {}, puddle = 0, glassTip = 0, stain = 0, children, light = "night" }) => (
  <Room t={t} light={light}>
    <Mat x={260} y={840} w={1340} h={190} stain={stain} />
    <Person2 kind="father" x={430} y={995} t={t} sit expr={dadaExpr} seed={1} arm={dadaArm} tremble bow={bowDada} />
    <Person2 kind="brother" x={720} y={995} t={t} sit expr={famExpr} seed={4} arm="eat" facing={-1} {...abbaProps} />
    <Person2 kind="bhabi" x={1000} y={995} t={t} sit expr={famExpr} seed={5} arm="eat" facing={-1} {...ammaProps} />
    <Person2 kind="boy" x={1230} y={1005} t={t} sit expr={famExpr === "laugh" ? "laugh" : "neutral"} seed={7} arm="eat" facing={-1} />
    <Person2 kind="girl" x={1410} y={1005} t={t} sit expr={famExpr === "laugh" ? "laugh" : "neutral"} seed={3} facing={-1} />
    <Plate x={470} y={1030} />
    <Plate x={690} y={1030} curry />
    <Plate x={970} y={1030} curry />
    <Plate x={1210} y={1036} s={0.8} />
    <Glass x={560} y={1030} tip={glassTip} />
    <Puddle x={620} y={1036} k={puddle} />
    {children}
  </Room>
);

const S7: React.FC<SP> = ({ t, n }) => {
  const tRice = LEAD + n * 0.35;
  const tGlass = LEAD + n * 0.65;
  return (
    <Dinner t={t} glassTip={ease(t, tGlass, tGlass + 0.3)} puddle={ease(t, tGlass + 0.2, tGlass + 1.2)} dadaExpr={t > tRice ? "worried" : "neutral"}>
      <FallingRice t={t} t0={tRice} x={480} y={800} />
    </Dinner>
  );
};

const S8: React.FC<SP> = (p) => (
  <Dinner
    t={p.t}
    glassTip={1}
    puddle={1}
    dadaArm="down"
    dadaExpr="sad"
    bowDada={6}
    abbaProps={{ arm: "down", bow: 8, expr: "sad" }}
    ammaProps={{ arm: "point", expr: "angry", talking: talk(p) }}
  >
    <Bubble x={760} y={150} w={760} text={BUB[8]} tx={1000} ty={560} pop={pop(p.t, p.q)} />
  </Dinner>
);

const S9: React.FC<SP> = ({ t }) => (
  <Dinner t={t} glassTip={1} puddle={1} dadaArm="down" dadaExpr="sad" bowDada={12} abbaProps={{ expr: "sad", bow: 5 }} ammaProps={{ expr: "angry" }} />
);

const S10: React.FC<SP> = ({ t, n }) => {
  const tSpill = LEAD + n * 0.25;
  return (
    <Room t={t} light="day">
      <Mat x={260} y={840} w={1340} h={190} stain={ease(t, tSpill + 0.2, tSpill + 1.5)} />
      <Person2 kind="father" x={480} y={995} t={t} sit expr="sad" seed={1} tremble arm="reach" bow={4} />
      <Bowl x={700} y={1000} tip={ease(t, tSpill, tSpill + 0.35)} />
      <Person2 kind="bhabi" x={1180} y={1000} t={t} expr="angry" seed={5} facing={-1} arm="hips" armL="hips" talking={t > tSpill + 1 && t < tSpill + 2.5} />
    </Room>
  );
};

const S11: React.FC<SP> = (p) => (
  <Room t={p.t} light="night">
    <Person2 kind="brother" x={780} y={1000} t={p.t} expr="worried" seed={4} />
    <Person2 kind="bhabi" x={1100} y={995} t={p.t} expr="angry" seed={5} facing={-1} talking={talk(p)} armL="hips" />
    <Bubble x={820} y={110} w={900} text={BUB[11]} tx={1100} ty={500} pop={pop(p.t, p.q)} />
  </Room>
);

const S12: React.FC<SP> = ({ t, dur }) => {
  const m = moveAlong(t, 0.3, dur * 0.75, 2100, 1150);
  return (
    <Courtyard2 t={t}>
      <Person2 kind="brother" x={m.x} y={1000} t={t} walk={m.walk} facing={-1} expr="neutral" seed={4} arm="hold" holdR="tinPlate" />
    </Courtyard2>
  );
};

const DadaCorner: React.FC<{ t: number; expr?: Expr2; arm?: "eat" | "down" | "chin" | "hold"; cough?: number[]; talking?: boolean; facing?: 1 | -1; plate?: boolean; armSpec?: { t: number; pose: "eat" | "down" | "chin" | "hold" }[] }> = ({ t, expr = "sad", arm = "eat", cough = [], talking, facing = 1, plate = true, armSpec }) => {
  const jerk = cough.reduce((a, c) => a + Math.max(0, 1 - Math.abs(t - c) * 5) * 10, 0);
  return (
    <g>
      <Person2 kind="father" x={1250} y={1000} t={t} sit expr={expr} seed={1} arm={armSpec ?? arm} tremble headTilt={jerk} bow={jerk * 0.6} talking={talking} facing={facing} />
      {plate ? <TinPlate x={1290 - (facing === -1 ? 80 : 0)} y={1030} food /> : null}
    </g>
  );
};

const FamilyInside: React.FC<{ t: number; laugh?: boolean }> = ({ t, laugh = true }) => (
  <g transform="translate(560,820) scale(0.5)">
    <Person2 kind="brother" x={130} y={0} t={t} sit expr={laugh ? "laugh" : "neutral"} seed={4} arm="eat" />
    <Person2 kind="bhabi" x={330} y={0} t={t} sit expr={laugh ? "laugh" : "neutral"} seed={5} arm="eat" facing={-1} />
    <Person2 kind="girl" x={500} y={10} t={t} sit expr={laugh ? "laugh" : "neutral"} seed={3} facing={-1} />
  </g>
);

const S13: React.FC<SP> = ({ t }) => (
  <Veranda t={t} light="night" doorOpen={0.3}>
    <DadaCorner t={t} />
  </Veranda>
);

const S14: React.FC<SP> = ({ t }) => (
  <Veranda t={t} light="night" inside={<FamilyInside t={t} />}>
    <DadaCorner t={t} arm="down" facing={-1} expr={t > 3 ? "cry" : "sad"} />
  </Veranda>
);

const S15: React.FC<SP> = (p) => {
  const { t, q } = p;
  const m = moveAlong(t, 0.2, 1.6, 720, 1060, 110);
  return (
    <Veranda t={t} light="night" inside={<FamilyInside t={t} laugh={false} />}>
      <DadaCorner t={t} facing={-1} expr={t < 1.4 ? "cry" : "smile"} armSpec={[{ t: 0, pose: "chin" }, { t: 1.6, pose: "down" }]} talking={talk(p)} />
      <Person2 kind="boy" x={m.x} y={1015} t={t} walk={m.walk === null ? null : m.walk * 1.4} expr="worried" seed={7} facing={1} />
      <Bubble x={900} y={140} w={760} text={BUB[15]} tx={1220} ty={560} pop={pop(t, q)} />
    </Veranda>
  );
};

const S16: React.FC<SP> = ({ t, dur, n }) => {
  const m = moveAlong(t, 0.4, LEAD + n * 0.5, 1000, 1500, 110);
  const caught = t > LEAD + n * 0.6;
  return (
    <Room t={t} light="night">
      <Mat x={260} y={840} w={1000} h={190} />
      <Person2 kind="bhabi" x={760} y={995} t={t} sit expr={caught ? "angry" : "neutral"} seed={5} arm={caught ? "point" : "eat"} talking={caught && t < dur - 1.2} />
      <Person2 kind="brother" x={520} y={995} t={t} sit seed={4} arm="eat" />
      <Person2 kind="boy" x={m.x} y={1015} t={t} walk={m.walk === null ? null : m.walk * 1.3} facing={m.walk === null && caught ? -1 : 1} expr={caught ? "shock" : "smile"} seed={7} arm="hold" holdR="fish" />
    </Room>
  );
};

const S17: React.FC<SP> = ({ t, n }) => (
  <Veranda t={t} light="night" rain doorOpen={0.25}>
    <DadaCorner t={t} cough={[LEAD + n * 0.55, LEAD + n * 0.62, LEAD + n * 0.85]} />
  </Veranda>
);

const S18: React.FC<SP> = ({ t }) => (
  <Courtyard2 t={t}>
    <Bunting t={t} />
    <Person2 kind="father" x={330} y={1000} t={t} expr="smile" seed={1} />
    <Person2 kind="boyEid" x={720} y={1020} t={t} expr="laugh" seed={7} arm="wave" />
    <Person2 kind="girlEid" x={880} y={1020} t={t} expr="laugh" seed={3} hop />
    <Person2 kind="brotherEid" x={1120} y={1000} t={t} expr="smile" seed={4} facing={-1} />
    <Person2 kind="bhabiEid" x={1330} y={1000} t={t} expr="smile" seed={5} facing={-1} />
  </Courtyard2>
);

const S19: React.FC<SP> = (p) => {
  const { t, q } = p;
  const give = ease(t, LEAD + p.n * 0.55, LEAD + p.n * 0.85);
  return (
    <Courtyard2 t={t}>
      <Bunting t={t} />
      <Person2 kind="father" x={800} y={1000} t={t} expr="smile" seed={1} tremble arm={give > 0.05 ? "reach" : "hold"} holdR={give < 1 ? "note" : undefined} talking={talk(p)} />
      <Person2 kind="boyEid" x={1060} y={1020} t={t} facing={-1} expr={give >= 1 ? "laugh" : "smile"} seed={7} arm={give > 0.5 ? "reach" : "down"} holdR={give >= 1 ? "note" : undefined} />
      <Bubble x={420} y={120} w={760} text={BUB[19]} tx={800} ty={500} pop={pop(t, q)} />
    </Courtyard2>
  );
};

const AshScrub: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <TinPlate x={1000 + Math.sin(t * 6) * 4} y={1030} s={1.1} />
    <ellipse cx={880} cy={1036} rx={34} ry={10} fill="#8d8d88" />
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={1000 + Math.sin(t * 6 + i) * 30} cy={1010 - ((t * 40 + i * 12) % 40)} r={3} fill="#b5b5b0" opacity={0.7} />
    ))}
  </g>
);

const BoyScrubbing: React.FC<{ t: number; look?: boolean; expr?: "smile" | "neutral" | "laugh" }> = ({ t, look, expr = "smile" }) => (
  <g>
    <Person2 kind="boy" x={900} y={1015} t={t} sit expr={expr} seed={7} arm={look ? "down" : "explain"} facing={look ? -1 : 1} headTilt={look ? -8 : 6} />
    <AshScrub t={t} />
  </g>
);

const S20: React.FC<SP> = ({ t }) => (
  <g>
    <Courtyard2 t={t}>
      <BoyScrubbing t={t} />
    </Courtyard2>
    <LightOverlay light="evening" />
  </g>
);

const S21: React.FC<SP> = (p) => {
  const { t, q } = p;
  const m = moveAlong(t, 0.2, 1.8, -150, 560);
  return (
    <g>
      <Courtyard2 t={t}>
        <BoyScrubbing t={t} look={t > 1.6} />
        <Person2 kind="brother" x={m.x} y={1000} t={t} walk={m.walk} facing={1} expr="worried" seed={4} talking={talk(p)} />
        <Bubble x={160} y={120} w={880} text={BUB[21]} tx={560} ty={480} pop={pop(t, q)} />
      </Courtyard2>
      <LightOverlay light="evening" />
    </g>
  );
};

const S22: React.FC<SP> = (p) => (
  <g>
    <Courtyard2 t={p.t}>
      <BoyScrubbing t={p.t} look expr="smile" />
    </Courtyard2>
    <LightOverlay light="evening" />
  </g>
);
const S22Over: React.FC<SP> = (p) => (
  <g>
    <Bubble x={980} y={70} w={860} text={BUB[22]} tx={1060} ty={420} pop={pop(p.t, p.q)} size={44} />
    {/* the boy's mouth must move with his line: drawn by the zoomed scene via talking prop */}
  </g>
);

const S23: React.FC<SP> = ({ t, n }) => {
  const tDrop = LEAD + n * 0.62;
  const fall = ease(t, tDrop, tDrop + 0.45);
  return (
    <g>
      <Courtyard2 t={t}>
        <Person2 kind="bhabi" x={1250} y={940} t={t} size={0.85} expr={t > tDrop ? "shock" : "neutral"} seed={5} facing={-1} arm="hold" holdR={t < tDrop ? "spoon" : undefined} />
        {t >= tDrop ? (
          <g transform={`translate(${1210},${720 + fall * 220}) rotate(${fall * 260})`}>
            <line x1={0} y1={0} x2={0} y2={-40} stroke="#a9b0b4" strokeWidth={5} strokeLinecap="round" />
            <ellipse cx={0} cy={-44} rx={7} ry={10} fill="#c3c9cc" stroke={INK2} strokeWidth={2} />
          </g>
        ) : null}
        <BoyScrubbing t={t} look />
        <Person2 kind="brother" x={560} y={1000} t={t} expr="shock" seed={4} facing={1} />
        <Leaves t={t} strength={1.4} />
      </Courtyard2>
      <LightOverlay light="evening" />
    </g>
  );
};

const S24: React.FC<SP> = ({ t }) => (
  <g>
    <Courtyard2 t={t}>
      <Person2 kind="father" x={1380} y={800} t={t} size={0.75} sit expr="sad" seed={1} arm="eat" tremble />
      <TinPlate x={1410} y={822} s={0.7} food />
      <Person2 kind="brother" x={640} y={1000} t={t} expr={t > 2.2 ? "cry" : "sad"} seed={4} facing={1} />
    </Courtyard2>
    <LightOverlay light="evening" />
  </g>
);

const S25: React.FC<SP> = (p) => {
  const { t, q } = p;
  const take = ease(t, LEAD + p.n * 0.7, LEAD + p.n * 0.95);
  return (
    <Veranda t={t} light="night" doorOpen={0.5}>
      <Person2 kind="father" x={1290} y={1000} t={t} sit expr={t < LEAD + p.n ? "shock" : "cry"} seed={1} facing={-1} tremble arm="down" />
      <TinPlate x={1200 - take * 140} y={1030 - take * 60} food />
      <Person2 kind="brother" x={960} y={1000} t={t} kneel expr="cry" seed={4} facing={1} talking={talk(p)} arm={take > 0.2 ? "reach" : "down"} />
      <Bubble x={430} y={130} w={760} text={BUB[25]} tx={960} ty={560} pop={pop(t, q)} />
    </Veranda>
  );
};

const S26: React.FC<SP> = ({ t, n }) => {
  const tSit = LEAD + n * 0.5;
  const dada = moveAlong(t, 0.2, tSit - 0.2, 1650, 900, 110);
  const abba = moveAlong(t, 0.2, tSit - 0.2, 1820, 1080, 130);
  const seated = t >= tSit;
  const pour = ease(t, tSit + 0.6, tSit + 1.2);
  return (
    <Room t={t} light="night">
      <Mat x={260} y={840} w={1340} h={190} />
      {seated ? (
        <g>
          <Person2 kind="father" x={900} y={995} t={t} sit expr="cry" seed={1} tremble arm="reach" armL="reach" />
          <Person2 kind="brother" x={1130} y={995} t={t} sit expr="sad" seed={4} facing={-1} />
          <Person2 kind="bhabi" x={1030} y={985} t={t} size={0.95} expr="sad" seed={5} facing={-1} arm="reach" holdR="jug" />
          {pour > 0 ? <path d={`M1040,${700} Q1030,${720} 1050,${800}`} stroke="#9fd0e8" strokeWidth={6} opacity={pour * 0.9} fill="none" strokeLinecap="round" /> : null}
        </g>
      ) : (
        <g>
          <Person2 kind="father" x={dada.x} y={1000} t={t} walk={dada.walk} facing={-1} expr="cry" seed={1} tremble />
          <Person2 kind="brother" x={abba.x} y={1000} t={t} walk={abba.walk} facing={-1} expr="sad" seed={4} arm="reach" />
          <Person2 kind="bhabi" x={700} y={995} t={t} expr="sad" seed={5} facing={1} holdR="jug" arm="hold" />
        </g>
      )}
    </Room>
  );
};

const S27: React.FC<SP> = (p) => {
  const { t, q } = p;
  return (
    <Room t={t} light="night">
      <Mat x={260} y={840} w={1340} h={190} />
      <Person2 kind="boy" x={560} y={1005} t={t} sit expr="smile" seed={7} />
      <Person2 kind="father" x={820} y={995} t={t} sit expr={talk(p) ? "cry" : t > (q ?? 99) ? "smile" : "cry"} seed={1} talking={talk(p)} tears tremble />
      <Person2 kind="brother" x={1040} y={995} t={t} sit expr="cry" seed={4} facing={-1} arm="feed" />
      <Person2 kind="bhabi" x={1280} y={995} t={t} sit expr="smile" seed={5} facing={-1} tears />
      <Plate x={950} y={1032} curry />
      <Bubble x={300} y={130} w={820} text={BUB[27]} tx={820} ty={560} pop={pop(t, q)} />
    </Room>
  );
};

const S28: React.FC<SP> = ({ t, n }) => {
  const tRice = LEAD + n * 0.5;
  return (
    <Dinner t={t} light="day" famExpr={t > tRice + 0.4 ? "laugh" : "smile"} dadaExpr={t > tRice + 0.4 ? "laugh" : "smile"}>
      <FallingRice t={t} t0={tRice} x={480} y={800} />
    </Dinner>
  );
};

const S29: React.FC<SP> = ({ t }) => (
  <Room t={t} light="evening" plateOnWall>
    <Mat x={460} y={860} w={1000} h={170} />
    <Person2 kind="oldBrother" x={820} y={1000} t={t} sit expr="smile" seed={4} tremble />
    <Person2 kind="rafiq" x={1080} y={995} t={t} sit expr="smile" seed={6} facing={-1} arm="feed" />
    <Plate x={950} y={1032} curry />
  </Room>
);
const S29Over: React.FC<SP> = ({ t }) => <Caption text="অনেক বছর পর..." o={interpolate(t, [0.3, 0.9, 3.2, 3.8], [0, 1, 1, 0], clamp)} />;

const S30: React.FC<SP> = ({ t, dur }) => {
  const a = ease(t, 0.3, 1.3);
  const b = ease(t, 2.6, 3.6);
  const end = ease(t, dur - 4, dur - 3);
  return (
    <g>
      <rect width={1920} height={1080} fill="#2b1d14" />
      <circle cx={960} cy={300} r={260} fill="#ffcf73" opacity={0.08} />
      <TinPlate x={960} y={300} s={2.2} />
      <foreignObject x={160} y={470} width={1600} height={360} opacity={1 - end}>
        <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, color: "#fbefd6", textAlign: "center", lineHeight: 1.35 }}>
          <div style={{ fontSize: 70, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>আজ আপনি বাবা-মায়ের সাথে যা করবেন,</div>
          <div style={{ fontSize: 80, color: "#f6c453", opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>কাল আপনার সন্তান আপনাকে তা-ই ফিরিয়ে দেবে।</div>
        </div>
      </foreignObject>
      <foreignObject x={0} y={560} width={1920} height={300} opacity={end}>
        <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, textAlign: "center", color: "#fff" }}>
          <div style={{ display: "inline-block", fontSize: 78, background: "#c0392b", borderRadius: 24, padding: "4px 44px", border: "5px solid #fff" }}>বাংলা ক্লিপস</div>
          <div style={{ fontSize: 46, marginTop: 22, color: "#f6c453" }}>ভালো লাগলে লাইক দিন, সাবস্ক্রাইব করুন 🔔</div>
        </div>
      </foreignObject>
    </g>
  );
};

const S1Over: React.FC<SP> = ({ t, dur }) => {
  const o = interpolate(t, [0.4, 1.2, dur - 1.6, dur - 0.8], [0, 1, 1, 0], clamp);
  return (
    <g opacity={o}>
      <rect x={0} y={760} width={1920} height={200} fill="rgba(25,14,8,0.55)" />
      <foreignObject x={0} y={770} width={1920} height={180}>
        <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontWeight: 700, textAlign: "center", color: "#ffd23a", fontSize: 110, WebkitTextStroke: "6px #1a0f08", paintOrder: "stroke" }}>দাদার টিনের থালা</div>
      </foreignObject>
    </g>
  );
};

// S22: the boy speaks; patch his talking state via a dedicated component so the zoomed scene animates the mouth
const S22Wrap: React.FC<SP> = (p) => (
  <g>
    <Courtyard2 t={p.t}>
      <Person2 kind="boy" x={900} y={1015} t={p.t} sit expr="smile" seed={7} facing={-1} headTilt={-8} talking={talk(p)} />
      <AshScrub t={0} />
    </Courtyard2>
    <LightOverlay light="evening" />
  </g>
);
void S22;

const SCENES: React.FC<SP>[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22Wrap, S23, S24, S25, S26, S27, S28, S29, S30];
const OVERLAYS: Record<number, React.FC<SP>> = { 0: S1Over, 21: S22Over, 28: S29Over };
// camera: focus point + zoom at start/end of each scene
const CAM: [number, number, number, number][] = [
  [1010, 500, 1.0, 1.35], [700, 780, 1.0, 1.06], [930, 720, 1.05, 1.12], [840, 700, 1.0, 1.06], [960, 860, 1.35, 1.5],
  [960, 540, 1.0, 1.05], [840, 840, 1.08, 1.12], [900, 780, 1.05, 1.1], [520, 800, 1.2, 1.35], [700, 820, 1.05, 1.12],
  [940, 640, 1.05, 1.1], [1300, 760, 1.0, 1.05], [1250, 800, 1.15, 1.3], [1000, 700, 1.0, 1.08], [1100, 760, 1.0, 1.08],
  [900, 800, 1.0, 1.06], [1250, 800, 1.1, 1.25], [900, 760, 1.0, 1.05], [930, 760, 1.05, 1.12], [930, 880, 1.15, 1.3],
  [760, 760, 1.0, 1.06], [930, 820, 2.1, 2.3], [700, 700, 1.0, 1.18], [700, 700, 1.05, 1.3], [1130, 780, 1.05, 1.2],
  [1000, 780, 1.0, 1.08], [930, 780, 1.1, 1.22], [840, 840, 1.0, 1.06], [950, 760, 1.05, 1.15], [960, 540, 1.0, 1.04],
];

const SceneFrame: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = TIMING[i];
  const t = frame / fps;
  const dur = T.frames / fps;
  const [fx, fy, z0, z1] = CAM[i];
  const z = z0 + (z1 - z0) * Easing.inOut(Easing.quad)(Math.min(1, t / dur));
  const C = SCENES[i];
  const O = OVERLAYS[i];
  const p: SP = { t, dur, q: T.dlgAt, qd: T.dlg, n: T.narr };
  const fadeIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [T.frames - 10, T.frames], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, i === SCENES.length - 1 ? 1 : fadeOut), backgroundColor: "#000" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <PatternDefs />
        <g transform={`translate(${fx},${fy}) scale(${z}) translate(${-fx},${-fy})`}>
          <C {...p} />
        </g>
        <Vignette2 />
        {O ? <O {...p} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

export const DadarTinerThala: React.FC = () => {
  useBanglaFont();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {TIMING.map((T, i) => (
        <Sequence key={i} from={T.start} durationInFrames={T.frames} name={`Scene ${i + 1}`}>
          <SceneFrame i={i} />
        </Sequence>
      ))}
      <Audio src={staticFile("dada-thala/mix.wav")} />
    </AbsoluteFill>
  );
};

void Kupi;
