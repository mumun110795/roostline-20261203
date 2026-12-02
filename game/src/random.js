// A small seeded random number generator (mulberry32): the same seed gives the same
// championship, which is what makes the dossier frames repeatable. The sim never calls
// Math.random or reads the clock.
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One stream per moto, so a moto's draws never shift when another moto changes. */
export function motoRandom(seed, motoIndex) {
  return createRandom((seed + motoIndex * 7919) | 0);
}
