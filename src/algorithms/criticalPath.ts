/**
 * Critical Path Detection
 */

import type { NetworkPath } from './types';

/**
 * Identify critical paths from a list of all network paths
 * Returns array of paths that have the maximum duration
 */
export function findCriticalPaths(allPaths: NetworkPath[]): NetworkPath[] {
    if (allPaths.length === 0) return [];

    // Find maximum duration
    const maxDuration = Math.max(...allPaths.map(p => p.duration));

    // Return all paths with that duration
    return allPaths.filter(p => p.duration === maxDuration);
}

/**
 * Get unique activity IDs involved in critical paths
 */
export function getCriticalPathActivities(criticalPaths: NetworkPath[]): Set<string> {
    const criticalActivities = new Set<string>();

    criticalPaths.forEach(path => {
        path.activities.forEach(activityId => {
            criticalActivities.add(activityId);
        });
    });

    return criticalActivities;
}
