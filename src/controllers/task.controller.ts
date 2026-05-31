import { FastifyReply, FastifyRequest } from "fastify";

import {
    createTaskSchema,
    taskQuerySchema,
    updateTaskSchema,
    bulkUpdateSchema,
} from "../schemas/task.schema";

import {
    createTaskService,
    deleteTaskService,
    getTaskByIdService,
    getTasksService,
    updateTaskService,
    bulkUpdateTaskService,
} from "../services/task.service";

// CREATE TASK
export const createTaskController = async (
    req: FastifyRequest,
    reply: FastifyReply
) => {
    const body = createTaskSchema.parse(
        req.body
    );

    const task = await createTaskService(
        Number((req.params as any).projectId),
        body,
        req.user.id,
        req.user.organizationId
    );

    return reply.status(201).send({
        data: task,
    });
};

// GET TASKS WITH FILTERS
export const getTasksController = async (
    req: FastifyRequest,
    reply: FastifyReply
) => {
    const query = taskQuerySchema.parse(
        req.query
    );

    const result = await getTasksService(
        Number((req.params as any).projectId),
        query,
        req.user.organizationId
    );

    return reply.send({
        data: result.data,
        pagination: {
            total: result.total,
            limit: query.limit,
            offset: query.offset,
        },
    });
};

// GET SINGLE TASK
export const getTaskByIdController = async (
    req: FastifyRequest,
    reply: FastifyReply
) => {
    const task = await getTaskByIdService(
        Number((req.params as any).id),
        req.user.organizationId
    );

    return reply.send({
        data: task,
    });
};

// UPDATE TASK
export const updateTaskController = async (
    req: FastifyRequest,
    reply: FastifyReply
) => {
    const body = updateTaskSchema.parse(
        req.body
    );

    const task = await updateTaskService(
        Number((req.params as any).id),
        req.user.organizationId,
        body,
        req.user.id
    );

    return reply.send({
        data: task,
    });
};

// BULK UPDATE
export const bulkUpdateTaskController = async (
    req: FastifyRequest,
    reply: FastifyReply
) => {
    const { taskIds, ...updateData } = bulkUpdateSchema.parse(
        req.body
    );

    const result =
        await bulkUpdateTaskService(
            taskIds,
            updateData,
            req.user.organizationId,
            req.user.id
        );

    return reply.send({
        data: result,
    });
};

// DELETE TASK
export const deleteTaskController = async (
    req: FastifyRequest,
    reply: FastifyReply
) => {
    await deleteTaskService(
        Number((req.params as any).id),
        req.user.organizationId,
        req.user.id
    );
    return reply.status(204).send();
};