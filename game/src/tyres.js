// Four tyre compounds. Grip is 0–100 per surface; every point under 100 costs 0.11% of
// lap time (gripPenalty). The wrong compound is the most expensive mistake in the game:
// Hard on mud (78) costs +2.5 s a lap, which is what buries Marlow in round 2.
export const COMPOUNDS = {
  hard: { id: 'hard', name: 'Hard Pack', grip: { hardpack: 96, mud: 78, sand: 82 }, price: 100, blurb: 'Fast on hard-pack, hopeless in mud' },
  soft: { id: 'soft', name: 'Soft Knobs', grip: { hardpack: 92, mud: 96, sand: 84 }, price: 120, blurb: 'Mud weapon — digs, clears, holds' },
  inter: { id: 'inter', name: 'Intermediate', grip: { hardpack: 94, mud: 88, sand: 90 }, price: 110, blurb: 'Safe everywhere, best nowhere' },
  paddle: { id: 'paddle', name: 'Paddle', grip: { hardpack: 80, mud: 70, sand: 99 }, price: 140, blurb: 'Sand only — paddles Ashfall like water' },
};

export const GRIP_COST_PER_POINT = 0.0011;

/** Seconds added to a lap by this compound on this surface, from a reference lap time. */
export function gripPenaltySeconds(compoundId, surface, lapSeconds) {
  const grip = COMPOUNDS[compoundId].grip[surface];
  return lapSeconds * (100 - grip) * GRIP_COST_PER_POINT;
}

/** The per-lap price of running the wrong compound, for the paddock cards. */
export function compoundGapSeconds(fromId, toId, surface, lapSeconds) {
  return gripPenaltySeconds(fromId, surface, lapSeconds) - gripPenaltySeconds(toId, surface, lapSeconds);
}
