// Word-synced visual beats for scenes s03–s37 of "The Entire Human Body".
// Every beat starts on a spoken word (Whisper word timings in words.json), so the picture changes exactly when the
// narrator says it. Scenes s01–s02 reuse the approved 1:15 demo animation (see FullVideoV2.tsx).
import TL from '../timeline.json';
import WORDS from '../words.json';
import {A, C, V3} from './anchors';

export type Cam = {t: V3; r: number; ang: number; cy: number; lat: number};
export type Flow = {pts: (keyof typeof A | V3)[]; color: string; kind: 'blood' | 'nerve' | 'hormone' | 'air' | 'food' | 'light'};
export type Label = {at: keyof typeof A; text: string; sub?: string; color: string; side?: 1 | -1};
export type Beat = {
  t: number; cam?: Cam; hl?: Record<string, number>; dim?: number; head?: number; cells?: number; skel?: number; muscle?: number;
  sugar?: number; bpm?: number; explode?: number; flowRate?: number;
  label?: Label; label2?: Label; flows?: Flow[]; inset?: string; stat?: {big: string; small: string; color: string};
};

const SC = Object.fromEntries((TL.scenes as Array<{id: string; start: number; dur: number}>).map((s) => [s.id, s]));
const WW = WORDS as unknown as Record<string, Array<[number, number, string]>>;
export const MISSING: string[] = [];
/** absolute time of the n-th spoken word matching `w` in scene `id` (falls back to scene start and records it) */
export const W = (id: string, w: string, n = 1): number => {
  const re = new RegExp('^' + w, 'i');
  let k = 0;
  for (const x of WW[id] ?? []) if (re.test(x[2].replace(/[^\w'-]/g, '')) && ++k === n) return SC[id].start + x[0];
  MISSING.push(`${id}:${w}#${n}`);
  return SC[id]?.start ?? 0;
};

// ---------- cameras ----------
const F = (k: keyof typeof A, r: number, ang = 0.3, dy = 0.02, lat?: number): Cam => ({t: A[k], r, ang, cy: A[k][1] + dy, lat: lat ?? -0.16 * r});
export const FULL: Cam = {t: [0, 1.0, 0], r: 3.3, ang: 0.25, cy: 1.15, lat: -0.42};
const FULLR: Cam = {t: [0, 1.0, 0], r: 3.6, ang: -0.35, cy: 1.2, lat: -0.42};
const TORSO: Cam = {t: [0, 1.15, 0.02], r: 1.55, ang: 0.25, cy: 1.2, lat: -0.24};
const CHEST: Cam = {t: [0, 1.27, 0.02], r: 1.05, ang: 0.22, cy: 1.3, lat: -0.16};
const HEART = F('heart', 0.5, 0.35, 0.01);
const HEAD = F('brain', 0.72, 0.55, 0.02);
const HEADSIDE = F('brain', 0.62, 1.45, 0.01, -0.08);
const ABD: Cam = {t: [0, 1.05, 0.04], r: 1.05, ang: 0.15, cy: 1.08, lat: -0.15};
const GUT = F('smallInt', 0.75, 0.15, 0.03);
const LIVER = F('liver', 0.62, -0.35, 0.02);
const KIDS = F('kidneys', 0.75, 2.95, 0.02, -0.1);
const LEG: Cam = {t: [-0.08, 0.7, 0.02], r: 1.4, ang: 0.35, cy: 0.75, lat: -0.2};
const ARM: Cam = {t: [-0.19, 1.15, 0.03], r: 0.95, ang: -0.7, cy: 1.18, lat: -0.12};
const EYE = F('eyes', 0.32, 0.55, 0.0, -0.05);
const NECK: Cam = {t: [0.0, 1.32, 0.0], r: 1.5, ang: 0.5, cy: 1.34, lat: -0.2};
const SKIN = F('skinArm', 0.7, 0.9, 0.02);

const L = (at: keyof typeof A, text: string, color: string, sub?: string, side?: 1 | -1): Label => ({at, text, color, sub, side});

export const BEATS: Beat[] = ([
  // ---- s03 cells ----
  {t: W('s03', 'cells'), cam: TORSO, cells: 1, inset: 'cells', stat: {big: '30 TRILLION', small: 'HUMAN CELLS', color: C.immune}},
  {t: W('s03', 'bacterial'), cam: GUT, hl: {gut: 1}, dim: 0.5, cells: 0.6, inset: 'bacteria', label: L('smallInt', 'GUT', C.gut, 'most bacteria live here'), stat: {big: '≈ SAME NUMBER', small: 'OF BACTERIAL CELLS', color: C.gut}},
  {t: W('s03', 'factory'), cam: TORSO, cells: 1, inset: 'factory'},
  {t: W('s03', 'person'), cam: FULL, cells: 1},
  // ---- s04 DNA ----
  {t: W('s04', 'instruction'), cam: CHEST, cells: 0.6, dim: 0.3, inset: 'dna'},
  {t: W('s04', 'two'), cam: CHEST, inset: 'dna', stat: {big: '≈ 2 METRES', small: 'OF DNA IN ONE CELL', color: C.eye}},
  {t: W('s04', 'tens'), cam: FULLR, inset: 'dna', stat: {big: 'EARTH ↔ SUN', small: 'HUNDREDS OF ROUND TRIPS', color: C.hormone}},
  {t: W('s04', 'copied'), cam: FULL, inset: 'dnacopy'},
  // ---- s06 heart ----
  {t: W('s06', 'heart'), cam: TORSO, hl: {heart: 1}, dim: 0.5, label: L('heart', 'HEART', C.heart, 'size of a fist')},
  {t: W('s06', 'fist'), cam: HEART, hl: {heart: 1}, dim: 0.7, label: L('heart', 'HEART', C.heart, 'a fist-sized muscle')},
  {t: W('s06', 'beats'), cam: HEART, hl: {heart: 1}, dim: 0.7, bpm: 75, stat: {big: '100,000', small: 'BEATS A DAY', color: C.heart}},
  {t: W('s06', 'billion'), cam: HEART, hl: {heart: 1}, dim: 0.7, stat: {big: '2.5 BILLION', small: 'BEATS IN A LIFETIME', color: C.heart}},
  {t: W('s06', 'pushes'), cam: TORSO, hl: {heart: 1}, dim: 0.3, flowRate: 2, cells: 1, stat: {big: '≈ 7,000 L', small: 'OF BLOOD PUMPED A DAY', color: C.blood},
    flows: [{pts: ['heart', 'aortaArch', [0.12, 1.36, 0.0], [0.2, 1.2, 0.02], 'bloodArm'], color: C.blood, kind: 'blood'}, {pts: ['heart', [0.0, 1.1, 0.03], [-0.05, 0.85, 0.03], 'femur'], color: C.blood, kind: 'blood'}]},
  {t: W('s06', 'brain'), cam: CHEST, hl: {heart: 1, brain: 0.5}, dim: 0.4, label: L('brain', 'BRAIN', C.brain, 'not needed for each beat'), label2: L('heart', 'HEART', C.heart, 'starts its own beat', 1)},
  {t: W('s06', 'pacemaker'), cam: HEART, hl: {heart: 1}, dim: 0.75, label: L('saNode', 'PACEMAKER', C.nerve, 'built-in')},
  {t: W('s06', 'electrical'), cam: HEART, hl: {heart: 1}, dim: 0.75, label: L('saNode', 'PACEMAKER', C.nerve, 'fires a pulse'), inset: 'ecg'},
  // ---- s07 electric beat ----
  {t: W('s07', 'starts'), cam: HEART, hl: {heart: 1}, dim: 0.8, label: L('saNode', 'UPPER RIGHT CHAMBER', C.nerve), inset: 'heartmap'},
  {t: W('s07', 'sinoatrial'), cam: HEART, hl: {heart: 1}, dim: 0.8, label: L('saNode', 'SA NODE', C.nerve, 'the pacemaker'), inset: 'heartmap:sa'},
  {t: W('s07', 'spreads'), cam: HEART, hl: {heart: 1}, dim: 0.8, label: L('saNode', 'UPPER CHAMBERS', C.nerve, 'squeeze first'), inset: 'heartmap:atria',
    flows: [{pts: ['saNode', [0.03, 1.29, 0.05]], color: C.nerve, kind: 'nerve'}, {pts: ['saNode', [-0.03, 1.255, 0.05]], color: C.nerve, kind: 'nerve'}]},
  {t: W('s07', 'checkpoint'), cam: HEART, hl: {heart: 1}, dim: 0.8, label: L('avNode', 'AV NODE', C.nerve, 'a short delay'), inset: 'heartmap:av',
    flows: [{pts: ['saNode', 'avNode'], color: C.nerve, kind: 'nerve'}]},
  {t: W('s07', 'drop'), cam: HEART, hl: {heart: 1}, dim: 0.8, label: L('ventricles', 'LOWER CHAMBERS', C.blood, 'fill with blood'), inset: 'heartmap:fill',
    flows: [{pts: [[0.0, 1.28, 0.05], 'ventricles'], color: C.blood, kind: 'blood'}]},
  {t: W('s07', 'races'), cam: HEART, hl: {heart: 1}, dim: 0.8, bpm: 80, label: L('ventricles', 'VENTRICLES', C.heart, 'squeeze'), inset: 'heartmap:vent',
    flows: [{pts: ['avNode', 'ventricles'], color: C.nerve, kind: 'nerve'}]},
  {t: W('s07', 'lungs'), cam: CHEST, hl: {heart: 1, lung: 1}, dim: 0.4, label: L('rightLung', 'TO THE LUNGS', C.lung), label2: L('aortaArch', 'TO THE BODY', C.blood, undefined, 1), inset: 'heartmap:out',
    flows: [{pts: ['heart', 'bronchi', 'rightLung'], color: C.co2, kind: 'blood'}, {pts: ['heart', 'bronchi', 'leftLung'], color: C.co2, kind: 'blood'}, {pts: ['heart', 'aortaArch', [0.0, 1.1, 0.0], [0.0, 0.9, 0.0]], color: C.blood, kind: 'blood'}]},
  {t: W('s07', 'Lub'), cam: HEART, hl: {heart: 1}, dim: 0.8, bpm: 70, label: L('heart', 'LUB', C.heart, 'valves between chambers close')},
  {t: W('s07', 'Dub'), cam: HEART, hl: {heart: 1}, dim: 0.8, label: L('aortaArch', 'DUB', C.heart, 'exit valves close')},
  {t: W('s07', 'valves'), cam: HEART, hl: {heart: 1}, dim: 0.8, inset: 'valves'},
  // ---- s08 vessels ----
  {t: W('s08', 'leaves'), cam: TORSO, hl: {heart: 0.6}, cells: 1, flowRate: 2,
    flows: [{pts: ['heart', 'aortaArch', [0.0, 1.1, 0.0], [0.0, 0.85, 0.02], 'femur'], color: C.blood, kind: 'blood'}]},
  {t: W('s08', 'Earth'), cam: FULL, cells: 1, flowRate: 2, stat: {big: '2× AROUND EARTH', small: 'LENGTH OF YOUR VESSELS', color: C.blood}},
  {t: W('s08', 'capillaries'), cam: ARM, cells: 1, inset: 'capillary', label: L('bloodArm', 'CAPILLARIES', C.blood, 'single-file')},
  {t: W('s08', 'Oxygen'), cam: ARM, cells: 1, inset: 'capillary:exchange', label: L('bloodArm', 'O₂ + NUTRIENTS OUT', C.oxygen, 'waste back in')},
  {t: W('s08', 'single'), cam: FULL, cells: 1, flowRate: 3, stat: {big: '≈ 1 MINUTE', small: 'ONE TRIP AROUND THE BODY', color: C.blood},
    flows: [{pts: ['heart', 'aortaArch', [0.0, 1.0, 0.0], 'femur', [-0.09, 0.3, 0.02], [-0.05, 0.85, 0.0], 'heart'], color: C.blood, kind: 'blood'}]},
  // ---- s09 blood ----
  {t: W('s09', 'replaced'), cam: LEG, skel: 1, dim: 0.4, label: L('femur', 'BONE MARROW', C.bone, 'blood cell factory'), stat: {big: '2 MILLION', small: 'NEW RED CELLS EVERY SECOND', color: C.blood}},
  {t: W('s09', 'four'), cam: TORSO, cells: 1, stat: {big: '≈ 4 MONTHS', small: 'LIFE OF A RED CELL', color: C.blood}},
  {t: W('s09', 'Red', 2), cam: TORSO, cells: 1, inset: 'bloodcells:red'},
  {t: W('s09', 'White'), cam: TORSO, cells: 1, inset: 'bloodcells:white'},
  {t: W('s09', 'platelets'), cam: TORSO, cells: 1, inset: 'bloodcells:platelet'},
  {t: W('s09', 'city'), cam: FULL, cells: 1, flowRate: 2.5},
  // ---- s11 lungs ----
  {t: W('s11', 'breathe'), cam: CHEST, hl: {lung: 1}, dim: 0.5, label: L('rightLung', 'LUNGS', C.lung), stat: {big: '20,000', small: 'BREATHS A DAY', color: C.lung}},
  {t: W('s11', 'windpipe'), cam: NECK, hl: {lung: 0.6}, dim: 0.5, label: L('tracheaTop', 'WINDPIPE', C.lung),
    flows: [{pts: ['mouth', 'tracheaTop', 'bronchi'], color: C.air, kind: 'air'}]},
  {t: W('s11', 'splits'), cam: CHEST, hl: {lung: 1}, dim: 0.5, label: L('bronchi', 'BRONCHI', C.lung, 'split 20+ times'), inset: 'tree',
    flows: [{pts: ['tracheaTop', 'bronchi', 'rightLung'], color: C.air, kind: 'air'}, {pts: ['tracheaTop', 'bronchi', 'leftLung'], color: C.air, kind: 'air'}]},
  {t: W('s11', 'alveoli'), cam: CHEST, hl: {lung: 1}, dim: 0.6, label: L('leftLung', 'ALVEOLI', C.lung, 'tiny air sacs'), inset: 'alveoli'},
  // ---- s12 alveoli ----
  {t: W('s12', 'seventy'), cam: CHEST, hl: {lung: 1}, dim: 0.5, inset: 'alveoli', stat: {big: '≈ 70 m²', small: 'A SMALL APARTMENT', color: C.lung}},
  {t: W('s12', 'capillaries'), cam: CHEST, hl: {lung: 1}, dim: 0.6, inset: 'alveoli:wall', label: L('leftLung', 'AIR ↔ BLOOD', C.lung, 'thinner than a bubble')},
  {t: W('s12', 'Oxygen'), cam: CHEST, hl: {lung: 1}, dim: 0.6, inset: 'alveoli:o2', label: L('leftLung', 'O₂ IN', C.oxygen)},
  {t: W('s12', 'Carbon'), cam: CHEST, hl: {lung: 1}, dim: 0.6, inset: 'alveoli:co2', label: L('leftLung', 'CO₂ OUT', C.co2),
    flows: [{pts: ['leftLung', 'bronchi', 'tracheaTop', 'mouth'], color: C.co2, kind: 'air'}]},
  {t: W('s12', 'urge'), cam: NECK, hl: {lung: 0.5, brain: 1}, dim: 0.5, head: 0.6, label: L('brainstem', 'BRAINSTEM', C.brain, 'measures CO₂')},
  {t: W('s12', 'rising'), cam: NECK, hl: {lung: 0.8, brain: 1}, dim: 0.5, label: L('brainstem', 'BRAINSTEM', C.brain, 'CO₂ ↑ → breathe'),
    flows: [{pts: ['heart', 'aortaArch', 'brainstem'], color: C.co2, kind: 'blood'}, {pts: ['brainstem', 'bronchi', 'leftLung'], color: C.nerve, kind: 'nerve'}]},
  // ---- s14 brain ----
  {t: W('s14', 'brain'), cam: HEAD, hl: {brain: 1}, dim: 0.5, head: 1, label: L('brain', 'BRAIN', C.brain, '≈ 1.5 kg'), stat: {big: '2% → 20%', small: 'OF BODY WEIGHT → OF ENERGY', color: C.brain}},
  {t: W('s14', 'eighty'), cam: HEAD, hl: {brain: 1}, dim: 0.5, head: 1, inset: 'network', stat: {big: '86 BILLION', small: 'NEURONS', color: C.brain}},
  {t: W('s14', 'back'), cam: HEADSIDE, hl: {brain: 1}, dim: 0.5, head: 1, label: L('visual', 'VISION', C.eye, 'back of the brain')},
  {t: W('s14', 'strip'), cam: HEADSIDE, hl: {brain: 1}, dim: 0.5, head: 1, label: L('motor', 'TOUCH & MOVEMENT', C.muscle, 'strip across the top')},
  {t: W('s14', 'front'), cam: HEADSIDE, hl: {brain: 1}, dim: 0.5, head: 1, label: L('frontal', 'PLANNING', C.hormone, 'front of the brain')},
  // ---- s15 neurons ----
  {t: W('s15', 'Neurons'), cam: HEAD, hl: {brain: 1}, head: 1, dim: 0.5, inset: 'neuron'},
  {t: W('s15', 'races'), cam: FULL, head: 1, inset: 'neuron:pulse', stat: {big: '> 100 m/s', small: 'FASTEST NERVE SIGNALS', color: C.nerve},
    flows: [{pts: ['brain', 'brainstem', [0.0, 1.2, -0.06], [0.0, 1.0, -0.06], [0.08, 0.7, 0.0], 'thigh'], color: C.nerve, kind: 'nerve'}]},
  {t: W('s15', 'chemical'), cam: HEAD, hl: {brain: 1}, head: 1, dim: 0.5, inset: 'neuron:synapse'},
  {t: W('s15', 'thought'), cam: HEAD, hl: {brain: 1}, head: 1, dim: 0.5, inset: 'network'},
  // ---- s16 sleep ----
  {t: W('s16', 'cleaning'), cam: HEAD, hl: {brain: 0.7}, head: 0.4, dim: 0.6, inset: 'sleep'},
  {t: W('s16', 'fluid'), cam: HEADSIDE, hl: {brain: 0.7}, head: 0.3, dim: 0.6, inset: 'sleep:wash', label: L('brain', 'BRAIN FLUID', C.eye, 'washes waste away')},
  {t: W('s16', 'older'), cam: HEAD, hl: {brain: 0.5}, dim: 0.6, inset: 'sleep:age'},
  {t: W('s16', 'maintenance'), cam: HEAD, hl: {brain: 0.5}, dim: 0.6, stat: {big: 'SLEEP', small: '= BRAIN MAINTENANCE', color: C.eye}},
  // ---- s18 gut ----
  {t: W('s18', 'Saliva'), cam: F('mouth', 0.5, 0.6), hl: {}, dim: 0.4, label: L('mouth', 'SALIVA', C.gut, 'starts on starch')},
  {t: W('s18', 'stomach'), cam: F('stomach', 0.6, 0.25), hl: {stomach: 1}, dim: 0.6, label: L('stomach', 'STOMACH', C.gut, 'strong acid'),
    flows: [{pts: ['mouth', [0.0, 1.35, -0.01], [0.01, 1.2, 0.0], 'stomach'], color: C.gut, kind: 'food'}]},
  {t: W('s18', 'mucus'), cam: F('stomach', 0.5, 0.25), hl: {stomach: 1}, dim: 0.6, inset: 'mucus', label: L('stomach', 'MUCUS LINING', C.gut, 'protects the wall')},
  {t: W('s18', 'small'), cam: GUT, hl: {gut: 1}, dim: 0.6, label: L('smallInt', 'SMALL INTESTINE', C.gut, '≈ 6 metres'),
    flows: [{pts: ['stomach', [0.0, 1.06, 0.05], 'smallInt'], color: C.gut, kind: 'food'}]},
  {t: W('s18', 'finger'), cam: GUT, hl: {gut: 1}, dim: 0.6, inset: 'villi', label: L('smallInt', 'VILLI', C.gut, 'nutrients → blood')},
  // ---- s19 gut-brain ----
  {t: W('s19', 'nervous'), cam: GUT, hl: {gut: 1}, dim: 0.5, label: L('smallInt', 'GUT NERVES', C.nerve, '“second brain”'), stat: {big: '100s OF MILLIONS', small: 'NEURONS IN THE GUT', color: C.nerve}},
  {t: W('s19', 'talks'), cam: TORSO, hl: {gut: 1, brain: 1}, head: 0.6, dim: 0.4, label: L('vagusNeck', 'VAGUS NERVE', C.nerve, 'gut ↔ brain'),
    flows: [{pts: ['smallInt', 'stomach', [0.02, 1.25, -0.02], 'vagusNeck', 'brainstem', 'brain'], color: C.nerve, kind: 'nerve'}, {pts: ['brain', 'brainstem', 'vagusNeck', [0.02, 1.25, -0.02], 'stomach', 'smallInt'], color: C.brain, kind: 'nerve'}]},
  {t: W('s19', 'serotonin'), cam: GUT, hl: {gut: 1}, dim: 0.5, label: L('smallInt', 'SEROTONIN', C.hormone, 'mostly made here'), stat: {big: 'MOST SEROTONIN', small: 'IS MADE IN THE GUT', color: C.hormone}},
  {t: W('s19', 'bacteria'), cam: GUT, hl: {gut: 1}, dim: 0.5, inset: 'bacteria'},
  {t: W('s19', 'medicines'), cam: GUT, hl: {gut: 0.8}, dim: 0.5, inset: 'bacteria:meds'},
  // ---- s19b liver ----
  {t: W('s19b', 'absorbed'), cam: ABD, hl: {gut: 0.8, liver: 1}, dim: 0.4, label: L('liver', 'LIVER', C.liver, 'first stop'),
    flows: [{pts: ['smallInt', [-0.02, 1.04, 0.05], 'liver'], color: C.gut, kind: 'food'}]},
  {t: W('s19b', 'largest'), cam: LIVER, hl: {liver: 1}, dim: 0.6, label: L('liver', 'LIVER', C.liver, 'largest internal organ')},
  {t: W('s19b', 'stores'), cam: LIVER, hl: {liver: 1}, dim: 0.6, sugar: 1, inset: 'liverjobs:sugar'},
  {t: W('s19b', 'alcohol'), cam: LIVER, hl: {liver: 1}, dim: 0.6, inset: 'liverjobs:toxins'},
  {t: W('s19b', 'bile'), cam: LIVER, hl: {liver: 1}, dim: 0.6, inset: 'liverjobs:bile'},
  {t: W('s19b', 'proteins'), cam: LIVER, hl: {liver: 1}, dim: 0.6, inset: 'liverjobs:clot'},
  {t: W('s19b', 'superpower'), cam: LIVER, hl: {liver: 1}, dim: 0.6, inset: 'regrow', stat: {big: 'REGROWS', small: 'IN A FEW MONTHS', color: C.liver}},
  // ---- s19c kidneys ----
  {t: W('s19c', 'kidneys'), cam: KIDS, hl: {kidney: 1}, dim: 0.6, label: L('leftKidney', 'KIDNEYS', C.kidney, 'each fist-sized')},
  {t: W('s19c', 'hundred'), cam: KIDS, hl: {kidney: 1}, dim: 0.6, inset: 'nephron', stat: {big: '180 L → 1–2 L', small: 'FILTERED → KEPT AS URINE', color: C.kidney}},
  {t: W('s19c', 'million'), cam: KIDS, hl: {kidney: 1}, dim: 0.6, inset: 'nephron', stat: {big: '≈ 1 MILLION', small: 'FILTERS PER KIDNEY', color: C.kidney}},
  {t: W('s19c', 'salt'), cam: KIDS, hl: {kidney: 1}, dim: 0.6, inset: 'balance'},
  {t: W('s19c', 'hormone'), cam: TORSO, hl: {kidney: 1}, dim: 0.4, skel: 0.6, label: L('leftKidney', 'KIDNEY', C.kidney, 'sends a hormone'), label2: L('femur', 'BONE MARROW', C.bone, 'makes red cells', 1),
    flows: [{pts: ['leftKidney', [0.02, 0.95, 0.0], [-0.05, 0.8, 0.02], 'femur'], color: C.hormone, kind: 'hormone'}]},
  // ---- s21 skeleton ----
  {t: W('s21', 'two'), cam: FULL, skel: 1, dim: 0.4, stat: {big: '206', small: 'BONES IN AN ADULT', color: C.bone}},
  {t: W('s21', 'three'), cam: FULL, skel: 1, dim: 0.4, stat: {big: '≈ 300', small: 'AT BIRTH', color: C.bone}},
  {t: W('s21', 'skull'), cam: F('skull', 0.8, 0.6), skel: 1, dim: 0.5, label: L('skull', 'SKULL PLATES', C.bone, 'fuse as you grow')},
  {t: W('s21', 'living'), cam: LEG, skel: 1, dim: 0.5, inset: 'bone', label: L('femur', 'LIVING BONE', C.bone, 'vessels + cells')},
  {t: W('s21', 'thigh'), cam: LEG, skel: 1, dim: 0.5, label: L('femur', 'THIGH BONE', C.bone, 'takes many × body weight')},
  // ---- s22 remodelling ----
  {t: W('s22', 'teams'), cam: LEG, skel: 1, dim: 0.5, inset: 'remodel'},
  {t: W('s22', 'decade'), cam: FULL, skel: 1, dim: 0.4, stat: {big: '≈ 10 YEARS', small: 'MUCH OF YOUR SKELETON RENEWED', color: C.bone}},
  {t: W('s22', 'marrow'), cam: LEG, skel: 1, dim: 0.5, cells: 1, label: L('femur', 'BONE MARROW', C.bone, '→ new blood cells'),
    flows: [{pts: ['femur', [-0.07, 0.85, 0.02], [0.0, 1.05, 0.02], 'heart'], color: C.blood, kind: 'blood'}]},
  // ---- s22a muscles ----
  {t: W('s22a', 'six'), cam: FULL, muscle: 1, stat: {big: '600+', small: 'MUSCLES', color: C.muscle}},
  {t: W('s22a', 'pull'), cam: ARM, muscle: 1, inset: 'musclepair'},
  {t: W('s22a', 'biceps'), cam: ARM, muscle: 1, inset: 'musclepair:up', label: L('biceps', 'BICEPS', C.muscle, 'pulls')},
  {t: W('s22a', 'fibre'), cam: ARM, muscle: 1, inset: 'sarcomere'},
  {t: W('s22a', 'heat'), cam: FULL, muscle: 1, stat: {big: 'MOST BODY HEAT', small: 'COMES FROM MUSCLE', color: C.muscle}},
  {t: W('s22a', 'shiver'), cam: FULL, muscle: 1, inset: 'shiver'},
  // ---- s24 immune ----
  {t: W('s24', 'microbes'), cam: FULL, cells: 1, inset: 'microbes'},
  {t: W('s24', 'skin'), cam: SKIN, dim: 0.3, label: L('skinArm', 'SKIN', C.skin, 'first barrier'), label2: L('nose', 'MUCUS', C.immune, 'in the airways', 1)},
  {t: W('s24', 'fast'), cam: TORSO, cells: 1, inset: 'phago'},
  {t: W('s24', 'red'), cam: SKIN, dim: 0.3, inset: 'inflammation', label: L('skinArm', 'RED · HOT · SWOLLEN', C.blood)},
  // ---- s25 memory ----
  {t: W('s25', 'specialists'), cam: TORSO, cells: 1, inset: 'antibody'},
  {t: W('s25', 'days'), cam: TORSO, cells: 1, inset: 'antibody', stat: {big: 'DAYS', small: 'TO BUILD ANTIBODIES', color: C.immune}},
  {t: W('s25', 'memory'), cam: TORSO, cells: 1, inset: 'memory', stat: {big: 'DECADES', small: 'MEMORY CELLS LAST', color: C.immune}},
  {t: W('s25', 'vaccines'), cam: FULL, cells: 1, inset: 'vaccine'},
  // ---- s27 skin ----
  {t: W('s27', 'skin'), cam: FULL, stat: {big: 'LARGEST ORGAN', small: 'YOUR SKIN', color: C.skin}},
  {t: W('s27', 'Tens'), cam: SKIN, inset: 'skinlayers', stat: {big: '10,000s', small: 'SKIN CELLS SHED A MINUTE', color: C.skin}},
  {t: W('s27', 'temperature'), cam: SKIN, inset: 'sweat', label: L('skinArm', 'TEMPERATURE', C.skin, 'sweat or narrow vessels')},
  {t: W('s27', 'Demodex'), cam: F('nose', 0.35, 0.5), inset: 'demodex', label: L('nose', 'DEMODEX MITES', C.immune, 'in hair follicles')},
  // ---- s28 eye ----
  {t: W('s28', 'eye'), cam: EYE, head: 1, label: L('eyes', 'EYE', C.eye, 'a living camera')},
  {t: W('s28', 'pupil'), cam: EYE, head: 1, inset: 'eye:pupil'},
  {t: W('s28', 'retina'), cam: EYE, head: 1, inset: 'eye:retina'},
  {t: W('s28', 'optic'), cam: HEADSIDE, head: 1, hl: {brain: 1}, dim: 0.5, label: L('visual', 'VISION AREA', C.eye, 'back of the brain'), inset: 'eye:nerve',
    flows: [{pts: ['eyes', [0.02, 1.54, 0.02], 'visual'], color: C.eye, kind: 'light'}]},
  {t: W('s28', 'blind'), cam: EYE, head: 1, inset: 'eye:blind'},
  // ---- s30 hormones ----
  {t: W('s30', 'Nerves'), cam: FULL, inset: 'nervevshormone',
    flows: [{pts: ['brain', 'brainstem', [0.0, 1.2, -0.05], 'thigh'], color: C.nerve, kind: 'nerve'}]},
  {t: W('s30', 'Insulin'), cam: ABD, hl: {gut: 0.3}, dim: 0.5, sugar: 0.6, label: L('pancreas', 'PANCREAS', C.hormone, 'insulin → cells take up sugar'),
    flows: [{pts: ['pancreas', 'liver'], color: C.hormone, kind: 'hormone'}, {pts: ['pancreas', [0.06, 0.9, 0.05], 'thigh'], color: C.hormone, kind: 'hormone'}]},
  {t: W('s30', 'Thyroid'), cam: NECK, label: L('thyroid', 'THYROID', C.hormone, 'sets energy speed')},
  {t: W('s30', 'Melatonin'), cam: HEAD, head: 0.6, hl: {brain: 0.6}, dim: 0.5, label: L('brain', 'MELATONIN', C.clock, 'rises at night'), inset: 'night'},
  {t: W('s30', 'Cortisol'), cam: KIDS, hl: {kidney: 0.8}, dim: 0.5, label: L('adrenal', 'ADRENAL GLAND', C.hormone, 'cortisol'), inset: 'morning'},
  // ---- s31 body clock ----
  {t: W('s31', 'clock'), cam: FULL, inset: 'clock'},
  {t: W('s31', 'master'), cam: HEAD, head: 1, hl: {brain: 1}, dim: 0.5, label: L('scn', 'MASTER CLOCK', C.clock, 'above the optic nerves')},
  {t: W('s31', 'light'), cam: EYE, head: 1, label: L('eyes', 'MORNING LIGHT', C.hormone, 'resets the clock'),
    flows: [{pts: ['eyes', 'scn'], color: C.hormone, kind: 'light'}]},
  {t: W('s31', 'liver'), cam: TORSO, hl: {liver: 1, gut: 1}, dim: 0.4, muscle: 0.4, label: L('liver', 'LIVER CLOCK', C.clock), label2: L('smallInt', 'GUT CLOCK', C.clock, undefined, 1),
    flows: [{pts: ['scn', 'brainstem', 'vagusNeck', 'liver'], color: C.clock, kind: 'hormone'}, {pts: ['scn', 'brainstem', 'vagusNeck', 'smallInt'], color: C.clock, kind: 'hormone'}]},
  {t: W('s31', 'temperature'), cam: FULL, inset: 'rhythm'},
  {t: W('s31', 'jet'), cam: FULL, inset: 'jetlag'},
  // ---- s33 horn replayed ----
  {t: W('s33', 'horn'), cam: FULL, flowRate: 1.5, stat: {big: 'T = 0 ms', small: 'THE HORN', color: C.heart}},
  {t: W('s33', 'eardrum'), cam: F('ear', 0.4, 1.3, 0.0, -0.06), head: 1, label: L('ear', 'EARDRUM → INNER EAR', C.nerve, 'sound → electricity')},
  {t: W('s33', 'amygdala'), cam: HEADSIDE, head: 1, hl: {brain: 1}, dim: 0.6, label: L('amygdala', 'AMYGDALA', C.heart, 'alarm system'),
    flows: [{pts: ['ear', 'amygdala'], color: C.nerve, kind: 'nerve'}]},
  {t: W('s33', 'two'), cam: TORSO, head: 1, hl: {brain: 1}, dim: 0.3, label: L('vagusNeck', 'FAST: NERVES', C.nerve), label2: L('adrenal', 'SLOW: HORMONES', C.hormone, undefined, 1),
    flows: [{pts: ['amygdala', 'brainstem', [0.0, 1.25, -0.05], 'heart'], color: C.nerve, kind: 'nerve'}, {pts: ['amygdala', 'brainstem', [0.03, 1.25, -0.05], 'adrenal'], color: C.hormone, kind: 'hormone'}]},
  // ---- s34 fight or flight (one route, step by step) ----
  {t: W('s34', 'fast'), cam: TORSO, head: 1, hl: {brain: 1}, dim: 0.4, stat: {big: 'FAST ROUTE', small: 'NERVES · 100 ms', color: C.nerve}},
  {t: W('s34', 'heart'), cam: CHEST, hl: {heart: 1, brain: 0.6}, dim: 0.5, bpm: 125, label: L('heart', 'HEART', C.heart, 'speeds up'),
    flows: [{pts: ['brainstem', 'vagusNeck', 'aortaArch', 'heart'], color: C.nerve, kind: 'nerve'}]},
  {t: W('s34', 'pupils'), cam: EYE, head: 1, bpm: 125, label: L('eyes', 'PUPILS', C.eye, 'widen'), inset: 'eye:dilate',
    flows: [{pts: ['brainstem', 'eyes'], color: C.nerve, kind: 'nerve'}]},
  {t: W('s34', 'airways'), cam: CHEST, hl: {lung: 1}, dim: 0.5, bpm: 125, label: L('bronchi', 'AIRWAYS', C.lung, 'relax · more air'),
    flows: [{pts: ['brainstem', 'vagusNeck', 'bronchi'], color: C.nerve, kind: 'nerve'}, {pts: ['mouth', 'tracheaTop', 'bronchi', 'leftLung'], color: C.air, kind: 'air'}]},
  {t: W('s34', 'adrenal'), cam: KIDS, hl: {kidney: 1}, dim: 0.6, bpm: 125, label: L('adrenal', 'ADRENAL GLAND', C.hormone, 'on top of the kidney'),
    flows: [{pts: ['brainstem', [0.03, 1.3, -0.06], 'adrenal'], color: C.nerve, kind: 'nerve'}]},
  {t: W('s34', 'adrenaline'), cam: TORSO, hl: {kidney: 0.6}, dim: 0.3, bpm: 130, label: L('adrenal', 'ADRENALINE', C.hormone, 'into the blood'), stat: {big: 'ADRENALINE', small: 'EVERYWHERE IN SECONDS', color: C.hormone},
    flows: [{pts: ['adrenal', [0.03, 1.15, 0.0], 'heart'], color: C.hormone, kind: 'hormone'}, {pts: ['adrenal', 'liver'], color: C.hormone, kind: 'hormone'}, {pts: ['adrenal', [0.05, 0.9, 0.03], 'thigh'], color: C.hormone, kind: 'hormone'}]},
  {t: W('s34', 'liver'), cam: LIVER, hl: {liver: 1}, dim: 0.5, bpm: 130, sugar: 1, label: L('liver', 'LIVER', C.liver, 'releases stored sugar'),
    flows: [{pts: ['adrenal', 'liver'], color: C.hormone, kind: 'hormone'}, {pts: ['liver', [-0.02, 1.2, 0.03], 'heart'], color: C.hormone, kind: 'blood'}]},
  {t: W('s34', 'muscles'), cam: FULL, muscle: 1, sugar: 1, bpm: 130, hl: {gut: 0.25}, label: L('thigh', 'MUSCLES', C.muscle, 'more blood', 1), label2: L('smallInt', 'GUT', C.gut, 'less blood'),
    flows: [{pts: ['heart', 'aortaArch', [0.0, 1.0, 0.0], [0.06, 0.8, 0.02], 'thigh'], color: C.blood, kind: 'blood'}]},
  // ---- s35 every system at once ----
  {t: W('s35', 'ears'), cam: HEADSIDE, head: 1, label: L('ear', 'EARS', C.nerve)},
  {t: W('s35', 'brain'), cam: HEADSIDE, head: 1, hl: {brain: 1}, dim: 0.4, label: L('brain', 'BRAIN', C.brain)},
  {t: W('s35', 'nerves'), cam: FULL, head: 1, flows: [{pts: ['brain', 'brainstem', [0.0, 1.2, -0.05], [0.0, 0.95, -0.05], 'thigh'], color: C.nerve, kind: 'nerve'}], label: L('vagusNeck', 'NERVES', C.nerve)},
  {t: W('s35', 'heart'), cam: CHEST, hl: {heart: 1}, dim: 0.4, bpm: 120, label: L('heart', 'HEART', C.heart)},
  {t: W('s35', 'lungs'), cam: CHEST, hl: {lung: 1}, dim: 0.4, label: L('leftLung', 'LUNGS', C.lung)},
  {t: W('s35', 'hormones'), cam: TORSO, hl: {kidney: 0.8}, dim: 0.3, label: L('adrenal', 'HORMONES', C.hormone)},
  {t: W('s35', 'liver'), cam: ABD, hl: {liver: 1}, dim: 0.4, label: L('liver', 'LIVER', C.liver)},
  {t: W('s35', 'muscles'), cam: FULL, muscle: 1, label: L('thigh', 'MUSCLES', C.muscle, undefined, 1)},
  {t: W('s35', 'gut'), cam: ABD, hl: {gut: 1}, dim: 0.4, label: L('smallInt', 'GUT', C.gut)},
  {t: W('s35', 'together'), cam: FULL, hl: {heart: 0.8, lung: 0.8, brain: 0.8, gut: 0.8, liver: 0.8, kidney: 0.8}, muscle: 0.6, bpm: 115, stat: {big: '≈ 1 BLINK', small: 'ALL SYSTEMS CHANGED', color: C.hormone}},
  {t: W('s35', 'immune'), cam: FULL, cells: 1, inset: 'phago'},
  {t: W('s35', 'cortisol'), cam: KIDS, hl: {kidney: 1}, dim: 0.5, label: L('adrenal', 'CORTISOL', C.hormone, 'keeps fuel available')},
  {t: W('s35', 'conversation'), cam: FULL, hl: {heart: 0.7, lung: 0.7, brain: 0.7, gut: 0.7, liver: 0.7, kidney: 0.7}, cells: 1, inset: 'web'},
  // ---- s36 reset ----
  {t: W('s36', 'stops'), cam: FULL, bpm: 100},
  {t: W('s36', 'rest'), cam: TORSO, head: 0.5, bpm: 85, label: L('vagusNeck', 'REST & DIGEST', C.immune, 'calming nerves'),
    flows: [{pts: ['brainstem', 'vagusNeck', 'heart'], color: C.immune, kind: 'nerve'}, {pts: ['brainstem', 'vagusNeck', 'stomach', 'smallInt'], color: C.immune, kind: 'nerve'}]},
  {t: W('s36', 'heart'), cam: CHEST, hl: {heart: 1}, dim: 0.4, bpm: 70, label: L('heart', 'HEART RATE ↓', C.heart)},
  {t: W('s36', 'breathing'), cam: CHEST, hl: {lung: 1}, dim: 0.4, bpm: 66, label: L('leftLung', 'BREATHING SLOWS', C.lung)},
  {t: W('s36', 'Blood'), cam: ABD, hl: {gut: 1}, dim: 0.4, bpm: 64, label: L('smallInt', 'BLOOD BACK TO GUT', C.gut),
    flows: [{pts: ['heart', 'aortaArch', [0.0, 1.1, 0.02], 'smallInt'], color: C.blood, kind: 'blood'}]},
  {t: W('s36', 'homeostasis'), cam: FULL, bpm: 62, stat: {big: 'HOMEOSTASIS', small: 'BACK TO BALANCE', color: C.immune}},
  // ---- s37 finale recap: one organ per phrase ----
  {t: W('s37', 'Thirty'), cam: FULL, cells: 1, stat: {big: '30 TRILLION CELLS', small: 'ONE PERSON', color: C.immune}},
  {t: W('s37', 'pump'), cam: CHEST, hl: {heart: 1}, dim: 0.5, label: L('heart', 'THE PUMP', C.heart)},
  {t: W('s37', 'air'), cam: CHEST, hl: {lung: 1}, dim: 0.5, label: L('leftLung', 'THE AIR EXCHANGE', C.lung)},
  {t: W('s37', 'brain', 2), cam: HEAD, hl: {brain: 1}, head: 1, dim: 0.5, label: L('brain', 'THE CONTROL CENTRE', C.brain)},
  {t: W('s37', 'gut'), cam: GUT, hl: {gut: 1}, dim: 0.5, label: L('smallInt', 'THE SECOND BRAIN', C.gut)},
  {t: W('s37', 'skeleton'), cam: FULL, skel: 1, dim: 0.4, label: L('femur', 'THE FRAME', C.bone)},
  {t: W('s37', 'army'), cam: FULL, cells: 1, label: L('heart', 'THE DEFENCE FORCE', C.immune)},
  {t: W('s37', 'clocks'), cam: HEAD, head: 1, label: L('scn', 'CLOCKS & MESSENGERS', C.clock)},
  {t: W('s37', 'working'), cam: FULL, hl: {heart: 0.8, lung: 0.8, brain: 0.8, gut: 0.8, liver: 0.8, kidney: 0.8}, cells: 1, muscle: 0.4},
] as Beat[]).sort((a, b) => a.t - b.t);

// chapter cards / non-beat ranges reset to the full body
export const SCENE_DEFAULT: Cam = FULL;
