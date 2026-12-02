// The priced line choices, one section kind at a time. Every choice is a time delta in
// seconds, negative is faster. Policies (policies.js) pick the option; this module only
// prices it, so the banner arithmetic and the sim always agree.
import { INSIDE_BERM_DELTA, OUTSIDE_BERM_DELTA, rollRutBite } from './rut-risk.js';

export const SCRUB_DELTA = -0.4;
export const SEND_DELTA = 0.0;
export const SKIM_DELTA = -0.25;
export const DOUBLE_DOUBLE_DELTA = 0.5;

/** Jump (tabletop / rhythm): scrub it flat when the rider's jump stat clears 85. */
export function jumpChoice(rider, random) {
  if (rider.jump >= 85 && random() < 0.75) return { name: 'scrub', delta: SCRUB_DELTA, note: 'scrub −0.40 s' };
  return { name: 'send', delta: SEND_DELTA, note: 'send +0.00 s' };
}

/** Berm: inside is faster but the rut may bite; outside is safe and slow. */
export function bermChoice(rider, rutDepth, random) {
  if (rider.berm >= 88) {
    const bite = rollRutBite(rider, rutDepth, random);
    return { name: 'inside', delta: INSIDE_BERM_DELTA + (bite ? 2.4 : 0), bite, note: bite ? 'rut BITES +2.40 s' : 'inside −0.33 s' };
  }
  return { name: 'outside', delta: OUTSIDE_BERM_DELTA, bite: false, note: 'outside +0.12 s' };
}

/** Whoops: skim the tops when the jump stat clears 85, else double-double through. */
export function whoopsChoice(rider) {
  if (rider.jump >= 85) return { name: 'skim', delta: SKIM_DELTA, note: 'skim −0.25 s' };
  return { name: 'double-double', delta: DOUBLE_DOUBLE_DELTA, note: 'double-double +0.50 s' };
}

/** One section's choice, by kind. Mud, sand and straights have no line choice. */
export function sectionChoice(rider, kind, rutDepth, random) {
  if (kind === 'jump') return jumpChoice(rider, random);
  if (kind === 'berm') return bermChoice(rider, rutDepth, random);
  if (kind === 'whoops') return whoopsChoice(rider);
  return { name: 'pace', delta: 0, bite: false, note: '' };
}
