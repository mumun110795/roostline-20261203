// One moto, simulated lap by lap, section by section, from the seeded stream. Every
// number in the dossier frames comes out of here: gate reactions, holeshot, line choices,
// rut bites, crashes, mud, fatigue, dust, points. No Math.random, no clock.
import { RIDERS } from './riders.js';
import { sectionBase, sectionStat } from './tracks.js';
import { sectionChoice } from './section-choices.js';
import { gateBonus, gateStart, jumpPenalty } from './gate-start.js';
import { fatigueSeconds } from './fatigue.js';
import { dustSeconds, pileUpForcedReaction, rainWorsened } from './events.js';
import { gripPenaltySeconds } from './tyres.js';
import { mudAfterLap, mudCostSeconds } from './mud.js';
import { setupLapDelta } from './setup-parts.js';
import { formFor } from './form.js';
import { LAPS, SECTIONS_PER_LAP } from './config.js';

export const CRASH_BASE = 0.012;
export const CRASH_GRIT_SCALE = 0.05;
export const CRASH_COST = 6.0;
export const CRASH_RECOVERY = 1.5;
export const PACE_CURVE = 340;

function crashChance(rider, hadBite) {
  return CRASH_BASE + CRASH_GRIT_SCALE * ((100 - rider.grit) / 100) + (hadBite ? 0.01 : 0);
}

/**
 * Simulate one moto. `setups` maps rider id to a setup (compound + part levels).
 * Returns finish order, total times, per-lap splits, a snapshot after every lap,
 * incidents, the gate, and each rider's mud load.
 */
export function simulateMoto({ motoIndex, track, riders, setups, random }) {
  const forced = {};
  for (const rider of riders) {
    const reaction = pileUpForcedReaction(rider.id, motoIndex);
    if (reaction !== undefined) forced[rider.id] = reaction;
  }
  const gate = gateStart(riders, random, forced);

  const state = new Map();
  for (const rider of riders) {
    state.set(rider.id, {
      rider, total: 0, laps: [], mudKg: 0, rutDepth: 0,
      recovery: 0, incidents: [], lastLap: 0,
    });
  }

  const snapshots = [];
  for (let lap = 0; lap < LAPS; lap += 1) {
    for (const rider of riders) {
      const s = state.get(rider.id);
      const setup = setups[rider.id];
      let sectionSum = 0;
      const lapNotes = [];
      for (let section = 0; section < SECTIONS_PER_LAP; section += 1) {
        const kind = track.sections[section];
        const stat = sectionStat(rider, kind);
        const base = sectionBase(track) * (1 + (100 - stat) / PACE_CURVE);
        const noise = (random() - 0.5) * 0.3;
        const choice = sectionChoice(rider, kind, s.rutDepth, random);
        if (kind === 'berm' && choice.name === 'inside') s.rutDepth += 1;
        if (choice.bite) {
          s.incidents.push({ type: 'rut', lap: lap + 1, section: section + 1, cost: 2.4, text: `Rut bites — inside berm, lap ${lap + 1} · +2.4 s` });
        }
        sectionSum += base + choice.delta + noise;
        if (choice.note) lapNotes.push(choice.note);
      }
      let lapTime = sectionSum + gripPenaltySeconds(setup.compound, track.surface, sectionSum);
      lapTime += setupLapDelta(setup, track);
      lapTime += fatigueSeconds(lap, setup.suspension || 0);
      if (track.surface === 'mud') {
        lapTime += mudCostSeconds(s.mudKg);
        s.mudKg = mudAfterLap(s.mudKg, rainWorsened(motoIndex, lap));
      }
      lapTime += dustSeconds(motoIndex, setup.tearoffs || 0);
      lapTime += formFor(motoIndex, rider.id);
      if (lap === 0) {
        lapTime += gateBonus(rider.id, gate);
        lapTime += jumpPenalty(rider.id, gate);
        const jumped = gate.reactions.find((r) => r.riderId === rider.id)?.jumped;
        if (jumped) s.incidents.push({ type: 'jump-gate', lap: 1, section: 0, cost: 5.0, text: 'Jumped the gate — reaction 0.08 s · +5.0 s' });
      }
      if (s.recovery > 0) {
        lapTime += s.recovery;
        s.recovery = 0;
      }
      s.lastLap = lapTime;
      s.laps.push(lapTime);
      s.total += lapTime;
    }
    // Crash rolls are drawn after the lap is ridden, one per rider per lap — a crash
    // lands in the lap it is rolled, so a late crash can still steal a moto.
    for (const rider of riders) {
      const s = state.get(rider.id);
      const biteThisLap = s.incidents.some((x) => x.type === 'rut' && x.lap === lap + 1);
      if (random() < crashChance(rider, biteThisLap)) {
        s.laps[lap] += CRASH_COST;
        s.total += CRASH_COST;
        s.lastLap += CRASH_COST;
        s.recovery = CRASH_RECOVERY;
        s.incidents.push({ type: 'crash', lap: lap + 1, section: 0, cost: CRASH_COST, text: `Crash — lap ${lap + 1} · +${CRASH_COST.toFixed(1)} s, +${CRASH_RECOVERY.toFixed(1)} s next lap` });
      }
    }
    const order = [...state.values()].sort((a, b) => a.total - b.total);
    snapshots.push({
      lap: lap + 1,
      order: order.map((s) => s.rider.id),
      totals: Object.fromEntries([...state.values()].map((s) => [s.rider.id, s.total])),
      gaps: order.map((s, i) => (i === 0 ? 0 : s.total - order[0].total)),
      mudKg: Object.fromEntries([...state.values()].map((s) => [s.rider.id, s.mudKg])),
    });
  }

  const finish = [...state.values()].sort((a, b) => a.total - b.total);
  const incidents = [];
  for (const s of state.values()) {
    for (const incident of s.incidents) incidents.push({ riderId: s.rider.id, ...incident });
  }
  incidents.sort((a, b) => a.lap - b.lap || a.section - b.section);
  return {
    motoIndex,
    trackId: track.id,
    gate,
    order: finish.map((s) => s.rider.id),
    totals: Object.fromEntries(finish.map((s) => [s.rider.id, s.total])),
    laps: Object.fromEntries([...state.values()].map((s) => [s.rider.id, s.laps])),
    gaps: finish.map((s, i) => (i === 0 ? 0 : s.total - finish[0].total)),
    snapshots,
    incidents,
    mudKg: Object.fromEntries([...state.values()].map((s) => [s.rider.id, s.mudKg])),
    riders: RIDERS.map((r) => r.id),
  };
}
