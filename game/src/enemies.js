// 18 origami foes: 12 regulars, 3 elites, 3 bosses across 3 paper kingdoms.
// Intents are telegraphed with icon + number and resolve exactly as shown:
// attack / defend (Crease) / buff (Strength) / debuff (Weak or Torn) / ink / heal.
const e = (id, name, hp, act, kind, scale, palette, intents, trait) =>
  ({ id, name, hp, act, kind, scale, palette, intents, trait: trait || '' });
// intent: [kind, amount, hits, weight]
export const ENEMIES = [
  // Act I — Reed Delta
  e('reed-frog', 'Reed Frog', 42, 1, 'frog', 1, ['#7fae5a', '#4c7a3a', '#f4ecd8'],
    [['attack', 7, 1, 3], ['debuff', 1, 1, 1], ['defend', 6, 1, 1]], 'Tongue-steals your calm'),
  e('paper-tiger', 'Paper Tiger', 58, 1, 'tiger', 1.15, ['#e8a33d', '#b35c1e', '#2b2118'],
    [['attack', 11, 1, 3], ['attack', 6, 2, 2], ['buff', 2, 1, 1]], 'Pounces if you play no attacks'),
  e('lantern-ghost', 'Lantern Ghost', 38, 1, 'lantern', 1, ['#f2c14e', '#c73e2c', '#fff3d6'],
    [['ink', -2, 1, 2], ['debuff', 2, 1, 2], ['attack', 8, 1, 2]], 'Drinks the Ink Tide dry'),
  e('kite-archer', 'Kite Archer', 44, 1, 'kite', 1, ['#2e7d74', '#1c4f4a', '#f4ecd8'],
    [['attack', 5, 2, 3], ['attack', 12, 1, 1], ['defend', 8, 1, 1]], 'Arrows folded from old letters'),
  // Act II — Vermilion Port
  e('folded-battleship', 'Folded Battleship', 90, 2, 'ship', 1.35, ['#8a4b3a', '#5d2f24', '#d9a441'],
    [['attack', 16, 1, 3], ['defend', 10, 1, 2], ['attack', 7, 2, 1]], 'A warship folded from one sheet'),
  e('ink-squid', 'Ink Squid', 64, 2, 'squid', 1.1, ['#3a4a8c', '#232c5c', '#9fd8d2'],
    [['ink', 2, 1, 2], ['attack', 9, 1, 3], ['debuff', 1, 1, 1]], 'Floods the field with its own ink'),
  e('scissor-twins', 'Scissor Twins', 52, 2, 'twins', 1, ['#c0c8d8', '#7c879e', '#c73e2c'],
    [['attack', 6, 2, 3], ['buff', 1, 1, 1], ['attack', 13, 1, 1]], 'Two blades, one grudge'),
  e('stamp-collector', 'Stamp Collector', 56, 2, 'human', 1, ['#6b4a8c', '#43305c', '#d9a441'],
    [['attack', 9, 1, 2], ['debuff', 2, 1, 2], ['defend', 9, 1, 1]], 'Steals Mon, flees in 3 turns'),
  // Act III — The Ink Deep
  e('drowned-samurai', 'Drowned Samurai', 96, 3, 'samurai', 1.2, ['#2c3e63', '#16213e', '#9fd8d2'],
    [['attack', 18, 1, 3], ['buff', 2, 1, 1], ['attack', 9, 2, 2]], 'Stronger when the Ink is high'),
  e('paper-leviathan', 'Paper Leviathan', 120, 3, 'leviathan', 1.45, ['#1f5c66', '#123a44', '#f4ecd8'],
    [['attack', 22, 1, 2], ['ink', 3, 1, 2], ['attack', 11, 2, 2]], 'It was a love letter once'),
  e('ash-crane', 'Ash Crane', 72, 3, 'ashcrane', 1.1, ['#5a5a66', '#33333e', '#e86a3d'],
    [['attack', 12, 1, 2], ['debuff', 2, 1, 2], ['attack', 6, 3, 2]], 'Burns a little of you each turn'),
  e('mirror-crane', 'Mirror Crane', 80, 3, 'mirrorcrane', 1.1, ['#d8e2f0', '#8fa3c4', '#c73e2c'],
    [['attack', 14, 1, 3], ['defend', 12, 1, 1], ['buff', 2, 1, 1]], 'Copies your last card against you'),
  // Elites
  e('ironing-press', 'The Ironing Press', 130, 1, 'press', 1.4, ['#7c879e', '#4a5266', '#e86a3d'],
    [['attack', 20, 1, 3], ['defend', 14, 1, 1], ['debuff', 2, 1, 1]], 'Flattens your Crease flat'),
  e('admiral-fold', 'Admiral Fold', 140, 2, 'human', 1.35, ['#c73e2c', '#7e2418', '#d9a441'],
    [['attack', 15, 2, 2], ['buff', 2, 1, 1], ['attack', 24, 1, 2]], 'Summons Kite Archers'),
  e('wet-nurse', 'Wet Nurse of Ink', 150, 3, 'human', 1.4, ['#2e7d74', '#17403c', '#f4ecd8'],
    [['heal', 14, 1, 2], ['attack', 16, 1, 3], ['ink', 2, 1, 1]], 'Heals the Deep back to life'),
  // Bosses
  e('grandmother-reed', 'Grandmother Reed', 170, 1, 'frog', 1.8, ['#5c8a44', '#37562a', '#f2c14e'],
    [['attack', 14, 1, 3], ['ink', 2, 1, 1], ['buff', 2, 1, 1], ['attack', 8, 2, 2]], 'Boss of the Reed Delta'),
  e('vermilion-admiral', 'The Vermilion Admiral', 240, 2, 'ship', 1.9, ['#c73e2c', '#6e1d12', '#d9a441'],
    [['attack', 14, 2, 3], ['defend', 16, 1, 1], ['attack', 28, 1, 2]], 'Unfolds into a dragon at half HP'),
  e('drowned-cartographer', 'The Drowned Cartographer', 280, 3, 'human', 1.85, ['#16213e', '#0a1020', '#9fd8d2'],
    [['attack', 14, 2, 3], ['ink', 9, 1, 1], ['debuff', 2, 1, 1], ['attack', 30, 1, 2]], 'Locks the Ink at 9. Redraws you.'),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((x) => [x.id, x]));
export const ELITES = { 1: 'ironing-press', 2: 'admiral-fold', 3: 'wet-nurse' };
export const BOSSES = { 1: 'grandmother-reed', 2: 'vermilion-admiral', 3: 'drowned-cartographer' };
export const ACT_NAMES = { 1: 'Reed Delta', 2: 'Vermilion Port', 3: 'The Ink Deep' };
// Encounter table: 1-3 foes scaled by act and floor depth.
export function encounter(act, type, rng, floor = 1) {
  if (type === 'boss') return [BOSSES[act]];
  if (type === 'elite') return act === 3 ? [ELITES[3], 'ash-crane'] : [ELITES[act]];
  const pool = ENEMIES.filter((x) => x.act === act && !Object.values(ELITES).includes(x.id)
    && !Object.values(BOSSES).includes(x.id)).map((x) => x.id);
  const n = floor <= 2 ? 1 : rng.weighted([[1, 3], [2, 5], [3, 2]]);
  const out = [];
  for (let i = 0; i < n; i++) out.push(rng.pick(pool));
  return out;
}
export function rollIntent(def, rng, turn) {
  // Bosses telegraph their signature on a fixed rhythm so the player can plan.
  if (def.id === 'drowned-cartographer' && turn % 3 === 0)
    return { kind: 'ink', amount: 9, hits: 1, label: 'HIGH TIDE — Ink locked 9' };
  const [kind, amount, hits] = rng.weighted(def.intents.map((i) => [i, i[3]]));
  return { kind, amount, hits, label: '' };
}
export const INTENT_ICON = { attack: '⚔', defend: '🛡', buff: '⬆', debuff: '⬇', ink: '🌊', heal: '✚' };
