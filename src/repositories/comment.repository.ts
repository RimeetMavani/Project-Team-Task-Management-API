import { db } from "../db";
import { comments } from "../db/schema";
import { eq, count, desc, and, isNull } from "drizzle-orm";

export const createCommentRepo = async (data: any, tx?: any) => {
    const client = tx || db;
    const [comment] = await client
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
        where: and(
            eq(comments.taskId, taskId),
            isNull(comments.deletedAt)
        ),
        limit,
        offset,
        orderBy: [desc(comments.createdAt)],
    });

    const [total] = await db
        .select({
            count: count(),
        })
        .from(comments)
        .where(
            and(
                eq(comments.taskId, taskId),
                isNull(comments.deletedAt)
            )
        );

    return {
        data,
        total: total.count,
    };
};

export const getCommentByIdRepo = async (
    commentId: number
) => {
    return db.query.comments.findFirst({
        where: and(
            eq(comments.id, commentId),
            isNull(comments.deletedAt)
        ),
    });
};

export const deleteCommentRepo = async (
    commentId: number
) => {
    await db
        .update(comments)
        .set({ deletedAt: new Date() })
        .where(eq(comments.id, commentId));
};