/**
 * Zod Schemas for Validation
 */
import { z } from 'zod';

export const activitySchema = z.object({
    startNode: z.string().min(1, "Start node is required"),
    endNode: z.string().min(1, "End node is required"),
    normalTime: z.number().min(0, "Time must be positive"),
    crashedTime: z.number().min(0, "Time must be positive"),
    normalCost: z.number().min(0, "Cost cannot be negative"),
    crashedCost: z.number().min(0, "Cost cannot be negative"),
}).refine(data => data.crashedTime <= data.normalTime, {
    message: "Crashed time must be less than or equal to Normal time",
    path: ["crashedTime"],
}).refine(data => data.crashedCost >= data.normalCost, {
    message: "Crashed cost must be greater than or equal to Normal cost",
    path: ["crashedCost"],
});

export type ActivityFormData = z.infer<typeof activitySchema>;
