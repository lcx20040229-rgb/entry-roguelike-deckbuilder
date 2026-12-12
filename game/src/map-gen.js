// map-gen.js — the road of rooms: eight floors of branching nodes that all
// funnel into one boss room, so the map always shows a run that can end.
export const ROOM_ICON = { battle: '⚔', elite: '♛', event: '?', rest: '♨', shop: '◉', boss: '❄', start: '⌂' };
export const ROOM_NAME = {
  battle: 'Battle', elite: 'Elite', event: 'Event', rest: 'Hearth Rest',
  shop: 'Cinder Shop', boss: 'THE LONG WINTER', start: 'The Furnace Door',
};

export function generateMap(rng) {
  const floors = 8;
  const nodes = [];
  const byId = new Map();
  const add = (floor, col, type) => {
    const node = { id: nodes.length, floor, col, type, next: [], visited: false };
    nodes.push(node); byId.set(node.id, node); return node;
  };
  const start = add(-1, 1.5, 'start');
  const rows = [];
  for (let floor = 0; floor < floors; floor++) {
    const width = floor === floors - 1 ? 2 : 3 + Math.floor(rng() * 2);
    const row = [];
    for (let col = 0; col < width; col++) {
      let type = 'battle';
      const roll = rng();
      if (floor === 2 || floor === 5) type = roll < 0.5 ? 'elite' : 'battle';
      else if (floor === 3) type = roll < 0.45 ? 'event' : roll < 0.7 ? 'shop' : 'battle';
      else if (floor === floors - 1) type = col === 0 ? 'rest' : 'shop';
      else if (roll < 0.14) type = 'event';
      else if (roll < 0.24) type = 'rest';
      else if (roll < 0.32) type = 'shop';
      row.push(add(floor, col + (4 - width) / 2, type));
    }
    rows.push(row);
  }
  const boss = add(floors, 1.5, 'boss');
  const link = (from, to) => { if (!from.next.includes(to.id)) from.next.push(to.id); };
  for (const node of rows[0]) link(start, node);
  for (let floor = 0; floor < floors - 1; floor++) {
    for (const node of rows[floor]) {
      const sorted = rows[floor + 1].slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      link(node, sorted[0]);
      if (sorted[1] && rng() < 0.9) link(node, sorted[1]);
    }
    for (const target of rows[floor + 1]) {
      if (!rows[floor].some((n) => n.next.includes(target.id))) {
        const nearest = rows[floor].slice().sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        link(nearest, target);
      }
    }
  }
  for (const node of rows[floors - 1]) link(node, boss);
  return { nodes, byId, startId: start.id, bossId: boss.id, floors };
}

export function reachableFrom(map, currentId) {
  const current = map.byId.get(currentId);
  return current ? current.next.map((id) => map.byId.get(id)) : [];
}
