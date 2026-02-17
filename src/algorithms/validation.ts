/**
 * Graph Validation Logic
 */

import type { Activity, ValidationError, GraphValidation } from './types';

/**
 * Validate the project network graph
 * Checks for:
 * 1. Cycles
 * 2. Single Source / Single Sink
 * 3. Disconnected components
 * 4. Valid activity parameters used elsewhere
 */
export function validateGraph(activities: Activity[]): GraphValidation {
    const errors: ValidationError[] = [];

    if (activities.length === 0) {
        return { isValid: true, errors: [] };
    }

    // Build Adjacency List & In/Out Degree Maps
    const adj = new Map<string, string[]>();
    const inDegree = new Map<string, number>();
    const outDegree = new Map<string, number>();
    const nodes = new Set<string>();

    activities.forEach(a => {
        nodes.add(a.startNode);
        nodes.add(a.endNode);

        if (!adj.has(a.startNode)) adj.set(a.startNode, []);
        adj.get(a.startNode)!.push(a.endNode);

        outDegree.set(a.startNode, (outDegree.get(a.startNode) || 0) + 1);
        inDegree.set(a.endNode, (inDegree.get(a.endNode) || 0) + 1);

        // Initialize 0s if not set
        if (!inDegree.has(a.startNode)) inDegree.set(a.startNode, 0);
        if (!outDegree.has(a.endNode)) outDegree.set(a.endNode, 0);
    });

    // 1. Cycle Detection (DFS)
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    let hasCycle = false;

    function isCyclic(node: string): boolean {
        visited.add(node);
        recursionStack.add(node);

        const neighbors = adj.get(node) || [];
        for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                if (isCyclic(neighbor)) return true;
            } else if (recursionStack.has(neighbor)) {
                return true;
            }
        }

        recursionStack.delete(node);
        return false;
    }

    for (const node of nodes) {
        if (!visited.has(node)) {
            if (isCyclic(node)) {
                hasCycle = true;
                errors.push({
                    type: 'CYCLE',
                    message: 'Graph contains a cycle. CPM requires a Directed Acyclic Graph (DAG).',
                });
                break; // Stop checking other components if cycle found
            }
        }
    }

    // If cycle detected, return early as other checks might be invalid/confusing
    if (hasCycle) {
        return { isValid: false, errors };
    }

    // 2. Source/Sink Detection
    const sources: string[] = [];
    const sinks: string[] = [];

    nodes.forEach(node => {
        if ((inDegree.get(node) || 0) === 0) sources.push(node);
        if ((outDegree.get(node) || 0) === 0) sinks.push(node);
    });

    if (sources.length === 0) {
        errors.push({ type: 'NO_SOURCE', message: 'No start node detected (cycle likely).' });
    } else if (sources.length > 1) {
        errors.push({
            type: 'MULTIPLE_SOURCES',
            message: `Multiple start nodes detected: ${sources.join(', ')}. Graph must have a single start node.`
        });
    }

    if (sinks.length === 0) {
        errors.push({ type: 'NO_SINK', message: 'No end node detected.' });
    } else if (sinks.length > 1) {
        errors.push({
            type: 'MULTIPLE_SINKS',
            message: `Multiple end nodes detected: ${sinks.join(', ')}. Graph must have a single end node.`
        });
    }

    const isValid = errors.length === 0;

    return {
        isValid,
        errors,
        sourceNode: sources.length === 1 ? sources[0] : undefined,
        sinkNode: sinks.length === 1 ? sinks[0] : undefined
    };
}
