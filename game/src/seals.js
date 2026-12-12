// 12 Seals (relics as red hanko stamps) + 5 Ink Pots (potions).
// Every seal has a real implemented trigger in combat.js / rewards.js.
export const SEALS = [
  { id: 'brass-scissors', name: 'Brass Scissors', glyph: '✂', text: 'Remove a card free at the Stationer.' },
  { id: 'dry-inkstone', name: 'Dry Inkstone', glyph: '石', text: 'Start each combat at Ink 3.' },
  { id: 'crane-feather', name: 'Crane Feather', glyph: '羽', text: 'FOLD twice per card each turn.' },
  { id: 'vermilion-pigment', name: 'Vermilion Pigment', glyph: '朱', text: '+1 max Breath, -10 max HP.' },
  { id: 'paper-boat', name: 'Paper Boat', glyph: '舟', text: 'Negate the first hit each combat.' },
  { id: 'gold-leaf', name: 'Gold Leaf', glyph: '金', text: '+25% Mon from every fight.' },
  { id: 'torn-map', name: 'Torn Map', glyph: '図', text: 'The whole River Chart is revealed.' },
  { id: 'wet-brush', name: 'Wet Brush', glyph: '筆', text: 'First WET card each turn draws 1.' },
  { id: 'iron-kettle', name: 'Iron Kettle', glyph: '鉄', text: 'Heal 2 HP after each combat.' },
  { id: 'stamp-of-storms', name: 'Stamp of Storms', glyph: '嵐', text: 'Entering Flood grants +1 Breath.' },
  { id: 'ancestors-crease', name: "Ancestor's Crease", glyph: '祖', text: 'Upgraded cards hit +2 harder.' },
  { id: 'blank-page', name: 'The Blank Page', glyph: '白', text: 'Copies another Seal you own.' },
];
export const SEAL_BY_ID = Object.fromEntries(SEALS.map((s) => [s.id, s]));
export const POTS = [
  { id: 'black-ink', name: 'Black Ink', color: '#232c5c', text: 'Set Ink to 9 (Flood).' },
  { id: 'white-out', name: 'White-Out', color: '#f4ecd8', text: 'Cleanse all debuffs. Heal 4.' },
  { id: 'red-ink', name: 'Red Ink', color: '#c73e2c', text: 'Deal 10 damage to ALL enemies.' },
  { id: 'gold-ink', name: 'Gold Ink', color: '#d9a441', text: 'Gain 2 Breath.' },
  { id: 'glue-pot', name: 'Glue Pot', color: '#2e7d74', text: 'Gain 15 Crease.' },
];
export const POT_BY_ID = Object.fromEntries(POTS.map((p) => [p.id, p]));
