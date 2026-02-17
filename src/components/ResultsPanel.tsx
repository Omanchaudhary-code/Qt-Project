import { useProjectStore } from '../store/projectStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Play, RotateCcw, Download } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function ResultsPanel() {
    const {
        solution,
        activities,
        overheadCost,
        setOverhead,
        solveProject,
        resetProject,
        isValid,
        validationError
    } = useProjectStore();

    const handleExportPDF = () => {
        if (!solution) return;

        const doc = new jsPDF();

        // Header
        doc.setFontSize(18);
        doc.text('CPM Crash Optimizer Report', 14, 20);
        doc.setFontSize(10);
        doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, 28);

        // Overview
        doc.setFontSize(14);
        doc.text('Overview', 14, 40);
        autoTable(doc, {
            startY: 45,
            head: [['Metric', 'Normal', 'Crashed (Optimal)']],
            body: [
                ['Duration', `${solution.normalDuration} days`, `${solution.optimalDuration} days`],
                ['Total Cost', formatCurrency(solution.normalTotalCost), formatCurrency(solution.optimalCost || 0)],
            ]
        });

        // Crashing Steps
        doc.text('Crashing Steps', 14, (doc as any).lastAutoTable.finalY + 15);
        autoTable(doc, {
            startY: (doc as any).lastAutoTable.finalY + 20,
            head: [['Step', 'Action', 'Duration', 'Cost']],
            body: solution.crashSteps.map(step => [
                step.iteration,
                step.description || step.activityCrashed,
                `${step.newDuration} days`,
                formatCurrency(step.newCost)
            ])
        });

        doc.save('cpm-optimization-report.pdf');
    };

    return (
        <div className="space-y-6">
            {/* Controls */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Project Controls</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Overhead Cost ($/day)</label>
                        <input
                            type="number"
                            className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-600"
                            value={overheadCost}
                            onChange={(e) => setOverhead(Number(e.target.value))}
                        />
                    </div>

                    <div className="flex gap-2">
                        <Button className="flex-1" onClick={solveProject} disabled={!isValid || activities.length === 0}>
                            <Play className="w-4 h-4 mr-2" />
                            Solve & Crash
                        </Button>
                        <Button variant="outline" size="icon" onClick={resetProject}>
                            <RotateCcw className="w-4 h-4" />
                        </Button>
                    </div>

                    {validationError && (
                        <div className="p-3 bg-red-50 text-red-600 text-xs rounded border border-red-100">
                            {validationError}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Summary Stats */}
            {solution && (
                <div className="grid grid-cols-2 gap-4">
                    <Card>
                        <CardContent className="p-4 text-center">
                            <p className="text-xs text-slate-500 uppercase tracking-wide">Optimal Duration</p>
                            <p className="text-2xl font-bold text-indigo-600">{solution.optimalDuration} days</p>
                            <p className="text-xs text-slate-400 mt-1">Normal: {solution.normalDuration}d</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4 text-center">
                            <p className="text-xs text-slate-500 uppercase tracking-wide">Optimal Cost</p>
                            <p className="text-2xl font-bold text-emerald-600">{formatCurrency(solution.optimalCost || 0)}</p>
                            <p className="text-xs text-slate-400 mt-1">Normal: {formatCurrency(solution.normalTotalCost)}</p>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Crashing Table */}
            {solution && solution.crashSteps.length > 0 && (
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-lg">Crashing Schedule</CardTitle>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={handleExportPDF}>
                            <Download className="h-4 w-4" />
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="relative overflow-x-auto max-h-[300px]">
                            <table className="w-full text-sm text-left rtl:text-right text-slate-500">
                                <thead className="text-xs text-slate-700 uppercase bg-slate-50 sticky top-0">
                                    <tr>
                                        <th scope="col" className="px-3 py-2">Step</th>
                                        <th scope="col" className="px-3 py-2">Activity</th>
                                        <th scope="col" className="px-3 py-2">Duration</th>
                                        <th scope="col" className="px-3 py-2">Cost</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="bg-white border-b sticky top-8 z-10 shadow-sm">
                                        <td className="px-3 py-2 font-medium">0</td>
                                        <td className="px-3 py-2">Normal</td>
                                        <td className="px-3 py-2">{solution.normalDuration}</td>
                                        <td className="px-3 py-2">{formatCurrency(solution.normalTotalCost)}</td>
                                    </tr>
                                    {solution.crashSteps.map((step) => {
                                        const isOptimal = step.newCost === solution.optimalCost;
                                        return (
                                            <tr key={step.iteration} className={cn("bg-white border-b hover:bg-slate-50", isOptimal && "bg-emerald-50")}>
                                                <td className="px-3 py-2 font-medium">
                                                    {step.iteration}
                                                    {isOptimal && <span className="ml-1 text-[10px] text-emerald-600 px-1 border border-emerald-200 rounded bg-white">Opt</span>}
                                                </td>
                                                <td className="px-3 py-2 break-all">{step.activityCrashed}</td>
                                                <td className="px-3 py-2">{step.newDuration}</td>
                                                <td className="px-3 py-2 font-medium text-slate-900">{formatCurrency(step.newCost)}</td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
