import { FastifyInstance } from "fastify";

import {
    createProjectController,
    deleteProjectController,
    getProjectByIdController,
    getProjectsController,
    updateProjectController,
} from "../controllers/project.controller";

import { authMiddleware } from "../middleware/auth.middleware";

import { roleMiddleware } from "../middleware/role.middleware";

export async function projectRoutes(
    fastify: FastifyInstance
) {
    fastify.get(
        "/",
        {
            preHandler: [authMiddleware],
        },
        getProjectsController
    );

    fastify.get(
        "/:id",
        {
            preHandler: [authMiddleware],
        },
        getProjectByIdController
    );

    fastify.post(
        "/",
        {
            preHandler: [
                authMiddleware,
                roleMiddleware(["admin"]),
            ],
        },
        createProjectController
    );

    fastify.patch(
        "/:id",
        {
            preHandler: [
                authMiddleware,
                roleMiddleware(["admin"]),
            ],
        },
        updateProjectController
    );

    fastify.delete(
        "/:id",
        {
            preHandler: [
                authMiddleware,
                roleMiddleware(["admin"]),
            ],
        },
        deleteProjectController
    );
}
