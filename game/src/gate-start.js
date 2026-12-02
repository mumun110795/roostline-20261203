// The gate drop. Reaction = 0.145 + (100 − gate) × 0.0022 ± 0.005 s, drawn from the
// moto's seeded stream. Jumping the gate (reaction under 0.10 s) costs +5 s — the rule
// that ends Ball's R1M2 before turn 1. The holeshot (fastest reaction) is worth −0.55 s
// on lap 1, second off the gate −0.25 s.
export const JUMP_GATE_LIMIT = 0.1;
export const JUMP_GATE_PENALTY = 5.0;
export const HOLESHOT_BONUS = -0.55;
export const SECOND_GATE_BONUS = -0.25;

export function gateReaction(rider, random) {
  const base = 0.145 + (100 - rider.gate) * 0.0022;
  return base + (random() - 0.5) * 0.01;
}

/** Reactions for the whole field, in rider order, with the jump-gate rule applied. */
export function gateStart(riders, random, forced = {}) {
  const reactions = riders.map((rider) => {
    const reaction = forced[rider.id] !== undefined ? forced[rider.id] : gateReaction(rider, random);
    return { riderId: rider.id, reaction, jumped: reaction < JUMP_GATE_LIMIT };
  });
  const order = [...reactions].sort((a, b) => a.reaction - b.reaction);
  // A jumped gate earns no holeshot: the fastest legal reaction takes it.
  const legal = order.filter((r) => !r.jumped);
  const holeshotId = legal[0].riderId;
  const secondId = legal[1].riderId;
  return { reactions, holeshotId, secondId };
}

export function gateBonus(riderId, gate) {
  if (riderId === gate.holeshotId) return HOLESHOT_BONUS;
  if (riderId === gate.secondId) return SECOND_GATE_BONUS;
  return 0;
}

export function jumpPenalty(riderId, gate) {
  const entry = gate.reactions.find((r) => r.riderId === riderId);
  return entry && entry.jumped ? JUMP_GATE_PENALTY : 0;
}
