/**
 * Core TypeScript interfaces for CPM Crash Optimizer
 */

// Activity represents a task in the project network
export interface Activity {
    id: string;
    startNode: string;
    endNode: string;
    normalTime: number;        // Tn
    crashedTime: number;        // Tc
    normalCost: number;         // Cn
    crashedCost: number;        // Cc
    currentTime: number;        // Current duration (starts at Tn)
    currentCost: number;        // Current cost (starts at Cn)
    slope: number;              // Cost slope = (Cc - Cn) / (Tn - Tc)
    isCrashable: boolean;       // Can this activity be crashed further?
    timesCrashed: number;       // How many times this activity has been crashed
}

// Node in the project network
export interface ProjectNode {
    id: string;
    label: string;
}

// Path through the network
export interface NetworkPath {
    activities: string[];       // Array of activity IDs
    duration: number;           // Total duration of this path
    cost: number;              // Total cost of activities on this path
}

// Single crashing iteration step
export interface CrashStep {
    iteration: number;
    activityCrashed: string;
    oldDuration: number;
    newDuration: number;
    oldCost: number;
    newCost: number;
    criticalPaths: string[][];  // Array of critical path activity IDs
    projectDuration: number;
    projectCost: number;
    description: string;
}

// Overall project state
export interface ProjectState {
    activities: Activity[];
    nodes: ProjectNode[];
    overheadCostPerDay: number;
    normalDuration: number;
    crashedDuration: number;
    normalTotalCost: number;
    crashedTotalCost: number;
    optimalDuration?: number;
    optimalCost?: number;
    criticalPaths: string[][];
    allPaths: NetworkPath[];
    crashSteps: CrashStep[];
}

// Validation error
export interface ValidationError {
    type: 'CYCLE' | 'NO_SOURCE' | 'NO_SINK' | 'DISCONNECTED' | 'INVALID_ACTIVITY' | 'MULTIPLE_SOURCES' | 'MULTIPLE_SINKS';
    message: string;
    details?: any;
}

// Graph validation result
export interface GraphValidation {
    isValid: boolean;
    errors: ValidationError[];
    sourceNode?: string;
    sinkNode?: string;
}

// React Flow node data
export interface FlowNodeData {
    label: string;
    isCritical: boolean;
}

// React Flow edge data
export interface FlowEdgeData {
    activity: Activity;
    isCritical: boolean;
    isCrashed: boolean;
}
