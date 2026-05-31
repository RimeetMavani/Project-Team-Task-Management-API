import {
    createTaskRepo,
    deleteTaskRepo,
    getTaskByIdRepo,
    getTasksRepo,
    updateTaskRepo,
    bulkUpdateTasksRepo,
    countTasksInOrgRepo,
} from "../repositories/task.repository";

import { db } from "../db";
import { createActivityRepo } from "../repositories/activity.repository";
import { AppError } from "../utils/app-error";
import { getProjectByIdRepo } from "../repositories/project.repository";
import { eq, desc } from "drizzle-orm";
import { comments as commentsTable, activityLogs } from "../db/schema";

export const createTaskService = async (
    projectId: number,
    data: any,
    userId: number,
    organizationId: number
) => {
    // Verify project belongs to user's organization
    const project = await getProjectByIdRepo(projectId, organizationId);
    if (!project) {
        throw new AppError(
            404,
            "PROJECT_NOT_FOUND",
            "Project not found"
        );
    }

    return db.transaction(async (tx) => {
        const task = await createTaskRepo({
            ...data,
            projectId,
        }, tx);

        await createActivityRepo({
            taskId: task.id,
            userId,
            action: "created",
            details: "Task created",
        }, tx);

        return task;

    });
};

export const getTasksService = async (
    projectId: number,
    filters: any,
    organizationId: number
) => {
    // Verify project belongs to user's organization
    const project = await getProjectByIdRepo(projectId, organizationId);
    if (!project) {
        throw new AppError(
            404,
            "PROJECT_NOT_FOUND",
            "Project not found"
        );
    }

    return getTasksRepo({
        projectId,
        filters,
    });
};

export const getTaskByIdService = async (
    taskId: number,
    organizationId: number
) => {
    const taskJoin = await getTaskByIdRepo(taskId, organizationId);

    if (!taskJoin) {
        throw new AppError(
            404,
            "TASK_NOT_FOUND",
            "Task not found"
        );
    }

    const comments = await db.query.comments.findMany({
        where: eq(commentsTable.taskId, taskId),
        orderBy: [desc(commentsTable.createdAt)],
    });

    const activities = await db.query.activityLogs.findMany({
        where: eq(activityLogs.taskId, taskId),
        orderBy: [desc(activityLogs.createdAt)],
    });

    return {
        ...taskJoin.tasks,
        project: taskJoin.projects,
        comments,
        activities,
    };
};

export const updateTaskService = async (
    taskId: number,
    organizationId: number,
    data: any,
    userId: number
) => {
    const existingTask =
        await getTaskByIdRepo(
            taskId,
            organizationId
        );

    if (!existingTask) {
        throw new AppError(
            404,
            "TASK_NOT_FOUND",
            "Task not found"
        );
    }

    return db.transaction(async (tx) => {
        const task =
            await updateTaskRepo(
                taskId,
                data,
                tx
            );

        if (!task) {
            throw new AppError(
                409,
                "CONCURRENCY_CONFLICT",
                "Task was modified by another process. Please reload and try again."
            );
        }

        const { version, ...loggedFields } = data;
        await createActivityRepo({
            taskId,
            userId,
            action: "updated",
            details: JSON.stringify(loggedFields),
        }, tx);

        if (data.status) {
            await createActivityRepo({
                taskId,
                userId,
                action: "status_changed",
                details:
                    `Status updated to ${data.status}`,
            }, tx);
        }

        return task;
    });
};
export const deleteTaskService = async (
    taskId: number,
    organizationId: number,
    userId: number
) => {
    const existingTask =
        await getTaskByIdRepo(
            taskId,
            organizationId
        );

    if (!existingTask) {
        throw new AppError(
            404,
            "TASK_NOT_FOUND",
            "Task not found"
        );
    }

    await deleteTaskRepo(taskId);
};

export const bulkUpdateTaskService = async (
    taskIds: number[],
    data: any,
    organizationId: number,
    userId: number
) => {
    // 1. Verify that all taskIds belong to the user's organization
    const matchingCount = await countTasksInOrgRepo(taskIds, organizationId);
    if (matchingCount !== taskIds.length) {
        throw new AppError(
            404,
            "TASK_NOT_FOUND",
            "One or more tasks not found"
        );
    }

    return db.transaction(async (tx) => {
        // 2. Perform bulk update inside transaction
        const updatedTasks = await bulkUpdateTasksRepo(taskIds, data, tx);

        // 3. Log activities for all modified tasks atomically inside transaction
        for (const task of updatedTasks) {
            if (data.status !== undefined) {
                await createActivityRepo({
                    taskId: task.id,
                    userId,
                    action: "status_changed",
                    details: `Status updated bulk to ${data.status}`,
                }, tx);
            }

            if (data.assigneeId !== undefined) {
                await createActivityRepo({
                    taskId: task.id,
                    userId,
                    action: "updated",
                    details: `Assignee updated bulk to ${data.assigneeId}`,
                }, tx);
            }
        }

        return updatedTasks;
    });
};


