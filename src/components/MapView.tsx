import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlgorithmType, RouteResult } from '../types';
import { STATIONS, FULL_CONNECTIONS } from '../data/transmilenio';
import { StationNode } from './StationNode';

interface MapViewProps {
  startId: string | null;
  endId: string | null;
  route: RouteResult | null;
  onStationSelect: (id: string) => void;
  isAnimating: boolean;
  algorithm: AlgorithmType;
}

export const MapView = ({
  startId,
  endId,
  route,
  onStationSelect,
  isAnimating,
  algorithm,
}: MapViewProps) => {
  const [visibleVisited, setVisibleVisited] = useState<string[]>([]);
  const [visitedStep, setVisitedStep] = useState(0);
  const [zoom, setZoom] = useState(1);
  // Keep a stable ref to the interval so we can clear it reliably
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Always clear any running interval first
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (!route) {
      setVisibleVisited([]);
      setVisitedStep(0);
      return;
    }

    if (!isAnimating) {
      // Show all visited nodes immediately when animation is off
      setVisibleVisited(route.visitedNodes);
      setVisitedStep(route.visitedNodes.length);
      return;
    }

    // Reset and start animation
    setVisibleVisited([]);
    setVisitedStep(0);

    // Capture the node list at the time the effect fires so the closure is stable
    const nodes = route.visitedNodes;
    let step = 0;

    intervalRef.current = setInterval(() => {
      if (step < nodes.length) {
        const current = nodes[step];
        setVisibleVisited((prev) => [...prev, current]);
        setVisitedStep(step + 1);
        step += 1;
      } else {
        if (intervalRef.current !== null) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    }, 50);

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
    // Re-run when the route itself changes OR animation toggle changes
  }, [isAnimating, route]);

  const clampZoom = (value: number) => Math.min(2.2, Math.max(0.6, value));

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    setZoom((current) => clampZoom(current - event.deltaY * 0.0015));
  };

  const resetZoom = () => {
    setZoom(1);
  };

  const routePathD =
    route && route.path.length > 1
      ? route.path
          .map((id, i) => {
            const s = STATIONS.find((st) => st.id === id);
            if (!s) return '';
            return `${i === 0 ? 'M' : 'L'} ${s.x} ${s.y}`;
          })
          .filter(Boolean)
          .join(' ')
      : null;

  return (
    <div className="flex-1 relative flex flex-col h-full bg-slate-950 overflow-hidden">
      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Floating Badges */}
      <div className="absolute top-6 left-6 z-10 flex gap-4">
        <AnimatePresence>
          {route && (
            <motion.div
              key="status-badge"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded px-3 py-1.5 flex items-center gap-2"
            >
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  isAnimating
                    ? 'bg-red-500 animate-pulse'
                    : 'bg-emerald-500'
                }`}
              />
              <span className="text-[10px] font-mono text-slate-200">
                {isAnimating
                  ? `Calculando ${algorithm}: ${visitedStep}/${route.visitedNodes.length}`
                  : `Resultado: ${algorithm}`}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="bg-slate-900/80 backdrop-blur border border-slate-700 rounded px-3 py-1.5">
          <span className="text-[10px] text-slate-400 font-mono">
            MAP_MODE: BOGOTA_D.C_V2
          </span>
        </div>
      </div>

      {/* Map Content */}
      <div
        className="flex-1 relative overflow-hidden rounded-3xl border border-slate-800 shadow-xl shadow-slate-950/20"
        onWheel={handleWheel}
      >
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-slate-950/90 border border-slate-800 rounded-full px-2 py-1 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setZoom((current) => clampZoom(current - 0.1))}
            className="text-[10px] text-slate-200 px-2 py-1 rounded-full hover:bg-slate-800"
          >
            -
          </button>
          <button
            type="button"
            onClick={resetZoom}
            className="text-[10px] text-slate-200 px-2 py-1 rounded-full hover:bg-slate-800"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((current) => clampZoom(current + 0.1))}
            className="text-[10px] text-slate-200 px-2 py-1 rounded-full hover:bg-slate-800"
          >
            +
          </button>
        </div>

        {/*
          viewBox uses plain numbers (no %) — SVG coordinate system.
          Station x/y values are treated as raw coords in [0, 100] space.
        */}
        <div
          className="w-full h-full"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <svg
            className="block w-full h-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* ── Connection Lines ── */}
            {FULL_CONNECTIONS.map((conn, idx) => {
              const from = STATIONS.find((s) => s.id === conn.from);
              const to = STATIONS.find((s) => s.id === conn.to);
              if (!from || !to) return null;

              const fromIdx = route?.path.indexOf(conn.from) ?? -1;
              const toIdx = route?.path.indexOf(conn.to) ?? -1;
              const isPath =
                fromIdx !== -1 &&
                toIdx !== -1 &&
                Math.abs(fromIdx - toIdx) === 1;

              return (
                <line
                  key={`conn-${idx}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isPath ? '#10b981' : '#334155'}
                  strokeWidth={isPath ? 0.5 : 0.3}
                  strokeLinecap="round"
                  strokeDasharray={conn.line === 'Transfer' ? '1,1' : undefined}
                />
              );
            })}

            {/* ── Animated route overlay (uses <path> so pathLength works) ── */}
            {routePathD && (
              <motion.path
                d={routePathD}
                fill="none"
                stroke="#ffffff"
                strokeWidth={0.4}
                strokeLinecap="round"
                strokeDasharray="1,1"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1, ease: 'easeInOut' }}
              />
            )}

            {/* ── Station Nodes ── */}
            {STATIONS.map((station) => (
              <StationNode
                key={station.id}
                station={station}
                isSelected={startId === station.id || endId === station.id}
                isStart={startId === station.id}
                isEnd={endId === station.id}
                isVisited={visibleVisited.includes(station.id)}
                isPath={route?.path.includes(station.id) ?? false}
                onClick={onStationSelect}
              />
            ))}
          </svg>
        </div>
      </div>

      {/* Bottom Info Bar */}
      <div className="h-10 bg-slate-900 border-t border-slate-800 px-6 flex items-center justify-between text-[9px] font-mono text-slate-500 uppercase tracking-widest">
        <div className="flex gap-6">
          <span className="flex items-center gap-1">
            <div className="w-1 h-1 bg-slate-600 rounded-full" />
            LAT: 4.6097° N
          </span>
          <span className="flex items-center gap-1">
            <div className="w-1 h-1 bg-slate-600 rounded-full" />
            LON: 74.0817° W
          </span>
          <span>STATIONS: {STATIONS.length}</span>
          <span>EDGES: {FULL_CONNECTIONS.length}</span>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span>RUTA ÓPTIMA</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-slate-700" />
            <span>NODOS VISITADOS</span>
          </div>
        </div>
      </div>
    </div>
  );
};
