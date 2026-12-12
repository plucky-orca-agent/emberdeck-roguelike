// Branching spire map: 13 floors of choices, then the boss. Every node has
// at least one path in and one path out, so a route to the top always exists.

export const MAP_FLOORS = 13; // regular floors; floor 14 is the boss

const NODE_META = {
  battle: { label: 'Battle', glyph: 'sword' },
  elite: { label: 'Elite', glyph: 'skull' },
  rest: { label: 'Rest Site', glyph: 'campfire' },
  shop: { label: 'Shop', glyph: 'coin' },
  event: { label: 'Unknown', glyph: 'question' },
  boss: { label: 'The Hollow Sovereign', glyph: 'crown' },
};
export { NODE_META };

function nodeTypeFor(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === MAP_FLOORS) return 'rest'; // breather before the boss
  if (floor === MAP_FLOORS - 1) return rng.weighted([['elite', 30], ['battle', 45], ['shop', 25]]);
  return rng.weighted([
    ['battle', 46], ['event', 16], ['elite', 12], ['rest', 13], ['shop', 13],
  ]);
}

export function generateMap(rng) {
  const rows = [];
  for (let floor = 1; floor <= MAP_FLOORS; floor++) {
    const count = floor === 1 ? 3 : rng.int(3, 4);
    const columns = rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, count).sort((a, b) => a - b);
    rows.push(columns.map((col, i) => ({
      id: `f${floor}-${i}`, floor, col,
      type: nodeTypeFor(rng, floor),
      next: [], visited: false,
    })));
  }
  // Guarantee a shop and a rest site in the middle stretch.
  const mid = rows.slice(4, 9).flat();
  if (!mid.some((n) => n.type === 'shop')) rng.pick(mid).type = 'shop';
  if (!mid.some((n) => n.type === 'rest')) rng.pick(mid.filter((n) => n.type !== 'shop')).type = 'rest';

  for (let f = 0; f < rows.length - 1; f++) {
    const here = rows[f];
    const above = rows[f + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const boss = { id: 'boss', floor: MAP_FLOORS + 1, col: 2.5, type: 'boss', next: [], visited: false };
  for (const node of rows[rows.length - 1]) node.next = ['boss'];
  return { rows, boss, byId: Object.fromEntries([...rows.flat(), boss].map((n) => [n.id, n])) };
}

// Nodes the player may move to: floor 1 at the start, else the current
// node's outgoing edges.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0];
  return map.byId[currentId].next.map((id) => map.byId[id]);
}
