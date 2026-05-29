
import { TrainFront } from "lucide-react";

export const Header = () => {
    return (
        <header className="p-6 border-b border-slate-800">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-red-600 rounded-3xl flex items-center justify-center text-white shadow-lg shadow-red-900/20">
                    <TrainFront className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-white underline decoration-red-500/50 underline-offset-4 pointer-events-none">
                      PathPulse
                  </h1>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                      Transmilenio Bogotá · Ruta y Búsqueda
                  </p>
                </div>
            </div>
        </header>
    );
}; 
