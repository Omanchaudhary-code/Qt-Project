/**
 * Cost Slope Calculation for CPM Crashing
 */

import type { Activity } from './types';

/**
 * Calculate cost slope for an activity
 * Slope = (Crashed Cost - Normal Cost) / (Normal Time - Crashed Time)
 * 
 * Returns Infinity if activity is not crashable (Tn === Tc)
 */
export function calculateSlope(activity: Pick<Activity, 'normalTime' | 'crashedTime' | 'normalCost' | 'crashedCost'>): number {
    const timeDiff = activity.normalTime - activity.crashedTime;

    // If no time difference, activity cannot be crashed
    if (timeDiff === 0) {
        return Infinity;
    }

    const costDiff = activity.crashedCost - activity.normalCost;
    return costDiff / timeDiff;
}

/**
 * Check if an activity can be crashed further
 */
export function canCrash(activity: Activity): boolean {
    return activity.currentTime > activity.crashedTime;
}

/**
 * Calculate total cost for crashing an activity by one time unit
 */
export function getCrashCost(activity: Activity): number {
    if (!canCrash(activity)) {
        return Infinity;
    }
    return activity.slope;
}
