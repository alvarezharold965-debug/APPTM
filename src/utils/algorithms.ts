
import { Station, Connection, RouteResult } from '../types';
import { STATIONS, FULL_CONNECTIONS } from '../data/transmilenio';

export class GraphAlgorithms {
  private adjacencyList: Map<string, Connection[]> = new Map();
  private stationsMap: Map<string, Station> = new Map();

  constructor() {
    STATIONS.forEach(s => {
      this.stationsMap.set(s.id, s);
      this.adjacencyList.set(s.id, []);
    });
    FULL_CONNECTIONS.forEach(c => {
      this.adjacencyList.get(c.from)?.push(c);
      this.adjacencyList.get(c.to)?.push({
        from: c.to,
        to: c.from,
        weight: c.weight,
        line: c.line,
      });
    });
  }

  // Dijkstra implementation with Priority Queue (simple array-based for this scale)
  public dijkstra(startId: string, endId: string, penaltyPerTransfer: number = 5): RouteResult {
    const distances: Map<string, number> = new Map();
    const previous: Map<string, string | null> = new Map();
    const lastLine: Map<string, string | null> = new Map();
    const visitedNodes: string[] = [];
    const queue: string[] = [];

    STATIONS.forEach(s => {
      distances.set(s.id, Infinity);
      previous.set(s.id, null);
      lastLine.set(s.id, null);
      queue.push(s.id);
    });

    distances.set(startId, 0);

    while (queue.length > 0) {
      // Sort to simulate Priority Queue
      queue.sort((a, b) => (distances.get(a) || Infinity) - (distances.get(b) || Infinity));
      const uId = queue.shift()!;
      
      if (distances.get(uId) === Infinity) break;
      visitedNodes.push(uId);
      if (uId === endId) break;

      const neighbors = this.adjacencyList.get(uId) || [];
      for (const edge of neighbors) {
        if (!queue.includes(edge.to)) continue;

        let weight = edge.weight;
        // Penalize transfers
        const uLastLine = lastLine.get(uId);
        if (uLastLine && uLastLine !== edge.line && edge.line !== 'Transfer') {
          weight += penaltyPerTransfer;
        }

        const alt = (distances.get(uId) || 0) + weight;
        if (alt < (distances.get(edge.to) || Infinity)) {
          distances.set(edge.to, alt);
          previous.set(edge.to, uId);
          lastLine.set(edge.to, edge.line);
        }
      }
    }

    // Build path from startId to endId using previous map
    const path: string[] = [];
    let curr: string | null = endId;
    while (curr !== null) {
      path.unshift(curr);
      curr = previous.get(curr) || null;
    }

    // Verify path is valid
    if (path.length === 0 || path[0] !== startId) {
      return { path: [], visitedNodes, distance: 0, transfers: 0, time: 0 };
    }

    // Count transfers
    let transfers = 0;
    let activeLine: string | null = null;
    for (let i = 0; i < path.length - 1; i++) {
      const from = path[i];
      const to = path[i + 1];
      const connection = this.adjacencyList.get(from)?.find(c => c.to === to);
      if (!connection) continue;

      const line = connection.line;
      if (activeLine && line !== activeLine && line !== 'Transfer') {
        transfers++;
      }
      if (line !== 'Transfer') {
        activeLine = line;
      }
    }

    const totalDistance = distances.get(endId) || 0;
    return {
      path,
      visitedNodes,
      distance: totalDistance,
      transfers,
      time: totalDistance
    };
  }

  // A* implementation
  // A* implementation
  public aStar(startId: string, endId: string): RouteResult {
    const gScore: Map<string, number> = new Map();
    const fScore: Map<string, number> = new Map();
    const cameFrom: Map<string, string | null> = new Map();
    const visitedNodes: string[] = [];
    const openSet: string[] = [startId];
    const closedSet = new Set<string>();

    STATIONS.forEach(s => {
      gScore.set(s.id, Infinity);
      fScore.set(s.id, Infinity);
      cameFrom.set(s.id, null);
    });

    gScore.set(startId, 0);
    fScore.set(startId, this.heuristic(startId, endId));

    while (openSet.length > 0) {
      openSet.sort((a, b) => (fScore.get(a) || Infinity) - (fScore.get(b) || Infinity));
      const uId = openSet.shift()!;

      if (closedSet.has(uId)) continue;
      closedSet.add(uId);
      visitedNodes.push(uId);

      if (uId === endId) {
        break;
      }

      const neighbors = this.adjacencyList.get(uId) || [];
      for (const edge of neighbors) {
        if (closedSet.has(edge.to)) continue;

        const tentativeGScore = (gScore.get(uId) || 0) + edge.weight;
        if (tentativeGScore < (gScore.get(edge.to) || Infinity)) {
          cameFrom.set(edge.to, uId);
          gScore.set(edge.to, tentativeGScore);
          fScore.set(edge.to, tentativeGScore + this.heuristic(edge.to, endId));
          if (!openSet.includes(edge.to)) {
            openSet.push(edge.to);
          }
        }
      }
    }

    // Build path from startId to endId
    const path: string[] = [];
    let curr: string | null = endId;
    while (curr !== null) {
      path.unshift(curr);
      curr = cameFrom.get(curr) || null;
    }

    // Verify path is valid
    if (path.length === 0 || path[0] !== startId) {
      return { path: [], visitedNodes, distance: 0, transfers: 0, time: 0 };
    }

    // Count transfers
    let transfers = 0;
    let activeLine: string | null = null;
    for (let i = 0; i < path.length - 1; i++) {
      const from = path[i];
      const to = path[i + 1];
      const connection = this.adjacencyList.get(from)?.find(c => c.to === to);
      if (!connection) continue;

      const line = connection.line;
      if (activeLine && line !== activeLine && line !== 'Transfer') {
        transfers++;
      }
      if (line !== 'Transfer') {
        activeLine = line;
      }
    }

    return {
      path,
      visitedNodes,
      distance: gScore.get(endId) || 0,
      transfers,
      time: gScore.get(endId) || 0,
    };
  }

  // DFS Implementation
  public dfs(startId: string, endId: string): RouteResult {
    const visitedNodes: string[] = [];
    const stack: { id: string; path: string[] }[] = [{ id: startId, path: [startId] }];
    const seen = new Set<string>();

    while (stack.length > 0) {
      const { id, path } = stack.pop()!;
      if (seen.has(id)) continue;
      
      seen.add(id);
      visitedNodes.push(id);
      
      if (id === endId) {
        return {
          path,
          visitedNodes,
          distance: path.length, // Dummy weight for DFS
          transfers: 0,
          time: path.length * 2
        };
      }

      const neighbors = this.adjacencyList.get(id) || [];
      for (const edge of neighbors) {
        if (!seen.has(edge.to)) {
          stack.push({ id: edge.to, path: [...path, edge.to] });
        }
      }
    }

    return { path: [], visitedNodes, distance: 0, transfers: 0, time: 0 };
  }

  private heuristic(aId: string, bId: string): number {
    const a = this.stationsMap.get(aId)!;
    const b = this.stationsMap.get(bId)!;
    // Euclidean distance as heuristic
    return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2)) * 0.5;
  }

  private buildResult(
    previous: Map<string, string | null>,
    visitedNodes: string[],
    distances: Map<string, number>,
    startId: string,
    endId: string
  ): RouteResult {
    const path: string[] = [];
    let curr: string | null = endId;

    while (curr !== null) {
      path.unshift(curr);
      curr = previous.get(curr) || null;
    }

    if (path.length === 0 || path[0] !== startId) {
      return { path: [], visitedNodes, distance: 0, transfers: 0, time: 0 };
    }

    let transfers = 0;
    let activeLine: string | null = null;
    for (let i = 0; i < path.length - 1; i++) {
      const from = path[i];
      const to = path[i + 1];
      const connection = this.adjacencyList.get(from)?.find(c => c.to === to);
      if (!connection) continue;

      const line = connection.line;
      if (activeLine && line !== activeLine && line !== 'Transfer') {
        transfers++;
      }
      if (line !== 'Transfer') {
        activeLine = line;
      }
    }

    const totalDistance = distances.get(endId) || 0;
    return {
      path,
      visitedNodes,
      distance: totalDistance,
      transfers,
      time: totalDistance
    };
  }
}
