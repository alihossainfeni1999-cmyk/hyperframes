import React from 'react';
import { clamp, rnd } from './lib';

/* ─────────── character sheet (locked) — "Bangla Cartoon Character Sheet" style ───────────
   big rounded-square heads, thin stick legs, flat clothes, thin dark outline. */
export type CharDef = {
  name: string;
  kind: 'man' | 'woman' | 'boy' | 'girl';
  skin: string;
  hair: string;
  top: string; // shirt / panjabi / sari colour
  bottom: string; // shorts / lungi / skirt colour
  outfit: 'shirt' | 'panjabi' | 'kurta' | 'sari' | 'girl';
  hairStyle?: 'flat' | 'part' | 'spiky' | 'curly' | 'braids' | 'bald';
  border?: string; // sari hem border / fold
  cap?: boolean;
  beard?: 'long' | 'big' | 'short';
  beardC?: string;
  glasses?: boolean;
  old?: boolean;
  coat?: boolean;
  straps?: boolean;
  check?: string; // lungi check colour
  hs?: number; // per-character head scale
  mous?: string; // moustache colour
  koti?: string; // waistcoat colour
  gamcha?: boolean;
  pants?: boolean; // full trousers instead of stick legs
  pagri?: string; // groom turban colour
  mala?: boolean; // flower garland
  sherwani?: boolean;
  jaw?: number; // narrower lower face (0..1)
  pat?: 'butta' | 'dots' | 'stripe' | 'check';
  patC?: string;
  h?: number;
};

const SK_L = '#f5d9bb', SK_M = '#e9c19a', SK_D = '#c99467';
export const CH: Record<string, CharDef> = {
  jsm: { name: 'জসিম', kind: 'man', skin: SK_M, hair: '#1f1611', top: '#5b8fc9', bottom: '#3d5f9a', check: '#24407e', outfit: 'kurta', hairStyle: 'part', mous: '#1f1611' },
  jsmW: { name: 'জসিম', kind: 'man', skin: SK_M, hair: '#1f1611', top: '#e8892f', bottom: '#3b4a5a', outfit: 'shirt', hairStyle: 'part', mous: '#1f1611', pants: true },
  lucky: { name: 'লাকি', kind: 'woman', skin: SK_M, hair: '#24170f', top: '#b83a4b', bottom: '#b83a4b', border: '#f2c14e', outfit: 'sari', pat: 'butta', patC: '#f3c9a8' },
  luckyC: { name: 'লাকি', kind: 'woman', skin: SK_M, hair: '#24170f', top: '#2b2b33', bottom: '#2b2b33', border: '#4a4a55', outfit: 'sari' },
  jamilaG: { name: 'জমিলা চাচি', kind: 'woman', skin: SK_M, hair: '#666', top: '#8a4fa6', bottom: '#8a4fa6', border: '#f2c14e', outfit: 'sari', old: true, glasses: true },
  halim: { name: 'হালিম মহাজন', kind: 'man', skin: SK_D, hair: '#1a120c', top: '#f1ece0', bottom: '#f1ece0', outfit: 'panjabi', hairStyle: 'bald', koti: '#5a2e1a', mous: '#1a120c', h: 1.04 },
  rahima: { name: 'রহিমা খালা', kind: 'woman', skin: SK_M, hair: '#4a3a30', top: '#e98a2f', bottom: '#e98a2f', border: '#8e3b12', outfit: 'sari', pat: 'dots', patC: '#f6c27a' },
  palash: { name: 'পলাশ', kind: 'man', skin: SK_M, hair: '#1c140f', top: '#3f9a6e', bottom: '#2b3345', outfit: 'shirt', hairStyle: 'spiky' },
  bubuG: { name: 'বুবু', kind: 'girl', skin: SK_M, hair: '#24170f', top: '#ffffff', bottom: '#2f5fa8', outfit: 'girl', hairStyle: 'braids' },
  bubu: { name: 'বুবু', kind: 'woman', skin: SK_M, hair: '#24170f', top: '#2f9a8f', bottom: '#2f9a8f', border: '#f2c14e', outfit: 'sari', pat: 'butta', patC: '#f6dc8a' },
  bubuT: { name: 'বুবু', kind: 'woman', skin: SK_M, hair: '#24170f', top: '#e8dcc0', bottom: '#e8dcc0', border: '#b8443a', outfit: 'sari', pat: 'stripe', patC: '#c9b48c' },
  bhaiK: { name: 'ভাই', kind: 'boy', skin: SK_M, hair: '#1f1611', top: '#d8473a', bottom: '#27306b', outfit: 'shirt', hairStyle: 'part' },
  bhaiT: { name: 'ভাই', kind: 'man', skin: SK_M, hair: '#1f1611', top: '#d8473a', bottom: '#27306b', outfit: 'shirt', hairStyle: 'part' },
  bhai: { name: 'ভাই', kind: 'man', skin: SK_M, hair: '#1f1611', top: '#2f7fc1', bottom: '#2b3345', outfit: 'shirt', hairStyle: 'part', pants: true },
  bhaiB: { name: 'বর', kind: 'man', skin: SK_M, hair: '#1f1611', top: '#f4e3b5', bottom: '#f8f2df', outfit: 'panjabi', hairStyle: 'part', pagri: '#e9c46a', mala: true, sherwani: true, mous: '#1f1611' },
  abbaR: { name: 'আব্বা', kind: 'man', skin: '#b98258', hair: '#cfcfc9', top: '#f1ece0', bottom: '#8a3a3a', check: '#5a1f1f', outfit: 'kurta', old: true, beard: 'short', beardC: '#e6e6e1', cap: true, jaw: 0.8, gamcha: true },
  manager: { name: 'ম্যানেজার', kind: 'man', skin: SK_M, hair: '#2a1b12', top: '#9aa3a8', bottom: '#26262b', outfit: 'shirt', hairStyle: 'part', glasses: true, pants: true, mous: '#2a1b12' },
  shoshurG: { name: 'শ্বশুর', kind: 'man', skin: SK_L, hair: '#c9c9c9', top: '#ffffff', bottom: '#ffffff', outfit: 'panjabi', hairStyle: 'bald', glasses: true, mous: '#c9c9c9', koti: '#7a4a2a' },
  khalu: { name: 'খালু', kind: 'man', skin: SK_D, hair: '#1a120c', top: '#f6f4ee', bottom: '#f6f4ee', outfit: 'panjabi', hairStyle: 'flat', beard: 'short', beardC: '#2a1b12', jaw: 0.85, glasses: true },
  guestM: { name: '', kind: 'man', skin: SK_L, hair: '#2a1b12', top: '#9b4a6a', bottom: '#2b3345', outfit: 'panjabi', hairStyle: 'flat' },
  girlA: { name: '', kind: 'girl', skin: SK_M, hair: '#24170f', top: '#e06b9a', bottom: '#5a3d8a', outfit: 'girl', hairStyle: 'braids' },
  girlB: { name: '', kind: 'girl', skin: SK_D, hair: '#24170f', top: '#f2c14e', bottom: '#2f5fa8', outfit: 'girl', hairStyle: 'braids' },
  rashed: { name: 'রাশেদ', kind: 'man', skin: SK_L, hair: '#231812', top: '#e2513a', bottom: '#1f1f22', outfit: 'shirt', hairStyle: 'flat' },
  rashedY: { name: 'রাশেদ', kind: 'man', skin: SK_L, hair: '#231812', top: '#e2513a', bottom: '#1f1f22', outfit: 'shirt', hairStyle: 'flat' },
  amma: { name: 'আম্মা', kind: 'woman', skin: SK_L, hair: '#bbb', top: '#f4f1ea', bottom: '#f4f1ea', border: '#3f9a5a', outfit: 'sari', glasses: true, old: true, pat: 'dots', patC: '#b9c9bd' },
  ammaY: { name: 'আম্মা', kind: 'woman', skin: SK_L, hair: '#3a2a20', top: '#a8465a', bottom: '#a8465a', border: '#e9c46a', outfit: 'sari', pat: 'butta', patC: '#f3dcc0' },
  abba: { name: 'আব্বা', kind: 'man', skin: SK_L, hair: '#e9e9e9', top: '#f6f4ee', bottom: '#f6f4ee', outfit: 'panjabi', cap: true, beard: 'long', old: true },
  sohel: { name: 'সোহেল', kind: 'man', skin: SK_M, hair: '#1c140f', top: '#e0a530', bottom: '#2b3345', outfit: 'shirt', hairStyle: 'spiky' },
  sharmin: { name: 'শারমিন', kind: 'woman', skin: SK_L, hair: '#2a1a12', top: '#d8473a', bottom: '#d8473a', border: '#f2c14e', outfit: 'sari' },
  rina: { name: 'রিনা', kind: 'girl', skin: SK_L, hair: '#24170f', top: '#ffffff', bottom: '#27306b', outfit: 'girl', hairStyle: 'braids' },
  rinaW: { name: 'রিনা', kind: 'woman', skin: SK_L, hair: '#24170f', top: '#e06b9a', bottom: '#e06b9a', border: '#3f9a5a', outfit: 'sari' },
  kamal: { name: 'কামাল', kind: 'man', skin: SK_M, hair: '#1a120c', top: '#f7f5ef', bottom: '#3d63b8', check: '#24407e', outfit: 'kurta', hairStyle: 'curly', beard: 'big', straps: true },
  jasim: { name: 'জসিম', kind: 'man', skin: SK_M, hair: '#2a1b12', top: '#4a74d1', bottom: '#26262b', outfit: 'shirt', hairStyle: 'part', glasses: true },
  apa: { name: 'আপা', kind: 'woman', skin: SK_M, hair: '#2a1a12', top: '#e98a2f', bottom: '#e98a2f', border: '#8e3b12', outfit: 'sari' },
  kid1: { name: '', kind: 'boy', skin: SK_L, hair: '#1f1611', top: '#e2513a', bottom: '#27306b', outfit: 'shirt', hairStyle: 'flat' },
  kid2: { name: '', kind: 'girl', skin: SK_L, hair: '#1f1611', top: '#f7d046', bottom: '#2a7a6a', outfit: 'girl', hairStyle: 'braids' },
  shoshur: { name: '', kind: 'man', skin: SK_M, hair: '#d0d0d0', top: '#e9dcc0', bottom: '#e9dcc0', outfit: 'panjabi', cap: true, beard: 'long', old: true },
  shashuri: { name: '', kind: 'woman', skin: SK_M, hair: '#aaa', top: '#8a63a6', bottom: '#8a63a6', border: '#e7d27a', outfit: 'sari', old: true },
  w1: { name: '', kind: 'man', skin: SK_D, hair: '#1a120c', top: '#3f9a6e', bottom: '#26262b', outfit: 'shirt', hairStyle: 'flat' },
  w2: { name: '', kind: 'man', skin: SK_M, hair: '#1a120c', top: '#2f8f9d', bottom: '#26262b', outfit: 'shirt', hairStyle: 'spiky' },
  w3: { name: '', kind: 'man', skin: SK_D, hair: '#1a120c', top: '#8b8f96', bottom: '#26262b', outfit: 'shirt', hairStyle: 'part' },
  rafi: { name: 'রাফি', kind: 'man', skin: SK_L, hair: '#1f1611', top: '#2f7fc1', bottom: '#2b3345', outfit: 'shirt', hairStyle: 'part' },
  rafiK: { name: 'রাফি', kind: 'boy', skin: SK_L, hair: '#1f1611', top: '#2f7fc1', bottom: '#27306b', outfit: 'shirt', hairStyle: 'part' },
  rahela: { name: 'রাহেলা', kind: 'woman', skin: SK_M, hair: '#4a3a30', top: '#2f9a8f', bottom: '#2f9a8f', border: '#f2c14e', outfit: 'sari' },
  karim: { name: 'করিম মিয়া', kind: 'man', skin: SK_D, hair: '#d4d4d4', top: '#c8a06a', bottom: '#5a4a3a', outfit: 'shirt', hairStyle: 'flat', beard: 'big' },
  karimY: { name: 'করিম মিয়া', kind: 'man', skin: SK_M, hair: '#1a120c', top: '#3f9a6e', bottom: '#2b3345', outfit: 'shirt', hairStyle: 'flat' },
  jamila: { name: 'জমিলা চাচি', kind: 'woman', skin: SK_M, hair: '#666', top: '#8a4fa6', bottom: '#8a4fa6', border: '#f2c14e', outfit: 'sari', old: true },
  piyon: { name: 'পিয়ন', kind: 'man', skin: SK_M, hair: '#2a1b12', top: '#c9a24a', bottom: '#4a3b2a', outfit: 'shirt', hairStyle: 'part' },
  kid3: { name: '', kind: 'boy', skin: SK_M, hair: '#1f1611', top: '#f7f5ef', bottom: '#f7f5ef', outfit: 'shirt', hairStyle: 'flat' },
  doctor: { name: 'ডাক্তার', kind: 'man', skin: SK_M, hair: '#2a1b12', top: '#4a74d1', bottom: '#26262b', outfit: 'shirt', hairStyle: 'part', glasses: true, coat: true },

  // ── option sets (choose one) ──
  oA1: { name: 'A1', kind: 'man', skin: SK_D, hair: '#8a8a8a', top: '#c8a06a', bottom: '#4a7a5a', check: '#2d4f3a', outfit: 'kurta', hairStyle: 'flat', old: true, beard: 'short', beardC: '#cfcfc9', cap: true, jaw: 0.8 },
  oA2: { name: 'A2', kind: 'man', skin: SK_D, hair: '#9a9a9a', top: '#e4dccb', bottom: '#3d5f9a', check: '#24407e', outfit: 'kurta', hairStyle: 'bald', old: true, mous: '#bdbdb8', gamcha: true },
  oA3: { name: 'A3', kind: 'man', skin: '#b98258', hair: '#5a5a5a', top: '#8a9aa0', bottom: '#7a4a3a', check: '#4a2a20', outfit: 'kurta', hairStyle: 'flat', old: true, beard: 'short', beardC: '#7d7d78', jaw: 0.8, gamcha: true },
  oA4: { name: 'A4', kind: 'man', skin: SK_D, hair: '#a5a5a5', top: '#6d8fb8', bottom: '#5a7a4a', check: '#33502a', outfit: 'kurta', hairStyle: 'flat', old: true, mous: '#d0d0cb' },
  oA5: { name: 'A5', kind: 'man', skin: '#b98258', hair: '#cfcfc9', top: '#f1ece0', bottom: '#8a3a3a', check: '#5a1f1f', outfit: 'kurta', old: true, beard: 'short', beardC: '#e6e6e1', cap: true, jaw: 0.8, gamcha: true },
  oA6: { name: 'A6', kind: 'man', skin: SK_D, hair: '#7a7a7a', top: '#b39b72', bottom: '#2f5f6a', check: '#1d3d45', outfit: 'kurta', hairStyle: 'bald', old: true, beard: 'short', beardC: '#a9a9a4', jaw: 0.8 },
  oS1: { name: 'S1', kind: 'man', skin: SK_L, hair: '#d2d2d2', top: '#efe6d0', bottom: '#efe6d0', outfit: 'panjabi', hairStyle: 'part', glasses: true, mous: '#2a1b12', koti: '#2b2b33' },
  oS2: { name: 'S2', kind: 'man', skin: SK_L, hair: '#c9c9c9', top: '#ffffff', bottom: '#ffffff', outfit: 'panjabi', hairStyle: 'bald', glasses: true, mous: '#c9c9c9', koti: '#7a4a2a' },
  oS3: { name: 'S3', kind: 'man', skin: SK_L, hair: '#1a120c', top: '#cfe0f2', bottom: '#2b3345', outfit: 'shirt', hairStyle: 'part', glasses: true, mous: '#1a120c', old: true },
  oS4: { name: 'S4', kind: 'man', skin: '#f0cfa8', hair: '#bdbdbd', top: '#f6f1e4', bottom: '#f6f1e4', outfit: 'panjabi', hairStyle: 'flat', glasses: true, beard: 'short', beardC: '#bdbdbd', jaw: 0.85, koti: '#6b1f2e' },
  oS5: { name: 'S5', kind: 'man', skin: SK_L, hair: '#151010', top: '#e2c27a', bottom: '#f3ecd9', outfit: 'panjabi', hairStyle: 'flat', mous: '#151010' },
  oS6: { name: 'S6', kind: 'man', skin: '#f0cfa8', hair: '#a8a8a8', top: '#f0e9d8', bottom: '#f0e9d8', outfit: 'panjabi', hairStyle: 'bald', mous: '#a8a8a8', koti: '#1f2f5a', old: true },
  oK1: { name: 'K1', kind: 'man', skin: SK_M, hair: '#2a1b12', top: '#7a5a9a', bottom: '#e9e4d8', outfit: 'panjabi', hairStyle: 'flat' },
  oK2: { name: 'K2', kind: 'man', skin: SK_M, hair: '#1a120c', top: '#3f8a5a', bottom: '#f1ece0', outfit: 'panjabi', cap: true, beard: 'short', beardC: '#1f1611', jaw: 0.85 },
  oK3: { name: 'K3', kind: 'man', skin: SK_M, hair: '#1a120c', top: '#e08a3a', bottom: '#2b3345', outfit: 'shirt', hairStyle: 'curly', mous: '#1a120c' },
  oK4: { name: 'K4', kind: 'man', skin: '#d9ad80', hair: '#1a120c', top: '#7fb6d9', bottom: '#f1ece0', outfit: 'panjabi', hairStyle: 'part', mous: '#1a120c' },
  oK5: { name: 'K5', kind: 'man', skin: SK_M, hair: '#2a1b12', top: '#9b3a4a', bottom: '#f1ece0', outfit: 'panjabi', hairStyle: 'spiky', mous: '#2a1b12', koti: '#c9a24a' },
  oK6: { name: 'K6', kind: 'man', skin: SK_D, hair: '#1a120c', top: '#f6f4ee', bottom: '#f6f4ee', outfit: 'panjabi', hairStyle: 'flat', beard: 'short', beardC: '#2a1b12', jaw: 0.85, glasses: true },
};

export type Expr = 'neutral' | 'smile' | 'happy' | 'sad' | 'cry' | 'shock' | 'angry' | 'worry' | 'tired' | 'sleep' | 'awkward' | 'fear' | 'teary' | 'tearsmile';
export type Arm = 'open' | 'explain' | 'lap' | 'reach' | 'down' | 'phone' | 'point' | 'chest' | 'up' | 'hold' | 'hug' | 'scratch' | 'give' | 'stick' | 'eat' | 'cover' | 'head' | 'pray' | 'fist';
export type Item = 'pillow' | 'bag' | 'plate' | 'bowl' | 'sweet' | 'kantha' | 'money' | 'cup' | 'phone' | 'key' | 'suitcase' | 'giftbag' | 'env' | 'sweetbox' | 'notebook' | 'watchbox' | 'card' | 'pen' | 'none';
export type View = 'front' | 'tq' | 'side';

export type PuppetProps = {
  c: string;
  frame: number;
  expr?: Expr;
  talking?: boolean;
  armR?: Arm;
  armL?: Arm;
  itemR?: Item;
  itemL?: Item;
  hold?: Item;
  pose?: 'stand' | 'sit' | 'sitGround';
  walking?: boolean;
  look?: number;
  lookY?: number;
  tilt?: number;
  nod?: number;
  seed?: number;
  blush?: boolean;
  view?: View;
  cough?: boolean;
  earring?: boolean;
};

const OUT = '#2b2018';
const SW = 3.2;

const darken = (hex: string, k = 0.78) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`;
};

export const ItemShape: React.FC<{ it: Item; x: number; y: number; s?: number }> = ({ it, x, y, s = 1 }) => {
  const g = (ch: React.ReactNode) => <g transform={`translate(${x},${y}) scale(${s})`}>{ch}</g>;
  switch (it) {
    case 'pillow': return g(<><rect x={-62} y={-26} width={124} height={52} rx={24} fill="#f4f1e8" stroke={OUT} strokeWidth={3} /><path d="M-40 -6 Q0 8 40 -6" stroke="#c9c2ae" strokeWidth={3} fill="none" /></>);
    case 'kantha': return g(<><rect x={-70} y={-20} width={140} height={40} rx={8} fill="#c0392b" stroke={OUT} strokeWidth={3} /><path d="M-62 -8 h124 M-62 8 h124" stroke="#f1c40f" strokeWidth={3} strokeDasharray="8 6" /></>);
    case 'bag': return g(<><rect x={-36} y={-30} width={72} height={60} rx={8} fill="#6b4f2a" stroke={OUT} strokeWidth={3} /><path d="M-18 -30 Q0 -52 18 -30" stroke={OUT} strokeWidth={4} fill="none" /></>);
    case 'giftbag': return g(<><rect x={-30} y={-34} width={60} height={62} rx={4} fill="#e84393" stroke={OUT} strokeWidth={3} /><path d="M-14 -34 Q0 -56 14 -34" stroke={OUT} strokeWidth={3} fill="none" /><rect x={-30} y={-14} width={60} height={8} fill="#fdcb6e" /></>);
    case 'suitcase': return g(<><rect x={-46} y={-60} width={92} height={110} rx={10} fill="#2d3436" stroke={OUT} strokeWidth={3} /><rect x={-16} y={-76} width={32} height={18} rx={6} fill="none" stroke={OUT} strokeWidth={5} /><path d="M-46 -10 h92" stroke="#636e72" strokeWidth={4} /></>);
    case 'plate': return g(<><ellipse cx={0} cy={0} rx={52} ry={16} fill="#ecf0f1" stroke={OUT} strokeWidth={3} /><ellipse cx={-6} cy={-6} rx={30} ry={9} fill="#fff8e1" /><ellipse cx={16} cy={-8} rx={14} ry={6} fill="#d35400" /></>);
    case 'bowl': return g(<><path d="M-44 -10 Q0 50 44 -10 Z" fill="#bdc3c7" stroke={OUT} strokeWidth={3} /><ellipse cx={0} cy={-10} rx={44} ry={10} fill="#a0522d" stroke={OUT} strokeWidth={3} /></>);
    case 'sweet': return g(<><circle cx={0} cy={0} r={16} fill="#f5e6c8" stroke={OUT} strokeWidth={3} /><circle cx={-4} cy={-5} r={4} fill="#fff" /></>);
    case 'cup': return g(<><path d="M-14 -18 h28 l-4 34 h-20 Z" fill="#dfe6e9" stroke={OUT} strokeWidth={3} /><rect x={-12} y={-12} width={24} height={10} fill="#a0522d" /></>);
    case 'money': return g(<><rect x={-34} y={-18} width={68} height={36} rx={3} fill="#7bc67b" stroke="#2e7d32" strokeWidth={3} /><circle cx={0} cy={0} r={9} fill="none" stroke="#2e7d32" strokeWidth={3} /><text x={0} y={6} fontSize={14} textAnchor="middle" fill="#2e7d32" fontWeight={800}>৳</text></>);
    case 'phone': return g(<><rect x={-14} y={-26} width={28} height={52} rx={6} fill="#222" stroke="#000" strokeWidth={2} /><rect x={-10} y={-20} width={20} height={36} rx={2} fill="#74b9ff" /></>);
    case 'key': return g(<><circle cx={-10} cy={0} r={10} fill="none" stroke="#f1c40f" strokeWidth={5} /><path d="M0 0 h26 M18 0 v8 M24 0 v6" stroke="#f1c40f" strokeWidth={5} /></>);
    case 'env': return g(<><rect x={-40} y={-25} width={80} height={50} rx={3} fill="#fbf8f0" stroke={OUT} strokeWidth={3} /><path d="M-40 -25 L0 4 L40 -25" fill="none" stroke={OUT} strokeWidth={2.5} /></>);
    case 'sweetbox': return g(<><rect x={-44} y={-30} width={88} height={56} rx={4} fill="#fff1d6" stroke={OUT} strokeWidth={3} /><rect x={-44} y={-30} width={88} height={16} fill="#e84393" stroke={OUT} strokeWidth={3} /><path d="M0 -30 V26" stroke="#e84393" strokeWidth={6} /><path d="M-10 -38 q10 10 20 0" stroke={OUT} strokeWidth={3} fill="none" /></>);
    case 'notebook': return g(<><rect x={-34} y={-44} width={68} height={88} rx={4} fill="#7a4a8a" stroke={OUT} strokeWidth={3} /><rect x={-22} y={-30} width={44} height={22} rx={3} fill="#f6f0dc" /></>);
    case 'watchbox': return g(<><rect x={-34} y={-22} width={68} height={44} rx={6} fill="#1f3a5a" stroke={OUT} strokeWidth={3} /><path d="M-34 -6 H34" stroke="#d4a531" strokeWidth={4} /></>);
    case 'card': return g(<><rect x={-40} y={-28} width={80} height={56} rx={4} fill="#8a1c2c" stroke={OUT} strokeWidth={3} /><rect x={-32} y={-20} width={64} height={40} fill="none" stroke="#d4a531" strokeWidth={2} /></>);
    case 'pen': return g(<><rect x={-4} y={-34} width={8} height={56} rx={3} fill="#1d2a6b" stroke={OUT} strokeWidth={2} /><path d="M-4 22 L0 34 L4 22 Z" fill="#d4a531" /></>);
    default: return null;
  }
};

/* ── geometry (puppet units, feet at 0, up = negative) ── */
const SH = -272; // shoulder line / shirt top
const HIP = -152; // shirt bottom
const HW = 94; // half head width
const HH = 182; // head height
const HEAD_CY = SH - HH / 2 + 10; // -353
const KID_BODY = 0.62, KID_HEAD = 1.12;
const HEAD_S = 0.56; // overall head size (user: smaller heads)
const sitDyOf = (pose?: string) => (pose === 'sit' ? 20 : pose === 'sitGround' ? 120 : 0);

type P2 = [number, number];
const armTarget = (a: Arm, side: 1 | -1, Y0: number, hcy: number, sitDy: number, sx: number, hw = HW, hh = HH): { elbow: P2; hand: P2 } => {
  switch (a) {
    case 'phone': return { elbow: [sx + 30 * side, Y0 + 60], hand: [(hw - 6) * side, hcy + hh * 0.18] };
    case 'point': return { elbow: [sx + 46 * side, Y0 + 20], hand: [sx + 104 * side, Y0 - 14] };
    case 'chest': return { elbow: [sx + 18 * side, Y0 + 70], hand: [-6 * side, Y0 + 44] };
    case 'up': return { elbow: [sx + 40 * side, Y0 - 40], hand: [sx + 54 * side, Y0 - 120] };
    case 'hold': return { elbow: [sx + 12 * side, Y0 + 64], hand: [20 * side, Y0 + 88] };
    case 'open': return { elbow: [sx + 32 * side, Y0 + 58], hand: [sx + 78 * side, Y0 + 66] };
    case 'explain': return { elbow: [sx + 36 * side, Y0 + 50], hand: [sx + 52 * side, Y0 + 8] };
    case 'lap': return { elbow: [sx + 16 * side, Y0 + 62], hand: [sx * 0.4, Y0 + 122] };
    case 'reach': return { elbow: [sx + 26 * side, Y0 + 70], hand: [sx + 74 * side, Y0 + 104] };
    case 'hug': return { elbow: [sx + 52 * side, Y0 + 16], hand: [sx + 104 * side, Y0 + 10] };
    case 'scratch':
    case 'head': return { elbow: [sx + 56 * side, Y0 - 50], hand: [hw * 0.5 * side, hcy - hh / 2 + 6] };
    case 'give': return { elbow: [sx + 26 * side, Y0 + 64], hand: [sx + 88 * side, Y0 + 62] };
    case 'stick': return { elbow: [sx + 18 * side, Y0 + 66], hand: [sx + 34 * side, Y0 + 126] };
    case 'eat': return { elbow: [sx + 28 * side, Y0 + 66], hand: [14 * side, hcy + hh * 0.32] };
    case 'cover': return { elbow: [sx + 30 * side, Y0 + 24], hand: [20 * side, hcy + hh * 0.03] };
    case 'pray': return { elbow: [sx + 18 * side, Y0 + 64], hand: [6 * side, Y0 + 40] };
    case 'fist': return { elbow: [sx + 30 * side, Y0 + 36], hand: [sx + 38 * side, Y0 - 36] };
    default:
      if (sitDy >= 100) return { elbow: [sx + 12 * side, Y0 + 62], hand: [sx - 2 * side, Y0 + 112] };
      if (sitDy > 0) return { elbow: [sx + 16 * side, Y0 + 62], hand: [sx * 0.4, Y0 + 122] };
      return { elbow: [sx + 6 * side, Y0 + 64], hand: [sx + 8 * side, Y0 + 128] };
  }
};

const SariFill: React.FC<{ id: string; base: string; kind: string; c: string }> = ({ id, base, kind, c }) => (
  <pattern id={id} width={kind === 'stripe' ? 16 : 34} height={34} patternUnits="userSpaceOnUse">
    <rect width={40} height={40} fill={base} />
    {kind === 'butta' && <g fill={c}><circle cx={8} cy={8} r={2.6} /><circle cx={4.5} cy={8} r={2} /><circle cx={11.5} cy={8} r={2} /><circle cx={8} cy={4.5} r={2} /><circle cx={8} cy={11.5} r={2} /><circle cx={25} cy={25} r={2.6} /><circle cx={21.5} cy={25} r={2} /><circle cx={28.5} cy={25} r={2} /><circle cx={25} cy={21.5} r={2} /><circle cx={25} cy={28.5} r={2} /></g>}
    {kind === 'dots' && <g fill={c}><circle cx={8} cy={8} r={2.4} /><circle cx={25} cy={25} r={2.4} /></g>}
    {kind === 'stripe' && <path d="M4 0 V34 M8 0 V34" stroke={c} strokeWidth={1.6} opacity={0.7} />}
    {kind === 'check' && <path d="M17 0 V34 M0 17 H34" stroke={c} strokeWidth={3} opacity={0.6} />}
  </pattern>
);
const CheckFill: React.FC<{ id: string; base: string; line: string }> = ({ id, base, line }) => (
  <pattern id={id} width={18} height={18} patternUnits="userSpaceOnUse">
    <rect width={18} height={18} fill={base} />
    <path d="M9 0 V18 M0 9 H18" stroke={line} strokeWidth={4} opacity={0.75} />
    <path d="M0 0 H18 M0 0 V18" stroke="#ffffff" strokeWidth={1.2} opacity={0.35} />
  </pattern>
);

export const Puppet: React.FC<PuppetProps> = (p) => {
  const d = CH[p.c];
  const f = p.frame;
  const seed = p.seed ?? p.c.length * 7;
  const woman = d.kind === 'woman';
  const kid = d.kind === 'boy' || d.kind === 'girl';
  const expr: Expr = p.expr ?? (CH[p.c].outfit === 'sari' && CH[p.c].old ? 'smile' : 'neutral');
  const pose = p.pose ?? 'stand';
  const view: View = p.view ?? (p.walking ? 'side' : 'tq');
  const sitDy = sitDyOf(pose);
  const skin = d.skin;
  const uid = `${p.c}${seed}`;
  /* cough: 22-frame cycle, spasm in first 10 frames */
  const cc = (f + seed) % 22;
  const ck = p.cough && cc < 10 ? Math.sin((Math.PI * cc) / 10) : 0;

  /* face state */
  const bl = (f + seed * 13) % 113;
  let eyeState: 'open' | 'closed' | 'half' | 'squeeze' | 'happy' | 'round' = 'open';
  if (expr === 'sleep') eyeState = 'closed';
  else if (expr === 'happy') eyeState = 'happy';
  else if (expr === 'cry') eyeState = 'squeeze';
  else if (expr === 'shock' || expr === 'fear') eyeState = 'round';
  else if (expr === 'sad' || expr === 'tired' || expr === 'awkward') eyeState = 'half';
  if (bl < 4 && (eyeState === 'open' || eyeState === 'round')) eyeState = 'closed';
  if (ck > 0.25) eyeState = 'squeeze';

  const talkOpen = p.talking ? rnd(Math.floor((f + seed) / 3)) > 0.35 : false;
  const breath = Math.sin((f + seed * 5) / 22) * 1.4;
  const walkBob = p.walking ? -Math.abs(Math.sin(f / 4.2)) * 7 : 0;
  const talkNod = p.talking ? Math.sin(f / 5) * 1.4 : 0;
  const headTilt = (p.tilt ?? (expr === 'sad' ? -4 : expr === 'cry' ? -6 : 0)) + talkNod + (p.nod ?? 0) + ck * 9;
  const px = clamp(p.look ?? (view === 'front' ? 0 : 0.5), -1, 1), py = clamp(p.lookY ?? (expr === 'sad' || expr === 'cry' ? 0.6 : 0), -1, 1);
  const lp = p.walking ? Math.sin(f / 4.2) : 0;

  const bw = view === 'side' ? 0.62 : view === 'tq' ? 0.9 : 1; // body width factor
  const tw = 42 * bw; // half torso width
  const shY = SH + sitDy;
  const hipY = HIP + sitDy;
  const Y0 = shY + 10;
  const legC = OUT;

  /* ─── lower body ─── */
  const legs = (top: number, spread = 15) => {
    if (pose === 'stand') {
      const a = view === 'side' ? lp * 26 : lp * 10;
      const xs = view === 'side' ? [0 + a, 0 - a] : [-spread * bw + a * 0.6, spread * bw - a * 0.6];
      const footDx = view === 'front' ? 0 : 8;
      return (
        <g>
          <path d={`M${-spread * bw * (view === 'side' ? 0 : 1)} ${top} L${xs[0]} -8 M${spread * bw * (view === 'side' ? 0 : 1)} ${top} L${xs[1]} -8`} stroke={legC} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={xs[0] + footDx - (view === 'front' ? 6 : 0)} cy={-6} rx={view === 'front' ? 13 : 15} ry={7} fill="#1b120c" />
          <ellipse cx={xs[1] + footDx + (view === 'front' ? 6 : 0)} cy={-6} rx={view === 'front' ? 13 : 15} ry={7} fill="#1b120c" />
        </g>
      );
    }
    if (pose === 'sit') {
      return (
        <g>
          <path d={`M${-spread * bw} ${hipY + 10} L${-spread * bw} -8 M${spread * bw} ${hipY + 10} L${spread * bw} -8`} stroke={legC} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={-spread * bw + 4} cy={-6} rx={14} ry={7} fill="#1b120c" />
          <ellipse cx={spread * bw + 6} cy={-6} rx={14} ry={7} fill="#1b120c" />
        </g>
      );
    }
    return (
      <g>
        <path d={`M-58 -14 L40 -30 M58 -14 L-40 -30`} stroke={legC} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={-64} cy={-12} rx={12} ry={7} fill="#1b120c" /><ellipse cx={64} cy={-12} rx={12} ry={7} fill="#1b120c" />
      </g>
    );
  };

  let lower: React.ReactNode = null;
  let torso: React.ReactNode = null;
  const defs: React.ReactNode[] = [];

  if (d.outfit === 'sari') {
    const bd = d.border ?? darken(d.top, 0.7);
    let sari = d.top;
    if (d.pat) { const sid = `sp${uid}`; defs.push(<SariFill key="sp" id={sid} base={d.top} kind={d.pat} c={d.patC ?? bd} />); sari = `url(#${sid})`; }
    const botW = 56 * bw;
    if (pose === 'stand') {
      lower = (
        <g>
          {legs(-40, 14)}
          <path d={`M${-tw} ${shY + 4} L${-botW} -18 Q0 -12 ${botW} -18 L${tw} ${shY + 4} Z`} fill={sari} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M${-botW + 1} -29 Q0 -23 ${botW - 1} -29`} stroke={bd} strokeWidth={14} fill="none" />
          <path d={`M${-botW + 2} -38 Q0 -32 ${botW - 2} -38`} stroke={darken(bd, 0.75)} strokeWidth={2.4} fill="none" />
          <path d={`M${-botW + 2} -26 Q0 -20 ${botW - 2} -26`} stroke="#fff" strokeWidth={2} strokeDasharray="4 5" fill="none" opacity={0.7} />
          <path d={`M${-botW} -18 Q0 -12 ${botW} -18`} stroke={OUT} strokeWidth={SW} fill="none" />
        </g>
      );
    } else if (pose === 'sit') {
      lower = (
        <g>
          {legs(-40, 14)}
          <path d={`M${-tw - 4} ${hipY + 20} L${-botW + 4} ${-38} Q0 -32 ${botW - 4} -38 L${tw + 4} ${hipY + 20} Z`} fill={sari} stroke={OUT} strokeWidth={SW} />
          <path d={`M${-botW + 6} -48 Q0 -42 ${botW - 6} -48`} stroke={bd} strokeWidth={12} fill="none" />
          {/* lap: thighs toward the viewer, two knees */}
          <path d={`M${-tw - 6} ${hipY - 12} Q${-tw - 16} ${hipY + 8} ${-tw - 10} ${hipY + 30} Q${-tw * 0.5} ${hipY + 42} -2 ${hipY + 30} Q${tw * 0.5} ${hipY + 42} ${tw + 10} ${hipY + 30} Q${tw + 16} ${hipY + 8} ${tw + 6} ${hipY - 12} Z`} fill={sari} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M0 ${hipY + 4} V${hipY + 30}`} stroke={OUT} strokeWidth={2} opacity={0.5} />
        </g>
      );
    } else {
      lower = (
        <g>
          <path d="M-110 -6 Q-104 -64 -46 -74 H46 Q104 -64 110 -6 Z" fill={sari} stroke={OUT} strokeWidth={SW} />
          <path d="M-108 -16 H108" stroke={bd} strokeWidth={10} />
        </g>
      );
    }
    torso = (
      <g>
        <path d={`M${-tw} ${shY} Q${-tw - 6} ${shY + 50} ${-tw - 2} ${hipY + 8} H${tw + 2} Q${tw + 6} ${shY + 50} ${tw} ${shY} Q0 ${shY - 8} ${-tw} ${shY} Z`} fill={sari} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        {/* diagonal fold (aanchal) from left shoulder to right hip */}
        <path d={`M${-tw + 4} ${shY + 6} L${tw - 2} ${hipY - 4} L${tw - 2} ${hipY + 22} L${-tw + 2} ${shY + 36} Z`} fill={sari} stroke={OUT} strokeWidth={2.2} strokeLinejoin="round" />
        <path d={`M${-tw + 3} ${shY + 30} L${tw - 2} ${hipY + 16}`} stroke={bd} strokeWidth={9} />
        <path d={`M${-tw + 3} ${shY + 24} L${tw - 2} ${hipY + 10}`} stroke={darken(bd, 0.75)} strokeWidth={1.8} />
        {pose !== 'sitGround' && <path d={`M${-tw - 2} ${hipY + 10} H${tw + 2}`} stroke={OUT} strokeWidth={2.4} />}
      </g>
    );
  } else if (d.outfit === 'girl') {
    lower = (
      <g>
        {legs(hipY + 20, 13)}
        <path d={`M${-tw + 2} ${hipY - 8} L${-tw - 10} ${hipY + 34} Q0 ${hipY + 40} ${tw + 10} ${hipY + 34} L${tw - 2} ${hipY - 8} Z`} fill={d.bottom} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      </g>
    );
    torso = (
      <g>
        <path d={`M${-tw} ${shY} Q${-tw - 4} ${shY + 50} ${-tw + 2} ${hipY} H${tw - 2} Q${tw + 4} ${shY + 50} ${tw} ${shY} Q0 ${shY - 8} ${-tw} ${shY} Z`} fill={d.top} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        <path d={`M-12 ${shY - 3} L0 ${shY + 12} L12 ${shY - 3}`} fill="none" stroke={OUT} strokeWidth={2.2} />
      </g>
    );
  } else {
    // men
    const long = d.outfit === 'panjabi';
    const kurta = d.outfit === 'kurta';
    const shirtBot = long ? (pose === 'stand' ? -112 : hipY + 34) : hipY;
    if (long) {
      lower = (
        <g>
          {pose === 'stand' && <>
            <path d={`M${-13 * bw} ${-120} L${-13 * bw + lp * 8} -14 M${13 * bw} ${-120} L${13 * bw - lp * 8} -14`} stroke={OUT} strokeWidth={17} strokeLinecap="round" />
            <path d={`M${-13 * bw} ${-120} L${-13 * bw + lp * 8} -14 M${13 * bw} ${-120} L${13 * bw - lp * 8} -14`} stroke={d.bottom} strokeWidth={11} strokeLinecap="round" />
            <ellipse cx={-13 * bw + lp * 8 + (view === 'front' ? -4 : 6)} cy={-6} rx={14} ry={7} fill="#1b120c" /><ellipse cx={13 * bw - lp * 8 + (view === 'front' ? 4 : 8)} cy={-6} rx={14} ry={7} fill="#1b120c" />
          </>}
          {pose === 'sit' && <>
            <path d={`M${-15 * bw} ${hipY + 30} V-14 M${15 * bw} ${hipY + 30} V-14`} stroke={OUT} strokeWidth={17} strokeLinecap="round" />
            <path d={`M${-15 * bw} ${hipY + 30} V-14 M${15 * bw} ${hipY + 30} V-14`} stroke={d.bottom} strokeWidth={11} strokeLinecap="round" />
            <ellipse cx={-15 * bw + 4} cy={-6} rx={14} ry={7} fill="#1b120c" /><ellipse cx={15 * bw + 6} cy={-6} rx={14} ry={7} fill="#1b120c" />
          </>}
          {pose === 'sitGround' && <path d="M-108 -6 Q-100 -64 -44 -72 H44 Q100 -64 108 -6 Z" fill={d.bottom} stroke={OUT} strokeWidth={SW} />}
        </g>
      );
    } else if (kurta) {
      const cid = `ck${uid}`;
      defs.push(<CheckFill key="ck" id={cid} base={d.bottom} line={d.check ?? darken(d.bottom, 0.6)} />);
      lower = pose === 'sitGround'
        ? <path d="M-108 -6 Q-100 -64 -44 -72 H44 Q100 -64 108 -6 Z" fill={`url(#${cid})`} stroke={OUT} strokeWidth={SW} />
        : (
          <g>
            {legs(pose === 'sit' ? hipY + 40 : -60, 14)}
            <path d={`M${-tw - 2} ${hipY - 6} L${-tw - 6} ${pose === 'sit' ? hipY + 48 : -58} H${tw + 6} L${tw + 2} ${hipY - 6} Z`} fill={`url(#${cid})`} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          </g>
        );
    } else {
      // shirt + dark shorts + stick legs
      lower = pose === 'sitGround'
        ? <g><path d="M-104 -6 Q-98 -60 -44 -70 H44 Q98 -60 104 -6 Z" fill={d.bottom} stroke={OUT} strokeWidth={SW} /><path d="M-70 -26 Q-20 -40 20 -22 M70 -26 Q20 -40 -20 -22" stroke={OUT} strokeWidth={2.2} fill="none" opacity={0.6} /><ellipse cx={-60} cy={-8} rx={16} ry={8} fill="#1b120c" /><ellipse cx={60} cy={-8} rx={16} ry={8} fill="#1b120c" /></g>
        : (
          <g>
            {!d.pants && legs(hipY + (pose === 'sit' ? 40 : 26), 15)}
            {d.pants && pose === 'stand' && <>
              <path d={`M${-13 * bw} ${hipY + 10} L${-13 * bw + lp * 8} -14 M${13 * bw} ${hipY + 10} L${13 * bw - lp * 8} -14`} stroke={OUT} strokeWidth={19} strokeLinecap="round" />
              <path d={`M${-13 * bw} ${hipY + 10} L${-13 * bw + lp * 8} -14 M${13 * bw} ${hipY + 10} L${13 * bw - lp * 8} -14`} stroke={d.bottom} strokeWidth={13} strokeLinecap="round" />
              <ellipse cx={-13 * bw + lp * 8 + (view === 'front' ? -4 : 6)} cy={-6} rx={15} ry={7} fill="#1b120c" /><ellipse cx={13 * bw - lp * 8 + (view === 'front' ? 4 : 8)} cy={-6} rx={15} ry={7} fill="#1b120c" />
            </>}
            {d.pants && pose === 'sit' && <>
              <path d={`M${-15 * bw} ${hipY + 30} V-14 M${15 * bw} ${hipY + 30} V-14`} stroke={OUT} strokeWidth={19} strokeLinecap="round" />
              <path d={`M${-15 * bw} ${hipY + 30} V-14 M${15 * bw} ${hipY + 30} V-14`} stroke={d.bottom} strokeWidth={13} strokeLinecap="round" />
              <ellipse cx={-15 * bw + 4} cy={-6} rx={15} ry={7} fill="#1b120c" /><ellipse cx={15 * bw + 6} cy={-6} rx={15} ry={7} fill="#1b120c" />
            </>}
            {pose === 'sit'
              ? <path d={`M${-tw + 2} ${hipY - 6} L${-tw - 6} ${hipY + 30} Q${-tw - 6} ${hipY + 44} ${-tw + 12} ${hipY + 44} H${tw - 12} Q${tw + 6} ${hipY + 44} ${tw + 6} ${hipY + 30} L${tw - 2} ${hipY - 6} Z`} fill={d.bottom} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              : <path d={`M${-tw + 2} ${hipY - 6} L${-tw + 2} ${hipY + 28} H${tw - 2} L${tw - 2} ${hipY - 6} Z`} fill={d.bottom} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />}
            {pose === 'sit' && view !== 'side' && <path d={`M0 ${hipY + 14} V${hipY + 44}`} stroke="#000" strokeWidth={2} opacity={0.5} />}
            {view !== 'side' && <path d={`M0 ${hipY + 6} V${hipY + 28}`} stroke="#000" strokeWidth={2} opacity={0.5} />}
          </g>
        );
    }
    torso = (
      <g>
        <path d={`M${-tw} ${shY} Q${-tw - 4} ${shY + 40} ${-tw - (long ? 8 : 0)} ${shirtBot} H${tw + (long ? 8 : 0)} Q${tw + 4} ${shY + 40} ${tw} ${shY} Q0 ${shY - 8} ${-tw} ${shY} Z`} fill={d.top} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        {view !== 'side' && !long && !kurta && <path d={`M-14 ${shY - 3} L0 ${shY + 12} L14 ${shY - 3}`} fill={darken(d.top, 0.88)} stroke={OUT} strokeWidth={2.2} strokeLinejoin="round" />}
        {(long || kurta) && view !== 'side' && <path d={`M0 ${shY + 2} V${shY + 46}`} stroke={darken(d.top, 0.75)} strokeWidth={2.5} />}
        {long && <path d={`M${-tw + 8} ${shirtBot - 30} Q0 ${shirtBot - 22} ${tw - 8} ${shirtBot - 30}`} stroke={darken(d.top, 0.8)} strokeWidth={2} fill="none" />}
        {d.straps && <g>
          <path d={`M${-tw * 0.5} ${shY} L${-tw * 0.5} ${hipY - 4} M${tw * 0.5} ${shY} L${tw * 0.5} ${hipY - 4}`} stroke="#7d8088" strokeWidth={7} />
          <rect x={-tw * 0.5 - 7} y={hipY - 30} width={14} height={14} rx={3} fill="#9aa0a8" stroke={OUT} strokeWidth={1.6} />
          <rect x={tw * 0.5 - 7} y={hipY - 30} width={14} height={14} rx={3} fill="#9aa0a8" stroke={OUT} strokeWidth={1.6} />
        </g>}
        {d.koti && <g>
          <path d={`M${-tw} ${shY + 2} Q${-tw - 4} ${shY + 40} ${-tw - 4} ${hipY + 34} H${-5} V${shY + 34} Q${-16} ${shY + 6} ${-tw * 0.45} ${shY - 2} Z M${tw} ${shY + 2} Q${tw + 4} ${shY + 40} ${tw + 4} ${hipY + 34} H${5} V${shY + 34} Q${16} ${shY + 6} ${tw * 0.45} ${shY - 2} Z`} fill={d.koti} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {[0, 1, 2].map((i) => <circle key={i} cx={-12} cy={shY + 50 + i * 26} r={3.5} fill="#e8c76a" stroke={OUT} strokeWidth={1} />)}
          <path d={`M${-tw + 10} ${hipY - 6} h22`} stroke={darken(d.koti, 0.7)} strokeWidth={3} />
        </g>}
        {d.sherwani && <g>
          <path d={`M0 ${shY + 2} V${shirtBot - 4}`} stroke="#d4a531" strokeWidth={9} />
          {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={0} cy={shY + 22 + i * 30} r={4} fill="#fff3c4" stroke={OUT} strokeWidth={1.2} />)}
          <path d={`M${-tw - 6} ${shirtBot - 10} H${tw + 6}`} stroke="#d4a531" strokeWidth={8} />
        </g>}
        {d.mala && <g>{Array.from({ length: 15 }).map((_, i) => {
          const a = (i / 14) * Math.PI; const x = -Math.cos(a) * tw * 0.62, y = shY + 4 + Math.sin(a) * (hipY - shY) * 0.55;
          return <circle key={i} cx={x} cy={y} r={9} fill={i % 3 === 1 ? '#c0392b' : '#fbf6e6'} stroke={OUT} strokeWidth={1.4} />;
        })}<circle cx={0} cy={shY + 6 + (hipY - shY) * 0.55 + 16} r={12} fill="#e84393" stroke={OUT} strokeWidth={1.6} /></g>}
        {d.gamcha && <g>
          <path d={`M${-tw * 0.75} ${shY - 6} Q${-tw * 0.2} ${shY - 2} ${-tw * 0.1} ${shY + 18} L${-tw * 0.3} ${hipY - 6} L${-tw * 0.62} ${hipY - 2} L${-tw * 0.66} ${shY + 20} Z`} fill="#c8453c" stroke={OUT} strokeWidth={2.4} strokeLinejoin="round" />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-tw * 0.66} ${shY + 26 + i * 18} L${-tw * 0.18} ${shY + 24 + i * 18}`} stroke="#f3eadb" strokeWidth={3} opacity={0.8} />)}
          <path d={`M${-tw * 0.5} ${shY} V${hipY - 4}`} stroke="#f3eadb" strokeWidth={3} opacity={0.6} />
        </g>}
        {d.coat && <g>
          <path d={`M${-tw - 4} ${shY + 2} L${-tw - 10} ${hipY + 60} H${-6} L${-6} ${shY + 30} Z M${tw + 4} ${shY + 2} L${tw + 10} ${hipY + 60} H${6} L${6} ${shY + 30} Z`} fill="#ffffff" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M${-tw + 6} ${shY + 50} q8 30 26 18`} stroke="#5f6b75" strokeWidth={3.5} fill="none" /><circle cx={-tw + 32} cy={shY + 68} r={5} fill="#5f6b75" />
        </g>}
      </g>
    );
  }

  /* ─── arms ─── */
  const sxBase = (tw - 2);
  const drawArm = (a: Arm, side: 1 | -1, item?: Item) => {
    const sx = sxBase * side;
    const kbA = kid ? KID_BODY : 1, khA = (kid ? KID_HEAD : 1) * HEAD_S * (d.hs ?? 1);
    const hcyEff = (SH + sitDy) + ((HEAD_CY - SH) * khA) / kbA;
    const { elbow, hand } = armTarget(a, side, Y0, hcyEff, sitDy, sx, (HW * khA) / kbA, (HH * khA) / kbA);
    const sleeve = d.coat ? '#ffffff' : d.top;
    const path = `M${sx} ${Y0} L${elbow[0]} ${elbow[1]} L${hand[0]} ${hand[1]}`;
    const cuff: P2 = [elbow[0] + (hand[0] - elbow[0]) * 0.78, elbow[1] + (hand[1] - elbow[1]) * 0.78];
    return (
      <g>
        <path d={path} stroke={OUT} strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${sx} ${Y0} L${elbow[0]} ${elbow[1]} L${cuff[0]} ${cuff[1]}`} stroke={sleeve} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hand[0]} cy={hand[1]} r={8} fill={skin} stroke={OUT} strokeWidth={2.4} />
        {a === 'phone' && <g transform={`translate(${hand[0] + 2 * side},${hand[1] - 8}) rotate(${-8 * side})`}><rect x={-9} y={-20} width={18} height={36} rx={4} fill="#1e1e1e" /><rect x={-6} y={-16} width={12} height={26} rx={1.5} fill="#5dade2" /></g>}
        {a === 'stick' && <path d={`M${hand[0]} ${hand[1] - 14} L${hand[0] + 6 * side} ${-2}`} stroke="#6d4c2f" strokeWidth={7} strokeLinecap="round" />}
        {item && item !== 'none' && <ItemShape it={item} x={hand[0] + 6 * side} y={hand[1] - 10} s={0.7} />}
      </g>
    );
  };
  const armR = p.cough ? 'eat' : p.armR ?? 'down';
  const armL = p.armL ?? 'down';

  /* ─── head (drawn in head space; feature offset dx by view) ─── */
  const cy = HEAD_CY;
  const top = cy - HH / 2, bot = cy + HH / 2;
  const dx = view === 'front' ? 0 : view === 'tq' ? 16 : 46;
  const eyeGap = view === 'front' ? 30 : view === 'tq' ? 27 : 0;
  const ey = cy - 2;
  const eyes: [number, number][] = view === 'side' ? [[dx + 14, 1]] : [[dx - eyeGap, view === 'tq' ? 0.86 : 1], [dx + eyeGap, 1]];

  const Eye = (x: number, sc: number, i: number) => {
    const rx = 10.5 * sc, ry = 12;
    const s = eyeState;
    if (s === 'closed') return <path key={i} d={`M${x - rx} ${ey + 2} Q${x} ${ey + 9} ${x + rx} ${ey + 2}`} stroke={OUT} strokeWidth={3} fill="none" strokeLinecap="round" />;
    if (s === 'happy') return <path key={i} d={`M${x - rx} ${ey + 4} Q${x} ${ey - 9} ${x + rx} ${ey + 4}`} stroke={OUT} strokeWidth={3.2} fill="none" strokeLinecap="round" />;
    if (s === 'squeeze') return <path key={i} d={`M${x - rx} ${ey + 4} L${x} ${ey - 3} L${x + rx} ${ey + 4}`} stroke={OUT} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    const r = s === 'round' ? (expr === 'fear' ? 1.45 : 1.12) : 1;
    return (
      <g key={i}>
        <ellipse cx={x} cy={ey} rx={rx * r} ry={ry * r} fill="#fff" stroke={OUT} strokeWidth={2.4} />
        <circle cx={x + px * 3.5 * sc} cy={ey + py * 3 + (s === 'half' ? 3 : 1)} r={s === 'round' ? (expr === 'fear' ? 3.8 : 4.6) : 6} fill="#17100b" />
        {(expr === 'teary' || expr === 'tearsmile') && <g><circle cx={x + px * 3.5 * sc - 2.5} cy={ey + py * 3 + 3} r={1.3} fill="#fff" /><path d={`M${x - rx * 0.85} ${ey + ry * 0.55} Q${x} ${ey + ry + 2} ${x + rx * 0.85} ${ey + ry * 0.55}`} stroke="#7fc8f8" strokeWidth={3} fill="none" opacity={0.9} /></g>}
        <circle cx={x + px * 3.5 * sc + 2} cy={ey + py * 3 - 1.5} r={1.6} fill="#fff" />
        {s === 'half' && <path d={`M${x - rx - 1} ${ey - ry - 2} H${x + rx + 1} V${ey - 2} Q${x} ${ey + 1} ${x - rx - 1} ${ey - 2} Z`} fill={skin} />}
        {s === 'half' && <path d={`M${x - rx} ${ey - 2} Q${x} ${ey + 1} ${x + rx} ${ey - 2}`} stroke={OUT} strokeWidth={2.6} fill="none" />}
        {d.kind === 'girl' && <path d={`M${x + rx * 0.7} ${ey - ry * 0.7} l5 -5 M${x + rx} ${ey - 3} l6 -2 M${x - rx * 0.7} ${ey - ry * 0.7} l-5 -5`} stroke={OUT} strokeWidth={2} strokeLinecap="round" />}
      </g>
    );
  };

  const browAng = expr === 'angry' ? 1 : expr === 'sad' || expr === 'cry' || expr === 'worry' || expr === 'tired' || expr === 'fear' || expr === 'teary' || expr === 'tearsmile' ? -1 : 0;
  const byy = ey - 26 + (expr === 'shock' ? -6 : expr === 'fear' ? -17 : 0);
  const browCol = d.old ? '#9b9b9b' : d.hair === '#bbb' ? '#888' : '#2a1b12';
  const brows = (
    <g stroke={browCol} strokeWidth={woman ? 3.2 : 5.5} strokeLinecap="round">
      {eyes.map(([x, sc], i) => {
        const inner = view === 'side' ? -1 : i === 0 ? 1 : -1; // direction toward nose
        const x0 = x - 11 * sc * inner * -1, x1 = x + 11 * sc * inner;
        const yIn = byy + browAng * 4, yOut = byy - browAng * 4;
        return <path key={i} d={`M${x - 12 * sc * inner} ${yOut} L${x + 10 * sc * inner} ${yIn}`} data-x={x0 + x1} />;
      })}
    </g>
  );
  const my = cy + 42;
  const mx = view === 'side' ? dx + 18 : dx + 2;
  let mouth: React.ReactNode;
  if (ck > 0.25) mouth = <ellipse cx={mx} cy={my + 2} rx={9} ry={4 + ck * 6} fill="#7b2a1e" stroke={OUT} strokeWidth={2.2} />;
  else if (p.talking && talkOpen) mouth = <ellipse cx={mx} cy={my} rx={expr === 'angry' ? 9 : 8} ry={expr === 'shock' ? 9 : 6} fill="#7b2a1e" stroke={OUT} strokeWidth={2.2} />;
  else if (expr === 'fear') mouth = <ellipse cx={mx} cy={my + 5} rx={11} ry={11} fill="#7b2a1e" stroke={OUT} strokeWidth={2.2} />;
  else if (expr === 'teary') mouth = <g><path d={`M${mx - 12} ${my + 5} Q${mx - 6} ${my + 1} ${mx} ${my + 1} Q${mx + 6} ${my + 1} ${mx + 12} ${my + 5}`} stroke={OUT} strokeWidth={3.4} fill="none" strokeLinecap="round" /><path d={`M${mx - 6} ${my + 12} Q${mx} ${my + 14} ${mx + 6} ${my + 12}`} stroke={OUT} strokeWidth={1.8} fill="none" opacity={0.5} strokeLinecap="round" /></g>;
  else if (expr === 'shock') mouth = <ellipse cx={mx} cy={my + 2} rx={6} ry={8} fill="#7b2a1e" stroke={OUT} strokeWidth={2.2} />;
  else if (expr === 'happy') mouth = <path d={`M${mx - 14} ${my - 3} Q${mx} ${my - 1} ${mx + 14} ${my - 3} Q${mx + 10} ${my + 14} ${mx} ${my + 14} Q${mx - 10} ${my + 14} ${mx - 14} ${my - 3} Z`} fill="#8a2f22" stroke={OUT} strokeWidth={2.4} strokeLinejoin="round" />;
  else if (expr === 'smile' || expr === 'tearsmile') mouth = <path d={`M${mx - 12} ${my - 2} Q${mx} ${my + 9} ${mx + 12} ${my - 2}`} stroke={OUT} strokeWidth={2.8} fill="none" strokeLinecap="round" />;
  else if (expr === 'sad' || expr === 'worry' || expr === 'tired' || expr === 'angry') mouth = <path d={`M${mx - 9} ${my + 5} Q${mx} ${my - 3} ${mx + 9} ${my + 5}`} stroke={OUT} strokeWidth={2.8} fill="none" strokeLinecap="round" />;
  else if (expr === 'cry') mouth = <path d={`M${mx - 11} ${my + 3} q2.75 -5 5.5 0 q2.75 -5 5.5 0 q2.75 -5 5.5 0 q2.75 -5 5.5 0`} stroke={OUT} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
  else if (expr === 'awkward') mouth = <path d={`M${mx - 10} ${my + 1} Q${mx - 4} ${my + 5} ${mx} ${my + 1} Q${mx + 4} ${my - 3} ${mx + 10} ${my + 2}`} stroke={OUT} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
  else mouth = <path d={`M${mx - 8} ${my} Q${mx} ${my + 5} ${mx + 8} ${my}`} stroke={OUT} strokeWidth={2.6} fill="none" strokeLinecap="round" />;

  const nose = woman ? (view === 'side'
    ? <path d={`M${HW - 6} ${cy - 10} L${HW + 22} ${cy + 22} L${HW - 4} ${cy + 28}`} fill={skin} stroke={OUT} strokeWidth={2.6} strokeLinejoin="round" />
    : <path d={`M${dx + 2} ${ey - 12} L${dx - 8} ${cy + 28} Q${dx - 2} ${cy + 34} ${dx + 8} ${cy + 30}`} stroke={OUT} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />)
    : view === 'side'
    ? <path d={`M${HW - 2} ${cy + 2} Q${HW + 12} ${cy + 14} ${HW - 2} ${cy + 22}`} fill={skin} stroke={OUT} strokeWidth={2.6} strokeLinejoin="round" />
    : <path d={`M${dx + 3} ${cy + 6} Q${dx - 3} ${cy + 20} ${dx + 3} ${cy + 24} Q${dx + 8} ${cy + 24} ${dx + 9} ${cy + 20}`} stroke={OUT} strokeWidth={2.6} fill="none" strokeLinecap="round" />;

  const tears = expr === 'cry' ? (
    <g fill="#5dade2" stroke="#2e86c1" strokeWidth={1.2}>
      {eyes.map(([x], i) => { const ph = ((f + i * 9) % 24) / 24; return <path key={i} d={`M${x} ${ey + 10 + ph * 34} q-4 7 0 10 q4 -3 0 -10 Z`} opacity={1 - ph * 0.6} />; })}
    </g>
  ) : null;

  const hood = d.outfit === 'sari';
  const roundFace = woman || d.kind === 'girl';
  const jw = HW * (d.jaw ?? 1);
  const headShape = d.jaw ? `M${-HW} ${top + 52} Q${-HW} ${top} ${-HW + 52} ${top} H${HW - 52} Q${HW} ${top} ${HW} ${top + 52} V${cy - 6} Q${HW} ${cy + 30} ${jw} ${bot - 34} Q${jw - 4} ${bot} ${jw - 34} ${bot} H${-jw + 34} Q${-jw + 4} ${bot} ${-jw} ${bot - 34} Q${-HW} ${cy + 30} ${-HW} ${cy - 6} Z` : roundFace ? `M${-HW + 6} ${cy} A${HW - 6} ${HH / 2} 0 1 1 ${HW - 6} ${cy} A${HW - 6} ${HH / 2} 0 1 1 ${-HW + 6} ${cy} Z` : `M${-HW} ${top + 52} Q${-HW} ${top} ${-HW + 52} ${top} H${HW - 52} Q${HW} ${top} ${HW} ${top + 52} V${bot - 44} Q${HW} ${bot} ${HW - 44} ${bot} H${-HW + 44} Q${-HW} ${bot} ${-HW} ${bot - 44} Z`;
  const ears = hood ? null : view === 'front'
    ? <><path d={`M${-HW + 2} ${cy - 8} a17 19 0 0 0 0 38`} fill={skin} stroke={OUT} strokeWidth={SW} /><path d={`M${HW - 2} ${cy - 8} a17 19 0 0 1 0 38`} fill={skin} stroke={OUT} strokeWidth={SW} /></>
    : view === 'tq'
      ? <path d={`M${-HW + 2} ${cy - 6} a16 18 0 0 0 0 36`} fill={skin} stroke={OUT} strokeWidth={SW} />
      : null;
  const sideEar = view === 'side' && d.outfit !== 'sari' ? <g><ellipse cx={-14} cy={cy + 10} rx={15} ry={19} fill={skin} stroke={OUT} strokeWidth={SW} /><path d={`M-18 ${cy + 2} q8 6 0 16`} stroke={OUT} strokeWidth={2} fill="none" /></g> : null;

  /* hair */
  const hairEl = () => {
    if (d.outfit === 'sari' || d.cap || d.pagri) return null;
    const hs = d.hairStyle ?? 'flat';
    const h = d.hair;
    if (hs === 'bald') return <g>
      <path d={`M${-HW - 4} ${cy + 14} Q${-HW - 8} ${cy - 40} ${-HW + 14} ${top + 34} Q${-HW + 4} ${cy - 30} ${-HW + 6} ${cy + 16} Z`} fill={h} stroke={OUT} strokeWidth={2} />
      {view !== 'side' && <path d={`M${HW + 4} ${cy + 14} Q${HW + 8} ${cy - 40} ${HW - 14} ${top + 34} Q${HW - 4} ${cy - 30} ${HW - 6} ${cy + 16} Z`} fill={h} stroke={OUT} strokeWidth={2} />}
      <ellipse cx={-HW * 0.35} cy={top + 26} rx={20} ry={8} fill="#fff" opacity={0.35} />
    </g>;
    if (hs === 'curly') {
      const puffs: React.ReactNode[] = [];
      const n = 11;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (1.02 + (i / (n - 1)) * 0.96);
        const x = Math.cos(a) * (HW + 6), y = cy - 18 + Math.sin(a) * (HH / 2 + 10);
        if (view === 'side' && x > HW * 0.45) continue;
        puffs.push(<circle key={i} cx={x} cy={y} r={27} fill={h} stroke={OUT} strokeWidth={2.4} />);
      }
      [[-HW - 4, cy + 4], [HW + 4, cy + 4], [-HW - 2, cy - 30], [HW + 2, cy - 30]].forEach(([x, y], i) => { if (view === 'front' || x < 0) puffs.push(<circle key={'s' + i} cx={x} cy={y} r={22} fill={h} stroke={OUT} strokeWidth={2.4} />); });
      return <g>{puffs}<path d={`M${-HW + 6} ${top + 40} Q0 ${top + 4} ${HW - 6} ${top + 40} L${HW - 6} ${top + 10} H${-HW + 6} Z`} fill={h} /></g>;
    }
    if (hs === 'braids') {
      return (
        <g>
          <path d={`M${-HW - 6} ${cy + 20} Q${-HW - 12} ${top - 14} 0 ${top - 14} Q${HW + 12} ${top - 14} ${HW + 6} ${cy + 20} Q${HW - 4} ${top + 40} ${dx + 10} ${top + 36} Q${dx - 20} ${top + 50} ${-HW + 6} ${top + 56} Q${-HW + 2} ${cy} ${-HW - 6} ${cy + 20} Z`} fill={h} stroke={OUT} strokeWidth={2.6} />
          {(view === 'front' ? [-1, 1] : [-1]).map((s) => [0, 1, 2, 3, 4].map((i) => <ellipse key={`${s}${i}`} cx={s * (HW + 4) + (i % 2) * 3 * s} cy={cy + 30 + i * 20} rx={11 - i * 0.8} ry={12} fill={h} stroke={OUT} strokeWidth={1.8} />))}
        </g>
      );
    }
    if (hs === 'spiky') {
      return <path d={`M${-HW - 3} ${cy - 4} Q${-HW - 8} ${top - 8} ${-30} ${top - 14} L-18 ${top - 30} L-4 ${top - 14} L12 ${top - 32} L24 ${top - 14} L42 ${top - 26} L48 ${top - 8} Q${HW + 8} ${top} ${HW + 3} ${cy - 4} L${HW - 6} ${cy - 4} Q${HW - 10} ${top + 38} ${HW - 34} ${top + 40} H${-HW + 30} Q${-HW + 8} ${top + 44} ${-HW + 6} ${cy - 4} Z`} fill={h} stroke={OUT} strokeWidth={2.6} strokeLinejoin="round" />;
    }
    const part = hs === 'part';
    const back = view === 'side' ? `L${-HW - 3} ${cy + 24} ` : '';
    const fr = view === 'side' ? `L${HW - 10} ${top + 30} Q${HW - 30} ${top + 44} ${20} ${top + 42} Q${-30} ${top + 50} ${-26} ${cy + 10} Q${-HW + 6} ${cy + 30} ${-HW - 3} ${cy + 24} Z`
      : `L${HW - 6} ${cy - 6} Q${HW - 10} ${top + 42} ${HW - 34} ${top + 44} ${part ? `Q${dx + 30} ${top + 46} ${dx - 18} ${top + 30} Q${dx - 30} ${top + 46} ${-HW + 30} ${top + 46}` : `Q${0} ${top + 38} ${-HW + 30} ${top + 46}`} Q${-HW + 8} ${top + 46} ${-HW + 6} ${cy - 6} Z`;
    return <path d={`M${-HW - 3} ${cy - 6} ${back}C${-HW - 6} ${top + 4} ${-HW + 2} ${top - 14} ${-20} ${top - 13} C${HW - 2} ${top - 14} ${HW + 6} ${top + 4} ${HW + 3} ${cy - 6} ${fr}`} fill={h} stroke={OUT} strokeWidth={2.6} strokeLinejoin="round" />;
  };

  const hoodCol = darken(d.top, 0.955), hoodDk = darken(d.top, 0.86);
  const tipY = cy + 54;
  const hoodBack = hood ? (view === 'side'
    ? <path d={`M${HW - 26} ${top + 34} Q${HW - 10} ${top - 26} ${-10} ${top - 26} Q${-HW - 30} ${top - 20} ${-HW - 28} ${cy + 30} Q${-HW - 30} ${SH + 20} ${-HW - 40} ${SH + 56} Q${-HW + 6} ${cy + 60} ${-20} ${cy + 20} Z`} fill={hoodCol} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
    : <path d={`M${-HW - 12} ${tipY} Q${-HW - 24} ${top - 34} ${dx * 0.4} ${top - 26} Q${HW + 24} ${top - 34} ${HW + 12} ${tipY} Q0 ${cy + 30} ${-HW - 12} ${tipY} Z`} fill={hoodCol} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
  ) : null;
  const hoodFront = hood ? (view === 'side'
    ? <g>
      <path d={`M${HW - 26} ${top + 34} Q${HW - 10} ${top - 26} ${-10} ${top - 26} Q${-HW - 30} ${top - 20} ${-HW - 28} ${cy + 30} Q${-HW - 30} ${SH + 20} ${-HW - 40} ${SH + 56} Q${-HW + 6} ${cy + 60} ${-24} ${cy + 24} Q${-10} ${top + 40} ${HW - 26} ${top + 34} Z`} fill={hoodCol} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d={`M${-30} ${top + 6} Q${-HW - 6} ${cy} ${-HW - 22} ${SH + 36}`} stroke={hoodDk} strokeWidth={2.4} fill="none" />
    </g>
    : <g>
      <path d={`M${-HW + 4} ${cy - 26} Q${-HW + 2} ${top - 10} ${dx * 0.4} ${top - 26} Q${HW + 2} ${top - 10} ${HW - 4} ${cy - 26} Q${dx} ${top + 8} ${-HW + 4} ${cy - 26} Z`} fill={hoodCol} />
      <path d={`M${HW - 4} ${cy - 26} Q${dx} ${top + 8} ${-HW + 4} ${cy - 26}`} stroke={OUT} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <path d={`M${-HW - 4} ${cy - 30} Q${-HW - 10} ${cy + 10} ${-HW - 8} ${tipY - 10} M${HW + 4} ${cy - 30} Q${HW + 10} ${cy + 10} ${HW + 8} ${tipY - 10}`} stroke={hoodDk} strokeWidth={2.2} fill="none" />
    </g>
  ) : null;

  const glasses = d.glasses ? (
    <g stroke={OUT} strokeWidth={2.8} fill="none">
      {eyes.map(([x, sc], i) => <circle key={i} cx={x} cy={ey} r={16 * sc} fill="#fff" fillOpacity={0.12} />)}
      {eyes.length === 2 && <path d={`M${eyes[0][0] + 16 * eyes[0][1]} ${ey - 2} Q${(eyes[0][0] + eyes[1][0]) / 2} ${ey - 8} ${eyes[1][0] - 16} ${ey - 2}`} />}
      <path d={`M${eyes[0][0] - 16 * eyes[0][1]} ${ey - 2} L${-HW + 4} ${ey - 6}`} />
    </g>
  ) : null;

  const wrinkles = d.old ? (woman ? (
    <g stroke="#b48766" strokeWidth={2} fill="none" strokeLinecap="round">
      <path d={`M${dx - 24} ${top + 48} q24 -6 48 0 M${dx - 28} ${top + 56} q28 -6 56 0 M${dx - 22} ${top + 64} q22 -5 44 0`} />
      {view !== 'side' && <path d={`M${mx - 24} ${cy + 18} q-8 14 2 28 M${mx + 24} ${cy + 18} q8 14 -2 28 M${dx + eyeGap + 14} ${ey + 4} l8 3 M${dx + eyeGap + 14} ${ey + 9} l7 6`} />}
      {view === 'side' && <path d={`M${dx + 2} ${cy + 22} q-6 12 2 24`} />}
    </g>
  ) : (
    <g stroke="#b88a66" strokeWidth={2.2} fill="none" strokeLinecap="round">
      <path d={`M${dx - 26} ${top + (d.cap ? 50 : 46)} q26 -7 52 0`} />
      <path d={`M${dx - 20} ${top + (d.cap ? 60 : 56)} q20 -5 40 0`} />
      {view !== 'side' && <path d={`M${dx - eyeGap - 18} ${cy + 22} q-4 10 2 18 M${dx + eyeGap + 18} ${cy + 22} q4 10 -2 18`} />}
    </g>
  )) : null;

  const cap = d.cap ? (
    <g>
      <path d={`M${-HW + 2} ${top + 44} Q${-HW + 2} ${top - 26} 0 ${top - 26} Q${HW - 2} ${top - 26} ${HW - 2} ${top + 44} Q0 ${top + 34} ${-HW + 2} ${top + 44} Z`} fill="#fbfbf8" stroke={OUT} strokeWidth={SW} />
      <path d={`M${-HW + 8} ${top + 30} Q0 ${top + 20} ${HW - 8} ${top + 30}`} stroke="#d8d4ca" strokeWidth={3} fill="none" strokeDasharray="6 4" />
      <path d={`M${-HW - 2} ${cy - 30} Q${-HW - 8} ${cy + 10} ${-HW + 2} ${cy + 26} L${-HW + 12} ${cy - 30} Z M${HW + 2} ${cy - 30} Q${HW + 8} ${cy + 10} ${HW - 2} ${cy + 26} L${HW - 12} ${cy - 30} Z`} fill={d.hair} stroke={OUT} strokeWidth={2} />
    </g>
  ) : null;

  const beard = d.beard === 'long' ? (
    <g>
      <path d={`M${-HW + 6} ${cy + 4} Q${-HW + 2} ${bot + 30} ${dx - 6} ${bot + 96} Q${dx + 6} ${bot + 84} ${dx + 14} ${bot + 98} Q${HW - 2} ${bot + 30} ${HW - 6} ${cy + 4} Q${HW - 14} ${cy + 52} ${dx + 26} ${cy + 58} Q${dx} ${cy + 66} ${dx - 26} ${cy + 58} Q${-HW + 14} ${cy + 52} ${-HW + 6} ${cy + 4} Z`} fill="#f4f4f2" stroke={OUT} strokeWidth={2.6} strokeLinejoin="round" />
      <path d={`M${dx - 30} ${bot + 10} q6 30 14 52 M${dx + 30} ${bot + 10} q-4 30 -10 52 M${dx} ${bot + 20} v50`} stroke="#c9c9c4" strokeWidth={2.2} fill="none" />
      <path d={`M${mx - 24} ${my - 6} Q${mx - 12} ${my - 16} ${mx} ${my - 9} Q${mx + 12} ${my - 16} ${mx + 24} ${my - 6} Q${mx + 12} ${my - 2} ${mx} ${my - 5} Q${mx - 12} ${my - 2} ${mx - 24} ${my - 6} Z`} fill="#ececea" stroke={OUT} strokeWidth={1.8} />
    </g>
  ) : d.beard === 'short' ? (
    <g>
      <path d={`M${-HW + 3} ${cy + 2} Q${-HW + 2} ${bot + 22} ${dx - 14} ${bot + 46} Q${dx} ${bot + 54} ${dx + 14} ${bot + 46} Q${HW - 2} ${bot + 22} ${HW - 3} ${cy + 2} Q${HW - 12} ${cy + 44} ${dx + 24} ${my + 12} Q${dx} ${my + 18} ${dx - 24} ${my + 12} Q${-HW + 12} ${cy + 44} ${-HW + 3} ${cy + 2} Z`} fill={d.beardC ?? '#d9d9d4'} stroke={OUT} strokeWidth={2.6} strokeLinejoin="round" />
      <path d={`M${dx - 34} ${bot + 4} q6 18 14 30 M${dx + 34} ${bot + 4} q-6 18 -14 30 M${dx} ${bot + 14} v26`} stroke="#a9a9a3" strokeWidth={2} fill="none" />
      <path d={`M${mx - 26} ${my - 5} Q${mx - 12} ${my - 17} ${mx} ${my - 9} Q${mx + 12} ${my - 17} ${mx + 26} ${my - 5} Q${mx + 12} ${my - 2} ${mx} ${my - 5} Q${mx - 12} ${my - 2} ${mx - 26} ${my - 5} Z`} fill={d.beardC ?? '#d9d9d4'} stroke={OUT} strokeWidth={1.8} />
    </g>
  ) : d.beard === 'big' ? (
    <g>
      <path d={`M${-HW - 4} ${cy - 20} Q${-HW - 14} ${bot + 34} ${dx} ${bot + 70} Q${HW + 14} ${bot + 34} ${HW + 4} ${cy - 20} Q${HW - 6} ${cy + 46} ${dx + 22} ${my + 10} Q${dx} ${my + 16} ${dx - 22} ${my + 10} Q${-HW + 6} ${cy + 46} ${-HW - 4} ${cy - 20} Z`} fill={d.hair} stroke={OUT} strokeWidth={2.6} strokeLinejoin="round" />
      <path d={`M${mx - 26} ${my - 4} Q${mx - 12} ${my - 16} ${mx} ${my - 8} Q${mx + 12} ${my - 16} ${mx + 26} ${my - 4} Q${mx + 12} ${my - 4} ${mx} ${my - 4} Q${mx - 12} ${my - 4} ${mx - 26} ${my - 4} Z`} fill={d.hair} />
    </g>
  ) : null;

  const blush = (p.blush || d.kind === 'girl' || expr === 'happy') && view !== 'side'
    ? <><ellipse cx={dx - eyeGap - 6} cy={cy + 30} rx={12} ry={7} fill="#f19a8a" opacity={0.35} /><ellipse cx={dx + eyeGap + 6} cy={cy + 30} rx={12} ry={7} fill="#f19a8a" opacity={0.35} /></>
    : null;

  const head = (
    <g>
      {hoodBack}
      {ears}
      <path d={headShape} fill={skin} stroke={OUT} strokeWidth={SW} />
      {!roundFace && !d.jaw && <path d={`M${-HW + 3} ${bot - 54} H${HW - 3} V${bot - 44} Q${HW - 3} ${bot - 3} ${HW - 44} ${bot - 3} H${-HW + 44} Q${-HW + 3} ${bot - 3} ${-HW + 3} ${bot - 44} Z`} fill="#000" opacity={0.045} />}
      {sideEar}
      {hairEl()}
      {cap}
      {d.pagri && <g>
        <path d={`M${-HW - 8} ${top + 46} Q${-HW - 14} ${top - 44} 0 ${top - 50} Q${HW + 14} ${top - 44} ${HW + 8} ${top + 46} Q0 ${top + 30} ${-HW - 8} ${top + 46} Z`} fill={d.pagri} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-HW - 6 + i * 6} ${top + 30 - i * 18} Q0 ${top + 8 - i * 22} ${HW + 6 - i * 6} ${top + 30 - i * 18}`} stroke={darken(d.pagri, 0.78)} strokeWidth={2.6} fill="none" />)}
        <path d={`M${-HW - 6} ${top + 44} Q0 ${top + 28} ${HW + 6} ${top + 44}`} stroke="#c0392b" strokeWidth={7} fill="none" />
        <circle cx={dx * 0.3} cy={top - 8} r={11} fill="#c0392b" stroke="#f6d365" strokeWidth={4} />
        <path d={`M${dx * 0.3 + 4} ${top - 16} Q${dx * 0.3 + 30} ${top - 70} ${dx * 0.3 + 54} ${top - 64} Q${dx * 0.3 + 30} ${top - 50} ${dx * 0.3 + 10} ${top - 12} Z`} fill="#fff6dc" stroke={OUT} strokeWidth={2} />
      </g>}
      {hoodFront}
      {p.earring && view !== 'side' && <g fill="#f2c14e" stroke="#8a6a1a" strokeWidth={2}><circle cx={-HW + 14} cy={cy + 46} r={9} /><circle cx={-HW + 14} cy={cy + 64} r={6} />{view === 'front' && <><circle cx={HW - 14} cy={cy + 46} r={9} /><circle cx={HW - 14} cy={cy + 64} r={6} /></>}</g>}
      {wrinkles}
      {blush}
      {brows}
      {eyes.map(([x, sc], i) => Eye(x, sc, i))}
      {glasses}
      {nose}
      {beard}
      {d.mous && !d.beard && view !== 'side' && <path d={`M${mx - 30} ${my - 2} Q${mx - 16} ${my - 18} ${mx} ${my - 9} Q${mx + 16} ${my - 18} ${mx + 30} ${my - 2} Q${mx + 14} ${my - 6} ${mx} ${my - 3} Q${mx - 14} ${my - 6} ${mx - 30} ${my - 2} Z`} fill={d.mous} stroke={OUT} strokeWidth={1.6} />}
      {mouth}
      {tears}
      {ck > 0.3 && <g stroke="#6b6b6b" strokeWidth={4} fill="none" strokeLinecap="round" opacity={ck}>
        <path d={`M${mx + 40} ${my - 8} q${10 + ck * 8} -6 ${20 + ck * 14} -2`} />
        <path d={`M${mx + 44} ${my + 4} q${12 + ck * 10} 0 ${24 + ck * 18} 4`} />
        <path d={`M${mx + 40} ${my + 16} q${10 + ck * 8} 6 ${20 + ck * 14} 10`} />
      </g>}
    </g>
  );

  const hold = p.hold && p.hold !== 'none' ? <ItemShape it={p.hold} x={0} y={Y0 + 84} s={0.82} /> : null;
  const armsFront = armR === 'hold' || armL === 'hold';
  const front = (a: Arm) => ['phone', 'scratch', 'head', 'cover', 'eat', 'up'].includes(a);
  const sideHide = (side: 1 | -1) => view === 'side' && side === -1; // far arm hidden in side view

  /* kids: shrink body about the feet, then hang the (less shrunk) head on the neck */
  const kb = kid ? KID_BODY : 1;
  const kh = (kid ? KID_HEAD : 1) * HEAD_S * (d.hs ?? 1);
  const neckY = SH + sitDy; // in body space
  const headXf = `translate(0 ${neckY * kb}) scale(${kh}) translate(0 ${-SH}) rotate(${headTilt} 0 ${SH})`;
  const bodyXf = `scale(${kb})`;

  return (
    <g transform={`translate(0 ${walkBob}) scale(${d.h ?? 1})`}>
      <defs>{defs}</defs>
      <ellipse cx={0} cy={0} rx={pose === 'sitGround' ? 120 : 56} ry={9} fill="#000" opacity={0.12} />
      <g transform={bodyXf}>{lower}</g>
      <g transform={`translate(0 ${breath * 0.4 + ck * 7})`}>
        <g transform={bodyXf}>
          {torso}
          {!armsFront && !front(armL) && !sideHide(-1) && drawArm(armL, -1, p.itemL)}
          {!armsFront && !front(armR) && drawArm(armR, 1, p.itemR)}
        </g>
        <g transform={headXf}>{head}</g>
        <g transform={bodyXf}>
          {!armsFront && front(armL) && !sideHide(-1) && drawArm(armL, -1, p.itemL)}
          {!armsFront && front(armR) && drawArm(armR, 1, p.itemR)}
          {hold}
          {armsFront && drawArm(armL, -1, p.itemL)}
          {armsFront && drawArm(armR, 1, p.itemR)}
        </g>
      </g>
    </g>
  );
};

/* actor wrapper: position, flip, lie */
export type ActorSpec = PuppetProps & {
  x: number;
  y?: number; // ground line
  s?: number;
  flip?: boolean; // face left
  lie?: boolean;
  op?: number;
  id?: string; // speaker id for bubbles
};

const LIE_HEAD = 462; // legacy head distance used by bed/pillow props
export const headTop = (a: ActorSpec) => {
  const s = a.s ?? 1;
  const d = CH[a.c];
  const kid = d.kind === 'boy' || d.kind === 'girl';
  const sitDy = sitDyOf(a.pose);
  if (a.lie) return { x: a.x - (a.flip ? -1 : 1) * LIE_HEAD * s, y: (a.y ?? 900) - 86 * s };
  const headTopY = -(HEAD_CY - HH / 2) + 16; // above feet, incl. hair/cap
  const top = kid ? -(SH + sitDy) * KID_BODY + (headTopY + SH) * KID_HEAD * HEAD_S * (d.hs ?? 1) : -(SH + sitDy) + (headTopY + SH) * HEAD_S * (d.hs ?? 1);
  return { x: a.x, y: (a.y ?? 900) - top * s };
};

export const Actor: React.FC<ActorSpec> = (a) => {
  const s = a.s ?? 1;
  const y = a.y ?? 900;
  if (a.lie) {
    return (
      <g transform={`translate(${a.x} ${y}) scale(${a.flip ? -s : s} ${s}) rotate(-90) translate(48 ${-(LIE_HEAD + SH + (HEAD_CY - SH) * HEAD_S)})`} opacity={a.op ?? 1}>
        <Puppet {...a} view={a.view ?? 'front'} />
      </g>
    );
  }
  return (
    <g transform={`translate(${a.x} ${y}) scale(${a.flip ? -s : s} ${s})`} opacity={a.op ?? 1}>
      <Puppet {...a} />
    </g>
  );
};
