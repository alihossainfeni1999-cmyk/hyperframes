// Small animated explainer panels for things the 3D body is too coarse to show (cells, DNA, alveoli, neurons...).
// Each panel explains ONE idea. `lt` = seconds since the beat started.
import React from 'react';
import {C} from './anchors';

const PW = 560, PH = 430;
const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const cl = (x: number) => Math.max(0, Math.min(1, x));
const T: React.FC<{x: number; y: number; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x, y, s = 26, c = '#fff', a = 'middle', children}) => (
  <text x={x} y={y} fontSize={s * 0.9} fill={c} fontFamily='"Inter", "Helvetica Neue", Arial, sans-serif' fontWeight={700} textAnchor={a} letterSpacing={1} style={{paintOrder: 'stroke', stroke: '#02070f', strokeWidth: 3}}>{children}</text>
);
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; c: string; w?: number; p?: number}> = ({x1, y1, x2, y2, c, w = 6, p = 1}) => {
  const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 16;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={c} strokeWidth={w} strokeLinecap="round" />
      {p > 0.2 ? <polygon points={`${x},${y} ${x - h * Math.cos(a - 0.45)},${y - h * Math.sin(a - 0.45)} ${x - h * Math.cos(a + 0.45)},${y - h * Math.sin(a + 0.45)}`} fill={c} /> : null}
    </g>
  );
};

type D = (lt: number, t: number, v: string) => {title: string; color: string; body: React.ReactNode};

const cellsD: D = (lt, t) => ({title: 'YOU ARE MADE OF CELLS', color: C.immune, body: (
  <g>{Array.from({length: 30}, (_, i) => {
    const x = 60 + (i % 6) * 88, y = 70 + Math.floor(i / 6) * 62;
    const s = ease((lt - i * 0.03) / 0.4);
    return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx={36} ry={24} fill="#3b6f9a" stroke="#9fe8ff" strokeWidth={3} /><circle r={9} fill="#ff7ac8" /></g>;
  })}<T x={280} y={400} c={C.immune}>×30 TRILLION</T></g>)});
const bacteriaD: D = (lt, t, v) => ({title: v === 'meds' ? 'MEDICINES CAN CHANGE THEM' : 'GUT BACTERIA', color: C.gut, body: (
  <g>{Array.from({length: 26}, (_, i) => {
    const x = 50 + ((i * 97) % 460), y = 60 + ((i * 53) % 300);
    const gone = v === 'meds' && i % 3 === 0 ? ease((lt - 1) / 1) : 0;
    return <rect key={i} x={x + Math.sin(t * 2 + i) * 6} y={y} width={46} height={18} rx={9} fill={i % 4 ? '#ffb347' : '#7dff9a'} opacity={1 - gone} transform={`rotate(${(i * 37) % 180} ${x + 23} ${y + 9})`} />;
  })}{v === 'meds' ? <g><circle cx={470} cy={70} r={30} fill="#fff" /><rect x={448} y={62} width={44} height={16} rx={8} fill="#ff3b4a" /></g> : null}</g>)});
const factoryD: D = (lt, t) => ({title: 'EACH CELL IS A FACTORY', color: C.immune, body: (
  <g><ellipse cx={280} cy={190} rx={230} ry={150} fill="#16324f" stroke="#9fe8ff" strokeWidth={4} /><circle cx={280} cy={190} r={50} fill="#ff7ac8" opacity={0.8} />
    {[['FUEL IN', 60, C.hormone], ['PROTEINS', 280, C.immune], ['MESSAGES OUT', 500, C.eye]].map(([s, x, c], i) => (
      <g key={i} opacity={ease((lt - i * 0.9) / 0.4)}><T x={x as number} y={392} s={24} c={c as string}>{s}</T></g>))}
    <Arrow x1={20} y1={190} x2={100} y2={190} c={C.hormone} p={ease(lt / 0.5)} /><Arrow x1={460} y1={190} x2={545} y2={190} c={C.eye} p={ease((lt - 1.8) / 0.5)} />
    {Array.from({length: 6}, (_, i) => <circle key={i} cx={200 + ((t * 40 + i * 30) % 160)} cy={130 + i * 22} r={7} fill={C.immune} opacity={ease((lt - 0.9) / 0.4)} />)}</g>)});
const dnaD: D = (lt, t, v) => ({title: v === 'copy' ? 'COPIED AT EVERY DIVISION' : 'DNA · YOUR INSTRUCTIONS', color: C.eye, body: (
  <g>{Array.from({length: 22}, (_, i) => {
    const y = 30 + i * 16, ph = i * 0.55 + t * 2.2;
    const split = v === 'copy' ? ease((lt - 0.5) / 1.2) * 70 : 0;
    const x1 = 280 + Math.sin(ph) * 90 - split, x2 = 280 + Math.sin(ph + Math.PI) * 90 + split;
    return <g key={i}><line x1={x1} y1={y} x2={x2} y2={y} stroke={i % 2 ? C.hormone : C.lung} strokeWidth={4} opacity={v === 'copy' ? 1 - ease((lt - 0.5) / 1.2) * 0.7 : 0.7} /><circle cx={x1} cy={y} r={7} fill={C.brain} /><circle cx={x2} cy={y} r={7} fill={C.eye} /></g>;
  })}<T x={280} y={415} c={C.eye}>{v === 'copy' ? 'VERY FEW MISTAKES' : '≈ 2 m PER CELL'}</T></g>)});
const ecgD: D = (lt, t) => ({title: 'THE HEART FIRES ITSELF', color: C.nerve, body: (
  <g><polyline fill="none" stroke={C.heart} strokeWidth={6} points={Array.from({length: 120}, (_, i) => {
    const x = i * 4.6; const ph = ((i / 40 + t * 1.2) % 1);
    const y = 220 - (ph > 0.45 && ph < 0.5 ? 150 : ph > 0.5 && ph < 0.55 ? -60 : ph > 0.3 && ph < 0.38 ? 25 : 0);
    return `${x},${y}`;
  }).join(' ')} style={{filter: `drop-shadow(0 0 8px ${C.heart})`}} /><T x={280} y={400} c={C.nerve}>NO SIGNAL FROM THE BRAIN</T></g>)});
// schematic heart: RA/LA on top, RV/LV below; SA node top-left (patient's right), AV node centre
const heartmapD: D = (lt, t, v) => {
  const on = (k: string) => v === k;
  const atria = v === 'atria' ? 1 : 0, vent = v === 'vent' || v === 'out' ? 1 : 0;
  const sq = (a: number) => 1 - 0.06 * a * (0.5 + 0.5 * Math.sin(t * 12));
  return {title: {sa: 'SA NODE FIRES', atria: 'UPPER CHAMBERS SQUEEZE', av: 'AV NODE: A SHORT DELAY', fill: 'BLOOD DROPS DOWN', vent: 'VENTRICLES SQUEEZE', out: 'OUT TO LUNGS & BODY'}[v] ?? 'FOUR CHAMBERS', color: C.heart, body: (
    <g>
      <g transform={`translate(160 130) scale(${sq(atria)})`}><rect x={-100} y={-70} width={190} height={120} rx={40} fill="#5a1620" stroke={C.heart} strokeWidth={4} /><T x={-5} y={0} s={22}>RIGHT ATRIUM</T></g>
      <g transform={`translate(400 130) scale(${sq(atria)})`}><rect x={-90} y={-70} width={190} height={120} rx={40} fill="#5a1620" stroke={C.heart} strokeWidth={4} /><T x={5} y={0} s={22}>LEFT ATRIUM</T></g>
      <g transform={`translate(160 290) scale(${sq(vent)})`}><rect x={-100} y={-70} width={190} height={140} rx={50} fill="#7a1a26" stroke={C.heart} strokeWidth={4} /><T x={-5} y={8} s={22}>RIGHT VENTR.</T></g>
      <g transform={`translate(400 290) scale(${sq(vent)})`}><rect x={-90} y={-70} width={190} height={140} rx={50} fill="#7a1a26" stroke={C.heart} strokeWidth={4} /><T x={5} y={8} s={22}>LEFT VENTR.</T></g>
      <circle cx={95} cy={85} r={on('sa') || on('atria') ? 18 + 6 * Math.sin(t * 10) : 12} fill={C.nerve} style={{filter: `drop-shadow(0 0 10px ${C.nerve})`}} />
      <circle cx={280} cy={205} r={on('av') ? 18 + 6 * Math.sin(t * 10) : 12} fill={C.nerve} />
      {v === 'atria' || v === 'av' || v === 'vent' ? <Arrow x1={95} y1={85} x2={v === 'atria' ? 480 : 280} y2={v === 'atria' ? 85 : 205} c={C.nerve} p={ease(lt / 0.8)} /> : null}
      {v === 'vent' ? <><Arrow x1={280} y1={205} x2={150} y2={370} c={C.nerve} p={ease((lt - 0.3) / 0.7)} /><Arrow x1={280} y1={205} x2={410} y2={370} c={C.nerve} p={ease((lt - 0.3) / 0.7)} /></> : null}
      {v === 'fill' ? <><Arrow x1={160} y1={150} x2={160} y2={260} c="#ff8a8a" p={ease(lt / 0.8)} /><Arrow x1={400} y1={150} x2={400} y2={260} c="#ff8a8a" p={ease(lt / 0.8)} /></> : null}
      {v === 'out' ? <><Arrow x1={160} y1={290} x2={40} y2={10} c={C.co2} p={ease(lt / 0.8)} /><T x={60} y={30} s={20} c={C.co2}>LUNGS</T><Arrow x1={400} y1={290} x2={530} y2={10} c={C.blood} p={ease(lt / 0.8)} /><T x={500} y={30} s={20} c={C.blood}>BODY</T></> : null}
    </g>)};
};
const valvesD: D = (lt, t) => {
  const shut = (Math.sin(t * 6) > 0 ? 1 : 0);
  return {title: 'LUB-DUB = VALVES CLOSING', color: C.heart, body: (
    <g>{[140, 420].map((x, i) => <g key={i}><rect x={x - 90} y={110} width={180} height={200} rx={30} fill="#5a1620" stroke={C.heart} strokeWidth={4} />
      <line x1={x - 80} y1={210} x2={x - 80 + (shut ? 80 : 30)} y2={210 - (shut ? 0 : 60)} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      <line x1={x + 80} y1={210} x2={x + 80 - (shut ? 80 : 30)} y2={210 - (shut ? 0 : 60)} stroke="#fff" strokeWidth={10} strokeLinecap="round" /></g>)}
      <T x={280} y={400} s={40} c={C.heart}>{shut ? 'SHUT!' : 'OPEN'}</T></g>)};
};
const capillaryD: D = (lt, t, v) => ({title: v === 'exchange' ? 'O₂ OUT · WASTE IN' : 'CAPILLARIES: SINGLE FILE', color: C.blood, body: (
  <g><rect x={20} y={170} width={520} height={80} rx={40} fill="none" stroke="#ff8a8a" strokeWidth={5} />
    {Array.from({length: 7}, (_, i) => <ellipse key={i} cx={((t * 90 + i * 80) % 560)} cy={210} rx={30} ry={24} fill={C.blood} stroke="#ffb3b3" strokeWidth={3} />)}
    {v === 'exchange' ? Array.from({length: 5}, (_, i) => <g key={i}><Arrow x1={70 + i * 100} y1={160} x2={70 + i * 100} y2={80} c={C.oxygen} p={ease(((lt + i * 0.2) % 1.6) / 0.8)} /><Arrow x1={110 + i * 100} y1={330} x2={110 + i * 100} y2={260} c={C.co2} p={ease(((lt + i * 0.3) % 1.6) / 0.8)} /></g>) : null}
    {v === 'exchange' ? <><T x={280} y={50} c={C.oxygen}>OXYGEN + NUTRIENTS →</T><T x={280} y={395} c={C.co2}>← WASTE</T></> : <T x={280} y={395}>ONE CELL AT A TIME</T>}</g>)});
const bloodD: D = (lt, t, v) => ({title: v === 'red' ? 'RED CELLS CARRY OXYGEN' : v === 'white' ? 'WHITE CELLS PATROL' : 'PLATELETS PLUG LEAKS', color: v === 'white' ? C.immune : C.blood, body: (
  <g>{v === 'red' ? Array.from({length: 9}, (_, i) => <g key={i} transform={`translate(${70 + (i % 3) * 210} ${90 + Math.floor(i / 3) * 110})`}><ellipse rx={58} ry={44} fill={C.blood} /><ellipse rx={28} ry={18} fill="#a8121e" /><T x={0} y={8} s={18}>O₂</T></g>) : null}
    {v === 'white' ? <g><circle cx={280} cy={200} r={110} fill="#e8fff0" stroke={C.immune} strokeWidth={5} /><circle cx={260} cy={190} r={45} fill="#9f7dd6" /><rect x={(t * 80) % 560 - 40} y={340} width={50} height={20} rx={10} fill="#7dff9a" /></g> : null}
    {v === 'platelet' ? <g><rect x={20} y={150} width={520} height={120} fill="#5a1620" /><rect x={260} y={140} width={40} height={140} fill="#02070f" />{Array.from({length: 8}, (_, i) => <circle key={i} cx={280 + Math.sin(i) * 14} cy={150 + i * 16} r={13} fill="#ffd34d" opacity={ease((lt - i * 0.12) / 0.3)} />)}<T x={280} y={395} c={C.hormone}>SEALED IN SECONDS</T></g> : null}</g>)});
const treeD: D = (lt) => {
  const br = (x: number, y: number, a: number, l: number, d: number, k: string): React.ReactNode[] => {
    if (d > 5) return [];
    const x2 = x + Math.sin(a) * l, y2 = y + Math.cos(a) * l;
    const p = ease((lt - d * 0.35) / 0.4);
    return [<line key={k} x1={x} y1={y} x2={x + (x2 - x) * p} y2={y + (y2 - y) * p} stroke={C.lung} strokeWidth={14 - d * 2.2} strokeLinecap="round" />,
      ...br(x2, y2, a - 0.45, l * 0.72, d + 1, k + 'l'), ...br(x2, y2, a + 0.45, l * 0.72, d + 1, k + 'r')];
  };
  return {title: 'AN UPSIDE-DOWN TREE', color: C.lung, body: <g>{br(280, 20, 0, 100, 0, 'r')}<T x={280} y={415} c={C.lung}>SPLITS 20+ TIMES</T></g>};
};
const alveoliD: D = (lt, t, v) => ({title: v === 'o2' ? 'OXYGEN → INTO BLOOD' : v === 'co2' ? 'CO₂ → BREATHED OUT' : v === 'wall' ? 'WALL THINNER THAN A BUBBLE' : 'ALVEOLI · AIR SACS', color: C.lung, body: (
  <g><circle cx={230} cy={190} r={140} fill="#0e3a52" stroke={C.lung} strokeWidth={6} />
    <path d="M 380 40 C 430 150, 430 250, 380 360" stroke={C.blood} strokeWidth={34} fill="none" opacity={0.85} />
    {v === 'o2' || v === 'wall' || !v ? Array.from({length: 4}, (_, i) => <Arrow key={'o' + i} x1={300} y1={120 + i * 50} x2={395} y2={120 + i * 50} c={C.oxygen} p={ease(((lt + i * 0.25) % 1.5) / 0.7)} />) : null}
    {v === 'co2' ? Array.from({length: 4}, (_, i) => <Arrow key={'c' + i} x1={395} y1={120 + i * 50} x2={300} y2={120 + i * 50} c={C.co2} p={ease(((lt + i * 0.25) % 1.5) / 0.7)} />) : null}
    <T x={200} y={200} s={30}>AIR</T><T x={470} y={410} c={C.blood} s={24}>BLOOD</T></g>)});
const networkD: D = (lt, t) => ({title: 'EACH NEURON LINKS TO THOUSANDS', color: C.brain, body: (
  <g>{Array.from({length: 18}, (_, i) => {
    const x = 50 + (i % 6) * 92, y = 60 + Math.floor(i / 6) * 120;
    return <g key={i}>{[1, 6, 7].map((d) => (i + d < 18 ? <line key={d} x1={x} y1={y} x2={50 + ((i + d) % 6) * 92} y2={60 + Math.floor((i + d) / 6) * 120} stroke={C.brain} strokeWidth={2} opacity={0.5} /> : null))}
      <circle cx={x} cy={y} r={12 + 6 * Math.max(0, Math.sin(t * 5 + i * 1.3))} fill={C.brain} /></g>;
  })}</g>)});
const neuronD: D = (lt, t, v) => {
  const pulse = ((t * 0.9) % 1);
  return {title: v === 'synapse' ? 'CHEMICALS JUMP THE GAP' : v === 'pulse' ? 'AN ELECTRICAL WAVE' : 'ELECTRICITY + CHEMISTRY', color: C.nerve, body: (
    <g><circle cx={70} cy={200} r={44} fill={C.brain} /><line x1={110} y1={200} x2={410} y2={200} stroke="#ffd0e8" strokeWidth={12} />
      {[160, 230, 300, 370].map((x) => <rect key={x} x={x - 25} y={188} width={50} height={24} rx={12} fill="#fff" opacity={0.85} />)}
      <circle cx={110 + pulse * 300} cy={200} r={14} fill={C.nerve} style={{filter: `drop-shadow(0 0 12px ${C.nerve})`}} />
      <path d="M 410 170 Q 440 200 410 230" fill="none" stroke="#ffd0e8" strokeWidth={10} /><path d="M 470 160 Q 445 200 470 240" fill="none" stroke={C.brain} strokeWidth={10} />
      {v === 'synapse' ? Array.from({length: 6}, (_, i) => <circle key={i} cx={420 + (((t * 1.5 + i / 6) % 1) * 40)} cy={185 + i * 6} r={5} fill={C.hormone} />) : null}
      <T x={280} y={400} c={C.nerve}>{v === 'synapse' ? 'SYNAPSE' : '> 100 m/s'}</T></g>)};
};
const sleepD: D = (lt, t, v) => ({title: v === 'age' ? 'LESS EFFICIENT WITH AGE' : 'NIGHT SHIFT: WASHING WASTE', color: C.eye, body: (
  <g><ellipse cx={280} cy={190} rx={210} ry={150} fill="#3a2440" stroke={C.brain} strokeWidth={5} />
    {Array.from({length: 14}, (_, i) => <circle key={i} cx={130 + ((i * 71) % 300)} cy={110 + ((i * 41) % 160)} r={9} fill="#c9b27a" opacity={v === 'wash' ? 1 - ease((lt - 0.3 - (i % 5) * 0.2) / 1.2) * (v === 'wash' ? 1 : 0) : 1} />)}
    {v === 'wash' || !v ? Array.from({length: 4}, (_, i) => <Arrow key={i} x1={80} y1={110 + i * 50} x2={480} y2={110 + i * 50} c={C.eye} w={4} p={ease(((lt + i * 0.3) % 2) / 1.2)} />) : null}
    <T x={280} y={400} c={C.eye}>{v === 'age' ? 'FLOW SLOWS AS WE AGE' : 'DEEP SLEEP = CLEAN-UP'}</T></g>)});
const villiD: D = (lt, t) => ({title: 'VILLI ABSORB NUTRIENTS', color: C.gut, body: (
  <g><rect x={20} y={280} width={520} height={40} fill="#8a3f22" />{Array.from({length: 9}, (_, i) => <rect key={i} x={40 + i * 56} y={130} width={36} height={160} rx={18} fill="#e8925f" />)}
    {Array.from({length: 9}, (_, i) => <circle key={i} cx={58 + i * 56} cy={130 + ((t * 70 + i * 30) % 170)} r={6} fill={C.hormone} />)}
    <Arrow x1={280} y1={330} x2={280} y2={395} c={C.blood} p={ease(lt / 0.6)} /><T x={280} y={60} c={C.gut}>HUGE SURFACE</T></g>)});
const mucusD: D = () => ({title: 'MUCUS SHIELDS THE STOMACH', color: C.gut, body: (
  <g><rect x={20} y={240} width={520} height={110} fill="#a0503a" /><rect x={20} y={200} width={520} height={44} fill="#e8f4ff" opacity={0.85} />
    {Array.from({length: 8}, (_, i) => <circle key={i} cx={50 + i * 65} cy={120 + (i % 2) * 30} r={12} fill="#b6ff3a" />)}<T x={280} y={395} c={C.gut}>ACID ✕ WALL</T></g>)});
const liverD: D = (lt, t, v) => ({title: {sugar: 'STORES & RELEASES SUGAR', toxins: 'BREAKS DOWN TOXINS', bile: 'MAKES BILE FOR FAT', clot: 'BUILDS CLOTTING PROTEINS'}[v] ?? 'LIVER', color: C.liver, body: (
  <g><path d="M 60 150 C 120 60, 420 70, 500 140 C 460 260, 200 300, 60 150 Z" fill="#7a2a22" stroke={C.liver} strokeWidth={5} />
    {v === 'sugar' ? Array.from({length: 8}, (_, i) => <rect key={i} x={160 + (i % 4) * 50} y={140 + Math.floor(i / 4) * 40 + (lt > 1.5 ? -(lt - 1.5) * 60 : 0)} width={30} height={30} fill="#fff" stroke={C.hormone} strokeWidth={3} />) : null}
    {v === 'toxins' ? Array.from({length: 6}, (_, i) => <text key={i} x={140 + i * 50} y={180} fontSize={34} opacity={1 - ease((lt - 0.5 - i * 0.15) / 0.6)}>☠</text>) : null}
    {v === 'bile' ? <><circle cx={250} cy={260} r={36} fill="#4fa84a" /><Arrow x1={250} y1={300} x2={250} y2={380} c="#7dd36f" p={ease(lt / 0.8)} /></> : null}
    {v === 'clot' ? Array.from({length: 10}, (_, i) => <line key={i} x1={120 + i * 32} y1={320} x2={160 + i * 32} y2={380} stroke={C.hormone} strokeWidth={4} opacity={ease((lt - i * 0.1) / 0.3)} />) : null}
  </g>)});
const regrowD: D = (lt) => {
  const g = ease((lt - 0.6) / 2);
  return {title: 'THE LIVER GROWS BACK', color: C.liver, body: (
    <g><path d="M 60 170 C 120 80, 280 90, 300 160 C 260 260, 160 280, 60 170 Z" fill="#7a2a22" stroke={C.liver} strokeWidth={5} />
      <g transform={`translate(300 170) scale(${g}) translate(-300 -170)`}><path d="M 300 160 C 330 90, 440 90, 500 150 C 460 250, 360 260, 300 160 Z" fill="#a0402f" stroke={C.liver} strokeWidth={5} strokeDasharray="10 8" /></g>
      <T x={280} y={395} c={C.liver}>{g > 0.95 ? 'ALMOST FULL SIZE' : 'REGROWING…'}</T></g>)};
};
const nephronD: D = (lt, t) => ({title: 'FILTER, THEN TAKE BACK', color: C.kidney, body: (
  <g><circle cx={110} cy={110} r={60} fill="none" stroke={C.kidney} strokeWidth={8} /><path d="M 170 110 H 330 Q 380 110 380 160 V 300 Q 380 340 420 340 H 520" stroke={C.kidney} strokeWidth={14} fill="none" />
    {Array.from({length: 6}, (_, i) => <circle key={i} cx={170 + ((t * 120 + i * 60) % 340)} cy={110} r={8} fill={C.eye} />)}
    {Array.from({length: 4}, (_, i) => <Arrow key={i} x1={210 + i * 40} y1={130} x2={210 + i * 40} y2={210} c={C.lung} p={ease(((lt + i * 0.2) % 1.4) / 0.7)} />)}
    <T x={140} y={250} c={C.lung} s={22}>99% BACK</T><T x={470} y={390} c={C.hormone} s={22}>URINE</T></g>)});
const balanceD: D = (lt, t) => ({title: 'SALT · WATER · ACIDITY', color: C.kidney, body: (
  <g><line x1={100} y1={200} x2={460} y2={200 + Math.sin(t * 2) * 25} stroke="#fff" strokeWidth={8} /><polygon points="280,200 250,280 310,280" fill={C.kidney} />
    <T x={110} y={170 - Math.sin(t * 2) * 25} c={C.eye}>WATER</T><T x={450} y={170 + Math.sin(t * 2) * 25} c="#fff">SALT</T><T x={280} y={380} c={C.kidney}>KEPT IN BALANCE</T></g>)});
const boneD: D = () => ({title: 'BONE IS LIVING TISSUE', color: C.bone, body: (
  <g><rect x={40} y={140} width={480} height={130} rx={60} fill="#e9dcc0" /><rect x={70} y={170} width={420} height={70} rx={35} fill="#b84a4a" />
    <path d="M 80 205 C 200 180, 340 230, 480 205" stroke={C.blood} strokeWidth={6} fill="none" /><T x={280} y={370} c={C.bone}>VESSELS · CELLS · MARROW</T></g>)});
const remodelD: D = (lt, t) => {
  const dig = ((t * 0.5) % 1);
  return {title: 'DIG OUT · BUILD NEW', color: C.bone, body: (
    <g><rect x={30} y={180} width={500} height={120} fill="#e9dcc0" /><ellipse cx={180} cy={180} rx={70 * dig + 10} ry={40 * dig + 5} fill="#02070f" />
      <ellipse cx={390} cy={180} rx={70 * (1 - dig) + 10} ry={40 * (1 - dig) + 5} fill="#02070f" />
      <T x={180} y={120} c={C.heart}>DIG OUT</T><T x={390} y={120} c={C.immune}>LAY DOWN</T><T x={280} y={390} c={C.bone}>≈ NEW SKELETON / DECADE</T></g>)};
};
const musclePairD: D = (lt, t, v) => {
  const a = v === 'up' ? ease(lt / 1.2) : 0.5 + 0.5 * Math.sin(t * 1.5);
  const ang = -a * 1.2;
  const ex = 280 + Math.cos(ang) * 200, ey = 230 + Math.sin(ang) * 200;
  return {title: 'MUSCLES ONLY PULL', color: C.muscle, body: (
    <g><line x1={60} y1={230} x2={280} y2={230} stroke="#e9dcc0" strokeWidth={22} strokeLinecap="round" /><line x1={280} y1={230} x2={ex} y2={ey} stroke="#e9dcc0" strokeWidth={22} strokeLinecap="round" />
      <ellipse cx={170} cy={205} rx={90} ry={22 + 18 * a} fill={C.muscle} /><ellipse cx={170} cy={255} rx={90} ry={22 + 18 * (1 - a)} fill="#c26a2e" />
      <T x={170} y={150 - 18 * a} c={C.muscle} s={24}>BICEPS {a > 0.5 ? 'PULLS' : 'RELAXES'}</T><T x={170} y={330} c="#ffb37a" s={24}>TRICEPS {a > 0.5 ? 'RELAXES' : 'PULLS'}</T></g>)};
};
const sarcomereD: D = (lt, t) => {
  const s = 0.5 + 0.5 * Math.sin(t * 3);
  return {title: 'PROTEIN STRANDS SLIDE', color: C.muscle, body: (
    <g>{[120, 200, 280].map((y) => <g key={y}><line x1={60 + 40 * s} y1={y} x2={260} y2={y} stroke={C.muscle} strokeWidth={10} /><line x1={300} y1={y} x2={500 - 40 * s} y2={y} stroke={C.muscle} strokeWidth={10} /><line x1={180} y1={y + 20} x2={380} y2={y + 20} stroke="#fff" strokeWidth={12} /></g>)}
      <line x1={60 + 40 * s} y1={90} x2={60 + 40 * s} y2={330} stroke={C.hormone} strokeWidth={6} /><line x1={500 - 40 * s} y1={90} x2={500 - 40 * s} y2={330} stroke={C.hormone} strokeWidth={6} /><T x={280} y={400} c={C.muscle}>CONTRACT · RELAX</T></g>)};
};
const shiverD: D = (lt, t) => ({title: 'SHIVERING = WARMING UP', color: C.muscle, body: (
  <g><text x={280} y={260} fontSize={200} textAnchor="middle" transform={`translate(${Math.sin(t * 60) * 6} 0)`}>🥶</text><T x={280} y={400} c={C.muscle}>MUSCLES TWITCH → HEAT</T></g>)});
const microbesD: D = (lt, t) => ({title: 'MILLIONS OF MICROBES', color: C.immune, body: (
  <g>{Array.from({length: 22}, (_, i) => <circle key={i} cx={40 + ((i * 113 + t * 30) % 480)} cy={50 + ((i * 67) % 300)} r={10 + (i % 3) * 5} fill={i % 2 ? '#7dff9a' : '#c77dff'} opacity={0.8} />)}<T x={280} y={400} c={C.immune}>MOST NEVER GET IN</T></g>)});
const phagoD: D = (lt, t) => {
  const k = ease((lt - 0.3) / 1.5);
  return {title: 'FAST RESPONDERS SWALLOW INVADERS', color: C.immune, body: (
    <g><circle cx={220} cy={200} r={110} fill="#e8fff0" stroke={C.immune} strokeWidth={6} /><circle cx={190} cy={190} r={40} fill="#9f7dd6" />
      <g transform={`translate(${440 - k * 200} ${200})`}><rect x={-30} y={-12} width={60} height={24} rx={12} fill="#ff5a5a" opacity={1 - ease((lt - 2) / 0.6)} /></g><T x={280} y={400} c={C.immune}>WITHIN MINUTES</T></g>)};
};
const inflammationD: D = (lt, t) => ({title: 'MORE BLOOD · LEAKY VESSELS', color: C.blood, body: (
  <g><rect x={20} y={200} width={520} height={90} rx={45} fill={C.blood} opacity={0.75 + 0.25 * Math.sin(t * 3)} />
    {Array.from({length: 5}, (_, i) => <circle key={i} cx={80 + i * 100} cy={245 - ease(((lt + i * 0.3) % 2) / 1.2) * 150} r={14} fill="#e8fff0" stroke={C.immune} strokeWidth={4} />)}<T x={280} y={400} c={C.blood}>DEFENDERS GET OUT</T></g>)});
const antibodyD: D = (lt, t) => ({title: 'ANTIBODIES FIT ONE INVADER', color: C.immune, body: (
  <g><circle cx={420} cy={200} r={70} fill="#ff5a5a" />{Array.from({length: 5}, (_, i) => {
    const k = ease((lt - i * 0.25) / 0.8); const y = 80 + i * 60;
    return <g key={i} transform={`translate(${80 + k * 240} ${y})`}><path d="M 0 0 V 30 M 0 0 L -14 -18 M 0 0 L 14 -18" stroke={C.immune} strokeWidth={7} fill="none" transform="rotate(90)" /></g>;
  })}<T x={280} y={400} c={C.immune}>TAILOR-MADE WEAPONS</T></g>)});
const memoryD: D = (lt) => ({title: 'MEMORY CELLS REMEMBER', color: C.immune, body: (
  <g><circle cx={160} cy={190} r={80} fill="#e8fff0" stroke={C.hormone} strokeWidth={6} /><T x={160} y={200} c="#02070f" s={30}>M</T>
    <circle cx={420} cy={190} r={50} fill="#ff5a5a" opacity={1 - ease((lt - 1) / 0.6)} /><Arrow x1={250} y1={190} x2={360} y2={190} c={C.hormone} p={ease((lt - 0.4) / 0.5)} /><T x={280} y={390} c={C.immune}>INSTANT RECOGNITION</T></g>)});
const vaccineD: D = (lt) => ({title: 'VACCINES: A SAFE PREVIEW', color: C.immune, body: (
  <g><rect x={90} y={160} width={220} height={60} rx={14} fill="#dff3ff" /><rect x={310} y={180} width={80} height={20} fill="#9fb4c8" /><circle cx={440} cy={190} r={40} fill="#c77dff" opacity={ease((lt - 0.6) / 0.6)} />
    <T x={280} y={330} c={C.immune}>TRAINS MEMORY CELLS</T></g>)});
const skinD: D = (lt, t, v) => ({title: v === 'sweat' ? 'SWEAT COOLS YOU' : v === 'demodex' ? 'TINY MITES IN FOLLICLES' : 'SKIN RENEWS EVERY FEW WEEKS', color: C.skin, body: (
  <g><rect x={20} y={150} width={520} height={50} fill="#f2d2b8" /><rect x={20} y={200} width={520} height={90} fill="#e0a58c" /><rect x={20} y={290} width={520} height={70} fill="#c9706a" />
    {v === 'sweat' ? Array.from({length: 5}, (_, i) => <circle key={i} cx={70 + i * 100} cy={150 - ((t * 60 + i * 20) % 90)} r={9} fill={C.eye} />) : null}
    {v === 'demodex' ? <g><rect x={250} y={150} width={40} height={180} fill="#7a4a3a" /><ellipse cx={270} cy={190 + Math.sin(t * 2) * 30} rx={10} ry={28} fill="#f2e6c9" /></g> : null}
    {!v ? Array.from({length: 8}, (_, i) => <rect key={i} x={30 + i * 64} y={140 - ((t * 25 + i * 15) % 120)} width={40} height={10} rx={4} fill="#f2d2b8" opacity={0.8} />) : null}
    <T x={280} y={410} c={C.skin}>{v === 'sweat' ? 'EVAPORATION = COOLING' : v === 'demodex' ? 'DEMODEX · COME OUT AT NIGHT' : 'DEAD CELLS SHED CONSTANTLY'}</T></g>)});
const eyeD: D = (lt, t, v) => {
  const pupil = v === 'dilate' ? 28 + 30 * ease(lt / 0.8) : 30;
  return {title: {pupil: 'LIGHT ENTERS THE PUPIL', retina: 'RETINA: LIGHT → ELECTRICITY', nerve: 'OPTIC NERVE → BRAIN', blind: 'THE BLIND SPOT', dilate: 'PUPILS WIDEN'}[v] ?? 'THE EYE', color: C.eye, body: (
    <g><circle cx={240} cy={200} r={150} fill="#f4f8ff" stroke={C.eye} strokeWidth={5} /><circle cx={100} cy={200} r={60} fill="#3a7ad0" /><circle cx={100} cy={200} r={pupil} fill="#02070f" />
      <path d="M 370 90 A 150 150 0 0 1 370 310" stroke={C.heart} strokeWidth={14} fill="none" opacity={v === 'retina' || v === 'blind' ? 1 : 0.5} />
      <line x1={390} y1={200} x2={540} y2={200} stroke={C.hormone} strokeWidth={18} opacity={v === 'nerve' || v === 'blind' ? 1 : 0.5} />
      {v === 'pupil' || v === 'retina' ? Array.from({length: 3}, (_, i) => <Arrow key={i} x1={0} y1={170 + i * 30} x2={360} y2={170 + i * 30} c={C.hormone} w={4} p={ease(((lt + i * 0.2) % 1.6) / 0.9)} />) : null}
      {v === 'nerve' ? <circle cx={390 + ((t * 150) % 150)} cy={200} r={12} fill={C.nerve} /> : null}
      {v === 'blind' ? <circle cx={385} cy={200} r={24} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="6 5" /> : null}
    </g>)};
};
const nvhD: D = (lt, t) => ({title: 'NERVES = CALLS · HORMONES = LETTERS', color: C.hormone, body: (
  <g><T x={20} y={110} a="start" c={C.nerve}>NERVE</T><line x1={160} y1={100} x2={540} y2={100} stroke={C.nerve} strokeWidth={6} /><circle cx={160 + ((t * 400) % 380)} cy={100} r={12} fill={C.nerve} />
    <T x={20} y={260} a="start" c={C.hormone}>HORMONE</T><rect x={180} y={230} width={360} height={50} rx={25} fill="#5a1620" />{Array.from({length: 4}, (_, i) => <rect key={i} x={190 + ((t * 60 + i * 90) % 340)} y={245} width={26} height={20} fill={C.hormone} />)}
    <T x={280} y={390} c="#fff" s={22}>FAST & LOCAL  vs  SLOW & EVERYWHERE</T></g>)});
const dayD: D = (lt, t, v) => ({title: v === 'night' ? 'MELATONIN RISES AT NIGHT' : 'CORTISOL RISES IN THE MORNING', color: v === 'night' ? C.clock : C.hormone, body: (
  <g>{v === 'night' ? (
    <g><circle cx={280} cy={200} r={90} fill={C.clock} opacity={0.95} /><circle cx={318} cy={175} r={80} fill="#071426" />
      {[[150, 110], [420, 130], [400, 270], [170, 280], [460, 210]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4 + (i % 2) * 2} fill="#fff" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}</g>
  ) : (() => { const rise = Math.min(1, lt / 1.2); const cy = 300 - 90 * rise; return (
    <g><clipPath id="hz"><rect x={0} y={0} width={560} height={300} /></clipPath>
      <g clipPath="url(#hz)"><circle cx={280} cy={cy} r={85} fill={C.hormone} />
        {Array.from({length: 9}, (_, i) => { const a = Math.PI + (i * Math.PI) / 8; return <line key={i} x1={280 + Math.cos(a) * 105} y1={cy + Math.sin(a) * 105} x2={280 + Math.cos(a) * 140} y2={cy + Math.sin(a) * 140} stroke={C.hormone} strokeWidth={8} strokeLinecap="round" opacity={rise} />; })}</g>
      <line x1={60} y1={300} x2={500} y2={300} stroke="#cfe9ff" strokeWidth={4} />
      <path d={`M470 ${270 - 40 * rise} l0 -60 m-18 18 l18 -18 l18 18`} fill="none" stroke={C.hormone} strokeWidth={6} strokeLinecap="round" />
      <T x={110} y={335} s={22} c="#cfe9ff">SUNRISE</T></g>); })()}<T x={280} y={380} c={v === 'night' ? C.clock : C.hormone}>{v === 'night' ? '→ TIME TO SLEEP' : '→ WAKE UP · & UNDER STRESS'}</T></g>)});
const clockD: D = (lt, t, v) => {
  const a = t * 0.8;
  return {title: v === 'rhythm' ? 'EVERYTHING RISES & FALLS' : v === 'jetlag' ? 'JET LAG: CLOCKS OUT OF SYNC' : 'A 24-HOUR CLOCK IN YOUR CELLS', color: C.clock, body: (
    <g>{v === 'rhythm' ? <g><polyline fill="none" stroke={C.hormone} strokeWidth={6} points={Array.from({length: 60}, (_, i) => `${20 + i * 9},${200 - Math.sin(i / 9 + t) * 90}`).join(' ')} /><T x={280} y={390} c={C.clock}>TEMPERATURE · HORMONES · DIGESTION</T></g>
      : v === 'jetlag' ? <g>{[150, 410].map((x, i) => <g key={x}><circle cx={x} cy={190} r={100} fill="none" stroke={C.clock} strokeWidth={6} /><line x1={x} y1={190} x2={x + Math.sin(a + i * 2.5) * 80} y2={190 - Math.cos(a + i * 2.5) * 80} stroke={C.hormone} strokeWidth={8} /></g>)}<T x={150} y={330} s={22}>BRAIN</T><T x={410} y={330} s={22}>LIVER</T></g>
      : <g><circle cx={280} cy={190} r={130} fill="none" stroke={C.clock} strokeWidth={8} /><line x1={280} y1={190} x2={280 + Math.sin(a) * 100} y2={190 - Math.cos(a) * 100} stroke={C.hormone} strokeWidth={10} /><T x={280} y={390} c={C.clock}>IN ALMOST EVERY CELL</T></g>}</g>)};
};
const webD: D = (lt, t) => {
  const nodes: Array<[string, string]> = [['BRAIN', C.brain], ['HEART', C.heart], ['LUNGS', C.lung], ['GUT', C.gut], ['LIVER', C.liver], ['HORMONES', C.hormone]];
  const P = nodes.map((_, i) => [280 + Math.cos((i / 6) * Math.PI * 2) * 170, 200 + Math.sin((i / 6) * Math.PI * 2) * 140]);
  return {title: 'A CONVERSATION, NOT A BOSS', color: C.hormone, body: (
    <g>{P.map((a, i) => P.map((b, j) => (j > i ? <line key={i + '-' + j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#fff" strokeWidth={2} opacity={0.25 + 0.5 * Math.max(0, Math.sin(t * 3 + i + j))} /> : null)))}
      {nodes.map(([n, c], i) => <g key={n}><circle cx={P[i][0]} cy={P[i][1]} r={20} fill={c} /><T x={P[i][0]} y={P[i][1] - 30} s={18} c={c}>{n}</T></g>)}</g>)};
};

const REG: Record<string, D> = {
  cells: cellsD, bacteria: bacteriaD, factory: factoryD, dna: dnaD, dnacopy: (lt, t) => dnaD(lt, t, 'copy'), ecg: ecgD, heartmap: heartmapD, valves: valvesD,
  capillary: capillaryD, bloodcells: bloodD, tree: treeD, alveoli: alveoliD, network: networkD, neuron: neuronD, sleep: sleepD, villi: villiD, mucus: mucusD,
  liverjobs: liverD, regrow: regrowD, nephron: nephronD, balance: balanceD, bone: boneD, remodel: remodelD, musclepair: musclePairD, sarcomere: sarcomereD,
  shiver: shiverD, microbes: microbesD, phago: phagoD, inflammation: inflammationD, antibody: antibodyD, memory: memoryD, vaccine: vaccineD,
  skinlayers: skinD, sweat: (lt, t) => skinD(lt, t, 'sweat'), demodex: (lt, t) => skinD(lt, t, 'demodex'), eye: eyeD, nervevshormone: nvhD,
  night: (lt, t) => dayD(lt, t, 'night'), morning: (lt, t) => dayD(lt, t, 'morning'), clock: clockD, rhythm: (lt, t) => clockD(lt, t, 'rhythm'), jetlag: (lt, t) => clockD(lt, t, 'jetlag'), web: webD,
};
export const INSET_KEYS = Object.keys(REG);

/** Left-side explainer panel; clear of the bottom CC area. */
export const Inset: React.FC<{id: string; lt: number; t: number; o: number; top?: number; scale?: number}> = ({id, lt, t, o, top = 215, scale = 1}) => {
  const [k, v = ''] = id.split(':');
  const d = REG[k];
  if (!d || o <= 0.01) return null;
  const {title, color, body} = d(lt, t, v);
  const pop = 1 + 2.70158 * Math.pow(cl(lt / 0.35) - 1, 3) + 1.70158 * Math.pow(cl(lt / 0.35) - 1, 2);
  // first-demo style: clean kicker title, thin border, no heavy outlines
  return (
    <div style={{position: 'absolute', left: 110, top, width: PW, opacity: o, transform: `scale(${scale * (0.94 + 0.06 * pop)})`, transformOrigin: 'left top'}}>
      <div style={{fontFamily: '"Inter", "Helvetica Neue", Arial, sans-serif', fontWeight: 700, fontSize: 24, color, letterSpacing: 5, marginBottom: 10, textTransform: 'uppercase'}}>● {title}</div>
      <div style={{width: PW, height: PH, borderRadius: 16, background: 'rgba(3,12,26,0.62)', border: `1.5px solid ${color}88`, overflow: 'hidden'}}>
        <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`}>{body}</svg>
      </div>
    </div>
  );
};
