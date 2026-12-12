// Origami enemy painters: layered flat polygons, crease lines, shading, eyes,
// weapons, ground shadows. 12 body plans cover 18 foes via palette + accessories.
// Local coords: ground at (0,0), facing LEFT toward the hero, ~190px tall at scale 1.
import { poly, crease, groundShadow, txt, rr, INK, BONE, VERM, GOLD } from './render-paper.js';

function eye(ctx, x, y, r = 4, color = INK) {
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x - r * 0.4, y, r, 0, Math.PI * 2); ctx.fill();
}
const PAINTERS = {
  frog(ctx, [main, dark, light], t) {
    poly(ctx, [[-52, -8], [-66, -66], [-30, -104], [38, -104], [66, -60], [56, -8]], main, INK, 2.5);
    poly(ctx, [[-30, -104], [38, -104], [10, -52]], dark);
    poly(ctx, [[-40, -40], [30, -44], [44, -8], [-30, -8]], light); // belly
    crease(ctx, -30, -104, 10, -52); crease(ctx, 38, -104, 10, -52);
    // hind legs folded
    poly(ctx, [[-56, -10], [-88, -34], [-60, -52], [-40, -26]], dark, INK, 2);
    poly(ctx, [[52, -10], [84, -30], [58, -50], [38, -24]], dark, INK, 2);
    // eye stalks
    for (const ex of [-26, 24]) {
      ctx.strokeStyle = dark; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(ex, -100); ctx.lineTo(ex - 4, -126); ctx.stroke();
      ctx.fillStyle = light; ctx.beginPath(); ctx.arc(ex - 5, -132, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      eye(ctx, ex - 8, -132, 5);
    }
    // wide mouth + tongue
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-4, -66, 34, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    const tongue = 26 + Math.sin(t * 2.4) * 12;
    ctx.strokeStyle = VERM; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, -58); ctx.quadraticCurveTo(-34 - tongue, -52, -40 - tongue * 1.7, -66); ctx.stroke();
    ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(-42 - tongue * 1.7, -67, 6, 0, Math.PI * 2); ctx.fill();
    // spots
    ctx.fillStyle = dark;
    for (const [sx, sy, r] of [[-44, -84, 7], [30, -88, 6], [48, -64, 5], [-52, -52, 5]]) {
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
  },
  tiger(ctx, [main, dark, light], t) {
    const crouch = Math.sin(t * 1.8) * 3;
    poly(ctx, [[-70, -34 + crouch], [-40, -96 + crouch], [44, -100 + crouch], [78, -58], [66, -22], [-30, -16]], main, INK, 2.5);
    poly(ctx, [[-40, -96 + crouch], [44, -100 + crouch], [6, -58]], dark);
    crease(ctx, -40, -96 + crouch, 6, -58); crease(ctx, 44, -100 + crouch, 6, -58);
    // stripes
    ctx.strokeStyle = light; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(-34 + i * 24, -92 + crouch); ctx.lineTo(-24 + i * 24, -52); ctx.stroke();
    }
    // head
    poly(ctx, [[-96, -66], [-78, -118], [-34, -124], [-18, -82], [-34, -44], [-78, -40]], main, INK, 2.5);
    poly(ctx, [[-82, -116], [-92, -142], [-64, -128]], dark, INK, 2); // ear
    poly(ctx, [[-44, -122], [-40, -148], [-20, -124]], dark, INK, 2);
    poly(ctx, [[-96, -66], [-70, -44], [-40, -50], [-58, -76]], light); // muzzle
    eye(ctx, -70, -92, 4.5, VERM); eye(ctx, -40, -94, 4.5, VERM);
    // fangs
    poly(ctx, [[-88, -56], [-80, -56], [-84, -38]], '#fff', INK, 1.5);
    poly(ctx, [[-62, -52], [-54, -52], [-58, -36]], '#fff', INK, 1.5);
    ctx.fillStyle = VERM; poly(ctx, [[-98, -74], [-86, -70], [-96, -62]], VERM);
    // legs + claws
    for (const lx of [-56, -18, 34, 62]) {
      poly(ctx, [[lx - 10, -30], [lx + 12, -30], [lx + 14, -2], [lx - 12, -2]], dark, INK, 2);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(lx + k * 8, -3); ctx.lineTo(lx + k * 8 - 6, 2); ctx.stroke(); }
    }
    // tail with tuft
    ctx.strokeStyle = main; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(72, -52); ctx.quadraticCurveTo(118, -70, 112, -122 + Math.sin(t * 2.6) * 8); ctx.stroke();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(112, -126 + Math.sin(t * 2.6) * 8, 11, 0, Math.PI * 2); ctx.fill();
  },
  lantern(ctx, [main, dark, light], t) {
    const bob = Math.sin(t * 2.2) * 8;
    ctx.translate(0, bob - 26);
    const glow = ctx.createRadialGradient(0, -70, 6, 0, -70, 110);
    glow.addColorStop(0, 'rgba(242,193,78,0.5)'); glow.addColorStop(1, 'rgba(242,193,78,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -70, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = main;
    ctx.beginPath(); ctx.ellipse(0, -70, 52, 66, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = 2;
    for (const k of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) {
      ctx.beginPath(); ctx.ellipse(0, -70, Math.abs(k) * 66 + 3, 66, 0, 0, Math.PI * 2); ctx.stroke();
    }
    poly(ctx, [[-24, -136], [24, -136], [18, -148], [-18, -148]], dark, INK, 2);
    poly(ctx, [[-20, -6], [20, -6], [14, 4], [-14, 4]], dark, INK, 2);
    // ghost face: hollow eyes + wail mouth
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(-18, -84, 7, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16, -84, 7, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-2, -48, 10, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.arc(-20, -88, 2.5, 0, Math.PI * 2); ctx.fill();
    // paper streamers
    ctx.strokeStyle = light; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 12, 2);
      ctx.quadraticCurveTo(i * 14 + Math.sin(t * 3 + i) * 7, 26, i * 12 + Math.sin(t * 3 + i + 1) * 10, 48);
      ctx.stroke();
    }
    // little arms
    ctx.strokeStyle = dark; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-48, -70); ctx.quadraticCurveTo(-76, -58, -84, -80 + Math.sin(t * 3) * 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, -70); ctx.quadraticCurveTo(74, -80, 82, -58); ctx.stroke();
  },
  kite(ctx, [main, dark, light], t) {
    const bob = Math.sin(t * 2.6) * 6;
    ctx.translate(0, bob - 34);
    const flap = Math.sin(t * 5) * 12;
    poly(ctx, [[0, -84], [86, -128 - flap], [52, -64], [10, -58]], dark, INK, 2); // far wing
    poly(ctx, [[-58, -44], [-6, -96], [44, -70], [30, -30], [-24, -22]], main, INK, 2.5); // body
    poly(ctx, [[-6, -96], [44, -70], [4, -58]], light);
    crease(ctx, -6, -96, 4, -58);
    poly(ctx, [[-2, -80], [-88, -140 - flap], [-30, -66], [16, -58]], main, INK, 2.5); // near wing
    poly(ctx, [[-2, -80], [-88, -140 - flap], [-24, -84]], light);
    // head + beak + crest
    poly(ctx, [[-52, -72], [-84, -96], [-94, -76], [-66, -52]], light, INK, 2);
    poly(ctx, [[-92, -84], [-126, -74], [-92, -66]], GOLD, INK, 2);
    poly(ctx, [[-78, -94], [-88, -118], [-62, -100]], VERM, INK, 2);
    eye(ctx, -76, -82, 4, VERM);
    // bow + arrow
    ctx.strokeStyle = dark; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-52, -34, 34, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-70, -62); ctx.lineTo(-70, -8); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-40, -36); ctx.lineTo(-96, -36); ctx.stroke();
    poly(ctx, [[-96, -41], [-112, -36], [-96, -31]], '#fff', INK, 1.5);
    // kite tail ribbons
    ctx.strokeStyle = VERM; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(34, -36); ctx.quadraticCurveTo(70, -14, 62, 22 + Math.sin(t * 3) * 6); ctx.stroke();
    for (let i = 0; i < 3; i++) poly(ctx, [[58 + i * 4, -8 + i * 14], [74 + i * 4, -2 + i * 14], [58 + i * 4, 4 + i * 14]], i % 2 ? GOLD : TEAL2);
  },
  ship(ctx, [main, dark, light], t) {
    const bob = Math.sin(t * 1.4) * 4;
    ctx.translate(0, bob);
    // hull: folded paper boat grown monstrous
    poly(ctx, [[-104, -46], [104, -46], [66, -2], [-58, -2]], main, INK, 2.5);
    poly(ctx, [[-104, -46], [0, -46], [-58, -2]], dark);
    poly(ctx, [[0, -46], [104, -46], [66, -2]], '#00000022');
    crease(ctx, 0, -46, -58, -2); crease(ctx, 0, -46, 66, -2);
    // prow dragon head
    poly(ctx, [[-104, -46], [-138, -88], [-104, -96], [-78, -60]], main, INK, 2.5);
    poly(ctx, [[-132, -92], [-150, -70], [-124, -66]], light, INK, 2); // jaw
    poly(ctx, [[-112, -96], [-104, -124], [-88, -98]], GOLD, INK, 2); // horn
    eye(ctx, -112, -84, 5, VERM);
    poly(ctx, [[-138, -76], [-128, -76], [-134, -58]], '#fff', INK, 1.5);
    // cabin + masts + sails
    poly(ctx, [[-30, -46], [-30, -84], [34, -84], [34, -46]], dark, INK, 2);
    ctx.fillStyle = light;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-14 + i * 18, -64, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-52, -46); ctx.lineTo(-52, -158); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, -46); ctx.lineTo(48, -140); ctx.stroke();
    poly(ctx, [[-52, -158], [-52, -92], [-104, -92]], BONE, INK, 2.5);
    poly(ctx, [[-52, -158], [-52, -92], [-8, -92]], '#e6dcc2', INK, 2);
    poly(ctx, [[48, -140], [48, -86], [96, -86]], BONE, INK, 2.5);
    // vermilion seal on sail
    ctx.fillStyle = VERM; rr(ctx, -66, -132, 28, 28, 4); ctx.fill();
    txt(ctx, '戦', -52, -117, 19, BONE, 'center');
    // cannons
    ctx.fillStyle = INK;
    for (let i = 0; i < 4; i++) ctx.fillRect(-76 + i * 40, -38, 26, 9);
    // flag
    poly(ctx, [[-52, -158], [-16, -150 + Math.sin(t * 4) * 3], [-52, -140]], VERM, INK, 1.5);
  },
  squid(ctx, [main, dark, light], t) {
    const bob = Math.sin(t * 2) * 6;
    ctx.translate(0, bob - 18);
    // mantle
    poly(ctx, [[-46, -52], [-30, -142], [6, -168], [42, -138], [48, -52], [0, -34]], main, INK, 2.5);
    poly(ctx, [[6, -168], [42, -138], [48, -52], [8, -70]], dark);
    crease(ctx, 6, -168, 8, -70); crease(ctx, -30, -142, 8, -70);
    // fins
    poly(ctx, [[-34, -128], [-78, -156], [-52, -104]], light, INK, 2);
    poly(ctx, [[40, -124], [80, -148], [56, -100]], light, INK, 2);
    // spots
    ctx.fillStyle = light;
    for (const [sx, sy, r] of [[-18, -120, 6], [16, -104, 5], [-8, -84, 4], [24, -132, 4]]) {
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
    eye(ctx, -24, -64, 6, VERM); eye(ctx, 24, -64, 6, VERM);
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -44, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); // frown
    // tentacles
    for (let i = 0; i < 6; i++) {
      const tx = -42 + i * 17, sway = Math.sin(t * 3 + i * 1.3) * 12;
      ctx.strokeStyle = i % 2 ? dark : main; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, -38);
      ctx.quadraticCurveTo(tx + sway, -6, tx + sway * 1.8 - 8, 26 + (i % 3) * 8);
      ctx.stroke();
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.arc(tx + sway * 0.7, -14, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    // ink drop held
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.moveTo(-72, -66); ctx.quadraticCurveTo(-88, -38, -72, -30);
    ctx.quadraticCurveTo(-56, -38, -72, -66); ctx.fill();
  },
  twins(ctx, [main, dark, light], t) {
    for (const [ox, flip] of [[-38, 1], [38, -1]]) {
      ctx.save(); ctx.translate(ox, Math.sin(t * 2.4 + ox) * 4); ctx.scale(flip, 1);
      // scissor blade body
      poly(ctx, [[0, -150], [16, -60], [4, -6], [-14, -60]], main, INK, 2.5);
      poly(ctx, [[0, -150], [16, -60], [0, -70]], light);
      crease(ctx, 0, -150, 0, -70);
      // handle rings
      ctx.strokeStyle = dark; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(-16, -2, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(18, -2, 14, 0, Math.PI * 2); ctx.stroke();
      // pivot screw + face
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -62, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      eye(ctx, -6, -104, 4, VERM);
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(2, -86, 9, Math.PI * 0.1, Math.PI * 0.7); ctx.stroke();
      // red ribbon
      poly(ctx, [[0, -62], [-30, -48 + Math.sin(t * 4) * 4], [-6, -40]], light, INK, 1.5);
      ctx.restore();
    }
  },
  human(ctx, [main, dark, light], t, id) {
    const bob = Math.sin(t * 1.6) * 3;
    ctx.translate(0, bob);
    // robe: folded trapezoid with layered panels
    poly(ctx, [[-34, -108], [34, -108], [52, -2], [-52, -2]], main, INK, 2.5);
    poly(ctx, [[-34, -108], [0, -108], [-14, -2], [-52, -2]], dark);
    poly(ctx, [[0, -108], [34, -108], [52, -2], [18, -2]], '#00000018');
    crease(ctx, 0, -108, -14, -2); crease(ctx, -34, -108, 18, -2);
    // sash + seal
    ctx.fillStyle = GOLD; ctx.fillRect(-40, -64, 80, 11);
    ctx.fillStyle = VERM; rr(ctx, -13, -92, 26, 26, 4); ctx.fill();
    txt(ctx, id === 'drowned-cartographer' ? '図' : id === 'admiral-fold' ? '将' : '印', 0, -78, 17, BONE, 'center');
    // sleeves / arms
    poly(ctx, [[-32, -104], [-72, -66], [-52, -44], [-26, -72]], dark, INK, 2);
    poly(ctx, [[32, -104], [70, -78], [54, -52], [26, -74]], dark, INK, 2);
    ctx.fillStyle = BONE;
    ctx.beginPath(); ctx.arc(-58, -50, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(58, -58, 8, 0, Math.PI * 2); ctx.fill();
    // head
    ctx.fillStyle = BONE; ctx.beginPath(); ctx.arc(0, -132, 25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    eye(ctx, -9, -134, 3.6, VERM); eye(ctx, 10, -134, 3.6, VERM);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -118, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    if (id === 'drowned-cartographer') {
      // wide drowned hat + map scroll + dripping beard
      poly(ctx, [[-58, -148], [58, -148], [26, -172], [-26, -172]], dark, INK, 2.5);
      ctx.strokeStyle = light; ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 10, -116); ctx.lineTo(i * 12, -84 + Math.sin(t * 3 + i) * 4); ctx.stroke(); }
      poly(ctx, [[44, -96], [96, -110], [100, -64], [50, -52]], BONE, INK, 2);
      ctx.strokeStyle = TEAL2; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(56, -88); ctx.quadraticCurveTo(72, -100, 88, -82); ctx.stroke();
      ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(84, -70, 5, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'wet-nurse') {
      poly(ctx, [[-30, -146], [30, -146], [18, -168], [-18, -168]], light, INK, 2);
      ctx.fillStyle = VERM; ctx.fillRect(-4, -164, 8, 16); ctx.fillRect(-8, -160, 16, 8);
      // ink bottle cradled
      poly(ctx, [[-64, -72], [-38, -72], [-42, -38], [-60, -38]], INK, GOLD, 2);
      ctx.fillStyle = light; ctx.beginPath(); ctx.arc(-51, -56, 6, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'admiral-fold') {
      poly(ctx, [[-34, -146], [34, -146], [26, -166], [-26, -166]], dark, INK, 2);
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -156, 7, 0, Math.PI * 2); ctx.fill();
      // paper sword
      poly(ctx, [[58, -58], [108, -118], [116, -110], [68, -48]], '#e8eef8', INK, 2);
      ctx.fillStyle = GOLD; ctx.fillRect(50, -62, 18, 7);
    } else { // stamp collector: top hat + stamp album
      poly(ctx, [[-20, -150], [20, -150], [16, -186], [-16, -186]], dark, INK, 2.5);
      ctx.fillStyle = GOLD; ctx.fillRect(-20, -158, 40, 7);
      poly(ctx, [[-96, -88], [-52, -96], [-48, -52], [-92, -44]], BONE, INK, 2);
      ctx.fillStyle = VERM; rr(ctx, -84, -86, 18, 18, 3); ctx.fill();
      ctx.fillStyle = TEAL2; rr(ctx, -62, -80, 14, 14, 3); ctx.fill();
    }
  },
  samurai(ctx, [main, dark, light], t) {
    PAINTERS.human(ctx, [main, dark, light], t, 'samurai');
    // horned helmet
    poly(ctx, [[-30, -146], [30, -146], [20, -168], [-20, -168]], dark, INK, 2.5);
    poly(ctx, [[-26, -162], [-58, -196], [-38, -150]], GOLD, INK, 2);
    poly(ctx, [[26, -162], [58, -196], [38, -150]], GOLD, INK, 2);
    ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(0, -158, 8, 0, Math.PI * 2); ctx.fill();
    // katana raised
    poly(ctx, [[56, -64], [6, -150], [16, -156], [68, -74]], '#e8eef8', INK, 2);
    ctx.fillStyle = INK; ctx.fillRect(52, -70, 20, 8);
    // shoulder guards
    poly(ctx, [[-52, -112], [-24, -118], [-28, -88], [-56, -84]], dark, INK, 2);
    poly(ctx, [[52, -112], [24, -118], [28, -88], [56, -84]], dark, INK, 2);
  },
  leviathan(ctx, [main, dark, light], t) {
    // serpentine folded body arcs
    for (let i = 0; i < 4; i++) {
      const cx = 66 - i * 46, cy = -34 - Math.sin(t * 1.8 + i * 1.2) * 14 - (i === 3 ? 46 : 0);
      const r = 40 - i * 4;
      ctx.fillStyle = i % 2 ? dark : main;
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      poly(ctx, [[cx - 8, cy - r + 4], [cx + 4, cy - r - 22], [cx + 16, cy - r + 6]], light, INK, 2); // fin
      crease(ctx, cx - r * 0.6, cy - 6, cx, cy - r * 0.7);
    }
    // head
    const hx = -86, hy = -104 + Math.sin(t * 1.8 + 3.6) * 10;
    poly(ctx, [[hx + 34, hy - 30], [hx - 26, hy - 22], [hx - 44, hy + 8], [hx - 6, hy + 30], [hx + 38, hy + 22]], main, INK, 2.5);
    poly(ctx, [[hx - 44, hy + 8], [hx - 6, hy + 30], [hx - 20, hy + 4]], light);
    poly(ctx, [[hx + 20, hy - 28], [hx + 34, hy - 62], [hx + 44, hy - 24]], GOLD, INK, 2); // horn
    eye(ctx, hx - 14, hy - 8, 5.5, VERM);
    for (let i = 0; i < 4; i++) poly(ctx, [[hx - 38 + i * 13, hy + 12], [hx - 30 + i * 13, hy + 12], [hx - 34 + i * 13, hy + 28]], '#fff', INK, 1.5);
    // whiskers
    ctx.strokeStyle = light; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - 40, hy); ctx.quadraticCurveTo(hx - 78, hy - 8, hx - 92, hy + 14 + Math.sin(t * 3) * 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx - 36, hy + 14); ctx.quadraticCurveTo(hx - 70, hy + 26, hx - 80, hy + 44); ctx.stroke();
  },
  ashcrane(ctx, [main, dark, light], t) { craneVariant(ctx, main, dark, light, t, true); },
  mirrorcrane(ctx, [main, dark, light], t) { craneVariant(ctx, main, dark, light, t, false); },
  press(ctx, [main, dark, light], t) {
    const pressY = -118 + Math.abs(Math.sin(t * 1.5)) * 26;
    // frame pillars
    ctx.fillStyle = dark; ctx.fillRect(-84, -176, 18, 176); ctx.fillRect(66, -176, 18, 176);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.strokeRect(-84, -176, 18, 176); ctx.strokeRect(66, -176, 18, 176);
    ctx.fillStyle = main; ctx.fillRect(-96, -196, 192, 26);
    ctx.strokeRect(-96, -196, 192, 26);
    // screws
    ctx.fillStyle = GOLD;
    for (const sx of [-76, 76]) { ctx.beginPath(); ctx.arc(sx, -183, 7, 0, Math.PI * 2); ctx.fill(); }
    // the pressing plate with a face
    ctx.fillStyle = main; ctx.fillRect(-70, pressY, 140, 34);
    ctx.strokeRect(-70, pressY, 140, 34);
    ctx.fillStyle = light; ctx.fillRect(-70, pressY + 26, 140, 8);
    eye(ctx, -30, pressY + 15, 5, VERM); eye(ctx, 30, pressY + 15, 5, VERM);
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-16, pressY + 24); ctx.lineTo(16, pressY + 24); ctx.stroke();
    // steam
    ctx.strokeStyle = 'rgba(244,236,216,0.7)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-44 + i * 44, pressY - 6);
      ctx.quadraticCurveTo(-52 + i * 44, pressY - 30, -40 + i * 44 + Math.sin(t * 4 + i) * 6, pressY - 52);
      ctx.stroke();
    }
    // flattened paper victim + board
    ctx.fillStyle = dark; ctx.fillRect(-96, -16, 192, 16);
    poly(ctx, [[-40, -16], [0, -30], [44, -16]], BONE, INK, 2);
    txt(ctx, '平', 0, -20, 15, VERM, 'center');
    // crank wheel
    ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(104, -150, 24, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = t * 1.5 + i * Math.PI * 2 / 3;
      ctx.beginPath(); ctx.moveTo(104, -150); ctx.lineTo(104 + Math.cos(a) * 24, -150 + Math.sin(a) * 24); ctx.stroke();
    }
  },
};
const TEAL2 = '#2e7d74';
function craneVariant(ctx, main, dark, light, t, ash) {
  const bob = Math.sin(t * 2.2) * 5;
  ctx.translate(0, bob);
  const flap = Math.sin(t * 3.4) * 10;
  // wings spread wide, mirrored menace
  poly(ctx, [[6, -92], [110, -168 - flap], [58, -68], [16, -62]], dark, INK, 2.5);
  poly(ctx, [[-2, -86], [-108, -158 - flap], [-52, -62], [8, -58]], main, INK, 2.5);
  poly(ctx, [[-2, -86], [-108, -158 - flap], [-30, -92]], light);
  crease(ctx, -2, -86, -30, -92); crease(ctx, 6, -92, 58, -68);
  // body
  poly(ctx, [[-40, -30], [4, -100], [48, -62], [30, -14], [-14, -6]], main, INK, 2.5);
  poly(ctx, [[4, -100], [48, -62], [6, -48]], dark);
  crease(ctx, 4, -100, 6, -48);
  // tail streamers
  poly(ctx, [[32, -40], [104, -18], [40, -14]], dark, INK, 2);
  // neck + head facing hero
  poly(ctx, [[-30, -74], [-76, -132], [-62, -142], [-14, -66]], main, INK, 2.5);
  poly(ctx, [[-78, -140], [-108, -128], [-88, -112], [-70, -122]], light, INK, 2);
  poly(ctx, [[-104, -130], [-144, -118], [-106, -114]], ash ? light : GOLD, INK, 2);
  eye(ctx, -88, -128, 4, VERM);
  ctx.fillStyle = ash ? light : VERM;
  ctx.beginPath(); ctx.arc(-80, -140, 7, 0, Math.PI * 2); ctx.fill();
  if (ash) { // ember cracks + smoke
    ctx.strokeStyle = light; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-20, -70); ctx.lineTo(-4, -52); ctx.lineTo(-16, -36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -80); ctx.lineTo(24, -58); ctx.stroke();
    ctx.fillStyle = 'rgba(90,90,102,0.5)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-60 + i * 30, -168 - i * 12 + Math.sin(t * 2 + i) * 4, 10 + i * 3, 0, Math.PI * 2); ctx.fill(); }
  } else { // mirror sheen
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    poly(ctx, [[-70, -140], [-34, -96], [-52, -88], [-84, -124]], 'rgba(255,255,255,0.5)');
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(2, -64, 30, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(-10, 2); ctx.moveTo(14, -10); ctx.lineTo(22, 0); ctx.stroke();
}
export function drawEnemySprite(ctx, en, x, y, t) {
  const s = en.def.scale;
  groundShadow(ctx, x, y + 8, 86 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const flash = en.flash && performance.now() - en.flash < 160;
  PAINTERS[en.def.kind](ctx, en.def.palette, t, en.def.id);
  if (flash) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255,80,60,0.45)';
    ctx.fillRect(-170, -230, 340, 240);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}
