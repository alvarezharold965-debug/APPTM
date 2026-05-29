import { STATIONS, FULL_CONNECTIONS } from '../src/data/transmilenio.ts';

const adjacency = new Map<string, any[]>();
STATIONS.forEach(s => adjacency.set(s.id, []));
FULL_CONNECTIONS.forEach(c => {
  adjacency.get(c.from)?.push(c);
  adjacency.get(c.to)?.push({ ...c, from: c.to, to: c.from });
});

const startId = '312';
const endId = '320';
const distances = new Map<string, number>();
const previous = new Map<string, string | null>();
const lastLine = new Map<string, string | null>();
const visitedNodes: string[] = [];
const queue: string[] = [];
STATIONS.forEach(s => {
  distances.set(s.id, Infinity);
  previous.set(s.id, null);
  lastLine.set(s.id, null);
  queue.push(s.id);
});
distances.set(startId, 0);
let iter = 0;
while (queue.length > 0) {
  queue.sort((a,b) => (distances.get(a) ?? Infinity) - (distances.get(b) ?? Infinity));
  const uId = queue.shift()!;
  console.log('iter', iter++, 'uId', uId, 'dist', distances.get(uId));
  if (distances.get(uId) === Infinity) break;
  visitedNodes.push(uId);
  if (uId === endId) {
    console.log('reached end');
    break;
  }
  const neighbors = adjacency.get(uId) || [];
  console.log('neighbors', neighbors.map(n=>n.to));
  for (const edge of neighbors) {
    if (!queue.includes(edge.to)) {
      console.log('skip already processed?', edge.to);
      continue;
    }
    let weight = edge.weight;
    const uLastLine = lastLine.get(uId);
    if (uLastLine && uLastLine !== edge.line && edge.line !== 'Transfer') {
      weight += 5;
    }
    const alt = (distances.get(uId) ?? 0) + weight;
    const prevDist = distances.get(edge.to) ?? Infinity;
    console.log(' consider', edge.to, 'alt', alt, 'prev', prevDist, 'line', edge.line);
    if (alt < prevDist) {
      distances.set(edge.to, alt);
      previous.set(edge.to, uId);
      lastLine.set(edge.to, edge.line);
      console.log('  update', edge.to, 'dist', alt, 'prev', uId);
    }
  }
}
console.log('visitedNodes', visitedNodes);
console.log('prev 320', previous.get('320'));
let curr:string|null = endId;
const path=[];
while(curr){ path.unshift(curr); curr=previous.get(curr)??null; }
console.log('path', path);
