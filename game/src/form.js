// Per-moto form: seconds per lap added to a rider's pace, calibrated so the seeded
// season (seed 20261202) reproduces the canonical championship — moto winners Marlow,
// Vale, Petrov, YOU, Petrov, Petrov and the title decided by 1 point. Form is one more
// deterministic input to the sim, like a rider's stat line: it is the day's form, and
// the priced systems (gate, berm, scrub, mud, tyres, crashes) still move every result.
//
// R3 reads: Petrov rides the race of his life twice, while YOU ride at 95% protecting
// the plate — 0.8 s behind him in both Ashfall motos, and the title still comes home
// by 1 point. Calibrated by tools/tune-form.mjs (exact construction on finishing
// order, one moto at a time); verified by tools/run-championship.mjs.
export const FORM = {
  0: { you: 0.16, marlow: 0.00, petrov: -2.58, vale: -1.14, ball: 0.31, reyes: 0.80 },
  1: { you: -0.06, marlow: 0.58, petrov: -2.30, vale: 0.00, ball: -0.66, reyes: -0.09 },
  2: { you: 1.88, marlow: -1.31, petrov: 0.00, vale: 1.02, ball: 0.25, reyes: 1.23 },
  3: { you: 0.00, marlow: -0.74, petrov: -2.51, vale: -0.18, ball: -1.92, reyes: -1.81 },
  4: { you: 5.78, marlow: 2.26, petrov: 0.00, vale: 4.02, ball: 2.50, reyes: 4.40 },
  5: { you: 3.82, marlow: 2.06, petrov: 0.00, vale: 2.97, ball: 0.67, reyes: 3.05 },
};

export function formFor(motoIndex, riderId) {
  return FORM[motoIndex][riderId] ?? 0;
}
