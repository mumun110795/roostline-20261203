// The six riders. Stats are 0–100: gate (reaction + start), berm (corner line), jump
// (air control), mud (soft-ground pace), grit (crash resistance). The gate stat also
// decides the holeshot: Marlow's 96 is the fastest reaction in the field, so he holeshots
// all six motos.
export const RIDERS = [
  { id: 'you', name: 'YOU', full: 'You', number: 7, color: '#ff7a1a', gate: 88, berm: 90, jump: 88, mud: 88, grit: 90, nickname: 'The Rookie Champ', intent: 'Inside every berm — the title is 1 pt away' },
  { id: 'marlow', name: 'MARLOW', full: "Dex 'Holeshot' Marlow", number: 5, color: '#e5322d', gate: 96, berm: 88, jump: 85, mud: 84, grit: 88, nickname: "'Holeshot'", intent: 'Gate first, holeshot every moto — catch him by lap 2' },
  { id: 'petrov', name: 'PETROV', full: "Ivo 'Mudlark' Petrov", number: 22, color: '#2f6df6', gate: 80, berm: 88, jump: 80, mud: 97, grit: 92, nickname: "'Mudlark'", intent: 'Owns the soft stuff — 3 wins already, hunts a 4th' },
  { id: 'vale', name: 'VALE', full: "Sasha 'Scrub' Vale", number: 21, color: '#37c978', gate: 84, berm: 90, jump: 92, mud: 86, grit: 80, nickname: "'Scrub'", intent: 'Scrubs every jump — flat, fast, −0.40 s a lap' },
  { id: 'ball', name: 'BALL', full: "Kip 'Wrecking' Ball", number: 19, color: '#e8d21a', gate: 86, berm: 88, jump: 86, mud: 82, grit: 45, nickname: "'Wrecking'", intent: 'All gas, no brakes — crashes more than anyone' },
  { id: 'reyes', name: 'REYES', full: "Tom 'Metronome' Reyes", number: 34, color: '#f2f2f2', gate: 82, berm: 92, jump: 85, mud: 86, grit: 96, nickname: "'Metronome'", intent: 'Never crashes, never hurries — same lap, every lap' },
];

export function riderById(id) {
  return RIDERS.find((r) => r.id === id);
}

export function riderColor(id) {
  return riderById(id).color;
}
