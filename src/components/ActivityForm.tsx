import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, ArrowRight } from 'lucide-react';
import { useProjectStore } from '../store/projectStore';
import { activitySchema, type ActivityFormData } from '../lib/schemas';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
// import { cn } from '../lib/utils';

export function ActivityForm() {
    const { activities, addActivity, removeActivity, nodes, addNode, removeNode } = useProjectStore();

    const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<ActivityFormData>({
        resolver: zodResolver(activitySchema),
        defaultValues: {
            startNode: "",
            endNode: "",
            normalTime: 0,
            crashedTime: 0,
            normalCost: 0,
            crashedCost: 0
        }
    });

    const onSubmit = (data: ActivityFormData) => {
        addActivity(data);
        reset();
    };

    watch("startNode");
    watch("endNode");

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold flex items-center justify-between">
                        <span className="flex items-center gap-2">
                            <Plus className="w-5 h-5 text-primary-600" />
                            Add Activity
                        </span>
                        <Button size="sm" variant="outline" onClick={addNode}>
                            + Add Node
                        </Button>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Start Node</label>
                                <select
                                    {...register("startNode")}
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                                >
                                    <option value="">Select...</option>
                                    {nodes.map(n => (
                                        <option key={n.id} value={n.id}>{n.label}</option>
                                    ))}
                                </select>
                                {errors.startNode && <p className="text-xs text-red-500">{errors.startNode.message}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">End Node</label>
                                <select
                                    {...register("endNode")}
                                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                                >
                                    <option value="">Select...</option>
                                    {nodes.map(n => (
                                        <option key={n.id} value={n.id}>{n.label}</option>
                                    ))}
                                </select>
                                {errors.endNode && <p className="text-xs text-red-500">{errors.endNode.message}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Normal Time (Tn)</label>
                                <Input
                                    type="number"
                                    {...register("normalTime", { valueAsNumber: true })}
                                    placeholder="Days"
                                />
                                {errors.normalTime && <p className="text-xs text-red-500">{errors.normalTime.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Crashed Time (Tc)</label>
                                <Input
                                    type="number"
                                    {...register("crashedTime", { valueAsNumber: true })}
                                    placeholder="Days"
                                />
                                {errors.crashedTime && <p className="text-xs text-red-500">{errors.crashedTime.message}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Normal Cost (Cn)</label>
                                <Input
                                    type="number"
                                    {...register("normalCost", { valueAsNumber: true })}
                                    placeholder="$"
                                />
                                {errors.normalCost && <p className="text-xs text-red-500">{errors.normalCost.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Crashed Cost (Cc)</label>
                                <Input
                                    type="number"
                                    {...register("crashedCost", { valueAsNumber: true })}
                                    placeholder="$"
                                />
                                {errors.crashedCost && <p className="text-xs text-red-500">{errors.crashedCost.message}</p>}
                            </div>
                        </div>

                        <Button type="submit" className="w-full">
                            Add Activity
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Activity List */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Activity List</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {activities.length === 0 ? (
                            <div className="text-center py-8 text-slate-500 text-sm">
                                No activities added yet.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {activities.map((activity) => (
                                    <div
                                        key={activity.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-lg hover:bg-slate-50 transition-colors gap-3"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2 text-sm font-medium">
                                                <span className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700">
                                                    {activity.startNode}
                                                </span>
                                                <ArrowRight className="w-4 h-4 text-slate-400" />
                                                <span className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700">
                                                    {activity.endNode}
                                                </span>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="text-xs text-slate-500">
                                                    <span className="font-medium text-slate-700">Normal:</span> {activity.normalTime}d / ${activity.normalCost}
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    <span className="font-medium text-slate-700">Crashed:</span> {activity.crashedTime}d / ${activity.crashedCost}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                                            <div className="text-right">
                                                <div className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded">
                                                    Slope: {activity.slope === Infinity ? '∞' : Math.round(activity.slope)}
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-slate-400 hover:text-red-500 hover:bg-red-50 h-8 w-8"
                                                onClick={() => removeActivity(activity.id)}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Node Management Minimal */}
                        <div className="pt-4 border-t">
                            <label className="text-xs font-medium text-slate-500 mb-2 block">Nodes ({nodes.length})</label>
                            <div className="flex flex-wrap gap-2">
                                {nodes.map(n => (
                                    <div key={n.id} className="group relative">
                                        <span className="px-2 py-1 bg-slate-100 rounded text-xs border">{n.label}</span>
                                        <button
                                            onClick={() => removeNode(n.id)}
                                            className="absolute -top-2 -right-2 bg-white rounded-full border shadow-sm p-0.5 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
