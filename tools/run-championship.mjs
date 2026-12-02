// Headless championship regression: runs the seeded season and prints the standings,
// the purse ledger and the incident count. Exits non-zero unless the season matches the
// canonical championship exactly.
import { runChampionship, CANONICAL_ORDERS, MOTO_NAMES } from '../game/src/championship.js';

const start = Date.now();
const champ = runChampionship();
const ms = Date.now() - start;

for (let i = 0; i < 6; i += 1) {
  const moto = champ.motos[i];
  const ok = moto.order.join(',') === CANONICAL_ORDERS[i].join(',');
  console.log(`${MOTO_NAMES[i]} ${ok ? 'OK  ' : 'MISS'} ${moto.order.join(' > ')}  (holeshot ${moto.gate.holeshotId}, ${moto.incidents.length} incidents)`);
}
console.log(`after R2: ${champ.afterRound2.map((s) => `${s.id.toUpperCase()} ${s.points}`).join(' · ')}`);
console.log(`final:   ${champ.finalStandings.map((s) => `${s.id.toUpperCase()} ${s.points}`).join(' · ')}`);
console.log(`purse end ${champ.purseEnd} cr · spent ${champ.spent} cr · incidents ${champ.totalIncidents} · canonical ${champ.canonicalMatch ? 'MATCH' : 'MISMATCH'} · ${ms} ms`);
if (!champ.canonicalMatch) process.exitCode = 1;
