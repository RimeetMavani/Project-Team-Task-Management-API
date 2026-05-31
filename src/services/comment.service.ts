import { db } from "../db";

import {
    createCommentRepo,
    deleteCommentRepo,
    getCommentByIdRepo,
    getCommentsRepo,
} from "../repositories/comment.repository";

import { createActivityRepo } from "../repositories/activity.repository";
import { AppError } from "../utils/app-error";
import { getTaskByIdRepo } from "../repositories/task.repository";

export const createCommentService = async (
    taskId: number,
    userId: number,
    body: string,
    organizationId: number
) => {
    // Verify task belongs to user's organization
    const task = await getTaskByIdRepo(taskId, organizationId);
    if (!task) {
        throw new AppError(
            404,
            "TASK_NOT_FOUND",
            "Task not found"
        );
    }

    return db.transaction(async (tx) => {
        const comment = await createCommentRepo({
            taskId,
            userId,
            body,
        }, tx);

        await createActivityRepo({
            taskId,
            userId,
            action: "comment_added",
            details: body,
        }, tx);

        return comment;
    });
};

export const getCommentsService = async (
    taskId: number,
    limit: number,
    offset: number,
    organizationId: number
) => {
    // Verify task belongs to user's organization
    const task = await getTaskByIdRepo(taskId, organizationId);
    if (!task) {
        throw new AppError(
            404,
            "TASK_NOT_FOUND",
            "Task not found"
        );
    }

    return getCommentsRepo(
        taskId,
        limit,
        offset
    );
};

export const deleteCommentService = async (
    commentId: number,
    currentUserId: number,
    role: string,
    organizationId: number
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

    // Verify comment's task belongs to user's organization
    const task = await getTaskByIdRepo(comment.taskId, organizationId);
    if (!task) {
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