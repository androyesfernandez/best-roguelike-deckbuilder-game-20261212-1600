// Combat engine: Breath (energy), the Ink Tide cost resolver, statuses
// (Torn=vulnerable, Weak, Ink-Rot=poison, Burn, Strength, Dexterity, Thorns,
// Regen, Crease=block), telegraphed intents that resolve exactly as shown.
import { faceOf, needsTarget } from './cards.js';
import { ENEMY_BY_ID, rollIntent } from './enemies.js';
import { tideCost, tideBand, clampInk, INK_PER_CARD, INK_PER_KILL, INK_DRAIN } from './ink-tide.js';
import { blankStatuses, log, floater, burst, hasSeal } from './state.js';
import { resetFolds } from './fold.js';
import { sfx } from './audio.js';

export function startCombat(G, enemyIds, nodeType) {
  const asc = G.ascension;
  const enemies = enemyIds.map((id, i) => {
    const def = ENEMY_BY_ID[id];
    const hp = Math.round(def.hp * (1 + asc * 0.08) * (1 + (G.act - 1) * 0.05));
    return { def, name: def.name, hp, maxHp: hp, block: 0, statuses: blankStatuses(),
      intent: null, slot: i, flash: 0, dead: false, x: 0, y: 0 };
  });
  G.hero.block = 0; G.hero.statuses = blankStatuses();
  G.combat = {
    nodeType, enemies, turn: 1, ink: hasSeal(G, 'dry-inkstone') ? 3 : 1,
    energy: 0, maxEnergy: 3 + (hasSeal(G, 'vermilion-pigment') ? 1 : 0),
    drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c, flipped: false, foldsUsed: 0 }))),
    hand: [], discard: [], exhaust: [], powers: [], selected: -1,
    discountNext: 0, doubleNext: false, attacksThisTurn: 0, wetDrawUsed: false,
    boatUsed: false, floodBreathUsed: false, over: null, rewardGold: 0,
  };
  for (const en of enemies) en.intent = rollIntent(en.def, G.rng, 1);
  startTurn(G, true);
  log(G, enemies.map((e) => e.name).join(' + ') + ' — fold them flat!');
  return G.combat;
}
export function startTurn(G, first = false) {
  const C = G.combat;
  if (!first) { C.turn++; }
  C.energy = C.maxEnergy; C.attacksThisTurn = 0; C.wetDrawUsed = false; C.floodBreathUsed = false;
  if (C.powers.includes('turnBlock')) gainBlock(G, G.hero, 4);
  tickStatuses(G, G.hero, 'You');
  drawCards(G, 5);
  resetFolds(C.hand);
  sfx.turn();
}
export function drawCards(G, n) {
  const C = G.combat;
  for (let i = 0; i < n; i++) {
    if (!C.drawPile.length) {
      if (!C.discard.length) break;
      C.drawPile = G.rng.shuffle(C.discard); C.discard = [];
      log(G, 'Scrap Pile reshuffled into the Stack.');
    }
    if (C.hand.length >= 10) break;
    C.hand.push(C.drawPile.pop());
  }
}
export function gainBlock(G, who, amount) {
  const dex = who === G.hero ? G.hero.statuses.dex : 0;
  who.block += Math.max(0, amount + dex);
}
export function setInk(G, value, why) {
  const C = G.combat, before = C.ink;
  C.ink = clampInk(value, C.powers.includes('inkFloor') ? 5 : 0);
  if (C.ink !== before) {
    G.stats.maxInkStreak = Math.max(G.stats.maxInkStreak, C.ink);
    if (tideBand(before).id !== 'flood' && tideBand(C.ink).id === 'flood') {
      log(G, '🌊 FLOOD! WET cards cheaper, DRY cards taxed.');
      sfx.splash();
      if (hasSeal(G, 'stamp-of-storms') && !C.floodBreathUsed) { C.energy++; C.floodBreathUsed = true; log(G, 'Stamp of Storms: +1 Breath.'); }
    }
    if (why) log(G, why + ' Ink ' + before + ' → ' + C.ink + '.');
  }
}
export function cardCost(G, inst) {
  const face = faceOf(inst);
  if (face.fx.xCost) return { cost: G.combat.energy, mod: 0, moved: 'same', printed: 0, face };
  const r = tideCost(face.cost, face.wet, G.combat.ink, G.combat.discountNext);
  return { ...r, printed: face.cost, face };
}
export function canPlay(G, inst) {
  const C = G.combat, face = faceOf(inst);
  if (face.fx.floodOnly && tideBand(C.ink).id !== 'flood') return 'Final Fold needs a Flood (Ink 6+)';
  if (cardCost(G, inst).cost > C.energy) return 'Not enough Breath';
  return null;
}
export function playCard(G, handIndex, targetIdx = -1) {
  const C = G.combat;
  const inst = C.hand[handIndex];
  if (!inst || C.over) return false;
  const err = canPlay(G, inst);
  if (err) { log(G, err + '.'); return false; }
  const face = faceOf(inst);
  const alive = C.enemies.filter((e) => !e.dead);
  let target = targetIdx >= 0 ? C.enemies[targetIdx] : alive[0];
  if (needsTarget(inst) && (!target || target.dead)) target = alive[0];
  const spent = cardCost(G, inst).cost;
  C.energy -= spent;
  C.discountNext = 0;
  C.hand.splice(handIndex, 1);
  C.selected = -1;
  G.stats.cardsPlayed++;
  if (face.type === 'attack') C.attacksThisTurn++;
  if (C.powers.includes('skinBlock')) gainBlock(G, G.hero, 1);
  if (face.wet && hasSeal(G, 'wet-brush') && !C.wetDrawUsed) { C.wetDrawUsed = true; drawCards(G, 1); }
  sfx.play();
  const times = C.doubleNext ? 2 : 1;
  C.doubleNext = false;
  for (let t = 0; t < times; t++) applyFx(G, face, inst, target, spent);
  if (face.fx.power) { C.powers.push(face.fx.power); log(G, 'Power in play: ' + face.name + '.'); sfx.stamp(); }
  if (face.fx.returnHand) C.hand.push(inst);
  else if (face.fx.exhaust) C.exhaust.push(inst);
  else if (!face.fx.power) C.discard.push(inst);
  setInk(G, C.ink + INK_PER_CARD);
  checkEnd(G);
  return true;
}
function applyFx(G, face, inst, target, spent) {
  const C = G.combat, fx = face.fx, hero = G.hero;
  const upBonus = inst.up && hasSeal(G, 'ancestors-crease') ? 2 : 0;
  if (fx.inkSet !== undefined) setInk(G, fx.inkSet, face.name + ':');
  if (fx.ink) setInk(G, C.ink + fx.ink);
  if (fx.energy) C.energy += fx.energy;
  if (fx.block) { gainBlock(G, hero, fx.block + upBonus); floater(G, 215, 300, '+' + (fx.block + upBonus) + ' Crease', '#9fd8d2', 22); sfx.block(); }
  if (fx.heal) { hero.hp = Math.min(hero.maxHp, hero.hp + fx.heal); floater(G, 215, 270, '+' + fx.heal + ' HP', '#8fe08a', 22); }
  if (fx.str) hero.statuses.str += fx.str;
  if (fx.dex) hero.statuses.dex += fx.dex;
  if (fx.thorns) hero.statuses.thorns += fx.thorns;
  if (fx.regen) hero.statuses.regen += fx.regen;
  if (fx.cleanse) { hero.statuses.weak = 0; hero.statuses.vuln = 0; hero.statuses.poison = 0; hero.statuses.burn = 0; log(G, 'Cleansed — the paper is smooth again.'); }
  if (fx.discountNext) C.discountNext += fx.discountNext;
  if (fx.doubleNext) C.doubleNext = true;
  if (fx.selfDmg) damageHero(G, fx.selfDmg, true);
  if (fx.exhaustHand && C.hand.length) { const gone = C.hand.pop(); C.exhaust.push(gone); log(G, 'Ashes: ' + faceOf(gone).name + '.'); }
  if (fx.pullDiscard && C.discard.length) { C.hand.push(C.discard.pop()); }
  const targets = fx.all ? C.enemies.filter((e) => !e.dead) : target && !target.dead ? [target] : [];
  if (fx.dmg) {
    let base = fx.dmg + upBonus + hero.statuses.str;
    if (face.wet && tideBand(C.ink).id === 'flood')
      base += C.powers.includes('floodPlus') ? 5 : 3;
    if (face.wet && C.powers.includes('wetPlus')) base += 2;
    if (face.type === 'attack' && C.attacksThisTurn === 1 && C.powers.includes('firstAttack')) base += 6;
    if (hero.statuses.weak > 0) base = Math.floor(base * 0.75);
    const hits = fx.xCost ? Math.max(1, spent) : (fx.hits || 1);
    for (let h = 0; h < hits; h++) {
      const pool = fx.random ? C.enemies.filter((e) => !e.dead) : targets;
      if (!pool.length) break;
      const victim = fx.random ? G.rng.pick(pool) : pool[Math.min(h, pool.length - 1)] && fx.all ? pool[h % pool.length] : pool[0];
      const list = fx.all && !fx.random ? pool : [victim];
      for (const v of list) {
        let dmg = base;
        if (fx.bonusIntent && v.intent && v.intent.kind === 'attack') dmg += fx.bonusIntent;
        damageEnemy(G, v, dmg, face.name);
      }
    }
  }
  for (const v of targets) {
    if (fx.weak) v.statuses.weak += fx.weak;
    if (fx.vuln) v.statuses.vuln += fx.vuln;
    if (fx.poison) v.statuses.poison += fx.poison;
    if (fx.burn) v.statuses.burn += fx.burn;
    if (fx.strDown) v.statuses.str -= fx.strDown;
  }
  if (fx.draw) drawCards(G, fx.draw);
}
export function damageEnemy(G, en, raw, source = '') {
  if (en.dead) return 0;
  let dmg = raw;
  if (en.statuses.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(en.block, dmg);
  en.block -= blocked; dmg -= blocked;
  en.hp -= dmg; en.flash = performance.now();
  G.stats.damage += dmg;
  floater(G, en.x || 900, (en.y || 300) - 90, '-' + dmg + (blocked ? ' (' + blocked + ' blocked)' : ''),
    dmg >= 18 ? '#ffd24e' : '#ffffff', dmg >= 18 ? 34 : 26);
  burst(G, en.x || 900, en.y || 300, '#c73e2c', 10);
  sfx.hit();
  if (source) log(G, source + ' → ' + en.name + ' for ' + dmg + (blocked ? ' (' + blocked + ' Crease)' : '') + '.');
  if (en.hp <= 0) killEnemy(G, en);
  checkEnd(G);
  return dmg;
}
function killEnemy(G, en) {
  en.dead = true; en.hp = 0;
  G.stats.enemiesFolded++;
  if (G.combat.nodeType === 'boss') G.stats.bosses++;
  if (G.combat.nodeType === 'elite') G.stats.elites++;
  log(G, en.name + ' folded flat! +' + INK_PER_KILL + ' Ink.');
  burst(G, en.x || 900, en.y || 300, '#f4ecd8', 26);
  setInk(G, G.combat.ink + INK_PER_KILL);
  sfx.stamp();
}
export function damageHero(G, raw, ignoreBlock = false) {
  const C = G.combat, hero = G.hero;
  if (C && hasSeal(G, 'paper-boat') && !C.boatUsed && raw > 0 && !ignoreBlock) {
    C.boatUsed = true; log(G, 'Paper Boat negates the hit!'); floater(G, 215, 280, 'NEGATED', '#9fd8d2', 24); return 0;
  }
  let dmg = raw;
  if (hero.statuses.vuln > 0 && !ignoreBlock) dmg = Math.floor(dmg * 1.5);
  if (!ignoreBlock) { const b = Math.min(hero.block, dmg); hero.block -= b; dmg -= b; }
  hero.hp -= dmg;
  if (dmg > 0) { floater(G, 215, 300, '-' + dmg + ' HP', '#ff7a5c', 28); sfx.hurt(); }
  if (hero.hp <= 0) {
    if (C && C.powers.includes('revive') && !C.revived) {
      C.revived = true; hero.hp = 20; log(G, 'The Last Crane unfolds you back to life at 20 HP!');
      floater(G, 215, 250, 'REVIVED 20 HP', '#ffd24e', 30); sfx.win();
    } else { hero.hp = 0; if (C) C.over = 'lose'; }
  }
  return dmg;
}
function tickStatuses(G, who, name) {
  const s = who.statuses;
  if (s.poison > 0) {
    if (who === G.hero) damageHero(G, s.poison, true);
    else { who.hp -= s.poison; floater(G, who.x || 900, (who.y || 300) - 80, 'Ink-Rot -' + s.poison, '#8fe08a', 20); if (who.hp <= 0) killEnemy(G, who); }
    log(G, name + ' Ink-Rot ticks for ' + s.poison + '.');
    s.poison = Math.max(0, s.poison - 1);
  }
  if (s.burn > 0) {
    if (who === G.hero) damageHero(G, s.burn, true);
    else { who.hp -= s.burn; floater(G, who.x || 900, (who.y || 300) - 60, 'Burn -' + s.burn, '#e86a3d', 20); if (who.hp <= 0) killEnemy(G, who); }
    s.burn = Math.max(0, s.burn - 1);
  }
  if (s.regen > 0 && who.hp > 0) who.hp = Math.min(who.maxHp, who.hp + s.regen);
}
export function endTurn(G) {
  const C = G.combat;
  if (!C || C.over) return;
  C.discard.push(...C.hand); C.hand = []; C.selected = -1;
  log(G, '— End of turn ' + C.turn + ' —');
  for (const en of C.enemies) {
    if (en.dead) continue;
    tickStatuses(G, en, en.name);
    if (en.dead) continue;
    en.block = 0;
    resolveIntent(G, en);
    if (C.over) return;
    if (G.hero.statuses.thorns > 0 && en.intent.kind === 'attack' && !en.dead)
      damageEnemy(G, en, G.hero.statuses.thorns, 'Thorns');
  }
  for (const en of C.enemies) if (!en.dead) en.intent = rollIntent(en.def, G.rng, C.turn + 1);
  const hs = G.hero.statuses;
  hs.weak = Math.max(0, hs.weak - 1); hs.vuln = Math.max(0, hs.vuln - 1);
  for (const en of C.enemies) {
    en.statuses.weak = Math.max(0, en.statuses.weak - 1);
    en.statuses.vuln = Math.max(0, en.statuses.vuln - 1);
  }
  G.hero.block = 0;
  setInk(G, C.ink - INK_DRAIN);
  checkEnd(G);
  if (!C.over) startTurn(G);
}
function resolveIntent(G, en) {
  const it = en.intent, s = en.statuses;
  if (it.kind === 'attack') {
    let dmg = it.amount + s.str;
    if (s.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (en.def.id === 'drowned-samurai' && G.combat.ink >= 6) dmg += 4;
    if (en.def.id === 'paper-tiger' && G.combat.attacksThisTurn === 0) dmg += 5;
    for (let h = 0; h < it.hits; h++) damageHero(G, Math.max(0, dmg));
    log(G, en.name + ' attacks for ' + Math.max(0, dmg) + (it.hits > 1 ? ' ×' + it.hits : '') + '.');
  } else if (it.kind === 'defend') { en.block += it.amount; log(G, en.name + ' gains ' + it.amount + ' Crease.'); }
  else if (it.kind === 'buff') { s.str += it.amount; log(G, en.name + ' gains +' + it.amount + ' Strength.'); }
  else if (it.kind === 'debuff') {
    G.hero.statuses.weak += it.amount; G.hero.statuses.vuln += 1;
    log(G, en.name + ' tears you: Weak ' + it.amount + ', Torn 1.');
  } else if (it.kind === 'ink') {
    if (it.amount >= 9) setInk(G, 9, en.name + ' locks the tide!');
    else setInk(G, G.combat.ink + it.amount, en.name + (it.amount > 0 ? ' floods ink.' : ' drains ink.'));
  } else if (it.kind === 'heal') {
    const allies = G.combat.enemies.filter((e) => !e.dead);
    for (const a of allies) a.hp = Math.min(a.maxHp, a.hp + it.amount);
    log(G, en.name + ' heals the Deep for ' + it.amount + '.');
  }
  if (en.def.id === 'ash-crane') { G.hero.statuses.burn += 1; }
  if (en.def.id === 'stamp-collector' && G.gold > 0) {
    const stolen = Math.min(20, G.gold); G.gold -= stolen;
    log(G, 'Stamp Collector steals ' + stolen + ' Mon!');
  }
}
export function checkEnd(G) {
  const C = G.combat;
  if (!C || C.over) return;
  if (G.hero.hp <= 0) { C.over = 'lose'; return; }
  if (C.enemies.every((e) => e.dead)) {
    C.over = 'win';
    let gold = C.nodeType === 'boss' ? 90 : C.nodeType === 'elite' ? 55 : G.rng.int(14, 26);
    if (hasSeal(G, 'gold-leaf')) gold = Math.round(gold * 1.25);
    C.rewardGold = gold;
    G.gold += gold; G.stats.goldEarned += gold;
    if (hasSeal(G, 'iron-kettle')) G.hero.hp = Math.min(G.hero.maxHp, G.hero.hp + 2);
    log(G, 'Victory! +' + gold + ' Mon.');
    sfx.coin();
  }
}
export function usePot(G, idx) {
  const C = G.combat, id = G.pots[idx];
  if (!id || !C || C.over) return false;
  G.pots.splice(idx, 1);
  if (id === 'black-ink') setInk(G, 9, 'Black Ink:');
  else if (id === 'white-out') { const s = G.hero.statuses; s.weak = s.vuln = s.poison = s.burn = 0; G.hero.hp = Math.min(G.hero.maxHp, G.hero.hp + 4); }
  else if (id === 'red-ink') for (const en of C.enemies.filter((e) => !e.dead)) damageEnemy(G, en, 10, 'Red Ink');
  else if (id === 'gold-ink') C.energy += 2;
  else if (id === 'glue-pot') gainBlock(G, G.hero, 15);
  log(G, 'Ink Pot used.');
  sfx.splash();
  checkEnd(G);
  return true;
}
