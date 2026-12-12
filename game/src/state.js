// Run state: one object carries the whole run — hero, deck, seals, chart, combat,
// stats — so screens are pure views over it and ?shot= staging is just state surgery.
import { makeRng, randomSeed } from './rng.js';
import { STARTER_DECK, makeCard } from './cards.js';
import { genChart } from './river-chart.js';

export function newRun(seed, ascension = 0) {
  const rng = makeRng(seed || randomSeed());
  const G = {
    screen: 'title', overlay: null, seed: seed || 'KAMI-4821', ascension,
    rng, act: 1, floor: 0, gold: 99, timeStart: Date.now(), elapsed: 0,
    hero: { hp: 75, maxHp: 75, block: 0, statuses: blankStatuses() },
    deck: STARTER_DECK.map((id) => makeCard(id)),
    seals: [], pots: ['red-ink', 'gold-ink'],
    chart: null, current: null, path: [], visited: new Set(),
    combat: null, reward: null, shop: null, event: null, rest: null,
    log: [], floaters: [], particles: [], hits: [], hover: null, mouse: { x: 0, y: 0 },
    stats: { cardsPlayed: 0, enemiesFolded: 0, bosses: 0, elites: 0, damage: 0,
             maxInkStreak: 0, floors: 0, folds: 0, goldEarned: 0 },
    seenCards: new Set(STARTER_DECK), seenSeals: new Set(), message: '', msgUntil: 0,
    shotMode: false, frozenT: 0, victory: false, score: 0,
  };
  G.chart = genChart(1, rng);
  return G;
}
export function blankStatuses() {
  return { str: 0, dex: 0, weak: 0, vuln: 0, poison: 0, burn: 0, thorns: 0, regen: 0 };
}
export function log(G, line) {
  G.log.push(line);
  if (G.log.length > 5) G.log.shift();
}
export function floater(G, x, y, text, color = '#fff', size = 26) {
  G.floaters.push({ x, y, text, color, size, born: performance.now() });
  if (G.floaters.length > 24) G.floaters.shift();
}
export function burst(G, x, y, color, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 160;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.5 + Math.random() * 0.5, born: performance.now(), color, r: 2 + Math.random() * 3 });
  }
}
export function hasSeal(G, id) { return G.seals.includes(id); }
export function gainSeal(G, id) {
  if (id === 'vermilion-pigment') { G.hero.maxHp -= 10; G.hero.hp = Math.min(G.hero.hp, G.hero.maxHp); }
  if (id === 'blank-page' && G.seals.length) {
    const copy = G.seals.find((s) => s !== 'blank-page');
    if (copy) { G.seals.push(copy); G.seenSeals.add(copy); return copy; }
  }
  G.seals.push(id); G.seenSeals.add(id);
  return id;
}
export function runScore(G) {
  const s = G.stats;
  return s.floors * 120 + s.enemiesFolded * 45 + s.elites * 250 + s.bosses * 900
    + Math.max(0, G.hero.hp) * 8 + G.gold * 2 + (G.victory ? 5000 : 0) + G.ascension * 400;
}
export function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}
