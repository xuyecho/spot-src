// Deterministic randomness for the picture painter. Every panel of a scene is
// painted with a fresh generator started from the same seed, so the left and
// right postcards come out identical except for the planted differences: the
// painter never lets a difference consume randomness, so nothing downstream
// of a changed element can drift.

/** mulberry32: a tiny seeded PRNG with a 32-bit state. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random number between min and max from the given generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** Scatter `count` points inside a rectangle, evenly enough to look natural. */
export function scatter(random, count, x, y, width, height) {
  const points = [];
  for (let index = 0; index < count; index += 1) {
    points.push({ x: x + random() * width, y: y + random() * height, r: 1 + random() * 2.2 });
  }
  return points;
}
