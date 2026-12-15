import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, spring, useVideoConfig } from "remotion";
import {
  Abs,
  Bubble,
  Card,
  Clock,
  easeInOut,
  easeOut,
  f,
  FontFaces,
  Heart,
  Kinetic,
  lerp,
  LINE,
  Motes,
  Phone,
  Puppet,
  SetBg,
  Sfx,
  Vignette,
  Void,
  W,
  XIn,
  FONT,
} from "./kit";

/* Scene boundaries (seconds) — every cue of voice.srt is covered, see QA table. */
const S = {
  s1: [0, 4.9],
  s2: [4.9, 11.75],
  s3: [11.75, 21.95],
  s4: [21.95, 28.35],
  s5a: [28.35, 30.0],
  s5b: [30.0, 34.6],
  s6: [34.6, 43.95],
  s7: [43.95, 51.3],
  s8: [51.3, 60.48],
} as const;
export const TOTAL_FRAMES = f(60.48);

const NIGHT = { name: "home-night", topColor: "rgb(46,59,78)", bottomColor: "rgb(34,48,63)" };
const DAY = { name: "home-day", topColor: "rgb(74,90,112)", bottomColor: "rgb(55,70,90)" };
const OFFICE = { name: "office", topColor: "rgb(143,163,179)", bottomColor: "rgb(107,74,46)" };

/* relative frame helper: absolute seconds -> frame inside a scene starting at `start` s */
const rel = (start: number) => (s: number) => f(s - start);

const Panel: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: 0, top, width: W, height: 960, overflow: "hidden" }}>{children}</div>
);

const Divider: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 952, width: W, height: 16, background: "#FBF6EA", borderTop: `5px solid ${LINE}`, borderBottom: `5px solid ${LINE}` }} />
);

/* ---------------- S1: hook — night, father calls at ten ---------------- */
const S1: React.FC = () => {
  const fr = useCurrentFrame();
  const r = rel(S.s1[0]);
  const focus = lerp(fr, 0, 34, 420, 800, easeInOut);
  const zoom = lerp(fr, 0, 40, 1.3, 1, easeInOut);
  const shake = fr >= r(2.67) && fr < r(4.6) ? Math.sin(fr * 2.4) * 5 : 0;
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 30%" }}>
      <SetBg {...NIGHT} scale={1.5} focusX={focus} top={240}>
        <Abs x={0} y={0} style={{ width: W, height: 1920 }}>
          {/* moon glow pulse */}
          <div
            style={{
              position: "absolute",
              left: W / 2 + (1090 - focus) * 1.5 - 160,
              top: 240 + 150 * 1.5 - 160,
              width: 320,
              height: 320,
              borderRadius: 999,
              background: "radial-gradient(circle, rgba(255,248,210,0.35), rgba(255,248,210,0) 70%)",
              opacity: 0.7 + Math.sin(fr / 14) * 0.3,
            }}
          />
        </Abs>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
          <Puppet pose="father-phone" x={W / 2 + (760 - focus) * 1.5} footY={1700} h={1180} look={[8, 0]} seed={1} />
        </div>
      </SetBg>
      <Vignette strength={0.55} />
      <Card text="প্রতি রাত ১০টা" from={r(1.55)} to={r(4.9)} />
      <Sfx text="ক্রিং ক্রিং!" from={r(2.62)} to={r(4.75)} x={W / 2 + 300} y={560} rot={10} />
    </AbsoluteFill>
  );
};

/* ---------------- S2: city office — too busy to pick up ---------------- */
const Papers: React.FC<{ from: number }> = ({ from }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (fr < from) return null;
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        if (fr - from - i * 3 < 0) return null;
        const sp = Math.min(1, spring({ frame: fr - from - i * 3, fps, config: { damping: 11, stiffness: 170 } }));
        const y = 1296 - 24 - i * 22;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 120 + (i % 2) * 10,
              top: y - (1 - sp) * 900,
              width: 230,
              height: 24,
              background: "#F4F1E8",
              border: `5px solid ${LINE}`,
              borderRadius: 4,
              transform: `rotate(${(i % 2 ? 2 : -2) * sp}deg)`,
            }}
          />
        );
      })}
    </>
  );
};

const DeskPhone: React.FC<{ x: number; y: number; ringFrom: number; ringTo: number }> = ({ x, y, ringFrom, ringTo }) => {
  const fr = useCurrentFrame();
  const ring = fr >= ringFrom && fr < ringTo;
  const jig = ring ? Math.sin(fr * 2.6) * 6 : 0;
  return (
    <Abs x={x} y={y} style={{ transform: `rotate(${jig}deg)` }}>
      <div style={{ width: 170, height: 40, background: "#22272E", border: `6px solid ${LINE}`, borderRadius: 12, boxShadow: ring ? "0 0 40px rgba(140,220,255,0.9)" : "none" }} />
    </Abs>
  );
};

const S2: React.FC = () => {
  const fr = useCurrentFrame();
  const r = rel(S.s2[0]);
  const turned = fr >= r(9.55);
  const looking = fr >= r(8.8) && fr < r(9.55);
  const tilt = turned ? Math.sin((fr - r(9.55)) / 3) * lerp(fr, r(9.55), r(10.6), 3, 0) : 0;
  return (
    <XIn>
      <SetBg {...OFFICE} scale={1920 / 720} focusX={930} top={0} occludeFromY={486}>
        <div style={{ position: "absolute", inset: 0, transform: `rotate(${tilt}deg)`, transformOrigin: "540px 1300px" }}>
          <Puppet
            pose="son-stand"
            x={560}
            footY={1810}
            h={1250}
            flip={turned}
            look={looking ? [-14, 10] : turned ? [-12, 0] : undefined}
            brows={turned ? "angry" : fr >= r(7.84) ? "worry" : "none"}
            mouth={turned ? "sad" : "none"}
            seed={2}
          />
        </div>
      </SetBg>
      <Papers from={r(7.8)} />
      <DeskPhone x={760} y={1252} ringFrom={r(8.6)} ringTo={r(11.7)} />
      <Card text="শহরের অফিস" from={r(5.75)} to={r(11.75)} />
      <Sfx text="কাজের চাপ!" from={r(7.84)} to={r(9.4)} x={250} y={1080} rot={-10} size={70} color="#FFD27A" />
      <Sfx text="ক্রিং ক্রিং" from={r(8.65)} to={r(11.7)} x={830} y={1150} rot={8} size={70} />
    </XIn>
  );
};

/* ---------------- S3: split call — "বাবা, খাইছস?" / "পরে কথা কমু" ---------------- */
const S3: React.FC = () => {
  const fr = useCurrentFrame();
  const r = rel(S.s3[0]);
  const hungUp = fr >= r(21.3);
  const dim = lerp(fr, r(21.3), r(21.8), 0, 0.5);
  return (
    <XIn>
      <Panel top={0}>
        <SetBg {...NIGHT} scale={960 / 720} focusX={820} top={0} width={W} height={960}>
          <Puppet
            pose="father-phone"
            x={430}
            footY={935}
            h={720}
            talk={[r(14.05), r(15.1)]}
            mouth={fr >= r(19.2) ? "sad" : "none"}
            brows={fr >= r(19.2) ? "worry" : "none"}
            look={fr >= r(17.0) ? [0, 14] : [10, 8]}
            lids={fr >= r(19.6) ? "half" : "auto"}
            seed={1}
          />
          <Vignette strength={0.45} />
          <div style={{ position: "absolute", inset: 0, background: `rgba(10,8,6,${dim})` }} />
        </SetBg>
      </Panel>
      <Panel top={960}>
        <SetBg {...OFFICE} scale={960 / 720} focusX={900} top={0} width={W} height={960} occludeFromY={486} tint="rgba(20,30,60,0.35)">
          <Puppet
            pose={hungUp ? "son-stand" : "son-phone"}
            x={600}
            footY={1150}
            h={960}
            talk={[r(18.4), r(19.75)]}
            brows={fr >= r(17.1) ? "angry" : "none"}
            look={fr >= r(17.1) ? [-6, -12] : [0, -8]}
            seed={2}
          />
        </SetBg>
      </Panel>
      <Divider />
      <Bubble text="বাবা, খাইছস?" from={r(14.0)} to={r(16.6)} x={720} y={70} tail={[560, 290]} width={560} name="আব্বা" />
      <Bubble text="আব্বা, পরে কথা কমু।" from={r(18.35)} to={r(21.4)} x={500} y={1010} tail={[640, 1220]} width={700} name="আমি" />
      <Sfx text="টুট্‌!" from={r(21.3)} to={r(21.95)} x={820} y={1260} size={70} />
    </XIn>
  );
};

/* ---------------- S4: one night the call never came ---------------- */
const S4: React.FC = () => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = rel(S.s4[0]);
  // minute hand sweeps 9:50 -> 10:00 and lands on "দশটা"
  const minute = lerp(fr, r(22.4), r(23.2), 300, 360, easeOut);
  const land = fr >= r(23.2) ? spring({ frame: fr - r(23.2), fps, config: { damping: 6, stiffness: 260 } }) : 0;
  const shrink = lerp(fr, r(24.9), r(25.4), 0, 1, easeInOut);
  const clockScale = (1 + 0.06 * Math.sin(land * Math.PI)) * (1 - 0.45 * shrink);
  const clockY = 720 - 380 * shrink;
  const phoneIn = spring({ frame: fr - r(25.35), fps, config: { damping: 14, stiffness: 120 } });
  const xIn = spring({ frame: fr - r(26.4), fps, config: { damping: 9, stiffness: 240 } });
  return (
    <XIn dur={12}>
      <Void />
      <Abs x={W / 2} y={clockY} style={{ transform: `translate(-50%,-50%) scale(${clockScale})` }}>
        <Clock r={300} minuteAngle={minute} hourAngle={295 + (minute - 300) / 12} />
      </Abs>
      <Card text="একদিন, রাত ১০টা" from={r(22.4)} to={r(28.35)} y={90} />
      <Sfx text="টিক… টিক…" from={r(22.45)} to={r(24.9)} x={W / 2} y={1180} rot={-4} size={74} />
      {fr >= r(25.3) ? (
        <Abs x={W / 2} y={1200 + (1 - phoneIn) * 900} style={{ transform: "translate(-50%,-50%)" }}>
          <Phone
            w={300}
            screen={
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#8A97A3", fontFamily: FONT, fontWeight: 700, fontSize: 40, textAlign: "center", gap: 20 }}>
                <div style={{ fontSize: 76, color: "#C9D2DA" }}>১০:০০</div>
                <div>কোনো কল নাই</div>
              </div>
            }
          />
          {fr >= r(26.4) ? (
            <svg width={420} height={420} style={{ position: "absolute", left: -60, top: 90, transform: `scale(${xIn})` }}>
              <path d="M60 60 L360 360 M360 60 L60 360" stroke="#C8382E" strokeWidth={46} strokeLinecap="round" />
            </svg>
          ) : null}
        </Abs>
      ) : null}
      <Kinetic
        words={[
          { w: "কিন্তু", at: r(25.03) },
          { w: "ফোনটা", at: r(25.42) },
          { w: "আর", at: r(25.89) },
          { w: "আসলো", at: r(26.04) },
          { w: "না", at: r(26.42) },
        ]}
        y={1690}
        until={r(28.35)}
        highlight={4}
      />
    </XIn>
  );
};

/* ---------------- S5a: incoming call from chacha ---------------- */
const S5a: React.FC = () => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = rel(S.s5a[0]);
  const pop = spring({ frame: fr, fps, config: { damping: 12, stiffness: 160 } });
  const buzz = Math.sin(fr * 2.7) * 7;
  return (
    <AbsoluteFill>
      <Void glow="#3B3048" />
      <Abs x={W / 2} y={960} style={{ transform: `translate(-50%,-50%) scale(${pop}) rotate(${buzz * 0.4}deg) translateX(${buzz}px)` }}>
        <Phone
          w={420}
          glow
          screen={
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", paddingTop: 70, fontFamily: FONT, color: "#fff", gap: 10 }}>
              <div style={{ width: 170, height: 170, borderRadius: 999, background: "#B9C7A6", overflow: "hidden", border: "6px solid #fff", position: "relative" }}>
                <div style={{ position: "absolute", left: -55, top: -8, width: 280, height: 420, transform: "scale(0.94)", transformOrigin: "0 0" }}>
                  <img src={staticFile("chars/chacha-stand.png")} style={{ width: 280, height: 420 }} />
                </div>
              </div>
              <div style={{ fontSize: 66, fontWeight: 700 }}>চাচা</div>
              <div style={{ fontSize: 38, color: "#B8C4CE" }}>কল আসছে…</div>
              <div style={{ flex: 1 }} />
              <div style={{ display: "flex", gap: 110, marginBottom: 70 }}>
                <div style={{ width: 100, height: 100, borderRadius: 99, background: "#D9443A" }} />
                <div style={{ width: 100, height: 100, borderRadius: 99, background: "#3FB56A", transform: `scale(${1 + Math.abs(Math.sin(fr / 4)) * 0.12})` }} />
              </div>
            </div>
          }
        />
      </Abs>
      <Sfx text="ক্রিং ক্রিং!" from={2} to={r(30.0)} x={W / 2} y={330} rot={-6} />
      <Card text="রাত ১১টা" from={r(28.7)} to={r(30.0)} y={1640} size={52} />
    </AbsoluteFill>
  );
};

/* ---------------- S5b: chacha's news, son shocked ---------------- */
const S5b: React.FC = () => {
  const fr = useCurrentFrame();
  const r = rel(S.s5b[0]);
  const push = lerp(fr, 0, f(4.6), 1, 1.08);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 45%" }}>
        <SetBg {...OFFICE} scale={1920 / 720} focusX={930} top={0} occludeFromY={486} tint="rgba(12,20,48,0.5)">
          <Puppet pose="son-phone" x={540} footY={1820} h={1260} mouth="open" brows="raise" look={[0, -2]} seed={2} />
        </SetBg>
        <Vignette strength={0.6} />
      </AbsoluteFill>
      {/* chacha inset (who is on the other end of the line) */}
      <Abs x={50} y={80} style={{ width: 300, height: 300, borderRadius: 999, overflow: "hidden", border: `8px solid #FBF6EA`, boxShadow: `0 0 0 6px ${LINE}`, background: "#9FB98A" }}>
        <div style={{ position: "absolute", left: -10, top: 8 }}>
          <div style={{ position: "relative", width: 320, height: 480 }}>
            <Puppet pose="chacha-stand" x={160} footY={480} h={480} talk={[r(30.1), r(32.95)]} brows="worry" bob={false} seed={3} />
          </div>
        </div>
      </Abs>
      <Bubble
        text="তোর আব্বার শরীর ভালো না, তাড়াতাড়ি বাড়ি আয়।"
        from={r(30.05)}
        to={r(34.6)}
        x={640}
        y={120}
        tail={[320, 260]}
        width={680}
        size={54}
        name="চাচা"
      />
      <Sfx text="ধক্‌!" from={r(31.4)} to={r(32.6)} x={860} y={720} rot={10} size={90} color="#FF9A8A" />
    </AbsoluteFill>
  );
};

/* ---------------- S6: home — father sick in bed ---------------- */
const S6: React.FC = () => {
  const fr = useCurrentFrame();
  const r = rel(S.s6[0]);
  const close = fr >= r(39.25);
  const walkT = lerp(fr, r(34.95), r(36.2), 0, 1, easeOut);
  const sonX = 1280 - walkT * 470;
  const bob = walkT > 0 && walkT < 1 ? Math.abs(Math.sin(fr / 2.6)) * -14 : 0;
  const camScale = close ? lerp(fr, r(39.25), r(43.95), 1.25, 1.3) : lerp(fr, r(36.0), r(39.25), 1, 1.05);
  const origin = close ? "18% 52%" : "45% 55%";
  // set geometry: scale 1.2, top 300, focus 480 (bed fully in frame, son on the right)
  const sc = 1.25;
  const top = 450;
  const focus = 432;
  const sx = (x: number) => W / 2 + (x - focus) * sc;
  const sy = (y: number) => top + y * sc;
  const fh = 675; // father lying: head on pillow (left), feet at the bed end
  return (
    <XIn>
      <AbsoluteFill style={{ transform: `scale(${camScale})`, transformOrigin: origin }}>
        <SetBg {...DAY} scale={sc} focusX={focus} top={top}>
          <img src={staticFile("sets/bed.png")} style={{ position: "absolute", left: sx(58), top: sy(384), width: 601 * sc, height: 172 * sc }} />
          <Puppet
            pose="father-stand"
            x={sx(152) + 250 * (fh / 900)}
            footY={sy(462) + fh / 2}
            h={fh}
            rotate={-90}
            lids="half"
            look={[0, 0]}
            talk={[r(40.9), r(42.2)]}
            mouth={fr >= r(42.2) ? "smile" : "none"}
            bob={false}
            seed={1}
          />
          <Puppet
            pose={close ? "son-chest" : "son-stand"}
            x={sonX}
            footY={1390 + bob}
            h={800}
            look={walkT >= 1 ? [-14, 8] : [-12, 0]}
            brows={walkT >= 1 ? "worry" : "none"}
            mouth={walkT >= 1 ? "sad" : "none"}
            tears={fr >= r(42.3)}
            seed={2}
          />
        </SetBg>
        <Motes n={22} area={[0, 300, W, 900]} />
      </AbsoluteFill>
      <Vignette strength={0.4} />
      <Card text="গ্রামের বাড়ি" from={r(34.95)} to={r(39.2)} />
      <Bubble text="বাবা, খাইছস?" from={r(40.85)} to={r(43.95)} x={600} y={420} tail={[370, 930]} width={560} name="আব্বা" />
    </XIn>
  );
};

/* ---------------- S7: giant-head realisation ---------------- */
const S7: React.FC = () => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = rel(S.s7[0]);
  const push = lerp(fr, 0, f(7.3), 1, 1.1);
  const thought = fr >= r(45.4) ? spring({ frame: fr - r(45.4), fps, config: { damping: 13, stiffness: 140 } }) : 0;
  const heart = fr >= r(48.35) ? spring({ frame: fr - r(48.35), fps, config: { damping: 7, stiffness: 200 } }) : 0;
  const pulse = 1 + Math.sin(fr / 5) * 0.05 * heart;
  return (
    <XIn dur={12}>
      <SetBg {...DAY} scale={2.4} focusX={600} top={-120} blur={14} tint="rgba(40,24,12,0.35)" />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 60%" }}>
        <Puppet pose="son-stand" x={W / 2} footY={3094} h={2500} lids="half" brows="worry" mouth="sad" tears look={[0, 6]} seed={2} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 50% 55%, rgba(255,215,150,0.18), rgba(20,10,4,0.65) 100%)" }} />
      {/* thought bubble with the memory */}
      {thought > 0 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1920, opacity: thought, transform: `scale(${0.7 + 0.3 * thought})`, transformOrigin: "800px 640px" }}>
          <div style={{ position: "absolute", left: 790, top: 600, width: 46, height: 46, borderRadius: 99, background: "#FBF6EA", border: `6px solid ${LINE}` }} />
          <div style={{ position: "absolute", left: 830, top: 520, width: 70, height: 70, borderRadius: 99, background: "#FBF6EA", border: `6px solid ${LINE}` }} />
          <div style={{ position: "absolute", left: 300, top: 90, width: 700, height: 420, borderRadius: 210, background: "#FBF6EA", border: `7px solid ${LINE}`, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 40, top: 40, width: 260, height: 390, overflow: "hidden" }}>
              <div style={{ position: "relative", width: 260, height: 390 }}>
                <Puppet pose="father-phone" x={130} footY={540} h={540} mouth="smile" bob={false} seed={1} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 300, top: 120, width: 360, fontFamily: FONT, fontWeight: 700, fontSize: 64, color: "#16110D", lineHeight: 1.25 }}>
              “বাবা,
              <br />
              খাইছস?”
            </div>
          </div>
        </div>
      ) : null}
      {heart > 0 ? (
        <Abs x={W / 2} y={1790} style={{ transform: `translate(-50%,-50%) scale(${heart * pulse})`, display: "flex", alignItems: "center", gap: 18 }}>
          <Heart size={120} />
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 96, color: "#FFCB52", WebkitTextStroke: "10px #1A120C", paintOrder: "stroke fill" }}>ভালোবাসা</span>
        </Abs>
      ) : null}
    </XIn>
  );
};

/* ---------------- S8: bookend — now I call him; slow fade, শেষ ---------------- */
const S8: React.FC = () => {
  const fr = useCurrentFrame();
  const r = rel(S.s8[0]);
  const answered = fr >= r(55.6);
  const fade = lerp(fr, r(56.9), r(58.9), 0, 1, easeInOut);
  const push = lerp(fr, r(55.2), r(58.9), 1, 1.12, easeInOut);
  const endCard = lerp(fr, r(59.0), r(59.6), 0, 1);
  return (
    <XIn dur={12}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 50%" }}>
        <Panel top={0}>
          <SetBg {...OFFICE} scale={960 / 720} focusX={900} top={0} width={W} height={960} occludeFromY={486} tint="rgba(12,20,48,0.45)">
            <Puppet pose="son-phone" x={560} footY={1150} h={960} mouth={answered ? "smile" : "none"} look={[0, 12]} seed={2} />
          </SetBg>
        </Panel>
        <Panel top={960}>
          <SetBg {...NIGHT} scale={960 / 720} focusX={600} top={0} width={W} height={960}>
            <div style={{ position: "absolute", left: 120, top: 330, width: 300, height: 300, borderRadius: 999, background: "radial-gradient(circle, rgba(255,214,140,0.35), rgba(255,214,140,0) 70%)" }} />
            <Puppet
              pose={answered ? "father-phone" : "father-stand"}
              x={620}
              footY={935}
              h={720}
              mouth={answered ? "smile" : "none"}
              look={answered ? [0, -12] : [-16, -6]}
              seed={1}
            />
            <Vignette strength={0.45} />
          </SetBg>
        </Panel>
        <Divider />
        <Sfx text="ক্রিং ক্রিং!" from={r(55.15)} to={r(56.5)} x={850} y={1260} rot={8} size={74} />
      </AbsoluteFill>
      <Card text="এখন" from={r(51.75)} to={r(55.0)} y={890} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", opacity: endCard }}>
        <div style={{ background: "#FBF6EA", border: `6px solid ${LINE}`, borderRadius: 24, padding: "4px 70px", fontFamily: FONT, fontWeight: 700, fontSize: 90, color: "#16110D" }}>শেষ</div>
      </AbsoluteFill>
    </XIn>
  );
};

const seq = (k: keyof typeof S) => ({ from: f(S[k][0]), durationInFrames: f(S[k][1]) - f(S[k][0]) });

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <FontFaces />
    <Sequence {...seq("s1")}><S1 /></Sequence>
    <Sequence {...seq("s2")}><S2 /></Sequence>
    <Sequence {...seq("s3")}><S3 /></Sequence>
    <Sequence {...seq("s4")}><S4 /></Sequence>
    <Sequence {...seq("s5a")}><S5a /></Sequence>
    <Sequence {...seq("s5b")}><S5b /></Sequence>
    <Sequence {...seq("s6")}><S6 /></Sequence>
    <Sequence {...seq("s7")}><S7 /></Sequence>
    <Sequence {...seq("s8")}><S8 /></Sequence>

    <Audio src={staticFile("audio/voice.wav")} />
    {/* SFX only where SFX-text appears (no background music, per style rule) */}
    <Sequence from={f(2.62)} durationInFrames={f(2.0)}><Audio src={staticFile("audio/ring.wav")} volume={0.5} /></Sequence>
    <Sequence from={f(8.65)} durationInFrames={f(2.0)}><Audio src={staticFile("audio/ring.wav")} volume={0.35} /></Sequence>
    {[22.45, 22.95, 23.45, 23.95, 24.45].map((t) => (
      <Sequence key={t} from={f(t)} durationInFrames={6}><Audio src={staticFile("audio/tick.wav")} volume={0.6} /></Sequence>
    ))}
    <Sequence from={f(28.4)} durationInFrames={f(1.6)}><Audio src={staticFile("audio/ring.wav")} volume={0.5} /></Sequence>
    <Sequence from={f(55.15)} durationInFrames={f(1.4)}><Audio src={staticFile("audio/ring.wav")} volume={0.4} /></Sequence>
  </AbsoluteFill>
);
