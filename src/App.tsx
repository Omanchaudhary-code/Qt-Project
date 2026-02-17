/**
 * Main App Component
 * CPM Crash Optimizer
 */

import { ReactFlowProvider } from 'reactflow';
import { Activity, LayoutDashboard, TrendingDown } from 'lucide-react';
import { ActivityForm } from './components/ActivityForm';
import { GraphRenderer } from './features/graph/GraphRenderer';
import { ResultsPanel } from './components/ResultsPanel';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-sm">
              <TrendingDown className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">
                CPM Crash Optimizer
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Project Time-Cost Tradeoff Visualization
              </p>
            </div>
          </div>

          <nav className="flex gap-4 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Inputs & Results (4 columns) */}
          <div className="lg:col-span-4 space-y-6">
            <ResultsPanel />
            <ActivityForm />
          </div>

          {/* Right Column: Visualization (8 columns) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-1">
              <div className="bg-slate-50 border-b border-slate-100 p-3 flex justify-between items-center">
                <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-500" />
                  Network Graph
                </h2>
                <span className="text-xs text-slate-400">
                  Critical Path (Red) • Crashed (Green)
                </span>
              </div>
              <ReactFlowProvider>
                <GraphRenderer />
              </ReactFlowProvider>
            </div>

            {/* Legend / Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-rose-50 border border-rose-100 p-4 rounded-lg">
                <h3 className="text-rose-800 font-semibold text-sm mb-1">Critical Path</h3>
                <p className="text-rose-600 text-xs">
                  Longest sequence of activities determining project duration. Always prioritized for crashing.
                </p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-lg">
                <h3 className="text-emerald-800 font-semibold text-sm mb-1">Optimal Solution</h3>
                <p className="text-emerald-600 text-xs">
                  Point where Total Cost (Direct + Overhead) is minimized.
                </p>
              </div>
              <div className="bg-slate-100 border border-slate-200 p-4 rounded-lg">
                <h3 className="text-slate-800 font-semibold text-sm mb-1">Slope</h3>
                <p className="text-slate-600 text-xs">
                  Cost to reduce duration by 1 unit. Lower slope = Cheaper to crash.
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;
