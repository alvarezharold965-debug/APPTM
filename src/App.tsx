import { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { MapView } from './components/MapView';
import { ControlPanel } from './components/ControlPanel';
import { GraphAlgorithms } from './utils/algorithms';
import { AlgorithmType, RouteResult } from './types';
import { STATIONS } from './data/transmilenio';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [startId, setStartId] = useState<string | null>(null);
  const [endId, setEndId] = useState<string | null>(null);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('DIJKSTRA');
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const graph = useMemo(() => new GraphAlgorithms(), []);

  const handleRun = () => {
    if (!startId || !endId) return;

    setRoute(null);
    setIsAnimating(true);

    setTimeout(() => {
      let result: RouteResult;
      switch (algorithm) {
        case 'A_STAR':
          result = graph.aStar(startId, endId);
          break;
        case 'DFS':
          result = graph.dfs(startId, endId);
          break;
        default:
          result = graph.dijkstra(startId, endId);
      }
      setRoute(result);
      setTimeout(() => setIsAnimating(false), Math.max(result.visitedNodes.length * 50 + 200, 350));
    }, 100);
  };

  const handleReset = () => {
    setStartId(null);
    setEndId(null);
    setRoute(null);
    setIsAnimating(false);
  };

  const handleStationSelect = (id: string) => {
    if (!startId || (startId && endId)) {
      setStartId(id);
      setEndId(null);
      setRoute(null);
    } else {
      setEndId(id);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 font-sans text-slate-200 overflow-hidden">
      <MapView 
        startId={startId}
        endId={endId}
        route={route}
        onStationSelect={handleStationSelect}
        isAnimating={isAnimating}
        algorithm={algorithm}
      />

      <aside className="absolute left-6 top-6 z-30 w-[22rem] rounded-3xl border border-slate-800 bg-slate-950/95 backdrop-blur-xl shadow-2xl shadow-slate-950/40 overflow-hidden">
        <Header />

        <div className="p-6 space-y-6">
          <ControlPanel 
            startId={startId}
            endId={endId}
            algorithm={algorithm}
            onStartChange={setStartId}
            onEndChange={setEndId}
            onAlgoChange={setAlgorithm}
            onRun={handleRun}
            onReset={handleReset}
            isAnimating={isAnimating}
            route={route}
          />

          <AnimatePresence>
            {route && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-slate-950/80 rounded-3xl p-4 border border-slate-800"
              >
                <h3 className="text-[10px] font-bold text-slate-500 uppercase mb-3 tracking-widest flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500" /> Itinerario
                </h3>
                <div className="flex flex-wrap gap-1.5 items-center">
                  {route.path.map((id, index) => {
                    const stationName = STATIONS.find(s => s.id === id)?.name || id;
                    return (
                      <div key={`${id}-${index}`} className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-[9px] font-mono text-slate-400">
                          {stationName}
                        </span>
                        {index < route.path.length - 1 && (
                          <span className="text-slate-700 text-[9px]">→</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="p-4 border-t border-slate-800 text-center text-slate-500 text-[9px] font-mono tracking-widest">
          &copy; 2026 TM GRAPH v2.4
        </footer>
      </aside>
    </div>
  );
}

