// The championship: six motos over three rounds, the purse ledger, and the standings.
// The canonical season (seed 20261202) ends YOU 131 · PETROV 130 · VALE 119 · MARLOW
// 114 · REYES 110 · BALL 92 — the title decided by 1 point in the final moto.
import { RIDERS } from './riders.js';
import { TRACKS, TRACK_ORDER } from './tracks.js';
import { motoRandom } from './random.js';
import { simulateMoto } from './moto-sim.js';
import { setupFor } from './policies.js';
import { creditsFor, pointsFor, SEASON_BUDGET, standingsAfter } from './points.js';
import { SEED } from './config.js';

/** The canonical finishing order of each moto, by rider id. */
export const CANONICAL_ORDERS = [
  ['marlow', 'you', 'vale', 'petrov', 'reyes', 'ball'], // R1M1 — Marlow
  ['vale', 'reyes', 'you', 'marlow', 'ball', 'petrov'], // R1M2 — Vale (Ball jumps the gate)
  ['petrov', 'marlow', 'you', 'vale', 'reyes', 'ball'], // R2M1 — Petrov
  ['you', 'petrov', 'reyes', 'vale', 'ball', 'marlow'], // R2M2 — YOU
  ['petrov', 'you', 'vale', 'marlow', 'reyes', 'ball'], // R3M1 — Petrov
  ['petrov', 'you', 'reyes', 'vale', 'marlow', 'ball'], // R3M2 — Petrov, title by 1 pt
];

export const MOTO_NAMES = ['R1M1', 'R1M2', 'R2M1', 'R2M2', 'R3M1', 'R3M2'];

/** The canonical paddock buys: 640 cr across the season. */
export const BUYS = [
  { when: 'Before round 1', items: [['Suspension L1', 80], ['Soft Knobs set', 120]], total: 200 },
  { when: 'Before round 2', items: [['Tear-Offs L1', 40], ['Tear-Offs L2', 80]], total: 120 },
  { when: 'Before round 3', items: [['Paddle set', 140], ['Gearing L1', 80], ['Engine Map L1', 100]], total: 320 },
];

export function runChampionship(seed = SEED) {
  const motos = [];
  for (let motoIndex = 0; motoIndex < 6; motoIndex += 1) {
    const track = TRACKS[TRACK_ORDER[Math.floor(motoIndex / 2)]];
    const setups = {};
    for (const rider of RIDERS) setups[rider.id] = setupFor(rider.id, motoIndex);
    const moto = simulateMoto({ motoIndex, track, riders: RIDERS, setups, random: motoRandom(seed, motoIndex) });
    moto.name = MOTO_NAMES[motoIndex];
    moto.round = Math.floor(motoIndex / 2) + 1;
    motos.push(moto);
  }

  // Purse ledger in true time order: buy, race, race, buy, race, race, buy, race, race.
  let purse = SEASON_BUDGET;
  const ordered = [{ when: 'Season budget', change: SEASON_BUDGET, purse }];
  const spend = (buy) => {
    purse -= buy.total;
    ordered.push({ when: `${buy.when} — ${buy.items.map(([n, c]) => `${n} ${c} cr`).join(' + ')}`, change: -buy.total, purse });
  };
  spend(BUYS[0]);
  for (let i = 0; i < 2; i += 1) {
    const position = motos[i].order.indexOf('you') + 1;
    purse += creditsFor(position);
    ordered.push({ when: `${MOTO_NAMES[i]} — P${position} (+${pointsFor(position)} pts)`, change: creditsFor(position), purse });
  }
  spend(BUYS[1]);
  for (let i = 2; i < 4; i += 1) {
    const position = motos[i].order.indexOf('you') + 1;
    purse += creditsFor(position);
    ordered.push({ when: `${MOTO_NAMES[i]} — P${position} (+${pointsFor(position)} pts)`, change: creditsFor(position), purse });
  }
  spend(BUYS[2]);
  for (let i = 4; i < 6; i += 1) {
    const position = motos[i].order.indexOf('you') + 1;
    purse += creditsFor(position);
    ordered.push({ when: `${MOTO_NAMES[i]} — P${position} (+${pointsFor(position)} pts)`, change: creditsFor(position), purse });
  }

  const afterRound2 = standingsAfter(motos.slice(0, 4));
  const finalStandings = standingsAfter(motos);
  const totalIncidents = motos.reduce((n, m) => n + m.incidents.length, 0);
  const spent = BUYS.reduce((n, b) => n + b.total, 0);
  return {
    motos, ledger: ordered, afterRound2, finalStandings,
    purseEnd: purse, spent, totalIncidents,
    canonicalMatch: motos.every((m, i) => m.order.join(',') === CANONICAL_ORDERS[i].join(',')),
  };
}

/** How many of the 15 pairwise orderings in a moto match the canonical order. */
export function motoScore(order, canonical) {
  let score = 0;
  for (let i = 0; i < canonical.length; i += 1) {
    for (let j = i + 1; j < canonical.length; j += 1) {
      if (order.indexOf(canonical[i]) < order.indexOf(canonical[j])) score += 1;
    }
  }
  return score;
}
