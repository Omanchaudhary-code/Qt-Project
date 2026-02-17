/**
 * Utility functions for CPM Crash Optimizer
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Tailwind class merger
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/**
 * Generate a random ID
 */
export function generateId(): string {
    return Math.random().toString(36).substring(2, 9);
}

/**
 * Format currency
 */
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

/**
 * Initial node positions for graph visualization (simple layout)
 * Real layout will be handled by Dagre
 */
export const INITIAL_NODES = [
    { id: '1', label: '1' },
    { id: '2', label: '2' }
];

export const INITIAL_ACTIVITIES = [
    {
        id: 'a1',
        startNode: '1',
        endNode: '2',
        normalTime: 3,
        crashedTime: 2,
        normalCost: 100,
        crashedCost: 150,
    }
];
