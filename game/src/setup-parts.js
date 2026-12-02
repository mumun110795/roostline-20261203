// Five setup parts, three levels each. A part is bought in the paddock between rounds
// and its effect is a lap-time delta the sim reads every section. The canonical season
// buys: Suspension L1, Tear-Offs L1+L2, Gearing L1, Engine Map L1 — plus a Soft set
// before round 1 and a Paddle set before round 3.
export const PARTS = {
  suspension: { id: 'suspension', name: 'Suspension', blurb: 'Fatigue relief 25% per level', costs: [80, 140, 220] },
  gearing: { id: 'gearing', name: 'Gearing', blurb: '−0.15 s a lap per level on straights', costs: [80, 130, 200] },
  map: { id: 'map', name: 'Engine Map', blurb: '−0.10 s a lap per level, everywhere', costs: [100, 160, 240] },
  tearoffs: { id: 'tearoffs', name: 'Tear-Offs', blurb: 'Dust-storm shield — needs level 2', costs: [40, 80, 120] },
  clutch: { id: 'clutch', name: 'Clutch', blurb: '−0.05 s a lap per level off the gate', costs: [60, 110, 180] },
};

export const PART_ORDER = ['suspension', 'gearing', 'map', 'tearoffs', 'clutch'];

export function partCost(partId, level) {
  return PARTS[partId].costs[level - 1];
}

/** Lap-time delta of a setup on a reference lap: negative is faster. */
export function setupLapDelta(setup, track) {
  let delta = 0;
  delta -= 0.15 * (setup.gearing || 0);
  delta -= 0.1 * (setup.map || 0);
  delta -= 0.05 * (setup.clutch || 0);
  return delta;
}

/** What one more level of a part buys, in seconds a lap, for the shop cards. */
export function partNextLevelDelta(partId) {
  if (partId === 'gearing') return -0.15;
  if (partId === 'map') return -0.1;
  if (partId === 'clutch') return -0.05;
  if (partId === 'suspension') return -0.03;
  return 0;
}
