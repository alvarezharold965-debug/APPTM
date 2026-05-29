import { GraphAlgorithms } from './src/utils/algorithms.ts';
import { STATIONS } from './src/data/transmilenio.ts';

const graph = new GraphAlgorithms();
const test = (a: string, b: string) => {
  const result = graph.dijkstra(a, b);
  return { from: a, to: b, pathLen: result.path.length, time: result.time, path: result.path.slice(0,5) };
};

const samples = STATIONS.slice(0, 20).map((s, idx) => {
  const t = STATIONS[(idx + 5) % STATIONS.length];
  return test(s.id, t.id);
});

console.log(JSON.stringify(samples, null, 2));
