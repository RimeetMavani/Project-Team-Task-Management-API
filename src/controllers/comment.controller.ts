import {
    FastifyRequest,
    FastifyReply,
} from "fastify";

import {
    createCommentSchema,
    commentQuerySchema,
} from "../schemas/comment.schema";

import {
    createCommentService,
    getCommentsService,
    deleteCommentService,
} from "../services/comment.service";

export const createCommentController =
    async (
        request: FastifyRequest,
        reply: FastifyReply
    ) => {
        const body =
            createCommentSchema.parse(
                request.body
            );

        const taskId = Number(
            (request.params as any).taskId
        );

        const result =
            await createCommentService(
                taskId,
                request.user.id,
                body.body,
                request.user.organizationId
            );

        return reply
            .status(201)
            .send({
                data: result,
            });
    };

export const getCommentsController =
    async (
        request: FastifyRequest,
        reply: FastifyReply
    ) => {
        const query =
            commentQuerySchema.parse(
                request.query
            );

        const taskId = Number(
            (request.params as any).taskId
        );

        const result =
            await getCommentsService(
                taskId,
                query.limit,
                query.offset,
                request.user.organizationId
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

export const deleteCommentController =
    async (
        request: FastifyRequest,
        reply: FastifyReply
    ) => {
        await deleteCommentService(
            Number(
                (request.params as any).id
            ),
            request.user.id,
            request.user.role,
            request.user.organizationId
        );

        return reply.status(204).send();
    };