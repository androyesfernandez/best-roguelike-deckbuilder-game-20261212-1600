// Card faces: type-colored frames, rarity borders, live Ink-Tide cost badges
// (green ▼ discounted / red ▲ taxed, printed cost struck through), WET droplet /
// DRY sun, dog-ear FOLD corner, polygon art motifs, readable rules text.
import { faceOf } from './cards.js';
import { poly, crease, txt, rr, INK, BONE, VERM, GOLD, TEAL } from './render-paper.js';

export const TYPE_COLORS = { attack: '#c73e2c', skill: '#2e7d74', power: '#5a3a8c' };
export const RARITY_COLORS = { starter: '#8a8272', common: '#b8ac8e', uncommon: '#2e7d74', rare: '#d9a441' };
function wrap(ctx, text, x, y, maxW, lh, size, color) {
  ctx.font = 'bold ' + size + 'px Georgia, serif';
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      txt(ctx, line, x, yy, size, color, 'center'); line = w; yy += lh;
    } else line = test;
  }
  if (line) txt(ctx, line, x, yy, size, color, 'center');
  return yy;
}
// Bold polygon motif per card art key, drawn in a 100x64 window at (0,0) center.
export function drawMotif(ctx, art, wet) {
  const c1 = wet ? '#2c4a8c' : '#c73e2c', c2 = wet ? '#9fd8d2' : '#d9a441';
  ctx.save();
  if (art === 'crane' || art === 'flock') {
    const birds = art === 'flock' ? [[-26, 6, 0.7], [4, -10, 0.9], [30, 8, 0.6]] : [[0, 0, 1.1]];
    for (const [bx, by, bs] of birds) {
      ctx.save(); ctx.translate(bx, by); ctx.scale(bs, bs);
      poly(ctx, [[-34, 10], [0, -22], [36, 8], [8, 2], [0, 16], [-10, 2]], BONE, INK, 2);
      poly(ctx, [[0, -22], [22, -34], [36, 8]], c2, INK, 1.5);
      poly(ctx, [[22, -34], [40, -28], [24, -22]], GOLD, INK, 1.5);
      ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(18, -30, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else if (art === 'wave' || art === 'river' || art === 'storm') {
    for (let r = 0; r < 3; r++) {
      ctx.strokeStyle = r === 1 ? c2 : c1; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.arc(i * 34 + (r % 2) * 16, 16 - r * 15, 17, Math.PI, 0); ctx.stroke();
      }
    }
    if (art === 'storm') poly(ctx, [[6, -30], [-8, -2], [2, -2], [-6, 24], [16, -8], [5, -8]], GOLD, INK, 1.5);
  } else if (art === 'scissors' || art === 'blade' || art === 'sword' || art === 'lance' || art === 'dart' || art === 'needle') {
    ctx.strokeStyle = '#e8eef8'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, 22); ctx.lineTo(30, -24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-30, -22); ctx.lineTo(34, 20); ctx.stroke();
    ctx.strokeStyle = c1; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-40, 26, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-36, -26, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    if (art === 'lance' || art === 'dart') { ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(38, -26, 8, 0, Math.PI * 2); ctx.fill(); }
  } else if (art === 'shield' || art === 'armor') {
    poly(ctx, [[0, -30], [30, -20], [26, 14], [0, 32], [-26, 14], [-30, -20]], c1, INK, 2.5);
    poly(ctx, [[0, -30], [30, -20], [26, 14], [0, 32]], c2);
    crease(ctx, 0, -30, 0, 32);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -4, 9, 0, Math.PI * 2); ctx.fill();
    txt(ctx, '守', 0, -3, 13, INK, 'center');
  } else if (art === 'sun') {
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = VERM; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); ctx.stroke();
    }
    ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  } else if (art === 'drop' || art === 'well') {
    ctx.fillStyle = c1;
    ctx.beginPath(); ctx.moveTo(0, -32); ctx.quadraticCurveTo(26, 2, 16, 20);
    ctx.quadraticCurveTo(6, 34, -8, 30); ctx.quadraticCurveTo(-28, 22, -18, -2);
    ctx.quadraticCurveTo(-10, -18, 0, -32); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(-7, 8, 5, 10, 0.4, 0, Math.PI * 2); ctx.fill();
    if (art === 'well') { ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 30, 34, 8, 0, 0, Math.PI * 2); ctx.stroke(); }
  } else if (art === 'tiger') {
    poly(ctx, [[-38, 24], [-24, -26], [22, -30], [40, 6], [22, 28], [-18, 28]], '#e8a33d', INK, 2.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-22 + i * 15, -24); ctx.lineTo(-16 + i * 15, -2); ctx.stroke(); }
    ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(-14, 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, 4, 4, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-16, 20], [-8, 20], [-12, 34]], '#fff', INK, 1.5);
    poly(ctx, [[8, 20], [16, 20], [12, 34]], '#fff', INK, 1.5);
  } else if (art === 'ship') {
    poly(ctx, [[-44, 16], [44, 16], [28, 32], [-26, 32]], '#8a4b3a', INK, 2.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, -34); ctx.stroke();
    poly(ctx, [[0, -34], [0, 4], [-36, 4]], BONE, INK, 2);
    poly(ctx, [[0, -34], [0, 4], [32, 4]], '#e6dcc2', INK, 2);
    ctx.fillStyle = VERM; rr(ctx, -9, -24, 18, 18, 3); ctx.fill();
    txt(ctx, '戦', 0, -14, 12, BONE, 'center');
  } else if (art === 'kite') {
    poly(ctx, [[0, -34], [30, 0], [0, 34], [-30, 0]], c1, INK, 2.5);
    poly(ctx, [[0, -34], [30, 0], [0, 0]], c2);
    crease(ctx, -30, 0, 30, 0);
    ctx.strokeStyle = VERM; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(14, 48, 4, 58); ctx.stroke();
  } else if (art === 'flame') {
    poly(ctx, [[0, -36], [20, -6], [26, 16], [8, 32], [-14, 30], [-26, 8], [-14, -14]], '#e86a3d', INK, 2);
    poly(ctx, [[0, -16], [12, 6], [4, 24], [-10, 20], [-12, 0]], GOLD);
    poly(ctx, [[0, 2], [7, 14], [0, 24], [-7, 14]], VERM);
  } else if (art === 'seal' || art === 'brush') {
    ctx.fillStyle = VERM; rr(ctx, -24, -26, 48, 52, 6); ctx.fill();
    ctx.strokeStyle = '#7e2418'; ctx.lineWidth = 3; ctx.stroke();
    txt(ctx, art === 'seal' ? '印' : '筆', 0, 1, 36, BONE, 'center');
    if (art === 'brush') poly(ctx, [[26, -34], [38, -30], [28, 6], [18, 2]], INK, GOLD, 1.5);
  } else if (art === 'fold' || art === 'page' || art === 'decoy' || art === 'iron') {
    poly(ctx, [[-34, -28], [22, -28], [34, -14], [34, 30], [-34, 30]], BONE, INK, 2.5);
    poly(ctx, [[22, -28], [22, -14], [34, -14]], c2, INK, 2);
    ctx.strokeStyle = c1; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-24, -8 + i * 13); ctx.lineTo(18 - i * 8, -8 + i * 13); ctx.stroke(); }
    if (art === 'decoy') { ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(0, 2, 10, 0, Math.PI * 2); ctx.fill(); }
  } else {
    poly(ctx, [[0, -32], [30, 22], [-30, 22]], c1, INK, 2.5);
    poly(ctx, [[0, -32], [30, 22], [0, 22]], c2);
  }
  ctx.restore();
}
// Draw one card. costInfo from combat.cardCost; opts: {hover, selected, playable, dim}
export function drawCard(ctx, inst, x, y, w, costInfo, opts = {}) {
  const h = w * 1.4;
  const face = faceOf(inst);
  ctx.save();
  ctx.translate(x, y);
  if (opts.angle) ctx.rotate(opts.angle);
  // shadow + frame
  ctx.fillStyle = 'rgba(10,16,32,0.45)'; rr(ctx, -w / 2 + 4, -h / 2 + 7, w, h, 12); ctx.fill();
  const rarity = RARITY_COLORS[face.rarity];
  rr(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.fillStyle = inst.flipped ? '#e9e2cc' : BONE; ctx.fill();
  ctx.strokeStyle = opts.selected ? '#ffd24e' : rarity;
  ctx.lineWidth = face.rarity === 'rare' ? 5 : 3.5; ctx.stroke();
  // type header band
  ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 12); ctx.clip();
  ctx.fillStyle = TYPE_COLORS[face.type]; ctx.fillRect(-w / 2, -h / 2, w, h * 0.17);
  ctx.fillStyle = face.wet ? 'rgba(35,44,92,0.16)' : 'rgba(217,164,65,0.16)';
  ctx.fillRect(-w / 2, h * 0.08, w, h * 0.42);
  ctx.restore();
  // name (shrinks to fit)
  let nameSize = w * 0.105;
  ctx.font = 'bold ' + nameSize + 'px Georgia, serif';
  while (ctx.measureText(face.name).width > w * 0.6 && nameSize > 8.5) {
    nameSize -= 0.5; ctx.font = 'bold ' + nameSize + 'px Georgia, serif';
  }
  txt(ctx, face.name, w * 0.07, -h / 2 + h * 0.085, nameSize, inst.up ? '#ffd24e' : '#fff', 'center');
  // art window
  ctx.save();
  rr(ctx, -w * 0.42, -h * 0.30, w * 0.84, h * 0.34, 8); ctx.clip();
  const grad = ctx.createLinearGradient(0, -h * 0.3, 0, h * 0.04);
  grad.addColorStop(0, face.wet ? '#b8d4e8' : '#f7e3c0');
  grad.addColorStop(1, face.wet ? '#5a7ab8' : '#e8b880');
  ctx.fillStyle = grad; ctx.fillRect(-w * 0.42, -h * 0.3, w * 0.84, h * 0.34);
  ctx.translate(0, -h * 0.13); ctx.scale(w / 150, w / 150);
  drawMotif(ctx, face.art, face.wet);
  ctx.restore();
  rr(ctx, -w * 0.42, -h * 0.30, w * 0.84, h * 0.34, 8);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  // type + rarity ribbon
  txt(ctx, face.type.toUpperCase() + ' · ' + face.rarity.toUpperCase(), 0, h * 0.085, w * 0.072,
    TYPE_COLORS[face.type], 'center');
  // rules text
  wrap(ctx, face.text, 0, h * 0.17, w * 0.84, w * 0.115, Math.max(11, w * 0.088), INK);
  if (inst.flipped) txt(ctx, '— folded side —', 0, h * 0.44, w * 0.07, VERM, 'center');
  // cost orb with tide movement
  const cx = -w / 2 + w * 0.13, cy = -h / 2 + h * 0.085, cr = w * 0.115;
  const moved = costInfo ? costInfo.moved : 'same';
  ctx.fillStyle = moved === 'down' ? '#2e9e4f' : moved === 'up' ? '#c73e2c' : INK;
  ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
  txt(ctx, costInfo ? String(costInfo.cost) : String(face.cost), cx, cy + 1, cr * 1.25, '#fff', 'center');
  if (costInfo && moved !== 'same') {
    txt(ctx, moved === 'down' ? '▼' : '▲', cx + cr * 0.95, cy - cr * 0.55, cr * 0.85,
      moved === 'down' ? '#2e9e4f' : '#c73e2c', 'center');
    // struck printed cost
    txt(ctx, String(costInfo.printed), cx + cr * 1.05, cy + cr * 0.75, cr * 0.8, '#5a5240', 'center');
    ctx.strokeStyle = VERM; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + cr * 0.65, cy + cr * 0.95); ctx.lineTo(cx + cr * 1.45, cy + cr * 0.55); ctx.stroke();
  }
  // WET droplet / DRY sun tag
  const tx = w / 2 - w * 0.11, ty = -h / 2 + h * 0.085;
  if (face.wet) {
    ctx.fillStyle = '#2c4a8c';
    ctx.beginPath(); ctx.moveTo(tx, ty - 11); ctx.quadraticCurveTo(tx + 9, ty + 4, tx, ty + 10);
    ctx.quadraticCurveTo(tx - 9, ty + 4, tx, ty - 11); ctx.fill();
    txt(ctx, 'WET', tx, ty + 20, 9, '#2c4a8c', 'center');
  } else {
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(tx, ty, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = VERM; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(tx + Math.cos(a) * 10, ty + Math.sin(a) * 10);
      ctx.lineTo(tx + Math.cos(a) * 14, ty + Math.sin(a) * 14); ctx.stroke();
    }
    txt(ctx, 'DRY', tx, ty + 20, 9, '#a83224', 'center');
  }
  // dog-ear FOLD corner
  poly(ctx, [[w / 2 - 26, h / 2], [w / 2, h / 2 - 26], [w / 2, h / 2]], '#d8cdb2', INK, 1.5);
  poly(ctx, [[w / 2 - 26, h / 2], [w / 2, h / 2 - 26], [w / 2 - 26, h / 2 - 26]], '#fffaf0', INK, 1.5);
  txt(ctx, 'FOLD ⇄', w / 2 - 30, h / 2 - 9, 10, VERM, 'right');
  if (opts.dim) { rr(ctx, -w / 2, -h / 2, w, h, 12); ctx.fillStyle = 'rgba(22,33,62,0.45)'; ctx.fill(); }
  if (opts.keyLabel) {
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-w / 2 + 13, h / 2 - 13, 11, 0, Math.PI * 2); ctx.fill();
    txt(ctx, opts.keyLabel, -w / 2 + 13, h / 2 - 12, 13, BONE, 'center');
  }
  ctx.restore();
  return { x: x - w / 2, y: y - h / 2, w, h };
}
