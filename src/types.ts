
export interface Station {
  id: string;
  name: string;
  x: number; // Percentage 0-100 for SVG
  y: number; // Percentage 0-100 for SVG
  line: string;
}

export interface Connection {
  from: string;
  to: string;
  weight: number; // Time in minutes
  line: string;
}

export interface Graph {
  stations: Station[];
  connections: Connection[];
}

export type AlgorithmType = 'DIJKSTRA' | 'A_STAR' | 'DFS';

export interface RouteResult {
  path: string[];
  visitedNodes: string[];
  distance: number;
  transfers: number;
  time: number;
}
