// HUD: the identical top bar on every screen (HP / Mon / Floor / Act / Seed /
// Ascension / Seals / Ink Pots / Stack-Scrap-Ashes counts), intent badges,
// HP bars with numerals, status pips, Breath lanterns, Ink Tide gauge, combat log.
import { txt, rr, panel, INK, BONE, VERM, GOLD, TEAL } from './render-paper.js';
import { ACT_NAMES, INTENT_ICON } from './enemies.js';
import { SEAL_BY_ID, POT_BY_ID } from './seals.js';
import { tideBand } from './ink-tide.js';

export function drawTopBar(ctx, G, t) {
  ctx.fillStyle = 'rgba(13,20,40,0.94)'; ctx.fillRect(0, 0, 1280, 48);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 48, 1280, 3);
  const hero = G.hero;
  txt(ctx, '❤ ' + hero.hp + '/' + hero.maxHp, 18, 25, 21, hero.hp <= 18 ? '#ff7a5c' : '#ffb3a0');
  // HP mini bar
  rr(ctx, 118, 16, 92, 16, 8); ctx.fillStyle = '#3a2430'; ctx.fill();
  rr(ctx, 118, 16, 92 * Math.max(0, hero.hp / hero.maxHp), 16, 8);
  ctx.fillStyle = hero.hp <= 18 ? VERM : '#e86a7a'; ctx.fill();
  txt(ctx, '🪙 ' + G.gold + ' Mon', 226, 25, 19, GOLD);
  const floorInAct = G.current ? (G.chart.byId[G.current]?.row ?? 0) + 1 : 0;
  txt(ctx, 'Floor ' + Math.min(15, Math.max(1, floorInAct)) + '/15 · Act ' + ['I', 'II', 'III'][G.act - 1] + ' ' + ACT_NAMES[G.act],
    356, 25, 18, BONE);
  txt(ctx, 'Seed ' + G.seed + (G.ascension ? ' · Asc ' + G.ascension : ''), 356, 25, 1, 'rgba(0,0,0,0)');
  // seals row (hanko stamps)
  let sx = 742;
  for (const id of G.seals.slice(0, 10)) {
    const seal = SEAL_BY_ID[id];
    ctx.fillStyle = VERM; rr(ctx, sx, 7, 34, 34, 6); ctx.fill();
    ctx.strokeStyle = '#7e2418'; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, seal ? seal.glyph : '?', sx + 17, 25, 19, BONE, 'center');
    G.hits.push({ x: sx, y: 7, w: 34, h: 34, tip: seal ? seal.name + ' — ' + seal.text : id });
    sx += 39;
  }
  if (!G.seals.length) txt(ctx, 'Seals: none yet — fell an Elite ☠', sx, 25, 14, 'rgba(244,236,216,0.55)');
  // ink pots
  let px = 1152;
  for (let i = 0; i < 3; i++) {
    const id = G.pots[i];
    ctx.strokeStyle = 'rgba(244,236,216,0.4)'; ctx.lineWidth = 2;
    rr(ctx, px, 7, 34, 34, 8); ctx.stroke();
    if (id) {
      const pot = POT_BY_ID[id];
      ctx.fillStyle = pot.color;
      ctx.beginPath(); ctx.ellipse(px + 17, 27, 10, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(px + 12, 12, 10, 7);
      G.hits.push({ x: px, y: 7, w: 34, h: 34, potIndex: i, tip: pot.name + ' — ' + pot.text + ' (click to use)' });
    }
    px += 39;
  }
  txt(ctx, 'Seed ' + G.seed, 1270, 66, 13, 'rgba(244,236,216,0.75)', 'right');
}
export const STATUS_META = {
  str: ['💪 Str', '#e8a33d'], dex: ['🪶 Dex', '#9fd8d2'], weak: ['⬇ Weak', '#b89ae0'],
  vuln: ['✂ Torn', '#ff7a5c'], poison: ['☠ Ink-Rot', '#8fe08a'], burn: ['🔥 Burn', '#e86a3d'],
  thorns: ['🌵 Thorns', '#7fae5a'], regen: ['✚ Regen', '#8fe0b0'],
};
export function drawStatusPips(ctx, statuses, cx, y, block = 0) {
  const items = [];
  if (block > 0) items.push(['🛡 Crease ' + block, '#9fd8d2']);
  for (const [key, [label, color]] of Object.entries(STATUS_META)) {
    const v = statuses[key];
    if (v) items.push([label + ' ' + v, color]);
  }
  if (!items.length) return y;
  ctx.font = 'bold 13px Georgia, serif';
  const widths = items.map(([s]) => ctx.measureText(s).width + 16);
  // wrap into rows of at most 350px so a stacked hero never hides under the hand
  const rows = [[]];
  let rowW = 0;
  items.forEach((item, i) => {
    if (rowW + widths[i] > 350 && rows[rows.length - 1].length) { rows.push([]); rowW = 0; }
    rows[rows.length - 1].push(i); rowW += widths[i] + 5;
  });
  rows.forEach((row, r) => {
    const total = row.reduce((a, i) => a + widths[i], 0) + (row.length - 1) * 5;
    let x = cx - total / 2;
    for (const i of row) {
      const [s, color] = items[i];
      rr(ctx, x, y + r * 25, widths[i], 21, 10);
      ctx.fillStyle = 'rgba(13,20,40,0.85)'; ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
      txt(ctx, s, x + widths[i] / 2, y + r * 25 + 11, 13, color, 'center');
      x += widths[i] + 5;
    }
  });
  return y + rows.length * 25;
}
export function drawHpBar(ctx, cx, y, w, hp, maxHp, name) {
  rr(ctx, cx - w / 2, y, w, 22, 11);
  ctx.fillStyle = 'rgba(13,20,40,0.88)'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    rr(ctx, cx - w / 2 + 2, y + 2, (w - 4) * frac, 18, 9);
    ctx.fillStyle = frac > 0.5 ? '#c73e2c' : frac > 0.25 ? '#e86a3d' : '#ff3b2c'; ctx.fill();
  }
  txt(ctx, (name ? name + '  ' : '') + hp + '/' + maxHp, cx, y + 12, 15, '#fff', 'center');
}
const INTENT_COLORS = { attack: '#c73e2c', defend: '#2c4a8c', buff: '#d9a441', debuff: '#6b4a8c', ink: '#2e7d74', heal: '#4c8a44' };
export function drawIntent(ctx, en, cx, y, t) {
  const it = en.intent;
  if (!it) return;
  const pulse = 1 + Math.sin(t * 4) * 0.05;
  let label = INTENT_ICON[it.kind] + ' ';
  if (it.kind === 'attack') label += it.amount + (it.hits > 1 ? '×' + it.hits : '');
  else if (it.kind === 'defend') label += '+' + it.amount + ' Crease';
  else if (it.kind === 'buff') label += '+' + it.amount + ' Str';
  else if (it.kind === 'debuff') label += 'Weak ' + it.amount;
  else if (it.kind === 'ink') label += it.amount >= 9 ? 'HIGH TIDE 9' : (it.amount > 0 ? '+' : '') + it.amount + ' Ink';
  else if (it.kind === 'heal') label += 'Heal ' + it.amount;
  ctx.font = 'bold 19px Georgia, serif';
  const w = (ctx.measureText(label).width + 30) * pulse;
  rr(ctx, cx - w / 2, y - 17, w, 34, 17);
  ctx.fillStyle = INTENT_COLORS[it.kind]; ctx.fill();
  ctx.strokeStyle = BONE; ctx.lineWidth = 2.5; ctx.stroke();
  txt(ctx, label, cx, y + 1, 19, '#fff', 'center');
  // little pointer
  ctx.fillStyle = INTENT_COLORS[it.kind];
  ctx.beginPath(); ctx.moveTo(cx - 7, y + 16); ctx.lineTo(cx + 7, y + 16); ctx.lineTo(cx, y + 26); ctx.closePath(); ctx.fill();
}
export function drawBreath(ctx, G, x, y) {
  const C = G.combat;
  panel(ctx, x - 12, y - 46, 168, 96, 'rgba(13,20,40,0.9)');
  txt(ctx, 'BREATH', x + 72, y - 30, 14, GOLD, 'center');
  for (let i = 0; i < C.maxEnergy; i++) {
    const lx = x + 30 + i * 44, lit = i < C.energy;
    const glow = ctx.createRadialGradient(lx, y + 2, 2, lx, y + 2, 30);
    glow.addColorStop(0, lit ? 'rgba(242,193,78,0.75)' : 'rgba(242,193,78,0)');
    glow.addColorStop(1, 'rgba(242,193,78,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, y + 2, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lit ? '#f2c14e' : '#3a4058';
    ctx.beginPath(); ctx.ellipse(lx, y + 2, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = lit ? VERM : 'rgba(244,236,216,0.3)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK; ctx.fillRect(lx - 7, y - 20, 14, 5); ctx.fillRect(lx - 7, y + 17, 14, 5);
    txt(ctx, '息', lx, y + 3, 15, lit ? VERM : 'rgba(244,236,216,0.4)', 'center');
  }
  txt(ctx, C.energy + '/' + C.maxEnergy, x + 72, y + 38, 19, BONE, 'center');
}
export function drawPile(ctx, x, y, count, label, color, glyph) {
  for (let i = 2; i >= 0; i--) {
    rr(ctx, x + i * 3, y - i * 3, 62, 86, 8);
    ctx.fillStyle = i === 0 ? color : '#d8cdb2'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  txt(ctx, glyph, x + 31, y + 34, 30, BONE, 'center');
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 58, y + 4, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, String(count), x + 58, y + 5, 16, '#fff', 'center');
  txt(ctx, label, x + 31, y + 100, 13, BONE, 'center');
}
export function drawInkGauge(ctx, G, x, y, h) {
  const C = G.combat, band = tideBand(C.ink);
  panel(ctx, x - 8, y - 44, 92, h + 92, 'rgba(13,20,40,0.9)',
    band.id === 'flood' ? '#9fd8d2' : band.id === 'dry' ? GOLD : 'rgba(217,164,65,0.6)');
  txt(ctx, 'INK TIDE', x + 38, y - 30, 13, GOLD, 'center');
  txt(ctx, C.ink + '/9', x + 38, y - 12, 20, band.id === 'flood' ? '#9fd8d2' : BONE, 'center');
  // tube
  rr(ctx, x + 22, y, 32, h, 14); ctx.fillStyle = '#1d2a4d'; ctx.fill();
  ctx.strokeStyle = 'rgba(244,236,216,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  const fillH = h * (C.ink / 9);
  if (fillH > 4) {
    rr(ctx, x + 24, y + h - fillH, 28, fillH, 12);
    const grad = ctx.createLinearGradient(0, y + h - fillH, 0, y + h);
    grad.addColorStop(0, '#4a6ec4'); grad.addColorStop(1, '#16213e');
    ctx.fillStyle = grad; ctx.fill();
  }
  for (let i = 0; i <= 9; i++) {
    const ty = y + h - (h * i / 9);
    ctx.strokeStyle = i === 6 || i === 3 ? GOLD : 'rgba(244,236,216,0.45)';
    ctx.lineWidth = i === 6 || i === 3 ? 2.5 : 1.5;
    ctx.beginPath(); ctx.moveTo(x + 14, ty); ctx.lineTo(x + 62, ty); ctx.stroke();
    txt(ctx, String(i), x + 8, ty, 10, 'rgba(244,236,216,0.7)', 'right');
  }
  txt(ctx, '🌊', x + 38, y + h - fillH + (C.ink >= 8 ? 16 : -2), 17, '#fff', 'center');
  txt(ctx, band.name, x + 38, y + h + 18, 14,
    band.id === 'flood' ? '#9fd8d2' : band.id === 'dry' ? GOLD : BONE, 'center');
  txt(ctx, band.id === 'flood' ? 'WET ▼ DRY ▲' : band.id === 'dry' ? 'DRY ▼ WET ▲' : 'printed costs',
    x + 38, y + h + 36, 12, 'rgba(244,236,216,0.8)', 'center');
}
export function drawLog(ctx, G, x, y, w) {
  const lines = G.log.slice(-4);
  panel(ctx, x, y, w, 22 + lines.length * 19, 'rgba(13,20,40,0.78)', 'rgba(217,164,65,0.5)', 1.5);
  txt(ctx, '📜 Chronicle', x + 12, y + 13, 13, GOLD);
  lines.forEach((line, i) => {
    let s = line;
    ctx.font = '13px Georgia, serif';
    while (ctx.measureText(s).width > w - 24 && s.length > 8) s = s.slice(0, -2);
    txt(ctx, s, x + 12, y + 34 + i * 19, 13, 'rgba(244,236,216,0.92)', 'left', 'normal');
  });
}
export function drawButton(ctx, G, x, y, w, h, label, action, opts = {}) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = opts.disabled ? '#3a4058' : hover ? (opts.color || VERM) : (opts.base || INK);
  ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
  txt(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.disabled ? 'rgba(244,236,216,0.4)' : BONE, 'center');
  if (!opts.disabled) G.hits.push({ x, y, w, h, action });
  return hover;
}
