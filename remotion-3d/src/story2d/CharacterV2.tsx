import React from "react";

/**
 * Character rig v2: more realistic proportions (~1 : 3.6 head-to-body for adults),
 * cel shading, detailed faces and traditional Bangladeshi clothing with patterns.
 * Origin = point between the feet, y grows downwards (feet at 0, head ~ -440).
 */

export const INK2 = "#2b1d17";

export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 - k))));
  return `#${((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, "0")}`;
};

export type Kind2 = "mother" | "bhabi" | "rafiq" | "brother" | "father" | "girl" | "boy" | "oldBrother" | "bhabiEid" | "brotherEid" | "boyEid" | "girlEid";
export type Expr2 = "neutral" | "smile" | "laugh" | "sad" | "cry" | "angry" | "shock" | "worried";
export type Arm2 = "down" | "wave" | "point" | "phone" | "hold" | "reach" | "hips" | "feed" | "bag" | "pray" | "chin" | "explain" | "eat";

type Outfit =
  | { type: "sari"; base: string; pattern: string; border: string; borderAccent: string; blouse: string }
  | { type: "panjabi"; base: string; trim: string; pants: string; vest?: string }
  | { type: "shirtLungi"; shirt: string; lungiA: string; lungiB: string; gamcha?: boolean }
  | { type: "frock"; base: string; pattern: string; pants: string };

type Look2 = {
  skin: string;
  hair: string;
  hairStyle: "short" | "side" | "bunHood" | "kid" | "braid" | "cap";
  outfit: Outfit;
  old?: boolean;
  mustache?: boolean;
  beard?: boolean;
  female?: boolean;
  jewelry?: boolean;
  scale: number;
  headScale?: number; // kids get bigger heads
};

export const LOOKS2: Record<Kind2, Look2> = {
  mother: {
    skin: "#e2a983", hair: "#c9c2b8", hairStyle: "bunHood", old: true, female: true, scale: 0.95,
    outfit: { type: "sari", base: "#f3efe6", pattern: "#c9c2b0", border: "#2f7a52", borderAccent: "#d8b24a", blouse: "#e9e3d5" },
  },
  bhabi: {
    skin: "#e8b08b", hair: "#1c1412", hairStyle: "bunHood", female: true, jewelry: true, scale: 0.98,
    outfit: { type: "sari", base: "#a3243b", pattern: "#e6b54a", border: "#e0a72c", borderAccent: "#6b1022", blouse: "#d4a033" },
  },
  rafiq: {
    skin: "#cf9a74", hair: "#1c1412", hairStyle: "side", scale: 1.04,
    outfit: { type: "panjabi", base: "#d7e6f0", trim: "#5b84a8", pants: "#f2efe6" },
  },
  brother: {
    skin: "#c99571", hair: "#1c1412", hairStyle: "short", mustache: true, scale: 1.07,
    outfit: { type: "shirtLungi", shirt: "#d9a441", lungiA: "#2e5d8a", lungiB: "#3f8f6a", gamcha: true },
  },
  father: {
    skin: "#c38e6a", hair: "#e8e4dc", hairStyle: "cap", old: true, beard: true, scale: 1.02,
    outfit: { type: "panjabi", base: "#f4f1ea", trim: "#c9c2b0", pants: "#f4f1ea", vest: "#4a5a44" },
  },
  girl: {
    skin: "#e2ac86", hair: "#1c1412", hairStyle: "braid", female: true, scale: 0.68, headScale: 1.25,
    outfit: { type: "frock", base: "#e6738f", pattern: "#fbe3ea", pants: "#f2efe6" },
  },
  boy: {
    skin: "#d4a07a", hair: "#1c1412", hairStyle: "kid", scale: 0.66, headScale: 1.25,
    outfit: { type: "panjabi", base: "#f2d16b", trim: "#b5872a", pants: "#f2efe6" },
  },
  oldBrother: {
    skin: "#c49170", hair: "#d6d1c8", hairStyle: "short", mustache: true, old: true, scale: 1.04,
    outfit: { type: "shirtLungi", shirt: "#eeeae0", lungiA: "#3a5f7d", lungiB: "#5a7f6a", gamcha: true },
  },
  bhabiEid: {
    skin: "#e8b08b", hair: "#1c1412", hairStyle: "bunHood", female: true, jewelry: true, scale: 0.98,
    outfit: { type: "sari", base: "#1f6f8b", pattern: "#f4d35e", border: "#f4d35e", borderAccent: "#c2185b", blouse: "#f4d35e" },
  },
  brotherEid: {
    skin: "#c99571", hair: "#1c1412", hairStyle: "short", mustache: true, scale: 1.07,
    outfit: { type: "panjabi", base: "#f6f0e2", trim: "#b08a3c", pants: "#f6f0e2" },
  },
  boyEid: {
    skin: "#d4a07a", hair: "#1c1412", hairStyle: "kid", scale: 0.66, headScale: 1.25,
    outfit: { type: "panjabi", base: "#3e8e5a", trim: "#f2d16b", pants: "#f6f0e2" },
  },
  girlEid: {
    skin: "#e2ac86", hair: "#1c1412", hairStyle: "braid", female: true, scale: 0.68, headScale: 1.25,
    outfit: { type: "frock", base: "#8e5ac8", pattern: "#f6e0ff", pants: "#f6f0e2" },
  },
};

/** Pattern definitions — render once per <svg>. */
export const PatternDefs: React.FC = () => (
  <defs>
    {Object.entries(LOOKS2).map(([k, l]) => {
      const o = l.outfit;
      if (o.type === "sari")
        return (
          <pattern key={k} id={`pat-${k}`} width={34} height={34} patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
            <rect width={34} height={34} fill={o.base} />
            <g fill={o.pattern}>
              <circle cx={8} cy={8} r={3} />
              <circle cx={4} cy={8} r={1.6} />
              <circle cx={12} cy={8} r={1.6} />
              <circle cx={8} cy={4} r={1.6} />
              <circle cx={8} cy={12} r={1.6} />
              <circle cx={25} cy={25} r={1.8} />
            </g>
          </pattern>
        );
      if (o.type === "shirtLungi")
        return (
          <pattern key={k} id={`pat-${k}`} width={40} height={40} patternUnits="userSpaceOnUse">
            <rect width={40} height={40} fill={o.lungiA} />
            <rect x={0} y={14} width={40} height={10} fill={o.lungiB} opacity={0.85} />
            <rect x={14} y={0} width={10} height={40} fill={o.lungiB} opacity={0.6} />
            <rect x={0} y={33} width={40} height={2} fill="#e8e2d0" opacity={0.7} />
            <rect x={33} y={0} width={2} height={40} fill="#e8e2d0" opacity={0.5} />
          </pattern>
        );
      if (o.type === "frock")
        return (
          <pattern key={k} id={`pat-${k}`} width={28} height={28} patternUnits="userSpaceOnUse">
            <rect width={28} height={28} fill={o.base} />
            <circle cx={7} cy={7} r={3.2} fill={o.pattern} />
            <circle cx={21} cy={21} r={3.2} fill={o.pattern} />
          </pattern>
        );
      return null;
    })}
    <pattern id="pat-gamcha" width={24} height={24} patternUnits="userSpaceOnUse">
      <rect width={24} height={24} fill="#f3ede0" />
      <rect x={0} y={0} width={24} height={8} fill="#c0392b" />
      <rect x={0} y={0} width={8} height={24} fill="#c0392b" opacity={0.75} />
    </pattern>
    <pattern id="pat-embroid" width={16} height={16} patternUnits="userSpaceOnUse">
      <path d="M8,1 L15,8 L8,15 L1,8 Z" fill="none" stroke="#c9a24a" strokeWidth={2} />
    </pattern>
  </defs>
);

const SW = 3.2; // outline width

/** An arm is either one pose or pose keyframes [{t, pose}] that blend smoothly (0.4 s). */
export type ArmSpec = Arm2 | { t: number; pose: Arm2 }[];

const ease = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

/** Deterministic 0..1 hash. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Walk from x0 to x1 between t0 and t1 with eased start/stop. Returns the x position,
 * the walk phase (null while standing) and the facing direction. Feet do not slide:
 * the phase advances with the distance actually travelled.
 */
export const moveAlong = (t: number, t0: number, t1: number, x0: number, x1: number, stride = 140) => {
  const k = ease((t - t0) / (t1 - t0));
  const x = x0 + (x1 - x0) * k;
  const moving = t > t0 && t < t1;
  const phase = Math.abs(x - x0) / stride;
  return { x, walk: moving ? phase : null, facing: (x1 >= x0 ? 1 : -1) as 1 | -1 };
};

export const Person2: React.FC<{
  kind: Kind2;
  x: number;
  y: number;
  t: number;
  size?: number;
  facing?: 1 | -1;
  expr?: Expr2;
  talking?: boolean;
  arm?: ArmSpec;
  armL?: ArmSpec;
  walk?: number | null;
  tears?: boolean;
  headTilt?: number;
  seed?: number;
  hideLegs?: boolean;
  hop?: boolean;
  /** cross-legged on the floor */
  sit?: boolean;
  /** down on one knee */
  kneel?: boolean;
  /** shaky hands (old age) */
  tremble?: boolean;
  /** object in the right / left hand */
  holdR?: HandProp;
  holdL?: HandProp;
  /** extra lean of the upper body in degrees (e.g. bowing the head in shame) */
  bow?: number;
}> = ({ kind, x, y, t, size = 1, facing = 1, expr = "neutral", talking = false, arm = "down", armL = "down", walk = null, tears, headTilt = 0, seed = 0, hideLegs, hop, sit, kneel, tremble, holdR, holdL, bow = 0 }) => {
  const L = LOOKS2[kind];
  const s = L.scale * size;
  const ph = walk === null ? 0 : walk * Math.PI * 2;
  // walking: body dips at each footfall; standing: slow breathing + weight shift
  const breath = Math.sin(t * 1.7 + seed) * 1.6;
  const bob = walk === null ? 0 : -Math.abs(Math.cos(ph)) * 7 + 3.5;
  const hopY = hop ? -Math.max(0, Math.sin(t * 6 + seed)) * 40 : 0;
  const sway = walk === null ? Math.sin(t * 0.7 + seed * 2) * 0.7 : Math.sin(ph) * 1.4;
  const lean = walk === null ? 0 : 2.5;
  const nod = talking ? Math.sin(t * 6.3) * 2.2 + Math.sin(t * 2.1) * 1.2 : Math.sin(t * 0.9 + seed) * 0.8;
  const o = L.outfit;
  const hs = L.headScale ?? 1;
  // while talking with an idle right arm, gesture naturally
  const armR: ArmSpec = talking && arm === "down" ? "explain" : arm;
  const lower = sit ? 165 : kneel ? 95 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s * facing},${s})`}>
      <ellipse cx={0} cy={4} rx={78} ry={13} fill="rgba(50,30,15,0.25)" opacity={hop ? 1 + hopY / 80 : 1} />
      <g transform={`translate(0,${hopY}) rotate(${sway + lean}, 0, 0)`}>
        {!hideLegs && !sit && !kneel ? <Legs outfit={o} ph={walk === null ? null : ph} kind={kind} bob={bob} /> : null}
        {kneel ? <KneelLegs outfit={o} kind={kind} /> : null}
        <g transform={`translate(0,${lower + bob - breath * 0.6}) rotate(${bow}, 0, -250)`}>
          <Body look={L} kind={kind} />
        </g>
        {sit ? <Lap outfit={o} kind={kind} /> : null}
        <g transform={`translate(0,${lower + bob - breath * 0.6}) rotate(${bow}, 0, -250)`}>
          <Arm2Path side={-1} spec={armL} t={t} look={L} walk={walk} tremble={tremble} hold={holdL} />
          <Arm2Path side={1} spec={armR} t={t} look={L} walk={walk} tremble={tremble} hold={holdR} />
          {o.type === "shirtLungi" && o.gamcha ? (
            <g transform={`rotate(${Math.sin(t * 2.2 + seed) * 2 + (walk === null ? 0 : Math.sin(ph) * 4)}, -30, -380)`}>
              <path d="M-58,-372 Q-30,-392 0,-382 L-10,-360 Q-34,-366 -50,-352 L-56,-250 L-74,-252 Z" fill="url(#pat-gamcha)" stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
            </g>
          ) : null}
          <g transform={`translate(0,${-388 - breath * 0.4}) rotate(${headTilt + nod}) scale(${hs}) translate(0,388)`}>
            <Head2 look={L} kind={kind} t={t} expr={expr} talking={talking} tears={tears} seed={seed} walkPh={walk === null ? null : ph} />
          </g>
        </g>
      </g>
    </g>
  );
};

const Sandal: React.FC<{ x: number; y?: number }> = ({ x, y = 0 }) => (
  <g transform={`translate(0,${y})`}>
    <path d={`M${x - 20},-2 Q${x - 22},-14 ${x - 6},-16 L${x + 22},-14 Q${x + 30},-8 ${x + 26},-1 Z`} fill="#c58d68" stroke={INK2} strokeWidth={SW} />
    <path d={`M${x - 24},0 L${x + 30},0 L${x + 30},5 L${x - 24},5 Z`} fill="#6b4226" stroke={INK2} strokeWidth={2.4} />
    <path d={`M${x - 4},-16 L${x + 10},-4`} stroke="#6b4226" strokeWidth={5} />
  </g>
);

export type HandProp = "plate" | "tinPlate" | "note" | "fish" | "spoon" | "jug" | "packet" | "rice" | "book";

const lowerFill = (o: Outfit, kind: Kind2) =>
  o.type === "sari" || o.type === "shirtLungi" || o.type === "frock" ? `url(#pat-${kind})` : o.pants;

/** Folded legs when sitting cross-legged on the floor. */
const Lap: React.FC<{ outfit: Outfit; kind: Kind2 }> = ({ outfit: o, kind }) => (
  <g>
    <path d="M-104,-6 Q-118,-86 -46,-96 L46,-96 Q118,-86 104,-6 Q0,22 -104,-6 Z" fill={lowerFill(o, kind)} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-70,-30 Q0,-58 70,-30" stroke="rgba(0,0,0,0.18)" strokeWidth={4} fill="none" />
    {o.type === "sari" ? <path d="M-104,-6 Q0,22 104,-6 L102,-22 Q0,6 -102,-22 Z" fill={o.border} stroke={INK2} strokeWidth={2.4} /> : null}
    <g transform="translate(-58,-12)">
      <ellipse cx={0} cy={0} rx={22} ry={10} fill="#c58d68" stroke={INK2} strokeWidth={2.6} />
    </g>
    <g transform="translate(60,-14)">
      <ellipse cx={0} cy={0} rx={22} ry={10} fill="#c58d68" stroke={INK2} strokeWidth={2.6} />
    </g>
  </g>
);

/** One knee on the ground, the other leg forward. */
const KneelLegs: React.FC<{ outfit: Outfit; kind: Kind2 }> = ({ outfit: o, kind }) => {
  const c = o.type === "panjabi" || o.type === "frock" ? o.pants : o.type === "shirtLungi" ? "#b9805e" : null;
  const w = o.type === "shirtLungi" ? 13 : 33;
  return (
    <g>
      {c ? (
        <g>
          <path d="M-18,-155 L-26,-14 L-110,-10" fill="none" stroke={INK2} strokeWidth={w + 7} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M-18,-155 L-26,-14 L-110,-10" fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M18,-155 L110,-150 L112,-12" fill="none" stroke={INK2} strokeWidth={w + 7} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M18,-155 L110,-150 L112,-12" fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
        </g>
      ) : null}
      {o.type === "shirtLungi" || o.type === "sari" ? (
        <path d="M-60,-160 Q20,-178 120,-160 L124,-110 Q40,-96 -40,-40 L-70,-60 Z" fill={`url(#pat-${kind})`} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
      ) : null}
      <Sandal x={120} y={-4} />
    </g>
  );
};

const HandThing: React.FC<{ p: HandProp; side: number; t: number }> = ({ p, side, t }) => {
  switch (p) {
    case "tinPlate":
      return (
        <g transform={`translate(${14 * side},-8)`}>
          <ellipse cx={0} cy={0} rx={44} ry={13} fill="#9aa3a8" stroke={INK2} strokeWidth={2.6} />
          <ellipse cx={0} cy={-2} rx={32} ry={8} fill="#b8c0c4" />
          <path d="M-30,-4 l8,3 M18,-6 l6,4" stroke="#6f777b" strokeWidth={2} />
        </g>
      );
    case "plate":
    case "rice":
      return (
        <g transform={`translate(${14 * side},-8)`}>
          <ellipse cx={0} cy={0} rx={44} ry={13} fill="#eef1f2" stroke={INK2} strokeWidth={2.6} />
          {p === "rice" ? <ellipse cx={-4} cy={-6} rx={24} ry={9} fill="#fffdf4" stroke="#d8d2c0" strokeWidth={1.5} /> : null}
        </g>
      );
    case "note":
      return (
        <g transform={`translate(${10 * side},-14) rotate(${-15 * side})`}>
          <rect x={-22} y={-12} width={44} height={22} fill="#9fcf8a" stroke={INK2} strokeWidth={2} />
          <rect x={-16} y={-16} width={44} height={22} fill="#b5dca0" stroke={INK2} strokeWidth={2} />
          <circle cx={6} cy={-5} r={5} fill="#7fb36a" />
        </g>
      );
    case "fish":
      return <path d={`M${4 * side},-10 q16,-10 30,0 q-14,10 -30,0 z M${34 * side},-10 l10,-7 l0,14 z`} fill="#d98c4a" stroke={INK2} strokeWidth={2} />;
    case "spoon":
      return (
        <g transform={`rotate(${-30 * side})`}>
          <line x1={0} y1={0} x2={0} y2={-44} stroke="#a9b0b4" strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={0} cy={-48} rx={8} ry={11} fill="#c3c9cc" stroke={INK2} strokeWidth={2} />
        </g>
      );
    case "jug":
      return (
        <g transform={`translate(${16 * side},-28) rotate(${-40 * side})`}>
          <path d="M-18,30 L-22,-20 Q0,-30 22,-20 L18,30 Z" fill="#c7a24a" stroke={INK2} strokeWidth={2.6} />
          <path d="M22,-14 l16,-10" stroke="#c7a24a" strokeWidth={7} strokeLinecap="round" />
        </g>
      );
    case "packet":
      return <path d={`M-14,-30 L14,-30 L18,6 L-18,6 Z`} fill="#e8d39a" stroke={INK2} strokeWidth={2} />;
    case "book":
      return <rect x={-20} y={-30} width={40} height={30} fill="#3f6fb0" stroke={INK2} strokeWidth={2} />;
  }
  void t;
  return null;
};

/** Two-bone leg: returns knee + ankle for a hip, given the walk phase. */
const legIK = (hx: number, hy: number, len: number, ph: number | null, off: number) => {
  if (ph === null) return { kx: hx * 1.05, ky: hy + len, ax: hx * 1.1, ay: hy + len * 2 };
  const p = ph + off;
  const thigh = Math.sin(p) * 0.42;
  const bend = Math.max(0, Math.cos(p)) * 0.55; // knee bends only while the leg swings forward
  const kx = hx + Math.sin(thigh) * len;
  const ky = hy + Math.cos(thigh) * len;
  const shin = thigh - bend;
  return { kx, ky, ax: kx + Math.sin(shin) * len, ay: Math.min(-6, ky + Math.cos(shin) * len) };
};

const Legs: React.FC<{ outfit: Outfit; ph: number | null; kind: Kind2; bob: number }> = ({ outfit: o, ph }) => {
  const hipY = o.type === "frock" ? -160 : -250;
  const len = (-hipY - 10) / 2;
  const legs = [-1, 1].map((d) => ({ d, ...legIK(d * 18, hipY, len, ph, d === -1 ? 0 : Math.PI) }));
  // draw the back leg first
  const order = ph === null ? legs : [...legs].sort((a, b) => a.ax - b.ax);
  if (o.type === "sari") {
    return (
      <g>
        {order.map((l) => (
          <Sandal key={l.d} x={l.ax} y={l.ay + 6} />
        ))}
      </g>
    );
  }
  const pants = o.type === "shirtLungi" ? null : o.pants;
  return (
    <g>
      {order.map((l) => (
        <g key={l.d}>
          <path d={`M${l.d * 18},${hipY} L${l.kx},${l.ky} L${l.ax},${l.ay}`} fill="none" stroke={INK2} strokeWidth={pants ? 40 : 19} strokeLinejoin="round" strokeLinecap="round" />
          <path d={`M${l.d * 18},${hipY} L${l.kx},${l.ky} L${l.ax},${l.ay}`} fill="none" stroke={pants ?? "#b9805e"} strokeWidth={pants ? 33 : 13} strokeLinejoin="round" strokeLinecap="round" />
          {pants ? <path d={`M${l.kx},${l.ky} L${l.ax},${l.ay}`} stroke={shade(pants, 0.1)} strokeWidth={6} /> : null}
          <Sandal x={l.ax} y={l.ay + 6} />
        </g>
      ))}
    </g>
  );
};

const Body: React.FC<{ look: Look2; kind: Kind2 }> = ({ look, kind }) => {
  const o = look.outfit;
  if (o.type === "sari") {
    return (
      <g>
        {/* skirt with pleats */}
        <path d="M-50,-262 Q0,-272 50,-262 L72,-14 Q0,-2 -72,-14 Z" fill={`url(#pat-${kind})`} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
        {[-30, -12, 6, 24].map((px) => (
          <path key={px} d={`M${px},-240 Q${px + 4},-120 ${px * 1.3 + 6},-12`} stroke={shade(o.base, 0.14)} strokeWidth={3} fill="none" />
        ))}
        <path d="M-72,-14 Q0,-2 72,-14 L70,-46 Q0,-34 -70,-46 Z" fill={o.border} stroke={INK2} strokeWidth={SW} />
        <path d="M-70,-36 Q0,-24 70,-36" stroke={o.borderAccent} strokeWidth={4} fill="none" strokeDasharray="10 6" />
        {/* blouse + torso */}
        <path d="M-52,-372 Q0,-388 52,-372 L50,-262 Q0,-254 -50,-262 Z" fill={o.blouse} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
        {/* pallu draped across the chest from left shoulder to right hip, with border */}
        <path d="M-56,-376 Q-6,-392 40,-370 L62,-236 Q30,-208 10,-200 L-56,-330 Z" fill={`url(#pat-${kind})`} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M40,-370 L62,-236 Q30,-208 10,-200 L22,-222 Q38,-232 46,-246 L28,-362 Z" fill={o.border} stroke={INK2} strokeWidth={2.4} />
        <path d="M-40,-350 Q0,-300 20,-230" stroke={shade(o.base, 0.15)} strokeWidth={3} fill="none" />
        {/* shading on the right side */}
        <path d="M30,-370 L52,-372 L72,-14 L40,-10 Z" fill="rgba(40,20,10,0.10)" />
        {look.jewelry ? (
          <g>
            <path d="M-26,-376 Q0,-340 26,-376" stroke="#e8b830" strokeWidth={7} fill="none" strokeLinecap="round" />
            <circle cx={0} cy={-348} r={7} fill="#e8b830" stroke={INK2} strokeWidth={2} />
          </g>
        ) : null}
      </g>
    );
  }
  if (o.type === "shirtLungi") {
    return (
      <g>
        <path d="M-54,-262 Q0,-270 54,-262 L60,-56 Q0,-46 -60,-56 Z" fill={`url(#pat-${kind})`} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-30,-260 L-36,-60 M24,-260 L32,-58" stroke="rgba(0,0,0,0.15)" strokeWidth={4} />
        <path d="M-56,-262 Q0,-252 56,-262 L54,-246 Q0,-236 -54,-246 Z" fill={shade(o.lungiA, 0.2)} />
        <path d="M-56,-374 Q0,-392 56,-374 L60,-252 Q0,-240 -60,-252 Z" fill={o.shirt} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-18,-380 L0,-350 L18,-380" fill={shade(o.shirt, 0.15)} stroke={INK2} strokeWidth={2.6} />
        <rect x={-30} y={-338} width={24} height={20} rx={3} fill={shade(o.shirt, 0.08)} stroke={INK2} strokeWidth={2} />
        {[-330, -300, -270].map((yy) => (
          <circle key={yy} cx={4} cy={yy} r={3} fill="#f4ede0" stroke={INK2} strokeWidth={1.5} />
        ))}
        <path d="M34,-374 L56,-374 L60,-252 L38,-250 Z" fill="rgba(40,20,10,0.12)" />
      </g>
    );
  }
  if (o.type === "frock") {
    return (
      <g>
        <path d="M-40,-262 L40,-262 L66,-150 Q0,-136 -66,-150 Z" fill={`url(#pat-${kind})`} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-44,-372 Q0,-386 44,-372 L40,-262 L-40,-262 Z" fill={o.base} stroke={INK2} strokeWidth={SW} />
        <path d="M-66,-150 Q0,-136 66,-150 L64,-162 Q0,-150 -64,-162 Z" fill="#fff" stroke={INK2} strokeWidth={2} />
      </g>
    );
  }
  // panjabi (knee-length kurta) with embroidered placket, optional vest
  return (
    <g>
      <path d="M-56,-376 Q0,-394 56,-376 L66,-146 Q0,-136 -66,-146 Z" fill={o.base} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-66,-146 L-60,-200 M66,-146 L60,-200" stroke={INK2} strokeWidth={2.6} />
      <path d="M-26,-340 Q-30,-250 -38,-150 M22,-330 Q30,-240 36,-150" stroke={shade(o.base, 0.12)} strokeWidth={3} fill="none" />
      <rect x={-12} y={-386} width={24} height={110} rx={4} fill="url(#pat-embroid)" stroke={o.trim} strokeWidth={2.4} />
      <path d="M-20,-392 Q0,-400 20,-392 L18,-378 Q0,-384 -18,-378 Z" fill={o.base} stroke={INK2} strokeWidth={2.4} />
      {[-366, -340, -314].map((yy) => (
        <circle key={yy} cx={0} cy={yy} r={3.4} fill={o.trim} />
      ))}
      {o.vest ? (
        <g>
          <path d="M-54,-374 L-16,-380 L-20,-220 L-60,-224 Z" fill={o.vest} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M54,-374 L16,-380 L20,-220 L60,-224 Z" fill={o.vest} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
        </g>
      ) : null}
      <path d="M36,-376 L56,-376 L66,-146 L44,-142 Z" fill="rgba(40,20,10,0.10)" />
    </g>
  );
};

type ArmPos = { ex: number; ey: number; hx: number; hy: number };

const armPose = (pose: Arm2 | "explain", side: number, t: number): ArmPos => {
  switch (pose) {
    case "wave": { const w = Math.sin(t * 8) * 14; return { ex: 96 * side, ey: -380, hx: (98 + w) * side, hy: -470 }; }
    case "point": return { ex: 110 * side, ey: -352, hx: 170 * side, hy: -362 };
    case "reach": return { ex: 104 * side, ey: -320, hx: 160 * side, hy: -300 };
    case "phone": return { ex: 80 * side, ey: -320, hx: 46 * side, hy: -420 };
    case "hold": return { ex: 78 * side, ey: -296, hx: 26 * side, hy: -270 };
    case "hips": return { ex: 96 * side, ey: -300, hx: 54 * side, hy: -252 };
    case "feed": return { ex: 108 * side, ey: -344, hx: (158 + Math.sin(t * 2.4) * 8) * side, hy: -410 };
    case "bag": return { ex: 72 * side, ey: -290, hx: 72 * side, hy: -216 };
    case "pray": return { ex: 70 * side, ey: -300, hx: 10 * side, hy: -330 };
    case "chin": return { ex: 80 * side, ey: -300, hx: 22 * side, hy: -405 };
    case "eat": {
      const k = (Math.sin(t * 2.2) + 1) / 2;
      const e = k * k * (3 - 2 * k);
      return { ex: 84 * side, ey: -300 - e * 40, hx: (70 - e * 46) * side, hy: -236 - e * 168 };
    }
    case "explain": return { ex: 92 * side, ey: -306, hx: (118 + Math.sin(t * 3.1) * 16) * side, hy: -312 + Math.sin(t * 4.3) * 14 };
    default: return { ex: 66 * side, ey: -290, hx: 64 * side, hy: -214 };
  }
};

const resolveArm = (spec: ArmSpec | "explain", side: number, t: number, walk: number | null): { pos: ArmPos; pose: Arm2 | "explain" } => {
  let pose: Arm2 | "explain";
  let pos: ArmPos;
  if (typeof spec === "string") {
    pose = spec;
    pos = armPose(spec, side, t);
  } else {
    const kfs = [...spec].sort((a, b) => a.t - b.t);
    let i = kfs.findIndex((k) => k.t > t) - 1;
    if (i === -2) i = kfs.length - 1;
    if (i < 0) i = 0;
    const cur = kfs[i];
    const prev = kfs[Math.max(0, i - 1)];
    const k = i === 0 ? 1 : ease((t - cur.t) / 0.4);
    const a = armPose(prev.pose, side, t);
    const b = armPose(cur.pose, side, t);
    pos = { ex: a.ex + (b.ex - a.ex) * k, ey: a.ey + (b.ey - a.ey) * k, hx: a.hx + (b.hx - a.hx) * k, hy: a.hy + (b.hy - a.hy) * k };
    pose = k > 0.5 ? cur.pose : prev.pose;
  }
  if (walk !== null && pose === "down") {
    const sw = Math.sin(walk * Math.PI * 2) * 24 * side;
    pos = { ...pos, hx: pos.hx + sw, ex: pos.ex + sw * 0.4, hy: pos.hy - Math.abs(sw) * 0.25 };
  } else if (pose === "down") {
    pos = { ...pos, hx: pos.hx + Math.sin(t * 1.3 + side) * 2 };
  }
  return { pos, pose };
};

const Arm2Path: React.FC<{ side: 1 | -1; spec: ArmSpec | "explain"; t: number; look: Look2; walk: number | null; tremble?: boolean; hold?: HandProp }> = ({ side, spec, t, look, walk, tremble, hold }) => {
  const o = look.outfit;
  const sleeve = o.type === "sari" ? o.blouse : o.type === "shirtLungi" ? o.shirt : o.base;
  const longSleeve = o.type === "panjabi";
  const sx = 52 * side;
  const sy = -366;
  const { pos, pose } = resolveArm(spec, side, t, walk);
  const { ex, ey } = pos;
  const hx = pos.hx + (tremble ? Math.sin(t * 31 + side) * 3.2 : 0);
  const hy = pos.hy + (tremble ? Math.cos(t * 27 + side) * 2.6 : 0);
  const mx = (sx + ex) / 2, my = (sy + ey) / 2;
  return (
    <g>
      <path d={`M${ex},${ey} L${hx},${hy}`} stroke={INK2} strokeWidth={19} strokeLinecap="round" />
      <path d={`M${ex},${ey} L${hx},${hy}`} stroke={longSleeve ? sleeve : look.skin} strokeWidth={13} strokeLinecap="round" />
      <path d={`M${sx},${sy} Q${mx + 6 * side},${my} ${ex},${ey}`} stroke={INK2} strokeWidth={26} strokeLinecap="round" fill="none" />
      <path d={`M${sx},${sy} Q${mx + 6 * side},${my} ${ex},${ey}`} stroke={sleeve} strokeWidth={20} strokeLinecap="round" fill="none" />
      {longSleeve ? <circle cx={hx - (hx - ex) * 0.12} cy={hy - (hy - ey) * 0.12} r={9} fill={shade(sleeve, 0.08)} stroke={INK2} strokeWidth={2} /> : null}
      <g transform={`translate(${hx},${hy})`}>
        <ellipse cx={0} cy={6} rx={12} ry={14} fill={look.skin} stroke={INK2} strokeWidth={2.6} />
        <path d={`M${-9 * side},0 q${-8 * side},-6 ${-6 * side},-14`} stroke={INK2} strokeWidth={2.4} fill={look.skin} />
        {look.jewelry ? <ellipse cx={0} cy={-10} rx={13} ry={4} fill="none" stroke="#e8b830" strokeWidth={3.5} /> : null}
        {pose === "phone" ? <rect x={-9} y={-32} width={18} height={34} rx={4} fill="#1c1c1c" /> : null}
        {pose === "bag" ? (
          <g>
            <rect x={-38} y={10} width={76} height={62} rx={8} fill="#6b4a2f" stroke={INK2} strokeWidth={3} />
            <rect x={-38} y={28} width={76} height={6} fill="#4e3420" />
          </g>
        ) : null}
        {pose === "feed" ? <ellipse cx={12 * side} cy={-6} rx={11} ry={8} fill="#fbf6e8" stroke={INK2} strokeWidth={2} /> : null}
        {hold ? <HandThing p={hold} side={side} t={t} /> : null}
      </g>
    </g>
  );
};

const Head2: React.FC<{ look: Look2; kind: Kind2; t: number; expr: Expr2; talking: boolean; tears?: boolean; seed: number; walkPh?: number | null }> = ({ look, kind, t, expr, talking, tears, seed, walkPh = null }) => {
  const cy = -448;
  // irregular blinks (2.4–4.6 s apart)
  const bi = Math.floor((t + seed * 0.73) / 3.5);
  const blinkT = (t + seed * 0.73) - bi * 3.5 - hash(bi + seed) * 2.2;
  const blink = blinkT > 0 && blinkT < 0.14;
  // eye saccades: a new look target every ~1.6 s, eased in over 0.12 s
  const gi = Math.floor((t + seed) / 1.6);
  const gk = ease(((t + seed) - gi * 1.6) / 0.12);
  const gx0 = (hash(gi - 1 + seed * 7) - 0.5) * 6, gx1 = (hash(gi + seed * 7) - 0.5) * 6;
  const gy0 = (hash(gi - 1 + seed * 3) - 0.5) * 3, gy1 = (hash(gi + seed * 3) - 0.5) * 3;
  const gx = gx0 + (gx1 - gx0) * gk;
  const gy = gy0 + (gy1 - gy0) * gk;
  const open = talking ? (Math.sin(t * 21) * 0.5 + 0.5) * (0.55 + 0.45 * Math.sin(t * 6.3)) : 0;
  const o = look.outfit;
  const hoodColor = o.type === "sari" ? `url(#pat-${kind})` : undefined;
  const brow = (expr === "sad" || expr === "cry" || expr === "worried" ? -7 : expr === "angry" ? 8 : expr === "shock" ? -10 : 0) - (talking ? Math.max(0, Math.sin(t * 3.3)) * 4 : 0);
  const lidDrop = expr === "sad" || expr === "cry" ? 5 : expr === "angry" ? 6 : 0;
  const skinShade = shade(look.skin, 0.12);
  return (
    <g>
      {/* neck */}
      <path d={`M-13,${cy + 52} L-14,${cy + 80} L14,${cy + 80} L13,${cy + 52} Z`} fill={skinShade} stroke={INK2} strokeWidth={SW} />
      {/* hood back */}
      {look.hairStyle === "bunHood" ? (
        <path d={`M-70,${cy + 70} Q-86,${cy - 92} 0,${cy - 96} Q86,${cy - 92} 72,${cy + 70} Q60,${cy + 88} 40,${cy + 84} L-40,${cy + 84} Q-62,${cy + 88} -70,${cy + 70} Z`} fill={hoodColor} stroke={INK2} strokeWidth={SW} />
      ) : null}
      {/* ears */}
      {look.hairStyle !== "bunHood" ? (
        [-1, 1].map((d) => (
          <g key={d}>
            <ellipse cx={d * 57} cy={cy + 4} rx={10} ry={15} fill={look.skin} stroke={INK2} strokeWidth={SW} />
            <path d={`M${d * 58},${cy - 4} q${d * 4},6 0,12`} stroke={skinShade} strokeWidth={3} fill="none" />
          </g>
        ))
      ) : null}
      {/* face */}
      <path d={`M-56,${cy - 20} Q-58,${cy - 72} 0,${cy - 74} Q58,${cy - 72} 56,${cy - 20} Q56,${cy + 40} 26,${cy + 62} Q0,${cy + 74} -26,${cy + 62} Q-56,${cy + 40} -56,${cy - 20} Z`} fill={look.skin} stroke={INK2} strokeWidth={SW} />
      <path d={`M30,${cy - 60} Q56,${cy - 30} 52,${cy + 14} Q46,${cy + 46} 22,${cy + 64} Q44,${cy + 30} 40,${cy - 10} Z`} fill={skinShade} opacity={0.55} />
      {/* hair */}
      <Hair look={look} cy={cy} swing={Math.sin(t * 2.6 + seed) * 4 + (walkPh === null ? 0 : Math.sin(walkPh) * 8)} />
      {/* wrinkles */}
      {look.old ? (
        <g stroke={shade(look.skin, 0.28)} strokeWidth={2} fill="none" strokeLinecap="round">
          <path d={`M-22,${cy - 44} Q0,${cy - 48} 22,${cy - 44}`} />
          <path d={`M-16,${cy - 36} Q0,${cy - 39} 16,${cy - 36}`} />
          <path d={`M-40,${cy + 16} Q-36,${cy + 26} -28,${cy + 28}`} />
          <path d={`M40,${cy + 16} Q36,${cy + 26} 28,${cy + 28}`} />
          <path d={`M-44,${cy - 6} l-6,-4 M44,${cy - 6} l6,-4`} />
        </g>
      ) : null}
      {/* eyes */}
      {[-1, 1].map((d) => (
        <g key={d}>
          {blink ? (
            <path d={`M${d * 22 - 13},${cy - 4} Q${d * 22},${cy + 2} ${d * 22 + 13},${cy - 4}`} stroke={INK2} strokeWidth={3} fill="none" />
          ) : (
            <g>
              <path d={`M${d * 22 - 14},${cy - 4} Q${d * 22},${cy - 16 - (expr === "shock" ? 5 : 0)} ${d * 22 + 14},${cy - 4} Q${d * 22},${cy + 6} ${d * 22 - 14},${cy - 4} Z`} fill="#fff" stroke={INK2} strokeWidth={2} />
              <circle cx={d * 22 + 1 + gx} cy={cy - 4 + gy} r={expr === "shock" ? 5.5 : 7} fill="#4a2c1a" />
              <circle cx={d * 22 + 1 + gx} cy={cy - 4 + gy} r={3.4} fill="#120a06" />
              <circle cx={d * 22 + 3.5 + gx} cy={cy - 7 + gy} r={2} fill="#fff" />
              <path d={`M${d * 22 - 15},${cy - 4 + lidDrop * 0.2} Q${d * 22},${cy - 17 + lidDrop} ${d * 22 + 15},${cy - 5}`} stroke={INK2} strokeWidth={3.6} fill="none" strokeLinecap="round" />
              {look.female && !look.old ? <path d={`M${d * 22 + d * 14},${cy - 6} l${d * 6},-4`} stroke={INK2} strokeWidth={2.4} /> : null}
            </g>
          )}
          {/* brow */}
          <path
            d={`M${d * 10},${cy - 24 + (d === 1 ? 0 : 0) - brow * 0.0 + (brow > 0 ? brow * 0.6 : brow * -0.3)} Q${d * 22},${cy - 31 - Math.abs(brow) * 0.3} ${d * 36},${cy - 26 - brow * 0.5}`}
            stroke={look.old ? "#8f877c" : look.hair}
            strokeWidth={look.female ? 3.4 : 5}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
      {/* nose */}
      <path d={`M-2,${cy + 2} Q-6,${cy + 18} -2,${cy + 22} Q4,${cy + 24} 8,${cy + 20}`} stroke={shade(look.skin, 0.35)} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      {kind === "bhabi" ? (
        <g>
          <circle cx={0} cy={cy - 34} r={3.6} fill="#c0392b" />
          <circle cx={7} cy={cy + 20} r={2.4} fill="#f4d03f" stroke={INK2} strokeWidth={1} />
        </g>
      ) : null}
      {look.female ? (
        <g opacity={0.28}>
          <ellipse cx={-34} cy={cy + 20} rx={11} ry={7} fill="#e0705c" />
          <ellipse cx={34} cy={cy + 20} rx={11} ry={7} fill="#e0705c" />
        </g>
      ) : null}
      {look.mustache ? <path d={`M-20,${cy + 32} Q-8,${cy + 24} 0,${cy + 30} Q8,${cy + 24} 20,${cy + 32} Q8,${cy + 34} 0,${cy + 32} Q-8,${cy + 34} -20,${cy + 32} Z`} fill={look.hair} /> : null}
      {look.beard ? (
        <path d={`M-48,${cy + 6} Q-46,${cy + 60} -20,${cy + 82} Q0,${cy + 96} 20,${cy + 82} Q46,${cy + 60} 48,${cy + 6} Q30,${cy + 44} 0,${cy + 44} Q-30,${cy + 44} -48,${cy + 6} Z`} fill={look.hair} stroke={INK2} strokeWidth={2} />
      ) : null}
      {/* mouth */}
      <Mouth2 expr={expr} open={open} cy={cy + 38} lips={look.female && !look.old} />
      {/* tears */}
      {tears || expr === "cry"
        ? [-1, 1].map((d) => {
            const k = (t * 1.2 + (d > 0 ? 0.45 : 0)) % 1;
            return <path key={d} d={`M${d * 24},${cy + 4 + k * 52} q-5,10 0,13 q5,-3 0,-13 z`} fill="#8fd0ff" stroke="#3b88c4" strokeWidth={1.6} opacity={1 - k * 0.5} />;
          })
        : null}
    </g>
  );
};

const Hair: React.FC<{ look: Look2; cy: number; swing?: number }> = ({ look, cy, swing = 0 }) => {
  const h = look.hair;
  const hl = shade(h, -0.6);
  switch (look.hairStyle) {
    case "bunHood":
      return (
        <g>
          <path d={`M-50,${cy - 34} Q-40,${cy - 70} 0,${cy - 70} Q40,${cy - 70} 50,${cy - 34} Q30,${cy - 56} 2,${cy - 52} Q-26,${cy - 56} -50,${cy - 34} Z`} fill={h} />
          <path d={`M0,${cy - 70} L0,${cy - 52}`} stroke={shade(h, -1.2)} strokeWidth={2} opacity={0.5} />
          {/* hood front rim over the hair */}
          <path d={`M-66,${cy + 40} Q-74,${cy - 86} 0,${cy - 90} Q74,${cy - 86} 66,${cy + 40}`} fill="none" stroke={INK2} strokeWidth={SW} />
        </g>
      );
    case "side":
      return (
        <g>
          <path d={`M-58,${cy - 10} Q-66,${cy - 84} 0,${cy - 86} Q64,${cy - 86} 58,${cy - 14} Q54,${cy - 44} 40,${cy - 54} Q10,${cy - 46} -14,${cy - 60} Q-40,${cy - 44} -58,${cy - 10} Z`} fill={h} stroke={INK2} strokeWidth={SW} />
          <path d={`M-30,${cy - 76} Q0,${cy - 84} 30,${cy - 70}`} stroke={hl} strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
        </g>
      );
    case "short":
      return (
        <g>
          <path d={`M-58,${cy - 12} Q-62,${cy - 82} 0,${cy - 82} Q62,${cy - 82} 58,${cy - 12} Q50,${cy - 50} 0,${cy - 56} Q-50,${cy - 50} -58,${cy - 12} Z`} fill={h} stroke={INK2} strokeWidth={SW} />
          <path d={`M-24,${cy - 72} Q0,${cy - 78} 24,${cy - 72}`} stroke={hl} strokeWidth={4} fill="none" opacity={0.45} />
        </g>
      );
    case "cap":
      return (
        <g>
          <path d={`M-58,${cy - 30} Q-56,${cy - 92} 0,${cy - 94} Q56,${cy - 92} 58,${cy - 30} Q0,${cy - 44} -58,${cy - 30} Z`} fill="#f7f5ef" stroke={INK2} strokeWidth={SW} />
          <path d={`M-52,${cy - 40} Q0,${cy - 54} 52,${cy - 40}`} stroke="#b9b2a4" strokeWidth={2} strokeDasharray="6 5" fill="none" />
          {[-30, 0, 30].map((x) => (
            <path key={x} d={`M${x - 12},${cy - 46} q12,-18 24,0`} stroke="#b9b2a4" strokeWidth={2} strokeDasharray="5 4" fill="none" />
          ))}
          <path d={`M-58,${cy - 30} Q-60,${cy - 10} -56,${cy}`} stroke={h} strokeWidth={8} />
          <path d={`M58,${cy - 30} Q60,${cy - 10} 56,${cy}`} stroke={h} strokeWidth={8} />
        </g>
      );
    case "kid":
      return (
        <g>
          <path d={`M-58,${cy - 10} Q-64,${cy - 84} 0,${cy - 84} Q64,${cy - 84} 58,${cy - 10} L48,${cy - 40} L38,${cy - 50} L24,${cy - 42} L10,${cy - 54} L-6,${cy - 44} L-22,${cy - 54} L-36,${cy - 42} L-48,${cy - 46} Z`} fill={h} stroke={INK2} strokeWidth={SW} strokeLinejoin="round" />
        </g>
      );
    case "braid":
      return (
        <g>
          <path d={`M-58,${cy} Q-64,${cy - 84} 0,${cy - 84} Q64,${cy - 84} 58,${cy} Q52,${cy - 44} 0,${cy - 56} Q-52,${cy - 44} -58,${cy} Z`} fill={h} stroke={INK2} strokeWidth={SW} />
          {[-1, 1].map((d) => (
            <g key={d} transform={`rotate(${swing}, ${d * 60}, ${cy})`}>
              {[0, 1, 2, 3].map((i) => (
                <ellipse key={i} cx={d * 60} cy={cy + 10 + i * 22} rx={11} ry={13} fill={h} stroke={INK2} strokeWidth={2} />
              ))}
              <circle cx={d * 60} cy={cy + 100} r={8} fill="#e74c3c" />
            </g>
          ))}
        </g>
      );
  }
};

const Mouth2: React.FC<{ expr: Expr2; open: number; cy: number; lips?: boolean }> = ({ expr, open, cy, lips }) => {
  const lc = lips ? "#b5524a" : "#7a3b2e";
  if (open > 0.15) {
    return (
      <g>
        <path d={`M-14,${cy} Q0,${cy - 4} 14,${cy} Q8,${cy + 6 + open * 14} 0,${cy + 7 + open * 14} Q-8,${cy + 6 + open * 14} -14,${cy} Z`} fill="#5a1f1f" stroke={INK2} strokeWidth={2.2} />
        <path d={`M-10,${cy + 1} Q0,${cy - 1} 10,${cy + 1} L9,${cy + 4} Q0,${cy + 2} -9,${cy + 4} Z`} fill="#fff" />
      </g>
    );
  }
  switch (expr) {
    case "smile":
      return <path d={`M-15,${cy - 2} Q0,${cy + 10} 15,${cy - 2}`} stroke={lc} strokeWidth={3.6} fill="none" strokeLinecap="round" />;
    case "laugh":
      return <path d={`M-18,${cy - 4} Q0,${cy + 20} 18,${cy - 4} Z`} fill="#5a1f1f" stroke={INK2} strokeWidth={2.4} />;
    case "sad":
    case "cry":
    case "worried":
      return <path d={`M-13,${cy + 5} Q0,${cy - 5} 13,${cy + 5}`} stroke={lc} strokeWidth={3.6} fill="none" strokeLinecap="round" />;
    case "angry":
      return <path d={`M-15,${cy + 3} Q0,${cy - 2} 15,${cy + 1}`} stroke={lc} strokeWidth={4.2} fill="none" strokeLinecap="round" />;
    case "shock":
      return <ellipse cx={0} cy={cy + 2} rx={8} ry={11} fill="#5a1f1f" stroke={INK2} strokeWidth={2.2} />;
    default:
      return <path d={`M-11,${cy} Q0,${cy + 4} 11,${cy}`} stroke={lc} strokeWidth={3.4} fill="none" strokeLinecap="round" />;
  }
};
