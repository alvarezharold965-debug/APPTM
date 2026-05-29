import { GraphAlgorithms } from '../src/utils/algorithms.ts';
const g = new GraphAlgorithms();
const r = g.dijkstra('312', '320');
console.log(JSON.stringify(r, null, 2));
