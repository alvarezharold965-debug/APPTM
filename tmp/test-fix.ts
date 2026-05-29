import { STATIONS, FULL_CONNECTIONS } from '../src/data/transmilenio.ts';
import { GraphAlgorithms } from '../src/utils/algorithms.ts';

type Connection = { from: string; to: string; weight: number; line: string };

const classResult = new GraphAlgorithms().dijkstra('312','320');
console.log('class result', classResult);
