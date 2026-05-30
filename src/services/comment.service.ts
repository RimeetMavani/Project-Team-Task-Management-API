import { db } from "../db";

import {
    createCommentRepo,
    deleteCommentRepo,
    getCommentByIdRepo,
    getCommentsRepo,
} from "../repositories/comment.repository";

import { createActivityRepo } from "../repositories/activity.repository";
import { AppError } from "../utils/app-error";

export const createCommentService = async (
    taskId: number,
    userId: number,
    body: string
) => {
    return db.transaction(async () => {
        const comment = await createCommentRepo({
            taskId,
            userId,
            body,
        });

        await createActivityRepo({
            taskId,
            userId,
            action: "comment_added",
            details: body,
        });

        return comment;
    });
};

export const getCommentsService = async (
    taskId: number,
    limit: number,
    offset: number
) => {
    return getCommentsRepo(
        taskId,
        limit,
        offset
    );
};

export const deleteCommentService = async (
    commentId: number,
    currentUserId: number,
    role: string
) => {
    const comment =
        await getCommentByIdRepo(commentId);

    if (!comment) {
        throw new AppError(
            404,
            "COMMENT_NOT_FOUND",
            "Comment not found"
        );
    }

    const isOwner =
        comment.userId === currentUserId;

    const isAdmin =
        role === "admin";

    if (!isOwner && !isAdmin) {
        throw new AppError(
            404,
            "COMMENT_NOT_FOUND",
            "Comment not found"
        );
    }

    await deleteCommentRepo(commentId);
};