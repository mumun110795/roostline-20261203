// Fatigue. Arms pump up a little every lap: +0.12 s per lap completed, cut by the
// suspension level (25% per level — Suspension L1 is the first thing a smart purse buys).
// A moto's last lap is the most expensive one, which is why the title is decided there.
export const FATIGUE_PER_LAP = 0.12;
export const SUSPENSION_RELIEF_PER_LEVEL = 0.25;

export function fatigueSeconds(lapIndex, suspensionLevel) {
  return FATIGUE_PER_LAP * lapIndex * (1 - SUSPENSION_RELIEF_PER_LEVEL * suspensionLevel);
}

/** Between motos the arms come back: fatigue resets to zero each moto. */
export function recoveredFatigue() {
  return 0;
}
