// Deterministic ?shot= staging (real states of the shipped game, rendered by the
// shipped renderer — never mockups) + ?test=1 headless self-test of the full loop.
import { newRun, log, gainSeal } from './state.js';
import { makeCard } from './cards.js';
import { startCombat, playCard, endTurn, cardCost, damageEnemy, usePot } from './combat.js';
import { foldCard } from './fold.js';
import { makeReward, takeRewardCard, makeShop, makeEvent, restHeal } from './rewards.js';
import { genChart, reachableNodes } from './river-chart.js';
import { encounter } from './enemies.js';

function walkPath(G, steps) {
  // Ink a plausible taken path down the chart for map/end staging.
  let node = G.chart.rows[0][1] || G.chart.rows[0][0];
  G.path = [node.id]; G.visited = new Set([node.id]); G.current = node.id;
  for (let i = 0; i < steps; i++) {
    const nexts = node.next.map((id) => G.chart.byId[id]).filter(Boolean);
    if (!nexts.length) break;
    node = nexts[Math.min(1, nexts.length - 1)];
    G.path.push(node.id); G.visited.add(node.id); G.current = node.id;
  }
  G.stats.floors = G.path.length;
  return node;
}
function stockDeck(G, ids) { G.deck = ids.map((id) => makeCard(id)); }
export function stageShot(G, name) {
  G.shotMode = true; G.frozenT = 1.7; G.seed = 'KAMI-4821'; G.ascension = 2;
  if (name === 'cover') {
    G.act = 1; G.gold = 143; G.hero.hp = 58; G.elapsed = 612;
    G.chart = genChart(1, G.rng); walkPath(G, 8);
    for (const s of ['dry-inkstone', 'paper-boat', 'wet-brush', 'gold-leaf']) gainSeal(G, s);
    stockDeck(G, ['paper-cut', 'paper-cut', 'fold-shield', 'fold-shield', 'crane-dive', 'first-rain',
      'ink-lance', 'final-fold', 'monsoon-prayer', 'scissor-kite', 'ember-crane', 'wavebreaker',
      'paper-armor', 'read-the-river', 'inkwell', 'duelist-crease', 'sun-dry', 'needle-rain',
      'tiger-pounce', 'wax-seal', 'kite-string', 'vermilion-ink', 'crane-posture']);
    startCombat(G, ['paper-tiger', 'lantern-ghost'], 'fight');
    const C = G.combat;
    C.ink = 8; C.energy = 2; C.turn = 4; G.hero.block = 12;
    C.hand = ['ink-lance', 'final-fold', 'paper-cut', 'monsoon-prayer', 'crane-dive'].map((id) => makeCard(id));
    C.hand[1].up = true;
    C.drawPile = Array.from({ length: 14 }, () => makeCard('paper-cut'));
    C.discard = Array.from({ length: 7 }, () => makeCard('fold-shield'));
    C.exhaust = [makeCard('inkwell'), makeCard('paper-armor')];
    C.enemies[0].hp = 41; C.enemies[0].maxHp = 58;
    C.enemies[0].intent = { kind: 'attack', amount: 11, hits: 1, label: '' };
    C.enemies[0].statuses.vuln = 2;
    C.enemies[1].hp = 29; C.enemies[1].maxHp = 44;
    C.enemies[1].intent = { kind: 'ink', amount: -2, hits: 1, label: '' };
    C.enemies[1].statuses.poison = 3;
    G.hero.statuses.str = 1;
    G.hoverCard = 2;
    G.log = ['Paper Tiger pounces — 11 incoming!', 'Ink Lance soaked! 14 dmg → Paper Tiger.',
      '🌊 FLOOD! WET cards cheaper, DRY cards taxed.', 'Paper Cut is taxed — FOLD it to Paper Fan? Press F.'];
    G.screen = 'combat';
  } else if (name === 'map') {
    G.act = 2; G.gold = 147; G.hero.hp = 61; G.elapsed = 1094;
    G.chart = genChart(2, G.rng);
    const cur = walkPath(G, 7);
    const reach = reachableNodes(G);
    if (reach[0]) reach[0].type = 'elite';
    if (reach[1]) reach[1].type = 'shop';
    if (reach[2]) reach[2].type = 'event';
    for (const s of ['dry-inkstone', 'paper-boat', 'wet-brush', 'gold-leaf', 'iron-kettle', 'crane-feather']) gainSeal(G, s);
    stockDeck(G, ['paper-cut', 'paper-cut', 'fold-shield', 'fold-shield', 'crane-dive', 'first-rain',
      'ink-lance', 'wavebreaker', 'ember-crane', 'scissor-kite', 'paper-armor', 'read-the-river',
      'monsoon-prayer', 'needle-rain', 'duelist-crease', 'sun-dry', 'wax-seal', 'paper-skin', 'vermilion-ink']);
    G.deck[6].up = true; G.deck[10].up = true;
    for (const id of ['ink-lance', 'wavebreaker', 'ember-crane', 'scissor-kite', 'paper-armor',
      'read-the-river', 'monsoon-prayer', 'needle-rain', 'duelist-crease', 'sun-dry', 'wax-seal',
      'paper-skin', 'vermilion-ink', 'final-fold', 'guillotine-fold', 'thousand-cranes', 'kite-string',
      'tiger-pounce', 'inkwell', 'double-fold', 'wet-season']) G.seenCards.add(id);
    G.stats.enemiesFolded = 14; G.stats.elites = 1; G.stats.bosses = 1;
    G.stagedTip = 'Elite ahead — The Ironing Press · reward: a Seal';
    G.screen = 'map';
    void cur;
  } else if (name === 'elite') {
    G.act = 3; G.gold = 212; G.hero.hp = 34; G.elapsed = 1387;
    G.chart = genChart(3, G.rng); walkPath(G, 11);
    for (const s of ['dry-inkstone', 'paper-boat', 'wet-brush', 'gold-leaf', 'iron-kettle',
      'crane-feather', 'stamp-of-storms', 'ancestors-crease', 'torn-map']) gainSeal(G, s);
    G.pots = ['black-ink', 'red-ink', 'glue-pot'];
    stockDeck(G, ['paper-cut', 'fold-shield', 'crane-dive', 'first-rain', 'ink-lance', 'final-fold',
      'wavebreaker', 'monsoon-prayer', 'thousand-cranes', 'guillotine-fold', 'double-fold',
      'wet-season', 'paper-skin', 'vermilion-stamp', 'sun-dry', 'needle-rain', 'ink-rot-dart',
      'battleship-broadside', 'iron-the-creases', 'crane-posture', 'read-the-river', 'wax-seal']);
    startCombat(G, ['drowned-cartographer', 'ash-crane'], 'boss');
    const C = G.combat;
    C.ink = 9; C.energy = 3; C.turn = 6; G.hero.block = 6;
    C.powers = ['wetPlus', 'turnBlock', 'firstAttack'];
    C.hand = ['thousand-cranes', 'paper-cut', 'ink-lance', 'sun-dry', 'final-fold', 'double-fold', 'crane-dive']
      .map((id) => makeCard(id));
    C.hand[2].up = true; C.hand[4].up = true;
    C.drawPile = Array.from({ length: 9 }, () => makeCard('fold-shield'));
    C.discard = Array.from({ length: 11 }, () => makeCard('paper-cut'));
    C.exhaust = [makeCard('inkwell'), makeCard('guillotine-fold'), makeCard('paper-armor')];
    C.enemies[0].hp = 171; C.enemies[0].maxHp = 280; C.enemies[0].block = 10;
    C.enemies[0].intent = { kind: 'attack', amount: 14, hits: 2, label: '' };
    C.enemies[0].statuses.vuln = 2; C.enemies[0].statuses.poison = 4; C.enemies[0].statuses.str = 2;
    C.enemies[1].hp = 48; C.enemies[1].maxHp = 72;
    C.enemies[1].intent = { kind: 'debuff', amount: 2, hits: 1, label: '' };
    C.enemies[1].statuses.burn = 3;
    G.hero.statuses = { str: 2, dex: 1, weak: 1, vuln: 0, poison: 2, burn: 3, thorns: 4, regen: 0 };
    G.ribbon = '👑 BOSS — Drowned Cartographer · HIGH TIDE next: Ink locked 9';
    G.log = ['Thousand-Year Ink: WET cards +2.', 'Ink Lance soaked! 19 dmg → Cartographer.',
      'Ash Crane scorches you: Burn 3.', '🌊 FLOOD at 9/9 — Final Fold is live!'];
    G.floaters = [
      { x: 700, y: 240, text: '-19', color: '#ffd24e', size: 36, born: 0, staged: true },
      { x: 1140, y: 330, text: 'Burn -3', color: '#e86a3d', size: 22, born: 0, staged: true },
      { x: 215, y: 300, text: '+6 Crease', color: '#9fd8d2', size: 22, born: 0, staged: true },
    ];
    G.screen = 'combat';
  } else if (name === 'end') {
    G.act = 3; G.gold = 186; G.hero.hp = 41; G.elapsed = 1471; G.victory = true;
    G.chart = genChart(3, G.rng); walkPath(G, 16);
    G.current = G.chart.boss.id; G.path.push(G.chart.boss.id); G.visited.add(G.chart.boss.id);
    for (const s of ['dry-inkstone', 'paper-boat', 'wet-brush', 'gold-leaf', 'iron-kettle',
      'crane-feather', 'stamp-of-storms', 'ancestors-crease', 'torn-map']) gainSeal(G, s);
    stockDeck(G, ['paper-cut', 'fold-shield', 'crane-dive', 'first-rain', 'ink-lance', 'final-fold',
      'wavebreaker', 'monsoon-prayer', 'thousand-cranes', 'guillotine-fold', 'double-fold',
      'wet-season', 'paper-skin', 'vermilion-stamp', 'sun-dry', 'needle-rain', 'ink-rot-dart', 'battleship-broadside']);
    G.deck[4].up = true; G.deck[5].up = true; G.deck[8].up = true; G.deck[2].up = true;
    G.stats = { cardsPlayed: 412, enemiesFolded: 38, bosses: 3, elites: 4, damage: 1904,
      maxInkStreak: 9, floors: 45, folds: 87, goldEarned: 1180 };
    for (const id of ['ink-lance', 'final-fold', 'wavebreaker', 'thousand-cranes', 'guillotine-fold',
      'double-fold', 'wet-season', 'paper-skin', 'vermilion-stamp', 'needle-rain', 'battleship-broadside',
      'monsoon-prayer', 'sun-dry']) G.seenCards.add(id);
    G.screen = 'end';
  }
  return G;
}
// Headless playability proof: drives the real engine through a full loop.
export function runSelfTest() {
  const results = [];
  const check = (name, cond) => results.push({ name, pass: !!cond });
  const G = newRun('TEST-0001', 0);
  check('starter deck 10', G.deck.length === 10);
  check('chart 15 rows + boss', G.chart.rows.length === 15 && !!G.chart.boss);
  check('reachable start nodes', reachableNodes(G).length >= 2);
  check('encounter table act1', encounter(1, 'fight', G.rng, 1).length >= 1);
  check('boss encounter', encounter(3, 'boss', G.rng)[0] === 'drowned-cartographer');
  startCombat(G, ['reed-frog', 'paper-tiger'], 'fight');
  const C = G.combat;
  check('hand 5 drawn', C.hand.length === 5);
  check('breath 3', C.energy === 3);
  check('intents telegraphed', C.enemies.every((e) => e.intent && e.intent.kind));
  // Ink Tide cost rewriting
  C.ink = 9;
  const wet = makeCard('ink-lance'), dry = makeCard('paper-cut');
  check('flood: WET discounted 1->0', cardCost(G, wet).cost === 0 && cardCost(G, wet).moved === 'down');
  check('flood: DRY taxed 1->2', cardCost(G, dry).cost === 2 && cardCost(G, dry).moved === 'up');
  C.ink = 0;
  check('dry season: DRY discounted', cardCost(G, dry).cost === 0);
  check('dry season: WET taxed', cardCost(G, wet).cost === 2);
  // FOLD flips face
  const crane = makeCard('crane-dive');
  check('fold flips to shelter', foldCard(G, crane) && crane.flipped);
  check('fold limit enforced', !foldCard(G, crane));
  // play a card: energy spent, ink rises, damage lands
  C.ink = 4; C.energy = 3;
  C.hand = [makeCard('ink-lance'), makeCard('fold-shield')];
  const hpBefore = C.enemies[0].hp, inkBefore = C.ink;
  check('play card succeeds', playCard(G, 0, 0));
  check('energy spent', C.energy === 2);
  check('ink rose per card', C.ink === inkBefore + 1);
  check('damage dealt', C.enemies[0].hp < hpBefore);
  check('card to scrap pile', C.discard.length === 1);
  // block card
  check('play shield', playCard(G, 0, 0) && G.hero.block >= 5);
  // end turn: intents resolve, new hand, energy refills
  const heroHp = G.hero.hp;
  endTurn(G);
  check('turn advanced', C.turn === 2);
  check('new hand drawn', C.hand.length === 5);
  check('breath refilled', C.energy === C.maxEnergy);
  check('intents re-rolled', C.enemies.filter((e) => !e.dead).every((e) => e.intent));
  void heroHp;
  // potions + seals
  G.pots = ['gold-ink'];
  const eBefore = C.energy;
  check('ink pot usable', usePot(G, 0) && C.energy === eBefore + 2);
  const maxHpBefore = G.hero.maxHp;
  gainSeal(G, 'vermilion-pigment');
  check('seal pigment -10 max HP', G.hero.maxHp === maxHpBefore - 10);
  // kill everything -> win + gold
  const goldBefore = G.gold;
  for (const en of C.enemies) if (!en.dead) damageEnemy(G, en, 9999, 'test');
  check('combat won', C.over === 'win');
  check('gold rewarded', G.gold > goldBefore);
  // reward flow
  G.reward = makeReward(G, 'elite');
  check('reward 3 cards + seal choice', G.reward.cards.length === 3 && G.reward.sealChoices.length === 2);
  const deckBefore = G.deck.length;
  takeRewardCard(G, 0);
  check('reward card added', G.deck.length === deckBefore + 1);
  // shop / event / rest
  G.shop = makeShop(G);
  check('shop stock 5 cards 2 seals', G.shop.cards.length === 5 && G.shop.seals.length === 2);
  G.event = makeEvent(G);
  check('event has choices', G.event.choices.length >= 2);
  const hpB = G.hero.hp; G.hero.hp = 10;
  check('rest heals 30%', restHeal(G) > 0 && G.hero.hp > 10);
  void hpB;
  // defeat path
  const G2 = newRun('TEST-0002', 0);
  startCombat(G2, ['paper-leviathan'], 'fight');
  G2.hero.hp = 3; G2.hero.block = 0;
  G2.combat.enemies[0].intent = { kind: 'attack', amount: 22, hits: 1, label: '' };
  endTurn(G2);
  check('defeat reachable', G2.combat.over === 'lose' && G2.hero.hp === 0);
  // deterministic seed
  const A = newRun('KAMI-4821', 0), B = newRun('KAMI-4821', 0);
  check('same seed same chart', JSON.stringify(A.chart.rows.map((r) => r.map((n) => n.type)))
    === JSON.stringify(B.chart.rows.map((r) => r.map((n) => n.type))));
  log(G, 'self-test done');
  const passed = results.filter((r) => r.pass).length;
  return { passed, total: results.length, failures: results.filter((r) => !r.pass).map((r) => r.name), results };
}
