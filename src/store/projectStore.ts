/**
 * Zustand Store for Project State
 */

import { create } from 'zustand';
import { generateId, INITIAL_ACTIVITIES, INITIAL_NODES } from '../lib/utils';
import type { Activity, ProjectState, ProjectNode } from '../algorithms/types';
import { initializeProject, performProjectCrashing } from '../algorithms/crashingEngine';

interface ProjectStore {
    // Input State
    activities: Activity[];
    nodes: ProjectNode[];
    overheadCost: number;

    // Computed State
    solution: ProjectState | null;
    isValid: boolean;
    validationError: string | null;

    // Actions
    addActivity: (data: Omit<Activity, 'id' | 'currentTime' | 'currentCost' | 'slope' | 'isCrashable' | 'timesCrashed'>) => void;
    removeActivity: (id: string) => void;
    updateActivity: (id: string, data: Partial<Activity>) => void;
    setOverhead: (cost: number) => void;
    solveProject: () => void;
    resetProject: () => void;

    // Graph Manipulation
    addNode: () => void;
    removeNode: (id: string) => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
    activities: INITIAL_ACTIVITIES.map(a => ({
        ...a,
        currentTime: a.normalTime,
        currentCost: a.normalCost,
        slope: (a.crashedCost - a.normalCost) / (a.normalTime - a.crashedTime), // Initial calc
        isCrashable: a.normalTime > a.crashedTime,
        timesCrashed: 0
    })),
    nodes: INITIAL_NODES,
    overheadCost: 100,
    solution: null,
    isValid: true,
    validationError: null,

    addActivity: (data) => set((state) => {
        const newActivity: Activity = {
            id: generateId(),
            ...data,
            currentTime: data.normalTime,
            currentCost: data.normalCost,
            slope: (data.crashedCost - data.normalCost) / (data.normalTime - data.crashedTime),
            isCrashable: data.normalTime > data.crashedTime,
            timesCrashed: 0
        };
        return {
            activities: [...state.activities, newActivity],
            solution: null // Invalidate solution
        };
    }),

    removeActivity: (id) => set((state) => ({
        activities: state.activities.filter(a => a.id !== id),
        solution: null
    })),

    updateActivity: (id, data) => set((state) => {
        const activities = state.activities.map(a => {
            if (a.id !== id) return a;
            const updated = { ...a, ...data };
            // Recalculate derived fields if needed
            if (data.normalTime !== undefined || data.crashedTime !== undefined ||
                data.normalCost !== undefined || data.crashedCost !== undefined) {
                updated.slope = (updated.crashedCost - updated.normalCost) / (updated.normalTime - updated.crashedTime);
                updated.isCrashable = updated.normalTime > updated.crashedTime;
            }
            return updated;
        });
        return { activities, solution: null };
    }),

    setOverhead: (cost) => set({ overheadCost: cost, solution: null }),

    solveProject: () => {
        const { activities, overheadCost } = get();
        try {
            // 1. Initialize
            const initialState = initializeProject(activities, overheadCost);
            // 2. Crash
            const finalState = performProjectCrashing(initialState);

            set({
                solution: finalState,
                isValid: true,
                validationError: null
            });
        } catch (error: any) {
            set({
                isValid: false,
                validationError: error.message || "Unknown validation error",
                solution: null
            });
        }
    },

    resetProject: () => set({
        activities: INITIAL_ACTIVITIES.map(a => ({
            ...a,
            currentTime: a.normalTime,
            currentCost: a.normalCost,
            slope: (a.crashedCost - a.normalCost) / (a.normalTime - a.crashedTime),
            isCrashable: a.normalTime > a.crashedTime,
            timesCrashed: 0
        })),
        nodes: INITIAL_NODES,
        solution: null,
        validationError: null,
        isValid: true
    }),

    addNode: () => set((state) => {
        // Generate simple numeric IDs
        const maxId = Math.max(...state.nodes.map(n => parseInt(n.id) || 0), 0);
        const newId = (maxId + 1).toString();
        return {
            nodes: [...state.nodes, { id: newId, label: newId }]
        };
    }),

    removeNode: (id) => set((state) => {
        // Prevent removing if used
        if (state.activities.some(a => a.startNode === id || a.endNode === id)) {
            return state; // Or throw/toast
        }
        return {
            nodes: state.nodes.filter(n => n.id !== id)
        };
    }),
}));
