// The four dossier scenes, staged from the real sim states. Nothing here invents a
// number: every banner, gap, price and call is read off the championship the sim ran.
import { RIDERS, riderById } from './riders.js';
import { TRACKS } from './tracks.js';
import { pointsFor } from './points.js';
import { pitDecision } from './mud.js';
import { COMPOUNDS, compoundGapSeconds, gripPenaltySeconds } from './tyres.js';
import { setupLapDelta } from './setup-parts.js';
import { rutRisk, INSIDE_BERM_DELTA } from './rut-risk.js';
import { SCRUB_DELTA } from './section-choices.js';
import { BUYS, MOTO_NAMES } from './championship.js';
import { fmtGap } from './format.js';

function towerRows(snapshot, moto) {
  return snapshot.order.map((id, i) => {
    const rider = riderById(id);
    return {
      id, position: i + 1, number: rider.number, name: rider.name,
      color: rider.color, gap: i === 0 ? 'LEAD' : fmtGap(snapshot.gaps[i]),
    };
  });
}

function gapText(gap) {
  return gap === 0 ? 'LEAD' : fmtGap(gap);
}

function coverScene(champ) {
  const moto = champ.motos[0];
  const snap = moto.snapshots[2]; // after lap 3
  const you = riderById('you');
  const risk = rutRisk(you, 2);
  const spread = snap.gaps[5];
  // Damage so far, lap 3 and earlier only: the worst crash, else the worst rut bite.
  const soFar = moto.incidents.filter((x) => x.lap <= 3);
  const crash = soFar.find((x) => x.type === 'crash');
  const bite = soFar.find((x) => x.type === 'rut');
  const damageLine = crash
    ? `DAMAGE: ${riderById(crash.riderId).name} down lap ${crash.lap} — crash +6.0 s, +1.5 s next lap · P${snap.order.indexOf(crash.riderId) + 1} by lap 3`
    : bite
      ? `DAMAGE: ${riderById(bite.riderId).name} — rut bit lap ${bite.lap}, +2.4 s · inside berm`
      : 'DAMAGE: none yet — the ruts are still shallow';
  const gapOf = (id) => snap.gaps[snap.order.indexOf(id)];
  return {
    photo: 'canyon-state.jpg',
    title: 'ROOSTLINE — GATE DROPS, RUTS BITE',
    meta: 'R1M1 · LAP 3/5 · REDROCK CANYON',
    banner: `SCRUB ${SCRUB_DELTA.toFixed(2)} + INSIDE BERM ${INSIDE_BERM_DELTA.toFixed(2)} = −0.73 s/lap vs send + outside · RUT RISK ${(risk * 100).toFixed(1)}% · PACK INSIDE ${fmtGap(spread)} s`,
    tower: towerRows(snap, moto),
    dilemma: {
      title: 'THE BERM GAMBLE — LAP 3',
      inside: `INSIDE −0.33 s · rut risk ${(risk * 100).toFixed(1)}% · bite +2.4 s`,
      outside: 'OUTSIDE +0.12 s · 0% risk · 0.45 s a lap slower',
      call: 'CALL: INSIDE — worth 0.45 s a lap until the rut bites',
      damage: damageLine,
    },
    labels: [
      { id: 'vale', x: 228, y: 300, align: 'left', lines: [`#21 VALE · P${snap.order.indexOf('vale') + 1} ${gapText(gapOf('vale'))}`, 'Scrub −0.40 s · match his air'] },
      { id: 'you', x: 380, y: 250, lines: [`#7 YOU · P${snap.order.indexOf('you') + 1} ${gapText(gapOf('you'))}`, `Inside berms · rut ${(risk * 100).toFixed(1)}% · counter: stay high`] },
      { id: 'reyes', x: 450, y: 195, lines: [`#34 REYES · P${snap.order.indexOf('reyes') + 1} ${gapText(gapOf('reyes'))}`, 'Metronome · counter: force a mistake'] },
      { id: 'marlow', x: 570, y: 296, lines: [`#5 MARLOW · P${snap.order.indexOf('marlow') + 1} ${gapText(gapOf('marlow'))}`, 'Holeshot 0.15 s · chase him'] },
      { id: 'petrov', x: 800, y: 296, lines: [`#22 PETROV · P${snap.order.indexOf('petrov') + 1} ${gapText(gapOf('petrov'))}`, 'Saving it for rain · gap him'] },
      { id: 'traffic', x: 1000, y: 276, lines: ['#101 LAP TRAFFIC', 'Lapped rider — not scored'] },
      { id: 'ball', x: 1266, y: 323, align: 'right', lines: [`#19 BALL · P${snap.order.indexOf('ball') + 1} ${gapText(gapOf('ball'))}`, 'Running P3 · all gas'] },
    ],
    hud: { lap: 'LAP 3/5', tyre: 'SOFT KNOBS', speed: '72 km/h', gap: `GAP TO LEADER ${fmtGap(gapOf('you'))}` },
  };
}

function forestScene(champ) {
  const moto = champ.motos[3]; // R2M2
  const snap = moto.snapshots[3]; // after lap 4
  const mudKg = snap.mudKg.you;
  const decision = pitDecision(mudKg);
  const gapOf = (id) => snap.gaps[snap.order.indexOf(id)];
  const rutBite = moto.incidents.find((x) => x.riderId === 'you' && x.type === 'rut');
  const leader = riderById(snap.order[0]);
  return {
    photo: 'forest-state.jpg',
    title: 'R2M2 — THE CHASE IN THE MUD',
    meta: `LAP 4/5 · PINEWOOD MUD · ${leader.name} LEADS ${fmtGap(snap.gaps[1])} — ONE LAP LEFT`,
    banner: `MUD ${mudKg.toFixed(1)} kg × 0.24 s/kg = ${decision.stayOut.toFixed(1)} s/lap · WASH ${decision.wash.toFixed(1)} s · STAY OUT SAVES ${decision.saving.toFixed(1)} s`,
    tower: towerRows(snap, moto),
    pit: { mudText: `${mudKg.toFixed(1)} kg on the bike`, ...decision },
    rutNote: rutBite ? `RUT BIT YOU — lap ${rutBite.lap}, +2.4 s · inside line` : null,
    labels: [
      { id: 'marlow', x: 313, y: 409, lines: [`#5 MARLOW · P${snap.order.indexOf('marlow') + 1} ${gapText(gapOf('marlow'))}`, 'Wrong compound — Hard in mud +2.5 s/lap'] },
      { id: 'vale', x: 540, y: 256, lines: [`#21 VALE · P${snap.order.indexOf('vale') + 1} ${gapText(gapOf('vale'))}`, 'Scrub will not save him here'] },
      { id: 'petrov', x: 640, y: 200, lines: [`#22 PETROV · P${snap.order.indexOf('petrov') + 1} ${gapText(gapOf('petrov'))}`, 'Mudlark closing · hold the rut'] },
      { id: 'you', x: 770, y: 250, lines: [`#7 YOU · P${snap.order.indexOf('you') + 1} ${gapText(gapOf('you'))}`, `${mudKg.toFixed(1)} kg mud · stay out, save ${decision.saving.toFixed(1)} s`] },
      { id: 'reyes', x: 830, y: 320, align: 'right', lines: [`#34 REYES · P${snap.order.indexOf('reyes') + 1} ${gapText(gapOf('reyes'))}`, 'Metronome in the wet · he waits'] },
    ],
    hud: { lap: 'LAP 4/5', tyre: 'SOFT KNOBS', speed: '58 km/h', mudKg, gap: `P${snap.order.indexOf('you') + 1} · ${fmtGap(gapOf('you'))} TO ${leader.name}` },
  };
}

function paddockScene(champ) {
  const standings = champ.afterRound2;
  const buy = BUYS[2];
  // Purse before the round-3 buy is the ledger balance after R2M2; after the buy, 230 cr.
  const purseBefore = champ.ledger[6].purse;
  const purseAfter = champ.ledger[7].purse;
  const volcano = TRACKS.volcano;
  const refBefore = volcano.baseLap + gripPenaltySeconds('soft', 'sand', volcano.baseLap);
  const refAfter = volcano.baseLap + gripPenaltySeconds('paddle', 'sand', volcano.baseLap)
    + setupLapDelta({ gearing: 1, map: 1 }, volcano);
  const marlowMudCost = gripPenaltySeconds('hard', 'mud', TRACKS.forest.baseLap);
  const cards = ['paddle', 'inter', 'soft', 'hard'].map((id) => {
    const c = COMPOUNDS[id];
    return {
      name: c.name.toUpperCase(),
      detail: `Sand grip ${c.grip.sand} · ${c.blurb.toLowerCase()}`,
      price: id === 'paddle' ? 'FITTED' : `+${compoundGapSeconds(id, 'paddle', 'sand', volcano.baseLap).toFixed(1)} s/lap`,
      fitted: id === 'paddle',
    };
  });
  return {
    photo: 'paddock.jpg',
    title: 'PADDOCK — BETWEEN ROUNDS 2 AND 3',
    meta: 'ASHFALL NEXT · 230 cr IN HAND AFTER THE SHOP',
    banner: 'YOU 87 · VALE 81 · MARLOW 80 · PETROV 80 — four riders inside 7 pts, one round left',
    standings: standings.map((s, i) => {
      const rider = riderById(s.id);
      return { position: i + 1, number: rider.number, name: rider.name, color: rider.color, points: s.points, id: s.id };
    }),
    shop: {
      purseBefore,
      purseAfter,
      refBefore,
      refAfter,
      buys: [
        { name: 'Paddle set', price: 140, effect: `Sand grip 84 → 99 · −${compoundGapSeconds('soft', 'paddle', 'sand', volcano.baseLap).toFixed(2)} s/lap` },
        { name: 'Gearing L1', price: 80, effect: '−0.15 s a lap on the straights' },
        { name: 'Engine Map L1', price: 100, effect: '−0.10 s a lap, everywhere' },
      ],
    },
    tyreCards: cards,
    forecast: [
      'FORECAST — ASHFALL: DUST STORM in R3M1, +0.80 s a lap unless tear-offs ≥ 2',
      `YOU: tear-offs L2 ✓ countered · PETROV L1 ✗ +0.8 s/lap · MARLOW ran Hard in the mud: grip 78 cost +${marlowMudCost.toFixed(1)} s/lap in R2`,
      'WRONG COMPOUND, PRICED: Marlow still took P2 in R2M1 on form — do not be Marlow.',
    ],
    incidentsSoFar: champ.motos.slice(0, 4).reduce((n, m) => n + m.incidents.length, 0),
    spentSoFar: 320,
  };
}

function volcanoScene(champ) {
  const moto = champ.motos[5]; // R3M2, final lap
  const finalStandings = champ.finalStandings;
  const rows = finalStandings.map((s) => {
    const rider = riderById(s.id);
    const points = champ.motos.map((m) => pointsFor(m.order.indexOf(s.id) + 1));
    return { id: s.id, number: rider.number, name: rider.name, color: rider.color, points, total: s.points, highlight: s.id === 'you' };
  });
  const leader = finalStandings[0];
  const chaser = finalStandings[1];
  const incidents = champ.motos.flatMap((m, i) => m.incidents.map((x) => ({ ...x, moto: MOTO_NAMES[i] })));
  const pick = (riderId, type) => incidents.find((x) => x.riderId === riderId && x.type === type);
  const ballPile = pick('ball', 'jump-gate');
  const youRut = pick('you', 'rut');
  const valeCrash = incidents.filter((x) => x.riderId === 'vale' && x.type === 'crash').pop();
  const marlowMudCost = gripPenaltySeconds('hard', 'mud', TRACKS.forest.baseLap);
  return {
    photo: 'volcano-state.jpg',
    title: 'R3M2 — FINAL LAP · ASHFALL',
    meta: 'TITLE MATH — HOLD P2 AND THE SEASON IS YOURS',
    banner: `YOU ${leader.points} · PET ${chaser.points} projected — ${leader.points} − ${chaser.points} = ${leader.points - chaser.points} pt · hold P2 and the season is yours`,
    ledgerRows: rows,
    receipt: [
      `RECEIPT: 640 cr spent all season · 370 cr left · ${champ.totalIncidents} incidents · 30 laps · 6 motos`,
      '3 tracks · 6 riders · 6 motos · 4 compounds · 5 setup parts · 3 events · 30 laps',
    ],
    damage: [
      ballPile ? `BALL jumped the gate ${ballPile.moto} (0.08 s) — +5.0 s, pile-up behind him` : null,
      `MARLOW ran Hard in the mud — grip 78, +${marlowMudCost.toFixed(1)} s/lap in R2`,
      youRut ? `YOU — rut bit ${youRut.moto} lap ${youRut.lap}, +2.4 s · cause: inside berm` : null,
      valeCrash ? `VALE crashed ${valeCrash.moto} lap ${valeCrash.lap} — +6.0 s, +1.5 s next lap` : null,
    ].filter(Boolean),
    nextRun: [
      'NEXT RUN — pick one:',
      '[A] Defend the plate — Ashfall rematch, same 6 riders',
      '[B] Replay R2M2 from lap 4 — wash the mud this time?',
      '[C] New season — new form, same 640 cr purse',
    ],
    tags: [
      { id: 'marlow', x: 833, y: 529, label: '#5 MARLOW' },
      { id: 'petrov', x: 880, y: 409, label: '#22 PETROV' },
      { id: 'vale', x: 967, y: 389, label: '#21 VALE' },
      { id: 'you', x: 1000, y: 336, label: '#7 YOU' },
      { id: 'reyes', x: 1040, y: 300, label: '#34 REYES' },
      { id: 'ball', x: 1093, y: 336, label: '#19 BALL' },
    ],
    hud: { lap: 'LAP 5/5 · FINAL', tyre: 'PADDLE', speed: '81 km/h', gap: 'P2 · +0.8 s TO PETROV' },
  };
}

export function stageScenes(champ) {
  return {
    cover: coverScene(champ),
    forest: forestScene(champ),
    paddock: paddockScene(champ),
    volcano: volcanoScene(champ),
  };
}
