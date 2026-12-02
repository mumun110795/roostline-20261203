// The live race: the same section model as the sim, stepped in real time. The gate
// drops on your Space press (too early is a +5 s jump), then each section is ridden
// live — ← for the aggressive line (inside / scrub / skim), → for the safe one
// (outside / send / double-double). No input means the autopilot rides your line.
// AI riders ride the same pricing from the seeded stream.
import { RIDERS, riderById } from './riders.js';
import { TRACKS, TRACK_ORDER } from './tracks.js';
import { motoRandom } from './random.js';
import { sectionBase, sectionStat } from './tracks.js';
import { sectionChoice } from './section-choices.js';
import { rollRutBite } from './rut-risk.js';
import { gateStart, gateBonus, jumpPenalty } from './gate-start.js';
import { fatigueSeconds } from './fatigue.js';
import { dustSeconds, pileUpForcedReaction, rainWorsened } from './events.js';
import { gripPenaltySeconds } from './tyres.js';
import { mudAfterLap, mudCostSeconds } from './mud.js';
import { setupLapDelta } from './setup-parts.js';
import { setupFor, autopilotChoice } from './policies.js';
import { formFor } from './form.js';
import { pointsFor } from './points.js';
import { LAPS, SECTIONS_PER_LAP } from './config.js';
import { CRASH_BASE, CRASH_GRIT_SCALE, CRASH_COST, CRASH_RECOVERY, PACE_CURVE } from './moto-sim.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_GATE = 'gate';
export const SCREEN_RACING = 'racing';
export const SCREEN_FINISHED = 'finished';

const SECTION_METRES = 250;

function crashChance(rider, hadBite) {
  return CRASH_BASE + CRASH_GRIT_SCALE * ((100 - rider.grit) / 100) + (hadBite ? 0.01 : 0);
}

export function createLiveRace({ motoIndex = 0, seed = 20261202, fast = false } = {}) {
  const track = TRACKS[TRACK_ORDER[Math.floor(motoIndex / 2)]];
  const random = motoRandom(seed, motoIndex);
  const setups = {};
  for (const rider of RIDERS) setups[rider.id] = setupFor(rider.id, motoIndex);

  const state = {
    screen: SCREEN_TITLE,
    motoIndex,
    track,
    timeScale: fast ? 200 : 8,
    raceTime: 0,
    gate: null,
    gateT: 0,
    playerReaction: null,
    playerJumped: false,
    riders: [],
    finished: [],
    autoChoice: null,
    lastChoice: null,
    message: '',
  };

  function riderState(rider) {
    return {
      rider, lap: 0, section: 0, sectionStart: 0, sectionEnd: 0,
      sectionDuration: 0, total: 0, mudKg: 0, rutDepth: 0,
      recovery: 0, finished: false, finishTime: 0, crashed: false,
      lastChoiceName: '', lastChoiceNote: '',
    };
  }

  function lapOverhead(s, lap) {
    const setup = setups[s.rider.id];
    let extra = 0;
    extra += gripPenaltySeconds(setup.compound, track.surface, track.baseLap);
    extra += setupLapDelta(setup, track);
    extra += fatigueSeconds(lap, setup.suspension || 0);
    if (track.surface === 'mud') {
      extra += mudCostSeconds(s.mudKg);
      s.mudKg = mudAfterLap(s.mudKg, rainWorsened(motoIndex, lap));
    }
    extra += dustSeconds(motoIndex, setup.tearoffs || 0);
    extra += formFor(motoIndex, s.rider.id);
    if (lap === 0) {
      extra += gateBonus(s.rider.id, state.gate);
      extra += jumpPenalty(s.rider.id, state.gate);
    }
    if (s.recovery > 0) {
      extra += s.recovery;
      s.recovery = 0;
    }
    return extra;
  }

  function startSection(s) {
    const kind = track.sections[s.section];
    const stat = sectionStat(s.rider, kind);
    const base = sectionBase(track) * (1 + (100 - stat) / PACE_CURVE);
    const noise = (random() - 0.5) * 0.3;
    let choice;
    if (s.rider.id === 'you') {
      const wanted = state.autoChoice ?? autopilotChoice(kind, s.rider);
      if (kind === 'jump') choice = wanted === 'scrub' ? { name: 'scrub', delta: -0.4, note: 'scrub −0.40 s' } : { name: 'send', delta: 0, note: 'send +0.00 s' };
      else if (kind === 'berm') {
        if (wanted === 'inside') {
          const bite = rollRutBite(s.rider, s.rutDepth, random);
          choice = { name: 'inside', delta: -0.33 + (bite ? 2.4 : 0), bite, note: bite ? 'rut BITES +2.40 s' : 'inside −0.33 s' };
        } else choice = { name: 'outside', delta: 0.12, bite: false, note: 'outside +0.12 s' };
      } else if (kind === 'whoops') choice = wanted === 'skim' ? { name: 'skim', delta: -0.25, note: 'skim −0.25 s' } : { name: 'double-double', delta: 0.5, note: 'double-double +0.50 s' };
      else choice = { name: 'pace', delta: 0, bite: false, note: '' };
      state.lastChoice = choice.name;
    } else {
      choice = sectionChoice(s.rider, kind, s.rutDepth, random);
    }
    if (kind === 'berm' && choice.name === 'inside') s.rutDepth += 1;
    let duration = base + choice.delta + noise;
    if (s.section === 0) {
      // Lap overhead lands on the first section of the lap; the crash roll too.
      duration += lapOverhead(s, s.lap);
      const hadBite = choice.bite === true;
      if (random() < crashChance(s.rider, hadBite)) {
        duration += CRASH_COST;
        s.recovery = CRASH_RECOVERY;
        s.crashed = true;
        if (s.rider.id === 'you') state.message = 'CRASH — +6.0 s, +1.5 s next lap';
      }
      if (choice.bite && s.rider.id === 'you') state.message = 'RUT BITES — +2.4 s';
    }
    s.lastChoiceName = choice.name;
    s.lastChoiceNote = choice.note;
    s.sectionDuration = duration;
    s.sectionStart = state.raceTime;
    s.sectionEnd = state.raceTime + duration;
  }

  function startRace() {
    const forced = {};
    for (const rider of RIDERS) {
      const reaction = pileUpForcedReaction(rider.id, motoIndex);
      if (reaction !== undefined) forced[rider.id] = reaction;
    }
    // The player's gate reaction is measured live; AI reactions are seeded.
    state.gate = gateStart(RIDERS, random, forced);
    state.riders = RIDERS.map(riderState);
    state.raceTime = 0;
    state.screen = SCREEN_GATE;
    state.gateT = 0;
  }

  function launch(playerReaction, jumped) {
    state.playerReaction = playerReaction;
    state.playerJumped = jumped;
    // Rewrite the player's gate entry with the measured reaction.
    const entry = state.gate.reactions.find((r) => r.riderId === 'you');
    entry.reaction = playerReaction;
    entry.jumped = jumped;
    const order = [...state.gate.reactions].sort((a, b) => a.reaction - b.reaction);
    const legal = order.filter((r) => !r.jumped);
    state.gate.holeshotId = legal[0].riderId;
    state.gate.secondId = legal[1].riderId;
    for (const s of state.riders) startSection(s);
    state.screen = SCREEN_RACING;
  }

  function finishRider(s) {
    s.finished = true;
    s.finishTime = s.total;
    state.finished.push(s);
    if (s.rider.id === 'you') state.screen = SCREEN_FINISHED;
  }

  function step(dt) {
    if (state.screen === SCREEN_GATE) {
      state.gateT += dt;
      return;
    }
    if (state.screen !== SCREEN_RACING) return;
    state.raceTime += dt * state.timeScale;
    for (const s of state.riders) {
      if (s.finished) continue;
      while (!s.finished && state.raceTime >= s.sectionEnd) {
        s.total += s.sectionDuration;
        s.section += 1;
        if (s.section >= SECTIONS_PER_LAP) {
          s.section = 0;
          s.lap += 1;
          if (s.lap >= LAPS) {
            finishRider(s);
            break;
          }
        }
        startSection(s);
      }
    }
    if (state.riders.every((s) => s.finished) && state.screen === SCREEN_RACING) {
      state.screen = SCREEN_FINISHED;
    }
  }

  /** Track position in fractional sections, for the tower and gaps. */
  function positions() {
    const rows = state.riders.map((s) => {
      const progress = s.finished ? LAPS * SECTIONS_PER_LAP : s.lap * SECTIONS_PER_LAP + s.section
        + Math.min(1, Math.max(0, (state.raceTime - s.sectionStart) / Math.max(0.01, s.sectionDuration)));
      return { id: s.rider.id, progress, finished: s.finished, finishTime: s.finishTime };
    });
    rows.sort((a, b) => b.progress - a.progress);
    const leader = rows[0];
    return rows.map((row, i) => {
      const rider = riderById(row.id);
      return {
        id: row.id, position: i + 1, number: rider.number, name: rider.name, color: rider.color,
        gap: i === 0 ? 'LEAD' : row.finished && leader.finished ? `+${(row.finishTime - leader.finishTime).toFixed(1)}` : `+${((leader.progress - row.progress) * 12).toFixed(1)}`,
      };
    });
  }

  function playerSpeedKmh() {
    const s = state.riders.find((x) => x.rider.id === 'you');
    if (!s || s.sectionDuration <= 0) return 0;
    return Math.round((SECTION_METRES / s.sectionDuration) * 3.6);
  }

  function results() {
    // Finished riders by their clock; the rest by projection (their pace so far over
    // the sections they still owe) so the table is complete the moment YOU finish.
    const rows = state.riders.map((s) => {
      const done = s.lap * SECTIONS_PER_LAP + s.section;
      const remaining = LAPS * SECTIONS_PER_LAP - done;
      const avg = done > 0 ? s.total / done : track.baseLap / SECTIONS_PER_LAP;
      return { s, time: s.finished ? s.finishTime : s.total + remaining * avg };
    });
    rows.sort((a, b) => a.time - b.time);
    return rows.map((row, i) => ({
      position: i + 1, id: row.s.rider.id, number: row.s.rider.number, name: row.s.rider.name,
      color: row.s.rider.color, time: row.time, points: pointsFor(i + 1),
      projected: !row.s.finished,
    }));
  }

  return {
    state, startRace, launch, step, positions, playerSpeedKmh, results,
    currentSectionKind() {
      const s = state.riders.find((x) => x.rider.id === 'you');
      return s && !s.finished ? track.sections[s.section] : null;
    },
    playerState() {
      return state.riders.find((x) => x.rider.id === 'you');
    },
  };
}
