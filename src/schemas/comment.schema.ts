import { z } from "zod";

export const createCommentSchema = z.object({
    body: z.string().min(1, "Comment is required"),
});

export const commentQuerySchema = z.object({
    limit: z.coerce.number().default(10),
    offset: z.coerce.number().default(0),
});