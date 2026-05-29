
import { AlgorithmType, RouteResult } from '../types';
import { STATIONS } from '../data/transmilenio';

interface ControlPanelProps {
  startId: string | null;
  endId: string | null;
  algorithm: AlgorithmType;
  onStartChange: (id: string) => void;
  onEndChange: (id: string) => void;
  onAlgoChange: (algo: AlgorithmType) => void;
  onRun: () => void;
  onReset: () => void;
  isAnimating: boolean;
  route: RouteResult | null;
}

export const ControlPanel = ({
  startId,
  endId,
  algorithm,
  onStartChange,
  onEndChange,
  onAlgoChange,
  onRun,
  onReset,
  isAnimating,
  route
}: ControlPanelProps) => {
  return (
    <div className="space-y-6">
      {/* Configuration Section */}
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Algoritmo de Búsqueda</label>
          <div className="grid grid-cols-3 gap-1">
            {(['DIJKSTRA', 'A_STAR', 'DFS'] as AlgorithmType[]).map(type => (
              <button
                key={type}
                onClick={() => onAlgoChange(type)}
                className={`px-2 py-1.5 text-[10px] rounded font-medium transition-all ${
                  algorithm === type 
                  ? 'bg-red-600 text-white' 
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {type === 'DIJKSTRA' ? 'Dijkstra' : type === 'A_STAR' ? 'A*' : 'DFS'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Parámetros</label>
          <select className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-[11px] text-white focus:outline-none focus:ring-1 focus:ring-red-500">
            <option>Más rápida (Mín. Tiempo)</option>
            <option>Mínimos Transbordos</option>
          </select>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <div className="absolute left-3 top-3 w-2 h-2 rounded-full bg-emerald-500"></div>
            <select 
              value={startId || ''} 
              onChange={(e) => onStartChange(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded pl-8 pr-4 py-2 text-[11px] text-slate-200 outline-none focus:border-slate-500 appearance-none"
            >
              <option value="" disabled>Seleccionar Origen</option>
              {STATIONS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="relative">
            <div className="absolute left-3 top-3 w-2 h-2 rounded-full bg-red-500"></div>
            <select 
              value={endId || ''} 
              onChange={(e) => onEndChange(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded pl-8 pr-4 py-2 text-[11px] text-slate-200 outline-none focus:border-slate-500 appearance-none"
            >
              <option value="" disabled>Seleccionar Destino</option>
              {STATIONS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Metrics Section */}
      <div className="bg-slate-950/50 rounded-lg p-4 border border-slate-800">
        <h3 className="text-[10px] font-bold text-slate-500 uppercase mb-3 tracking-widest">Estadísticas del Camino</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-2xl font-light text-white leading-none mb-1">
              {route ? route.time : '0.0'}<span className="text-[10px] text-slate-500 ml-1">min</span>
            </p>
            <p className="text-[9px] text-slate-500 uppercase tracking-tighter">Tiempo Est.</p>
          </div>
          <div>
            <p className="text-2xl font-light text-white leading-none mb-1">
              {route ? route.path.length : '0'}
            </p>
            <p className="text-[9px] text-slate-500 uppercase tracking-tighter">Estaciones</p>
          </div>
          <div>
            <p className="text-2xl font-light text-white leading-none mb-1">
              {route ? route.transfers : '0'}
            </p>
            <p className="text-[9px] text-slate-500 uppercase tracking-tighter">Transbordos</p>
          </div>
          <div>
            <p className="text-2xl font-light text-emerald-400 leading-none mb-1">
              {route ? `-${Math.round(route.visitedNodes.length / STATIONS.length * 100)}%` : '--'}
            </p>
            <p className="text-[9px] text-slate-500 uppercase tracking-tighter">Eficiencia</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 pt-2">
        <button
          onClick={onRun}
          disabled={!startId || !endId || isAnimating}
          className="w-full py-3 bg-red-600 hover:bg-red-500 text-white rounded font-bold transition-all shadow-lg shadow-red-900/20 disabled:opacity-50 disabled:grayscale"
        >
          EJECUTAR SIMULACIÓN
        </button>
        <button
          onClick={onReset}
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 text-[10px] rounded font-bold transition-all border border-slate-700 uppercase tracking-widest"
        >
          Limpiar Grafo
        </button>
      </div>
    </div>
  );
};
