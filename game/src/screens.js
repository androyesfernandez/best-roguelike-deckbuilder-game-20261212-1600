// Screens beyond combat: title over a live scene, the River Chart map,
// card reward, Stationer's Stall shop, Ironing Board rest, Torn Letter events,
// deck view / picker overlays, and the run-end summary that proves a run ends.
import { drawBackground, drawHero, drawTorii, txt, rr, panel, poly, INK, BONE, VERM, GOLD, TEAL } from './render-paper.js';
import { drawEnemySprite } from './render-enemies.js';
import { drawCard, RARITY_COLORS } from './render-cards.js';
import { drawTopBar, drawButton } from './hud.js';
import { NODE_META, chartLayout, reachableNodes, ROWS } from './river-chart.js';
import { ACT_NAMES, ENEMY_BY_ID } from './enemies.js';
import { CARD_BY_ID, faceOf } from './cards.js';
import { SEAL_BY_ID, POT_BY_ID } from './seals.js';
import { fmtTime, runScore } from './state.js';

export function drawChart(ctx, G, box, interactive, t) {
  const chart = chartLayout(G.chart, box);
  const reach = interactive ? reachableNodes(G) : [];
  const reachIds = new Set(reach.map((n) => n.id));
  // river flowing up the chart
  ctx.strokeStyle = 'rgba(46,125,116,0.4)'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(box.x + box.w * 0.5, box.y + box.h);
  ctx.bezierCurveTo(box.x + box.w * 0.2, box.y + box.h * 0.66, box.x + box.w * 0.82, box.y + box.h * 0.36,
    chart.boss.x, chart.boss.y + 30);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(159,216,210,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(box.x + box.w * 0.5, box.y + box.h);
  ctx.bezierCurveTo(box.x + box.w * 0.2, box.y + box.h * 0.66, box.x + box.w * 0.82, box.y + box.h * 0.36,
    chart.boss.x, chart.boss.y + 30);
  ctx.stroke();
  // edges
  const pathSet = new Set();
  for (let i = 0; i + 1 < G.path.length; i++) pathSet.add(G.path[i] + '>' + G.path[i + 1]);
  for (const row of chart.rows) for (const n of row) {
    for (const nextId of n.next) {
      const m = chart.byId[nextId];
      const inked = pathSet.has(n.id + '>' + nextId);
      ctx.strokeStyle = inked ? VERM : 'rgba(22,33,62,0.35)';
      ctx.lineWidth = inked ? 5 : 2;
      ctx.setLineDash(inked ? [] : [5, 6]);
      ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  drawTorii(ctx, chart.boss.x, chart.boss.y + 34, 0.85);
  // nodes
  const all = [...chart.rows.flat(), chart.boss];
  for (const n of all) {
    const meta = NODE_META[n.type];
    const visited = G.visited.has(n.id);
    const isCurrent = G.current === n.id;
    const isReach = reachIds.has(n.id);
    const r = n.type === 'boss' ? 24 : 16;
    if (isReach) {
      const pulse = r + 7 + Math.sin(t * 5) * 3;
      ctx.strokeStyle = GOLD; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(n.x, n.y, pulse, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = visited ? VERM : isReach ? '#fff3d6' : BONE;
    ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isCurrent ? GOLD : meta.color;
    ctx.lineWidth = isCurrent ? 5 : 3; ctx.stroke();
    txt(ctx, visited && n.type !== 'boss' ? '✓' : meta.icon, n.x, n.y + 1,
      n.type === 'boss' ? 24 : 17, visited ? BONE : meta.color, 'center');
    if (interactive) {
      G.hits.push({ x: n.x - r - 4, y: n.y - r - 4, w: (r + 4) * 2, h: (r + 4) * 2,
        tip: 'Floor ' + (n.row + 1) + ' — ' + meta.label + (isReach ? ' (click to enter)' : ''),
        action: isReach ? () => G.api.enterNode(n) : null });
    }
  }
  txt(ctx, ACT_NAMES[G.act] + ' boss', chart.boss.x, chart.boss.y - 34, 14, VERM, 'center');
  return chart;
}
function deckSummary(ctx, G, x, y, w) {
  const counts = { attack: 0, skill: 0, power: 0 };
  let up = 0, wet = 0;
  for (const c of G.deck) { counts[CARD_BY_ID[c.id].type]++; if (c.up) up++; if (CARD_BY_ID[c.id].wet) wet++; }
  panel(ctx, x, y, w, 196, 'rgba(13,20,40,0.9)');
  txt(ctx, '🃏 Your Stack — ' + G.deck.length + ' cards', x + 16, y + 24, 17, GOLD);
  txt(ctx, '⚔ Attacks ' + counts.attack + '   🛡 Skills ' + counts.skill + '   ✦ Powers ' + counts.power, x + 16, y + 52, 15, BONE);
  txt(ctx, '🌊 WET ' + wet + '   ☀ DRY ' + (G.deck.length - wet) + '   ⬆ Upgraded ' + up, x + 16, y + 78, 15, BONE);
  txt(ctx, '❤ ' + G.hero.hp + '/' + G.hero.maxHp + '   🪙 ' + G.gold + ' Mon   ⏱ ' + fmtTime(G.elapsed), x + 16, y + 104, 15, BONE);
  txt(ctx, 'Seals ' + G.seals.length + '/12 · Cards seen ' + G.seenCards.size + '/40', x + 16, y + 130, 15, BONE);
  txt(ctx, 'Bosses felled ' + G.stats.bosses + '/3 · Elites ' + G.stats.elites, x + 16, y + 156, 15, BONE);
  txt(ctx, 'Seed ' + G.seed + ' · Ascension ' + G.ascension, x + 16, y + 180, 13, 'rgba(244,236,216,0.7)');
  drawButton(ctx, G, x + 16, y + 208, w - 32, 42, 'View Deck (D)', () => { G.overlay = 'deck'; }, { size: 16 });
}
export function drawMapScreen(ctx, G, t) {
  drawBackground(ctx, G.act, t, 0);
  ctx.fillStyle = 'rgba(13,20,40,0.45)'; ctx.fillRect(0, 51, 1280, 669);
  // parchment chart
  rr(ctx, 316, 62, 640, 644, 14); ctx.fillStyle = '#f0e4c4'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  // vertical act banner
  ctx.save();
  ctx.translate(344, 384); ctx.rotate(-Math.PI / 2);
  txt(ctx, 'ACT ' + ['I', 'II', 'III'][G.act - 1] + ' — ' + ACT_NAMES[G.act].toUpperCase() + ' · THE RIVER CHART',
    0, 0, 19, VERM, 'center');
  ctx.restore();
  drawChart(ctx, G, { x: 376, y: 84, w: 548, h: 596 }, true, t);
  deckSummary(ctx, G, 18, 84, 282);
  panel(ctx, 18, 540, 282, 150, 'rgba(13,20,40,0.9)');
  txt(ctx, '🌊 The Ink Tide', 34, 564, 17, '#9fd8d2');
  txt(ctx, 'Ink 6-9 FLOOD: WET ▼ cheap, DRY ▲ taxed', 34, 592, 13.5, BONE);
  txt(ctx, 'Ink 0-2 DRY: DRY ▼ cheap, WET ▲ taxed', 34, 614, 13.5, BONE);
  txt(ctx, 'FOLD ⇄ flip any card to its back side', 34, 636, 13.5, BONE);
  txt(ctx, 'Reach the 👑 boss to end the act.', 34, 662, 13.5, GOLD);
  // legend
  panel(ctx, 972, 84, 290, 352, 'rgba(13,20,40,0.92)');
  txt(ctx, 'Chart Legend', 990, 110, 19, GOLD);
  const counts = {};
  for (const row of G.chart.rows) for (const n of row) counts[n.type] = (counts[n.type] || 0) + 1;
  const SHORT = { fight: 'Fight', elite: 'Elite — win a Seal', event: 'Torn Letter event',
    shop: "Stationer's Stall", rest: 'Ironing Board rest', boss: 'Boss — run ends' };
  let ly = 142;
  for (const [type, meta] of Object.entries(NODE_META)) {
    ctx.fillStyle = BONE; ctx.beginPath(); ctx.arc(1006, ly, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = meta.color; ctx.lineWidth = 3; ctx.stroke();
    txt(ctx, meta.icon, 1006, ly + 1, 16, meta.color, 'center');
    txt(ctx, SHORT[type] + (type !== 'boss' ? '  ×' + (counts[type] || 0) : ''), 1032, ly, 15, BONE);
    ly += 40;
  }
  txt(ctx, 'Gold ring = reachable now.', 990, ly + 4, 14, GOLD);
  txt(ctx, 'Red ink = path you have taken.', 990, ly + 28, 14, '#ff9a86');
  panel(ctx, 972, 448, 290, 242, 'rgba(13,20,40,0.9)');
  txt(ctx, 'Your Seals (' + G.seals.length + ')', 990, 472, 17, GOLD);
  if (!G.seals.length) txt(ctx, 'Fell an Elite ☠ to earn one.', 990, 500, 14, 'rgba(244,236,216,0.75)');
  G.seals.slice(0, 6).forEach((id, i) => {
    const s = SEAL_BY_ID[id];
    ctx.fillStyle = VERM; rr(ctx, 990, 490 + i * 33, 28, 28, 5); ctx.fill();
    txt(ctx, s.glyph, 1004, 505 + i * 33, 16, BONE, 'center');
    txt(ctx, s.name, 1028, 505 + i * 33, 14.5, BONE);
  });
  drawTopBar(ctx, G, t);
}
export function drawTitle(ctx, G, t) {
  drawBackground(ctx, 1, t, 4);
  drawHero(ctx, 196, 512, 1.5, t);
  const tiger = { def: ENEMY_BY_ID['paper-tiger'], flash: 0 };
  const squid = { def: ENEMY_BY_ID['ink-squid'], flash: 0 };
  drawEnemySprite(ctx, tiger, 1030, 512, t);
  drawEnemySprite(ctx, squid, 1168, 500, t + 2);
  // title block
  panel(ctx, 330, 92, 620, 210, 'rgba(244,236,216,0.94)', VERM, 4);
  txt(ctx, 'CREASE & CINDER', 640, 152, 56, INK, 'center');
  txt(ctx, '— THE ORIGAMI WAR —', 640, 198, 24, VERM, 'center');
  txt(ctx, 'Fold 40 cards · Ride the Ink Tide · Flip every card over', 640, 234, 17, INK, 'center');
  txt(ctx, 'Burn 3 paper kingdoms · 12 Seals · 18 foes · 1 run', 640, 260, 17, INK, 'center');
  ctx.fillStyle = VERM; rr(ctx, 884, 108, 48, 48, 7); ctx.fill();
  txt(ctx, '折', 908, 133, 30, BONE, 'center');
  drawButton(ctx, G, 470, 330, 340, 58, '▶  NEW RUN', () => G.api.startRun(), { size: 24, base: VERM });
  drawButton(ctx, G, 470, 402, 340, 48, '📅 Daily Seed Run', () => G.api.startDaily(), { size: 19 });
  // ascension selector
  txt(ctx, 'Thicker Paper (Ascension):', 640, 482, 16, BONE, 'center');
  for (let i = 0; i <= 5; i++) {
    const x = 505 + i * 46;
    drawButton(ctx, G, x, 500, 40, 40, String(i), () => { G.ascension = i; },
      { size: 18, base: G.ascension === i ? VERM : INK });
  }
  panel(ctx, 330, 560, 620, 132, 'rgba(13,20,40,0.9)');
  txt(ctx, 'HOW TO PLAY', 640, 584, 16, GOLD, 'center');
  txt(ctx, 'Click a card, click an enemy. Keys 1-7 play · F folds a card · E ends turn · M map · D deck', 640, 612, 14.5, BONE, 'center');
  txt(ctx, '🌊 Ink rises as you play: in FLOOD (6-9) WET cards cost less, DRY cards cost more — sequence is strategy.', 640, 638, 14.5, BONE, 'center');
  txt(ctx, 'Climb the River Chart, fell 3 bosses, and fold the Drowned Cartographer flat. Seed ' + G.seed, 640, 664, 14.5, GOLD, 'center');
}
function overlayPanel(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(10,16,32,0.62)'; ctx.fillRect(0, 51, 1280, 669);
  panel(ctx, 190, 84, 900, 596, 'rgba(244,236,216,0.97)', VERM, 3.5);
  txt(ctx, title, 640, 128, 36, INK, 'center');
  if (subtitle) txt(ctx, subtitle, 640, 164, 17, '#5a5240', 'center');
}
export function drawReward(ctx, G, t) {
  drawBackground(ctx, G.act, t, G.combat ? G.combat.ink : 0);
  const R = G.reward;
  overlayPanel(ctx, '🏆 VICTORY — +' + R.gold + ' Mon',
    'Choose 1 card for your Stack (' + G.deck.length + ' cards), or skip for +' + R.skipMon + ' Mon'
    + (R.pot ? ' · Ink Pot found: ' + POT_BY_ID[R.pot].name : ''));
  R.cards.forEach((inst, i) => {
    const x = 400 + i * 240, y = 392;
    const hover = Math.abs(G.mouse.x - x) < 95 && Math.abs(G.mouse.y - y) < 135;
    drawCard(ctx, inst, x, y, hover ? 196 : 182, null, {});
    G.hits.push({ x: x - 98, y: y - 138, w: 196, h: 276, action: () => G.api.takeReward(i) });
  });
  if (R.sealChoices.length && !R.pickedSeal) {
    txt(ctx, 'Elite spoil — also claim a Seal:', 640, 196, 17, VERM, 'center');
    R.sealChoices.forEach((id, i) => {
      const s = SEAL_BY_ID[id], x = 470 + i * 190;
      drawButton(ctx, G, x, 212, 180, 44, s.glyph + ' ' + s.name, () => G.api.takeSeal(id), { size: 14.5, base: TEAL });
      G.hits.push({ x, y: 212, w: 180, h: 44, tip: s.text });
    });
  }
  drawButton(ctx, G, 520, 592, 240, 52, 'Skip +' + R.skipMon + ' Mon', () => G.api.skipReward(), { size: 18 });
  drawTopBar(ctx, G, t);
}
export function drawShop(ctx, G, t) {
  drawBackground(ctx, G.act, t, 0);
  const S = G.shop;
  overlayPanel(ctx, "🏮 The Stationer's Stall", 'Cards, Seals and ink — Mon ' + G.gold + ' in your purse');
  S.cards.forEach((item, i) => {
    const x = 322 + i * 162, y = 330;
    if (item.sold) { txt(ctx, 'SOLD', x, y, 22, '#8a8272', 'center'); return; }
    drawCard(ctx, item.inst, x, y, 142, null, { dim: G.gold < item.price });
    drawButton(ctx, G, x - 56, y + 108, 112, 38, '🪙 ' + item.price,
      () => G.api.buyCard(i), { size: 16, disabled: G.gold < item.price, base: TEAL });
  });
  let sx = 300;
  for (const item of S.seals) {
    const s = SEAL_BY_ID[item.id];
    if (!item.sold) {
      ctx.fillStyle = VERM; rr(ctx, sx, 492, 52, 52, 8); ctx.fill();
      txt(ctx, s.glyph, sx + 26, 519, 30, BONE, 'center');
      txt(ctx, s.name, sx + 62, 506, 16, INK);
      txt(ctx, s.text, sx + 62, 530, 13, '#5a5240');
      drawButton(ctx, G, sx + 62, 544, 104, 34, '🪙 ' + item.price,
        () => G.api.buySeal(item.id), { size: 15, disabled: G.gold < item.price, base: TEAL });
    }
    sx += 330;
  }
  if (!S.pot.sold) {
    const pot = POT_BY_ID[S.pot.id];
    txt(ctx, '🧪 ' + pot.name + ' — ' + pot.text, 300, 612, 15, INK);
    drawButton(ctx, G, 640, 594, 104, 36, '🪙 ' + S.pot.price,
      () => G.api.buyPot(), { size: 15, disabled: G.gold < S.pot.price || G.pots.length >= 3, base: TEAL });
  }
  drawButton(ctx, G, 780, 594, 250, 40, '✂ Remove a card — 🪙 ' + S.removePrice,
    () => G.api.shopRemove(), { size: 15, disabled: G.gold < S.removePrice || S.removed });
  drawButton(ctx, G, 1076, 108, 150, 46, 'Leave →', () => G.api.leaveNode(), { size: 17, base: VERM });
  drawTopBar(ctx, G, t);
}
export function drawRest(ctx, G, t) {
  drawBackground(ctx, G.act, t, 0);
  overlayPanel(ctx, '🔥 The Ironing Board', 'Steam rises. Your creases ache. Choose one:');
  const healAmt = Math.round(G.hero.maxHp * 0.3);
  panel(ctx, 300, 250, 300, 300, 'rgba(22,33,62,0.94)', TEAL, 3);
  txt(ctx, '💤 REST', 450, 300, 30, BONE, 'center');
  txt(ctx, 'Heal ' + healAmt + ' HP (30%)', 450, 356, 20, '#8fe08a', 'center');
  txt(ctx, G.hero.hp + '/' + G.hero.maxHp + ' → ' + Math.min(G.hero.maxHp, G.hero.hp + healAmt) + '/' + G.hero.maxHp,
    450, 392, 17, BONE, 'center');
  drawButton(ctx, G, 360, 448, 180, 52, 'Rest', () => G.api.restHeal(), { size: 20, base: TEAL });
  panel(ctx, 680, 250, 300, 300, 'rgba(22,33,62,0.94)', GOLD, 3);
  txt(ctx, '⬆ IRON', 830, 300, 30, BONE, 'center');
  txt(ctx, 'Upgrade a card (+)', 830, 356, 20, GOLD, 'center');
  txt(ctx, G.deck.filter((c) => !c.up).length + ' cards can still be ironed', 830, 392, 16, BONE, 'center');
  drawButton(ctx, G, 740, 448, 180, 52, 'Upgrade', () => G.api.restUpgrade(), { size: 20, base: VERM });
  drawTopBar(ctx, G, t);
}
export function drawEvent(ctx, G, t) {
  drawBackground(ctx, G.act, t, 2);
  const ev = G.event;
  overlayPanel(ctx, '✉ ' + ev.title, null);
  // letter illustration
  poly(ctx, [[520, 210], [760, 210], [790, 330], [490, 330]], BONE, INK, 2.5);
  poly(ctx, [[520, 210], [640, 292], [760, 210]], '#e6dcc2', INK, 2);
  ctx.fillStyle = VERM; rr(ctx, 618, 272, 44, 44, 6); ctx.fill();
  txt(ctx, '手', 640, 295, 26, BONE, 'center');
  txt(ctx, ev.body, 640, 382, 18, INK, 'center');
  if (ev.result) {
    txt(ctx, ev.result, 640, 440, 19, VERM, 'center');
    drawButton(ctx, G, 520, 520, 240, 54, 'Continue →', () => G.api.leaveNode(), { size: 20, base: TEAL });
  } else {
    ev.choices.forEach((choice, i) => {
      drawButton(ctx, G, 340, 430 + i * 68, 600, 54, choice.label,
        () => G.api.eventChoice(i), { size: 17, base: INK, color: VERM });
    });
  }
  drawTopBar(ctx, G, t);
}
export function drawDeckOverlay(ctx, G, picker) {
  ctx.fillStyle = 'rgba(10,16,32,0.78)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 90, 56, 1100, 608, 'rgba(244,236,216,0.97)', GOLD, 3);
  txt(ctx, picker ? picker.title : '🃏 Your Stack — ' + G.deck.length + ' cards (D / Esc to close)',
    640, 96, 26, INK, 'center');
  const cols = 8, cw = 122;
  G.deck.slice(0, 32).forEach((inst, i) => {
    const x = 190 + (i % cols) * (cw + 12), y = 226 + Math.floor(i / cols) * 178;
    const dim = picker && picker.filter && !picker.filter(inst);
    drawCard(ctx, inst, x, y, cw, null, { dim });
    if (picker && !dim) G.hits.push({ x: x - cw / 2, y: y - cw * 0.7, w: cw, h: cw * 1.4,
      action: () => picker.onPick(i) });
  });
  if (G.deck.length > 32) txt(ctx, '…and ' + (G.deck.length - 32) + ' more', 640, 648, 15, INK, 'center');
}
export function drawEnd(ctx, G, t) {
  drawBackground(ctx, 3, t, G.victory ? 3 : 8);
  ctx.fillStyle = 'rgba(10,16,32,0.55)'; ctx.fillRect(0, 51, 1280, 669);
  // completed mini chart left
  rr(ctx, 36, 76, 400, 560, 14); ctx.fillStyle = '#f0e4c4'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  drawChart(ctx, G, { x: 66, y: 96, w: 340, h: 500 }, false, t);
  // big stamp over the chart
  ctx.save();
  ctx.translate(236, 330); ctx.rotate(-0.16);
  rr(ctx, -118, -64, 236, 128, 14);
  ctx.fillStyle = 'rgba(244,236,216,0.72)'; ctx.fill();
  ctx.strokeStyle = G.victory ? '#a87c1e' : VERM; ctx.lineWidth = 7; ctx.stroke();
  txt(ctx, G.victory ? '勝利' : '折れた', 0, -14, 52, G.victory ? '#8a6410' : VERM, 'center');
  txt(ctx, G.victory ? 'VICTORY' : 'FOLDED', 0, 34, 24, G.victory ? '#8a6410' : VERM, 'center');
  ctx.restore();
  // headline + stats
  panel(ctx, 462, 76, 782, 560, 'rgba(13,20,40,0.94)');
  txt(ctx, G.victory ? '🌊 THE RIVER IS YOURS' : '✂ FOLDED AT FLOOR ' + G.stats.floors,
    853, 122, 38, G.victory ? GOLD : '#ff7a5c', 'center');
  txt(ctx, (G.victory ? 'The Drowned Cartographer is flat. Three kingdoms, one crane.'
                       : 'The ink takes another crane. The river remembers.')
    + '  ·  Ascension ' + G.ascension + ' · Seed ' + G.seed, 853, 158, 15, BONE, 'center');
  const s = G.stats;
  const rows = [
    ['⏱ Time', fmtTime(G.elapsed)], ['🗺 Floors climbed', s.floors],
    ['⚔ Enemies folded', s.enemiesFolded], ['☠ Elites felled', s.elites],
    ['👑 Bosses felled', s.bosses + '/3'], ['🃏 Cards played', s.cardsPlayed],
    ['⇄ Folds flipped', s.folds], ['🌊 Highest Ink', s.maxInkStreak + '/9'],
    ['💥 Damage dealt', s.damage.toLocaleString()], ['🪙 Mon earned', s.goldEarned],
    ['📚 Cards seen', G.seenCards.size + '/40'], ['🏆 SCORE', runScore(G).toLocaleString()],
  ];
  rows.forEach(([label, value], i) => {
    const x = 500 + (i % 2) * 380, y = 196 + Math.floor(i / 2) * 36;
    txt(ctx, label, x, y, 16, 'rgba(244,236,216,0.8)');
    txt(ctx, String(value), x + 330, y, 18, i === 11 ? GOLD : BONE, 'right');
  });
  // seals row
  txt(ctx, 'Seals earned (' + G.seals.length + '/12):', 500, 424, 16, GOLD);
  G.seals.slice(0, 12).forEach((id, i) => {
    ctx.fillStyle = VERM; rr(ctx, 500 + i * 44, 438, 38, 38, 6); ctx.fill();
    txt(ctx, SEAL_BY_ID[id].glyph, 519 + i * 44, 458, 20, BONE, 'center');
  });
  // final deck list
  txt(ctx, 'Final Stack (' + G.deck.length + '):', 500, 498, 16, GOLD);
  const sorted = G.deck.slice().sort((a, b) => faceOf(a).name.localeCompare(faceOf(b).name));
  sorted.slice(0, 18).forEach((inst, i) => {
    const face = faceOf(inst);
    const x = 500 + (i % 3) * 252, y = 522 + Math.floor(i / 3) * 21;
    ctx.fillStyle = RARITY_COLORS[face.rarity];
    ctx.beginPath(); ctx.arc(x + 6, y, 6, 0, Math.PI * 2); ctx.fill();
    txt(ctx, face.name + ' (' + face.cost + (face.wet ? '🌊' : '☀') + ')', x + 20, y, 14.5,
      inst.up ? GOLD : BONE);
  });
  drawButton(ctx, G, 36, 652, 240, 50, '▶ New Run', () => G.api.startRun(), { size: 19, base: VERM });
  drawButton(ctx, G, 296, 652, 240, 50, '📅 Daily Seed', () => G.api.startDaily(), { size: 18 });
  drawButton(ctx, G, 556, 652, 240, 50, 'Title Screen', () => G.api.toTitle(), { size: 18 });
  drawTopBar(ctx, G, t);
}
