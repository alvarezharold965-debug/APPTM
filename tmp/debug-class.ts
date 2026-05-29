import { GraphAlgorithms } from '../src/utils/algorithms.ts';

type AnyGraph = GraphAlgorithms & { buildResult: any };

const g = new GraphAlgorithms() as AnyGraph;
const originalBuild = g.buildResult;

g.buildResult = function(previous: Map<string, string|null>, visitedNodes: string[], distances: Map<string,number>, startId: string, endId: string) {
  console.log('buildResult previous endId', previous.get(endId));
  const path: string[] = [];
  let curr: string | null = endId;
  while (curr !== null) {
    path.unshift(curr);
    curr = previous.get(curr) || null;
  }
  console.log('built path', path);
  return originalBuild.call(this, previous, visitedNodes, distances, startId, endId);
};

const result = g.dijkstra('312','320');
console.log(JSON.stringify(result, null, 2));
