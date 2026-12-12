// THE INK TIDE — the signature system. Ink floods the battlefield 0..9 and rewrites
// every card's cost live: WET cards are cheap in a Flood and taxed in a Dry Season,
// DRY cards the reverse. Ink rises as you play cards, so sequencing IS the strategy.
export const INK_MAX = 9;
export function tideBand(ink) {
  if (ink >= 6) return { id: 'flood', name: 'FLOOD', wetMod: -1, dryMod: +1, wetBonus: 3 };
  if (ink <= 2) return { id: 'dry', name: 'DRY SEASON', wetMod: +1, dryMod: -1, wetBonus: 0 };
  return { id: 'slack', name: 'SLACK WATER', wetMod: 0, dryMod: 0, wetBonus: 0 };
}
// Effective Breath cost of a card face right now, plus how it moved vs printed cost.
export function tideCost(printed, wet, ink, discount = 0) {
  const band = tideBand(ink);
  const mod = wet ? band.wetMod : band.dryMod;
  const cost = Math.max(0, printed + mod - discount);
  return { cost, mod, band, moved: cost < printed ? 'down' : cost > printed ? 'up' : 'same' };
}
export function clampInk(ink, floor = 0) { return Math.max(floor, Math.min(INK_MAX, ink)); }
// Ink gained/lost by the tide itself: +1 per card played, +2 per enemy folded,
// -3 drained at end of turn (Storm Season power raises the floor to 5).
export const INK_PER_CARD = 1;
export const INK_PER_KILL = 2;
export const INK_DRAIN = 3;
export function tideLabel(ink) { return ink + '/' + INK_MAX + ' ' + tideBand(ink).name; }
