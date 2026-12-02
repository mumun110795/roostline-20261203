// Points and the ledger. 25/22/20/18/16/15 per moto; the purse pays 90/70/55/45/38/32
// credits by finish. The title math the volcano frame prints is just arithmetic on
// this table: after R3M2, YOU 131, PETROV 130 — one point.
export const POINTS = [25, 22, 20, 18, 16, 15];
export const CREDITS = [90, 70, 55, 45, 38, 32];
export const SEASON_BUDGET = 600;

export function pointsFor(position) {
  return POINTS[position - 1];
}

export function creditsFor(position) {
  return CREDITS[position - 1];
}

export function standingsAfter(motoResults) {
  const totals = {};
  for (const moto of motoResults) {
    for (let i = 0; i < moto.order.length; i += 1) {
      const id = moto.order[i];
      totals[id] = (totals[id] ?? 0) + pointsFor(i + 1);
    }
  }
  return Object.entries(totals)
    .map(([id, points]) => ({ id, points }))
    .sort((a, b) => b.points - a.points || a.id.localeCompare(b.id));
}

/** The title-math line: the gap between first and second, and what the chaser needs. */
export function titleMath(standings) {
  const first = standings[0];
  const second = standings[1];
  return {
    leader: first,
    chaser: second,
    gap: first.points - second.points,
    line: `${first.id.toUpperCase()} ${first.points} · ${second.id.toUpperCase()} ${second.points} projected — hold P2 and the season is yours`,
  };
}
