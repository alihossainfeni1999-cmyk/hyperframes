import {blendExpr, Expr, E0, RAFIQ_EXPR as RE, MOTHER_EXPR as ME} from './expressions';
import type {Pose, ArmPose} from './rig';
import {keys, easeInOut, easeOut, wobble, blink, clamp, Key} from '../animations/ease';
import lip from '../lipsync.json';

type LS = {visemes: number[]; open: number[]};
const LIP = lip as unknown as Record<string, LS>;

/** Expression timeline: [time, expression] — cross-fades into each state. */
export const exprAt = (t: number, list: [number, Expr][]): Expr => {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    if (t <= list[i][0]) {
      const [t0, a] = list[i - 1], [t1, b] = list[i];
      return blendExpr(a, b, easeInOut((t - t0) / (t1 - t0 || 1)));
    }
  }
  return list[list.length - 1][1];
};

const arm = (t: number, a1: Key[], a2: Key[], grip?: Key[], hold: 'phone' | 'none' = 'none', tap?: Key[]): ArmPose => ({
  a1: keys(a1, t), a2: keys(a2, t), grip: grip ? keys(grip, t) : 0.25, tap: tap ? keys(tap, t) : 0, hold,
});

export const tearRun = (t: number, t0: number, dur: number) => (t >= t0 && t < t0 + dur ? (t - t0) / dur : 0);

export const mouthAt = (who: 'narrator' | 'rafiq' | 'mother' | 'rafiq_whisper', frame: number) => {
  const l = LIP[who];
  const f = Math.min(frame, l.visemes.length - 1);
  return {viseme: l.visemes[f], mouth: l.open[f]};
};

/* ============================ RAFIQ ============================ */
export function rafiqPose(t: number, frame: number): Pose {
  const speak = mouthAt('rafiq', frame);
  const whisper = mouthAt('rafiq_whisper', frame);
  const talking = t >= 7.6 && t < 15.2;
  const whisp = t >= 43.1 && t < 47.2;

  const expr = exprAt(t, [
    [0, RE.exhausted], [2.0, RE.exhausted], [3.2, RE.suppressedSad], [6.2, RE.exhausted], [7.0, RE.exhausted],
    [7.75, RE.forcedHappy], [14.9, RE.forcedHappy], [15.6, RE.exhausted], [16.4, RE.exhausted],
    // scene 5 – climax
    [37.5, RE.exhausted], [38.2, RE.naturalSmile], [39.4, RE.naturalSmile], [40.4, RE.worry], [41.4, RE.suppressedSad],
    [42.4, RE.tearful], [43.0, RE.cryingClosed], [47.0, RE.cryingClosed], [50, RE.cryingClosed],
  ]);

  // phone arm (screen-right)
  const aR = arm(t,
    [[0, 10], [6.9, 10], [7.4, 12], [14.9, 12], [15.7, 10], [37.5, 10], [37.8, 10], [38.3, 14], [41.6, 14], [42.6, 10], [50, 10]],
    [[0, 72], [6.7, 72], [7.0, 55], [7.45, 142], [14.9, 142], [15.7, 72], [37.5, 72], [37.8, 70], [38.4, 128], [41.6, 128], [42.7, 70], [50, 70]],
    [[0, 0.3]], 'phone', [[0, 0], [9, 0], [9.5, 1], [10, 0]],
  );
  // bread arm (screen-left)
  const aL = arm(t,
    [[0, -26], [2.3, -26], [3.3, -18], [11.6, -18], [12.1, -26], [13.8, -26], [14.5, -18], [41.6, -18], [42.4, -22], [47, -22], [50, -22]],
    [[0, 128], [2.3, 132], [3.3, 62], [11.6, 62], [12.1, 128], [13.8, 128], [14.5, 62], [41.6, 62], [42.4, 70], [47, 70], [50, 70]],
    [[0, 0.5], [41.0, 0.5], [42.4, 1], [50, 1]],
  );

  const cry = t > 42.5 ? clamp((t - 42.5) / 1.5) : 0;
  const lookDown = t > 41.8 ? 1 : 0;
  return {
    breath: t * 1.9 + (talking ? Math.sin(t * 3) * 0.2 : 0),
    headTilt: wobble(t * 0.5, 4) * 1.6 + (talking ? Math.sin(t * 3.1) * 2.2 + 2 : 0)
      + keys([[0, 2], [2, 5], [6, 3], [15, 6], [16, 2], [37.5, 3], [41, 4], [43.5, 9], [47, 11], [50, 11]], t),
    headDX: keys([[0, 0], [41.5, 0], [44, -6], [50, -6]], t),
    headDY: wobble(t * 0.45, 5) * 2 + keys([[0, 0], [41.5, 0], [44, 14], [50, 14]], t) + (talking ? Math.sin(t * 4.2) * 2 : 0),
    yaw: keys([[0, 0.35], [3, 0.35], [6.2, 0.0], [50, 0]], t),
    lean: keys([[0, 2], [6, 4], [41.5, 2], [44, 8], [50, 8]], t),
    gazeX: keys([[0, 0.4], [1.2, -0.5], [2.4, 0.6], [3.2, 0], [7.4, 0.0], [15, 0], [15.8, -0.3], [37.5, 0], [50, 0]], t),
    gazeY: keys([[0, 0.8], [1.3, 0.7], [2.2, -0.2], [6.2, 0.8], [7.4, 0.2], [14.9, 0.2], [15.6, 0.7], [37.5, 0.7], [38.4, 0.5], [41.5, 0.6], [42.4, 0.9], [50, 0.9]], t),
    armR: aR, armL: aL, expr,
    blink: blink(t, 1.3),
    viseme: talking ? speak.viseme : whisp ? whisper.viseme : 0,
    mouth: talking ? speak.mouth : whisp ? whisper.mouth : 0,
    tearDrop: [
      tearRun(t, 40.9, 1.5) || tearRun(t, 43.6, 1.6) || tearRun(t, 46.0, 1.6),
      tearRun(t, 41.6, 1.4) || tearRun(t, 44.4, 1.6) || tearRun(t, 46.6, 1.5) || (t > 47 ? tearRun(t, 47.2, 1.5) : 0),
    ],
    phoneOn: true,
    breadInHand: 'L',
    screenGlow: keys([[0, 0.1], [7, 0.1], [7.4, 0.9], [15.2, 0.9], [15.8, 0.2], [37.5, 0.2], [37.8, 1], [41.6, 1], [42.5, 0.3], [50, 0.2]], t),
    sway: t,
  };
}

/* ============================ MOTHER =========================== */
export function motherPose(t: number, frame: number): Pose {
  const sp = mouthAt('mother', frame);
  const talking = t >= 26.0 && t < 34.6;

  const expr = exprAt(t, [
    [0, ME.neutral], [3.3, ME.concerned], [6.2, ME.neutral], [16.4, ME.neutral],
    [16.95, ME.concerned], [17.5, ME.happy], [19.2, ME.happy], [20.2, ME.concerned], [21.2, ME.shocked], [22.0, ME.tearful],
    [24.0, ME.tearful], [24.5, ME.tearful],
    [25.5, ME.neutral], [26.0, ME.forcedSmile], [34.4, ME.forcedSmile], [35.2, ME.tearful], [36.2, ME.silentCrying],
    [47.0, ME.silentCrying], [50, ME.silentCrying],
  ]);

  const wipe = keys([[0, 0], [24.3, 0], [24.65, 1], [25.15, 1], [25.5, 0], [35.1, 0], [35.5, 0.9], [36.0, 0.9], [36.4, 0], [50, 0]], t);

  // R arm: phone / wipe / rest
  const aR = arm(t,
    [[0, -20], [17.0, -20], [17.9, 2], [24.0, 2], [24.35, 22], [24.7, 32], [25.2, 32], [25.5, 14], [25.6, 12], [34.8, 12], [35.2, -20], [35.4, 26], [36.0, 26], [36.5, -20], [50, -20]],
    [[0, 80], [17.0, 80], [17.9, 138], [24.0, 138], [24.35, 150], [24.7, 172], [25.2, 172], [25.5, 142], [25.6, 142], [34.8, 142], [35.2, 80], [35.4, 168], [36.0, 168], [36.5, 80], [50, 80]],
    [[0, 0.25]], 'phone',
  );
  aR.hold = (t >= 17.5 && t < 24.2) || (t >= 25.4 && t < 35.1) ? 'phone' : 'none';
  const aL = arm(t,
    [[0, -20], [17.0, -20], [17.9, 2], [24.0, 2], [25.2, -20], [34.8, -20], [50, -20]],
    [[0, 80], [17.0, 80], [17.9, 138], [24.0, 138], [25.2, 80], [34.8, 80], [50, 80]],
    [[0, 0.25]],
  );

  const plateTear = keys([[0, 0], [22.55, 0], [23.0, 1], [23.7, 1.7], [50, 1.7]], t);
  const lookPlate = t >= 30.8 && t < 32.5 ? 1 : 0;
  return {
    breath: t * 1.6 + (t > 24.8 && t < 25.8 ? Math.sin((t - 24.8) * 3.14) * 2.0 : 0) + (t > 35 ? Math.sin(t * 5.3) * 0.4 : 0),
    headTilt: wobble(t * 0.5, 7) * 1.2 + keys([[0, 3], [20, 3], [22, 7], [25.5, 1], [26, 4], [34, 4], [36, 9], [47, 9]], t) + (talking ? Math.sin(t * 2.7) * 1.8 : 0),
    headDX: 0,
    headDY: wobble(t * 0.4, 8) * 1.5 + keys([[0, 0], [21, 0], [23, 10], [24.5, 6], [26, 0], [35, 0], [36.5, 12], [50, 12]], t),
    yaw: keys([[0, -0.15], [3.3, -0.15], [6.2, 0.0], [50, 0]], t),
    hunch: 1,
    gazeX: keys([[0, 0.2], [3.3, 0.3], [6.2, 0], [17.0, 0], [17.4, 0], [50, 0]], t),
    gazeY: keys([[0, 0.7], [6.2, 0.7], [16.9, 0.5], [17.5, 0.75], [22, 0.85], [24.4, 0.9], [25.8, 0.1], [30.6, 0.1], [30.9, 0.9], [32.5, 0.9], [33.0, 0.1], [34.4, 0.1], [35.2, 0.9], [50, 0.9]], t) * (lookPlate ? 1 : 1),
    armR: aR, armL: aL, expr, wipe,
    blink: blink(t, 2.1) * (expr.wet > 0.8 ? 0.8 : 1),
    viseme: talking ? sp.viseme : 0, mouth: talking ? sp.mouth : 0,
    tearDrop: [
      0,
      tearRun(t, 22.0, 0.7) || tearRun(t, 34.8, 1.4) || tearRun(t, 36.6, 1.5) || tearRun(t, 38.6, 1.5) || tearRun(t, 47.5, 1.6) || tearRun(t, 49.0, 1.3),
    ],
    phoneOn: true,
    screenGlow: keys([[0, 0.2], [16.8, 0.2], [16.9, 1], [24.2, 1], [25.5, 0.8], [35, 0.8], [35.4, 0.1]], t),
    sway: t,
    sit: 'stool',
    // plateTear is handed to the scene through this extra channel
    ...({plateTear} as any),
  } as Pose;
}
