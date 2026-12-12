// 40 original cards: attacks / skills / powers, 3 rarities, WET or DRY printed,
// and EVERY card has a folded reverse side (FOLD) with its own cost and effect.
// fx verbs are interpreted by combat.js: dmg hits all random block draw energy
// ink inkSet str dex weak vuln poison burn heal exhaust selfDmg thorns regen
// doubleNext discountNext cleanse pullDiscard exhaustHand strDown returnHand xCost.
const c = (id, name, cost, type, rarity, wet, art, text, fx, fold, up) =>
  ({ id, name, cost, type, rarity, wet, art, text, fx, up: up || {},
     fold: { name: fold[0], cost: fold[1], wet: fold[2], text: fold[3], fx: fold[4] } });

export const CARDS = [
  // ---- starter deck (10) ----
  c('paper-cut', 'Paper Cut', 1, 'attack', 'starter', false, 'scissors', 'Deal 6 damage.', { dmg: 6 },
    ['Paper Fan', 1, false, 'Gain 4 Crease. Draw 1.', { block: 4, draw: 1 }], { dmg: 9 }),
  c('fold-shield', 'Fold Shield', 1, 'skill', 'starter', false, 'shield', 'Gain 5 Crease.', { block: 5 },
    ['Shield Bash', 1, false, 'Deal 5 damage. Gain 3 Crease.', { dmg: 5, block: 3 }], { block: 8 }),
  c('crane-dive', 'Crane Dive', 1, 'attack', 'starter', true, 'crane', 'Deal 9 damage.', { dmg: 9 },
    ['Crane Shelter', 1, false, 'Gain 8 Crease. Draw 1.', { block: 8, draw: 1 }], { dmg: 12 }),
  c('first-rain', 'First Rain', 0, 'skill', 'starter', true, 'drop', '+2 Ink. Draw 1.', { ink: 2, draw: 1 },
    ['First Sun', 0, false, '-2 Ink. Gain 1 Breath.', { ink: -2, energy: 1 }], { ink: 3, draw: 2 }),
  // ---- attacks (14) ----
  c('scissor-kite', 'Scissor Kite', 1, 'attack', 'common', false, 'kite', 'Deal 4 damage twice.', { dmg: 4, hits: 2 },
    ['Kite Tail', 1, false, 'Apply 1 Weak. Draw 1.', { weak: 1, draw: 1 }], { dmg: 6 }),
  c('ink-lance', 'Ink Lance', 1, 'attack', 'common', true, 'lance', 'Deal 11 damage. Soaked in Flood.', { dmg: 11 },
    ['Ink Veil', 1, true, 'Gain 7 Crease. +1 Ink.', { block: 7, ink: 1 }], { dmg: 15 }),
  c('tiger-pounce', 'Tiger Pounce', 1, 'attack', 'common', false, 'tiger', 'Deal 14 damage. Lose 2 HP.', { dmg: 14, selfDmg: 2 },
    ['Tiger Nap', 1, false, 'Heal 5. Gain 4 Crease.', { heal: 5, block: 4 }], { dmg: 18 }),
  c('wavebreaker', 'Wavebreaker', 2, 'attack', 'uncommon', true, 'wave', 'Deal 8 damage to ALL enemies.', { dmg: 8, all: true },
    ['Calm Water', 1, true, 'Gain 6 Crease. -2 Ink.', { block: 6, ink: -2 }], { dmg: 11 }),
  c('ember-crane', 'Ember Crane', 1, 'attack', 'common', false, 'flame', 'Deal 7 damage. Apply 4 Burn.', { dmg: 7, burn: 4 },
    ['Ash Crane', 1, false, 'Gain 5 Crease. Apply 2 Burn to ALL.', { block: 5, burn: 2, all: true }], { dmg: 9, burn: 6 }),
  c('needle-rain', 'Needle Rain', 1, 'attack', 'uncommon', true, 'needle', 'Deal 3 damage to a random enemy 3 times.', { dmg: 3, hits: 3, random: true },
    ['Needle & Thread', 1, false, 'Heal 4. Draw 1.', { heal: 4, draw: 1 }], { dmg: 4 }),
  c('duelist-crease', "Duelist's Crease", 1, 'attack', 'common', false, 'sword', 'Deal 7 damage. +7 if it intends to attack.', { dmg: 7, bonusIntent: 7 },
    ['Duelist Bow', 0, false, 'Gain 1 Breath. Draw 1.', { energy: 1, draw: 1 }], { dmg: 10, bonusIntent: 10 }),
  c('silent-scissors', 'Silent Scissors', 1, 'attack', 'uncommon', false, 'scissors', 'Deal 5 damage. Enemy loses 2 Strength.', { dmg: 5, strDown: 2 },
    ['Loud Scissors', 1, false, 'Deal 9 damage.', { dmg: 9 }], { dmg: 8, strDown: 3 }),
  c('boomerang-crane', 'Boomerang Crane', 1, 'attack', 'uncommon', true, 'crane', 'Deal 8 damage. Returns to your hand.', { dmg: 8, returnHand: true },
    ['Homing Crane', 2, true, 'Deal 13 damage.', { dmg: 13 }], { dmg: 11 }),
  c('battleship-broadside', 'Battleship Broadside', 2, 'attack', 'uncommon', true, 'ship', 'Deal 16 damage. +2 Ink.', { dmg: 16, ink: 2 },
    ['Harbor Lights', 1, false, 'Gain 9 Crease. Draw 1.', { block: 9, draw: 1 }], { dmg: 21 }),
  c('guillotine-fold', 'Guillotine Fold', 2, 'attack', 'rare', false, 'blade', 'Deal 18 damage. Ashes.', { dmg: 18, exhaust: true },
    ['Paper Guillotine', 1, false, 'Deal 10 damage. Ashes.', { dmg: 10, exhaust: true }], { dmg: 24 }),
  c('thousand-cranes', 'Thousand Cranes', 0, 'attack', 'rare', true, 'flock', 'X: deal 4 damage per Breath spent.', { dmg: 4, xCost: true },
    ['One Crane', 0, true, 'Deal 5 damage. Draw 1.', { dmg: 5, draw: 1 }], { dmg: 6 }),
  c('final-fold', 'Final Fold', 2, 'attack', 'rare', true, 'seal', 'Flood only. Deal 24 damage.', { dmg: 24, floodOnly: true },
    ['First Fold', 1, false, 'Deal 8 damage. Gain 1 Breath.', { dmg: 8, energy: 1 }], { dmg: 32 }),
  c('ink-rot-dart', 'Ink-Rot Dart', 1, 'attack', 'common', true, 'dart', 'Deal 4 damage. Apply 5 Ink-Rot.', { dmg: 4, poison: 5 },
    ['Antidote Dart', 1, false, 'Cleanse. Heal 3.', { cleanse: true, heal: 3 }], { dmg: 6, poison: 7 }),
  // ---- skills (14) ----
  c('inkwell', 'Inkwell', 0, 'skill', 'common', true, 'well', 'Gain 2 Breath. +2 Ink. Ashes.', { energy: 2, ink: 2, exhaust: true },
    ['Dry Well', 0, false, 'Draw 2. -2 Ink.', { draw: 2, ink: -2 }], { energy: 2, ink: 1 }),
  c('dry-season', 'Dry Season', 1, 'skill', 'common', false, 'sun', '-4 Ink. Draw 2.', { ink: -4, draw: 2 },
    ['Wet Season Card', 1, true, '+4 Ink. Draw 2.', { ink: 4, draw: 2 }], { ink: -6, draw: 3 }),
  c('paper-armor', 'Paper Armor', 1, 'skill', 'common', false, 'armor', 'Gain 12 Crease. Ashes.', { block: 12, exhaust: true },
    ['Paper Cloak', 1, false, 'Gain 7 Crease. Draw 1.', { block: 7, draw: 1 }], { block: 16 }),
  c('origami-decoy', 'Origami Decoy', 1, 'skill', 'uncommon', false, 'decoy', 'Gain 6 Crease and 4 Thorns.', { block: 6, thorns: 4 },
    ['Real Crane', 1, true, 'Deal 8 damage. Draw 1.', { dmg: 8, draw: 1 }], { block: 9, thorns: 6 }),
  c('read-the-river', 'Read the River', 0, 'skill', 'common', true, 'river', 'Draw 2. +1 Ink.', { draw: 2, ink: 1 },
    ['Write the River', 0, false, 'Draw 1. Gain 1 Breath.', { draw: 1, energy: 1 }], { draw: 3 }),
  c('wax-seal', 'Wax Seal', 0, 'skill', 'uncommon', false, 'seal', 'Your next card costs 2 less. Draw 1.', { discountNext: 2, draw: 1 },
    ['Broken Seal', 0, false, 'Gain 2 Breath. Ashes.', { energy: 2, exhaust: true }], { discountNext: 3 }),
  c('iron-the-creases', 'Iron the Creases', 1, 'skill', 'uncommon', false, 'iron', 'Cleanse all debuffs. Heal 4.', { cleanse: true, heal: 4 },
    ['Steam Press', 1, true, 'Deal 8 damage to ALL. +2 Ink.', { dmg: 8, all: true, ink: 2 }], { heal: 7 }),
  c('kite-string', 'Kite String', 1, 'skill', 'uncommon', false, 'kite', 'Return a card from the Scrap Pile. Draw 1.', { pullDiscard: true, draw: 1 },
    ['Cut String', 0, false, 'Gain 1 Breath. Draw 1.', { energy: 1, draw: 1 }], { draw: 2 }),
  c('monsoon-prayer', 'Monsoon Prayer', 1, 'skill', 'uncommon', true, 'wave', 'Set Ink to 9. Draw 1.', { inkSet: 9, draw: 1 },
    ['Drought Prayer', 1, false, 'Set Ink to 0. Gain 8 Crease.', { inkSet: 0, block: 8 }], { cost: 0 }),
  c('sun-dry', 'Sun-Dry', 1, 'skill', 'common', false, 'sun', 'Set Ink to 0. Gain 9 Crease.', { inkSet: 0, block: 9 },
    ['Moon-Wet', 1, true, 'Set Ink to 7. Draw 1.', { inkSet: 7, draw: 1 }], { block: 13 }),
  c('double-fold', 'Double Fold', 1, 'skill', 'rare', false, 'fold', 'Your next card plays twice.', { doubleNext: true },
    ['Single Fold', 0, false, 'Draw 2.', { draw: 2 }], { cost: 0 }),
  c('crane-posture', 'Crane Posture', 1, 'skill', 'uncommon', false, 'crane', 'Gain 2 Dexterity.', { dex: 2 },
    ['Tiger Posture', 1, false, 'Gain 2 Strength.', { str: 2 }], { dex: 3 }),
  c('torn-page', 'Torn Page', 0, 'skill', 'common', false, 'page', 'Ashes a hand card. Gain 2 Breath.', { exhaustHand: true, energy: 2 },
    ['Mended Page', 0, true, 'Draw 2. +1 Ink.', { draw: 2, ink: 1 }], { energy: 3 }),
  c('vermilion-ink', 'Vermilion Ink', 1, 'skill', 'uncommon', true, 'brush', 'Apply 2 Torn and 2 Weak to ALL.', { vuln: 2, weak: 2, all: true },
    ['Black Ink Card', 1, true, 'Apply 6 Ink-Rot to ALL.', { poison: 6, all: true }], { vuln: 3, weak: 3 }),
  // ---- powers (8) ----
  c('thousand-year-ink', 'Thousand-Year Ink', 1, 'power', 'uncommon', true, 'well', 'Power: WET cards deal +2 damage.', { power: 'wetPlus' },
    ['Fresh Ink', 0, true, '+3 Ink. Draw 1.', { ink: 3, draw: 1 }], { cost: 0 }),
  c('self-folding-crane', 'Self-Folding Crane', 1, 'power', 'common', false, 'crane', 'Power: gain 4 Crease each turn.', { power: 'turnBlock' },
    ['Self-Unfolding', 1, false, 'Gain 10 Crease.', { block: 10 }], { cost: 0 }),
  c('storm-season', 'Storm Season', 2, 'power', 'rare', true, 'storm', 'Power: Ink never drains below 5.', { power: 'inkFloor' },
    ['Calm Season', 1, false, 'Set Ink to 3. Draw 2.', { inkSet: 3, draw: 2 }], { cost: 1 }),
  c('paper-skin', 'Paper Skin', 1, 'power', 'uncommon', false, 'armor', 'Power: gain 1 Crease per card played.', { power: 'skinBlock' },
    ['Thick Paper', 1, false, 'Gain 8 Crease. Heal 2.', { block: 8, heal: 2 }], { cost: 0 }),
  c('vermilion-stamp', 'Vermilion Stamp', 1, 'power', 'uncommon', false, 'seal', 'Power: first attack each turn +6.', { power: 'firstAttack' },
    ['Stamp It', 1, false, 'Deal 10 damage.', { dmg: 10 }], { cost: 0 }),
  c('wet-season', 'Wet Season', 1, 'power', 'rare', true, 'wave', 'Power: Flood bonus is +5, not +3.', { power: 'floodPlus' },
    ['Dry Spell', 1, false, '-5 Ink. Draw 1.', { ink: -5, draw: 1 }], { cost: 0 }),
  c('crease-memory', 'Crease Memory', 1, 'power', 'rare', false, 'fold', 'Power: FOLD is unlimited.', { power: 'foldFree' },
    ['Forgotten Crease', 0, false, 'Draw 2.', { draw: 2 }], { cost: 0 }),
  c('last-crane', 'The Last Crane', 2, 'power', 'rare', true, 'flock', 'Power: revive at 20 HP, once.', { power: 'revive' },
    ['First Crane', 1, true, 'Heal 8. Draw 1.', { heal: 8, draw: 1 }], { cost: 1 }),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((x) => [x.id, x]));
export const STARTER_DECK = ['paper-cut', 'paper-cut', 'paper-cut', 'paper-cut',
  'fold-shield', 'fold-shield', 'fold-shield', 'fold-shield', 'crane-dive', 'first-rain'];
export function rewardPool(rarity) { return CARDS.filter((x) => x.rarity === rarity); }
// A live card instance in a deck/hand. flipped = showing its folded reverse side.
export function makeCard(id, up = false) { return { id, up, flipped: false, foldsUsed: 0 }; }
export function faceOf(inst) {
  const def = CARD_BY_ID[inst.id];
  if (!inst.flipped) return { def, name: def.name + (inst.up ? '+' : ''), cost: def.cost,
    wet: def.wet, type: def.type, rarity: def.rarity, art: def.art, text: def.text,
    fx: inst.up ? { ...def.fx, ...def.up } : def.fx };
  const f = def.fold;
  return { def, name: f.name + (inst.up ? '+' : ''), cost: f.cost, wet: f.wet,
    type: def.type, rarity: def.rarity, art: def.art, text: f.text, fx: f.fx };
}
export function needsTarget(inst) {
  const fx = faceOf(inst).fx;
  return !!(fx.dmg && !fx.all && !fx.random) || !!(fx.weak && !fx.all) || !!(fx.vuln && !fx.all)
    || !!(fx.poison && !fx.all) || !!(fx.burn && !fx.all) || !!fx.strDown;
}
