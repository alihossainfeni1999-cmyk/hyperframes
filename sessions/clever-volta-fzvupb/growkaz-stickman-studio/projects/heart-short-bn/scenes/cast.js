// cast.js — one outfit per recurring character. Signature colour = identity; keep it identical in every shot.
export const YOU = { top: 'hoodie', color: '#d64a33', head: 'none' };          // the viewer
export const DOC = { top: 'labcoat', face: 'glasses', head: 'none' };         // scientist
export const PEER = { top: 'tshirt', color: '#3a6ea5', head: 'curly' };       // second scientist
export const BABY = { top: 'tshirt', color: '#f2c21a', head: 'none', kid: true };
export const CAST = [YOU, DOC, PEER];
// microbe kinds: fixed colours (identity), shared by every shot
export const MICROBES = { rod: '#5fd39a', coccus: '#ffd47e', spiral: '#7fb8ff', blob: '#c48af0' };
export const GERM = '#ff5a4a';
