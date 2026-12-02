// The season's three scripted events. Each one is a real rule in the sim, not flavour:
// the R1M2 pile-up forces Ball to jump the gate, the R2 rain worsens the mud rate from
// M1 lap 3, and the R3M1 dust storm taxes every rider without tear-offs level 2.
export const EVENTS = [
  { id: 'pileup', moto: 1, name: 'Gate pile-up', where: 'R1M2 · Redrock Canyon', text: "Ball jumps the gate (0.08 s) — +5 s and the field stacks up behind him" },
  { id: 'rain', moto: 2, name: 'Rain worsens', where: 'R2M1 lap 3 · Pinewood Mud', text: 'Rain worsens from lap 3 — mud rate ×1.5 for the rest of round 2' },
  { id: 'dust', moto: 4, name: 'Dust storm', where: 'R3M1 · Ashfall', text: 'Dust storm +0.80 s a lap unless tear-offs ≥ level 2' },
];

export const DUST_PER_LAP = 0.8;
export const DUST_TEAROFF_LEVEL = 2;

/** Ball's forced reaction in R1M2: 0.08 s, under the 0.10 s jump limit. */
export function pileUpForcedReaction(riderId, motoIndex) {
  if (motoIndex === 1 && riderId === 'ball') return 0.08;
  return undefined;
}

/** Is the rain worsened at this point of round 2? (M1 lap 3 onward, all of M2.) */
export function rainWorsened(motoIndex, lapIndex) {
  if (motoIndex === 2) return lapIndex >= 2;
  if (motoIndex === 3) return true;
  return false;
}

/** Dust-storm tax for a rider in R3M1, by tear-off level. */
export function dustSeconds(motoIndex, tearOffLevel) {
  if (motoIndex === 4 && tearOffLevel < DUST_TEAROFF_LEVEL) return DUST_PER_LAP;
  return 0;
}

export function eventForMoto(motoIndex) {
  return EVENTS.find((e) => e.moto === motoIndex) ?? null;
}
