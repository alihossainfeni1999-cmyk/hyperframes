import {lerp} from '../animations/ease';

/** One facial state. All values are continuous so expressions can be cross-faded. */
export interface Expr {
  browY: number;      // +down / -up (px)
  browTilt: number;   // + = inner ends raised (sad/worried), - = inner ends lowered (angry)
  lid: number;        // 0..1 upper-lid droop (tired)
  eyeOpen: number;    // 0..1.15
  smile: number;      // -1 (frown) .. 1 (big smile)
  mouthOpen: number;  // idle parted-lip amount 0..1
  cheek: number;      // cheek raise (smile / strain)
  wet: number;        // 0..1 watery eyes
  closed: number;     // 0..1 eyes squeezed shut (crying)
  tremble: number;    // lip / chin tremble amount
  squint: number;     // strained eyes
}

export const E0: Expr = {browY: 0, browTilt: 0, lid: 0, eyeOpen: 1, smile: 0.1, mouthOpen: 0, cheek: 0, wet: 0, closed: 0, tremble: 0, squint: 0};

export const blendExpr = (a: Expr, b: Expr, t: number): Expr => {
  const o: any = {};
  (Object.keys(a) as (keyof Expr)[]).forEach((k) => (o[k] = lerp(a[k], b[k], t)));
  return o;
};

const X = (p: Partial<Expr>): Expr => ({...E0, ...p});

export const RAFIQ_EXPR = {
  neutral: X({}),
  forcedHappy: X({smile: 0.85, cheek: 0.7, browY: -4, browTilt: 0.4, lid: 0.18, eyeOpen: 0.9, squint: 0.35, tremble: 0.15}),
  naturalSmile: X({smile: 0.6, cheek: 0.5, browY: -2, lid: 0.05}),
  exhausted: X({smile: -0.15, lid: 0.45, eyeOpen: 0.78, browY: 3, browTilt: 0.2}),
  worry: X({smile: -0.3, browY: -6, browTilt: 0.9, lid: 0.1, eyeOpen: 1.05}),
  suppressedSad: X({smile: -0.45, browY: -2, browTilt: 0.8, lid: 0.3, eyeOpen: 0.85, wet: 0.5, tremble: 0.5, cheek: 0.2}),
  tearful: X({smile: -0.6, browY: -3, browTilt: 1, lid: 0.35, eyeOpen: 0.78, wet: 1, tremble: 0.8, cheek: 0.3}),
  cryingClosed: X({smile: -0.7, browY: 2, browTilt: 1, lid: 0.5, eyeOpen: 0.2, closed: 0.9, wet: 1, tremble: 1, cheek: 0.5, squint: 0.4}),
};

export const MOTHER_EXPR = {
  neutral: X({smile: 0.15}),
  happy: X({smile: 0.85, cheek: 0.8, browY: -3, browTilt: 0.2, eyeOpen: 0.88, squint: 0.3}),
  concerned: X({smile: -0.1, browY: -6, browTilt: 0.8, eyeOpen: 1.02, lid: 0.05}),
  shocked: X({smile: -0.25, browY: -9, browTilt: 0.6, eyeOpen: 1.15, mouthOpen: 0.15, wet: 0.35, tremble: 0.2}),
  forcedSmile: X({smile: 0.55, cheek: 0.55, browY: -3, browTilt: 0.85, eyeOpen: 0.9, wet: 0.75, tremble: 0.7, squint: 0.25}),
  tearful: X({smile: -0.5, browY: -3, browTilt: 1, lid: 0.18, eyeOpen: 0.88, wet: 1, tremble: 0.75, cheek: 0.2}),
  silentCrying: X({smile: -0.6, browY: -1, browTilt: 1, lid: 0.3, eyeOpen: 0.7, wet: 1, tremble: 1, closed: 0.35, cheek: 0.4}),
};
