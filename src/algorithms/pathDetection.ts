/**
 * Path Detection using DFS for CPM
 */

import type { Activity, NetworkPath } from './types';

/**
 * Find all paths from source to sink using DFS
 */
export function findAllPaths(
    activities: Activity[],
    sourceNode: string,
    sinkNode: string
): NetworkPath[] {
    const paths: NetworkPath[] = [];
    const visited = new Set<string>();
    const currentPath: string[] = [];

    // Build adjacency list
    const adjacency = new Map<string, Activity[]>();
    activities.forEach(activity => {
        if (!adjacency.has(activity.startNode)) {
            adjacency.set(activity.startNode, []);
        }
        adjacency.get(activity.startNode)!.push(activity);
    });

    function dfs(node: string): void {
        if (node === sinkNode) {
            // Found a complete path
            const pathActivities = [...currentPath];
            const duration = pathActivities.reduce((sum, actId) => {
                const activity = activities.find(a => a.id === actId);
                return sum + (activity?.currentTime || 0);
            }, 0);

            const cost = pathActivities.reduce((sum, actId) => {
                const activity = activities.find(a => a.id === actId);
                return sum + (activity?.currentCost || 0);
            }, 0);

            paths.push({
                activities: pathActivities,
                duration,
                cost,
            });
            return;
        }

        visited.add(node);

        const outgoingActivities = adjacency.get(node) || [];
        for (const activity of outgoingActivities) {
            if (!visited.has(activity.endNode)) {
                currentPath.push(activity.id);
                dfs(activity.endNode);
                currentPath.pop();
            }
        }

        visited.delete(node);
    }

    dfs(sourceNode);
    return paths;
}

/**
 * Get all unique nodes from activities
 */
export function getUniqueNodes(activities: Activity[]): string[] {
    const nodes = new Set<string>();
    activities.forEach(activity => {
        nodes.add(activity.startNode);
        nodes.add(activity.endNode);
    });
    return Array.from(nodes).sort();
}
