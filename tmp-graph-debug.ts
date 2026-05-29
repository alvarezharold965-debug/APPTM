import { GraphAlgorithms } from './src/utils/algorithms.ts';
import { STATIONS } from './src/data/transmilenio.ts';

const graph = new GraphAlgorithms();
const node = '312';
console.log('neighbors of', node, JSON.stringify(graph['adjacencyList'].get(node), null, 2));
const direct = graph['adjacencyList'].get(node)?.find(e => e.to === '320');
console.log('direct 312->320', direct);

const result = graph.dijkstra('312', '320');
console.log('dijkstra 312->320', JSON.stringify(result, null, 2));
