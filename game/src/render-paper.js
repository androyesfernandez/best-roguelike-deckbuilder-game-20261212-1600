// Paper-cut rendering: layered torn-edge mountains, woodblock wave scallops,
// hanging lanterns, spiral clouds — flat polygons + crease lines, 3 act palettes.
// Bone paper (#F4ECD8) on deep indigo (#16213E), vermilion (#C73E2C), gold (#D9A441).
export const INK = '#16213e', BONE = '#f4ecd8', VERM = '#c73e2c', GOLD = '#d9a441', TEAL = '#2e7d74';
export const PALETTES = {
  1: { sky: ['#a8d8c8', '#f4ecd8'], far: '#7fb8a4', mid: '#4c8a74', near: '#2e5c4c',
       water: '#2e7d74', sun: '#c73e2c', sunCore: '#e86a3d', dark: false, name: 'Reed Delta' },
  2: { sky: ['#f2b880', '#f7e3c0'], far: '#c47a52', mid: '#8a4b3a', near: '#4a2c3a',
       water: '#3a3a6e', sun: '#c73e2c', sunCore: '#f2c14e', dark: false, name: 'Vermilion Port' },
  3: { sky: ['#0a1020', '#1d2a4d'], far: '#1d2a4d', mid: '#141f3a', near: '#0d1428',
       water: '#0a1a33', sun: '#e8eef8', sunCore: '#b8c8e8', dark: true, name: 'The Ink Deep' },
};
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function panel(ctx, x, y, w, h, fill = 'rgba(22,33,62,0.88)', stroke = GOLD, lw = 2) {
  rr(ctx, x, y, w, h, 10); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke();
}
export function txt(ctx, s, x, y, size = 16, color = BONE, align = 'left', weight = 'bold', font = 'Georgia, serif') {
  ctx.font = weight + ' ' + size + 'px ' + font;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
export function poly(ctx, pts, fill, stroke = null, lw = 2) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
export function crease(ctx, x1, y1, x2, y2, color = 'rgba(22,33,62,0.35)') {
  ctx.strokeStyle = color; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function groundShadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(10,16,32,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.16, 0, 0, Math.PI * 2); ctx.fill();
}
// Deterministic pseudo-random from an integer, for stable paper texture.
function prand(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function mountainLayer(ctx, baseY, amp, color, seed, snow) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-20, 720);
  let x = -20;
  for (let i = 0; i < 9; i++) {
    const peakX = x + 90 + prand(seed + i) * 90, peakY = baseY - amp * (0.5 + prand(seed + i * 3) * 0.8);
    ctx.lineTo(peakX - 55, baseY - amp * 0.18); ctx.lineTo(peakX, peakY); ctx.lineTo(peakX + 60, baseY - amp * 0.15);
    if (snow) { ctx.moveTo(peakX - 16, peakY + 26); ctx.lineTo(peakX, peakY); ctx.lineTo(peakX + 16, peakY + 26); ctx.lineTo(peakX + 5, peakY + 18); ctx.lineTo(peakX, peakY + 26); ctx.lineTo(peakX - 6, peakY + 17); ctx.closePath(); }
    x = peakX + 60;
  }
  ctx.lineTo(1300, 720); ctx.closePath(); ctx.fill();
  if (snow) { ctx.fillStyle = 'rgba(244,236,216,0.85)'; }
}
function waveRow(ctx, y, r, color, offset) {
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  for (let x = -r + offset; x < 1280 + r; x += r * 2) {
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.62, Math.PI, 0); ctx.stroke();
  }
}
function lantern(ctx, x, y, s, color, t, i) {
  const sway = Math.sin(t * 1.3 + i * 1.7) * 4;
  ctx.strokeStyle = 'rgba(22,33,62,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x + sway, y - 16 * s); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x + sway, y, 15 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(22,33,62,0.45)'; ctx.lineWidth = 1.5;
  for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) {
    ctx.beginPath(); ctx.ellipse(x + sway, y, Math.abs(k) * 22 * s + 2, 19 * s, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = INK; ctx.fillRect(x + sway - 7 * s, y - 22 * s, 14 * s, 5 * s);
  ctx.fillRect(x + sway - 7 * s, y + 17 * s, 14 * s, 5 * s);
  const glow = ctx.createRadialGradient(x + sway, y, 2, x + sway, y, 46 * s);
  glow.addColorStop(0, 'rgba(242,193,78,0.35)'); glow.addColorStop(1, 'rgba(242,193,78,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x + sway, y, 46 * s, 0, Math.PI * 2); ctx.fill();
}
export function drawBackground(ctx, act, t, inkLevel = 0) {
  const P = PALETTES[act];
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, P.sky[0]); sky.addColorStop(1, P.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  // sun / moon disc with ring
  const sx = 1152, sy = 118;
  ctx.fillStyle = P.sun; ctx.beginPath(); ctx.arc(sx, sy, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.sunCore; ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.sun; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(sx, sy, 54, 0, Math.PI * 2); ctx.stroke();
  if (act === 3) { // stars
    ctx.fillStyle = 'rgba(244,236,216,0.8)';
    for (let i = 0; i < 90; i++) { const x = prand(i * 7) * 1280, y = prand(i * 13) * 300; ctx.fillRect(x, y, 2, 2); }
  }
  // woodblock spiral clouds
  ctx.strokeStyle = P.dark ? 'rgba(159,216,210,0.35)' : 'rgba(244,236,216,0.75)';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const cx = 110 + i * 280 + prand(i + act) * 60, cy = 84 + (i % 2) * 46;
    ctx.beginPath(); ctx.arc(cx, cy, 26, Math.PI * 0.9, Math.PI * 2.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 24, cy + 8); ctx.lineTo(cx + 92, cy + 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 108, cy + 2, 13, Math.PI * 1.1, Math.PI * 2.6); ctx.stroke();
  }
  mountainLayer(ctx, 470, 190, P.far, act * 10 + 1, act !== 2);
  mountainLayer(ctx, 520, 150, P.mid, act * 10 + 4, false);
  // hanging lanterns
  const lanternColors = [VERM, GOLD, TEAL, VERM, GOLD, TEAL, VERM];
  for (let i = 0; i < 7; i++) lantern(ctx, 90 + i * 185, 96 + (i % 2) * 30, 0.9, lanternColors[i], t, i);
  // water / ground
  ctx.fillStyle = P.water; ctx.fillRect(0, 508, 1280, 212);
  ctx.fillStyle = 'rgba(244,236,216,0.14)'; ctx.fillRect(0, 508, 1280, 5);
  waveRow(ctx, 548, 34, P.dark ? 'rgba(159,216,210,0.4)' : 'rgba(244,236,216,0.5)', 0);
  waveRow(ctx, 600, 42, P.dark ? 'rgba(159,216,210,0.28)' : 'rgba(244,236,216,0.36)', 30);
  waveRow(ctx, 664, 52, P.dark ? 'rgba(159,216,210,0.18)' : 'rgba(244,236,216,0.24)', 10);
  // reeds at the edges
  ctx.strokeStyle = P.near; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const side = i < 13 ? 8 + i * 13 : 1280 - 8 - (i - 13) * 13;
    const h = 70 + prand(i * 3 + act) * 90, sway = Math.sin(t * 1.1 + i) * 5;
    ctx.beginPath(); ctx.moveTo(side, 560); ctx.quadraticCurveTo(side + sway, 560 - h * 0.6, side + sway * 1.6, 560 - h); ctx.stroke();
  }
  // THE INK FLOOD line: indigo water rising with the tide meter
  if (inkLevel > 0) {
    const floodY = 540 - inkLevel * 17;
    const grad = ctx.createLinearGradient(0, floodY, 0, 720);
    grad.addColorStop(0, 'rgba(35,44,92,0.55)'); grad.addColorStop(1, 'rgba(10,16,32,0.78)');
    ctx.fillStyle = grad; ctx.fillRect(0, floodY, 1280, 720 - floodY);
    ctx.strokeStyle = 'rgba(159,216,210,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const y = floodY + Math.sin(x / 46 + t * 2.2) * 4;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    waveRow(ctx, floodY + 34, 30, 'rgba(159,216,210,0.35)', (t * 14) % 60);
  }
  // vignette
  const vg = ctx.createRadialGradient(640, 350, 420, 640, 360, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,16,32,0.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 720);
}
export function drawTorii(ctx, x, y, s, color = VERM) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 62 * s, y - 66 * s, 124 * s, 12 * s);
  ctx.fillRect(x - 50 * s, y - 44 * s, 100 * s, 9 * s);
  ctx.fillRect(x - 46 * s, y - 66 * s, 11 * s, 78 * s);
  ctx.fillRect(x + 35 * s, y - 66 * s, 11 * s, 78 * s);
  ctx.fillRect(x - 4 * s, y - 54 * s, 8 * s, 20 * s);
  poly(ctx, [[x - 70 * s, y - 66 * s], [x + 70 * s, y - 66 * s], [x + 58 * s, y - 78 * s], [x - 58 * s, y - 78 * s]], color);
}
// The hero: a paper crane with a vermilion scarf, layered folded polygons.
export function drawHero(ctx, x, y, s, t) {
  const bob = Math.sin(t * 2) * 5;
  groundShadow(ctx, x, y + 6, 74 * s);
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  const flap = Math.sin(t * 3.2) * 10;
  // far wing
  poly(ctx, [[-6, -96], [-104, -150 - flap], [-58, -72], [-16, -66]], '#d8cdb2', INK, 2);
  crease(ctx, -6, -96, -58, -72);
  // tail
  poly(ctx, [[-34, -58], [-118, -34], [-44, -30]], BONE, INK, 2);
  crease(ctx, -34, -58, -44, -30);
  // body
  poly(ctx, [[-44, -34], [8, -104], [52, -66], [34, -18], [-16, -8]], BONE, INK, 2.5);
  poly(ctx, [[8, -104], [52, -66], [10, -52]], '#e6dcc2');
  crease(ctx, 8, -104, 10, -52); crease(ctx, -44, -34, 10, -52); crease(ctx, 34, -18, 10, -52);
  // near wing
  poly(ctx, [[2, -88], [-72, -176 - flap], [30, -118], [40, -74]], '#fffaf0', INK, 2.5);
  poly(ctx, [[2, -88], [-72, -176 - flap], [-6, -104]], '#e6dcc2');
  crease(ctx, 2, -88, -6, -104); crease(ctx, -6, -104, 40, -74);
  // neck + head + beak
  poly(ctx, [[40, -78], [86, -140], [98, -128], [58, -62]], BONE, INK, 2.5);
  poly(ctx, [[84, -142], [118, -130], [100, -116], [82, -126]], '#fffaf0', INK, 2);
  poly(ctx, [[114, -132], [152, -122], [116, -118]], GOLD, INK, 2);
  ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(96, -140, 7, 0, Math.PI * 2); ctx.fill(); // crown
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(102, -128, 3.6, 0, Math.PI * 2); ctx.fill(); // eye
  // vermilion scarf streaming
  const wave = Math.sin(t * 4) * 6;
  poly(ctx, [[52, -92], [6, -84 + wave], [-38, -96 + wave], [-6, -72], [46, -76]], VERM, '#7e2418', 2);
  poly(ctx, [[46, -76], [58, -62], [40, -58], [34, -72]], '#a83224');
  // legs
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-2, -10); ctx.lineTo(-6, 2); ctx.moveTo(16, -12); ctx.lineTo(24, 0); ctx.stroke();
  ctx.restore();
}
