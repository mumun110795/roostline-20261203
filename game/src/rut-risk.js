// Ruts. The inside berm is faster (−0.33 s) but the rut deepens every lap it is ridden,
// and a rut that bites costs +2.4 s and a wobble into the next section. Risk per berm
// section = base + depth × per-lap growth + a berm-skill term. At lap 3, depth 2, a
// 90-berm rider faces 1.9% per berm — the number on the cover banner.
export const INSIDE_BERM_DELTA = -0.33;
export const OUTSIDE_BERM_DELTA = 0.12;
export const RUT_BITE_COST = 2.4;
export const RUT_BASE_RISK = 0.012;
export const RUT_DEPTH_RISK = 0.0065;

export function rutRisk(rider, depth) {
  return RUT_BASE_RISK + depth * RUT_DEPTH_RISK + (100 - rider.berm) * 0.0002;
}

/** Roll one berm section: true when the rut bites. `random` is the moto's stream. */
export function rollRutBite(rider, depth, random) {
  return random() < rutRisk(rider, depth);
}
