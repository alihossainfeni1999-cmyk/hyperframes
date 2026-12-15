// cast.js — "কাশেমের ভাইরাল দিন": normal cartoon humans (engine/person2d.js), from the cast sheet.
const H = { human: true };
export const KASHEM = { ...H, name: 'কাশেম', role: 'RICKSHAW PULLER', skin: '#94603e', hair: 'short', head: 'headband', headColor: '#c8302a', top: 'shirt', topColor: '#7a8a4a', lower: 'lungi', lowerColor: '#3a5a8a', feet: 'sandal' };
export const RAHIM = { ...H, name: 'রহিম সাহেব', role: 'BUSINESSMAN', skin: '#c68c60', hair: 'side', glasses: true, beard: 'mustache', top: 'shirt', topColor: '#f2f2f4', sleeves: 'long', lower: 'pants', lowerColor: '#3a3a44', feet: 'shoe', shoeColor: '#2a1e18' };
export const SUMI = { ...H, name: 'সুমি', role: 'WIFE', skin: '#d6a074', hair: 'bun', blush: true, top: 'saree', topColor: '#d0382c', color2: '#f2c21a', blouse: '#2f8a4a', bindi: true, bangles: true, feet: 'sandal' };
export const RAJU = { ...H, name: 'রাজু', role: 'SON', skin: '#a86e48', hair: 'short', blush: true, top: 'shirt', topColor: '#f4f2ec', lower: 'shorts', lowerColor: '#2f6a3a', backpack: '#2f5aa0', feet: 'shoe', kid: true };
export const MAJID = { ...H, name: 'মজিদ চাচা', role: 'TEA-STALL KEEPER', skin: '#b8805a', hair: 'short', beard: 'mustache', top: 'polo', topColor: '#5a5aa0', pattern: 'stripe', patColor: 'rgba(200,60,60,.55)', lower: 'lungi', lowerColor: '#2f7a5a', gamcha: '#c8302a', feet: 'sandal' };
export const BABA = { ...H, name: 'বাবা', role: 'FATHER', skin: '#b07650', hair: 'bald', beard: 'grey', age: 'old', top: 'genji', topColor: '#eee6d2', lower: 'lungi', lowerColor: '#3f8a6a', gamcha: '#c8302a', feet: 'sandal' };
export const STUDENT = { ...H, name: 'ছাত্র', role: 'COLLEGE STUDENT', skin: '#c99064', hair: 'curly', top: 'hoodie', topColor: '#2a7a8a', lower: 'pants', lowerColor: '#3a4a6a', feet: 'shoe', shoeColor: '#e8e4dc' };
export const CROWD = [
  { ...H, skin: '#b8805a', hair: 'short', top: 'tshirt', topColor: '#c8a040', lower: 'pants', lowerColor: '#2a3040', feet: 'sandal' },
  { ...H, skin: '#c68c60', hair: 'side', top: 'shirt', topColor: '#d86a5a', lower: 'pants', lowerColor: '#3a3a44', feet: 'shoe' },
  { ...H, skin: '#d6a074', hair: 'bun', top: 'saree', topColor: '#3a6ea5', color2: '#f2efe8', blouse: '#f2c21a', feet: 'sandal' },
  { ...H, skin: '#a86e48', hair: 'curly', top: 'polo', topColor: '#5aa06a', lower: 'lungi', lowerColor: '#6a4a8a', feet: 'sandal' },
  { ...H, skin: '#c99064', hair: 'short', glasses: true, top: 'shirt', topColor: '#8ab4e0', sleeves: 'long', lower: 'pants', lowerColor: '#24304f', feet: 'shoe' },
];
