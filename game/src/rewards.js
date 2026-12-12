// Between fights: card rewards (pick 1 of 3 or skip for Mon), the Stationer's
// Stall shop, the Ironing Board rest (heal vs upgrade), Torn Letter events.
import { CARDS, makeCard } from './cards.js';
import { SEALS, POTS } from './seals.js';
import { log, gainSeal, hasSeal } from './state.js';

export function rollRewardCards(G, elite = false) {
  const out = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const rarity = G.rng.weighted(elite ? [['rare', 4], ['uncommon', 5], ['common', 2]]
                                        : [['rare', 1], ['uncommon', 4], ['common', 6]]);
    const pool = CARDS.filter((c) => c.rarity === rarity && !used.has(c.id));
    const pick = G.rng.pick(pool.length ? pool : CARDS.filter((c) => c.rarity !== 'starter'));
    used.add(pick.id);
    out.push(makeCard(pick.id));
    G.seenCards.add(pick.id);
  }
  return out;
}
export function makeReward(G, nodeType) {
  const elite = nodeType === 'elite' || nodeType === 'boss';
  const sealChoices = elite
    ? G.rng.shuffle(SEALS.filter((s) => !G.seals.includes(s.id))).slice(0, 2).map((s) => s.id)
    : [];
  return { cards: rollRewardCards(G, elite), skipMon: 15, sealChoices,
           pot: G.rng.chance(0.45) && G.pots.length < 3 ? G.rng.pick(POTS).id : null,
           gold: G.combat ? G.combat.rewardGold : 0, nodeType, pickedSeal: false };
}
export function takeRewardCard(G, idx) {
  const card = G.reward.cards[idx];
  G.deck.push(card);
  log(G, 'Added ' + card.id + ' to your Stack (' + G.deck.length + ' cards).');
}
export function takeRewardSeal(G, id) { gainSeal(G, id); G.reward.pickedSeal = true; }
export function makeShop(G) {
  const cards = rollRewardCards(G).concat(rollRewardCards(G)).slice(0, 5)
    .map((inst) => ({ inst, price: priceOf(inst) }));
  const seals = G.rng.shuffle(SEALS.filter((s) => !G.seals.includes(s.id))).slice(0, 2)
    .map((s) => ({ id: s.id, price: 150 }));
  const pot = { id: G.rng.pick(POTS).id, price: 55 };
  return { cards, seals, pot, removePrice: hasSeal(G, 'brass-scissors') ? 0 : 75, healed: false };
}
function priceOf(inst) {
  const rarity = CARDS.find((c) => c.id === inst.id).rarity;
  return rarity === 'rare' ? 145 : rarity === 'uncommon' ? 85 : 50;
}
export const EVENTS = [
  { id: 'torn-letter', title: 'A Torn Letter', body: 'Half a love letter, folded into a boat. The ink still smells of rain.',
    choices: [
      { label: 'Read it aloud (+30 Mon, take 5 damage)', apply: (G) => { G.gold += 30; G.hero.hp -= 5; return 'The river pays for gossip. +30 Mon.'; } },
      { label: 'Fold it into a crane (gain a random Seal)', apply: (G) => { const s = G.rng.pick(SEALS.filter((x) => !G.seals.includes(x.id))); if (s) gainSeal(G, s.id); return 'It flies off, then returns stamped: ' + (s ? s.name : 'nothing') + '.'; } },
      { label: 'Burn it (heal 12)', apply: (G) => { G.hero.hp = Math.min(G.hero.maxHp, G.hero.hp + 12); return 'Warmth. +12 HP.'; } },
    ] },
  { id: 'ink-shrine', title: 'Shrine of the First Fold', body: 'A thousand paper cranes hang here, all facing the water.',
    choices: [
      { label: 'Offer 40 Mon (upgrade 2 random cards)', apply: (G) => { if (G.gold < 40) return 'You cannot afford the offering.'; G.gold -= 40; let n = 0; for (const c of G.rng.shuffle(G.deck)) { if (!c.up && n < 2) { c.up = true; n++; } } return n + ' cards upgraded at the shrine.'; } },
      { label: 'Pray (heal 18)', apply: (G) => { G.hero.hp = Math.min(G.hero.maxHp, G.hero.hp + 18); return 'The cranes nod. +18 HP.'; } },
      { label: 'Steal a crane (+70 Mon, lose 8 max HP)', apply: (G) => { G.gold += 70; G.hero.maxHp -= 8; G.hero.hp = Math.min(G.hero.hp, G.hero.maxHp); return 'It weighs more than paper should.'; } },
    ] },
  { id: 'paper-market', title: 'The Drowned Market', body: 'Stalls under black water. Everything is half price, everything is wet.',
    choices: [
      { label: 'Buy a mystery card (35 Mon)', apply: (G) => { if (G.gold < 35) return 'Too poor, even here.'; G.gold -= 35; const c = rollRewardCards(G, true)[0]; G.deck.push(c); return 'You bought ' + c.id + '.'; } },
      { label: 'Sell a memory (+60 Mon, remove a random card)', apply: (G) => { if (G.deck.length <= 5) return 'Your Stack is too thin.'; const i = G.rng.int(0, G.deck.length - 1); const gone = G.deck.splice(i, 1)[0]; G.gold += 60; return 'Sold ' + gone.id + ' for 60 Mon.'; } },
      { label: 'Leave dry (nothing happens)', apply: () => 'You keep your feet dry. This time.' },
    ] },
  { id: 'old-cartographer', title: "The Cartographer's Ghost", body: '"Every river ends," he says, "but yours is drawn in pencil."',
    choices: [
      { label: 'Ask for directions (gain Torn Map seal)', apply: (G) => { if (!hasSeal(G, 'torn-map')) gainSeal(G, 'torn-map'); return 'He stamps your chart. All nodes revealed.'; } },
      { label: 'Challenge him (lose 10 HP, gain 2 Ink Pots)', apply: (G) => { G.hero.hp -= 10; while (G.pots.length < 3) G.pots.push(G.rng.pick(POTS).id); return 'He laughs and pays in ink.'; } },
      { label: 'Bow and go (heal 8)', apply: (G) => { G.hero.hp = Math.min(G.hero.maxHp, G.hero.hp + 8); return 'Politeness, rewarded.'; } },
    ] },
];
export function makeEvent(G) {
  const ev = G.rng.pick(EVENTS);
  return { ...ev, result: null };
}
export function restHeal(G) {
  const amt = Math.round(G.hero.maxHp * 0.3);
  G.hero.hp = Math.min(G.hero.maxHp, G.hero.hp + amt);
  return amt;
}
