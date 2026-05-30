import { FastifyInstance } from "fastify";

import {
    createCommentController,
    deleteCommentController,
    getCommentsController,
} from "../controllers/comment.controller";

import { authMiddleware } from "../middleware/auth.middleware";

import { roleMiddleware } from "../middleware/role.middleware";

export async function commentRoutes(
    fastify: FastifyInstance
) {
    fastify.get(
        "/tasks/:taskId/comments",
        {
            preHandler: [authMiddleware],
        },
        getCommentsController
    );

    fastify.post(
        "/tasks/:taskId/comments",
        {
            preHandler: [
                authMiddleware,
                roleMiddleware([
                    "admin",
                    "member",
                ]),
            ],
        },
        createCommentController
    );

    fastify.delete(
        "/comments/:id",
        {
            preHandler: [
                authMiddleware,
            ],
        },
        deleteCommentController
    );
}