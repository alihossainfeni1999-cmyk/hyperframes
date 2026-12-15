import React from "react";

export const INK = "#3b2a22";

export type Kind = "mother" | "rafiq" | "brother" | "bhabi" | "boyRafiq" | "boyBrother";
export type Expr = "neutral" | "smile" | "sad" | "angry" | "cry" | "shock" | "worried";
export type Arm = "down" | "wave" | "scatter" | "point" | "phone" | "hold" | "feed" | "hips" | "reach" | "bag" | "helmet";

type Look = {
  skin: string;
  shirt: string;
  sari?: string;
  sariBorder?: string;
  hood?: string;
  hair: string;
  old?: boolean;
  female?: boolean;
  scale: number;
};

export const LOOKS: Record<Kind, Look> = {
  mother: { skin: "#e8b48a", shirt: "#f4f1ea", sari: "#f4f1ea", sariBorder: "#7a4fa0", hood: "#f4f1ea", hair: "#bdb6ad", old: true, female: true, scale: 0.97 },
  bhabi: { skin: "#eab78f", shirt: "#7d4c9e", sari: "#7d4c9e", sariBorder: "#e8b13c", hood: "#7d4c9e", hair: "#1f1715", female: true, scale: 1 },
  rafiq: { skin: "#d9a17a", shirt: "#c0392b", hair: "#1f1715", scale: 1.04 },
  brother: { skin: "#d7a07b", shirt: "#2f6fa6", hair: "#1f1715", scale: 1.08 },
  boyRafiq: { skin: "#d9a17a", shirt: "#c0392b", hair: "#1f1715", scale: 0.62 },
  boyBrother: { skin: "#d7a07b", shirt: "#2f6fa6", hair: "#1f1715", scale: 0.7 },
};

/**
 * Flat 2D cartoon person. Origin = point between the feet. `t` = seconds (drives blink/talk/idle).
 */
export const Person: React.FC<{
  kind: Kind;
  x: number;
  y: number;
  t: number;
  size?: number;
  facing?: 1 | -1;
  expr?: Expr;
  talking?: boolean;
  arm?: Arm;
  armL?: Arm;
  walk?: number | null; // walk phase in cycles, null = standing
  jewelry?: boolean;
  helmet?: boolean;
  tears?: boolean;
  hideLegs?: boolean;
  headTilt?: number;
  seed?: number;
}> = ({ kind, x, y, t, size = 1, facing = 1, expr = "neutral", talking = false, arm = "down", armL, walk = null, jewelry, helmet, tears, hideLegs, headTilt = 0, seed = 0 }) => {
  const L = LOOKS[kind];
  const s = L.scale * size;
  const ph = walk === null ? 0 : walk * Math.PI * 2;
  const bob = walk === null ? Math.sin(t * 2 + seed) * 1.5 : -Math.abs(Math.sin(ph)) * 8;
  const legSwing = walk === null ? 0 : Math.sin(ph) * 16;

  return (
    <g transform={`translate(${x},${y}) scale(${s * facing},${s})`}>
      {/* shadow */}
      <ellipse cx={0} cy={4} rx={70} ry={12} fill="rgba(60,40,20,0.22)" />
      <g transform={`translate(0,${bob})`}>
        {/* legs */}
        {!hideLegs ? (
          L.female ? (
            <g>
              <ellipse cx={-18 + legSwing * 0.4} cy={-4} rx={16} ry={7} fill="#c98e6a" stroke={INK} strokeWidth={3} />
              <ellipse cx={18 - legSwing * 0.4} cy={-4} rx={16} ry={7} fill="#c98e6a" stroke={INK} strokeWidth={3} />
            </g>
          ) : (
            <g stroke={INK} strokeLinecap="round">
              <line x1={-14} y1={-150} x2={-16 + legSwing} y2={-6} strokeWidth={9} />
              <line x1={14} y1={-150} x2={16 - legSwing} y2={-6} strokeWidth={9} />
              <ellipse cx={-22 + legSwing} cy={-4} rx={17} ry={7} fill="#2a1d18" strokeWidth={0} />
              <ellipse cx={22 - legSwing} cy={-4} rx={17} ry={7} fill="#2a1d18" strokeWidth={0} />
            </g>
          )
        ) : null}
        {/* body */}
        {L.female ? (
          <g>
            <path d="M-46,-292 Q0,-305 46,-292 L66,-12 Q0,0 -66,-12 Z" fill={L.sari} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M-64,-40 Q0,-28 64,-40 L66,-12 Q0,0 -66,-12 Z" fill={L.sariBorder} stroke={INK} strokeWidth={3} />
            <path d="M-44,-290 L46,-180 L52,-150 L-40,-262 Z" fill={L.sariBorder} opacity={0.85} />
            {jewelry ? (
              <path d="M-26,-292 Q0,-252 26,-292" fill="none" stroke="#f2b632" strokeWidth={9} strokeLinecap="round" />
            ) : null}
          </g>
        ) : (
          <g>
            <path d="M-50,-292 Q0,-304 50,-292 L56,-150 Q0,-140 -56,-150 Z" fill={L.shirt} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M-14,-296 L0,-272 L14,-296" fill="none" stroke={INK} strokeWidth={3} />
            {[-250, -222, -194].map((yy) => (
              <circle key={yy} cx={0} cy={yy} r={3} fill={INK} />
            ))}
          </g>
        )}
        {/* arms */}
        <ArmPath side={1} pose={arm} t={t} skin={L.skin} sleeve={L.female ? L.sari! : L.shirt} walk={walk} />
        <ArmPath side={-1} pose={armL ?? (arm === "scatter" || arm === "point" || arm === "phone" || arm === "feed" || arm === "wave" || arm === "reach" || arm === "helmet" ? "down" : arm)} t={t} skin={L.skin} sleeve={L.female ? L.sari! : L.shirt} walk={walk} />
        {/* head */}
        <g transform={`rotate(${headTilt}, 0, -300)`}>
          <Head look={L} t={t} expr={expr} talking={talking} tears={tears} helmet={helmet} seed={seed} kind={kind} />
        </g>
      </g>
    </g>
  );
};

const ArmPath: React.FC<{ side: 1 | -1; pose: Arm; t: number; skin: string; sleeve: string; walk: number | null }> = ({ side, pose, t, skin, walk }) => {
  const sx = 46 * side;
  const sy = -282;
  let ex = 60 * side;
  let ey = -225;
  let hx = 58 * side;
  let hy = -165;
  if (walk !== null && pose === "down") {
    const sw = Math.sin(walk * Math.PI * 2) * 22 * side;
    hx += sw;
    ex += sw * 0.5;
  }
  switch (pose) {
    case "wave": {
      const w = Math.sin(t * 9) * 18;
      ex = 92 * side; ey = -300; hx = (100 + w) * side; hy = -390;
      break;
    }
    case "scatter": {
      const k = (Math.sin(t * 5) + 1) / 2;
      ex = 88 * side; ey = -250; hx = (120 + 20 * k) * side; hy = -240 + 25 * k;
      break;
    }
    case "point":
      ex = 100 * side; ey = -270; hx = 160 * side; hy = -282;
      break;
    case "reach":
      ex = 95 * side; ey = -250; hx = 150 * side; hy = -236;
      break;
    case "phone":
      ex = 70 * side; ey = -250; hx = 52 * side; hy = -346;
      break;
    case "hold":
      ex = 70 * side; ey = -230; hx = 36 * side; hy = -205;
      break;
    case "feed":
      ex = 100 * side; ey = -268; hx = (150 + Math.sin(t * 2.4) * 10) * side; hy = -330;
      break;
    case "hips":
      ex = 88 * side; ey = -238; hx = 50 * side; hy = -190;
      break;
    case "bag":
      ex = 66 * side; ey = -225; hx = 66 * side; hy = -170;
      break;
    case "helmet":
      ex = 88 * side; ey = -300; hx = 60 * side; hy = -400;
      break;
  }
  return (
    <g>
      <path d={`M${sx},${sy} Q${ex},${ey} ${hx},${hy}`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d={`M${sx},${sy} Q${ex},${ey} ${hx},${hy}`} fill="none" stroke={skin} strokeWidth={8} strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={11} fill={skin} stroke={INK} strokeWidth={3} />
      {pose === "phone" ? <rect x={hx - 10} y={hy - 34} width={20} height={40} rx={4} fill="#222" stroke={INK} strokeWidth={2} /> : null}
      {pose === "bag" ? (
        <g>
          <rect x={hx - 34} y={hy + 6} width={68} height={58} rx={8} fill="#6b4a2f" stroke={INK} strokeWidth={4} />
          <path d={`M${hx - 14},${hy + 8} Q${hx},${hy - 10} ${hx + 14},${hy + 8}`} fill="none" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {pose === "feed" ? <ellipse cx={hx + 10 * side} cy={hy - 4} rx={13} ry={9} fill="#fbf6e8" stroke={INK} strokeWidth={2} /> : null}
    </g>
  );
};

const Head: React.FC<{ look: Look; t: number; expr: Expr; talking: boolean; tears?: boolean; helmet?: boolean; seed: number; kind: Kind }> = ({ look, t, expr, talking, tears, helmet, seed, kind }) => {
  const cy = -378;
  // blink every ~3.3s for 0.12s
  const bt = (t + seed * 0.7) % 3.3;
  const blink = bt < 0.12 ? 0.12 : 1;
  const mouthOpen = talking ? (Math.sin(t * 22) * 0.5 + 0.5) * (0.6 + 0.4 * Math.sin(t * 7)) : 0;
  const browIn = expr === "sad" || expr === "cry" || expr === "worried" ? -8 : expr === "angry" ? 9 : 0;
  const eyeRy = (expr === "shock" ? 17 : expr === "angry" ? 10 : 13) * blink;
  return (
    <g>
      {/* neck */}
      <rect x={-14} y={-312} width={28} height={26} fill={look.skin} stroke={INK} strokeWidth={3} />
      {/* hood back (women) */}
      {look.female ? <ellipse cx={0} cy={cy + 6} rx={96} ry={104} fill={look.hood} stroke={INK} strokeWidth={4} /> : null}
      {!look.female ? (
        <g>
          <ellipse cx={-78} cy={cy + 4} rx={12} ry={18} fill={look.skin} stroke={INK} strokeWidth={3} />
          <ellipse cx={78} cy={cy + 4} rx={12} ry={18} fill={look.skin} stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {/* face */}
      <ellipse cx={0} cy={cy} rx={78} ry={84} fill={look.skin} stroke={INK} strokeWidth={4} />
      {/* hair */}
      {look.female ? (
        <path d={`M-62,${cy - 40} Q0,${cy - 92} 62,${cy - 40} Q30,${cy - 66} 0,${cy - 62} Q-30,${cy - 66} -62,${cy - 40} Z`} fill={look.hair} />
      ) : (
        <path d={`M-80,${cy + 2} Q-86,${cy - 90} 0,${cy - 90} Q86,${cy - 90} 80,${cy + 2} Q70,${cy - 44} 30,${cy - 52} Q-10,${cy - 40} -40,${cy - 50} Q-70,${cy - 40} -80,${cy + 2} Z`} fill={look.hair} stroke={INK} strokeWidth={3} />
      )}
      {/* hood front rim */}
      {look.female ? <path d={`M-80,${cy + 60} Q-92,${cy - 96} 0,${cy - 98} Q92,${cy - 96} 80,${cy + 60}`} fill="none" stroke={INK} strokeWidth={4} /> : null}
      {helmet ? (
        <g>
          <path d={`M-84,${cy - 20} Q-84,${cy - 104} 0,${cy - 106} Q84,${cy - 104} 84,${cy - 20} Z`} fill="#f4c430" stroke={INK} strokeWidth={4} />
          <rect x={-96} y={cy - 26} width={192} height={14} rx={7} fill="#e0aa1c" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {/* wrinkles (old) */}
      {look.old ? (
        <g stroke="#b9805e" strokeWidth={3} fill="none" strokeLinecap="round">
          <path d={`M-30,${cy - 44} Q0,${cy - 50} 30,${cy - 44}`} />
          <path d={`M-22,${cy - 34} Q0,${cy - 38} 22,${cy - 34}`} />
          <path d={`M-58,${cy + 18} Q-52,${cy + 26} -46,${cy + 22}`} />
          <path d={`M58,${cy + 18} Q52,${cy + 26} 46,${cy + 22}`} />
        </g>
      ) : null}
      {/* eyes */}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <ellipse cx={28 * sd} cy={cy - 4} rx={17} ry={eyeRy} fill="#fff" stroke={INK} strokeWidth={3} />
          {blink > 0.5 ? <circle cx={28 * sd + 2} cy={cy - 3} r={expr === "shock" ? 5 : 7.5} fill="#1d1512" /> : null}
          {look.female && !look.old ? <path d={`M${28 * sd - 16 * sd},${cy - 12} l${-8 * sd},-8`} stroke={INK} strokeWidth={3} /> : null}
          <line
            x1={10 * sd}
            y1={cy - 28 + (sd === 1 ? browIn : browIn) * 0 + browIn * 0.5 * 1}
            x2={44 * sd}
            y2={cy - 30 - browIn}
            stroke={look.old ? "#8d8378" : INK}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </g>
      ))}
      {/* nose */}
      <path d={`M-4,${cy + 6} Q8,${cy + 22} -6,${cy + 26}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      {kind === "bhabi" ? <circle cx={0} cy={cy - 30} r={4} fill="#c0392b" /> : null}
      {look.female ? (
        <g opacity={0.35}>
          <circle cx={-46} cy={cy + 26} r={12} fill="#e07a6a" />
          <circle cx={46} cy={cy + 26} r={12} fill="#e07a6a" />
        </g>
      ) : null}
      {/* mouth */}
      <Mouth expr={expr} open={mouthOpen} cy={cy + 46} />
      {/* tears */}
      {tears || expr === "cry"
        ? [-1, 1].map((sd) => {
            const k = (t * 1.3 + (sd > 0 ? 0.5 : 0)) % 1;
            return <path key={sd} d={`M${30 * sd},${cy + 12 + k * 60} q-6,12 0,16 q6,-4 0,-16 z`} fill="#6ec3ff" stroke="#2f7fb8" strokeWidth={2} opacity={1 - k * 0.6} />;
          })
        : null}
    </g>
  );
};

const Mouth: React.FC<{ expr: Expr; open: number; cy: number }> = ({ expr, open, cy }) => {
  if (open > 0.15) {
    return <ellipse cx={0} cy={cy} rx={14 + open * 4} ry={4 + open * 12} fill="#6b2020" stroke={INK} strokeWidth={3} />;
  }
  switch (expr) {
    case "smile":
      return <path d={`M-20,${cy - 4} Q0,${cy + 14} 20,${cy - 4}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
    case "sad":
    case "cry":
    case "worried":
      return <path d={`M-16,${cy + 6} Q0,${cy - 6} 16,${cy + 6}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
    case "angry":
      return <path d={`M-18,${cy + 4} L18,${cy}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
    case "shock":
      return <ellipse cx={0} cy={cy} rx={10} ry={13} fill="#6b2020" stroke={INK} strokeWidth={3} />;
    default:
      return <path d={`M-12,${cy} Q0,${cy + 5} 12,${cy}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
  }
};

/** Speech bubble with Bangla text and a tail pointing at (tx, ty). */
export const Bubble: React.FC<{ x: number; y: number; w: number; text: string; tx: number; ty: number; pop: number; size?: number }> = ({ x, y, w, text, tx, ty, pop, size = 46 }) => {
  if (pop <= 0) return null;
  const lines = Math.ceil((text.length * size * 0.5) / (w - 70));
  const h = lines * size * 1.45 + 46;
  const cx = x + w / 2;
  const by = y + h;
  return (
    <g transform={`translate(${cx},${by}) scale(${0.6 + 0.4 * pop}) translate(${-cx},${-by})`} opacity={Math.min(1, pop * 1.5)}>
      <path d={`M${cx - 26},${by - 4} L${tx},${ty} L${cx + 22},${by - 4} Z`} fill="#fffdf6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={x} y={y} width={w} height={h} rx={34} fill="#fffdf6" stroke={INK} strokeWidth={4} />
      <rect x={cx - 24} y={by - 10} width={48} height={12} fill="#fffdf6" />
      <foreignObject x={x + 28} y={y + 16} width={w - 56} height={h - 24}>
        <div
          style={{
            fontFamily: "'Hind Siliguri', sans-serif",
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1.4,
            color: "#2a1d18",
            textAlign: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
          }}
        >
          {text}
        </div>
      </foreignObject>
    </g>
  );
};
