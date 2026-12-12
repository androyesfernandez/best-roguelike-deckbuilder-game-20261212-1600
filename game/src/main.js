// CREASE & CINDER — The Origami War. Boot, screen router, combat rendering,
// mouse + keyboard input (1-7 play, F fold, E end turn, M map, D deck).
import { newRun, log, gainSeal, hasSeal } from './state.js';
import { randomSeed, dailySeed } from './rng.js';
import { faceOf, needsTarget } from './cards.js';
import { encounter, ACT_NAMES } from './enemies.js';
import { startCombat, playCard, endTurn, cardCost, canPlay, usePot } from './combat.js';
import { foldCard } from './fold.js';
import { makeReward, takeRewardCard, takeRewardSeal, makeShop, makeEvent, restHeal } from './rewards.js';
import { genChart } from './river-chart.js';
import { drawBackground, drawHero, txt, rr, panel, INK, BONE, VERM, GOLD } from './render-paper.js';
import { drawEnemySprite } from './render-enemies.js';
import { drawCard } from './render-cards.js';
import { drawTopBar, drawIntent, drawHpBar, drawStatusPips, drawBreath, drawPile, drawInkGauge, drawLog, drawButton } from './hud.js';
import { drawMapScreen, drawTitle, drawReward, drawShop, drawRest, drawEvent, drawDeckOverlay, drawEnd, drawChart } from './screens.js';
import { stageShot, runSelfTest } from './shots.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let G = newRun(params.get('seed') || randomSeed(), 0);
const POWER_NAMES = { wetPlus: 'Thousand-Year Ink', turnBlock: 'Self-Folding Crane', inkFloor: 'Storm Season',
  skinBlock: 'Paper Skin', firstAttack: 'Vermilion Stamp', floodPlus: 'Wet Season',
  foldFree: 'Crease Memory', revive: 'The Last Crane' };

const api = {
  startRun() { const asc = G.ascension; G = newRun(randomSeed(), asc); G.api = api; G.screen = 'map'; sfx.stamp(); },
  startDaily() { const asc = G.ascension; G = newRun(dailySeed(), asc); G.api = api; G.screen = 'map'; sfx.stamp(); },
  toTitle() { const asc = G.ascension; G = newRun(randomSeed(), asc); G.api = api; G.screen = 'title'; },
  enterNode(node) {
    G.current = node.id; G.path.push(node.id); G.visited.add(node.id);
    G.stats.floors++; G.floor = node.row + 1;
    if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
      const foes = encounter(G.act, node.type, G.rng, node.row + 1);
      startCombat(G, foes, node.type);
      G.screen = 'combat';
      if (node.type === 'boss') log(G, '👑 BOSS — fell it to end Act ' + ['I', 'II', 'III'][G.act - 1] + '!');
    } else if (node.type === 'shop') { G.shop = makeShop(G); G.screen = 'shop'; }
    else if (node.type === 'rest') { G.screen = 'rest'; }
    else if (node.type === 'event') { G.event = makeEvent(G); G.screen = 'event'; }
  },
  leaveNode() { G.screen = 'map'; },
  takeReward(i) {
    takeRewardCard(G, i);
    if (G.reward.pot && G.pots.length < 3) G.pots.push(G.reward.pot);
    afterReward();
  },
  skipReward() { G.gold += G.reward.skipMon; log(G, 'Skipped the card: +' + G.reward.skipMon + ' Mon.'); afterReward(); },
  takeSeal(id) { takeRewardSeal(G, id); log(G, 'Seal claimed.'); sfx.stamp(); },
  buyCard(i) {
    const item = G.shop.cards[i];
    if (item.sold || G.gold < item.price) return;
    G.gold -= item.price; item.sold = true; G.deck.push(item.inst); sfx.coin();
  },
  buySeal(id) {
    const item = G.shop.seals.find((s) => s.id === id);
    if (!item || item.sold || G.gold < item.price) return;
    G.gold -= item.price; item.sold = true; gainSeal(G, id); sfx.stamp();
  },
  buyPot() {
    if (G.shop.pot.sold || G.gold < G.shop.pot.price || G.pots.length >= 3) return;
    G.gold -= G.shop.pot.price; G.shop.pot.sold = true; G.pots.push(G.shop.pot.id); sfx.coin();
  },
  shopRemove() {
    if (G.shop.removed || G.gold < G.shop.removePrice) return;
    G.picker = { title: '✂ Choose a card to remove forever', filter: null,
      onPick(i) { const gone = G.deck.splice(i, 1)[0]; G.gold -= G.shop.removePrice; G.shop.removed = true;
        G.picker = null; log(G, 'Removed ' + faceOf(gone).name + '.'); sfx.fold(); } };
  },
  restHeal() { const amt = restHeal(G); log(G, 'Rested: +' + amt + ' HP.'); G.screen = 'map'; },
  restUpgrade() {
    G.picker = { title: '⬆ Choose a card to iron (+ upgrade)', filter: (c) => !c.up,
      onPick(i) { G.deck[i].up = true; G.picker = null; log(G, 'Ironed: ' + faceOf(G.deck[i]).name); G.screen = 'map'; sfx.stamp(); } };
  },
  eventChoice(i) {
    const result = G.event.choices[i].apply(G);
    G.event.result = result;
    if (G.hero.hp <= 0) { G.hero.hp = 0; G.victory = false; G.screen = 'end'; }
    sfx.stamp();
  },
};
G.api = api;
function afterReward() {
  const nodeType = G.reward.nodeType;
  G.reward = null; G.combat = null;
  if (nodeType === 'boss') {
    if (G.act >= 3) { G.victory = true; G.screen = 'end'; sfx.win(); return; }
    G.act++;
    G.chart = genChart(G.act, G.rng);
    G.current = null; G.path = []; G.visited = new Set();
    G.hero.hp = Math.min(G.hero.maxHp, G.hero.hp + Math.round(G.hero.maxHp * 0.25));
    log(G, 'Act ' + ['I', 'II', 'III'][G.act - 1] + ' — ' + ACT_NAMES[G.act] + '. The paper darkens.');
  }
  G.screen = 'map';
}
function combatFinished() {
  const C = G.combat;
  if (!C || !C.over || G.screen !== 'combat') return;
  if (C.over === 'lose') {
    G.victory = false;
    setTimeout(() => { if (G.screen === 'combat') { G.screen = 'end'; sfx.lose(); } }, G.shotMode ? 0 : 900);
    G.screen = 'combat-dying';
    setTimeout(() => { G.screen = 'end'; }, G.shotMode ? 0 : 900);
  } else {
    G.reward = makeReward(G, C.nodeType);
    setTimeout(() => { if (G.screen === 'combat') G.screen = 'reward'; }, G.shotMode ? 0 : 800);
    G.screen = 'combat-won';
    setTimeout(() => { G.screen = 'reward'; }, G.shotMode ? 0 : 800);
  }
}
// ---------- combat rendering ----------
function enemySlots(n) {
  if (n === 1) return [920];
  if (n === 2) return [812, 1058];
  return [700, 906, 1112];
}
function drawCombat(t) {
  const C = G.combat;
  drawBackground(ctx, G.act, t, C.ink);
  if (G.ribbon) {
    panel(ctx, 372, 58, 596, 36, 'rgba(126,36,24,0.94)', GOLD, 2);
    txt(ctx, G.ribbon, 670, 77, 15.5, BONE, 'center');
  }
  drawLog(ctx, G, 14, 58, 326);
  drawInkGauge(ctx, G, 336, 176, 218);
  if (C.powers.length) {
    // powers in play, stacked under the chronicle where the hand never covers them
    let px = 14, py = 196;
    txt(ctx, '✦ Powers in play:', px, py, 13.5, GOLD);
    py += 12;
    for (const p of C.powers) {
      ctx.font = 'bold 12.5px Georgia, serif';
      const w = ctx.measureText(POWER_NAMES[p]).width + 18;
      if (px + w > 336) { px = 14; py += 30; }
      rr(ctx, px, py, w, 24, 12);
      ctx.fillStyle = 'rgba(90,58,140,0.92)'; ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke();
      txt(ctx, POWER_NAMES[p], px + w / 2, py + 13, 12.5, BONE, 'center');
      px += w + 6;
    }
  }
  // hero
  drawHero(ctx, 202, 462, 1.18, t);
  drawHpBar(ctx, 202, 476, 196, G.hero.hp, G.hero.maxHp, 'Crane');
  drawStatusPips(ctx, G.hero.statuses, 202, 506, G.hero.block);
  // enemies
  const alive = C.enemies;
  const slots = enemySlots(alive.length);
  alive.forEach((en, i) => {
    en.x = slots[i]; en.y = 462;
    if (en.dead) {
      txt(ctx, '✂ folded', en.x, en.y - 30, 17, 'rgba(244,236,216,0.75)', 'center');
      return;
    }
    const targeted = C.selected >= 0 && needsTarget(C.hand[C.selected]);
    if (targeted) {
      ctx.strokeStyle = '#ffd24e'; ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.ellipse(en.x, en.y - 86 * en.def.scale, 96 * en.def.scale, 108 * en.def.scale, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    drawEnemySprite(ctx, en, en.x, en.y, t + i * 1.3);
    const intentY = Math.max(118, en.y - 212 * en.def.scale);
    drawIntent(ctx, en, en.x, intentY, t);
    drawHpBar(ctx, en.x, en.y + 14, Math.min(262, 190 * en.def.scale), en.hp, en.maxHp,
      (en.def.scale > 1.6 ? '👑 ' : '') + en.name.replace('The ', ''));
    drawStatusPips(ctx, en.statuses, en.x, en.y + 42, en.block);
    G.hits.push({ x: en.x - 92 * en.def.scale, y: en.y - 196 * en.def.scale,
      w: 184 * en.def.scale, h: 210 * en.def.scale, enemyIndex: i,
      tip: en.name + ' — ' + en.def.trait });
  });
  if (C.selected >= 0 && C.hand[C.selected]) {
    panel(ctx, 470, 104, 340, 40, 'rgba(13,20,40,0.92)', GOLD, 2);
    txt(ctx, needsTarget(C.hand[C.selected]) ? '🎯 Click an enemy to strike (Esc cancels)'
      : 'Click the card again to play it', 640, 125, 15.5, BONE, 'center');
  }
  // breath + piles + end turn
  drawBreath(ctx, G, 28, 650);
  drawPile(ctx, 196, 596, C.drawPile.length, 'Stack', '#2c4a8c', '🃏');
  drawPile(ctx, 1096, 596, C.discard.length, 'Scrap Pile', '#6b4a8c', '♻');
  drawPile(ctx, 1184, 596, C.exhaust.length, 'Ashes', '#4a4038', '🔥');
  drawButton(ctx, G, 1100, 412, 164, 54, 'END TURN ⏭', () => { endTurn(G); combatFinished(); },
    { size: 18, base: VERM });
  txt(ctx, 'Turn ' + C.turn + ' · key E', 1182, 480, 13, BONE, 'center');
  // hand fan
  const n = C.hand.length;
  const cardW = n > 5 ? 126 : 144;
  const spacing = n > 1 ? Math.min(cardW * 0.94, 700 / (n - 1)) : 0;
  const startX = 655 - spacing * (n - 1) / 2;
  G.handRects = [];
  C.hand.forEach((inst, i) => {
    const hover = G.hoverCard === i || C.selected === i;
    const x = startX + i * spacing;
    const y = hover ? 552 : 600 + Math.abs(i - (n - 1) / 2) * 6;
    const angle = hover ? 0 : (i - (n - 1) / 2) * 0.045;
    const w = hover ? cardW * 1.14 : cardW;
    const cost = cardCost(G, inst);
    const playable = !canPlay(G, inst);
    drawCard(ctx, inst, x, y, w, cost, { angle, selected: C.selected === i,
      dim: !playable, keyLabel: String(i + 1) });
    G.handRects.push({ x: x - w / 2, y: y - w * 0.7, w, h: w * 1.4, index: i });
    if (hover) {
      const hint = 'F = FOLD ⇄ ' + faceOf({ ...inst, flipped: !inst.flipped }).name;
      ctx.font = 'bold 14px Georgia, serif';
      const hw = ctx.measureText(hint).width + 24;
      panel(ctx, x - hw / 2, y - w * 0.7 - 38, hw, 30, 'rgba(13,20,40,0.94)', GOLD, 1.5);
      txt(ctx, hint, x, y - w * 0.7 - 22, 14, '#ffd24e', 'center');
    }
  });
  txt(ctx, 'Hand ' + n + ' · click card → click enemy · F fold · E end turn · M map · D deck',
    655, 713, 12, 'rgba(244,236,216,0.85)', 'center');
  drawTopBar(ctx, G, t);
}
// ---------- overlays / fx ----------
function drawFx(t) {
  const now = performance.now();
  G.particles = G.particles.filter((p) => now - p.born < p.life * 1000);
  for (const p of G.particles) {
    const age = (now - p.born) / 1000;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.beginPath(); ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 160 * age * age, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  G.floaters = G.floaters.filter((f) => f.staged || now - f.born < 1400);
  for (const f of G.floaters) {
    const age = f.staged ? 0.3 : (now - f.born) / 1000;
    ctx.globalAlpha = f.staged ? 1 : Math.max(0, 1 - age / 1.4);
    ctx.font = 'bold ' + f.size + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(13,20,40,0.85)';
    const yy = f.y - age * 46;
    ctx.strokeText(f.text, f.x, yy);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, yy);
  }
  ctx.globalAlpha = 1;
  if (G.stagedTip) {
    panel(ctx, 430, 640, 420, 40, 'rgba(13,20,40,0.94)', GOLD, 2);
    txt(ctx, G.stagedTip, 640, 661, 15.5, BONE, 'center');
  }
  // hover tooltip
  const tipHit = G.hits.slice().reverse().find((h) => h.tip
    && G.mouse.x >= h.x && G.mouse.x <= h.x + h.w && G.mouse.y >= h.y && G.mouse.y <= h.y + h.h);
  if (tipHit && !G.shotMode) {
    ctx.font = 'bold 14px Georgia, serif';
    const w = Math.min(430, ctx.measureText(tipHit.tip).width + 26);
    const x = Math.max(8, Math.min(1280 - w - 8, G.mouse.x - w / 2));
    const y = Math.max(56, G.mouse.y - 52);
    panel(ctx, x, y, w, 36, 'rgba(13,20,40,0.96)', GOLD, 1.5);
    txt(ctx, tipHit.tip, x + w / 2, y + 19, 14, BONE, 'center');
  }
}
function render() {
  const t = G.shotMode ? G.frozenT : performance.now() / 1000;
  if (!G.shotMode && G.screen !== 'title') G.elapsed = (Date.now() - G.timeStart) / 1000;
  G.hits = [];
  ctx.clearRect(0, 0, 1280, 720);
  if (G.screen === 'title') drawTitle(ctx, G, t);
  else if (G.screen === 'map') drawMapScreen(ctx, G, t);
  else if (G.screen.startsWith('combat')) drawCombat(t);
  else if (G.screen === 'reward') drawReward(ctx, G, t);
  else if (G.screen === 'shop') drawShop(ctx, G, t);
  else if (G.screen === 'rest') drawRest(ctx, G, t);
  else if (G.screen === 'event') drawEvent(ctx, G, t);
  else if (G.screen === 'end') drawEnd(ctx, G, t);
  if (G.overlay === 'deck') drawDeckOverlay(ctx, G, null);
  if (G.overlay === 'map' && G.screen.startsWith('combat')) {
    ctx.fillStyle = 'rgba(10,16,32,0.72)'; ctx.fillRect(0, 0, 1280, 720);
    rr(ctx, 340, 56, 600, 608, 14); ctx.fillStyle = '#f0e4c4'; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    txt(ctx, 'River Chart — Act ' + ['I', 'II', 'III'][G.act - 1] + ' ' + ACT_NAMES[G.act] + ' (M / Esc to close)',
      640, 88, 19, INK, 'center');
    drawChart(ctx, G, { x: 396, y: 104, w: 488, h: 536 }, false, t);
  }
  if (G.picker) drawDeckOverlay(ctx, G, G.picker);
  drawFx(t);
  // Shot staging renders one frozen frame so headless captures are deterministic.
  if (!G.shotMode) requestAnimationFrame(render);
}
// ---------- input ----------
function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * 1280 / r.width, y: (ev.clientY - r.top) * 720 / r.height };
}
canvas.addEventListener('mousemove', (ev) => {
  G.mouse = canvasPos(ev);
  if (G.screen === 'combat' && G.handRects) {
    const hit = G.handRects.slice().reverse().find((r) =>
      G.mouse.x >= r.x && G.mouse.x <= r.x + r.w && G.mouse.y >= r.y && G.mouse.y <= r.y + r.h);
    G.hoverCard = hit ? hit.index : (G.shotMode ? G.hoverCard : -1);
  }
});
canvas.addEventListener('contextmenu', (ev) => {
  ev.preventDefault();
  if (G.screen === 'combat' && G.hoverCard >= 0) foldCard(G, G.combat.hand[G.hoverCard]);
});
canvas.addEventListener('click', (ev) => {
  G.mouse = canvasPos(ev);
  const { x, y } = G.mouse;
  if (G.overlay || G.picker) {
    const hit = G.hits.slice().reverse().find((h) => h.action && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (hit) { hit.action(); return; }
    if (G.overlay) { G.overlay = null; return; }
    return;
  }
  if (G.screen === 'combat') {
    const C = G.combat;
    // enemy target?
    const enemyHit = G.hits.slice().reverse().find((h) => h.enemyIndex !== undefined
      && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (C.selected >= 0 && enemyHit && needsTarget(C.hand[C.selected])) {
      if (playCard(G, C.selected, enemyHit.enemyIndex)) combatFinished();
      return;
    }
    const cardHit = (G.handRects || []).slice().reverse().find((r) =>
      x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (cardHit) {
      const inst = C.hand[cardHit.index];
      const err = canPlay(G, inst);
      if (err) { log(G, err + '.'); return; }
      if (needsTarget(inst) && C.selected !== cardHit.index) { C.selected = cardHit.index; sfx.play(); return; }
      if (playCard(G, cardHit.index, -1)) combatFinished();
      return;
    }
  }
  const hit = G.hits.slice().reverse().find((h) =>
    x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h && (h.action || h.potIndex !== undefined));
  if (!hit) return;
  if (hit.potIndex !== undefined && G.screen === 'combat') { usePot(G, hit.potIndex); combatFinished(); return; }
  if (hit.action) hit.action();
});
window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'escape') { G.overlay = null; if (G.combat) G.combat.selected = -1; return; }
  if (key === 'd') { G.overlay = G.overlay === 'deck' ? null : 'deck'; return; }
  if (key === 'm' && G.screen.startsWith('combat')) { G.overlay = G.overlay === 'map' ? null : 'map'; return; }
  if (key === 'n' && (G.screen === 'title' || G.screen === 'end')) { api.startRun(); return; }
  if (G.screen !== 'combat') return;
  const C = G.combat;
  if (key === 'e') { endTurn(G); combatFinished(); return; }
  if (key === 'f') {
    const idx = C.selected >= 0 ? C.selected : G.hoverCard;
    if (idx >= 0 && C.hand[idx]) foldCard(G, C.hand[idx]);
    return;
  }
  const num = parseInt(key, 10);
  if (num >= 1 && num <= 9 && C.hand[num - 1]) {
    const inst = C.hand[num - 1];
    if (canPlay(G, inst)) { log(G, canPlay(G, inst) + '.'); return; }
    if (needsTarget(inst)) C.selected = num - 1;
    else if (playCard(G, num - 1, -1)) combatFinished();
  }
  if (key === 'enter' && C.selected >= 0) {
    if (playCard(G, C.selected, -1)) combatFinished();
  }
});
// ---------- boot ----------
if (params.get('shot')) {
  stageShot(G, params.get('shot'));
  G.api = api;
} else if (params.get('test')) {
  const result = runSelfTest();
  window.__testResult = result;
  const div = document.createElement('div');
  div.id = 'test-result';
  div.textContent = 'SELFTEST ' + result.passed + '/' + result.total
    + (result.failures.length ? ' FAIL: ' + result.failures.join(' | ') : ' ALL PASS');
  document.body.appendChild(div);
  document.title = div.textContent;
  G.screen = 'title';
}
window.__game = () => G;
render();
