import React from "react";
import { AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { Person2, PatternDefs, moveAlong } from "./CharacterV2";
import { Courtyard2, Vignette2 } from "./SetsV2";

/** 8 s motion test: walk-in with eased stop, talk gestures, arm-pose blends, hop, run. */
export const MotionDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const rafiq = moveAlong(t, 0.2, 2.8, -160, 760);
  const boy = moveAlong(t, 3.4, 6.4, 2050, -150, 120);
  const camX = interpolate(t, [0, 3, 8], [-120, 0, 40], { easing: Easing.inOut(Easing.quad), extrapolateRight: "clamp" });
  const z = interpolate(t, [0, 8], [1.02, 1.08]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <PatternDefs />
        <g transform={`translate(${960 + camX},700) scale(${z}) translate(-960,-700)`}>
          <Courtyard2 t={t}>
            <Person2 kind="girl" x={420} y={1010} t={t} expr="laugh" seed={3} hop={t > 5.6} arm={[{ t: 0, pose: "down" }, { t: 5.5, pose: "wave" }]} />
            <Person2
              kind="rafiq"
              x={rafiq.x}
              y={995}
              t={t}
              walk={rafiq.walk}
              facing={1}
              expr={t < 3 ? "smile" : t < 5.6 ? "neutral" : "laugh"}
              talking={t > 3.1 && t < 5.5}
              arm={[{ t: 0, pose: "down" }, { t: 5.6, pose: "point" }, { t: 7, pose: "down" }]}
              armL={[{ t: 0, pose: "bag" }]}
              seed={4}
            />
            <Person2
              kind="mother"
              x={1080}
              y={990}
              t={t}
              facing={-1}
              expr={t < 5.6 ? "smile" : "laugh"}
              talking={t > 5.8 && t < 7.4}
              arm={[{ t: 0, pose: "down" }, { t: 5.8, pose: "chin" }]}
              seed={2}
            />
            <Person2
              kind="bhabi"
              x={1330}
              y={990}
              t={t}
              facing={-1}
              expr={t < 4.2 ? "neutral" : "angry"}
              arm={[{ t: 0, pose: "down" }, { t: 1.6, pose: "hips" }, { t: 4.2, pose: "point" }, { t: 6.2, pose: "hips" }]}
              armL={[{ t: 0, pose: "down" }, { t: 1.8, pose: "hips" }]}
              talking={t > 4.3 && t < 5.4}
              seed={5}
            />
            <Person2 kind="boy" x={boy.x} y={1040} t={t} walk={boy.walk === null ? null : boy.walk * 1.4} facing={boy.facing} expr="laugh" seed={7} />
          </Courtyard2>
        </g>
        <Vignette2 />
      </svg>
    </AbsoluteFill>
  );
};
