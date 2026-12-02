// Mud. 0.9 kg sticks to the bike every lap in the forest (×1.5 once the rain worsens),
// and every kilo costs 0.24 s a lap — 0.4% of a 60 s pace unit per kilo. A wash costs
// 12.0 s flat. At 5.4 kg the mud is worth ≈1.3 s a lap, so staying out of the pits
// saves 12.0 − 1.3 = 10.7 s: the pit call on the forest frame.
export const MUD_PER_LAP = 0.9;
export const MUD_WORSENED_MULTIPLIER = 1.5;
export const MUD_COST_PER_KG = 0.24;
export const WASH_SECONDS = 12.0;

export function mudAfterLap(kg, worsened) {
  return kg + MUD_PER_LAP * (worsened ? MUD_WORSENED_MULTIPLIER : 1);
}

export function mudCostSeconds(kg) {
  return kg * MUD_COST_PER_KG;
}

/** The pit decision at a given mud load: stay out, or pay the wash. */
export function pitDecision(kg) {
  const stayOut = mudCostSeconds(kg);
  const wash = WASH_SECONDS;
  const saving = wash - stayOut;
  return {
    stayOut,
    wash,
    saving,
    call: saving > 0 ? 'STAY OUT' : 'WASH',
    line: saving > 0
      ? `stay out ≈${stayOut.toFixed(1)} s of mud vs ${wash.toFixed(1)} s wash — saves ${saving.toFixed(1)} s`
      : `wash now: ${wash.toFixed(1)} s beats ${stayOut.toFixed(1)} s of mud`,
  };
}
