import { GraphAlgorithms } from '../src/utils/algorithms.ts';
const g = new GraphAlgorithms();
const original = (g as any).dijkstra;

(g as any).dijkstra = function(startId: string, endId: string, penaltyPerTransfer = 5) {
  console.log('override start', startId, endId);
  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const lastLine = new Map<string, string | null>();
  const visitedNodes: string[] = [];
  const queue: string[] = [];

  (this as any).stationsMap; // just ensure this exists
  for (const s of (this as any).adacencyList ? [] : []) {}

  const stations = (this as any).adjacencyList ? Array.from((this as any).adjacencyList.keys()) : [];
  stations.forEach(id => {
    distances.set(id, Infinity);
    previous.set(id, null);
    lastLine.set(id, null);
    queue.push(id);
  });

  distances.set(startId, 0);
  let step = 0;
  while (queue.length > 0) {
    queue.sort((a,b) => (distances.get(a) ?? Infinity) - (distances.get(b) ?? Infinity));
    const uId = queue.shift()!;
    console.log('iter', step++, 'uId', uId, 'dist', distances.get(uId));
    if (distances.get(uId) === Infinity) break;
    visitedNodes.push(uId);
    if (uId === endId) break;
    const neighbors = (this as any).adjacencyList.get(uId) || [];
    console.log(' neighbors', neighbors.map((e: any) => e.to));
    for (const edge of neighbors) {
      console.log('  checking edge', edge.to, 'queue?', queue.includes(edge.to));
      if (!queue.includes(edge.to)) {
        console.log('   skip', edge.to);
        continue;
      }
      let weight = edge.weight;
      const uLastLine = lastLine.get(uId);
      if (uLastLine && uLastLine !== edge.line && edge.line !== 'Transfer') {
        weight += penaltyPerTransfer;
      }
      const alt = (distances.get(uId) ?? 0) + weight;
      const prevDist = distances.get(edge.to) ?? Infinity;
      console.log('   alt', alt, 'prev', prevDist);
      if (alt < prevDist) {
        distances.set(edge.to, alt);
        previous.set(edge.to, uId);
        lastLine.set(edge.to, edge.line);
        console.log('    update', edge.to, alt);
      }
    }
  }
  console.log('prev end', previous.get(endId));
  const path: string[] = [];
  let curr: string | null = endId;
  while (curr) {
    path.unshift(curr);
    curr = previous.get(curr) || null;
  }
  console.log('path built', path);
  return {
    path,
    visitedNodes,
    distance: distances.get(endId) || 0,
    transfers: 0,
    time: distances.get(endId) || 0,
  };
};

const result = (g as any).dijkstra('312','320');
console.log('result', result);
