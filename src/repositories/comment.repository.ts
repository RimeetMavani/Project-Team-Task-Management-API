import { db } from "../db";
import { comments } from "../db/schema";
import { eq, count, desc } from "drizzle-orm";

export const createCommentRepo = async (data: any) => {
    const [comment] = await db
        .insert(comments)
        .values(data)
        .returning();

    return comment;
};

export const getCommentsRepo = async (
    taskId: number,
    limit: number,
    offset: number
) => {
    const data = await db.query.comments.findMany({
        where: eq(comments.taskId, taskId),
        limit,
        offset,
        orderBy: [desc(comments.createdAt)],
    });

    const [total] = await db
        .select({
            count: count(),
        })
        .from(comments)
        .where(eq(comments.taskId, taskId));

    return {
        data,
        total: total.count,
    };
};

export const getCommentByIdRepo = async (
    commentId: number
) => {
    return db.query.comments.findFirst({
        where: eq(comments.id, commentId),
    });
};

export const deleteCommentRepo = async (
    commentId: number
) => {
    await db
        .delete(comments)
        .where(eq(comments.id, commentId));
};