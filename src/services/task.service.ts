import {
    createTaskRepo,
    deleteTaskRepo,
    getTaskByIdRepo,
    getTasksRepo,
    updateTaskRepo,
    bulkUpdateTasksRepo,
} from "../repositories/task.repository";

import { db } from "../db";
import { createActivityRepo } from "../repositories/activity.repository";
import { AppError } from "../utils/app-error";

export const createTaskService = async (
    projectId: number,
    data: any,
    userId: number
) => {
    return db.transaction(async () => {
        const task = await createTaskRepo({
            ...data,
            projectId,
        });

        await createActivityRepo({
            taskId: task.id,
            userId,
            action: "created",
            details: "Task created",
        });

        return task;

    });
};

export const getTasksService = async (
    projectId: number,
    filters: any
) => {
    return getTasksRepo({
        projectId,
        filters,
    });
};

export const getTaskByIdService = async (
    taskId: number,
    organizationId: number
) => {
    const task = await getTaskByIdRepo(taskId, organizationId);

    if (!task) throw new AppError(
        404,
        "TASK_NOT_FOUND",
        "Task not found"
    );

    return task;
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

    return db.transaction(async () => {
        const task =
            await updateTaskRepo(
                taskId,
                data
            );

        await createActivityRepo({
            taskId,
            userId,
            action: "updated",
            details: JSON.stringify(data),
        });

        if (data.status) {
            await createActivityRepo({
                taskId,
                userId,
                action: "status_changed",
                details:
                    `Status updated to ${data.status}`,
            });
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

    return db.transaction(async () => {

        await createActivityRepo({
            taskId,
            userId,
            action: "deleted",
            details: "Task deleted",
        });

        await deleteTaskRepo(taskId);
    });
};

export const bulkUpdateTaskService = async (
    taskIds: number[],
    data: any
) => {
    return bulkUpdateTasksRepo(taskIds, data);
};


