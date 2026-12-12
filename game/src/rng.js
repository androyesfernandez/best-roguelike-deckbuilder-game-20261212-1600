// Seeded RNG (mulberry32) + seed-string hashing. Same seed = same map, deck order,
// enemy intents and rewards, so a run is fully reproducible and shareable.
export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function makeRng(seedStr) {
  let a = hashSeed(String(seedStr)) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; }
      return a2;
    },
    weighted(pairs) { // [[value, weight], ...]
      let total = 0; for (const p of pairs) total += p[1];
      let r = next() * total;
      for (const p of pairs) { r -= p[1]; if (r <= 0) return p[0]; }
      return pairs[pairs.length - 1][0];
    },
  };
}
const WORDS = ['KAMI', 'SORA', 'YUKI', 'HANA', 'TSUKI', 'KAZE', 'UMI', 'HOSHI', 'MORI', 'KAWA', 'YAMA', 'AKI'];
export function randomSeed(rng) {
  const r = rng || makeRng(String(Date.now()));
  return r.pick(WORDS) + '-' + r.int(1000, 9999);
}
export function dailySeed(date = new Date()) {
  return 'DAILY-' + date.toISOString().slice(0, 10).replace(/-/g, '');
}
