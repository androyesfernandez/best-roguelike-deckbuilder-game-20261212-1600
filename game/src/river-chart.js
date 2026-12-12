// The River Chart: a branching node map per act — fight / elite / Torn Letter event /
// Stationer's Stall shop / Ironing Board rest — crowned by a boss under a torii gate.
// The taken path is inked in vermilion; reachable nodes pulse gold.
export const ROWS = 15, LANES = 5;
export const NODE_META = {
  fight: { icon: '⚔', label: 'Fight', color: '#c73e2c' },
  elite: { icon: '☠', label: 'Elite — Seal reward', color: '#7e2418' },
  event: { icon: '?', label: 'Torn Letter', color: '#6b4a8c' },
  shop: { icon: '🏮', label: "Stationer's Stall", color: '#d9a441' },
  rest: { icon: '🔥', label: 'Ironing Board — heal / upgrade', color: '#2e7d74' },
  boss: { icon: '👑', label: 'Boss — the run ends here', color: '#16213e' },
};
export function genChart(act, rng) {
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    const lanes = rng.shuffle([0, 1, 2, 3, 4]).slice(0, r === 0 ? 3 : rng.int(3, 4)).sort();
    const nodes = lanes.map((lane) => {
      let type;
      if (r === 0) type = 'fight';
      else if (r === ROWS - 1) type = 'rest';
      else if (r === 7) type = rng.weighted([['rest', 3], ['shop', 2], ['event', 2]]);
      else type = rng.weighted([['fight', 46], ['elite', 13], ['event', 17], ['shop', 10], ['rest', 14]]);
      if (r < 4 && type === 'elite') type = 'fight';
      return { id: act + '-' + r + '-' + lane, row: r, lane, type, next: [], x: 0, y: 0 };
    });
    rows.push(nodes);
  }
  for (let r = 0; r < ROWS - 1; r++) {
    for (const node of rows[r]) {
      const cands = rows[r + 1].filter((n) => Math.abs(n.lane - node.lane) <= 1);
      const pool = cands.length ? cands : rows[r + 1];
      const picks = rng.shuffle(pool).slice(0, Math.min(pool.length, rng.int(1, 2)));
      node.next = picks.map((n) => n.id);
    }
    // guarantee every next-row node is reachable from somewhere
    for (const n of rows[r + 1]) {
      if (!rows[r].some((p) => p.next.includes(n.id))) {
        const nearest = rows[r].slice().sort((a, b) => Math.abs(a.lane - n.lane) - Math.abs(b.lane - n.lane))[0];
        nearest.next.push(n.id);
      }
    }
  }
  const boss = { id: act + '-boss', row: ROWS, lane: 2, type: 'boss', next: [], x: 0, y: 0 };
  for (const n of rows[ROWS - 1]) n.next = [boss.id];
  const all = [...rows.flat(), boss];
  return { act, rows, boss, byId: Object.fromEntries(all.map((n) => [n.id, n])) };
}
export function reachableNodes(G) {
  if (!G.current) return G.chart.rows[0];
  const cur = G.chart.byId[G.current];
  return cur ? cur.next.map((id) => G.chart.byId[id]).filter(Boolean) : [];
}
export function chartLayout(chart, box) {
  // box: {x,y,w,h} — boss at top, row 0 at bottom.
  for (const row of chart.rows) for (const n of row) {
    n.x = box.x + (n.lane + 0.5) * (box.w / LANES);
    n.y = box.y + box.h - ((n.row + 0.6) / (ROWS + 1)) * box.h;
  }
  chart.boss.x = box.x + box.w / 2;
  chart.boss.y = box.y + 26;
  return chart;
}
