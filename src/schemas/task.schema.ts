import { z } from "zod";

export const createTaskSchema = z.object({
    title: z.string().min(2),

    description: z.string().optional(),

    status: z.enum(["todo", "in_progress", "done"]).optional(),

    priority: z.enum(["low", "medium", "high"]).optional(),

    assigneeId: z.number().optional(),

    dueDate: z.string().optional(),
});

export const updateTaskSchema =
    createTaskSchema.partial().extend({
        version: z.number().int().min(1)
    });

export const taskQuerySchema = z.object({
    status: z.enum(["todo", "in_progress", "done"]).optional(),

    priority: z.enum(["low", "medium", "high"]).optional(),

    assigneeId: z.coerce.number().optional(),

    search: z.string().optional(),

    dueDateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)").optional(),
    dueDateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)").optional(),

    sortBy: z.enum(["created_at", "due_date", "priority"]).optional(),

    sortOrder: z.enum(["asc", "desc"]).optional(),

    limit: z.coerce.number().min(1).max(100).default(10),

    offset: z.coerce.number().min(0).default(0),
});

export const bulkUpdateSchema = z.object({
    taskIds: z.array(z.number()).min(1),

    status: z.enum(["todo", "in_progress", "done"]).optional(),

    assigneeId: z.number().optional(),
});
