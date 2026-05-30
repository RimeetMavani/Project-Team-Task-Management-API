import {
    FastifyReply,
    FastifyRequest,
} from "fastify";

import {
    createProjectSchema,
    projectListQuerySchema,
    updateProjectSchema,
} from "../schemas/project.schema";

import {
    createProjectService,
    deleteProjectService,
    getProjectByIdService,
    getProjectsService,
    updateProjectService,
} from "../services/project.service";

export const createProjectController =
    async (
        request: FastifyRequest,
        reply: FastifyReply
    ) => {
        try {
            const body =
                createProjectSchema.parse(
                    request.body
                );

            const result =
                await createProjectService(
                    request.user.organizationId,
                    body
                );

            return reply.status(201).send(result);
        } catch (error: any) {
            return reply.status(400).send({
                error: {
                    message: error.message,
                },
            });
        }

    };

export const getProjectsController =
    async (
        request: FastifyRequest,
        reply: FastifyReply
    ) => {
        try {
            const query =
                projectListQuerySchema.parse(
                    request.query
                );

            const result =
                await getProjectsService(
                    request.user.organizationId,
                    query.limit,
                    query.offset
                );

            return reply.send({
                data: result.data,

                pagination: {
                    total: result.total,
                    limit: query.limit,
                    offset: query.offset,
                },
            });
        } catch (error: any) {
            return reply.status(400).send({
                error: {
                    message: error.message,
                },
            });
        }

    };

export const getProjectByIdController =
    async (
        request: FastifyRequest<{
            Params: { id: string };
        }>,
        reply: FastifyReply
    ) => {
        try {
            const result =
                await getProjectByIdService(
                    Number(request.params.id),
                    request.user.organizationId
                );

            return reply.send(result);
        } catch (error: any) {
            return reply.status(404).send({
                error: {
                    message: error.message,
                },
            });
        }

    };

export const updateProjectController =
    async (
        request: FastifyRequest<{
            Params: { id: string };
        }>,
        reply: FastifyReply
    ) => {
        try {
            const body =
                updateProjectSchema.parse(
                    request.body
                );

            const result =
                await updateProjectService(
                    Number(request.params.id),
                    request.user.organizationId,
                    body
                );

            return reply.send(result);
        } catch (error: any) {
            return reply.status(400).send({
                error: {
                    message: error.message,
                },
            });
        }

    };

export const deleteProjectController =
    async (
        request: FastifyRequest<{
            Params: { id: string };
        }>,
        reply: FastifyReply
    ) => {
        try {
            await deleteProjectService(
                Number(request.params.id),
                request.user.organizationId
            );

            return reply.status(204).send();
        } catch (error: any) {
            return reply.status(400).send({
                error: {
                    message: error.message,
                },
            });
        }

    };
