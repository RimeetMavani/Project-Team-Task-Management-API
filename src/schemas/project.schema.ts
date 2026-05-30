import { z } from "zod";

export const createProjectSchema = z.object({
    name: z.string().min(2),

    description: z.string().optional(),
});

export const updateProjectSchema =
    createProjectSchema.partial();

export const projectListQuerySchema =
    z.object({
        limit: z.coerce.number().min(1).max(100).default(10),

        offset: z.coerce.number().min(0).default(0),

    });
