// FOLD — every card flips to its folded reverse side, free, once per card per turn
// (twice with the Crane Feather seal, unlimited with the Crease Memory power).
// The dog-ear corner on each card face advertises the system in every screenshot.
import { faceOf } from './cards.js';
import { hasSeal, log } from './state.js';
import { sfx } from './audio.js';

export function foldLimit(G) {
  if (G.combat && G.combat.powers.includes('foldFree')) return 99;
  return hasSeal(G, 'crane-feather') ? 2 : 1;
}
export function canFold(G, inst) { return inst.foldsUsed < foldLimit(G); }
export function foldCard(G, inst) {
  if (!canFold(G, inst)) { log(G, 'That crease is worn — no more folds this turn.'); return false; }
  inst.flipped = !inst.flipped;
  inst.foldsUsed++;
  G.stats.folds++;
  sfx.fold();
  log(G, 'Folded over → ' + faceOf(inst).name + ' (' + (faceOf(inst).wet ? 'WET' : 'DRY') + ')');
  return true;
}
export function resetFolds(hand) { for (const c of hand) { c.flipped = false; c.foldsUsed = 0; } }
