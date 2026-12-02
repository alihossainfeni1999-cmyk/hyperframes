import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { P, V3, project } from "./camera";
import { FPS, TL, bpmAt, easeOut, ramp, shotAt, window01 } from "./timeline";

const CYAN = "#46e6ff";
const YELLOW = "#ffd23f";
const FONT = "Inter, 'Inter Display', Helvetica, Arial, sans-serif";

/* ECG: P-QRS-T complex at every beat of the shared beat list. */
const ecg = (tau: number) => {
  let v = 0;
  for (const b of TL.beats) {
    const d = tau - b;
    if (d < -0.3 || d > 0.6) continue;
    v += 0.12 * Math.exp(-(((d + 0.16) / 0.035) ** 2)); // P
    v -= 0.12 * Math.exp(-(((d + 0.03) / 0.012) ** 2)); // Q
    v += 1.0 * Math.exp(-((d / 0.014) ** 2)); // R
    v -= 0.25 * Math.exp(-(((d - 0.03) / 0.014) ** 2)); // S
    v += 0.22 * Math.exp(-(((d - 0.26) / 0.06) ** 2)); // T
  }
  return v;
};

const EcgMonitor: React.FC<{ t: number; opacity: number; compact?: boolean }> = ({ t, opacity, compact }) => {
  const W = compact ? 330 : 440;
  const H = compact ? 120 : 150;
  const win = 2.6;
  let d = "";
  const N = 220;
  for (let i = 0; i <= N; i++) {
    const tau = t - win + (i / N) * win;
    const x = (i / N) * W;
    const y = H * 0.62 - ecg(tau) * H * 0.48;
    d += `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  const bpm = Math.round(bpmAt(t));
  const dropping = t > 2.2 && t < 15;
  return (
    <div style={{ position: "absolute", left: 64, top: 210, opacity, fontFamily: FONT }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14, color: "white" }}>
        <span style={{ fontSize: compact ? 26 : 30, fontWeight: 800, letterSpacing: 3, color: CYAN }}>HEART RATE</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg width={W} height={H} style={{ overflow: "visible" }}>
          <rect x={0} y={0} width={W} height={H} rx={14} fill="rgba(4,14,30,0.55)" stroke="rgba(70,230,255,0.35)" strokeWidth={2} />
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1={0} x2={W} y1={H * g} y2={H * g} stroke="rgba(70,230,255,0.10)" strokeWidth={1} />
          ))}
          <path d={d} stroke={CYAN} strokeWidth={8} fill="none" opacity={0.25} style={{ filter: "blur(4px)" }} />
          <path d={d} stroke="#c9f7ff" strokeWidth={3.2} fill="none" strokeLinejoin="round" />
        </svg>
        <div style={{ color: "white", lineHeight: 1 }}>
          <div style={{ fontSize: compact ? 70 : 92, fontWeight: 900, textShadow: "0 0 18px rgba(70,230,255,0.6)" }}>{bpm}</div>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 2, color: dropping ? YELLOW : "#9fdfff" }}>BPM {dropping ? "▼" : ""}</div>
        </div>
      </div>
    </div>
  );
};

const Label: React.FC<{ t: number; text: string; anchor: V3; from: number; to: number; side?: 1 | -1; dy?: number; pose?: (p: V3) => V3 }> = ({ t, text, anchor, from, to, side = 1, dy = -120 }) => {
  const { width, height } = useVideoConfig();
  const o = window01(t, from, to, 0.18);
  if (o <= 0) return null;
  const a = project(t, anchor, width, height);
  if (!a.visible) return null;
  const grow = easeOut(ramp(t, from, from + 0.35));
  const tw = text.length * 27 + 40;
  const lx = side > 0 ? Math.min(width - 60 - tw, Math.max(60, a.x + 170)) : Math.max(60 + tw, Math.min(width - 60, a.x - 170));
  const ly = Math.min(1080, Math.max(260, a.y + dy));
  const mx = lx;
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        <circle cx={a.x} cy={a.y} r={9} fill="none" stroke={CYAN} strokeWidth={3} />
        <circle cx={a.x} cy={a.y} r={4} fill="white" />
        <polyline
          points={`${a.x},${a.y} ${a.x + (mx - a.x) * grow * 0.5},${a.y + (ly - a.y) * grow} ${a.x + (mx - a.x) * grow},${a.y + (ly - a.y) * grow}`}
          stroke={CYAN}
          strokeWidth={3}
          fill="none"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: side > 0 ? lx + 8 : undefined,
          right: side < 0 ? width - lx + 8 : undefined,
          top: ly - 26,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 38,
          letterSpacing: 2,
          color: "white",
          textShadow: "0 2px 10px rgba(0,0,0,0.9)",
          background: "rgba(3,12,28,0.55)",
          border: `2px solid rgba(70,230,255,0.55)`,
          borderRadius: 10,
          padding: "4px 14px",
          clipPath: `inset(0 ${100 - grow * 100}% 0 0)`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

const StatDrop: React.FC<{ t: number }> = ({ t }) => {
  const o = window01(t, 11.55, 14.05, 0.2);
  if (o <= 0) return null;
  const pop = easeOut(ramp(t, 11.55, 11.9));
  return (
    <div style={{ position: "absolute", right: 70, top: 470, textAlign: "right", opacity: o, transform: `scale(${0.7 + 0.3 * pop})`, transformOrigin: "right center", fontFamily: FONT }}>
      <div style={{ fontSize: 128, fontWeight: 900, color: YELLOW, lineHeight: 1, textShadow: "0 0 30px rgba(255,210,63,0.45), 0 6px 18px rgba(0,0,0,0.9)" }}>−10–25%</div>
      <div style={{ fontSize: 34, fontWeight: 800, color: "white", letterSpacing: 3 }}>SLOWER HEARTBEAT</div>
    </div>
  );
};

const Gauges: React.FC<{ t: number }> = ({ t }) => {
  const o = window01(t, 26.95, 31.4, 0.2);
  if (o <= 0) return null;
  const o2 = 0.92 - 0.06 * ramp(t, 27, 31.4);
  const co2 = 0.35 + 0.6 * easeOut(ramp(t, 28.7, 31.2));
  const bar = (label: string, v: number, col: string, tag: string, hot: boolean) => (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", color: "white", fontSize: 34, fontWeight: 900, letterSpacing: 2 }}>
        <span>{label}</span>
        <span style={{ color: hot ? YELLOW : "#9fdfff", fontSize: 28 }}>{tag}</span>
      </div>
      <div style={{ height: 26, borderRadius: 13, background: "rgba(255,255,255,0.12)", border: "2px solid rgba(255,255,255,0.25)", overflow: "hidden" }}>
        <div style={{ width: `${v * 100}%`, height: "100%", background: col, boxShadow: `0 0 18px ${col}` }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 230, opacity: o, fontFamily: FONT, background: "rgba(3,12,28,0.55)", padding: "26px 34px 8px", borderRadius: 20, border: "2px solid rgba(70,230,255,0.35)" }}>
      {bar("OXYGEN (O₂)", o2, "#46e6ff", "STILL OK", false)}
      {bar("CARBON DIOXIDE (CO₂)", co2, "#ff4a3d", t > 28.7 ? "RISING ▲" : "", t > 28.7)}
    </div>
  );
};

const Title: React.FC<{ t: number }> = ({ t }) => {
  const o = window01(t, 36.0, 37.95, 0.2);
  if (o <= 0) return null;
  const k = easeOut(ramp(t, 36.0, 36.5));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: o, fontFamily: FONT }}>
      <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 10 * k + 4, color: CYAN }}>THE</div>
      <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 0.95, color: "white", letterSpacing: 2, textShadow: "0 0 40px rgba(70,230,255,0.45), 0 8px 24px rgba(0,0,0,0.9)", transform: `scale(${0.85 + 0.15 * k})` }}>
        MAMMALIAN
        <br />
        <span style={{ color: YELLOW }}>DIVE REFLEX</span>
      </div>
    </div>
  );
};

const Flash: React.FC<{ t: number }> = ({ t }) => {
  const cuts = [1.85, 3.75, 22.9, 28.6, 35.2, 41.1];
  let v = 0;
  for (const c of cuts) {
    const d = t - c;
    if (d >= 0 && d < 0.3) v = Math.max(v, Math.exp(-d * 14));
  }
  // dip from black on frame 0 would waste the hook: none at start
  return v > 0.01 ? <AbsoluteFill style={{ background: "#d8f7ff", opacity: v * 0.55, mixBlendMode: "screen" }} /> : null;
};

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <svg width="100%" height="100%">
      <filter id="g">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 12} />
      </filter>
      <rect width="100%" height="100%" filter="url(#g)" />
    </svg>
  </AbsoluteFill>
);

const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const o = ramp(t, 43.25, 43.6);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: o, fontFamily: FONT }}>
      <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 8, color: "white" }}>
        FACTOMIND <span style={{ color: CYAN }}>3D</span>
      </div>
    </div>
  );
};

export const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const id = shotAt(t).id;
  const ecgO = id === "B_heart" ? ramp(t, 2.25, 2.6) : id === "D2_heartdrop" ? window01(t, 10.5, 14.05, 0.2) : id === "K_wired" ? window01(t, 41.5, 43.3, 0.25) : 0;
  return (
    <AbsoluteFill>
      {ecgO > 0 ? <EcgMonitor t={t} opacity={ecgO} compact={id === "K_wired"} /> : null}
      <Label t={t} text="TRIGEMINAL NERVE" anchor={[0.033, 1.589, 0.075]} from={5.15} to={8.35} side={-1} dy={-150} />
      <Label t={t} text="BRAINSTEM" anchor={[0.0, 1.595, -0.03]} from={7.3} to={8.35} side={1} dy={-210} />
      <Label t={t} text="VAGUS NERVE" anchor={[0.028, 1.47, 0.004]} from={9.4} to={10.5} side={-1} dy={-140} />
      <Label t={t} text="VESSELS CONSTRICT" anchor={[0.255, 0.95, 0.02]} from={15.9} to={17.1} side={-1} dy={-260} />
      <Label t={t} text="BRAIN" anchor={P.brain} from={19.6} to={20.35} side={-1} dy={-90} />
      <Label t={t} text="HEART" anchor={P.heart} from={19.15} to={20.35} side={1} dy={-100} />
      <Label t={t} text="SPLEEN" anchor={P.spleen} from={20.7} to={22.9} side={-1} dy={-200} />
      <Label t={t} text="LUNGS" anchor={[0.09, 1.31, 0.05]} from={25.4} to={26.9} side={1} dy={-260} />
      <Label t={t} text="DIAPHRAGM" anchor={[0.07, 1.14, 0.075]} from={32.3} to={35.2} side={-1} dy={-330} />
      <StatDrop t={t} />
      <Gauges t={t} />
      <Title t={t} />
      {id === "F2_cells" ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: window01(t, 23.05, 24.95, 0.2), fontFamily: FONT, fontSize: 52, fontWeight: 900, color: "white", letterSpacing: 3, textShadow: "0 4px 16px rgba(0,0,0,0.9)" }}>
          + EXTRA <span style={{ color: YELLOW }}>RED BLOOD CELLS</span>
        </div>
      ) : null}
      <EndCard t={t} />
      <Flash t={t} />
      <Grain frame={frame} />
    </AbsoluteFill>
  );
};
