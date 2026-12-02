// Rider policies: what compound and parts each rider runs, and how the live autopilot
// (and the sim) chooses a line. The player's setup changes at each paddock — the
// canonical buys — while the AI runs one setup all season.
export const PLAYER_SETUPS = {
  // Round 1: Suspension L1 + Soft Knobs, bought before the gate drops.
  0: { compound: 'soft', suspension: 1, gearing: 0, map: 0, tearoffs: 0, clutch: 0 },
  1: { compound: 'soft', suspension: 1, gearing: 0, map: 0, tearoffs: 0, clutch: 0 },
  // Round 2: Tear-Offs L1+L2 added — the dust shield for round 3.
  2: { compound: 'soft', suspension: 1, gearing: 0, map: 0, tearoffs: 2, clutch: 0 },
  3: { compound: 'soft', suspension: 1, gearing: 0, map: 0, tearoffs: 2, clutch: 0 },
  // Round 3: Paddle set + Gearing L1 + Engine Map L1 for the Ashfall sand.
  4: { compound: 'paddle', suspension: 1, gearing: 1, map: 1, tearoffs: 2, clutch: 0 },
  5: { compound: 'paddle', suspension: 1, gearing: 1, map: 1, tearoffs: 2, clutch: 0 },
};

export const AI_SETUPS = {
  marlow: { compound: 'hard', suspension: 0, gearing: 1, map: 0, tearoffs: 0, clutch: 0 },
  petrov: { compound: 'soft', suspension: 0, gearing: 0, map: 1, tearoffs: 1, clutch: 0 },
  vale: { compound: 'inter', suspension: 1, gearing: 0, map: 0, tearoffs: 0, clutch: 0 },
  ball: { compound: 'hard', suspension: 0, gearing: 0, map: 0, tearoffs: 0, clutch: 0 },
  reyes: { compound: 'inter', suspension: 1, gearing: 1, map: 0, tearoffs: 0, clutch: 0 },
};

export function setupFor(riderId, motoIndex) {
  if (riderId === 'you') return PLAYER_SETUPS[motoIndex];
  return AI_SETUPS[riderId];
}

/** The live autopilot's line call, per section kind: inside on berms, scrub on jumps. */
export function autopilotChoice(kind, rider) {
  if (kind === 'berm') return rider.berm >= 88 ? 'inside' : 'outside';
  if (kind === 'jump') return rider.jump >= 85 ? 'scrub' : 'send';
  if (kind === 'whoops') return rider.jump >= 85 ? 'skim' : 'double-double';
  return 'pace';
}
