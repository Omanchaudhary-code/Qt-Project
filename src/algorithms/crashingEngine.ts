/**
 * Step-by-Step Crashing Engine
 */

import type { Activity, ProjectState } from './types';
import { calculateSlope, canCrash } from './slope';
import { findAllPaths, getUniqueNodes } from './pathDetection';
import { findCriticalPaths } from './criticalPath';
import { validateGraph } from './validation';

/**
 * Initialize the project state from raw activities
 */
export function initializeProject(activities: Activity[], overheadCost: number): ProjectState {
    // Deep copy activities to avoid mutating input
    // Initialize current values to normal values
    const initialActivities = activities.map(a => ({
        ...a,
        currentTime: a.normalTime,
        currentCost: a.normalCost,
        slope: calculateSlope(a),
        isCrashable: a.normalTime > a.crashedTime,
        timesCrashed: 0,
    }));

    const validation = validateGraph(initialActivities);
    if (!validation.isValid || !validation.sourceNode || !validation.sinkNode) {
        throw new Error(`Invalid Graph: ${validation.errors.map(e => e.message).join(', ')}`);
    }

    // Calculate paths and duration
    const allPaths = findAllPaths(initialActivities, validation.sourceNode, validation.sinkNode);
    const criticalPaths = findCriticalPaths(allPaths);
    const duration = criticalPaths.length > 0 ? criticalPaths[0].duration : 0;

    // Calculate costs
    const directCost = initialActivities.reduce((sum, a) => sum + a.currentCost, 0);
    const totalCost = directCost + (duration * overheadCost);

    return {
        activities: initialActivities,
        nodes: getUniqueNodes(initialActivities).map(id => ({ id, label: id })),
        overheadCostPerDay: overheadCost,
        normalDuration: duration,
        crashedDuration: 0,
        normalTotalCost: totalCost,
        crashedTotalCost: 0,
        criticalPaths: criticalPaths.map(p => p.activities),
        allPaths,
        crashSteps: [],
    };
}

/**
 * Perform crashing until optimal or fully crashed
 */
export function performProjectCrashing(initialState: ProjectState): ProjectState {
    // Deep copy for simulation
    // We use JSON serialization for deep copy of simple objects
    const currentState = JSON.parse(JSON.stringify(initialState)) as ProjectState;

    // Reset steps
    currentState.crashSteps = [];

    // Safety break
    let iteration = 0;
    const maxIterations = 100;

    // We want to reduce project duration step by step
    // In each "Step", we might crash multiple activities (in parallel branches) to achieve 1 unit reduction

    while (iteration < maxIterations) {
        const { activities, overheadCostPerDay } = currentState;
        findAllPaths(activities, "1", "2"); // Re-find paths to refresh internal state if needed
        // Better: Re-detect source/sink every time or pass them.
        // For standard CPM, topology doesn't change, so source/sink are constant.
        const validation = validateGraph(activities);
        if (!validation.isValid) break;

        // Recalculate paths exactly
        const validationSource = validation.sourceNode!;
        const validationSink = validation.sinkNode!;

        const allPaths = findAllPaths(activities, validationSource, validationSink);
        const criticalPaths = findCriticalPaths(allPaths);

        if (criticalPaths.length === 0) break;

        const currentProjectDuration = criticalPaths[0].duration;

        // Stop if we hit a wall (e.g. duration 0 or min possible)
        // Actually we stop when we cannot crash relevant activities

        // Goal: Reduce project duration by 1 unit
        // To do this, we must shorten ALL critical paths.
        // We need to select a set of activities to crash such that:
        // 1. Every critical path has at least one activity in the set.
        // 2. The activities are crashable.
        // 3. The sum of slopes is minimized.

        // Algorithm:
        // 1. Identify all unique crashable activities participating in ANY critical path.
        const candidateActivities = activities.filter(a =>
            a.isCrashable && criticalPaths.some(p => p.activities.includes(a.id))
        );

        if (candidateActivities.length === 0) {
            // Cannot reduce duration further
            break;
        }

        // We need to find the optimal subset of 'candidateActivities' that covers all critical paths.
        // Since N is small, we can try a greedy heuristic with backtracking or just greedy.
        // Heuristic:
        // Sort candidates by (Slope / Frequency_in_Criticalparams).
        // Pick best. Update coverage. Repeat.

        const criticalPathIndices = criticalPaths.map((_, i) => i); // [0, 1, 2...]
        const uncoveredIndices = new Set(criticalPathIndices);
        const selectedActivities: Activity[] = [];

        // Tentative selection loop
        while (uncoveredIndices.size > 0) {
            let bestCandidate: Activity | null = null;
            let bestRatio = Infinity;

            // Filter candidates that are not yet selected
            const availableCandidates = candidateActivities.filter(a => !selectedActivities.some(s => s.id === a.id));

            if (availableCandidates.length === 0) break; // Cannot cover remaining

            for (const act of availableCandidates) {
                // Count how many UNCOVERED paths this activity is in
                let coverageCount = 0;
                criticalPaths.forEach((path, idx) => {
                    if (uncoveredIndices.has(idx) && path.activities.includes(act.id)) {
                        coverageCount++;
                    }
                });

                if (coverageCount === 0) continue; // Useless for remaining paths

                const ratio = act.slope / coverageCount;

                if (ratio < bestRatio) {
                    bestRatio = ratio;
                    bestCandidate = act;
                }
            }

            if (!bestCandidate) break; // No valid candidate

            selectedActivities.push(bestCandidate);

            // Update uncovered
            criticalPaths.forEach((path, idx) => {
                if (path.activities.includes(bestCandidate!.id)) {
                    uncoveredIndices.delete(idx);
                }
            });
        }

        if (uncoveredIndices.size > 0) {
            // Could not cover all paths -> Cannot reduce project duration
            break;
        }

        // Execute the Crash (Reduce by 1 unit)
        selectedActivities.reduce((sum, a) => sum + a.slope, 0);

        selectedActivities.forEach(act => {
            // Mutate the activity in the state
            const target = activities.find(a => a.id === act.id)!;
            target.currentTime -= 1;
            target.currentCost += target.slope;
            target.timesCrashed += 1;
            target.isCrashable = canCrash(target); // Re-check simple constraint
        });

        // Update Step Info based on NEW state
        const newPaths = findAllPaths(activities, validationSource, validationSink);
        const newCriticalPaths = findCriticalPaths(newPaths);
        const newDuration = newCriticalPaths[0].duration;

        const newDirectCost = activities.reduce((sum, a) => sum + a.currentCost, 0);
        const newTotalCost = newDirectCost + (newDuration * overheadCostPerDay);

        iteration++;

        currentState.crashSteps.push({
            iteration,
            activityCrashed: selectedActivities.map(a => a.id).join(' + '),
            oldDuration: currentProjectDuration,
            newDuration,
            oldCost: currentState.normalTotalCost, // Placeholder, tracked elsewhere?
            newCost: newTotalCost,
            criticalPaths: newCriticalPaths.map(p => p.activities),
            projectDuration: newDuration,
            projectCost: newTotalCost,
            description: `Crashed ${selectedActivities.map(a => a.id).join(', ')}`
        });

        currentState.allPaths = newPaths;
        currentState.criticalPaths = newCriticalPaths.map(p => p.activities);

        // Update global markers if this is the "best" so far?
        // Doing it after the loop
    }

    // Finalize state
    if (currentState.crashSteps.length > 0) {
        const last = currentState.crashSteps[currentState.crashSteps.length - 1];
        currentState.crashedDuration = last.newDuration;
        currentState.crashedTotalCost = last.newCost;

        // Calculate Optima
        let minCost = currentState.normalTotalCost;
        let optDuration = currentState.normalDuration;

        // Also check all steps
        currentState.crashSteps.forEach(s => {
            if (s.newCost < minCost) {
                minCost = s.newCost;
                optDuration = s.newDuration;
            }
        });

        // Check if initial was better (unlikely with overhead, but possible)
        if (currentState.normalTotalCost <= minCost) {
            minCost = currentState.normalTotalCost;
            optDuration = currentState.normalDuration;
        }

        currentState.optimalCost = minCost;
        currentState.optimalDuration = optDuration;
    } else {
        currentState.crashedDuration = currentState.normalDuration;
        currentState.crashedTotalCost = currentState.normalTotalCost;
        currentState.optimalCost = currentState.normalTotalCost;
        currentState.optimalDuration = currentState.normalDuration;
    }

    return currentState;
}
